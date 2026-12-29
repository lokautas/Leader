from playwright.sync_api import sync_playwright
from pathlib import Path
from urllib.parse import urlparse
import mimetypes,sys,zipfile
apk=zipfile.ZipFile(sys.argv[1]) if len(sys.argv)>1 else None
errors=[]
def local(route):
 name=urlparse(route.request.url).path[1:]
 try:
  data=apk.read(name) if apk else Path(name[7:]).read_bytes()
  route.fulfill(body=data,content_type=mimetypes.guess_type(name)[0] or 'application/octet-stream')
 except Exception as e:
  errors.append(str(e));route.abort()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=__import__('os').getenv('CHROMIUM'),args=['--no-sandbox','--disable-gpu'])
 for width in [360,412]:
  p=b.new_page(viewport={'width':width,'height':800},is_mobile=True,has_touch=True)
  p.set_default_timeout(3000)
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.route('**/*',local)
  p.add_init_script("window.MandateRewards={postMessage:s=>window.requested=s}")
  p.add_init_script("""window.played=[];
  document.addEventListener('playing',event=>window.played.push(event.target.src.split('/').pop()),true);
  const original=HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play=function(){
   this.addEventListener('playing',()=>window.played.push(this.src.split('/').pop()),{once:true});
   return original.call(this);
  }""")
  p.goto('https://appassets.androidplatform.net/assets/index.html')
  assert '0.26.0' in p.inner_text('body'),errors
  keys=['music','effects','ambience']
  assert all(p.is_checked('#'+k) for k in keys)
  p.click('#new')
  p.wait_for_function("played.includes('office.mp3')")
  assert 'TAKE THE OATH' in p.inner_text('#scene'),errors
  key='valdoria-alpha-0.1-save'
  def state():return p.evaluate('k=>JSON.parse(localStorage.getItem(k))',key)
  def seed(card,stats={},war=False,used=0):
   p.evaluate('([k,s])=>localStorage.setItem(k,JSON.stringify(s))',[key,dict(card=card,month=3,atWar=war,stats=stats,briefingsUsed=used,inauguration=False,filings={'0':True})])
   p.reload();p.click('#resume')
  seed('war',{'military':36})
  p.wait_for_function("played.includes('bed-war.mp3')")
  p.click('.briefing');assert state()['briefingsUsed']==1
  p.locator('.options .choice').nth(1).click()
  assert state()['stats']['military']==16,state()
  assert state()['card']=='truce',state()
  seed('war',{'military':35},used=1)

  for status in ['closed','unavailable','earned']:
   p.click('.briefing');p.click('#modal-content button')
   assert p.evaluate("window.requested")=='briefing'
   p.evaluate("s=>MandateRewards.onmessage({data:s})",status)
   if status!='earned':
    assert not state()['briefing'] and state()['briefingsUsed']==1
    p.click('#close-modal')
  assert 'Foreign Occupation' in p.inner_text('#scene')
  assert state()['briefingsUsed']==2
  p.reload();p.click('#resume');assert 'Foreign Occupation' in p.inner_text('#scene')
  p.locator('.options .choice').nth(1).click()
  assert state()['stats']['military']==15,state()
  assert state()['ending'].startswith('Foreign occupation')
  assert 'Foreign Occupation' in p.inner_text('#scene')
  p.wait_for_function("document.querySelector('.moment').naturalWidth>0")
  assert p.evaluate("document.body.scrollWidth <= innerWidth")
  p.click('#archive');assert 'Foreign Occupation' in p.inner_text('#records')
  p.evaluate('mandateBack()');p.evaluate('mandateBack()');assert p.is_visible('#home')
  p.click('#home [data-access]')
  for k in ['ambience','effects','music']: p.uncheck('#'+k)
  p.click('#done');p.reload()
  assert all(not p.is_checked('#'+k) for k in keys)
  assert state()['ending'].startswith('Foreign occupation')
  p.evaluate("localStorage.setItem('valdoria-access-v1',JSON.stringify({music:false,large:true}))")
  p.reload()
  assert not p.is_checked('#music') and p.is_checked('#effects') and p.is_checked('#ambience') and p.is_checked('#large')
  assert not errors,errors
  print(width,'PASS first launch, ad bridge (mocked), reward cancellation, retry, save, occupation, archive and back')
  p.close()
