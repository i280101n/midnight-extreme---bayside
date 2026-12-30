"""Run from repository root. Capture live WebGL, HUD and touch controls."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright

out = Path('docs/graphics')
with ThreadingHTTPServer(('127.0.0.1',0),SimpleHTTPRequestHandler) as server, sync_playwright() as w:
    Thread(target=server.serve_forever,daemon=True).start()
    browser = w.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader'])
    p = browser.new_page(viewport={'width': 932, 'height': 430},has_touch=True,device_scale_factor=2)
    errors = []
    p.on('pageerror',lambda e: errors.append(str(e)))
    p.on('console',lambda m: print(m.text) if m.type=='error' else None)
    p.add_init_script('window.__hold=true; let seed=42; Math.random=()=> (seed=seed*16807%2147483647)/2147483647')
    p.goto(f'http://127.0.0.1:{server.server_port}/development/')
    assert p.is_hidden('#fail')
    p.tap('#start')
    while p.is_visible('#sgo'):
        p.tap('#sgo')
    p.tap('#flash')
    for scene in ['duel','pier','bridge','tunnel']:
        result = p.evaluate("""scene=>{
          const g=__g, c=document.querySelector('#gl'), gl=c.getContext('webgl');
          if(scene!=='duel'){
            const s=scene==='pier'?(Track.EXITS[0].i-40)*Track.ds:(scene==="bridge"?Track.zone.bridge[0][0]:Track.zone.tunnel[0])+(scene==='bridge'?-55:130);
            if(g.battle)g.goGarage();
            g.p.s=s; g.goDrive(false);
            const car=g.others.find(e=>e.kind==='traffic'&&!e.truck&&!e.cop);
            Object.assign(car,{s:s+10,x:-1.75,tx:-1.75,car:'kumo',tint:[.72,.78,.86]});
            g.setWeather('rain',true);
            g.G.opts.cam=scene==='tunnel'?1:0;
            g.G.opts.economy=scene==='tunnel';
            for(let i=0;i<20;i++)g.step(1/120);
            if(g.p.s<=s) throw Error('No forward motion');
          }
          if(scene!=='duel')g.timers(6);g.render();g.drawHud();g.hudDom();
          if(g.mode!=='drive'||gl.getError()!==0)throw Error(scene);
          const rect=c.getBoundingClientRect();
          const scale=g.G.opts.economy ? Math.min(.72,g.diagnostics.scale) : g.diagnostics.scale;
          const ratio=Math.min(devicePixelRatio,2,Math.sqrt(1100000/(rect.width*rect.height)));
          if(Math.abs(c.width-rect.width*ratio*scale)>1) throw Error('Unexpected render scale');
          return [c.width,c.height,g.wx.wet,g.G.car];
        }""", scene)
        print(scene,result)
        assert 0 < result[0]*result[1] <= 1102000
        p.screenshot(path=str(out/(scene+'.jpg')),quality=94)
    print('Software renderer timings (ms, includes synchronous readback)')
    print(p.evaluate("""()=>{
      const g=__g,gl=document.getElementById('gl').getContext('webgl');
      g.G.opts.cam=0;g.p.s=Track.zone.bridge[0][0]+180;
      return [false,true].map(economy=>{
        g.G.opts.economy=economy;
        const samples=[],pixel=new Uint8Array(4);
        for(let i=0;i<7;i++){
          g.step(1/120);
          const start=performance.now();
          g.render();g.drawHud();
          gl.readPixels(20,20,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);
          if(i>=2)samples.push(Math.round(performance.now()-start));
        }
        if(gl.getError())throw Error('Render error');
        return samples;
      });
    }"""))
    assert not errors,errors
    browser.close()
    server.shutdown()
