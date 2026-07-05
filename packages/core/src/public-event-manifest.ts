export * as PublicEventManifest from "./public-event-manifest"

import { Event } from "@openfork-ai/schema/event"
import { EventManifest } from "@openfork-ai/schema/event-manifest"

export const Definitions = EventManifest.ServerDefinitions
export const Latest = Event.latest(Definitions)
