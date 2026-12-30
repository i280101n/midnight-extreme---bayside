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
function input(id,value) {
  const out={};
  const target={dataset:{set:id},value,previousElementSibling:{querySelector:()=>out}};
  element('panel').listeners.input[0]({target});
  return out.textContent;
}
g.G.opts.snd=false;
g.goGarage();
assert.equal(g.G.cp,2500);
action('buy','fox50');
assert.equal(g.G.car,'fox50');
assert.equal(g.G.cp,2500); // Free demo car
action('use','sable');
assert.equal(g.G.car,'sable');
selectTab('rivals');
assert.match(element('panel').innerHTML,/data-act="duel" data-id="t0m0"/);
assert.doesNotMatch(element('panel').innerHTML,/data-act="duel" data-id="t0L"/);
action('duel','t0L');
assert.equal(g.battle,null,'Locked rival remains unavailable');
action('duel','t0m0');
assert.equal(g.mode,'drive');
assert.equal(g.battle.e.r.id,'t0m0');
const close = won => {
  const e=g.battle.e;
  for(let i=0;i<4200 && g.battle;i++){
    e.s=g.p.s+(won?-150:150);
    g.step(1/120);
  }
  assert.equal(g.battle,null,'SP battle resolved');
};
close(false);
assert.equal(g.G.losses,1);
assert.equal(g.G.cp,2600);
assert.equal(g.G.tries.t0m0,1);
g.goGarage();
action('duel','t0m0');
close(true);
assert.equal(g.G.wins,1);
assert.equal(g.G.beat.t0m0,1);
assert(g.G.cp>=4100,'Won base reward and possible SP bonus');
g.goGarage();
selectTab('parts');
const oldCP=g.G.cp;
action('part','engine');
assert.equal(g.G.cp,oldCP-1800);
assert.equal(g.G.owned.sable.lv.engine,1);
selectTab('setup');
assert.match(element('panel').innerHTML,/id="s-damping"/);
assert.match(element('panel').innerHTML,/id="s-gear6"/);
assert.doesNotMatch(element('panel').innerHTML,/id="s-frontTorque"/);
const old=run("spec('sable',__g.G.owned.sable.lv)");
assert.equal(input('damping',-5),'0.45 × critical');
assert.match(input('gear1',5),/km\/h/);
const tuned=run("spec('sable',__g.G.owned.sable.lv,__g.G.owned.sable.st)");
assert.equal(tuned.damping,.45);
assert(tuned.gears[0]>old.gears[0]);
assert.equal(g.G.owned.sable.st.gear1,5);
const snapshot=JSON.parse(memory.get('bayline1'));
assert.equal(snapshot.owned.sable.st.damping,-5);
assert.equal(snapshot.owned.sable.st.gear1,5);
g.merge(snapshot);
assert.equal(g.G.owned.sable.st.gear1,5);
selectTab('rivals');
assert.match(element('panel').innerHTML,/aria-label="Rematch Hannah"/);
action('duel','t0m0');
close(true);
assert.equal(g.G.wins,2);
assert(g.G.cp>oldCP-1800);
g.goGarage();
g.G.cp=15000;
selectTab('cars');
action('buy','dorado');
selectTab('setup');
assert.match(element('panel').innerHTML,/id="s-frontTorque"/);
assert.equal(input('frontTorque',5),'60:40 F:R');
assert.equal(run("spec('dorado',__g.G.owned.dorado.lv,__g.G.owned.dorado.st).frontShare"),.6);
console.log('PASS: demo car selection, locked/available rival, controlled SP loss and win, rewards, purchase, dedicated tuning, save and rematch.');
// Independent natural race (no forced separation) with the app's self-test driver.
g.goGarage();
g.G.opts.help=true;
c.__bot=true;
action('use','sable');
action('duel','t0m0');
let frames=0;
while(g.battle&&frames<14400){
  g.step(1/120);
  frames++;
  assert(Number.isFinite(g.p.v));
}
assert.equal(g.battle,null,'Bot-driven battle completes without forced separation');
console.log('PASS: unforced assisted bot race completed in', Math.round(frames/120), 'seconds of simulation');

g.goGarage();
selectTab('rivals');
for (const id of Object.keys(run('Track.routes'))){
  action('lap',id);
  assert.equal(g.lap.id,id);
  const trial=g.lap;
  while(g.lap && trial.time<600) g.step(1/120);
  assert.equal(g.lap,null);
  assert.equal(g.G.best[id],trial.time);
  console.log(id,Math.round(run('Track.L')),trial.time.toFixed(2));
}
assert(g.G.best.bay >= 300 && g.G.best.bay <= 360);
const records = {...g.G.best};
assert(g.merge(JSON.parse(memory.get('bayline1'))));
assert.deepEqual({...g.G.best},records);
assert(g.merge({...g.G,best:{bay:-1,daly:'invalid',other:42}}));
assert.deepEqual({...g.G.best},{});
assert(g.merge({...g.G,best:undefined}));
assert.deepEqual({...g.G.best},{});
console.log('PASS lap timing, record persistence and legacy saves');

const bank=g.G.cp;
action('event','bay');
assert.equal(g.lap,null,'Finale remains locked');
action('event','sf-pier');
assert.equal(g.lap.event,true);
while (g.lap && g.lap.time<200) g.step(1/120);
assert.equal(g.G.series.stage,1);
assert.equal(g.G.cp,bank+600);
assert(g.merge(JSON.parse(memory.get('bayline1'))));
assert.equal(g.G.series.rep,100);
console.log('PASS regional race through garage, reward and reload');
