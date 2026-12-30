from playwright.sync_api import sync_playwright
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader'])
 p=b.new_page(viewport=dict(width=844,height=390),has_touch=True,device_scale_factor=3)
 errors=[]
 p.on("console",lambda msg:print(msg.text) if msg.type=="log" else None)
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.on('response',lambda r:errors.append(r.url) if r.status>=400 and not r.url.endswith('favicon.ico') else None)
 from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
 from threading import Thread
 server=ThreadingHTTPServer(('127.0.0.1',0),SimpleHTTPRequestHandler)
 Thread(target=server.serve_forever,daemon=True).start()
 p.add_init_script("window.__hold=true; let seed=42; Math.random=()=> (seed=seed*16807%2147483647)/2147483647")
 p.goto(f'http://127.0.0.1:{server.server_port}/development/')
 p.tap('#title',timeout=30000)
 assert p.evaluate("__g.mode==='drive'")
 while p.is_visible('#sgo'):
  p.eval_on_selector('#simg img','img=>img.decode()')
  p.tap('#sgo')
 p.evaluate('__g.render();__g.drawHud();__g.hudDom()')
 assert p.evaluate("__g.mode==='drive' && __g.wx.tod>=1 && __g.others.some(e=>e.kind==='traffic')")
 p.tap('#flash')
 assert p.evaluate('__g.battle.gap>30')
 p.evaluate('__g.render();__g.drawHud();__g.hudDom()')
 p.screenshot(path='/tmp/check.png')
 p.evaluate("""()=>{
 const g=__g, a=g.p, tick=n=>{while(n--)g.step(1/120)};
 const check=(ok,msg)=>{if(!ok)throw Error(msg)};
 const press=(id,on)=>document.getElementById(id).dispatchEvent(new PointerEvent(on?'pointerdown':'pointerup'));
 press('gas',true); tick(120); check(a.v>26 && a.psi>0,'acceleration');
 press('brake',true);let v=a.v;tick(60);check(a.v<v && a.pitch>0,'brakes and pitch');
 press('brake',false);press('gas',false);
 dispatchEvent(new KeyboardEvent('keydown',{key:'a'}));tick(12);check(a.st<0,'turn');
 dispatchEvent(new KeyboardEvent('keyup',{key:'a'}));tick(24);check(a.st===0,'center');
 const r=g.battle.e.r;
 press('brake',true);tick(600);check(a.v===0,'full stop '+a.v);press('brake',false);
 press('gas',true);tick(180);check(a.v>3 && a.gear===0,'launch');press('gas',false);
 // Controlled separation verifies actual SP drain and persistent result paths.
 for(const win of [false,true]){
   if(win)g.duel(r);
   const e=g.battle.e;
   for(let i=0;i<4200 && g.battle;i++){
     e.s=a.s+(win?-100:100); tick(1);
   }
   check(!g.battle && (win?g.G.wins===1 && g.G.beat[r.id]:g.G.losses===1),'outcome '+JSON.stringify([win,a.sp,e.sp,g.G.wins,g.G.losses]));
 }
 g.goGarage();g.tab='setup';g.draw();
 const car=g.G.car,o=g.G.owned[car],build=()=>spec(car,o.lv,o.st,o.vis),stock=build();
 for(const id of ['boost','final','steer','stiff']){
   const el=document.getElementById('s-'+id);el.value=4;el.dispatchEvent(new Event('input',{bubbles:true}));
 }
 const tuned=build();
 check(tuned.hp>stock.hp && tuned.top>stock.top && tuned.resp>stock.resp && tuned.mu>stock.mu && tuned.rideFrequency>stock.rideFrequency,'setup');
 window.__bot=true;g.duel(r);let frames=0;
 while(g.battle && frames<14400){tick(1);frames++}
 check(!g.battle && Number.isFinite(a.v),"live race");
 console.log("race",frames/120,g.G.wins,g.G.losses);
 window.__sim=true;
 for(const weather of ['clear','rain']){
   g.duel(r);g.setWeather(weather,true);
   const count=g.G.wins+g.G.losses;
   let i=0;
   while(g.battle && i<14400){
     tick(1);i++;
     if(i%120===0) check([a.x,a.v,a.roll,a.pitch,a.frontSpin,a.rearSpin,...g.others.map(o=>o.v)].every(Number.isFinite),'finite simulation');
   }
   check(!g.battle && g.G.wins+g.G.losses===count+1,'unassisted '+weather);
   console.log(weather,i/120,g.G.wins,g.G.losses);
 }
 const save=JSON.parse(JSON.stringify(g.G));
 Object.assign(save.owned[car].st,{damping:3,frontTorque:-4,gear3:2});
 check(g.merge(save) && g.G.owned[car].st.damping===3 && g.G.owned[car].st.frontTorque===-4 && g.G.owned[car].st.gear3===2,'save');
 }""")
 assert not errors,errors
 p.evaluate("""()=>{
 const g=__g, canvas=document.querySelector("#gl"), gl=canvas.getContext("webgl");
 g.goDrive(false);
 if(g.mode!=="drive")throw Error("Camera test requires drive mode");
 for(const [zone,cam,wet] of [["bridge",0,1],["bridge",1,1],["tunnel",1,0]]){
   g.p.s=(zone==="bridge"?Track.zone.bridge[0][0]:Track.zone.tunnel[0])+60; g.G.opts.cam=cam; g.wx.wet=wet;
   g.render(); g.drawHud();
   const bounds=canvas.getBoundingClientRect();
   const dpr=Math.min(devicePixelRatio||1,2,navigator.maxTouchPoints?Math.sqrt(1100000/Math.max(1,bounds.width*bounds.height)):2);
   const scale=g.G.opts.economy?Math.min(.72,g.diagnostics.scale):g.diagnostics.scale;
   if(canvas.width*canvas.height>1102000 || Math.abs(canvas.width-Math.round(bounds.width*dpr*scale))>2)throw Error("Unexpected mobile resolution");
   const pixels=new Uint8Array(64*64*4);
   gl.readPixels(canvas.width/2-32,canvas.height/2-32,64,64,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
   if(gl.getError() || new Set(pixels).size<10)throw Error("Empty or failed "+zone+" camera "+cam);
 }
 }""")
 print('PASS: highway, flash, controls, SP, rewards, setup, mobile resolution, wet bridge, cockpit, tunnel')
