export * as CreatePRTool from "./create-pr"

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

export const name = "create_pr"

export const Input = Schema.Struct({
  title: Schema.String.annotate({ description: "PR title" }),
  body: Schema.String.pipe(Schema.optional).annotate({ description: "PR description/body" }),
  base: Schema.String.pipe(Schema.optional).annotate({
    description: "Base branch. Defaults to the repository default branch.",
  }),
  draft: Schema.Boolean.pipe(Schema.optional).annotate({
    description: "Create as a draft PR. Defaults to false.",
  }),
  repoPath: Schema.String.pipe(Schema.optional).annotate({
    description: "Repository path. Defaults to the active Location.",
  }),
})

export const Output = Schema.Struct({
  url: Schema.String,
  number: Schema.Number,
  title: Schema.String,
  success: Schema.Boolean,
})

const layer = Layer.effectDiscard(
  Effect.gen(function* () {
    const tools = yield* Tools.Service
    const appProcess = yield* AppProcess.Service
    const permission = yield* PermissionV2.Service

    yield* tools
      .register({
        [name]: Tool.make({
          description:
            "Create a GitHub Pull Request via gh CLI with title, body, base branch, and draft options.",
          input: Input,
          output: Output,
          toModelOutput: ({ output }) => [
            {
              type: "text",
              text: output.success
                ? `Created PR #${output.number}: ${output.title}\n${output.url}`
                : "Failed to create PR",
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
                action: "git",
                resources: [input.title],
                save: ["*"],
                sessionID: context.sessionID,
                agent: context.agent,
                source,
              })

              const cwd = input.repoPath ?? process.cwd()
              const args: string[] = [
                "pr", "create",
                "--title", input.title,
                "--fill",
              ]
              if (input.body) args.push("--body", input.body)
              if (input.base) args.push("--base", input.base)
              if (input.draft) args.push("--draft")

              const command = ChildProcess.make("gh", args, { cwd, shell: false, stdin: "ignore" })
              const result = yield* appProcess
                .run(command, {
                  combineOutput: true,
                  timeout: Duration.seconds(30),
                })
                .pipe(Effect.catchAll(() => Effect.succeed(undefined)))

              if (!result || result.exitCode !== 0) {
                return yield* new ToolFailure({
                  message: result?.output?.toString("utf8") ?? "Failed to create PR",
                })
              }

              const url = result.output?.toString("utf8")?.trim() ?? ""
              const prMatch = url.match(/\/pull\/(\d+)/)
              const number = prMatch ? Number(prMatch[1]) : 0

              return { url, number, title: input.title, success: true }
            }).pipe(
              Effect.mapError(() => new ToolFailure({ message: "Unable to create PR" })),
            ),
        }),
      })
      .pipe(Effect.orDie)
  }),
)

export const node = makeLocationNode({
  name: "tool/create-pr",
  layer,
  deps: [ToolRegistry.node, AppProcess.node, PermissionV2.node],
})
