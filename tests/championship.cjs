const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const C = vm.runInNewContext(fs.readFileSync('development/championship.js','utf8')+'\nChampionship');
for (const stage of [undefined,-1,8,3.5,'7',NaN]) {
  const s = C.restore({stage, champion:true, rep:9999});
  assert.equal(s.rep,0);
  assert.equal(s.champion,false);
}
let s = C.restore();
let cp = 0;
for (const id of ['sf-pier','daly','marin','sf','yb','marin-summit','bay']) {
  const before = JSON.stringify(s);
  const {limit,drift} = C.target(s);
  assert(C.canStart(s,id));
  assert.match(C.menu(s),new RegExp('data-act="event" data-id="'+id+'"'));
  if (s.stage >= 3) assert.match(C.menu(s),/Battle of the Bay/);
  const lap = {id,time:limit,drift};
  const misses = [{time:0},{time:NaN},{time:limit+.01},{id:'locked'},{drift:Infinity}];
  if (drift) misses.push({drift:drift-.01});
  for (const miss of misses) {
    assert.equal(C.finish(s,{...lap,...miss}).cp,0);
    assert.equal(JSON.stringify(s),before);
  }
  cp += C.finish(s,lap).cp;
  assert.equal(C.finish(s,lap).cp,0);
  s = C.restore(JSON.parse(JSON.stringify(s)));
}
assert.equal(s.rep,1500);
assert.equal(cp,9540);
assert(s.champion);
assert.match(C.menu(s),/jacket and 369 crew patch/);
assert.equal(C.target(s),null);
assert(!C.canStart(s,'bay'));
console.log('PASS seven championship events, retries, eligibility, rewards and restore');
