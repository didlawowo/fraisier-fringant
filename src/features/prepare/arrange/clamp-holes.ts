import { bedScrewHoles, freeScrewHoles } from "@/domain/fixtures/bed-screws"
import { kitForPlate } from "@/domain/fixtures/catalog"
import type { Vec2 } from "@/domain/geometry/frame"
import type { Plate } from "@/domain/plate/plate"

/**
 * The holes of the bed a plate's clamp may have its screw in, and those it can still take. Plates
 * shown on one bed share its screws; a plate shown on its own bed counts alone.
 */
export function clampHolesOn(
  plates: readonly Plate[],
  oneBed: boolean,
  plateId: string,
  fixtureId: string
): { holes: readonly Vec2[]; free: readonly Vec2[] } | null {
  const plate = plates.find(({ id }) => id === plateId)
  if (!plate) return null
  const sharing = oneBed ? plates : [plate]
  const kit = kitForPlate(plate)
  return {
    holes: bedScrewHoles(kit, sharing),
    free: freeScrewHoles(kit, sharing, fixtureId),
  }
}

/** The free screw holes offered on each bed, sharing them when the plates are together. */
export function freeHolesOf(
  plates: readonly Plate[],
  oneBed: boolean,
  selectedPlateId: string | null
): { plateId: string; holes: readonly Vec2[] }[] {
  if (oneBed) {
    const selected = plates.find(({ id }) => id === selectedPlateId)
    if (!selected) return []
    return [
      {
        plateId: selected.id,
        holes: freeScrewHoles(kitForPlate(selected), plates),
      },
    ]
  }
  return plates.map((plate) => ({
    plateId: plate.id,
    holes: freeScrewHoles(kitForPlate(plate), [plate]),
  }))
}
