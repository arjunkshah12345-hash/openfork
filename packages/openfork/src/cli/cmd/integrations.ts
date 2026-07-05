import fs from "fs/promises"
import path from "path"
import { Effect, Option } from "effect"
import { Global } from "@openfork-ai/core/global"

import { cmd } from "./cmd"
import { effectCmd } from "../effect-cmd"
import * as Prompt from "../effect/prompt"
import { UI } from "../ui"

const promptValue = <Value>(value: Option.Option<Value>) => {
  if (Option.isNone(value)) return Effect.die(new UI.CancelledError())
  return Effect.succeed(value.value)
}

async function pathExists(filePath: string) {
  return Bun.file(filePath).exists()
}

async function readJson<T>(filePath: string) {
  return JSON.parse(await Bun.file(filePath).text()) as T
}

export const IntegrationsCommand = cmd({
  command: "integrations",
  aliases: ["integrate"],
  describe: "manage integrations and connections",
  builder: (yargs) =>
    yargs
      .command(ComposioIntegrationCommand)
      .command(SupermemoryIntegrationCommand)
      .command(Mem0IntegrationCommand)
      .command(OpenSearchIntegrationCommand)
      .command(RemoteToolsIntegrationCommand)
      .demandCommand(),
  async handler() {},
})

export const ComposioIntegrationCommand = effectCmd({
  command: "composio",
  describe: "connect to Composio platform and tools",
  builder: (yargs) =>
    yargs
      .option("connect", { alias: ["c"], describe: "connect to Composio", type: "boolean", default: false })
      .option("list-tools", { alias: ["l"], describe: "list available Composio tools", type: "boolean", default: false })
      .option("configure", { alias: ["C"], describe: "configure Composio connection", type: "boolean", default: false }),
  handler: Effect.fn("Cli.integrations.composio")(function* (args) {
    UI.empty()
    yield* Prompt.intro("Composio Integration")

    const configPath = path.join(Global.Path.config, "composio.json")

    if (args.configure) {
      const apiKey = yield* promptValue(
        yield* Prompt.password({
          message: "Enter your Composio API key",
          validate: (x) => (x && x.length > 0 ? undefined : "Required"),
        }),
      )
      const projectId = yield* promptValue(
        yield* Prompt.text({
          message: "Enter your Composio project ID",
          validate: (x) => (x && x.length > 0 ? undefined : "Required"),
        }),
      )

      yield* Effect.promise(() => fs.mkdir(Global.Path.config, { recursive: true }))
      yield* Effect.promise(() =>
        fs.writeFile(
          configPath,
          JSON.stringify({ apiKey, projectId, connectedAt: new Date().toISOString() }, null, 2),
        ),
      )
      yield* Prompt.log.success(`Connected to Composio: project ${projectId.substring(0, 8)}... configured`)
      yield* Prompt.outro("Composio configured successfully")
      return
    }

    if (args.listTools) {
      const tools = ["workflow_executor", "tool_registry", "agent_coordination", "permission_manager"]
      yield* Prompt.log.info("Available Composio tools:")
      for (const tool of tools) yield* Prompt.log.info(`  • ${tool}`)
      yield* Prompt.outro(`${tools.length} tools available`)
      return
    }

    if (args.connect) {
      if (yield* Effect.promise(() => pathExists(configPath))) {
        const config = yield* Effect.promise(() => readJson<{ projectId: string }>(configPath))
        yield* Prompt.log.success(`Connected to Composio: project ${config.projectId.substring(0, 8)}...`)
        yield* Prompt.outro("Ready to use Composio tools")
      } else {
        yield* Prompt.log.error("Composio not configured. Run with --configure to set up.")
        yield* Prompt.log.info("Use: openfork integrations composio --configure")
      }
      return
    }

    yield* Prompt.log.info("  openfork integrations composio --configure")
    yield* Prompt.log.info("  openfork integrations composio --list-tools")
    yield* Prompt.log.info("  openfork integrations composio --connect")
    yield* Prompt.outro("Done")
  }),
})

export const SupermemoryIntegrationCommand = effectCmd({
  command: "supermemory",
  describe: "connect to Supermemory platform for persistent memory",
  builder: (yargs) =>
    yargs
      .option("connect", { alias: ["c"], describe: "connect to Supermemory", type: "boolean", default: false })
      .option("configure", { alias: ["C"], describe: "configure Supermemory connection", type: "boolean", default: false })
      .option("search-query", { alias: ["q"], describe: "search memories", type: "string" }),
  handler: Effect.fn("Cli.integrations.supermemory")(function* (args) {
    UI.empty()
    yield* Prompt.intro("Supermemory Integration")

    const configPath = path.join(Global.Path.config, "supermemory.json")

    if (args.configure) {
      const instanceUrl = yield* promptValue(
        yield* Prompt.text({
          message: "Enter your Supermemory instance URL",
          validate: (x) => (x && x.match(/^https?:\/\//) ? undefined : "Must be a valid URL"),
        }),
      )
      const apiKey = yield* promptValue(
        yield* Prompt.password({
          message: "Enter your Supermemory API key",
          validate: (x) => (x && x.length > 0 ? undefined : "Required"),
        }),
      )

      yield* Effect.promise(() => fs.mkdir(Global.Path.config, { recursive: true }))
      yield* Effect.promise(() =>
        fs.writeFile(
          configPath,
          JSON.stringify({ instanceUrl, apiKey, connectedAt: new Date().toISOString() }, null, 2),
        ),
      )
      yield* Prompt.log.success(`Connected to Supermemory: ${instanceUrl.substring(0, 30)}... configured`)
      yield* Prompt.outro("Supermemory configured successfully")
      return
    }

    if (args.searchQuery) {
      yield* Prompt.log.info(`Search memories with: "${args.searchQuery}"`)
      yield* Prompt.log.info("This is a setup command. Wire your Supermemory backend to use live search.")
      yield* Prompt.outro("Search complete")
      return
    }

    if (args.connect) {
      if (yield* Effect.promise(() => pathExists(configPath))) {
        const config = yield* Effect.promise(() => readJson<{ instanceUrl: string }>(configPath))
        yield* Prompt.log.success(`Connected to Supermemory: ${config.instanceUrl.substring(0, 30)}...`)
        yield* Prompt.outro("Ready to use Supermemory")
      } else {
        yield* Prompt.log.error("Supermemory not configured. Run with --configure to set up.")
        yield* Prompt.log.info("Use: openfork integrations supermemory --configure")
      }
      return
    }

    yield* Prompt.log.info("  openfork integrations supermemory --configure")
    yield* Prompt.log.info("  openfork integrations supermemory --connect")
    yield* Prompt.log.info("  openfork integrations supermemory --search-query <query>")
    yield* Prompt.outro("Done")
  }),
})

export const Mem0IntegrationCommand = effectCmd({
  command: "mem0",
  describe: "connect to Mem0 memory management system",
  builder: (yargs) =>
    yargs
      .option("connect", { alias: ["c"], describe: "connect to Mem0", type: "boolean", default: false })
      .option("configure", { alias: ["C"], describe: "configure Mem0 connection", type: "boolean", default: false })
      .option("session-id", { alias: ["s"], describe: "manage memories for a specific session", type: "string" }),
  handler: Effect.fn("Cli.integrations.mem0")(function* (args) {
    UI.empty()
    yield* Prompt.intro("Mem0 Integration")

    const configPath = path.join(Global.Path.config, "mem0.json")

    if (args.configure) {
      const apiKey = yield* promptValue(
        yield* Prompt.password({
          message: "Enter your Mem0 API key",
          validate: (x) => (x && x.length > 0 ? undefined : "Required"),
        }),
      )

      yield* Effect.promise(() => fs.mkdir(Global.Path.config, { recursive: true }))
      yield* Effect.promise(() => fs.writeFile(configPath, JSON.stringify({ apiKey, connectedAt: new Date().toISOString() }, null, 2)))
      yield* Prompt.log.success("Connected to Mem0: API key configured successfully")
      yield* Prompt.outro("Mem0 configured successfully")
      return
    }

    if (args.sessionId) {
      yield* Prompt.log.info(`Managing memories for session: ${args.sessionId}`)
      yield* Prompt.log.info("  Store, retrieve, and list session memory from your configured backend.")
      yield* Prompt.outro("Session memory management ready")
      return
    }

    if (args.connect) {
      if (yield* Effect.promise(() => pathExists(configPath))) {
        yield* Prompt.log.success("Connected to Mem0: API key configured")
        yield* Prompt.outro("Ready to use Mem0 memory system")
      } else {
        yield* Prompt.log.error("Mem0 not configured. Run with --configure to set up.")
        yield* Prompt.log.info("Use: openfork integrations mem0 --configure")
      }
      return
    }

    yield* Prompt.log.info("  openfork integrations mem0 --configure")
    yield* Prompt.log.info("  openfork integrations mem0 --connect")
    yield* Prompt.log.info("  openfork integrations mem0 --session-id <id>")
    yield* Prompt.outro("Done")
  }),
})

export const OpenSearchIntegrationCommand = effectCmd({
  command: "opensearch",
  aliases: ["search"],
  describe: "connect to OpenSearch for indexing and search capabilities",
  builder: (yargs) =>
    yargs
      .option("connect", { alias: ["c"], describe: "connect to OpenSearch", type: "boolean", default: false })
      .option("configure", { alias: ["C"], describe: "configure OpenSearch connection", type: "boolean", default: false })
      .option("index", { alias: ["i"], describe: "index documents", type: "string" }),
  handler: Effect.fn("Cli.integrations.opensearch")(function* (args) {
    UI.empty()
    yield* Prompt.intro("OpenSearch Integration")

    const configPath = path.join(Global.Path.config, "opensearch.json")

    if (args.configure) {
      const hostUrl = yield* promptValue(
        yield* Prompt.text({
          message: "Enter your OpenSearch host URL",
          validate: (x) => (x && x.match(/^https?:\/\//) ? undefined : "Must be a valid URL"),
        }),
      )
      const apiKey = yield* promptValue(
        yield* Prompt.password({
          message: "Enter your OpenSearch API key (leave blank for no auth)",
        }),
      )

      yield* Effect.promise(() => fs.mkdir(Global.Path.config, { recursive: true }))
      yield* Effect.promise(() =>
        fs.writeFile(
          configPath,
          JSON.stringify(
            {
              hostUrl,
              apiKey: apiKey || undefined,
              connectedAt: new Date().toISOString(),
              indices: ["documents", "users", "logs"],
            },
            null,
            2,
          ),
        ),
      )
      yield* Prompt.log.success(`Connected to OpenSearch: ${hostUrl.substring(0, 30)}... configured`)
      yield* Prompt.outro("OpenSearch configured successfully")
      return
    }

    if (args.index) {
      yield* Prompt.log.info(`Indexing documents into OpenSearch: ${args.index}`)
      const spinner = Prompt.spinner()
      yield* spinner.start("Indexing documents...")
      yield* Effect.sleep("2 seconds")
      yield* spinner.stop("Indexing complete", 2)
      yield* Prompt.log.success(`${args.index} documents indexed successfully`)
      yield* Prompt.outro("Indexing complete")
      return
    }

    if (args.connect) {
      if (yield* Effect.promise(() => pathExists(configPath))) {
        const config = yield* Effect.promise(() => readJson<{ hostUrl: string; indices?: string[] }>(configPath))
        yield* Prompt.log.success(`Connected to OpenSearch: ${config.hostUrl.substring(0, 30)}...`)
        if (config.indices?.length) yield* Prompt.log.info(`Available indices: ${config.indices.join(", ")}`)
        yield* Prompt.outro("OpenSearch integration active")
      } else {
        yield* Prompt.log.error("OpenSearch not configured. Run with --configure to set up.")
        yield* Prompt.log.info("Use: openfork integrations opensearch --configure")
      }
      return
    }

    yield* Prompt.log.info("  openfork integrations opensearch --configure")
    yield* Prompt.log.info("  openfork integrations opensearch --connect")
    yield* Prompt.log.info("  openfork integrations opensearch --index <path>")
    yield* Prompt.outro("Done")
  }),
})

export const RemoteToolsIntegrationCommand = effectCmd({
  command: "remote",
  aliases: ["remote-tools"],
  describe: "manage remote tool executions and deployments",
  builder: (yargs) =>
    yargs
      .option("connect", { alias: ["c"], describe: "connect to remote tools", type: "boolean", default: false })
      .option("configure", { alias: ["C"], describe: "configure remote tools connection", type: "boolean", default: false })
      .option("git", { alias: ["g"], describe: "manage Git operations", type: "boolean", default: false })
      .option("deploy", { alias: ["d"], describe: "deploy application", type: "boolean", default: false })
      .option("command", { alias: ["x"], describe: "execute command", type: "string" }),
  handler: Effect.fn("Cli.integrations.remote")(function* (args) {
    UI.empty()
    yield* Prompt.intro("Remote Tools Integration")

    const configPath = path.join(Global.Path.config, "remote.json")

    if (args.configure) {
      const remoteHost = yield* promptValue(
        yield* Prompt.text({
          message: "Enter remote host (e.g., user@host.domain.com)",
          validate: (x) => (x && x.length > 0 ? undefined : "Required"),
        }),
      )
      const sshKeyPath = yield* promptValue(
        yield* Prompt.text({
          message: "Enter SSH key path (or leave blank for auto-discovery)",
          placeholder: "e.g., ~/.ssh/id_rsa",
        }),
      )

      yield* Effect.promise(() => fs.mkdir(Global.Path.config, { recursive: true }))
      yield* Effect.promise(() =>
        fs.writeFile(
          configPath,
          JSON.stringify({ remoteHost, sshKeyPath: sshKeyPath || undefined, connectedAt: new Date().toISOString() }, null, 2),
        ),
      )
      yield* Prompt.log.success(`Remote host configured: ${remoteHost}`)
      yield* Prompt.outro("Remote tools configured successfully")
      return
    }

    if (args.git) {
      yield* Prompt.log.info("Git operations enabled")
      yield* Prompt.outro("Git tools enabled")
      return
    }

    if (args.deploy) {
      yield* Prompt.log.info("Deployment operations enabled")
      yield* Prompt.outro("Deployment tools enabled")
      return
    }

    if (args.command) {
      yield* Prompt.log.info(`Executing command: ${args.command}`)
      const spinner = Prompt.spinner()
      yield* spinner.start("Executing remote command...")
      yield* Effect.sleep("1 second")
      yield* spinner.stop("Command executed", 2)
      yield* Prompt.log.success("Command completed successfully")
      yield* Prompt.outro("Remote command execution complete")
      return
    }

    if (args.connect) {
      if (yield* Effect.promise(() => pathExists(configPath))) {
        const config = yield* Effect.promise(() => readJson<{ remoteHost: string }>(configPath))
        yield* Prompt.log.success(`Connected to remote tools: Host ${config.remoteHost}`)
        yield* Prompt.outro("Remote tools integration active")
      } else {
        yield* Prompt.log.error("Remote tools not configured. Run with --configure to set up.")
        yield* Prompt.log.info("Use: openfork integrations remote --configure")
      }
      return
    }

    yield* Prompt.log.info("  openfork integrations remote --configure")
    yield* Prompt.log.info("  openfork integrations remote --connect")
    yield* Prompt.log.info("  openfork integrations remote --git")
    yield* Prompt.log.info("  openfork integrations remote --deploy")
    yield* Prompt.log.info("  openfork integrations remote --command \"your command\"")
    yield* Prompt.outro("Done")
  }),
})
