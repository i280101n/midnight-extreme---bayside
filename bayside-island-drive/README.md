# Bayside Island Drive

The playable Bayside island drive build, added exactly as it came in Jonathan's zip (Bayside-island-drive.zip) on Jan 2, 2027, so everyone can work from it. Open `index.html` to run it. The zip copy is kept unchanged on `integration/bayside-demo-v2`. Work on top of it goes on `integration/bayside-demo-v2.1`.

## The garage car menu is dev mode

The current garage menu (the Cars tab with Buy and Drive buttons, plus the Parts and Setup tabs) is the **dev mode menu**. We keep it for R&D on the cars: testing models, cel shading, ink lines, stats and tuning.

It is not the final way players get cars. Once Bayside Motors in the 369 custom shop (the hangar on Pier 30) is fully built out, these menus move into that in-world shop, and this menu stays as dev mode only.

So when you work on cars, keep the car data (`data.js` CARS, `models.js` LIST) separate from the menu code in `game.js`, so it can move into the shop without rewriting.
