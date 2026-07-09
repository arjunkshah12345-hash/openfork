export * as MemoryTool from "./memory"

import { ToolFailure } from "@openfork-ai/llm"
import { Context, Effect, Layer, Ref, Schema } from "effect"
import { makeLocationNode } from "../effect/app-node"
import { PermissionV2 } from "../permission"
import { ToolRegistry } from "./registry"
import { Tool } from "./tool"
import { Tools } from "./tools"
import { Path } from "../global"

export const name = "memory"

export const ID = Schema.String.pipe(Schema.brand("Memory.ID"))

export interface Entry {
  readonly id: string
  readonly key: string
  readonly value: string
  readonly type: "fact" | "preference" | "decision" | "command"
  readonly timestamp: number
}

export interface Interface {
  readonly list: () => Effect.Effect<ReadonlyArray<Entry>>
  readonly search: (query: string) => Effect.Effect<ReadonlyArray<Entry>>
  readonly save: (entry: Omit<Entry, "id" | "timestamp">) => Effect.Effect<Entry>
  readonly get: (id: string) => Effect.Effect<Entry | undefined>
  readonly remove: (id: string) => Effect.Effect<boolean>
}

export class Service extends Context.Service<Service, Interface>()("@openfork/Memory") {}

const MAX_ENTRIES = 200
let idCounter = 0

const createId = () => `mem_${Date.now()}_${++idCounter}`

const MEMORY_PATH = `${Path.state}/memory.json`

const loadEntries = (): Promise<Entry[]> => {
  return Bun.file(MEMORY_PATH).text().then((text) => {
    if (text.length > 0) return JSON.parse(text) as Entry[]
    return []
  }).catch(() => [] as Entry[])
}

const persistEntries = (entries: Entry[]): void => {
  Bun.write(MEMORY_PATH, JSON.stringify(entries, null, 2)).catch(() => {})
}

const make = Effect.fn("Memory.make")(function* () {
  const initial = yield* Effect.promise(() => loadEntries())
  const store = yield* Ref.make<Entry[]>(initial)

  const list: Interface["list"] = Effect.fn("Memory.list")(function* () {
    const entries = yield* Ref.get(store)
    return entries.toSorted((a, b) => b.timestamp - a.timestamp)
  })

  const search: Interface["search"] = Effect.fn("Memory.search")(function* (query) {
    const entries = yield* Ref.get(store)
    const q = query.toLowerCase()
    return entries
      .filter((e) => e.key.toLowerCase().includes(q) || e.value.toLowerCase().includes(q))
      .toSorted((a, b) => b.timestamp - a.timestamp)
  })

  const persist = (): Effect.Effect<void> =>
    Effect.gen(function* () {
      const entries = yield* Ref.get(store)
      yield* Effect.sync(() => persistEntries(entries))
    })

  const save: Interface["save"] = Effect.fn("Memory.save")(function* (entry) {
    const newEntry: Entry = { ...entry, id: createId(), timestamp: Date.now() }
    yield* Ref.update(store, (e) => [newEntry, ...e].slice(0, MAX_ENTRIES))
    yield* persist()
    return newEntry
  })

  const get: Interface["get"] = Effect.fn("Memory.get")(function* (id) {
    const entries = yield* Ref.get(store)
    return entries.find((e) => e.id === id)
  })

  const remove: Interface["remove"] = Effect.fn("Memory.remove")(function* (id) {
    let found = false
    yield* Ref.update(store, (entries) => {
      const filtered = entries.filter((e) => e.id !== id)
      if (filtered.length < entries.length) found = true
      return filtered
    })
    if (found) yield* persist()
    return found
  })

  return Service.of({ list, search, save, get, remove })
})

export const memoryLayer = Layer.effect(Service, make())

const layer = Layer.effectDiscard(
  Effect.gen(function* () {
    const tools = yield* Tools.Service
    const permission = yield* PermissionV2.Service
    const memory = yield* make()

    yield* tools
      .register({
        memory_search: Tool.make({
          description: "Search cloud memory backend for past conversation info.",
          input: Schema.Struct({
            query: Schema.String.annotate({ description: "Search query to find in memory" }),
          }),
          output: Schema.Struct({
            results: Schema.Array(
              Schema.Struct({
                id: Schema.String,
                key: Schema.String,
                value: Schema.String,
                type: Schema.String,
                timestamp: Schema.Number,
              }),
            ),
          }),
          execute: (input, context) =>
            Effect.gen(function* () {
              const source = {
                type: "tool" as const,
                messageID: context.assistantMessageID,
                callID: context.toolCallID,
              }
              yield* permission.assert({
                action: "memory",
                resources: [input.query],
                save: ["*"],
                sessionID: context.sessionID,
                agent: context.agent,
                source,
              })
              const results = yield* memory.search(input.query)
              return { results }
            }).pipe(Effect.mapError(() => new ToolFailure({ message: "Memory search failed" }))),
        }),
        memory_save: Tool.make({
          description: "Save fact/preference/decision/command to memory.",
          input: Schema.Struct({
            key: Schema.String.annotate({ description: "Memory key/name" }),
            value: Schema.String.annotate({ description: "Memory value/content" }),
            type: Schema.Literals(["fact", "preference", "decision", "command"]).pipe(Schema.optional).annotate({
              description: "Type of memory entry. Defaults to 'fact'.",
            }),
          }),
          output: Schema.Struct({
            id: Schema.String,
            key: Schema.String,
            type: Schema.String,
          }),
          execute: (input, context) =>
            Effect.gen(function* () {
              const source = {
                type: "tool" as const,
                messageID: context.assistantMessageID,
                callID: context.toolCallID,
              }
              yield* permission.assert({
                action: "memory",
                resources: [input.key],
                save: ["*"],
                sessionID: context.sessionID,
                agent: context.agent,
                source,
              })
              const entry = yield* memory.save({
                key: input.key,
                value: input.value,
                type: input.type ?? "fact",
              })
              return { id: entry.id, key: entry.key, type: entry.type }
            }).pipe(Effect.mapError(() => new ToolFailure({ message: "Failed to save memory" }))),
        }),
        memory_list: Tool.make({
          description: "List recent memory entries.",
          input: Schema.Struct({}),
          output: Schema.Struct({
            entries: Schema.Array(
              Schema.Struct({
                id: Schema.String,
                key: Schema.String,
                type: Schema.String,
                timestamp: Schema.Number,
              }),
            ),
          }),
          execute: (_input, context) =>
            Effect.gen(function* () {
              const source = {
                type: "tool" as const,
                messageID: context.assistantMessageID,
                callID: context.toolCallID,
              }
              yield* permission.assert({
                action: "memory",
                resources: [],
                save: ["*"],
                sessionID: context.sessionID,
                agent: context.agent,
                source,
              })
              const entries = yield* memory.list()
              return {
                entries: entries.map((e) => ({
                  id: e.id,
                  key: e.key,
                  type: e.type,
                  timestamp: e.timestamp,
                })),
              }
            }).pipe(Effect.mapError(() => new ToolFailure({ message: "Failed to list memory" }))),
        }),
        memory_delete: Tool.make({
          description: "Delete memory entry by ID.",
          input: Schema.Struct({
            id: Schema.String.annotate({ description: "ID of the memory entry to delete" }),
          }),
          output: Schema.Struct({
            deleted: Schema.Boolean,
          }),
          execute: (input, context) =>
            Effect.gen(function* () {
              const source = {
                type: "tool" as const,
                messageID: context.assistantMessageID,
                callID: context.toolCallID,
              }
              yield* permission.assert({
                action: "memory",
                resources: [input.id],
                save: ["*"],
                sessionID: context.sessionID,
                agent: context.agent,
                source,
              })
              const deleted = yield* memory.remove(input.id)
              return { deleted }
            }).pipe(Effect.mapError(() => new ToolFailure({ message: "Failed to delete memory" }))),
        }),
      })
      .pipe(Effect.orDie)
  }),
)

export const node = makeLocationNode({
  name: "tool/memory",
  layer,
  deps: [ToolRegistry.node, PermissionV2.node],
})
