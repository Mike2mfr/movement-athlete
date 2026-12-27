/* My workouts: self-made sessions written as notes, saved by date and counted in the program */
(() => {
const { C, commit, setting, b, card, fmD, today, redraw, H, HC, D } = PMC;
const KEY = d => 'my-' + d;
const on = d => ((S.logs[KEY(d)] || {}).mine || []);
const all = () => Object.keys(S.logs || {}).filter(k => k.startsWith('my-')).sort().flatMap(k => (S.logs[k].mine || []).map(w => Object.assign({ d: k.slice(3) }, w)));
// names people write → the exercise the app already knows. Shown in the preview, so nothing is counted silently.
const AL = {};
Object.entries({ 'Pull-up (bodyweight)': 'pull up,pull ups,pullup,pullups,strict pull ups,traction,tractions', 'Chin-up (bodyweight)': 'chin up,chin ups,chinups', 'Weighted pull-up wave': 'weighted pull up,weighted pull ups', 'Push-up': 'push up,push ups,pushup,pushups,pompe,pompes', 'Flat bench press': 'bench,bench press,barbell bench press', 'Flat dumbbell press': 'dumbbell press,dumbbell bench press', 'Seated cable row': 'cable row,cable rows', 'Chest-supported dumbbell row': 'dumbbell row,dumbbell rows', 'Lat pulldown (cable)': 'lat pulldown,lat pulldowns,pulldown', 'Archer table row': 'table row,table rows,inverted row,inverted rows', 'Back squat': 'squat,squats,back squats,barbell squat', 'Goblet squat': 'goblet squats', 'Leg press': 'leg press', 'Dumbbell split squat': 'split squat,split squats,bulgarian split squat,bulgarian split squats,slow split squats,lunges,lunge', 'Pistol squat (tempo 3011)': 'pistol,pistols,pistol squat,pistol squats', 'Deep-range RDL': 'rdl,romanian deadlift,romanian deadlifts', 'Nordic curl': 'nordic,nordics,nordic curls', 'Lying leg curl': 'leg curl,leg curls', 'Single-leg bent-knee calf raise': 'calf raise,calf raises', 'Tibialis raise': 'tibialis raises', 'Wall HSPU': 'hspu,handstand push up,handstand push ups,wall handstand push ups', 'Front lever holds': 'front lever,front lever hold', 'Tuck planche pyramid': 'planche,tuck planche', 'Planche lean': 'planche leans', 'Floor L-sit': 'l sit,l sits,l sit hold', 'Hollow body hold to failure': 'hollow body,hollow body hold,hollow hold', 'Toes-to-bar': 'toes to bar', 'Dead hang, near max': 'dead hang,hang', 'One-arm hang': 'one arm hang', 'Free handstand: accumulation': 'handstand,handstands,free handstand,freestanding handstand,atr', 'One-arm holds: leg shapes': 'one arm handstand,oahs', 'One-arm assisted hold': 'assisted one arm handstand,fingertip one arm handstand', 'OAP singles, strict': 'one arm pull up,one arm pull ups,oap', 'Bridge hold': 'bridge,bridges', 'Macaco: two hands': 'macaco,macacos', 'Aú de frente: linked': 'au de frente', 'Juggling: 5-ball flash session': 'juggling,5 ball juggling', 'Jefferson curl': 'jefferson curls', 'Locomotion circuit': 'locomotion' })
  .forEach(([n, l]) => l.split(',').forEach(k => { if (PMC.vof(n)) AL[k] = n; }));
const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
let EX = null;
const known = s => { if (!EX) { EX = {}; Object.keys(PMC.X).forEach(n => EX[norm(n)] = n); } const k = norm(s.replace(/\([^)]*\)/g, '')), h = norm(s.split(/[,;(]/)[0]); return EX[norm(s)] || AL[k] || EX[k] || AL[h] || EX[h] || null; };
// one line = one exercise when it has sets, reps, seconds or minutes. Anything else stays a note.
function parse(text) {
  return String(text || '').split(/\n/).map(l => l.replace(/^\s*(?:[-•*–]|\d+[.)])\s+/, '').trim()).filter(Boolean).slice(0, 60).map(t => {
    let m = t.match(/(\d{1,2})\s*(?:sets?|séries|series)?\s*(?:x|×|\*|\bof\b|\bde\b)\s*(\d{1,4})(?:\s*[-–]\s*(\d{1,4}))?\s*(seconds?|secs?|s|minutes?|mins?|min|m(?!\w))?(?![\w])/i);
    const kgm = t.match(/([-–]\s*)?(\d{1,3}(?:[.,]\d{1,2})?)\s*kg\b/i), kg = kgm && !kgm[1] ? +kgm[2].replace(',', '.') : null;
    const cut = (i, n) => { const a = t.slice(0, i).replace(/[\s:,;.@·–-]+$/, '').trim(); return a || t.slice(i + n).replace(/^[\s:,;.·–-]+/, '').replace(/(?:@|at|à|with)?\s*\d+(?:[.,]\d+)?\s*kg.*$/i, '').replace(/^(?:reps?|per side|each)\b[\s:,]*/i, '').trim(); };
    if (m && +m[1] && +m[2]) { const u = (m[4] || '').toLowerCase(), v = m[3] ? +m[3] : +m[2], name = cut(m.index, m[0].length) || t; const x = known(name); return { t, n: name.slice(0, 80), x, sets: +m[1], reps: u ? null : v, sec: /^s/.test(u) ? v : /^m(in|$)/.test(u) ? v * 60 : null, kg }; }
    m = t.match(/(\d{1,3})(?:\s*[-–]\s*(\d{1,3}))?\s*(minutes?|mins?|min|seconds?|secs?|s)(?![\w])/i);
    if (m) { const v = +(m[2] || m[1]), name = cut(m.index, m[0].length) || t; return { t, n: name.slice(0, 80), x: known(name), sets: null, reps: null, sec: /^m/i.test(m[3]) ? v * 60 : v, kg }; }
    return { t, note: true };
  });
}
const dose = i => [i.sets ? i.sets + ' × ' + (i.reps != null ? i.reps : fmtT(i.sec || 0)) : i.sec ? fmtT(i.sec) : '', i.kg != null ? i.kg + ' kg' : ''].filter(Boolean).join(' · ');
const AZ = { push: 'push', pull: 'pull', wrist: 'wrist', legs: 'legs', core: 'core' };
const areasOf = items => { const A = new Set(); items.forEach(i => { if (!i.x) return; const v = PMC.vof(i.x); if (v.kind === 'mob' || v.kind === 'prep') { A.add('hips'); return; } rowAreas(['', i.x, [], '', v.kind === 'skill' && v.regions.includes('wrist') ? 'HS' : '']).forEach(a => A.add(a)); }); return [...A]; };
// the rest of the app reads self-made work through these two
function events() {
  return all().flatMap(w => {
    const items = w.items.filter(i => !i.note), base = { type: 'exercise', own: w.id, k: KEY(w.d), code: 'MY', d: w.d <= today() ? w.d : null, week: null, cycle: null, day: null, rx: '', planned: null, r: null, origin: null, pain: false, partial: false, deload: false, test: false, restricted: false, dur: null, t: w.at || 0 };
    if (!items.length) return [Object.assign({}, base, { id: 'my|' + w.id, name: w.n, v: null, sets: null, setList: [], hold: null, res: w.min ? w.min + ' min' : '', whole: true })];
    return items.map((i, j) => { const v = i.x ? PMC.vof(i.x) : null; return Object.assign({}, base, { id: 'my|' + w.id + '|' + j, name: i.x || i.n, v, sets: i.sets, setList: i.sets && i.reps != null ? Array.from({ length: i.sets }, (_, q) => ({ i: q + 1, done: true, kind: 'work', kg: i.kg, reps: i.reps })) : [], hold: v && v.kind === 'iso' && i.sec ? i.sec * (i.sets || 1) : null, res: dose(i) }); });
  });
}
const rows = () => all().flatMap(w => { const it = w.items.filter(i => !i.note), z = (w.a || []).map(a => AZ[a]).filter(Boolean), t = parseISO(w.d).getTime() + 432e5; return (it.length ? it : [{ n: w.n, x: null }]).map(i => ({ date: w.d, k: KEY(w.d), l: S.logs[KEY(w.d)], code: 'MY', r: null, t, e: { r: null, res: it.length ? dose(i) : w.min ? w.min + ' min' : 'done', pain: false, t, osName: i.x || i.n, osZones: i.x ? [...rowAreas(['', i.x, [], '', (PMC.vof(i.x) || {}).kind === 'skill' ? 'HS' : ''])] : z } })); });
// extra load for the same-area check, by calendar day, so paused and travel days count too
function load(w, di, F, why) {
  const d0 = iso(dateOf(w, di));
  [[0, 1, 'today'], [1, 1, 'yesterday'], [2, .5, '2 days ago']].forEach(([back, k, l]) => on(PMC.shift(d0, -back)).forEach(o => { if (back === 0 && o.prog) return; const p = (o.e === 'hard' ? 2 : o.e === 'mod' ? 1 : 0) * k * ((+o.min || 0) >= 75 ? 1.5 : 1); if (p) (o.a || []).forEach(a => { F[a] = (F[a] || 0) + p; (why[a] = why[a] || []).push(`${o.n} (${l})`); }); }));
}
/* ---- screen ---- */
const viewDate = () => { const d = V.tab !== 'today' ? today() : V.tv && TV ? TV.ds : V.rest || iso(dateOf(V.week, V.dayIdx)); return d > today() ? today() : d; };
const progDay = d => { const p = posOfDate(parseISO(d)); return p && p.week && p.dayIdx < 6 ? p : null; };
const logged = d => { const p = progDay(d), lg = p && getLog(p.week, DAYKEYS[p.dayIdx]); return !!lg && Object.keys(lg.entries || {}).some(k => !RECAP_SKIP.test(k)); };
const EMPTY = d => ({ id: null, d, n: '', min: '', e: 'mod', a: null, text: '', prog: null });
const save0 = () => { if (V.pmMy && !V.pmMy.id) commit(h => { h.C().myDraft = V.pmMy && (V.pmMy.text || V.pmMy.n) ? V.pmMy : null; }); };
const pull = () => { const F = V.pmMy; if (!F || !document.getElementById('pmy-t')) return F; const g = i => document.getElementById(i).value; F.n = g('pmy-n'); F.text = g('pmy-t'); F.min = g('pmy-min'); F.d = g('pmy-d') || F.d; return F; };
function preview(F) {
  const L = parse(F.text), ex = L.filter(i => !i.note), notes = L.length - ex.length; if (!L.length) return '<p class="mut pm-s">Your exercises show here as you write.</p>';
  return `<p class="pm-s"><b>${ex.length} exercise${ex.length === 1 ? '' : 's'} found</b>${notes ? ` · ${notes} line${notes === 1 ? '' : 's'} kept as a note` : ''}</p>${ex.length ? `<ul class="pm-list">${ex.map(i => { const bl = PMC.blockInfo(i.x || i.n); return `<li>${esc(i.n)} · <span class="num">${esc(dose(i))}</span>${i.x && norm(i.x) !== norm(i.n) ? `<br><span class="mut pm-s">Counts as ${esc(i.x)}</span>` : ''}${bl ? `<br><span class="pm-why" style="display:inline">Uses your protected ${esc(PMC.REG[bl.region].toLowerCase())}</span>` : ''}</li>`; }).join('')}</ul>` : ''}`;
}
const areaNow = F => F.a || areasOf(parse(F.text)), progNow = F => { const p = progDay(F.d); return !!p && (F.prog == null ? !logged(F.d) : F.prog); };
function live(F) {
  const p = progDay(F.d), A = new Set(areaNow(F));
  return `${preview(F)}<div class="pm-s"><b>Areas worked</b></div><div class="pm-row">${OT_AREAS.map(([k, l]) => `<button type="button" class="chip ${A.has(k) ? 'on' : ''}" data-pmc="my-a" data-v="${k}" aria-pressed="${A.has(k)}">${l}</button>`).join('')}</div>${p ? `<label class="pm-c"><input type="checkbox" data-pmc="my-p" ${progNow(F) ? 'checked' : ''}> Count as my program session for ${DAYSHORT[p.dayIdx]}, week ${p.week}</label>` : '<p class="mut pm-s">No program session on this date. It still counts in your training days, streak and history.</p>'}`;
}
function form() {
  const F = V.pmMy;
  return card(F.id ? 'Edit my workout' : 'My own workout', `<label class="pm-f">Name<input type="text" id="pmy-n" maxlength="80" list="pmy-l" placeholder="e.g. Easy handstand + pull day" value="${esc(F.n)}"></label><datalist id="pmy-l">${Object.keys(OT_PRESETS).map(k => `<option value="${esc(k)}">`).join('')}</datalist>
  <div class="pm-3" style="grid-template-columns:1fr 1fr"><label class="pm-f">Date<input type="date" id="pmy-d" data-pmc="my-d" max="${today()}" value="${F.d}"></label><label class="pm-f">Minutes<input type="text" inputmode="numeric" id="pmy-min" data-pmc="my-s" value="${esc(F.min)}"></label></div>
  <label class="pm-f">What did you do? One exercise per line<textarea id="pmy-t" data-pmc="my-s" rows="7" maxlength="6000" placeholder="Handstand 5 x 30s&#10;Pull-ups 4 x 5 @ 10kg&#10;Squat 3 x 5 @ 60kg&#10;Stretching 10 min&#10;Felt good, nose still a bit blocked">${esc(F.text)}</textarea></label>
  <div class="pm-s"><b>Effort</b></div><div class="pm-row">${OT_EFF.map(([k, l]) => b('my-e', l, { v: k }, 'chip ' + (F.e === k ? 'on' : ''))).join('')}</div><div id="pmy-live" aria-live="polite">${live(F)}</div>
  <div class="pm-row">${b('my-save', F.id ? 'Save changes' : 'Save workout', null, 'btn')}${b('my-x', 'Cancel', null, 'btn ghost')}</div>`, null, 'id="pm-my"');
}
const item = (w, long) => `<div class="pm-item"><b>${esc(w.n)}</b> <span class="mut pm-s">${long ? fmD(w.d) + ' · ' : ''}${esc((OT_EFF.find(e => e[0] === w.e) || ['', ''])[1])}${w.min ? ' · ' + w.min + ' min' : ''}${w.prog && progDay(w.d) ? ' · program session' : ''}</span><details><summary>${w.items.filter(i => !i.note).length} exercises</summary><ul class="pm-list">${w.items.map(i => `<li>${esc(i.t)}</li>`).join('')}</ul><div class="pm-row">${b('my-ed', 'Edit', { d: w.d, id: w.id })}${b('my-re', 'Do it again', { d: w.d, id: w.id })}${b('my-del', 'Delete', { d: w.d, id: w.id })}</div></details></div>`;
const undo = () => V.pmMyU ? `<p class="pm-s">Workout deleted. ${b('my-un', 'Undo')}</p>` : '';
function section(where) {
  if (V.pmMy) return form();
  const d = viewDate(), L = where === 'all' ? all().reverse() : on(d).map(w => Object.assign({ d }, w)), dr = C().myDraft;
  if (where !== 'all' && !L.length) return `<div class="pm-row" style="margin:4px 0 12px">${b('my-new', dr ? 'Continue my workout note' : '+ Add my own workout', null, 'btn ghost')}</div>${undo()}`;
  const N = V.pmMyAll ? L : L.slice(0, 5);
  return card('My workouts', `${where === 'all' && !L.length ? '<p class="mut pm-s">Write any workout you did yourself. It counts in your training days, streak, weekly recap and history.</p>' : N.map(w => item(w, where === 'all')).join('')}${where === 'all' && L.length > 5 ? b('my-all', V.pmMyAll ? 'Show fewer' : `Show all ${L.length}`) : ''}${undo()}<div class="pm-row">${b('my-new', dr ? 'Continue my workout note' : '+ Add my own workout', null, 'btn')}</div>`);
}
const show = () => { redraw(); const e = document.getElementById('pm-my'); if (e) e.scrollIntoView({ block: 'start' }); };
H['my-new'] = () => { const dr = C().myDraft; V.pmMy = dr ? Object.assign(EMPTY(viewDate()), dr, dr.d > today() ? { d: today() } : {}) : EMPTY(viewDate()); PMC.backGuard(); show(); };
H['my-x'] = () => { const F = V.pmMy; V.pmMy = null; if (F && !F.id && C().myDraft) commit(h => { h.C().myDraft = null; }); redraw(); };
const paint = () => { const e = document.getElementById('pmy-live'); if (e && V.pmMy) e.innerHTML = live(V.pmMy); };
document.addEventListener('input', ev => { if (ev.target.id === 'pmy-t') { pull(); paint(); } });
HC['my-s'] = () => { pull(); save0(); };
HC['my-d'] = () => { const F = pull(); if (F.d > today()) F.d = today(); F.prog = null; paint(); save0(); };
HC['my-p'] = el => { pull().prog = el.checked; };
H['my-a'] = (el, d) => { const F = pull(), s = new Set(areaNow(F)); s.has(d.v) ? s.delete(d.v) : s.add(d.v); F.a = [...s]; paint(); };
H['my-e'] = (el, d) => { pull().e = d.v; el.parentNode.querySelectorAll('[data-pmc="my-e"]').forEach(x => x.classList.toggle('on', x === el)); };
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && V.pmMy && document.getElementById('pmy-t')) { pull(); save0(); } });
const put = (h, d, w) => { const k = KEY(d), lg = h.S.logs[k] || (h.S.logs[k] = { v: 5, my: true, entries: {}, mine: [] }); lg.mine = lg.mine.filter(x => x.id !== w.id).concat([w]).sort((a, z) => a.at - z.at); };
const cutW = (h, d, id) => { const k = KEY(d), lg = h.S.logs[k]; if (!lg) return; lg.mine = lg.mine.filter(x => x.id !== id); if (!lg.mine.length) delete h.S.logs[k]; };
H['my-save'] = () => {
  const F = pull(), items = parse(F.text), min = PMC.num(F.min); if (!F.n.trim() && !items.length) return toast('Write a name or at least one exercise');
  if (F.min && (!Number.isFinite(min) || min < 1 || min > 600)) return toast('Check the minutes'); if (F.d > today()) return toast('Choose today or an earlier day');
  const old = F.id && F.d0, w = { id: F.id || 'm' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), n: F.n.trim() || 'My workout', min: min ? Math.round(min) : null, e: F.e, a: areaNow(F), items, prog: progNow(F), at: F.at || Date.now() };
  if (commit(h => { if (old && old !== F.d) cutW(h, old, w.id); put(h, F.d, w); if (!F.id) h.C().myDraft = null; }, ['log-' + KEY(F.d)].concat(old && old !== F.d ? ['log-' + KEY(old)] : []))) { V.pmMy = null; V.pmMyU = null; toast('Workout saved'); redraw(); const c = document.querySelector('.pm-item'); if (c) c.closest('section').scrollIntoView({ block: 'center' }); }
};
const get = d => on(d.d).find(x => x.id === d.id), toForm = (w, x) => Object.assign(EMPTY(x.d), { n: w.n, min: w.min || '', e: w.e, a: w.a, text: w.items.map(i => i.t).join('\n') }, x);
H['my-ed'] = (el, d) => { const w = get(d); if (w) { V.pmMy = toForm(w, { id: w.id, d: d.d, d0: d.d, prog: w.prog, at: w.at }); PMC.backGuard(); show(); } };
H['my-re'] = (el, d) => { const w = get(d); if (w) { V.pmMy = toForm(w, { d: today() }); PMC.backGuard(); show(); } };
H['my-del'] = (el, d) => { const w = get(d); if (w && commit(h => cutW(h, d.d, d.id), ['log-' + KEY(d.d)])) { V.pmMyU = { d: d.d, w }; redraw(); } };
H['my-un'] = () => { const u = V.pmMyU; if (u && commit(h => put(h, u.d, u.w), ['log-' + KEY(u.d)])) { V.pmMyU = null; redraw(); } };
H['my-all'] = () => { V.pmMyAll = !V.pmMyAll; redraw(); };
H['my-go'] = (el, d) => { const w = all().find(x => x.id === d.id); if (!w) return; V.pmSee = null; PMC.sheet(); V.tab = 'progress'; V.pmMy = toForm(w, { id: w.id, d: w.d, d0: w.d, prog: w.prog, at: w.at }); show(); };
const close = () => { if (V.pmMy) { pull(); save0(); V.pmMy = null; redraw(); } };   // Back or Escape keeps a new note as a draft
window.addEventListener('popstate', close); document.addEventListener('keydown', ev => { if (ev.key === 'Escape') close(); });
Object.assign(PMC, { my: { on, all, parse, known, events, rows, load, section, progDay, KEY } });
})();
