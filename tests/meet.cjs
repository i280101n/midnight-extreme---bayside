// Deterministic integration test using the actual app scripts and event handlers.
// DOM and canvas calls are stubbed, so this does NOT certify WebGL or touch hardware.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const noop = () => {};
const elements = new Map();
const memory = new Map();
const canvas = new Proxy({}, {get:()=>noop});
function element(id) {
  if (!elements.has(id)) elements.set(id, {
    id, innerHTML:'', style:{}, dataset:{}, hidden:false, listeners:{},
    insertAdjacentHTML:noop, scrollTop:0, clientWidth:300, clientHeight:200,
    addEventListener(type,fn){ (this.listeners[type] ??= []).push(fn); },
    querySelectorAll:()=>[], setAttribute:noop, getContext:()=>canvas
  });
  return elements.get(id);
}
const dom = {
  body:element('body'), documentElement:element('html'),
  getElementById:element, querySelectorAll:()=>[], addEventListener:noop
};
const c = {
  console, document:dom, navigator:{}, matchMedia:()=>({matches:false}), devicePixelRatio:1,
  addEventListener:noop, setTimeout:noop,
  localStorage:{getItem:k=>memory.get(k)||null,setItem:(k,v)=>memory.set(k,v)},
  claude:{hot:{ready:noop}} // Suppress renderer boot only; actual simulation below.
};
c.window = c;
vm.createContext(c);
for (const file of ['cars.js','data.js','faces.js','engine.js','garage.js','championship.js','wardrobe.js','game.js'])
  vm.runInContext(fs.readFileSync('development/'+file,'utf8'),c,{filename:file});
const g = c.__g, run = js => vm.runInContext(js, c);
const press = id => element(id).listeners.pointerdown[0]({preventDefault(){}, pointerId:7});
const steps = (n, f) => { for (let i = 0; i < n; i++){ f && f(); g.meetStep(1/60); } };
// The roof meet is an open lot: you drive your own car; parked rivals stand by their cars.
g.G.opts.auto = true;
g.goMeet();
assert.equal(g.mode, 'meet');
assert.equal(element('play').hidden, false, 'driving controls show in the meet');
assert.equal(element('gas').hidden, false, 'gas pedal shows in the meet even with automatic gas');
assert.equal(element('mchip').hidden, true, 'no prompt until you stop by a driver');
assert(g.lotRivals.length >= 1, 'rivals park at the meet');
steps(240);
assert(Math.abs(g.fr.v) < .05, 'car coasts to a stop without gas (auto gas ignored here)');
const x0 = g.fr.x; press('gas'); steps(120); g.release();
assert(g.fr.x > x0 + 8 && g.fr.v > 6 && g.fr.v <= 10.01, 'gas drives you along the aisle at parking-lot speed');
press('brake'); steps(180); assert(g.fr.v < 0, 'holding brake when stopped backs up'); g.release(); steps(240);
// walls hold you in
Object.assign(g.fr, {x:30, z:-.4, a:Math.PI/2, v:9}); steps(200); assert(g.fr.x <= 32.31, 'lot wall stops the car');
// parked cars are solid
const c0 = g.lotCar(0); Object.assign(g.fr, {x:c0.x, z:c0.z - 6, a:0, v:8}); steps(120);
assert(Math.abs(g.fr.z - c0.z) > 2.3 + 1.2 - .05 || Math.abs(g.fr.x - c0.x) > 1.5, 'you cannot drive through a parked car');
// roll up to the first driver and stop: a small prompt appears with their name
Object.assign(g.fr, {x:c0.fx, z:c0.fz + (c0.z > 0 ? -3 : 3), v:0}); steps(30);
assert.equal(g.fr.near, 0); assert.equal(element('mchip').hidden, false); assert.equal(element('mhint').hidden, true);
const r = g.lotRivals[0]; assert.equal(element('mname').textContent, r.who ? r.who.n : r.name);
assert.equal(element('msay').hidden, true); element('mtalk').onclick(); assert.equal(element('msay').hidden, false, 'Talk shows their line');
// drive away fast: the prompt goes
Object.assign(g.fr, {x:-27, z:-.4, a:Math.PI/2, v:0}); steps(10); assert.equal(element('mchip').hidden, true);
// Race from the prompt starts a duel on the freeway
Object.assign(g.fr, {x:c0.fx, z:c0.fz + (c0.z > 0 ? -3 : 3), v:0}); steps(10); element('mgo').onclick();
assert.equal(g.mode, 'drive'); assert(g.others.some(e => e.r === r), 'the rival you raced is on the freeway');
assert.equal(element('gas').hidden, true, 'automatic gas hides the pedal again on the freeway');
console.log('meet: open lot PASS', g.lotRivals.length, 'drivers parked');
