"""Run from repository root. Exercise both muscle cars through the touch garage and duel flow."""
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
    p.evaluate('__g.goGarage()')
    for model in ['fox50', 'chevelle72']:
        p.tap('[data-tab="cars"]')
        p.tap(f'[data-act="buy"][data-id="{model}"]')
        assert p.evaluate("""id=>{
          const g=__g, saved=JSON.parse(localStorage.getItem('bayline1'));
          if(!BODY.unit07.police || BODY[id].police || PATROL.includes(id) ||
             saved.car!==id || g.G.cp!==2500 || !g.merge(saved))return false;
          g.render();
          return g.G.car===id && CAR[id].drive==='FR';
        }""",model)
        p.tap('[data-tab="style"]')
        p.evaluate('__g.render()')
        p.screenshot(path=str(out/(model+'.jpg')),quality=92)
        p.tap('#go')
        p.evaluate('__g.render();__g.drawHud();__g.hudDom()')
        p.tap('#flash')
        assert p.evaluate("""id=>{
          const g=__g,s=g.p.s;
          for(let i=0;i<60;i++)g.step(1/120);
          g.render();g.drawHud();g.hudDom();
          return g.battle && g.G.car===id && g.p.s>s &&
                 document.querySelector('#gl').getContext('webgl').getError()===0;
        }""",model)
        p.screenshot(path=str(out/(model+'-race.jpg')),quality=92,animations="disabled")
        p.evaluate('__g.goGarage()')
        print('PASS',model)
    p.tap('[data-tab="cars"]')
    p.tap('[data-act="use"][data-id="fox50"]')
    assert p.evaluate("__g.G.car==='fox50' && !!__g.G.owned.chevelle72")
    assert not errors,errors
    browser.close()
    server.shutdown()
