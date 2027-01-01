# 369 development log

## Phase 1 · feature/369-compound-refinement

Based on a465aa3. Recursive file comparison found only ASSETS.md and tools in the repository beyond the uploaded ZIP. The original branch and main were left untouched. Existing models, parts, pets, mobile walking controls and the separate development game remain in place.

- Lowered service and social room heights. Reworked doors, parking, deck furniture and the drive aisle.
- Opened the existing gates, extended the pier, built the roof, descent, circuit, pit markings and spectator seating. Added three private garages and a marked dock lane.
- Added free roam to the hangar demo, which originally offered walking and display karts only. Added a mobile detail cutoff and instanced wheels.
- Corrected two door sills, a wash shelf obstruction and the bank at the meet entrance after testing.

## Browser checks

Chromium with SwiftShader, touch emulation, 960 × 540, Three.js 0.170.0 served from a local copy of the pinned dependency. Manual frame stepping was used for repeatability. Run phase1/clearance.js in the browser console once the GLBs have loaded to repeat the spatial checks.

| Check | Result |
|---|---|
| Warehouse ramp, gallery, bridge, rooftop descent and circuit | 2,541 samples clear, ended at 2.625 m |
| Warehouse, meet, rear alley, dock and lot | 3,264 samples clear, ended at ground level |
| Meet to lower hairpin | 513 samples clear, ended at 0.04 m |
| Controller with straight throttle | reached landing and stopped at rail near Z −0.99 |
| Synthetic left-stick input | moved forward from Z 48 to 47.88 in four frames |
| Coarse-pointer kart view at ramp | 641 draw calls and 522,137 triangles after distance culling, previously 879 and 1,271,892 |

These are centre-path collision samples at intervals up to 0.125 m. They do not prove continuous steering, high-speed cornering, camera comfort or on-device performance. Test full laps, braking and drift balance, physical iPhone Safari thermals and frame pacing, edge cases beneath elevated surfaces and garage interaction before locking checkpoints. The gallery is narrow and requires low-speed turns. The current controller uses a width proxy and does not model full chassis length. No race logic or new tuning or multiplayer system was added.

## Matched captures

| View | Original archive | Phase 1 |
|---|---|---|
| Warehouse | ![Original shop](phase1/before-shop.jpg) | ![Updated shop](phase1/after-shop.jpg) |
| Meet entrance | ![Closed gate](phase1/before-gate.jpg) | ![Open gate](phase1/after-gate.jpg) |

![Arena](phase1/after-arena.jpg)
![Roof](phase1/after-roof.jpg)
