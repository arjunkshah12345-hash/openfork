import { useTheme } from "../context/theme"
import { DialogSelect } from "../ui/dialog-select"
import { useDialog } from "../ui/dialog"
import { useToast } from "../ui/toast"
import { createSignal } from "solid-js"
import { spawn } from "node:child_process"

export function DialogService() {
  const { theme } = useTheme()
  const dialog = useDialog()
  const toast = useToast()
  const [running, setRunning] = createSignal<string | null>(null)

  const runServiceCmd = (action: string) => {
    setRunning(action)
    try {
      const child = spawn("openfork", ["service", action], {
        stdio: "pipe",
        env: { ...process.env },
      })
      let output = ""
      child.stdout.on("data", (data: Buffer) => { output += data.toString() })
      child.stderr.on("data", (data: Buffer) => { output += data.toString() })
      child.on("close", (code) => {
        setRunning(null)
        toast.show({
          variant: code === 0 ? "info" : "error",
          message: output.trim() || `Service ${action} ${code === 0 ? "succeeded" : "failed (code " + code + ")"}`,
          duration: 5000,
        })
      })
    } catch (error) {
      setRunning(null)
      toast.show({
        variant: "error",
        message: `Failed: ${error instanceof Error ? error.message : String(error)}`,
      })
    }
    dialog.clear()
  }

  const passwordAction = () => {
    dialog.clear()
    toast.show({
      variant: "info",
      title: "Service Password",
      message: "Run: openfork service password <value>",
      duration: 6000,
    })
  }

  return (
    <DialogSelect
      title={"Background Server Service"}
      placeholder="Filter..."
      options={[
        { value: "status", title: "Status", description: "Show background server status", category: "Service" },
        { value: "start", title: "Start", description: "Start the background server", category: "Service" },
        { value: "restart", title: "Restart", description: "Restart the background server", category: "Service" },
        { value: "stop", title: "Stop", description: "Stop the background server", category: "Service" },
        { value: "password", title: "Password", description: "Get or set the server password", category: "Service" },
      ]}
      onSelect={(opt) => {
        if (opt.value === "password") passwordAction()
        else runServiceCmd(opt.value)
      }}
    />
  )
}
