import * as path from "path"
import { Effect, Schema } from "effect"
import * as Tool from "./tool"
import { FSUtil } from "@openfork-ai/core/fs-util"
import { assertExternalDirectoryEffect } from "./external-directory"
import { InstanceState } from "@/effect/instance-state"
import { replace } from "./edit"
import * as Bom from "@/util/bom"
import DESCRIPTION from "./edit-multi.txt"

const EditOperation = Schema.Struct({
  filePath: Schema.String.annotate({ description: "The absolute path to the file to modify" }),
  oldString: Schema.optional(Schema.String).annotate({
    description: "The text to replace (alternative to search)",
  }),
  newString: Schema.optional(Schema.String).annotate({
    description: "The replacement text (alternative to replace)",
  }),
  search: Schema.optional(Schema.String).annotate({
    description: "The text to search for (alternative to oldString)",
  }),
  replace: Schema.optional(Schema.String).annotate({
    description: "The replacement text (alternative to newString)",
  }),
  replaceAll: Schema.optional(Schema.Boolean).annotate({
    description: "Replace all occurrences (default false)",
  }),
})

export const Parameters = Schema.Struct({
  operations: Schema.Array(EditOperation).annotate({
    description: "Array of edit operations to apply atomically",
  }),
})

function normalizeLineEndings(text: string): string {
  return text.replaceAll("\r\n", "\n")
}

function detectLineEnding(text: string): "\n" | "\r\n" {
  return text.includes("\r\n") ? "\r\n" : "\n"
}

function convertToLineEnding(text: string, ending: "\n" | "\r\n"): string {
  if (ending === "\n") return text
  return text.replaceAll("\n", "\r\n")
}

interface ResolvedOp {
  filePath: string
  resolvedPath: string
  oldString: string
  newString: string
  replaceAll: boolean
}

export const EditMultiTool = Tool.define(
  "edit_multi",
  Effect.gen(function* () {
    const afs = yield* FSUtil.Service

    return {
      description: DESCRIPTION,
      parameters: Parameters,
      execute: (params: Schema.Schema.Type<typeof Parameters>, ctx: Tool.Context) =>
        Effect.gen(function* () {
          const instance = yield* InstanceState.context

          const ops: ResolvedOp[] = []
          for (const op of params.operations) {
            let oldStr = op.oldString
            let newStr = op.newString
            if (oldStr === undefined || oldStr === null) oldStr = op.search
            if (newStr === undefined || newStr === null) newStr = op.replace
            if (!op.filePath) throw new Error("filePath is required for all edit operations")
            if (oldStr === undefined || oldStr === null) throw new Error(`oldString is required for file ${op.filePath}`)
            if (newStr === undefined || newStr === null) throw new Error(`newString is required for file ${op.filePath}`)
            if (oldStr === newStr) throw new Error(`No changes to apply for ${op.filePath}: oldString and newString are identical.`)
            const resolvedPath = path.isAbsolute(op.filePath)
              ? op.filePath
              : path.join(instance.directory, op.filePath)
            ops.push({ filePath: op.filePath, resolvedPath, oldString: oldStr, newString: newStr, replaceAll: op.replaceAll ?? false })
          }

          const snapshots = new Map<string, { text: string; bom: boolean }>()
          for (const op of ops) {
            yield* assertExternalDirectoryEffect(ctx, op.resolvedPath)
            const info = yield* afs.stat(op.resolvedPath).pipe(Effect.catch(() => Effect.succeed(undefined)))
            if (!info) throw new Error(`File ${op.resolvedPath} not found`)
            if (info.type === "Directory") throw new Error(`Path is a directory: ${op.resolvedPath}`)
            snapshots.set(op.resolvedPath, yield* Bom.readFile(afs, op.resolvedPath))
          }

          const results: Array<{ file: string; status: string; error?: string }> = []
          const edits: Array<{
            resolvedPath: string
            newContent: string
            originalContent: string
            bom: boolean
          }> = []

          for (const op of ops) {
            const snapshot = snapshots.get(op.resolvedPath)!
            try {
              const ending = detectLineEnding(snapshot.text)
              const old = convertToLineEnding(normalizeLineEndings(op.oldString), ending)
              const replacement = convertToLineEnding(normalizeLineEndings(op.newString), ending)
              const newContent = replace(snapshot.text, old, replacement, op.replaceAll)
              edits.push({
                resolvedPath: op.resolvedPath,
                newContent,
                originalContent: snapshot.text,
                bom: snapshot.bom,
              })
            } catch (e) {
              for (const edit of edits) {
                try {
                  yield* afs.writeWithDirs(edit.resolvedPath, Bom.join(edit.originalContent, edit.bom))
                } catch {
                  // best-effort rollback
                }
              }
              for (const o of ops) {
                results.push({
                  file: o.filePath,
                  status: o.resolvedPath === op.resolvedPath ? "error" : "rolled_back",
                  ...(o.resolvedPath === op.resolvedPath ? { error: String(e) } : {}),
                })
              }
              return {
                metadata: {},
                title: "edit_multi",
                output: JSON.stringify({ success: false, results }),
              }
            }
          }

          const applied: Array<{ resolvedPath: string; originalContent: string; bom: boolean }> = []
          for (const edit of edits) {
            try {
              yield* afs.writeWithDirs(edit.resolvedPath, Bom.join(edit.newContent, edit.bom))
              applied.push({
                resolvedPath: edit.resolvedPath,
                originalContent: edit.originalContent,
                bom: edit.bom,
              })
              results.push({ file: edit.resolvedPath, status: "ok" })
            } catch (e) {
              for (const a of applied) {
                try {
                  yield* afs.writeWithDirs(a.resolvedPath, Bom.join(a.originalContent, a.bom))
                } catch {
                  // best-effort rollback
                }
              }
              results.push({ file: edit.resolvedPath, status: "error", error: String(e) })
              for (const remaining of edits.slice(applied.length + 1)) {
                results.push({
                  file: remaining.resolvedPath,
                  status: "error",
                  error: "Not applied due to previous failure",
                })
              }
              return {
                metadata: {},
                title: "edit_multi",
                output: JSON.stringify({ success: false, results }),
              }
            }
          }

          return {
            metadata: {},
            title: "edit_multi",
            output: JSON.stringify({ success: true, results }),
          }
        }).pipe(Effect.orDie),
    }
  }),
)
