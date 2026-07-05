export * as CreateDiagramTool from "./create-diagram"

import { ToolFailure } from "@openfork-ai/llm"
import { Effect, Layer, Schema } from "effect"
import { makeLocationNode } from "../effect/app-node"
import { PermissionV2 } from "../permission"
import { ToolRegistry } from "./registry"
import { Tool } from "./tool"
import { Tools } from "./tools"
import { FSUtil } from "../fs-util"
import { FileMutation } from "../file-mutation"
import { LocationMutation } from "../location-mutation"

export const name = "create_diagram"

export const Input = Schema.Struct({
  path: Schema.String.annotate({
    description: "File path to write the diagram to (.md extension recommended)",
  }),
  title: Schema.String.annotate({
    description: "Diagram title",
  }),
  content: Schema.String.annotate({
    description: "Mermaid diagram content (the part between ```mermaid and ```)",
  }),
  type: Schema.String.pipe(Schema.optional).annotate({
    description: "Diagram type (flowchart, sequenceDiagram, classDiagram, etc.)",
  }),
})

export const Output = Schema.Struct({
  path: Schema.String,
  resource: Schema.String,
  diagramType: Schema.String,
})

const layer = Layer.effectDiscard(
  Effect.gen(function* () {
    const tools = yield* Tools.Service
    const fs = yield* FSUtil.Service
    const mutation = yield* LocationMutation.Service
    const files = yield* FileMutation.Service
    const permission = yield* PermissionV2.Service

    yield* tools
      .register({
        [name]: Tool.make({
          description:
            "Write a Mermaid diagram markdown file. Generates a markdown file with mermaid code block and frontmatter.",
          input: Input,
          output: Output,
          toModelOutput: ({ output }) => [
            {
              type: "text",
              text: `Created ${output.diagramType} diagram at ${output.resource}`,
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
              yield* permission.assert({
                action: "edit",
                resources: [target.resource],
                save: ["*"],
                sessionID: context.sessionID,
                agent: context.agent,
                source,
              })

              const diagramType = input.type ?? "flowchart"
              const markdown = [
                `# ${input.title}`,
                "",
                "```mermaid",
                input.content,
                "```",
                "",
              ].join("\n")

              yield* files.writeTextPreservingBom({ target, content: markdown })

              return { path: input.path, resource: target.resource, diagramType }
            }).pipe(
              Effect.mapError(() => new ToolFailure({ message: "Unable to create diagram" })),
            ),
        }),
      })
      .pipe(Effect.orDie)
  }),
)

export const node = makeLocationNode({
  name: "tool/create-diagram",
  layer,
  deps: [ToolRegistry.node, FSUtil.node, FileMutation.node, LocationMutation.node, PermissionV2.node],
})
