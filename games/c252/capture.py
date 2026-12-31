"""Run in games/c252 with Playwright and the system Chromium."""
from pathlib import Path
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import shutil
from threading import Thread
from playwright.sync_api import sync_playwright

class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

def serve():
    srv = ThreadingHTTPServer(('127.0.0.1',0),Handler)
    Thread(target=srv.serve_forever,daemon=True).start()
    return srv

shots=Path("shots")
width,height=1194,834
errors=[]
def session(pw):
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'),args=[
        '--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader'])
    page=browser.new_page(viewport=dict(width=width,height=height),has_touch=True,is_mobile=True)
    page.on('console',lambda msg: errors.append(msg.text) if msg.type=='error' else None)
    page.on('pageerror',lambda exc:errors.append(exc.stack))
    return browser,page

def state():
    return js("""() => ({level:board.level,phase:board.phase,tool,paused,last:board.last,
        rival:board.rival, row:board.best.O.map(c=>c.i),
        crosses:board.best.X.map(c=>c.i),target:board.aim?.i, misses:board.misses,
        dust:board.cells.map(c=>c.dust), camera:camera.position.toArray()})""")

def shot(name):
    js("renderer.render(scene,camera)")
    page.screenshot(path=shots/(name+'.png'))
    print(name,js("renderer.info.render"),flush=True)

def advance(seconds):
    js("""s=>{for (let i=0;i<Math.floor(s*60);i++) tick(1/60);
    tick(s-Math.floor(s*60)/60)}""",seconds)

def point(i):
    p=js("i=>screen(place(board.cells[i]))",i)
    return round(p['x']),round(p['y'])

def tap(i):
    p=point(i)
    page.touchscreen.tap(*p)
    print('tap',i,p,js('board.last'),flush=True)
    return p

def button(name):
    p=page.locator('#'+name).bounding_box()
    assert p and p['x']>=0 and p['x']+p['width']<=page.viewport_size['width'], (name,p)
    page.touchscreen.tap(p['x']+p['width']/2,p['y']+p['height']/2)

def tab(i):
    pt=js("i=>screen(tabs[i].g.position)",i)
    page.touchscreen.tap(pt['x'],pt['y'])
    assert state()['level']==i and state()['phase']=='READY'

def gesture(points, mid_stroke=None):
    def send(event,pts):
        client.send("Input.dispatchTouchEvent",{"type":event,"touchPoints":pts})
    for i,(x,y) in enumerate(points):
        send('touchStart' if i==0 else 'touchMove',[dict(x=x,y=y,id=1)])
    if mid_stroke:
        advance(.22)
        shot(mid_stroke)
    send("touchEnd",[])

def endings():
    # Play to the same last empty square using only touch and normal rival moves.
    for i,dx,end in [(16,0,'WIN'),(2,0,'LOSS'),(2,36,'DRAW')]:
        tab(0)
        advance(1.2)
        for op in [11,17,21,'x','x','x',8,3,29,13,1,6,26,5,12,'x','x',24,'x']:
            if op=='x':
                js("""()=>{const v=board.version;
                   for(let n=0;n<210 && v===board.version;n++)tick(1/60);
                   if(v===board.version) throw Error('no rival move')}""")
            else:
                page.touchscreen.tap(*point(op))
                advance(.28)
        assert js("board.cells.map(c=>c.mark).join('')")=='XOXOOOOOOXXOOOOX.OXXXOOXOOOXXO'
        assert state()['target']==16
        x,y=point(i)
        if dx:
            gesture([(x,y),(x+dx,y)])
        else:
            page.touchscreen.tap(x,y)
        print("last square",x,y,dx,state()['last'],flush=True)
        advance(.64 if end=='WIN' else 3.93)
        assert state()['phase']==end,state()
        shot({'WIN':'16-win','LOSS':'17-loss','DRAW':'18-draw'}[end])
        prev=js('[board.phase,board.version,board.cells.map(c=>c.mark).join("")]')
        advance(60)
        assert js('[board.phase,board.version,board.cells.map(c=>c.mark).join("")]')==prev
        print(end,prev,flush=True)

def test():
    assert state()['phase']=='READY'
    advance(1.84)
    shot("02-ready")
    # Same location and orientation for all three strokes.
    for offsets,expected in [([0],"NICK"),([0,36],"BLOT"),([0,36,-36,36],"PIERCE")]:
        tab(0)
        advance(1.2)
        x,y=point(2)
        gesture([(x+d,y) for d in offsets], '04a-scrub' if expected=='BLOT' else None)
        info=state()
        print('trace',x,y,offsets,info['last'],js('board.cells[2].mark'),flush=True)
        assert info['last']['id']==expected,info
        advance(.58)
        shot({'NICK':'03-nick','BLOT':'04-blot','PIERCE':'05-pierce'}[expected])
        button('rubber')
        assert state()['tool']=='eraser'
        tap(2)
        assert state()['last']['id']==('HOLE' if expected=='PIERCE' else 'CLEAR')
    tab(0)
    advance(1)
    button('rubber')
    assert state()['tool']=='eraser'
    tap(2)
    print('after clearing',state(),flush=True)
    advance(.72)
    shot("06-crumbs")
    advance(2.12)
    shot("07-writing")
    advance(.83)
    print('after rival',state(),flush=True)
    assert state()['rival']=={'id':'SLIP','i':2,'dust':2}
    shot("08-slip")
    button('pen')
    tap(2)
    assert js('board.cells[2].mark')=='O'
    button('pause')
    s=state()
    advance(15)
    assert state()==s and s['paused']
    button('resume')
    button('sound')
    assert not js('soundOn')
    button('sound')
    assert js('soundOn')
    tab(0)
    advance(.8)
    tap(0)
    advance(.8)
    x,y=point(21)
    gesture([(x,y),(x+24,y),(x,y-23),(x-24,y),(x,y+23),(x+24,y)])
    print('circle',x,y,state()['last'],flush=True)
    assert state()['last']['distance']>1
    advance(.82)
    print("win",state(),flush=True)
    assert state()['phase']=='WIN'
    shot("09-line")
    button('next')
    advance(1.4)
    assert state()['level']==1
    tap(0)
    advance(1.55)
    shot("10-fast")
    advance(20)
    assert state()['phase']=='LOSS'
    shot("11-loss")
    button('again')
    advance(.8)
    tap(14)
    tap(17)
    assert state()['phase']=='WIN'
    button('next')
    advance(.8)
    assert state()['level']==2
    page.set_viewport_size(dict(width=1366,height=1024))
    js('resize()')
    advance(1.21)
    shot("12-dust")
    button('rubber')
    tap(17)
    advance(2.32)
    assert state()['rival']=={'id':'CROSS','i':26,'dust':1}
    tap(26)
    advance(1.47)
    assert state()['rival']=={'id':'SLIP','i':24,'dust':2}
    print("third board",state(),flush=True)
    shot("13-mistake")
    button('pen')
    tap(26)
    print("last",state(),flush=True)
    assert state()['phase']=='WIN'
    advance(1)
    shot("14-complete")
    button('next')
    advance(2)
    xyz=state()['camera']
    gesture([(656,189),(760,228),(825,302)])
    advance(.8)
    assert abs(state()['camera'][0]-xyz[0])>1
    assert state()['phase']=='READY'
    shot("15-view")
    p=page.locator('#rubber').bounding_box()
    gesture([(p['x']+27,p['y']+28),point(0),point(2)], '15a-rubber')
    assert state()['last']['id']=='CLEAR' and state()['last']['i']==2
    page.set_viewport_size(dict(width=1194,height=834))
    js('resize()')
    endings()
    print('verification done',errors,flush=True)
    assert not errors

if __name__=="__main__":
    with serve() as srv,sync_playwright() as pw:
        browser,page=session(pw)
        client=page.context.new_cdp_session(page)
        js=page.evaluate
        # Hold the browser frame clock between inputs for reproducible captures.
        page.add_init_script("""const raf=window.requestAnimationFrame.bind(window);
        window.requestAnimationFrame=fn=>fn.name==='frame'?0:raf(fn)""")
        page.goto('http://127.0.0.1:%d/'%srv.server_port)
        page.wait_for_function("window.ready",timeout=45000,polling=150)
        page.context.set_offline(True)
        try: test()
        finally:
            print(errors,flush=True)
            browser.close()
