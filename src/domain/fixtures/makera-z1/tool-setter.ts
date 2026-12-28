/*
 * How machine Z places a tool's tip on the bed: each tool meets the tool setter at a machine Z
 * of its own, and the setter's top is at one bed Z. Nominal values from a Z1 Pro's Makera Studio
 * log (2026-09-22): the wired probe met the setter at machine Z -76.54, and 5.23 mm lower the
 * stock at anchor 1, taken for a 1.6 mm PCB on the MDF bed (bed Z 1.6). Every tool is taken to
 * meet the setter where the probe did.
 *
 * Nothing imported, so the Z1 simulator can use it as it is.
 */

/** The bed Z of the tool setter's top. */
export const SETTER_TOP = 6.83
/** The machine Z at which a tool meets the tool setter. */
export const SETTER_Z = -76.54
/** A tool on the setter touches it within this distance of its centre. */
export const SETTER_RADIUS = 5

/** The bed Z of a tool's tip at machine Z `machineZ`. */
export const tipBedZ = (machineZ: number) => machineZ - SETTER_Z + SETTER_TOP

/** The machine Z at which a tool's tip is at bed Z `z`. */
export const tipMachineZ = (z: number) => z - SETTER_TOP + SETTER_Z

/**
 * The bed Z at which the 3D probe's ball meets the tool setter, as one Z1 measured it
 * (2026-12-28): it touched the bare MDF bed at five points across it, all within 0.012 mm of
 * machine Z -77.22, after it met the setter at -67.172. The probe triggers on the setter and on
 * the bed alike, so the setter's top is where it stands for that probe, whatever a cutter makes
 * of it.
 */
export const PROBE_3D_SETTER_TOP = 10.05

/** The bed Z of the 3D probe's ball at machine Z `machineZ`, once it met the setter at `atSetter`. */
export const probe3dBedZ = (machineZ: number, atSetter: number) =>
  machineZ - atSetter + PROBE_3D_SETTER_TOP

/** The machine Z at which the 3D probe's ball is at bed Z `z`, once it met the setter at `atSetter`. */
export const probe3dMachineZ = (z: number, atSetter: number) =>
  z - PROBE_3D_SETTER_TOP + atSetter

/**
 * The machine Z at which tool `tool`, which met the setter at `atSetter`, meets what the wired
 * probe meets at machine Z `met`: the same for every tool but the 3D probe (T9999), which meets
 * the setter higher on its ball than a cutter does and so meets the bed as its own setter top
 * places it. The Z1 simulator's probing.
 */
export const toolMeetsZ = (tool: number, met: number, atSetter: number) =>
  tool === 9999 ? probe3dMachineZ(tipBedZ(met), atSetter) : met
