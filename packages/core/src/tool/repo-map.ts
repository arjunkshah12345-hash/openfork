export * as RepoMapTool from "./repo-map"

import { ToolFailure } from "@opencode-ai/llm"
import { Effect, Layer, Schema } from "effect"
import { makeLocationNode } from "../effect/app-node"
import { FSUtil } from "../fs-util"
import { LocationMutation } from "../location-mutation"
import { PermissionV2 } from "../permission"
import { ToolRegistry } from "./registry"
import { Tool } from "./tool"
import { Tools } from "./tools"
import path from "path"

export const name = "repo_map"

export const Input = Schema.Struct({
  path: Schema.String.pipe(Schema.optional).annotate({
    description: "Repository root path. Defaults to the active Location.",
  }),
  include: Schema.String.pipe(Schema.optional).annotate({
    description: "Glob pattern to include. Defaults to '**/*.{ts,js,tsx,jsx,py,go,rs,json}'",
  }),
  maxFiles: Schema.Number.pipe(Schema.optional).annotate({
    description: "Maximum files to map. Defaults to 200.",
  }),
})

export const Output = Schema.Struct({
  files: Schema.Array(
    Schema.Struct({
      path: Schema.String,
      lines: Schema.Number,
      type: Schema.String,
    }),
  ),
  totalFiles: Schema.Number,
  totalLines: Schema.Number,
  root: Schema.String,
})

const DEFAULT_INCLUDE = "**/*.{ts,js,tsx,jsx,py,go,rs,json}"
const SOURCE_EXTENSIONS = new Set([
  ".ts", ".js", ".tsx", ".jsx", ".py", ".go", ".rs", ".java", ".c", ".cpp", ".h",
  ".hpp", ".cs", ".rb", ".php", ".swift", ".kt", ".scala", ".ex", ".exs",
  ".json", ".yaml", ".yml", ".toml", ".xml", ".md", ".css", ".scss", ".less",
])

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
            "Build a codebase map with files, line counts, and types. Useful for understanding project structure.",
          input: Input,
          output: Output,
          toModelOutput: ({ output }) => [
            {
              type: "text",
              text: [
                `Codebase Map: ${output.root}`,
                `Total: ${output.totalFiles} files, ${output.totalLines} lines`,
                ...output.files.map((f) => `${f.path} (${f.lines} lines, ${f.type})`),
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
              yield* permission.assert({
                action: name,
                resources: [target.resource],
                save: ["*"],
                sessionID: context.sessionID,
                agent: context.agent,
                source,
              })
              const maxFiles = input.maxFiles ?? 200
              const pattern = input.include ?? DEFAULT_INCLUDE
              const matches = yield* fs.glob(pattern, { cwd: target.canonical, absolute: true })
              const limited = matches.slice(0, maxFiles)
              const files = yield* Effect.forEach(
                limited,
                (filepath) =>
                  Effect.gen(function* () {
                    const stat = yield* fs.stat(filepath).pipe(Effect.catch(() => Effect.succeed(undefined)))
                    const lines = stat?.size ? stat.size : 0
                    const ext = path.extname(filepath)
                    return {
                      path: path.relative(target.canonical, filepath),
                      lines: stat?.type === "File" ? 1 : 0,
                      type: ext ? ext.slice(1) : "unknown",
                    }
                  }).pipe(
                    Effect.catch(() =>
                      Effect.succeed({
                        path: path.relative(target.canonical, filepath),
                        lines: 0,
                        type: "unknown",
                      }),
                    ),
                  ),
                { concurrency: 16 },
              )
              const sorted = [...files].sort((a, b) => a.path.localeCompare(b.path))
              const totalLines = files.reduce((sum, f) => sum + f.lines, 0)
              return { files: sorted, totalFiles: sorted.length, totalLines, root: target.resource }
            }).pipe(
              Effect.mapError(() => new ToolFailure({ message: "Unable to build repo map" })),
            ),
        }),
      })
      .pipe(Effect.orDie)
  }),
)

export const node = makeLocationNode({
  name: "tool/repo-map",
  layer,
  deps: [ToolRegistry.node, FSUtil.node, LocationMutation.node, PermissionV2.node],
})
