export * as TaskCrudTool from "./task-crud"

import { ToolFailure } from "@opencode-ai/llm"
import { Context, Effect, Layer, Ref, Schema } from "effect"
import { makeLocationNode } from "../effect/app-node"
import { PermissionV2 } from "../permission"
import { ToolRegistry } from "./registry"
import { Tool } from "./tool"
import { Tools } from "./tools"

export const name = "task_crud"

export interface TaskEntry {
  readonly id: string
  readonly content: string
  readonly status: "pending" | "in_progress" | "completed" | "cancelled"
  readonly priority: "high" | "medium" | "low"
  readonly createdAt: number
  readonly updatedAt: number
}

export interface Interface {
  readonly create: (content: string, priority?: TaskEntry["priority"]) => Effect.Effect<TaskEntry>
  readonly list: (status?: TaskEntry["status"], priority?: TaskEntry["priority"]) => Effect.Effect<ReadonlyArray<TaskEntry>>
  readonly update: (id: string, data: Partial<Pick<TaskEntry, "status" | "priority">>) => Effect.Effect<TaskEntry | undefined>
  readonly remove: (id: string) => Effect.Effect<boolean>
  readonly get: (id: string) => Effect.Effect<TaskEntry | undefined>
}

export class Service extends Context.Service<Service, Interface>()("@opencode/TaskCrud") {}

let taskIdCounter = 0
const makeId = () => `task_${Date.now()}_${++taskIdCounter}`

const make = Effect.fn("TaskCrud.make")(function* () {
  const store = yield* Ref.make<TaskEntry[]>([])

  const create: Interface["create"] = Effect.fn("TaskCrud.create")(function* (content, priority = "medium") {
    const now = Date.now()
    const entry: TaskEntry = { id: makeId(), content, status: "pending", priority, createdAt: now, updatedAt: now }
    yield* Ref.update(store, (tasks) => [...tasks, entry])
    return entry
  })

  const list: Interface["list"] = Effect.fn("TaskCrud.list")(function* (status, priority) {
    const tasks = yield* Ref.get(store)
    return tasks.filter((t) => {
      if (status && t.status !== status) return false
      if (priority && t.priority !== priority) return false
      return true
    }).toSorted((a, b) => b.updatedAt - a.updatedAt)
  })

  const update: Interface["update"] = Effect.fn("TaskCrud.update")(function* (id, data) {
    let updated: TaskEntry | undefined
    yield* Ref.update(store, (tasks) =>
      tasks.map((t) => {
        if (t.id !== id) return t
        updated = { ...t, ...data, updatedAt: Date.now() }
        return updated
      }),
    )
    return updated
  })

  const remove: Interface["remove"] = Effect.fn("TaskCrud.remove")(function* (id) {
    let found = false
    yield* Ref.update(store, (tasks) => {
      const filtered = tasks.filter((t) => t.id !== id)
      if (filtered.length < tasks.length) found = true
      return filtered
    })
    return found
  })

  const get: Interface["get"] = Effect.fn("TaskCrud.get")(function* (id) {
    const tasks = yield* Ref.get(store)
    return tasks.find((t) => t.id === id)
  })

  return Service.of({ create, list, update, remove, get })
})

export const taskCrudLayer = Layer.effect(Service, make())

const TaskEntrySchema = Schema.Struct({
  id: Schema.String,
  content: Schema.String,
  status: Schema.Literals(["pending", "in_progress", "completed", "cancelled"]),
  priority: Schema.Literals(["high", "medium", "low"]),
  createdAt: Schema.Number,
  updatedAt: Schema.Number,
})

const layer = Layer.effectDiscard(
  Effect.gen(function* () {
    const tools = yield* Tools.Service
    const permission = yield* PermissionV2.Service
    const service = yield* make()

    yield* tools
      .register({
        create_task: Tool.make({
          description: "Create a persistent task with content, status, and priority tracking.",
          input: Schema.Struct({
            content: Schema.String.annotate({ description: "Task description/content" }),
            priority: Schema.Literals(["high", "medium", "low"]).pipe(Schema.optional).annotate({
              description: "Priority level. Defaults to medium.",
            }),
          }),
          output: TaskEntrySchema,
          execute: (input, context) =>
            Effect.gen(function* () {
              const source = {
                type: "tool" as const,
                messageID: context.assistantMessageID,
                callID: context.toolCallID,
              }
              yield* permission.assert({
                action: "task_crud",
                resources: [input.content.slice(0, 100)],
                save: ["*"],
                sessionID: context.sessionID,
                agent: context.agent,
                source,
              })
              return yield* service.create(input.content, input.priority)
            }).pipe(Effect.mapError(() => new ToolFailure({ message: "Failed to create task" }))),
        }),
        list_tasks: Tool.make({
          description: "List tasks filtered by status and/or priority.",
          input: Schema.Struct({
            status: Schema.Literals(["pending", "in_progress", "completed", "cancelled"]).pipe(Schema.optional).annotate({
              description: "Filter by status",
            }),
            priority: Schema.Literals(["high", "medium", "low"]).pipe(Schema.optional).annotate({
              description: "Filter by priority",
            }),
          }),
          output: Schema.Struct({ tasks: Schema.Array(TaskEntrySchema) }),
          execute: (input, context) =>
            Effect.gen(function* () {
              const source = {
                type: "tool" as const,
                messageID: context.assistantMessageID,
                callID: context.toolCallID,
              }
              yield* permission.assert({
                action: "task_crud",
                resources: [],
                save: ["*"],
                sessionID: context.sessionID,
                agent: context.agent,
                source,
              })
              const tasks = yield* service.list(input.status, input.priority)
              return { tasks }
            }).pipe(Effect.mapError(() => new ToolFailure({ message: "Failed to list tasks" }))),
        }),
        update_task: Tool.make({
          description: "Update task status or priority by ID.",
          input: Schema.Struct({
            id: Schema.String.annotate({ description: "Task ID to update" }),
            status: Schema.Literals(["pending", "in_progress", "completed", "cancelled"]).pipe(Schema.optional),
            priority: Schema.Literals(["high", "medium", "low"]).pipe(Schema.optional),
          }),
          output: TaskEntrySchema.pipe(Schema.optional),
          execute: (input, context) =>
            Effect.gen(function* () {
              const source = {
                type: "tool" as const,
                messageID: context.assistantMessageID,
                callID: context.toolCallID,
              }
              yield* permission.assert({
                action: "task_crud",
                resources: [input.id],
                save: ["*"],
                sessionID: context.sessionID,
                agent: context.agent,
                source,
              })
              return yield* service.update(input.id, { status: input.status, priority: input.priority })
            }).pipe(Effect.mapError(() => new ToolFailure({ message: "Failed to update task" }))),
        }),
        delete_task: Tool.make({
          description: "Delete a task by ID.",
          input: Schema.Struct({
            id: Schema.String.annotate({ description: "Task ID to delete" }),
          }),
          output: Schema.Struct({ deleted: Schema.Boolean }),
          execute: (input, context) =>
            Effect.gen(function* () {
              const source = {
                type: "tool" as const,
                messageID: context.assistantMessageID,
                callID: context.toolCallID,
              }
              yield* permission.assert({
                action: "task_crud",
                resources: [input.id],
                save: ["*"],
                sessionID: context.sessionID,
                agent: context.agent,
                source,
              })
              const deleted = yield* service.remove(input.id)
              return { deleted }
            }).pipe(Effect.mapError(() => new ToolFailure({ message: "Failed to delete task" }))),
        }),
      })
      .pipe(Effect.orDie)
  }),
)

export const node = makeLocationNode({
  name: "tool/task-crud",
  layer,
  deps: [ToolRegistry.node, PermissionV2.node],
})
