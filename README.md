<div align="center">
  <picture>
    <source srcset="packages/console/app/src/asset/logo-ornate-dark.svg" media="(prefers-color-scheme: dark)">
    <source srcset="packages/console/app/src/asset/logo-ornate-light.svg" media="(prefers-color-scheme: light)">
    <img src="packages/console/app/src/asset/logo-ornate-light.svg" alt="openfork" width="400">
  </picture>

  <p><strong>The open source AI coding agent.</strong></p>
  <p>A community-driven fork with enhanced features, expanded provider support, and active development.</p>

  <p>
    <a href="https://www.npmjs.com/package/openfork"><img alt="npm" src="https://img.shields.io/npm/v/openfork?style=flat-square&logo=npm" /></a>
    <a href="https://www.npmjs.com/package/openfork"><img alt="npm downloads" src="https://img.shields.io/npm/dm/openfork?style=flat-square" /></a>
    <img alt="license" src="https://img.shields.io/github/license/anomalyco/openfork?style=flat-square" />
    <img alt="bun" src="https://img.shields.io/badge/bun-1.3%2B-blue?style=flat-square&logo=bun" />
    <a href="https://gitlab.com/arjunkshah/openfork"><img alt="gitlab" src="https://img.shields.io/badge/repo-gitlab-blue?style=flat-square&logo=gitlab" /></a>
  </p>

  <br>
</div>

---

## What is openfork?

**openfork** is an AI-powered coding agent that runs in your terminal — think of it as a collaborative pair programmer that can understand your codebase, write code, run commands, and manage complex development tasks.

Built on a powerful foundation with additional features, expanded provider support, and an active development pace, openfork brings the best of AI-assisted coding to your workflow.

**Key capabilities:**
- **Multi-provider AI** — works with Anthropic, OpenAI, Google, Groq, xAI, and dozens more
- **Terminal-native** — full TUI with syntax highlighting, code editing, and shell access
- **Dual agents** — **build** (full access) and **plan** (read-only analysis) modes
- **Extensible** — plugin system, MCP support, and custom tooling
- **Project-aware** — understands your project structure, conventions, and dependencies
- **Permission system** — granular control over file, shell, and tool access
- **LSP enabled** — automatically loads the right LSPs for the LLM
- **Share links** — share any session for reference or debugging

---

## Installation

```bash
# Fastest — install globally via npm
npm install -g openfork@latest
```

### Verify installation

```bash
openfork --help
openfork
```

---

## Quick Start

```bash
# Open the terminal UI in the current directory
openfork

# Start in a specific project
openfork /path/to/your/project

# Start the headless API server
openfork serve

# Open the web interface
openfork web

# Attach to an existing session
openfork attach
```

openfork starts in **build** mode (full access). Press `Tab` to switch to **plan** mode (read-only). Use `@general` to invoke the general sub-agent for complex multi-step tasks.

---

## Features

### Dual Agent System

| Mode | Access | Use Case |
|------|--------|----------|
| **build** | Full read/write + shell | Development, coding, debugging |
| **plan** | Read-only | Code review, analysis, planning |

Switch between modes with the `Tab` key at any time.

### Terminal UI (TUI)

- Full-screen terminal interface built with SolidJS
- Syntax-highlighted code editing
- Split-pane layout for side-by-side code and terminal
- Command palette with fuzzy search
- Session history and replay
- Multiple tabs for concurrent conversations

### Provider Ecosystem

openfork supports every major AI provider out of the box:

| Provider | Models |
|----------|--------|
| **Anthropic** | Claude 3.5 Sonnet, Claude 3 Opus, Claude 3 Haiku |
| **OpenAI** | GPT-4o, GPT-4, o1, o3, GPT-4.1 |
| **Google** | Gemini 1.5 Pro, Gemini 2.0 Flash |
| **xAI** | Grok-2, Grok-3 |
| **Groq** | Llama 3, Mixtral, Gemma |
| **Mistral** | Mistral Large, Mistral Small |
| **Together AI** | 200+ open-source models |
| **AWS Bedrock** | Claude, Llama, Mistral via AWS |
| **Azure** | OpenAI models via Azure |
| **Google Vertex AI** | Claude, Gemini via GCP |
| **OpenRouter** | Unified access to 100+ models |
| **Cerebras** | High-speed inference |
| **DeepInfra** | Serverless GPU inference |
| **Perplexity** | Online LLM search |
| **Cohere** | Command R+ |
| **Custom** | Any OpenAI-compatible endpoint |

Configure providers in `~/.config/openfork/openfork.jsonc`.

### Powerful Tooling

- **File operations** — read, write, edit, patch files with precision
- **Shell access** — run commands with permission gating
- **Web search** — fetch documentation, APIs, and references
- **Code search** — grep, glob, and ripgrep across your project
- **LSP integration** — go-to-definition, references, diagnostics
- **Git awareness** — understands your commit history and diffs
- **Task management** — track progress across multi-step operations
- **MCP support** — Model Context Protocol for external tools

### Privacy & Security

- **No code storage** — your code never leaves your machine without explicit permission
- **Granular permissions** — approve or deny file/shell operations
- **Air-gapped ready** — works in privacy-sensitive environments
- **Open source** — fully auditable, MIT licensed

### Desktop App

- Native macOS, Windows, and Linux apps (Electron)
- Standalone window with integrated terminal
- Auto-updates
- System tray integration

---

## Configuration

openfork is configured via `~/.config/openfork/openfork.jsonc`:

```jsonc
{
  "providers": {
    "anthropic": {
      "apiKey": "sk-ant-...",
      "model": "claude-sonnet-4-20250514"
    },
    "openai": {
      "apiKey": "sk-...",
      "model": "gpt-4o"
    }
  },
  "session": {
    "maxTurns": 100,
    "timeout": 300
  },
  "permissions": {
    "shell": "ask",
    "files": "ask"
  }
}
```

---

## Extensibility

### Plugin System

openfork supports plugins via `@openfork-ai/plugin`:

```typescript
import { define } from "@openfork-ai/plugin/v2/effect/plugin"

export default define({
  name: "my-plugin",
  setup() {
    // Register tools, providers, or agents
  }
})
```

### MCP Support

Connect to the Model Context Protocol ecosystem for external tools:
- Database queries
- API integrations
- Custom toolchains

### Custom Agents

Define specialized agents for your workflow with custom system prompts and tool access patterns.

### SDK

Integrate openfork into your own applications via `@openfork-ai/sdk`:

```typescript
import { createOpenfork } from "@openfork-ai/sdk"

const openfork = await createOpenfork()
const session = await openfork.client.session.create()
```

---

## Development

```bash
# Requirements: Bun 1.3+
bun install

# Start the dev server
bun dev

# Run against a different directory
bun dev /path/to/project

# TypeScript typecheck
bun turbo typecheck

# Run tests
cd packages/openfork && bun test

# Build for production
cd packages/openfork && bun run build
```

### Project Structure

```
openfork/
├── packages/
│   ├── openfork/         # Core business logic & server
│   ├── app/              # Shared web UI components (SolidJS)
│   ├── tui/              # Terminal UI (SolidJS + opentui)
│   ├── desktop/          # Electron desktop app
│   ├── core/             # Shared core infrastructure
│   ├── cli/              # CLI packaging & distribution
│   ├── sdk/              # Client SDK
│   ├── plugin/           # Plugin system
│   ├── protocol/         # API protocol definitions
│   ├── schema/           # Shared Schema library
│   ├── client/           # HTTP client (generated)
│   ├── server/           # Server infrastructure
│   ├── http-recorder/    # HTTP recording & replay
│   ├── console/          # Web console / admin
│   ├── slack/            # Slack integration
│   ├── web/              # Landing page & docs
│   └── codemode/         # AI coding mode tools
└── videos/               # Launch video & promos
```

---

## Resources

- **Repository:** [gitlab.com/arjunkshah/openfork](https://gitlab.com/arjunkshah/openfork)
- **npm:** [npmjs.com/package/openfork](https://www.npmjs.com/package/openfork)

---

## License

MIT — see [LICENSE](./LICENSE).

---

<div align="center">
  <sub>Built with the community</sub>
</div>
