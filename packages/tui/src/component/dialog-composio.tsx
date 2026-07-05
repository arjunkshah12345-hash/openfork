import { useTheme } from "../context/theme"
import { TextAttributes } from "@opentui/core"
import { DialogSelect } from "../ui/dialog-select"
import { useDialog } from "../ui/dialog"
import { useToast } from "../ui/toast"

export function DialogComposio() {
  const { theme } = useTheme()
  const dialog = useDialog()
  const toast = useToast()

  const options = [
    {
      value: "status",
      title: "Check Status",
      description: "View Composio CLI installation and integration status",
      category: "Commands",
    },
    {
      value: "list-toolkits",
      title: "Browse Toolkits",
      description: "List all 250+ available integration toolkits",
      category: "Commands",
    },
    {
      value: "connect",
      title: "Connect Integration",
      description: "Start OAuth connection for a new integration (e.g. Slack, Gmail, Notion)",
      category: "Commands",
    },
    {
      value: "list-connections",
      title: "Connected Accounts",
      description: "View all connected accounts with status",
      category: "Commands",
    },
    {
      value: "search",
      title: "Search Tools",
      description: "Find available tools within a connected toolkit",
      category: "Commands",
    },
    {
      value: "execute",
      title: "Execute Tool",
      description: "Run a tool by slug with JSON arguments",
      category: "Commands",
    },
  ]

  return (
    <DialogSelect
      title="Composio — 250+ Integrations"
      options={options}
      placeholder="Filter integrations..."
      footer={
        <text fg={theme.textMuted}>
          Install: npm install -g composio | Ask the AI agent to manage integrations
        </text>
      }
      onSelect={(option) => {
        if (option.value === "status") {
          toast.show({ variant: "info", message: "Tell the AI agent: 'run composio_status tool' to check setup" })
        } else if (option.value === "connect") {
          toast.show({ variant: "info", message: "Tell the AI agent: 'connect my Slack via composio' or pick a toolkit" })
        } else if (option.value === "list-toolkits") {
          toast.show({ variant: "info", message: "Tell the AI agent: 'list available composio toolkits'" })
        } else if (option.value === "list-connections") {
          toast.show({ variant: "info", message: "Tell the AI agent: 'show my composio connections'" })
        } else if (option.value === "search") {
          toast.show({ variant: "info", message: "Tell the AI agent: 'search composio tools in [toolkit]'" })
        } else if (option.value === "execute") {
          toast.show({ variant: "info", message: "Tell the AI agent: 'run composio tool [slug] with [args]'" })
        }
        dialog.clear()
      }}
    />
  )
}
