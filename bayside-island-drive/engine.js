// Small WebGL renderer, the highway, and the car bodies. No libraries.
const V = {
  sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]], add:(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],
  mul:(a,k)=>[a[0]*k,a[1]*k,a[2]*k], dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
  cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],
  norm:a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]}
};
const hex = h => [1,3,5].map(i => Math.pow(parseInt(h.slice(i,i+2),16)/255, 2.2));
const clamp = (x,a,b) => x<a?a:x>b?b:x, mix = (a,b,t) => a+(b-a)*t;
const rng = seed => () => (seed = (seed*16807)%2147483647)/2147483647;

function m4mul(a,b){const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+r]*b[c*4+k];o[c*4+r]=s}return o}
function persp(fov,asp,n,f,flip){const t=1/Math.tan(fov/2);return new Float32Array([(flip?-t:t)/asp,0,0,0, 0,t,0,0, 0,0,(f+n)/(n-f),-1, 0,0,2*f*n/(n-f),0])}
function lookAt(e,c,up){const z=V.norm(V.sub(e,c)),x=V.norm(V.cross(up,z)),y=V.cross(z,x);
  return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-V.dot(x,e),-V.dot(y,e),-V.dot(z,e),1])}
function basis(x,y,z,p){return new Float32Array([...x,0,...y,0,...z,0,...p,1])}
const ID = basis([1,0,0],[0,1,0],[0,0,1],[0,0,0]);

// ---------- mesh builder: position, normal, colour, material, uv ----------
// materials: 0 matt, 1 glowing, 2 building, 3 road, 4 barrier, 5 paint, 6 glass, 7 water, 8 tail light, 9 shadow
class Mesh {
  constructor(){this.d=[]}
  v(p,n,c,m,u,w){this.d.push(p[0],p[1],p[2],n[0],n[1],n[2],c[0],c[1],c[2],m,u||0,w||0)}
  quad(a,b,c,d,col,m=0,uv){const n=V.norm(V.cross(V.sub(b,a),V.sub(c,a)));uv=uv||[[0,0],[1,0],[1,1],[0,1]];
    [[a,0],[b,1],[c,2],[a,0],[c,2],[d,3]].forEach(([p,i])=>this.v(p,n,col,m,uv[i][0],uv[i][1]))}
  box(x0,y0,z0,x1,y1,z1,col,m=0){const p=(x,y,z)=>[x,y,z];
    this.quad(p(x0,y0,z1),p(x1,y0,z1),p(x1,y1,z1),p(x0,y1,z1),col,m);this.quad(p(x1,y0,z0),p(x0,y0,z0),p(x0,y1,z0),p(x1,y1,z0),col,m);
    this.quad(p(x1,y0,z1),p(x1,y0,z0),p(x1,y1,z0),p(x1,y1,z1),col,m);this.quad(p(x0,y0,z0),p(x0,y0,z1),p(x0,y1,z1),p(x0,y1,z0),col,m);
    this.quad(p(x0,y1,z1),p(x1,y1,z1),p(x1,y1,z0),p(x0,y1,z0),col,m);this.quad(p(x0,y0,z0),p(x1,y0,z0),p(x1,y0,z1),p(x0,y0,z1),col,m)}
  disc(x,y,z,r,col,m,axis='z',dir=1,n=16){for(let i=0;i<n;i++){const a=i/n*6.2832,b=(i+1)/n*6.2832,
      f=t=>axis==='z'?[x+Math.cos(t)*r,y+Math.sin(t)*r,z]:[x,y+Math.sin(t)*r,z+Math.cos(t)*r],N=axis==='z'?[0,0,dir]:[dir,0,0];
      this.v([x,y,z],N,col,m);this.v(f(a),N,col,m);this.v(f(b),N,col,m)}}
  // average normals across soft edges so bodywork reads as curved metal
  smooth(cosLimit=.72){const d=this.d,ok=v=>v===5||v===6||v===10,map=new Map(),k=i=>d[i].toFixed(3)+','+d[i+1].toFixed(3)+','+d[i+2].toFixed(3)+(d[i+9]===6?'g':'');
    for(let i=0;i<d.length;i+=12)if(ok(d[i+9])){const q=k(i);(map.get(q)||map.set(q,[]).get(q)).push([d[i+3],d[i+4],d[i+5]])}
    const out=[];for(let i=0;i<d.length;i+=12)if(ok(d[i+9])){const n=[d[i+3],d[i+4],d[i+5]];let s=[0,0,0];
      for(const o of map.get(k(i)))if(V.dot(o,n)>cosLimit)s=V.add(s,o);out.push([i,V.norm(s)])}
    for(const[i,n]of out){d[i+3]=n[0];d[i+4]=n[1];d[i+5]=n[2]}return this}
}

// ---------- the Bayside loop and the regional circuits ----------
// Track.make(id) builds one closed route. The main loop is one fixed road.
// Each regional circuit is ONE shared road network: its routes are paths over
// the same nodes, so an inner loop or a reverse run reuses the same corners.
const Track = (() => {
  // Control points are [east, z, elevation] in metres (z grows south, so
  // negative z is north). Ring traced from the approved Bayside world map.
  const RING = {
    name:'Bayside Loop', scale:1,
    pts:[[23,-41,14],[45,203,14],[95,534,16],[95,780,22],[205,1020,30],[110,1260,26],[40,1400,24],[150,1540,20],[293,1855,16],[582,1979,12],[800,2090,10],[1074,2000,10],[1571,1958,12],[2066,1731,14],[2479,1421,18],[2665,1326,22],[3388,1112,30],[4152,967,22],[4524,781,18],[4648,471,24],[4720,330,30],[4462,203,40],[4111,-25,58],[3905,-272,72],[3946,-747,74],[3905,-1243,52],[3513,-1511,30],[2914,-1553,24],[2645,-1408,34],[2418,-1263,30],[2005,-1160,48],[1850,-930,62],[1612,-892,82],[1199,-727,96],[1000,-620,88],[806,-851,70],[537,-479,52],[248,-289,32]],
    // Exits that load a region's home base: [number, sign, hub route, metres along the loop].
    exits:[[22,'Night Market','hub-daly',1780],[31,'Runway Row','hub-sfo',3060],[48,'Shipyard','hub-eastbay',7060],[63,'Delta Docks','hub-delta',10740],[71,'Mini-Japan','hub-marin',12960]],
    // [control point, metres after it, label, zone type]
    regions:[[0,0,'SAN FRANCISCO'],[3,350,'DALY CITY · SOUTH CITY'],[7,120,'SILICON TECHVILLE · SFO'],[12,0,'SILICON EXPRESSWAY'],[15,0,'SAN MATEO BRIDGE','bridge'],[17,0,'EAST BAY'],[21,60,'OAKLAND HILLS'],[22,120,'CALDECOTT TUNNEL','tunnel'],[23,260,'CALDECOTT HILLS','caldecott'],[25,0,'VALLEJO · DELTA'],[26,200,'RICHMOND'],[27,120,'RICHMOND–SAN RAFAEL','bridge'],[28,250,'MARIN COUNTY'],[30,0,'MARIN DRIFT','marin'],[35,60,'GOLDEN GATE BRIDGE','bridge'],[36,120,'SAN FRANCISCO']]
  };
  // Regional circuits. Each is loaded as its own small map from an entrance
  // on the loop. Nodes: [east, z, elevation, default district]. A route is a
  // string of node letters; an edge label overrides the district between two
  // nodes in either direction. Every route also runs in reverse ("-rev").
  const NET = {
    sf:{region:'San Francisco · Daly City', scale:.8,
      nodes:{a:[0,0,4,'EMBARCADERO'],b:[500,-60,4,'EMBARCADERO'],c:[950,-250,5,'PIER ROW'],d:[1150,-600,8,'FINANCIAL DISTRICT'],e:[900,-850,22,'NOB CREST'],
        f:[550,-800,38,'NOB CREST'],g:[300,-1050,30,'MISSION STREET'],h:[250,-1450,18,'MISSION STREET'],i:[500,-1800,30,'DALY CITY'],j:[850,-1900,52,'TOP OF THE HILL'],
        k:[1000,-2250,64,'TOP OF THE HILL'],l:[650,-2450,58,'DALY CITY RIDGE'],m:[250,-2300,44,'DALY CITY'],n:[-150,-2050,30,'WESTLAKE'],o:[-300,-1600,22,'MISSION RETURN'],
        p:[-350,-1000,16,'MISSION RETURN'],q:[-250,-450,10,'EMBARCADERO'],r:[150,-650,24,'CHINATOWN CUT']},
      edges:{'oh':'GENEVA CONNECTOR','mi':'HILLTOP CUT'},
      routes:{sf:['City Grand Loop','abcdefghijklmnopq'],'sf-pier':['Embarcadero Loop','abcdefrq'],daly:['Top of the Hill','ijklm']}},
    marin:{region:'Marin', scale:.8, type:'marin',
      nodes:{a:[0,0,20,'MARIN DRIFT'],b:[520,0,40,'MARIN DRIFT'],c:[980,0,59,'HEADLANDS'],d:[1210,-170,71,'HEADLANDS'],e:[960,-350,84,'SUMMIT HAIRPINS'],
        f:[580,-300,98,'SUMMIT HAIRPINS'],g:[400,-490,104,'GATE OVERLOOK'],h:[710,-690,91,'DOWNHILL'],i:[1120,-690,75,'DOWNHILL'],j:[1320,-920,59,'DOWNHILL'],
        k:[920,-1110,43,'VALLEY'],l:[350,-970,29,'VALLEY'],m:[-190,-760,20,'ARENA ROAD'],n:[-340,-330,17,'ARENA ROAD'],y:[1250,-450,80,'RIDGE LINK'],z:[800,-500,55,'VALLEY LINK']},
      routes:{marin:['Mountain Pass','abcdefghijklmn'],'marin-summit':['Summit Hairpins','efghiy'],'marin-valley':['Valley Run','abzlmn']}},
    yb:{region:'Yerba Buena Island', scale:1,
      // Two side-by-side decks on each span, like the real eastern span, with
      // a balloon turnaround at each landing. Route strings here are space separated.
      nodes:{a:[300,-35,30,'YERBA BUENA ISLAND','island'],b:[650,-35,40,'BAY BRIDGE EAST'],c:[1000,-35,20,'TOLL PLAZA'],c1:[1080,-60,15,'TOLL PLAZA'],c2:[1150,-90,13,'TOLL PLAZA'],
        c3:[1225,-62,12,'TOLL PLAZA'],c4:[1250,0,12,'TOLL PLAZA'],c5:[1225,62,12,'TOLL PLAZA'],c6:[1150,90,13,'TOLL PLAZA'],c7:[1080,60,15,'TOLL PLAZA'],
        f:[1000,35,20,'BAY BRIDGE EAST'],g:[650,35,40,'BAY BRIDGE EAST'],h:[300,35,30,'YERBA BUENA ISLAND','island'],i:[150,55,32,'ISLAND TUNNEL'],j:[0,90,34,'ISLAND TUNNEL'],
        k:[-150,60,32,'YERBA BUENA ISLAND','island'],l:[-300,35,30,'YERBA BUENA ISLAND','island'],m:[-650,35,40,'BAY BRIDGE WEST'],n:[-1000,35,20,'EMBARCADERO RAMP'],
        n1:[-1080,60,15,'EMBARCADERO RAMP'],n2:[-1150,90,13,'EMBARCADERO RAMP'],n3:[-1225,62,12,'EMBARCADERO RAMP'],n4:[-1250,0,12,'EMBARCADERO RAMP'],
        n5:[-1225,-62,12,'EMBARCADERO RAMP'],n6:[-1150,-90,13,'EMBARCADERO RAMP'],n7:[-1080,-60,15,'EMBARCADERO RAMP'],
        q:[-1000,-35,20,'BAY BRIDGE WEST'],r:[-650,-35,40,'BAY BRIDGE WEST'],s:[-300,-35,30,'YERBA BUENA ISLAND','island'],t:[-150,-70,32,'HIGH-RISE TERRACE'],
        u:[0,-40,33,'HIGH-RISE TERRACE'],v:[150,-60,32,'YERBA BUENA ISLAND','island'],
        e1:[420,-80,24,'COVE TURN'],e2:[495,0,22,'COVE TURN'],e3:[420,80,24,'COVE TURN'],w1:[-420,80,24,'COVE TURN'],w2:[-495,0,22,'COVE TURN'],w3:[-420,-80,24,'COVE TURN']},
      edges:{ab:['BAY BRIDGE EAST','bridge'],bc:['BAY BRIDGE EAST','bridge'],fg:['BAY BRIDGE EAST','bridge'],gh:['BAY BRIDGE EAST','bridge'],
        lm:['BAY BRIDGE WEST','bridge'],mn:['BAY BRIDGE WEST','bridge'],qr:['BAY BRIDGE WEST','bridge'],rs:['BAY BRIDGE WEST','bridge'],
        ij:['ISLAND TUNNEL','tunnel'],jk:['ISLAND TUNNEL','tunnel']},
      routes:{yb:['Two Spans','a b c c1 c2 c3 c4 c5 c6 c7 f g h i j k l m n n1 n2 n3 n4 n5 n6 n7 q r s t u v'],
        'yb-east':['East Span Run','a b c c1 c2 c3 c4 c5 c6 c7 f g h i j k l w1 w2 w3 s t u v'],
        'yb-island':['Island Precision','e1 e2 e3 i j k l w1 w2 w3 s t u v']}},
    // First demo: one long lap of the whole island, clockwise from home. SkyRise, up over Radar Hill,
    // down the switchbacks to the marina, along the water to the Factory, past the bridge tunnel and back up.
    isle:{region:'Yerba Buena Island', scale:1,
      nodes:{a:[0,-330,44,'SKYRISE RESIDENCES','island'],b:[220,-395,50,'SKYRISE RESIDENCES','island'],c:[420,-335,60,'RADAR HILL CLIMB','island'],d:[570,-470,72,'RADAR HILL CLIMB','island'],
        e:[760,-490,84,'RADAR HILL','island'],f:[870,-340,82,'RADAR HILL','island'],g:[745,-205,72,'SWITCHBACKS','island'],h:[870,-65,56,'SWITCHBACKS','island'],
        i:[770,85,40,'SWITCHBACKS','island'],j:[900,225,24,'MARINA DROP','island'],k:[800,375,12,'MARINA','island'],l:[570,395,8,'MARINA','island'],
        m:[380,300,8,'COAST ROAD','island'],n:[180,365,9,'COAST ROAD','island'],o:[-50,330,12,'COAST ROAD','island'],p:[-230,220,16,'THE FACTORY','island'],
        q:[-430,290,18,'THE FACTORY','island'],r:[-630,215,22,'BRIDGE TUNNEL','tunnel'],s:[-725,30,28,'BRIDGE TUNNEL','tunnel'],t:[-610,-130,34,'NORTH SHORE','island'],
        u:[-430,-130,38,'NORTH SHORE','island'],v:[-330,-300,42,'SKYRISE RESIDENCES','island'],w:[-165,-250,44,'SKYRISE RESIDENCES','island']},
      routes:{isle:['Island Loop','abcdefghijklmnopqrstuvw']}}
  };
  // Home bases. Each region's hangout loads as its own small map with a narrow
  // kart and touge track, about one and a half lanes wide, for drifting and 1v1 runs.
  const HUBS = {
    'hub-sf':['San Francisco · Daly City','Bayside Pier Park','PIER PARK',[[0,0,4],[150,-10,4],[260,20,4],[300,90,4],[250,150,4],[130,130,4],[40,175,4],[-40,120,4],[-50,40,4]]],
    'hub-daly':['San Francisco · Daly City','Westlake Night Market','NIGHT MARKET',[[0,0,30],[120,30,31],[200,-20,33],[290,40,34],[250,145,33],[140,165,31],[60,120,30],[-30,155,30],[-80,70,30]]],
    'hub-sfo':['Silicon Techville','Runway Row','RUNWAY ROW',[[0,0,3],[300,0,3],[370,45,3],[340,110,3],[200,115,3],[150,170,3],[50,160,3],[-45,90,3]]],
    'hub-eastbay':['East Bay','Shipyard Diner and Strip','SHIPYARD',[[0,0,3],[400,0,3],[450,45,3],[400,95,3],[250,80,3],[150,135,3],[30,100,3],[-35,45,3]]],
    'hub-delta':['Richmond · Vallejo','Delta Docks','DELTA DOCKS',[[0,0,3],[180,-30,3],[310,30,3],[270,125,3],[150,95,3],[60,170,3],[-55,115,3],[-65,30,3]]],
    'hub-marin':['Marin','Mini-Japan Touge','MINI-JAPAN',[[0,0,40],[160,-40,46],[265,10,50],[225,115,54],[110,85,56],[40,170,55],[-65,125,50],[-75,40,45]],'marin'],
    // Your own base: the island high-rise. The garage lift brings the car up; the rooftop kart track rises and drops like a coaster.
    'hub-yb':['Yerba Buena Island','Rooftop Garage','ROOFTOP',[[0,0,140],[200,0,146],[250,60,152],[205,125,147],[80,105,139],[0,160,134],[-55,85,135]]]
  };
  for (const [id,[region,name,label,pts,type]] of Object.entries(HUBS))
    NET[id] = {region, scale:1, W:3.2, hub:true, pts, type, label, routes:{[id]:[name+' · Kart track']}};
  const routes = {bay:{id:'bay', name:RING.name, region:'Bayside', circuit:'bay', base:'bay', reverse:false}};
  for (const [cid, net] of Object.entries(NET)) for (const [rid,[name]] of Object.entries(net.routes)) {
    const extra = net.hub ? {hub:true, W:net.W} : {};
    routes[rid] = {id:rid, name, region:net.region, circuit:cid, base:rid, reverse:false, ...extra};
    routes[rid+'-rev'] = {id:rid+'-rev', name:name+' · Reverse', region:net.region, circuit:cid, base:rid, reverse:true, ...extra};
  }
  const names = Object.fromEntries(Object.values(routes).map(r => [r.id, r.circuit==='bay' ? r.name : r.region+' · '+r.name]));
  // Turn a route id into control points plus district boundaries by control index.
  function layout(id){
    const r = routes[id] || routes.bay;
    if (r.circuit === 'bay') return {r, control:RING.pts, scale:RING.scale, marks:RING.regions};
    if (NET[r.circuit].pts){ const pts = NET[r.circuit].pts.slice(); if (r.reverse) pts.reverse(); return {r, control:pts, scale:1, marks:[[0,0,NET[r.circuit].label,NET[r.circuit].type]].map(m => m[3] ? m : m.slice(0,3))}; }
    const net = NET[r.circuit], spec = net.routes[r.base][1], path = spec.includes(' ') ? spec.split(' ') : [...spec];
    if (r.reverse) path.reverse();
    const edge = (a,b) => { const e = net.edges?.[a+b] ?? net.edges?.[b+a]; return e == null ? null : Array.isArray(e) ? e : [e]; };
    const marks = path.map((a,k) => { const b = path[(k+1)%path.length], e = edge(a,b); return [k,0,...(e || [net.nodes[a][3], net.nodes[a][4] ?? net.type])]; })
      .map(m => m[3] ? m : m.slice(0,3)).filter((m,k,all) => k===0 || m[2]!==all[k-1][2] || m[3]!==all[k-1][3]);
    return {r, control:path.map(n => net.nodes[n].slice(0,3)), scale:net.scale, marks};
  }
  function make(id){
  if (!routes[id]) id = 'bay';
  const {r:route, control, scale, marks} = layout(id), raw=[], steps=160;
  const M=control.length*steps;
  for(let k=0;k<control.length;k++){
    const [a,b,c,d]=[-1,0,1,2].map(j=>control[(k+j+control.length)%control.length]);
    for(let j=0;j<steps;j++){
      const t=j/steps,t2=t*t,t3=t2*t;
      raw.push(b.map((v,h)=>scale*.5*(2*v+(-a[h]+c[h])*t+(2*a[h]-5*v+4*c[h]-d[h])*t2+(-a[h]+3*v-3*c[h]+d[h])*t3)));
    }
  }
  const cum=[0];for(let i=1;i<=M;i++){const a=raw[i-1],b=raw[i%M];cum.push(cum[i-1]+Math.hypot(b[0]-a[0],b[1]-a[1]))}
  const L=cum[M],N=Math.round(L/4),ds=L/N,X=new Float32Array(N),Z=new Float32Array(N),Y=new Float32Array(N),A=new Float32Array(N),K=new Float32Array(N),G=new Float32Array(N);
  for(let i=0,j=0;i<N;i++){const s=i*ds;while(cum[j+1]<s)j++;const f=(s-cum[j])/(cum[j+1]-cum[j]),a=raw[j],b=raw[(j+1)%M];
    X[i]=mix(a[0],b[0],f);Z[i]=mix(a[1],b[1],f);Y[i]=mix(a[2],b[2],f)}
  const mark=i=>cum[i*steps];
  const w=i=>(i%N+N)%N,wrapA=a=>Math.atan2(Math.sin(a),Math.cos(a));
  for(let i=0;i<N;i++){A[i]=Math.atan2(X[w(i+1)]-X[w(i-1)],Z[w(i+1)]-Z[w(i-1)]);G[i]=(Y[w(i+1)]-Y[w(i-1)])/(2*ds)}
  for(let i=0;i<N;i++)K[i]=-wrapA(A[w(i+2)]-A[w(i-2)])/(4*ds); // positive = right-hand bend
  // District starts measured along the road. Bridge spans use the same
  // boundaries as the overhead signs and checkpoint readouts.
  const regions = marks.map(([k,off,label,type]) => type ? [mark(k)+off,label,type] : [mark(k)+off,label]);
  const zone={bridge:[]};
  regions.forEach(([start,name,type],i)=>{
    const span=[start,regions[i+1]?.[0] ?? L];
    if(type==='bridge') zone.bridge.push(span);
    else if(type) (zone[type] ||= []).push(span);
  });
  const range=(s,z)=>{const q=zone[z];if(!q||!q.length)return null;return (Array.isArray(q[0])?q:[q]).find(([a,b])=>s>=a&&s<b)||null};
  const inZ=(s,z)=>!!range(s,z);
  function district(s){
    s=mod(s);
    for(let i=regions.length-1;i>=0;i--) if(s>=regions[i][0]) return regions[i][1];
  }
  const mod=s=>((s%L)+L)%L, diff=(a,b)=>{let d=mod(a-b);return d>L/2?d-L:d};
  function at(s,x=0,y=0){s=mod(s);const f=s/ds,i=Math.floor(f)%N,j=(i+1)%N,t=f-Math.floor(f),a=A[i]+wrapA(A[j]-A[i])*t;
    return{p:[mix(X[i],X[j],t)-Math.cos(a)*x,mix(Y[i],Y[j],t)+y,mix(Z[i],Z[j],t)+Math.sin(a)*x],a,g:mix(G[i],G[j],t)}}
  const curv=s=>{const f=mod(s)/ds,i=Math.floor(f)%N;return mix(K[i],K[(i+1)%N],f-Math.floor(f))};
  const lamp=L/Math.round(L/42);
  // exits on the right: how far the ramp has moved away from the outer lane, by road sample
  const EXITS=route.circuit!=='bay'?[]:[{n:12,name:'Pier 9',hub:'hub-sf',i:Math.round(220/ds)},{n:14,name:'Warehouse',i:Math.round(665/ds)},{n:15,name:'Roof Meet',i:Math.round(1110/ds)},...RING.exits.map(([n,name,hub,at])=>({n,name,hub,i:Math.round(at/ds)}))],ease=u=>{u=Math.max(0,Math.min(1,u));return u*u*u*(10+u*(-15+6*u))};
  const ramp=i=>{for(const e of EXITS){const q=w(i-e.i+30);if(q<=96){const c=5.25+.94*ease(q/30)+14*(q/60)**2;return{e,q,c,out:Math.max(8,c+2.35+1.2*ease(q/20)),in:c-2.7,open:c-2.7<8.15,y:-.0009*Math.max(0,q-34)**2}}}return null};
  return{id,route,routes,names,make,L,N,ds,X,Y,Z,A,K,at,curv,mod,diff,lamp,zone,inZ,range,regions,district,W:route.W||7.6,EXITS,ramp};
  }
  return make('bay');
})();

// Real lettering on signs: draw the word small, then turn the lit pixels into merged rectangles.

const TOWER=7,NEON=['ホテル','カラオケ','酒場','薬局','駐車場','ラーメン','喫茶','映画'],NEONC=[[2.6,.25,.5],[.3,1.4,2.8],[2.7,1.5,.2],[.4,2.3,1],[2.4,2.4,2.6],[2.6,.2,.15]];
const rasters={};
function raster(t,px,vert){const k=t+px+vert;if(rasters[k])return rasters[k];const c=document.createElement('canvas'),x=c.getContext('2d',{willReadFrequently:true}),font=`700 ${px}px "Hiragino Sans","Noto Sans CJK JP","Noto Sans JP","Yu Gothic",sans-serif`;x.font=font;
  const ch=[...t],w=vert?px+2:Math.ceil(x.measureText(t).width)+2,h=vert?ch.length*(px+2):Math.ceil(px*1.3);c.width=w;c.height=h;x.font=font;x.fillStyle='#fff';x.textBaseline='middle';if(vert){x.textAlign='center';ch.forEach((q,i)=>{x.save();x.translate(w/2,(i+.5)*(px+2));if(q==='ー')x.rotate(Math.PI/2);x.fillText(q,0,0);x.restore()})}else x.fillText(t,1,h/2);
  const d=x.getImageData(0,0,w,h).data,out=[],open={};for(let y=0;y<=h;y++){const now={};if(y<h)for(let a=0;a<w;){if(d[(y*w+a)*4+3]<115){a++;continue}let b=a;while(b<w&&d[(y*w+b)*4+3]>=115)b++;now[a+','+b]=1;a=b}
    for(const r in open)if(!now[r]){const[a,b]=r.split(',');out.push([+a,open[r],+b,y]);delete open[r]}for(const r in now)if(!(r in open))open[r]=y}
  return rasters[k]={r:out,w,h,px}}
function glyphs(m,t,px,at,col,vert){const g=raster(t,px,vert);for(const[a,b,c,d]of g.r)m.quad(at(a/px,d/px),at(c/px,d/px),at(c/px,b/px),at(a/px,b/px),col,1);return g}
function buildWorld(){
  const T=Track,R=rng(77),chunks=[],per=45,W=T.W;
  const P=(i,x,y=0)=>{const j=(i%T.N+T.N)%T.N,a=T.A[j];return[T.X[j]-Math.cos(a)*x,T.Y[j]+y,T.Z[j]+Math.sin(a)*x]};
  const shore=T.route.circuit==='isle'; // one road, sea on the left, the island on the right
  const conc=hex('#6f6a72'),dark=hex('#1a1820'),steel=hex('#4b4752'),red=hex('#6d6a86');
  for(let c=0;c<T.N;c+=per){
    const m=new Mesh(),end=Math.min(T.N,c+per);
    for(let i=c;i<end;i++){
      const s=i*T.ds,s1=s+T.ds,j=i+1,tun=T.inZ(s,'tunnel'),br=T.inZ(s,'bridge'),rc=tun?[1.7,1.5,1.2]:[1,1,1];
      const strip=(xa,ya,xb,yb,col,mat,ua,ub)=>m.quad(P(i,xa,ya),P(i,xb,yb),P(j,xb,yb),P(j,xa,ya),col,mat,[[ua,s],[ub,s],[ub,s1],[ua,s1]]);
      strip(-W-.4,0,W+.4,0,rc,3,-W-.4,W+.4);
      if(shore&&!tun){
        // seaward: a verge, then a cliff to the waterline. inland: a verge that meets the island's ground
        const y0=P(i,0)[1],y1=P(j,0)[1],cl=(xa,ya,xb,yb,col)=>m.quad(P(i,xa,ya-(ya<-3?y0:0)),P(i,xb,yb-(yb<-3?y0:0)),P(j,xb,yb-(yb<-3?y1:0)),P(j,xa,ya-(ya<-3?y1:0)),col,0);
        cl(-W-.7,-.05,-W-4,-.3,[.09,.13,.1]);cl(-W-4,-.3,-W-15,-7,[.11,.1,.13]);cl(W+.7,-.05,W+12,-.9,[.08,.125,.095]);
      }else if(T.inZ(s,'island')){
        // A low rocky cutting between the two Bay Bridge decks.
        for(const side of [-1,1]){
          strip(side*(W+1),-1,side*24,8,[.09,.12,.105],0,0,1);
          strip(side*24,8,side*68,-24,[.055,.085,.08],0,0,1);
        }
      }
      const wc=tun?[.75,.68,.55]:conc;
      const rp=T.ramp(i),rq=T.ramp(j);
      const bh=shore&&!tun?.5:1;if(!rp||!rp.open||!rq){strip(W+.35,0,W+.35,bh,wc,4,0,1);strip(W+.35,bh,W+.75,bh,wc,4,1,1)}
      if(rp&&rq){const a0=rp.open?W+.4:rp.in,b0=rq.open?W+.4:rq.in,Q=(x0,y0,x1,y1,u0,v0,u1,v1,col,mat,ua,ub)=>m.quad(P(i,x0,y0),P(i,x1,y1),P(j,u1,v1),P(j,u0,v0),col,mat,[[ua,s],[ub,s],[ub,s1],[ua,s1]]),y=rp.y,z=rq.y;
        Q(a0,y,rp.out,y,b0,z,rq.out,z,[1,1,1],3,30,30+rp.out-a0);
        Q(rp.out,y,rp.out,y+1,rq.out,z,rq.out,z+1,conc,4,0,1);Q(rp.out,y+1,rp.out+.4,y+1,rq.out,z+1,rq.out+.4,z+1,conc,4,1,1);Q(rp.out+.4,y+1,rp.out+.4,y-1.6,rq.out+.4,z+1,rq.out+.4,z-1.6,dark,0,0,1);
        if(!rp.open){Q(rp.in,y+1,rp.in,y,rq.in,z+1,rq.in,z,conc,4,1,0);Q(rp.in-.4,y+1,rp.in,y+1,rq.in-.4,z+1,rq.in,z+1,conc,4,1,1)}
        const L1=(p,q2)=>Q(p-.07,y+.015,p+.07,y+.015,q2-.07,z+.015,q2+.07,z+.015,[.75,.75,.72],10,0,1);L1(rp.out-.5,rq.out-.5);L1(rp.c-1.9,rq.c-1.9);
        if(rp.open&&rp.c-2>W-.2&&i%2===0){const x0=W-.1,x1=rp.c-2.1;Q(x0,.016,x1,.016,x0,.016,x1,.016,[0,0,0],10,0,1);m.quad(P(i,x0,.017),P(j,x1,.017),P(j+.0,x1,.017),P(i,x0,.017),[.7,.7,.66],10);const a=P(i,x0,.017),b=P(i+1,x1,.017),d=T.A[i%T.N],k=[Math.sin(d)*.5,0,Math.cos(d)*.5];m.quad(a,b,V.add(b,k),V.add(a,k),[.7,.7,.66],10)}
        if(rp.open&&!rq.open)for(let n=0;n<3;n++){const b=P(i,W+.35+n*.05,0),o=n*.95;const c0=P(i,W-.2+o,0);m.box(c0[0]-.36,c0[1],c0[2]-.36,c0[0]+.36,c0[1]+1.05,c0[2]+.36,[.62,.36,.03],0);m.box(c0[0]-.37,c0[1]+.4,c0[2]-.37,c0[0]+.37,c0[1]+.62,c0[2]+.37,[.02,.02,.02],0)}
        if(rp.e.n!==15&&rp.q>10&&rp.open&&i%2===0){const c0=P(i,W+.3,0);m.box(c0[0]-.24,c0[1],c0[2]-.24,c0[0]+.24,c0[1]+.95,c0[2]+.24,[.85,.24,.03],0);m.box(c0[0]-.25,c0[1]+.5,c0[2]-.25,c0[0]+.25,c0[1]+.66,c0[2]+.25,[1.3,1.3,1.2],1)}}
      strip(-W-.35,bh,-W-.35,0,wc,4,1,0);strip(-W-.75,bh,-W-.35,bh,wc,4,1,1);if(shore&&!tun){strip(-W-.75,-.1,-W-.75,bh,wc,4,0,1);strip(W+.75,bh,W+.75,-.1,wc,4,1,0)}
      if(tun){const hC=[.92,.78,.6],pts=[[W+.75,1,0],[W+1.35,2.15,1],[W+1.6,2.95,0],[W+1.5,4.2,0],[W+.6,5.6,0],[W-1.4,6.9,0],[W-4.2,7.8,0],[0,8.15,0]];
        for(let k=0;k<pts.length-1;k++){const[x0,y0,g]=pts[k],[x1,y1]=pts[k+1],c0=g?[.1,.62,.34]:V.mul(hC,1-k*.07);strip(x0,y0,x1,y1,c0,4,2+k*.8,2.8+k*.8);strip(-x1,y1,-x0,y0,c0,4,2.8+k*.8,2+k*.8)}
        if(i%6===0)for(let k=0;k<pts.length-1;k++){const[x0,y0]=pts[k],[x1,y1]=pts[k+1],f=T.A[i%T.N],o=.09;for(const sd of[1,-1]){const a=P(i,sd*(x0-.03),y0-.02),b=P(i,sd*(x1-.03),y1-.03),v=[Math.sin(f)*o,0,Math.cos(f)*o];m.quad(a,b,V.add(b,v),V.add(a,v),[.03,.027,.025],0)}}
        for(const x of[-4.6,4.6])strip(x-.07,7.35,x+.07,7.35,[.05,.045,.04],0,0,1);
        if(i%3===0){for(const x of[-4.6,4.6]){const a=P(i,x-.42,7.28),b=P(i,x+.42,7.28),d=P(j,x+.42,7.28),e=P(j,x-.42,7.28);m.quad(a,b,d,e,[2.9,1.75,.55],1)}}
      }else{
        if(!shore){strip(-W-9.6,-.02,-W-.75,-.02,[.8,.8,.8],3,30,38);strip(-W-24,-.02,-W-9.6,-.02,[.8,.8,.8],3,20,34); // other side of the freeway
        strip(-W-24.4,1,-W-24.4,0,conc,4,1,0);}
        if(!rp)strip(W+.75,1,W+.75,-1.6,dark,0,0,1);
        if(i%11===0&&!br){const a=P(i,W+1),q=P(i,W+2.4);m.box(Math.min(a[0],q[0]),-4,Math.min(a[2],q[2]),Math.max(a[0],q[0])+.8,a[1]-1,Math.max(a[2],q[2])+.8,dark,0)}
        if(!br&&!rp&&!shore&&(c/per)%4===1){strip(W+.75,1,W+.75,3.7,[.5,.6,.72],4,1.02,1.7);strip(W+.7,3.7,W+.85,3.75,[.9,.95,1],4,1,1);if(i%2===0){const f=T.A[i],a=P(i,W+.7),z=.07;m.quad([a[0]-z*Math.sin(f),a[1]+1,a[2]-z*Math.cos(f)],[a[0]+z*Math.sin(f),a[1]+1,a[2]+z*Math.cos(f)],[a[0]+z*Math.sin(f),a[1]+3.8,a[2]+z*Math.cos(f)],[a[0]-z*Math.sin(f),a[1]+3.8,a[2]-z*Math.cos(f)],steel,0)}}
        const kv=T.curv(s);if(Math.abs(kv)>.0032&&i%5===0){const sd=0,o=[W+.95,-W-.2].map((x,n)=>x),f=T.A[i];for(const x of o){if(rp&&x>0)continue;const g=(u,y,z)=>{const p=P(i,x-u,y);return[p[0]-Math.sin(f)*z,p[1],p[2]-Math.cos(f)*z]},dr=kv>0?-1:1;m.quad(g(0,1.15,0),g(.9,1.15,0),g(.9,2.25,0),g(0,2.25,0),[1.7,1.15,.05],1);const X=v=>dr>0?v:.9-v;for(const[y0,y1]of[[1.25,1.7],[2.15,1.7]])m.quad(g(X(.2),y0,.04),g(X(.42),y0,.04),g(X(.75),y1,.04),g(X(.53),y1,.04),[.01,.01,.01],1)}}
        if(br){ // hangers and main cable
          const span=T.range(s,'bridge'),u=((s-span[0])/(span[1]-span[0])*3)%1,h=2.2+30*Math.pow(Math.abs(u-.5)*2,2),h2=2.2+30*Math.pow(Math.abs((((s1-span[0])/(span[1]-span[0])*3)%1)-.5)*2,2);
          for(const x of[W+1.2,-W-25]){if(Math.abs(h-h2)<6)m.quad(P(i,x,h),P(i,x,h+.35),P(j,x,h2+.35),P(j,x,h2),red,0);
            if(i%2===0){const l=P(i,x,h+.55);m.box(l[0]-.13,l[1],l[2]-.13,l[0]+.13,l[1]+.26,l[2]+.13,[3,2.2,1.1],1)}
            if(i%3===0){const a=P(i,x),f=T.A[i%T.N];m.quad([a[0]-.06*Math.sin(f),a[1],a[2]-.06*Math.cos(f)],[a[0]+.06*Math.sin(f),a[1],a[2]+.06*Math.cos(f)],[a[0]+.06*Math.sin(f),a[1]+h,a[2]+.06*Math.cos(f)],[a[0]-.06*Math.sin(f),a[1]+h,a[2]-.06*Math.cos(f)],red,0)}}
        }
      }
    }
    // things beside the road
    const s0=c*T.ds,sM=(c+per/2)*T.ds,tun=T.inZ(sM,'tunnel'),br=T.inZ(sM,'bridge');
    const wall=(x,z,w,d,h,rot,tint,neon,tier,random=R)=>{const ca=Math.cos(rot),sa=Math.sin(rot),q=(a,b,y)=>[x+a*ca+b*sa,y,z-a*sa+b*ca],y0=-6,seed=Math.floor(random()*900)*40;
      const f=(a0,b0,a1,b1,len)=>m.quad(q(a0,b0,y0),q(a1,b1,y0),q(a1,b1,h),q(a0,b0,h),tint,2,[[seed,0],[seed+len,0],[seed+len,h-y0],[seed,h-y0]]);
      f(-w,d,w,d,2*w);f(w,d,w,-d,2*d);f(w,-d,-w,-d,2*w);f(-w,-d,-w,d,2*d);m.quad(q(-w,d,h),q(w,d,h),q(w,-d,h),q(-w,-d,h),dark,0);
      if(!tier){if(h>26&&R()<.62){wall(x,z,w*(.55+R()*.25),d*(.55+R()*.25),h+6+R()*h*.3,rot,V.mul(tint,1.15),0,1)}
        const pc=[[.9,.25,1.6],[1.7,.2,.8],[.25,.7,1.8],[1.7,.9,.3]][Math.floor(R()*4)],e=.12,rim=(a0,b0,a1,b1)=>m.quad(q(a0,b0,h-.5),q(a1,b1,h-.5),q(a1,b1,h+.12),q(a0,b0,h+.12),pc,1);if(R()<.4){const W1=w+e,D1=d+e;rim(-W1,D1,W1,D1);rim(W1,D1,W1,-D1);rim(W1,-D1,-W1,-D1);rim(-W1,-D1,-W1,D1)}
        if(h<60)for(let i=0;i<2;i++){const a=(R()-.5)*w,b=(R()-.5)*d,c0=q(a,b,h),k=1+R()*1.6;m.box(c0[0]-k,h,c0[2]-k,c0[0]+k,h+1.2+R()*2,c0[2]+k,dark,0)}
        if(R()<.28&&h>20){const c1=q(-w-.1,-d-.1,0),c2=q(w+.1,-d-.1,0);for(const c0 of[c1,c2])m.box(c0[0]-.14,h*.25,c0[2]-.14,c0[0]+.14,h-1,c0[2]+.14,V.mul(pc,1.1),1)}}
      if(neon&&h>14){const word=NEON[Math.floor(R()*NEON.length)],cc=NEONC[Math.floor(R()*NEONC.length)],n=[...word].length,sz=Math.min(3.4,(h-6)/n/1.15),a0=neon>0?w-sz-.6:-w+.6,yt=h-1.5,z0=-d-.35,H1=sz*(n*1.125)+.5;
        m.quad(q(a0-.3,z0,yt-H1),q(a0+sz*1.13+.3,z0,yt-H1),q(a0+sz*1.13+.3,z0,yt+.3),q(a0-.3,z0,yt+.3),V.mul(cc,.055),1);for(const e of[a0-.35,a0+sz*1.13+.25])m.quad(q(e,z0-.05,yt-H1),q(e+.12,z0-.05,yt-H1),q(e+.12,z0-.05,yt+.3),q(e,z0-.05,yt+.3),cc,1);
        glyphs(m,word,16,(u,v)=>q(a0+(1.13-u)*sz,z0-.08,yt-v*sz),cc,true)}
      if(h>58){m.box(x-.5,h,z-.5,x+.5,h+9,z+.5,dark,0);m.box(x-.7,h+9,z-.7,x+.7,h+10.2,z+.7,[2.4,.15,.1],1)}};
    const nearX=T.EXITS.some(e=>c+per>e.i-36&&c<e.i+76);if(!tun&&!br&&!T.inZ(sM,'island')&&!T.inZ(sM,'marin')&&!T.inZ(sM,'caldecott')){for(let k=0;k<15;k++){const side=nearX&&k%3!==2?-1:R()<.6?1:-1,far=k%3===2,i=c+Math.floor(R()*per),w=7+R()*11,d=7+R()*11,o=(side>0?W+14:W+40)+Math.max(w,d)*1.2+(far?70+R()*120:R()*26)+(nearX&&side>0?34:0),
        a=P(i,side*o),down=.5+.5*Math.sin(s0/T.L*12.6+1),h=T.Y[i%T.N]+(far?20+R()*70*(.4+down):-4+R()*34*(.5+down)),sh=R();
        wall(a[0],a[2],w,d,Math.max(10,h),T.A[i%T.N]+(!far&&k%3===0?0:R()<.3?.4:0),sh<.33?[.10,.13,.2]:sh<.66?[.08,.1,.16]:[.13,.13,.17],!far&&k%3===0?side:0)}
    }
    // overhead signs count down to the next exit
    const gantry=(i,kind,e)=>{const f=T.A[i],sf=Math.sin(f),cf=Math.cos(f),g=dz=>(x,y)=>{const p=P(i,x,y);return[p[0]-sf*dz,p[1],p[2]-cf*dz]},B=(xa,ya,xb,yb,cc,mat,dz=0)=>{const q=g(dz);m.quad(q(xa,ya),q(xb,ya),q(xb,yb),q(xa,yb),cc,mat)},st=[.3,.29,.35],tp=tun?6.9:7.6,ex=e?T.ramp(i):0,R0=ex?ex.out+.5:W+.5;
      if(!tun)for(const x of[-W-.6,R0])m.box(P(i,x)[0]-.22,P(i,x)[1],P(i,x)[2]-.22,P(i,x)[0]+.22,P(i,x)[1]+tp+1.2,P(i,x)[2]+.22,st,0);
      const xa=-W-.6,xb=R0;for(const y of[tp-.9,tp+.9])B(xa,y,xb,y+.16,st,0);for(let k=0,n=12;k<n;k++){const x0=mix(xa,xb,k/n),x1=mix(xa,xb,(k+1)/n),q=g(0),u=k%2;m.quad(q(x0,u?tp-.8:tp+.8),q(x1,u?tp+.8:tp-.8),q(x1,u?tp+.98:tp-.62),q(x0,u?tp-.62:tp+.98),st,0)}
      const board=(cx,w,h,lines)=>{const y0=tp-h/2;B(cx-w/2-.07,y0-.07,cx+w/2+.07,y0+h+.07,[1.5,1.65,1.55],1,.2);B(cx-w/2,y0,cx+w/2,y0+h,[.012,.2,.105],1,.24);for(const[t,px,sz,y,dx=0]of lines){const G=raster(t,px,false),tw=G.w/px*sz;glyphs(m,t,px,(a,b)=>g(.29)(cx+dx-tw/2+a*sz,y0+y-b*sz),[1.8,1.95,1.85])}
        for(const x of[-w/4,w/4]){const l=g(.9)(cx+x,y0+h+.35);m.box(l[0]-.3,l[1],l[2]-.12,l[0]+.3,l[1]+.1,l[2]+.12,[3,2.3,1.2],1)}};
      const D=(cx,y,up)=>{const q=g(.29),c1=[1.8,1.95,1.85];if(up){m.quad(q(cx-.42,y),q(cx-.26,y-.14),q(cx+.3,y+.42),q(cx+.14,y+.56),c1,1);m.quad(q(cx-.12,y+.72),q(cx+.46,y+.72),q(cx+.46,y+.54),q(cx-.12,y+.54),c1,1);m.quad(q(cx+.28,y+.72),q(cx+.46,y+.72),q(cx+.46,y+.14),q(cx+.28,y+.14),c1,1)}else{m.quad(q(cx-.09,y+.6),q(cx+.09,y+.6),q(cx+.09,y+.25),q(cx-.09,y+.25),c1,1);m.quad(q(cx-.32,y+.3),q(cx+.32,y+.3),q(cx,y),q(cx,y),c1,1)}};
      if(kind==='district'){
        const size=Math.min(1,17/e.length);
        board(0,13.8,2.3,[[e,22,size,2.02]]);
        for(const x of [-4,0,4])D(x,tp-1.04);
        return;
      }
      if(kind==='loop'){board(0,8.2,2.2,[['BAYSIDE LOOP',30,1,1.95]]);for(const x of[-2.7,0,2.7])D(x,tp-1.02);return}
      if(kind==='here'){board(-3.1,6.6,2.1,[['BAYSIDE LOOP',30,.82,1.85]]);D(-3.1,tp-.95);board(5.2,5.4,2.5,[['EXIT '+e.n,26,.62,2.38,1],[e.name,28,.86,1.5,-.45]]);D(7,tp-1.02,1);return}
      const mi=T.mod(e.i*T.ds-i*T.ds)/1609,txt=mi<.36?'1/4 MILE':mi<.65?'1/2 MILE':mi<1.4?'1 MILE':Math.round(mi)+' MILES';
      board(4.4,5,2.9,[['EXIT '+e.n,26,.62,2.78],[e.name,28,.95,2.05],[txt,26,.62,.95]]);if(!tun)board(-3.4,6.2,1.7,[['BAYSIDE LOOP',30,.78,1.45]])};
    for(const e of T.EXITS)if(e.i-34>=c&&e.i-34<c+per)gantry(e.i-34,'here',e);
    for(const [start,label] of T.regions){
      const i=Math.round(start/T.ds);
      if(i>=c&&i<end) gantry(i,'district',label);
    }
    if(br){const a=P(c,W+1),y=.4;for(const side of[1,-1])m.quad(P(c,side>0?W+3:-W-26,-a[1]+y),P(c,side*900,-a[1]+y),P(c+per,side*900,-a[1]+y),P(c+per,side>0?W+3:-W-26,-a[1]+y),[.03,.035,.06],7)}
    if(false){const o=P(c+20,-W-95),Ht=125,r=y=>15*Math.pow(1-y/Ht,1.8)+.7,or=[2.3,.62,.14],wh=[1.9,1.8,1.6];for(let y=0;y<Ht;y+=6.25){const y1=y+6.25,a=r(y),b=r(y1),cc=Math.floor(y/25)%2?wh:or,t=.35;
      for(const[u,v]of[[1,1],[-1,1],[-1,-1],[1,-1]]){const A=[o[0]+u*a,y,o[2]+v*a],B=[o[0]+u*b,y1,o[2]+v*b],C=[o[0]-v*b,y1,o[2]+u*b];for(const[E,F]of[[A,B],[A,C]])for(const ax of[[t,0,0],[0,0,t]])m.quad(V.sub(E,ax),V.add(E,ax),V.add(F,ax),V.sub(F,ax),V.mul(cc,E===A&&F===C?.55:1),1)}}
      m.box(o[0]-8,62,o[2]-8,o[0]+8,66,o[2]+8,[1.6,1.5,1.3],1);m.box(o[0]-.5,Ht,o[2]-.5,o[0]+.5,Ht+4,o[2]+.5,[3,.15,.1],1)}
    // Across the shipping channel. Use an independent seed to preserve city placement.
    if(br){
      const harbor=rng(369+c);
      for(let k=0;k<9;k++){
        const i=c+4+k*4, h=22+harbor()*66, x=-145-harbor()*66;
        const [a,,z]=P(i,x);
        wall(a,z,7+harbor()*5,8,h,T.A[i], [.23,.19,.44],0,1,harbor);
        if(h>68)m.box(a-.34,h,z-.34,a+.34,h+.85,z+.34,[2,.04,.26],1);
      }
      // Stack fluted containers on the quay, with the long side facing traffic.
      for(let k=0;k<12;k++){
        const i=c+3+k*3, x=48+5*(k%2), a=P(i,x), angle=T.A[i];
        const right=[-Math.cos(angle),0,Math.sin(angle)], forward=[Math.sin(angle),0,Math.cos(angle)];
        const corner=(u,v,y)=>V.add(V.add(V.add(a,V.mul(right,u)),V.mul(forward,v)),[0,y,0]);
        const face=(u,v,r,t,y,h,color,mat=0)=>m.quad(corner(u,v,y),corner(r,t,y),corner(r,t,h),corner(u,v,h),color,mat);
        face(-2,-6,-2,6,-22,-2,[.16,.16,.24]);
        for(let level=0;level<=k%4;level++){
          const y=-2+2.6*level,h=y+2.53;
          const paint=[[.62,.075,.14],[.055,.23,.49],[.71,.34,.08]][(k+level)%3];
          face(-1.3,-5.8,-1.3,5.8,y,h,paint);
          for(const end of [-5.8,5.8])face(-1.3,end,1.3,end,y,h,V.mul(paint,.62));
          for(let v=-5.6;v<5.7;v+=.74)face(-1.34,v,-1.34,v+.12,y+.1,h-.1,V.mul(paint,.44));
          face(-1.34,-5.8,-1.34,-5.1,h-.26,h-.16,[1,.53,.13],1);
          m.quad(corner(-1.3,-5.8,h),corner(1.3,-5.8,h),corner(1.3,5.8,h),corner(-1.3,5.8,h),paint);
        }
      }
    }
    // Port gantries on the outer waterfront, batched into the bridge chunks.
    if(br && (c/per)%2===0){
      const i=c+Math.floor(per/2), steel=[.65,.32,.17], amber=[2.4,1.1,.32];
      const beam=(a,b,h,k,w)=>m.quad(P(i,a,h),P(i,b,k),P(i,b,k+w),P(i,a,h+w),steel);
      const light=(x,y)=>{const [a,b,d]=P(i,x,y);m.box(a-.32,b,d-.32,a+.32,b+.6,d+.32,amber,1)};
      beam(74,130,-9,-9,8);
      for(const x of [86,112]){
        beam(x,x<100?94:104,-1,25,3);
        beam(x,99,26,43,.65);
      }
      beam(98,100,25,25,19);
      beam(53,125,24,24,2);
      beam(53,99,26,44,.42);
      beam(99,125,44,26,.42);
      for(const x of [53,71,89,107,125])light(x,26);
      light(99,45);
    }
    // bridge towers sit at the cable peaks
    for(const sp of T.zone.bridge){for(let k=0;k<=3;k++){const ts=mix(sp[0],sp[1],k/3),i=Math.round(ts/T.ds);if(i>=c&&i<c+per)for(const x of[W+1.2,-W-25]){const p=P(i,x),b=1.1;m.box(p[0]-b,-6,p[2]-b,p[0]+b,p[1]+36,p[2]+b,red,0);m.box(p[0]-.5,p[1]+36,p[2]-.5,p[0]+.5,p[1]+37,p[2]+.5,[2.6,.15,.1],1)}
      if(i>=c&&i<c+per)for(const[y0,y1]of[[15.6,25],[26.6,34]])for(const sd of[0,1]){const xa=W+1.2,xb=-W-25,xm=(xa+xb)/2;for(const[p,q]of[[xa,xm],[xm,xb]])m.quad(P(i,p,sd?y0:y1-.9),P(i,q,sd?y1-.9:y0),P(i,q,sd?y1:y0+.9),P(i,p,sd?y0+.9:y1),red,0)}
      if(i>=c&&i<c+per)for(const y of[14,25,34])m.quad(P(i,W+1.2,y),P(i,-W-25,y),P(i,-W-25,y+1.6),P(i,W+1.2,y+1.6),red,0)}}
    // lamp posts
    if(!tun)for(let k=Math.ceil(s0/T.lamp);k*T.lamp<end*T.ds;k++){const s=k*T.lamp;if(T.inZ(s,'tunnel'))continue;const o=T.at(s,-W-.55),f=o.a,px=o.p,rt=[-Math.cos(f),0,Math.sin(f)],fw=[Math.sin(f),0,Math.cos(f)];
      const bar=(a,b,t,ax)=>m.quad(V.add(a,V.mul(ax,-t)),V.add(a,V.mul(ax,t)),V.add(b,V.mul(ax,t)),V.add(b,V.mul(ax,-t)),steel,0);
      const top=V.add(px,[0,9,0]);bar(px,top,.09,rt);bar(px,top,.09,fw);for(const q of[3.4,-3.4]){const e=V.add(V.add(top,V.mul(rt,q)),[0,.5,0]);bar(top,e,.06,[0,1,0]);const h=V.add(e,[0,-.1,0]);m.quad(V.add(V.add(h,V.mul(rt,-.5)),V.mul(fw,.2)),V.add(V.add(h,V.mul(rt,.5)),V.mul(fw,.2)),V.add(V.add(h,V.mul(rt,.5)),V.mul(fw,-.2)),V.add(V.add(h,V.mul(rt,-.5)),V.mul(fw,-.2)),[3,1.7,.7],1)}}
    chunks.push({s:sM,mesh:m});
  }
  return chunks.concat(shore?buildIsland(T):[],buildLandmarks(T));
}
// The ground inside the island loop: a coarse height field blended from the road around it, with trees.
// Cut into tiles; each tile is keyed to its nearest piece of road.
function buildIsland(T){
  const R=rng(415),W=T.W,C=14,x0=Math.min(...T.X)-C,z0=Math.min(...T.Z)-C,nx=Math.ceil((Math.max(...T.X)+C-x0)/C),nz=Math.ceil((Math.max(...T.Z)+C-z0)/C),pts=[];
  for(let i=0;i<T.N;i+=4)pts.push([T.X[i],T.Z[i],T.Y[i],i]);
  const inside=(x,z)=>{let f=false;for(let a=0,b=pts.length-1;a<pts.length;b=a++){const[xa,za]=pts[a],[xb,zb]=pts[b];if((za>z)!==(zb>z)&&x<(xb-xa)*(z-za)/(zb-za)+xa)f=!f}return f};
  const sample=(x,z)=>{let w=0,h=0,d=1e9,n=0;for(const q of pts){const e=(q[0]-x)**2+(q[1]-z)**2,k=1/(e*e+4e4);w+=k;h+=k*q[2];if(e<d){d=e;n=q[3]}}d=Math.sqrt(d);return{h:h/w-1.3+Math.min(7,Math.max(0,d-24)*.09),d,i:n,ok:inside(x,z)||d<W*.6}};
  const g=[];for(let b=0;b<=nz;b++)for(let a=0;a<=nx;a++)g.push(sample(x0+a*C,z0+b*C));
  const tiles=new Map(),tile=(a,b,i)=>{const k=(a>>3)+','+(b>>3);if(!tiles.has(k))tiles.set(k,{m:new Mesh(),i});return tiles.get(k).m},at=(a,b)=>g[b*(nx+1)+a];
  const clear=(LANDMARKS.isle||[]).filter(l=>l.at).map(l=>[...l.at,l.k==='factory'?100:l.k==='tower'?34:46]);
  for(let b=0;b<nz;b++)for(let a=0;a<nx;a++){const q=[at(a,b),at(a+1,b),at(a+1,b+1),at(a,b+1)];if(!q.every(v=>v.ok))continue;const m=tile(a,b,q[0].i),v=(k,da,db)=>[x0+(a+da)*C,q[k].h,z0+(b+db)*C],sh=.85+((a*7+b*13)%5)*.07;
    m.quad(v(0,0,0),v(3,0,1),v(2,1,1),v(1,1,0),[.07*sh,.115*sh,.085*sh],0);
    if(R()<.3){const x=x0+(a+R())*C,z=z0+(b+R())*C,s=sample(x,z);if(s.d<W+13||clear.some(([cx,cz,r])=>Math.hypot(x-cx,z-cz)<r))continue;
      const bloom=R()<.22,h=bloom?6+R()*3:9+R()*8,r=bloom?h*.48:h*.26,y=s.h-.4,n=6,ring=(k,rr,yy)=>{const t=k/n*6.2832;return[x+Math.cos(t)*rr,yy,z+Math.sin(t)*rr]},c=bloom?[.62,.25,.42]:[.045,.1,.075];m.box(x-.22,y,z-.22,x+.22,y+h*.4,z+.22,[.09,.06,.05],0);
      for(let k=0;k<n;k++)if(bloom){m.quad(ring(k,r*.55,y+h*.35),ring(k+1,r*.55,y+h*.35),ring(k+1,r,y+h*.62),ring(k,r,y+h*.62),c,0);m.quad(ring(k,r,y+h*.62),ring(k+1,r,y+h*.62),ring(k+1,r*.35,y+h),ring(k,r*.35,y+h),V.mul(c,1.25),0)}
        else m.quad(ring(k,r,y+h*.22),ring(k+1,r,y+h*.22),ring(k+1,.05,y+h),ring(k,.05,y+h),V.mul(c,k%2?1:1.3),0)}}
  return[...tiles.values()].filter(t=>t.m.d.length).map(t=>({s:t.i*T.ds,mesh:t.m,island:true,keep:true}));
}
// ---------- landmarks: piers, cranes, arenas, the airport and the views ----------
// Placed in the same authoring frame as the route control points, so they move
// with the map. Each landmark is batched into its own chunk keyed to the nearest
// road sample, so it streams in with the road like everything else. Shapes are
// simple and few, to stay inside the mobile geometry budget.
const LANDMARKS = (() => {
  const SFO = [[1280,1735],[2313,1446]];
  return {
    bay:[
      // San Francisco: numbered piers on the bay side, the pyramid tower downtown, the pier park meet.
      {k:'pier',at:[300,-150],yaw:1.57,name:'PIER 9'},{k:'pier',at:[300,90],yaw:1.57,name:'PIER 30'},{k:'pier',at:[300,330],yaw:1.57,name:'PIER 39'},
      {k:'pyramid',at:[-230,120],h:150},{k:'tower',at:[-200,380],h:95},{k:'tower',at:[-260,-120],h:110},
      {k:'park',at:[450,960],name:'BAYSIDE PIER PARK'},
      {k:'bridge',from:[1074,206],to:[3841,-248],towers:[[1735,103],[2106,83],[2767,-41]],col:'#d8dce6'},
      {k:'island',at:[2313,83],r:150,name:'YERBA BUENA'},{k:'tower',at:[2313,60],h:120,roof:true},
      // Daly City: Top of the Hill sign and the night market.
      {k:'market',at:[-160,1380],name:'DALY CITY NIGHT MARKET'},{k:'lookout',at:[340,1150],name:'TOP OF THE HILL'},
      // Silicon Techville and SFO.
      {k:'runway',from:SFO[0],to:SFO[1]},{k:'plane',at:[1800,1560],yaw:-.27},{k:'plane',at:[1500,1700],yaw:2.9},
      {k:'ctower',at:[1900,1120]},{k:'dome',at:[1446,1198],r:75,name:'KILLER WHALES'},
      {k:'kart',at:[900,1660],name:'RUNWAY KARTS'},{k:'meet',at:[1150,1840],name:'RUNWAY ROW MEET'},
      {k:'lookout',at:[260,1960],name:'TECHVILLE LOOKOUT'},{k:'tower',at:[700,1400],h:80},{k:'tower',at:[2600,1880],h:70},
      // Bay traffic.
      {k:'ship',at:[3600,560],yaw:.4,len:120},{k:'ship',at:[1652,826],yaw:-.3,len:45},{k:'ship',at:[2561,867],yaw:.2,len:45},
      // East Bay: port cranes, the drag strip and the diner.
      {k:'crane',at:[4300,-560]},{k:'crane',at:[4470,-600]},{k:'crane',at:[4640,-640]},{k:'crane',at:[4810,-600]},
      {k:'drag',from:[4250,-300],to:[4250,-80],name:'SHIPYARD STRIP'},{k:'diner',at:[4380,-200],name:'SHIPYARD DINER'},
      // Mid-bay rock with a lighthouse.
      {k:'island',at:[2685,-578],r:80,name:''},{k:'cellhouse',at:[2675,-570],name:'ALCATRAZ'},{k:'lighthouse',at:[2715,-600]},
      // Future roads, closed for now: PCH from South City, north from Marin to a speedway, I-5 south past the Caldecott.
      {k:'stub',at:[60,900],yaw:-1.2,name:'PCH · CLOSED'},{k:'stub',at:[1000,-900],yaw:.2,name:'NORTH · SPEEDWAY · CLOSED'},{k:'stub',at:[4120,-560],yaw:1.4,name:'I-5 SOUTH · LA · CLOSED'},
      // Richmond and Vallejo: the theme park, the Delta catfish shack, industry.
      {k:'wheel',at:[3150,-1360],r:30,col:'#b060ff'},{k:'wheel',at:[3400,-1380],r:26,col:'#4f7dff'},{k:'sign',at:[3275,-1300],y:8,name:'CARQUINEZ THRILL PARK'},
      {k:'diner',at:[3720,-1330],name:'DELTA CATFISH SHACK'},{k:'stack',at:[2950,-1350]},{k:'stack',at:[3010,-1310]},
      // Marin: the arena and the drift stadium.
      {k:'dome',at:[1239,-1120],r:55,name:'RIDGELINE ARENA'},{k:'kart',at:[1050,-930],name:'MARIN DRIFT STADIUM'}
    ],
    sf:[
      {k:'pier',at:[80,130],yaw:0,name:'PIER 9'},{k:'pier',at:[400,100],yaw:0,name:'PIER 30'},{k:'pier',at:[760,10],yaw:.3,name:'PIER 39'},
      {k:'park',at:[1250,-80],name:'BAYSIDE PIER PARK'},
      {k:'bridge',from:[1350,250],to:[2900,-150],towers:[[1800,140],[2300,20]],col:'#d8dce6'},
      {k:'pyramid',at:[700,-1120],h:150},{k:'tower',at:[1150,-1000],h:90},{k:'tower',at:[-600,-700],h:80},
      {k:'market',at:[-470,-1950],name:'DALY CITY NIGHT MARKET'},{k:'lookout',at:[1180,-2280],name:'TOP OF THE HILL'},
      {k:'diner',at:[-520,-1250],name:'MISSION TAQUERIA'},{k:'diner',at:[1180,-420],name:'PIER CRAB BOIL'}
    ],
    marin:[
      {k:'lookout',at:[320,-580],name:'GATE OVERLOOK'},
      {k:'bridge',from:[-1100,700],to:[-300,1500],towers:[[-850,950],[-550,1250]],col:'#c8402a',tall:1.4},
      {k:'dome',at:[-560,-560],r:50,name:'RIDGELINE ARENA'},{k:'kart',at:[120,-1200],name:'MARIN DRIFT KARTS'},
      {k:'market',at:[260,180],name:'MARIN MINI-JAPAN'}
    ],
    yb:[
      {k:'tower',at:[0,-190],h:140,roof:true},{k:'sign',at:[0,-150],y:40,name:'ISLAND ROOFTOP'},
      {k:'bridge',from:[-1800,-1700],to:[-1100,-2300],towers:[[-1600,-1870],[-1300,-2130]],col:'#c8402a'},
      {k:'pyramid',at:[-1650,250],h:150},{k:'tower',at:[-1550,500],h:100},
      {k:'crane',at:[1550,-250]},{k:'crane',at:[1650,-150]},{k:'crane',at:[1550,250]}
    ],
    isle:[
      {k:'tower',at:[20,-190],h:120,roof:true},{k:'tower',at:[110,-215],h:150,roof:true},{k:'tower',at:[200,-195],h:130,roof:true},
      {k:'radar',at:[690,-385],r:26},{k:'factory',at:[-250,90],name:'369 FACTORY'},{k:'marina',at:[700,490],name:'MARINA'},
      {k:'bridge',from:[-800,60],to:[-2100,-60],towers:[[-1100,32],[-1700,-23]],col:[.5,.5,.6],tall:1.5},
      {k:'bridge',from:[1000,-120],to:[2100,-60],towers:[[1400,-98]],col:[.62,.62,.68],tall:1.5},
      {k:'pyramid',at:[-2150,420],h:190},{k:'tower',at:[-2050,560],h:150},{k:'tower',at:[-2200,250],h:170},{k:'tower',at:[-2060,120],h:120},
      {k:'crane',at:[2150,150]},{k:'crane',at:[2200,300]}
    ]
  };
})();
function buildLandmarks(T){
  const r = T.route || {circuit:'bay'}, list = LANDMARKS[r.circuit] || [], sc = r.circuit === 'bay' ? 1.15 : r.circuit === 'yb' || r.circuit === 'isle' ? 1 : .8;
  const out = [], col = h => typeof h === 'string' ? hex(h) : h;
  const near = (x,z) => { let b = 0, d = Infinity; for (let i = 0; i < T.N; i += 2){ const q = (T.X[i]-x)**2+(T.Z[i]-z)**2; if (q < d){ d = q; b = i; } } return {i:b, d:Math.sqrt(d)}; };
  const steel=[.42,.42,.5], dark=[.07,.07,.1], warm=[2.6,1.5,.5], white=[2.4,2.4,2.5];
  for (const L of list){
    const m = new Mesh(), P = ([x,z]) => [x*sc, z*sc], c = P(L.at || L.from), n = near(...c);
    const ob = (cx,cz,y0,w,d,h,yaw,cc,mat=0) => { const ca=Math.cos(yaw), sa=Math.sin(yaw), q=(a,b,y)=>[cx+a*ca+b*sa,y,cz-a*sa+b*ca];
      const f=(a0,b0,a1,b1)=>m.quad(q(a0,b0,y0),q(a1,b1,y0),q(a1,b1,y0+h),q(a0,b0,y0+h),cc,mat,mat===2?[[0,0],[2*w,0],[2*w,h],[0,h]]:undefined);
      f(-w,d,w,d);f(w,d,w,-d);f(w,-d,-w,-d);f(-w,-d,-w,d);m.quad(q(-w,d,y0+h),q(w,d,y0+h),q(w,-d,y0+h),q(-w,-d,y0+h),cc,mat===2?0:mat); };
    const cyl = (cx,cz,y0,r0,r1,h,cc,mat=0,sides=12) => { for (let k=0;k<sides;k++){ const a=k/sides*6.2832, b=(k+1)/sides*6.2832;
      m.quad([cx+Math.cos(a)*r0,y0,cz+Math.sin(a)*r0],[cx+Math.cos(b)*r0,y0,cz+Math.sin(b)*r0],[cx+Math.cos(b)*r1,y0+h,cz+Math.sin(b)*r1],[cx+Math.cos(a)*r1,y0+h,cz+Math.sin(a)*r1],cc,mat); } };
    const text = (t,cx,cz,y,size,yaw,cc) => { if (!t) return; const g = raster(t,16,false), w = g.w/16*size, ca=Math.cos(yaw), sa=Math.sin(yaw);
      ob(cx,cz,y-size*.25,w/2+size*.3,.3,size*1.5,yaw,V.mul(cc,.05),1);
      glyphs(m,t,16,(u,v)=>[cx+(w/2-u*size)*ca-.5*sa, y+size*1.1-v*size, cz-(w/2-u*size)*sa-.5*ca],cc,false); };
    const [x,z] = c, y = (L.y ?? 0)*sc, yaw = L.yaw ?? 0, roadY = T.Y[n.i];
    switch (L.k){
      case 'pier': ob(x,z,-6,8,60,7.5,yaw,[.2,.18,.2]); ob(x,z,1.5,6,40,9,yaw,[.16,.16,.24],2); text(L.name,x+Math.sin(yaw)*-62,z+Math.cos(yaw)*-62,8,4.2,yaw,[2.8,1.6,.4]); break;
      case 'pyramid': for (let k=0;k<10;k++){ const f=1-k/10; ob(x,z,-6+k*L.h/10,26*f+3,26*f+3,L.h/10,0,[.11,.12,.18],2); } ob(x,z,L.h,.6,.6,40,0,[2.6,.3,.2],1); break;
      case 'tower': ob(x,z,-6,22,18,L.h,.2,[.09,.11,.17],2); if (L.roof){ ob(x,z,L.h,24,20,1.2,.2,[.4,.3,.6],1); for (const s of [-1,1]) ob(x+s*18,z,L.h+1.2,.3,18,1.1,.2,warm,1); } else ob(x,z,L.h,1,1,8,0,[2.4,.2,.15],1); break;
      case 'bridge': { const [a,b] = [P(L.from),P(L.to)], len=Math.hypot(b[0]-a[0],b[1]-a[1]), yw=Math.atan2(b[0]-a[0],b[1]-a[1])+1.5708, cc=col(L.col), H=95*(L.tall||1);
        ob((a[0]+b[0])/2,(a[1]+b[1])/2,40,len/2,12,3,yw,V.mul(cc,.45));
        for (let k=0;k<=24;k++){ const f=k/24; ob(mix(a[0],b[0],f),mix(a[1],b[1],f),43,.8,13,.6,yw,warm,1); }
        for (const t of L.towers){ const [tx,tz]=P(t); for (const s of [-1,1]) ob(tx+Math.cos(yw+1.57)*s*10,tz-Math.sin(yw+1.57)*s*10,-4,2.4,2.4,H,yw,cc); ob(tx,tz,H-8,2,12,3,yw,cc); ob(tx,tz,H,1,1,2,0,[3,.2,.1],1); }
        break; }
      case 'island': cyl(x,z,-8,L.r,L.r*.55,22,[.05,.09,.07]); cyl(x,z,14,L.r*.55,L.r*.2,14,[.04,.08,.06]); break;
      case 'lighthouse': cyl(x,z,26,4,3,26,[.85,.85,.8]); ob(x,z,52,3.5,3.5,4,0,white,1); break;
      case 'market': for (let k=0;k<8;k++){ const sx=x+(k%4-1.5)*14, sz=z+(k<4?-9:9); ob(sx,sz,roadY-1,5,4,3.5,0,[.16,.1,.12]); ob(sx,sz,roadY+2.5,5.6,4.6,.5,0,[[2.6,.5,.3],[2.6,1.8,.3],[.4,2,1.2],[2.2,.4,1.6]][k%4],1); }
        for (let k=0;k<14;k++) ob(x+(k-6.5)*5,z,roadY+6+Math.sin(k)*.6,.5,.5,.8,0,warm,1); text(L.name,x,z-16,roadY+7,2.6,0,[2.4,1.2,.6]); break;
      case 'lookout': ob(x,z,roadY-1,12,8,1,0,[.25,.25,.28]); for (let k=-2;k<=2;k++) ob(x+k*5,z-8,roadY,.15,.15,1.1,0,steel); ob(x,z-8,roadY+1,12,.12,.12,0,steel); text(L.name,x,z+8,roadY+3,2.2,0,[.4,1.9,2.6]); break;
      case 'runway': { const [a,b]=[P(L.from),P(L.to)], len=Math.hypot(b[0]-a[0],b[1]-a[1]), yw=Math.atan2(b[0]-a[0],b[1]-a[1])+1.5708, mx=(a[0]+b[0])/2, mz=(a[1]+b[1])/2;
        ob(mx,mz,-.4,len/2,30,.4,yw,[.12,.12,.14]); for (let k=0;k<=40;k++){ const f=k/40, px=mix(a[0],b[0],f), pz=mix(a[1],b[1],f); for (const s of [-1,1]) ob(px+Math.cos(yw)*0+Math.sin(yw)*s*30,pz+Math.cos(yw)*s*30,0,.6,.6,.5,0,k%5?white:[2.6,.2,.1],1); if(k%2) ob(px,pz,0,6,.5,.05,yw,[1,1,1],1); }
        break; }
      case 'plane': ob(x,z,4,32,3,4,yaw,[.85,.86,.9]); ob(x,z,5,6,22,.8,yaw,[.75,.76,.8]); ob(x-Math.sin(yaw)*28,z-Math.cos(yaw)*28,7,1,8,.6,yaw,[.75,.76,.8]); ob(x-Math.sin(yaw)*29,z-Math.cos(yaw)*29,8,3,.4,8,yaw,[.2,.3,.8]);
        for (const s of [-1,1]) ob(x+Math.cos(yaw)*s*22,z-Math.sin(yaw)*s*22,5,.5,.5,.5,0,s>0?[.2,2.5,.3]:[2.5,.2,.2],1); break;
      case 'ctower': cyl(x,z,-4,5,3,58,[.7,.72,.76]); cyl(x,z,54,8,10,8,[.3,1.2,1.6],1); break;
      case 'dome': for (let k=0;k<7;k++){ const a0=k/7*1.5708, a1=(k+1)/7*1.5708; cyl(x,z,Math.sin(a0)*L.r*.55,Math.cos(a0)*L.r,Math.cos(a1)*L.r,(Math.sin(a1)-Math.sin(a0))*L.r*.55,k%2?[.12,.16,.3]:[.18,.24,.42],0,16); }
        cyl(x,z,0,L.r*1.02,L.r*1.02,2,[.3,1.4,2.6],1,16); text(L.name,x,z+L.r+4,10,5,0,[.5,1.8,2.8]); break;
      case 'kart': for (let k=0;k<24;k++){ const a=k/24*6.2832, b=(k+1)/24*6.2832, R1=[40,22], R2=[52,34], e=(t,R)=>[x+Math.cos(t)*R[0],roadY-.6,z+Math.sin(t)*R[1]];
          m.quad(e(a,R1),e(b,R1),e(b,R2),e(a,R2),[1,1,1],3,[[0,0],[1,0],[1,1],[0,1]]); if (k%2) ob(...[e(a,R2)[0],e(a,R2)[2]],roadY-.6,.7,.7,.7,0,k%4===1?[1.8,.2,.1]:[1.6,1.6,1.6],k%4===1?1:0); }
        text(L.name,x,z-40,roadY+4,3,0,[2.6,.6,1.4]); break;
      case 'park': ob(x,z,-1,70,45,1,0,[.18,.16,.2]); for (let k=0;k<6;k++) ob(x-55+k*22,z-38,0,7,5,5,0,[.2,.12,.24]); for (let k=0;k<6;k++) ob(x-55+k*22,z-38,5,7.4,5.4,.5,0,[[2.6,.4,.9],[.4,1.6,2.6]][k%2],1);
        text(L.name,x,z-48,9,4,0,[2.8,1.4,.4]); { const kx=x+20, kz=z+10; for (let k=0;k<16;k++){ const a=k/16*6.2832, b=(k+1)/16*6.2832, e=(t,R)=>[kx+Math.cos(t)*R*1.6,0,kz+Math.sin(t)*R]; m.quad(e(a,16),e(b,16),e(b,24),e(a,24),[1,1,1],3); } } break;
      case 'meet': ob(x,z,-1,60,30,1,0,[.2,.2,.24]); for (let k=0;k<10;k++) ob(x-50+k*11,z,6,.3,.3,.3,0,white,1); for (let k=0;k<5;k++) ob(x-40+k*20,z,0,.2,.2,6,0,steel); text(L.name,x,z-32,7,3.4,0,[2.8,2.4,.6]); break;
      case 'ship': ob(x,z,-2,L.len/2,L.len/9,6,yaw,[.82,.82,.86]); ob(x,z,4,L.len/2.6,L.len/11,L.len/18,yaw,[.9,.9,.92],2); for (let k=-4;k<=4;k++) ob(x+Math.sin(yaw)*k*L.len/10,z+Math.cos(yaw)*k*L.len/10,4.5,.6,L.len/9+.1,.4,yaw,warm,1); break;
      case 'crane': { const cc=[.85,.32,.12]; for (const [u,v] of [[-9,-9],[9,-9],[-9,9],[9,9]]) ob(x+u,z+v,-4,.9,.9,40,0,cc); ob(x,z,36,11,11,2,0,cc); ob(x-30,z,40,48,1.4,2.4,0,cc); ob(x,z,40,1.5,1.5,22,0,cc); ob(x+16,z,61,1,1,1,0,[3,.2,.1],1); break; }
      case 'drag': { const [a,b]=[P(L.from),P(L.to)], yw=Math.atan2(b[0]-a[0],b[1]-a[1])+1.5708, len=Math.hypot(b[0]-a[0],b[1]-a[1]);
        ob((a[0]+b[0])/2,(a[1]+b[1])/2,-.3,len/2,9,.3,yw,[.13,.13,.15]); for (let k=0;k<5;k++) ob(a[0],a[1]+k*.01,1+k*1.1,.5,.5,.5,0,k<3?[2.6,1.6,.2]:[.3,2.6,.4],1); text(L.name,a[0],a[1]-14,6,3,0,[2.6,.3,.2]); break; }
      case 'diner': ob(x,z,roadY-2,16,9,7,0,[.85,.8,.72]); ob(x,z,roadY+4.8,16.4,9.4,.6,0,[.2,1.8,2.2],1); text(L.name,x,z-10,roadY+7,2.4,0,[2.8,.4,.6]); break;
      case 'wheel': { const cc=col(L.col), R=L.r*sc; for (let k=0;k<20;k++){ const a=k/20*6.2832, b=(k+1)/20*6.2832, e=(t,r)=>[x+Math.cos(t)*r,R+6+Math.sin(t)*r,z];
          m.quad(e(a,R),e(b,R),e(b,R+1),e(a,R+1),V.mul(cc,2),1); if (k%2===0) m.quad(e(a,.4),e(a+.03,.4),e(a+.03,R),e(a,R),V.mul(cc,.8),1); }
        ob(x-R*.5,z,0,.8,.8,R+6,0,steel); ob(x+R*.5,z,0,.8,.8,R+6,0,steel); break; }
      case 'stack': cyl(x,z,-4,6,4,70,[.3,.28,.3]); ob(x,z,66,4,4,1,0,[2.6,.2,.1],1); break;
      case 'cellhouse': ob(x,z,26,22,9,9,.3,[.62,.6,.55],2); ob(x,z,35,22.4,9.4,.6,.3,[.3,.3,.3]); text(L.name,x,z+12,38,3,0,[2.4,2.2,1.8]); break;
      case 'stub': { const ca=Math.sin(yaw), cb=Math.cos(yaw), ry=roadY-.4; ob(x,z,ry-.3,4.5,40,.3,yaw,[.13,.13,.15]); for (let k=-2;k<=2;k++) ob(x+Math.cos(yaw)*k*1.8-ca*38,z-Math.sin(yaw)*k*1.8-cb*38,ry,.8,.25,1.1,yaw,k%2?[2.6,.9,.1]:[2.4,2.4,2.4],1);
        text(L.name,x-ca*40,z-cb*40,ry+3,1.8,yaw,[2.8,.7,.1]); break; }
      case 'radar': { const R=L.r, y0=roadY+4; cyl(x,z,roadY-30,R*1.25,R*.9,34,[.2,.2,.24]); for (let k=0;k<8;k++){ const a0=-.5+k/8*2.07, a1=-.5+(k+1)/8*2.07; cyl(x,z,y0+R*.5+Math.sin(a0)*R,Math.cos(a0)*R,Math.cos(a1)*R,(Math.sin(a1)-Math.sin(a0))*R,k%2?[.72,.74,.8]:[.84,.86,.92],0,18); }
        ob(x,z,y0+R*1.5,.5,.5,1.4,0,[3,.2,.1],1); break; }
      case 'factory': { const gy=roadY-3; ob(x,z,gy,78,34,16,0,[.14,.14,.18]); ob(x,z,gy+16,79,35,.8,0,[1.6,.5,2.4],1); for (let k=0;k<5;k++) ob(x-60+k*30,z,gy+16.8,9,32,3.4,0,[.1,.1,.14]); for (let k=0;k<12;k++) ob(x-70+k*12.7,z+34.2,gy+2,4.6,.2,6,0,k%4===3?[2.4,.5,1.3]:[2.2,1.5,.7],1);
        text(L.name,x,z+36,gy+10.5,6,Math.PI,[2.6,2.6,2.8]); for (let k=0;k<9;k++) ob(x-64+k*16,z+64,gy,.18,.18,7,0,steel), ob(x-64+k*16,z+64,gy+7,.7,.7,.4,0,warm,1); break; }
      case 'marina': { ob(x,z,-1,95,3,1.6,0,[.3,.22,.16]); for (let k=0;k<6;k++){ const px=x-80+k*32; ob(px,z+32,-1,1.8,30,1.4,0,[.3,.22,.16]); for (const q of [14,36]){ ob(px+8,z+q,-.6,2.4,8,2.2,0,[.86,.87,.9]); ob(px+8,z+q-1,1.6,1.6,3.4,1.5,0,[.2,.24,.34],2); if (k%2) ob(px+8,z+q,1.6,.12,.12,13,0,[.8,.8,.85]); } ob(px,z+60,.4,.2,.2,4,0,steel); ob(px,z+60,4.4,.6,.6,.4,0,warm,1); } text(L.name,x,z-6,6,4,Math.PI,[.5,1.9,2.6]); break; }
      case 'sign': text(L.name,x,z,y,4,0,[2.8,.8,1.8]); break;
    }
    if (m.d.length) out.push({s:n.i*T.ds, mesh:m, landmark:L.k, keep:r.circuit==='isle'});
  }
  return out;
}

// ---------- cars ----------
const WHEEL_R=.32;
// w half width, r radius, q rim-to-tire ratio, t sidewall stretch, d dish depth
function buildWheel(o={}){const m=new Mesh(),{style=0,w=.11,r=WHEEL_R,q=.72,t=0,d=0,c}=o,n=24,k=[.018,.018,.02],rim=c||[[.5,.52,.56],[.62,.62,.6],[.42,.3,.12],[.09,.09,.1]][style%4],lip=[.72,.74,.78],R=r*q,tw=w-t*.6;
  const P=(a,x,z)=>[x,Math.sin(a)*z,Math.cos(a)*z];for(let i=0;i<n;i++){const a=i/n*6.2832,b=(i+1)/n*6.2832,band=(x0,r0,x1,r1,col,mt=0)=>m.quad(P(a,x0,r0),P(b,x0,r0),P(b,x1,r1),P(a,x1,r1),col,mt);
    band(-tw,r,tw,r,k);band(tw,r,w,r*.93,k);band(w,r*.93,w+.004,R,k);band(w+.004,R,w-.005,R*.95,lip,6);band(w-.005,R*.95,w-.02-d,R*(d>.05?.84:.93),lip,6);band(-w,R,-tw,r,k)}
  if(style>5&&typeof RIMS!=='undefined'&&RIMS[style-6]){const q=RIMS[style-6],raw=s=>Uint8Array.from(atob(s),x=>x.charCodeAt(0)).buffer,X=new Int16Array(raw(q.v)),I=new Uint16Array(raw(q.i)),K=new Uint8Array(raw(q.c)),sc=R*.965/8000,col=[o.own?[.6,.61,.65]:rim,[.03,.03,.035],lip],at=j=>[Math.max(-w,X[j*3]*sc+w+.002-q.x*R*.965-d*.35),X[j*3+1]*sc,X[j*3+2]*sc];
    m.disc(-w*.3,0,0,R*.9,[.012,.012,.014],0,'x',1,20);for(let t=0;t<I.length;t+=3){const a=at(I[t]),b=at(I[t+1]),e=at(I[t+2]),g=V.cross(V.sub(b,a),V.sub(e,a));if(Math.hypot(...g)<1e-9)continue;const N=V.norm(g),k=K[t/3];for(const z of[a,b,e])m.v(z,N,col[k],k===1?0:6)}return m}
  const f=w-.02-d,ri=R*(d>.05?.84:.93);m.disc(f-.05,0,0,ri,[.012,.012,.014],0,'x',1,20);m.disc(f-.042,0,0,ri*.72,[.3,.3,.32],6,'x',1,22);m.disc(f-.04,0,0,ri*.3,[.05,.05,.055],0,'x',1,14);
  const S={0:[5,.17,2.9,0],1:[8,.2,1.6,0],2:[10,.1,1.6,0],3:[6,.13,2.9,0],4:[12,.12,.6,.55],5:[1,0,0,0]}[style];
  if(style===5){m.disc(f,0,0,ri,rim,6,'x',1,24);m.disc(f+.004,0,0,ri*.3,k,0,'x',1,16)}else for(let i=0;i<S[0];i++){const a=i/S[0]*6.2832,p=(u,z)=>P(u,f,z);const top=(u,z)=>P(u,f+.02,z),e=a+S[3];m.quad(p(a-S[1]*S[2],.05),p(e-S[1],ri),top(e,ri*.98),top(a,.05),rim,6);m.quad(top(a,.05),top(e,ri*.98),p(e+S[1],ri),p(a+S[1]*S[2],.05),rim,6);const ba=(u,z)=>P(u,f-.03,z);m.quad(ba(e-S[1],ri),p(e-S[1],ri),p(a-S[1]*S[2],.05),ba(a-S[1]*S[2],.05),V.mul(rim,.45),6);m.quad(ba(a+S[1]*S[2],.05),p(a+S[1]*S[2],.05),p(e+S[1],ri),ba(e+S[1],ri),V.mul(rim,.45),6)}
  m.disc(f+.008,0,0,.045,rim,6,'x',1,12);return m}
function buildTruck(){const m=new Mesh(),w=1.2,k=[.015,.015,.018];m.box(-w,.75,-4.6,w,3.7,1.9,[.32,.33,.36],0);m.box(-w*.98,.45,2.1,w*.98,2.7,4,[1,1,1],0);m.box(-w,.45,-4.6,w,.75,4,k,0);
  m.quad([w*.9,1.6,4.02],[-w*.9,1.6,4.02],[-w*.9,2.5,4.02],[w*.9,2.5,4.02],[.02,.025,.035],6);for(const s of[1,-1]){m.box(s*.95-.13,.6,-4.66,s*.95+.13,.75,-4.6,[1,.05,.03],8);m.box(s*.9-.16,.7,4,s*.9+.16,.9,4.05,[2.4,2.3,2],1);for(const z of[-3.6,-2.6,3])m.disc(s*1.21,.48,z,.48,k,0,'x',s)}
  m.box(-w*.96,3.5,-4.64,w*.96,3.56,-4.6,[.9,.3,.05],1);return{mesh:m,wz:[],L:8.7,W:2.4}}

// Ink for cel shaded cars. lines: creases, panel gaps and the borders between paint, glass and lamps, as ribbons the
// shader keeps a constant width on screen. hull: the body with welded normals, drawn slightly larger for the outer outline.
function inkCar(mesh){const d=mesh.d,nv=d.length/12,ids=new Map(),P=[],vn=[],idx=new Int32Array(nv),lines=new Mesh(),hull=new Mesh();
  for(let i=0;i<nv;i++){const o=i*12,k=Math.round(d[o]*400)+','+Math.round(d[o+1]*400)+','+Math.round(d[o+2]*400);let j=ids.get(k);if(j===undefined){j=P.length;ids.set(k,j);P.push([d[o],d[o+1],d[o+2]]);vn.push([0,0,0])}idx[i]=j}
  const E=new Map(),paint=m=>m===5||m===11;
  for(let t=0;t+2<nv;t+=3){if(Math.round(d[t*12+9])===14)continue;const I=[idx[t],idx[t+1],idx[t+2]];if(I[0]===I[1]||I[1]===I[2]||I[0]===I[2])continue;const c=V.cross(V.sub(P[I[1]],P[I[0]]),V.sub(P[I[2]],P[I[0]])),L=Math.hypot(...c);if(L<1e-8)continue;
    let n=V.mul(c,1/L);const o=t*12,s=[d[o+3]+d[o+15]+d[o+27],d[o+4]+d[o+16]+d[o+28],d[o+5]+d[o+17]+d[o+29]];if(V.dot(n,s)<0)n=V.mul(n,-1);const m=Math.round(d[o+9]);
    for(let k=0;k<3;k++){vn[I[k]]=V.add(vn[I[k]],V.mul(n,L));const a=I[k],b=I[(k+1)%3],key=a<b?a*1e6+b:b*1e6+a;let e=E.get(key);if(!e)E.set(key,e=[]);e.push([n,m])}}
  const up=P.map((_,i)=>i),root=i=>{while(up[i]!==i)i=up[i]=up[up[i]];return i},keep=[];
  // V2.1: around a wheel arch the model draws its own clean lip line, so edges on the lip are left out here
  const arch=mesh.arch||[],onLip=i=>arch.some(A=>P[i][0]*A.s>0&&Math.abs(Math.hypot(P[i][1]-A.cy,P[i][2]-A.z0)-A.R)<.07);
  for(const[key,f]of E){if(!f.some(q=>paint(q[1])))continue;const a=Math.floor(key/1e6),b=key%1e6,n0=f[0][0];if(arch.length&&onLip(a)&&onLip(b))continue;
    if(f.length>1&&!f.some(q=>paint(q[1])!==paint(f[0][1]))&&!f.some(q=>V.dot(q[0],n0)<.82))continue;keep.push([a,b,f]);up[root(a)]=root(b)}
  const len={};for(const[a,b]of keep){const k=root(a);len[k]=(len[k]||0)+Math.hypot(...V.sub(P[a],P[b]))}
  const K=[.012,.008,.025];
  for(const[a,b,f]of keep){if(len[root(a)]<.3)continue;const n=V.norm(f.reduce((q,x)=>V.add(q,x[0]),[0,0,0])),dir=V.norm(V.sub(P[b],P[a])),s=V.norm(V.cross(dir,n)),q=V.mul(s,-1);if(!isFinite(s[0]))continue;
    for(const[p,e]of[[a,s],[b,s],[b,q],[a,s],[b,q],[a,q]])lines.v(P[p],e,K,14)}
  for(let i=0;i<nv;i++){if(Math.round(d[i*12+9])===14)continue;const n=V.norm(vn[idx[i]]),o=i*12;hull.v([d[o],d[o+1],d[o+2]],isFinite(n[0])?n:[0,1,0],K,14)}
  return{lines,hull}}

// ---------- renderer ----------
class Renderer {
  constructor(cv){this.cv=cv;const gl=this.gl=cv.getContext('webgl',{antialias:true,alpha:false,powerPreference:'high-performance'});if(!gl)throw Error('no webgl');
    const vs=`precision highp float;attribute vec3 p,n,c;attribute float m;attribute vec2 uv;uniform mat4 VP,M;uniform float ink;uniform vec3 eye;varying vec3 W,N,C,O;varying float T;varying vec2 U;void main(){O=p;vec4 w=M*vec4(p,1.);if(ink>0.){w.xyz+=normalize(mat3(M)*n)*ink*(1.+distance(w.xyz,eye)*.09);}if(ink<=0.&&m>13.5&&m<14.5){float d=distance(w.xyz,eye);w.xyz+=normalize(mat3(M)*n)*min(.002+d*.0007,.016)+normalize(eye-w.xyz)*(.008+d*.0015);}W=w.xyz;N=mat3(M)*n;C=c;T=m;U=uv;gl_Position=VP*w;}`;
    const fs=`precision highp float;varying vec3 W,N,C,O;varying float T;varying vec2 U;uniform vec3 eye,fog,tint,HP,HD,fwd;uniform float ink;uniform sampler2D tex;uniform float lamp,cs,brake,hl,tun,fd,time,tod,wet,show;
    float h1(vec2 q){return fract(sin(dot(q,vec2(12.9898,78.233)))*43758.5453);}
    // Broad value groups retain the atlas paint hue and leave lamps unquantized.
    // V2.1 (Jan 2): true cel paint. Three flat tones plus a small lit cap, with crisp steps, like Auto Modellista:
    // a cool shadow, the body colour, and a warm lit side. No smooth gradient left over, no gloss.
    vec3 celLight(vec3 light){
      float y=dot(light,vec3(.25,.65,.10)),w=.012;
      float s1=smoothstep(.27-w,.27+w,y),s2=smoothstep(.62-w,.62+w,y),s3=smoothstep(1.2-w,1.2+w,y);
      float band=mix(mix(mix(.36,.66,s1),.92,s2),1.1,s3);
      vec3 grade=mix(mix(vec3(.62,.64,1.12),vec3(1.,.98,1.02),s1),vec3(1.06,.98,.92),s2);
      vec3 hue=light/max(y,.001);hue=mix(vec3(1.),hue/max(max(hue.x,max(hue.y,hue.z)),.001),.25);
      return grade*hue*band;
    }
    // Manga shading: inked strokes in the half shadow, thin where the light ends and thicker toward the dark side.
    // They are fixed to the car, and the spacing doubles with distance so they never turn to noise.
    float strokes(float y,float D){
      float k=.056*exp2(max(0.,floor(log2(max(D,.1)/4.9)))),q=(O.y*1.25+O.z*.62-O.x*.55)/k,f=abs(fract(q)-.5)*2.,a=min(D*.0022/k,.5);
      float wide=.34*(1.-smoothstep(.30,.60,y+.05*sin(floor(q)*2.4)));
      return wide<.02?0.:(1.-smoothstep(wide-a,wide+a,f))*smoothstep(0.,.1,wide)*smoothstep(.13,.27,y)*mix(1.,.6,smoothstep(5.,8.,D))*(1.-smoothstep(16.,30.,D));
    }
    vec3 enamel(vec3 color,float facing,float reflected){
      float edge=1.-smoothstep(.065,.145,facing);
      vec3 stripe=vec3(.48,.61,1.)*smoothstep(.74,.79,reflected);
      vec3 rim=vec3(.48,.105,.39)*(1.-smoothstep(.18,.30,facing));
      return mix(color+stripe+rim,vec3(.006,.004,.022),edge);
    }
    float pool(float s){float d=(fract(s/lamp+.5)-.5)*lamp;return exp(-d*d*.0075);}
    void main(){vec3 v=eye-W;float D=length(v);v/=max(D,.0001);vec3 n=normalize(N);if(ink>0.&&dot(n,v)>0.)discard;if(dot(n,v)<0.)n=-n;vec3 col=C;float t=floor(T+.5);if(ink>0.||t==14.){float fi=1.-exp(-pow(D/fd,1.5));gl_FragColor=vec4(pow(mix(vec3(.004,.003,.012),fog*(1.-tun*.35),fi),vec3(.4545)),1.);return;}float day=(1.-tod)*(1.-tun);vec3 A=vec3(.045,.05,.075)+vec3(.34,.19,.2)*day;vec3 sunD=normalize(vec3(-.55,.16,.8));vec3 lc=vec3(1.,.72,.44);vec3 o;
      vec3 hd=W-HP;float hz=length(hd);float hb=smoothstep(.86,.985,dot(hd/max(hz,.0001),HD))*hl*22./(8.+hz*hz*.035);
      if(t==1.)o=col;
      else if(t==8.)o=col*(.75+brake*2.6);
      else if(t==2.){vec2 g=U/vec2(2.3,3.2),id=floor(g),f=fract(g);float r=h1(id),far=smoothstep(140.,420.,D);float w=step(.16,f.x)*step(f.x,.84)*step(.26,f.y)*step(f.y,.8);float fl=step(.8,h1(vec2(id.y,floor(id.x/9.))));float on=step(.80-fl*.52,r);float wh=h1(id+7.);float wf=h1(vec2(id.y,floor(U.x/40.)));vec3 wc=wf<.4?vec3(1.,.8,.55):wf<.8?vec3(.78,.88,1.):vec3(.85,1.,.9);wc*=.8+.3*wh;o=col*.05+mix(w*on*wc*(.35+.75*h1(id+3.)),wc*.2,far);float bl=h1(vec2(floor(U.x/40.),9.));o+=step(.82,bl)*step(.93,h1(vec2(id.x,4.)))*(bl>.93?vec3(.2,.7,1.6):bl>.88?vec3(1.5,.35,.5):vec3(1.2,.9,.5))*.55;o+=step(.6,bl)*smoothstep(.47,.5,fract(U.y/21.6))*(1.-smoothstep(.5,.53,fract(U.y/21.6)))*vec3(.6,.75,1.)*.35;float gf=pow(1.-max(dot(n,v),0.),3.);o+=mix(vec3(.03,.05,.1),vec3(.9,.36,.2),day)*(gf*.6+day*max(dot(n,sunD),0.)*.55)+col*A*.8;o+=vec3(.5,.2,.08)*exp(-U.y*.09)*.3;}
      else if(t==3.){float x=U.x,s=U.y;float g=h1(floor(vec2(x*42.,s*30.)))*.26+.82;g*=.86+.2*h1(floor(vec2(x*.9,s*.12)))-.16*exp(-pow((fract((x+7.)/3.5)-.27)*7.,2.))-.16*exp(-pow((fract((x+7.)/3.5)-.73)*7.,2.));float near=1.-smoothstep(8.,46.,D);vec3 a=vec3(.044,.041,.088)*mix(1.,g,near);
        float ax=abs(x),aa=.03+D*.0012;float ln=0.;if(ax<9.){ln=(1.-smoothstep(.09,.11+aa,abs(ax-7.)));float da=step(fract(s/12.),.42);ln=max(ln,da*max((1.-smoothstep(.05,.08+aa,abs(ax-3.5))),(1.-smoothstep(.05,.08+aa,ax))));}else{float da=step(fract(s/12.),.42);ln=da*max((1.-smoothstep(.05,.08+aa,abs(ax-25.))),(1.-smoothstep(.05,.08+aa,abs(ax-30.))));}
        float P=pool(s);vec3 L=lc*(.22+1.9*P)*col;a=mix(a,vec3(.6),ln*(.62+.3*g));o=a*(L+A*1.3+hb*vec3(1.,.96,.86)*1.5)*(1.-.35*wet);
        float fr=pow(1.-max(v.y,0.),6.);float sp=pool(s+D*.42)*exp(-pow(abs(ax<9.?x+4.4:x-24.)*.3,2.));o+=lc*sp*fr*(.42+.9*wet)*(.7+.3*g)+mix(vec3(.075,.069,.24),vec3(.95,.38,.16),day)*fr*(.4+.5*wet);
        // city lights smeared down the shining road
        vec2 dr=normalize(W.xz-eye.xz);float an=atan(dr.x,dr.y)*46.,ci=floor(an),cf=fract(an);float cr=h1(vec2(ci,3.));vec3 cc=cr<.4?vec3(1.,.6,.25):cr<.62?vec3(.45,.7,1.):cr<.76?vec3(1.,.065,.52):cr<.86?vec3(.3,1.,.6):vec3(0.);
        float rp=.6+.4*sin(D*1.7+sin(D*.6+time*2.*wet)*2.+cr*20.);float st=smoothstep(0.,.35,cf)*(1.-smoothstep(.65,1.,cf))*rp;o+=cc*st*pow(1.-max(v.y,0.),4.)*smoothstep(4.,26.,D)*(.05+.3*wet)*(1.-tun);
        // Short broken brush strokes anchored to the asphalt, never to the camera.
        vec2 stroke=floor(vec2(x*18.,s*19.));
        float fleck=step(.81,h1(stroke))*(1.-smoothstep(9.,34.,D));
        o+=fleck*(.008+wet*.043)*mix(vec3(.44,.32,.89),lc,P);
        if(wet>.5){float dp=h1(floor(vec2(x*38.,s*30.))+floor(time*11.));o+=vec3(.2,.25,.33)*step(.982,dp)*(1.-smoothstep(5.,16.,D))*wet;}}
      else if(t==4.){float s=U.y,y=U.x;float P=pool(s);o=col*.36*(lc*(.18+1.35*P*(tun>.5?1.:1.)))+col*hb*.55+col*A*.45;float rf=step(.72,y)*step(y,.86)*step(fract(s/8.),.05);o+=rf*vec3(1.6,.8,.15)*(.35+hb);if(y>1.9){o=col*vec3(.62,.46,.3)*(.45+.4*pool(s*3.));if(y<2.35)o+=vec3(.5,.36,.16);
          if(y>=2.8 && y<3.6 && col.g>col.r){
            vec2 tile=fract(vec2(s*1.85,(y-2.8)*5.));
            float grout=step(.045,tile.x)*step(.09,tile.y);
            o=mix(vec3(.016,.025,.046),vec3(.026,.26,.16)*(.62+P+hb),mix(1.,grout,1.-smoothstep(14.,46.,D)));
          }}}
      else if(t==7.){float r=h1(floor(W.xz*.35+vec2(time*.7,0.)));o=vec3(.012,.016,.035)+vec3(.2,.26,.42)*pow(1.-max(v.y,0.),5.)*(.25+.75*r)*.5;}
      else if(t==12.){float r=length(U*2.-1.);gl_FragColor=vec4(col*pow(max(0.,1.-r),1.6),1.);return;}
      else if(t==13.){ // twin tail reflections on wet pavement
        float dx=abs(U.x-.5)-.28;
        float shine=exp(-dx*dx*95.)*U.y*U.y*(.75+.25*sin(U.y*87.));
        gl_FragColor=vec4(1.,.055,.025,shine*wet*(.33+.58*brake));return;}
      else if(t==9.){vec2 local=U*2.-1.;
        float phase=6.2831853*cs/lamp;
        vec2 offset=vec2(-.12,.15*sin(phase))*(1.-tun)*(1.-show);
        float contact=1.-smoothstep(.45,.91,length(local));
        float penumbra=1.-smoothstep(.48,1.,length(local-offset));
        gl_FragColor=vec4(0.,0.,0.,.55*contact+.34*penumbra);return;}
      else{ // cars: paint with a clear coat, glass, chrome, plastic and lamps
        vec3 b=t==5.?tint:col;float gl=t==5.||t==6.||t==10.?1.:0.,met=t==6.&&max(col.x,max(col.y,col.z))>.15?1.:0.,em=0.;
        if(t==11.){vec4 q=texture2D(tex,U);vec3 c=pow(q.rgb,vec3(2.2));float pm=smoothstep(.7,.95,q.a);b=mix(c,c*tint,pm);em=smoothstep(.12,.2,q.a)*(1.-smoothstep(.32,.42,q.a));gl=max(pm,(1.-smoothstep(.03,.12,q.a)));em*=step(.02,c.x);}
        vec3 rt=normalize(cross(vec3(0.,1.,0.),fwd));float P=mix(pool(cs),.8,tun),nv=max(dot(n,v),0.),ao=mix(.45,1.,smoothstep(.0,.62,n.y*.5+.5));
        vec3 sky=mix(vec3(.10,.115,.16),vec3(.55,.34,.33),day),gnd=vec3(.05,.042,.036)+lc*.07*P;
        vec3 lmp=mix(lc,vec3(1.,.8,.58),.55);
        vec3 E=mix(gnd,sky,smoothstep(-.6,.7,n.y))*1.15+lmp*(.10+.95*P)*max(dot(n,normalize(rt*.55+vec3(0.,1.,0.))),0.)+vec3(.36,.37,.42)*pow(nv,1.5)*(1.-.4*day)+vec3(1.,.5,.28)*max(dot(n,sunD),0.)*day*.8+hb*.6*vec3(1.,.96,.88);
        E+=show*(vec3(.62,.6,.68)*max(dot(n,normalize(vec3(.35,.85,.5))),0.)+vec3(.42,.3,.6)*max(dot(n,normalize(vec3(-.8,.3,-.4))),0.));
        // Flat cel paint: stepped light only. No clear coat, no reflections, no highlights.
        float car=(t==11.||t==5.||t==6.||t==10.)?1.:0.;
        float ly=dot(E,vec3(.25,.65,.10))*mix(.72,1.,smoothstep(.2,.6,n.y*.5+.5));
        if(car>.5){E=celLight(E);ao=mix(.62,1.,smoothstep(.34,.37,n.y*.5+.5));}
        o=b*E*ao*(met>.5?.95:1.);
        if(t==5.||t==11.)o*=mix(vec3(1.),vec3(.42,.38,.55),strokes(ly,D)*.85);
        if(t==6.&&met<.5)o=mix(vec3(.012,.014,.035),vec3(.05,.065,.13),smoothstep(.42,.45,n.y))*(.5+.5*min(dot(E,vec3(.33)),1.5));
        if(em>0.){vec3 lc2=b*(b.x>b.y*4.5?(.5+brake*3.2):(b.z<b.x*.5?.8:2.2));o=mix(o,lc2,em);}}
      if(t==0.||t==2.||t==4.){float y=max(dot(o,vec3(.3,.55,.15)),.0001);float q=(floor(y*9.)+smoothstep(.3,.7,fract(y*9.)))/9.;o*=mix(1.,clamp(q/y,.6,1.6),.4);}
      float fg=1.-exp(-pow(D/fd,1.5));o=mix(o,fog*(1.-tun*.35),fg);o=o/(1.+o*.32);float Lq=dot(o,vec3(.3,.55,.15));o=mix(vec3(dot(o,vec3(.3,.55,.15))),o,1.1);gl_FragColor=vec4(pow(max(o,0.),vec3(.4545)),1.);}`;
    const ps=`attribute vec4 q;attribute vec4 k;uniform mat4 VP;uniform float H;varying vec4 K;void main(){gl_Position=VP*vec4(q.xyz,1.);gl_PointSize=clamp(q.w*H/gl_Position.w,1.5,H*.5);K=k;}`;
    const pf=`precision mediump float;varying vec4 K;void main(){vec2 d=gl_PointCoord*2.-1.;float r=dot(d,d);if(r>1.)discard;
      if(K.a<0.){
        float band=1.-smoothstep(.52,.64,r);
        gl_FragColor=vec4(K.rgb*(-K.a)*(.26+.74*band)*(1.-r),1.);
        return;
      }
      float a=pow(1.-r,3.)*.45+exp(-r*26.);gl_FragColor=vec4(K.rgb*a*K.a,1.);}`;
    // Cartoon smoke: a hand-cut cloud shape with an ink edge and flat tones, that breaks into holes as it ages.
    const cv0=`attribute vec4 q;attribute vec4 k;uniform mat4 VP;uniform float H;varying vec4 K;void main(){gl_Position=VP*vec4(q.xyz,1.);gl_PointSize=clamp(q.w*H/gl_Position.w,2.,H*.62);K=k;}`;
    const cf=`precision highp float;varying vec4 K;uniform vec3 lit,mid,dark;
      float h(float n){return fract(sin(n*91.17+K.x*47.3)*4375.85);}
      float cloud(vec2 p,float g){float d=length(p)-.44*g;for(int i=0;i<7;i++){float f=float(i),a=f*.8976+h(f)*.7+K.z;float R=(.34+.16*h(f+9.))*g;d=min(d,length(p-vec2(cos(a),sin(a))*.40*g)-R*.72);}return d;}
      void main(){vec2 p=(gl_PointCoord*2.-1.)*1.02;p.y=-p.y;float age=K.y,g=1.;float d=cloud(p,g);
        for(int i=0;i<5;i++){float f=float(i)+20.,a=h(f)*6.283+K.z,r=max(0.,age*1.45-.42-.16*h(f+3.))*(.42+.3*h(f+6.));vec2 c=vec2(cos(a),sin(a))*.52*h(f+12.);d=max(d,r*step(.001,r)-length(p-c)*step(.001,r)-(1.-step(.001,r))*9.);}
        float w=.036+K.w;if(d>0.)discard;
        float s=cloud((p-vec2(-.13,.17))*1.12,g),s2=cloud((p-vec2(-.24,.32))*1.42,g);
        vec3 c=s2<0.?lit:s<0.?mid:dark;if(d>-w)c=vec3(.035,.022,.085);
        gl_FragColor=vec4(c,1.);}`;
    const ss=`attribute vec2 q;varying vec2 u;void main(){u=q;gl_Position=vec4(q,.9999,1.);}`;
    const sf=`precision highp float;varying vec2 u;uniform vec3 f,r,up,fog;uniform vec2 a;uniform float tod,cloud,time;
    float h(vec2 q){return fract(sin(dot(q,vec2(12.9898,78.233)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+1.),f.x),f.y);}
    void main(){vec3 d=normalize(f+r*u.x*a.x+up*u.y*a.y);float y=max(d.y,0.),day=1.-tod;vec3 S=normalize(vec3(-.55,.13-tod*.3,.8));float q=max(dot(d,S),0.),w=pow(max(dot(normalize(vec3(d.x,0.,d.z)),normalize(vec3(S.x,0.,S.z))),0.),2.);
      vec3 hz=mix(fog,vec3(1.25,.42,.12),day*(.25+.75*w)),md=mix(vec3(.029,.019,.105),vec3(.38,.1,.3),day),zn=mix(vec3(.004,.006,.046),vec3(.05,.03,.17),day);
      vec3 c=mix(hz,md,1.-exp(-y*8.));c=mix(c,zn,smoothstep(.12,.7,y));vec2 g=vec2(atan(d.x,d.z)*90.,d.y*110.);c+=step(.9965,h(floor(g)))*smoothstep(.12,.4,y)*.35*(1.-smoothstep(.1,.5,length(fract(g)-.5)))*tod*(1.-cloud);
      vec3 m=normalize(vec3(-.5,.42,.75));float k=dot(d,m);c+=(vec3(.75,.82,.95)*smoothstep(.99935,.9996,k)*.8+vec3(.14,.18,.28)*pow(max(k,0.),180.)*.5)*tod*(1.-cloud*.8);
      c+=vec3(2.6,1.2,.4)*smoothstep(.9985,.9991,q)*day+vec3(1.,.36,.1)*pow(q,24.)*day*.7;
      if(d.y>.015){vec2 p=d.xz/(d.y+.12)*1.5+vec2(time*.012,0.);float v=n(p)*.5+n(p*2.1+3.)*.27+n(p*4.3)*.15+n(p*8.9)*.08;float e0=.66-cloud*.3;float cv=smoothstep(e0,e0+.26,v)*smoothstep(.015,.09,d.y);v=mix(.35,1.,smoothstep(e0+.08,e0+.3,v));vec3 lit=mix(vec3(.065,.034,.136),mix(vec3(.42,.14,.3),vec3(1.5,.55,.2),w),day);c=mix(c,lit*(.5+.95*(1.-v)),cv*.92);}
      gl_FragColor=vec4(pow(c/(1.+c*.25),vec3(.4545)),1.);}`;
    this.main=this.prog(vs,fs,['p','n','c','m','uv']);this.pts=this.prog(ps,pf,['q','k']);this.sky=this.prog(ss,sf,['q']);this.toon=this.prog(cv0,cf,['q','k']);this.td=new Float32Array(8*160);this.tb=gl.createBuffer();
    this.sb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,this.sb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
    this.pb=gl.createBuffer();this.pd=new Float32Array(8*900);this.pn=0;this.env={tod:1,wet:0,cloud:.35};this.fog=[.135,.049,.225];gl.enable(gl.DEPTH_TEST);
  }
  prog(v,f,attrs){const gl=this.gl,p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}
    attrs.forEach((a,i)=>gl.bindAttribLocation(p,i,a));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const q=gl.getActiveUniform(p,i).name;u[q]=gl.getUniformLocation(p,q)}return{p,u,n:attrs.length}}
  texture(im){const gl=this.gl,t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);const x=gl.getExtension('EXT_texture_filter_anisotropic');if(x)gl.texParameterf(gl.TEXTURE_2D,x.TEXTURE_MAX_ANISOTROPY_EXT,4);return t}
  upload(mesh){const gl=this.gl,b=gl.createBuffer(),d=new Float32Array(mesh.d);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,d,gl.STATIC_DRAW);return{b,n:d.length/12}}
  resize(scale){const r=this.cv.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2,navigator.maxTouchPoints?Math.sqrt(1100000/Math.max(1,r.width*r.height)):2)*scale,w=Math.max(2,Math.round(r.width*d)),h=Math.max(2,Math.round(r.height*d));if(this.cv.width!==w||this.cv.height!==h){this.cv.width=w;this.cv.height=h}}
  use(pr){const gl=this.gl;gl.useProgram(pr.p);for(let i=0;i<5;i++)i<pr.n?gl.enableVertexAttribArray(i):gl.disableVertexAttribArray(i)}
  begin(cam,vp,far){const gl=this.gl,u=this.main.u,[x,y,w,h]=vp;this.vp=vp;this.cam=cam;gl.viewport(x,y,w,h);gl.scissor(x,y,w,h);gl.enable(gl.SCISSOR_TEST);gl.clear(gl.DEPTH_BUFFER_BIT);
    const E=this.env,fm=(a,b)=>a.map((v,i)=>mix(v,b[i],E.tod));this.fog=fm([.40,.14,.2],[.135,.049,.225]).map((v,i)=>mix(v,[.076,.06,.16][i]*(1+2.2*(1-E.tod)),E.wet*.55));const asp=w/h,fov=cam.fov,P=persp(fov,asp,.25,1600,cam.flip),VM=lookAt(cam.eye,cam.at,[0,1,0]);this.VP=m4mul(P,VM);
    this.use(this.sky);gl.depthMask(false);gl.bindBuffer(gl.ARRAY_BUFFER,this.sb);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);const f=V.norm(V.sub(cam.at,cam.eye)),r=V.norm(V.cross(f,[0,1,0])),U=V.cross(r,f),t=Math.tan(fov/2),k=this.sky.u;
    gl.uniform3fv(k.f,f);gl.uniform3fv(k.r,cam.flip?V.mul(r,-1):r);gl.uniform3fv(k.up,U);gl.uniform2f(k.a,t*asp,t);gl.uniform3fv(k.fog,this.fog);gl.uniform1f(k.tod,E.tod);gl.uniform1f(k.cloud,E.cloud);gl.uniform1f(k.time,performance.now()/1000%5000);gl.drawArrays(gl.TRIANGLES,0,3);gl.depthMask(true);
    this.use(this.main);gl.uniformMatrix4fv(u.VP,false,this.VP);gl.uniform3fv(u.eye,cam.eye);gl.uniform3fv(u.fog,this.fog);gl.uniform1f(u.lamp,Track.lamp);gl.uniform1f(u.tod,E.tod);gl.uniform1f(u.show,cam.show||0);gl.uniform1f(u.wet,cam.tun?E.wet*.35:E.wet);gl.uniform1f(u.fd,far*(1-.25*E.wet));gl.uniform1f(u.tun,cam.tun||0);gl.uniform1f(u.time,performance.now()/1000%500);
    gl.uniform3fv(u.HP,cam.hp||[0,-99,0]);gl.uniform3fv(u.HD,cam.hd||[0,0,1]);gl.uniform1f(u.hl,cam.hl||0);gl.uniform1f(u.brake,0);gl.uniform3f(u.fwd,0,0,1);gl.uniform1f(u.cs,0);gl.uniform3f(u.tint,1,1,1)}
  ink(b,M,w){const gl=this.gl,u=this.main.u;gl.uniform1f(u.ink,w);gl.enable(gl.CULL_FACE);gl.cullFace(this.cam.flip?gl.BACK:gl.FRONT);this.draw(b,M);gl.disable(gl.CULL_FACE);gl.uniform1f(u.ink,0)}
  draw(b,M,o){const gl=this.gl,u=this.main.u;if(b.tex)gl.bindTexture(gl.TEXTURE_2D,b.tex);gl.bindBuffer(gl.ARRAY_BUFFER,b.b);const S=48;[[3,0],[3,12],[3,24],[1,36],[2,40]].forEach(([n,f],i)=>gl.vertexAttribPointer(i,n,gl.FLOAT,false,S,f));gl.uniformMatrix4fv(u.M,false,M);if(o){if(o.tint)gl.uniform3fv(u.tint,o.tint);if(o.brake!==undefined)gl.uniform1f(u.brake,o.brake);if(o.cs!==undefined)gl.uniform1f(u.cs,o.cs);if(o.fwd)gl.uniform3fv(u.fwd,o.fwd)}gl.drawArrays(gl.TRIANGLES,0,b.n)}
  // list: {p:[x,y,z], size, seed, age 0..1, rot}; drawn solid, so they sort against the cars by depth
  puffs(list,tone){const gl=this.gl,n=Math.min(160,list.length);if(!n)return;for(let i=0;i<n;i++){const q=list[i];this.td.set([q.p[0],q.p[1],q.p[2],q.size,q.seed,q.age,q.rot,Math.min(.05,Math.hypot(...V.sub(q.p,this.cam.eye))*.0028/q.size)],i*8)}
    this.use(this.toon);gl.bindBuffer(gl.ARRAY_BUFFER,this.tb);gl.bufferData(gl.ARRAY_BUFFER,this.td.subarray(0,n*8),gl.DYNAMIC_DRAW);gl.vertexAttribPointer(0,4,gl.FLOAT,false,32,0);gl.vertexAttribPointer(1,4,gl.FLOAT,false,32,16);const u=this.toon.u;gl.uniformMatrix4fv(u.VP,false,this.VP);gl.uniform1f(u.H,this.vp[3]);gl.uniform3fv(u.lit,tone[0]);gl.uniform3fv(u.mid,tone[1]);gl.uniform3fv(u.dark,tone[2]);gl.drawArrays(gl.POINTS,0,n);this.use(this.main)}
  glow(p,size,c,a=1){if(this.pn>=900)return;this.pd.set([p[0],p[1],p[2],size,c[0],c[1],c[2],a],8*this.pn++)}
  flush(depth){const gl=this.gl;if(!this.pn)return;this.use(this.pts);gl.bindBuffer(gl.ARRAY_BUFFER,this.pb);gl.bufferData(gl.ARRAY_BUFFER,this.pd.subarray(0,this.pn*8),gl.DYNAMIC_DRAW);gl.vertexAttribPointer(0,4,gl.FLOAT,false,32,0);gl.vertexAttribPointer(1,4,gl.FLOAT,false,32,16);gl.uniformMatrix4fv(this.pts.u.VP,false,this.VP);gl.uniform1f(this.pts.u.H,this.vp[3]);
    gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.depthMask(false);depth?gl.enable(gl.DEPTH_TEST):gl.disable(gl.DEPTH_TEST);gl.drawArrays(gl.POINTS,0,this.pn);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.disable(gl.BLEND);this.pn=0;this.use(this.main)}
}
