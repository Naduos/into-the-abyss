/* 13.12.: Laufzeit-Karten (Buddy aus "Build your Buddy", Schluessel 'buddy' + uid) ueberleben Snapshots.
   Bisher stand die Definition nur in CARDS des Rechners, der das Event live gespielt hat. Spaet beigetretene Gaeste, Neusynchronisierung
   (Snapshot vom Host) und fortgesetzte Spielstaende hatten den Schluessel im Deck, aber nicht in CARDS -> stats()/sortCards() warfen
   ("reading 'cost'" im Kampf, "reading 'rarity'" in der Anomaly: Deck leer, Gast konnte nichts tun).
   Jetzt: Bauplan in S.dynCards (reist mit Snapshot/Spielstand), CARDS wird daraus beim Dekodieren und bei Bedarf neu gebaut.
   Darstellung ist zusaetzlich abgesichert: unbekannte Schluessel liefern eine Platzhalter-Definition statt eines Absturzes. stateHash unveraendert. */
const DYN_LOST = {name:'Lost Card', rarity:'common', cost:1, type:'skill', custom:true, exhaust:true, dynLost:true, art:() => SVG.laurel};
let dynLostLogged = null;
function dynCardBuild(key, b){
  if(!key || !b || CARDS[key]) return !!CARDS[key];
  try {
    if(b.kind === 'buddy'){ CARDS[key] = Object.assign({}, b.def, {art:() => SVG.laurel}); return true; }
  } catch(e){ console.error('dynCardBuild', key, e); }
  return false;
}
function dynCardsEnsure(src){
  const D = (src || S).dynCards; if(!D || typeof D !== 'object') return;
  for(const k in D) dynCardBuild(k, D[k]);
}
/* Bauplan merken, sobald der Buddy fertig ist (laeuft bei Host und Gast gleich, kein Zufall, kein Einfluss auf den Hash) */
{ const _ba = buddyAction; buddyAction = async function(a){
    const r = await _ba.apply(this, arguments);
    try { const ev = S.event, key = ev && ev.cardKey;
      if(key && CARDS[key] && !(S.dynCards && S.dynCards[key]))
        dynCardRecord(key);
    } catch(e){ console.error(e); }
    return r; }; }
function dynCardRecord(key){ (S.dynCards = S.dynCards || {})[key] = {kind:'buddy', def:JSON.parse(JSON.stringify(CARDS[key]))}; }   // nur Daten (art wird neu gesetzt)
/* Host: Buddys aus laufenden Sitzungen ohne Bauplan (vor diesem Fix erzeugt) beim Senden eines Snapshots/Spielstands nachtragen */
{ const _t = c3SnapTake; c3SnapTake = function(){
    try { for(const k in CARDS){ const d = CARDS[k]; if(d && d.buddy && k !== '__buddy' && /^buddy\d+$/.test(k) && !(S.dynCards && S.dynCards[k])) dynCardRecord(k); } } catch(e){}
    return _t.apply(this, arguments); }; }
/* Snapshot/Spielstand: Definitionen vor dem Uebernehmen (und vor dem ersten Zeichnen) wiederherstellen */
{ const _d = c3SnapDec; c3SnapDec = function(x){
    const r = _d.apply(this, arguments);
    try { if(r && typeof r === 'object' && r.dynCards) dynCardsEnsure(r); } catch(e){ console.error(e); }
    return r; }; }
{ const _a = c3SnapApply; c3SnapApply = function(){ try { return _a.apply(this, arguments); } finally { try { dynCardsEnsure(); } catch(e){} } }; }
/* Absicherung: unbekannter Schluessel -> erst aus S.dynCards bauen, sonst Platzhalter (kein Absturz in stats/sortCards/makeCard) */
{ const _cd = cardD; cardD = function(c){
    const k = c && c.key;   /* bewusst nicht "CARDS[c.key]" schreiben: der Build ersetzt dieses Muster durch cardD(c) */
    if(k != null && !CARDS[k]){
      try { if(S.dynCards && S.dynCards[k]) dynCardBuild(k, S.dynCards[k]); } catch(e){}
      if(!CARDS[k]){
        if(dynLostLogged !== k){ dynLostLogged = k; try { alog('card without definition: ' + k); } catch(e){} }
        return DYN_LOST;
      }
    }
    return _cd.apply(this, arguments); }; }
