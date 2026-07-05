<p align="center">
  <a href="https://openfork.dev">
    <picture>
      <source srcset="packages/console/app/src/asset/logo-ornate-dark.svg" media="(prefers-color-scheme: dark)">
      <source srcset="packages/console/app/src/asset/logo-ornate-light.svg" media="(prefers-color-scheme: light)">
      <img src="packages/console/app/src/asset/logo-ornate-light.svg" alt="OpenFork logo">
    </picture>
  </a>
</p>
<p align="center">The open source AI coding agent. A fork of OpenCode.</p>
<p align="center">
  <a href="https://www.npmjs.com/package/openfork"><img alt="npm" src="https://img.shields.io/npm/v/openfork?style=flat-square" /></a>
</p>

<p align="center">
  <a href="README.md">English</a> |
  <a href="README.zh.md">简体中文</a> |
  <a href="README.zht.md">繁體中文</a> |
  <a href="README.ko.md">한국어</a> |
  <a href="README.de.md">Deutsch</a> |
  <a href="README.es.md">Español</a> |
  <a href="README.fr.md">Français</a> |
  <a href="README.it.md">Italiano</a> |
  <a href="README.da.md">Dansk</a> |
  <a href="README.ja.md">日本語</a> |
  <a href="README.pl.md">Polski</a> |
  <a href="README.ru.md">Русский</a> |
  <a href="README.bs.md">Bosanski</a> |
  <a href="README.ar.md">العربية</a> |
  <a href="README.no.md">Norsk</a> |
  <a href="README.br.md">Português (Brasil)</a> |
  <a href="README.th.md">ไทย</a> |
  <a href="README.tr.md">Türkçe</a> |
  <a href="README.uk.md">Українська</a> |
  <a href="README.bn.md">বাংলা</a> |
  <a href="README.gr.md">Ελληνικά</a> |
  <a href="README.vi.md">Tiếng Việt</a>
</p>

[![OpenFork Terminal UI](packages/web/src/assets/lander/screenshot.png)](https://openfork.dev)

---

### Installation

```bash
# YOLO
curl -fsSL https://openfork.dev/install | bash

# Package managers
npm i -g openfork@latest              # or bun/pnpm/yarn
mise use -g openfork                 # Any OS
```

> [!TIP]
> Remove versions older than 0.1.x before installing.

### Desktop App (BETA)

OpenFork is also available as a desktop application.

#### Installation Directory

The install script respects the following priority order for the installation path:

1. `$OPENFORK_INSTALL_DIR` - Custom installation directory
2. `$XDG_BIN_DIR` - XDG Base Directory Specification compliant path
3. `$HOME/.openfork/bin` - Default fallback

```bash
# Examples
OPENFORK_INSTALL_DIR=/usr/local/bin curl -fsSL https://openfork.dev/install | bash
XDG_BIN_DIR=$HOME/.local/bin curl -fsSL https://openfork.dev/install | bash
```

### Agents

OpenFork includes two built-in agents you can switch between with the `Tab` key.

- **build** - Default, full-access agent for development work
- **plan** - Read-only agent for analysis and code exploration
  - Denies file edits by default
  - Asks permission before running bash commands
  - Ideal for exploring unfamiliar codebases or planning changes

Also included is a **general** subagent for complex searches and multistep tasks.
This is used internally and can be invoked using `@general` in messages.

Learn more about [agents](https://openfork.dev/docs/agents).

### Documentation

For more info on how to configure OpenFork, [**head over to our docs**](https://openfork.dev/docs).

### Contributing

If you're interested in contributing to OpenFork, please read our [contributing docs](./CONTRIBUTING.md) before submitting a pull request.

---
