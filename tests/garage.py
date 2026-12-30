"""Run from repository root with Python Playwright and system Chromium."""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from playwright.sync_api import sync_playwright

with ThreadingHTTPServer(('127.0.0.1', 0), SimpleHTTPRequestHandler) as server, sync_playwright() as w:
    Thread(target=server.serve_forever, daemon=True).start()
    browser = w.chromium.launch(executable_path='/usr/bin/chromium', args=['--enable-unsafe-swiftshader'])
    page = browser.new_page()
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.add_init_script('window.__hold=true')
    page.goto(f'http://127.0.0.1:{server.server_port}/development/')
    page.set_default_timeout(5000)
    page.evaluate('__g.goGarage()')
    page.click('[data-tab=parts]')
    page.click('[data-act=part][data-id=engine]')
    assert page.evaluate('__g.G.cp===700 && __g.G.owned.sable.lv.engine===1')
    page.evaluate('__g.G.cp=100000; __g.draw()')
    page.click('[data-id=engine]')
    assert page.is_disabled('[data-id=engine]')
    page.evaluate('__g.G.beat.t0L=true; __g.draw()')
    page.click('[data-id=engine]')
    assert page.is_disabled('[data-id=engine]')
    page.click('[data-tab=setup]')
    page.press('#s-lock', 'End')
    page.click('[data-id=turbo][data-v="2"]')
    page.click('[data-tab=style]')
    page.press('[data-et=frontET]', 'Home')
    page.press('[data-et=rearET]', 'End')
    page.press('#v-low', 'End')
    page.click('[data-id=face][data-v="2"]')
    page.click('[data-id=light][data-v="1"]')
    page.evaluate('__g.render()')
    page.click('[data-tab=cars]')
    page.click('[data-act=buy][data-id=thistle]')
    assert page.evaluate('__g.G.car==="thistle" && !__g.G.owned.thistle.lv.engine')
    page.reload()
    page.evaluate('__g.goGarage()')
    page.click('[data-act=use][data-id=sable]')
    speeds = page.evaluate("""()=>{
      const g=__g, o=g.G.owned.sable, v=o.vis;
      if(o.st.lock!==5 || o.lv.engine!==3 || v.turbo!==2 || v.light!==1 ||
         v.face!==2 || v.low!==5 || Garage.offset(v,'frontET')!==-15 ||
         Garage.offset(v,'rearET')!==15) throw Error('save round trip');
      const stock=spec('sable'), tuned=spec('sable',o.lv,o.st,v);
      if(!(tuned.hp>stock.hp && tuned.mu>stock.mu && tuned.resp<spec('sable',o.lv,{},v).resp &&
           spec('sable',{gear:1}).shift<stock.shift &&
           spec('sable',{aero:1}).df>stock.df)) throw Error('spec');
      function run(lock){
        g.G.opts.help=true;
        o.st.lock=lock;
        g.goDrive(false);
        g.others.length=0;
        Object.assign(g.p,{v:5,gear:0,s:120,psi:0,tt:.4});
        document.querySelector('#gas').dispatchEvent(new PointerEvent('pointerdown'));
        for(let i=0;i<60;i++) g.step(1/120);
        const speed=g.p.v;
        g.drawHud();
        document.querySelector('#gas').dispatchEvent(new PointerEvent('pointerup'));
        return speed;
      }
      function steer(lock){
        g.G.opts.help=false;
        o.st.lock=lock;
        g.goDrive(false);
        window.dispatchEvent(new KeyboardEvent("keydown",{key:"ArrowRight",code:"ArrowRight"}));
        g.step(1/120);
        window.dispatchEvent(new KeyboardEvent("keyup",{key:"ArrowRight",code:"ArrowRight"}));
        return g.p.st;
      }
      if(!(steer(-5)>steer(5))) throw Error("turn-in");
      return [run(-5),run(5)];
    }""")
    print('Speed after 0.5 s (open, locked), m/s', speeds)
    assert speeds[1] > speeds[0]
    assert not errors, errors
    browser.close()
    server.shutdown()
