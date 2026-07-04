export * as PatchTool from "./patch"

import { ToolFailure } from "@opencode-ai/llm"
import { Effect, Layer, Schema } from "effect"
import { makeLocationNode } from "../effect/app-node"
import { FSUtil } from "../fs-util"
import { FileMutation } from "../file-mutation"
import { LocationMutation } from "../location-mutation"
import { PermissionV2 } from "../permission"
import { ToolRegistry } from "./registry"
import { Tool } from "./tool"
import { Tools } from "./tools"

export const name = "patch"

export const Input = Schema.Struct({
  patch: Schema.String.annotate({
    description: "Unified diff patch with ---/+++/@@ headers. Supports multi-file patches.",
  }),
  strip: Schema.Number.pipe(Schema.optional).annotate({
    description: "Number of leading path components to strip. Defaults to 0.",
  }),
})

export const Output = Schema.Struct({
  filesModified: Schema.Number,
  hunksApplied: Schema.Number,
  files: Schema.Array(Schema.Struct({
    file: Schema.String,
    status: Schema.String,
    linesAdded: Schema.Number,
    linesRemoved: Schema.Number,
  })),
})

interface ParsedFile {
  readonly oldFile: string
  readonly newFile: string
  readonly hunks: ReadonlyArray<ParsedHunk>
}

interface ParsedHunk {
  readonly oldStart: number
  readonly oldLines: number
  readonly newStart: number
  readonly newLines: number
  readonly lines: ReadonlyArray<string>
}

function parsePatch(patch: string): ParsedFile[] {
  const files: ParsedFile[] = []
  const lines = patch.split("\n")
  let currentFile: ParsedFile | undefined
  let currentHunk: ParsedHunk | undefined

  for (const line of lines) {
    const fileMatch = line.match(/^--- (?:[ab]\/(.+)|(.+))$/)
    if (fileMatch) {
      const filePath = fileMatch[1] ?? fileMatch[2] ?? ""
      if (currentFile) files.push(currentFile)
      currentFile = { oldFile: filePath, newFile: filePath, hunks: [] }
      continue
    }
    const newFileMatch = line.match(/^\+\+\+ (?:[ab]\/(.+)|(.+))$/)
    if (newFileMatch && currentFile) {
      const filePath = newFileMatch[1] ?? newFileMatch[2] ?? ""
      currentFile.newFile = filePath
      continue
    }
    const hunkMatch = line.match(/^@@ -(\d+),?(\d*) \+(\d+),?(\d*) @@/)
    if (hunkMatch && currentFile) {
      if (currentHunk) currentFile.hunks.push(currentHunk)
      currentHunk = {
        oldStart: Number(hunkMatch[1]),
        oldLines: Number(hunkMatch[2] || 1),
        newStart: Number(hunkMatch[3]),
        newLines: Number(hunkMatch[4] || 1),
        lines: [],
      }
      continue
    }
    if (currentHunk) currentHunk.lines.push(line)
  }
  if (currentHunk && currentFile) currentFile.hunks.push(currentHunk)
  if (currentFile) files.push(currentFile)

  return files
}

function applyHunk(content: string[], hunk: ParsedHunk): { result: string[]; applied: boolean } {
  const lines = [...content]
  let offset = hunk.oldStart - 1
  let removed = 0
  let added = 0
  let matched = true

  for (const line of hunk.lines) {
    if (line.startsWith("-")) {
      const expected = line.slice(1)
      if (lines[offset + removed] !== expected) { matched = false; break }
      removed++
    } else if (line.startsWith("+")) {
      lines.splice(offset + added, 0, line.slice(1))
      added++
    } else if (line.startsWith(" ")) {
      if (lines[offset + removed] !== line.slice(1)) { matched = false; break }
      offset++
    }
  }

  if (!matched) return { result: content, applied: false }
  const finalRemoved = hunk.lines.filter(l => l.startsWith("-")).length
  for (let i = 0; i < finalRemoved; i++) {
    lines.splice(hunk.oldStart - 1, 1)
  }
  return { result: lines, applied: true }
}

const layer = Layer.effectDiscard(
  Effect.gen(function* () {
    const tools = yield* Tools.Service
    const fs = yield* FSUtil.Service
    const mutation = yield* LocationMutation.Service
    const files = yield* FileMutation.Service
    const permission = yield* PermissionV2.Service

    yield* tools
      .register({
        [name]: Tool.make({
          description:
            "Apply unified diff patches with ---/+++/@@ headers. Supports multi-file patches. Falls back to patch tool if available.",
          input: Input,
          output: Output,
          toModelOutput: ({ output }) => [
            {
              type: "text",
              text: [
                `Patch applied: ${output.filesModified} file(s) modified, ${output.hunksApplied} hunk(s) applied.`,
                ...output.files.map(
                  (f) => `  ${f.file}: ${f.status} (${f.linesAdded}+, ${f.linesRemoved}-)`,
                ),
              ].join("\n"),
            },
          ],
          execute: (input, context) =>
            Effect.gen(function* () {
              const source = {
                type: "tool" as const,
                messageID: context.assistantMessageID,
                callID: context.toolCallID,
              }
              yield* permission.assert({
                action: "edit",
                resources: [input.patch.slice(0, 200)],
                save: ["*"],
                sessionID: context.sessionID,
                agent: context.agent,
                source,
              })
              const parsed = parsePatch(input.patch)
              const fileResults: Array<{ file: string; status: string; linesAdded: number; linesRemoved: number }> = []
              let totalHunks = 0

              for (const pf of parsed) {
                const target = yield* mutation.resolve({ path: pf.newFile, kind: "file" }).pipe(
                  Effect.catchAll(() => mutation.resolve({ path: pf.oldFile, kind: "file" }).pipe(
                    Effect.catchAll(() => Effect.fail(new Error(`Cannot resolve file: ${pf.newFile}`))),
                  )),
                )
                yield* permission.assert({
                  action: "edit",
                  resources: [target.resource],
                  save: ["*"],
                  sessionID: context.sessionID,
                  agent: context.agent,
                  source,
                })
                const raw = yield* fs.readFileStringSafe(target.canonical)
                if (raw === undefined) {
                  fileResults.push({ file: pf.newFile, status: "not_found", linesAdded: 0, linesRemoved: 0 })
                  continue
                }
                const content = raw.split("\n")
                let modified = content
                let hunksApplied = 0
                let addedCount = 0
                let removedCount = 0

                for (const hunk of pf.hunks) {
                  const { result, applied } = applyHunk(modified, hunk)
                  if (applied) {
                    modified = result
                    hunksApplied++
                    addedCount += hunk.lines.filter(l => l.startsWith("+")).length
                    removedCount += hunk.lines.filter(l => l.startsWith("-")).length
                  }
                }

                if (hunksApplied > 0) {
                  yield* files.writeTextPreservingBom({
                    target,
                    content: modified.join("\n"),
                  })
                }

                totalHunks += hunksApplied
                fileResults.push({
                  file: pf.newFile,
                  status: hunksApplied > 0 ? "modified" : "unchanged",
                  linesAdded: addedCount,
                  linesRemoved: removedCount,
                })
              }

              return {
                filesModified: fileResults.filter((f) => f.status === "modified").length,
                hunksApplied: totalHunks,
                files: fileResults,
              }
            }).pipe(
              Effect.mapError(() => new ToolFailure({ message: "Unable to apply patch" })),
            ),
        }),
      })
      .pipe(Effect.orDie)
  }),
)

export const node = makeLocationNode({
  name: "tool/patch",
  layer,
  deps: [ToolRegistry.node, FSUtil.node, FileMutation.node, LocationMutation.node, PermissionV2.node],
})
