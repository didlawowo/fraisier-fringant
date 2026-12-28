/** The names and explanations of the G-code glossary, found by `shownText`. */
export const enGcode = {
  absoluteArcCentresReadAsG90: "Absolute arc centres, read as G90",
  absoluteDistanceModeTheDefaultXYZA:
    "Absolute distance mode, the default: X Y Z A are positions in the active work coordinates. Arc centres (I J K) stay relative to the arc's start.",
  absoluteDistances: "Absolute distances",
  absoluteExtruderMode: "Absolute extruder mode",
  applyLaserOffset: "Apply laser offset",
  applyToolLengthOffset: "Apply tool length offset",
  arcCentreAlongX: "Arc centre along X",
  arcCentreAlongY: "Arc centre along Y",
  arcCentreAlongZ: "Arc centre along Z",
  arcRadius: "Arc radius",
  autoBedCleaningOff: "Auto bed cleaning off",
  autoBedCleaningOn: "Auto bed cleaning on",
  autoBedCleaningWhenAProgramCompletesTheBed:
    "Auto bed cleaning: when a program completes, the bed-cleaning sweep (M486.1) runs.",
  autoBlowingOff: "Auto blowing off",
  autoBlowingOn: "Auto blowing on",
  autoBlowingWhileTheSpindleRunsTheSpindleFan:
    "Auto blowing: while the spindle runs, the spindle fan runs at S percent.",
  backBoring: "Back boring",
  bedCleaningSweep: "Bed cleaning sweep",
  beepAlarm: "Beep alarm",
  beepJobComplete: "Beep job complete",
  beepToolChange: "Beep tool change",
  beeperOff: "Beeper off",
  beeperOn: "Beeper on",
  boringFeedOut: "Boring, feed out",
  boringManualRetract: "Boring, manual retract",
  boringSpindleStop: "Boring, spindle stop",
  boringWithDwell: "Boring with dwell",
  bossCentre: "Boss centre",
  cabinetFanOff: "Cabinet fan off",
  cabinetFanOn: "Cabinet fan on",
  callSubprogram: "Call subprogram",
  canInputOutputTest: "CAN input-output test",
  cancelCannedCycle: "Cancel canned cycle",
  cancelToolLengthOffset: "Cancel tool length offset",
  checkProbeTriggered: "Check probe triggered",
  checkRackSlotEmpty: "Check rack slot empty",
  checkToolInRack: "Check tool in rack",
  checksThatARackSlotIsEmptyOnMachines:
    "Checks that a rack slot is empty on machines with the automatic tool changer; with the Z1's manual tool change it does nothing.",
  checksThatAToolIsInItsRackSlot:
    "Checks that a tool is in its rack slot on machines with the automatic tool changer; with the Z1's manual tool change it does nothing.",
  clearAlarm: "Clear alarm",
  clearG92Offset: "Clear G92 offset",
  clearHeightGrid: "Clear height grid",
  clearHomedState: "Clear homed state",
  clearRoutineState: "Clear routine state",
  clearsTheAlarmHaltStateAfterM112ALimit:
    "Clears the alarm (halt) state after M112, a limit, a failed probe or another error; outside an alarm it does nothing. The position may be lost, so the machine should be homed.",
  clearsTheG92Offset: "Clears the G92 offset.",
  clearsTheG92OffsetLikeG921RatherThan:
    "Clears the G92 offset, like G92.1, rather than keeping it for later.",
  clearsTheHomedStateOfTheAxesNamedOr:
    "Clears the homed state of the axes named, or of all axes without words; playback and routines that need homing then refuse until the machine is homed.",
  clearsTheProbedHeightGridAndTurnsZHeight:
    "Clears the probed height grid and turns Z height compensation off.",
  clockwiseArc: "Clockwise arc",
  confirmToolInstalled: "Confirm tool installed",
  confirmsTheNewToolIsInstalledAndEndsThe:
    "Confirms the new tool is installed and ends the manual tool-change wait. On machines with the automatic tool changer it releases the tool instead.",
  constantSurfaceSpeed: "Constant surface speed",
  coolantOff: "Coolant off",
  copiesCanNode1sDigitalInputsToItsOutputs:
    "Copies CAN node 1's digital inputs to its outputs, holds them for 10 s while the controller waits, then clears them.",
  counterClockwiseArc: "Counter-clockwise arc",
  cutsAClockwiseArcInTheSelectedPlaneTo:
    "Cuts a clockwise arc in the selected plane to X Y Z at feed F, centred at the I J K offsets from its start; a change along the third axis makes a helix. R (radius) arcs are not supported: the centre comes only from I, J and K.",
  cutsACounterClockwiseArcInTheSelectedPlane:
    "Cuts a counter-clockwise arc in the selected plane to X Y Z at feed F, centred at the I J K offsets from its start; a change along the third axis makes a helix. R (radius) arcs are not supported: the centre comes only from I, J and K.",
  cutterCompensationLeft: "Cutter compensation left",
  cutterCompensationOff: "Cutter compensation off",
  cutterCompensationRight: "Cutter compensation right",
  deleteSavedHeightGrid: "Delete saved height grid",
  deleteSavedSettings: "Delete saved settings",
  disableAllMotors: "Disable all motors",
  disableMotors: "Disable motors",
  disableOverrides: "Disable overrides",
  displayMessage: "Display message",
  drillingCycle: "Drilling cycle",
  drillingWithDwell: "Drilling with dwell",
  dwell: "Dwell",
  dwellTimeOrParameter: "Dwell time or parameter",
  enableMotors: "Enable motors",
  enableOverrides: "Enable overrides",
  endFileUpload: "End file upload",
  endOfProgram: "End of program",
  endsAutoBedCleaning: "Ends auto bed cleaning.",
  endsAutoBlowing: "Ends auto blowing.",
  endsLaserTestMode: "Ends laser test mode.",
  endsTheProgramLikeM2AsTheZ1Runs:
    "Ends the program like M2, as the Z1 runs in grbl mode: stops the spindle and returns to G54, absolute distances and a 100% feed override. Lines after it still run.",
  endsTheProgramStopsTheSpindleM5AndReturns:
    "Ends the program: stops the spindle (M5) and returns to G54, absolute distances and a 100% feed override. It does not stop playback, so lines after it still run.",
  endsVacuumModeSwitchingTheExtendOutPortOff:
    "Ends vacuum mode, switching the extend-out port off if the spindle runs.",
  entersLaserModeChangesToTheLaserModuleM6:
    "Enters laser mode: changes to the laser module (M6 T8888), applies its offset (G92.5) and runs the cabinet fan at 40%. M3 and M5 then switch the laser, and S on G1 to G3 sets its power (0 to 1).",
  entersLaserModeLikeM321ButWithoutTheTool:
    "Enters laser mode like M321, but without the tool change and the laser offset.",
  entersTheManualToolChangeWaitBeepsReportsThe:
    "Enters the manual tool-change wait: beeps, reports the waiting state and holds a running tool change until the tool is confirmed with M490.2 or the button. On machines with the automatic tool changer it clamps the tool instead.",
  eraseStoredToolData: "Erase stored tool data",
  exactPathMode: "Exact path mode",
  exactStopMode: "Exact stop mode",
  extendOutPortOff: "Extend-out port off",
  extendOutPortOn: "Extend-out port on",
  fanOff: "Fan off",
  feedPerMinute: "Feed per minute",
  feedPerRevolution: "Feed per revolution",
  feedRate: "Feed rate",
  floodCoolantOn: "Flood coolant on",
  fromAboveATouchBlockProbesDownAndSets:
    "From above a touch block, probes down and sets work Z to H (the block height, 9 by default), then probes toward -X and -Y and sets work X0 and Y0 at the touched faces, allowing for the tool diameter D (3.175 by default).",
  givesG4ItsDwellInSecondsAndOtherCodes:
    "Gives G4 its dwell in seconds, and other codes their parameter, such as the coordinate system G10 sets.",
  goToAnchor1: "Go to anchor 1",
  goToAnchor2: "Go to anchor 2",
  goToClearancePosition: "Go to clearance position",
  goToMachinePosition: "Go to machine position",
  goToWorkOrigin: "Go to work origin",
  goToWorkPosition: "Go to work position",
  haltsAtOnceStoppingMotionAndTheSpindleM999:
    "Halts at once, stopping motion and the spindle. M999 clears the alarm, after which the machine should be homed.",
  haltsWithProbeDeadOrNotSetUnlessThe:
    "Halts with 'Probe dead or not set' unless the probe triggered within the last 10 seconds, as it does when measured on the tool setter.",
  heaterPidAutotune: "Heater PID autotune",
  highSpeedPeckDrilling: "High-speed peck drilling",
  homeAxes: "Home axes",
  homeOffsetFromPosition: "Home offset from position",
  homesTheAxesNamedOrWithoutWordsAllAxes:
    "Homes the axes named, or without words all axes with switches (X Y Z, and A when the rotary axis is enabled), Z first. X, Y and Z home to their maximum ends, where machine coordinates are 0, so positions inside the travel are negative.",
  inLaserModeSetsTheG92OffsetToThe:
    "In laser mode, sets the G92 offset to the laser head's offset from the spindle (X 0, Y 0, Z -7 by default); outside laser mode it does nothing.",
  inchUnits: "Inch units",
  initialiseSdCard: "Initialise SD card",
  insideCornerBackLeft: "Inside corner, back left",
  insideCornerBackRight: "Inside corner, back right",
  insideCornerFrontLeft: "Inside corner, front left",
  insideCornerFrontRight: "Inside corner, front right",
  inverseTimeFeed: "Inverse time feed",
  laserModeOff: "Laser mode off",
  laserModeOffKeepOffset: "Laser mode off, keep offset",
  laserModeOn: "Laser mode on",
  laserModeOnNoChange: "Laser mode on, no change",
  laserPowerScale: "Laser power scale",
  laserTestOff: "Laser test off",
  laserTestOn: "Laser test on",
  leavesLaserModeLikeM322ButKeepsTheG92:
    "Leaves laser mode like M322, but keeps the G92 offset.",
  leavesLaserModeOnceQueuedMovesFinishSwitchesThe:
    "Leaves laser mode once queued moves finish: switches the laser output off and clears the G92 offset (G92.1).",
  letsProgramPlaybackToolMeasuringLeveling3dProbingAnd:
    "Lets program playback, tool measuring, leveling, 3D probing and bed cleaning run without homing, until M887 or a restart; its reply reads 'Home Check Enabled'.",
  liftsZToTheClearanceHeightThenMovesTo:
    "Lifts Z to the clearance height, then moves to the clearance position in machine coordinates, as G28 does.",
  liftsZToTheClearanceHeightThenMovesToV2:
    "Lifts Z to the clearance height, then moves to work X0 Y0 (and A0, first wrapping A within one turn).",
  liftsZToTheClearanceHeightThenMovesToV3:
    "Lifts Z to the clearance height, then moves to anchor 1 (machine X -192.4 Y -194.3 by default).",
  liftsZToTheClearanceHeightThenMovesToV4:
    "Lifts Z to the clearance height, then moves to anchor 2 (X 88.5, Y 45 from anchor 1 by default).",
  liftsZToTheClearanceHeightThenMovesToV5:
    "Lifts Z to the clearance height, then moves to the work position X Y (both required) and turns A to the A given.",
  liftsZToTheClearanceHeightThenMovesToV6:
    "Lifts Z to the clearance height, then moves to the machine position X Y (both required) and turns A to the A given.",
  lightOff: "Light off",
  lightOn: "Light on",
  lineNumber: "Line number",
  linearMoveAtFeed: "Linear move at feed",
  listSdCardFiles: "List SD card files",
  loadHeightGrid: "Load height grid",
  loadSavedSettings: "Load saved settings",
  manualToolChangeToTWhichMustBeOn:
    "Manual tool change to T, which must be on the same block (M6 alone does nothing): stops the spindle, lifts to the clearance height, goes to the change position and beeps, waits until the tool is confirmed (M490.2 or the button), then measures it on the tool setter and returns above where it started. Nothing happens when T is already the active tool.",
  markAutoLevelingStep: "Mark auto-leveling step",
  markMarginTraceStep: "Mark margin trace step",
  markProbingStep: "Mark probing step",
  markToolChangeStep: "Mark tool change step",
  markToolDropStep: "Mark tool drop step",
  markToolMeasuringStep: "Mark tool measuring step",
  measureToolLength: "Measure tool length",
  measuresTheActiveToolOnTheToolSetterA:
    "Measures the active tool on the tool setter (a fast, then a slow G38.6 touch) and applies its tool length offset, lifting to the clearance height first and returning above its start after. It needs homing.",
  millimetreUnits: "Millimetre units",
  mistCoolantOn: "Mist coolant on",
  moveInMachineCoordinates: "Move in machine coordinates",
  movesAlongXInMmOrInchesAfterG20:
    "Moves along X in mm, or inches after G20: to a position in G90, by a distance in G91.",
  movesAlongYInMmOrInchesAfterG20:
    "Moves along Y in mm, or inches after G20: to a position in G90, by a distance in G91.",
  movesAlongZInMmOrInchesAfterG20:
    "Moves along Z in mm, or inches after G20: to a position in G90, by a distance in G91.",
  movesByTheRelativeXYZGivenAt:
    "Moves by the relative X Y Z given at F mm/min until the probe loses contact, then reports [PRB:x,y,z:1]. Halts with an alarm if contact is never lost or there is none at the start.",
  movesByTheXYZGivenAlwaysRelative:
    "Moves by the X Y Z given (always relative distances, in mm) at F mm/min until the probe touches, then reports [PRB:x,y,z:1] in machine coordinates. Halts with an alarm if nothing is touched or the probe is already touching at the start.",
  movesInAStraightLineAtFeedFIn:
    "Moves in a straight line at feed F in mm/min, 1000 until an F is given; F stays in effect. In laser mode S sets the laser power (0 to 1) for the move.",
  movesInAStraightLineAtTheRapidRate:
    "Moves in a straight line at the rapid rate, 2000 mm/min by default, within each axis's maximum rate. An F on a G0 block sets the rapid rate for later G0 moves, not the feed.",
  movesTheG0OrG1OnItsBlockOr:
    "Moves the G0 or G1 on its block (or the current motion mode, with none) in machine coordinates, absolute and without work offsets; machine X, Y and Z are 0 at the homed corner and negative inside the travel. Other G codes after it on the block, apart from G90 and G91, void the rest of the block.",
  movesZByTheRelativeDistanceGivenAtF:
    "Moves Z by the relative distance given at F mm/min until the tool setter triggers, then reports [PRB:x,y,z:1]; halts with an alarm if it does not. Tool changes use it to measure tool length.",
  n4thAxisAngle: "4th axis angle",
  notHandledAnSOnTheM3BlockIs:
    "Not handled: an S on the M3 block is taken as rpm, not as a surface speed.",
  notHandledButFeedsAreAlwaysInUnitsPer:
    "Not handled, but feeds are always in units per minute, so nothing changes.",
  notHandledButSpindleSpeedsAreAlwaysInRpm:
    "Not handled, but spindle speeds are always in rpm, so nothing changes.",
  notHandledCannedCyclesAreNotAvailableOnThe:
    "Not handled: canned cycles are not available on the Z1, as its configuration leaves the drilling-cycle module disabled, so the block does not move. Later blocks with only X and Y move in the last G0 to G3 mode instead of drilling.",
  notHandledCannedCyclesAreNotAvailableOnTheV2:
    "Not handled: canned cycles are not available on the Z1, as its configuration leaves the drilling-cycle module disabled, so there is nothing to cancel and the block changes nothing.",
  notHandledCannedCyclesAreNotAvailableOnTheV3:
    "Not handled: canned cycles are not available on the Z1, as its configuration leaves the drilling-cycle module disabled, so the block changes nothing.",
  notHandledCornersAlwaysBlendByJunctionDeviationM205:
    "Not handled: corners always blend by junction deviation (M205), and P and Q are ignored.",
  notHandledEachToolsLengthOffsetComesFromMeasuring:
    "Not handled: each tool's length offset comes from measuring it on the tool setter after a change, and H is ignored. A Z on the same block is not moved to.",
  notHandledFStaysInUnitsPerMinuteSo:
    "Not handled: F stays in units per minute, so inverse-time F values are taken as feeds.",
  notHandledFStaysInUnitsPerMinuteSoV2:
    "Not handled: F stays in units per minute, so per-revolution F values are taken as feeds per minute.",
  notHandledNoCoolantOrAirOutputIsConfigured:
    "Not handled: no coolant or air output is configured on the Z1, so nothing switches.",
  notHandledNoCoolantOutputIsConfiguredOnThe:
    "Not handled: no coolant output is configured on the Z1, so nothing switches.",
  notHandledNoCoolantOutputIsConfiguredOnTheV2:
    "Not handled: no coolant output is configured on the Z1, so nothing changes.",
  notHandledSoTheProgramDoesNotStopHere:
    "Not handled, so the program does not stop here. M600 pauses a playing program instead.",
  notHandledSoTheProgramDoesNotStopHereV2:
    "Not handled, so the program does not stop here.",
  notHandledSoTheSpindleDoesNotStartOnly:
    "Not handled, so the spindle does not start. Only M3 starts it, clockwise.",
  notHandledSubprogramsAreNotSupportedSoTheBlock:
    "Not handled: subprograms are not supported, so the block does nothing.",
  notHandledTheFeedAndSpindleOverridesM220M223:
    "Not handled: the feed and spindle overrides (M220, M223) always apply.",
  notHandledTheFeedAndSpindleOverridesM220M223V2:
    "Not handled: the feed and spindle overrides (M220, M223) stay in effect.",
  notHandledTheToolLengthOffsetMeasuredAtThe:
    "Not handled: the tool length offset measured at the last tool change stays in effect.",
  notHandledTheZ1AlwaysBlendsCornersByJunction:
    "Not handled: the Z1 always blends corners by junction deviation (M205), so the block changes nothing.",
  notHandledTheZ1HasNoBoringCyclesSo:
    "Not handled: the Z1 has no boring cycles, so the block does not move.",
  notHandledTheZ1HasNoCutterRadiusCompensation:
    "Not handled: the Z1 has no cutter radius compensation, so the tool always follows the programmed path and the block changes nothing.",
  notHandledTheZ1HasNoTappingCycleSo:
    "Not handled: the Z1 has no tapping cycle, so the block does not move.",
  notHandledTheZ1sFansAreSwitchedWithM801:
    "Not handled: the Z1's fans are switched with M801, M802, M811 and M812.",
  notHandledThereAreNoSubprogramsToReturnFrom:
    "Not handled: there are no subprograms to return from, so the block does nothing.",
  notHandledThereIsNoCutterRadiusCompensationSo:
    "Not handled: there is no cutter radius compensation, so the path is cut as programmed, without the offset D asks for.",
  numbersALineTheZ1SkipsAWholeLine:
    "Numbers a line. The Z1 skips a whole line that starts with one, so line numbers are removed before a program is sent.",
  offsetCurrentPosition: "Offset current position",
  offsetsAnArcsCentreAlongXFromItsStart:
    "Offsets an arc's centre along X from its start. Arcs in G17 and G18 use it.",
  offsetsAnArcsCentreAlongYFromItsStart:
    "Offsets an arc's centre along Y from its start. Arcs in G17 and G19 use it.",
  offsetsAnArcsCentreAlongZFromItsStart:
    "Offsets an arc's centre along Z from its start. Arcs in G18 and G19 use it.",
  offsetsTheActiveWorkCoordinatesSoTheCurrentPosition:
    "Offsets the active work coordinates so the current position reads as the X Y Z A B given; G92 alone clears the offset. The offset is lost at restart.",
  onceQueuedMovesFinishSetsTheSpindleSpeedControllers:
    "Once queued moves finish, sets the spindle speed controller's P, I and D terms and reports them; the values are lost at restart.",
  onceQueuedMovesFinishStartsTheSpindleClockwiseAt:
    "Once queued moves finish, starts the spindle clockwise at S rpm (without S at the last speed, 10000 after startup) and, if it was off, waits 8 s before the next move. Halts unless a cutting tool T1 to T999 is active; an S on a block without M3 does not change the speed.",
  onceQueuedMovesFinishStopsTheSpindleAndWaits:
    "Once queued moves finish, stops the spindle and waits 4 s before the next move; vacuum mode's extend-out port and blowing mode's fan go off with it. In laser mode it switches the laser off instead.",
  onceQueuedMovesFinishSwitchesOffAllStepperMotors:
    "Once queued moves finish, switches off all stepper motors.",
  onceQueuedMovesFinishSwitchesOffTheMotorsNamed:
    "Once queued moves finish, switches off the motors named (X Y Z A B), or all of them without words.",
  optionalStop: "Optional stop",
  outsideCornerBackLeft: "Outside corner, back left",
  outsideCornerBackRight: "Outside corner, back right",
  outsideCornerFrontLeft: "Outside corner, front left",
  outsideCornerFrontRight: "Outside corner, front right",
  parkAtClearancePosition: "Park at clearance position",
  parksRatherThanHomesLiftsZToTheClearance:
    "Parks rather than homes: lifts Z to the clearance height, then moves X and Y to the clearance position, in machine coordinates (Z -1, X -11.6, Y -14.6 by default). Axis words on its block are ignored; G28.2 homes.",
  pathBlending: "Path blending",
  pauseProgram: "Pause program",
  pausesAPlayingProgramOnceItsQueuedMovesFinish:
    "Pauses a playing program once its queued moves finish, saving its work position and modal state, and leaves the spindle as it is. It does nothing when no program is playing.",
  peckDrilling: "Peck drilling",
  pocketCentre: "Pocket centre",
  powersAllStepperMotorsHoldingTheirPositions:
    "Powers all stepper motors, holding their positions.",
  printHeightGrid: "Print height grid",
  printsTheActiveToolTheReferenceAndCurrentTool:
    "Prints the active tool, the reference and current tool lengths and the tool length offset.",
  printsTheCurrentHeightGrid: "Prints the current height grid.",
  printsTheCurrentMotionHomingProbeGridAndTemperature:
    "Prints the current motion, homing, probe, grid and temperature settings as the codes that set them.",
  printsTheToolNumberToolLengthValuesAndG54:
    "Prints the tool number, tool length values and G54 offsets saved in EEPROM.",
  printsTheToolSetterAndToolRackPositions:
    "Prints the tool setter and tool rack positions.",
  probeAwayFromWork: "Probe away from work",
  probeAwayNoAlarm: "Probe away, no alarm",
  probeChargerOff: "Probe charger off",
  probeChargerOn: "Probe charger on",
  probeGridAndCompensate: "Probe grid and compensate",
  probeGridAsG32: "Probe grid, as G32",
  probeLaserOff: "Probe laser off",
  probeLaserOn: "Probe laser on",
  probeLaserOnTimed: "Probe laser on, timed",
  probeToolSetter: "Probe tool setter",
  probeTowardNoAlarm: "Probe toward, no alarm",
  probeTowardWork: "Probe toward work",
  probesAGridOfIByJPointsAt:
    "Probes a grid of I by J points (at least 5 by 5, 15 by default) over X by Y mm from the current position, with the probe H above the surface, and prints the height differences. Height compensation stays off.",
  probesARectangularHeightGridAndTurnsOnZ:
    "Probes a rectangular height grid and turns on Z height compensation, exactly as G32 does.",
  probesARectangularHeightGridAndTurnsOnZV2:
    "Probes a rectangular height grid and turns on Z height compensation from it: with R1 the grid starts at the current position offset by X Y, otherwise at machine X Y; A and B are its size, I and J the points along each side (225 points at most) and H the height the probe travels at above the first touch. Outside the grid Z is not compensated.",
  probesAwayLikeG384MovingByTheRelative:
    "Probes away like G38.4, moving by the relative X Y Z given until the probe loses contact, but without the alarm when contact is not lost. It still halts if there is no contact at the start.",
  probesLikeG382MovingByTheRelativeX:
    "Probes like G38.2, moving by the relative X Y Z given at F mm/min until the probe touches, but without the alarm when nothing is touched. It still halts if the probe is already touching at the start.",
  probesStraightDownAtFMmMin90By:
    "Probes straight down at F mm/min (90 by default) for up to 200 mm and reports how far it went, then returns to its start. With Z it stays at the touch and sets that point as the Z given (through G92); R1 probes upward.",
  probingAndLevelingRoutines: "Probing and leveling routines",
  programStop: "Program stop",
  rapidMove: "Rapid move",
  readAsG90AsTheFirmwareIgnoresTheSubcode:
    "Read as G90, as the firmware ignores the subcode: it selects absolute distance mode. Arc centres are always relative to the arc's start.",
  readAsG91AsTheFirmwareIgnoresTheSubcode:
    "Read as G91, as the firmware ignores the subcode: it switches X Y Z to relative distance mode, so later absolute coordinates are taken as distances. Arc centres are always relative to the arc's start.",
  readCanNodeBaudRate: "Read CAN node baud rate",
  readCanNodeId: "Read CAN node ID",
  readCanNodeInputs: "Read CAN node inputs",
  readCanNodeOutputs: "Read CAN node outputs",
  readsACanopenNodesBaudRateNSelectsThe:
    "Reads a CANopen node's baud rate; N selects the node.",
  readsACanopenNodesDigitalInputsNSelectsThe:
    "Reads a CANopen node's digital inputs; N selects the node.",
  readsACanopenNodesDigitalOutputsNSelectsThe:
    "Reads a CANopen node's digital outputs; N selects the node.",
  readsACanopenNodesIdNSelectsTheNode:
    "Reads a CANopen node's ID; N selects the node, otherwise the configured one.",
  readsXYZArcOffsetsAndFeedsIn:
    "Reads X Y Z, arc offsets and feeds in inches until G21. Probing distances (G38) and the firmware's routine parameters stay in millimetres.",
  readsXYZArcOffsetsAndFeedsInV2:
    "Reads X Y Z, arc offsets and feeds in millimetres, the default.",
  relativeArcCentresReadAsG91: "Relative arc centres, read as G91",
  relativeDistanceModeXYZAAreDistances:
    "Relative distance mode: X Y Z A are distances from the current position. G53 moves stay absolute, and G38 probe distances are always relative.",
  relativeDistances: "Relative distances",
  relativeExtruderMode: "Relative extruder mode",
  reportCabinetTemperature: "Report cabinet temperature",
  reportCanBusStatus: "Report CAN bus status",
  reportCompensatedPosition: "Report compensated position",
  reportFirmwareVersion: "Report firmware version",
  reportHomedState: "Report homed state",
  reportLiveMachinePosition: "Report live machine position",
  reportLiveWorkPosition: "Report live work position",
  reportMotorPositions: "Report motor positions",
  reportPlannedMachinePosition: "Report planned machine position",
  reportPlayProgress: "Report play progress",
  reportSettings: "Report settings",
  reportSpindleSpeed: "Report spindle speed",
  reportSpindleTemperature: "Report spindle temperature",
  reportSwitchStates: "Report switch states",
  reportWorkPosition: "Report work position",
  reportsHowManyBytesOfThePlayingProgramHave:
    "Reports how many bytes of the playing program have been read (SD printing byte n/m), or that none is playing.",
  reportsTheCanopenBusStatusWhetherItIsEnabled:
    "Reports the CANopen bus status: whether it is enabled and ready, its bit rate, node ID, role and frame counts.",
  reportsTheCommandedXYZPositionInWork:
    "Reports the commanded X Y Z position in work coordinates (C: X Y Z).",
  reportsTheElectronicsCabinetsTemperatureOnTheZ1It:
    "Reports the electronics cabinet's temperature; on the Z1 it does not switch a fan.",
  reportsTheFirmwaresNameVersionBuildDateAndCapabilities:
    "Reports the firmware's name, version, build date and capabilities.",
  reportsTheLastPlannedMachinePositionBeforeHeightCompensation:
    "Reports the last planned machine position, before height compensation.",
  reportsTheLastPlannedMachinePositionIncludingHeightCompensation:
    "Reports the last planned machine position including height compensation.",
  reportsTheLiveXYZAndAB:
    "Reports the live X Y Z (and A B) position in machine coordinates.",
  reportsTheLiveXYZPositionInWork:
    "Reports the live X Y Z position in work coordinates, read back from the motors.",
  reportsTheMotorsLivePositionsXYZA:
    "Reports the motors' live positions (X Y Z A B).",
  reportsTheSpindleMotorsTemperatureAsMTemperature:
    "Reports the spindle motor's temperature, as M:temperature.",
  reportsTheSpindlesStateMeasuredAndTargetRpmAnd:
    "Reports the spindle's state, measured and target rpm and PWM output.",
  reportsTheStatesOfTheHomingSwitchesAndOf:
    "Reports the states of the homing switches and of the probe input.",
  reportsWhetherEachAxisWithAHomingSwitchIs:
    "Reports whether each axis with a homing switch is homed, as X:1 Y:1 Z:1 A:0.",
  requireHomingAgain: "Require homing again",
  resetSdFile: "Reset SD file",
  restoreModalState: "Restore modal state",
  restoresTheFeedAndRapidRatesDistanceModeUnits:
    "Restores the feed and rapid rates, distance mode, units and work coordinate system saved by M120.",
  resumeProgram: "Resume program",
  resumesAProgramPausedByM600MovesStraightBack:
    "Resumes a program paused by M600: moves straight back to the saved work position with G1 at 1000 mm/min, restores the modal state and continues.",
  retractToInitialZ: "Retract to initial Z",
  retractToRPlane: "Retract to R plane",
  returnFromSubprogram: "Return from subprogram",
  runConsoleCommand: "Run console command",
  runsTheElectronicsCabinetFanAtSPercent30:
    "Runs the electronics cabinet fan at S percent (30 without S) at once, without waiting for queued moves. The fan's temperature control also switches it.",
  runsTheFirmwaresProbingFromThePathOriginX:
    "Runs the firmware's probing from the path origin X Y in work coordinates, changing to the probe (T0) first when another tool is in: C D trace the margin to that corner, O F probe Z at that offset from X Y and set work Z0 there (O without F probes the rotary axis instead), and A B I J H level a grid of that size, points and height. P then returns above X Y at the clearance height.",
  runsTheRestOfTheBlockAsAConsole:
    "Runs the rest of the block as a console command, lowercased (M1000 VERSION runs version).",
  runsTheSpindleFanAtSPercent50Without:
    "Runs the spindle fan at S percent (50 without S) at once, without waiting for queued moves. The spindle's temperature control also switches it.",
  sameAsM370ClearsTheProbedHeightGridAnd:
    "Same as M370: clears the probed height grid and turns Z height compensation off.",
  sameAsM493TakesTheLastProbeTouchAs:
    "Same as M493: takes the last probe touch as the active tool's measured length and sets the tool length offset from the reference tool's, saving it in EEPROM.",
  sameAsM496LiftsZToTheClearanceHeight:
    "Same as M496: lifts Z to the clearance height, then moves to the clearance position in machine coordinates.",
  saveHeightGrid: "Save height grid",
  saveModalState: "Save modal state",
  saveSettings: "Save settings",
  saveSettingsToFile: "Save settings to file",
  savesTheFeedAndRapidRatesDistanceModeUnits:
    "Saves the feed and rapid rates, distance mode, units and work coordinate system for M121 to restore.",
  scalesTheLaserPowerToSPercentWithoutS:
    "Scales the laser power to S percent; without S it reports the scale.",
  scalesTheSpeedOfEveryMovePlannedAfterIt:
    "Scales the speed of every move planned after it, rapids included, to S percent (10 to 1000); without S it reports the factor. M2 and M30 reset it to 100.",
  scalesTheSpindleSpeedToSPercent50To:
    "Scales the spindle speed to S percent (50 to 200).",
  scanBedHeights: "Scan bed heights",
  selectAndPlaySdFile: "Select and play SD file",
  selectSdFile: "Select SD file",
  selectsTheToolThatM6ChangesTo: "Selects the tool that M6 changes to.",
  selectsTheXyPlaneForArcsTheDefaultCentres:
    "Selects the XY plane for arcs, the default: centres come from I and J, and G2 turns clockwise as seen from +Z.",
  selectsTheXzPlaneForArcsWhichThenTake:
    "Selects the XZ plane for arcs, which then take their centre from I and K. G2 turns clockwise as seen from +Y.",
  selectsTheYzPlaneForArcsWhichThenTake:
    "Selects the YZ plane for arcs, which then take their centre from J and K. G2 turns clockwise as seen from +X.",
  selectsWorkCoordinateSystem1TheDefaultAndThe:
    "Selects work coordinate system 1, the default and the one M2 and M30 return to. Its offsets are kept across restarts.",
  selectsWorkCoordinateSystem2G10P2ItsOffsets:
    "Selects work coordinate system 2 (G10 P2). Its offsets are lost at restart.",
  selectsWorkCoordinateSystem3G10P3ItsOffsets:
    "Selects work coordinate system 3 (G10 P3). Its offsets are lost at restart.",
  selectsWorkCoordinateSystem4G10P4ItsOffsets:
    "Selects work coordinate system 4 (G10 P4). Its offsets are lost at restart.",
  selectsWorkCoordinateSystem5G10P5ItsOffsets:
    "Selects work coordinate system 5 (G10 P5). Its offsets are lost at restart.",
  selectsWorkCoordinateSystem6G10P6ItsOffsets:
    "Selects work coordinate system 6 (G10 P6). Its offsets are lost at restart.",
  selectsWorkCoordinateSystem7G10P7ItsOffsets:
    "Selects work coordinate system 7 (G10 P7). Its offsets are lost at restart.",
  selectsWorkCoordinateSystem8G10P8ItsOffsets:
    "Selects work coordinate system 8 (G10 P8). Its offsets are lost at restart.",
  selectsWorkCoordinateSystem9G10P9ItsOffsets:
    "Selects work coordinate system 9 (G10 P9). Its offsets are lost at restart.",
  sendCanFrame: "Send CAN frame",
  sendsARawCanFrameXTheIdentifierL:
    "Sends a raw CAN frame: X the identifier, L the length (up to 8) and A to H the data bytes.",
  serviceCheckOfTheToolChangeMotorDrivesIt:
    "Service check of the tool-change motor: drives it until its sensor input trips, then partly back. On machines with the automatic tool changer it homes the collet instead.",
  setAcceleration: "Set acceleration",
  setActiveTool: "Set active tool",
  setActuatorPositions: "Set actuator positions",
  setCanNodeBaudRate: "Set CAN node baud rate",
  setCanNodeId: "Set CAN node ID",
  setCanNodeOutputs: "Set CAN node outputs",
  setEndstopTrims: "Set endstop trims",
  setG92OffsetDirectly: "Set G92 offset directly",
  setHomeOffsets: "Set home offsets",
  setJunctionDeviation: "Set junction deviation",
  setMachinePosition: "Set machine position",
  setMaximumAxisSpeeds: "Set maximum axis speeds",
  setMaximumMotorRates: "Set maximum motor rates",
  setMoveSegmentation: "Set move segmentation",
  setPositionAsHomed: "Set position as homed",
  setProbeOffsets: "Set probe offsets",
  setProbeParameters: "Set probe parameters",
  setSpindlePid: "Set spindle PID",
  setStepsPerMm: "Set steps per mm",
  setWorkOffsets: "Set work offsets",
  setsACanopenNodesBaudRateToXGiven:
    "Sets a CANopen node's baud rate to X, given in bits per second or as a rate code; N selects the node.",
  setsACanopenNodesDigitalOutputsToTheBit:
    "Sets a CANopen node's digital outputs to the bit mask X; N selects the node.",
  setsACanopenNodesIdToX1To:
    "Sets a CANopen node's ID to X (1 to 127), applied once the device is power-cycled; N selects the node.",
  setsEachMotorsMaximumRateInMmSDegrees:
    "Sets each motor's maximum rate in mm/s (degrees per second for A); without words it reports them. The values are lost at restart.",
  setsEndstopTrimsOnDeltaAndScaraMachinesThe:
    "Sets endstop trims on delta and SCARA machines; the Z1 is Cartesian, so nothing changes.",
  setsHomeOffsetsForXYZAAdded:
    "Sets home offsets for X Y Z A, added to where each axis reads after homing; they apply at the next homing.",
  setsHowMovesAreCutIntoSegmentsSSegments:
    "Sets how moves are cut into segments: S segments per second, or U millimetres per segment (5 by default). The values are lost at restart.",
  setsOrShowsTheThermistorSettingsOfTheTemperature:
    "Sets or shows the thermistor settings of the temperature sensor S selects: B the beta value, R and X a resistance and its temperature, I J K Steinhart-Hart coefficients, P a predefined table. The values are lost at restart.",
  setsTheAccelerationInMmSSForAll:
    "Sets the acceleration in mm/s²: S for all moves, X Y Z A B for single axes. The values are lost at restart.",
  setsTheActiveToolNumberToTWithoutChanging:
    "Sets the active tool number to T without changing tools, saving it in EEPROM; T-1 means no tool. T9999 also switches the probe laser on, any other tool switches it off.",
  setsTheCorneringJunctionDeviationXASeparateOne:
    "Sets the cornering junction deviation (X), a separate one for Z-only moves (Z) and the minimum planner speed in mm/s (S).",
  setsTheExtruderDistanceModeToAbsoluteTheZ1:
    "Sets the extruder distance mode to absolute; the Z1 has no extruder, so nothing changes.",
  setsTheExtruderDistanceModeToRelativeTheZ1:
    "Sets the extruder distance mode to relative; the Z1 has no extruder, so nothing changes.",
  setsTheFeedRateOfG1G2AndG3:
    "Sets the feed rate of G1, G2 and G3 moves in mm/min, or in/min after G20. It stays until another F sets it.",
  setsTheG92OffsetToTheXYZ:
    "Sets the G92 offset to the X Y Z A B given, rather than from the current position.",
  setsTheHomeOffsetsSoTheCurrentPositionReads:
    "Sets the home offsets so the current position reads as the X Y Z given, applied at the next homing; each axis must be homed first.",
  setsTheMachinePositionOfTheXYZ:
    "Sets the machine position of the X Y Z (and A) given without moving or marking the axes homed. For A, S wraps the reading into one turn, and R turns A within one turn to the given work angle.",
  setsTheMaximumXYAndZSpeedsIn:
    "Sets the maximum X, Y and Z speeds in mm/s, S limiting the combined speed; without words it reports them. The values are lost at restart.",
  setsTheMotorPositionsOfTheXYZ:
    "Sets the motor positions of the X Y Z given without moving and marks those axes homed; on the Z1 this matches G28.3 for X, Y and Z.",
  setsTheProbesSlowSFastKAndReturn:
    "Sets the probe's slow (S), fast (K) and return (R) feeds in mm/s, its maximum travel Z, probe height H, dwell before probing D in seconds and the unexpected-trigger guard Q (0 or 1); I inverts the probe input. The values are lost at restart.",
  setsTheProbesXYZOffsetFromThe:
    "Sets the probe's X Y Z offset from the spindle, which grid probing allows for; the values are lost at restart.",
  setsTheSpindleSpeedInRpmOnItsOwn:
    "Sets the spindle speed in rpm, on its own or with M3. Beside other codes it is their value, such as M220's percentage or M851's duty cycle.",
  setsTheStepsPerMmForXYZ:
    "Sets the steps per mm for X Y Z (per degree for A) and reports them; the values are lost at restart.",
  setsTheXYZAGivenAllTo:
    "Sets the X Y Z A given (all to 0 without words) as the current machine position without moving, and marks those axes homed.",
  setsWorkOffsetsL2ToTheXYZ:
    "Sets work offsets: L2 to the X Y Z A B given, L20 so the current position reads as them, for P1 to P9 (G54 to G59.3) or P0 (the active system); other L values do nothing. Setting Z also makes the current tool the reference for tool length offsets, and only G54's offsets are kept across restarts.",
  showRackPositions: "Show rack positions",
  showStoredToolData: "Show stored tool data",
  showToolOffsets: "Show tool offsets",
  singleZProbe: "Single Z probe",
  skipHomingCheck: "Skip homing check",
  softLimitsOnOrOff: "Soft limits on or off",
  soundsTheBeepersAlarmSignalTwoLongerBeeps:
    "Sounds the beeper's alarm signal, two longer beeps.",
  soundsTheBeepersJobCompleteSignalTwoShortBeeps:
    "Sounds the beeper's job-complete signal, two short beeps.",
  soundsTheBeepersToolChangeSignalThreeShortBeeps:
    "Sounds the beeper's tool-change signal, three short beeps.",
  spindleFanOff: "Spindle fan off",
  spindleFanOn: "Spindle fan on",
  spindleOff: "Spindle off",
  spindleOn: "Spindle on",
  spindleOnCounterClockwise: "Spindle on counter-clockwise",
  spindleSpeedInRpm: "Spindle speed in rpm",
  spindleSpeedOrValue: "Spindle speed or value",
  spindleSpeedOverride: "Spindle speed override",
  startFileUpload: "Start file upload",
  startSdFile: "Start SD file",
  startsLaserTestModeInLaserModeTheLaser:
    "Starts laser test mode: in laser mode the laser fires at its test power (1%) until M324.",
  staticRemovalOff: "Static removal off",
  staticRemovalOn: "Static removal on",
  stopPidAutotune: "Stop PID autotune",
  stopReadingProgram: "Stop reading program",
  stopsAnM303AutotuneWhichHasNothingToTune:
    "Stops an M303 autotune, which has nothing to tune on the Z1.",
  stopsThePlayingProgramFromReadingFurtherLinesWithout:
    "Stops the playing program from reading further lines without saving any state. Neither M24 nor M601 resumes it.",
  storeParkPosition: "Store park position",
  storesTheCurrentXAndYOrTheX:
    "Stores the current X and Y (or the X Y given) as a park position, but nothing uses it: G28 always goes to the clearance position.",
  switchesTheBeeperOffAtOnceWithoutWaitingFor:
    "Switches the beeper off at once, without waiting for queued moves.",
  switchesTheBeeperOnAtOnceWithoutWaitingFor:
    "Switches the beeper on at once, without waiting for queued moves, until M862.",
  switchesTheElectronicsCabinetFanOffAtOnceWithout:
    "Switches the electronics cabinet fan off at once, without waiting for queued moves; its temperature control can switch it on again.",
  switchesTheExtendOutPortExternalExtractorOffAt:
    "Switches the extend-out port (external extractor) off at once, without waiting for queued moves.",
  switchesTheExtendOutPortExtractorOnAndSweeps:
    "Switches the extend-out port (extractor) on and sweeps the bed in machine coordinates at the current height, in rows T mm apart (40 by default) for N passes (1 by default), then switches it off. It needs homing.",
  switchesTheExtendOutPortWhichDrivesTheExternal:
    "Switches the extend-out port, which drives the external extractor, on at S percent (98 without S) at once, without waiting for queued moves.",
  switchesTheProbeLaserTheToolSensorOutputOff:
    "Switches the probe laser (the tool sensor output) off.",
  switchesTheProbeLaserTheToolSensorOutputOn:
    "Switches the probe laser (the tool sensor output) on; it goes off after 300 s, or sooner once a tool other than T0 is active.",
  switchesTheProbeLaserTheToolSensorOutputOnV2:
    "Switches the probe laser (the tool sensor output) on until M494.2.",
  switchesTheSpindleFanOffAtOnceWithoutWaiting:
    "Switches the spindle fan off at once, without waiting for queued moves; its temperature control can switch it on again.",
  switchesTheToolSensorOutputOffAtOnceWithout:
    "Switches the tool sensor output off at once, without waiting for queued moves.",
  switchesTheToolSensorOutputOnAtOnceWithout:
    "Switches the tool sensor output on at once, without waiting for queued moves; the probe laser (M494) uses this output.",
  switchesTheWirelessProbeChargerOutputOffAtOnce:
    "Switches the wireless probe charger output off at once, without waiting for queued moves.",
  switchesTheWirelessProbeChargerOutputOnAtOnce:
    "Switches the wireless probe charger output on at once, without waiting for queued moves; it is on at startup.",
  switchesTheWorkLightOffAtOnceWithoutWaiting:
    "Switches the work light off at once, without waiting for queued moves.",
  switchesTheWorkLightOnAtOnceWithoutWaiting:
    "Switches the work light on at once, without waiting for queued moves.",
  takesTheLastProbeTouchAsTheActiveTools:
    "Takes the last probe touch as the active tool's measured length and sets the tool length offset from the reference tool's, saving it in EEPROM; tool changes run it after measuring.",
  tappingCycle: "Tapping cycle",
  temperatureSensorSettings: "Temperature sensor settings",
  toolChangerServiceCheck: "Tool changer service check",
  toolLengthOffset: "Tool length offset",
  toolNumber: "Tool number",
  toolSensorOff: "Tool sensor off",
  toolSensorOn: "Tool sensor on",
  touchBlockXyzProbing: "Touch block XYZ probing",
  turnsStaticElectricityRemovalOffTheLaserModulesOutput:
    "Turns static-electricity removal off; the laser module's output goes off unless laser mode is on.",
  turnsStaticElectricityRemovalOnSwitchingTheLaserModules:
    "Turns static-electricity removal on, switching the laser module's power output on.",
  turnsThe4thAxisModuleToAnAngleIn:
    "Turns the 4th axis module to an angle in degrees, absolute or relative as G90 and G91 set.",
  turnsTheHomingRequirementBackOnAfterM888Its:
    "Turns the homing requirement back on after M888; its reply reads 'Home Check Disabled'.",
  turnsTheSoftLimitsOnS1OrOffS0:
    "Turns the soft limits on (S1) or off (S0); without S it reports them. The Z1's configuration starts with them off.",
  vacuumModeOff: "Vacuum mode off",
  vacuumModeOn: "Vacuum mode on",
  vacuumModeTheExtendOutPortExternalExtractorRuns:
    "Vacuum mode: the extend-out port (external extractor) runs whenever the spindle runs, switching on at once if the spindle already does.",
  waitForMoves: "Wait for moves",
  waitForToolChange: "Wait for tool change",
  waitsForQueuedMovesThenClearsTheRoutineState:
    "Waits for queued moves, then clears the routine state that status reports show. It moves nothing.",
  waitsForQueuedMovesThenShowsTheAutoLeveling:
    "Waits for queued moves, then shows the auto-leveling step in status reports (A:6); M495's leveling sends it. It moves nothing.",
  waitsForQueuedMovesThenShowsTheMarginTrace:
    "Waits for queued moves, then shows the margin-trace step in status reports (A:4); M495's margin trace sends it. It moves nothing.",
  waitsForQueuedMovesThenShowsTheProbingStep:
    "Waits for queued moves, then shows the probing step in status reports (A:5); the Z probe and 3D probing send it. It moves nothing.",
  waitsForQueuedMovesThenShowsTheToolDrop:
    "Waits for queued moves, then shows the tool-drop step in status reports (A:1). It moves nothing.",
  waitsForQueuedMovesThenShowsTheToolMeasuring:
    "Waits for queued moves, then shows the tool-measuring step in status reports (A:3); tool measuring sends it. It moves nothing.",
  waitsForQueuedMovesThenShowsTheToolPick:
    "Waits for queued moves, then shows the tool pick or change step in status reports (A:2); tool changes send it. It moves nothing.",
  waitsForQueuedMovesToFinishThenPausesFor:
    "Waits for queued moves to finish, then pauses for P seconds (decimals allowed) plus S whole seconds. P is in seconds, not milliseconds.",
  waitsUntilEveryQueuedMoveHasFinishedBeforeThe:
    "Waits until every queued move has finished before the next block runs.",
  withThe3dProbeAboveABossTouchesThe:
    "With the 3D probe above a boss, touches the top twice and sets work Z0, then comes down Z beside each side, X and Y out from the start, and sets work X0 Y0 at the boss's centre. It needs homing.",
  withThe3dProbeAboveThePartNearIts:
    "With the 3D probe above the part near its back-left corner, touches the top twice and sets work Z0, then comes down Z beside the left and back sides, touches each twice and sets work X0 Y0 at the corner, allowing for the ball diameter D. X and Y are the distances out from the start (defaults D2 X20 Y20 Z2); it needs homing.",
  withThe3dProbeAboveThePartNearItsV2:
    "With the 3D probe above the part near its back-right corner, touches the top twice and sets work Z0, then comes down Z beside the right and back sides, touches each twice and sets work X0 Y0 at the corner, allowing for the ball diameter D. X and Y are the distances out from the start (defaults D2 X20 Y20 Z2); it needs homing.",
  withThe3dProbeAboveThePartNearItsV3:
    "With the 3D probe above the part near its front-right corner, touches the top twice and sets work Z0, then comes down Z beside the right and front sides, touches each twice and sets work X0 Y0 at the corner, allowing for the ball diameter D. X and Y are the distances out from the start (defaults D2 X20 Y20 Z2); it needs homing.",
  withThe3dProbeAboveThePartNearItsV4:
    "With the 3D probe above the part near its front-left corner, touches the top twice and sets work Z0, then comes down Z beside the left and front sides, touches each twice and sets work X0 Y0 at the corner, allowing for the ball diameter D. X and Y are the distances out from the start (defaults D2 X20 Y20 Z2); it needs homing.",
  withThe3dProbeAboveTheTopBesideA:
    "With the 3D probe above the top beside a pocket's back-left corner, touches the top twice and sets work Z0, then moves in by X and Y, comes down Z, touches the left and back walls twice each and sets work X0 Y0 at the corner, allowing for the ball diameter D. Defaults are D2 X20 Y20 Z2; it needs homing.",
  withThe3dProbeAboveTheTopBesideAV2:
    "With the 3D probe above the top beside a pocket's back-right corner, touches the top twice and sets work Z0, then moves in by X and Y, comes down Z, touches the right and back walls twice each and sets work X0 Y0 at the corner, allowing for the ball diameter D. Defaults are D2 X20 Y20 Z2; it needs homing.",
  withThe3dProbeAboveTheTopBesideAV3:
    "With the 3D probe above the top beside a pocket's front-right corner, touches the top twice and sets work Z0, then moves in by X and Y, comes down Z, touches the right and front walls twice each and sets work X0 Y0 at the corner, allowing for the ball diameter D. Defaults are D2 X20 Y20 Z2; it needs homing.",
  withThe3dProbeAboveTheTopBesideAV4:
    "With the 3D probe above the top beside a pocket's front-left corner, touches the top twice and sets work Z0, then moves in by X and Y, comes down Z, touches the left and front walls twice each and sets work X0 Y0 at the corner, allowing for the ball diameter D. Defaults are D2 X20 Y20 Z2; it needs homing.",
  withThe3dProbeInsideAPocketAtProbing:
    "With the 3D probe inside a pocket at probing depth, touches both X walls and both Y walls, searching up to X and Y each way, and sets work X0 Y0 at the centre, where it stays. It does not touch the top or set Z; it needs homing.",
  workCoordinates1: "Work coordinates 1",
  workCoordinates2: "Work coordinates 2",
  workCoordinates3: "Work coordinates 3",
  workCoordinates4: "Work coordinates 4",
  workCoordinates5: "Work coordinates 5",
  workCoordinates6: "Work coordinates 6",
  workCoordinates7: "Work coordinates 7",
  workCoordinates8: "Work coordinates 8",
  workCoordinates9: "Work coordinates 9",
  wouldAutotuneAHeatersPidLoopForTemperatureSensor:
    "Would autotune a heater's PID loop for temperature sensor E, but the Z1's temperature sensors have no heater, so it only reports status until M304.",
  wouldDeleteTheSavedHeightGridFileButThe:
    "Would delete the saved height grid file, but the Z1 firmware has no SD card file system, so there is none.",
  wouldDeleteTheSdCardsConfigOverrideFileBut:
    "Would delete the SD card's config-override file, but the Z1 firmware has no SD card file system, so there is nothing to delete.",
  wouldEndAnM28UploadWhichCannotStartOn:
    "Would end an M28 upload, which cannot start on the Z1, so it does nothing.",
  wouldGiveAnArcByItsRadiusButThe:
    "Would give an arc by its radius, but the Z1 takes an arc's centre only from I, J and K, so an arc given by R alone has no centre.",
  wouldInitialiseTheSdCardButThatIsCompiled:
    "Would initialise the SD card, but that is compiled out of the Z1 firmware, so nothing happens.",
  wouldListTheSdCardsFilesButTheZ1:
    "Would list the SD card's files, but the Z1 firmware has no SD card file system, so the list is empty.",
  wouldLoadASavedHeightGridButTheZ1s:
    "Would load a saved height grid, but the Z1's two-corner grid mode refuses it with an error.",
  wouldLoadSettingsFromTheSdCardsConfigOverride:
    "Would load settings from the SD card's config-override file, but the Z1 firmware has no SD card file system, so it reports the file not found.",
  wouldOpenAFileOnTheSdCardFor:
    "Would open a file on the SD card for playing, but the Z1 firmware has no SD card file system, so it reports 'file.open failed'.",
  wouldOpenAndPlayAFileOnTheSd:
    "Would open and play a file on the SD card, but the Z1 firmware has no SD card file system, so it reports 'file.open failed'.",
  wouldRewindTheFileSelectedWithM23WithNone:
    "Would rewind the file selected with M23; with none open it reports 'No file loaded'.",
  wouldSaveTheCurrentSettingsToANamedConfig:
    "Would save the current settings to a named config-override file, but the Z1 firmware has no SD card file system, so nothing is saved.",
  wouldSaveTheCurrentSettingsToTheSdCards:
    "Would save the current settings to the SD card's config-override file; it replies 'Settings Stored', but the Z1 firmware has no SD card file system, so nothing is saved.",
  wouldSaveTheHeightGridToTheSdCard:
    "Would save the height grid to the SD card, but the Z1's two-corner grid mode refuses it with an error.",
  wouldShowItsTextOnADisplayPanelWhich:
    "Would show its text on a display panel, which the Z1 firmware does not have, so it only replies ok.",
  wouldStartTheFileSelectedWithM23AsNone:
    "Would start the file selected with M23; as none can be opened on the Z1, nothing starts.",
  wouldWriteTheFollowingLinesToAFileOn:
    "Would write the following lines to a file on the SD card, but the Z1 firmware has no SD card file system, so it reports 'open failed' and the lines run as usual.",
  xPosition: "X position",
  xyPlane: "XY plane",
  xzPlane: "XZ plane",
  yPosition: "Y position",
  yzPlane: "YZ plane",
  zPosition: "Z position",
  zeroesTheToolNumberToolLengthValuesAndG54:
    "Zeroes the tool number, tool length values and G54 offsets saved in EEPROM.",
}
