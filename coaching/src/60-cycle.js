/* 06 · next-cycle programming — 12 · session time — 10 · video journal */
(() => {
const { C, D, E, commit, setting, events, b, SAFE, card, fmD, today, redraw, H, HC, SK, day, worked, setN } = PMC;

/* ===== 06 ===== */
const hash = s => { let x = 5381; for (let i = 0; i < s.length; i++) x = (x * 33 ^ s.charCodeAt(i)) >>> 0; return x.toString(36); };
const revision = (s = S) => { const p = s.profile; return hash(JSON.stringify([s.logs, p.levels, p.carry, p.cycle, p.startDate, p.sk, ((p.pmCoach || {}).restrictions || []), s.metrics])); };
const nextStart = () => { const t = new Date(), m = mondayOf(t); if (iso(m) !== iso(t)) m.setDate(m.getDate() + 7); return iso(m); };
// pure proposal: reads the current state, writes nothing
function propose(passed, keep, start) {
  const end = levelsBefore(13, 0), carry = Object.assign({}, S.profile.carry || {}), added = {}, items = [];
  Object.entries(end).forEach(([name, st]) => { if (PMC.calf.own(name)) return; const up = Math.max(0, st.L - 1); if (!up) return; const now = carry[name] || 0, blk = !!(PMC.blockInfo(name) || PMC.softBlock(name)), k = !!(keep || {})[name], to = blk || k ? now : Math.min(6, now + up); items.push({ name, now, to, blk, keep: k }); if (to > now || (!blk && !k)) { carry[name] = to; added[name] = up; } });
  const ps = (passed || []).filter(k => EL[k] && !PMC.blockInfo(EL[k].name));
  return { from: cycN(), start: start || nextStart(), carry, added, items, passed: ps };
}
function applyTo(s, p) {
  const f = s.profile, lv = Object.assign({}, f.levels || {});
  p.passed.forEach(k => { const e = EL[k], c = lv[k] != null ? lv[k] : e.start; lv[k] = e.type === 'accum' ? Math.max(5, c + 5) : Math.max(0, Math.min(e.vers.length, c + 1)); });
  if (p.passed.length) f.levels = lv;
  f.cycles = (f.cycles || []).concat([{ n: p.from, start: f.startDate, end: today(), added: p.added, passed: p.passed }]);
  f.carry = p.carry; f.cycle = p.from + 1; f.startDate = p.start;
}
const canStart = (draft, live) => draft.from === live.cycle && draft.revision === live.revision && !live.receipts[draft.from];
// every way of starting a cycle goes through this single write
function startCycle(p, rev, extra) {
  return commit(h => {
    const live = { cycle: +(h.S.profile.cycle || 1), revision: revision(h.S), receipts: (h.S.profile.pmCoach || {}).cycleReceipts || {} };
    if (!canStart({ from: p.from, revision: rev }, live)) { V.pmStale = true; return false; }
    const f = h.S.profile, prev = { start: f.startDate, end: today(), carry: f.carry || {}, levels: f.levels || {}, sk: f.sk || {}, focus: f.focus || null, skills: ((f.pmCoach || {}).skillBySide) || {} }, c = h.C();
    applyTo(h.S, p);
    c.cycleReceipts = Object.assign({}, c.cycleReceipts || {}, { [p.from]: { to: p.from + 1, at: Date.now(), previous: JSON.parse(JSON.stringify(prev)), accepted: { carry: p.added, passed: p.passed, focus: (extra || {}).focus || [] } } });
    if (extra && extra.focus) c.priorities = extra.focus; if (extra && extra.minutes) c.defaultMinutes = extra.minutes; c.cycleDraft = null;
  }, ['profile']);
}
function withState(p, fn) { const o = S, tv = TV, c = JSON.parse(JSON.stringify(S)); applyTo(c, p); S = c; TV = null; PMC.tick++; try { return fn(); } finally { S = o; TV = tv; PMC.tick++; } }
const FOC = () => [['oahs', 'One-arm handstand'], ['bt', 'B-twist'], ['flare', 'Flare'], ['mc', 'Macaco'], ['AF', 'Aú de frente'], ['hb', 'Hollowback'], ['bridge', 'Bridge'], ['press', 'Press'], ['planche', 'Planche'], ['ku', 'Kip-up']];
function curFocus() { const c = C().priorities; if (c && c.length) return c.slice(); const A = [altChoice(1, 'D5'), altChoice(1, 'D6')].filter(Boolean).map(k => ({ AF: 'AF', HB: 'hb', ME: 'mc' }[k])).filter(Boolean); return ['oahs'].concat(A.length ? A : ['bt', 'flare']); }
function openCycle() { const d = C().cycleDraft; V.pmCyc = d && d.from === cycN() ? { start: d.start, focus: d.focus.slice(), keep: Object.assign({}, d.choices.keep), pass: Object.assign({}, d.choices.pass), minutes: d.choices.minutes, rev: d.revision } : { start: nextStart(), focus: curFocus(), keep: {}, pass: {}, minutes: C().defaultMinutes || 120, rev: revision() }; PMC.backGuard(); }
const propNow = () => { const Y = V.pmCyc; return propose(Object.keys(Y.pass).filter(k => Y.pass[k]), Y.keep, Y.start); };
function cycleCard() {
  const Y = V.pmCyc, p = propNow(), n = cycN(), pos = todayPos(), stale = Y.rev !== revision() || V.pmStale, ff = fatigueFlag(), ch = p.items.filter(x => x.to > x.now).length + p.passed.length;
  let h = `<p class="mut pm-s">Nothing changes until you start it. ${pos.before || pos.after ? '' : `You are in week ${pos.week} of cycle ${n}; starting now would end it early.`}</p>`;
  if (stale) h += `<div class="banner warn"><div>Your training log changed. Refresh the preview.<div>${b('c-ref', 'Refresh', null, 'btn')}</div></div></div>`;
  h += `<label class="pm-f">Starts (a Monday)<input type="date" data-pmc="c-start" min="${nextStart()}" value="${Y.start}"></label>`;
  h += `<div class="pm-s"><b>Priorities</b></div><div class="pm-row">${FOC().map(([k, l]) => b('c-foc', l, { k }, 'chip ' + (Y.focus.includes(k) ? 'on' : ''))).join('')}</div><p class="mut pm-s">Used to order your weekly review and notes. The program itself keeps its structure.</p>`;
  h += `<div class="pm-s"><b>Session time</b></div><div class="pm-row">${[45, 60, 90, 120].map(m => b('c-min', m + ' min', { v: m }, 'chip ' + (Y.minutes === m ? 'on' : ''))).join('')}</div>`;
  const LR = nm => { const x = events().filter(q => q.name === nm && (q.r || q.res)).pop(); return x ? [x.res, x.r && (RATINGS.find(q => q[0] === x.r) || [])[1], fmD(x.d)].filter(Boolean).join(' · ') : 'no result logged'; };
  h += `<h4>Proposed changes · ${ch}</h4>${ff.flag ? '<p class="pm-s">Fatigue is flagged right now. Keeping your current starting levels is a reasonable choice.</p>' : ''}`;
  h += p.items.length ? `<ul class="pm-list">${p.items.map(x => `<li><b>${esc(x.name)}</b> · carry ${x.now} → ${x.to}<br><span class="mut pm-s">Last: ${esc(LR(x.name))}</span>${x.blk ? '<br><span class="pm-s">Restricted movements remain protected.</span>' : `<label class="pm-c"><input type="checkbox" data-pmc="c-keep" data-n="${esc(x.name)}" ${x.keep ? 'checked' : ''}> Keep current starting level</label>`}</li>`).join('')}</ul>` : '<p>Same starting prescription · insufficient comparable results.</p>';
  const el = Object.keys(EL).filter(k => EL[k].type !== 'accum' && lvl(k) < EL[k].vers.length);
  h += `<details><summary>Levels you passed in week 12</summary>${el.map(k => { const bl = PMC.blockInfo(EL[k].name); return `<label class="pm-c"><input type="checkbox" data-pmc="c-pass" data-k="${k}" ${Y.pass[k] ? 'checked' : ''} ${bl ? 'disabled' : ''}> ${esc(EL[k].name)} <span class="mut pm-s">now: ${esc(lvlLabel(k))}${bl ? ' · protected' : ''}</span></label>`; }).join('')}</details>`;
  h += `<h4>The 12 weeks</h4>${Array.from({ length: 12 }, (_, i) => i + 1).map(w => `<div class="pm-wk">${b('c-wk', `Week ${w} · ${isDeload(w) ? 'Deload' : w === 12 ? 'Test week' : esc(phaseOf(w).name)}`, { w }, 'pm-wkb')}${Y.w === w ? weekHTML(p, w) : ''}</div>`).join('')}`;
  if (Y.confirm) h += `<div class="pm-item"><b>Start cycle ${n + 1} on ${fmD(p.start)}?</b><ul class="pm-list">${p.items.filter(x => x.to > x.now).map(x => `<li>${esc(x.name)}: +${x.to - x.now}</li>`).join('')}${p.passed.map(k => `<li>${esc(EL[k].name)}: one level up</li>`).join('') || (ch ? '' : '<li>No level changes</li>')}</ul><p class="pm-s">Starting a cycle keeps your previous logs.</p><div class="pm-row">${b('c-go', 'Yes, start', null, 'btn')}${b('c-no', 'Not yet', null, 'btn ghost')}</div></div>`;
  else h += `<div class="pm-row">${b('c-conf', 'Start cycle ' + (n + 1), null, 'btn')}${b('c-wk', 'Preview week 1', { w: 1 }, 'btn ghost')}${b('c-save', 'Save draft', null, 'btn ghost')}${b('c-x', 'Cancel', null, 'btn ghost')}</div>`;
  return card('Preview: cycle ' + (n + 1), h, ['PM', 'A', 'B'], 'id="pm-cyc"');
}
function weekHTML(p, w) { return withState(p, () => { const lvs = {}; return `<div class="pm-pad">${DAYKEYS.slice(0, 6).map((dk, i) => { const s = sessionOf(w, dk); return `<details><summary>${DAYSHORT[i]} · ${esc(s.title)}</summary><ul class="pm-list">${s.rows.filter(r => r[2].some(Boolean)).map(r => { const d = r[2][(w - 1) % 4], n = clean(r[1]), cy = carryOf(n), el = r[5] && EL[r[5]] && EL[r[5]].type === 'accum'; return `<li>${esc(n)} · <span class="num">${esc(!d || d === '—' ? 'not this week' : /%/.test(d) || el || /^(TEST|light)$/.test(d) ? d : adjustRx(d, cy, false))}</span></li>`; }).join('')}</ul></details>`; }).join('')}<p class="mut pm-s">Sunday · Rest</p></div>`; }); }
H['c-open'] = () => { openCycle(); redraw(); const t = document.getElementById('pm-cyc'); if (t) t.scrollIntoView(); };
H['c-x'] = () => { V.pmCyc = null; V.pmStale = false; redraw(); };
H['c-ref'] = () => { V.pmCyc.rev = revision(); V.pmStale = false; V.pmCyc.confirm = false; redraw(); };
HC['c-start'] = el => { if (!el.value) return; const m = iso(mondayOf(parseISO(el.value))); V.pmCyc.start = m < nextStart() ? nextStart() : m; redraw(); };
H['c-foc'] = (el, d) => { const f = V.pmCyc.focus; V.pmCyc.focus = f.includes(d.k) ? f.filter(x => x !== d.k) : f.concat(d.k); redraw(); };
H['c-min'] = (el, d) => { V.pmCyc.minutes = +d.v; redraw(); };
HC['c-keep'] = (el, d) => { V.pmCyc.keep[d.n] = el.checked; redraw(); };
HC['c-pass'] = (el, d) => { V.pmCyc.pass[d.k] = el.checked; redraw(); };
H['c-wk'] = (el, d) => { V.pmCyc.w = V.pmCyc.w === +d.w ? 0 : +d.w; redraw(); };
H['c-conf'] = () => { V.pmCyc.confirm = true; redraw(); };
H['c-no'] = () => { V.pmCyc.confirm = false; redraw(); };
H['c-save'] = () => { const Y = V.pmCyc; if (commit(h => { h.C().cycleDraft = { from: cycN(), revision: Y.rev, start: Y.start, focus: Y.focus, choices: { keep: Y.keep, pass: Y.pass, minutes: Y.minutes } }; })) toast('Draft saved'); };
H['c-go'] = () => { const Y = V.pmCyc; if (!Y) return; const p = propNow(); if (startCycle(p, Y.rev, { focus: Y.focus, minutes: Y.minutes })) { V.pmCyc = null; V.cycReview = false; V.cycPass = {}; const q = todayPos(); V.week = q.week; V.dayIdx = q.dayIdx; V.open = null; V.tab = 'today'; render(); window.scrollTo(0, 0); toast('Cycle ' + (p.from + 1) + ' is set'); } else redraw(); };
const cycleEntry = () => V.pmCyc ? cycleCard() : `<div class="card pm-coach"><div class="pm-h"><h3>Next cycle</h3>${b('c-open', C().cycleDraft && C().cycleDraft.from === cycN() ? 'Open your draft' : 'Preview next cycle')}</div></div>`;

/* ===== 12 ===== */
const blockSec = (n, work, rest, setup) => n > 0 ? setup + n * work + (n - 1) * rest : 0;
const noClock = lg => lg ? Object.assign({}, lg, { pmCoach: Object.assign({}, D(lg), { clock: null }) }) : null;
function rowSec(q, left) {
  const w = workSecs(q.rx), side = /\/(side|arm|leg)|per (side|arm|leg)/.test(q.rx) ? 2 : 1, reps = PMC.targetReps(q.rx), n = wmSets(q.rx), k = left == null ? n : left;
  if (q.items) return q.items.filter(d => !d[3]).reduce((s, d) => s + (drillSecs(d[1]) || 40), 0);
  const past = events().filter(x => x.name === q.name && x.dur && x.planned === n).slice(-3).map(x => x.dur).sort((a, z) => a - z);
  if (past.length === 3 && k) return Math.round(past[1] * k / n);
  if (setN(q.rx) == null) return Math.round((estRowSecs([q.code, q.name, [q.rx], q.note, ''], q.rx) + 60) * k / Math.max(1, n));
  return blockSec(k, (w || (reps || 8) * 4) * side, wmRest(q.rx, q.note), 60);
}
function remaining() { const lg = PMC.curLg(), g = {}; let t = 0; WMQ.forEach(q => { if (wmDone(q, lg)) return; const e = (lg && lg.entries[q.code]) || {}, s = rowSec(q, Math.max(1, wmSets(q.rx) - (e.sd || 0))), m = String(q.lbl || '').match(/^([A-Z])\d$/); if (m) (g[m[1]] = g[m[1]] || []).push(s); else t += s; }); Object.values(g).forEach(a => { a.sort((x, z) => z - x); t += a[0] + a.slice(1).reduce((s, x) => s + x * .35, 0); }); return Math.round(t); }
// optional work first, then accessories in the existing short-session order, then existing half-set versions
function cutPlan(w, dk, lg, budget) {
  const lx = noClock(lg), z = shortPlan(w, dk, lx), sess = sessionOf(w, dk), e = (SHORT['P' + (P.phases.indexOf(phaseOf(w)) + 1)] || {})[dk], om = [], tr = [], est = () => estSessionMin(w, dk, z), full = est();
  if (!sess) return { full, est: full, om, tr, fits: true };
  const row = c => sess.rows.find(r => r[0] === c), prep = r => !r[2].some(Boolean) || /^A\d?$/.test(r[0]) || PREPC.includes(r[0]) || (PMC.vof(clean(r[1])) || {}).kind === 'prep', ok = r => r && !prep(r) && !z.skip.has(r[0]) && !worked(lg && lg.entries[r[0]]);
  const opt = sess.rows.filter(r => (/\(optional\)|optional/i.test(r[1] + ' ' + (r[2][(w - 1) % 4] || ''))) && !z.skip.has(r[0]) && !worked(lg && lg.entries[r[0]])).map(r => r[0]);
  for (const c of opt) { if (est() <= budget) break; om.push(c); z.skip.add(c); }
  if (e) for (const c of ('CFS,CFH,HL,CFA,' + e[0]).split(',')) { if (est() <= budget) break; const r = row(c); if (!ok(r) || isSkillRow(r)) continue; om.push(c); z.skip.add(c); }
  if (e) for (const c of (e[1] + ',CF1,CF2').split(',')) { if (est() <= budget) break; const r = row(c); if (!ok(r) || isSkillRow(r) || z.trim.has(c) || isDeload(w)) continue; tr.push(c); z.trim.add(c); }
  return { full, est: est(), om, tr, fits: est() <= budget };
}
const setClock = f => commit(h => { const x = h.D(h.log(V.week, PMC.curDk())); x.clock = Object.assign({ budgetMin: C().defaultMinutes || 120, startAt: null, deadlineAt: null, pausedMs: 0, restEvents: [], omitted: [], trim: [], estimateVersion: 1 }, x.clock || {}); f(x.clock, h); });
const nm = (w, dk, c) => { const r = sessionOf(w, dk).rows.find(x => x[0] === c); return r ? clean(r[1]) : c; };
function timeCard(w, dk, lg) {
  if (TV) return '';
  const k = D(lg).clock || {}, cur = k.budgetMin || C().defaultMinutes || 120, F = V.pmCut, cust = ![45, 60, 90, 120].includes(cur);
  let h = `<div class="ready" style="flex-wrap:wrap"><span class="lbl">Time today</span>${[45, 60, 90, 120].map(m => b('t-min', m + ' min', { v: m }, 'chip ' + (cur === m ? 'on' : ''))).join('')}${b('t-cus', cust ? cur + ' min' : 'Custom', null, 'chip ' + (cust ? 'on' : ''))}</div>`;
  if (V.pmCus) h += `<div class="pm-row"><label class="pm-f" style="margin:0">Minutes<input type="text" inputmode="numeric" id="pm-cusv" style="width:90px"></label>${b('t-cusok', 'Set', null, 'btn')}</div>`;
  if ((k.omitted || []).length || (k.trim || []).length) h += `<div class="pm-note"><b>Shorter plan for ${cur} min</b><p class="pm-s">${(k.omitted || []).map(c => esc(nm(w, dk, c)) + ' · Optional · skip today').concat((k.trim || []).map(c => esc(nm(w, dk, c)) + ' · half sets')).join('<br>')}</p><p class="mut pm-s">Warm-up is kept. Rest time stays unchanged.</p>${b('t-undo', 'Undo')}</div>`;
  if (F && F.w === w && F.dk === dk) {
    const c = cutPlan(w, dk, lg, F.m), over = c.full - F.m;
    h += card(over > 0 ? `${over} minute${over === 1 ? '' : 's'} over target` : 'It fits', over <= 0 ? `<p>The session is about ${fmtDur(c.full)}. No cuts needed.</p>${b('t-keep', 'Keep session', null, 'btn')}` :
      `<p class="pm-s">Estimate: ${fmtDur(c.full)} → ${fmtDur(c.est)}.</p><ul class="pm-list">${c.om.map(x => `<li>${esc(nm(w, dk, x))} · Optional · skip today</li>`).join('')}${c.tr.map(x => `<li>${esc(nm(w, dk, x))} · half sets</li>`).join('')}<li>Warm-up · Kept for preparation</li></ul>${c.fits ? '' : `<p><b>The full priority block needs about ${c.est} minutes.</b> Choose a smaller complete block or finish earlier.</p>`}<p class="mut pm-s">Rest time stays unchanged. Skipped work is never marked as done.</p><div class="pm-row">${b('t-use', 'Use shorter plan', null, 'btn')}${b('t-keep', 'Keep session', null, 'btn ghost')}</div>`, ['PM', 'A', 'G']);
    h += `<label class="pm-c pm-s"><input type="checkbox" id="pm-rem"> Remember duration</label>`;
  }
  return h;
}
const budget = m => { if (!Number.isInteger(m) || m < 10 || m > 300) return toast('Choose 10 to 300 minutes'); V.pmCus = false; V.pmCut = { w: V.week, dk: PMC.curDk(), m }; redraw(); };
H['t-min'] = (el, d) => budget(+d.v);
H['t-cus'] = () => { V.pmCus = !V.pmCus; redraw(); };
H['t-cusok'] = () => budget(PMC.num((document.getElementById('pm-cusv') || {}).value));
const remember = h => { if ((document.getElementById('pm-rem') || {}).checked) h.C().defaultMinutes = V.pmCut.m; };
const doUse = cut => { const F = V.pmCut, c = cut && cutPlan(F.w, F.dk, getLog(F.w, F.dk), F.m); if (setClock((k, h) => { const was = k.budgetMin; k.was = was; k.budgetMin = F.m; k.omitted = c ? c.om : []; k.trim = c ? c.tr : []; if (k.startAt && was !== F.m) k.deadlineAt = k.startAt + F.m * 60000 + (k.pausedMs || 0); remember(h); })) { V.pmCut = null; redraw(); } };
H['t-use'] = () => doUse(true);
H['t-keep'] = () => doUse(false);
H['t-undo'] = () => { if (setClock(k => { k.omitted = []; k.trim = []; if (k.was) { if (k.startAt) k.deadlineAt += (k.was - k.budgetMin) * 60000; k.budgetMin = k.was; delete k.was; } })) redraw(); };
function clockStart() { const lg = PMC.curLg(), k = D(lg).clock || {}; if (k.startAt && !k.finishedAt) return; const p = todayPos(); if (p.week !== V.week || p.dayIdx !== V.dayIdx) return; setClock(c => { if (c.finishedAt) { delete c.finishedAt; if (c.startAt) return; } c.startAt = Date.now(); c.deadlineAt = c.startAt + c.budgetMin * 60000; }); }
const hm = t => new Date(t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
function wmClock() {
  const lg = PMC.curLg(), k = D(lg).clock; if (!k || !k.startAt || k.finishedAt) return '';
  const left = remaining(), now = Date.now(), fin = now + left * 1000, over = Math.round((fin - k.deadlineAt) / 60000), R = k.restEvents || [], sum = f => R.reduce((s, r) => s + (r[f] || 0), 0);
  return `<div class="pm-clock" id="pm-clock"><div><b class="num">${k.pausedAt ? 'Paused' : hm(fin)}</b><span>Estimated finish</span></div><div><b class="num">≈ ${fmtDur(Math.max(0, Math.round(left / 60)))}</b><span>Remaining work</span></div><div><b class="num">${fmtT(sum('p'))} / ${fmtT(sum('a'))}</b><span>Rest planned / actual</span></div></div>${V.pmJump ? `<div class="pm-note"><b>Confirm remaining time</b><p class="pm-s">The app was away for a while. Your target finish is ${hm(k.deadlineAt)}.</p><div class="pm-row">${b('t-jok', 'Keep ' + hm(k.deadlineAt))}${b('t-ext', 'Add 15 min')}</div></div>` : ''}<div class="pm-row pm-clk">${over > 0 ? `<span class="pm-s"><b>${over} min over target</b></span>${b('t-rev', 'Review time cuts')}${b('t-ext', '+15 min')}` : ''}${b('t-pause', k.pausedAt ? 'Resume' : 'Pause')}${b('t-fin', 'Finish now')}</div>`;
}
H['t-jok'] = () => { V.pmJump = false; wmRender(); };
H['t-ext'] = () => { V.pmJump = false; if (setClock(k => { k.deadlineAt += 15 * 60000; k.budgetMin += 15; })) wmRender(); };
H['t-pause'] = () => { if (setClock(k => { const n = Date.now(); if (k.pausedAt) { const g = n - k.pausedAt; k.pausedMs += g; k.deadlineAt += g; delete k.pausedAt; } else k.pausedAt = n; })) wmRender(); };
H['t-rev'] = () => { const k = D(PMC.curLg()).clock, used = Math.round((Date.now() - k.startAt - (k.pausedMs || 0)) / 60000); void used; V.wm = null; wmRender(); V.pmCut = { w: V.week, dk: PMC.curDk(), m: k.budgetMin }; redraw(); window.scrollTo(0, 0); };
H['t-fin'] = () => { if (setClock(k => { k.finishedAt = Date.now(); })) { V.wm = null; TM = null; tmRender(); redraw(); toast('Session finished. Unlogged exercises stay unlogged.'); } };
let rest = null;
const restBegin = p => { rest = { at: Date.now(), p }; };
function restEnd(lg) { if (!rest) return; const k = lg && lg.pmCoach && lg.pmCoach.clock; if (k && k.startAt) k.restEvents = (k.restEvents || []).concat([{ at: rest.at, p: rest.p, a: Math.min(3600, Math.round((Date.now() - rest.at) / 1000)) }]).slice(-80); rest = null; }
function setTime(e, q, n) { const x = e.pmCoach || (e.pmCoach = { v: PMC.VER, d: today() }); if ((e.sd || 0) >= 1 && !x.t0) x.t0 = Date.now(); if ((e.sd || 0) >= n && x.t0 && !x.dur) { const s = Math.round((Date.now() - x.t0) / 1000) + (workSecs(q.rx) || 30); if (s < 5400 && n > 1 && s >= (n - 1) * wmRest(q.rx, q.note) * .5) x.dur = s; } }
let mono = null;
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') mono = Date.now(); else { if (mono && V.wm && Date.now() - mono > 20 * 60000) V.pmJump = true; mono = null; if (V.wm) wmRender(); } });
setInterval(() => { const el = document.getElementById('pm-clock'); if (!el || !V.wm) return; const t = document.createElement('div'); t.innerHTML = wmClock(); const n = t.querySelector('#pm-clock'); if (n) el.innerHTML = n.innerHTML; }, 20000);

/* ===== 10 ===== */
const FM = { url: [null, null], meta: [null, null], t: [0, 0], marks: [[], []], pts: [], mode: '', link: false, off: [0, 0], fps: [0, 0], side: null, cue: '', keep: '', lose: '', skill: 0, rev: null, warn: [0, 0], undo: null };
PMC.FM = FM;
function angle(a, b2, c) { const x = a[0] - b2[0], y = a[1] - b2[1], u = c[0] - b2[0], v = c[1] - b2[1]; if (!Math.hypot(x, y) || !Math.hypot(u, v)) return null; return Math.atan2(Math.abs(x * v - y * u), x * u + y * v) * 180 / Math.PI; }
// the picture inside the player, without the black bars
function vrect(v) { const W = v.clientWidth, Hh = v.clientHeight, w = v.videoWidth, h = v.videoHeight; if (!w || !h) return null; const s = Math.min(W / w, Hh / h); return { x: (W - w * s) / 2, y: (Hh - h * s) / 2, w: w * s, h: h * s }; }
const vid = i => document.getElementById('pmv' + i), ink = i => document.getElementById('pmi' + i);
function film(i) {
  FM.skill = i; const lb = j => FM.fps[j] ? ['Previous frame', 'Next frame'] : ['Back 0.04 s', 'Forward 0.04 s'], att = ((S.profile.os2 || {}).attempts || []).filter(a => a.skill === i).slice(-12).reverse();
  let h = `<section class="os pm-film"><div class="tag2">02 / Technique review</div><h2>Compare two clips</h2><p>Choose clips from this device. The videos themselves are never copied or stored in the app.</p>${FM.rev ? `<div class="note2">Review from ${esc(fmD(FM.rev.date))}. Reselect the video to replay it with your marks.</div>` : ''}<div class="films">${[0, 1].map(j => `<div><label>${j ? 'Reference' : 'Your attempt'}<input type="file" data-pmc="f-file" data-j="${j}" accept="video/*"></label>${FM.url[j] ? `<div class="filmframe"><video id="pmv${j}" playsinline muted controls preload="auto"></video><canvas id="pmi${j}" ${FM.mode ? '' : 'style="pointer-events:none"'}></canvas></div><div class="flex2">${b('f-step', lb(j)[0], { j, d: -1 }, '')}${b('f-step', lb(j)[1], { j, d: 1 }, '')}</div><small id="pma${j}"></small>${FM.warn[j] ? `<p>This may be a different clip. Check before applying marks. ${b('f-apply', 'Apply marks anyway', { j }, '')}</p>` : ''}` : `<small>${FM.rev && FM.rev.clips[j] ? 'Reselect clip · ' + Math.round(FM.rev.clips[j].duration * 10) / 10 + ' s' : 'No clip chosen'}</small>`}</div>`).join('')}</div>`;
  h += `<div class="flex2">${b('f-play', 'Play / pause both', null, '')}${[[.25, '¼×'], [.5, '½×'], [1, '1×']].map(([v, l]) => b('f-speed', l, { v }, '')).join('')}<button type="button" data-pmc="f-link" aria-pressed="${FM.link}">${FM.link ? 'Starts linked' : 'Link starts here'}</button></div><div class="flex2"><button type="button" data-pmc="f-mode" data-v="line" aria-pressed="${FM.mode === 'line'}">Draw line</button><button type="button" data-pmc="f-mode" data-v="angle" aria-pressed="${FM.mode === 'angle'}">Measure angle</button>${b('f-undo', 'Undo mark', null, '')}${b('f-clear', 'Clear marks', null, '')}</div><small>For an angle tap three points, the joint second. These are 2D screen angles. Camera position affects the result.</small>`;
  h += `<h3>${FM.rev ? 'Edit this review' : 'Save review'}</h3><div class="flex2">${['Left', 'Right', 'Both'].map(s => `<button type="button" data-pmc="f-side" data-v="${s}" aria-pressed="${(FM.side || PMC.sideOf(i)) === s}">${s}</button>`).join('')}</div><label>What stayed consistent?<input type="text" maxlength="240" id="pmf-keep" value="${esc(FM.keep)}"></label><label>Where did control change?<input type="text" maxlength="240" id="pmf-lose" value="${esc(FM.lose)}"></label><label>One cue for next time<input type="text" maxlength="240" id="pmf-cue" value="${esc(FM.cue)}"></label><label>Linked practice (optional)<select id="pmf-att"><option value="">None</option>${att.map(a => `<option value="${a.id}" ${FM.att === String(a.id) ? 'selected' : ''}>${esc(a.d)} · ${esc(a.side)} · ${a.ok}/${a.n}</option>`).join('')}</select></label><label class="pm-c"><input type="checkbox" id="pmf-pb" ${FM.pb ? 'checked' : ''} style="display:inline-block;width:auto;min-height:0"> Mark as personal best</label><div class="flex2">${b('f-save', 'Save review', null, 'hot2')}${FM.rev ? b('f-new', 'Start a new review', null, '') : ''}</div><small>Review saved on this device. Reselect the video to replay it.</small>`;
  const L = (C().film || []).filter(x => x.skillId === SK[i].id).slice().reverse();
  h += `${FM.undo ? `<p>Review deleted. ${b('f-undel', 'Undo', null, '')}</p>` : ''}<details ${V.pmFO ? 'open' : ''}><summary>Previous reviews · ${L.length}</summary>${L.map(x => `<div class="box2" style="margin-bottom:8px"><b>${esc(fmD(x.date))} · ${esc(x.side)}${x.pb ? ' · ★ personal best' : ''}</b><br><small>${esc((PMC.nodeOf(i, x.node) || {}).l || '')} · ${x.clips.filter(Boolean).reduce((s, c) => s + c.marks.length, 0)} marks</small>${x.keep ? `<p>Consistent: ${esc(x.keep)}</p>` : ''}${x.lose ? `<p>Control changed: ${esc(x.lose)}</p>` : ''}${x.cue ? `<p>Cue: ${esc(x.cue)}</p>` : ''}<div class="flex2">${b('f-open', 'Open', { id: x.id }, '')}${b('f-del', 'Delete', { id: x.id }, '')}</div></div>`).join('') || '<p>No review yet.</p>'}</details><div class="pm-row">${PMC.src(['PM', 'V'])}</div></section>`;
  return h;
}
const grabF = () => { ['keep', 'lose', 'cue'].forEach(k => { const e = document.getElementById('pmf-' + k); if (e) FM[k] = e.value; }); const a = document.getElementById('pmf-att'); if (a) FM.att = a.value; const p = document.getElementById('pmf-pb'); if (p) FM.pb = p.checked; [0, 1].forEach(j => { const v = vid(j); if (v && v.readyState) FM.t[j] = v.currentTime; }); };
function fdraw(j) {
  const v = vid(j), c = ink(j), r = v && vrect(v); if (!c || !r) return; if (c.width !== v.clientWidth || c.height !== v.clientHeight) { c.width = v.clientWidth; c.height = v.clientHeight; }
  const g = c.getContext('2d'), col = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#e7c457'; g.clearRect(0, 0, c.width, c.height); g.strokeStyle = g.fillStyle = col; g.lineWidth = 3; g.font = '700 15px sans-serif';
  const X = p => [r.x + p[0] * r.w, r.y + p[1] * r.h], P2 = (pts, kind) => { g.beginPath(); pts.map(X).forEach(([x, y], n) => n ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); pts.map(X).forEach(([x, y]) => g.fillRect(x - 4, y - 4, 8, 8)); if (kind === 'angle' && pts.length === 3) { const a = ang(pts, v); if (a != null) { const [x, y] = X(pts[1]); g.fillText(Math.round(a) + '°', x + 10, y - 10); } } };
  const now = FM.warn[j] ? [] : FM.marks[j].filter(m => Math.abs(m.t - v.currentTime) < .3); now.forEach(m => P2(m.points, m.kind)); if (FM.pj === j && FM.pts.length) P2(FM.pts, '');
  const t = document.getElementById('pma' + j); if (t) t.textContent = now.filter(m => m.kind === 'angle').map(m => { const a = ang(m.points, v); return a == null ? 'No angle: two points are the same' : Math.round(a) + '°'; }).join(' · ') + (FM.marks[j].length && !now.length && !FM.warn[j] ? `${FM.marks[j].length} mark(s) at ${[...new Set(FM.marks[j].map(m => m.t.toFixed(1) + ' s'))].join(', ')}` : '');
}
const ang = (p, v) => angle(...p.map(q => [q[0] * v.videoWidth, q[1] * v.videoHeight]));
function filmMount() {
  if (V.tab !== 'skills') { FM.url.forEach(u => u && URL.revokeObjectURL(u)); FM.url = [null, null]; FM.fps = [0, 0]; return; }
  [0, 1].forEach(j => { const v = vid(j); if (!v || !FM.url[j]) return; v.src = FM.url[j];
    v.addEventListener('loadedmetadata', () => { FM.meta[j] = { duration: v.duration, w: v.videoWidth, h: v.videoHeight }; try { v.currentTime = Math.min(FM.t[j] || 0, v.duration || 0); } catch (e) {} const o = FM.rev && FM.rev.clips[j]; if (o && FM.fresh === j) { FM.fresh = null; if (Math.abs(o.duration - v.duration) > .15 || o.w !== v.videoWidth || o.h !== v.videoHeight) { FM.warn[j] = 1; grabF(); redraw(); return; } } fdraw(j); });
    v.addEventListener('error', () => { toast('This clip can’t play here. Choose another local video.'); });
    ['seeked', 'timeupdate', 'pause'].forEach(n => v.addEventListener(n, () => fdraw(j)));
    if (v.requestVideoFrameCallback) { let last = null; const L = [], f = (n, m) => { if (last != null && !v.paused) { const d = m.mediaTime - last; if (d > .004 && d < .2) { L.push(d); if (L.length > 12) { L.shift(); } if (L.length >= 6 && !FM.fps[j]) { FM.fps[j] = L.slice().sort((a, z) => a - z)[Math.floor(L.length / 2)]; document.querySelectorAll(`[data-pmc="f-step"][data-j="${j}"]`).forEach((x, i) => x.textContent = ['Previous frame', 'Next frame'][i]); } } } last = m.mediaTime; if (document.contains(v)) v.requestVideoFrameCallback(f); }; v.requestVideoFrameCallback(f); }
  });
}
document.addEventListener('pointerdown', ev => { const c = ev.target; if (!/^pmi[01]$/.test(c.id || '') || !FM.mode) return; const j = +c.id.slice(-1), v = vid(j), r = vrect(v); if (!r) return; ev.preventDefault(); v.pause(); if (FM.pj !== j) FM.pts = []; FM.pj = j; const q = c.getBoundingClientRect(), x = (ev.clientX - q.left - r.x) / r.w, y = (ev.clientY - q.top - r.y) / r.h; if (x < 0 || y < 0 || x > 1 || y > 1) return; FM.pts.push([x, y]); const need = FM.mode === 'angle' ? 3 : 2; if (FM.pts.length === need) { if (FM.mode === 'angle' && ang(FM.pts, v) == null) toast('Two points are the same. Try again.'); else FM.marks[j].push({ kind: FM.mode, points: FM.pts.slice(), t: v.currentTime }); FM.pts = []; } fdraw(j); });
window.addEventListener('resize', () => { fdraw(0); fdraw(1); });
HC['f-file'] = (el, d) => { const f = el.files && el.files[0]; if (!f) return; grabF(); const j = +d.j; if (FM.url[j]) URL.revokeObjectURL(FM.url[j]); FM.url[j] = URL.createObjectURL(f); FM.t[j] = FM.rev && FM.rev.clips[j] ? FM.rev.clips[j].t : 0; FM.fps[j] = 0; FM.warn[j] = 0; FM.fresh = j; if (!FM.rev) FM.marks[j] = []; redraw(); };
const both = f => [0, 1].forEach(j => { const v = vid(j); if (v && v.src) f(v, j); });
H['f-play'] = () => { let any = false; both(v => { if (!v.paused) any = true; }); both((v, j) => { if (any) v.pause(); else { if (FM.link && Math.abs(v.currentTime - FM.off[j]) < .05) v.currentTime = FM.off[j]; v.play().catch(() => toast('This clip can’t play here. Choose another local video.')); } }); };
H['f-speed'] = (el, d) => both(v => { v.playbackRate = +d.v; });
H['f-link'] = () => { FM.link = !FM.link; if (FM.link) both((v, j) => { FM.off[j] = v.currentTime; }); grabF(); redraw(); };
H['f-step'] = (el, d) => { const go = j => { const v = vid(j); if (!v || !v.src) return; v.pause(); v.currentTime = Math.max(0, v.currentTime + (+d.d) * (FM.fps[j] || .04)); }; if (FM.link) { go(0); go(1); } else go(+d.j); };
H['f-mode'] = (el, d) => { grabF(); FM.mode = FM.mode === d.v ? '' : d.v; FM.pts = []; redraw(); };
H['f-undo'] = () => { if (FM.pts.length) FM.pts.pop(); else { const j = FM.pj || 0; FM.marks[j].pop(); } fdraw(0); fdraw(1); };
H['f-clear'] = () => { FM.marks = [[], []]; FM.pts = []; fdraw(0); fdraw(1); };
H['f-apply'] = (el, d) => { grabF(); FM.warn[+d.j] = 0; redraw(); };
H['f-side'] = (el, d) => { grabF(); FM.side = d.v; redraw(); };
H['f-save'] = () => {
  grabF(); const i = FM.skill, side = FM.side || PMC.sideOf(i), clips = [0, 1].map(j => FM.url[j] && FM.meta[j] ? Object.assign({}, FM.meta[j], { t: FM.t[j], marks: FM.marks[j] }) : FM.rev && FM.rev.clips[j] || null);
  if (!clips[0] && !clips[1] && !FM.cue && !FM.keep && !FM.lose) return toast('Add a clip or a note first');
  const r = { id: FM.rev ? FM.rev.id : 'f' + Date.now(), attemptId: FM.att ? +FM.att : null, date: FM.rev ? FM.rev.date : today(), skillId: SK[i].id, node: FM.rev ? FM.rev.node : PMC.nodeSel(i, side), side, cue: FM.cue, keep: FM.keep, lose: FM.lose, pb: !!FM.pb, clips };
  if (commit(h => { const c = h.C(); c.film = (c.film || []).filter(x => x.id !== r.id).concat([r]).sort((a, z) => a.date < z.date ? -1 : a.date > z.date ? 1 : 0); })) { FM.rev = JSON.parse(JSON.stringify(r)); V.pmFO = true; toast('Review saved'); redraw(); }
};
const blank = () => { FM.url.forEach(u => u && URL.revokeObjectURL(u)); Object.assign(FM, { url: [null, null], meta: [null, null], t: [0, 0], marks: [[], []], pts: [], rev: null, warn: [0, 0], cue: '', keep: '', lose: '', att: '', pb: false, side: null }); };
H['f-new'] = () => { blank(); redraw(); };
H['f-open'] = (el, d) => { const r = (C().film || []).find(x => x.id === d.id); if (!r) return; blank(); Object.assign(FM, { rev: JSON.parse(JSON.stringify(r)), marks: [0, 1].map(j => r.clips[j] ? JSON.parse(JSON.stringify(r.clips[j].marks)) : []), t: [0, 1].map(j => r.clips[j] ? r.clips[j].t : 0), cue: r.cue, keep: r.keep, lose: r.lose, att: r.attemptId ? String(r.attemptId) : '', pb: r.pb, side: r.side }); redraw(); const f = document.querySelector('.pm-film'); if (f) f.scrollIntoView(); };
H['f-del'] = (el, d) => { const r = (C().film || []).find(x => x.id === d.id); if (r && commit(h => { h.C().film = h.C().film.filter(x => x.id !== d.id); })) { grabF(); FM.undo = r; if (FM.rev && FM.rev.id === d.id) FM.rev = null; V.pmFO = true; redraw(); } };
H['f-undel'] = () => { const r = FM.undo; if (r && commit(h => { const c = h.C(); c.film = (c.film || []).concat([r]).sort((a, z) => a.date < z.date ? -1 : 1); })) { grabF(); FM.undo = null; redraw(); } };
H.noex = () => { if (commit(h => { const x = h.D(h.log(V.week, PMC.curDk())); x.noExtra ? delete x.noExtra : x.noExtra = true; })) redraw(); };

Object.assign(PMC, { revision, propose, applyTo, canStart, startCycle, withState, cycleCard, cycleEntry, blockSec, rowSec, remaining, cutPlan, timeCard, clockStart, wmClock, restBegin, restEnd, setTime, angle, film, filmMount, nextStart });
})();
