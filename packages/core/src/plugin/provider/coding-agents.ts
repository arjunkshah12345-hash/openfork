import { Effect } from "effect"
import type { PluginContext } from "@openfork-ai/plugin/v2/effect"

export const CodingAgentsPlugin = {
  id: "coding-agents",
  effect: Effect.fn(function* (ctx: PluginContext) {
    yield* ctx.catalog.transform(
      Effect.fn(function* (catalog) {
        // Codex CLI — free coding agent using OpenAI models via ChatGPT OAuth
        catalog.provider.update("codex", (provider) => {
          provider.name = "Codex"
          provider.api = { type: "native", url: "", settings: {} }
          provider.request.body.apiKey = "oauth"
        })
        catalog.model.update("codex", "codex-latest", (model) => {
          model.name = "Codex Latest"
          model.api = { id: "gpt-5.5-codex-spark", type: "native", settings: {} }
          model.capabilities = { input: ["text", "image"], output: ["text"], tools: true }
          model.enabled = true
          model.status = "active"
          model.limit = { context: 200_000, input: 136_000, output: 128_000 }
          model.cost = [{ input: 0, output: 0, cache: { read: 0, write: 0 } }]
        })

        // Claude Code — Anthropic's terminal-based coding agent
        catalog.provider.update("claude-code", (provider) => {
          provider.name = "Claude Code"
          provider.api = { type: "native", url: "", settings: {} }
          provider.request.body.apiKey = "oauth"
        })
        catalog.model.update("claude-code", "claude-code-latest", (model) => {
          model.name = "Claude Code Latest"
          model.api = { id: "claude-4-sonnet", type: "native", settings: {} }
          model.capabilities = { input: ["text", "image"], output: ["text"], tools: true }
          model.enabled = true
          model.status = "active"
          model.limit = { context: 200_000, input: 150_000, output: 64_000 }
          model.cost = [{ input: 0, output: 0, cache: { read: 0, write: 0 } }]
        })

        // Cursor Agent — AI-native code editor with cloud agents
        catalog.provider.update("cursor", (provider) => {
          provider.name = "Cursor Agent"
          provider.api = { type: "native", url: "", settings: {} }
          provider.request.body.apiKey = "oauth"
        })
        catalog.model.update("cursor", "cursor-agent-latest", (model) => {
          model.name = "Cursor Latest"
          model.api = { id: "cursor-agent", type: "native", settings: {} }
          model.capabilities = { input: ["text", "image"], output: ["text"], tools: true }
          model.enabled = true
          model.status = "active"
          model.limit = { context: 128_000, input: 96_000, output: 32_000 }
          model.cost = [{ input: 0, output: 0, cache: { read: 0, write: 0 } }]
        })

        // Freebuff — Free open-source AI coding agent
        catalog.provider.update("freebuff", (provider) => {
          provider.name = "Freebuff"
          provider.api = { type: "native", url: "", settings: {} }
          provider.request.body.apiKey = "public"
        })
        catalog.model.update("freebuff", "freebuff-latest", (model) => {
          model.name = "Freebuff Latest"
          model.api = { id: "freebuff-default", type: "native", settings: {} }
          model.capabilities = { input: ["text"], output: ["text"], tools: true }
          model.enabled = true
          model.status = "active"
          model.limit = { context: 128_000, input: 96_000, output: 32_000 }
          model.cost = [{ input: 0, output: 0, cache: { read: 0, write: 0 } }]
        })
      }),
    )
  }),
}
