import { createFileRoute } from "@tanstack/react-router"
import { MeasurePage } from "@/features/measure/measure-page"

export const Route = createFileRoute("/_workspace/measure")({
  component: MeasurePage,
})
