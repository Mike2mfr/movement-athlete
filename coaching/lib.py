import json,datetime
from playwright.sync_api import sync_playwright
BK=open('/home/claude/pmc/bk.json').read()
class App:
    def __init__(s,p,file='index',when='2026-12-22T09:00:00',bk=BK,vp=(400,860),off=True,init=None,fold=True):
        s.b=p.chromium.launch(); s.c=s.b.new_context(viewport={'width':vp[0],'height':vp[1]},locale='en-GB',timezone_id='Europe/Paris'); s.g=s.c.new_page(); s.errs=[]; s.req=[]; s.fix=None
        s.g.on('pageerror',lambda e:s.errs.append(str(e))); s.g.on('console',lambda m:s.errs.append('console:'+m.text) if m.type=='error' else None)
        s.g.on('request',lambda r:s.req.append(r.url) if not r.url.startswith(('file:','data:','blob:')) else None)
        s.g.clock.install(time=datetime.datetime.fromisoformat(when+'+01:00'))
        if init: s.g.add_init_script(init)
        s.url='file:///home/claude/pmc/out/%s.html'%file; s.g.goto(s.url)
        if bk: s.g.evaluate("b=>localStorage.setItem('ma2-state-v1',b)",bk); s.g.reload()
        s.fold=fold; s.g.evaluate("f=>{if(f)V.fold=Object.assign({'tc-adjust':true,'pg-g-log':true,'pg-g-body':true,'pg-g-skill':true,'pg-g-plan':true},V.fold||{});V.tab='today';render()}",fold); 
        if off: s.c.set_offline(True)
    def ev(s,js,*a): return s.g.evaluate(js,*a)
    def act(s,sel): s.g.locator(sel).first.click(); 
    def pmc(s,act,extra=''): s.g.locator(f'[data-pmc="{act}"]{extra}').first.click()
    def reload(s):
        s.g.reload()
        if s.fold: s.ev("()=>{V.fold=Object.assign({'tc-adjust':true,'pg-g-log':true,'pg-g-body':true,'pg-g-skill':true,'pg-g-plan':true},V.fold||{});render()}")
        if s.fix: s.ev(s.fix)
    def close(s): s.b.close()
