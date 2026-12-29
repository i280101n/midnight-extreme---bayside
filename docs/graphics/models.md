# Vehicle source inventory

[Body profiles and material masks](../../development/cars.js) generate the cars at runtime. Dimensions below are nominal design values in metres from BODY.g, before mesh scaling and customization. Wheelbase is the front axle position minus the rear axle position. [Wheels and truck](../../development/engine.js) are generated separately. [Vehicle data](../../development/data.js) controls gameplay assignments. [Art](../../development/art) contains the original character and engine images.

| Model ID | Group | Length | Width | Height | Wheelbase | Wheel radius |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| sable | Other body | 4.52 | 1.76 | 1.27 | 2.55 | 0.32 |
| thistle | Other body | 4.32 | 1.70 | 1.26 | 2.44 | 0.32 |
| boulder | Other body | 5.04 | 1.92 | 1.36 | 2.98 | 0.34 |
| kestrel | Other body | 4.47 | 1.75 | 1.26 | 2.54 | 0.32 |
| button | Other body | 3.32 | 1.48 | 1.20 | 2.14 | 0.28 |
| tanuki | Other body | 4.16 | 1.64 | 1.31 | 2.40 | 0.31 |
| pepper | Other body | 3.96 | 1.70 | 1.38 | 2.46 | 0.31 |
| sparrow | Other body | 3.90 | 1.67 | 1.20 | 2.30 | 0.29 |
| marlow | Other body | 4.20 | 1.76 | 1.20 | 2.52 | 0.31 |
| otter | Other body | 4.72 | 1.74 | 1.47 | 2.68 | 0.32 |
| lantern | Other body | 4.50 | 1.75 | 1.26 | 2.56 | 0.32 |
| dorado | Other body | 4.60 | 1.79 | 1.36 | 2.66 | 0.33 |
| adler | Other body | 4.32 | 1.68 | 1.37 | 2.56 | 0.31 |
| magpie | Other body | 4.35 | 1.72 | 1.30 | 2.56 | 0.31 |
| granite | Other body | 4.40 | 1.76 | 1.40 | 2.56 | 0.33 |
| koi | Other body | 4.28 | 1.78 | 1.20 | 2.56 | 0.31 |
| mako | Other body | 4.40 | 1.80 | 1.15 | 2.60 | 0.31 |
| regent | Other body | 4.98 | 1.86 | 1.42 | 2.92 | 0.33 |
| strasse | Other body | 4.80 | 1.83 | 1.43 | 2.88 | 0.33 |
| heron | Other body | 4.35 | 1.76 | 1.22 | 2.54 | 0.32 |
| bison | Other body | 4.60 | 1.90 | 1.27 | 2.68 | 0.33 |
| falke | Other body | 4.22 | 1.80 | 1.30 | 2.36 | 0.33 |
| ronin | Other body | 4.62 | 1.84 | 1.35 | 2.74 | 0.33 |
| comet | Other body | 4.55 | 1.86 | 1.26 | 2.66 | 0.33 |
| osprey | Other body | 4.48 | 1.87 | 1.13 | 2.68 | 0.32 |
| kaiju | Other body | 4.70 | 1.94 | 1.38 | 2.78 | 0.35 |
| mame | Traffic | 3.29 | 1.39 | 1.43 | 2.08 | 0.27 |
| kumo | Traffic | 3.32 | 1.40 | 1.84 | 2.00 | 0.27 |
| tobi | Traffic | 3.31 | 1.40 | 1.76 | 2.00 | 0.27 |
| vale | Traffic | 4.53 | 1.71 | 1.38 | 2.60 | 0.31 |
| cedar | Traffic | 4.23 | 1.68 | 1.40 | 2.44 | 0.31 |
| estate | Traffic | 4.85 | 1.82 | 1.44 | 2.80 | 0.32 |
| unit12 | Patrol | 5.25 | 1.96 | 1.46 | 2.94 | 0.34 |
| unit07 | Patrol | 4.56 | 1.80 | 1.34 | 2.60 | 0.33 |
| tempest | Other body | 4.50 | 2.00 | 1.10 | 2.56 | 0.34 |
| fox50 | Civilian muscle | 4.56 | 1.76 | 1.34 | 2.55 | 0.32 |
| chevelle72 | Civilian muscle | 5.02 | 1.92 | 1.35 | 2.79 | 0.34 |

The original 35 profiles plus two new racing variants total 37. These interpretations reuse Unit 07 and Boulder geometry respectively. Both are zero CP demo choices with provisional game stats. Run `python tests/muscle.py` to verify ownership and duel entry.

[Mustang garage](fox50.jpg) · [Mustang race](fox50-race.jpg) · [Chevelle garage](chevelle72.jpg) · [Chevelle race](chevelle72-race.jpg)
