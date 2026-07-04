export * as KillShellTool from "./kill-shell"

import { ToolFailure } from "@opencode-ai/llm"
import { Effect, Layer, Schema } from "effect"
import { makeLocationNode } from "../effect/app-node"
import { PermissionV2 } from "../permission"
import { BackgroundJob } from "../background-job"
import { ToolRegistry } from "./registry"
import { Tool } from "./tool"
import { Tools } from "./tools"

export const name = "kill_shell"

export const Input = Schema.Struct({
  shell_id: Schema.String.annotate({ description: "The ID of the background shell to terminate" }),
})

export const Output = Schema.Struct({
  id: Schema.String,
  status: Schema.String,
  cancelled: Schema.Boolean,
})

const layer = Layer.effectDiscard(
  Effect.gen(function* () {
    const tools = yield* Tools.Service
    const jobs = yield* BackgroundJob.Service
    const permission = yield* PermissionV2.Service

    yield* tools
      .register({
        [name]: Tool.make({
          description: "Terminate a background shell process by ID.",
          input: Input,
          output: Output,
          toModelOutput: ({ output }) => [
            {
              type: "text",
              text: output.cancelled
                ? `Shell ${output.id} terminated (status: ${output.status})`
                : `Shell ${output.id} not found or already stopped`,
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
                resources: [input.shell_id],
                save: ["*"],
                sessionID: context.sessionID,
                agent: context.agent,
                source,
              })
              const job = yield* jobs.cancel(input.shell_id)
              if (!job)
                return { id: input.shell_id, status: "not_found", cancelled: false }
              return { id: job.id, status: job.status, cancelled: true }
            }).pipe(
              Effect.mapError(() => new ToolFailure({ message: `Unable to kill shell ${input.shell_id}` })),
            ),
        }),
      })
      .pipe(Effect.orDie)
  }),
)

export const node = makeLocationNode({
  name: "tool/kill-shell",
  layer,
  deps: [ToolRegistry.node, BackgroundJob.node, PermissionV2.node],
})
