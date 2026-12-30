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

## Not done yet

- A separate low-detail model for cars far away (rivals and traffic currently share the 9k-triangle build).
- Mini drift karts (open, no roof, car-style body kit panels), police pursuit when speeding, CarX-style handling retune, FR Legends-style kart handling.
- No in-game visual check: there was no browser here. Shapes were checked with an offline render of the meshes.
