import { describe, test, expect } from "bun:test"
import path from "path"
import { mkdtempSync, writeFileSync, chmodSync, rmSync } from "fs"
import { tmpdir } from "os"

function createEchoScript(dir: string): string {
  const scriptPath = path.join(dir, "echo-agent")
  writeFileSync(
    scriptPath,
    `#!/bin/sh
read input
echo "ECHO: $input"`,
  )
  chmodSync(scriptPath, 0o755)
  return scriptPath
}

function createFailScript(dir: string, exitCode: number): string {
  const scriptPath = path.join(dir, `fail-${exitCode}`)
  writeFileSync(scriptPath, `#!/bin/sh\necho "error msg" >&2\nexit ${exitCode}`)
  chmodSync(scriptPath, 0o755)
  return scriptPath
}

describe("local agent subprocess execution (doGenerate equivalent)", () => {
  test("spawnSync pipes prompt via stdin and reads stdout", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "agent-test-"))
    try {
      const scriptPath = createEchoScript(dir)

      const prompt = "hello world"
      const proc = Bun.spawnSync([scriptPath], {
        stdin: new TextEncoder().encode(prompt),
        stdout: "pipe",
        stderr: "pipe",
      })

      expect(proc.exitCode).toBe(0)
      expect(proc.stdout?.toString().trim()).toBe(`ECHO: ${prompt}`)
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })

  test("spawnSync reports non-zero exit code", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "agent-test-"))
    try {
      const scriptPath = createFailScript(dir, 42)

      const proc = Bun.spawnSync([scriptPath], {
        stdin: new TextEncoder().encode("test"),
        stdout: "pipe",
        stderr: "pipe",
      })

      expect(proc.exitCode).toBe(42)
      expect(proc.stdout?.toString()).toBe("")
      expect(proc.stderr?.toString()).toContain("error msg")
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })

  test("spawnSync with missing binary throws", () => {
    expect(() =>
      Bun.spawnSync(["/nonexistent/binary"], {
        stdin: new TextEncoder().encode("test"),
        stdout: "pipe",
        stderr: "pipe",
      }),
    ).toThrow()
  })

  test("spawnSync timeout via AbortSignal kills process", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "agent-test-"))
    try {
      const scriptPath = path.join(dir, "sleep-agent")
      writeFileSync(scriptPath, "#!/bin/sh\nsleep 60")
      chmodSync(scriptPath, 0o755)

      const start = performance.now()
      const result = Bun.spawnSync([scriptPath], {
        stdin: new TextEncoder().encode("test"),
        stdout: "pipe",
        stderr: "pipe",
        signal: AbortSignal.timeout(100),
      })
      expect(result.exitCode).toBeNull()
      expect(result.signalCode).toBe("SIGTERM")
      expect(result.success).toBeFalse()
      expect(performance.now() - start).toBeLessThan(5000)
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })
})

describe("local agent subprocess execution (doStream equivalent)", () => {
  test("spawn pipes prompt via stdin and streams stdout", async () => {
    const dir = mkdtempSync(path.join(tmpdir(), "agent-test-"))
    try {
      const scriptPath = createEchoScript(dir)

      const proc = Bun.spawn([scriptPath], {
        stdin: "pipe",
        stdout: "pipe",
        stderr: "pipe",
      })

      const encoder = new TextEncoder()
      proc.stdin!.write(encoder.encode("stream hello"))
      proc.stdin!.end()

      const chunks: string[] = []
      const decoder = new TextDecoder()
      const reader = proc.stdout.getReader()
      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        chunks.push(decoder.decode(value, { stream: true }))
      }

      const full = chunks.join("")
      expect(full).toContain("ECHO: stream hello")

      const exitCode = await proc.exited
      expect(exitCode).toBe(0)
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })

  test("spawn reads stderr on non-zero exit", async () => {
    const dir = mkdtempSync(path.join(tmpdir(), "agent-test-"))
    try {
      const scriptPath = createFailScript(dir, 1)

      const proc = Bun.spawn([scriptPath], {
        stdin: "pipe",
        stdout: "pipe",
        stderr: "pipe",
      })

      proc.stdin!.end()

      const chunks: string[] = []
      const decoder = new TextDecoder()
      const reader = proc.stdout.getReader()
      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        chunks.push(decoder.decode(value, { stream: true }))
      }

      const stderrChunks: string[] = []
      const stderrReader = proc.stderr.getReader()
      while (true) {
        const { done, value } = await stderrReader.read()
        if (done) break
        stderrChunks.push(decoder.decode(value, { stream: true }))
      }

      const exitCode = await proc.exited
      expect(exitCode).toBe(1)
      expect(stderrChunks.join("")).toContain("error msg")
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })
})

describe("flattenLocalAgentPrompt equivalent", () => {
  function flattenPrompt(prompt: Array<{ role: string; content: string | Array<{ type: string; text: string }> }>): string {
    const parts: string[] = []
    for (const msg of prompt) {
      if (msg.role === "system") {
        parts.push(msg.content as string)
      } else if (msg.role === "user") {
        for (const part of msg.content as Array<{ type: string; text: string }>) {
          if (part.type === "text") parts.push(part.text)
        }
      } else if (msg.role === "assistant") {
        for (const part of msg.content as Array<{ type: string; text: string }>) {
          if (part.type === "text") parts.push(part.text)
        }
      }
    }
    return parts.join("\n\n")
  }

  test("flattens system message", () => {
    const result = flattenPrompt([
      { role: "system", content: "You are helpful." },
    ])
    expect(result).toBe("You are helpful.")
  })

  test("flattens user and assistant messages", () => {
    const result = flattenPrompt([
      { role: "user", content: [{ type: "text", text: "Hello" }] },
      { role: "assistant", content: [{ type: "text", text: "Hi" }] },
    ])
    expect(result).toBe("Hello\n\nHi")
  })

  test("joins multiple parts with double newlines", () => {
    const result = flattenPrompt([
      { role: "system", content: "System prompt." },
      { role: "user", content: [{ type: "text", text: "Q1" }, { type: "text", text: "Q2" }] },
      { role: "assistant", content: [{ type: "text", text: "A1" }] },
    ])
    expect(result).toBe("System prompt.\n\nQ1\n\nQ2\n\nA1")
  })

  test("ignores non-text parts like images", () => {
    const result = flattenPrompt([
      { role: "user", content: [
        { type: "text", text: "Describe this" },
        { type: "image", image: new Uint8Array() } as any,
      ]},
    ])
    expect(result).toBe("Describe this")
  })
})
