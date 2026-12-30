// Run: node development/tests/bayside-route.test.cjs
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const source=fs.readFileSync(path.join(__dirname,'..','engine.js'),'utf8');
const start=source.indexOf('const Track ='),end=source.indexOf('// Real lettering',start);
const Track=vm.runInNewContext('const mix=(a,b,t)=>a+(b-a)*t;\n'+source.slice(start,end)+'\nTrack;');
const assert = require('node:assert/strict');
for (const id of Object.keys(Track.names)) {
  const T = Track.make(id);
  if (id === 'bay') {
    assert(T.L > 12500 && T.L < 13500);
    assert.equal(T.zone.bridge.length,4);
    const [west,east]=T.zone.bridge;
    assert.deepEqual([...T.zone.island],[west[1],east[0]]);
    const mid=(west[1]+east[0])/2;
    assert.equal(T.district(mid),'YERBA BUENA ISLAND');
    assert(!T.inZ(mid,'bridge'));
    for (const [a,b] of T.zone.bridge) assert(T.inZ((a+b)/2,'bridge'));
  }
  if (id==='daly') {
    assert.equal(T.zone.bridge.length,1);
    assert(T.regions.some(([,name]) => name.includes('SFO')));
  }
  T.regions.forEach(([start,label],i)=>{
    const end=T.regions[i+1]?.[0] ?? T.L;
    assert(start>=0 && start<end);
    assert.equal(T.district((start+end)/2),label);
    assert(Math.round(start/T.ds)<T.N);
  });
  assert(T.N > 0);
  let curvature=0, grade=0, clearance=Infinity;
  for (let i=0;i<T.N;i++) {
    const t=T.at(i*T.ds);
    assert(t.p.every(Number.isFinite));
    curvature=Math.max(curvature,Math.abs(T.curv(i*T.ds)));
    grade=Math.max(grade,Math.abs(t.g));
    for (let j=i+1;j<T.N;j++) {
      if (Math.min(j-i,T.N-j+i)*T.ds < 200) continue;
      clearance=Math.min(clearance,Math.hypot(T.X[i]-T.X[j],T.Z[i]-T.Z[j]));
    }
  }
  console.log(id,{length:Math.round(T.L),curvature,grade,clearance});
  assert(curvature*T.W < .6);
  assert(grade < .12);
  assert(clearance > 50);
  assert.deepEqual(T.at(0),T.at(T.L));
  for (const e of T.EXITS) assert.equal(T.ramp(e.i).e.n,e.n);
}
