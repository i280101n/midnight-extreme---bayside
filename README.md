# Midnight Extreme — Bayside

This branch runs a mobile-first browser game using JavaScript, WebGL and Canvas. It has no bundler or runtime package install. Use a recent browser with WebGL enabled.

## Drive

From the repository root run `python3 -m http.server 8000 --directory development`. Open [the game](http://localhost:8000/). On an iPhone on the same trusted network open the computer's LAN address on port 8000 in Safari and rotate to landscape. Stop the server with Ctrl+C.

- Choose **Garage → Rivals** for regional cups and one-lap time trials. The gold dot is the next checkpoint. Red marks championship pace. The clock starts with the rolling start. Pause and return to the garage to abandon a run.
- **Start driving** opens the story or resumes play. On the freeway, pull up behind a rival and flash to challenge. Stay ahead to drain their spirit. Meet drivers at Roof Meet.
- Drag the steering pad while holding gas. Brake before tight bends, then feed in throttle and countersteer. Marin counts sliding above 10 m/s away from barriers. Try steering help in Options.
- Keyboard controls include WASD or arrows, Space to flash, C for camera, Z/X for gears and P to pause.
- Use **Crew** for your driver, jacket shop, crew name and recruitment. Use **Parts**, **Setup** and **Style** to build your car. Options exports and imports a save code. Local saves are specific to the browser and origin.

## Reproduce

Use Node 20+ and Python 3.11+ for testing. Browser tests use Python Playwright, system Chromium at /usr/bin/chromium and SwiftShader. Import verification needs Pillow. The shader suite uses EGL and GLES2 or GLVND.

```sh
set -e
for f in development/*.js; do node --check "$f"; done
for f in development/tests/*.cjs tests/*.cjs; do node "$f"; done
python3 tests/shader_compile.py
python3 -m pip install playwright pillow
for suite in circuits mobile duel garage graphics muscle; do python3 "tests/$suite.py"; done
```

Run graphics and muscle captures in a disposable checkout because they write JPEGs under docs/graphics. Run `python3 tests/verify_import.py PATH_TO_ORIGINAL_ZIP` separately. To package just the game from a committed build run `git archive --format=zip -o /tmp/bayside.zip HEAD:development -- . ':(exclude)tests'`. Serve the extracted directory as static files.

Read the [architecture and review checklist](docs/architecture.md) and [build report](docs/progress.md) before contributing. The original import is preserved in prototype-import.
