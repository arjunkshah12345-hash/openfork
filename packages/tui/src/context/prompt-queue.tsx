import { createContext, createSignal, useContext, type JSX } from "solid-js"
import { createStore, produce } from "solid-js/store"

export type QueuedPrompt = {
  id: string
  input: string
  parts: any[]
  mode: string
  agent: string
  model: string
  variant?: string
  created: number
}

function createPromptQueueState() {
  const [items, setItems] = createStore<QueuedPrompt[]>([])

  function enqueue(prompt: Omit<QueuedPrompt, "id" | "created">) {
    const id = Math.random().toString(36).slice(2, 9)
    setItems(produce((draft) => {
      draft.push({ ...prompt, id, created: Date.now() })
    }))
  }

  function remove(id: string) {
    setItems(produce((draft) => {
      const idx = draft.findIndex((x) => x.id === id)
      if (idx !== -1) draft.splice(idx, 1)
    }))
  }

  function moveUp(id: string) {
    setItems(produce((draft) => {
      const idx = draft.findIndex((x) => x.id === id)
      if (idx > 0) {
        const tmp = draft[idx]
        draft[idx] = draft[idx - 1]
        draft[idx - 1] = tmp
      }
    }))
  }

  function moveDown(id: string) {
    setItems(produce((draft) => {
      const idx = draft.findIndex((x) => x.id === id)
      if (idx !== -1 && idx < draft.length - 1) {
        const tmp = draft[idx]
        draft[idx] = draft[idx + 1]
        draft[idx + 1] = tmp
      }
    }))
  }

  const [editingId, setEditingId] = createSignal<string | undefined>()
  const [editingPrompt, setEditingPrompt] = createSignal<QueuedPrompt | undefined>()

  function startEdit(id: string) {
    const item = items.find((x) => x.id === id)
    if (item) {
      setEditingId(id)
      setEditingPrompt(item)
    }
  }

  function finishEdit(updated: Partial<QueuedPrompt>) {
    const id = editingId()
    if (id) {
      setItems(produce((draft) => {
        const idx = draft.findIndex((x) => x.id === id)
        if (idx !== -1) Object.assign(draft[idx], updated)
      }))
    }
    setEditingId(undefined)
    setEditingPrompt(undefined)
  }

  function cancelEdit() {
    setEditingId(undefined)
    setEditingPrompt(undefined)
  }

  function dequeue(): QueuedPrompt | undefined {
    if (items.length === 0) return
    const first = items[0]
    setItems(produce((draft) => { draft.shift() }))
    return first
  }

  function clear() {
    setItems([])
  }

  return {
    items,
    get length() { return items.length },
    enqueue,
    remove,
    moveUp,
    moveDown,
    dequeue,
    clear,
    editingId,
    editingPrompt,
    startEdit,
    finishEdit,
    cancelEdit,
  }
}

type PromptQueueState = ReturnType<typeof createPromptQueueState>

const PromptQueueContext = createContext<PromptQueueState>()

export function PromptQueueProvider(props: { children: JSX.Element }) {
  const state = createPromptQueueState()
  return (
    <PromptQueueContext.Provider value={state}>
      {props.children}
    </PromptQueueContext.Provider>
  )
}

export function usePromptQueue() {
  const ctx = useContext(PromptQueueContext)
  if (!ctx) throw new Error("usePromptQueue must be used within PromptQueueProvider")
  return ctx
}
