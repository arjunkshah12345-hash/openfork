export * as BashOutputTool from "./bash-output"

import { ToolFailure } from "@opencode-ai/llm"
import { Effect, Layer, Schema } from "effect"
import { makeLocationNode } from "../effect/app-node"
import { PermissionV2 } from "../permission"
import { BackgroundJob } from "../background-job"
import { ToolRegistry } from "./registry"
import { Tool } from "./tool"
import { Tools } from "./tools"

export const name = "bash_output"

export const Input = Schema.Struct({
  shell_id: Schema.String.annotate({ description: "The ID of the background shell to read output from" }),
})

export const Output = Schema.Struct({
  id: Schema.String,
  status: Schema.String,
  output: Schema.String.pipe(Schema.optional),
  error: Schema.String.pipe(Schema.optional),
  running: Schema.Boolean,
})

const layer = Layer.effectDiscard(
  Effect.gen(function* () {
    const tools = yield* Tools.Service
    const jobs = yield* BackgroundJob.Service
    const permission = yield* PermissionV2.Service

    yield* tools
      .register({
        [name]: Tool.make({
          description: "Read accumulated output from a background shell by ID.",
          input: Input,
          output: Output,
          toModelOutput: ({ output }) => [
            {
              type: "text",
              text: [
                `Shell ${output.id}: ${output.status}`,
                output.output ? `Output:\n${output.output}` : undefined,
                output.error ? `Error: ${output.error}` : undefined,
              ]
                .filter(Boolean)
                .join("\n"),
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
              const job = yield* jobs.get(input.shell_id)
              if (!job)
                return yield* new ToolFailure({ message: `Shell ${input.shell_id} not found` })
              return {
                id: job.id,
                status: job.status,
                output: job.output,
                error: job.error,
                running: job.status === "running",
              }
            }).pipe(
              Effect.mapError(() => new ToolFailure({ message: `Unable to read shell ${input.shell_id}` })),
            ),
        }),
      })
      .pipe(Effect.orDie)
  }),
)

export const node = makeLocationNode({
  name: "tool/bash-output",
  layer,
  deps: [ToolRegistry.node, BackgroundJob.node, PermissionV2.node],
})
