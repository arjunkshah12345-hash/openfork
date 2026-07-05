export * as WorktreeTool from "./worktree"

import { ToolFailure } from "@openfork-ai/llm"
import { Effect, Layer, Schema } from "effect"
import { ChildProcess } from "effect/unstable/process"
import { Duration } from "effect"
import { makeLocationNode } from "../effect/app-node"
import { AppProcess } from "../process"
import { PermissionV2 } from "../permission"
import { ToolRegistry } from "./registry"
import { Tool } from "./tool"
import { Tools } from "./tools"

export const name = "worktree"

const WorktreeOutput = Schema.Struct({
  success: Schema.Boolean,
  data: Schema.String,
  error: Schema.String.pipe(Schema.optional),
})

const createInput = Schema.Struct({
  path: Schema.String.annotate({ description: "Directory path for the new worktree" }),
  branch: Schema.String.annotate({ description: "Branch name for the new worktree" }),
  repoPath: Schema.String.pipe(Schema.optional).annotate({
    description: "Repository path. Defaults to the active Location.",
  }),
})

const listInput = Schema.Struct({
  repoPath: Schema.String.pipe(Schema.optional).annotate({
    description: "Repository path. Defaults to the active Location.",
  }),
})

const removeInput = Schema.Struct({
  path: Schema.String.annotate({ description: "Worktree path to remove" }),
  repoPath: Schema.String.pipe(Schema.optional).annotate({
    description: "Repository path. Defaults to the active Location.",
  }),
})

const layer = Layer.effectDiscard(
  Effect.gen(function* () {
    const tools = yield* Tools.Service
    const appProcess = yield* AppProcess.Service
    const permission = yield* PermissionV2.Service

    yield* tools
      .register({
        worktree_create: Tool.make({
          description: "Create a new git worktree at the specified path with the given branch name.",
          input: createInput,
          output: WorktreeOutput,
          execute: (input, context) =>
            Effect.gen(function* () {
              const source = {
                type: "tool" as const,
                messageID: context.assistantMessageID,
                callID: context.toolCallID,
              }
              yield* permission.assert({
                action: "git",
                resources: [input.path],
                save: ["*"],
                sessionID: context.sessionID,
                agent: context.agent,
                source,
              })
              const command = ChildProcess.make("git", ["worktree", "add", "-b", input.branch, input.path], {
                cwd: input.repoPath ?? process.cwd(),
                shell: false,
                stdin: "ignore",
              })
              const result = yield* appProcess.run(command, {
                combineOutput: true,
                timeout: Duration.seconds(30),
                maxOutputBytes: 512 * 1024,
              }).pipe(Effect.catch(() => Effect.succeed({ exitCode: 1, output: Buffer.from("") })))
              const stdout = result?.output?.toString("utf8") ?? ""
              return {
                success: result?.exitCode === 0,
                data: stdout,
                error: result && result.exitCode !== 0 ? stdout : undefined,
              }
            }).pipe(Effect.mapError(() => new ToolFailure({ message: "Unable to create worktree" }))),
        }),
        worktree_list: Tool.make({
          description: "List all git worktrees in the repository.",
          input: listInput,
          output: WorktreeOutput,
          execute: (input, context) =>
            Effect.gen(function* () {
              const source = {
                type: "tool" as const,
                messageID: context.assistantMessageID,
                callID: context.toolCallID,
              }
              yield* permission.assert({
                action: "git",
                resources: [],
                save: ["*"],
                sessionID: context.sessionID,
                agent: context.agent,
                source,
              })
              const command = ChildProcess.make("git", ["worktree", "list"], {
                cwd: input.repoPath ?? process.cwd(),
                shell: false,
                stdin: "ignore",
              })
              const result = yield* appProcess.run(command, {
                combineOutput: true,
                timeout: Duration.seconds(30),
                maxOutputBytes: 512 * 1024,
              }).pipe(Effect.catch(() => Effect.succeed({ exitCode: 1, output: Buffer.from("") })))
              const stdout = result?.output?.toString("utf8") ?? ""
              return {
                success: result?.exitCode === 0,
                data: stdout,
                error: result && result.exitCode !== 0 ? stdout : undefined,
              }
            }).pipe(Effect.mapError(() => new ToolFailure({ message: "Unable to list worktrees" }))),
        }),
        worktree_remove: Tool.make({
          description: "Remove a git worktree by path.",
          input: removeInput,
          output: WorktreeOutput,
          execute: (input, context) =>
            Effect.gen(function* () {
              const source = {
                type: "tool" as const,
                messageID: context.assistantMessageID,
                callID: context.toolCallID,
              }
              yield* permission.assert({
                action: "git",
                resources: [input.path],
                save: ["*"],
                sessionID: context.sessionID,
                agent: context.agent,
                source,
              })
              const command = ChildProcess.make("git", ["worktree", "remove", input.path], {
                cwd: input.repoPath ?? process.cwd(),
                shell: false,
                stdin: "ignore",
              })
              const result = yield* appProcess.run(command, {
                combineOutput: true,
                timeout: Duration.seconds(30),
                maxOutputBytes: 512 * 1024,
              }).pipe(Effect.catch(() => Effect.succeed({ exitCode: 1, output: Buffer.from("") })))
              return {
                success: result?.exitCode === 0,
                data: result?.output?.toString("utf8") ?? "",
                error: result && result.exitCode !== 0 ? result.output?.toString("utf8") : undefined,
              }
            }).pipe(Effect.mapError(() => new ToolFailure({ message: "Unable to remove worktree" }))),
        }),
      })
      .pipe(Effect.orDie)
  }),
)

export const node = makeLocationNode({
  name: "tool/worktree",
  layer,
  deps: [ToolRegistry.node, AppProcess.node, PermissionV2.node],
})
