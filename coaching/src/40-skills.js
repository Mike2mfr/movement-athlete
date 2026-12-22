/* 01 · skill progression — 08 · plateau review */
(() => {
const { C, D, E, commit, setting, events, b, SAFE, card, fmD, today, ago, redraw, H, HC, num, day, cl } = PMC;
const O2 = s => ((s || S).profile.os2 || {});
// the eight studio skills keep their old numbers; stable names sit on top. groups follow the existing three chips.
const SK = [
{ id: 'oahs', n: 'One-arm handstand', u: 's', lr: 1, g: [[['shift', 'Two-hand control'], ['lateral', 'Lateral shift'], ['assist', 'Assisted support']], [['ftcontact', 'Fingertips: stable contact'], ['ftlight', 'Fingertips: lighter contact'], ['ftrelease', 'Fingertips: controlled release']], [['brief', 'Brief balance'], ['repeat', 'Repeatable holds'], ['shape', 'Shape control'], ['coord', 'Coordination']]], ck: ['Shoulder line maintained', 'Support matches label', 'Controlled exit'], cue: 'Compare your shoulder line, support contact and exit on each side.' },
{ id: 'btwist', n: 'B-twist', u: 'clean landings', lr: 1, coach: 1, g: [[['prep', 'Coached preparation'], ['entry', 'Repeatable entry']], [['rot', 'Coach-reviewed rotation drill']], [['land', 'Coach-reviewed landing consistency']]], ck: ['Entry under control', 'Rotation reviewed by coach', 'Landing stable'], cki: [[0], [0, 1], [0, 1, 2]], cue: 'Review entry and landing footage with your coach. Skip new aerial attempts for this check.' },
{ id: 'flare', n: 'Flare', u: 'circles', coach: 1, g: [[['support', 'Stable support'], ['transfer', 'Controlled transfer']], [['circle', 'Clean circle']], [['links', 'Repeatable links']]], ck: ['Support steady', 'Hips clear', 'Leg shape maintained'], cue: 'Review entry timing, support transfer, hip clearance and leg shape.' },
{ id: 'planche', n: 'Planche', u: 's', g: [[['tuck', 'Tuck']], [['adv', 'Advanced tuck']], [['straddle', 'Straddle']]], ck: ['Elbows straight', 'Shoulder position steady'], cue: 'Compare range, equipment, rest and effort before changing load.' },
{ id: 'flever', n: 'Front lever', u: 's', g: [[['tuck', 'Tuck']], [['one', 'One leg']], [['full', 'Full line']]], ck: ['Hips aligned', 'Shoulders controlled'], cue: 'Compare range, equipment, rest and effort before changing load.' },
{ id: 'oap', n: 'One-arm pull-up', u: 'reps', lr: 1, g: [[['assisted', 'Assisted']], [['reduced', 'Reduced assistance']], [['free', 'Unassisted']]], ck: ['Assistance recorded', 'Consistent range'], cue: 'Compare range, equipment, rest and effort before changing load.' },
{ id: 'hspu', n: 'Handstand push-up', u: 'reps', g: [[['wall', 'Wall control']], [['fullr', 'Full range']], [['free', 'Freestanding']]], ck: ['Consistent depth', 'Line and lockout controlled'], cue: 'Compare range, equipment, rest and effort before changing load.' },
{ id: 'juggle5', n: 'Five-ball juggling', u: 'catches', g: [[['flash', 'Flash']], [['ten', 'Ten catches']], [['cascade', 'Sustained cascade']]], ck: ['Pattern width steady', 'Rhythm maintained'], cue: 'Film the pattern from the front and compare width and rhythm.' }];
PMC.SK = SK;
const nodes = i => SK[i].g.flatMap((g, gi) => g.map(([k, l]) => ({ k, l, g: gi })));
const nodeOf = (i, k) => nodes(i).find(x => x.k === k) || null;
const checksFor = (i, k) => { const s = SK[i], g = (nodeOf(i, k) || {}).g || 0; return s.cki ? s.cki[g].map(j => s.ck[j]) : s.ck; };
const ASSIST = [['none', 'None'], ['fingertip', 'Fingertips'], ['wall', 'Wall'], ['band', 'Band'], ['spot', 'Spotter'], ['other', 'Other']];
const key = (i, side) => SK[i].id + '|' + side;
const cur = (i, side) => (C().skillBySide || {})[key(i, side)] || null;
const UI = { side: {}, assist: {}, node: {} };
const sideOf = i => UI.side[i] || (SK[i].lr ? 'Left' : 'Both');
const groupSaved = i => Math.max(0, Math.min(2, +((O2().step || {})[i]) || 0));
const nodeSel = (i, side) => UI.node[key(i, side)] || (cur(i, side) || {}).node || null;
const lastAssist = i => UI.assist[i] || ((O2().attempts || []).filter(a => a.skill === i && a.assistanceId).pop() || {}).assistanceId || 'none';

// one line per practice day, same drill, same help, same side
function dayRows(i, node, side, assist, since, from) {
  const m = {};
  (O2().attempts || []).forEach(a => { if (a.skill !== i || a.node !== node || (a.side || 'Both') !== side || a.assistanceId !== assist || a.d > today() || (since && +a.id < since) || (from && a.d < from) || a.restricted || a.deload) return;
    const ck = checksFor(i, node), v = ck.map((_, j) => (a.checks || [])[j]); if (v.some(x => x !== 'yes' && x !== 'no')) return;
    const o = m[a.d] || (m[a.d] = { d: a.d, n: 0, ok: 0, clean: true, best: null }); o.n += a.n; o.ok += a.ok; if (!v.every(x => x === 'yes')) o.clean = false; if (a.best != null && (o.best == null || a.best > o.best)) o.best = a.best; });
  return Object.values(m).sort((x, y) => x.d < y.d ? -1 : 1);
}
function stepHint(days) {
  const a = days.slice(-3), n = a.reduce((s, d) => s + d.n, 0);
  if (a.length < 3 || n < 10) return 'baseline';
  if (a.slice(-2).every(d => d.ok / d.n < .60)) return 'review-down';
  return a.every(d => d.clean) && a.reduce((s, d) => s + d.ok, 0) / n >= .85 ? 'review-up' : 'repeat';
}
function hint(i, side) {
  const c = cur(i, side), node = nodeSel(i, side), as = lastAssist(i); if (!node) return null;
  const days = dayRows(i, node, side, as, c && c.node === node ? c.since : 0, ago(27)), a = days.slice(-3), blk = PMC.regionBlocked(PMC.SKREG[i]);
  return { h: blk ? 'blocked' : stepHint(days), blk, days: a, n: a.reduce((s, d) => s + d.n, 0), ok: a.reduce((s, d) => s + d.ok, 0), node, as };
}
const hintTxt = (i, side, x) => {
  const L = nodes(i), p = L.findIndex(q => q.k === x.node);
  if (x.h === 'blocked') return ['Paused', `Your ${(PMC.REG[x.blk.region] || x.blk.region).toLowerCase()} is protected, so no step is suggested.`];
  if (x.h === 'baseline') return [`Building a baseline · ${x.days.length}/3 practice days · ${x.n} attempts`, 'It fills up from your normal practice. No need for extra tries.'];
  const pc = Math.round(x.ok / x.n * 100);
  if (x.h === 'review-up') return p >= L.length - 1 ? ['Last step: keep it steady', `${x.ok}/${x.n} clean over three days.`] : ['Review next step', `${x.ok}/${x.n} clean (${pc}%) with every check passed on three days.${SK[i].coach ? ' Go over it with your coach before trying the next step.' : ''}`];
  if (x.h === 'review-down') return p <= 0 ? ['Repeat this step', `${x.ok}/${x.n} clean (${pc}%). This is the first step, so stay with the preparation drills.`] : ['Review an easier step', 'Under 60% clean on each of the last two practice days.'];
  return ['Repeat this step', `${x.ok}/${x.n} clean (${pc}%) over three days.`];
};
function form(i, from) {
  const side = sideOf(i), node = nodeSel(i, side), L = nodes(i), p = 'pmA' + (from || ''), d = (V.pmAtt || {})[from || ''] || {};
  const g0 = groupSaved(i), v = k => d[k] == null ? '' : esc(d[k]);
  return `<div class="pm-att" data-i="${i}" data-from="${esc(from || '')}"><div class="pm-q"><span>Side</span><span class="pm-row">${['Left', 'Right', 'Both'].map(s => b('a-side', s, { i, v: s }, 'chip ' + (side === s ? 'on' : ''))).join('')}</span></div>
  <label class="pm-f">${node ? 'Drill' : 'Which drill are you practising?'}<select data-pmc="a-node" data-i="${i}">${node ? '' : '<option value="">Choose…</option>'}${SK[i].g.map((g, gi) => `<optgroup label="${esc(['Group 1', 'Group 2', 'Group 3'][gi])}${gi === g0 ? ' · your saved group' : ''}">${g.map(([k, l]) => `<option value="${k}" ${k === node ? 'selected' : ''}>${esc(l)}</option>`).join('')}</optgroup>`).join('')}</select></label>
  <label class="pm-f">Assistance<select data-pmc="a-as" data-i="${i}">${ASSIST.map(([k, l]) => `<option value="${k}" ${k === lastAssist(i) ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
  <div class="pm-3"><label class="pm-f">Attempted<input type="text" inputmode="numeric" data-f="n" value="${v('n')}"></label><label class="pm-f">Clean<input type="text" inputmode="numeric" data-f="ok" value="${v('ok')}"></label><label class="pm-f">Best (${SK[i].u})<input type="text" inputmode="decimal" data-f="best" value="${v('best')}" placeholder="unknown"></label></div>
  <div class="pm-s mut">A clean attempt meets the checks below.</div>
  ${node ? checksFor(i, node).map((t, j) => `<div class="pm-q"><span>${esc(t)}</span><span class="pm-row">${[['yes', 'Yes'], ['no', 'No'], ['unsure', 'Unsure']].map(([k, l]) => b('a-ck', l, { j, v: k }, 'chip ' + ((d.ck || [])[j] === k ? 'on' : ''))).join('')}</span></div>`).join('') : ''}
  <label class="pm-f">Date<input type="date" data-f="d" max="${today()}" value="${v('d') || today()}"></label><label class="pm-f">Note<input type="text" maxlength="240" data-f="note" value="${v('note')}"></label>${b('a-save', 'Log practice', { i }, 'btn')}</div>`;
}
const grab = el => { const f = el.closest('.pm-att') || document.querySelector('.pm-att'); if (!f) return {}; const k = f.dataset.from || ''; V.pmAtt = V.pmAtt || {}; const d = V.pmAtt[k] = V.pmAtt[k] || {}; f.querySelectorAll('[data-f]').forEach(x => d[x.dataset.f] = x.value); return d; };
H['a-side'] = (el, d) => { grab(el).ck = []; UI.side[d.i] = d.v; redraw(); };
HC['a-node'] = (el, d) => { grab(el).ck = []; if (el.value) UI.node[key(d.i, sideOf(+d.i))] = el.value; redraw(); };
HC['a-as'] = (el, d) => { grab(el); UI.assist[d.i] = el.value; redraw(); };
H['a-ck'] = (el, d) => { const x = grab(el); x.ck = x.ck || []; x.ck[+d.j] = x.ck[+d.j] === d.v ? null : d.v; redraw(); };
H['a-save'] = (el, d) => {
  const i = +d.i, x = grab(el), side = sideOf(i), node = nodeSel(i, side), n = num(x.n), ok = num(x.ok), best = num(x.best), from = (el.closest('.pm-att') || {}).dataset.from || null;
  if (!node) return toast('Which drill are you practising?');
  if (!Number.isInteger(n) || n < 1 || !Number.isInteger(ok) || ok < 0) return toast('Enter whole numbers for attempts');
  if (ok > n) return toast('Successful attempts cannot exceed total attempts.');
  if (Number.isNaN(best) || (best != null && best < 0)) return toast('Check your best result');
  const dt = x.d && x.d <= today() ? x.d : today(), pos = posOfDate(parseISO(dt)), id = Date.now();
  const rec = { skill: i, id, d: dt, n, ok, best, side, note: String(x.note || '').slice(0, 240), step: nodeOf(i, node).g, node, assistanceId: lastAssist(i), checks: checksFor(i, node).map((_, j) => (x.ck || [])[j] || null), sessionId: pos && pos.week ? logKey(pos.week, DAYKEYS[pos.dayIdx]) : null, sourceId: from ? logKey(V.week, PMC.curDk()) + '|' + from : null, restricted: !!PMC.regionBlocked(PMC.SKREG[i]), deload: !!(pos && pos.week && isDeload(pos.week)) };
  if (commit(h => {
    const o = h.S.profile.os2 || (h.S.profile.os2 = {}); (o.attempts = o.attempts || []).push(rec); o.step = Object.assign({}, o.step || {}, { [i]: rec.step });
    const c = h.C(), k = key(i, side); c.skillBySide = Object.assign({}, c.skillBySide || {}); const s = c.skillBySide[k]; if (!s || s.node !== node) c.skillBySide[k] = { node, since: id, history: ((s && s.history) || []).concat(s ? [{ from: s.node, to: node, at: id, how: 'picked', since: s.since }] : []) };
  }, ['profile'])) { delete (V.pmAtt || {})[from || '']; toast('Practice logged'); redraw(); }
};
H['a-del'] = (el, d) => { const a = (O2().attempts || []).find(x => String(x.id) === d.id); if (!a) return; if (commit(h => { h.S.profile.os2.attempts = h.S.profile.os2.attempts.filter(x => String(x.id) !== d.id); }, ['profile'])) { V.pmUndoA = a; redraw(); } };
H['a-undel'] = () => { const a = V.pmUndoA; if (a && commit(h => { h.S.profile.os2.attempts.push(a); h.S.profile.os2.attempts.sort((x, y) => x.id - y.id); }, ['profile'])) { V.pmUndoA = null; redraw(); } };
H['a-step'] = (el, d) => {
  const i = +d.i, side = d.s, L = nodes(i), c = cur(i, side), at = nodeSel(i, side), p = L.findIndex(x => x.k === at), q = L[p + (+d.d)]; if (!q || PMC.regionBlocked(PMC.SKREG[i])) return;
  if (commit(h => { const x = h.C(), o = h.S.profile.os2; x.skillBySide = Object.assign({}, x.skillBySide || {}); const t = Date.now(); if (o) o.step = Object.assign({}, o.step || {}, { [i]: q.g }); x.skillBySide[key(i, side)] = { node: q.k, since: t, history: ((c && c.history) || []).concat([{ from: at, to: q.k, at: t, how: 'review', since: c ? c.since : 0 }]) }; }, ['profile'])) { delete UI.node[key(i, side)]; toast('From next session: ' + q.l); redraw(); }
};
H['a-stay'] = (el, d) => { V.pmStay = Object.assign({}, V.pmStay || {}, { [d.k]: 1 }); redraw(); };
H['a-back'] = (el, d) => { const i = +d.i, side = d.s; if (commit(h => { const m = h.C().skillBySide, c = m[key(i, side)], l = c && c.history && c.history[c.history.length - 1]; if (!l) return false; m[key(i, side)] = { node: l.from, since: l.since || 0, history: c.history.slice(0, -1) }; })) { delete UI.node[key(i, side)]; toast('Change undone'); redraw(); } };
function suggestion(i, side) {
  if (!setting('show', true)) return '';
  const x = hint(i, side); if (!x) return `<div class="pm-note"><b>No drill chosen yet</b><p class="pm-s">Pick the drill you are practising. Your suggestion builds up from normal practice on three different days.</p></div>`;
  const [t, why] = hintTxt(i, side, x), L = nodes(i), p = L.findIndex(q => q.k === x.node), dir = x.h === 'review-up' && p < L.length - 1 ? 1 : x.h === 'review-down' && p > 0 ? -1 : 0, sk = key(i, side) + x.node + x.h, c = cur(i, side), lastH = c && c.history && c.history[c.history.length - 1];
  return `<div class="pm-note" role="status"><b>${esc(t)}</b><p class="pm-s">${esc(why)}</p>${dir && !(V.pmStay || {})[sk] ? `<p class="pm-s">${dir > 0 ? 'Next' : 'Easier'}: <b>${esc(L[p + dir].l)}</b></p><div class="pm-row">${b('a-step', 'Apply next session', { i, s: side, d: dir }, 'btn')}${b('a-stay', 'Stay here', { k: sk }, 'btn ghost')}</div>` : ''}${lastH && lastH.how === 'review' ? `<div class="pm-row">${b('a-back', 'Undo change', { i, s: side })}</div>` : ''}<details><summary>Why this suggestion?</summary><p class="pm-s">${esc(SK[i].n)} · ${esc((nodeOf(i, x.node) || {}).l)} · ${side} · help: ${esc((ASSIST.find(a => a[0] === x.as) || ['', x.as])[1].toLowerCase())}</p>${x.days.length ? `<ul class="pm-list">${x.days.map(d => `<li>${fmD(d.d)} · ${d.ok}/${d.n} clean${d.clean ? ' · all checks passed' : ''}</li>`).join('')}</ul>` : ''}<p class="mut pm-s">Project Mastery rule: latest three practice days within 28 days, at least 10 attempts. 85% with all checks passed: review up. Under 60% twice: review down. Deload weeks, protected areas and unanswered checks don’t count. This records what you can show; the program level on Today only changes when you change it.</p></details></div>`;
}
function skillCard(i) {
  const rows = (O2().attempts || []).filter(a => a.skill === i), sd = sideOf(i), node = nodeSel(i, sd), last = rows.slice(-10), g = last.reduce((s, a) => s + a.ok, 0), t = last.reduce((s, a) => s + a.n, 0), bests = rows.map(a => a.best).filter(v => v != null), mine = rows.filter(a => (a.side || 'Both') === sd && (!node || a.node === node)).slice(-10), ck = mine.filter(a => a.checks && a.checks.length).pop(), o = O2();
  let h = `<div class="flex2">${SK.map((s, j) => `<button type="button" data-os="pick" data-x="${j}" aria-pressed="${j === i}" class="${j === i ? 'hot2' : ''}">${s.n}</button>`).join('')}</div><div class="flex2"><button type="button" data-os="priority" data-x="${i}">${i === (o.priority || 0) ? '★ Primary focus' : 'Make primary focus'}</button></div>`;
  h += `<div class="grid2x"><div class="box2"><span class="big2">${t ? Math.round(g / t * 100) + '%' : '—'}</span><small>Clean / attempted · ${g} / ${t} · last 10 logs</small></div><div class="box2"><span class="big2">${bests.length ? Math.max(...bests) : '—'}</span><small>Best · ${SK[i].u}</small></div><div class="box2"><span class="big2 pm-mid">${node ? esc(nodeOf(i, node).l) : '—'}</span><small>Current milestone · ${sd}</small></div><div class="box2"><span class="big2">${ck ? ck.checks.filter(x => x === 'yes').length + '/' + ck.checks.length : '—'}</span><small>Technique check · latest</small></div></div>`;
  h += `<small>Milestone group</small><div class="flex2">${PMC.OSK[i].slice(2, 5).map((s, j) => `<button type="button" data-os="step" data-x="${j}" aria-pressed="${groupSaved(i) === j}" class="${groupSaved(i) === j ? 'hot2' : ''}">${s}</button>`).join('')}</div>`;
  h += `<div class="pm-2col"><div>${suggestion(i, sd)}${SK[i].lr ? ['Left', 'Right'].map(s => { const a = rows.filter(x => x.side === s), n = a.reduce((q, x) => q + x.n, 0), c = cur(i, s); return a.length ? `<p>${s} · ${Math.round(a.reduce((q, x) => q + x.ok, 0) / n * 100)}% of ${n}${c ? ' · ' + esc((nodeOf(i, c.node) || {}).l || '') : ''}</p>` : ''; }).join('') : ''}${plateau(i, sd, node)}</div><div>${form(i)}</div></div>`;
  h += V.pmUndoA ? `<p>Batch deleted. ${b('a-undel', 'Undo')}</p>` : '';
  h += `<details><summary>Practice history · ${rows.length}</summary>${rows.slice().reverse().map(x => `<p>${esc(x.d)} · ${esc(x.side)} · ${Number(x.ok)}/${Number(x.n)} · ${x.best == null ? '—' : Number(x.best)} ${SK[i].u}<br>${esc(x.node ? (nodeOf(i, x.node) || {}).l : PMC.OSK[i][2 + (x.step || 0)] + ' (older log, drill not recorded)')}${x.note ? ' · ' + esc(x.note) : ''} ${b('a-del', 'Delete', { id: x.id })}</p>`).join('')}</details>${SAFE}`;
  return h;
}
// the same form inside a matching exercise on Today: one batch, saved once, shown in both places
function todayBox(code, name) {
  const v = PMC.vof(name), i = v && v.skill ? SK.findIndex(s => s.id === v.skill) : -1; if (i < 0) return '';
  const k = 'pm-att-' + code, src = logKey(V.week, PMC.curDk()) + '|' + code, L = (O2().attempts || []).filter(a => a.sourceId === src), open = (V.fold || {})[k];
  return `<details class="pm-det fold" data-fk="${k}" ${open ? 'open' : ''}><summary>Log attempts${L.length ? ` · ${L.reduce((s, a) => s + a.ok, 0)}/${L.reduce((s, a) => s + a.n, 0)}` : ''}</summary><div class="pm-pad">${L.map(a => `<p class="pm-s">${esc(a.side)} · ${a.ok}/${a.n} clean · ${esc((nodeOf(i, a.node) || {}).l || '')} ${b('a-del', 'Delete', { id: a.id })}</p>`).join('')}${open ? form(i, code) : ''}</div></details>`;
}
document.addEventListener('toggle', ev => { const d = ev.target; if (d.dataset && /^pm-att-/.test(d.dataset.fk || '') && d.open && !d.querySelector('.pm-att')) setTimeout(redraw, 0); }, true);
// program level suggestions (two easy sessions) and attempts are shown as one answer
function skGate(k, L, sg) {
  const i = { FL: 2, BT: 1 }[k]; if (!sg) return { sg, note: '' };
  const lv = skLevels(k, null).find(x => x.L === L); if (sg === 'up' && lv && (PMC.blockInfo(clean(lv.name)) || PMC.softBlock(lv.name))) return { sg: null, note: 'Moving up is paused while this area is protected.' };
  if (i == null) return { sg, note: '' };
  const hs = ['Both', 'Left', 'Right'].map(s => hint(i, s)).filter(x => x && x.h !== 'baseline').map(x => x.h);
  if ((sg === 'up' && hs.includes('review-down')) || (sg === 'down' && hs.includes('review-up'))) return { sg: null, note: `Hold this level. Your session ratings say “${sg === 'up' ? 'move up' : 'go back'}”, your logged attempts say “${sg === 'up' ? 'review an easier step' : 'review next step'}”.` };
  return { sg, note: '' };
}

/* ===== 08 ===== */
const flatRates = r => r.length === 3 && Math.max(...r) - Math.min(...r) <= .050000001;
// last three finished training weeks, newest last; deload weeks are skipped and shown as a gap
function weeks3() {
  const p = todayPos(), out = [], gaps = []; let w = p.before ? 0 : p.after ? 12 : p.week - 1;
  while (w >= 1 && out.length < 3) { if (isDeload(w)) { if (out.length) gaps.push(w); } else if (w !== 12) out.unshift({ w, a: iso(dateOf(w, 0)), z: iso(dateOf(w, 6)) }); w--; }
  return { W: out, gaps };
}
const touched = (regs, a) => (C().restrictions || []).some(r => regs.includes(r.region) && (!r.closedAt || day(r.closedAt) >= a));
function flat(i, node, side, assist) {
  const { W, gaps } = weeks3(); if (W.length < 3 || !node) return null;
  if ((parseISO(W[2].z) - parseISO(W[0].a)) / 864e5 > 34 || touched(PMC.SKREG[i], W[0].a) || PMC.regionBlocked(PMC.SKREG[i])) return { sparse: true };
  const c = cur(i, side), since = c && c.node === node ? c.since : 0;
  const R = W.map(x => { const d = dayRows(i, node, side, assist, since, x.a).filter(q => q.d <= x.z), n = d.reduce((s, q) => s + q.n, 0), ok = d.reduce((s, q) => s + q.ok, 0), bs = d.map(q => q.best).filter(v => v != null); return { w: x.w, days: d.length, n, ok, rate: n ? ok / n : 0, best: bs.length ? Math.max(...bs) : null }; });
  if (R.some(r => r.days < 2 || r.n < 10)) return { sparse: true, R };
  const imp = R[0].best == null || R[2].best == null || Math.max(R[1].best || 0, R[2].best) > R[0].best;
  return { R, gaps, flat: flatRates(R.map(r => r.rate)) && !imp, down: R[2].rate < R[0].rate - .05, id: [SK[i].id, node, side, assist, cycN(), W[0].w].join('|') };
}
function plateau(i, side, node) {
  const x = flat(i, node, side, lastAssist(i)), EX = (C().experiments || []).filter(e => e.skillId === SK[i].id && e.side === side);
  let h = ''; const run = EX.find(e => e.status === 'running');
  if (run) { const n = dayRows(i, run.variant, side, run.assist, 0, run.started).filter(d => d.d > run.started).length; h += `<div class="pm-note"><b>Your one thing to review</b><p class="pm-s">${esc(run.cue)}</p>${n >= run.reviewAfter ? `<p class="pm-s">Did this cue help?</p><div class="pm-row">${['Yes', 'Unsure', 'No'].map(a => b('x-end', a, { id: run.windowId, v: a.toLowerCase() })).join('')}</div>` : `<p class="mut pm-s">${n}/${run.reviewAfter} comparable sessions since ${fmD(run.started)}.</p>`}</div>`; return h; }
  const up = hint(i, side); if (!x || !x.flat || (up && up.h === 'review-up') || EX.some(e => e.windowId === x.id)) return '';
  return `<div class="pm-note" id="pm-flat"><b>Possible plateau</b><ul class="pm-list">${x.R.map(r => `<li>Week ${r.w}: ${r.ok}/${r.n} (${Math.round(r.rate * 100)}%) · best ${r.best}</li>`).join('')}</ul>${x.gaps.length ? `<p class="mut pm-s">Week ${x.gaps.join(', ')} was a deload, so it isn’t counted.</p>` : ''}<p class="pm-s">${esc(SK[i].cue)}</p><div class="pm-row">${b('x-start', 'Choose one thing to review', { i, s: side, n: node, id: x.id }, 'btn')}${b('x-dis', 'Dismiss', { i, s: side, n: node, id: x.id }, 'btn ghost')}</div></div>`;
}
const addX = (d, st, cue) => commit(h => { const c = h.C(); c.experiments = (c.experiments || []).concat([{ skillId: SK[+d.i].id, variant: d.n, side: d.s, assist: lastAssist(+d.i), windowId: d.id, cue: cue || '', started: today(), reviewAfter: 2, status: st }]); });
H['x-start'] = (el, d) => { V.pmCue = d; const t = document.getElementById('pm-flat'); if (!t) return; const s = SK[+d.i]; t.insertAdjacentHTML('beforeend', `<div class="pm-item"><b>Pick one cue</b>${checksFor(+d.i, d.n).map(c => `<div class="pm-row">${b('x-cue', esc(c), { v: c })}</div>`).join('')}<label class="pm-f">Or your own<input type="text" id="pm-cue" maxlength="140"></label>${b('x-cue', 'Use my cue', { own: 1 }, 'btn')}<p class="mut pm-s">Work on it in the easier drill of this step, or compare two clips below. No extra sets.</p></div>`); void s; el.disabled = true; };
H['x-cue'] = (el, d) => { const v = d.own ? (document.getElementById('pm-cue') || {}).value : d.v; if (!v || !v.trim()) return toast('Write a cue first'); if (addX(V.pmCue, 'running', v.trim().slice(0, 140))) redraw(); };
H['x-dis'] = (el, d) => { if (addX(d, 'dismissed')) redraw(); };
H['x-end'] = (el, d) => { if (commit(h => { const e = h.C().experiments.find(x => x.windowId === d.id && x.status === 'running'); if (!e) return false; e.status = 'done'; e.helped = d.v; })) { toast('Saved'); redraw(); } };
// strength: same exercise, same load, best reps unchanged over three weeks with two exposures each
function liftFlat() {
  const { W, gaps } = weeks3(); if (W.length < 3) return [];
  const ev = events().filter(x => x.type === 'exercise' && x.v && x.v.kind === 'work' && x.d && !x.deload && !x.test && !x.restricted), out = [];
  const m = {}; ev.forEach(x => x.setList.forEach(s => { if (s.kg == null || s.reps == null) return; const k = x.name + '|' + s.kg; (m[k] = m[k] || []).push({ d: x.d, reps: s.reps, ef: s.effort, et: s.effortType }); }));
  Object.entries(m).forEach(([k, L]) => { const R = W.map(w => { const q = L.filter(s => s.d >= w.a && s.d <= w.z); const mx = q.length ? Math.max(...q.map(s => s.reps)) : null, top = q.filter(s => s.reps === mx && s.ef != null); return { w: w.w, days: new Set(q.map(s => s.d)).size, best: mx, ef: top.length ? (top[0].et === 'rir' ? Math.max(...top.map(s => s.ef)) : -Math.min(...top.map(s => s.ef))) : null }; });
    if (R.some(r => r.days < 2) || R.some(r => r.best !== R[0].best)) return; const [n, kg] = k.split('|'), v = PMC.vof(n); if (touched(v.regions, W[0].a)) return;
    const unk = R.some(r => r.ef == null); if (!unk && R[2].ef > R[0].ef) return; out.push({ n, kg, reps: R[0].best, unk, gaps }); });
  return out;
}
Object.assign(PMC, { nodes, nodeOf, checksFor, dayRows, stepHint, hint, hintTxt, form, skillCard, todayBox, skGate, flatRates, flat, weeks3, liftFlat, lastAssist, sideOf, nodeSel, UI, ASSIST, cl });
})();
