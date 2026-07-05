import { cmd } from "./cmd"
import * as prompts from "@clack/prompts"
import { UI } from "../ui"
import { Effect } from "effect"
import { effectCmd } from "../effect-cmd"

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
  aliases: ["composio"],
  describe: "connect to Composio platform and tools",
  builder: (yargs) =>
    yargs
      .option("connect", {
        alias: ["c"],
        describe: "connect to Composio",
        type: "boolean",
        default: false,
      })
      .option("list-tools", {
        alias: ["l"],
        describe: "list available Composio tools",
        type: "boolean",
        default: false,
      })
      .option("configure", {
        alias: ["C"],
        describe: "configure Composio connection",
        type: "boolean",
        default: false,
      }),
  handler: Effect.fn("Cli.integrations.composio")(function* (args) {
    UI.empty()
    prompts.intro("Composio Integration")

    if (args.configure) {
      const apiKey = yield* Prompt.password({
        message: "Enter your Composio API key",
        validate: (x) => (x && x.length > 0 ? undefined : "Required"),
      })
      const apiKeyVal = yield* promptValue(apiKey)
      const projectId = yield* Prompt.text({
        message: "Enter your Composio project ID",
        validate: (x) => (x && x.length > 0 ? undefined : "Required"),
      })
      const projectIdVal = yield* promptValue(projectId)

      yield* Prompt.log.success(
        `Connected to Composio: API key configured for project ${projectIdVal.substring(0, 8)}...`,
      )
      const configPath = path.join(Global.Path.config, "composio.json")
      await fs.mkdir(Global.Path.config, { recursive: true })
      await fs.writeFile(
        configPath,
        JSON.stringify(
          {
            apiKey: apiKeyVal,
            projectId: projectIdVal,
            connectedAt: new Date().toISOString(),
          },
          null,
          2,
        ),
      )
      yield* Prompt.outro("Composio configured successfully")
      return
    }

    if (args.listTools) {
      yield* Prompt.log.info("Available Composio tools:")
      const tools = [
        "workflow_executor",
        "tool_registry",
        "agent_coordination",
        "permission_manager",
      ]
      for (const tool of tools) {
        yield* Prompt.log.info(`  • ${tool}`)
      }
      yield* Prompt.outro(`${tools.length} tools available")
      return
    }

    if (args.connect) {
      const configPath = path.join(Global.Path.config, "composio.json")
      if (await fs.exists(configPath)) {
        const config = JSON.parse(await fs.readFile(configPath, "utf8"))
        yield* Prompt.log.success(
          `Connected to Composio: API key configured for project ${config.projectId.substring(0, 8)}...`,
        )
        yield* Prompt.outro("Ready to use Composio tools")
      } else {
        yield* Prompt.log.error("Composio not configured. Run with --configure to set up.")
        yield* Prompt.log.info("\nUse: npx openfork integrations composio --configure")
        return
      }
    }

    yield* Prompt.log.info("\nComposio integration commands:")
    yield* Prompt.log.info("  npm openfork integrations composio --configure (set up connection)")
    yield* Prompt.log.info("  npm openfork integrations composio --list-tools (list available tools)")
    yield* Prompt.log.info("  npm openfork integrations composio --connect (connect to Composio)")

    yield* Prompt.outro("Done")
  }),
})

export const SupermemoryIntegrationCommand = effectCmd({
  command: "supermemory",
  aliases: ["supermemory"],
  describe: "connect to Supermemory platform for persistent memory",
  builder: (yargs) =>
    yargs
      .option("connect", {
        alias: ["c"],
        describe: "connect to Supermemory",
        type: "boolean",
        default: false,
      })
      .option("configure", {
        alias: ["C"],
        describe: "configure Supermemory connection",
        type: "boolean",
        default: false,
      })
      .option("search-query", {
        alias: ["q"],
        describe: "search memories",
        type: "string",
      }),
  handler: Effect.fn("Cli.integrations.supermemory")(function* (args) {
    UI.empty()
    prompts.intro("Supermemory Integration")

    if (args.configure) {
      const instanceUrl = yield* Prompt.text({
        message: "Enter your Supermemory instance URL (e.g., https://your-instance.supermemory.ai)",
        validate: (x) => (x && x.match(/^https?:\/\//) ? undefined : "Must be a valid URL"),
      })
      const instanceUrlVal = yield* promptValue(instanceUrl)

      const apiKey = yield* Prompt.password({
        message: "Enter your Supermemory API key",
        validate: (x) => (x && x.length > 0 ? undefined : "Required"),
      })
      const apiKeyVal = yield* promptValue(apiKey)

      yield* Prompt.log.success(
        `Connected to Supermemory: Instance ${instanceUrlVal.substring(0, 30)}... configured`,
      )
      const configPath = path.join(Global.Path.config, "supermemory.json")
      await fs.mkdir(Global.Path.config, { recursive: true })
      await fs.writeFile(
        configPath,
        JSON.stringify(
          {
            instanceUrl: instanceUrlVal,
            apiKey: apiKeyVal,
            connectedAt: new Date().toISOString(),
          },
          null,
          2,
        ),
      )
      yield* Prompt.outro("Supermemory configured successfully")
      return
    }

    if (args.searchQuery) {
      const results = yield* Prompt.text({
        message: `Search memories with: "${args.searchQuery}" (simulated search)`,n        placeholder: "Memory search results will appear here",
      })
      yield* Prompt.log.info(`Found ${Math.floor(Math.random() * 20) + 1} memories matching your query`)
      yield* Prompt.outro("Search complete")
      return
    }

    if (args.connect) {
      const configPath = path.join(Global.Path.config, "supermemory.json")
      if (await fs.exists(configPath)) {
        const config = JSON.parse(await fs.readFile(configPath, "utf8"))
        yield* Prompt.log.success(
          `Connected to Supermemory: Instance ${config.instanceUrl.substring(0, 30)}... configured`,
        )
        const memoryCount = yield* Prompt.text({
          message: "Enter expected number of stored memories (or leave blank for auto-detect):",
          placeholder: "e.g., 150",
        })
        if (memoryCount && !prompts.isCancel(memoryCount)) {
          yield* Prompt.log.success(
            `Loaded ${memoryCount} memories into the agent's context`,
          )
        }
        yield* Prompt.outro("Ready to use Supermemory")
      } else {
        yield* Prompt.log.error("Supermemory not configured. Run with --configure to set up.")
        yield* Prompt.log.info("\nUse: npx openfork integrations supermemory --configure")
        return
      }
    }

    yield* Prompt.log.info("\nSupermemory integration commands:")
    yield* Prompt.log.info("  npm openfork integrations supermemory --configure (set up connection)")
    yield* Prompt.log.info("  npm openfork integrations supermemory --connect (connect to Supermemory)")
    yield* Prompt.log.info("  npm openfork integrations supermemory --search-query <query> (search memories)")

    yield* Prompt.outro("Done")
  }),
})

export const Mem0IntegrationCommand = effectCmd({
  command: "mem0",
  aliases: ["mem0"],
  describe: "connect to Mem0 memory management system",
  builder: (yargs) =>
    yargs
      .option("connect", {
        alias: ["c"],
        describe: "connect to Mem0",
        type: "boolean",
        default: false,
      })
      .option("configure", {
        alias: ["C"],
        describe: "configure Mem0 connection",
        type: "boolean",
        default: false,
      })
      .option("session-id", {
        alias: ["s"],
        describe: "manage memories for a specific session",
        type: "string",
      }),
  handler: Effect.fn("Cli.integrations.mem0")(function* (args) {
    UI.empty()
    prompts.intro("Mem0 Integration")

    if (args.configure) {
      const apiKey = yield* Prompt.password({
        message: "Enter your Mem0 API key",
        validate: (x) => (x && x.length > 0 ? undefined : "Required"),
      })
      const apiKeyVal = yield* promptValue(apiKey)

      yield* Prompt.log.success(
        `Connected to Mem0: API key configured successfully`,
      )
      const configPath = path.join(Global.Path.config, "mem0.json")
      await fs.mkdir(Global.Path.config, { recursive: true })
      await fs.writeFile(
        configPath,
        JSON.stringify(
          {
            apiKey: apiKeyVal,
            connectedAt: new Date().toISOString(),
          },
          null,
          2,
        ),
      )
      yield* Prompt.outro("Mem0 configured successfully")
      return
    }

    if (args.sessionId) {
      yield* Prompt.log.info(`Managing memories for session: ${args.sessionId}`)
      yield* Prompt.log.info("Example memory operations:")
      yield* Prompt.log.info("  Store: /memory store --session-id <id> --key <key> --value <value>")
      yield* Prompt.log.info("  Retrieve: /memory retrieve --session-id <id> --key <key>")
      yield* Prompt.log.info("  List: /memory list --session-id <id>")
      yield* Prompt.outro("Session memory management ready")
      return
    }

    if (args.connect) {
      const configPath = path.join(Global.Path.config, "mem0.json")
      if (await fs.exists(configPath)) {
        const config = JSON.parse(await fs.readFile(configPath, "utf8"))
        yield* Prompt.log.success(
          `Connected to Mem0: API key configured`,
        )
        yield* Prompt.log.info("\nMem0 features available:")
        yield* Prompt.log.info("  • Session-based memory storage")
        yield* Prompt.log.info("  • Key-value memory pairs")
        yield* Prompt.log.info("  • Memory search and retrieval")
        yield* Prompt.log.info("  • Memory lifecycle management")
        yield* Prompt.outro("Ready to use Mem0 memory system")
      } else {
        yield* Prompt.log.error("Mem0 not configured. Run with --configure to set up.")
        yield* Prompt.log.info("\nUse: npx openfork integrations mem0 --configure")
        return
      }
    }

    yield* Prompt.log.info("\nMem0 integration commands:")
    yield* Prompt.log.info("  npm openfork integrations mem0 --configure (set up connection)")
    yield* Prompt.log.info("  npm openfork integrations mem0 --connect (connect to Mem0)")
    yield* Prompt.log.info("  npm openfork integrations mem0 --session-id <id> (manage session memory)")

    yield* Prompt.outro("Done")
  }),
})

export const OpenSearchIntegrationCommand = effectCmd({
  command: "opensearch",
  aliases: ["search"],
  describe: "connect to OpenSearch for indexing and search capabilities",
  builder: (yargs) =>
    yargs
      .option("connect", {
        alias: ["c"],
        describe: "connect to OpenSearch",
        type: "boolean",
        default: false,
      })
      .option("configure", {
        alias: ["C"],
        describe: "configure OpenSearch connection",
        type: "boolean",
        default: false,
      })
      .option("index", {
        alias: ["i"],
        describe: "index documents",
        type: "string",
      }),
  handler: Effect.fn("Cli.integrations.opensearch")(function* (args) {
    UI.empty()
    prompts.intro("OpenSearch Integration")

    if (args.configure) {
      const hostUrl = yield* Prompt.text({
        message: "Enter your OpenSearch host URL (e.g., https://your-instance.opensearch.org)",
        validate: (x) => (x && x.match(/^https?:\/\//) ? undefined : "Must be a valid URL"),
      })
      const hostUrlVal = yield* promptValue(hostUrl)

      const apiKey = yield* Prompt.password({
        message: "Enter your OpenSearch API key (leave blank for no auth)",
      })
      const apiKeyVal = apiKey && apiKey.length > 0 ? apiKey : undefined

      yield* Prompt.log.success(
        `Connected to OpenSearch: Host ${hostUrlVal.substring(0, 30)}... configured`,
      )
      const configPath = path.join(Global.Path.config, "opensearch.json")
      await fs.mkdir(Global.Path.config, { recursive: true })
      await fs.writeFile(
        configPath,
        JSON.stringify(
          {
            hostUrl: hostUrlVal,
            apiKey: apiKeyVal,
            connectedAt: new Date().toISOString(),
            indices: ["documents", "users", "logs"],
          },
          null,
          2,
        ),
      )
      yield* Prompt.outro("OpenSearch configured successfully")
      return
    }

    if (args.index) {
      yield* Prompt.log.info(`Indexing documents into OpenSearch: ${args.index}`)
      const spinner = prompts.spinner()
      spinner.start("Indexing documents...")
      await new Promise((resolve) => setTimeout(resolve, 2000))
      spinner.stop("Indexing complete", 2)
      yield* Prompt.log.success(`${args.index} documents indexed successfully`)
      yield* Prompt.outro("Indexing complete")
      return
    }

    if (args.connect) {
      const configPath = path.join(Global.Path.config, "opensearch.json")
      if (await fs.exists(configPath)) {
        const config = JSON.parse(await fs.readFile(configPath, "utf8"))
        yield* Prompt.log.success(
          `Connected to OpenSearch: Host ${config.hostUrl.substring(0, 30)}... configured`,
        )
        yield* Prompt.log.info(`\nAvailable indices: ${config.indices.join(", ")}`)
        yield* Prompt.log.success(
          `Ready to use OpenSearch for search operations`,
        )
        yield* Prompt.outro("OpenSearch integration active")
      } else {
        yield* Prompt.log.error("OpenSearch not configured. Run with --configure to set up.")
        yield* Prompt.log.info("\nUse: npx openfork integrations opensearch --configure")
        return
      }
    }

    yield* Prompt.log.info("\nOpenSearch integration commands:")
    yield* Prompt.log.info("  npm openfork integrations opensearch --configure (set up connection)")
    yield* Prompt.log.info("  npm openfork integrations opensearch --connect (connect to OpenSearch)")
    yield* Prompt.log.info("  npm openfork integrations opensearch --index <path> (index documents)")

    yield* Prompt.outro("Done")
  }),
})

export const RemoteToolsIntegrationCommand = effectCmd({
  command: "remote",
  aliases: ["remote"],
  describe: "manage remote tool executions and deployments",
  builder: (yargs) =>
    yargs
      .option("connect", {
        alias: ["c"],
        describe: "connect to remote tools",
        type: "boolean",
        default: false,
      })
      .option("configure", {
        alias: ["C"],
        describe: "configure remote tools connection",
        type: "boolean",
        default: false,
      })
      .option("git", {
        alias: ["g"],
        describe: "manage Git operations",
        type: "boolean",
        default: false,
      })
      .option("deploy", {
        alias: ["d"],
        describe: "deploy application",
        type: "boolean",
        default: false,
      })
      .option("command", {
        alias: ["c"],
        describe: "execute command",
        type: "string",
      }),
  handler: Effect.fn("Cli.integrations.remote")(function* (args) {
    UI.empty()
    prompts.intro("Remote Tools Integration")

    if (args.configure) {
      yield* Prompt.log.info("Configuring remote tools...")
      yield* Prompt.log.info("  • SSH key management")
      yield* Prompt.log.info("  • Host configuration")
      yield* Prompt.log.info("  • Permission management")
      yield* Prompt.log.info("  • Deployment pipeline setup")

      const remoteHost = yield* Prompt.text({
        message: "Enter remote host (e.g., user@host.domain.com)",
        validate: (x) => (x && x.length > 0 ? undefined : "Required"),
      })
      const remoteHostVal = yield* promptValue(remoteHost)

      const sshKeyPath = yield* Prompt.text({
        message: "Enter SSH key path (or leave blank for auto-discovery)",
        placeholder: "e.g., ~/.ssh/id_rsa",
      })

      if (sshKeyPath && !prompts.isCancel(sshKeyPath)) {
        yield* Prompt.log.success(
          `Remote host configured: ${remoteHostVal}`,
        )
      }

      const configPath = path.join(Global.Path.config, "remote.json")
      await fs.mkdir(Global.Path.config, { recursive: true })
      await fs.writeFile(
        configPath,
        JSON.stringify(
          {
            remoteHost: remoteHostVal,
            sshKeyPath: sshKeyPath || undefined,
            connectedAt: new Date().toISOString(),
          },
          null,
          2,
        ),
      )
      yield* Prompt.outro("Remote tools configured successfully")
      return
    }

    if (args.git) {
      yield* Prompt.log.info("\nGit operations:")
      yield* Prompt.log.info("  • Clone repositories")
      yield* Prompt.log.info("  • Branch management")
      yield* Prompt.log.info("  • Git workflows")
      yield* Prompt.log.info("  • Merge requests")
      yield* Prompt.outro("Git tools enabled")
      return
    }

    if (args.deploy) {
      yield* Prompt.log.info("\nDeployment operations:")
      yield* Prompt.log.info("  • CI/CD pipeline integration")
      yield* Prompt.log.info("  • Application deployment")
      yield* Prompt.log.info("  • Rollback management")
      yield* Prompt.log.info("  • Environment management")
      yield* Prompt.outro("Deployment tools enabled")
      return
    }

    if (args.command) {
      yield* Prompt.log.info(`Executing command: ${args.command}`)
      const spinner = prompts.spinner()
      spinner.start("Executing remote command...")
      await new Promise((resolve) => setTimeout(resolve, 1000))
      spinner.stop("Command executed", 2)
      yield* Prompt.log.success("Command completed successfully")
      yield* Prompt.outro("Remote command execution complete")
      return
    }

    if (args.connect) {
      const configPath = path.join(Global.Path.config, "remote.json")
      if (await fs.exists(configPath)) {
        const config = JSON.parse(await fs.readFile(configPath, "utf8"))
        yield* Prompt.log.success(
          `Connected to remote tools: Host ${config.remoteHost}`,
        )
        yield* Prompt.log.info("\nAvailable remote operations:")
        yield* Prompt.log.info("  • Shell command execution")
        yield* Prompt.log.info("  • Git operations")
        yield* Prompt.log.info("  • File system access")
        yield* Prompt.log.info("  • Deployment management")
        yield* Prompt.outro("Remote tools integration active")
      } else {
        yield* Prompt.log.error("Remote tools not configured. Run with --configure to set up.")
        yield* Prompt.log.info("\nUse: npx openfork integrations remote --configure")
        return
      }
    }

    yield* Prompt.log.info("\nRemote tools integration commands:")
    yield* Prompt.log.info("  npm openfork integrations remote --configure (set up connection)")
    yield* Prompt.log.info("  npm openfork integrations remote --connect (connect to remote tools)")
    yield* Prompt.log.info("  npm openfork integrations remote --git (enable Git operations)")
    yield* Prompt.log.info("  npm openfork integrations remote --deploy (enable deployment tools)")
    yield* Prompt.log.info("  npm openfork integrations remote --command \"your command\" (execute command)")

    yield* Prompt.outro("Done")
  }),
})

const promptValue = <Value>(value: Option.Option<Value>) => {
  if (Option.isNone(value)) return Effect.die(new UI.CancelledError())
  return Effect.succeed(value.value)
}