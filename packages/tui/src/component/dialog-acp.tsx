import { useTheme } from "../context/theme"
import { DialogSelect } from "../ui/dialog-select"
import { useDialog } from "../ui/dialog"
import { useToast } from "../ui/toast"
import { useClipboard } from "../context/clipboard"
import { spawn } from "node:child_process"
import { createSignal, onCleanup } from "solid-js"

export function DialogAcp() {
  const { theme } = useTheme()
  const dialog = useDialog()
  const toast = useToast()
  const clipboard = useClipboard()
  const [acpRunning, setAcpRunning] = createSignal(false)
  let acpProcess: ReturnType<typeof spawn> | null = null

  onCleanup(() => {
    if (acpProcess) {
      acpProcess.kill()
      acpProcess = null
    }
  })

  const startAcp = () => {
    try {
      acpProcess = spawn("openfork", ["acp"], {
        detached: true,
        stdio: "ignore",
        env: { ...process.env },
      })
      acpProcess.unref()
      setAcpRunning(true)
      toast.show({
        variant: "info",
        message: "ACP server starting in background",
        duration: 4000,
      })
    } catch (error) {
      toast.show({
        variant: "error",
        message: `Failed to start ACP: ${error instanceof Error ? error.message : String(error)}`,
      })
    }
    dialog.clear()
  }

  const stopAcp = () => {
    if (acpProcess) {
      acpProcess.kill()
      acpProcess = null
      setAcpRunning(false)
      toast.show({ variant: "info", message: "ACP server stopped" })
    }
    dialog.clear()
  }

  const showInstructions = () => {
    toast.show({
      variant: "info",
      title: "ACP — Agent Client Protocol",
      message: [
        "ACP lets other AI agents connect to OpenFork as a backend.",
        "",
        "Start: openfork acp",
        "Connect from: openfork attach http://<host>:<port>",
        "",
        "Clients implementing the ACP spec can drive OpenFork sessions remotely.",
      ].join("\n"),
      duration: 10000,
    })
    dialog.clear()
  }

  const options = () => {
    const opts = []
    if (!acpRunning()) {
      opts.push({
        value: "start",
        title: "Start ACP Server",
        description: "Launch the Agent Client Protocol server in background",
        category: "Server",
      })
    } else {
      opts.push({
        value: "stop",
        title: "Stop ACP Server",
        description: "Shutdown the running ACP server",
        category: "Server",
      })
    }
    opts.push({
      value: "instructions",
      title: "Instructions",
      description: "How ACP works and how to connect from other agents",
      category: "Help",
    })
    return opts
  }

  return (
    <DialogSelect
      title={"ACP — Agent Client Protocol" + (acpRunning() ? " (running)" : "")}
      options={options()}
      onSelect={(option) => {
        if (option.value === "start") startAcp()
        else if (option.value === "stop") stopAcp()
        else if (option.value === "instructions") showInstructions()
      }}
    />
  )
}
