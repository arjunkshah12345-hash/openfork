export * as NotebookTool from "./notebook"

import { ToolFailure } from "@opencode-ai/llm"
import { Effect, Layer, Schema } from "effect"
import { makeLocationNode } from "../effect/app-node"
import { FSUtil } from "../fs-util"
import { FileMutation } from "../file-mutation"
import { LocationMutation } from "../location-mutation"
import { PermissionV2 } from "../permission"
import { ToolRegistry } from "./registry"
import { Tool } from "./tool"
import { Tools } from "./tools"

export const name = "notebook"

const Cell = Schema.Struct({
  type: Schema.Literal("code", "markdown"),
  source: Schema.Array(Schema.String),
  outputs: Schema.Array(Schema.Unknown).pipe(Schema.optional),
  metadata: Schema.Record({ key: Schema.String, value: Schema.Unknown }).pipe(Schema.optional),
})

const CellIndexed = Schema.Struct({
  index: Schema.Number,
  type: Schema.String,
  source: Schema.String,
  outputCount: Schema.Number,
})

export const ReadInput = Schema.Struct({
  path: Schema.String.annotate({ description: "Path to the .ipynb file" }),
  maxChars: Schema.Number.pipe(Schema.optional).annotate({
    description: "Maximum characters of source to return per cell. Defaults to 500.",
  }),
})

export const ReadOutput = Schema.Struct({
  path: Schema.String,
  nbformat: Schema.Number,
  nbformatMinor: Schema.Number,
  cells: Schema.Array(CellIndexed),
  totalCells: Schema.Number,
})

export const EditInput = Schema.Struct({
  path: Schema.String.annotate({ description: "Path to the .ipynb file" }),
  index: Schema.Number.annotate({ description: "Zero-based cell index to edit" }),
  source: Schema.Array(Schema.String).pipe(Schema.optional).annotate({
    description: "New source lines for the cell",
  }),
  type: Schema.optional(Schema.Literal("code", "markdown")).annotate({
    description: "New cell type",
  }),
  operation: Schema.optional(Schema.Literal("edit", "insert", "delete")).annotate({
    description: "Operation: edit, insert (after index), or delete. Defaults to edit.",
  }),
})

export const EditOutput = Schema.Struct({
  path: Schema.String,
  operation: Schema.String,
  cellIndex: Schema.Number,
  totalCells: Schema.Number,
})

const Input = Schema.Union([ReadInput, EditInput])
const Output = Schema.Union([ReadOutput, EditOutput])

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

function ensureStringArray(source: string | string[]): string[] {
  return Array.isArray(source) ? source : [source]
}

function cellSource(source: string | string[]): string {
  const lines = ensureStringArray(source)
  return lines.join("")
}

const layer = Layer.effectDiscard(
  Effect.gen(function* () {
    const tools = yield* Tools.Service
    const fs = yield* FSUtil.Service
    const mutation = yield* LocationMutation.Service
    const files = yield* FileMutation.Service
    const permission = yield* PermissionV2.Service

    const readNotebook = Effect.fn("Notebook.read")(function* (filepath: string) {
      const content = yield* fs.readFileStringSafe(filepath)
      if (!content) return yield* new Error(`File not found: ${filepath}`)
      const notebook: Notebook = JSON.parse(content)
      if (!notebook.nbformat || !Array.isArray(notebook.cells))
        return yield* new Error(`Invalid notebook format: ${filepath}`)
      return notebook
    })

    const read = Effect.fn("Notebook.readTool")(function* (input: typeof ReadInput.Type, context: any) {
      const source = {
        type: "tool" as const,
        messageID: context.assistantMessageID,
        callID: context.toolCallID,
      }
      const target = yield* mutation.resolve({ path: input.path, kind: "file" })
      yield* permission.assert({
        action: name,
        resources: [target.resource],
        save: ["*"],
        sessionID: context.sessionID,
        agent: context.agent,
        source,
      })
      const notebook = yield* readNotebook(target.canonical)
      const maxChars = input.maxChars ?? 500
      const cells = notebook.cells.map((cell, i) => ({
        index: i,
        type: cell.cell_type,
        source: cellSource(cell.source).slice(0, maxChars),
        outputCount: cell.outputs?.length ?? 0,
      }))
      return {
        path: target.resource,
        nbformat: notebook.nbformat,
        nbformatMinor: notebook.nbformat_minor,
        cells,
        totalCells: notebook.cells.length,
      } as typeof ReadOutput.Type
    })

    const edit = Effect.fn("Notebook.edit")(function* (input: typeof EditInput.Type, context: any) {
      const source = {
        type: "tool" as const,
        messageID: context.assistantMessageID,
        callID: context.toolCallID,
      }
      const target = yield* mutation.resolve({ path: input.path, kind: "file" })
      const external = target.externalDirectory
      if (external)
        yield* permission.assert({
          ...LocationMutation.externalDirectoryPermission(external),
          sessionID: context.sessionID,
          agent: context.agent,
          source,
        })
      yield* permission.assert({
        action: "edit",
        resources: [target.resource],
        save: ["*"],
        sessionID: context.sessionID,
        agent: context.agent,
        source,
      })
      const notebook = yield* readNotebook(target.canonical)
      const op = input.operation ?? "edit"

      if (op === "delete") {
        if (input.index < 0 || input.index >= notebook.cells.length)
          return yield* new Error(`Cell index ${input.index} out of range`)
        notebook.cells.splice(input.index, 1)
      } else if (op === "insert") {
        const newCell: any = {
          cell_type: input.type ?? "code",
          source: input.source ?? [""],
          metadata: {},
        }
        notebook.cells.splice(input.index + 1, 0, newCell)
      } else {
        if (input.index < 0 || input.index >= notebook.cells.length)
          return yield* new Error(`Cell index ${input.index} out of range`)
        const cell = notebook.cells[input.index]
        if (input.source) cell.source = input.source
        if (input.type) cell.cell_type = input.type
      }

      const raw = yield* fs.readFileStringSafe(target.canonical)
      const existing = raw ?? ""
      const isPrettified = existing.includes('"metadata"')
      const content = isPrettified
        ? JSON.stringify(notebook, null, 1)
        : JSON.stringify(notebook)
      yield* files.writeTextPreservingBom({ target, content })

      return {
        path: target.resource,
        operation: op,
        cellIndex: input.index,
        totalCells: notebook.cells.length,
      } as typeof EditOutput.Type
    })

    yield* tools
      .register({
        [name]: Tool.make({
          description:
            "Read or edit Jupyter notebook (.ipynb) files. Supports reading with cell indices, types, and source preview. Edit supports edit/insert/delete operations on cells.",
          input: Input as any,
          output: Output as any,
          toModelOutput: ({ output }) => [
            { type: "text", text: JSON.stringify(output) },
          ],
          execute: (input, context) =>
            Effect.gen(function* () {
              const isRead = "nbformat" in (input as any) || (!("operation" in (input as any)) && "maxChars" in (input as any))
              if (isRead || (!("operation" in (input as any)) && "source" in (input as any) === false))
                return (yield* read(input as any, context)) as any
              return (yield* edit(input as any, context)) as any
            }).pipe(
              Effect.mapError(
                (error) => new ToolFailure({ message: error instanceof Error ? error.message : "Notebook operation failed" }),
              ),
            ),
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
