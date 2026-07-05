import { run as runTui, type TuiInput } from "@openfork-ai/tui"
import { Global } from "@openfork-ai/core/global"
import { AppNodeBuilder } from "@openfork-ai/core/effect/app-node-builder"
import { Effect } from "effect"

export function run(input: TuiInput) {
  return runTui(input).pipe(Effect.provide(AppNodeBuilder.build(Global.node)))
}
