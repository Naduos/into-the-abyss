/* === Chainweaver-Achievements (15.12., Regel 21, vom Nutzer freigegeben): Perfect Weave, Stitch in Time. Nur beobachtend (kein rng, nie in PREVIEW/Bot-Sims), keine Schwierigkeits-Abhaengigkeit. ===
   Perfect Weave: 3 Soulbinds in einer Runde abschliessen (S.sb.done, Reset je Runde in chain_core.js). Stitch in Time: in einem Kampf 60 HP nur mit Soul Mends heilen (tatsaechlich geheilte HP).
   cwAchCount(k, n) wird aus chain_core.js (cwOnComplete) und cwMendAct aufgerufen; nur wenn ein eigener Chainweaver im Team ist. */
{
const ACHCW = {mend:0, fid:0};
const cwMine = () => { try { return heroList().some(h => h.spec === 'chainweaver' && achMine(h.id)); } catch(e){ return false; } };
window.cwAchCount = function(k, n){ try {
  if(achOff() || PREVIEW || !cwMine()) return;
  if(k === 'round' && n >= 3) achEmit('cwAch', {k:'perfect'});
  if(k === 'mend'){ ACHCW.mend += n; if(ACHCW.mend >= 60) achEmit('cwAch', {k:'stitch'}); } } catch(e){} };
{ const _sf = startFight; startFight = function(){ ACHCW.mend = 0; return _sf.apply(this, arguments); }; }
achAdd('subclasses', 'sp_chainweaver_1', 'Perfect Weave', 'Chainweaver: complete 3 Soulbinds in one round.', {on:['cwAch'], check:(e, d) => d.k === 'perfect'});
achAdd('subclasses', 'sp_chainweaver_2', 'Stitch in Time', 'Chainweaver: heal 60 HP with Soul Mends in one fight.', {on:['cwAch'], check:(e, d) => d.k === 'stitch'});
const frame = (p, inner) => `<svg viewBox="0 0 64 64" width="54" height="54" class="ach-ic"><defs><linearGradient id="${p}_f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#72b0e1"/><stop offset="1" stop-color="#2e5f86"/></linearGradient><radialGradient id="${p}_r" cx=".5" cy=".45" r=".6"><stop offset="0" stop-color="#305073"/><stop offset="1" stop-color="#151c2c"/></radialGradient></defs><circle cx="32" cy="32" r="29.5" fill="url(#${p}_f)" stroke="#1a1420" stroke-width="2.5"/><circle cx="32" cy="32" r="26.4" fill="none" stroke="#9bc7ea" stroke-width="1.1" opacity=".7"/><circle cx="32" cy="32" r="23.2" fill="url(#${p}_r)" stroke="#1a1420" stroke-width="2"/><path d="M12 20 Q17 9 30 5.6" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity="0.4"/>${inner}</svg>`;
const node = (x, y) => `<circle cx="${x}" cy="${y}" r="5.4" fill="#b47cff" stroke="#1a1420" stroke-width="2"/><circle cx="${x - 1.6}" cy="${y - 1.8}" r="1.5" fill="#e6d8ff"/>`;
ACH_ICONS['sp_chainweaver_1'] = frame('cwa1', `<path d="M32 17L47 42H17Z" fill="none" stroke="#1a1420" stroke-width="5.4" stroke-linejoin="round"/><path d="M32 17L47 42H17Z" fill="none" stroke="#5ff0e0" stroke-width="2.6" stroke-linejoin="round"/>${node(32, 17)}${node(47, 42)}${node(17, 42)}<circle cx="32" cy="35" r="4.2" fill="#ffd24a" stroke="#1a1420" stroke-width="2"/>`);
ACH_ICONS['sp_chainweaver_2'] = frame('cwa2', `<path d="M32 48Q16 38 17 28Q18 19 25 19Q30 19 32 24Q34 19 39 19Q46 19 47 28Q48 38 32 48Z" fill="#5ad07a" stroke="#1a1420" stroke-width="2.4" stroke-linejoin="round"/><path d="M26 22Q22 24 22 28" fill="none" stroke="#c8f5d4" stroke-width="1.6" stroke-linecap="round" opacity=".7"/><path d="M27 27L37 27M27 32L37 32M28 37L36 37" stroke="#5ff0e0" stroke-width="2" stroke-linecap="round" stroke-dasharray="3 2.6"/><path d="M41 12L54 25" stroke="#1a1420" stroke-width="5" stroke-linecap="round"/><path d="M41 12L54 25" stroke="#e8f0fa" stroke-width="2.4" stroke-linecap="round"/><circle cx="43" cy="14" r="1.3" fill="#1a1420"/>`);
}
