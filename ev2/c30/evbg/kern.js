/* ---------- 27.12. (Nutzer): jeder Event-Kampf hat seinen eigenen Kampfhintergrund ----------
   Eine Szene je Datei in ev2/c30/evbg/, angemeldet mit EVWALL.add({id, name, floor, bg}, {sky, tone, tw}); gebaut wie die Biom-Fassungen in bgvar_fnm.js (gleiche Zeichenhilfen BGV.H, Boden ueber BGV.H.floor).
   Auswahl nur aus dem gemeinsamen Spielzustand (S.fightKind, S.arena, S.evFight, S.special), also bei Host und Gast gleich, auch nach dem Wiederverbinden. Gezeichnet wird im Nebenprozess (wandbild.js), Bewegung ueber takt.js.
   Licht: sky/tone/tw wie SKY/TONE/TW in lightfx.js; ohne tone gilt der Ton des Bioms. Die Tram bleibt bei citram. Test: tests/evbg_t.py */
const EVWALL = (() => {
  const V = {}, LT = {}, EV = {hunt:'evspirit', stagfree:'evcamp', rob:'evcamp', demon:'evbargain', haunt:'evmanor', attic:'evattic', bell:'evbell', smash:'evcrystal', wait:'evavalanche', linger:'evoasis', escort:'evcaravan'};
  const id = () => { try { if(/^(biome|map|idle|event|formation|deeper|finsanctum)$/.test(S.phase)) return '';
    if(S.fightKind === 'smith') return 'evforge'; if(S.arena) return 'evarena';
    if(S.evFight) return EV[S.evFight.ev] || ''; if(S.special && /^Hired Blades/.test(S.special.name || '')) return 'evcaravan'; } catch(e){} return ''; };
  const api = {V, LT, EV, id, add(v, lt){ V[v.id] = v; LT[v.id] = lt || {}; }, css(){ const alt = document.getElementById('evwallCss'); if(alt) alt.remove(); const st = document.createElement('style'); st.id = 'evwallCss'; st.textContent = Object.values(V).map(v => BGV.FLOORS[v.floor] || '').join('\n'); document.head.appendChild(st); } };
  { const _f = bgvFor; bgvFor = function(biome){ if(biome !== 'citram' && biome !== 'deep'){ const v = V[window.__bgForce] || (!window.__bgForce && V[id()]); if(v) return v; } return _f.apply(this, arguments); }; }
  { const _s = setBiomeBg; setBiomeBg = function(){ const f = document.getElementById('floor'); if(f) for(const k in V) f.classList.remove(V[k].floor); return _s.apply(this, arguments); }; }
  return api;
})();
window.EVWALL = EVWALL;
