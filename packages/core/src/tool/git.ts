export * as GitTool from "./git"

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

export const name = "git"

const GitSubcommand = Schema.Union([
  Schema.Literal("status"),
  Schema.Literal("log"),
  Schema.Literal("diff"),
  Schema.Literal("branch"),
  Schema.Literal("show"),
  Schema.Literal("remote"),
])

export const Input = Schema.Struct({
  subcommand: GitSubcommand.annotate({
    description: "Read-only git subcommand to run: status, log, diff, branch, show, remote",
  }),
  args: Schema.Array(Schema.String).pipe(Schema.optional).annotate({
    description: "Additional arguments to pass to the git subcommand",
  }),
  path: Schema.String.pipe(Schema.optional).annotate({
    description: "Repository path. Defaults to the active Location.",
  }),
})

export const Output = Schema.Struct({
  subcommand: Schema.String,
  stdout: Schema.String,
  stderr: Schema.String,
  exitCode: Schema.Number,
})

const MAX_OUTPUT_BYTES = 512 * 1024

const layer = Layer.effectDiscard(
  Effect.gen(function* () {
    const tools = yield* Tools.Service
    const appProcess = yield* AppProcess.Service
    const permission = yield* PermissionV2.Service

    yield* tools
      .register({
        [name]: Tool.make({
          description:
            "Run read-only git subcommands (status, log, diff, branch, show, remote). Returns stdout, stderr, and exit code.",
          input: Input,
          output: Output,
          toModelOutput: ({ output }) => [
            { type: "text", text: `git ${output.subcommand} (exit ${output.exitCode}):\n${output.stdout}` },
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
                resources: [input.subcommand, ...(input.args ?? [])],
                save: ["*"],
                sessionID: context.sessionID,
                agent: context.agent,
                source,
              })
              const args = [input.subcommand, ...(input.args ?? [])]
              const command = ChildProcess.make("git", args, {
                cwd: input.path ?? process.cwd(),
                shell: false,
                stdin: "ignore",
              })
              const result = yield* appProcess
                .run(command, {
                  combineOutput: false,
                  timeout: Duration.seconds(30),
                  maxOutputBytes: MAX_OUTPUT_BYTES,
                })
                .pipe(Effect.catch(() => Effect.succeed(undefined)))

              if (!result)
                return {
                  subcommand: input.subcommand,
                  stdout: "",
                  stderr: "Command timed out or failed to start",
                  exitCode: -1,
                }

              return {
                subcommand: input.subcommand,
                stdout: result.stdout?.toString("utf8") ?? "",
                stderr: result.stderr?.toString("utf8") ?? "",
                exitCode: result.exitCode,
              }
            }).pipe(
              Effect.mapError(() => new ToolFailure({ message: `Unable to run git ${input.subcommand}` })),
            ),
        }),
      })
      .pipe(Effect.orDie)
  }),
)

export const node = makeLocationNode({
  name: "tool/git",
  layer,
  deps: [ToolRegistry.node, AppProcess.node, PermissionV2.node],
})
