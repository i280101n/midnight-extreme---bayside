// Real car models: loads glTF 2.0 files (.glb, or .gltf with embedded buffers) into the engine's car format.
// Only files with a licence that allows use in a game go here (CC0 or CC BY), and every CC BY model is credited
// on screen. A model replaces the hand-built body of one car id; the game keeps its own spinning wheels,
// paint tint, lights and handling. Textures are not drawn: each material is reduced to one colour, so badges
// and logos baked into a texture never show.
const CarModels = (() => {
  // id: game car id. file: path under development/. on: false until the file is actually in the repo.
  // credit: shown on screen when the model is in use (the file's own title/author/licence win when present).
  const LIST = {
    // The player's Sileighty for now (a Silvia front on a 180SX body, like Tetsu's). Its nose already points to +z.
    // models/sil80.glb is the slimmed copy (tools/slim-model.cjs); the original download is kept in models/source/.
    sable: {file:'models/sil80.glb', on:true, yaw:0,
      credit:'"Nissan Sil80 (NIGHTRIDE.pl)" (https://skfb.ly/pqFEv) by Kr8ndall is licensed under Creative Commons Attribution (http://creativecommons.org/licenses/by/4.0/).'},
    // The cast's cars, from the poster list. The NC ones are for private testing only: replace them before anything is sold.
    kestrel: {file:'models/kestrel.glb', on:true, // Mika's 180SX
      credit:'"2013 Rocket Bunny V2 - Nissan S13 240SX / 180SX" (https://sketchfab.com/3d-models/2013-rocket-bunny-v2-nissan-s13-240sx-180sx-51eae60217934736887dcf016cde8903) by Ddiaz Design is licensed under CC BY-NC-SA 4.0 (http://creativecommons.org/licenses/by-nc-sa/4.0/). Modified.'},
    koi: {file:'models/koi.glb', on:true, // Sora's FD
      credit:'"Mazda RX-7 duck wing 2013" (https://sketchfab.com/3d-models/mazda-rx-7-duck-wing-2013-989ec64d20434716a9ebb6ea1caa0767) by vecarz is licensed under CC BY-NC-SA 4.0 (http://creativecommons.org/licenses/by-nc-sa/4.0/). Modified.'},
    adler: {file:'models/adler.glb', on:true, // Kay's E36
      credit:'"BMW E36 M3" (https://sketchfab.com/3d-models/bmw-e36-m3-762b90efd3dc413cb61c3e3c8097b8ac) by Martin Trafas is licensed under CC BY 4.0 (http://creativecommons.org/licenses/by/4.0/). Modified.'},
    dorado: {file:'models/dorado.glb', on:true, // Rin's R32
      credit:'"Nissan Skyline (R32) GT-R" (https://sketchfab.com/3d-models/nissan-skyline-r32-gt-r-8810e677eca543a6b840cf67dd064aa4) by Lexyc16 is licensed under CC BY-NC 4.0 (http://creativecommons.org/licenses/by-nc/4.0/). Modified.'},
    tanuki: {file:'models/tanuki.glb', on:true, // Hannah, stand-in until her AE86 is in
      credit:'"2000 Honda Civic Type R EK9" (https://sketchfab.com/3d-models/2000-honda-civic-type-r-ek9-4012706636b843d49ad3974af8fba593) by Ddiaz Design is licensed under CC BY-NC-SA 4.0 (http://creativecommons.org/licenses/by-nc-sa/4.0/). Modified.'},
    lantern: {file:'models/lantern.glb', on:true, // Akari, stand-in until her S14 is in
      credit:'"2015 Pandem BMW E46 M3 with Duckbill" (https://sketchfab.com/3d-models/2015-pandem-bmw-e46-m3-with-duckbill-afbb5b4d6d5146e0a24726f99a8b42d2) by Ddiaz Design is licensed under CC BY 4.0 (http://creativecommons.org/licenses/by/4.0/). Modified.'},
    thistle: {file:'models/thistle.glb', on:true, r:.305, // Orchid, stand-in until her S15 is in
      credit:'"Mazda RX-7 FC3S (Akagi White Comet) [remake]" (https://sketchfab.com/3d-models/mazda-rx-7-fc3s-akagis-white-comet-remake-de2dd3c49fc8467aa8af0ec934a40c15) by Myedsu is licensed under CC BY 4.0 (http://creativecommons.org/licenses/by/4.0/). Modified.'},
    granite: {file:'models/granite.glb', on:true, // Junior, stand-in until his GC8 is in
      credit:'"Nissan Skyline R34 GT-R" (https://sketchfab.com/3d-models/nissan-skyline-r34-gt-r-ff8fb2251dfa4bb9979e7022c5a6666c) by Lexyc16 is licensed under CC BY 4.0 (http://creativecommons.org/licenses/by/4.0/). Modified.'},
    boulder: {file:'models/boulder.glb', on:true, // Nim's Chevelle
      credit:'"1970 Chevrolet Chevelle SS 454" (https://sketchfab.com/3d-models/1970-chevrolet-chevelle-ss-454-b848e9a2e11540ecb205019c8780b3cc) by OUTPISTON is licensed under CC BY-NC-SA 4.0 (http://creativecommons.org/licenses/by-nc-sa/4.0/). Modified.'}
  };
  const done = {}, failed = {};

  // ---- file parsing -------------------------------------------------------------------------------------
  function parse(data){
    const u8 = data instanceof Uint8Array ? data : new Uint8Array(data), dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
    if (u8.length >= 12 && dv.getUint32(0, true) === 0x46546C67){ // 'glTF'
      let o = 12, json = null, bin = null;
      while (o + 8 <= u8.length){ const len = dv.getUint32(o, true), type = dv.getUint32(o + 4, true), body = u8.subarray(o + 8, o + 8 + len);
        if (type === 0x4E4F534A) json = JSON.parse(new TextDecoder().decode(body)); else if (type === 0x004E4942) bin = body; o += 8 + len + ((4 - len % 4) % 4); }
      if (!json) throw new Error('GLB has no JSON chunk');
      return {json, buffers:(json.buffers||[]).map((b, i) => i === 0 && !b.uri ? bin : dataUri(b.uri))};
    }
    const json = JSON.parse(new TextDecoder().decode(u8));
    return {json, buffers:(json.buffers||[]).map(b => dataUri(b.uri))};
  }
  function dataUri(uri){
    if (!uri || !uri.startsWith('data:')) throw new Error('Only .glb or .gltf with embedded buffers can load here');
    const b64 = uri.slice(uri.indexOf(',') + 1), s = typeof atob === 'function' ? atob(b64) : Buffer.from(b64, 'base64').toString('binary'), u = new Uint8Array(s.length);
    for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u;
  }
  const SIZE = {SCALAR:1, VEC2:2, VEC3:3, VEC4:4, MAT4:16}, ARR = {5120:Int8Array, 5121:Uint8Array, 5122:Int16Array, 5123:Uint16Array, 5125:Uint32Array, 5126:Float32Array};
  const NORM = {5120:127, 5121:255, 5122:32767, 5123:65535};
  function read(g, i){
    const a = g.json.accessors[i], n = SIZE[a.type], T = ARR[a.componentType], out = new Float32Array(a.count*n);
    if (a.bufferView === undefined) return {v:out, n};
    const bv = g.json.bufferViews[a.bufferView], buf = g.buffers[bv.buffer], es = T.BYTES_PER_ELEMENT, stride = bv.byteStride || n*es, base = buf.byteOffset + (bv.byteOffset||0) + (a.byteOffset||0);
    const dv = new DataView(buf.buffer), get = {5120:'getInt8', 5121:'getUint8', 5122:'getInt16', 5123:'getUint16', 5125:'getUint32', 5126:'getFloat32'}[a.componentType], k = a.normalized ? NORM[a.componentType] : 0;
    for (let e = 0; e < a.count; e++) for (let c = 0; c < n; c++){ const v = dv[get](base + e*stride + c*es, true); out[e*n + c] = k ? Math.max(v/k, -1) : v; }
    return {v:out, n};
  }
  const mul = (a, b) => { const o = new Array(16); for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++){ let s = 0; for (let k = 0; k < 4; k++) s += a[k*4 + r]*b[c*4 + k]; o[c*4 + r] = s; } return o; };
  function local(n){
    if (n.matrix) return n.matrix.slice();
    const [x,y,z,w] = n.rotation || [0,0,0,1], [sx,sy,sz] = n.scale || [1,1,1], [tx,ty,tz] = n.translation || [0,0,0];
    return [(1-2*(y*y+z*z))*sx, 2*(x*y+z*w)*sx, 2*(x*z-y*w)*sx, 0, 2*(x*y-z*w)*sy, (1-2*(x*x+z*z))*sy, 2*(y*z+x*w)*sy, 0, 2*(x*z+y*w)*sz, 2*(y*z-x*w)*sz, (1-2*(x*x+y*y))*sz, 0, tx, ty, tz, 1];
  }
  // every triangle in the default scene, in world space, with the names that say what part it is
  function triangles(g, colors = {}){
    const J = g.json, out = [], scene = J.scenes ? J.scenes[J.scene || 0] : {nodes:(J.nodes||[]).map((_, i) => i)};
    const walk = (i, M, names) => { const n = J.nodes[i], W = mul(M, local(n)), nm = names + ' ' + (n.name || '');
      if (n.mesh !== undefined){ const me = J.meshes[n.mesh];
        for (const pr of me.primitives){ if ((pr.mode ?? 4) !== 4 || pr.attributes.POSITION === undefined) continue;
          const mat = J.materials && pr.material !== undefined ? J.materials[pr.material] : {}, pbr = mat.pbrMetallicRoughness || {}, f = pbr.baseColorFactor || [1,1,1,1];
          const tc = pbr.baseColorTexture && colors[pbr.baseColorTexture.index], col = tc ? [f[0]*tc[0], f[1]*tc[1], f[2]*tc[2]] : f.slice(0, 3);
          const P = read(g, pr.attributes.POSITION).v, N = pr.attributes.NORMAL !== undefined ? read(g, pr.attributes.NORMAL).v : null, I = pr.indices !== undefined ? read(g, pr.indices).v : null;
          const C = pr.attributes.COLOR_0 !== undefined ? read(g, pr.attributes.COLOR_0) : null;
          const tag = (nm + ' ' + (me.name || '') + ' ' + (mat.name || '')).toLowerCase(), clear = mat.alphaMode === 'BLEND' && f[3] < .8;
          const xf = (j, w) => { const x = P[j*3], y = P[j*3+1], z = P[j*3+2]; return [W[0]*x + W[4]*y + W[8]*z + W[12]*w, W[1]*x + W[5]*y + W[9]*z + W[13]*w, W[2]*x + W[6]*y + W[10]*z + W[14]*w]; };
          const cnt = I ? I.length : P.length/3;
          for (let t = 0; t + 2 < cnt; t += 3){ const ids = [0,1,2].map(k => I ? I[t+k] : t+k), p = ids.map(j => xf(j, 1));
            let c = col; if (C){ const j = ids[0]; c = [col[0]*C.v[j*C.n], col[1]*C.v[j*C.n+1], col[2]*C.v[j*C.n+2]]; }
            out.push({mat:pr.material, p, n:N ? ids.map(j => { const x = N[j*3], y = N[j*3+1], z = N[j*3+2]; return [W[0]*x + W[4]*y + W[8]*z, W[1]*x + W[5]*y + W[9]*z, W[2]*x + W[6]*y + W[10]*z]; }) : null, tag, col:c, clear}); } } }
      for (const k of n.children || []) walk(k, W, nm); };
    const I4 = [1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1];
    for (const i of scene.nodes || []) walk(i, I4, '');
    return out;
  }

  // ---- turning a model into a game car ------------------------------------------------------------------
  // what each part is, from its node, mesh and material names. Badges and logos are left out (carmaker trademarks).
  const RX = {drop:/logo|badge|emblem/, wheel:/wheel|tire|tyre|\brims?\b|brake.?disc|rotor|caliper/, lamp:/light|lamp/, lens:/glass|lens|brake/, amber:/blinker|indicator|turn.?sig/,
    glass:/glass|window|windshield|windscreen|_win$|\bwin$/, paint:/paint/, body:/body|exterior|shell/, trim:/chrome|plastic|black|frame|win|glass|focus|mirror|trim|rubber|int/};
  const kind = t => RX.drop.test(t.tag) ? 'drop' : RX.wheel.test(t.tag) ? 'wheel' : RX.amber.test(t.tag) ? 'amber' : RX.lamp.test(t.tag) && (t.clear || RX.lens.test(t.tag)) ? 'lamp'
    : t.clear || RX.glass.test(t.tag) ? 'glass' : RX.paint.test(t.tag) ? 'body' : 'other';
  const lum = c => .3*c[0] + .6*c[1] + .1*c[2];
  const area = t => { const a = t.p[0], b = t.p[1], c = t.p[2], u = [b[0]-a[0], b[1]-a[1], b[2]-a[2]], v = [c[0]-a[0], c[1]-a[1], c[2]-a[2]]; return Math.hypot(u[1]*v[2]-u[2]*v[1], u[2]*v[0]-u[0]*v[2], u[0]*v[1]-u[1]*v[0])/2; };

  // Tidies the bodywork around the wheels. These light copies of the models are coarse there: the dark liner under the
  // panels pokes through the paint, and ragged fender corners hang across the wheel.
  function cleanArches(T, wz, wx, wf, r){
    const near = (p, k) => wz.some(z0 => Math.hypot(p[1] - r, p[2] - z0) < r*k), G = .1, bins = new Map(), key = (s, y, z) => s + ',' + y + ',' + z;
    for (const t of T) if (t.k === 'body'){ const s = t.p[0][0] + t.p[1][0] + t.p[2][0] > 0 ? 1 : -1; if (!t.p.every(p => p[0]*s > .35)) continue; const Y = t.p.map(p => Math.floor(p[1]/G)), Z = t.p.map(p => Math.floor(p[2]/G));
      for (let y = Math.min(...Y); y <= Math.max(...Y); y++) for (let z = Math.min(...Z); z <= Math.max(...Z); z++){ const k = key(s, y, z); let b = bins.get(k); if (!b) bins.set(k, b = []); b.push(t); } }
    // how far out the paint is at this height and length, on this side
    const paint = (p, s) => { let best = null; for (const t of bins.get(key(s, Math.floor(p[1]/G), Math.floor(p[2]/G))) || []){ const [a,b,c] = t.p, d = (b[1]-c[1])*(a[2]-c[2]) + (c[2]-b[2])*(a[1]-c[1]); if (Math.abs(d) < 1e-9) continue;
        const u = ((b[1]-c[1])*(p[2]-c[2]) + (c[2]-b[2])*(p[1]-c[1]))/d, v = ((c[1]-a[1])*(p[2]-c[2]) + (a[2]-c[2])*(p[1]-c[1]))/d, w = 1 - u - v; if (u < -.06 || v < -.06 || w < -.06) continue;
        const x = Math.abs(u*a[0] + v*b[0] + w*c[0]); if (best === null || x > best) best = x; } return best; };
    const dark = t => t.k === 'other' && lum(t.col) < .12, out = [];
    const R = r*1.05, cy = r + .035;
    // Cut long edges near an arch so it can follow the circle. The choice depends on the edge alone, so both panels that
    // share an edge cut it at the same spot and no seam opens between them.
    const cut = (a, b) => { const l = Math.hypot(a[0]-b[0], a[1]-b[1], a[2]-b[2]); if (l < .075 || Math.min(Math.abs(a[0]), Math.abs(b[0])) < wx - .32) return 0;
      for (const z0 of wz){ const dy = b[1]-a[1], dz = b[2]-a[2], u = Math.max(0, Math.min(1, ((cy-a[1])*dy + (z0-a[2])*dz)/(dy*dy + dz*dz || 1))), q = Math.hypot(a[1]+dy*u-cy, a[2]+dz*u-z0); if (q < R*1.02 && Math.max(Math.hypot(a[1]-cy, a[2]-z0), Math.hypot(b[1]-cy, b[2]-z0)) > R*.55) return l; } return 0; };
    const mid = (a, b) => a.map((v, k) => (v + b[k])/2);
    const split = (t, n) => { const e = [0,1,2].map(i => cut(t.p[i], t.p[(i+1)%3])), m = Math.max(...e); if (!m || !n){ out.push(t); return; } const i = e.indexOf(m), j = (i+1)%3, h = (i+2)%3, c = mid(t.p[i], t.p[j]), q = t.n && mid(t.n[i], t.n[j]);
      split({...t, p:[t.p[i], c, t.p[h]], n:t.n && [t.n[i], q, t.n[h]]}, n-1); split({...t, p:[c, t.p[j], t.p[h]], n:t.n && [q, t.n[j], t.n[h]]}, n-1); };
    for (const t of T) t.k === 'body' || t.k === 'other' ? split(t, 12) : out.push(t);
    for (const t of out){ if (t.k !== 'body' && t.k !== 'other') continue;
      if (dark(t) && t.p.some(p => near(p, 2.1) || p[1] < .42)) t.p = t.p.map(p => { const s = p[0] > 0 ? 1 : -1, x = Math.abs(p[0]); if (x < .45) return p; const f = paint(p, s); return f !== null && x > f - .05 && x < f + .14 ? [s*(f - .05), p[1], p[2]] : p; });
      const p0 = t.p; t.p = t.p.map(p => { const x = Math.abs(p[0]); for (const z0 of wz){ if (x < (z0 > 0 ? wf : wx) - .2) continue; const y = p[1] - cy, z = p[2] - z0, l = Math.hypot(y, z); if (l >= R) continue;
          if (y <= 0) return [p[0], p[1], z0 + (z < 0 ? -1 : 1)*R]; const k = R/Math.max(l, 1e-4); return [p[0], cy + y*k, z0 + z*k]; } return p; }); if (t.p.some((q, i) => q !== p0[i])) t.mv = 1; }
    // V2.1 (Jan 2): panels bent onto the arch circle kept the normals of their old shape, so the cel bands broke into dark
    // flecks along the lip. Give every bent panel fresh normals from its new shape, smoothed with its neighbours.
    { const nk = p => Math.round(p[0]*80) + ',' + Math.round(p[1]*80) + ',' + Math.round(p[2]*80), acc = new Map();
      for (const t of out) if (t.mv || (t.p.some(p => wz.some(z0 => Math.abs(Math.hypot(p[1] - cy, p[2] - z0) - R) < .05)))){ t.mv = 1; const [a,b,c] = t.p, u = [b[0]-a[0], b[1]-a[1], b[2]-a[2]], v = [c[0]-a[0], c[1]-a[1], c[2]-a[2]];
        let f = [u[1]*v[2]-u[2]*v[1], u[2]*v[0]-u[0]*v[2], u[0]*v[1]-u[1]*v[0]]; const o = t.n ? t.n.reduce((q, n) => [q[0]+n[0], q[1]+n[1], q[2]+n[2]], [0,0,0]) : f; if (f[0]*o[0] + f[1]*o[1] + f[2]*o[2] < 0) f = f.map(x => -x);
        for (const p of t.p){ const k = nk(p) + t.k; const q = acc.get(k) || [0,0,0]; acc.set(k, [q[0]+f[0], q[1]+f[1], q[2]+f[2]]); } }
      for (const t of out) if (t.mv) t.n = t.p.map(p => acc.get(nk(p) + t.k)); }
    // V2.1 (Jan 2): dark liner slivers that still sit outside the paint around an arch read as chips in the bodywork; drop them
    const kept = out.filter(t => { if (area(t) <= 1e-7) return false; if (!dark(t)) return true; const c = [0,1,2].map(k => (t.p[0][k] + t.p[1][k] + t.p[2][k])/3);
      if (c[1] < cy - .02 || !wz.some(z0 => Math.hypot(c[1] - cy, c[2] - z0) < R*2.4)) return true; const f = paint(c, c[0] > 0 ? 1 : -1); return f === null || Math.abs(c[0]) <= f + .003; });
    // and the arch lip itself gets one clean ink line that follows the paint, so the outline traces the real fender shape
    kept.arcs = []; for (const z0 of wz) for (const s of [1, -1]){ const pts = [];
      for (let i = 0; i <= 40; i++){ const a = -.12 + i*(Math.PI + .24)/40, y = cy + Math.sin(a)*R*1.004, z = z0 + Math.cos(a)*R*1.004, f = paint([0, y, z], s); pts.push(f === null ? null : [s*(f + .004), y, z]); }
      kept.arcs.push({pts, cy, z0, s, R}); }
    return kept;
  }

  // tris: from triangles(). length: real car length in metres. o.yaw: extra turn (radians) if the nose ends up backwards.
  function build(tris, length, o = {}, fallback){
    if (!tris.length) throw new Error('Model has no triangles');
    // 1. the smallest extent is height, the longest horizontal one is length
    const ext = P => { const lo = [1e9,1e9,1e9], hi = [-1e9,-1e9,-1e9]; for (const t of P) for (const p of t.p) for (let k = 0; k < 3; k++){ lo[k] = Math.min(lo[k], p[k]); hi[k] = Math.max(hi[k], p[k]); } return {lo, hi, d:hi.map((h,k) => h - lo[k])}; };
    let e = ext(tris); const ax = [0,1,2].sort((a,b) => e.d[a] - e.d[b]), up = ax[0], len = ax[2], wid = ax[1];
    const map = p => [p[wid], p[up], p[len]]; // x width, y up, z length
    let T = tris.map(t => ({...t, p:t.p.map(map), n:t.n && t.n.map(map), k:kind(t)}));
    // keep handedness: swapping axes can mirror the car, so flip x when the permutation is odd
    const perm = [wid, up, len], odd = ((perm[0] > perm[1]) + (perm[0] > perm[2]) + (perm[1] > perm[2])) % 2 === 1;
    if (odd) T = T.map(t => ({...t, p:t.p.map(p => [-p[0], p[1], p[2]]).reverse(), n:t.n && t.n.map(n => [-n[0], n[1], n[2]]).reverse()}));
    // 2. up is up: the wheels sit below the roof
    e = ext(T); const mid = (e.lo[1] + e.hi[1])/2, wheels = T.filter(t => t.k === 'wheel');
    if (wheels.length && ext(wheels).lo[1] + ext(wheels).hi[1] > 2*mid + (e.hi[1]-e.lo[1])*.3) T = T.map(t => ({...t, p:t.p.map(p => [-p[0], -p[1], p[2]]), n:t.n && t.n.map(n => [-n[0], -n[1], n[2]])}));
    // 3. nose forward (+z): tail lamps behind, headlamps ahead; o.yaw overrides
    const cz = k => { let s = 0, w = 0; for (const t of T) if (t.k === k){ const a = area(t); w += a; s += a*(t.p[0][2] + t.p[1][2] + t.p[2][2])/3; } return w ? s/w : null; };
    for (const t of T) if (t.k === 'lamp' && t.col[0] > 1.6*t.col[1] && t.col[0] > .3) t.red = 1;
    let tz = 0, tw = 0; for (const t of T) if (t.red){ const a = area(t); tw += a; tz += a*(t.p[0][2] + t.p[1][2] + t.p[2][2])/3; }
    e = ext(T); const zc = (e.lo[2] + e.hi[2])/2;
    const turn = o.yaw !== undefined ? Math.abs(o.yaw) > 1.5 : tw ? tz/tw > zc : false;
    if (turn) T = T.map(t => ({...t, p:t.p.map(p => [-p[0], p[1], -p[2]]), n:t.n && t.n.map(n => [-n[0], n[1], -n[2]])}));
    // 4. real size, centred, standing on the ground
    e = ext(T); const s = length/e.d[2], c = [(e.lo[0] + e.hi[0])/2, e.lo[1], (e.lo[2] + e.hi[2])/2];
    T = T.map(t => ({...t, p:t.p.map(p => [(p[0]-c[0])*s, (p[1]-c[1])*s, (p[2]-c[2])*s])}));
    e = ext(T);
    // 5. the body colour: named paint parts (not the near-black ones), else a part named body, else the biggest bright part
    for (const t of T) if (t.k === 'body' && lum(t.col) < .08) t.k = 'other';
    if (!T.some(t => t.k === 'body')) for (const t of T) if (t.k === 'other' && RX.body.test(t.tag) && !RX.trim.test(t.tag.split(' ').pop())) t.k = 'body';
    if (!T.some(t => t.k === 'body')){ const by = {}; for (const t of T) if (t.k === 'other'){ const l = .3*t.col[0] + .6*t.col[1] + .1*t.col[2]; if (l > .12){ const key = t.col.map(v => v.toFixed(2)).join(); by[key] = (by[key]||0) + area(t); } }
      const top = Object.entries(by).sort((a,b) => b[1]-a[1])[0]; if (top) for (const t of T) if (t.k === 'other' && t.col.map(v => v.toFixed(2)).join() === top[0]) t.k = 'body'; }
    // 6. wheels: the game draws its own, spinning, where the model's wheels are
    let wx, wf, wz, r;
    // parts that sit inside a tyre (hubs, brakes, spokes named anything) go with the wheels
    { const g = {}; for (const t of T) if (t.k === 'wheel'){ const m = t.p.reduce((a,p) => a + p[0], 0), q = (m > 0 ? 'l' : 'r') + (t.p[0][2] > 0 ? 'f' : 'b'); (g[q] = g[q] || []).push(t); }
      const B = Object.values(g).map(ext).map(b => ({lo:b.lo.map(v => v - .03), hi:b.hi.map(v => v + .03)})), inside = p => B.some(b => p.every((v,k) => v >= b.lo[k] && v <= b.hi[k]));
      if (B.length) for (const t of T) if (t.k !== 'wheel' && t.p.every(inside)) t.k = 'wheel'; }
    const W = T.filter(t => t.k === 'wheel');
    if (W.length){ const g = {}; for (const t of W){ const m = t.p.reduce((a,p) => [a[0]+p[0]/3, a[1]+p[1]/3, a[2]+p[2]/3], [0,0,0]), q = (m[0] > 0 ? 'l' : 'r') + (m[2] > 0 ? 'f' : 'b'); (g[q] = g[q] || []).push(t); }
      const box = q => g[q] ? ext(g[q]) : null, B = ['lf','rf','lb','rb'].map(box).filter(Boolean);
      // a tyre's height is its diameter
      r = B.reduce((a,b) => a + b.d[1]/2, 0)/B.length;
      const zf = [box('lf'), box('rf')].filter(Boolean), zb = [box('lb'), box('rb')].filter(Boolean), cx = b => Math.abs((b.lo[0] + b.hi[0])/2), czb = b => (b.lo[2] + b.hi[2])/2;
      wz = [zb.length ? zb.reduce((a,b) => a + czb(b), 0)/zb.length : -length*.3, zf.length ? zf.reduce((a,b) => a + czb(b), 0)/zf.length : length*.3];
      wx = zb.length ? zb.reduce((a,b) => a + cx(b), 0)/zb.length : e.d[0]*.42; wf = zf.length ? zf.reduce((a,b) => a + cx(b), 0)/zf.length : wx;
      wx -= .03; wf -= .03; // the game's wheel sits a little inside the tyre's outer edge
    } else if (fallback){ ({wx, wf, wz, r} = fallback); } else { r = .3; wz = [-length*.3, length*.3]; wx = wf = e.d[0]*.4; }
    // some files hide the tyre in another part: o.r gives the real tyre radius, and whatever sits inside it goes too
    if (o.r){ for (const t of T) if (t.k === 'other' && wz.some(z0 => t.p.every(p => Math.hypot(p[1] - o.r, p[2] - z0) < o.r*1.12 && Math.abs(p[0]) > wx - .22))) t.k = 'wheel'; r = o.r; }
    let arcs = []; if (T.length > 500){ T = cleanArches(T, wz, wx, wf, r); arcs = T.arcs || []; }
    // 7. into the engine mesh: paint 5 (tinted), glass 6, tail 8, headlamps glow 1, the rest matt 0 in its own colour
    // lamp lenses: the front ones glow white, the rear ones are tail lamps (they brighten when braking)
    for (const t of T) if (t.k === 'lamp') t.k = (t.p[0][2] + t.p[1][2] + t.p[2][2])/3 > 0 ? 'head' : 'tail';
    const m = new Mesh(), MAT = {body:5, glass:6, tail:8, head:1, amber:1, other:0}; let tri = 0;
    for (const t of T){ if (t.k === 'wheel' || t.k === 'drop') continue; const a = t.p[0], b = t.p[1], c = t.p[2], fn = V.norm(V.cross(V.sub(b,a), V.sub(c,a)));
      if (!isFinite(fn[0])) continue; const mt = MAT[t.k], col = t.k === 'head' ? [1.6,1.5,1.3] : t.k === 'tail' ? [1.4,.08,.05] : t.k === 'amber' ? [1.5,.55,.05] : t.k === 'glass' ? [.05,.06,.08] : t.col.map(v => Math.pow(Math.min(1, v), .9));
      for (let k = 0; k < 3; k++){ const n = t.n ? V.norm(t.n[k]) : fn; m.v(t.p[k], isFinite(n[0]) ? n : fn, col, mt); } tri++; }
    const fender = z0 => { let x = 0; for (const t of T) if (t.k === 'body' || t.k === 'other') for (const p of t.p) if (Math.abs(p[2] - z0) < r*.9 && p[1] > r*1.25 && p[1] < r*2.5) x = Math.max(x, Math.abs(p[0])); return x; }, fr = fender(wz[0]), ff = fender(wz[1]);
    // the arch lines: ink strips (material 14) along each lip; the outline pass leaves its own ragged edges there alone
    const K = [.012, .008, .025]; m.arch = [];
    for (const A of arcs){ m.arch.push({s:A.s, cy:A.cy, z0:A.z0, R:A.R}); for (let i = 0; i + 1 < A.pts.length; i++){ const a = A.pts[i], b = A.pts[i + 1]; if (!a || !b) continue;
        const rad = p => V.norm([0, p[1] - A.cy, p[2] - A.z0]), ra = rad(a), rb = rad(b), na = V.mul(ra, -1), nb = V.mul(rb, -1);
        for (const [p, e] of [[a, ra], [b, rb], [b, nb], [a, ra], [b, nb], [a, na]]) m.v(p, e, K, 14); } }
    return {mesh:m, tex:null, fr, ff, wx, wf, wz, L:e.d[2], W:e.d[0], H:e.d[1], r, ink:0, model:true, tris:tri};
  }

  // ---- in the browser -----------------------------------------------------------------------------------
  async function textureColors(g){ const J = g.json, out = {}; if (typeof createImageBitmap !== 'function' || !J.textures) return out;
    const cv = document.createElement('canvas'); cv.width = cv.height = 8; const cx = cv.getContext('2d', {willReadFrequently:true});
    await Promise.all(J.textures.map(async (tx, i) => { try { const im = J.images[tx.source]; if (im.bufferView === undefined) return; const bv = J.bufferViews[im.bufferView], buf = g.buffers[bv.buffer];
      const bmp = await createImageBitmap(new Blob([buf.subarray(bv.byteOffset||0, (bv.byteOffset||0) + bv.byteLength)], {type:im.mimeType})); cx.clearRect(0,0,8,8); cx.drawImage(bmp, 0, 0, 8, 8);
      const d = cx.getImageData(0,0,8,8).data; let r = 0, gg = 0, b = 0, n = 0; for (let k = 0; k < d.length; k += 4) if (d[k+3] > 40){ r += d[k]; gg += d[k+1]; b += d[k+2]; n++; }
      if (n) out[i] = [r, gg, b].map(v => Math.pow(v/n/255, 2.2)); } catch {} }));
    return out; }
  function creditOf(id, g){ const x = g && g.json.asset && g.json.asset.extras, L = LIST[id];
    if (L && L.credit) return L.credit;
    if (x && x.title && x.author && x.license) return `“${String(x.title).replace(/\s+/g,' ').trim()}” by ${String(x.author).replace(/\(.*?\)|https?:\S+/g,'').trim()}, ${String(x.license).replace(/\(.*?\)|https?:\S+/g,'').trim()}`;
    return L ? L.credit : ''; }
  // fetch one model; onReady(id) runs once it can be drawn
  async function load(id, length, onReady, fallback){ const L = LIST[id]; if (!L || !L.on || done[id] || failed[id]) return;
    try { const res = await fetch(L.file); if (!res.ok) throw new Error(res.status + ' ' + L.file); const g = parse(await res.arrayBuffer()), colors = await textureColors(g);
      const car = build(triangles(g, colors), length, L, fallback); car.credit = creditOf(id, g); done[id] = car; onReady && onReady(id, car); }
    catch (e){ failed[id] = String(e && e.message || e); console.warn('Car model not loaded, using the built-in shape:', id, failed[id]); } }
  return {LIST, parse, triangles, build, load, kind, get:id => done[id] || null, failed, credits:() => Object.values(done).map(c => c.credit).filter(Boolean)};
})();
if (typeof module !== 'undefined') module.exports = CarModels;
