export * as BrowserTool from "./browser"

import { ToolFailure } from "@opencode-ai/llm"
import { Context, Effect, Layer, Schema, Ref } from "effect"
import { makeLocationNode } from "../effect/app-node"
import { PermissionV2 } from "../permission"
import { ToolRegistry } from "./registry"
import { Tool } from "./tool"
import { Tools } from "./tools"

export const name = "browser"

interface BrowserInstance {
  readonly page: any
  readonly consoleLogs: string[]
  readonly close: () => Promise<void>
}

let browserModule: any = undefined

const getBrowserModule = () =>
  Effect.gen(function* () {
    if (browserModule) return browserModule
    try {
      browserModule = yield* Effect.promise(() => import("puppeteer"))
      return browserModule
    } catch {
      return yield* new ToolFailure({ message: "Browser automation requires puppeteer to be installed" })
    }
  })

const instances = yieldOrDie(Ref.make<Map<string, BrowserInstance>>(new Map()))

// Helper needed because Effect.gen doesn't work at module level
function yieldOrDie<R>(ref: Ref.Ref<Map<string, BrowserInstance>>): Effect.Effect<Ref.Ref<Map<string, BrowserInstance>>> {
  return Effect.succeed(ref)
}

export const navigateInput = Schema.Struct({
  url: Schema.String.annotate({ description: "URL to navigate to" }),
  waitUntil: Schema.String.pipe(Schema.optional).annotate({
    description: "Navigation wait condition: load, domcontentloaded, networkidle0, networkidle2",
  }),
})

export const clickInput = Schema.Struct({
  selector: Schema.String.annotate({ description: "CSS selector to click" }),
})

export const typeInput = Schema.Struct({
  selector: Schema.String.annotate({ description: "CSS selector for the input element" }),
  text: Schema.String.annotate({ description: "Text to type" }),
  pressEnter: Schema.Boolean.pipe(Schema.optional).annotate({ description: "Press Enter after typing" }),
})

export const screenshotInput = Schema.Struct({
  selector: Schema.String.pipe(Schema.optional).annotate({ description: "CSS selector or 'viewport' or 'fullpage'" }),
  fullPage: Schema.Boolean.pipe(Schema.optional).annotate({ description: "Take full page screenshot" }),
})

export const evaluateInput = Schema.Struct({
  script: Schema.String.annotate({ description: "JavaScript code to execute in the page context" }),
})

export const htmlInput = Schema.Struct({
  selector: Schema.String.pipe(Schema.optional).annotate({
    description: "CSS selector. Returns full page HTML if not specified.",
  }),
  maxChars: Schema.Number.pipe(Schema.optional).annotate({ description: "Maximum characters to return. Default 8000." }),
})

export const consoleInput = Schema.Struct({})

export const closeInput = Schema.Struct({})

export const BrowserOutput = Schema.Struct({
  success: Schema.Boolean,
  data: Schema.optional(Schema.String),
  error: Schema.optional(Schema.String),
})

let browserRef: Ref.Ref<Map<string, BrowserInstance>> | undefined = undefined

const getRef = Effect.fn("Browser.getRef")(function* () {
  if (!browserRef) browserRef = yield* Ref.make<Map<string, BrowserInstance>>(new Map())
  return browserRef
})

const withBrowser = Effect.fn("Browser.withBrowser")(function* <A>(instanceId: string, fn: (b: BrowserInstance) => Promise<A>) {
  const ref = yield* getRef
  const instances = yield* Ref.get(ref)
  const instance = instances.get(instanceId)
  if (!instance) return yield* new ToolFailure({ message: `No browser instance found. Call browser_navigate first.` })
  return yield* Effect.promise(() => fn(instance))
})

const navigate = Effect.fn("Browser.navigate")(function* (input: typeof navigateInput.Type, context: any) {
  const source = {
    type: "tool" as const,
    messageID: context.assistantMessageID,
    callID: context.toolCallID,
  }
  const permission = yield* PermissionV2.Service
  yield* permission.assert({
    action: "browser",
    resources: [input.url],
    save: ["*"],
    sessionID: context.sessionID,
    agent: context.agent,
    source,
  })

  const puppeteer = yield* getBrowserModule()
  const instanceId = `${context.sessionID}-${context.toolCallID}`
  const browser = yield* Effect.promise(() => puppeteer.launch({ headless: true }))
  const page = yield* Effect.promise(() => browser.newPage())
  const consoleLogs: string[] = []
  yield* Effect.promise(() =>
    page.on("console", (msg: any) => {
      consoleLogs.push(`${msg.type()}: ${msg.text()}`)
    }),
  )
  const waitUntil = input.waitUntil ?? "load"
  yield* Effect.promise(() => page.goto(input.url, { waitUntil }))
  const ref = yield* getRef
  yield* Ref.update(ref, (m) =>
    new Map(m).set(instanceId, {
      page,
      consoleLogs,
      close: async () => {
        await browser.close().catch(() => {})
      },
    }),
  )
  return { success: true, data: `Navigated to ${input.url}` }
})

const click = Effect.fn("Browser.click")(function* (input: typeof clickInput.Type, context: any) {
  return yield* withBrowser(`${context.sessionID}-${context.toolCallID}`, async (instance) => {
    await instance.page.click(input.selector)
    return { success: true, data: `Clicked ${input.selector}` }
  })
})

const type = Effect.fn("Browser.type")(function* (input: typeof typeInput.Type, context: any) {
  return yield* withBrowser(`${context.sessionID}-${context.toolCallID}`, async (instance) => {
    await instance.page.type(input.selector, input.text)
    if (input.pressEnter) await instance.page.keyboard.press("Enter")
    return { success: true, data: `Typed into ${input.selector}` }
  })
})

const screenshot = Effect.fn("Browser.screenshot")(function* (input: typeof screenshotInput.Type, context: any) {
  return yield* withBrowser(`${context.sessionID}-${context.toolCallID}`, async (instance) => {
    if (input.fullPage || input.selector === "fullpage") {
      const data = await instance.page.screenshot({ fullPage: true, encoding: "base64" })
      return { success: true, data: data as string }
    }
    if (input.selector && input.selector !== "viewport") {
      const el = await instance.page.$(input.selector)
      if (!el) return { success: false, error: `Element not found: ${input.selector}` }
      const data = await el.screenshot({ encoding: "base64" })
      return { success: true, data: data as string }
    }
    const data = await instance.page.screenshot({ encoding: "base64" })
    return { success: true, data: data as string }
  })
})

const evaluate = Effect.fn("Browser.evaluate")(function* (input: typeof evaluateInput.Type, context: any) {
  return yield* withBrowser(`${context.sessionID}-${context.toolCallID}`, async (instance) => {
    const result = await instance.page.evaluate((script: string) => {
      try {
        return JSON.stringify(eval(script))
      } catch {
        return String(eval(script))
      }
    }, input.script)
    return { success: true, data: result }
  })
})

const html = Effect.fn("Browser.html")(function* (input: typeof htmlInput.Type, context: any) {
  return yield* withBrowser(`${context.sessionID}-${context.toolCallID}`, async (instance) => {
    const maxChars = input.maxChars ?? 8000
    let content: string
    if (input.selector) {
      const el = await instance.page.$(input.selector)
      if (!el) return { success: false, error: `Element not found: ${input.selector}` }
      content = await instance.page.evaluate((el: any) => el.outerHTML, el)
    } else {
      content = await instance.page.content()
    }
    if (content.length > maxChars) content = content.slice(0, maxChars) + `\n... (truncated at ${maxChars} chars)`
    return { success: true, data: content }
  })
})

const consoleLog = Effect.fn("Browser.consoleLog")(function* (input: typeof consoleInput.Type, context: any) {
  return yield* withBrowser(`${context.sessionID}-${context.toolCallID}`, async (instance) => {
    return { success: true, data: instance.consoleLogs.join("\n") || "(no console messages)" }
  })
})

const close = Effect.fn("Browser.close")(function* (input: typeof closeInput.Type, context: any) {
  const ref = yield* getRef
  const instanceId = `${context.sessionID}-${context.toolCallID}`
  const prev = yield* Ref.get(ref)
  const instance = prev.get(instanceId)
  if (instance) {
    yield* Effect.promise(() => instance.close())
    yield* Ref.set(ref, new Map([...prev].filter(([k]) => k !== instanceId)))
  }
  return { success: true, data: "Browser closed" }
})

const layer = Layer.effectDiscard(
  Effect.gen(function* () {
    const tools = yield* Tools.Service

    yield* tools
      .register({
        navigate: Tool.make({
          description: "Navigate headless browser to URL with waitUntil options. Requires puppeteer package.",
          input: navigateInput,
          output: BrowserOutput,
          execute: navigate,
        }),
        browser_click: Tool.make({
          description: "Click element by CSS selector.",
          input: clickInput,
          output: BrowserOutput,
          execute: click,
        }),
        browser_type: Tool.make({
          description: "Type text into input element, supports Enter.",
          input: typeInput,
          output: BrowserOutput,
          execute: type,
        }),
        browser_screenshot: Tool.make({
          description: "Capture viewport, element, or full-page screenshot (base64).",
          input: screenshotInput,
          output: BrowserOutput,
          execute: screenshot,
        }),
        browser_evaluate: Tool.make({
          description: "Execute JavaScript in page context, returns serialized result.",
          input: evaluateInput,
          output: BrowserOutput,
          execute: evaluate,
        }),
        browser_html: Tool.make({
          description: "Get full page or element HTML, truncates at maxChars.",
          input: htmlInput,
          output: BrowserOutput,
          execute: html,
        }),
        browser_console: Tool.make({
          description: "Retrieve captured console.log/warn/error messages.",
          input: consoleInput,
          output: BrowserOutput,
          execute: consoleLog,
        }),
        browser_close: Tool.make({
          description: "Close browser instance. Next call starts fresh.",
          input: closeInput,
          output: BrowserOutput,
          execute: close,
        }),
      })
      .pipe(Effect.orDie)
  }),
)

export const node = makeLocationNode({
  name: "tool/browser",
  layer,
  deps: [ToolRegistry.node, PermissionV2.node],
})
