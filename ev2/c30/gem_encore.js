/* ===== Encore-Edelstein (Pop Idol, 09.12.): Epic Encore 4, Legendary Encore 3, Prismatic Encore 2 =====
   Encore N = nach dem Ausspielen darf man N Cheer zahlen und die Karte sofort gratis nochmal spielen (sgEncCost, mech.js). Kleinere Zahl = besser.
   Hat die Karte schon ein besseres/gleiches Encore, ist der Stein gesperrt (gemtext.js), sonst gilt das kleinere (krGem in mech.js).
   Superstar (-1 Cheer) wird in sgEncCost verrechnet, mindestens 1 (Epic 3, Legendary 2, Prismatic 1).
   Prismatic-Deckeffekt: zu Kampfbeginn (Runde 1) 2 zusaetzliche Cheer pro Kopie im Deck des Helden (max. 3 Kopien, Regel 13b, stapelt; Cheer-Obergrenze bleibt). Status pdencoregem. */
gm3Pd('encoregem', 'Encore', n => `Start each fight with ${2 * n} extra Cheer`);
gmPdIc('encoregem');
{ const _ks = krTurnStart; krTurnStart = function(h){
    const r = _ks.apply(this, arguments);
    try { if(h && h.hero !== false && !h.dead && !PREVIEW && S.round === 1 && h.spec === 'popidol' && h.sg){
        const n = pdN(h, 'encoregem'); if(n) sgIdolCheer(h, 2 * n); } } catch(e){ console.error(e); }
    return r; }; }
try { PUNCH_DEAD_GEMS.encoregem = PUNCH_DEAD_GEMS.encoregem || 'Never played: Encore does nothing'; } catch(e){}
try { KW_SCAN = null; } catch(e){}
