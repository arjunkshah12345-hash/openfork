export * as ImageReadTool from "./image-read"

import { ToolFailure } from "@opencode-ai/llm"
import { Effect, Layer, Schema } from "effect"
import { AbsolutePath } from "../schema"
import { makeLocationNode } from "../effect/app-node"
import { FileSystem } from "../filesystem"
import { LocationMutation } from "../location-mutation"
import { PermissionV2 } from "../permission"
import { ReadToolFileSystem } from "./read-filesystem"
import { ToolRegistry } from "./registry"
import { Tool } from "./tool"
import { Tools } from "./tools"
import path from "path"

export const name = "image_read"

const LocationInput = Schema.Struct({
  path: Schema.String.annotate({
    description: "Path to the image file to read",
  }),
})

const Input = LocationInput

export const Output = Schema.Struct({
  path: Schema.String,
  mime: Schema.String,
  data: Schema.String,
  size: Schema.Number,
  width: Schema.Number.pipe(Schema.optional),
  height: Schema.Number.pipe(Schema.optional),
})

const SUPPORTED_IMAGE_MIMES = new Set([
  "image/jpeg", "image/png", "image/gif", "image/webp",
  "image/avif", "image/tiff", "image/bmp",
])

const layer = Layer.effectDiscard(
  Effect.gen(function* () {
    const tools = yield* Tools.Service
    const reader = yield* ReadToolFileSystem.Service
    const mutation = yield* LocationMutation.Service
    const permission = yield* PermissionV2.Service

    yield* tools
      .register({
        [name]: Tool.make({
          description:
            "Load an image file for vision analysis. Supports JPEG, PNG, GIF, WebP, AVIF, TIFF, BMP. Returns base64-encoded data with metadata.",
          input: Input,
          output: Output,
          toModelOutput: ({ output }) => [
            {
              type: "text",
              text: `Image loaded: ${output.path} (${output.mime}, ${output.size} bytes)`,
            },
            {
              type: "file",
              data: output.data,
              mime: output.mime,
              name: path.basename(output.path),
            },
          ],
          execute: (input, context) =>
            Effect.gen(function* () {
              const source = {
                type: "tool" as const,
                messageID: context.assistantMessageID,
                callID: context.toolCallID,
              }
              const target = yield* mutation.resolve({ path: input.path, kind: "file" })
              const external = target.externalDirectory
              if (external)
                yield* permission.assert({
                  ...LocationMutation.externalDirectoryPermission(external),
                  sessionID: context.sessionID,
                  agent: context.agent,
                  source,
                })
              const absolute = AbsolutePath.make(target.canonical)
              const type = yield* reader.inspect(absolute)
              if (type !== "file")
                return yield* new ToolFailure({ message: `${input.path} is not a file` })
              const content = yield* reader.read(absolute, target.resource, {})
              if (!("encoding" in content) || content.encoding !== "base64" || !SUPPORTED_IMAGE_MIMES.has(content.mime))
                return yield* new ToolFailure({ message: `Unsupported image type or not an image: ${input.path}` })
              return {
                path: target.resource,
                mime: content.mime,
                data: content.content,
                size: content.content.length,
              }
            }).pipe(
              Effect.mapError(() => new ToolFailure({ message: `Unable to read image: ${input.path}` })),
            ),
        }),
      })
      .pipe(Effect.orDie)
  }),
)

export const node = makeLocationNode({
  name: "tool/image-read",
  layer,
  deps: [ToolRegistry.node, ReadToolFileSystem.node, LocationMutation.node, PermissionV2.node],
})
