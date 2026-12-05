/* Schadensvorschau bei Karten mit Auswahl (Style-Optionen: Elemental Cataclysm Feuer/Eis/Blitz, Drunk Master …):
   die Vorschau simuliert alle Optionen (Seeds reihum auf die Optionen verteilt) und zeigt je Gegner die Spanne ueber alle Optionen, z. B. "20 – 60". Kein Fenster. */
function c3PvOpts(s){ if(!s || !s.style || s.style === 'both') return null; const L = DRUNK_OPTS[s.style]; return L && L.length > 1 ? L.map(o => o.id) : null; }
let C3PV = {tok:-1, map:new Map(), cur:null};
{ const _sp = simulatePlay; simulatePlay = async function(heroId, cardId, targetId, seed){
    let o = null; try { const h = S.heroes[heroId], c = h && h.hand.find(x => x.id === cardId); o = c ? c3PvOpts(stats(c)) : null; } catch(e){}
    if(!o || seed == null){ C3PV.cur = null; return _sp.apply(this, arguments); }
    if(C3PV.tok !== pvToken) C3PV = {tok:pvToken, map:new Map(), cur:null};
    if(!C3PV.map.has(seed)) C3PV.map.set(seed, o[C3PV.map.size % o.length]);
    C3PV.cur = C3PV.map.get(seed);
    try { return await _sp.apply(this, arguments); } finally { C3PV.cur = null; } }; }
{ const _pcv = playCard; playCard = function(){ if(PREVIEW && C3PV.cur) S.playOpt = C3PV.cur; return _pcv.apply(this, arguments); }; }
