/* === Spirit Bond (Druid): Status "Spirit Bond N" in der Buff-Leiste (20.12.) ===
   Zahl = noch ausstehende verstaerkte Spirit Cards = Karten in der Hand mit m2bond + gespeicherter Zaehler M.bond[spirit].
   Rein abgeleitet (Logik der Karte bleibt), wird vor jedem updateUnit/renderHand des Druiden neu gesetzt -> Koop-sicher, steht in h.status.
   Fix: vom gespeicherten Zaehler verstaerkt erzeugte Karten bekommen m2bond, sonst zaehlte ein spaeteres Spirit Bond sie nochmal (Karte doppelt, andere gingen leer aus). */
SVG.spiritbondIcon = `<svg width="18" height="18" viewBox="0 0 54 54"><circle cx="19" cy="27" r="12" fill="none" stroke="#12403a" stroke-width="8"/><circle cx="35" cy="27" r="12" fill="none" stroke="#12403a" stroke-width="8"/><circle cx="19" cy="27" r="12" fill="none" stroke="#5ad8c8" stroke-width="4.5"/><circle cx="35" cy="27" r="12" fill="none" stroke="#ffd24a" stroke-width="4.5"/><path d="M27 17.2 A12 12 0 0 1 27 36.8 A12 12 0 0 1 27 17.2Z" fill="#5ad8c8" fill-opacity=".35"/><path d="M27 17.4 A12 12 0 0 0 23.6 20" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="1.4" stroke-linecap="round"/><path d="M35 15.1 A12 12 0 0 1 43 20" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="1.4" stroke-linecap="round"/></svg>`;
const SPB_FX = {wolf:'+{weak} Weak and +{vuln} Vulnerable', bear:'+{block} Block', deer:'+{heal} heal', raven:'+{draw} draw', spider:'+{poison} Poison'};
function spbText(u){
  const sp = u && u.m2 && u.m2.spirit, e = (sp && ((u.m2.bondFx && u.m2.bondFx[sp]) || (typeof M2_BOND !== 'undefined' && M2_BOND[sp]))) || null;
  if(!e) return 'get a bonus';
  return SPB_FX[sp].replace(/\{(\w+)\}/g, (a, k) => e[k]);
}
STATUS.spiritbond = {icon:'spiritbondIcon', locked:true, tip:(n, u) => { const sp = u && u.m2 && u.m2.spirit, nm = sp ? sp[0].toUpperCase() + sp.slice(1) + ' ' : '';
  return `Spirit Bond ${n}: your next ${n} ${nm}Spirit Card${n > 1 ? 's' : ''} (also in hand) get ${spbText(u)}. Counts down per boosted card. Stacks.`}};
STATUS_LABEL.spiritbond = 'Spirit Bond'; try { LOCKED_BUFFS.add('spiritbond'); } catch(e){}
GLOSS_STATUS.push(['spiritbondIcon', 'Spirit Bond (Druid)', 'The number is how many of your next Spirit Cards still get the Spirit Bond bonus (Wolf +1 Weak and Vulnerable, Bear +8 Block, Deer +7 heal, Raven +2 draw, Spider +6 Poison). Counts down per boosted card; stacks.']);
function spbSync(h){
  try {
    if(!h || h.spec !== 'druid' || !h.m2 || typeof PREVIEW !== 'undefined' && PREVIEW) return;
    const n = (h.hand || []).filter(c => c && c.m2bond).length + ((h.m2.bond && h.m2.spirit && h.m2.bond[h.m2.spirit]) || 0);
    if(n > 0) h.status.spiritbond = n; else delete h.status.spiritbond;
  } catch(e){}
}
{ const _uu = updateUnit; updateUnit = function(u){ spbSync(u); return _uu.apply(this, arguments); };
  const _rh = renderHand; renderHand = function(){ try { for(const h of living()) spbSync(h); } catch(e){} return _rh.apply(this, arguments); };
  const _gen = m2GenSpirit;
  m2GenSpirit = function(h, n){
    const M = h && h.m2, sp = M && M.spirit, b0 = (M && M.bond && sp && M.bond[sp]) || 0, l0 = h ? h.hand.length : 0;
    const r = _gen.apply(this, arguments);
    try { const used = b0 - ((M.bond && sp && M.bond[sp]) || 0); if(used > 0) h.hand.slice(l0, l0 + used).forEach(c => { c.m2bond = 1; }); spbSync(h); } catch(e){}
    return r; };
}

