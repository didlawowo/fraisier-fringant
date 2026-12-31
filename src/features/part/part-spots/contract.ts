import { defineContract } from "@openspindle/rpc"
import { z } from "zod"
import type { PartSpot } from "@/domain/cutting/part/placement"
import type { PartSource } from "@/domain/cutting/part/source"
import type { Plate } from "@/domain/plate/plate"
import type { Tool } from "@/domain/tools/tool"

/** A part to find places for, which is not one of the plate's own. */
export type PartSpotsRequest = {
  readonly source: PartSource
  readonly plate: Plate
  readonly tools: readonly Tool[]
}

/** Served by the part places worker to the renderer, which made what it sends. */
export const partSpotsContract = defineContract({
  methods: {
    find: {
      params: z.custom<PartSpotsRequest>(
        (value) => typeof value === "object" && value !== null
      ),
      result: z.custom<PartSpot[]>(Array.isArray),
      timeoutMs: 2 * 60_000,
    },
  },
  events: {},
})
export type PartSpotsContract = typeof partSpotsContract
