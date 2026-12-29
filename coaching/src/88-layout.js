/* Simpler layout: start button first, one "Adjust today" fold, grouped Progress page, five tabs on the phone.
   It only regroups what the page has just drawn, so every button keeps its own handler. */
(() => {
const { H, b } = PMC, F = () => V.fold || (V.fold = {});
const kids = (m, s) => [...m.querySelectorAll(':scope > ' + s)], low = e => e ? e.textContent.replace(/\s+/g, ' ').trim().toLowerCase() : '';
function group(key, title, sub, nodes, force) {
  const t = document.createElement('template'); t.innerHTML = `<details class="card gd fold pm-g" data-fk="${key}" ${force || F()[key] ? 'open' : ''}><summary><h3>${esc(title)}</h3><span class="mut pm-gs">${esc(sub)}</span></summary><div class="gd-b"></div></details>`;
  const d = t.content.firstChild; d.lastChild.append(...nodes); return d;
}
const picked = row => row ? [...row.querySelectorAll('.chip.on')].map(x => x.textContent.trim()) : [];
function today(m) {
  const head = kids(m, '.sess-head')[0], list = kids(m, '.list')[0], wm = kids(m, '.wm-start')[0]; if (!head || !list || !wm) return;
  const mid = []; for (let n = head.nextElementSibling; n && n !== list; n = n.nextElementSibling) mid.push(n);
  const from = mid.findIndex(n => n.classList.contains('ready')), name = n => low(n.querySelector('.lbl')), rows = mid.filter(n => n.classList.contains('ready')), row = s => rows.find(n => name(n).startsWith(s));
  // settings go in the fold; warnings, open forms and active restrictions stay in sight
  const set = mid.filter((n, i) => i >= from && from >= 0 && (n.classList.contains('ready') || n.classList.contains('pm-det') || (n.classList.contains('mut') && !n.querySelector('button'))));
  const time = rows.find(n => /^time/.test(name(n))), feel = row('how do you feel'), more = set.find(n => n.classList.contains('pm-det'));
  if (time && feel) { set.splice(set.indexOf(time), 1); set.splice(set.indexOf(feel) + 1, 0, time); }
  if (more) { set.splice(set.indexOf(more), 1); set.push(more); }
  const pain = picked(row('any pain')), bad = picked(row('how bad'))[0], yes = (s, t) => picked(row(s))[0] === 'Yes' ? t : '';
  const sum = [picked(row('equipment'))[0], picked(time)[0], yes('hotel gym', 'hotel gym'), yes('flight day', 'flight day'), picked(row('session length'))[0] === 'Short' ? 'short session' : '', picked(feel)[0] ? 'feeling ' + picked(feel)[0].toLowerCase() : '', row('any pain') ? pain.length ? 'pain: ' + pain.join(', ').toLowerCase() + (bad ? ' (' + bad.toLowerCase() + ')' : '') : 'no pain' : ''].filter(Boolean).join(' · ');
  head.after(wm); let last = wm;
  if (set.length) { last = group('tc-adjust', 'Adjust today', sum, set); wm.after(last); }
  const calf = kids(m, '.pm-line')[0]; if (calf) last.after(calf);
  const add = kids(m, '.pm-row').find(r => r.querySelector('[data-pmc="my-new"]') && r.children.length === 1), end = kids(m, '.complete')[0] || list;
  end.after(...[add, ...['tc-why', 'sw'].map(k => kids(m, `[data-fk="${k}"]`)[0])].filter(Boolean));
}
// Progress: what each part is called in the page, and the group it belongs to
const id = e => e.dataset.fk || e.id || low(e.querySelector('.tag2')) || low(e.querySelector('h3')) || low(e);
const GROUPS = [
  ['pg-g-log', 'Log and history', 'Benchmarks, records, sessions', ['pg-bench', 'pg-rec', 'pg-adh', 'pg-recap', 'pm-my', 'my workouts', 'pg-xtr', 'pg-breath', 'pg-mind', 'recovery history'], () => V.pmMy],
  ['pg-g-body', 'Body', 'Training map, muscles, calves', ['movement exposure', 'pm-calf'], () => V.pmCalf],
  ['pg-g-skill', 'Skills', 'Skill tree, ladder, badges', ['pg-tree', 'skill ladder', 'pg-lv-balance', 'pg-lv-movement', 'pg-lv-specialist', 'pg-lv-elements', 'pg-badges', 'pg-miles']],
  ['pg-g-plan', 'Plan', 'Next cycle, goal, year', ['pm-cyc', 'next cycle', 'pg-goal', '52-week planner'], () => V.pmCyc]];
function progress(m) {
  const all = [...m.children], by = {}; all.forEach(e => { const k = id(e); (by[k] || (by[k] = [])).push(e); if (k === 'skill ladder' && e.nextElementSibling && e.nextElementSibling.matches('p')) by[k].push(e.nextElementSibling); });
  const join = (a, c) => { if (!a || !c) return; const d = document.createElement('div'); d.className = 'pm-merge'; d.append(...c.childNodes); a.append(d); c.remove(); };
  join((by['performance lab'] || [])[0], (by.insights || [])[0]); join((by['movement exposure'] || [])[0], (by['regions and muscles'] || [])[0]);
  (by.benchmarks || []).forEach(e => e.remove());
  m.append(...GROUPS.map(([key, title, sub, L, force]) => { const n = L.flatMap(k => by[k] || []); return n.length ? group(key, title, sub, n, force && force()) : ''; }).filter(Boolean));
}
const EXTRA = ['breath', 'mind', 'supps', 'guide', 'settings'];
function tabs() {
  const nav = document.getElementById('tabs'), out = [...nav.children].filter(t => EXTRA.includes(t.dataset.v)); let s = document.getElementById('pm-tabs');
  if (!s) { s = document.createElement('div'); s.id = 'pm-tabs'; document.body.append(s); }
  s.replaceChildren(...out); s.classList.toggle('show', !!V.pmMore);
  nav.insertAdjacentHTML('beforeend', `<button class="tab ${V.pmMore || EXTRA.includes(V.tab) ? 'on' : ''}" data-pmc="more" aria-expanded="${!!V.pmMore}" aria-controls="pm-tabs"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg><span>More</span></button>`);
  nav.style.gridTemplateColumns = `repeat(${nav.children.length},1fr)`;
}
const more = on => { V.pmMore = on; const s = document.getElementById('pm-tabs'), t = document.querySelector('[data-pmc="more"]'); if (s) s.classList.toggle('show', on); if (t) { t.setAttribute('aria-expanded', on); t.classList.toggle('on', on || EXTRA.includes(V.tab)); } };
H.more = () => { if (!V.pmMore) PMC.backGuard(); more(!V.pmMore); };
document.addEventListener('click', e => { if (V.pmMore && !e.target.closest('[data-pmc="more"]')) more(false); }, true);
window.addEventListener('popstate', () => V.pmMore && more(false)); document.addEventListener('keydown', e => { if (e.key === 'Escape' && V.pmMore) more(false); });
// rest time and what goes in it, on a closed exercise card
const hint = (rest, hs, st) => { const w = [hs && 'handstand', st && 'stretch'].filter(Boolean).join(' + '); return rest || w ? `<span class="pm-hint">${rest ? 'Rest ' + fmtT(rest) + (w ? ', with ' + w : '') : 'With ' + w}</span>` : ''; };
PMC.layout = { hint, tabs, page: m => { if (V.tab === 'today') today(m); else if (V.tab === 'progress') progress(m); } };
})();
