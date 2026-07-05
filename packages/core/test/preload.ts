import path from "path"

process.env.OPENFORK_DB = ":memory:"
process.env.OPENFORK_MODELS_PATH = path.join(import.meta.dir, "plugin", "fixtures", "models-dev.json")
process.env.OPENFORK_DISABLE_MODELS_FETCH = "true"
