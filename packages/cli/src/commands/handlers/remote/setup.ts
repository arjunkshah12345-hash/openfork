import * as Effect from "effect/Effect"
import { spawn, spawnSync } from "node:child_process"
import { EOL } from "node:os"
import path from "node:path"
import { Commands } from "../../commands"
import { Runtime } from "../../../framework/runtime"
import { Daemon } from "../../../services/daemon"

type TailscaleState = {
  readonly installed: boolean
  readonly connected: boolean
  readonly ip?: string
  readonly dnsName?: string
}

export default Runtime.handler(
  Commands.commands.remote.commands.setup,
  Effect.fn("cli.remote.setup")(function* (input) {
    const daemon = yield* Daemon.Service
    const port = input.port
    const hostname = input.hostname
    const password = yield* daemon.password()

    yield* Effect.tryPromise({
      try: setupTailscale,
      catch: (cause) => new Error("Failed to set up Tailscale", { cause }),
    })
    const state = yield* Effect.tryPromise({
      try: tailscaleState,
      catch: (cause) => new Error("Failed to read Tailscale status", { cause }),
    })
    if (!state.installed) {
      print([
        "Tailscale was not found and automatic install was not available.",
        "Install Tailscale on this computer: https://tailscale.com/download",
        "Then run this again:",
        "  openfork remote setup",
      ])
      return
    }
    if (!state.connected) {
      print([
        "Tailscale is installed but not connected.",
        "Run this, finish the browser sign-in, then run setup again:",
        "  tailscale up",
      ])
      return
    }

    yield* Effect.tryPromise({
      try: () => ensureRemoteServer({ hostname, password, port }),
      catch: (cause) => new Error("Failed to start remote server", { cause }),
    })
    const host = state.dnsName?.replace(/\.$/, "") || state.ip
    if (!host) return yield* Effect.fail(new Error("Tailscale is connected but no Tailscale IP or DNS name was found"))

    const base = `http://${host}:${port}`
    const auth = Buffer.from(`openfork:${password}`).toString("base64")
    print([
      "Remote is ready.",
      "",
      `Computer: ${base}`,
      `Phone/tablet: ${base}?auth_token=${encodeURIComponent(auth)}`,
      "",
      "Mobile setup:",
      "  1. Install Tailscale on the phone/tablet.",
      "  2. Sign into the same tailnet.",
      "  3. Open the Phone/tablet URL above.",
      "",
      "Useful commands:",
      `  openfork remote setup --port ${port}`,
      `  openfork serve --hostname ${hostname} --port ${port}`,
      "  tailscale status",
    ])
  }),
)

async function setupTailscale() {
  if (commandExists("tailscale")) {
    await tailscaleUp()
    return
  }

  print(["Tailscale not found. Installing Tailscale..."])
  await installTailscale()
  if (commandExists("tailscale")) await tailscaleUp()
}

async function installTailscale() {
  if (process.platform === "darwin" && commandExists("brew")) {
    await run(["brew", "install", "tailscale"])
    return
  }
  if (process.platform === "win32" && commandExists("winget")) {
    await run([
      "winget",
      "install",
      "--id",
      "Tailscale.Tailscale",
      "--source",
      "winget",
      "--accept-package-agreements",
      "--accept-source-agreements",
    ])
    return
  }
  if (process.platform === "linux" && commandExists("sh") && commandExists("curl")) {
    await run(["sh", "-c", "curl -fsSL https://tailscale.com/install.sh | sh"])
    return
  }
  openTailscaleDownload()
}

async function tailscaleUp() {
  const state = await tailscaleState()
  if (state.connected) return
  if (process.platform === "darwin") spawnSync("open", ["-a", "Tailscale"], { stdio: "ignore" })
  await run(["tailscale", "up"], { allowFailure: true })
}

async function tailscaleState(): Promise<TailscaleState> {
  if (!commandExists("tailscale")) return { installed: false, connected: false }

  const ip = spawnSync("tailscale", ["ip", "-4"], { encoding: "utf8" }).stdout.trim()
  if (!ip) return { installed: true, connected: false }

  const status = spawnSync("tailscale", ["status", "--json"], { encoding: "utf8" })
  return { installed: true, connected: true, ip, dnsName: readDnsName(status.stdout) }
}

async function ensureRemoteServer(input: { hostname: string; password: string; port: number }) {
  if (await healthy(input.port, input.password)) return

  const entrypoint = path.basename(process.execPath).replace(/\.exe$/, "") === "bun" ? process.argv[1] : undefined
  spawn(
    process.execPath,
    [...(entrypoint ? [entrypoint] : []), "serve", "--hostname", input.hostname, "--port", String(input.port)],
    {
      detached: true,
      stdio: "ignore",
      env: { ...process.env },
    },
  ).unref()

  for (let attempt = 0; attempt < 100; attempt++) {
    if (await healthy(input.port, input.password)) return
    await new Promise((resolve) => setTimeout(resolve, 50))
  }
  throw new Error(`Failed to start remote server on ${input.hostname}:${input.port}`)
}

async function healthy(port: number, password: string) {
  try {
    const response = await fetch(`http://127.0.0.1:${port}/global/health`, {
      headers: { Authorization: `Basic ${Buffer.from(`openfork:${password}`).toString("base64")}` },
      signal: AbortSignal.timeout(1_000),
    })
    return response.ok
  } catch {
    return false
  }
}

function readDnsName(input: string) {
  try {
    return (JSON.parse(input) as { Self?: { DNSName?: string } }).Self?.DNSName
  } catch {
    return
  }
}

function commandExists(command: string) {
  if (process.platform === "win32") return spawnSync("where", [command], { stdio: "ignore" }).status === 0
  return spawnSync("sh", ["-c", `command -v ${command}`], { stdio: "ignore" }).status === 0
}

async function run(command: readonly string[], options?: { readonly allowFailure?: boolean }) {
  const status = spawnSync(command[0], command.slice(1), { stdio: "inherit", shell: process.platform === "win32" }).status
  if (status === 0 || options?.allowFailure) return
  throw new Error(`Command failed: ${command.join(" ")}`)
}

function openTailscaleDownload() {
  if (process.platform === "darwin") spawnSync("open", ["https://tailscale.com/download"], { stdio: "ignore" })
  if (process.platform === "win32") spawnSync("cmd", ["/c", "start", "https://tailscale.com/download"], { stdio: "ignore" })
  if (process.platform === "linux") spawnSync("xdg-open", ["https://tailscale.com/download"], { stdio: "ignore" })
}

function print(lines: readonly string[]) {
  process.stdout.write(lines.join(EOL) + EOL)
}
