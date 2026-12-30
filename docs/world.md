# Bayside world (Agent 2 world development)

Branch `agent-2/world-development`, based on `agent-1/lead-integration`. Engine code: `development/engine.js` (Track and landmarks). Region data: `development/data.js` (`REGIONS`, `FUTURE_ROADS`).

## Main freeway loop

One closed ring traced from the approved Bayside world map, driven counterclockwise from San Francisco:

San Francisco (Pier 9, Warehouse and Roof Meet exits) → Daly City · South City → Silicon Techville · SFO → Silicon Expressway → San Mateo Bridge (stylised suspension span) → East Bay → Oakland Hills → Caldecott Tunnel → Caldecott Hills → Vallejo · Delta → Richmond → Richmond–San Rafael Bridge → Marin County → Marin Drift → Golden Gate Bridge → San Francisco. No Crissy Field.

- Length 13.9 km. Assisted bot lap with the starter car: **320.9 s** (5 min 21 s), measured by `tests/race_loop.cjs`; the test asserts 300 to 360 s.
- Max grade 10 %, minimum road clearance between separate sections 136 m.

**Bay Bridge.** The map draws the Bay Bridge as a chord across the ring, not part of the cyan loop. One closed loop cannot use the ring and the chord without driving one section twice, so the Bay Bridge and Yerba Buena Island are their own circuit (below). From the loop the bridge is backdrop scenery seen from San Francisco.

## Home bases (exits off the loop)

Taking an exit loads that region's home base as its own small map with a narrow kart and touge track (half-width 3.2 m, about 1.5 lanes). No traffic or hunters spawn there. Pause and quit to return.

| Exit | Home base route | Region |
|---|---|---|
| 12 Pier 9 | hub-sf · Bayside Pier Park | San Francisco |
| 22 Night Market | hub-daly · Westlake Night Market | Daly City · South City |
| 31 Runway Row | hub-sfo · Runway Row (upscale meet, future exotics) | Silicon Techville |
| 48 Shipyard | hub-eastbay · Shipyard Diner and Strip | East Bay |
| 63 Delta Docks | hub-delta · Delta Docks | Richmond · Vallejo |
| 71 Mini-Japan | hub-marin · Mini-Japan Touge | Marin |
| (none yet) | hub-yb · Rooftop Garage: your apartment high-rise, coaster-style rooftop kart track at 134 to 152 m | Yerba Buena Island |

Exit 15 Roof Meet still opens the existing car meet scene.

## Regional circuits

Each region is **one** road network. Its tracks are paths over the same nodes, so an inner loop reuses the main circuit's corners and every track also runs in reverse (`-rev`). Definitions are in `NET` inside `Track`.

| Circuit | Tracks (forward bot lap) |
|---|---|
| San Francisco · Daly City | City Grand Loop `sf` 6.1 km 143.7 s · Embarcadero Loop `sf-pier` 2.9 km 72.7 s · Top of the Hill `daly` 1.8 km 45.6 s |
| Marin | Mountain Pass `marin` 4.8 km 118.4 s · Summit Hairpins `marin-summit` 1.7 km 46.4 s · Valley Run `marin-valley` 2.7 km 67.6 s |
| Yerba Buena Island | Two Spans `yb` 5.3 km 141.3 s · East Span Run `yb-east` 3.7 km 106.9 s · Island Precision `yb-island` 2.2 km 63.3 s |

Yerba Buena uses two side-by-side decks on each span with balloon turnarounds at the toll plaza and the Embarcadero ramp, plus the island tunnel.

## Landmarks placed from the map

All are simple batched meshes keyed to the nearest road chunk (`LANDMARKS`, `buildLandmarks`): numbered piers 9, 30 and 39; a pyramid tower and towers downtown; Bayside Pier Park with a kart oval; the Bay Bridge with towers and Yerba Buena Island with its high-rise and rooftop; Daly City night market and Top of the Hill lookout; SFO runway with lights, two parked airliners and the control tower; Killer Whales Ice Dome; Runway Karts; Runway Row meet; Techville lookout; a cruise ship and two ferries; four port cranes, Shipyard Strip with a start tree and Shipyard Diner; Alcatraz cellhouse and lighthouse; Carquinez Thrill Park with two Ferris wheels; Delta Catfish Shack and industrial stacks; Ridgeline Arena and Marin Drift Stadium. Circuits add the Golden Gate backdrop from Gate Overlook (Marin), the pier crab boil and taqueria (SF), and the island rooftop, Golden Gate and skyline views (Yerba Buena).

Not read off the map: individual street layouts inside each district, the exact pier count, and building names other than those listed.

## Future roads (closed stubs)

Closed spurs with barricades: PCH from South City, a north road from Marin toward a future speedway, and I-5 south past the Caldecott toward a future LA city. Listed in `FUTURE_ROADS`.

## Tests

`development/tests/bayside-route.test.cjs` (geometry: curvature, grade, clearance, regions, exits, reverse lengths), `development/tests/world-build.test.cjs` (builds every route's meshes in Node and checks every landmark lands), `tests/race_loop.cjs` (bot laps every route), `tests/circuits.py` (browser, not run here: no Chromium available in this environment).

Mesh budget: the main loop builds 875k vertices, up from 603k on the old 13.0 km loop, mostly road and roadside dressing. Landmarks add about 76k. Device memory and frame time on iPhone are not measured yet.

## Art pass (first step)

Scenery materials (matte, buildings, barriers) now get soft cel value bands in the main shader, matching the cars' existing cel shading and ink outlines. Lamps, signs, road and cars are unchanged. The shader compiles and links in `tests/shader_compile.py`; the look has not been checked on a screen, so judge it in the browser and tune the band count (9) and strength (0.4) in `engine.js` if needed. HUD polish is not started.
