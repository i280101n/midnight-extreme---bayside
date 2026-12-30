# Bayside development and build report

## Integration candidate

Review agent-1/lead-integration against integration/bayside-demo-v2 (4ae190c). Main contains the project notes and a one-line README. No existing pull requests were listed at review. The first circuit commits were also pushed to integration/bayside-circuits before the lead branch was named. Use the lead branch for all new work.

The v2 candidate combines the graphics, driving, garage, mobile and race-loop work. We retained the original import, 61 WebP assets, Sable 24 starter, 29-car dynamics catalogue, two-axle handling, assisted steering, SP duels, progression gates, crew naming and recruitment, car meets, garage inventory, tuning, paint, backup saves and adaptive renderer. The graybox from dev/bayside-graybox (7ed275b) applied cleanly. The first 11.04 km trial took 285.09 seconds. Increasing the horizontal and vertical scale together kept gradients consistent and brought the reference time into range.

## Playable scope

| Course | Length | Seeded assisted time | Gates |
|---|---:|---:|---:|
| Bayside | 12,972 m | 5:12.81 | 8 |
| San Francisco | 3,976 m | 1:31.52 | 4 |
| Daly City | 3,653 m | 1:32.59 | 4 |
| Marin | 4,786 m | 2:01.88 | 4 |

The seeded Sable run used 120 Hz simulation, active traffic and no forced player separation. Times measure simulation seconds. Human pace and hardware frame rate will differ. Ordered gates use signed travel distance. Time trials save best times and keep SP duels outside timed runs.

The main freeway visits San Francisco, the Bay Bridge through Yerba Buena Island, East Bay, Caldecott, Vallejo, Richmond, Richmond–San Rafael, Marin and Golden Gate. The separate Daly course places Silicon Expressway, Techville including SFO, and San Mateo Bridge in the southern zone. These are compressed courses with procedural signage. Course switching happens in the garage. The southern course has no open-world interchange to the main road. No Crissy Field stop.

Regional cups qualify drivers for four Battle of the Bay rounds. Time, cumulative sliding and a full-loop pace challenge award up to 9,540 CP and 1,500 REP across seven events. The finale uses a non-contact pace car. The Crew panel includes a vector driver portrait, appearance choices, a CP jacket shop, championship jacket and 369 patch. The driving sky cycles through night and day in 420 simulation seconds.

## Evidence

- Syntax checks and Node suites passed for all route geometry, vehicle dynamics, multitouch ownership, asset budget, championship rules, wardrobe and race-loop integration. The latter checked SP outcomes, upgrades, legacy saves, full laps and an actual first cup reward after reload.
- Geometry samples found a 9.31% maximum main grade and 141 m minimum nonlocal centreline separation for samples at least 200 m apart. These checks do not establish complete barrier or collision coverage.
- Verified all 67 original files and 61 development images against a ZIP assembled from the preserved import branch. The external source ZIP was unavailable. Runtime art totals 1,018,626 bytes.
- All three shader pairs compiled and linked in Mesa EGL. The test now permits GLVND dispatch when the GLES library is missing.
- Chromium SwiftShader rendered all four routes through touch selection and a seeded finale start. Capture tests ran in a separate copy to protect existing screenshots. The old graphics test expected full-scale width. The corrected test checks actual adaptive scale and pixel bounds. The simulated phone allocated 618,906 GL and 783,744 HUD pixels. Touch cancellation, safe areas, save recovery and context loss passed.
- The software renderer took 1.2–2.8 seconds per sampled frame including synchronous readback. This is too slow for interactive play in this environment and cannot predict iPhone performance.

## Open review

Issue #1 remains open. Agent 2 should drive the seams, check collision and ramp placement, and obtain road-feel review before detailed landmarks. Agent 3 should validate Sable proportions and grip, recovery from oversteer, championship difficulty and rival pacing with human players. Agent 4 should test real Safari touch layout, frame time, heat, memory and route-change stutter. World buffers rebuild synchronously. Device measurements, detailed airport and junction models, final art approval, a native iOS package and Tokyo content remain outstanding. No merge or release is authorized by this report.
