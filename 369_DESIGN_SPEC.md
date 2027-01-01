# 369 Compound · Phase 1

The uploaded demo matches the playable files at claude-build a465aa3. All lengths below are metres. One Three.js unit already represents one metre. Y is up, negative Z heads toward the arena and negative X toward the meet. The Sil-Eighty loader fits the existing model to 4.52 m along Z. Its scale, the other models, the orbit camera and the walking eye height are unchanged.

| Element | Original | Phase 1 |
|---|---|---|
| Human collision height / walking eye | 1.75 / 1.62 | 1.80 / 1.62 |
| Main shell | 48 × 91.4, 12.5 eaves | retained for the vault, lifts and multi-tier carport |
| Upper deck / slab | 6 / 0.35 | 5.25 / 0.35 |
| Service floor clear / upper rooms clear | 5.65 / 6 | 4.9 / 3.5 |
| Restaurant enclosure | 4.2 | 3.5 |
| Glass storefront pedestrian openings | 2.6–2.7 high | 2.1 high, 1.6–1.8 wide |
| Vehicle openings | service 8 × 4.8, kart 4.2 × 3.4 | retained |
| Queue stripes | 5 × 5.6 | 2.5 × 5, two groups per row with central aisle |
| Private garages | absent | three 7 × 7 clear bays, 3.5 ceiling, 2.95 lintel |
| Internal ramp | 3.4 × 42 | 12.5% grade with 4 m landing |
| Restaurant ramp | 3.4 × 36 | 14.6% grade |
| Upper gallery / deck opening | 2.4 / 2.6 | 2.4 / 3.6 wide |
| Skyway | closed | 4.4 × 14 at deck height |
| Shipyard marked lane | unmarked | 3.2 between lines |

The existing sofa seats and tables already suit human scale. Moved deck loungers, a planter and a parked car out of the drive path. Shopfronts, glazing, pendants and signs follow the lower ceilings. The original industrial portals and show areas remain large for loading and displays.

## Arena

The extension occupies X −65 to −27 and Z −52 to −110. A 0.2 m roof slab doubles as the paddock. The upper hairpin is at 2.625 m before banking, leaving about 2.05 m minimum nominal overhead clearance beneath the slab at full bank. This is a kart-only industrial enclosure. The long sides are ventilated and open above a 1.2 m wall. Warm emissive strips use the existing lighting system.

Two 30 m eased straights climb and descend between hairpins of 7 m centre radius. Width increases from 4.8 to 5.6 m. Bank is up to 6.5% across the corner and fades at the apron. Barriers are 0.68 m high. A separate 5 × 31 m eased descent links the roof to the upper turn. Six 2 × 3 m kart stalls face the lounge. Pit markings and stepped viewing benches sit west of the course.

## Driving

Choose Kart at the warehouse ramp. Use WASD or arrows, or drag the left stick forward and sideways. Hold Space or Drift for slower lateral grip recovery. Reverse by braking through zero. Exit and re-enter to reset. At the landing turn right, immediately left along the gallery, then left at the far corner. Cross the deck and bridge, then continue straight down to the upper turn. Take the opening in the lower bend to the meet.

The 0.64 m collision radius approximates kart width. Motion uses substeps of at most 0.12 m and rejects steps over 0.22 m. Static geometry batches separate the arena and original building. On coarse pointers, kart mode hides parts beyond 24 m and cars beyond 55 m while retaining collision boxes. No new shadow maps.

Indoor Drift, Clubhouse Run and Bayside Loop are area lists in kart.js. No race triggers or checkpoint coordinates are committed.
