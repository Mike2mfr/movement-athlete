import sys,json
from lib import *
F=sys.argv[1] if len(sys.argv)>1 else 'apk'
ok=bad=0
def T(n,c,info=''):
    global ok,bad
    if c: ok+=1; print('  pass',n)
    else: bad+=1; print('**FAIL',n,info)
FIX="""()=>{window.mk=(d,n,okk,o={})=>{S.profile.os2=S.profile.os2||{};(S.profile.os2.attempts=S.profile.os2.attempts||[]).push(Object.assign({skill:0,id:parseISO(d).getTime()+Math.floor(Math.random()*8e7),d,n,ok:okk,best:5,side:'Right',note:'',step:1,node:'ftcontact',assistanceId:'fingertip',checks:['yes','yes','yes'],restricted:false,deload:false},o));PMC.tick++};
window.sk=(i,side,node,as)=>{PMC.UI.side[i]=side;PMC.UI.node[PMC.SK[i].id+'|'+side]=node;PMC.UI.assist[i]=as}}"""
with sync_playwright() as p:
    VP=(1360,900) if F=='desktop' else (400,860)
    A=lambda **k:(lambda a:(setattr(a,"fix",FIX),a.ev(FIX),a)[2])(App(p,F,vp=VP,**k))
    print('== A storage + 02')
    a=A(); 
    T('launch leaves old export unchanged except known legacy migrations', a.ev("b=>{const o=JSON.parse(b),n=JSON.parse(localStorage.getItem('ma2-state-v1'));return !n.profile.pmCoach&&Object.keys(o.logs).every(k=>JSON.stringify(n.logs[k].entries)===JSON.stringify(o.logs[k].entries))&&!JSON.stringify(n).includes('pmCoach')}",BK))
    T('targetSets 5/3/4/4 = 3, blocked 0', a.ev("()=>PMC.targetSets(5,[3,4,4],false)===3&&PMC.targetSets(5,[3],true)===0"))
    T('score all 5, soreness 1 = 100', a.ev("()=>PMC.score({sleep:5,energy:5,soreness:1,motivation:5})===100&&PMC.score({sleep:5})===null"))
    # integrated: find a 'work' row with n>=4 on w11
    r=a.ev("""()=>{for(let d=0;d<6;d++){const s=sessionOf(11,DAYKEYS[d]);for(const r of s.rows){const v=PMC.vof(clean(r[1])),n=PMC.setN(r[2][2]);if(v&&v.kind==='work'&&n>=4&&d>=1)return [d,r[0],clean(r[1]),r[2][2],n]}}}"""); print('   row',r)
    d,c,name,rx,n=r
    a.ev("([d,c])=>{V.week=11;V.dayIdx=d;V.open=c;render()}",[d,c])
    base=a.ev("c=>WMQ.find(q=>q.code===c).rx",c)
    # log previous comparable session one week earlier with RPE 9
    mkprev="""([d,name,rx,eff,origin,r])=>{const k=logKey(10,DAYKEYS[d]);const n=PMC.setN(rx);S.logs[k]={week:10,day:DAYKEYS[d],entries:{ZZ:{r,res:'',pain:false,sd:n,t:Date.now()-7*864e5,pmCoach:{v:1,d:iso(dateOf(10,d)),name,rx,ratingOrigin:origin,sets:Array.from({length:n},(_,i)=>({i:i+1,done:true,kind:'work',kg:null,reps:5,effortType:i===n-1&&eff?'rpe':null,effort:i===n-1?eff:null}))}}},v:5};PMC.tick++;render();return document.querySelector('#main').innerText.includes('Suggested for today')}"""
    T('previous RPE 9 suggests one fewer', a.ev(mkprev,[d,name,rx,9,'manual','right']) and a.ev("()=>document.querySelector('#main').innerText").count(f'Suggested {n-1}')==1, a.ev("()=>{const e=document.querySelector('.pm-coach .pm-list');return e&&e.innerText}"))
    T('not applied until accepted', a.ev("c=>WMQ.find(q=>q.code===c).rx",c)==base)
    a.pmc('p-use'); after=a.ev("c=>WMQ.find(q=>q.code===c).rx",c); T('accepted n-1 on Today and Workout mode', after.startswith(str(n-1)),after)
    a.ev("()=>{for(let i=0;i<5;i++)render()}"); T('stable over renders', a.ev("c=>WMQ.find(q=>q.code===c).rx",c)==after)
    a.pmc('p-undo'); T('undo restores', a.ev("c=>WMQ.find(q=>q.code===c).rx",c)==base)
    T('automatic Right supplies no effort', not a.ev(mkprev,[d,name,rx,None,'automatic','right']))
    T('manual Hard suggests', a.ev(mkprev,[d,name,rx,None,'manual','hard'])); T('legacy unknown origin ignored', not a.ev(mkprev,[d,name,rx,None,'unknown','hard']))
    # readiness low + checkin
    a.ev(mkprev,[d,name,rx,9,'manual','right']); 
    a.act('[data-act=ready][data-v=low]'); low=a.ev("c=>WMQ.find(q=>q.code===c).rx",c); T('low readiness halves once from base', low.startswith(str(-(-n//2))),low); a.act('[data-act=ready][data-v=low]')
    a.ev("()=>{V.fold['pm-chk']=true;render()}"); 
    for k,v in [('sleep',3),('energy',2),('soreness',3),('motivation',3)]: a.g.locator(f'[data-pmc=chk][data-k={k}][data-v="{v}"]').click()
    T('check-in 44/100 shown', 'Your check-in · 44/100' in a.ev("()=>document.querySelector('#main').innerText"), a.ev("()=>JSON.stringify(PMC.D(PMC.curLg()).checkIn)"))
    T('check-in alone is not a session', a.ev("()=>Object.keys(PMC.curLg().entries).length===0&&recapData(11).sess===0"))
    # detailed sets, reload after two
    a.ev("c=>{V.fold['pm-set-'+c]=true;V.open=c;render()}",c)
    for i in (0,1):
        a.g.locator(f'#pmk-{c}-{i}').fill('82,5') if a.g.locator(f'#pmk-{c}-{i}').count() else None
        a.g.locator(f'#pmr-{c}-{i}').fill('5'); a.g.locator(f'#pmr-{c}-{i}').press('Tab'); a.g.locator('.pm-sets .pm-set').nth(i).locator('[data-f=done]').check()
    a.reload(); e=a.ev("([d,c])=>S.logs[logKey(11,DAYKEYS[d])].entries[c]",[d,c])
    T('two sets survive reload, decimal comma, sd in step', e['sd']==2 and [s['kg'] for s in e['pmCoach']['sets'] if s['done']]==[82.5,82.5] and e['pmCoach']['name']==name and e['pmCoach']['d']=='2026-12-22',e)
    a.ev(FIX); a.ev("([d,c])=>{V.week=11;V.dayIdx=d;V.open=c;V.fold={['pm-set-'+c]:true};render()}",[d,c])
    a.g.locator(f'#pmr-{c}-0').fill('abc'); a.g.locator(f'#pmr-{c}-0').press('Tab'); T('bad input refused, data kept', a.ev("([d,c])=>S.logs[logKey(11,DAYKEYS[d])].entries[c].pmCoach.sets[0].reps",[d,c])==5)
    # note edit later keeps the date
    a.g.clock.set_fixed_time('2026-12-24T10:00:00+01:00'); a.ev("([d,c])=>{const e=entry(c);e.res='x';e.t=Date.now();saveSession()}",[d,c]); T('editing a note keeps the performed date', a.ev("n=>PMC.events().find(x=>x.name===n&&x.week===11).d",name)=='2026-12-22')
    # sync strip and keep
    T('sync payload has no coaching data', a.ev("()=>{const s=docIds().map(docBody);return !/pmCoach|assistanceId|checks|\"node\"/.test(JSON.stringify(s))}"))
    T('incoming sync keeps local coaching data', a.ev("([d,c])=>{const k='log-'+logKey(11,DAYKEYS[d]),v=docBody(k);applyDoc(k,JSON.parse(JSON.stringify(v)));applyDoc('profile',{bw:91});return S.logs[k.slice(4)].entries[c].pmCoach.sets.length>=2&&S.profile.bw===91}",[d,c]))
    # quota
    T('failed write: old data intact, message shown', a.ev("""()=>{const b=localStorage.getItem('ma2-state-v1'),snap=localStorage.getItem('pm2.copies'),o=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='ma2-state-v1')throw new Error('q');return o.call(this,k,v)};const r=PMC.commit(h=>{h.C().x=1});Storage.prototype.setItem=o;return r===false&&!((S.profile.pmCoach||{}).x)&&localStorage.getItem('ma2-state-v1')===b&&!!localStorage.getItem('pm2.copies')&&document.getElementById('toast').textContent.startsWith('Couldn’t save')}"""))
    T('unknown future version is never overwritten', a.ev("()=>{const k=S.profile.pmCoach;S.profile.pmCoach={v:9,z:1};const r=PMC.commit(h=>{h.C().set={}});const o=r===false&&S.profile.pmCoach.z===1;S.profile.pmCoach=k;return o}"))
    T('export → import round trip', a.ev("()=>{const j=JSON.stringify(S);applyImport(JSON.parse(j));const n=JSON.parse(JSON.stringify(S));return JSON.stringify(n.logs)===JSON.stringify(JSON.parse(j).logs)&&JSON.stringify(n.profile.pmCoach)===JSON.stringify(JSON.parse(j).profile.pmCoach)}"))
    T('no errors, no network',not a.errs and not a.req,(a.errs[:3],a.req[:2])); a.close()

    print('== 03'); a=A()
    fx="""(as2)=>{S.profile.os2={attempts:[]};mk('2026-12-01',10,6);mk('2026-12-03',10,6);mk('2026-12-15',10,8,{assistanceId:as2});mk('2026-12-17',10,7,{assistanceId:as2});saveLocal()}"""
    a.ev(fx,'fingertip'); wk=a.ev("()=>[iso(dateOf(9,0)),iso(dateOf(10,0)),PMC.comparator(10)]"); 
    R=a.ev("()=>PMC.review(10)"); T('12/20 → 15/20 = +15 points', any('12/20 → 15/20 · +15 percentage points' in x['t'] for x in R['up']),(wk,R))
    a.ev(fx,'none'); T('changed assistance removes the comparison', not a.ev("()=>PMC.review(10).up.length"))
    a.ev(fx,'fingertip'); a.ev("()=>{V.tab='progress';render()}"); a.pmc('w-open'); t=a.ev("()=>document.querySelector('#main').innerText"); T('review renders improved line', '+15 percentage points' in t)
    a.pmc('w-pin') if a.g.locator('[data-pmc=w-pin]').count() else None; a.reload(); T('pin survives restart', a.ev("()=>!!S.profile.pmCoach.review['1|10']"),a.ev("()=>JSON.stringify(S.profile.pmCoach)"))
    T('deload week compares only with deload', a.ev("()=>{S.logs['w08-D1']={week:8,day:'D1',entries:{B:{r:'right',t:dateOf(8,0).getTime()}}};PMC.tick++;return [0,4].includes(PMC.comparator(8))}"))
    dl=[]; a.ev("()=>{V.tab='today';V.rest=null;V.week=10;V.dayIdx=6;render()}"); 
    if F!='apk':
        with a.g.expect_download() as D: a.act('[data-act=rc-save]')
        T('recap image still saves', D.value.suggested_filename.endswith('.png'))
    T('no errors',not a.errs,a.errs[:3]); a.close()

    print('== 01 + 08'); a=A()
    a.ev("()=>{sk(0,'Right','ftcontact','fingertip');mk('2026-12-14',5,4);mk('2026-12-16',5,4);mk('2026-12-18',10,9);saveLocal();V.tab='skills';render()}")
    T('17/20 on three days gives a review', a.ev("()=>{const h=PMC.hint(0,'Right');return h.h==='review-up'&&h.ok===17&&h.n===20}")); T('Review next step visible','Review next step' in a.ev("()=>main.innerText") if False else 'Review next step' in a.ev("()=>document.querySelector('#main').innerText"))
    T('same-day batches are one day', a.ev("()=>{const o=S.profile.os2.attempts;S.profile.os2.attempts=[];for(let i=0;i<3;i++)mk('2026-12-18',7,7);const r=PMC.hint(0,'Right').h;S.profile.os2.attempts=o;PMC.tick++;return r==='baseline'}"))
    T('left and right never merge', a.ev("()=>{sk(0,'Left','ftcontact','fingertip');mk('2026-12-18',10,5,{side:'Left'});const l=PMC.hint(0,'Left');sk(0,'Right','ftcontact','fingertip');return l.n===10&&l.ok===5&&PMC.hint(0,'Right').n===20}"))
    sk0=a.ev("()=>JSON.stringify([S.profile.sk,S.logs['w04-D1']])"); a.ev("()=>render()"); a.pmc('a-step'); T('accepted step moves one node, program untouched', a.ev("()=>S.profile.pmCoach.skillBySide['oahs|Right'].node")=='ftlight' and a.ev("()=>JSON.stringify([S.profile.sk,S.logs['w04-D1']])")==sk0)
    T('evidence resets after a change', a.ev("()=>PMC.hint(0,'Right').n")==0); a.pmc('a-back'); T('undo change', a.ev("()=>S.profile.pmCoach.skillBySide['oahs|Right'].node")=='ftcontact')
    # form
    a.g.locator('.pm-att [data-f=n]').fill('4'); a.g.locator('.pm-att [data-f=ok]').fill('5'); a.pmc('a-save'); T('5 of 4 refused', a.ev("()=>document.getElementById('toast').textContent")=='Successful attempts cannot exceed total attempts.')
    a.g.locator('.pm-att [data-f=ok]').fill('4'); n0=a.ev("()=>S.profile.os2.attempts.length"); a.pmc('a-save'); T('batch saved with unknown best', a.ev("()=>{const x=S.profile.os2.attempts.slice(-1)[0];return x.best===null&&x.n===4&&x.sessionId==='w11-D2'}") and a.ev("()=>S.profile.os2.attempts.length")==n0+1)
    a.g.locator('details:has(summary:text("Practice history")) > summary').first.click(); a.pmc('a-del'); T('delete recomputes and can be undone', a.ev("()=>S.profile.os2.attempts.length")==n0); a.pmc('a-undel'); T('undelete', a.ev("()=>S.profile.os2.attempts.length")==n0+1)
    T('protected wrist suppresses progression', a.ev("()=>{const o=PMC.temp;PMC.temp=[{id:'t',region:'wrist',side:'both',stage:'protected'}];const r=PMC.hint(0,'Right').h;PMC.temp=o;return r==='blocked'}"))
    fl="""(R)=>{S.profile.os2.attempts=[];if(S.profile.pmCoach)S.profile.pmCoach.skillBySide={};const W=PMC.weeks3().W;R.forEach((r,i)=>[0,2].forEach(k=>{const d=parseISO(W[i].a);d.setDate(d.getDate()+k);mk(iso(d),10,Math.round(r*10)+(k&&(r*20)%2?1:0)-0,{ok:k?Math.ceil(r*10):Math.floor(r*10)})}));PMC.tick++;return [W.map(w=>w.w),PMC.flat(0,'ftcontact','Right','fingertip')]}"""
    x=a.ev(fl,[.6,.65,.6]); T('60/65/60 flat', x[1] and x[1].get('flat')==True,x); 
    a.ev("()=>{sk(0,'Right','ftcontact','fingertip');saveLocal();V.tab='skills';render()}"); T('possible plateau shown', a.g.locator('#pm-flat').count()==1); a.pmc('x-dis'); a.reload(); a.ev(FIX); a.ev("()=>{sk(0,'Right','ftcontact','fingertip');V.tab='skills';render()}"); T('dismiss survives reload', a.g.locator('#pm-flat').count()==0)
    x=a.ev(fl,[.6,.65,.75]); T('60/65/75 not flat', x[1].get('flat')==False,x)
    x=a.ev(fl,[.6,.65,.6]); T('new assistance suppresses', a.ev("()=>PMC.flat(0,'ftcontact','Right','none').sparse")==True); T('restriction suppresses', a.ev("()=>{PMC.temp=[{id:'t',region:'wrist',stage:'protected'}];const r=PMC.flat(0,'ftcontact','Right','fingertip').sparse;PMC.temp=[];return r}")==True)
    T('no errors',not a.errs,a.errs[:3]); a.close()

    print('== 04 + 07'); a=A()
    T('returnStatus rules', a.ev("()=>PMC.returnStatus(false,['no','no'])==='hold'&&PMC.returnStatus(false,['no','no','unsure'])==='hold'&&PMC.returnStatus(false,['no','yes'])==='protected'&&PMC.returnStatus(false,['no','no','no'])==='review'&&PMC.returnStatus(true,['no','no','no'])==='protected'"))
    T('week 4 + low never halves twice', a.ev("()=>{V.week=4;V.dayIdx=1;const lg=ensureLog(4,'D2');render();const x=WMQ.map(q=>q.rx).join();lg.readiness='low';render();const y=WMQ.map(q=>q.rx).join();delete S.logs['w04-D2'];return x===y}"))
    a.ev("()=>{S.profile.hide={care:true};V.week=11;V.dayIdx=0;render()}"); a.pmc('r-new'); a.g.locator('#pm-r-reg').select_option('wrist'); a.pmc('r-save')
    s=a.ev("()=>{const o={};for(let d=0;d<6;d++){V.week=11;V.dayIdx=d;render();o[d]=[WMQ.map(q=>q.name),WMQ.filter(q=>q.hs).length,WMQ.filter(q=>q.name&&PMC.blockInfo(q.name)).length]}return o}")
    T('today and later: nothing wrist-loaded, no handstand fillers', all(s[k][2]==0 and s[k][1]==0 for k in ('1','2','3','4','5')),{k:s[k][1:] for k in s}); T('unaffected work stays', len(s['1'][0])>=4,s['1'][0])
    T('past day stays as planned', len(s['0'][0])>5); print('   Tue:',s['1'][0],'| Fri:',s['4'][0])
    T('week 12 cannot force a blocked test', a.ev("()=>{let n=0;for(let d=0;d<6;d++){V.week=12;V.dayIdx=d;render();n+=WMQ.filter(q=>PMC.blockInfo(q.name)).length+[...document.querySelectorAll('.list .ex:not(.pm-block):not(.prehab) .ex-name')].filter(x=>PMC.blockInfo(x.childNodes[0].textContent)&&!/prep/i.test(x.textContent)).length}return n}")==0)
    T('extras, hold timer and drill timers are paused', a.ev("()=>{V.week=11;V.dayIdx=1;V.fold={'tc-practice':true};render();const sw=document.querySelector('[data-act=sw-go]');const bad=[...document.querySelectorAll('[data-act=rt]')].filter(x=>PMC.blockInfo((x.querySelector('b')||x.children[1]||x).textContent.trim())&&!x.disabled);tmStart(30,'Wall HSPU','work');return sw.disabled&&!bad.length&&TM===null}"))
    a.reload(); T('restriction survives restart', a.ev("()=>PMC.active().length===1&&PMC.active()[0].stage==='protected'"))
    T('clearing the pain tick does not clear it', a.ev("()=>{V.ph.sel=['wrist'];render();V.ph.sel=[];render();return PMC.active().length===1}"))
    T('older backup cannot lift it', a.ev("b=>{applyImport(JSON.parse(b));return PMC.active().length===1}",BK)); T('erasing logs keeps it', a.ev("()=>{V.tab='settings';V.confirmReset=true;render();document.querySelector('[data-act=reset-yes]').click();return PMC.active().length===1&&!Object.keys(S.logs).length}"))
    a.ev("()=>{V.tab='care';S.profile.hide={};render()}"); a.pmc('r-rev'); a.pmc('r-go'); T('needs guidance tick', a.ev("()=>PMC.active()[0].stage")=='protected')
    a.g.locator('#pm-r-ok').check(); a.pmc('r-go'); T('needs a chosen exercise', a.ev("()=>PMC.active()[0].stage")=='protected'); a.g.locator('[data-pmc=r-pick]').first.check(); a.g.locator('#pm-r-ok').check(); a.pmc('r-go'); T('preparation stage, only the choice allowed', a.ev("()=>{const r=PMC.active()[0];return r.stage==='prep'&&r.allow.length===1&&!PMC.blockInfo(r.allow[0])&&!!PMC.blockInfo('Wall HSPU')}"))
    for k in ('before','after'): a.pmc('r-ans',f'[data-k={k}][data-v=no]')
    a.pmc('r-rev'); T('missing follow-up holds', a.g.locator('#pm-r-ok').count()==0); a.pmc('r-cancel'); a.pmc('r-ans','[data-k=next][data-v=no]'); T('three No only allow a review', a.ev("()=>PMC.active()[0].stage")=='prep')
    a.pmc('r-ans','[data-k=next][data-v=yes]'); T('worse symptoms protect again', a.ev("()=>PMC.active()[0].stage")=='protected')
    T('failed save still pauses', a.ev("""()=>{S.profile.pmCoach.restrictions=[];V.pmR={};V.tab='care';render();document.getElementById('pm-r-reg').value='ankle';const o=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='ma2-state-v1')throw new Error('q');return o.call(this,k,v)};document.querySelector('[data-pmc="r-save"]').click();Storage.prototype.setItem=o;return !!PMC.blockInfo('Single-leg bent-knee calf raise')&&document.querySelector('#main').innerText.includes('Restriction not saved')}"""))
    a.g.keyboard.press('Escape'); a.pmc('r-save'); T('retry saves it', a.ev("()=>(S.profile.pmCoach.restrictions||[]).length===1&&!PMC.temp.length"))
    r7=a.ev("()=>{S.profile.pmCoach.restrictions=[];S.logs={};S.profile.os2={attempts:[]};S.profile.holds=[];mk('2026-12-21',5,4,{id:1});mk('2026-12-21',5,4,{id:1});mk('2026-12-21',5,4,{id:2,skill:2,node:'support',side:'Both'});const L=PMC.between('2026-12-15','2026-12-22'),E=PMC.regEv(L);return [PMC.exposedDays(E,'wrist'),PMC.overlap(L,'wrist')['2026-12-21'].size,L.length]}"); T('OAHS + flare Monday: 1 day, 2 activities, duplicate once', r7==[1,2,2],r7)
    a.ev("()=>{V.tab='progress';render()}"); t=a.ev("()=>document.querySelector('#main').innerText"); T('no infinity', 'Infinity' not in t and 'NaN' not in t and 'First recorded exposure' in t)
    T('no errors',not a.errs,a.errs[:3]); a.close()

    print('== 05 + 09'); a=A()
    x=a.ev("""()=>{S.logs={};S.profile.holds=[{k:'oaL',v:4,d:'2026-12-21',t:1},{k:'oaR',v:5,d:'2026-12-21',t:2}];S.profile.os2={attempts:[]};mk('2026-12-21',20,15);
      S.logs['w11-D1']={week:11,day:'D1',v:5,entries:{Q1:{r:'right',sd:3,t:Date.now(),pmCoach:{v:1,d:'2026-12-21',name:'Flat bench press',rx:'3 sets × 8',sets:[{i:0,done:true,kind:'warm'},{i:1,done:true,kind:'work',kg:60,reps:8},{i:2,done:true,kind:'work',kg:60,reps:8},{i:3,done:true,kind:'work',kg:60,reps:8}]}},Q2:{r:null,res:'',pain:false,pmCoach:{v:1,d:'2026-12-21'}}}};PMC.tick++;
      const L=PMC.between('2026-12-21','2026-12-22'),c=PMC.stats('pecmaj',L),t=PMC.stats('triceps',L);return {c:[c.primary,c.secondary],t:[t.primary,t.secondary],att:L.filter(x=>x.type==='attempt').reduce((s,x)=>s+x.n,0),h:L.filter(x=>x.type==='hold').length,n:L.length,sets:L.reduce((s,x)=>s+(x.sets||0),0)}}""")
    T('bench 3 sets: chest 3 primary, triceps 3 secondary, OAHS 0 sets, 20 attempts, 2 holds', x=={'c':[3,0],'t':[0,3],'att':20,'h':2,'n':4,'sets':3},x)
    a.ev("()=>{V.tab='progress';V.pmMap='mus';render()}"); a.g.locator('[data-pmc=m-pick][data-v=pecmaj]').click(); t=a.ev("()=>document.querySelector('.pm-mus').innerText"); T('muscle detail lists the exercise','Flat bench press · 3 sets' in t,t[:200])
    a.pmc('see'); T('sessions drawer opens the log', 'Flat bench press' in a.ev("()=>document.getElementById('pm-sheet').innerText")); a.g.keyboard.press('Escape'); T('Escape closes', a.ev("()=>document.getElementById('pm-sheet').innerText")=='')
    a.ev("()=>{S.logs={};PMC.tick++;render()}"); T('empty week keeps a usable list', a.g.locator('.pm-m').count()>40)
    # swaps
    r=a.ev("""()=>{for(let d=1;d<6;d++){for(const r of sessionOf(11,DAYKEYS[d]).rows){const n=clean(r[1]),q=PMC.setN(r[2][2]);if(q>=3&&(PMC.goalOf(n)||'').length<8&&PMC.candidates(11,DAYKEYS[d],r[0],n).filter(x=>PMC.eligible(x,PMC.ctxOf(11,null,n))).length)return [d,r[0],n,q,PMC.candidates(11,DAYKEYS[d],r[0],n).map(x=>x.name)]}}}"""); print('   swap row',r); d,c,name,q,cand=r
    T('missing gear or unknown map excludes', a.ev("([d,n,c])=>{const cx=PMC.ctxOf(11,null,n),L=PMC.candidates(11,DAYKEYS[d],c,n);cx.gear=new Set();return L.filter(x=>x.gear.length).every(x=>!PMC.eligible(x,cx))&&!PMC.eligible({approved:true,goal:cx.goal,gear:[],name:'Rings dip',rx:['3 sets × 8']},cx)}",[d,name,c]))
    a.ev("([d,c])=>{V.tab='today';V.week=11;V.dayIdx=d;V.open=c;const e=entry(c);e.sd=2;e.t=Date.now();PMC.reconcile(e);saveSession();render()}",[d,c]); a.pmc('sw-open'); a.pmc('sw-why','[data-v=gear]'); new=a.g.locator('[data-pmc=sw-do]').first.get_attribute('data-n'); rem=q-2; a.pmc('sw-do')
    rx=a.ev("c=>[WMQ.find(q=>q.code===c).name,WMQ.find(q=>q.code===c).rx]",c); T('replacement gets the remaining sets', rx[0]==new and rx[1].startswith(str(max(1,rem))),(rx,rem))
    a.ev("c=>{const e=entry(c);e.sd=1;e.t=Date.now();saveSession();render()}",c); L=a.ev("()=>PMC.events().filter(x=>x.type==='exercise').map(x=>[x.name,x.sets])"); T('2 original + 1 replacement = 3, separate history', sorted(L)==sorted([[name,2],[new,1]]),L)
    a.pmc('sw-undo'); L=a.ev("()=>PMC.events().filter(x=>x.type==='exercise').map(x=>[x.name,x.sets])"); T('undo keeps completed work', sum(x[1] or 0 for x in L)==3 and a.ev("c=>WMQ.find(q=>q.code===c).name",c)==name,L)
    a.ev("([d,c])=>{S.logs={};PMC.tick++;V.pmSwap=null;V.open=c;render()}",[d,c]); a.pmc('sw-open'); a.pmc('sw-why','[data-v=pref]'); new=a.g.locator('[data-pmc=sw-do][data-r]').first.get_attribute('data-n'); a.g.locator('[data-pmc=sw-do][data-r]').first.click(); a.ev("()=>{S.logs={};PMC.tick++;render()}"); T('remembered next time', a.ev("c=>WMQ.find(q=>q.code===c).name",c)==new and a.ev("([d,c])=>clean(sessionOf(12,DAYKEYS[d]).rows.find(r=>r[0]===c)[1])",[d,c]) is not None)
    T('new restriction removes it', a.ev("([c,n])=>{const g=PMC.vof(n).regions[0];PMC.temp=[{id:'t',region:g,stage:'protected'}];render();const r=!WMQ.find(q=>q.name===n);PMC.temp=[];return r}",[c,new]))
    T('no errors',not a.errs,a.errs[:3]); a.close()

    print('== 06 + 11'); a=A(when='2027-01-05T09:00:00')
    print('   pos',a.ev("()=>JSON.stringify(todayPos())"))
    a.ev("()=>{const n=clean(sessionOf(1,'D2').rows.find(r=>r[0]==='E')?sessionOf(1,'D2').rows.find(r=>r[0]==='E')[1]:sessionOf(1,'D2').rows[3][1]);for(let w=1;w<12;w++)for(const dk of ['D1','D3','D2']){if(isDeload(w))continue;const lg=S.logs[logKey(w,dk)]=S.logs[logKey(w,dk)]||{week:w,day:dk,entries:{},v:5};sessionOf(w,dk).rows.forEach(r=>{lg.entries[r[0]]={r:'easy',res:'',pain:false,t:dateOf(w,0).getTime()}})}saveLocal();render()}")
    a.ev("()=>{V.tab='progress';render();saveLocal()}"); b0=a.ev("()=>localStorage.getItem('ma2-state-v1')"); a.pmc('c-open'); a.pmc('c-wk','[data-w="1"]'); a.g.locator('.pm-wk details summary').first.click(); 
    ups=a.ev("()=>PMC.propose([],{}).items.length"); T('proposal lists carried lifts', ups>0,ups); a.g.screenshot(path='cyc.png'); a.pmc('c-x'); T('preview then Cancel: byte-identical', a.ev("()=>localStorage.getItem('ma2-state-v1')")==b0 and a.ev("()=>JSON.stringify(S)")==b0, a.ev("b=>{const o=JSON.parse(b),l=JSON.parse(localStorage.getItem('ma2-state-v1')),d=[];for(const k in l){if(JSON.stringify(l[k])!==JSON.stringify(o[k])||JSON.stringify(S[k])!==JSON.stringify(o[k])){for(const j in l[k]||{})if(JSON.stringify(l[k][j])!==JSON.stringify((o[k]||{})[j]))d.push([k,j,JSON.stringify(l[k][j]).slice(0,80),JSON.stringify((o[k]||{})[j]||null).slice(0,80)])}}return d}",b0))
    same=a.ev("""()=>{const p=PMC.propose([],{});const end=levelsBefore(13,0),carry={},added={};Object.entries(end).forEach(([n,st])=>{const up=Math.max(0,st.L-1);if(up){carry[n]=Math.min(6,(S.profile.carry||{})[n]||0+up);added[n]=up}});return JSON.stringify([p.carry,p.added])===JSON.stringify([carry,added])}"""); T('same carry as the old formula', same)
    T('wrist protection: no increase for affected work', a.ev("()=>{PMC.temp=[{id:'t',region:'wrist',stage:'protected'}];const p=PMC.propose([],{});PMC.temp=[];return p.items.filter(x=>PMC.vof(x.name)&&PMC.vof(x.name).regions.includes('wrist')).every(x=>x.to===x.now)&&p.items.some(x=>x.to>x.now)}"))
    a.pmc('c-open'); a.pmc('c-save'); T('Save draft changes only draft data', a.ev("b=>{const o=JSON.parse(b),n=JSON.parse(localStorage.getItem('ma2-state-v1'));const d=n.profile.pmCoach.cycleDraft;delete n.profile.pmCoach;return !!d&&JSON.stringify(n)===JSON.stringify(o)}",b0))
    a.ev("()=>{const Y=V.pmCyc;S.profile.bw=80;S.profile.carry={x:1};}"); a.ev("()=>render()"); T('stale preview is flagged', 'Your training log changed' in a.ev("()=>document.querySelector('#main').innerText")); a.pmc('c-ref'); a.pmc('c-conf')
    a.ev("()=>{const x=document.querySelector('[data-pmc=c-go]');x.click();x.click();PMC.H['c-go']()}"); T('double tap starts one cycle', a.ev("()=>cycN()===2&&S.profile.cycles.length===1&&Object.keys(S.profile.pmCoach.cycleReceipts).length===1&&S.profile.startDate==='2027-01-11'"),a.ev("()=>[cycN(),S.profile.startDate,todayPos()]")); a.reload(); T('old logs still there after reload', a.ev("()=>Object.keys(S.logs).filter(k=>k.startsWith('w')).length>17"))
    T('groupMean needs five', a.ev("()=>PMC.groupMean([1,1,1,1])===null&&PMC.groupMean([1,1,1,1,1])===1")); a.close()
    a=A(); x=a.ev("""()=>{const go=(nLow,nHi,sl)=>{S.profile.os2={attempts:[],daily:{}};let i=0;const add=(k,s,okk)=>{for(let j=0;j<k;j++){const d=PMC.ago(i++);if(s!=null)S.profile.os2.daily[d]={sleep:s};for(let q=0;q<10;q++)mk(d,5,okk)}};add(nLow,sl?sl[0]:null,3);add(nHi,sl?sl[1]:null,5);V.pmR0=[PMC.ago(27),PMC.today()];return PMC.insightList(PMC.between(...V.pmR0)).find(x=>x.t==='Sleep and skill consistency').ready};return [go(4,5,[6,8]),go(5,5,[6,8]),go(5,5,[7,7]),go(5,5,null)]}"""); T('4 dates suppressed, 5+5 shown, equal sleep and missing sleep hidden', x==[False,True,False,False],x)
    T('no errors',not a.errs,a.errs[:3]); a.close()

    print('== 10 + 12'); a=A()
    T('right angle = 90, repeated points none', a.ev("()=>PMC.angle([1,0],[0,0],[0,1])===90&&PMC.angle([0,0],[0,0],[1,1])===null"))
    T('4×40 s, 120 s rest, 60 s setup = 580', a.ev("()=>PMC.blockSec(4,40,120,60)===580&&PMC.rowSec({code:'x',name:'x',rx:'4 sets × 40s',note:'Rest 2 min'})===580"))
    a.act('[data-pmc=t-min][data-v="45"]'); t=a.ev("()=>document.querySelector('#main').innerText"); T('45 min below essential: warning, warm-up kept', 'The full priority block needs about' in t and 'Kept for preparation' in t); full=a.ev("()=>WMQ.length"); a.pmc('t-use'); cut=a.ev("()=>[WMQ.length,JSON.stringify(PMC.D(PMC.curLg()).clock.omitted),Object.keys(PMC.curLg().entries).length]"); T('shorter plan drops work without logging it', cut[0]<full and cut[2]==0,(full,cut)); T('warm-up row still there','Lower prep' in a.ev("()=>document.querySelector('.list').innerText"))
    a.reload(); a.ev("()=>{V.tab='today';render()}"); T('same after reload (no second cut)', a.ev("()=>WMQ.length")==cut[0]); a.pmc('t-undo'); T('undo', a.ev("()=>WMQ.length")==full)
    a.act('[data-act=wm-open]'); T('clock shown in workout mode', a.g.locator('#pm-clock').count()==1)
    for i in range(60):
        if a.g.locator('#wm .wm-set').count()>2: break
        a.act('#wm [data-act=wm-go][data-d="1"]')
    a.act('#wm .wm-cta'); a.g.clock.run_for(70000); a.act('#wm .wm-cta'); T('actual rest recorded', a.ev("()=>{const r=PMC.D(PMC.curLg()).clock.restEvents;return r.length>=1&&r[0].a>=69&&r[0].a<=75}"),a.ev("()=>JSON.stringify(PMC.D(PMC.curLg()).clock)")); a.g.screenshot(path='wm.png')
    q=a.ev("()=>{const q=WMQ[V.wm.i];return [q.name,q.rx,PMC.curLg().entries[q.code].sd]}"); a.pmc('t-fin'); T('finish early keeps work, marks nothing else', a.ev("()=>Object.values(PMC.curLg().entries).filter(PMC.worked).length")==1,q)
    a.ev("()=>{V.pmCut=null;render()}"); 
    T('Today and Workout mode show the same prescription', a.ev("()=>[...document.querySelectorAll('.list .ex:not(.off) [data-act=open]')].every(x=>{const q=WMQ.find(z=>z.code===x.dataset.c);return !q||x.querySelector('.rx').childNodes[0].textContent===q.rx})"))
    T('no errors, no network',not a.errs and not a.req,(a.errs[:3],a.req[:2])); a.close()
print('PASSED',ok,'FAILED',bad)
