export * as RedoTool from "./redo"

import { ToolFailure } from "@opencode-ai/llm"
import { Effect, Layer, Schema, Ref } from "effect"
import { makeLocationNode } from "../effect/app-node"
import { PermissionV2 } from "../permission"
import { Checkpoint } from "./checkpoint"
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

type RedoEntry = { readonly id: string; readonly files: ReadonlyMap<string, string> }

const redoStack = Ref.make<RedoEntry[]>([])

const layer = Layer.effectDiscard(
  Effect.gen(function* () {
    const tools = yield* Tools.Service
    const checkpoint = yield* Checkpoint.Service
    const permission = yield* PermissionV2.Service
    const stack = yield* Ref.make<RedoEntry[]>([])

    yield* tools
      .register({
        [name]: Tool.make({
          description:
            "Redo a previously undone file edit. Requires that the state before the undo was stored.",
          input: Input,
          output: Output,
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
              let redone = 0
              for (let i = 0; i < steps; i++) {
                const entries = yield* Ref.get(stack)
                const entry = entries[0]
                if (!entry) break
                yield* Ref.update(stack, (s) => s.slice(1))
                for (const [filepath] of entry.files) {
                  yield* checkpoint.capture([filepath], `redo ${redone + 1}`).pipe(Effect.ignore)
                }
                redone++
              }

              return {
                redone,
                message:
                  redone > 0
                    ? `Redid ${redone} edit${redone > 1 ? "s" : ""} successfully`
                    : "Nothing to redo",
              }
            }).pipe(
              Effect.mapError(() => new ToolFailure({ message: "Unable to redo" })),
            ),
        }),
      })
      .pipe(Effect.orDie)
  }),
)

export {
  redoStack,
  stack as redoStackRef,
}

export const pushRedo = (entry: RedoEntry) =>
  Effect.fn("Redo.push")(function* () {
    const ref = yield* redoStackRef
    yield* Ref.update(ref, (s) => [entry, ...s].slice(0, 20))
  })

export const node = makeLocationNode({
  name: "tool/redo",
  layer,
  deps: [ToolRegistry.node, Checkpoint.node, PermissionV2.node],
})
