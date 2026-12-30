"""Playwright check against a local server hosting this directory on port 4173."""
from playwright.sync_api import sync_playwright
from time import monotonic
import sys
import math

start=monotonic()
def say(*a):
    print(round(monotonic()-start,2),*a,flush=True)
def touch(kind,x=0,y=0):
    pt=[] if kind=='End' else [dict(x=x,y=y,id=11,force=1)]
    session.send('Input.dispatchTouchEvent',dict(type='touch'+kind,touchPoints=pt))
def drag(x0,y0,x,y,mid=None):
    touch('Start',x0,y0)
    touch('Move',x,y)
    if mid:
        page.wait_for_function('gesture && gesture.mode === "aim"',polling=30)
        mid()
    touch('End')
    page.wait_for_function('!gesture', polling=30)
def wait(t):
    page.evaluate('(s)=>advance(s)',t)
def shot(name):
    if '--shots' not in sys.argv: return
    page.evaluate('renderer.render(scene,camera)')
    page.screenshot(path='shots/'+name+'.png',timeout=60000)
    say(name,page.evaluate('renderer.info.render'))
def trace():
    return page.evaluate('''() => ({
      count,phase,result,cut,
      camera:camera.position.toArray(), source, person:active?.i,
      shards:shards.length, crossed:people.filter(p=>p.crossed).length,
      sides:stars.map(p=>p.d), tilt:island(source||1).angle, gap, slip,
      scale, crowd:islands.map(o=>people.filter(p=>p.role==="guest" && p.d===o.d).length),
      flight:!!flight, joined:!!joined.parent, broken:brokenHearts.filter(m=>m.parent).length
    })''')
def replay_round():
    page.touchscreen.tap(1141,53)
    page.wait_for_function('count === 0 && phase === "READY"',polling=30)
def test():
    wait(0.4)
    shot('04-ready')
    wait(.99)
    shot('05-gesture')
    seq=[(522,280,658,539),(632,257,488,548),(543,320,553,552),(699,338,619,525),(662,275,737,531)]
    for branch,(lastx,res) in enumerate([(597,'APART'),(464,'TOGETHER_RIGHT'),(730,'TOGETHER_LEFT')]):
        if branch: replay_round()
        assert trace()['count']==0
        for j,values in enumerate(seq+[(597,260,lastx,562)]):
            def held():
                wait(.21)
                if branch==0 and j==0: shot('06-aim')
            drag(*values,held)
            st=trace()
            assert st['phase']=='OPEN' and st['count']==j+1,st
            if j==5:
                front=1.92*(lastx-597)/(.21*834)
                assert -1.92<=front<=1.92 and math.isclose(front,st['cut']['front'],abs_tol=1e-5)
                assert st['cut']['rear']==0
            events=[st['phase']]
            k=0
            while k<300:
                # Stop at the first change of phase, or the leap capture frame.
                k=page.evaluate('''([k,limit])=>{
                  const before=phase;
                  do {advance(1/60); k++;} while(phase===before && k<limit);
                  return k;
                }''',[k,56 if k<56 else 66 if k<66 else 300])
                st=trace()
                if st['phase']!=events[-1]:
                    events.append(st['phase'])
                    if j in (0,5): say(k,st)
                    if st['phase']=='SLIDE': assert st['tilt']>.043
                    if st['phase']=='FLY': assert st['slip']>=.346 and st['flight']
                if not branch and j==0 and k==56:shot('07-leap')
                if not branch and j==0 and k==66:shot('07b-air')
                if st['phase'] in ['READY','FINISH']: break
            assert events[:3]==['OPEN','SLIDE','FLY'] and events[-1] in ['READY','FINISH'],events
            assert st['shards']==8*(j+1) and st['crossed']==j+1
            assert st['crowd'][0]+st['crowd'][1]==12
            if branch==0 or j==5:say(j+1,values,st)
            wait(.35)
            if not branch and j==4:shot('08-giant')
        assert st['result']==res,st
        assert st['sides']==[[-1,1],[1,1],[-1,-1]][branch]
        assert st['crowd']==[[8,4],[6,6],[8,4]][branch]
        assert st['joined']==(branch!=0) and st['broken']==(2 if branch==0 else 0)
        shot('09-'+res)
        wait(9)
        assert trace()['result']==res
        drag(672,439,406,543)
        wait(.66)
        assert trace()['result']==res and trace()['camera']!=st['camera']
        if branch==1:shot('10-inspect')
    replay_round()
    wait(.1)
    page.touchscreen.tap(492,383)
    page.wait_for_function('count === 1',polling=30)
    wait(3.9)
    assert trace()['phase']=='READY' and trace()['count']==1,trace()
    say('tap',trace())
    say('errors',errors)
    assert not errors
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader'])
    page=browser.new_page(viewport=dict(width=1194,height=834),has_touch=True,is_mobile=True)
    errors=[]
    page.on('console',lambda msg:errors.append(msg.text) if msg.type=='error' else None)
    page.on('pageerror',lambda e:errors.append(e.stack))
    page.add_init_script('window.requestAnimationFrame=()=>0')
    session=page.context.new_cdp_session(page)
    page.goto('http://127.0.0.1:4173/')
    test()
    browser.close()
