# Garage tools

- `strip-textures.py in.glb out.glb`: drops textures and UVs from a part (everything is cel-shaded).
- Slim a part: `npx gltfpack -i plain.glb -o parts/name.glb -cc -si RATIO -se 0.05` (add `-sa` for big cuts). Targets: wheels 3.5k triangles, seats 6k, steering 4k, brakes 8k, engines 16k.
- `preview.mjs DIR OUT.png SPOT [W H]`: renders the garage offline (three 0.152 + headless-gl under xvfb-run) to compare with the concept art. Needs `three@0.152.2 canvas gl pngjs` installed next to it.
