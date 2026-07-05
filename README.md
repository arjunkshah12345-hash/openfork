<div align="center">
  <picture>
    <source srcset="packages/console/app/src/asset/logo-ornate-dark.svg" media="(prefers-color-scheme: dark)">
    <source srcset="packages/console/app/src/asset/logo-ornate-light.svg" media="(prefers-color-scheme: light)">
    <img src="packages/console/app/src/asset/logo-ornate-light.svg" alt="OpenFork" width="400">
  </picture>

  <p><strong>The open source AI coding agent.</strong></p>
  <p>A community-driven fork of OpenCode with enhanced features, expanded provider support, and active development.</p>

  <p>
    <a href="https://www.npmjs.com/package/openfork"><img alt="npm" src="https://img.shields.io/npm/v/openfork?style=flat-square&logo=npm" /></a>
    <a href="https://www.npmjs.com/package/openfork"><img alt="npm downloads" src="https://img.shields.io/npm/dm/openfork?style=flat-square" /></a>
    <img alt="license" src="https://img.shields.io/github/license/anomalyco/opencode?style=flat-square" />
    <img alt="bun" src="https://img.shields.io/badge/bun-1.3%2B-blue?style=flat-square&logo=bun" />
  </p>
</div>

<br />

[![OpenFork Terminal UI](packages/web/src/assets/lander/screenshot.png)](https://openfork.dev)

---

## 🚀 What is OpenFork?

**OpenFork** is an AI-powered coding agent that runs in your terminal — think of it as a collaborative pair programmer that can understand your codebase, write code, run commands, and manage complex development tasks. It's built on the solid foundation of [OpenCode](https://github.com/anomalyco/opencode), with additional features, expanded provider support, and an active development pace.

**Key capabilities:**
- 🧠 **Multi-provider AI** — works with Anthropic, OpenAI, Google, Groq, and [dozens more](https://openfork.dev/docs/providers)
- 💻 **Terminal-native** — full TUI with syntax highlighting, code editing, and shell access
- 🏗️ **Dual agents** — **build** (full access) and **plan** (read-only analysis) modes
- 🔌 **Extensible** — plugin system, MCP support, and custom tooling
- 📁 **Project-aware** — understands your project structure, conventions, and dependencies
- 🔒 **Permission system** — granular control over file, shell, and tool access

---

## 📦 Installation

```bash
# One-liner (recommended)
curl -fsSL https://openfork.dev/install | bash

# npm
npm i -g openfork@latest

# bun / pnpm / yarn
bun add -g openfork
pnpm add -g openfork
yarn global add openfork
```

> [!TIP]
> Remove previous versions of opencode/opencode-ai before installing.

### Verify installation

```bash
openfork --help
```

---

## 🎯 Quick Start

```bash
# Open the terminal UI in the current directory
openfork

# Start in a specific project
openfork /path/to/your/project

# Start the headless API server
openfork serve

# Open the web interface
openfork web
```

OpenFork starts in **build** mode (full access). Press `Tab` to switch to **plan** mode (read-only). Use `@general` to invoke the general sub-agent for complex multi-step tasks.

---

## ✨ Features

### 🧩 Dual Agent System

| Mode | Access | Use Case |
|------|--------|----------|
| **build** | Full read/write + shell | Development, coding, debugging |
| **plan** | Read-only | Code review, analysis, planning |

Switch between modes with the `Tab` key at any time.

### 🌐 Provider Ecosystem

OpenFork supports every major AI provider out of the box:

- **Anthropic** (Claude)
- **OpenAI** (GPT-4, o1, o3)
- **Google** (Gemini)
- **Groq**, **Mistral**, **Perplexity**
- **xAI** (Grok), **Cohere**, **Together AI**
- **AWS Bedrock**, **Azure**, **Google Vertex AI**
- **OpenRouter**, **Cerebras**, **DeepInfra**
- Custom OpenAI-compatible endpoints

Configure providers in `~/.config/openfork/opencode.jsonc`.

### 🛠️ Powerful Tooling

- **File operations** — read, write, edit, patch files with precision
- **Shell access** — run commands with permission gating
- **Web search** — fetch documentation, APIs, and references
- **Code search** — grep, glob, and ripgrep across your project
- **LSP integration** — go-to-definition, references, diagnostics
- **Git awareness** — understands your commit history and diffs
- **Task management** — track progress across multi-step operations

### 🔌 Extensibility

- **Plugin system** — extend OpenFork with custom tools and providers
- **MCP support** — connect to the Model Context Protocol ecosystem
- **Custom agents** — define specialized agents for your workflow
- **Embedded mode** — integrate OpenFork into your own applications via `@openfork-ai/sdk`

---

## 🛠️ Development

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
│   ├── plugin/           # Plugin system (@openfork-ai/plugin)
│   ├── protocol/         # API protocol definitions
│   ├── schema/           # Shared Schema library
│   └── client/           # HTTP client (generated)
└── packages/openfork/    # Main application entry point
```

---

## 📚 Documentation

For comprehensive documentation, including:

- [Configuration guide](https://openfork.dev/docs)
- [Provider setup](https://openfork.dev/docs/providers)
- [Custom agents](https://openfork.dev/docs/agents)
- [Plugin development](https://openfork.dev/docs/plugins)
- [API reference](https://openfork.dev/docs/api)

Visit **[openfork.dev/docs](https://openfork.dev/docs)**.

---

## 🤝 Contributing

We welcome contributions! See [CONTRIBUTING.md](./CONTRIBUTING.md) for guidelines.

---

## 📄 License

MIT — see [LICENSE](./LICENSE).
