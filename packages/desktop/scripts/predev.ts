import { $ } from "bun"

await $`bun ./scripts/copy-icons.ts ${process.env.OPENFORK_CHANNEL ?? "dev"}`

await $`cd ../openfork && bun script/build-node.ts`
