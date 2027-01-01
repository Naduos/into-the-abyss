/* ===== Zugende automatisch zuruecknehmen (Nutzer 01.01.2027) =====
   Wer seinen Zug beendet hat und danach andere Energie, andere Handkarten (neue, fehlende, verwandelte, aufgewertete oder guenstigere) oder neue Soul Mends bekommt, ist automatisch wieder dran.
   Menue: "Reopen turn on changes" (OPT.reopen, Standard an). Jeder Client prueft nur seine eigenen Helden und schickt die normale Aktion 'resume' -> im Koop kein neuer Spielzustand.
   Die Ansicht springt dabei nicht um (auto:1, resumehand.js). Der Knopf End Turn sagt, warum er wieder da ist. */
{
  const on = () => OPT.reopen === undefined || +OPT.reopen !== 0, K = {}, WHY = {};
  const sig = h => h.energy + '|' + (h.hand || []).map(c => c.id + c.key + (c.upgraded ? '+' : '') + (c.foil ? 'f' : '') + stats(c).cost).sort().join();
  const ess = h => { try { return h.spec === 'chainweaver' && typeof cwEssence === 'function' ? cwEssence(h) : 0; } catch(e){ return 0; } };
  let wait = 0;
  const look = () => {
    if(PREVIEW || window.__SIM || !S.heroes || (typeof C3SV !== 'undefined' && C3SV.resuming)) return;
    if(S.phase !== 'hero' || S.teamEnding){ for(const k in K) delete K[k]; for(const k in WHY) delete WHY[k]; return; }
    for(const h of heroList()){
      if(!mine(h.id)) continue;
      if(!h.turnDone || h.dead || h.forcedEnd){ delete K[h.id]; continue; }
      if(!on()){ delete K[h.id]; continue; }
      const s = S.round + '|' + sig(h), e = ess(h), k = K[h.id];
      if(!k){ K[h.id] = {s, e}; continue; }
      if(k.s === s && e <= k.e){ k.e = e; continue; }
      if(busy()){ if(!wait) wait = setTimeout(() => { wait = 0; look(); }, 120); return; }   // erst wenn die laufende Karte fertig ist
      delete K[h.id];
      if(heroList().every(x => x.dead || x.turnDone)) continue;
      WHY[h.id] = k.s.split('|')[1] !== s.split('|')[1] ? 'Energy changed' : 'hand changed';
      dispatch({t:'resume', h:h.id, auto:1}); } };
  { const _e = endHeroTurn; endHeroTurn = async function(h){ try { if(h && !h.turnDone && !PREVIEW){ delete WHY[h.id]; delete K[h.id]; } } catch(e){} return _e.apply(this, arguments); }; }
  { const _d = dispatch; dispatch = function(a){ try { if(a && a.t === 'play') delete WHY[a.h]; } catch(e){} return _d.apply(this, arguments); }; }
  { const _r = refreshUI; refreshUI = function(){ const r = _r.apply(this, arguments);
      try { if(!PREVIEW){ look(); const L = S.phase === 'hero' ? heroList().filter(x => WHY[x.id] && mine(x.id) && !x.dead && !x.turnDone) : [], b = document.getElementById('endTurn');
        if(b){ b.classList.toggle('reop', !!L.length); if(L.length) b.innerHTML = `End Turn<small>reopened, ${WHY[L[0].id]}</small>`; } } } catch(e){ console.error(e); }
      return r; }; }
  { const _h = renderHand; renderHand = function(){ const r = _h.apply(this, arguments); try { look(); } catch(e){} return r; }; }
  const st = document.createElement('style'); st.textContent = '#endTurn.reop{animation:reop .5s ease-out 2}@keyframes reop{40%{transform:scale(1.06)}}'; document.head.appendChild(st);
  /* Menuezeile unter "Ask before ending turn" */
  const show = () => { const g = document.getElementById('optReopen'); if(g) g.querySelectorAll('button').forEach(b => b.classList.toggle('on', +b.dataset.v === (on() ? 1 : 0))); };
  const seg = document.getElementById('optReopen');
  if(seg) seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { OPT.reopen = +b.dataset.v; try { localStorage.setItem('dc-options', JSON.stringify(OPT)); } catch(e){} show(); }));
  const mo = document.getElementById('mOptions'); if(mo) mo.addEventListener('click', show); show();
  window.autoResumeLook = look;
}
