/* Test the actual control handlers with mocked DOM events, not WebGL/browser layout. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

class Target {
  constructor() { this.handlers = new Map(); this.dataset = {}; this.style = {}; }
  addEventListener(type, callback) {
    const handlers = this.handlers.get(type) || [];
    handlers.push(callback); this.handlers.set(type, handlers);
  }
  emit(type, props = {}) {
    for (const callback of this.handlers.get(type) || [])
      callback({ preventDefault() {}, ...props });
  }
  // Simulate browsers where capture is unavailable or fails.
  setPointerCapture() { throw new Error('capture unavailable'); }
}
const elements = new Map(), globalEvents = new Target(), document = new Target();
const $ = id => { if (!elements.has(id)) elements.set(id, new Target()); return elements.get(id); };
document.querySelectorAll = () => [...elements.values()].filter(el => 'down' in el.dataset);
const inp = { gas:0, steer:0, brake:0 }, G = {opts:{auto:false,help:false,mt:true}};
const p = {v:30,gear:2,sh:0};
const context = vm.createContext({
  $, document, inp, G, p, mode:'drive', paused:false,
  spec0:{gears:[20,40,60,80,100,120],shift:.25},
  clamp:(n,lo,hi) => Math.max(lo, Math.min(n,hi)),
  audio() {}, flash() {}, save() {}, pause() { context.paused = true; },
  addEventListener:globalEvents.addEventListener.bind(globalEvents)
});
const code = fs.readFileSync('development/game.js','utf8');
const controlsSection = code.split('// ---------- controls ----------')[1].split('// ---------- sound ----------')[0];
assert(controlsSection.trim().length > 0);
const {controls,release} = vm.runInContext(controlsSection+'\n({controls,release})',context);
const pointer = (target,type,id,x=0) => target.emit(type,{pointerId:id,clientX:x});

pointer($('gas'),'pointerdown',1); pointer($('pad'),'pointerdown',2,100);
pointer(globalEvents,'pointermove',2,177);
controls();
assert.equal(inp.gas,1);
assert.equal(inp.steer,1,'Steering should continue outside pad if capture fails');
pointer(globalEvents,'pointerup',1);
controls();
assert.equal(inp.gas,0,'Release outside gas button must clear throttle');
assert.equal(inp.steer,1,'Other finger must retain steering');
pointer(globalEvents,'pointercancel',2);
controls();
assert.equal(inp.steer,0);
assert.equal($('knob').style.transform,'');

pointer($('gas'),'pointerdown',3); pointer($('gas'),'pointerdown',4);
pointer(globalEvents,'pointerup',4);
controls(); assert.equal(inp.gas,1,'Non-owner release must not clear pedal');
pointer($('gas'),'lostpointercapture',3);
controls(); assert.equal(inp.gas,0);

pointer($('gas'),'pointerdown',5); pointer($('brake'),'pointerdown',6);
controls(); assert.equal(inp.brake,1); assert.equal(inp.gas,0);
pointer(globalEvents,'pointercancel',6);
controls(); assert.equal(inp.brake,0); assert.equal(inp.gas,1);
pointer($('pad'),'pointerdown',7,100); pointer(globalEvents,'pointermove',7,0);
controls(); assert.equal(inp.steer,-1);
release();
assert.equal(inp.steer,0); assert.equal(inp.gas,0); assert.equal(inp.brake,0);
assert.equal($('gas').dataset.down,undefined);

context.paused = true;
pointer($('gas'),'pointerdown',8); pointer($('pad'),'pointerdown',9,100);
pointer(globalEvents,'pointermove',9,177);
context.paused = false; controls();
assert.equal(inp.gas,0,'Pause overlay must not queue pedal input');
assert.equal(inp.steer,0);
context.mode = 'garage';
pointer($('up'),'pointerdown',10); assert.equal(p.gear,2);
context.mode = 'drive';
pointer($('up'),'pointerdown',10); assert.equal(p.gear,3);

console.log('PASS mocked multitouch, failed capture fallback, pointer ownership, cancellation, pause and manual shifts');
