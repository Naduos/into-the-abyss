/* 07.12. Schwierigkeit Easy (wirksam): Gegner -20 % max HP und -20 % Aktionsschaden (ueber easyF, wirkt in makeEnemy und allen Schadenspfaden,
   Mindestwert 1 dort), Lagerfeuer heilt 40 % (The Embrace weiter 15 %), je Kartenbelohnung 1 kostenloser Neuwurf.
   Wert S.difficulty kommt aus der Start-Aktion (Replay/Speicherstand/Koop), fehlt er -> normal. */
const EASY_DIFF_MULT = 0.8;
var isEasyDiff = () => S.difficulty === 'easy' && !PREVIEW;
{ const _ef = easyF; easyF = function(){ const f = _ef.apply(this, arguments); return PREVIEW || !S.runActive || S.difficulty !== 'easy' ? f : f * EASY_DIFF_MULT; }; }
{ const _ex = execute; execute = async function(a){
    if(a && a.t === 'reroll' && S.difficulty === 'easy'){
      const p = S.post[a.h], h = S.heroes[a.h];
      if(p && h && !p.picked && !p.freeRr){ p.freeRr = true; h.rerolls++; }       // erster Neuwurf kostet keinen Token (execute zieht ihn wieder ab)
    }
    return _ex.apply(this, arguments); }; }
{ const _sw = showReward; showReward = function(h, p){
    const r = _sw.apply(this, arguments);
    try {
      if(S.difficulty !== 'easy' || p.fell || p.picked || p.freeRr) return r;
      let b = $('#rerollBtn');
      if(!b){ b = document.createElement('button'); b.id = 'rerollBtn'; b.className = 'mbtn'; const row = $('#ovBtn') && $('#ovBtn').parentNode; if(!row) return r; row.insertBefore(b, row.firstChild); }
      b.innerHTML = 'Reroll (free)<small>1 free per reward</small>';
      b.onclick = () => dispatch({t:'reroll', h:h.id});
    } catch(e){ console.warn('easy reroll', e); }
    return r; }; }
