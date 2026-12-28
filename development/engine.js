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
  smooth(cosLimit=.72){const d=this.d,map=new Map(),k=i=>d[i].toFixed(3)+','+d[i+1].toFixed(3)+','+d[i+2].toFixed(3);
    for(let i=0;i<d.length;i+=12)if(d[i+9]===5){const q=k(i);(map.get(q)||map.set(q,[]).get(q)).push([d[i+3],d[i+4],d[i+5]])}
    const out=[];for(let i=0;i<d.length;i+=12)if(d[i+9]===5){const n=[d[i+3],d[i+4],d[i+5]];let s=[0,0,0];
      for(const o of map.get(k(i)))if(V.dot(o,n)>cosLimit)s=V.add(s,o);out.push([i,V.norm(s)])}
    for(const[i,n]of out){d[i+3]=n[0];d[i+4]=n[1];d[i+5]=n[2]}return this}
}

// ---------- the loop ----------
const Track = (() => {
  const M=6000,raw=[];
  for(let i=0;i<M;i++){const t=i/M*Math.PI*2,r=1050*(1+.2*Math.sin(2*t+.4)+.13*Math.sin(3*t+1)+.06*Math.sin(5*t+2)+.022*Math.sin(8*t+.5)+.008*Math.sin(22*t)*(Math.exp(-(((t-1.15)/.3)**2))+Math.exp(-(((t-5.55)/.3)**2))));raw.push([Math.sin(t)*r*1.25,Math.cos(t)*r])}
  const cum=[0];for(let i=1;i<=M;i++){const a=raw[i-1],b=raw[i%M];cum.push(cum[i-1]+Math.hypot(b[0]-a[0],b[1]-a[1]))}
  const L=cum[M],N=Math.round(L/4),ds=L/N,X=new Float32Array(N),Z=new Float32Array(N),Y=new Float32Array(N),A=new Float32Array(N),K=new Float32Array(N),G=new Float32Array(N);
  for(let i=0,j=0;i<N;i++){const s=i*ds;while(cum[j+1]<s)j++;const f=(s-cum[j])/(cum[j+1]-cum[j]),a=raw[j],b=raw[(j+1)%M];X[i]=mix(a[0],b[0],f);Z[i]=mix(a[1],b[1],f);
    const u=s/L*Math.PI*2;Y[i]=16+6*Math.sin(3*u)+3.2*Math.sin(7*u+1)}
  const w=i=>(i%N+N)%N,wrapA=a=>Math.atan2(Math.sin(a),Math.cos(a));
  for(let i=0;i<N;i++){A[i]=Math.atan2(X[w(i+1)]-X[w(i-1)],Z[w(i+1)]-Z[w(i-1)]);G[i]=(Y[w(i+1)]-Y[w(i-1)])/(2*ds)}
  for(let i=0;i<N;i++)K[i]=-wrapA(A[w(i+2)]-A[w(i-2)])/(4*ds); // positive = right-hand bend
  const zone={tunnel:[.3*L,.395*L],bridge:[.62*L,.76*L]};
  const inZ=(s,z)=>s>zone[z][0]&&s<zone[z][1];
  const mod=s=>((s%L)+L)%L, diff=(a,b)=>{let d=mod(a-b);return d>L/2?d-L:d};
  function at(s,x=0,y=0){s=mod(s);const f=s/ds,i=Math.floor(f)%N,j=(i+1)%N,t=f-Math.floor(f),a=A[i]+wrapA(A[j]-A[i])*t;
    return{p:[mix(X[i],X[j],t)-Math.cos(a)*x,mix(Y[i],Y[j],t)+y,mix(Z[i],Z[j],t)+Math.sin(a)*x],a,g:mix(G[i],G[j],t)}}
  const curv=s=>{const f=mod(s)/ds,i=Math.floor(f)%N;return mix(K[i],K[(i+1)%N],f-Math.floor(f))};
  const lamp=L/Math.round(L/42);
  return{L,N,ds,X,Y,Z,A,K,at,curv,mod,diff,lamp,zone,inZ,W:7.6};
})();

// Real lettering on signs: draw the word small, then turn the lit pixels into merged rectangles.
const SIGNS=[['湾岸線','Bayshore','銀座','Ginza  2 km'],['横浜','Yokohama','羽田','Haneda  6 km'],['新宿','Shinjuku','渋谷','Shibuya  3 km'],['東京港','Tokyo Port','芝浦','Shibaura  1 km'],['大黒PA','Daikoku PA','上野','Ueno  4 km']];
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
  const conc=hex('#6f6a72'),dark=hex('#1a1820'),steel=hex('#4b4752'),red=hex('#aeb9c8');
  for(let c=0;c<T.N;c+=per){
    const m=new Mesh(),end=Math.min(T.N,c+per);
    for(let i=c;i<end;i++){
      const s=i*T.ds,s1=s+T.ds,j=i+1,tun=T.inZ(s,'tunnel'),br=T.inZ(s,'bridge'),rc=tun?[1.7,1.5,1.2]:[1,1,1];
      const strip=(xa,ya,xb,yb,col,mat,ua,ub)=>m.quad(P(i,xa,ya),P(i,xb,yb),P(j,xb,yb),P(j,xa,ya),col,mat,[[ua,s],[ub,s],[ub,s1],[ua,s1]]);
      strip(-W-.4,0,W+.4,0,rc,3,-W-.4,W+.4);
      const wc=tun?[.75,.68,.55]:conc;
      strip(W+.35,0,W+.35,1,wc,4,0,1);strip(W+.35,1,W+.75,1,wc,4,1,1);strip(-W-.35,1,-W-.35,0,wc,4,1,0);strip(-W-.75,1,-W-.35,1,wc,4,1,1);
      if(tun){const hC=[.9,.8,.62],cC=[.3,.26,.22];
        strip(W+.75,1,W+1,5.6,hC,4,2,6.6);strip(-W-1,5.6,-W-.75,1,hC,4,6.6,2);strip(W+1,5.6,W-1.4,6.7,cC,4,7,8);strip(-W+1.4,6.7,-W-1,5.6,cC,4,8,7);strip(W-1.4,6.7,-W+1.4,6.7,cC,4,8,9);
        if(i%3===0){for(const x of[-3.6,3.6]){const a=P(i,x-.25,6.6),b=P(i,x+.25,6.6),d=P(j,x+.25,6.6),e=P(j,x-.25,6.6);m.quad(a,b,d,e,[2.2,1.7,1],1)}}
      }else{
        strip(-W-9.6,-.02,-W-.75,-.02,[.8,.8,.8],3,30,38);strip(-W-24,-.02,-W-9.6,-.02,[.8,.8,.8],3,20,34); // other side of the freeway
        strip(-W-24.4,1,-W-24.4,0,conc,4,1,0);
        strip(W+.75,1,W+.75,-1.6,dark,0,0,1);
        if(i%11===0&&!br){const a=P(i,W+1),q=P(i,W+2.4);m.box(Math.min(a[0],q[0]),-4,Math.min(a[2],q[2]),Math.max(a[0],q[0])+.8,a[1]-1,Math.max(a[2],q[2])+.8,dark,0)}
        if(!br&&(c/per)%4===1){strip(W+.75,1,W+.75,3.7,[.5,.6,.72],4,1.02,1.7);strip(W+.7,3.7,W+.85,3.75,[.9,.95,1],4,1,1);if(i%2===0){const f=T.A[i],a=P(i,W+.7),z=.07;m.quad([a[0]-z*Math.sin(f),a[1]+1,a[2]-z*Math.cos(f)],[a[0]+z*Math.sin(f),a[1]+1,a[2]+z*Math.cos(f)],[a[0]+z*Math.sin(f),a[1]+3.8,a[2]+z*Math.cos(f)],[a[0]-z*Math.sin(f),a[1]+3.8,a[2]-z*Math.cos(f)],steel,0)}}
        const kv=T.curv(s);if(Math.abs(kv)>.0032&&i%5===0){const sd=0,o=[W+.95,-W-.2].map((x,n)=>x),f=T.A[i];for(const x of o){const g=(u,y,z)=>{const p=P(i,x-u,y);return[p[0]-Math.sin(f)*z,p[1],p[2]-Math.cos(f)*z]},dr=Math.sign(g(1,0,0)[0]-g(0,0,0)[0])&&(kv>0?-1:1);m.quad(g(0,1.15,0),g(.9,1.15,0),g(.9,2.25,0),g(0,2.25,0),[1.7,1.15,.05],1);const X=v=>dr>0?v:.9-v;for(const[y0,y1]of[[1.25,1.7],[2.15,1.7]])m.quad(g(X(.2),y0,.04),g(X(.42),y0,.04),g(X(.75),y1,.04),g(X(.53),y1,.04),[.01,.01,.01],1)}}
        if(br){ // hangers and main cable
          const span=T.zone.bridge,u=((s-span[0])/(span[1]-span[0])*3)%1,h=2.2+30*Math.pow(Math.abs(u-.5)*2,2),h2=2.2+30*Math.pow(Math.abs((((s1-span[0])/(span[1]-span[0])*3)%1)-.5)*2,2);
          for(const x of[W+1.2,-W-25]){if(Math.abs(h-h2)<6)m.quad(P(i,x,h),P(i,x,h+.35),P(j,x,h2+.35),P(j,x,h2),red,0);
            if(i%3===0){const a=P(i,x),f=T.A[i%T.N];m.quad([a[0]-.06*Math.sin(f),a[1],a[2]-.06*Math.cos(f)],[a[0]+.06*Math.sin(f),a[1],a[2]+.06*Math.cos(f)],[a[0]+.06*Math.sin(f),a[1]+h,a[2]+.06*Math.cos(f)],[a[0]-.06*Math.sin(f),a[1]+h,a[2]-.06*Math.cos(f)],red,0)}}
        }
      }
    }
    // things beside the road
    const s0=c*T.ds,sM=(c+per/2)*T.ds,tun=T.inZ(sM,'tunnel'),br=T.inZ(sM,'bridge');
    const wall=(x,z,w,d,h,rot,tint,neon)=>{const ca=Math.cos(rot),sa=Math.sin(rot),q=(a,b,y)=>[x+a*ca+b*sa,y,z-a*sa+b*ca],y0=-6,seed=Math.floor(R()*900)*40;
      const f=(a0,b0,a1,b1,len)=>m.quad(q(a0,b0,y0),q(a1,b1,y0),q(a1,b1,h),q(a0,b0,h),tint,2,[[seed,0],[seed+len,0],[seed+len,h-y0],[seed,h-y0]]);
      f(-w,d,w,d,2*w);f(w,d,w,-d,2*d);f(w,-d,-w,-d,2*w);f(-w,-d,-w,d,2*d);m.quad(q(-w,d,h),q(w,d,h),q(w,-d,h),q(-w,-d,h),dark,0);
      if(neon&&h>14){const word=NEON[Math.floor(R()*NEON.length)],cc=NEONC[Math.floor(R()*NEONC.length)],n=[...word].length,sz=Math.min(3.4,(h-6)/n/1.15),a0=neon>0?w-sz-.6:-w+.6,yt=h-1.5,z0=-d-.35,H1=sz*(n*1.125)+.5;
        m.quad(q(a0-.3,z0,yt-H1),q(a0+sz*1.13+.3,z0,yt-H1),q(a0+sz*1.13+.3,z0,yt+.3),q(a0-.3,z0,yt+.3),V.mul(cc,.055),1);for(const e of[a0-.35,a0+sz*1.13+.25])m.quad(q(e,z0-.05,yt-H1),q(e+.12,z0-.05,yt-H1),q(e+.12,z0-.05,yt+.3),q(e,z0-.05,yt+.3),cc,1);
        glyphs(m,word,16,(u,v)=>q(a0+u*sz,z0-.08,yt-v*sz),cc,true)}
      if(h>58){m.box(x-.5,h,z-.5,x+.5,h+9,z+.5,dark,0);m.box(x-.7,h+9,z-.7,x+.7,h+10.2,z+.7,[2.4,.15,.1],1)}};
    if(!tun&&!br){for(let k=0;k<15;k++){const side=R()<.6?1:-1,far=k%3===2,i=c+Math.floor(R()*per),w=7+R()*11,d=7+R()*11,o=(side>0?W+14:W+40)+Math.max(w,d)*1.2+(far?70+R()*120:R()*26),
        a=P(i,side*o),down=.5+.5*Math.sin(s0/T.L*12.6+1),h=T.Y[i%T.N]+(far?20+R()*70*(.4+down):-4+R()*34*(.5+down)),sh=R();
        wall(a[0],a[2],w,d,Math.max(10,h),T.A[i%T.N]+(!far&&k%3===0?0:R()<.3?.4:0),sh<.33?[.10,.13,.2]:sh<.66?[.08,.1,.16]:[.13,.13,.17],!far&&k%3===0?side:0)}
      if((c/per)%5===2){ // overhead sign gantry
        const i=c+12,f=T.A[i],col=hex('#0f5a3c'),B=(xa,ya,xb,yb,cc,mat,dz=0)=>{const g=(x,y)=>{const p=P(i,x,y);return[p[0]-Math.sin(f)*dz,p[1],p[2]-Math.cos(f)*dz]};m.quad(g(xa,ya),g(xb,ya),g(xb,yb),g(xa,yb),cc,mat)};
        B(-W-.8,0,-W-.4,7.4,steel,0);B(W+.4,0,W+.8,7.4,steel,0);B(-W-.8,7,W+.8,7.4,steel,0);
        for(const x of[-5.6,1]){B(x-.12,5,x+4.9,7.9,[.8,.85,.8],1,.05);B(x,5.12,x+4.78,7.78,V.mul(col,2.2),1,.1);
          }const g=dz=>(x,y)=>{const p=P(i,x,y);return[p[0]-Math.sin(f)*dz,p[1],p[2]-Math.cos(f)*dz]};const S=SIGNS[Math.floor(c/per/5)%SIGNS.length];for(const[x,t,u]of[[1,S[0],S[1]],[-5.6,S[2],S[3]]]){glyphs(m,t,18,(a,b)=>g(.16)(x+4.5-a*1.3,7.65-b*1.3),[1.7,1.9,1.8]);glyphs(m,u,16,(a,b)=>g(.16)(x+4.5-a*.6,6.1-b*.6),[1.7,1.9,1.8])}}
    }
    if(br){const a=P(c,W+1),y=.4;for(const side of[1,-1])m.quad(P(c,side>0?W+3:-W-26,-a[1]+y),P(c,side*900,-a[1]+y),P(c+per,side*900,-a[1]+y),P(c+per,side>0?W+3:-W-26,-a[1]+y),[.03,.035,.06],7)}
    if(c/per===TOWER){const o=P(c+20,-W-95),Ht=125,r=y=>15*Math.pow(1-y/Ht,1.8)+.7,or=[2.3,.62,.14],wh=[1.9,1.8,1.6];for(let y=0;y<Ht;y+=6.25){const y1=y+6.25,a=r(y),b=r(y1),cc=Math.floor(y/25)%2?wh:or,t=.35;
      for(const[u,v]of[[1,1],[-1,1],[-1,-1],[1,-1]]){const A=[o[0]+u*a,y,o[2]+v*a],B=[o[0]+u*b,y1,o[2]+v*b],C=[o[0]-v*b,y1,o[2]+u*b];for(const[E,F]of[[A,B],[A,C]])for(const ax of[[t,0,0],[0,0,t]])m.quad(V.sub(E,ax),V.add(E,ax),V.add(F,ax),V.sub(F,ax),V.mul(cc,E===A&&F===C?.55:1),1)}}
      m.box(o[0]-8,62,o[2]-8,o[0]+8,66,o[2]+8,[1.6,1.5,1.3],1);m.box(o[0]-.5,Ht,o[2]-.5,o[0]+.5,Ht+4,o[2]+.5,[3,.15,.1],1)}
    // bridge towers sit at the cable peaks
    if(br||T.inZ(s0,'bridge')){const sp=T.zone.bridge;for(let k=0;k<=3;k++){const ts=mix(sp[0],sp[1],k/3),i=Math.round(ts/T.ds);if(i>=c&&i<c+per)for(const x of[W+1.2,-W-25]){const p=P(i,x),b=1.1;m.box(p[0]-b,-6,p[2]-b,p[0]+b,p[1]+36,p[2]+b,red,0);m.box(p[0]-.5,p[1]+36,p[2]-.5,p[0]+.5,p[1]+37,p[2]+.5,[2.6,.15,.1],1)}
      if(i>=c&&i<c+per)for(const y of[14,25,34])m.quad(P(i,W+1.2,y),P(i,-W-25,y),P(i,-W-25,y+1.6),P(i,W+1.2,y+1.6),red,0)}}
    // lamp posts
    if(!tun)for(let k=Math.ceil(s0/T.lamp);k*T.lamp<end*T.ds;k++){const s=k*T.lamp;if(T.inZ(s,'tunnel'))continue;const o=T.at(s,-W-.55),f=o.a,px=o.p,rt=[-Math.cos(f),0,Math.sin(f)],fw=[Math.sin(f),0,Math.cos(f)];
      const bar=(a,b,t,ax)=>m.quad(V.add(a,V.mul(ax,-t)),V.add(a,V.mul(ax,t)),V.add(b,V.mul(ax,t)),V.add(b,V.mul(ax,-t)),steel,0);
      const top=V.add(px,[0,9,0]);bar(px,top,.09,rt);bar(px,top,.09,fw);for(const q of[3.4,-3.4]){const e=V.add(V.add(top,V.mul(rt,q)),[0,.5,0]);bar(top,e,.06,[0,1,0]);const h=V.add(e,[0,-.1,0]);m.quad(V.add(V.add(h,V.mul(rt,-.5)),V.mul(fw,.2)),V.add(V.add(h,V.mul(rt,.5)),V.mul(fw,.2)),V.add(V.add(h,V.mul(rt,.5)),V.mul(fw,-.2)),V.add(V.add(h,V.mul(rt,-.5)),V.mul(fw,-.2)),[3,1.7,.7],1)}}
    chunks.push({s:sM,mesh:m});
  }
  return chunks;
}

// ---------- cars ----------
const WHEEL_R=.32;
// w half width, r radius, q rim-to-tire ratio, t sidewall stretch, d dish depth
function buildWheel(o={}){const m=new Mesh(),{style=0,w=.11,r=WHEEL_R,q=.72,t=0,d=0,c}=o,n=24,k=[.018,.018,.02],rim=c||[[.5,.52,.56],[.62,.62,.6],[.42,.3,.12],[.09,.09,.1]][style%4],lip=[.72,.74,.78],R=r*q,tw=w-t*.6;
  const P=(a,x,z)=>[x,Math.sin(a)*z,Math.cos(a)*z];for(let i=0;i<n;i++){const a=i/n*6.2832,b=(i+1)/n*6.2832,band=(x0,r0,x1,r1,col,mt=0)=>m.quad(P(a,x0,r0),P(b,x0,r0),P(b,x1,r1),P(a,x1,r1),col,mt);
    band(-tw,r,tw,r,k);band(tw,r,w,r*.93,k);band(w,r*.93,w+.004,R,k);band(w+.004,R,w-.005,R*.95,lip,6);band(w-.005,R*.95,w-.02-d,R*(d>.05?.84:.93),lip,6);band(-w,R,-tw,r,k)}
  const f=w-.02-d,ri=R*(d>.05?.84:.93);m.disc(f-.03,0,0,ri,[.03,.03,.034],0,'x',1,20);
  const S={0:[5,.17,2.9,0],1:[8,.2,1.6,0],2:[10,.1,1.6,0],3:[6,.13,2.9,0],4:[12,.12,.6,.55],5:[1,0,0,0]}[style];
  if(style===5){m.disc(f,0,0,ri,rim,6,'x',1,24);m.disc(f+.004,0,0,ri*.3,k,0,'x',1,16)}else for(let i=0;i<S[0];i++){const a=i/S[0]*6.2832,p=(u,z)=>P(u,f,z);m.quad(p(a-S[1]*S[2],.05),p(a+S[3]-S[1],ri),p(a+S[3]+S[1],ri),p(a+S[1]*S[2],.05),rim,6)}
  m.disc(f+.008,0,0,.045,rim,6,'x',1,12);return m}
function buildTruck(){const m=new Mesh(),w=1.2,k=[.015,.015,.018];m.box(-w,.75,-4.6,w,3.7,1.9,[.32,.33,.36],0);m.box(-w*.98,.45,2.1,w*.98,2.7,4,[1,1,1],0);m.box(-w,.45,-4.6,w,.75,4,k,0);
  m.quad([w*.9,1.6,4.02],[-w*.9,1.6,4.02],[-w*.9,2.5,4.02],[w*.9,2.5,4.02],[.02,.025,.035],6);for(const s of[1,-1]){m.box(s*.95-.13,.6,-4.66,s*.95+.13,.75,-4.6,[1,.05,.03],8);m.box(s*.9-.16,.7,4,s*.9+.16,.9,4.05,[2.4,2.3,2],1);for(const z of[-3.6,-2.6,3])m.disc(s*1.21,.48,z,.48,k,0,'x',s)}
  m.box(-w*.96,3.5,-4.64,w*.96,3.56,-4.6,[.9,.3,.05],1);return{mesh:m,wz:[],L:8.7,W:2.4}}

// ---------- renderer ----------
class Renderer {
  constructor(cv){this.cv=cv;const gl=this.gl=cv.getContext('webgl',{antialias:true,alpha:false,powerPreference:'high-performance'});if(!gl)throw Error('no webgl');
    const vs=`precision highp float;attribute vec3 p,n,c;attribute float m;attribute vec2 uv;uniform mat4 VP,M;uniform float ink;uniform vec3 eye;varying vec3 W,N,C;varying float T;varying vec2 U;void main(){vec4 w=M*vec4(p,1.);if(ink>0.){w.xyz+=normalize(mat3(M)*n)*ink*(1.+distance(w.xyz,eye)*.09);}W=w.xyz;N=mat3(M)*n;C=c;T=m;U=uv;gl_Position=VP*w;}`;
    const fs=`precision highp float;varying vec3 W,N,C;varying float T;varying vec2 U;uniform vec3 eye,fog,tint,HP,HD,fwd;uniform float ink;uniform float lamp,cs,brake,hl,tun,fd,time,tod,wet,show;
    float h1(vec2 q){return fract(sin(dot(q,vec2(12.9898,78.233)))*43758.5453);}
    float pool(float s){float d=(fract(s/lamp+.5)-.5)*lamp;return exp(-d*d*.0075);}
    void main(){vec3 v=eye-W;float D=length(v);v/=D;vec3 n=normalize(N);if(dot(n,v)<0.)n=-n;vec3 col=C;float t=floor(T+.5);if(ink>0.){if(!(t==5.||t==10.))discard;gl_FragColor=vec4(.02,.015,.03,1.);return;}float day=(1.-tod)*(1.-tun);vec3 A=vec3(.05,.07,.13)+vec3(.34,.19,.2)*day;vec3 sunD=normalize(vec3(-.55,.16,.8));vec3 lc=vec3(1.,.52,.17);vec3 o;
      vec3 hd=W-HP;float hz=length(hd);float hb=smoothstep(.86,.985,dot(hd/hz,HD))*hl*22./(8.+hz*hz*.035);
      if(t==1.)o=col;
      else if(t==8.)o=col*(.75+brake*2.6);
      else if(t==2.){vec2 g=U/vec2(3.4,3.6),id=floor(g),f=fract(g);float r=h1(id),far=smoothstep(140.,420.,D);float w=step(.16,f.x)*step(f.x,.84)*step(.26,f.y)*step(f.y,.8);float fl=step(.8,h1(vec2(id.y,floor(id.x/9.))));float on=step(.74-fl*.34,r);vec3 wc=mix(vec3(1.,.66,.32),vec3(.62,.82,1.),step(.42,h1(id+7.)));o=col*.09+mix(w*on*wc*(.35+.75*h1(id+3.)),wc*.2,far);float bl=h1(vec2(floor(U.x/40.),9.));o+=step(.82,bl)*step(.93,h1(vec2(id.x,4.)))*(bl>.93?vec3(.2,.7,1.6):bl>.88?vec3(1.5,.35,.5):vec3(1.2,.9,.5))*.55;o+=step(.6,bl)*smoothstep(.47,.5,fract(U.y/21.6))*smoothstep(.53,.5,fract(U.y/21.6))*vec3(.6,.75,1.)*.35;float gf=pow(1.-max(dot(n,v),0.),3.);o+=mix(vec3(.03,.05,.1),vec3(.9,.36,.2),day)*(gf*.6+day*max(dot(n,sunD),0.)*.55)+col*A*.8;o+=vec3(.5,.2,.08)*exp(-U.y*.09)*.3;}
      else if(t==3.){float x=U.x,s=U.y;float g=h1(floor(vec2(x*26.,s*16.)))*.16+.86;float near=1.-smoothstep(6.,30.,D);vec3 a=vec3(.055,.052,.06)*mix(1.,g,near);
        float ax=abs(x),aa=.03+D*.0012;float ln=0.;if(ax<9.){ln=(1.-smoothstep(.09,.11+aa,abs(ax-7.)));float da=step(fract(s/12.),.42);ln=max(ln,da*max((1.-smoothstep(.05,.08+aa,abs(ax-3.5))),(1.-smoothstep(.05,.08+aa,ax))));}else{float da=step(fract(s/12.),.42);ln=da*max((1.-smoothstep(.05,.08+aa,abs(ax-25.))),(1.-smoothstep(.05,.08+aa,abs(ax-30.))));}
        float P=pool(s);vec3 L=lc*(.22+1.9*P)*col;a=mix(a,vec3(.62),ln*.85);o=a*(L+A*1.3+hb*vec3(1.,.96,.86)*1.5)*(1.-.35*wet);
        float fr=pow(1.-max(v.y,0.),6.);float sp=pool(s+D*.42)*exp(-pow(abs(ax<9.?x+4.4:x-24.)*.3,2.));o+=lc*sp*fr*(.42+.9*wet)*(.7+.3*g)+mix(vec3(.05,.09,.2),vec3(.95,.38,.16),day)*fr*(.4+.5*wet);
        // city lights smeared down the shining road
        vec2 dr=normalize(W.xz-eye.xz);float an=atan(dr.x,dr.y)*46.,ci=floor(an),cf=fract(an);float cr=h1(vec2(ci,3.));vec3 cc=cr<.4?vec3(1.,.6,.25):cr<.62?vec3(.45,.7,1.):cr<.76?vec3(1.,.2,.35):cr<.86?vec3(.3,1.,.6):vec3(0.);
        float rp=.6+.4*sin(D*1.7+sin(D*.6+time*2.*wet)*2.+cr*20.);float st=smoothstep(0.,.35,cf)*smoothstep(1.,.65,cf)*rp;o+=cc*st*pow(1.-max(v.y,0.),4.)*smoothstep(4.,26.,D)*(.05+.3*wet)*(1.-tun);
        if(wet>.5){float dp=h1(floor(vec2(x*38.,s*30.))+floor(time*11.));o+=vec3(.2,.25,.33)*step(.982,dp)*(1.-smoothstep(5.,16.,D))*wet;}}
      else if(t==4.){float s=U.y,y=U.x;float P=pool(s);o=col*.36*(lc*(.18+1.35*P*(tun>.5?1.:1.)))+col*hb*.55+col*A*.45;float rf=step(.72,y)*step(y,.86)*step(fract(s/8.),.05);o+=rf*vec3(1.6,.8,.15)*(.35+hb);if(y>1.9){o=col*vec3(.62,.46,.3)*(.45+.4*pool(s*3.));if(y<2.35)o+=vec3(.5,.36,.16);}}
      else if(t==7.){float r=h1(floor(W.xz*.35+vec2(time*.7,0.)));o=vec3(.012,.016,.035)+vec3(.2,.26,.42)*pow(1.-max(v.y,0.),5.)*(.25+.75*r)*.5;}
      else if(t==9.){float r=length(U*2.-1.);gl_FragColor=vec4(0.,0.,0.,.72*smoothstep(1.,.35,r));return;}
      else{float P=mix(pool(cs+dot(W-HP,fwd)*0.),.8,tun);vec3 b=t==5.?tint:col;if(t==0.&&C.x>.99&&C.y>.99)b=tint;float up=smoothstep(.18,.24,n.y)*.55+smoothstep(.72,.78,n.y)*.45;vec3 amb=A*1.05+vec3(1.,.5,.28)*max(dot(n,sunD),0.)*day*.7+vec3(.09,.05,.03)*max(-n.y,0.);
        o=b*(amb+lc*(.16+1.25*P)*(up*.85+.15)+floor(hb*3.+.5)/3.*.6*vec3(1.,.96,.88));if(t==5.||t==10.){float sd=smoothstep(-.12,-.06,dot(n,normalize(vec3(.3,.9,.3))));o*=mix(.62,1.12,sd);}
        o+=b*show*(.3+vec3(1.,.97,.92)*(smoothstep(.12,.17,dot(n,normalize(vec3(.35,.8,.55))))*.42+smoothstep(.72,.77,dot(n,normalize(vec3(.35,.8,.55))))*.4)+vec3(.5,.7,1.)*max(dot(n,normalize(vec3(-.8,.25,-.4))),0.)*.2);
        if(t>=5.){vec3 r=reflect(-v,n);float f=.05+.95*pow(1.-max(dot(n,v),0.),4.);float band=fract((cs+dot(r,fwd)*9.)/lamp*2.);float st=smoothstep(.0,.09,band)*smoothstep(.2,.1,band)*smoothstep(.15,.7,r.y);vec3 env=mix(mix(vec3(.13,.19,.34),vec3(1.05,.45,.22),day),mix(vec3(.015,.025,.06),vec3(.16,.13,.28),day),smoothstep(-.05,.5,r.y));if(r.y<0.)env=vec3(.05,.04,.045);env+=lc*st*(tun>.5?3.2:2.3);if(t==5.||t==10.){float hl2=smoothstep(.0,.02,r.y-.30)*smoothstep(.02,.0,r.y-.42);o+=b*hl2*.35+vec3(.5)*hl2*.12;env*=.55;f=smoothstep(.55,.62,f)*.5;}else if(t==6.){float gl2=step(.0,sin((r.x*.8+r.y*1.6)*9.))*smoothstep(.1,.12,r.y);o+=vec3(.16,.22,.34)*gl2*.55;}
        o+=env*f*(t==6.?1.1:1.)+env*b*.3+lc*pow(max(r.y,0.),24.)*P*.35;}}
      float fg=1.-exp(-pow(D/fd,1.5));o=mix(o,fog*(1.-tun*.35),fg);o=o/(1.+o*.32);float Lq=dot(o,vec3(.3,.55,.15));if(t==2.||t==4.||t==3.){float k=t==3.?9.:7.;float q=sqrt(Lq)*k;q=floor(q)+smoothstep(.35,.65,fract(q));o*=mix(1.,(q*q/(k*k)+.004)/(Lq+.004),.7);}o=mix(vec3(dot(o,vec3(.3,.55,.15))),o,1.28);gl_FragColor=vec4(pow(max(o,0.),vec3(.4545)),1.);}`;
    const ps=`attribute vec4 q;attribute vec4 k;uniform mat4 VP;uniform float H;varying vec4 K;void main(){gl_Position=VP*vec4(q.xyz,1.);gl_PointSize=clamp(q.w*H/gl_Position.w,1.5,H*.5);K=k;}`;
    const pf=`precision mediump float;varying vec4 K;void main(){vec2 d=gl_PointCoord*2.-1.;float r=dot(d,d);if(r>1.)discard;float a=pow(1.-r,3.)*.45+exp(-r*26.);gl_FragColor=vec4(K.rgb*a*K.a,1.);}`;
    const ss=`attribute vec2 q;varying vec2 u;void main(){u=q;gl_Position=vec4(q,.9999,1.);}`;
    const sf=`precision highp float;varying vec2 u;uniform vec3 f,r,up,fog;uniform vec2 a;uniform float tod,cloud,time;
    float h(vec2 q){return fract(sin(dot(q,vec2(12.9898,78.233)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+1.),f.x),f.y);}
    void main(){vec3 d=normalize(f+r*u.x*a.x+up*u.y*a.y);float y=max(d.y,0.),day=1.-tod;vec3 S=normalize(vec3(-.55,.13-tod*.3,.8));float q=max(dot(d,S),0.),w=pow(max(dot(normalize(vec3(d.x,0.,d.z)),normalize(vec3(S.x,0.,S.z))),0.),2.);
      vec3 hz=mix(fog,vec3(1.25,.42,.12),day*(.25+.75*w)),md=mix(vec3(.006,.012,.034),vec3(.34,.13,.28),day),zn=mix(vec3(.002,.004,.012),vec3(.03,.045,.16),day);
      vec3 c=mix(hz,md,1.-exp(-y*8.));c=mix(c,zn,smoothstep(.12,.7,y));vec2 g=vec2(atan(d.x,d.z)*90.,d.y*110.);c+=step(.9965,h(floor(g)))*smoothstep(.12,.4,y)*.35*smoothstep(.5,.1,length(fract(g)-.5))*tod*(1.-cloud);
      vec3 m=normalize(vec3(-.5,.42,.75));float k=dot(d,m);c+=(vec3(.75,.82,.95)*smoothstep(.99935,.9996,k)*.8+vec3(.14,.18,.28)*pow(max(k,0.),180.)*.5)*tod*(1.-cloud*.8);
      c+=vec3(2.6,1.2,.4)*smoothstep(.9985,.9991,q)*day+vec3(1.,.36,.1)*pow(q,24.)*day*.7;
      if(d.y>.015){vec2 p=d.xz/(d.y+.12)*1.5+vec2(time*.012,0.);float v=n(p)*.5+n(p*2.1+3.)*.27+n(p*4.3)*.15+n(p*8.9)*.08;float e0=.66-cloud*.3;float cv=smoothstep(e0,e0+.035,v)*smoothstep(.015,.09,d.y);v=mix(.35,1.,smoothstep(e0+.1,e0+.13,v));vec3 lit=mix(vec3(.035,.04,.065),mix(vec3(.42,.17,.24),vec3(1.5,.55,.2),w),day);c=mix(c,lit*(.5+.95*(1.-v)),cv*.92);}
      gl_FragColor=vec4(pow(c/(1.+c*.25),vec3(.4545)),1.);}`;
    this.main=this.prog(vs,fs,['p','n','c','m','uv']);this.pts=this.prog(ps,pf,['q','k']);this.sky=this.prog(ss,sf,['q']);
    this.sb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,this.sb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
    this.pb=gl.createBuffer();this.pd=new Float32Array(8*900);this.pn=0;this.env={tod:1,wet:0,cloud:.35};this.fog=[.024,.038,.078];gl.enable(gl.DEPTH_TEST);
  }
  prog(v,f,attrs){const gl=this.gl,p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}
    attrs.forEach((a,i)=>gl.bindAttribLocation(p,i,a));gl.linkProgram(p);const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const q=gl.getActiveUniform(p,i).name;u[q]=gl.getUniformLocation(p,q)}return{p,u,n:attrs.length}}
  upload(mesh){const gl=this.gl,b=gl.createBuffer(),d=new Float32Array(mesh.d);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,d,gl.STATIC_DRAW);return{b,n:d.length/12}}
  resize(scale){const r=this.cv.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2)*scale,w=Math.max(2,Math.round(r.width*d)),h=Math.max(2,Math.round(r.height*d));if(this.cv.width!==w||this.cv.height!==h){this.cv.width=w;this.cv.height=h}}
  use(pr){const gl=this.gl;gl.useProgram(pr.p);for(let i=0;i<5;i++)i<pr.n?gl.enableVertexAttribArray(i):gl.disableVertexAttribArray(i)}
  begin(cam,vp,far){const gl=this.gl,u=this.main.u,[x,y,w,h]=vp;this.vp=vp;this.cam=cam;gl.viewport(x,y,w,h);gl.scissor(x,y,w,h);gl.enable(gl.SCISSOR_TEST);gl.clear(gl.DEPTH_BUFFER_BIT);
    const E=this.env,fm=(a,b)=>a.map((v,i)=>mix(v,b[i],E.tod));this.fog=fm([.42,.17,.13],[.024,.038,.078]).map((v,i)=>mix(v,[.05,.06,.085][i]*(1+2.2*(1-E.tod)),E.wet*.55));const asp=w/h,fov=cam.fov,P=persp(fov,asp,.25,1600,cam.flip),VM=lookAt(cam.eye,cam.at,[0,1,0]);this.VP=m4mul(P,VM);
    this.use(this.sky);gl.depthMask(false);gl.bindBuffer(gl.ARRAY_BUFFER,this.sb);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);const f=V.norm(V.sub(cam.at,cam.eye)),r=V.norm(V.cross(f,[0,1,0])),U=V.cross(r,f),t=Math.tan(fov/2),k=this.sky.u;
    gl.uniform3fv(k.f,f);gl.uniform3fv(k.r,cam.flip?V.mul(r,-1):r);gl.uniform3fv(k.up,U);gl.uniform2f(k.a,t*asp,t);gl.uniform3fv(k.fog,this.fog);gl.uniform1f(k.tod,E.tod);gl.uniform1f(k.cloud,E.cloud);gl.uniform1f(k.time,performance.now()/1000%5000);gl.drawArrays(gl.TRIANGLES,0,3);gl.depthMask(true);
    this.use(this.main);gl.uniformMatrix4fv(u.VP,false,this.VP);gl.uniform3fv(u.eye,cam.eye);gl.uniform3fv(u.fog,this.fog);gl.uniform1f(u.lamp,Track.lamp);gl.uniform1f(u.tod,E.tod);gl.uniform1f(u.show,cam.show||0);gl.uniform1f(u.wet,cam.tun?E.wet*.35:E.wet);gl.uniform1f(u.fd,far*(1-.25*E.wet));gl.uniform1f(u.tun,cam.tun||0);gl.uniform1f(u.time,performance.now()/1000%500);
    gl.uniform3fv(u.HP,cam.hp||[0,-99,0]);gl.uniform3fv(u.HD,cam.hd||[0,0,1]);gl.uniform1f(u.hl,cam.hl||0);gl.uniform1f(u.brake,0);gl.uniform3f(u.fwd,0,0,1);gl.uniform1f(u.cs,0);gl.uniform3f(u.tint,1,1,1)}
  ink(b,M,w){const gl=this.gl,u=this.main.u;gl.uniform1f(u.ink,w);gl.enable(gl.CULL_FACE);gl.cullFace(this.cam.flip?gl.BACK:gl.FRONT);this.draw(b,M);gl.disable(gl.CULL_FACE);gl.uniform1f(u.ink,0)}
  draw(b,M,o){const gl=this.gl,u=this.main.u;gl.bindBuffer(gl.ARRAY_BUFFER,b.b);const S=48;[[3,0],[3,12],[3,24],[1,36],[2,40]].forEach(([n,f],i)=>gl.vertexAttribPointer(i,n,gl.FLOAT,false,S,f));gl.uniformMatrix4fv(u.M,false,M);if(o){if(o.tint)gl.uniform3fv(u.tint,o.tint);if(o.brake!==undefined)gl.uniform1f(u.brake,o.brake);if(o.cs!==undefined)gl.uniform1f(u.cs,o.cs);if(o.fwd)gl.uniform3fv(u.fwd,o.fwd)}gl.drawArrays(gl.TRIANGLES,0,b.n)}
  glow(p,size,c,a=1){if(this.pn>=900)return;this.pd.set([p[0],p[1],p[2],size,c[0],c[1],c[2],a],8*this.pn++)}
  flush(depth){const gl=this.gl;if(!this.pn)return;this.use(this.pts);gl.bindBuffer(gl.ARRAY_BUFFER,this.pb);gl.bufferData(gl.ARRAY_BUFFER,this.pd.subarray(0,this.pn*8),gl.DYNAMIC_DRAW);gl.vertexAttribPointer(0,4,gl.FLOAT,false,32,0);gl.vertexAttribPointer(1,4,gl.FLOAT,false,32,16);gl.uniformMatrix4fv(this.pts.u.VP,false,this.VP);gl.uniform1f(this.pts.u.H,this.vp[3]);
    gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.depthMask(false);depth?gl.enable(gl.DEPTH_TEST):gl.disable(gl.DEPTH_TEST);gl.drawArrays(gl.POINTS,0,this.pn);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.disable(gl.BLEND);this.pn=0;this.use(this.main)}
}

