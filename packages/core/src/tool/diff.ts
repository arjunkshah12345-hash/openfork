export * as DiffTool from "./diff"

import { ToolFailure } from "@opencode-ai/llm"
import { Effect, Layer, Schema } from "effect"
import { ChildProcess } from "effect/unstable/process"
import { Duration } from "effect"
import { makeLocationNode } from "../effect/app-node"
import { AppProcess } from "../process"
import { PermissionV2 } from "../permission"
import { ToolRegistry } from "./registry"
import { Tool } from "./tool"
import { Tools } from "./tools"

export const name = "diff"

export const Input = Schema.Struct({
  path: Schema.String.pipe(Schema.optional).annotate({
    description: "Repository path. Defaults to the active Location.",
  }),
  ref: Schema.String.pipe(Schema.optional).annotate({
    description: "Git ref to diff against. Defaults to unstaged changes (working tree vs index).",
  }),
  staged: Schema.Boolean.pipe(Schema.optional).annotate({
    description: "Show staged changes (--cached). Defaults to false.",
  }),
  files: Schema.Array(Schema.String).pipe(Schema.optional).annotate({
    description: "Specific files to diff. Empty means all files.",
  }),
  context: Schema.Number.pipe(Schema.optional).annotate({
    description: "Number of context lines. Defaults to 3.",
  }),
})

export const Output = Schema.Struct({
  diff: Schema.String,
  ref: Schema.String,
  filesChanged: Schema.Number,
  insertions: Schema.Number,
  deletions: Schema.Number,
})

const countChanges = (diff: string) => {
  const insertions = diff.match(/^\+/gm)?.length ?? 0
  const deletions = diff.match(/^-/gm)?.length ?? 0
  const filesMatch = diff.match(/^diff --git a\//gm)?.length ?? 0
  return { filesChanged: filesMatch, insertions, deletions }
}

const layer = Layer.effectDiscard(
  Effect.gen(function* () {
    const tools = yield* Tools.Service
    const appProcess = yield* AppProcess.Service
    const permission = yield* PermissionV2.Service

    yield* tools
      .register({
        [name]: Tool.make({
          description:
            "Show git diff against a ref or unstaged changes. Returns per-file diff with add/delete counts.",
          input: Input,
          output: Output,
          toModelOutput: ({ output }) => [
            {
              type: "text",
              text: [
                `Diff against ${output.ref}:`,
                `Files changed: ${output.filesChanged}, insertions: ${output.insertions}, deletions: ${output.deletions}`,
                "",
                output.diff,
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
                action: name,
                resources: [input.path ?? process.cwd()],
                save: ["*"],
                sessionID: context.sessionID,
                agent: context.agent,
                source,
              })

              const cwd = input.path ?? process.cwd()
              const args: string[] = ["diff"]

              if (input.staged) args.push("--cached")
              if (input.ref) args.push(input.ref)
              if (input.context !== undefined) args.push(`-U${input.context}`)
              if (input.files && input.files.length > 0) args.push("--", ...input.files)

              const command = ChildProcess.make("git", args, { cwd, shell: false, stdin: "ignore" })
              const result = yield* appProcess
                .run(command, {
                  combineOutput: true,
                  timeout: Duration.seconds(30),
                  maxOutputBytes: 1024 * 1024,
                })
                .pipe(Effect.catchAll(() => Effect.succeed(undefined)))

              if (!result)
                return {
                  diff: "",
                  ref: input.ref ?? "unstaged",
                  filesChanged: 0,
                  insertions: 0,
                  deletions: 0,
                }

              const diffText = result.output?.toString("utf8") ?? ""
              const stats = countChanges(diffText)

              return {
                diff: diffText,
                ref: input.ref ?? "unstaged",
                ...stats,
              }
            }).pipe(
              Effect.mapError(() => new ToolFailure({ message: "Unable to get diff" })),
            ),
        }),
      })
      .pipe(Effect.orDie)
  }),
)

export const node = makeLocationNode({
  name: "tool/diff",
  layer,
  deps: [ToolRegistry.node, AppProcess.node, PermissionV2.node],
})
