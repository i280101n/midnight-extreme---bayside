"""Chromium touch simulation only. Run from repository root."""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from playwright.sync_api import sync_playwright

with ThreadingHTTPServer(('127.0.0.1', 0), SimpleHTTPRequestHandler) as server, sync_playwright() as pw:
    Thread(target=server.serve_forever, daemon=True).start()
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium',
                                 args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(viewport=dict(width=956, height=440),
                            device_scale_factor=3, is_mobile=True, has_touch=True)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.add_init_script('window.__hold=true')
    page.goto(f'http://127.0.0.1:{server.server_port}/development/')
    assert not errors, errors
    session = page.context.new_cdp_session(page)
    session.send('Emulation.setSafeAreaInsetsOverride', {'insets':dict(left=62,right=62,bottom=21,top=0)})
    js = page.evaluate
    js('__g.goDrive(); __g.render(); __g.drawHud()')
    for name in ['gas','brake','flash','pad','pause','cam']:
        box = page.locator('#'+name).bounding_box()
        assert box and box['x'] >= 62 and box['x']+box['width'] <= 894, (name,box)
        assert box['y'] >= 0 and box['y']+box['height'] <= 419, (name,box)
        assert min(box['width'],box['height']) >= 44, (name,box)
    pixels = js('[gl.width*gl.height,hud.width*hud.height]')
    print('GL/HUD pixels', pixels)
    assert sum(pixels) <= 1800000
    assert js("performance.getEntriesByType('resource').filter(r=>r.name.endsWith('.webp')).length") == 1
    def touch(kind, *points):
        session.send('Input.dispatchTouchEvent',dict(type='touch'+kind,touchPoints=list(points)))
    gas = dict(id=1,x=825,y=340)
    pad = dict(id=2,x=150,y=340)
    touch('Start', gas)
    touch('Start', gas, pad)
    touch('Move', gas, dict(pad,x=226))
    assert js('__g.step(1/120); __g.inp.gas===1 && __g.inp.steer===1')
    touch('Cancel')
    assert js('__g.step(1/120); !__g.inp.gas && !__g.inp.steer')
    js('window.__hold=false')
    page.wait_for_function('__g.diagnostics.frames>=5 || __g.diagnostics.stopped',timeout=60000)
    print(js('window.__hold=true; __g.diagnostics'))
    assert not js('__g.diagnostics.stopped')
    js('__g.G.cp=4567; dispatchEvent(new Event("pagehide"))')
    assert page.is_visible('#menu')
    js("localStorage.bayline1='{'")
    page.reload()
    assert js('__g.G.cp===4567 && __g.diagnostics.recovered')
    js("__g.goDrive(); Storage.prototype.setItem=()=>{throw Error('quota')}; __g.G.cp++; dispatchEvent(new Event('pagehide'))")
    assert js('__g.diagnostics.saveErrors>0') and page.is_visible('#warning')
    js("gl.dispatchEvent(new Event('webglcontextlost'))")
    assert js('__g.diagnostics.stopped') and 'Reload' in page.inner_text('#warning')
    assert not errors, errors
    browser.close()
    server.shutdown()
    print('PASS mobile simulation')
