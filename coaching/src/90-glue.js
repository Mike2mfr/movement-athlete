/* glue: names shared with the existing Skill Studio, reset and import rules */
(() => {
PMC.OSK = PMX.skills;
PMC.H['w-go'] = () => { V.pmWk = String(Math.max(1, Math.min(12, V.week))); const p = todayPos(); if (!p.before && !p.after && V.week === p.week) V.pmWk = 'now'; V.tab = 'progress'; render(); window.scrollTo(0, 0); };
// erasing logs keeps safety restrictions, settings, equipment and video notes
PMC.onReset = () => { const c = S.profile.pmCoach; if (!c || (c.v || 0) > PMC.VER) return; const o = { v: PMC.VER }; ['set', 'gear', 'restrictions', 'defaultMinutes', 'priorities', 'film', 'swaps', 'cycleReceipts'].forEach(k => { if (c[k] != null) o[k] = c[k]; }); S.profile.pmCoach = o; };
// restoring an older backup never lifts a pause that is active now
PMC.keepRestrictions = prev => { const L = (((prev || {}).pmCoach || {}).restrictions || []).filter(r => !r.closedAt); if (!L.length) return; const c = S.profile.pmCoach = Object.assign({ v: PMC.VER }, S.profile.pmCoach || {}); if (c.v > PMC.VER) return; const ids = new Set((c.restrictions || []).map(r => r.id)); c.restrictions = (c.restrictions || []).concat(L.filter(r => !ids.has(r.id))); };
})();
