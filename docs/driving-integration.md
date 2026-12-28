# Driving integration

Agent 3 can preview a build with the existing pure function
`spec(carId, lv, st, vis)` in development/data.js. Write integer settings to
the selected vehicle's `st` alongside final, boost, steer, stiff, down and bias.
The existing save loader accepts −5 through +5. Missing values mean zero.

| Setting | Effect | Preview result |
| --- | --- | --- |
| gear1 through gear6 | Each step raises that gear's redline road speed by 1% after final drive | gears[0] through gears[5] in m/s |
| damping | Each step adds 0.06 to the roll damping ratio, starting at 0.75 | damping |
| frontTorque | AWD only, 40% plus 4 percentage points per step | frontShare from 0.20 to 0.60 |

Use gears[i] times 3.6 for km/h. A redline speed is a gearing limit, not a
guaranteed top speed. Hide frontTorque on other layouts. FF uses 100% front,
FR, MR and RR use 0%. Keep existing settings when updating one slider.
Use the existing garage save path. Entering Drive rebuilds the specification.
No new controls are wired here. Coordinate before changing spec or save keys.

The simulation expects seconds at 120 Hz. Keep physics independent of draw rate.
The existing player fields roll and pitch are radians. frontSpin and rearSpin
are normalized tire saturation estimates for telemetry, not wheel RPM.
Assisted handling uses a simplified combined grip model. Torque split and
individual axle slip apply to unassisted driving.

Run `node tests/dynamics.cjs` and `python tests/duel.py` from the repository root.
The latter needs Playwright and Chromium at /usr/bin/chromium.
