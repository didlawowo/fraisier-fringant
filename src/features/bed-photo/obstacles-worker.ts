import { findObstacles } from "./find-obstacles"
import type { ObstacleSearch } from "./find-obstacles"

// One search, whose answer ends the worker (`use-find-obstacles.ts`).
self.addEventListener("message", ({ data }: MessageEvent<ObstacleSearch>) => {
  self.postMessage(findObstacles(data))
})
