import { defineContract } from "@openspindle/rpc"
import { z } from "zod"
import type { MaterialProblem } from "@/domain/cutting/material-check"
import type { MaterialCheckRequest } from "@/domain/design-rules/material-rules"

/** Served by the material check worker to the renderer, which made what it sends. */
export const materialCheckContract = defineContract({
  methods: {
    check: {
      params: z.strictObject({
        /** The program's text: parsed again in the worker, it gives the same moves. */
        source: z.string(),
        request: z.custom<MaterialCheckRequest>(
          (value) => typeof value === "object" && value !== null
        ),
      }),
      result: z.custom<MaterialProblem[]>(Array.isArray),
      timeoutMs: 5 * 60_000,
    },
  },
  events: {},
})
export type MaterialCheckContract = typeof materialCheckContract
