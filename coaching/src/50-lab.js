/* 03 · weekly review — 05 · anatomy linked to training — 07 · regions — 11 · insights */
(() => {
const { C, D, E, commit, setting, events, evName, evRegions, b, card, fmD, today, ago, redraw, H, HC, SK, nodeOf, src } = PMC;
const work = x => x.type === 'exercise' && x.v && x.v.kind === 'work';
const between = (a, z) => events().filter(x => x.d && x.d >= a && x.d <= z);

/* ===== 03 ===== */
const wkRange = w => [iso(dateOf(w, 0)), iso(dateOf(w, 6))];
const pointChange = (a, z) => Math.round(100 * (z.ok / z.n - a.ok / a.n));
function lastWeek() { const p = todayPos(); return p.before ? 0 : p.after ? 12 : p.week - 1; }
const kindOf = w => isDeload(w) ? 'deload' : w === 12 ? 'test' : 'normal';
const hasWork = w => { const [a, z] = wkRange(w); return between(a, z).length > 0; };
function comparator(w) { for (let q = w - 1; q >= 1; q--) if (kindOf(q) === kindOf(w) && hasWork(q)) return q; return 0; }
function skillWeek(w) {
  const [a, z] = wkRange(w), m = {};
  between(a, z).forEach(x => { if (x.type !== 'attempt' || !x.a.node || x.a.restricted) return; const k = [x.skill, x.a.node, x.a.assistanceId, x.side].join('|'), o = m[k] || (m[k] = { n: 0, ok: 0, days: new Set() }); o.n += x.n; o.ok += x.ok; o.days.add(x.d); });
  return m;
}
function liftWeek(w) {
  const [a, z] = wkRange(w), m = {};
  between(a, z).forEach(x => { if (!work(x) || x.restricted) return; x.setList.forEach(s => { if (s.kg == null || s.reps == null) return; const k = x.name + '|' + s.kg; m[k] = Math.max(m[k] || 0, s.reps); }); }); return m;
}
const attName = k => { const [i, n, as, s] = k.split('|'); return `${s === 'Both' ? '' : s + ' '}${SK[i].n} · ${(nodeOf(+i, n) || {}).l || n}`; };
function review(w) {
  const q = comparator(w), up = [], same = [], att = []; if (!q) return { q, up, same, att };
  const put = (o, d, t, ev) => (d > 0 ? up : d < 0 ? att : same).push({ t, ev, pri: o });
  const A = skillWeek(q), Z = skillWeek(w), pr = ((S.profile.os2 || {}).priority || 0);
  Object.keys(Z).forEach(k => { const a = A[k], z = Z[k]; if (!a || a.n < 10 || z.n < 10 || a.days.size < 2 || z.days.size < 2) return; const d = pointChange(a, z); put(+k.split('|')[0] === pr ? 2 : 3, Math.abs(d) < 5 ? 0 : d, `${attName(k)} · ${a.ok}/${a.n} → ${z.ok}/${z.n} · ${d > 0 ? '+' : ''}${d} percentage points`, 'att|' + k); });
  const LA = liftWeek(q), LZ = liftWeek(w); Object.keys(LZ).forEach(k => { if (!(k in LA)) return; const [n, kg] = k.split('|'), d = LZ[k] - LA[k]; put(4, d, `${n} · ${kg} kg · best ${LA[k]} → ${LZ[k]} reps`, 'ex|' + n); });
  const [a1, z1] = wkRange(q), [a2, z2] = wkRange(w), best = (L, m) => L.length ? (m.lower ? Math.min(...L) : Math.max(...L)) : null;
  METRICS.forEach(m => { if (m.flat) return; const f = (a, z) => best(S.metrics.entries.filter(e => e.k === m.k && e.d >= a && e.d <= z).map(e => +e.v), m), x = f(a1, z1), y = f(a2, z2); if (x == null || y == null) return; put(3, m.lower ? x - y : y - x, `${m.n} · ${x} → ${y} ${m.u}`, 'pg'); });
  return { q, up, same, att };
}
function trainDays(w) { const [a, z] = wkRange(w), s = new Set(); between(a, z).forEach(x => s.add(x.d)); return s.size; }
function weekly() {
  if (!V.pmWk) return card('Weekly review', `<p class="mut pm-s">What changed, what held steady and one thing to look at next.</p>${b('w-open', 'Review this week', null, 'btn')}`, ['PM', 'L']);
  const p = todayPos(), lw = lastWeek(), w = V.pmWk === 'now' ? (p.before ? 0 : p.week) : Math.min(+V.pmWk || lw, 12);
  const pick = `<div class="pm-row">${p.before || p.after ? '' : b('w-open', 'This week · in progress', { v: 'now' }, 'chip ' + (V.pmWk === 'now' ? 'on' : ''))}<label class="pm-f" style="margin:0">Week<select data-pmc="w-sel">${Array.from({ length: Math.max(lw, 0) }, (_, i) => `<option ${V.pmWk !== 'now' && i + 1 === w ? 'selected' : ''}>${i + 1}</option>`).reverse().join('')}</select></label></div>`;
  if (!w) return card('Weekly review', pick + '<p>No finished week in this cycle yet.</p>', ['PM', 'L']);
  const [a, z] = wkRange(w), R = review(w), K = recapData(w), nd = events().filter(x => !x.d && x.week === w && x.cycle === cycN()).length, L = between(a, z), tv = L.filter(x => /tv-/.test(x.k || '')).length, rest = restList().filter(m => m >= wkRange(Math.max(1, w - 1))[0] && m <= z);
  let h = pick + `<p><b>Week ${w}</b> · ${fmD(a)} – ${fmD(z)}${R.q ? ` <span class="mut">compared with week ${R.q} · ${wkRange(R.q).map(fmD).join(' – ')}</span>` : ''}</p>`;
  if (!L.length) return card('Weekly review', h + '<p>No sessions logged. Open Today or review another week.</p>', ['PM', 'L']);
  h += `<p>${trainDays(w)} training day${trainDays(w) === 1 ? '' : 's'} · ${K.sess}/6 program sessions</p>`;
  const sec = (t, X, none) => `<h4>${t}</h4>${X.length ? `<ul class="pm-list">${X.map(x => `<li>${esc(x.t)} ${x.ev ? b('see', 'See sessions', { v: x.ev, a: wkRange(R.q || w)[0], z }, 'pm-src') : ''}</li>`).join('')}</ul>` : `<p class="mut pm-s">${none}</p>`}`;
  if (!R.q) h += '<p>Baseline week · no comparable week yet.</p>';
  else h += `<div class="pm-2col"><div>${sec('Improved', R.up, 'Nothing measurable this week.')}</div><div>${sec('Holding steady', R.same, 'No matched results.')}</div></div>`;
  const need = [], act = PMC.active();
  act.forEach(r => need.push({ t: `${PMC.REG[r.region]}: ${r.stage === 'protected' ? 'protected' : 'in a return stage'}`, id: 'restriction', pri: 0 }));
  const lows = DAYKEYS.filter(d => (getLog(w, d) || {}).readiness === 'low').length; if (lows >= 2) need.push({ t: `Low readiness on ${lows} days`, id: 'recovery', pri: 1 });
  R.att.forEach(x => need.push({ t: x.t, id: x.ev, pri: x.pri, ev: x.ev }));
  const fl = SK.map((s, i) => ['Left', 'Right', 'Both'].map(sd => { const x = PMC.flat(i, PMC.nodeSel(i, sd), sd, PMC.lastAssist(i)); return x && x.flat ? { t: `Possible plateau · ${sd === 'Both' ? '' : sd + ' '}${s.n}`, id: 'flat|' + i + '|' + sd, pri: 2, inv: [i, sd] } : null; })).flat().filter(Boolean);
  need.push(...fl); PMC.liftFlat().forEach(x => need.push({ t: `Possible plateau · ${x.n} · ${x.kg} kg × ${x.reps}. Reps unchanged${x.unk ? ' · effort unknown' : ''}. Compare range, equipment, rest and effort before changing load.`, id: 'ex|' + x.n, pri: 4 }));
  need.sort((x, y) => x.pri - y.pri);
  h += `<h4>Needs attention</h4>${need.length ? `<ul class="pm-list">${need.map(x => `<li>${esc(x.t)} ${x.inv ? b('inv', 'Investigate', { i: x.inv[0], s: x.inv[1] }, 'pm-src') : x.ev ? b('see', 'See sessions', { v: x.ev, a: wkRange(R.q || w)[0], z }, 'pm-src') : ''}</li>`).join('')}</ul>` : '<p class="mut pm-s">Nothing stands out.</p>'}`;
  const ck = cycN() + '|' + w, pin = (C().review || {})[ck], top = need[0] || R.same[0] || R.up[0];
  h += `<h4>Next week</h4>${pin ? `<p><b>Focus:</b> ${esc(pin.note)}</p>${b('w-unpin', 'Remove focus', { k: ck })}` : top ? `<p>${esc(top.t)}</p>${b('w-pin', 'Pin as next week’s focus', { k: ck, id: top.id || top.ev || 'note', n: top.t }, 'btn')}` : '<p class="mut pm-s">Keep going as planned.</p>'}`;
  h += `<details><summary>How we counted</summary><ul class="pm-list"><li>Training days are the days something was logged. Skills need 10 attempts on 2 days in both weeks, with the same drill, help and side. Lifts need the same exercise and load.</li>${kindOf(w) === 'deload' ? '<li>Fewer sets were planned for this deload.</li>' : ''}${kindOf(w) === 'test' ? '<li>Week 12 is the test week.</li>' : ''}${isDeload(w - 1) && R.q ? `<li>Week ${w - 1} was a deload, so it isn’t used for comparison.</li>` : ''}${rest.length ? `<li>Paused or rest week: ${rest.map(fmD).join(', ')}.</li>` : ''}${tv ? `<li>${tv} travel entries included.</li>` : ''}${L.some(x => x.restricted) ? '<li>Restricted work is left out of comparisons.</li>' : ''}${nd ? `<li>${nd} entries need dates. ${b('see', 'Show them', { v: 'nodate' }, 'pm-src')}</li>` : ''}</ul></details>`;
  return card('Weekly review', h + b('w-close', 'Close', null, 'btn ghost'), ['PM', 'L']);
}
H['w-open'] = (el, d) => { V.pmWk = d.v || String(Math.max(1, lastWeek())); redraw(); };
H['w-close'] = () => { V.pmWk = null; redraw(); };
HC['w-sel'] = el => { V.pmWk = el.value; redraw(); };
H['w-pin'] = (el, d) => { if (commit(h => { const c = h.C(); c.review = Object.assign({}, c.review || {}, { [d.k]: { focusId: d.id, note: d.n } }); })) redraw(); };
H['w-unpin'] = (el, d) => { if (commit(h => { const c = h.C(); c.review = Object.assign({}, c.review); delete c.review[d.k]; })) redraw(); };
H.inv = (el, d) => { PMC.UI.side[d.i] = d.s; V.tab = 'skills'; PMC.pickSkill = +d.i; render(); const t = document.getElementById('pm-flat'); if (t) t.scrollIntoView({ block: 'center' }); };
function pinned() { const p = todayPos(); if (p.before || p.after) return ''; const r = (C().review || {})[cycN() + '|' + (p.week - 1)]; return r && V.week === p.week ? `<div class="pm-note"><b>This week’s focus</b><p class="pm-s">${esc(r.note)}</p></div>` : ''; }

/* ---- evidence drawer: metric → exercise → date → original log ---- */
function findEv(v, a, z) {
  if (v === 'nodate') return events().filter(x => !x.d);
  const L = events().filter(x => x.d && (!a || x.d >= a) && (!z || x.d <= z)), [t, ...r] = v.split('|'), q = r.join('|');
  if (t === 'att') { const [i, n, as, s] = r; return L.filter(x => x.type === 'attempt' && x.skill === +i && (n === '*' || x.a.node === n) && (as === '*' || x.a.assistanceId === as) && (s === '*' || x.side === s)); }
  if (t === 'ex') return L.filter(x => evName(x) === q);
  if (t === 'reg') return L.filter(x => q === '?' ? !evRegions(x) : (evRegions(x) || []).includes(q));
  if (t === 'mus') return L.filter(x => x.v && [...x.v.primary, ...x.v.secondary, ...x.v.stab].includes(q));
  if (t === 'days') { const s = new Set(q.split(',')); return L.filter(x => s.has(x.d)); }
  return [];
}
const evLine = x => x.type === 'attempt' ? `${x.side} · ${x.ok}/${x.n} clean` : x.type === 'hold' ? `${x.sec} s` : `${x.sets != null ? x.sets + ' sets' : 'Volume unknown'}${x.r ? ' · ' + (RATINGS.find(q => q[0] === x.r) || ['', x.r])[1] : ''}${x.res ? ' · ' + x.res : ''}`;
function drawer() {
  const d = V.pmSee; if (!d) return '';
  const L = findEv(d.v, d.a, d.z).slice().reverse();
  return `<div class="pm-sheet" role="dialog" aria-label="Sessions"><div class="pm-sheet-in card"><div class="pm-h"><h3>Sessions</h3>${b('see-x', 'Close', null, 'btn ghost')}</div>${L.length ? `<ul class="pm-list">${L.slice(0, 120).map(x => `<li><b>${fmD(x.d)}</b> · ${esc(evName(x))}<br><span class="mut pm-s">${esc(evLine(x))}</span> ${x.week && x.cycle === cycN() && x.type === 'exercise' ? b('see-go', 'Open log', { w: x.week, d: x.day, c: x.code }, 'pm-src') : x.own ? '<span class="mut pm-s">my workout</span> ' + b('my-go', 'Open log', { id: x.own }, 'pm-src') : ''}</li>`).join('')}</ul>` : '<p>No sessions here.</p>'}</div></div>`;
}
H.see = (el, d) => { V.pmSee = { v: d.v, a: d.a, z: d.z }; PMC.sheet(); };
H['see-x'] = () => { V.pmSee = null; PMC.sheet(); };
H['see-go'] = (el, d) => { V.pmSee = null; PMC.sheet(); V.tab = 'today'; V.tv = null; V.rest = null; V.week = +d.w; V.dayIdx = DAYKEYS.indexOf(d.d); V.open = d.c; render(); window.scrollTo(0, 0); const t = document.querySelector(`[data-act="open"][data-c="${d.c}"]`); if (t) t.scrollIntoView({ block: 'center' }); };
PMC.sheet = () => { let o = document.getElementById('pm-sheet'); if (!o) { o = document.createElement('div'); o.id = 'pm-sheet'; document.body.appendChild(o); } o.innerHTML = drawer(); const x = o.querySelector('button'); if (x) x.focus(); };
document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && V.pmSee) { V.pmSee = null; PMC.sheet(); } });

/* ===== 05 ===== */
const muscleSets = (evs, id) => evs.reduce((n, x) => { if (x.kind !== 'work' || !x.done) return n; if (x.primary.includes(id)) n.primary++; else if (x.secondary.includes(id)) n.secondary++; return n; }, { primary: 0, secondary: 0 });
// one line per completed strength set
const flatSets = L => L.flatMap(x => work(x) && x.sets ? Array.from({ length: x.sets }, () => ({ kind: 'work', done: true, primary: x.v.primary, secondary: x.v.secondary })) : []);
function period(k) { if (k === '28') return [ago(27), today()]; const p = todayPos(), w = V.tab === 'today' || !V.pmMW ? (p.before ? 1 : p.week) : V.pmMW; const [a, z] = wkRange(w); return [a, z]; }
function planToday() { const p = todayPos(); if (p.before || p.after || p.dayIdx > 5) return []; const w = p.week, dk = DAYKEYS[p.dayIdx], sp = shortPlan(w, dk, getLog(w, dk)); return ((sessionOf(w, dk) || {}).rows || []).filter(r => r[2].some(Boolean) && !sp.skip.has(r[0]) && r[2][(w - 1) % 4] && r[2][(w - 1) % 4] !== '—').map(r => ({ n: clean(r[1]), rx: r[2][(w - 1) % 4], v: PMC.vof(clean(r[1])) })); }
const stats = (id, L) => { const n = muscleSets(flatSets(L), id), inv = L.filter(x => x.v && [...x.v.primary, ...x.v.secondary].includes(id)); return Object.assign(n, { hold: inv.filter(x => x.v.kind === 'iso').reduce((s, x) => s + (x.hold || 0), 0), unk: inv.filter(x => x.sets == null).length, stab: L.filter(x => x.v && x.v.stab.includes(id)).length, inv }); };
function musclePanel(id, k) {
  k = k || V.pmMP || 'wk'; const [a, z] = period(k), L = between(a, z), s = stats(id, L), tabs = [['wk', 'This week'], ['28', 'Last 28 days'], ['plan', 'Today’s plan'], ['pain', 'Reported discomfort'], ['lib', 'Exercise library']];
  let h = `<div class="pm-row">${tabs.map(([q, l]) => b('m-tab', l, { v: q }, 'chip ' + (q === k ? 'on' : ''))).join('')}</div>`;
  if (k === 'wk' || k === '28') {
    h += `<p class="mut pm-s">${fmD(a)} – ${fmD(z)}</p>`;
    if (!s.inv.length && !s.stab) h += '<p>No recorded work for this muscle in this period.</p>';
    else { const by = {}; s.inv.forEach(x => (by[x.name] = by[x.name] || []).push(x)); h += `<dl class="pm-dl"><dt>Primary working sets</dt><dd>${s.primary}</dd><dt>Secondary involvement</dt><dd>${s.secondary} sets</dd><dt>Hold time</dt><dd>${s.hold ? fmtT(s.hold) : '—'}</dd>${s.stab ? `<dt>Stabilizing</dt><dd>${s.stab} exercise${s.stab === 1 ? '' : 's'}</dd>` : ''}</dl><ul class="pm-list">${Object.entries(by).map(([n, X]) => `<li>${esc(n)} · ${X.some(x => x.sets != null) ? X.reduce((q, x) => q + (x.sets || 0), 0) + ' sets' : ''}${X.some(x => x.sets == null) ? ' Logged · sets unknown' : ''} ${b('see', 'See sessions', { v: 'ex|' + n, a, z }, 'pm-src')}</li>`).join('')}</ul>`; }
    const ex = L.filter(x => x.type === 'exercise'), un = ex.filter(x => !x.v); h += `<p class="mut pm-s">Coverage · ${ex.length - un.length}/${ex.length} exercises. Sets are counted once per muscle, warm-ups never.${un.length ? ` Unmapped exercises (${un.length}).` : ''}</p>`;
    const sk = L.filter(x => x.type === 'attempt' || x.type === 'hold' || (x.v && x.v.kind === 'skill')).length; if (sk) h += `<p class="mut pm-s">Skill practice loads regions rather than single muscles: see Training map → Regions.</p>`;
  } else if (k === 'plan') { const Pn = planToday().filter(x => x.v && [...x.v.primary, ...x.v.secondary].includes(id)); h += Pn.length ? `<p class="mut pm-s">Planned, not done yet.</p><ul class="pm-list">${Pn.map(x => `<li>${esc(x.n)} · ${esc(x.rx)}${x.v.primary.includes(id) ? '' : ' · secondary'}</li>`).join('')}</ul>` : '<p>Nothing for this muscle in today’s plan.</p>'; }
  else if (k === 'pain') { const r = PMC.MREG[id], on = painOn().includes(r) || PMC.active().some(q => q.region === r), n = between(ago(27), today()).filter(x => x.pain && (evRegions(x) || []).includes(r)).length; h += `<p>${on ? `You reported discomfort around your ${PMC.REG[r].toLowerCase()}.` : 'No discomfort reported for this area right now.'}${n ? ` ${n} flagged exercise${n === 1 ? '' : 's'} in 28 days.` : ''}</p><p class="mut pm-s">Reported by body area. The app can’t tell which muscle is involved.</p>`; }
  else { const all = V.pmAll, done = new Set(events().filter(x => x.name).map(x => x.name)), X = Object.values(PMC.X).filter(v => [...v.primary, ...v.secondary].includes(id) && (all || done.has(v.name))); h += `<ul class="pm-list">${X.map(v => `<li>${esc(v.name)}${v.primary.includes(id) ? '' : ' · secondary'}</li>`).join('') || '<li>None performed yet.</li>'}</ul>${b('m-all', all ? 'Show performed only' : 'Show all my exercises')}`; }
  return `<div class="pm-coach pm-mus" data-m="${id}">${h}${src(['PM', 'O', 'E', 'L'])}</div>`;
}
const reMus = el => { const p = el.closest('.pm-mus'); if (p) { const h = document.createElement('div'); h.innerHTML = musclePanel(p.dataset.m); p.replaceWith(h.firstChild); } else redraw(); };
H['m-tab'] = (el, d) => { V.pmMP = d.v; reMus(el); };
H['m-all'] = el => { V.pmAll = !V.pmAll; reMus(el); };
H['m-pick'] = (el, d) => { V.pmM = V.pmM === d.v ? null : d.v; redraw(); };

/* ===== 07 ===== */
const exposedDays = (xs, r) => new Set(xs.filter(x => x.regions.includes(r)).map(x => x.localDate)).size;
const typeOf = x => x.type === 'attempt' ? 'skill:' + x.skill : x.type === 'hold' ? 'holds' : x.v ? (x.v.skill && x.v.kind === 'skill' ? 'skill:' + SK.findIndex(s => s.id === x.v.skill) : 'ex:' + x.name) : 'other';
const regEv = L => L.filter(x => evRegions(x)).map(x => ({ x, regions: evRegions(x), localDate: x.d }));
function overlap(L, r) { const m = {}; L.forEach(x => { if ((evRegions(x) || []).includes(r)) (m[x.d] = m[x.d] || new Set()).add(typeOf(x)); }); return m; }
function mapPanel() {
  const t = V.pmMap || 'reg', n = V.pmMapD || 7, a = ago(n - 1), L = between(a, today()), Pv = between(ago(2 * n - 1), ago(n));
  let h = `<div class="pm-row">${[['reg', 'Regions'], ['mus', 'Muscles']].map(([k, l]) => b('map', l, { v: k }, 'chip ' + (t === k ? 'on' : ''))).join('')}</div>`;
  if (t === 'reg') {
    h += `<div class="pm-row">${[7, 28].map(d => b('mapd', d + ' days', { v: d }, 'chip ' + (d === n ? 'on' : ''))).join('')}</div><p class="mut pm-s">${fmD(a)} – today, compared with the ${n} days before.</p>`;
    const A = regEv(L), Z = regEv(Pv), rows = Object.entries(PMC.REG).map(([k, l]) => ({ k, l, d: exposedDays(A, k), p: exposedDays(Z, k), X: L.filter(x => (evRegions(x) || []).includes(k)) })).filter(r => r.d || r.p).sort((x, y) => y.d - x.d);
    h += rows.length ? rows.map(r => { const ov = overlap(L, r.k), dbl = Object.values(ov).filter(s => s.size > 1).length, st = r.X.filter(work).reduce((s, x) => s + (x.sets || 0), 0), hd = r.X.reduce((s, x) => s + (x.type === 'hold' ? x.sec : x.hold || 0), 0), at = r.X.filter(x => x.type === 'attempt').reduce((s, x) => s + x.n, 0), fl = PMC.active().find(q => q.region === r.k);
      return `<div class="pm-item"><b>${r.l}</b> · ${r.d} exposure day${r.d === 1 ? '' : 's'} <span class="mut">(${r.p ? 'before: ' + r.p : 'First recorded exposure'})</span><div class="pm-s">${[st ? st + ' strength sets' : '', hd ? fmtT(Math.round(hd)) + ' of holds' : '', at ? at + ' skill attempts' : ''].filter(Boolean).join(' · ') || 'Volume unknown'}${dbl ? ` · ${dbl} day${dbl === 1 ? '' : 's'} with two or more activities` : ''}</div>${fl ? '<div class="pm-s"><b>Training restriction active</b></div>' : ''}${b('see', 'See sessions', { v: 'reg|' + r.k, a, z: today() }, 'pm-src')}</div>`; }).join('') : '<p>Nothing logged in this period.</p>';
    const unk = L.filter(x => !evRegions(x)); if (unk.length) h += `<p class="pm-s">Region unknown · review exercise (${unk.length}) ${b('see', 'Show', { v: 'reg|?', a, z: today() }, 'pm-src')}</p>`;
    h += '<p class="mut pm-s">Exposure does not measure injury risk.</p>';
  } else {
    const k = V.pmMP === '28' ? '28' : 'wk', [x0, z0] = period(k), R = between(x0, z0), all = Object.entries(PMC.MUS).map(([id, l]) => Object.assign({ id, l }, stats(id, R))), mx = Math.max(1, ...all.map(x => x.primary)), q = (V.pmMQ || '').toLowerCase();
    h += `<p class="mut pm-s">${fmD(x0)} – ${fmD(z0)} · shading compares primary sets with the highest muscle (${mx}).</p><label class="pm-f">Find a muscle<input type="search" id="pm-mq" data-pmc="mq" value="${esc(V.pmMQ || '')}"></label><div class="pm-ml">${all.filter(x => !q || x.l.toLowerCase().includes(q)).sort((x, y) => y.primary - x.primary || y.secondary - x.secondary).map(x => `<button type="button" class="pm-m" data-pmc="m-pick" data-v="${x.id}" aria-expanded="${V.pmM === x.id}" style="--h:${Math.round(x.primary / mx * 100)}%"><span>${esc(x.l)}</span><span class="num">${x.primary} primary · ${x.secondary} secondary${x.unk ? ' · +' + x.unk + ' unknown' : ''}</span></button>${V.pmM === x.id ? musclePanel(x.id) : ''}`).join('')}</div>`;
  }
  return card('Regions and muscles', h, ['PM', 'L', 'O']);
}
H.map = (el, d) => { V.pmMap = d.v; redraw(); };
H.mapd = (el, d) => { V.pmMapD = +d.v; redraw(); };
HC.mq = el => { V.pmMQ = el.value; redraw(); };
// neutral note beside the first drill of the day that repeats an area
let said = new Set();
const alsoReset = () => { said = new Set(); };
function also(name) {
  const p = todayPos(), v = PMC.vof(name); if (!v || p.week !== V.week || p.dayIdx !== V.dayIdx || p.tv) return '';
  const T = between(today(), today()); if (!T.length) return '';
  for (const r of ['wrist', 'elbow', 'shoulder', 'lowback', 'ankle']) { if (said.has(r) || !v.regions.includes(r)) continue; const s = overlap(T, r)[today()]; if (!s || s.size < 2) continue; said.add(r); return `<p class="mut pm-s">Also working this area: your ${PMC.REG[r].toLowerCase()} were involved in ${s.size} activities today. ${b('see', 'Review the sessions', { v: 'reg|' + r, a: today(), z: today() }, 'pm-src')}</p>`; }
  return '';
}

/* ===== 11 ===== */
const groupMean = xs => xs.length >= 5 ? xs.reduce((s, x) => s + x, 0) / xs.length : null;
const attDay = L => { const m = {}; L.forEach(x => { if (x.type !== 'attempt' || !x.a.node || x.a.restricted) return; const g = [x.skill, x.a.node, x.a.assistanceId, x.side].join('|'); const o = (m[g] = m[g] || {})[x.d] = (m[g] || {})[x.d] || { n: 0, ok: 0 }; o.n += x.n; o.ok += x.ok; }); return Object.entries(m).map(([g, d]) => ({ g, days: Object.entries(d).map(([k, o]) => ({ d: k, r: o.ok / o.n })) })); };
const pct = v => Math.round(v * 100) + '%';
function insightList(L) {
  const out = [], G = attDay(L), daily = (S.profile.os2 || {}).daily || {}, bad = Object.values(daily).filter(v => v.sleep != null && !(+v.sleep >= 0 && +v.sleep <= 24)).length;
  const two = (t, g, A, Z, la, lz, extra) => { const x = groupMean(A.map(q => q.r)), y = groupMean(Z.map(q => q.r)), need = Math.max(0, 5 - A.length, 5 - Z.length); out.push({ t, ready: x != null && y != null, h: x != null && y != null ? `<p>${la}: <b>${pct(x)}</b> clean (${A.length} days) · ${lz}: <b>${pct(y)}</b> clean (${Z.length} days)</p>` : `<p class="mut">Need ${need} more comparable day${need === 1 ? '' : 's'} in this group.</p>`, sub: (g ? attName(g) : '') + (extra ? ' · ' + extra : ''), days: A.concat(Z).map(q => q.d) }); };
  const top = G.slice().sort((a, z) => z.days.length - a.days.length)[0];
  if (top) {
    const hs = top.days.map(q => Object.assign({ s: daily[q.d] && daily[q.d].sleep != null ? +daily[q.d].sleep : null }, q)).filter(q => q.s != null && q.s >= 0 && q.s <= 24);
    const v = hs.map(q => q.s).sort((a, z) => a - z), md = v.length ? (v[Math.floor((v.length - 1) / 2)] + v[Math.ceil((v.length - 1) / 2)]) / 2 : null;
    if (md == null || v[0] === v[v.length - 1]) out.push({ t: 'Sleep and skill consistency', ready: false, h: `<p class="mut">${md == null ? 'Need 5 more comparable days in this group.' : 'Every recorded night was the same length, so there is nothing to compare.'}</p>`, sub: bad ? bad + ' sleep entries outside 0–24 h left out' : '', days: [] });
    else two('Sleep and skill consistency', top.g, hs.filter(q => q.s < md), hs.filter(q => q.s >= md), `Below ${md} h`, `${md} h or more`, bad ? bad + ' invalid sleep entries left out' : '');
    const xt = d => { if (PMC.my.on(PMC.shift(d, -1)).some(w => !w.prog)) return true; const q = posOfDate(parseISO(PMC.shift(d, -1))); if (!q || !q.week) return null; const lg = getLog(q.week, DAYKEYS[q.dayIdx]); if (!lg) return null; const e = lg.entries || {}; if ((e.XTR && (e.XTR.dr || []).length) || (e.FLX && (e.FLX.dr || []).length) || (lg.other || []).length) return true; return D(lg).noExtra ? false : null; };
    two('After extra practice', top.g, top.days.filter(q => xt(q.d) === true), top.days.filter(q => xt(q.d) === false), 'Day after extra practice', 'Day after none');
    const wd = {}; top.days.forEach(q => (wd[(parseISO(q.d).getDay() + 6) % 7] = wd[(parseISO(q.d).getDay() + 6) % 7] || []).push(q)); const W = Object.entries(wd).filter(([, q]) => q.length >= 5);
    out.push({ t: 'Practice by weekday', ready: W.length > 1, sub: attName(top.g), h: W.length > 1 ? `<p>${W.map(([k, q]) => `${DAYSHORT[k]} <b>${pct(groupMean(q.map(z => z.r)))}</b> (${q.length} days)`).join(' · ')}</p>` : `<p class="mut">Need ${Math.max(1, 5 - ((Object.values(wd).map(q => q.length).sort((a, z) => z - a)[1]) || 0))} more comparable days in this group.</p>`, days: top.days.map(q => q.d) });
    const D0 = V.pmR0, mid = PMC.shift(D0[0], Math.floor((parseISO(D0[1]) - parseISO(D0[0])) / 864e5 / 2)); two('Skill progress', top.g, top.days.filter(q => q.d <= mid), top.days.filter(q => q.d > mid), 'First half', 'Second half');
    const ph = {}; top.days.forEach(q => { const p = posOfDate(parseISO(q.d)); if (!p || !p.week || isDeload(p.week) || p.week === 12) return; const n = phaseOf(p.week).name; (ph[n] = ph[n] || []).push(q); }); const Q = Object.entries(ph).filter(([, q]) => q.length >= 5);
    out.push({ t: 'Training phase', ready: Q.length > 1, sub: attName(top.g), h: Q.length > 1 ? `<p>${Q.map(([k, q]) => `${esc(k)} <b>${pct(groupMean(q.map(z => z.r)))}</b> (${q.length} days)`).join(' · ')}</p>` : '<p class="mut">Need 5 more comparable days in this group.</p>', days: top.days.map(q => q.d) });
  } else ['Skill progress', 'Sleep and skill consistency', 'Practice by weekday', 'After extra practice', 'Training phase'].forEach(t => out.push({ t, ready: false, sub: '', h: '<p class="mut">Need 5 more comparable days in this group.</p>', days: [] }));
  const m = {}; L.forEach(x => { if (x.type === 'exercise' && x.name && x.origin === 'manual' && x.r) (m[x.name] = m[x.name] || []).push(x); });
  const dif = Object.entries(m).map(([n, X]) => ({ n, X, d: new Set(X.map(x => x.d)).size, h: X.filter(x => x.r === 'hard' || x.r === 'miss').length })).filter(q => q.d >= 5 && q.h).sort((a, z) => z.h / z.X.length - a.h / a.X.length).slice(0, 3);
  out.splice(1, 0, { t: 'Frequently difficult exercises', ready: dif.length > 0, sub: 'Your own Hard or Missed ratings', h: dif.length ? `<ul class="pm-list">${dif.map(q => `<li>${esc(q.n)} · ${q.h} of ${q.X.length} ratings ${b('see', 'See sessions', { v: 'ex|' + q.n, a: V.pmR0[0], z: V.pmR0[1] }, 'pm-src')}</li>`).join('')}</ul>` : '<p class="mut">Needs one exercise rated by you on 5 different days.</p>', days: [] });
  return out;
}
PMC.shift = (d, n) => { const x = parseISO(d); x.setDate(x.getDate() + n); return iso(x); };
function insights() {
  const pf = C().insightPrefs || {}, r = pf.range || 28; V.pmR0 = r === 'cycle' ? [S.profile.startDate > today() ? today() : S.profile.startDate, today()] : [ago(r - 1), today()];
  const I = insightList(between(...V.pmR0)).filter(x => !(pf.hidden || []).includes(x.t)), sorted = I.filter(x => x.ready).concat(I.filter(x => !x.ready)), show = V.pmIA ? sorted : sorted.slice(0, 3);
  return card('Insights', `<div class="pm-row">${[[28, '28 days'], [90, '90 days'], ['cycle', 'This cycle']].map(([k, l]) => b('i-r', l, { v: k }, 'chip ' + (String(r) === String(k) ? 'on' : ''))).join('')}</div><p class="mut pm-s">${fmD(V.pmR0[0])} – ${fmD(V.pmR0[1])}</p>${show.map(x => `<div class="pm-item"><b>${x.t}</b>${x.sub ? `<div class="mut pm-s">${esc(x.sub)}</div>` : ''}${x.h}${x.ready && x.days.length ? b('see', 'See sessions', { v: 'days|' + x.days.join(','), a: V.pmR0[0], z: V.pmR0[1] }, 'pm-src') : ''}</div>`).join('')}${sorted.length > 3 ? b('i-all', V.pmIA ? 'Show fewer' : 'Show all') : ''}<p class="mut pm-s">These are patterns in your records. Other factors may explain the difference.</p>`, ['PM', 'L']);
}
H['i-r'] = (el, d) => { if (commit(h => { const c = h.C(); c.insightPrefs = Object.assign({ hidden: [] }, c.insightPrefs || {}, { range: d.v === 'cycle' ? 'cycle' : +d.v }); })) redraw(); };
H['i-all'] = () => { V.pmIA = !V.pmIA; redraw(); };
Object.assign(PMC, { between, review, comparator, pointChange, trainDays, weekly, pinned, muscleSets, flatSets, stats, musclePanel, exposedDays, regEv, overlap, mapPanel, also, alsoReset, groupMean, insightList, insights });
})();
