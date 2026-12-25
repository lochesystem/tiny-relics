"""Exercise a local production build with Playwright. Run after npm run build."""
import json
import os
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from playwright.sync_api import sync_playwright


class Static(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass


def check(browser):
    errors = []
    tab = browser.new_page(viewport=dict(width=853, height=393), has_touch=True, is_mobile=True)
    tab.set_default_timeout(8000)
    tab.on('pageerror', lambda e: errors.append(str(e)))
    campaign = 'twin.tiny.v1'

    def state(s):
        tab.wait_for_selector('#ui[data-state="' + s + '"]', state='attached')

    def tap(a):
        tab.locator('[data-a="' + a + '"]:visible').first.tap()

    def start(flag=''):
        tab.goto(root + flag)
        tab.get_by_text('Pular', exact=False).first.click()
        state('intro')
        tap('menu')
        state('menu')

    def begin(n=0):
        tap('realms')
        state('realms')
        tap('land' + str(n))
        state('arsenal')
        tap('begin')

    def saved():
        return tab.evaluate('(key) => localStorage.getItem(key)', campaign)

    start()
    begin()
    state('invite')
    tap('noGuide')
    state('play')
    start()
    begin()
    state('play')
    assert tab.locator('#coach').is_hidden()
    tap('pause')
    before = saved()
    tap('help')
    tap('practice')
    tap('tryEvo')
    tap('tryFusion')
    assert 'Lâmina Celestial' in tab.locator('#ui').inner_text()
    tap('back')
    tap('back')
    state('pause')
    assert saved() == before
    tap('help')
    tap('toggleGuide')
    tap('back')
    tap('resume')
    state('play')
    print('Recusa, recarga, treino isolado e retomada OK')
    tap('pause')
    tab.evaluate('localStorage.clear()')
    start()
    begin()
    state('invite')
    tap('learn')
    tab.wait_for_selector('#coach:not([hidden])')
    tab.wait_for_timeout(1100)
    assert tab.locator('#time').inner_text() == '00:00'
    tab.keyboard.down('d')
    tab.wait_for_timeout(100)
    tab.keyboard.up('d')
    tab.wait_for_function("JSON.parse(localStorage['twin.tiny.v1.guide']).done.includes('move')")
    tab.keyboard.press('e')
    tab.wait_for_function("JSON.parse(localStorage['twin.tiny.v1.guide']).mode==='off'")
    assert tab.locator('#coach').is_hidden()
    tap('pause')
    before = saved()
    print('Convite, movimento, pausa do relógio e saída OK')
    start('?teste=mapas')
    tap('bossSelect')
    tap('land4')
    state('play')
    tap('pause')
    start('?teste=ceifador')
    tap('finalFight')
    state('play')
    tap('pause')
    assert before == saved()
    print('Perfis e confrontos isolados OK')
    for count in [1, 22, 23]:
        progress = dict(v=3, runs=1)
        if count > 1:
            progress.update(wins=2, forestWins=1, duneWins=1, iceWins=1, towerWins=1, soulWins=1,
                            sinos=31, duneElites=7, visitedDunes=True, kills=510, elites=4,
                            lv=26, best=901, cycles=count-22)
        tab.evaluate('([key,v])=>localStorage.setItem(key,v)', [campaign, json.dumps(progress)])
        start()
        tap('collection')
        assert tab.locator('.socket:not(.sealed)').count() == count
        for w,h in [(640,360),(853,393),(915,412),(1366,768),(1536,691),(390,844)]:
            tab.set_viewport_size(dict(width=w,height=h))
            tab.wait_for_timeout(220)
            issues = tab.evaluate("""async()=>{
              await document.fonts.ready
              const grid=document.querySelector('.armGrid'),sheet=document.querySelector('#sheet')
              const bad=[]
              for(const b of grid.children){
                b.click()
                if(b.offsetWidth<44||b.offsetHeight<44||sheet.scrollWidth>sheet.clientWidth+1||grid.scrollWidth>grid.clientWidth+1)bad.push(b.dataset.a)
                const parts=Array.from(sheet.children).map(el=>el.getBoundingClientRect())
                if(parts.some((p,i)=>i&&p.top<parts[i-1].bottom-1))bad.push("overlap")
              }
              return bad
            }""")
            assert not issues, (count,w,issues)
        tap('connections')
        tap('back')
        state('collection')
        assert tab.locator('[aria-pressed=true]').get_attribute('data-a')=='inspect22'
        tap('back')
        tab.set_viewport_size(dict(width=853,height=393))
        tap('realms')
        assert tab.evaluate("Array.from(document.querySelectorAll('.land')).every(b=>b.scrollHeight<=b.clientHeight+2)")
        print('Coleção e biomas OK',count)
    assert not errors,errors
    tab.close()


with ThreadingHTTPServer(('127.0.0.1',0),partial(Static,directory='dist')) as server, sync_playwright() as playwright:
    root='http://127.0.0.1:%d/'%server.server_port
    threading.Thread(target=server.serve_forever,daemon=True).start()
    browser=playwright.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--disable-gpu'])
    check(browser)
    browser.close()
    server.shutdown()
