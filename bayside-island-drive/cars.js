// Body shapes. Every car has its own profile, plan, roofline, face and tail.
// g: length width height front-axle rear-axle wheel-radius | t: top line, tail to nose, as [z fraction, height] | c: windshield base, roof front, roof rear, rear glass base, rear pillar
// b: corner radius, tumblehome, waist, nose width, nose curve, tail width, tail curve, front lean, rear lean, roof width | fl: front/rear haunch
// Real sizes (length, width, height, wheelbase) used for the reference cars, from published specs:
// sable/kestrel 180SX 4,540 x 1,690 x 1,290, wb 2,475 (Nissan Heritage); granite Impreza WRX GC8 4,340 x 1,690 x 1,405, wb 2,520 (Encycarpedia);
// boulder 1966 GTO 206.4 x 74.4 x 54.2 in, wb 115 in (Over-Drive fact sheet); thistle FC3S 4,335 x 1,690 x 1,270 (j-pn listing), wb 2,430 assumed.
const BODY = {
// Sable 24: the Sileighty-style starter. Real 180SX (RPS13) sizes from Nissan Heritage: 4,540 x 1,690 x 1,290 mm, wheelbase 2,475 mm, track 1,465/1,460 mm.
sable:{g:[4.54,1.69,1.29,1.29,-1.185,.31],t:[[-1,.88],[-.96,.965],[-.88,1.0],[-.4,.965],[.24,.9],[.62,.835],[.9,.75],[1,.64]],c:[.86,.04,-.7,-1.94,-.74],b:[.07,.07,.012,.9,.22,.9,.24,.07,.07,.66],fl:[.015,.02],crisp:1,f:'fixed',gr:'cooler',tail:'pairs',pan:'black',ex:'one',darkhood:1,qwin:1,wing:.15,rim:[3,.07],rc:[.36,.25,.15]},
thistle:{g:[4.335,1.69,1.27,1.2175,-1.2125,.31],t:[[-1,.9],[-.95,.985],[-.84,1.0],[-.4,.95],[.24,.9],[.6,.83],[.88,.72],[1,.6]],c:[.56,0,-.62,-1.72,-.62],b:[.075,.12,.01,.88,.24,.93,.12,.04,.02,.62],fl:[.04,.05],f:'flat',gr:'grid',tail:'roundfour',pan:'black',ex:'twin',darkhood:1,qwin:1,strip:1,duck:.06,rim:[2,.05],rc:[.68,.69,.71]},
boulder:{g:[5.24,1.89,1.38,1.62,-1.30,.34],t:[[-1,.9],[-.95,.99],[-.5,1.02],[.14,.98],[.6,.97],[.94,.94],[1,.9]],c:[.5,.02,-.82,-1.62,-.96],b:[.07,.1,.02,.96,.1,.93,.14,-.03,.06,.68],fl:[.03,.05],f:'stackchrome',gr:'none',tail:'tower',pan:'body',ex:'two',chrome:1,chromebar:1,scoop:0,rim:[0,.05],rc:[.66,.66,.68]},
kestrel:{g:[4.54,1.69,1.29,1.29,-1.185,.31],t:[[-1,.88],[-.96,.965],[-.88,1.0],[-.4,.965],[.24,.9],[.62,.82],[.9,.72],[1,.6]],c:[.86,.04,-.7,-1.94,-.74],b:[.08,.08,.012,.88,.26,.9,.24,.06,.07,.64],fl:[.03,.04],f:'pop',gr:'cooler',tail:'fullbarw',pan:'body',ex:'one',qwin:1,darkroof:1,duck:.09,darkduck:1,rim:[0,.05],rc:[.86,.86,.86]},
button:{g:[3.32,1.48,1.2,1.12,-1.02,.28],t:[[-1,.82],[-.8,.95],[-.35,.93],[.42,.84],[.8,.74],[1,.6]],c:[.86,.32,-.34,-.62,-.44],b:[.2,.1,.0,.7,.55,.72,.5,.0,.0,.66],fl:[.05,.07],f:'roundbig',gr:'smile',tail:'roundone',pan:'body',ex:'center',rim:[5,.0]},
tanuki:{g:[4.16,1.64,1.31,1.22,-1.18,.31],t:[[-1,.9],[-.94,.96],[-.5,.96],[.3,.9],[.72,.8],[.92,.72],[1,.63]],c:[.68,.2,-.62,-1.84,-1.0],b:[.05,.1,.0,.94,.14,.96,.1,.02,.02,.7],fl:[.03,.04],f:'pop',gr:'cooler',tail:'blockamber',pan:'black',ex:'one',darkhood:1,two:1,hatch:0,duck:.05,rim:[3,.05],rc:[.6,.62,.66]},
pepper:{g:[3.96,1.7,1.38,1.26,-1.2,.31],t:[[-1,.88],[-.94,.97],[-.5,.96],[.36,.92],[.8,.84],[1,.72]],c:[1.0,.34,-1.3,-1.76,-1.34],b:[.075,.1,.0,.92,.22,.94,.12,.02,-.02,.72],fl:[.03,.04],f:'fixed',gr:'cooler',tail:'pillar',pan:'body',ex:'one',hatch:1,rim:[0,.04],rc:[.42,.3,.16]},
sparrow:{g:[3.9,1.67,1.2,1.24,-1.06,.29],t:[[-1,.74],[-.82,.84],[-.4,.86],[.26,.84],[.7,.76],[1,.54]],c:[.5,.2,-.36,-.72,-.4],b:[.22,.06,.03,.66,.6,.68,.55,.05,.02,.62],fl:[.05,.07],f:'oval',gr:'smile',tail:'roundtwo',pan:'body',ex:'one',soft:1,rim:[4,0]},
marlow:{g:[4.2,1.76,1.2,1.36,-1.16,.31],t:[[-1,.86],[-.82,.95],[-.36,.94],[.46,.78],[.8,.64],[1,.48]],c:[.98,.44,-.24,-.6,-.3],b:[.12,.13,.02,.78,.4,.88,.2,.16,.02,.6],fl:[.03,.06],f:'stack',gr:'nostrils',tail:'roundtwo',pan:'black',ex:'center',soft:1,intake:1,hump:1,rim:[0,.03]},
otter:{g:[4.72,1.74,1.47,1.42,-1.26,.32],t:[[-1,.86],[-.95,.96],[-.5,.97],[.36,.93],[.8,.87],[1,.76]],c:[.92,.42,-1.86,-2.2,-1.86],b:[.07,.1,.0,.94,.16,.95,.1,.04,.0,.76],fl:[.02,.03],f:'boxgrille',gr:'wide',tail:'pillar',pan:'body',ex:'one',hatch:1,doors:4,scoop:1,rails:1,rim:[1,.02]},
lantern:{g:[4.5,1.75,1.26,1.32,-1.24,.32],t:[[-1,.88],[-.9,.95],[-.46,.94],[.28,.86],[.7,.76],[1,.62]],c:[.62,.04,-.7,-1.42,-.92],b:[.13,.12,.03,.8,.38,.9,.2,.08,.03,.62],fl:[.04,.05],f:'slim',gr:'wide',tail:'hook',pan:'body',ex:'one',wing:.17,rim:[3,.03]},
dorado:{g:[4.6,1.79,1.36,1.38,-1.28,.33],t:[[-1,.94],[-.93,1.0],[-.55,1.0],[.34,.93],[.76,.87],[.94,.79],[1,.72]],c:[.82,.3,-.72,-1.26,-.9],b:[.06,.11,.0,.94,.16,.95,.12,.03,.0,.72],fl:[.04,.05],f:'fixed',gr:'cooler',tail:'roundfour',pan:'body',ex:'one',doors:4,wing:.26,rim:[3,.05],rc:[.6,.62,.66]},
adler:{g:[4.32,1.68,1.37,1.34,-1.22,.31],t:[[-1,.93],[-.9,.97],[-.5,.97],[.32,.92],[.8,.88],[1,.83]],c:[.66,.3,-.72,-1.1,-.84],b:[.05,.07,.0,.97,.1,.97,.1,-.14,.05,.76],fl:[.05,.06],f:'cover',gr:'wide',tail:'pill',pan:'black',ex:'two',duck:.05,rim:[2,.06]},
magpie:{g:[4.35,1.72,1.3,1.34,-1.22,.31],t:[[-1,.8],[-.93,.98],[-.5,.95],[.34,.84],[.72,.74],[1,.6]],c:[.84,.16,-1.0,-1.9,-1.12],b:[.1,.12,.02,.82,.36,.92,.14,.04,-.06,.64],fl:[.02,.03],f:'quadslim',gr:'smile',tail:'thin',pan:'black',ex:'one',hatch:1,wing:.2,rim:[1,.0]},
granite:{g:[4.34,1.69,1.405,1.28,-1.24,.31],t:[[-1,.95],[-.93,1.02],[-.55,1.02],[.34,.95],[.76,.89],[.94,.81],[1,.74]],c:[.86,.36,-.72,-1.24,-.92],b:[.08,.1,.0,.92,.2,.94,.14,.03,.0,.72],fl:[.05,.06],f:'fixed',gr:'cooler',tail:'blockwhite',pan:'body',ex:'one',doors:4,scoop:1,wing:.36,hoop:1,rim:[0,.03],rc:[.62,.43,.13]},
koi:{g:[4.28,1.78,1.2,1.34,-1.22,.31],t:[[-1,.74],[-.84,.88],[-.45,.86],[.24,.82],[.66,.72],[1,.5]],c:[.52,.02,-.56,-1.34,-.7],b:[.24,.1,.05,.68,.6,.72,.5,.12,.0,.56],fl:[.07,.09],f:'flush',gr:'mouth',tail:'pill',pan:'body',ex:'one',vent:1,wing:.14,bubble:1,rim:[4,.03]},
mako:{g:[4.4,1.8,1.15,1.44,-1.16,.31],t:[[-1,.82],[-.9,.92],[-.4,.9],[.44,.72],[.76,.6],[1,.45]],c:[1.14,.4,-.3,-1.28,-.42],b:[.1,.15,.02,.82,.34,.92,.14,.2,-.04,.56],fl:[.02,.05],f:'slim',gr:'nostrils',tail:'fullbar',pan:'black',ex:'center',intake:1,darkroof:1,wing:.1,rim:[4,.0]},
regent:{g:[4.98,1.86,1.42,1.5,-1.42,.33],t:[[-1,.98],[-.9,1.02],[-.52,1.02],[.36,.97],[.8,.92],[1,.86]],c:[.94,.3,-.98,-1.62,-1.14],b:[.08,.1,.0,.93,.2,.93,.18,-.03,.03,.72],fl:[.02,.02],f:'limo',gr:'none',tail:'fullbar',pan:'body',ex:'two',doors:4,chrome:1,rim:[5,.03]},
strasse:{g:[4.8,1.83,1.43,1.52,-1.36,.33],t:[[-1,.95],[-.92,1.01],[-.52,1.02],[.38,.94],[.78,.86],[1,.72]],c:[.98,.34,-.92,-1.5,-1.04],b:[.15,.1,.0,.86,.32,.9,.2,.02,.02,.7],fl:[.03,.04],f:'halo',gr:'twinslot',tail:'ell',pan:'body',ex:'four',doors:4,rim:[1,.04]},
heron:{g:[4.35,1.76,1.22,1.42,-1.12,.32],t:[[-1,.72],[-.86,.8],[-.5,.86],[.08,.9],[.6,.86],[1,.62]],c:[.1,-.3,-.94,-1.8,-1.06],b:[.17,.09,.04,.72,.5,.8,.34,.06,-.08,.58],fl:[.05,.07],f:'sunk',gr:'oval',tail:'triblock',pan:'black',ex:'two',duck:.05,rim:[2,.06]},
bison:{g:[4.6,1.9,1.27,1.38,-1.3,.33],t:[[-1,.92],[-.9,.98],[-.48,.95],[.3,.87],[.7,.78],[1,.62]],c:[.76,.12,-.78,-1.52,-.96],b:[.08,.14,.0,.9,.22,.94,.12,.06,-.03,.6],fl:[.06,.08],f:'cover',gr:'splitwide',tail:'blade',pan:'black',ex:'four',vent:1,intake:1,wing:.2,rim:[0,.02]},
falke:{g:[4.22,1.8,1.3,1.34,-1.02,.33],t:[[-1,.78],[-.84,.86],[-.5,.92],[.24,.86],[.64,.76],[1,.6]],c:[.72,.22,-.5,-1.62,-.72],b:[.25,.09,.03,.74,.5,.72,.5,.0,-.1,.56],fl:[.08,.13],f:'stack',gr:'nostrils',tail:'blade',pan:'body',ex:'two',wing:.12,grillback:1,rim:[4,.05]},
ronin:{g:[4.62,1.84,1.35,1.44,-1.3,.33],t:[[-1,.95],[-.92,1.0],[-.5,.99],[.28,.92],[.76,.85],[1,.76]],c:[.64,.14,-.72,-1.26,-.9],b:[.06,.1,.0,.95,.15,.95,.12,.0,.02,.68],fl:[.07,.08],f:'angry',gr:'grille',tail:'ladder',pan:'body',ex:'one',darkhood:1,wing:.32,rim:[0,.0]},
comet:{g:[4.55,1.86,1.26,1.42,-1.24,.33],t:[[-1,.82],[-.86,.94],[-.46,.92],[.2,.88],[.66,.8],[1,.6]],c:[.42,-.06,-.8,-1.6,-.96],b:[.2,.1,.03,.74,.46,.82,.34,.05,.0,.58],fl:[.07,.09],f:'cover',gr:'mouth',tail:'tribar',pan:'body',ex:'cannon',wing:.44,rim:[1,.04]},
osprey:{g:[4.48,1.87,1.13,1.5,-1.18,.32],t:[[-1,.84],[-.92,.92],[-.45,.9],[.42,.7],[.74,.58],[1,.44]],c:[1.22,.5,-.2,-1.36,-.32],b:[.13,.15,.03,.78,.42,.92,.14,.14,-.02,.54],fl:[.05,.08],f:'flush',gr:'nostrils',tail:'thin',pan:'black',ex:'center',intake:1,darkroof:1,vent:1,wing:.22,rim:[3,.0]},
kaiju:{g:[4.7,1.94,1.38,1.46,-1.32,.35],t:[[-1,.98],[-.93,1.04],[-.5,1.02],[.3,.96],[.76,.91],[1,.82]],c:[.78,.18,-.86,-1.62,-1.04],b:[.05,.13,.0,.94,.14,.95,.1,.1,-.02,.6],fl:[.09,.1],f:'slash',gr:'bigmouth',tail:'ringbar',pan:'black',ex:'four',scoop:2,vent:1,wing:.24,rim:[0,.0]},
mame:{g:[3.29,1.39,1.43,1.0,-1.08,.27],t:[[-1,.86],[-.95,.94],[-.5,.95],[.42,.92],[.82,.83],[1,.68]],c:[1.0,.42,-1.2,-1.5,-1.3],b:[.12,.08,0,.86,.4,.93,.16,.02,-.02,.8],fl:[0,0],f:'roundbig',gr:'stock',tail:'corner',pan:'body',ex:'one',hatch:1,rim:[5,0]},
kumo:{g:[3.32,1.4,1.84,.98,-1.02,.27],t:[[-1,1.06],[-.95,1.12],[-.5,1.13],[.6,1.1],[.92,1.04],[1,.94]],c:[1.54,1.04,-1.42,-1.6,-1.44],b:[.06,.05,0,.95,.14,.95,.1,.0,.0,.9],fl:[0,0],f:'boxy',gr:'stock',tail:'corner',pan:'body',ex:'one',doors:4,hatch:1,trim:.66,rim:[5,0]},
tobi:{g:[3.31,1.4,1.76,.98,-1.02,.27],t:[[-1,.66],[.02,.66],[.06,1.02],[.6,1.06],[.92,1.02],[1,.92]],c:[1.52,1.06,.36,.12,.36],b:[.05,.05,0,.95,.14,.97,.08,.0,.0,.9],fl:[0,0],f:'boxy',gr:'stock',tail:'low',pan:'body',ex:'one',bed:1,rim:[5,0]},
vale:{g:[4.53,1.71,1.38,1.36,-1.24,.31],t:[[-1,.94],[-.94,1.0],[-.55,1.0],[.36,.94],[.78,.88],[1,.78]],c:[.88,.36,-.78,-1.3,-.96],b:[.07,.1,0,.94,.16,.95,.12,0,0,.74],fl:[0,0],f:'fixed',gr:'stock',tail:'fullbarw',pan:'body',ex:'one',doors:4,trim:.62,rim:[5,0]},
cedar:{g:[4.23,1.68,1.4,1.28,-1.16,.31],t:[[-1,.95],[-.93,1.02],[-.55,1.01],[.36,.94],[.78,.87],[1,.74]],c:[.84,.34,-.76,-1.26,-.94],b:[.12,.09,0,.9,.26,.92,.2,0,0,.74],fl:[0,0],f:'fixed',gr:'stock',tail:'cornerwide',pan:'body',ex:'one',doors:4,trim:.62,rim:[5,0]},
estate:{g:[4.85,1.82,1.44,1.46,-1.34,.32],t:[[-1,.98],[-.94,1.04],[-.52,1.03],[.36,.98],[.8,.93],[1,.87]],c:[.92,.34,-.94,-1.5,-1.1],b:[.07,.09,0,.95,.14,.95,.12,-.02,.02,.74],fl:[0,0],f:'limo',gr:'stock',tail:'fullbarw',pan:'body',ex:'one',doors:4,chrome:1,trim:.6,rim:[5,0]},
unit12:{g:[5.25,1.96,1.46,1.54,-1.4,.34],t:[[-1,.94],[-.94,1.01],[-.5,1.02],[.3,.99],[.8,.95],[1,.88]],c:[.86,.3,-.94,-1.5,-1.1],b:[.06,.09,0,.95,.14,.95,.12,-.02,.02,.74],fl:[0,0],f:'boxgrille',gr:'stock',tail:'blockamber',pan:'body',ex:'one',doors:4,police:1,lightbar:1,rim:[5,0],rc:[.05,.05,.055]},
unit07:{g:[4.56,1.8,1.34,1.36,-1.24,.33],t:[[-1,.93],[-.94,1.0],[-.5,1.0],[.3,.95],[.8,.89],[1,.8]],c:[.76,.18,-.7,-1.24,-.86],b:[.06,.1,0,.94,.15,.95,.12,0,.02,.72],fl:[.01,.01],f:'fixed',gr:'stock',tail:'blockamber',pan:'body',ex:'one',police:1,rim:[5,0],rc:[.05,.05,.055]},
tempest:{g:[4.5,2.0,1.1,1.42,-1.14,.34],t:[[-1,.88],[-.94,.96],[-.4,.94],[.5,.7],[.78,.55],[1,.38]],c:[1.44,.4,-.26,-1.5,-.4],b:[.035,.2,.0,.88,.24,.96,.1,.26,.1,.5],fl:[.06,.1],f:'slash',gr:'nostrils',tail:'tribar',pan:'black',ex:'cannon',intake:2,darkroof:1,vent:1,wing:.26,rim:[4,.0]}
};
// Civilian race variants. Keep the patrol and Nim's original car untouched.
BODY.fox50 = {...BODY.unit07, f:'fox', police:0, g:[4.56,1.76,1.34,1.31,-1.24,.32],
  c:[.76,.18,-.68,-1.18,-.87], fl:[.028,.034], ex:'two', rim:[3,.045], rc:[.48,.47,.46]};
BODY.chevelle72 = {...BODY.boulder, g:[5.02,1.92,1.35,1.47,-1.32,.34],
  c:[.61,.06,-.87,-1.65,-.98], f:'roundbig', tail:'roundfour', fl:[.035,.065], rim:[2,.07], rc:[.28,.28,.29]};
// what each traffic car is painted, and how the patrol cars look
const NPC = {mame:['#a6c8b7','#c9a6a0','#e8e2d0'], kumo:['#eee3cf','#d8dde2','#93a6b5'], tobi:['#93b5dc','#e4e6ea'], vale:['#9b404d','#3b4a63','#8b8f96'], cedar:['#d2b693','#b9bec6','#5d6f62'], estate:['#21493e','#1a1c24','#4a2230']}, PATROL = ['unit12','unit07'];
const LIVERY = [['Clean','One color'],['Twin stripes','Two bars over the top'],['Two-tone','Lower body in the second color'],['Shop car','Second color hood, roof and tail'],['Offset stripe','One fat stripe, driver side']];

function pchip(pts){const n=pts.length,x=pts.map(p=>p[0]),y=pts.map(p=>p[1]),d=[],m=[];for(let i=0;i<n-1;i++)d.push((y[i+1]-y[i])/(x[i+1]-x[i]));m[0]=d[0];m[n-1]=d[n-2];for(let i=1;i<n-1;i++)m[i]=d[i-1]*d[i]<=0?0:2*d[i-1]*d[i]/(d[i-1]+d[i]);
  return v=>{v=clamp(v,x[0],x[n-1]);let i=0;while(i<n-2&&v>x[i+1])i++;const h=x[i+1]-x[i],t=(v-x[i])/h,t2=t*t,t3=t2*t;return(2*t3-3*t2+1)*y[i]+(t3-2*t2+t)*h*m[i]+(3*t2-2*t3)*y[i+1]+(t3-t2)*h*m[i+1]}}

// ---------- the car builder ----------
// A shell wraps the whole body: rows go up, columns go round from the nose to the tail, so bumpers,
// fenders and corners are one curved surface. Lamps, gaps and glass are drawn into a texture on top of it.
const ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
function buildCar(car,vis={},K=1){
  const id2=car.id,q0=BODY[car.id],q=q0.crisp!=null||q0.soft||q0.bubble?q0:{...q0,crisp:1},m=new Mesh(),[L,w00,H0,af,ar,rr]=q.g,r0=rr*1.09,W0=w00,H=q.crisp?H0:.06+(H0-.06)*.95,W=W0/2,F=L/2,[wf,wt,rt,rb,cp]=q.c,[rc,tum,waist,nw,nl,tw,tl,lnF,lnR,rw]=q.b;
  const kit=['wide','narrow','street','circuit'][vis.kit||0],wide=kit==='wide',yb=kit==='narrow'?.165:.12,Ra=r0+.04,cy=r0+.005,PAINT=[1,1,1],blk=[.012,.012,.014],dark=[.03,.03,.034],chr=[.6,.61,.64],acc=vis.acc?hex(vis.acc):[.62,.62,.6],liv=vis.liv||0;
  const wv=vis.wing||0,dk=wv===2?.1:wv?0:q.duck||(wide&&!q.wing&&!q.hatch&&!q.bed?.05:0),Tb=pchip(q.t.map(([z,y])=>[z*F,.16+(y-.16)*.925])),T0=z=>Tb(z)+dk*ss(-F+.3,-F+.02,z);
  const extra=wide?.075:kit==='circuit'?.06:kit==='street'?.015:0,lip=kit==='narrow'?0:kit==='street'?.02:.035,lipF=kit==='circuit'?.1:lip;
  const ew=W*Math.max(.86,nw),tw2=W*Math.max(.88,tw),ny=q.t[q.t.length-1][1]-rc*.6-.01,cb=yb+.12,span=ny-cb,dy=q.t[0][1],ty=dy-rc-.09;
  const Df=clamp(.2+(1-nw)*1.35,.2,F-af-Ra-.03),Dr=clamp(.17+(1-tw)*1.35,.17,F+ar-Ra-.03),nf=clamp(6.5-(1-nw)*11,2.7,6.2),nr=clamp(6.8-(1-tw)*11,2.8,6.5);
  const bl=ny-(q.f==='boxy'?.27:q.f==='stackchrome'?.39:.185),br=ty-(q.tail==='tower'?.22:q.tail==='corner'?.27:.14),rcc=Math.min(rc,.11)+(q0.crisp?.022:q.crisp?.03:.035),yc=Math.min(T0(0)-rcc-.02,.76);
  const flare=(z,y)=>{let f=0;for(const[a,v]of[[af,q.fl[0]+extra],[ar,q.fl[1]+extra*1.15]]){const d=Math.hypot((z-a)*.92,Math.max(0,y-cy)*.86)-Ra;if(y>=cy-.02||Math.abs(z-a)>Ra*.8){const k=1-ss(.02,.44,Math.max(0,d+(y<cy?(cy-y)*.25:0)));f=Math.max(f,v*k*(1.15-.15*k))}}return f};
  const base=z=>W*(1-.03*Math.pow(Math.abs(z/F),3))*(1-waist*Math.exp(-z*z/.5)),wy=(z,y)=>base(z)*(1-tum*Math.max(0,y-.5))-.22*Math.max(0,.34-y)+.011*Math.exp(-Math.pow((y-yc)/.05,2))-.012*Math.exp(-Math.pow((y-yc+.11)/.07,2))+flare(z,y);
  const side=z=>wy(z,cy+Ra*.72);
  const inArch=(z,a)=>Math.abs(z-a)<Ra?cy+Math.sqrt(Ra*Ra-(z-a)*(z-a)):0,under=z=>Math.max(yb,inArch(z,af),inArch(z,ar));
  const zF=y=>F-.035-lnF*(y-.5)*1.7+.04*ss(yb,yb+.12,y)*(1-ss(bl-.03,bl+.03,y))-.05*ss(ny-.03,ny+.09,y),zR=y=>-F+.035+lnR*(y-.5)*1.7-.04*ss(yb,yb+.12,y)*(1-ss(br-.03,br+.03,y))-.018*ss(dy-.07,dy-.02,y);
  // columns
  const C=[],NC=13;for(let i=0;i<=NC;i++){const a=i/NC*1.5708;C.push({k:'f',x:Math.pow(Math.sin(a),2/nf),d:1-Math.pow(Math.max(0,Math.cos(a)),2/nf)})}
  const zs=new Set();const NZ=K>1?40:28;for(let i=1;i<NZ;i++)zs.add(+mix(F-Df-.05,-F+Dr+.05,i/NZ).toFixed(3));for(const a of[af,ar])for(let i=0;i<=16;i++)zs.add(+(a+Math.cos(i/16*Math.PI)*Ra).toFixed(3));
  [...zs].filter(z=>z<F-Df-.03&&z>-F+Dr+.03).sort((a,b)=>b-a).filter((z,i,A)=>!i||A[i-1]-z>.006).forEach(z=>C.push({k:'s',z}));
  for(let i=NC;i>=0;i--){const a=i/NC*1.5708;C.push({k:'r',x:Math.pow(Math.sin(a),2/nr),d:1-Math.pow(Math.max(0,Math.cos(a)),2/nr)})}
  const crown=.032,yE=z=>{let y=T0(z)-crown;for(const a of[af,ar]){const t=cy+Ra+.06-.75*(z-a)*(z-a),d=t-y;if(d>-.12)y+=Math.log(1+Math.exp(d/.03))*.03}return y},nom=c=>c.k==='s'?c.z:c.k==='f'?F-.03-Df*c.d:-F+.03+Dr*c.d;
  const pos=(c,y,yt,lp)=>{const t=clamp((y-(yt-rcc))/rcc,0,.985),ins=rcc*(1-Math.sqrt(1-t*t));
    if(c.k==='s')return[wy(c.z,y)-ins+(lp?lip:0),y,c.z];
    if(c.k==='f'){const w=wy(F-Df-.03,y)-ins+(lp?lipF*.6:0);return[w*c.x,y,zF(y)-ins*1.1+(lp?lipF:0)-Df*c.d-.045*c.x*c.x]}
    const w=wy(-F+Dr+.03,y)-ins+(lp?lip:0);return[w*c.x,y,zR(y)+ins*.8-(lp?lip:0)+Dr*c.d+.03*c.x*c.x]};
  const fr=K>1?[.06,.12,.19,.26,.33,.4,.47,.54,.61,.68,.75,.81,.87,.92,.96]:[.1,.2,.31,.42,.52,.62,.71,.8,.88,.95],shell=C.map(c=>{const z=nom(c),yt=yE(z),u=under(z),ys=[yb,yb+.05,yb+.052,...fr.map(f=>mix(yb+.052,yt-rcc,f)),yt-rcc,yt-rcc*.72,yt-rcc*.45,yt-rcc*.2,yt-rcc*.03];
    return ys.map((y,i)=>pos(c,Math.min(Math.max(y,u),yt-rcc*.03),yt,i<2&&u<=yb+.001))});
  // texture atlas: side, front and rear, top, cabin strip. s is pixels per metre before the size factor
  const S=1024,sS=S/5.4,sE=236,X2=[S*.25,S*.75],Y0=228,YE=Y0+282,YT=YE+8+200,YC=S-112,uvS=(z,y)=>[(S/2-z*sS)/S,(Y0-y*sS)/S],uvF=(x,y)=>[(X2[0]+x*sE)/S,(YE-y*sE)/S],uvR=(x,y)=>[(X2[1]-x*sE)/S,(YE-y*sE)/S],uvT=(x,z)=>[(S/2-z*sS)/S,(YT+x*sS*.97)/S],uvC=(u,v)=>[(6+u*(S-12))/S,(S-4-v*104)/S];
  const tri=[],nm=new Map(),key=p=>p[0].toFixed(3)+','+p[1].toFixed(3)+','+p[2].toFixed(3);
  const T3=(a,b,c,ua,ub,uc)=>{const n=V.cross(V.sub(b,a),V.sub(c,a));if(Math.hypot(...n)<1e-9)return;tri.push([a,b,c,ua,ub,uc,n]);for(const p of[a,b,c]){const k=key(p);(nm.get(k)||nm.set(k,[]).get(k)).push(n)}};
  const Q4=(a,b,c,d,uv)=>{const[A,B,D,E]=[a,b,c,d].map(uv);T3(a,b,c,A,B,D);T3(a,c,d,A,D,E);const M=p=>[-p[0],p[1],p[2]],[a1,b1,c1,d1]=[a,b,c,d].map(M),[A1,B1,D1,E1]=[a1,b1,c1,d1].map(uv);T3(c1,b1,a1,D1,B1,A1);T3(d1,c1,a1,E1,D1,A1)};
  for(let i=0;i<C.length-1;i++){const a=shell[i],b=shell[i+1],k=C[i].k==='f'&&C[i+1].k==='f'?'f':C[i].k==='r'&&C[i+1].k==='r'?'r':'s',mx=a[6],my=b[6],face=k!=='s'&&Math.abs(my[2]-mx[2])<Math.abs(my[0]-mx[0])*1.3?k:'s',uv=face==='f'?p=>uvF(p[0],p[1]):face==='r'?p=>uvR(p[0],p[1]):p=>uvS(p[2],p[1]);
    for(let j=0;j<a.length-1;j++)Q4(b[j],a[j],a[j+1],b[j+1],uv);
    const e0=a[a.length-1],e1=b[b.length-1],kk=[1,.985,.93,.82,.66,.46,.24,0],zn=[C[i],C[i+1]].map(nom),P=(e,k)=>{const c0=T0(e===e0?zn[0]:zn[1]),f=1-k*k;return[e[0]*k,mix(e[1],c0,f*(c0>e[1]?1:Math.min(1,f*1.25))),e[2]]},ut=p=>uvT(p[0],p[2]);for(let j=0;j<kk.length-1;j++)Q4(P(e1,kk[j]),P(e0,kk[j]),P(e0,kk[j+1]),P(e1,kk[j+1]),ut)}
  // cabin: one curved shell from the belt line to the roof
  const Dc=.2,cw=z=>base(z)*(1-tum*(T0(z)-.5))-rcc*.8-.035,CC=[],rdrop=q.bubble?.06:.035;for(let i=0;i<=8;i++){const a=i/8*1.5708;CC.push({k:'f',x:Math.pow(Math.sin(a),.5),d:1-Math.pow(Math.max(0,Math.cos(a)),.5)})}for(let i=1;i<12;i++)CC.push({k:'s',s:i/12});for(let i=8;i>=0;i--){const a=i/8*1.5708;CC.push({k:'r',x:Math.pow(Math.sin(a),.5),d:1-Math.pow(Math.max(0,Math.cos(a)),.5)})}
  const cb0=c=>{const z=c.k==='f'?wf-Dc*c.d-.05*c.x*c.x:c.k==='r'?rb+Dc*c.d+.04*c.x*c.x:mix(wf-Dc-.05,rb+Dc+.04,c.s),x=cw(z)*(c.k==='s'?1:c.x);return[x,T0(z)-.03,z]},rf=c=>{const z=c.k==='f'?wt-Dc*.7*c.d-.06*c.x*c.x:c.k==='r'?rt+Dc*.7*c.d+.05*c.x*c.x:mix(wt-Dc*.7-.06,rt+Dc*.7+.05,c.s),e=(z-(wt+rt)/2)/((wt-rt)/2+.01);return[W*rw*(c.k==='s'?1:c.x),H-rdrop-.018*e*e,z]};
  const cU=c=>{const p=(c.x+c.d*.25)/1.25;return c.k==='f'?.3*p:c.k==='s'?mix(.3,.7,c.s):1-.3*p},vr=[0,.1,.25,.42,.6,.76,.88,.95,.985,1],cab=CC.map(c=>{const a=cb0(c),b=rf(c);return vr.map(v=>{const bow=(q.bubble?.045:.02)*Math.sin(v*3.1416),e=clamp((v-.86)/.14,0,1),r=1-.07*e*e,k=mix(1,1,v);const x=mix(a[0],b[0],v)*(1+bow)*(c.k==='s'||c.x>.6?r:mix(1,r,c.x/.6)),z=mix(a[2],b[2],v)+(c.k==='f'?bow:c.k==='r'?-bow:0);return[x,mix(a[1],b[1],v)+.012*Math.sin(e*1.57)+bow*.3,z]})});
  for(let i=0;i<CC.length-1;i++){const a=cab[i],b=cab[i+1],u0=cU(CC[i]),u1=cU(CC[i+1]);for(let j=0;j<vr.length-1;j++){const A=uvC(u1,vr[j]),B=uvC(u0,vr[j]),D=uvC(u0,vr[j+1]),E=uvC(u1,vr[j+1]),M=p=>[-p[0],p[1],p[2]];const p=[b[j],a[j],a[j+1],b[j+1]];T3(p[0],p[1],p[2],A,B,D);T3(p[0],p[2],p[3],A,D,E);T3(M(p[2]),M(p[1]),M(p[0]),D,B,A);T3(M(p[3]),M(p[2]),M(p[0]),E,D,A)}
    const e0=a[vr.length-1],e1=b[vr.length-1],kk=[1,.96,.85,.65,.4,0],P=(e,k)=>[e[0]*k,e[1]+rdrop*.75*(1-k*k),e[2]];for(let j=0;j<kk.length-1;j++)Q4(P(e1,kk[j]),P(e0,kk[j]),P(e0,kk[j+1]),P(e1,kk[j+1]),p=>uvT(p[0],p[2]))}
  for(const t of tri){const fn=V.norm(t[6]);for(let i=0;i<3;i++){let n=[0,0,0];for(const o of nm.get(key(t[i])))if(V.dot(V.norm(o),fn)>(q0.crisp?.8:q.crisp?.74:.7))n=V.add(n,o);n=V.norm(n);m.d.push(...t[i],...n,1,1,1,11,...t[3+i])}}
  // ---------- drawing on the car ----------
  const cv=document.createElement('canvas'),mk=document.createElement('canvas');cv.width=cv.height=mk.width=mk.height=S*K;const g=cv.getContext('2d',{willReadFrequently:true}),h=mk.getContext('2d',{willReadFrequently:true});g.scale(K,K);h.scale(K,K);g.fillStyle=h.fillStyle='#fff';g.fillRect(0,0,S,S);h.fillRect(0,0,S,S);
  const css=(c,k=1)=>`rgb(${c.map(v=>Math.round(255*Math.pow(clamp(v*k,0,1),.4545))).join()})`,MAT={paint:'#fff',matte:'#808080',lens:'#404040',glass:'#000'},ink=(c,mt)=>{g.fillStyle=typeof c==='string'?c:css(c);h.fillStyle=MAT[mt]};
  const poly=(pts,c,mt='matte')=>{ink(c,mt);for(const x of[g,h]){x.beginPath();pts.forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p));x.closePath();x.fill()}},rr2=(x,y,w,hh,r,c,mt='matte')=>{if(w<0){x+=w;w=-w}if(hh<0){y+=hh;hh=-hh}r=Math.min(r,w/2,hh/2);ink(c,mt);for(const k of[g,h]){k.beginPath();k.moveTo(x+r,y);k.arcTo(x+w,y,x+w,y+hh,r);k.arcTo(x+w,y+hh,x,y+hh,r);k.arcTo(x,y+hh,x,y,r);k.arcTo(x,y,x+w,y,r);k.closePath();k.fill()}},circ=(x,y,r,c,mt='matte')=>{ink(c,mt);for(const k of[g,h]){k.beginPath();k.arc(x,y,r,0,7);k.fill()}};
  const px=(f,uv)=>[uv[0]*S,uv[1]*S],SP=(z,y)=>px(0,uvS(z,y)),FPt=(x,y)=>px(0,uvF(x,y)),RPt=(x,y)=>px(0,uvR(x,y)),TP=(x,z)=>px(0,uvT(x,z)),CP=(u,v)=>px(0,uvC(u,v));
  const stroke=(pts,c,w,al=1)=>{g.save();g.globalAlpha=al;g.strokeStyle=typeof c==='string'?c:css(c);g.lineWidth=w;g.lineJoin='round';g.lineCap='round';g.beginPath();pts.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.stroke();g.restore()},gap=pts=>{stroke(pts.map(([a,b])=>[a+.9,b+.9]),'#fff',1.5,.5);stroke(pts,'#0a0a0c',1.7,.92)};
  // a lamp with a bezel, a reflector and ribs, instead of a flat sticker
  const lens=(x,y,w,hh,c,off)=>{const red=c[0]>c[1]*5,amb0=!red&&c[2]<.4,a=red?'#ff2a1c':amb0?'#ff9a22':'#fffdf4',b=red?'#7c0406':amb0?'#a24a04':'#9fb0c4',r=Math.min(3.2,hh*.3,w*.3);rr2(x-1.6,y-1.6,w+3.2,hh+3.2,r+1.4,'#060607');const gg=g.createRadialGradient(x+w/2,y+hh/2,0,x+w/2,y+hh/2,Math.max(w,hh)*.62);gg.addColorStop(0,red?'#ff5a46':amb0?'#ffbe5c':'#fff');gg.addColorStop(.45,a);gg.addColorStop(1,b);rr2(x,y,w,hh,r,'#fff',off?'matte':'lens');g.fillStyle=gg;g.fill();
    g.save();g.clip();g.globalAlpha=.2;g.strokeStyle=red?'#3a0000':'#223';g.lineWidth=.7;for(let i=x+2.2;i<x+w;i+=3){g.beginPath();g.moveTo(i,y);g.lineTo(i,y+hh);g.stroke()}g.globalAlpha=.4;g.fillStyle='#fff';g.fillRect(x+1,y+hh*.1,w-2,Math.max(.8,hh*.09));g.restore()};
  const lensO=(x,y,r,c)=>{const red=c[0]>c[1]*5,amb0=!red&&c[2]<.4;circ(x,y,r+1.5,'#0a0a0b');circ(x,y,r,'#fff','lens');const gg=g.createRadialGradient(x,y,0,x,y,r);gg.addColorStop(0,red?'#ff7a62':amb0?'#ffcf80':'#fff');gg.addColorStop(.35,red?'#ff2616':amb0?'#ff9a22':'#fffef8');gg.addColorStop(.72,red?'#a80a08':amb0?'#c06008':'#aebccc');gg.addColorStop(1,red?'#5e0204':amb0?'#7a3802':'#5e6b7c');g.fillStyle=gg;g.fill();g.save();g.globalAlpha=.35;g.strokeStyle='#fff';g.lineWidth=.9;g.beginPath();g.arc(x,y,r*.82,3.6,5.4);g.stroke();g.restore()};
  const paintRect=(x,y,w,hh,c,mt)=>{if(w<0){x+=w;w=-w}if(hh<0){y+=hh;hh=-hh}if(mt===1||mt===8)return lens(x,y,w,hh,c,mt===8&&c[2]>.5);const r=Math.min(3,hh*.25);if(mt===6){const lum=c[0]>.3;rr2(x,y,w,hh,r,css(c),lum?'matte':'glass');if(lum){const gg=g.createLinearGradient(0,y,0,y+hh);gg.addColorStop(0,'#f4f6fa');gg.addColorStop(.42,'#8d939e');gg.addColorStop(.5,'#2c3038');gg.addColorStop(.62,'#a9afba');gg.addColorStop(1,'#e8ebf0');g.fillStyle=gg;g.fill()}return}rr2(x,y,w,hh,r,css(c),'matte');if(w>20&&hh>9&&c[0]<.05){g.save();g.clip();const gg=g.createLinearGradient(0,y,0,y+hh);gg.addColorStop(0,'rgba(0,0,0,.9)');gg.addColorStop(1,'rgba(60,62,70,.55)');g.fillStyle=gg;g.fillRect(x,y,w,hh);g.globalAlpha=.5;g.strokeStyle='#3b3d44';g.lineWidth=.7;for(let i=x-hh;i<x+w;i+=4){g.beginPath();g.moveTo(i,y);g.lineTo(i+hh,y+hh);g.moveTo(i+hh,y);g.lineTo(i,y+hh);g.stroke()}g.restore()}};
  const front=()=>0,back=()=>0,wrapL=[];
  const FQ=(x0,y0,x1,y1,c,mt=0)=>{const a=FPt(x0,y1),b=FPt(x1,y0);paintRect(a[0],a[1],b[0]-a[0],b[1]-a[1],c,mt)},BQ=(x0,y0,x1,y1,c,mt=0)=>{const a=RPt(x1,y1),b=RPt(x0,y0);paintRect(a[0],a[1],b[0]-a[0],b[1]-a[1],c,mt)};
  const FF=(s,x0,y0,x1,y1,c,mt)=>{const e=x1>.9;FQ(Math.min(s*x0,s*x1*(e?1.09:1))*ew,y0,Math.max(s*x0,s*x1*(e?1.09:1))*ew,y1,c,mt);if(e&&s>0&&y0>cb+.05)wrapL.push([1,y0,y1,c,mt])},BB=(s,x0,y0,x1,y1,c,mt)=>{const e=x1>.9;BQ(Math.min(s*x0,s*x1*(e?1.09:1))*tw2,y0,Math.max(s*x0,s*x1*(e?1.09:1))*tw2,y1,c,mt);if(e&&s>0)wrapL.push([-1,y0,y1,c,mt])};
  const FP=(...a)=>poly(a.slice(0,4).map(p=>FPt(p[0],p[1])),'#070708'),BP=(...a)=>{const c=a[4];poly(a.slice(0,4).map(p=>RPt(p[0],p[1])),c[0]>.5?'#ff2a1c':'#070708',c[0]>.5?'lens':'matte')};
  const disc=(x,y,r,c,mt)=>{const p=FPt(x,y);mt===1||mt===8?lensO(p[0],p[1],r*sE,c):circ(p[0],p[1],r*sE,css(c),mt===6&&c[0]<.3?'glass':'matte')},bd=(x,y,r,c,mt)=>{const p=RPt(x,y);mt===8?lensO(p[0],p[1],r*sE,c):circ(p[0],p[1],r*sE,css(c),'matte')};
  const rowGap=(y,z0,z1)=>gap([SP(z0,y),SP(z1,y)]),seam=z=>{const y0=Math.max(under(z),yb+.06),y1=T0(z)+.02;if(y1>y0)gap([SP(z,y0),SP(z,y1)])},doorB=q.doors?(wt+rt)/2+.02:rt+.18,dF=Math.min(wf-.1,af-Ra-.03);
  // soft shading low on the sides, liveries and trims
  {const a=SP(0,yb),b=SP(0,.5);const gg=g.createLinearGradient(0,b[1],0,a[1]);gg.addColorStop(0,'rgba(0,0,0,0)');gg.addColorStop(1,'rgba(0,0,0,.42)');g.fillStyle=gg;g.fillRect(0,b[1],S,Y0-b[1]+4);const e0=FPt(0,.36),e1=FPt(0,yb),g2=g.createLinearGradient(0,e0[1],0,e1[1]);g2.addColorStop(0,'rgba(0,0,0,0)');g2.addColorStop(1,'rgba(0,0,0,.45)');g.fillStyle=g2;g.fillRect(0,e0[1],S,YE-e0[1]+2)}
  const low=(c,y)=>{const a=SP(0,y);rr2(0,a[1],S,Y0+3-a[1],0,css(c),'glass');for(const u of[FPt,RPt]){const e=u(0,y);rr2(e[0]-S*.25+1,e[1],S*.5-2,YE+3-e[1],0,css(c),'glass')}};
  if(q.two&&liv!==2)low([.02,.02,.024],.57);if(liv===2)low(acc,.55);
  const topBox=(x0,z0,x1,z1,c,mt)=>{const a=TP(x0,z1),b=TP(x1,z0);rr2(Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1]),0,typeof c==='string'?c:css(c),mt)},hxw=z=>Math.min(base(z)-rcc-.05,W*(z>af+.2?mix(.86,.74,ss(af+.2,F,z)):.86));
  const hoodPoly=(c,mt)=>{const p=[],n=8;for(let i=0;i<=n;i++){const z=mix(wf-.02,F-.14,i/n);p.push(TP(hxw(z),z))}for(let i=n;i>=0;i--){const z=mix(wf-.02,F-.14,i/n);p.push(TP(-hxw(z),z))}if(c)poly(p,css(c),mt);return p};
  const carbon=vis.hood===3||(vis.hood===undefined&&q.darkhood);
  if(liv===3){hoodPoly(acc,'glass');topBox(-W,rb,W,-F,acc,'glass')}if(carbon){hoodPoly([.022,.022,.026],'glass')}
  if(liv===1){for(const s of[1,-1])topBox(s*.09,F,s*.27,-F,acc,'glass');for(const s of[1,-1]){const a=FPt(s*.09,1.2),b=FPt(s*.27,yb);rr2(Math.min(a[0],b[0]),a[1],Math.abs(b[0]-a[0]),b[1]-a[1],0,css(acc),'glass');const c1=RPt(s*.09,1.2),d1=RPt(s*.27,yb);rr2(Math.min(c1[0],d1[0]),c1[1],Math.abs(d1[0]-c1[0]),d1[1]-c1[1],0,css(acc),'glass')}}
  if(liv===4){topBox(.12,F,.5,-F,acc,'glass')}
  if(q.darkroof||vis.liv===3||vis.hood===3||q.police||q.soft)topBox(-W*rw*1.1,wt+.03,W*rw*1.1,rt-.03,q.police?[.75,.74,.7]:vis.liv===3?acc:[.02,.02,.024],q.soft?'matte':'glass');
  if(q.police){const a=SP(wf-.3,1.3),b=SP(rb+.3,yb);rr2(a[0],a[1]-60,b[0]-a[0],b[1]-a[1]+60,0,css([.75,.74,.7]),'glass');const o=SP(.2,.68),G2='#c9a13a';poly([[o[0]-20,o[1]-17],[o[0]+20,o[1]-17],[o[0]+18,o[1]+9],[o[0],o[1]+25],[o[0]-18,o[1]+9]],G2);poly([[o[0]-15,o[1]-12],[o[0]+15,o[1]-12],[o[0]+13,o[1]+7],[o[0],o[1]+18],[o[0]-13,o[1]+7]],'#222a44');for(const s of[1,-1])for(let i=0;i<3;i++)poly([[o[0]+s*25,o[1]-10+i*7],[o[0]+s*(68-i*14),o[1]-10+i*7],[o[0]+s*(62-i*14),o[1]-6+i*7],[o[0]+s*25,o[1]-6+i*7]],G2)}
  // body line: a thin highlight over a soft shadow
  if(!q.police){const a=SP(F-Df,yc),b=SP(-F+Dr,yc);stroke([a,b],'#fff',2,.5);const gg=g.createLinearGradient(0,a[1]+2,0,a[1]+20);gg.addColorStop(0,'rgba(0,0,0,.26)');gg.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gg;g.fillRect(a[0],a[1]+2,b[0]-a[0],18)}
  if(q.strip||q.trim){const y=q.trim||.56,a=SP(af-Ra-.05,y+.05),b=SP(ar+Ra+.05,y);rr2(a[0],a[1],b[0]-a[0],b[1]-a[1],2,q.chrome?'#b9bec8':'#101012')}
  if(q.chrome){const a=SP(af-Ra-.05,.6),b=SP(ar+Ra+.05,.585);rr2(a[0],a[1],b[0]-a[0],b[1]-a[1],1,'#c3c8d2')}
  seam(dF);seam(doorB);if(q.doors)seam(Math.max(rt+.02,ar+Ra+.02));rowGap(yb+.09,dF,q.doors?Math.max(rt+.02,ar+Ra+.02):doorB);
  if(bl>yb+.2){const z1=af+Ra*.98;gap([SP(F,bl),SP(z1,bl)])}if(br>yb+.2)gap([SP(-F,br),SP(ar-Ra*.98,br)]);
  for(const z of q.doors?[doorB+.1,Math.max(rt+.02,ar+Ra+.02)+.1]:[doorB+.1]){const a=SP(z+.17,yc+.065);rr2(a[0],a[1],.17*sS,5.5,2.5,q.chrome?'#aeb4bf':'#131316')}
  {const a=SP(ar-.02+Ra*0,T0(ar)-.13);if(!q.bed&&!q.intake){g.save();g.globalAlpha=.75;g.strokeStyle='#0c0c0e';g.lineWidth=1.2;g.strokeRect(a[0]+14,a[1],24,20);g.restore()}}
  if(q.intake){const a=SP(ar+Ra+.4,T0(ar+Ra+.3)-.12),b=SP(ar+Ra+.05,.4);poly([[a[0]+18,a[1]],[b[0],a[1]-2],[b[0],b[1]],[a[0],b[1]-6]],'#070708');for(let i=1;i<5;i++)stroke([[a[0]+8,mix(a[1],b[1],i/5)],[b[0]-2,mix(a[1],b[1],i/5)]],'#3a3c42',1.4)}
  // bonnet and boot gaps, vents, cowl
  {const p=hoodPoly();gap(p.slice(0,9));gap(p.slice(9));gap([p[8],p[9]]);topBox(-W*.8,wf+.05,W*.8,wf-.12,'#0b0b0d','matte');for(const s of[1,-1])stroke([TP(s*.05,wf+.0),TP(s*.5,wf-.02)],'#2c2e33',2);
    if(carbon){g.save();g.beginPath();p.forEach((v,i)=>i?g.lineTo(...v):g.moveTo(...v));g.clip();g.globalAlpha=.16;g.fillStyle='#8a90a0';const a=TP(W,F),b=TP(-W,wf);for(let y=Math.min(a[1],b[1]);y<Math.max(a[1],b[1]);y+=4)for(let x=Math.min(a[0],b[0])+(y/4%2|0)*3;x<Math.max(a[0],b[0]);x+=6)g.fillRect(x,y,3,2);g.restore()}
    for(const s of[1,-1]){g.save();const a=TP(s*.32,wf-.1),b=TP(s*.24,F-.2);const w0=6;stroke([a,b],'#fff',2.4,.35);stroke([[a[0],a[1]+s*3],[b[0],b[1]+s*3]],'#000',2.6,.2);g.restore()}
    if(!q.bed&&rb>-F+.3){const z0=rb-.03,z1=-F+.06,x=W*.74;gap([TP(x,z0),TP(x*.98,z1)]);gap([TP(-x,z0),TP(-x*.98,z1)]);gap([TP(x*.98,z1),TP(-x*.98,z1)]);for(const s of[1,-1])gap([RPt(s*W*.76,dy+.05),RPt(s*W*.74,br+.02)])}
    const vn=vis.hood===1||(!vis.hood&&q.vent);if(vn)for(const s of[1,-1])for(let i=0;i<4;i++){const z=mix(wf,F,.4)+i*.085;topBox(s*W*.42-.15,z,s*W*.42+.15,z-.045,'#08080a','matte')}
    if(q.grillback)for(let i=0;i<7;i++){const z=rb-.02-i*.05;topBox(-.42,z+.028,.42,z,'#0a0a0b','matte')}
    if(q.f==='flat'||(q.f==='pop'&&!vis.popup))for(const s of[1,-1]){const x0=s*W*.38,x1=s*W*.76,z0=F-.78,z1=F-.27;gap([TP(x0,z0),TP(x1,z0),TP(x1,z1),TP(x0,z1),TP(x0,z0)])}}
  // glass
  {const G=(u0,v0,u1,v1,sl0=0,sl1=0)=>{const p=[CP(u0,v0),CP(u1,v0),CP(u1-sl1,v1),CP(u0+sl0,v1)];poly([[p[0][0]-2.5,p[0][1]+2.5],[p[1][0]+2.5,p[1][1]+2.5],[p[2][0]+2.5,p[2][1]-2.5],[p[3][0]-2.5,p[3][1]-2.5]],'#08080a');poly(p,'#0c1016','glass');g.save();g.beginPath();p.forEach((v,i)=>i?g.lineTo(...v):g.moveTo(...v));g.clip();const gg=g.createLinearGradient(0,p[2][1],0,p[0][1]);gg.addColorStop(0,'#05070b');gg.addColorStop(.55,'#141a24');gg.addColorStop(1,'#1d2430');g.fillStyle=gg;g.fillRect(p[0][0]-4,p[2][1]-4,p[1][0]-p[0][0]+8,p[0][1]-p[2][1]+8);return()=>g.restore()};
    if(q.soft){const a=CP(.3,1.05),b=CP(1,0);rr2(a[0],a[1],b[0]-a[0]+8,b[1]-a[1]+6,0,'#0d0d10')}
    const roofC=q.police?css([.75,.74,.7]):q.darkroof||vis.hood===3?'#0c0c0e':0;if(roofC){const a=CP(0,1.05),b=CP(1,0);rr2(a[0]-6,a[1],b[0]-a[0]+12,b[1]-a[1]+6,0,roofC,'glass')}
    let e=G(-.02,.05,.272,.93);for(const x of[.1,.21]){const p=CP(x,.05);g.fillStyle='#07090d';g.fillRect(p[0]-20,p[1]-52,40,60)}e();
    const zm=v=>.3+.4*clamp(((wf-Dc-.05+wt-Dc*.7-.06)/2-v)/(((wf-Dc-.05)-(rb+Dc+.04)+(wt-Dc*.7-.06)-(rt+Dc*.7+.05))/2),0,1),b1=zm(doorB),end=q.soft?b1+.004:q.qwin||q.hatch?.688:.655;
    e=G(.318,.09,b1-.008,.9,.004,0);const sx=CP(b1-.05,.09);g.fillStyle='#07080c';g.fillRect(sx[0]-16,sx[1]-50,26,60);e();if(end>b1+.03){e=G(b1+.008,.09,end,.9,0,q.qwin?.03:q.doors?.022:.012);e()}
    if(!q.soft){e=G(.73,.08,1.02,.92);g.globalAlpha=.4;g.strokeStyle='#5a4a3c';g.lineWidth=.8;for(let i=1;i<8;i++){const p=CP(.74,.08+i*.1),p2=CP(1,.08+i*.1);g.beginPath();g.moveTo(...p);g.lineTo(p2[0]+8,p2[1]);g.stroke()}e()}
    const w0=CP(.3,.045),w1=CP(.7,.045);if(!q.chrome)stroke([w0,w1],'#0a0a0c',3);else stroke([w0,w1],'#c3c8d2',2.4)}
  const lt=[2.7,2.7,2.5],am=[1.5,.75,.15],tr=[1,.045,.03];
  const popup=s=>{if(!vis.popup)return;const z1=F-.34,y0=T0(z1)-.05,a=s*W*.56,hw=.17;m.box(a-hw,y0,z1-.26,a+hw,y0+.2,z1,carbon||q.darkroof?[.02,.02,.024]:PAINT,carbon||q.darkroof?6:5);m.quad([a-hw+.006,y0+.03,z1+.004],[a+hw-.006,y0+.03,z1+.004],[a+hw-.006,y0+.193,z1+.004],[a-hw+.006,y0+.193,z1+.004],blk,0);m.quad([a-hw+.025,y0+.058,z1+.008],[a+hw-.025,y0+.058,z1+.008],[a+hw-.025,y0+.178,z1+.008],[a-hw+.025,y0+.178,z1+.008],lt,1)};
  // bumper gaps first, then openings and lamps over them
  if(bl>yb+.2)gap([FPt(-W,bl),FPt(W,bl)]);if(br>yb+.2)gap([RPt(-W,br),RPt(W,br)]);
  const O=(x0,y0,x1,y1)=>FQ(x0*ew,cb+y0*span,x1*ew,cb+y1*span,blk,0,.002);
  ({stock:()=>{O(-.66,.05,.66,.3);FQ(-.24*ew,cb+.02*span,.24*ew,cb+.36*span,[.05,.05,.06],0,.008);if(!q.chromebar)for(const s of[1,-1])FF(s,.6,cb+.42*span,.84,cb+.52*span,am,1,.006)},cooler:()=>{O(-.52,.02,.52,.62);for(let i=0;i<7;i++)FQ(-.49*ew,cb+(.07+i*.075)*span,.49*ew,cb+(.095+i*.075)*span,[.34,.35,.38],6,.006);for(const s of[1,-1]){const z=y=>front(0,y)+.004,a=cb+.1*span,b=cb+.5*span,x0=.62*ew,x1=.95*ew;s>0?FP([x0+.05,a,z(a)],[x1,a,z(a)],[x1-.04,b,z(b)],[x0,b,z(b)],blk,0):FP([-x1,a,z(a)],[-x0-.05,a,z(a)],[-x0,b,z(b)],[-x1+.04,b,z(b)],blk,0);FF(s,.7,cb+.68*span,.86,cb+.76*span,am,1,.006)}},grid:()=>{O(-.5,.06,.5,.42);for(let i=0;i<3;i++)FQ(-.48*ew,cb+(.12+i*.1)*span,.48*ew,cb+(.135+i*.1)*span,[.2,.2,.22],0,.006);O(-.86,.14,-.66,.32);O(.66,.14,.86,.32)},slot:()=>{O(-.5,.04,.5,.24);O(-.86,.04,-.6,.2);O(.6,.04,.86,.2)},smile:()=>{for(let i=-5;i<5;i++){const a=i/5,b=(i+1)/5,g=x=>.1+.14*x*x;FP([a*.62*ew,cb+g(a)*span,front(0,cb)+.004],[b*.62*ew,cb+g(b)*span,front(0,cb)+.004],[b*.62*ew,cb+.42*span,front(0,cb+.4*span)+.004],[a*.62*ew,cb+.42*span,front(0,cb+.4*span)+.004],blk,0)}},chin:()=>{O(-.8,0,.8,.16);for(const x of[-.6,-.2,.2,.6])FQ((x-.12)*ew,cb+.05*span,(x+.12)*ew,cb+.09*span,[.2,.2,.21],0,.006)},wide:()=>O(-.84,.02,.84,.4),
    mouth:()=>{O(-.46,0,.46,.56);O(-.88,.06,-.56,.32);O(.56,.06,.88,.32)},nostrils:()=>{O(-.84,.04,-.22,.44);O(.22,.04,.84,.44)},twinslot:()=>{O(-.9,.02,.9,.26);for(const s of[1,-1]){FF(s,.05,ny-.15,.3,ny-.03,blk,0,.004);for(let i=0;i<4;i++)FF(s,.07+i*.06,ny-.14,.08+i*.06,ny-.04,[.5,.5,.53],0,.008)}},splitwide:()=>{O(-.92,.02,-.08,.4);O(.08,.02,.92,.4)},
    grille:()=>{O(-.62,0,.62,.36);FQ(-.34*ew,ny-.17,.34*ew,ny-.05,blk,0,.004);for(let i=0;i<3;i++)FQ(-.32*ew,ny-.15+i*.035,.32*ew,ny-.142+i*.035,[.35,.36,.4],0,.008);for(const s of[1,-1])FF(s,.68,cb+.02,.9,cb+.12,am,1,.006)},oval:()=>{for(let i=0;i<14;i++){const a=i/14*6.283,b=(i+1)/14*6.283,p=t=>[Math.cos(t)*.42*ew,cb+.34*span+Math.sin(t)*.26*span];const A=p(a),B2=p(b),z=front(0,cb+.3*span)+.004;FP([0,cb+.34*span,z],[A[0],A[1],z],[B2[0],B2[1],z],[0,cb+.34*span,z],blk,0)}},bigmouth:()=>{const z=y=>front(0,y)+.004,y0=cb-.02,y1=cb+.78*span;FP([-.7*ew,y0,z(y0)],[.7*ew,y0,z(y0)],[.44*ew,y1,z(y1)],[-.44*ew,y1,z(y1)],blk,0);for(let i=0;i<4;i++){const y=y0+.05+i*.08;FQ(-.5*ew,y,.5*ew,y+.012,[.3,.31,.34],0,.01)}for(const s of[1,-1])FF(s,.76,cb,.94,cb+.3*span,blk,0,.004)},none:()=>O(-.7,.02,.7,.18)})[q.gr]();
  for(const s of[1,-1])({
    fox:()=>{FF(s,.39,ny-.19,.97,ny-.035,blk,0,.005);FF(s,.41,ny-.175,.55,ny-.05,[.55,.53,.48],6,.01);FF(s,.56,ny-.175,.82,ny-.05,lt,1,.01);FF(s,.83,ny-.175,.96,ny-.05,am,1,.01)},
    fixed:()=>{if(s>0)FQ(-.97*ew,ny-.135,.97*ew,ny-.015,blk,0,.004);FF(s,.4,ny-.12,.8,ny-.03,[.2,.21,.23],6,.007);for(const x of[.48,.6,.72])disc(s*ew*x,ny-.075,.04,lt,1,.012);FF(s,.83,ny-.12,.965,ny-.03,am,1,.01);for(let i=0;i<2;i++)FQ(-.34*ew,ny-.1+i*.035,.34*ew,ny-.09+i*.035,[.16,.16,.18],0,.008)},
    boxy:()=>{FF(s,.6,ny-.24,.97,ny-.07,[.2,.2,.21],6,.005);FF(s,.64,ny-.22,.93,ny-.09,lt,1,.01);if(s>0)FQ(-.56*ew,ny-.22,.56*ew,ny-.15,blk,0,.004)},
    stackchrome:()=>{const c=[.62,.62,.65];if(s>0){FQ(-.68*ew,ny-.3,.68*ew,ny-.02,blk,0,.004);for(let i=0;i<5;i++)FQ(-.67*ew,ny-.27+i*.05,.67*ew,ny-.258+i*.05,[.4,.4,.43],6,.01)}FF(s,.7,ny-.36,.99,ny+.03,c,6,.006);FF(s,.73,ny-.33,.96,ny+.0,blk,0,.012);for(const y of[ny-.08,ny-.25]){disc(s*ew*.845,y,.078,c,6,.016);disc(s*ew*.845,y,.062,lt,1,.02)}},
    flat:()=>{FF(s,.5,ny-.15,.94,ny-.075,[1.5,.62,.08],1,.006);if(s>0)FQ(-ew,ny-.045,ew,ny-.02,blk,0,.004)},
    pop:()=>{popup(s);FF(s,.5,ny-.1,.86,ny-.055,am,1,.006)},
    roundbig:()=>{const y=ny-.09;disc(s*ew*.66,y,.125,[.5,.5,.52],6,.004);disc(s*ew*.66,y,.095,lt,1,.01)},
    boxgrille:()=>{if(s>0)FQ(-.92*ew,ny-.17,.92*ew,ny-.01,blk,0,.004);FF(s,.5,ny-.155,.9,ny-.025,lt,1,.01);FF(s,.68,ny-.155,.7,ny-.025,blk,0,.014)},
    teardrop:()=>{FF(s,.42,ny-.1,.96,ny-.0,blk,0,.004,.05);FF(s,.5,ny-.085,.92,ny-.02,lt,1,.01,.045)},
    oval:()=>{for(const o of[0,.06,-.06])disc(s*ew*(.64+o),ny-.07,.092,[.1,.1,.11],0,.004);for(const o of[0,.05,-.05])disc(s*ew*(.64+o),ny-.07,.075,lt,1,.01);},
    stack:()=>{for(const y of[ny-.06,ny-.2])  {disc(s*ew*.74,y,.074,[.08,.08,.09],0,.004);disc(s*ew*.74,y,.054,lt,1,.01)}},
    slim:()=>{FF(s,.36,ny-.075,.97,ny-.015,blk,0,.004);FF(s,.42,ny-.06,.9,ny-.03,lt,1,.01)},
    angry:()=>{FF(s,.42,ny-.15,.97,ny-.07,blk,0,.004,.05);FF(s,.5,ny-.135,.8,ny-.075,lt,1,.01,.028);FF(s,.84,ny-.13,.95,ny-.07,am,1,.01,.045)},
    quadgrille:()=>{if(s>0)FQ(-.94*ew,ny-.18,.94*ew,ny-.0,blk,0,.004);for(const x of[.44,.76])  {disc(s*ew*x,ny-.09,.078,[.4,.4,.42],6,.008);disc(s*ew*x,ny-.09,.058,lt,1,.012)}if(s>0)for(let i=-3;i<=3;i++)FQ((i*.07-.012)*ew,ny-.16,(i*.07+.012)*ew,ny-.02,[.45,.45,.48],0,.01)},
    quadslim:()=>{FF(s,.36,ny-.13,.95,ny-.01,[.05,.05,.055],6,.004);for(const x of[.46,.62,.78])disc(s*ew*x,ny-.07,.042,lt,1,.01)},
    flush:()=>{FF(s,.4,ny-.12,.98,ny+.0,[.12,.13,.15],6,.004,.04);disc(s*ew*.6,ny-.045,.045,lt,1,.012);disc(s*ew*.8,ny-.02,.034,lt,1,.012);FF(s,.44,ny-.115,.9,ny-.1,am,1,.01,.03)},
    limo:()=>{if(s>0){FQ(-.27*ew,cb+.3*span,.27*ew,ny+.02,[.6,.6,.63],6,.004);for(let i=0;i<9;i++)FQ((-.24+i*.055)*ew,cb+.34*span,(-.215+i*.055)*ew,ny,blk,0,.01)}FF(s,.36,ny-.13,.96,ny-.01,[.1,.1,.11],6,.004);FF(s,.4,ny-.11,.62,ny-.03,lt,1,.01);FF(s,.68,ny-.11,.9,ny-.03,lt,1,.01)},
    halo:()=>{FF(s,.4,ny-.14,.97,ny-.01,[.06,.06,.07],6,.004,.02);for(const x of[.52,.8]){disc(s*ew*x,ny-.065,.058,[2,1.9,1.6],1,.01);disc(s*ew*x,ny-.065,.044,[.1,.1,.12],0,.013);disc(s*ew*x,ny-.065,.026,lt,1,.016)}},
    sunk:()=>{const y=ny-.1;disc(s*ew*.76,y,.11,blk,0,.004);disc(s*ew*.76,y,.075,lt,1,.01);disc(s*ew*.76,cb+.1,.04,am,1,.01)},
    cover:()=>{FF(s,.44,ny-.16,.95,ny-.02,[.1,.11,.13],6,.004,.03);disc(s*ew*.58,ny-.08,.05,lt,1,.012);disc(s*ew*.8,ny-.065,.042,lt,1,.012);disc(s*ew*.9,ny-.12,.022,am,1,.014)},
    slash:()=>{FF(s,.34,ny-.13,.98,ny-.07,blk,0,.004,.085);FF(s,.42,ny-.115,.9,ny-.085,lt,1,.01,.07);FF(s,.7,ny-.2,.74,ny-.1,lt,1,.01)}})[q.f]();
  if(q.pan==='black')BQ(-tw2*.95,ty-.11,tw2*.95,ty+.09,[.012,.012,.014],6);
  const wt2=[.8,.78,.74],amb=[1,.42,.05];
  for(const s of[1,-1])({
    corner:()=>{const h=q.bed?.1:.17;BB(s,.8,ty-.16,.97,ty-.16+h*1.5,tr,8,.01);BB(s,.8,ty-.16-.07,.97,ty-.165,amb,8,.01)},low:()=>{BB(s,.6,ty-.02,.84,ty+.08,tr,8,.012);BB(s,.84,ty-.02,.95,ty+.08,amb,8,.012)},
    cornerwide:()=>{BB(s,.56,ty-.12,.95,ty-.02,tr,8,.008);BB(s,.56,ty-.015,.76,ty+.07,wt2,8,.008);BB(s,.765,ty-.015,.95,ty+.07,amb,8,.008);BB(s,.755,ty-.12,.765,ty+.07,blk,0,.012)},
    blockwhite:()=>{BB(s,.46,ty-.0,.95,ty+.075,tr,8,.008);BB(s,.46,ty-.085,.7,ty-.008,wt2,8,.008);BB(s,.71,ty-.085,.95,ty-.008,amb,8,.008)},
    fullbarw:()=>{BB(s,0,ty-.06,.42,ty+.06,[.45,.03,.03],8,.006);BB(s,.42,ty-.07,.76,ty+.07,tr,8,.008);BB(s,.765,ty-.07,.95,ty+.07,id2==='kestrel'?amb:wt2,8,.008);BB(s,.0,ty-.004,.95,ty+.004,blk,0,.012)},
    tower:()=>{const c=[.62,.62,.65];BB(s,.8,ty-.2,.985,ty+.1,c,6,.006);BB(s,.83,ty-.17,.955,ty+.07,tr,8,.012);BB(s,.8,ty-.055,.985,ty-.045,blk,0,.016);if(s>0)BQ(-.78*tw2,ty-.19,.78*tw2,ty-.16,c,6,.006)},
    pairs:()=>{BB(s,.52,ty-.085,.7,ty+.06,tr,8,.008);BB(s,.725,ty-.085,.93,ty+.06,tr,8,.008);BB(s,.52,ty-.015,.93,ty-.006,blk,0,.012)},roundfour:()=>{for(const x of[.6,.81]){bd(s*tw2*x,ty-.012,.083,[.35,.05,.05],0,.006);bd(s*tw2*x,ty-.012,.07,tr,8,.01);bd(s*tw2*x,ty-.012,.022,[1,.5,.4],8,.014)}},
    wideblock:()=>{BB(s,.06,ty-.07,.92,ty+.06,tr,8,.008);BB(s,.7,ty-.07,.715,ty+.06,blk,0,.012)},roundone:()=>{bd(s*tw2*.7,ty-.02,.12,[.3,.3,.32],6,.004);bd(s*tw2*.7,ty-.02,.1,tr,8,.01);bd(s*tw2*.7,ty-.02,.045,[1,.5,.1],8,.014)},
    blockamber:()=>{BB(s,.42,ty-.1,.74,ty+.07,tr,8,.008);BB(s,.74,ty-.1,.93,ty+.07,[1,.42,.05],8,.008);BB(s,.58,ty-.03,.74,ty-.015,blk,0,.012)},pillar:()=>{BB(s,.78,ty-.17,.97,ty+.07,tr,8,.01);BB(s,.78,ty-.2,.97,ty-.175,amb,8,.01)},
    roundtwo:()=>{for(const[x,r]of[[.74,.085],[.45,.062]]){bd(s*tw2*x,ty-.02,r+.014,blk,0,.004);bd(s*tw2*x,ty-.02,r,x>.5?tr:[1,.4,.06],8,.01)}},hook:()=>{BB(s,.36,ty+.01,.94,ty+.06,tr,8,.008);BB(s,.8,ty-.12,.94,ty+.01,tr,8,.008);BB(s,.62,ty-.05,.78,ty-.0,[1,.5,.1],8,.008)},
    block:()=>{BB(s,.52,ty-.09,.95,ty+.07,tr,8,.008);bd(s*tw2*.74,ty-.01,.05,[.9,.5,.4],8,.012)},ell:()=>{BB(s,.5,ty-.09,.95,ty-.01,tr,8,.008);BB(s,.7,ty-.01,.95,ty+.08,tr,8,.008);BB(s,.5,ty-.0,.69,ty+.03,[.8,.8,.75],8,.008)},thin:()=>BB(s,0,ty+.005,.95,ty+.045,tr,8,.008),
    triblock:()=>{for(const x of[.4,.59,.78])BB(s,x,ty-.09,x+.15,ty+.06,tr,8,.008)},pill:()=>{BB(s,.42,ty-.065,.8,ty+.04,tr,8,.008);bd(s*tw2*.42,ty-.012,.052,tr,8,.008);bd(s*tw2*.8,ty-.012,.052,tr,8,.008);bd(s*tw2*.5,ty-.012,.03,[.9,.9,.8],8,.012)},fullbar:()=>{BB(s,0,ty-.055,.93,ty+.045,tr,8,.008);BB(s,.6,ty-.012,.93,ty-.0,blk,0,.012)},
    blade:()=>{BB(s,.2,ty-.0,.95,ty+.03,tr,8,.008);BB(s,.88,ty-.16,.95,ty+.0,tr,8,.008)},ladder:()=>{for(let i=0;i<4;i++)BB(s,.44,ty-.1+i*.045,.94,ty-.072+i*.045,tr,8,.008)},dots:()=>{for(const y of[-.055,.035])for(const x of[.46,.63,.8])bd(s*tw2*x,ty+y,.039,tr,8,.008)},
    ringbar:()=>{BB(s,.0,ty+.05,.94,ty+.07,tr,8,.008);bd(s*tw2*.74,ty-.04,.082,tr,8,.008);bd(s*tw2*.74,ty-.04,.055,blk,0,.012);bd(s*tw2*.74,ty-.04,.025,tr,8,.014)},tribar:()=>{for(let i=0;i<3;i++){const x=.42+i*.17;const y0=ty-.1,y1=ty+.06,a=x*tw2,w=.11*tw2,k=.07;const P=(X,y)=>[s*X,y,back(y)-.01];s>0?BP(P(a+w,y0),P(a,y0),P(a+k,y1),P(a+w+k,y1),tr,8):BP(P(a,y0),P(a+w,y0),P(a+w+k,y1),P(a+k,y1),tr,8)}}})[q.tail]();
  for(const[d,y0,y1,c,mt]of wrapL){const z0=d>0?F-.02:-F+.02,z1=d>0?F-Df-.06:-F+Dr+.06,a=SP(z0,y1),b=SP(z1,y0);paintRect(a[0],a[1],b[0]-a[0],b[1]-a[1],c,mt)}
  // plate, badge, valance
  {const ylo=yb+.12,a=RPt(.2,ylo+.18),b=RPt(-.2,ylo+.05);if(!q.chromebar){rr2(a[0]-5,a[1]-4,b[0]-a[0]+10,b[1]-a[1]+8,3,'#0a0a0c')}rr2(a[0],a[1],b[0]-a[0],b[1]-a[1],2.5,'#e8e6da');g.fillStyle='#17306e';g.font='700 19px "Arial Narrow",Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('MX·'+(100+[...id2].reduce((n,c)=>n+c.charCodeAt(0)*7,0)%900),(a[0]+b[0])/2,(a[1]+b[1])/2+2,86);
    if(car.name){const p=RPt(-W*.56,yb+.33);g.save();g.font='italic 700 9.5px Arial,sans-serif';g.textAlign='center';g.fillStyle='#c9ced8';g.strokeStyle='rgba(0,0,0,.6)';g.lineWidth=2;g.strokeText(car.name.toUpperCase(),p[0],p[1]);g.fillText(car.name.toUpperCase(),p[0],p[1]);g.restore()}
    const v0=RPt(tw2*.72,yb+.105),v1=RPt(-tw2*.72,yb+.01);rr2(v0[0],v0[1],v1[0]-v0[0],v1[1]-v0[1],4,'#0b0b0d');for(const s of[1,-1]){const r1=RPt(s*tw2*.82,yb+.2);rr2(r1[0]-16,r1[1],32,6,2,'#8f1512','matte')}}
  // ---------- parts in three dimensions ----------
  m.quad([-W*.86,yb+.03,F-.2],[W*.86,yb+.03,F-.2],[W*.86,yb+.03,-F+.16],[-W*.86,yb+.03,-F+.16],blk,0);
  for(const a of[af,ar])for(const s of[1,-1]){const wi=side(a)-.29;m.disc(s*wi,cy,a,Ra*1.02,blk,0,'x',s,20);for(let i=0;i<14;i++){const t=i/14*3.1416,u=(i+1)/14*3.1416,p=(g0,x)=>[s*x,cy+Math.sin(g0)*Ra,a+Math.cos(g0)*Ra],xo=g0=>wy(a+Math.cos(g0)*Ra,cy+Math.sin(g0)*Ra)-.004;m.quad(p(t,wi),p(u,wi),p(u,xo(u)),p(t,xo(t)),blk,0)}for(const e of[1,-1]){const z=a+e*Ra;m.quad([s*wi,yb,z],[s*wi,cy+.02,z],[s*(wy(z,cy)-.004),cy+.02,z],[s*(wy(z,yb)-.004),yb,z],blk,0)}}
  const ball=(cx,cY,cz,rx,ry,rz,c,mt,e=.6)=>{const P=(i,j)=>{const a=(i/8-.5)*3.1416,b=j/12*6.2832,f=(v,k)=>Math.sign(v)*Math.pow(Math.abs(v),k);return[cx+rx*f(Math.cos(a),e)*f(Math.cos(b),e),cY+ry*f(Math.sin(a),e),cz+rz*f(Math.cos(a),e)*f(Math.sin(b),e)]};for(let i=0;i<8;i++)for(let j=0;j<12;j++)m.quad(P(i,j),P(i,j+1),P(i+1,j+1),P(i+1,j),c,mt)};
  for(const s of[1,-1]){const mz=wf-.34,mw=cw(mz);ball(s*(mw+.17),T0(mz)+.1,mz,.095,.062,.055,q.police||q.darkroof?blk:PAINT,q.police||q.darkroof?6:5,.7);m.box(Math.min(s*mw*.95,s*(mw+.12)),T0(mz)+.02,mz-.02,Math.max(s*mw*.95,s*(mw+.12)),T0(mz)+.06,mz+.03,blk,0)}
  const scp=vis.hood===2?1:vis.hood?0:q.scoop;if(scp){const z=mix(wf,F,.24);for(const x of scp===2?[-.38,.38]:[0]){const w=scp===2?.12:.3,y=T0(z)+.0,n=6;for(let i=0;i<n;i++){const u0=i/n*2-1,u1=(i+1)/n*2-1,hh=u=>.085*Math.pow(1-Math.pow(Math.abs(u),4),.6),P=(u,e)=>[x+u*w*(1-.12*e),mix(y+hh(u),T0(z-.42)-.006,e*e),z+.2-e*.62],R=k=>k/5;for(let k=0;k<5;k++)m.quad(P(u0,R(k)),P(u1,R(k)),P(u1,R(k+1)),P(u0,R(k+1)),PAINT,5);m.quad([x+u0*w,y-.03,z+.198],[x+u1*w,y-.03,z+.198],[P(u1,0)[0],P(u1,0)[1]-.008,z+.198],[P(u0,0)[0],P(u0,0)[1]-.008,z+.198],blk,0)}}}
  if(q.lightbar){m.box(-.62,H-.01,-.14,.62,H+.03,.12,blk,0);m.box(-.62,H+.03,-.12,-.16,H+.14,.1,[1.6,.06,.05],1);m.box(-.16,H+.03,-.12,.16,H+.14,.1,[.6,.6,.64],1);m.box(.16,H+.03,-.12,.62,H+.14,.1,[.06,.22,1.9],1)}
  if(q.police)for(const s of[1,-1])m.box(s*.32-.035,.26,F-.03,s*.32+.035,ny+.02,F+.09,blk,0);
  if(q.bed){const y0=.66,y1=.98,zb=-F+.03,zf=.12,x=W*.97,w1=(a,b,c2,d2)=>m.box(a,y0,b,c2,y1,d2,PAINT,5);w1(-x,zb,-x+.045,zf);w1(x-.045,zb,x,zf);w1(-x,zb,x,zb+.045);w1(-x,zf-.045,x,zf)}
  if(q.chromebar)for(const[z,y,d]of[[F,.42,1],[-F,.5,-1]]){const n=16,P=(i,k)=>{const u=i/n*2-1,a=k/6*6.2832,x=u*W*.99,z0=z-d*(.02+.2*Math.pow(Math.abs(u),6));return[x,y+Math.sin(a)*.075,z0+d*(.03+Math.cos(a)*.055)]};for(let i=0;i<n;i++)for(let k=0;k<6;k++)m.quad(P(i,k),P(i+1,k),P(i+1,k+1),P(i,k+1),chr,6)}
  if(q.hump)for(const s of[1,-1])ball(s*W*.42,T0(-.7),-.98,.17,.13,.36,PAINT,5,.8);if(q.rails)for(const s of[1,-1])m.box(s*W*rw*.86-.02,H-.01,rt+.1,s*W*rw*.86+.02,H+.03,wt-.1,blk,0);
  const pipe=(x,r)=>{const y=yb+.075,z=-F-.05;for(let i=0;i<14;i++){const a=i/14*6.2832,b=(i+1)/14*6.2832,p=(t,R,Z)=>[x+Math.cos(t)*R,y+Math.sin(t)*R,Z];m.quad(p(a,r,z),p(b,r,z),p(b,r,z+.2),p(a,r,z+.2),chr,6);m.quad(p(a,r,z),p(b,r,z),p(b,r*.8,z-.004),p(a,r*.8,z-.004),chr,6)}m.disc(x,y,z+.03,r*.82,[.004,.004,.005],0,'z',-1,14)};({twin:()=>{pipe(-W*.5,.05);pipe(-W*.5+.115,.05)},one:()=>pipe(-W*.54,.066),two:()=>{pipe(W*.56,.05);pipe(-W*.56,.05)},four:()=>{for(const x of[.5,.68])for(const s of[1,-1])pipe(s*W*x,.046)},center:()=>{pipe(-.09,.052);pipe(.09,.052)},cannon:()=>pipe(-W*.5,.09)})[q.ex]();
  if(kit==='circuit'){for(const s of[1,-1])for(const y of[.34,.46]){const z=F-Df-.02,x=wy(z,y);m.quad([s*(x-.02),y,z-.2],[s*(x+.13),y+.03,z-.2],[s*(x+.09),y-.01,z+.06],[s*(x-.04),y-.03,z+.08],blk,0);m.quad([s*(x-.04),y-.03,z+.08],[s*(x+.09),y-.01,z+.06],[s*(x+.13),y+.03,z-.2],[s*(x-.02),y,z-.2],blk,0)}for(const x of[-.5,-.25,0,.25,.5])m.box(x-.007,yb-.04,-F-.07,x+.007,yb+.09,-F+.25,blk,0)}
  // wings: a real section, swept ends, or a GT wing on stands
  const wh=[q.wing||0,0,0,.16,.42][wv];if(q.hatch&&wv!==1&&car.name){const n=14,P=(i,k)=>{const u=i/n*2-1,x=u*W*rw*.97,e=.03*u*u;return[[x,H-.03-e,rt+.05],[x,H-.012-e,rt-.05],[x,H-.03-e,rt-.2],[x,H-.06-e,rt-.19],[x,H-.075-e,rt-.02]][k]};for(let i=0;i<n;i++)for(let k=0;k<4;k++)m.quad(P(i,k),P(i+1,k),P(i+1,k+1),P(i,k+1),PAINT,5)}
  if(wh){const gt=wh>.39,yD=T0(-F+.2)-.02,w=W*(gt?1:.93),n=22,z=-F+(gt?.02:.05),ch=gt?.24:.17,c=gt?[.02,.02,.024]:PAINT,mt=gt?6:5,sec=[[.5,0],[.32,.016],[0,.022],[-.35,.012],[-.5,.02],[-.35,-.004],[0,-.012],[.32,-.012],[.5,0]],P=(i,k)=>{const u=i/n*2-1,au=Math.abs(u),x=u*w,drop=gt?0:Math.pow(1-Math.pow(au,q.hoop?7:9),.6),y=gt?yD+wh:yD+wh*drop;return[x,y+sec[k][1]*(gt?1.2:1.5),z+sec[k][0]*ch+(gt?0:.05*au*au)]};
    for(let i=0;i<n;i++)for(let k=0;k<8;k++)m.quad(P(i,k),P(i+1,k),P(i+1,k+1),P(i,k+1),c,mt);
    if(gt)for(const s of[1,-1]){m.box(s*w*.45-.01,yD-.03,z-.05,s*w*.45+.01,yD+wh,z+.06,blk,6);m.box(s*w-.008,yD+wh-.09,z-.17,s*w+.008,yD+wh+.08,z+.17,c,mt)}else if(!q.hoop)for(const s of[1,-1])m.box(s*.3-.012,yD-.02,z-.03,s*.3+.012,yD+wh,z+.05,PAINT,5)}
  m.smooth(q.crisp?.8:.62);
  // pack colour and surface type into one image
  const A=g.getImageData(0,0,S*K,S*K),B=h.getImageData(0,0,S*K,S*K).data,D=A.data;for(let i=3;i<D.length;i+=4)D[i]=B[i-1];
  const tire=TIRES[vis.tire||0];return{mesh:m,tex:A,wx:side(ar)-.115,wf:side(af)-.115,wz:[ar,af],L,W:W0,r:r0,H,ink:0};
}

// ---------- mini drift karts ----------
// Open half-scale karts for the home-base tracks: tube frame, seat, roll hoop, no roof.
// Only the body kit panels take the car's look: its paint, its lamp style and its tail.
function buildKart(car, vis = {}){
  const q = BODY[car.id] || BODY.sable, m = new Mesh(), PAINT = [1,1,1], blk = [.02,.02,.024], steel = [.5,.5,.55], seat = [.05,.05,.06];
  const L = 2.1, W = 1.36, r = .14, wf = .6, wx = .6, wz = [-.72,.7], lampY = .36;
  const prism = (pts, y0, y1, col, mat) => { // extrude a plan outline (x,z pairs) from y0 to y1
    for (let i = 0; i < pts.length; i++){ const [ax,az] = pts[i], [bx,bz] = pts[(i+1)%pts.length]; m.quad([ax,y0,az],[bx,y0,bz],[bx,y1,bz],[ax,y1,az],col,mat); }
    const c = pts.reduce((s,p) => [s[0]+p[0]/pts.length, s[1]+p[1]/pts.length],[0,0]);
    for (let i = 0; i < pts.length; i++){ const [ax,az] = pts[i], [bx,bz] = pts[(i+1)%pts.length]; m.v([c[0],y1,c[1]],[0,1,0],col,mat); m.v([bx,y1,bz],[0,1,0],col,mat); m.v([ax,y1,az],[0,1,0],col,mat); } };
  // frame and floor tray
  m.box(-.5,.07,-.95,.5,.11,.98,blk,0);
  for (const s of [-1,1]){ m.box(s*.5-.025,.09,-.95,s*.5+.025,.14,.98,steel,0); m.box(s*.62-.02,.12,wz[0]-.03,s*.42,.16,wz[0]+.03,steel,0); m.box(s*.62-.02,.12,wz[1]-.03,s*.42,.16,wz[1]+.03,steel,0); }
  // kit panels: nose in the car's shape, side pods and a tail panel
  const pop = q.f === 'pop', nose = [[-.6,.45],[.6,.45],[.64,.78],[.52,1.04],[-.52,1.04],[-.64,.78]];
  prism(nose,.1,lampY-.02,PAINT,5);
  m.quad([-.52,lampY-.02,1.04],[.52,lampY-.02,1.04],[.6,lampY+.06,.5],[-.6,lampY+.06,.5],PAINT,5); // sloped hood
  for (const s of [-1,1]){
    if (pop){ m.box(s*.42-.115,lampY+.005,.66,s*.42+.115,lampY+.03,.9,blk,0); m.box(s*.42-.105,lampY+.01,.67,s*.42+.105,lampY+.034,.89,PAINT,5); m.box(s*.42-.12,lampY-.08,1.03,s*.42+.12,lampY-.05,1.05,[2.2,1.1,.2],1); } // closed pop-up lids
    else m.box(s*.4-.13,lampY-.08,1.03,s*.4+.13,lampY-.03,1.05,[2.4,2.3,2],1);
    m.box(s*.55-.05,.16,1.03,s*.55+.05,.2,1.05,[2.2,1.1,.2],1); // amber indicator
    { const pod = [[s*.5,-.55],[s*.68,-.5],[s*.68,.38],[s*.5,.44]]; prism(s > 0 ? pod : pod.reverse(),.11,.34,PAINT,5); } // side pod
  }
  m.box(-.6,.1,-1.05,.6,.46,-.78,PAINT,5);
  m.box(-.5,.3,-1.056,.5,.38,-1.05,[1.7,.06,.05],8); // full-width tail light like the car's panel
  m.box(-.6,.1,1.0,.6,.16,1.06,blk,0); // front lip
  // seat, roll hoop, steering and wing
  m.box(-.24,.11,-.45,.24,.2,.05,seat,0); m.box(-.24,.2,-.5,.24,.78,-.38,seat,0);
  for (const s of [-1,1]) m.box(s*.27-.025,.11,-.56,s*.27+.025,1.02,-.51,steel,0);
  m.box(-.3,.98,-.56,.3,1.03,-.51,steel,0);
  m.box(-.02,.3,.28,.02,.55,.32,steel,0); m.disc(0,.58,.27,.13,blk,0,'z',1,12);
  for (const s of [-1,1]) m.box(s*.4-.02,.46,-.98,s*.4+.02,.78,-.92,blk,0);
  m.box(-.66,.78,-1.06,.66,.81,-.86,PAINT,5);
  // 369 race plate on each pod
  for (const s of [-1,1]) m.quad([s*.685,.17,-.1],[s*.685,.17,.18],[s*.685,.31,.18],[s*.685,.31,-.1],[.95,.95,.92],0);
  const tex = typeof document !== 'undefined' ? (() => { const c = document.createElement('canvas'); c.width = c.height = 4; return c; })() : null;
  return {mesh:m.smooth(.9), tex, wx, wf, wz, L, W, r, H:1.03, ink:0, kart:true};
}
// FR Legends-style kart feel from a car's spec: light, short-geared, loose at the rear, quick to steer.
function kartSpec(s){
  const P = 16*735.5, m = 190, cda = .55, top = Math.cbrt(2*P/(1.2*cda))*.97;
  return {...s, hp:16, P, m, cda, vmax:top, top, mu:s.mu*.9, df:0, launch:.82, resp:s.resp*1.35, shift:.22, frontShare:0, layout:'FR', shot:0,
    gears:[.3,.46,.62,.78,.92,1.03].map(k => k*top), kart:true};
}
