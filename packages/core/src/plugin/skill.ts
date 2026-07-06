/// <reference path="../markdown.d.ts" />

export * as SkillPlugin from "./skill"

import { define } from "./internal"
import { Effect } from "effect"
import { AbsolutePath } from "../schema"
import { SkillV2 } from "../skill"
import customizeOpenforkContent from "./skill/customize-openfork.md" with { type: "text" }

export const CustomizeOpenforkContent = customizeOpenforkContent

export const Plugin = define({
  id: "skill",
  effect: Effect.fn(function* (ctx) {
    yield* ctx.skill.transform((draft) => {
      draft.source(
        SkillV2.EmbeddedSource.make({
          type: "embedded",
          skill: SkillV2.Info.make({
            name: "customize-openfork",
            description:
              "Use ONLY when the user is editing or creating OpenFork's own configuration: openfork.jsonc, files under .openfork/, or files under ~/.config/openfork/. Also use when creating or fixing OpenFork agents, subagents, commands, skills, plugins, MCP servers, or permission rules. Do not use for the user's own application code, or for any project that is not configuring OpenFork itself.",
            location: AbsolutePath.make("/builtin/customize-openfork.md"),
            content: CustomizeOpenforkContent,
          }),
        }),
      )
    })
  }),
})
