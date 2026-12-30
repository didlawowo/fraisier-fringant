import { useEffect } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import type {
  PowerForget,
  PowerRun,
  PowerServer,
  PowerSetup,
} from "./contract/machine-power"
import { useHost } from "./host-context"

const powerKeys = { snapshot: ["machine-power", "snapshot"] as const }

/** The machine's outlet as the main process knows it; undefined until it has told. */
export function useMachinePower() {
  const power = useHost().power
  return useQuery({
    queryKey: powerKeys.snapshot,
    queryFn: () => power.snapshot(),
    staleTime: Infinity,
    retry: false,
  }).data
}

/** Mounted once: every change comes from the main process, those of the calls below included. */
export function useMachinePowerSync() {
  const power = useHost().power
  const client = useQueryClient()
  useEffect(
    () =>
      power.subscribe((snapshot) => {
        client.setQueryData(powerKeys.snapshot, snapshot)
      }),
    [power, client]
  )
}

export function useRefreshMachinePower() {
  const power = useHost().power
  return useMutation({ mutationFn: () => power.refresh(), retry: false })
}

/** Never sent again by itself: `retry` stays off whatever the client's defaults become. */
export function useRunMachinePower() {
  const power = useHost().power
  return useMutation({
    mutationFn: (request: PowerRun) => power.run(request),
    retry: false,
  })
}

/** Their variables hold the access token: nothing keeps them once the settings close. */
export function useListOutlets() {
  const power = useHost().power
  return useMutation({
    mutationFn: (server: PowerServer) => power.list(server),
    retry: false,
    gcTime: 0,
  })
}

export function useConfigureMachinePower() {
  const power = useHost().power
  return useMutation({
    mutationFn: (setup: PowerSetup) => power.configure(setup),
    retry: false,
    gcTime: 0,
  })
}

export function useForgetMachinePower() {
  const power = useHost().power
  return useMutation({
    mutationFn: (request: PowerForget) => power.forget(request),
    retry: false,
  })
}
