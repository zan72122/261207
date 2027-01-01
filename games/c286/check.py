"""Short check with the browser's own frame clock and a continuous touch drag."""
from playwright.sync_api import sync_playwright
from shutil import which

with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path=which("chromium"),
        args=["--enable-unsafe-swiftshader", "--use-angle=swiftshader"])
    page = browser.new_page(viewport={"width":1194, "height":834}, has_touch=True)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto("http://127.0.0.1:3016/")
    page.wait_for_function("document.querySelector('canvas').width >= 1194")
    page.wait_for_function("!document.querySelector('#guide').hidden",timeout=90000)
    page.screenshot(path="shots/02b-guide.png", timeout=90000)
    touch = page.context.new_cdp_session(page)
    def event(action, points):
        touch.send("Input.dispatchTouchEvent", {"type":action, "touchPoints":[
            {"x":x,"y":y,"id":1} for x,y in points]})
    event("touchStart", [(310,531)])
    for pt in [(342,505),(421,482),(515,519),(597,558)]:
        event("touchMove", [pt])
    event("touchEnd", [])
    def data():
        return page.evaluate("({...document.querySelector('canvas').dataset})")
    assert data()["state"]=="SEWN" and data()["followers"]=="1", data()
    assert page.is_disabled("#next")
    page.touchscreen.tap(881,530)
    page.touchscreen.tap(597,558)
    assert data()["followers"]=="2" and page.is_enabled("#next"), data()
    print(browser.version, data(), errors, flush=True)
    assert not errors
    browser.close()
