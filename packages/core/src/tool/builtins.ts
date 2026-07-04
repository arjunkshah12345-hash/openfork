export * as BuiltInTools from "./builtins"

import { makeLocationNode } from "../effect/app-node"
import { Layer } from "effect"
import { ApplyPatchTool } from "./apply-patch"
import { BashOutputTool } from "./bash-output"
import { BashTool } from "./bash"
import { BrowserTool } from "./browser"
import { Checkpoint } from "./checkpoint"
import { CodebaseSearchTool } from "./codebase-search"
import { CommitTool } from "./commit"
import { ComposioTool } from "./composio"
import { CreateDiagramTool } from "./create-diagram"
import { CreatePRTool } from "./create-pr"
import { DiffTool } from "./diff"
import { EditTool } from "./edit"
import { GitTool } from "./git"
import { GitLabTool } from "./gitlab"
import { GlobTool } from "./glob"
import { GrepTool } from "./grep"
import { Hooks } from "./hooks"
import { ImageReadTool } from "./image-read"
import { KillShellTool } from "./kill-shell"
import { ListTool } from "./list"
import { MemoryTool } from "./memory"
import { NotebookTool } from "./notebook"
import { PatchTool } from "./patch"
import { QuestionTool } from "./question"
import { ReadTool } from "./read"
import { RedoTool } from "./redo"
import { RepoMapTool } from "./repo-map"
import { ScopeGuard } from "./scope-guard"
import { SkillSearchTool } from "./skill-search"
import { SkillTool } from "./skill"
import { TaskCrudTool } from "./task-crud"
import { TodoWriteTool } from "./todowrite"
import { UndoTool } from "./undo"
import { WebFetchTool } from "./webfetch"
import { WebSearchTool } from "./websearch"
import { WorktreeTool } from "./worktree"
import { WriteTool } from "./write"

/**
 * Composes only the shipped Location-scoped built-in tool transforms.
 * Each tool retains its implementation and focused tests independently. Dynamic
 * MCP and plugin tools later use separate scoped canonical registrations, while
 * provider/model filtering belongs to a future materialization phase rather
 * than this static list. The caller intentionally supplies shared Location
 * services once to this merged set.
 */
export const node = makeLocationNode({
  name: "built-in-tools",
  layer: Layer.empty,
  deps: [
    ApplyPatchTool.node,
    BashOutputTool.node,
    BashTool.node,
    BrowserTool.node,
    CodebaseSearchTool.node,
    CommitTool.node,
    ComposioTool.node,
    CreateDiagramTool.node,
    CreatePRTool.node,
    DiffTool.node,
    EditTool.node,
    GitTool.node,
    GitLabTool.node,
    GlobTool.node,
    GrepTool.node,
    ImageReadTool.node,
    KillShellTool.node,
    ListTool.node,
    MemoryTool.node,
    NotebookTool.node,
    PatchTool.node,
    QuestionTool.node,
    ReadTool.node,
    RedoTool.node,
    RepoMapTool.node,
    SkillSearchTool.node,
    SkillTool.node,
    TaskCrudTool.node,
    TodoWriteTool.node,
    UndoTool.node,
    WebFetchTool.node,
    WebSearchTool.node,
    WorktreeTool.node,
    WriteTool.node,
  ],
})

export const nodeWithInfra = makeLocationNode({
  name: "built-in-infra",
  layer: Layer.empty,
  deps: [
    Checkpoint.node,
    Hooks.node,
    ScopeGuard.node,
  ],
})


export const nodeWithInfra = makeLocationNode({
  name: "built-in-infra",
  layer: Layer.empty,
  deps: [
    Checkpoint.node,
    Hooks.node,
    ScopeGuard.node,
  ],
})
