// Body shapes. Every car has its own profile, plan, roofline, face and tail.
// g: length width height front-axle rear-axle wheel-radius | t: top line, tail to nose, as [z fraction, height] | c: windshield base, roof front, roof rear, rear glass base, rear pillar
// b: corner radius, tumblehome, waist, nose width, nose curve, tail width, tail curve, front lean, rear lean, roof width | fl: front/rear haunch
const BODY = {
kestrel:{g:[4.35,1.7,1.26,1.28,-1.2,.31],t:[[-1,.86],[-.86,.9],[-.42,.93],[.3,.86],[.72,.73],[1,.56]],c:[.72,.2,-.72,-1.86,-1.05],b:[.09,.13,.02,.84,.3,.88,.2,.1,-.05,.62],fl:[.02,.04],f:'pop',gr:'slot',tail:'wideblock',pan:'black',ex:'one',rim:[0,.02]},
button:{g:[3.32,1.48,1.2,1.12,-1.02,.28],t:[[-1,.82],[-.8,.95],[-.35,.93],[.42,.84],[.8,.74],[1,.6]],c:[.86,.32,-.34,-.62,-.44],b:[.2,.1,.0,.7,.55,.72,.5,.0,.0,.66],fl:[.05,.07],f:'roundbig',gr:'smile',tail:'roundone',pan:'body',ex:'center',rim:[5,.0]},
tanuki:{g:[4.1,1.62,1.36,1.22,-1.18,.3],t:[[-1,.9],[-.9,.93],[-.5,.94],[.34,.9],[.8,.85],[1,.8]],c:[.68,.34,-.72,-1.06,-.86],b:[.045,.08,.0,.96,.12,.96,.1,-.07,.03,.74],fl:[.01,.02],f:'boxgrille',gr:'chin',tail:'blockamber',pan:'black',ex:'one',duck:.06,rim:[2,.05]},
pepper:{g:[3.85,1.69,1.42,1.26,-1.2,.3],t:[[-1,.84],[-.93,.93],[-.5,.95],[.42,.9],[.8,.8],[1,.66]],c:[1.02,.3,-1.34,-1.72,-1.3],b:[.14,.1,.0,.86,.35,.92,.16,.02,-.02,.72],fl:[.03,.04],f:'teardrop',gr:'smile',tail:'pillar',pan:'body',ex:'one',hatch:1,rim:[1,0]},
sparrow:{g:[3.9,1.67,1.2,1.24,-1.06,.29],t:[[-1,.74],[-.82,.84],[-.4,.86],[.26,.84],[.7,.76],[1,.54]],c:[.5,.2,-.36,-.72,-.4],b:[.22,.06,.03,.66,.6,.68,.55,.05,.02,.62],fl:[.05,.07],f:'oval',gr:'smile',tail:'roundtwo',pan:'body',ex:'one',soft:1,rim:[4,0]},
marlow:{g:[4.2,1.76,1.2,1.36,-1.16,.31],t:[[-1,.86],[-.82,.95],[-.36,.94],[.46,.78],[.8,.64],[1,.48]],c:[.98,.44,-.24,-.6,-.3],b:[.12,.13,.02,.78,.4,.88,.2,.16,.02,.6],fl:[.03,.06],f:'stack',gr:'nostrils',tail:'roundtwo',pan:'black',ex:'center',soft:1,intake:1,hump:1,rim:[0,.03]},
otter:{g:[4.72,1.74,1.47,1.42,-1.26,.32],t:[[-1,.86],[-.95,.96],[-.5,.97],[.36,.93],[.8,.87],[1,.76]],c:[.92,.42,-1.86,-2.2,-1.86],b:[.07,.1,.0,.94,.16,.95,.1,.04,.0,.76],fl:[.02,.03],f:'boxgrille',gr:'wide',tail:'pillar',pan:'body',ex:'one',hatch:1,doors:4,scoop:1,rails:1,rim:[1,.02]},
lantern:{g:[4.5,1.75,1.26,1.32,-1.24,.32],t:[[-1,.88],[-.9,.95],[-.46,.94],[.28,.86],[.7,.76],[1,.62]],c:[.62,.04,-.7,-1.42,-.92],b:[.13,.12,.03,.8,.38,.9,.2,.08,.03,.62],fl:[.04,.05],f:'slim',gr:'wide',tail:'hook',pan:'body',ex:'one',wing:.17,rim:[3,.03]},
dorado:{g:[4.4,1.77,1.44,1.3,-1.26,.32],t:[[-1,.96],[-.92,1.0],[-.55,1.01],[.36,.94],[.78,.88],[1,.78]],c:[.86,.36,-.72,-1.2,-.88],b:[.06,.11,.0,.94,.16,.95,.12,.0,.0,.72],fl:[.05,.05],f:'angry',gr:'mouth',tail:'block',pan:'body',ex:'one',doors:4,vent:1,wing:.34,rim:[4,.0]},
adler:{g:[4.32,1.68,1.37,1.34,-1.22,.31],t:[[-1,.93],[-.9,.97],[-.5,.97],[.32,.92],[.8,.88],[1,.83]],c:[.66,.3,-.72,-1.1,-.84],b:[.05,.07,.0,.97,.1,.97,.1,-.14,.05,.76],fl:[.05,.06],f:'cover',gr:'wide',tail:'pill',pan:'black',ex:'two',duck:.05,rim:[2,.06]},
magpie:{g:[4.35,1.72,1.3,1.34,-1.22,.31],t:[[-1,.8],[-.93,.98],[-.5,.95],[.34,.84],[.72,.74],[1,.6]],c:[.84,.16,-1.0,-1.9,-1.12],b:[.1,.12,.02,.82,.36,.92,.14,.04,-.06,.64],fl:[.02,.03],f:'quadslim',gr:'smile',tail:'thin',pan:'black',ex:'one',hatch:1,wing:.2,rim:[1,.0]},
granite:{g:[4.38,1.8,1.45,1.32,-1.24,.32],t:[[-1,.94],[-.92,1.02],[-.55,1.02],[.34,.95],[.76,.88],[1,.74]],c:[.86,.38,-.74,-1.24,-.92],b:[.13,.09,.0,.88,.3,.92,.18,.02,.0,.72],fl:[.07,.08],f:'roundbig',gr:'wide',tail:'triblock',pan:'body',ex:'one',doors:4,scoop:1,wing:.42,rim:[0,.0]},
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
tempest:{g:[4.5,2.0,1.1,1.42,-1.14,.34],t:[[-1,.88],[-.94,.96],[-.4,.94],[.5,.7],[.78,.55],[1,.38]],c:[1.44,.4,-.26,-1.5,-.4],b:[.035,.2,.0,.88,.24,.96,.1,.26,.1,.5],fl:[.06,.1],f:'slash',gr:'nostrils',tail:'tribar',pan:'black',ex:'cannon',intake:2,darkroof:1,vent:1,wing:.26,rim:[4,.0]}
};
const LIVERY = [['Clean','One color'],['Twin stripes','Two bars over the top'],['Two-tone','Lower body in the second color'],['Shop car','Second color hood, roof and tail'],['Offset stripe','One fat stripe, driver side']];

function pchip(pts){const n=pts.length,x=pts.map(p=>p[0]),y=pts.map(p=>p[1]),d=[],m=[];for(let i=0;i<n-1;i++)d.push((y[i+1]-y[i])/(x[i+1]-x[i]));m[0]=d[0];m[n-1]=d[n-2];for(let i=1;i<n-1;i++)m[i]=d[i-1]*d[i]<=0?0:2*d[i-1]*d[i]/(d[i-1]+d[i]);
  return v=>{v=clamp(v,x[0],x[n-1]);let i=0;while(i<n-2&&v>x[i+1])i++;const h=x[i+1]-x[i],t=(v-x[i])/h,t2=t*t,t3=t2*t;return(2*t3-3*t2+1)*y[i]+(t3-2*t2+t)*h*m[i]+(3*t2-2*t3)*y[i+1]+(t3-t2)*h*m[i+1]}}

function buildCar(car,vis={}){
  const q=BODY[car.id],m=new Mesh(),[L,w00,H0,af,ar,rr]=q.g,r0=rr*1.09,W0=w00*1.02,H=.06+(H0-.06)*.95,W=W0/2,F=L/2,[wf,wt,rt,rb,cp]=q.c,[rc,tum,waist,nw,nl,tw,tl,lnF,lnR,rw]=q.b;
  const kit=['wide','narrow','street','circuit'][vis.kit||0],wide=kit==='wide',yb=kit==='narrow'?.16:.115,Ra=r0+.045,cy=r0+.005,PAINT=[1,1,1],blk=[.014,.014,.017],dark=[.03,.03,.034],acc=vis.acc?hex(vis.acc):[.62,.62,.6],liv=vis.liv||0;
  const T0=pchip(q.t.map(([z,y])=>[z*F,.16+(y-.16)*.925])),fr=(z,n,a)=>Math.pow(clamp((Math.abs(z)-(F-n))/n,0,1),a);
  const extra=wide?.085:kit==='circuit'?.065:kit==='street'?.02:0,bump=(z,a,k)=>Math.exp(-Math.pow((z-a)/(Ra*1.25),k));
  const plan=z=>{const n=z>0?.42+nl*.9:.36+tl*.9,e=fr(z,n,2.1),w=z>0?nw:tw;return W*(1-(1-w)*e)*(1-waist*Math.exp(-(z*z)/.5))};
  // the fender itself swells over each wheel and runs back into the door and bumper
  const haunch=z=>{const g=(a,f,b,amt)=>{const d=z-a;return amt*Math.exp(-Math.pow(Math.abs(d)/(d>0?f:b),2.6))};return Math.max(g(af,.62,.74,q.fl[0]+extra),g(ar,.8,.6,q.fl[1]+extra*1.15))},side=z=>plan(z)+haunch(z);
  const inArch=(z,a)=>Math.abs(z-a)<Ra?cy+Math.sqrt(Ra*Ra-(z-a)*(z-a)):0;
  const under=z=>Math.max(yb+.1*fr(z,.55,1.6),inArch(z,af),inArch(z,ar));
  const lean=(z,y)=>z>0?z-lnF*(y-.5)*2*fr(z,.5,1.5):z+lnR*(y-.5)*2*fr(z,.5,1.5);
  // body cross section, bottom to centre line
  const N=5,ring=z=>{const w=plan(z),hn=haunch(z),t=T0(z)+hn*.28,b=under(z),sh=Math.min(t-Math.min(rc,.1)-.02,cy+Ra+.075),rx=Math.min(rc*1.5,w*.4),ry=Math.min(rc,(t-b)*.45),cr=.5,p=[[w*.975+hn*.9,b],[w+hn,Math.max(b,yb+.1)],[w+hn*1.02,Math.max(b,mix(cr,sh,.45))],[w+hn*.86,Math.max(b,sh)]];
    for(let i=0;i<=N;i++){const a=i/N*1.5708;p.push([w+hn*.3-rx+Math.cos(a)*rx,Math.max(b,t-ry+Math.sin(a)*ry)])}p.push([Math.min(w*.5,w-rx),t+.012],[.26,t+.017],[.12,t+.018],[0,t+.018]);
    return p.map(([x,y])=>[x*(1-tum*Math.max(0,y-.5)),y,lean(z,y)])};
  const zs=new Set();for(let i=0;i<=34;i++)zs.add(+(-F+i/34*L).toFixed(3));for(const a of[af,ar])for(let i=0;i<=10;i++)zs.add(+(a+Math.cos(i/10*Math.PI)*Ra).toFixed(3));for(const z of[wf,rb,-F+.05,F-.05,F-.1])zs.add(+z.toFixed(3));
  const Z=[...zs].sort((a,b)=>a-b),rings=Z.map(ring),K=rings[0].length-1,mir=p=>[-p[0],p[1],p[2]];
  const skin=(z,k,y,side)=>{const top=k>=N+4,mid=k>=N+5,hood=z>wf-.05,deck=z<rb;
    if(hood&&top&&z<F-.16&&(vis.hood===3||(vis.hood===undefined&&q.darkhood)))return[dark,6];
    if(liv===1&&k===N+5)return[acc,10];if(liv===2&&k<3)return[acc,10];if(liv===3&&top&&(hood||deck))return[acc,10];if(liv===4&&side>0&&k>=N+4&&k<K-1)return[acc,10];return[PAINT,5]};
  for(let i=0;i<Z.length-1;i++){const a=rings[i],b=rings[i+1],zm=(Z[i]+Z[i+1])/2;for(let k=0;k<K;k++){const[c1,m1]=skin(zm,k,0,1),[c2,m2]=skin(zm,k,0,-1);m.quad(a[k],b[k],b[k+1],a[k+1],c1,m1);m.quad(mir(a[k+1]),mir(b[k+1]),mir(b[k]),mir(a[k]),c2,m2)}}
  for(const[rg,d]of[[rings[0],-1],[rings[rings.length-1],1]])for(let k=0;k<K;k++){const a=rg[k],b=rg[k+1],ca=[0,a[1],a[2]],cb=[0,b[1],b[2]];d>0?(m.quad(ca,a,b,cb,PAINT,5),m.quad(cb,mir(b),mir(a),ca,PAINT,5)):(m.quad(cb,b,a,ca,PAINT,5),m.quad(ca,mir(a),mir(b),cb,PAINT,5))}
  // floor and wheel wells
  m.quad([-W*.8,yb+.02,F-.15],[W*.8,yb+.02,F-.15],[W*.8,yb+.02,-F+.12],[-W*.8,yb+.02,-F+.12],blk,0);
  for(const a of[af,ar])for(const s of[1,-1]){const wi=side(a)-.27;m.disc(s*wi,cy,a,Ra*1.02,blk,0,'x',s,20);for(let i=0;i<12;i++){const t=i/12*3.1416,u=(i+1)/12*3.1416,p=(g,x)=>[s*x,cy+Math.sin(g)*Ra*.995,a+Math.cos(g)*Ra*.995];m.quad(p(t,wi),p(u,wi),p(u,side(a)*.985),p(t,side(a)*.985),blk,0)}}
  // slim rolled lip on the edge of each arch
  for(const a of[af,ar])for(const s of[1,-1])for(let i=0;i<18;i++){const p=(g,R,o)=>{const z=a+Math.cos(g)*R,y=Math.max(yb,cy+Math.sin(g)*R),x=(side(z)*.985+o)*(1-tum*Math.max(0,y-.5));return[s*x,y,z]},t=i/18*3.3-.08,u=(i+1)/18*3.3-.08;m.quad(p(t,Ra*.985,.012),p(u,Ra*.985,.012),p(u,Ra+.02,.016),p(t,Ra+.02,.016),PAINT,5)}
  // cabin
  const roof=pchip([[rb,T0(rb)-.0],[rt,H-(q.bubble?.05:.03)],[(wt+rt)/2,H],[wt,H-(q.bubble?.04:.02)],[wf,T0(wf)-.0]]),gz=new Set([wf,wt,rt,rb,cp]);for(let i=1;i<14;i++)gz.add(rb+(wf-rb)*i/14);const doorB=q.doors?(wt+rt)/2+.02:rt+.18;for(const z of[doorB-.035,doorB+.035,wt-.05,cp-.0])gz.add(z);if(q.doors)gz.add(rt+.06);
  const GZ=[...gz].sort((a,b)=>a-b).filter((z,i,A)=>i===0||z-A[i-1]>.012),hh=H-T0(0);
  const gr=z=>{const Y=Math.max(roof(z),T0(z)+.004),y0=T0(z)-.012,u=clamp((Y-y0)/hh,0,1),wb=plan(z)*(1-tum*(y0-.5))-rc*.75-.03,wT=mix(wb,W*rw,u),R=q.bubble?.7:.84;return[[wb,y0,z],[mix(wb,wT,R*.94),mix(y0,Y,R*.94),z],[mix(wb,wT,1)*.955,mix(y0,Y,.965),z],[wT*.6,Y,z],[wT*.25,Y+.004,z],[0,Y+.005,z]]};
  const glass=[.012,.015,.022],roofc=vis.liv===3?[acc,10]:q.soft?[blk,0]:q.darkroof||vis.hood===3?[dark,6]:[PAINT,5];
  for(let i=0;i<GZ.length-1;i++){const a=gr(GZ[i]),b=gr(GZ[i+1]),z=(GZ[i]+GZ[i+1])/2,pill=Math.abs(z-doorB)<.04||(z>wt-.05&&z<wt)||(z<cp&&!(q.hatch&&z>cp-.02)),inWind=z>wt,inBack=z<rt;
    for(let k=0;k<5;k++){let c,mt;if(k===0){const g=!pill||z>=wt;[c,mt]=g&&!(q.soft&&z<rt)?[glass,6]:q.soft?[blk,0]:Math.abs(z-doorB)<.04?[blk,0]:[PAINT,5]}else if(k===1)[c,mt]=q.soft&&z<wt?[blk,0]:[PAINT,5];else if(inWind||(inBack&&!q.soft))[c,mt]=[glass,6];else{[c,mt]=roofc;if(liv===1&&k===3)[c,mt]=[acc,10]}
      m.quad(a[k],b[k],b[k+1],a[k+1],c,mt);m.quad(mir(a[k+1]),mir(b[k+1]),mir(b[k]),mir(a[k]),c,mt)}}
  // surface helpers
  const topY=z=>T0(z)+.019,front=(x,y)=>lean(F,y)+.008,back=y=>lean(-F,y)-.008,ew=W*nw,tw2=W*tw;
  const FQ=(x0,y0,x1,y1,c,mt=0,o=0,sk=0)=>m.quad([x0,y0,front(0,y0)+o],[x1,y0+sk,front(0,y0)+o],[x1,y1+sk,front(0,y1)+o],[x0,y1,front(0,y1)+o],c,mt),BQ=(x0,y0,x1,y1,c,mt=0,o=0)=>m.quad([x1,y0,back(y0)-o],[x0,y0,back(y0)-o],[x0,y1,back(y1)-o],[x1,y1,back(y1)-o],c,mt);
  const FF=(s,x0,y0,x1,y1,c,mt,o,sk=0)=>s>0?FQ(x0*ew,y0,x1*ew,y1,c,mt,o,sk):m.quad([-x1*ew,y0+sk,front(0,y0)+o],[-x0*ew,y0,front(0,y0)+o],[-x0*ew,y1,front(0,y1)+o],[-x1*ew,y1+sk,front(0,y1)+o],c,mt),BB=(s,x0,y0,x1,y1,c,mt,o)=>BQ(Math.min(s*x0*tw2,s*x1*tw2),y0,Math.max(s*x0*tw2,s*x1*tw2),y1,c,mt,o);
  const lt=[2.7,2.7,2.5],am=[1.5,.75,.15],ny=q.t[q.t.length-1][1]-rc*.6,cb=yb+.12,span=ny-cb;
  // side seams, handles, mirrors
  const sideX=(z,y)=>(plan(z)+haunch(z)*(y>cy+Ra+.05?.55:1)+.006)*(1-tum*Math.max(0,y-.5)),seam=z=>{for(const s of[1,-1]){const y0=Math.max(under(z),yb+.06),y1=T0(z)-rc*.7,p=(y,d)=>[s*sideX(z,y),y,z+d];if(y1>y0){m.quad(p(y0,-.006),p(y0,.006),p(y1,.006),p(y1,-.006),blk,0);m.quad(p(y1,-.006),p(y1,.006),p(y0,.006),p(y0,-.006),blk,0)}}};
  seam(Math.min(wf-.1,af-Ra-.03));seam(doorB);if(q.doors)seam(Math.max(rt+.02,ar+Ra+.02));
  for(const s of[1,-1]){const hz=doorB+.14,hy=T0(hz)-rc-.06,x=sideX(hz,hy);m.box(Math.min(s*x,s*(x+.016)),hy,hz,Math.max(s*x,s*(x+.016)),hy+.028,hz+.13,q.chrome?[.6,.6,.62]:blk,0);const mz=wf-.36,mw=sideX(mz,.8);m.box(Math.min(s*mw*.9,s*(mw+.13)),T0(mz)+.03,mz,Math.max(s*mw*.9,s*(mw+.13)),T0(mz)+.15,mz+.13,PAINT,5);
    if(q.chrome)m.box(Math.min(s*sideX(0,.56),s*(sideX(0,.56)+.012)),.55,-1.0,Math.max(s*sideX(0,.56),s*(sideX(0,.56)+.012)),.575,1.0,[.55,.55,.58],0);
    if(q.intake){const z0=ar+Ra+.04,x=sideX(z0+.1,.62),y1=T0(z0)-rc-.04,o=q.intake===2?.05:.02;m.quad([s*(x+o),.36,z0],[s*x,.36,z0+.34],[s*x,y1,z0+.3],[s*(x+o),y1,z0],blk,0);m.quad([s*(x+o),y1,z0],[s*x,y1,z0+.3],[s*x,.36,z0+.34],[s*(x+o),.36,z0],blk,0)}}
  // front openings
  const O=(x0,y0,x1,y1)=>FQ(x0*ew,cb+y0*span,x1*ew,cb+y1*span,blk,0,.002);
  ({slot:()=>{O(-.5,.04,.5,.24);O(-.86,.04,-.6,.2);O(.6,.04,.86,.2)},smile:()=>{for(let i=-5;i<5;i++){const a=i/5,b=(i+1)/5,g=x=>.1+.14*x*x;m.quad([a*.62*ew,cb+g(a)*span,front(0,cb)+.004],[b*.62*ew,cb+g(b)*span,front(0,cb)+.004],[b*.62*ew,cb+.42*span,front(0,cb+.4*span)+.004],[a*.62*ew,cb+.42*span,front(0,cb+.4*span)+.004],blk,0)}},chin:()=>{O(-.8,0,.8,.16);for(const x of[-.6,-.2,.2,.6])FQ((x-.12)*ew,cb+.05*span,(x+.12)*ew,cb+.09*span,[.2,.2,.21],0,.006)},wide:()=>O(-.84,.02,.84,.4),
    mouth:()=>{O(-.46,0,.46,.56);O(-.88,.06,-.56,.32);O(.56,.06,.88,.32)},nostrils:()=>{O(-.84,.04,-.22,.44);O(.22,.04,.84,.44)},twinslot:()=>{O(-.9,.02,.9,.26);for(const s of[1,-1]){FF(s,.05,ny-.15,.3,ny-.03,blk,0,.004);for(let i=0;i<4;i++)FF(s,.07+i*.06,ny-.14,.08+i*.06,ny-.04,[.5,.5,.53],0,.008)}},splitwide:()=>{O(-.92,.02,-.08,.4);O(.08,.02,.92,.4)},
    grille:()=>{O(-.62,0,.62,.36);FQ(-.34*ew,ny-.17,.34*ew,ny-.05,blk,0,.004);for(let i=0;i<3;i++)FQ(-.32*ew,ny-.15+i*.035,.32*ew,ny-.142+i*.035,[.35,.36,.4],0,.008);for(const s of[1,-1])FF(s,.68,cb+.02,.9,cb+.12,am,1,.006)},oval:()=>{for(let i=0;i<14;i++){const a=i/14*6.283,b=(i+1)/14*6.283,p=t=>[Math.cos(t)*.42*ew,cb+.34*span+Math.sin(t)*.26*span];const A=p(a),B2=p(b),z=front(0,cb+.3*span)+.004;m.quad([0,cb+.34*span,z],[A[0],A[1],z],[B2[0],B2[1],z],[0,cb+.34*span,z],blk,0)}},bigmouth:()=>{const z=y=>front(0,y)+.004,y0=cb-.02,y1=cb+.78*span;m.quad([-.7*ew,y0,z(y0)],[.7*ew,y0,z(y0)],[.44*ew,y1,z(y1)],[-.44*ew,y1,z(y1)],blk,0);for(let i=0;i<4;i++){const y=y0+.05+i*.08;FQ(-.5*ew,y,.5*ew,y+.012,[.3,.31,.34],0,.01)}for(const s of[1,-1])FF(s,.76,cb,.94,cb+.3*span,blk,0,.004)},none:()=>O(-.7,.02,.7,.18)})[q.gr]();
  const disc=(x,y,r,c,mt,o)=>m.disc(x,y,front(0,y)+o,r,c,mt,'z',1,18);
  for(const s of[1,-1])({
    pop:()=>{const z1=F-.3,y0=T0(z1)-.02,a=s*ew*.46,b=s*ew*.82,x0=Math.min(a,b),x1=Math.max(a,b);m.box(x0,y0,z1-.24,x1,y0+.17,z1,PAINT,5);m.quad([x0+.02,y0+.03,z1+.006],[x1-.02,y0+.03,z1+.006],[x1-.02,y0+.15,z1+.006],[x0+.02,y0+.15,z1+.006],lt,1);FF(s,.5,ny-.06,.86,ny-.02,am,1,.006)},
    roundbig:()=>{const y=ny-.09;disc(s*ew*.66,y,.125,[.5,.5,.52],6,.004);disc(s*ew*.66,y,.095,lt,1,.01)},
    boxgrille:()=>{if(s>0)FQ(-.92*ew,ny-.17,.92*ew,ny-.01,blk,0,.004);FF(s,.5,ny-.155,.9,ny-.025,lt,1,.01);FF(s,.68,ny-.155,.7,ny-.025,blk,0,.014)},
    teardrop:()=>{FF(s,.42,ny-.1,.96,ny-.0,blk,0,.004,.05);FF(s,.5,ny-.085,.92,ny-.02,lt,1,.01,.045)},
    oval:()=>{for(const o of[0,.05,-.05])disc(s*ew*(.64+o),ny-.07,.075,lt,1,.01);for(const o of[0,.06,-.06])disc(s*ew*(.64+o),ny-.07,.092,[.1,.1,.11],0,.004)},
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
  // hood details
  const sc=vis.hood===2?1:vis.hood?0:q.scoop,vn=vis.hood===1||(!vis.hood&&q.vent);
  if(sc){const z=mix(wf,F,.22);for(const x of sc===2?[-.38,.38]:[0]){const w=sc===2?.11:.3,y=topY(z);m.quad([x-w,y+.1,z+.34],[x+w,y+.1,z+.34],[x+w*.9,y-.0,z-.12],[x-w*.9,y-.0,z-.12],PAINT,5);for(const s of[1,-1])m.quad([x+s*w,y-.04,z+.34],[x+s*w,y+.1,z+.34],[x+s*w*.9,y,z-.12],[x+s*w*.9,y-.02,z-.12],PAINT,5);m.quad([x-w*.92,y-.03,z+.345],[x+w*.92,y-.03,z+.345],[x+w*.92,y+.085,z+.345],[x-w*.92,y+.085,z+.345],blk,0)}}
  if(vn)for(const s of[1,-1])for(let i=0;i<3;i++){const z=mix(wf,F,.36)+i*.1,x=s*W*.42;m.quad([x-.15,topY(z)+.004,z],[x+.15,topY(z)+.004,z],[x+.15,topY(z-.06)+.004,z-.055],[x-.15,topY(z-.06)+.004,z-.055],blk,0)}
  if(q.hump)for(const s of[1,-1])m.box(s*W*.42-.16,T0(-.8)-.03,-1.35,s*W*.42+.16,T0(-.6)+.13,-.62,PAINT,5);
  if(q.grillback)for(let i=0;i<6;i++){const z=rb-.02-i*.05;m.quad([-.42,topY(z)+.006,z+.03],[.42,topY(z)+.006,z+.03],[.42,topY(z-.03)+.006,z],[-.42,topY(z-.03)+.006,z],blk,0)}
  if(q.rails)for(const s of[1,-1])m.box(s*W*rw*.86-.02,H+.02,rt+.1,s*W*rw*.86+.02,H+.05,wt-.1,blk,0);
  // tail
  const dy=q.t[0][1],ty=dy-rc-.09,tr=[1,.045,.03],bd=(x,y,r,c,mt,o)=>m.disc(x,y,back(y)-o,r,c,mt,'z',-1,18),ylo=yb+.12;
  if(q.pan==='black')BQ(-tw2*.95,ty-.11,tw2*.95,ty+.09,blk,0,.002);
  for(const s of[1,-1])({
    wideblock:()=>{BB(s,.06,ty-.07,.92,ty+.06,tr,8,.008);BB(s,.7,ty-.07,.715,ty+.06,blk,0,.012)},roundone:()=>{bd(s*tw2*.7,ty-.02,.12,[.3,.3,.32],6,.004);bd(s*tw2*.7,ty-.02,.1,tr,8,.01);bd(s*tw2*.7,ty-.02,.045,[1,.5,.1],8,.014)},
    blockamber:()=>{BB(s,.42,ty-.1,.74,ty+.07,tr,8,.008);BB(s,.74,ty-.1,.93,ty+.07,[1,.42,.05],8,.008);BB(s,.58,ty-.03,.74,ty-.015,blk,0,.012)},pillar:()=>{const y1=q.hatch?H-.3:ty+.2;BB(s,.8,ty-.14,.97,ty+.05,tr,8,.01);m.quad([s*tw2*(s>0?.97:.8),ty+.05,back(ty)-.014],[s*tw2*(s>0?.8:.97),ty+.05,back(ty)-.014],[s*tw2*(s>0?.74:.9),y1,-F+.06-.02],[s*tw2*(s>0?.9:.74),y1,-F+.06-.02],tr,8)},
    roundtwo:()=>{for(const[x,r]of[[.74,.085],[.45,.062]]){bd(s*tw2*x,ty-.02,r+.014,blk,0,.004);bd(s*tw2*x,ty-.02,r,x>.5?tr:[1,.4,.06],8,.01)}},hook:()=>{BB(s,.36,ty+.01,.94,ty+.06,tr,8,.008);BB(s,.8,ty-.12,.94,ty+.01,tr,8,.008);BB(s,.62,ty-.05,.78,ty-.0,[1,.5,.1],8,.008)},
    block:()=>{BB(s,.52,ty-.09,.95,ty+.07,tr,8,.008);bd(s*tw2*.74,ty-.01,.05,[.9,.5,.4],8,.012)},ell:()=>{BB(s,.5,ty-.09,.95,ty-.01,tr,8,.008);BB(s,.7,ty-.01,.95,ty+.08,tr,8,.008);BB(s,.5,ty-.0,.69,ty+.03,[.8,.8,.75],8,.008)},thin:()=>BB(s,0,ty+.005,.95,ty+.045,tr,8,.008),
    triblock:()=>{for(const x of[.4,.59,.78])BB(s,x,ty-.09,x+.15,ty+.06,tr,8,.008)},pill:()=>{BB(s,.42,ty-.065,.8,ty+.04,tr,8,.008);bd(s*tw2*.42,ty-.012,.052,tr,8,.008);bd(s*tw2*.8,ty-.012,.052,tr,8,.008);bd(s*tw2*.5,ty-.012,.03,[.9,.9,.8],8,.012)},fullbar:()=>{BB(s,0,ty-.055,.93,ty+.045,tr,8,.008);BB(s,.6,ty-.012,.93,ty-.0,blk,0,.012)},
    blade:()=>{BB(s,.2,ty-.0,.95,ty+.03,tr,8,.008);BB(s,.88,ty-.16,.95,ty+.0,tr,8,.008)},ladder:()=>{for(let i=0;i<4;i++)BB(s,.44,ty-.1+i*.045,.94,ty-.072+i*.045,tr,8,.008)},dots:()=>{for(const y of[-.055,.035])for(const x of[.46,.63,.8])bd(s*tw2*x,ty+y,.039,tr,8,.008)},
    ringbar:()=>{BB(s,.0,ty+.05,.94,ty+.07,tr,8,.008);bd(s*tw2*.74,ty-.04,.082,tr,8,.008);bd(s*tw2*.74,ty-.04,.055,blk,0,.012);bd(s*tw2*.74,ty-.04,.025,tr,8,.014)},tribar:()=>{for(let i=0;i<3;i++){const x=.42+i*.17;const y0=ty-.1,y1=ty+.06,a=x*tw2,w=.11*tw2,k=.07;const P=(X,y)=>[s*X,y,back(y)-.01];s>0?m.quad(P(a+w,y0),P(a,y0),P(a+k,y1),P(a+w+k,y1),tr,8):m.quad(P(a,y0),P(a+w,y0),P(a+w+k,y1),P(a+k,y1),tr,8)}}})[q.tail]();
  BQ(-.19,ylo+.06,.19,ylo+.16,[.62,.62,.55],0,.006);BQ(-tw2*.86,yb+.02,tw2*.86,ylo+.02,blk,0,.004);
  const pipe=(x,r)=>{m.disc(x,ylo-.02,back(.3)-.07,r,[.5,.5,.54],6,'z',-1,14);m.disc(x,ylo-.02,back(.3)-.075,r*.78,blk,0,'z',-1,14)};({one:()=>pipe(W*.52,.062),two:()=>{pipe(W*.56,.05);pipe(-W*.56,.05)},four:()=>{for(const x of[.5,.68])for(const s of[1,-1])pipe(s*W*x,.046)},center:()=>{pipe(-.09,.052);pipe(.09,.052)},cannon:()=>pipe(W*.5,.095)})[q.ex]();
  // kits
  const chin=(ext,y,c,mt)=>m.box(-ew*.9,y,F-.4,ew*.9,y+.028,front(0,.2)+ext-.03,c,mt);
  if(kit!=='narrow'){chin(wide?.045:kit==='circuit'?.13:.03,yb-.025,blk,0);for(const s of[1,-1]){const x=side(0)+.012;m.box(Math.min(s*x,s*(x-.14)),yb-.035,ar+Ra+.03,Math.max(s*x,s*(x-.14)),yb+.06,af-Ra-.03,kit==='street'?PAINT:blk,kit==='street'?5:0)}}
  if(kit==='circuit'){for(const s of[1,-1]){for(const y of[.34,.45]){const x=sideX(F-.3,y);m.quad([s*x,y,F-.46],[s*(x+.13),y+.02,F-.44],[s*(x+.1),y-.02,F-.2],[s*x,y-.03,F-.18],blk,0);m.quad([s*x,y-.03,F-.18],[s*(x+.1),y-.02,F-.2],[s*(x+.13),y+.02,F-.44],[s*x,y,F-.46],blk,0)}m.box(s*W*.99-.01,yb-.03,-F+.0,s*W*.99+.01,yb+.12,-F+.35,blk,0)}for(const x of[-.5,-.25,0,.25,.5])m.box(x-.008,yb-.04,-F-.16,x+.008,yb+.14,-F+.2,blk,0)}
  // wings
  const wv=vis.wing||0,wh=[q.wing||0,0,0,.16,.46][wv],dk=wv===2?.12:wv?0:q.duck||(wide&&!q.wing&&!q.hatch?.075:0);
  if(dk)m.quad([-tw2*.94,dy-.02,-F+.22],[tw2*.94,dy-.02,-F+.22],[tw2*.92,dy+dk,-F-.05],[-tw2*.92,dy+dk,-F-.05],PAINT,5),m.quad([tw2*.94,dy-.06,-F-.03],[-tw2*.94,dy-.06,-F-.03],[-tw2*.92,dy+dk,-F-.05],[tw2*.92,dy+dk,-F-.05],PAINT,5);
  if(q.lipw||(q.hatch&&wv!==1))m.box(-W*rw*.9,H-.075,rt-.14,W*rw*.9,H-.03,rt+.04,PAINT,5);
  if(wh){const y=T0(-F+.2)+wh,gt=wv===4||wh>.4,w=W*(gt?1.0:.92),c0=gt?[dark,6]:[PAINT,5],z0=-F-.04,z1=-F+(gt?.3:.2);if(q.hoop&&!wv){for(let i=0;i<10;i++){const a=i/10,b=(i+1)/10,p=u=>{const x=(u*2-1)*w,h=wh*Math.pow(1-Math.pow(Math.abs(u*2-1),5),.5);return[x,T0(-F+.2)-.03+h]};const A=p(a),B2=p(b);m.quad([A[0],A[1],z1],[B2[0],B2[1],z1],[B2[0],B2[1]+.02,z0],[A[0],A[1]+.02,z0],PAINT,5);m.quad([B2[0],B2[1]-.03,z0],[A[0],A[1]-.03,z0],[A[0],A[1]+.02,z0],[B2[0],B2[1]+.02,z0],PAINT,5)}}
    else{m.box(-w,y,z0,w,y+.032,z1,...c0);if(gt)m.box(-w,y+.07,z0-.05,w,y+.09,z0+.08,...c0);for(const s of[1,-1]){const x=s*W*(gt?.42:.78);m.quad([x-.012,T0(z1)-.05,z1-.02],[x-.012,T0(z0)-.05,z0+.08],[x-.012,y+.01,z0+.05],[x-.012,y+.01,z1-.04],blk,0);m.quad([x+.012,T0(z0)-.05,z0+.08],[x+.012,T0(z1)-.05,z1-.02],[x+.012,y+.01,z1-.04],[x+.012,y+.01,z0+.05],blk,0);m.box(s*w-.012,y-.07,z0-.05,s*w+.012,y+.11,z1+.02,...c0)}}}
  m.smooth(.66);
  const tire=TIRES[vis.tire||0];return{mesh:m,wx:side(ar)-.125,wf:side(af)-.125,wz:[ar,af],L,W:W0,r:r0,H,ink:.013};
}

