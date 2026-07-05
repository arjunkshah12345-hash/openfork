declare global {
  const OPENFORK_VERSION: string
  const OPENFORK_CHANNEL: string
}

export const InstallationVersion = typeof OPENFORK_VERSION === "string" ? OPENFORK_VERSION : "local"
export const InstallationChannel = typeof OPENFORK_CHANNEL === "string" ? OPENFORK_CHANNEL : "local"
export const InstallationLocal = InstallationChannel === "local"
