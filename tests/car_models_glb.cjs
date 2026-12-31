// The real-car-model loader: builds a small car-shaped .glb in memory (Z-up, nose pointing the wrong way,
// wrong size) and checks that models.js turns it into a game car at real size, nose forward, wheels found.
const assert = require('node:assert/strict'), fs = require('node:fs'), vm = require('node:vm');
const c = {console, Buffer, TextDecoder, document:{createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})}, navigator:{}, matchMedia:()=>({matches:false}), devicePixelRatio:1, addEventListener(){}, localStorage:{getItem:()=>null,setItem(){}}};
c.window = c; vm.createContext(c);
for (const f of ['cars.js','data.js','engine.js','models.js']) vm.runInContext(fs.readFileSync('development/'+f,'utf8'), c, {filename:f});
const M = vm.runInContext('CarModels', c), BODY = vm.runInContext('BODY', c);

// box helper -> positions + indices; model units: x = length (nose at -x), y = width, z = up, total length 2
const boxes = [], add = (name, mat, x0,y0,z0,x1,y1,z1) => boxes.push({name, mat, b:[x0,y0,z0,x1,y1,z1]});
add('Body', 0, -1,-.38,.12, 1,.38,.45); add('Cabin_window', 1, -.3,-.32,.45, .45,.32,.62);
add('TailLight_L_lens', 2, .98,.2,.3, 1.02,.33,.38); add('TailLight_R_lens', 2, .98,-.33,.3, 1.02,-.2,.38);
for (const [n,x,y] of [['Wheel_FL',-.62,.36],['Wheel_FR',-.62,-.36],['Wheel_RL',.62,.36],['Wheel_RR',.62,-.36]]) add(n, 3, x-.14,y-.05,0, x+.14,y+.05,.28);
const mats = [{name:'CarPaint', pbrMetallicRoughness:{baseColorFactor:[.8,.1,.1,1]}}, {name:'Glass', alphaMode:'BLEND', pbrMetallicRoughness:{baseColorFactor:[.1,.1,.1,.3]}}, {name:'Lights_Red', pbrMetallicRoughness:{baseColorFactor:[1,0,0,1]}}, {name:'Tyre', pbrMetallicRoughness:{baseColorFactor:[.05,.05,.05,1]}}];
const chunks = [], views = [], accessors = [], meshes = [], nodes = []; let off = 0;
const push = (arr, target) => { const b = Buffer.from(arr.buffer); chunks.push(b); views.push({buffer:0, byteOffset:off, byteLength:b.length, target}); off += b.length; while (off % 4){ chunks.push(Buffer.alloc(1)); off++; } return views.length-1; };
for (const bx of boxes){ const [x0,y0,z0,x1,y1,z1] = bx.b, P = []; for (const z of [z0,z1]) for (const y of [y0,y1]) for (const x of [x0,x1]) P.push(x,y,z);
  const I = [0,2,1, 1,2,3, 4,5,6, 5,7,6, 0,1,4, 1,5,4, 2,6,3, 3,6,7, 0,4,2, 2,4,6, 1,3,5, 3,7,5];
  const pv = push(new Float32Array(P), 34962), iv = push(new Uint16Array(I), 34963);
  accessors.push({bufferView:pv, componentType:5126, count:8, type:'VEC3', min:[x0,y0,z0], max:[x1,y1,z1]}); accessors.push({bufferView:iv, componentType:5123, count:I.length, type:'SCALAR'});
  meshes.push({name:bx.name, primitives:[{attributes:{POSITION:accessors.length-2}, indices:accessors.length-1, material:bx.mat}]}); nodes.push({name:bx.name, mesh:meshes.length-1}); }
// a root node that scales everything by 1.5, like an export in other units
nodes.push({name:'Root', scale:[1.5,1.5,1.5], children:boxes.map((_,i) => i)});
const json = {asset:{version:'2.0', extras:{title:'Test Coupe', author:'Someone (https://example.com/someone)', license:'CC-BY-4.0 (http://creativecommons.org/licenses/by/4.0/)'}}, scene:0, scenes:[{nodes:[nodes.length-1]}], nodes, meshes, materials:mats, accessors, bufferViews:views, buffers:[{byteLength:off}]};
let js = Buffer.from(JSON.stringify(json)); js = Buffer.concat([js, Buffer.alloc((4 - js.length % 4) % 4, 0x20)]); const bin = Buffer.concat(chunks);
const head = Buffer.alloc(12); head.writeUInt32LE(0x46546C67,0); head.writeUInt32LE(2,4); head.writeUInt32LE(12 + 8 + js.length + 8 + bin.length, 8);
const ch = (t, b) => { const h = Buffer.alloc(8); h.writeUInt32LE(b.length,0); h.writeUInt32LE(t,4); return Buffer.concat([h,b]); };
const glb = Buffer.concat([head, ch(0x4E4F534A, js), ch(0x004E4942, bin)]);

const g = M.parse(new Uint8Array(glb)), tris = M.triangles(g);
assert.equal(tris.length, boxes.length*12);
const L = BODY.sable.g[0], car = M.build(tris, L, {});
assert(Math.abs(car.L - L) < 1e-6, 'scaled to the real length');
assert(car.W < car.L && car.H < car.W, 'width and height come out on the right axes');
assert.equal(car.tris, (boxes.length - 4)*12, 'model wheels are left out; the game draws its own');
const d = car.mesh.d, at = (i, k) => d[i*12 + k];
let tailZ = 0, n = 0, paint = 0, glass = 0, minY = 1e9;
for (let i = 0; i < d.length/12; i++){ const m = at(i,9); minY = Math.min(minY, at(i,1)); if (m === 8){ tailZ += at(i,2); n++; } if (m === 5) paint++; if (m === 6) glass++; }
assert(n > 0 && tailZ/n < 0, 'tail lamps end up at the back (nose is +z)');
assert(paint > 0 && glass > 0, 'paint and glass parts found');
assert(car.wz[1] > 0 && car.wz[0] < 0, 'front axle ahead, rear behind');
assert(Math.abs(car.wz[1] - (.62+.01)*L/2.02) < .02 && Math.abs(car.r - .14*L/2.02) < .01, 'wheel position and size match the model');
assert(car.wx > 0 && car.wx < car.W/2, 'track width sits inside the body');
assert(Math.abs(minY - .12*L/2.02) < 1e-6, 'body sits at its real ride height');
assert.equal(M.credits().length, 0);
const text = (() => { const x = g.json.asset.extras; return `“${x.title}” by ${x.author.replace(/\(.*?\)|https?:\S+/g,'').trim()}, ${x.license.replace(/\(.*?\)|https?:\S+/g,'').trim()}`; })();
assert.equal(text, '“Test Coupe” by Someone, CC-BY-4.0');
// every model that is switched on: file in the repo, CC credit on record, a phone-sized car at real length
const credits = fs.readFileSync('CREDITS.md', 'utf8');
for (const [id, L0] of Object.entries(M.LIST)) if (L0.on){
  assert(fs.existsSync('development/' + L0.file), L0.file + ' is in the repo');
  assert(L0.credit && credits.includes(L0.credit), id + ' credit line is in CREDITS.md word for word');
  const gg = M.parse(new Uint8Array(fs.readFileSync('development/' + L0.file))), x = gg.json.asset.extras || {};
  assert(/CC-BY|CC0/i.test(x.license || ''), id + ' licence in the file allows use with credit');
  const k = M.build(M.triangles(gg), BODY[id].g[0], L0);
  assert(Math.abs(k.L - BODY[id].g[0]) < 1e-6 && k.tris < 30000, id + ' at real length and under 30k triangles');
  assert(k.wz[1] - k.wz[0] > 2.2 && k.wz[1] - k.wz[0] < 2.8 && k.r > .27 && k.r < .37, id + ' wheelbase and wheel size are car-like');
  let hz = 0, hn = 0, tz = 0, tn = 0; const D = k.mesh.d; for (let i = 0; i < D.length; i += 12){ if (D[i+9] === 1){ hz += D[i+2]; hn++; } if (D[i+9] === 8){ tz += D[i+2]; tn++; } }
  assert(hn && tn && hz/hn > 0 && tz/tn < 0, id + ' headlamps at the front, tail lamps at the back');
  console.log(' ', id, L0.file, k.tris, 'tris, wheelbase', (k.wz[1]-k.wz[0]).toFixed(2), 'm');
}
console.log('car models: glb loader PASS', car.tris, 'tris, L', car.L.toFixed(2), 'W', car.W.toFixed(2), 'H', car.H.toFixed(2), 'wheels', car.wz.map(v=>v.toFixed(2)).join('/'), 'r', car.r.toFixed(2));
