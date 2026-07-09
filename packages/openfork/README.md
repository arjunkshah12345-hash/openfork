<picture>
  <source srcset="https://raw.githubusercontent.com/anomalyco/opencode/dev/packages/console/app/src/asset/logo-ornate-dark.svg" media="(prefers-color-scheme: dark)">
  <img src="https://raw.githubusercontent.com/anomalyco/opencode/dev/packages/console/app/src/asset/logo-ornate-light.svg" alt="openfork" width="400">
</picture>

# openfork — The open source AI coding agent

A terminal-native AI coding agent with multi-provider support, a rich TUI, and
extensible tool system. Works with Anthropic, OpenAI, Google, Groq, xAI, and
dozens more providers.

## Quick start

```bash
npm install -g openfork@latest
openfork
```

## Features

- **Multi-provider AI** — 17+ AI providers with unified streaming
- **Terminal TUI** — syntax-highlighted code editing, split-pane layout
- **Dual agent modes** — `build` (full access) and `plan` (read-only analysis)
- **Sub-agents** — delegate complex tasks to parallel AI workers
- **Tools** — read, write, edit, glob, grep, shell, web search, multi-file edit
- **LSP integration** — autocomplete, diagnostics, go-to-definition
- **MCP support** — connect any MCP server as a tool
- **Plugin system** — extend with custom tools and providers
- **Session persistence** — SQLite-backed with replay and history
- **Permission system** — granular control over file, shell, and tool access
- **Web search** — real-time web search and page fetching

## Documentation

Full documentation and command reference at [opencode.ai](https://opencode.ai).

## License

MIT — See [LICENSE](https://github.com/anomalyco/opencode/blob/dev/LICENSE).
