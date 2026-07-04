export * as UndoTool from "./undo"

import { ToolFailure } from "@opencode-ai/llm"
import { Effect, Layer, Schema } from "effect"
import { makeLocationNode } from "../effect/app-node"
import { PermissionV2 } from "../permission"
import { Checkpoint } from "./checkpoint"
import { ToolRegistry } from "./registry"
import { Tool } from "./tool"
import { Tools } from "./tools"

export const name = "undo"

export const Input = Schema.Struct({
  steps: Schema.Number.pipe(Schema.optional).annotate({
    description: "Number of edits to undo. Defaults to 1.",
  }),
})

const UndoOutput = Schema.Struct({
  undone: Schema.Number,
  message: Schema.String,
})

export const Output = UndoOutput

const layer = Layer.effectDiscard(
  Effect.gen(function* () {
    const tools = yield* Tools.Service
    const checkpoint = yield* Checkpoint.Service
    const permission = yield* PermissionV2.Service

    yield* tools
      .register({
        [name]: Tool.make({
          description:
            "Revert last file edit(s) from the checkpoint stack. Supports redo by storing the current state before undo.",
          input: Input,
          output: UndoOutput,
          toModelOutput: ({ output }) => [{ type: "text", text: output.message }],
          execute: (input, context) =>
            Effect.gen(function* () {
              const source = {
                type: "tool" as const,
                messageID: context.assistantMessageID,
                callID: context.toolCallID,
              }
              yield* permission.assert({
                action: name,
                resources: [],
                save: ["*"],
                sessionID: context.sessionID,
                agent: context.agent,
                source,
              })

              const steps = input.steps ?? 1
              let undone = 0
              for (let i = 0; i < steps; i++) {
                const entry = yield* checkpoint.pop()
                if (!entry) break
                yield* checkpoint.restore(entry.id)
                undone++
              }

              return {
                undone,
                message:
                  undone > 0
                    ? `Undid ${undone} edit${undone > 1 ? "s" : ""} successfully`
                    : "No checkpoints to undo",
              }
            }).pipe(
              Effect.mapError(() => new ToolFailure({ message: "Unable to undo" })),
            ),
        }),
      })
      .pipe(Effect.orDie)
  }),
)

export const node = makeLocationNode({
  name: "tool/undo",
  layer,
  deps: [ToolRegistry.node, Checkpoint.node, PermissionV2.node],
})
