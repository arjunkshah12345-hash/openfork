export * as NotebookTool from "./notebook"

import { ToolFailure } from "@openfork-ai/llm"
import { Effect, Layer, Schema } from "effect"
import { makeLocationNode } from "../effect/app-node"
import { FileMutation } from "../file-mutation"
import { FSUtil } from "../fs-util"
import { LocationMutation } from "../location-mutation"
import { PermissionV2 } from "../permission"
import { ToolRegistry } from "./registry"
import { Tool } from "./tool"
import { Tools } from "./tools"

export const name = "notebook"

const CellOutput = Schema.Struct({
  index: Schema.Number,
  type: Schema.String,
  source: Schema.String,
  outputCount: Schema.Number,
})

const Input = Schema.Struct({
  path: Schema.String.annotate({ description: "Path to the .ipynb file" }),
  operation: Schema.Literals(["read", "edit", "insert", "delete"]).pipe(Schema.optional).annotate({
    description: "Notebook operation. Defaults to read.",
  }),
  index: Schema.Number.pipe(Schema.optional).annotate({ description: "Zero-based cell index for edit/insert/delete" }),
  source: Schema.Array(Schema.String).pipe(Schema.optional).annotate({ description: "New source lines" }),
  type: Schema.Literals(["code", "markdown"]).pipe(Schema.optional).annotate({ description: "Cell type" }),
  maxChars: Schema.Number.pipe(Schema.optional).annotate({ description: "Maximum source characters per cell. Defaults to 500." }),
})

const Output = Schema.Struct({
  path: Schema.String,
  operation: Schema.String,
  totalCells: Schema.Number,
  cells: Schema.Array(CellOutput).pipe(Schema.optional),
})

interface Notebook {
  nbformat: number
  nbformat_minor: number
  cells: Array<{
    cell_type: string
    source: string | string[]
    outputs?: unknown[]
    metadata?: Record<string, unknown>
  }>
  metadata?: Record<string, unknown>
}

const cellSource = (source: string | string[]) => (Array.isArray(source) ? source : [source]).join("")

const readNotebook = (fs: FSUtil.Interface, filepath: string) =>
  Effect.gen(function* () {
    const content = yield* fs.readFileStringSafe(filepath)
    if (content === undefined) return yield* new ToolFailure({ message: `File not found: ${filepath}` })
    const notebook = yield* Effect.try({
      try: () => JSON.parse(content) as Notebook,
      catch: () => new ToolFailure({ message: `Invalid notebook JSON: ${filepath}` }),
    })
    if (!notebook.nbformat || !Array.isArray(notebook.cells))
      return yield* new ToolFailure({ message: `Invalid notebook format: ${filepath}` })
    return notebook
  }).pipe(Effect.mapError((error) => (error instanceof ToolFailure ? error : new ToolFailure({ message: "Unable to read notebook" }))))

const layer = Layer.effectDiscard(
  Effect.gen(function* () {
    const tools = yield* Tools.Service
    const fs = yield* FSUtil.Service
    const mutation = yield* LocationMutation.Service
    const files = yield* FileMutation.Service
    const permission = yield* PermissionV2.Service

    yield* tools
      .register({
        [name]: Tool.make({
          description: "Read or edit Jupyter notebook (.ipynb) cells.",
          input: Input,
          output: Output,
          toModelOutput: ({ output }) => [{ type: "text", text: JSON.stringify(output) }],
          execute: (input, context) =>
            Effect.gen(function* () {
              const target = yield* mutation.resolve({ path: input.path, kind: "file" }).pipe(
                Effect.mapError(() => new ToolFailure({ message: `Unable to resolve notebook path: ${input.path}` })),
              )
              const source = { type: "tool" as const, messageID: context.assistantMessageID, callID: context.toolCallID }
              yield* permission.assert({
                action: input.operation === "read" || !input.operation ? name : "edit",
                resources: [target.resource],
                save: ["*"],
                sessionID: context.sessionID,
                agent: context.agent,
                source,
              }).pipe(Effect.mapError(() => new ToolFailure({ message: `Notebook access denied for ${target.resource}` })))
              const notebook = yield* readNotebook(fs, target.canonical)
              const operation = input.operation ?? "read"

              if (operation !== "read") {
                if (input.index === undefined) return yield* new ToolFailure({ message: "index is required" })
                if (operation === "delete") {
                  if (input.index < 0 || input.index >= notebook.cells.length)
                    return yield* new ToolFailure({ message: `Cell index ${input.index} out of range` })
                  notebook.cells.splice(input.index, 1)
                }
                if (operation === "insert") {
                  notebook.cells.splice(input.index + 1, 0, {
                    cell_type: input.type ?? "code",
                  source: [...(input.source ?? [""])],
                    metadata: {},
                  })
                }
                if (operation === "edit") {
                  if (input.index < 0 || input.index >= notebook.cells.length)
                    return yield* new ToolFailure({ message: `Cell index ${input.index} out of range` })
                  const cell = notebook.cells[input.index]
                  if (input.source) cell.source = [...input.source]
                  if (input.type) cell.cell_type = input.type
                }
                yield* files.writeTextPreservingBom({
                  target,
                  content: JSON.stringify(notebook, null, 1),
                }).pipe(Effect.mapError(() => new ToolFailure({ message: `Unable to write notebook: ${target.resource}` })))
              }

              const maxChars = input.maxChars ?? 500
              return {
                path: target.resource,
                operation,
                totalCells: notebook.cells.length,
                cells: notebook.cells.map((cell, index) => ({
                  index,
                  type: cell.cell_type,
                  source: cellSource(cell.source).slice(0, maxChars),
                  outputCount: cell.outputs?.length ?? 0,
                })),
              }
            }).pipe(Effect.mapError((error) => (error instanceof ToolFailure ? error : new ToolFailure({ message: "Notebook operation failed" })))),
        }),
      })
      .pipe(Effect.orDie)
  }),
)

export const node = makeLocationNode({
  name: "tool/notebook",
  layer,
  deps: [ToolRegistry.node, FSUtil.node, FileMutation.node, LocationMutation.node, PermissionV2.node],
})
