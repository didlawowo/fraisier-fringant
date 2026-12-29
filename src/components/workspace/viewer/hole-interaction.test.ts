import { describe, expect, test } from "vitest"
import { fixtureInstance } from "@/domain/fixtures/definitions"
import type { FixtureInstance } from "@/domain/fixtures/definitions"
import { clampSlot } from "@/domain/fixtures/clamp-slide"
import { Z1TopClamp } from "@/domain/fixtures/makera-z1/top-clamp"
import type { Vec2 } from "@/domain/geometry/frame"
import {
  HOLE_REACH,
  canAddOnHole,
  clampOnHole,
  holeAt,
} from "./hole-interaction"

describe("hole interaction", () => {
  test("chooses the nearest hole within reach", () => {
    const holes: readonly Vec2[] = [
      [10, 0],
      [3, 4],
      [0, 0],
    ]

    expect(holeAt([1, 1], holes)).toEqual([0, 0])
    expect(holeAt([0, HOLE_REACH], [[0, 0]])).toEqual([0, 0])
    expect(holeAt([HOLE_REACH + 0.001, 0], [[0, 0]])).toBeNull()
  })

  test("centres a turned clamp's slot on the hole without changing Z or rotation", () => {
    const clamp: FixtureInstance = {
      ...fixtureInstance(new Z1TopClamp().definition()),
      position: [10, 20, 7],
      rotation: [0, 0, 30],
    }
    const hole: Vec2 = [40, 50]

    const moved = clampOnHole(clamp, hole)
    const [start, end] = clampSlot(moved)!
    const middle: Vec2 = [(start[0] + end[0]) / 2, (start[1] + end[1]) / 2]

    expect(middle[0]).toBeCloseTo(hole[0])
    expect(middle[1]).toBeCloseTo(hole[1])
    expect(moved.position[2]).toBe(clamp.position[2])
    expect(moved.rotation).toEqual(clamp.rotation)
  })

  test("leaves a fixture without a slot as it is", () => {
    const screw = fixtureInstance(new Z1TopClamp().definition())
    const withoutSlot = {
      ...screw,
      definition: { ...screw.definition, kind: "other" as const },
    }

    expect(clampOnHole(withoutSlot, [40, 50])).toBe(withoutSlot)
  })

  test("refuses each state that makes adding on a hole unsafe", () => {
    const clear = {
      picking: false,
      moving: false,
      onItem: false,
      onCutoutSelected: false,
    }

    expect(canAddOnHole(clear)).toBe(true)
    for (const key of Object.keys(clear) as (keyof typeof clear)[]) {
      expect(canAddOnHole({ ...clear, [key]: true })).toBe(false)
    }
  })
})
