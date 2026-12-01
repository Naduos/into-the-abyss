/* ===== Gespielte Karte „in der Schwebe“ (01.12., Nutzerwunsch) =====
   Wie in Slay the Spire: Die gespielte Karte ist während ihrer Effekte weder auf der Hand noch im Zug- oder Ablagestapel.
   Erst wenn alles aufgelöst ist, kommt sie in die Ablage (bzw. Vanish/Banish/zurück auf die Hand wie bisher).
   Sonst konnte „Draw 1“ bei leerem Zugstapel die Ablage samt der gespielten Karte mischen und sie selbst wieder ziehen.
   h.c3lim: Karten in der Schwebe (verschachtelt möglich: Ball Lightning, Paradox, Refrain). */
function c3LimboIn(h, c){ (h.c3lim = h.c3lim || []).push(c); }
function c3LimboOut(h, c){                                             // aus der Schwebe nehmen (ohne abzulegen)
  if(!h || !h.c3lim) return false;
  const j = h.c3lim.indexOf(c); if(j < 0) return false;
  h.c3lim.splice(j, 1); if(!h.c3lim.length) delete h.c3lim;
  return true;
}
function c3LimboDiscard(h, c){                                         // nach allen Effekten: in die Ablage, falls die Karte nicht schon woanders liegt
  if(!c3LimboOut(h, c)) return;
  if([h.hand, h.draw, h.discard, h.vanished].some(a => a && a.includes(c))) return;
  let s = null; try { s = stats(c); } catch(e){}
  if(s && s.banish) return;
  if(s && s.exhaust){ (h.vanished = h.vanished || []).push(c); return; }
  h.discard.push(c);
}
/* Sicherheitsnetz: bricht das Ausspielen ab (Fehler), bleibt die Karte nicht für immer verschwunden */
{ const _pci = playCardInner; playCardInner = async function(h, i, target){
    const c = h && h.hand ? h.hand[i] : null;
    try { return await _pci.apply(this, arguments); }
    finally { if(c && h.c3lim && h.c3lim.includes(c)) c3LimboDiscard(h, c); }
  }; }
