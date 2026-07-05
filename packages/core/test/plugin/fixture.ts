import { AgentV2 } from "@openfork-ai/core/agent"
import { AISDK } from "@openfork-ai/core/aisdk"
import { Catalog } from "@openfork-ai/core/catalog"
import { CommandV2 } from "@openfork-ai/core/command"
import { Credential } from "@openfork-ai/core/credential"
import { AppNodeBuilder } from "@openfork-ai/core/effect/app-node-builder"
import { LayerNodePlatform } from "@openfork-ai/core/effect/app-node-platform"
import { LayerNode } from "@openfork-ai/core/effect/layer-node"
import { EventV2 } from "@openfork-ai/core/event"
import { FileSystem } from "@openfork-ai/core/filesystem"
import { FSUtil } from "@openfork-ai/core/fs-util"
import { Integration } from "@openfork-ai/core/integration"
import { Location } from "@openfork-ai/core/location"
import { Npm } from "@openfork-ai/core/npm"
import { PluginV2 } from "@openfork-ai/core/plugin"
import { Reference } from "@openfork-ai/core/reference"
import { SkillV2 } from "@openfork-ai/core/skill"
import { Effect, Layer } from "effect"
import { tempLocationLayer } from "../fixture/location"

const npmLayer = Layer.succeed(
  Npm.Service,
  Npm.Service.of({
    add: () => Effect.succeed({ directory: "", entrypoint: undefined }),
    install: () => Effect.void,
    which: () => Effect.succeed(undefined),
  }),
)

export const PluginTestLayer = AppNodeBuilder.build(
  LayerNode.group([
    FileSystem.node,
    FSUtil.node,
    Location.node,
    Npm.node,
    Credential.node,
    EventV2.node,
    LayerNodePlatform.httpClient,
    PluginV2.node,
    AgentV2.node,
    AISDK.node,
    Catalog.node,
    CommandV2.node,
    Integration.node,
    Reference.node,
    SkillV2.node,
  ]),
  [
    [Location.node, tempLocationLayer],
    [Npm.node, npmLayer],
  ],
)
