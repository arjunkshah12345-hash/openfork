import type { RunProvider } from "./types"

const AGENTS: Array<{
  bin: string
  displayName: string
  models: Array<{ id: string; name: string }>
}> = [
  {
    bin: "codex",
    displayName: "Codex CLI",
    models: [
      { id: "codex", name: "Codex" },
      { id: "codex-gpt-4o", name: "Codex (GPT-4o)" },
      { id: "codex-gpt-4o-mini", name: "Codex (GPT-4o mini)" },
      { id: "codex-o3", name: "Codex (o3)" },
      { id: "codex-o4-mini", name: "Codex (o4-mini)" },
    ],
  },
  {
    bin: "claude",
    displayName: "Claude Code CLI",
    models: [
      { id: "claude-code", name: "Claude Code" },
      { id: "claude-code-sonnet-4", name: "Claude Code (Sonnet 4)" },
    ],
  },
  {
    bin: "opencode",
    displayName: "OpenCode CLI",
    models: [
      { id: "opencode", name: "OpenCode" },
      { id: "opencode-zen", name: "OpenCode Zen" },
    ],
  },
  {
    bin: "gemini",
    displayName: "Gemini CLI",
    models: [
      { id: "gemini-code", name: "Gemini Code" },
      { id: "gemini-2.5-pro", name: "Gemini 2.5 Pro" },
      { id: "gemini-2.5-flash", name: "Gemini 2.5 Flash" },
    ],
  },
]

const PRIORITY = AGENTS.map((a) => a.bin)

export function detectLocalAgentsBins(): string[] {
  const found: string[] = []
  for (const agent of AGENTS) {
    try {
      const result = Bun.spawnSync(["which", agent.bin])
      if (result.exitCode === 0) found.push(agent.bin)
    } catch {}
  }
  return found
}

export function pickDefaultModel(
  providers: RunProvider[] | undefined,
): { providerID: string; modelID: string } | undefined {
  if (!providers) return undefined
  const localAgentProvider = providers.find((p) => p.id === "local-agent")
  if (!localAgentProvider) return undefined

  for (const bin of PRIORITY) {
    const agent = AGENTS.find((a) => a.bin === bin)
    if (!agent) continue
    const firstModel = agent.models[0]
    if (!firstModel) continue
    if (localAgentProvider.models[firstModel.id]) {
      return { providerID: "local-agent", modelID: firstModel.id }
    }
  }
  return undefined
}
