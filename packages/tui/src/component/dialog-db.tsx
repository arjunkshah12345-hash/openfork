import { useTheme } from "../context/theme"
import { useToast } from "../ui/toast"
import { useDialog } from "../ui/dialog"
import { DialogSelect } from "../ui/dialog-select"

export function DialogDb() {
  const { theme } = useTheme()
  const toast = useToast()
  const dialog = useDialog()

  return (
    <DialogSelect
      title={"Database"}
      options={[
        { value: "path", title: "DB Path", description: "Show the database file path", category: "Database" },
        { value: "query", title: "Query", description: "Run a SQL query against the database", category: "Database" },
      ]}
      onSelect={(opt) => {
        dialog.clear()
        if (opt.value === "path") {
          toast.show({ variant: "info", message: "Run: openfork db path", duration: 5000 })
        } else {
          toast.show({ variant: "info", message: "Run: openfork db '<sql-query>'", duration: 5000 })
        }
      }}
    />
  )
}
