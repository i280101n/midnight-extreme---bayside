// Offline render of the garage for side-by-side checks with the concept art (three 0.152 + headless-gl, WebGL1).
import * as T from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import {createCanvas} from 'canvas';
import createGL from 'gl';
import fs from 'fs';
import {PNG} from 'pngjs';
const dir = process.argv[2], out = process.argv[3], view = process.argv[4] || 'shop', Wd = +(process.argv[5]||1280), Ht = +(process.argv[6]||720);
const {buildGarage, placePart, PARTS} = await import(dir + '/scene.js');
const gl = createGL(Wd, Ht, {preserveDrawingBuffer:true, antialias:true});
const cv = {width:Wd, height:Ht, style:{}, addEventListener(){}, removeEventListener(){}, getContext:() => gl};
const r = new T.WebGLRenderer({canvas:cv, context:gl, antialias:true}); r.useLegacyLights = false; r.outputColorSpace = T.SRGBColorSpace; r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.35; r.setSize(Wd, Ht, false);
const G = buildGarage(T, {canvas:(w,h) => createCanvas(w,h), mergeGeometries});
G.scene.traverse(o => { const m = o.material; if (m && m.map && m.map.isCanvasTexture){ const c = m.map.image, d = c.getContext('2d').getImageData(0,0,c.width,c.height);
  const flip = new Uint8Array(d.data.length), row = c.width*4; for (let y = 0; y < c.height; y++) flip.set(d.data.subarray(y*row, (y+1)*row), (c.height-1-y)*row);
  const t = new T.DataTexture(flip, c.width, c.height, T.RGBAFormat); t.colorSpace = T.SRGBColorSpace; t.wrapS = m.map.wrapS; t.wrapT = m.map.wrapT; t.repeat.copy(m.map.repeat); t.magFilter = T.LinearFilter; t.minFilter = T.LinearFilter; t.needsUpdate = true; m.map = t; } });
await MeshoptDecoder.ready; const L = new GLTFLoader(); L.setMeshoptDecoder(MeshoptDecoder);
for (const [kind, names] of Object.entries(PARTS)){ const slots = G.slots[kind]; for (let i = 0; i < slots.length; i++){ const n = names[i % names.length]; const buf = fs.readFileSync(dir + '/parts/' + n + '.glb');
  const g = await new Promise((res, rej) => L.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength), '', res, rej)); G.scene.add(placePart(T, g.scene, slots[i], G.toon, kind, mergeGeometries, G.ink)); } }
const s = G.spots.find(s => s.id === view) || G.spots[0];
const cam = new T.PerspectiveCamera(Wd/Ht < .8 ? 74 : Wd/Ht < 1.2 ? 64 : 52, Wd/Ht, .1, 200); const tall = Wd/Ht < .8 && s.camP; cam.position.set(...(tall ? s.camP : s.cam)); cam.lookAt(...(tall ? s.atP : s.at));
r.render(G.scene, cam);
const px = new Uint8Array(Wd*Ht*4); gl.readPixels(0, 0, Wd, Ht, gl.RGBA, gl.UNSIGNED_BYTE, px);
const png = new PNG({width:Wd, height:Ht}); for (let y = 0; y < Ht; y++) for (let x = 0; x < Wd*4; x++) png.data[y*Wd*4 + x] = px[(Ht-1-y)*Wd*4 + x];
fs.writeFileSync(out, PNG.sync.write(png)); console.log('wrote', out, 'calls', r.info.render.calls, 'tris', r.info.render.triangles);
