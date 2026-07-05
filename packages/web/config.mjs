const stage = process.env.SST_STAGE || "dev"

export default {
  url: stage === "production" ? "https://openfork.ai" : `https://${stage}.openfork.ai`,
  console: stage === "production" ? "https://open-fork.vercel.app/auth" : `https://${stage}.openfork.ai/auth`,
  email: "help@anoma.ly",
  socialCard: "https://social-cards.sst.dev",
  github: "https://github.com/anomalyco/opencode",
  discord: "https://open-fork.vercel.app/discord",
  headerLinks: [
    { name: "app.header.home", url: "/" },
    { name: "app.header.docs", url: "/docs/" },
  ],
}
