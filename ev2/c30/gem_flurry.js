/* ===== Flurry-Edelstein 11.12. (nur Legendary und Prismatic, nur Angriffe) =====
   +1 Treffer (Prismatic +2). Die Karte gilt dadurch nicht mehr als Einzeltreffer-Angriff: Edelsteine mit doppelter Wirkung auf Einzeltreffer (Value, Status-Gems) wirken nur noch einfach.
   Umsetzung: s.hits wird VOR c3GemDouble erhoeht (Huelle um c3GemDouble), dort prueft das Original (s.hits || 1) !== 1. Gilt fuer Einzel/Front/Back/Pierce/Area/Splash/Zufall (hitsMin/hitsMax mit).
   Status "per hit" gilt automatisch auch fuer den Zusatztreffer (Kartentext zeigt "per hit" bei hits > 1).
   Counter Punch (13.12.): +Treffer beim Fury-Schlag (s.punchHits/s.punchFl, ko.js), Zusatztreffer wechseln bei Tod des Ziels, zaehlen nicht fuer Max HP. Kein Prismatic-Deckeffekt (Karte wird nie gespielt).
   Ausgenommen: Karten ohne festen Treffer-Schaden (Schaden = Block/Thorns, Execute-Karten).
   Prismatic-Deckeffekt: der erste Angriff jedes Kampfs trifft +1 Mal pro Kopie (max 3). Reihenfolge: Gem-Treffer und Deckeffekt addieren sich, danach greift die Einzeltreffer-Regel. */
const GM4_FL_HITS = t => t >= 6 ? 2 : 1;
GEM_TYPES.flurrygem = {name:'Flurry', minTier:5, noFleet:true, prism:true, color:gmCol('flurrygem', '#f2f4fb'), adj:'Rapid',
  fx:t => `Attack hits ${GM4_FL_HITS(t) > 1 ? GM4_FL_HITS(t) + ' more times' : '1 more time'}; no longer a single-hit Attack`};
if(!GEM_ORDER.includes('flurrygem')) GEM_ORDER.push('flurrygem');
try { if(typeof GEM_COL_1211 !== 'undefined') GEM_TYPES.flurrygem.color = GEM_COL_1211.flurrygem; } catch(e){}

/* Hat die Karte einen festen Treffer-Schaden, der sich sinnvoll wiederholen laesst? */
function gm4FlOk(s){
  if(s && (s.punchDmg > 0 || s.punchGuard > 0)) return true;   // 13.12.: Counter Punch (Knockout Champion): Zusatztreffer beim Fury-Schlag
  if(!s || !((s.dmg > 0) || (s.dmgMax > 0))) return false;
  if(s.punchCard || s.execute || s.blockStrike) return false;
  const x = s.ax || {}; if(x.swHQ || x.whSwallow || x.whSwPer || x.swEcho || x.swGA || x.thAgain || x.thPair || x.nbAgain || x.sfPer || x.perCard || x.perHeal) return false;   // Trefferzahl kommt aus anderen Werten
  const k = s.kx || {}; if(k.blockDmgPct || k.thornsDmgPct || k.thornAoe || k.eatBlock) return false;
  return true;
}
{ const _cs = canSocket; canSocket = function(c, g){
    const r = _cs.apply(this, arguments); if(r || !c || !g || g.rune || g.type !== 'flurrygem') return r;
    try { const s0 = stats({...c, gems:[]}); return gm4FlOk(s0) ? '' : 'Attacks with fixed damage only'; } catch(e){ return ''; } }; }

{ const _gd = c3GemDouble; c3GemDouble = function(s, d, c){
    try { if(c && !c.rune && gm4FlOk(s) && !s._flurry){
      let n = gm4Gc(c, 'flurrygem').reduce((t, g) => t + GM4_FL_HITS(g.tier), 0);
      if(gm3InFight() && S.heroes && Object.values(S.heroes).some(x => x.status && x.status.pdflurrygem)){
        const h = gm3Hero(c), k = h ? gm3Deck(h, 'flurrygem') : 0;
        if(k && (h._gm4f === c.id || (S.phase === 'hero' && h.gm4Uf !== (S.fight || 0) && (h.hand || []).some(x => x.id === c.id)))) n += k; }
      if(n && (s.punchDmg > 0 || s.punchGuard > 0)){ s.punchHits = (s.punchHits || 1) + n; s.punchFl = n; s._flurry = n; }   // Counter Punch: kein Deckeffekt (wird nicht gespielt)
      else if(n){ s.hits = (s.hits || 1) + n; if(s.hitsMax > 0){ s.hitsMin = (s.hitsMin || 0) + n; s.hitsMax += n; } s._flurry = n; } } } catch(e){ console.error(e); }
    return _gd.apply(this, arguments); }; }

gm3Pd('flurrygem', 'Flurry', n => `Your first Attack each fight hits ${n} more time${n > 1 ? 's' : ''}`);
try { if(typeof GEM_PDICON_1211 !== 'undefined') STATUS.pdflurrygem.icon = GEM_PDICON_1211.flurrygem; } catch(e){}
{ const _pc = playCardInner; playCardInner = async function(h, i, target){
    const c = h && h.hand ? h.hand[i] : null; let mark = false;
    try { if(c && !PREVIEW && gm3InFight() && gm3Deck(h, 'flurrygem') && gm4FlOk(stats({...c, gems:[]})) && h.gm4Uf !== (S.fight || 0)){ mark = true; h._gm4f = c.id; } } catch(e){}
    try { return await _pc.apply(this, arguments); }
    finally { if(mark){ delete h._gm4f; h.gm4Uf = S.fight || 0; } } }; }
GLOSS_STATUS.push(['pdFlurryIcon', 'Flurry', 'Gem effect. The Attack hits one more time (Prismatic two). It no longer counts as a single-hit Attack, so gems that work double on single-hit Attacks work normally. Status effects of the card apply per hit.']);
try { KW_SCAN = null; } catch(e){}
