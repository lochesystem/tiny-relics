"""Generate Tiny Relics 0.9.0 visual checks against a local Vite showcase.

Run npm run dev -- --mode showcase --port 5197 --strictPort first.
CHROMIUM=/path/to/chromium python tools/check-art.py /tmp/boards
"""
import base64
import os
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

out = Path(sys.argv[1])
out.mkdir(parents=True, exist_ok=True)
script = Path(__file__).with_name('check-art.js').read_text()
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM'), args=['--disable-gpu'])
    page = browser.new_page(viewport={'width': 853, 'height': 393}, service_workers='block')
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))

    def inject(route):
        response = route.fetch()
        source = response.text().split('//# sourceMappingURL')[0]
        tick = 'function tick(g, dt) {'
        assert tick in source
        source = source.replace(tick, tick + ' if(window.capturing)return;')
        route.fulfill(response=response, body=source+'\n'+script)

    page.route('**/src/main.ts*', inject)
    page.goto('http://127.0.0.1:5197/')
    page.wait_for_function('window.ready?.()')
    page.evaluate("""async()=>{window.capturing=true;await document.fonts.load('bold 16px "Pixelify Sans"');await window.libs()}""")

    def save(name, url):
        (out / f'{name}.png').write_bytes(base64.b64decode(url.split(',')[1]))

    for name in ['guards','archers','align9','contacts','stress9','roster','perks9']:
        save(name,page.evaluate('window.'+name+'()'))
    for i in range(7):
        save(f'board{i}',page.evaluate('i=>more9(i)',i))
    for i in range(97):
        n, url = page.evaluate('i=>study9(i)',i)
        if i>=68:
            assert n>0, i
        save(f'test{i}',url)
    assert not errors, errors
    browser.close()
    print('97 sequências e 14 pranchas OK')
