import { Context } from "effect"
import type { InstanceContext } from "@/project/instance-context"
import type { WorkspaceV2 } from "@openfork-ai/core/workspace"

export const InstanceRef = Context.Reference<InstanceContext | undefined>("~openfork/InstanceRef", {
  defaultValue: () => undefined,
})

export const WorkspaceRef = Context.Reference<WorkspaceV2.ID | undefined>("~openfork/WorkspaceRef", {
  defaultValue: () => undefined,
})
