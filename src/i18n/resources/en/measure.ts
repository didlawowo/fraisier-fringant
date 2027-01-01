/** Strings of the bed measure: its toolbar button and its panel on the Measure tab. */
export const enMeasure = {
  reopen: {
    changed: "Size, position, fixtures or probe changed. Start over.",
    delta: "Maximum difference {{delta}} mm",
    missing: "Check the probe, anchors and fixtures before measuring.",
    moved: "Moved",
    prepare: "Prepare quick check",
    remeasure: "Measure {{name}} again",
    resume: "Resume",
    same: "Unchanged",
    skip: "Continue without checking",
    summary: "One corner per accessible piece ({{count}} total), {{duration}}.",
    title: "Quick check",
    unchecked: "Missing reference readings",
    unreachable: "No outside corner has enough safe clearance for the probe.",
    unverified: "Previous measurements, unverified",
  },
  title: "Measure the bed",
  description:
    "Probe every piece on the bed: its position, turn, sizes, cut-outs and height.",
  running: "A measure is running: follow it on the Measure tab.",
  close: "Close",
  run: "Measure the bed",
  launch: "Start measuring",
  stop: "Stop measuring",
  again: "Measure again",
  outside: "Not part of this measure",
  minutes: "about {{minutes}} min",
  noDuration: "duration unknown",
  durationPending: "duration being worked out",
  before: {
    prepare: "Prepare the measure first, with Measure the bed.",
    ready: "Ready to measure",
    planning: "Choosing where to touch…",
    summary:
      "Programs planned: {{programs}}. Contacts: {{contacts}}. Duration: {{duration}}. Each program is planned from what the one before found, so there may be one or two more or fewer.",
    end: "Started now, the measure would end at about {{time}}.",
    approval:
      "One click on Start measuring starts them all. Stop is available throughout. At the first alarm or unexpected contact everything ends and nothing starts again.",
    probe:
      "The machine asks for the 3D probe first: check that it is in the spindle, straight and connected.",
    screws:
      "Only the tool sensor and what is in the project are avoided. A screw, a cable or a part that stands on the bed without being in the project can break the probe.",
    overlap:
      "{{one}} and {{two}} are on each other in the project: a cut-out is missing from one of them. Only their free corners are touched; the cut-out stays not measured until it is drawn in Prepare.",
    unreachable:
      "Nothing can be touched safely with the pieces and clamps where they are.",
    missing: "To settle first",
    pieces: "Pieces",
    clamps: "Clamps and screws",
    clampHolds: "Holds {{pieces}}",
    clampHoldsNone: "Over no piece of the project",
  },
  missing: {
    "no-piece": "No plate has a stock to measure.",
    "no-probe": "The tool library has no 3D probe with a ball size and shape.",
    "no-anchors": "The machine's anchors have not been read.",
    "devices-differ": "The plates are set up for different machines.",
    unconfirmed:
      "Clamp to confirm: {{name}}. Its place only comes from the photo: compare it with the bed, to within 4 mm, before confirming.",
    "off-hole":
      "{{name}} is misplaced: no screw hole of the bed is under its slot. Move it over its screw.",
    unconfirmedScrew:
      "Screw to confirm: {{name}}. Its place comes only from the photo: it must be in this hole of the bed.",
    unconfirmedOther:
      "{{name}} to confirm. Its place comes only from the photo: compare it with the bed before confirming.",
    confirm: "Confirm",
    confirmAll: "Compared with the bed: confirm the {{count}} places",
    prepare: "Open Prepare",
  },
  during: {
    planning: "Planning the next program…",
    waiting: "Waiting: {{reason}}",
    stepEdges: "Edges of {{piece}}",
    stepCutouts: "Cut-outs of {{piece}}",
    stepTop: "Top of {{piece}}",
    contacts: "Points found: {{found}} of {{planned}}",
    minutes: "{{minutes}} min",
    duration: "{{hours}} h {{minutes}} min",
    unknown: "Elapsed: {{elapsed}}. Remaining time unknown.",
    time: "Elapsed: {{elapsed}}. Remaining: {{left}}. Ends at {{end}}.",
    edges: "{{touched}} of {{all}} edges,",
    top: "top touched",
    noTop: "top not touched",
  },
  after: {
    finished: "Measure finished",
    stopped: "Measure stopped",
    kept_one:
      "{{count}} point kept. What was found before is kept below. Nothing starts again by itself.",
    kept_other:
      "{{count}} points kept. What was found before is kept below. Nothing starts again by itself.",
    probeSeen: "I looked at the probe: straight, undamaged, touching nothing",
    probeWorking: "The machine is still working",
    correctPlace: "Correct where a piece or a clamp is",
    checkProbe:
      "Before measuring again, check the probe and find out what it met.",
    size: "Size",
    moved: "Moved from the project",
    turn: "Turn",
    top: "Top above the bed",
    topMeasured: "Top above the bed, measured",
    thicknessEntered: "Thickness, entered and not measured",
    seeHeights: "See the heights",
    heights: "Points touched",
    slope: "Slope",
    flatness: "Flatness",
    cutout: "Cut-out {{number}}",
    notMeasured: "not measured",
    partly: "partly measured",
    notTold: "not known",
    slopeNotTold: "not known: it takes three spread touches",
    flatnessNotTold: "not known: it takes four spread touches",
    reliefView: "Top relief seen at an angle",
    reliefSlider: "Relief magnification",
    reliefMagnified: "Relief magnified ×{{magnification}}.",
    extremes: "+ highest · − lowest",
    point: "X {{x}}, Y {{y}}: {{height}} mm",
    insufficient:
      "Not enough spread points to judge the top: at least four heights, with a known slope and flatness, are needed.",
    unevenTitle: "The heights differ",
    uneven:
      "The top varies by {{range}} mm between the points touched. Maybe a chip under the plate.",
    flat: "The top is flat: its heights vary by {{range}} mm.",
    tiltedTitle: "The plate seems crooked",
    tilted:
      "Highest at the {{side}}, with {{range}} mm from one end of the touched points to the other.",
    tiltedCause:
      "Perhaps a chip underneath. A plate thicker on one side would give the same numbers: the probe does not see the underside.",
    irregularTitle: "The top is irregular",
    irregular:
      "Its heights vary by {{range}} mm. An engraving or a burr under the probe could explain it.",
    clean:
      "To clean it: loosen its clamps, blow the chips from underneath and off the bed, put the plate back, tighten the clamps, then measure again.",
    sideUnknown: "an unknown side",
    sides: {
      left: "left",
      right: "right",
      front: "front",
      back: "back",
      "left-front": "front-left corner",
      "left-back": "back-left corner",
      "right-front": "front-right corner",
      "right-back": "back-right corner",
    },
    burr: "Likely a burr: at X {{x}}, Y {{y}}, the probe touched {{off}} mm before the edge. That contact is not counted.",
    nick: "Likely a nick: at X {{x}}, Y {{y}}, the probe touched {{off}} mm past the edge. That contact is not counted.",
    turnKept:
      "The turn of {{degrees}}° is not carried over: it takes a third contact to confirm it. The corners may be off by {{shift}} mm.",
    turnTaken:
      "The piece will be turned {{degrees}}° in the project. Toolpaths stay square to the bed, up to {{shift}} mm off at the corners.",
    skew: "Turn not known: the sizes may be off by {{skew}} mm for each degree the piece is turned.",
    thickness:
      "The probe does not see the underside, so it does not measure the thickness: {{thickness}} mm is the value entered, and the project keeps it. The top was found {{gap}} mm from where that puts it.",
    unmeasured: "Not measured",
    touchedOnce: "Check before cutting close to these",
    touchedOnceWhy:
      "These cut-out edges were touched only once: a burr there would shift them.",
    apply: "Apply to the project",
    applied: "Applied to the project",
    changedSince:
      "The plates changed since the measure: measure again to apply.",
    nothing: "Nothing was measured to apply.",
  },
  stops: {
    job: "The machine's job did not complete.",
    refused: "The next program could not start. {{reason}}",
    changed: "The plates changed during the measure.",
    connection: "The connection to the machine was lost.",
    sensor: "The probe was not measured at the tool sensor.",
    user: "Stopped by you.",
    count: "{{found}} contacts reported where {{expected}} were expected.",
    wall: "{{piece}}: a contact is {{off}} mm away from where it could be.",
    top: "{{piece}}: the top was met {{off}} mm away from where it was expected.",
    crooked:
      "{{piece}}: the contacts of an edge are {{off}} mm away from a straight line.",
  },
  reasons: {
    obstacle: "the probe would pass too close to {{name}}",
    piece: "the probe would pass too close to the piece {{name}}",
    sensor: "the probe would pass too close to the tool sensor",
    area: "beyond the machine's work area",
    thin: "the piece is too thin to touch its sides",
    corner: "there is only room near a corner, which may be rounded",
    path: "no safe way to come down beside it",
    cutout:
      "{{name}} is there in the project: a cut-out is missing from one of them",
    stopped: "the measure ended before",
  },
  walls: {
    left: "left edge",
    right: "right edge",
    front: "front edge",
    back: "back edge",
    of: "Cut-out {{number}}, {{side}}",
  },
  map: "Points to touch on the bed",
  indicator: {
    openTab: "Open the Measure tab",
    running: "Measure running",
  },
}
