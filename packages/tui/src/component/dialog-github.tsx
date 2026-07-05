import { useTheme } from "../context/theme"
import { useToast } from "../ui/toast"
import { useDialog } from "../ui/dialog"
import { spawn } from "node:child_process"
import { DialogSelect } from "../ui/dialog-select"

export function DialogGithub() {
  const { theme } = useTheme()
  const toast = useToast()
  const dialog = useDialog()

  const runGithub = (mode: string) => {
    dialog.clear()
    if (mode === "install") {
      toast.show({
        variant: "info",
        title: "GitHub Install",
        message: [
          "Run: openfork github install",
          "",
          "This sets up GitHub Actions integration.",
          "You'll be guided through authentication in your terminal.",
        ].join("\n"),
        duration: 8000,
      })
      setTimeout(() => {
        const child = spawn("openfork", ["github", "install"], {
          stdio: "inherit",
          env: { ...process.env },
        })
        child.unref()
      }, 500)
    } else {
      toast.show({
        variant: "info",
        title: "GitHub Run",
        message: [
          "Run: openfork github run",
          "",
          "Execute an OpenFork task triggered via GitHub Actions.",
        ].join("\n"),
        duration: 6000,
      })
    }
  }

  return (
    <DialogSelect
      title={"GitHub Integration"}
      options={[
        { value: "install", title: "Install", description: "Set up GitHub Actions integration", category: "GitHub" },
        { value: "run", title: "Run", description: "Run a GitHub Actions triggered task", category: "GitHub" },
      ]}
      onSelect={(opt) => runGithub(opt.value)}
    />
  )
}
