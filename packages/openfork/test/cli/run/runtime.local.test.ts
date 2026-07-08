import { describe, test, expect } from "bun:test"

import { detectLocalAgentsBins, pickDefaultModel } from "../../../src/cli/cmd/run/runtime.local"
import type { RunProvider } from "../../../src/cli/cmd/run/types"

describe("detectLocalAgentsBins", () => {
  test("returns array of installed agent bin names", () => {
    const bins = detectLocalAgentsBins()
    expect(bins).toBeInstanceOf(Array)
    for (const bin of bins) {
      expect(typeof bin).toBe("string")
      expect(["codex", "claude", "opencode", "openfork", "gemini"]).toContain(bin)
      expect(bin.length).toBeGreaterThan(0)
    }
  })

  test("always returns known agent names", () => {
    const bins = detectLocalAgentsBins()
    const known = new Set(["codex", "claude", "opencode", "openfork", "gemini"])
    for (const bin of bins) {
      expect(known.has(bin)).toBeTrue()
    }
  })
})

function provider(overrides?: Partial<RunProvider>): RunProvider {
  return {
    id: "test-provider",
    name: "Test",
    source: "custom",
    env: [],
    options: {},
    models: {},
    ...overrides,
  } as RunProvider
}

function model(id: string, name: string) {
  return {
    id,
    providerID: "local-agent",
    name,
    status: "active" as const,
    limit: { context: 0, output: 0 },
    cost: { input: 0, output: 0, cache: { read: 0, write: 0 } },
    capabilities: {
      temperature: false,
      reasoning: true,
      attachment: true,
      toolcall: false,
      input: { text: true, audio: false, image: false, video: false, pdf: false },
      output: { text: true, audio: false, image: false, video: false, pdf: false },
      interleaved: false,
    },
    api: { id, url: "", npm: "" },
    options: {},
    headers: {},
    release_date: "",
  }
}

describe("pickDefaultModel", () => {
  test("returns undefined when providers is undefined", () => {
    expect(pickDefaultModel(undefined)).toBeUndefined()
  })

  test("returns undefined when no providers given", () => {
    expect(pickDefaultModel([])).toBeUndefined()
  })

  test("returns undefined when no local-agent provider", () => {
    const result = pickDefaultModel([provider({ id: "anthropic" })])
    expect(result).toBeUndefined()
  })

  test("returns undefined when local-agent provider has no models", () => {
    const result = pickDefaultModel([provider({ id: "local-agent" })])
    expect(result).toBeUndefined()
  })

  test("returns undefined when only unknown models present", () => {
    const result = pickDefaultModel([
      provider({
        id: "local-agent",
        models: { "unknown-agent": model("unknown-agent", "Unknown") },
      }),
    ])
    expect(result).toBeUndefined()
  })

  test("picks codex as first priority", () => {
    const result = pickDefaultModel([
      provider({
        id: "local-agent",
        models: {
          codex: model("codex", "Codex"),
          "gemini-code": model("gemini-code", "Gemini Code"),
        },
      }),
    ])
    expect(result).toEqual({ providerID: "local-agent", modelID: "codex" })
  })

  test("picks claude when codex unavailable", () => {
    const result = pickDefaultModel([
      provider({
        id: "local-agent",
        models: {
          "claude-code": model("claude-code", "Claude Code"),
          "gemini-code": model("gemini-code", "Gemini Code"),
        },
      }),
    ])
    expect(result).toEqual({ providerID: "local-agent", modelID: "claude-code" })
  })

  test("picks opencode when codex and claude unavailable", () => {
    const result = pickDefaultModel([
      provider({
        id: "local-agent",
        models: {
          opencode: model("opencode", "OpenCode"),
          "gemini-code": model("gemini-code", "Gemini Code"),
        },
      }),
    ])
    expect(result).toEqual({ providerID: "local-agent", modelID: "opencode" })
  })

  test("picks gemini as last resort", () => {
    const result = pickDefaultModel([
      provider({
        id: "local-agent",
        models: { "gemini-code": model("gemini-code", "Gemini Code") },
      }),
    ])
    expect(result).toEqual({ providerID: "local-agent", modelID: "gemini-code" })
  })

  test("ignores non-local-agent providers in selection", () => {
    const result = pickDefaultModel([
      provider({ id: "anthropic", models: { "claude-sonnet-4": model("claude-sonnet-4", "Sonnet 4") } }),
      provider({ id: "openai", models: { "gpt-4o": model("gpt-4o", "GPT-4o") } }),
      provider({
        id: "local-agent",
        models: { "gemini-code": model("gemini-code", "Gemini Code") },
      }),
    ])
    expect(result).toEqual({ providerID: "local-agent", modelID: "gemini-code" })
  })

  test("picks first model from highest priority agent", () => {
    const result = pickDefaultModel([
      provider({
        id: "local-agent",
        models: {
          codex: model("codex", "Codex"),
          "codex-gpt-4o": model("codex-gpt-4o", "Codex (GPT-4o)"),
          "codex-o3": model("codex-o3", "Codex (o3)"),
        },
      }),
    ])
    expect(result).toEqual({ providerID: "local-agent", modelID: "codex" })
  })

  test("handles multiple local-agent providers by using first", () => {
    const result = pickDefaultModel([
      provider({ id: "local-agent", models: { "gemini-code": model("gemini-code", "Gemini Code") } }),
      provider({ id: "local-agent", models: { codex: model("codex", "Codex") } }),
    ])
    expect(result).toEqual({ providerID: "local-agent", modelID: "gemini-code" })
  })

  test("returns providerID and modelID with correct shape", () => {
    const result = pickDefaultModel([
      provider({ id: "local-agent", models: { codex: model("codex", "Codex") } }),
    ])
    expect(result).toHaveProperty("providerID", "local-agent")
    expect(result).toHaveProperty("modelID")
    expect(typeof result!.modelID).toBe("string")
  })
})
