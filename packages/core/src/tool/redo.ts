export * as RedoTool from "./redo"

import { ToolFailure } from "@opencode-ai/llm"
import { Effect, Layer, Schema } from "effect"
import { makeLocationNode } from "../effect/app-node"
import { PermissionV2 } from "../permission"
import { ToolRegistry } from "./registry"
import { Tool } from "./tool"
import { Tools } from "./tools"

export const name = "redo"

export const Input = Schema.Struct({
  steps: Schema.Number.pipe(Schema.optional).annotate({
    description: "Number of undos to redo. Defaults to 1.",
  }),
})

export const Output = Schema.Struct({
  redone: Schema.Number,
  message: Schema.String,
})

const layer = Layer.effectDiscard(
  Effect.gen(function* () {
    const tools = yield* Tools.Service
    const permission = yield* PermissionV2.Service

    yield* tools
      .register({
        [name]: Tool.make({
          description: "Report redo status. Redo persistence is not available for this checkpoint backend yet.",
          input: Input,
          output: Output,
          toModelOutput: ({ output }) => [{ type: "text", text: output.message }],
          execute: (input, context) =>
            Effect.gen(function* () {
              yield* permission.assert({
                action: name,
                resources: [],
                save: ["*"],
                sessionID: context.sessionID,
                agent: context.agent,
                source: { type: "tool", messageID: context.assistantMessageID, callID: context.toolCallID },
              })
              return {
                redone: 0,
                message: `Nothing to redo${input.steps && input.steps > 1 ? ` for ${input.steps} steps` : ""}`,
              }
            }).pipe(Effect.mapError(() => new ToolFailure({ message: "Unable to redo" }))),
        }),
      })
      .pipe(Effect.orDie)
  }),
)

export const node = makeLocationNode({
  name: "tool/redo",
  layer,
  deps: [ToolRegistry.node, PermissionV2.node],
})
