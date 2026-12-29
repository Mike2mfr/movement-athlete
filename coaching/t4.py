import sys
from lib import *
ok=bad=0
def T(n,c,i=''):
    global ok,bad
    ok+=bool(c); bad+=not c; print('  pass' if c else '**FAIL',n,'' if c else i)
SNAP="()=>{const o=[];for(let w=1;w<=12;w++)DAYKEYS.slice(0,6).forEach(dk=>{const z=shortPlan(w,dk,getLog(w,dk));o.push([w,dk,(sessionOf(w,dk)||{}).rows,[...z.skip].sort(),[...z.trim].sort()])});return JSON.stringify(o)}"
TRIP="()=>{S.profile.trip={from:'2026-12-21',to:'2027-01-03'};saveLocal();PMC.tick++;V.week=todayPos().week;V.dayIdx=todayPos().dayIdx;V.tab='today';render()}"
with sync_playwright() as p:
  F=sys.argv[1]; D=F=='desktop'; vp=(1360,900) if D else (400,860)
  import lib
  # past weeks identical to the previous version's plan
  a=App(p,F,vp=vp,when='2026-12-29T18:00:00'); on=a.ev(SNAP); a.ev("()=>{S.profile.calf={off:true,hangOff:true};PMC.tick++}"); off=a.ev(SNAP)
  T('unpaused calendar: every cycle 1 session before 4 Jan is unchanged',on==off); a.close()
  a=App(p,F,vp=vp,when='2027-01-05T09:00:00'); g=a.g; a.ev(TRIP); before=a.ev("()=>JSON.stringify([S.logs,S.metrics])")
  r=a.ev("()=>{const f=x=>{S.profile.calf={off:x,hangOff:x};PMC.tick++;const o={};for(let w=1;w<=12;w++)DAYKEYS.slice(0,6).forEach(dk=>o[w+dk]=[JSON.stringify(sessionOf(w,dk).rows.filter(r=>!/^(CF|HL)/.test(r[0])&&!(r[0]==='F2'&&dk==='D4'))),JSON.stringify([...shortPlan(w,dk,getLog(w,dk)).skip].filter(c=>c!=='CFS'&&c!=='HL'&&c!=='F2').sort()),JSON.stringify([...shortPlan(w,dk,getLog(w,dk)).trim].filter(c=>c!=='F2').sort()),sessionOf(w,dk).rows.filter(r=>/^(CF|HL)/.test(r[0])).length]);return o};const A=f(true),B=f(false);S.profile.calf={};PMC.tick++;return [Object.keys(A).every(k=>A[k][0]===B[k][0]&&A[k][1]===B[k][1]&&A[k][2]===B[k][2]),Object.keys(B).filter(k=>B[k][3]).join(),Object.values(A).every(x=>!x[3])]}")
  T('no other exercise is changed, cut or halved',r[0]); T('calf rows only from 4 Jan',r[1]=='11D2,11D3,11D4,11D6,12D2,12D3,12D4,12D6',r[1]); T('switching off removes them all',r[2])
  T('build-up week: 2 light sets, no half-reps',a.ev("()=>{const x=sessionOf(11,'D2').rows.find(r=>r[0]==='CF1');return x[2][2]==='2 sets × 8–12'&&/3 reps left/.test(x[3])&&!/half-reps/.test(x[3])&&x[2][3]==='—'}"))
  a.ev("()=>{V.open=null;render()}"); T('card on Today',g.locator('[data-act=open][data-c=CF1]').count()==1)
  T('monthly check shows, first time',g.locator('[data-pmc=cf-new]').count()==1); a.pmc('cf-new'); g.locator('#pm-calf').screenshot(path=f'cf1-{F}.png')
  g.locator('#cf-calfL').fill('3,5'); a.pmc('cf-save'); T('refuses an impossible value',a.ev("()=>JSON.stringify([S.logs,S.metrics])")==before)
  g.locator('#cf-calfL').fill('35,5'); g.locator('#cf-calfR').fill('35.8'); g.locator('#cf-slcrL').fill('14'); a.pmc('cf-save')
  T('measurements saved, decimals and comma',a.ev("()=>S.metrics.entries.filter(e=>/^calf|^slcr/.test(e.k)).map(e=>e.k+e.v+e.d).join()")=='calfL35.52027-01-05,calfR35.82027-01-05,slcrL142027-01-05')
  T('reminder gone until next month',g.locator('[data-pmc=cf-new]').count()==0 and a.ev("()=>{const n=Date.now;let r;Date.now=()=>n();return PMC.shift('2027-01-05',28)==='2027-02-02'}"))
  g.locator('[data-act=open][data-c=CF1]').click(); g.wait_for_timeout(60)
  k=g.locator('#pmk-CF1-0'); 
  if not k.is_visible(): g.locator('[data-fk="pm-set-CF1"] summary').click()
  T('two set lines',g.locator('.pm-sets[data-c=CF1] .pm-set').count()==2)
  for i in (0,1): g.locator(f'#pmk-CF1-{i}').fill('60'); g.locator(f'#pmr-CF1-{i}').fill('12'); g.locator('.pm-sets[data-c=CF1] .pm-set').nth(i).locator('[data-f=done]').check()
  T('sets logged and counted for the gastrocnemius',a.ev("()=>PMC.stats('gastroc',PMC.between('2027-01-05','2027-01-05')).primary")>=2,a.ev("()=>PMC.stats('gastroc',PMC.between('2027-01-05','2027-01-05')).primary"))
  g.screenshot(path=f'cf2-{F}.png'); a.ev("()=>{const e=document.querySelector('[data-c=CF1]').closest('.ex');e.id='cfx'}"); g.locator('#cfx').screenshot(path=f'cf3-{F}.png')
  a.ev("()=>{getLog(11,'D2').entries.CF1.r='easy';PMC.tick++;saveLocal()}")
  h=a.ev("()=>[...Array(4)].map((_,i)=>0)&&[sessionOf(11,'D4').rows.filter(r=>/^(CF|F2)/.test(r[0])).map(r=>r[0]).join(),sessionOf(11,'D4').rows.find(r=>r[0]==='CFH')[2].join('|'),/squeeze for 1 s/.test(sessionOf(11,'D2').rows.find(r=>r[0]==='CF1')[3]),shortPlan(11,'D4',getLog(11,'D4')).skip.has('CFH')]"); T('ladder on Thursday after the raises, never dropped by the 2-hour cap',h[0]=='F2,CFH,CFS' and h[1]=='4 sets · 60-45-30-15s|4 sets · 60-45-30-15s|4 sets · 60-45-30-15s|—' and h[2] and not h[3],h)
  a.ev("()=>{V.dayIdx=3;V.open='CFH';render()}"); T('one timer per hold',g.locator('[data-act=timer][data-l="Calf hold at the top"][data-k=work]').evaluate_all('L=>L.map(x=>x.dataset.s).join()')=='60,45,30,15'); a.ev("()=>{const e=document.querySelector('[data-act=open][data-c=CFH]').closest('.ex');e.id='cfh'}"); g.locator('#cfh').screenshot(path=f'cfh-{F}.png')
  a.ev("()=>{V.wm={i:WMQ.findIndex(q=>q.code==='CFH')};wmRender()}"); T('workout mode starts with the 60 s hold','Hold 1: 1:00' in g.locator('#wm').inner_text()); g.locator('#wm .wm-set').first.click(); T('then the 45 s hold','Hold 2: 45s' in g.locator('#wm').inner_text(),g.locator('#wm').inner_text()[:400]); g.screenshot(path=f'cfw-{F}.png')
  for j in (1,2,3): g.locator('#wm .wm-set').nth(j).click()
  T('all four holds count as 150 s',a.ev("()=>{PMC.tick++;return PMC.events().filter(x=>x.code==='CFH').map(x=>x.hold).join()}")=='150',a.ev("()=>JSON.stringify(PMC.events().filter(x=>x.code==='CFH'))"))
  a.ev("()=>{V.wm=null;wmRender();TM=null;tmRender();delete S.logs[logKey(11,'D4')];V.dayIdx=1;PMC.tick++;saveLocal();render()}")
  h=a.ev("()=>{const s=sessionOf(11,'D3'),r=s.rows.at(-1),l=getLog(11,'D3');const o=[r[0],r[2].join('|'),shortPlan(11,'D3',l).skip.has('HL'),PMC.vof(r[1]).kind,estSessionMin(11,'D3')];S.profile.calf=Object.assign({},S.profile.calf,{hangOff:true});PMC.tick++;o.push(sessionOf(11,'D3').rows.some(r=>r[0]==='HL'),sessionOf(11,'D4').rows.some(r=>r[0]==='CFH'));S.profile.calf.hangOff=false;PMC.tick++;return o}")
  T('hang ladder last on Wednesday, own off switch',h[0]=='HL' and h[1].endswith('15s|—') and not h[2] and h[3]=='iso' and h[5:]==[False,True],h); print('   Wed min',h[4])
  a.ev("()=>{V.dayIdx=2;V.open='HL';render()}"); T('hang timers',g.locator('[data-act=timer][data-l="Two-arm hang"]').evaluate_all('L=>L.map(x=>x.dataset.s).join()')=='60,45,30,15,60'); a.ev("()=>{const e=document.querySelector('[data-act=open][data-c=HL]').closest('.ex');e.id='hl'}"); g.locator('#hl').screenshot(path=f'hl-{F}.png'); a.ev("()=>{V.dayIdx=1;V.open=null;render()}")
  T('protected shoulder pauses the hang',a.ev("()=>{S.profile.pmCoach=S.profile.pmCoach||{v:1};S.profile.pmCoach.restrictions=[{id:'x',region:'shoulder',side:'both',stage:'protected',events:[],started:'2027-01-05'}];PMC.tick++;const o=shortPlan(11,'D3',getLog(11,'D3')).hard.has('HL');S.profile.pmCoach.restrictions=[];PMC.tick++;return o}"))
  h=a.ev("()=>{const f=(w,d)=>sessionOf(w,d).rows.filter(r=>/^CF/.test(r[0])),x=f(11,'D2'),y=f(11,'D6');return [x.map(r=>r[0]).join(),x[0][2][2],/Effort 7/.test(x[0][3]),y.map(r=>r[0]).join(),f(12,'D2')[0][2][3],f(12,'D6')[0][2][3],f(11,'D4').some(r=>r[0]==='CFA'),PMC.withState(PMC.propose([],{},'2027-01-18'),()=>[f(5,'D2')[0][2][0],/Effort 9/.test(f(5,'D2')[0][3]),f(5,'D6')[0][2][0],f(4,'D2')[0][2][3],[1,2,3,5,6,7,9,10,11].map(w=>['D2','D6'].map(d=>estSessionMin(w,d)).join('/')).join(' ')])]}")
  T('Achilles holds: before the raises, Tue and Sat, light first, none in test week',h[:7]==['CFA,CF1,CFS','3 sets × 4 holds',True,'CFA,CF2,CFS','—','—',False] and h[7][:4]==['5 sets × 4 holds',True,'3 sets × 4 holds','3 sets × 4 holds'],h); print('   Tue/Sat min',h[7][4])
  # protected calf
  b=a.ev("()=>{S.profile.pmCoach=S.profile.pmCoach||{v:1};S.profile.pmCoach.restrictions=[{id:'x',region:'calf',side:'both',stage:'protected',events:[],started:'2027-01-05'}];PMC.tick++;const h=c=>[...shortPlan(11,c,getLog(11,c)).hard];const o=[h('D2'),h('D4'),h('D6')];S.profile.pmCoach.restrictions=[];PMC.tick++;return o}")
  T('protecting the calf pauses raises and stretch',all(x in b[0] for x in('CF1','CFS','CFA')) and 'F2' in b[1] and 'CFH' in b[1] and 'CF2' in b[2] and 'CFS' in b[2],b)
  T('replacement offered, keeps the set count',a.ev("()=>{const n=PMC.candidates(11,'D2','CF1','Standing calf raise (straight knee)').map(x=>x.name);return n.includes('Single-leg standing calf raise on a step')}"))
  q=a.ev("()=>{const lg=getLog(11,'D6')||null;const c=PMC.cutPlan(11,'D6',lg,45);return [c.om,c.tr]}"); T('45 min budget can cut the stretch and halve raises',('CFS' in q[0] or a.ev("()=>shortPlan(11,'D6',getLog(11,'D6')).skip.has('CFS')")) and 'CF2' in q[1],q)
  T('no-gym version uses one leg on a step',a.ev("()=>{const l=ensureLog(11,'D6');const k=ensureLog(12,'D2');k.bw=true;PMC.tick++;const r=(sessionOf(12,'D2').rows.find(r=>r[0]==='CF1')||[])[1];delete S.logs[logKey(12,'D2')];delete S.logs[logKey(11,'D6')];PMC.tick++;return r}")=='Single-leg standing calf raise on a step')
  a.ev("()=>{V.tab='progress';V.fold={'pg-bench':true,'pg-g-log':true,'pg-g-body':true};render()}"); T('Progress card and benchmark history','35.5' in g.locator('#pm-calf').inner_text() and g.locator('#m-k option[value=calfL]').count()==1); g.locator('#pm-calf').screenshot(path=f'cf4-{F}.png')
  T('synced like other benchmarks and settings',a.ev("()=>docBody('metrics').entries.some(e=>e.k==='calfL')"))
  T('backup round trip',a.ev("()=>{const s=JSON.parse(JSON.stringify(S));applyImport(s);return S.metrics.entries.some(e=>e.k==='calfL')&&!!getLog(11,'D2').entries.CF1}"))
  # cycle 2
  c=a.ev("()=>{const pr=PMC.propose([],{},'2027-01-18');const n=pr.items.some(i=>/calf/.test(i.name));return PMC.withState(pr,()=>[n].concat([1,2,3,4,9,12].map(w=>sessionOf(w,'D2').rows.find(r=>r[0]==='CF1')[2][(w-1)%4])))}")
  T('cycle 2: one more light week, then 4 sets, deload 2, test week off',c==[False,'2 sets × 8–12','4 sets × 8–12','4 sets × 8–12','2 sets × 8–12','4 sets × 8–12','—'],c)
  t=a.ev("()=>{const pr=PMC.propose([],{},'2027-01-18');return PMC.withState(pr,()=>PMC.calf.tip('CF1','Standing calf raise (straight knee)',1,'D2'))}")
  T('next session says add weight','60 kg × 12, 12' in t and 'add 2.5–5 kg' in t,t)
  a.ev("()=>{V.tab='progress';render()}"); a.pmc('cf-on','[data-v="0"]'); T('off switch keeps the logs',a.ev("()=>!sessionOf(11,'D4').rows.some(r=>r[0]==='CFS')&&!!getLog(11,'D2').entries.CF1")); a.pmc('cf-on','[data-v="1"]'); a.reload(); T('back on after restart',a.ev("()=>sessionOf(11,'D2').rows.some(r=>r[0]==='CF1')"))
  a.ev("()=>{for(let w=9;w<=12;w++)for(let d=0;d<6;d++){V.tab='today';V.week=w;V.dayIdx=d;V.open='CFS';render()}for(const t of ['skills','progress','care','guide','settings']){V.tab=t;render()}}")
  T('sources listed',a.ev("()=>{V.tab='guide';render();return document.querySelector('#pm-sources').textContent.includes('Kinoshita')}"))
  T('no errors, no network',not a.errs and not a.req,(a.errs[:3],a.req[:2])); a.close()
print('PASSED',ok,'FAILED',bad)
