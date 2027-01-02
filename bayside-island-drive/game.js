// Midnight Extreme: driving, battles, garage, HUD.
(() => {
const $ = id => document.getElementById(id), T = Track, KEY = 'bayline1';
const fresh = () => ({series:Championship.restore(),style:Wardrobe.restore(),best:{},cp:2500, team:'My Crew', crew:[], car:'sable', owned:{sable:{lv:{},st:{},paint:'#eceaf0'}}, beat:{}, wins:0, losses:0, km:0, tries:{}, opts:{auto:false,mt:false,cam:0,snd:true,mirror:true,help:false}});
let G = fresh();
const hexOk = c => /^#[0-9a-f]{6}$/i.test(c);
const merge = o => { // take only what a save should hold, so a bad code cannot break the game
  if (!o || typeof o !== 'object' || !o.owned || typeof o.car !== 'string' || !Object.hasOwn(CAR,o.car) || !Object.hasOwn(o.owned,o.car) || !o.owned[o.car]) return false; const f = fresh(), num = (v, d) => Number.isFinite(v) ? Math.max(0, v) : d, owned = {};
  const nums = (a, lo, hi) => Object.fromEntries(Object.entries(a||{}).filter(([k,v]) => /^\w+$/.test(k) && Number.isFinite(v)).map(([k,v]) => [k, clamp(Math.round(v), lo, hi)]));
  for (const id in o.owned) if (Object.hasOwn(CAR,id)){ const w = o.owned[id]||{}, v = w.vis||{}; owned[id] = {lv:nums(w.lv,0,4), st:nums(w.st,-5,5), paint:hexOk(w.paint) ? w.paint : CAR[id].paint, vis:{...nums(v,0,40), ...(hexOk(v.rimc) ? {rimc:v.rimc} : {}), ...(hexOk(v.acc) ? {acc:v.acc} : {}), ...Object.fromEntries(RIMS4.map(q => q[0]).filter(k => hexOk(v[k])).map(k => [k, v[k]]))}}; Garage.normalize(owned[id].vis); }
  owned.sable = owned.sable || {lv:{}, st:{}, paint:CAR.sable.paint, vis:{}};
  const beat = {}; for (const r of RIVALS) if (o.beat && o.beat[r.id]) beat[r.id] = 1; const opts = {...f.opts}; for (const k in o.opts||{}) if (typeof o.opts[k] !== 'object') opts[k] = k === 'cam' ? (o.opts.cam ? 1 : 0) : !!o.opts[k];
  const best = {};
  for (const id of Object.keys(T.names)) if (num(o.best?.[id],0)>0) best[id]=o.best[id];
  G = {...f, series:Championship.restore(o.series), style:Wardrobe.restore(o.style), best, cp:num(o.cp, f.cp), team:String(o.team||f.team).slice(0,18), crew:(Array.isArray(o.crew) ? o.crew : []).filter(id => beat[id] && WHO[id] && WHO[id].perk).slice(0,3), car:o.car, owned, beat, wins:num(o.wins,0), losses:num(o.losses,0), km:num(o.km,0), tries:nums(o.tries,0,5), opts, ...(o.seen ? {seen:1} : {})}; return true; };
const esc = t => String(t).replace(/[&<>"']/g, c => '&#'+c.charCodeAt(0)+';');
const perk = k => G.crew.filter(id => WHO[id] && WHO[id].perk === k).length;
const mobile = matchMedia('(pointer: coarse)').matches;
const metrics = {fps:0, frames:0, over33ms:0, worstMs:0, saveErrors:0, recovered:false, stopped:false};
function warn(message){
  $('warning').textContent = message;
  $('warning').hidden = !message;
}
let lastSaved;
function save(){
  try {
    const data = JSON.stringify(G);
    if (lastSaved === data) return;
    if (localStorage.getItem(KEY) !== data) localStorage.setItem(KEY, data);
    if (localStorage.getItem(KEY+'.backup') !== data) localStorage.setItem(KEY+'.backup', data);
    lastSaved = data;
    if (!metrics.stopped) warn('');
  } catch {
    metrics.saveErrors++;
    if (!metrics.stopped) warn('Save or backup failed. Check Safari storage.');
  }
}
function restore(snapshot){
  if (merge(snapshot)) return;
  for (const key of [KEY, KEY+'.backup']){
    try {
      if (merge(JSON.parse(localStorage.getItem(key)))){
        metrics.recovered = key !== KEY;
        return;
      }
    } catch { metrics.saveErrors++; }
  }
}
const cash = n => n.toLocaleString('en-US') + ' CP';
const own = () => G.owned[G.car];
// each rim can have its own color: save key, name, axle, side (1 is the car's left)
const RIMS4 = [['rcFL','Front left','front',1],['rcFR','Front right','front',-1],['rcRL','Rear left','rear',1],['rcRR','Rear right','rear',-1]]; let rimPick = 'rimc';
// paint mixer: three sliders instead of the phone's own colour window
const hsvOf = c => { const [r,g,b] = [1,3,5].map(i => parseInt(c.slice(i,i+2),16)/255), M = Math.max(r,g,b), m = Math.min(r,g,b), k = M - m, h = !k ? 0 : M === r ? ((g-b)/k + 6)%6 : M === g ? (b-r)/k + 2 : (r-g)/k + 4; return [Math.round(h*60), Math.round(M ? k/M*100 : 0), Math.round(M*100)]; };
const hexOf = (h,s,v) => '#' + [5,3,1].map(n => { const k = (n + h/60)%6; return Math.round(255*v/100*(1 - s/100*Math.max(0, Math.min(k, 4-k, 1)))).toString(16).padStart(2,'0'); }).join('');
const MIX = [['Color',360],['Strength',100],['Brightness',100]]; let mixed = null;
const mixBar = (i, q) => i === 0 ? 'linear-gradient(90deg,#f00,#ff0,#0f0,#0ff,#00f,#f0f,#f00)' : `linear-gradient(90deg,${i === 1 ? hexOf(q[0],0,q[2]) : '#000'},${i === 1 ? hexOf(q[0],100,q[2]) : hexOf(q[0],q[1],100)})`;
const mySpec = () => spec(G.car, own().lv, own().st, own().vis);
const REDLINE = 8000, LANES = [-5.25,-1.75,1.75,5.25];
const powerAt = (f, low) => f <= .9 ? low + (1-low)*Math.pow(Math.sin(f/.9*Math.PI/2), 1.3) : 1 - (f-.9)*1.6;

let mode = 'title', paused = false, time = 0, battle = null, others = [], spec0 = null, target = null;
let shake = 0, flashT = 0, talk = {t:0}, hunterT = 35, spawnT = 0, cool = 0;
const p = {s:120, x:1.75, h:0, v:30, st:0, gear:3, rpm:4000, sh:0, sp:100, slip:0, hitT:0, brk:0, thr:0, yaw:0, roll:0, pitch:0, rollRate:0, pitchRate:0, tt:.4, vy:0, r:0, acc:0, lat:0, h0:0};
const inp = {steer:0, gas:0, brake:0, hand:0};
// ---------- sky, weather and tires ----------
const wx = {tod:1, now:'clear', left:90, grip:1, heat:1, air:.3, wet:0, cloud:.35};
function setWeather(k, now){ wx.now = k; wx.left = 80 + Math.random()*70; if (now){ const w = WEATHER[k]; Object.assign(wx, {grip:w.grip, heat:w.heat, air:w.air, wet:w.wet, cloud:w.cloud}); } }
function weather(dt){
  wx.tod = (wx.tod + dt/210) % 2; wx.left -= dt; const w = WEATHER[wx.now], a = Math.min(1, dt*.12);
  for (const k of ['grip','heat','air','wet','cloud']) wx[k] += (w[k]-wx[k])*a;
  if (wx.left < 0 && !battle){ const next = {clear:['cloud','hot','cloud'], hot:['clear','cloud'], cloud:['rain','rain','clear'], rain:['cloud','clear']}[wx.now]; setWeather(next[Math.floor(Math.random()*next.length)]); if (mode === 'drive') say({clear:'Skies are clearing.', hot:'Heat coming off the road. Watch your tires.', cloud:'Clouds rolling in.', rain:'Rain. Brake early, the road is slick.'}[wx.now], 4); }
}
const roadGrip = s => T.inZ(T.mod(s),'tunnel') ? mix(wx.grip, 1, .7) : wx.grip;

// ---------- cars on the road ----------
function addRival(r, s, v, hunt){
  const lv = {}; PARTS.forEach(q => lv[q.id] = clamp(r.tier, 0, 4));
  const c0 = CAR[r.car], hp0 = c0.hp; c0.hp = hp0*(r.tune||1); const sp = spec(r.car, lv, {}, {}, .5), m = MOODS[r.mood]; c0.hp = hp0;
  const e = {kind:'rival', r, car:r.car, tint:hex(r.color), s:T.mod(s), x:LANES[1+Math.floor(Math.random()*2)], tx:0, v, spec:sp, pow:(1 - .035*Math.min(5, G.tries[r.id]||0))*(r.leader||r.boss ? .87 : 1)*m.pow*mix(.74,.77,(r.skill-.8)/.2), turn:(r.leader||r.boss ? .9 : 1)*m.turn*mix(.74,.76,(r.skill-.8)/.2), sp:100, hunt, think:0, hitT:0, brk:0, cruise:29+Math.random()*4, W:BODY[r.car].g[1], L:BODY[r.car].g[0]};
  e.tx = e.x; others.push(e); return e;
}
const TRUCK = {W:2.4, L:8.7}, NPCS = Object.keys(NPC);
function addTraffic(s){
  const k = Math.random(), truck = k < .13, cop = !truck && k > .965 && !others.some(e => e.cop), id = cop ? PATROL[Math.floor(Math.random()*2)] : NPCS[Math.floor(Math.random()*NPCS.length)], kei = id === 'tobi' || id === 'kumo';
  const lane = truck ? 3 - Math.floor(Math.random()*2) : Math.floor(Math.random()*4), g = BODY[id].g, v = truck || kei ? 20 + Math.random()*2 : 22 + Math.random()*5;
  others.push({kind:'traffic', truck, cop, car:id, tint:cop ? [.02,.021,.028] : hex(NPC[id][Math.floor(Math.random()*NPC[id].length)]), s:T.mod(s), x:LANES[lane], tx:LANES[lane], v, cruise:v, hitT:0, think:Math.random()*4, brk:0, W:truck ? 2.4 : g[1], L:truck ? 8.7 : g[0]});
}
// Slides on the freeway pay a little: angle times speed while you hold it, banked when you straighten up, lost if you hit something
const slide = {pts:0, t:0, idle:0};
function slideTick(dt){ if (mode !== 'drive') return; const A = Math.abs(p.yaw)*57.3; if (p.hitT > .2 && slide.pts){ slide.pts = slide.t = 0; say('Drift lost'); return; }
  if (A > 11 && p.v > 11){ slide.t += dt; slide.idle = 0; slide.pts += A*p.v*dt*.22*(1 + Math.min(3, slide.t*.6)); if (slide.pts > 30 && !battle) say(`Drift ${Math.round(A)}°  +${Math.round(slide.pts)} CP`, .3); }
  else if (slide.pts && (slide.idle += dt) > .7){ const n = Math.round(slide.pts/10)*10; if (n >= 50){ G.cp += n; say(`Drift banked. +${cash(n)}`, 1.6); } slide.pts = slide.t = 0; } }
// Every rival who is out has a place on the loop all the time. Far away it is only a dot on the map; close to you the real car takes over.
const roam = {at:{}, id:''};
function roamers(dt){
  if (roam.id !== T.id + T.L){ roam.id = T.id + T.L; roam.at = {}; }
  const out = RIVALS.filter(r => available(G, r)), live = new Map(others.filter(e => e.r).map(e => [e.r.id, e]));
  out.forEach((r, i) => { const e = live.get(r.id); if (e){ roam.at[r.id] = e.s; return; }
    const s = roam.at[r.id] = T.mod((roam.at[r.id] ?? p.s + 420 + T.L*i/out.length) + 21*dt), d = T.diff(s, p.s);
    if (d > -130 && d < 700 && (d > 60 || d < -60) && !others.some(o => Math.abs(T.diff(o.s, s)) < 12)) addRival(r, s, 23).cruise = 22 + Math.random()*3; });
}
function populate(dt){
  slideTick(dt);
  if (mode === 'story') return;
  others = others.filter(e => { if (battle && e === battle.e) return true; const d = T.diff(e.s, p.s); return d > (e.hunt ? -400 : e.chase ? -520 : -170) && d < 760 && !e.gone; });
  let n = 0, rv = 0; for (const e of others) e.kind === 'rival' ? rv++ : n++;
  const want = T.route?.hub ? 0 : battle ? 10 : 13;
  while (n < want){ const d = mode === 'warm' ? 60+Math.random()*640 : 420+Math.random()*320; const s = p.s + d; if (others.some(e => Math.abs(T.diff(e.s, s)) < 14)) { n++; continue; } addTraffic(s); n++; }
  if (lap || battle || mode !== 'drive' || T.route?.hub) return;
  if (DEMO.on){ roamers(dt); return; }
  spawnT -= dt; hunterT -= dt;
  const out = id => others.some(e => e.r && e.r.id === id), pool = RIVALS.filter(r => available(G, r) && !out(r.id));
  if (hunterT < 0){ hunterT = 45 + Math.random()*40; const big = pool.filter(r => (r.leader || r.wander) && !G.beat[r.id]); if (big.length){ const r = big[Math.floor(Math.random()*big.length)]; addRival(r, p.s - 160, p.v + 9, true); say(r.boss ? 'Something fast is coming up behind you.' : 'Bright lights in your mirror.', 3); } }
  if (rv < 3 && spawnT < 0){ spawnT = 3; const nb = pool.filter(r => !G.beat[r.id] && !r.wander), use = nb.length && Math.random() < .85 ? nb : pool.filter(r => !r.wander); if (use.length) addRival(use[Math.floor(Math.random()*use.length)], p.s + 240 + Math.random()*300, 31); }
}

// Reject merges across a closing vehicle, including one already targeting this lane.
function laneClear(e, lane){
  if (Math.abs(e.x-lane) > 3.6) return false;
  for (let i=0; i<=others.length; i++){
    const o = i===others.length ? p : others[i];
    if (o===e || (Math.abs(o.x-lane)>2.3 && Math.abs((o.tx??o.x)-lane)>2.3)) continue;
    if (!BaysideDynamics.clearance(T.diff(o.s,e.s), o.v-e.v,
        (e.L+(o.L||4.4))/2, e.kind==='traffic' ? 2.4 : 1.25)) return false;
  }
  return true;
}
// Bayside Highway Patrol. Speed past a patrol car and it lights you up and gives chase.
// Pull 450 m clear to lose it (small CP reward); get boxed in at low speed for two seconds and you pay a fine.
const POLICE = {limit:36, notice:130, lose:450, fine:300, reward:150};
function pursuit(e, rel, dt){
  if (mode !== 'drive' || lap || battle || T.route?.hub) { if (e.chase){ e.chase = false; e.lit = false; } return; }
  if (!e.chase){
    if (p.v > POLICE.limit && Math.abs(rel) < POLICE.notice && !e.gone){ e.chase = true; e.lit = true; e.bust = 0; say('Bayside Highway Patrol · Lights on you', 2.2); }
    return;
  }
  if (rel < -POLICE.lose){ e.chase = false; e.lit = false; e.gone = true; G.cp += POLICE.reward; say('Lost the patrol · +'+POLICE.reward+' CP', 2.4); save(); return; }
  const close = rel > -9 && rel < 9 && Math.abs(e.x - p.x) < 3.6;
  e.bust = close && p.v < 8 ? (e.bust||0) + dt : 0;
  if (e.bust > 2){ const fine = Math.min(POLICE.fine, Math.max(0, G.cp)); G.cp -= fine; e.chase = false; e.lit = false; e.gone = true; say('Pulled over · −'+fine+' CP fine', 2.6); save(); }
}
function aiStep(e, dt){
  const fast = battle && battle.e === e, rel = T.diff(e.s, p.s);
  e.hitT -= dt; e.think -= dt;
  let vt = e.cruise;
  if (e.cop) pursuit(e, rel, dt);
  if (e.chase){ vt = clamp(p.v + clamp((-7-rel)*.5, -4, 22), 18, 78); if (e.think > .4) e.think = .4; }
  if (e.hunt && !fast) vt = clamp(p.v + clamp((-14-rel)*.35, -6, 16), 20, 95);
  const ease = fast && rel > 14 ? 1 - Math.min(e.r.boss ? .1 : e.r.leader ? .16 : .22, (rel-14)*.006) : 1; // a rival with a big lead lifts a little
  if (fast){ vt = e.spec.top*.96*ease; }
  const ay = fast ? (e.spec.mu*9.8 + e.spec.df*9.8*e.v*e.v)*roadGrip(e.s)*.86*e.turn*ease*ease : 9*wx.grip;
  for (const d of [0, e.v*.5, e.v*1.1, e.v*1.8]){ const k = Math.abs(T.curv(e.s+d)); vt = Math.min(vt, Math.sqrt(ay/(k+1e-5)) + d*.12); }
  let block = 1e9, bv = 0;
  if (e.think < 0){
    e.think = fast ? .16 : e.kind === 'traffic' ? 1.5 + Math.random()*4 : .5;
    if (e.chase){ e.tx = LANES.reduce((a,b) => Math.abs(b-p.x) < Math.abs(a-p.x) ? b : a); }
    else if (e.kind === 'traffic'){ if (Math.random() < .12 && !battle && Math.abs(rel) > 60) { const j = LANES.indexOf(e.tx), g = LANES[clamp(j + (Math.random()<.5?1:-1), 0, 3)]; if (laneClear(e,g)) e.tx = g; } }
    else { let best = 1e9; for (const L of LANES){
        if (L !== e.tx && !laneClear(e,L)) continue;
        let c = Math.abs(L - e.x)*.7 + (L===e.tx ? 0 : 2);
        for (const o of [...others, p]){ if (o === e) continue; const d = T.diff(o.s, e.s), reach = clamp((e.v - o.v)*3.2, 26, 170); if (d > -5 && d < reach && Math.abs(o.x - L) < 2.4) c += (1 - d/reach)*40 + 6; if (d > -9 && d < 6 && Math.abs(o.x - L) < 2.3 && Math.abs(L - e.x) > 1) c += 30; }
        if (fast && rel > 4 && rel < 45){ const b = e.r.mood === 'blocker' ? 5 : e.r.leader ? 1.6 : 0; c += b*Math.abs(L - p.x)*.8; }
        c += T.curv(e.s + e.v)*L*(fast ? -180 : 0);
        if (c < best){ best = c; e.tx = L; } } }
  }
  for (const o of [...others, p]){ if (o === e) continue; const d = T.diff(o.s, e.s) - (e.L + (o.L||4.4))/2; if (d > -2 && d < block && Math.abs(o.x - e.x) < (o.W||1.75)/2 + e.W/2 + .15){ block = d; bv = o.v; } }
  if (block < 180){
    const reserve = (fast ? 1.5 : 3) + e.v*(fast ? .25 : .85);
    const closing = Math.max(0,e.v-bv);
    const space = block - reserve - closing*.25;
    const brake = (fast ? 8 : 4.5)*roadGrip(e.s);
    const safe = space > 0 ? bv + Math.sqrt(2*brake*space) : Math.max(0,bv+space*.7);
    vt = Math.min(vt,safe);
  }
  let a;
  if (e.kind === 'traffic') a = clamp((vt - e.v)*(e.chase ? 2.4 : 1.2), -7, e.chase ? 5.5 : 1.6);
  else { const S = e.spec, pull = Math.min(S.launch*S.mu*roadGrip(e.s)*9.8*.8, S.P*.9*e.pow*ease/(S.m*Math.max(e.v, 7))) - .6*S.cda*1.2*e.v*e.v/S.m - .12; a = vt > e.v ? Math.min(pull, (vt - e.v)*4) : clamp((vt - e.v)*3, -S.brk, 0); if (!fast && !e.hunt) a = clamp(a, -7, 2.5); }
  e.brk = a < -1.5 ? 1 : 0; e.v = Math.max(0, e.v + a*dt);
  const k = T.curv(e.s), vx = clamp((e.tx - e.x)*1.7, -1, 1)*Math.min(e.kind === 'traffic' ? 1.6 : 6, e.v*.11); e.vx = mix(e.vx||0, vx, Math.min(1, dt*5)); e.x = clamp(e.x + e.vx*dt, -6.6, 6.6);
  e.s = T.mod(e.s + e.v*dt/(1 - e.x*k));
}

function hurt(who, n){ if (battle) who.sp = Math.max(0, who.sp - n); }
function contact(a, b, isP){ // a hits b
  const d = T.diff(b.s, a.s), dx = b.x - a.x, L = ((a.L||4.4)+(b.L||4.4))/2, W = ((a.W||1.75)+(b.W||1.75))/2;
  if (Math.abs(d) > L || Math.abs(dx) > W) return;
  const ov = W - Math.abs(dx), ol = L - Math.abs(d), rel = a.v - b.v;
  if (ol < ov*2.2){ // nose to tail
    const f = d > 0 ? a : b, r = d > 0 ? b : a, dv = Math.max(0, f.v - r.v); f.s = T.mod(f.s - ol); const mr = r.truck ? .12 : .4; f.v = f.v - dv*(1 - mr*.6); r.v += dv*mr;
    if (dv > 1.5){ if (f.hitT <= 0){ hurt(f, 3 + dv*.75); f.hitT = .6; } if (r.hitT <= 0 && r.kind !== 'traffic'){ hurt(r, 1 + dv*.25); r.hitT = .6; } if (isP) thump(dv/18); }
  } else { const sgn = Math.sign(dx) || 1; if (b.truck){ a.x -= sgn*ov; } else { a.x -= sgn*ov*.5; b.x = clamp(b.x + sgn*ov*.5, -6.7, 6.7); }
    const hit = Math.abs(a === p ? p.v*Math.sin(p.h) : (a.vx||0)) + .5; if (a.hitT <= 0){ hurt(a, 1.5 + hit); a.hitT = .5; if (isP) thump(.15 + hit*.06); } if (b.kind === 'rival' && b.hitT <= 0){ hurt(b, 1.5 + hit*.8); b.hitT = .5; } if (a === p){ p.h *= -.2; p.v *= .985; } }
}

// boost builds with revs and throttle; past what the engine can hold it starts to knock
function turbo(S, f, dt){
  p.psi = BaysideDynamics.pressure(p.psi||0, S, f, p.thr, p.sh > 0, dt);
  const over = p.psi > S.safe + .2; p.knock = clamp((p.knock||0) + (over ? dt*(p.psi - S.safe)*.09 : -dt), 0, 1.6);
  if (p.knock > 1 && !p.warned){ p.warned = 1; say('Engine is knocking. Lift, or turn the boost down in Setup.', 3); } if (p.knock <= 0) p.warned = 0; return (.7 + .34*(S.psi ? p.psi/S.psi : 1))*(p.knock > 1 ? .8 : 1); }
const assisted = () => mode !== 'drive' || G.opts.help || (window.__bot && !window.__sim);
function playerStep(dt){
  const S = spec0, k = T.curv(p.s), v = p.v;
  p.hitT -= dt; { const unwind = p.st*(inp.steer - p.st) < 0; const q = S.resp*dt*(unwind ? 1.65 : 1)*(assisted() ? 1.4 : .95/(1 + p.v/55)); p.st += clamp(inp.steer - p.st, -q, q); };
  p.thr = inp.gas; p.brk = inp.brake;
  // gearbox
  p.sh = Math.max(0, p.sh-dt);
  if ((!G.opts.mt || mode !== 'drive') && !p.sh){
    const next = BaysideDynamics.gear(v,p.gear,S,p.thr,p.brk);
    if (next !== p.gear){
      p.sh = S.shift*(next < p.gear ? .55 : 1);
      p.gear = next;
    }
  }
  const f = clamp(v/S.gears[p.gear], .1, 1.03); p.rpm = mix(p.rpm, REDLINE*Math.max(.12, f), Math.min(1, dt*14));
  // forces
  const tg = mode === 'drive' ? tireGrip(p.tt)*roadGrip(p.s)*(wx.wet > .5 ? 1 + .08*perk('wet') : 1) : 1, mu = S.mu*tg*(assisted() ? 1 : .93), k0 = p.s; let draft = 1, scrub = 0;
  for (const o of others){ const d = T.diff(o.s, p.s); if (d > 4 && d < 28 && Math.abs(o.x - p.x) < 1.3) draft = .72 - .14*Math.min(1, perk('draft')); }
  p.draft = draft < 1 && v > 35;
  // Resolve nitrous before computing torque, including the final partial dose.
  p.nosOn = !!inp.nos && S.shot > 0 && p.nos > 0 && p.thr > 0 && p.sh <= 0 && f < 1.02;
  const dose = p.nosOn ? Math.min(1, p.nos*NOS[S.shot].t/dt) : 0;
  const boostPower = mode === 'drive' ? turbo(S,f,dt) : 1;
  const drag = (.6*S.cda*1.2*v*v/S.m)*draft + .12, eng = p.thr > 0 && p.sh <= 0 && f < 1.02 ? p.thr*(S.P*powerAt(f, S.low)*boostPower + (p.nosOn ? dose*NOS[S.shot].hp*745.7*.86 : 0))/(S.m*Math.max(v, 7)) : 0;

  if (p.nosOn){ p.nos = Math.max(0, p.nos - dt/NOS[S.shot].t); shake = Math.max(shake, .12); }
  if (assisted()){
    p.frontSpin = p.rearSpin = 0;
    const grip = mu*9.8 + S.df*9.8*v*v*tg; let a = Math.min(S.launch*mu*9.8*.8, eng);
    if (p.brk > 0) a -= p.brk*S.brk*tg; else if (!p.thr) a -= .5 + v*.012; a -= drag;
    // E-brake: pull it with some steering and the tail steps out. Stay on the gas to hold the slide, steer back to end it. It works with the gas down
    { const st = p.st, pull = inp.hand && v > 8, hold = p.thr && Math.abs(p.dr||0) > .1 && st*p.dr > -.05 && v > 8, aim = pull ? st*.72 + Math.sign(st)*(Math.abs(st) > .12 ? .14 : 0) : hold ? Math.sign(p.dr)*(.2 + Math.abs(st)*.42) : 0; p.dr = mix(p.dr||0, aim, 1 - Math.exp(-dt*(pull ? 4.4 : hold ? 2.6 : 3.4))); if (Math.abs(p.dr) < .004) p.dr = 0; a -= Math.abs(p.dr)*4.2 + (pull ? 3.4 : 0); }
    const loose = Math.abs(p.dr), yawMax = (v < 12 ? v*.075 : .9)*(1 + loose*.9), auth = Math.min(grip*.95, v*yawMax), want = p.st*auth + k*v*v*.86, cap = grip*(1 + loose*.22)*(p.brk > 0 ? .8 + .12*S.bias : 1)*(1 - .05*S.bump*(.5+.5*Math.sin(p.s*.7)));
    // Share tire force between braking/drive and cornering.
    const usage = clamp(Math.abs(a + drag)/grip, 0, .94);
    const lateralLimit = cap*Math.sqrt(1 - usage*usage);
    const lat = clamp(want, -lateralLimit, lateralLimit); p.slip = Math.max(0, Math.abs(want)/lateralLimit - .93); a -= p.slip*(loose > .1 ? 2 : 7); p.slip = Math.max(p.slip, loose > .1 ? .12 + loose*.9 : 0); p.v = Math.max(0, v + a*dt);
    const ds = p.v*Math.cos(p.h)*dt/(1 - p.x*k); p.s = T.mod(p.s + ds); if (v > 1) p.h += lat/v*dt - k*ds;
    p.h -= p.h*(Math.abs(inp.steer) < .08 ? 2.6 : .8)*(1 - Math.min(.6, Math.abs(p.dr||0)))*dt; p.h = clamp(p.h, -.6, .6); p.x += p.v*Math.sin(p.h)*dt; p.acc = a; p.lat = lat; scrub = Math.abs(want)/lateralLimit; p.vy = p.r = 0;
    p.yaw = mix(p.yaw, loose > .05 ? p.dr : clamp(p.slip*1.4, 0, .28)*Math.sign(lat) + p.st*.035, Math.min(1, dt*(loose > .05 ? 14 : 6)));
  } else {
    // Two axles, each with its own grip, load and slip angle. Nothing steers for you.
    if (p.h !== p.h0){ p.yaw = 0; p.vy = 0; p.r *= .25; } // knocked by a wall or a car
    const wf = {FF:.62, FR:.53, MR:.43, RR:.39, AWD:.565}[S.layout], L = 2.55, A = L*(1-wf), B = L*wf, down = S.df*9.8*v*v, psi0 = p.h + p.yaw;
    let vy = p.vy, vx = Math.max(.5, Math.sqrt(Math.max(.25, v*v - vy*vy))), r = p.r; const shift = clamp(p.acc||0, -12, 9)*.5/L;
    const bumpy = 1 - .05*S.bump*(.5+.5*Math.sin(p.s*.7)), Nf = Math.max(1, 9.8*wf - shift + down*.45), Nr = Math.max(1, 9.8*(1-wf) + shift + down*.55), muF = mu*bumpy*(1 + .012*Math.min(S.camber,2) - .012*Math.max(0,S.camber-2)), muR = mu*bumpy*(1.055 + S.wing);
    const front = S.frontShare; let xf = 0, xr = 0; const pull = Math.min(eng, S.launch*mu*9.8*.95); xf += pull*front; xr += pull*(1-front);
    if (p.brk > 0){ const b = p.brk*S.brk*tg, bf = .64 - .1*S.bias; xf -= b*bf; xr -= b*(1-bf); } else if (!p.thr){ const b = .5 + v*.014; xf -= b*front; xr -= b*(1-front); }
    if (inp.hand && v > 1) xr -= 4.2;
    const capF = muF*Nf, capR = muR*Nr;
    p.frontSpin = BaysideDynamics.spin(p.frontSpin||0,xf,capF,dt);
    p.rearSpin = BaysideDynamics.spin(p.rearSpin||0,xr,capR,dt);
    xf = clamp(xf, -capF*.92, capF*.96); xr = clamp(xr, -capR*.86, capR*.96);
    const beta = Math.atan2(vy, vx), lock = Math.min(.5, L*mu*9.8/Math.max(v*v, 60) + .092 + .01*S.soft), dl = p.st*lock, counter = Math.sign(p.st) === Math.sign(beta) ? Math.abs(beta)*Math.abs(p.st) : 0, de = clamp(dl + Math.sign(p.st)*counter, -.6, .6);
    const af = Math.atan2(vy + A*r, vx) - de, ar = Math.atan2(vy - B*r, vx);
    const yf = -capF*Math.sqrt(1 - (xf/capF)**2)*BaysideDynamics.lateral(af,S.soft,p.frontSpin), yr = -capR*(inp.hand && v > 6 ? .38 : 1)*Math.sqrt(1 - (xr/capR)**2)*BaysideDynamics.lateral(ar,S.soft,p.rearSpin), low = clamp(v/7, 0, 1);
    const ax = xf*Math.cos(de) + xr - yf*Math.sin(de) - drag, ay = yf*Math.cos(de) + yr + xf*Math.sin(de);
    vx = Math.max(.1, vx + (ax + vy*r)*dt); vy = (vy + (ay - vx*r)*dt)*(1 - (1-low)*.2); r += (A*(yf*Math.cos(de) + xf*Math.sin(de)) - B*yr)/1.75*dt; r -= r*(1.5 + v*.018 + (1-low)*8)*dt; r = clamp(r, -2.2, 2.2);
    vy = clamp(vy, -vx*1.1, vx*1.1); const b2 = Math.atan2(vy, vx); p.v = Math.hypot(vx, vy);
    if (!p.thr && v < .55 && p.v <= .51) p.v = vy = r = 0;
    let psi = psi0 + r*dt; const h = psi + b2, ds = p.v*Math.cos(h)*dt/(1 - p.x*k); p.s = T.mod(p.s + ds); psi -= k*ds; p.x += p.v*Math.sin(h)*dt;
    p.h = clamp(psi + b2, -1.2, 1.2); p.yaw = -b2; p.vy = vy; p.r = r; p.acc = ax; p.lat = ay; const pk = .13; p.slip = clamp(Math.max(Math.abs(af), Math.abs(ar))/pk - .95, 0, 1.2)*clamp(v/8,0,1); scrub = Math.min(1.8, Math.max(Math.abs(af), Math.abs(ar))/pk); p.h0 = p.h;
  }
  G.km += mode === 'drive' ? p.v*dt/1000 : 0;
  // tires warm with work, cool toward the night air
  const work = .025*((p.frontSpin||0)+(p.rearSpin||0)) + scrub*scrub*.045 + Math.abs(p.acc)*.0022 + v*.00022; p.tt = clamp(p.tt + (work*.38*wx.heat*S.heat*(1 - .25*Math.min(1, perk('heat'))) - (p.tt - wx.air)*(.05 + v*.0006))*dt, 0, 1.3);
  const lim = T.W - (BODY[G.car].g[1]/2) - .05;
  const rp = p.x > lim-.1 && T.ramp(Math.floor(p.s/T.ds)); if (rp && rp.e.n === 15 && rp.q > 8 && rp.open && mode === 'drive' && !lap && !battle && !window.__sim && inp.steer > .05){ p.x = lim; setTimeout(goMeet, 0); return; }
  if (rp && rp.e.hub && rp.q > 8 && rp.open && mode === 'drive' && !lap && !battle && !window.__sim && inp.steer > .05){ const hub = rp.e.hub; p.x = lim; setTimeout(() => { goDrive(false, hub); say(T.names[hub]+' · Pause and quit to return',3); }, 0); return; }
  if (Math.abs(p.x) > lim){ const im = Math.max(0, p.v*Math.sin(p.h)*Math.sign(p.x)); p.x = Math.sign(p.x)*lim;
    if (im > 1.2 && p.hitT <= 0){ hurt(p, 3 + im*1.9); p.hitT = .5; thump(im/9); p.v *= 1 - Math.min(.45, im*.035); sparks = .4; } else { p.v = Math.max(0,p.v-5*dt); hurt(p, 5*dt); sparks = Math.max(sparks, .12); }
    p.h = -p.h*.3; }
  for (const o of others) contact(p, o, true);
  // Damped chassis response at the fixed 120 Hz physics step.
  const omega = S.rideFrequency;
  const compliance = (10 / omega) ** 2;
  const rollTarget = -clamp(p.lat, -15, 15)*.0032*compliance;
  const pitchTarget = -clamp(p.acc, -12, 9)*.0025*compliance;
  p.rollRate += ((rollTarget - p.roll)*omega*omega - 2*S.damping*omega*p.rollRate)*dt;
  p.pitchRate += ((pitchTarget - p.pitch)*omega*omega - 2*(S.damping+.05)*omega*p.pitchRate)*dt;
  p.roll += p.rollRate*dt;
  p.pitch += p.pitchRate*dt;
}
let sparks = 0;
// Tire smoke: flat cartoon puffs left behind on the road, thrown from the rear wheels.
const smoke = []; let smokeDue = 0;
function smokeStep(dt){ for (let i = smoke.length; i--;){ const o = smoke[i]; o.t += dt/o.life; if (o.t >= 1){ smoke.splice(i, 1); continue; } for (let k = 0; k < 3; k++) o.p[k] += o.v[k]*dt; o.v[0] *= 1 - 1.3*dt; o.v[2] *= 1 - 1.3*dt; }
  const power = mode === 'drive' && p.v > 4 ? clamp(Math.max(p.slip - .12, (p.rearSpin||0)*.8 - .1, p.dr ? .55 : 0), 0, 1)*(1 - .5*wx.wet) : 0; if (power < .03){ smokeDue = 0; return; }
  smokeDue += dt*(G.opts.economy ? 20 : 36)*(.35 + .65*power); const q = T.at(p.s, p.x), a = q.a - p.h - p.yaw, z = [Math.sin(a), 0, Math.cos(a)], x = [Math.cos(a), 0, -Math.sin(a)], m = mine || {wx:.7, wz:[-1.25]}, go = q.a - p.h;
  while (smokeDue > 1){ smokeDue--; const sd = Math.random() < .5 ? 1 : -1, w = sd*(m.wx||.7), b = (m.wz[0]||-1.25) - Math.random()*.35, out = sd*(.2 + Math.random()*.8), k = p.v*(.5 + Math.random()*.3);
    if (smoke.length > (G.opts.economy ? 40 : 80)) smoke.shift(); smoke.push({p:[q.p[0] + x[0]*w + z[0]*b, q.p[1] + .2, q.p[2] + x[2]*w + z[2]*b], v:[Math.sin(go)*k + x[0]*out - z[0]*1.5, .5 + Math.random()*1.1, Math.cos(go)*k + x[2]*out - z[2]*1.5], t:0, life:.6 + Math.random()*.5 + power*.35, r0:.3 + Math.random()*.25, r1:(1 + Math.random()*.9)*(.6 + .5*power), seed:Math.random(), rot:Math.random()*6.28, turn:(Math.random() - .5)*1.2}); } }

// attract mode and self-test driver
function bot(){ let tx = p.x, best = 1e9; for (const L of LANES){ let c = Math.abs(L-p.x)*.8; for (const o of others){ const d = T.diff(o.s, p.s), r = clamp((p.v-o.v)*3.4, 30, 170); if (d > -6 && d < r && Math.abs(o.x-L) < 2.4) c += (1-d/r)*40+5; } if (c < best){ best = c; tx = L; } }
  let vt = mode === 'drive' ? 120 : 44; const g = (spec0.mu*9.8 + spec0.df*9.8*p.v*p.v)*.88; for (const d of [0,p.v*.5,p.v*1.1,p.v*1.8]) vt = Math.min(vt, Math.sqrt(g/(Math.abs(T.curv(p.s+d))+1e-5)) + d*.12);
  let near = 1e9; for (const o of others){ const d = T.diff(o.s,p.s)-4.6; if (d > 0 && d < near && Math.abs(o.x-p.x) < 1.9){ near = d; if (p.v > o.v && d < 90) vt = Math.min(vt, Math.sqrt(o.v*o.v + 18*Math.max(0,d-3))); } }
  if (!assisted()){ const v = Math.max(p.v, 8), kk = T.curv(p.s + v*.22) + (clamp((tx-p.x)*.02, -.05, .05)*1 - p.h)*2.4/v, lock = Math.min(.5, 2.55*spec0.mu*9.8/Math.max(v*v,60) + .092); inp.steer = clamp((kk*2.55 + kk*v*v*.0042 + (p.vy||0)/v*.6)/lock, -1, 1); } else
  inp.steer = clamp((tx-p.x)*.16 - p.h*3.2 + T.curv(p.s+p.v*.3)*p.v*p.v*.14/9, -1, 1); inp.gas = vt > p.v ? 1 : 0; inp.brake = vt < p.v-1.5 ? 1 : 0; }

// ---------- battles ----------
function findTarget(){ let t = null, bd = 60; for (const e of others) if (e.kind === 'rival' && !e.hunt){ const d = T.diff(e.s, p.s); if (d > 0 && d < bd){ bd = d; t = e; } } return t; }
function flash(){ if (mode !== 'drive' || paused) return; flashT = .55; beep(); if (!battle && cool <= 0){ const t = findTarget(); if (t) startBattle(t);
    else say('Get within 60 m behind a marked rival, then flash.', 2); } }
function startBattle(e){ const m = MOODS[e.r.mood]; battle = {e, gap:T.diff(e.s,p.s), t:0, lead:0, said:0}; p.sp = e.sp = 100; e.hunt = false;
  $('rn').textContent = e.r.name; $('rt').textContent = (e.r.boss ? 'Final rival' : e.r.wander ? 'Wanderer' : TEAMS[e.r.team].region + (e.r.leader ? ' leader' : '')) + ', ' + m.label.toLowerCase(); $('me').textContent = G.team; $('bars').hidden = false; speak(e, e.r.who && e.r.who.line && !G.beat[e.r.id] ? e.r.who.line : m.lines[Math.floor(Math.random()*2)], 'smirk'); $('msg').hidden = true; say.t = 0; }
function battleStep(dt){
  const b = battle, d = T.diff(b.e.s,p.s);
  b.t += dt;
  b.gap = d;
  const behind = d > 0;
  const closing = behind ? p.v-b.e.v : b.e.v-p.v;
  const rate = BaysideDynamics.spiritRate(Math.abs(d),closing,b.t);
  if (rate) hurt(behind ? p : b.e, rate*dt*(behind ? 1-.12*Math.min(1,perk('sp')) : 1));
  const lead = d > 3 ? -1 : d < -3 ? 1 : 0; if (lead && lead !== b.lead){ if (b.lead && talk.t <= 0) speak(b.e, MOODS[b.e.r.mood][lead < 0 ? 'ahead' : 'behind']); b.lead = lead; }
  if (p.sp <= 0 || b.e.sp <= 0) endBattle(b.e.sp <= 0 && p.sp > 0);
}
function endBattle(won){
  const e = battle.e, r = e.r, m = MOODS[r.mood], first = won && !G.beat[r.id], before = leaders(G), had = new Set(RIVALS.filter(q => available(G, q)).map(q => q.id));
  let cp = 0, extra = [];
  if (won){ cp = (DEMO.on ? DEMO.pay : 1)*(first ? r.cp : Math.round(r.cp*(DEMO.on ? DEMO.rematch : .3)/50)*50); if (p.sp > 75){ const q = Math.round(cp*.25/50)*50; cp += q; extra.push('Spirit bonus: ' + cash(q)); } { const q = Math.round(cp*.15*Math.min(1, perk('cp'))/50)*50; cp += q; } p.nos = Math.min(1, (p.nos||0) + .5); G.wins++; G.beat[r.id] = 1; if (first && r.who && r.who.perk) extra.push(`${r.who.n} wants to join your crew. Find them at the roof meet.`);
    if (first && r.leader){ const o = PARTS.filter(q => (own().lv[q.id]||0) < 4).sort((a,b) => (own().lv[a.id]||0) - (own().lv[b.id]||0))[0]; if (o){ own().lv[o.id] = (own().lv[o.id]||0) + 1; spec0 = mySpec(); extra.push(`${r.name} hands over a part: ${o.name} level ${own().lv[o.id]}`); } }
  } else { cp = 100; G.losses++; G.tries[r.id] = Math.min(5, (G.tries[r.id]||0)+1); extra.push(`${r.name} is getting comfortable. They will be easier next time.`); }
  G.cp += cp;
  if (leaders(G) > before){ if (leaders(G) === 1) extra.push('Level 3 parts are now for sale'); if (leaders(G) === 3) extra.push('Level 4 parts are now for sale'); }
  RIVALS.forEach(q => { if (!had.has(q.id) && available(G, q) && (q.leader || q.wander)) extra.push(q.leader ? `${q.name} of ${TEAMS[q.team].region} is out tonight` : q.name + ' is out tonight'); });
  if (first && r.leader && RIVALS.some(q => q.team === r.team+1 && main(q))) extra.push(`${TEAMS[r.team].region} is yours. ${TEAMS[r.team+1].region} is sending ${TEAMS[r.team+1].name}.`);
  save(); battle = null; $('bars').hidden = true; cool = 2.5; talk.t = 0; $('talk').hidden = true; hunterT = Math.max(hunterT, 18);
  say(`${won ? (r.boss ? 'You own the loop.' : 'You win.') : 'SP gone, you lose.'} +${cash(cp)}`, 5); speak({r}, won ? m.lose : m.win, won ? 'angry' : 'laugh'); talk.t = 5; news.push(...extra);
  if (!won) e.gone = true; else { e.cruise = 24; e.gone = Math.random() < .5; }
}
const pic = (r, m) => FACES.face(r, m);
function speak(e, t, mood = 'drive'){ talk = {t:3.6}; $('ta').innerHTML = pic(e.r, mood); $('tn').textContent = e.r.name; $('tx').textContent = t; $('talk').hidden = false; }
function say(t, s = 2.5){ $('msg').textContent = t; $('msg').hidden = false; say.t = s; }
const news = []; // extra win messages, shown one at a time

// Timed runs share traffic and physics with free drive. Signed progress
// prevents reversing over the seam from collecting a second checkpoint.
let lap = null;
function switchRoute(id){
  if (T.id === id) return;
  Object.assign(T,T.make(id));
  mapPts = null;
  if (R){
    for (const chunk of world) R.gl.deleteBuffer(chunk.b.b);
    world = buildWorld().map(c => ({s:c.s, keep:c.keep, b:R.upload(c.mesh)}));
  }
  p.s = 0;
}
function startLap(id,event=false){
  if (!Object.hasOwn(T.names,id)) return;
  p.s = 0;
  goDrive(false,id);
  lap = {id, event, target:event ? Championship.target(G.series) : null, drift:0, time:0, distance:0, gate:1, count:id==='bay'?8:4};
  say(T.names[id]+' · Rolling start',2);
}
function advanceLap(dt,previous){
  const r = lap;
  r.time += dt;
  if (p.v>10 && Math.abs(p.yaw)>.08 && p.slip>.12 && Math.abs(p.x)<T.W-1) r.drift += dt;
  r.distance += T.diff(p.s,previous);
  if (r.distance < T.L*r.gate/r.count) return;
  if (r.gate++ < r.count){
    say(T.district(p.s)+' · '+r.time.toFixed(1)+' s',1.6);
    return;
  }
  const record = !G.best[r.id] || r.time < G.best[r.id];
  if (record) G.best[r.id] = r.time;
  const result = r.event ? Championship.finish(G.series,r) : null;
  if (result) G.cp += result.cp;
  lap = null;
  goGarage();
  $('panel').scrollTop = 0;
  $('panel').insertAdjacentHTML('afterbegin',`<section class="sty"><h3>${T.names[r.id]} · ${r.time.toFixed(2)} s ${record?'· Personal best':''}</h3>${result ? '<p>'+esc(result.message)+'</p>' : ''}</section>`);
}
function step(dt){
  if (mode === 'story'){ time += dt; flashT = 0; for (const e of others){ const sway = e.car === 'sable' ? 0 : Math.sin(time*.7 + e.L*9 + e.tx)*.5; if (page === 3 && e.car !== 'sable') e.s = T.mod(e.s - 5*dt); e.vx = (sway + e.tx - e.x)*.8; e.x += e.vx*dt; e.s = T.mod(e.s + e.v*dt); e.wt = (e.wt||0) + e.v*dt; } return; }
  weather(dt); time += dt; cool -= dt; flashT -= dt; sparks -= dt; smokeStep(dt); shake = Math.max(0, shake - dt*2.2);
  if (mode !== 'drive' || window.__bot) bot(); else controls(dt);
  const previous = p.s, pv = p.v; playerStep(dt); p.wt = (p.wt||0) + Math.max(0, (pv+p.v)*.5)*dt;
  for (const e of others){ const v0 = e.v, vx = e.vx||0, y0 = T.at(e.s, e.x).a - clamp(vx/Math.max(v0, 8), -.2, .2); aiStep(e, dt); const y1 = T.at(e.s, e.x).a - clamp((e.vx||0)/Math.max(e.v, 8), -.2, .2), dy = Math.atan2(Math.sin(y1-y0), Math.cos(y1-y0)), v = Math.max(5, (v0+e.v)*.5), k = 1 - Math.exp(-7*dt);
    e.vSt = mix(e.vSt||0, clamp(-Math.atan(2.55*dy/dt/v)/.4, -1, 1), k); e.vRo = mix(e.vRo||0, clamp(dy*v/dt, -12, 12)*.0032, k); e.vPi = mix(e.vPi||0, -clamp((e.v-v0)/dt, -12, 9)*.0025, k); e.wt = (e.wt||0) + v*dt; }
  for (let i = 0; i < others.length; i++) for (let j = i+1; j < others.length; j++) contact(others[i], others[j]);
  if (lap) {
    advanceLap(dt,previous);
    if (!lap) return;
  }
  populate(dt); if (battle) battleStep(dt);
  if (!battle && mode === 'drive' && cool <= 0) for (const e of others) if (e.hunt && T.diff(e.s, p.s) > -32){ e.fl = .8; say(e.r.name + ' flashes you', 2.5); startBattle(e); break; }
  for (const e of others) if (e.fl) e.fl = Math.max(0, e.fl - dt);
}

// ---------- drawing ----------
const FACTORY = [[.55,.57,.6],[.7,.7,.68],[.42,.3,.12],[.1,.1,.11],[.62,.64,.68]];
let lot, mine = null, mineKey = '', marker, R, world, truck, shadow, reflection, garage, scale = mobile ? .75 : 1, slow = 0;
const store = {}, used = [];
const inked = new WeakMap(), ink2 = mesh => { let q = inked.get(mesh); if (!q) inked.set(mesh, q = inkCar(mesh)); return {lines:R.upload(q.lines), hull:R.upload(q.hull)}; };
const release3 = q => { const gl = R.gl; if (q.lines){ gl.deleteBuffer(q.lines.b); gl.deleteBuffer(q.hull.b); } gl.deleteBuffer(q.b.b); gl.deleteTexture(q.b.tex); for (const w of q.all || [q.wheel]) gl.deleteBuffer(w.b); };
// how the main cast's cars sit: wheel, how far they are dropped (m), front and rear camber (radians), wheel colour
const CAST = {sable:['work_meister_l1', .06, .05, .07], kestrel:['work_cr_kai', .055, .06, .09, [.75,.6,.25]], koi:['bbs_lm', .055, .05, .08, [.72,.56,.2]], adler:['rotiform_rsc', .06, .05, .08], dorado:['hre_ff04', .055, .04, .06], tanuki:['enkei_nt03m', .05, .05, .06, [.9,.9,.92]], lantern:['work_meister_l1', .06, .06, .09], thistle:['enkei_riverge', .055, .05, .08], granite:['enkei_nt03m', .055, .04, .05, [.7,.55,.2]], boulder:['rotiform_ccv', .07, .02, .04]};
function model(id){ if (store[id]){ store[id].t = ++tick; return store[id]; } const c = CAR[id], npc = !c, cop = PATROL.includes(id), b = realModel(id) || buildCar(c || {id}, npc ? {kit:1} : {}, 1), [st,d] = BODY[id].rim;
  const sh = b.model && CAST[id], o = store[id] = {t:++tick, ...ink2(b.mesh), b:R.upload(b.mesh), wx:sh && b.fr ? b.fr - .13 : b.wx, wf:sh && b.ff ? b.ff - .13 : b.wf, low:sh ? sh[1] : 0, camF:sh ? sh[2] : 0, camR:sh ? sh[3] : 0, ink:0, wz:b.wz, L:b.L, W:b.W, r:b.r, H:b.H, cop, bar:BODY[id].lightbar, wheel:R.upload(buildWheel(npc ? {style:5, d:0, w:.095, r:b.r, q:.7, c:cop ? [.05,.05,.055] : [.5,.51,.54]} : {style:sh && typeof RIMS !== 'undefined' ? 6 + RIMS.findIndex(q => q.id === sh[0]) : st, d:sh ? 0 : d, own:!!sh && !sh[4], w:sh ? .125 : .115, r:b.r, q:sh ? .8 : .76, c:sh && sh[4] || BODY[id].rc||FACTORY[CARS.indexOf(c)%5]}))}; if (b.tex) o.b.tex = R.texture(b.tex);
  const all = Object.keys(store); if (all.length > 20){ const old = all.reduce((a,k) => store[k].t < store[a].t ? k : a); if (old !== id){ release3(store[old]); delete store[old]; } } return o; }
let tick = 0;
// A real car model (models.js) replaces the hand-built body once its file has loaded; until then, and if it fails, the built-in shape stays.
const realModel = id => typeof CarModels !== 'undefined' ? CarModels.get(id) : null;
// asked for on 2 January 2027: put the Rocket Bunny body on the car in use, once. Style > Body changes it back
// once per phone: 45 mm more poke on the car already in the save
function pokeOnce(){ try { if (localStorage.getItem('bayside-poke-1')) return; localStorage.setItem('bayside-poke-1', '1'); const v = own().vis = own().vis || {}; for (const [k, e] of [['trF','front'],['trR','rear']]) v[k] = Math.min(25, Garage.track(v, e)/5 + 17); save(); } catch {} }
function bunnyOnce(){ try { if (localStorage.getItem('bayside-bunny-1')) return; localStorage.setItem('bayside-bunny-1', '1'); const o = own(); (o.vis = o.vis || {}).body = 1; save(); } catch {} }
function loadModels(){ if (typeof CarModels === 'undefined') return; for (const id of Object.keys(CarModels.LIST)) if (CAR[id] && CarModels.LIST[id].on){ const f = buildCar(CAR[id], {}, 1);
  CarModels.load(id, BODY[id].g[0], () => { if (store[id]){ release3(store[id]); delete store[id]; } mineKey = ''; credits(); }, {wx:f.wx, wf:f.wf, wz:f.wz, r:f.r}); } }
function credits(){ const c = typeof CarModels !== 'undefined' ? CarModels.credits() : []; $('credits').hidden = !c.length; $('credits').textContent = c.length ? 'Car models: ' + c.join(' · ') : ''; }
const meshes = new Proxy({}, {get:(_, id) => model(id)});
function initGL(){ R = new Renderer($('gl')); world = buildWorld().map(c => ({s:c.s, keep:c.keep, b:R.upload(c.mesh)}));
  const t = buildTruck(); truck = {b:R.upload(t.mesh), wz:[], L:t.L, W:t.W};
  let m = new Mesh(); m.quad([-1,0,-1],[1,0,-1],[1,0,1],[-1,0,1],[0,0,0],9); shadow = R.upload(m);
  m = new Mesh();
  m.quad([-1,0,-1],[1,0,-1],[1,0,0],[-1,0,0],[1,0,0],13);
  reflection = R.upload(m);
  marker = [[3,.12,.16],[.4,.7,2]].map(c => { const q = new Mesh(), t = [0,-.3,0]; [[1,1],[-1,1],[-1,-1],[1,-1]].forEach(([x,z],i,A) => { const n = A[(i+1)%4], a = [x*.3,.25,z*.3], b = [n[0]*.3,.25,n[1]*.3], cc = V.mul(c, i%2 ? .6 : 1); q.quad(a,b,t,t,cc,1); q.quad(a,b,[0,.25,0],[0,.25,0],c,1); }); return R.upload(q); });
  m = new Mesh(); const wl=[.05,.036,.085], sh2=[.034,.024,.06]; m.quad([-14,0,-14],[14,0,-14],[14,0,14],[-14,0,14],[.06,.045,.1],0);
  for (const [a,b] of [[[-14,-9],[14,-9]],[[14,9],[-14,9]],[[9,-14],[9,14]],[[-9,14],[-9,-14]]]){ m.quad([a[0],0,a[1]],[b[0],0,b[1]],[b[0],7,b[1]],[a[0],7,a[1]],a[0] === b[0] ? sh2 : wl,0); }
  m.quad([-14,5,-14],[14,5,-14],[14,5,14],[-14,5,14],[.02,.014,.036],0);
  for (let i = -4; i <= 4; i++) for (const z of [-8.96,8.96]){ m.box(i*2-.02,0,Math.min(z,z*.999),i*2+.02,3.4,Math.max(z,z*.999),[.02,.014,.036],0); }
  for (const x of [-4,-1.4,1.4,4]) m.box(x-.09,4.7,-6,x+.09,4.8,6,[2.4,2.2,2.7],1); for (const z of [-8.93,8.93]) m.box(-7,2.9,z-.02,7,2.97,z+.02,[2.2,.2,1.2],1); for (const x of [-8.93,8.93]) m.box(x-.02,2.9,-7,x+.02,2.97,7,[.9,.25,2.6],1);
  m.quad([-1.6,.006,-3.1],[1.6,.006,-3.1],[1.6,.006,3.1],[-1.6,.006,3.1],[.085,.066,.14],0); garage = R.upload(m); }

function carBasis(q, yaw, roll, pitch, y){ const cy = Math.cos(yaw), sy = Math.sin(yaw), g = q.g + pitch; let z = V.norm([sy, g, cy]), x = [cy, 0, -sy], u = V.cross(z, x); x = V.norm(V.add(x, V.mul(u, roll))); u = V.cross(z, x); return {x, u, z, p:[q.p[0], q.p[1]+y, q.p[2]]}; }
// your own car is rebuilt whenever its look changes
function myMesh(id){ const w = G.owned[id]; if (!w) return meshes[id]; const v = w.vis||{}, kart = mode === 'drive' && !!T.route?.hub, key = id + JSON.stringify(v) + (kart ? ':kart' : ''); if (key === mineKey) return mine;
  if (mine){ release3(mine); } const c = CAR[id], b = kart ? buildKart(c, v) : (v.body && realModel('kestrel')) || realModel(id) || buildCar(c, v, 2), t = TIRES[v.tire||0], [fs,fd] = BODY[id].rim, d = v.dish ? [0,.05,.095][v.dish] : fd, style = v.rim ? v.rim-1 : fs, r = b.r*t.r/.32;
  mine = {...ink2(b.mesh), b:R.upload(b.mesh), wx:Garage.track(v,'rear')/1000 - .00635*Garage.width(v,'rear') + (b.fr ? b.fr - t.w - .015 : b.wx - Math.max(0, t.w-.11)), wf:Garage.track(v,'front')/1000 - .00635*Garage.width(v,'front') + (b.ff ? b.ff - t.w - .015 : b.wf - Math.max(0, t.w-.11)), ink:b.ink, wz:b.wz, L:b.L, W:b.W, r, low:.006*(Garage.height(v,'front')+Garage.height(v,'rear')), rake:.012*(Garage.height(v,'front')-Garage.height(v,'rear')), camF:Garage.camber(v,'front')*Math.PI/180, camR:Garage.camber(v,'rear')*Math.PI/180, glow:GLOWS[v.glow||0], wheel:null, wheelF:null}; { const made = {}, rear = v.rimR ? (v.rimR > 1 ? v.rimR-2 : fs) : style, wheel = (end, side) => { const c = v[RIMS4.find(q => q[2] === end && q[3] === side)[0]] || v.rimc, more = .00635*Garage.width(v, end), st = end === 'rear' ? rear : style, q = Garage.rimQ(v, end), k = [st, more, q, c].join();
    return made[k] = made[k] || R.upload(buildWheel({...t, style:st, w:t.w+.005+more, r, q, d, own:!c, c:c ? hex(c) : BODY[id].rc||FACTORY[CARS.indexOf(CAR[id])%5]})); };
    mine.rims = {1:{1:wheel('front', 1), '-1':wheel('front', -1)}, 0:{1:wheel('rear', 1), '-1':wheel('rear', -1)}}; mine.all = Object.values(made); mine.wheel = mine.rims[0][1]; mine.wheelF = mine.rims[1][1]; } if (b.tex) mine.b.tex = R.texture(b.tex); mineKey = key; return mine; }
const pools = {}; function pool(c){ const id = c + ''; if (pools[id]) return pools[id]; const m = new Mesh(); m.quad([-1,0,-1],[1,0,-1],[1,0,1],[-1,0,1],V.mul(c, .85),12); return pools[id] = R.upload(m); }
function drawCar(me, e, q, yaw, o, dist){ const b = carBasis(q, yaw, o.roll||0, o.pitch||0, 0), gl = R.gl, wr = me.r||WHEEL_R;
  // Keep projected effects on the road as the suspension moves.
  const ground = carBasis(q,yaw,0,0,.022);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  gl.depthMask(false);
  R.draw(shadow,basis(V.mul(ground.x,me.W*.8),ground.u,V.mul(ground.z,me.L*.69),ground.p),{cs:o.cs});
  if(e && R.env.wet>.05 && !R.cam.back && dist<(G.opts.economy?20:65)){
    const tail=V.add(ground.p,V.mul(ground.z,-me.L*.46));
    gl.blendFunc(gl.SRC_ALPHA,gl.ONE);
    R.draw(reflection,basis(V.mul(ground.x,me.W*.63),ground.u,V.mul(ground.z,1.2+2*R.env.wet),tail),{brake:o.brk?1:0});
  }
  gl.depthMask(true);
  gl.disable(gl.BLEND);
  if (me.glow){ gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.depthMask(false); R.draw(pool(me.glow), basis(V.mul(b.x, me.W*1.05), b.u, V.mul(b.z, me.L*.78), V.add(b.p, [0,.03,0]))); gl.depthMask(true); gl.disable(gl.BLEND); }
  const rk = (me.rake||0)/2.5, bz = rk ? V.norm(V.add(b.z, V.mul(b.u, -rk))) : b.z, bu = rk ? V.norm(V.add(b.u, V.mul(b.z, rk))) : b.u;
  R.draw(me.b, basis(b.x, bu, bz, V.add(b.p, [0,.02-(me.low||0),0])), {tint:o.tint, brake:o.brk ? 1 : 0, cs:o.cs, fwd:b.z});
  if (me.lines && dist < (G.opts.economy ? 28 : 60)){ const Mx = basis(b.x, bu, bz, V.add(b.p, [0,.02-(me.low||0),0])); R.draw(me.lines, Mx); if (dist < 30) R.ink(me.hull, Mx, .009); }
  if (dist < (G.opts.economy ? 48 : 90) && me.wz.length) for (const wz of me.wz) for (const s of [1,-1]){ const st = wz > 0 ? (o.steer||0)*.4 : 0, a = o.spin||0, cs = Math.cos(st), sn = Math.sin(st);
    const cam = (wz > 0 ? me.camF : me.camR) || 0, x0 = cam ? V.add(V.mul(b.x, Math.cos(cam)), V.mul(b.u, s*Math.sin(cam))) : b.x, u0 = cam ? V.add(V.mul(b.u, Math.cos(cam)), V.mul(b.x, -s*Math.sin(cam))) : b.u; // top in, bottom out
    const ax = V.add(V.mul(x0, cs), V.mul(b.z, sn)), fz = V.add(V.mul(b.z, cs), V.mul(x0, -sn)), up = V.add(V.mul(u0, Math.cos(a)), V.mul(fz, -Math.sin(a))), fr = V.add(V.mul(fz, Math.cos(a)), V.mul(u0, Math.sin(a)));
    R.draw(me.rims ? me.rims[wz > 0 ? 1 : 0][s] : wz > 0 && me.wheelF || me.wheel, basis(V.mul(ax, s), up, fr, V.add(V.add(V.add(b.p, V.mul(b.x, s*(wz > 0 && me.wf ? me.wf : me.wx))), V.mul(b.z, wz)), V.mul(b.u, wr)))); }
  return b; }

const lampC = [1,.74,.46], tailC = [1,.09,.05], headC = [1,.95,.82];
function scene(cam, vp, far, me){
  R.begin(cam, vp, far); const base = cam.s; for (const c of world){ const d = T.diff(c.s, base); if (c.keep || (cam.back ? d < 120 && d > -340 : d > -150 && d < far*2.1+120)) R.draw(c.b, ID, {cs:0}); }
  const list = [];
  for (const e of others){ const d = T.diff(e.s, base); if (cam.back ? d > 5 || d < -260 : d < -14 || d > far*1.7) continue; const q = T.at(e.s, e.x), yaw = q.a - clamp((e.vx||0)/Math.max(e.v, 8), -.2, .2), mm = e.truck ? truck : meshes[e.car]; const b = drawCar(mm, e, q, yaw, {tint:e.tint, brk:e.brk, cs:e.s, spin:(e.wt||0)/(mm.r||WHEEL_R)%6.2832, steer:e.vSt, roll:e.vRo, pitch:e.vPi}, Math.abs(d)); list.push([e, b, mm, d]); }
  // The finale pace car is a non-contact benchmark, outside the traffic pool.
  if (lap?.event && lap.id==='bay' && lap.time<lap.target.limit){
    const s=T.L*lap.time/lap.target.limit, d=T.diff(s,base);
    if (cam.back ? d<5 && d>-260 : d>-14 && d<far){
      const mm=meshes.fox50, q=T.at(s,-1.75);
      drawCar(mm,null,q,q.a,{tint:[.92,.06,.12],cs:s,spin:s/(mm.r||WHEEL_R)%6.2832},Math.abs(d));
    }
  }
  if (me){ const q = T.at(p.s, p.x), mm = myMesh(G.car), b = drawCar(mm, p, q, q.a - p.h - p.yaw, {tint:hex(own().paint), brk:p.brk > 0, cs:p.s, spin:(p.wt||0)/(mm.r||WHEEL_R)%6.2832, steer:p.st, roll:p.roll, pitch:p.pitch}, 0); list.push([{me:1, brk:p.brk, L:4.4}, b, mm, 0]); }
  for (const [e, b, mm, d] of list) if (e.kind === 'rival' && !cam.back){ const k = clamp(d/45, .8, 3.2), a = time*3, y = 1.75 + k*.35 + Math.sin(time*5)*.08; R.draw(marker[G.beat[e.r.id] ? 1 : 0], basis([Math.cos(a)*k,0,-Math.sin(a)*k],[0,k,0],[Math.sin(a)*k,0,Math.cos(a)*k], [b.p[0], b.p[1]+y, b.p[2]])); }
  // wet-road reflections first (no depth), then the lights themselves
  const lights = (ref) => { for (const [e, b, mm, d] of list){ const hw = mm.W*.36, y = e.truck ? .7 : .72, y1 = ref ? -y*1.6 : y, k = ref ? .3 : 1;
      for (const s of [1,-1]){ const t = V.add(V.add(b.p, V.mul(b.x, s*hw)), V.add(V.mul(b.z, -mm.L/2-.06), [0,y1,0])); if (!cam.back) R.glow(t, (e.brk ? 1.7 : .85)*(ref?1.5:1), tailC, (e.brk ? .95 : .5)*k);
        if (cam.back || (!e.me && e.fl)){ const h = V.add(V.add(b.p, V.mul(b.x, s*hw)), V.add(V.mul(b.z, mm.L/2+.08), [0,y1-.1,0])); R.glow(h, e.fl && Math.sin(e.fl*40) > 0 ? 5 : 1.7, headC, k); } } } };
  if (!cam.tun){ for (let i = 1; i < 13; i++){ const s = (Math.floor(base/T.lamp) + (cam.back ? -i : i))*T.lamp; if (T.inZ(T.mod(s),'tunnel')) continue; const q = T.at(s, -T.W-.55); R.glow([q.p[0], q.p[1]-7, q.p[2]], 3.4, lampC, .07); } }
  lights(true); R.flush(false);
  if (!cam.tun) for (let i = -1; i < 16; i++){ const s = (Math.floor(base/T.lamp) + (cam.back ? -i : i))*T.lamp; if (T.inZ(T.mod(s),'tunnel')) continue; const o = T.at(s, -T.W-.55); for (const x of [3.4,-3.4]) R.glow([o.p[0]-Math.cos(o.a)*x, o.p[1]+9.35, o.p[2]+Math.sin(o.a)*x], 3.1, lampC, .8); }
  if (T.route.circuit !== 'isle') for (let i = 0; i < 17; i++){ const s = base + ((i*61.7 - (base*.0 + time*58)) % 1040 + 1040) % 1040 - 80; if (T.inZ(T.mod(s),'tunnel') || cam.back || s < base + 6) continue; const lane = [-14,-18.5,-22,-26][i%4], q = T.at(s, lane); for (const x of [.65,-.65]) R.glow([q.p[0]-Math.cos(q.a)*x, q.p[1]+.7, q.p[2]+Math.sin(q.a)*x], 2.1, headC, .85); }
  lights(false);
  for (const [e, b, mm] of list) if (mm.cop && e.lit){ const on = Math.sin(time*16) > 0, y = mm.bar ? mm.H+.12 : 1.05; for (const s of [1,-1]) R.glow(V.add(b.p, V.add(V.mul(b.x, s*.42), [0,y,0])), (s > 0) === on ? 3.4 : .6, s > 0 ? [1,.08,.06] : [.1,.3,1], .95); }
  // long-exposure light trails, and the blue flame when the bottle is open
  if (!cam.back) for (const [e, b, mm] of list){ if (e.me){ if (p.nosOn || p.sh > .12){ const x = V.add(b.p, V.add(V.mul(b.x, mm.W*.26), V.add(V.mul(b.z, -mm.L/2-.12), [0,.27,0]))); R.glow(x, .75+Math.random()*.4, p.nosOn ? [.35,.6,1] : [1,.55,.15], 1); if (p.nosOn) R.glow(V.add(x, V.mul(b.z, -.35)), .5+Math.random()*.4, [.8,.9,1], .8); } continue; }
    const n = Math.min(G.opts.economy ? 4 : 11, Math.floor(e.v/6)), hw = mm.W*.36; for (let i = 1; i <= n; i++){ const o = T.at(e.s - mm.L/2 - i*1.15, e.x); for (const sd of [1,-1]) R.glow([o.p[0]-Math.cos(o.a)*sd*hw, o.p[1]+.72, o.p[2]+Math.sin(o.a)*sd*hw], .42, tailC, .5*(1-i/(n+1))); } }
  if (smoke.length){ const warm = 1 - R.env.tod; R.puffs(smoke.map(o => ({p:o.p, size:o.r0 + o.r1*Math.sqrt(o.t), seed:o.seed, age:o.t, rot:o.rot + o.t*o.turn})), [[.97,.96,1],[.97 - .05*warm,.80,.90],[.60 + .2*warm,.52,.80]]); }
  if (me && sparks > 0){ const q = T.at(p.s, p.x), sd = Math.sign(p.x); for (let i = 0; i < 16; i++){ const r = Math.random; const g = T.at(p.s - r()*3.4 + 1, p.x + sd*.9); R.glow([g.p[0]+(r()-.5)*.5, g.p[1]+.2+r()*.9, g.p[2]+(r()-.5)*.5], .16+r()*.2, [1,.7,.3], 1); } }
  R.flush(true);
}
let camYaw = 0;
// the roof meet: top floor of a parking garage, open to the city
function buildLot(){ const m = new Mesh(), Rn = rng(5), g = (x0,z0,x1,z1,y,c,mt,u=60) => m.quad([x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1],c,mt,[[u+x0,z0],[u+x1,z0],[u+x1,z1],[u+x0,z1]]);
  g(-34,-30,34,24,0,[1,1,1],3,160); for (let i = -9; i <= 9; i++) for (const z of [-9,7]) g(i*3.1-.05,z,i*3.1+.05,z+5.2,.012,[.6,.6,.62],10);
  for (const [x0,z0,x1,z1] of [[-34,24,34,24.4],[-34,-30.4,34,-30],[-34.4,-30,-34,24],[34,-30,34.4,24]]){ m.box(x0,0,z0,x1,1.05,z1,[.3,.28,.34],0); m.box(x0,1.05,z0,x1,1.12,z1,[.5,.47,.55],0); }
  for (let i = 0; i < 90; i++){ const a = i/90*6.28 + Rn()*.05, d = 62 + Rn()*92, w = 5+Rn()*8, h = -6 + Rn()*Rn()*62, x = Math.sin(a)*d, z = Math.cos(a)*d, s = Math.floor(Rn()*900)*40, H = h+44, pc = [[.9,.25,1.6],[1.7,.2,.8],[.25,.7,1.8]][i%3]; for (const [p0,p1] of [[[-w,-w],[w,-w]],[[w,-w],[w,w]],[[w,w],[-w,w]],[[-w,w],[-w,-w]]]){ m.quad([x+p0[0],-44,z+p0[1]],[x+p1[0],-44,z+p1[1]],[x+p1[0],h,z+p1[1]],[x+p0[0],h,z+p0[1]],[.09,.09,.17],2,[[s,0],[s+2*w,0],[s+2*w,H],[s,H]]); if (i%4 === 0) m.quad([x+p0[0]*1.01,h-.5,z+p0[1]*1.01],[x+p1[0]*1.01,h-.5,z+p1[1]*1.01],[x+p1[0]*1.01,h,z+p1[1]*1.01],[x+p0[0]*1.01,h,z+p0[1]*1.01],pc,1); } }
  // stair tower with the sign, light poles, drinks machines
  m.box(13,0,17,23,5.2,23.6,[.24,.22,.29],0); m.quad([14,2.5,16.94],[22,2.5,16.94],[22,4.7,16.94],[14,4.7,16.94],[.03,.012,.06],1); glyphs(m,'ROOF MEET',40,(a,b) => [21.65-a*1.38,4.5-b*1.38,16.88],[2.4,.35,1.3]);
  for (let i = 0; i < 4; i++){ const x = 14 + i*1.25, c = [[2.2,.25,.5],[2.0,2.0,2.3],[.35,.8,2.4]][i%3]; m.box(x,0,16.2,x+1.05,1.9,16.95,[.2,.2,.22],0); m.quad([x+.08,.8,16.18],[x+.97,.8,16.18],[x+.97,1.8,16.18],[x+.08,1.8,16.18],c,1); }
  for (const x of [-28,-14,0,28]) { m.box(x-.09,0,20,x+.09,8,20.18,[.2,.2,.24],0); m.box(x-.7,7.9,19.6,x+.7,8.05,20.3,[3,1.9,.9],1); }
  return m; }
const LOTL = [-14,0,14];
// The roof meet is a place, not a menu: you drive your own car around the lot. Rivals park nose-out
// on both rows with their drivers standing beside them. Roll up slowly to talk or race.
const ROWS = [[9.6, Math.PI, -1.25], [-6.4, 0, 1.25]], SLOTS = [[-12.4,0],[6.2,1],[-6.2,1],[12.4,0],[18.6,1],[0,0],[-18.6,1],[24.8,0]];
const lotCar = i => { const [x,row] = SLOTS[i%SLOTS.length], [z,a,dz] = ROWS[row]; return {x, z, a, fx:x+1.55, fz:z+dz*1.25+dz*.4}; };
const fr = {x:-27, z:-.4, a:Math.PI/2, v:0, st:0, wt:0, near:-1, said:-1, cam:null};
const people = {};
function person(r){ const k = r.id; if (people[k]) return people[k]; const m = new Mesh(), jac = hex(r.color), skin = [.62,.42,.31], dark = [.05,.045,.06], pants = [.08,.08,.1], hair = r.who && r.who.hair ? hex(r.who.hair) : dark;
  m.box(-.19,0,-.11,-.03,.84,.11,pants,0); m.box(.03,0,-.11,.19,.84,.11,pants,0); m.box(-.21,0,-.13,-.02,.08,.17,dark,0); m.box(.02,0,-.13,.21,.08,.17,dark,0);
  m.box(-.24,.82,-.14,.24,1.42,.14,jac,0); m.box(-.33,.86,-.09,-.24,1.38,.09,jac,0); m.box(.24,.86,-.09,.33,1.38,.09,jac,0); m.box(-.32,.74,-.07,-.25,.86,.07,skin,0); m.box(.25,.74,-.07,.32,.86,.07,skin,0);
  m.box(-.06,1.42,-.06,.06,1.48,.06,skin,0); m.box(-.12,1.48,-.12,.12,1.74,.12,skin,0); m.box(-.135,1.62,-.14,.135,1.79,.13,hair,0); m.box(-.135,1.5,-.14,.135,1.66,-.06,hair,0);
  return people[k] = R.upload(m); }
const rot = (a, p) => basis([Math.cos(a),0,-Math.sin(a)],[0,1,0],[Math.sin(a),0,Math.cos(a)],p);
function meetStep(dt){ let s = padV; if (keys.ArrowLeft || keys.a) s = -1; if (keys.ArrowRight || keys.d) s = 1; const gas = held.gas || keys.ArrowUp || keys.w, br = held.brake || keys.ArrowDown || keys.s;
  fr.st = mix(fr.st, clamp(s, -1, 1), Math.min(1, dt*8)); const vt = gas ? 10 : br ? (fr.v > .3 ? 0 : -4) : 0; fr.v += clamp(vt - fr.v, -(br ? 9 : 3.5)*dt, 4.5*dt);
  fr.a -= fr.st*.58*fr.v/2.6*dt; fr.x += Math.sin(fr.a)*fr.v*dt; fr.z += Math.cos(fr.a)*fr.v*dt; fr.wt += fr.v*dt;
  const r0 = 1.25, push = (x0,z0,x1,z1) => { const cx = clamp(fr.x, x0, x1), cz = clamp(fr.z, z0, z1), dx = fr.x-cx, dz = fr.z-cz, d = Math.hypot(dx, dz); if (d < r0){ const k = d > 1e-4 ? (r0-d)/d : 1; fr.x += dx*k; fr.z += dz*k || (d < 1e-4 ? r0 : 0); fr.v *= .35; } };
  fr.x = clamp(fr.x, -33.2+.9, 33.2-.9); fr.z = clamp(fr.z, -29.2+.9, 23.2-.9); push(13,17,23,23.6);
  lotRivals.forEach((r,i) => { const c = lotCar(i); push(c.x-.9, c.z-2.3, c.x+.9, c.z+2.3); push(c.fx-.25, c.fz-.25, c.fx+.25, c.fz+.25); });
  let best = -1, bd = 6.5; lotRivals.forEach((r,i) => { const c = lotCar(i), d = Math.hypot(c.fx-fr.x, c.fz-fr.z); if (d < bd){ bd = d; best = i; } });
  if (Math.abs(fr.v) > 4) best = -1; if (best !== fr.near){ fr.near = best; fr.said = -1; drawMeet(); } }
function lotScene(w, h){ if (!lot) lot = R.upload(buildLot()); const O = 500, port = h > w, f = [Math.sin(fr.a), 0, Math.cos(fr.a)], back = port ? 8.2 : 6.6;
  const want = {eye:[fr.x - f[0]*back, O + (port ? 3.4 : 2.6), fr.z - f[2]*back], at:[fr.x + f[0]*3, O + .9, fr.z + f[2]*3]};
  fr.cam = fr.cam ? {eye:fr.cam.eye.map((v,i) => mix(v, want.eye[i], .08)), at:fr.cam.at.map((v,i) => mix(v, want.at[i], .14))} : want;
  R.begin({eye:fr.cam.eye, at:fr.cam.at, fov:port ? 1.05 : .82, tun:0, show:.55, hp:[0,-99,0]}, [0,0,w,h], 170); R.draw(lot, basis([1,0,0],[0,1,0],[0,0,1],[0,O,0]), {cs:0});
  lotRivals.forEach((r,i) => { const c = lotCar(i), mm = meshes[r.car], b = drawCar(mm, null, {p:[c.x,O,c.z], a:c.a, g:0}, c.a, {tint:hex(r.color), cs:c.x*2+20, steer:i%2 ? .5 : -.4}, 0);
    for (const s of [1,-1]) R.glow(V.add(b.p, V.add(V.mul(b.x, s*mm.W*.33), V.add(V.mul(b.z, mm.L/2+.05), [0,.56,0]))), .8, headC, .3);
    const look = i === fr.near ? Math.atan2(fr.x - c.fx, fr.z - c.fz) : c.a + Math.PI*.5 + Math.sin(time*.4 + i)*.3; R.draw(person(r), rot(look, [c.fx, O + Math.abs(Math.sin(time*1.7 + i))*.012, c.fz]), {cs:0});
    if (!G.beat[r.id] || i === fr.near){ const k = i === fr.near ? 1.1 : .8, a = time*3, y = 2.25 + Math.sin(time*4 + i)*.06; R.draw(marker[G.beat[r.id] ? 1 : 0], basis([Math.cos(a)*k,0,-Math.sin(a)*k],[0,k,0],[Math.sin(a)*k,0,Math.cos(a)*k], [c.fx, O+y, c.fz])); } });
  const mm = myMesh(G.car), b = drawCar(mm, null, {p:[fr.x,O,fr.z], a:fr.a, g:0}, fr.a, {tint:hex(own().paint), cs:20, steer:fr.st, spin:fr.wt/(mm.r||WHEEL_R)%6.2832, brk:fr.v > .5 && (held.brake || keys.ArrowDown || keys.s)}, 0);
  for (const s of [1,-1]) R.glow(V.add(b.p, V.add(V.mul(b.x, s*mm.W*.33), V.add(V.mul(b.z, mm.L/2+.05), [0,.56,0]))), 1.2, headC, .45);
  for (const lx of LOTL) for (const z of [-2,20]) R.glow([lx,O+8,z], 3, lampC, .6); R.flush(true); }
function render(){
  R.resize(G.opts.economy ? Math.min(.72,scale) : scale); const w = R.cv.width, h = R.cv.height; Object.assign(R.env, {tod:mode === 'story' ? 1 : (1-Math.cos(Math.PI*wx.tod))/2, wet:wx.wet, cloud:wx.cloud});
  if (mode === 'meet') return lotScene(w, h);
  if (mode === 'garage'){ const port = h > w, vp = port ? [0, Math.round(h*.56), w, Math.round(h*.44)] : [0, 0, Math.round(w*.5), h]; const O = [0,500,0], a = orbit.a, d = (port ? 6.6 : 7.4)*orbit.z; R.gl.disable(R.gl.SCISSOR_TEST); R.gl.clearColor(.006,.012,.028,1); R.gl.clear(R.gl.COLOR_BUFFER_BIT);
    R.env.tod = 1; R.env.wet = 0;
    R.begin({eye:[Math.sin(a)*d*Math.cos(orbit.h), 500.55 + d*Math.sin(orbit.h), Math.cos(a)*d*Math.cos(orbit.h)], at:[0,500.55,0], fov:.72, tun:0, show:1, hp:[0,-99,0]}, vp, 60); R.draw(garage, basis([1,0,0],[0,1,0],[0,0,1],O), {cs:T.lamp*.12, tint:[1,1,1]});
    const q = {p:O, a:0, g:0}, mm = myMesh(view), b = drawCar(mm, null, q, 0, {tint:hex((G.owned[view]||{paint:CAR[view].paint}).paint), cs:time*3, steer:0}, 0); for (const s of [1,-1]) R.glow(V.add(O, [s*mm.W*.33, .56, mm.L/2+.05]), .8, headC, .35); R.flush(true); return; }
  const q = T.at(p.s, p.x), carA = q.a - p.h - p.yaw, tun = T.inZ(p.s,'tunnel') ? 1 : 0, sh = shake*.18; camYaw = q.a - p.h*.55 - clamp(p.yaw, -.5, .5)*.35;
  if (mode === 'story'){ const l = others[0], c = T.at(l.s, 0), t1 = time*.12, e0 = T.at(l.s + 8 + Math.sin(t1)*2, page < 4 ? 4.6 : -5.6), pe = V.add(e0.p, [0, 1.15, 0]), a1 = T.at(l.s - (page < 4 ? (h > w ? 3.2 : 7) : -1), page < 4 ? (h > w ? -.6 : .9) : -1.2); scene({eye:pe, at:V.add(a1.p, [0,h > w ? -.3 : .1,0]), fov:h > w ? .95 : .8, s:l.s + 40, tun:0, back:true, hp:[0,-99,0], flip:false}, [0,0,w,h], 390, false); return; }
  const f = [Math.sin(camYaw), 0, Math.cos(camYaw)], fov = (h > w ? 1.14 : .98) + Math.min(.34, p.v*.0036) + (p.fk = mix(p.fk||0, p.nosOn ? .14 : 0, .08)), cf = [Math.sin(carA), q.g, Math.cos(carA)];
  const inside = G.opts.cam === 1 && mode === 'drive', [length,width,height] = BODY[G.car].g, back = (h > w ? 6.9 : 5.7) + (length-4.5)*.5; let eye, at;
  const J = () => (Math.random()-.5)*sh;
  if (inside){
    const seat = carBasis(q,carA,0,0,height-.21);
    eye = V.add(seat.p,V.mul(seat.x,width*.19));
    at = V.add(eye,[cf[0]*10+J(),q.g*10-.25+clamp(p.pitch*3,-.15,.15)+J(),cf[2]*10]);
  } else {
    const delta = T.at(p.s+18).a-q.a;
    const bend = clamp(Math.atan2(Math.sin(delta),Math.cos(delta)),-.18,.18);
    eye = V.add(q.p, [-f[0]*back+J(), 1.68 - q.g*back*.75+J(), -f[2]*back]);
    at = V.add(q.p, [Math.sin(camYaw+bend*.55)*7,.98+q.g*7,Math.cos(camYaw+bend*.55)*7]);
  }
  const HP = V.add(q.p, [cf[0]*2, .75, cf[2]*2]), cam = {eye, at, fov, s:p.s, tun, hp:HP, hd:V.norm([cf[0], cf[1]-.045, cf[2]]), flip:false, hl:flashT > 0 && Math.sin(flashT*34) > -.3 ? 3.4 : 1};
  const far = tun ? 210 : G.opts.economy ? 300 : 390; scene(cam, [0,0,w,h], far, !inside);
  if (G.opts.mirror && mode === 'drive' && !inside0()){ const m = $('mir').getBoundingClientRect(), c = R.cv.getBoundingClientRect(), k = w/c.width, vp = [Math.round((m.left-c.left)*k), Math.round(h-(m.bottom-c.top)*k), Math.round(m.width*k), Math.round(m.height*k)];
    if (vp[2] > 8) { const e2 = V.add(q.p, [-cf[0]*1.2, 1.35, -cf[2]*1.2]); scene({eye:e2, at:V.add(e2, [-cf[0]*10, -q.g*10-.4, -cf[2]*10]), fov:.36, s:p.s, tun, back:true, flip:true, hp:HP}, vp, 200, false); } }
}
const inside0 = () => false;

// ---------- HUD ----------
const hud = $('hud'), hx = hud.getContext('2d'); let hw = 0, hh = 0, dpr = 1, mapPts = null, hudT = 0;
function drawHud(){
  const r = hud.getBoundingClientRect(); dpr = Math.min(devicePixelRatio||1, mobile ? 1.5 : 2); if (hw !== r.width || hh !== r.height){ hw = r.width; hh = r.height; hud.width = hw*dpr; hud.height = hh*dpr; }
  hx.setTransform(dpr,0,0,dpr,0,0); hx.clearRect(0,0,hw,hh); const port = hh > hw, u = port ? Math.min(1, hw/390) : clamp(hh/390, .72, 1.15);
  if(G.opts.cam===1){
    const dash=hx.createLinearGradient(0,hh*.8,0,hh);
    dash.addColorStop(0,'#353546'); dash.addColorStop(.32,'#161724'); dash.addColorStop(1,'#070812');
    hx.fillStyle=dash;
    hx.beginPath(); hx.moveTo(0,hh*.15); hx.lineTo(hw*.08,hh*.83);
    hx.quadraticCurveTo(hw*.5,hh*.77,hw*.92,hh*.83);
    hx.lineTo(hw,hh*.15); hx.lineTo(hw,hh); hx.lineTo(0,hh); hx.fill();
    hx.save(); hx.translate(hw*.5,hh*1.12);
    hx.lineWidth=hh*.046; hx.strokeStyle='#090a10';
    hx.beginPath(); hx.arc(0,0,hh*.28,Math.PI,2*Math.PI); hx.stroke();
    hx.rotate(p.st*.85); hx.fillStyle='#e84246'; hx.fillRect(-3,-hh*.303,6,hh*.046);
    hx.restore();
  }
  // analog tachometer: numbered dial, red zone, needle, digital speed
  const rad = (port ? 50 : 58)*u, cx = hw - rad - 24*u, cy = rad + 12*u, // top right, above the gas
     a0 = Math.PI*.75, a1 = Math.PI*1.95, f = clamp(p.rpm/REDLINE, 0, 1.03), N = 9, ang = v => mix(a0, a1, v/N), red = 8;
  const F = (w, z) => `italic ${w} ${z*u}px "Barlow Condensed","Arial Narrow",sans-serif`;
  const gr = hx.createRadialGradient(cx,cy,rad*.2,cx,cy,rad+4*u); gr.addColorStop(0,Garage.face(own().vis)); gr.addColorStop(1,'rgba(4,2,8,.94)'); hx.fillStyle = gr; hx.beginPath(); hx.arc(cx,cy,rad+4*u,0,7); hx.globalAlpha = .42; hx.fill(); hx.globalAlpha = 1;
  hx.lineWidth = 9*u; hx.strokeStyle = '#e8152f'; hx.beginPath(); hx.arc(cx,cy,rad-4.5*u,ang(red),ang(N)); hx.stroke(); hx.lineWidth = 2*u; hx.strokeStyle = 'rgba(255,72,88,.75)'; hx.beginPath(); hx.arc(cx,cy,rad+1*u,a0,ang(N)); hx.stroke();
  hx.textAlign = 'center'; hx.textBaseline = 'middle'; hx.font = F(700, 15);
  for (let i = 0; i <= N*2; i++){ const a = ang(i/2), c = Math.cos(a), sn = Math.sin(a), big = i%2 === 0; hx.strokeStyle = i/2 >= red ? '#fff' : Garage.light(own().vis); hx.lineWidth = (big ? 2.4 : 1.2)*u; hx.beginPath(); hx.moveTo(cx+c*rad, cy+sn*rad); hx.lineTo(cx+c*(rad-(big?9:5)*u), cy+sn*(rad-(big?9:5)*u)); hx.stroke(); if (big){ hx.fillStyle = '#fff'; hx.fillText(i/2, cx+c*(rad-19*u), cy+sn*(rad-19*u)); } }
  hx.font = F(600, 12); hx.fillStyle = '#c9bfe0'; hx.fillText('x1000 rpm', cx, cy-20*u);
  const na = ang(Math.min(f*red, N)); hx.strokeStyle = '#fff'; hx.lineWidth = 3.4*u; hx.beginPath(); hx.moveTo(cx-Math.cos(na)*9*u, cy-Math.sin(na)*9*u); hx.lineTo(cx+Math.cos(na)*(rad-8*u), cy+Math.sin(na)*(rad-8*u)); hx.stroke(); hx.fillStyle = '#e8152f'; hx.beginPath(); hx.arc(cx,cy,6.5*u,0,7); hx.fill();
  hx.textAlign = 'right'; hx.lineWidth = 5*u; hx.lineJoin = 'round'; hx.strokeStyle = 'rgba(5,3,10,.95)'; hx.font = F(900, 40); const kph = Math.round(p.v*(G.opts.mph ? 2.23694 : 3.6)); hx.strokeText(kph, cx+38*u, cy+38*u); hx.fillStyle = '#fff'; hx.fillText(kph, cx+38*u, cy+38*u);
  hx.fillRect(cx-40*u, cy+58*u, 98*u, 1.6*u); hx.font = F(700, 13); hx.textAlign = 'left'; hx.strokeText(G.opts.mph ? 'mph' : 'km/h', cx+41*u, cy+48*u); hx.fillText(G.opts.mph ? 'mph' : 'km/h', cx+41*u, cy+48*u);
  hx.beginPath(); hx.arc(cx+52*u, cy+28*u, 11*u, 0, 7); hx.fillStyle = f > .93 && G.opts.mt ? '#ff3b4a' : '#fff'; hx.fill(); hx.fillStyle = '#0b0815'; hx.textAlign = 'center'; hx.font = F(900, 18); hx.fillText(p.gear+1, cx+51*u, cy+29*u); hx.textBaseline = 'alphabetic';
  // map, trip, and a small stack of gauges beside it, all clear of the car
  const ms = (port ? 66 : 62), mx = 10, my = 10, bw = ms*1.25, under = my + bw + 15; // top left corner, gauges beside it
  { const gx = mx + bw + 12, wd = port ? 86 : 96, hot = p.knock > 1, tc = p.tt < .34 ? '#58a6ff' : p.tt < .8 ? '#35d46a' : p.tt < .95 ? '#ffc93d' : '#ff3b4a', L1 = [['Boost', hot ? 'KNOCK' : (p.psi||0).toFixed(1)+' psi', (p.psi||0)/32, hot ? '#ff3b4a' : '#ffc93d', spec0.safe/32], ['Tires', p.tt < .34 ? 'cold' : p.tt < .8 ? 'good' : p.tt < .95 ? 'hot' : 'cooked', p.tt/1.1, tc]]; if (spec0.shot) L1.push(['NOS', Math.round((p.nos||0)*100)+'%', p.nos||0, '#b48cff']);
    hx.shadowColor = '#000'; hx.shadowBlur = 4; hx.font = '600 14px "Barlow Condensed","Arial Narrow",sans-serif';
    L1.forEach(([n,v,q,c,mk],i) => { const y = my + 11 + i*27; hx.fillStyle = '#fff'; hx.textAlign = 'left'; hx.fillText(n, gx, y); hx.textAlign = 'right'; hx.fillStyle = c; hx.fillText(v, gx+wd, y); hx.fillStyle = 'rgba(11,8,21,.45)'; hx.fillRect(gx, y+4, wd, 5); hx.fillStyle = c; hx.fillRect(gx, y+4, wd*clamp(q,0,1), 5); if (mk){ hx.fillStyle = '#fff'; hx.fillRect(gx+wd*clamp(mk,0,1)-1, y+2, 2, 9); } });
    hx.textAlign = 'left'; hx.fillStyle = '#fff'; if (lap) hx.fillText(`CP ${lap.gate}/${lap.count} · ${Math.ceil(T.L*lap.gate/lap.count-lap.distance)} m · ${lap.time.toFixed(1)} s`, mx, under);
    else if (!battle && DEMO.on && nextUp()) hx.fillText(nextUp(), mx, under); else if (!battle) hx.fillText('Trip ' + Math.max(0, (G.km - (p.km0||0))*(G.opts.mph ? .6214 : 1)).toFixed(1) + (G.opts.mph ? ' mi' : ' km'), mx, under); hx.font = '600 14px "Barlow Condensed","Arial Narrow",sans-serif'; hx.fillStyle = 'rgba(255,255,255,.7)'; hx.fillText(WEATHER[wx.now].name, mx, under + 16); hx.fillStyle = '#fff'; hx.shadowBlur = 0;
    hx.fillStyle = 'rgba(11,8,21,.26)'; hx.beginPath(); hx.roundRect ? hx.roundRect(mx, my, bw, bw, 10) : hx.rect(mx, my, bw, bw); hx.fill(); }
  // manga speed lines, only near the edges of the frame
  { const k = clamp((p.v-48)/45, 0, 1) + (p.nosOn ? .5 : 0); if (k > 0){ hx.fillStyle = `rgba(255,255,255,${.2+.2*Math.min(1,k)})`; for (let i = 0; i < 26*k; i++){ const a = Math.random()*6.283, c = Math.cos(a), s2 = Math.sin(a), R1 = Math.max(hw,hh)*.72, R0 = R1*(.62+Math.random()*.2), w2 = .004+Math.random()*.007, ox = hw/2, oy = hh*.46, sy = hh/Math.max(hw,hh)*1.15, sx = hw/Math.max(hw,hh)*1.15; if (s2 > .55) continue; hx.beginPath(); hx.moveTo(ox+c*R0*sx, oy+s2*R0*sy); hx.lineTo(ox+Math.cos(a-w2)*R1*sx, oy+Math.sin(a-w2)*R1*sy); hx.lineTo(ox+Math.cos(a+w2)*R1*sx, oy+Math.sin(a+w2)*R1*sy); hx.fill(); } } }
  // rain on the glass
  if (wx.wet > .35 && !T.inZ(p.s,'tunnel')){ const n = Math.round(90*scale*(wx.wet-.3)), sp = clamp(p.v/60, .1, 1); hx.strokeStyle = 'rgba(190,212,255,.34)'; hx.lineWidth = 1.1; hx.beginPath(); for (let i = 0; i < n; i++){ const a = i*2.39996, r0 = (.12+((i*.618+time*(.55+sp))%1)*.6)*hw*.7, len = (14 + 46*sp)*(r0/(hw*.35)), ox = hw/2+Math.cos(a)*r0, oy = hh*.42+Math.sin(a)*r0*.7; hx.moveTo(ox, oy); hx.lineTo(ox+Math.cos(a)*len*sp, oy+Math.sin(a)*len*sp*.7+10*(1-sp)); } hx.stroke(); }
  // loop map
  if (!mapPts){ let a=1e9,b=-1e9,c=1e9,d=-1e9; for (let i=0;i<T.N;i++){a=Math.min(a,T.X[i]);b=Math.max(b,T.X[i]);c=Math.min(c,T.Z[i]);d=Math.max(d,T.Z[i])} mapPts = {f:(s) => { const i = Math.floor(T.mod(s)/T.ds)%T.N; return [1-(T.X[i]-a)/(b-a), 1-(T.Z[i]-c)/(b-a)]; }}; }
  const at = s => { const q = mapPts.f(s); return [mx + 7 + q[0]*(bw-14), my + 7 + q[1]*(bw-14)]; }; hx.lineWidth = 2.4; hx.strokeStyle = 'rgba(255,255,255,.85)'; hx.beginPath(); for (let i=0;i<=120;i++){ const q = at(i/120*T.L*.99999); i ? hx.lineTo(...q) : hx.moveTo(...q); } hx.closePath(); hx.stroke();
  const dot = (s,c,z) => { const q = at(s); hx.fillStyle = c; hx.beginPath(); hx.arc(q[0],q[1],z,0,7); hx.fill(); }; if (lap?.target){
    const t = lap.target;
    const pace = T.L*lap.time/t.limit;
    dot(Math.min(T.L,pace),'#ff3355',4);
    hx.textAlign='left';
    hx.fillStyle='#ffc93d';
    hx.fillText(t.drift ? `Drift ${lap.drift.toFixed(1)}/${t.drift}s · ${Math.ceil(t.limit-lap.time)}s left` :
      `Pace ${Math.round(lap.distance-pace)} m · ${Math.ceil(t.limit-lap.time)}s left`,mx,under+32);
  }
  if (lap) dot(T.L*lap.gate/lap.count, '#ffc93d', 5); 
  // rivals: their colour and first letter, red ring until you beat them
  if (!lap && DEMO.on){ hx.textAlign = 'center'; hx.textBaseline = 'middle'; hx.font = '700 11px system-ui,sans-serif'; for (const r of RIVALS){ const s = roam.at[r.id]; if (s === undefined || !available(G, r)) continue; const live = battle && battle.e.r === r ? battle.e.s : s, q = at(live), c = hex(r.color); dot(live, G.beat[r.id] ? '#7f9bd6' : '#ff3355', 8.4); dot(live, r.color, 6.6); hx.fillStyle = .3*c[0] + .6*c[1] + .1*c[2] > .3 ? '#120c20' : '#fff'; hx.fillText(r.name[0], q[0], q[1] + .5); } hx.textAlign = 'left'; hx.textBaseline = 'alphabetic'; }
  else for (const e of others) if (e.kind === 'rival') dot(e.s, G.beat[e.r.id] ? '#7f9bd6' : '#ff3355', 3.4);
  dot(p.s, '#fff', 4.2);
}
// the closest rival ahead that you have not beaten yet
function nextUp(){ let b = null, bd = 1e9; for (const r of RIVALS) if (roam.at[r.id] !== undefined && available(G, r) && !G.beat[r.id]){ const d = T.mod(roam.at[r.id] - p.s); if (d < bd){ bd = d; b = r; } } return b ? `${b.name} ${bd < 1000 ? Math.round(bd/10)*10 + ' m' : (bd/1000).toFixed(1) + ' km'} ahead` : ''; }
function hudDom(){
  if (battle){ for (const [q,v] of [['b1',p.sp],['b2',battle.e.sp]]) $(q).style.setProperty('--c', v > 50 ? '#35d46a' : v > 25 ? '#ffc93d' : '#f0242f'); $('b1').style.transform = `scaleX(${p.sp/100})`; $('b2').style.transform = `scaleX(${battle.e.sp/100})`; const g = battle.gap||0; $('gap').textContent = (g > 0 ? Math.round(g)+' m behind' : Math.round(-g)+' m ahead'); { const t = battle.t; $('clk').textContent = String(Math.floor(t/60)).padStart(2,'0') + ':' + (t%60).toFixed(2).padStart(5,'0'); } $('bars').dataset.low = p.sp < 30 ? 1 : 0; }
  { const d = T.diff(PA, p.s), near = d < 900 && d > -160 && !(talk.t > 0); $('pull').hidden = !!lap || !!battle || !near; if (near && !battle) $('pd').textContent = d > 40 ? Math.round(d/50)*50 + ' m' : 'Exit now'; }
  target = battle ? null : findTarget(); $('flash').dataset.on = target ? 1 : 0;
  const lab = $('near'); if (target && cool <= 0){ lab.hidden = false; lab.textContent = `Flash: ${target.r.name}, ${Math.round(T.diff(target.s,p.s))} m`; } else lab.hidden = true;
}

// ---------- controls ----------
const keys = {}; let padId = null, padX = 0, padV = 0;
function controls(){ let s = padV; if (keys.ArrowLeft || keys.a) s = -1; if (keys.ArrowRight || keys.d) s = 1; inp.steer = Math.sign(s)*Math.pow(Math.abs(s), G.opts.help ? 1.25 : 1.5);
 
  const br = held.brake || keys.ArrowDown || keys.s; inp.hand = held.ebrake || keys[' '] ? 1 : 0; inp.brake = br ? 1 : 0; inp.nos = held.nos || keys.n || keys.Shift ? 1 : 0; inp.gas = !br && (held.gas || keys.ArrowUp || keys.w || G.opts.auto) ? 1 : 0; }
const held = {}, drivingInput = () => (mode === 'drive' || mode === 'meet') && !paused;
function release(){
  for (const k in held) held[k] = false;
  for (const k in keys) keys[k] = false;
  padV = 0; padId = null;
  Object.assign(inp, {steer:0,gas:0,brake:0,nos:0,hand:0});
  $('knob').style.transform = '';
  document.querySelectorAll('.ctl[data-down]').forEach(b => delete b.dataset.down);
}
const pad = $('pad');
const move = e => {
  if (!drivingInput() || e.pointerId !== padId) return;
  const d = clamp((e.clientX - padX)/62, -1, 1);
  padV = Math.abs(d) < .06 ? 0 : d;
  $('knob').style.transform = `translateX(${d*46}px)`;
};
function endPointer(e){
  if (e.pointerId === padId){
    padId = null; padV = 0; $('knob').style.transform = '';
  }
  for (const k of ['gas','brake','nos','ebrake']){
    if (held[k]?.id !== e.pointerId) continue;
    held[k] = false; delete $(k).dataset.down;
  }
}
// Capture normally keeps the finger attached to its control; global events
// also handle a finger leaving the control when capture is unavailable.
pad.addEventListener('pointerdown', e => {
  e.preventDefault();
  if (!drivingInput() || padId !== null) return;
  padId = e.pointerId; padX = e.clientX;
  try { pad.setPointerCapture(e.pointerId); } catch {}
  audio();
});
addEventListener('pointermove', move, {capture:true, passive:true});
for (const type of ['pointerup','pointercancel']) addEventListener(type, endPointer, true);
pad.addEventListener('lostpointercapture', endPointer);
for (const k of ['gas','brake','nos','ebrake']){
  const b = $(k);
  b.addEventListener('pointerdown', e => {
    e.preventDefault();
    if (!drivingInput() || held[k]) return;
    held[k] = {id:e.pointerId};
    b.dataset.down = 1;
    try { b.setPointerCapture(e.pointerId); } catch {}
    audio();
  });
  b.addEventListener('lostpointercapture', endPointer);
}
$('flash').addEventListener('pointerdown', e => { e.preventDefault(); if (!drivingInput()) return; audio(); flash(); });
const shift = d => { if (!drivingInput() || !G.opts.mt || p.sh > 0) return; const g = clamp(p.gear + d, 0, 5); if (d < 0 && p.v/spec0.gears[g] > 1.02) return; if (g !== p.gear){ p.gear = g; p.sh = spec0.shift; } };
$('up').addEventListener('pointerdown', e => { e.preventDefault(); shift(1); }); $('dn').addEventListener('pointerdown', e => { e.preventDefault(); shift(-1); });
addEventListener('keydown', e => { if ((mode !== 'drive' && mode !== 'meet') || paused) return; const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; if (/^(Arrow.*| )$/.test(k)) e.preventDefault(); if (e.repeat) return; keys[k] = true; audio(); if (k === 'f') flash(); if (k === 'c') camNext(); if (k === 'x') shift(1); if (k === 'z') shift(-1); if (k === 'Escape' || k === 'p') pause(); });
addEventListener('keyup', e => { keys[e.key.length === 1 ? e.key.toLowerCase() : e.key] = false; });
addEventListener('blur', () => { release(); if (mode === 'drive' && !paused) pause(); }); document.addEventListener('visibilitychange', () => { if (document.hidden && mode === 'drive' && !paused) pause(); });
document.addEventListener('contextmenu', e => e.preventDefault()); $('play').addEventListener('touchmove', e => e.preventDefault(), {passive:false});
const camNext = () => { G.opts.cam = G.opts.cam ? 0 : 1; save(); }; $('cam').addEventListener('click', camNext); $('pause').addEventListener('click', () => pause());

// ---------- sound ----------
let ac = null, au = {};
function audio(){ if (!G.opts.snd) return; if (ac){ if (ac.state === 'suspended') ac.resume(); return; } try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
  const m = au.m = ac.createGain(); m.gain.value = .5; m.connect(ac.destination); const lp = au.lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 2; au.eg = ac.createGain(); au.eg.gain.value = 0; lp.connect(au.eg); au.eg.connect(m);
  au.o = [['sawtooth',1,.32],['square',.5,.26],['sawtooth',1.507,.12]].map(([t,k,g]) => { const o = ac.createOscillator(), q = ac.createGain(); o.type = t; q.gain.value = g; o.connect(q); q.connect(lp); o.start(); return [o,k]; });
  const n = ac.createBuffer(1, ac.sampleRate*2, ac.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random()*2-1; au.n = n;
  const loop = (type, f, q) => { const s = ac.createBufferSource(); s.buffer = n; s.loop = true; const b = ac.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; const g = ac.createGain(); g.gain.value = 0; s.connect(b); b.connect(g); g.connect(m); s.start(); return g; }; au.wind = loop('lowpass', 420, .3); au.rain = loop('bandpass', 1500, .4); au.skid = loop('bandpass', 1500, 5); }
function sound(){ if (!ac) return; const on = mode === 'drive' && !paused && G.opts.snd ? 1 : 0, t = ac.currentTime, c = CAR[G.car], f = p.rpm/60*(c.hp > 300 ? 1.5 : 1); au.o.forEach(([o,k]) => o.frequency.setTargetAtTime(f*k, t, .02)); au.lp.frequency.setTargetAtTime(260 + p.rpm*.24*(p.thr ? 1 : .45), t, .04); au.eg.gain.setTargetAtTime(on*(p.thr ? .3 : .14), t, .05); au.wind.gain.setTargetAtTime(on*clamp((p.v - 50)/38, 0, 1)**1.3*.1, t, .25); au.rain.gain.setTargetAtTime(on*wx.wet*(T.inZ(p.s,'tunnel') ? .006 : .035), t, .3); au.skid.gain.setTargetAtTime(on*clamp(p.slip*1.4, 0, .28), t, .04); }
function thump(k){ k = clamp(k, .1, 1); shake = Math.max(shake, k); if (navigator.vibrate) try { navigator.vibrate(30 + k*60); } catch (e) {} if (!ac || !G.opts.snd) return; const s = ac.createBufferSource(), g = ac.createGain(), b = ac.createBiquadFilter(); s.buffer = au.n; b.type = 'lowpass'; b.frequency.value = 500; g.gain.setValueAtTime(k*.9, ac.currentTime); g.gain.exponentialRampToValueAtTime(.001, ac.currentTime + .3); s.connect(b); b.connect(g); g.connect(au.m); s.start(0, Math.random()); s.stop(ac.currentTime + .32); }
function beep(){ if (!ac || !G.opts.snd) return; for (const d of [0,.13]){ const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = 1150; g.gain.setValueAtTime(.06, ac.currentTime + d); g.gain.linearRampToValueAtTime(0, ac.currentTime + d + .06); o.connect(g); g.connect(au.m); o.start(ac.currentTime + d); o.stop(ac.currentTime + d + .07); } }

// ---------- screens ----------
const PA = T.EXITS.find(e=>e.n===15).i*T.ds; let view = 'sable', tab = 'cars', lotRivals = [];
function goMeet(){ if (lap || battle) return; meet(); others = []; $('bars').hidden = true; if (wx.tod < .75) wx.tod = .8; Object.assign(fr, {x:-27, z:-.4, a:Math.PI/2, v:4, st:0, near:-1, said:-1, cam:null}); release(); show('meet'); $('gas').hidden = false; $('brake').hidden = false; drawMeet(); save(); }
const slotX = i => (i === 0 ? 0 : (i%2 ? 1 : -1)*Math.ceil(i/2))*3.1 + 1.55, order = () => lotRivals.map((r,i) => i+1).concat(0).sort((a,b) => slotX(b)-slotX(a));
function drawMeet(){ const r = lotRivals[fr.near], b = r && G.beat[r.id], pk = r && r.who && r.who.perk, on = r && G.crew.includes(r.id);
  $('mchip').hidden = !r; $('mhint').hidden = !!r || !lotRivals.length; if (!r) return;
  $('mname').textContent = r.who ? r.who.n : r.name; $('mwho').textContent = `${r.who && r.who.role ? r.who.role + ' · ' : ''}${r.team < 0 ? 'No crew' : TEAMS[r.team].region + (r.leader ? ' leader' : '')} · ${CAR[r.car].name}`;
  $('msay').hidden = fr.said !== fr.near; $('msay').textContent = b ? MOODS[r.mood].lose : r.who ? '“' + r.who.line + '”' : MOODS[r.mood].lines[0];
  $('mgo').textContent = b ? 'Rematch' : 'Race'; $('mcrew').hidden = !(b && pk); if (b && pk){ $('mcrew').disabled = !on && G.crew.length > 2; $('mcrew').textContent = on ? 'On your crew' : G.crew.length > 2 ? 'Crew is full' : `Invite: ${PERKS[pk]}`; } }
function moveLot(){}
function meet(){ const open = RIVALS.filter(r => available(G, r) && !r.boss), shuffle = a => a.map(v => [Math.random(), v]).sort((a,b) => a[0]-b[0]).map(v => v[1]), want = open.filter(r => G.beat[r.id] && r.who && r.who.perk && !G.crew.includes(r.id)), fresh1 = open.filter(r => !G.beat[r.id]); lotRivals = [...new Set([...shuffle(fresh1).sort((a,b) => (b.who?1:0)-(a.who?1:0)).slice(0,3), ...shuffle(want).slice(0,2), ...shuffle(open)])].slice(0,5); }
function show(m){ mode = m; for (const [id, on] of [['title', m === 'title'], ['garage', m === 'garage'], ['play', m === 'drive' || m === 'meet'], ['meet', m === 'meet'], ['story', m === 'story']]) $(id).hidden = !on; $('menu').hidden = true; news.length = 0; paused = false; document.body.dataset.mode = m; hudT = 0; }
const warm = [...NPCS, ...PATROL], stock = () => { for (const r of RIVALS) if (available(G, r) && !G.beat[r.id] && !warm.includes(r.car) && !store[r.car]) warm.push(r.car); };
// turn the car by hand in the garage: drag to spin, up and down to look from higher or lower, pinch or scroll to get closer
const orbit = {a:.6, h:.163, z:1, v:0, idle:9, pts:new Map(), gap:0};
function orbitTick(dt){ orbit.idle += dt; if (!orbit.pts.size){ orbit.a += orbit.v*dt; orbit.v *= Math.exp(-dt*2.6); if (orbit.idle > 5) orbit.a += .35*dt*Math.min(1, orbit.idle - 5); } }
{ const el = typeof window !== 'undefined' && window.document?.querySelector ? document.querySelector('canvas') : null; if (el?.addEventListener){ const P = orbit.pts, on = () => mode === 'garage';
  el.addEventListener('pointerdown', e => { if (!on()) return; P.set(e.pointerId, [e.clientX, e.clientY, e.timeStamp]); orbit.v = 0; orbit.idle = 0; orbit.gap = 0; el.setPointerCapture?.(e.pointerId); });
  el.addEventListener('pointermove', e => { const q = P.get(e.pointerId); if (!q || !on()) return; const dx = e.clientX - q[0], dy = e.clientY - q[1], dt = Math.max(8, e.timeStamp - q[2])/1000; P.set(e.pointerId, [e.clientX, e.clientY, e.timeStamp]); orbit.idle = 0;
    if (P.size > 1){ const [m, n] = [...P.values()], g = Math.hypot(m[0] - n[0], m[1] - n[1]); if (orbit.gap) orbit.z = clamp(orbit.z*orbit.gap/Math.max(20, g), .34, 1.3); orbit.gap = g; return; }
    orbit.a -= dx*.009; orbit.v = clamp(-dx*.009/dt, -6, 6); orbit.h = clamp(orbit.h + dy*.005, .03, .75); });
  for (const n of ['pointerup', 'pointercancel']) el.addEventListener(n, e => { P.delete(e.pointerId); orbit.gap = 0; });
  el.addEventListener('wheel', e => { if (on()){ orbit.z = clamp(orbit.z*(1 + e.deltaY*.001), .45, 1.25); orbit.idle = 0; } }, {passive:true}); } }
function goGarage(){ lap=null; stock(); battle = null; others = []; $('bars').hidden = true; view = G.car;  show('garage'); draw(); save(); }
function goDrive(encounter = true,id='bay'){ lap=null; switchRoute(id); $('gas').hidden = G.opts.auto;  spec0 = T.route?.hub ? kartSpec(mySpec()) : mySpec(); others = []; battle = null; Object.assign(p, {s:T.mod(p.s), x:1.75, h:0, v:26, st:0, gear:2, sh:0, sp:100, slip:0, yaw:0}); p.vy = p.r = p.acc = p.lat = p.h0 = p.dr = 0; p.frontSpin = p.rearSpin = p.roll = p.pitch = p.rollRate = p.pitchRate = 0; p.tt = .4; p.km0 = G.km; p.nos = 1; p.nosOn = false; p.psi = 0; p.knock = 0; $('nos').hidden = !spec0.shot; setWeather(['clear','clear','hot','cloud','rain'][Math.floor(Math.random()*5)], !G.wins); if (!G.wins) setWeather('clear', true); mode = 'warm'; populate(0); show('drive'); release(); spawnT = 0; hunterT = 40; cool = 1.5; $('shifts').hidden = !G.opts.mt; $('mir').hidden = !G.opts.mirror; $('gas').hidden = G.opts.auto; $('talk').hidden = $('near').hidden = true;
  const r = RIVALS.find(r => available(G, r) && !G.beat[r.id] && !r.wander); if (r && encounter){
    // Leave room for the first pass in either lane.
    others = others.filter(e => T.diff(e.s, p.s) > 78);
    const rival = addRival(r, p.s + 34, p.v);
    rival.x = rival.tx = -1.75;
    rival.cruise = p.v;
    cool = 0;
    say('Flash to challenge. Stay ahead to drain their spirit.', 4);
  } else say('Look for returning rivals on the loop.', 4);
  audio(); }
function duel(r){ audio(); goDrive(false); others = others.filter(e => e.r !== r); p.v = 38; startBattle(addRival(r, p.s + 20, 38)); $('msg').hidden = true; }
function pause(){ if (mode !== 'drive' || paused) return; paused = true; release(); opts('mopts'); $('quit').disabled = !!battle; $('qmeet').hidden = !!lap || !!battle; $('quit').textContent = battle ? 'Finish the battle first' : 'Back to the garage'; $('menu').hidden = false; }
const OPTS = [['auto','Automatic gas'],['mt','Manual gears'],['help','Steering help'],['mirror','Rear mirror'],['snd','Sound'],['mph','Speed in mph'],['economy','Light graphics']];
function opts(id){ $(id).innerHTML = OPTS.map(([k,n]) => `<button class="opt" data-opt="${k}" aria-pressed="${!!G.opts[k]}"><span>${n}</span><b>${G.opts[k] ? 'On' : 'Off'}</b></button>`).join(''); }
document.addEventListener('click', e => { const b = e.target.closest('[data-opt]'); if (b){ const k = b.dataset.opt; G.opts[k] = !G.opts[k]; if(k==="economy"){ save(); opts(b.parentNode.id); return; } p.h0 = p.h; p.vy = p.r = 0; p.yaw = 0; save(); opts(b.parentNode.id); $('shifts').hidden = !G.opts.mt; $('mir').hidden = !G.opts.mirror; $('gas').hidden = G.opts.auto; if (k === 'snd' && G.opts.snd) audio(); } });
// the opening plays once over the live freeway, one panel per tap
let page = -1;
const chase = () => { others = []; const put = (car, d, x, tint, lit) => others.push({kind:'story', car, tint, s:T.mod(p.s + d), x, tx:x, v:44, cruise:44, hitT:0, think:99, brk:0, W:1.8, L:4.5, lit}); p.s = 420*T.ds; put('sable', 16, -1.75, hex(CAR.sable.paint)); put('thistle', 7, 1.75, hex(CAR.thistle.paint)); put('unit12', -4, 5.25, [.02,.021,.028], 1); put('unit07', -13, 1.75, [.02,.021,.028], 1); };
function story(i){ page = i; if (i >= STORY.length){ page = -1; G.seen = 1; $('story').hidden = true; save(); goDrive(); return; } const q = STORY[i]; if (!i){ show('story'); chase(); audio(); } $('simg').innerHTML = `<img src="art/${q.art}.webp" alt="${q.n}">`; $('sn').textContent = q.n; $('st').textContent = q.t; $('story').dataset.side = i%2; $('sgo').textContent = i === STORY.length-1 ? 'Drive' : 'Next'; if (i === 4) others = others.filter(e => e.car === 'sable'); }
$('sgo').onclick = () => story(page+1); $('sskip').onclick = () => story(99); $('sshow').onclick = () => { $('menu').hidden = true; paused = false; story(0); };
// attract mode: the game opens on your car driving the loop by itself. Any tap or key wakes it straight into driving
function wake(e){ if (mode !== 'title' || !$('load').hidden || !$('fail').hidden) return; if (e && e.preventDefault) e.preventDefault(); audio(); const v = p.v, x = p.x; G.seen = 1; goDrive(); p.v = clamp(v, 20, 40); p.x = x; for (const o of others) if (o.r && o.cruise) o.cruise = Math.max(o.cruise, p.v); save(); }
$('title').addEventListener('pointerup', wake); addEventListener('keydown', e => { if (mode === 'title' && !e.repeat && !e.metaKey && !e.ctrlKey) wake(e); });
$('go').onclick = () => { audio(); goDrive(); }; $('resume').onclick = () => { $('menu').hidden = true; paused = false; }; $('quit').onclick = goGarage; $('pull').onclick = $('gomeet').onclick = $('qmeet').onclick = () => { audio(); goMeet(); }; $('mtalk').onclick = () => { fr.said = fr.near; drawMeet(); }; $('mgo').onclick = () => { const r = lotRivals[fr.near]; if (r) duel(r); }; $('mcrew').onclick = () => { const id = lotRivals[fr.near].id; G.crew = G.crew.includes(id) ? G.crew.filter(q => q !== id) : [...G.crew, id].slice(0,3); save(); drawMeet(); }; $('mout').onclick = goGarage; $('mdrive').onclick = () => { audio(); goDrive(); p.s = PA + 60; };
document.querySelectorAll('.full').forEach(b => b.onclick = () => { const d = document; if (d.fullscreenElement) d.exitFullscreen(); else { const q = d.documentElement.requestFullscreen; q ? q.call(d.documentElement).then(() => screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape').catch(() => {})).catch(() => {}) : 0; } });
if (!document.documentElement.requestFullscreen) document.querySelectorAll('.full').forEach(b => b.hidden = true);

const zero100 = S => { let v = 0, t = 0; while (v < 27.78 && t < 30){ v += (Math.min(S.launch*S.mu*9.8*.8, S.P*.82/(S.m*Math.max(v,7))) - .6*S.cda*1.2*v*v/S.m)*.02; t += .02; } return t; };
const stats = (id, lv, st, vis) => { const S = spec(id, lv, st, vis); return [['Power', S.hp+' hp', S.hp/1050], ['Top speed', Math.round(Math.min(S.top*1.02, S.vmax)*3.6)+' km/h', (S.vmax*3.6-180)/250], ['0 to 100 km/h', zero100(S).toFixed(1)+' s', 1-zero100(S)/8], ['Grip', S.mu.toFixed(2)+' g', (S.mu-1.1)/1.1]]; };
const bars = a => `<dl class="stats">${a.map(([n,v,f]) => `<div><dt>${n}</dt><dd>${v}</dd><i><b style="width:${clamp(f*100,4,100)}%"></b></i></div>`).join('')}</dl>`;
const thumbs = {}; // small pictures of every car, drawn once
function thumb(id){ if (thumbs[id]) return thumbs[id]; if (!R) return ''; const cv = document.createElement('canvas'); cv.width = 264; cv.height = 200; const g = $('gl'), w = Math.min(g.width, 396), h = Math.round(w*200/264); if (g.height < h) return ''; window.__g.look(id, .72, 1.3, 8.3, [0,0,w,h]); cv.getContext('2d').drawImage(g, 0, g.height-h, w, h, 0, 0, 264, 200); return thumbs[id] = cv.toDataURL('image/jpeg', .85); }
let scanThumbs = true;
const refreshThumbs = () => { scanThumbs = true; };
$('panel').addEventListener('scroll', refreshThumbs, {passive:true});
addEventListener('resize', refreshThumbs);
function nextThumb(){
  if (!scanThumbs || mode !== 'garage' || tab !== 'cars') return;
  const panel = $('panel'), bounds = panel.getBoundingClientRect();
  const im = Array.from(panel.querySelectorAll('img[data-th]')).find(img => {
    const r = img.getBoundingClientRect();
    return r.bottom >= bounds.top && r.top <= bounds.bottom;
  });
  if (!im){ scanThumbs = false; return; }
  const u = thumb(im.dataset.th);
  if (u){ im.src = u; im.removeAttribute('data-th'); }
}
const boostText = o => { const a = psiOf(o.lv, o.st), b = safePsi(o.lv); return a.toFixed(1) + ' psi' + (a > b ? ', over the safe ' + b : ''); };
// DEV MODE MENU: this garage menu (Cars / Parts / Setup tabs) is for car R&D only. When Bayside Motors in the 369
// custom shop (hangar) is built, these menus move into that in-world shop. Keep car data in data.js / models.js, not here.
function draw(){
  refreshThumbs();
  $('gcp').textContent = cash(G.cp); document.querySelectorAll('[data-tab]').forEach(b => b.setAttribute('aria-selected', b.dataset.tab === tab)); const o = own(), n = leaders(G); let h = '';
  if (tab !== 'cars') view = G.car; $('gname').textContent = CAR[view].name;
  if (tab === 'cars') h = `<section class="sty"><h3>Inventory · ${Object.keys(G.owned).length} / ${CARS.length}</h3>
    <p>${n} crew leaders beaten · ${n>=3?'All upgrade stages open':n?'Beat 3 leaders for stage 4':'Beat 1 leader for stage 3'}</p>
    <div>${Object.keys(G.owned).map(id=>`<button data-act="use" data-id="${id}" aria-pressed="${id===G.car}">${CAR[id].name}</button>`).join('')}</div></section>` + CARS.map(c => { const w = G.owned[c.id], cur = c.id === G.car; return `<article class="car" data-view="${c.id}" ${view === c.id ? 'data-sel' : ''}><img alt="" ${thumbs[c.id] ? `src="${thumbs[c.id]}"` : `data-th="${c.id}"`}><div><h3>${c.name}</h3><p>${PLATFORM[c.drive]}</p><p>${c.note}</p>${view === c.id ? bars(stats(c.id, w ? w.lv : {}, w ? w.st : {}, w ? w.vis : {})) : ''}<button data-act="${w ? 'use' : 'buy'}" data-id="${c.id}" ${cur || (!w && G.cp < c.price) ? 'disabled' : ''}>${cur ? 'Driving this one' : w ? 'Drive this one' : G.cp < c.price ? cash(c.price) + ', not enough yet' : 'Buy for ' + cash(c.price)}</button></div></article>`; }).join('');
  if (tab === 'parts') h = (ENG[G.car] ? `<img class="eng" src="art/engine_${ENG[G.car]}.webp" alt="Engine bay">` : '') + `<canvas id="dyno" aria-label="Power curve, stock against now"></canvas>${bars(stats(G.car, o.lv, o.st, o.vis))}` + (DEMO.on ? `<div class="part"><div><h3>Max this car</h3><p>Every part to the top level, free. Demo only, for testing the handling.</p></div><button data-act="maxall" ${PARTS.every(q => (o.lv[q.id]||0) > 3) ? 'disabled' : ''}>${PARTS.every(q => (o.lv[q.id]||0) > 3) ? 'Maxed' : 'Max it'}</button></div>` : '') + PARTS.map(q => { const l = o.lv[q.id]||0, {cost:c,lock} = Garage.quote(q,CAR[G.car],l,n,perk('parts')); return `<div class="part"><div><h3>${q.name}</h3><p>${q.id === 'nos' ? (l < 4 ? 'Next: ' + NOS[l+1].n : NOS[4].n) + '. ' + q.fx : q.fx}</p>${Garage.gain(G.car,o,q)}<i class="pips">${[0,1,2,3].map(k => `<b ${k < l ? 'data-on' : ''}></b>`).join('')}</i></div><button data-act="part" data-id="${q.id}" ${l > 3 || lock || G.cp < c ? 'disabled' : ''}>${l > 3 ? 'Maxed' : lock ? `Beat ${PART_GATE[l]} leader${PART_GATE[l] > 1 ? 's' : ''}` : cash(c)}</button></div>`; }).join('');
  if (tab === 'setup') h = `<canvas id="dyno" aria-label="Power curve, stock against now"></canvas><div id="sst">${Garage.telemetry(mySpec())}${bars(stats(G.car, o.lv, o.st, o.vis))}</div>` + Garage.rows(o.vis) + Garage.stance(o.vis) + SETUP.filter(q => !q.drive || CAR[G.car].drive === q.drive).map(q => `<label class="set" for="s-${q.id}"><span>${q.name}<output>${setupText(q.id, o)}</output></span><input type="range" id="s-${q.id}" data-set="${q.id}" min="-5" max="5" step="1" value="${o.st[q.id]||0}"><small><span>${q.lo}</span><span>${q.hi}</span></small></label>`).join('') + `<section class="sty"><h3>Turbo</h3><div>${TURBO.map(([n],i) => `<button data-act="vis" data-id="turbo" data-v="${i}" aria-pressed="${((o.vis||{}).turbo||0) === i}">${n}</button>`).join('')}</div><p>${TURBO[(o.vis||{}).turbo||0][1]}</p></section><section class="sty"><h3>Nitrous jet</h3><div>${NOS.map((q,i) => `<button data-act="vis" data-id="jet" data-v="${i}" ${i > (o.lv.nos||0) ? 'disabled' : ''} aria-pressed="${spec(G.car,o.lv,o.st,o.vis).shot === i}">${q.n}</button>`).join('')}</div><p>${o.lv.nos ? 'A bigger shot empties the bottle sooner. Winning a battle refills half.' : 'Buy a nitrous kit in Parts first.'}</p></section>` + '<button data-act="reset" class="quiet">Reset to factory</button>';
  if (tab === 'style'){ const v = o.vis = o.vis||{}, real = !!((v.body && realModel('kestrel')) || realModel(G.car)); h = `<div id="styleStats">${bars(stats(G.car, o.lv, o.st, v))}</div>` + `<h3>Paint</h3><div class="paints">${PAINTS.map(c => `<button data-act="paint" data-id="${c}" style="background:${c}" aria-label="Paint ${c}" aria-pressed="${o.paint === c}"></button>`).join('')}</div><h3>Mix your own</h3>${(mixed = hsvOf(o.paint), MIX).map(([n,m],i) => `<label class="mixs">${n}<input type="range" min="0" max="${m}" value="${mixed[i]}" data-mix="${i}" aria-label="Paint ${n.toLowerCase()}" style="background:${mixBar(i,mixed)}"></label>`).join('')}` +
    STYLE.filter(q => !real || !['kit','wing','hood','liv'].includes(q.id)).map(q => `${q.id==='face'?`<div class="cluster" style="background:${Garage.face(v)};color:${Garage.light(v)}">8 × 1000</div>`:''}<section class="sty"><h3>${q.name}</h3><div>${q.opts.map(([n,t],i) => `<button data-act="vis" data-id="${q.id}" data-v="${i}" aria-pressed="${(v[q.id]||0) === i}">${n}</button>`).join('')}</div><p>${q.opts[v[q.id]||0][1]}</p></section>`).join('') +
    (real ? '' : `<section class="sty"><h3>Second color</h3><div class="paints">${['#111318','#f4f4f0','#e5202e','#ffc21f','#1f6fe0','#12a87a'].map(c => `<button data-act="acc" data-id="${c}" style="background:${c}" aria-label="Second color ${c}" aria-pressed="${v.acc === c}"></button>`).join('')}</div></section>`) + `<section class="sty"><h3>Wheel color</h3><div>${[['rimc','All four'], ...RIMS4].map(([k,n]) => `<button data-act="rimpick" data-id="${k}" aria-pressed="${rimPick === k}"${v[k] || v.rimc ? ` style="border-bottom:5px solid ${v[k] || v.rimc}"` : ''}>${n}</button>`).join('')}</div><div class="paints">${RIMC.map(c => `<button data-act="rimc" data-id="${c}" style="background:${c}" aria-label="Wheel color ${c}" aria-pressed="${(v[rimPick] || v.rimc) === c}"></button>`).join('')}</div><p>${rimPick === 'rimc' ? 'Colors every wheel at once.' : 'Only this wheel changes.'}</p></section>` +
    Garage.rows(v) + Garage.stance(v) + '<p>Lower is sharper but rides rough. Nose lower than the tail turns in quicker. Tail lower is calmer. A little camber helps turn-in, too much costs grip. Wider wheels and a wider track add grip.</p>'; }
  if (tab === 'crew'){ const can = RIVALS.filter(r => r.who && r.who.perk); h = `<label class="tname" for="team">Crew name<input id="team" maxlength="18" value="${esc(G.team)}" autocomplete="off"></label><p>Bayside is home. Beat every region’s crew, one leader at a time. Three drivers can ride with you, and each one helps in their own way.</p><ol class="regions">${TEAMS.map((t,i) => !RIVALS.some(r => r.team === i && main(r)) ? '' : `<li ${G.beat[`t${i}L`] ? 'data-won' : ''} style="--c:${t.color};background-image:linear-gradient(90deg,#0a0713ee 20%,#0a071366),url(art/region${REGION_ART[i]}.webp)"><b>${t.region}</b> ${G.beat[`t${i}L`] ? 'taken' : RIVALS.filter(r => r.team === i && main(r) && G.beat[r.id]).length + ' of ' + RIVALS.filter(r => r.team === i && main(r)).length + ' beaten'}</li>`).join('')}</ol>` + can.map(r => { const b = G.beat[r.id], c = G.crew.includes(r.id); return `<article class="drv" ${b ? '' : 'data-lock'}>${pic(r, b ? 'laugh' : 'smirk')}<div><h3>${r.who.n}</h3><small>${r.who.role}. ${PERKS[r.who.perk]}</small><p>${r.who.bio}</p><button data-act="crew" data-id="${r.id}" ${!b || (!c && G.crew.length > 2) ? 'disabled' : ''}>${!b ? 'Beat them first' : c ? 'Riding with you. Bench' : G.crew.length > 2 ? 'Crew is full' : 'Add to crew'}</button></div></article>`; }).join(''); }
  if (tab === 'crew') h = Wardrobe.menu(G) + h;
  if (tab === 'rivals') h = Championship.menu(G.series) + `<section class="sty"><h3>Time trials · One lap</h3><p>Each region is one circuit. Its shorter tracks reuse the same roads, and every track also runs in reverse.</p>
    ${[...new Set(Object.values(T.routes).map(r => r.region))].map(region => `<h4>${region}</h4><div>${Object.values(T.routes).filter(r => r.region === region).map(r => `<button style="min-height:44px" data-act="lap" data-id="${r.id}">${r.name} · ${G.best[r.id]?G.best[r.id].toFixed(2)+' s':'Start'}</button>`).join('')}</div>`).join('')}
    </section><p>${RIVALS.filter(r => main(r) && G.beat[r.id]).length} of ${RIVALS.filter(main).length} beaten. ${G.wins} wins, ${G.losses} losses, ${Math.round(G.km)} km driven.</p>` + TEAMS.map((t,i) => !RIVALS.some(r => r.team === i && main(r)) ? '' : `<section class="team"><h3 style="--c:${t.color}">${t.region}: ${t.name}</h3>${RIVALS.filter(r => r.team === i && main(r)).map(row).join('')}</section>`).join('') + `<section class="team"><h3 style="--c:#e9e4d4">Wanderers</h3>${RIVALS.filter(r => r.wander && main(r)).map(row).join('')}</section>`;
  if (tab === 'options'){ h = '<div id="gopts"></div><p>The game saves by itself in this browser. To move your save, copy this code and load it on the other device.</p><textarea id="code" rows="3" spellcheck="false" aria-label="Save code">' + btoa(unescape(encodeURIComponent(JSON.stringify(G)))) + '</textarea><div class="row"><button data-act="copy">Copy code</button><button data-act="load">Load code</button></div><p class="keys">Keyboard: arrows or WASD to drive, Space to flash, C for camera, Z and X to shift, P to pause.</p><button data-act="wipe" class="quiet">Erase my save</button>'; }
  $('panel').innerHTML = h; if (tab === 'options') opts('gopts'); dyno();
}
const ENG = {sable:'fastback', thistle:'rotary'}, REGION_ART = [1,6,7,3,4,2,5,0];
const fmt = v => v > 0 ? '+'+v : ''+v;
const setupText = (id, o) => {
  if (id === 'boost') return boostText(o);
  const s = mySpec();
  if (id === 'damping') return s.damping.toFixed(2)+' × critical';
  if (id === 'frontTorque') return Math.round(s.frontShare*100)+':'+Math.round((1-s.frontShare)*100)+' F:R';
  if (/^gear[1-6]$/.test(id)) return Math.round(s.gears[+id.slice(4)-1]*3.6)+' km/h';
  return fmt(o.st[id]||0);
};
const row = r => { const a = available(G, r), b = G.beat[r.id]; return `<div class="riv" ${b ? 'data-beat' : a ? '' : 'data-lock'}><div><b>${a || b ? r.name : 'Unknown'}</b><small>${r.leader ? 'Leader. ' : ''}${a || b ? CAR[r.car].name + ', ' + MOODS[r.mood].label.toLowerCase() : r.req || (r.leader ? 'Beat the four members' : 'Beat the team before')}</small></div>${a ? `<button data-act="duel" data-id="${r.id}" aria-label="${b?'Rematch':'Challenge'} ${esc(r.name)}">${b?'Rematch':'Challenge'}</button>` : `<span>${b?'Beaten':'Hidden'}</span>`}</div>`; };
function dyno(){ const c = $('dyno'); if (!c) return; const w = c.clientWidth, h = c.clientHeight, d = Math.min(devicePixelRatio||1, 2), x = c.getContext('2d'); c.width = w*d; c.height = h*d; x.scale(d,d); const o = own(), A = spec(G.car,{},{}), B = spec(G.car, o.lv, o.st, o.vis), mx = Math.max(A.hp, B.hp)*1.16; x.font = '600 14px "Barlow Condensed","Arial Narrow",sans-serif';
  const L = 38, W = w-L-8, H = h-30; x.strokeStyle = 'rgba(185,162,232,.2)'; x.fillStyle = '#b9a9d6'; x.textAlign = 'right'; const st = mx > 700 ? 250 : mx > 320 ? 100 : 50; for (let v = 0; v < mx; v += st){ const y = 8+H*(1-v/mx); x.beginPath(); x.moveTo(L,y); x.lineTo(L+W,y); x.stroke(); x.fillText(v, L-6, y+4); } x.textAlign = 'center'; for (const r of [2,4,6]) x.fillText(r+',000', L+W*(r-1)/7, h-5); x.textAlign = 'right'; x.fillText('8,000 rpm', L+W, h-5);
  const line = (S,col,wd) => { x.strokeStyle = col; x.lineWidth = wd; x.beginPath(); for (let i = 0; i <= 60; i++){ const f = 1/8 + i/60*7/8, px = L+W*i/60, py = 8+H*(1-S.hp*powerAt(f,S.low)/mx); i ? x.lineTo(px,py) : x.moveTo(px,py); } x.stroke(); }; line(A,'#7a6b98',2); line(B,'#ff3b4a',4); x.textAlign = 'left'; x.fillStyle = '#ff5a67'; x.fillText('Now '+B.hp+' hp', L+8, 22); x.fillStyle = '#b9a9d6'; x.fillText('Stock '+A.hp+' hp', L+8, 40); }
$('tabs').addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (b){ tab = b.dataset.tab; if (['parts','setup','style'].includes(tab)) view = G.car; draw(); $('panel').scrollTop = 0; } });
$('panel').addEventListener('click', e => { const b = e.target.closest('[data-act]'), v = e.target.closest('[data-view]'); const keep = $('panel').scrollTop;
  if (b){ const id = b.dataset.id, a = b.dataset.act; if (a === 'use' && G.owned[id]) G.car = view = id; if (a === 'buy' && !G.owned[id] && CAR[id] && G.cp >= CAR[id].price){ G.cp -= CAR[id].price; G.owned[id] = {lv:{},st:{},paint:CAR[id].paint}; G.car = view = id; } if (a === 'part') Garage.install(G,id,perk('parts')); if (a === 'maxall' && DEMO.on) PARTS.forEach(q => own().lv[q.id] = 4); if (a === 'paint') own().paint = id; if (a === 'vis') (own().vis = own().vis||{})[id] = +b.dataset.v; if (a === 'acc') (own().vis = own().vis||{}).acc = id; if (a === 'rimpick'){ rimPick = id; const q = RIMS4.find(q => q[0] === id); if (q){ orbit.a = q[3]*(q[2] === 'front' ? 1.1 : 2.05); orbit.v = 0; orbit.idle = 0; } } if (a === 'rimc'){ const v = own().vis = own().vis||{}; v[rimPick] = id; if (rimPick === 'rimc') for (const q of RIMS4) delete v[q[0]]; }
    if (a === 'wardrobe') Wardrobe.act(G,id);
    if (a === 'event'){ if (Championship.canStart(G.series,id)) startLap(id,true); return; }
    if (a === 'lap'){ startLap(id); return; }
    if (a === 'crew') G.crew = G.crew.includes(id) ? G.crew.filter(q => q !== id) : [...G.crew, id].slice(0,3); if (a === 'duel'){ const r = RIVALS.find(r => r.id === id); if (r && available(G,r)){ save(); duel(r); } return; }
    if (a === 'copy'){ const t = $('code'); t.select(); const ok = () => b.textContent = 'Copied', no = () => { try { document.execCommand('copy') ? ok() : b.textContent = 'Selected, copy it'; } catch (e) { b.textContent = 'Selected, copy it'; } }; navigator.clipboard ? navigator.clipboard.writeText(t.value).then(ok, no) : no(); return; }
    if (a === 'load'){ let done = false; try { done = merge(JSON.parse(decodeURIComponent(escape(atob($('code').value.trim()))))); } catch (e) {} if (!done){ b.textContent = 'That code does not work'; return; } view = G.car; } if (a === 'reset') own().st = {};
    if (a === 'wipe'){ if (b.dataset.sure){ G = fresh(); view = G.car; } else { b.dataset.sure = 1; b.textContent = 'Tap again to erase everything'; return; } } save(); draw(); $('panel').scrollTop = keep; }
  else if (v && v.dataset.view !== view){ view = v.dataset.view; draw(); $('panel').scrollTop = keep; } });
$('panel').addEventListener('input', e => { const k = e.target.dataset.set; if (k){ own().st[k] = +e.target.value; e.target.previousElementSibling.querySelector('output').textContent = setupText(k, own()); if (k === 'final') for (const el of document.querySelectorAll('[data-set^=gear]')) el.previousElementSibling.querySelector('output').textContent = setupText(el.dataset.set, own()); $('sst').innerHTML = Garage.telemetry(mySpec()) + bars(stats(G.car, own().lv, own().st, own().vis)); dyno(); save(); } if (e.target.dataset.et){
    const key=e.target.dataset.et, v=own().vis;
    v[key]=+e.target.value;
    e.target.parentElement.querySelector('output').textContent=Garage.offset(v,key)+' mm';
    save();
  }
  if (e.target.dataset.vis){
    (own().vis = own().vis || {})[e.target.dataset.vis]=+e.target.value;
    if ($('styleStats')) $('styleStats').innerHTML=bars(stats(G.car,own().lv,own().st,own().vis)); e.target.previousElementSibling.querySelector('output').textContent = (Garage.show[e.target.dataset.vis] || String)(+e.target.value); save(); } if (e.target.id === 'team'){ G.team = e.target.value.slice(0,18) || 'My Crew'; save(); } if (e.target.dataset.mix){ const a = [...document.querySelectorAll('[data-mix]')]; mixed = a.map(q => +q.value); if (e.target.dataset.mix === '0'){ if (mixed[1] < 15) a[1].value = mixed[1] = 85; if (mixed[2] < 15) a[2].value = mixed[2] = 80; } own().paint = hexOf(...mixed); a.forEach((q,i) => q.style.background = mixBar(i, mixed)); document.querySelectorAll('[data-act=paint]').forEach(q => q.setAttribute('aria-pressed', q.dataset.id === own().paint)); save(); } });

// ---------- main loop ----------
let last = 0, acc = 0, avg = 16;
let elapsed = 0, samples = 0;
function background(){
  release();
  if (mode === 'drive') pause();
  if (mode !== 'title') save();
  sound();
  last = acc = elapsed = samples = 0;
}
addEventListener('pagehide', background);
document.addEventListener('visibilitychange', () => { if (document.hidden) background(); });
addEventListener('orientationchange', release);
function stopRendering(error){
  metrics.stopped = true;
  background();
  warn('Graphics stopped. Reload to continue from saved progress.');
  console.error(error);
}
$('gl').addEventListener('webglcontextlost', () => stopRendering('WebGL context lost'));
function frame(t){
  if (metrics.stopped) return;
  try { updateFrame(t); } catch (error){ stopRendering(error); return; }
  requestAnimationFrame(frame);
}
function updateFrame(t){
  if (window.__hold || document.hidden){ last = 0; return; }
  if (!last){ last = t; return; }
  const raw = t - last;
  const interval = mode === 'drive' && !paused ? 1000/60 : 1000/30;
  if (mobile && raw < interval - 1) return;
  last = t;
  const dt = clamp(raw/1000, 0, .05);
  if (mode === 'drive' && !paused && raw > 0){
    metrics.frames++;
    if (raw > 33.34) metrics.over33ms++;
    metrics.worstMs = Math.max(metrics.worstMs, raw);
    elapsed += raw;
    samples++;
    if (elapsed >= 1000){
      metrics.fps = Math.round(samples*1000/elapsed);
      elapsed = samples = 0;
    }
  }
  if (!mobile || interval < 20) avg = avg*.96 + Math.min(raw, 100)*.04;
  if (++slow > 90){
    slow = 0;
    const ceiling = mobile ? .75 : 1;
    if (avg > (mobile ? 19 : 24)) scale = Math.max(.5, scale - .12);
    else if (avg < 17.4) scale = Math.min(ceiling, scale + .06);
  }
  if (mode === 'meet'){ time += dt; meetStep(Math.min(dt, .05)); } else if (mode === 'garage'){ time += dt; orbitTick(dt); } else if (!paused){ acc += dt; while (acc > 1/120){ step(1/120); acc -= 1/120; if (paused) { acc = 0; break; } } timers(dt); }
  nextThumb(); if (mode !== 'drive' && mode !== 'story' && warm.length && slow%4 === 0) meshes[warm.shift()]; render(); if (mode === 'drive'){ drawHud(); hudDom(); } sound(); }
function timers(dt){ if (talk.t > 0 && (talk.t -= dt) <= 0) $('talk').hidden = true; if (say.t > 0 && (say.t -= dt) <= 0) $('msg').hidden = true; if (!(say.t > 0) && news.length) say(news.shift(), 3.5); }
function boot(d){ restore(d?.g); bunnyOnce(); pokeOnce(); spec0 = mySpec(); view = G.car;
  try { initGL(); } catch (e) { $('fail').hidden = false; console.error(e); return; }
  loadModels(); stock(); mode = 'warm'; populate(0); show('title'); $('load').hidden = true; requestAnimationFrame(t => { last = t; frame(t); }); }
window.__g = {get lap(){return lap}, goGarage, wake, release, meetStep, fr, lotCar, get lotRivals(){ return lotRivals; },get diagnostics(){ return {...metrics, scale}; }, p, inp, goMeet, moveLot, look(id,a,y,d,vp,vis){ if (vis) (G.owned[id] = {lv:{},st:{},paint:CAR[id].paint}).vis = vis; const mm = vis ? myMesh(id) : meshes[id], O=[0,500,0]; R.gl.disable(R.gl.SCISSOR_TEST); R.env.tod=1;R.env.wet=0; R.begin({eye:[Math.sin(a)*d,500+y,Math.cos(a)*d],at:[0,500.55,0],fov:.5,tun:0,show:1,hp:[0,-99,0]},vp,60); R.draw(garage,basis([1,0,0],[0,1,0],[0,0,1],O),{cs:T.lamp*.45,tint:[1,1,1]}); drawCar(mm,null,{p:O,a:0,g:0},0,{tint:PATROL.includes(id)?[.02,.021,.028]:hex(CAR[id]?CAR[id].paint:NPC[id][0]),cs:20,steer:0},0); R.flush(true); }, wx, setWeather, meet, merge, duel, set time(v){time=v}, get G(){return G}, set G(v){G=v}, get others(){return others}, POLICE, pursuit, get battle(){return battle}, step, startBattle, addRival, goDrive, goGarage, render, draw, set tab(v){tab=v}, get mode(){return mode}, set paused(v){paused=v}, respec(){spec0=mySpec()}, timers, hudDom, drawHud};
window.claude?.hot?.snapshot?.(() => ({g:G})); window.claude?.hot?.ready ? window.claude.hot.ready(boot) : boot(window.claude?.hot?.data ?? {});
})();
