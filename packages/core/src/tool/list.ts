export * as ListTool from "./list"

import { ToolFailure } from "@openfork-ai/llm"
import { Effect, Layer, Schema } from "effect"
import path from "path"
import { makeLocationNode } from "../effect/app-node"
import { FSUtil } from "../fs-util"
import { LocationMutation } from "../location-mutation"
import { PermissionV2 } from "../permission"
import { ToolRegistry } from "./registry"
import { Tool } from "./tool"
import { Tools } from "./tools"

export const name = "list"

export const Input = Schema.Struct({
  path: Schema.String.pipe(Schema.optional).annotate({
    description:
      "Directory path to list. Relative paths resolve within the active Location. Defaults to workspace root.",
  }),
  offset: Schema.Number.pipe(Schema.optional).annotate({
    description: "The 1-based entry offset to start listing from",
  }),
  limit: Schema.Number.pipe(Schema.optional).annotate({ description: "Maximum number of entries to return" }),
})

const DirEntry = Schema.Struct({
  name: Schema.String,
  type: Schema.Union([Schema.Literal("file"), Schema.Literal("directory"), Schema.Literal("symlink"), Schema.Literal("other")]),
})

export const Output = Schema.Struct({
  entries: Schema.Array(DirEntry),
  path: Schema.String,
  total: Schema.Number,
  truncated: Schema.Boolean,
})

const MAX_LIST_ENTRIES = 1000

const layer = Layer.effectDiscard(
  Effect.gen(function* () {
    const tools = yield* Tools.Service
    const fs = yield* FSUtil.Service
    const mutation = yield* LocationMutation.Service
    const permission = yield* PermissionV2.Service

    yield* tools
      .register({
        [name]: Tool.make({
          description:
            "List directory entries with type prefix. Defaults to workspace root. Returns files and directories sorted alphabetically with directories first.",
          input: Input,
          output: Output,
          toModelOutput: ({ output }) => [
            {
              type: "text",
              text: [
                `Contents of ${output.path}:`,
                ...output.entries.map((e) =>
                  e.type === "directory" ? `${e.name}/` : e.type === "symlink" ? `${e.name}@` : e.name,
                ),
                ...(output.truncated ? [`... (${output.total - output.entries.length} more)`] : []),
              ].join("\n"),
            },
          ],
          execute: (input, context) =>
            Effect.gen(function* () {
              const source = {
                type: "tool" as const,
                messageID: context.assistantMessageID,
                callID: context.toolCallID,
              }
              const target = yield* mutation.resolve({ path: input.path ?? ".", kind: "directory" })
              const external = target.externalDirectory
              if (external)
                yield* permission.assert({
                  ...LocationMutation.externalDirectoryPermission(external),
                  sessionID: context.sessionID,
                  agent: context.agent,
                  source,
                })
              yield* permission.assert({
                action: name,
                resources: [target.resource],
                save: ["*"],
                sessionID: context.sessionID,
                agent: context.agent,
                source,
              })
              const items = yield* fs.readDirectoryEntries(target.canonical)
              const sorted = [...items].sort((a, b) => {
                if (a.type !== b.type) return a.type === "directory" ? -1 : 1
                return a.name.localeCompare(b.name)
              })
              const offset = input.offset ?? 1
              const limit = Math.min(input.limit ?? MAX_LIST_ENTRIES, MAX_LIST_ENTRIES)
              const selected = sorted.slice(offset - 1, offset - 1 + limit)
              return {
                entries: selected,
                path: target.resource,
                total: sorted.length,
                truncated: offset - 1 + selected.length < sorted.length,
              }
            }).pipe(
              Effect.mapError(() => new ToolFailure({ message: `Unable to list ${input.path ?? "."}` })),
            ),
        }),
      })
      .pipe(Effect.orDie)
  }),
)

export const node = makeLocationNode({
  name: "tool/list",
  layer,
  deps: [ToolRegistry.node, FSUtil.node, LocationMutation.node, PermissionV2.node],
})
