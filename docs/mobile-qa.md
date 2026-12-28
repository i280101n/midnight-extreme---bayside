# Bayside mobile QA

Integrate with dev/bayside-duel (base b1d9915). Main lacks the playable tree.
Merge the mobile commit into a branch containing that base. Resolve game.js
changes around frame scheduling, input, save and garage rendering together.
Keep the original import untouched. No physics or renderer API changes.

- Driving retains the 120 Hz simulation and existing inp fields. One pointer
  owns each pedal and the steering surface. Keep controls inside the safe layer.
  The world fills the screen. The mirror uses canvas-relative coordinates.
- Keep bayline1 as the canonical JSON save. bayline1.backup mirrors the latest
  successful write, including a reset. Both share origin storage and can be
  evicted together. Simultaneous edits in multiple tabs can still conflict.
- Read window.__g.diagnostics for rendered driving cadence over approximately
  one second, cumulative frame counts, worst interval, scale, storage errors,
  backup recovery and fatal stop state. A context loss requires reload.
- From repository root run python tests/duel.py and python tests/mobile.py
  with Python Playwright and /usr/bin/chromium. The latter uses CDP inset
  overrides and SwiftShader. Five frames are a smoke check only.

## Device release check

On iPhone 17 Pro Max in Safari, record iOS version, power mode and temperature.
Test both landscape directions, toolbar expansion, rotation while accelerating,
manual shifts with steering, lock and resume, and a cold reload after a win.
Check title, story, garage, HUD and pause controls for reachability.
Compare identical ten-minute traffic runs against the base with mirror on
and off. Record sustained FPS against 60, frame intervals over 33 ms,
memory growth, energy impact and thermal slowdown using Safari Web Inspector
and Instruments where available. Repeat after backgrounding and low power mode.
Profile cold and cached asset requests. Confirm no lost progress after
a forced tab eviction. Hardware release checks remain open.
