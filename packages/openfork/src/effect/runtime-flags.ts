import { Config, ConfigProvider, Context, Effect, Layer, Option } from "effect"
import { ConfigService } from "@/effect/config-service"

const bool = (name: string) => Config.boolean(name).pipe(Config.withDefault(false))
const positiveInteger = (name: string) =>
  Config.number(name).pipe(
    Config.map((value) => (Number.isInteger(value) && value > 0 ? value : undefined)),
    Config.orElse(() => Config.succeed(undefined)),
  )
const experimental = bool("OPENFORK_EXPERIMENTAL")
const enabledByExperimental = (name: string) =>
  Config.all({ experimental, enabled: Config.boolean(name).pipe(Config.option) }).pipe(
    Config.map((flags) => Option.getOrElse(flags.enabled, () => flags.experimental)),
  )

export class Service extends ConfigService.Service<Service>()("@openfork/RuntimeFlags", {
  autoShare: bool("OPENFORK_AUTO_SHARE"),
  pure: bool("OPENFORK_PURE"),
  disableDefaultPlugins: bool("OPENFORK_DISABLE_DEFAULT_PLUGINS"),
  disableEmbeddedWebUi: bool("OPENFORK_DISABLE_EMBEDDED_WEB_UI"),
  disableExternalSkills: bool("OPENFORK_DISABLE_EXTERNAL_SKILLS"),
  disableLspDownload: bool("OPENFORK_DISABLE_LSP_DOWNLOAD"),
  disableClaudeCodePrompt: Config.all({
    broad: bool("OPENFORK_DISABLE_CLAUDE_CODE"),
    direct: bool("OPENFORK_DISABLE_CLAUDE_CODE_PROMPT"),
  }).pipe(Config.map((flags) => flags.broad || flags.direct)),
  disableClaudeCodeSkills: Config.all({
    broad: bool("OPENFORK_DISABLE_CLAUDE_CODE"),
    direct: bool("OPENFORK_DISABLE_CLAUDE_CODE_SKILLS"),
  }).pipe(Config.map((flags) => flags.broad || flags.direct)),
  enableExa: Config.all({
    experimental,
    enabled: bool("OPENFORK_ENABLE_EXA"),
    legacy: bool("OPENFORK_EXPERIMENTAL_EXA"),
  }).pipe(Config.map((flags) => flags.experimental || flags.enabled || flags.legacy)),
  enableParallel: Config.all({
    enabled: bool("OPENFORK_ENABLE_PARALLEL"),
    legacy: bool("OPENFORK_EXPERIMENTAL_PARALLEL"),
  }).pipe(Config.map((flags) => flags.enabled || flags.legacy)),
  enableExperimentalModels: bool("OPENFORK_ENABLE_EXPERIMENTAL_MODELS"),
  enableQuestionTool: bool("OPENFORK_ENABLE_QUESTION_TOOL"),
  experimentalReferences: enabledByExperimental("OPENFORK_EXPERIMENTAL_REFERENCES"),
  experimentalBackgroundSubagents: enabledByExperimental("OPENFORK_EXPERIMENTAL_BACKGROUND_SUBAGENTS"),
  experimentalLspTy: bool("OPENFORK_EXPERIMENTAL_LSP_TY"),
  experimentalLspTool: enabledByExperimental("OPENFORK_EXPERIMENTAL_LSP_TOOL"),
  experimentalOxfmt: enabledByExperimental("OPENFORK_EXPERIMENTAL_OXFMT"),
  experimentalPlanMode: Config.boolean("OPENFORK_EXPERIMENTAL_PLAN_MODE").pipe(Config.withDefault(true)),
  experimentalCodeMode: enabledByExperimental("OPENFORK_EXPERIMENTAL_CODE_MODE"),
  experimentalEventSystem: enabledByExperimental("OPENFORK_EXPERIMENTAL_EVENT_SYSTEM"),
  experimentalWorkspaces: enabledByExperimental("OPENFORK_EXPERIMENTAL_WORKSPACES"),
  experimentalIconDiscovery: enabledByExperimental("OPENFORK_EXPERIMENTAL_ICON_DISCOVERY"),
  outputTokenMax: positiveInteger("OPENFORK_EXPERIMENTAL_OUTPUT_TOKEN_MAX"),
  bashDefaultTimeoutMs: positiveInteger("OPENFORK_EXPERIMENTAL_BASH_DEFAULT_TIMEOUT_MS"),
  experimentalNativeLlm: bool("OPENFORK_EXPERIMENTAL_NATIVE_LLM"),
  experimentalWebSockets: bool("OPENFORK_EXPERIMENTAL_WEBSOCKETS"),
  client: Config.string("OPENFORK_CLIENT").pipe(Config.withDefault("cli")),
}) {}

export type Info = Context.Service.Shape<typeof Service>

const emptyConfigLayer = Service.layer.pipe(
  Layer.provide(ConfigProvider.layer(ConfigProvider.fromUnknown({}))),
  Layer.orDie,
)

export const layer = (overrides: Partial<Info> = {}) =>
  Layer.effect(
    Service,
    Effect.gen(function* () {
      const flags = yield* Service
      return Service.of({ ...flags, ...overrides })
    }),
  ).pipe(Layer.provide(emptyConfigLayer))

export const node = LayerNode.make({ service: Service, layer: Service.layer.pipe(Layer.orDie), deps: [] })

export * as RuntimeFlags from "./runtime-flags"
import { LayerNode } from "@openfork-ai/core/effect/layer-node"
