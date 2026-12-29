import sys
from lib import *
ok=bad=0
def T(n,c,i=''):
    global ok,bad
    ok+=bool(c); bad+=not c; print('  pass' if c else '**FAIL',n,'' if c else i)
TXT="""Warm-up: 8 min of joint mobility and wrist prep
- Handstand: 5 × 20–30 s, well short of your max
Pull-ups, no added weight: 3 × 5
Push-ups 3x10
Split squats, no added weight: 3 × 8 per leg
Bridge hold: 3 × 20 s
Squat: 3 × 5 at about 60 kg
5x5 bench press @ 82,5kg
Pull-ups: 4 × 5, with up to 10–15 kg if you have a gym
Swimming 20 min
Nose <b>still</b> runny"""
with sync_playwright() as p:
  F=sys.argv[1]; D=F=='desktop'
  a=App(p,F,vp=(1360,900) if D else (400,860),when='2026-12-29T18:00:00'); g=a.g
  P=a.ev("t=>PMC.my.parse(t).map(i=>i.note?['note',i.t]:[i.n,i.x,i.sets,i.reps,i.sec,i.kg])",TXT)
  for x in P: print('    ',x)
  s0=a.ev("()=>{const r=recapData(12);return [r.sess,r.streak,r.days[1]]}"); n0=a.ev("()=>PMC.events().length")
  a.pmc('my-new'); g.locator('#pmy-n').fill('Easy day'); g.locator('#pmy-t').click(); g.locator('#pmy-t').press_sequentially('Handstand 5 x 30s\nPull-ups 4x5 @10kg',delay=2)
  T('typing keeps the cursor and shows a live preview', g.evaluate("()=>document.activeElement.id")=='pmy-t' and '2 exercises found' in g.locator('#pmy-live').inner_text())
  g.locator('#pmy-t').fill('Handstand 5 x 30s\nPull-ups 4x5 @10kg\nNose <b>ok</b>'); g.locator('#pmy-min').fill('40'); g.locator('#pmy-min').press('Tab')
  a.reload(); a.ev("()=>{V.tab='today';render()}"); a.pmc('my-new'); T('draft survives closing the app', 'Pull-ups 4x5' in g.locator('#pmy-t').input_value() and g.locator('#pmy-n').input_value()=='Easy day')
  g.locator('#pm-my').screenshot(path=f'my1-{F}.png'); T('program box on by default', g.locator('[data-pmc=my-p]').is_checked()); a.pmc('my-e','[data-v=hard]'); a.pmc('my-save')
  T('saved under its date', a.ev("()=>S.logs['my-2026-12-29'].mine.length===1&&!S.profile.pmCoach.myDraft")); g.screenshot(path=f'my2-{F}.png')
  s1=a.ev("()=>{const r=recapData(12);return [r.sess,r.streak,r.days[1],r.own]}"); T('counts as session, day and streak', s1[0]==s0[0]+1 and s1[2]==2 and s1[1]>=1 and s1[3]==1,(s0,s1)); T('day dot', g.locator('.day.sel .dot').count()==1)
  T('history, sets and events', a.ev("()=>PMC.events().length")==n0+2 and a.ev("()=>PMC.stats('lats',PMC.between('2026-12-29','2026-12-29')).primary")==4)
  T('hard pulling halves pulling work next day only', a.ev("()=>{const h=otAdjust(12,2).heavy,t=otAdjust(12,1).heavy;return h.has('pull')&&!t.has('pull')}"),a.ev("()=>[...otAdjust(12,2).heavy]"))
  T('text is escaped', a.ev("()=>!document.querySelector('.pm-item li b')"))
  T('syncs to the other device', a.ev("()=>{const v=docBody('log-my-2026-12-29');delete S.logs['my-2026-12-29'];applyDoc('log-my-2026-12-29',JSON.parse(JSON.stringify(v)));PMC.tick++;return PMC.my.all().length===1&&docIds().includes('log-my-2026-12-29')}"))
  # pause afterwards
  r=a.ev("()=>{S.profile.trip={from:'2026-12-21',to:'2027-01-03'};PMC.tick++;render();const o=[PMC.my.all()[0].d,recapData(11).own,recapData(12).own,document.querySelector('#main').innerText.includes('Easy day')];V.tab='progress';render();return o.concat(document.querySelector('#main').innerText.includes('Easy day'))}"); T('pausing later keeps it on its own date', r[0]=='2026-12-29' and r[1]==0 and r[2]==0 and r[3] and r[4],r)
  a.pmc('my-re') if g.locator('.pm-item details[open] [data-pmc=my-re]').count() else (g.locator('.pm-item details summary').first.click(),a.pmc('my-re')); g.locator('#pmy-n').fill('Second'); T('paused day: no program box', g.locator('[data-pmc=my-p]').count()==0); a.pmc('my-save'); T('repeat saves a second workout',a.ev("()=>PMC.my.all().length")==2)
  g.locator('.pm-item details summary').first.click(); a.pmc('my-ed'); g.locator('#pmy-d').fill('2026-12-26'); g.locator('#pmy-d').press('Tab'); a.pmc('my-save'); T('edit can move the date',a.ev("()=>PMC.my.all().map(w=>w.d).join()")=='2026-12-26,2026-12-29',a.ev("()=>PMC.my.all().map(w=>w.d+w.n).join()"))
  g.locator('.pm-item details summary').first.click(); a.pmc('my-del'); T('delete',a.ev("()=>PMC.my.all().length")==1); a.pmc('my-un'); T('undo delete',a.ev("()=>PMC.my.all().length")==2)
  a.pmc('w-open'); a.ev("()=>{for(const t of ['today','skills','progress','care','guide','settings']){V.tab=t;V.pmMap='mus';render()}}"); T('export and import keep them', a.ev("()=>{applyImport(JSON.parse(JSON.stringify(S)));return PMC.my.all().length===2}"))
  a.ev("()=>{S.profile.trip=null;S.profile.restWeeks=['2026-12-28'];V.tab='today';V.rest='2026-12-29';render()}"); T('available on a rest-week page', g.locator('[data-pmc=my-new]').count()==1)
  T('no errors, no network',not a.errs and not a.req,(a.errs[:3],a.req[:2])); a.close()
print('PASSED',ok,'FAILED',bad)
