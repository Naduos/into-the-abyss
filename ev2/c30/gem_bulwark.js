/* ===== Bulwark-Edelstein (09.12., NUR Block-Karten, ab Rare) =====
   Nach dem Ausspielen behaelt der Held zu Beginn seines naechsten Zuges Rare 40 % / Epic 60 % / Legendary 80 % / Prismatic 100 % seines Blocks
   (statt ihn zu verlieren). Mehrere Quellen: der hoechste Wert gilt (kein Addieren). Der Block verfaellt in startRound ('h.block = 0', direkt davor laeuft plCounter):
   dort wird der Wert vorgemerkt (h.gmBwkKeep, Block nach dem Gegnerzug), in krTurnStart wieder aufgeschlagen (ohne Block-Modifikatoren, nur Behalten).
   Statussymbol gmBwk zeigt den vorgemerkten Prozentwert (Status heisst intern gmBwk, weil 'bulwark' der Gegner-Schadensabzug ist).
   Prismatic-Deckeffekt: zu Zugbeginn 10 % des Blocks behalten (pro Kopie, max. 3); mit dem Kartenwert gilt der hoehere. */
const gmBwkPct = t => ({3:40, 4:60, 5:80, 6:100})[t] || 40;
GEM_TYPES.bulwarkgem = {name:'Bulwark', minTier:3, noFleet:true, prism:true, color:gmCol('bulwarkgem', '#7a8cb8'), adj:'Bastioned',
  fx:t => `Block cards only. After playing the card, keep ${gmBwkPct(t)}% of your Block at the start of your next turn`};
if(!GEM_ORDER.includes('bulwarkgem')) GEM_ORDER.push('bulwarkgem');
try { PUNCH_DEAD_GEMS.bulwarkgem = 'Never played: Bulwark does nothing'; } catch(e){}
gm3Pd('bulwarkgem', 'Bulwark', n => `Keep ${10 * n}% of your Block at the start of your turn`);
gmPdIc('bulwarkgem');

{ const _cs = canSocket; canSocket = function(c, g){
    const r = _cs.apply(this, arguments); if(r || !c || !g || g.rune || g.type !== 'bulwarkgem') return r;
    const d = cardD(c); return d && d.type === 'block' ? '' : 'Block cards only'; }; }

STATUS.gmBwk = {icon:(typeof SVG !== 'undefined' && SVG.bulwarkIcon) ? 'bulwarkIcon' : 'roleGuardIcon', show:n => n + '%', tip:n => `Bulwark: you keep ${n}% of your Block at the start of your next turn.`};
STATUS_LABEL.gmBwk = 'Bulwark';
try { RADIUS_NO_BUFF.add('gmBwk'); } catch(e){}

/* Ausspielen: Prozentwert vormerken (nur echte Zuege) */
{ const _pc = playCardInner; playCardInner = async function(h, i, target){
    const c = h && h.hand ? h.hand[i] : null, bg = c ? gm3Gems(c, 'bulwarkgem') : [], before = h ? (h.cardsTurn || 0) : 0;
    const r = await _pc.apply(this, arguments);
    try { if(!PREVIEW && h && !h.dead && bg.length && (h.cardsTurn || 0) > before){
      const p = Math.max(...bg.map(g => gmBwkPct(g.tier)));
      if(p > (h.status.gmBwk || 0)){ h.status.gmBwk = p; updateUnit(h); } }
    } catch(e){ console.error(e); }
    return r; }; }
/* vor dem Block-Verfall merken */
{ const _pl = plCounter; plCounter = function(h){
    try { if(h && !h.dead && !PREVIEW){
      const p = Math.max(h.status.gmBwk || 0, Math.min(100, 10 * gm3Deck(h, 'bulwarkgem')));
      h.gmBwkKeep = p > 0 ? Math.floor((h.block || 0) * p / 100) : 0; delete h.status.gmBwk; } } catch(e){ console.error(e); }
    return _pl.apply(this, arguments); }; }
/* Zugbeginn: aufschlagen */
{ const _ks = krTurnStart; krTurnStart = function(h){
    const r = _ks.apply(this, arguments);
    try { if(h && h.hero !== false && !PREVIEW){
      const k = h.gmBwkKeep || 0; h.gmBwkKeep = 0;
      if(k > 0 && !h.dead && S.round > 1){ h.block = (h.block || 0) + k; try { retrigger(h.el, 'shield'); } catch(e){} floatText(h, '+' + k + ' Block', 'blk'); updateUnit(h); }
    } } catch(e){ console.error(e); }
    return r; }; }
{ const _fs = krFightStart; krFightStart = function(h){ const r = _fs.apply(this, arguments); try { if(h){ h.gmBwkKeep = 0; delete h.status.gmBwk; } } catch(e){} return r; }; }
{ const _ss = stateStr; stateStr = function(){ let t = _ss.apply(this, arguments); try { for(const h of heroList()) t += `|bw${h.id}:${h.status.gmBwk || 0}:${h.gmBwkKeep || 0}`; } catch(e){} return t; }; }

{ const _dp = m2DescPost; m2DescPost = function(c, s, d, L){
    _dp.apply(this, arguments);
    const bg = gm3Gems(c, 'bulwarkgem'); if(!bg.length) return;
    L.push(`Bulwark: keep ${Math.max(...bg.map(g => gmBwkPct(g.tier)))}% of your Block next turn.`);
  }; }
GLOSS_STATUS.push(['pdBulwarkIcon', 'Bulwark (gem)', 'Block cards only. After you play the card, you keep a percentage of your Block at the start of your next turn instead of losing all of it. The highest value counts. The status shows the percentage that is waiting.']);
try { KW_TERMS['Bulwark (gem)'] = ['Bulwark']; KW_SCAN = null; } catch(e){}
