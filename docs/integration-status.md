# Bayside initial integration candidate
Four development branches combined from the shared b1d9915 base. The original import and main remain unchanged.

- Driving: preserve fixed-step simulation, axle dynamics and per-gear spec settings.
- Garage: preserve differential lock, independent wheel fitment, style palettes and save normalization.
- Graphics: preserve WebGL material, waterfront, wet reflections, Light graphics and all original art.
- Mobile: preserve adaptive render scale, safe area, pointer ownership and backup recovery.
- Resolution test now checks the actual adaptive scale and pixel cap, rather than assuming full scale.
- Verified locally: all 61 development art hashes match the driving branch; all JS syntax checks and tests/dynamics.cjs pass.
- Browser test attempt blocked by missing Chromium binary in the execution environment. Run duel.py, garage.py, graphics.py, muscle.py and mobile.py in a working Chromium environment; perform physical iPhone Safari tests before approval.
- This is an integration candidate, not a release. The expanded three-bridge map and five districts are not implemented here. Remaining artwork sign-off and dedicated tuning control wiring are open.

## agent-2/world-development (Dec 30)

New Bayside ring from the world map (13.9 km, bot lap 320.9 s), three regional circuits with three tracks each plus reverse, seven home bases with narrow kart tracks wired to loop exits, landmarks from the map, region data and closed future-road stubs. See [world.md](world.md). Node suites pass; browser and iPhone tests not run (no Chromium in this environment).
