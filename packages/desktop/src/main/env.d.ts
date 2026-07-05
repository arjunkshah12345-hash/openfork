interface ImportMetaEnv {
  readonly OPENFORK_CHANNEL: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

declare module "virtual:openfork-server" {
  export namespace Server {
    export const listen: typeof import("../../../openfork/dist/types/src/node").Server.listen
    export type Listener = import("../../../openfork/dist/types/src/node").Server.Listener
  }
  export namespace Config {
    export const get: typeof import("../../../openfork/dist/types/src/node").Config.get
    export type Info = import("../../../openfork/dist/types/src/node").Config.Info
  }
  export const bootstrap: typeof import("../../../openfork/dist/types/src/node").bootstrap
}
