/**
 * A size close to a common stock size: the nearest ten millimetres within 4 mm,
 * otherwise the nearest millimetre. A positive size never rounds to zero.
 */
export function tradeSize(value: number): number {
  const ten = Math.round(value / 10) * 10
  const rounded =
    ten > 0 && Math.abs(value - ten) <= 4 ? ten : Math.round(value)
  return Math.max(1, rounded)
}

/**
 * The size proposed for a side seen on the photo: the trade size, or for a piece the photo ends
 * on, whose full size is not seen, the seen size to the millimetre.
 */
export function proposedSize(seen: number, cropped: boolean): number {
  return cropped ? Math.max(1, Math.round(seen)) : tradeSize(seen)
}
