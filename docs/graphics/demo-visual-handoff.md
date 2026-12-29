# December 29 demo visuals handoff

## What exists in integration/bayside-demo

- 61 WebP images in development/art (ten character figure/expression sets, eight region thumbnails, two engine images, poster). They are existing assets, not newly approved warehouse or meet graphics.
- 37 procedural body profiles in cars.js including traffic and patrols; 29 playable vehicle dynamics fixtures passed in the initial integration. These use WebGL material masks and separate wheels, not the requested final vehicle model sheets.
- The game includes a garage inspection scene, a freeway environment, existing 3D roof meet vehicle slots, and 2D character figures/portraits. The 369 warehouse loft and the waterfront Bayside Mart / tuning car meet from the latest reference images are not built as walkable environments. Do not label the roof meet as either of these.
- No fluid walk cycles or character direction-based sprite sets exist yet. No camera transition between walkable hubs and driving has been validated.

## Locked creative direction for future art production

- Original, contemporary illustrated street-racing anime: cel-shaded vehicles and 3D space with restrained dark linework, distinct body silhouettes, separately controllable wheels, warm practical lights and cool night sky.
- Prioritize handling, world readability, headlights, tail lights, and responsive racing camera. Match the illustration's wet asphalt reflections and warm/cool contrast without copying any existing game's assets.
- Preserve the charcoal 369 crew jacket with winged steering-wheel identity and large back numbers; short Caesar crop/mullet silhouette. Treat reference hairstyle photography as a shape reference only.
- Prototype a single fluid 2D anime character with multiple directional views, idle/walk transitions, foot placement and occlusion against simple 3D collisions. Keep camera movement constrained until directional continuity works.
- Warehouse concept: waterfront industrial workshop, mezzanine apartment, lounge, clothes/helmets, pool table and mechanic bays. Bayside Meet concept: low-rise convenience mart, clothing shop, tuning storefront, cars/social crowd and an elevated freeway.
- Do not flatten reference images with baked-in protagonist, cars and HUD into walkable background layers. Separate environment geometry, character frames and interactive props; use reference art for composition and palette.
- Leave go-karts for a later pass. Do not interrupt the core freeway racing demo.

## Demo engineering pass

The graphics portability branch changes undefined descending GLSL smoothstep ranges to equivalent ascending ranges and complements, protects two zero-distance normalizations, and checks WebGL program linkage explicitly. The changes are material/lighting robustness, not replacement art or a new environment.

Verified with Node syntax check and tests/shader_compile.py: all three production shader pairs compiled and linked with headless Mesa GLES2. Chromium launcher exists here but /usr/lib/chromium/chromium is missing, so visual screenshots, actual browser rendering and physical iPhone Safari frame pacing remain unverified. Run tests/graphics.py and capture both graphic quality modes before visual approval. Any mobile performance target needs measurement on real hardware.