export * as CommitTool from "./commit"

import { ToolFailure } from "@opencode-ai/llm"
import { Effect, Layer, Schema } from "effect"
import { ChildProcess } from "effect/unstable/process"
import { Duration } from "effect"
import { makeLocationNode } from "../effect/app-node"
import { AppProcess } from "../process"
import { PermissionV2 } from "../permission"
import { ToolRegistry } from "./registry"
import { Tool } from "./tool"
import { Tools } from "./tools"

export const name = "commit"

export const Input = Schema.Struct({
  message: Schema.String.annotate({ description: "Commit message" }),
  path: Schema.String.pipe(Schema.optional).annotate({
    description: "Repository path. Defaults to the active Location.",
  }),
  all: Schema.Boolean.pipe(Schema.optional).annotate({
    description: "Stage all changes before committing (git add --all). Defaults to true.",
  }),
})

export const Output = Schema.Struct({
  commitHash: Schema.String,
  message: Schema.String,
  filesChanged: Schema.Number,
  stdout: Schema.String,
})

const SECRET_PATTERNS = [
  /(?:(?:ghp|gho|ghu|ghs|ghr)_)[A-Za-z0-9_]{36,}/g,
  /sk-[A-Za-z0-9]{20,}/g,
  /(?:-----BEGIN\s+(?:RSA|EC|DSA|OPENSSH)\s+PRIVATE\s+KEY)/g,
  /(?:(?:AKIA|ASIA)[A-Z0-9]{16,})/g,
  /(?:api[_-]?key|secret[_-]?key|password)\s*[:=]\s*['"]?[A-Za-z0-9_\-]{16,}/gi,
]

const hasSecrets = (content: string): boolean => {
  for (const pattern of SECRET_PATTERNS) {
    if (pattern.test(content)) return true
  }
  return false
}

const layer = Layer.effectDiscard(
  Effect.gen(function* () {
    const tools = yield* Tools.Service
    const appProcess = yield* AppProcess.Service
    const permission = yield* PermissionV2.Service

    yield* tools
      .register({
        [name]: Tool.make({
          description:
            "Stage all changes and commit with secret scanning. Scans staged content for API keys and secrets before committing.",
          input: Input,
          output: Output,
          toModelOutput: ({ output }) => [
            {
              type: "text",
              text: `Committed ${output.commitHash.slice(0, 7)}: ${output.message} (${output.filesChanged} files)`,
            },
          ],
          execute: (input, context) =>
            Effect.gen(function* () {
              const source = {
                type: "tool" as const,
                messageID: context.assistantMessageID,
                callID: context.toolCallID,
              }
              yield* permission.assert({
                action: name,
                resources: [input.path ?? process.cwd()],
                save: ["*"],
                sessionID: context.sessionID,
                agent: context.agent,
                source,
              })

              const cwd = input.path ?? process.cwd()
              const shouldAddAll = input.all ?? true

              if (shouldAddAll) {
                const addCmd = ChildProcess.make("git", ["add", "--all"], { cwd, shell: false, stdin: "ignore" })
                const addResult = yield* appProcess.run(addCmd, {
                  combineOutput: true,
                  timeout: Duration.seconds(30),
                }).pipe(Effect.catchAll(() => Effect.succeed(undefined)))
                if (!addResult || addResult.exitCode !== 0) {
                  return yield* new ToolFailure({ message: "Failed to stage changes" })
                }
              }

              const diffCmd = ChildProcess.make("git", ["diff", "--cached"], { cwd, shell: false, stdin: "ignore" })
              const diffResult = yield* appProcess.run(diffCmd, {
                combineOutput: true,
                timeout: Duration.seconds(15),
              }).pipe(Effect.catchAll(() => Effect.succeed(undefined)))
              const diff = diffResult?.output?.toString("utf8") ?? ""
              if (hasSecrets(diff)) {
                return yield* new ToolFailure({
                  message:
                    "Potential secret detected in staged changes. Commit blocked. Review staged content and try again.",
                })
              }

              const commitCmd = ChildProcess.make("git", ["commit", "-m", input.message], {
                cwd,
                shell: false,
                stdin: "ignore",
              })
              const result = yield* appProcess.run(commitCmd, {
                combineOutput: true,
                timeout: Duration.seconds(15),
              }).pipe(Effect.catchAll(() => Effect.succeed(undefined)))

              if (!result || result.exitCode !== 0) {
                return yield* new ToolFailure({
                  message: result?.output?.toString("utf8") ?? "Commit failed",
                })
              }

              const stdout = result.output?.toString("utf8") ?? ""
              const hashMatch = stdout.match(/\[[\w-]+ ([a-f0-9]{7,40})\]/)
              const commitHash = hashMatch?.[1] ?? "unknown"
              const filesMatch = stdout.match(/(\d+) file[s]? changed/)
              const filesChanged = filesMatch ? Number.parseInt(filesMatch[1]) : 0

              return { commitHash, message: input.message, filesChanged, stdout }
            }).pipe(
              Effect.mapError(() => new ToolFailure({ message: "Unable to commit changes" })),
            ),
        }),
      })
      .pipe(Effect.orDie)
  }),
)

export const node = makeLocationNode({
  name: "tool/commit",
  layer,
  deps: [ToolRegistry.node, AppProcess.node, PermissionV2.node],
})
