export * from "./client.js"
export * from "./server.js"

import { createOpenforkClient } from "./client.js"
import { createOpenforkServer } from "./server.js"
import type { ServerOptions } from "./server.js"

export * as data from "./data.js"

export async function createOpenfork(options?: ServerOptions) {
  const server = await createOpenforkServer({
    ...options,
  })

  const client = createOpenforkClient({
    baseUrl: server.url,
  })

  return {
    client,
    server,
  }
}

export const createOpencode = createOpenfork
