"""Exercise the actual touch menu and GL world replacement on each course."""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from playwright.sync_api import sync_playwright

with ThreadingHTTPServer(('127.0.0.1', 0), SimpleHTTPRequestHandler) as server, sync_playwright() as pw:
    Thread(target=server.serve_forever, daemon=True).start()
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium',
                                 args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(viewport=dict(width=844, height=390), has_touch=True, is_mobile=True)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.add_init_script('window.__hold=true')
    page.goto(f'http://127.0.0.1:{server.server_port}/development/')
    page.evaluate('__g.goGarage()')
    page.tap('[data-tab="rivals"]')
    for route in ['sf', 'sf-pier', 'daly', 'marin', 'marin-summit-rev', 'yb', 'yb-island', 'hub-sf', 'hub-marin', 'bay']:
        page.tap(f'[data-act="lap"][data-id="{route}"]')
        assert page.evaluate("""() => {
          const g = __g;
          g.step(1/120);
          g.render();
          g.drawHud();
          const ctx = document.getElementById('gl').getContext('webgl');
          if (ctx.getError() || g.lap.id !== Track.id) throw Error('Route render failed');
          return Track.id;
        }""") == route
        page.tap('#pause')
        page.tap('#quit')
        print('PASS', route, flush=True)
    page.evaluate('__g.G.series=Championship.restore({stage:6}); __g.draw()')
    page.tap('[data-act="event"][data-id="bay"]')
    assert page.evaluate('''() => {
      __g.step(1/120); __g.render(); __g.drawHud();
      return __g.lap.event && !document.getElementById("gl").getContext("webgl").getError();
    }''')
    assert not errors, errors
    browser.close()
    server.shutdown()
