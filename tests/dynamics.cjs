const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const {spec,CARS,D} = vm.runInNewContext(
  fs.readFileSync('development/data.js','utf8')+'\n({spec,CARS,D:BaysideDynamics})',
  {LIVERY:[]});
for (const {id,drive} of CARS) {
  const s = spec(id);
  assert.equal(s.frontShare,drive==='FF'?1:drive==='AWD'?.4:0);
  const tune = spec(id,{}, {frontTorque:80, damping:-5, gear1:-5,gear2:5});
  assert.equal(tune.frontShare,drive==='AWD' ? .6 :s.frontShare);
  assert.equal(tune.damping,.45);
  assert(tune.gears[0]<s.gears[0] && tune.gears[1]>s.gears[1]);
  for(let i=0;i<5;i++){
    assert(s.gears[i]*1.05<s.gears[i+1]*.95);
    const speed=s.gears[i]*.97;
    assert.equal(D.gear(speed,i,s,1,0),i+1);
    assert.equal(D.gear(speed,i+1,s,1,0),i+1);
    assert.equal(D.gear(speed,i,s,0,1),i);
    assert.equal(D.gear(speed*.8,i+1,s,0,1),i);
  }
}
const s=spec('sable');
const spool=(hz,setup=s)=>{
  let psi=0;
  for(let i=0;i<hz;i++) psi=D.pressure(psi,setup,.8,1,false,1/hz);
  return psi;
};
assert(Math.abs(spool(60)-spool(120))<1e-9);
assert(spool(120,spec('sable',{},{},{turbo:1}))>spool(120,spec('sable',{},{},{turbo:3})));
assert(D.pressure(9,s,.8,1,true,.1)>D.pressure(9,s,.8,0,false,.1));
assert(D.pressure(9,s,1.03,1,false,.1)<9);
const spin=D.spin(0,9,5,.25);
assert(spin>.5 && D.spin(spin,0,5,.5)<.1);
assert(D.lateral(.2,0,spin)<D.lateral(.2,0,0));
assert.equal(D.lateral(-.2,0,spin),-D.lateral(.2,0,spin));
console.log('PASS',CARS.length,'cars, gear limits, drivetrain, boost and tire slip');
assert(!D.clearance(-35,40,5,2.4)); // passes through lane during merge
assert(!D.clearance(18,-10,5,1.25));
assert(!D.clearance(7,30,5,1.25));
assert(D.clearance(-30,-5,5,2.4));
assert.equal(D.spiritRate(120,0,1),0);
assert.equal(D.spiritRate(6,0,20),0);
assert(D.spiritRate(25,10,12)<D.spiritRate(25,0,12));
assert(D.spiritRate(25,0,12)<D.spiritRate(80,0,12));
assert.equal(D.spiritRate(800,0,20),34);
console.log('PASS merge conflicts, grace period, chase recovery and SP cap');
