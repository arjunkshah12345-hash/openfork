import { Config } from "effect"

export function truthy(key: string) {
  const value = process.env[key]?.toLowerCase()
  return value === "true" || value === "1"
}

const copy = process.env["OPENFORK_EXPERIMENTAL_DISABLE_COPY_ON_SELECT"]
const fff = process.env["OPENFORK_DISABLE_FFF"]

function enabledByExperimental(key: string) {
  return process.env[key] === undefined ? truthy("OPENFORK_EXPERIMENTAL") : truthy(key)
}

export const Flag = {
  OTEL_EXPORTER_OTLP_ENDPOINT: process.env["OTEL_EXPORTER_OTLP_ENDPOINT"],
  OTEL_EXPORTER_OTLP_HEADERS: process.env["OTEL_EXPORTER_OTLP_HEADERS"],

  OPENFORK_AUTO_HEAP_SNAPSHOT: truthy("OPENFORK_AUTO_HEAP_SNAPSHOT"),
  OPENFORK_GIT_BASH_PATH: process.env["OPENFORK_GIT_BASH_PATH"],
  OPENFORK_CONFIG: process.env["OPENFORK_CONFIG"],
  OPENFORK_CONFIG_CONTENT: process.env["OPENFORK_CONFIG_CONTENT"],
  OPENFORK_DISABLE_AUTOUPDATE: truthy("OPENFORK_DISABLE_AUTOUPDATE"),
  OPENFORK_ALWAYS_NOTIFY_UPDATE: truthy("OPENFORK_ALWAYS_NOTIFY_UPDATE"),
  OPENFORK_DISABLE_PRUNE: truthy("OPENFORK_DISABLE_PRUNE"),
  OPENFORK_DISABLE_TERMINAL_TITLE: truthy("OPENFORK_DISABLE_TERMINAL_TITLE"),
  OPENFORK_SHOW_TTFD: truthy("OPENFORK_SHOW_TTFD"),
  OPENFORK_DISABLE_AUTOCOMPACT: truthy("OPENFORK_DISABLE_AUTOCOMPACT"),
  OPENFORK_DISABLE_MODELS_FETCH: truthy("OPENFORK_DISABLE_MODELS_FETCH"),
  OPENFORK_DISABLE_MOUSE: truthy("OPENFORK_DISABLE_MOUSE"),
  OPENFORK_FAKE_VCS: process.env["OPENFORK_FAKE_VCS"],
  OPENFORK_SERVER_PASSWORD: process.env["OPENFORK_SERVER_PASSWORD"],
  OPENFORK_SERVER_USERNAME: process.env["OPENFORK_SERVER_USERNAME"],
  OPENFORK_DISABLE_FFF: fff === undefined ? process.platform === "win32" : truthy("OPENFORK_DISABLE_FFF"),

  // Experimental
  OPENFORK_EXPERIMENTAL_FILEWATCHER: Config.boolean("OPENFORK_EXPERIMENTAL_FILEWATCHER").pipe(
    Config.withDefault(false),
  ),
  OPENFORK_EXPERIMENTAL_DISABLE_FILEWATCHER: Config.boolean("OPENFORK_EXPERIMENTAL_DISABLE_FILEWATCHER").pipe(
    Config.withDefault(false),
  ),
  OPENFORK_EXPERIMENTAL_DISABLE_COPY_ON_SELECT:
    copy === undefined ? process.platform === "win32" : truthy("OPENFORK_EXPERIMENTAL_DISABLE_COPY_ON_SELECT"),
  OPENFORK_MODELS_URL: process.env["OPENFORK_MODELS_URL"],
  OPENFORK_MODELS_PATH: process.env["OPENFORK_MODELS_PATH"],
  OPENFORK_DB: process.env["OPENFORK_DB"],

  OPENFORK_WORKSPACE_ID: process.env["OPENFORK_WORKSPACE_ID"],
  OPENFORK_EXPERIMENTAL_WORKSPACES: enabledByExperimental("OPENFORK_EXPERIMENTAL_WORKSPACES"),

  // Evaluated at access time (not module load) because tests, the CLI, and
  // external tooling set these env vars at runtime.
  get OPENFORK_DISABLE_PROJECT_CONFIG() {
    return truthy("OPENFORK_DISABLE_PROJECT_CONFIG")
  },
  get OPENFORK_EXPERIMENTAL_REFERENCES() {
    return enabledByExperimental("OPENFORK_EXPERIMENTAL_REFERENCES")
  },
  get OPENFORK_TUI_CONFIG() {
    return process.env["OPENFORK_TUI_CONFIG"]
  },
  get OPENFORK_CONFIG_DIR() {
    return process.env["OPENFORK_CONFIG_DIR"]
  },
  get OPENFORK_PURE() {
    return truthy("OPENFORK_PURE")
  },
  get OPENFORK_PERMISSION() {
    return process.env["OPENFORK_PERMISSION"]
  },
  get OPENFORK_PLUGIN_META_FILE() {
    return process.env["OPENFORK_PLUGIN_META_FILE"]
  },
  get OPENFORK_CLIENT() {
    return process.env["OPENFORK_CLIENT"] ?? "cli"
  },
}
