export * as ScopeGuard from "./scope-guard"

import { Context, Effect, Layer, Ref, Schema } from "effect"
import { makeLocationNode } from "../effect/app-node"
import path from "path"

export class ProtectedPathViolation extends Schema.TaggedErrorClass<ProtectedPathViolation>()(
  "ScopeGuard.ProtectedPathViolation",
  {
    path: Schema.String,
    pattern: Schema.String,
    operation: Schema.String,
    message: Schema.String,
  },
) {}

export interface TouchEntry {
  readonly path: string
  readonly operation: "read" | "write" | "edit" | "delete"
  readonly timestamp: number
}

export interface Interface {
  readonly touch: (filepath: string, operation: TouchEntry["operation"]) => Effect.Effect<void>
  readonly getTouched: () => Effect.Effect<ReadonlyArray<TouchEntry>>
  readonly addProtectedPath: (pattern: string) => Effect.Effect<void>
  readonly checkProtected: (filepath: string, operation: string) => Effect.Effect<void, ProtectedPathViolation>
  readonly clear: () => Effect.Effect<void>
}

export class Service extends Context.Service<Service, Interface>()("@opencode/ScopeGuard") {}

const make = Effect.fn("ScopeGuard.make")(function* () {
  const touched = yield* Ref.make<TouchEntry[]>([])
  const patterns = yield* Ref.make<string[]>([])

  const touch: Interface["touch"] = Effect.fn("ScopeGuard.touch")(function* (filepath, operation) {
    yield* Ref.update(touched, (t) => [...t, { path: filepath, operation, timestamp: Date.now() }])
  })

  const getTouched: Interface["getTouched"] = Effect.fn("ScopeGuard.getTouched")(function* () {
    return yield* Ref.get(touched)
  })

  const addProtectedPath: Interface["addProtectedPath"] = Effect.fn("ScopeGuard.addProtectedPath")(function* (pattern) {
    yield* Ref.update(patterns, (p) => [...p, pattern])
  })

  const checkProtected: Interface["checkProtected"] = Effect.fn("ScopeGuard.checkProtected")(function* (
    filepath,
    operation,
  ) {
    const protecteds = yield* Ref.get(patterns)
    for (const pattern of protecteds) {
      if (filepath.includes(pattern) || new RegExp(pattern).test(filepath)) {
        return yield* new ProtectedPathViolation({
          path: filepath,
          pattern,
          operation,
          message: `Path ${filepath} matches protected pattern ${pattern}`,
        })
      }
    }
  })

  const clear: Interface["clear"] = Effect.fn("ScopeGuard.clear")(function* () {
    yield* Ref.set(touched, [])
  })

  return Service.of({ touch, getTouched, addProtectedPath, checkProtected, clear })
})

const layer = Layer.effect(Service, make())

export const node = makeLocationNode({ service: Service, layer, deps: [] })
