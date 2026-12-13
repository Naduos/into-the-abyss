/* ===== Overture-Edelstein (09.12., NUR Power-Karten, ab Legendary) =====
   Die Karte liegt zu Kampfbeginn auf der Starthand (nach dem normalen Ziehen aus dem Nachziehstapel zusaetzlich auf die Hand gelegt, sofern nicht schon gezogen; MAX_HAND bleibt gewahrt)
   und kostet im ersten Zug 1 weniger (Prismatic 2 weniger, mindestens 0). Mehrere Overture-Powers: alle kommen auf die Hand.
   Prismatic-Deckeffekt: im ersten Zug jedes Kampfs 1 Karte mehr ziehen (pro Kopie, max. 3). Wie Finale ueber h.sgDrawBonus.
   Gemeinsamer Helfer gmCol (Farbe aus gem_icons_1209b.js, sonst Ersatz) steht hier und gilt fuer die Module gem_echo/bulwark/warding/secondwind/stoneskin. */
const gmCol = (k, fb) => { try { return (typeof GEM_COL_1209B !== 'undefined' && GEM_COL_1209B[k]) || (typeof GEM_COL_1209 !== 'undefined' && GEM_COL_1209[k]) || fb; } catch(e){ return fb; } };
const gmPdIc = k => { try { if(typeof GEM_PDICON_1209B !== 'undefined' && GEM_PDICON_1209B[k] && STATUS['pd' + k]) STATUS['pd' + k].icon = GEM_PDICON_1209B[k]; } catch(e){} };
const gmS = n => n === 1 ? '' : 's';
const gmOvRed = t => t >= 6 ? 2 : 1;
GEM_TYPES.overturegem = {name:'Overture', minTier:5, noFleet:true, prism:true, color:gmCol('overturegem', '#e8a21a'), adj:'Heralding',
  fx:t => `Power cards only. Starts in your hand at the beginning of each fight and costs ${gmOvRed(t)} less on the first turn`};
if(!GEM_ORDER.includes('overturegem')) GEM_ORDER.push('overturegem');
try { PUNCH_DEAD_GEMS.overturegem = 'Never played: Overture does nothing'; } catch(e){}
gm3Pd('overturegem', 'Overture', n => `Draw ${n} more card${gmS(n)} on the first turn of each fight`);
gmPdIc('overturegem');

{ const _cs = canSocket; canSocket = function(c, g){
    const r = _cs.apply(this, arguments); if(r || !c || !g || g.rune || g.type !== 'overturegem') return r;
    const d = cardD(c); return d && d.type === 'buff' ? '' : 'Power cards only'; }; }

/* Kosten im ersten Zug (nur Karte auf der Hand eines Helden, Runde 1) */
{ const _st = stats; stats = function(c){ const s = _st.apply(this, arguments);
    try { if(c && s && !c.rune && c.gems && c.gems.length && typeof s.cost === 'number' && gm3InFight() && S.round === 1){
      const og = gm3Gems(c, 'overturegem');
      if(og.length){ const h = gm3Hero(c); if(h && (h.hand || []).some(x => x.id === c.id)) s.cost = Math.max(0, s.cost - og.reduce((t, g) => t + gmOvRed(g.tier), 0)); }
    } } catch(e){ console.error(e); }
    return s; }; }

/* Zugbeginn Runde 1: Deckeffekt (Extrakarten ueber sgDrawBonus, nach dessen Zuruecksetzen, vor dem Ziehen) */
{ const _ks = krTurnStart; krTurnStart = function(h){
    const r = _ks.apply(this, arguments);
    try { if(h && h.hero !== false && !h.dead && !PREVIEW && S.round === 1){ const n = gm3Deck(h, 'overturegem'); if(n) h.sgDrawBonus = (h.sgDrawBonus || 0) + n; } } catch(e){ console.error(e); }
    return r; }; }
/* nach dem Starthand-Ziehen (m2AfterDraw laeuft in startTeamTurn danach): Overture-Karten, die nicht von selbst gezogen wurden, kommen zusaetzlich aus dem Nachziehstapel auf die Hand */
{ const _ad = m2AfterDraw; m2AfterDraw = function(){
    const r = _ad.apply(this, arguments);
    try { if(S.round === 1 && !PREVIEW) for(const h of living()){
      if(h.turnDone) continue; let moved = false;
      for(const c of (h.draw || []).filter(x => gm3Gems(x, 'overturegem').length)){ if((h.hand || []).length >= MAX_HAND) break; h.draw.splice(h.draw.indexOf(c), 1); h.hand.push(c); moved = true; }
      if(moved){ try { renderHand(); } catch(e){} updateUnit(h); } } } catch(e){ console.error(e); }
    return r; }; }

/* Kartentext */
{ const _dp = m2DescPost; m2DescPost = function(c, s, d, L){
    _dp.apply(this, arguments);
    const og = gm3Gems(c, 'overturegem'); if(!og.length) return;
    const red = og.reduce((t, g) => t + gmOvRed(g.tier), 0);
    L.push(cnd(!!(gm3InFight() && S.round === 1), `Overture: starts in hand, costs <b class="up">${red}</b> less on turn 1.`));
  }; }
GLOSS_STATUS.push(['pdOvertureIcon', 'Overture', 'Power cards only. The card starts in your hand at the beginning of each fight (in addition to your normal hand) and costs less on the first turn.']);
try { KW_SCAN = null; } catch(e){}
