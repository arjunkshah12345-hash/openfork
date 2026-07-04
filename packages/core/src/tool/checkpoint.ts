export * as Checkpoint from "./checkpoint"

import { Context, Effect, Layer, Ref, Schema } from "effect"
import { makeLocationNode } from "../effect/app-node"
import { FSUtil } from "../fs-util"
import { FileMutation } from "../file-mutation"

export const ID = Schema.String.pipe(Schema.brand("Checkpoint.ID"))

export class CheckpointError extends Schema.TaggedErrorClass<CheckpointError>()("Checkpoint.CheckpointError", {
  operation: Schema.Literals(["capture", "restore", "list"]),
  message: Schema.String,
  cause: Schema.optional(Schema.Defect()),
}) {}

export interface Entry {
  readonly id: string
  readonly timestamp: number
  readonly files: ReadonlyMap<string, string>
  readonly label?: string
}

export interface Interface {
  readonly capture: (files: ReadonlyArray<string>, label?: string) => Effect.Effect<string, CheckpointError>
  readonly restore: (id: string) => Effect.Effect<void, CheckpointError>
  readonly list: () => Effect.Effect<ReadonlyArray<Entry>>
  readonly peek: () => Effect.Effect<Entry | undefined>
  readonly pop: () => Effect.Effect<Entry | undefined>
  readonly clear: () => Effect.Effect<void>
}

export class Service extends Context.Service<Service, Interface>()("@opencode/Checkpoint") {}

export const MAX_STACK_DEPTH = 20
let idCounter = 0

export const make = Effect.fn("Checkpoint.make")(function* () {
  const fs = yield* FSUtil.Service
  const files = yield* FileMutation.Service
  const stack = yield* Ref.make<Entry[]>([])

  const capture: Interface["capture"] = Effect.fn("Checkpoint.capture")(function* (paths, label) {
    const entries = new Map<string, string>()
    for (const filepath of paths) {
      const content = yield* fs.readFileStringSafe(filepath).pipe(
        Effect.mapError(
          (cause) =>
            new CheckpointError({
              operation: "capture",
              message: `Failed to capture ${filepath}`,
              cause,
            }),
        ),
      )
      if (content !== undefined) entries.set(filepath, content)
    }
    const id = `checkpoint_${Date.now()}_${++idCounter}`
    const entry: Entry = { id, timestamp: Date.now(), files: entries, label }
    yield* Ref.update(stack, (s) => {
      const next = [entry, ...s]
      return next.slice(0, MAX_STACK_DEPTH)
    })
    return id
  })

  const restore: Interface["restore"] = Effect.fn("Checkpoint.restore")(function* (id) {
    const entries = yield* Ref.get(stack)
    const entry = entries.find((e) => e.id === id)
    if (!entry) return yield* new CheckpointError({ operation: "restore", message: `Checkpoint ${id} not found` })
    for (const [filepath] of entry.files) {
      yield* files.writeTextPreservingBom({
        target: { canonical: filepath, resource: filepath },
        content: entry.files.get(filepath) ?? "",
      }).pipe(
        Effect.mapError(
          (cause) =>
            new CheckpointError({
              operation: "restore",
              message: `Failed to restore ${filepath}`,
              cause,
            }),
        ),
      )
    }
  })

  const list: Interface["list"] = Effect.fn("Checkpoint.list")(function* () {
    return yield* Ref.get(stack)
  })

  const peek: Interface["peek"] = Effect.fn("Checkpoint.peek")(function* () {
    const entries = yield* Ref.get(stack)
    return entries[0]
  })

  const pop: Interface["pop"] = Effect.fn("Checkpoint.pop")(function* () {
    const entries = yield* Ref.getAndUpdate(stack, (s) => s.slice(1))
    return entries[0]
  })

  const clear: Interface["clear"] = Effect.fn("Checkpoint.clear")(function* () {
    yield* Ref.set(stack, [])
  })

  return Service.of({ capture, restore, list, peek, pop, clear })
})

const layer = Layer.effect(Service, make())

export const node = makeLocationNode({ service: Service, layer, deps: [FSUtil.node, FileMutation.node] })
