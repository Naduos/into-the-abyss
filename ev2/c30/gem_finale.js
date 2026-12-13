/* ===== Finale-Edelstein (09.12., ab Rare) =====
   Ist die Karte die LETZTE im Zug gespielte Karte des Helden (beim Zugende ermittelt, h.finLast), bekommt der Held im naechsten Zug:
   Rare: 1 Karte mehr ziehen. Epic: dazu +1 Energie. Legendary: dazu 10 Block. Prismatic: 2 Karten mehr (statt 1), +1 Energie, 10 Block.
   Mehrere Finale-Edelsteine auf der letzten Karte addieren sich. Vorgemerkt wird im Statussymbol "Finale" (n = Extrakarten; Energie/Block in h.finEn/h.finBlk),
   eingeloest im Zugbeginn (krTurnStart): Extrakarten ueber h.sgDrawBonus (wird beim Ziehen in startTeamTurn gelesen), Energie, Block.
   Prismatic-Deckeffekt: Zug mit 0 Energie beenden: 5 Block pro Kopie (max. 3). */
const gm3FinV = t => ({draw:t >= 6 ? 2 : 1, en:t >= 4 ? 1 : 0, blk:t >= 5 ? 10 : 0});
const gm3FinSum = gems => gems.reduce((a, g) => { const v = gm3FinV(g.tier); a.draw += v.draw; a.en += v.en; a.blk += v.blk; return a; }, {draw:0, en:0, blk:0});
const gm3FinShort = v => { const B = n => `<b class="up">${n}</b>`;   // class up -> gem_yellow.js faerbt die Zahlen gelb (Zeile existiert nur mit Gem); Summe aller Finale-Gems
  return '+' + B(v.draw) + ' card' + (v.draw > 1 ? 's' : '') + (v.en ? `, +${B(v.en)} Energy` : '') + (v.blk ? `, +${B(v.blk)} Block` : ''); };   // knapp fuer die Kartenzeile
const gm3FinText = v => { const L = [`draw ${v.draw} more card${v.draw > 1 ? 's' : ''}`]; if(v.en) L.push(`${v.en} Energy`); if(v.blk) L.push(`${v.blk} Block`);
  const g = L.slice(1); return L[0] + (g.length ? ' and gain ' + (g.length > 1 ? g.join(' and ') : g[0]) : ''); };
GEM_TYPES.finalegem = {name:'Finale', minTier:3, noFleet:true, prism:true, color:(typeof GEM_COL_1209 !== 'undefined' ? GEM_COL_1209.finalegem : '#3550e0'), adj:'Final',
  fx:t => `If this is the last card you play in a turn: next turn ${gm3FinText(gm3FinV(t))}`};
if(!GEM_ORDER.includes('finalegem')) GEM_ORDER.push('finalegem');
try { PUNCH_DEAD_GEMS.finalegem = 'Never played: Finale does nothing'; } catch(e){}
gm3Pd('finalegem', 'Finale', n => `End your turn with 0 Energy: gain ${5 * n} Block`);

GLOSS_STATUS.push(['finaleBonusIcon', 'Finale', 'Applies only if the card is the last one you play this turn (checked when the turn ends). Next turn you get its bonus: extra cards, Energy and Block. The icon shows what is waiting.']);
STATUS.finale = {icon:'finaleBonusIcon', locked:true, tip:(n, u) => `Finale: next turn draw ${n} more card${n > 1 ? 's' : ''}${u && u.finEn ? `, gain ${u.finEn} Energy` : ''}${u && u.finBlk ? `, gain ${u.finBlk} Block` : ''}.`};
STATUS_LABEL.finale = 'Finale';
try { LOCKED_BUFFS.add('finale'); } catch(e){}
try { if(typeof RADIUS_NO_BUFF !== 'undefined') RADIUS_NO_BUFF.add('finale'); } catch(e){}
try { KW_SCAN = null; } catch(e){}

/* letzte gespielte Karte merken (nur echte Spielzuege, nicht Vorschau) */
{ const _pc = playCardInner; playCardInner = async function(h, i, target){
    const c = h && h.hand ? h.hand[i] : null, before = h ? (h.cardsTurn || 0) : 0;
    const fin = c ? gm3Gems(c, 'finalegem') : [];
    const r = await _pc.apply(this, arguments);
    try { if(!PREVIEW && h && (h.cardsTurn || 0) > before) h.finLast = fin.length ? gm3FinSum(fin) : null; } catch(e){ console.error(e); }
    return r; }; }
/* Zugende: Deckeffekt (0 Energie) und Vormerken */
{ const _fh = finishHeroTurn; finishHeroTurn = async function(h){
    try { if(h && !h.dead && !PREVIEW){
      const n = gm3Deck(h, 'finalegem');
      if(n && (h.energy || 0) === 0){ gainBlock(h, 5 * n); updateUnit(h); }
      const L = h.finLast; h.finLast = null;
      if(L && L.draw){ h.status.finale = L.draw; h.finEn = L.en; h.finBlk = L.blk; updateUnit(h); }
    } } catch(e){ console.error(e); }
    return _fh.apply(this, arguments); }; }
/* Zugbeginn: vorgemerkten Bonus einloesen (nach sgDrawBonus-Reset der Soulforger-Fassung, vor dem Ziehen in startTeamTurn) */
{ const _ks = krTurnStart; krTurnStart = function(h){
    const r = _ks.apply(this, arguments);
    try { if(h && h.hero !== false && h.status && !PREVIEW){
      h.finLast = null;
      if(S.round === 1){ delete h.status.finale; h.finEn = 0; h.finBlk = 0; }
      else if(h.status.finale && !h.dead){
        h.sgDrawBonus = (h.sgDrawBonus || 0) + h.status.finale;
        if(h.finEn){ h.energy = Math.min(MAX_SAVED_ENERGY, h.energy + h.finEn); floatText(h, `Finale +${h.finEn} Energy`, 'blk'); }
        if(h.finBlk) gainBlock(h, h.finBlk);
        delete h.status.finale; h.finEn = 0; h.finBlk = 0; updateUnit(h);
      } } } catch(e){ console.error(e); }
    return r; }; }
/* Kartentext: bedingte Zeile unten (bleibt grau, ob die Karte die letzte ist, weiss erst das Zugende) */
{ const _dp = m2DescPost; m2DescPost = function(c, s, d, L){
    _dp.apply(this, arguments);
    const fg = gm3Gems(c, 'finalegem'); if(!fg.length) return;
    L.push(cnd(false, `Finale: next turn ${gm3FinShort(gm3FinSum(fg))}.`));
  }; }
