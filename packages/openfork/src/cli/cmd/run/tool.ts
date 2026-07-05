// Per-tool display rules shared across `opencode run` output paths.
//
// Each known tool (bash, edit, write, task, etc.) has a ToolRule that controls
// five display hooks:
//
//   view       → visibility policy for progress/final scrollback entries and
//                whether completed finals can render as structured snapshots
//   run        → inline summary for the non-interactive `run` command output
//   scroll     → text formatting for start/progress/final scrollback entries
//   permission → display info for the permission UI (icon, title, diff)
//   snap       → structured snapshot (code block, diff, task card) for rich
//                scrollback entries
//
// Tools not in TOOL_RULES get fallback formatting.
import os from "os"
import path from "path"
import stripAnsi from "strip-ansi"
import type { ToolPart } from "@opencode-ai/sdk/v2"
import type * as Tool from "@/tool/tool"
import type { ApplyPatchTool } from "@/tool/apply_patch"
import type { ShellTool as BashTool } from "@/tool/shell"
import type { EditTool } from "@/tool/edit"
import type { GlobTool } from "@/tool/glob"
import type { GrepTool } from "@/tool/grep"
import type { InvalidTool } from "@/tool/invalid"
import type { LspTool } from "@/tool/lsp"
import type { PlanExitTool } from "@/tool/plan"
import type { QuestionTool } from "@/tool/question"
import type { ReadTool } from "@/tool/read"
import type { SkillTool } from "@/tool/skill"
import type { TaskTool } from "@/tool/task"
import type { TodoWriteTool } from "@/tool/todo"
import type { WebFetchTool } from "@/tool/webfetch"
import { webSearchProviderLabel, type WebSearchTool } from "@/tool/websearch"
import type { WriteTool } from "@/tool/write"
import { LANGUAGE_EXTENSIONS } from "@/lsp/language"
import * as Locale from "@/util/locale"
import type { RunEntryBody, StreamCommit, ToolSnapshot } from "./types"

export type ToolView = {
  output: boolean
  final: boolean
  snap?: "code" | "diff" | "structured"
}

export type ToolPhase = "start" | "progress" | "final"

export type ToolDict = Record<string, unknown>

export type ToolFrame = {
  raw: string
  name: string
  input: ToolDict
  meta: ToolDict
  state: ToolDict
  status: string
  error: string
}

export type ToolInline = {
  icon: string
  title: string
  description?: string
  mode?: "inline" | "block"
  body?: string
}

export type ToolPermissionInfo = {
  icon: string
  title: string
  lines: string[]
  diff?: string
  file?: string
}

export type ToolProps<T = Tool.Info> = {
  input: Partial<Tool.InferParameters<T>>
  metadata: Partial<Tool.InferMetadata<T>>
  frame: ToolFrame
}

type ToolPermissionProps<T = Tool.Info> = {
  input: Partial<Tool.InferParameters<T>>
  metadata: Partial<Tool.InferMetadata<T>>
  patterns: string[]
}

type ToolPermissionCtx = {
  input: ToolDict
  meta: ToolDict
  patterns: string[]
}

type ToolDefs = {
  invalid: typeof InvalidTool
  bash: typeof BashTool
  write: typeof WriteTool
  edit: typeof EditTool
  apply_patch: typeof ApplyPatchTool
  batch: Tool.Info
  task: typeof TaskTool
  todowrite: typeof TodoWriteTool
  question: typeof QuestionTool
  read: typeof ReadTool
  glob: typeof GlobTool
  grep: typeof GrepTool
  list: Tool.Info
  lsp: typeof LspTool
  webfetch: typeof WebFetchTool
  websearch: typeof WebSearchTool
  skill: typeof SkillTool
  plan_exit: typeof PlanExitTool
  browser_navigate: Tool.Info
  browser_html: Tool.Info
  browser_click: Tool.Info
  browser_type: Tool.Info
  browser_screenshot: Tool.Info
  browser_evaluate: Tool.Info
  browser_console: Tool.Info
  browser_close: Tool.Info
  composio_status: Tool.Info
  composio_list_toolkits: Tool.Info
  composio_search_tools: Tool.Info
  composio_get_tool_schema: Tool.Info
  composio_execute: Tool.Info
  composio_connect: Tool.Info
  composio_disconnect: Tool.Info
  composio_list_connections: Tool.Info
  gitlab_list_mrs: Tool.Info
  gitlab_get_mr: Tool.Info
  gitlab_create_mr: Tool.Info
  gitlab_merge_mr: Tool.Info
  gitlab_review_mr: Tool.Info
  gitlab_list_pipelines: Tool.Info
  gitlab_trigger_pipeline: Tool.Info
  gitlab_list_issues: Tool.Info
  gitlab_create_issue: Tool.Info
  gitlab_get_diff: Tool.Info
  gitlab_comment: Tool.Info
  gitlab_get_pipeline_jobs: Tool.Info
  memory_search: Tool.Info
  memory_save: Tool.Info
  memory_list: Tool.Info
  memory_delete: Tool.Info
  notebook: Tool.Info
  redo: Tool.Info
  create_task: Tool.Info
  list_tasks: Tool.Info
  update_task: Tool.Info
  delete_task: Tool.Info
  undo: Tool.Info
}

type ToolName = keyof ToolDefs

type ToolRule<T = Tool.Info> = {
  view: ToolView
  run: (props: ToolProps<T>) => ToolInline
  scroll?: Partial<Record<ToolPhase, (props: ToolProps<T>) => string>>
  permission?: (props: ToolPermissionProps<T>) => ToolPermissionInfo
  snap?: (props: ToolProps<T>) => ToolSnapshot | undefined
}

type ToolRegistry = {
  [K in ToolName]: ToolRule<ToolDefs[K]>
}

type AnyToolRule = ToolRule

function dict(v: unknown): ToolDict {
  if (!v || typeof v !== "object" || Array.isArray(v)) {
    return {}
  }

  return { ...v }
}

function props<T = Tool.Info>(frame: ToolFrame): ToolProps<T> {
  return {
    input: Object.assign(Object.create(null), frame.input),
    metadata: Object.assign(Object.create(null), frame.meta),
    frame,
  }
}

function permission<T = Tool.Info>(ctx: ToolPermissionCtx): ToolPermissionProps<T> {
  return {
    input: Object.assign(Object.create(null), ctx.input),
    metadata: Object.assign(Object.create(null), ctx.meta),
    patterns: ctx.patterns,
  }
}

function text(v: unknown): string {
  return typeof v === "string" ? v : ""
}

function num(v: unknown): number | undefined {
  if (typeof v !== "number" || !Number.isFinite(v)) {
    return undefined
  }

  return v
}

function list<T>(v: unknown): T[] {
  if (!Array.isArray(v)) {
    return []
  }

  return v
}

function info(data: ToolDict, skip: string[] = []): string {
  const list = Object.entries(data).filter(([key, val]) => {
    if (skip.includes(key)) {
      return false
    }

    return typeof val === "string" || typeof val === "number" || typeof val === "boolean"
  })

  if (list.length === 0) {
    return ""
  }

  return `[${list.map(([key, val]) => `${key}=${String(val)}`).join(", ")}]`
}

function span(state: ToolDict): string {
  const time = dict(state.time)
  const start = num(time.start)
  const end = num(time.end)
  if (start === undefined || end === undefined || end <= start) {
    return ""
  }

  return Locale.duration(end - start)
}

function fail(ctx: ToolFrame): string {
  const error = toolError(ctx)
  if (error) {
    return `✖ ${ctx.name} failed: ${error}`
  }

  return `✖ ${ctx.name} failed`
}

function toolError(ctx: ToolFrame): string {
  if (ctx.error) {
    return ctx.error
  }

  const state = text(ctx.state.error).trim()
  if (state) {
    return state
  }

  return ctx.raw.trim()
}

function fallbackStart(ctx: ToolFrame): string {
  const extra = info(ctx.input)
  if (!extra) {
    return `⚙ ${ctx.name}`
  }

  return `⚙ ${ctx.name} ${extra}`
}

function fallbackFinal(ctx: ToolFrame): string {
  if (ctx.status === "error") {
    return fail(ctx)
  }

  if (ctx.status && ctx.status !== "completed") {
    return ctx.raw.trim()
  }

  const time = span(ctx.state)
  if (!time) {
    return `${ctx.name} completed`
  }

  return `${ctx.name} completed · ${time}`
}

export function toolPath(input?: string, opts: { home?: boolean } = {}): string {
  if (!input) {
    return ""
  }

  const cwd = process.cwd()
  const home = os.homedir()
  const abs = path.isAbsolute(input) ? input : path.resolve(cwd, input)
  const rel = path.relative(cwd, abs)

  if (!rel) {
    return "."
  }

  if (!rel.startsWith("..")) {
    return rel.replaceAll("\\", "/")
  }

  if (opts.home && home && (abs === home || abs.startsWith(home + path.sep))) {
    return abs.replace(home, "~").replaceAll("\\", "/")
  }

  return abs.replaceAll("\\", "/")
}

function fallbackInline(ctx: ToolFrame): ToolInline {
  const title = text(ctx.state.title) || (Object.keys(ctx.input).length > 0 ? JSON.stringify(ctx.input) : "Unknown")

  return {
    icon: "⚙",
    title: `${ctx.name} ${title}`,
  }
}

function count(n: number, label: string): string {
  return `${n} ${label}${n === 1 ? "" : "es"}`
}

function runGlob(p: ToolProps<typeof GlobTool>): ToolInline {
  const root = p.input.path ?? ""
  const title = `Glob "${p.input.pattern ?? ""}"`
  const suffix = root ? `in ${toolPath(root)}` : ""
  const matches = p.metadata.count
  const description = matches === undefined ? suffix : `${suffix}${suffix ? " · " : ""}${count(matches, "match")}`
  return {
    icon: "✱",
    title,
    ...(description && { description }),
  }
}

function runGrep(p: ToolProps<typeof GrepTool>): ToolInline {
  const root = p.input.path ?? ""
  const title = `Grep "${p.input.pattern ?? ""}"`
  const suffix = root ? `in ${toolPath(root)}` : ""
  const matches = p.metadata.matches
  const description = matches === undefined ? suffix : `${suffix}${suffix ? " · " : ""}${count(matches, "match")}`
  return {
    icon: "✱",
    title,
    ...(description && { description }),
  }
}

function runList(p: ToolProps): ToolInline {
  const dir = text(dict(p.input).path)
  return {
    icon: "→",
    title: dir ? `List ${toolPath(dir)}` : "List",
  }
}

function runRead(p: ToolProps<typeof ReadTool>): ToolInline {
  const file = toolPath(p.input.filePath)
  const description = info(p.frame.input, ["filePath"]) || undefined
  return {
    icon: "→",
    title: `Read ${file}`,
    ...(description && { description }),
  }
}

function runWrite(p: ToolProps<typeof WriteTool>): ToolInline {
  return {
    icon: "←",
    title: `Write ${toolPath(p.input.filePath)}`,
    mode: "block",
    body: p.frame.status === "completed" ? text(p.frame.state.output) : undefined,
  }
}

function runWebfetch(p: ToolProps<typeof WebFetchTool>): ToolInline {
  const url = p.input.url ?? ""
  return {
    icon: "%",
    title: url ? `WebFetch ${url}` : "WebFetch",
  }
}

function runEdit(p: ToolProps<typeof EditTool>): ToolInline {
  return {
    icon: "←",
    title: `Edit ${toolPath(p.input.filePath)}`,
    mode: "block",
    body: p.metadata.diff,
  }
}

function runWebSearch(p: ToolProps<typeof WebSearchTool>): ToolInline {
  const title = webSearchProviderLabel(p.metadata.provider)
  return {
    icon: "◈",
    title: p.input.query ? `${title} "${p.input.query}"` : title,
  }
}

function runTask(p: ToolProps<typeof TaskTool>): ToolInline {
  const kind = Locale.titlecase(p.input.subagent_type || "unknown")
  const desc = p.input.description
  const icon = p.frame.status === "error" ? "✗" : p.frame.status === "running" ? "•" : "✓"
  return {
    icon,
    title: desc || `${kind} Task`,
    description: desc ? `${kind} Agent` : undefined,
  }
}

function runTodo(p: ToolProps<typeof TodoWriteTool>): ToolInline {
  return {
    icon: "#",
    title: "Todos",
    mode: "block",
    body: list<{ status?: string; content?: string }>(p.frame.input.todos)
      .flatMap((item) => {
        const body = typeof item?.content === "string" ? item.content : ""
        if (!body) {
          return []
        }

        const mark = item.status === "completed" ? "[✓]" : item.status === "in_progress" ? "[•]" : "[ ]"
        return [`${mark} ${body}`]
      })
      .join("\n"),
  }
}

function runSkill(p: ToolProps<typeof SkillTool>): ToolInline {
  return {
    icon: "→",
    title: `Skill "${p.input.name ?? ""}"`,
  }
}

function runPatch(p: ToolProps<typeof ApplyPatchTool>): ToolInline {
  const files = p.metadata.files?.length ?? 0
  if (files === 0) {
    return {
      icon: "%",
      title: "Patch",
    }
  }

  return {
    icon: "%",
    title: `Patch ${files} file${files === 1 ? "" : "s"}`,
  }
}

function runQuestion(p: ToolProps<typeof QuestionTool>): ToolInline {
  const total = list(p.frame.input.questions).length
  return {
    icon: "→",
    title: `Asked ${total} question${total === 1 ? "" : "s"}`,
  }
}

function runInvalid(p: ToolProps<typeof InvalidTool>): ToolInline {
  return {
    icon: "✗",
    title: text(p.frame.state.title) || "Invalid Tool",
    mode: "block",
    body: p.frame.status === "completed" ? text(p.frame.state.output) : undefined,
  }
}

function runBatch(p: ToolProps): ToolInline {
  const calls = list(dict(p.input).tool_calls).length
  return {
    icon: "#",
    title: text(p.frame.state.title) || (calls > 0 ? `Batch ${calls} tool${calls === 1 ? "" : "s"}` : "Batch"),
    mode: "block",
    body: p.frame.status === "completed" ? text(p.frame.state.output) : undefined,
  }
}

function lspTitle(
  input: {
    operation?: string
    filePath?: string
    line?: number
    character?: number
  },
  opts: { home?: boolean } = {},
): string {
  const op = input.operation || "request"
  const file = input.filePath ? toolPath(input.filePath, opts) : ""
  const line = typeof input.line === "number" ? input.line : undefined
  const char = typeof input.character === "number" ? input.character : undefined
  const pos = line !== undefined && char !== undefined ? `:${line}:${char}` : ""
  if (!file) {
    return `LSP ${op}`
  }

  return `LSP ${op} ${file}${pos}`
}

function runLsp(p: ToolProps<typeof LspTool>): ToolInline {
  return {
    icon: "→",
    title: text(p.frame.state.title) || lspTitle(p.input),
  }
}

function runPlanExit(p: ToolProps<typeof PlanExitTool>): ToolInline {
  return {
    icon: "→",
    title: text(p.frame.state.title) || "Switching to build agent",
    mode: "block",
    body: p.frame.status === "completed" ? text(p.frame.state.output) : undefined,
  }
}

type PatchFile = Tool.InferMetadata<typeof ApplyPatchTool>["files"][number]

function patchTitle(file: PatchFile): string {
  const rel = file.relativePath
  const from = file.filePath
  if (file.type === "add") {
    return `# Created ${rel || toolPath(from)}`
  }
  if (file.type === "delete") {
    return `# Deleted ${rel || toolPath(from)}`
  }
  if (file.type === "move") {
    return `# Moved ${toolPath(from)} -> ${rel || toolPath(file.movePath)}`
  }

  return `# Patched ${rel || toolPath(from)}`
}

function snapWrite(p: ToolProps<typeof WriteTool>): ToolSnapshot | undefined {
  const file = p.input.filePath || ""
  const content = p.input.content || ""
  if (!file && !content) {
    return undefined
  }

  return {
    kind: "code",
    title: `# Wrote ${toolPath(file)}`,
    content,
    file,
  }
}

function snapEdit(p: ToolProps<typeof EditTool>): ToolSnapshot | undefined {
  const file = p.input.filePath || ""
  const diff = p.metadata.diff || ""
  if (!file || !diff.trim()) {
    return undefined
  }

  return {
    kind: "diff",
    items: [
      {
        title: `# Edited ${toolPath(file)}`,
        diff,
        file,
      },
    ],
  }
}

function snapPatch(p: ToolProps<typeof ApplyPatchTool>): ToolSnapshot | undefined {
  const files = list<PatchFile>(p.frame.meta.files)
  if (files.length === 0) {
    return undefined
  }

  const items = files.flatMap((file) => {
    if (!file || typeof file !== "object") {
      return []
    }

    const diff = typeof file.patch === "string" ? file.patch : ""
    if (!diff.trim()) {
      return []
    }

    const name = file.movePath || file.filePath || file.relativePath
    return [
      {
        title: patchTitle(file),
        diff,
        file: name,
        deletions: typeof file.deletions === "number" ? file.deletions : 0,
      },
    ]
  })

  if (items.length === 0) {
    return undefined
  }

  return {
    kind: "diff",
    items,
  }
}

function snapTask(p: ToolProps<typeof TaskTool>): ToolSnapshot {
  const kind = Locale.titlecase(p.input.subagent_type || "general")
  const desc = p.input.description
  const title = text(p.frame.state.title)
  const rows = [desc || title].filter((item): item is string => Boolean(item))

  return {
    kind: "task",
    title: `# ${kind} Task`,
    rows,
    tail: "",
  }
}

function snapTodo(p: ToolProps<typeof TodoWriteTool>): ToolSnapshot {
  const items = list<{ status?: string; content?: string }>(p.frame.input.todos).flatMap((item) => {
    const content = typeof item?.content === "string" ? item.content : ""
    if (!content) {
      return []
    }

    return [
      {
        status: typeof item.status === "string" ? item.status : "",
        content,
      },
    ]
  })

  return {
    kind: "todo",
    items,
    tail: "",
  }
}

function snapQuestion(p: ToolProps<typeof QuestionTool>): ToolSnapshot {
  const answers = list<unknown[]>(p.frame.meta.answers)
  const items = list<{ question?: string }>(p.frame.input.questions).map((item, i) => {
    const answer = list<string>(answers[i]).filter((entry) => typeof entry === "string")
    return {
      question: item.question || `Question ${i + 1}`,
      answer: answer.length > 0 ? answer.join(", ") : "(no answer)",
    }
  })

  return {
    kind: "question",
    items,
    tail: "",
  }
}

function scrollBashStart(p: ToolProps<typeof BashTool>): string {
  const cmd = p.input.command ?? ""
  const wd = p.input.workdir ?? ""
  const formatted = wd && wd !== "." ? toolPath(wd) : ""
  const dir = formatted === "." ? "" : formatted
  if (cmd && !dir) {
    return `$ ${cmd}`
  }

  if (!cmd) {
    return dir ? `# Running in ${dir}` : ""
  }

  return `# Running in ${dir}\n$ ${cmd}`
}

function scrollBashProgress(p: ToolProps<typeof BashTool>): string {
  const out = stripAnsi(p.frame.raw)
  const cmd = (p.input.command ?? "").trim()
  const fmt = (text: string) => {
    const body = text.replace(/^\n+/, "").replace(/\n+$/, "")
    return body ? `\n${body}` : ""
  }

  if (!cmd) {
    return out.replace(/\n+$/, "")
  }

  const wdRaw = (p.input.workdir ?? "").trim()
  const wd = wdRaw ? toolPath(wdRaw) : ""
  const lines = out.split("\n")
  const first = (lines[0] || "").trim()
  const second = (lines[1] || "").trim()

  if (wd && (first === wd || first === wdRaw) && second === cmd) {
    return fmt(lines.slice(2).join("\n"))
  }

  if (first === cmd || first === `$ ${cmd}`) {
    return fmt(lines.slice(1).join("\n"))
  }

  if (wd && (first === `${wd} ${cmd}` || first === `${wdRaw} ${cmd}`)) {
    return fmt(lines.slice(1).join("\n"))
  }

  return fmt(out)
}

function scrollBashFinal(p: ToolProps<typeof BashTool>): string {
  const code = p.metadata.exit ?? num(p.frame.meta.exitCode) ?? num(p.frame.meta.exit_code)
  const time = span(p.frame.state)
  if (code === undefined) {
    if (!time) {
      return "bash completed"
    }

    return `bash completed · ${time}`
  }

  return `bash completed (exit ${code})${time ? ` · ${time}` : ""}`
}

function scrollReadStart(p: ToolProps<typeof ReadTool>): string {
  const file = toolPath(p.input.filePath)
  const extra = info(p.frame.input, ["filePath"])
  const tail = extra ? ` ${extra}` : ""
  return `→ Read ${file}${tail}`.trim()
}

function scrollWriteStart(_: ToolProps<typeof WriteTool>): string {
  return ""
}

function scrollEditStart(_: ToolProps<typeof EditTool>): string {
  return ""
}

function scrollPatchStart(_: ToolProps<typeof ApplyPatchTool>): string {
  return ""
}

function patchLine(file: PatchFile): string {
  const type = file.type
  const rel = file.relativePath
  const from = file.filePath

  if (type === "add") {
    return `+ Created ${rel || toolPath(from)}`
  }

  if (type === "delete") {
    return `- Deleted ${rel || toolPath(from)}`
  }

  if (type === "move") {
    return `→ Moved ${toolPath(from)} → ${rel || toolPath(file.movePath)}`
  }

  return `~ Patched ${rel || toolPath(from)}`
}

function scrollPatchFinal(p: ToolProps<typeof ApplyPatchTool>): string {
  if (p.frame.status === "error") {
    return fail(p.frame)
  }

  const files = list<PatchFile>(p.frame.meta.files)
  if (files.length === 0) {
    const time = span(p.frame.state)
    if (!time) {
      return "patch"
    }

    return `patch · ${time}`
  }

  const show_updates = !files.some((file) => file?.type && file.type !== "update")
  const shown = files.filter((file) => show_updates || file.type !== "update")
  const rows = shown.slice(0, 6).map(patchLine)
  if (shown.length > 6) {
    rows.push(`... and ${shown.length - 6} more`)
  }

  if (rows.length > 0) {
    return rows.join("\n")
  }

  return patchLine(files[0]!)
}

function scrollTaskStart(_: ToolProps<typeof TaskTool>): string {
  return ""
}

function taskResult(output: string): string | undefined {
  if (!output.trim()) {
    return undefined
  }

  const match = output.match(/<task_result>\s*([\s\S]*?)\s*<\/task_result>/)
  if (match) {
    return match[1].trim() || undefined
  }

  const next = output
    .split("\n")
    .filter((line) => !line.startsWith("task_id:"))
    .join("\n")
    .trim()
  return next || undefined
}

function scrollTaskFinal(p: ToolProps<typeof TaskTool>): string {
  if (p.frame.status === "error") {
    return fail(p.frame)
  }

  const kind = Locale.titlecase(p.input.subagent_type || "general")
  const row = p.input.description || text(p.frame.state.title)
  if (!row) {
    return `# ${kind} Task`
  }

  return `# ${kind} Task\n${row}`
}

function scrollTodoStart(_: ToolProps<typeof TodoWriteTool>): string {
  return ""
}

function scrollTodoFinal(p: ToolProps<typeof TodoWriteTool>): string {
  const items = list<{ status?: string }>(p.input.todos)
  const time = span(p.frame.state)
  if (items.length === 0) {
    if (!time) {
      return "0 todos"
    }

    return `0 todos · ${time}`
  }

  const doneN = items.filter((item) => item.status === "completed").length
  const runN = items.filter((item) => item.status === "in_progress").length
  const left = items.length - doneN - runN
  const tail = [`${items.length} total`]
  if (doneN > 0) {
    tail.push(`${doneN} done`)
  }
  if (runN > 0) {
    tail.push(`${runN} active`)
  }
  if (left > 0) {
    tail.push(`${left} pending`)
  }

  if (time) {
    tail.push(time)
  }

  return tail.join(" · ")
}

function scrollQuestionStart(_: ToolProps<typeof QuestionTool>): string {
  return ""
}

function scrollQuestionFinal(p: ToolProps<typeof QuestionTool>): string {
  const q = p.input.questions ?? []
  const a = p.metadata.answers ?? []
  const time = span(p.frame.state)
  if (q.length === 0) {
    if (!time) {
      return "0 questions"
    }

    return `0 questions · ${time}`
  }

  const rows: string[] = []
  for (const [i, item] of q.slice(0, 4).entries()) {
    const prompt = item.question
    const reply = a[i] ?? []
    rows.push(`? ${prompt || `Question ${i + 1}`}`)
    rows.push(`  ${reply.length > 0 ? reply.join(", ") : "(no answer)"}`)
  }

  if (q.length > 4) {
    rows.push(`... and ${q.length - 4} more`)
  }

  return rows.join("\n")
}

function scrollLspStart(p: ToolProps<typeof LspTool>): string {
  return `→ ${lspTitle(p.input)}`
}

function scrollSkillStart(p: ToolProps<typeof SkillTool>): string {
  return `→ Skill "${p.input.name ?? ""}"`
}

function scrollGlobStart(p: ToolProps<typeof GlobTool>): string {
  const pattern = p.input.pattern ?? ""
  const head = pattern ? `✱ Glob "${pattern}"` : "✱ Glob"
  const dir = p.input.path ?? ""
  if (!dir) {
    return head
  }

  return `${head} in ${toolPath(dir)}`
}

function scrollGlobFinal(p: ToolProps<typeof GlobTool>): string {
  return toolError(p.frame) || fail(p.frame)
}

function scrollGrepStart(p: ToolProps<typeof GrepTool>): string {
  const pattern = p.input.pattern ?? ""
  const head = pattern ? `✱ Grep "${pattern}"` : "✱ Grep"
  const dir = p.input.path ?? ""
  if (!dir) {
    return head
  }

  return `${head} in ${toolPath(dir)}`
}

function scrollListStart(p: ToolProps): string {
  const dir = text(dict(p.input).path)
  if (!dir) {
    return "→ List"
  }

  return `→ List ${toolPath(dir)}`
}

function scrollWebfetchStart(p: ToolProps<typeof WebFetchTool>): string {
  const url = p.input.url ?? ""
  if (!url) {
    return "% WebFetch"
  }

  return `% WebFetch ${url}`
}

function scrollWebSearchStart(p: ToolProps<typeof WebSearchTool>): string {
  const title = webSearchProviderLabel(p.metadata.provider)
  const query = p.input.query ?? ""
  if (!query) {
    return `◈ ${title}`
  }

  return `◈ ${title} "${query}"`
}

function permEdit(p: ToolPermissionProps<typeof EditTool>): ToolPermissionInfo {
  const input = p.input as { filePath?: string; filepath?: string; diff?: string }
  const file = input.filePath || input.filepath || p.patterns[0] || ""
  return {
    icon: "→",
    title: `Edit ${toolPath(file, { home: true })}`,
    lines: [],
    diff: p.metadata.diff ?? input.diff,
    file,
  }
}

function permRead(p: ToolPermissionProps<typeof ReadTool>): ToolPermissionInfo {
  const file = p.input.filePath || p.patterns[0] || ""
  return {
    icon: "→",
    title: `Read ${toolPath(file, { home: true })}`,
    lines: file ? [`Path: ${toolPath(file, { home: true })}`] : [],
  }
}

function permGlob(p: ToolPermissionProps<typeof GlobTool>): ToolPermissionInfo {
  const pattern = p.input.pattern || p.patterns[0] || ""
  return {
    icon: "✱",
    title: `Glob "${pattern}"`,
    lines: pattern ? [`Pattern: ${pattern}`] : [],
  }
}

function permGrep(p: ToolPermissionProps<typeof GrepTool>): ToolPermissionInfo {
  const pattern = p.input.pattern || p.patterns[0] || ""
  return {
    icon: "✱",
    title: `Grep "${pattern}"`,
    lines: pattern ? [`Pattern: ${pattern}`] : [],
  }
}

function permList(p: ToolPermissionProps): ToolPermissionInfo {
  const dir = text(dict(p.input).path) || p.patterns[0] || ""
  return {
    icon: "→",
    title: `List ${toolPath(dir, { home: true })}`,
    lines: dir ? [`Path: ${toolPath(dir, { home: true })}`] : [],
  }
}

function permBash(p: ToolPermissionProps<typeof BashTool>): ToolPermissionInfo {
  const cmd = p.input.command || ""
  return {
    icon: "#",
    title: "Shell command",
    lines: cmd ? [`$ ${cmd}`] : p.patterns.map((item) => `- ${item}`),
  }
}

function permTask(p: ToolPermissionProps<typeof TaskTool>): ToolPermissionInfo {
  const type = p.input.subagent_type || "general"
  const desc = p.input.description
  return {
    icon: "#",
    title: `${Locale.titlecase(type)} Task`,
    lines: desc ? [`◉ ${desc}`] : [],
  }
}

function permWebfetch(p: ToolPermissionProps<typeof WebFetchTool>): ToolPermissionInfo {
  const url = p.input.url || ""
  return {
    icon: "%",
    title: `WebFetch ${url}`,
    lines: url ? [`URL: ${url}`] : [],
  }
}

function permWebSearch(p: ToolPermissionProps<typeof WebSearchTool>): ToolPermissionInfo {
  const query = p.input.query || ""
  const title = webSearchProviderLabel(p.metadata.provider)
  return {
    icon: "◈",
    title: query ? `${title} "${query}"` : title,
    lines: query ? [`Query: ${query}`] : [],
  }
}

function permLsp(p: ToolPermissionProps<typeof LspTool>): ToolPermissionInfo {
  const file = p.input.filePath || ""
  const line = typeof p.input.line === "number" ? p.input.line : undefined
  const char = typeof p.input.character === "number" ? p.input.character : undefined
  const pos = line !== undefined && char !== undefined ? `${line}:${char}` : undefined
  return {
    icon: "→",
    title: lspTitle(p.input, { home: true }),
    lines: [
      ...(p.input.operation ? [`Operation: ${p.input.operation}`] : []),
      ...(file ? [`Path: ${toolPath(file, { home: true })}`] : []),
      ...(pos ? [`Position: ${pos}`] : []),
    ],
  }
}

const TOOL_RULES = {
  invalid: {
    view: {
      output: true,
      final: false,
    },
    run: runInvalid,
    scroll: {
      start: () => "",
    },
  },
  bash: {
    view: {
      output: true,
      final: false,
    },
    run: runBash,
    scroll: {
      start: scrollBashStart,
      progress: scrollBashProgress,
      final: scrollBashFinal,
    },
    permission: permBash,
  },
  write: {
    view: {
      output: false,
      final: true,
      snap: "code",
    },
    run: runWrite,
    snap: snapWrite,
    scroll: {
      start: scrollWriteStart,
    },
  },
  edit: {
    view: {
      output: false,
      final: true,
      snap: "diff",
    },
    run: runEdit,
    snap: snapEdit,
    scroll: {
      start: scrollEditStart,
    },
    permission: permEdit,
  },
  apply_patch: {
    view: {
      output: false,
      final: true,
      snap: "diff",
    },
    run: runPatch,
    snap: snapPatch,
    scroll: {
      start: scrollPatchStart,
      final: scrollPatchFinal,
    },
  },
  batch: {
    view: {
      output: true,
      final: false,
    },
    run: runBatch,
    scroll: {
      start: () => "",
    },
  },
  task: {
    view: {
      output: false,
      final: true,
      snap: "structured",
    },
    run: runTask,
    snap: snapTask,
    scroll: {
      start: scrollTaskStart,
      final: scrollTaskFinal,
    },
    permission: permTask,
  },
  todowrite: {
    view: {
      output: false,
      final: true,
      snap: "structured",
    },
    run: runTodo,
    snap: snapTodo,
    scroll: {
      start: scrollTodoStart,
      final: scrollTodoFinal,
    },
  },
  question: {
    view: {
      output: false,
      final: true,
      snap: "structured",
    },
    run: runQuestion,
    snap: snapQuestion,
    scroll: {
      start: scrollQuestionStart,
      final: scrollQuestionFinal,
    },
  },
  read: {
    view: {
      output: false,
      final: false,
    },
    run: runRead,
    scroll: {
      start: scrollReadStart,
    },
    permission: permRead,
  },
  glob: {
    view: {
      output: false,
      final: false,
    },
    run: runGlob,
    scroll: {
      start: scrollGlobStart,
      final: scrollGlobFinal,
    },
    permission: permGlob,
  },
  grep: {
    view: {
      output: false,
      final: false,
    },
    run: runGrep,
    scroll: {
      start: scrollGrepStart,
    },
    permission: permGrep,
  },
  list: {
    view: {
      output: false,
      final: false,
    },
    run: runList,
    scroll: {
      start: scrollListStart,
    },
    permission: permList,
  },
  lsp: {
    view: {
      output: false,
      final: false,
    },
    run: runLsp,
    scroll: {
      start: scrollLspStart,
    },
    permission: permLsp,
  },
  webfetch: {
    view: {
      output: false,
      final: false,
    },
    run: runWebfetch,
    scroll: {
      start: scrollWebfetchStart,
    },
    permission: permWebfetch,
  },
  websearch: {
    view: {
      output: false,
      final: false,
    },
    run: runWebSearch,
    scroll: {
      start: scrollWebSearchStart,
    },
    permission: permWebSearch,
  },
  skill: {
    view: {
      output: false,
      final: false,
    },
    run: runSkill,
    scroll: {
      start: scrollSkillStart,
    },
  },
  browser_navigate: {
    view: {
      output: false,
      final: true,
      snap: "structured",
    },
    run: (p) => ({
      icon: "↗",
      title: title("Browser navigate", p, "url"),
      description: toolInput(p, "url"),
    }),
    snap: (p) => codeOutputSnapshot(`# Browser navigate ${toolInput(p, "url") || ""}`.trim(), p, undefined),
    scroll: {
      start: (p) => `↗ Browser navigate ${toolInput(p, "url")}`.trim(),
      final: (p) => {
        const output = toolOutput(p)
        const status = typeof output.success === "boolean" ? (output.success ? "ok" : "error") : "done"
        const data = typeof output.data === "string" ? ` · ${output.data}` : ""
        return `browser navigate ${status}${data}`
      },
    },
  },
  browser_html: {
    view: {
      output: false,
      final: true,
      snap: "structured",
    },
    run: (p) => ({
      icon: "□",
      title: title("Browser HTML", p, "url"),
      description: toolInput(p, "url"),
    }),
    snap: (p) => codeSnapshot(`# Browser HTML ${toolInput(p, "url")}`.trim(), toolOutput(p).data ?? toolOutput(p), toolInput(p, "url")),
    scroll: {
      start: (p) => `□ Browser HTML ${toolInput(p, "url")}`.trim(),
    },
  },
  browser_click: {
    view: {
      output: false,
      final: true,
      snap: "structured",
    },
    run: (p) => ({
      icon: "•",
      title: title("Browser click", p, "selector"),
      description: toolInput(p, "selector"),
    }),
    snap: (p) => codeOutputSnapshot(`# Browser click ${toolInput(p, "selector")}`.trim(), p),
    scroll: {
      start: (p) => `• Browser click ${toolInput(p, "selector")}`.trim(),
    },
  },
  browser_type: {
    view: {
      output: false,
      final: true,
      snap: "structured",
    },
    run: (p) => ({
      icon: "•",
      title: title("Browser type", p, "selector"),
      description: toolInput(p, "selector"),
    }),
    snap: (p) => codeOutputSnapshot(`# Browser type ${toolInput(p, "selector")}`.trim(), p),
    scroll: {
      start: (p) => `• Browser type ${toolInput(p, "selector")}`.trim(),
    },
  },
  browser_screenshot: {
    view: {
      output: false,
      final: true,
      snap: "structured",
    },
    run: (p) => ({
      icon: "◫",
      title: "Browser screenshot",
      description: toolInput(p, "selector") || (toolInput(p, "fullPage") === "true" ? "full page" : undefined),
    }),
    snap: (p) => codeOutputSnapshot("# Browser screenshot", p, (output) => output.data ?? output),
    scroll: {
      start: () => "◫ Browser screenshot",
    },
  },
  browser_evaluate: {
    view: {
      output: false,
      final: true,
      snap: "structured",
    },
    run: (p) => ({
      icon: "<>",
      title: "Browser evaluate",
      description: toolInput(p, "script").slice(0, 80),
    }),
    snap: (p) => codeOutputSnapshot("# Browser evaluate", p, (output) => output.data ?? output),
    scroll: {
      start: () => "<> Browser evaluate",
    },
  },
  browser_console: {
    view: {
      output: false,
      final: true,
      snap: "structured",
    },
    run: () => ({
      icon: "~",
      title: "Browser console",
    }),
    snap: (p) => codeOutputSnapshot("# Browser console", p, (output) => output.data ?? output),
    scroll: {
      start: () => "~ Browser console",
    },
  },
  browser_close: {
    view: {
      output: false,
      final: true,
      snap: "structured",
    },
    run: () => ({
      icon: "x",
      title: "Browser close",
    }),
    snap: (p) => codeOutputSnapshot("# Browser close", p, (output) => output.data ?? output),
    scroll: {
      start: () => "x Browser close",
    },
  },
  composio_status: {
    view: {
      output: false,
      final: true,
      snap: "structured",
    },
    run: () => ({ icon: "C", title: "Composio status" }),
    snap: (p) => codeOutputSnapshot("# Composio status", p),
    scroll: {
      start: () => "C Composio status",
    },
  },
  composio_list_toolkits: {
    view: {
      output: false,
      final: true,
      snap: "structured",
    },
    run: () => ({ icon: "C", title: "Composio toolkits" }),
    snap: (p) => codeOutputSnapshot("# Composio toolkits", p),
    scroll: {
      start: () => "C Composio toolkits",
    },
  },
  composio_search_tools: {
    view: {
      output: false,
      final: true,
      snap: "structured",
    },
    run: (p) => ({ icon: "C", title: title("Composio search", p, "toolkit") }),
    snap: (p) => codeOutputSnapshot(`# Composio search ${toolInput(p, "toolkit")}`.trim(), p),
    scroll: {
      start: (p) => `C Composio search ${toolInput(p, "toolkit")}`.trim(),
    },
  },
  composio_get_tool_schema: {
    view: {
      output: false,
      final: true,
      snap: "structured",
    },
    run: (p) => ({ icon: "C", title: title("Composio schema", p, "slug") }),
    snap: (p) => codeOutputSnapshot(`# Composio schema ${toolInput(p, "slug")}`.trim(), p),
    scroll: {
      start: (p) => `C Composio schema ${toolInput(p, "slug")}`.trim(),
    },
  },
  composio_execute: {
    view: {
      output: false,
      final: true,
      snap: "structured",
    },
    run: (p) => ({ icon: "C", title: title("Composio execute", p, "slug") }),
    snap: (p) => codeOutputSnapshot(`# Composio execute ${toolInput(p, "slug")}`.trim(), p),
    scroll: {
      start: (p) => `C Composio execute ${toolInput(p, "slug")}`.trim(),
    },
  },
  composio_connect: {
    view: {
      output: false,
      final: true,
      snap: "structured",
    },
    run: (p) => ({ icon: "C", title: title("Composio connect", p, "toolkit") }),
    snap: (p) => codeOutputSnapshot(`# Composio connect ${toolInput(p, "toolkit")}`.trim(), p),
    scroll: {
      start: (p) => `C Composio connect ${toolInput(p, "toolkit")}`.trim(),
    },
  },
  composio_disconnect: {
    view: {
      output: false,
      final: true,
      snap: "structured",
    },
    run: (p) => ({ icon: "C", title: title("Composio disconnect", p, "id") }),
    snap: (p) => codeOutputSnapshot(`# Composio disconnect ${toolInput(p, "id")}`.trim(), p),
    scroll: {
      start: (p) => `C Composio disconnect ${toolInput(p, "id")}`.trim(),
    },
  },
  composio_list_connections: {
    view: {
      output: false,
      final: true,
      snap: "structured",
    },
    run: () => ({ icon: "C", title: "Composio connections" }),
    snap: (p) => codeOutputSnapshot("# Composio connections", p),
    scroll: {
      start: () => "C Composio connections",
    },
  },
  gitlab_list_mrs: {
    view: { output: false, final: true, snap: "structured" },
    run: () => ({ icon: "G", title: "GitLab MRs" }),
    snap: (p) => codeOutputSnapshot("# GitLab MRs", p),
    scroll: { start: () => "G GitLab MRs" },
  },
  gitlab_get_mr: {
    view: { output: false, final: true, snap: "structured" },
    run: (p) => ({ icon: "G", title: title("GitLab MR", p, "id") }),
    snap: (p) => codeOutputSnapshot(`# GitLab MR ${toolInput(p, "id")}`.trim(), p),
    scroll: { start: (p) => `G GitLab MR ${toolInput(p, "id")}`.trim() },
  },
  gitlab_create_mr: {
    view: { output: false, final: true, snap: "structured" },
    run: (p) => ({ icon: "G", title: title("GitLab create MR", p, "title") }),
    snap: (p) => codeOutputSnapshot(`# GitLab create MR ${toolInput(p, "title")}`.trim(), p),
    scroll: { start: (p) => `G GitLab create MR ${toolInput(p, "title")}`.trim() },
  },
  gitlab_merge_mr: {
    view: { output: false, final: true, snap: "structured" },
    run: (p) => ({ icon: "G", title: title("GitLab merge MR", p, "id") }),
    snap: (p) => codeOutputSnapshot(`# GitLab merge MR ${toolInput(p, "id")}`.trim(), p),
    scroll: { start: (p) => `G GitLab merge MR ${toolInput(p, "id")}`.trim() },
  },
  gitlab_review_mr: {
    view: { output: false, final: true, snap: "structured" },
    run: (p) => ({ icon: "G", title: title("GitLab review MR", p, "id") }),
    snap: (p) => codeOutputSnapshot(`# GitLab review MR ${toolInput(p, "id")}`.trim(), p),
    scroll: { start: (p) => `G GitLab review MR ${toolInput(p, "id")}`.trim() },
  },
  gitlab_list_pipelines: {
    view: { output: false, final: true, snap: "structured" },
    run: () => ({ icon: "G", title: "GitLab pipelines" }),
    snap: (p) => codeOutputSnapshot("# GitLab pipelines", p),
    scroll: { start: () => "G GitLab pipelines" },
  },
  gitlab_trigger_pipeline: {
    view: { output: false, final: true, snap: "structured" },
    run: (p) => ({ icon: "G", title: title("GitLab trigger", p, "branch") }),
    snap: (p) => codeOutputSnapshot(`# GitLab trigger ${toolInput(p, "branch")}`.trim(), p),
    scroll: { start: (p) => `G GitLab trigger ${toolInput(p, "branch")}`.trim() },
  },
  gitlab_list_issues: {
    view: { output: false, final: true, snap: "structured" },
    run: () => ({ icon: "G", title: "GitLab issues" }),
    snap: (p) => codeOutputSnapshot("# GitLab issues", p),
    scroll: { start: () => "G GitLab issues" },
  },
  gitlab_create_issue: {
    view: { output: false, final: true, snap: "structured" },
    run: (p) => ({ icon: "G", title: title("GitLab create issue", p, "title") }),
    snap: (p) => codeOutputSnapshot(`# GitLab create issue ${toolInput(p, "title")}`.trim(), p),
    scroll: { start: (p) => `G GitLab create issue ${toolInput(p, "title")}`.trim() },
  },
  gitlab_get_diff: {
    view: { output: false, final: true, snap: "structured" },
    run: (p) => ({ icon: "G", title: title("GitLab diff", p, "id") }),
    snap: (p) => codeOutputSnapshot(`# GitLab diff ${toolInput(p, "id")}`.trim(), p),
    scroll: { start: (p) => `G GitLab diff ${toolInput(p, "id")}`.trim() },
  },
  gitlab_comment: {
    view: { output: false, final: true, snap: "structured" },
    run: (p) => ({ icon: "G", title: title("GitLab comment", p, "id") }),
    snap: (p) => codeOutputSnapshot(`# GitLab comment ${toolInput(p, "id")}`.trim(), p),
    scroll: { start: (p) => `G GitLab comment ${toolInput(p, "id")}`.trim() },
  },
  gitlab_get_pipeline_jobs: {
    view: { output: false, final: true, snap: "structured" },
    run: (p) => ({ icon: "G", title: title("GitLab jobs", p, "id") }),
    snap: (p) => codeOutputSnapshot(`# GitLab jobs ${toolInput(p, "id")}`.trim(), p),
    scroll: { start: (p) => `G GitLab jobs ${toolInput(p, "id")}`.trim() },
  },
  memory_search: {
    view: { output: false, final: true, snap: "structured" },
    run: (p) => ({ icon: "M", title: title("Memory search", p, "query") }),
    snap: (p) => codeOutputSnapshot(`# Memory search ${toolInput(p, "query")}`.trim(), p),
    scroll: { start: (p) => `M Memory search ${toolInput(p, "query")}`.trim() },
  },
  memory_save: {
    view: { output: false, final: true, snap: "structured" },
    run: (p) => ({ icon: "M", title: title("Memory save", p, "key") }),
    snap: (p) => codeOutputSnapshot(`# Memory save ${toolInput(p, "key")}`.trim(), p),
    scroll: { start: (p) => `M Memory save ${toolInput(p, "key")}`.trim() },
  },
  memory_list: {
    view: { output: false, final: true, snap: "structured" },
    run: () => ({ icon: "M", title: "Memory list" }),
    snap: (p) => codeOutputSnapshot("# Memory list", p),
    scroll: { start: () => "M Memory list" },
  },
  memory_delete: {
    view: { output: false, final: true, snap: "structured" },
    run: (p) => ({ icon: "M", title: title("Memory delete", p, "id") }),
    snap: (p) => codeOutputSnapshot(`# Memory delete ${toolInput(p, "id")}`.trim(), p),
    scroll: { start: (p) => `M Memory delete ${toolInput(p, "id")}`.trim() },
  },
  notebook: {
    view: { output: false, final: true, snap: "structured" },
    run: (p) => ({
      icon: "N",
      title: toolInput(p, "operation") ? title("Notebook", p, "operation") : "Notebook",
      description: toolInput(p, "path"),
    }),
    snap: (p) => codeOutputSnapshot(`# Notebook ${toolInput(p, "path")}`.trim(), p),
    scroll: { start: (p) => `N Notebook ${toolInput(p, "path")}`.trim() },
  },
  redo: {
    view: { output: false, final: true, snap: "structured" },
    run: (p) => ({ icon: "↻", title: title("Redo", p, "steps") }),
    snap: (p) => codeOutputSnapshot("# Redo", p),
    scroll: { start: () => "↻ Redo" },
  },
  create_task: {
    view: { output: false, final: true, snap: "structured" },
    run: (p) => ({ icon: "+", title: title("Task create", p, "content") }),
    snap: taskCrudSnapshot,
    scroll: { start: (p) => `+ Task create ${toolInput(p, "content")}`.trim() },
  },
  list_tasks: {
    view: { output: false, final: true, snap: "structured" },
    run: () => ({ icon: "#", title: "Task list" }),
    snap: taskCrudSnapshot,
    scroll: { start: () => "# Task list" },
  },
  update_task: {
    view: { output: false, final: true, snap: "structured" },
    run: (p) => ({ icon: "~", title: title("Task update", p, "id") }),
    snap: taskCrudSnapshot,
    scroll: { start: (p) => `~ Task update ${toolInput(p, "id")}`.trim() },
  },
  delete_task: {
    view: { output: false, final: true, snap: "structured" },
    run: (p) => ({ icon: "-", title: title("Task delete", p, "id") }),
    snap: taskCrudSnapshot,
    scroll: { start: (p) => `- Task delete ${toolInput(p, "id")}`.trim() },
  },
  undo: {
    view: { output: false, final: true, snap: "structured" },
    run: (p) => ({ icon: "↶", title: title("Undo", p, "steps") }),
    snap: (p) => codeOutputSnapshot("# Undo", p),
    scroll: { start: () => "↶ Undo" },
  },
  plan_exit: {
    view: {
      output: true,
      final: false,
    },
    run: runPlanExit,
    scroll: {
      start: () => "",
    },
  },
} as const satisfies ToolRegistry

function key(name: string): name is ToolName {
  return Object.prototype.hasOwnProperty.call(TOOL_RULES, name)
}

function rule(name?: string): AnyToolRule | undefined {
  if (!name || !key(name)) {
    return undefined
  }

  return TOOL_RULES[name]
}

function frame(part: ToolPart): ToolFrame {
  const state = dict(part.state)
  return {
    raw: "",
    name: part.tool,
    input: dict(state.input),
    meta: "metadata" in part.state ? dict(part.state.metadata) : {},
    state,
    status: text(state.status),
    error: text(state.error),
  }
}

export function toolFrame(commit: StreamCommit, raw: string): ToolFrame {
  const state = dict(commit.part?.state)
  return {
    raw,
    name: commit.tool || commit.part?.tool || "tool",
    input: dict(state.input),
    meta: commit.part?.state && "metadata" in commit.part.state ? dict(commit.part.state.metadata) : {},
    state,
    status: commit.toolState ?? text(state.status),
    error: (commit.toolError ?? "").trim(),
  }
}

function runBash(p: ToolProps<typeof BashTool>): ToolInline {
  return {
    icon: "$",
    title: p.input.command || "",
    mode: "block",
    body: p.frame.status === "completed" ? text(p.frame.state.output).trim() : undefined,
  }
}

function toolInput(p: ToolProps, key: string): string {
  const input = dict(p.frame.input)
  return text(input[key])
}

function toolOutput(p: ToolProps): ToolDict {
  return dict(p.frame.state.output)
}

function title(prefix: string, p: ToolProps, key?: string): string {
  const value = key ? toolInput(p, key) : ""
  return value ? `${prefix} ${value}` : prefix
}

function codeSnapshot(titleText: string, value: unknown, file?: string): ToolSnapshot {
  return {
    kind: "code",
    title: titleText,
    content: typeof value === "string" ? value : JSON.stringify(value, null, 2),
    ...(file ? { file } : {}),
  }
}

function codeOutputSnapshot(titleText: string, p: ToolProps, pick?: (output: ToolDict) => unknown, file?: string): ToolSnapshot {
  const output = toolOutput(p)
  return codeSnapshot(titleText, pick ? pick(output) : output, file)
}

function taskCrudSnapshot(p: ToolProps): ToolSnapshot {
  const output = toolOutput(p)
  const tasks = Array.isArray(output.tasks)
    ? output.tasks
    : output.id && output.content
      ? [output]
      : []
  const rows = tasks
    .map((task) => {
      const status = typeof task.status === "string" ? task.status : "pending"
      const content = typeof task.content === "string" ? task.content : typeof task.id === "string" ? task.id : ""
      if (!content) return ""
      return `[${status}] ${content}`
    })
    .filter(Boolean)
  return {
    kind: "task",
    title: "# Tasks",
    rows: rows.length > 0 ? rows : [JSON.stringify(output, null, 2)],
    tail:
      typeof output.deleted === "boolean"
        ? output.deleted
          ? "deleted"
          : "not deleted"
        : typeof output.id === "string"
          ? `id=${output.id}${typeof output.priority === "string" ? ` priority=${output.priority}` : ""}`
          : "",
  }
}

export function toolView(name?: string): ToolView {
  return (
    rule(name)?.view ?? {
      output: true,
      final: true,
    }
  )
}

export function toolStructuredFinal(commit: StreamCommit): boolean {
  const state = commit.toolState ?? commit.part?.state.status
  return (
    commit.kind === "tool" &&
    commit.phase === "final" &&
    state === "completed" &&
    Boolean(toolView(commit.tool ?? commit.part?.tool).snap)
  )
}

export function toolInlineInfo(part: ToolPart): ToolInline {
  const ctx = frame(part)
  const draw = rule(ctx.name)?.run
  try {
    if (draw) {
      return draw(props(ctx))
    }
  } catch {
    return fallbackInline(ctx)
  }

  return fallbackInline(ctx)
}

export function toolScroll(phase: ToolPhase, ctx: ToolFrame): string {
  const draw = rule(ctx.name)?.scroll?.[phase]
  try {
    if (draw) {
      return draw(props(ctx))
    }
  } catch {
    if (phase === "start") {
      return fallbackStart(ctx)
    }
    if (phase === "progress") {
      return ctx.raw
    }
    return fallbackFinal(ctx)
  }

  if (phase === "start") {
    return fallbackStart(ctx)
  }

  if (phase === "progress") {
    return ctx.raw
  }

  return fallbackFinal(ctx)
}

export function toolPermissionInfo(
  name: string,
  input: ToolDict,
  meta: ToolDict,
  patterns: string[],
): ToolPermissionInfo | undefined {
  const draw = rule(name)?.permission
  if (!draw) {
    return undefined
  }

  try {
    return draw(permission({ input, meta, patterns }))
  } catch {
    return undefined
  }
}

export function toolSnapshot(commit: StreamCommit, raw: string): ToolSnapshot | undefined {
  const ctx = toolFrame(commit, raw)
  const draw = rule(ctx.name)?.snap
  if (!draw) {
    return undefined
  }

  try {
    return draw(props(ctx))
  } catch {
    return undefined
  }
}

function textBody(content: string): RunEntryBody | undefined {
  if (!content) {
    return undefined
  }

  return {
    type: "text",
    content,
  }
}

function markdownBody(content: string): RunEntryBody | undefined {
  if (!content) {
    return undefined
  }

  return {
    type: "markdown",
    content,
  }
}

function structuredBody(commit: StreamCommit, raw: string): RunEntryBody | undefined {
  const snap = toolSnapshot(commit, raw)
  if (!snap) {
    return undefined
  }

  return {
    type: "structured",
    snapshot: snap,
  }
}

function shellOutput(command: string, raw: string): string | undefined {
  const body = stripAnsi(raw).replace(/^\n+/, "").replace(/\n+$/, "")
  if (!body) {
    return undefined
  }

  if (!command) {
    return body
  }

  return `\n${body}`
}

export function toolEntryBody(commit: StreamCommit, raw: string): RunEntryBody | undefined {
  if (commit.shell) {
    if (commit.phase === "start") {
      return textBody(`$ ${commit.shell.command}`)
    }

    if (commit.phase === "progress") {
      return textBody(shellOutput(commit.shell.command, raw) ?? "")
    }

    return undefined
  }

  const ctx = toolFrame(commit, raw)
  const view = toolView(ctx.name)

  if (ctx.name === "task") {
    if (commit.phase === "start") {
      return undefined
    }

    if (commit.phase === "final" && ctx.status === "completed") {
      const result = taskResult(text(ctx.state.output))
      if (result) {
        return markdownBody(result)
      }
    }
  }

  if (commit.phase === "progress" && !view.output) {
    return undefined
  }

  if (commit.phase === "final") {
    if (ctx.status === "error") {
      return textBody(toolScroll("final", ctx))
    }

    if (!view.final) {
      return undefined
    }

    if (ctx.status && ctx.status !== "completed") {
      return textBody(ctx.raw.trim())
    }

    if (toolStructuredFinal(commit)) {
      return structuredBody(commit, raw) ?? textBody(toolScroll("final", ctx))
    }
  }

  return textBody(toolScroll(commit.phase, ctx))
}

export function toolFiletype(input?: string): string | undefined {
  if (!input) {
    return undefined
  }

  const ext = path.extname(input)
  const lang = LANGUAGE_EXTENSIONS[ext]
  if (["typescriptreact", "javascriptreact", "javascript"].includes(lang)) {
    return "typescript"
  }

  return lang
}
