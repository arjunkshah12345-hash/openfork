const reset = "\x1b[0m"
const bold = "\x1b[1m"
const dim = "\x1b[90m"

const wordmarkLines = [
  `██████╗ ██████╗ ███████╗███╗   ██╗███████╗ ██████╗ ██████╗ ██╗  ██╗`,
  `██╔═══██╗██╔══██╗██╔════╝████╗  ██║██╔════╝██╔═══██╗██╔══██╗██║ ██╔╝`,
  `██║   ██║██████╔╝█████╗  ██╔██╗ ██║█████╗  ██║   ██║██████╔╝█████╔╝ `,
  `██║   ██║██╔═══╝ ██╔══╝  ██║╚██╗██║██╔══╝  ██║   ██║██╔══██╗██╔═██╗ `,
  `╚██████╔╝██║     ███████╗██║ ╚████║██║     ╚██████╔╝██║  ██║██║  ██╗`,
  ` ╚═════╝ ╚═╝     ╚══════╝╚═╝  ╚═══╝╚═╝      ╚═════╝ ╚═╝  ╚═╝╚═╝  ╚═╝`,
]

export function sessionEpilogue(input: { title: string; sessionID?: string }) {
  const weak = (text: string) => `${dim}${text.padEnd(10, " ")}${reset}`
  return [
    ...wordmarkLines.map((line) => `  ${line}`),
    "",
    `  ${weak("Session")}${bold}${input.title}${reset}`,
    `  ${weak("Continue")}${bold}openfork -s ${input.sessionID}${reset}`,
    "",
  ].join("\n")
}
