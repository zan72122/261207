"""Repeatable input and render checks. Start a static server on 3016 from this directory.
Run 'python verify.py wings', 'python verify.py fan' and 'python verify.py train'.
Playwright + a WebGL2-capable Chromium are needed only for this verification.
"""
from playwright.sync_api import sync_playwright
from pathlib import Path
import time, sys, os, shutil
mode=sys.argv[1] if len(sys.argv)>1 else 'wings'
full=mode=='wings'
width,height=(1194,834) if full else (800,600)
if os.getenv('LARGE'):width,height=1366,1024
start=time.monotonic()
p=sync_playwright().start()
b=p.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader'])
page=b.new_page(viewport={'width':width,'height':height},has_touch=True)
errors=[]
page.on('console',lambda m:print(m.type,m.text[:470]))
page.on('pageerror',lambda e:errors.append(str(e)))
# Advance the browser frame clock by hand, so even software rendering can capture a drag.
# Geometry, game state, hit tests, transitions and WebGL draws are all from the shipped game.
page.add_init_script("""let raf,tm=1;
window.requestAnimationFrame=cb=>{raf=cb;return 1};
window.frame=dt=>{tm+=dt; raf(tm)};
""")
page.goto('http://127.0.0.1:3016/')
def info():
    assert not errors,errors
    return page.evaluate("({...document.querySelector('canvas').dataset})")
def frames(*ds):
    for dt in ds:page.evaluate('dt=>frame(dt)',dt)
def log(*s):
    print(round(time.monotonic()-start,2),*s,flush=True)
def snap(name):
    page.screenshot(path=f'shots/{name}.png',timeout=90000)
    log(name,info())
def xy(x,y):
    if width==1194:return x,y
    return round(width/2+(x-597)*width/1194),round(height/2+(y-417)*width/1194)
def tap(x,y):
    page.touchscreen.tap(*xy(x,y))
def button(id):
    a=page.evaluate('id=>{let r=document.getElementById(id).getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]}',id)
    page.touchscreen.tap(*a)
def drag(a,d,mid=False):
    page.mouse.move(*xy(*a));page.mouse.down()
    if mid:
        page.mouse.move(*xy(462,469),steps=4);frames(160);snap('04-pull')
    page.mouse.move(*xy(*d),steps=4);page.mouse.up()
def expect(s):
    data=info();assert data['state']==s,(s,data)
sources=[(310,531),(881,530),(168,448),(1031,448),(128,630),(1058,630)]
glass=[(155,325),(378,325),(818,325),(1044,325)]
dress=(597,558)
frames(16)
if full:
    snap('02-field')
    button('sound');assert page.get_attribute('#sound','aria-pressed')=='false'
    button('sound');assert page.get_attribute('#sound','aria-pressed')=='true'
    tap(*sources[0]);expect('HELD');frames(250);snap('03-held')
    tap(362,754);expect('SPILL');frames(530);snap('05-spill')
    drag(sources[0],(362,754));expect('SPILL')
    frames(550,550);expect('SPILL')
    drag(sources[0],dress,True);expect('SEWN');frames(550,550)
    snap('06-sewn')
route={'train':[[2,3]]*3+[[4,1],[5,1],[4,1]],'all':[list(range(6)) for i in range(6)],'fan':[[0,2],[0,3],[1,3],[0,1],[0,1],[0,1]],'wings':[[0,1,2,4],[0,1],[0,1],[0,1,2,3],[0,1,3],[0,1,2,3,4,5]]}[mode]
for index,seq in enumerate(route+[range(4)]):
    assert int(info()['stop'])==index, info()
    for j in seq:
        if full and index==0 and j==0:continue
        src=(glass if index==6 else sources)[j]
        tap(*src)
        assert info()['state']=='HELD',(index,j,info())
        tap(*dress);expect('SEWN')
        if index==6 and j<3:assert page.is_disabled('#next')
        if full and index==6 and j==1:
            frames(570,570);snap('10-glass')
    assert not page.is_disabled('#next'),info()
    if full and index in (0,3,5,6):
        frames(550,565,478)
        snap({0:'07-garden',3:'08-zoo',5:'09-parade',6:'11-white'}[index])
    button('next')
    expect('WALK')
    frames(550,550,580)
    log(info())
    if index==2 and full:snap('08-zoo-entry')
frames(470,512,475)
expect('BALL_'+('WINGS' if mode=='all' else mode.upper()))
if mode=='all':assert (info()['colors'],info()['followers'])==('40','21')
snap('12-ball-'+mode)
drag((482,512),(676,630));frames(243)
button('restart');button('cancel');assert page.is_hidden('#confirm')
button('restart');button('again');expect('EXPLORE')
assert int(info()['colors'])==0 and not errors,errors
log('pass',mode)
b.close()
