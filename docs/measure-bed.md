# Measuring the bed

**Measure the bed**, on the Prepare toolbar, opens the Measure tab without preparing or starting anything. It finds every piece of stock on the bed with the 3D probe: where it is, how it is turned, its width and depth, its cut-outs and how high its top stands. The pieces, clamps and other fixtures only need placing roughly, as the bed photo does. OpenSpindle chooses the points to touch, on the Measure tab: **Measure the bed** prepares the measure, moving nothing, and one click on **Start measuring** runs it all. No value is typed.

## Before the start

The Measure tab lists what must be settled first:

- A clamp or a screw whose place comes only from the photo is compared with the bed and confirmed there, one at a time or all at once.
- A clamp with no screw hole of the bed under its slot cannot be where the project has it, and is moved on Prepare.
- The library needs a 3D probe with a ball and a known shape, the machine's anchors must have been read, and the plates must be set up for one machine.

Then **Ready to measure** draws the points on a map of the bed and gives the number of programs, the contacts, the estimated duration with the time the measure would end, and the edges that cannot be touched, each with its reason. The first contacts may leave more or less to do, so these are forecasts.

Only the tool sensor and what the project holds are avoided. **A screw, a cable or anything else on the bed that is not in the project can break the probe.** Clamps are never probed. They are taken to be at least as large and as high as their model, so a clamp that is larger or higher than it needs a model of its own.

### Pieces that touch in the project

Pieces placed from a photo may overlap by a few millimetres, and a piece may lodge in another's cut-out. Stocks that touch block other runs but not a measure: it cuts nothing, and it takes each piece to be up to 4.5 mm from where the project has it. An edge facing another piece too closely for the probe to come down between them is not measured.

An overlap beyond those errors means that one of the pieces has a cut-out the project does not hold. The panel names the two pieces. Only outside corners away from the overlap are then touched, each from within 30 mm of the corner, and the rest is not measured until the cut-out is drawn on Prepare. A missing cut-out that overlaps no piece cannot be told from solid stock.

## The programs

A program is fixed once it starts, while a piece's edges are only known to a few millimetres until they are touched. So a measure is a chain of short programs, at most twelve, each of one plate and at most two routines, planned from what the ones before it found. The click approves the whole chain. Every program still goes through the run checklist, [Probe reach](3d-probing.md#probe-reach), the transfer and its read-back like any other. The first program measures the probe on the tool sensor, and the next ones keep it in the spindle. They are kept that short because a Z1 was seen to stop reading a longer one partway.

Each program is made of the firmware's own routines ([3d-probing.md](3d-probing.md)), which report their contacts. The planner keeps at least 1 mm of void, 3 mm where it can and always beside a cut-out's edge, beyond these errors:

| What                              | How far off it may be                                                         |
| --------------------------------- | ----------------------------------------------------------------------------- |
| An edge never touched             | 4.5 mm                                                                        |
| A touched edge                    | 0.3 mm, more away from the touch                                              |
| A cut-out's inner corner          | Rounded, up to a 12 mm radius                                                 |
| The turn of a piece               | 2° from the project's until two touches of an edge tell it and a third agrees |
| A confirmed fixture               | 4 mm                                                                          |
| A clamp's screw                   | 15 mm above the clamp, along all of its slot                                  |
| A fixture whose height is unknown | Never flown over low                                                          |

While a measure runs, the machine camera starts and fills the centre, and the 3D view becomes a thumbnail. A button swaps them, and the choice is kept between launches. The enlarged picture carries the machine's state, with **Simulation** on the simulator. Without a camera, the 3D view stays in the centre and the tab says so. The detailed steps are folded behind **See the steps**; a blocker or an action expected from you stays visible, and so does **Stop**.

**Stop** works throughout on Measure and Cut, and **Stop measuring** is available between two programs. After each program its contacts are compared with what was planned. The chain ends, and nothing more is sent, at the first alarm, missing or unexpected contact, value out of tolerance, lost connection, refused check or change to the plates. What was found is kept and shown. Nothing starts again on its own: after an alarm or an unexpected contact, the panel first asks you to say that you looked at the probe, and only then offers to measure again or to correct where a piece or a clamp is. The same is asked when the plates change or the machine refuses once a program was sent. Closing the result, opening another project or restarting the app does not skip that question, and while the connected machine reports that it works it cannot be answered. Opening or creating a project while a program measures stops the machine.

While a program runs, the panel names the piece and whether the current probing touches its outer edges, a cut-out or its top. It shows the points found out of those planned, the elapsed and remaining time, and the expected end time in hours and minutes. If the duration is unknown, it says so without an end time. A stop requested by the person is not shown as an alarm; every stop says how many points are kept.

A measure stopped with Stop says so and keeps its points. The firmware answers Stop with an alarm line of its own, which is not counted as a fault; anything else it reports, such as an unexpected contact, still asks for the probe to be checked.

## The result

For each piece the panel shows its sizes, how far it was from where the project had it, its turn, its cut-outs and its top. **See the heights** lists the heights point by point, with the slope and flatness once enough points tell them. The relief view draws the piece at an angle, level in dashes and leaning as its top does, with every touch, its height, the labels moved apart when touches are close, and a sign on the highest and lowest; its slider magnifies the relief from 1 to 120 times, starting at 40. Fewer than four spread points leave the top unclassified, but a range of more than 0.15 mm between them is still pointed out. A range of 0.15 mm or less is flat; a larger range within 0.05 mm of one plane is tilted, with its high side or corner and difference, while the rest is irregular. A tilted plate seems crooked: perhaps a chip is underneath, but a thicker side would give the same numbers because the probe cannot see underneath. Clean it by loosening its clamps, blowing chips from underneath and off the bed, putting it back, tightening and measuring again. An irregular top can instead be explained by an engraving or burr under the probe. This view only reads the report and never writes to the project. Edges that were not touched are listed with their reason and are never guessed.

- A contact out of line with the others is named, with where it is and by how much, and counts for nothing: a burr stands out of an edge, a nick goes into it. Another contact is taken farther along when it is needed. The measure stops when more than half of a piece's contacts disagree.
- A cut-out's edge touched only once is listed under **Check before cutting close to these**: with nothing to compare it with, a burr there passes for the edge.
- When nothing tells the turn, the panel says how far off the sizes may be per degree.
- The height of the top above the bed is not the stock's thickness: a gap under the stock or a worn wasteboard changes it. The thickness stays as entered.

**Apply to the project** moves each stock, with its design and work origin, and gives it the sizes and cut-outs found, in one step to undo. A work origin on a corner, an edge or the middle of the stock stays there; any other keeps its distances from the front-left corner. A stock is turned as measured once a third touch agrees with the turn; before that the turn is shown but not applied, with the shift that leaves at its corners. Toolpaths stay square to the bed.

## On a simulated machine

`npm run sim:z1 -- --scene scene.json` starts a simulator whose 3D probe meets the boxes of a file rather than what OpenSpindle sends, so the project can be wrong as it is on a real bed. Boxes are in machine millimetres, turned about their middle by `rotation` radians:

```json
[
  {
    "name": "Plate",
    "min": [-180, -180, -100],
    "max": [-80, -110, -95],
    "rotation": 0.01,
    "material": "stock"
  }
]
```

## Reopening and resuming

Save the project to keep its readings, including after a stop. Format 16 stores the points and the interrupted plate, never the tool sensor height. Older projects without readings open with the usual Measure panel.

Opening a project with a saved measure asks at once whether the bed is still as measured: **Check** (or **Take the measure up again**, for one that was stopped) opens the Measure tab, **Continue without checking** closes the question, and **The bed changed: start over** plans a whole measure there. None of them sends anything to the machine; the Measure tab keeps offering the check.

On Measure, **Prepare quick check** plans one safe outside corner per accessible piece using the placed stock. Review the duration and use **Start measuring** as usual. Pause and Stop work throughout. No result is confirmed until every scheduled corner succeeds. The largest absolute difference is shown in millimetres. A difference above 0.2 mm, missing references or insufficient clearance calls for measuring that piece again. Its neighbours remain obstacles. **Continue without checking** leaves the previous readings marked unverified.

After a stop, check the probe and resolve any fault first. **Resume** prepares the interrupted piece first where possible and retains completed readings. The probe must touch the sensor again. Changes to stock size, placement, fixtures or probe radius require a fresh measure.
