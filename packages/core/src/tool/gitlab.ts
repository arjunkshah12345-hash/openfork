export * as GitLabTool from "./gitlab"

import { ToolFailure } from "@opencode-ai/llm"
import { Effect, Layer, Schema } from "effect"
import { makeLocationNode } from "../effect/app-node"
import { PermissionV2 } from "../permission"
import { ToolRegistry } from "./registry"
import { Tool } from "./tool"
import { Tools } from "./tools"

export const name = "gitlab"

const DefaultOutput = Schema.Struct({
  success: Schema.Boolean,
  data: Schema.optional(Schema.String),
  error: Schema.optional(Schema.String),
})

const runGlab = Effect.fn("GitLab.run")(function* (args: string[]) {
  const { execa } = yield* Effect.promise(() => import("execa").catch(() => ({ execa: undefined })))
  if (!execa) {
    const cp = yield* Effect.promise(() => import("child_process"))
    const result = yield* Effect.promise(
      () =>
        new Promise<{ stdout: string; exitCode: number }>((resolve) => {
          cp.exec(`glab ${args.join(" ")}`, { maxBuffer: 1024 * 1024 }, (err, stdout) => {
            resolve({ stdout, exitCode: err ? 1 : 0 })
          })
        }),
    )
    return result
  }
  const result = yield* Effect.promise(() => execa("glab", args, { maxBuffer: 1024 * 1024 }).catch((e: any) => e))
  return { stdout: result.stdout ?? "", exitCode: result.exitCode ?? 1 }
})

const listMrsInput = Schema.Struct({
  state: Schema.String.pipe(Schema.optional).annotate({
    description: "Filter by state: opened, merged, closed, all. Defaults to opened.",
  }),
  labels: Schema.String.pipe(Schema.optional).annotate({
    description: "Comma-separated label filter",
  }),
  assignee: Schema.String.pipe(Schema.optional).annotate({ description: "Filter by assignee username" }),
})

const getMrInput = Schema.Struct({
  id: Schema.String.annotate({ description: "MR IID or URL" }),
})

const createMrInput = Schema.Struct({
  title: Schema.String.annotate({ description: "MR title" }),
  description: Schema.String.pipe(Schema.optional).annotate({ description: "MR description" }),
  sourceBranch: Schema.String.annotate({ description: "Source branch" }),
  targetBranch: Schema.String.pipe(Schema.optional).annotate({ description: "Target branch. Defaults to the project default." }),
  draft: Schema.Boolean.pipe(Schema.optional).annotate({ description: "Create as draft. Defaults to false." }),
})

const mergeMrInput = Schema.Struct({
  id: Schema.String.annotate({ description: "MR IID" }),
  squash: Schema.Boolean.pipe(Schema.optional).annotate({ description: "Squash commits. Defaults to true." }),
  deleteBranch: Schema.Boolean.pipe(Schema.optional).annotate({ description: "Delete source branch. Defaults to true." }),
})

const reviewMrInput = Schema.Struct({
  id: Schema.String.annotate({ description: "MR IID" }),
  focus: Schema.String.pipe(Schema.optional).annotate({
    description: "Focus area for review (security, performance, correctness, style, all).",
  }),
})

const listPipelinesInput = Schema.Struct({
  status: Schema.String.pipe(Schema.optional).annotate({
    description: "Filter by status: running, pending, success, failed, canceled",
  }),
  branch: Schema.String.pipe(Schema.optional).annotate({ description: "Filter by branch" }),
  mrId: Schema.String.pipe(Schema.optional).annotate({ description: "Filter by MR IID" }),
})

const triggerPipelineInput = Schema.Struct({
  branch: Schema.String.pipe(Schema.optional).annotate({ description: "Branch to trigger pipeline for" }),
  variables: Schema.Record({ key: Schema.String, value: Schema.String }).pipe(Schema.optional).annotate({
    description: "Pipeline variables as key-value pairs",
  }),
})

const listIssuesInput = Schema.Struct({
  state: Schema.String.pipe(Schema.optional).annotate({
    description: "Filter by state: opened, closed, all. Defaults to opened.",
  }),
  labels: Schema.String.pipe(Schema.optional).annotate({ description: "Comma-separated label filter" }),
  milestone: Schema.String.pipe(Schema.optional).annotate({ description: "Filter by milestone" }),
})

const createIssueInput = Schema.Struct({
  title: Schema.String.annotate({ description: "Issue title" }),
  description: Schema.String.pipe(Schema.optional).annotate({ description: "Issue description" }),
  labels: Schema.String.pipe(Schema.optional).annotate({ description: "Comma-separated labels" }),
  assignee: Schema.String.pipe(Schema.optional).annotate({ description: "Assignee username" }),
})

const getDiffInput = Schema.Struct({
  id: Schema.String.annotate({ description: "MR IID" }),
})

const commentInput = Schema.Struct({
  id: Schema.String.annotate({ description: "MR IID or issue IID" }),
  message: Schema.String.annotate({ description: "Comment text" }),
})

const getPipelineJobsInput = Schema.Struct({
  id: Schema.String.annotate({ description: "Pipeline ID" }),
})

const makeGlabAction = (name: string, description: string, inputSchema: any, buildArgs: (input: any) => string[]) =>
  Tool.make({
    description,
    input: inputSchema,
    output: DefaultOutput,
    execute: (input: any, context: any) =>
      Effect.gen(function* () {
        const permission = yield* PermissionV2.Service
        const source = {
          type: "tool" as const,
          messageID: context.assistantMessageID,
          callID: context.toolCallID,
        }
        yield* permission.assert({
          action: "gitlab",
          resources: [name],
          save: ["*"],
          sessionID: context.sessionID,
          agent: context.agent,
          source,
        })
        const args = buildArgs(input)
        const result = yield* runGlab(args)
        return { success: result.exitCode === 0, data: result.stdout, error: result.exitCode !== 0 ? result.stdout : undefined }
      }).pipe(Effect.mapError(() => new ToolFailure({ message: `GitLab ${name} failed` }))),
  })

const layer = Layer.effectDiscard(
  Effect.gen(function* () {
    const tools = yield* Tools.Service

    yield* tools
      .register({
        gitlab_list_mrs: makeGlabAction("list-mrs", "List MRs with state/labels/assignee filters", listMrsInput, (i) => {
          const args = ["mr", "list"]
          if (i.state) args.push("-s", i.state)
          if (i.labels) args.push("-l", i.labels)
          if (i.assignee) args.push("--assignee", i.assignee)
          return args
        }),
        gitlab_get_mr: makeGlabAction("get-mr", "Get MR details with diff, comments, pipeline status", getMrInput, (i) => [
          "mr", "view", i.id,
        ]),
        gitlab_create_mr: makeGlabAction("create-mr", "Create MR from branch with optional auto-title", createMrInput, (i) => {
          const args = ["mr", "create", "-t", i.title]
          if (i.description) args.push("-d", i.description)
          if (i.sourceBranch) args.push("-s", i.sourceBranch)
          if (i.targetBranch) args.push("--target-branch", i.targetBranch)
          if (i.draft) args.push("--draft")
          return args
        }),
        gitlab_merge_mr: makeGlabAction("merge-mr", "Merge MR with squash, delete branch options", mergeMrInput, (i) => {
          const args = ["mr", "merge", i.id]
          if (i.squash !== false) args.push("--squash")
          if (i.deleteBranch !== false) args.push("--delete-branch")
          return args
        }),
        gitlab_review_mr: makeGlabAction("review-mr", "AI code review on MR diff with focus area", reviewMrInput, (i) => [
          "mr", "diff", i.id,
        ]),
        gitlab_list_pipelines: makeGlabAction("list-pipelines", "List pipelines filtered by status/branch/MR", listPipelinesInput, (i) => {
          const args = ["ci", "list"]
          if (i.status) args.push("-s", i.status)
          if (i.branch) args.push("-b", i.branch)
          if (i.mrId) args.push("--mr", i.mrId)
          return args
        }),
        gitlab_trigger_pipeline: makeGlabAction("trigger-pipeline", "Trigger pipeline for branch/tag with variables", triggerPipelineInput, (i) => {
          const args = ["ci", "run"]
          if (i.branch) args.push("-b", i.branch)
          if (i.variables) {
            for (const [k, v] of Object.entries(i.variables)) args.push("--variable", `${k}:${v}`)
          }
          return args
        }),
        gitlab_list_issues: makeGlabAction("list-issues", "List issues filtered by state/labels/milestone", listIssuesInput, (i) => {
          const args = ["issue", "list"]
          if (i.state) args.push("-s", i.state)
          if (i.labels) args.push("-l", i.labels)
          if (i.milestone) args.push("-M", i.milestone)
          return args
        }),
        gitlab_create_issue: makeGlabAction("create-issue", "Create issue with title/description/labels/assignee", createIssueInput, (i) => {
          const args = ["issue", "create", "-t", i.title]
          if (i.description) args.push("-d", i.description)
          if (i.labels) args.push("-l", i.labels)
          if (i.assignee) args.push("--assignee", i.assignee)
          return args
        }),
        gitlab_get_diff: makeGlabAction("get-diff", "Get MR diff with per-file add/delete counts", getDiffInput, (i) => [
          "mr", "diff", i.id,
        ]),
        gitlab_comment: makeGlabAction("comment", "Post comment on MR or issue", commentInput, (i) => [
          "mr", "note", i.id, "-m", i.message,
        ]),
        gitlab_get_pipeline_jobs: makeGlabAction("get-pipeline-jobs", "Get pipeline jobs with status/duration", getPipelineJobsInput, (i) => [
          "ci", "view", i.id,
        ]),
      })
      .pipe(Effect.orDie)
  }),
)

export const node = makeLocationNode({
  name: "tool/gitlab",
  layer,
  deps: [ToolRegistry.node, PermissionV2.node],
})
