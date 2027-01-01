// A single surface function drives both the tessellation and contact height.
export function arena({T,B,G,C,put,toon,glow,FL,signAt}) {
  const upper=FL/2, ease=t=>t*t*(3-2*t);
  const surface=(x,z)=>{
    if(x>=-34 && x<=-28 && z<=-66)
      return FL-upper*ease(Math.min(1,(-66-z)/31));
    if(x>=-40 && x<=-34 && z<=-96 && z>=-102) return upper;
    const end=Math.max(-99,Math.min(-69,z));
    const r=Math.hypot(x+47,z-end);
    if(r<4 || r>10) return 0;
    const entry=z>-69 ? ease(Math.min(1,Math.abs(x+47)/5)) : 1;
    const bank=entry*.065*(r-4)*Math.min(1,Math.abs(z-end)/5);
    return .04+(upper-.04)*ease((-69-end)/30)+bank;
  };
  // Deform short slabs at their four corners. The collision grid handles
  // upright barrier sections only, so their AABBs never flatten the slopes.
  function slab(a,b,width,offset,depth,height,mat){
    if(a[2]*(b[1]-a[1])-a[3]*(b[0]-a[0])<0) [a,b]=[b,a];
    const geo=new T.BoxGeometry(1,1,1), p=geo.attributes.position;
    for(let i=0;i<p.count;i++){
      const [x,z,nx,nz]=p.getZ(i)<0?a:b;
      const u=offset+p.getX(i)*width, X=x+nx*u,Z=z+nz*u;
      p.setXYZ(i,X,surface(X,Z)+height+depth*p.getY(i),Z);
    }
    geo.computeVertexNormals();
    put(geo,mat,0,0,0,0,0,0,false);
  }
  function strip(a,b,width,open,index){
    slab(a,b,width,0,.18,-.09,toon(0x39364c));
    for(const s of [-1,1]){
      const u=s*(width/2-.14);
      slab(a,b,.21,u,.02,.013,glow(index%2?0xffd23f:0xf2f0ff));
      if(open && s===1) continue;
      const x=(a[0]+b[0]+(a[2]+b[2])*u)/2,z=(a[1]+b[1]+(a[3]+b[3])*u)/2;
      const dx=b[0]-a[0]+(b[2]-a[2])*u,dz=b[1]-a[1]+(b[3]-a[3])*u;
      B(x,surface(x,z),z,.24,.68,Math.hypot(dx,dz)+.06,index%4<2?C.red:C.black,Math.atan2(dx,dz));
    }
  }
  for(const side of [-1,1]){
    const straight=i=>[-47+side*7,-69-i,side,0];
    for(let i=0;i<30;i++){
      strip(straight(i),straight(i+1),4.8,side===1?i>=27:i<7,i);
      if(i%6===5) B(-47+side*7,0,-69-i,.5,surface(-47+side*7,-69-i)-.18,.5,C.steel);
    }
    const turn=i=>{
      const t=Math.PI*i/32;
      return [-47+7*Math.cos(t),(side>0?-69:-99)+side*7*Math.sin(t),Math.cos(t),side*Math.sin(t)];
    };
    for(let i=0;i<32;i++) strip(turn(i),turn(i+1),5.6,side>0?i>=11&&i<23:i<5,i);
  }
  const descent=i=>[-31,-66-i,1,0];
  for(let i=0;i<31;i++) strip(descent(i),descent(i+1),5,false,i);
  B(-33.5,upper-.22,-99.5,10,.22,5,C.steel2);
  B(-31,upper-.22,-106,6,.22,8,C.steel2);
  B(-34,upper,-106,.2,1,8,C.black);
  B(-36,upper,-102,4,.7,.2,C.red);
  // Pier extension, roof and viewing gallery
  B(-46,-1.5,-81,38,1.5,58,0x252239);
  B(-49.5,FL-.2,-82,31,.2,56,C.steel2);
  B(-30.5,FL-.2,-60,7,.2,12,C.steel2);
  for(const x of [-64.8,-27.2]){
    B(x,0,-82,.3,1.2,56,C.steel2);
    for(let z=-109;z<-54;z+=5){
      B(x,0,z,.34,FL,.34,C.steel);
      G(x,1.22,z+2,.35,.05,4,0xffc787);
    }
  }
  B(-46,0,-109.85,38,FL,.3,0x302650);
  for(const [x,z,w,d] of [[-64.8,-82,.2,56],[-49.5,-109.8,31,.2],[-34,-88,.2,44],[-27.3,-60,.2,12],[-49.5,-54,31,.2],[-27.9,-88,.2,44]]){
    B(x,FL,z,w,1,d,C.steel); G(x,FL+1,z,w,.04,d,0x4ff0d0);
  }
  for(let z=-58;z>=-106;z-=6){
    for(const x of [-61,-54,-47,-40]) G(x,FL-.29,z,4,.08,.24,0xffc787);
    for(const x of [-61,-47,-35]) if(x!==-47 || z<-70&&z>-98) B(x,0,z,.32,FL,.32,C.steel);
  }
  for(let i=0;i<3;i++){
    B(-61.9-i,.0,-85,1,.4+i*.36,14,C.steel2);
    B(-61.9-i,.4+i*.36,-85,.65,.08,14,C.red);
    B(-47-i*.8,0,-82,.8,.36+i*.32,10,C.steel2);
  }
  for(let i=0;i<8;i++) G(-60,.03,-65-i*1.8,3,.02,.08,C.yellow);
  signAt(-59,3.1,-77,0,5,'PIT 01','369   /   SERVICE','#ffd23f');
  signAt(-47,3.3,-76,0,5,'369','BAYSIDE   /   DRIFT','#4ff0d0');
  for(let i=0;i<=6;i++) G(-43-i*2,FL+.01,-59,.08,.02,3,C.yellow);
  for(const z of [-78,-87,-96]){
    B(-56,FL,z,6,.46,1,0x713e68);
    B(-56,FL+.46,z-.42,6,.48,.16,0x522854);
    B(-56,FL,z+1.7,3,.42,.8,C.wood);
    for(const x of [-60,-52]) B(x,FL,z,.14,3,.14,C.black);
    G(-56,FL+2.95,z,8,.06,.1,0xffc787);
  }
  // The east ramp meets the roof flush. Close the edges along the descent.
  for (const x of [-33.6,-28.4]) B(x,upper,-81,.13,FL-upper,30,C.steel2);
  for (const x of [-54,-50,-46]) {
    B(x,FL+.12,-59,.93,.18,1.62,0x7a3cff);
    B(x,FL+.3,-59.4,.5,.46,.19,C.black);
    for (const dx of [-.54,.54]) for(const dz of [-.53,.53]) B(x+dx,FL,-59+dz,.19,.32,.34,C.black);
  }
  return surface;
}
