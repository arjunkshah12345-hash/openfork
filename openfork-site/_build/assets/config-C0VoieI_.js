import { a as createServerReference } from "./server-runtime-ngqq9J97.js";
import { q as query } from "./query-gdQgOhqC.js";
const github_query = createServerReference("5f3655166e77161465875e230adace812b67199fb07ba2d0b86efe33995d51f4");
const github = query(github_query, "github");
const config = {
  // Base URL
  baseUrl: "https://open-fork.vercel.app",
  // GitLab
  github: {
    repoUrl: "https://gitlab.com/arjunkshah/openfork-fork",
    starsFormatted: {
      compact: "160K",
      full: "160,000"
    }
  },
  // Social links
  social: {
    twitter: "https://x.com/openfork"
  },
  // Static stats (used on landing page)
  stats: {
    contributors: "900",
    commits: "13,000",
    monthlyUsers: "7.5M"
  }
};
export {
  config as c,
  github as g
};
