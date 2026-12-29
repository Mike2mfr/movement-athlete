/* Calf block: standing raises on Tuesday and Saturday, deeper bent-knee raises on Thursday, a short stretch, monthly measurements.
   It starts on a date, so sessions before it never change, and it can be switched off. */
(() => {
const { commit, b, card, fmD, today, redraw, H, worked, events, num } = PMC;
const FROM = '2027-01-04', DAYS = { D2: 'CF1', D4: 'F2', D6: 'CF2' };
const STAND = 'Standing calf raise (straight knee)', SINGLE = 'Single-leg standing calf raise on a step', STRETCH = 'Calf stretch: heel off a step', HOLD = 'Calf hold at the top: 60-45-30-15 ladder', ACH = 'Calf and Achilles hold: 3 s on, 3 s off', HANG = 'Two-arm hang: 60-45-30-15 ladder', BENT = /^Single-leg bent-knee calf raise/;
const cfg = () => Object.assign({ off: false, from: FROM }, S.profile.calf || {});
const isRow = n => n === STAND || n === SINGLE || n === ACH || BENT.test(n);
const TOP = { [STAND]: 12, [SINGLE]: 20, [ACH]: 4 };
// earlier calf weeks: this cycle by date, older cycles by what was logged. Test weeks don't count, so the build-up is two real weeks.
function weeksBefore(week, from) {
  let n = 0; for (let w = 1; w < week; w++) if (w !== 12 && iso(dateOf(w, 0)) >= from) n++;
  const old = new Set(), now = cycN();
  Object.entries(S.logs || {}).forEach(([k, lg]) => { const m = k.match(/^(?:c(\d+)-)?w(\d+)-(D[26])$/); if (m && +(m[1] || 1) < now && +m[2] !== 12 && ['CF1', 'CF2'].some(c => worked((lg.entries || {})[c]))) old.add((m[1] || 1) + '-' + m[2]); });
  return n + old.size;
}
function phase(week, from) { return week === 12 ? 'test' : weeksBefore(week, from) < 2 ? 'build' : isDeload(week) ? 'deload' : 'full'; }
const sets = (code, p) => p === 'full' ? { CF1: 4, F2: 3, CF2: 3 }[code] : 2;
const REPS = { CF1: '8–12', F2: '12–15/leg', CF2: '12–20/leg' };
const rxOf = (code, p) => p === 'test' && code !== 'CF2' ? '—' : `${sets(code, p)} sets × ${REPS[code]}`;
const TEMPO = 'Lower for 2–3 s, pause 2 s at the bottom without bouncing, then rise as high as you can and squeeze for 1 s. ';
const LOAD = { build: 'First two weeks: stop with 3 reps left. New calf work makes you very sore. ', deload: 'Deload: stop with 3–4 reps left. ', test: 'Test week: keep it easy. ', full: 'Leave 1–2 reps in every set but the last. ' };
function note(code, p, home) {
  const last = p === 'full' ? 'Last set: when full reps stop, add 5–10 half-reps at the bottom. ' : '';
  if (code === 'CF1') return `Calf machine, or a Smith bar with your toes on a step. Knees straight. ${TEMPO}${LOAD[p]}${last}12 reps on every set: add 2.5–5 kg next time. Rest 90s`;
  if (code === 'F2') return `On a step, knee bent about 30° the whole time (soleus). ${TEMPO}${LOAD[p]}15 reps on every set: add 2.5 kg. Rest 60s`;
  return `One foot on a step, knee straight, one hand on a wall. ${TEMPO}${LOAD[p]}${last}20 reps on every set: hold ${home ? 'a loaded backpack' : 'a dumbbell'}. Rest 60s`;
}
let mute = false;
const ladderRx = x => x === 'test' ? '—' : x === 'deload' ? '2 sets · 30-15s' : '4 sets · 60-45-30-15s';
// Wednesday has no pulling work, so the hang goes last there. Left out of the no-gym version, which has no bar.
function applyHang(sess, week) {
  const c = cfg(); if (!sess || mute || c.hangOff || sess.bw || (TV && week === TV.w && TV.dk === 'D3') || iso(dateOf(week, 2)) < c.from || sess.rows.some(r => r[0] === 'HL')) return sess;
  const p0 = Math.floor((week - 1) / 4) * 4 + 1, rx = [0, 1, 2, 3].map(i => ladderRx(p0 + i === 12 ? 'test' : isDeload(p0 + i) ? 'deload' : 'full'));
  return Object.assign({}, sess, { rows: sess.rows.concat([['HL', HANG, rx, 'Both hands on the bar, shoulders lightly active, no swing. One hold per number. Let go just before your grip gives out. Stop if the inside of the elbow hurts or a shoulder pinches. Rest 60s', 'STR', '']]) });
}
function apply(sess, week, dk) {
  if (dk === 'D3') return applyHang(sess, week);
  const c = cfg(), code = DAYS[dk]; if (!sess || !code || mute || c.off || (TV && week === TV.w && dk === TV.dk)) return sess;
  if (iso(dateOf(week, DAYKEYS.indexOf(dk))) < c.from) return sess;
  if (sess.rows.some(r => r[0] === 'CFS')) return sess;
  const p0 = Math.floor((week - 1) / 4) * 4 + 1, wk = [0, 1, 2, 3].map(i => phase(p0 + i, c.from)), p = wk[(week - 1) % 4], home = !!sess.bw, rx = wk.map(x => rxOf(code, x));
  const st = ['CFS', STRETCH, wk.map(x => x === 'test' && dk !== 'D6' ? '—' : '2 sets × 60s/side'), 'Let one heel hang below the step. First set with the knee straight, second set with the knee bent. A strong stretch, no pain. No time now? Do it in the evening. Rest 15s', 'MOB', ''];
  const hold = ['CFH', HOLD, wk.map(ladderRx), 'Up on the toes of both feet, heels as high as they go, knees straight, fingertips on a wall. One hold per number. Stop the hold when the heels start to drop. Too easy: hold a dumbbell, or do the 30 s and 15 s holds on one leg at a time. Rest 30s', 'STR', ''];
  // tendon work: hard, short, slightly stretched. Two light weeks first, and never on two days in a row.
  const easy = p !== 'full', ach = ['CFA', ACH, wk.map(x => x === 'test' ? '—' : (x === 'full' && dk === 'D2' ? 5 : 3) + ' sets × 4 holds'), `${home ? 'One foot on a step, heavy backpack, one hand on a wall.' : 'Calf machine or Smith bar, toes on a step.'} Knee straight, heels just below the height of your toes. Push hard and hold still for 3 s, relax for 3 s, 4 times. Effort ${easy ? '7' : '9'} out of 10: ${easy ? 'firm, well short of your maximum' : home ? 'use as much load as you can hold still' : 'use a load you can only just hold still, or push against a bar that can’t move'}. Build up over two easier sets first. Stop if the Achilles hurts. Rest 60s`, 'STR', ''];
  const rows = sess.rows.slice(), at = t => rows.findIndex(t);
  if (dk === 'D4') { const i = at(r => r[0] === 'F2' && BENT.test(r[1])); if (i < 0) return sess; rows.splice(i, 1, ['F2', rows[i][1], rx, note('F2', p, home), rows[i][4], rows[i][5]], hold, st); }
  else {
    const row = [code, dk === 'D2' && !home ? STAND : SINGLE, dk === 'D2' && home ? wk.map(x => x === 'test' ? '—' : sets('CF1', x) + ' sets × 12–20/leg') : rx, note(dk === 'D2' && !home ? 'CF1' : 'CF2', p, home), 'STR', ''];
    let i = dk === 'D2' ? at(r => /tibialis/i.test(r[1])) : at(r => r[5] && String(r[5]).startsWith('routine:long')); if (i < 0) i = rows.length;
    // keep paired exercises together: go in front of the whole pair
    const g = (rows[i] || [''])[0].match(/^([A-Z])\d$/); if (g) while (i > 0 && new RegExp('^' + g[1] + '\\d$').test(rows[i - 1][0])) i--;
    rows.splice(i, 0, ach, row, st);
  }
  return Object.assign({}, sess, { rows });
}
// The 2-hour cap plans the original session exactly as before; calf work goes on top. Over the cap, only the stretch turns optional.
function fit(fn, week, dk, lg, z) {
  let r; mute = true; PMC.tick++; try { r = fn(week, dk, lg, z); } finally { mute = false; PMC.tick++; }
  const s = sessionOf(week, dk), back = new Set((lg && lg.shortAdd) || []);
  if (dk === 'D3') { if (r.on && !back.has('HL') && s && s.rows.some(x => x[0] === 'HL')) r.skip.add('HL'); return r; } if (!s || !s.rows.some(x => x[0] === 'CFS')) return r;
  if (r.on) { ['CFS', 'CFH', 'CFA'].forEach(c => { if (!back.has(c)) r.skip.add(c); }); if (dk !== 'D4') r.trim.add(DAYS[dk]); return r; }
  if (dk === 'D4') { r.skip.delete('F2'); r.trim.delete('F2'); }
  if (!isDeload(week) && !back.has('CFS') && estSessionMin(week, dk, r) > FIT_MIN) { r.skip.add('CFS'); r.fit = true; }
  return r;
}
// what to load today, from the sets logged last time
function tip(code, name, w, dk) {
  if (!(code === 'CFA' || Object.values(DAYS).includes(code)) || !isRow(name) || cfg().off) return '';
  const k = logKey(w, dk), d = iso(dateOf(w, DAYKEYS.indexOf(dk))); if (d < cfg().from) return '';
  const x = events().filter(q => q.type === 'exercise' && q.name === name && q.k !== k && q.d && q.d <= d && q.setList.some(s => s.reps != null)).pop(); if (!x) return '';
  const L = x.setList.filter(s => s.reps != null), top = TOP[name] || 15, kg = L.map(s => s.kg).filter(v => v != null), up = L.length >= 2 && L.every(s => s.reps >= top) && !x.pain;
  return `<p class="pm-s"><b>Last time (${fmD(x.d)}):</b> ${kg.length ? Math.max(...kg) + ' kg × ' : ''}${L.map(s => s.reps).join(', ')}.${up ? ` You reached ${top} on every set: <b>add ${name === STAND ? '2.5–5' : '2.5'} kg.</b>` : ''}</p>`;
}
// one timer per step of the ladder
const LAD = { [HOLD]: 30, [HANG]: 60 }, sh = n => esc(n.split(':')[0]);
const timers = (name, rx) => { const L = PMC.ladder(rx), r = LAD[name]; return L && r ? `<div class="tm-row">${L.map(s => `<button class="chip tm" data-act="timer" data-s="${s}" data-l="${sh(name)}" data-k="work">⏱ ${fmtT(s)}</button>`).join('')}<button class="chip tm rest" data-act="timer" data-s="${r}" data-l="${sh(name)}" data-k="rest">Rest ${fmtT(r)}</button></div>` : ''; };
const wm = (q, sd) => { const L = PMC.ladder(q.rx); return L && LAD[q.name] && sd < L.length ? `<div class="tm-row" style="justify-content:center"><button class="chip tm" data-act="timer" data-s="${L[sd]}" data-l="${sh(q.name)}" data-k="work">⏱ Hold ${sd + 1}: ${fmtT(L[sd])}</button></div>` : ''; };
/* ---- monthly measurements: ordinary benchmarks, so they get the same history and charts ---- */
const M = [['calfL', 'Calf, left', 'cm', 20, 70], ['calfR', 'Calf, right', 'cm', 20, 70], ['ktwL', 'Knee past toes, left', 'cm', 0, 30], ['ktwR', 'Knee past toes, right', 'cm', 0, 30], ['slcrL', 'Single-leg raises, left', 'reps', 0, 200], ['slcrR', 'Single-leg raises, right', 'reps', 0, 200]];
const ents = k => (S.metrics.entries || []).filter(e => e.k === k).sort((x, y) => x.d < y.d ? -1 : x.d > y.d ? 1 : (x.t || 0) - (y.t || 0));
const lastD = () => ents('calfL').concat(ents('calfR')).map(e => e.d).sort().pop() || null;
const due = () => { const l = lastD(); return !l || PMC.shift(l, 28) <= today(); };
function form() {
  return `<p class="mut pm-s"><b>Calf:</b> tape around the widest point, standing, before training. <b>Knee past toes:</b> foot flat, touch a wall with the knee, heel down, measure from toes to wall. <b>Raises:</b> full height on a step, knee straight, body weight, stop when the height drops.</p>
  <div class="pm-3" style="grid-template-columns:1fr 1fr">${M.map(([k, n, u]) => { const l = ents(k).pop(), off = /^slcr/.test(k) && PMC.blockInfo(SINGLE); return `<label class="pm-f">${n} (${u})<input type="text" inputmode="decimal" id="cf-${k}" placeholder="${l ? 'last ' + l.v : ''}" ${off ? 'disabled' : ''}></label>`; }).join('')}</div>
  <p class="mut pm-s">Leave blank what you don’t measure.</p><div class="pm-row">${b('cf-save', 'Save measurements', null, 'btn')}${b('cf-x', 'Cancel', null, 'btn ghost')}</div>`;
}
function change(k) { const L = ents(k); if (!L.length) return '—'; const a = L[0], z = L[L.length - 1], d = Math.round((z.v - a.v) * 10) / 10; return `${z.v}${L.length > 1 ? ` <span class="mut pm-s">(${d > 0 ? '+' : ''}${d} since ${fmD(a.d)})</span>` : ''}`; }
function progress() {
  const c = cfg(), l = lastD();
  let h = c.off ? '<p class="mut pm-s">The calf exercises are off. Your logs and measurements are kept.</p>' : `<p class="mut pm-s">${today() < c.from ? 'Starts ' + fmD(c.from) + '. ' : ''}Tuesday, Thursday and Saturday. Two light weeks, then the full sets.</p>`;
  if (!c.off) h += '<p class="mut pm-s"><b>Achilles check, the morning after:</b> if it is sore or stiffer than usual, leave out the holds, the deep stretch and the jumps next time. If that lasts more than a few days, use “Protect an area” → Ankles and get it looked at. Pain low on the heel bone: don’t let the heel drop below the step.</p>';
  if (V.pmCalf) h += form();
  else { h += `<dl class="pm-dl">${M.map(([k, n, u]) => `<dt>${n} (${u})</dt><dd>${change(k)}</dd>`).join('')}</dl><div class="pm-row">${b('cf-new', l ? 'Measure again' : 'Add first measurements', null, 'btn' + (due() ? '' : ' ghost'))}</div><p class="mut pm-s">${l ? 'Next: ' + fmD(PMC.shift(l, 28)) + '. ' : 'Measure once before you start, then every 4 weeks. '}Charts are under Benchmarks.</p>`; }
  h += `<div class="set-row"><span><b>Calf exercises in my program</b></span><div class="pm-row">${b('cf-on', 'On', { v: 1 }, 'chip ' + (c.off ? '' : 'on'))}${b('cf-on', 'Off', { v: 0 }, 'chip ' + (c.off ? 'on' : ''))}</div></div>`;
  h += `<div class="set-row"><span><b>Hanging ladder on Wednesday</b></span><div class="pm-row">${b('cf-hg', 'On', { v: 1 }, 'chip ' + (c.hangOff ? '' : 'on'))}${b('cf-hg', 'Off', { v: 0 }, 'chip ' + (c.hangOff ? 'on' : ''))}</div></div>`;
  return card('Calves and holds', h, ['KI', 'KA', 'LA', 'TS', 'RA'], 'id="pm-calf"');
}
function remind() {
  const c = cfg(); if (V.pmCalf) return card('Calf measurements', form(), null, 'id="pm-calf"');
  if (c.off || today() < c.from || !due() || (c.later && c.later > today())) return '';
  const p = todayPos(); if (p.tv || p.rest || p.week !== V.week || p.dayIdx !== V.dayIdx) return '';
  return card('Monthly calf check', `<p class="pm-s">Three quick measurements, about 5 minutes. Take the tape measure before you train.</p><div class="pm-row">${b('cf-new', 'Measure now', null, 'btn')}${b('cf-later', 'Remind me in a week', null, 'btn ghost')}</div>`);
}
const save = f => commit(h => { const c = h.S.profile.calf = Object.assign({}, h.S.profile.calf || {}); f(c); }, ['profile']);
H['cf-new'] = () => { V.pmCalf = true; PMC.backGuard(); redraw(); const e = document.getElementById('pm-calf'); if (e) e.scrollIntoView({ block: 'start' }); };
H['cf-x'] = () => { V.pmCalf = false; redraw(); };
H['cf-on'] = (el, d) => { if (save(c => { c.off = d.v === '0'; })) redraw(); };
H['cf-hg'] = (el, d) => { if (save(c => { c.hangOff = d.v === '0'; })) redraw(); };
H['cf-later'] = () => { if (save(c => { c.later = PMC.shift(today(), 7); })) redraw(); };
H['cf-save'] = () => {
  const out = []; for (const [k, n, u, lo, hi] of M) { const v = num((document.getElementById('cf-' + k) || {}).value); if (v == null) continue; if (Number.isNaN(v) || v < lo || v > hi || (u === 'reps' && v % 1)) return toast('Check: ' + n); out.push([k, v]); }
  if (!out.length) return toast('Enter at least one measurement');
  const t = Date.now(); if (!commit(h => { h.S.metrics.entries = (h.S.metrics.entries || []).concat(out.map(([k, v], i) => ({ id: 'm' + t.toString(36) + i + Math.random().toString(36).slice(2, 5), k, v, d: today(), t }))); }, ['metrics'])) return;
  V.pmCalf = false; toast('Measurements saved'); redraw();
};
const close = () => { if (V.pmCalf) { V.pmCalf = false; redraw(); } };
window.addEventListener('popstate', close); document.addEventListener('keydown', ev => { if (ev.key === 'Escape') close(); });
Object.assign(PMC, { calf: { apply, fit, tip, timers, wm, progress, remind, isRow, cfg, phase, due, own: n => !cfg().off && isRow(n), METRICS: M.map(([k, n, u]) => ({ k, n, u })) } });
})();
