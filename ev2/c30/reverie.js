/* ===== Dreamweaver: Reverie (02.12.) – Traum-Echos =====
   Reverie-Karten legen am Zugende eine Warteschlange an (h.dwRev); am Anfang des nächsten eigenen Zuges, nach dem Ziehen, landet je eine Dreamcopy auf der Hand:
   gleiche Karte (Upgrade, Foil, ALLE Edelsteine), Kosten 0, Vanish, verblasst am Zugende. Jede Dreamcopy, die ein Held des Teams spielt, gibt JEDEM Dreamweaver 1 Lucidity (max 10, ganzer Kampf).
   Heldenzustand (alles deterministisch, Teil des Aktions-Logs / Replay):
     h.dwRev     = [{key, up, foil, gems, rev}]  wartende Kopien
     h.dwLucid   = Lucidity,  h.dwPact = Karten, die durch Dreamers' Pact noch Reverie bekommen
     h.dwPlayed  = Karten dieses Zuges (ohne Power, Banish, Dreamcopies) für Remember This / Relive the Moment
   Statussymbole (abgeleitet in updateUnit): dwLucid, dwReverie, dwPact. Buffs (echt, stapeln durch Addieren): dwDreamIn, dwLDreamer.
   ax: dwLuc (Karte gibt Lucidity), dwCnt (Relive: Anzahl Karten), dwRev (Reverie), dwNow (Kopie sofort bei 7+ Dream), dwPer (Schaden pro Lucidity), dwMax, dwN (Pakt-Karten). */
const DW_CAP = 10;
const dwLDThr = u => u && u.bfoil && u.bfoil.dwLDreamer > 1 ? 3 : 4;      // Lucid Dreamer: Schwelle 4, mit Foil 3 (bfoil = bestes Foil unter den Kopien)
Object.assign(SVG, DW_ICONS);
GLOSS_STATUS.push(
  ['dwReverieIcon', 'Reverie', 'At the start of your next turn, a Dreamcopy of this card is added to your hand. Power cards never gain Reverie. A card with Vanish still returns as a Dreamcopy.'],
  ['dwCopyIcon', 'Dreamcopy', 'A copy from your dreams with the same upgrade, Foil and gems: costs 0 and has Vanish. Fades at the end of the turn if not played. Whenever any hero plays one, every Dreamweaver gains 1 Lucidity.'],
  ['dwLucidIcon', 'Lucidity', 'A Dreamweaver gains 1 whenever any hero of the team plays a Dreamcopy (max 10). Lasts the whole fight. Some cards spend it.']);
Object.assign(KW_TERMS, {'Dreamcopy':['Dreamcopies', 'Dreamcopy']});
try { KW_SCAN = null; } catch(e){}
Object.assign(STATUS, {
  dwLucid:{icon:'dwLucidIcon', tip:n => `Lucidity ${n} (max ${DW_CAP}): gained whenever any hero of the team plays a Dreamcopy. Lasts the whole fight. Some cards spend it.`},
  dwReverie:{icon:'dwReverieIcon', tip:n => `Reverie ${n}: at the start of your next turn, Dreamcopies of ${n} card${n > 1 ? 's' : ''} are added to your hand.`},
  dwPact:{icon:'dwPactIcon', tip:n => `Dreamers' Pact ${n}: the next card${n > 1 ? 's' : ''} this hero plays gain${n > 1 ? '' : 's'} Reverie.`},
  dwDreamIn:{icon:'dwDreamInIcon', tip:n => `Dream Within a Dream (buff): whenever you play a Dreamcopy, deal ${n} damage to a random enemy and gain ${n} Block.`},
  dwLDreamer:{icon:'dwLDreamerIcon', tip:(n, u) => `Lucid Dreamer (buff): while you have ${dwLDThr(u)} or more Lucidity, whenever you play a Dreamcopy, draw ${n} card${n > 1 ? 's' : ''}.`},
});
Object.assign(STATUS_LABEL, {dwLucid:'Lucidity', dwReverie:'Reverie', dwPact:"Dreamers' Pact", dwDreamIn:'Dream Within a Dream', dwLDreamer:'Lucid Dreamer'});
for(const k in DW_ARTS){ CARD_ART[k] = DW_ARTS[k]; SVG['card_' + k] = `<svg width="54" height="54" viewBox="0 0 54 54">${DW_ARTS[k]}</svg>`; }
{ const st = document.createElement('style');
  st.textContent = `.card.dwcopy{opacity:.98;outline:2px dashed #c8a8ff;outline-offset:-3px;box-shadow:0 0 14px #9a6aff,inset 0 0 18px #b48aff55}
.card .dwcmark{position:absolute;right:3px;top:3px;width:22px;height:22px;z-index:6;pointer-events:none;filter:drop-shadow(0 0 3px #b48aff)}`;
  document.head.appendChild(st); }

/* ---------- Karten ---------- */
const DW_RV = 'Reverie.';
const DW_RVT = (s, x, b, c) => c && c.dwCopy ? [] : [DW_RV];
const DW_LUC = (s, x, b) => x.dwLuc > 0 ? [`Gain ${C3V(x, b, 'dwLuc')} Lucidity.`] : [];
c3Add({
  dw2_afterimage:{name:'Afterimage', rarity:'common', cost:1, type:'attack', dmg:3, ax:{dwRev:1}, up:{dmg:2}, upText:'+2 damage', c3kw:['Reverie'], c3txt:DW_RVT},
  dw2_hazyshelter:{name:'Hazy Shelter', rarity:'common', cost:1, type:'block', block:4, ax:{dwRev:1}, up:{block:2}, upText:'+2 Block', c3kw:['Reverie'], c3txt:DW_RVT},
  dw2_dejavu:{name:'Déjà Vu', rarity:'common', cost:1, type:'skill', draw:1, ax:{dwRev:1}, up:{ax:{dwLuc:1}}, upText:'Gain 1 Lucidity', c3kw:['Reverie'],
    c3txt:(s, x, b, c) => [...DW_LUC(s, x, b), ...DW_RVT(s, x, b, c)]},
  dw2_lucidstrike:{name:'Lucid Strike', rarity:'uncommon', cost:1, type:'attack', dmg:4, ax:{dwPer:1}, up:{dmg:2}, upText:'+2 damage', c3kw:['Lucidity'],
    c3txt:(s, x, b) => [`+${C3V(x, b, 'dwPer')} damage per Lucidity.`]},
  dw2_rememberthis:{name:'Remember This', rarity:'uncommon', cost:3, type:'skill', ax:{c3:'dwRemember'}, up:{cost:-1}, upText:'Costs 2', c3kw:['Reverie'],
    c3txt:(s, x, b) => [...DW_LUC(s, x, b), 'The last card you played this turn gains Reverie.', ...(c3Live() ? (() => { const e = dwRememberTarget(c3Live()); return [C3K(!!e, e ? `Affects: ${CARDS[e.key].name}` : 'No card to remember')]; })() : [])]},
  dw2_phantomblades:{name:'Phantom Blades', rarity:'uncommon', cost:2, type:'attack', dmg:4, hits:2, ax:{dwRev:1}, up:{dmg:1}, upText:'+1 damage per hit', c3kw:['Reverie'], c3txt:DW_RVT},
  dw2_dreamwithin:{name:'Dream Within a Dream', rarity:'rare', cost:2, type:'buff', buff:{key:'dwDreamIn', n:3}, buffText:'Whenever you play a Dreamcopy, deal 3 damage to a random enemy and gain 3 Block.', up:{buffN:1}, upText:'+1 damage and Block', c3kw:['Dreamcopy']},
  dw2_rudeawakening:{name:'Rude Awakening', rarity:'rare', cost:2, type:'attack', dmg:6, ax:{c3:'dwRude', dwPer:5}, up:{dmg:3}, upText:'+3 damage', c3kw:['Lucidity'],
    c3txt:(s, x, b) => [`+${C3V(x, b, 'dwPer')} damage per Lucidity.`, 'Spend all Lucidity.']},
  dw2_recurring:{name:'Recurring Nightmare', rarity:'rare', cost:2, type:'attack', dmg:5, dream:2, ax:{dwRev:1, dwNow:1}, up:{dmg:2, dream:1}, upText:'+2 damage, +1 Dream', c3kw:['Reverie', 'Dreamcopy', 'Dream (Dreamweaver)'],
    c3txt:(s, x, b, c) => c && c.dwCopy ? [] : [DW_RV, C3K(c3Live() ? alive().some(e => (e.status.dream || 0) + (s.dream || 0) >= 7) : null, 'If the target has 7+ Dream: add the Dreamcopy now.')]},
  dw2_relive:{name:'Relive the Moment', rarity:'epic', cost:2, type:'skill', exhaust:true, ax:{c3:'dwRelive', dwCnt:1}, up:{ax:{dwLuc:1}}, upText:'Gain 1 Lucidity', c3kw:['Dreamcopy'],
    c3txt:(s, x, b) => [x.dwCnt > 1 ? `Add Dreamcopies of your last ${C3V(x, b, 'dwCnt')} cards played this turn to hand.` : 'Add a Dreamcopy of your last card played this turn to hand.', ...DW_LUC(s, x, b)]},
  dw2_luciddreamer:{name:'Lucid Dreamer', rarity:'epic', cost:3, type:'buff', buff:{key:'dwLDreamer', n:1}, buffText:'DWLD', up:{cost:-1}, upText:'Costs 2', c3kw:['Dreamcopy', 'Lucidity']},
  dw2_nightmareloop:{name:'Nightmare Loop', rarity:'epic', cost:3, type:'attack', aoe:true, dmg:10, ax:{dwRev:1}, up:{dmg:2}, upText:'+2 damage', c3kw:['Reverie'], c3txt:DW_RVT},
  dw2_awakenedmind:{name:'Awakened Mind', rarity:'legendary', cost:0, type:'skill', exhaust:true, ax:{c3:'dwAwake', dwMax:6}, up:{ax:{dwMax:2}}, upText:'Spend up to 8', c3kw:['Lucidity'],
    c3txt:(s, x, b) => [`Spend up to ${C3V(x, b, 'dwMax')} Lucidity. Per 2: +1 Energy, draw 1 card.`]},
  dw2_dreamerspact:{name:"Dreamers' Pact", rarity:'legendary', cost:4, type:'skill', exhaust:true, ax:{c3:'dwPact', dwN:1}, up:{cost:-1}, upText:'Costs 3', c3kw:['Reverie'],
    c3txt:(s, x, b) => [x.dwN > 1 ? `The next ${C3V(x, b, 'dwN')} cards of every hero gain Reverie.` : "Every hero's next card gains Reverie."]},
}, 'eldritch', 'dreamweaver');
FOIL_FIELDS.ax.push('dwPer', 'dwN', 'dwLuc');

/* Foil: Déjà Vu kostet 0 (Draw bleibt 1, Foil+Upgrade: 2 Lucidity); Remember This: +1 Lucidity statt Kostensenkung;
   Relive the Moment: Foil kostet 3 und nimmt 2 Karten (mit Upgrade Kosten 2, ohne Lucidity); Lucid Dreamer: Schwelle 3 statt 4 (Wert bleibt) */
{ const _af = applyFoil; applyFoil = function(s, d){
    const x = s.ax, c0 = s.cost, dr = s.draw, up = !!s.upgraded;
    if(x && x.dwRev && d && d.name === 'Déjà Vu'){ const r = _af.call(this, s, d); s.draw = dr; s.cost = 0; s.foilCost = true; delete s.foilDraw; return r; }
    if(x && x.c3 === 'dwRemember'){ const r = _af.call(this, s, d); s.cost = c0; delete s.foilCost; s.ax = {...s.ax, dwLuc:1}; return r; }
    if(x && x.c3 === 'dwRelive'){ const r = _af.call(this, s, d); s.cost = up ? 2 : 3; delete s.foilCost; s.ax = {...s.ax, dwCnt:2}; delete s.ax.dwLuc; return r; }
    if(s.buff && s.buff.key === 'dwLDreamer'){ const b0 = s.buff, r = _af.call(this, s, d); s.buff = {...b0, foil:1.5}; s.cost = c0; delete s.foilCost; delete s.foilDraw; s.draw = dr; return r; }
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
      if(k === 'dwDreamIn'){
        const n = stats(c).buff.n, N = n !== d.buff.n ? `<b class="up">${n}</b>` : `${n}`;
        const NUM = '(?:<[^>]+>)*\\d+(?:<\\/[^>]+>)*';
        out = out.replace(new RegExp('(deal )' + NUM + '( damage to a random enemy and gain )' + NUM), (m, a, b) => a + N + b + N);
      } else if(k === 'dwLDreamer'){
        const t = stats(c).buff.foil ? 3 : 4, T = t < 4 ? `<b class="up">${t}</b>` : `${t}`;
        out = out.replace('DWLD', cnd(cndOn('dwLucid', t), `If you have ${T} or more Lucidity: whenever you play a Dreamcopy, draw 1 card.`));
      } } catch(e){}
    return out; }; }
/* Bedingung "Lucidity >= n" für cnd(cndOn(...)) */
{ const _co = cndOn; cndOn = function(key, n){ if(key === 'dwLucid'){ const x = CND_CTX; return !!(x && x.live && x.h && (x.h.dwLucid || 0) >= n); } return _co.apply(this, arguments); }; }

/* Dreamcopy-Karte: Optik + Hover-Begriff */
{ const _mc = makeCard; makeCard = function(c){ const el = _mc.apply(this, arguments);
    try { if(c && c.dwCopy){ el.classList.add('dwcopy'); el.insertAdjacentHTML('beforeend', `<div class="dwcmark">${SVG.dwCopyIcon.replace('width="22" height="22"', 'width="22" height="22"')}</div>`); } } catch(e){}
    return el; }; }
{ const _kw = krKeywords; krKeywords = function(c, s, d, add){ const r = _kw.apply(this, arguments); try { if(c && c.dwCopy) add('Dreamcopy'); if(s && s.ax && s.ax.dwLuc > 0) add('Lucidity'); } catch(e){} return r; }; }

/* ---------- Zustand ---------- */
const dwEntry = c => ({key:c.key, up:!!c.upgraded, foil:!!c.foil, gems:(c.gems || []).map(g => ({...g})), ...(c.rune ? {rune:{...c.rune}} : {})});
function dwMakeCopy(e){ const c = {...newCard(e.key), tmp:true, dwCopy:true}; if(e.up) c.upgraded = true; if(e.foil) c.foil = true; c.gems = (e.gems || []).map(g => ({...g})); if(e.rune) c.rune = {...e.rune}; return c; }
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
{ const _pr = krPre; krPre = function(){ const K = _pr.apply(this, arguments); try { K.dwNm = S.nmCount || 0; K.dwPact0 = (arguments[0] && arguments[0].dwPact) || 0; } catch(e){} return K; }; }
{ const _po = krPost; krPost = async function(h, c, s, d, K){
    const r = await _po.apply(this, arguments);
    try {
      if(h.dead) return r;
      const x = s.ax || {};
      if(x.dwLuc > 0){ h.dwLucid = Math.min(DW_CAP, (h.dwLucid || 0) + x.dwLuc); if(!PREVIEW) updateUnit(h); }          // Karte gibt Lucidity (Déjà Vu, Remember This, Relive)
      if(c.dwCopy){                                                       // Dreamcopy gespielt (von irgendeinem Helden): jeder Dreamweaver +1 Lucidity
        for(const u of living()) if(u.spec === 'dreamweaver'){ u.dwLucid = Math.min(DW_CAP, (u.dwLucid || 0) + 1); if(!PREVIEW) updateUnit(u); }
        const dmg = h.status.dwDreamIn || 0, dr = h.status.dwLDreamer || 0;
        if(dmg && alive().length){ const e = pick(alive()), pa = S.actor; S.actor = h; c3CrRun(c3CrGet(h, 'dwDreamIn'), () => dealDamage(e, typeof pbAdd === 'function' ? pbAdd(h, 'dwDreamIn', dmg, 2) : dmg)); if(e.hp <= 0) killEnemy(e); S.actor = pa; gainBlock(h, dmg, true); }
        if(dr && (h.dwLucid || 0) >= dwLDThr(h)) drawCards(h, dr);          // Lucid Dreamer: ab 4 Lucidity (Foil 3), zählt nach dem Gewinn dieser Kopie
        if(!PREVIEW) updateUnit(h);
      } else if((!c.tmp || s.exhaust) && !c.sgTok && !c.sgEcho && d.type !== 'buff' && !s.banish){      // normale Karte: Reverie (eigene oder Pakt) und Liste des Zuges
        let has = !!x.dwRev;
        if(!has && K && K.dwPact0 > 0 && (h.dwPact || 0) > 0){ h.dwPact--; has = true; }
        const e = dwEntry(c); e.rev = has;
        if(has){ const t = K && K.c3t; /* Bedingung wird NACH dem Auftragen der Dream-Stacks der Karte geprüft (krPost läuft nach der Wirkung) */ const now = x.dwNow && t && !t.hero && (((t.status.dream || 0) >= 7 || (S.nmCount || 0) > (K.dwNm || 0)));   // Nightmare in dieser Karte zählt als 7+
          if(now) dwAddCopies(h, [e]); else (h.dwRev = h.dwRev || []).push({...e}); }
        (h.dwPlayed = h.dwPlayed || []).push(e);
        if(!PREVIEW) updateUnit(h);
      }
    } catch(e){ console.error(e); }
    return r; }; }

/* Karten-Haken */
/* Remember This: die letzte gespielte Karte dieses Zuges, die Reverie bekommen KANN (dwPlayed enthält nie Power, Banish oder Dreamcopies; Vanish und erzeugte Vanish-Karten ja)
   und noch keine hat. Ohne gültige Karte ist die Karte nicht spielbar (need). */
const dwRememberTarget = h => { const L = (h && h.dwPlayed) || []; for(let i = L.length - 1; i >= 0; i--) if(!L[i].rev) return L[i]; return null; };
C3H.dwRemember = {need:h => dwRememberTarget(h) ? '' : 'No card to remember', post:async (h) => {
  const e = dwRememberTarget(h);
  if(e){ e.rev = true; (h.dwRev = h.dwRev || []).push({...e}); if(!PREVIEW){ updateUnit(h); floatText(h, `${CARDS[e.key].name} gains Reverie`, 'status-f'); } } }};
C3H.dwRelive = {need:h => (h.dwPlayed || []).length ? '' : 'No card to relive', post:async (h, c, s) => { const L = (h.dwPlayed || []).slice(-(s.ax.dwCnt || 1)); if(L.length) dwAddCopies(h, L.map(e => ({...e}))); }};
C3H.dwRude = {post:async (h) => { h.dwLucid = 0; if(!PREVIEW) updateUnit(h); }};
C3H.dwAwake = {post:async (h, c, s) => {
  const sp = Math.min(h.dwLucid || 0, s.ax.dwMax), k = Math.floor(sp / 2); h.dwLucid -= sp;
  if(k){ c3Energy(h, k); drawCards(h, k); }
  if(!PREVIEW) updateUnit(h); }};
C3H.dwPact = {post:async (h, c, s) => { for(const u of living()){ u.dwPact = (u.dwPact || 0) + s.ax.dwN; if(!PREVIEW) updateUnit(u); } }};

/* ---------- Spec-Edelstein Reverie (02.12.) – nur Dreamweaver, ab Legendary ----------
   Legendary: Karte bekommt Reverie. Prismatic (Stufe 6): zusätzlich Kosten 1 weniger (mind. 0). Kein Fleeting (noFleet).
   Gesperrt: Power-Karten, Karten mit Reverie (eigene oder schon ein Reverie-Edelstein), Dreamcopies, Banish-Karten (bekommen nie Reverie). Vanish-Karten erlaubt.
   Wirkung: s.ax.dwRev = 1 über den normalen Edelstein-Weg (stats) → krPost legt die Kopie in h.dwRev. Die Dreamcopy übernimmt zwar die Edelsteine,
   aber krPost behandelt gespielte Dreamcopies im eigenen Zweig (kein neues Reverie) → keine Schleife. */
GEM_TYPES.reveriegem = {name:'Reverie', spec:'dreamweaver', minTier:5, noFleet:true, prism:true, color:'#4b2a8c', adj:'Echoing',
  fx:t => t >= 6 ? 'Card gains Reverie, costs 1 less' : 'Card gains Reverie'};
for(const sp of ['dreamweaver']){ const L = SPEC_GEMS[sp] = SPEC_GEMS[sp] || []; if(!L.includes('reveriegem')){ L.push('reveriegem'); L.sort((a, b) => GEM_TYPES[a].minTier - GEM_TYPES[b].minTier); } }
{ const _asg = applySpecGem; applySpecGem = function(s, type, t, f){
    if(type === 'reveriegem'){ s.ax = {...(s.ax || {}), dwRev:1}; if(t >= 6) s.cost = Math.max(0, s.cost - 1); return; }
    return _asg.apply(this, arguments); }; }
{ const _cs0 = canSocket0; canSocket0 = function(c, g){
    const r = _cs0.apply(this, arguments);
    if(r || !g || g.rune || g.type !== 'reveriegem') return r;
    const d = CARDS[c.key];
    if(c.dwCopy) return 'Dreamcopies cannot gain Reverie';
    if(d.type === 'buff') return 'Power cards cannot gain Reverie';
    if((c.gems || []).some(x => x.type === 'reveriegem')) return 'Already has Reverie';
    const st = stats({...c, gems:[]});
    if(st.ax && st.ax.dwRev) return 'Already has Reverie';
    if(st.banish) return 'Banish cards cannot gain Reverie';
    return ''; }; }
/* Kartentext: Reverie aus dem Edelstein (nicht auf Dreamcopies, die Kopie hat keines) */
{ const _dp = krDescPost; krDescPost = function(c, s, d, L){ const r = _dp.apply(this, arguments);
    try { if(s.ax && s.ax.dwRev && !c.dwCopy && !(d.ax && d.ax.dwRev) && (c.gems || []).some(g => g.type === 'reveriegem')) L.push(DW_RV); } catch(e){}
    return r; }; }
{ const _kw2 = krKeywords; krKeywords = function(c, s, d, add){ const r = _kw2.apply(this, arguments); try { if(s && s.ax && s.ax.dwRev && !(c && c.dwCopy)) add('Reverie'); } catch(e){} return r; }; }
/* Symbol: Edelstein mit kleinem Mond */
{ const _gs2 = gemSVG; gemSVG = function(g, size = 16){ const h = _gs2.apply(this, arguments);
    if(!g || g.rune || g.type !== 'reveriegem' || size < 20) return h;
    return h.replace(/<\/svg>\s*$/, `<path d="M23 10.5 A6.5 6.5 0 1 0 23 21.5 A8 8 0 0 1 23 10.5Z" fill="#f2e9ff" stroke="#2a1560" stroke-width="1" stroke-linejoin="round"/><circle cx="26.5" cy="14.5" r="1.3" fill="#f2e9ff" stroke="#2a1560" stroke-width=".6"/></svg>`); }; }
