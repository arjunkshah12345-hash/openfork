export * as ComposioTool from "./composio"

import { ToolFailure } from "@opencode-ai/llm"
import { Effect, Layer, Schema } from "effect"
import { makeLocationNode } from "../effect/app-node"
import { PermissionV2 } from "../permission"
import { ToolRegistry } from "./registry"
import { Tool } from "./tool"
import { Tools } from "./tools"

export const name = "composio"

const DefaultOutput = Schema.Struct({
  success: Schema.Boolean,
  data: Schema.optional(Schema.String),
  error: Schema.optional(Schema.String),
})

const runComposio = Effect.fn("Composio.run")(function* (args: string[]) {
  const { execa } = yield* Effect.promise(() => import("execa").catch(() => ({ execa: undefined })))
  if (!execa) {
    const cp = yield* Effect.promise(() => import("child_process"))
    const result = yield* Effect.promise(
      () =>
        new Promise<{ stdout: string; stderr: string; exitCode: number }>((resolve) => {
          const proc = cp.exec(`composio ${args.join(" ")}`, { maxBuffer: 1024 * 1024 }, (err, stdout, stderr) => {
            resolve({ stdout, stderr, exitCode: err ? 1 : 0 })
          })
        }),
    )
    return result
  }
  const result = yield* Effect.promise(() => execa("composio", args, { maxBuffer: 1024 * 1024 }))
  return { stdout: result.stdout, stderr: result.stderr, exitCode: result.exitCode }
})

const statusInput = Schema.Struct({})

const listToolkitsInput = Schema.Struct({})

const searchToolsInput = Schema.Struct({
  toolkit: Schema.String.annotate({ description: "Toolkit name to search tools within" }),
})

const getToolSchemaInput = Schema.Struct({
  slug: Schema.String.annotate({ description: "Tool slug to get input parameter schema for" }),
})

const executeInput = Schema.Struct({
  slug: Schema.String.annotate({ description: "Tool slug to execute" }),
  args: Schema.Unknown.annotate({ description: "JSON arguments for the tool" }),
})

const connectInput = Schema.Struct({
  toolkit: Schema.String.annotate({ description: "Toolkit name to initiate OAuth connection for" }),
})

const disconnectInput = Schema.Struct({
  id: Schema.String.annotate({ description: "Connected account ID to disconnect" }),
})

const listConnectionsInput = Schema.Struct({})

const layer = Layer.effectDiscard(
  Effect.gen(function* () {
    const tools = yield* Tools.Service
    const permission = yield* PermissionV2.Service

    const composioAction = (name: string, description: string, inputSchema: any) =>
      Tool.make({
        description,
        input: inputSchema,
        output: DefaultOutput,
        execute: (input: any, context: any) =>
          Effect.gen(function* () {
            const source = {
              type: "tool" as const,
              messageID: context.assistantMessageID,
              callID: context.toolCallID,
            }
            yield* permission.assert({
              action: "composio",
              resources: [name],
              save: ["*"],
              sessionID: context.sessionID,
              agent: context.agent,
              source,
            })

            const args: string[] = []
            if (name === "status") args.push("status")
            else if (name === "list-toolkits") args.push("toolkits", "list")
            else if (name === "search-tools") args.push("search", "tools", input.toolkit)
            else if (name === "get-tool-schema") args.push("tool", "get-schema", input.slug)
            else if (name === "execute") args.push("tool", "execute", input.slug, JSON.stringify(input.args))
            else if (name === "connect") args.push("link", input.toolkit)
            else if (name === "disconnect") args.push("disconnect", input.id)
            else if (name === "list-connections") args.push("connections", "list")

            const result = yield* runComposio(args)
            if (result.exitCode !== 0) return { success: false, error: result.stderr || "Composio command failed" }
            return { success: true, data: result.stdout }
          }).pipe(
            Effect.mapError(() => new ToolFailure({ message: `Composio ${name} failed` })),
          ),
      })

    yield* tools
      .register({
        composio_status: composioAction("status", "Check Composio integration status (installed, configured, connections)", statusInput),
        composio_list_toolkits: composioAction("list-toolkits", "List available toolkit integrations with connection status", listToolkitsInput),
        composio_search_tools: composioAction("search-tools", "Search tools within connected toolkit", searchToolsInput),
        composio_get_tool_schema: composioAction("get-tool-schema", "Get input parameter schema for tool slug", getToolSchemaInput),
        composio_execute: composioAction("execute", "Execute tool by slug with JSON args", executeInput),
        composio_connect: composioAction("connect", "Initiate OAuth connection flow for toolkit", connectInput),
        composio_disconnect: composioAction("disconnect", "Disconnect connected account by ID", disconnectInput),
        composio_list_connections: composioAction("list-connections", "List all connected accounts with status", listConnectionsInput),
      })
      .pipe(Effect.orDie)
  }),
)

export const node = makeLocationNode({
  name: "tool/composio",
  layer,
  deps: [ToolRegistry.node, PermissionV2.node],
})
