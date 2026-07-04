export * as SkillSearchTool from "./skill-search"

import { ToolFailure } from "@opencode-ai/llm"
import { Effect, Layer, Schema } from "effect"
import { makeLocationNode } from "../effect/app-node"
import { FSUtil } from "../fs-util"
import { PermissionV2 } from "../permission"
import { ToolRegistry } from "./registry"
import { Tool } from "./tool"
import { Tools } from "./tools"
import path from "path"
import fs from "fs"

export const name = "skill_search"

const SKILL_DIRS = [
  path.join(process.env.HOME || "~", ".agents", "skills"),
  path.join(process.env.HOME || "~", ".claude", "skills"),
  path.join(process.env.HOME || "~", ".config", "opencode", "skills"),
]

export const SearchInput = Schema.Struct({
  query: Schema.String.annotate({ description: "Search query for finding relevant skills" }),
})

export const SearchOutput = Schema.Struct({
  results: Schema.Array(
    Schema.Struct({
      name: Schema.String,
      description: Schema.String,
      path: Schema.String,
      score: Schema.Number,
    }),
  ),
})

export const ActivateInput = Schema.Struct({
  name: Schema.String.annotate({ description: "Name of the skill to activate" }),
})

export const ActivateOutput = Schema.Struct({
  activated: Schema.Boolean,
  name: Schema.String,
  path: Schema.optional(Schema.String),
})

function findSkillFiles(): { name: string; path: string }[] {
  const results: { name: string; path: string }[] = []
  for (const dir of SKILL_DIRS) {
    try {
      if (!fs.existsSync(dir)) continue
      const entries = fs.readdirSync(dir, { withFileTypes: true })
      for (const entry of entries) {
        if (entry.isDirectory()) {
          const skillMd = path.join(dir, entry.name, "SKILL.md")
          if (fs.existsSync(skillMd)) results.push({ name: entry.name, path: skillMd })
        }
      }
    } catch {}
  }
  return results
}

function findSkillByName(name: string): { name: string; path: string } | undefined {
  return findSkillFiles().find((s) => s.name === name)
}

const layer = Layer.effectDiscard(
  Effect.gen(function* () {
    const tools = yield* Tools.Service
    const permission = yield* PermissionV2.Service

    yield* tools
      .register({
        skill_search: Tool.make({
          description: "Search installed and marketplace skills by query. Returns matching skill names and descriptions.",
          input: SearchInput,
          output: SearchOutput,
          toModelOutput: ({ output }) => [
            {
              type: "text",
              text: [
                `Skill search results for '${output.results.length > 0 ? output.results[0]?.name : ""}':`,
                ...output.results.map((r) => `  ${r.name}: ${r.description} (score: ${r.score.toFixed(2)})`),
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
              yield* permission.assert({
                action: "skill",
                resources: [input.query],
                save: ["*"],
                sessionID: context.sessionID,
                agent: context.agent,
                source,
              })
              const skills = findSkillFiles()
              const query = input.query.toLowerCase()
              const scored = skills
                .map((s) => {
                  let score = 0
                  const name = s.name.toLowerCase()
                  if (name === query) score = 100
                  else if (name.includes(query)) score = 50
                  else if (query.includes(name)) score = 30
                  try {
                    const content = fs.readFileSync(s.path, "utf-8").toLowerCase()
                    if (content.includes(query)) score += 20
                  } catch {}
                  return { ...s, score }
                })
                .filter((s) => s.score > 0)
                .sort((a, b) => b.score - a.score)
              return {
                results: scored.map((s) => ({
                  name: s.name,
                  description: `${s.name} skill`,
                  path: s.path,
                  score: s.score,
                })),
              }
            }).pipe(Effect.mapError(() => new ToolFailure({ message: "Skill search failed" }))),
        }),
        skill_activate: Tool.make({
          description: "Activate a skill by name for persistent use in subsequent turns.",
          input: ActivateInput,
          output: ActivateOutput,
          toModelOutput: ({ output }) => [
            {
              type: "text",
              text: output.activated
                ? `Skill '${output.name}' activated from ${output.path}`
                : `Skill '${output.name}' not found`,
            },
          ],
          execute: (input, context) =>
            Effect.gen(function* () {
              const source = {
                type: "tool" as const,
                messageID: context.assistantMessageID,
                callID: context.toolCallID,
              }
              yield* permission.assert({
                action: "skill",
                resources: [input.name],
                save: ["*"],
                sessionID: context.sessionID,
                agent: context.agent,
                source,
              })
              const skill = yield* Effect.sync(() => findSkillByName(input.name))
              if (!skill) return { activated: false, name: input.name }
              return { activated: true, name: skill.name, path: skill.path }
            }).pipe(Effect.mapError(() => new ToolFailure({ message: "Skill activation failed" }))),
        }),
      })
      .pipe(Effect.orDie)
  }),
)

export const node = makeLocationNode({
  name: "tool/skill-search",
  layer,
  deps: [ToolRegistry.node, PermissionV2.node],
})
