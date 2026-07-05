import { useTheme } from "../context/theme"
import { TextAttributes } from "@opentui/core"
import { DialogSelect } from "../ui/dialog-select"
import { useDialog } from "../ui/dialog"
import { useToast } from "../ui/toast"
import { useClipboard } from "../context/clipboard"
import { createSignal, onMount, Show } from "solid-js"
import { spawn } from "node:child_process"
import open from "open"

type SupermemoryInfo = {
  sdkInstalled: boolean
  localRunning: boolean
  localPort: number
  hasApiKey: boolean
  apiKey: string
}

function checkSuperMemory(): SupermemoryInfo {
  const hasApiKey = Boolean(process.env.SUPERMEMORY_API_KEY)
  const apiKey = process.env.SUPERMEMORY_API_KEY ?? ""
  const localPort = 6767
  const localRunning = Boolean(process.env.SUPERMEMORY_API_URL?.includes("localhost"))
  let sdkInstalled = false
  try {
    require.resolve("supermemory")
    sdkInstalled = true
  } catch {}
  return { sdkInstalled, localRunning, localPort, hasApiKey, apiKey }
}

export function DialogSuperMemory() {
  const { theme } = useTheme()
  const dialog = useDialog()
  const toast = useToast()
  const clipboard = useClipboard()
  const [info, setInfo] = createSignal<SupermemoryInfo>({
    sdkInstalled: false,
    localRunning: false,
    localPort: 6767,
    hasApiKey: false,
    apiKey: "",
  })
  const [serverPID, setServerPID] = createSignal<number | null>(null)
  const [checking, setChecking] = createSignal(true)

  onMount(() => {
    setInfo(checkSuperMemory())
    setChecking(false)
  })

  const statusLabel = () => {
    if (checking()) return "⏳ Checking..."
    const i = info()
    if (i.localRunning) return `✓ Local server running (:${i.localPort})`
    if (i.hasApiKey) return "✓ Cloud API key configured"
    if (i.sdkInstalled) return "SDK installed, needs setup"
    return "Not configured"
  }

  const statusColor = () => {
    if (checking()) return theme.textMuted
    const i = info()
    if (i.localRunning || i.hasApiKey) return theme.success
    if (i.sdkInstalled) return theme.warning
    return theme.error
  }

  const startLocalServer = () => {
    try {
      const child = spawn("npx", ["supermemory", "local", "--port", String(info().localPort)], {
        detached: true,
        stdio: "ignore",
        env: { ...process.env },
      })
      child.unref()
      setServerPID(child.pid ?? null)
      toast.show({
        variant: "info",
        message: `SuperMemory local server starting on port ${info().localPort} — grab the API key from ~/.supermemory/env`,
        duration: 8000,
      })
    } catch (error) {
      toast.show({
        variant: "error",
        message: `Failed to start: ${error instanceof Error ? error.message : String(error)}`,
      })
    }
    dialog.clear()
  }

  const copyApiKey = () => {
    const key = info().apiKey
    if (!key) {
      toast.show({ variant: "error", message: "No SUPERMEMORY_API_KEY found in environment" })
      return
    }
    void clipboard
      .write?.(key)
      .then(() =>
        toast.show({
          variant: "info",
          message: "API key copied — share it with your team or use it in MCP config",
        }),
      )
      .catch(() =>
        toast.show({
          variant: "warning",
          message: "Could not copy. Set SUPERMEMORY_API_KEY in your environment.",
        }),
      )
    dialog.clear()
  }

  const openCloudConsole = () => {
    open("https://console.supermemory.ai").catch(() => {})
    toast.show({ variant: "info", message: "Opened console.supermemory.ai in your browser" })
    dialog.clear()
  }

  const showMcpConfig = () => {
    const mcpConfig = {
      mcpServers: {
        supermemory: {
          url: "https://mcp.supermemory.ai/mcp",
        },
      },
    }
    void clipboard
      .write?.(JSON.stringify(mcpConfig, null, 2))
      .then(() =>
        toast.show({
          variant: "info",
          message: "MCP config copied — add this to your MCP client config file",
        }),
      )
      .catch(toast.error)
    dialog.clear()
  }

  const showInstructions = () => {
    const msg = [
      "SuperMemory — AI-native memory layer for agents",
      "",
      "Quick Start:",
      "  npx supermemory local --port 6767",
      "",
      "SDK Usage:",
      "  npm install supermemory",
      '  const sm = new Supermemory({ baseURL: "http://localhost:6767" })',
      '  await sm.memories.add({ content: "...", containerTag: "user" })',
      '  await sm.search.memories({ q: "...", containerTag: "user" })',
      "",
      "MCP Integration:",
      '  Add to MCP config: { "mcpServers": { "supermemory": { "url": "https://mcp.supermemory.ai/mcp" } } }',
      "",
      "Cloud:",
      "  Sign up at console.supermemory.ai, set SUPERMEMORY_API_KEY",
      "",
      "Docs: supermemory.ai/docs",
    ].join("\n")
    toast.show({ variant: "info", title: "SuperMemory Guide", message: msg, duration: 12000 })
    dialog.clear()
  }

  const openDocs = () => {
    open("https://supermemory.ai/docs").catch(() => {})
    toast.show({ variant: "info", message: "Opened supermemory.ai/docs in your browser" })
    dialog.clear()
  }

  const options = () => {
    const i = info()
    const opts = []

    // Setup options
    if (!i.localRunning && !i.hasApiKey) {
      opts.push({
        value: "start-local",
        title: "Start Local Server",
        description: "Run 'npx supermemory local' to start a local memory server",
        category: "Setup",
      })
      opts.push({
        value: "cloud",
        title: "Connect Cloud Account",
        description: "Sign up at console.supermemory.ai and set SUPERMEMORY_API_KEY",
        category: "Setup",
      })
    } else if (i.localRunning) {
      opts.push({
        value: "copy-key",
        title: "Copy Local API Key",
        description: "Copy your local API key from the running server (stored in ~/.supermemory)",
        category: "Connected",
      })
    } else if (i.hasApiKey) {
      opts.push({
        value: "copy-key",
        title: "Copy API Key",
        description: "Copy your SUPERMEMORY_API_KEY for use in other tools",
        category: "Connected",
      })
    }

    opts.push(
      {
        value: "mcp",
        title: "Configure MCP Server",
        description: "Copy the MCP config to use SuperMemory from any AI client",
        category: "Integration",
      },
      {
        value: "instructions",
        title: "Full Setup Guide",
        description: "Show detailed steps for all SuperMemory setup methods",
        category: "Help",
      },
      {
        value: "docs",
        title: "Open Documentation",
        description: "Open supermemory.ai/docs in your browser",
        category: "Help",
      },
    )

    return opts
  }

  return (
    <DialogSelect
      title={"SuperMemory — " + statusLabel()}
      options={options()}
      placeholder="Filter..."
      footer={
        <box flexDirection="row" gap={1}>
          <Show when={serverPID()}>
            <text fg={theme.success} attributes={TextAttributes.BOLD}>
              Local server running (PID {serverPID()})
            </text>
          </Show>
          <Show when={!serverPID() && !info().localRunning && !info().hasApiKey}>
            <text fg={theme.textMuted}>
              npm install supermemory | Ask the AI agent about SuperMemory
            </text>
          </Show>
        </box>
      }
      onSelect={(option) => {
        if (option.value === "start-local") startLocalServer()
        else if (option.value === "cloud") openCloudConsole()
        else if (option.value === "copy-key") copyApiKey()
        else if (option.value === "mcp") showMcpConfig()
        else if (option.value === "instructions") showInstructions()
        else if (option.value === "docs") openDocs()
      }}
    />
  )
}
