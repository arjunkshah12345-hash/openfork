import { describe, expect } from "bun:test"
import { Effect } from "effect"
import { LayerNode } from "@openfork-ai/core/effect/layer-node"
import { FSUtil } from "@openfork-ai/core/fs-util"
import { ModelsDev } from "@openfork-ai/core/models-dev"
import { ProviderV2 } from "@openfork-ai/core/provider"

import { Provider } from "@/provider/provider"
import { Env } from "@/env"
import { Auth } from "@/auth"
import { Config } from "@/config/config"
import { Plugin } from "../../src/plugin/index"
import { RuntimeFlags } from "@/effect/runtime-flags"
import { testEffect } from "../lib/effect"

const list = Provider.use.list()

const it = testEffect(
  LayerNode.compile(
    LayerNode.group([
      Provider.node,
      FSUtil.node,
      Env.node,
      Config.node,
      Auth.node,
      Plugin.node,
      ModelsDev.node,
      RuntimeFlags.node,
    ]),
    [[RuntimeFlags.node, RuntimeFlags.layer({})]],
  ),
)

const agentsOnPATH = ["codex", "claude", "opencode", "openfork", "gemini"].filter((bin) => {
  try {
    return Bun.spawnSync(["which", bin]).exitCode === 0
  } catch {
    return false
  }
})

describe("local-agent provider auto-detection", () => {
  it.instance("creates local-agent provider when agents installed", () =>
    Effect.gen(function* () {
      const providers = yield* list
      const localAgentID = ProviderV2.ID.make("local-agent")
      const localAgent = providers[localAgentID]

      if (agentsOnPATH.length > 0) {
        expect(localAgent).toBeDefined()
        expect(localAgent!.name).toBe("Local CLI Agents")
        expect(localAgent!.source).toBe("custom")
      } else {
        expect(localAgent).toBeUndefined()
      }
    }),
  )

  it.instance("sets api.npm sentinel on all local-agent models", () =>
    Effect.gen(function* () {
      const providers = yield* list
      const localAgent = providers[ProviderV2.ID.make("local-agent")]
      if (!localAgent) return

      for (const modelInfo of Object.values(localAgent.models)) {
        expect(modelInfo.api.npm).toBe("@openfork-ai/local-agent")
        expect(modelInfo.api.id).toBe(modelInfo.id)
        expect(modelInfo.family).toBe("local")
      }
    }),
  )

  it.instance("assigns correct providerID to all models", () =>
    Effect.gen(function* () {
      const providers = yield* list
      const localAgent = providers[ProviderV2.ID.make("local-agent")]
      if (!localAgent) return

      for (const modelInfo of Object.values(localAgent.models)) {
        expect(modelInfo.providerID).toBe(ProviderV2.ID.make("local-agent"))
      }
    }),
  )

  it.instance("stores binary paths in commands option", () =>
    Effect.gen(function* () {
      const providers = yield* list
      const localAgent = providers[ProviderV2.ID.make("local-agent")]
      if (!localAgent) return

      const commands = localAgent.options?.["commands"] as Record<string, string> | undefined
      expect(commands).toBeDefined()

      for (const [agentID, binPath] of Object.entries(commands!)) {
        expect(typeof agentID).toBe("string")
        expect(typeof binPath).toBe("string")
        expect(binPath.length).toBeGreaterThan(0)
      }
    }),
  )

  it.instance("sets correct capabilities for reasoning/attachment/toolcall", () =>
    Effect.gen(function* () {
      const providers = yield* list
      const localAgent = providers[ProviderV2.ID.make("local-agent")]
      if (!localAgent) return

      for (const modelInfo of Object.values(localAgent.models)) {
        expect(modelInfo.capabilities.reasoning).toBeTrue()
        expect(modelInfo.capabilities.attachment).toBeTrue()
        expect(modelInfo.capabilities.toolcall).toBeFalse()
        expect(modelInfo.capabilities.temperature).toBeFalse()
        expect(modelInfo.capabilities.input.text).toBeTrue()
        expect(modelInfo.capabilities.input.audio).toBeFalse()
        expect(modelInfo.capabilities.input.image).toBeFalse()
        expect(modelInfo.capabilities.input.video).toBeFalse()
        expect(modelInfo.capabilities.input.pdf).toBeFalse()
        expect(modelInfo.capabilities.interleaved).toBeFalse()
      }
    }),
  )

  it.instance("sets zero cost for all local models", () =>
    Effect.gen(function* () {
      const providers = yield* list
      const localAgent = providers[ProviderV2.ID.make("local-agent")]
      if (!localAgent) return

      for (const modelInfo of Object.values(localAgent.models)) {
        expect(modelInfo.cost.input).toBe(0)
        expect(modelInfo.cost.output).toBe(0)
        expect(modelInfo.cost.cache.read).toBe(0)
        expect(modelInfo.cost.cache.write).toBe(0)
      }
    }),
  )

  it.instance("registers codex model variants with expected names", () =>
    Effect.gen(function* () {
      const providers = yield* list
      const localAgent = providers[ProviderV2.ID.make("local-agent")]
      if (!localAgent || !agentsOnPATH.includes("codex")) return

      const modelIds = Object.keys(localAgent.models).filter((id) => id.startsWith("codex"))
      expect(modelIds).toContain("codex")

      const names = modelIds.map((id) => localAgent.models[id].name)
      expect(names).toContain("Codex")
      expect(names).toContain("Codex (o3)")
    }),
  )

  it.instance("registers gemini model variants with expected names", () =>
    Effect.gen(function* () {
      const providers = yield* list
      const localAgent = providers[ProviderV2.ID.make("local-agent")]
      if (!localAgent || !agentsOnPATH.includes("gemini")) return

      const modelIds = Object.keys(localAgent.models).filter((id) => id.startsWith("gemini"))
      expect(modelIds).toContain("gemini-code")

      const names = modelIds.map((id) => localAgent.models[id].name)
      expect(names).toContain("Gemini Code")
      expect(names).toContain("Gemini 2.5 Pro")
    }),
  )

  it.instance("registers claude model variants when installed", () =>
    Effect.gen(function* () {
      const providers = yield* list
      const localAgent = providers[ProviderV2.ID.make("local-agent")]
      if (!localAgent || !agentsOnPATH.includes("claude")) return

      const modelIds = Object.keys(localAgent.models).filter((id) => id.startsWith("claude"))
      expect(modelIds).toContain("claude-code")

      const names = modelIds.map((id) => localAgent.models[id].name)
      expect(names).toContain("Claude Code")
    }),
  )

  it.instance("registers opencode model variants when installed", () =>
    Effect.gen(function* () {
      const providers = yield* list
      const localAgent = providers[ProviderV2.ID.make("local-agent")]
      if (!localAgent || !agentsOnPATH.includes("opencode")) return

      const modelIds = Object.keys(localAgent.models).filter((id) => id.startsWith("opencode"))
      expect(modelIds).toContain("opencode")

      const names = modelIds.map((id) => localAgent.models[id].name)
      expect(names).toContain("OpenCode")
    }),
  )

  it.instance("sets status active on all models", () =>
    Effect.gen(function* () {
      const providers = yield* list
      const localAgent = providers[ProviderV2.ID.make("local-agent")]
      if (!localAgent) return

      for (const modelInfo of Object.values(localAgent.models)) {
        expect(modelInfo.status).toBe("active")
      }
    }),
  )

  it.instance("sets model options with per-agent args and stdin flags", () =>
    Effect.gen(function* () {
      const providers = yield* list
      const localAgent = providers[ProviderV2.ID.make("local-agent")]
      if (!localAgent) return

      const modelIds = Object.keys(localAgent.models)
      expect(modelIds.length).toBeGreaterThan(0)

      const openforkModels = modelIds.filter((k) => k.startsWith("openfork"))
      const claudeModels = modelIds.filter((k) => k.startsWith("claude-code"))
      const interactiveModels = modelIds.filter((k) => k.startsWith("codex") || k.startsWith("opencode") || k.startsWith("gemini"))

      for (const k of openforkModels) {
        expect(localAgent.models[k].options.stdin).toBe(true)
        expect(localAgent.models[k].options.args).toEqual([])
      }
      for (const k of claudeModels) {
        expect(localAgent.models[k].options.stdin).toBe(false, `expected stdin=false for ${k}, got ${JSON.stringify(localAgent.models[k].options)}`)
        expect(localAgent.models[k].options.args).toEqual(["-p"])
      }
      for (const k of interactiveModels) {
        expect(localAgent.models[k].options.stdin).toBe(false, `expected stdin=false for ${k}, got ${JSON.stringify(localAgent.models[k].options)}`)
        expect(localAgent.models[k].options.args).toEqual(["--prompt"])
      }
    }),
  )
})

describe("local-agent correctness invariants", () => {
  it.instance("every model has matching command in options.commands", () =>
    Effect.gen(function* () {
      const providers = yield* list
      const localAgent = providers[ProviderV2.ID.make("local-agent")]
      if (!localAgent) return

      const commands = localAgent.options?.["commands"] as Record<string, string> | undefined
      expect(commands).toBeDefined()
      if (!commands) return

      for (const modelInfo of Object.values(localAgent.models)) {
        const agentPrefix = modelInfo.id.replace(/-.+$/, "")
        const hasMatchingCommand =
          commands[modelInfo.id] !== undefined ||
          Object.keys(commands).some((k) => modelInfo.id.startsWith(k) || k.startsWith(agentPrefix))
        expect(hasMatchingCommand).toBeTrue()
      }
    }),
  )

  it.instance("getLanguage sentinel is exclusive to local-agent models", () =>
    Effect.gen(function* () {
      const providers = yield* list
      for (const [, provider] of Object.entries(providers)) {
        for (const modelInfo of Object.values(provider.models)) {
          if (provider.id === ProviderV2.ID.make("local-agent")) {
            expect(modelInfo.api.npm).toBe("@openfork-ai/local-agent")
          } else {
            expect(modelInfo.api.npm).not.toBe("@openfork-ai/local-agent")
          }
        }
      }
    }),
  )
})

describe("provider list includes local-agent for CLI consumption", () => {
  it.instance("local-agent appears in all providers array", () =>
    Effect.gen(function* () {
      const providers = yield* list
      if (agentsOnPATH.length > 0) {
        expect(Object.keys(providers)).toContain(ProviderV2.ID.make("local-agent"))
      }
    }),
  )
})
