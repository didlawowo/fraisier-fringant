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
