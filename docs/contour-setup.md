# Preparing a cutout

Select a plate with stock in Prepare and choose **New cutout** above the plates, then Circle or Rectangle (Add operation → Cutout does the same). The shape goes to the middle of the stock with the widest straight library cutter whose first preset has every rate; without one, the cutter and its missing spindle speed, cutting feed, plunge feed or depth per pass are asked first. The inspector then follows three steps: **Place** the shape, **Set up** what is kept, the tabs, the cutter and its rates, and **Centre** it on the machine. Review the cutter in the second step. Changing the cutter and its settings together is one undoable edit.

Drag inside the selected shape to move it. Drag the white handle to resize. Releasing commits one edit. The inspector uses millimetres from the stock's minimum corner before rotation. The photo only locates a feature to about 1 mm; the inspector says so while the bed has a photo and no probing has found the stock where it lies.

Choose the piece to keep. Blue shows the compensated cutter sweep and orange shows the tabs. Keeping the plate requires room for the tool radius in rectangular corners. Fewer than two tabs can let the part jam and fly out. The depth follows stock thickness plus 0.1 mm on new operations, so the cutter marks the bed. Put holes before the surrounding contour in the operation list. Resolve what blocks the cutout before checking the centre.

A cutout that cannot be made where it stands says so in one message, with its main reason, and has one marker in the 3D view, which stays clear of the white handle. **Details** lists every problem, each with Show. **Recommended place** gives the distance to the nearest place, at the same size, that passes every clearance check with 1 mm more than the margin; only clicking it moves the shape, as one undoable edit. When the stock has no such place, the message says what to change.

## Checking alignment

Mount the selected cutter and establish work Z first. Start dry run sends only the first mark, spindle off, 2 mm above the stock. Wait for completion before advancing. The window shows the machine's camera, when it has one, so the cutter can be watched from a distance. The arrows shift the contour by 0.1 mm along bed axes without motion. After adjusting, repeat the mark explicitly before advancing. After the last mark choose Retract cutter and wait for completion. Confirm visually only if centred. This confirmation lasts until the app closes and is cleared by changes to geometry, placement, stock, clamps or tool. The Run checklist warns, without blocking, about a cut whose centre is not confirmed.

Stop interrupts the sequence. After an alarm or lost connection verify the machine and its actual position before any new action. Losing the link can prevent a stop command from reaching the controller. No mark is retried automatically. Running the cut remains a separate action on Cut.
