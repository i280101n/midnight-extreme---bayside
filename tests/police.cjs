// Bayside Highway Patrol pursuit: spotted when speeding, lost by pulling clear, fine when boxed in.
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
vm.runInContext('let seed=42; Math.random=()=> (seed=seed*16807%2147483647)/2147483647',c);
const g = c.__g;
const run = js => vm.runInContext(js,c);
function action(act,id,misc={}) {
  const button = {dataset:{act,id,...misc}};
  element('panel').listeners.click[0]({target:{closest:s=>s==='[data-act]' ? button : null}});
}
function selectTab(tab) {
  const button={dataset:{tab}};
  element('tabs').listeners.click[0]({target:{closest:()=>button}});
}
g.G.opts.snd=false;
const cop = s => ({kind:'traffic', truck:false, cop:true, car:'unit12', tint:[0,0,0], s, x:1.75, tx:1.75, v:25, cruise:25, hitT:0, think:9, brk:0, W:1.96, L:5.25});
g.goDrive(false,'bay');
run('mode="drive"');
g.others.length = 0;
g.p.s = 2000; g.p.v = 20; g.p.x = 1.75;
let e = cop(1940); g.others.push(e);
for (let i=0;i<30;i++) g.step(1/120);
assert(!e.chase, 'no chase under the limit');
g.p.v = g.POLICE.limit + 8;
for (let i=0;i<30;i++) g.step(1/120);
assert(e.chase && e.lit, 'speeding starts a chase');
const bank = g.G.cp;
e.s = g.p.s - g.POLICE.lose - 20;
g.pursuit(e, -(g.POLICE.lose+20), 1/120);
assert(e.gone && !e.chase && g.G.cp === bank + g.POLICE.reward, 'escape pays out');
g.p.v = 0; e = cop(g.p.s - 3); e.chase = true; e.lit = true; e.x = g.p.x; g.others.push(e);
for (let i=0;i<300 && !e.gone;i++) g.pursuit(e, -3, 1/120);
assert(e.gone && g.G.cp === bank + g.POLICE.reward - g.POLICE.fine, 'boxed in at low speed is a fine');
g.goDrive(false,'hub-sf'); e = cop(g.p.s-40); e.chase = true; g.pursuit(e, -40, 1/120); assert(!e.chase, 'no police in home bases');
console.log('PASS police pursuit: spotted when speeding, escape reward, fine, none in home bases');
