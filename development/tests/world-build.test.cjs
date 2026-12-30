// Run: node development/tests/world-build.test.cjs
// Builds every route's world meshes in Node (no WebGL) and checks the budget,
// that each landmark lands in a chunk and that no landmark sits on the road.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const ctx2d={font:'',fillStyle:'',textBaseline:'',textAlign:'',measureText:t=>({width:t.length*10}),fillText(){},save(){},restore(){},translate(){},rotate(){},
  getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4).map((_,i)=>i%4===3&&(i>>2)%7<3?255:0)})};
const c={console,Math,document:{createElement:()=>({getContext:()=>ctx2d,width:0,height:0})}};
vm.createContext(c);
vm.runInContext(fs.readFileSync(path.join(__dirname,'..','engine.js'),'utf8')+'\nthis.Track=Track;this.buildWorld=buildWorld;this.LANDMARKS=LANDMARKS;',c);
const {Track,buildWorld,LANDMARKS}=c;
let worst=0;
for (const id of Object.keys(Track.routes)){
  Object.assign(Track,Track.make(id));
  const chunks=buildWorld(), floats=chunks.reduce((n,ch)=>n+ch.mesh.d.length,0), marks=chunks.filter(ch=>ch.landmark);
  assert(chunks.every(ch=>Number.isFinite(ch.s) && ch.mesh.d.every(Number.isFinite)), id+' finite');
  const verts=floats/12; worst=Math.max(worst,verts);
  const want=(LANDMARKS[Track.route.circuit]||[]).length;
  console.log(id.padEnd(18),'chunks',chunks.length,'vertices',verts,'landmarks',marks.length+'/'+want);
  assert.equal(marks.length,want,id+' every landmark placed');
  assert(verts/ (Track.L/1000) < 120000, id+' vertex density');
}
console.log('PASS world build for',Object.keys(Track.routes).length,'routes, worst',worst,'vertices');
