import sys
from lib import *
ok=bad=0
def T(n,c,i=''):
    global ok,bad
    ok+=bool(c); bad+=not c; print('  pass' if c else '**FAIL',n,'' if c else i)
TRIP="()=>{S.profile.trip={from:'2026-12-19',to:'2027-01-02'};saveLocal();PMC.tick++;V.tv=null;V.rest=null;V.week=11;V.dayIdx=1;V.tab='today';V.open=null;render()}"
KIDS="()=>[...document.querySelectorAll('#main>*')].filter(e=>e.offsetHeight).map(e=>e.dataset.fk||e.id||e.className.split(' ')[0]||e.tagName)"
with sync_playwright() as p:
  F=sys.argv[1]; D=F=='desktop'; a=App(p,F,vp=(1360,900) if D else (400,860),when='2027-01-05T09:00:00',fold=False); g=a.g; a.ev(TRIP)
  k=a.ev(KIDS); T('title, start button, Adjust today, list',k.index('sess-head')<k.index('btn')<k.index('tc-adjust')<k.index('list') and 'ready' not in k,k)
  T('first exercise within one screen',a.ev("()=>document.querySelector('.ex').getBoundingClientRect().top+scrollY<innerHeight"))
  T('summary shows the choices','Full gym · 120 min · no pain' in g.locator('[data-fk=tc-adjust] summary').first.inner_text(),g.locator('[data-fk=tc-adjust] summary').first.inner_text())
  s=a.ev("()=>localStorage.getItem('ma2-state-v1')")
  g.locator('[data-fk=tc-adjust]>summary').click(); g.locator('[data-act=ready][data-v=low]').click()
  T('stays open after a choice; warning stays outside the fold',a.ev("()=>document.querySelector('[data-fk=tc-adjust]').open&&[...document.querySelectorAll('#main>.banner')].some(b=>/Low readiness/.test(b.textContent))") and 'feeling low' in g.locator('[data-fk=tc-adjust] summary').first.inner_text())
  g.locator('[data-act=ready][data-v=low]').click()
  g.locator('[data-act=phz]').filter(has_text='Neck').click(); T('pain shows in the closed line','pain: neck' in g.locator('[data-fk=tc-adjust] summary').first.inner_text()); g.locator('[data-act=phz]').filter(has_text='Neck').click()
  a.pmc('r-new'); T('restriction form is visible',g.locator('#pm-r-reg').is_visible()); g.locator('#pm-r-reg').select_option('ankle'); a.pmc('r-save'); g.locator('[data-fk=tc-adjust]>summary').click()
  T('active restriction stays in sight with the fold closed',a.ev("()=>[...document.querySelectorAll('#main>*')].some(e=>e.offsetHeight&&!e.dataset.fk&&!e.matches('.list')&&/ankle/i.test(e.innerText))"),a.ev(KIDS)); g.screenshot(path=f'l5-{F}.png')
  a.ev("()=>{S.profile.pmCoach.restrictions=[];PMC.tick++;render()}")
  T('closed cards: name, sets, rest only',a.ev("()=>[...document.querySelectorAll('.ex')].filter(e=>e.querySelector('button.ex-row[aria-expanded=false]')).every(e=>e.children.length===1)") and g.locator('.pm-hint').filter(has_text='Rest 1:40, with handstand + stretch').count()>=1)
  c=a.ev("()=>sessionOf(11,'D2').rows.find(r=>/squat \\(heavy/.test(r[1]))[0]"); g.locator(f'[data-act=open][data-c={c}]').click()
  x=a.ev("()=>document.querySelector('[aria-expanded=true]').closest('.ex').innerText"); T('open card has timer, both tips in full, logging','Rest 3:00' in x and 'as above' not in x and 'Handstand in the rest:' in x and 'Stretch in the rest:' in x and 'Log sets' in x,x[:300])
  g.locator('.wm-start').click(); T('workout mode opens',g.locator('#wm').is_visible()); a.ev("()=>{V.wm=null;wmRender()}")
  if not D:
    T('five tabs',g.locator('#tabs .tab').count()==5); g.locator('[data-pmc=more]').click(); T('More lists the other five',g.locator('#pm-tabs .tab:visible').all_inner_texts()==['Breath','Mind','Fuel','Guide','Settings'],g.locator('#pm-tabs .tab').all_inner_texts()); g.screenshot(path='l5m.png')
    g.locator('#main').click(position={'x':5,'y':5}); T('tapping outside closes it',not g.locator('#pm-tabs').is_visible())
    for t in ['breath','mind','supps','guide','settings']:
      g.locator('[data-pmc=more]').click(); g.locator(f'#pm-tabs [data-v={t}]').click(); T('open '+t,a.ev("()=>V.tab")==t and not g.locator('#pm-tabs').is_visible() and 'on' in g.locator('[data-pmc=more]').get_attribute('class'))
    a.ev("()=>{window.PMAndroid=window.PMAndroid||{};render()}"); g.locator('[data-pmc=more]').click(); g.go_back(); g.wait_for_timeout(100); T('Android back closes More',not g.locator('#pm-tabs').is_visible() and a.ev("()=>V.tab")=='settings'); a.ev("()=>{delete window.PMAndroid}")
    a.ev("()=>{S.profile.hide={breath:true,mind:true};render()}"); T('hidden tabs stay hidden',g.locator('#pm-tabs .tab').count()==3); a.ev("()=>{S.profile.hide={};render()}")
  else: T('side menu keeps every tab',g.locator('#tabs .tab').count()>=8 and g.locator('[data-pmc=more]').count()==0)
  a.ev("()=>{V.tab='progress';render();scrollTo(0,0)}"); k=a.ev(KIDS); T('Progress: 3 cards and 4 groups',k[-4:]==['pg-g-log','pg-g-body','pg-g-skill','pg-g-plan'] and len(k)==7,k); print('   screens',a.ev("()=>+(document.documentElement.scrollHeight/innerHeight).toFixed(1)")); g.screenshot(path=f'l5p-{F}.png',full_page=True)
  g.locator('[data-fk=pg-g-plan]>summary').click(); a.pmc('c-open'); T('cycle preview visible',g.locator('#pm-cyc').is_visible()); a.ev("()=>{V.pmCyc=null;V.fold={};render()}")
  g.locator('[data-fk=pg-g-log]>summary').click(); g.locator('[data-fk=pg-bench]>summary').click(); g.locator('#m-v').fill('12'); g.locator('#addm button[type=submit]').click(); T('benchmark saves inside the group',a.ev("()=>S.metrics.entries.some(e=>e.v===12&&e.d==='2027-01-05')") and g.locator('#addm').is_visible())
  T('nothing lost: every block of the page is there',a.ev("()=>{const h=document.createElement('div');h.innerHTML=PMX.lab()+renderProgress();const A=h.querySelectorAll('[data-act],[data-pmc],[data-os],input,select').length,B=document.querySelectorAll('#main [data-act],#main [data-pmc],#main [data-os],#main input,#main select').length;return A===B||[A,B]}")==True)
  # other kinds of day
  E="()=>[...document.querySelectorAll('#main>*')].map(e=>e.className).join()"
  a.ev("()=>{V.tab='today';V.dayIdx=6;render()}"); T('Sunday unchanged',g.locator('.rest-card').count()==1 and g.locator('[data-fk=tc-adjust]').count()==0)
  a.close(); a=App(p,F,vp=(1360,900) if D else (400,860),when='2026-12-29T09:00:00',fold=False); g=a.g; a.ev("()=>{S.profile.trip={from:'2026-12-19',to:'2027-01-02'};PMC.tick++;V.tv='2026-12-29';V.tab='today';render()}")
  T('travel day: start first, settings in the fold',g.locator('#main>.sess-head+.wm-start').count()==1 and '40 min' in g.locator('[data-fk=tc-adjust] summary').first.inner_text(),a.ev(KIDS)); g.screenshot(path=f'l5t-{F}.png'); print('  ',g.locator('[data-fk=tc-adjust] summary').first.inner_text().replace('\n',' | '),a.ev(KIDS))
  T('no errors, no network',not a.errs and not a.req,(a.errs[:3],a.req[:2])); a.close()
print('PASSED',ok,'FAILED',bad)
