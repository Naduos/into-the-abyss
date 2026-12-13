/* ===== Opener-Edelstein (09.12., ab Rare) =====
   Ist die Karte die ERSTE im Zug gespielte Karte des Helden (h.cardsTurn === 0): Schaden, Block und Heilung +15 % (Rare), 25 % (Epic), 35 % (Legendary), 50 % (Prismatic).
   Hat die Karte keinen solchen Wert: stattdessen 1 Karte ziehen (je Opener-Edelstein). Mehrere Opener addieren ihre Prozente.
   Vorschau und Kartentext zeigen den Bonus, solange er greift (Karte auf der Hand, noch keine Karte gespielt; beim Ausspielen h._opId) und beim Sockeln im Edelstein-Fenster.
   Prismatic-Deckeffekt: die erste Karte jedes Zuges bekommt +10 % pro Kopie (max. 3), nur Schaden/Block/Heilung. */
const gm3OpPct = t => ({3:15, 4:25, 5:35, 6:50})[t] || 0;
GEM_TYPES.openergem = {name:'Opener', minTier:3, noFleet:true, prism:true, color:(typeof GEM_COL_1209 !== 'undefined' ? GEM_COL_1209.openergem : '#34c46a'), adj:'Opening',
  fx:t => `If this is the first card you play each turn: increases values on the card by ${gm3OpPct(t)}% (draw 1 card if it has none)`};
if(!GEM_ORDER.includes('openergem')) GEM_ORDER.push('openergem');
try { PUNCH_DEAD_GEMS.openergem = 'Never played: Opener does nothing'; } catch(e){}
gm3Pd('openergem', 'Opener', n => `The first card you play each turn gets +${10 * n}% effect (damage, Block, Heal, HoT, DoT)`);

/* ist c gerade (oder gleich) die erste Karte des Zuges? */
/* 13.12.: Sockel-Pruefung (canSocket) deterministisch: frueher hing der Opener-Bonus in stats() am offenen Gem-Fenster (DOM). Die Duplikat-Sperre (gemcombo.js)
   liess den zweiten Opener nur beim Spieler mit offenem Fenster zu; Host/Mitspieler/Nachspielen beim Laden lehnten dieselbe socket-Aktion ab -> Gem blieb dort
   im Beutel, nach dem Abgleich mit dem Host "flog" er von der Karte. Jetzt gilt in canSocket immer die Sockel-Sicht (Opener aktiv), auf allen Clients gleich. */
let GM3_SOCKCTX = 0;
const gm3Sock = () => { if(GM3_SOCKCTX > 0) return true; try { const g = document.getElementById('gemScreen'); return !!(g && g.classList.contains('show')); } catch(e){ return false; } };
{ const gm3WrapCs = () => { if(typeof canSocket !== 'function' || canSocket._gm3) return;   // aeusserste Huelle: erst nach allen Skripten (alle anderen canSocket-Huellen liegen darunter)
    const _cs = canSocket; canSocket = function(){ GM3_SOCKCTX++; try { return _cs.apply(this, arguments); } finally { GM3_SOCKCTX--; } }; canSocket._gm3 = true; };
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', gm3WrapCs); else setTimeout(gm3WrapCs, 0); }
function gm3IsFirst(c, h){
  if(h && c && gm3Sock()) return true;                                               // beim Sockeln: Bonus zeigen
  if(!h || !c || !gm3InFight()) return false;
  if(h._opId === c.id) return true;
  return S.phase === 'hero' && (h.cardsTurn || 0) === 0 && (h.hand || []).some(x => x.id === c.id);
}
gmvHull((c, s) => {
    { { if(c && s && !c.rune){
      const og = gm3Gems(c, 'openergem'), anyDeck = gm3InFight() && S.heroes && Object.values(S.heroes).some(x => x.status && x.status.pdopenergem);
      if(og.length || anyDeck){
        const h = gm3Hero(c);
        if(h && gm3IsFirst(c, h)){
          const gp = og.reduce((t, g) => t + gm3OpPct(g.tier), 0), dp = 10 * gm3Deck(h, 'openergem');
          s = gm3Raw(s, s => { const had = gmvHas(s); if(gp) gmvBoost(s, gp); if(dp) gmvBoost(s, dp); if(og.length && !had) s.draw = (s.draw || 0) + og.length; });   // keine Werte: Karte(n) ziehen
        }
      } } } }
    return s; });
/* erste Karte merken, damit spaetere stats()-Aufrufe waehrend des Ausspielens dasselbe Ergebnis liefern */
{ const _pc = playCardInner; playCardInner = async function(h, i, target){
    const c = h && h.hand ? h.hand[i] : null, mark = c && (h.cardsTurn || 0) === 0;
    if(mark) h._opId = c.id;
    try { return await _pc.apply(this, arguments); } finally { if(mark) delete h._opId; } }; }
/* Kartentext: bedingte Zeile unten (gruen, solange der Bonus greift) */
{ const _dp = m2DescPost; m2DescPost = function(c, s, d, L){
    _dp.apply(this, arguments);
    const og = gm3Gems(c, 'openergem'); if(!og.length) return;
    const pct = og.reduce((t, g) => t + gm3OpPct(g.tier), 0);
    const h0 = gm3Hero(c), on = gm3Sock() || (h0 ? gm3IsFirst(c, h0) : !!cndOn('cardsLess', 1));
    L.push(cnd(on, gmvHas(stats({...c, gems:[]})) ? `Opener: values +${pct}%.` : `Opener: draw ${og.length} card${og.length > 1 ? 's' : ''}.`));
  }; }
GLOSS_STATUS.push(['pdOpenerIcon', 'Opener', 'Applies only if the card is the first one you play this turn. Opener gems raise all values on the card (damage, Block, Heal, Heal over Time, DoT, buff and debuff stacks, card draw, Energy), or draw a card if the card has no values. Shown on the card only while it applies.']);
try { KW_SCAN = null; } catch(e){}
