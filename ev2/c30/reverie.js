/* ===== Dreamweaver: Reverie (02.12.) – Traum-Echos =====
   Reverie-Karten legen am Zugende eine Warteschlange an (h.dwRev); am Anfang des nächsten eigenen Zuges, nach dem Ziehen, landet je eine Dreamcopy auf der Hand:
   gleiche Karte (Upgrade, Foil, ALLE Edelsteine), Kosten 0, Vanish, verblasst am Zugende. Jede gespielte Dreamcopy gibt 1 Lucidity (max 10, ganzer Kampf).
   Heldenzustand (alles deterministisch, Teil des Aktions-Logs / Replay):
     h.dwRev     = [{key, up, foil, gems, rev}]  wartende Kopien
     h.dwLucid   = Lucidity,  h.dwPact = Karten, die durch Dreamers' Pact noch Reverie bekommen
     h.dwPlayed  = Karten dieses Zuges (ohne Power, Vanish, Dreamcopies) für Remember This / Relive the Moment
   Statussymbole (abgeleitet in updateUnit): dwLucid, dwReverie, dwPact. Buffs (echt, stapeln durch Addieren): dwDreamIn, dwLDreamer.
   ax: dwRev (Reverie), dwNow (Kopie sofort bei 7+ Dream), dwPer (Schaden pro Lucidity), dwMax, dwN (Pakt-Karten). */
const DW_CAP = 10;
Object.assign(SVG, DW_ICONS);
GLOSS_STATUS.push(
  ['dwReverieIcon', 'Reverie', 'At the start of your next turn, a Dreamcopy of this card is added to your hand. ' + 'Po' + 'wer cards and cards with Vanish never gain Reverie.'],
  ['dwCopyIcon', 'Dreamcopy', 'A copy from your dreams with the same upgrade, Foil and gems: costs 0 and has Vanish. Fades at the end of the turn if not played. Playing it gives 1 Lucidity.'],
  ['dwLucidIcon', 'Lucidity', 'Gained whenever you play a Dreamcopy (max 10). Lasts the whole fight. Some cards spend it.']);
Object.assign(KW_TERMS, {'Dreamcopy':['Dreamcopies', 'Dreamcopy']});
try { KW_SCAN = null; } catch(e){}
Object.assign(STATUS, {
  dwLucid:{icon:'dwLucidIcon', tip:n => `Lucidity ${n} (max ${DW_CAP}): gained whenever you play a Dreamcopy. Lasts the whole fight. Some cards spend it.`},
  dwReverie:{icon:'dwReverieIcon', tip:n => `Reverie ${n}: at the start of your next turn, Dreamcopies of ${n} card${n > 1 ? 's' : ''} are added to your hand.`},
  dwPact:{icon:'dwPactIcon', tip:n => `Dreamers' Pact ${n}: the next card${n > 1 ? 's' : ''} this hero plays gain${n > 1 ? '' : 's'} Reverie.`},
  dwDreamIn:{icon:'dwDreamInIcon', tip:n => `Dream Within a Dream (buff): whenever you play a Dreamcopy, deal ${n} damage to a random enemy and gain ${n} Block.`},
  dwLDreamer:{icon:'dwLDreamerIcon', tip:n => `Lucid Dreamer (buff): whenever you play a Dreamcopy, draw ${n} card${n > 1 ? 's' : ''}.`},
});
Object.assign(STATUS_LABEL, {dwLucid:'Lucidity', dwReverie:'Reverie', dwPact:"Dreamers' Pact", dwDreamIn:'Dream Within a Dream', dwLDreamer:'Lucid Dreamer'});
for(const k in DW_ARTS){ CARD_ART[k] = DW_ARTS[k]; SVG['card_' + k] = `<svg width="54" height="54" viewBox="0 0 54 54">${DW_ARTS[k]}</svg>`; }
{ const st = document.createElement('style');
  st.textContent = `.card.dwcopy{opacity:.82;outline:2px dashed #c8a8ff;outline-offset:-3px;box-shadow:0 0 14px #9a6aff,inset 0 0 18px #b48aff55}
.card .dwcmark{position:absolute;right:3px;top:3px;width:22px;height:22px;z-index:6;pointer-events:none;filter:drop-shadow(0 0 3px #b48aff)}`;
  document.head.appendChild(st); }

/* ---------- Karten ---------- */
const DW_RV = 'Reverie.';
const DW_RVT = (s, x, b, c) => c && c.dwCopy ? [] : [DW_RV];
c3Add({
  dw2_afterimage:{name:'Afterimage', rarity:'common', cost:1, type:'attack', dmg:4, ax:{dwRev:1}, up:{dmg:2}, upText:'+2 damage', c3kw:['Reverie'], c3txt:DW_RVT},
  dw2_hazyshelter:{name:'Hazy Shelter', rarity:'common', cost:1, type:'block', block:5, ax:{dwRev:1}, up:{block:2}, upText:'+2 Block', c3kw:['Reverie'], c3txt:DW_RVT},
  dw2_dejavu:{name:'Déjà Vu', rarity:'common', cost:1, type:'skill', draw:1, ax:{dwRev:1}, up:{dream:1}, upText:'Apply 1 Dream', c3kw:['Reverie', 'Dream (Dreamweaver)'], c3txt:DW_RVT},
  dw2_lucidstrike:{name:'Lucid Strike', rarity:'uncommon', cost:1, type:'attack', dmg:4, ax:{dwPer:1}, up:{dmg:2}, upText:'+2 damage', c3kw:['Lucidity'],
    c3txt:(s, x, b) => [`+${C3V(x, b, 'dwPer')} damage per Lucidity.`]},
  dw2_rememberthis:{name:'Remember This', rarity:'uncommon', cost:3, type:'skill', draw:1, ax:{c3:'dwRemember'}, up:{cost:-1}, upText:'Costs 2', c3kw:['Reverie'],
    c3txt:() => ['The last card you played this turn gains Reverie.']},
  dw2_phantomblades:{name:'Phantom Blades', rarity:'uncommon', cost:2, type:'attack', dmg:5, hits:2, ax:{dwRev:1}, up:{dmg:1}, upText:'+1 damage per hit', c3kw:['Reverie'], c3txt:DW_RVT},
  dw2_dreamwithin:{name:'Dream Within a Dream', rarity:'rare', cost:2, type:'buff', buff:{key:'dwDreamIn', n:3}, buffText:'Whenever you play a Dreamcopy, deal 3 damage to a random enemy and gain 3 Block.', up:{buffN:1}, upText:'+1 damage and Block', c3kw:['Dreamcopy']},
  dw2_rudeawakening:{name:'Rude Awakening', rarity:'rare', cost:2, type:'attack', dmg:6, ax:{c3:'dwRude', dwPer:3}, up:{dmg:3}, upText:'+3 damage', c3kw:['Lucidity'],
    c3txt:(s, x, b) => [`+${C3V(x, b, 'dwPer')} damage per Lucidity.`, 'Spend all Lucidity.']},
  dw2_recurring:{name:'Recurring Nightmare', rarity:'rare', cost:2, type:'attack', dmg:8, dream:2, ax:{dwRev:1, dwNow:1}, up:{dmg:2, dream:1}, upText:'+2 damage, +1 Dream', c3kw:['Reverie', 'Dreamcopy', 'Dream (Dreamweaver)'],
    c3txt:(s, x, b, c) => c && c.dwCopy ? [] : [DW_RV, C3K(c3Live() ? alive().some(e => (e.status.dream || 0) >= 7) : null, 'If the target has 7+ Dream: add the Dreamcopy now.')]},
  dw2_relive:{name:'Relive the Moment', rarity:'epic', cost:3, type:'skill', exhaust:true, ax:{c3:'dwRelive'}, up:{cost:-1}, upText:'Costs 2', c3kw:['Dreamcopy'],
    c3txt:() => ['Add Dreamcopies of the last 2 cards you played this turn to your hand.']},
  dw2_luciddreamer:{name:'Lucid Dreamer', rarity:'epic', cost:3, type:'buff', buff:{key:'dwLDreamer', n:1}, buffText:'Whenever you play a Dreamcopy, draw 1 card.', up:{cost:-1}, upText:'Costs 2', c3kw:['Dreamcopy', 'Lucidity']},
  dw2_nightmareloop:{name:'Nightmare Loop', rarity:'epic', cost:3, type:'attack', aoe:true, dmg:10, ax:{dwRev:1}, up:{dmg:2}, upText:'+2 damage', c3kw:['Reverie'], c3txt:DW_RVT},
  dw2_awakenedmind:{name:'Awakened Mind', rarity:'legendary', cost:0, type:'skill', exhaust:true, ax:{c3:'dwAwake', dwMax:6}, up:{ax:{dwMax:2}}, upText:'Spend up to 8', c3kw:['Lucidity'],
    c3txt:(s, x, b) => [`Spend up to ${C3V(x, b, 'dwMax')} Lucidity. Per 2: +1 Energy, draw 1 card.`]},
  dw2_dreamerspact:{name:"Dreamers' Pact", rarity:'legendary', cost:2, type:'skill', exhaust:true, ax:{c3:'dwPact', dwN:1}, up:{cost:-1}, upText:'Costs 1', c3kw:['Reverie'],
    c3txt:(s, x, b) => [x.dwN > 1 ? `The next ${C3V(x, b, 'dwN')} cards of every hero gain Reverie.` : "Every hero's next card gains Reverie."]},
}, 'eldritch', 'dreamweaver');
FOIL_FIELDS.ax.push('dwPer', 'dwN');

/* Foil: Déjà Vu wird billiger (kostet 0) statt mehr Karten; Foil+Upgrade: Dream ×1,5 bleibt, Kosten 0 */
{ const _af = applyFoil; applyFoil = function(s, d){
    if(s.ax && s.ax.dwRev && d && d.name === 'Déjà Vu'){ const dr = s.draw; const r = _af.call(this, s, d); s.draw = dr; s.cost = 0; s.foilCost = true; delete s.foilDraw; return r; }
    return _af.apply(this, arguments); }; }

/* Werte: Lucid Strike / Rude Awakening +Schaden pro Lucidity (live auf der Hand) */
{ const _st = stats; stats = function(c){
    const s = _st.apply(this, arguments);
    try { const x = s.ax;
      if(x && x.dwPer && s.dmg > 0 && inCombat()){ const o = c3Owner(c); const L = o ? (o.dwLucid || 0) : 0; if(L) s.dmg += x.dwPer * L; }
    } catch(e){}
    return s; }; }

/* Text der Powers aus dem echten Wert (Foil/Upgrade/Stapeln) */
{ const _cd = cardDesc; cardDesc = function(c){
    let out = _cd.apply(this, arguments);
    try { const d = c && CARDS[c.key], k = d && d.buff && d.buff.key;
      if(k === 'dwDreamIn' || k === 'dwLDreamer'){
        const n = stats(c).buff.n, N = n !== d.buff.n ? `<b class="up">${n}</b>` : `${n}`;
        const NUM = '(?:<[^>]+>)*\\d+(?:<\\/[^>]+>)*';
        if(k === 'dwDreamIn') out = out.replace(new RegExp('(deal )' + NUM + '( damage to a random enemy and gain )' + NUM), (m, a, b) => a + N + b + N);
        else out = out.replace(new RegExp('(draw )' + NUM + '( cards?)'), (m, a) => a + N + ` card${n > 1 ? 's' : ''}`);
      } } catch(e){}
    return out; }; }

/* Dreamcopy-Karte: Optik + Hover-Begriff */
{ const _mc = makeCard; makeCard = function(c){ const el = _mc.apply(this, arguments);
    try { if(c && c.dwCopy){ el.classList.add('dwcopy'); el.insertAdjacentHTML('beforeend', `<div class="dwcmark">${SVG.dwCopyIcon.replace('width="22" height="22"', 'width="22" height="22"')}</div>`); } } catch(e){}
    return el; }; }
{ const _kw = krKeywords; krKeywords = function(c, s, d, add){ const r = _kw.apply(this, arguments); try { if(c && c.dwCopy) add('Dreamcopy'); } catch(e){} return r; }; }

/* ---------- Zustand ---------- */
const dwEntry = c => ({key:c.key, up:!!c.upgraded, foil:!!c.foil, gems:(c.gems || []).map(g => ({...g}))});
function dwMakeCopy(e){ const c = {...newCard(e.key), tmp:true, dwCopy:true}; if(e.up) c.upgraded = true; if(e.foil) c.foil = true; c.gems = (e.gems || []).map(g => ({...g})); return c; }
function dwAddCopies(h, list){
  let n = 0; const ids = [];
  for(const e of list){ if(h.hand.length >= MAX_HAND) break; const c = dwMakeCopy(e); h.hand.push(c); ids.push(c.id); n++; }
  if(n && !PREVIEW){ try { AX.flash(h, '#b47cff', {b:1.25}); } catch(e){} if(S.active === h.id) renderHand(ids); else updateUnit(h); }
  return n;
}
function dwFade(h){ if(h && h.hand && h.hand.some(c => c.dwCopy)){ h.hand = h.hand.filter(c => !c.dwCopy); if(!PREVIEW) try { renderHand(); } catch(e){} } }
{ const _fs = krFightStart; krFightStart = function(h){ const r = _fs.apply(this, arguments); h.dwRev = []; h.dwLucid = 0; h.dwPact = 0; h.dwPlayed = []; return r; }; }
{ const _ts = krTurnStart; krTurnStart = function(h){ const r = _ts.apply(this, arguments); h.dwPlayed = []; return r; }; }
{ const _ad = m2AfterDraw; m2AfterDraw = function(){
    const r = _ad.apply(this, arguments);
    try { for(const h of living()){ if(h.turnDone || !h.dwRev || !h.dwRev.length) continue; const q = h.dwRev; h.dwRev = []; dwAddCopies(h, q); updateUnit(h); } } catch(e){ console.error(e); }
    return r; }; }
{ const _f = finishHeroTurn; finishHeroTurn = async function(h){ try { dwFade(h); } catch(e){} return _f.apply(this, arguments); }; }
{ const _e = enemyTurn; enemyTurn = async function(){ try { if(!PREVIEW) for(const h of heroList()) dwFade(h); } catch(e){} return _e.apply(this, arguments); }; }
/* abgeleitete Statussymbole */
{ const _uu = updateUnit; updateUnit = function(u){
    try { if(!PREVIEW && u && u.hero && u.status){ const set = (k, v) => { if(v) u.status[k] = v; else delete u.status[k]; };
      set('dwLucid', u.dwLucid || 0); set('dwReverie', (u.dwRev || []).length); set('dwPact', u.dwPact || 0); } } catch(e){}
    return _uu.apply(this, arguments); }; }
/* Prüfwert: Reverie-Zustand gehört dazu (Koop-Desync wird erkannt) */
{ const _ss = stateStr; stateStr = function(){ let t = _ss.apply(this, arguments);
    try { for(const h of heroList()) t += `|dw${h.id}:${h.dwLucid || 0}:${h.dwPact || 0}:${(h.dwRev || []).map(e => e.key + (e.up ? '+' : '') + (e.foil ? 'f' : '')).join(',')}:${(h.hand || []).filter(c => c.dwCopy).length}`; } catch(e){}
    return t; }; }

/* ---------- Nach dem Ausspielen ---------- */
{ const _pr = krPre; krPre = function(){ const K = _pr.apply(this, arguments); try { K.dwNm = S.nmCount || 0; } catch(e){} return K; }; }
{ const _po = krPost; krPost = async function(h, c, s, d, K){
    const r = await _po.apply(this, arguments);
    try {
      if(h.dead) return r;
      const x = s.ax || {};
      if(c.dwCopy){                                                       // Dreamcopy gespielt: Lucidity, Dream Within a Dream, Lucid Dreamer
        h.dwLucid = Math.min(DW_CAP, (h.dwLucid || 0) + 1);
        const dmg = h.status.dwDreamIn || 0, dr = h.status.dwLDreamer || 0;
        if(dmg && alive().length){ const e = pick(alive()), pa = S.actor; S.actor = h; dealDamage(e, dmg); if(e.hp <= 0) killEnemy(e); S.actor = pa; gainBlock(h, dmg, true); }
        if(dr) drawCards(h, dr);
        if(!PREVIEW) updateUnit(h);
      } else if(!c.tmp && d.type !== 'buff' && !s.exhaust && !s.banish){      // normale Karte: Reverie (eigene oder Pakt) und Liste des Zuges
        let has = !!x.dwRev;
        if(!has && (h.dwPact || 0) > 0){ h.dwPact--; has = true; }
        const e = dwEntry(c); e.rev = has;
        if(has){ const t = K && K.c3t; const now = x.dwNow && t && !t.hero && (((t.status.dream || 0) >= 7 || (S.nmCount || 0) > (K.dwNm || 0)));   // Nightmare in dieser Karte zählt als 7+
          if(now) dwAddCopies(h, [e]); else (h.dwRev = h.dwRev || []).push({...e}); }
        (h.dwPlayed = h.dwPlayed || []).push(e);
        if(!PREVIEW) updateUnit(h);
      }
    } catch(e){ console.error(e); }
    return r; }; }

/* Karten-Haken */
C3H.dwRemember = {post:async (h) => {
  const L = h.dwPlayed || [], e = L[L.length - 1];
  if(e && !e.rev){ e.rev = true; (h.dwRev = h.dwRev || []).push({...e}); if(!PREVIEW) updateUnit(h); }
  else if(!PREVIEW) floatText(h, e ? 'Already has Reverie' : 'No card to remember', 'status-f'); }};
C3H.dwRelive = {post:async (h) => { const L = (h.dwPlayed || []).slice(-2); if(L.length) dwAddCopies(h, L.map(e => ({...e}))); else if(!PREVIEW) floatText(h, 'No card to relive', 'status-f'); }};
C3H.dwRude = {post:async (h) => { h.dwLucid = 0; if(!PREVIEW) updateUnit(h); }};
C3H.dwAwake = {post:async (h, c, s) => {
  const sp = Math.min(h.dwLucid || 0, s.ax.dwMax), k = Math.floor(sp / 2); h.dwLucid -= sp;
  if(k){ c3Energy(h, k); drawCards(h, k); }
  if(!PREVIEW) updateUnit(h); }};
C3H.dwPact = {post:async (h, c, s) => { for(const u of living()){ u.dwPact = (u.dwPact || 0) + s.ax.dwN; if(!PREVIEW) updateUnit(u); } }};
