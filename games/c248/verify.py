"""Use Playwright Chromium, WebGL and real touch events on a local HTTP server.
The test fixes the number of simulation ticks between gestures. No game state
is injected. Call from games/c248 using python verify.py.
"""
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from functools import partial
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parent

class Local(SimpleHTTPRequestHandler):
    def log_message(self,*args):
        pass

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium',
        args=['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader'])
    page = browser.new_page(viewport=dict(width=1194,height=834),has_touch=True)
    errors = []
    page.on('pageerror',lambda e: (errors.append(e), print(e)))
    page.on('console',lambda m: print(m.text[:300]) if m.type=='error' else None)
    page.add_init_script('window.requestAnimationFrame = cb=>{window.renderFrame=cb}')
    httpd = ThreadingHTTPServer(('127.0.0.1',0),partial(Local,directory=root))
    Thread(target=httpd.serve_forever,daemon=True).start()
    page.goto(f'http://127.0.0.1:{httpd.server_port}/')
    run=page.evaluate
    client = page.context.new_cdp_session(page)
    def touch(action,x=594,y=290):
        points=[] if action=='End' else [dict(x=x,y=y,id=1)]
        client.send('Input.dispatchTouchEvent',dict(type='touch'+action,touchPoints=points))
    def tick(n):
        run('n=>{for(let i=0;i<n;i++)tick()}',n)
    def capture(name):
        run('draw()')
        page.screenshot(path=root/'shots'/f'{name}.png')
        print(name,run('[game.count,game.last,game.gaze,game.flags,game.time,game.arm,game.caught]'))
    def state():
        return run('[game.last,game.count,game.power,game.gaze,game.held]')
    def start():
        run('reset()')
        tick(136)
        run('draw()')
    tick(136)
    capture('02-ready')
    assert run("camera.isPerspectiveCamera && renderer.info.render.triangles > 10000")
    start_camera=run("camera.position.toArray()")
    for dy,expected in [(0,'SHORT'),(90,'CLEAN'),(175,'POWER')]:
        if dy:start()
        touch('Start')
        tick(48)
        if dy:touch('Move',594,290+dy)
        touch('End')
        print(dy,state())
        assert state()[0]==expected
        tick(16 if dy else 75)
        capture({0:'03-short',90:'04-clean',175:'05-power'}[dy])
    tick(43)
    capture('06-wave')
    assert state()[3]=='WARN'
    touch('Start',1082,724)
    tick(116)
    capture('07-surprise')
    assert state()[0]=='CAUGHT'
    touch('End')
    tick(154)
    assert state()[3]=='AWAY'
    start()
    touch('Start')
    tick(85)
    capture('03-pull')
    assert state()[1]==1 and start_camera!=run('camera.position.toArray()')
    touch('End')
    start()
    # Play through the entire route. Release on the warning and wait for safe.
    got=set()
    for _ in range(1000):
        last,count,power,gaze,held=state()
        if count==24:break
        if gaze=='AWAY' and not held:touch('Start',1082,724)
        elif gaze!='AWAY' and held:touch('End')
        tick(12)
        if count in (9,16,20) and count not in got and (count!=16 or gaze=="LOOK"):
            got.add(count)
            if count==16:assert run("game.who===2 && game.patrolX<2.1")
            capture({9:'08-crowd',16:'09-guard',20:'10-late'}[count])
    touch('End')
    assert run('game.count===24 && game.flags===6 && !game.caught')
    assert got=={9,16,20}
    tick(192)
    capture('11-arrival')
    print(run('renderer.info.render'))
    page.touchscreen.tap(1082,724)
    assert state()[:3]==['READY',0,0]
    page.touchscreen.tap(1054,59)
    assert run('muted')
    page.touchscreen.tap(1137,59)
    assert run('paused')
    page.touchscreen.tap(676,417)
    assert not run('paused')
    page.set_viewport_size(dict(width=1366,height=1024))
    page.wait_for_function("W===1366 && H===1024",polling=50)
    tick(96)
    capture('12-ipad')
    for _ in range(5):
        touch('Start',1228,890)
        tick(7)
        touch('End')
        tick(11)
    assert state()[1]==1
    tick(65)
    touch('Start',680,356)
    touch('Move',680,618)
    touch('End')
    assert state()[:3]==['POWER',2,1]
    print('Replay, sound, pause, resume, tap and drag OK')
    browser.close()
    httpd.shutdown()
    assert not errors
