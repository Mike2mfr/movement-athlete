/* A · shared storage, event identity, one reader for completed work */
(() => {
const VER = 1, cl = x => JSON.parse(JSON.stringify(x));
const C = () => (S.profile && S.profile.pmCoach) || {}, D = lg => (lg && lg.pmCoach) || {}, E = e => (e && e.pmCoach) || {};
const future = () => (C().v || 0) > VER;
const today = () => iso(new Date());
const day = t => iso(new Date(+t));
const FAIL = 'Couldn’t save. Your previous log is intact. Export a backup and free some space.';
const num = v => { const s = String(v == null ? '' : v).trim().replace(',', '.'); if (!s) return null; const n = Number(s); return Number.isFinite(n) ? n : NaN; };
const setting = (k, d) => { const s = C().set || {}; return s[k] == null ? d : s[k]; };

// Checked write: build the new state, make sure it is stored, only then publish it. Nothing is evicted or dropped on failure.
function commit(fn, docs) {
  if (future()) { toast('This coaching data was made by a newer version. Update the app first.'); return false; }
  const c = cl(S); c.profile = c.profile || {};
  const h = {
    S: c,
    C: () => { const o = c.profile.pmCoach || (c.profile.pmCoach = {}); o.v = VER; return o; },
    log: (w, dk) => { const k = logKey(w, dk); return c.logs[k] || (c.logs[k] = { week: w, day: dk, readiness: null, entries: {}, v: 5, sk: skSnap() }); },
    D: lg => { const o = lg.pmCoach || (lg.pmCoach = {}); o.v = VER; return o; },
    E: e => { const o = e.pmCoach || (e.pmCoach = {}); o.v = VER; return o; },
    entry: (lg, code) => lg.entries[code] || (lg.entries[code] = { r: null, res: '', pain: false })
  };
  if (fn(h) === false) return false;
  let txt; try { txt = JSON.stringify(c); } catch (e) { return false; }
  try { PMX.snapshot(); localStorage.setItem(LS_KEY, txt); } catch (e) { PMC.failed = Date.now(); const t = $('#toast'); toast(FAIL); if (t) { clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 6000); } return false; }
  S = c; PMC.failed = 0; PMC.temp = [];
  (docs || []).forEach(d => docTouch(d));   // only documents whose older, already-synced fields changed
  try { pmWgSoon(); } catch (e) {}
  return true;
}
// Nothing written by this layer leaves the device through sync: strip on the way out, keep the local copy on the way in.
const ATT_NEW = ['node', 'sessionId', 'assistanceId', 'checks', 'restricted', 'sourceId', 'quality', 'deload'];
function strip(id, v) {
  if (!v || typeof v !== 'object') return v;
  if (id === 'profile') {
    if (!v.pmCoach && !(v.os2 && v.os2.attempts)) return v;
    const o = Object.assign({}, v); delete o.pmCoach;
    if (o.os2 && o.os2.attempts) o.os2 = Object.assign({}, o.os2, { attempts: o.os2.attempts.map(a => { const x = Object.assign({}, a); ATT_NEW.forEach(k => delete x[k]); if (x.best == null) x.best = 0; return x; }) });
    return o;
  }
  if (id.startsWith('log-')) {
    const o = Object.assign({}, v); delete o.pmCoach;
    if (o.entries) { const en = {}; Object.entries(o.entries).forEach(([k, e]) => { if (e && e.pmCoach) { e = Object.assign({}, e); delete e.pmCoach; } en[k] = e; }); o.entries = en; }
    return o;
  }
  return v;
}
function keepLocal(id, v) {
  if (!v || typeof v !== 'object') return v;
  if (id === 'profile') {
    const o = Object.assign({}, v); delete o.pmCoach;
    const loc = ((S.profile.os2 || {}).attempts || []), by = new Map(loc.map(a => [a.id, a]));
    if (o.os2 && o.os2.attempts) o.os2 = Object.assign({}, o.os2, { attempts: o.os2.attempts.map(a => { const l = by.get(a.id); if (!l) return a; const x = Object.assign({}, a); ATT_NEW.forEach(k => { if (l[k] !== undefined) x[k] = l[k]; }); if (l.best === null) x.best = null; return x; }) });
    return o;
  }
  if (id.startsWith('log-')) {
    const l = S.logs[id.slice(4)]; const o = Object.assign({}, v, { entries: Object.assign({}, v.entries || {}) }); delete o.pmCoach;
    Object.values(o.entries).forEach(e => { if (e) delete e.pmCoach; });
    if (l) { if (l.pmCoach) o.pmCoach = cl(l.pmCoach); Object.entries(l.entries || {}).forEach(([k, e]) => { if (e && e.pmCoach) o.entries[k] = Object.assign({}, o.entries[k] || { r: null, res: '', pain: false }, { pmCoach: cl(e.pmCoach) }); }); }
    return o;
  }
  return v;
}

/* ---- what counts as work ---- */
const NOWORK = /^(EVE|DAY|XTR|FLX|PHB|HST|TND|WBK|POS|RB-.*)$/;
const setsOf = e => (E(e).sets || []).filter(s => s.done && s.kind !== 'warm');
const meaningful = e => { const x = E(e); return !!((x.sets && x.sets.some(s => s.done || s.kg != null || s.reps != null)) || (x.segments && x.segments.length)); };
const worked = e => !!(e && (e.r || e.res || e.sd || (e.dr && e.dr.length) || (E(e).sets || []).some(s => s.done) || (E(e).segments || []).some(s => s.sd || s.r || s.res)));
// first contact with an exercise: freeze the local date it was performed. Later edits never move it.
function touch(code, e, lg, isNew) {
  if ((E(e).v || 0) > VER || E(e).d) return;
  e.pmCoach = Object.assign({ v: VER }, e.pmCoach || {}, { d: isNew ? today() : e.t ? day(e.t) : (lg.osDate || today()) });
}
// freeze which exercise was really done, with its prescription
function stamp(lg, w, dk) {
  if (!lg) return;
  const rows = (sessionOf(w, dk) || {}).rows || [];
  rows.forEach(r => {
    const e = lg.entries[r[0]]; if (!e || !worked(e) || (E(e).v || 0) > VER) return;
    const o = e.pmCoach || (e.pmCoach = { v: VER, d: today() }); if (o.name) return;
    const n = clean(r[1]), q = WMQ.find(q => q.code === r[0]);
    Object.assign(o, { slot: r[0], actualId: PMC.vid(n), plannedId: PMC.vid((r.pmOrig && r.pmOrig.name) || n), name: n, rx: q ? q.rx : (r[2][(w - 1) % 4] || ''), rest: q ? wmRest(q.rx, q.note) : null, week: w, cycle: cycN(), day: dk, mapVersion: PMC.MAPV });
  });
}
const setN = rx => { const m = String(rx || '').match(/^(\d+)\s?(?:sets?\s)?×\s?\d/); return m && !/%|\(|then|wave|TEST|collect/.test(rx) ? +m[1] : null; };
const withN = (rx, n) => String(rx).replace(/^(\d+)(\s?)(sets?)?/, (m, a, sp, s) => n + sp + (s ? (n === 1 ? 'set' : 'sets') : ''));
PMC.ladder = rx => { const m = String(rx || '').match(/^\d+ sets? · (\d+(?:-\d+)+)s$/); return m ? m[1].split('-').map(Number) : null; };
const targetReps = rx => { const m = String(rx || '').match(/×\s?(\d+)(?!\d*\s?(?:s|min|m)\b)/); return m ? +m[1] : null; };

function logMeta(k, lg) { const m = k.match(/^(?:c(\d+)-)?w(\d+)-(D\d)$/); return m ? { cycle: +(m[1] || 1), week: +m[2], day: m[3] } : { cycle: null, week: null, day: lg.day || null, travel: true }; }
let cache = null;
// One reader for completed work. Each exercise segment, attempt batch and timed hold appears exactly once.
function events() {
  if (cache && cache.S === S && cache.n === PMC.tick) return cache.L;
  const L = [], atts = ((S.profile.os2 || {}).attempts || []), seen = new Set();
  Object.entries(S.logs || {}).forEach(([k, lg]) => {
    const M = logMeta(k, lg);
    Object.entries(lg.entries || {}).forEach(([code, e]) => {
      if (NOWORK.test(code) || !worked(e)) return;
      const x = E(e), segs = (x.segments || []).map((s, i) => Object.assign({ seg: s.id || 's' + i }, s));
      if (worked({ r: e.r, res: e.res, sd: e.sd, dr: e.dr, pmCoach: { sets: x.sets } })) segs.push({ seg: 'main', name: x.name, rx: x.rx, sets: x.sets, sd: e.sd, r: e.r, res: e.res, dr: e.dr, partial: !!(x.segments && x.segments.length) });
      segs.forEach(s => {
        const id = k + '|' + code + '|' + s.seg; if (seen.has(id)) return; seen.add(id);
        const name = s.name || e.osName || null, v = name ? PMC.vof(clean(name)) : null, done = (s.sets || []).filter(q => q.done && q.kind !== 'warm');
        const sets = done.length ? done.length : s.sd ? s.sd : null, d = x.d || (e.t ? day(e.t) : lg.osDate) || null;
        const hs = v && v.kind === 'iso' ? workSecs(s.rx || '') * (/\/(side|arm|leg)/.test(s.rx || '') ? 2 : 1) : 0;
        const lad = hs && PMC.ladder(s.rx);
        L.push({ type: 'exercise', id, k, code, name: name ? clean(name) : null, v, d: d && d <= today() ? d : null, week: M.week, cycle: M.cycle, day: M.day, rx: s.rx || '', planned: setN(s.rx), sets, setList: done, hold: lad && sets ? lad.slice(0, sets).reduce((a, x) => a + x, 0) : hs && sets ? hs * sets : null, r: s.r === 'missed' ? 'miss' : s.r || null, origin: x.ratingOrigin || (s.r ? 'unknown' : null), res: s.res || '', pain: !!e.pain, partial: !!s.partial || s.seg !== 'main', deload: M.week ? isDeload(M.week) : false, test: M.week === 12 || /TEST/.test(s.rx || ''), restricted: !!x.restricted, dur: x.dur || null, t: +e.t || 0 });
      });
    });
  });
  atts.forEach(a => { const id = 'att|' + a.id; if (seen.has(id)) return; seen.add(id); L.push({ type: 'attempt', id, a, skill: a.skill, d: a.d, n: +a.n || 0, ok: +a.ok || 0, best: a.best, side: a.side || 'Both', v: null, t: +a.id || 0, k: a.sessionId || null }); });
  (S.profile.holds || []).forEach(h => { const id = 'hold|' + h.t + '|' + h.k; if (seen.has(id)) return; seen.add(id); L.push({ type: 'hold', id, h, d: h.d, sec: +h.v || 0, v: null, t: h.t }); });
  PMC.my.events().forEach(x => L.push(x));
  L.sort((a, b) => (a.d || '') < (b.d || '') ? -1 : (a.d || '') > (b.d || '') ? 1 : a.t - b.t);
  cache = { S, n: PMC.tick, L }; return L;
}
PMC.tick = 0;
const HOLDN = { hs: 'Freestanding handstand', blk: 'Handstand on blocks', oawall: 'One-arm wall hold', oaL: 'One-arm handstand, left', oaR: 'One-arm handstand, right' };
const SKREG = [['wrist', 'shoulder'], ['wrist', 'ankle', 'knee', 'hip', 'lowback'], ['wrist', 'shoulder', 'hip'], ['wrist', 'elbow', 'shoulder'], ['shoulder', 'elbow', 'back'], ['shoulder', 'elbow', 'back'], ['wrist', 'elbow', 'shoulder', 'neck'], []];
const evName = x => x.type === 'exercise' ? (x.name || 'Exercise ' + x.code + ' (older entry, name not recorded)') : x.type === 'attempt' ? PMC.SK[x.skill].n + ' · attempts' : HOLDN[x.h.k] || 'Timed hold';
const evRegions = x => x.type === 'exercise' ? (x.v ? x.v.regions : null) : x.type === 'attempt' ? SKREG[x.skill] || [] : ['wrist', 'shoulder'];

/* ---- small UI kit (existing cards, chips and colours) ---- */
const b = (act, label, data, cls) => `<button type="button" class="${cls || 'chip'}" data-pmc="${act}"${Object.entries(data || {}).map(([k, v]) => ` data-${k}="${esc(v)}"`).join('')}>${label}</button>`;
const src = codes => `<button type="button" class="pm-src" data-pmc="src" data-v="${codes.join(',')}">Sources</button>`;
const SAFE = `<details class="pm-safe"><summary>Before you practise</summary><p>Complete your usual warm-up and the easier preparation drills first. Stop if pain, instability or loss of control appears. Use a qualified coach and a suitable training surface for inversions, acrobatics and new dynamic skills. If the setting is unsuitable, skip the drill.</p><p>Seek professional advice for persistent or worsening symptoms. After injury, deformity, numbness or a cold or discoloured limb needs urgent medical attention.</p></details>`;
const card = (title, body, codes, extra) => `<section class="card pm-coach" ${extra || ''}><div class="pm-h"><h3>${title}</h3>${codes ? src(codes) : ''}</div>${body}</section>`;
const fmD = d => d ? parseISO(d).toLocaleDateString(undefined, { day: 'numeric', month: 'short' }) : 'no date';
const ago = n => { const d = new Date(); d.setDate(d.getDate() - n); return iso(d); };
const keepY = f => { const y = window.scrollY; f(); window.scrollTo(0, y); };
const redraw = () => keepY(render);

const H = {};   // click handlers by action, filled by each feature
document.addEventListener('click', ev => {
  const el = ev.target.closest && ev.target.closest('[data-pmc]'); if (!el || el.tagName === 'SELECT' || el.tagName === 'INPUT' || el.disabled) return;
  const f = H[el.dataset.pmc]; if (f) { ev.preventDefault(); PMC.tick++; f(el, el.dataset); }
});
const HC = {};
document.addEventListener('change', ev => { const el = ev.target; const f = el.dataset && el.dataset.pmc && HC[el.dataset.pmc]; if (f) { PMC.tick++; f(el, el.dataset); } });

/* ---- settings and sources ---- */
H.set = (el, d) => { if (commit(h => { const c = h.C(); c.set = Object.assign({}, c.set || {}, { [d.k]: d.v === '1' ? true : d.v === '0' ? false : d.v }); })) redraw(); };
H.data = () => { V.pmData = !V.pmData; redraw(); };
H.src = (el, d) => { V.pmSrc = d.v; V.tab = 'guide'; V.pmSrcOpen = true; render(); const t = document.getElementById('pm-sources'); if (t) t.scrollIntoView({ block: 'start' }); };
function settings() {
  const two = (k, def, a, b2) => { const v = setting(k, def); return `<div class="pm-row">${[a, b2].map(([val, l]) => `<button type="button" class="chip ${String(v) === String(val === '1' ? true : val === '0' ? false : val) ? 'on' : ''}" data-pmc="set" data-k="${k}" data-v="${val}" aria-pressed="${String(v) === String(val === '1' ? true : val === '0' ? false : val)}">${l}</button>`).join('')}</div>`; };
  const G = new Set(C().gear || PMC.GEAR.map(g => g[0]));
  let h = `<div class="set-row"><span><b>Show suggestions</b><span class="hint">Restrictions stay active either way</span></span>${two('show', true, ['1', 'On'], ['0', 'Off'])}</div>`;
  h += `<div class="set-row"><span><b>Apply changes</b><span class="hint">Suggestions can only lower the sets, never add</span></span>${two('apply', 'ask', ['ask', 'Ask me first'], ['auto', 'Automatically'])}</div>`;
  h += `<div class="set-row"><span><b>Detailed logging</b><span class="hint">Opens load, reps and effort under every exercise</span></span>${two('detail', false, ['1', 'On'], ['0', 'Off'])}</div>`;
  h += `<div class="set-row" style="display:block"><b>Equipment you can use</b><span class="hint">Only used to offer replacements</span><div class="pm-row">${PMC.GEAR.map(([k, l]) => `<button type="button" class="chip ${G.has(k) ? 'on' : ''}" data-pmc="gear" data-k="${k}" aria-pressed="${G.has(k)}">${l}</button>`).join('')}</div></div>`;
  h += `<p class="mut pm-s">Coaching data (sets, effort, check-ins, restrictions, video notes) stays on this device and is never sent through phone ↔ Mac sync. To move it, use Export backup and Import backup.</p>`;
  h += b('data', V.pmData ? 'Close my data' : 'Review my data', null, 'btn ghost');
  if (V.pmData) { const L = events(), c = C(); h += `<ul class="pm-list"><li>${L.filter(x => x.type === 'exercise').length} logged exercises · ${L.filter(x => x.type === 'exercise' && x.sets == null).length} without a set count · ${L.filter(x => !x.d).length} without a date</li><li>${L.filter(x => x.type === 'attempt').length} attempt batches · ${L.filter(x => x.type === 'hold').length} timed holds</li><li>${(c.restrictions || []).length} training restrictions · ${(c.film || []).length} video reviews · ${Object.keys(c.swaps || {}).length} remembered replacements</li></ul><button class="btn ghost" data-act="backup">Export backup</button>`; }
  return `<div class="card pm-coach" id="pm-settings"><div class="pm-h"><h3>Coaching</h3>${src(['PM'])}</div>${future() ? '<p class="banner warn">This coaching data comes from a newer version of the app. It is kept, but can’t be edited here.</p>' : ''}${h}</div>`;
}
H.gear = (el, d) => { if (commit(h => { const c = h.C(), s = new Set(c.gear || PMC.GEAR.map(g => g[0])); s.has(d.k) ? s.delete(d.k) : s.add(d.k); c.gear = [...s]; })) redraw(); };
const SRC = [
['PM', 'Mike · Project Mastery, The Mastery Path', 'Existing program, milestone names, phase structure and training logs. New coaching rules, substeps, interface, thresholds, evidence filters, time estimates and attribution scheme are Project Mastery design proposals developed with OpenAI ChatGPT and built with Claude.', ''],
['Z', 'Michael C. Zourdos and colleagues (2016)', 'Novel Resistance Training–Specific Rating of Perceived Exertion Scale Measuring Repetitions in Reserve. Resistance-training effort anchors.', 'https://pubmed.ncbi.nlm.nih.gov/26049792/'],
['A', 'American College of Sports Medicine (2009)', 'Progression Models in Resistance Training for Healthy Adults. General principles for progression and rest.', 'https://pubmed.ncbi.nlm.nih.gov/19204579/'],
['B', 'Lee Bell and colleagues (2023)', 'Integrating Deloading into Strength and Physique Sports Training Programmes. Delphi consensus on deload practice.', 'https://doi.org/10.1186/s40798-023-00633-0'],
['R', 'Clare L. Ardern and colleagues (2016)', 'Bern consensus statement on return to sport. Staged participation and shared decisions.', 'https://pubmed.ncbi.nlm.nih.gov/27226389/'],
['N', 'NHS', 'Sprains and strains. Warning signs following injury and when to seek medical help.', 'https://www.nhs.uk/conditions/sprains-and-strains/'],
['G', 'American Academy of Orthopaedic Surgeons, OrthoInfo', 'A Guide to Safety for Young Athletes. General preparation, supervision and equipment safeguards.', 'https://orthoinfo.aaos.org/staying-healthy/a-guide-to-safety-for-young-athletes/'],
['L', 'Torbjørn Soligard and colleagues (2016)', 'IOC consensus statement on load in sport and risk of injury, part 1. Context for monitoring multiple forms of load.', 'https://pubmed.ncbi.nlm.nih.gov/27535989/'],
['V', 'Moritz Mödinger, Alexander Woll and Ingo Wagner', 'Video-based visual feedback to enhance motor learning in physical education, a systematic review. General use of video feedback.', 'https://doi.org/10.1007/s12662-021-00782-y'],
['O', 'J. Gordon Betts and colleagues, OpenStax', 'Anatomy and Physiology 2e, chapter 11, especially §11.5. Anatomical naming and muscle actions.', 'https://openstax.org/books/anatomy-and-physiology-2e/pages/11-5-muscles-of-the-pectoral-girdle-and-upper-limbs'],
['E', 'American Council on Exercise', 'Exercise Library, Seated Row.', 'https://www.acefitness.org/resources/everyone/exercise-library/168/seated-row/'],
['KI', 'Momoka Kinoshita and colleagues (2023)', 'Triceps surae muscle hypertrophy is greater after standing versus seated calf-raise training. Why the straight-knee raise was added.', 'https://doi.org/10.3389/fphys.2023.1272106'],
['KA', 'Witalo Kassiano and colleagues (2023)', 'Calf training in the stretched part of the movement compared with other ranges. Why the bottom position gets the pause.', 'https://pubmed.ncbi.nlm.nih.gov/37015016/'],
['LA', 'Stian Larsen and colleagues (2025)', 'Stretched half-reps after failure in calf training. Why the last set ends with half-reps.', 'https://doi.org/10.3389/fpsyg.2025.1494323'],
['TS', 'Meng-Shiuan Tsai and colleagues (2024)', 'Achilles tendon adaptation to different high-intensity loading protocols in men. Short, hard 3-second holds, built up from 70% effort.', 'https://doi.org/10.1038/s41598-024-56840-6'],
['RA', 'Goran Radovanović and colleagues (2022)', 'Evidence-based high-loading tendon exercise for 12 weeks in Achilles tendinopathy. Why the Achilles holds are heavy.', 'https://doi.org/10.1186/s40798-022-00545-5']];
function sources() {
  const on = new Set(String(V.pmSrc || '').split(',')), o = V.pmSrcOpen; V.pmSrcOpen = false;
  return `<details class="card gd" id="pm-sources" ${o ? 'open' : ''}><summary><h3>Coaching layer: references</h3></summary><div class="gd-b"><p class="mut pm-s">These support general concepts. They do not validate the app’s numerical thresholds, exercise mappings or return decisions, which are Project Mastery rules.</p>${SRC.map(([k, w, t, u]) => `<div class="gl ${on.has(k) ? 'pm-hit' : ''}"><b>${esc(w)}</b>${esc(t)}${u ? `<div class="alt" style="overflow-wrap:anywhere">${esc(u)}</div>` : ''}</div>`).join('')}</div></details>`;
}
Object.assign(PMC, { VER, cl, C, D, E, future, today, day, num, setting, commit, strip, keepLocal, setsOf, meaningful, worked, touch, stamp, setN, withN, targetReps, logMeta, events, evName, evRegions, SKREG, b, src, SAFE, card, fmD, ago, redraw, keepY, H, HC, settings, sources, NOWORK, temp: [] });
})();
