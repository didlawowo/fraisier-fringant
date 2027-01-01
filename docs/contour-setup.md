# Preparing a cutout

Select a plate with stock in Prepare. Choose Add operation → Cutout → Circle or Rectangle. Select a library cutter, among the straight ones with the widest first, and review its first preset. Supply any missing spindle speed, cutting feed, plunge feed and depth per pass. Apply adds the operation. Changing the cutter and its settings together is one undoable edit.

Drag inside the selected shape to move it. Drag the white handle to resize. Releasing commits one edit. The inspector uses millimetres from the stock's minimum corner before rotation. The photo only locates a feature to about 1 mm; the inspector says so while the bed has a photo and no probing has found the stock where it lies.

Choose the piece to keep. Blue shows the compensated cutter sweep and orange shows the tabs. Keeping the plate requires room for the tool radius in rectangular corners. Fewer than two tabs can let the part jam and fly out. The depth follows stock thickness plus 0.1 mm on new operations, so the cutter marks the bed. Put holes before the surrounding contour in the operation list. Resolve red clearance markers before checking the centre.

## Checking alignment

Mount the selected cutter and establish work Z first. Start dry run sends only the first mark, spindle off, 2 mm above the stock. Wait for completion before advancing. The window shows the machine's camera, when it has one, so the cutter can be watched from a distance. The arrows shift the contour by 0.1 mm along bed axes without motion. After adjusting, repeat the mark explicitly before advancing. After the last mark choose Retract cutter and wait for completion. The Cut tab then says that the dry run is over and that nothing was cut. Confirm visually only if centred. This confirmation lasts until the app closes and is cleared by changes to geometry, placement, stock, clamps or tool. The Run checklist warns, without blocking, about a cut whose centre is not confirmed, and about a cut-out held by fewer than two tabs.

Stop interrupts the sequence. After an alarm or lost connection verify the machine and its actual position before any new action. Losing the link can prevent a stop command from reaching the controller. No mark is retried automatically. Running the cut remains a separate action on Cut.
