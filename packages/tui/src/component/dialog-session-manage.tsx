import { useTheme } from "../context/theme"
import { useToast } from "../ui/toast"
import { useDialog } from "../ui/dialog"
import { useSync } from "../context/sync"
import { useSDK } from "../context/sdk"
import { DialogSelect } from "../ui/dialog-select"
import { createMemo } from "solid-js"
import { pipe, entries, map, sortBy } from "remeda"

export function DialogSessionManage() {
  const { theme } = useTheme()
  const toast = useToast()
  const dialog = useDialog()
  const sync = useSync()
  const sdk = useSDK()

  const options = createMemo(() => [
    { value: "list", title: "List Sessions", description: "Switch between existing sessions", category: "Session" },
    { value: "export", title: "Export Session", description: "Export the current session to a file", category: "Session" },
    { value: "import", title: "Import Sessions", description: "Import sessions from a file", category: "Session" },
    { value: "delete-prompt", title: "Delete Session", description: "Delete a session by ID", category: "Session" },
  ])

  return (
    <DialogSelect
      title={"Session Management"}
      options={options()}
      onSelect={async (opt) => {
        dialog.clear()
        if (opt.value === "list") {
          toast.show({ variant: "info", message: "Use /sessions to switch sessions" })
        } else if (opt.value === "export") {
          toast.show({
            variant: "info",
            title: "Export Session",
            message: "Run: openfork export <sessionID> > session.json",
            duration: 6000,
          })
        } else if (opt.value === "import") {
          toast.show({
            variant: "info",
            title: "Import Sessions",
            message: "Run: openfork import <file>",
            duration: 6000,
          })
        } else if (opt.value === "delete-prompt") {
          toast.show({
            variant: "info",
            title: "Delete Session",
            message: "Run: openfork session delete <sessionID>",
            duration: 6000,
          })
        }
      }}
    />
  )
}
