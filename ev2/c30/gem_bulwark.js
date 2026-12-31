/* ===== Bulwark-Edelstein (09.12., NUR Block-Karten, ab Rare) =====
   Nach dem Ausspielen behaelt der Held zu Beginn seines naechsten Zuges Rare 40 % / Epic 50 % / Legendary 60 % / Prismatic 70 % (Nutzer 09.12.) seines Blocks
   (statt ihn zu verlieren). Mehrere Quellen: der hoechste Wert gilt (kein Addieren). Der Block verfaellt in startRound ('h.block = 0', direkt davor laeuft plCounter):
   dort wird der Wert vorgemerkt (h.gmBwkKeep, Block nach dem Gegnerzug), in krTurnStart wieder aufgeschlagen (ohne Block-Modifikatoren, nur Behalten).
   Statussymbol gmBwk zeigt den vorgemerkten Prozentwert (Status heisst intern gmBwk, weil 'bulwark' der Gegner-Schadensabzug ist).
   Prismatic-Deckeffekt: zu Zugbeginn 10 % des Blocks behalten (pro Kopie, max. 3); mit dem Kartenwert gilt der hoehere. */
const gmBwkPct = t => ({3:40, 4:50, 5:60, 6:70})[t] || 40;
GEM_TYPES.bulwarkgem = {name:'Bulwark', minTier:3, noFleet:true, prism:true, color:gmCol('bulwarkgem', '#7a8cb8'), adj:'Bastioned',
  fx:t => `Block cards only. Every hero who gains Block from this card keeps ${gmBwkPct(t)}% Block at the start of the next turn`};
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

/* Karten, die mehreren Helden Block geben (Text "ALL heroes"); Rest per Block-Differenz zur Laufzeit */
const GM_BWK_PARTY = ['sgcrowdsurf'], GM_BWK_SELF = ['sb_kindredshield', 'ra_mirrorshard'];   // SELF: Karte gibt Ziel UND Spieler Block, beide behalten
const gmBwkParty = c => { try { const d = cardD(c); return !!(d && (d.blockAll || GM_BWK_PARTY.includes(c.key))); } catch(e){ return false; } };
/* Ausspielen: Prozentwert vormerken (nur echte Zuege) */
{ const _pc = playCardInner; playCardInner = async function(h, i, target){
    const c = h && h.hand ? h.hand[i] : null, bg = c ? gm3Gems(c, 'bulwarkgem') : [], before = h ? (h.cardsTurn || 0) : 0;
    const bl0 = {}; try { if(bg.length) for(const id in S.heroes) bl0[id] = S.heroes[id].block || 0; } catch(e){}
    const dd0 = c ? cardD(c) : null, party = gmBwkParty(c), ziel = bg.length && dd0 && !party && target && target.hero && heroTargetable(dd0, c) ? target : null,   // 31.12. (Nutzer): auf einen Helden gespielt gilt Bulwark nur ihm, nicht dem Spieler (vorher bei 36 Karten beiden)
      selfAlso = !ziel && !(dd0 && (dd0.allyTarget || dd0.blockAll || party)), nurZiel = !!(ziel && ziel !== h && !GM_BWK_SELF.includes(c.key));
    const r = await _pc.apply(this, arguments);
    try { if(!PREVIEW && h && !h.dead && bg.length && (h.cardsTurn || 0) > before){
      const p = Math.max(...bg.map(g => gmBwkPct(g.tier)));
      const rec = [];
      if(selfAlso) rec.push(h); if(ziel && !ziel.dead) rec.push(ziel);
      for(const id in S.heroes){ const o = S.heroes[id]; if(o && !(nurZiel && o === h) && !o.dead && o.hero !== false && (o.block || 0) > (bl0[id] || 0) && !rec.includes(o)) rec.push(o); }
      for(const o of rec) if(p > (o.status.gmBwk || 0)){ o.status.gmBwk = p; updateUnit(o); } }
    } catch(e){ console.error(e); }
    return r; }; }
/* vor dem Block-Verfall merken */
{ const _pl = plCounter; plCounter = function(h){
    try { if(h && !h.dead && !PREVIEW){
      const p = Math.max(h.status.gmBwk || 0, Math.min(100, 10 * gm3Deck(h, 'bulwarkgem')));
      h.gmBwkKeep = p > 0 ? Math.floor((h.block || 0) * p / 100) : 0; delete h.status.gmBwk; } } catch(e){ console.error(e); }
    return _pl.apply(this, arguments); }; }
/* Zugbeginn: aufschlagen (13.12.: ohne Schwebetext, nur Schild-Effekt und Block-Zahl, Nutzer) */
{ const _ks = krTurnStart; krTurnStart = function(h){
    const r = _ks.apply(this, arguments);
    try { if(h && h.hero !== false && !PREVIEW){
      const k = h.gmBwkKeep || 0; h.gmBwkKeep = 0;
      if(k > 0 && !h.dead && S.round > 1){ h.block = (h.block || 0) + k; try { retrigger(h.el, 'shield'); } catch(e){} updateUnit(h); }
    } } catch(e){ console.error(e); }
    return r; }; }
{ const _fs = krFightStart; krFightStart = function(h){ const r = _fs.apply(this, arguments); try { if(h){ h.gmBwkKeep = 0; delete h.status.gmBwk; } } catch(e){} return r; }; }
// kein stateStr-Feld: gmBwk wird erst nach dem await des Ausspielens gesetzt (zeitlich versetzte Hashes sonst moeglich)

{ const _dp = m2DescPost; m2DescPost = function(c, s, d, L){
    _dp.apply(this, arguments);
    const bg = gm3Gems(c, 'bulwarkgem'); if(!bg.length) return;
    const dq = cardD(c), pc = Math.max(...bg.map(g => gmBwkPct(g.tier)));
    L.push(gmBwkParty(c) ? `Bulwark: ALL heroes keep ${pc}% of their Block next turn.` : dq && (dq.allyTarget || heroTargetable(dq, c)) ? (GM_BWK_SELF.includes(c.key) ? `Bulwark: you and the hero keep ${pc}% Block next turn.` : `Bulwark: the hero keeps ${pc}% Block next turn.`) : `Bulwark: keep ${pc}% of your Block next turn.`);
  }; }
GLOSS_STATUS.push(['pdBulwarkIcon', 'Bulwark (gem)', 'Block cards only. After you play the card, the hero who gains the Block keeps a percentage of it at the start of the next turn instead of losing all of it. If you play it on a teammate, only the teammate gets Bulwark. The highest value counts. The status shows the percentage that is waiting.']);
try { KW_TERMS['Bulwark (gem)'] = ['Bulwark']; KW_SCAN = null; } catch(e){}
