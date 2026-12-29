import sys,glob
js='\n'.join(open(f).read() for f in sorted(glob.glob('/home/claude/pmc/src/*.js'))); css=open('/home/claude/pmc/src/pmc.css').read()
assert '</script' not in js
P=[]
def R(a,b,n=1): P.append((a,b,n))
R('<script>\nconst STANDALONE = true;','<style id="pmc-css">\n'+css+'</style>\n<script id="pmc-js">\n'+js+'</script>\n<script>\nconst STANDALONE = true;')
# Skill studio, history and Lab
R('return {page,lab,stamp,discard,snapshot,snapPanel};','return {page,lab,stamp,discard,snapshot,snapPanel,skills};')
R('if(!e||!(e.r||e.res||e.pain||e.sd||e.dr?.length))continue;','if(!e||!(e.r||e.res||e.pain||e.sd||e.dr?.length||PMC.meaningful(e)))continue;')
R('const date=e.t&&Number.isFinite','const date=e.pmCoach?.d||e.t&&Number.isFinite')
R("return section('Performance lab','Training trends',","return PMC.weekly()+section('Performance lab','Training trends',")
R("+profile()+map(a)+annual()","+PMC.insights()+profile()+map(a)+PMC.mapPanel()+PMC.history04()+annual()")
# sync: coaching data stays on the device
R('function docBody(id){','// coaching data never leaves this device: it is removed before anything is queued for sync\nfunction docBody(id){ return PMC.strip(id, docBody0(id)); }\nfunction docBody0(id){')
R('function applyDoc(id, v){\n','function applyDoc(id, v){\n  v = PMC.keepLocal(id, v);\n')
R('if (body) await ref.set(JSON.parse(JSON.stringify(body)));','if (body) await ref.set(JSON.parse(JSON.stringify(PMC.strip(docId, body))));')
# plan resolver
R('function shortPlan(week, dayKey, lg){','function shortPlan(week, dayKey, lg){ return PMC.planApply(week, dayKey, lg, shortPlan0(week, dayKey, lg)); }\nfunction shortPlan0(week, dayKey, lg){')
R('return x && jgApply(papApply(lsApply(pstApply(focusRx(rotApply(x, week, dayKey)), week, dayKey), week), week, dayKey), dayKey); }','return x && PMC.swapApply(PMC.calf.apply(jgApply(papApply(lsApply(pstApply(focusRx(rotApply(x, week, dayKey)), week, dayKey), week), week, dayKey), dayKey), week, dayKey), week, dayKey); }')
R("  if (V.dayIdx === 0) return '';\n","  if (V.dayIdx === 0 || PMC.blockInfo('handstand hold')) return '';\n")
R('const L = RSTR[dk], map = {}; if (!L || !rsOn()) return map;','const L = (RSTR[dk] || []).filter(s => !PMC.blockInfo(s[0])), map = {}; if (!rsOn()) return map;')
R('  return [...A].some(a => PAINR[a] && PAINR[a].avoid.test(n));',"  return !!PMC.blockInfo(k && ALTS[k] ? ALTS[k][0][0] : 'flare b-twist') || [...A].some(a => PAINR[a] && PAINR[a].avoid.test(n));")
R('  const sg = skSuggest(k, L);\n','  const G0 = PMC.skGate(k, L, skSuggest(k, L)), sg = G0.sg;\n')
R("  if (sg) h += `<div class=\"tm-row\"><span","  if (G0.note) h += `<p class=\"mut pm-s\">${esc(G0.note)}</p>`;\n  if (sg) h += `<div class=\"tm-row\"><span")
R("      const e = lg.entries[row[0]]; if (!e) return;\n","      const e = lg.entries[row[0]]; if (!e || (e.pmCoach && e.pmCoach.segments)) return;\n")
# cycles
import re
R('function cycStart(passed){','// both cycle buttons use one checked write; the preview reads the same proposal\nfunction cycStart(passed){ return PMC.startCycle(PMC.propose(passed), PMC.revision()); }\nfunction cycStartOld_(passed){')
R("cycStart(Object.keys(V.cycPass || {}).filter(k => V.cycPass[k])); V.cycReview","if (!cycStart(Object.keys(V.cycPass || {}).filter(k => V.cycPass[k]))) return; V.cycReview")
R("cycStart([]); const n = cycN()","if (!cycStart([])) return; const n = cycN()")
R('Review and start Cycle ${n + 1}</button>','Review and start Cycle ${n + 1}</button> ${PMC.b(\'c-open\', \'Preview next cycle\', null, \'btn ghost\')}')
R('  let h = cycProgress();\n','  let h = PMC.my.section(\'all\') + PMC.calf.progress() + PMC.cycleEntry() + cycProgress();\n')
# Today
R('h += tvBanner() + cycCard(pos);','h += tvBanner() + (V.pmCyc ? PMC.cycleCard() : cycCard(pos)) + PMC.pinned() + PMC.calf.remind();')
R('Log results under Progress.</div></div>`; }',"Log results under Progress.${PMC.active().length ? ' Tests for a protected area stay out.' : ''}</div></div>`; }")
R("      h += recapCard(w) + questCard(w);","      h += recapCard(w) + `<div class=\"pm-row\">${PMC.b('w-go', 'Review this week', null, 'btn ghost')}</div>` + PMC.passes(questCard(w));")
R("  const OA = otAdjust(w, di); h += otAdjBanner(w, di, sess.rows);","  PMC.begin(); PMC.alsoReset(); h += PMC.checkCard(lg) + '<!--pmc-top-->';\n  const OA = otAdjust(w, di); h += otAdjBanner(w, di, sess.rows);")
R("+ painCard(w, di, SP) + retCard(w, di);","+ painCard(w, di, SP) + retCard(w, di) + PMC.restrictions('today');")
R("  h += `<div class=\"ready\"><span class=\"lbl\">Rest stretches</span>","  h += PMC.timeCard(w, dk, lg);\n  h += `<div class=\"ready\"><span class=\"lbl\">Rest stretches</span>")
R("Your last 3 sessions were marked Low readiness, so for 3 sessions","Three sessions in a row were marked Low readiness within your last five, so for now")
R("    if (SP.skip.has(code) && !opt) {","    if (SP.hard.has(code)) { if (opt) h += PMC.blockedRow(row, SP, lg?.entries?.[code]); else if (!TV && ALT_SLOTS[dk] && ALT_SLOTS[dk][0] === code) h += PMC.slotCard(w, dk, row, SP); return; }\n    if (SP.skip.has(code) && !opt) {")
R("prep = prep0.filter(p => !covered(p[1], DUPK));","prep = prep0.filter(p => !covered(p[1], DUPK) && !PMC.blockInfo(p[1]));")
R("    const changed = rx !== planned && elKey !== 'hold_ladder';","    rx = PMC.rowRx({ w, dk, code, name, st, lg, e: lg?.entries?.[code], rx, base: (planned && !/^(TEST|—|light)$/.test(planned)) ? adjustRx(planned, st.L, false) : planned });\n    const changed = rx !== planned && elKey !== 'hold_ladder';")
R("SP.focusT && SP.focusT.has(code) && !SP.on ? 'Half sets: focus block'","SP.time.has(code) ? 'Half sets: time budget' : SP.focusT && SP.focusT.has(code) && !SP.on ? 'Half sets: focus block'")
R("    if (open) {\n      h += `<div class=\"ex-body\">${noteV","    if (!off && !opt) h += (open ? PMC.also(name) + PMC.calf.tip(code, name, w, dk) : '');\n    if (!open) h = shut;\n    if (open) {\n      h += `<div class=\"ex-body\">${row.pmOrig ? PMC.swapBox(w, dk, row, e, SP) : ''}${noteV")
R("> Pain or joint discomfort</label>`;","> Pain or joint discomfort</label>`;\n      { const rs = [low && !isDeload(w) ? 'low readiness' : '', st.pain && !isDeload(w) ? 'pain last time' : '', SP.trim.has(code) ? 'shorter or adapted plan' : '', otHit ? 'other training' : ''].filter(Boolean); if (halve && rs.length > 1) h += `<p class=\"mut pm-s\">Volume reduced once · ${esc(rs.join(', '))}.</p>`; }\n      if (!off) h += PMC.setBox(code, name, String(rx), e) + PMC.todayBox(code, name) + (row.pmOrig ? '' : PMC.swapBox(w, dk, row, e, SP));")
R("((dk === 'D4' || dk === 'D6') ? comboCard() : '') + (TV ? '' : questCard(w));","((dk === 'D4' || dk === 'D6') ? PMC.passes(comboCard()) : '') + (TV ? '' : PMC.passes(questCard(w)));")
R("  return h;\n}\n\n/* ---------- PROGRESS","  return h.replace('<!--pmc-top-->', () => PMC.planCard());\n}\n\n/* ---------- PROGRESS")
# Settings, Guide, Prehab
R("Settings</div>` + syncCard() + `","Settings</div>` + syncCard() + PMC.settings() + `")
R("  return h;\n}\n\n/* ---------- SETTINGS","  h += PMC.sources();\n  return h;\n}\n\n/* ---------- SETTINGS")
R("You get a gentle session for today and what to change in your training.</p>`;","You get a gentle session for today and what to change in your training.</p>` + PMC.restrictions('care');")
# workout mode
R("  let o = document.getElementById('wm'); if (!V.wm)","  PMC.tick++;\n  let o = document.getElementById('wm'); if (!V.wm)")
R("<div class=\"wm-bars\">${bars}</div>","<div class=\"wm-bars\">${bars}</div>${PMC.wmClock()}")
R("    ${nx ? `<div class=\"wm-next\">","    ${q.items ? '' : PMC.wmEffort(q, e, fin)}\n    ${nx ? `<div class=\"wm-next\">")
R("aria-label=\"Next exercise\">›</button></div></div>`;\n","aria-label=\"Next exercise\">›</button></div></div>`;\n  PMC.guard(o);\n")
R("if (a === 'wm-open') { V.wm","if (a === 'wm-open') { PMC.clockStart(); V.wm")
R("e.sd = (e.sd || 0) >= k ? k - 1 : k; e.t = Date.now(); if (e.sd >= n && !e.r) e.r = 'right'; saveSession();","e.sd = (e.sd || 0) >= k ? k - 1 : k; e.t = Date.now(); PMC.reconcile(e); if (e.sd >= n && !e.r) { e.r = 'right'; e.pmCoach.ratingOrigin = 'automatic'; } PMC.setTime(e, q, n); PMC.restEnd(getLog(V.week, DAYKEYS[V.dayIdx])); saveSession();")
R("(e.sd === k)) tmStart(wmRest(q.rx, q.note), 'Rest · ' + q.name, 'rest');","(e.sd === k)) { tmStart(wmRest(q.rx, q.note), 'Rest · ' + q.name, 'rest'); PMC.restBegin(wmRest(q.rx, q.note)); }")
R("function tmStart(secs, label, kind){\n","function tmStart(secs, label, kind){\n  if (kind !== 'rest' && PMC.blockInfo(label)) { toast('Paused: this area is protected'); return; }\n")
# entries
R("return lg.entries[code] || (lg.entries[code] = { r:null, res:'', pain:false });","const had = lg.entries[code], e = had || (lg.entries[code] = { r:null, res:'', pain:false }); PMC.touch(code, e, lg, !had); return e;")
R("function saveSession(){ try{PMX.stamp()}","function saveSession(){ try{PMX.stamp();PMC.tick++;PMC.stamp(getLog(V.week, DAYKEYS[V.dayIdx]), V.week, DAYKEYS[V.dayIdx])}")
R("!e.ez && !e.sd && !(e.dr && e.dr.length)) delete","!e.ez && !e.sd && !(e.dr && e.dr.length) && !PMC.meaningful(e)) delete")
R("e.r = e.r === b.dataset.v ? null : b.dataset.v; e.t = Date.now();","e.r = e.r === b.dataset.v ? null : b.dataset.v; e.t = Date.now(); if (e.pmCoach) e.pmCoach.ratingOrigin = e.r ? 'manual' : null;")
R("V.confirmReset = false; render(); toast('Logs erased');","PMC.onReset(); saveLocal(); V.confirmReset = false; render(); toast('Logs erased');")
R("  S.profile = Object.assign({ startDate: S.profile.startDate, bw: 90 }, o.profile);","  const prevP = S.profile; S.profile = Object.assign({ startDate: S.profile.startDate, bw: 90 }, o.profile); PMC.keepRestrictions(prevP);")
# calves
R("  if (isPct || (elKey && EL[elKey].type === 'accum')) st.L = 0;","  if (isPct || (elKey && EL[elKey].type === 'accum')) st.L = 0;\n    if (PMC.calf.own(name) && /–|holds$/.test(planned || '')) { st.L = 0; st.why = []; }")
R("'FL','BT','KU','MC'].includes(code) ||","'FL','BT','KU','MC','CF1','CF2','CFA','HL'].includes(code) ||")
R(" {k:'bw',n:'Bodyweight',u:'kg',start:90,target:90,flat:true},\n];"," {k:'bw',n:'Bodyweight',u:'kg',start:90,target:90,flat:true},\n].concat(PMC.calf.METRICS);")
R("painApply(week, dayKey, fitPlan(week, dayKey, lg, z))","painApply(week, dayKey, PMC.calf.fit(fitPlan, week, dayKey, lg, z))")
R("const z0 = shortPlanRaw(week, dayKey, lg, z);","const z0 = PMC.calf.fit(shortPlanRaw, week, dayKey, lg, z);")
R("noRest(note) : note; if (tm) h +=","noRest(note) : note, cfT = PMC.calf.timers(name, rx); if (cfT) h += cfT; else if (tm) h +=")
R("    ${q.items ? '' : wmRestBlock(q, sd, n)}","    ${PMC.calf.wm(q, sd)}${q.items ? '' : wmRestBlock(q, sd, n)}")
# layout
R("<div class=\"tags\">${tags}</div></span><span class=\"rx\">${esc(rx||'—')}","<div class=\"tags\">${tags}</div>${open || off ? '' : PMC.layout.hint((timerSpec(rx, note) || {}).rest, hsRestOf(row, w, SP), RSM[code])}</span><span class=\"rx\">${esc(rx||'—')}")
R("    h += altChips(w, dk, code);\n","    const shut = h;\n    h += altChips(w, dk, code);\n")
R("const k1 = once('hs:' + hsR);","const k1 = true;")
R("Log benchmarks further down this page.","Log them in Log and history below.")
R("<span>${l}</span></button>`).join('');\n  if (focusId)","<span>${l}</span></button>`).join('');\n  if (!DESKTOP) PMC.layout.tabs();\n  if (focusId)")
R("    else if (a === 'pain') { const el","    else if (a === 'pain') { (V.fold = V.fold || {})['tc-adjust'] = true; render(); const el")
# my workouts
R(' return a.sort((a,b)=>a.t-b.t)\n}\nconst inDays',' a.push(...PMC.my.rows());return a.sort((a,b)=>a.t-b.t)\n}\nconst inDays')
R("  if (!TV && V.rest) return restPage();","  if (!TV && V.rest) return restPage() + PMC.my.section('day');")
R("  if (TV) h += tvHead(); else {","  if (TV) h += tvHead() + PMC.my.section('day'); else {")
R("  }).join('') + '</div>';\n  }\n","  }).join('') + '</div>' + PMC.my.section('day');\n  }\n")
R("    const d = dateOf(w, i);\n    return `<button class=\"day ${i===di","    const d = dateOf(w, i), my = PMC.my.on(iso(d)); if (my.length && (!dot || my.some(x => x.prog))) dot = `<em class=\"dot ${my.some(x => x.prog) ? '' : 'part'}\"></em>`;\n    return `<button class=\"day ${i===di")
R("days.push(n > 0 ? 2 : x ? 1 : 0); if (n > 0 && di < 6) sess++;","const my = PMC.my.on(iso(dateOf(w, di))), pr = di < 6 && my.some(m => m.prog); own += my.length; days.push(n > 0 || pr ? 2 : x || my.length ? 1 : 0); if ((n > 0 || pr) && di < 6) sess++;")
R("  let sess = 0, xtr = 0;","  let sess = 0, xtr = 0, own = 0;")
R("  return { w, c, days, sess, xtr, hold,","  return { w, c, days, sess, xtr, own, hold,")
R("const any = lg && Object.keys(lg.entries || {}).length;","const any = (lg && Object.keys(lg.entries || {}).length) || PMC.my.on(iso(d)).length;")
R("if (!p) break; if (p.rest) continue;","if (!p) break; if (p.rest && !PMC.my.on(iso(d)).length) continue;")
R("  return { F, why };","  PMC.my.load(w, di, F, why);\n  return { F, why };")
R("n ? '<em class=\"dot\"></em>' : ''","n || PMC.my.on(s).length ? '<em class=\"dot\"></em>' : ''",2)
R("R.xtr ? R.xtr + ' extra practice day'","R.own ? R.own + (R.own > 1 ? ' workouts of your own' : ' workout of your own') : '', R.xtr ? R.xtr + ' extra practice day'")
# render hooks, widget
R("  cycTargets();\n  if (WIDGET)","  PMC.tick++; cycTargets();\n  if (WIDGET)")
R("  try { wmRender(); } catch (e) {}\n","  try { PMC.layout.page(main); } catch (e) { console.warn(e); }\n  try { wmRender(); } catch (e) {}\n  PMC.guard(main); PMC.filmMount();\n")
R("&& !/\\(optional\\)|· optional/i.test(r[1] + ' ' + r[2][wi]));","&& !/\\(optional\\)|· optional/i.test(r[1] + ' ' + r[2][wi]) && !PMC.blockInfo(clean(r[1])));")
def patch(s):
    if 'id="pmc-js"' in s: raise SystemExit('already patched')
    a=s.index('function skillPage(){'); z=s.index("const zones={wrist:'Wrists'"); 
    s=s[:a]+"function skillPage(){\n if(PMC.pickSkill!=null){idx=PMC.pickSkill;PMC.pickSkill=null}\n return section('01 / Skill studio',skills[idx][0],PMC.skillCard(idx))+PMC.film(idx)+section('Existing program','Skill ladder',skillTree()+tab('progress','Full progress & records'))\n}\n"+s[z:]
    for o,n,c in P:
        k=s.count(o)
        if k!=c: raise SystemExit(f'anchor x{k}: {o[:110]!r}')
        s=s.replace(o,n)
    # remove the replaced cycle starter
    a=s.index('function cycStartOld_(passed){'); z=s.index('function cycCard(pos){'); return s[:a]+s[z:]
if __name__=='__main__':
    src,out=sys.argv[1:3]; open(out,'w').write(patch(open(src).read()))
