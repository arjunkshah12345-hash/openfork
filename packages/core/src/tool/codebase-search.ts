export * as CodebaseSearchTool from "./codebase-search"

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

export const name = "codebase_search"

export const Input = Schema.Struct({
  query: Schema.String.annotate({
    description: "Search query - keywords to find in source code",
  }),
  path: Schema.String.pipe(Schema.optional).annotate({
    description: "Search root path. Defaults to the active Location.",
  }),
  include: Schema.String.pipe(Schema.optional).annotate({
    description: "Glob pattern for files to search. Defaults to '**/*.{ts,js,tsx,jsx,py,go,rs,json}'",
  }),
  maxResults: Schema.Number.pipe(Schema.optional).annotate({
    description: "Maximum results to return. Defaults to 20.",
  }),
})

const SearchResult = Schema.Struct({
  file: Schema.String,
  line: Schema.Number,
  column: Schema.Number,
  match: Schema.String,
  context: Schema.String,
  score: Schema.Number,
})

export const Output = Schema.Struct({
  query: Schema.String,
  results: Schema.Array(SearchResult),
  total: Schema.Number,
  root: Schema.String,
})

const DEFAULT_INCLUDE = "**/*.{ts,js,tsx,jsx,py,go,rs,json,c,cpp,h,hpp,java,rs,rb,php,swift,kt}"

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
            "Keyword-scored code search across source files. Returns ranked snippets with file paths, line numbers, and matching context.",
          input: Input,
          output: Output,
          toModelOutput: ({ output }) => [
            {
              type: "text",
              text: [
                `Code search results for '${output.query}' (${output.total} matches):`,
                ...output.results.map(
                  (r) =>
                    `${r.file}:${r.line}:${r.column} (score: ${r.score.toFixed(2)})\n  ${r.context}`,
                ),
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
              const pattern = input.include ?? DEFAULT_INCLUDE
              const maxResults = input.maxResults ?? 20
              const matches = yield* fs.glob(pattern, { cwd: target.canonical, absolute: true })
              const query = input.query.toLowerCase()
              const results: Array<{
                file: string
                line: number
                column: number
                match: string
                context: string
                score: number
              }> = []

              for (const filepath of matches) {
                if (results.length >= maxResults * 5) break
                const content = yield* fs.readFileStringSafe(filepath)
                if (!content) continue
                const lines = content.split("\n")
                for (let i = 0; i < lines.length; i++) {
                  const line = lines[i]
                  const idx = line.toLowerCase().indexOf(query)
                  if (idx === -1) continue
                  const score = query.length / (i + 1)
                  const start = Math.max(0, idx - 40)
                  const end = Math.min(line.length, idx + query.length + 40)
                  const contextText = (start > 0 ? "..." : "") + line.slice(start, end) + (end < line.length ? "..." : "")
                  results.push({
                    file: path.relative(target.canonical, filepath),
                    line: i + 1,
                    column: idx + 1,
                    match: line.slice(idx, idx + query.length),
                    context: contextText,
                    score,
                  })
                }
              }

              results.sort((a, b) => b.score - a.score)
              const top = results.slice(0, maxResults)

              return { query: input.query, results: top, total: results.length, root: target.resource }
            }).pipe(
              Effect.mapError(() => new ToolFailure({ message: `Unable to search codebase for '${input.query}'` })),
            ),
        }),
      })
      .pipe(Effect.orDie)
  }),
)

export const node = makeLocationNode({
  name: "tool/codebase-search",
  layer,
  deps: [ToolRegistry.node, FSUtil.node, LocationMutation.node, PermissionV2.node],
})
