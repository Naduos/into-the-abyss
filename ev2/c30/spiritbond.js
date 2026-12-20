/* === Spirit Bond (Druid): Status "Spirit Bond N" in der Buff-Leiste (20.12.) ===
   Zahl = noch ausstehende verstaerkte Spirit Cards = Karten in der Hand mit m2bond + gespeicherter Zaehler M.bond[spirit].
   Rein abgeleitet (Logik der Karte bleibt), wird vor jedem updateUnit/renderHand des Druiden neu gesetzt -> Koop-sicher, steht in h.status.
   Fix: vom gespeicherten Zaehler verstaerkt erzeugte Karten bekommen m2bond, sonst zaehlte ein spaeteres Spirit Bond sie nochmal (Karte doppelt, andere gingen leer aus). */
SVG.spiritbondIcon = `<svg width="18" height="18" viewBox="0 0 54 54"><circle cx="19" cy="27" r="12" fill="none" stroke="#12403a" stroke-width="8"/><circle cx="35" cy="27" r="12" fill="none" stroke="#12403a" stroke-width="8"/><circle cx="19" cy="27" r="12" fill="none" stroke="#5ad8c8" stroke-width="4.5"/><circle cx="35" cy="27" r="12" fill="none" stroke="#ffd24a" stroke-width="4.5"/><path d="M27 17.2 A12 12 0 0 1 27 36.8 A12 12 0 0 1 27 17.2Z" fill="#5ad8c8" fill-opacity=".35"/><path d="M27 17.4 A12 12 0 0 0 23.6 20" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="1.4" stroke-linecap="round"/><path d="M35 15.1 A12 12 0 0 1 43 20" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="1.4" stroke-linecap="round"/></svg>`;
const SPB_COL = {wolf:'#8fb4ff', bear:'#e8a560', deer:'#ffd86a', raven:'#c49bff', spider:'#7fe05a'};
const SPB_LINE = {wolf:v => `+${v.weak} Weak${v.vuln === v.weak ? ' and Vulnerable' : ` and +${v.vuln} Vulnerable`}`, bear:v => `+${v.block} Block`, deer:v => `+${v.heal} heal`, raven:v => `+${v.draw} draw`, spider:v => `+${v.poison} Poison`};
const spbFxNow = u => (u && u.m2 && u.m2.bondFx) || (() => { const b = M2_BOND; return {wolf:{...b.wolf}, bear:{...b.bear}, deer:{...b.deer}, raven:{...b.raven}, spider:{...b.spider}}; })();
const spbHtml = (n, u) => { const f = spbFxNow(u);
  return `<b>Spirit Bond ${n}</b>Your next ${n} played Spirit Card${n > 1 ? 's' : ''} get:` + Object.keys(SPB_LINE).map(k => `<br><span style="color:${SPB_COL[k]};font-weight:800">${k[0].toUpperCase() + k.slice(1)}</span>: ${SPB_LINE[k](f[k])}`).join(''); };
STATUS.spiritbond = {icon:'spiritbondIcon', locked:true, tip:(n, u) => `Spirit Bond ${n}: your next ${n} played Spirit Card${n > 1 ? 's' : ''} get a bonus per Spirit.`};
document.addEventListener('mouseover', e => { try { const t = e.target && e.target.closest && e.target.closest('.s-spiritbond'); if(!t) return;
  const h = Object.values(S.heroes).find(x => x.spec === 'druid' && x.status && x.status.spiritbond); if(h) t._tipHtml = spbHtml(h.status.spiritbond, h); } catch(x){} }, true);
STATUS_LABEL.spiritbond = 'Spirit Bond'; try { LOCKED_BUFFS.add('spiritbond'); } catch(e){}
GLOSS_STATUS.push(['spiritbondIcon', 'Spirit Bond (Druid)', 'The number is how many of your next played Spirit Cards (any Spirit) still get their Spirit Bond bonus: Wolf Weak and Vulnerable, Bear Block, Deer heal, Raven draw, Spider Poison. Each played Spirit Card uses up 1. Stacks.']);
/* Zaehler h.m2.bondN = naechste N gespielte Spirit Cards (jeder Spirit); gilt nur im Kampf, in dem Spirit Bond gespielt wurde. */
const SPB_KEYS = () => Object.values(M2_SPIRITS).map(x => x.card);
function spbSync(h){
  try {
    if(!h || h.spec !== 'druid' || !h.m2 || typeof PREVIEW !== 'undefined' && PREVIEW) return;
    const M = h.m2; if(M.bondN && M.bondFight !== (S.fight || 0)) M.bondN = 0;
    if(M.bondN > 0) h.status.spiritbond = M.bondN; else delete h.status.spiritbond;
  } catch(e){}
}
{ const _uu = updateUnit; updateUnit = function(u){ spbSync(u); return _uu.apply(this, arguments); };
  const _rh = renderHand; renderHand = function(){ try { for(const h of living()) spbSync(h); } catch(e){} return _rh.apply(this, arguments); }; }
