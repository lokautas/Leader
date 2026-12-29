"""Run from the root with Python Playwright and CHROMIUM set to a browser path."""
from pathlib import Path
import mimetypes, os
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright

root = Path.cwd()
key = 'valdoria-alpha-0.1-save'

def local(route):
    path = (root / urlparse(route.request.url).path.lstrip('/')).resolve()
    if not path.is_relative_to(root) or not path.is_file():
        route.abort()
        return
    route.fulfill(body=path.read_bytes(), content_type=mimetypes.guess_type(path)[0])

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM'), args=['--no-sandbox'])
    for width in [320, 360, 412]:
        page = browser.new_page(viewport={'width': width, 'height': 800}, is_mobile=True, has_touch=True)
        page.set_default_timeout(4000)
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.route('**/*', local)
        page.add_init_script("""Object.defineProperty(navigator,'clipboard',{value:{
            writeText: async text=>{if(innerWidth===320)throw Error('denied');window.copied=text}
        }})""")
        page.goto('https://game.test/index.html')
        page.click('#new')
        page.locator('.ceremony .primary').click()
        def state():
            return page.evaluate('key=>JSON.parse(localStorage.getItem(key))',key)
        assert state()['runLog']==dict(count=0,last=[])
        saved = dict(card='election',month=48,stats={'popularity':40},inauguration=False,
                     briefingsUsed=0,filings={'0':True})
        if width != 320:
            saved['runLog']=dict(count=3,last=['Earlier decision','Second','Third'])
        page.evaluate('([k,s])=>localStorage.setItem(k,JSON.stringify(s))',[key,saved])
        page.reload()
        page.click('#resume')
        page.click('.briefing')
        page.locator('.options .choice').first.click()
        page.click('.recap summary')
        text=page.inner_text('.recap-text')
        assert 'Briefings · 1' in text and '4y 0m' in text and 'Earlier decision' not in text
        assert ('Decisions since update · 1' if width==320 else 'Decisions · 4') in text
        page.click('.recap button')
        if width==320:
            assert 'selected text' in page.inner_text('.recap-status')
        else:
            assert page.evaluate('window.copied')==text
        assert page.evaluate('document.body.scrollWidth <= innerWidth')
        page.reload()
        page.click('#resume')
        page.click('.ceremony .primary')
        page.click('#archive')
        page.get_by_role('button',name='History').click()
        page.click('#records .recap summary')
        assert page.inner_text('#records .recap-text')==text
        page.click('#records .recap button')
        page.press('body','Escape')
        page.click('.ceremony .primary')
        assert state()['runLog']==dict(count=0,last=[])
        assert state()['briefingsUsed']==0
        assert not errors, errors
        print(width, 'PASS recap, clipboard, persistence, archive, counter reset')
        page.close()
    browser.close()
