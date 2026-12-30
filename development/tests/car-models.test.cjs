// Run: node development/tests/car-models.test.cjs
// Builds every body in Node (canvas stubbed) and checks the reference cars keep their real sizes.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const ctx=new Proxy({},{get:(t,k)=>k==='getImageData'?((x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4)})):k==='measureText'?(()=>({width:10})):/Gradient$/.test(k)?(()=>({addColorStop(){}})):(()=>{}),set:()=>true});
const c={console,Math,document:{createElement:()=>({getContext:()=>ctx,width:0,height:0})}};vm.createContext(c);
for(const f of ['cars.js','data.js','engine.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'..',f),'utf8'),c);
vm.runInContext('this.B=buildCar;this.BK=buildKart;this.KS=kartSpec;this.SP=spec;this.BODY=BODY;this.CAR=CAR',c);
const real={sable:[4.54,1.69,1.29,2.475],kestrel:[4.54,1.69,1.29,2.475],granite:[4.34,1.69,1.405,2.52],boulder:[5.24,1.89,1.38,2.92],thistle:[4.335,1.69,1.27,2.43]};
const rows=[];
for (const id of Object.keys(c.BODY)){
  const npc=!c.CAR[id];
  const lo=c.B(c.CAR[id]||{id},npc?{kit:1}:{},1), hi=npc?null:c.B(c.CAR[id],{},2);
  assert(lo.mesh.d.every(Number.isFinite),id);
  rows.push([id,lo.mesh.d.length/36,hi?hi.mesh.d.length/36:'-']);
  if (real[id]){ const [L,W,H,wb]=real[id], g=c.BODY[id].g;
    assert(Math.abs(lo.L-L)<.01 && Math.abs(lo.W-W)<.01 && Math.abs(lo.H-H)<.01, id+' size');
    assert(Math.abs((g[3]-g[4])-wb)<.01, id+' wheelbase'); }
}
// Open drift karts: no roof, small, light, and they keep the car's kit look.
for (const id of ['sable','kestrel','thistle']){
  const k=c.BK(c.CAR[id],{}); assert(k.kart && k.L<2.3 && k.H<1.1 && k.mesh.d.every(Number.isFinite), id+' kart');
  const s=c.KS(c.SP(id)); assert(s.kart && s.m<250 && s.top<35 && s.top>20, id+' kart spec');
  rows.push([id+' kart',k.mesh.d.length/36,'-']);
}
for (const r of rows) console.log(r[0].padEnd(11),'triangles far',String(r[1]).padStart(6),'· player',r[2]);
console.log('PASS',rows.length,'car bodies built; reference cars match published sizes');
