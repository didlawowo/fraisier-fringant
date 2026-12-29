import { describe, expect, test } from "vitest"
import { screwFixture } from "@/domain/fixtures/bed-screws"
import { screwOfClamp } from "@/domain/fixtures/clamp-slide"
import { fixtureInstance } from "@/domain/fixtures/definitions"
import type { FixtureInstance } from "@/domain/fixtures/definitions"
import { Z1TopClamp } from "@/domain/fixtures/makera-z1/top-clamp"
import type { Vec2 } from "@/domain/geometry/frame"
import { clampDelta } from "./clamp-interaction"

const hole: Vec2 = [0, 0]
const freeHole: Vec2 = [40, 0]

function clampAt(x: number, y: number): FixtureInstance {
  return {
    ...fixtureInstance(new Z1TopClamp().definition()),
    position: [x, y, 0],
  }
}

describe("clampDelta", () => {
  test("slides a clamp along its screw without changing its height", () => {
    const clamp = clampAt(0, 0)

    expect(clampDelta(clamp, [10, 0, 4], [hole], [freeHole])).toEqual([
      10, 0, 0,
    ])
  })

  test("keeps a clamp on its screw when pulled sideways", () => {
    const clamp = clampAt(0, 0)

    expect(clampDelta(clamp, [0, 10, 0], [hole], [freeHole])).toEqual([0, 0, 0])
  })

  test("moves a clamp to a free hole when pulled far enough", () => {
    const clamp = clampAt(0, 0)

    const taken = clampDelta(clamp, [55, 0, 3], [hole], [freeHole])
    expect(taken).toEqual([55, 0, 0])
    const moved = clampAt(taken![0], taken![1])
    expect(screwOfClamp(moved, [hole, freeHole])).toEqual(freeHole)
    // Without a free hole, its own screw holds it back.
    expect(clampDelta(clamp, [55, 0, 3], [hole], [])![0]).toBeLessThan(40)
  })

  test("leaves a locked clamp to the ordinary move", () => {
    const clamp = { ...clampAt(0, 0), locked: true }

    expect(clampDelta(clamp, [10, 0, 0], [hole], [freeHole])).toBeNull()
  })

  test("leaves a clamp without a screw to the ordinary move", () => {
    const clamp = clampAt(0, 0)

    expect(clampDelta(clamp, [10, 0, 0], [[0, 60]], [freeHole])).toBeNull()
  })

  test("leaves a mount that is not a clamp to the ordinary move", () => {
    const screw = screwFixture(hole, "Screw")

    expect(clampDelta(screw, [10, 0, 0], [hole], [freeHole])).toBeNull()
  })
})
