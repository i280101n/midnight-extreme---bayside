// 369 Motorsport warehouse on Pier 30: the player's home base, built to the owner's floor sketches and concept art.
// The room is the menu: tap the wheel wall, the brake case, the seat wall, the engine stands,
// the lift or the loft, and the camera walks there. No menu bar.
// Shared by index.html (three.js 0.170 in the browser) and tools/preview.mjs (offline render check).
// Units are metres. x runs from the bay (left) to the right, z from the back wall (-40) to the front door (+40), y up.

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
  scene.background = new T.Color(0x0b0a18); scene.fog = new T.Fog(0x120d26, 70, 230);
  // ---- cel shading: every surface steps through three tones -------------------------------------------
  const ramp = new Uint8Array([60,60,60,255, 150,150,150,255, 255,255,255,255]);
  const grad = new T.DataTexture(ramp, 3, 1, T.RGBAFormat); grad.minFilter = grad.magFilter = T.NearestFilter; grad.needsUpdate = true;
  const mats = {};
  const toon = (c, o = {}) => { const k = c + JSON.stringify(o); return mats[k] || (mats[k] = new T.MeshToonMaterial({color:c, gradientMap:grad, ...o})); };
  const glowM = {}; const glow = (c, op = 1) => { const k = c + '/' + op; return glowM[k] || (glowM[k] = new T.MeshBasicMaterial({color:c, transparent:op < 1, opacity:op, fog:false})); };
  // static boxes are merged per material, so the whole room is a handful of draw calls
  const bins = new Map(), emissive = [];
  // ---- the 40% smaller hangar (Jan 1): the plan is laid out on the old 160 x 300 ft grid, then every piece is moved onto a
  // tighter grid about 95 x 180 ft. Long pieces (walls, decks, floors) are squeezed; furniture, lifts, tools and cars keep their real size
  // and only move. Wall-side strips keep their depth so things against a wall stay against it.
  const pl = (xs, ys, k) => v => { const n = xs.length; if (v <= xs[0]) return ys[0] + (v - xs[0])*k; if (v >= xs[n - 1]) return ys[n - 1] + (v - xs[n - 1])*k;
    for (let i = 0; i < n - 1; i++) if (v <= xs[i + 1]) return ys[i] + (v - xs[i])*(ys[i + 1] - ys[i])/(xs[i + 1] - xs[i]); return v; };
  const MX = [[-24, -22.8, 6.4, 7.6, 10, 11.2, 22.8, 24], [-15, -13.8, 2.2, 3.4, 7, 8.2, 14.4, 15.6]];
  const MZ_ = [[-40, -38.8, -29.2, -28, -25.6, -24.4, -13.2, -12, -10.8, 10.8, 12, 13.2, 50.2, 51.4], [-27.5, -26.3, -20.7, -19.5, -15.9, -14.7, -9.9, -8.7, -7.5, 4.5, 5.7, 6.9, 26.3, 27.5]];
  const fx = pl(MX[0], MX[1], .6), fz = pl(MZ_[0], MZ_[1], .6), ix = pl(MX[1], MX[0], 1/.6), iz = pl(MZ_[1], MZ_[0], 1/.6);
  const fy = y => y <= 12.5 ? y : 12.5 + (y - 12.5)*.6, iy = y => y <= 12.5 ? y : 12.5 + (y - 12.5)/.6;
  const mp = a => [fx(a[0]), fy(a[1]), fz(a[2])];
  function mapGeo(geo){ geo.computeBoundingBox(); const b = geo.boundingBox; if (b.isEmpty() || b.max.x - b.min.x > 300 || b.max.z - b.min.z > 300) return; const P = geo.attributes.position;
    for (const [ax, f] of [['x', fx], ['y', fy], ['z', fz]]){ const lo = b.min[ax], hi = b.max[ax], get = ax === 'x' ? 'getX' : ax === 'y' ? 'getY' : 'getZ', set = ax === 'x' ? 'setX' : ax === 'y' ? 'setY' : 'setZ';
      if (hi - lo > 3) for (let i = 0; i < P.count; i++) P[set](i, f(P[get](i))); else { const c = (lo + hi)/2, d = f(c) - c; if (d) for (let i = 0; i < P.count; i++) P[set](i, P[get](i) + d); } }
    P.needsUpdate = true; geo.boundingBox = null; }
  let ANCH = null; // pieces of one piece of furniture move together
  const anchor = (x, z, fn) => { if (ANCH) return fn(); const n0 = scene.children.length; ANCH = [fx(x) - x, fz(z) - z]; try { return fn(); } finally { const [dx, dz] = ANCH; ANCH = null;
    for (let i = n0; i < scene.children.length; i++){ const o = scene.children[i]; o.position.x += dx; o.position.z += dz; o.userData.mapped = true; } } };
  // every solid piece also becomes a box the walker bumps into (slanted pieces like ramps are handled on their own)
  const cols = [], ra = a => Math.abs(Math.sin(2*a)) < 1e-4;
  function put(geo, mat, x, y, z, ry = 0, rx = 0, rz = 0){ geo.rotateX(rx); geo.rotateZ(rz); geo.rotateY(ry); geo.translate(x, y, z); if (ANCH) geo.translate(ANCH[0], 0, ANCH[1]); else mapGeo(geo);
    if (!mat.isMeshBasicMaterial && geo.type !== 'ShapeGeometry' && geo.type !== 'PlaneGeometry' && ra(rx) && ra(rz) && !(mat.color && [0x2f7a3a, 0x4f9a3c].includes(mat.color.getHex()))){ geo.computeBoundingBox(); cols.push(geo.boundingBox.clone()); } if (!bins.has(mat)) bins.set(mat, []); bins.get(mat).push(geo); if (mat.isMeshBasicMaterial) emissive.push([geo, mat]); }
  const B = (x, y, z, w, h, d, c, ry = 0) => put(new T.BoxGeometry(w, h, d), typeof c === 'object' ? c : toon(c), x, y + h/2, z, ry);      // y = bottom
  const G = (x, y, z, w, h, d, c, op) => put(new T.BoxGeometry(w, h, d), glow(c, op), x, y + h/2, z);
  const Cy = (x, y, z, r, h, c, axis = 'y', seg = 20) => { const g = new T.CylinderGeometry(r, r, h, seg); put(g, typeof c === 'object' ? c : toon(c), x, y, z, 0, axis === 'z' ? Math.PI/2 : 0, axis === 'x' ? Math.PI/2 : 0); };
  const Sp = (x, y, z, r, c) => put(new T.SphereGeometry(r, 12, 9), typeof c === 'object' ? c : toon(c), x, y, z);
  const tex = (w, h, draw) => { const cv = mk(w, h), q = cv.getContext('2d'); draw(q, w, h); const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };
  const plane = (x, y, z, w, h, map, ry = 0, basic = true, op = 1) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), basic ? new T.MeshBasicMaterial({map, transparent:op < 1, opacity:op, fog:false}) : new T.MeshToonMaterial({map, gradientMap:grad})); m.position.set(x, y, z); m.rotation.y = ry; scene.add(m); return m; };


  // ---- prop kit: real silhouettes with rounded edges, each piece separate so it can be restyled later ----------
  const RB = (x, y, z, w, h, d, c, r = .04, ry = 0) => { r = Math.min(r, w/2 - .005, h/2 - .005, d/2 - .005); const sh = new T.Shape(), a = w/2 - r, b = h/2 - r;
    sh.moveTo(-a, -h/2); sh.lineTo(a, -h/2); sh.quadraticCurveTo(w/2, -h/2, w/2, -b); sh.lineTo(w/2, b); sh.quadraticCurveTo(w/2, h/2, a, h/2); sh.lineTo(-a, h/2); sh.quadraticCurveTo(-w/2, h/2, -w/2, b); sh.lineTo(-w/2, -b); sh.quadraticCurveTo(-w/2, -h/2, -a, -h/2);
    const g = new T.ExtrudeGeometry(sh, {depth:Math.max(.001, d - 2*r), bevelEnabled:true, bevelThickness:r, bevelSize:0, bevelSegments:1, curveSegments:2}); g.translate(0, 0, -(d - 2*r)/2);
    put(g, typeof c === 'object' ? c : toon(c), x, y + h/2, z, ry); };
  const rot = (x, z, ry, dx, dz) => [x + dx*Math.cos(ry) + dz*Math.sin(ry), z - dx*Math.sin(ry) + dz*Math.cos(ry)];
  const caster = (x, y, z) => { Cy(x, y + .06, z, .05, .04, C.black, 'x', 10); B(x, y + .1, z, .06, .04, .06, C.steel); };
  // rolling tool chest: cabinet of drawers with pulls, a top box with a lid, a side handle
  const toolChest_ = (x, z, ry = 0, col = C.red, tall = false) => { const w = 1.15, d = .62, h1 = .86, h2 = .42;
    for (const [dx, dz] of [[-.5, -.24], [.5, -.24], [-.5, .24], [.5, .24]]){ const [px, pz] = rot(x, z, ry, dx, dz); caster(px, 0, pz); }
    RB(x, .14, z, w, h1, d, col, .035, ry); const drawers = [.12, .12, .14, .14, .18, .16]; let y = .18;
    for (const dh of drawers){ const [fx, fz] = rot(x, z, ry, 0, d/2 + .005); B(fx, y + dh - .025, fz, w - .12, .012, .012, C.black, ry); const [hx, hz] = rot(x, z, ry, 0, d/2 + .03); B(hx, y + dh*.55, hz, w*.55, .025, .025, 0xc9ccd6, ry); y += dh - .005; }
    RB(x, .14 + h1 + .02, z, w, h2, d - .06, col, .03, ry); const [lx, lz] = rot(x, z, ry, 0, d/2 - .03); B(lx, .14 + h1 + .02 + h2*.5, lz, w - .12, .012, .012, C.black, ry);
    const [kx, kz] = rot(x, z, ry, 0, 0); RB(kx, .14 + h1 + .02 + h2, kz, w + .02, .05, d - .04, C.black, .02, ry);
    const [sx, sz] = rot(x, z, ry, w/2 + .06, 0); B(sx, .72, sz, .03, .03, d*.7, 0xc9ccd6, ry); for (const e of [-1, 1]){ const [ex, ez] = rot(x, z, ry, w/2 + .03, e*d*.34); B(ex, .72, ez, .06, .03, .03, 0xc9ccd6, ry); }
    const [bx, bz] = rot(x, z, ry, -w/2 + .2, d/2 + .008); plane(bx, .14 + h1 - .1, bz, .26, .1, badge369, ry);
    if (tall){ const [hx, hz] = rot(x, z, ry, 0, -.1); RB(hx, 1.5, hz, w, .55, .36, col, .03, ry); const [gx, gz] = rot(x, z, ry, 0, .085); B(gx, 1.56, gz, w - .14, .4, .01, 0x2b2938, ry); } };
  // a three-tray tool cart with a push handle
  const toolCart_ = (x, z, ry = 0, col = C.red) => { for (const [dx, dz] of [[-.36, -.2], [.36, -.2], [-.36, .2], [.36, .2]]){ const [px, pz] = rot(x, z, ry, dx, dz); caster(px, 0, pz); const [ux, uz] = rot(x, z, ry, dx*1.05, dz*1.05); B(ux, .12, uz, .035, .78, .035, C.steel2, ry); }
    for (const y of [.2, .5, .84]){ RB(x, y, z, .86, .07, .52, col, .02, ry); const [lx, lz] = rot(x, z, ry, 0, .27); B(lx, y + .07, lz, .84, .03, .015, col, ry); }
    for (const [dx, c] of [[-.25, 0xc9ccd6], [-.08, C.yellow], [.1, C.black], [.26, 0xc9ccd6]]){ const [tx, tz] = rot(x, z, ry, dx, 0); B(tx, .91, tz, .05, .04, .3, c, ry); }
    const [hx, hz] = rot(x, z, ry, -.5, 0); Cy(hx, .95, hz, .02, .5, 0xc9ccd6, ry ? 'x' : 'z', 8); };
  // a real tyre: a rounded torus with a rim disc and spokes
  const tyre = (x, y, z, r = .33, w = .24, axis = 'y') => anchor(x, z, () => tyre_(x, y, z, r, w, axis)), tyre_ = (x, y, z, r = .33, w = .24, axis = 'y') => { const tube = w/2, tg = new T.TorusGeometry(r - tube*.9, tube, 7, 22); tg.scale(1, 1, 1.05);
    const rg = new T.CylinderGeometry(r*.62, r*.62, w*.78, 18); rg.rotateX(Math.PI/2);
    const sp = []; for (let k = 0; k < 5; k++){ const s = new T.BoxGeometry(r*1.15, r*.12, w*.82); s.rotateZ(k*Math.PI/5); sp.push(s); }
    const orient = g => { if (axis === 'y') g.rotateX(Math.PI/2); else if (axis === 'x') g.rotateY(Math.PI/2); g.translate(x, y, z); return g; };
    put(orient(tg), toon(0x141319), 0, 0, 0); put(orient(rg), toon(0x2b2938), 0, 0, 0); for (const s of sp) put(orient(s), toon(0x9aa0ad), 0, 0, 0); };
  const tyreStack_ = (x, z, n = 4) => { for (let j = 0; j < n; j++) tyre(x, .13 + j*.245, z, .33, .24, 'y'); };
  // steel shelving: uprights, braces, shelves and boxes of parts
  const shelving_ = (x, z, w, d, h, levels, ry = 0, boxes = true) => { for (const dx of [-w/2, w/2]) for (const dz of [-d/2, d/2]){ const [px, pz] = rot(x, z, ry, dx, dz); B(px, 0, pz, .05, h, .05, 0x2a52c8, ry); }
    for (const dx of [-w/2, w/2]){ const [px, pz] = rot(x, z, ry, dx, 0); put(new T.BoxGeometry(.02, .02, Math.hypot(d, h/levels)), toon(0x2a52c8), px, h/(2*levels), pz, ry, Math.atan2(h/levels, d)); }
    for (let i = 0; i < levels; i++){ const y = .12 + i*(h - .2)/(levels - 1 || 1); B(x, y, z, w, .04, d, C.steel2, ry); const [fx, fz] = rot(x, z, ry, 0, d/2); B(fx, y - .02, fz, w, .08, .03, 0xe87a2a, ry);
      if (boxes && i < levels - 0) { let cx = -w/2 + .12; let k = i*3; while (cx < w/2 - .2){ const bw = .28 + ((k*37) % 5)*.05, bh = .2 + ((k*13) % 4)*.06; if (cx + bw > w/2 - .06) break; const [bx, bz] = rot(x, z, ry, cx + bw/2, 0); B(bx, y + .04, bz, bw, bh, d*.78, [0xa8794a, 0xb8895a, 0x24222f, 0xc9ccd6, 0xa8794a][k % 5], ry); const [tx, tz] = rot(x, z, ry, cx + bw/2, d*.39 + .004); B(tx, y + .04 + bh*.45, tz, bw*.6, .05, .005, [0xf0eef5, C.red, C.yellow][k % 3], ry); cx += bw + .05; k++; } } } };
  // a stool and an office chair
  const stool_ = (x, z, h = .78, col = C.red) => { Cy(x, h/2, z, .025, h, C.steel2, 'y', 8); Cy(x, .02, z, .2, .04, C.steel2, 'y', 14); const t = new T.TorusGeometry(.15, .012, 5, 16); t.rotateX(Math.PI/2); put(t, toon(0xc9ccd6), x, .3, z); Cy(x, h + .04, z, .19, .08, col, 'y', 16); };
  const chair_ = (x, z, ry = 0, col = C.black) => { for (let k = 0; k < 5; k++){ const a = k*Math.PI*2/5, dx = Math.cos(a)*.26, dz = Math.sin(a)*.26; put(new T.BoxGeometry(.28, .03, .04), toon(C.steel2), x + dx/2, .06, z + dz/2, -a); caster(x + dx, -.06, z + dz); }
    Cy(x, .26, z, .03, .4, C.steel2, 'y', 8); RB(x, .44, z, .5, .09, .48, col, .04, ry); const [bx, bz] = rot(x, z, ry, 0, -.24); RB(bx, .56, bz, .46, .52, .07, col, .035, ry); const [ax, az] = rot(x, z, ry, .27, 0); B(ax, .6, az, .04, .04, .32, C.steel2, ry); const [cx, cz] = rot(x, z, ry, -.27, 0); B(cx, .6, cz, .04, .04, .32, C.steel2, ry); };
  // shop counter: front panel with a lit 369 strip, an overhanging top, a register and a card reader
  const counter_ = (x, z, w, ry = 0) => { RB(x, 0, z, w, .98, .7, C.black, .03, ry); const [fx, fz] = rot(x, z, ry, 0, .355); G(fx, .14, fz, w - .1, .03, .01, C.neon); plane(fx, .6, fz + Math.cos(ry)*.003, Math.min(1.4, w*.5), .35, badge369, ry);
    RB(x, .98, z, w + .12, .06, .82, 0xe8e4f0, .025, ry); const [rx, rz] = rot(x, z, ry, -w*.28, -.08); RB(rx, 1.04, rz, .42, .1, .34, 0x24222f, .02, ry); const [mx, mz] = rot(x, z, ry, -w*.28, -.16); put(new T.BoxGeometry(.36, .24, .02), toon(0x24222f), mx, 1.27, mz, ry, -.25); const [gx, gz] = rot(x, z, ry, -w*.28, -.145); put(new T.BoxGeometry(.32, .2, .005), glow(0x4ff0d0, .9), gx, 1.27, gz, ry, -.25);
    const [cx, cz] = rot(x, z, ry, w*.1, .1); RB(cx, 1.04, cz, .09, .04, .15, C.steel2, .01, ry); for (const k of [-1, 1]){ const [sx, sz] = rot(x, z, ry, k*w*.25, .75); stool(sx, sz, .72, C.red); } };
  // engine crane: two legs forward on casters, a mast, a boom with a ram and a chain hook
  const crane_ = (x, z, ry = 0) => { for (const s of [-1, 1]){ const [lx, lz] = rot(x, z, ry, s*.35, .55); B(lx, .06, lz, .08, .08, 1.3, C.red, ry); const [cx, cz] = rot(x, z, ry, s*.35, 1.15); caster(cx, 0, cz); const [bx, bz] = rot(x, z, ry, s*.35, -.12); caster(bx, 0, bz); }
    const [m0x, m0z] = rot(x, z, ry, 0, -.1); B(m0x, .06, m0z, .8, .1, .12, C.red, ry); B(m0x, .14, m0z, .12, 1.7, .12, C.red, ry);
    const [bx, bz] = rot(x, z, ry, 0, .45); put(new T.BoxGeometry(.11, .11, 1.5), toon(C.red), bx, 1.95, bz, ry, .22); const [rx, rz] = rot(x, z, ry, 0, .12); put(new T.BoxGeometry(.07, .07, .85), toon(0x9aa0ad), rx, 1.35, rz, ry, -.85);
    const [hx, hz] = rot(x, z, ry, 0, 1.12); Cy(hx, 1.45, hz, .012, .6, 0x9aa0ad, 'y', 6); const hk = new T.TorusGeometry(.05, .012, 5, 10, Math.PI*1.4); put(hk, toon(0x9aa0ad), hx, 1.12, hz, ry); };
  // engine stand: T-base on casters, a post and a rotating head plate
  const engineStand_ = (x, z, ry = 0) => { const [ax, az] = rot(x, z, ry, 0, 0); B(ax, .08, az, .08, .06, .9, C.yellow, ry); const [tx, tz] = rot(x, z, ry, 0, -.42); B(tx, .08, tz, .8, .06, .08, C.yellow, ry);
    for (const [dx, dz] of [[-.38, -.42], [.38, -.42], [0, .42]]){ const [cx, cz] = rot(x, z, ry, dx, dz); caster(cx, 0, cz); } const [px, pz] = rot(x, z, ry, 0, -.38); B(px, .14, pz, .09, .5, .09, C.yellow, ry);
    const [hx, hz] = rot(x, z, ry, 0, -.28); Cy(hx, .62, hz, .16, .04, C.steel2, ry ? 'x' : 'z', 14); };
  const toolChest = (...a) => anchor(a[0], a[1], () => toolChest_(...a)), toolCart = (...a) => anchor(a[0], a[1], () => toolCart_(...a)), tyreStack = (...a) => anchor(a[0], a[1], () => tyreStack_(...a)),
    shelving = (...a) => anchor(a[0], a[1], () => shelving_(...a)), stool = (...a) => anchor(a[0], a[1], () => stool_(...a)), chair = (...a) => anchor(a[0], a[1], () => chair_(...a)),
    counter = (...a) => anchor(a[0], a[1], () => counter_(...a)), crane = (...a) => anchor(a[0], a[1], () => crane_(...a)), engineStand = (...a) => anchor(a[0], a[1], () => engineStand_(...a));
  const C = {floor:0x1b1a27, wall:0x3a3468, wallHi:0x4a4380, steel:0x17161f, steel2:0x2b2938, black:0x0c0c12, red:0xb3202e, red2:0x7d1520, blue:0x1d4fb8, yellow:0xe8b42c,
    wood:0x6b4a33, leather:0x3a3448, cream:0xd9cfb8, pot:0x3a2f2a, leaf:0x2f7a3a, leaf2:0x4f9a3c, purple:0x9a4dff, neon:0xb06cff, cool:0xdfe8ff, warm:0xffb46a, glass:0x9fb4ff};
  const badge369 = tex(256, 96, (q, w, h) => { q.fillStyle = '#0c0c12'; q.fillRect(0, 0, w, h); q.font = 'italic 900 62px sans-serif'; q.textAlign = 'center'; q.fillStyle = '#ff3f6c'; q.fillText('369', w*.36, h*.72); q.fillStyle = '#f2f0ff'; q.font = '800 22px sans-serif'; q.fillText('MOTORSPORT', w*.74, h*.62); });
  // ---- the site and the building, from the owner's sketches (Jan 1): an L of shops on two floors ------------
  // Building 48 m wide by 91 m long (about 160 by 300 ft, leaving the pier room for the kart arena). Floors are 6 m (20 ft) each, walls 12.5 m, and the
  // arched skylight roof peaks near 20 m (about 65 ft). x runs left (the bay) to right, z from the back (-40) to the front (+40).
  const W = 24, D = 40, ZF = 51.4, LEN = ZF + D, ZC = (ZF - D)/2, H = 12.5, FL = 6, CEIL = 12;
  const TZ = -28, CX = 10, WK = 2.4;            // the back strip's glass fronts, the side column's glass fronts, walkway depth
  const SD = {z:1, w:16, h:9}, FD = {x:-1, w:19, h:9.6}; // side bay door onto the meet (left wall), front door onto the lot
  const PS = {x:-1, z:-18, w:7, d:7.6, h:.4}; // the photo stage where the two arms of the L meet
  const MZ = FL; // kept for the parts code below: the store's ceiling

  // ---- shell: floor, walls with their openings, the arched roof -------------------------------------------
  const floorTex = tex(512, 512, (q, w, h) => { q.fillStyle = '#3a3652'; q.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++){ q.fillStyle = i % 2 ? 'rgba(255,255,255,.025)' : 'rgba(0,0,0,.06)'; q.fillRect(Math.random()*w, Math.random()*h, 2 + Math.random()*6, 1); }
    q.strokeStyle = 'rgba(0,0,0,.35)'; q.lineWidth = 2; for (let i = 0; i <= 4; i++){ q.beginPath(); q.moveTo(i*w/4, 0); q.lineTo(i*w/4, h); q.stroke(); q.beginPath(); q.moveTo(0, i*h/4); q.lineTo(w, i*h/4); q.stroke(); } });
  floorTex.wrapS = floorTex.wrapT = T.RepeatWrapping; floorTex.repeat.set(12, 20);
  const floor = new T.Mesh(new T.PlaneGeometry(2*W, LEN), new T.MeshToonMaterial({map:floorTex, color:0xd6cdf2, gradientMap:grad}));
  floor.rotation.x = -Math.PI/2; floor.position.z = ZC; scene.add(floor);
  const poolAt = (x, z, r, c, o = .12, sx = 1) => { const p = new T.Mesh(new T.CircleGeometry(r, 40), new T.MeshBasicMaterial({color:c, transparent:true, opacity:o, depthWrite:false})); p.rotation.x = -Math.PI/2; p.scale.x = sx; p.position.set(x, .012, z); scene.add(p); };
  const ribTex = tex(256, 256, (q, w, h) => { q.fillStyle = '#5a4aa8'; q.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 32){ q.fillStyle = '#463a8e'; q.fillRect(x, 0, 10, h); q.fillStyle = '#6e5cc0'; q.fillRect(x + 12, 0, 4, h); q.fillStyle = '#3a2f78'; q.fillRect(x + 26, 0, 3, h); }
    q.fillStyle = 'rgba(20,14,50,.35)'; q.fillRect(0, h - 6, w, 6); for (let i = 0; i < 40; i++){ q.fillStyle = 'rgba(30,20,70,.18)'; q.fillRect(Math.random()*w, Math.random()*h, 2, 6 + Math.random()*30); } });
  ribTex.wrapS = ribTex.wrapT = T.RepeatWrapping; const ribM = new T.MeshToonMaterial({map:ribTex, gradientMap:grad, color:0xd8d0ff});
  // walls are built as panels round their openings, so each opening is a real hole
  function panelWall(face, a0, a1, cuts, y1 = H, col = C.wall){ const xs = new Set([a0, a1]), ys = new Set([0, y1]); for (const [c, y, w, h] of cuts){ xs.add(c - w/2); xs.add(c + w/2); ys.add(Math.max(0, y - h/2)); ys.add(Math.min(y1, y + h/2)); }
    const X = [...xs].sort((a, b) => a - b), Y = [...ys].sort((a, b) => a - b);
    for (let i = 0; i < X.length - 1; i++) for (let j = 0; j < Y.length - 1; j++){ const m = (X[i] + X[i+1])/2, my = (Y[j] + Y[j+1])/2, L = X[i+1] - X[i], hh = Y[j+1] - Y[j];
      if (cuts.some(([c, y, w, h]) => Math.abs(m - c) < w/2 && Math.abs(my - y) < h/2)) continue;
      if (face === 'back') B(m, Y[j], -D - .2, L, hh, .4, col); else if (face === 'front') B(m, Y[j], ZF + .2, L, hh, .4, col);
      else if (face === 'left') B(-W - .2, Y[j], m, .4, hh, L, col); else B(W + .2, Y[j], m, .4, hh, L, col);
      // corrugated purple sheet on the inside face, like the concept's warehouse walls (uv in metres, so the ribs stay one size)
      const g = new T.PlaneGeometry(L, hh), uv = g.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k)*L/2.4, uv.getY(k)*hh/2.4);
      const o = g.clone(), cy = Y[j] + hh/2; if (face === 'back') put(g, ribM, m, cy, -D + .015); else if (face === 'front') put(g, ribM, m, cy, ZF - .015, Math.PI); else if (face === 'left') put(g, ribM, -W + .015, cy, m, Math.PI/2); else put(g, ribM, W - .015, cy, m, -Math.PI/2);
      if (face === 'back') put(o, ribM, m, cy, -D - .415, Math.PI); else if (face === 'front') put(o, ribM, m, cy, ZF + .415); else if (face === 'left') put(o, ribM, -W - .415, cy, m, -Math.PI/2); else put(o, ribM, W + .415, cy, m, Math.PI/2); } }
  // window strips: frame and mullions in the wall plane; 'real' glass looks out at the neighbours' lit walls
  const glassM = new T.MeshBasicMaterial({color:C.glass, transparent:true, opacity:.07, depthWrite:false, side:T.DoubleSide});
  const wins = {back:[], right:[], left:[], front:[]};
  function windowFrame(face, c, cy, w, h, step = 1.5){ wins[face].push([c, cy, w, h]); const fx = (a, y, ww, hh) => face === 'back' ? B(a, y, -D + .06, ww, hh, .14, C.black) : face === 'left' ? B(-W + .06, y, a, .14, hh, ww, C.black) : B(W - .06, y, a, .14, hh, ww, C.black);
    const n = Math.max(2, Math.round(w/step)); for (let i = 0; i <= n; i++) fx(c - w/2 + i*w/n, cy - h/2, .09, h); for (const y of [cy - h/2, cy + h/2 - .09, cy + h*.1]) fx(c, y, w + .09, .09);
    const g = new T.Mesh(new T.PlaneGeometry(w, h), glassM); if (face === 'back') g.position.set(c, cy, -D + .03); else { g.position.set(face === 'left' ? -W + .03 : W - .03, cy, c); g.rotation.y = Math.PI/2; } scene.add(g); }
  windowFrame('back', -4, FL + 3.4, 26, 4.2);                       // the salon and barbershop look out the back
  for (const [z, w] of [[-26, 24], [0, 20], [31.7, 34]]) windowFrame('right', z, FL + 3.2, w, 4.4); // clothing, crew HQ, racing HQ
  for (const [z, w] of [[-26, 24], [0, 20], [31.7, 34]]) windowFrame('right', z, 3.2, w, 3.6);      // tuning, bodyworks, dealership, high windows
  windowFrame('back', -10.2, 4.1, 7.4, 2.4); windowFrame('back', 7.4, 4.3, 4.2, 2);  // parts and kart rooms look out the back too
  // the left side faces the meet and the bay: glass at the top of the stair and all down the carport behind the racks
  windowFrame('left', -35, FL + 3.2, 9, 4.4); windowFrame('left', (14 + ZF)/2, 6.2, ZF - 16, 10.6, 2);
  panelWall('back', -W, W, wins.back); panelWall('right', -D, ZF, wins.right);
  const deckDoor = [-28.2, FL + 1.5, 2.6, 3]; panelWall('left', -D, ZF, [[SD.z, SD.h/2, SD.w, SD.h], deckDoor, ...wins.left]); const restDoor = [17, FL + 1.5, 5, 3]; panelWall('front', -W, W, [[FD.x, FD.h/2, FD.w, FD.h], restDoor]);
  B(0, 0, -D + .02, 2*W, .25, .06, C.black); B(-W + .02, 0, ZC, .06, .25, LEN, C.black); B(W - .02, 0, ZC, .06, .25, LEN, C.black); B(0, 0, ZF - .02, 2*W, .25, .06, C.black);

  // ---- arched roof: a steel barrel vault with a band of skylights down the middle, so moon and stars come in --
  const RISE = 7.5, AR = (W*W + RISE*RISE)/(2*RISE), AY = H + RISE - AR, A0 = Math.asin((W + .4)/AR), NS = 26, BAY = 4, NB = Math.round(LEN/BAY);
  const arcP = a => [AR*Math.sin(a), AY + AR*Math.cos(a)], archY = x => AY + Math.sqrt(AR*AR - x*x);
  const skyGlass = new T.MeshBasicMaterial({color:0x6a7cff, transparent:true, opacity:.1, depthWrite:false, side:T.DoubleSide, fog:false}), skyBays = [];
  for (let i = 0; i < NS; i++){ const a0 = -A0 + i*2*A0/NS, a1 = a0 + 2*A0/NS, [x0, y0] = arcP(a0), [x1, y1] = arcP(a1), cw = Math.hypot(x1 - x0, y1 - y0) + .05, ang = Math.atan2(y1 - y0, x1 - x0), mx = (x0 + x1)/2, my = (y0 + y1)/2;
    const band = i >= 9 && i < 17;
    for (let b = 0; b < NB; b++){ const zc = -D + (b + .5)*BAY;
      if (band && b % 2 === 0){ put(new T.BoxGeometry(cw, .02, BAY), skyGlass, mx, my, zc, 0, 0, ang); if (i === 9) skyBays.push(zc);
        put(new T.BoxGeometry(.12, .16, BAY), toon(C.steel), x0, y0 - .06, zc, 0, 0, ang); put(new T.BoxGeometry(cw, .12, .12), toon(C.steel), mx, my - .06, zc, 0, 0, ang); continue; }
      put(new T.BoxGeometry(cw, .22, BAY + .02), toon(0x2a2548), mx, my + .05, zc, 0, 0, ang); }
    for (let b = 0; b <= NB; b++) put(new T.BoxGeometry(cw, .4, .3), toon(C.steel2), mx, my - .25, -D + b*BAY, 0, 0, ang); }
  // tie beams and hangers under the ribs, like the trusses in the concept
  for (let b = 1; b < NB; b++){ const z = -D + b*BAY; B(0, H - .3, z, 2*W, .28, .3, C.steel2); for (const x of [-16, -8, 0, 8, 16]) B(x, H - .05, z, .14, archY(x) - H, .14, C.steel2);
    for (let k = -10; k <= 10; k++) put(new T.BoxGeometry(.08, 1.1, .08), toon(C.steel2), k*2.2, H - .85, z, 0, 0, k % 2 ? .6 : -.6); }
  B(0, H - 1.4, ZC, .3, .25, LEN, C.steel2); for (const x of [-12, 12]) B(x, H - 1.2, ZC, .25, .2, LEN, C.steel2);
  { const sh = new T.Shape(); sh.moveTo(-W - .4, H); for (let i = 0; i <= 32; i++){ const [x, y] = arcP(-A0 + i*2*A0/32); sh.lineTo(x, y + .12); } sh.lineTo(W + .4, H); sh.lineTo(-W - .4, H);
    for (const z of [-D - .4, ZF]){ const g = new T.ExtrudeGeometry(sh, {depth:.4, bevelEnabled:false}); g.deleteAttribute('uv'); g.setAttribute('uv', new T.BufferAttribute(new Float32Array(g.attributes.position.count*2), 2)); put(g, toon(C.wall), 0, 0, z); }
    for (const [z, ry] of [[-D - .415, Math.PI], [-D + .015, 0], [ZF - .015, Math.PI], [ZF + .415, 0]]){ const sg = new T.ShapeGeometry(sh, 2); put(sg, ribM, 0, 0, z, ry); } }
  // the night sky over everything: deep blue dome, stars, flat clouds, the moon; seen through the skylights and doors
  { const dome = tex(2048, 1024, (q, w, h) => { const g = q.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#04071f'); g.addColorStop(.3, '#0b1a4e'); g.addColorStop(.46, '#2a3a8e'); g.addColorStop(.5, '#6a4aa8'); g.addColorStop(.53, '#1a1440'); g.addColorStop(1, '#07061a'); q.fillStyle = g; q.fillRect(0, 0, w, h);
      let sd = 9; const R = () => (sd = (sd*16807) % 2147483647)/2147483647;
      for (let i = 0; i < 900; i++){ const y = R()*h*.46; q.fillStyle = `rgba(255,255,255,${.25 + R()*.7})`; const sz = R() < .06 ? 3 : 1.6; q.fillRect(R()*w, y, sz, sz); }
      for (let i = 0; i < 14; i++){ const y = h*(.28 + R()*.17), x = R()*w, L = 120 + R()*280; q.fillStyle = 'rgba(26,22,80,.85)'; q.beginPath(); q.ellipse(x, y, L, 10 + R()*9, 0, 0, 7); q.fill(); q.fillStyle = 'rgba(150,140,255,.35)'; q.fillRect(x - L*.6, y + 7, L*1.2, 2.5); }
      for (const [mx, my] of [[w*.27, h*.13], [w*.77, h*.13]]){ q.fillStyle = 'rgba(220,228,255,.12)'; q.beginPath(); q.arc(mx, my, 70, 0, 7); q.fill(); q.fillStyle = '#f4f1e2'; q.beginPath(); q.arc(mx, my, 34, 0, 7); q.fill(); q.fillStyle = 'rgba(180,180,200,.5)'; q.beginPath(); q.arc(mx - 9, my - 6, 8, 0, 7); q.fill(); q.beginPath(); q.arc(mx + 10, my + 9, 5, 0, 7); q.fill(); } });
    const sph = new T.Mesh(new T.SphereGeometry(260, 48, 24), new T.MeshBasicMaterial({map:dome, side:T.BackSide, fog:false, depthWrite:false})); sph.position.set(-40, -30, 12); sph.renderOrder = -5; scene.add(sph); }
  // moonlight: faint hard-edged shafts from the skylights onto the open floor, pale pools where they land (flat, no bloom)
  const beamM = new T.MeshBasicMaterial({color:0xb8c8ff, transparent:true, opacity:.04, depthWrite:false, blending:T.AdditiveBlending, fog:false});
  for (const zc of skyBays){ if (zc < TZ + 3) continue; for (const [bx, w] of [[-5, 4], [1, 3]]){ const hgt = archY(0) - .4, bm = new T.Mesh(new T.BoxGeometry(w, hgt, BAY*.7), beamM); bm.position.set(bx, hgt/2, zc); bm.rotation.z = .11; scene.add(bm);
      poolAt(bx + Math.tan(.11)*hgt/2, zc, 1, 0xaec4ff, .07, w*.7); } }

  // ---- upper floor: the L-shaped deck, walkway, rail, and the rooms' ceilings -----------------------------
  B((-W + CX - WK)/2, FL - .35, (-D + TZ + WK)/2, CX - WK + W, .35, TZ + WK + D, C.steel2);  // back strip deck (and the stair landing corner)
  B((CX - WK + W)/2, FL - .35, ZC, W - CX + WK, .35, LEN, C.steel2);                       // side column deck
  B((-W + CX - WK)/2, FL, (-D + TZ + WK)/2, CX - WK + W, .04, TZ + WK + D, 0x34304a); B((CX - WK + W)/2, FL, ZC, W - CX + WK, .04, LEN, 0x34304a);
  B((-W + CX - WK)/2, FL - .55, TZ + WK - .12, CX - WK + W, .55, .25, C.steel); B(CX - WK + .12, FL - .55, (TZ + WK + ZF)/2, .25, .55, ZF - TZ - WK, C.steel); // fascia
  G((-W + CX - WK)/2, FL - .6, TZ + WK + .02, CX - WK + W - .4, .05, .05, C.warm); G(CX - WK - .02, FL - .6, (TZ + WK + ZF)/2, .05, .05, ZF - TZ - WK - .4, C.warm);
  for (const x of [-16, -8, 0]) B(x, 0, TZ + WK - .25, .35, FL - .5, .35, C.steel); for (const z of [-18, -6, 6, 18, 30]) B(CX - WK + .25, 0, z, .35, FL - .5, .35, C.steel);
  // rail along the walkway, with a gap where the stair lands
  const railM = new T.MeshBasicMaterial({color:C.glass, transparent:true, opacity:.1, depthWrite:false, side:T.DoubleSide});
  const rail = (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0), ry = Math.atan2(x1 - x0, z1 - z0) - Math.PI/2, n = Math.round(L/1.5);
    for (let i = 0; i <= n; i++) B(x0 + (x1 - x0)*i/n, FL, z0 + (z1 - z0)*i/n, .06, 1.05, .06, C.black);
    put(new T.BoxGeometry(L, .07, .1), toon(C.black), (x0 + x1)/2, FL + 1.08, (z0 + z1)/2, ry); const g = new T.Mesh(new T.PlaneGeometry(L, .95), railM); g.position.set((x0 + x1)/2, FL + .5, (z0 + z1)/2); g.rotation.y = ry; scene.add(g); };
  rail(-23.8, TZ + WK - .1, CX - WK - .1, TZ + WK - .1); rail(CX - WK - .1, TZ + WK - .1, CX - WK - .1, -1); rail(CX - WK - .1, 3, CX - WK - .1, ZF - .3);
  // rooms' roof slabs upstairs, lit strips under their edges
  B((-18 + CX)/2, CEIL, (-D + TZ)/2 + .1, CX + 18, .3, TZ + D + .2, C.steel2); B((CX + W)/2, CEIL, ZC, W - CX, .3, LEN, C.steel2);
  G((-18 + CX)/2, CEIL - .05, TZ + .16, CX + 18 - .4, .05, .05, C.warm); G(CX - .16, CEIL - .05, (TZ + ZF)/2, .05, .05, ZF - TZ - .4, C.warm);
  // room walls: the strip's left end upstairs, the corner wall, and the cross walls in the column, both floors
  B(-18, FL, (-D + TZ)/2, .2, CEIL - FL, TZ + D, 0x2a2440); B(CX, 0, (-D + TZ)/2, .2, CEIL, TZ + D, 0x2a2440);
  for (const z of [-12, 12]) B((CX + W)/2, 0, z, W - CX, CEIL, .2, 0x2a2440);
  // ceiling lights in every room
  for (const x of [-20, -13, -6, 1, 7]) { G(x, FL - .42, -34, .16, .05, 9, 0xfff1dc); if (x > -18) G(x, CEIL - .08, -34, .16, .05, 9, 0xfff1dc); }
  for (const z of [-34, -24, -16, -6, 4, 16, 26, 36, 46]) for (const x of [14, 20]) { G(x, FL - .42, z, .16, .05, 6, 0xfff1dc); G(x, CEIL - .08, z, .16, .05, 6, 0xfff1dc); }

  // ---- glass fronts facing the shop floor, with a door into every room -------------------------------------
  // front(axis, a0, a1, y0, y1, gaps): axis 'z' runs along x at z = TZ; axis 'x' runs along z at x = CX. gaps = [[centre, width, height]]
  function front(axis, a0, a1, y0, y1, gaps){ const at = axis === 'z' ? (a, y, w, h, d = .16) => B(a, y, TZ, w, h, d, C.black) : (a, y, w, h, d = .16) => B(CX, y, a, d, h, w, C.black);
    const pane = (s0, s1, p, q) => { const g = new T.Mesh(new T.PlaneGeometry(s1 - s0, q - p), glassM); if (axis === 'z') g.position.set((s0 + s1)/2, (p + q)/2, TZ); else { g.position.set(CX, (p + q)/2, (s0 + s1)/2); g.rotation.y = Math.PI/2; } scene.add(g); };
    at((a0 + a1)/2, y0, a1 - a0, .12); at((a0 + a1)/2, y1 - .12, a1 - a0, .12);
    const seg = (s0, s1) => { if (s1 - s0 < .05) return; const n = Math.max(1, Math.round((s1 - s0)/1.8)); for (let i = 0; i <= n; i++) at(s0 + i*(s1 - s0)/n, y0, .09, y1 - y0, .14); at((s0 + s1)/2, y0 + (y1 - y0)*.6, s1 - s0, .06, .12); pane(s0, s1, y0, y1); };
    let a = a0; for (const [c, w, h] of [...gaps].sort((p, q) => p[0] - q[0])){ seg(a, c - w/2); a = c + w/2; at(c, y0 + h, w, .14); pane(c - w/2, c + w/2, y0 + h + .14, y1); at(c - w/2, y0, .12, h); at(c + w/2, y0, .12, h); }
    seg(a, a1); }
  front('z', -W, CX, 0, FL - .35, [[-13, 1.8, 4.8], [2, 4.2, 5.6]]);            // Bayside Parts + Karts: shop door, kart roll-out door
  front('x', TZ, -12, 0, FL - .35, [[-20, 8, 4.8]]);                           // Bayside Tuning: service door
  front('x', -12, 12, 0, FL - .35, [[-3, 8, 4.8]]);                            // 369 Customs and Bodyworks: hero bay
  front('x', 12, ZF, 0, FL - .35, [[15, 1.8, 5.2]]);                         // Bayside Motors showroom
  front('z', -18, CX, FL, CEIL, [[-4, 1.6, 4.8]]);                             // salon and barbershop
  front('x', TZ, -12, FL, CEIL, [[-18.6, 1.6, 6.4]]); front('x', -12, 12, FL, CEIL, [[0, 1.6, 4.8]]); front('x', 12, ZF, FL, CEIL, [[15.4, 1.6, 5.2]]); // clothing, crew HQ, racing HQ
  for (const [a, axis] of [[-20, 'x'], [-3, 'x'], [2, 'z']]) for (const sx of [-1, 1]) for (let j = 0; j < 8; j++){ const off = a + sx*(axis === 'x' ? 4.12 : 2.22); if (axis === 'x') B(CX - .12, j*.6, off, .1, .6, .2, j % 2 ? C.black : C.yellow); else B(off, j*.43, TZ + .12, .2, .43, .1, j % 2 ? C.black : C.yellow); }
  // signs: downstairs rooms hang under the walkway edge, upstairs rooms stand on their roof slabs
  const roomSign = (big, small, col, accent = '#e0283c') => tex(1024, 256, (q, w, h) => { q.fillStyle = '#16131f'; q.fillRect(0, 0, w, h); q.strokeStyle = col; q.lineWidth = 8; q.strokeRect(10, 10, w - 20, h - 20);
    let fs = 118; q.font = `italic 900 ${fs}px sans-serif`; while (q.measureText(big).width > w - 70){ fs -= 6; q.font = `italic 900 ${fs}px sans-serif`; }
    q.textAlign = 'center'; q.lineWidth = 10; q.strokeStyle = '#0b0912'; q.strokeText(big, w/2, h*.58); q.fillStyle = '#f2f0ff'; q.fillText(big, w/2, h*.58);
    if (big.startsWith('369')){ q.fillStyle = accent; q.textAlign = 'left'; q.fillText('369', w/2 - q.measureText(big).width/2, h*.58); q.textAlign = 'center'; }
    q.font = '800 38px sans-serif'; q.fillStyle = col; q.fillText(small, w/2, h*.86); });
  const signAt = (x, y, z, ry, w, big, small, col) => { plane(x, y, z, w, w/4, roomSign(big, small, col), ry); const bx = x - Math.sin(ry)*.05, bz = z - Math.cos(ry)*.05; put(new T.BoxGeometry(w + .2, w/4 + .12, .06), toon(C.black), bx, y, bz, ry); };
  signAt(-15, FL - 1.05, TZ + WK + .1, 0, 5, 'BAYSIDE PARTS', 'PARTS · WHEELS · SEATS · INTERIOR', '#4ff0d0');
  signAt(2, FL - 1.05, TZ + WK + .1, 0, 5, 'BAYSIDE KARTS', 'KART BUILD · TUNING · TRACK ACCESS', '#ffd23f');
  signAt(CX - WK - .1, FL - 1.05, -20, -Math.PI/2, 5, 'BAYSIDE TUNING', 'ENGINE · ECU · PERFORMANCE PARTS', '#ff3f6c');
  signAt(CX - WK - .1, FL - 1.05, -3, -Math.PI/2, 5, '369 CUSTOMS', 'BODYWORKS · AERO · WIDEBODY · WRAPS · PAINT', '#b06cff');
  signAt(CX - WK - .1, FL - 1.05, 30, -Math.PI/2, 5, 'BAYSIDE MOTORS', 'BUY · SELL · SPECIAL CARS', '#f2f0ff');
  signAt(-4, CEIL + 1.05, TZ + .12, 0, 7, '369 SALON · BARBERSHOP', 'CUTS · FADES · COLOR · BEAUTY', '#ff3f6c');
  signAt(CX - .12, CEIL + 1.05, -20, -Math.PI/2, 7, '369 APPAREL', 'CLOTHING · CREW GEAR · MERCH', '#b06cff');
  signAt(CX - .12, CEIL + 1.05, 0, -Math.PI/2, 7, '369 CREW HQ', 'CREW · RANK · EVENTS · ONLINE', '#4ff0d0');
  signAt(CX - .12, CEIL + 1.05, 31, -Math.PI/2, 7, 'RACING HQ', 'EVENTS · LEAGUE · WORLD LADDER', '#ffd23f');
  for (const [x, z, ry] of [[-4, TZ + .08, 0], [CX - .08, -20, 0], [CX - .08, 0, 0], [CX - .08, 26, 0]]) for (const s of [-2.6, 2.6]) { if (ry === 0 && z === TZ + .08) B(x + s, CEIL + .3, z, .08, .2, .08, C.black); }

  // ---- no stairs: one long drive-up ramp beside the side column, so cars and karts reach the upper floor --------
  // 3.4 m wide, rising 6 m over 42 m (about 8 degrees), with a flat landing that joins the walkway
  const RP = {x0:2.4, x1:7.6, zLow:45, zTop:3, land:-1};
  { const L = RP.zLow - RP.zTop, ang = Math.atan2(FL, L), len = Math.hypot(FL, L), cx = (RP.x0 + RP.x1)/2;
    put(new T.BoxGeometry(RP.x1 - RP.x0, .35, len), toon(C.steel2), cx, FL/2 - .17, (RP.zLow + RP.zTop)/2, 0, ang);
    put(new T.BoxGeometry(RP.x1 - RP.x0 - .1, .03, len), toon(0x3a3652), cx, FL/2 + .01, (RP.zLow + RP.zTop)/2, 0, ang);
    for (const sx of [RP.x0 + .12, RP.x1 - .12]) put(new T.BoxGeometry(.08, .02, len), glow(C.yellow), sx, FL/2 + .03, (RP.zLow + RP.zTop)/2, 0, ang);
    for (let i = 1; i < 12; i++){ const t = i/12, z = RP.zLow - t*L, y = t*FL; put(new T.BoxGeometry(1.2, .012, .3), glow(0xf0eef5, .8), cx, y + .04, z, 0, ang); if (i % 2 === 0) B(RP.x0 + .3, 0, z, .3, Math.max(.1, y - .35), .3, C.steel); }
    B(cx, FL - .35, (RP.zTop + RP.land)/2, RP.x1 - RP.x0, .35, RP.zTop - RP.land, C.steel2); B(cx, FL, (RP.zTop + RP.land)/2, RP.x1 - RP.x0, .04, RP.zTop - RP.land, 0x34304a);
    // the ramp's open side gets a rail that climbs with it
    const n = 24; for (let i = 0; i <= n; i++){ const t = i/n, z = RP.zLow - t*L; B(RP.x0 + .05, t*FL, z, .06, 1.05, .06, C.black); }
    put(new T.BoxGeometry(.08, .07, len), toon(C.black), RP.x0 + .05, FL/2 + 1.08, (RP.zLow + RP.zTop)/2, 0, ang);
    const rg = new T.Mesh(new T.PlaneGeometry(len, .95), railM); rg.position.set(RP.x0 + .05, FL/2 + .5, (RP.zLow + RP.zTop)/2); rg.rotation.set(0, Math.PI/2, 0); rg.rotateX(0); rg.rotation.z = 0; rg.rotation.x = ang; scene.add(rg);
    for (let i = 0; i <= n; i++){ const t = i/n, z = RP.zLow - t*L; B(RP.x1 - .05, t*FL, z, .06, 1.05, .06, C.black); }
    put(new T.BoxGeometry(.08, .07, len), toon(C.black), RP.x1 - .05, FL/2 + 1.08, (RP.zLow + RP.zTop)/2, 0, ang);
    const rg2 = new T.Mesh(new T.PlaneGeometry(len, .95), railM); rg2.position.set(RP.x1 - .05, FL/2 + .5, (RP.zLow + RP.zTop)/2); rg2.rotation.set(ang, Math.PI/2, 0, 'YXZ'); scene.add(rg2);
    B(RP.x0 + .05, FL, (RP.zTop + RP.land)/2, .06, 1.05, RP.zTop - RP.land, C.black); B(RP.x0 + .05, FL + 1.05, (RP.zTop + RP.land)/2, .1, .07, RP.zTop - RP.land, C.black);
    const rs = tex(512, 128, (q, w, h) => { q.fillStyle = '#16131f'; q.fillRect(0, 0, w, h); q.font = 'italic 900 64px sans-serif'; q.textAlign = 'center'; q.fillStyle = '#ffd23f'; q.fillText('RAMP · UPSTAIRS ▲', w/2, h*.7); });
    plane(cx, 3.4, RP.zLow + 1.2, 3.2, .8, rs, 0); for (const sx of [-1.5, 1.5]) B(cx + sx, 0, RP.zLow + 1.2, .1, 3.8, .1, C.steel); }

  // ---- plants -----------------------------------------------------------------------------------------------
  const leafGeo = new T.SphereGeometry(.5, 7, 5);
  function plant(x, y, z, s = 1, kind = 0){ return anchor(x, z, () => plant_(x, y, z, s, kind)); }
  function plant_(x, y, z, s = 1, kind = 0){ Cy(x, y + .25*s, z, .26*s, .5*s, kind ? 0xd9d2c4 : C.pot, 'y', 14);
    for (let i = 0; i < 9; i++){ const a = i*2.4, t = i/9, g = leafGeo.clone(); g.scale(.22*s, (.8 + t*.6)*s, .07*s); g.rotateZ(Math.cos(a)*(.5 + t*.5)); g.rotateX(Math.sin(a)*(.5 + t*.5)); put(g, toon(i % 2 ? C.leaf : C.leaf2), x + Math.cos(a)*.18*s, y + (.75 + t*.55)*s, z + Math.sin(a)*.18*s); } }
  function vine(x, y, z, len){ for (let i = 0; i < len*6; i++){ const g = leafGeo.clone(); g.scale(.12, .07, .1); put(g, toon(i % 3 ? C.leaf2 : C.leaf), x + Math.sin(i*1.7)*.08, y - i*.16, z + Math.cos(i*1.3)*.05); } }
  for (const [x, y, z, s] of [[-19.6, 0, -24.4, 1.4], [6.6, 0, -24.4, 1.2], [-23, 0, 11.6, 1.6], [7, 0, 38.6, 1.4], [-10.6, 0, 38.6, 1.4], [-17, FL, -27.6, .9], [9.62, FL, 38.8, 1], [9.62, FL, -10, .9], [-12.6, FL, -39, 1.2], [23, FL, -39, 1.1], [23, FL, 11, 1.2], [23, FL, 38.8, 1.2], [11, 0, 38.8, 1.2]]) plant(x, y, z, s);
  for (const x of [-15, -11, -6, -1.5, 4]) vine(x, FL - .2, TZ + WK + .04, 1 + (Math.abs(x)*7 % 3)*.5); for (const z of [-15, -2, 9, 21, 33]) vine(CX - WK - .04, FL - .2, z, 1.2 + (Math.abs(z)*3 % 3)*.4);

  // =============================== FLOOR ONE =================================================================
  // ---- Bayside Parts (back left): rim wall in an L, brake case, seat plinths, a wheel turntable, a parts case, the Nardi wall
  const ww = {x0:-23, x1:-15.4, z:-39.45, z0:-39, z1:-30.6, x:-23.45};
  B((ww.x0 + ww.x1)/2 - .3, 0, -39.75, ww.x1 - ww.x0 + .9, 4.8, .2, 0x1a1828); B(-23.75, 0, (ww.z0 + ww.z1)/2, .2, 4.8, ww.z1 - ww.z0 + .6, 0x1a1828);
  for (const y of [1.48, 2.58, 3.68]){ B((ww.x0 + ww.x1)/2, y - .02, -39.6, ww.x1 - ww.x0 + .2, .05, .32, C.steel); G((ww.x0 + ww.x1)/2, y - .06, -39.42, ww.x1 - ww.x0, .035, .035, C.neon);
    B(-23.6, y - .02, (ww.z0 + ww.z1)/2, .32, .05, ww.z1 - ww.z0 + .2, C.steel); G(-23.42, y - .06, (ww.z0 + ww.z1)/2, .035, .035, ww.z1 - ww.z0, C.neon); }
  const wheelSpots = [];
  for (let r = 0; r < 2; r++) for (let i = 0; i < 5; i++) wheelSpots.push({p:[ww.x0 + .5 + i*((ww.x1 - ww.x0 - 1)/4), 2.0 + r*1.1, ww.z], face:[0, 0, 1]});
  for (let r = 0; r < 2; r++) for (let i = 0; i < 5; i++) wheelSpots.push({p:[ww.x, 2.0 + r*1.1, ww.z0 + .5 + i*((ww.z1 - ww.z0 - 1)/4)], face:[1, 0, 0]});
  B(-23.2, 0, (ww.z0 + ww.z1)/2, .8, .5, ww.z1 - ww.z0, C.black); G(-22.79, .48, (ww.z0 + ww.z1)/2, .02, .03, ww.z1 - ww.z0 - .1, C.neon);
  for (let i = 0; i < 5; i++) Cy(-23.2, .7, ww.z0 + .8 + i*1.7, .34, .26, C.black, 'y', 18);
  const bc = {x0:-22.9, x1:-16.4, z0:-39.45, z1:-38.6};
  B((bc.x0 + bc.x1)/2, 0, (bc.z0 + bc.z1)/2, bc.x1 - bc.x0, .5, bc.z1 - bc.z0, C.black);
  const caseGlass = new T.Mesh(new T.BoxGeometry(bc.x1 - bc.x0, .62, bc.z1 - bc.z0), new T.MeshBasicMaterial({color:0xcfd8ff, transparent:true, opacity:.12, depthWrite:false})); caseGlass.position.set((bc.x0 + bc.x1)/2, .85, (bc.z0 + bc.z1)/2); scene.add(caseGlass);
  G((bc.x0 + bc.x1)/2, 1.14, (bc.z0 + bc.z1)/2, bc.x1 - bc.x0 - .2, .02, .5, 0xfff1dc, .55);
  const brakeSpots = [[-21.8, .84, -39.03], [-19.4, .84, -39.03], [-17, .84, -39.03]];
  const seatSpots = [[-20.8, .36, -34], [-17.6, .36, -34]];
  for (const [x, , z] of seatSpots){ RB(x, 0, z, 1.2, .34, 1.2, C.black, .06); G(x, .33, z + .61, 1.2, .03, .03, C.neon); Cy(x, FL - .42, z, .25, .08, C.black); }
  const tt = {x:-13, z:-35};
  anchor(tt.x, tt.z, () => { Cy(tt.x, .18, tt.z, .95, .36, C.black, 'y', 32); const ring = new T.Mesh(new T.TorusGeometry(.93, .025, 6, 48), glow(C.neon)); ring.rotation.x = Math.PI/2; ring.position.set(tt.x, .36, tt.z); scene.add(ring);
  const tg2 = new T.Mesh(new T.CylinderGeometry(.92, .92, 1.5, 32, 1, true), new T.MeshBasicMaterial({color:0xcfd8ff, transparent:true, opacity:.08, depthWrite:false, side:T.DoubleSide})); tg2.position.set(tt.x, 1.15, tt.z); scene.add(tg2); });
  const pc = {x:-10.4, z:-38.4};
  anchor(pc.x, pc.z, () => { B(pc.x, 0, pc.z, 1.9, .5, .7, C.black); B(pc.x, 2.3, pc.z, 1.95, .12, .72, C.black); for (const sx of [-.95, .95]) B(pc.x + sx, .5, pc.z, .05, 1.8, .7, C.black);
  for (const y of [1.05, 1.65]) { B(pc.x, y, pc.z, 1.85, .03, .66, 0xcfd8ff); G(pc.x, y + .02, pc.z + .3, 1.8, .02, .02, 0xfff1dc); }
  const pglass = new T.Mesh(new T.BoxGeometry(1.85, 1.8, .66), new T.MeshBasicMaterial({color:0xcfd8ff, transparent:true, opacity:.1, depthWrite:false})); pglass.position.set(pc.x, 1.4, pc.z); scene.add(pglass); });
  const showSlots = {wheels:[{p:[tt.x, 1.0, tt.z], spin:true, size:.95}], steering:[{p:[pc.x - .45, 1.33, pc.z], size:.4}, {p:[pc.x + .45, 1.33, pc.z], size:.4}], brakes:[{p:[pc.x - .45, .82, pc.z], size:.42}, {p:[pc.x + .45, .82, pc.z], size:.42}], seats:[], engines:[]};
  // counter with a register, interior bits on a shelf (shift knobs, gauges), a tall interior shelf
  counter(-9, -30.2, 2.8, Math.PI);
  shelving(-17.6, -28.9, 2.6, .5, 3.2, 4, Math.PI, false); for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) Cy(-18.7 + i*.44, .25 + j + .04, -28.9, .07, .18, [C.red, 0xc9ccd6, C.black, C.yellow][(i + j) % 4]);
  shelving(-21.4, -29, 2.6, .6, 2.6, 4, Math.PI, true);
  // the Nardi wall: splits the parts side from the kart side, wheels face the rims
  const nw = {x:-7.4, z0:-39.8, z1:-31.4};
  B(nw.x, 0, (nw.z0 + nw.z1)/2, .16, 4.4, nw.z1 - nw.z0, 0x1a1828); for (const y of [1.05, 1.95, 2.85]) G(nw.x - .1, y, (nw.z0 + nw.z1)/2, .03, .03, nw.z1 - nw.z0 - .2, C.neon);
  const nardiSpots = []; for (let r = 0; r < 2; r++) for (let i = 0; i < 5; i++) nardiSpots.push({p:[nw.x - .45, 1.45 + r*.9, nw.z0 + .8 + i*1.6], face:[-1, 0, 0], size:.42, name:'steer_nardi_torino'});
  // ---- Bayside Karts (back middle): the kart on its scissor lift, a second kart on the floor, tool chests, tyres
  const kp = {x:1, z:-35}; anchor(kp.x, kp.z, () => {
  for (const [x, z, w, d] of [[kp.x, kp.z - 1.4, 3.6, .1], [kp.x, kp.z + 1.4, 3.6, .1], [kp.x - 1.8, kp.z, .1, 2.9], [kp.x + 1.8, kp.z, .1, 2.9]]) G(x, .005, z, w, .01, d, C.yellow);
  B(kp.x, 0, kp.z, 1.3, .06, 2.1, C.steel); for (const sz of [-1, 1]) put(new T.BoxGeometry(.06, .06, 1.9), toon(C.red), kp.x + sz*.55, .2, kp.z, 0, sz*.18); B(kp.x, .36, kp.z, 1.25, .06, 2, C.red);
  { const ky = .42, kx = kp.x, kz = kp.z, pur = 0x7a3cff;
    B(kx, ky, kz, .85, .05, 1.55, C.steel2); B(kx - .4, ky + .05, kz, .1, .16, 1.0, pur); B(kx + .4, ky + .05, kz, .1, .16, 1.0, pur); B(kx, ky + .04, kz + .82, .9, .14, .14, pur);
    B(kx, ky + .05, kz - .2, .42, .32, .4, 0x24222f); B(kx, ky + .25, kz - .38, .42, .38, .08, 0x24222f); Cy(kx, ky + .42, kz + .28, .015, .5, C.black, 'z'); Cy(kx, ky + .56, kz + .52, .13, .03, 0x3a3848, 'z', 18);
    for (const [sx, sz, r, w] of [[-.48, .55, .14, .16], [.48, .55, .14, .16], [-.52, -.55, .17, .22], [.52, -.55, .17, .22]]){ Cy(kx + sx, ky + .1, kz + sz, r, w, C.black, 'x', 16); Cy(kx + sx + (sx > 0 ? .005 : -.005), ky + .1, kz + sz, r*.55, w + .01, 0xc8a24a, 'x', 12); }
    B(kx, ky + .5, kz - .75, .8, .04, .2, pur); for (const sx of [-.32, .32]) B(kx + sx, ky + .1, kz - .75, .04, .4, .04, C.black); B(kx, ky + .04, kz - .7, .3, .12, .2, C.steel); }
  });
  anchor(6, -32.4, () => { const kp2 = {x:6, z:-32.4}; const kx = kp2.x, kz = kp2.z, ky = 0, pur = 0xff3f6c;
    B(kx, ky + .06, kz, .85, .05, 1.55, C.steel2); B(kx - .4, ky + .11, kz, .1, .16, 1.0, pur); B(kx + .4, ky + .11, kz, .1, .16, 1.0, pur); B(kx, ky + .1, kz + .82, .9, .14, .14, pur);
    B(kx, ky + .11, kz - .2, .42, .32, .4, 0x24222f); B(kx, ky + .31, kz - .38, .42, .38, .08, 0x24222f); Cy(kx, ky + .62, kz + .52, .13, .03, 0x3a3848, 'z', 18);
    for (const [sx, sz, r, w] of [[-.48, .55, .14, .16], [.48, .55, .14, .16], [-.52, -.55, .17, .22], [.52, -.55, .17, .22]]) Cy(kx + sx, ky + r, kz + sz, r, w, C.black, 'x', 16); });
  anchor(-2.4, -39.2, () => { for (let i = 0; i < 4; i++) toolChest(-4.4 + i*1.3, -39.2, 0, i === 2 ? C.black : C.red, i % 2 === 0); });
  anchor(8.8, -39, () => { tyreStack(8.6, -39.1, 4); tyreStack(8.6, -38.3, 3); tyreStack(9.4, -39.1, 2); });
  { const peg = tex(1024, 288, (q, w, h) => { q.fillStyle = '#3a3550'; q.fillRect(0, 0, w, h); q.fillStyle = '#231f34'; for (let x = 12; x < w; x += 24) for (let y = 12; y < h; y += 24) q.fillRect(x - 2, y - 2, 4, 4);
      const tool = (x, y, k) => { q.save(); q.translate(x, y); q.strokeStyle = '#0a0910'; q.lineWidth = 4; if (k === 0){ q.fillStyle = '#c9ccd6'; q.fillRect(-7, -70, 14, 110); q.beginPath(); q.arc(0, -78, 20, 0, Math.PI*2); q.fill(); q.fillStyle = '#3a3550'; q.fillRect(-7, -102, 14, 26); q.strokeRect(-7, -70, 14, 110); }
        else if (k === 1){ q.fillStyle = '#e0283c'; q.fillRect(-10, 0, 20, 50); q.strokeRect(-10, 0, 20, 50); q.fillStyle = '#c9ccd6'; q.fillRect(-3, -70, 6, 70); }
        else if (k === 2){ q.fillStyle = '#ffd23f'; q.fillRect(-9, -10, 18, 60); q.strokeRect(-9, -10, 18, 60); q.fillStyle = '#c9ccd6'; q.fillRect(-26, -30, 52, 22); q.strokeRect(-26, -30, 52, 22); }
        else { q.fillStyle = '#c9ccd6'; q.beginPath(); q.moveTo(-14, -60); q.lineTo(-4, 40); q.lineTo(4, 40); q.lineTo(14, -60); q.lineTo(6, -60); q.lineTo(0, 20); q.lineTo(-6, -60); q.closePath(); q.fill(); q.stroke(); q.fillStyle = '#e0283c'; q.fillRect(-10, 30, 20, 30); }
        q.restore(); };
      for (let i = 0; i < 12; i++) tool(60 + i*78, 150, i % 4); q.fillStyle = '#ff3f6c'; q.font = 'italic 900 34px sans-serif'; q.fillText('BAYSIDE KARTS · PIT WALL', 24, 270); });
    plane(3, 2.4, -39.7, 6, 1.7, peg, 0, false); B(3, 1.5, -39.75, 6.1, .08, .06, C.black); B(3, 3.25, -39.75, 6.1, .08, .06, C.black); }

  // ---- Bayside Tuning (side column, back): four lifts in a row, engines on stands, tool chests, the steering wall
  const lifts = [{x:15.6, z:-36.6}, {x:15.6, z:-28.2}], carSlots = [];
  const liftAt = (L, post, hw, hd) => { for (const sx of [-1, 1]){ const x = L.x + sx*1.55;
      B(x, 0, L.z, .45, 3.9, .5, post); B(x, 0, L.z, .8, .08, .8, C.steel); B(x, 3.9, L.z, .55, .12, .6, C.steel);
      for (const sz of [-1, 1]){ put(new T.BoxGeometry(1.25, .12, .2), toon(C.yellow), x - sx*.62, .48, L.z + sz*.45, sz*sx*.35); B(x - sx*1.15, .44, L.z + sz*(.45 + .35*sx*sz*.6), .3, .08, .3, C.black); } }
    B(L.x, 3.95, L.z, 3.6, .14, .22, post);
    for (const [x, z, w, d] of [[L.x, L.z - hd, 2*hw, .12], [L.x, L.z + hd, 2*hw, .12], [L.x - hw, L.z, .12, 2*hd], [L.x + hw, L.z, .12, 2*hd]]) G(x, .005, z, w, .01, d, C.yellow); };
  lifts.forEach((L, li) => anchor(L.x, L.z, () => { liftAt(L, C.blue, 2.9, 3.1); poolAt(L.x, L.z, 2.8, 0x9fb4ff, .08);
    const cs = new T.Group(); cs.position.set(L.x, .02, L.z); cs.name = 'carSlot' + li; scene.add(cs); carSlots.push(cs); }));
  // the dyno bay: rollers sunk in the floor, a big fan in front of the nose, the power-curve screen, straps
  anchor(15.6, -18, () => { const dz = -18, dx = 15.6; B(dx, -.01, dz, 5.6, .02, 7, 0x17161f); for (const [x, z, w, d] of [[dx, dz - 3.5, 5.8, .12], [dx, dz + 3.5, 5.8, .12], [dx - 2.9, dz, .12, 7.1], [dx + 2.9, dz, .12, 7.1]]) G(x, .006, z, w, .01, d, C.red);
    for (const z of [dz - 1.55, dz - 1.05]) Cy(dx, .02, z, .24, 2.6, 0x9aa0ad, 'x', 16); B(dx, 0, dz - 1.3, 2.8, .03, 1.2, C.yellow);
    Cy(dx, 1.1, dz + 2.8, 1, .5, C.black, 'z', 24); Cy(dx, 1.1, dz + 2.8, .9, .52, 0x2b2938, 'z', 24); for (let k = 0; k < 5; k++) put(new T.BoxGeometry(.18, 1.6, .06), toon(0x9aa0ad), dx, 1.1, dz + 3.08, 0, 0, k*Math.PI/5); B(dx, 0, dz + 2.8, 1.4, .5, .8, C.steel);
    B(19.8, 0, dz + 1.6, .14, 2.2, .14, C.steel); B(19.8, 2.2, dz + 1.6, .16, 1, 1.7, C.black);
    const dyno = tex(512, 256, (q, w, h) => { q.fillStyle = '#0c1436'; q.fillRect(0, 0, w, h); q.strokeStyle = 'rgba(79,240,208,.3)'; for (let x = 0; x < w; x += 40){ q.beginPath(); q.moveTo(x, 0); q.lineTo(x, h); q.stroke(); }
      q.lineWidth = 5; q.strokeStyle = '#ff3f6c'; q.beginPath(); for (let x = 0; x < w; x += 8) q.lineTo(x, h*.9 - Math.sin(x/w*2.6)*h*.7); q.stroke(); q.strokeStyle = '#4ff0d0'; q.beginPath(); for (let x = 0; x < w; x += 8) q.lineTo(x, h*.9 - Math.sin(x/w*2.2 + .3)*h*.5); q.stroke();
      q.font = '900 40px sans-serif'; q.fillStyle = '#f2f0ff'; q.fillText('DYNO · 512 WHP', 16, 44); });
    plane(19.72, 2.7, dz + 1.6, 1.6, .85, dyno, -Math.PI/2);
    const ds = new T.Group(); ds.position.set(dx, .02, dz); ds.name = 'carSlot3'; scene.add(ds); carSlots.push(ds); });
  const engSpots = [[21.4, .7, -29.6], [21.4, .7, -24], [21.4, .7, -19.6]];
  for (const [x, , z] of engSpots) anchor(x, z, () => { engineStand(x, z, -Math.PI/2); RB(x, .5, z, 1.1, .08, .8, C.steel2, .03); });
  anchor(21, -39.2, () => { for (let i = 0; i < 2; i++) toolChest(20.2 + i*1.3, -39.2, 0, C.red, i % 2 === 1); });
  anchor(23, -14, () => { RB(23.6, 0, -14.6, .8, .9, 2.2, C.steel2, .03); RB(23.6, .9, -14.6, .85, .06, 2.3, C.wood, .02); tyreStack(22.5, -14.4, 4); });
  const rw = W - .1; B(rw - .05, 0, -35.2, .1, 4.2, 5.6, 0x4a4470);
  const steerSpots = [[rw - .4, 1.35, -37.2], [rw - .4, 1.35, -35.8], [rw - .4, 1.35, -34.4], [rw - .4, 1.35, -33]];
  // an engine hoist and a dyno-style roller plate by the door (stand-ins)
  crane(11.9, -26.9, Math.PI/2);
  // tuning shop fit-out: a power unit on each lift, a tyre changer and a wheel balancer, a workbench with a vise,
  // an air compressor, hose reels on the wall, oil drains, a parts washer and drop lights over the bays
  for (const L of lifts) anchor(L.x, L.z, () => { const px = L.x - 2.2, pz = L.z + .45; RB(px, 0, pz, .42, 1.1, .34, 0x1d4fb8, .04); RB(px, 1.1, pz, .34, .3, .3, 0x9aa0ad, .06); B(px, .7, pz + .175, .2, .12, .01, C.yellow);
    Cy(px + .12, 2.2, pz - .05, .018, 2.2, C.black, 'y', 6); B(L.x - 1.55, .6, L.z + .3, .06, .06, .06, C.red);
    RB(L.x + 2.2, 0, L.z - 1.6, .6, .5, .6, C.yellow, .2); Cy(L.x + 2.2, .6, L.z - 1.6, .28, .2, C.black, 'y', 16); Cy(L.x + 2.2, 1.1, L.z - 1.6, .03, 1, C.steel2, 'y', 6);
    Cy(L.x, 3.4, L.z + 3.4, .012, 1.6, C.black, 'y', 6); Cy(L.x, 2.6, L.z + 3.4, .09, .32, C.yellow, 'z', 10); G(L.x, 2.56, L.z + 3.4, .26, .05, .05, 0xfff1dc); });
  anchor(11.7, -37, () => { const x = 11.7, z = -38.4; RB(x, 0, z, .9, .7, .9, C.red, .05); Cy(x, .8, z, .42, .16, C.steel2, 'y', 20); Cy(x, 1.0, z, .06, .3, C.steel, 'y', 8); B(x + .4, .7, z - .3, .1, 1.3, .1, C.red); put(new T.BoxGeometry(.6, .08, .08), toon(C.red), x + .15, 1.95, z - .3, 0, 0, .2); tyre(x, 1.12, z, .33, .24, 'y');
    const bx = 11.6, bz = -35.6; RB(bx, 0, bz, .8, .9, .7, C.steel2, .05); Cy(bx, 1.05, bz + .2, .05, .5, 0x9aa0ad, 'z', 10); tyre(bx + .45, 1.05, bz + .2, .33, .24, 'x'); B(bx, .9, bz - .2, .6, .3, .12, C.black); put(new T.BoxGeometry(.5, .22, .01), glow(0x4ff0d0, .9), bx, 1.05, bz - .14, 0, -.2);
    const sh = new T.Mesh(new T.CylinderGeometry(.42, .42, .5, 20, 1, true, 0, Math.PI), new T.MeshToonMaterial({color:C.red, gradientMap:grad, side:T.DoubleSide})); sh.position.set(bx + .45, 1.25, bz + .2); sh.rotation.z = Math.PI/2; scene.add(sh); });
  anchor(10.9, -31.5, () => { const x = 10.9, z0 = -34.4, z1 = -28.6; RB(x + .05, 0, (z0 + z1)/2, .8, .9, z1 - z0, C.steel2, .03); RB(x + .05, .9, (z0 + z1)/2, .86, .07, z1 - z0 + .1, C.wood, .02);
    for (let i = 0; i < 4; i++){ B(x + .46, .2 + i*.18, z0 + .6 + i*1.5, .01, .12, 1.2, C.black); B(x + .47, .26 + i*.18, z0 + .6 + i*1.5, .02, .025, .5, 0xc9ccd6); }
    B(x + .1, .97, z0 + .7, .22, .16, .3, 0x2a52c8); B(x + .1, 1.13, z0 + .7, .3, .06, .12, 0x9aa0ad); Cy(x + .28, 1.1, z0 + .7, .012, .34, 0x9aa0ad, 'x', 6);
    B(x - .3, .97, z0 + 2.6, .3, .28, .22, C.red); B(x + .1, .97, z0 + 3.8, .5, .05, .36, C.black); Cy(x - .1, 1.0, z1 - .8, .08, .14, C.yellow, 'y', 10); });
  anchor(23.2, -30.8, () => { const x = 23.2, z = -30.8; Cy(x, .55, z, .32, 1.2, C.red, 'x', 18); for (const dz of [-.35, .35]) B(x, 0, z + dz, .5, .2, .1, C.black); RB(x, 1.0, z, .5, .4, .5, C.steel2, .04); Cy(x + .06, 1.55, z, .12, .04, 0x9aa0ad, 'x', 12); Cy(x - .2, 1.2, z + .1, .05, .5, 0xc9ccd6, 'y', 8); });
  for (const z of [-27, -19.6]){ const r = new T.TorusGeometry(.26, .06, 6, 18); r.rotateY(Math.PI/2); put(r, toon(C.yellow), W - .25, 3.1, z); Cy(W - .25, 3.1, z, .26, .12, C.steel2, 'x', 16); Cy(W - .4, 1.9, z + .1, .01, 2.4, C.black, 'y', 6); }
  anchor(23.1, -13.2, () => { const x = 23.1, z = -13.2; RB(x, 0, z, .9, .85, .6, 0x2a52c8, .04); B(x, .85, z, .92, .05, .62, C.steel2); put(new T.BoxGeometry(.9, .5, .02), toon(0x2a52c8), x, 1.1, z - .3, 0, -.5); Cy(x + .2, 1.1, z, .012, .4, 0x9aa0ad, 'y', 6); });
  const tunSign = tex(512, 160, (q, w, h) => { q.fillStyle = '#e8b42c'; q.fillRect(0, 0, w, h); q.fillStyle = '#0c0c12'; for (let i = -2; i < 20; i++){ q.beginPath(); q.moveTo(i*40, 0); q.lineTo(i*40 + 20, 0); q.lineTo(i*40 - 20, h); q.lineTo(i*40 - 40, h); q.fill(); } q.fillStyle = '#0c0c12'; q.fillRect(30, 30, w - 60, h - 60); q.fillStyle = '#ffd23f'; q.font = '900 48px sans-serif'; q.textAlign = 'center'; q.fillText('EYES UP · LIFT ZONE', w/2, h*.62); });
  plane(W - .12, 4.6, -26, 2.4, .75, tunSign, -Math.PI/2);

  // ---- 369 Customs and Bodyworks (side column, middle): the hero car on its lift under the hexagon light,
  // a paint booth, vinyl wrap rolls, aero parts on the wall
  const lift = {x:17, z:-3}; let carSlot; anchor(lift.x, lift.z, () => { liftAt(lift, C.blue, 3.1, 3.6); for (let i = 0; i < 6; i++) G(lift.x - 2.6 + i*1.04, .006, lift.z + 3.9, .5, .01, .1, C.yellow);
  const hexR = 3.2, hexY = FL - .9;
  for (let i = 0; i < 6; i++){ const a0 = i*Math.PI/3, a1 = a0 + Math.PI/3, x0 = lift.x + Math.cos(a0)*hexR, z0 = lift.z + Math.sin(a0)*hexR, x1 = lift.x + Math.cos(a1)*hexR, z1 = lift.z + Math.sin(a1)*hexR;
    put(new T.BoxGeometry(Math.hypot(x1 - x0, z1 - z0), .12, .22), glow(C.cool), (x0 + x1)/2, hexY, (z0 + z1)/2, -Math.atan2(z1 - z0, x1 - x0)); B(x0, hexY, z0, .3, .14, .26, C.black); Cy(x0, (hexY + FL - .35)/2, z0, .012, FL - .35 - hexY, C.black); }
  for (let i = 0; i < 6; i++){ const a0 = i*Math.PI/3 + Math.PI/6, x0 = lift.x + Math.cos(a0)*1.3, z0 = lift.z + Math.sin(a0)*1.3, x1 = lift.x + Math.cos(a0)*(hexR*.86), z1 = lift.z + Math.sin(a0)*(hexR*.86);
    put(new T.BoxGeometry(Math.hypot(x1 - x0, z1 - z0), .08, .14), glow(C.cool), (x0 + x1)/2, hexY, (z0 + z1)/2, -Math.atan2(z1 - z0, x1 - x0)); }
  poolAt(lift.x, lift.z, 4, 0x9fb4ff, .14);
  carSlot = new T.Group(); carSlot.position.set(lift.x, .02, lift.z); carSlot.name = 'carSlot'; scene.add(carSlot); });
  // paint booth: white box with lit ceiling panels, open toward the hero bay
  { const bx = 17.4, bz = 6.6, bw = 10, bd = 8, bh = 4.2; B(bx, 0, bz + bd/2, bw, bh, .12, 0xe8e6f0); for (const s of [-1, 1]) B(bx + s*bw/2, 0, bz, .12, bh, bd, 0xe8e6f0); B(bx, bh, bz, bw + .2, .12, bd + .1, 0xe8e6f0);
    for (const x of [-3, 0, 3]) G(bx + x, bh - .02, bz, 1.2, .03, bd - 1, 0xffffff); for (const s of [-1, 1]) for (let j = 0; j < 3; j++) G(bx + s*(bw/2 - .08), .8 + j*1.2, bz, .03, .8, bd - 1.2, 0xffffff, .8);
    B(bx, 0, bz, bw - .3, .02, bd - .3, 0x9aa0ad); B(bx, bh + .12, bz + bd/2 - 1, 2, .8, 1.4, 0x9aa0ad); }
  const boothSlot = new T.Group(); boothSlot.position.set(17.4, .04, 6.8); boothSlot.rotation.y = Math.PI; scene.add(boothSlot);
  // vinyl wrap rolls on a rack, a paint mixing bench, aero parts (wings, splitters, fender flares) on the back wall
  { const rx = 23.5, rz = -8.6; for (const s of [-1, 1]) B(rx, 0, rz + s*1.6, .12, 3.2, .12, C.steel);
    ['#ff3f6c', '#ffd23f', '#4ff0d0', '#9a4dff', '#f2f0ff', '#2a52c8', '#e0283c', '#0c0c12', '#7aff7a', '#ff8a2a'].forEach((c, i) => Cy(rx - .2, .45 + i*.28, rz, .11, 3, parseInt(c.slice(1), 16), 'z', 12)); }
  B(22.9, 0, -5, 1.2, .9, 2.4, C.steel2); for (let i = 0; i < 8; i++) Cy(22.6 + (i % 2)*.4, 1.02, -5.9 + Math.floor(i/2)*.5, .09, .22, [C.red, C.cream, C.blue, C.yellow][i % 4]);
  for (const [x, y, w, c] of [[13, 3.2, 3.4, C.black], [17, 3.2, 3.6, C.red], [21, 3.2, 3, 0xf0eef5], [13, 1.8, 3, 0x7a3cff], [17.4, 1.8, 2.8, C.black]]){ B(x, y, -11.75, w, .12, .6, c); for (const s of [-1, 1]) B(x + s*w*.38, y - .35, -11.7, .08, .35, .08, c); }
  for (let i = 0; i < 4; i++) B(20.8 + (i % 2)*1.3, .6 + Math.floor(i/2)*1.1, -11.8, 1.1, .8, .3, [C.red, C.black, 0xf0eef5, 0x7a3cff][i]); // fender flares
  // ---- Bayside Motors (side column, front): showroom with three cars, a desk, a brochure stand, a turntable
  anchor(17, 20, () => { Cy(17, .08, 20, 3, .16, C.black, 'y', 40); const dring = new T.Mesh(new T.TorusGeometry(2.98, .03, 6, 64), glow(C.cool)); dring.rotation.x = Math.PI/2; dring.position.set(17, .17, 20); scene.add(dring); poolAt(17, 20, 3.4, 0xdfe8ff, .12); });
  for (const z of [33, 46]) anchor(17, z, () => { B(17, .01, z, 6.4, .02, 5, 0x2b2938); poolAt(17, z, 3, 0xdfe8ff, .1); });
  const dealerSlots = [[17, .2, 20, -.6], [17, .02, 33, -1.1], [17, .02, 46, -1.2]].map(([x, y, z, r]) => { const g = new T.Group(); g.position.set(x, y, z); g.rotation.y = r; scene.add(g); return g; });
  anchor(22.6, 14.6, () => { RB(22.6, 0, 14.6, 1, .74, 2.6, 0xe8e4f0, .03); RB(22.6, .74, 14.6, 1.2, .05, 2.8, C.black, .02); put(new T.BoxGeometry(.03, .34, .56), toon(0x24222f), 22.9, 1.0, 14.2); put(new T.BoxGeometry(.005, .3, .5), glow(0x9fb4ff, .9), 22.88, 1.0, 14.2); B(22.92, .79, 14.2, .12, .04, .2, C.steel2); for (const dz of [-.7, .7]) chair(21.55, 14.6 + dz, -Math.PI/2, C.black); chair(23.5, 15.2, Math.PI/2, 0x3a3448); });
  B(23.5, 1.6, 14.6, .06, 1.2, 2, 0x16131f); B(12, 0, 16, .5, 1.3, .3, C.black); for (let i = 0; i < 3; i++) B(12.02, .6 + i*.22, 16, .52, .16, .28, [C.red, C.cream, C.blue][i]);

  // ---- multi-tier carport (front left): four tiers of car storage like the Garage Storage panel -------------
  const CP = {x0:-W, x1:-15, z0:ZF - 5, z1:ZF, tiers:[0, 3.1, 6.2, 9.3], n:1}, portSlots = [];
  { const cw = (CP.z1 - CP.z0)/CP.n, cx = (CP.x0 + CP.x1)/2 + .2;
    for (let i = 0; i <= CP.n; i++){ const z = CP.z0 + i*cw; for (const x of [CP.x0 + .4, CP.x1 - .3]) B(x, 0, z, .3, CP.tiers[3] + 2.6, .3, C.steel2); }
    CP.tiers.forEach((y, t) => { if (t) { B(cx, y - .16, (CP.z0 + CP.z1)/2, CP.x1 - CP.x0 - .3, .16, CP.z1 - CP.z0, C.steel); G(CP.x1 - .1, y - .14, (CP.z0 + CP.z1)/2, .05, .06, CP.z1 - CP.z0 - .2, C.yellow); }
      for (let i = 0; i < CP.n; i++){ const zc = CP.z0 + (i + .5)*cw; B(cx, y, zc, CP.x1 - CP.x0 - .8, .06, cw - .4, 0x3a3652); G(cx, y + .07, zc - cw/2 + .25, CP.x1 - CP.x0 - .9, .01, .06, C.yellow);
        G(cx + 1, y + 2.75, zc, 2.4, .04, .12, 0xfff1dc);
        const g = new T.Group(); g.position.set(cx, y + .1, zc); g.rotation.y = Math.PI/2; g.name = 'portSlot'; scene.add(g); portSlots.push(g); } });
    B(cx, CP.tiers[3] + 2.6, (CP.z0 + CP.z1)/2, CP.x1 - CP.x0 - .2, .2, CP.z1 - CP.z0 + .3, C.steel2);
    const plate = n => tex(128, 64, (q, w, h) => { q.fillStyle = '#16131f'; q.fillRect(0, 0, w, h); q.font = 'italic 900 44px sans-serif'; q.textAlign = 'center'; q.fillStyle = '#ffd23f'; q.fillText(n, w/2, h*.75); });
    portSlots.forEach((g, k) => { const t = Math.floor(k/CP.n), i = k % CP.n; plane(CP.x1 - .12, CP.tiers[t] + 2.35, CP.z0 + (i + .5)*cw, .7, .35, plate('ABCD'[t] + (i + 1)), Math.PI/2); }); }
  const portSign = tex(1024, 256, (q, w, h) => { q.fillStyle = '#16131f'; q.fillRect(0, 0, w, h); q.strokeStyle = '#ffd23f'; q.lineWidth = 8; q.strokeRect(10, 10, w - 20, h - 20); q.textAlign = 'center'; q.font = 'italic 900 110px sans-serif'; q.fillStyle = '#f2f0ff'; q.fillText('GARAGE STORAGE', w/2, h*.58); q.font = '800 40px sans-serif'; q.fillStyle = '#ffd23f'; q.fillText('CAR SLOTS · COLLECTION · 4 TIERS', w/2, h*.86); });
  plane(CP.x1 + .02, CP.tiers[3] + 3.6, (CP.z0 + CP.z1)/2, 4.6, 1.15, portSign, Math.PI/2);

  // ---- the open middle: a drive lane from the front door, floor parking like the concept, red tool carts ---
  for (let z = ZF - 3; z > PS.z + PS.d/2 + 3; z -= 3.6) for (const sx of [-1, 1]) put(new T.BoxGeometry(1.6, .012, .34), glow(z > 20 ? C.yellow : 0xf0eef5, .85), FD.x + sx*.66, .012, z, sx*.6);
  for (const x of [FD.x - 3.2, FD.x + 3.2]) G(x, .006, (ZF + PS.z + PS.d/2 + 3)/2, .1, .01, ZF - PS.z - PS.d/2 - 4, 0xf0eef5, .5);
  const floorSlots = [[-8.6, 24, .35], [-.4, 30, -.3], [-8.6, -6, .2]].map(([x, z, r]) => { const g = new T.Group(); g.position.set(x, .02, z); g.rotation.y = r; scene.add(g); poolAt(x, z, 2.6, 0x9fb4ff, .06); return g; });
  for (const [x, z, r] of [[-4.6, 20.5, .4], [-3.6, 34, -.3], [-4.2, -9.4, .2], [2.6, -12, -.5]]) toolCart(x, z, r);
  let stageSlot;
  // the photo stage where the two arms of the L meet: a raised drive-on deck with ramps, a lit edge, a light truss and a backdrop
  anchor(PS.x, PS.z, () => { B(PS.x, 0, PS.z, PS.w, PS.h, PS.d, C.black); B(PS.x, PS.h, PS.z, PS.w - .2, .03, PS.d - .2, 0x3a3652);
    for (const s of [-1, 1]) put(new T.BoxGeometry(PS.w - 1.4, .06, 2.4), toon(0x2b2938), PS.x, PS.h/2, PS.z + s*(PS.d/2 + 1.15), 0, s*.165);
    for (const [x, z, w, d] of [[PS.x, PS.z - PS.d/2, PS.w, .06], [PS.x, PS.z + PS.d/2, PS.w, .06], [PS.x - PS.w/2, PS.z, .06, PS.d], [PS.x + PS.w/2, PS.z, .06, PS.d]]) G(x, PS.h - .06, z, w, .06, d, C.neon);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) B(PS.x + sx*(PS.w/2 + .6), 0, PS.z + sz*(PS.d/2 - .4), .22, 7.2, .22, C.steel2);
    for (const sz of [-1, 1]) B(PS.x, 7.2, PS.z + sz*(PS.d/2 - .4), PS.w + 1.4, .22, .22, C.steel2); for (const sx of [-1, 1]) B(PS.x + sx*(PS.w/2 + .6), 7.2, PS.z, .22, .22, PS.d - .6, C.steel2);
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, -1], [0, 1]]){ const x = PS.x + sx*(PS.w/2 - .2), z = PS.z + sz*(PS.d/2 - .4); Cy(x, 6.9, z, .2, .45, C.black); G(x, 6.62, z, .28, .04, .28, 0xffffff); }
    const sp = new T.Mesh(new T.CylinderGeometry(.5, PS.w/2 + .4, 6.6, 24, 1, true), new T.MeshBasicMaterial({color:0xfff3d6, transparent:true, opacity:.045, depthWrite:false, side:T.DoubleSide, blending:T.AdditiveBlending})); sp.position.set(PS.x, PS.h + 3.3, PS.z); scene.add(sp);
    poolAt(PS.x, PS.z, 4.8, 0xfff3d6, .1);
    const stageSign = tex(1024, 256, (q, w, h) => { q.fillStyle = '#16131f'; q.fillRect(0, 0, w, h); q.strokeStyle = '#b06cff'; q.lineWidth = 8; q.strokeRect(10, 10, w - 20, h - 20); q.textAlign = 'center'; q.font = 'italic 900 120px sans-serif'; q.fillStyle = '#f2f0ff'; q.fillText('PHOTO STAGE', w/2, h*.58); q.font = '800 40px sans-serif'; q.fillStyle = '#b06cff'; q.fillText('ROLL UP · SHOW OFF · SNAP', w/2, h*.86); });
    plane(PS.x, 7.9, PS.z + PS.d/2 - .28, 5.6, 1.4, stageSign, 0); plane(PS.x, 7.9, PS.z + PS.d/2 - .52, 5.6, 1.4, stageSign, Math.PI);
  stageSlot = new T.Group(); stageSlot.position.set(PS.x, PS.h + .02, PS.z); stageSlot.rotation.y = .5; scene.add(stageSlot); });
  // hanging lamps over the open floor
  for (const [x, z] of [[-14, -18], [-14, -4], [-2, -4], [-6, 10], [2, 22], [-8, 32]]){ Cy(x, H - 1.6, z, .01, 2.6, C.black); const sh = new T.Mesh(new T.ConeGeometry(.5, .35, 16, 1, true), glow(0x2a2440)); sh.position.set(x, H - 2.9, z); scene.add(sh); G(x, H - 3.08, z, .6, .02, .6, 0xfff1dc); poolAt(x, z, 2.6, 0xffc890, .12); }

  // ---- wall art like the concept: the 369 piece over the red stair, BAYSIDE over the side door, posters, flags
  const piece369 = tex(1536, 768, (q, w, h) => { q.clearRect(0, 0, w, h);
    // spray halo and splatter
    q.fillStyle = 'rgba(176,108,255,.28)'; q.beginPath(); q.ellipse(w/2, h/2, w*.46, h*.42, -.06, 0, 7); q.fill();
    for (let i = 0; i < 420; i++){ q.fillStyle = ['rgba(255,63,108,.6)', 'rgba(242,240,255,.6)', 'rgba(79,240,208,.5)'][i % 3]; const a = Math.random()*7, r = w*.3 + Math.random()*w*.2; q.fillRect(w/2 + Math.cos(a)*r, h/2 + Math.sin(a)*r*.55, 4, 4); }
    q.save(); q.translate(w/2, h*.66); q.rotate(-.08); q.textAlign = 'center'; q.font = 'italic 900 470px sans-serif'; q.lineJoin = 'round';
    q.lineWidth = 60; q.strokeStyle = '#0b0912'; q.strokeText('369', 0, 0); q.lineWidth = 30; q.strokeStyle = '#f5f2ff'; q.strokeText('369', 0, 0);
    const lg = q.createLinearGradient(0, -400, 0, 0); lg.addColorStop(0, '#ff6b8e'); lg.addColorStop(.55, '#e0283c'); lg.addColorStop(1, '#7a1e5a'); q.fillStyle = lg; q.fillText('369', 0, 0);
    q.fillStyle = 'rgba(255,255,255,.8)'; for (let i = 0; i < 6; i++) q.fillRect(-330 + i*120, -360 + (i % 2)*14, 40, 12);
    q.fillStyle = '#e0283c'; for (let i = 0; i < 10; i++){ const x = -360 + i*80; q.fillRect(x, -6, 10, 40 + (i*53 % 90)); q.beginPath(); q.arc(x + 5, 34 + (i*53 % 90), 8, 0, 7); q.fill(); } q.restore();
    q.font = 'italic 900 90px sans-serif'; q.textAlign = 'center'; q.lineWidth = 12; q.strokeStyle = '#0b0912'; q.strokeText('MOTORSPORT', w/2, h*.9); q.fillStyle = '#f2f0ff'; q.fillText('MOTORSPORT', w/2, h*.9); });
  { const m = plane(-W + .08, 9.2, -18, 14, 7, piece369, Math.PI/2); m.material.transparent = true; }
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
  plane(-W + .07, 10.9, SD.z, 12, 3.2, mural, Math.PI/2, false); B(-W + .04, 9.25, SD.z, .04, .1, 12.2, C.black); B(-W + .04, 12.5, SD.z, .04, .1, 12.2, C.black);
  const poster = (a, b, bg, fg) => tex(256, 384, (q, w, h) => { q.fillStyle = bg; q.fillRect(0, 0, w, h); q.strokeStyle = '#0b0912'; q.lineWidth = 10; q.strokeRect(5, 5, w - 10, h - 10); q.fillStyle = fg; q.textAlign = 'center'; q.font = 'italic 900 72px sans-serif'; q.fillText(a, w/2, h*.42); q.font = '800 30px sans-serif'; q.fillText(b, w/2, h*.6);
    for (let i = 0; i < 5; i++){ q.fillStyle = i % 2 ? fg : '#0b0912'; q.fillRect(24 + i*42, h*.72, 40, 40); } });
  const checker = tex(256, 128, (q, w, h) => { for (let i = 0; i < 16; i++) for (let j = 0; j < 8; j++){ q.fillStyle = (i + j) % 2 ? '#0b0912' : '#f2f0ff'; q.fillRect(i*16, j*16, 16, 16); } });
  for (const [x, y, z, ry, a, b, bg, fg] of [[-W + .07, 3.2, 11.6, Math.PI/2, 'TOUGE', 'NIGHT RUN 02:00', '#2a1d55', '#ffd23f'], [-W + .07, 3.2, -11, Math.PI/2, 'DRIFT', 'BAYSIDE · 415', '#e0283c', '#f2f0ff'], [-W + .07, 3.2, -13, Math.PI/2, '369', 'CREW ONLY', '#f2f0ff', '#e0283c'],
    [-W + .07, 9.2, 12.4, Math.PI/2, 'MEET', 'PIER 30 · FRI', '#16131f', '#4ff0d0'], [5, 2.6, ZF - .07, Math.PI, 'SPEED', 'LIMITLESS', '#1d4fb8', '#f2f0ff'], [-8, 2.6, ZF - .07, Math.PI, 'KARTS', 'ARENA OPEN SOON', '#ffd23f', '#16131f']])
    plane(x, y, z, 1.4, 2.1, poster(a, b, bg, fg), ry, false);
  for (const z of [-14, 4, 22]){ const m = plane(-6, H - 1.8, z, 3, 1.5, checker, 0, false); m.material.side = T.DoubleSide; Cy(-7.5, H - 1.0, z, .01, .3, C.black); Cy(-4.5, H - 1.0, z, .01, .3, C.black); }
  const bigSign = tex(2048, 420, (q, w, h) => { q.fillStyle = '#16131f'; q.fillRect(0, 0, w, h); q.strokeStyle = '#3a3550'; q.lineWidth = 8; q.strokeRect(10, 10, w - 20, h - 20);
    // "369" big and centred with wings, "MOTORSPORT" underneath
    const cx = w/2; q.save(); q.translate(cx, h*.34); for (const sd of [-1, 1]) for (let i = 0; i < 6; i++){ q.fillStyle = i % 2 ? '#d8d6e6' : '#f3f1ff'; q.beginPath(); q.moveTo(sd*230, -14 + i*16); q.lineTo(sd*(560 - i*40), -90 + i*30); q.lineTo(sd*(520 - i*42), -66 + i*30); q.lineTo(sd*230, 6 + i*16); q.fill(); } q.restore();
    q.textAlign = 'center'; q.font = 'italic 900 250px sans-serif'; q.lineWidth = 16; q.strokeStyle = '#ffffff'; q.strokeText('369', cx, h*.58); q.fillStyle = '#e0283c'; q.fillText('369', cx, h*.58);
    q.fillStyle = '#e0283c'; q.fillRect(cx - 520, h*.66, 1040, 8); q.font = 'italic 900 110px sans-serif'; q.lineWidth = 10; q.strokeStyle = '#0b0912'; q.strokeText('MOTORSPORT', cx, h*.9); q.fillStyle = '#f2f0ff'; q.fillText('MOTORSPORT', cx, h*.9); });
  plane(FD.x, 11.9, ZF - .12, 18, 3.7, bigSign, Math.PI); plane(FD.x, 12.6, ZF + .52, 24, 4.9, bigSign, 0); B(FD.x, 10.1, ZF + .42, 24.4, 5.1, .06, C.black);
  plane(-W - .46, 11, SD.z, 14, 2.9, bigSign, -Math.PI/2); B(-W - .43, 9.5, SD.z, .04, 3.04, 14.2, C.black);
  plane(0, archY(0) - 3, -D - .45, 20, 4.1, bigSign, Math.PI);
  // doors: the side bay door rolled up with hazard jambs; the front roll-up door up too
  Cy(-W - .45, SD.h + .4, SD.z, .45, SD.w + .3, 0x2b2938, 'z'); B(-W + .05, SD.h - .1, SD.z, .16, .2, SD.w + .3, C.black);
  for (const s of [-1, 1]) for (let j = 0; j < 15; j++) B(-W + .06, j*.6, SD.z + s*(SD.w/2 + .12), .12, .6, .24, j % 2 ? C.black : C.yellow);
  Cy(FD.x, FD.h + .4, ZF + .45, .45, FD.w + .3, 0x2b2938, 'x'); B(FD.x, FD.h - .1, ZF - .05, FD.w + .3, .2, .16, C.black);
  for (const s of [-1, 1]) for (let j = 0; j < 15; j++) B(FD.x + s*(FD.w/2 + .12), j*.6, ZF - .06, .24, .6, .12, j % 2 ? C.black : C.yellow);
  G(FD.x, .02, ZF - .8, FD.w, .02, .06, C.neon, .7);

  // =============================== FLOOR TWO =================================================================
  const Y = FL;
  function sofa(x, y, z, len, ry, col = C.leather){ const g = new T.Group(); const add = (gx, gy, gz, w, h, d) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), toon(col)); m.position.set(gx, gy + h/2, gz); g.add(m); };
    add(0, 0, 0, len, .42, .95); add(0, .42, -.36, len, .55, .24); add(-len/2 + .12, .3, 0, .24, .38, .95); add(len/2 - .12, .3, 0, .24, .38, .95);
    for (let i = 0; i < Math.round(len/0.9); i++) add(-len/2 + .45 + i*.9, .42, .06, .82, .12, .74);
    g.position.set(x, y, z); g.rotation.y = ry; scene.add(g); return g; }
  // a barber chair facing a mirror: ry turns it (0 = faces -z)
  function barberChair(cx, cz, ry, col = 0x8a1e2a){ return anchor(cx, cz, () => barberChair_(cx, cz, ry, col)); }
  function barberChair_(cx, cz, ry, col = 0x8a1e2a){ const ca = Math.cos(ry), sa = Math.sin(ry), at = (f, s) => [cx + s*ca + f*sa, cz - s*sa + f*ca]; // f = forward (toward the mirror) is -z at ry 0
    Cy(cx, Y + .04, cz, .32, .08, 0xc9ccd6); Cy(cx, Y + .3, cz, .07, .5, 0xc9ccd6); B(cx, Y + .55, cz, .66, .16, .7, col, ry);
    let [x, z] = at(.32, 0); B(x, Y + .7, z, .62, .85, .14, col, ry); [x, z] = at(.46, 0); B(x, Y + 1.55, z, .32, .22, .12, col, ry);
    for (const s of [-.36, .36]){ [x, z] = at(0, s); B(x, Y + .7, z, .1, .07, .62, 0xc9ccd6, ry); } [x, z] = at(-.5, 0); B(x, Y + .2, z, .4, .05, .2, 0xc9ccd6, ry); }
  { const ck = tex(256, 256, (q, w, h) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++){ q.fillStyle = (i + j) % 2 ? '#16131f' : '#e8e4f0'; q.fillRect(i*32, j*32, 32, 32); } }); ck.wrapS = ck.wrapT = T.RepeatWrapping; ck.repeat.set(7, 3);
    const f = new T.Mesh(new T.PlaneGeometry(27.6, 11.6), new T.MeshToonMaterial({map:ck, gradientMap:grad, color:0xcfc8e8})); f.rotation.x = -Math.PI/2; f.position.set(-4, FL + .05, -34); scene.add(f); }
  B(17, FL + .04, -26, 13.6, .02, 27.6, 0x4a3426); B(17, FL + .04, 26, 13.6, .02, 27.6, 0x1f2a5e);
  // ---- 369 Salon and Barbershop (back strip, upstairs): four barber stations on the back wall, two salon chairs with dryers, a wash bowl, a waiting couch
  for (let i = 0; i < 4; i++){ const x = -15 + i*3.2; B(x, Y, -39.6, 2.6, .9, .7, C.black); B(x, Y + .9, -39.6, 2.7, .05, .75, 0xe8e4f0);
    const mr = new T.Mesh(new T.PlaneGeometry(1.4, 1.5), new T.MeshBasicMaterial({color:0xaab8ff, transparent:true, opacity:.35})); mr.position.set(x, Y + 1.9, -39.92); scene.add(mr); G(x, Y + 2.7, -39.9, 1.5, .05, .04, 0xfff1dc); G(x - .76, Y + 1.15, -39.9, .04, 1.6, .04, 0xfff1dc); G(x + .76, Y + 1.15, -39.9, .04, 1.6, .04, 0xfff1dc);
    for (let k = 0; k < 5; k++) Cy(x - .9 + k*.2, Y + 1.02, -39.45, .045, .18 + (k % 3)*.05, [C.cream, 0xd06aa8, 0x2a2a33, C.yellow][k % 4]);
    barberChair(x, -38.2, 0); }
  for (let i = 0; i < 2; i++){ const x = 1 + i*3; barberChair(x, -38.2, 0, 0x3a2f55); B(x, Y + 1.2, -38.6, .12, .8, .12, C.steel); Sp(x, Y + 1.9, -38.4, .4, 0xd9d6e6); B(x, Y, -39.6, 2.4, .9, .7, C.black);
    const mr = new T.Mesh(new T.PlaneGeometry(1.4, 1.5), new T.MeshBasicMaterial({color:0xaab8ff, transparent:true, opacity:.35})); mr.position.set(x, Y + 1.9, -39.92); scene.add(mr); }
  B(7.8, Y, -39.2, 1.6, .9, 1.2, 0xe8e4f0); Cy(7.8, Y + 1, -39.2, .35, .14, 0xc9ccd6); B(7.8, Y, -37.6, 1.2, .5, .6, C.black);
  sofa(-10, Y, -29.4, 4, Math.PI, 0x3a3448); B(-6.6, Y, -29.6, .8, .5, .8, C.wood); plant(-6.6, Y + .5, -29.6, .4, 1);
  Cy(-5.2, Y + 1.2, -28.2, .09, 1.4, 0xf4f1e6); for (let i = 0; i < 6; i++) put(new T.BoxGeometry(.2, .05, .2), glow(i % 2 ? C.red : 0x2a52c8), -5.2, Y + .65 + i*.22, -28.2, i*.5, 0, .5);
  B(-16.8, Y, -34, .6, 2.2, 3, C.wood); for (let j = 0; j < 4; j++) for (let k = 0; k < 6; k++) Cy(-16.6, Y + .3 + j*.5, -35.3 + k*.5, .06, .2, [C.cream, 0xd06aa8, C.black, C.yellow, 0x4ff0d0][(j + k) % 5]);
  // ---- 369 Apparel (side column, upstairs back): racks, a jacket wall, tee tables, mannequins, fitting rooms, counter
  const ap = {x:W, z0:-39, z1:-14};
  B(ap.x - .04, Y, (ap.z0 + ap.z1)/2, .08, 3, ap.z1 - ap.z0, 0x2a2440); G(ap.x - .1, Y + 2.95, (ap.z0 + ap.z1)/2, .04, .04, ap.z1 - ap.z0, C.neon);
  B(ap.x - .5, Y + 1.85, (ap.z0 + ap.z1)/2, .04, .04, ap.z1 - ap.z0 - .4, C.steel);
  for (let i = 0; i < 60; i++){ const z = ap.z0 + .3 + i*.4, c = [C.black, C.red, 0xf0eef5, 0x4ff0d0, C.black, 0x7a2fb0, C.red2, 0x3a3550, 0xe8b42c][i % 9]; B(ap.x - .5, Y + .9, z, .55, .88, .1, c); B(ap.x - .5, Y + 1.62, z, .38, .2, .08, c); }
  for (const [rx, rz] of [[15, -34], [15, -28], [19, -31]]){ for (const sx of [-1, 1]) B(rx, Y, rz + sx*1.1, .05, 1.55, .05, C.steel); B(rx, Y + 1.5, rz, .04, .04, 2.25, C.steel); B(rx, Y, rz, .5, .04, 2.4, C.steel);
    for (let i = 0; i < 7; i++) B(rx, Y + .6, rz - .95 + i*.32, .52, .85, .1, [C.black, C.red, 0xf0eef5, 0x7a2fb0, C.black, 0xe8b42c, 0x4ff0d0][(i + rz) % 7 < 0 ? 0 : (i + Math.abs(rz)) % 7]); }
  for (const [tx, tz] of [[14, -22], [18.5, -22]]){ B(tx, Y, tz, 2.2, .85, 1.2, C.wood); for (let i = 0; i < 8; i++) B(tx - .8 + (i % 4)*.53, Y + .85, tz - .3 + Math.floor(i/4)*.6, .42, .08 + (i % 3)*.04, .38, [0xf0eef5, C.black, C.red, 0x3a3550, 0x4ff0d0][i % 5]); }
  for (const [mx, mz, c] of [[12, -37, C.black], [22.2, -36.4, C.red], [22, -17, 0xf0eef5]]){ Cy(mx, Y + .03, mz, .25, .06, C.black); Cy(mx, Y + .5, mz, .03, 1, C.steel); B(mx, Y + .95, mz, .5, .75, .28, c); B(mx, Y + 1.7, mz, .56, .06, .3, c); Sp(mx, Y + 1.95, mz, .14, 0xd9d6e6); }
  for (const z of [-13.2, -14.8]) { B(21.6, Y, z + (z > -14 ? .4 : -.4), 2.2, 2.4, .06, 0x2a2440); } B(21.6, Y + 2.35, -14, 2.2, .06, 1.8, C.steel); for (const z of [-13.4, -14.6]) B(20.5, Y, z, .04, 2.2, .9, 0x7a1e2e);
  B(12.2, Y, -26, .7, 1, 2.2, C.black); B(12.2, Y + 1, -26, .75, .05, 2.3, 0xe8e4f0);
  const tee = tex(256, 256, (q, w, h) => { q.fillStyle = '#16131f'; q.fillRect(0, 0, w, h); q.font = 'italic 900 92px sans-serif'; q.textAlign = 'center'; q.lineWidth = 8; q.strokeStyle = '#fff'; q.strokeText('369', w/2, h*.52); q.fillStyle = '#e0283c'; q.fillText('369', w/2, h*.52); q.font = '800 30px sans-serif'; q.fillStyle = '#ece8ff'; q.fillText('BAYSIDE · 415', w/2, h*.78); });
  plane(17, Y + 3.6, -39.9, 2, 2, tee, 0); B(17, Y, -39.6, 6, 2.6, .5, 0x2a2440); for (let i = 0; i < 12; i++) B(14.5 + i*.45, Y + .4 + (i % 3)*.7, -39.32, .36, .5, .06, [C.black, C.red, 0xf0eef5][i % 3]);
  // ---- 369 Crew HQ (side column, upstairs middle): burgundy couch for the cat, pool table, rug, arcade, gachapon, a bar, the crew board
  sofa(20, Y, -10.9, 3.4, 0, 0x7a1e2e); sofa(23.2, Y, -7.6, 2.4, -Math.PI/2, 0x7a1e2e);
  B(20, Y + .55, -10.6, .8, .12, .2, 0x5a2a8a); B(21.4, Y + .55, -10.6, .55, .3, .12, 0x2a1d55);
  B(17.5, Y + .04, -6, 9, .02, 7, 0x6a1e3a); B(17.5, Y + .05, -6, 8.4, .01, 6.4, 0x8a2a48);
  const pt = {x:16.4, z:3.4};
  B(pt.x, Y, pt.z, 2.3, .62, 1.2, 0x3a2418); for (const sx of [-1, 1]) for (const sz of [-1, 1]) B(pt.x + sx*1.05, Y, pt.z + sz*.5, .16, .62, .16, 0x2a1a12);
  B(pt.x, Y + .62, pt.z, 2.7, .14, 1.6, 0x5a3622); B(pt.x, Y + .7, pt.z, 2.4, .08, 1.3, 0x7a1e3a);
  for (const [bx, bz, c] of [[.6, 0, 0xf4f1e6], [-.5, .1, C.yellow], [-.62, -.12, C.red], [-.72, .2, 0x2a52c8], [-.75, -.02, C.black], [-.86, .12, 0x7a2fb0], [-.88, -.14, 0xff7a2f]]) Sp(pt.x + bx, Y + .83, pt.z + bz, .05, c);
  put(new T.CylinderGeometry(.012, .02, 1.45, 6), toon(0xc8a46a), pt.x + .25, Y + .82, pt.z + .38, .25, 0, Math.PI/2);
  for (const sx of [-.55, .55]){ const sh = new T.Mesh(new T.ConeGeometry(.42, .3, 16, 1, true), glow(0x2a5a3a)); sh.position.set(pt.x + sx, Y + 2.3, pt.z); scene.add(sh); G(pt.x + sx, Y + 2.14, pt.z, .5, .02, .5, 0xfff0c8); Cy(pt.x + sx, Y + 3.9, pt.z, .01, 3.1, C.black); }
  function arcade(ax, az, ry = 0){ const g = new T.Group(); const add = (gx, gy, gz, w, h, d, m) => { const k = new T.Mesh(new T.BoxGeometry(w, h, d), m); k.position.set(gx, gy + h/2, gz); g.add(k); };
    add(0, 0, 0, .8, 1.75, .75, toon(0x2a1d55)); add(0, 1.1, .3, .62, .5, .06, glow(0x4ff0d0)); add(0, 1.78, .3, .62, .22, .06, glow(0xff3f6c)); add(0, .95, .42, .72, .1, .3, toon(C.black)); add(-.4, 0, 0, .03, 1.9, .77, toon(0xff3f6c)); add(.4, 0, 0, .03, 1.9, .77, toon(0xff3f6c));
    g.position.set(ax, Y, az); g.rotation.y = ry; scene.add(g); }
  arcade(23.4, 6.6, -Math.PI/2); arcade(23.4, 7.6, -Math.PI/2); arcade(23.4, 8.6, -Math.PI/2);
  { const gx = 22.9, gz = 10.6; B(gx, Y, gz, .62, .9, .62, C.red); const dome = new T.Mesh(new T.SphereGeometry(.34, 18, 12, 0, Math.PI*2, 0, Math.PI/2), new T.MeshBasicMaterial({color:0xe8f0ff, transparent:true, opacity:.22, depthWrite:false})); dome.position.set(gx, Y + .9, gz); scene.add(dome);
    for (let i = 0; i < 12; i++){ const a = i*2.4, r = .08 + (i % 3)*.07; Sp(gx + Math.cos(a)*r, Y + .97 + Math.floor(i/6)*.09, gz + Math.sin(a)*r, .07, [C.yellow, 0x4ff0d0, 0xff3f6c, 0x9a4dff, 0xf4f1e6][i % 5]); } }
  B(17.4, Y, 10.9, 5, 1.1, .8, 0x3a2418); B(17.4, Y + 1.1, 10.9, 5.1, .06, .9, 0xe8e4f0); for (let i = 0; i < 4; i++){ Cy(15.6 + i*1.2, Y + .38, 10, .04, .76, 0xc9ccd6); Cy(15.6 + i*1.2, Y + .78, 10, .22, .07, C.red); }
  B(17.4, Y + 1.4, 11.86, 4.6, 1.4, .06, 0x3a2418); for (let i = 0; i < 10; i++) Cy(15.6 + Math.floor(i/2)*.9, Y + 1.6 + (i % 2)*.55, 11.7, .06, .28, [0x2a8a3a, 0xc8a46a, 0x7a1e2e][i % 3]);
  const board = tex(512, 256, (q, w, h) => { q.fillStyle = '#16131f'; q.fillRect(0, 0, w, h); q.textAlign = 'left'; q.font = '900 40px sans-serif'; q.fillStyle = '#4ff0d0'; q.fillText('CREW BOARD', 20, 48); q.font = '700 28px sans-serif'; q.fillStyle = '#ece8ff';
    ['TETSU · S13 · RANK A', 'ORCHID · HATCH · RANK B', 'NEXT MEET · PIER 30 FRI', 'KART NIGHT · SAT 01:00'].forEach((t, i) => q.fillText(t, 20, 100 + i*38)); });
  plane(20, Y + 2.6, -11.88, 3.2, 1.6, board, 0); B(20, Y + 1.75, -11.93, 3.3, 1.7, .04, C.black);
  const checker2 = plane(15.4, Y + 3.6, -11.88, 2.6, 1.3, checker, 0, false);
  // ---- Racing HQ (side column, upstairs front): world ladder screen, meeting table, trophies, desks
  const worldMap = tex(1024, 512, (q, w, h) => { q.fillStyle = '#0c1436'; q.fillRect(0, 0, w, h); q.strokeStyle = 'rgba(79,240,208,.25)'; for (let x = 0; x < w; x += 32){ q.beginPath(); q.moveTo(x, 0); q.lineTo(x, h); q.stroke(); } for (let y = 0; y < h; y += 32){ q.beginPath(); q.moveTo(0, y); q.lineTo(w, y); q.stroke(); }
    q.fillStyle = '#2a6aff'; for (const [x, y, rx, ry] of [[.2, .35, .12, .16], [.27, .68, .06, .14], [.5, .3, .07, .1], [.53, .6, .07, .15], [.7, .35, .16, .14], [.82, .7, .06, .06]]){ q.beginPath(); q.ellipse(x*w, y*h, rx*w, ry*h, 0, 0, 7); q.fill(); }
    q.fillStyle = '#ffd23f'; for (const [x, y] of [[.16, .4], [.78, .38], [.52, .28], [.3, .7]]){ q.beginPath(); q.arc(x*w, y*h, 8, 0, 7); q.fill(); } q.font = '900 44px sans-serif'; q.fillStyle = '#f2f0ff'; q.fillText('WORLD LADDER', 24, 56); });
  plane(W - .12, Y + 2.8, 27, 9, 4.5, worldMap, -Math.PI/2); B(W - .08, Y + .5, 27, .06, 4.7, 9.2, C.black);
  B(17, Y, 27, 5, .76, 2, 0x2b2938); B(17, Y + .76, 27, 5.2, .05, 2.2, C.black); for (const s of [-1, 1]) for (let i = 0; i < 4; i++){ const x = 15.2 + i*1.2, z = 27 + s*1.5; Cy(x, Y + .25, z, .26, .5, C.black); B(x, Y + .5, z + s*.2, .5, .6, .1, C.black); }
  for (let j = 0; j < 3; j++){ B(12, Y + .6 + j*.9, 36, .5, .05, 6, C.wood); for (let i = 0; i < 5; i++){ const z = 33.6 + i*1.2; Cy(12, Y + .84 + j*.9, z, .07, .3, 0xe8b42c); Cy(12, Y + 1.08 + j*.9, z, .14, .16, 0xe8b42c, 'y', 12); } }
  for (const z of [16, 19, 40, 43, 46]){ B(22.8, Y, z, 1.4, .76, .8, 0x2b2938); B(22.8, Y + .8, z, .06, .5, .8, 0x16131f); G(22.74, Y + .85, z, .02, .4, .7, 0x4ff0d0); Cy(21.8, Y + .25, z, .26, .5, C.black); }

  // ---- the bay deck: out the door at the top of the stair, a deck over the meet strip looking at the bridge
  { const x0 = -33, x1 = -W, z0 = -40, z1 = -14, cx = (x0 + x1)/2, cz = (z0 + z1)/2;
    B(cx, FL - .3, cz, x1 - x0, .3, z1 - z0, C.steel2); B(cx, FL, cz, x1 - x0, .04, z1 - z0, 0x5a3e2c); for (let i = 0; i < 18; i++) B(cx, FL + .041, z0 + .7 + i*1.45, x1 - x0 - .1, .005, .04, 0x3a2418);
    for (const z of [z0 + .5, (z0 + z1)/2, z1 - .5]) { B(x0 + .4, 0, z, .35, FL - .3, .35, C.steel); B(cx, FL - .7, z, x1 - x0, .4, .3, C.steel); }
    for (let z = z0 + .3; z <= z1; z += 1.5) B(x0 + .1, FL, z, .06, 1.05, .06, C.black); for (let x = x0 + .1; x < x1; x += 1.5) { if (x < -35 || x > -27.8) B(x, FL, z0 + .1, .06, 1.05, .06, C.black); B(x, FL, z1 - .1, .06, 1.05, .06, C.black); }
    B(x0 + .1, FL + 1.05, cz, .1, .07, z1 - z0, C.black); B((x0 + -34.8)/2, FL + 1.05, z0 + .1, Math.max(.1, -34.8 - x0), .07, .1, C.black); B((-28 + x1)/2, FL + 1.05, z0 + .1, x1 + 28, .07, .1, C.black); B(cx, FL + 1.05, z1 - .1, x1 - x0, .07, .1, C.black);
    const dg = new T.Mesh(new T.PlaneGeometry(z1 - z0, .95), railM); dg.position.set(x0 + .1, FL + .5, cz); dg.rotation.y = Math.PI/2; scene.add(dg);
    for (let i = 0; i < 26; i++){ const z = z0 + .5 + i*(z1 - z0 - 1)/25, y = FL + 3 - Math.sin(i/25*Math.PI)*.5; Sp(x0 + .3, y, z, .07, glow(i % 3 ? 0xffd9a0 : 0xff9ad0)); } for (const z of [z0 + .3, z1 - .3]) B(x0 + .3, FL, z, .08, 3.1, .08, C.black);
    for (const z of [-37, -33.5, -21, -18]){ B(x0 + 2.6, FL, z, 1.8, .3, .8, 0x3a3448); put(new T.BoxGeometry(.7, .08, .78), toon(0x3a3448), x0 + 3.55, FL + .5, z, 0, 0, .7); for (const s of [-.36, .36]) B(x0 + 2.6, FL, z + s, 1.7, .12, .06, C.black); }
    Cy(x0 + 3.2, FL + .35, -25, .8, .06, C.wood); Cy(x0 + 3.2, FL + .18, -25, .06, .35, C.black); for (const dz of [-1.3, 1.3]){ Cy(x0 + 3.2, FL + .22, -25 + dz, .3, .44, C.black); }
    plant(x1 - 1, FL, z0 + 1, 1.2); plant(x1 - 1, FL, z1 - 1, 1.2); plant(x0 + 1, FL, -28, .9);
    const deckSign = tex(512, 128, (q, w, h) => { q.fillStyle = '#16131f'; q.fillRect(0, 0, w, h); q.font = 'italic 900 70px sans-serif'; q.textAlign = 'center'; q.fillStyle = '#4ff0d0'; q.fillText('BAY DECK', w/2, h*.72); });
    plane(-W + .05, FL + 3.4, deckDoor[0], 2.4, .6, deckSign, Math.PI/2); plane(-W - .45, FL + 3.4, deckDoor[0], 2.4, .6, deckSign, -Math.PI/2); }

  // =============================== OUTSIDE ===================================================================
  // site (from the owner's plan): the bay along the left edge, the car meet strip on the water beside the building,
  // the building in the top right corner, the parking lot in front, the pier entrance at the bottom, the kart arena gate at the top
  const S = {x0:-66, x1:48, z0:-52, z1:ZF + 56, pier:-66}; // pier edges at x = -66 (the meet side) and x = 48 (the dock side) // pier edge at x = -66
  const apronTex = tex(512, 512, (q, w, h) => { q.fillStyle = '#34304a'; q.fillRect(0, 0, w, h); for (let i = 0; i < 3000; i++){ q.fillStyle = i % 2 ? 'rgba(255,255,255,.03)' : 'rgba(0,0,0,.08)'; q.fillRect(Math.random()*w, Math.random()*h, 2 + Math.random()*5, 2); }
    q.strokeStyle = 'rgba(0,0,0,.3)'; q.lineWidth = 2; for (let i = 0; i <= 2; i++){ q.beginPath(); q.moveTo(i*w/2, 0); q.lineTo(i*w/2, h); q.stroke(); q.beginPath(); q.moveTo(0, i*h/2); q.lineTo(w, i*h/2); q.stroke(); } });
  apronTex.wrapS = apronTex.wrapT = T.RepeatWrapping; apronTex.repeat.set(5, 10);
  const ground = new T.Mesh(new T.PlaneGeometry(S.x1 - S.x0, S.z1 - S.z0), new T.MeshToonMaterial({map:apronTex, color:0xc0bad8, gradientMap:grad})); apronTex.repeat.set(12, 18); ground.rotation.x = -Math.PI/2; ground.position.set((S.x0 + S.x1)/2, -.02, (S.z0 + S.z1)/2); scene.add(ground);
  B(S.x0 - .3, -1.6, (S.z0 + S.z1)/2, .6, 1.6, S.z1 - S.z0, 0x2a2650); B((S.x0 - 26)/2, -1.6, S.z1 + .3, -26 - S.x0, 1.6, .6, 0x2a2650);
  const waterTex = tex(512, 512, (q, w, h) => { q.fillStyle = '#0e1436'; q.fillRect(0, 0, w, h); for (let i = 0; i < 220; i++){ q.fillStyle = ['rgba(255,210,122,.35)', 'rgba(176,108,255,.3)', 'rgba(120,160,255,.3)'][i % 3]; q.fillRect(Math.random()*w, Math.random()*h, 8 + Math.random()*40, 1.5); } });
  waterTex.wrapS = waterTex.wrapT = T.RepeatWrapping; waterTex.repeat.set(30, 36);
  const water = new T.Mesh(new T.PlaneGeometry(560, 700), new T.MeshToonMaterial({map:waterTex, color:0xffffff, gradientMap:grad})); water.rotation.x = -Math.PI/2; water.position.set(-300, -1.4, 40); scene.add(water);
  for (let z = S.z0 + .5; z <= S.z1; z += 2.4) B(S.x0 + .35, 0, z, .07, 1.1, .07, C.steel); B(S.x0 + .35, 1.05, (S.z0 + S.z1)/2, .07, .06, S.z1 - S.z0, C.steel); B(S.x0 + .35, .55, (S.z0 + S.z1)/2, .05, .04, S.z1 - S.z0, C.steel);
  for (let z = S.z0 + 3; z < S.z1; z += 7){ Cy(S.x0 + 1.1, .3, z, .22, .6, C.black, 'y', 12); Cy(S.x0 + 1.1, .62, z, .28, .08, C.black, 'y', 12); }
  // the meet strip: angled stalls facing the bridge, lamps, a gantry sign
  const meetSlots = [];
  for (let i = 0; i < 14; i++){ const z = -36 + i*7, x = S.x0 + 8; put(new T.BoxGeometry(6.4, .012, .14), glow(0xf0eef5, .8), x, .006, z - 3.5, -.35);
    const cs = new T.Group(); cs.position.set(x, .02, z); cs.rotation.y = -Math.PI/2 - .35; cs.name = 'meetSlot'; scene.add(cs); meetSlots.push(cs); }
  for (let i = 0; i < 12; i++){ const z = -30 + i*8; for (const x of [-46, S.x0 + 2.4]){ B(x, 0, z, .18, 7, .18, C.steel); B(x, 7, z, 1.6, .16, .4, C.steel); G(x, 6.95, z, 1.4, .05, .3, 0xfff1dc); poolAt(x, z, 4.4, 0xffd9a0, .07); } }
  const meetSign = tex(1024, 256, (q, w, h) => { q.fillStyle = '#16131f'; q.fillRect(0, 0, w, h); q.strokeStyle = '#4ff0d0'; q.lineWidth = 8; q.strokeRect(10, 10, w - 20, h - 20); q.textAlign = 'center'; q.font = 'italic 900 120px sans-serif'; q.fillStyle = '#f2f0ff'; q.fillText('BAYSIDE MEET', w/2, h*.58); q.font = '800 40px sans-serif'; q.fillStyle = '#4ff0d0'; q.fillText('PIER 30 · CAR MEET · EVENTS · RIVALS', w/2, h*.86); });
  for (const z of [-14, ZF + 6]){ for (const x of [S.x0 + 1.6, -W - 2.4]) B(x, 0, z, .4, 9, .4, C.steel2); B((S.x0 - W - .8)/2, 9, z, -W - S.x0 + 1, .6, .5, C.steel2); plane((S.x0 - W - .8)/2, 10.6, z + (z > 0 ? -.28 : .28), 16, 4, meetSign, z > 0 ? Math.PI : 0); }
  // the Bay Bridge across the water with the city behind it: one big painted panorama, far out
  const bridge = tex(2048, 512, (q, w, h) => { q.clearRect(0, 0, w, h); const hv = h*.86, dk = hv - h*.1; let sd = 11; const R = () => (sd = (sd*16807) % 2147483647)/2147483647;
    // the city on the far shore, right of the bridge, with a pyramid tower
    for (let x = w*.52; x < w;){ const bw = 14 + R()*34, bh = 30 + R()*R()*150; q.fillStyle = '#1e1a48'; q.fillRect(x, hv - bh, bw, bh); for (let yy = hv - bh + 6; yy < hv - 4; yy += 8) for (let xx = x + 3; xx < x + bw - 3; xx += 6) if (R() < .4){ q.fillStyle = R() < .7 ? '#ffcf8a' : '#c9b8ff'; q.fillRect(xx, yy, 2.5, 3); } x += bw + 2; }
    q.fillStyle = '#242058'; q.beginPath(); q.moveTo(w*.7 - 20, hv); q.lineTo(w*.7, hv - 230); q.lineTo(w*.7 + 20, hv); q.fill(); q.fillStyle = '#ff3355'; q.fillRect(w*.7 - 2, hv - 236, 4, 6);
    // Yerba Buena island on the left
    q.fillStyle = '#15122e'; q.beginPath(); q.moveTo(0, hv); q.quadraticCurveTo(w*.06, hv - 110, w*.16, hv - 40); q.lineTo(w*.18, hv); q.fill();
    // suspension spans: towers, cables, deck and its lights
    const towers = [w*.24, w*.37, w*.55, w*.68], anch = w*.46, tt = hv - 270;
    q.strokeStyle = '#b7b0ff'; q.lineWidth = 5; q.beginPath(); q.moveTo(w*.15, dk); q.lineTo(w*.86, dk); q.stroke(); q.lineWidth = 2; q.beginPath(); q.moveTo(w*.15, dk + 9); q.lineTo(w*.86, dk + 9); q.stroke();
    for (const x of towers){ q.fillStyle = '#8f88d8'; q.fillRect(x - 9, tt, 6, hv - tt); q.fillRect(x + 3, tt, 6, hv - tt); for (let k = 0; k < 4; k++) q.fillRect(x - 9, tt + 20 + k*60, 18, 5); q.fillStyle = '#ff3355'; q.fillRect(x - 3, tt - 8, 6, 6); }
    q.strokeStyle = '#d9d4ff'; q.lineWidth = 3; const cab = (x0, y0, x1, y1, sag) => { q.beginPath(); q.moveTo(x0, y0); q.quadraticCurveTo((x0 + x1)/2, Math.max(y0, y1) + sag, x1, y1); q.stroke(); };
    cab(w*.15, dk, towers[0], tt, 10); cab(towers[0], tt, towers[1], tt, 200); cab(towers[1], tt, anch, dk - 20, 10); cab(anch, dk - 20, towers[2], tt, 10); cab(towers[2], tt, towers[3], tt, 200); cab(towers[3], tt, w*.86, dk, 10);
    q.fillStyle = '#2a2660'; q.fillRect(anch - 24, dk - 40, 48, hv - dk + 40);
    // the light string along the cables, like the Bay Lights
    q.fillStyle = '#ffffff'; for (const [x0, x1] of [[towers[0], towers[1]], [towers[2], towers[3]]]) for (let i = 0; i <= 40; i++){ const t = i/40, x = x0 + (x1 - x0)*t, y = tt + (1 - (2*t - 1)**2)*200*.5*1.0; q.fillRect(x - 1.5, y - 1.5 + ((x1 - x0) > 0 ? 0 : 0), 3, 3); for (let yy = y + 8; yy < dk; yy += 14) { q.globalAlpha = .35; q.fillRect(x - .7, yy, 1.4, 6); q.globalAlpha = 1; } }
    for (let x = w*.15; x < w*.86; x += 9){ q.fillStyle = (x | 0) % 18 < 9 ? '#ffd27a' : '#ffffff'; q.fillRect(x, dk - 4, 3, 3); }
    // water below the horizon, lit streaks under the lights
    const g = q.createLinearGradient(0, hv, 0, h); g.addColorStop(0, '#231d58'); g.addColorStop(1, '#0e1436'); q.fillStyle = g; q.fillRect(0, hv, w, h - hv);
    for (let i = 0; i < 380; i++){ const x = w*.12 + R()*w*.86; q.fillStyle = ['#ffcf8a', '#e7b6ff', '#ffffff'][i % 3]; q.globalAlpha = .35 + R()*.3; q.fillRect(x, hv + 3 + R()*(h - hv - 6), 6 + R()*26, 1.5); } q.globalAlpha = 1; });
  { const bw = 520, bh = 130, hvF = .86, m = plane(-250, -1.4 + (hvF - .5)*bh, 20, bw, bh, bridge, Math.PI/2); m.material.transparent = true; m.material.alphaTest = .01; }
  // parking lot in front of the building: the queue lot for cars waiting on work
  const lotSlots = [];
  for (const row of [0, 1]){ const z0 = ZF + 12 + row*13;
    for (let i = 0; i < 10; i++){ const x = -20 + i*5; G(x - 2.5, .004, z0, .12, .01, 5.6, 0xf0eef5, .8); if (i === 9) G(x + 2.5, .004, z0, .12, .01, 5.6, 0xf0eef5, .8);
      B(x, 0, z0 + (row ? 2.3 : -2.3), 1.6, .14, .25, C.yellow); const cs = new T.Group(); cs.position.set(x, .02, z0); cs.rotation.y = row ? 0 : Math.PI; cs.name = 'lotSlot'; scene.add(cs); lotSlots.push(cs); } }
  for (const [x, z] of [[-22, ZF + 18.5], [4, ZF + 18.5], [30, ZF + 18.5], [-22, ZF + 38], [30, ZF + 38]]){ B(x, 0, z, .18, 7, .18, C.steel); B(x, 7, z, 1.6, .16, .4, C.steel); G(x, 6.95, z, 1.4, .05, .3, 0xfff1dc); poolAt(x, z, 4.4, 0xffd9a0, .08); }
  const lotSign = tex(512, 256, (q, w, h) => { q.fillStyle = '#16131f'; q.fillRect(0, 0, w, h); q.font = 'italic 900 100px sans-serif'; q.textAlign = 'center'; q.fillStyle = '#ffd23f'; q.fillText('QUEUE', w/2, h*.48); q.font = '800 42px sans-serif'; q.fillStyle = '#ece8ff'; q.fillText('WAITING ON WORK · 369', w/2, h*.78); });
  B(-14, 0, ZF + 5, .14, 3.4, .14, C.steel); plane(-14, 3.9, ZF + 5.08, 2.6, 1.3, lotSign, 0); plane(-14, 3.9, ZF + 4.92, 2.6, 1.3, lotSign, Math.PI);
  // the restaurant up on the deck level, out over the open-air lot (cars park under it), door from Racing HQ
  { const y = FL, x0 = -8, x1 = 30, z0 = ZF + .4, z1 = ZF + 9.4, cx = (x0 + x1)/2, cz = (z0 + z1)/2;
    B(cx, y - .4, cz, x1 - x0, .4, z1 - z0, C.steel2); B(cx, y, cz, x1 - x0, .04, z1 - z0, 0x5a3e2c);
    for (const x of [x0 + .4, -1, 6, 13, 20, x1 - .4]) for (const z of [z0 + .4, z1 - .4]) B(x, 0, z, .45, y - .4, .45, C.steel2);
    for (let x = x0 + .2; x <= x1; x += 1.5) B(x, y, z1 - .1, .06, 1.05, .06, C.black); B(cx, y + 1.05, z1 - .1, x1 - x0, .07, .1, C.black); for (let z = ZF + 6.4; z <= z1; z += 1.3) B(x0 + .1, y, z, .06, 1.05, .06, C.black); B(x0 + .1, y + 1.05, (ZF + 6.4 + z1)/2, .1, .07, z1 - ZF - 6.4, C.black); // open where the outside ramp arrives
    const g1 = new T.Mesh(new T.PlaneGeometry(x1 - x0, .95), railM); g1.position.set(cx, y + .5, z1 - .1); scene.add(g1);
    // the dining room: glass box on the right half, kitchen pass, bar; open tables on the left half
    const rx0 = 11, rx1 = x1 - .3, rz0 = z0 + .2, rz1 = z1 - 1.6; B((rx0 + rx1)/2, y + 4.2, (rz0 + rz1)/2, rx1 - rx0 + .6, .3, rz1 - rz0 + .6, C.steel2); G((rx0 + rx1)/2, y + 4.15, rz1 + .28, rx1 - rx0, .05, .05, C.warm);
    for (let x = rx0; x <= rx1; x += 1.6) B(x, y, rz1, .09, 4.2, .12, C.black); for (let z = rz0; z <= rz1; z += 1.6) { B(rx0, y, z, .12, 4.2, .09, C.black); } B((rx0 + rx1)/2, y + 2.6, rz1, rx1 - rx0, .06, .1, C.black);
    const gf = new T.Mesh(new T.PlaneGeometry(rx1 - rx0, 4.2), glassM); gf.position.set((rx0 + rx1)/2, y + 2.1, rz1); scene.add(gf); const gs = new T.Mesh(new T.PlaneGeometry(rz1 - rz0, 4.2), glassM); gs.position.set(rx0, y + 2.1, (rz0 + rz1)/2); gs.rotation.y = Math.PI/2; scene.add(gs);
    B(rx1 - 4, y, rz0 + .5, 7, 1.1, .8, 0x3a2418); B(rx1 - 4, y + 1.1, rz0 + .5, 7.1, .06, .9, 0xe8e4f0); for (let i = 0; i < 5; i++){ Cy(rx1 - 7 + i*1.5, y + .38, rz0 + 1.4, .04, .76, 0xc9ccd6); Cy(rx1 - 7 + i*1.5, y + .78, rz0 + 1.4, .22, .07, C.red); }
    for (const [tx, tz] of [[13, ZF + 4.6], [16, ZF + 4.6], [19, ZF + 4.6], [14.5, ZF + 6.6], [17.5, ZF + 6.6], [-5, ZF + 3], [-1.5, ZF + 3], [2, ZF + 3], [5.5, ZF + 3], [-3.2, ZF + 6.6], [.3, ZF + 6.6], [3.8, ZF + 6.6], [7.3, ZF + 6.6]]){
      Cy(tx, y + .37, tz, .06, .74, C.black); Cy(tx, y + .75, tz, .55, .05, tx < 10 ? 0x2a52c8 : 0xe8e4f0); for (const a of [0, Math.PI]) { Cy(tx + Math.cos(a)*.85, y + .24, tz + Math.sin(a)*.85, .22, .48, C.red); } }
    for (const x of [-6, -.5, 5]){ Cy(x, y + 1.4, ZF + 4.8, .04, 2.8, C.steel); put(new T.ConeGeometry(1.8, .7, 10, 1, true), toon(x === -.5 ? C.red : 0xf0eef5), x, y + 2.9, ZF + 4.8); }
    for (let i = 0; i < 24; i++){ const x = x0 + .6 + i*(rx0 - x0 - .6)/23; Sp(x, y + 3.1 - Math.sin(i/23*Math.PI)*.4, z1 - .3, .07, glow(i % 3 ? 0xffd9a0 : 0xff9ad0)); }
    const food = tex(1024, 256, (q, w, h) => { q.fillStyle = '#16131f'; q.fillRect(0, 0, w, h); q.strokeStyle = '#ff7a2f'; q.lineWidth = 8; q.strokeRect(10, 10, w - 20, h - 20); q.textAlign = 'center'; q.font = 'italic 900 110px sans-serif'; q.fillStyle = '#f2f0ff'; q.fillText('BAYSIDE KITCHEN', w/2, h*.58); q.font = '800 40px sans-serif'; q.fillStyle = '#ff7a2f'; q.fillText('CRAB BOIL · TACOS · PIER 30', w/2, h*.86); });
    plane((rx0 + rx1)/2, y + 5.3, rz1 + .35, 9, 2.25, food, 0); B((rx0 + rx1)/2, y + 4.15, rz1 + .3, 9.2, 2.35, .06, C.black);
    plant(x0 + .8, y, z1 - .8, 1.2); plant(rx0 - .8, y, z1 - .8, 1.1); }
  // outside drive-up ramp from the meet strip to the restaurant deck, along the front of the hangar
  { const x0 = -44, x1 = -8, z0 = ZF + .6, z1 = ZF + 6.2, L = x1 - x0, ang = Math.atan2(FL, L), len = Math.hypot(FL, L), cz = (z0 + z1)/2;
    put(new T.BoxGeometry(len, .35, z1 - z0), toon(C.steel2), (x0 + x1)/2, FL/2 - .17, cz, 0, 0, ang); put(new T.BoxGeometry(len, .03, z1 - z0 - .1), toon(0x3a3652), (x0 + x1)/2, FL/2 + .01, cz, 0, 0, ang);
    for (const sz of [z0 + .12, z1 - .12]) put(new T.BoxGeometry(len, .02, .08), glow(C.yellow), (x0 + x1)/2, FL/2 + .03, sz, 0, 0, ang);
    for (let i = 1; i < 10; i++){ const t = i/10, x = x0 + t*L, y = t*FL; B(x, 0, z1 - .2, .3, Math.max(.1, y - .35), .3, C.steel); B(x, y, z1 - .05, .06, 1.05, .06, C.black); }
    put(new T.BoxGeometry(len, .07, .08), toon(C.black), (x0 + x1)/2, FL/2 + 1.08, z1 - .05, 0, 0, ang); }
  // wash and detail bay under the restaurant: eat upstairs while the car gets washed, then roll it to the photo stage
  const washSlots = [];
  { for (const [i, x] of [[0, 15.2], [1, 21.6]]){ const z = ZF + 4.9;
      B(x, 0, z, 5.6, .02, 8.2, 0x2a3a6a); B(x, .02, z, .5, .01, 7.6, 0x16131f); for (const [a, b, w, d] of [[x, z - 4.1, 5.6, .12], [x, z + 4.1, 5.6, .12], [x - 2.8, z, .12, 8.2], [x + 2.8, z, .12, 8.2]]) G(a, .006, b, w, .01, d, 0x4ff0d0);
      for (const sx of [-1, 1]){ B(x + sx*1.9, 0, z - 1.2, .16, 3.2, .16, 0xc9ccd6); for (let k = 0; k < 5; k++) Cy(x + sx*1.8, .5 + k*.6, z - 1.2, .06, .14, 0x4ff0d0, 'x', 8); }
      B(x, 3.2, z - 1.2, 4, .16, .16, 0xc9ccd6); for (let k = 0; k < 6; k++) Cy(x - 1.5 + k*.6, 3.05, z - 1.2, .06, .14, 0x4ff0d0, 'y', 8);
      for (let k = 0; k < 3; k++) G(x - 1.6 + k*1.6, FL - .46, z, .14, .05, 7, 0x9fe8ff);
      B(x + 2.4, 0, z + 2.6, .6, .9, .5, 0x1d4fb8); Cy(x + 2.4, 1.2, z + 2.6, .22, .12, C.black, 'x', 14); Cy(x + 2.6, 2.2, z + 3.4, .05, 2.2, C.steel); Cy(x + 2.6, 2.6, z + 3.4, .3, .18, C.black, 'x', 16);
      const g = new T.Group(); g.position.set(x, .04, z); g.rotation.y = Math.PI; scene.add(g); washSlots.push(g); poolAt(x, z, 3, 0x9fe8ff, .1); }
    for (let i = 0; i < 18; i++) Sp(15.2 + Math.sin(i*2.1)*.9, 1.25 + (i % 4)*.08, ZF + 4.9 - 1.4 + (i % 6)*.55, .16 + (i % 3)*.05, 0xffffff);
    B(27.6, 0, ZF + 3, .8, 1.8, 2.6, C.steel2); for (let j = 0; j < 3; j++) for (let k = 0; k < 5; k++) B(27.4, .4 + j*.5, ZF + 2 + k*.45, .3, .06, .35, [0xf2f0ff, 0x4ff0d0, 0xff3f6c][(j + k) % 3]);
    B(27.6, 0, ZF + 6.6, .7, 1.4, 2, C.black); for (let k = 0; k < 8; k++) Cy(27.4, 1.5, ZF + 5.8 + k*.22, .06, .2, [0xffd23f, 0x4ff0d0, 0xff3f6c, 0xf2f0ff][k % 4]);
    for (const x of [12.8, 18.4, 24.8]) { B(x, 0, ZF + 8.8, .5, .8, .5, C.yellow); }
    const wash = tex(1024, 256, (q, w, h) => { q.fillStyle = '#16131f'; q.fillRect(0, 0, w, h); q.strokeStyle = '#4ff0d0'; q.lineWidth = 8; q.strokeRect(10, 10, w - 20, h - 20); q.textAlign = 'center'; q.font = 'italic 900 110px sans-serif'; q.fillStyle = '#f2f0ff'; q.fillText('369 WASH · DETAIL', w/2, h*.58); q.font = '800 40px sans-serif'; q.fillStyle = '#4ff0d0'; q.fillText('FOAM · CLAY · WAX · EAT UPSTAIRS WHILE YOU WAIT', w/2, h*.86); });
    plane(18.4, FL - 1.1, ZF + 9.5, 7, 1.75, wash, 0); B(18.4, FL - 1.1 - .9, ZF + 9.44, 7.2, 1.85, .06, C.black); }
  // the city side: the Embarcadero past the pier gate, and the San Francisco skyline beyond it
  { const road = new T.Mesh(new T.PlaneGeometry(420, 26), new T.MeshToonMaterial({color:0x2e2a44, gradientMap:grad})); road.rotation.x = -Math.PI/2; road.position.set(-20, -.03, S.z1 + 13); scene.add(road);
    const land = new T.Mesh(new T.PlaneGeometry(420, 80), new T.MeshToonMaterial({color:0x1c1834, gradientMap:grad})); land.rotation.x = -Math.PI/2; land.position.set(-20, -.04, S.z1 + 66); scene.add(land);
    for (let x = -200; x < 180; x += 6) G(x, .0, S.z1 + 13, 3, .01, .16, 0xffd23f, .9); for (const z of [S.z1 + 1.5, S.z1 + 24.5]) G(-20, 0, z, 420, .01, .14, 0xf0eef5, .7);
    for (let x = -120; x < 120; x += 16){ B(x, 0, S.z1 + 26, .16, 7, .16, C.steel); B(x, 7, S.z1 + 25.4, .4, .14, 1.4, C.steel); G(x, 6.95, S.z1 + 25.2, .3, .05, 1, 0xfff1dc); Cy(x + 8, 3.5, S.z1 + 28, .16, 7, 0x3a2f2a); for (let k = 0; k < 7; k++) put(new T.SphereGeometry(.5, 6, 4).scale(2.4, .22, .5), toon(C.leaf), x + 8 + Math.cos(k)*.9, 7.1, S.z1 + 28 + Math.sin(k)*.9, k*.9, 0, -.4); }
    const st = tex(512, 128, (q, w, h) => { q.fillStyle = '#1f6a3a'; q.fillRect(0, 0, w, h); q.strokeStyle = '#f2f0ff'; q.lineWidth = 6; q.strokeRect(6, 6, w - 12, h - 12); q.font = '800 56px sans-serif'; q.textAlign = 'center'; q.fillStyle = '#f2f0ff'; q.fillText('THE EMBARCADERO', w/2, h*.66); });
    B(-48, 0, S.z1 + 1.4, .14, 3.6, .14, C.steel); plane(-48, 3.9, S.z1 + 1.3, 2.6, .65, st, Math.PI); plane(-48, 3.9, S.z1 + 1.5, 2.6, .65, st, 0);
    const city = tex(2048, 512, (q, w, h) => { q.clearRect(0, 0, w, h); const hv = h*.94; let sd = 21; const R = () => (sd = (sd*16807) % 2147483647)/2147483647;
      for (const [far, col, win] of [[1, '#2a2458', '#c9b8ff'], [0, '#15122e', '#ffcf8a']]) for (let x = 0; x < w;){ const bw = 20 + R()*50, bh = (far ? 80 : 40) + R()*R()*(far ? 300 : 180); q.fillStyle = col; q.fillRect(x, hv - bh, bw, bh + 10);
        for (let yy = hv - bh + 8; yy < hv - 6; yy += 10) for (let xx = x + 4; xx < x + bw - 4; xx += 7) if (R() < .38){ q.fillStyle = R() < .75 ? win : '#8fd3ff'; q.fillRect(xx, yy, 3, 4); } x += bw + (far ? 1 : 8) + R()*12; }
      q.fillStyle = '#242058'; q.beginPath(); q.moveTo(w*.42 - 26, hv); q.lineTo(w*.42, hv - 330); q.lineTo(w*.42 + 26, hv); q.fill(); q.fillStyle = '#ff3355'; q.fillRect(w*.42 - 2, hv - 338, 4, 7);
      q.fillStyle = '#2c2866'; q.beginPath(); q.moveTo(w*.55 - 34, hv); q.lineTo(w*.55 - 30, hv - 380); q.quadraticCurveTo(w*.55, hv - 430, w*.55 + 30, hv - 380); q.lineTo(w*.55 + 34, hv); q.fill(); for (let yy = hv - 370; yy < hv; yy += 14){ q.fillStyle = '#c9b8ff'; q.fillRect(w*.55 - 28, yy, 56, 2); }
      q.fillStyle = '#1e1a48'; q.fillRect(w*.3, hv - 150, 18, 150); q.beginPath(); q.arc(w*.3 + 9, hv - 150, 14, 0, 7); q.fill(); });
    const m = plane(-16, 34, S.z1 + 105, 460, 115, city, Math.PI); m.material.transparent = true; m.material.alphaTest = .01; }
  // the pier entrance at the bottom: a gate arch, a booth, a barrier arm
  const pierSign = tex(1024, 256, (q, w, h) => { q.fillStyle = '#16131f'; q.fillRect(0, 0, w, h); q.strokeStyle = '#ff3f6c'; q.lineWidth = 8; q.strokeRect(10, 10, w - 20, h - 20); q.textAlign = 'center'; q.font = 'italic 900 130px sans-serif'; q.fillStyle = '#f2f0ff'; q.fillText('PIER 30', w/2, h*.6); q.font = '800 40px sans-serif'; q.fillStyle = '#ff3f6c'; q.fillText('BAYSIDE · 369 MOTORSPORT · MEET', w/2, h*.88); });
  for (const x of [-44, -20]) B(x, 0, S.z1 - 2, .8, 8, .8, C.steel2); B(-32, 8, S.z1 - 2, 25, 1, .8, C.steel2); plane(-32, 9.6, S.z1 - 1.5, 14, 3.5, pierSign, 0); plane(-32, 9.6, S.z1 - 2.5, 14, 3.5, pierSign, Math.PI);
  B(-16, 0, S.z1 - 4, 2.4, 2.6, 2, 0x3a3468); G(-14.78, 1.4, S.z1 - 4, .04, .8, 1.4, 0xffd9a0); B(-27, .9, S.z1 - 2, 9, .12, .12, C.red); B(-22.4, 0, S.z1 - 2, .4, 1.1, .4, C.yellow);
  // the kart arena gate at the top of the meet strip (the arena itself comes later)
  const kartGate = tex(1024, 256, (q, w, h) => { q.fillStyle = '#16131f'; q.fillRect(0, 0, w, h); for (let i = 0; i < 32; i++) for (let j = 0; j < 2; j++){ q.fillStyle = (i + j) % 2 ? '#0b0912' : '#f2f0ff'; q.fillRect(i*32, j*24 + 10, 32, 24); } q.textAlign = 'center'; q.font = 'italic 900 100px sans-serif'; q.fillStyle = '#ffd23f'; q.fillText('KART ARENA', w/2, h*.7); q.font = '800 36px sans-serif'; q.fillStyle = '#ece8ff'; q.fillText('BAYSIDE KARTS · OPENING SOON', w/2, h*.92); });
  for (const x of [-60, -38]) B(x, 0, S.z0 + 1, .8, 7, .8, C.steel2); B(-49, 7, S.z0 + 1, 23, .8, .8, C.steel2); plane(-49, 8.8, S.z0 + 1.5, 14, 3.5, kartGate, 0);
  for (let x = -59.2; x < -38.6; x += .45) B(x, 0, S.z0 + 1, .05, 4.2, .05, C.steel); B(-49, 4.1, S.z0 + 1, 21.6, .08, .08, C.steel); B(-49, 2.1, S.z0 + 1, 21.6, .06, .06, C.steel);
  // the kart skyway: off the bay deck on the second floor, an elevated lane runs to the arena's top-floor gate
  { const x0 = -34.8, x1 = -28, zA = -40, zB = S.z0 - 2, cx = (x0 + x1)/2, cz = (zA + zB)/2;
    B(cx, FL - .35, cz, x1 - x0, .35, zA - zB, C.steel2); B(cx, FL, cz, x1 - x0 - .1, .03, zA - zB, 0x3a3652); for (const sx of [x0 + .12, x1 - .12]) G(sx, FL + .03, cz, .08, .02, zA - zB, C.yellow);
    for (let z = zA - 3; z > zB; z -= 4){ B(cx, 0, z, .5, FL - .35, .5, C.steel); put(new T.BoxGeometry(1.2, .012, .3), glow(0xf0eef5, .8), cx, FL + .04, z + 1.6, 0, .6); }
    for (const x of [x0 + .05, x1 - .05]){ for (let z = zA; z >= zB; z -= 1.5) B(x, FL, z, .06, 1.05, .06, C.black); B(x, FL + 1.05, cz, .08, .07, zA - zB, C.black); const g = new T.Mesh(new T.PlaneGeometry(zA - zB, .95), railM); g.position.set(x, FL + .5, cz); g.rotation.y = Math.PI/2; scene.add(g); }
    for (let i = 0; i < 16; i++) Sp(cx, FL + 3 - Math.sin(i/15*Math.PI)*.4, zA - .5 - i*(zA - zB - 1)/15, .07, glow(i % 3 ? 0xffd9a0 : 0x4ff0d0));
    for (const x of [x0 - .4, x1 + .4]) B(x, 0, zB, .6, FL + 5.5, .6, C.steel2); B(cx, FL + 4.4, zB, x1 - x0 + 1.4, .8, .7, C.steel2);
    const up = tex(1024, 256, (q, w, h) => { q.fillStyle = '#16131f'; q.fillRect(0, 0, w, h); for (let i = 0; i < 32; i++){ q.fillStyle = i % 2 ? '#0b0912' : '#f2f0ff'; q.fillRect(i*32, 10, 32, 24); } q.textAlign = 'center'; q.font = 'italic 900 96px sans-serif'; q.fillStyle = '#4ff0d0'; q.fillText('ARENA · TOP FLOOR', w/2, h*.7); q.font = '800 36px sans-serif'; q.fillStyle = '#ece8ff'; q.fillText('KART SKYWAY FROM THE BAY DECK · OPENING SOON', w/2, h*.92); });
    plane(cx, FL + 5.6, zB + .4, 8, 2, up, 0); for (let x = x0 + .2; x < x1; x += .4) B(x, FL, zB, .05, 3.2, .05, C.steel);
    const sk = tex(512, 128, (q, w, h) => { q.fillStyle = '#16131f'; q.fillRect(0, 0, w, h); q.font = 'italic 900 60px sans-serif'; q.textAlign = 'center'; q.fillStyle = '#ffd23f'; q.fillText('KART SKYWAY ▲', w/2, h*.7); });
    plane(cx, FL + 2.6, zA - .3, 3, .75, sk, Math.PI); }
  // neighbours close the site: a tall shed behind the building, a block along the right, a low wall between the lot and the meet's top
  const nTex = tex(512, 512, (q, w, h) => { q.fillStyle = '#231f40'; q.fillRect(0, 0, w, h); let sd = 3; const R = () => (sd = (sd*16807) % 2147483647)/2147483647; for (let y = 20; y < h - 20; y += 44) for (let x = 16; x < w - 20; x += 40) if (R() < .55){ q.fillStyle = R() < .7 ? '#ffcf8a' : '#8fd3ff'; q.globalAlpha = .55 + R()*.4; q.fillRect(x, y, 22, 26); } q.globalAlpha = 1; });
  nTex.wrapS = nTex.wrapT = T.RepeatWrapping;
  const neighbour = (x, y, z, w, h, d, face, fx, fz, fw, fh, ry) => { B(x, y, z, w, h, d, 0x1c1834); const t = nTex.clone(); t.needsUpdate = true; t.repeat.set(fw/12, fh/12); plane(fx, y + h/2, fz, fw, fh, t, ry, true); };
  neighbour(-5, 0, S.z0 - 12, 58, 24, 24, 'z', -5, S.z0, 56, 23, 0);
  // ---- the dock side (right): Bayside Motors' outdoor showroom, then the import and export dock with a car carrier ship
  { const wr = new T.Mesh(new T.PlaneGeometry(520, 700), new T.MeshToonMaterial({map:waterTex, color:0xffffff, gradientMap:grad})); wr.rotation.x = -Math.PI/2; wr.position.set(S.x1 + 260, -1.4, 40); scene.add(wr);
    B(S.x1 + .3, -1.6, (S.z0 + S.z1)/2, .6, 1.6, S.z1 - S.z0, 0x2a2650);
    for (let z = S.z0 + 3; z < S.z1; z += 7){ Cy(S.x1 - 1.1, .3, z, .22, .6, C.black, 'y', 12); Cy(S.x1 - 1.1, .62, z, .28, .08, C.black, 'y', 12); }
    for (let z = 10; z <= S.z1; z += 2.4) B(S.x1 - .35, 0, z, .07, 1.1, .07, C.steel); B(S.x1 - .35, 1.05, (10 + S.z1)/2, .07, .06, S.z1 - 10, C.steel); }
  // outdoor showroom beside the dealership: raised pads, flags, lights
  const outSlots = [];
  { for (const [i, z] of [[0, 18], [1, 27], [2, 36], [3, 45]].map(([i, z]) => [i, z])){ const x = 36; B(x, 0, z, 6.4, .18, 4.2, 0x3a3652); G(x, .17, z - 2.1, 6.4, .03, .05, C.cool); G(x, .17, z + 2.1, 6.4, .03, .05, C.cool);
      const g = new T.Group(); g.position.set(x, .2, z); g.rotation.y = -Math.PI/2 + (i % 2 ? .35 : -.35); scene.add(g); outSlots.push(g); poolAt(x, z, 3.4, 0xdfe8ff, .1); }
    for (const z of [13, 22.5, 31.5, 40.5, 49.5]){ B(42.6, 0, z, .1, 6, .1, C.steel); const fl = tex(64, 256, (q, w, h) => { q.fillStyle = z % 2 ? '#e0283c' : '#16131f'; q.fillRect(0, 0, w, h); q.fillStyle = '#f2f0ff'; q.font = 'italic 900 40px sans-serif'; q.save(); q.translate(w*.62, h/2); q.rotate(-Math.PI/2); q.textAlign = 'center'; q.fillText('369', 0, 0); q.restore(); });
      plane(42.9, 4.6, z, .5, 2.2, fl, -Math.PI/2); plane(42.9, 4.6, z, .5, 2.2, fl, Math.PI/2); }
    const os = tex(1024, 256, (q, w, h) => { q.fillStyle = '#16131f'; q.fillRect(0, 0, w, h); q.strokeStyle = '#f2f0ff'; q.lineWidth = 8; q.strokeRect(10, 10, w - 20, h - 20); q.textAlign = 'center'; q.font = 'italic 900 110px sans-serif'; q.fillStyle = '#f2f0ff'; q.fillText('BAYSIDE MOTORS', w/2, h*.58); q.font = '800 40px sans-serif'; q.fillStyle = '#4ff0d0'; q.fillText('OUTDOOR SHOWROOM · IMPORTS ARRIVE DAILY', w/2, h*.86); });
    for (const x of [29, 43]) B(x, 0, 11.4, .3, 6.4, .3, C.steel2); B(36, 6.4, 11.4, 14.4, .4, .4, C.steel2); plane(36, 7.9, 11.62, 11, 2.75, os, 0); plane(36, 7.9, 11.18, 11, 2.75, os, Math.PI); }
  // import and export dock: a roll-on roll-off car carrier at the quay, its ramp down, a gantry crane, container stacks, import cars lined up
  const dockSlots = [];
  { const sx = S.x1 + 9, sz = -20, L = 70, Bm = 15;
    B(sx, -1.4, sz, Bm, 7.4, L, 0x1a1a2a); B(sx, -1.4, sz, Bm + .1, 1.6, L + .1, 0xb3202e); B(sx, 6, sz, Bm - .6, 9, L - 10, 0xe8e4f0);
    B(sx, 15, sz + L/2 - 10, Bm - 1, 5, 8, 0xf2f0ff); for (let i = 0; i < 6; i++) G(sx - Bm/2 + .4, 16.2, sz + L/2 - 13 + i*1.2, .05, .8, .8, 0xffd9a0); Cy(sx, 21.5, sz + L/2 - 8, .9, 4, C.red);
    for (let j = 0; j < 4; j++) for (let i = 0; i < 24; i++) G(sx - Bm/2 + .28, 7 + j*2, sz - L/2 + 6 + i*2.4, .04, .5, 1.2, 0x2a2458);
    const hull = tex(1024, 128, (q, w, h) => { q.clearRect(0, 0, w, h); q.font = 'italic 900 90px sans-serif'; q.textAlign = 'center'; q.fillStyle = '#f2f0ff'; q.fillText('BAYSIDE MARU', w/2, h*.78); });
    { const m = plane(sx - Bm/2 - .06, 4.2, sz - 10, 30, 3.75, hull, -Math.PI/2); m.material.transparent = true; }
    put(new T.BoxGeometry(14, .25, 6), toon(C.steel2), S.x1 - 4, 2.2, sz + 8, 0, 0, -.32); for (const s of [-1, 1]) B(S.x1 - 4, 0, sz + 8 + s*2.9, 13.4, .1, .12, C.yellow);
    for (const z of [-46, -34]){ for (const x of [S.x1 - 3, S.x1 + 3]) B(x, 0, z, .8, 22, .8, 0xe8b42c); B(S.x1, 22, z, 7, 1, 1, 0xe8b42c); }
    B(S.x1, 22.6, -40, 3, 1.6, 14, 0xe8b42c); B(S.x1 - 14, 23, -40, 40, 1.2, 1.4, 0xe8b42c); Cy(S.x1 - 8, 17, -40, .04, 11, C.steel); B(S.x1 - 8, 10.8, -40, 6.2, .4, 2.6, C.steel2);
    const cc = [0x8a3030, 0x2a5a7a, 0xc08a30, 0x3a6a4a, 0x5a4a7a, 0xb3202e, 0x1d4fb8];
    for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) for (let k = 0; k < 1 + (i*7 + r) % 3; k++){ const x = 28 + r*2.7, z = -48 + i*6.3; B(x, k*2.6, z, 2.44, 2.59, 6.06, cc[(i + r + k) % cc.length]); for (let t = 0; t < 7; t++) B(x - 1.23, k*2.6 + .2, z - 2.6 + t*.86, .02, 2.2, .06, 0x17161f); }
    for (let i = 0; i < 6; i++){ const z = -16 + i*4; G(32, .006, z - 2, 6, .01, .12, 0xf0eef5, .8); const g = new T.Group(); g.position.set(32, .02, z); g.rotation.y = Math.PI/2; scene.add(g); dockSlots.push(g); B(35.4, 0, z, .3, .9, .3, C.yellow); }
    const ie = tex(1024, 256, (q, w, h) => { q.fillStyle = '#16131f'; q.fillRect(0, 0, w, h); q.strokeStyle = '#ffd23f'; q.lineWidth = 8; q.strokeRect(10, 10, w - 20, h - 20); q.textAlign = 'center'; q.font = 'italic 900 110px sans-serif'; q.fillStyle = '#f2f0ff'; q.fillText('IMPORT · EXPORT', w/2, h*.58); q.font = '800 40px sans-serif'; q.fillStyle = '#ffd23f'; q.fillText('BAYSIDE MOTORS · PIER 30 DOCK', w/2, h*.86); });
    for (const z of [-22, 10]) B(30, 0, z, .3, 6, .3, C.steel2); B(30, 6, -6, .4, .4, 32.4, C.steel2); plane(30.22, 7.6, -6, 12, 3, ie, Math.PI/2); plane(29.78, 7.6, -6, 12, 3, ie, -Math.PI/2);
    B(38, 0, -28, 2.2, 1.6, 1.2, 0xe8b42c); B(38, 1.6, -28.3, 2, .08, .9, C.black); for (const s of [-.6, .6]) B(38 + s, 0, -27.2, .08, 2.6, .08, C.steel);
    for (const [x, z] of [[38, -12], [38, 2], [42, -30]]){ B(x, 0, z, .18, 8, .18, C.steel); B(x, 8, z, 1.6, .16, .4, C.steel); G(x, 7.95, z, 1.4, .05, .3, 0xfff1dc); poolAt(x, z, 5, 0xffd9a0, .08); } }
  // the alley walls behind and beside the building, so nothing shows the void
  B((-W + S.x1)/2, 0, S.z0 + .3, S.x1 + W, 4, .4, 0x2a2650);

  // ---- neon accents, merge, lights ---------------------------------------------------------------------------
  const ink = makeInk(T); for (const [mat, geos] of bins){ const g = mergeGeometries(geos.map(g => g.index ? g.toNonIndexed() : g)); const m = new T.Mesh(g, mat); m.userData.mapped = true; scene.add(m); if (mat.isMeshToonMaterial){ const o = new T.Mesh(g, ink); o.renderOrder = -1; o.userData.mapped = true; scene.add(o); } }
  scene.add(new T.HemisphereLight(0xb49cff, 0x4a2a50, 1.9)); scene.add(new T.AmbientLight(0x4a3468, 1.1));
  const key = new T.DirectionalLight(0xd8c8ff, 1.1); key.position.set(6, 30, 20); scene.add(key); const moon = new T.DirectionalLight(0x9fb4ff, .5); moon.position.set(-20, 40, -10); scene.add(moon);
  for (const [c, i, d, x, y, z] of [[C.cool, 160, 18, lift.x, 5, lift.z], [0xa060ff, 80, 16, -18, 3, -34], [0xffc890, 70, 18, 2, 3, -34], [0xffc890, 80, 22, 17, 3.4, -26], [0xdfe8ff, 80, 20, 17, 3.4, 26], [0xffb070, 70, 18, -4, FL + 2.6, -34],
    [0xb388ff, 70, 18, 17, FL + 2.6, -26], [0xffa860, 70, 18, 17, FL + 2.6, 0], [0xdfe8ff, 60, 18, 17, FL + 2.6, 26], [C.cool, 90, 26, -6, 9, -8], [C.cool, 90, 26, -4, 9, 24], [0xffb46a, 60, 18, -18, 6, 27], [0xffd9a0, 80, 30, 2, 7, ZF + 24], [0xffd9a0, 80, 34, -50, 7, 4], [0xffd9a0, 60, 30, -50, 7, 52]]){ const p = new T.PointLight(c, i, d, 2); p.position.set(x, y, z); scene.add(p); }

  // ---- places you can tap: the room is the menu ---------------------------------------------------------------
  const spots = [
    {id:'shop', name:'369 Motorsport', line:'Home base. Tap a shop, the carport or a door to walk over.', cam:[-4, 5.2, 37.4], at:[3, 5, -14], camP:[-6, 5.6, 38.4], atP:[2, 5.6, -14]},
    {id:'parts', name:'Bayside Parts', line:'Rims, brakes, seats and wheels. Tap a part to pick it up.', cam:[-9.8, 2.6, -29.2], at:[-19, 2, -36.5], box:[-W, 0, TZ - .4, -7.6, FL - .4, TZ + .2]},
    {id:'wheels', name:'Rim wall', line:'Two walls of rims in the corner. Tap one to pick it up.', cam:[-16.8, 2.4, -31.6], at:[-22, 2.6, -37.4], box:[-W, 1.3, -40, ww.x1 + .2, 3.9, ww.z1 + .3]},
    {id:'brakes', name:'Brakes', line:'Big brake kits in the case. Tap one to look closer.', cam:[-19.6, 1.6, -36.4], at:[-19.6, .8, -39], box:[bc.x0, 0, bc.z0, bc.x1, 1.2, bc.z1 + .2]},
    {id:'seats', name:'Seats', line:'Bucket seats on their plinths. Fitting them waits for your car.', cam:[-19, 1.9, -31.2], at:[-19, .8, -34], box:[-21.3, 0, -34.7, -16.7, 1.7, -33.3]},
    {id:'nardi', name:'Nardi wall', line:'Classic Nardi wheels across from the rims. Fitting them waits for your car.', cam:[-11.6, 1.9, -35.6], at:[-7.4, 1.9, -35.6], box:[nw.x - .7, .9, nw.z0, nw.x, 3, nw.z1]},
    {id:'showcase', name:'Showcases', line:'The wheel of the week turns on the stand. New parts sit in the case.', cam:[-11.4, 1.7, -31.4], at:[-12, 1.1, -36.4], box:[tt.x - 1, 0, tt.z - 1, tt.x + 1, 2.4, tt.z + 1]},
    {id:'karts', name:'Bayside Karts', line:'The crew karts and their lift. The arena comes later.', cam:[4.4, 2.1, -30.4], at:[1, .6, -35], box:[-7.2, 0, TZ - .4, CX, FL - .4, TZ + .2]},
    {id:'tuning', name:'Bayside Tuning', line:'Three lifts and the dyno, where everyone works on their cars.', cam:[11.6, 2.8, -13.6], at:[16, 1.4, -27], box:[CX - .2, 0, TZ, CX + .2, FL - .4, -12]},
    {id:'engines', name:'Engines', line:'2JZ, supercharged LS and a V8 on stands. Swaps come with the car.', cam:[18.2, 2.2, -22], at:[21.4, .9, -25], box:[20.6, 0, -29.6, 22.2, 2, -20.4]},
    {id:'steering', name:'Steering wheels', line:'Wheels on the wall. Fitting them waits for your car.', cam:[19.6, 1.7, -34], at:[23.8, 1.4, -35.2], box:[rw - .6, .8, -37.8, rw, 1.9, -32.4]},
    {id:'bodyworks', name:'369 Customs · Bodyworks', line:'Tetsu\'s Sil80 under the hexagon light. Aero, wraps and paint come with the car work.', cam:[1.6, 3.4, -4.2], at:[17.6, .9, -2.4], camP:[3.2, 3.2, -11], atP:[17, .9, -2.6], box:[CX - .2, 0, -12, CX + .2, FL - .4, 12]},
    {id:'booth', name:'Paint booth', line:'A car waiting on paint. Colours come with the car work.', cam:[12.2, 2.1, 1.2], at:[17.4, 1.4, 6.6], box:[12.4, 0, 2.6, 22.4, 4.2, 10.6]},
    {id:'dealer', name:'Bayside Motors', line:'Special cars for sale. Buying comes later.', cam:[11.2, 2.4, 19], at:[18, 1, 28], box:[CX - .2, 0, 12, CX + .2, FL - .4, ZF]},
    {id:'stage', name:'Photo stage', line:'Roll your car up on the stage and take pictures. Photo mode comes later.', cam:[5.6, 2.4, -9.6], at:[-1, 1.2, -18], box:[PS.x - PS.w/2, 0, PS.z - PS.d/2, PS.x + PS.w/2, 1.2, PS.z + PS.d/2]},
    {id:'dyno', name:'Dyno bay', line:'Rollers, fan and the power screen. Pulls come with the car work.', cam:[11.4, 2.5, -12.8], at:[16, .8, -18], box:[12.8, 0, -19.8, 18.4, 2.2, -13]},
    {id:'carport', name:'Garage storage', line:'Four levels, one car on each. Your collection parks here.', cam:[-4.6, 4.2, 38], at:[-19, 5, 49], box:[CP.x1 - .4, 0, CP.z0, CP.x1 + .3, 12, CP.z1]},
    {id:'ramp', name:'Drive-up ramp', line:'No stairs: cars and karts drive straight up to the second floor. Kart courses come later.', cam:[-1.2, 2.6, 49], at:[6, 3.4, 10], box:[RP.x0, 0, RP.zTop, RP.x1, FL, RP.zLow]},
    {id:'loft', name:'Upstairs walkway', line:'The walkway runs past every shop up here, and the ramp comes up at the middle. Tap a door.', cam:[8.8, FL + 1.8, -24], at:[8.6, FL + 1.2, 16]},
    {id:'salon', name:'369 Salon · Barbershop', line:'Four barber chairs and two salon chairs. Fresh cuts come later.', cam:[-6, FL + 1.8, -29.4], at:[-9, FL + 1.1, -39], box:[-18, FL, TZ - .2, CX, CEIL, TZ + .2]},
    {id:'barber', name:'Barber chairs', line:'The mirrors, the chairs, the pole. Cuts come later.', cam:[-10.4, FL + 1.7, -33], at:[-10.4, FL + 1.3, -39.6]},
    {id:'apparel', name:'369 Apparel', line:'Jackets, hoodies, tees and caps. Wearing it comes later.', cam:[11.4, FL + 1.9, -17], at:[19, FL + 1.2, -32], box:[CX - .2, FL, TZ, CX + .2, CEIL, -12]},
    {id:'crewhq', name:'369 Crew HQ', line:'The couch, the pool table and the crew board. Orchid\'s cat naps here.', cam:[11.4, FL + 2.3, 8.6], at:[19, FL + .7, -6], box:[CX - .2, FL, -12, CX + .2, CEIL, 12]},
    {id:'pool', name:'Pool table', line:'Rack them up. Games come later.', cam:[13.4, FL + 2.1, 6.2], at:[pt.x, FL + .7, pt.z], box:[pt.x - 1.4, FL, pt.z - .8, pt.x + 1.4, FL + 1.1, pt.z + .8]},
    {id:'arcade', name:'Arcade and gachapon', line:'One coin, one capsule. Prizes come later.', cam:[19.6, FL + 1.6, 8.4], at:[23.2, FL + 1.1, 8.4], box:[22.6, FL, 6, 24, FL + 2, 11]},
    {id:'racing', name:'Racing HQ', line:'Events, the league and the world ladder. Racing comes later.', cam:[11.2, FL + 2.1, 17], at:[23, FL + 2.4, 28], box:[CX - .2, FL, 12, CX + .2, CEIL, ZF]},
    {id:'deck', name:'Bay deck', line:'Out the door at the top of the stairs. The whole bay and the bridge from up here.', cam:[-25.2, FL + 2.1, -15.4], at:[-140, 6, -14], box:[-W - .3, FL, deckDoor[0] - 1.3, -W + .3, FL + 3, deckDoor[0] + 1.3]},
    {id:'meet', name:'Bayside Meet · Pier 30', line:'The side door opens onto the water. Crews roll in here at night.', cam:[-21, 2.3, -2], at:[-66, 3, 8], box:[-W - .4, 0, SD.z - SD.w/2, -W + .4, SD.h, SD.z + SD.w/2]},
    {id:'bridge', name:'The Bay Bridge', line:'The bridge from the edge of the pier.', cam:[-60, 1.8, 14], at:[-250, 16, 18], box:[S.x0, -.1, -40, -W - 1, .6, S.z1 - 4]},
    {id:'lot', name:'Queue lot', line:'Cars waiting on work line up out front.', cam:[16, 4.6, ZF + 40], at:[FD.x, 7, ZF - 4], box:[-W, -.1, ZF + 4, S.x1, .6, S.z1 - 6]},
    {id:'restaurant', name:'Bayside Kitchen', line:'Up on the deck over the lot, through the Racing HQ door. Crab boil, tacos and the city skyline.', cam:[-4.6, FL + 2.3, ZF + 7.6], at:[16, FL + 1.2, ZF + 3.6], box:[-8, 0, ZF + .4, 30, FL + 4.5, ZF + 9.4]},
    {id:'outdoor', name:'Outdoor showroom', line:'Bayside Motors out in the open, beside the showroom. Buying comes later.', cam:[27, 3.2, 30.5], at:[38, 1, 24], box:[32.6, 0, 15.6, 39.4, 1.2, 47.4]},
    {id:'dock', name:'Import and export dock', line:'The car carrier brings the imports in here for Bayside Motors.', cam:[28, 14, 22], at:[50, 2, -36], box:[26, 0, -52, S.x1 + 17, 20, 8]},
    {id:'wash', name:'369 Wash · Detail', line:'Under the restaurant: foam, clay and wax while you eat upstairs. Then roll it to the photo stage.', cam:[10.2, 2.4, ZF + 13.6], at:[18.4, 1, ZF + 4.6], box:[12.4, 0, ZF + .8, 24.4, 3.4, ZF + 9]},
    {id:'pier', name:'Pier entrance', line:'The way in off the street. Driving in comes later.', cam:[-20, 3.2, 74], at:[-32, 5, S.z1 - 2], box:[-45, 0, S.z1 - 3, -19, 10, S.z1 - 1]},
    {id:'kartgate', name:'Kart arena gate', line:'The way to the kart arena. The arena gets built later.', cam:[-46, 2.6, -32], at:[-44, 5, S.z0 + 1], box:[-60, 0, S.z0, -38, 9, S.z0 + 2]},
    {id:'skyway', name:'Kart skyway', line:'Off the bay deck, an elevated lane to the arena\'s top floor. Opens when the arena is built.', cam:[-31, FL + 2, -36.5], at:[-31, FL + 2.4, S.z0 - 2], box:[-34.8, FL - .4, S.z0 - 2, -28, FL + 1, -40]},
    {id:'door', name:'Shop door', line:'The whole shop, end to end. Driving in comes later.', cam:[FD.x + 3, 5, ZF - 1.6], at:[0, 4.6, -20], box:[FD.x - FD.w/2, 0, ZF - .4, FD.x + FD.w/2, FD.h, ZF + .2]}
  ];
  const slots = {wheels:wheelSpots.map((w, i) => ({...w, i, size:.62})), brakes:brakeSpots.map((p, i) => ({p, i, face:[0, 0, 1], size:.55})),
    seats:seatSpots.map((p, i) => ({p, i, face:[0, 0, 1], size:1.15})), steering:[...steerSpots.map(p => ({p, face:[-1, 0, 0], size:.46})), ...nardiSpots].map((sl, i) => ({...sl, i})), engines:engSpots.map((p, i) => ({p, i, face:[-1, 0, .3], size:1.05}))};
  // camera: inside the building it stays in the walls (out only through the two doors); outside it stays on the site
  const clamp = p0 => { const p = {x:ix(p0.x), y:iy(p0.y), z:iz(p0.z)}; clampOld(p); p0.x = fx(p.x); p0.y = fy(p.y); p0.z = fz(p.z); };
  const clampOld = p => { const inB = p.x > -W - .3 && p.x < W + .3 && p.z > -D - .3 && p.z < ZF + .3;
    if (!inB){ p.x = Math.max(S.x0 + .6, Math.min(S.x1 - .6, p.x)); p.y = Math.max(.6, Math.min(30, p.y)); p.z = Math.max(S.z0 + .6, Math.min(S.z1 - .6, p.z)); return; }
    if (p.z > ZF - .6 && Math.abs(p.x - FD.x) < FD.w/2 - .4 && p.y < FD.h - .3) return;
    if (p.x < -W + .6 && Math.abs(p.z - SD.z) < SD.w/2 - .4 && p.y < SD.h - .3) return;
    p.x = Math.max(-W + .6, Math.min(W - .6, p.x)); p.y = Math.max(.5, Math.min(archY(0) - 1.5, p.y)); p.z = Math.max(-D + .6, Math.min(ZF - .6, p.z)); };
  // ---- shop pets: Orchid's cat naps on the Crew HQ couch; Tetsu's dog roams the lot and comes in to wait at the stairs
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
  cat.g.position.set(20, Y + .54, -10.7); dog.g.position.set(6, 0, ZF + 8); scene.add(cat.g, dog.g);
  const pets = {cat:{...cat, name:"Orchid's cat", line:'A white Maine Coon with one blue eye and one gold. Runs the shop from the Crew HQ couch.', stops:[[20, Y + .54, -10.7, 14], [17, Y, -5, 4], [13.6, Y, 0, 5], [19.8, Y, -1, 3], [21.2, Y + .54, -10.7, 10], [14.2, Y, -8, 4]], speed:.55},
    dog:{...dog, name:"Tetsu's dog", line:'A white Doberman with icy blue eyes. Guards the lot, best friends with the cat.', stops:[[6, 0, ZF + 8, 6], [20, 0, ZF + 20, 5], [-10, 0, ZF + 30, 6], [-18, 0, ZF + 8, 4], [2, 0, ZF + 34, 5]], speed:1.1, door:[FD.x, 0, ZF - 1], visitAt:[-21, 0, -15.4]}};
  for (const [k, list] of Object.entries(showSlots)) for (const sl of list) slots[k].push({...sl, i:slots[k].length, face:[0, 0, 1]});
  // ---- move everything not yet moved onto the tighter grid: signs, glass, pools of light, slots, lights, pets
  scene.updateMatrixWorld(true);
  for (const o of [...scene.children]){ if (o.userData.mapped) continue; o.userData.mapped = true;
    if ((o.isMesh || o.isLine) && !o.children.length && o.geometry){ const bb = new T.Box3().setFromObject(o); if (bb.max.x - bb.min.x > 300 || bb.max.z - bb.min.z > 300) continue;
      const g = o.geometry.clone(); g.applyMatrix4(o.matrixWorld); mapGeo(g); o.geometry = g; o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); o.scale.set(1, 1, 1); }
    else { const q = mp(o.position.toArray()); o.position.set(...q); } }
  scene.updateMatrixWorld(true);
  // ---- walking: boxes in a grid, the ramps as slopes, glass as thin walls ---------------------------------
  scene.updateMatrixWorld(true); scene.traverse(o => { if (o.isMesh && o.material === glassM){ const b = new T.Box3().setFromObject(o); b.expandByScalar(.05); cols.push(b); } });
  for (const b of [[RP.x0 - .06, 0, RP.zTop, RP.x0 + .08, FL + 1.1, RP.zLow], [RP.x1 - .08, 0, RP.zTop, RP.x1 + .06, FL + 1.1, RP.zLow], [-44, 0, ZF + 6.1, -8, FL + 1.1, ZF + 6.26]]) cols.push(new T.Box3(new T.Vector3(fx(b[0]), b[1], fz(b[2])), new T.Vector3(fx(b[3]), b[4], fz(b[5]))));
  const ramps = [{x0:RP.x0, x1:RP.x1, z0:RP.zTop, z1:RP.zLow, y:(x, z) => FL*(RP.zLow - z)/(RP.zLow - RP.zTop)}, {x0:-44, x1:-8, z0:ZF + .6, z1:ZF + 6.2, y:(x, z) => FL*(x + 44)/36}];
  const CELL = 2, grid = new Map(), gkey = (i, j) => i*4096 + j;
  const addCol = b => { if (b.isEmpty() || b.max.x - b.min.x > 400) return; for (let i = Math.floor(b.min.x/CELL); i <= Math.floor(b.max.x/CELL); i++) for (let j = Math.floor(b.min.z/CELL); j <= Math.floor(b.max.z/CELL); j++){ const k = gkey(i, j); if (!grid.has(k)) grid.set(k, []); grid.get(k).push(b); } };
  cols.forEach(addCol);
  const gnear = (x, z) => grid.get(gkey(Math.floor(x/CELL), Math.floor(z/CELL))) || [];
  const STEP = .45, HEAD = 1.75;
  const walk = { _cols:cols, toNew:(x, z) => [fx(x), fz(z)], start:[fx(FD.x), 0, fz(ZF - 3), Math.PI], bounds:[fx(S.x0 + .6), fx(S.x1 - .6), fz(S.z0 + .6), fz(S.z1 - .6)], addBox:addCol,
    floorAt(x, z, feet){ let best = 0; for (const b of gnear(x, z)) if (x >= b.min.x && x <= b.max.x && z >= b.min.z && z <= b.max.z && b.max.y <= feet + STEP && b.max.y > best) best = b.max.y;
      const ox = ix(x), oz = iz(z); for (const r of ramps) if (ox >= r.x0 && ox <= r.x1 && oz >= r.z0 && oz <= r.z1){ const y = r.y(ox, oz); if (y <= feet + STEP && y > best) best = y; } return best; },
    blocked(x, z, feet, rad = .28){ const seen = new Set(); for (const dx of [-rad, rad]) for (const dz of [-rad, rad]) for (const b of gnear(x + dx, z + dz)){ if (seen.has(b)) continue; seen.add(b);
        if (b.min.y < feet + HEAD && b.max.y > feet + STEP && x + rad > b.min.x && x - rad < b.max.x && z + rad > b.min.z && z - rad < b.max.z) return true; }
      const ox = ix(x), oz = iz(z); for (const r of ramps) if (ox > r.x0 && ox < r.x1 && oz > r.z0 && oz < r.z1){ const y = r.y(ox, oz); if (y > feet + STEP && y - .4 < feet + HEAD) return true; } return false; } };
  const carAt = {lift:carSlots, lot:lotSlots, meet:meetSlots, port:portSlots, dealer:dealerSlots, floor:floorSlots, booth:[boothSlot], stage:[stageSlot], out:outSlots, dock:dockSlots, wash:washSlots};
  for (const sp of spots){ for (const k of ['cam', 'at', 'camP', 'atP']) if (sp[k]) sp[k] = mp(sp[k]); if (sp.box){ const a = mp(sp.box.slice(0, 3)), b = mp(sp.box.slice(3)); sp.box = [...a, ...b]; } }
  for (const k of Object.keys(slots)) slots[k] = slots[k].map(sl => ({...sl, p:mp(sl.p)}));
  for (const k of ['cat', 'dog']){ const pt = pets[k]; pt.stops = pt.stops.map(s4 => [...mp(s4), s4[3]]); if (pt.door) pt.door = mp(pt.door); if (pt.visitAt) pt.visitAt = mp(pt.visitAt); }
  return {scene, spots, slots, carSlot, carSlots, lotSlots, baySlots:portSlots, carAt, pets, lift, toon, grad, NICE, ink, clamp, walk};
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
  {f:'car_sil80', name:'Tetsu\'s Sil80', len:4.52, color:0xf2f0f5, at:['hero', 0]},
  {f:'car_s13_rocket_bunny', name:'Rocket Bunny S13', len:4.55, color:0x7a3cff, at:['lift', 0]},
  {f:'car_r34_gtr', name:'Skyline R34 GT-R', len:4.6, color:0x2d5cff, at:['lift', 1]},
  {f:'car_rx7_fc3s', name:'RX-7 FC3S', len:4.33, color:0xf4f2ec, at:['lift', 2]},
  {f:'car_e36_m3', name:'E36 M3', len:4.43, color:0x264a8a, at:['lift', 3]},
  {f:'car_e30_pandem', name:'Pandem E30', len:4.36, color:0x8a8a94, at:['booth', 0]},
  {f:'car_993_rs', name:'911 Carrera RS 993', len:4.25, color:0x9aa8c0, at:['dealer', 0]},
  {f:'car_r33_lm', name:'Skyline R33 LM', len:4.68, color:0x2a8a7a, at:['dealer', 1]},
  {f:'car_rx7_fd_duckwing', name:'RX-7 FD', len:4.3, color:0xe8b020, at:['dealer', 2]},
  {f:'car_r34_gtr', name:'Skyline R34 GT-R', len:4.6, color:0xf2f0f5, at:['stage', 0]},
  {f:'car_mr2_w20', name:'MR2 SW20', len:4.17, color:0xe8b020, at:['dealer', 3]},
  {f:'car_rx7_fd_duckwing', name:'RX-7 FD', len:4.3, color:0xf2f0f5, at:['out', 0]},
  {f:'car_e36_m3', name:'E36 M3', len:4.43, color:0xf2f0f5, at:['wash', 0]},
  {f:'car_r32_gtr', name:'Skyline R32 GT-R', len:4.55, color:0x2d5cff, at:['out', 1]},
  {f:'car_993_rs', name:'911 Carrera RS 993', len:4.25, color:0xc41f2e, at:['out', 2]},
  {f:'car_e30_pandem', name:'Pandem E30', len:4.36, color:0x16161c, at:['out', 3]},
  {f:'car_r34_gtr', name:'Skyline R34 GT-R', len:4.6, color:0x9aa8c0, at:['dock', 0]},
  {f:'car_civic_ek9', name:'Civic Type R EK9', len:4.18, color:0xf2f2f0, at:['dock', 1]},
  {f:'car_s13_rocket_bunny', name:'Rocket Bunny S13', len:4.55, color:0xe8b020, at:['dock', 3]},
  {f:'car_rx7_fc3s', name:'RX-7 FC3S', len:4.33, color:0x16161c, at:['dock', 4]},
  {f:'car_e46_pandem', name:'Pandem E46 M3', len:4.55, color:0xc41f2e, at:['floor', 0]},
  {f:'car_civic_ek9', name:'Civic Type R EK9', len:4.18, color:0xf2f2f0, at:['floor', 1]},
  {f:'car_r32_gtr', name:'Skyline R32 GT-R', len:4.55, color:0x4a4a58, at:['port', 0]},
  {f:'car_mr2_w20', name:'MR2 SW20', len:4.17, color:0xd11f2e, at:['port', 1]},
  {f:'car_s13_rocket_bunny', name:'Rocket Bunny S13', len:4.55, color:0x16161c, at:['port', 3]},
  {f:'car_rx7_fc3s', name:'RX-7 FC3S', len:4.33, color:0xc41f2e, at:['port', 5]},
  {f:'car_e36_m3', name:'E36 M3', len:4.43, color:0x16161c, at:['port', 7]},
  {f:'car_civic_ek9', name:'Civic Type R EK9', len:4.18, color:0xe8b020, at:['port', 10]},
  {f:'car_e30_pandem', name:'Pandem E30', len:4.36, color:0xc41f2e, at:['port', 12]},
  {f:'car_993_rs', name:'911 Carrera RS 993', len:4.25, color:0xf2f0f5, at:['port', 15]},
  {f:'car_rx7_fd_duckwing', name:'RX-7 FD', len:4.3, color:0x16161c, at:['port', 19]},
  {f:'car_r33_lm', name:'Skyline R33 LM', len:4.68, color:0x7a3cff, at:['port', 22]},
  {f:'car_e46_pandem', name:'Pandem E46 M3', len:4.55, color:0xf2f0f5, at:['port', 30]},
  {f:'car_r32_gtr', name:'Skyline R32 GT-R', len:4.55, color:0xf2f0f5, at:['lot', 1]},
  {f:'car_mr2_w20', name:'MR2 SW20', len:4.17, color:0x16161c, at:['lot', 3]},
  {f:'car_e36_m3', name:'E36 M3', len:4.43, color:0xc41f2e, at:['lot', 6]},
  {f:'car_993_rs', name:'911 Carrera RS 993', len:4.25, color:0x16161c, at:['lot', 8]},
  {f:'car_civic_ek9', name:'Civic Type R EK9', len:4.18, color:0x2d5cff, at:['lot', 11]},
  {f:'car_s13_rocket_bunny', name:'Rocket Bunny S13', len:4.55, color:0xf2f0f5, at:['lot', 14]},
  {f:'car_rx7_fc3s', name:'RX-7 FC3S', len:4.33, color:0x9aa8c0, at:['lot', 17]},
  {f:'car_r34_gtr', name:'Skyline R34 GT-R', len:4.6, color:0x7a3cff, at:['meet', 1]},
  {f:'car_rx7_fd_duckwing', name:'RX-7 FD', len:4.3, color:0xc41f2e, at:['meet', 2]},
  {f:'car_e46_pandem', name:'Pandem E46 M3', len:4.55, color:0x16161c, at:['meet', 4]},
  {f:'car_r33_lm', name:'Skyline R33 LM', len:4.68, color:0xf2f0f5, at:['meet', 5]},
  {f:'car_mr2_w20', name:'MR2 SW20', len:4.17, color:0xf2f0f5, at:['meet', 7]},
  {f:'car_civic_ek9', name:'Civic Type R EK9', len:4.18, color:0xc41f2e, at:['meet', 8]}
];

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
