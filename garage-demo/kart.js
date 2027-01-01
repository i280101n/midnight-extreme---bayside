// Free roam only. Route names group spaces, without committing gate locations.
export const routes = {
  'Indoor Drift':['arena','pits'],
  'Clubhouse Run':['warehouse','deck','skyway','roof','arena'],
  'Bayside Loop':['meet','shipyard','waterfront','warehouse']
};

export function createKart(T,scene,world){
  const body=new T.Group();
  scene.add(body);
  body.visible=false;
  const dark=new T.MeshStandardMaterial({color:0x191627});
  const gold=new T.MeshBasicMaterial({color:0xffcc42});
  const purple=new T.MeshStandardMaterial({color:0x7a3cff});
  function part(geometry,material,x,y,z){
    const mesh=new T.Mesh(geometry,material);
    mesh.position.set(x,y,z);
    body.add(mesh);
    return mesh;
  }
  part(new T.BoxGeometry(.86,.1,1.55),purple,0,.14,0);
  part(new T.BoxGeometry(1.12,.13,.14),purple,0,.21,-.78);
  part(new T.BoxGeometry(.34,.22,.47),gold,0,.29,-.55);
  part(new T.TorusGeometry(.145,.019,6,20),dark,0,.53,-.44).rotation.x=-.45;
  const wheels=new T.InstancedMesh(new T.CylinderGeometry(.16,.16,.2,12),dark,4);
  body.add(wheels);
  let i=0;
  for(const x of [-.51,.51]) for(const z of [-.54,.54])
    wheels.setMatrixAt(i++,new T.Matrix4().makeRotationZ(Math.PI/2).setPosition(x,.16,z));
  let speed,heading,travel,y;
  const pos=body.position;
  function start(){
    body.visible=true;
    speed=heading=travel=0;
    y=world.floorAt(5.9,48,0);
    pos.set(5.9,y,48);
  }
  function tick(dt,gas,steer,drift,cam){
    const [left,right,back,front]=world.bounds;
    speed+=dt*(gas*(gas*speed<0?13:7)-speed*(gas ? .55 : 1.9));
    speed=Math.max(-4,Math.min(12,speed));
    heading-=steer*Math.sign(speed)*Math.min(2.3,Math.abs(speed)*.66)*dt;
    travel+=(heading-travel)*(1-Math.exp(-dt*(drift?3:13)));
    const steps=Math.max(1,Math.ceil(Math.abs(speed)*dt/.12));
    const step=speed*dt/steps;
    for(let i=0;i<steps;i++){
      const x=pos.x-Math.sin(travel)*step,z=pos.z-Math.cos(travel)*step;
      const h=world.floorAt(x,z,y);
      if(x<left||x>right||z<back||z>front||Math.abs(h-y)>.22||world.blocked(x,z,h,.64)){
        speed=0; travel=heading; break;
      }
      pos.set(x,h,z); y=h;
    }
    const height=(a,b)=>world.floorAt(pos.x+a,pos.z+b,y);
    const dx=height(.3,0)-height(-.3,0), dz=height(0,.3)-height(0,-.3);
    const s=Math.sin(heading),c=Math.cos(heading);
    const pitch=Math.abs(dx)+Math.abs(dz)<.35?-Math.atan((dx*s+dz*c)/.6):0;
    body.rotation.set(pitch,heading,0,'YXZ');
    cam.position.set(pos.x,y+.85,pos.z);
    cam.rotation.set(pitch-.24,heading,0,'YXZ');
  }
  return {start,tick,body};
}
