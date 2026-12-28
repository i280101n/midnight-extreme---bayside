# Midnight Extreme — Notion source snapshot

Source: https://app.notion.com/p/444de08d24b081c39312d7deaa0b0a15?pvs=204


Midnight Extreme is a night expressway racing game that runs in a phone browser. You cruise a Tokyo-style freeway loop, flash your lights at a rival, and drain their spirit bar by pulling ahead. You build a crew and take on crews from other regions of Asia.

<b>Status:</b> playable. The driving feels good and runs smoothly. The art is the weak spot, so art is what this page is for. Notes as of <date start="2026-12-28" />.

<b>Play it:</b> [Midnight Extreme](https://claude.ai/artifact/BzvEEmrg7vDRBomcRD5nJm) (private to Jonathan's Claude account until he shares it)

## Who does what

- <b>Jonathan:</b> picks the direction and has the final say. Carries finished pictures from ChatGPT to the Claude chat.
- <b>ChatGPT:</b> makes the art: driver portraits, car design sheets, and menu and title art. Can also polish the code, following the rules on the Game code page below, and propose new car shapes in the number format on the car shapes page.
- <b>Claude:</b> puts art and code changes into the live game, tests them, and builds the 3D cars to match approved designs.

ChatGPT and Claude: read this page before starting. When you finish something, tick it off here and add a line to the log at the bottom.

## The look

- Late-90s Japanese street racing anime. Flat cel shading, hard ink outlines, strong shadows, night light. Initial D is the mood reference. All characters and cars stay original.
- Menus are manga pages: off-white paper, thick black borders, red #f0330f and yellow #ffd21f.
- The first driver portraits were drawn in code and Jonathan hated them. All eleven need to be replaced.

## Job 1: driver portraits

Make one first, and get Jonathan's yes on the style before making the rest. Then use that approved picture as the style reference for the other ten so they match.

### File rules

- One woman per picture (the Twin Moth picture has both twins)
- Portrait shape, 3:4, at least 1200 by 1600 pixels
- Waist up, facing the viewer or turned slightly, whole head in frame with a little space above
- PNG with a transparent background. If that isn't possible, plain white
- No text, logos, real brands or watermark
- Name the file with the ID in the table, such as <code>t5L.png</code>

### Style prompt (paste this first, every time)

```txt
Original character portrait for a street racing game. Adult woman, drawn in late-1990s Japanese anime cel style: clean ink outlines, flat color with hard-edged shadows, large expressive eyes with detailed highlights, glossy detailed hair, natural adult proportions. Glamorous, stylish and confident, like the star of a racing anime. Waist up, 3:4 portrait, full head in frame, transparent background. No text, no logos, no watermark. Do not copy any existing character.
```

### Then add one of these

| ID | Driver | Add this to the prompt |
| --- | --- | --- |
| t0m0 | Mio Arakawa, 26, Yokohama | Short dark navy bob, warm brown eyes, yellow hair clip, white racing jacket with red stripes over a red top. Calm, dry half smile. |
| t1m0 | Sol Nishida, 27, Osaka | Long orange side ponytail, green eyes, white and red headset, black halter top, orange arm sleeves. Playful grin, drift instructor energy. |
| t1m1 | Rin Tachibana, 29, Osaka | Long dark brown hair, amber eyes, beauty mark under one eye, burgundy racing suit with cream panels. Teacher who already knows you are wrong. |
| t2m0 | Han Seo-yeon, 28, Seoul | Short silver hair, bright blue eyes, headset, black racing suit with mint panels. Cool and focused. |
| t2L | Yoon Ha-rin, 32, Seoul leader | Long wavy crimson hair, golden eyes, gold hoop earrings, white halter top, long black gloves. Stage star, knowing smirk. |
| t3m1 | Cass Leung, 30, Hong Kong | Long midnight blue hair, sunglasses pushed up on her head, blue jacket over a yellow top. Relaxed ferry pilot, sly smile. |
| t4m0 | Lin Yu-tong, 27, Taipei | Violet twin tails, purple eyes, black choker, coral jacket over a cream top. Cheerful weather presenter who loves the rain. |
| t4L | Vivian Zhao, 35, Taipei leader | Long wavy black hair, red-brown eyes, gold hoops, deep red halter top, black gloves. Powerful tuning shop owner, looks you over like a bad trade-in. |
| t5m0 | Ploy Srisai, 26, Bangkok | Tan skin, dark brown high ponytail, gold hoops, yellow racing suit with black panels. Chef with a sharp, fearless grin. |
| t5L | Orchid, 33, Bangkok leader | Tan skin, very long lavender hair, magenta eyes, black choker with a gold stud, black halter top, violet arm sleeves. Undefeated and mysterious. She is also the title screen. |
| w2 | Emi and Aki Mori, 25, no crew | Adult twin sisters side by side, pink twin tails, rose eyes, red ribbon, purple jackets over pale pink tops. Matching, but one smiles and one does not. |

### Progress

- [ ] t5L Orchid (do this one first, she is on the title screen)
- [ ] t0m0 Mio Arakawa
- [ ] t1m0 Sol Nishida
- [ ] t1m1 Rin Tachibana
- [ ] t2m0 Han Seo-yeon
- [ ] t2L Yoon Ha-rin
- [ ] t3m1 Cass Leung
- [ ] t4m0 Lin Yu-tong
- [ ] t4L Vivian Zhao
- [ ] t5m0 Ploy Srisai
- [ ] w2 Emi and Aki Mori

## Job 2: car designs

The cars you drive are 3D shapes built in code, so a picture can't be used as the car itself. A design sheet can: Claude matches the 3D shape to it. The number format and all 24 cars are on the car shapes page below.

### Design rules

- Inspired by 80s, 90s and early 2000s Tokyo and Osaka car culture, plus German imports of that time
- Original designs. No real car names, badges or brand logos, and not a close copy of one real model
- Widebody is standard on every car: the fender itself swells out and blends into the door and bumper. No bolt-on arch look
- Low stance, big wheels, real car proportions. Jonathan's complaint about an earlier version was that they looked like Matchbox cars
- Each car must be recognizable from its outline alone

### Design sheet prompt

```txt
Original car design sheet for a street racing game, late-1990s anime cel style with clean ink outlines and flat shading. Show the same car in four views on a plain white background: exact side view, exact front view, exact rear view, and a front three-quarter view. Realistic car proportions, low stance, large wheels, wide fenders that swell smoothly out of the bodywork. No badges, no brand logos, no text. Not a copy of any real model. The car: [describe the car]
```

### Start with

Pick the car that looks worst in the game and do that one first. The starter car, Kestrel 18, is a good second, because every player sees it.

## Job 3: menu and title art

- [ ] Title screen: Orchid with a car behind her at sunset on the expressway, landscape 16:9, with space on the left for the logo
- [ ] Daikoku PA car meet at night, landscape 16:9, no people in front, used behind the characters
- [ ] Garage background, landscape 16:9, empty floor in the middle for the 3D car

## What is already in the game

- 24 cars across front, rear and all-wheel drive, plus mid and rear engine
- Real tire handling with no steering assist, sunset into night, rain and hot nights that change grip
- Tuning: 8 part types plus nitrous, boost in PSI, turbo choices, suspension and gearing
- Style: body kits, wings, hoods, paint schemes, wheels, deep dish, stance, underglow
- Six regions to beat: Yokohama, Osaka, Seoul, Hong Kong, Taipei, Bangkok, then a final rival
- Crew recruiting, a car meet at Daikoku, and saves

## Still to decide

- [ ] Which car looks best and which looks worst right now?
- [ ] Does it still run smoothly on the phone after the anime update?
- [ ] Is Midnight Extreme the final name? It is close to other racing game names, so it needs a proper check before it is ever sold.

## Log

- <date start="2026-12-28" /> Claude: built the game, then the anime update with new car bodies, car meet and nitrous. Set up this page. Next step is ChatGPT's first portrait, Orchid.

<page url="https://app.notion.com/p/444de08d24b0811e82cfcc76a2c096a9">
Car shapes (numbers)
</page>

<page url="https://app.notion.com/p/444de08d24b081b1bc9ec36f1ff386d5">
Game code
</page>

## New creative direction — cast balance and male styling

- Keep the roster predominantly women, with exactly three male character designs in the main playable/rival cast. Do not turn the roster into a half-and-half split.
- The three men should have distinct American-inspired streetwear styling and clean, deliberate haircuts: sharp line-ups, shaped fades, and one possible modern mullet. Avoid generic messy anime spikes. Give each man a clearly different silhouette and personality.
- Preserve the approved late-90s anime visual language and the existing regional crew identities. Get Jonathan's approval on the three male concepts before finalizing them.

## New feature direction — per-car engine bay in Tuning

When the player opens the Engine section of the Garage/Tuning screen, transition to a dedicated engine-bay presentation for the selected car. Show that car's hood/engine area opened or removed, with a detailed, recognizable engine assembly fitted in the correct position for its drivetrain layout.

- Every car must show an engine presentation that belongs to that specific model; do not reuse one generic engine image/model across the whole garage.
- Respect the existing vehicle layouts in <code>data.js</code>: front-engine FR/FF/AWD cars, mid-engine MR cars, and rear-engine RR cars must reveal the engine in the appropriate location. AWD still needs a plausible front-engine bay unless its documented design says otherwise.
- Give each engine its own visual identity through its configuration, intake/plenum, valve covers, turbo or naturally aspirated hardware, exhaust/turbo plumbing, and detailing. These are visual specifications to validate against each car's intended fictional powertrain; do not infer exact engine codes or add unsupported real-world badges.
- Show useful build information alongside the engine: current engine level, horsepower, turbo choice, boost pressure and safe boost limit, with upgrade controls consistent with the existing tuning system.
- Engine upgrades should visibly change the assembly where practical (for example, intake/turbo/intercooler/plumbing details) as well as update the existing performance values. Preserve the current physics and balancing unless a separately reviewed code change is approved.
- The engine display must remain responsive on phones, must not obscure the driving view, and must not break the existing save key, car IDs, rival IDs or tuning progression.

## New car-art deliverable — full model-sheet sets

For all 24 cars, create a consistent, high-detail reference set rather than one glamour image: exact side, front, rear, front three-quarter, rear three-quarter and top views, plus close-ups of wheels, lights, bodywork and the engine bay. Add extra sheets/slides when needed to keep details readable. Keep proportions and details consistent across every view. These are reference sheets for Claude to reproduce the actual 3D models in code; images do not replace the 3D car geometry.

## Production sequence update

1. Approve the revised cast direction and three male designs.
2. Complete the driver portrait set.
3. Produce the 24-car multi-angle model sheets, starting with the weakest-looking in-game car, then Kestrel 18.
4. Design the distinct engine-bay presentation and engine references for each car.
5. Create the title screen, Daikoku meet, garage and regional environment art.
6. Integrate one approved car and its engine-bay screen first, test on a phone, then scale the system across the roster.

## Car meet expansion — walkable Daikoku PA social hub

The current game already has a Daikoku car meet, but it is described in the existing brief as a staged/visual-novel-style meet. The target is to evolve it into a small walkable 3D social hub, without replacing the existing race loop.

### Character and vehicle production sheets

- Driver portraits remain separate from full-body 3D character reference sheets.
- Create a full-body character turnaround for every meet NPC who appears in 3D: front, side, back and three-quarter views, plus face, hair, outfit and accessory close-ups. Include height/build notes, outfit colors and a simple idle-pose reference.
- Preserve the cast decision: three male character designs maximum in the main cast, with the rest women; the three men have distinct American-inspired streetwear and clean line-ups/fades, with one optional modern mullet.
- Create matching multi-view car sheets for all 24 vehicles. Add detail callouts for wheels, lights, bodywork, cabin and engine bay. The character and vehicle sheets must use consistent scale and lighting so Claude can model them reliably.

### Walkable meet experience

- Enter Daikoku PA from the existing game flow and move around a compact parking lot using phone-friendly on-screen movement controls.
- Populate the lot with a curated selection of parked cars and adult character NPCs. Characters should stand beside, lean on or inspect their own cars; avoid clipping and keep walking paths clear.
- Walk up to an NPC and interact to open a short dialogue with choices. Each NPC should have a name, crew/region, personality, car and a small set of context-aware lines.
- Interaction options can include Talk, Inspect car, View build, Challenge to a race, and Invite to crew when the player has earned that option.
- Inspect car opens a close-up/turntable view with owner, fictional model name, build summary and parts/style choices. Do not make the player buy or unlock a car merely by talking.
- Challenges launched from the meet should route into the existing rival/battle system and preserve existing rival IDs, progression and save data.
- Use a changing but lightweight crowd roster: different parked cars and NPCs rotate by visit or time/weather, while important rivals remain findable.
- Add ambient meet atmosphere: idling engines, distant revs, crowd chatter, music, headlights, subtle rain/night reflections and occasional arrivals/departures. Keep audio and visual effects restrained for mobile performance.
- Add a simple photo mode for the player's car and selected meet cars, with camera orbit/zoom and a clean HUD toggle. This is a high-value optional feature, not a blocker for the first playable hub.
- Give the meet a useful purpose: discover rivals, learn about crews, preview builds, recruit eligible drivers and start races. Avoid adding a large quest system or online multiplayer to the first release.

### Scope and implementation order

1. First deliver full-body sheets for the existing named drivers and define the three male designs; do not confuse portrait art with 3D character references.
2. Build one small walkable Daikoku lot with a limited NPC/car population and basic movement.
3. Add one complete NPC interaction flow: talk, inspect car and challenge race.
4. Test touch controls, camera, collision, frame rate and readability on a phone.
5. Expand the lot roster, dialogue, ambient effects and optional photo mode only after the core loop works.

Keep the existing expressway racing, tuning, weather, crew progression, car IDs, rival IDs and save key intact. The meet is a social layer around the racing game, not a replacement for racing.

## Expanded social world — dynamic, randomized car meets

Jonathan's direction: the car-meet area should feel different every visit. The cars and people present are randomized, and the mix changes with the in-game time of day and night. The player should discover different drivers, builds and conversations rather than seeing the same static lineup.

### Dynamic meet population

- Build a pool from the existing named rivals, crew members, eligible wanderers and additional non-rival meet visitors. Reuse the established character identities and car assignments where defined; do not silently change canonical rival IDs or crew membership.
- On each visit, generate a meet roster from weighted pools using the current in-game time period, weather, region, player progression and recent visits.
- Use time-of-day profiles such as early morning, daytime, sunset, evening and late night. Each profile changes the likely crowd, lighting, ambience, parked-car mix and dialogue. Late-night gatherings can favor established racers and rare builds; daytime can favor casual visitors, mechanics and showcase cars. Keep these as probability weights, not hard exclusions.
- Randomize parking slots, NPC positions, idle animations and which cars are present. Prevent two NPCs or cars from spawning in the same slot, keep paths clear, and avoid spawning the same character twice in one meet.
- Make the roster repeatable during a single visit and stable while the player walks around. Do not reshuffle the crowd every frame or whenever a dialogue closes. Refresh on a new visit or a deliberate meet refresh.
- Use a deterministic seed based on visit/session plus time profile so bugs can be reproduced. Save only meaningful player progress and discoveries; ordinary crowd rolls should not bloat the save.
- Keep important story rivals and crew leaders discoverable when progression requires them. Randomization must never hide a required race, block recruitment, or make a quest/progression state impossible.
- Add rare guest appearances and special cars as low-probability discoveries, with sensible unlock conditions. Do not make essential progression depend on an extremely rare random roll.
- Allow weather and time to affect the atmosphere: dry or wet reflections, crowd density, headlights, engine idle sounds, music intensity and ambient chatter. Preserve the existing weather/grip model.

### Additional high-value systems to consider

1. <b>Meet discovery journal:</b> record drivers met, cars inspected, crews encountered and rumors heard. Give players a reason to revisit without forcing a checklist grind.
2. <b>Rumors and race leads:</b> overheard conversations can point to a rival, region, rare build or time window. Leads should be hints, not mandatory random gates.
3. <b>NPC schedules and behavior:</b> a small set of lightweight behaviors—arrive, park, chat, inspect a car, lean, leave—makes the lot feel alive. Characters can have preferred time windows.
4. <b>Car inspection and build cards:</b> inspect exterior, wheels, stance, engine bay and tuning summary. Keep the displayed specs consistent with the actual saved build.
5. <b>Reputation and social reactions:</b> dialogue and invitations can reflect wins, losses, crew status and driving reputation. Keep reactions authored and bounded; do not imply persistent memory beyond saved game state.
6. <b>Crew hangouts and garages:</b> unlock small crew-specific spaces or meet zones as progression rewards, reusing the same modular NPC/car systems.
7. <b>Photo mode and saved shots:</b> orbit, zoom, HUD toggle and a few camera presets. Treat as optional polish after the meet is playable.
8. <b>Accessibility and mobile quality:</b> touch-friendly walk controls, adjustable camera sensitivity, readable dialogue, pause/resume, reduced effects and stable frame rate.

### Guardrails for a clean complete game

- Prioritize a polished core loop over adding every idea at once: arrive → explore → discover → talk/inspect → challenge/recruit → race → return.
- Keep the expressway racing and rival battle loop central. The social hub supports the racing fantasy; it must not become a separate life-simulation game.
- Preserve the existing car IDs, rival IDs, crew progression, tuning values, physics, save key and browser compatibility.
- Build a small vertical slice first: one meet location, a few randomized cars and NPCs, two time profiles, one conversation, one inspection and one race challenge. Test it on a phone before expanding to all characters, regions and time profiles.
- Measure performance with the meet populated. Use instancing/reused assets, simple distant NPC animation and sensible limits on visible characters/cars.

### Product vision

Midnight Extreme should combine the expressive car culture and customization of an arcade street-racing game with the focused rival encounters and crew progression of an expressway racer. Its signature is a living Asian night-racing scene: recognizable original cars, a predominantly female cast, memorable rivals, and social meets that change depending on when the player arrives.

## Core identity lock — stage-based freeway battles, not open world

Jonathan's clarification: Midnight Extreme is a street-racing freeway-battle game. It is <b>not</b> a large free-roam open-world driving game and should not follow the design direction of an expansive urban sandbox. The player selects and progresses through distinct, authored stages inspired by real roads and highways. The game is its own original experience, taking broad genre cues from Tokyo Xtreme Racer / Tokyo Highway Challenge-style freeway duels.

### World and stage structure

- Build the game around distinct road stages: recognizable expressways, tunnels, bridges, elevated loops, mountain passes and connecting highway sections inspired by real-world Asian road environments.
- Each stage is a designed racing space with a clear start, route identity, visual landmarks, traffic rhythm, rival encounters and finish/exit condition. It should feel like a real stretch of road, not a generic endless track.
- Use stage selection and progression rather than one giant seamless city map. New routes and regions unlock as the player defeats crews and advances through the campaign.
- Give each route its own time-of-day options, weather possibilities, lighting, road surface, traffic density, elevation changes, tunnel sequences and signature visual moments.
- Build route variations where useful—different traffic patterns, weather, time windows or rival lineups—without requiring a massive open-world map.
- Keep travel between stages abstracted through menus, garage/meet transitions or short presentation sequences. Do not add long free-roam travel just to connect locations.

### Freeway battle is the main event

- The central activity is a one-on-one freeway battle: identify or encounter a rival, flash headlights / issue the challenge, then win by outdriving them and draining their spirit bar through sustained advantage.
- Make battles about positioning, slipstream, clean overtakes, pressure, route knowledge and maintaining speed—not just reaching a finish line first.
- Keep traffic as a meaningful hazard and tactical factor. It should create pressure and passing decisions without feeling unfair or randomly unavoidable.
- Give rivals distinct driving behavior, preferred roads, strengths, weaknesses and battle dialogue. Crew members and leaders should feel like recognizable opponents, not interchangeable AI cars.
- Support clear battle outcomes: win, loss, rival escape / disengagement where appropriate, rematch and progression rewards. Communicate spirit, distance/lead and battle state clearly on a phone screen.
- Include occasional multi-rival or special event formats only after the one-on-one battle loop is polished. The core identity remains freeway duels.

### How the car meet fits

- Daikoku and other meet spaces are compact social hubs, not open-world maps. They are places to discover drivers, inspect builds, hear rumors, recruit eligible characters and choose a freeway battle.
- The walkable meet can be a small bounded lot. It should never imply the player can freely roam an entire city.
- Randomized people, cars, time-of-day crowds and rare encounters make the meet feel alive, while the actual racing remains on authored highway stages.

### Design principles and scope guardrails

- Prioritize a small number of memorable, replayable highway stages over a huge map filled with low-value activities.
- Every new feature should strengthen the freeway-battle fantasy, car culture, rival identity, tuning or stage replayability. If it mainly adds open-world chores, leave it out.
- Preserve the existing six-region campaign structure (Yokohama, Osaka, Seoul, Hong Kong, Taipei and Bangkok) and final rival unless Jonathan approves a story change.
- Use original fictional road layouts and names, with real-world inspiration for atmosphere and geography; do not imply licensed exact recreations.
- Keep controls, HUD, menus, stage loading and battle readability optimized for phone browsers and the existing performance budget.
- First validate the core loop on one excellent stage: select rival → challenge → freeway battle → result/reward → return to garage or meet. Then build out the remaining stages.

### Experience statement

Midnight Extreme is a focused, stage-based street-racing game about Japanese and wider Asian car culture, memorable rivals and intense freeway battles. The highways are the racetracks, the meet is the social hub, and the garage is where the player builds their machine. It is not an open-world city simulator.

## New direction — compact parking-lot drift sandbox and focused car roster

Jonathan's clarification: alongside the main freeway-battle stages, include optional drift/playground stages set in bounded parking lots. These are small sandbox rooms where players can mess around with their cars, practice, slide and socialize—not open-world city exploration.

### Parking-lot drift stages

- Add selected parking-lot stages as a separate activity from the main freeway-battle campaign. The player enters a contained lot/arena, with clear boundaries and no requirement to drive through a city.
- The lot should feel like a lively car-culture hangout: space to practice donuts, figure-eights, low-speed slides, handbrake turns, drift lines and car control; show off builds; and casually drive around.
- Include optional lightweight objectives or score challenges (for example, drift score, linked slides, precision parking or a short cone course), but keep free practice available with no pressure.
- Allow a small selection of parked display cars and a few adult NPCs as atmosphere. The lot is a compact room/sandbox, not a large social simulation.
- Make the driving physics feel consistent with the main game. If drift scoring or handling assists are used, keep them specific to the activity and do not silently alter the core freeway-battle physics or player car tune.
- Treat drift lots as optional side stages and a place to test tuning. The main progression and identity remain freeway battles on authored highway stages.
- Start with one polished parking-lot sandbox, then add variants only if it performs well and players have a reason to revisit.

### Focused launch garage — approximately 15 distinct cars

Jonathan's direction: reduce the car selection to around 15 strong, distinct cars across JDM (Japanese domestic market), EDM (European domestic market) and USDM (United States domestic market) styles. Avoid a garage padded with near-duplicate vehicles.

- Aim for approximately 15 genuinely distinct car models in the focused launch roster, with each having a recognizable silhouette, driving character, drivetrain/engine layout and customization potential.
- Curate a balanced mix of JDM, EDM and USDM inspirations. The exact split should be chosen for variety and identity, not forced into equal numbers.
- Avoid duplicate or near-duplicate models that differ only by minor body details or tuning. Prefer fewer memorable platforms with meaningful visual and mechanical differences.
- Keep each car original and fictional: use broad era, proportion and tuning-culture references, not real badges, licensed names or direct copies.
- Make customization create variety within a model—body kits, wheels, stance, paint, aero and engine upgrades—rather than using many redundant base cars to simulate variety.
- Before reducing the existing 24-car implementation, audit the current car IDs, rival assignments, unlocks, save data and progression dependencies. Do not delete or renumber canonical IDs or break existing saves. If 15 is adopted, retire surplus entries safely or keep them as future/bonus content without exposing duplicates in the main launch garage.
- The final roster should feel curated: every car earns its place and has a clear reason to exist in the game.

### Updated experience balance

The game has three distinct driving/social spaces: authored highway stages for rival battles (the core), compact parking-lot drift stages for casual driving and skill practice (optional), and small car-meet hubs for people, builds and challenges. Keep all three bounded and stage-based; none should turn into a free-roam city.

## Era lock — pre-2000 automotive inspiration only

Jonathan's clarification: the game's vehicle design language must stay pre-2000. Do not include cars inspired by post-2000 production designs. The core reference range is the 1980s and 1990s, with selected 1960s and 1970s influences where they add character.

- Set the overall roster and styling within a pre-2000 visual world: 1960s, 1970s, 1980s and 1990s automotive design.
- Make the 1980s and 1990s the dominant eras for the street-racing roster, especially for the JDM and European tuner identity.
- Use 1960s and 1970s inspiration selectively for classic muscle, grand touring, coupe and early performance silhouettes, especially where it broadens the USDM and European mix.
- Exclude post-2000 design cues and modern-era cars from the launch roster. Do not add contemporary supercars, modern LED signatures, current-generation body proportions or post-2000 styling as references.
- Keep the cars fictional and original, combining period-appropriate proportions, details and tuning culture without directly copying real production models or using real badges/names.
- Apply the same era rule to body kits, wheels, interiors, lighting, aero, engine-bay presentation and character/car-meet styling so the game has one coherent period identity.
- The approximately 15-car target remains: curate distinct JDM, EDM and USDM-inspired models from these pre-2000 eras, with every car earning its place through a recognizable silhouette and driving character.

## Style and originality lock — FR Legends-like drift activity, original Midnight Extreme identity

Jonathan's clarification: use the compact, approachable drift-playground feel of FR Legends as a reference for the optional parking-lot drift activity, while keeping Midnight Extreme's already-approved Tokyo Xtreme Racer-inspired late-1990s anime visual direction. This is a gameplay/format reference, not a request to copy FR Legends' art, cars, interface or assets.

- The drift area should be a small, bounded practice arena with quick entry, immediate driving, repeatable layouts and optional drift challenges. Keep the focus on car control, linking slides, angle, line and smoothness; avoid turning it into a large open-world mode.
- Preserve Midnight Extreme's own visual identity: late-90s Japanese racing-anime presentation, clean ink outlines, cel shading, strong shadows, expressive lighting and the established manga-inspired UI.
- All vehicles, model names, badges, crews, characters, routes and fictional manufacturers/identities must be original to Midnight Extreme. Use alternate-universe fictional names; never name a car after a real production model or present it as an exact replica.
- Real-world vehicles and eras may inform broad design language—proportions, silhouette categories, period details and tuning culture—but each design must combine references into a distinct original vehicle. Avoid one-to-one body copying, signature detail copying, real badges, trademarked model names or misleading near-replicas.
- Keep the pre-2000 era lock: primarily 1980s and 1990s, with selective 1960s and 1970s inspiration. No post-2000 design references.
- Apply originality consistently to fictional engine families, trim names, parts, car descriptions and in-world branding. Distinct cars should have distinct identities, not merely renamed copies.
- Creative direction approved in principle by Jonathan: the current Midnight Extreme art style is the target and should be preserved as the project develops.

## Body-kit and stance system — distinct styles, mix-and-match customization

Jonathan's direction: customization must be stylish and offer clearly different visual approaches, not just one generic widebody option. Every car should support a curated set of body-kit identities that fit its fictional platform and pre-2000 design era.

- <b>Street style:</b> clean, purposeful street build; subtle lips and skirts, restrained bumpers, period-correct aero, tasteful fitment and understated details. It should look complete and desirable without needing extreme parts.
- <b>LM / race-widebody style:</b> a more aggressive competition-inspired package with substantially widened integrated fenders, functional-looking front/rear aero, venting, splitters and race-car presence. Keep the widened bodywork smoothly blended into doors and bumpers; no bolt-on overfenders.
- <b>Slam / stance style:</b> very low show-car presentation, deep-dish wheels, carefully chosen wheel fitment, pronounced camber where appropriate, clean lips and skirts, and a strong parked/show stance. This is a style choice, not the default handling setup for freeway battles.
- <b>Illest / StanceWorks-inspired influence:</b> use the broader design attitude—considered fitment, wheel choice, clean execution, premium details and a cohesive build. Treat these as inspiration for taste and craftsmanship, not as brands, licensed parts or copied builds.

### Customization rules

- Make the styles visually distinct, but allow compatible parts to be mixed so players can create their own builds rather than being locked into rigid presets.
- Offer style presets as starting points, then let players change bumpers, fenders, skirts, lips, wings, hoods, wheels, ride height and fitment individually where the platform supports them.
- Keep each kit specific to the car's silhouette and era. Not every car needs every extreme option; curate parts that genuinely suit that model.
- Preserve believable proportions and tasteful design. Widebody means integrated bodywork, while stance means deliberate fitment—not random distortion, clipping or cartoonishly oversized wheels.
- Separate visual stance from functional suspension tuning. A show-low setup may be available for meets and drift-lot presentation, but freeway battle handling must remain fair and consistent with the saved tune and existing physics.
- Use fictional part makers and part names only. Do not use real manufacturer logos or imply official partnerships.
- The target is stylish, expressive builds across street, race-widebody and stance cultures, all inside Midnight Extreme's original pre-2000 alternate-universe identity.

## Scope refinement — preserve the approved look, reduce development load

Jonathan's clarification: the first approved visual/reference image already has the exact look he wants. The project is being refined for a realistic development scope, not redesigned aesthetically. Treat that image as the visual quality and style target; do not drift away from its look while simplifying the workload.

- <b>Keep the approved art direction:</b> preserve the image's visual language, finish, proportions, mood and overall presentation. Any later art should feel like it belongs to the same game. Changes should improve accuracy and consistency, not replace the approved look.
- <b>Reduce the launch car roster:</b> target approximately 15 genuinely distinct launch cars, not 24. The smaller roster is a deliberate production decision to keep modeling, art, customization, balancing and testing manageable.
- <b>Do not produce unnecessary art:</b> create detailed model sheets and engine references for the selected launch cars only. Do not spend time producing complete art packs for cars that are not in the launch roster.
- <b>Audit before cutting implementation:</b> the existing 24-car code may contain dependencies. Claude must map car IDs, rival assignments, unlocks, tuning, saves and progression before hiding or retiring surplus cars. Preserve canonical IDs and existing saves; do not renumber or destructively delete cars.
- <b>Prioritize depth over quantity:</b> make the selected cars look excellent and give them meaningful customization styles—street, LM/race-widebody and slam/stance—rather than spreading effort across a larger, less polished roster.
- <b>Keep customization achievable:</b> use a shared, reusable parts system where possible, with car-specific parts only where they materially improve identity. Avoid building a huge bespoke body-kit catalog for every car.
- <b>Keep the core experience focused:</b> polish the freeway battles first, then the optional compact drift lot and compact car meet. Avoid expanding into extra modes, locations or systems unless they clearly strengthen the core game.
- <b>Production rule:</b> when a new idea increases development cost, first ask whether it improves the approved experience enough to justify the work. Prefer a smaller, cohesive, polished release over a larger unfinished one.

This section supersedes older production targets that call for complete art/model-sheet coverage of all 24 cars. The 24-car implementation remains subject to a safe audit; the intended launch selection is approximately 15.

## Car model and customization art direction — December 28, 2026

Jonathan's direction: begin improving the car models and the visual customization library. Use <i>CarX Street</i> as a reference for the breadth, presentation and desirability of its wheel and body-part ecosystem, but create an original Midnight Extreme identity. The existing driving, suspension, transmission, gearing, boost and other tuning systems are already implemented; the immediate weakness is visual quality, model identity and how parts look on each car.

### Research notes and evidence limits

- Current official CarX Street update notes show the customization ecosystem has expanded beyond basic rims and body kits: separate front/rear wheel customization, tire sidewalls, expanded livery editing, animated neon, carbon parts and distinctive turbofan wheels are examples worth studying. Sources: [CarX Street App Store release notes](https://apps.apple.com/us/app/carx-street/id1458863319) and [CarX Street Steam announcements](https://store.steampowered.com/oldnews/?appgroupname=CarX+Streets&appids=1114150&feed=steam_community_announcements&headlines=0).
- Community discussion indicates players value wheel variety, fitment/offset, interior detail and deep livery customization, but community comments are anecdotal, not sales data. Example: [CarX Street customization discussion](https://www.reddit.com/r/CarXStreets/comments/1ffp8bo/).
- Public sources do not provide a reliable ranked list of CarX Street's most-purchased rims, body kits or parts. Do not label any item a verified bestseller without actual sales or usage data. Treat frequently discussed styles and official update emphasis as demand signals, then validate our own choices through player feedback and in-game usage once telemetry exists.

### Midnight Extreme visual parts library

Build a curated, high-quality library that gives players the styles they repeatedly want, without creating hundreds of low-quality options. Prioritize these categories:

- <b>Wheels:</b> period-correct five- and six-spoke, mesh, multi-spoke, split-spoke, deep-dish, dish/lip variations, turbofan/aero-disc, classic racing wheels and simple steel/rally designs. Offer coherent finishes such as silver, polished, gunmetal, black, bronze and restrained period colors. Keep wheel design, diameter, width, offset and tire sidewall as distinct choices where the car supports them.
- <b>Fitment:</b> front and rear wheel width/diameter/offset where technically feasible; tire width and sidewall profile; ride height; camber; track width. Make fitment visibly change the stance and wheel position without clipping or impossible geometry. Preserve a usable street/freeway setup separately from show-low meet styling.
- <b>Body kits:</b> clean street lips and skirts; integrated LM/race widebody with smoothly swollen fenders; restrained period aero; drift bumpers and side skirts; selected stance/show pieces. Kits are car-specific and must follow the car's silhouette. No bolt-on arch look, copied signature kits or one universal kit pasted across every model.
- <b>Exterior details:</b> front/rear bumpers, lips, splitters, diffusers, canards, side skirts, fender vents, hood vents/scoops, mirrors, grilles, headlight treatments, ducktails and period GT wings. Include carbon-look options only where the material makes sense.
- <b>Lighting and identity:</b> headlight/taillight variants, restrained underglow, period neon, optional light tint where appropriate, decals and liveries. Keep readability and the late-90s anime visual identity.
- <b>Interior:</b> steering wheels, seats, shifters, gauges, roll cages, handbrakes and trim details as a later layer, prioritized for cars where the cabin is visible and the effort is worthwhile.
- <b>Engine bay:</b> model-specific engine presentation and visible upgrade changes, consistent with the already documented engine-bay requirement.

### Quality and implementation rules

- Keep the launch roster target at approximately 15 distinct cars. This newer scope supersedes older requests to produce complete art sheets for all 24 cars. First audit the current 24 car IDs, save data, rival assignments and progression; preserve canonical IDs and saves. Select the launch 15 without destructive deletion or renumbering.
- Do not start by producing a giant generic parts catalogue. First choose one representative car with a clear silhouette and build a complete visual vertical slice: base model, multi-angle sheet, wheel options, street kit, LM kit, stance kit, fitment, paint/livery and engine-bay reference.
- Then prove the parts system can be reused across a second, materially different car without compromising its silhouette. Only then scale the library to the selected launch cars.
- Reuse compatible parts and shared materials where possible, but make bumpers, fenders, hoods and other silhouette-defining pieces car-specific.
- Keep all vehicle designs, fictional manufacturers and part-maker names original. Do not copy CarX Street assets, exact real-brand wheel designs, real logos or identifiable licensed body kits. Use broad period references to create new combinations.
- Retain the strict pre-2000 design-era direction: 1980s and 1990s are dominant, with selective 1960s/1970s inspiration. No post-2000 styling cues.
- Preserve existing handling, suspension, transmission, gearing, boost, tire and save systems unless a separate code change is explicitly reviewed. Visual part selection must not silently change gameplay physics.
- Optimize model and texture detail for the small iOS install target. Prioritize silhouette, wheel fitment, lighting, materials and strong presentation over excessive polygon counts or duplicate parts.

### First production sequence

1. Audit the current roster and identify the weakest-looking car plus the most representative launch car; compare their current geometry and style options before choosing the first model.
2. Build a visual reference board of wheel families and the three core body-kit directions (street, LM/race-widebody, stance), using original designs.
3. Approve one complete car-and-parts vertical slice before generating the rest of the car sheets.
4. Integrate that one car in the existing game and test proportions, clipping, wheel fitment, materials, phone performance and save compatibility.
5. Expand only after the first car passes review.

<b>Important:</b> The goal is not to copy CarX Street's catalogue or claim we know its sales rankings. The goal is to understand what makes customization satisfying, then build a tighter, more coherent and more distinctive parts system for Midnight Extreme.

## Global campaign, regional identity and garage economy — latest approved direction

Jonathan's latest direction expands the earlier Asia-only campaign into a global street-racing climb. The player begins in a home region associated with their local time zone, builds a crew and reputation there, then travels across other regions. Tokyo is the symbolic Midnight Extreme capital and a major prestige destination, but the campaign can approach it from different directions depending on the player's starting region.

### Starting region and campaign structure

- At the beginning, use the player's local time zone to suggest a home region and starting crew. Do not treat a time zone as an exact location or silently lock players into a city. Let the player confirm a home region from the regions available to that time-zone band.
- The home region determines the opening crew, local rivals, introductory highway stage, early clothing/patch identity, and which vehicles, engine families and parts are common or affordable.
- Campaign progression is regional and story-driven. A player can move eastward or westward from their starting region; the order of regional encounters should adapt so different starting regions produce different journeys.
- Tokyo is the high-prestige street-racing capital and a major late-campaign proving ground. It is not mandatory as the starting point, and it should not erase the importance of other regions.
- Each region has its own elite crews, highway stages, meet atmosphere, signature builds and earned crew insignia. The central gameplay loop remains authored freeway battles, not open-world travel.
- Initial regional framework:
  - <b>North America:</b> Los Angeles / San Francisco as West Coast entry options, with Miami and New York as distinct later city crews. US street builds, muscle-inspired platforms, domestic V8 archetypes and regional lowrider/street styling.
  - <b>Europe:</b> London and Spain as distinct regional crews, with additional European cities considered later. European touring, grand-touring and compact performance platforms; local inline-six and V8 engine archetypes.
  - <b>Southeast Asia:</b> Bangkok as a major street-racing hub, with other cities added only when they support a distinct crew and stage. Dense urban expressway atmosphere, imported tuner platforms and cross-regional parts culture.
  - <b>East Asia:</b> Tokyo as the prestige capital, with Osaka, Yokohama, Seoul, Hong Kong and Taipei as distinct established crews/stages. JDM-inspired tuner platforms, high-revving engines, turbo builds and specialist street styles.
- This global framework supersedes the older assumption that the complete campaign is limited to six Asian regions. Existing named Asian crews and their IDs remain canonical and should be preserved during any migration. The final city list and progression graph should be implemented only after a route map is reviewed.

### Regional vehicle, engine and steering-side identity

Make regional availability meaningful through culture, rarity and acquisition—not arbitrary stat advantages. The same vehicle platform can appear in another region as an imported specification, with a different steering side, engine option, trim, wheel fitment or parts availability.

- <b>Home-market advantage:</b> cars, engine families and parts associated with the player's current region are easier to find and generally less expensive. Local specialists can provide more options and better parts availability.
- <b>Imported prestige:</b> foreign platforms and engine families are rarer, more expensive and may have longer unlock paths or fewer locally available upgrade parts. Their value is identity and build expression, not an automatic performance advantage.
- <b>Steering-side variants:</b> support left-hand-drive (LHD) and right-hand-drive (RHD) configurations where appropriate. In Japan, a left-hand-drive import can be a rare prestige specification; in the United States, a right-hand-drive import can carry the same kind of enthusiast appeal. Europe must reflect its mixed reality: most continental markets are LHD, while the UK and some other markets are RHD. Do not make a whole continent artificially uniform.
- Steering-side variants should visibly mirror the cockpit, steering wheel, dashboard layout and driver position. Keep the exterior platform recognizable. If traffic-side presentation is represented, make it consistent with the selected stage/region.
- Rare imported steering-side variants should be discoverable through regional dealers, rivals, meets or story rewards, and also be directly purchasable when offered. Do not make them dependent on random loot.
- Use fictional manufacturers, engine family names and model codes. Real-world GM, Ford, BMW and Japanese engine references are broad inspiration for engine architecture and culture only; do not put real engine codes, badges or licensed names in the game.
- Proposed fictional engine-family archetypes:
  - <b>North American home-market families:</b> compact and big-displacement pushrod V8s, high-torque V6s and period-correct naturally aspirated or supercharged configurations.
  - <b>European home-market families:</b> smooth inline-sixes, compact turbo fours, naturally aspirated multi-cylinder engines and refined V8s.
  - <b>Japanese home-market families:</b> high-revving inline-fours, turbocharged inline-sixes, compact V6s and a distinctive twin-rotor rotary family.
  - <b>Southeast Asian scene:</b> a mix of local-market compact platforms and imported Japanese, European and American engine families, with availability shaped by each crew's specialty and the fictional supply chain.
- A region's local engine families should be accessible and reasonably priced there. Foreign families should be premium/exotic and may have harder-to-source components. The same rule reverses when the player travels: a Japanese engine family should feel more special in a US or European home market than in Japan.
- Keep the performance model fair. Rarity and price do not mean a foreign engine is automatically faster. Engine swaps must respect the game's fictional platform compatibility, weight balance, drivetrain, cooling and tuning limits.
- Before implementing swaps, audit the existing drivetrain/engine-layout data and build a compatibility matrix. Preserve the current handling model and save data; Claude can tune the actual physics later.

### Player avatar, crew wardrobe and earned battle scars

The player is building a street crew, not just collecting cars. The avatar and crew wardrobe should communicate the story and the places the team has conquered.

- Let the player create a customizable adult avatar with a curated set of hairstyles, faces, tops, jackets, jerseys, pants, shoes, caps and accessories. Keep the visual style consistent with the approved late-1990s anime art direction.
- Build original street-racing crew jackets and jerseys inspired by the visual language of motorsport teamwear, street crews and patched riding apparel. Do not copy outlaw motorcycle-club insignia, real gang patches, real club colors or real organizations.
- Create patch placement zones: large back panel, left/right chest, sleeves, lower hem and cap. Allow players to combine earned patches with a limited set of colorways and garment bases.
- Patches are the player's <b>battle scars</b> and record the story: regional crews defeated, city stages conquered, major rivals beaten, championship milestones and crew achievements. They should be earned through meaningful story progress, not random drops.
- Give each region a distinct insignia language and color identity. The player can choose which earned marks to display, so the jacket/jersey becomes a personal record of their route through the world.
- Crew members can wear coordinated versions of the player's colors and selected insignia. Their outfits should evolve as the crew earns reputation.
- Keep clothing and patches cosmetic. Do not make wardrobe purchases or patch rarity affect race performance.

### Garage store, direct purchases and regional gachapon

The economy should make desirable style purchases tempting without forcing exhausting grinds or pay-to-win progression.

- Make the core garage store transparent: show the exact item, price, unlock condition and whether it is bought with earned currency or premium currency.
- Allow important body kits, wheel sets, clothing packs and customization bundles to be earned at a reasonable pace or bought directly. Never deliberately require hundreds of races for a basic style item just to pressure a purchase.
- Sell curated packages that can include a body kit, wheel design, livery, interior detail or matching avatar outfit. Preview every included item on the player's actual car/avatar before purchase.
- Keep paid items cosmetic and clearly described. No paid performance advantage, confusing currency conversions, fake discounts, energy timers or pay-to-win upgrades.
- Location-based gachapon machines can exist as an in-world Daikoku/meets collectible activity. Each region may have its own themed capsule collection: small trinkets, keychains, miniature accessories, stickers, plate frames, color accents or other non-essential cosmetics.
- Gachapon currency can be earned by playing the associated region/stage, with an optional premium-currency purchase path if desired. Clearly separate capsule currency from core garage currency.
- If random capsule rewards are ever used, show the odds, avoid duplicate frustration where practical, and keep the items cosmetic. Never put essential cars, core body kits, essential progression or competitive performance behind random pulls.
- Regional exclusives should feel like souvenirs and cultural discoveries, not artificial gameplay barriers. Provide a clear way to revisit or obtain missed collections.

### Character and car model production — updated order

The immediate production priority is the visual identity: make the existing playable concept look like a complete, desirable game. The existing handling and tuning systems are already playable and can continue to be tuned separately with Claude.

1. <b>Character identity first:</b> preserve the existing named cast and the approved art direction. Start with the title character Orchid portrait, then approve the portrait style before producing the remaining cast. Develop a separate player-avatar creation sheet and three original male character concepts, retaining the established maximum of three men in the main cast.
2. <b>Wardrobe and patch system:</b> create a compact visual board for crew jackets, jerseys, caps, patch shapes, regional insignia and garment placement. Design earned patches as story milestones, not random loot.
3. <b>Car roster audit:</b> Claude maps all existing 24 car IDs, rival assignments, unlocks, saves and tuning dependencies. Select the approximately 15 launch platforms without renumbering or destructively deleting existing entries. The surplus can remain safely hidden or reserved as future content.
4. <b>Regional platform matrix:</b> classify the selected launch cars by fictional home market, era, body type, drivetrain, engine layout, steering side and signature engine family. Make the roster globally varied without duplicating silhouettes.
5. <b>First car vertical slice:</b> create one complete multi-view car design sheet, then its wheel families, street/LM/stance kits, fitment options, paint/livery, interior details and engine-bay reference. Choose the first model after the current roster audit; do not guess which is weakest.
6. <b>Second-car validation:</b> apply the reusable parts/material approach to a different silhouette and confirm that parts remain car-specific where they need to be.
7. <b>Integration and phone test:</b> Claude integrates the approved art into the code-generated 3D car, then checks proportions, wheel alignment, part clipping, LHD/RHD cockpit mirroring, materials, frame rate and save compatibility.
8. <b>Scale only after approval:</b> expand the model and character art to the selected launch roster and regional campaign. Keep the current driving physics, tuning and save key intact unless a separate change is reviewed.

<b>Production boundary:</b> ChatGPT creates and refines the visual direction, model references, character/wardrobe concepts and compatible code changes. Claude currently handles integration into the playable browser game and device testing. Do not claim a model or character is implemented in-game until that integration has actually been tested.

## Poster-child platform — global S13-inspired starter coupe and Orchid's car

Jonathan's decision: the S13 / 180SX fastback archetype is the visual and cultural poster child for Midnight Extreme. It should be the car that makes the game recognizable, because the S13 family has a strong international tuning identity and appeared in different market specifications. Orchid, the title character, is associated with this platform. The starter car should begin as a naturally aspirated, torque-oriented 2.4-liter four-cylinder in the North American-inspired specification, then be developed before the player moves into engine swaps.

### Important real-world reference correction

The real S13 family did not use the KA24 in every non-Japanese market:

- North American 240SX models used the KA24E initially and the KA24DE later.
- Japanese 180SX models began with the CA18DET and later moved to SR20DE / SR20DET variants.
- European S13 200SX models commonly used the CA18DET; they should not be grouped with the North American KA24 specification.
- Australia and other export markets had their own 200SX / S13 specifications, so verify a specific market/year before assigning a real engine reference.

Useful references: Nissan service-manual market/engine tables [1989 240SX service manual](https://www.jdmfsm.info/Auto/Japan/Nissan/Silvia/S13%20240SX%20180SX%20200SX%20Silvia%20%281988-1994%29/1989%20240SX%20S13%20Service%20Manual%20%28SM9E-0S13G0%29/1989%20240SX%20Service%20Manual.pdf#page=16), [1992 240SX service manual](https://www.jdmfsm.info/Auto/Japan/Nissan/Silvia/S13%20240SX%20180SX%20200SX%20Silvia%20%281988-1994%29/1992%20240SX%20S13%20Service%20Manual%20%5Balt%20copy%5D/1992_240sx.pdf#page=16), and S13 regional engine overview [180sx Club S13 guide](https://www.180sx.club/240sx-engine/). These are research references only, not permission to use Nissan names, badges or exact designs in the shipped game.

### In-game original identity and regional variants

- Keep the shipped vehicle fictional and original under the existing Midnight Extreme naming system. The S13 / 180SX / 240SX is a broad design and platform-history reference, not the in-game model name or a one-to-one replica.
- Create one shared poster-child platform with a recognizable fastback silhouette, then distinct market trims: North American-inspired LHD 2.4-liter specification; Japanese-inspired RHD turbo specification; European-inspired export specification; and an Australia/export specification only after its historical reference is verified.
- Regional differences can include steering side, engine family, bumper/lighting details, trim, gauges, interior, wheel fitment and locally available parts. Keep the same underlying platform recognizable across regions.
- Orchid's car is the title-character hero build based on the Japanese-inspired fastback trim. The player's starter car is the North American-inspired LHD 2.4-liter naturally aspirated trim. This creates an intentional visual/story contrast while establishing one iconic platform across the game.
- The poster-child platform should be represented in meets and rival builds across multiple regions. Its local trim changes tell the player where the car came from; imported variants become desirable collector builds.

### Starter engine progression — build before swapping

- Start with the North American-inspired 2.4-liter naturally aspirated four-cylinder archetype, inspired by the KA24E/KA24DE story. It should feel usable and torque-rich, not immediately overpowered.
- Let the player build that original engine first: service/rebuild, internals, intake, exhaust, fuel delivery, cooling, ECU/tuning, then a turbo conversion with supporting hardware. Show the transformation visually in the engine bay as parts are installed.
- Keep naturally aspirated and turbo paths viable. A turbo should require the supporting systems and sensible tuning; do not make a turbo kit a free instant horsepower button.
- Unlock engine swaps later through story progression, specialist shops, regional contacts and earned reputation. Japanese-inspired SR20-type and CA18-type turbo four-cylinder families can be rare imports in the player's US home region; the original 2.4-liter remains locally accessible and has its own upgrade path.
- Engine swap choices should have distinct power delivery, response, weight, sound and tuning potential. Price and rarity communicate regional culture, not automatic superiority.
- Do not permit every engine in every car by default. Claude should first build a compatibility matrix using the existing engine layout, drivetrain and physics model, then expose only swaps that can be supported without breaking handling or saves.
- Existing transmission, suspension, gearing, boost and other tuning systems remain in place. The first art task is to create a detailed engine-bay visual reference for the starter 2.4-liter, with stock, rebuilt and turbo-upgraded visual states.

### First model-sheet production target

1. Poster-child fastback platform: exact side, front, rear, front three-quarter, rear three-quarter and top views.
2. Regional trim comparison: LHD North American-inspired starter; RHD Japanese-inspired hero trim; European and Australian/export trims only where their reference details are verified.
3. Wheel/stance board: street, LM/race-widebody and stance setups, with front/rear fitment shown clearly.
4. Body-kit board: car-specific bumpers, integrated fenders, skirts, hood, lights, rear aero and optional period details.
5. Engine-bay board: stock naturally aspirated 2.4-liter, rebuilt version and turbo-converted version, with clear component callouts.
6. Orchid hero build and player starter build: same platform family, visibly different regional identity and build personality.

<b>Scope note:</b> This poster-child platform becomes the first car-art vertical slice and a reusable benchmark for regional trim design. It does not change the approximately 15-car launch target or authorize copying a real S13 body, Nissan badge, licensed name or exact aftermarket kit.

## SIL80 in-game garage layout — first visual direction

Jonathan approved the SIL80's exterior identity and asked to move directly into the in-game layout. The first garage UI concept has been generated as a visual direction reference.

### Layout direction

- Keep the selected car large and central in the main garage showcase, with a dramatic but readable night-garage environment.
- Provide clear camera views for front, rear, side and top, with rotate, zoom and photo-mode controls.
- Separate the main player activities into clear sections: Garage, Customize, Tune, Crew, World and Store.
- Customization categories: body kit, exterior, wheels, suspension, interior, livery/decal, paint and details. Show selectable part thumbnails and a live preview on the selected car.
- Keep wheel selection, paint colors and livery/decal choices visually browsable, with the currently equipped choice clearly marked.
- Engine tuning should lead to the dedicated per-car engine-bay presentation already specified above, with upgrade stages and performance information beside the engine.
- Store packages should preview their actual contents and show transparent prices and unlock conditions. Regional cosmetics and Daikoku gachapon remain optional; essential cars, body kits and performance progression must not be locked behind random pulls.
- Show the selected car's fictional platform, drivetrain, engine, power and useful handling/performance summary without crowding the vehicle showcase.
- Make the layout responsive for phone screens: readable labels, touch-sized controls, compact panels and no dependence on tiny console-style text.

### SIL80-specific first pass

- The starter configuration shown in the concept is the North American-inspired LHD naturally aspirated 2.4-liter build.
- Orchid's Japanese-inspired RHD turbo build is a separate regional/character configuration, not the player's default starter.
- The main customization preview must preserve the locked body identity: USDM S13 fixed-headlight Silvia-style front end, 180SX fastback roof/hatch/rear and 180SX taillights.
- The generated UI image is a concept reference only. Labels, prices, horsepower figures, engine codes, wheel brands and exact part options visible in the mockup are placeholders unless separately approved and supported by the game's data. Use fictional in-game names and parts.
- Preserve existing car IDs, tuning values, progression, save key, physics and phone-browser compatibility. Claude should integrate and test the UI in the existing game rather than replace the working garage systems wholesale.

### Next implementation step

Build the SIL80 garage screen as the first UI vertical slice: main car showcase and camera controls, then live body-kit/wheel/paint previews, then connect the Engine tab to the existing engine-bay tuning presentation. Test on a phone before expanding the same layout to the rest of the roster.

<b>Log — 28 December 2026:</b> Generated the full-angle SIL80 reference board and first in-game garage/customization UI concept. Jonathan approved the visual direction and requested that ongoing decisions and deliverables continue to be recorded on this page.

## SIL80 in-game presentation — cockpit, camera system and front/rear body integration

Jonathan approved the overall SIL80 appearance and asked to move into the in-game layout. This section turns the existing garage concept into a clear presentation and implementation brief for Claude.

### Exterior camera set

- Main garage hero camera: front three-quarter view, low enough to show stance and wheel fitment while keeping the full car readable.
- Dedicated selectable views: exact front, exact rear, exact side profile and top-down view.
- Additional orbit positions: front-left/front-right three-quarter and rear-left/rear-right three-quarter. The car should rotate smoothly around a stable center point without clipping through the floor or camera.
- Zoom should cover full-car framing through close inspection of the front lamps, bumper/intake, wheel/fender fitment, door/side skirt, hatch glass, taillights, rear bumper and exhaust.
- Photo mode can hide interface panels and retain orbit/zoom controls. The garage should return to the same selected car and equipped parts when the player exits inspection.

### Cockpit presentation

- Add a dedicated interior camera that places the player at the driver's eye position, plus a passenger-side/dashboard inspection angle.
- Show the steering wheel, instrument cluster, dashboard, center console, shifter, seats, door cards, mirrors and windshield sightlines as a coherent period-inspired cockpit.
- The North American-inspired starter is left-hand drive. Orchid's Japanese-inspired hero trim is right-hand drive; mirror the steering wheel, driver seat, dashboard controls and instrument layout correctly rather than merely flipping the steering wheel graphic.
- Keep gauges and controls legible at phone size. The cockpit should feel like a real compact 1990s fastback, not an oversized modern cabin or a generic shared interior.
- Interior customization can later expose steering wheel, seats, gauges, shift knob, trim, upholstery and optional roll-cage details, but the first pass should establish one accurate base cockpit for each steering-side variant.

### Locked Sil80 body identity and transition zones

- Front identity: USDM S13 Silvia-style fixed-headlight front end, including the hood, headlamp treatment, front fenders and bumper/nose proportions. Do not use the 180SX pop-up-headlight front.
- Rear identity: 180SX fastback roofline, rear quarter-window shape, hatch glass, hatch and 180SX-style taillights, rear bumper and rear proportions.
- The two identities must read as one professionally converted car. Blend the front fenders into the doors and side body line; keep the beltline, hood-to-fender shut lines, rocker/side skirt and rear quarter transitions continuous.
- The fastback roof should flow naturally into the hatch glass and rear deck. Do not create a notchback trunk, separate coupe roof or mismatched rear window.
- Keep wheelbase, cabin position, track width and overall stance consistent across every camera angle. Front and rear wheel centers must align between the side, front/rear and three-quarter views.
- Avoid bolt-on overfender appearance: widened fenders should be integrated into the bodywork and blend into doors and bumpers, consistent with the game's established widebody direction.

### First in-game screen hierarchy

1. Main garage screen: full-car showcase, model name, selected regional specification and concise vehicle stats.
2. Camera selector: front, rear, side, top, orbit and interior views.
3. Customize: body kit, exterior, wheels, suspension, interior, livery/decal, paint and detail options with live preview.
4. Tune: performance categories and the dedicated per-car engine-bay view, preserving existing tuning data and physics.
5. Store: direct-purchase packages with accurate contents, price and unlock condition; random capsule items remain cosmetic and optional.

### Integration and validation checklist

- Match the same geometry in every camera view; no view should imply a different roofline, wheelbase, bumper or fender shape.
- Validate cockpit LHD/RHD mirroring, seat and steering positions, gauge readability and camera clipping.
- Check the Silvia-style front and 180SX-style rear are unmistakable from front and rear views respectively, while the side profile reads as one coherent fastback.
- Check wheel fitment, tire clearance, body clipping, ground contact, reflections and phone performance.
- Keep all current car IDs, rival IDs, tuning values, save data, physics and browser compatibility intact. This is a presentation/UI pass, not permission to replace the underlying vehicle or progression systems.

<b>Production note:</b> The generated garage UI and model sheets are visual references. The cockpit and camera system still need to be built and tested in the live game by Claude; do not mark them implemented until verified on a phone.

## SIL80 bumper and body-kit scope — launch version

Jonathan narrowed the first SIL80 customization release to four bumper configurations total, each with a coordinated front and rear treatment. Keep the initial parts catalogue deliberately compact; larger body-kit expansions can arrive in a later major update.

1. <b>OEM:</b> original-style front and rear bumpers. This is the clean factory baseline.
2. <b>Type A — lip kit:</b> retain the OEM bumper shells and attach a front lip and matching rear lower lip/diffuser-style add-on. This is an accessory layer, not a replacement bumper or full body kit. Keep the stock body lines.
3. <b>Type B — full body kit:</b> replace the front and rear bumper designs and add matching side skirts. This is a complete conventional bumper-and-skirt package, with a stronger visual change than Type A but without the full widebody conversion.
4. <b>Type C — widebody kit:</b> the most aggressive of the initial three variants. Use dedicated front and rear bumper designs, matching side skirts and smoothly integrated widened fenders. The fenders should swell from the body and blend into the doors and bumpers; no bolt-on overfender appearance.

### Scope and compatibility rules

- Each option is a coordinated front-and-rear set; do not count front and rear pieces as separate kit tiers.
- Keep Type A visibly subtle and compatible with the OEM bumper structure. Type B is a true bumper replacement plus skirts. Type C is the integrated widebody package.
- Do not add extra bumper families, multiple splitter layers, extra canards, vents or unrelated aero options in this first pass unless Jonathan approves them.
- Keep the original SIL80 identity intact across all options: USDM S13 Silvia-style fixed-headlight front, 180SX fastback roof/hatch/rear and 180SX-style taillights.
- Show all four configurations in a clean comparison sheet from front, rear and side/front-three-quarter views, with consistent camera, ride height and wheel setup so the differences are easy to judge.
- Preserve realistic bumper-to-fender transitions, wheel clearance and body proportions. The widebody should look like designed bodywork, not oversized bolt-on arches.
- This compact set is the launch scope. Additional body kits and aero can be considered for a later major content update.

## SIL80 optional front-clip conversion — 180SX pop-up front

Jonathan proposed an optional conversion from the signature Silvia-style fixed-headlight front back to an 180SX-style pop-up-headlight front. Treat this as a separate front-clip conversion system, not as a fifth bumper tier.

- <b>Default poster-child configuration:</b> USDM S13 Silvia-style fixed-headlight front clip, paired with the 180SX fastback roof/hatch/rear and 180SX-style taillights. This remains the signature SIL80 look.
- <b>Optional 180SX conversion:</b> replace the front clip with a coordinated pop-up-headlight 180SX-style assembly. The conversion should include the hood, front fenders, headlight housings/mechanisms, nose and compatible front bumper so the whole front reads as one coherent design.
- Keep the four bumper tiers unchanged: OEM, Type A lip kit, Type B full body kit and Type C widebody kit. Where practical, provide compatible bumper designs for both front-clip configurations without multiplying the launch catalogue unnecessarily.
- The conversion should preserve the same underlying platform, wheelbase, cockpit and rear fastback identity. It changes the front-end character, not the car into a separate vehicle.
- Check headlight deployment/closed states, hood and fender shut lines, bumper fitment, front wheel clearance and camera views. Do not simply swap lamp textures on the Silvia nose; the pop-up front needs its own correct hood, fenders and nose geometry.
- Keep this as a player customization choice. The fixed-headlight Silvia front remains the primary visual identity used in the first poster-child presentation; the 180SX pop-up conversion adds a meaningful alternate build path.

## SIL80 front-clip conversion — easy garage customization

Jonathan's decision: make the optional 180SX pop-up-headlight front conversion easy to use. It should be a simple, reversible in-garage customization choice for players who prefer that look, not a costly or time-consuming rebuild.

- Add a clear front-clip selector in Customize, with two options: Silvia fixed-headlight front and 180SX pop-up-headlight front.
- Preview the selected front live on the car. Applying or switching the conversion should be quick and straightforward, with no extra progression gate or rebuild chore.
- Treat each option as a complete compatible front assembly (hood, fenders, nose, lamps/mechanisms and matching bumper fitment), not a headlight-only swap.
- Keep the four bumper tiers available as a separate customization choice. Use compatible parts for each front clip where practical, without expanding the initial catalogue unnecessarily.
- Preserve the player's other equipped choices, paint, wheels, tuning, save data and car identity when switching. The rear fastback and 180SX taillights remain unchanged.
- The Silvia fixed-headlight front remains the default signature presentation; the 180SX pop-up front is an equally valid optional style choice.

## Demo production plan — flesh out the game before expanding scope

Jonathan's direction: prioritize making the existing game feel like a complete, cohesive experience for the demo. Build out the scenes, presentation and transitions around the working racing core first. Save the larger expansion work (full global campaign, expanded roster, deeper social systems and additional content) for the next phase. The demo should feel intentional and polished, not like a collection of disconnected screens.

### Demo experience — player journey

1. <b>Title / opening scene:</b> establish Midnight Extreme's late-night street-racing identity, introduce Orchid as the visual hook, and give the player a clear Start / Continue path. Keep logo space and text readable on a phone.
2. <b>Home / crew introduction:</b> establish the player's starting region and first crew/rival context. Do not assume the player's exact city from device location; use a region choice or confirmed setting.
3. <b>Garage:</b> make the player's car the hero. Support camera inspection, the approved SIL80 front-clip switch, four coordinated bumper tiers, wheels, stance, paint and a concise build summary. Every control shown in the demo must work or be clearly marked as coming later.
4. <b>Highway stage:</b> deliver the main playable experience: enter a distinct night expressway scene, encounter traffic and a rival, flash headlights to initiate the duel, then use positioning, slipstream, overtaking and pressure to drain the rival's spirit bar. Make the start, battle state, win/loss and return flow clear.
5. <b>Results / progression:</b> show the outcome, reward, reputation or crew progress, and one meaningful next step. Preserve existing progression and save behavior.
6. <b>Daikoku-style car meet:</b> present a compact social scene with a curated set of cars and characters. Let the player inspect a build, talk to at least one character and discover a race lead. Keep it bounded; do not turn it into an open world.
7. <b>Optional drift-lot scene:</b> include only if the core demo is already stable. One compact lot and a repeatable practice activity are enough; do not let this delay the highway battle or scene polish.

### Scene art and presentation checklist

- Title screen / opening hero scene.
- Main menu background and consistent menu treatment.
- Garage environment with a clear central car showcase.
- Home-region highway stage with recognizable landmarks, traffic silhouettes, lighting and weather mood.
- Rival encounter / battle presentation, including a readable challenge start and spirit-bar feedback.
- Results / reward screen.
- Compact car-meet parking-lot scene with a distinct atmosphere from the highway.
- Optional drift-lot scene after core validation.
- Consistent transitions, loading states, typography, color language, sound cues and mobile-safe layouts across every scene.

### Demo quality gates

- A new player can understand where to go and what to do without explanation.
- The complete loop works: title → start/continue → garage → highway challenge → result/progression → return to garage or meet.
- No dead buttons, placeholder labels presented as finished features, broken transitions or overlapping UI.
- Touch controls and text remain readable on the target phone/browser; test portrait and landscape behavior as intended by the current game layout.
- No console errors; no broken old saves; preserve save key <code>bayline1</code>, car IDs, rival IDs, crew progression, tuning and physics.
- Keep the build lightweight and frame rate stable. Prioritize scene reuse, optimized geometry/materials and restrained effects over adding large environments.
- Use the approved late-90s anime visual direction consistently; do not redesign the art style while polishing individual scenes.
- Maintain a clear distinction between finished demo features and future-phase concepts. Do not show nonfunctional systems as available.

### Work order

1. Audit the current playable flow and list which scenes/screens already exist, which are rough, and which are missing. Do not rebuild working systems blindly.
2. Lock the demo journey and home-region stage so all scene work supports one coherent playable slice.
3. Polish the title/menu and garage presentation, including the approved SIL80 customization choices.
4. Polish one complete highway stage and rival battle from entry through results.
5. Finish the compact meet scene and one useful interaction.
6. Add optional drift-lot content only if the first five stages pass the quality gates.
7. Run a full phone-browser test from a fresh start and an existing save; fix visual, touch, performance and progression issues before adding larger campaign content.

<b>Scope boundary:</b> This is the demo-first production phase, not a reduction of the long-term vision. The global campaign, broader regional scenes, expanded cars/characters, deeper walkable meet and additional customization remain planned follow-on work after the demo loop is cohesive and reliable.

## Demo scene audit — current code baseline

Audit based on the current Notion source pages for <code>index.html</code>, <code>engine.js</code> and both parts of <code>game.js</code>. This is a source-code inventory, not a fresh live-device test.

### Existing scenes and screens

- <b>Title screen — exists:</b> Midnight Extreme cover, short game pitch, Start Driving, Garage, Car Meet and Full Screen controls. The current title character art is still generated inline/procedurally in the page, not the finished Orchid hero illustration.
- <b>Highway driving — exists and is the core playable scene:</b> 3D freeway loop, traffic, weather/time changes, steering/throttle/brake/flash/NOS, camera and pause. Rival encounters can start during driving; the spirit battle bars and gap are displayed in the driving HUD.
- <b>Garage — exists:</b> 3D car showcase and functional Cars, Parts, Setup, Style, Crew, Rivals and Options tabs. It has Hit the Freeway and Car Meet entry points. This is a working foundation, but it is not yet the fully polished magazine-style customization experience in the new art direction.
- <b>Pause menu — exists:</b> Resume, Car Meet, return to Garage and Full Screen.
- <b>Car meet — exists in an early form:</b> a rendered 3D parking-lot environment under loop ramps, with a small set of cars displayed. The character/dialogue layer is staged like a visual novel, with one featured character, dialogue and Challenge/Invite/navigation controls. It is not yet the planned walkable social hub.
- <b>Battle outcome/progression — exists as an overlay, not a dedicated results scene:</b> wins/losses award credits, update records and rival progression, and can unlock parts, crew invitations and region progression. Feedback currently appears through short messages/dialogue while the player remains in the driving flow.

### Missing or not yet established as dedicated demo scenes

- No distinct home-region selection or crew-introduction scene is present in the current HTML screen structure.
- No dedicated highway-stage selection/briefing scene is present; the current flow enters the freeway directly.
- No standalone results/reward screen is present; outcome feedback is in-world HUD/dialogue.
- No dedicated drift-lot scene or drift activity is present in the inspected scene renderer.
- No finished Orchid title illustration, polished scene-to-scene transitions or complete cinematic opening sequence is established by the inspected source.

### Recommended demo polish — improve, do not rebuild

1. Keep the existing title, highway, garage, pause and meet systems. Improve their art, hierarchy, transitions and mobile readability rather than replacing the working flow.
2. Add a compact first-time home-region/crew introduction only if needed to make the demo understandable; keep Continue and returning-player flow fast.
3. Add a focused results panel after a battle, using the existing rewards/progression data. Preserve the current battle math, credits, save key and rival progression.
4. Give the highway entry a short stage briefing or rival-introduction beat without forcing a lengthy stage-selection system into the demo.
5. Upgrade the meet presentation after the title/garage/highway/results loop is polished. The current 3D lot is a useful foundation; walkable movement is a later expansion, not a demo blocker.
6. Defer drift-lot implementation until the main demo loop is stable.

<b>Audit limitation:</b> The inventory reflects the source code stored in Notion as of 28 December 2026. Claude should confirm that these pages match the latest live artifact and run a fresh phone-browser test before any feature is marked demo-ready.

## Car meet environment — open-air rooftop over a multi-level parking garage

Jonathan's direction: the car meet should take place outdoors on the open top level of a real multi-storey parking structure, not inside a closed garage and not on a flat standalone parking lot.

- Main gathering area is the exposed rooftop deck: open sky, fresh air, night skyline and distant city lights. No roof overhead across the main meet space.
- The structure beneath it is a believable multi-level concrete parking garage, with visible stacked decks, perimeter walls/rails, support columns, ramps and parking bays.
- Make the vertical structure part of the scene composition: the player can read the levels below/around the rooftop, see the ramp connections and understand that this is a real parking building.
- Use practical rooftop details: painted parking lines, concrete texture, safety barriers, stair/elevator core, ramp markings, light poles and restrained signage. Keep the central car-display area clear and uncluttered.
- Atmosphere: late-night urban meet, open-air wind/space, city glow, pools of overhead deck lighting and car headlights/taillights reflecting on concrete. Preserve the approved late-90s anime racing art direction.
- For the demo, keep the rooftop as the playable/staged meet area and use the lower levels as visible environmental depth or background. Do not build a fully explorable multi-floor garage yet.
- Preserve the existing Daikoku-style meet identity and compact scope. A future update can add access to lower decks, ramp driving or additional meet zones if the demo justifies it.

## Home base — apartment building beside the Daikoku-style meet

Jonathan's direction: establish the player's home base in an apartment building immediately beside the Daikoku-inspired multi-level rooftop parking-garage meet. The apartment building and parking structure should read as neighboring parts of one recognizable home-base location.

- The apartment building is the player's home base; the adjacent multi-storey parking garage is the car meet and vehicle gathering space.
- Establish a clear physical relationship between the two: visible apartment entrance/lobby and residential façade near the garage entrance, with a short walk between them. The rooftop meet remains open-air.
- Give the apartment building a lived-in urban-night presence: lit windows, balconies, practical entrance lighting and a recognizable entrance. Keep it grounded and period-neutral enough to fit the game's late-1990s-inspired visual world.
- For the demo, the apartment building can be an exterior landmark and home-base menu/entry point; do not require a fully explorable apartment interior. The rooftop garage remains the playable social space.
- Make the location feel like the player's neighborhood and natural gathering point, not a generic menu hub. Future updates may add an apartment interior, garage access and more resident interactions.
- Keep the Daikoku name as a design reference only; shipped locations and branding should remain original and fictional.

## Regional crew bases — warehouse hangouts and optional relocation

Updated direction: the player's regional home base is a crew warehouse / hangout spot, not an apartment. Each campaign stage or region has a distinct crew base that acts as a social anchor and local point of return.

- Every region has a recognizable crew warehouse or hangout base, with its own architecture, atmosphere, local identity and crew presence.
- The player can choose whether to relocate to a new regional base as the campaign progresses. Visiting or racing in a region does not automatically move the player's home base.
- Relocation is a player choice, not a mandatory progression gate. Keep access to prior regional bases and crews where practical; moving should not erase relationships, unlocks or earned identity.
- The warehouse should feel functional and lived-in: space for crew gatherings, parked cars, build inspection, conversations, planning battles and displaying regional memorabilia.
- The adjacent multi-level open-air rooftop parking garage remains the car-meet space where appropriate; the warehouse is the crew's home base/hangout, not the apartment building.
- For the first demo, build one polished warehouse base and represent other regional bases through distinct locations/data or staged entrances until their full environments are needed. Avoid turning every stage into a large explorable hub.

## Crew warehouse base — functional hideout layout

The regional crew warehouse is the player's functional hideout and home base, not just a social room or exterior landmark. Integrate the key personal and vehicle systems into one coherent, lived-in space:

- <b>Mechanic workshop:</b> the main car-service area for inspecting, repairing, customizing and tuning vehicles; include a lift or service bay, tools, parts storage and engine/build work areas. The garage UI can open from this physical space.
- <b>Personal closet / wardrobe:</b> a dedicated changing area where the player customizes outfits, hairstyles and accessories, equips crew clothing and displays earned patches.
- <b>Crew hangout:</b> shared seating and gathering area for conversations, crew interactions, planning battles and meeting members.
- <b>Vehicle display / storage:</b> space to park the player's active car and showcase selected builds, with additional storage represented as needed without requiring a huge explorable garage.
- <b>Hideout identity:</b> make it feel like a believable crew-owned warehouse—industrial, practical, personalized with earned memorabilia and regional character—while keeping all organizations and insignia fictional and original.
- <b>Compact first implementation:</b> one polished, navigable warehouse with clear interaction points for workshop, wardrobe, crew and vehicle. Other regions can have distinct warehouse layouts and visual identities as the campaign expands. Avoid making it a sprawling open-world interior.

The warehouse is both a practical menu hub and a place the player can inhabit; preserve quick access to the core game modes so the hideout does not add friction.

## Crew recruitment and warehouse growth

The warehouse begins as a modest, mostly empty hideout with the player and one close day-one friend. It gradually becomes lively as the player recruits racers into the crew.

- <b>Recruitment loop:</b> encounter and race against potential crew members; after the race, the player chooses whether to invite/recruit them. A win can earn respect or unlock the invitation, but recruitment remains a player choice rather than automatic.
- <b>Crew growth changes the hideout:</b> recruited members appear in the warehouse over time, creating a visible sense of progression. They can gather, work on cars, socialize, hang out in groups and contribute regional personality.
- <b>Roster choice:</b> allow players to build the crew they want, including an all-women crew or a mixed-gender crew. Do not require male recruits or lock useful progression behind a particular gender composition.
- <b>Cast direction:</b> the main recruitable roster should feature a clear majority of women, with a smaller number of distinct male characters. Keep the previously established limit of no more than three male designs in the main playable/rival cast unless the user revises it.
- <b>Recruitment identity:</b> each potential member has their own car, driving style, personality, region and reason to join. Invitations should feel earned through racing and interaction, not generic menu purchases.
- <b>Player agency and balance:</b> crew composition is a role-play choice; no gender-based stat advantages or disadvantages. Preserve essential story/rival encounters regardless of who the player recruits.
- <b>Visual progression:</b> start with sparse space, then add people, personal cars, tools, furniture, wall items and earned crew memorabilia as the roster and reputation grow. Keep the first demo focused on the day-one friend and a small number of recruitable characters, with the system ready to expand.

## Warehouse scale and atmosphere — compact crew clubhouse

Scale reference: the crew clubhouse should evoke the grounded, lived-in clubhouse atmosphere of Grand Theft Auto IV: The Lost and Damned, while remaining an original Midnight Extreme location. It should be a modest, functional warehouse—not a huge compound or sprawling explorable base.

- Keep the footprint compact and easy to navigate. The warehouse is a place to return to between races, not a separate open-world game.
- Core spaces: a practical mechanic bay for working on cars; a small vehicle parking/display area; a comfortable chill-out corner with couches/seating, table and crew hangout activity; and a compact wardrobe/locker corner.
- Let recruited crew members naturally occupy the space—sitting, chatting, leaning on cars, checking builds or helping around the workshop. The base should feel social without being crowded.
- Use industrial warehouse character: concrete floor, exposed structure, work lights, shelves, tools, practical storage and personal crew details. Keep the mood authentic and understated rather than luxury or oversized.
- Growth should add people, cars and personal touches, not endlessly expand the building footprint. Preserve the initial sparse-to-lived-in progression.
- The GTA IV expansion is an atmosphere/scale reference only. Do not copy its clubhouse layout, branding, characters, assets or distinctive visual design.

## Production priority — highway visual skin, then community district

Jonathan's updated direction: the highway tracks are already built and functional. The next highway task is a visual/environment art pass ("skinning") to make the existing tracks feel more believable and complete, not a rebuild of the driving system.

### Phase 1 — skin the existing highway tracks

- Preserve the working track layouts, driving physics, traffic, rival encounters, controls, weather/grip behavior, progression and save data.
- Improve the visual identity of the full route: road surface and lane markings, barriers, shoulders, signs, lighting, tunnels/overpasses, skyline, surrounding buildings, industrial details and distant landmarks.
- Make the environment communicate the fictional region through recognizable cultural cues without copying a real city's map, trademarks or exact landmarks.
- Add visual variation along the route so the full track feels like a connected place rather than a repeated road section.
- Polish time-of-day and weather presentation, including headlights, reflections and restrained atmospheric effects, while protecting mobile performance.
- Validate the skinned track on the target phone/browser. Treat visual polish and functional testing as separate checks; do not mark the track complete until both pass.

### Phase 2 — flesh out the community district

After the highway art pass is in a good state, develop the social/lifestyle layer around the regional meet.

Initial district concept:

- Open-air rooftop car meet on a believable multi-level parking structure.
- Compact strip-mall row with interactive clothing/accessory shopping and a Gachapon shop.
- Elevated miniature drift-kart arena: arcade-focused handling, miniature counterparts of the main garage cars, and its own drift-oriented physics.
- Nearby compact crew warehouse/clubhouse with workshop, wardrobe, vehicle bay and hangout area.
- Adult NPCs and players/visitors from different fictional regions, with short interactions, car inspections, race challenges and optional recruitment.
- Regional collectibles and exclusive items that give visitors a reason to explore and return.

### Regional community economy — concept to prototype

- Treat each fictional region as a community with its own identity, venues, shops, events and unlock track.
- Eligible purchases and community activities may contribute to a shared regional development pool. Define transparent contribution rules before implementation.
- Contributions should not be limited to spending: races, events, meet participation and community achievements should also count.
- Regional milestones can unlock shared venues, events, shop inventory, collectibles and environmental upgrades.
- Benefits should be available to residents and visitors; avoid pay-to-win advantages and do not let spending alone determine regional power.
- For the demo, show one clear regional progress display and one achievable community unlock. Defer a persistent cross-region online economy until the core single-player/demo experience is proven.

### Recommended work order

1. Confirm the latest playable highway build and preserve its working behavior.
2. Complete and test the highway visual skin pass.
3. Block out the compact community district and its walking/navigation flow.
4. Make one shop interaction and Gachapon loop functional.
5. Add the mini drift arena as a separate playable activity if performance and schedule allow.
6. Prototype the regional community progress display and first shared unlock.
7. Test the complete journey on a phone: highway → meet → district activity → warehouse/return.

Scope note: the highway visual pass is the immediate priority. The community district follows it; the larger online/social economy remains a later expansion rather than a prerequisite for the first polished demo.

## Demo art and first-five car direction — 28 December 2026

### Creative identity

- Core principle: <b>Stay original. Keep evolving.</b> Preserve the identity and spirit of Midnight Extreme while expanding the world through new crews, regions, cars, stories and community. The goal is one continuing game, not a sequel cycle or trend-driven reset.
- Supporting line: <b>90s heart, future roads.</b> Keep the late-90s street-racing influence timeless rather than copying a current trend.
- Dialogue is selective: important story moments can use voiced lines; race encounters can feature short driver banter or trash talk. Everyday community interactions should be brief, natural one-liners (for example, compliments about a car or outfit, or asking which crew someone represents). Use expressive anime facial reactions, body language and subtitles to carry most of the emotion and humor. Avoid long speeches and constant chatter.

### Character and title-art sequence

- Begin with Orchid, the Bangkok crew leader, as the first portrait/style approval. Her established design remains very long lavender hair, magenta eyes, tan skin, black choker with gold stud, black halter top and violet arm sleeves. She is the planned title-screen character.
- Create one character portrait first and get Jonathan's approval on the anime rendering style before producing the remaining portraits. Keep the existing cast identities and the maximum of three male designs in the main playable/rival cast.
- After the portrait style is approved, create the title-screen/cover composition: Orchid with a car behind her on the expressway at sunset, landscape 16:9, with clear space on the left for the game logo. Then continue the remaining character designs and the other menu art.

### First five freeway demo cars

- The first five full-size cars are the initial set of cars players can encounter and challenge on the freeway in the demo.
- Confirmed starting designs: the S13 is specifically a <b>Sil80</b> (Silvia-style front end with 180SX-style rear/tail treatment); the second planned car is the FC-inspired coupe.
- The S13's miniature drift-kart counterpart is a separate mini-game version of the main car, not a replacement for the full-size Sil80 and not one of the five freeway cars. The FC can also receive a matching miniature counterpart for the kart arena.
- Three more full-size demo cars remain to be selected. Do not silently treat the existing 24-car roster or the mini-kart variants as the approved first-five lineup.
- Keep all vehicles original and fictional in the shipped game: no real-world badges, brand logos or direct one-to-one copies. Preserve the established late-80s/90s/early-2000s car-culture influence, realistic proportions and smoothly integrated widebody fenders.

### Production order for this art pass

1. Approve Orchid's portrait style.
2. Finish the core character designs and the title-screen/cover art.
3. Produce the full-size Sil80 and FC model sheets, then select the remaining three freeway demo cars and create their sheets.
4. Create the miniature S13 (and later FC) drift-kart counterparts as a distinct arcade-style family, retaining each full-size car's recognizable personality.
5. Hand approved art sheets to Claude for 3D implementation and phone testing; art approval does not itself mean the live game has been updated.

## Main cast balance and character distinction — 28 December 2026

Jonathan's clarified direction for the featured main cast: <b>seven women and three men (ten characters total)</b>. This replaces the earlier rough male-led interpretation of the reference board. The cast should remain predominantly women, with three distinct male characters.

- Orchid is the quality benchmark for individuality: every character should have the same level of intentional design, personality and visual memorability, not simply be a palette or hairstyle variation.
- Give each of the ten a distinct silhouette, face shape, haircut/hairstyle, expression language, wardrobe, color identity, posture, personality and driving/community role. Their designs should be recognizable even in silhouette or a small portrait.
- Keep the established late-1990s anime cel-shaded art direction and original fictional identities. Avoid generic anime hair spikes, repeated face templates, interchangeable outfits or designs built only around exaggerated accessories.
- The three men should each have a clearly different build, haircut, streetwear silhouette and personality. The seven women should also be individually varied in style, attitude and role; do not make all seven share Orchid's glamorous look.
- Treat the existing named regional characters and rival identities as canon unless Jonathan explicitly approves a redesign or roster change. The ten-person featured lineup is a cast-balance target; it does not automatically delete other regional NPCs, rivals or supporting characters.
- Production method: design one character at a time, compare each new design against Orchid and the already-approved cast, and get Jonathan's approval before treating the lineup as final.

## Canon clarification — Don, Kai/Junior and Tetsu/Juice — 28 December 2026

The three male characters are separate people. Use these identity mappings going forward; do not merge Don and Junior or treat Kai and Tetsu as additional characters beyond these mappings:

- <b>Don</b> is his own character. Preserve his established look: 5'9.5", navy backwards cap, navy-and-gray plaid flannel, light-wash stacked jeans, navy Foamposites and silver Cuban link. His role/personality remains crew builder.
- <b>Kai is Junior.</b> These are the same character; use <b>Kai</b> as the current roster name and note Junior as the identity/name reference from the conversation. His design direction is a pretty-boy look with an undercut, slicked-back hair and blonde highlights. Keep his appearance clearly distinct from Don and Tetsu.
- <b>Tetsu is the redesigned name for the character previously called Juice.</b> Style Tetsu after the established Juice character design: 6'1", slim build, short textured crop with a proper fade, no earrings, clean streetwear and the confident main-driver presence. The hair must read clearly as a textured crop, not generic long or spiky anime hair. The name on the current cast roster is Tetsu, not Juice.

### Cast profile rules and open decisions

- Remove birthplace/origin fields from character profile cards for now. Regional crew affiliation can remain where already established, but do not publish personal origins until Jonathan decides them.
- Character ages should vary across the cast rather than clustering at the same age. Exact ages remain open until individually approved; do not invent or lock ages from concept-board text.
- The featured main cast remains seven women and three men. The seven women are to be renamed; their current names are provisional until Jonathan approves the new names. Preserve their approved visual individuality while renaming them.
- The world circuit currently includes Shuto, Bayside, Neon Valley, Island, River City and Dubai Sands, plus <b>Westline Loop</b> (Los Angeles-inspired) and <b>Sunstripe Coast</b> (Miami-inspired). These eight fictional region names are approved directions.
- The demo map should place and connect these regions as a coherent world-circuit plan; their precise geographic layout and which locations appear in the first playable demo remain to be designed.

Do not let generated concept-board labels override these canon notes. The board is exploratory art; the written decisions here take precedence.

## Roster and world-circuit correction — 28 December 2026

Jonathan's latest clarification:

- Remove character origins entirely from the character cards and roster presentation. Do not show birthplace, nationality, hometown or origin beneath any character. Leave origins undecided and off the visible profiles until explicitly requested.
- Add the two newly named locations to the world circuit as full new fictional cities/regions: <b>Westline Loop</b> (Los Angeles-inspired) and <b>Sunstripe Coast</b> (Miami-inspired). The current world-circuit set is Shuto, Bayside, Neon Valley, Island, River City, Dubai Sands, Westline Loop and Sunstripe Coast.
- Rename the women in the main cast. The names currently shown on exploratory boards are not final and must not be treated as canon. Keep the seven-women/three-men balance and preserve the women's approved visual concepts while new names are selected. Do not assign final replacement names without Jonathan's approval.
- Keep Don, Kai (also called Junior) and Tetsu (the character formerly called Juice) as three separate male characters. No origin fields on their cards either.

Character cards should focus on name, age (once approved), height/build if useful, role, crew affiliation where relevant, driving style, personality and distinctive visual design—not personal origins.

## Character naming refinement — 28 December 2026

Jonathan approves the current visual designs of all seven women: keep their appearances and overall character concepts as shown; the requested change is their names/identity labels, not a redesign of their looks. Replace the existing female names with fresh names after Jonathan approves them.

Jonathan is also considering renaming Don. Don's current visual design and character concept remain unchanged for now; treat <b>Don</b> as a provisional name until a replacement is chosen. Do not merge him with Kai/Junior or Tetsu. Keep the three male characters as separate people, and preserve the established mappings: Kai = Junior; Tetsu = former Juice character.

Naming decisions remain open. Do not silently finalize generated name suggestions or overwrite character designs.

## Character card display rule — confirmed 28 December 2026

Do not display character ages, heights, birthplaces, nationalities or origins on character cards or roster boards. Keep the presentation focused on each character's name, visual design, personality, crew/role and driving style. This applies to all ten main characters.

## Demo garage visual consistency correction — 28 December 2026

Jonathan flagged that the current demo garage lineup looks mismatched. Treat the existing five-car concept board as exploratory, not approved final lineup art. Before finalizing the five freeway rivals, make the garage read as one deliberately curated collection from the same fictional world and era.

- Keep the five cars within a coherent late-80s/90s/early-2000s street-tuning era and the same original cel-shaded art treatment.
- Standardize presentation: same camera angle, scale, lighting, ground plane, image size and spacing in the garage lineup.
- Standardize the design language without making the cars clones: realistic proportions, low but usable stance, smoothly integrated widebody fenders, comparable wheel/tire visual weight, consistent finish/detail level and period-appropriate modifications.
- Give each car a distinct silhouette and driving personality, but make the set feel like cars that plausibly belong at the same meet and in the same game.
- Recheck the proposed S13 Sil80, FC-inspired coupe and three remaining candidates together as a lineup before approving the five. Do not assume the current R32, AE86 and EG6 picks are final until Jonathan approves the cohesive set.
- The S13 mini-kart is a separate activity vehicle and should not be used to fill or replace a full-size demo garage slot.

## Character vehicle assignments — new direction, 28 December 2026

Every main character should have their own individually designed car. Build a distinct vehicle for each of the ten featured characters, not just a shared five-car demo roster. Each car should reflect its driver's personality, driving style and visual identity while remaining coherent with the game's late-80s/90s/early-2000s street-tuning world and the same art direction. Avoid duplicate cars or arbitrary mismatched styling. The five-car demo garage can be a selected subset of this larger character-car roster; decide which characters and cars appear in the demo after the full set is designed.

## Core male trio — brothers story canon, 28 December 2026

The three male leads are brothers. Current character names for the trio are Don, Kai (also known as Junior; one character), and Tetsu (formerly Juice; one character, retaining Juice's established visual design). Keep them as three distinct brothers, not rivals who happen to be unrelated. Their brotherhood is a central foundation of the storyline; preserve their individual personalities, roles, cars and visual identities while developing the family dynamic and shared history.

## Opening setting and first boss structure — 28 December 2026

- The story opens in <b>Bayside</b>, the game's fictional San Francisco-inspired city/region. San Francisco is the real-world inspiration; Bayside is the in-game setting name.
- <b>Tetsu and Orchid are the first two main boss figures</b> and anchor the opening progression/conflict.
- The three brothers — Don, Kai/Junior, and Tetsu — are rivals on the Loop and freeway as well as having their own separate pursuits. Their brotherhood remains true, but they are not required to operate as one team or share the same agenda.
- Treat the freeway/Loop rivalry as an active part of the opening world, while the player begins in Bayside and encounters the first boss progression through Tetsu and Orchid.

## Opening demo sequence — correction and canon lock, 28 December 2026

Correction: Tetsu and Orchid are NOT the first two bosses. They are the opening drivers/crew members in the playable introduction. Tetsu is the main driver and player-facing protagonist for this opening sequence; Orchid rides with him.

Opening sequence:

1. Tetsu is driving with Orchid as passenger, carrying the crew's winnings.
2. Police appear and pursue them on the freeway.
3. Orchid tells Tetsu she will draw the police away, then peels off and leads the cops away from him.
4. Tetsu escapes and reaches the safe warehouse.
5. Orchid later returns to the warehouse and invites him to the meet.
6. The warehouse introduces its functions/tutorial, then the story moves toward the rooftop/garage meet.

Tetsu and Orchid are not designated bosses by this opening sequence. Preserve the brothers' separate rivalries and personal agendas elsewhere in the freeway/Loop world; do not confuse those rivalries with the opening police escape.

## Rival and recruitable crew structure — 28 December 2026

- <b>Nim and Junior (Kai)</b> are the major rival pair / biggest rivals in the main cast. Keep them distinct from the opening escape sequence.
- <b>Tetsu and Orchid</b> remain the opening driver duo: Tetsu drives, Orchid rides with him and later draws the police away so he can escape.
- The other women in the main cast are recruitable characters. Their recruitment should be part of crew-building and progression; do not treat them as bosses by default.
- Preserve the established ten-character roster and current naming aliases unless the user changes them.

## New story lore — The Three Kings

Before the events of Midnight Extreme, Tetsu, Nim and Junior (Kai) ran together as one crew known as <b>Three Kings</b>. They were brothers and the original core of the crew. At some point, the Three Kings split apart and went their separate ways. Their shared history remains central to their present rivalry: they know each other's strengths, habits and weaknesses, and competing on the freeway and the Loop carries the weight of that former brotherhood.

- <b>Former crew:</b> Three Kings.
- <b>Original members:</b> Tetsu, Nim and Junior (Kai).
- <b>Current status:</b> separated; each has their own agenda and pursuits.
- <b>Story implication:</b> they are rivals now, but their bond as brothers and their history as Three Kings still connects them.
- <b>Open lore question:</b> the exact reason they split, and whether the breakup was mutual or caused by a defining event, remains to be decided with Jonathan.

## Player-led opening and Orchid's sisterhood — 28 December 2026

The player-created character is the main protagonist of Midnight Extreme. The story must center the player's own identity, car, choices and crew; Tetsu is an important established character, not a replacement for the player as the overall main character.

The opening begins in Bayside with Orchid as Tetsu's trusted right-hand woman. The opening relationship/beat is intimate and practical: after the upheaval, Orchid's attitude is essentially, “I guess it's just you and me. Let's go.” This sets up the player's entry into the world and the crew-building journey without making the player a spectator to somebody else's story.

Orchid also has sisters. Their bond is intended to echo the Three Kings brotherhood: a close family connection, loyalty and shared history, with the possibility that they have their own group/crew dynamic. Keep the exact number, names, individual roles and whether all of them are part of the current recruitable cast open until Jonathan confirms them. Do not invent their identities or make them bosses by default.

The Three Kings reunion remains a later emotional development: Tetsu, Nim and Junior/Kai eventually come back together because family is forever. Their reunion is not the player's starting premise; it is part of the wider story that unfolds as the player builds their own place in Bayside.

## Orchid's sisters, rival trio and recruitable women — 28 December 2026

Jonathan clarified the seven-woman cast structure using the existing demo lineup:

- <b>Orchid, Rin and Mika</b> are sisters. Rin and Mika are positioned on either side of Orchid in the demo lineup. They are rivals and are <b>not recruitable</b>. Orchid is also a rival/important story character, not part of the recruitable group.
- <b>Hannah, Kay, Sora and Akari</b> are the four women the player can recruit as the story progresses.

Keep the existing approved visual designs and character identities. This is a role/relationship clarification, not a redesign or a request to add more women. Do not confuse the sisters' rival status with the recruitable group.

## Main crew visual reference — poster lineup, Version 1

Use the user-provided <i>Midnight Extreme</i> poster as the current visual master for the main crew. Preserve the existing approved looks; the task is to develop polished individual model sheets, not redesign the cast.

### Main crew shown on the poster

<b>Women</b>

- <b>Akari</b> — short dark hair; media / events.
- <b>Sora</b> — blonde hair tied back; crew manager.
- <b>Kay</b> (shown as “Kae” on the poster) — dark bob; close friend. Use the approved name <b>Kay</b> going forward.
- <b>Rin</b> — pale lavender hair and glasses; tech / data.
- <b>Orchid</b> — long purple hair; crew leader.
- <b>Mika</b> — cap and street-mechanic styling; tuner / mechanic.
- <b>Hannah</b> (shown as “Hana” on the poster) — bright pink hair; drift / wildcard. Use the approved name <b>Hannah</b> going forward.

<b>Men</b>

- <b>Nim</b> — builder / crew.
- <b>Junior (Kai)</b> — rival / street.
- <b>Tetsu</b> — main driver.

### Preserve the poster's character-to-car assignments

- Akari — S14 (Kouki)
- Sora — FD RX-7
- Kay — E36 M3
- Rin — R32 GT-R
- Orchid — S15 (Spec-R)
- Mika — 180SX
- Hannah — AE86 (Trueno)
- Nim — 1967 Chevelle
- Junior — GC8 STI
- Tetsu — R34 GT-R

These are the poster's current assignments and should be retained as the visual reference unless Jonathan explicitly changes them.

### Character relationship and recruitment canon

- Orchid, Rin and Mika are sisters and established rivals; they are <b>not recruitable</b>.
- Hannah, Kay, Sora and Akari are the four recruitable women.
- The three male characters shown are Tetsu, Nim and Junior (Kai). The Three Kings backstory belongs to Tetsu, Nim and Junior; they were brothers and one crew before splitting, and reunite later. This reunion is a later story payoff, not the player's opening premise.
- The player-created character remains the main protagonist. The story opens in Bayside with Orchid as Tetsu's trusted right hand; the player's own identity, car and crew-building journey remain central.

### Art direction for the individual model sheets

- Use the poster as the design reference: late-1990s / early-2000s Japanese street-racing anime, dramatic neon-night palette, confident poses, clean ink outlines and cel-shaded lighting.
- Preserve each character's face, hair silhouette, signature palette, outfit language and personality from the poster. Do not homogenize the women or give them copy-and-paste faces, hairstyles or wardrobes.
- Elevate each existing design into an iconic, memorable character. Tattoos are welcome where they suit the character; use distinctive, intentional placements and motifs rather than adding generic decoration to everyone.
- Create separate full-body reference sheets with front, side, rear and three-quarter views; face close-ups; a useful range of expressions; and outfit, tattoo, jewelry and accessory details.
- Keep the same character identity and proportions across every view. The model sheets are for consistent implementation in the game.
- Tetsu's approved look remains the quality benchmark. Orchid is the first female benchmark; then distinguish Rin and Mika as sisters who share a family connection without looking interchangeable. Develop Hannah, Kay, Sora and Akari as four individually recognizable recruitable characters.

### Production status and next steps

- [x] Confirm the poster lineup as the current visual master.
- [x] Confirm Kay and Hannah as the names to use in place of Kae and Hana.
- [x] Confirm the sisters' rival status and the four recruitable women.
- [ ] Review Orchid’s attached concept sheet for approval.
- [ ] Review Rin and Mika’s attached concept sheets for approval.
- [ ] Review the four recruitable drivers’ concept sheets below.
- [ ] Review Nim and Junior’s concept sheets alongside Tetsu’s approved sheet.
- [ ] Produce matching model sheets for each character's assigned car.

<b>Reference note:</b> The poster was supplied in the conversation on 28 December 2026. Keep the original image as the visual source of truth; this text records its roster and design decisions. The previews below use the original poster for faces and styling. For the Bayside opening, Tetsu drives the fixed-headlamp fastback and Orchid drives the rotary coupe. The poster’s garage row predates that pairing.

### Lineup

Use Kay and Hannah in game. The earlier labels Kae and Hana appear only in the source art.

<embed source="notion-file-block://444de08d-24b0-8121-9644-e2acfd160f35/f364a947-f757-4f3b-872b-d95dc248a131?space_id=176de08d-24b0-8140-b42a-0003f702936b&name=Lineup.html" />

### Tetsu

Approved visual benchmark. Keep the short textured crop, clean taper and high collar.

<embed source="notion-file-block://444de08d-24b0-8167-80a4-da16e103b008/b328f297-a85a-4a88-b670-e9592732da2d?space_id=176de08d-24b0-8140-b42a-0003f702936b&name=Tetsu.html" />

### Orchid

For review · Tetsu’s day-one partner. Loose lavender waves, ring choker and violet sleeves. Use the focused portrait as she pulls the patrol cars away, then the grin when she calls back.

<embed source="notion-file-block://444de08d-24b0-81d8-b481-d8e536693110/18bb95e2-9119-41fb-9655-57a70cdbfd78?space_id=176de08d-24b0-8140-b42a-0003f702936b&name=Orchid.html" />

### Rin

For review · Orchid’s sister and a non-recruitable rival. Silver braids, narrow glasses and headphones. Keep her digital watch on her left wrist.

<embed source="notion-file-block://444de08d-24b0-81ff-b956-e70f7edfd071/a085e3d0-ce02-4420-90ff-e7dcda6b8792?space_id=176de08d-24b0-8140-b42a-0003f702936b&name=Rin.html" />

### Mika

For review · Orchid’s sister and a non-recruitable rival. Navy cap, tied coveralls and work boots. Keep the proposed wrench tattoo on her right forearm even where the profile drawing reverses it.

## Bayside · Recruitable drivers

These four concept sheets are ready for review. An orange marker opens a short conversation at the meet. Win the race to offer a crew spot or challenge the driver again at a higher difficulty. The lines below are draft subtitles.

### Hannah

Pink crop, checker strap, skater shorts. Keep the rose on her left shoulder where some drawings mirror it. Remove the swoosh-like shoe marking before production.\\n> “You saving those rear tires for somebody?”

<embed source="notion-file-block://444de08d-24b0-8144-ad2a-ce3536f128e4/4e03704e-9a79-411a-9ecc-2adea2833bcc?space_id=176de08d-24b0-8140-b42a-0003f702936b&name=Hannah.html" />

### Kay

Cherry bangs, cream piping and flared denim.\\n> “I remember that hatch. The door used to match.”

<embed source="notion-file-block://444de08d-24b0-8110-b5f8-dacb47e80cff/928cd411-a909-4e13-84f4-cee523d1a25f?space_id=176de08d-24b0-8140-b42a-0003f702936b&name=Kay.html" />

### Sora

Blonde bob, oval sunglasses and a navy tracksuit.\\n> “One run. If I win, you’re buying breakfast.”

<embed source="notion-file-block://444de08d-24b0-8167-b641-fe380642b946/bd87e2c8-6ee5-4134-895f-f4eea38544f7?space_id=176de08d-24b0-8140-b42a-0003f702936b&name=Sora.html" />

### Akari

Midnight-blue hair, long denim skirt and a compact camera. Stow the camera before driving.\\n> “Got a shot of you at the bridge. Want to see how close it was?”

<embed source="notion-file-block://444de08d-24b0-81a8-b1d9-d7c919c55bd7/9a209eac-5fd2-4c66-a8ba-42c654b3c939?space_id=176de08d-24b0-8140-b42a-0003f702936b&name=Akari.html" />

<embed source="notion-file-block://444de08d-24b0-8190-a0a4-ef15fec39d8b/3a03259b-7bfa-49b7-9e5d-1c492029e6c2?space_id=176de08d-24b0-8140-b42a-0003f702936b&name=Mika.html" />

## Three Kings · Bayside rivals

Tetsu’s brothers appear as rivals after the opening escape. Save the crew reunion for later.

### Nim

For review · Backward navy cap, short goatee, heavy plaid and faded denim. In the rear view, keep the brim facing back. The drawing repeats the front strap.

<embed source="notion-file-block://444de08d-24b0-81ba-8669-fb39a65e0fc5/64be2f1a-0f46-462e-9895-5f3173c3615a?space_id=176de08d-24b0-8140-b42a-0003f702936b&name=Nim.html" />

### Junior

For review · Swept blond undercut, dark roots, striped varsity collar and pleated trousers. Keep the undercut visible above the car window.

<embed source="notion-file-block://444de08d-24b0-8130-a583-e39964c56150/7c204087-2b9b-49e0-9981-945e1de02a05?space_id=176de08d-24b0-8140-b42a-0003f702936b&name=Junior.html" />

## Bayside · Opening chase vehicles

Two of five freeway concepts for review. Each sheet shows five exterior angles, a left-hand-drive cockpit and an engine bay. Paint and wear are proposals. Use the following specifications when the drawings disagree.

### Tetsu-fastback

Pearl white, graphite hood, fixed lamps and a low wing. The rectangular rear lamps identify the player car in chase view. Start with the naturally aspirated 2.4 L inline-four. Simplify the front bumper for stock and save the exposed intercooler look for the turbo upgrade. The starter car favors drift.

<embed source="notion-file-block://444de08d-24b0-811a-9b4d-e1de494f8c9f/96ff979d-8606-4e64-a13e-e7a219c9974f?space_id=176de08d-24b0-8140-b42a-0003f702936b&name=Tetsu-fastback.html" />

### Orchid-rotary

Faded raspberry with mesh wheels, flush pop-ups and four round taillights. The grip-focused coupe takes the exit as Tetsu carries the winnings home. Redraw the engine insert around a compact twin-rotor layout before modeling. The illustrated front housings read like a piston engine.

<embed source="notion-file-block://444de08d-24b0-8157-9159-e7d4d5eae1e5/fabf4957-40b9-4dd0-a3b1-0e660ec2a526?space_id=176de08d-24b0-8140-b42a-0003f702936b&name=Orchid-rotary.html" />

### First chase camera test

At the freeway split, hold both cars in frame until the round taillights peel away. Stay with the rectangular lamps. Time Orchid’s subtitle to the turn.

> “I’ve got them. Get our money home.”

## Bayside · Demo garage expansion (proposals for review)

Retain the two opening cars. Test three additional full-size silhouettes together before locking the demo roster. These are original fictional designs, not final character assignments.

- Skyline-inspired AWD notchback: gunmetal blue, square fixed headlights, four circular rear lamps, integrated wide fenders, period six-spoke wheels; proposed longitudinal turbo inline-six and AWD, stable high-speed handling. Distinguish its upright three-box profile from Orchid's low rotary coupe.
- Lightweight FR liftback: ivory with charcoal lower panels, retractable headlights, rectangular rear lamps, compact mesh wheels; proposed naturally aspirated inline-four, low mass and responsive drift transitions.
- Compact FF hatchback: muted teal, short rounded nose, upright rear glass, vertical rear lamps, period five-spoke wheels; proposed transverse naturally aspirated inline-four, nimble grip handling.<br />All three use left-hand-drive cabins, consistent realistic proportions, integrated widebody panels, restrained period tuning, and the same cel-shaded white-background model-sheet presentation as the first two. Show front, rear, side, front/rear three-quarter, top, cockpit and mechanically correct engine bay. No real badges. Paint and specifications are proposals, not approved canon.

### Mini drift arena · separate activity

Prototype two low-slung single-seat mini-karts: pearl-white fixed-headlamp fastback with graphite hood and bronze wheels; faded raspberry rotary-inspired coupe with silver mesh wheels and four round rear lamps. Preserve the full-size silhouettes in short, wide, toy-like bodies with exposed kart-scale tires and a low center of gravity. Use a compact kart drivetrain rather than pretending the full-size engines fit. Keep the kart roster separate from the five freeway cars.

### Review gate

Compare all five full-size cars at identical scale and angle; approve the three candidates and paint before modeling. The earlier poster car assignments remain unchanged except for the already documented opening pairing. No game code or save data changed.

## Bayside · Garage and circuit art

### Garage

Approved visual direction for the three additional freeway cars and two rooftop karts. Ignore printed engine values. Proposed layouts are a turbo inline-six for the AWD car, a naturally aspirated four for the liftback and a transverse four for the hatch. The karts use compact independent drivetrains.

<embed source="notion-file-block://444de08d-24b0-818b-915e-f169f29b9e14/3655ccd2-89e1-4b2e-8e44-879efe07a5fe?space_id=176de08d-24b0-8140-b42a-0003f702936b&name=Garage.html" />

### Rivals

Nim, Junior and Mika. Rin uses the gunmetal AWD sedan above. Proposed assignments for the demo.

<embed source="notion-file-block://444de08d-24b0-8123-84cf-c87702d56f6a/de3ed9ef-83e9-4789-8b41-1b8b92ee6d12?space_id=176de08d-24b0-8140-b42a-0003f702936b&name=Rivals.html" />

### Kei

Stock city hatch, delivery van and flatbed. Keep factory wheel gaps.

<embed source="notion-file-block://444de08d-24b0-81e0-8f08-fba734a9047e/4ea5db01-c501-485b-affb-1a65e69c0216?space_id=176de08d-24b0-8140-b42a-0003f702936b&name=Kei.html" />

### Sedans

Three stock four-doors. Use the burgundy, champagne and green cars to vary traffic at night.

<embed source="notion-file-block://444de08d-24b0-816e-a9b0-fffcf78a690a/41482fc2-56e1-4c49-a19b-b5cca8d4b750?space_id=176de08d-24b0-8140-b42a-0003f702936b&name=Sedans.html" />

### Patrol

Fictional Bayside Highway Patrol. Black and white sedan with a roof bar and a slicktop interceptor. Keep both outside civilian spawn pools.

<embed source="notion-file-block://444de08d-24b0-8107-89fc-f48f5ccbd240/462944fe-44a7-44bd-bf37-043635c2e00c?space_id=176de08d-24b0-8140-b42a-0003f702936b&name=Patrol.html" />

## Bayside · Road sequence

### Bridge

Loop landmark. Use the existing bridge zone, 62–76% of lap distance. The four-lane game geometry takes precedence over the painting.

<embed source="notion-file-block://444de08d-24b0-81e5-acb8-e9e07bb35f6d/7aa37015-cf78-48f8-9f26-9b6c9040917f?space_id=176de08d-24b0-8140-b42a-0003f702936b&name=Bridge.html" />

### Tunnel

At the tunnel exit, give one mile of warning for Pier 9.

<embed source="notion-file-block://444de08d-24b0-819a-9299-f5e465cacb25/f4c8324f-2964-42d8-8349-2e5e55552d6a?space_id=176de08d-24b0-8140-b42a-0003f702936b&name=Tunnel.html" />

### Split

Exit 12. Orchid and patrol peel right. Tetsu holds the main line for Exit 14, Warehouse. Use Exit 15 for the rooftop meet. These images are lighting and staging references. Spawn traffic separately.

<embed source="notion-file-block://444de08d-24b0-8181-9f03-ee014b57dfea/21c7ad6d-b871-4c2e-9886-5e18ef881110?space_id=176de08d-24b0-8140-b42a-0003f702936b&name=Split.html" />

## Bayside · Vehicle motion handoff

- Drafted complete replacement functions for the saved game.js source: wheel rotation based on accumulated travel, NPC front-wheel steering, and subtle braking/turning body motion. See <mention url="https://app.notion.com/p/444de08d24b0816ea705e90a5dbb9319">2026-12-28 — Vehicle motion and wheel continuity patch</mention>.
- Numerical sanity check: at 30 m/s over two seconds, accumulated travel is 60 m even when the 8.1 km loop wraps. This is not a live game test.
- Claude must integrate and test on mobile. Truck wheels, scripted exit geometry, and the complete road/vehicle asset package remain outstanding in this handoff.

## Bayside · Circuit and vehicle handoff

- [x] Build 21 exterior studies with four wheel pivots each and nine saved angles per vehicle.
- [x] Align 46 road blocks to the game’s existing 2,027 samples. Check the final join across lap zero.
- [x] Test lane interpolation, wheel phase and three exit paths offline.
- [ ] Integrate and profile on iPhone. Check collision, rear-view lights and transitions at the ramp ends.

[Download Bayside-Kit.zip from the owner’s private Library](https://chatgpt.com/library?file_id=libfile_36543258cd208191af5bd9b3331d07f2&account_id=personal) · [Bayside-Drive.html](https://chatgpt.com/library?file_id=libfile_790aee2b4e7481918517d2e8facf9fc2&account_id=personal)

### Claude integration notes and source

The attached Markdown includes the route, vehicle manifest, movement helper, tests and rebuild scripts. Use the garage HTML below for the model definitions. The ZIP contains the actual mesh files. Library access requires the owner’s account.

<file source="notion-file-block://444de08d-24b0-81df-9340-ec63159d7426/3ee30fe6-6ee8-4ea9-8ba7-00a71120fade?space_id=176de08d-24b0-8140-b42a-0003f702936b&name=Bayside-build.md" />

### Vehicle inspection

Drag to orbit. Use the angle buttons for matching views. These are simplified prototypes. Use the artwork above for final surfacing and trim.

<embed source="notion-file-block://444de08d-24b0-8158-af9e-cbcb61a000cd/af307b63-5433-42e5-abcb-762cf652d290?space_id=176de08d-24b0-8140-b42a-0003f702936b&name=garage.html" />

### Production log

- <date start="2026-12-28" /> ChatGPT added the Bayside circuit prototype and inspection garage. The live game is unchanged. Exit 12 leads to Pier 9, Exit 14 to the warehouse and Exit 15 to the rooftop meet. Follow the existing four-lane geometry where the concept paintings differ.

## Claude build log · 2026-12-28 · Bayside art build

Status: built and tested in a desktop browser at phone sizes. Not yet tested on a real iPhone.

### In the game now

- Poster is the title screen. Menus, driving screen and garage use the poster's black, purple and red.
- All ten characters are in: expressions in battles, full figures at the roof meet, and the opening chase with Tetsu, Orchid and both patrol cars.
- Cars built from the sheets: Tetsu fastback (starter, id sable), Orchid rotary (thistle), Rin AWD sedan (dorado), Hannah liftback (tanuki), hot hatch (pepper), Nim hardtop (boulder), Junior rally sedan (granite), Mika pop-up coupe (kestrel). Kay, Sora and Akari use existing cars in the sheet colors.
- Traffic: kei hatch, van and flatbed, three sedans, and occasional patrol cars.
- Road: round tunnel with the green tile band, lit bridge, Bayside Loop signs, and Exits 12, 14 and 15. Exit 15 is a real way into the roof meet. The road now keeps right, like the paintings.
- Vehicle motion patch is in: wheel travel, front steering, body roll and dive, and gap checks before lane changes.

### Still open

- Exits 12 and 14 are closed off with barrels. Pier 9 and the warehouse do not exist yet.
- Drift karts are not in.
- Kay, Sora and Akari need their own car sheets.
- The 3D files in [Bayside-Kit.zip](http://Bayside-Kit.zip) were not used. The link needs the owner's ChatGPT account, and the game builds its cars from numbers.
- The "Game code" and "Car shapes (numbers)" pages below are from before this build. Do not patch from them until they are refreshed.

### Most useful next from ChatGPT

Side, front and rear views for Kay, Sora and Akari, then warehouse interior art. One car per sheet, flat side view, no perspective.

## Bayside • Playable freeway duel

[Play the private browser demo](https://midnight-extreme-bayside-mx90.sizedgoldfinch1024.chatgpt.site) · Owner access · Single player · 2.4 km<br />Drive Mika’s blue Azure against Orchid’s pink Iris. The throttle is automatic. Hold a direction and Drift together, then release Drift to boost. Pause to change handling. Personal bests save in the browser.<br />This standalone exhibition tests passing, traffic, contact penalties and drift boosts. The story still opens with Tetsu carrying the winnings and Orchid drawing patrol away. The chase and crew progression remain planned.<br /><b>Playtest</b> — Desktop browser controls checked. Simulated runs produced a loss without steering, a win in 44.91 seconds with passing and a win in 40.28 seconds with drift boosts. Physical iPhone testing is still pending.

## Game vision in Jonathan's words — 28 December 2026

From a voice conversation. This adds to the sections above. Where it differs, it is the newer direction.

### The pitch

Gran Turismo for the streets, in your pocket. Everything that matters in a car game, packed into a small world with no empty space.

### The world is the menu (changes the earlier "stage selection" rule)

- Each circuit is one loop. Its exits (1, 2, 3 and so on) branch it into about five different tracks.
- You drive to whoever you want to race. You flash your lights at rivals in traffic, or find them at the car meet. No digging through menus to start a race.
- Rivals live around the loop, maybe on the other side of it. It should feel like everybody lives in this small world.
- It is still not a big open map. Think of a small sandbox where every corner has a use.
- Circuits take inspiration from real cities, street-circuit racing, Ridge Racer and mountain-pass racers. Layouts and names are our own.

### Homes

- You start with a home circuit and pick a home there.
- There are homes in the other areas too. Grind enough and you can own all of them, or just visit.

### Car types (idea carried over from Streets of Valor)

- Every car has a type, and that is where it shines. Tuning can push a car in another direction.
- Examples: the S13-style car is the all-rounder, good in a straight line and in drifts. The FC-style rotary is agile, with grip and downforce in corners. Muscle is the tank: heavy, planted and very fast in a straight line.
- Power to weight is the heart of it. The same big motor that works in a muscle car makes a tiny roadster lose control.
- Still open: the final list of types and their names.

### Progress and money

- The grind cannot be bought. Everything can be earned for free.
- Real money can open extra circuits early. The home circuit is always included.
- Gachapon is cosmetic only.
- New cities and circuits can arrive later as downloadable content.
- Lesson from FR Legends: great feel, but nothing left to chase once you own everything. Beating a rival should always pay off.

### Drift karts

- Mini cars with full car bodies, driven like karts. The feel to aim for is FR Legends mixed with Mario Kart 64.
- Write our own physics. Copy the feel, never another game's code.

### Look

- Anime-style 3D, not realism. The Bayside Loop art is the reference.
- Roads are the semi-real part: they shine when wet.
- 1990s San Francisco Bay with Japanese elements. Even the traffic is cool: kei trucks and old Japanese cars, no plain white vans.

### Later, once the game is big

- Online servers with around 30 players, plus the built-in rivals.

### Goal

A cult following. The one car game that has everything a car person wanted.
