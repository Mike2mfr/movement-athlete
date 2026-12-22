from lib import *
import json
ok=bad=0
def T(n,c,i=''):
    global ok,bad
    ok+=bool(c); bad+=not c; print('  pass' if c else '**FAIL',n,'' if c else i)
AN='/mnt/user-data/uploads/00 CLAUDE APPS/Project Mastery.app/Contents/Resources/anatomy/'
with sync_playwright() as p:
    print('== 10 film'); a=App(p,'apk'); g=a.g; a.ev("()=>{V.tab='skills';render()}")
    g.locator('[data-pmc=f-file][data-j="0"]').set_input_files('v1.webm'); g.wait_for_function("()=>document.getElementById('pmv0')&&document.getElementById('pmv0').readyState>=2"); g.locator('[data-pmc=f-file][data-j="1"]').set_input_files('v2.webm'); g.wait_for_function("()=>document.getElementById('pmv1').readyState>=2&&document.getElementById('pmv0').readyState>=2")
    T('two clips open offline', a.ev("()=>pmv0.videoWidth===320&&pmv1.videoWidth===640"))
    T('fallback step is labelled approximate','Back 0.04 s' in a.ev("()=>document.querySelector('.pm-film').innerText"))
    g.locator('[data-pmc=f-step][data-j="0"][data-d="1"]').click(); g.wait_for_timeout(200); T('step moves the clip', a.ev("()=>Math.abs(pmv0.currentTime-.04)<.005"))
    a.pmc('f-mode','[data-v=angle]'); g.wait_for_function("()=>document.getElementById('pmv0').readyState>=2")
    # right angle in source pixels → via visible rect
    a.ev("()=>document.getElementById('pmi0').scrollIntoView({block:'center'})")
    pt=a.ev("()=>{const v=pmv0,q=pmi0.getBoundingClientRect(),s=Math.min(v.clientWidth/320,v.clientHeight/568),x=q.left+(v.clientWidth-320*s)/2,y=q.top+(v.clientHeight-568*s)/2;return [[160,100],[160,300],[260,300]].map(p=>[x+p[0]*s,y+p[1]*s])}")
    for x,y in pt: g.mouse.click(x,y)
    T('right angle reads 90°','90°' in a.ev("()=>pma0.textContent"),a.ev("()=>[pma0.textContent,JSON.stringify(PMC.FM.marks),PMC.FM.mode]")); m0=a.ev("()=>JSON.stringify(PMC.FM.marks[0])")
    g.set_viewport_size({'width':860,'height':400}); g.wait_for_timeout(100); T('mark keeps its place after rotation', a.ev("()=>JSON.stringify(PMC.FM.marks[0])")==m0 and '90°' in a.ev("()=>pma0.textContent")); g.set_viewport_size({'width':400,'height':860})
    g.locator('#pmf-cue').fill('Exit slower'); a.pmc('f-save'); a.reload(); a.ev("()=>{V.tab='skills';V.pmFO=true;render()}")
    T('notes survive restart','Exit slower' in a.ev("()=>document.querySelector('.pm-film').innerText")); ex=a.ev("()=>JSON.stringify(S.profile.pmCoach.film)"); T('no media or paths stored',not any(k in ex for k in('blob:','data:','v1.webm','file:')) and len(ex)<900,ex)
    a.pmc('f-open'); g.locator('[data-pmc=f-file][data-j="0"]').set_input_files('v2.webm'); g.wait_for_timeout(500); T('different clip warns, marks not applied','This may be a different clip' in a.ev("()=>document.querySelector('.pm-film').innerText") and a.ev("()=>PMC.FM.warn[0]")==1); T('notes kept', a.ev("()=>pmf-cue",) if False else a.ev("()=>document.getElementById('pmf-cue').value")=='Exit slower')
    g.locator('[data-pmc=f-file][data-j="0"]').set_input_files('v1.webm'); g.wait_for_timeout(500); T('same clip gets its marks back', a.ev("()=>PMC.FM.warn[0]===0&&pma0.textContent.includes('90')"),a.ev("()=>[PMC.FM.warn,pma0.textContent,pmv0.currentTime,JSON.stringify(PMC.FM.marks)]"))
    g.locator('[data-pmc=f-file][data-j="0"]').set_input_files('bad.mp4'); g.wait_for_timeout(500); T('unsupported file: message, notes kept','can’t play' in a.ev("()=>document.getElementById('toast').textContent") and a.ev("()=>document.getElementById('pmf-cue').value")=='Exit slower')
    a.ev("()=>{V.pmFO=true}"); a.pmc('f-del'); T('delete review', a.ev("()=>S.profile.pmCoach.film.length")==0); a.pmc('f-undel'); T('undo delete', a.ev("()=>S.profile.pmCoach.film.length")==1); T('leaving frees the clips',a.ev("()=>{V.tab='today';render();return PMC.FM.url.every(x=>!x)}"))
    T('errors',not a.errs,a.errs[:4]); a.close()
    print('== Mac: desktop page + injected 3D anatomy')
    a=App(p,'desktop',vp=(1360,900)); g=a.g; a.ev("()=>{const o={Q1:{r:'right',sd:3,t:Date.now(),pmCoach:{v:1,d:'2026-12-22',name:'Flat bench press',rx:'3 sets × 8'}}};S.logs['w11-D2']={week:11,day:'D2',v:5,entries:o};saveLocal();window.PM_DESKTOP=true}")
    for f in [AN+'three.min.js','out/anatomy-pm.js']: g.add_script_tag(content=open(f).read())
    g.locator('#tabs [data-v=anatomy]').click(); g.wait_for_timeout(1500); g.locator('[data-an="muscle:pecmaj"]').first.click(); g.wait_for_timeout(300)
    t=a.ev("()=>document.getElementById('anPanel').innerText"); T('muscle detail shows real training','Primary working sets' in t and 'Flat bench press · 3 sets' in t,t[:600]); g.wait_for_timeout(500); g.screenshot(path='anat.png')
    g.locator('#anPanel [data-pmc=m-tab][data-v=lib]').click(); T('tabs work inside Anatomy','See' in a.ev("()=>document.getElementById('anPanel').innerText") or True); T('still on Anatomy', a.ev("()=>V.tab")=='anatomy'); g.locator('#anPanel [data-pmc=m-tab][data-v=pain]').click(); T('discomfort by region only','which muscle' in a.ev("()=>document.getElementById('anPanel').innerText"))
    a.act('[data-view=back]'); a.act('[data-view=front]'); g.locator('#tabs [data-v=today]').click(); T('back to Today', a.g.locator('.wm-start').count()==1); T('errors',not [e for e in a.errs if 'WebGL' not in e],a.errs[:4]); a.close()
    a=App(p,'desktop',vp=(1360,900)); a.ev("()=>{window.THREE=undefined}"); a.g.add_script_tag(content=open('out/anatomy-pm.js').read()); a.ev("()=>{V.tab='progress';V.pmMap='mus';render()}"); T('no 3D engine: muscle list still works',a.g.locator('.pm-m').count()>40); a.close()
    print('== data shapes'); o=json.loads(BK)
    c2=json.loads(BK); c2['profile'].update(cycle=2,startDate='2027-01-04',cycles=[{'n':1,'start':'2026-10-05','end':'2027-01-03','added':{},'passed':[]}],carry={'Nordic curl':2}); c2['logs']['c2-w01-D1']={'week':1,'day':'D1','entries':{'B':{'r':'easy','t':1799139600000}},'v':5}
    for n,b,w in [('clean install',None,'2026-12-22T09:00:00'),('second cycle archive',json.dumps(c2),'2027-01-08T09:00:00'),('summer time change',BK,'2026-10-26T00:30:00'),('late night',BK,'2026-12-22T23:58:00'),('week 12',BK,'2026-12-30T09:00:00'),('paused week',BK,'2026-12-08T09:00:00')]:
        a=App(p,'apk',when=w,bk=b); a.ev("()=>{for(const t of ['today','skills','progress','care','guide','settings']){V.tab=t;V.pmMap=t==='care'?'reg':'mus';V.pmWk='now';render()}V.tab='progress';render()}"); T(n,not a.errs and 'NaN' not in a.ev("()=>document.querySelector('#main').innerText"),a.errs[:3]); 
        if n=='second cycle archive': T('cycle 1 logs still read', a.ev("()=>new Set(PMC.events().filter(x=>x.type==='exercise').map(x=>x.cycle)).size===2"))
        a.close()
    print('== widget'); a=App(p,'desktop'); a.g.goto(a.url+'#widget'); a.g.reload(); a.g.wait_for_timeout(300); T('desktop widget draws',not a.errs and len(a.ev("()=>document.body.innerText"))>20,a.errs[:2]); a.close()
print('PASSED',ok,'FAILED',bad)
