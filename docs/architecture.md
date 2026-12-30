# Shared architecture and integration checklist

Use the existing classic scripts in index.html order. Keep game.js as the coordinator. The renderer consumes state, and the fixed 120 Hz simulation owns movement and race results. Use metres, seconds, radians and metres per second internally. Convert units at the HUD. Use camelCase for functions, PascalCase for module objects, stable lowercase IDs for saved content, and kebab-case for new multiword filenames. Preserve existing IDs and filenames.

## Ownership and interfaces

| Owner | Files and responsibilities | Contract |
|---|---|---|
| Agent 1 | game.js, index.html, release docs, save migration, review | show(mode) selects title, story, garage, meet or drive. Pause suspends stepping. goDrive resets the vehicle and traffic. switchRoute releases prior course buffers and invalidates map bounds. |
| Agent 2 | engine.js Track and buildWorld, route tests | Track.make(id) yields L, ds, N, at(s,x,y), curv(s), mod(s), diff(a,b), district(s), regions, zone, EXITS and ramp(i). Sample at returns world position p, heading a and grade g. Positive x is right. Bridge zones are arrays of spans. buildWorld returns chunks with s and mesh. |
| Agent 3 | cars.js, data.js, garage.js, championship.js, driving and race tests | spec(carId,levels,setup,visuals) derives vehicle performance. Player s wraps, x offsets, h heads relative to road, v is speed, yaw and slip feed drift scoring. Keep car IDs aligned across CAR, BODY and inventory. Coordinate game.js changes with Agent 1. |
| Agent 4 | faces.js, wardrobe.js, art, shaders and HUD styling, mobile QA | Wardrobe.restore(raw), menu(G) and act(G,id) sanitize, render and buy or equip items. Use data-act and data-id buttons and the central panel handler. Coordinate engine.js and index.html edits before changing shared sections. |

**Input.** controls samples independent pointer owners and keys into inp.steer in [-1,1] and gas, brake, nos in [0,1]. Brake overrides gas. Release on cancellation, lost capture, pause or background. Use 44 CSS pixel minimum driving targets inside safe areas.

**Race.** A lap has id, event, target, time, drift, distance, gate and count. Integrate signed wrapped displacement once per step. Award after the final ordered gate. Championship.canStart validates the next course. finish(state,lap) advances a successful event and returns CP and feedback. The coordinator credits CP and saves once. Keep SP encounters separate. Trial and championship times share personal bests. Returning to the garage cancels an unfinished lap.

**Save.** bayline1 and bayline1.backup store JSON. Use fresh, merge and save for initialization, migration and persistence. Keep old saves loadable. G.best stores positive seconds by route. G.series.stage determines reputation and champion status. G.style stores catalogue IDs. Do not serialize live meshes, pointers, DOM, or mid-race positions. Save codes are local and editable.

**Assets and performance.** Use original or approved WebP art, lowercase underscore names consistent with the existing art library, and procedural mesh geometry with position, normal, colour, material and UV. Keep source art out of the runtime directory. The provisional compressed art budget is 1 MiB, checked by tests/assets.cjs. This excludes decoded memory and geometry. Load only the poster at startup. Touch rendering targets 1.1 million WebGL pixels before adaptive scaling and caps HUD DPR at 1.5. Check combined pixels below 1.8 million at 956×440. Target sustained 30 fps minimum on the agreed baseline iPhone, 60 preferred. Record phone model, iOS version, graphics setting, dropped frames, memory warnings and heat over two consecutive laps. No device pass has been established.

## Review checklist

- [ ] Branch from agent-1/lead-integration. Open a focused PR back to it. Declare shared-file changes, asset sources and save impact.
- [ ] Run README checks, compare approved asset bytes and review the diff for generated captures. Record exact failures and test environment.
- [ ] Drive all gates including the seam. Check resets, ramp entries, traffic, barriers, drift recovery and duel outcomes. Verify old saves, failed purchases, retries and rewards after reload.
- [ ] Check landscape touch, simultaneous steering and gas, background recovery, thermal performance and visual legibility on Safari.
- [ ] Obtain owner road-feel review before detailed scenery. Merge only after checks and explicit authorization. Preserve main and specialist history.

Tokyo is future work. Define its own route network, visual language, crews, cultural references and progression rules before adding a separate regional campaign. Keep Bayside event IDs and rewards stable.
