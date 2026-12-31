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
  scene.background = new T.Color(0x0b0a18); scene.fog = new T.Fog(0x120d26, 44, 110);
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
  const W = 12, D = 12, H = 14, MZ = 4.6; // half width, back wall at z = -D, roof, loft deck height
  const ZF = 36, LEN = ZF + D, ZC = (ZF - D)/2; // long warehouse: 24 m wide by 48 m deep (about 80 by 160 ft), front door at z = ZF

  // ---- shell: floor, walls, steel frame, roof trusses ---------------------------------------------------
  // the floor is flat cel-shaded concrete: no reflections, light pools are painted shapes on top
  const floorTex = tex(512, 512, (q, w, h) => { q.fillStyle = '#3a3652'; q.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++){ q.fillStyle = i % 2 ? 'rgba(255,255,255,.025)' : 'rgba(0,0,0,.06)'; q.fillRect(Math.random()*w, Math.random()*h, 2 + Math.random()*6, 1); }
    q.strokeStyle = 'rgba(0,0,0,.35)'; q.lineWidth = 2; for (let i = 0; i <= 4; i++){ q.beginPath(); q.moveTo(i*w/4, 0); q.lineTo(i*w/4, h); q.stroke(); q.beginPath(); q.moveTo(0, i*h/4); q.lineTo(w, i*h/4); q.stroke(); } });
  floorTex.wrapS = floorTex.wrapT = T.RepeatWrapping; floorTex.repeat.set(6, 12);
  const floor = new T.Mesh(new T.PlaneGeometry(2*W, LEN), new T.MeshToonMaterial({map:floorTex, color:0xbab4dc, gradientMap:grad}));
  floor.rotation.x = -Math.PI/2; floor.position.z = ZC; scene.add(floor);
  // painted light pools under the lamps and the neon, flat like an anime background
  for (const [x, z, r, c, o] of [[-8, -.2, 2.6, 0xb06cff, .18], [-5.5, 5.4, 2.2, 0xffb46a, .12], [-2.4, -6.5, 2.4, 0xffc890, .12], [8.6, -7.2, 2.4, 0xffc890, .1], [10.8, -5, 2.2, 0xb06cff, .12]]){ const p = new T.Mesh(new T.CircleGeometry(r, 40), new T.MeshBasicMaterial({color:c, transparent:true, opacity:o, depthWrite:false})); p.rotation.x = -Math.PI/2; p.position.set(x, .01, z); scene.add(p); }
  // walls
  B(W + .2, 0, ZC, .4, H, LEN, C.wall); B(0, H, ZC, 2*W + .8, .3, LEN, C.black); // left wall is built as panels round its windows, below
  // vertical steel columns and a top rail all round; roof trusses with a little camber
  // no posts on the walls: they stay clean for the crew's own art later
  for (let z = -D + 2; z <= ZF; z += 4){ B(0, H - .55, z, 2*W, .25, .3, C.steel2); for (let k = -5; k <= 5; k++){ const g = new T.BoxGeometry(.08, .9, .08); put(g, toon(C.steel2), k*2.2, H - .95, z, 0, 0, k % 2 ? .6 : -.6); } }
  B(0, H - 1.3, ZC, .3, .25, LEN, C.steel2); for (const x of [-W/2, W/2]) B(x, H - 1.1, ZC, .25, .2, LEN, C.steel2);
  // skirting and wall panels so the walls do not read as flat
  for (const [x, z, w, d] of [[0, -D + .02, 2*W, .06], [-W + .02, ZC, .06, LEN], [W - .02, ZC, .06, LEN], [0, ZF - .02, 2*W, .06]]) { B(x, 0, z, w, .25, d, C.black); if (z !== -D + .02 && x !== -W + .02) B(x, 3.9, z, w, .12, d, C.wallHi); }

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
  function windowWall(cx, cy, w, h, facing, dd = 0){ // facing: 'z' for the back wall, 'x' for the left wall
    const ry = facing === 'z' ? 0 : Math.PI/2, n = facing === 'z' ? [0, 0, 1] : [1, 0, 0], at = d => facing === 'z' ? [cx, cy, -D - d] : [-W - d, cy, cx];
    for (const [d, map, s] of [[16, sky, 7], [9, L1, 3], [3, L2, 1.5]]){ const p = at(d + dd), hh = h*s*.9; let yc = p[1] + (d === 3 ? -h*.18 : 0); if (yc - hh/2 < -.2) yc = -.2 + hh/2; const m = plane(p[0], yc, p[2], w*s, hh, map, ry); if (map !== sky){ m.material.transparent = true; m.material.alphaTest = .02; } }
    // black backing box so nothing else shows round the layers
    const bk = new T.Mesh(new T.BoxGeometry(facing === 'z' ? w*8 : 34, h*8, facing === 'z' ? 34 : 130), new T.MeshBasicMaterial({color:0x090716, side:T.BackSide, fog:false})); bk.position.set(...(facing === 'z' ? [cx, cy, -D - 17.2] : [-W - 17.2, cy, 12])); scene.add(bk); // one long box for the side windows, so a box never cuts a neighbour's view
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
  function hole(cx, cy, w, h, facing, dd = 0){ holes.push([cx, cy, w, h, facing]); windowWall(cx, cy, w, h, facing, dd); }
  hole(-5.55, (MZ + H - .2)/2, 12.5, H - .2 - MZ, 'z'); // the whole back wall over the loft is glass, deck to roof
  hole(6.5, 8.3, 10.6, 11, 'z', .3); // tall window over the tool chests, all the way to the roof (its layers sit a hair further back, so the two never fight)
  hole(-2.6, 2.1, 4.4, 2.6, 'z');
  // tall clerestory windows down the long left wall, over the new half of the warehouse
  [16, 23.5, 31].forEach((z, i) => hole(z, 7.4, 5, 3.4, 'x', i*.15));
  // big low windows by the downstairs lounge, so you sit with the city beside you
  hole(7.4, (.8 + H - .2)/2, 8.4, H - 1, 'x', .5); // floor to roof
  // the back wall, built as a grid of panels with the window openings left out
  // back wall and long left wall, each built as a grid of panels with its window (and door) openings left out
  function panelWall(face, a0, a1, cuts){ const xs = new Set([a0, a1]), ys = new Set([0, H]); for (const [cx, cy, w, h] of cuts){ xs.add(cx - w/2); xs.add(cx + w/2); ys.add(cy - h/2); ys.add(cy + h/2); }
    const X = [...xs].sort((a, b) => a - b), Y = [...ys].sort((a, b) => a - b);
    for (let i = 0; i < X.length - 1; i++) for (let j = 0; j < Y.length - 1; j++){ const mx = (X[i] + X[i+1])/2, my = (Y[j] + Y[j+1])/2;
      if (cuts.some(([cx, cy, w, h]) => Math.abs(mx - cx) < w/2 && Math.abs(my - cy) < h/2)) continue;
      if (face === 'back') B(mx, Y[j], -D - .2, X[i+1] - X[i], Y[j+1] - Y[j], .4, C.wall);
      else if (face === 'left') B(-W - .2, Y[j], mx, .4, Y[j+1] - Y[j], X[i+1] - X[i], C.wall);
      else B(mx, Y[j], ZF + .2, X[i+1] - X[i], Y[j+1] - Y[j], .4, C.wall); } }
  panelWall('back', -W, W, holes.filter(h => h[4] === 'z')); panelWall('left', -D, ZF, holes.filter(h => h[4] === 'x'));
  const door = [0, 2.7, 9, 5.4]; panelWall('front', -W, W, [door]);

  // ---- loft (mezzanine) lounge, upper left --------------------------------------------------------------
  const lx0 = -W, lx1 = 0.6, lz0 = -D, lz1 = -2.4;
  B((lx0 + lx1)/2, MZ - .35, (lz0 + lz1)/2, lx1 - lx0, .35, lz1 - lz0, C.steel2); B((lx0 + lx1)/2, MZ - .5, lz1 - .1, lx1 - lx0, .5, .25, C.steel);
  for (const x of [-7.5, -3, lx1 - .2]) B(x, 0, lz1 - .25, .3, MZ - .4, .3, C.steel);
  // warm wood deck and a rug
  B((lx0 + lx1)/2, MZ, (lz0 + lz1)/2, lx1 - lx0, .04, lz1 - lz0, C.wood); B(-5.6, MZ + .04, -6.6, 5.4, .02, 3.6, 0x4a2f52);
  // railing: glass panes with a black top rail, a warm strip under the deck edge
  const rx0 = -10.2; for (let x = rx0; x < lx1 - .5; x += 1.5){ B(x, MZ, lz1 - .12, .06, 1.05, .06, C.black); }
  B((rx0 + lx1 - .4)/2, MZ + 1.05, lz1 - .12, lx1 - .4 - rx0, .07, .1, C.black);
  const rg = new T.Mesh(new T.BoxGeometry(lx1 - .4 - rx0, .95, .03), new T.MeshBasicMaterial({color:C.glass, transparent:true, opacity:.1})); rg.position.set((rx0 + lx1 - .4)/2, MZ + .5, lz1 - .12); scene.add(rg);
  G((lx0 + lx1)/2, MZ - .55, lz1 + .03, lx1 - lx0 - .4, .05, .05, C.warm);
  // sofas, coffee table, floor lamps, shelf, plants: a sanctuary looking out at the city
  function sofa(x, y, z, len, ry, col = C.leather){ const g = new T.Group(); const add = (gx, gy, gz, w, h, d) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), toon(col)); m.position.set(gx, gy + h/2, gz); g.add(m); };
    add(0, 0, 0, len, .42, .95); add(0, .42, -.36, len, .55, .24); add(-len/2 + .12, .3, 0, .24, .38, .95); add(len/2 - .12, .3, 0, .24, .38, .95);
    for (let i = 0; i < Math.round(len/0.9); i++) add(-len/2 + .45 + i*.9, .42, .06, .82, .12, .74);
    g.position.set(x, y, z); g.rotation.y = ry; scene.add(g); return g; }
  sofa(-7.4, MZ, -9.9, 2.8, 0, 0x6b4f3a); sofa(-3.2, MZ, -9.9, 2.6, 0, 0x6b4f3a);
  for (const [x, z] of [[-1.2, -9.4], [-5.4, -10.8]]){ Cy(x, MZ + .03, z, .18, .06, C.black); B(x - .02, MZ, z - .02, .04, 1.6, .04, C.black); const sh = new T.Mesh(new T.CylinderGeometry(.18, .26, .32, 16, 1, true), glow(0xffcf8f)); sh.position.set(x, MZ + 1.75, z); scene.add(sh); emissive.push([sh.geometry.clone().translate(x, MZ + 1.75, z), glow(0xffcf8f)]); }
  // pool table in the middle of the loft, under a low green lamp
  const pt = {x:-5.6, z:-6.6};
  B(pt.x, MZ, pt.z, 2.3, .62, 1.2, 0x3a2418); for (const sx of [-1, 1]) for (const sz of [-1, 1]) B(pt.x + sx*1.05, MZ, pt.z + sz*.5, .16, .62, .16, 0x2a1a12);
  B(pt.x, MZ + .62, pt.z, 2.7, .14, 1.6, 0x5a3622); B(pt.x, MZ + .7, pt.z, 2.4, .08, 1.3, 0x1f7a52);
  for (const [bx, bz, c] of [[.6, 0, 0xf4f1e6], [-.5, .1, C.yellow], [-.62, -.12, C.red], [-.72, .2, 0x2a52c8], [-.75, -.02, C.black], [-.86, .12, 0x7a2fb0], [-.88, -.14, 0xff7a2f]]){ const b = new T.SphereGeometry(.05, 10, 8); put(b, toon(c), pt.x + bx, MZ + .83, pt.z + bz); }
  put(new T.CylinderGeometry(.012, .02, 1.45, 6), toon(0xc8a46a), pt.x + .25, MZ + .82, pt.z + .38, .25, 0, Math.PI/2);
  B(pt.x, MZ + 2.05, pt.z, 1.9, .16, .42, 0x1f3a2a); G(pt.x, MZ + 2.02, pt.z, 1.8, .03, .36, 0xfff0c8); for (const sx of [-.7, .7]) Cy(pt.x + sx, MZ + 2.95, pt.z, .01, 1.7, C.black);
  B(-.4, MZ, -6.2, .12, 1.6, .9, 0x3a2418); for (let i = 0; i < 4; i++) put(new T.CylinderGeometry(.012, .02, 1.45, 6), toon(0xc8a46a), -.32, MZ + .78, -6.55 + i*.22, 0, 0, .05);
  // barber and salon station on the loft's left wall: counter, mirror, lit frame, chair, pole, products
  const bb = {x:-W, z:-5.6};
  B(bb.x + .35, MZ, bb.z, .7, .9, 3.2, C.black); B(bb.x + .37, MZ + .9, bb.z, .74, .05, 3.3, 0xe8e4f0);
  for (const dz of [-.8, .8]){ const mr = new T.Mesh(new T.PlaneGeometry(1.2, 1.5), new T.MeshBasicMaterial({color:0xaab8ff, transparent:true, opacity:.35})); mr.position.set(bb.x + .03, MZ + 1.85, bb.z + dz); mr.rotation.y = Math.PI/2; scene.add(mr);
    G(bb.x + .04, MZ + 1.05, bb.z + dz, .04, 1.62, .05, 0xfff1dc); B(bb.x + .03, MZ + 1.05, bb.z + dz - .65, .05, 1.62, .06, C.black); B(bb.x + .03, MZ + 1.05, bb.z + dz + .65, .05, 1.62, .06, C.black); G(bb.x + .05, MZ + 2.66, bb.z + dz, .05, .05, 1.3, 0xfff1dc); }
  for (let i = 0; i < 9; i++) Cy(bb.x + .25 + (i % 2)*.12, MZ + 1.02, bb.z - 1.4 + i*.34, .045, .18 + (i % 3)*.05, [C.cream, 0xd06aa8, 0x2a2a33, C.yellow][i % 4]);
  Cy(bb.x + .1, MZ + 1.6, bb.z + 1.85, .09, 1.1, 0xf4f1e6); for (let i = 0; i < 5; i++) put(new T.BoxGeometry(.2, .05, .2), glow(i % 2 ? C.red : 0x2a52c8), bb.x + .1, MZ + 1.15 + i*.22, bb.z + 1.85, i*.5, 0, .5);
  for (const dz of [-.8, .8]){ const cx = bb.x + 1.5, cz = bb.z + dz; Cy(cx, MZ + .04, cz, .32, .08, 0xc9ccd6); Cy(cx, MZ + .3, cz, .07, .5, 0xc9ccd6); B(cx, MZ + .55, cz, .7, .16, .66, 0x8a1e2a); B(cx + .3, MZ + .7, cz, .14, .85, .62, 0x8a1e2a); B(cx + .45, MZ + 1.55, cz, .12, .22, .32, 0x8a1e2a);
    for (const sz of [-.36, .36]) B(cx, MZ + .7, cz + sz, .62, .07, .1, 0xc9ccd6); B(cx - .5, MZ + .2, cz, .2, .05, .4, 0xc9ccd6); }
  // crew apparel wall in the loft corner: jackets and hoodies on a rail, folded tees and caps on shelves
  const ap = {x:-W, z0:-11.7, z1:-8.4};
  B(ap.x + .04, MZ, (ap.z0 + ap.z1)/2, .08, 2.6, ap.z1 - ap.z0 + .2, 0x2a2440); G(ap.x + .1, MZ + 2.55, (ap.z0 + ap.z1)/2, .04, .04, ap.z1 - ap.z0, C.neon);
  B(ap.x + .5, MZ + 1.85, (ap.z0 + ap.z1)/2, .04, .04, 2, C.steel); for (const z of [ap.z0 + .2, ap.z0 + 2.2]) B(ap.x + .3, MZ + 1.82, z, .4, .04, .04, C.steel);
  [C.black, C.red, 0xf0eef5, 0x4ff0d0, C.black, 0x7a2fb0, C.red2].forEach((c, i) => { const z = ap.z0 + .35 + i*.27; B(ap.x + .5, MZ + .9, z, .55, .88, .1, c); B(ap.x + .5, MZ + 1.62, z, .38, .2, .08, c); });
  for (let j = 0; j < 3; j++){ B(ap.x + .25, MZ + .5 + j*.55, ap.z1 - .45, .5, .04, .9, C.wood); for (let k = 0; k < 3; k++) B(ap.x + .27, MZ + .54 + j*.55, ap.z1 - .75 + k*.3, .4, .08 + (k % 2)*.04, .26, j === 2 ? [C.black, C.red, 0xf0eef5][k] : [0xf0eef5, C.black, 0x3a3550, C.red, 0x4ff0d0, C.yellow][(j*3 + k) % 6]); }
  const tee = tex(256, 256, (q, w, h) => { q.fillStyle = '#16131f'; q.fillRect(0, 0, w, h); q.font = 'italic 900 92px sans-serif'; q.textAlign = 'center'; q.lineWidth = 8; q.strokeStyle = '#fff'; q.strokeText('369', w/2, h*.52); q.fillStyle = '#e0283c'; q.fillText('369', w/2, h*.52); q.font = '800 30px sans-serif'; q.fillStyle = '#ece8ff'; q.fillText('CREW · BAYSIDE', w/2, h*.78); });
  plane(ap.x + .1, MZ + 3.15, (ap.z0 + ap.z1)/2, 1.4, 1.4, tee, Math.PI/2);

  // arcade cabinet and a gachapon machine by the loft rail: something to do between builds
  { const ax = -.35, az = -4.3; B(ax, MZ, az, .8, 1.75, .75, 0x2a1d55); B(ax - .05, MZ + 1.75, az, .86, .08, .8, C.black);
    put(new T.BoxGeometry(.06, .55, .62), glow(0x4ff0d0), ax - .38, MZ + 1.38, az, 0, 0, -.25); G(ax - .4, MZ + 1.84, az, .04, .3, .66, 0xff3f6c);
    B(ax - .5, MZ + 1, az, .42, .1, .72, C.black); for (let i = 0; i < 6; i++) Cy(ax - .58 + (i % 3)*.08, MZ + 1.11, az - .2 + Math.floor(i/3)*.32 + (i % 3)*.04, .03, .03, [C.red, C.yellow, 0x2a52c8][i % 3]);
    for (const sz of [-.39, .39]) B(ax, MZ, az + sz, .82, 1.9, .03, 0xff3f6c); }
  { const gx = -.45, gz = -2.95; B(gx, MZ, gz, .62, .9, .62, C.red); B(gx - .32, MZ + .35, gz, .04, .18, .18, 0xc9ccd6); Cy(gx - .34, MZ + .6, gz, .07, .05, 0xc9ccd6, 'x');
    const dome = new T.Mesh(new T.SphereGeometry(.34, 18, 12, 0, Math.PI*2, 0, Math.PI/2), new T.MeshBasicMaterial({color:0xe8f0ff, transparent:true, opacity:.22, depthWrite:false})); dome.position.set(gx, MZ + .9, gz); scene.add(dome);
    for (let i = 0; i < 14; i++){ const a = i*2.4, r = .08 + (i % 3)*.07, b = new T.SphereGeometry(.07, 10, 8); put(b, toon([C.yellow, 0x4ff0d0, 0xff3f6c, 0x9a4dff, 0xf4f1e6][i % 5]), gx + Math.cos(a)*r, MZ + .97 + Math.floor(i/6)*.09, gz + Math.sin(a)*r); }
    B(gx, MZ + .9, gz, .64, .04, .64, C.black); const gt = tex(256, 128, (q, w, h) => { q.fillStyle = '#ffd23f'; q.fillRect(0, 0, w, h); q.font = '900 54px sans-serif'; q.textAlign = 'center'; q.fillStyle = '#16131f'; q.fillText('ガチャ', w/2, h*.62); });
    plane(gx - .315, MZ + .62, gz, .5, .25, gt, -Math.PI/2); }

  // a straight stair up the left wall, landing on the front corner of the loft deck (the roof above stays closed for now)
  { const sx = -10.85, n = 16, rise = MZ/n, run = .36, z0 = 3.4 - run/2 + n*0;
    for (let i = 0; i < n; i++){ const y = i*rise, z = lz1 + (n - i)*run - run/2; B(sx, y, z, 1.1, rise, run, i % 4 === 3 ? 0x24222f : C.steel2); B(sx, y + rise, z + run/2 - .03, 1.1, .02, .05, C.yellow); }
    const L = Math.hypot(n*run, MZ), a = Math.atan2(MZ, n*run); put(new T.BoxGeometry(.06, .06, L), toon(C.black), sx + .58, MZ/2 + 1, lz1 + n*run/2, 0, a);
    for (let k = 0; k <= 4; k++){ const z = lz1 + n*run - k*n*run/4, y = k*MZ/4; B(sx + .58, y, z, .05, 1, .05, C.black); }
    B(sx, 0, lz1 + 1.4, 1.1, MZ - 1.6, .12, 0x1a1828); }

  // ---- plants everywhere: pots + leaf fans (and vines off the loft edge) ---------------------------------
  const leafGeo = new T.SphereGeometry(.5, 7, 5);
  function plant(x, y, z, s = 1, kind = 0){ Cy(x, y + .25*s, z, .26*s, .5*s, kind ? 0xd9d2c4 : C.pot, 'y', 14);
    const n = 9; for (let i = 0; i < n; i++){ const a = i*2.4, t = i/n, g = leafGeo.clone(); g.scale(.22*s, (.8 + t*.6)*s, .07*s); g.rotateZ(Math.cos(a)*(.5 + t*.5)); g.rotateX(Math.sin(a)*(.5 + t*.5));
      put(g, toon(i % 2 ? C.leaf : C.leaf2), x + Math.cos(a)*.18*s, y + (.75 + t*.55)*s, z + Math.sin(a)*.18*s); } }
  function vine(x, y, z, len){ for (let i = 0; i < len*6; i++){ const g = leafGeo.clone(); g.scale(.12, .07, .1); put(g, toon(i % 3 ? C.leaf2 : C.leaf), x + Math.sin(i*1.7)*.08, y - i*.16, z + Math.cos(i*1.3)*.05); } }
  for (const [x, y, z, s] of [[-9.6, MZ, -11.2, 1.2], [-.2, MZ, -10.8, 1.2], [-10.9, MZ, -3.2, 1], [-3.4, MZ, -3.1, .9], [-11, 0, 9.5, 2.4], [11, 0, 8.5, 2], [-3.6, 0, -1.2, 1.1], [10.8, 0, -1.5, 1.3], [1.2, 0, -10.6, 1.2], [-9.4, 0, 3.4, 1.3]]) plant(x, y, z, s);
  for (const x of [-9.2, -7.4, -6.1, -3.8, -1.6]) vine(x, MZ - .1, lz1 + .02, 1 + (x*7 % 3 + 3) % 3 * .5);

  // ---- logo and banners ---------------------------------------------------------------------------------
  const logo = tex(1024, 512, (q, w, h) => { q.clearRect(0, 0, w, h); q.fillStyle = '#16131f'; q.fillRect(0, 0, w, h);
    q.save(); q.translate(w/2, h*.42); for (const sd of [-1, 1]){ for (let i = 0; i < 6; i++){ q.fillStyle = i % 2 ? '#d8d6e6' : '#f3f1ff'; q.beginPath(); q.moveTo(sd*150, -10 + i*14); q.lineTo(sd*(330 - i*22), -70 + i*26); q.lineTo(sd*(300 - i*24), -52 + i*26); q.lineTo(sd*150, 8 + i*14); q.fill(); } } q.restore();
    q.font = 'italic 900 190px sans-serif'; q.textAlign = 'center'; q.lineWidth = 14; q.strokeStyle = '#ffffff'; q.strokeText('369', w/2, h*.52); q.fillStyle = '#e0283c'; q.fillText('369', w/2, h*.52);
    q.font = '900 92px sans-serif'; q.fillStyle = '#f2f0ff'; q.fillText('BAYSIDE', w/2, h*.76); q.font = '700 52px sans-serif'; q.fillStyle = '#c7c4da'; q.fillText('TUNING', w/2, h*.9); });
  // the shop's big sign spans the front wall over the door (see the front half below)
  const banner = (txt, jp) => tex(256, 512, (q, w, h) => { q.fillStyle = '#16131f'; q.fillRect(0, 0, w, h); q.strokeStyle = '#3a3550'; q.lineWidth = 6; q.strokeRect(8, 8, w - 16, h - 16);
    q.save(); q.translate(w/2, h/2); q.rotate(-Math.PI/2); q.fillStyle = '#ece8ff'; q.textAlign = 'center'; q.font = jp ? '900 120px sans-serif' : 'italic 900 96px sans-serif'; q.fillText(txt, 0, 34); q.restore(); });
  [['369'], ['ϟ'], ['LIMITLESS'], ['テツ', 1]].forEach(([t, jp], i) => { const x = 2.4 + i*2.7; plane(x, 6.3, -D + .5, 1.6, 3.2, banner(t, jp)).rotation.z = 0; B(x - .9, 7.92, -D + .5, 1.8, .06, .06, C.black); Cy(x, 9.4, -D + .5, .01, 3, C.black); });

  // ---- wheel wall, front left: two rows under purple light, glass brake case below ----------------------
  // an L of rims in the back corner under the loft: one run along the back wall, one along the left wall
  const ww = {x0:-11.0, x1:-4.8, z:-11.45, z0:-11.0, z1:-3.0, x:-11.45}, wh = MZ - .55;
  B((ww.x0 + ww.x1)/2 - .3, 0, -11.75, ww.x1 - ww.x0 + .9, wh, .2, 0x1a1828); B(-11.75, 0, (ww.z0 + ww.z1)/2, .2, wh, ww.z1 - ww.z0 + .6, 0x1a1828);
  for (const y of [1.48, 2.58, 3.68]){ B((ww.x0 + ww.x1)/2, y - .02, -11.6, ww.x1 - ww.x0 + .2, .05, .32, C.steel); G((ww.x0 + ww.x1)/2, y - .06, -11.42, ww.x1 - ww.x0, .035, .035, C.neon);
    B(-11.6, y - .02, (ww.z0 + ww.z1)/2, .32, .05, ww.z1 - ww.z0 + .2, C.steel); G(-11.42, y - .06, (ww.z0 + ww.z1)/2, .035, .035, ww.z1 - ww.z0, C.neon); }
  G((ww.x0 + ww.x1)/2, wh - .08, -11.62, ww.x1 - ww.x0, .04, .04, C.warm); G(-11.62, wh - .08, (ww.z0 + ww.z1)/2, .04, .04, ww.z1 - ww.z0, C.warm);
  const wheelSpots = [];
  for (let r = 0; r < 2; r++) for (let i = 0; i < 8; i++) wheelSpots.push({p:[ww.x0 + .35 + i*((ww.x1 - ww.x0 - .7)/7), 2.0 + r*1.1, ww.z], face:[0, 0, 1]});
  for (let r = 0; r < 2; r++) for (let i = 0; i < 9; i++) wheelSpots.push({p:[ww.x, 2.0 + r*1.1, ww.z0 + .35 + i*((ww.z1 - ww.z0 - .7)/8)], face:[1, 0, 0]});
  // a low lit plinth along the left run
  B(-11.2, 0, (ww.z0 + ww.z1)/2, .8, .5, ww.z1 - ww.z0, C.black); G(-10.79, .48, (ww.z0 + ww.z1)/2, .02, .03, ww.z1 - ww.z0 - .1, C.neon);
  for (let i = 0; i < 5; i++) Cy(-11.2, .7, ww.z0 + .8 + i*1.6, .34, .26, C.black, 'y', 18);
  // brake case along the foot of the back run
  const bc = {x0:-10.9, x1:-5.0, z0:-11.45, z1:-10.6};
  B((bc.x0 + bc.x1)/2, 0, (bc.z0 + bc.z1)/2, bc.x1 - bc.x0, .5, bc.z1 - bc.z0, C.black); B((bc.x0 + bc.x1)/2, .5, (bc.z0 + bc.z1)/2, bc.x1 - bc.x0, .04, bc.z1 - bc.z0 - .05, C.steel2);
  const caseGlass = new T.Mesh(new T.BoxGeometry(bc.x1 - bc.x0, .62, bc.z1 - bc.z0), new T.MeshBasicMaterial({color:0xcfd8ff, transparent:true, opacity:.12, depthWrite:false})); caseGlass.position.set((bc.x0 + bc.x1)/2, .85, (bc.z0 + bc.z1)/2); scene.add(caseGlass);
  for (const z of [bc.z0, bc.z1]) for (const y of [.5, 1.16]) B((bc.x0 + bc.x1)/2, y, z, bc.x1 - bc.x0, .03, .03, C.steel);
  G((bc.x0 + bc.x1)/2, 1.14, (bc.z0 + bc.z1)/2, bc.x1 - bc.x0 - .2, .02, .5, 0xfff1dc, .55);
  const brakeSpots = [[-10, .84, -11.03], [-8.6, .84, -11.03], [-7.2, .84, -11.03], [-5.8, .84, -11.03]];

  // under the loft: workshop with shelves, red chests, a bench, warm lamps
  for (const x of [-3.2, -1.4]) { B(x, 0, -11.5, 1.5, 1, .7, C.red); for (let j = 0; j < 5; j++) B(x, .12 + j*.17, -11.14, 1.42, .025, .03, 0xc9ccd6); }
  B(-.1, 0, -11.5, .9, 1.35, .7, C.red2); B(-2.4, 1.6, -11.75, 4.2, 1.4, .1, 0x3a3550);
  for (let i = 0; i < 16; i++) B(-4.2 + (i % 8)*.5, 1.9 + Math.floor(i/8)*.5, -11.68, .12, .28, .05, [0xc9ccd6, C.yellow, C.red][i % 3]);
  for (const x of [-3.4, -1.2]) { const lp = new T.Mesh(new T.ConeGeometry(.28, .3, 16, 1, true), glow(0xffd8a0)); lp.position.set(x, MZ - .75, -9); scene.add(lp); emissive.push([lp.geometry.clone().translate(x, MZ - .75, -9), glow(0xffd8a0)]); }

  // two showcases under the loft so the corner is not a dead room: a lit wheel turntable and a glass parts case
  const tt = {x:-3.3, z:-6.4};
  Cy(tt.x, .18, tt.z, .95, .36, C.black, 'y', 32); Cy(tt.x, .37, tt.z, .9, .03, 0x2b2938, 'y', 32); G(tt.x, .34, tt.z + .9, 1.1, .04, .04, C.neon);
  const ring = new T.Mesh(new T.TorusGeometry(.93, .025, 6, 48), glow(C.neon)); ring.rotation.x = Math.PI/2; ring.position.set(tt.x, .36, tt.z); scene.add(ring);
  const tg2 = new T.Mesh(new T.CylinderGeometry(.92, .92, 1.5, 32, 1, true), new T.MeshBasicMaterial({color:0xcfd8ff, transparent:true, opacity:.08, depthWrite:false, side:T.DoubleSide})); tg2.position.set(tt.x, 1.15, tt.z); scene.add(tg2);
  Cy(tt.x, MZ - .45, tt.z, .3, .1, C.black); const spot1 = new T.Mesh(new T.ConeGeometry(.9, MZ - .9, 20, 1, true), new T.MeshBasicMaterial({color:0xfff3d6, transparent:true, opacity:.06, depthWrite:false, side:T.DoubleSide})); spot1.position.set(tt.x, (MZ - .5)/2 + .4, tt.z); scene.add(spot1);
  const pc = {x:-1, z:-8.6};
  B(pc.x, 0, pc.z, 1.9, .5, .7, C.black); B(pc.x, 2.3, pc.z, 1.95, .12, .72, C.black); for (const sx of [-.95, .95]) B(pc.x + sx, .5, pc.z, .05, 1.8, .7, C.black);
  for (const y of [1.05, 1.65]) { B(pc.x, y, pc.z, 1.85, .03, .66, 0xcfd8ff); G(pc.x, y + .02, pc.z + .3, 1.8, .02, .02, 0xfff1dc); } G(pc.x, 2.28, pc.z, 1.8, .02, .5, 0xfff1dc, .8);
  const pglass = new T.Mesh(new T.BoxGeometry(1.85, 1.8, .66), new T.MeshBasicMaterial({color:0xcfd8ff, transparent:true, opacity:.1, depthWrite:false})); pglass.position.set(pc.x, 1.4, pc.z); scene.add(pglass);
  const showSign = tex(512, 128, (q, w, h) => { q.fillStyle = '#16131f'; q.fillRect(0, 0, w, h); q.font = 'italic 900 64px sans-serif'; q.textAlign = 'center'; q.fillStyle = '#ffd23f'; q.fillText('NEW IN', w/2, h*.7); });
  plane(pc.x, 2.6, pc.z + .37, 1.4, .35, showSign);
  const showSlots = {wheels:[{p:[tt.x, 1.0, tt.z], spin:true, size:.95}], steering:[{p:[pc.x - .45, 1.33, pc.z], size:.4}, {p:[pc.x + .45, 1.33, pc.z], size:.4}], brakes:[{p:[pc.x - .45, .82, pc.z], size:.42}, {p:[pc.x + .45, .82, pc.z], size:.42}], seats:[], engines:[]};

  // the store's other side: a Nardi steering wall facing the rims, closing the corner into a little shop
  const nw = {x:.25, z0:-10.6, z1:-4.4};
  B(nw.x, 0, (nw.z0 + nw.z1)/2, .16, 3.6, nw.z1 - nw.z0, 0x1a1828); B(nw.x - .08, 3.6, (nw.z0 + nw.z1)/2, .3, .08, nw.z1 - nw.z0, C.black);
  for (const y of [1.05, 1.95, 2.85]) G(nw.x - .1, y, (nw.z0 + nw.z1)/2, .03, .03, nw.z1 - nw.z0 - .2, C.neon);
  G(nw.x + .1, 3.4, (nw.z0 + nw.z1)/2, .03, .05, nw.z1 - nw.z0 - .2, C.neon);
  const store = tex(512, 128, (q, w, h) => { q.fillStyle = '#16131f'; q.fillRect(0, 0, w, h); q.font = 'italic 900 70px sans-serif'; q.textAlign = 'center'; q.fillStyle = '#e0283c'; q.fillText('369', w*.3, h*.7); q.fillStyle = '#f2f0ff'; q.fillText('STORE', w*.66, h*.7); });
  plane(nw.x + .09, 2.7, (nw.z0 + nw.z1)/2, 2.6, .65, store, Math.PI/2);
  const nardiSpots = []; for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) nardiSpots.push({p:[nw.x - .45, 1.45 + r*.9, nw.z0 + .55 + i*1.02], face:[-1, 0, 0], size:.42, name:'steer_nardi_torino'});

  // ---- lift bay: two-post lift, empty, ready for a car -------------------------------------------------
  const lift = {x:4.6, z:-4.6}, lifts = [lift, {x:-6.4, z:15.4}, {x:-6.4, z:22.2}, {x:-6.4, z:29}];
  const carSlots = [];
  lifts.forEach((L, li) => { const hero = li === 0, pc = hero ? C.blue : [C.red, 0x2a2a33, C.blue][li - 1], hw = hero ? 3.4 : 2.9, hd = hero ? 3.6 : 3.3;
    for (const sx of [-1, 1]){ const x = L.x + sx*1.55;
      B(x, 0, L.z, .45, 3.9, .5, pc); B(x, 0, L.z, .8, .08, .8, C.steel); B(x, 3.9, L.z, .55, .12, .6, C.steel);
      for (const sz of [-1, 1]){ const g = new T.BoxGeometry(1.25, .12, .2); put(g, toon(C.yellow), x - sx*.62, .48, L.z + sz*.45, sz*sx*.35); B(x - sx*1.15, .44, L.z + sz*(.45 + .35*sx*sz*.6), .3, .08, .3, C.black); } }
    B(L.x, 3.95, L.z, 3.6, .14, .22, pc);
    // bay lines round each lift
    for (const [x, z, w, d] of [[L.x, L.z - hd, 2*hw, .12], [L.x, L.z + hd, 2*hw, .12], [L.x - hw, L.z, .12, 2*hd], [L.x + hw, L.z, .12, 2*hd]]) G(x, .005, z, w, .01, d, C.yellow);
    if (!hero){ G(L.x, H - 3.4, L.z, .14, .1, 4.6, C.cool); G(L.x - 1.2, H - 3.4, L.z, .14, .1, 4.6, C.cool); G(L.x + 1.2, H - 3.4, L.z, .14, .1, 4.6, C.cool); for (const sz of [-2.2, 2.2]) Cy(L.x, H - 2.3, L.z + sz, .01, 2.2, C.black);
      const pl = new T.Mesh(new T.CircleGeometry(3, 40), new T.MeshBasicMaterial({color:0x9fb4ff, transparent:true, opacity:.09, depthWrite:false})); pl.rotation.x = -Math.PI/2; pl.position.set(L.x, .012, L.z); scene.add(pl);
      const cs = new T.Group(); cs.position.set(L.x, .02, L.z); cs.name = 'carSlot' + li; scene.add(cs); carSlots.push(cs); } });
  for (let i = 0; i < 6; i++) G(lift.x - 2.6 + i*1.04, .006, lift.z + 3.9, .5, .01, .1, C.yellow);
  // hexagon light ring above the bay
  const hexR = 3.6, hexY = 8.6;
  for (let i = 0; i < 6; i++){ const a0 = i*Math.PI/3, a1 = a0 + Math.PI/3, x0 = lift.x + Math.cos(a0)*hexR, z0 = lift.z + Math.sin(a0)*hexR, x1 = lift.x + Math.cos(a1)*hexR, z1 = lift.z + Math.sin(a1)*hexR;
    const len = Math.hypot(x1 - x0, z1 - z0), g = new T.BoxGeometry(len, .12, .22); put(g, glow(C.cool), (x0 + x1)/2, hexY, (z0 + z1)/2, -Math.atan2(z1 - z0, x1 - x0));
    const s = new T.BoxGeometry(.3, .14, .26); put(s, toon(C.black), x0, hexY + .02, z0); Cy(x0, (hexY + H - .55)/2, z0, .012, H - .55 - hexY, C.black); }
  const hexIn = 1.5; for (let i = 0; i < 6; i++){ const a0 = i*Math.PI/3 + Math.PI/6, x0 = lift.x + Math.cos(a0)*hexIn, z0 = lift.z + Math.sin(a0)*hexIn, x1 = lift.x + Math.cos(a0)*(hexR*.86), z1 = lift.z + Math.sin(a0)*(hexR*.86);
    put(new T.BoxGeometry(Math.hypot(x1 - x0, z1 - z0), .08, .14), glow(C.cool), (x0 + x1)/2, hexY, (z0 + z1)/2, -Math.atan2(z1 - z0, x1 - x0)); }
  const pool = new T.Mesh(new T.CircleGeometry(4.6, 48), new T.MeshBasicMaterial({color:0x9fb4ff, transparent:true, opacity:.14, depthWrite:false})); pool.rotation.x = -Math.PI/2; pool.position.set(lift.x, .012, lift.z); pool.renderOrder = 3; scene.add(pool);
  // the empty slot where a car will drop in (index.html exposes garage.dropCar)
  const carSlot = new T.Group(); carSlot.position.set(lift.x, .02, lift.z); carSlot.name = 'carSlot'; scene.add(carSlot);

  // back wall right: tool chests, bench, tyre stack, compressor
  for (let i = 0; i < 4; i++){ const x = 1.6 + i*1.25; B(x, 0, -11.45, 1.15, 1.1 + (i % 2)*.35, .75, i === 2 ? C.black : C.red); for (let j = 0; j < 5; j++) B(x, .18 + j*.18, -11.06, 1.05, .025, .03, 0xc9ccd6); B(x, 1.1 + (i % 2)*.35, -11.45, 1.15, .05, .75, C.steel); }
  B(7.9, 0, -11.4, 2.4, .9, .8, C.steel2); B(7.9, .9, -11.4, 2.5, .06, .85, C.wood); B(7.9, 1.4, -11.75, 2.4, 1.1, .06, 0x3a3550);
  for (let j = 0; j < 4; j++) Cy(10.6, .14 + j*.27, -11.1, .33, .25, C.black); Cy(10.6, 1.25, -11.1, .2, .02, C.steel);

  // ---- right wall: bucket seats on a lit shelf, steering wheels below, crew jacket rack -----------------
  const rw = W - .1;
  
  B(rw - .05, 0, -5, .1, 4.2, 6.8, 0x4a4470);
  for (let i = 0; i < 4; i++){ Cy(rw - .5, 4.25, -7.4 + i*1.6, .07, .25, C.black); const sp = new T.Mesh(new T.ConeGeometry(.45, 1.6, 16, 1, true), new T.MeshBasicMaterial({color:0xfff3d6, transparent:true, opacity:.1, depthWrite:false, side:T.DoubleSide})); sp.position.set(rw - .7, 3.35, -7.4 + i*1.6); scene.add(sp); }
  // bucket seats on lit plinths in the store corner, beside the rim walls and the showcases
  const seatSpots = [[-9.4, .36, -6.6], [-7.8, .36, -6.6], [-6.2, .36, -6.6]];
  for (const [x, , z] of seatSpots){ B(x, 0, z, 1.2, .34, 1.2, C.black); G(x, .33, z + .61, 1.2, .03, .03, C.neon); G(x + .61, .33, z, .03, .03, 1.2, C.neon); Cy(x, MZ - .42, z, .25, .08, C.black); }
  const tagS = tex(256, 64, (q, w, h) => { q.fillStyle = '#16131f'; q.fillRect(0, 0, w, h); q.font = '800 34px sans-serif'; q.textAlign = 'center'; q.fillStyle = '#ece8ff'; q.fillText('SEATS · 369 STORE', w/2, h*.68); });
  plane(-7.8, .17, -5.99, 1.1, .28, tagS);
  const steerSpots = [[rw - .4, 1.35, -7.2], [rw - .4, 1.35, -5.75], [rw - .4, 1.35, -4.25], [rw - .4, 1.35, -2.8]]; // off the wall so the whole wheel shows
  // a helmet bench and a speed-shop style tyre wall where the jacket rack used to be (the clothes moved up to the loft)
  for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) Cy(rw - .4, .45 + r*.72, 3.2 + i*.75, .34, .26, C.black, 'x', 18);
  for (let r = 0; r < 3; r++) B(rw - .45, .08 + r*.72, 5.1, .7, .04, 4.6, C.steel);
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
  // the BAYSIDE piece now fills the left wall by the exit, floor to the windows
  plane(-W + .06, 2.75, 29.6, 12.6, 5.25, mural, Math.PI/2, false);
  B(-W + .04, .1, 29.6, .04, .1, 12.8, C.black); B(-W + .04, 5.38, 29.6, .04, .1, 12.8, C.black);

  // ---- the long front half: drive lane from the roll-up door, crew bays, tyre racks, snack bar ---------
  // roll-up door with ribs, a man door, the logo over the door
  // the roll-up door is up: its drum sits over the opening and the lot shows through
  Cy(0, door[3] + .35, ZF + .3, .42, door[2] + .3, 0x2b2938, 'z'); B(0, door[3] - .1, ZF + .2, door[2] - .1, .14, .14, C.steel);
  for (const sx of [-1, 1]) for (let j = 0; j < 9; j++) B(sx*(door[2]/2 + .12), j*.6, ZF - .05, .24, .6, .12, j % 2 ? C.black : C.yellow);
  B(0, door[3], ZF - .05, door[2] + .5, .2, .14, C.black);
  // the big sign across the whole front wall, inside over the door and outside facing the lot
  const bigSign = tex(2048, 420, (q, w, h) => { q.fillStyle = '#16131f'; q.fillRect(0, 0, w, h); q.strokeStyle = '#3a3550'; q.lineWidth = 8; q.strokeRect(10, 10, w - 20, h - 20);
    // "369" big and centred with wings, "MOTORSPORT" underneath
    const cx = w/2; q.save(); q.translate(cx, h*.34); for (const sd of [-1, 1]) for (let i = 0; i < 6; i++){ q.fillStyle = i % 2 ? '#d8d6e6' : '#f3f1ff'; q.beginPath(); q.moveTo(sd*230, -14 + i*16); q.lineTo(sd*(560 - i*40), -90 + i*30); q.lineTo(sd*(520 - i*42), -66 + i*30); q.lineTo(sd*230, 6 + i*16); q.fill(); } q.restore();
    q.textAlign = 'center'; q.font = 'italic 900 250px sans-serif'; q.lineWidth = 16; q.strokeStyle = '#ffffff'; q.strokeText('369', cx, h*.58); q.fillStyle = '#e0283c'; q.fillText('369', cx, h*.58);
    q.fillStyle = '#e0283c'; q.fillRect(cx - 520, h*.66, 1040, 8); q.font = 'italic 900 110px sans-serif'; q.lineWidth = 10; q.strokeStyle = '#0b0912'; q.strokeText('MOTORSPORT', cx, h*.9); q.fillStyle = '#f2f0ff'; q.fillText('MOTORSPORT', cx, h*.9); });
  for (const [z, ry] of [[ZF - .12, Math.PI], [ZF + .44, 0]]){ plane(0, 9, z, 22.4, 4.6, bigSign, ry); G(0, 6.62, z + (ry ? .02 : -.02), 22.4, .06, .06, C.warm); G(0, 11.36, z + (ry ? .02 : -.02), 22.4, .06, .06, C.neon); }
  B(0, 6.6, ZF - .06, 22.8, 4.84, .06, C.black); B(0, 6.6, ZF + .46, 22.8, 4.84, .06, C.black);
  B(8, 0, ZF - .02, 1.1, 2.3, .08, 0x3a3550); G(8, 2.5, ZF - .08, .6, .22, .04, 0x4ff0d0);
  // ---- front lot outside the door: parking for cars waiting on work, lamp posts, fence, the city beyond --
  const lotZ = ZF + .2, lotD = 26;
  const lot = new T.Mesh(new T.PlaneGeometry(34, lotD), new T.MeshToonMaterial({color:0x2e2a44, gradientMap:grad})); lot.rotation.x = -Math.PI/2; lot.position.set(5, -.01, lotZ + lotD/2); scene.add(lot);
  B(0, -.01, lotZ + 1.6, door[2] + 2, .03, 3.2, 0x3a3652);
  const lotSlots = [];
  for (const row of [0, 1]){ const z0 = lotZ + 7 + row*9.5;
    for (let i = 0; i < 6; i++){ const x = -7.5 + i*5; G(x - 2.5, .004, z0, .12, .01, 5.6, 0xf0eef5, .8); if (i === 5) G(x + 2.5, .004, z0, .12, .01, 5.6, 0xf0eef5, .8);
      B(x, 0, z0 + (row ? 2.3 : -2.3), 1.6, .14, .25, C.yellow); const cs = new T.Group(); cs.position.set(x, .02, z0); cs.rotation.y = row ? 0 : Math.PI; cs.name = 'lotSlot'; scene.add(cs); lotSlots.push(cs); } }
  for (const [x, z] of [[-10.5, lotZ + 11.7], [5, lotZ + 11.7], [20, lotZ + 11.7], [-10.5, lotZ + 23], [20, lotZ + 23]]){ B(x, 0, z, .18, 7, .18, C.steel); B(x, 7, z, 1.6, .16, .4, C.steel); G(x, 6.95, z, 1.4, .05, .3, 0xfff1dc);
    const pl = new T.Mesh(new T.CircleGeometry(4, 32), new T.MeshBasicMaterial({color:0xffd9a0, transparent:true, opacity:.08, depthWrite:false})); pl.rotation.x = -Math.PI/2; pl.position.set(x, .003, z); scene.add(pl); }
  for (let x = -12; x <= 22; x += 2.2){ B(x, 0, lotZ + lotD, .06, 2.2, .06, C.steel); } B(5, 2.1, lotZ + lotD, 34, .05, .05, C.steel); B(5, 1, lotZ + lotD, 34, .04, .04, C.steel);
  // the neighbour's tall wall closes the lot on the left, with a second piece of the crew's graffiti on it
  B(-W - .3, 0, lotZ + lotD/2, .6, 9, lotD + .4, 0x2a2650); plane(-W + .02, 3, lotZ + 12, 14, 5.8, mural, Math.PI/2, false);
  const lotSign = tex(512, 256, (q, w, h) => { q.fillStyle = '#16131f'; q.fillRect(0, 0, w, h); q.font = 'italic 900 90px sans-serif'; q.textAlign = 'center'; q.fillStyle = '#ffd23f'; q.fillText('SERVICE', w/2, h*.45); q.font = '800 48px sans-serif'; q.fillStyle = '#ece8ff'; q.fillText('LOT · 369 ONLY', w/2, h*.8); });
  B(-9.5, 0, lotZ + 3.4, .12, 3, .12, C.steel); plane(-9.5, 3.6, lotZ + 3.4, 2.4, 1.2, lotSign, Math.PI*.85);
  // the right side of the lot: a neighbour's tall wall, and the shop's front wall carries on to meet it
  B(22.8, 0, lotZ + lotD/2, .6, 10, lotD + .4, 0x2a2650); B(17.5, 0, ZF + .2, 11, 10, .4, 0x2a2650); G(22.45, 9.2, lotZ + lotD/2, .05, .06, lotD, C.neon);
  for (const [d, map, sw, sh, y] of [[80, sky, 320, 120, 24], [60, L1, 200, 70, 12]]){ const m = plane(22.8 + d, y, lotZ + 20, sw, sh, map, -Math.PI/2); if (map !== sky){ m.material.transparent = true; m.material.alphaTest = .02; } }
  // the city across the street: the same layered facade, far enough that fog and depth do the rest
  for (const [d, map, sw, sh, y] of [[70, sky, 320, 120, 24], [52, L1, 240, 80, 10], [34, L2, 170, 50, 4]]){ const m = plane(0, y, lotZ + d, sw, sh, map, Math.PI); if (map !== sky){ m.material.transparent = true; m.material.alphaTest = .02; } }

  // ---- kart pit: a small scissor lift with an open mini drift kart, between the front lift and the lot -----
  const kp = {x:-6.4, z:34.1};
  for (const [x, z, w, d] of [[kp.x, kp.z - 1.4, 3.6, .1], [kp.x, kp.z + 1.4, 3.6, .1], [kp.x - 1.8, kp.z, .1, 2.9], [kp.x + 1.8, kp.z, .1, 2.9]]) G(x, .005, z, w, .01, d, C.yellow);
  B(kp.x, 0, kp.z, 1.3, .06, 2.1, C.steel); for (const sz of [-1, 1]) put(new T.BoxGeometry(.06, .06, 1.9), toon(C.red), kp.x + sz*.55, .2, kp.z, 0, sz*.18); B(kp.x, .36, kp.z, 1.25, .06, 2, C.red);
  // the kart: tube frame, side pods in crew purple, little bucket, wheel, fat tyres, a wing
  { const ky = .42, kx = kp.x, kz = kp.z, pur = 0x7a3cff;
    B(kx, ky, kz, .85, .05, 1.55, C.steel2); B(kx - .4, ky + .05, kz, .1, .16, 1.0, pur); B(kx + .4, ky + .05, kz, .1, .16, 1.0, pur); B(kx, ky + .04, kz + .82, .9, .14, .14, pur);
    B(kx, ky + .05, kz - .2, .42, .32, .4, 0x24222f); B(kx, ky + .25, kz - .38, .42, .38, .08, 0x24222f); Cy(kx, ky + .42, kz + .28, .015, .5, C.black, 'z'); Cy(kx, ky + .56, kz + .52, .13, .03, 0x3a3848, 'z', 18);
    for (const [sx, sz, r, w] of [[-.48, .55, .14, .16], [.48, .55, .14, .16], [-.52, -.55, .17, .22], [.52, -.55, .17, .22]]){ Cy(kx + sx, ky + .1, kz + sz, r, w, C.black, 'x', 16); Cy(kx + sx + (sx > 0 ? .005 : -.005), ky + .1, kz + sz, r*.55, w + .01, 0xc8a24a, 'x', 12); }
    B(kx, ky + .5, kz - .75, .8, .04, .2, pur); for (const sx of [-.32, .32]) B(kx + sx, ky + .1, kz - .75, .04, .4, .04, C.black); B(kx, ky + .04, kz - .7, .3, .12, .2, C.steel); }
  B(kp.x + 2.4, 0, kp.z - .6, .7, .9, .5, C.red); for (let j = 0; j < 3; j++) Cy(kp.x + 2.4, .1 + j*.2 + .9, kp.z + .5, .2, .18, C.black);
  const kartSign = tex(512, 128, (q, w, h) => { q.fillStyle = '#16131f'; q.fillRect(0, 0, w, h); q.font = 'italic 900 72px sans-serif'; q.textAlign = 'center'; q.fillStyle = '#ffd23f'; q.fillText('KART PIT', w/2, h*.72); });
  B(kp.x - 2.2, 0, kp.z + 1, .1, 2.6, .1, C.steel); plane(kp.x - 2.2, 2.75, kp.z + 1, 1.8, .45, kartSign, Math.PI*.8);

  // chevrons painted down the drive lane, pointing into the shop
  for (let z = ZF - 3; z > 6; z -= 3.2) for (const sx of [-1, 1]) put(new T.BoxGeometry(1.5, .012, .32), glow(z > 13 ? C.yellow : 0xf0eef5, .85), sx*.62, .012, z, sx*.6);
  for (const x of [-2.6, 2.6]) G(x, .006, (ZF + 4)/2, .1, .01, ZF - 6, 0xf0eef5, .5);
  // crew bays along the right wall: six spaces for the crew's builds, each with a wheel stop, number and a lit tube above
  const bayZ = [13.4, 17, 20.6, 24.2, 27.8, 31.4];
  for (const z of [...bayZ.map(z => z - 1.8), bayZ[5] + 1.8]) G(W - 3.2, .005, z, 6.2, .01, .12, C.yellow);
  bayZ.forEach((z, i) => { B(W - .9, 0, z, .3, .14, 1.8, C.black); B(W - .9, .14, z, .32, .02, .3, C.yellow);
    const nt = tex(128, 128, (q, w, h) => { q.clearRect(0, 0, w, h); q.font = 'italic 900 84px sans-serif'; q.textAlign = 'center'; q.fillStyle = 'rgba(240,238,245,.85)'; q.fillText('0' + (i + 1), w/2, h*.75); });
    const n = new T.Mesh(new T.PlaneGeometry(1.2, 1.2), new T.MeshBasicMaterial({map:nt, transparent:true, depthWrite:false})); n.rotation.x = -Math.PI/2; n.rotation.z = Math.PI/2; n.position.set(W - 5.6, .014, z); scene.add(n);
    G(W - 3.4, H - 3.2, z, 3.4, .1, .14, C.cool); Cy(W - 4.8, H - 2.2, z, .01, 2, C.black); Cy(W - 2, H - 2.2, z, .01, 2, C.black);
    const pl = new T.Mesh(new T.CircleGeometry(1.7, 32), new T.MeshBasicMaterial({color:0x9fb4ff, transparent:true, opacity:.08, depthWrite:false})); pl.rotation.x = -Math.PI/2; pl.position.set(W - 3.4, .011, z); scene.add(pl); });
  const baySlots = bayZ.map(z => { const g = new T.Group(); g.position.set(W - 3.6, .02, z); g.rotation.y = -Math.PI/2; scene.add(g); return g; });
  const crew = tex(1024, 256, (q, w, h) => { q.fillStyle = '#16131f'; q.fillRect(0, 0, w, h); q.font = 'italic 900 120px sans-serif'; q.textAlign = 'center'; q.lineWidth = 10; q.strokeStyle = '#0b0912'; q.fillStyle = '#4ff0d0'; q.strokeText('CREW PARKING', w/2, h*.6); q.fillText('CREW PARKING', w/2, h*.6);
    q.font = '800 40px sans-serif'; q.fillStyle = '#ffd23f'; q.fillText('クルー専用 · 415 · NO DRIFTING INSIDE', w/2, h*.88); });
  plane(W - .06, 6.2, 22.4, 7, 1.75, crew, -Math.PI/2); G(W - .08, 5.25, 22.4, .04, .05, 7, C.neon);
  // left side: tyre racks, then a snack bar with a fridge and a vending machine, plants and a bench by the door
  for (let r = 0; r < 3; r++){ B(-W + .6, .05 + r*.9, 16.4, .9, .05, 5, C.steel); for (let i = 0; i < 7; i++) Cy(-W + .6, .45 + r*.9, 14.2 + i*.7, .36, .26, C.black, 'x', 18); }
  for (const z of [13.9, 18.9]) B(-W + .6, 0, z, .08, 2.7, .08, C.steel);
  B(-W + .5, 0, 25.5, .9, 1, 5, C.wood); B(-W + .52, 1, 25.5, 1, .06, 5.1, 0xe8e4f0); for (let i = 0; i < 4; i++) Cy(-W + 1.7, .38, 23.8 + i*1.1, .22, .76, C.black); for (let i = 0; i < 4; i++) Cy(-W + 1.7, .78, 23.8 + i*1.1, .26, .06, C.red);
  B(-W + .2, 1.6, 25.5, .1, 1.4, 4.6, 0x3a3550); const menu = tex(512, 256, (q, w, h) => { q.fillStyle = '#16131f'; q.fillRect(0, 0, w, h); q.textAlign = 'left'; q.font = '900 46px sans-serif'; q.fillStyle = '#ffd23f'; q.fillText('SNACKS', 24, 56);
    q.font = '700 32px sans-serif'; q.fillStyle = '#ece8ff'; ['Ube halo-halo', 'Lumpia x6', 'Garlic noodles', 'Thai iced tea', 'Spam musubi'].forEach((t, i) => q.fillText(t, 24, 100 + i*32)); q.fillStyle = '#4ff0d0'; q.fillText('お疲れ様', 340, 230); });
  plane(-W + .27, 2.3, 25.5, 2.6, 1.3, menu, Math.PI/2);
  B(-W + .55, 0, 29.3, 1, 2.1, 1, 0xd9d6e6); B(-W + 1.06, .9, 29.3, .03, .7, .7, 0x9aa0ad);
  B(-W + .55, 0, 31.1, 1, 2.2, 1.2, C.red); G(-W + 1.07, .9, 31.1, .03, 1.1, .8, 0xbfe9ff); G(-W + 1.07, 2.02, 31.1, .03, .14, 1, 0xffd23f);
  B(-W + .7, 0, 34.2, .7, .45, 2.4, C.wood);
  for (const [x, z, s] of [[-W + .8, 21, 1.6], [-W + .8, 33, 1.4], [W - 1, 34.4, 1.8], [-3.4, 35.2, 1.1], [5, 34.6, 1.2]]) plant(x, 0, z, s);

  // ---- neon accents and a warm entry strip --------------------------------------------------------------
  G(0, .02, ZF - .8, 9, .02, .06, C.neon, .7); 

  // ---- merge, add lights -------------------------------------------------------------------------------
  const ink = makeInk(T); for (const [mat, geos] of bins){ const g = mergeGeometries(geos.map(g => g.index ? g.toNonIndexed() : g)); const m = new T.Mesh(g, mat); scene.add(m); if (mat.isMeshToonMaterial){ const o = new T.Mesh(g, ink); o.renderOrder = -1; scene.add(o); } }
  scene.add(new T.HemisphereLight(0x9a8cff, 0x3a2a4a, 1.9)); scene.add(new T.AmbientLight(0x3a3060, 1.1));
  const key = new T.DirectionalLight(0xc9c2ff, 1.1); key.position.set(6, 12, 9); scene.add(key);
  for (const [c, i, d, x, y, z] of [[C.cool, 140, 18, lift.x, 7.6, lift.z], [0xa060ff, 70, 11, -7.6, 3, -7.4], [0xffb070, 50, 11, -5.5, 7.2, -8], [0xffa860, 40, 10, -7, 3, 5], [0xffc890, 35, 11, 9, 3.2, -7], [0xb388ff, 40, 14, 9, 4, 3], [0xffb46a, 30, 10, -2, 3, -8], [C.cool, 70, 16, 8, 8, 17], [C.cool, 70, 16, 8, 8, 28], [0xffa860, 45, 12, -8, 3.5, 27], [0xb388ff, 40, 14, -8, 4, 17], [0xffb070, 40, 12, 0, 6, 33], [0xffb070, 30, 9, -1.5, MZ + 2.4, -4], [0xffd9a0, 60, 16, 0, 6, ZF + 11], [0xffd9a0, 40, 16, -14, 6, ZF + 18], [0xffd9a0, 40, 16, 14, 6, ZF + 18]]){ const p = new T.PointLight(c, i, d, 2); p.position.set(x, y, z); scene.add(p); }

  // ---- places you can tap: the room is the menu ---------------------------------------------------------
  const spots = [
    {id:'shop', name:'Bayside Tuning', line:'Your shop. Tap a corner to walk over.', cam:[-0.6, 2.3, 13.2], at:[0.4, 3.9, -6], camP:[-3.4, 2.6, 13.9], atP:[-2.2, 3.7, -6]},
    {id:'wheels', name:'Rim showcase', line:'Two walls of rims in the corner. Tap one to pick it up.', cam:[-4.4, 2.3, -2.9], at:[-10.6, 2.4, -9.6], camP:[-4.2, 2.4, -2.6], atP:[-10, 2.4, -8.6], box:[-12, 1.3, -12, ww.x1 + .2, 3.9, ww.z1 + .3]},
    {id:'brakes', name:'Brakes', line:'Big brake kits in the case. Tap one to look closer.', cam:[-8, 1.6, -8.2], at:[-8, .8, -11], box:[bc.x0, 0, bc.z0, bc.x1, 1.2, bc.z1 + .2]},
    {id:'seats', name:'Seats', line:'Bucket seats in the store corner. Fitting them waits for your car.', cam:[-6.2, 1.9, -2.6], at:[-7.8, .8, -6.6], box:[-10.1, 0, -7.3, -5.5, 1.7, -5.9]},
    {id:'steering', name:'Steering wheels', line:'Wheels on the wall. Fitting them waits for your car.', cam:[7.2, 1.7, -5], at:[11.8, 1.4, -5], box:[rw - .6, .8, -7.8, rw, 1.9, -2.2]},
    {id:'nardi', name:'Nardi wall', line:'Classic Nardi wheels across from the rims. Fitting them waits for your car.', cam:[-4.4, 1.9, -7.4], at:[.2, 1.9, -7.4], box:[nw.x - .7, .9, nw.z0, nw.x, 3, nw.z1]},
    {id:'engines', name:'Engines', line:'2JZ, supercharged LS and a V8 on stands. Swaps come with the car.', cam:[6.6, 2.4, -3.6], at:[9.2, .9, -7.8], box:[6.8, 0, -9.3, 10.6, 2, -5.6]},
    {id:'tuning', name:'Tuning bay', line:'The lift is empty for now. Your car drops in here.', cam:[1.1, 1.7, 3.4], at:[4.6, 1.3, -4.6], box:[lift.x - 2.3, 0, lift.z - 1.2, lift.x + 2.3, 4, lift.z + 1.2]},
    {id:'loft', name:'The loft', line:'Couches, plants and the city. Take a breath.', cam:[-5.4, MZ + 1.6, -4], at:[-5.2, MZ + 1.8, -12], box:[lx0 + 2, MZ - .6, -10.6, lx1 - 2, MZ + .3, lz1 + .2]},
    {id:'lounge', name:'Lounge', line:'Sit back and look over the shop.', cam:[-6.4, 1.25, 7.9], at:[3, 2.4, -5], box:[-9.5, 0, 5, -2.8, 1.2, 9.4]},
    {id:'showcase', name:'Showcases', line:'The wheel of the week turns on the stand. New parts sit in the case.', cam:[-1.6, 1.6, -2.6], at:[-2.2, 1.1, -7.6], box:[tt.x - 1, 0, pc.z - .4, pc.x + 1, 2.4, tt.z + 1]},
    {id:'apparel', name:'Crew merch', line:'Jackets, hoodies, tees and caps. Wearing it comes later.', cam:[-8.2, MZ + 1.6, -8.6], at:[-11.8, MZ + 1.3, -10], box:[ap.x, MZ, ap.z0, ap.x + 1.1, MZ + 3.8, ap.z1]},
    {id:'barber', name:'Barber and salon', line:'Two chairs and the mirrors. Fresh cuts come later.', cam:[-7.6, MZ + 1.5, -4.4], at:[-11.8, MZ + 1.3, -5.6], box:[bb.x, MZ, bb.z - 1.8, bb.x + 2, MZ + 2.8, bb.z + 2.1]},
    {id:'pool', name:'Pool table', line:'Rack them up. Games come later.', cam:[-3, MZ + 2.1, -3.6], at:[pt.x, MZ + .7, pt.z], box:[pt.x - 1.4, MZ, pt.z - .8, pt.x + 1.4, MZ + 1.1, pt.z + .8]},
    {id:'arcade', name:'Arcade and gachapon', line:'One coin, one capsule. Prizes come later.', cam:[-3.2, MZ + 1.6, -3.4], at:[-.4, MZ + 1.1, -3.7], box:[-1, MZ, -5, .2, MZ + 2.1, -2.5]},
    {id:'bays', name:'Crew bays', line:'Six bays for the crew. Their Pandem builds park here later.', cam:[1.2, 3.2, 22.4], at:[10, .8, 22.4], box:[W - 6.4, 0, 11.6, W, 1, 33.2]},
    {id:'snacks', name:'Snack bar', line:'Fridge, vending and stools. Food comes with each region.', cam:[-4.8, 1.8, 26.4], at:[-11.6, 1.3, 27.4], box:[-W, 0, 22.8, -W + 2, 2.3, 32]},
    {id:'lifts', name:'Work bays', line:'Three more lifts down the floor. Cars come later.', cam:[1.6, 3, 22.2], at:[-6.4, 1.2, 22.2], box:[-9.4, 0, 12, -3.4, 4.1, 32.4]},
    {id:'lot', name:'Front lot', line:'Cars waiting on work park out front.', cam:[2, 3.6, ZF + 2.5], at:[5, 1.6, ZF + 22], box:[-W, -.1, ZF + 3, 22, .6, ZF + lotD]},
    {id:'karts', name:'Kart pit', line:'The crew kart on its own little lift. Kart racing comes later.', cam:[-2.4, 1.9, 30.4], at:[-6.4, .5, 34.1], box:[kp.x - 1.6, 0, kp.z - 1.2, kp.x + 1.6, 1.3, kp.z + 1.2]},
    {id:'door', name:'Shop door', line:'The whole shop, end to end. Driving in comes later.', cam:[2.2, 4.2, ZF - 1.4], at:[-1, 3.4, -6], box:[-door[2]/2, 0, ZF - .4, door[2]/2, door[3], ZF + .2]}
  ];
  // part displays: slots filled by index.html once each model loads
  const slots = {wheels:wheelSpots.map((w, i) => ({...w, i, size:.62})), brakes:brakeSpots.map((p, i) => ({p, i, face:[0, 0, 1], size:.55})),
    seats:seatSpots.map((p, i) => ({p, i, face:[0, 0, 1], size:1.15})), steering:[...steerSpots.map(p => ({p, face:[-1, 0, 0], size:.46})), ...nardiSpots].map((sl, i) => ({...sl, i})), engines:engSpots.map((p, i) => ({p, i, face:[-1, 0, .3], size:1.05}))};
  // keep the camera inside the building, or out in the front lot through the open door
  const clamp = p => { if (p.z > ZF + .5){ p.x = Math.max(-W + .4, Math.min(21, p.x)); p.y = Math.max(.6, Math.min(14, p.y)); p.z = Math.min(ZF + lotD - 1, p.z); return; }
    if (p.z > ZF - .7 && (Math.abs(p.x) > door[2]/2 - .4 || p.y > door[3] - .3)) p.z = ZF - .7;
    p.x = Math.max(-W + .6, Math.min(W - .6, p.x)); p.y = Math.max(.5, Math.min(H - .8, p.y)); p.z = Math.max(-D + .6, p.z); };
  // ---- shop pets: a Maine Coon who naps on the couch and a Doberman from the front lot, best friends -------
  function pet(parts){ const g = new T.Group(), inner = new T.Group(); g.add(inner); const legs = [];
    for (const [kind, c, x, y, z, sx, sy, sz, rx = 0, leg] of parts){ const geo = kind === 'b' ? new T.BoxGeometry(1, 1, 1) : kind === 'c' ? new T.ConeGeometry(.5, 1, 6) : kind === 'y' ? new T.CylinderGeometry(.5, .5, 1, 8) : new T.SphereGeometry(.5, 12, 9);
      const m = new T.Mesh(geo, toon(c)); m.scale.set(sx, sy, sz); m.position.set(x, y, z); m.rotation.x = rx; const o = new T.Mesh(geo, ink); m.add(o);
      if (leg){ const pv = new T.Group(); pv.position.set(x, y + sy/2, z); m.position.set(0, -sy/2, 0); pv.add(m); inner.add(pv); legs.push(pv); } else inner.add(m); }
    return {g, inner, legs}; }
  // Orchid's cat: a pure white Maine Coon with odd eyes, one blue and one gold. Tetsu's dog: a white Doberman, icy blue eyes, pink nose.
  const tab = 0xf2efe8, tab2 = 0xdcd5ca, cream = 0xfbf9f4;
  const cat = pet([['s', tab, 0, .34, 0, .36, .32, .7], ['s', cream, 0, .4, .27, .3, .3, .26], ['s', tab, 0, .55, .42, .26, .24, .24], ['s', cream, 0, .5, .53, .14, .1, .1],
    ['c', tab, -.08, .7, .42, .07, .13, .05], ['c', tab, .08, .7, .42, .07, .13, .05], ['c', tab2, -.08, .79, .42, .02, .06, .02], ['c', tab2, .08, .79, .42, .02, .06, .02],
    ['s', 0x4fa2ff, -.06, .57, .53, .035, .035, .02], ['s', 0xf0b030, .06, .57, .53, .035, .035, .02], ['s', 0xd88a8a, 0, .52, .58, .025, .02, .02],
    ['b', tab2, 0, .5, -.05, .3, .03, .08], ['b', tab2, 0, .48, -.2, .32, .03, .08], ['b', tab2, 0, .46, .1, .28, .03, .07],
    ['s', tab, 0, .42, -.42, .16, .16, .22, -.6], ['s', tab2, 0, .58, -.55, .17, .17, .22, -1], ['s', tab, 0, .76, -.6, .16, .16, .2, -1.4],
    ['y', tab, -.11, 0, .2, .09, .22, .09, 0, 1], ['y', tab, .11, 0, .2, .09, .22, .09, 0, 1], ['y', tab, -.11, 0, -.2, .1, .22, .1, 0, 1], ['y', tab, .11, 0, -.2, .1, .22, .1, 0, 1]]);
  const blk = 0xf0ece6, tan = 0xdcd2c6;
  const dog = pet([['s', blk, 0, .58, 0, .3, .32, .78], ['s', tan, 0, .56, .3, .22, .24, .2], ['s', blk, 0, .86, .44, .2, .22, .24], ['b', blk, 0, .82, .6, .1, .1, .22], ['b', tan, 0, .78, .63, .1, .06, .18],
    ['c', blk, -.07, 1.02, .42, .06, .2, .04], ['c', blk, .07, 1.02, .42, .06, .2, .04], ['s', 0x6fb4e8, -.06, .9, .54, .03, .025, .02], ['s', 0x6fb4e8, .06, .9, .54, .03, .025, .02], ['s', 0xc98a8a, 0, .84, .72, .04, .035, .035],
    ['y', 0xc41f2e, 0, .72, .36, .17, .04, .17], ['y', blk, 0, .66, -.42, .04, .18, .04, .9],
    ['y', blk, -.1, .05, .26, .06, .45, .06, 0, 1], ['y', blk, .1, .05, .26, .06, .45, .06, 0, 1], ['y', blk, -.1, .05, -.26, .07, .45, .07, 0, 1], ['y', blk, .1, .05, -.26, .07, .45, .07, 0, 1],
    ['b', tan, -.1, .02, .28, .07, .08, .08], ['b', tan, .1, .02, .28, .07, .08, .08], ['b', tan, -.1, .02, -.24, .07, .08, .08], ['b', tan, .1, .02, -.24, .07, .08, .08]]);
  cat.g.position.set(-6, .54, 8.6); dog.g.position.set(6, 0, ZF + 8); scene.add(cat.g, dog.g);
  const pets = {cat:{...cat, name:"Orchid's cat", line:'A white Maine Coon with one blue eye and one gold. Runs the shop.', stops:[[-6, .54, 8.6, 14], [-2.6, 0, 3.4, 4], [-2.2, 0, -4.4, 6], [1.2, 0, 7.6, 3], [-1.4, 0, 17, 5], [-4.6, .54, 8.6, 10], [2, 0, 1, 4]], speed:.55},
    dog:{...dog, name:"Tetsu's dog", line:'A white Doberman with icy blue eyes. Guards the lot, best friends with the cat.', stops:[[6, 0, ZF + 8, 6], [13, 0, ZF + 14, 5], [-4, 0, ZF + 12, 6], [17, 0, ZF + 4, 4], [2, 0, ZF + 18, 5]], speed:1.1, door:[0, 0, ZF - 1]}};

  for (const [k, list] of Object.entries(showSlots)) for (const sl of list) slots[k].push({...sl, i:slots[k].length, face:[0, 0, 1]});
  return {scene, spots, slots, carSlot, carSlots, lotSlots, baySlots, pets, lift, toon, grad, NICE, ink, clamp};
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
  wrap.userData = {kind, i:slot.i, spin:!!slot.spin, face:slot.face}; return wrap;
}

// Park a car model in a slot (a Group placed in the scene): real length, nose along the slot's +z,
// flat cel colours (body in the given paint, glass tinted, trim dark), one ink outline. Draw calls stay low.
// the crew's cars, from the owner's Drive, slimmed; where each one parks and its flat paint
export const CARS = [
  {f:'car_sil80', name:'Tetsu\'s Sil80', len:4.52, color:0xf2f0f5, at:['hero']},
  {f:'car_s13_rocket_bunny', name:'Rocket Bunny S13', len:4.55, color:0x7a3cff, at:['lift', 0]},
  {f:'car_r34_gtr', name:'Skyline R34 GT-R', len:4.6, color:0x2d5cff, at:['lift', 1]},
  {f:'car_rx7_fc3s', name:'RX-7 FC3S', len:4.33, color:0xf4f2ec, at:['lift', 2]},
  {f:'car_e46_pandem', name:'Pandem E46 M3', len:4.55, color:0xc41f2e, at:['bay', 0]},
  {f:'car_e30_pandem', name:'Pandem E30', len:4.36, color:0xe8e2d2, at:['bay', 1]},
  {f:'car_r33_lm', name:'Skyline R33 LM', len:4.68, color:0x2a8a7a, at:['bay', 2]},
  {f:'car_r32_gtr', name:'Skyline R32 GT-R', len:4.55, color:0x4a4a58, at:['bay', 3]},
  {f:'car_rx7_fd_duckwing', name:'RX-7 FD', len:4.3, color:0xe8b020, at:['bay', 4]},
  {f:'car_civic_ek9', name:'Civic Type R EK9', len:4.18, color:0xf2f2f0, at:['bay', 5]},
  {f:'car_mr2_w20', name:'MR2 SW20', len:4.17, color:0xd11f2e, at:['lot', 7]},
  {f:'car_993_rs', name:'911 Carrera RS 993', len:4.25, color:0x9aa8c0, at:['lot', 2]},
  {f:'car_e36_m3', name:'E36 M3', len:4.43, color:0x264a8a, at:['lot', 9]}];

export function placeCar(THREE, g, slot, toonFor, opt, mergeGeometries, ink){
  const T = THREE; g.updateMatrixWorld(true);
  const prims = []; g.traverse(o => { if (o.isMesh) prims.push(o); });
  const triCount = o => (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count)/3;
  const isGlass = m => m && (m.transparent || m.opacity < .99 || /glass|win(?!g)/i.test(m.name || ''));
  const lumOf = m => { const c = m && m.color ? m.color : new T.Color(.7, .7, .7); return c.r*.3 + c.g*.6 + c.b*.1; };
  let body = prims.find(o => /paint|carpaint|body(?!_win|_chrome)/i.test(o.material && o.material.name || '') && !isGlass(o.material));
  if (!body){ let best = 0; for (const o of prims){ if (isGlass(o.material) || lumOf(o.material) < .06) continue; const n = triCount(o); if (n > best){ best = n; body = o; } } }
  const bodyMat = body && body.material, byCol = new Map(), all = [];
  for (const o of prims){ const m = o.material; if (m && m.opacity === 0) continue;
    const col = m === bodyMat ? opt.color : isGlass(m) ? 0x202639 : lumOf(m) < .06 ? 0x14141a : lumOf(m) > .5 ? 0xb8bcc8 : 0x4a4d5e;
    const src = o.geometry, geo = new T.BufferGeometry(), pos = src.attributes.position, n = src.attributes.normal, P = new Float32Array(pos.count*3), N = new Float32Array(pos.count*3);
    for (let i = 0; i < pos.count; i++){ P[i*3] = pos.getX(i); P[i*3+1] = pos.getY(i); P[i*3+2] = pos.getZ(i); if (n){ N[i*3] = n.getX(i); N[i*3+1] = n.getY(i); N[i*3+2] = n.getZ(i); } }
    geo.setAttribute('position', new T.BufferAttribute(P, 3)); if (n) geo.setAttribute('normal', new T.BufferAttribute(N, 3)); if (src.index) geo.setIndex(Array.from(src.index.array));
    let gg = geo.index ? geo.toNonIndexed() : geo; if (!n) gg.computeVertexNormals(); gg.applyMatrix4(o.matrixWorld);
    if (!byCol.has(col)) byCol.set(col, []); byCol.get(col).push(gg); if (!isGlass(m)) all.push(gg); }
  const inner = new T.Group();
  for (const [col, geos] of byCol) inner.add(new T.Mesh(mergeGeometries(geos), toonFor(col)));
  if (ink && all.length){ const o = new T.Mesh(mergeGeometries(all), ink); o.renderOrder = -1; inner.add(o); }
  // long axis to z, scale to the real length, wheels on the ground
  let box = new T.Box3().setFromObject(inner), size = box.getSize(new T.Vector3());
  if (size.x > size.z) inner.rotation.y = Math.PI/2; inner.updateMatrixWorld(true);
  box = new T.Box3().setFromObject(inner); size = box.getSize(new T.Vector3());
  const s = opt.len/size.z; const wrap = new T.Group(); wrap.add(inner); wrap.scale.setScalar(s);
  const c = box.getCenter(new T.Vector3()); inner.position.set(-c.x, -box.min.y, -c.z); if (opt.flip) wrap.rotation.y = Math.PI;
  wrap.position.y = opt.y || 0; slot.add(wrap); wrap.userData = {car:opt.name, line:opt.line || ''}; return wrap;
}
