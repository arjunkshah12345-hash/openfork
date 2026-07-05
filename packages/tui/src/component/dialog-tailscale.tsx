import { useTheme } from "../context/theme"
import { DialogSelect } from "../ui/dialog-select"
import { useDialog } from "../ui/dialog"
import { useToast } from "../ui/toast"
import { useClipboard } from "../context/clipboard"
import { TextAttributes } from "@opentui/core"
import { createSignal, onMount, Show } from "solid-js"
import { execSync, spawn } from "node:child_process"
import open from "open"

type TailscaleInfo = {
  installed: boolean
  connected: boolean
  ip: string
  hostname: string
  magicDNS: string
  error?: string
}

function lookupTailscale(): TailscaleInfo {
  try {
    const which = execSync("which tailscale", { encoding: "utf-8", timeout: 3000 }).trim()
    if (!which) {
      return { installed: false, connected: false, ip: "", hostname: "", magicDNS: "" }
    }
    try {
      const ip = execSync("tailscale ip -4", { encoding: "utf-8", timeout: 5000 }).trim()
      let hostname = ""
      let magicDNS = ""
      try {
        const raw = execSync("tailscale status --json", { encoding: "utf-8", timeout: 5000 }).trim()
        const data = JSON.parse(raw)
        const self = data.Self ?? data.CertDomains?.[0] ?? {}
        hostname = self.HostName ?? self.DNSName?.split(".")?.[0] ?? ""
        magicDNS = self.DNSName ?? ""
      } catch {}
      return { installed: true, connected: true, ip, hostname, magicDNS }
    } catch {
      return {
        installed: true,
        connected: false,
        ip: "",
        hostname: "",
        magicDNS: "",
        error: "Tailscale is installed but not connected. Run 'tailscale up' to connect.",
      }
    }
  } catch {
    return { installed: false, connected: false, ip: "", hostname: "", magicDNS: "", error: "Tailscale not found." }
  }
}

export function DialogTailscale() {
  const { theme } = useTheme()
  const dialog = useDialog()
  const toast = useToast()
  const clipboard = useClipboard()
  const [info, setInfo] = createSignal<TailscaleInfo>({
    installed: false,
    connected: false,
    ip: "",
    hostname: "",
    magicDNS: "",
  })
  const [serverPID, setServerPID] = createSignal<number | null>(null)
  const [checking, setChecking] = createSignal(true)

  onMount(() => {
    setInfo(lookupTailscale())
    setChecking(false)
  })

  const statusLabel = () => {
    if (checking()) return "⏳ Checking..."
    const i = info()
    if (!i.installed) return "Tailscale not installed"
    if (!i.connected) return "Tailscale disconnected"
    return `✓ ${i.ip}${i.hostname ? ` (${i.hostname})` : ""}`
  }

  const statusColor = () => {
    if (checking()) return theme.textMuted
    const i = info()
    if (!i.installed || !i.connected) return theme.error
    return theme.success
  }

  const connectURL = () => {
    const i = info()
    if (!i.connected || !i.ip) return ""
    return `http://${i.ip}:4096`
  }

  const copyURL = async () => {
    const url = connectURL()
    if (!url) {
      toast.show({ variant: "error", message: "Tailscale is not connected — no URL to copy" })
      return
    }
    try {
      await clipboard.write?.(url)
      toast.show({ variant: "info", message: `Connection URL copied: ${url}` })
    } catch {
      toast.show({ variant: "warning", message: `Connect from another machine: openfork attach ${url}` })
    }
    dialog.clear()
  }

  const startServer = () => {
    try {
      const child = spawn("openfork", ["serve", "--hostname", "0.0.0.0", "--port", "4096"], {
        detached: true,
        stdio: "ignore",
        env: { ...process.env },
      })
      child.unref()
      setServerPID(child.pid ?? null)
      const url = connectURL()
      toast.show({
        variant: "info",
        message: url
          ? `Remote server starting — connect from another machine: openfork attach ${url}`
          : "Server starting on 0.0.0.0:4096",
        duration: 6000,
      })
    } catch (error) {
      toast.show({
        variant: "error",
        message: `Failed to start server: ${error instanceof Error ? error.message : String(error)}`,
      })
    }
    dialog.clear()
  }

  const installTailscale = () => {
    open("https://tailscale.com/download").catch(() => {})
    toast.show({ variant: "info", message: "Opened tailscale.com/download in your browser" })
    dialog.clear()
  }

  const showInstructions = () => {
    const i = info()
    const url = connectURL()
    let msg: string
    if (!i.installed) {
      msg = [
        "1. Install Tailscale from tailscale.com/download",
        "2. Run 'tailscale up' to join your tailnet",
        "3. Run 'openfork serve --hostname 0.0.0.0 --port 4096'",
        "4. From another machine: openfork attach http://<tailscale-ip>:4096",
      ].join("\n")
    } else if (!i.connected) {
      msg = "Run 'tailscale up' in your terminal to connect to your tailnet, then restart this dialog."
    } else if (url) {
      msg = `From another machine on your tailnet:\n\n  openfork attach ${url}\n\nOr share this URL with a teammate who also has OpenFork.`
    } else {
      msg = "Ensure Tailscale is connected, then start the server."
    }
    toast.show({ variant: "info", title: "Remote Setup", message: msg, duration: 10000 })
    dialog.clear()
  }

  const options = () => {
    const i = info()
    const opts = []

    if (!i.installed) {
      opts.push({
        value: "install",
        title: "Install Tailscale",
        description: "Open tailscale.com/download to install the Tailscale client",
        category: "Setup",
      })
    } else if (!i.connected) {
      opts.push({
        value: "connect",
        title: "Connect to Tailscale",
        description: "Run 'tailscale up' in your terminal to join your tailnet",
        category: "Setup",
      })
    } else {
      if (!serverPID()) {
        opts.push({
          value: "start",
          title: "Start Remote Server",
          description: "Launch OpenFork server on 0.0.0.0:4096 — instantly available via Tailscale",
          category: "Remote Access",
        })
      }
      opts.push({
        value: "copy",
        title: "Copy Connection URL",
        description: connectURL() || "No URL available",
        category: "Remote Access",
      })
    }

    opts.push({
      value: "instructions",
      title: "Connection Instructions",
      description: "Show detailed steps for connecting from another machine",
      category: "Help",
    })

    return opts
  }

  return (
    <DialogSelect
      title={"Tailscale Remote — " + statusLabel()}
      options={options()}
      placeholder="Filter..."
      footer={
        <box flexDirection="row" gap={1}>
          <Show when={info().installed && info().connected}>
            <text fg={theme.textMuted}>connect: openfork attach</text>
          </Show>
          <Show when={serverPID()}>
            <text fg={theme.success} attributes={TextAttributes.BOLD}>
              Server running (PID {serverPID()})
            </text>
          </Show>
        </box>
      }
      onSelect={(option) => {
        if (option.value === "install") installTailscale()
        else if (option.value === "connect") showInstructions()
        else if (option.value === "start") startServer()
        else if (option.value === "copy") copyURL()
        else if (option.value === "instructions") showInstructions()
      }}
    />
  )
}
