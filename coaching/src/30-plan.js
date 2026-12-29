/* 02 · readiness and effort — 04 · restrictions and return — 09 · substitutions. One plan resolver for Today, Workout mode and timers. */
(() => {
const { C, D, E, commit, setting, events, b, src, SAFE, card, fmD, today, ago, redraw, H, HC, setN, withN, targetReps, worked, num, day } = PMC;
const curDk = () => DAYKEYS[V.dayIdx], curLg = () => getLog(V.week, curDk()), logDoc = () => 'log-' + logKey(V.week, curDk());

/* ===== 04 · restrictions ===== */
const STG = { protected: 'Protected', prep: 'Preparation only', modified: 'Modified practice', review: 'Review usual training' }, NEXT = { protected: 'prep', prep: 'modified', modified: 'review', review: 'review' };
const HIGH = /b-twist|flare|macaco|aú|\bau\b|raiz|helic|kip|hollowback|qdr|queda|one-arm (?!table|hang|scap|passive)|handstand|hspu|planche|depth|box jump|tuck jump|bound|broad jump|drop-back|oap|weighted pull|nordic|test\b/i;
const active = () => (C().restrictions || []).filter(r => !r.closedAt).concat(PMC.temp || []);
const hit = (region, name) => { const v = PMC.vof(name), n = String(name).toLowerCase(), R = PAINR[region]; return !!(v && v.regions.includes(region)) || !!(R && region !== 'sore' && (R.avoid.test(n) || R.ease.test(n))); };
const RN = k => (PMC.REG[k] || k).toLowerCase();
// the one question every entry point asks
function blockInfo(name) {
  for (const r of active()) {
    if (!hit(r.region, name)) continue;
    if (r.stage !== 'protected' && ((r.allow || []).includes(name) || (r.allowAll && !HIGH.test(name)))) continue;
    return { region: r.region, side: r.side, stage: r.stage, id: r.id };
  }
  return null;
}
const modified = name => active().find(r => r.stage !== 'protected' && hit(r.region, name)) || null;
const softBlock = name => { const n = String(name).toLowerCase(), a = painOn().find(k => PAINR[k].avoid.test(n)); return a || null; };
const msg = i => `This movement is paused for your ${RN(i.region)}.`;
const regionBlocked = regs => active().find(r => r.stage === 'protected' && regs.includes(r.region)) || painOn().map(k => ({ region: k })).find(r => regs.includes(r.region)) || null;

// last step of the plan: restrictions, then the time budget. It only marks rows, so re-rendering never cuts twice.
function planApply(w, dk, lg, z) {
  z.hard = new Set(); z.mod = new Set(); z.time = new Set();
  if (!painLive(w, DAYKEYS.indexOf(dk))) return z;
  const sess = sessionOf(w, dk); if (!sess) return z;
  z.painWhy = z.painWhy || {};
  const k = D(lg).clock || {}, om = new Set(k.omitted || []), tr = new Set(k.trim || []);
  sess.rows.forEach(r => {
    if (!r[2].some(Boolean)) return;
    const c = r[0], n = clean(r[1]), i = blockInfo(n), e = lg && lg.entries[c];
    if (i) { z.hard.add(c); z.skip.add(c); z.trim.delete(c); z.painWhy[c] = msg(i); z.pain = true; return; }
    if (modified(n)) { z.mod.add(c); if (!z.skip.has(c) && !isDeload(w)) { z.trim.add(c); z.painWhy[c] = 'Modified practice: half sets'; } }
    if (om.has(c) && !worked(e) && !z.skip.has(c)) { z.time.add(c); z.skip.add(c); z.fit = true; }
    else if (tr.has(c) && !z.skip.has(c) && !z.trim.has(c) && !isDeload(w)) { z.time.add(c); z.trim.add(c); }
  });
  return z;
}
function blockedRow(row, SP, e) {
  const n = clean(row[1]), x = E(e), sets = (x.sets || []).filter(s => s.done).length || (e && e.sd) || 0;
  return `<div class="ex off pm-block"><div class="ex-row nolbl" style="cursor:default"><span class="ex-name">${esc(n)}<div class="tags"><span class="rated">${esc(SP.painWhy[row[0]])}</span></div></span><span class="rx">—</span></div>${worked(e) ? `<div class="ex-body"><b>Stop this exercise</b><div class="mut pm-s">${sets ? sets + ' completed set' + (sets === 1 ? '' : 's') + ' kept.' : 'What you logged is kept.'}</div></div>` : ''}</div>`;
}
function slotCard(w, dk, row, SP) {
  const sl = ALT_SLOTS[dk], ok = sl[1].filter(([k, l]) => !blockInfo(k ? ALTS[k][Math.min(3, skCur(k))][0] : l) && !slotBad(w, dk, k));
  return `<div class="banner info" style="margin:8px 0 10px"><div><b>${esc(clean(row[1]).split(/[:]/)[0])}: paused</b>${esc(SP.painWhy[row[0]])}${ok.length ? `<div class="pm-row">${ok.map(([k, l]) => `<button class="chip" data-act="alt" data-v="${k}">${esc(l)}</button>`).join('')}</div>` : ' The other skills for this slot use the same area, so the slot stays empty.'}</div></div>`;
}
// any drill, filler or timer that is drawn outside the main rows goes through the same check
function guard(root) {
  if (!root || (!active().length && !painOn().length)) return;
  const off = (el, t) => { el.disabled = true; el.setAttribute('aria-disabled', 'true'); el.classList.add('pm-off'); if (t && !el.querySelector('.pm-why')) el.insertAdjacentHTML('beforeend', `<span class="pm-why">${esc(t)}</span>`); };
  const chk = (t, soft) => { const i = blockInfo(t); if (i) return msg(i); if (soft) { const a = softBlock(t); if (a) return `Paused for your ${RN(a)}`; } return ''; };
  root.querySelectorAll('[data-act="rt"]').forEach(el => { const c = el.dataset.c || '', care = /^(PHB|RB-)/.test(c), t = (el.querySelector('b') || el.children[1] || el).textContent.replace('✓', '').trim() || el.getAttribute('aria-label') || '', y = chk(t, !care && NOLIST.test(c)); if (y) off(el, y); });
  root.querySelectorAll('[data-act="timer"][data-k="work"]').forEach(el => { if (chk(el.dataset.l || '', !el.closest('.list'))) off(el); });
  root.querySelectorAll('[data-act="sw-go"]').forEach(el => { if (SW.run) return; const y = chk(/^oa/.test(SW.k) ? 'one-arm handstand' : 'handstand hold', false) || (regionBlocked(['wrist', 'shoulder', 'elbow']) ? msg(regionBlocked(['wrist', 'shoulder', 'elbow'])) : ''); if (y) off(el, y); });
  root.querySelectorAll('.br-item').forEach(el => { const q = el.querySelectorAll('input[id^="c2-"],[data-act^="c2-"]'); if (!q.length) return; const y = chk((el.querySelector('b') || el).textContent, true); if (y) q.forEach(x => off(x)); });
  root.querySelectorAll('input[data-bench]').forEach(el => { const y = chk((el.closest('label,li,.set-row,div') || el).textContent, true); if (y) { off(el); el.title = y; } });
}
const NOLIST = /^(EVE|DAY|XTR|FLX|TND|POS|WBK)$/;
const passes = (html, name) => html && (blockInfo(name || html.replace(/<[^>]+>/g, ' ')) || softBlock(name || html.replace(/<[^>]+>/g, ' '))) ? '' : html;
function stopTimers() {
  try { if (TM && blockInfo(String(TM.label).replace(/^Rest · /, ''))) { TM = null; cancelAnimationFrame(tmRaf); tmRender(); } } catch (e) {}
  try { if (SW.run && blockInfo('one-arm handstand')) swStop(); } catch (e) {}
}
// three plain answers; anything missing or unsure keeps the pause
function returnStatus(blocked, answers) {
  if (blocked || answers.includes('yes')) return 'protected';
  return answers.length === 3 && answers.every(a => a === 'no') ? 'review' : 'hold';
}
const SIDES = [['both', 'Both / not sure'], ['left', 'Left'], ['right', 'Right']];
function weekNames(region) { const s = new Set(), w = V.week; DAYKEYS.slice(0, 6).forEach(dk => ((sessionOf(w, dk) || {}).rows || []).forEach(r => { const n = clean(r[1]); if (r[2].some(Boolean) && hit(region, n)) s.add(n); })); return [...s]; }
const isEasy = n => { const v = PMC.vof(n); return !!v && (v.kind === 'mob' || v.kind === 'prep'); };
function restrictions(where) {
  const L = active(), F = V.pmR || null; let h = '';
  L.forEach(r => {
    const rev = r.review || {}, st = returnStatus(r.stage === 'protected', ['before', 'after', 'next'].map(k => rev[k]).filter(Boolean));
    h += `<div class="pm-item ${r.stage === 'protected' ? 'pm-red' : ''}"><b>${esc(PMC.REG[r.region] || r.region)}${r.side && r.side !== 'both' ? ' · ' + r.side : ''} · ${STG[r.stage]}</b><div class="mut pm-s">Since ${fmD(r.started)}. ${r.stage === 'protected' ? 'Rest affected movements.' : r.allowAll ? 'Usual exercises at half sets. High-risk skills and tests stay out.' : 'Allowed: ' + esc((r.allow || []).join(', ')) + ', at half sets.'}${r.note ? '<br>Your clinician’s limits: ' + esc(r.note) : ''}</div>`;
    if (r.temp) h += `<p class="banner warn">Restriction not saved. Stop affected work and retry.</p>${b('r-save', 'Retry', null, 'btn')}`;
    else if (F && F.id === r.id) h += reviewForm(r, F);
    else {
      if (r.stage !== 'protected') {
        h += `<div class="pm-s" style="margin-top:8px"><b>Any new or worse symptoms?</b></div>` + [['before', 'Before'], ['after', 'After'], ['next', 'Next check-in']].map(([k, l]) => `<div class="pm-q"><span>${l}</span><span class="pm-row">${[['yes', 'Yes'], ['no', 'No'], ['unsure', 'Unsure']].map(([v, t]) => b('r-ans', t, { id: r.id, k, v }, 'chip ' + (rev[k] === v ? 'on' : ''))).join('')}</span></div>`).join('');
        h += `<p class="mut pm-s">${st === 'review' ? 'Three clear check-ins. You can review the next stage; nothing changes until you confirm it.' : 'Progress waits until all three are answered “No”.'}</p>`;
      }
      h += `<div class="pm-row">${b('r-rev', r.stage === 'protected' ? 'Review return' : r.stage === 'review' ? 'Resume usual training' : 'Review next stage', { id: r.id }, 'chip')}${r.stage === 'protected' ? '' : b('r-back', 'Keep protected', { id: r.id })}</div>`;
    }
    h += '</div>';
  });
  if (F && !F.id) h += `<div class="pm-item"><b>Protect an area</b><label class="pm-f">Area<select id="pm-r-reg">${Object.entries(PMC.REG).map(([k, l]) => `<option value="${k}">${l}</option>`).join('')}</select></label><label class="pm-f">Side<select id="pm-r-side">${SIDES.map(([k, l]) => `<option value="${k}">${l}</option>`).join('')}</select></label><label class="pm-f">Limits from a professional (optional)<input type="text" id="pm-r-note" maxlength="240"></label><p class="mut pm-s">Rest affected movements. Follow your clinician’s restrictions. If you’re unsure, keep the area protected and seek advice.</p><div class="pm-row">${b('r-save', 'Protect this area', null, 'btn')}${b('r-cancel', 'Cancel', null, 'btn ghost')}</div></div>`;
  else if (!F) h += `<div class="pm-row">${b('r-new', L.length ? 'Protect another area' : 'Protect an area')}</div>`;
  if (where === 'today' && !L.length && !F) return `<div class="ready"><span class="lbl">Injury or strain?</span>${b('r-new', 'Protect an area')}</div>`;
  return card('Training restrictions', (where !== 'today' ? '<p class="mut pm-s">Pauses every exercise, drill and timer that uses the area until you decide otherwise. A check-in cannot clear an injury, and time alone never lifts a pause.</p>' : '') + h + SAFE, ['PM', 'R', 'N', 'G']);
}
function reviewForm(r, F) {
  const nx = NEXT[r.stage], names = weekNames(r.region), pick = new Set(F.pick || []), st = returnStatus(false, ['before', 'after', 'next'].map(k => (r.review || {})[k]).filter(Boolean));
  if (r.stage !== 'protected' && st !== 'review') return `<p class="pm-s">Answer the three symptom check-ins first. Unsure or missing keeps this stage.</p>${b('r-cancel', 'Close', null, 'btn ghost')}`;
  let h = `<div class="pm-s"><p>Follow your clinician’s restrictions. If you’re unsure, keep the area protected and seek advice.</p><label class="pm-c"><input type="checkbox" id="pm-r-ok"> I have appropriate guidance to try this</label>`;
  if (r.stage === 'review') h += `<label class="pm-c"><input type="checkbox" id="pm-r-usual"> Resume usual training for this area</label><label class="pm-c"><input type="checkbox" id="pm-r-high"> Also resume high-risk skills and tests</label>`;
  else if (nx === 'review') h += `<p>Usual exercises for this area come back at half sets. High-risk skills and tests stay out.</p>`;
  else { const L = names.filter(n => nx === 'prep' ? isEasy(n) : !HIGH.test(n)); h += `<p><b>${STG[nx]}</b>: choose what you will do, at half sets.</p>${L.map(n => `<label class="pm-c"><input type="checkbox" data-pmc="r-pick" data-n="${esc(n)}" ${pick.has(n) ? 'checked' : ''}> ${esc(n)}</label>`).join('') || '<p>No approved easier exercise for this area this week. Keep it protected, or look at another week.</p>'}`; }
  return h + `</div><div class="pm-row">${b('r-go', r.stage === 'review' ? 'Confirm' : 'Record ' + STG[nx].toLowerCase(), { id: r.id }, 'btn')}${b('r-cancel', 'Keep as it is', null, 'btn ghost')}</div>`;
}
const backGuard = () => { try { if (window.PMAndroid) history.pushState({ pm: 1 }, ''); } catch (e) {} };
const closeForms = () => { V.pmR = null; V.pmSwap = null; V.pmCut = null; };
window.addEventListener('popstate', () => { if (V.pmR || V.pmSwap || V.pmCut) { closeForms(); redraw(); } });
document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && (V.pmR || V.pmSwap || V.pmCut)) { closeForms(); redraw(); } });
H['r-new'] = () => { V.pmR = {}; backGuard(); redraw(); };
H['r-cancel'] = () => { V.pmR = null; redraw(); };
H['r-save'] = () => {
  const g = i => (document.getElementById(i) || {}).value, t = (PMC.temp || [])[0];
  const r = { id: t ? t.id : 'r' + Date.now(), region: g('pm-r-reg') || (t && t.region), side: g('pm-r-side') || (t && t.side) || 'both', patterns: 'affected', stage: 'protected', limits: null, note: String(g('pm-r-note') || (t && t.note) || '').slice(0, 240), started: today(), events: [{ at: Date.now(), type: 'protected' }], closedAt: null };
  if (!r.region) return;
  const ok = commit(h => { const c = h.C(); c.restrictions = (c.restrictions || []).concat([r]); });
  if (ok) V.pmR = null; else { PMC.temp = [Object.assign({ temp: true }, r)]; V.pmR = null; }   // a failed save still pauses the work
  stopTimers(); redraw(); stopTimers();
};
const upd = (id, f) => commit(h => { const r = (h.C().restrictions || []).find(x => x.id === id); if (!r) return false; f(r); });
H['r-ans'] = (el, d) => { if (upd(d.id, r => { r.review = Object.assign({}, r.review || {}, { [d.k]: d.v }); r.events.push({ at: Date.now(), type: 'check', k: d.k, v: d.v }); if (d.v === 'yes') { r.stage = 'protected'; r.allow = []; r.allowAll = false; r.review = {}; r.events.push({ at: Date.now(), type: 'protected' }); } })) { stopTimers(); if (d.v === 'yes') toast('Back to Protected'); redraw(); } };
H['r-back'] = (el, d) => { if (upd(d.id, r => { r.stage = 'protected'; r.allow = []; r.allowAll = false; r.review = {}; r.events.push({ at: Date.now(), type: 'protected' }); })) { stopTimers(); redraw(); } };
H['r-rev'] = (el, d) => { V.pmR = { id: d.id, pick: [] }; backGuard(); redraw(); };
HC['r-pick'] = (el, d) => { const s = new Set(V.pmR.pick || []); el.checked ? s.add(d.n) : s.delete(d.n); V.pmR.pick = [...s]; };
H['r-go'] = (el, d) => {
  const on = i => !!(document.getElementById(i) || {}).checked, r0 = active().find(r => r.id === d.id); if (!r0) return;
  if (!on('pm-r-ok')) return toast('Confirm that you have guidance first');
  const nx = NEXT[r0.stage], pick = (V.pmR || {}).pick || [];
  if (r0.stage === 'review' && !on('pm-r-usual')) return toast('Tick what you want to resume');
  if (r0.stage !== 'review' && nx !== 'review' && !pick.length) return toast('Choose at least one exercise');
  const high = on('pm-r-high');
  if (upd(d.id, r => { const at = Date.now(); r.review = {}; if (r.stage === 'review') { if (high) r.closedAt = at; r.events.push({ at, type: high ? 'closed' : 'usual, high-risk still out' }); } else { r.stage = nx; r.allow = nx === 'review' ? [] : pick; r.allowAll = nx === 'review'; r.limits = { sets: 'half' }; r.events.push({ at, type: nx }); } })) { V.pmR = null; redraw(); }
};
function history04() {
  const L = (C().restrictions || []); if (!L.length) return '';
  return card('Recovery history', L.slice().reverse().map(r => `<details><summary>${esc(PMC.REG[r.region])} · ${r.closedAt ? 'closed ' + fmD(day(r.closedAt)) : STG[r.stage]}</summary><ul class="pm-list">${r.events.map(e => `<li>${fmD(day(e.at))} · ${e.type === 'check' ? 'Check-in (' + esc(e.k) + '): ' + esc(e.v) : esc(STG[e.type] || e.type)}</li>`).join('')}</ul></details>`).join(''), ['PM', 'R']);
}

/* ===== 02 · readiness and effort ===== */
const QS = [['sleep', 'Sleep quality'], ['energy', 'Energy'], ['soreness', 'Muscle soreness'], ['motivation', 'Motivation']];
function score(c) { if (!c || !QS.every(([k]) => c[k] >= 1 && c[k] <= 5)) return null; return Math.round(25 * ((c.sleep + c.energy + (6 - c.soreness) + c.motivation) / 4 - 1)); }
// every cap starts from the same uncut count, so two reasons never cut twice
function targetSets(base, caps, blocked) { if (blocked) return 0; return Math.max(1, Math.min(base, ...caps.filter(Number.isInteger))); }
const lastEff = x => { const s = (x.setList || []).filter(q => q.effort != null).pop(); return s ? { type: s.effortType, v: s.effort, hard: s.effortType === 'rir' ? s.effort <= 1 : s.effort >= 9 } : null; };
function lastComparable(name, rx, k) {
  const t = targetReps(rx), from = ago(27), v = PMC.vof(name);
  if (!v || v.kind !== 'work') return null;
  return events().filter(x => x.type === 'exercise' && !x.own && x.name === name && x.k !== k && x.d && x.d >= from && targetReps(x.rx) === t && !x.deload && !x.test && !x.partial && !x.restricted && (x.sets == null ? x.r : x.planned == null || x.sets >= x.planned)).pop() || null;
}
let pend = [];
function begin() { pend = []; }
function rowRx(o) {
  const { w, dk, code, name, base, lg, e, st } = o; let rx = o.rx;
  const n0 = setN(base), nL = setN(rx); if (n0 == null || nL == null || /^(TEST|—|light)$/.test(rx)) return rx;
  const k = logKey(w, dk), P0 = (D(lg).plan || {})[code], x = E(e), done = Math.max(PMC.setsOf(e).length, (e && e.sd) || 0), caps = [nL], why = [];
  if (painLive(w, DAYKEYS.indexOf(dk)) && !isDeload(w)) {
    const last = lastComparable(name, base, k), eff = last && lastEff(last), eased = last && st && st.why && st.why.some(t => t.startsWith('Wk ' + last.week + ':') && /eased/.test(t));
    if (last && !eased) {
      if (eff && eff.hard && last.r === 'easy' && last.origin === 'manual') why.push({ note: 'Last time you rated it Easy but the effort was very high. Check which one is right; nothing changes until then.' });
      else if (eff ? eff.hard : last.origin === 'manual' && (last.r === 'hard' || last.r === 'miss')) { caps.push(n0 - 1); why.push({ t: 'Your last comparable set felt very hard. Try one fewer working set today.', d: last.d }); }
    }
    const s = score(D(lg).checkIn);
    if (s != null && s < 60 && !(lg && lg.readiness === 'low')) { caps.push(s < 40 ? Math.ceil(n0 / 2) : n0 - 1); why.push({ t: `Your check-in is ${s}/100${s < 40 ? ': half sets' : ': one fewer set'}.` }); }
  }
  const to = targetSets(n0, caps, false), auto = setting('apply', 'ask') === 'auto';
  let n = nL;
  if (P0 && P0.accepted != null) n = Math.min(n, P0.accepted); else if (to < nL && auto && !(P0 && P0.kept)) n = to;
  if (x.remain != null) n = Math.min(n, x.remain);
  if (x.segments && x.remain == null) n = Math.max(1, n);
  n = Math.max(n, done, 1);
  if (setting('show', true) && (to < nL || (P0 && P0.accepted != null) || why.some(q => q.note))) pend.push({ code, name, from: nL, base: n0, to: P0 && P0.accepted != null ? P0.accepted : to, state: P0 ? (P0.accepted != null ? 'used' : 'kept') : auto && to < nL ? 'auto' : to < nL ? 'open' : 'note', why, done });
  return n === nL ? rx : withN(rx, n);
}
function planCard() {
  if (!pend.length) return '';
  const open = pend.filter(p => p.state === 'open' && p.done < p.from), used = pend.filter(p => p.state === 'used' || p.state === 'auto'), notes = pend.filter(p => p.why.some(q => q.note));
  if (!open.length && !used.length && !notes.length) return '';
  const L = open.concat(used);
  const reasons = [...new Set(L.flatMap(p => p.why.map(q => q.t)).filter(Boolean))];
  let h = L.length ? `<ul class="pm-list">${L.map(p => `<li><b>${esc(p.name)}</b> · Planned ${p.from} · ${p.state === 'open' ? 'Suggested' : 'Now'} ${p.to}</li>`).join('')}</ul>` : '';
  notes.forEach(p => h += `<p class="pm-s"><b>${esc(p.name)}</b>: ${esc(p.why.find(q => q.note).note)}</p>`);
  if (reasons.length) h += `<details><summary>Why?</summary>${reasons.map(t => `<p class="pm-s">${esc(t)}</p>`).join('')}<p class="mut pm-s">Project Mastery rule: all reductions start from the same planned sets, so they never stack. Completed sets stay.</p></details>`;
  h += '<div class="pm-row">';
  if (open.length) h += b('p-use', open.length > 1 ? 'Use suggestions' : 'Use suggestion', null, 'btn') + b('p-keep', 'Keep planned sets', null, 'btn ghost');
  if (used.length) h += b('p-undo', 'Undo');
  return card('Suggested for today', h + '</div>', ['PM', 'Z', 'A']);
}
const savePlan = f => { if (commit(h => { const lg = h.log(V.week, curDk()), d = h.D(lg); d.plan = Object.assign({}, d.plan || {}); f(d.plan); })) redraw(); };
H['p-use'] = () => savePlan(p => pend.filter(x => x.state === 'open').forEach(x => p[x.code] = { base: x.base, accepted: Math.max(x.to, x.done), reasons: x.why.map(q => q.t).filter(Boolean), ruleVersion: PMC.RULE }));
H['p-keep'] = () => savePlan(p => pend.filter(x => x.state === 'open').forEach(x => p[x.code] = { base: x.base, accepted: null, kept: true, reasons: [], ruleVersion: PMC.RULE }));
H['p-undo'] = () => savePlan(p => pend.filter(x => x.state === 'used' || x.state === 'auto').forEach(x => x.state === 'auto' ? p[x.code] = { base: x.base, accepted: null, kept: true, reasons: [], ruleVersion: PMC.RULE } : delete p[x.code]));
function checkCard(lg) {
  const c = D(lg).checkIn || {}, s = score(c), key = 'pm-chk', open = (V.fold || {})[key], dates = lg ? Object.values(lg.entries || {}).map(e => E(e).d).filter(Boolean).sort() : [];
  return `<details class="pm-det fold" data-fk="${key}" ${open ? 'open' : ''}><summary>More detail${s != null ? ` · Your check-in · ${s}/100` : ''}</summary><div class="pm-pad">${QS.map(([k, l]) => `<div class="pm-q"><span>${l}${k === 'soreness' ? '<span class="mut pm-s"> (5 = very sore)</span>' : ''}</span><span class="pm-row" role="group" aria-label="${l}, 1 to 5">${[1, 2, 3, 4, 5].map(v => b('chk', v, { k, v }, 'chip num ' + (c[k] === v ? 'on' : ''))).join('')}</span></div>`).join('')}<p class="mut pm-s">${s != null ? '' : 'Answer all four for a score. Missing answers change nothing. '}Any joint discomfort? Use “Any pain?” below: this score never lifts a restriction.</p><div class="pm-row">${b('noex', 'No extra practice today', null, 'chip ' + (D(lg).noExtra ? 'on' : ''))}</div>${dates.length ? `<label class="pm-f">Performed on<input type="date" data-pmc="pdate" max="${today()}" value="${dates[0]}"></label>` : ''}</div></details>`;
}
H.chk = (el, d) => { if (commit(h => { const x = h.D(h.log(V.week, curDk())), c = Object.assign({}, x.checkIn || {}); c[d.k] === +d.v ? delete c[d.k] : c[d.k] = +d.v; x.checkIn = c; })) redraw(); };
HC.pdate = el => { if (!el.value || el.value > today()) return; if (commit(h => { const lg = h.S.logs[logKey(V.week, curDk())]; if (!lg) return false; Object.values(lg.entries).forEach(e => { if (E(e).d) e.pmCoach.d = el.value; }); })) { toast('Date saved'); redraw(); } };

/* detailed sets */
const RIR = [[0, '0'], [1, '1'], [2, '2'], [3, '3'], [4, '4+']], RPE = [[6, '6 or less'], [7, '7'], [8, '8'], [9, '9'], [10, '10']];
const effKind = () => setting('eff', 'rir');
function effort(code, cur) {
  const k = cur && cur.effortType || effKind(), L = k === 'rir' ? RIR : RPE;
  return `<div class="pm-eff"><b>Effort</b> <span class="mut pm-s">last work set · optional</span><p class="pm-s">${k === 'rir' ? 'RIR · How many more clean reps could you have done?' : 'RPE · How hard was the set?'}</p><div class="pm-row">${L.map(([v, l]) => b('eff', l, { c: code, v, k }, 'chip num ' + (cur && cur.effort === v ? 'on' : ''))).join('')}${b('efft', k === 'rir' ? 'Use RPE' : 'Use RIR', { v: k === 'rir' ? 'rpe' : 'rir' }, 'pm-src')}</div><p class="mut pm-s">Leave it blank if unsure. RPE 10 ≈ 0 reps left, 9 ≈ 1, 8 ≈ 2, 7 ≈ 3.</p></div>`;
}
H.efft = (el, d) => { if (commit(h => { const c = h.C(); c.set = Object.assign({}, c.set || {}, { eff: d.v }); })) { redraw(); } };
H.eff = (el, d) => {
  if (commit(h => { const lg = h.log(V.week, curDk()), e = h.entry(lg, d.c), x = h.E(e); if (!x.d) x.d = today(); const n = Math.max((x.sets || []).filter(s => s.done).length, e.sd || 0); if (!n) return false; fill(x, n); const s = x.sets.filter(q => q.done).pop(); if (s.effort === +d.v && s.effortType === d.k) { s.effort = null; s.effortType = null; } else { s.effort = +d.v; s.effortType = d.k; } x.sets.forEach(q => { if (q !== s) { q.effort = null; q.effortType = null; } }); })) { afterSets(); }
};
const afterSets = () => { const lg = curLg(); PMC.stamp(lg, V.week, curDk()); saveSession(); redraw(); };
function fill(x, n) { x.sets = x.sets || []; for (let i = 1; i <= n; i++) if (!x.sets.find(s => s.i === i)) x.sets.push({ i, done: true, kind: 'work', kg: null, reps: null, effortType: null, effort: null, at: Date.now() }); x.sets.sort((a, z) => a.i - z.i); }
// quick set taps and detailed sets describe the same sets: keep both in step
function reconcile(e) { const x = E(e); if (!x.sets || !x.sets.length) return; const n = e.sd || 0; x.sets.forEach(s => { s.done = s.i <= n; }); if (n > Math.max(0, ...x.sets.map(s => s.i))) fill(x, n); }
function setBox(code, name, rx, e) {
  const v = PMC.vof(name), kind = v ? v.kind : null; if (kind && !['work', 'iso'].includes(kind)) return '';
  const n = Math.max(setN(rx) || wmSets(rx), (E(e).sets || []).length); if (!/\d/.test(rx) || /^(TEST|—)$/.test(rx)) return '';
  const S0 = (E(e).sets || []), Dft = (V.pmDraft || {})[logKey(V.week, curDk()) + code], secs = kind === 'iso', key = 'pm-set-' + code, open = key in (V.fold || {}) ? V.fold[key] : setting('detail', false);
  const g = i => (Dft && Dft[i]) || S0.find(s => s.i === i) || { i, done: i <= ((e && e.sd) || 0) };
  const last = S0.filter(s => s.done).pop();
  return `<details class="pm-det fold" data-fk="${key}" ${open ? 'open' : ''}><summary>Log sets${S0.filter(s => s.done).length ? ' · ' + S0.filter(s => s.done).length + ' done' : ''}</summary><div class="pm-pad"><div class="pm-sets" data-c="${code}">${Array.from({ length: n }, (_, j) => { const s = g(j + 1); return `<div class="pm-set" data-i="${j + 1}"><span class="num">${j + 1}</span>${secs ? '' : `<label>kg<input type="text" inputmode="decimal" data-pmc="sv" data-f="kg" id="pmk-${code}-${j}" value="${s.kg == null ? '' : esc(s.kg)}"></label>`}<label>${secs ? 'Seconds' : 'Reps'}<input type="text" inputmode="decimal" data-pmc="sv" data-f="reps" id="pmr-${code}-${j}" value="${s.reps == null ? '' : esc(s.reps)}"></label><label class="pm-c"><input type="checkbox" data-pmc="sv" data-f="done" ${s.done ? 'checked' : ''}> Done</label></div>`; }).join('')}</div><label class="pm-f">Assistance (band, fingertips…)<input type="text" maxlength="60" data-pmc="sa" data-c="${code}" value="${esc(E(e).assist || '')}"></label>${kind === 'work' && last ? effort(code, last) : ''}</div></details>`;
}
HC.sa = (el, d) => { if (commit(h => { const e = h.entry(h.log(V.week, curDk()), d.c), x = h.E(e); if (!x.d) x.d = today(); x.assist = el.value.trim() || null; })) toast('Saved'); };
HC.sv = el => {
  const box = el.closest('.pm-sets'), c = box.dataset.c, dk = curDk(), key = logKey(V.week, dk) + c, rows = {}; let bad = '';
  box.querySelectorAll('.pm-set').forEach(r => { const q = f => r.querySelector(`[data-f="${f}"]`), kg = q('kg') ? num(q('kg').value) : null, reps = num(q('reps').value), i = +r.dataset.i; if (Number.isNaN(kg) || Number.isNaN(reps)) bad = 'Use numbers only'; else if (kg != null && (kg < 0 || kg > 500)) bad = 'Check the load'; else if (reps != null && (reps < 0 || reps > 999)) bad = 'Check the reps'; rows[i] = { i, kg: q('kg') ? q('kg').value : null, reps: q('reps').value, done: q('done').checked, _kg: kg, _r: reps }; });
  (V.pmDraft = V.pmDraft || {})[key] = rows; if (bad) return toast(bad);
  const ok = commit(h => { const e = h.entry(h.log(V.week, dk), c), x = h.E(e), old = x.sets || []; if (!x.d) x.d = today();
    x.sets = Object.values(rows).filter(r => r.done || r._kg != null || r._r != null).map(r => { const o = old.find(s => s.i === r.i) || {}; return { i: r.i, done: r.done, kind: 'work', kg: r._kg, reps: r._r, effortType: o.effortType || null, effort: o.effort == null ? null : o.effort, at: o.at || Date.now() }; });
    e.sd = x.sets.filter(s => s.done).length; if (!e.sd) delete e.sd; if (!e.t) e.t = Date.now(); });
  if (!ok) return; delete V.pmDraft[key]; pruneEntry(c);
  if (el.dataset.f === 'done') afterSets(); else { PMC.stamp(curLg(), V.week, dk); saveSession(); }   // typing never redraws, so the next field keeps its focus
};
const wmEffort = (q, e, fin) => { const v = PMC.vof(q.name); if (!fin || !v || v.kind !== 'work') return ''; return effort(q.code, PMC.setsOf(e).pop()); };

/* ===== 09 · substitutions ===== */
PMC.GEAR = [['bar', 'Pull-up bar'], ['barbell', 'Barbell'], ['bench', 'Bench'], ['dumbbell', 'Dumbbells'], ['cable', 'Cable station'], ['machine', 'Leg machines'], ['home', 'Table, backpack, bottles']];
const DOSE = { std: ['3 sets × 8', '3 sets × 10', '4 sets × 8', '2 sets × 8'], leg: ['3 sets × 8/leg', '3 sets × 10/leg', '4 sets × 8/leg', '2 sets × 8/leg'], calf: Array(4).fill('3 sets × 8–12'), calfs: Array(4).fill('3 sets × 12–20/leg') };
const LIB = [
['Flat bench press', 'hpush', ['barbell', 'bench'], 'std', 'Full range, shoulder blades down. Leave 2 clean reps. Rest 2 min'], ['Flat dumbbell press', 'hpush', ['dumbbell', 'bench'], 'std', 'Longer range than a bar, so start lighter. Leave 2 clean reps. Rest 2 min'], ['Push-up', 'hpush', [], 'std', 'Straight body, chest to the floor. Rest 90s'],
['Seated cable row', 'hpull', ['cable'], 'std', 'Still torso, pull to the lower ribs. Rest 90s'], ['Chest-supported dumbbell row', 'hpull', ['dumbbell', 'bench'], 'std', 'Chest on an incline bench, no swing. Rest 90s'],
['Pull-up (bodyweight)', 'vpull', ['bar'], 'std', 'No added load, dead hang to chin over the bar. Rest 2 min'], ['Lat pulldown (cable)', 'vpull', ['cable'], 'std', 'Full stretch at the top. Rest 90s'],
['Goblet squat', 'squat', ['dumbbell'], 'std', 'Heels down, full depth you control. Rest 2 min'], ['Leg press', 'squat', ['machine'], 'std', 'Lower back stays on the pad. Rest 2 min'], ['Dumbbell split squat', 'squat', ['dumbbell'], 'leg', 'Torso tall, controlled knee travel. Rest 90s'],
['Dumbbell RDL', 'hinge', ['dumbbell'], 'std', 'Flat back, hips back. Rest 2 min'], ['Lying leg curl', 'ham', ['machine'], 'std', '3 s down. Rest 90s'],
['Standing calf raise (straight knee)', 'calf', ['machine'], 'calf', 'Knees straight. 2–3 s down, 2 s pause at the bottom, rise as high as you can. Rest 90s'], ['Single-leg standing calf raise on a step', 'calf', [], 'calfs', 'Knee straight, one hand on a wall. 2–3 s down, 2 s pause at the bottom, rise as high as you can. Rest 60s']];
const GOALS = { calf: /^(Standing calf raise|Single-leg standing calf raise)/, hpush: /^(Pseudo-planche push-up|Chaturanga|Flat |Push-up$)/, hpull: /(table row|Table row|cable row|dumbbell row)/, vpull: /^(Archer pull-ups|Weighted pull-up|Pull-up \(|Lat pull)/, squat: /^(Back or front squat|Back squat|Bulgarian split squat|Knee-over-toe|Pistol squat|Weighted pistol|Weighted-vest Bulg|Goblet|Leg press|Dumbbell split)/, hinge: /^(Deep-range RDL|Single-leg RDL|Dumbbell RDL)/, ham: /^(Nordic|Lying leg curl)/ };
const goalOf = n => { const v = PMC.vof(n); if (!v) return null; const g = Object.keys(GOALS).find(k => GOALS[k].test(n)); return g && v.kind === 'work' ? g : v.kind === 'work' || v.kind === 'iso' ? 'slot:' + n : null; };
const gear = lg => lg && lg.bw ? new Set(['home']) : new Set(C().gear || PMC.GEAR.map(g => g[0]));
function candidates(w, dk, code, name) {
  const g = goalOf(name), pi = P.phases.indexOf(phaseOf(w)), out = []; if (!g) return out;
  const B = P.bw && P.bw.phases[pi][dk], bw = B && B.rows.find(r => r[0] === code);
  if (bw && clean(bw[1]) !== name) { const n = clean(bw[1]); out.push({ name: n, goal: g, gear: ['home'], rx: bw[2], note: bw[3], cat: bw[4], approved: true, own: true }); }
  LIB.forEach(([n, gl, gr, ds, note]) => { if (gl === g && n !== name) out.push({ name: n, goal: gl, gear: gr, rx: DOSE[ds], note, cat: 'STR', approved: true }); });
  return out;
}
// checked when it is offered and again each time the session opens
const eligible = (x, ctx) => !!(x.approved && x.goal === ctx.goal && x.gear.every(g => ctx.gear.has(g)) && PMC.vof(x.name) && !HIGH.test(x.name.replace(/one-arm table/i, '')) && ctx.permitted(x) && ctx.hasDose(x));
const ctxOf = (w, lg, name) => ({ goal: goalOf(name), gear: gear(lg), permitted: x => !blockInfo(x.name) && !softBlock(x.name), hasDose: x => { const r = x.rx[(w - 1) % 4]; return !!r && r !== '—'; } });
const swKey = (dk, code, name) => dk + '|' + code + '|' + PMC.vid(name);
function swapApply(sess, w, dk) {
  if (!sess || (TV && w === TV.w && dk === TV.dk)) return sess;
  const lg = getLog(w, dk), DS = D(lg).swaps || {}, CS = C().swaps || {};
  if (!Object.keys(DS).length && !Object.keys(CS).length) return sess;
  return Object.assign({}, sess, { rows: sess.rows.map(r => {
    const n = clean(r[1]), s = DS[r[0]], e = lg && lg.entries[r[0]]; if (!r[2].some(Boolean) || (s && s.off)) return r;
    let to = s && s.orig === n ? s.name : null; const frozen = !!to;
    if (!to) { const c = CS[swKey(dk, r[0], n)]; if (!c || worked(e) || iso(dateOf(w, DAYKEYS.indexOf(dk))) < c.since) return r; to = c.name; }
    const x = candidates(w, dk, r[0], n).find(q => q.name === to); if (!x) return r;
    if (!(frozen && worked(e)) && !eligible(x, ctxOf(w, lg, n))) return r;
    const o = [r[0], x.name, r[2].map((d, i) => d && d !== '—' ? (x.goal === 'calf' && setN(d) ? withN(x.rx[i], setN(d)) : x.rx[i]) : d), x.note, x.cat, '']; o.pmOrig = { name: n, rx: r[2] }; return o;
  }) });
}
function swapBox(w, dk, row, e, SP) {
  const orig = row.pmOrig, n = clean(row[1]), code = row[0];
  if (orig) return `<div class="pm-note"><b>Replacement</b> · Original exercise: ${esc(orig.name)}<p class="mut pm-s">New variation · choose its own starting load.</p>${b('sw-undo', 'Restore original', { c: code, n: orig.name })}</div>`;
  if (!goalOf(n) || SP.hard.has(code)) return '';
  if (!V.pmSwap || V.pmSwap.c !== code) return `<div class="pm-row">${b('sw-open', 'Replace exercise', { c: code })}</div>`;
  const f = V.pmSwap, lg = getLog(w, dk), started = worked(e), cnt = Math.max(PMC.setsOf(e).length, (e && e.sd) || 0);
  let h = `<b>Why replace?</b><div class="pm-row">${[['gear', 'Equipment'], ['time', 'Time'], ['pref', 'Preference'], ['pain', 'Discomfort']].map(([k, l]) => b('sw-why', l, { v: k }, 'chip ' + (f.why === k ? 'on' : ''))).join('')}</div>`;
  if (f.why === 'pain') h += `<p class="pm-s">No replacement is inherently safe for a painful movement. Protect the area first, then come back here.</p>${b('r-new', 'Protect an area', null, 'btn')}`;
  else if (f.why && started && !cnt) h += '<p class="pm-s">This exercise is already logged without a set count, so it can’t be split. You can replace it next time.</p>';
  else if (f.why) {
    const cx = ctxOf(w, lg, n), all = candidates(w, dk, code, n), L = all.filter(x => eligible(x, cx)), mins = x => estRowSecs([code, x.name, x.rx, x.note, x.cat], x.rx[(w - 1) % 4]);
    L.sort((a, z) => (f.why === 'time' ? mins(a) - mins(z) : (z.own ? 1 : 0) - (a.own ? 1 : 0)));
    h += L.length ? L.map(x => `<div class="pm-item"><b>${esc(x.name)}</b><div class="pm-s">${esc(x.rx[(w - 1) % 4])} · about ${Math.round(mins(x) / 60)} min · needs ${x.gear.length ? x.gear.map(g => PMC.GEAR.find(q => q[0] === g)[1].toLowerCase()).join(' + ') : 'no equipment'}</div><div class="mut pm-s">${esc(x.note || '')}</div><div class="pm-row">${b('sw-do', 'Today only', { c: code, n: x.name }, 'btn')}${b('sw-do', 'Remember for this slot', { c: code, n: x.name, r: 1 }, 'btn ghost')}</div></div>`).join('') + (started ? `<p class="mut pm-s">Your ${cnt} completed set${cnt === 1 ? '' : 's'} stay. Only the remaining sets change.</p>` : '') : '<p class="pm-s">No suitable replacement found. Skip this exercise or review equipment.</p>' + b('go-set', 'Review equipment');
  }
  return `<div class="pm-item">${h}<div class="pm-row">${b('sw-open', 'Close', { c: '' }, 'btn ghost')}</div></div>`;
}
H['go-set'] = () => { V.pmSwap = null; V.tab = 'settings'; render(); const e = document.getElementById('pm-settings'); if (e) e.scrollIntoView(); };
H['sw-open'] = (el, d) => { V.pmSwap = d.c ? { c: d.c } : null; if (d.c) backGuard(); redraw(); };
H['sw-why'] = (el, d) => { V.pmSwap.why = d.v; redraw(); };
const seg = (x, e, i) => ({ id: 's' + i, actualId: x.actualId || PMC.vid(x.name || ''), name: x.name, rx: x.rx || '', sets: x.sets || [], sd: Math.max(e.sd || 0, (x.sets || []).filter(s => s.done).length), r: e.r || null, res: e.res || '', dr: e.dr || [], startedAt: x.d });
const clearRun = (e, x) => { e.r = null; e.res = ''; delete e.sd; e.dr = []; x.sets = []; x.ratingOrigin = null; ['name', 'actualId', 'rx', 'plannedId', 'rest', 'slot'].forEach(k => delete x[k]); };
H['sw-do'] = (el, d) => {
  const w = V.week, dk = curDk(), row = sessionOf(w, dk).rows.find(r => r[0] === d.c); if (!row) return; const n = clean(row[1]), lg0 = getLog(w, dk);
  const x0 = candidates(w, dk, d.c, n).find(q => q.name === d.n); if (!x0 || !eligible(x0, ctxOf(w, lg0, n))) return toast('That replacement isn’t available any more');
  PMC.stamp(lg0, w, dk);
  const q = WMQ.find(z => z.code === d.c), plan = setN(q ? q.rx : row[2][(w - 1) % 4]);
  if (commit(h => {
    const lg = h.log(w, dk), dd = h.D(lg), e = lg.entries[d.c];
    if (worked(e)) { const x = h.E(e); if (!x.name) x.name = n; const done = Math.max(e.sd || 0, (x.sets || []).filter(s => s.done).length); x.segments = (x.segments || []).concat([seg(x, e, (x.segments || []).length)]); clearRun(e, x); if (plan) x.remain = Math.max(1, plan - done); }
    dd.swaps = Object.assign({}, dd.swaps || {}, { [d.c]: { name: d.n, actualId: PMC.vid(d.n), orig: n, reason: V.pmSwap && V.pmSwap.why, at: Date.now() } });
    if (d.r) { const c = h.C(); c.swaps = Object.assign({}, c.swaps || {}, { [swKey(dk, d.c, n)]: { name: d.n, actualId: PMC.vid(d.n), reason: V.pmSwap && V.pmSwap.why, since: iso(dateOf(w, V.dayIdx)) } }); }
  }, [logDoc()])) { V.pmSwap = null; toast(d.r ? 'Remembered for this slot' : 'Replaced for today'); redraw(); }
};
H['sw-undo'] = (el, d) => {
  const w = V.week, dk = curDk(); PMC.stamp(getLog(w, dk), w, dk);
  if (commit(h => {
    const lg = h.log(w, dk), dd = h.D(lg), e = lg.entries[d.c], x = e && h.E(e);
    if (x && x.segments && x.segments.length) {
      const last = x.segments[x.segments.length - 1], total = (x.remain || 0) + last.sd;
      if (worked({ r: e.r, res: e.res, sd: e.sd, dr: e.dr, pmCoach: { sets: x.sets } })) { const dn = Math.max(e.sd || 0, (x.sets || []).filter(s => s.done).length); x.segments.push(seg(x, e, x.segments.length)); clearRun(e, x); x.remain = Math.max(1, total - last.sd - dn); }
      else { x.segments.pop(); clearRun(e, x); Object.assign(x, { name: last.name, actualId: last.actualId, rx: last.rx, sets: last.sets, d: last.startedAt || x.d }); e.r = last.r; e.res = last.res; if (last.sd) e.sd = last.sd; e.dr = last.dr; delete x.remain; if (!x.segments.length) delete x.segments; }
    } else if (e && worked(e)) { const dn = Math.max(e.sd || 0, (x.sets || []).filter(s => s.done).length); x.segments = [seg(x, e, 0)]; clearRun(e, x); void dn; }
    dd.swaps = Object.assign({}, dd.swaps || {}, { [d.c]: { off: true } });
    const c = h.C(); if (c.swaps) { const k = swKey(dk, d.c, d.n); if (c.swaps[k]) { c.swaps = Object.assign({}, c.swaps); delete c.swaps[k]; } }
  }, [logDoc()])) { toast('Original restored'); redraw(); }
};
Object.assign(PMC, { blockInfo, softBlock, regionBlocked, active, hit, HIGH, planApply, blockedRow, slotCard, guard, passes, returnStatus, restrictions, history04, stopTimers, score, targetSets, lastComparable, begin, rowRx, planCard, checkCard, setBox, reconcile, wmEffort, swapApply, swapBox, candidates, eligible, ctxOf, goalOf, curDk, curLg, logDoc, backGuard });
})();
