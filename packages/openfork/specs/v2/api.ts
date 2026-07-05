// @ts-nocheck

import { OpenFork } from "@openfork-ai/core"
import { ReadTool } from "@openfork-ai/core/tools"

const openfork = OpenFork.make({})

openfork.tool.add(ReadTool)

openfork.tool.add({
  name: "bash",
  schema: {
    type: "object",
    properties: {
      command: {
        type: "string",
        description: "The command to run.",
      },
    },
    required: ["command"],
  },
  execute(input, ctx) {},
})

openfork.auth.add({
  provider: "openai",
  type: "api",
  value: process.env.OPENAI_API_KEY,
})

openfork.agent.add({
  name: "build",
  permissions: [],
  model: {
    id: "gpt-5-5",
    provider: "openai",
    variant: "xhigh",
  },
})

const sessionID = await openfork.session.create({
  agent: "build",
})

openfork.subscribe((event) => {
  console.log(event)
})

await openfork.session.prompt({
  sessionID,
  text: "hey what is up",
})

await openfork.session.prompt({
  sessionID,
  text: "what is up with this",
  files: [
    {
      mime: "image/png",
      uri: "data:image/png;base64,xxxx",
    },
  ],
})

await openfork.session.wait()

console.log(await openfork.session.messages(sessionID))
