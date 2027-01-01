import { useEffect } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import type { AlertReference, SupervisionSetup } from "./contract/supervision"
import { useHost } from "./host-context"

const supervisionKeys = { snapshot: ["supervision", "snapshot"] as const }

/** The supervision as the main process knows it; undefined until it has told. */
export function useSupervision() {
  const supervision = useHost().supervision
  return useQuery({
    queryKey: supervisionKeys.snapshot,
    queryFn: () => supervision.snapshot(),
    staleTime: Infinity,
    retry: false,
  }).data
}

/** Mounted once: every change comes from the main process, those of the calls below included. */
export function useSupervisionSync() {
  const supervision = useHost().supervision
  const client = useQueryClient()
  useEffect(
    () =>
      supervision.subscribe((snapshot) => {
        client.setQueryData(supervisionKeys.snapshot, snapshot)
      }),
    [supervision, client]
  )
}

/** Its variables hold the access token: nothing keeps them once the settings close. */
export function useConfigureSupervision() {
  const supervision = useHost().supervision
  return useMutation({
    mutationFn: (setup: SupervisionSetup) => supervision.configure(setup),
    retry: false,
    gcTime: 0,
  })
}

export function useForgetSupervision() {
  const supervision = useHost().supervision
  return useMutation({ mutationFn: () => supervision.forget(), retry: false })
}

export function useAcknowledgeAlert() {
  const supervision = useHost().supervision
  return useMutation({
    mutationFn: ({ id, jobId }: AlertReference) =>
      supervision.acknowledge({ id, jobId }),
    retry: false,
  })
}
