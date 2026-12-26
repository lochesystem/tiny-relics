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

    def resize(size):
        # Chromium cannot resize a fullscreen window through the test protocol.
        if tab.evaluate('!!document.fullscreenElement'):
            tab.evaluate('document.exitFullscreen()')
            tab.wait_for_timeout(180)
        tab.set_viewport_size(size)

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
    tap('settings')
    state('settings')
    slider = tab.locator('[data-a="set0"]')
    tab.keyboard.press("ArrowRight")
    assert slider.input_value() == "41"
    bounds = slider.bounding_box()
    tab.touchscreen.tap(bounds["x"] + bounds["width"]*.72, bounds["y"]+bounds["height"]/2)
    value = int(slider.input_value())
    assert 65 <= value <= 80, value
    tap('set4')
    assert tab.locator('[data-a="set4"]').get_attribute('aria-checked')=='false'
    tap('pad')
    tap('back')
    state('settings')
    tap('back')
    start()
    tap('settings')
    assert int(slider.input_value())==value
    assert tab.locator('[data-a="set4"]').get_attribute('aria-checked')=='false'
    tap('back')
    tap('help')
    state('field')
    tap('manual')
    for i in range(9):
        tap('lesson'+str(i))
        state('lesson')
        if i in (3,4):
            assert tab.locator('.formula canvas').count()==3
            tap('practice')
            tap('back')
            state('lesson')
        tap('back')
        state('help')
    for screen in ['help','settings']:
        if screen=='settings':
            tap('back')
            tap('settings')
        for w,h in [(320,568),(390,844),(640,360),(853,393),(1366,768)]:
            resize(dict(width=w,height=h))
            assert tab.evaluate("""()=>Array.from(document.querySelectorAll('.folio button,.folioBody')).every(el=>el.scrollWidth<=el.clientWidth+1)"""),(w,h,screen)
    resize(dict(width=853,height=393))
    tab.evaluate("localStorage.clear()")
    print('Guia, treino, som e opções persistentes OK')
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
    state('field')
    tap('manual')
    tap('practice')
    tap('tryEvo')
    tap('tryFusion')
    assert 'Lâmina Celestial' in tab.locator('#ui').inner_text()
    tap('back')
    tap('back')
    state('pause')
    assert saved() == before
    tap('help')
    state('field')
    tap('manual')
    tap('toggleGuide')
    tap('back')
    tap('resume')
    state('play')
    print('Recusa, recarga, treino isolado e retomada OK')
    original_size = tab.viewport_size
    for w,h in [(320,568),(360,708),(390,844),(430,932),(768,1024),(853,393)]:
        resize(dict(width=w,height=h))
        tab.wait_for_timeout(120)
        issues=tab.evaluate("""()=>{
          const head=document.querySelector('#hud header')
          const els=['health','level','time','kills'].map(k=>document.getElementById(k))
          const orig=els.map(e=>e.textContent), bad=[]
          try {
            for(const sample of [['♥ 122/122','Nv. 3','00:43','⚔ 42'],['♥ 999/999','Nv. 100','120:59','⚔ 123456']]){
              els.forEach((e,i)=>e.textContent=sample[i])
              const rects=[...els,head.querySelector('button'),document.getElementById('mainWeapon')].map(e=>e.getBoundingClientRect())
              if(innerWidth<innerHeight&&(head.offsetHeight>48||rects[4].width<44||rects[4].height<44))bad.push('header')
              els.forEach((e,i)=>{
                if(!rects[i].width||rects[i].height>parseFloat(getComputedStyle(e).lineHeight)+1||e.scrollWidth>e.clientWidth+1)bad.push(e.id)
              })
              rects.forEach((r,i)=>{
                if(r.left<0||r.right>innerWidth+1||rects.slice(0,i).some(a=>a.left<r.right&&a.right>r.left&&a.top<r.bottom&&a.bottom>r.top))bad.push(i)
              })
            }
          } finally {els.forEach((e,i)=>e.textContent=orig[i])}
          return bad
        }""")
        assert not issues,(w,h,issues)
    resize(original_size)
    print('HUD em retrato e paisagem OK')
    tap('pause')
    tab.evaluate('localStorage.clear()')
    start()
    begin()
    state('invite')
    tap('learn')
    state('field')
    before=saved()
    for step in range(12):
        tab.wait_for_selector(f'#ui[data-step="{step}"]')
        assert saved()==before
        if step in (3,5,7,8,10,11):
            tap('fieldNext')
        else:
            tab.wait_for_selector('#fieldPointer:not([hidden])')
            direction = tab.evaluate("parseFloat(document.getElementById('fieldPointer').style.left)>50?'d':'a'")
            tab.keyboard.down(direction)
            tab.wait_for_function("step=>document.querySelector('#ui').dataset.step!==step",arg=str(step))
            tab.keyboard.up(direction)
    state('play')
    assert tab.evaluate("JSON.parse(localStorage['twin.tiny.v1.guide']).mode==='off'")
    tap('pause')
    before = saved()
    print('Treino de campo completo e campanha isolada OK')
    start('?teste=mapas')
    # Opening the biome grid must never allocate a full terrain canvas.
    tab.evaluate("""()=>{
      window.levelCanvases=0
      const get=HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext=function(...args){
        if(this.width===1080 && this.height===1440) window.levelCanvases++
        return get.apply(this,args)
      }
    }""")
    tap('realms')
    state('realms')
    tab.wait_for_function("""()=>{
      const cards=[...document.querySelectorAll('.landscape canvas')]
      return cards.length===5 && cards.every(c=>c.getContext('2d').getImageData(100,32,1,1).data[3]===255)
    }""")
    assert tab.evaluate('levelCanvases')==0
    # Submit and cancel in one task, before background preparation can finish.
    tab.evaluate("""()=>{
      document.querySelector('[data-a=land2]').click()
      document.querySelector('[data-a=begin]').click()
      document.querySelector('[data-a=back]').click()
    }""")
    state('realms')
    tab.wait_for_timeout(500)
    state('realms')
    tap('land2')
    tap('begin')
    state('play')
    print('Miniaturas, cancelamento e retomada das Dunas OK')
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
            resize(dict(width=w,height=h))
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
        resize(dict(width=853,height=393))
        tap('realms')
        assert tab.evaluate("Array.from(document.querySelectorAll('.land')).every(b=>b.scrollHeight<=b.clientHeight+2)")
        print('Coleção e biomas OK',count)
    before = saved()
    for flag in ['mapas','ceifador']:
        start('?teste='+flag)
        tap('realms')
        tap('land0')
        tap('party')
        assert tab.locator('.recruit').count()==7
        for w,h in [(320,568),(390,844),(1536,691),(1366,768),(853,393)]:
            resize(dict(width=w,height=h))
            tab.wait_for_timeout(200)
            tap('recruit5')
            tap('goals')
            assert tab.evaluate("Array.from(document.querySelectorAll('.recruit,.partyFoot .btn')).every(el=>el.scrollWidth<=el.clientWidth+2 && el.getBoundingClientRect().bottom<=innerHeight+1)"), (flag,w,h)
            tap('goals')
        tap('recruit6')
        tap('tryHero')
        state('tryout')
        tab.keyboard.down('d')
        tab.wait_for_timeout(380)
        tab.keyboard.up('d')
        tab.wait_for_function("document.getElementById('tInstruction').textContent.includes('acertou')")
        tap('back')
        tap('acceptHero')
        tap('begin')
        state('play')
        tap('pause')
        tap('bag')
        assert saved()==before
        start('?teste='+flag)
        tap('realms')
        tap('land0')
        assert 'Herdeiro' in tab.locator('.heroBar').inner_text()
        assert saved()==before
    tab.evaluate('(key)=>localStorage.removeItem(key)',campaign)
    start()
    tap('realms')
    tap('land0')
    tap('party')
    assert tab.locator('.recruit').count()==6
    tap('recruit1')
    assert not tab.locator('[data-a="acceptHero"]').count()
    clean=saved()
    tap('tryHero')
    state('tryout')
    tap('back')
    assert saved()==clean
    print('Heróis, treino e isolamento OK')

    def pad(button=None, axes=(0,0)):
        tab.evaluate("""async ([button,axes])=>{
          const buttons=Array.from({length:17},(_,i)=>({pressed:i===button,value:+(i===button)}))
          const pad={connected:true,buttons,axes}
          Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[pad]})
          const frame=()=>new Promise(requestAnimationFrame)
          await frame();await frame()
          pad.axes=[0,0]
          if(button!==null)buttons[button]={pressed:false,value:0}
          await frame();await frame()
        }""",[button,axes])

    def focused(expected):
        actual=tab.locator('#ui .focus').evaluate_all('(els)=>els.map(e=>e.dataset.a)')
        assert actual==[expected],(actual,expected)

    def columns(selector):
        return tab.locator(selector).evaluate("""e=>getComputedStyle(e).gridTemplateColumns.split(' ').length""")

    pad(0)
    state('party')
    focused('recruit1')
    assert saved()==clean
    tab.evaluate("localStorage.removeItem('twin.tiny.validacao.mapas')")
    start('?teste=mapas')
    if tab.evaluate('document.fullscreenEnabled'):
        tab.wait_for_function('!!document.fullscreenElement')
    tap('book')
    for w,h in [(853,393),(360,708)]:
        resize(dict(width=w,height=h))
        tab.wait_for_timeout(160)
        cols=columns('.shelf')
        pad(13)
        focused('entry'+str(cols))
        pad(15)
        focused('entry'+str(cols+1))
        pad(12)
        focused('entry1')
        pad(14)
        focused('entry0')
        pad(axes=(.62,.78))
        focused('entry'+str(cols))
        pad(axes=(0,-1))
        focused('entry0')
        assert tab.locator('.shelf .picked').get_attribute('data-a')=='entry0'
    pad(5)
    focused('entry0')
    pad(4)
    pad(1)
    state('menu')
    resize(dict(width=853,height=393))
    tap('collection')
    pad(13)
    focused('inspect'+str(columns('.armGrid')))
    pad(12)
    focused('inspect0')
    pad(0)
    state('connections')
    focused('back')
    recipes=tab.locator('.recipeList')
    def position():
        return recipes.evaluate('el=>el.scrollTop')
    assert position()==0 and recipes.evaluate('el=>el.scrollHeight>el.clientHeight')
    button=tab.locator('[data-a="back"]').first
    tab.wait_for_timeout(240)
    top=button.bounding_box()['y']
    pad(axes=(0,0,0,.1))
    assert position()==0
    pad(axes=(0,0,0,1))
    assert position()>0
    focused('back')
    assert abs(button.bounding_box()['y']-top)<1
    recipes.evaluate('el=>el.scrollTop=el.scrollHeight')
    bottom=position()
    pad(axes=(0,0,0,-1))
    assert position()<bottom
    focused('back')
    tab.keyboard.press('ArrowUp')
    assert position()<bottom
    print('Receitas e rolagem independente OK')
    tap('back')
    tap('back')
    tap('realms')
    pad(13)
    focused('land3')
    pad(12)
    focused('land0')
    pad(0)
    state('arsenal')
    pad(12)
    focused('w0')
    pad(13)
    focused('w'+str(columns('.weapons')))
    pad(12)
    focused('w0')
    pad(14)
    focused('party')
    pad(0)
    state('party')
    pad(13)
    focused('recruit3')
    pad(12)
    focused('recruit0')
    pad(15)
    pad(15)
    focused('recruit2')
    pad(13)
    focused('recruit5')
    pad(0)
    state('arsenal')
    assert 'Amaldiçoado' in tab.locator('.heroBar').inner_text()
    assert tab.evaluate("JSON.parse(localStorage['twin.tiny.validacao.mapas']).hero")==5
    tap('party')
    pad(12)
    focused('recruit2')
    pad(0)
    state('arsenal')
    assert 'Feiticeira' in tab.locator('.heroBar').inner_text()
    print('A confirma diretamente o herói destacado OK')

    if tab.evaluate('document.fullscreenEnabled'):
        assert not tab.evaluate('!!document.fullscreenElement')
        tap('begin')
        state('play')
        tab.wait_for_function('!!document.fullscreenElement')
        print('Tela cheia no início e na partida OK')
    print('Direcional, analógico, páginas e confirmação OK')

    assert not errors,errors
    tab.close()


with ThreadingHTTPServer(('127.0.0.1',0),partial(Static,directory='dist')) as server, sync_playwright() as playwright:
    root='http://127.0.0.1:%d/'%server.server_port
    threading.Thread(target=server.serve_forever,daemon=True).start()
    browser=playwright.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--disable-gpu'])
    check(browser)
    browser.close()
    server.shutdown()
