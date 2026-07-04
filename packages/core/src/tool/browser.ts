export * as BrowserTool from "./browser"

import { ToolFailure } from "@opencode-ai/llm"
import { Effect, Layer, Schema } from "effect"
import { makeLocationNode } from "../effect/app-node"
import { PermissionV2 } from "../permission"
import { ToolRegistry } from "./registry"
import { Tool } from "./tool"
import { Tools } from "./tools"

const Output = Schema.Struct({
  success: Schema.Boolean,
  data: Schema.String.pipe(Schema.optional),
  error: Schema.String.pipe(Schema.optional),
})

const UrlInput = Schema.Struct({
  url: Schema.String.annotate({ description: "URL to load" }),
})

const HtmlInput = Schema.Struct({
  url: Schema.String.annotate({ description: "URL to fetch" }),
  maxChars: Schema.Number.pipe(Schema.optional).annotate({ description: "Maximum characters to return. Defaults to 12000." }),
})

const UnsupportedInput = Schema.Struct({
  selector: Schema.String.pipe(Schema.optional),
  text: Schema.String.pipe(Schema.optional),
  script: Schema.String.pipe(Schema.optional),
})

const assertPermission = (permission: PermissionV2.Interface, context: Tool.Context, resource: string) =>
  permission.assert({
    action: "browser",
    resources: [resource],
    save: ["*"],
    sessionID: context.sessionID,
    agent: context.agent,
    source: { type: "tool", messageID: context.assistantMessageID, callID: context.toolCallID },
  }).pipe(Effect.mapError(() => new ToolFailure({ message: `Browser access denied for ${resource}` })))

const layer = Layer.effectDiscard(
  Effect.gen(function* () {
    const tools = yield* Tools.Service
    const permission = yield* PermissionV2.Service

    const unsupported = (name: string) =>
      Tool.make({
        description: `${name} placeholder for browser sessions. Use browser_html for dependency-free page inspection.`,
        input: UnsupportedInput,
        output: Output,
        execute: () => Effect.succeed({ success: false, error: `${name} requires an interactive browser runtime` }),
      })

    yield* tools
      .register({
        browser_navigate: Tool.make({
          description: "Validate that a URL is reachable using fetch.",
          input: UrlInput,
          output: Output,
          execute: (input, context) =>
            Effect.gen(function* () {
              yield* assertPermission(permission, context, input.url)
              const response = yield* Effect.tryPromise({
                try: () => fetch(input.url, { method: "HEAD" }),
                catch: (cause) => new ToolFailure({ message: cause instanceof Error ? cause.message : "Fetch failed" }),
              })
              return { success: response.ok, data: `${response.status} ${response.statusText}` }
            }),
        }),
        browser_html: Tool.make({
          description: "Fetch page HTML and return a bounded text snapshot.",
          input: HtmlInput,
          output: Output,
          execute: (input, context) =>
            Effect.gen(function* () {
              yield* assertPermission(permission, context, input.url)
              const response = yield* Effect.tryPromise({
                try: () => fetch(input.url),
                catch: (cause) => new ToolFailure({ message: cause instanceof Error ? cause.message : "Fetch failed" }),
              })
              const html = yield* Effect.tryPromise({
                try: () => response.text(),
                catch: (cause) => new ToolFailure({ message: cause instanceof Error ? cause.message : "Unable to read response" }),
              })
              return { success: response.ok, data: html.slice(0, input.maxChars ?? 12000) }
            }),
        }),
        browser_click: unsupported("browser_click"),
        browser_type: unsupported("browser_type"),
        browser_screenshot: unsupported("browser_screenshot"),
        browser_evaluate: unsupported("browser_evaluate"),
        browser_console: unsupported("browser_console"),
        browser_close: unsupported("browser_close"),
      })
      .pipe(Effect.orDie)
  }),
)

export const node = makeLocationNode({
  name: "tool/browser",
  layer,
  deps: [ToolRegistry.node, PermissionV2.node],
})
