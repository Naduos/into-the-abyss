/* 13.12.: Laufzeit-Karten (Buddy aus "Build your Buddy", Schluessel 'buddy' + uid) ueberleben Snapshots.
   Bisher stand die Definition nur in CARDS des Rechners, der das Event live gespielt hat. Spaet beigetretene Gaeste, Neusynchronisierung
   (Snapshot vom Host) und fortgesetzte Spielstaende hatten den Schluessel im Deck, aber nicht in CARDS -> stats()/sortCards() warfen
   ("reading 'cost'" im Kampf, "reading 'rarity'" in der Anomaly: Deck leer, Gast konnte nichts tun).
   Jetzt: Bauplan in S.dynCards (reist mit Snapshot/Spielstand), CARDS wird daraus beim Dekodieren und bei Bedarf neu gebaut.
   Darstellung ist zusaetzlich abgesichert: unbekannte Schluessel liefern eine Platzhalter-Definition statt eines Absturzes. stateHash unveraendert. */
/* 21.12.: eigenes Kartenbild fuer alle Buddy-Karten (__buddy und buddy<uid>): kleiner Aufzieh-Messingroboter, der winkt
   (Herz im Brustfenster, Aufziehschluessel auf dem Kopf). Ersetzt SVG.laurel (war das Bild von Arena Champion). */
const BUDDY_ART = '<defs><radialGradient id="bdyBg" cx=".5" cy=".42" r=".55"><stop offset="0" stop-color="#3a6a78"/><stop offset="1" stop-color="#16222e"/></radialGradient><linearGradient id="bdyBr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd27a"/><stop offset="1" stop-color="#c07a2e"/></linearGradient><linearGradient id="bdyCu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e08a48"/><stop offset="1" stop-color="#8a4418"/></linearGradient></defs><circle cx="27" cy="27" r="24" fill="url(#bdyBg)"/><g transform="translate(27 1) scale(.84) translate(-27 -2)"><path d="M19 42 L18.5 48 M35 42 L35.5 48" stroke="#1a0e04" stroke-width="4.6" stroke-linecap="round"/><path d="M19 42 L18.5 48 M35 42 L35.5 48" stroke="#9a5a24" stroke-width="2.4" stroke-linecap="round"/><path d="M17.5 31 Q11 34 11.5 40" stroke="#1a0e04" stroke-width="4.6" fill="none" stroke-linecap="round"/><path d="M17.5 31 Q11 34 11.5 40" stroke="#c8803a" stroke-width="2.4" fill="none" stroke-linecap="round"/><circle cx="11.5" cy="41" r="2.6" fill="url(#bdyCu)" stroke="#1a0e04" stroke-width="1.3"/><path d="M36.5 31 Q43 29 44.5 20" stroke="#1a0e04" stroke-width="4.6" fill="none" stroke-linecap="round"/><path d="M36.5 31 Q43 29 44.5 20" stroke="#c8803a" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M41.3 18.5 L41 14.6 M43.6 17.6 L43.8 13.4 M46 18 L47 14.4" stroke="#1a0e04" stroke-width="3.2" stroke-linecap="round"/><path d="M41.3 18.5 L41 14.6 M43.6 17.6 L43.8 13.4 M46 18 L47 14.4" stroke="#e08a48" stroke-width="1.5" stroke-linecap="round"/><ellipse cx="44" cy="19.4" rx="3.6" ry="2.8" fill="url(#bdyCu)" stroke="#1a0e04" stroke-width="1.3"/><path d="M48.6 12.6 Q50.6 15.6 49.6 19" stroke="#bfefff" stroke-width="1.1" fill="none" stroke-linecap="round" opacity=".6"/><path d="M50.8 10.6 Q53.4 15.2 52 20.4" stroke="#bfefff" stroke-width="1" fill="none" stroke-linecap="round" opacity=".4"/><rect x="17" y="28" width="20" height="15.5" rx="5" fill="url(#bdyBr)" stroke="#1a0e04" stroke-width="1.6"/><circle cx="27" cy="34.6" r="4.4" fill="#2a1626" stroke="#1a0e04" stroke-width="1.3"/><path d="M27 37.6 C23.6 35.4 24.3 32.4 25.9 32.4 C26.6 32.4 27 32.9 27 33.5 C27 32.9 27.4 32.4 28.1 32.4 C29.7 32.4 30.4 35.4 27 37.6Z" fill="#ff6a8a" stroke="#1a0e04" stroke-width=".8" stroke-linejoin="round"/><circle cx="19.8" cy="30.6" r=".9" fill="#7a4418"/><circle cx="34.2" cy="30.6" r=".9" fill="#7a4418"/><rect x="23.6" y="5.6" width="6.8" height="2.6" rx="1.2" fill="url(#bdyCu)" stroke="#1a0e04" stroke-width="1.1"/><path d="M27 8.2 V11.5" stroke="#1a0e04" stroke-width="3" stroke-linecap="round"/><path d="M27 8.2 V11.5" stroke="#b86a30" stroke-width="1.4" stroke-linecap="round"/><ellipse cx="23" cy="4.3" rx="3.3" ry="2.4" fill="url(#bdyCu)" stroke="#1a0e04" stroke-width="1.2"/><ellipse cx="31" cy="4.3" rx="3.3" ry="2.4" fill="url(#bdyCu)" stroke="#1a0e04" stroke-width="1.2"/><circle cx="23" cy="4.3" r=".9" fill="#4a2410"/><circle cx="31" cy="4.3" r=".9" fill="#4a2410"/><circle cx="13.6" cy="20" r="2.6" fill="url(#bdyCu)" stroke="#1a0e04" stroke-width="1.2"/><circle cx="40.4" cy="20" r="2.6" fill="url(#bdyCu)" stroke="#1a0e04" stroke-width="1.2"/><rect x="14.5" y="10.5" width="25" height="18.5" rx="7" fill="url(#bdyBr)" stroke="#1a0e04" stroke-width="1.6"/><rect x="18" y="13.6" width="18" height="12.2" rx="4.6" fill="#1c1a2c" stroke="#1a0e04" stroke-width="1.1"/><circle cx="22.8" cy="18.8" r="3.4" fill="#5af0d0" opacity=".25"/><circle cx="31.2" cy="18.8" r="3.4" fill="#5af0d0" opacity=".25"/><circle cx="22.8" cy="18.8" r="2.2" fill="#6af5d8"/><circle cx="31.2" cy="18.8" r="2.2" fill="#6af5d8"/><circle cx="22.1" cy="18.1" r=".6" fill="#fff" opacity=".8"/><circle cx="30.5" cy="18.1" r=".6" fill="#fff" opacity=".8"/><path d="M24 22.4 Q27 24.6 30 22.4" stroke="#6af5d8" stroke-width="1.3" fill="none" stroke-linecap="round"/><circle cx="19.6" cy="23.2" r="1.2" fill="#ff8ab0" opacity=".45"/><circle cx="34.4" cy="23.2" r="1.2" fill="#ff8ab0" opacity=".45"/><path d="M17 15.5 Q17.6 12.6 20.4 12" stroke="#fff" stroke-width=".8" fill="none" stroke-linecap="round" opacity=".35"/></g>';
CARD_ART.__buddy = BUDDY_ART; SVG.card___buddy = `<svg width="54" height="54" viewBox="0 0 54 54">${BUDDY_ART}</svg>`;
const buddyArt = () => SVG.card___buddy;
if(CARDS.__buddy) CARDS.__buddy.art = buddyArt;
{ const _bd = buddyDef; buddyDef = function(){ const d = _bd.apply(this, arguments); if(d) d.art = buddyArt; return d; }; }
const DYN_LOST = {name:'Lost Card', rarity:'common', cost:1, type:'skill', custom:true, exhaust:true, dynLost:true, art:() => SVG.laurel};
let dynLostLogged = null;
function dynCardBuild(key, b){
  if(!key || !b || CARDS[key]) return !!CARDS[key];
  try {
    if(b.kind === 'buddy'){ CARDS[key] = Object.assign({}, b.def, {art:buddyArt}); return true; }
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
