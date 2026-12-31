// Makes the phone-sized copy of a downloaded car model that the game loads.
//   python3 tools/texture-colors.py models/source/car.glb > /tmp/colors.json
//   node tools/slim-model.cjs models/source/car.glb /tmp/colors.json models/car.glb
// What changes: the wheels (usually most of the triangles) become one small box per wheel, because the game
// draws its own spinning wheels there; badges and logos are removed; textures are reduced to one colour per
// material. Everything is baked into model space, so no node transforms are left. The licence and author stay
// in asset.extras, with a note of these changes (CC BY asks that changes are indicated).
const fs = require('fs'), vm = require('vm'), path = require('path');
const [src, colorsFile, out] = process.argv.slice(2);
if (!src || !out) { console.error('usage: node slim-model.cjs in.glb colors.json out.glb'); process.exit(1); }
const dev = path.join(__dirname, '..');
const c = {console, Buffer, TextDecoder, document:{createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})}, navigator:{}, matchMedia:()=>({matches:false}), devicePixelRatio:1, addEventListener(){}, localStorage:{getItem:()=>null,setItem(){}}};
c.window = c; vm.createContext(c);
for (const f of ['cars.js','data.js','engine.js','models.js']) vm.runInContext(fs.readFileSync(path.join(dev, f),'utf8'), c, {filename:f});
const M = vm.runInContext('CarModels', c);
const g = M.parse(new Uint8Array(fs.readFileSync(src))), J = g.json, colors = colorsFile ? JSON.parse(fs.readFileSync(colorsFile, 'utf8')) : {};
const tris = M.triangles(g, colors);
for (const t of tris) t.k = M.kind(t);

// axes: smallest extent is up, longest is length; wheels are found by quadrant
const ext = T => { const lo = [1e9,1e9,1e9], hi = [-1e9,-1e9,-1e9]; for (const t of T) for (const p of t.p) for (let k = 0; k < 3; k++){ lo[k] = Math.min(lo[k], p[k]); hi[k] = Math.max(hi[k], p[k]); } return {lo, hi, d:hi.map((h,k) => h - lo[k])}; };
const E = ext(tris), ax = [0,1,2].sort((a,b) => E.d[a] - E.d[b]), [up, wid, len] = ax, mid = E.lo.map((v,k) => (v + E.hi[k])/2);
const quad = t => { const m = [0,1,2].map(k => (t.p[0][k] + t.p[1][k] + t.p[2][k])/3); return (m[wid] > mid[wid] ? 'a' : 'b') + (m[len] > mid[len] ? 'f' : 'r'); };
const groups = {}; for (const t of tris) if (t.k === 'wheel') (groups[quad(t)] = groups[quad(t)] || []).push(t);
const boxes = Object.values(groups).map(ext).map(b => ({lo:b.lo.map(v => v - .03), hi:b.hi.map(v => v + .03), core:b}));
const inside = p => boxes.some(b => p.every((v,k) => v >= b.lo[k] && v <= b.hi[k]));
// a part that is mostly inside the tyres (rims, spokes, brakes) goes with the wheels as a whole
const byPart = {}; for (const t of tris){ const k = t.tag + '|' + t.mat, b = byPart[k] || (byPart[k] = {n:0, in:0}); b.n++; if (t.p.every(inside)) b.in++; }
const wheelPart = t => { const b = byPart[t.tag + '|' + t.mat]; return b.in >= .6*b.n; };
const keep = tris.filter(t => t.k !== 'drop' && t.k !== 'wheel' && !t.p.every(inside) && !wheelPart(t));

// group by part, dedupe vertices
const name = t => t.tag.replace(/\s+/g, ' ').replace(/sketchfab_model|root|gltf_scenerootnode|\.obj\.cleaner\.materialmerger\.gles(\.\d+)?(_\d+)?/g, '').replace(/\s+/g, ' ').trim();
const parts = new Map(); for (const t of keep){ const k = name(t) + '|' + t.mat; if (!parts.has(k)) parts.set(k, {name:name(t), mat:t.mat, tris:[]}); parts.get(k).tris.push(t); }
const mats = (J.materials || []).map((m, i) => { const p = m.pbrMetallicRoughness || {}, f = (p.baseColorFactor || [1,1,1,1]).slice(), tc = p.baseColorTexture && colors[p.baseColorTexture.index];
  if (tc) for (let k = 0; k < 3; k++) f[k] *= tc[k]; const o = {name:m.name || 'material' + i, pbrMetallicRoughness:{baseColorFactor:f.map(v => +v.toFixed(4)), metallicFactor:p.metallicFactor ?? 0, roughnessFactor:p.roughnessFactor ?? .6}};
  if (m.alphaMode) o.alphaMode = m.alphaMode; if (m.doubleSided) o.doubleSided = true; return o; });
const proxyMat = mats.push({name:'wheel_proxy_tire', pbrMetallicRoughness:{baseColorFactor:[.02,.02,.02,1]}}) - 1;
const bin = [], views = [], accessors = [], meshes = [], nodes = []; let off = 0;
const add = (arr, target) => { const b = Buffer.from(arr.buffer, arr.byteOffset, arr.byteLength); bin.push(b); views.push({buffer:0, byteOffset:off, byteLength:b.length, target}); off += b.length; const pad = (4 - off % 4) % 4; if (pad){ bin.push(Buffer.alloc(pad)); off += pad; } return views.length - 1; };
function prim(nameS, mat, P, N, I){
  const lo = [1e9,1e9,1e9], hi = [-1e9,-1e9,-1e9]; for (let i = 0; i < P.length; i += 3) for (let k = 0; k < 3; k++){ lo[k] = Math.min(lo[k], P[i+k]); hi[k] = Math.max(hi[k], P[i+k]); }
  const big = P.length/3 > 65535, idx = big ? new Uint32Array(I) : new Uint16Array(I);
  accessors.push({bufferView:add(new Float32Array(P), 34962), componentType:5126, count:P.length/3, type:'VEC3', min:lo, max:hi});
  const at = {POSITION:accessors.length - 1};
  if (N){ accessors.push({bufferView:add(new Float32Array(N), 34962), componentType:5126, count:N.length/3, type:'VEC3'}); at.NORMAL = accessors.length - 1; }
  accessors.push({bufferView:add(idx, 34963), componentType:big ? 5125 : 5123, count:I.length, type:'SCALAR'});
  meshes.push({name:nameS, primitives:[{attributes:at, indices:accessors.length - 1, material:mat}]}); nodes.push({name:nameS, mesh:meshes.length - 1}); }
let kept = 0;
for (const part of parts.values()){ const map = new Map(), P = [], N = [], I = [];
  for (const t of part.tris){ kept++; for (let k = 0; k < 3; k++){ const p = t.p[k], n = t.n ? t.n[k] : [0,1,0], l = Math.hypot(...n) || 1, key = p.map(v => v.toFixed(5)).join() + '/' + n.map(v => (v/l).toFixed(3)).join();
      let j = map.get(key); if (j === undefined){ j = P.length/3; map.set(key, j); P.push(...p); N.push(...n.map(v => v/l)); } I.push(j); } }
  prim(part.name, part.mat, P, N, I); }
// one box per wheel, where the tyre was, so the game knows wheel size and place
for (const b of boxes){ const [x0,y0,z0] = b.core.lo, [x1,y1,z1] = b.core.hi, P = [], I = [];
  for (const z of [z0,z1]) for (const y of [y0,y1]) for (const x of [x0,x1]) P.push(x,y,z);
  I.push(0,2,1, 1,2,3, 4,5,6, 5,7,6, 0,1,4, 1,5,4, 2,6,3, 3,6,7, 0,4,2, 2,4,6, 1,3,5, 3,7,5); prim('wheel_proxy tire', proxyMat, P, null, I); }
const extras = {...(J.asset && J.asset.extras || {}), changes:'Slimmed for Midnight Extreme: wheels replaced by placeholder boxes (the game draws its own), badges and logos removed, textures reduced to one colour per material, node transforms baked in.'};
const json = {asset:{version:'2.0', generator:'midnight-extreme slim-model.cjs', extras}, scene:0, scenes:[{nodes:nodes.map((_, i) => i)}], nodes, meshes, materials:mats, accessors, bufferViews:views, buffers:[{byteLength:off}]};
let js = Buffer.from(JSON.stringify(json)); js = Buffer.concat([js, Buffer.alloc((4 - js.length % 4) % 4, 0x20)]);
const B = Buffer.concat(bin), head = Buffer.alloc(12); head.writeUInt32LE(0x46546C67, 0); head.writeUInt32LE(2, 4); head.writeUInt32LE(12 + 8 + js.length + 8 + B.length, 8);
const chunk = (t, b) => { const h = Buffer.alloc(8); h.writeUInt32LE(b.length, 0); h.writeUInt32LE(t, 4); return Buffer.concat([h, b]); };
fs.writeFileSync(out, Buffer.concat([head, chunk(0x4E4F534A, js), chunk(0x004E4942, B)]));
console.log(`${path.basename(src)}: ${tris.length} tris -> ${kept} kept + ${boxes.length} wheel boxes; ${(fs.statSync(src).size/1e6).toFixed(1)} MB -> ${(fs.statSync(out).size/1e6).toFixed(2)} MB`);
