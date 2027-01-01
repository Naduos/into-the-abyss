/* 07.12. (Nutzer): "Resume Turn" zeigt wieder die eigene Hand – bei mehreren eigenen Helden die des zuletzt gewaehlten.
   Rein lokal (Ansicht), kein Spielzustand -> Koop-sicher. Haengt an dispatch (der End-Turn-Knopf ist fest an die
   urspruengliche localEndTurn gebunden). Gast: Antwort des Hosts kommt verzoegert, daher "want" in pickLocalHero. */
{ let lastOwn = null, want = null;
  const ok = id => { const h = id && S.heroes[id]; return !!(h && mine(id) && !h.dead); };
  const _sw = switchHero; switchHero = function(id){ const r = _sw.apply(this, arguments); try { if(ok(id)) lastOwn = id; } catch(e){} return r; };
  const _pl = pickLocalHero; pickLocalHero = function(){
    const r = _pl.apply(this, arguments);
    try { if(want){ if(S.phase !== 'hero' || !ok(want)) want = null; else { S.active = want; if(!S.heroes[want].turnDone) want = null; } } } catch(e){}
    return r; };
  const _dp = dispatch; dispatch = function(a){
    let pre = null;
    try { if(a && a.h && mine(a.h) && S.phase === 'hero'){
      if(a.t === 'end' && ok(S.active) && !S.heroes[S.active].turnDone) lastOwn = S.active;   // wessen Hand zuletzt offen war
      if(a.t === 'resume' && !a.auto){ const L = heroList().filter(x => ok(x.id) && !x.forcedEnd); pre = L.find(x => x.id === lastOwn) || L[0] || null; } } } catch(e){}
    const r = _dp.apply(this, arguments);
    if(pre){ try { S.peek = null; S.peekPin = null; S.viewOverride = null; want = pre.id; S.active = pre.id; S.selected = null; S.selKind = null; refreshUI(); } catch(e){} }
    return r; }; }
