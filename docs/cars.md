# Car models (Claude build)

Goal from the owner: real proportions, no bubble cars. Keep each car's character lines, stylised.

## What changed in `development/cars.js`

- Bodies are no longer widened 2 % or squashed 5 % in height, so a car is built at its listed size.
- Crisp bodies (all except the cars meant to be round: Sparrow, Marlow, Koi): smaller corner fillets (12 mm added instead of 35 mm), and normals only blend across edges under about 33°, so creases such as the hood line, beltline and fender edges stay visible in the cel shading.
- More mesh slices for the player's car (40 along the body, 18 rows up the side) than for rivals and traffic (28 and 13).

## Reference cars at real sizes

| Body | Stands in for | Length × width × height | Wheelbase | Source |
|---|---|---|---|---|
| sable (Tetsu's white Sileighty-style starter) | Nissan 180SX RPS13 | 4,540 × 1,690 × 1,290 mm | 2,475 mm | Nissan Heritage, 180SX Type II |
| kestrel (Mika's blue pop-up coupe) | Nissan 180SX | 4,540 × 1,690 × 1,290 mm | 2,475 mm | Nissan Heritage |
| granite (Junior's AWD sedan) | Subaru Impreza WRX GC8 | 4,340 × 1,690 × 1,405 mm | 2,520 mm | Encycarpedia, 1994 WRX saloon |
| boulder (Nim's muscle hardtop) | 1966 Pontiac GTO | 5,243 × 1,890 × 1,377 mm | 2,921 mm | Over-Drive 1966 Pontiac fact sheet |
| thistle (Orchid's rotary coupe) | Mazda RX-7 FC3S | 4,335 × 1,690 × 1,270 mm | 2,430 mm (not verified) | j-pn FC3S listing |

`development/tests/car-models.test.cjs` builds every body and checks these sizes. Triangle counts: about 9,000 to 9,600 per car for rivals and traffic, 10,400 to 11,900 for the player's car.

## Mini drift karts

In every home base your car becomes an open mini drift kart (`buildKart` in cars.js): tube frame, seat, roll hoop, wing, no roof, about 350 triangles. Only the kit panels take the car's look: its paint, pop-up or fixed lamps, and a full-width tail light. Kart handling (`kartSpec`): 16 PS, 190 kg, short gears, top speed about 29 m/s, 10 % less grip at the rear and 35 % quicker steering, so it slides easily in the spirit of FR Legends.

## Bayside Highway Patrol

Patrol cars now chase you (`pursuit` in game.js). Pass one above 130 km/h within 130 m and its lights come on. Pull 450 m clear to lose it (+150 CP), or get boxed in under about 30 km/h for two seconds and pay a 300 CP fine. No chases during timed laps, rival battles or in home bases. Tested in `tests/police.cjs`.

## Region bosses (confirmed by the owner)

Nim, East Bay (muscle hardtop) · Junior, Marin (AWD sedan) · Rin, Silicon Techville · Mika, Richmond and Vallejo.

## Not done yet

- A separate low-detail model for cars far away (rivals and traffic currently share the 9k-triangle build).
- Car handling retune toward CarX Street feel; kart wheels use the car's wheel builder at kart size.
- No in-game visual check: there was no browser here. Shapes were checked with an offline render of the meshes.
