import { For, createMemo } from "solid-js"
import { useTheme } from "../context/theme"
import { useToast } from "../ui/toast"
import { useDialog } from "../ui/dialog"
import { usePromptQueue } from "../context/prompt-queue"
import { DialogSelect } from "../ui/dialog-select"
import { useBindings } from "../keymap"

export type QueueCallbacks = {
  onEdit: (id: string) => void
  onSendNow: (id: string) => void
}

export function DialogPromptQueue(props: QueueCallbacks) {
  const { theme } = useTheme()
  const toast = useToast()
  const dialog = useDialog()
  const queue = usePromptQueue()

  const options = createMemo(() =>
    queue.items.map((item, i) => ({
      value: item.id,
      title: `#${i + 1}: ${item.input.length > 60 ? item.input.slice(0, 60) + "..." : item.input || "(empty)"}`,
      description: `${item.mode === "shell" ? "sh" : "prompt"} \u00b7 ${item.agent} \u00b7 ${new Date(item.created).toLocaleTimeString()}`,
      category: "Queued",
    }))
  )

  return (
    <DialogSelect
      title={`Prompt Queue (${options().length})`}
      options={options()}
      onSelect={(opt) => {
        dialog.clear()
        props.onEdit(opt.value)
      }}
      actions={[
        {
          command: "queue.edit",
          title: "Edit",
          side: "right",
          onTrigger: (opt) => {
            dialog.clear()
            props.onEdit(opt.value)
          },
        },
        {
          command: "queue.remove",
          title: "Remove",
          side: "right",
          onTrigger: (opt) => {
            queue.remove(opt.value)
            toast.show({ variant: "info", message: "Removed from queue" })
          },
        },
        {
          command: "queue.move_up",
          title: "Move Up",
          side: "left",
          onTrigger: (opt) => {
            queue.moveUp(opt.value)
            toast.show({ variant: "info", message: "Moved up" })
          },
        },
        {
          command: "queue.move_down",
          title: "Move Down",
          side: "left",
          onTrigger: (opt) => {
            queue.moveDown(opt.value)
            toast.show({ variant: "info", message: "Moved down" })
          },
        },
        {
          command: "queue.send_now",
          title: "Send Now",
          side: "right",
          onTrigger: (opt) => {
            dialog.clear()
            props.onSendNow(opt.value)
          },
        },
      ]}
      footerHints={[
        { title: "Navigate", label: "\u2191\u2193" },
        { title: "Edit", label: "E" },
        { title: "Remove", label: "Del" },
        { title: "Send Now", label: "S" },
      ]}
    />
  )
}
