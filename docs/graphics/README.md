# Bayside gameplay art pass

## Plan and audit

Continue from 690a9fe. First tune the shared WebGL material paths for ink, paint, glass and emissive lenses. Then grade the city, bridge and tunnel together, add waterfront depth, and protect the view around the HUD. Finally capture the live game with fixed traffic, exercise both quality modes and compare against the approved sheets before sign-off.

The development/art directory holds 61 WebPs covering ten sets of five character images, eight region thumbnails, two engine images and the poster. The poster and region1 artwork inform the cool violet horizon, pink rim light and dark outlines. Dialogue already selects expression art. Keep Tetsu, Orchid, Nim, Junior, Mika, Rin, Akari, Sora, Kay and Hannah intact. No new individual design sheets, multi-angle cars, traffic, kart or full Bayside references were available for this review.

cars.js builds per-model bodies and material masks with separate articulated wheels. Keep the playable Sable and existing traffic profiles mame, kumo, tobi, vale, cedar and estate. engine.js already builds a closed loop, elevated ramps, Pier 9 signs, suspension spans, tunnel shells, buildings and neon. game.js owns the cameras, weather, mirror, HUD and garage views. Preserve the archive and all eight region entries, including the current Dubai Sands label for the requested Sands region.

## Decisions awaiting approval

Keep current Tetsu/sable and Orchid/thistle assignments and Kay/Hannah keys pending confirmation of vehicle sheets and Kay/Kae and Hannah/Hana spellings. No reassignment or new balance data. Targets for the vehicle team follow.

| Demo | Layout | Engine | PS | kg |
| --- | --- | --- | --- | --- |
| 2 sedan | AWD | 2.0 L turbo I4 | 280 | 1280 |
| 3 liftback | FR | 1.3 L turbo | 230 | 1080 |
| 4 hatch | FF | 1.6 L DOHC | 180 | 1060 |

Keep both drift kart concepts numbered 369. A is the cream and black Tetsu fastback and B is the pink Orchid rotary coupe. These are pending design targets, not added vehicles.

## Gameplay evidence

[Model inventory](models.md) lists the 35 original body profiles. The captures below come from the WebGL game with the touch HUD. The test starts a real duel and then stages wet weather, a Kumo and road positions for repeatable comparisons. It advances the simulation before each wet capture.

![Sable and Hannah in a duel](duel.jpg)
![Exit 12 and Pier 9](pier.jpg)
![Bridge and container terminal](bridge.jpg)
![Tunnel in cockpit mode](tunnel.jpg)

Compared with region1, the new horizon uses a related violet gradient, but the shipping channel still needs stronger skyline reflections and denser silhouettes. The portrait preserves the poster's ink and color contrast. The Sable's shading is softer than the poster, especially across the rear bumper. The shared chat preview did not expose the requested sheets. Final reference comparison remains open.

## Integration and measurements

Run python tests/duel.py and python tests/graphics.py from the root with Playwright and /usr/bin/chromium. The latter refreshes these images. On Linux Chromium SwiftShader at 932 × 430 CSS pixels with DPR 2, the median of five bridge renders after two warmups including synchronous pixel readback was 1212 ms at 1544 × 712 and 754 ms at 1112 × 513 with Light graphics enabled. These software timings cannot predict mobile FPS. Profile sustained frame pacing on physical Safari at both settings before judging the 60 and 30 FPS targets.

The engine.js celLight and enamel functions apply bands and grazing-angle ink to paint, glass and the vehicle atlas. This is a single-pass approximation. Road reflections are procedural. Light graphics limits resolution, reflections, distant wheels, trails, smoke and sight distance while retaining the same shaders. Motion blur, instanced traffic, bespoke painted texture maps, full interiors and device tuning remain open.

The other developers were unavailable for live coordination. Keep this branch separate until integration. Branch review found these dependencies.

- Driving 43ccb7b owns step, axle slip and traffic. Preserve its simulation and tests. Smoke only reads p.slip, p.yaw, speed and the rear axle offset.
- Garage 1ea5011 owns the inspection tools, data and setup. Keep garage.js and the garage branch controls when combining game.js and index.html. Recheck all paint, wheel, fitment and kit previews with the shared shader.
- Mobile 6a00394 owns scheduling, save protection, touch and safe areas. Retain its adaptive scale and apply the Light graphics ceiling once at resize. Preserve the optional economy boolean in settings. Recheck portrait, mirror, touch and save recovery after merging. Run the respective dynamics, garage and mobile suites on the combined build.
