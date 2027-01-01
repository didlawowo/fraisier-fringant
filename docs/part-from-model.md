# Cutting a part from a model

Select a plate with stock in Prepare. Choose Add operation → Part from a model, then add a STEP or GLB file or pick a model of the [Models library](models.md). Nothing has to be typed: each step proposes an answer. Preparing a part never moves the machine.

## The face turned to the cutter

The model is shown as it will lie in the stock, with the face looking up at the cutter coloured. The face proposed is the one that can be cut with the most levels visible. Click another face, or its button, to turn that one up.

A straight cutter makes flat areas and upright walls, from above. A face is refused, with the reason, when the model has slopes or curves seen from there, when recesses are hidden underneath, when it holds several separate parts, when it is too detailed, or when its thickness is not the stock's. A sheet that measures up to 0.5 mm more or less than the model is accepted: the part takes the stock's thickness and its levels keep their depth. When the stock's thickness changes afterwards, as after probing it, the inspector offers to take the new one.

## The cutter

The settings are those of a [cutout](contour-setup.md). The cutter proposed is the widest that turns easily in the part's holes, preferring one the plate already uses, then one with complete settings, then one meant for the stock's material.

Its flutes should be as long as the cut is deep. Where the tool library says they are shorter, the part cannot run when what follows them, the shank or a shoulder, is wider than the cut; otherwise a warning says that it may rub. Flutes of unknown length are not checked. A cutter with rounded corners is proposed only when no other reaches through the stock, and using one, or a ball end, gives a warning: it leaves metal at the foot of the walls, which the [part check](device-jobs.md#part-check) may refuse.

## The place in the stock

The part is laid at the first free place against an edge of the stock, so that the next ones keep room. Drag it to move it, and pull its round handle to turn it; it stops at quarter turns when it is near one. Each release is one undoable edit. The inspector also gives the centre's position, in millimetres from the stock's minimum corner, and the rotation.

Blue shows the cutter's path, and darker areas are deeper. The part turns red, with the reason beside it, when it is too close to a clamp, a screw, the stock's edge, another cut or another part, or when no clamp holds the stock around it. It can be left there, and design rules report it.

Add a copy lays another of the part at the next free place, with the same cutter and settings. Beside it is how many more the stock holds, worked out in the background: a large sheet takes a few seconds.

The tabs that hold the part, their number, and the overcut follow the rules of a cutout. The toolpath shows in the preview like any other operation's.
