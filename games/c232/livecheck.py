from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader'])
    page=browser.new_page(viewport=dict(width=1024,height=768),has_touch=True,is_mobile=True)
    errors=[]
    page.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
    page.on('pageerror',lambda e:errors.append(e.stack))
    page.set_default_timeout(210000)
    page.goto('http://127.0.0.1:4173/')
    def check():
        print(page.evaluate('''[clock,phase,count,cut,shards.length,people.filter(p=>p.crossed).length,
          renderer.info.render,renderer.getDrawingBufferSize(new T.Vector2()),sound]'''),flush=True)
    check()
    page.touchscreen.tap(903,48)
    page.wait_for_function('!sound',polling=200)
    page.touchscreen.tap(602,320)
    page.wait_for_function('count===1',polling=250)
    check()
    page.wait_for_function('count===1 && phase==="READY"',polling=250)
    check()
    assert page.evaluate('shards.length===8 && people.filter(p=>p.crossed).length===1')
    page.touchscreen.tap(975,46)
    page.wait_for_function('count===0',polling=250)
    check()
    print('errors',errors)
    assert not errors
    browser.close()
