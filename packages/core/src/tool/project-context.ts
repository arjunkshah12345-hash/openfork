export * as ProjectContextTool from "./project-context"

import { ToolFailure } from "@openfork-ai/llm"
import { Effect, Layer, Schema } from "effect"
import { makeLocationNode } from "../effect/app-node"
import { PermissionV2 } from "../permission"
import { ToolRegistry } from "./registry"
import { Tool } from "./tool"
import { Tools } from "./tools"
import fs from "fs"
import path from "path"

export const name = "project_context"

const Input = Schema.Struct({})

const Output = Schema.Struct({
  projectType: Schema.String,
  entryPoints: Schema.Array(Schema.String),
  scripts: Schema.Array(Schema.Struct({ name: Schema.String, command: Schema.String })),
  dependencies: Schema.Array(Schema.Struct({ name: Schema.String, version: Schema.String })),
  configFiles: Schema.Array(Schema.String),
  structure: Schema.String,
})

function readFile(filePath: string): string | null {
  try {
    return fs.readFileSync(filePath, "utf-8")
  } catch {
    return null
  }
}

function detectProjectType(cwd: string): string {
  if (readFile(path.join(cwd, "package.json"))) return "Node.js"
  if (readFile(path.join(cwd, "Cargo.toml"))) return "Rust"
  if (readFile(path.join(cwd, "go.mod"))) return "Go"
  if (readFile(path.join(cwd, "pyproject.toml"))) return "Python"
  if (readFile(path.join(cwd, "pom.xml"))) return "Java (Maven)"
  if (readFile(path.join(cwd, "build.gradle")) || readFile(path.join(cwd, "build.gradle.kts"))) return "Java (Gradle)"
  if (readFile(path.join(cwd, "CMakeLists.txt"))) return "C/C++ (CMake)"
  if (readFile(path.join(cwd, "composer.json"))) return "PHP"
  if (readFile(path.join(cwd, "Gemfile"))) return "Ruby"
  return "Unknown"
}

function resolveEntryPoints(cwd: string): string[] {
  const entries: string[] = []
  const pkgContent = readFile(path.join(cwd, "package.json"))
  if (pkgContent) {
    try {
      const pkg = JSON.parse(pkgContent) as Record<string, unknown>
      if (typeof pkg.main === "string") entries.push(`main: ${pkg.main}`)
      if (pkg.bin) {
        if (typeof pkg.bin === "string") entries.push(`bin: ${pkg.bin}`)
        else if (typeof pkg.bin === "object" && pkg.bin) {
          for (const [k, v] of Object.entries(pkg.bin as Record<string, string>)) {
            entries.push(`bin(${k}): ${v}`)
          }
        }
      }
    } catch {}
  }
  for (const file of ["index.ts", "index.js", "src/index.ts", "src/index.js", "src/main.ts", "src/main.js", "cli.ts", "cli.js", "src/cli.ts", "src/cli.js"]) {
    if (readFile(path.join(cwd, file)) !== null) entries.push(file)
  }
  return entries
}

function resolveScripts(cwd: string): Array<{ name: string; command: string }> {
  const pkgContent = readFile(path.join(cwd, "package.json"))
  if (pkgContent) {
    try {
      const pkg = JSON.parse(pkgContent) as Record<string, unknown>
      const pkgScripts = pkg.scripts as Record<string, string> | undefined
      if (pkgScripts) return Object.entries(pkgScripts).map(([name, command]) => ({ name, command }))
    } catch {}
  }
  return []
}

function resolveDependencies(cwd: string): Array<{ name: string; version: string }> {
  const pkgContent = readFile(path.join(cwd, "package.json"))
  if (pkgContent) {
    try {
      const pkg = JSON.parse(pkgContent) as Record<string, unknown>
      const deps: Array<{ name: string; version: string }> = []
      const addDeps = (depMap: unknown) => {
        if (depMap && typeof depMap === "object") {
          for (const [name, version] of Object.entries(depMap as Record<string, string>)) {
            deps.push({ name, version })
          }
        }
      }
      addDeps(pkg.dependencies)
      addDeps(pkg.devDependencies)
      return deps
    } catch {}
  }
  return []
}

function resolveConfigFiles(cwd: string): string[] {
  const candidates = [
    "tsconfig.json", ".eslintrc.js", ".eslintrc.json", ".eslintrc.yaml",
    ".prettierrc", ".prettierrc.json", ".prettierrc.js",
    ".oxlintrc.json", "biome.json",
    ".editorconfig", ".gitignore",
    "jest.config.ts", "jest.config.js", "vitest.config.ts", "vitest.config.js",
    "Makefile", "Dockerfile", "docker-compose.yml", "docker-compose.yaml",
    "turbo.json", "sst.config.ts", "bunfig.toml",
  ]
  return candidates.filter((cf) => readFile(path.join(cwd, cf)) !== null)
}

function getStructure(cwd: string): string {
  const result = Bun.spawnSync(["find", cwd,
    "-maxdepth", "3",
    "-not", "-path", "*/node_modules/*",
    "-not", "-path", "*/.git/*",
    "-not", "-path", "*/dist/*",
    "-not", "-path", "*/build/*",
    "-not", "-path", "*/target/*",
    "-not", "-path", "*/.cache/*",
    "-not", "-path", "*/__pycache__/*",
    "-not", "-path", "*/.next/*",
  ])
  const stdout = result.stdout?.toString() ?? ""
  if (!stdout) return "(empty or unable to list)"
  const lines = stdout.trim().split("\n").filter(Boolean).sort()
  const rootName = path.basename(cwd)
  const out: string[] = [`${rootName}/`]
  for (const line of lines) {
    if (line === cwd) continue
    const rel = line.replace(cwd + "/", "")
    if (!rel) continue
    const parts = rel.split("/")
    const depth = parts.length - 1
    out.push("  ".repeat(depth) + "└─ " + parts[parts.length - 1])
  }
  return out.join("\n")
}

const layer = Layer.effectDiscard(
  Effect.gen(function* () {
    const tools = yield* Tools.Service
    const permission = yield* PermissionV2.Service

    yield* tools
      .register({
        [name]: Tool.make({
          description:
            "Analyze the current project and return structured information about it, including project type, entry points, scripts, dependencies, config files, and directory structure.",
          input: Input,
          output: Output,
          execute: (_input, context) =>
            permission
              .assert({
                action: name,
                resources: [],
                sessionID: context.sessionID,
                agent: context.agent,
                source: { type: "tool", messageID: context.assistantMessageID, callID: context.toolCallID },
              })
              .pipe(
                Effect.mapError(() => new ToolFailure({ message: "Permission denied: project_context" })),
                Effect.andThen(
                  Effect.sync(() => {
                    const cwd = process.cwd()
                    return {
                      projectType: detectProjectType(cwd),
                      entryPoints: resolveEntryPoints(cwd),
                      scripts: resolveScripts(cwd),
                      dependencies: resolveDependencies(cwd),
                      configFiles: resolveConfigFiles(cwd),
                      structure: getStructure(cwd),
                    }
                  }),
                ),
              ),
        }),
      })
      .pipe(Effect.orDie)
  }),
)

export const node = makeLocationNode({
  name: "tool/project-context",
  layer,
  deps: [ToolRegistry.node, PermissionV2.node],
})
