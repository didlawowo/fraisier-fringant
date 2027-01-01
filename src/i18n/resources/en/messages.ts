/**
 * Texts the domain and the machine code write in English: they stay so in
 * projects, logs and G-code, and `shownText` (../../shown-text.ts) finds their
 * translation here when they are shown. In a template, `{{p0}}` is any text,
 * `{{n0}}` one that starts with a number and `{{k0}}` one translated here too or a code.
 */
export const enMessages = {
  contourOrder: "{{p0}}: Cut the inner contour before the outer contour.",
  aBedSetupEnablesAtMostFixtures:
    "A bed setup enables at most {{p0}} fixtures.",
  aCentralDirectoryRecordHasTheWrongSignature:
    "a central directory record has the wrong signature",
  aCommandGoesToAMachineThatReportsThe:
    "A command goes to a machine that reports the state the command needs.",
  aCommandIsAtMost256Characters: "A command is at most 256 characters.",
  aCommandsValuesStayWithinTheRangesTheMachines:
    "A command's values stay within the ranges the machine's manual controls accept.",
  aCornerLiesTowardsNoQuadrant: "A corner lies towards no quadrant.",
  aCornerOrPocketRoutineLeavesTheProbeOver:
    "A corner or pocket routine leaves the probe over what it found, where coming down can break it.",
  aCutOutDisappearsWhenTheStockIsResized:
    "A cut-out disappears when the stock is resized.",
  aDeviceConnectionIsAlreadyInProgress:
    "A device connection is already in progress.",
  aFile: "a file",
  aFileDialogIsAlreadyOpen: "A file dialog is already open.",
  aFileNameRunsPastTheEndOfThe: "a file name runs past the end of the file",
  aFusionConnectionAttemptIsAlreadyInProgress:
    "A Fusion connection attempt is already in progress.",
  aFusionPresetMustBeAnObject: "A Fusion preset must be an object.",
  aFusionProgramRequestIsAlreadyInProgress:
    "A Fusion program request is already in progress.",
  aGlbMeshNeedsTrianglesAndANormalPer:
    "A GLB mesh needs triangles and a normal per vertex.",
  aGlbNeedsAtLeastOnePart: "A GLB needs at least one part.",
  aGridIsCheckedAgainstTheStockWhichNeeds:
    "A grid is checked against the stock, which needs its size.",
  aGridLargerThanTheStockProbesBesideIt:
    "A grid larger than the stock probes beside it, where there is nothing to measure.",
  aGridPlacedFromTheMachinesFactoryDefaultAnchor:
    "A grid placed from the machine's factory default anchor positions lands wherever the device's own anchors differ from them.",
  aHaltedMachineSaysWhyAsItsKitNames:
    "A halted machine says why, as its kit names the code it reports, and what clears it.",
  aHeaderRunsPastTheEndOfTheFile: "a header runs past the end of the file",
  aHeightMapIsFiledUnderAnotherDevice:
    "A height map is filed under another device.",
  aHeightMapOperationMustContainOneExplicitRectangular:
    "A height-map operation must contain one explicit rectangular G32 grid.",
  aHomeSwitchReadsClosedOnlyWhileItsAxis:
    "A home switch reads closed only while its axis sits at it; away from it, the switch is stuck or held, or its cable is damaged.",
  aHomeSwitchReadsClosedOnlyWhileItsAxisV2:
    "A home switch reads closed only while its axis sits at it. Away from it, the switch is stuck or held, or its cable is damaged.",
  aJobIsRunningOnTheMachineConnectingTo:
    "A job is running on the machine. Connecting to another device disconnects OpenSpindle from it, but the machine keeps running the program. Use Stop first to end it.",
  aJobIsRunningOnTheMachineDisconnectingEnds:
    "A job is running on the machine. Disconnecting ends OpenSpindle's tracking of the job, but the machine keeps running the program. Use Stop first to end it.",
  aLaterProbeGridMeasuresHeightsFromItsFirst:
    "A later probe grid measures heights from its first point, so work Z is off by any height difference between that point and the top this probing touches. Move it after the probe grid, or probe where the grid starts.",
  aLaterProbeGridMeasuresHeightsFromItsFirstV2:
    "A later probe grid measures heights from its first point, so work Z is off by any height difference between that point and this one. Move it after the probe grid, or probe where the grid starts.",
  aMachiningOperationWhoseCutsAllRunAboveThe:
    "A machining operation whose cuts all run above the stock top has its program's Z zero somewhere the work origin does not put it, or the stock is thinner than set.",
  aMachiningOperationWhoseCutsAllRunBelowThe:
    "A machining operation whose cuts all run below the stock bottom has its program's Z zero somewhere the work origin does not put it.",
  aMakeraMachineStoresTwoAnchorsAnchor1And:
    "A Makera machine stores two anchors: Anchor 1 and Anchor 2.",
  aModelIsAlreadyStoredUnderThisIdBut:
    "A model is already stored under this id but could not be read, so it was not replaced.",
  aMoveCutsWhileTheSpindleIsStoppedOr:
    "A move cuts while the spindle is stopped, or turns without a speed.",
  aMoveNeedsTheMachineHomedFirst: "A move needs the machine homed first.",
  aMoveWouldHaveGonePastTheMachinesTravel:
    "A move would have gone past the machine's travel.",
  aPathIsSuppressedByWhereItIsSo:
    "A path is suppressed by where it is, so it stays suppressed when its toolpath is generated again; one that no path lies at any more suppresses nothing.",
  aPcbFileDialogIsAlreadyOpen: "A PCB file dialog is already open.",
  aPcbProgramKeepsTheOriginKicadPlottedIt:
    "A PCB program keeps the origin KiCad plotted it from. Plotted from the page origin rather than a drill/place file origin at the work origin, the board lands beside the stock.",
  aPlateHoldsAtMost100Operations: "A plate holds at most 100 operations.",
  aPlateHoldsAtMostFixtures: "A plate holds at most {{p0}} fixtures.",
  aPlateOnTheMachinesOriginRunsFromWherever:
    "A plate on the machine's origin runs from wherever the machine keeps work zero; where it last read it places it in the 3D view and its checks, which must still agree.",
  aPlateWithoutOperationsItMachinesNoneOrOnly:
    "A plate without operations it machines (none, or only suppressed ones) has nothing to run; Prepare reports nothing for it.",
  aProbeFillsNothingButAProbeSlotAnywhere:
    "A probe fills nothing but a probe slot; anywhere else, the machine would cut with it.",
  aProbeMoveEndedWithoutATouch: "A probe move ended without a touch.",
  aProgramIsAlreadyRunning: "A program is already running.",
  aProgramThatStartsTheSpindleM3BeforeIt:
    "A program that starts the spindle (M3) before it sets a speed with S runs at the speed set before it, and does not combine with other operations.",
  aProjectHoldsAtMostHeightMaps: "A project holds at most {{p0}} height maps.",
  aProjectHoldsAtMostVersions: "A project holds at most {{p0}} versions.",
  aProjectModelCarriesNoUploadedFile:
    "A project model carries no uploaded file.",
  aProjectSetsAtMostRules: "A project sets at most {{p0}} rules.",
  aRapidMoveG0GoesIntoTheStock: "A rapid move (G0) goes into the stock.",
  aReadAskedForWhileAProgramStreamsGoes:
    "A read asked for while a program streams goes when the program ends. A job waiting at a program pause may read the grid it just probed.",
  aSavedVersionUsesAnOperationSourceTheFile:
    "The project data is invalid: a saved version uses an operation source the file does not hold.",
  aSizeOrOffsetIsLargerThanTheFile: "a size or offset is larger than the file",
  aStartPlacedFromTheMachinesFactoryDefaultAnchor:
    "A start placed from the machine's factory default anchor positions lands wherever the device's own anchors differ from them.",
  aToolSetterReadingIsRequired: "A tool setter reading is required",
  aToolWasFoundWhereNoneWasExpectedCheck:
    "A tool was found where none was expected. Check the tool rack.",
  aTouchPointIsCheckedAgainstTheStockWhich:
    "A touch point is checked against the stock, which needs its size.",
  aTouchPointPlacedFromTheMachinesFactoryDefault:
    "A touch point placed from the machine's factory default anchor positions lands wherever the device's own anchors differ from them.",
  aTraceAfterMachiningHasStartedChecksTheOutline:
    "A trace after machining has started checks the outline too late.",
  aTraceBefore3dProbingThatSetsWorkX:
    "A trace before 3D probing that sets work X or Y follows where the machine's work origin was left, not where the cuts go, unless the program sets the work origin first, which it does once the plate's anchors are read from its device.",
  aVersionCannotBeItsOwnAncestor: "A version cannot be its own ancestor.",
  aWorkOriginSetFromAnAnchorIsChecked:
    "A work origin set from an anchor is checked against the connected device's current stored anchors, which Read anchors loads.",
  aWorkOriginSetFromAnAnchorNeedsIts:
    "A work origin set from an anchor needs its anchors read from the connected device, which the plate is set up for; otherwise the work offset lands where the machine's anchor is not.",
  aWorkspaceHoldsAtMost100Plates: "A workspace holds at most 100 plates.",
  absoluteArcCentresG901: "Absolute arc centres (G90.1)",
  absoluteMachineZTheProbeTracesAtClearOf:
    "Absolute machine Z the probe traces at, clear of the stock and fixtures. Makera configures the Z1's clearance at {{p0}}.",
  accessories: "Accessories",
  acrylic: "Acrylic",
  acrylicFinish: "Acrylic-Finish",
  actuatorCommandIdentifiersExhausted:
    "Actuator command identifiers exhausted.",
  actuatorTelemetryDidNotConfirmTheCommand:
    "Actuator telemetry did not confirm the command.",
  addAPlateInPrepare: "Add a plate in Prepare.",
  addAnOperationToThisPlateOrStopSuppressing:
    "Add an operation to this plate, or stop suppressing one.",
  added1ToolItsPlatesUseToYourTool:
    "Added 1 tool its plates use to your tool library.",
  addedToolsItsPlatesUseToYourToolLibrary:
    "Added {{p0}} tools its plates use to your tool library.",
  additionalGeometryWarnings: "{{p0}} additional geometry warnings.",
  air: "air",
  airBlow: "Air blow",
  airThroughTool: "air through tool",
  alarm: "{{p0}} (alarm {{p1}})",
  alarmV2: "Alarm",
  aluminiumAndCopper: "Aluminium and copper",
  aluminiumEndMill: "Aluminium end mill {{n0}}",
  aluminiumOFlute: "Aluminium O-flute {{n0}}",
  aluminum: "Aluminum",
  aluminum6061: "Aluminum 6061",
  aluminumCopperBrass: "ALUMINUM/COPPER/BRASS",
  aluminumV2: "ALUMINUM",
  anActuatorCommandIsInProgress: "An actuator command is in progress.",
  anAnchor: "an anchor",
  anAnchoredGridThatExtendsBeyondTheStockAs:
    "An anchored grid that extends beyond the stock as placed on the bed probes beside it.",
  anAnchoredProbingOperationIsCheckedAgainstTheConnected:
    "An anchored probing operation is checked against the connected device's current stored anchors, which Read anchors loads.",
  anAnchoredProbingOperationNeedsThePlatesAnchorSnapshot:
    "An anchored probing operation needs the plate's anchor snapshot read from the connected device, which the plate is set up for.",
  anAnchoredStartsZBelowTheTopOfThe:
    "An anchored start's Z below the top of the stock or a fixture under it brings the probe down into it.",
  anAnchoredTouchPointOffTheStockSetsWork:
    "An anchored touch point off the stock sets work Z on another surface.",
  anAxisHitALimitSwitch: "An axis hit a limit switch.",
  anAxisRanItsFullTravelWithoutClosingIts:
    "An axis ran its full travel without closing its home switch, or did not move at all, as with the E-stop pressed. The Z1 homes as it starts, so this returns after a restart until the cause is fixed.",
  anEdgeLiesBeyondTheSupportedCoordinateRange:
    "An edge lies beyond the supported coordinate range.",
  anEntryCountIsTooLargeToUse: "an entry count is too large to use",
  anEntryNeedsAZip64ExtraFieldItDoes:
    "an entry needs a ZIP64 extra field it does not have",
  anError: "an error",
  anOperation: "An operation",
  anOperationWhosePathsAreAllSuppressedStillChanges:
    "An operation whose paths are all suppressed still changes tools and starts the spindle, to cut nothing.",
  anOutlinesMachineCoordinateTraceNeedsBoundedXAnd:
    "An outline's machine-coordinate trace needs bounded X and Y and a positive F in each G53 G1 block.",
  anchor: "Anchor {{n0}}",
  anchor1: "Anchor 1",
  anchor2: "Anchor 2",
  anchor2MustBeWithinMmOfAnchor1:
    "Anchor 2 must be within {{p0}} mm of Anchor 1 in X and Y.",
  anchorIdsCannotContainControlCharacters:
    "Anchor IDs cannot contain control characters.",
  anchorIdsHaveAtMost200Characters: "Anchor IDs have at most 200 characters.",
  anchorIdsRepeat: "Anchor ids repeat.",
  anchorRetrievalStoppedBecauseTheDeviceIsNoLonger:
    "Anchor retrieval stopped because the device is no longer idle. Retry when it is idle.",
  anchorsAreChangedOnAMachineThatLetsThem:
    "Anchors are changed on a machine that lets them be changed.",
  anchorsAreReadFromAMachineThatStoresThem:
    "Anchors are read from a machine that stores them.",
  anchorsChangeable: "Anchors changeable",
  anchorsReadFromADeviceNeedItsIdAnd:
    "Anchors read from a device need its id and the time of the read.",
  anchorsStored: "Anchors stored",
  and: "{{k0}} and {{k1}}",
  andMore: "{{p0}}, and {{p1}} more",
  anotherDeviceOperationIsWaitingForReplies:
    "Another device operation is waiting for replies.",
  anotherProgramListensThere: "another program listens there",
  antiStatic: "Anti-static",
  appearsMoreThanOnce: '{{p0}} "{{p1}}" appears more than once.',
  apply: "Apply",
  arcCentresStayOffsetsAndMovesStayAbsolute:
    "Arc centres stay offsets and moves stay absolute.",
  arcsGivenByARadiusR: "Arcs given by a radius (R)",
  array: "array",
  assemblyGaugeLength: "assembly Gauge Length",
  assignTool: "Assign tool",
  atLine: "At line {{n0}}.",
  atMostMb: "At most {{p0}} MB.",
  autoLevel: "Auto-level",
  autoScan: "Auto-scan",
  autoZHeight: "Auto Z-height",
  automaticWorkLightOff: "Automatic work light off",
  automaticWorkLightOffRequiresAnIdleMachineWith:
    "Automatic work light off requires an idle machine with no active program.",
  automaticWorkLightOffRequiresTheSpindleToBe:
    "Automatic work light off requires the spindle to be stopped.",
  automaticWorkLightOffV2: "automatic work light off",
  back: "Back",
  backEdge: "Back edge",
  backLeft: "Back-left",
  backLeftBottom: "Back-left bottom",
  backLeftTop: "Back-left top",
  backLeftV2: "back-left",
  backLeftV3: "Back left",
  backRight: "Back-right",
  backRightBottom: "Back-right bottom",
  backRightTop: "Back-right top",
  backRightV2: "back-right",
  backRightV3: "Back right",
  backV2: "back",
  badMarkCoverage: "Bad mark coverage",
  ballEndMill: "ball end mill",
  ballEndMillV2: "Ball End Mill",
  ballNose: "Ball nose {{n0}}",
  bedCleaning: "Bed cleaning",
  bedModelUnavailable: "Bed model unavailable.",
  bedObstacles: "Bed obstacles",
  bedSetupIdsRepeat: "Bed setup ids repeat.",
  bedsStayInPlace: "Beds stay in place.",
  beep: "Beep",
  beepV2: "beep",
  bille: "Bille",
  birchPlywood: "Birch plywood",
  bodyLength: "body Length",
  boolean: "boolean",
  boringBar: "boring bar",
  boringBarV2: "Boring Bar",
  bossCenter: "Boss center",
  bottom: "Bottom",
  bottomCenter: "Bottom center",
  bowlAndJuiceGrooveBit: "Bowl and juice groove bit {{n0}}",
  bowlAndTrayBit: "Bowl and tray bit {{n0}}",
  brass: "Brass",
  bullNoseEndMill: "bull nose end mill",
  bullNoseEndMillV2: "Bull Nose End Mill",
  bytes: "{{n0}} bytes",
  calibrationChangedOrExpired: "Calibration changed or expired",
  cameraDiscrepancyExceedsPlanMargin: "Camera discrepancy exceeds plan margin",
  cameraNotAvailable: "Camera not available",
  cameraReviewOnly: "Camera review only",
  cancelledByStop: "Cancelled by Stop.",
  cannotExportAnInvalidToolLibrary: "Cannot export an invalid tool library.",
  cannotListenForFusion360ConnectionsCloseOtherOpenspindle:
    "Cannot listen for Fusion 360 connections. Close other OpenSpindle instances, then restart OpenSpindle.",
  cannotReachFusionOpenFusionAndStartTheOpenspindle:
    "Cannot reach Fusion. Open Fusion and start the OpenSpindle Bridge add-in.",
  cannotSaveTheSetting: "Cannot save the setting.",
  carbide: "Carbide",
  carbideV2: "carbide",
  carbonFiber: "Carbon Fiber",
  center: "Center",
  centerDrill: "center drill",
  centerDrillV2: "Center Drill",
  ceramics: "ceramics",
  chamferBit: "Chamfer bit {{n0}}",
  chamferMill: "chamfer mill",
  chamferMillV2: "Chamfer Mill",
  chamferMillV3: "Chamfer mill {{n0}}",
  changeTheSpeedWhileTheSpindleRunsWithoutMotion:
    "Change the speed while the spindle runs without motion.",
  changeToT: "Change to T{{n0}}",
  changeTool: "Change tool",
  changeToolV2: "change tool",
  changesASettingTheZ1Stores: "changes a setting the Z1 stores",
  changesASettingTheZ1StoresV2: "{{p0}} changes a setting the Z1 stores.",
  changesTheZ1sFactorySettings: "changes the Z1's factory settings",
  changesTheZ1sFactorySettingsV2: "{{p0}} changes the Z1's factory settings.",
  changingTheToolRequiresAnIdleMachineWithNo:
    "Changing the tool requires an idle machine with no active program.",
  checkControllerProbeAnchorsAndJobChecklist:
    "Check controller, probe, anchors and Job checklist",
  checkTheMachine: "Check the machine.",
  checkTheSwitchAndItsCableThenReadThe:
    "Check the switch and its cable, then read the switches again.",
  checksummedNcCannotBeRewrittenSafely:
    "Checksummed NC cannot be rewritten safely.",
  chooseAFile: "Choose a {{p0}} file.",
  chooseAFusionProgramToImport: "Choose a Fusion program to import.",
  chooseASafeFileName: "Choose a safe {{p0}} file name.",
  chooseAStepStepStpOrBinaryGltfGlb:
    "Choose a STEP (.step, .stp) or binary glTF (.glb) file.",
  chooseAToolNumberFrom1To999999: "Choose a tool number from 1 to 999999.",
  chooseAValidBinaryGltfGlbModel: "Choose a valid binary glTF (.glb) model.",
  chooseAnAnswerOrSkipThisQuestion: "Choose an answer or skip this question.",
  chooseAnAnswerToContinue: "Choose an answer to continue.",
  chooseEachMachineTypeOnce: "Choose each machine type once.",
  chooseEdgesToTracePickEdgesOrStockOutline:
    "Choose edges to trace: Pick edges, or Stock outline.",
  chooseMillDrillToMakeEveryHoleWithOne:
    "Choose Mill drill to make every hole with one end mill.",
  chooseTheDeviceForTheWholeProject: "Choose the device for the whole project.",
  chooseUniqueAxesToZero: "Choose unique axes to zero.",
  chosenEdgesAreOfSomethingThePlateNoLonger:
    "{{p0}} chosen edges are of something the plate no longer has on its bed, or that no longer lies flat: remove them.",
  chromatic: "Chromatic",
  chuckFace: "Chuck face",
  clearAcrylic: "Clear acrylic",
  clearHeightMap: "Clear height map",
  clearHeightMapV2: "clear height map",
  clearTheAlarmBeforeUsingThisControl:
    "Clear the alarm before using this control.",
  clearanceHeight: "Clearance height",
  clearingHeightCompensationIsSupportedOnlyForExplicitAnchored:
    "Clearing height compensation is supported only for explicit anchored probe placement.",
  clearingTheHeightMapRequiresAnIdleMachineWith:
    "Clearing the height map requires an idle machine with no active program.",
  clickConnectToOpenspindleInFusion360ToConnect:
    "Click Connect to OpenSpindle in Fusion 360 to connect.",
  close: "Close",
  closeTheColletOrClearTheActuatorFaultBefore:
    "Close the collet or clear the actuator fault before homing.",
  closedByTheApp: "closed by the app",
  commandsRunAndReadsGoInTheMachineStates:
    "Commands, Run and reads go in the machine states the firmware takes them in.",
  commentsInsideANumericWordCannotBeRewrittenSafely:
    "Comments inside a numeric word cannot be rewritten safely.",
  compressionEndMill: "Compression end mill {{n0}}",
  configurationAvailable: "Configuration available",
  configurationTransferFailed: "Configuration transfer failed: {{p0}}",
  configureTheRackFirst: "Configure the rack first.",
  connectADeviceFirst: "Connect a device first.",
  connectTheActuatorFirst: "Connect the actuator first.",
  connected: "Connected: {{p0}} ({{p1}})",
  connectingTo: "Connecting to {{p0}}:{{p1}}",
  connectionLost: "Connection lost.",
  connectionLostBeforePartOfStartedCheckTheMachine:
    "Connection lost before part {{p0}} of {{p1}} started. Check the machine before reconnecting.",
  connectionLostTheJobMayStillBeRunningOn:
    "Connection lost. The job may still be running on the machine; check it before reconnecting.",
  consoleCommand: "Console command",
  partTooThinForOperation:
    "{{p0}}: The part is thinner than the stock. Use stock of its thickness.",
  partToolTooLargeForGapForOperation:
    "{{p0}}: The tool is too large for a hole, a pocket or a gap of the part.",
  partTabsDoNotFitForOperation: "{{p0}}: The part's tabs do not fit around it.",
  partTabsNotHeldForOperation:
    "{{p0}}: The part's tabs do not fit in the stock around it.",
  partLimitExceededForOperation:
    "{{p0}}: The part exceeds the planning limits.",
  partNotHeldForOperation: "{{p0}}: No clamp holds the outside of the stock.",
  partLooseStockForOperation:
    "{{p0}}: A piece of stock beside the part would come loose.",
  partLooseForOperation: "{{p0}}: The cut part may come loose.",
  partInvalidClearanceForOperation:
    "{{p0}}: The part's clearance data is invalid.",
  partInvalidDimensionsForOperation: "{{p0}}: Invalid part dimensions.",
  partRoundedCornersForOperation:
    "{{p0}}: Inner corners keep the tool's radius.",
  partHolderUnknownForOperation:
    "{{p0}}: The holder clearance could not be verified.",
  partFixtureFromPhotoForOperation:
    "{{p0}}: Some fixtures are only where the photo shows them. Check their places, then lock them.",
  partFlutesTooShortForOperation:
    "{{p0}}: The tool's flutes are shorter than the cut is deep, and its shank is wider: it would hit the stock.",
  partFlutesShortForOperation:
    "{{p0}}: The tool's flutes are shorter than the cut is deep: its shank may rub in the cut.",
  partRoundedFeetForOperation:
    "{{p0}}: The tool's corners are rounded: it leaves metal at the foot of the walls. Use a square-ended cutter.",
  partFromModel: "Part from a model",
  partOutsideStockForOperation: "{{p0}}: The part leaves the stock.",
  partOverCutoutForOperation: "{{p0}}: The part crosses a through-cutout.",
  partHitsClampForOperation: "{{p0}}: The tool is too close to a clamp.",
  partHitsClampNamed:
    "{{p0}}: The tool is too close to a clamp. Fixture or cut: {{p1}}.",
  partHitsScrewForOperation: "{{p0}}: The tool is too close to a screw.",
  partHitsScrewNamed:
    "{{p0}}: The tool is too close to a screw. Fixture or cut: {{p1}}.",
  partHitsObstacleForOperation: "{{p0}}: The tool is too close to an obstacle.",
  partHitsObstacleNamed:
    "{{p0}}: The tool is too close to an obstacle. Fixture or cut: {{p1}}.",
  partHolderHitsForOperation:
    "{{p0}}: The holder does not clear the stock or fixture.",
  partHolderHitsNamed:
    "{{p0}}: The holder does not clear the stock or fixture. Fixture or cut: {{p1}}.",
  partTouchesOtherCutForOperation: "{{p0}}: The part touches another cut.",
  partTouchesOtherCutNamed:
    "{{p0}}: The part touches another cut. Fixture or cut: {{p1}}.",
  partToolTooLargeForOperation:
    "{{p0}}: The tool is too large for a hole of the part.",
  partTooTallForOperation: "{{p0}}: The part is thicker than the stock.",
  partTabTooHighForOperation: "{{p0}}: A tab is higher than the stock.",
  partTabsOverlapForOperation: "{{p0}}: The tabs and their ramps overlap.",
  partNoStockForOperation: "{{p0}}: The part needs stock on the plate.",
  partNoToolForOperation: "{{p0}}: Assign a cutting tool to the part.",
  contour: "Contour",
  contourFixtureName: "Fixture or contour: {{p0}}.",
  contourFixtureFromPhotoForOperation:
    "{{p0}}: Some fixtures are only where the photo shows them. Check their places, then lock them.",
  contourHitsClamp: "The tool is too close to a clamp.",
  contourHitsClampForOperation: "{{p0}}: The tool is too close to a clamp.",
  contourHitsClampNamed:
    "{{p0}}: The tool is too close to a clamp. Fixture or contour: {{p1}}.",
  contourHitsObstacle: "The tool is too close to an obstacle.",
  contourHitsObstacleForOperation:
    "{{p0}}: The tool is too close to an obstacle.",
  contourHitsObstacleNamed:
    "{{p0}}: The tool is too close to an obstacle. Fixture or contour: {{p1}}.",
  contourHitsScrew: "The tool is too close to a screw.",
  contourHitsScrewForOperation: "{{p0}}: The tool is too close to a screw.",
  contourHitsScrewNamed:
    "{{p0}}: The tool is too close to a screw. Fixture or contour: {{p1}}.",
  contourHolderHits: "The holder does not clear the stock or fixture.",
  contourHolderHitsForOperation:
    "{{p0}}: The holder does not clear the stock or fixture.",
  contourHolderHitsNamed:
    "{{p0}}: The holder does not clear the stock or fixture. Fixture or contour: {{p1}}.",
  contourHolderUnknown: "The holder clearance could not be verified.",
  contourHolderUnknownForOperation:
    "{{p0}}: The holder clearance could not be verified.",
  contourInnerCornerTooSmall: "The inner corner is too small for the tool.",
  contourInnerCornerTooSmallForOperation:
    "{{p0}}: The inner corner is too small for the tool.",
  contourInvalidDimensions: "Invalid contour dimensions.",
  contourInvalidDimensionsForOperation: "{{p0}}: Invalid contour dimensions.",
  contourInvalidInput: "The contour clearance data is invalid.",
  contourInvalidInputForOperation:
    "{{p0}}: The contour clearance data is invalid.",
  contourLimitExceeded: "The contour exceeds the planning limits.",
  contourLimitExceededForOperation:
    "{{p0}}: The contour exceeds the planning limits.",
  contourLoosePart: "The cut part may come loose.",
  contourLoosePartForOperation: "{{p0}}: The cut part may come loose.",
  contourNoDiameter: "The contour tool has no cutting diameter.",
  contourNoDiameterForOperation:
    "{{p0}}: The contour tool has no cutting diameter.",
  contourNoStock: "The contour needs stock on the plate.",
  contourNoStockForOperation: "{{p0}}: The contour needs stock on the plate.",
  contourNoTool: "Assign a cutting tool to the contour.",
  contourNoToolForOperation: "{{p0}}: Assign a cutting tool to the contour.",
  contourOutsideStock: "The contour leaves the stock.",
  contourOutsideStockForOperation: "{{p0}}: The contour leaves the stock.",
  contourOverCutout: "The contour crosses a through-cutout.",
  contourOverCutoutForOperation:
    "{{p0}}: The contour crosses a through-cutout.",
  contourStockNotHeld: "No clamp holds the outside of the stock.",
  contourStockNotHeldForOperation:
    "{{p0}}: No clamp holds the outside of the stock.",
  contourTabTooHigh: "A tab is higher than the stock.",
  contourTabTooHighForOperation: "{{p0}}: A tab is higher than the stock.",
  contourTabsOverlap: "The tabs and their ramps overlap.",
  contourTabsOverlapForOperation: "{{p0}}: The tabs and their ramps overlap.",
  contourToolTooLarge: "The tool is too large for the contour.",
  contourToolTooLargeForOperation:
    "{{p0}}: The tool is too large for the contour.",
  contourTouchesOtherCut: "The contour touches another contour.",
  contourTouchesOtherCutForOperation:
    "{{p0}}: The contour touches another contour.",
  contourTouchesOtherCutNamed:
    "{{p0}}: The contour touches another contour. Fixture or contour: {{p1}}.",
  contourUnsafeZ: "The contour clearance height is unsafe.",
  contourUnsafeZForOperation: "{{p0}}: The contour clearance height is unsafe.",
  convertTheArcCentres: "Convert the arc centres",
  convertingThisStepFileTookTooLong: "Converting this STEP file took too long.",
  coordinatesAndOffsets: "Coordinates and offsets",
  copper: "Copper",
  copy: "{{p0}} copy",
  coreBoxBit: "Core box bit {{n0}}",
  cornBit: "Corn bit {{n0}}",
  corner: "Corner",
  cornerRadius: "corner Radius",
  cornerV2: "{{k0}} corner",
  couldNotBeDecompressed: "{{p0}} could not be decompressed: {{p1}}.",
  couldNotBeRead: "{{p0}} could not be read: {{p1}}",
  couldNotBeRestored: "{{p0}} could not be restored: {{p1}}",
  couldNotConnectTo: "Could not connect to {{p0}}:{{p1}}.",
  couldNotConnectToV2: "Could not connect to {{p0}}:{{p1}} ({{p2}}).",
  couldNotExportThePlate: "Could not export the plate.",
  couldNotLoad: "Could not load {{p0}} ({{p1}}).",
  couldNotLoadAToolCatalog: "Could not load a tool catalog.",
  couldNotLoadTheToolCatalogs: "Could not load the tool catalogs.",
  couldNotLoadTools: "Could not load {{p0}} tools.",
  couldNotOpen: "Could not open {{p0}}: {{p1}}",
  couldNotOpenItListsMoreThan65535:
    "Could not open {{p0}}: it lists more than 65,535 files.",
  couldNotReachCheckThatTheMachineIsOn:
    "Could not reach {{p0}}:{{p1}}. Check that the machine is on this network and that OpenSpindle may use the local network: System Settings › Privacy & Security › Local Network.",
  couldNotReadDeviceAnchors: "Could not read device anchors.",
  couldNotSetTheDevicesClock: "Could not set the device's clock",
  couldNotWriteToTheActuator: "Could not write to the actuator.",
  counterSink: "counter sink",
  counterSinkV2: "Counter Sink",
  coverOpen: "Cover open",
  cutAtMmMinOrSlower: "Cut at {{p0}} mm/min or slower.",
  cutNoDeeperThanMmBelow: "Cut no deeper than {{p0}} mm below {{p1}}.",
  cutNoDeeperThanMmUnderTheStock:
    "Cut no deeper than {{p0}} mm under the stock.",
  cutOutDepth: "Cut-out depth",
  cutOutWidth: "Cut-out width",
  cutOutXMustNotBeNegative: "Cut-out X must not be negative.",
  cutOutYMustNotBeNegative: "Cut-out Y must not be negative.",
  cutSimulation: "Cut simulation",
  cutsAtUpToMmMinOverTheMm:
    "cuts at up to {{p0}} mm/min, over the {{p1}} mm/min limit",
  cutsAtUpToMmMinOverTheMmV2:
    "{{p0}} cuts at up to {{p1}} mm/min, over the {{p2}} mm/min limit.",
  cutsMmBelowOverTheMmLimit:
    "cuts {{p0}} mm below {{p1}}, over the {{p2}} mm limit",
  cutsMmBelowOverTheMmLimitV2:
    "{{p0}} cuts {{p1}} mm below {{p2}}, over the {{p3}} mm limit.",
  cutsMmUnderTheStockOverTheMmLimit:
    "cuts {{p0}} mm under the stock, over the {{p1}} mm limit",
  cutsMmUnderTheStockOverTheMmLimitV2:
    "{{p0}} cuts {{p1}} mm under the stock, over the {{p2}} mm limit.",
  cutsOnlyAboveTheStockItsLowestCutIs:
    "{{p0}} cuts only above the stock: its lowest cut is {{p1}} mm over the stock top. Check the work origin's Z and the stock height.",
  cutsOnlyBelowTheStockItsHighestCutIs:
    "{{p0}} cuts only below the stock: its highest cut is {{p1}} mm under the stock bottom. Check the work origin's Z; programs usually cut down from Z0 on the stock top.",
  cutsOutsideTheStockMmFromTheWorkOrigin:
    "{{p0}} cuts outside the stock: {{p1}} mm from the work origin, where the stock is {{p2}}.",
  cutsReachTheStockFromAbove: "Cuts reach the stock from above",
  cutsReachTheStockFromBelow: "Cuts reach the stock from below",
  cutsThatReachBeyondTheStockAsPlacedAre:
    "Cuts that reach beyond the stock as placed are worth checking, which is what an outline trace is for.",
  cutsWhileTheSpindleIsStopped: "{{p0}} cuts while the spindle is stopped.",
  cutsWithTheSpindleStoppedOrWithoutASpeed:
    "{{p0}} cuts with the spindle stopped or without a speed.",
  cutterCompensationG41G42: "Cutter compensation (G41, G42)",
  cuttingPresets: "Cutting presets",
  default: "Default",
  defaultPreset: "Default Preset",
  defaultPresetV2: "Default preset",
  defaultStock: "default stock",
  defaultTool: "default tool",
  defaultV2: "default",
  defaultV3: "{{p0}} (default)",
  deletesAFileOnTheZ1sStorage: "deletes a file on the Z1's storage",
  deletesAFileOnTheZ1sStorageV2: "{{p0}} deletes a file on the Z1's storage.",
  depth: "Depth",
  design: "Design",
  deviceAssistSettingsChangedDuringTransferReviewThemBefore:
    "Device assist settings changed during transfer. Review them before Run.",
  deviceConnected: "Device connected",
  deviceDidNotReturnMakeraFramedData:
    "Device did not return Makera framed data.",
  deviceFrameBufferExceededItsLimit: "Device frame buffer exceeded its limit.",
  deviceFrameCrcVerificationFailed: "Device frame CRC verification failed.",
  deviceStatusStoppedRespondingTheConnectionWasClosed:
    "Device status stopped responding. The connection was closed.",
  deviceTextResponseExceededItsLimit:
    "Device text response exceeded its limit.",
  diameter: "diameter",
  diameterOffset: "diameter Offset",
  diamond: "Diamond",
  differentCapture: "Different capture",
  disabled: "disabled",
  disconnected: "Disconnected: {{p0}}",
  disconnectedBeforeTheDeviceWasConnected:
    "Disconnected before the device was connected.",
  disconnectedV2: "Disconnected",
  displaysTheMobileSidebar: "Displays the mobile sidebar.",
  distance: "Distance {{p0}}",
  doNothingOnTheZ1ButAnOperationWith:
    "{{p0}} do nothing on the Z1, but an operation with them does not combine with others.",
  doesNotContainARecognizedToolLibrary:
    "{{p0}} does not contain a recognized tool library.",
  doesNothingOnTheZ1ButAnOperationWith:
    "{{p0}} does nothing on the Z1, but an operation with it does not combine with others.",
  dovetailMill: "dovetail mill",
  dovetailMillV2: "Dovetail Mill",
  dowelHole: "Dowel hole",
  dowelPin411Mm: "Dowel pin · 4 × 11 mm",
  downCutEndMill: "Down-cut end mill {{n0}}",
  downCutFishtailEndMill: "Down-cut fishtail end mill {{n0}}",
  downCutOFlute: "Down-cut O-flute {{n0}}",
  dreaniqueAcrylicRpmMmMinMmDeepCompressedAir:
    "Dreanique, acrylic: {{p0}} rpm, {{p1}} mm/min, {{p2}} mm deep; compressed air strongly recommended. The preset takes the low end.",
  dreaniqueAluminiumAndCopperRpmMmMinUpTo:
    "Dreanique, aluminium and copper: {{p0}} rpm, {{p1}} mm/min, up to {{p2}} deep slotting and {{p3}} side milling; compressed air or mist strongly recommended. The preset takes the low end and the slotting depth.",
  dreaniqueHasNo3RowThisIsIts2:
    "Dreanique has no Ø3 row; this is its Ø2.5 row.",
  dreaniqueRpmMmMinThePresetTakesTheLow:
    "Dreanique: {{p0}} rpm, {{p1}} mm/min. The preset takes the low end.",
  dreaniqueRpmMmMinUpToDeepSlottingAnd:
    "Dreanique: {{p0}} rpm, {{p1}} mm/min, up to {{p2}} deep slotting and {{p3}} side milling; mist or cutting fluid required for aluminium and copper. The preset takes the low end and the slotting depth.",
  dreaniqueSoftWoodAndPlasticRpmMmMinMm:
    "Dreanique, soft wood and plastic: {{p0}} rpm, {{p1}} mm/min, {{p2}} mm deep. The preset takes the low end.",
  drill: "drill",
  drillV2: "Drill",
  drillV3: "Drill {{n0}}",
  drop: "Drop {{k0}}",
  dropG43AndH: "Drop G43 and H",
  dropG911: "Drop G91.1",
  dropM4: "Drop M4",
  dropM4982: "Drop M498.2",
  duplicateFixtureDefinitionWasDropped:
    'Duplicate fixture definition "{{p0}}" was dropped.',
  duplicateStepEntityIdentifier: "Duplicate STEP entity identifier.",
  eStopPressed: "E-stop pressed",
  eachAddedAnchorNeedsItsOwnId: "Each added anchor needs its own id.",
  eachAnchorNeedsItsOwnId: "Each anchor needs its own id.",
  edgesAreTracedFromTheAnchorsOfThePlates:
    "Edges are traced from the anchors of the plate's device: read them.",
  edit: "Edit",
  editToolRack: "Edit tool rack",
  electronicsOverheated: "Electronics overheated",
  emergencyStop: "Emergency stop",
  emptyPlate: "Empty plate",
  emptyProject: "Empty project",
  endMill: "End mill {{n0}}",
  engraving: "engraving",
  engravingBit: "Engraving bit {{n0}}",
  engravingV2: "Engraving",
  enterAName: "Enter a name.",
  enterAPortFrom1To65535: "Enter a port from 1 to 65535.",
  enterAStockName: "Enter a stock name.",
  enterTheFullPathOfPcb2gcode: "Enter the full path of pcb2gcode.",
  enterTheSixDigitCodeShownInFusion360:
    "Enter the six-digit code shown in Fusion 360.",
  eraseStoredToolDataM4982: "Erase stored tool data (M498.2)",
  error: "Error",
  errorDialog: "error dialog",
  everyEntryOfThePlatesToolTableNeedsA:
    "Every entry of the plate's tool table needs a library tool.",
  everyHomeSwitchReadsOpenAsItShouldAway:
    "Every home switch reads open, as it should away from home. Watch the next homing: Z rises first, then X and Y. The axis that stops short or keeps pushing is the one to check: press its switch by hand and read again, and it should read closed.",
  everyPathOfIsSuppressedSoItChangesTools:
    "Every path of {{p0}} is suppressed, so it changes tools and starts the spindle to cut nothing. Suppress the operation instead.",
  everyPointMeasured: "Every point measured",
  everyPointOfTheGridHasAMeasuredHeight:
    "Every point of the grid has a measured height.",
  everyRequestGoesToAConnectedDevice:
    "Every request goes to a connected device.",
  exceedsHalfTheCuttingDiameter: "{{p0}} exceeds half the cutting diameter.",
  exceedsHalfTheCuttingDiameterV2: "Exceeds half the cutting diameter.",
  exceedsMaximumThreadPitch: "{{p0}} exceeds maximum thread pitch.",
  exceedsMaximumThreadPitchV2: "Exceeds maximum thread pitch.",
  exceedsOverallLength: "{{p0}} exceeds overall length.",
  exceedsOverallLengthV2: "Exceeds overall length.",
  exceedsOveralllength: "exceeds overallLength.",
  exceedsOveralllengthV2: "{{p0}} exceeds overallLength.",
  exceedsTheCuttingDiameter: "{{p0}} exceeds the cutting diameter.",
  exceedsTheCuttingDiameterV2: "Exceeds the cutting diameter.",
  exceedsTheFileSizeLimit: "{{p0}} exceeds the file size limit.",
  exceedsThreadpitchmax: "exceeds threadPitchMax.",
  exceedsThreadpitchmaxV2: "{{p0}} exceeds threadPitchMax.",
  executableContentFollowsM2M30SplitOrCorrectThe:
    "Executable content follows M2/M30. Split or correct the source before combining it.",
  executableLineExceedsTheFirmwaresByteLineLimitShorten:
    "Executable line {{p0}} exceeds the firmware's {{p1}}-byte line limit. Shorten the NC block before running.",
  executableLineMustUseAsciiCharacters:
    "Executable line {{p0}} must use ASCII characters.",
  executableWordsFollowM2M30InThisBlockSplit:
    "Executable words follow M2/M30 in this block; split or correct the source.",
  expected: "Expected {{p0}}.",
  expectedASha256Digest: "Expected a SHA-256 digest.",
  faceMill: "face mill",
  faceMillV2: "Face Mill",
  failedItsCrc32Check: "{{p0}} failed its CRC-32 check.",
  feedMustBeGreaterThanZero: "Feed must be greater than zero.",
  feedOverride: "Feed override",
  feedOverrideV2: "feed override",
  fields: "{{n0}} fields",
  fileTransferTimedOutTheProgramWasNotStarted:
    "File transfer timed out. The program was not started.",
  findAWorkOrigin: "find a work origin",
  findAnInsideCornerAndSetTheWorkOrigin:
    "Find an inside corner and set the work origin there.",
  findAnOutsideCornerOfTheStockAndSet:
    "Find an outside corner of the stock and set the work origin there.",
  findTheCenterOfABossSuchAsThe:
    "Find the center of a boss, such as the stock itself, and set the work origin there.",
  findTheCenterOfAPocketOrBoreAnd:
    "Find the center of a pocket or bore and set work X and Y there.",
  firmwareAnchorCoordinatesAreInvalid:
    "Firmware anchor coordinates are invalid.",
  firmwareCommandsRmConfigSetPlay: "Firmware commands (rm, config-set, play)",
  firmwareCouldNotReadAnchorSettings:
    "Firmware could not read anchor settings.",
  firmwareCouldNotStoreAnchorSettings:
    "Firmware could not store anchor settings.",
  firmwareHValueAfterTheFirstSurfaceContactNot:
    "Firmware H value after the first surface contact; not an absolute initial Z position.",
  firmwareRejectedAnchorRetrieval: "Firmware rejected anchor retrieval: {{p0}}",
  firmwareRejectedTheAnchorSetting:
    "Firmware rejected the anchor setting: {{p0}}",
  firmwareSetting: "firmware setting {{p0}}",
  firmwareSettingIsUnavailableOrInvalid:
    "Firmware setting {{p0}} is unavailable or invalid.",
  fishtailEndMill: "Fishtail end mill {{n0}}",
  fixture: "fixture",
  fixtureDefinitionCouldNotBeReadAndWasDropped:
    "Fixture definition {{p0}} could not be read and was dropped: {{p1}}.",
  fixtureDefinitionIdsRepeat: "Fixture definition ids repeat.",
  fixtureDefinitionLeftOutWhichThisVersionOfOpenspindle:
    'Fixture definition "{{p0}}": {{p1}} left out, which this version of OpenSpindle does not use: {{p2}}.',
  fixtureModelUnavailable: "Fixture model unavailable.",
  fixtureModelsAreNotInYourModelsLibrarySo:
    "{{p0}} fixture models are not in your Models library, so the project does not include them.",
  fixtureProfileBedSetupWithMissingFixtureDefinitionsLeft:
    'Fixture profile "{{p0}}", bed setup "{{p1}}": {{p2}} with missing fixture definitions left out.',
  fixtureProfileCouldNotBeReadAndWasDropped:
    'Fixture profile "{{p0}}" could not be read and was dropped{{p1}}.',
  fixtureProfileWasLeftOutWhichThisVersionOf:
    'Fixture profile "{{p0}}": {{p1}} was left out, which this version of OpenSpindle does not use: {{p2}}.',
  fixtureProfileWereLeftOutWhichThisVersionOf:
    'Fixture profile "{{p0}}": {{p1}} were left out, which this version of OpenSpindle does not use: {{p2}}.',
  fixtureProfilesBeyondTheLimitWereDropped:
    "{{p0}} fixture profiles beyond the limit were dropped.",
  fixturesChangeThroughTheirOwnCommands:
    "Fixtures change through their own commands.",
  flatEndMill: "flat end mill",
  flatEndMillV2: "Flat End Mill",
  flatSurface: "Flat surface",
  flood: "flood",
  floodAndMist: "flood and mist",
  floodAndThroughTool: "flood and through tool",
  flute: "{{n0}}, {{n1}} flute",
  fluteLength: "flute Length",
  flutes: "{{n0}}, {{n1}} flutes",
  flutesHss: "{{n0}}, {{n1}} flutes, HSS",
  flutesTiCoated: "{{n0}}, {{n1}} flutes, Ti coated",
  flutesTitanium: "{{n0}}, {{n1}} flutes, Titanium",
  forgettingTheTool: "forgetting the tool",
  framePayloadExceedsBytes: "Frame payload exceeds {{p0}} bytes.",
  freeTheHomeSwitchThatReadsClosedThenUnlock:
    "Free the home switch that reads closed, then unlock the machine and home it again.",
  freshStatus: "Fresh status",
  fromFusion360CheckItsCuttersStockAndWork:
    "From Fusion 360: {{p0}}. Check its cutters, stock and work origin against Fusion before running this program.",
  front: "Front",
  frontEdge: "Front edge",
  frontLeft: "Front-left",
  frontLeftBottom: "Front-left bottom",
  frontLeftTop: "Front-left top",
  frontLeftV2: "front-left",
  frontLeftV3: "Front left",
  frontRight: "Front-right",
  frontRightBottom: "Front-right bottom",
  frontRightTop: "Front-right top",
  frontRightV2: "front-right",
  frontRightV3: "Front right",
  frontV2: "front",
  fusionCouldNotFinishPreparingThisProgramCheckIts:
    "Fusion could not finish preparing this program. Check its NC program settings in Fusion 360 before trying again.",
  fusionCouldNotPostThisNcProgramCheckIts:
    "Fusion could not post this NC program. Check its setup, toolpaths, and post configuration in Fusion 360.",
  fusionDidNotFinishInTimeCheckFusion360:
    "Fusion did not finish in time. Check Fusion 360 before trying again.",
  fusionDidNotRespondInTimeCheckThatOpenspindle:
    "Fusion did not respond in time. Check that OpenSpindle Bridge is running and retry.",
  fusionIsBusyFinishTheActiveCommandInFusion:
    "Fusion is busy. Finish the active command in Fusion 360, then try again.",
  fusionMustSupplyASafeNcFileName: "Fusion must supply a safe NC file name.",
  fusionReturnedAnInvalidResponseRestartOpenspindleBridgeIn:
    "Fusion returned an invalid response. Restart OpenSpindle Bridge in Fusion and retry.",
  fusionReturnedDuplicateProgramIdentifiers:
    "Fusion returned duplicate program identifiers.",
  fusionToolUnitMustBeMillimetersOrInches:
    "Fusion tool unit must be millimeters or inches.",
  g28IsSupportedOnlyAloneInItsBlockTo:
    "G28 is supported only alone in its block, to park after the program's last move.",
  g32RequiresR1BoundedXyPositiveAbIntegerIj:
    "G32 requires R1, bounded XY, positive AB, integer IJ of at least 2 with at most 10,000 points, and positive optional H.",
  g40G49AndG80CancelCutterCompensationToolLength:
    "G40, G49 and G80 cancel cutter compensation, tool length offsets and canned cycles. The Z1 has none of them and does nothing with these codes, but operations that contain them do not combine.",
  gaugeLength: "gauge Length",
  generateTheToolpathForBeforeRunningIt:
    'Generate the toolpath for "{{p0}}" before running it.',
  generationCancelled: "Generation cancelled.",
  gerberAndDrillFilesPlottedFromADrillPlace:
    "Gerber and drill files plotted from a drill/place file origin on the board's bottom-left corner machine from that corner, which the work origin then stands for, as the stock's front-left corner.",
  giveEachArcAfterItItsCentreAsAn:
    "Give each arc after it its centre as an offset from its start, and drop G90.1.",
  giveEachArcTheCentreItsRadiusDescribes:
    "Give each arc the centre its radius describes.",
  glbModelsMustEmbedAllGeometryAndTextures:
    "GLB models must embed all geometry and textures.",
  goTo: "Go to",
  goToV2: "go to",
  gridSize: "Grid size",
  group: "Group",
  halted: "Halted",
  hardwood: "Hardwood",
  hardwoodFinish: "Hardwood-Finish",
  hardwoodRough: "Hardwood-Rough",
  hardwoodV2: "HARDWOOD",
  hasAMmBallButTheMachineFindsCorners:
    "{{p0}} has a {{p1}} mm ball, but the machine finds corners and centers only with a {{p2}} to {{p3}} mm ball: correct it in the tool library, or assign another probe.",
  hasANumberOutOfRange: "has a number out of range",
  hasAnUnclosedComment: "has an unclosed comment",
  hasAnUnmatchedCommentDelimiter: "has an unmatched comment delimiter",
  hasMoreThanOneNcProgramNamedRenameOne:
    "{{p0}} has more than one NC program named {{p1}}. Rename one in Fusion 360.",
  hasNoBallDiameterSetItInTheTool:
    "{{p0}} has no ball diameter: set it in the tool library, or assign another probe.",
  hasNoGeneratedNcAndItsSourceIsNo:
    '"{{p0}}" has no generated NC and its source is no longer supported. Replace or remove this operation before running the plate.',
  hasNoLimit: "{{p0}} has no limit.",
  hasNoStarterTool: "{{p0}} has no starter tool {{p1}}.",
  hasNoToolAssigned: "{{p0}} has no tool assigned.",
  height: "Height",
  heightMap: "Height map",
  heightMapAxesContainUnavailableCoordinates:
    "Height map axes contain unavailable coordinates.",
  heightMapAxesOrRowsAreIncomplete: "Height map axes or rows are incomplete.",
  heightMapAxisCoordinatesAreNotOrdered:
    "Height map axis coordinates are not ordered.",
  heightMapAxisDividerDoesNotMatchItsColumns:
    "Height map axis divider does not match its columns.",
  heightMapContainsAnInvalidNumericValue:
    "Height map contains an invalid numeric value.",
  heightMapDimensionsAreInconsistent: "Height map dimensions are inconsistent.",
  heightMapDimensionsAreInconsistentOrExceedTheSupported:
    "Height map dimensions are inconsistent or exceed the supported grid size.",
  heightMapProbing: "Height map probing",
  heightMapResponseExceededItsLimitOrContainsInvalid:
    "Height map response exceeded its limit or contains invalid text.",
  heightMapResponseExceededItsSizeLimit:
    "Height map response exceeded its size limit.",
  heightMapResponseIsIncompleteItsAcknowledgementIsMissing:
    "Height map response is incomplete; its acknowledgement is missing.",
  heightMapRetrievalTimedOutTheRequestWasNot:
    "Height-map retrieval timed out. The request was not retried.",
  heightMapRowExceedsTheSupportedGridSize:
    "Height map row exceeds the supported grid size.",
  heightMapRowIsMalformed: "Height map row is malformed.",
  heightMapZ1Firmware: "Height map (Z1 firmware)",
  heightV2: "height",
  heightsMeasured: "Heights measured",
  hold: "Hold",
  holderMustBeAnObject: "holder must be an object.",
  holderSegment: "Holder segment {{p0}}:",
  holdsAProbeOfUnknownProfileSayWhatIt:
    "{{p0}} holds {{p1}}, a probe of unknown profile: say what it touches in the tool library, or assign another probe.",
  holdsButTheDoesNotWithAProbeLike:
    "{{p0}} holds {{p1}}, but the {{p2}} does not {{p3}} with a probe like it: assign another probe, or correct the probe's profile in the tool library.",
  holdsTextThatIsNotNcWords: "holds text that is not NC words",
  holdsTheProgramsStockButItHasNo3d:
    "{{p0}} holds the program's stock, but it has no 3D model, so the plate does not have it.",
  holdsTheProgramsStockButTheFixtureLibraryHas:
    "{{p0}} holds the program's stock, but the fixture library has no fixture of that name, so the plate does not have it.",
  holdsWhichCannotProbeForThisOperationAssignA:
    "{{p0}} holds {{p1}}, which cannot probe for this operation: assign a probe that can, or correct the probe's profile in the tool library.",
  holdsWhichIsNotAProbeAssignAProbe:
    "{{p0}} holds {{p1}}, which is not a probe: assign a probe.",
  home: "Home",
  homeAllReportedAxesBeforeRun: "Home all reported axes before Run.",
  homeSwitchReadsClosed: "Home switch reads closed",
  homeSwitchReadsClosedV2: "{{p0}} home switch reads closed",
  homeSwitchesReadClosed: "{{p0}} home switches read closed",
  homeTheActuatorBeforeOpeningTheCollet:
    "Home the actuator before opening the collet.",
  homeTheActuatorBeforeUsingThisControl:
    "Home the actuator before using this control.",
  homeTheMachineBeforeRunningAProgramItsPosition:
    "Home the machine before running a program: its position may have changed.",
  homeV2: "home",
  homingFailed: "Homing failed",
  homingFailedAlarm2WhatTheHomeSwitchesRead:
    "Homing failed (alarm 2): what the home switches read tells a blocked axis from a switch that does not close.",
  homingRequiresAnIdleMachineWithTheSpindleStopped:
    "Homing requires an idle machine with the spindle stopped.",
  howFarACutMayReachBelowTheStock:
    "How far a cut may reach below the stock bottom, into what the stock lies on.",
  howFarBelowTheStockTopACutMay:
    "How far below the stock top a cut may reach, in total, without a cutout's planned overcut.",
  howFarBelowTheTopWhichTheProbeTouches:
    "How far below the top, which the probe touches first, it touches the sides.",
  howFarInTheProbeMovesOutFromWhere:
    "How far in {{p0}} the probe moves out from where it starts, then comes down and touches back: past a corner's side, or a boss's, which takes more than half the boss plus the ball's radius. A pocket's centring searches this far each way.",
  howFarTheProbeSearchesDownBeforeTheMachine:
    "How far the probe searches down before the machine alarms. After a probe change, or the travel to an anchor, it starts near the top of Z travel.",
  howFarTheProbeSearchesDownBeforeTheMachineV2:
    "How far the probe searches down before the machine alarms. After a probe change it starts near the top of Z travel. The machine's own Z probe, run from a stored anchor on a plate whose program sets work X and Y, searches to its tool rack Z instead.",
  howFastTheProbesLaserFollowsTheOutline:
    "How fast the probe's laser follows the outline.",
  hss: "hss",
  idle: "Idle",
  ignore: "Ignore",
  in: "{{k0}} in {{k1}}",
  inKicadPutTheDrillPlaceFileOriginOn:
    "In KiCad, put the drill/place file origin on the board's bottom-left corner (Place › Drill/Place File Origin), plot with Use drill/place file origin and the drill files from the same origin, then replace this operation's file.",
  inKicadPutTheDrillPlaceFileOriginWhere:
    "In KiCad, put the drill/place file origin where the work origin falls relative to the board (Place › Drill/Place File Origin), plot with Use drill/place file origin and drill files from the same origin, then replace this operation's file.",
  incompatibleSetup: "Incompatible setup",
  incompleteActuatorSettings: "Incomplete actuator settings.",
  incompleteOpenspindleSetupDefinition:
    "Incomplete OpenSpindle setup definition.",
  innerCorner: "Inner corner",
  innerCornerV2: "{{p0}} inner corner",
  innerCornerWith: "{{p0}} inner corner with {{p1}}",
  insertVBit: "Insert V-bit {{n0}}",
  insideCorner: "Inside corner",
  interruptedByStop: "Interrupted by Stop.",
  invalidActuatorStatus: "Invalid actuator status.",
  invalidCalibratedProposal: "Invalid calibrated proposal",
  invalidCameraPerimeter: "Invalid camera perimeter",
  invalidConfigurationBlockSize: "Invalid configuration block size.",
  invalidConfigurationFileSize: "Invalid configuration file size.",
  invalidConfigurationTransferResponse:
    "Invalid configuration transfer response.",
  invalidDefinition: "invalid definition",
  invalidDeviceFrameFooter: "Invalid device frame footer.",
  invalidDeviceFrameLength: "Invalid device frame length.",
  invalidDeviceResponse: "Invalid device response.",
  invalidDiscriminatorValueExpected:
    "Invalid discriminator value. Expected {{p0}}",
  invalidFileVerificationSize: "Invalid file verification size.",
  invalidHeightMapResponse: "Invalid height map response.",
  invalidIdentifier: "Invalid identifier.",
  invalidInput: "Invalid input",
  invalidInputExpected: "Invalid input: expected {{p0}}",
  invalidInputExpectedReceived:
    "Invalid input: expected {{p0}}, received {{p1}}",
  invalidLocalCalibration: "Invalid local calibration",
  invalidModelData: "Invalid model data.",
  invalidNativeTool: "Invalid native tool: {{p0}}",
  invalidNcProgram: "Invalid NC program.",
  invalidNumberMustBeAMultipleOf:
    "Invalid number: must be a multiple of {{p0}}",
  invalidOpenspindleSetupData: "Invalid OpenSpindle setup data.",
  invalidOptionExpectedOneOf: "Invalid option: expected one of {{p0}}",
  invalidPhotoData: "Invalid photo data.",
  invalidPlateAssists: "Invalid plate assists.",
  invalidProbeRecord: "Invalid probe record",
  invalidProbeSurvey: "Invalid probe survey.",
  invalidSimulationMask: "Invalid simulation mask",
  invalidStepControlEscape: "Invalid STEP control escape.",
  invalidStepUnicodeCodePoint: "Invalid STEP Unicode code point.",
  invalidStringMustMatchPattern: "Invalid string: must match pattern {{p0}}",
  invalidTool: "Invalid tool",
  invalidToolV2: "Invalid tool.",
  invalidUploadedFileChecksumResponse:
    "Invalid uploaded-file checksum response.",
  ironStainless: "IRON/STAINLESS",
  isABedBedsStayInPlaceWithoutA:
    "{{p0}} is a bed: beds stay in place without a lock.",
  isABlockDeleteLine: "is a block-delete line",
  isFromAnEarlierVersionOfOpenspindleWhichThis:
    "{{p0}} is from an earlier version of OpenSpindle, which this version cannot read.",
  isInButTheNeedsItInT:
    "{{p0}} is in {{p1}}, but the {{p2}} needs it in T{{p3}}.",
  isInProgress: "{{p0}} is in progress.",
  isLargerThan: "{{p0}} is larger than {{p1}}.",
  isLargerThanBytes: "{{p0}} is larger than {{p1}} bytes.",
  isLockedSoItStaysWhereItIsNot:
    "{{p0}} is locked, so it stays where it is, not where the program has it.",
  isLockedUnlockItToMoveIt: "{{p0}} is locked. Unlock it to move it.",
  isLockedUnlockItToRemoveIt: "{{p0}} is locked. Unlock it to remove it.",
  isMmInTheProgramButMmInThe:
    "{{p0}} is {{p1}} mm in the program but {{p2}} mm in the fixture library: check where the plate has it.",
  isNotABed: "{{p0}} is not a bed.",
  isNotAFile: "{{p0}} is not a file.",
  isNotAProgramYouCanRun: "{{p0}} is not a program you can run.",
  isNotASetting: "{{p0}} is not a setting.",
  isNotAToolLibraryObject: "{{p0}} is not a tool library object.",
  isNotCheckedThePlateHasNoStock:
    "{{p0}} is not checked: the plate has no stock.",
  isNotIn: "{{p0}}: {{p1}} is not in {{p2}}.",
  isNotInAReadableFormat: "{{p0}} is not in a readable format.",
  isNotInTheToolRack: "{{p0}} ({{p1}}) is not in the tool rack.",
  isNotInThisPlatesToolTable: "{{p0}} is not in this plate's tool table.",
  isNotValidUtf8Json: "{{p0}} is not valid UTF-8 JSON.",
  isNotValidUtf8Text: "{{p0}} is not valid UTF-8 text.",
  isNowWhichCannotProbeWithInTAssign:
    "{{p0}} is now {{p1}}, which cannot probe with {{p2}} in T{{p3}}: assign a probe it runs with.",
  isRequired: "{{p0}} is required.",
  isThe3dProbeSlotAssignAProbe: "{{p0}} is the 3D probe slot; assign a probe.",
  isTheProbeSlotAssignAProbe: "{{p0}} is the probe slot; assign a probe.",
  isTheSlotAssignAProbe: "{{p0}} is the {{p1}} slot; assign a probe.",
  isUnsupported: "{{p0}} is unsupported.",
  isUnsupportedV2: "Is unsupported.",
  isUnsupportedWhenCombiningOperationsExportPlainThreeAxis:
    "{{p0}}{{p1}} is unsupported when combining operations. Export plain three-axis NC without offsets, compensation, cycles or subprograms.",
  itCannotBeUsed: "It cannot be used.",
  itCouldNotBePlayed: "it could not be played.",
  itCouldNotListenOn: "It could not listen on {{p0}}:{{p1}}: {{p2}}.",
  itHasNoEndOfCentralDirectoryRecord:
    "it has no end-of-central-directory record",
  itHoldsMoreThan256JsonFilesOrOf:
    "it holds more than 256 JSON files or {{p0}} of JSON.",
  itIsInvalid: "it is invalid",
  itIsNoLongerOnThePlate: "It is no longer on the plate.",
  itIsNotAFixtureLibrary: "it is not a fixture library",
  itIsNotAToolAndStockLibrary: "it is not a tool and stock library",
  itIsNotAZipArchive: "it is not a zip archive.",
  itIsNotValid: "It is not valid.",
  itIsSmallerThanAZipFilesFixedHeader:
    "it is smaller than a zip file's fixed header",
  itMarksZip64FieldsButHasNoZip64Locator:
    "it marks ZIP64 fields but has no ZIP64 locator",
  itUnpacksToMoreThan: "it unpacks to more than {{p0}}.",
  itWasExportedByANewerVersionOfOpenspindle:
    "It was exported by a newer version of OpenSpindle.",
  itWasExportedByAnEarlierVersionOfOpenspindle:
    "It was exported by an earlier version of OpenSpindle, which this version cannot read.",
  its3dModelIsUnreadable: "Its 3D model is unreadable.",
  its3dModelIsUnreadableV2: "its 3D model is unreadable.",
  itsAnchorsBelongToAnotherDevice: "Its anchors belong to another device.",
  itsArchiveTakesMoreThan: "its archive takes more than {{p0}}",
  itsDataIsCorrupt: "its data is corrupt",
  itsDefaultBedSetupIsNotOneOfIts:
    "Its default bed setup is not one of its bed setups.",
  itsDevicesAnchorsHoldABedSetups: "Its device's anchors hold a bed setup's.",
  itsEmbeddedSetupIsInvalid: "Its embedded setup is invalid: {{p0}}",
  itsOutcomeIsUnknownCheckTheMachineBeforeReconnecting:
    "Its outcome is unknown; check the machine before reconnecting.",
  itsToolsAndTheirFilesTakeMoreThan:
    "its tools and their files take more than {{p0}}",
  itsToolsTakeMoreThanOfJson: "its tools take more than {{p0}} of JSON",
  itsZip64EndOfCentralDirectoryRecordHasThe:
    "its ZIP64 end-of-central-directory record has the wrong signature",
  jobPartOfCompleted: "Job {{p0}}: part {{p1}} of {{p2}} completed",
  jobPhasePreparing: "preparing",
  jobPhaseUploading: "uploading",
  jobPhaseVerifying: "verifying",
  jobPhaseStarting: "starting",
  jobPhaseRunning: "running",
  jobPhasePaused: "paused",
  jobPhaseFinishing: "finishing",
  jobPhaseCleaning: "cleaning",
  jobPhaseCompleted: "completed",
  jobPhaseStopped: "stopped",
  jobPhaseFailed: "failed",
  jobPhaseUnverified: "unverified",
  jobPhaseLost: "lost",
  jobPhaseChange: "Job {{p0}}: {{k1}} → {{k2}}",
  jobPhaseChangeBecause: "Job {{p0}}: {{k1}} → {{k2}} ({{p3}})",
  jog: "Jog",
  jogDistanceMustBeMm: "Jog distance must be {{p0}}–{{p1}} mm.",
  jogDistanceMustNotBe0: "Jog distance must not be 0.",
  jogSpeedIsAShareOfTheMaximumAt:
    "Jog speed is a share of the maximum, at most 1.",
  jogSpeedMustBe: "Jog speed must be {{p0}}–{{p1}}%.",
  jogV2: "jog",
  juiceGrooveBit: "Juice groove bit {{n0}}",
  keepTheProgramAsItIs: "Keep the program as it is.",
  kind: "kind",
  lBracketThick: "L-bracket · thick",
  lBracketThin: "L-bracket · thin",
  lanDiscoveryFailed: "LAN discovery failed: {{p0}}",
  laser: "Laser",
  left: "Left",
  leftEdge: "Left edge",
  leftV2: "left",
  lengthOffset: "length Offset",
  levelSurface: "Level surface",
  liftAboveTheProbedSurfaceOnceWorkZIs:
    "Lift above the probed surface once work Z is set.",
  limitSwitchHit: "Limit switch hit",
  line: "{{p0}}, line {{p1}}: {{p2}}",
  lineChangesToolsM6WithoutAToolNumberWhich:
    "Line {{p0}} changes tools (M6) without a tool number, which the Z1 ignores. Select the tool with a T word first.",
  lineExceedsTheFirmwaresByteLineLimitAfterNormalization:
    "Line {{p0}} exceeds the firmware's {{p1}}-byte line limit after normalization.",
  lineExportAPlainNcFileFirst:
    "Line {{p0}} {{p1}}; export a plain NC file first.",
  lineHasANumberOutOfRangeSoThe:
    "{{p0}}, line {{p1}}, has a number out of range, so the machine cannot run it as written{{p2}}.",
  lineHasANumberOutOfRangeSoTheV2:
    "Line {{p0}} has a number out of range, so the machine cannot run it as written.",
  lineHasANumberOutOfRangeSoTheV3:
    "Line {{p0}} has a number out of range, so the machine cannot run it as written{{p1}}.",
  lineHasAnUnclosedCommentSoTheMachineCannot:
    "{{p0}}, line {{p1}}, has an unclosed comment, so the machine cannot run it as written{{p2}}.",
  lineHasAnUnclosedCommentSoTheMachineCannotV2:
    "Line {{p0}} has an unclosed comment, so the machine cannot run it as written.",
  lineHasAnUnclosedCommentSoTheMachineCannotV3:
    "Line {{p0}} has an unclosed comment, so the machine cannot run it as written{{p1}}.",
  lineHasAnUnmatchedCommentDelimiterSoTheMachine:
    "{{p0}}, line {{p1}}, has an unmatched comment delimiter, so the machine cannot run it as written{{p2}}.",
  lineHasAnUnmatchedCommentDelimiterSoTheMachineV2:
    "Line {{p0}} has an unmatched comment delimiter, so the machine cannot run it as written.",
  lineHasAnUnmatchedCommentDelimiterSoTheMachineV3:
    "Line {{p0}} has an unmatched comment delimiter, so the machine cannot run it as written{{p1}}.",
  lineHoldsTextThatIsNotNcWordsSo:
    "{{p0}}, line {{p1}}, holds text that is not NC words, so the machine cannot run it as written{{p2}}.",
  lineHoldsTextThatIsNotNcWordsSoV2:
    "Line {{p0}} holds text that is not NC words, so the machine cannot run it as written.",
  lineHoldsTextThatIsNotNcWordsSoV3:
    "Line {{p0}} holds text that is not NC words, so the machine cannot run it as written{{p1}}.",
  lineIsABlockDeleteLineSoTheMachine:
    "{{p0}}, line {{p1}}, is a block-delete line, so the machine cannot run it as written{{p2}}.",
  lineIsABlockDeleteLineSoTheMachineV2:
    "Line {{p0}} is a block-delete line, so the machine cannot run it as written.",
  lineIsABlockDeleteLineSoTheMachineV3:
    "Line {{p0}} is a block-delete line, so the machine cannot run it as written{{p1}}.",
  lineIsNotASupportedPlainNcBlock:
    "Line {{p0}} is not a supported plain NC block.",
  lineIsNotNcTheZ1FirmwareWouldTreat:
    "Line {{p0}} is not NC; the Z1 firmware would treat it as a console command.",
  lineOf: "Line {{n0}} of {{p1}}.",
  lineStartsTheSpindleWhereTheZ1WouldNot:
    "Line {{p0}} starts the spindle where the Z1 would not read the program's speed with it. Put its M3 or M4 on a line of its own.",
  lineUsesATransportChecksumSoTheMachineCannot:
    "{{p0}}, line {{p1}}, uses a transport checksum, so the machine cannot run it as written{{p2}}.",
  lineUsesATransportChecksumSoTheMachineCannotV2:
    "Line {{p0}} uses a transport checksum, so the machine cannot run it as written.",
  lineUsesATransportChecksumSoTheMachineCannotV3:
    "Line {{p0}} uses a transport checksum, so the machine cannot run it as written{{p1}}.",
  lineV2: "Line {{p0}} {{p1}}.",
  lineV3: "{{p0}}, line {{n1}}",
  lineV4: "Line {{n0}}",
  lineV5: "line {{n0}}",
  lineWhichTheZ1FirmwareSkips:
    "Line {{p0}} {{p1}}, which the Z1 firmware skips.",
  linesAnd: "lines {{n0}} and {{n1}}",
  linesAndMore: "lines {{p0}} and {{p1}} more",
  linesAndMoreV2: "Lines {{p0}} and {{p1}} more",
  linesAndV2: "lines {{n0}}, {{n1}} and {{n2}}",
  linesAndV3: "Lines {{n0}} and {{n1}}",
  linesHaveNoToolChangeBetweenThemAndMake:
    "Lines {{p0}}–{{p1}} have no tool change between them and make a {{p2}} file of {{p3}} lines, more than the {{p4}} MiB and {{p5}} lines the machine takes at once. A program is only split at its tool changes: split that toolpath in your CAM.",
  linesOf: "Lines {{n0}} of {{p1}}.",
  linesTheAtLine: "{{p0}} lines, the {{p1}} at line {{p2}}.",
  linesTheDeepestAtLine: "{{p0}} lines, the deepest at line {{p1}}.",
  linesTheFastestAtLine: "{{p0}} lines, the fastest at line {{p1}}.",
  linesTheFirstAtLine: "{{p0}} lines, the first at line {{p1}}.",
  linesTheSteepestAtLine: "{{p0}} lines, the steepest at line {{p1}}.",
  loading: "Loading",
  log: "log",
  logV2: "Log",
  lollipopMill: "lollipop mill",
  lollipopMillV2: "Lollipop Mill",
  long: "{{n0}}, {{n1}} long",
  longZrn: "{{n0}}, {{n1}} long, ZrN",
  lowerDiameter: "lower Diameter",
  m400IsSupportedOnlyAloneInItsBlock:
    "M400 is supported only alone in its block.",
  m480NeedsItsBallDiameterDAndNonNegative:
    "M480 needs its ball diameter D and non-negative, bounded X, Y and Z.",
  m495LevelsOneGridBoundedXyPositiveAB:
    "M495 levels one grid: bounded XY, positive A B H, integer I J of at least 2 with at most 10,000 points.",
  m495ProbesZAtBoundedXYWithIts:
    "M495 probes Z at bounded X Y with its O and F offsets.",
  m4982ErasesTheToolDataAndWorkOffsets:
    "M498.2 erases the tool data and work offsets the Z1 saves.",
  m4982ZeroesTheToolNumberTheToolLengths:
    "M498.2 zeroes the tool number, the tool lengths and the G54 offsets the Z1 saves: the work zero and the tool reference probing set are lost.",
  m5Hole: "M5 hole",
  m6NeedsAnExplicitToolNumberWithinThisOperation:
    "M6 needs an explicit tool number within this operation.",
  m851IsSupportedOnlyAloneInItsBlockWith:
    "M851 is supported only alone in its block, with an optional non-negative S.",
  mIsSupportedOnlyAloneInItsBlock:
    "M{{p0}} is supported only alone in its block.",
  machineAlarm: "Machine alarm",
  machineAlarmV2: "Machine alarm {{p0}}",
  machineBed: "Machine bed",
  machineCoordinateProbeTravelNeedsBoundedXyzCoordinates:
    "Machine-coordinate probe travel needs bounded XYZ coordinates.",
  machineCoordinateProbeTravelRequiresTheOperationsProbeActive:
    "Machine-coordinate probe travel requires the operation's probe active, G21 G90 and an explicit G53 G0 block (G53 G1 only in an outline trace).",
  machineOriginRead: "Machine origin read",
  machineSettings: "Machine settings",
  machineState: "Machine state",
  machineZ: "Machine Z",
  machiningValuesAreExamplesNotAVerifiedToolMaterial:
    "Machining values are examples, not a verified tool/material recipe. Confirm work zero, tooling, clearances and depth before Run.",
  makera3dProbe: "Makera 3D Probe",
  makera3dWiredProbe: "Makera 3D Wired Probe",
  makeraWiredProbe20: "Makera Wired Probe 2.0",
  malformedStepNcProject: "Malformed STEP-NC project.",
  materialCutsPart:
    "{{p0}}: The cutter bites into the part at line {{n0}} of the program.",
  materialCutsOtherPart:
    "{{p0}}: The cutter bites into another part, {{p1}}, at line {{n0}} of the program.",
  materialLeftOver:
    "{{p0}}: Material is left on the part, last cut near line {{n0}} of the program.",
  materialLoosePart:
    "{{p0}}: The part comes loose at line {{n0}} of the program, before its cut ends.",
  materialLooseOtherPart:
    "{{p0}}: Another part, {{p1}}, comes loose at line {{n0}} of the program.",
  materialLooseWaste:
    "{{p0}}: A piece of waste comes loose at line {{n0}} of the program and can jam the cutter.",
  materialNotCleared:
    "{{p0}}: Material stands on the part where the cutter had room to go, last cut near line {{n0}} of the program.",
  materialUnknownTool:
    "{{p0}}: The shape of tool T{{n0}}, used at line {{n1}} of the program, is not known: set its diameter in the tool library.",
  materialRapid:
    "{{p0}}: A rapid move goes through {{n0}} mm of material at line {{n1}} of the program.",
  materialTooDeep:
    "{{p0}}: The cutter goes {{n0}} mm under the stock at line {{n1}} of the program, deeper than set.",
  matte: "Matte",
  maxCutDepth: "Max cut depth",
  maxCuttingFeed: "Max cutting feed",
  maxDepthUnderTheStock: "Max depth under the stock",
  maxDiameter: "max Diameter",
  maxPlungeRate: "Max plunge rate",
  maximumThreadPitch: "Maximum thread pitch",
  mb: "{{n0}} MB",
  mdfLaminate: "MDF/Laminate",
  mdfLaminateV2: "MDF/LAMINATE",
  mdfLiminate: "MDF/LIMINATE",
  mdfSoftwood: "MDF/SOFTWOOD",
  mdfWasteboard: "MDF wasteboard",
  mergedDuplicateFusionGuidRecordSPreferringMillimeterDefinitions:
    "Merged {{p0}} duplicate Fusion GUID record(s), preferring millimeter definitions.",
  message: "Message",
  metal: "Metal",
  metalBallNose: "Metal ball nose {{n0}}",
  metalEngravingBit: "Metal engraving bit {{n0}}",
  metalOFlute: "Metal O-flute {{n0}}",
  metalV2: "metal",
  millDrill: "Mill drill",
  missingContourCalibration: "Missing contour calibration",
  missingStepNcProjectManifest: "Missing STEP-NC project manifest.",
  mist: "mist",
  modeCancelsG40G49G80: "Mode cancels (G40, G49, G80)",
  model: "Model",
  modelBoundsMustNotBeInverted: "Model bounds must not be inverted.",
  modelFilesMustBeMbOrSmaller: "Model files must be {{p0}} MB or smaller.",
  modelV2: "model",
  modelsMustBeMbOrSmaller: "Models must be {{p0}} MB or smaller.",
  moreLinesCannotEither: "; {{p0}} more lines cannot either",
  moreTools: "{{n0}} more tools",
  mortiseCompressionEndMill: "Mortise compression end mill {{n0}}",
  motion: "Motion",
  mountPointIdsRepeat: "Mount point ids repeat.",
  moveIntoTheStockWithG1RatherThanG0:
    "Move into the stock with G1 rather than G0.",
  movesOnTheSameLinesRunAsProgrammed:
    "Moves on the same lines run as programmed.",
  movesRapidlyMmBelowZ0WhereItCuts:
    "moves rapidly {{p0}} mm below Z0 where it cuts",
  movesRapidlyMmBelowZ0WhereItCutsV2:
    "{{p0}} moves rapidly {{p1}} mm below Z0 where it cuts.",
  movesRapidlyMmIntoTheStock: "moves rapidly {{p0}} mm into the stock",
  movesRapidlyMmIntoTheStockV2:
    "{{p0}} moves rapidly {{p1}} mm into the stock.",
  mustBeABundledImageOrAPngJpeg:
    "must be a bundled image or a PNG, JPEG or WebP data URL, or unknown.",
  mustBeABundledImageOrAPngJpegV2:
    "{{p0}} must be a bundled image or a PNG, JPEG or WebP data URL, or unknown.",
  mustBeABundledModelOrABinaryGltf:
    "must be a bundled model or a binary glTF data URL, or unknown.",
  mustBeABundledModelOrABinaryGltfV2:
    "{{p0}} must be a bundled model or a binary glTF data URL, or unknown.",
  mustBeAFiniteNumber: "{{p0}} must be a finite number.",
  mustBeAJsonObjectOrUnknown: "must be a JSON object or unknown.",
  mustBeAJsonObjectOrUnknownV2: "{{p0}} must be a JSON object or unknown.",
  mustBeANonEmptyString: "{{p0}} must be a non-empty string.",
  mustBeANonEmptyStringV2: "Must be a non-empty string.",
  mustBeANumberFromToOrLeftBlank:
    "{{p0}} must be a number from {{p1}} to {{p2}}, or left blank.",
  mustBeANumberFromToOrLeftBlankV2:
    "must be a number from {{p0}} to {{p1}}, or left blank.",
  mustBeANumberFromToOrLeftBlankV3:
    "Must be a number from {{p0}} to {{p1}}, or left blank.",
  mustBeANumberFromToOrUnknown:
    "must be a number from {{p0}} to {{p1}}, or unknown.",
  mustBeANumberFromToOrUnknownV2:
    "{{p0}} must be a number from {{p1}} to {{p2}}, or unknown.",
  mustBeAWholeNumber: "{{p0}} must be a whole number.",
  mustBeAnArray: "{{p0}} must be an array.",
  mustBeAnArrayOfAtMost1000Entries:
    "{{p0}} must be an array of at most 1000 entries.",
  mustBeAnIntegerFromToOrLeftBlank:
    "{{p0}} must be an integer from {{p1}} to {{p2}}, or left blank.",
  mustBeAnIntegerFromToOrLeftBlankV2:
    "Must be an integer from {{p0}} to {{p1}}, or left blank.",
  mustBeAnIntegerFromToOrUnknown:
    "must be an integer from {{p0}} to {{p1}}, or unknown.",
  mustBeAnIntegerFromToOrUnknownV2:
    "{{p0}} must be an integer from {{p1}} to {{p2}}, or unknown.",
  mustBeAnObject: "{{p0}} must be an object.",
  mustBeAnObjectOrUnknown: "{{p0}} must be an object or unknown.",
  mustBeAtMostMm: "{{p0}} must be at most {{p1}} mm.",
  mustBeFromTo: "{{p0}} must be from {{p1}} to {{p2}}{{p3}}.",
  mustBeFromToV2: "{{p0}} must be from {{p1}} to {{p2}} {{p3}}.",
  mustBeGreaterThan0Mm: "{{p0}} must be greater than 0 mm.",
  mustBeLeftBlankUnlessTheToolIsA:
    "{{p0}} must be left blank unless the tool is a probe.",
  mustBeRightLeftOrLeftBlank: "{{p0}} must be right, left, or left blank.",
  mustBeRightLeftOrUnknown: "{{p0}} must be right, left, or unknown.",
  mustBeText: "{{p0}} must be text.",
  mustBeTextOrLeftBlank: "{{p0}} must be text or left blank.",
  mustBeTextOrLeftBlankV2: "Must be text or left blank.",
  mustBeTextOrUnknown: "{{p0}} must be text or unknown.",
  mustBeTrueFalseOrLeftBlank: "{{p0}} must be true, false, or left blank.",
  mustBeTrueFalseOrUnknown: "{{p0}} must be true, false, or unknown.",
  mustBeTrueOrFalse: "{{p0}} must be true or false.",
  mustBeUnique: "{{p0}} must be unique.",
  mustBeUniqueV2: "Must be unique.",
  mustBeUnknownUnlessTheToolIsAProbe:
    "{{p0}} must be unknown unless the tool is a probe.",
  mustBeZOrXyz: "{{p0}} must be z or xyz.",
  mustContainAtMost1000Entries: "{{p0}} must contain at most 1000 entries.",
  n1ChosenEdgeIsOfSomethingThePlateNo:
    "1 chosen edge is of something the plate no longer has on its bed, or that no longer lies flat: remove it.",
  n1Field: "1 field",
  n1FixtureModelIsNotInYourModelsLibrary:
    "1 fixture model is not in your Models library, so the project does not include it.",
  n1MmStepEnd: "1 mm step, end",
  n1MmStepSide: "1 mm step, side",
  n1MoreLineCannotEither: "; 1 more line cannot either",
  n1MoreTool: "1 more tool",
  n1Placement: "1 placement",
  n1Point: "1 point",
  n1SuppressedPath: "1 suppressed path",
  n35MmStepEnd: "3.5 mm step, end",
  n35MmStepSide: "3.5 mm step, side",
  n3dProbe: "3D probe",
  n3dProbing: "3D probing",
  n3dProbingAfterTheProbeGrid: "3D probing after the probe grid",
  n3dProbingAnchorsRead: "3D probing anchors read",
  n3dProbingStartAboveWhatIsUnderIt: "3D probing start above what is under it",
  n3dProbingWasSetForAMmBallIt:
    "3D probing was set for a {{p0}} mm ball; it now takes the ball of the probe in T{{p1}}, which holds no probe from the tool library: assign the probe you use.",
  n3dProbingWasSetForAMmBallItV2:
    "3D probing was set for a {{p0}} mm ball; it now takes the ball of the probe in T{{p1}}, {{p2}}, which has no ball set: assign the probe you use, or set its ball in the tool library.",
  n3dProbingWasSetForAMmBallItV3:
    "3D probing was set for a {{p0}} mm ball; it now takes the ball of the probe in T{{p1}}, {{p2}} ({{p3}} mm): assign the probe you use, or correct its ball in the tool library.",
  n3dProbingZ1Routines: "3D probing (Z1 routines)",
  n3dTouchProbeWithIts18ShankFitted:
    "3D touch probe with its 1/8″ shank fitted and a Ø2 mm ruby ball on an M2 stylus. The Z1 firmware selects it as T9999.",
  n3dViewUnavailable: "3D view unavailable.",
  n4thAxisModule: "4th axis module",
  name: "name",
  nameTheAnchorsToStore: "Name the anchors to store.",
  ncContainsUnsupportedControlCharacters:
    "NC contains unsupported control characters.",
  ncFile: "NC file",
  ncProgram: "NC program",
  ncProgramV2: "nc program",
  ncSourceContainsAnUnsupportedControlCharacter:
    "NC source contains an unsupported control character.",
  next: "Next",
  no2dCanvasToDecodeThePhotoIn: "No 2D canvas to decode the photo in.",
  noActuatorFaultToClear: "No actuator fault to clear.",
  noCommandWasRetried: "No command was retried.",
  noFixtureUsesTheModel: 'No fixture uses the model "{{p0}}".',
  noFreshCameraSurvey: "No fresh camera survey",
  noHeightMapFromEarlierProbing: "No height map from earlier probing",
  noHeightStandsOutFromTheFittedSurfaceBy:
    "No height stands out from the fitted surface by more than probe noise.",
  noLongerHasTheNcProgramInFusion360:
    "{{p0}} no longer has the NC program {{p1}} in Fusion 360.",
  noLongerHasWhichThisOperationIsImportIt:
    "{{p0}} no longer has {{p1}}, which this operation is. Import it again instead.",
  noMatchingReviewableOperation: "No matching reviewable operation",
  noMovesAreCheckedThePlateHasNoProgram:
    "No moves are checked: the plate has no program.",
  noMovesAreCheckedThePlateHasNoStock:
    "No moves are checked: the plate has no stock and nothing cuts.",
  noOperationInProgress: "No operation in progress",
  noOutliers: "No outliers",
  noProgramRunning: "No program running",
  noProgramUnderReset: "No program under Reset",
  noToolWasFoundWhereOneWasExpectedCheck:
    "No tool was found where one was expected. Check the tool rack.",
  nonAsciiCharacterOutsideAStepEscape:
    "Non-ASCII character outside a STEP escape.",
  none: "None",
  nonoptional: "nonoptional",
  notHomed: "Not homed",
  notStarted: "not started",
  nothingTheMachineCutsChanges: "Nothing the machine cuts changes.",
  nothingTheMachineDoesChanges: "Nothing the machine does changes.",
  nothingToTraceTraceEdgesOfTheStockOr:
    "Nothing to trace: {{p0}} Trace edges of the stock or fixtures instead.",
  null: "null",
  number: "number",
  oFlute: "O-flute {{n0}}",
  object: "object",
  ofHasNoMeasuredHeight: "{{p0}} of {{p1}} has no measured height.",
  ofHaveNoMeasuredHeight: "{{p0}} of {{p1}} have no measured height.",
  ofItsEmbeddedSetupLeftOutWhichThisVersion:
    "{{p0}} of its embedded setup {{p1}} left out, which this version of OpenSpindle does not use: {{p2}}.",
  ofNoLongerMatchAPathOfItsToolpath:
    "{{p0}} of {{p1}} no longer match a path of its toolpath, which cuts elsewhere now. Check which paths it suppresses.",
  ofNoLongerMatchesAPathOfItsToolpath:
    "{{p0}} of {{p1}} no longer matches a path of its toolpath, which cuts elsewhere now. Check which paths it suppresses.",
  offset: "{{p0}} (offset {{p1}})",
  onceItsCauseIsFixedResetTheMachineTo:
    "Once its cause is fixed, reset the machine to clear it.",
  onceItsCauseIsFixedSwitchTheMachineOff:
    "Once its cause is fixed, switch the machine off and on to clear it.",
  onceItsCauseIsFixedUnlockTheMachineAnd:
    "Once its cause is fixed, unlock the machine, and home it before running.",
  onlyAProbeFillsAProbeSlotT0And:
    "Only a probe fills a probe slot: T0, and the 3D probe's.",
  onlyFilesCanBeLinked: "Only {{p0}} files can be linked.",
  onlyGltf20ModelsAreSupported: "Only glTF 2.0 models are supported.",
  onlyPlainNcWordsCanBeCombinedMacrosChecksums:
    "Only plain NC words can be combined; macros, checksums and control flow are unsupported.",
  onlyTheOpenspindleAppMayDoThis: "Only the OpenSpindle app may do this.",
  onlyTheSimulatorTakesABed: "Only the simulator takes a bed.",
  openInFusion360ToUpdateThisOperationFrom:
    "Open {{p0}} in Fusion 360 to update this operation from its NC program {{p1}}.",
  opened: "Opened {{p0}}.",
  openspindleBridgeCouldNotCompleteTheRequestCheckFusion:
    "OpenSpindle Bridge could not complete the request. Check Fusion 360, then try again.",
  openspindleFailedToStart: "OpenSpindle failed to start",
  openspindleProject: "OpenSpindle project",
  openspindleProjectStpnc: "OpenSpindle project.stpnc",
  openspindleRanIntoAnError: "OpenSpindle ran into an error",
  openspindleRunsOnlyAsItsDesktopApp:
    "OpenSpindle runs only as its desktop app.",
  openspindleSetupDataExceedsItsLimit:
    "OpenSpindle setup data exceeds its limit.",
  openspindleSetupDataIsCorrupted: "OpenSpindle setup data is corrupted.",
  openspindlesMachineProcessIsNotRunning:
    "OpenSpindle's machine process is not running.",
  openspindlesMachineProcessStoppedExitCodeWhichEndedThe:
    "OpenSpindle's machine process stopped (exit code {{p0}}), which ended the connection. A running program keeps running on the machine: connect again to follow or stop it.",
  openspindlesMachineProcessStoppedTimesWithinAMinuteExit:
    "OpenSpindle's machine process stopped {{p0}} times within a minute (exit code {{p1}}) and was not started again. A running program keeps running on the machine: restart OpenSpindle to connect again.",
  openspindlesMachineProcessStoppedWhichEndedTheConnectionA:
    "OpenSpindle's machine process stopped, which ended the connection. A running program keeps running on the machine.",
  operation: "Operation",
  operationBindsMoreThanOnce: 'Operation "{{p0}}" binds {{p1}} more than once.',
  operationBindsToNumberedToolsBindNumberedEntriesAnd:
    "Operation \"{{p0}}\" binds {{p1}} to {{p2}}: numbered tools bind numbered entries, and the program's tool binds the program's tool.",
  operationBindsToWhichIsNotInTheTool:
    'Operation "{{p0}}" binds {{p1}} to {{p2}}, which is not in the tool table.',
  operationIdAppearsMoreThanOnce:
    'Operation id "{{p0}}" appears more than once.',
  operationV2: "operation",
  operations: "Operations",
  optionalBlocksCannotBeCombinedSafely:
    "Optional blocks cannot be combined safely.",
  optionalPauseM1: "Optional pause (M1)",
  orFileName: "{{p0}} or {{p1}} file name",
  outerCorner: "Outer corner",
  outlineAtTheWorkOrigin: "Outline at the work origin",
  outlineBeforeMachining: "Outline before machining",
  outlineOnTheStock: "Outline on the stock",
  outlineTrace: "Outline trace",
  outsideCameraReferences: "Outside camera references",
  outsideCorner: "Outside corner",
  overallLength: "Overall length",
  overrideMustBeAWholePercentage: "Override must be a whole percentage.",
  overrideMustBeAnIntegerFromToPercent:
    "Override must be an integer from {{p0}} to {{p1}} percent.",
  overridesRequireAnIdleRunningOrPausedMachine:
    "Overrides require an idle, running or paused machine.",
  partOf: "part {{n0}} of {{n1}}",
  partOfDidNotStart: "Part {{p0}} of {{p1}} did not start: {{p2}}",
  pathControlMustBeG61G611OrG64:
    "Path control must be G61, G61.1 or G64 with optional non-negative P and Q, alone in its block.",
  pathsLeftToCut: "Paths left to cut",
  pause: "Pause",
  pauseM0: "Pause (M0)",
  pauseRequiresARunningProgram: "Pause requires a running program.",
  pauseV2: "pause",
  pcb2gcodeAtFoundAutomatically:
    "pcb2gcode {{p0}} at {{p1}}, found automatically",
  pcbFile: "PCB file",
  pcbFileV2: "pcb file",
  pcbOnTheStock: "PCB on the stock",
  pcbPlottedFromItsBottomLeftCorner: "PCB plotted from its bottom-left corner",
  peakToValleyDeviationFromAPlaneIsMm:
    "Peak-to-valley deviation from a plane is {{p0}} mm, more than {{p1}} mm. Check that the stock lies flat.",
  peakToValleyDeviationFromAPlaneIsMmV2:
    "Peak-to-valley deviation from a plane is {{p0}} mm, within {{p1}} mm.",
  placements: "{{n0}} placements",
  planesUnitsAndModes: "Planes, units and modes",
  plastic: "Plastic",
  plasticAcrylic: "PLASTIC/ACRYLIC",
  plasticV2: "plastic",
  plasticV3: "PLASTIC",
  plate: "Plate",
  plateAnchorsBelongToAnotherDevice: "Plate anchors belong to another device.",
  plateIdAppearsMoreThanOnceInThisVersion:
    'Plate id "{{p0}}" appears more than once in this version.',
  plateSettingsAndEditableOperationsExceedThe32Mib:
    "Plate settings and editable operations exceed the 32 MiB limit.",
  plateV2: "plate",
  plateV3: "Plate {{n0}}",
  playsAFileOnTheZ1OutsideRun: "plays a file on the Z1 outside Run",
  playsAFileOnTheZ1OutsideRunV2: "{{p0}} plays a file on the Z1 outside Run.",
  plungeAtMmMinOrSlowerOrRampIn:
    "Plunge at {{p0}} mm/min or slower, or ramp in.",
  plungesAtUpToMmMinOverTheMm:
    "plunges at up to {{p0}} mm/min, over the {{p1}} mm/min limit",
  plungesAtUpToMmMinOverTheMmV2:
    "{{p0}} plunges at up to {{p1}} mm/min, over the {{p2}} mm/min limit.",
  pocketCenter: "Pocket center",
  pointAngle: "point Angle",
  points: "{{n0}} points",
  powerJobLost:
    "The connection was lost during a job: the machine may still be moving with its spindle on. Look at it through a camera before cutting its power.",
  powerNotConnected:
    "OpenSpindle is not connected to the machine and cannot tell whether it is moving. Look at it through a camera before cutting its power.",
  powerSimulator:
    "OpenSpindle is connected to the simulator and cannot tell whether the real machine is moving. Look at it through a camera before cutting its power.",
  powerStopUnconfirmed:
    "The machine did not confirm the last Stop and may still be moving. Look at it through a camera before cutting its power.",
  powerNoStatus:
    "The machine no longer reports its status and may still be moving. Look at it through a camera before cutting its power.",
  powerJob:
    "A job is in progress. Use Stop first: cutting the power now could damage the tool, the probe or the piece.",
  powerOperation:
    "An operation is in progress on the machine. Wait for it to end or use Stop before cutting its power.",
  powerSpindle:
    "The spindle is turning. Stop it before cutting the machine's power.",
  powerMoving: "The machine is moving. Use Stop before cutting its power.",
  powerWaiting:
    "The machine is paused in the middle of its work. Use Stop before cutting its power.",
  powerServerAnswer:
    "The server's answer is not one of Home Assistant's. Check its address.",
  powerRedirect:
    "The server redirects to another address, which OpenSpindle does not follow to protect the access token. Enter the address it redirects to.",
  powerTokenRefused:
    "Home Assistant refused the access token. Enter another one in Settings › Power.",
  powerOutletUnknown:
    "Home Assistant does not know this outlet. Choose it again in Settings › Power.",
  powerServerFailed:
    "Home Assistant could not answer the request. Check that it is running.",
  powerServerLate: "Home Assistant did not answer in time.",
  powerServerUnreachable:
    "Home Assistant could not be reached. Check its address and the network.",
  powerChangeLate: "The outlet did not report the change in time.",
  powerAddressInvalid:
    "Enter the server's address, such as http://homeassistant.local:8123.",
  powerTokenMissing:
    "Enter the access token of this server in Settings › Power.",
  powerLeftOffActive:
    "The last restart may have left the machine off. Turn it on again first, or confirm that this warning can go.",
  powerRestartNotRecorded:
    "OpenSpindle could not write to this computer's disk, which a restart needs in case it is cut short. Free some space, or turn the machine off, then on.",
  powerBusy: "The outlet is being changed. Wait until it is done.",
  supervisionAddress:
    "Enter the supervision server's full address, starting with http:// or https://.",
  supervisionToken: "Enter the supervision server's access token.",
  supervisionBusy: "The settings are being saved.",
  powerNotConfigured: "Choose the machine's outlet in Settings › Power.",
  postProcessor: "Post processor",
  prepare: "Prepare {{p0}}",
  preparingProgramsHasEnded: "Preparing programs has ended.",
  preparingTheProgramStoppedExitCode:
    "Preparing the program stopped (exit code {{p0}}).",
  preset: "Preset {{p0}}",
  presetV2: "Preset {{n0}}: {{p1}}",
  previous: "Previous",
  privatePosixProbeDirectoryRequired: "Private POSIX probe directory required",
  probe: "probe",
  probeAHeightGrid: "probe a height grid",
  probeAHeightGridOnTheStockSurfaceThe:
    "Probe a height grid on the stock surface; the machine compensates later cuts for it.",
  probeBlocksNeedExplicitUniqueSupportedFields:
    "Probe blocks need explicit, unique supported fields.",
  probeChanged: "Probe changed",
  probeDepth: "Probe depth",
  probeDirectoryMustBePrivateAndOwnerOnly:
    "Probe directory must be private and owner-only",
  probeGridAnchorsRead: "Probe grid anchors read",
  probeGridOnTheStock: "Probe grid on the stock",
  probeGridStockSize: "Probe grid stock size",
  probeGridWithinTheStockSize: "Probe grid within the stock size",
  probeInItsSlot: "Probe in its slot",
  probeNotReady: "Probe not ready",
  probeOnlyInItsSlot: "Probe only in its slot",
  probeScan: "Probe scan",
  probeSetupCommandsAreSupportedOnlyInProbingOperations:
    "Probe setup commands are supported only in probing operations with their probe active.",
  probeTheStocksTopSurfaceAndSetWorkZ:
    "Probe the stock's top surface and set work Z there.",
  probeTravel: "Probe travel",
  probeV2: "Probe",
  probing: "Probing",
  probingAnchorsLoaded: "Probing anchors loaded",
  probingAnchorsRead: "Probing anchors read",
  probingAnchorsUnchanged: "Probing anchors unchanged",
  probingFailed: "Probing failed",
  programEnd: "Program end",
  programFlow: "Program flow",
  programNotes: "Program notes",
  programPreparation: "Program preparation",
  programProgressDisappearedWithoutTheMachinesCompletionReportCheck:
    "Program progress disappeared without the machine's completion report. Check the machine.",
  programSetup: "Program setup",
  projectAnchorsBelongToAnotherDevice:
    "Project anchors belong to another device.",
  projectTextContainsAnUnpairedUnicodeSurrogate:
    "Project text contains an unpaired Unicode surrogate.",
  protocolTrace: "Protocol trace",
  protocolTraceV2: "protocol trace",
  putsTheZ1IntoFirmwareUpdateMode: "puts the Z1 into firmware update mode",
  putsTheZ1IntoFirmwareUpdateModeV2:
    "{{p0}} puts the Z1 into firmware update mode.",
  questionOf: "Question {{n0}} of {{n1}}",
  questionnaireProgress: "Questionnaire progress",
  rackSlotOverlaps: "Rack slot {{p0}} overlaps {{p1}}.",
  radiusMill: "radius mill",
  radiusMillV2: "Radius Mill",
  rampAngle: "ramp Angle",
  rapidMoveIntoTheStock: "Rapid move into the stock",
  reachesBeyondTheStock: "{{p0}} reaches beyond the stock.",
  reachesBeyondTheStockMmFromTheWorkOrigin:
    "{{p0}} reaches beyond the stock: {{p1}} mm from the work origin, where the stock is {{p2}}.",
  reachesMmLeftOfOrBelowItsOriginSo:
    "{{p0}} reaches {{p1}} mm, left of or below its origin, so its drill/place file origin is not on the board's bottom-left corner.",
  readAgain: "Read again",
  readAnchors: "Read anchors",
  readSwitches: "Read switches",
  readTheAnchorsToSeeWhatTheDeviceStores:
    "{{p0}} Read the anchors to see what the device stores.",
  readTheAnchorsToSeeWhatTheDeviceStoresV2:
    "Read the anchors to see what the device stores.",
  readTheSwitchesAwayFromHomeEveryHomeSwitch:
    "Read the switches: away from home, every home switch should read open.",
  readingAnchors: "Reading anchors",
  readingConfiguration: "Reading configuration",
  readingSwitches: "Reading switches",
  readingTheDevicesClockTimedOut: "Reading the device's clock timed out.",
  readingTheHeightMap: "Reading the height map",
  readingTheSwitchesTimedOutItWasNotRetried:
    "Reading the switches timed out. It was not retried.",
  readsWaitForTheProgram: "Reads wait for the program",
  readsWhenTheRunningProgramEnds: "Reads when the running program ends.",
  reamer: "reamer",
  reamerV2: "Reamer",
  recommended: "Recommended",
  recoveryCopy: "Recovery copy",
  recoveryCopyV2: "recovery copy",
  rectangularProbingRequiresAHeightMapOperationActiveT0:
    "Rectangular probing requires a height-map operation, active T0, a stopped spindle and G21 G90.",
  refreshControllerStatus: "Refresh controller status",
  refusingToExportAnInvalidPlate: "Refusing to export an invalid plate: {{p0}}",
  refusingToSaveAnInvalidProject: "Refusing to save an invalid project: {{p0}}",
  relativeArcCentresG911: "Relative arc centres (G91.1)",
  releaseItThenUnlockTheMachineAndHomeIt:
    "Release it, then unlock the machine and home it.",
  releaseItToMoveTheMachineAgain: "Release it to move the machine again.",
  releaseTheMachineEmergencyStopFirst:
    "Release the machine emergency stop first.",
  reloadThePage: "Reload the page",
  reloadsTheSettingsTheZ1Stores: "reloads the settings the Z1 stores",
  reloadsTheSettingsTheZ1StoresV2: "{{p0}} reloads the settings the Z1 stores.",
  removeControlCharacters: "Remove control characters.",
  removeControlCharactersFromTheConfiguration:
    "Remove control characters from the configuration.",
  removeTheCommand: "Remove the command",
  removeTheCommands: "Remove the commands",
  renamesAFileOnTheZ1sStorage: "renames a file on the Z1's storage",
  renamesAFileOnTheZ1sStorageV2: "{{p0}} renames a file on the Z1's storage.",
  repeatedWordsAreAmbiguous: "Repeated {{p0}} words are ambiguous.",
  replaceRWithIJAndK: "Replace R with I, J and K",
  replaceWithM3: "Replace with M3",
  report: "Report…",
  reportedByTheDevice: "Reported by the device",
  reset: "Reset",
  resetRebootsTheControllerItRecoversFromAnyMachine:
    "Reset reboots the controller: it recovers from any machine state, but never under a running program, which Stop ends.",
  resetRequested: "Reset requested",
  restarting: "Restarting",
  resume: "Resume",
  resumeRequiresAPausedProgram: "Resume requires a paused program.",
  resumeV2: "resume",
  reviewSetupAndSupplyUnboundLocalMeasurements:
    "Review setup and supply unbound local measurements",
  reviewWithdrawn: "Review withdrawn",
  reviewWithdrawnOrAlreadyUsed: "Review withdrawn or already used",
  right: "Right",
  rightEdge: "Right edge",
  rightV2: "right",
  roughingEndMill: "Roughing end mill {{n0}}",
  roundNoseBit: "Round nose bit {{n0}}",
  roundOverBit: "Round-over bit {{n0}}",
  rowColumn: "row {{n0}}, column {{n1}}",
  rpm: "rpm",
  rpmV2: "{{n0}} rpm",
  runMachinesAPlateSoThereMustBeOne:
    "Run machines a plate, so there must be one.",
  runPreparationTimedOutNothingWasRetriedCheckThe:
    "Run preparation timed out. Nothing was retried; check the device before reconnecting.",
  runRequiresAnIdleMachineWithNoActiveProgram:
    "Run requires an idle machine with no active program.",
  runRequiresTheDeviceToReportMillingMode:
    "Run requires the device to report milling mode.",
  runSupportsAtMostSourceLines: "Run supports at most {{p0}} source lines.",
  runSupportsNcProgramsUpToMib: "Run supports NC programs up to {{p0}} MiB.",
  runsAfterMachiningOperationsMoveItBeforeThemTo:
    "{{p0}} runs after machining operations. Move it before them to check the outline first.",
  runsBeforeSetsWorkXAndYSoIt:
    "{{p0}} runs before {{p1}} sets work X and Y, so it traces where the machine's work origin was left, not where the cuts go. Use Read anchors so the program sets the work origin first, or move it after {{p2}}.",
  sDataRunsPastTheEndOfTheFile: "{{p0}}'s data runs past the end of the file",
  sDecompressedSizeDoesNotMatchItsDeclaredSize:
    "{{p0}}'s decompressed size does not match its declared size.",
  sLocalFileHeaderHasTheWrongSignature:
    "{{p0}}'s local file header has the wrong signature",
  sMovesAreNotCheckedItsProblemsKeepIt:
    "{{p0}}'s moves are not checked: its problems keep it out of the program.",
  sStoredSizeDoesNotMatchItsDeclaredSize:
    "{{p0}}'s stored size does not match its declared size.",
  sample: "Sample",
  saveFailed: "Save failed.",
  saved: "Saved {{p0}}.",
  savingConfiguration: "Saving configuration",
  screwHole: "Screw hole",
  screwShank: "A screw's shank",
  sdCardError: "SD card error",
  segmentMustBeAnObject: "{{p0}} segment must be an object.",
  segmentsMustBeAnArray: "{{p0}}.segments must be an array.",
  selectASingleAnchoredOutsideCornerOnAClear:
    "Select a single anchored outside corner on a clear rectangular blank",
  selectAToolWithTAndM6BeforeMachining:
    "Select a tool with T and M6 before machining in each operation.",
  selectAnAnchor: "Select an anchor.",
  selectAnAnchorSnapshotForThisPlatesDevice:
    "Select an anchor snapshot for this plate's device.",
  selectG0G1G2OrG3BeforeCoordinatesIn:
    "Select G0, G1, G2 or G3 before coordinates in each operation.",
  selectedPlate: "selected plate",
  sendOneLineAtATime: "Send one line at a time.",
  sentWithoutADescription: "Sent without a description.",
  setFeedWithFBeforeCuttingInEachOperation:
    "Set feed with F before cutting in each operation.",
  setSWhereTheSpindleStarts: "Set S{{p0}} where the spindle starts.",
  setSpindleSpeedWithSBeforeStartingItIn:
    "Set spindle speed with S before starting it in each operation.",
  setTheSpeedWithSWhereStartsTheSpindle:
    "Set the speed with S where {{p0}} starts the spindle.",
  setTool: "Set tool",
  setToolV2: "set tool",
  setWorkOrigin: "Set work origin",
  setWorkOriginV2: "set work origin",
  setWorkPosition: "Set work position",
  setWorkPositionV2: "set work position",
  setWorkZero: "Set work zero",
  setWorkZeroV2: "set work zero",
  settingTheClock: "Setting the clock",
  settingTheToolRequiresAnIdleMachineWithNo:
    "Setting the tool requires an idle machine with no active program.",
  settingWorkZRequiresATouchOffOperationThat:
    "Setting work Z requires a touch-off operation that has touched the surface with active T0 or T9999, and G21 G90.",
  shaftMustBeAnObject: "shaft must be an object.",
  shaftSegment: "Shaft segment {{p0}}:",
  shank: "{{n0}}, {{n1}} shank",
  shankDiameter: "shank Diameter",
  shankFlutes: "{{n0}}, {{n1}} shank, {{n2}} flutes",
  shankLong: "{{n0}}, {{n1}} shank, {{n2}} long",
  shortBaseline: "Short baseline",
  shoulderDiameter: "shoulder Diameter",
  shoulderLength: "shoulder Length",
  showHeightMap: "Show height map",
  sidebar: "Sidebar",
  simulatedBed: "Simulated bed",
  skip: "Skip",
  skippedFusionToolAlreadyInTheLibrary:
    "Skipped {{p0}} Fusion tool already in the library.",
  skippedFusionToolsAlreadyInTheLibrary:
    "Skipped {{p0}} Fusion tools already in the library.",
  skippedUnchangedToolAlreadyInTheLibrary:
    "Skipped {{p0}} unchanged tool already in the library.",
  skippedUnchangedToolsAlreadyInTheLibrary:
    "Skipped {{p0}} unchanged tools already in the library.",
  sleep: "Sleep",
  slotCenter: "Slot center",
  slotEnd: "Slot end",
  slotMill: "slot mill",
  slotMillV2: "Slot Mill",
  softLimit: "Soft limit",
  softWoodAndPlastic: "Soft wood and plastic",
  softwood: "Softwood",
  softwoodFinish: "Softwood-Finish",
  softwoodRough: "Softwood-Rough",
  softwoodV2: "SOFTWOOD",
  solderMaskRemovalBit: "Solder mask removal bit {{n0}}",
  somethingToStop: "Something to stop",
  somethingWentWrong: "Something went wrong",
  sourceFile: "source file",
  spetoolDefault: "SpeTool default",
  spindleAlarm: "Spindle alarm",
  spindleAndTools: "Spindle and tools",
  spindleOverheated: "Spindle overheated",
  spindleOverride: "Spindle override",
  spindleOverrideV2: "spindle override",
  spindleReverseM4: "Spindle reverse (M4)",
  spindleSpeedCannotBeNegative: "Spindle speed cannot be negative.",
  spindleSpeedNotSet: "Spindle speed not set",
  spindleStalled: "Spindle stalled",
  spindleStoppedWhileCutting: "Spindle stopped while cutting",
  spindleTargetMustBeAWholeNumberOfRpm:
    "Spindle target must be a whole number of RPM.",
  spindleTargetMustBeAnIntegerFromToRpm:
    "Spindle target must be an integer from {{p0}} to {{p1}} RPM.",
  spotDrill: "spot drill",
  spotDrillV2: "Spot Drill",
  staleJobView: "Stale Job view",
  standOutFromTheSurface: "{{p0}} stand out from the surface: {{p1}}.",
  standsOutFromTheSurface: "{{p0}} stands out from the surface: {{p1}}.",
  startAt: "Start at {{p0}}",
  startSpindle: "Start spindle",
  startSpindleV2: "start spindle",
  startTheSpindleClockwiseInstead: "Start the spindle clockwise instead.",
  startTheSpindleWithM3AndASpeedBefore:
    "Start the spindle with M3 and a speed before the cut.",
  startValuesPresetsMustBeAnArray: "start-values.presets must be an array.",
  starterToolNamesNoCatalog: "Starter tool {{p0}} names no catalog.",
  starting: "Starting {{p0}}",
  startingPartOf: "Starting part {{p0}} of {{p1}}",
  startsAtXYMmFromItsOriginSo:
    "{{p0}} starts at X {{p1}}, Y {{p2}} mm from its origin, so its drill/place file origin is not on the board's bottom-left corner.",
  startsTheSpindleWithoutASpeedSoItRuns:
    "{{p0}} starts the spindle without a speed, so it runs at whatever speed the machine was left at.",
  startsTheSpindleWithoutASpeedSoItRunsV2:
    "{{p0}} starts the spindle without a speed, so it runs at the {{p1}} set before it.",
  statusOlderThanAFewSecondsIsNotTrusted:
    "Status older than a few seconds is not trusted for any decision. Stop and Reset do not wait for it.",
  steel: "STEEL",
  steelBallNose: "Steel ball nose {{n0}}",
  steelEndMill: "Steel end mill {{n0}}",
  stepAggregateExceedsItsLimit: "STEP aggregate exceeds its limit.",
  stepFilesMustBeMbOrSmaller: "STEP files must be {{p0}} MB or smaller.",
  stepNcProject: "STEP-NC project",
  stepNcProjectChunksAreMissingOrOutOf:
    "STEP-NC project chunks are missing or out of order.",
  stepNcProjectDataIsCorrupted: "STEP-NC project data is corrupted.",
  stepNcProjectManifestIsCorrupted: "STEP-NC project manifest is corrupted.",
  stepNcProjectManifestIsInvalid: "STEP-NC project manifest is invalid.",
  stepNcProjectMetadataIsMalformed: "STEP-NC project metadata is malformed.",
  stepNcProjectMetadataIsMissingOrDuplicated:
    "STEP-NC project metadata is missing or duplicated.",
  stepNcProjectMetadataIsNotLinkedCorrectly:
    "STEP-NC project metadata is not linked correctly.",
  stepNcProjectV2: "step-nc project",
  stepNcProjects: "STEP-NC projects",
  stepNestingExceedsItsLimit: "STEP nesting exceeds its limit.",
  stock: "Stock",
  stockV2: "stock",
  stop: "Stop",
  stopConfirmed: "Stop confirmed",
  stopHaltsTheControllerIntoAnAlarmSoIt:
    "Stop halts the controller into an alarm, so it goes only while there is something to stop: a program, an operation in progress, a Stop to confirm, or a machine that is not reporting Idle (or not reporting at all). Stopping an idle machine would only leave it to unlock.",
  stopNotConfirmed: "Stop not confirmed",
  stopRequested: "Stop requested",
  stopSpindle: "Stop spindle",
  stopSpindleV2: "stop spindle",
  stopTheActuatorBeforeUsingThisControl:
    "Stop the actuator before using this control.",
  stopTheMainButtonOrACommandTheMachine:
    "Stop, the main button or a command the machine refused halted it.",
  stopTheRunningJobBeforeUsingThisControl:
    "Stop the running job before using this control.",
  stopTheRunningProgramBeforeResettingTheMachine:
    "Stop the running program before resetting the machine.",
  stopTheSpindleBeforeChangingTheTool:
    "Stop the spindle before changing the tool.",
  stopTheSpindleBeforeSavingTheDeviceConfiguration:
    "Stop the spindle before saving the device configuration.",
  stopTheSpindleBeforeStartingAProgram:
    "Stop the spindle before starting a program.",
  storedAnchorsChangedUseReadAnchorsBeforeRun:
    "Stored anchors changed. Use Read anchors before Run.",
  straightEndMill: "Straight end mill {{n0}}",
  straightVBit: "Straight V-bit {{n0}}",
  string: "string",
  submit: "Submit",
  suction: "suction",
  suppressedPaths: "{{p0}} suppressed paths",
  suppressedPathsFound: "Suppressed paths found",
  surfaceTouch: "Surface touch",
  surfacingBit: "Surfacing bit {{n0}}",
  svgsShowPcb2gcodeGeometryBeforeBackSideMirroringOpenspindle:
    "SVGs show pcb2gcode geometry before back-side mirroring. OpenSpindle previews the actual generated CNC coordinates.",
  switchesAreReadFromAMachineThatReportsThem:
    "Switches are read from a machine that reports them.",
  switchesReported: "Switches reported",
  theParentVersionIsNotInTheProject:
    'The parent version "{{p0}}" is not in the project.',
  theParentVersionNoLongerExists: "The parent version no longer exists.",
  theVersionIsInvalid: "The version is invalid.",
  theVersionNoLongerExists: "The version no longer exists.",
  theWorkspaceAlreadyHoldsThisVersion:
    "The workspace already holds this version.",
  tIsAlreadyInUse: "T{{p0}} is already in use.",
  tIsNotInUse: "T{{p0}} is not in use.",
  tIsReservedForThe: "T{{p0}} is reserved for the {{p1}}.",
  tIsReservedForThe3dProbe: "T{{p0}} is reserved for the 3D probe.",
  tIsReservedForTheProbe: "T{{p0}} is reserved for the probe.",
  tailstockCenter: "Tailstock center",
  tap: "tap",
  tapV2: "Tap",
  taperAngle: "taper Angle",
  taperedBallEndMill: "tapered ball end mill",
  taperedBallEndMillV2: "Tapered Ball End Mill",
  taperedBallNose: "Tapered ball nose {{n0}}",
  taperedMill: "tapered mill",
  taperedMillV2: "Tapered Mill",
  text: "{{k0}} · {{k1}}",
  thatCodeIsIncorrectEnterTheSixDigitCode:
    "That code is incorrect. Enter the six-digit code shown in Fusion 360.",
  theActuatorDidNotAcknowledgeTheMove:
    "The actuator did not acknowledge the move.",
  theActuatorDidNotAnswer: "The actuator did not answer.",
  theActuatorDidNotConfirmTheCommand:
    "The actuator did not confirm the command.",
  theActuatorRebootedItsPositionIsLost:
    "The actuator rebooted; its position is lost.",
  theAnchorAWorkOriginIsSetFromFor:
    "The anchor a work origin is set from (for an anchor of the plate's bed setup, the first it is kept from) must still be where the connected device stores it; otherwise the work offset lands where the machine's anchor is not.",
  theAnchorPositionsAreFactoryDefaultsUseReadAnchors:
    "The anchor positions are factory defaults. Use Read anchors to verify them against the device before Run.",
  theAnchorPositionsAreInvalid: "The anchor positions are invalid.",
  theAnchoredProbeGridExceedsTheSupportedCoordinateRange:
    "The anchored probe grid exceeds the supported coordinate range.",
  theAnchoredProbeGridExtendsBeyondTheStockAs:
    "The anchored probe grid extends beyond the stock as placed on the bed.",
  theAnchoredProbePointExceedsTheSupportedCoordinateRange:
    "The anchored probe point exceeds the supported coordinate range.",
  theAnchoredProbePointIsOffTheStockAs:
    "The anchored probe point is off the stock as placed on the bed, so the probe would set work Z on another surface.",
  theAnchoredStartExceedsTheSupportedCoordinateRange:
    "The anchored start exceeds the supported coordinate range.",
  theAnchorsBelongToAnotherDevice: "The anchors belong to another device.",
  theAnchorsLieMoreThanMmFromTheBeds:
    "The anchors lie more than {{p0}} mm from the bed's origin.",
  theAnchorsWereNotWritten: "The anchors were not written.",
  theAntistaticAssist: "the antiStatic assist",
  theArchiveIsCorrupt: "the archive is corrupt: {{p0}}.",
  theArchiveListsMoreThanEntries: "the archive lists more than {{p0}} entries.",
  theAssist: "the {{k0}} assist",
  theBedcleanAssist: "the bedClean assist",
  theBedsPhotoCouldNotBeRead: "The bed's photo could not be read.",
  theBedsPhotoCouldNotBeWritten: "The bed's photo could not be written.",
  theBedsPhotoIsNotTheSizeTheProject:
    "The bed's photo is not the size the project gives.",
  theBlowAssist: "the blow assist",
  theCameraHasNoFrameSize: "The camera has no {{p0}} × {{p1}} frame size.",
  theColletIsNotOpen: "The collet is not open.",
  theColletOpenSwitchIsPressed: "The collet open switch is pressed.",
  theCombinedProgramExceedsMibOrLines:
    "The combined program exceeds {{p0}} MiB or {{p1}} lines.",
  theConfigurationCannotBeEmpty: "The configuration cannot be empty.",
  theConfigurationChangedOnTheDeviceReloadItBefore:
    "The configuration changed on the device. Reload it before saving your edits.",
  theConfigurationChecksumDoesNotMatchTheDevicesFile:
    "The configuration checksum does not match the device's file.",
  theConfigurationContainsDuplicateCameraVideoSettingsOpenFirmware:
    "The configuration contains duplicate camera video settings. Open Firmware configuration and remove the duplicate before saving the camera video.",
  theConfigurationContainsDuplicateLightTimerSettingsOpenFirmware:
    "The configuration contains duplicate light timer settings. Open Firmware configuration and remove the duplicate before changing the machine light timer.",
  theConfigurationContainsDuplicateVacuumDefaultSettingsOpenFirmware:
    "The configuration contains duplicate vacuum default settings. Open Firmware configuration and remove the duplicate before saving vacuum power.",
  theConfigurationDownloadHasAlreadyStarted:
    "The configuration download has already started.",
  theConfigurationDownloadIsNotComplete:
    "The configuration download is not complete.",
  theConfigurationDownloadWasCancelled:
    "The configuration download was cancelled.",
  theConfigurationFileIsNotValidUtf8Text:
    "The configuration file is not valid UTF-8 text.",
  theConfigurationIsTooLarge: "The configuration is too large.",
  theConfigurationMustBeAtMost256Kib:
    "The configuration must be at most 256 KiB.",
  theConfigurationNeedsAtLeastOneSetting:
    "The configuration needs at least one setting.",
  theConfigurationTextIsInvalid: "The configuration text is invalid.",
  theConfigurationTransferFailedConnectAgainToReadThe:
    "The configuration transfer failed. Connect again to read the saved file.",
  theConfigurationTransferTimedOut: "The configuration transfer timed out.",
  theConnectedDeviceMustStillStoreTheAnchorsOf:
    "The connected device must still store the anchors of the plate's snapshot, the probing operation's among them, or for an anchor of the plate's bed setup, the first it is kept from.",
  theControllerDidNotBecomeReadyForNoCommand:
    "The controller did not become ready for {{p0}}. No command was sent.",
  theControllerRunsOneOperationAtATimeNothing:
    "The controller runs one operation at a time; nothing queues. Stop ends it.",
  theCoverWasOpenedWhileMachining: "The cover was opened while machining.",
  theCutOutMustStayInsideTheStock: "The cut-out must stay inside the stock.",
  theCutOutsMustLeaveSomeMaterial: "The cut-outs must leave some material.",
  theCutSimulationCouldNotStart: "The cut simulation could not start.",
  theCutSimulationWasIdle: "The cut simulation was idle.",
  theCutSimulationWasStopped: "The cut simulation was stopped.",
  theCutsReachBeyondTheStockAsPlacedThe:
    "The cuts reach beyond the stock as placed; the trace follows where they go.",
  theCuttingMovesAreOffTheStockAsPlaced:
    "The cutting moves are off the stock as placed.",
  theDeferredReadWasCancelled: "The deferred read was cancelled.",
  theDepthOfCutCouldNotBeCalculated:
    "The depth of cut could not be calculated.",
  theDeviceCancelledTheConfigurationDownload:
    "The device cancelled the configuration download.",
  theDeviceCancelledTheFileTransfer: "The device cancelled the file transfer.",
  theDeviceClosedTheConnection: "The device closed the connection.",
  theDeviceConnectionChangedAdjustTheWorkLightBrightness:
    "The device connection changed. Adjust the work light brightness again.",
  theDeviceConnectionChangedNoAutomaticWorkLightOff:
    "The device connection changed. No automatic work light off command was sent.",
  theDeviceConnectionChangedReadItsConfigurationBeforeSaving:
    "The device connection changed. Read its configuration before saving.",
  theDeviceConnectionClosed: "The device connection closed.",
  theDeviceConnectionFailed: "The device connection failed ({{p0}}).",
  theDeviceDidNotAcknowledge: "The device did not acknowledge {{p0}}.",
  theDeviceDidNotAcknowledgeTheProgramWasNot:
    "The device did not acknowledge {{p0}}. The program was not started.",
  theDeviceDidNotApplyTheRequestedAssistMode:
    "The device did not apply the requested assist mode. Some settings may remain changed; the program was not started.",
  theDeviceDidNotApplyTheRequestedAssistModeV2:
    "The device did not apply the requested assist mode; part {{p0}} of {{p1}} was not started.",
  theDeviceDidNotForgetItsToolSoThe:
    "The device did not forget its tool, so the first tool change might not stop; the program was not started.",
  theDeviceDidNotReturnAHeightMapRectangular:
    "The device did not return a height map. Rectangular grid probing may be unavailable.",
  theDeviceDidNotStartTheProgram:
    "The device did not start the program: {{p0}}",
  theDeviceDidNotStoreTheBedSetupsAnchors:
    "The device did not store the bed setups' anchors.",
  theDeviceDidNotTakeTheAnchorSetting:
    "The device did not take the anchor setting.",
  theDeviceDoesNotReportItsBedCleanMode:
    "The device does not report its bed-clean mode; job completion cannot be verified.",
  theDeviceDoesNotReportTheAssistMode:
    "The device does not report the {{p0}} assist mode.",
  theDeviceHasNoRoomToStore: "The device has no room to store {{p0}}.",
  theDeviceHasNoSavedConfigurationToStoreAnchors:
    "The device has no saved configuration to store anchors in.",
  theDeviceHasNotConfirmedTheProgramStartedWatch:
    "The device has not confirmed the program started. Watch the machine; Stop remains available. Run was not retried.",
  theDeviceIsDisconnected: "The device is disconnected.",
  theDeviceMustBeIdleOrHaltedWithNo:
    "The device must be idle or halted with no active program.",
  theDeviceMustBeIdleOrPausedAtA:
    "The device must be idle, or paused at a program pause.",
  theDeviceMustBeIdleWithNoActiveProgram:
    "The device must be idle with no active program.",
  theDeviceMustReportACuttingToolBeforeStarting:
    "The device must report a cutting tool before starting the spindle.",
  theDeviceMustReportAReleasedEmergencyStopBefore:
    "The device must report a released emergency stop before Run.",
  theDeviceMustReportTheSpindleStoppedFirst:
    "The device must report the spindle stopped first.",
  theDeviceReadsBackOtherAddedAnchorsThanThose:
    "The device reads back other added anchors than those written.",
  theDeviceReadsBackOtherAnchorPositionsThanThose:
    "The device reads back other anchor positions than those written.",
  theDeviceRefusedTheConfigurationTransfer:
    "The device refused the configuration transfer.",
  theDeviceRejected: "The device rejected {{p0}}: {{p1}}",
  theDeviceRejectedTheClockRead: "The device rejected the clock read: {{p0}}",
  theDeviceRejectedTheFileTransferTheProgramWas:
    "The device rejected the file transfer: {{p0}}. The program was not started.",
  theDeviceRejectedTheHeightMapRead:
    "The device rejected the height-map read: {{p0}}",
  theDeviceRejectedTheHomedAxesCheck:
    "The device rejected the homed-axes check: {{p0}}",
  theDeviceRejectedTheSwitchRead: "The device rejected the switch read: {{p0}}",
  theDeviceReportedInconsistentMachineModels:
    "The device reported inconsistent machine models.",
  theDeviceReportedNoMeasuredHeights:
    "The device reported no measured heights.",
  theDeviceReportsAGridButThisOperationProbes:
    "The device reports a {{p0}} × {{p1}} grid, but this operation probes {{p2}} × {{p3}}. The map may be from another probe.",
  theDeviceReportsMeasuredHeightsWithoutAnyThereIs:
    "The device reports measured heights; without any, there is no surface to follow.",
  theDeviceRequestedAConfigurationDownloadRetry:
    "The device requested a configuration download retry.",
  theDeviceRequestedAFileRetryRunStoppedWithout:
    "The device requested a file retry. Run stopped without retrying.",
  theDeviceStoredAs: "The device stored {{p0}} as {{p1}}.",
  theDeviceStoresAtMostAnchorsBesidesItsOwn:
    "The device stores at most {{p0}} anchors besides its own.",
  theDeviceWasDisconnected: "The device was disconnected.",
  theDevicesAnchorsComeFirstAtMostThenAt:
    "The device's anchors come first, at most {{p0}}, then at most {{p1}} of its bed setup.",
  theDevicesGridIsTheOneTheOperationProbes:
    "The device's grid is the one the operation probes; another may be from another probe.",
  theDoesNotProbe: "{{p0}}: the {{p1}} does not probe.",
  theDoesNotSupport: "{{p0}}: the {{p1}} does not support {{p2}}.",
  theDoesNotSupportForThisOperation:
    "{{p0}}: the {{p1}} does not support {{p2}} for this operation.",
  theEStopIsPressedSoTheMotorsAre:
    "The E-stop is pressed, so the motors are off: the machine cannot move or home.",
  theEStopWasPressed: "The E-stop was pressed.",
  theElectronicsCabinetPassedItsTemperatureLimit:
    "The electronics cabinet passed its temperature limit.",
  theEmbeddedDataFailedItsIntegrityCheck:
    "The embedded data failed its integrity check.",
  theEmbeddedDataHasTheWrongLength: "The embedded data has the wrong length.",
  theExceedsTheMbLimit: "The {{p0}} exceeds the {{p1}} MB limit.",
  theFastestACuttingMoveMayGoDownA:
    "The fastest a cutting move may go down: a straight plunge at its feed, a ramp at part of it.",
  theFastestFeedAMoveMayCutAt: "The fastest feed a move may cut at.",
  theFirmwares3dProbingM4801ToM48010:
    "The firmware's 3D probing (M480.1 to M480.10) requires a 3D probing operation, active T{{p0}}, a stopped spindle and G21 G90.",
  theFirmwaresProbingM495RequiresAHeightMapOr:
    "The firmware's probing (M495) requires a height-map or touch-off operation, active T0, a stopped spindle and G21 G90.",
  theFixtureCatalogExceedsTheStorageLimit:
    "the fixture catalog exceeds the storage limit",
  theFixtureIsNoLongerOnThePlate: "The fixture is no longer on the plate.",
  theFixtureIsNotInTheGlobalCatalog:
    "The fixture is not in the global catalog.",
  theFixtureLibrary: "The fixture library",
  theFixtureLibraryHoldsAtMostProfiles:
    "The fixture library holds at most {{p0}} profiles.",
  theFusionConnectionHasExpiredClickConnectToOpenspindle:
    "The Fusion connection has expired. Click Connect to OpenSpindle in Fusion 360 again.",
  theFusionConnectionWasCancelled: "The Fusion connection was cancelled.",
  theFusionNcProgramMustContainValidUtf8:
    "The Fusion NC program must contain valid UTF-8 text.",
  theFusionPostMustProducePlainNcWithoutAn:
    "The Fusion post must produce plain NC without an OpenSpindle plate envelope.",
  theFusionRequestWasCancelled: "The Fusion request was cancelled.",
  theFusionResponseIsTooLarge: "The Fusion response is too large.",
  theHeightsDeviateFromAPlaneByNoMore:
    "The heights deviate from a plane by no more than the flatness tolerance.",
  theIsEmpty: "The {{p0}} is empty.",
  theIsNotInTheProject: "The {{p0}} is not in the project.",
  theIsSavedAsBytesNotText: "The {{p0}} is saved as bytes, not text.",
  theIsSavedAsTextNotBytes: "The {{p0}} is saved as text, not bytes.",
  theLibraryHasRoomForItHoldsAtMost:
    "The library has room for {{p0}} (it holds at most 10,000), and {{p1}} adds {{p2}}.",
  theLibraryIsFull: "The library is full.",
  theLibraryIsTooLargeToExport: "The library is too large to export: {{p0}}.",
  theLibraryToolAnEntryNamesMustStillBe:
    "The library tool an entry names must still be in the library: removing it there leaves the entry as it is.",
  theLine: "the line",
  theLogWasNotExported: "The log was not exported",
  theMachineAbortedTheProgram: "The machine aborted the program: {{p0}}",
  theMachineAppliesNoHeightMap: "The machine applies no height map.",
  theMachineAppliesTheHeightMapItProbedLast:
    "The machine applies the height map it probed last until it is cleared, another replaces it or it restarts. A plate that probes none cuts along that map, with work Z set against it.",
  theMachineBeganPlayingAFileOfBytesInstead:
    "The machine began playing a file of {{p0}} bytes instead of the {{p1}} bytes of {{p2}}: it finds the file to play by a checksum of its name, so another file on its card may be running. OpenSpindle sent Stop; check the machine before running again.",
  theMachineCannotReadItsSdCard: "The machine cannot read its SD card.",
  theMachineDidNotComeBackAfterTheReset:
    "The machine did not come back after the reset. Connect again once it is on.",
  theMachineDidNotConfirm: "The machine did not confirm {{p0}}.",
  theMachineDidNotConfirmStop: "The machine did not confirm Stop.",
  theMachineDidNotConfirmStopCheckTheMachine:
    "The machine did not confirm Stop. Check the machine; Stop remains available.",
  theMachineEntered: "The machine entered {{p0}}",
  theMachineEnteredAlarmDuring: "The machine entered Alarm during {{p0}}.",
  theMachineEnteredBeforePartOfStarted:
    "The machine entered {{p0}} before part {{p1}} of {{p2}} started.",
  theMachineEnteredHaltReason:
    "The machine entered {{p0}} (halt reason {{p1}})",
  theMachineHaltedWithAnAlarmOpenspindleDoesNot:
    "The machine halted with an alarm OpenSpindle does not name.",
  theMachineIsIdleThereIsNothingToStop:
    "The machine is idle: there is nothing to stop.",
  theMachineIsRestarting: "The machine is restarting.",
  theMachineIsRunningAProgramStopItBefore:
    "The machine is running a program. Stop it before using this control.",
  theMachineLeftOutLineOfTheProgramAs:
    "The machine left out line {{p0}} of the program as it read it, so it no longer runs the program sent. OpenSpindle sent Stop; check the machine before running again.",
  theMachineMovesAfterParkingOnLineAProgram:
    "The machine moves after parking ({{p0}}) on line {{p1}}; a program may park only after its last move.",
  theMachineMustSupportReadingAndWritingItsSaved:
    "The machine must support reading and writing its saved configuration.",
  theMachineNeverReportedTheProgramRunningCheckThe:
    "The machine never reported the program running. Check the machine before running again.",
  theMachineProbesTheGridItselfReportsTheHeight:
    "The machine probes the grid itself, reports the height map and compensates later cuts for it.",
  theMachineProcessIsNotRunning: "The machine process is not running.",
  theMachineReportedAnErrorDuringTheProgram:
    "The machine reported an error during the program: {{p0}}",
  theMachineReportedErrorsDuringTheProgram:
    "The machine reported {{p0}} errors during the program: {{p1}}",
  theMachineStillAppliesAHeightMapFromEarlier:
    "The machine still applies a height map from earlier probing ({{p0}} mm from lowest to highest), and this plate probes none, so its cuts follow that map. Keep it only for the same stock where it was probed; otherwise clear it and set work Z again.",
  theMachinesOriginIsMmFromWhereThePlate:
    "The machine's origin is {{p0}} mm from where the plate last read it, so the 3D view and its checks place the plate elsewhere.",
  theMachinesOwnProbingCycleFindsTheCornerOr:
    "The machine's own probing cycle finds the corner or center with the 3D probe, sets the work origin there and reports each contact.",
  theMachinesOwnZProbeTouchesAtAStored:
    "The machine's own Z probe touches at a stored anchor, sets work Z there and reports the touch.",
  theMachinesZProbeRunsWithTheProbeIn:
    "The machine's Z probe runs with the probe in T0, not with a 3D probe.",
  theMachinesZProbeTouchesOnlyAtAStored:
    "The machine's Z probe touches only at a stored anchor, on a plate whose program sets work X and Y from its anchors: touch at an anchor, and read the plate's anchors from its device.",
  theMachinesZProbeTouchesOnlyAtAStoredV2:
    "The machine's Z probe touches only at a stored anchor: select an anchor snapshot for this plate's device.",
  theMachinesZProbeTouchesOnlyAtAStoredV3:
    "The machine's Z probe touches only at a stored anchor: touch at an anchor.",
  theMachinesZProbeTouchesOnlyOnAPlate:
    "The machine's Z probe touches only on a plate whose program sets work X and Y from its anchors: read them from the plate's device, or keep the work origin relative to one.",
  theMmProbeGridIsLargerThanTheMm:
    "The {{p0}} × {{p1}} mm probe grid is larger than the {{p2}} × {{p3}} mm stock.",
  theModelContainsNoSurfacesToShow: "The model contains no surfaces to show.",
  theModelFileIsIncomplete: "The model file is incomplete.",
  theModelHasInvalidGlbChunks: "The model has invalid GLB chunks.",
  theModelHasInvalidGltfMetadata: "The model has invalid glTF metadata.",
  theModelHasMoreThanTrianglesSimplifyItAnd:
    "The model has more than {{p0}} triangles. Simplify it and try again.",
  theModelIsNotInTheModelsLibrary: "The model is not in the Models library.",
  theModelIsTooDetailedToDisplayItsMesh:
    "The model is too detailed to display: its mesh would be {{p0}}, and meshes may be at most {{p1}} MB. Simplify it and try again.",
  theModelMetadataIsTooComplex: "The model metadata is too complex.",
  theModelMustContainFiniteGeometryWithin10Metres:
    "The model must contain finite geometry within 10 metres of its origin.",
  theModelWasNotAddedToYourModelsLibrary:
    'The model "{{p0}}" was not added to your Models library ({{p1}}); its fixtures show as boxes.',
  theModelsBoundsHoldNothing: "The model's bounds hold nothing.",
  theModelsDoesNotMatchItsRecord:
    "The model's {{p0}} does not match its record.",
  theModelsLibraryHoldsAtMostModelsRemoveSome:
    "The Models library holds at most {{p0}} models. Remove some first.",
  theMoveIsNotADistance: "The move is not a distance.",
  theMustContainTextWithoutNulCharacters:
    "The {{p0}} must contain text without NUL characters.",
  theNcExceedsTheMibLimit: "The NC exceeds the {{p0}} MiB limit.",
  theNcProgramIsEmpty: "The NC program is empty.",
  theObstacleSearchCouldNotStart: "The obstacle search could not start.",
  theOperationBeforeLeavesTheProbeOverTheCorner:
    "The operation before leaves the probe over the corner or the opening it found, so it would come down on an edge or beside the stock. Place the touch point from a stored anchor, inside the stock.",
  theOperationChangedSinceItWasRead: "The operation changed since it was read.",
  theOperationNoLongerExists: "The operation no longer exists.",
  thePathIsCutAsProgrammed: "The path is cut as programmed.",
  thePcbSourceExceedsThe8MibLimit: "The PCB source exceeds the 8 MiB limit.",
  thePhotoCouldNotBeDrawn: "The photo could not be drawn.",
  thePlateAlreadyHoldsThisFixture: "The plate already holds this fixture.",
  thePlateAlreadyHoldsThisOperation: "The plate already holds this operation.",
  thePlateHasNoMachiningOperations: "The plate has no machining operations.",
  thePlateHasNoMachiningOperationsAndNoStock:
    "The plate has no machining operations and no stock.",
  thePlateHasNoProgramToExport: "The plate has no program to export.",
  thePlateHasNoStockToLock: "The plate has no stock to lock.",
  thePlateHasNoStockToPlace: "The plate has no stock to place.",
  thePlateHoldsNoMoreFixturesSoItDoes:
    "The plate holds no more fixtures, so it does not have {{p0}}.",
  thePlateNoLongerExists: "The plate no longer exists.",
  thePlatesAnchorsHaveNoFirstAnchor:
    "The plate's anchors have no first anchor.",
  thePlatesMachiningOperationsHaveNoCuttingMoves:
    "The plate's machining operations have no cutting moves.",
  theProbeComesDownToZBelowTheTop:
    "The probe comes down to Z {{p0}} below the top of what is under it: raise Z above it, or leave Z empty to search down from the clearance.",
  theProbeComesDownToZInsideWhoseTop:
    "The probe comes down to Z {{p0}} inside {{p1}}, whose top is at Z {{p2}}: raise Z above it, or leave Z empty to search down from the clearance.",
  theProbeComesDownToZOverWhoseHeight:
    "The probe comes down to Z {{p0}} over {{p1}}, whose height is unknown: start elsewhere, or remove it from the bed and the plate.",
  theProbeComesDownToZThroughWhoseTop:
    "The probe comes down to Z {{p0}} through {{p1}}, whose top is at Z {{p2}}: raise Z above it, or leave Z empty to search down from the clearance.",
  theProbeGridIsInvalid: "the probe grid is invalid.",
  theProbeGridIsLargerThanTheStock: "The probe grid is larger than the stock.",
  theProbeIsNotSetUpOrItsBattery:
    "The probe is not set up, or its battery is flat.",
  theProbingIsInvalid: "the probing is invalid.",
  theProfile: "the profile",
  theProgram: "The program",
  theProgramAskedForAToolTheToolChanger:
    "The program asked for a tool the tool changer does not hold.",
  theProgramContainsNoExecutableNcBlocks:
    "The program contains no executable NC blocks.",
  theProgramCouldNotBeStarted: "The program could not be started.",
  theProgramThreadWasIdle: "The program thread was idle.",
  theProgramV2: "the program",
  theProgramWasAborted: "The program was aborted.",
  theProgramWasEditedAfterExportItsSetupWas:
    "The program was edited after export: its setup was kept, but it was imported as a single program instead of its editable operations.",
  theProgramWasNotStarted: "The program was not started.",
  theProgramsTool: "the program's tool",
  theProgramsToolV2: "The program's tool",
  theProjectCouldNotBeRead: "The project could not be read.",
  theProjectDataExceedsTheMibLimit:
    "The project data exceeds the {{p0}} MiB limit.",
  theProjectDataHasNoValidFormatVersion:
    "The project data has no valid format version.",
  theProjectDataIsInvalid: "The project data is invalid: {{p0}}",
  theProjectExceedsTheLimitOfStepEntityRecords:
    "The project exceeds the limit of {{p0}} STEP entity records.",
  theProjectExceedsTheMbFileLimit:
    "The project exceeds the {{p0}} MB file limit.",
  theRackSlotDoesNotExist: "The rack slot does not exist.",
  theRequestWasCancelled: "The request was cancelled.",
  theSavedConfigurationIsUnverifiedReadItAgainBefore:
    "The saved configuration is unverified; read it again before making another change.",
  theSelectedProbeAnchorIsUnavailable:
    "The selected probe anchor is unavailable.",
  theSettingForAddedAnchorPlace: "the setting for added anchor place {{p0}}",
  theSpindlePassedItsTemperatureLimit:
    "The spindle passed its temperature limit.",
  theSpindleStalled: "The spindle stalled.",
  theSpindleStaysOff: "The spindle stays off.",
  theSpindlesDriverReportedAFault: "The spindle's driver reported a fault.",
  theStartCheckEnded: "The start check ended.",
  theStepConversionWasStopped: "The STEP conversion was stopped.",
  theStepConverterCouldNotBeLoaded: "The STEP converter could not be loaded.",
  theStepConverterCouldNotStart: "The STEP converter could not start.",
  theStepConverterWasIdle: "The STEP converter was idle.",
  theStepFileCouldNotBeConverted: "The STEP file could not be converted.",
  theStepFileIsTooLarge: "The STEP file is too large.",
  theStepNcStructureOrNcSourceDiffersFrom:
    "The STEP-NC structure or NC source differs from the saved OpenSpindle project metadata.",
  theStock: "the stock",
  theStockListIsMissing: "the stock list is missing",
  theStockSizeIsUnspecifiedSoTheProbeGrid:
    "The stock size is unspecified, so the probe grid cannot be checked against it.",
  theStockSizeIsUnspecifiedSoTheTouchPoint:
    "The stock size is unspecified, so the touch point cannot be checked against it.",
  theStockTop: "the stock top",
  theSurfaceIsTiltedByMmAcrossTheGrid:
    "The surface is tilted by {{p0}} mm across the grid; compensation follows it.",
  theSurfaceTiltsAcrossTheGridByNoMore:
    "The surface tilts across the grid by no more than the flatness tolerance; compensation follows a larger tilt.",
  theToolAndStockLibraries: "The tool and stock libraries",
  theToolArchiveContainsNoJsonLibraries:
    "The tool archive contains no JSON libraries.",
  theToolCatalogListIsUnreadable: "The tool catalog list is unreadable.",
  theToolChangerDidNotReachItsHomeSwitch:
    "The tool changer did not reach its home switch.",
  theToolCouldNotBeChangedOrMeasured:
    "The tool could not be changed or measured.",
  theToolIsNotInTheLibrary: "The tool is not in the library.",
  theToolListIsMissing: "the tool list is missing",
  theToolTableListsMoreThanOnce: "The tool table lists {{p0}} more than once.",
  theTouchOffIsInvalid: "the touch-off is invalid.",
  theTraceIsInvalid: "the trace is invalid.",
  theWindowDisconnected: "The window disconnected.",
  theWorkLightIsAlreadyOff: "The work light is already off.",
  theWorkLightIsOff: "The work light is off.",
  theWorkOriginIsSetFromUseReadAnchors:
    "The work origin is set from {{p0}}: use Read anchors to load the connected device's anchors before Run.",
  theWorkspaceAlreadyHoldsThisPlate: "The workspace already holds this plate.",
  theXMotorsDriverReportedAFault: "The X motor's driver reported a fault.",
  theYMotorsDriverReportedAFault: "The Y motor's driver reported a fault.",
  theZ1DoesNotKnowG43ItMeasuresEach:
    "The Z1 does not know G43: it measures each tool at its tool change instead.",
  theZ1HasNoCutterCompensationItCutsThe:
    "The Z1 has no cutter compensation: it cuts the programmed path, not one offset by the tool's radius.",
  theZ1HasNoCutterRadiusCompensationItCuts:
    "The Z1 has no cutter radius compensation: it cuts the programmed path, not one offset by the tool's radius.",
  theZ1IgnoresM4SoTheSpindleStaysOff:
    "The Z1 ignores M4, so the spindle stays off.",
  theZ1MeasuresEachToolAtItsToolChange:
    "The Z1 measures each tool at its tool change and applies its length itself. It does not know G43.",
  theZ1ReadsG901AsG90AndAlways:
    "The Z1 reads G90.1 as G90 and always takes I, J and K as offsets from the arc's start, so arcs after it turn around the wrong centre.",
  theZ1ReadsG911AsG91SoThe:
    "The Z1 reads G91.1 as G91, so the moves after it are taken as distances. Its arc centres are always offsets from the arc's start, which G91.1 asks for.",
  theZ1ReadsG911AsG91SoTheV2:
    "The Z1 reads G91.1 as G91, so the moves after it are taken as distances.",
  theZ1TakesAnArcsCentreOnlyFromI:
    "The Z1 takes an arc's centre only from I, J and K, so an arc given by R has no centre.",
  theZ1TakesAnArcsCentreOnlyFromIV2:
    "The Z1 takes an arc's centre only from I, J and K, so arcs given by R have none.",
  theZ1TakesIJAndKAsOffsets:
    "The Z1 takes I, J and K as offsets, so arcs after G90.1 turn around the wrong centre.",
  theZ1sOwnCommandsThatDeleteOrRenameFiles:
    "The Z1's own commands that delete or rename files on its storage, change its settings or factory settings, start firmware update mode or play a file outside Run.",
  theZ1sSpindleTurnsClockwiseOnlyItIgnoresM4:
    "The Z1's spindle turns clockwise only. It ignores M4, so the spindle stays off while the program cuts.",
  theZMotorsDriverReportedAFault: "The Z motor's driver reported a fault.",
  thereIsNoFirmwareAdapter: 'There is no firmware adapter "{{p0}}".',
  thereIsNoProgramAt: "There is no program at {{p0}}.",
  thisConnectionRequestHasExpiredClickConnectToOpenspindle:
    "This connection request has expired. Click Connect to OpenSpindle in Fusion 360 again.",
  thisControlIsNotReportedByTheDevice:
    "This control is not reported by the device.",
  thisControlRequiresAnIdleMachine: "This control requires an idle machine.",
  thisCopyOfOpenspindleDoesNotSendErrorReports:
    "This copy of OpenSpindle does not send error reports.",
  thisDeviceProfileIsNoLongerAvailable:
    "This device profile is no longer available.",
  thisFileGeneratesMultipleToolSlotsPcbOperationsSupport:
    "This file generates multiple tool slots ({{p0}}). PCB operations support one tool.{{p1}}",
  thisFileIsntAReadableStepModel: "This file isn't a readable STEP model.",
  thisFusionProgramIsNoLongerAvailableRefreshThe:
    "This Fusion program is no longer available. Refresh the program list.",
  thisIsNotAnOpenspindleStepNcProjectGeneral:
    "This is not an OpenSpindle STEP-NC project. General CAD STEP and third-party STEP-NC import are not supported.",
  thisMachineCannotSwitchOnAProbesPointerTo:
    "This machine cannot switch on a probe's pointer to trace with.",
  thisMachineDoesNotExposeAConfigurationFile:
    "This machine does not expose a configuration file.",
  thisMachineDoesNotReportItsSwitches:
    "This machine does not report its switches.",
  thisMachineDoesNotStoreAnchors: "This machine does not store anchors.",
  thisMachineDoesNotSupport: "This machine does not support {{p0}}.",
  thisMachineDoesNotSupportAConfigurationEditor:
    "This machine does not support a configuration editor.",
  thisMachineHasNoClockToSet: "This machine has no clock to set.",
  thisMachineStoresNoAnchorsBesidesItsOwn:
    "This machine stores no anchors besides its own.",
  thisMachinesAnchorsCannotBeChanged:
    "This machine's anchors cannot be changed.",
  thisModelIsNoLongerInTheLibrary: "This model is no longer in the library.",
  thisModelIsTooDetailedToDisplayItHas:
    "This model is too detailed to display: it has {{p0}} triangles, and models may have at most {{p1}}.",
  thisPlateHasNoRackKit: "This plate has no rack kit.",
  thisProjectWasSavedByANewerVersionOf:
    "This project was saved by a newer version of OpenSpindle (project format {{p0}}). Update OpenSpindle to open it.",
  thisProjectWasSavedByAnEarlierVersionOf:
    "This project was saved by an earlier version of OpenSpindle (project format {{p0}}), which this version cannot open.",
  thisRunRequestWasAlreadyUsedReviewTheMachine:
    "This Run request was already used. Review the machine and start a new Run; it is never replayed.",
  thisStepFileContainsNoSolidGeometry:
    "This STEP file contains no solid geometry.",
  thisStepFileCouldNotBeConvertedItMay:
    "This STEP file could not be converted. It may be damaged, or too complex to process.",
  threadMill: "thread mill",
  threadMillV2: "Thread Mill",
  threadMillV3: "Thread mill {{n0}}",
  threadPitchMin: "thread Pitch Min",
  threadProfileAngle: "thread Profile Angle",
  throughTool: "through tool",
  tiCoated: "ti coated",
  timedOutCheckingTheDeviceStateAndHomedAxes:
    "Timed out checking the device state and homed axes. No play command was sent.",
  timedOutReadingFirmware: "Timed out reading firmware",
  timedOutReadingFirmwareSetting: "Timed out reading firmware setting {{p0}}.",
  timedOutReadingTheDevicesAddedAnchors:
    "Timed out reading the device's added anchors.",
  timedOutStoring: "Timed out storing {{p0}}.",
  timedOutVerifyingTheDevice: "Timed out verifying the device.",
  timedOutWaitingForFreshDeviceStatusAnchorsWere:
    "Timed out waiting for fresh device status. Anchors were not read.",
  timedOutWaitingForFreshDeviceStatusNoCommand:
    "Timed out waiting for fresh device status. No command was sent.",
  timedOutWaitingForFreshDeviceStatusNoHeight:
    "Timed out waiting for fresh device status. No height-map request was sent.",
  timedOutWaitingForFreshDeviceStatusNoPlay:
    "Timed out waiting for fresh device status. No play command was sent.",
  timedOutWaitingForFreshDeviceStatusTheAnchors:
    "Timed out waiting for fresh device status. The anchors were not changed.",
  timedOutWaitingForFreshDeviceStatusTheClock:
    "Timed out waiting for fresh device status. The clock was not read.",
  timedOutWaitingForFreshDeviceStatusTheLine:
    "Timed out waiting for fresh device status. The line was not sent.",
  timedOutWaitingForFreshDeviceStatusTheSwitches:
    "Timed out waiting for fresh device status. The switches were not read.",
  tip: "{{n0}} tip",
  tipDiameter: "tip Diameter",
  tipLength: "tip Length",
  tipLong: "{{n0}} tip, {{n1}} long",
  tipLongNanoBlue: "{{n0}} tip, {{n1}} long, Nano Blue",
  tipShank: "{{n0}} tip, {{n1}} shank",
  titanium: "Titanium",
  titaniumV2: "{{n0}}, Titanium",
  toggleSidebar: "Toggle Sidebar",
  tooBigExpectedToBe: "Too big: expected {{p0}} to be <={{p1}}",
  tooBigExpectedToBeV2: "Too big: expected {{p0}} to be <{{p1}}",
  tooBigExpectedToHaveCharacters:
    "Too big: expected {{p0}} to have <={{p1}} characters",
  tooBigExpectedToHaveItems: "Too big: expected {{p0}} to have <={{p1}} items",
  tooManyHeightMaps: "Too many height maps.",
  tooManyIncorrectCodesClickConnectToOpenspindleIn:
    "Too many incorrect codes. Click Connect to OpenSpindle in Fusion 360 to get a new code.",
  tooManyResolutions: "Too many resolutions.",
  tooManySourceLinesToCombine: "Too many source lines to combine.",
  tooSmallExpectedToBe: "Too small: expected {{p0}} to be >={{p1}}",
  tooSmallExpectedToBeV2: "Too small: expected {{p0}} to be >{{p1}}",
  tooSmallExpectedToHaveCharacters:
    "Too small: expected {{p0}} to have >={{p1}} characters",
  tooSmallExpectedToHaveItems:
    "Too small: expected {{p0}} to have >={{p1}} items",
  tool: "Tool",
  toolAssigned: "Tool assigned",
  toolCalibrationFailed: "Tool calibration failed",
  toolChange: "Tool change",
  toolChangerHomingFailed: "Tool changer homing failed",
  toolConfirmationRequiresAToolChangeWaitWithThe:
    "Tool confirmation requires a tool-change wait with the spindle stopped.",
  toolContainsInvalidJsonValues: "Tool {{p0}} contains invalid JSON values.",
  toolHasNoFusionType: "Tool {{p0}} has no Fusion type.",
  toolInTheLibrary: "Tool in the library",
  toolInstalled: "Tool installed",
  toolInstalledV2: "tool installed",
  toolIsNotAnObject: "Tool {{p0}} is not an object.",
  toolLengthOffsetsG43: "Tool length offsets (G43)",
  toolLibrariesMustBeOrSmaller: "Tool libraries must be {{p0}} or smaller.",
  toolLibrariesMustHaveOfJsonOrLess:
    "Tool libraries must have {{p0}} of JSON or less.",
  toolLibrary: "Tool library",
  toolLibraryExceeds10000Tools: "Tool library exceeds 10,000 tools.",
  toolLibraryV2: "tool library",
  toolMissing: "Tool missing",
  toolModelUnavailable: "Tool model unavailable.",
  toolNumbersMustBeIntegersFrom0Through999999:
    "Tool numbers must be integers from 0 through 999999.",
  toolT: "tool T{{n0}}",
  toolTV2: "Tool T{{n0}}",
  toolV2: "tool",
  toolV3: "Tool {{n0}}",
  toolpath: "Toolpath {{n0}}",
  toolpathBackLeft: "Toolpath back-left",
  toolpathBackRight: "Toolpath back-right",
  toolpathCenter: "Toolpath center",
  toolpathFrontLeft: "Toolpath front-left",
  toolpathFrontRight: "Toolpath front-right",
  top: "Top",
  topCenter: "Top center",
  topCenterV2: "{{p0}} · top center{{p1}}",
  topClamp: "Top clamp",
  topClampV2: "Top clamp {{n0}}",
  touchOff: "Touch-off",
  touchOffAfterTheProbeGrid: "Touch-off after the probe grid",
  touchOffAnchorsRead: "Touch-off anchors read",
  touchOffClearOfTheCornerFound: "Touch-off clear of the corner found",
  touchOffPointOnTheStock: "Touch-off point on the stock",
  touchOffStockSize: "Touch-off stock size",
  touchOffV2: "touch off",
  touchProbingRequiresATouchOffOperationActiveT0:
    "Touch probing requires a touch-off operation, active T0 or T9999, a stopped spindle and G21 G91.",
  touchesDownWithTheProbeFromWhereItIs:
    "Touches down with the probe from where it is or from a stored anchor, fast then slowly, and sets work Z at the contact.",
  touchesMustBeG382WithADownwardZ:
    "Touches must be G38.2 with a downward Z of at most 10,000 mm and a positive F.",
  traceAnOutline: "trace an outline",
  traceFeed: "Trace feed",
  traceTheEdgesOfThePlatesWorkAreaBefore:
    "Trace the edges of the plate's work area before cutting.",
  tracesThePlatesWorkAreaOrChosenEdgesOf:
    "Traces the plate's work area, or chosen edges of its stock and fixtures, with the probe's pointer.",
  triangleCount: "triangle count",
  triangularEngravingBit: "Triangular engraving bit {{n0}}",
  triangularPyramidEngravingBitSoldInA10Piece:
    "Triangular pyramid engraving bit, sold in a 10-piece pack. 30° included angle (15° taper half-angle); 0.1 mm tip; 1/8-inch shank. FoxAlien lists both ultrafine carbide and high-quality steel, so material is unspecified. Lengths and flute count are not specified. PCB cutting settings are user-supplied. The 0.1 mm cutting diameter is at the tip; a cut widens with depth, by 2 × depth × tan 15°.",
  tryAgain: "Try again",
  typeACommandToSend: "Type a command to send.",
  unavailableOperation: "Unavailable operation",
  unclosedCommentCorrectTheSourceBeforeCombiningIt:
    "Unclosed comment; correct the source before combining it.",
  unclosedStepComment: "Unclosed STEP comment.",
  unclosedStepString: "Unclosed STEP string.",
  unclosedStepStringEscape: "Unclosed STEP string escape.",
  uncoated: "Uncoated",
  undefined: "undefined",
  unexpectedActuatorIdentity: "Unexpected actuator identity.",
  unexpectedConfigurationBlockSequence:
    "Unexpected configuration block sequence.",
  unexpectedConfigurationDownloadResponse:
    "Unexpected configuration download response.",
  unexpectedDataAfterTheStepNcProject:
    "Unexpected data after the STEP-NC project.",
  unexpectedFileTransferResponse: "Unexpected file transfer response.",
  unexpectedTool: "Unexpected tool",
  unexpectedUploadBlockSequence: "Unexpected upload block sequence.",
  unknownInterior: "Unknown interior",
  unlock: "Unlock",
  unlockClearsAnAlarmTheMachineIsNotIn:
    "Unlock clears an alarm; the machine is not in one.",
  unlockV2: "unlock",
  unmatchedCommentDelimiterCorrectTheSourceBeforeCombiningIt:
    "Unmatched comment delimiter; correct the source before combining it.",
  unreadable: "Unreadable.",
  unreadableStockEntriesWereDropped:
    "{{p0}} unreadable stock entries were dropped.",
  unreadableToolsWereDroppedFromTheLibrary:
    "{{p0}} unreadable tools were dropped from the library.",
  unrecognizedKey: "Unrecognized key: {{p0}}",
  unrecognizedKeys: "Unrecognized keys: {{p0}}",
  unspecified: "Unspecified",
  unspecifiedMaterial: "Unspecified material",
  unspecifiedV2: "unspecified",
  unstableReference: "Unstable reference",
  unsupportedDeviceModel: "Unsupported device model.",
  unsupportedNativeToolLibraryVersionOrUnits:
    "Unsupported native tool library version or units.",
  unsupportedOrInvalidOpenspindleSetupDefinition:
    "Unsupported or invalid OpenSpindle setup definition.",
  unsupportedProbingStrategy: "Unsupported probing strategy.",
  unsupportedStepStringEscape: "Unsupported STEP string escape.",
  untitledPreset: "Untitled preset",
  untitledTool: "Untitled tool",
  upCutEndMill: "Up-cut end mill {{n0}}",
  updateOpenspindleBridgeFromThisOpenspindleAppThenRestart:
    "Update OpenSpindle Bridge from this OpenSpindle app, then restart the add-in in Fusion 360 and reconnect.",
  uploadedFileChecksumDoesNotMatch: "Uploaded file checksum does not match.",
  uploadedFileReadbackDiffersFromTheSelectedProgram:
    "Uploaded file readback differs from the selected program.",
  uploadedFileReadbackIsIncomplete: "Uploaded file readback is incomplete.",
  upperDiameter: "upper Diameter",
  upperRadius: "upper Radius",
  useAPrivateLinkLocalOrLoopbackIpv4Address:
    "Use a private, link-local, or loopback IPv4 address.",
  useAtMost128Characters: "Use at most 128 characters.",
  useLettersDigitsAndDashes: "Use letters, digits and dashes.",
  useReadAnchorsToLoadTheConnectedDevicesCurrent:
    "Use Read anchors to load the connected device's current stored anchors before Run.",
  useReadAnchorsToLoadThisPlatesConnectedDevice:
    "Use Read anchors to load this plate's connected device settings before Run.",
  useReadDeviceInThePlatesOrigin: "Use Read device in the plate's Origin.",
  useStopToInterruptMachineMotion: "Use Stop to interrupt machine motion.",
  usesAToolThatIsNoLongerInThe:
    "{{p0}} uses a tool that is no longer in the library.",
  usesATransportChecksum: "uses a transport checksum",
  usesCompressionMethodNotStoredOrDeflate:
    "{{p0}} uses compression method {{p1}}, not stored or deflate.",
  vBit: "V-bit {{n0}}",
  vacuum: "Vacuum",
  vacuumFollowsSpindle: "Vacuum follows spindle",
  vacuumFollowsSpindleV2: "vacuum follows spindle",
  vacuumV2: "vacuum",
  wait: "Wait",
  waitingForActuatorStatus: "Waiting for actuator status.",
  waitingForDeviceStatusBeforeReadingTheConfiguration:
    "Waiting for device status before reading the configuration.",
  waitingForDeviceStatusBeforeSavingTheConfiguration:
    "Waiting for device status before saving the configuration.",
  waitingForDeviceStatusBeforeWritingTheConfiguration:
    "Waiting for device status before writing the configuration.",
  waitingForFreshDeviceStatus: "Waiting for fresh device status.",
  waitingForStatus: "Waiting for status",
  waitingForTheDeviceToReportAReleasedEmergency:
    "Waiting for the device to report a released emergency stop.",
  waitingForTheDeviceToReportTheSpindleState:
    "Waiting for the device to report the spindle state.",
  warningBoardDimensionsUnknownGcodeForDrillingWillBe:
    "Warning: Board dimensions unknown. Gcode for drilling will be probably misaligned.",
  wasNotPlottedFromTheBoardsBottomLeftCorner:
    "was not plotted from the board's bottom-left corner",
  wasNotPlottedFromTheBoardsBottomLeftCornerV2:
    "{{p0}} was not plotted from the board's bottom-left corner.",
  wasNotUpdated: "{{p0}} was not updated: {{p1}}",
  wasPlottedFromKicadsPageOriginRatherThanThe:
    "was plotted from KiCad's page origin rather than the drill/place file origin",
  wasPlottedFromKicadsPageOriginRatherThanTheV2:
    "{{p0}} was plotted from KiCad's page origin rather than the drill/place file origin.",
  wasSavedByANewerVersionOfOpenspindle:
    "{{p0}} was saved by a newer version of OpenSpindle.",
  whenAnOutcomeIsUnknownNothingButStopGoes:
    "When an outcome is unknown, nothing but Stop goes until a Stop is confirmed or the device is connected again. Not Reset either, whose reconnection would clear the lockout unchecked.",
  whenTheMachineDidNotConfirmAStopNothing:
    "When the machine did not confirm a Stop, nothing but Stop goes until one is confirmed or the device is connected again.",
  whileAProgramStreamsOnlyStopResetReadsAnd:
    "While a program streams, only Stop, Reset, reads and the commands a job takes while it runs go. A change to the machine's settings is not put off until later, nor is a typed line.",
  width: "Width",
  wiredTouchProbeWithIts18ShankAdapter:
    "Wired touch probe with its 1/8″ shank adapter fitted.",
  withTheEStopPressedTheMotorsAreOff:
    "With the E-stop pressed the motors are off: nothing moves, and homing fails. A machine halted already keeps the alarm it had, which may name another cause.",
  withinControlLimits: "Within control limits",
  wood: "Wood",
  woodMdfSignFoam: "WOOD/MDF/SIGN-FOAM",
  woodV2: "wood",
  woodV3: "WOOD",
  words: "Words",
  workLight: "Work light",
  workLightBrightness: "Work light brightness",
  workLightBrightnessRequiresAnIdleMachineWithNo:
    "Work light brightness requires an idle machine with no active program.",
  workLightBrightnessV2: "work light brightness",
  workLightCouldNotBeTurnedOff: "Work light could not be turned off",
  workLightV2: "work light",
  workOrigin: "Work origin",
  workOriginAnchorUnchanged: "Work origin anchor unchanged",
  workOriginAnchorsLoaded: "Work origin anchors loaded",
  workOriginAnchorsRead: "Work origin anchors read",
  workZIsSetOnlyAsG10L20P0:
    "Work Z is set only as G10 L20 P0 with a bounded Z.",
  workZSetBeforeAProbeGridIsExact:
    "Work Z set before a probe grid is exact only where the grid starts.",
  workZSetBy3dProbingBeforeAProbe:
    "Work Z set by 3D probing before a probe grid is exact only where the grid starts.",
  workspaceDefaults: "Workspace defaults",
  wouldCutWithTheProbeAssignACuttingTool:
    "{{p0}} would cut with the probe; assign a cutting tool.",
  writingAnchors: "Writing anchors",
  writingTheAnchorsStoppedBecauseTheDeviceIsNo:
    "Writing the anchors stopped because the device is no longer idle.",
  wrongProbeResult: "Wrong probe result",
  wrongRun: "Wrong run",
  xAndY: "X and Y",
  xMotorError: "X motor error",
  xOnly: "X only",
  xProbePoints: "X probe points",
  xYAndZ: "X, Y and Z",
  yMotorError: "Y motor error",
  yOnly: "Y only",
  yProbePoints: "Y probe points",
  z1MdfBed: "Z1-MDF bed",
  z1MdfBedV2: "Z1-MDF bed {{n0}}",
  z1Simulator: "Z1 Simulator",
  zHeightProbing: "Z-height probing",
  zMotorError: "Z motor error",
  zOnly: "Z only",
  zProbeZ1Firmware: "Z probe (Z1 firmware)",
  zSurface: "Z surface",
}
