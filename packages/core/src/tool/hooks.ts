export * as Hooks from "./hooks"

import { Context, Effect, Layer, Ref, Schema } from "effect"
import { makeLocationNode } from "../effect/app-node"

export type LifecycleEvent =
  | "session_start"
  | "session_end"
  | "tool_before"
  | "tool_after"
  | "tool_error"
  | "turn_complete"
  | "turn_error"

export type HookHandler = (payload: Record<string, unknown>) => Effect.Effect<void>

export interface HookRegistration {
  readonly event: LifecycleEvent
  readonly handler: HookHandler
  readonly priority: number
}

export interface Interface {
  readonly register: (event: LifecycleEvent, handler: HookHandler, priority?: number) => Effect.Effect<void>
  readonly trigger: (event: LifecycleEvent, payload?: Record<string, unknown>) => Effect.Effect<void>
  readonly unregister: (event: LifecycleEvent, handler: HookHandler) => Effect.Effect<void>
  readonly list: () => Effect.Effect<ReadonlyArray<HookRegistration>>
}

export class Service extends Context.Service<Service, Interface>()("@opencode/Hooks") {}

const make = Effect.fn("Hooks.make")(function* () {
  const registry = yield* Ref.make<Map<string, HookRegistration[]>>(new Map())

  const sorted = (handlers: HookRegistration[]) => [...handlers].sort((a, b) => b.priority - a.priority)

  const register: Interface["register"] = Effect.fn("Hooks.register")(function* (event, handler, priority = 0) {
    yield* Ref.update(registry, (m) => {
      const existing = m.get(event) ?? []
      return new Map(m).set(event, sorted([...existing, { event, handler, priority }]))
    })
  })

  const trigger: Interface["trigger"] = Effect.fn("Hooks.trigger")(function* (event, payload = {}) {
    const handlers = (yield* Ref.get(registry)).get(event) ?? []
    for (const h of handlers) {
      yield* h.handler(payload).pipe(Effect.ignore)
    }
  })

  const unregister: Interface["unregister"] = Effect.fn("Hooks.unregister")(function* (event, handler) {
    yield* Ref.update(registry, (m) => {
      const existing = m.get(event) ?? []
      return new Map(m).set(
        event,
        existing.filter((h) => h.handler !== handler),
      )
    })
  })

  const list: Interface["list"] = Effect.fn("Hooks.list")(function* () {
    const m = yield* Ref.get(registry)
    return [...m.entries()].flatMap(([event, handlers]) => handlers)
  })

  return Service.of({ register, trigger, unregister, list })
})

const layer = Layer.effect(Service, make())

export const node = makeLocationNode({ service: Service, layer, deps: [] })
