// Bayside Tuning garage: the player's home shop, built to the tuning-shop concept art.
// The room is the menu: tap the wheel wall, the brake case, the seat wall, the engine stands,
// the lift or the loft, and the camera walks there. No menu bar.
// Shared by index.html (three.js 0.170 in the browser) and tools/preview.mjs (offline render check).
// Units are metres. x runs left to right, z from the back wall (-12) toward the camera (+12), y up.

export const PARTS = {
  wheels: ['wheel_bbs_lm','wheel_hre_ff04','wheel_volk_21a','wheel_enkei_nt03m','wheel_rotiform_ccv','wheel_work_cr_kai','wheel_enkei_riverge','wheel_rotiform_rsc',
    'wheel_hre_tusk','wheel_work_meister_l1','wheel_rotiform_aerodisc','wheel_enkei_apache2','wheel_work_meister_s1','wheel_volk_te37_gravel','wheel_work_crag_s1j','wheel_rotiform_dab_aerodisc'],
  brakes: ['brake_hellcat_brembo','brake_porsche_brembo'],
  seats: ['seat_recaro_sr3','seat_bride_low_max','seat_thrash'],
  steering: ['steer_nardi_torino','steer_momo'],
  engines: ['engine_2jz_gte','engine_ls_supercharged','engine_v8']
};
const NICE = n => n.replace(/^(wheel|brake|seat|steer|engine)_/,'').split('_').map(w => w.length < 4 && !/^(ff|lm|cr|l1|s1|sr3)$/.test(w) ? w.toUpperCase() : w[0].toUpperCase() + w.slice(1)).join(' ')
  .replace(/Hre/,'HRE').replace(/Bbs/,'BBS').replace(/Lm/,'LM').replace(/Ff04/,'FF04').replace(/Cr Kai/,'CR-Kai').replace(/Nt03m/,'NT03+M').replace(/Sr3/,'SR3').replace(/S1j/,'S1J').replace(/2jz Gte/,'2JZ-GTE').replace(/Ls/,'LS').replace(/V8/,'V8');

// Ink outlines, the comic look of the whole game: each solid is drawn again from the inside, pushed out a
// fixed few pixels along its normal on screen, in near-black. Works at any part scale.
export function makeInk(T, px = .0032){ const m = new T.MeshBasicMaterial({color:0x07060c, side:T.BackSide, fog:false});
  m.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
    vec3 inkN = normalize(normalMatrix * normal); gl_Position.xy += inkN.xy * ${px.toFixed(4)} * gl_Position.w;`); }; return m; }

export function buildGarage(THREE, opt){
  const T = THREE, scene = new T.Scene(), mk = opt.canvas, mergeGeometries = opt.mergeGeometries;
  scene.background = new T.Color(0x0b0a18); scene.fog = new T.Fog(0x120d26, 26, 60);
  // ---- cel shading: every surface steps through three tones -------------------------------------------
  const ramp = new Uint8Array([60,60,60,255, 150,150,150,255, 255,255,255,255]);
  const grad = new T.DataTexture(ramp, 3, 1, T.RGBAFormat); grad.minFilter = grad.magFilter = T.NearestFilter; grad.needsUpdate = true;
  const mats = {};
  const toon = (c, o = {}) => { const k = c + JSON.stringify(o); return mats[k] || (mats[k] = new T.MeshToonMaterial({color:c, gradientMap:grad, ...o})); };
  const glowM = {}; const glow = (c, op = 1) => { const k = c + '/' + op; return glowM[k] || (glowM[k] = new T.MeshBasicMaterial({color:c, transparent:op < 1, opacity:op, fog:false})); };
  // static boxes are merged per material, so the whole room is a handful of draw calls
  const bins = new Map(), emissive = [];
  function put(geo, mat, x, y, z, ry = 0, rx = 0, rz = 0){ geo.rotateX(rx); geo.rotateZ(rz); geo.rotateY(ry); geo.translate(x, y, z); if (!bins.has(mat)) bins.set(mat, []); bins.get(mat).push(geo); if (mat.isMeshBasicMaterial) emissive.push([geo, mat]); }
  const B = (x, y, z, w, h, d, c, ry = 0) => put(new T.BoxGeometry(w, h, d), typeof c === 'object' ? c : toon(c), x, y + h/2, z, ry);      // y = bottom
  const G = (x, y, z, w, h, d, c, op) => put(new T.BoxGeometry(w, h, d), glow(c, op), x, y + h/2, z);
  const Cy = (x, y, z, r, h, c, axis = 'y', seg = 20) => { const g = new T.CylinderGeometry(r, r, h, seg); put(g, typeof c === 'object' ? c : toon(c), x, y, z, 0, axis === 'z' ? Math.PI/2 : 0, axis === 'x' ? Math.PI/2 : 0); };
  const tex = (w, h, draw) => { const cv = mk(w, h), q = cv.getContext('2d'); draw(q, w, h); const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };
  const plane = (x, y, z, w, h, map, ry = 0, basic = true, op = 1) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), basic ? new T.MeshBasicMaterial({map, transparent:op < 1, opacity:op, fog:false}) : new T.MeshToonMaterial({map, gradientMap:grad})); m.position.set(x, y, z); m.rotation.y = ry; scene.add(m); return m; };

  const C = {floor:0x1b1a27, wall:0x3a3468, wallHi:0x4a4380, steel:0x17161f, steel2:0x2b2938, black:0x0c0c12, red:0xb3202e, red2:0x7d1520, blue:0x1d4fb8, yellow:0xe8b42c,
    wood:0x6b4a33, leather:0x3a3448, cream:0xd9cfb8, pot:0x3a2f2a, leaf:0x2f7a3a, leaf2:0x4f9a3c, purple:0x9a4dff, neon:0xb06cff, cool:0xdfe8ff, warm:0xffb46a, glass:0x9fb4ff};
  const W = 12, D = 12, H = 11, MZ = 4.6; // half width, half depth, roof, loft deck height

  // ---- shell: floor, walls, steel frame, roof trusses ---------------------------------------------------
  // the floor is a dark glossy slab; the neon is mirrored underneath it and shows through (cheap reflection)
  const floorTex = tex(512, 512, (q, w, h) => { q.fillStyle = '#3a3652'; q.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++){ q.fillStyle = i % 2 ? 'rgba(255,255,255,.025)' : 'rgba(0,0,0,.06)'; q.fillRect(Math.random()*w, Math.random()*h, 2 + Math.random()*6, 1); }
    q.strokeStyle = 'rgba(0,0,0,.35)'; q.lineWidth = 2; for (let i = 0; i <= 4; i++){ q.beginPath(); q.moveTo(i*w/4, 0); q.lineTo(i*w/4, h); q.stroke(); q.beginPath(); q.moveTo(0, i*h/4); q.lineTo(w, i*h/4); q.stroke(); } });
  floorTex.wrapS = floorTex.wrapT = T.RepeatWrapping; floorTex.repeat.set(6, 6);
  const floor = new T.Mesh(new T.PlaneGeometry(2*W, 2*D), new T.MeshStandardMaterial({map:floorTex, color:0xb8b2d8, roughness:.2, metalness:.05, transparent:true, opacity:.6}));
  floor.rotation.x = -Math.PI/2; floor.renderOrder = 2; scene.add(floor);
  const under = new T.Mesh(new T.PlaneGeometry(2*W, 2*D), new T.MeshBasicMaterial({color:0x07060e})); under.rotation.x = -Math.PI/2; under.position.y = -6; scene.add(under);
  // walls
  B(-W - .2, 0, 0, .4, H, 2*D, C.wall); B(W + .2, 0, 0, .4, H, 2*D, C.wall); B(0, H, 0, 2*W + .8, .3, 2*D, C.black);
  // vertical steel columns and a top rail all round; roof trusses with a little camber
  for (let x = -W; x <= W; x += 4){ B(x, 0, -D + .05, .35, H, .35, C.steel); }
  for (let z = -D; z <= D; z += 4){ B(-W + .15, 0, z, .35, H, .35, C.steel); B(W - .15, 0, z, .35, H, .35, C.steel); }
  for (let z = -D + 2; z <= D; z += 4){ B(0, H - .55, z, 2*W, .25, .3, C.steel2); for (let k = -5; k <= 5; k++){ const g = new T.BoxGeometry(.08, .9, .08); put(g, toon(C.steel2), k*2.2, H - .95, z, 0, 0, k % 2 ? .6 : -.6); } }
  B(0, H - 1.3, 0, .3, .25, 2*D, C.steel2); for (const x of [-W/2, W/2]) B(x, H - 1.1, 0, .25, .2, 2*D, C.steel2);
  // skirting and wall panels so the walls do not read as flat
  for (const [x, z, w, d] of [[0, -D + .02, 2*W, .06], [-W + .02, 0, .06, 2*D], [W - .02, 0, .06, 2*D]]) { B(x, 0, z, w, .25, d, C.black); B(x, 3.9, z, w, .12, d, C.wallHi); }

  // ---- windows: a stylised night city as a layered facade behind the glass ----------------------------
  // Three painted layers sit behind each window at growing depth, so the view shifts with the camera.
  const sky = tex(1024, 512, (q, w, h) => { const g = q.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#1c1550'); g.addColorStop(.35, '#4a2f9a'); g.addColorStop(.6, '#8a4fd0'); g.addColorStop(.82, '#d06aa8'); g.addColorStop(1, '#ff9a7a'); q.fillStyle = g; q.fillRect(0, 0, w, h);
    for (let i = 0; i < 160; i++){ q.fillStyle = `rgba(255,255,255,${Math.random()*.8})`; q.fillRect(Math.random()*w, Math.random()*h*.55, 1.5, 1.5); }
    q.fillStyle = '#ffe9d0'; q.beginPath(); q.arc(w*.78, h*.2, 26, 0, 7); q.fill(); q.fillStyle = 'rgba(255,233,208,.12)'; q.beginPath(); q.arc(w*.78, h*.2, 60, 0, 7); q.fill(); });
  const skyline = (seed, far) => tex(1024, 512, (q, w, h) => { let s = seed; const R = () => (s = (s*16807) % 2147483647)/2147483647;
    q.clearRect(0, 0, w, h); const base = far ? h*.78 : h*.98;
    for (let x = 0; x < w;){ const bw = 24 + R()*60, bh = (far ? 60 : 120) + R()*R()*(far ? 220 : 300); q.fillStyle = far ? '#2b2150' : '#130f26'; q.fillRect(x, base - bh, bw, bh + h);
      if (R() < .25){ q.fillRect(x + bw*.45, base - bh - 30, 3, 30); q.fillStyle = '#ff3355'; q.fillRect(x + bw*.45 - 1, base - bh - 32, 5, 4); }
      for (let yy = base - bh + 8; yy < base - 4; yy += far ? 9 : 13) for (let xx = x + 4; xx < x + bw - 5; xx += far ? 7 : 10) if (R() < (far ? .35 : .45)){ q.fillStyle = R() < .7 ? (far ? '#e7b6ff' : '#ffcf8a') : '#8fd3ff'; q.fillRect(xx, yy, far ? 3 : 5, far ? 3 : 6); }
      x += bw + (far ? 2 : 6) + R()*10; }
    if (far){ // a suspension bridge across the bay, lit
      q.strokeStyle = '#c9b8ff'; q.lineWidth = 3; q.beginPath(); q.moveTo(0, h*.7); q.lineTo(w, h*.7); q.stroke();
      for (const tx of [w*.3, w*.62]){ q.fillStyle = '#5c4b8e'; q.fillRect(tx - 5, h*.42, 10, h*.3); }
      q.lineWidth = 2; q.beginPath(); q.moveTo(0, h*.62); q.quadraticCurveTo(w*.15, h*.68, w*.3, h*.42); q.quadraticCurveTo(w*.46, h*.66, w*.62, h*.42); q.quadraticCurveTo(w*.8, h*.68, w, h*.6); q.stroke();
      for (let x = 0; x < w; x += 14){ q.fillStyle = x % 28 ? '#ffd27a' : '#ffffff'; q.fillRect(x, h*.7 - 3, 3, 3); }
      const g = q.createLinearGradient(0, h*.72, 0, h); g.addColorStop(0, '#2a1e52'); g.addColorStop(1, '#120d2a'); q.fillStyle = g; q.fillRect(0, h*.72, w, h);
      for (let i = 0; i < 160; i++){ q.fillStyle = ['#ffcf8a','#e7b6ff','#ff6b9a'][i % 3]; q.globalAlpha = .55; q.fillRect(R()*w, h*.74 + R()*h*.26, 6 + R()*26, 1.5); } q.globalAlpha = 1; } });
  const L1 = skyline(7, true), L2 = skyline(19, false);
  function windowWall(cx, cy, w, h, facing){ // facing: 'z' for the back wall, 'x' for the left wall
    const ry = facing === 'z' ? 0 : Math.PI/2, n = facing === 'z' ? [0, 0, 1] : [1, 0, 0], at = d => facing === 'z' ? [cx, cy, -D - d] : [-W - d, cy, cx];
    for (const [d, map, s] of [[16, sky, 7], [9, L1, 3], [3, L2, 1.5]]){ const p = at(d), hh = h*s*.9; let yc = p[1] + (d === 3 ? -h*.18 : 0); if (yc - hh/2 < -.2) yc = -.2 + hh/2; const m = plane(p[0], yc, p[2], w*s, hh, map, ry); if (map !== sky){ m.material.transparent = true; m.material.alphaTest = .02; } }
    // black backing box so nothing else shows round the layers
    const p = at(17); const bk = new T.Mesh(new T.BoxGeometry(facing === 'z' ? w*8 : 34, h*8, facing === 'z' ? 34 : w*8), new T.MeshBasicMaterial({color:0x090716, side:T.BackSide, fog:false})); bk.position.set(...(facing === 'z' ? [cx, cy, -D - 17.2] : [-W - 17.2, cy, cx])); scene.add(bk);
    // cut the wall: frame + mullions + faint glass
    const fx = facing === 'z' ? (a, b, c, d, e, f, col) => B(cx + a, cy - h/2 + b, -D + .05 + c, d, e, f, col) : (a, b, c, d, e, f, col) => B(-W + .05 + c, cy - h/2 + b, cx + a, f, e, d, col);
    const cols = Math.max(2, Math.round(w/1.4)), rows = Math.max(2, Math.round(h/1.3));
    for (let i = 0; i <= cols; i++) fx(-w/2 + i*w/cols, 0, 0, .09, h, .14, C.black);
    for (let j = 0; j <= rows; j++) fx(0, j*h/rows - .045, 0, w + .09, .09, .14, C.black);
    const gl = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({color:C.glass, transparent:true, opacity:.07, fog:false})); gl.position.set(...(facing === 'z' ? [cx, cy, -D + .02] : [-W + .02, cy, cx])); gl.rotation.y = ry; scene.add(gl);
    return n; }
  // hole in the back wall where the windows are: paint the wall section away by covering it with the facade (the wall box is behind at z=-12.2)
  const backWall = scene; // walls are boxes; windows sit just in front of them and occlude them with the facade layers below
  // windows: upper loft (left), clerestory over the lift (right), lower workshop under the loft
  const holes = [];
  function hole(cx, cy, w, h, facing){ holes.push([cx, cy, w, h, facing]); windowWall(cx, cy, w, h, facing); }
  hole(-8.8, 7.15, 5.4, 4.2, 'z'); hole(-1.6, 7.15, 3.6, 4.2, 'z'); hole(6.5, 9.2, 10, 2.2, 'z'); hole(-2.6, 2.1, 4.4, 2.6, 'z');
  // the back wall, built as a grid of panels with the window openings left out
  { const xs = new Set([-W, W]), ys = new Set([0, H]); for (const [cx, cy, w, h] of holes){ xs.add(cx - w/2); xs.add(cx + w/2); ys.add(cy - h/2); ys.add(cy + h/2); }
    const X = [...xs].sort((a, b) => a - b), Y = [...ys].sort((a, b) => a - b);
    for (let i = 0; i < X.length - 1; i++) for (let j = 0; j < Y.length - 1; j++){ const mx = (X[i] + X[i+1])/2, my = (Y[j] + Y[j+1])/2;
      if (holes.some(([cx, cy, w, h]) => Math.abs(mx - cx) < w/2 && Math.abs(my - cy) < h/2)) continue; B(mx, Y[j], -D - .2, X[i+1] - X[i], Y[j+1] - Y[j], .4, C.wall); } }

  // ---- loft (mezzanine) lounge, upper left --------------------------------------------------------------
  const lx0 = -W, lx1 = 0.6, lz0 = -D, lz1 = -2.4;
  B((lx0 + lx1)/2, MZ - .35, (lz0 + lz1)/2, lx1 - lx0, .35, lz1 - lz0, C.steel2); B((lx0 + lx1)/2, MZ - .5, lz1 - .1, lx1 - lx0, .5, .25, C.steel);
  for (const x of [-7.5, -3, lx1 - .2]) B(x, 0, lz1 - .25, .3, MZ - .4, .3, C.steel);
  // warm wood deck and a rug
  B((lx0 + lx1)/2, MZ, (lz0 + lz1)/2, lx1 - lx0, .04, lz1 - lz0, C.wood); B(-5, MZ + .04, -6.8, 5.2, .02, 3.2, 0x4a2f52);
  // railing: glass panes with a black top rail, a warm strip under the deck edge
  for (let x = lx0 + .4; x < lx1 - .5; x += 1.5){ B(x, MZ, lz1 - .12, .06, 1.05, .06, C.black); }
  B((lx0 + lx1)/2, MZ + 1.05, lz1 - .12, lx1 - lx0 - .4, .07, .1, C.black);
  const rg = new T.Mesh(new T.BoxGeometry(lx1 - lx0 - .4, .95, .03), new T.MeshBasicMaterial({color:C.glass, transparent:true, opacity:.1})); rg.position.set((lx0 + lx1)/2, MZ + .5, lz1 - .12); scene.add(rg);
  G((lx0 + lx1)/2, MZ - .55, lz1 + .03, lx1 - lx0 - .4, .05, .05, C.warm);
  // sofas, coffee table, floor lamps, shelf, plants: a sanctuary looking out at the city
  function sofa(x, y, z, len, ry, col = C.leather){ const g = new T.Group(); const add = (gx, gy, gz, w, h, d) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), toon(col)); m.position.set(gx, gy + h/2, gz); g.add(m); };
    add(0, 0, 0, len, .42, .95); add(0, .42, -.36, len, .55, .24); add(-len/2 + .12, .3, 0, .24, .38, .95); add(len/2 - .12, .3, 0, .24, .38, .95);
    for (let i = 0; i < Math.round(len/0.9); i++) add(-len/2 + .45 + i*.9, .42, .06, .82, .12, .74);
    g.position.set(x, y, z); g.rotation.y = ry; scene.add(g); return g; }
  sofa(-7.6, MZ, -9.7, 3.2, 0, 0x6b4f3a); sofa(-3.2, MZ, -9.7, 2.6, 0, 0x6b4f3a); B(-5.4, MZ, -7.6, 1.8, .38, .9, C.wood); B(-5.4, MZ + .38, -7.6, 1.9, .04, 1, 0x3a2a22);
  for (const [x, z] of [[-10.6, -9.6], [-1.2, -9.4], [-5.4, -10.6]]){ Cy(x, MZ + .03, z, .18, .06, C.black); B(x - .02, MZ, z - .02, .04, 1.6, .04, C.black); const sh = new T.Mesh(new T.CylinderGeometry(.18, .26, .32, 16, 1, true), glow(0xffcf8f)); sh.position.set(x, MZ + 1.75, z); scene.add(sh); emissive.push([sh.geometry.clone().translate(x, MZ + 1.75, z), glow(0xffcf8f)]); }
  B(-11.5, MZ, -5.5, .5, 2.2, 2.6, C.wood); for (let j = 0; j < 4; j++){ B(-11.5, MZ + .4 + j*.5, -5.5, .52, .04, 2.6, 0x3a2a22); for (let k = 0; k < 6; k++) B(-11.45, MZ + .44 + j*.5, -6.6 + k*.4, .3, .28 + (k*7 % 3)*.05, .12, [C.red, C.cream, 0x3a6ea8, C.yellow][(j + k) % 4]); }

  // ---- plants everywhere: pots + leaf fans (and vines off the loft edge) ---------------------------------
  const leafGeo = new T.SphereGeometry(.5, 7, 5);
  function plant(x, y, z, s = 1, kind = 0){ Cy(x, y + .25*s, z, .26*s, .5*s, kind ? 0xd9d2c4 : C.pot, 'y', 14);
    const n = 9; for (let i = 0; i < n; i++){ const a = i*2.4, t = i/n, g = leafGeo.clone(); g.scale(.22*s, (.8 + t*.6)*s, .07*s); g.rotateZ(Math.cos(a)*(.5 + t*.5)); g.rotateX(Math.sin(a)*(.5 + t*.5));
      put(g, toon(i % 2 ? C.leaf : C.leaf2), x + Math.cos(a)*.18*s, y + (.75 + t*.55)*s, z + Math.sin(a)*.18*s); } }
  function vine(x, y, z, len){ for (let i = 0; i < len*6; i++){ const g = leafGeo.clone(); g.scale(.12, .07, .1); put(g, toon(i % 3 ? C.leaf2 : C.leaf), x + Math.sin(i*1.7)*.08, y - i*.16, z + Math.cos(i*1.3)*.05); } }
  for (const [x, y, z, s] of [[-10.8, MZ, -11, 1.4], [-.2, MZ, -10.8, 1.2], [-10.9, MZ, -3.2, 1], [-.1, MZ, -3.2, .9], [-11, 0, 9.5, 2.4], [11, 0, 8.5, 2], [-3.6, 0, -1.2, 1.1], [10.8, 0, -1.5, 1.3], [1.2, 0, -10.6, 1.2], [-11, 0, 3.6, 1.5]]) plant(x, y, z, s);
  for (const x of [-10.4, -8.3, -6.1, -3.8, -1.6]) vine(x, MZ - .1, lz1 + .02, 1 + (x*7 % 3 + 3) % 3 * .5);

  // ---- logo and banners ---------------------------------------------------------------------------------
  const logo = tex(1024, 512, (q, w, h) => { q.clearRect(0, 0, w, h); q.fillStyle = '#16131f'; q.fillRect(0, 0, w, h);
    q.save(); q.translate(w/2, h*.42); for (const sd of [-1, 1]){ for (let i = 0; i < 6; i++){ q.fillStyle = i % 2 ? '#d8d6e6' : '#f3f1ff'; q.beginPath(); q.moveTo(sd*150, -10 + i*14); q.lineTo(sd*(330 - i*22), -70 + i*26); q.lineTo(sd*(300 - i*24), -52 + i*26); q.lineTo(sd*150, 8 + i*14); q.fill(); } } q.restore();
    q.font = 'italic 900 190px sans-serif'; q.textAlign = 'center'; q.lineWidth = 14; q.strokeStyle = '#ffffff'; q.strokeText('369', w/2, h*.52); q.fillStyle = '#e0283c'; q.fillText('369', w/2, h*.52);
    q.font = '900 92px sans-serif'; q.fillStyle = '#f2f0ff'; q.fillText('BAYSIDE', w/2, h*.76); q.font = '700 52px sans-serif'; q.fillStyle = '#c7c4da'; q.fillText('TUNING', w/2, h*.9); });
  plane(-5.2, 8.7, -D + .12, 3.4, 1.7, logo); B(-5.2, 7.75, -D + .04, 3.7, 1.9, .06, C.black); G(-5.2, 7.68, -D + .1, 3.4, .04, .04, C.warm);
  const banner = (txt, jp) => tex(256, 512, (q, w, h) => { q.fillStyle = '#16131f'; q.fillRect(0, 0, w, h); q.strokeStyle = '#3a3550'; q.lineWidth = 6; q.strokeRect(8, 8, w - 16, h - 16);
    q.save(); q.translate(w/2, h/2); q.rotate(-Math.PI/2); q.fillStyle = '#ece8ff'; q.textAlign = 'center'; q.font = jp ? '900 120px sans-serif' : 'italic 900 96px sans-serif'; q.fillText(txt, 0, 34); q.restore(); });
  [['369'], ['ϟ'], ['LIMITLESS'], ['テツ', 1]].forEach(([t, jp], i) => { const x = 2.4 + i*2.7; plane(x, 6.3, -D + .5, 1.6, 3.2, banner(t, jp)).rotation.z = 0; B(x - .9, 7.92, -D + .5, 1.8, .06, .06, C.black); Cy(x, 9.4, -D + .5, .01, 3, C.black); });

  // ---- wheel wall, front left: two rows under purple light, glass brake case below ----------------------
  const ww = {x0:-11.4, x1:-4.6, z:-1.6};
  B((ww.x0 + ww.x1)/2, 0, ww.z - .3, ww.x1 - ww.x0, MZ - .55, .3, 0x1a1828); // the wall the wheels hang on
  for (const y of [1.48, 2.58, 3.68]){ B((ww.x0 + ww.x1)/2, y - .02, ww.z - .02, ww.x1 - ww.x0 - .1, .05, .32, C.steel); G((ww.x0 + ww.x1)/2, y - .06, ww.z + .12, ww.x1 - ww.x0 - .2, .035, .035, C.neon); }
  G((ww.x0 + ww.x1)/2, MZ - .62, ww.z + .12, ww.x1 - ww.x0 - .2, .04, .04, C.warm);
  const wheelSpots = [];
  for (let r = 0; r < 2; r++) for (let i = 0; i < 8; i++) wheelSpots.push([ww.x0 + .45 + i*((ww.x1 - ww.x0 - .9)/7), 2.0 + r*1.1, ww.z + .2]);
  // brake case
  const bc = {x0:-11.2, x1:-4.8, z0:-1.4, z1:-.55};
  B((bc.x0 + bc.x1)/2, 0, (bc.z0 + bc.z1)/2, bc.x1 - bc.x0, .5, bc.z1 - bc.z0, C.black); B((bc.x0 + bc.x1)/2, .5, (bc.z0 + bc.z1)/2, bc.x1 - bc.x0, .04, bc.z1 - bc.z0 - .05, C.steel2);
  const caseGlass = new T.Mesh(new T.BoxGeometry(bc.x1 - bc.x0, .62, bc.z1 - bc.z0), new T.MeshBasicMaterial({color:0xcfd8ff, transparent:true, opacity:.12, depthWrite:false})); caseGlass.position.set((bc.x0 + bc.x1)/2, .85, (bc.z0 + bc.z1)/2); scene.add(caseGlass);
  for (const z of [bc.z0, bc.z1]) for (const y of [.5, 1.16]) B((bc.x0 + bc.x1)/2, y, z, bc.x1 - bc.x0, .03, .03, C.steel);
  G((bc.x0 + bc.x1)/2, 1.14, (bc.z0 + bc.z1)/2, bc.x1 - bc.x0 - .2, .02, .5, 0xfff1dc, .55);
  const brakeSpots = [[-10.2, .84, -.98], [-8.6, .84, -.98], [-7, .84, -.98], [-5.6, .84, -.98]];

  // under the loft: workshop with shelves, red chests, a bench, warm lamps
  for (const x of [-3.2, -1.4]) { B(x, 0, -11.5, 1.5, 1, .7, C.red); for (let j = 0; j < 5; j++) B(x, .12 + j*.17, -11.14, 1.42, .025, .03, 0xc9ccd6); }
  B(-.1, 0, -11.5, .9, 1.35, .7, C.red2); B(-2.4, 1.6, -11.75, 4.2, 1.4, .1, 0x3a3550);
  for (let i = 0; i < 16; i++) B(-4.2 + (i % 8)*.5, 1.9 + Math.floor(i/8)*.5, -11.68, .12, .28, .05, [0xc9ccd6, C.yellow, C.red][i % 3]);
  for (const x of [-3.4, -1.2]) { const lp = new T.Mesh(new T.ConeGeometry(.28, .3, 16, 1, true), glow(0xffd8a0)); lp.position.set(x, MZ - .75, -9); scene.add(lp); emissive.push([lp.geometry.clone().translate(x, MZ - .75, -9), glow(0xffd8a0)]); }
  for (let i = 0; i < 4; i++) B(-10.8 + i*1.2, 0, -11.4, 1, 1.9, .8, [C.steel2, 0x24365a][i % 2]);

  // ---- lift bay: two-post lift, empty, ready for a car -------------------------------------------------
  const lift = {x:4.6, z:-4.6};
  for (const sx of [-1, 1]){ const x = lift.x + sx*1.55;
    B(x, 0, lift.z, .45, 3.9, .5, C.blue); B(x, 0, lift.z, .8, .08, .8, C.steel); B(x, 3.9, lift.z, .55, .12, .6, C.steel);
    for (const sz of [-1, 1]){ const g = new T.BoxGeometry(1.25, .12, .2); put(g, toon(C.yellow), x - sx*.62, .48, lift.z + sz*.45, sz*sx*.35); B(x - sx*1.15, .44, lift.z + sz*(.45 + .35*sx*sz*.6), .3, .08, .3, C.black); } }
  B(lift.x, 3.95, lift.z, 3.6, .14, .22, C.blue);
  // bay lines and a soft pool of light on the floor
  for (const [x, z, w, d] of [[lift.x, lift.z - 3.6, 6.8, .12], [lift.x, lift.z + 3.6, 6.8, .12], [lift.x - 3.4, lift.z, .12, 7.2], [lift.x + 3.4, lift.z, .12, 7.2]]) G(x, .005, z, w, .01, d, C.yellow);
  for (let i = 0; i < 6; i++) G(lift.x - 2.6 + i*1.04, .006, lift.z + 3.9, .5, .01, .1, C.yellow);
  // hexagon light ring above the bay
  const hexR = 3.6, hexY = 8.6;
  for (let i = 0; i < 6; i++){ const a0 = i*Math.PI/3, a1 = a0 + Math.PI/3, x0 = lift.x + Math.cos(a0)*hexR, z0 = lift.z + Math.sin(a0)*hexR, x1 = lift.x + Math.cos(a1)*hexR, z1 = lift.z + Math.sin(a1)*hexR;
    const len = Math.hypot(x1 - x0, z1 - z0), g = new T.BoxGeometry(len, .12, .22); put(g, glow(C.cool), (x0 + x1)/2, hexY, (z0 + z1)/2, -Math.atan2(z1 - z0, x1 - x0));
    const s = new T.BoxGeometry(.3, .14, .26); put(s, toon(C.black), x0, hexY + .02, z0); Cy(x0, (hexY + H - .55)/2, z0, .012, H - .55 - hexY, C.black); }
  const hexIn = 1.5; for (let i = 0; i < 6; i++){ const a0 = i*Math.PI/3 + Math.PI/6, x0 = lift.x + Math.cos(a0)*hexIn, z0 = lift.z + Math.sin(a0)*hexIn, x1 = lift.x + Math.cos(a0)*(hexR*.86), z1 = lift.z + Math.sin(a0)*(hexR*.86);
    put(new T.BoxGeometry(Math.hypot(x1 - x0, z1 - z0), .08, .14), glow(C.cool), (x0 + x1)/2, hexY, (z0 + z1)/2, -Math.atan2(z1 - z0, x1 - x0)); }
  const pool = new T.Mesh(new T.CircleGeometry(4.6, 48), new T.MeshBasicMaterial({color:0x9fb4ff, transparent:true, opacity:.07, depthWrite:false})); pool.rotation.x = -Math.PI/2; pool.position.set(lift.x, .012, lift.z); pool.renderOrder = 3; scene.add(pool);
  // the empty slot where a car will drop in (index.html exposes garage.dropCar)
  const carSlot = new T.Group(); carSlot.position.set(lift.x, .02, lift.z); carSlot.name = 'carSlot'; scene.add(carSlot);

  // back wall right: tool chests, bench, tyre stack, compressor
  for (let i = 0; i < 4; i++){ const x = 1.6 + i*1.25; B(x, 0, -11.45, 1.15, 1.1 + (i % 2)*.35, .75, i === 2 ? C.black : C.red); for (let j = 0; j < 5; j++) B(x, .18 + j*.18, -11.06, 1.05, .025, .03, 0xc9ccd6); B(x, 1.1 + (i % 2)*.35, -11.45, 1.15, .05, .75, C.steel); }
  B(7.9, 0, -11.4, 2.4, .9, .8, C.steel2); B(7.9, .9, -11.4, 2.5, .06, .85, C.wood); B(7.9, 1.4, -11.75, 2.4, 1.1, .06, 0x3a3550);
  for (let j = 0; j < 4; j++) Cy(10.6, .14 + j*.27, -11.1, .33, .25, C.black); Cy(10.6, 1.25, -11.1, .2, .02, C.steel);

  // ---- right wall: bucket seats on a lit shelf, steering wheels below, crew jacket rack -----------------
  const rw = W - .1;
  B(rw - .35, 2.25, -5, .7, .06, 6.4, C.steel); G(rw - .05, 2.2, -5, .04, .03, 6.2, C.neon);
  B(rw - .05, 0, -5, .1, 4.2, 6.8, 0x4a4470);
  for (let i = 0; i < 4; i++){ Cy(rw - .5, 4.25, -7.4 + i*1.6, .07, .25, C.black); const sp = new T.Mesh(new T.ConeGeometry(.45, 1.6, 16, 1, true), new T.MeshBasicMaterial({color:0xfff3d6, transparent:true, opacity:.1, depthWrite:false, side:T.DoubleSide})); sp.position.set(rw - .7, 3.35, -7.4 + i*1.6); scene.add(sp); }
  const seatSpots = [[rw - .45, 2.31, -7.2], [rw - .45, 2.31, -5], [rw - .45, 2.31, -2.8]];
  const steerSpots = [[rw - .12, 1.35, -7.2], [rw - .12, 1.35, -5.75], [rw - .12, 1.35, -4.25], [rw - .12, 1.35, -2.8]];
  B(rw - .5, 0, 3.6, .08, 1.9, .08, C.steel); B(rw - .5, 0, 6.6, .08, 1.9, .08, C.steel); B(rw - .5, 1.86, 5.1, .08, .06, 3.1, C.steel);
  const jackets = [C.black, C.red, 0xf0eef5, C.black, 0x3a3550, C.red2, C.black];
  jackets.forEach((c, i) => { const z = 3.85 + i*.4; B(rw - .5, .85, z, .55, .95, .14, c); B(rw - .5, 1.62, z, .4, .2, .1, c); Cy(rw - .5, 1.82, z, .008, .1, C.steel); });
  B(rw - 1.6, 0, 1.6, 1.2, .8, .6, C.wood); for (const [x, c] of [[-.3, C.red], [0, 0xf0eef5], [.3, C.black]]) B(rw - 1.6 + x, .8, 1.6, .26, .09, .45, c);

  // ---- engine stands, back right corner ----------------------------------------------------------------
  const engSpots = [[9.8, .7, -8.3], [9.8, .7, -6.3], [7.6, .7, -8.6]];
  for (const [x, , z] of engSpots){ B(x, 0, z, 1.3, .08, 1, C.steel); B(x, .08, z, .12, .5, .12, C.yellow); B(x, .55, z, 1.1, .1, .8, C.steel2); for (const sx of [-.55, .55]) for (const sz of [-.4, .4]) Cy(x + sx, .05, z + sz, .06, .1, C.black); }

  // ---- foreground lounge, bottom left: black leather sectional, glass table, rug, plant -------------------
  const lz = 7.4; sofa(-5.4, 0, lz + 1.2, 4.4, Math.PI, C.leather); sofa(-8.2, 0, lz - .9, 2.6, Math.PI/2, C.leather);
  B(-4.6, 0, lz - .8, 6.4, .02, 4, 0x4a3c5e);
  B(-5.6, .42, lz - 1.3, 2.4, .04, 1.2, C.black); const tg = new T.Mesh(new T.BoxGeometry(2.3, .03, 1.1), new T.MeshBasicMaterial({color:0xcfe0ff, transparent:true, opacity:.25})); tg.position.set(-5.6, .46, lz - 1.3); scene.add(tg);
  for (const sx of [-1.1, 1.1]) for (const sz of [-.5, .5]) B(-5.6 + sx, 0, lz - 1.3 + sz, .05, .42, .05, C.black);
  Cy(-6.1, .53, lz - 1.4, .06, .14, 0x1a1a1a); B(-5.3, .48, lz - 1.15, .45, .02, .32, 0xd6d0ff); B(-5.2, .5, lz - 1.2, .4, .02, .3, 0xff5a7a); plant(-4.8, .48, lz - 1.5, .5, 1);
  // a low cabinet with records and a speaker: the corner you actually sit in
  B(-11.6, 0, 6.2, .7, .8, 2.4, C.wood); B(-11.6, .8, 5.4, .5, .6, .5, C.black); Cy(-11.32, 1.1, 5.4, .14, .02, 0x333344, 'x');

  // ---- street culture: a graffiti mural on the lounge wall (original piece: the crew's bay, bridge and kanji)
  const mural = tex(1536, 640, (q, w, h) => { const g = q.createLinearGradient(0, 0, w, 0); g.addColorStop(0, '#2a1d55'); g.addColorStop(.5, '#3b2470'); g.addColorStop(1, '#1f2a5e'); q.fillStyle = g; q.fillRect(0, 0, w, h);
    // bridge silhouette and a big sun behind the letters
    q.fillStyle = '#ff7a59'; q.beginPath(); q.arc(w*.72, h*.42, 190, 0, 7); q.fill(); q.fillStyle = '#ffb067'; for (let i = 0; i < 6; i++) q.fillRect(w*.72 - 200, h*.42 + 30 + i*26, 400, 9);
    q.strokeStyle = '#ff3f6c'; q.lineWidth = 16; q.beginPath(); q.moveTo(w*.48, h*.86); q.lineTo(w*.98, h*.86); q.stroke(); for (const x of [w*.6, w*.86]){ q.fillStyle = '#ff3f6c'; q.fillRect(x - 12, h*.2, 24, h*.66); }
    q.lineWidth = 6; q.beginPath(); q.moveTo(w*.48, h*.7); q.quadraticCurveTo(w*.54, h*.78, w*.6, h*.22); q.quadraticCurveTo(w*.73, h*.8, w*.86, h*.22); q.quadraticCurveTo(w*.92, h*.78, w*.98, h*.7); q.stroke();
    // wildstyle-ish letters: thick outline, two-tone fill, highlights, drips
    q.save(); q.translate(w*.06, h*.68); q.rotate(-.06); q.font = 'italic 900 260px sans-serif'; q.lineJoin = 'round';
    q.lineWidth = 46; q.strokeStyle = '#0b0912'; q.strokeText('BAYSIDE', 0, 0); q.lineWidth = 24; q.strokeStyle = '#f5f2ff'; q.strokeText('BAYSIDE', 0, 0);
    const lg = q.createLinearGradient(0, -220, 0, 0); lg.addColorStop(0, '#4ff0d0'); lg.addColorStop(.5, '#2ab6ff'); lg.addColorStop(1, '#9a4dff'); q.fillStyle = lg; q.fillText('BAYSIDE', 0, 0);
    q.fillStyle = 'rgba(255,255,255,.75)'; for (let i = 0; i < 9; i++) q.fillRect(30 + i*112, -190 + (i % 3)*8, 34, 10);
    q.fillStyle = '#9a4dff'; for (let i = 0; i < 14; i++){ const x = 20 + i*70 + (i*37 % 23); q.fillRect(x, -4, 9, 30 + (i*53 % 70)); q.beginPath(); q.arc(x + 4.5, 26 + (i*53 % 70), 7, 0, 7); q.fill(); } q.restore();
    q.font = '900 150px sans-serif'; q.fillStyle = '#ffd23f'; q.strokeStyle = '#0b0912'; q.lineWidth = 14; q.strokeText('湾', w*.86, h*.36); q.fillText('湾', w*.86, h*.36);
    q.font = 'italic 800 44px sans-serif'; q.fillStyle = '#f5f2ff'; q.fillText('EST. 415 · DALY CITY TO MARIN', w*.08, h*.92);
    for (let i = 0; i < 260; i++){ q.fillStyle = `rgba(${['255,63,108','79,240,208','255,210,63'][i % 3]},.5)`; q.fillRect(Math.random()*w, Math.random()*h, 3, 3); } });
  plane(-W + .06, 2.3, 7.4, 8.6, 3.6, mural, Math.PI/2, false);
  B(-W + .04, .3, 7.4, .04, .08, 8.8, C.black); B(-W + .04, 4.12, 7.4, .04, .08, 8.8, C.black);

  // ---- neon accents and a warm entry strip --------------------------------------------------------------
  G(0, .02, D - .6, 2*W - 1, .02, .06, C.neon, .7); G(-W + .2, 4.3, 6, .05, .05, 11, C.neon);

  // ---- merge, add lights -------------------------------------------------------------------------------
  const ink = makeInk(T); for (const [mat, geos] of bins){ const g = mergeGeometries(geos.map(g => g.index ? g.toNonIndexed() : g)); const m = new T.Mesh(g, mat); scene.add(m); if (mat.isMeshToonMaterial){ const o = new T.Mesh(g, ink); o.renderOrder = -1; scene.add(o); } }
  // fake reflection: every glowing piece, mirrored under the glossy floor, dimmer
  const refl = new T.Group(); refl.scale.y = -1; scene.add(refl);
  const rm = {}; for (const [g, mat] of emissive){ const c = mat.color.getHex(); const m2 = rm[c] || (rm[c] = new T.MeshBasicMaterial({color:c, transparent:true, opacity:.42, fog:false, depthWrite:false})); refl.add(new T.Mesh(g, m2)); }
  scene.add(new T.HemisphereLight(0x9a8cff, 0x3a2a4a, 1.9)); scene.add(new T.AmbientLight(0x3a3060, 1.1));
  const key = new T.DirectionalLight(0xc9c2ff, 1.1); key.position.set(6, 12, 9); scene.add(key);
  for (const [c, i, d, x, y, z] of [[C.cool, 140, 18, lift.x, 7.6, lift.z], [0xa060ff, 60, 10, -8, 3, 1.5], [0xffb070, 50, 11, -5.5, 7.2, -8], [0xffa860, 40, 10, -7, 3, 5], [0xffc890, 35, 11, 9, 3.2, -7], [0xb388ff, 40, 14, 9, 4, 3], [0xffb46a, 30, 10, -2, 3, -8]]){ const p = new T.PointLight(c, i, d, 2); p.position.set(x, y, z); scene.add(p); }

  // ---- places you can tap: the room is the menu ---------------------------------------------------------
  const spots = [
    {id:'shop', name:'Bayside Tuning', line:'Your shop. Tap a corner to walk over.', cam:[-0.6, 2.3, 13.2], at:[0.4, 3.9, -6], camP:[-3.4, 2.6, 13.9], atP:[-2.2, 3.7, -6]},
    {id:'wheels', name:'Wheels', line:'Sixteen sets on the wall. Tap one to pick it up.', cam:[-8, 2.5, 4.6], at:[-8, 2.4, -1.6], camP:[-8, 2.6, 7.4], atP:[-8, 2.5, -1.6], box:[ww.x0, 1.3, ww.z - .4, ww.x1, 3.9, ww.z + .5]},
    {id:'brakes', name:'Brakes', line:'Big brake kits in the case. Tap one to look closer.', cam:[-8, 1.5, 1.6], at:[-8, .7, -1], box:[bc.x0, 0, bc.z0, bc.x1, 1.2, bc.z1 + .2]},
    {id:'seats', name:'Seats and steering', line:'Buckets up top, wheels below. Fitting them waits for your car.', cam:[6.2, 2.2, -5], at:[11.8, 1.9, -5], box:[rw - 1, 1, -8, rw, 3.3, -2]},
    {id:'engines', name:'Engines', line:'2JZ, supercharged LS and a V8 on stands. Swaps come with the car.', cam:[6.6, 2.4, -3.6], at:[9.2, .9, -7.8], box:[6.8, 0, -9.3, 10.6, 2, -5.6]},
    {id:'tuning', name:'Tuning bay', line:'The lift is empty for now. Your car drops in here.', cam:[1.1, 1.7, 3.4], at:[4.6, 1.3, -4.6], box:[lift.x - 2.3, 0, lift.z - 1.2, lift.x + 2.3, 4, lift.z + 1.2]},
    {id:'loft', name:'The loft', line:'Couches, plants and the city. Take a breath.', cam:[-5.4, MZ + 1.6, -4], at:[-5.2, MZ + 1.8, -12], box:[lx0, MZ - .6, lz0, lx1, MZ + 2.5, lz1 + .2]},
    {id:'lounge', name:'Lounge', line:'Sit back and look over the shop.', cam:[-6.4, 1.25, 7.9], at:[3, 2.4, -5], box:[-9.5, 0, 5, -2.8, 1.2, 9.4]},
    {id:'jackets', name:'Crew jackets', line:'Crew gear. Wearing it comes later.', cam:[7.8, 1.8, 5], at:[11.5, 1.2, 5], box:[rw - 1, 0, 3.4, rw, 2, 6.8]}
  ];
  // part displays: slots filled by index.html once each model loads
  const slots = {wheels:wheelSpots.map((p, i) => ({p, i, face:[0, 0, 1], size:.62})), brakes:brakeSpots.map((p, i) => ({p, i, face:[0, 0, 1], size:.55})),
    seats:seatSpots.map((p, i) => ({p, i, face:[-1, 0, 0], size:1.3})), steering:steerSpots.map((p, i) => ({p, i, face:[-1, 0, 0], size:.46})), engines:engSpots.map((p, i) => ({p, i, face:[-1, 0, .3], size:1.05}))};
  return {scene, spots, slots, carSlot, lift, toon, grad, NICE, ink};
}

// Put a loaded part into a display slot: scale it to fit, face it outward, plain cel colours, ink outline.
// The part's meshes are merged into one mesh per colour so a wall of wheels stays cheap on a phone.
export function placePart(THREE, g, slot, toonFor, kind, mergeGeometries, ink){
  const T = THREE; g.updateMatrixWorld(true);
  const box = new T.Box3().setFromObject(g), size = box.getSize(new T.Vector3()), c = box.getCenter(new T.Vector3());
  const pal = {wheels:[0xc9ccd8, 0xc8a24a, 0x2a2a33, 0x9a7b55, 0xd6d8e2, 0x3a3a46], brakes:[0xd11f2e, 0xe6b522], seats:[0x34324a, 0xb3202e, 0x34324a], steering:[0x8a5a3a, 0x3a3848], engines:[0x9aa0ad, 0xa7abb6, 0x8d929c]}[kind] || [0xaaaaaa];
  const main = pal[(slot.i || 0) % pal.length], byCol = new Map(), all = [];
  // keep the part's own light/dark split (tyres, rubber, gaps stay dark); everything light takes the cel colour
  g.traverse(o => { if (!o.isMesh) return; const col = o.material && o.material.color ? o.material.color : new T.Color(0xaaaaaa); const l = col.r*.3 + col.g*.6 + col.b*.1, red = col.r > .4 && col.g < .25;
    const want = l < .06 ? (kind === 'steering' || kind === 'seats' ? 0x24222f : 0x111118) : kind === 'engines' && red ? 0xc41f2e : kind === 'brakes' && l < .2 ? 0x2a2a33 : main;
    const src = o.geometry, geo = new T.BufferGeometry(), pos = src.attributes.position, n = src.attributes.normal, P = new Float32Array(pos.count*3), N = new Float32Array(pos.count*3);
    for (let i = 0; i < pos.count; i++){ P[i*3] = pos.getX(i); P[i*3+1] = pos.getY(i); P[i*3+2] = pos.getZ(i); if (n){ N[i*3] = n.getX(i); N[i*3+1] = n.getY(i); N[i*3+2] = n.getZ(i); } }
    geo.setAttribute('position', new T.BufferAttribute(P, 3)); if (n) geo.setAttribute('normal', new T.BufferAttribute(N, 3)); if (src.index) geo.setIndex(Array.from(src.index.array));
    let gg = geo.index ? geo.toNonIndexed() : geo; if (!n) gg.computeVertexNormals(); gg.applyMatrix4(o.matrixWorld); gg.translate(-c.x, -c.y, -c.z);
    if (!byCol.has(want)) byCol.set(want, []); byCol.get(want).push(gg); all.push(gg); });
  const wrap = new T.Group(), inner = new T.Group(); wrap.add(inner);
  for (const [col, geos] of byCol) inner.add(new T.Mesh(mergeGeometries(geos), toonFor(col)));
  if (ink && all.length){ const o = new T.Mesh(mergeGeometries(all), ink); o.renderOrder = -1; inner.add(o); }
  // a wheel's thin axis faces the viewer; a seat stands with its tallest axis up
  if (kind === 'wheels' || kind === 'steering' || kind === 'brakes'){ const ax = slot.face_axis || ['x','y','z'].reduce((a, k) => size[k] < size[a] ? k : a, 'x'); if (ax === 'x') inner.rotation.y = Math.PI/2; else if (ax === 'y') inner.rotation.x = Math.PI/2; }
  const s = slot.size/Math.max(size.x, size.y, size.z); wrap.scale.setScalar(s);
  const f = slot.face; wrap.rotation.y = Math.atan2(f[0], f[2]);
  wrap.position.set(...slot.p); if (kind === 'seats' || kind === 'engines'){ wrap.updateMatrixWorld(true); const b2 = new T.Box3().setFromObject(wrap); wrap.position.y += slot.p[1] - b2.min.y; }
  wrap.userData = {kind, i:slot.i}; return wrap;
}
