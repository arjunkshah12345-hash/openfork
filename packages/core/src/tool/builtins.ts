export * as BuiltInTools from "./builtins"

import { makeLocationNode } from "../effect/app-node"
import { Layer } from "effect"
import { ApplyPatchTool } from "./apply-patch"
import { BashOutputTool } from "./bash-output"
import { BashTool } from "./bash"
import { CodebaseSearchTool } from "./codebase-search"
import { CommitTool } from "./commit"
import { CreateDiagramTool } from "./create-diagram"
import { CreatePRTool } from "./create-pr"
import { DiffTool } from "./diff"
import { EditTool } from "./edit"
import { GitTool } from "./git"
import { GlobTool } from "./glob"
import { GrepTool } from "./grep"
import { ImageReadTool } from "./image-read"
import { KillShellTool } from "./kill-shell"
import { ListTool } from "./list"
import { PatchTool } from "./patch"
import { QuestionTool } from "./question"
import { ReadTool } from "./read"
import { RepoMapTool } from "./repo-map"
import { SkillSearchTool } from "./skill-search"
import { SkillTool } from "./skill"
import { TodoWriteTool } from "./todowrite"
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
    CodebaseSearchTool.node,
    CommitTool.node,
    CreateDiagramTool.node,
    CreatePRTool.node,
    DiffTool.node,
    EditTool.node,
    GitTool.node,
    GlobTool.node,
    GrepTool.node,
    ImageReadTool.node,
    KillShellTool.node,
    ListTool.node,
    PatchTool.node,
    QuestionTool.node,
    ReadTool.node,
    RepoMapTool.node,
    SkillSearchTool.node,
    SkillTool.node,
    TodoWriteTool.node,
    WebFetchTool.node,
    WebSearchTool.node,
    WorktreeTool.node,
    WriteTool.node,
  ],
})
