/* ===== Run-Recap (07.12.): Bildschirm am Run-Ende (Sieg und Niederlage) =====
   Ersetzt den bisherigen Statistikschirm als ersten Run-Ende-Bildschirm (der alte bleibt ueber "Full stats" erreichbar).
   Daten: bestehende Zaehler S.rs (runstats.js), S.stats.run, dazu neues Tracking im Spielzustand (S.rs.rm Raumliste, rsH(id).cp/fr/mh/bh, S.rs.ef Event-Fund).
   Alles wird nur aus deterministisch ausgefuehrten Aktionen gespeist (kein Date/Math.random/uid im Zustand), wie runstats.js:
   bei allen Koop-Mitspielern und nach dem Fortsetzen (Log-Nachspielen / Schnappschuss) gleich. Anzeige nur lokal. */
const RM = {pend:null, card:null};
const rmList = () => S.rs ? (S.rs.rm = S.rs.rm || []) : null;
const rmTaken = () => { let t = 0; try { for(const id in S.rs.h) t += S.rs.h[id].taken || 0; } catch(e){} return t; };
/* Raum-Eintrag holen oder anlegen (Typ kommt aus enterRoom bzw. dem Kampfstart; Raum 1 startet ohne enterRoom) */
function rmEnsure(kind){
  if(PREVIEW || !S.rs || !S.room) return null;
  const L = rmList(), last = L[L.length - 1];
  if(last && last.n === S.room) return last;
  if(last && last.n > S.room) return null;
  const p = RM.pend; RM.pend = null;
  const rec = {n:S.room, t:p ? (p.tram ? 'skip' : p.type) : (kind || 'normal'), b:S.biome || null, t0:rmTaken()};
  L.push(rec); return rec;
}
const rmEvName = t => (typeof EVENTS !== 'undefined' && EVENTS[t] && EVENTS[t].name)  || (typeof EV2 !== 'undefined' && EV2[t] && EV2[t].name) || '';
/* Kartenbild; Buddy-Karten haben laufende Schluessel (buddy<n>) */
const rcArt = k => CARD_ART[k] || (/^buddy\d+$/.test(k) ? CARD_ART.__buddy : '') || '';
function rmEvent(){ try { const rec = rmEnsure(); if(rec && rec.t === 'event' && !rec.nm && S.event && S.event.type){ const n = rmEvName(S.event.type); if(n) rec.nm = n; } } catch(e){} }
/* Gegnername(n) des Kampfes: Elite/Boss mit Namen, sonst Gruppe mit Anzahl */
function rmFoes(){
  if(S.special && S.special.name) return S.special.name;
  const c = {}; for(const e of S.enemies || []){ if(e.minion || e.summoned) continue; c[e.name] = (c[e.name] || 0) + 1; }
  return Object.entries(c).map(([n, k]) => k > 1 ? `${n} ×${k}` : n).join(', ');
}
{ const _er = enterRoom; enterRoom = function(type){
    if(!PREVIEW && S.rs){ let tram = false; try { tram = !!(S.tramSkip && type === 'normal' && !S.mapForced); } catch(e){} RM.pend = {type, tram}; }
    const r = _er.apply(this, arguments); try { rmEnsure(type); rmEvent(); } catch(e){} return r; }; }
{ const _ul = updateRoomLabel; updateRoomLabel = function(){ try { rmEnsure(); } catch(e){} return _ul.apply(this, arguments); }; }
{ const _sf = startFight; startFight = function(kind){ try { rmEnsure(kind); } catch(e){} return _sf.apply(this, arguments); }; }
{ const _ec = enterRoomCamp; enterRoomCamp = function(){ try { const rec = rmEnsure(); if(rec && rec.t === 'event'){ rec.t = 'camp'; delete rec.nm; } } catch(e){} return _ec.apply(this, arguments); }; }   // verstecktes Lagerfeuer: zaehlt als Lager
{ const _sr = startRound; startRound = function(){ try { if(!PREVIEW && S.rs && !S.round){ const rec = rmEnsure(S.fightKind); if(rec){ rec.fk = S.fightKind || rec.t; rec.en = rmFoes(); } } } catch(e){} return _sr.apply(this, arguments); }; }
{ const _vc = victory; victory = function(){ try { if(!PREVIEW && S.rs){ const rec = rmEnsure(); if(rec){ rec.tn = Math.max(rec.tn || 0, S.round || 1); if(!rec.en) rec.en = rmFoes(); } } } catch(e){} return _vc.apply(this, arguments); }; }
{ const _df = defeat; defeat = function(){ try { if(!PREVIEW && S.rs){ const rec = rmEnsure(); if(rec){ rec.x = 1; rec.tn = Math.max(rec.tn || 0, S.round || 0); if(!rec.en && (S.enemies || []).length) rec.en = rmFoes();
      let ph = 0; for(const e of S.enemies || []) if(e.boss && e.phase > ph) ph = e.phase; if(ph) rec.ph = ph; } } } catch(e){} return _df.apply(this, arguments); }; }
/* Held: erster Tod je Raum, niedrigste HP, meistgespielte Karten, groesster Treffer */
{ const _hd = checkHeroDeaths; checkHeroDeaths = function(){ let b = null;
    try { if(!PREVIEW && S.rs){ b = {}; heroList().forEach(h => b[h.id] = !!h.dead); } } catch(e){}
    const r = _hd.apply(this, arguments);
    try { if(b) heroList().forEach(h => { if(h.dead && !b[h.id]) rsH(h.id).fr = S.room; }); } catch(e){}
    return r; }; }
{ const _kh = krHp; krHp = function(t, before){ const r = _kh.apply(this, arguments);
    try { if(!PREVIEW && S.rs && t && t.hero && before > t.hp && t.hp > 0){ const o = rsH(t.id); if(o.mh == null || t.hp < o.mh) o.mh = t.hp; } } catch(e){}
    return r; }; }
{ const _pc = playCard; playCard = async function(h, i, target){
    const c = h && h.hero && !PREVIEW && h.hand ? h.hand[i] : null, prev = RM.card;
    if(c) RM.card = {h:h.id, key:c.key, up:!!c.upgraded, fo:!!isFoil(c)};
    try { return await _pc.apply(this, arguments); }
    finally { RM.card = prev;
      try { if(c && S.rs && !c.tmp && h.hand && !h.hand.includes(c)){ const o = rsH(h.id), cp = o.cp = o.cp || {}; cp[c.key] = (cp[c.key] || 0) + 1; } } catch(e){} } }; }
{ const _sa = statAdd; statAdd = function(h, key, n, sub){
    try { if(key === 'dmg' && sub === 'hp' && n > 0 && h && h.hero && !PREVIEW && S.rs && RM.card && RM.card.h === h.id && !S.dotTick && !S._thornDmg){ const o = rsH(h.id);
      if(!o.bh || n > o.bh.n) o.bh = {n, key:RM.card.key, up:RM.card.up ? 1 : 0, fo:RM.card.fo ? 1 : 0, r:S.room}; } } catch(e){}
    return _sa.apply(this, arguments); }; }
/* Event-Fund: neue Edelsteine/Karten, die waehrend eines Events ins Team kommen (Bekanntes zaehlt nie als neu) */
function rmFinds(pre){
  const rs = S.rs; if(!rs || PREVIEW) return;
  const gk = rs.gk = rs.gk || {}, ck = rs.ck = rs.ck || {}, fresh = [];
  for(const id of S.party || []){ const h = S.heroes[id]; if(!h) continue;
    const gs = [...(h.gems || [])]; for(const c of h.deck || []){ for(const g of c.gems || []) gs.push(g); }
    for(const g of gs){ if(!g || g.rune || g.id == null) continue; if(!gk[g.id]){ gk[g.id] = 1; fresh.push({h:id, g}); } }
    for(const c of h.deck || []){ if(c.id == null || c.tmp) continue; if(!ck[c.id]){ ck[c.id] = 1; fresh.push({h:id, c}); } } }
  if(!pre || !fresh.length) return;
  for(const f of fresh){
    let v = 0, o = null;
    if(f.g){ v = (f.g.tier | 0) * 10 - (f.g.fleeting ? 5 : 0); o = {k:'gem', ty:f.g.type, ti:f.g.tier | 0, fl:f.g.fleeting ? 1 : 0}; }
    else { const d = CARDS[f.c.key]; if(!d || d.token || d.type === 'curse' || d.basic) continue; v = (RARITY_ORDER.indexOf(d.rarity) + 1) * 10 + 5; o = {k:'card', key:f.c.key, up:f.c.upgraded ? 1 : 0, fo:isFoil(f.c) ? 1 : 0}; }
    if(v > 0 && (!rs.ef || v > rs.ef.v)) rs.ef = Object.assign({v, r:pre.room, b:S.biome || null, ev:rmEvName(pre.ev) || pre.ev, h:f.h}, o);
  }
}
{ const _ex = execute; execute = async function(a){
    let pre = null; try { if(!PREVIEW && S.rs && S.phase === 'event' && S.event) pre = {ev:S.event.type, room:S.room}; } catch(e){}
    const r = await _ex.apply(this, arguments);
    try { if(S.rs){ rmFinds(pre); rmEvent(); } } catch(e){}
    return r; }; }

/* ---------- Anzeige ---------- */
const RC_O = '#1c1014';
const rcIc = (inner, defs = '') => `<svg viewBox="0 0 20 20" width="16" height="16"><defs>${defs}</defs>${inner}</svg>`;
const RC_ICON = {
  dmg: rcIc(`<g stroke="${RC_O}" stroke-width="1.3" stroke-linejoin="round"><path d="M14.5 2.5H17.5V5.5L8 15L5 12Z" fill="url(#iDm)"/><path d="M3.5 11L9 16.5L7.6 17.9L2.1 12.4Z" fill="#c8902a"/><path d="M4 16L2 18" stroke-width="2.4" stroke-linecap="round"/></g><path d="M15.6 3.6L7.4 11.8" stroke="#fff" stroke-opacity=".45" stroke-width=".9"/>`,
    `<linearGradient id="iDm" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff2f0"/><stop offset="1" stop-color="#e8564a"/></linearGradient>`),
  heal: rcIc(`<path d="M10 17.5C4 13 1.8 10 1.8 6.6C1.8 4.2 3.7 2.5 6 2.5C7.7 2.5 9.1 3.5 10 4.8C10.9 3.5 12.3 2.5 14 2.5C16.3 2.5 18.2 4.2 18.2 6.6C18.2 10 16 13 10 17.5Z" fill="url(#iHl)" stroke="${RC_O}" stroke-width="1.3" stroke-linejoin="round"/><path d="M10 7V13M7 10H13" stroke="#fff" stroke-width="2" stroke-linecap="round"/><path d="M4 6C4 4.8 5 4 6 4" stroke="#fff" stroke-opacity=".5" stroke-width="1" fill="none" stroke-linecap="round"/>`,
    `<linearGradient id="iHl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8af07a"/><stop offset="1" stop-color="#2a9a3a"/></linearGradient>`),
  wall: rcIc(`<path d="M10 1.8L17 4.4V9.6C17 13.6 14.2 16.6 10 18.2C5.8 16.6 3 13.6 3 9.6V4.4Z" fill="url(#iWl)" stroke="${RC_O}" stroke-width="1.3" stroke-linejoin="round"/><path d="M10 4.4V15.6M5.6 8.6H14.4" stroke="#1e3a6a" stroke-width="1.2"/><path d="M5 5.6V9" stroke="#fff" stroke-opacity=".5" stroke-width="1" stroke-linecap="round"/>`,
    `<linearGradient id="iWl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9ad4ff"/><stop offset="1" stop-color="#3a6ad0"/></linearGradient>`),
  close: rcIc(`<path d="M10 17.5C4 13 1.8 10 1.8 6.6C1.8 4.2 3.7 2.5 6 2.5C7.7 2.5 9.1 3.5 10 4.8C10.9 3.5 12.3 2.5 14 2.5C16.3 2.5 18.2 4.2 18.2 6.6C18.2 10 16 13 10 17.5Z" fill="url(#iCc)" stroke="${RC_O}" stroke-width="1.3" stroke-linejoin="round"/><path d="M10.6 4.6L8.6 8.4L11.4 10.2L9.2 14.6" stroke="${RC_O}" stroke-width="1.3" fill="none" stroke-linejoin="round"/>`,
    `<linearGradient id="iCc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff8a7a"/><stop offset="1" stop-color="#b02a2a"/></linearGradient>`),
  shark: rcIc(`<g stroke="${RC_O}" stroke-width="1.2" stroke-linejoin="round"><rect x="3" y="4" width="8" height="12" rx="1.4" fill="#7a5ad0" transform="rotate(-16 7 10)"/><rect x="6" y="3.4" width="8" height="12" rx="1.4" fill="#a07af0"/><rect x="9" y="4" width="8" height="12" rx="1.4" fill="url(#iSh)" transform="rotate(16 13 10)"/></g><path d="M11.6 7.4L13.4 7.9" stroke="#fff" stroke-opacity=".6" stroke-width="1" stroke-linecap="round"/>`,
    `<linearGradient id="iSh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f2e2ff"/><stop offset="1" stop-color="#c49aff"/></linearGradient>`),
  gold: rcIc(`<circle cx="10" cy="10" r="7.6" fill="url(#iGd)" stroke="${RC_O}" stroke-width="1.3"/><circle cx="10" cy="10" r="4.8" fill="none" stroke="#8a5a10" stroke-width="1"/><path d="M5.4 8C6 6 7.6 4.8 9.4 4.6" stroke="#fff" stroke-opacity=".6" stroke-width="1" fill="none" stroke-linecap="round"/>`,
    `<linearGradient id="iGd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe88e"/><stop offset="1" stop-color="#d0901e"/></linearGradient>`),
  skull: rcIc(`<path d="M10 2.2C5.6 2.2 3 5 3 8.6C3 10.8 4 12.4 5.4 13.2V16.2H14.6V13.2C16 12.4 17 10.8 17 8.6C17 5 14.4 2.2 10 2.2Z" fill="#ece6d8" stroke="${RC_O}" stroke-width="1.3" stroke-linejoin="round"/><circle cx="7.4" cy="9.4" r="1.8" fill="${RC_O}"/><circle cx="12.6" cy="9.4" r="1.8" fill="${RC_O}"/><path d="M8.6 16.2V14.2M11.4 16.2V14.2" stroke="${RC_O}" stroke-width="1"/><path d="M5.2 6.6C5.8 5 7 4.2 8.4 4" stroke="#fff" stroke-opacity=".7" stroke-width="1" fill="none" stroke-linecap="round"/>`),
  crown: rcIc(`<path d="M2.6 15.4L1.8 6L6.4 9.6L10 3.4L13.6 9.6L18.2 6L17.4 15.4Z" fill="url(#iCr)" stroke="${RC_O}" stroke-width="1.3" stroke-linejoin="round"/><circle cx="10" cy="12" r="1.5" fill="#e84a5a" stroke="${RC_O}" stroke-width=".8"/><path d="M4 13.6H8" stroke="#fff" stroke-opacity=".5" stroke-width="1" stroke-linecap="round"/>`,
    `<linearGradient id="iCr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0a0"/><stop offset="1" stop-color="#d89a1e"/></linearGradient>`),
};
const RC_AW = {dmg:['#5a1e1c', '#d8564a'], heal:['#173a1e', '#4ab05a'], wall:['#16284a', '#4a7ad8'], close:['#4a1820', '#e05a5a'], shark:['#2c1c4a', '#9a6ae0'], gold:['#3e2c0c', '#d8a83a'], skull:['#2a2a30', '#9a9aa8']};
const rcFmt = n => (Math.round(n) || 0).toLocaleString('en-US');
const rcEsc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
const rcBiomeName = b => (b && BIOMES[b] && BIOMES[b].name) || '';
const rcPl = (b, t) => { const old = S.biome; S.biome = b || old; let h = ''; try { h = ROOM_TYPES[t].icon(); } catch(e){ h = ''; } S.biome = old; return h; };
/* Raumliste fuer die Reiseleiste: 40 Zellen, erreichte mit Daten, Rest leer */
function rcRooms(won){
  const rs = S.rs, by = {}, fl = {}, ol = {}; (rs.rm || []).forEach(r => by[r.n] = r); (rs.fl || []).forEach(f => fl[f[0]] = f); (rs.ol || []).forEach(r => ol[r] = 1);
  const reached = Math.min(ROOMS_PER_RUN, S.room || 0), out = [], rm = rs.rm || [];
  for(let n = 1; n <= ROOMS_PER_RUN; n++){
    const vis = n <= reached, r = by[n]; let t = null, b = null, tk = 0;
    if(vis){
      b = (r && r.b) || (S.biomesSeen || [])[Math.floor((n - 1) / BIOME_ROOMS)] || null;
      t = r ? r.t : fl[n] ? ({n:'normal', e:'elite', b:'boss'}[fl[n][1]] || 'normal') : ol[n] ? 'unk' : (n % BOSS_EVERY === 0 ? 'boss' : 'normal');
      if(r){ const i = rm.indexOf(r), nx = rm[i + 1]; tk = Math.max(0, (nx ? nx.t0 : rmTaken()) - (r.t0 || 0)); }
    }
    out.push({n, vis, r, t, b, tk, end:n === reached && reached > 0});
  }
  return out;
}
const rcTipTitle = c => { const r = c.r || {};
  switch(c.t){
    case 'normal': return `Fight${r.en ? ': ' + r.en : ''}`;
    case 'elite': return `Elite${r.en ? ': ' + r.en : ''}`;
    case 'boss': return `Boss${r.en ? ': ' + r.en : ''}`;
    case 'event': return `Event${r.nm ? ': ' + r.nm : ''}`;
    case 'camp': return 'Campfire';
    case 'shop': return 'Shop';
    case 'skip': return 'Room skipped';
    default: return `Room ${c.n}`; } };
const rcTipSub = c => { const r = c.r || {}, p = [`Room ${c.n}`];
  if(r.t === 'event' && r.en) p.push(`fight against ${r.en}`);
  if(r.tn > 0) p.push(`${r.tn} turn${r.tn === 1 ? '' : 's'}`);
  if(c.r && (r.tn > 0 || c.tk > 0)) p.push(c.tk > 0 ? `team took ${rcFmt(c.tk)} damage` : 'no damage taken');
  if(r.x) p.push('the team fell here');
  return p.join(', '); };
/* Helden: Daten sammeln */
function rcGems(h){
  const list = []; for(const g of h.gems || []) list.push(g); for(const c of h.deck || []) for(const g of c.gems || []) list.push(g);
  return list.filter(g => g && g.type && !g.rune && GEM_TYPES[g.type]).sort((a, b) => (b.tier | 0) - (a.tier | 0) || (a.fleeting ? 1 : 0) - (b.fleeting ? 1 : 0)).slice(0, 2);
}
function rcTopCards(h){
  const cp = (S.rs.h[h.id] || {}).cp || {}, all = Object.entries(cp).filter(([k]) => CARDS[k] && !CARDS[k].token);
  const rank = ([k, n]) => n * 100 + RARITY_ORDER.indexOf(CARDS[k].rarity);
  let pool = all.filter(([k]) => !CARDS[k].basic); if(pool.length < 3) pool = all;
  return pool.sort((a, b) => rank(b) - rank(a)).slice(0, 3);
}
function rcAwards(D){
  const n = D.length, res = {}; D.forEach(x => res[x.h.id] = []);
  const top = (f) => { let best = null, tie = false, bv = 0; for(const x of D){ const v = f(x); if(v > bv){ best = x; bv = v; tie = false; } else if(v === bv && v > 0) tie = true; } return best && !tie ? {x:best, v:bv} : null; };
  const cats = [
    ['close', () => { let b = null, bf = 1; for(const x of D){ const o = x.ex; if(x.h.dead || o.mh == null || !x.h.maxHp) continue; const f = o.mh / x.h.maxHp; if(f <= .15 && f < bf){ b = x; bf = f; } }
      return b ? {x:b, t:'Closest call', s:`survived at ${b.ex.mh} HP`} : null; }],
    ['dmg', () => { if(n < 2) return null; const t = top(x => x.v.dmg); return t ? {x:t.x, t:'Most damage', s:`${rcFmt(t.v)} dealt`} : null; }],
    ['wall', () => { if(n < 2) return null; const t = top(x => x.v.blocked); return t ? {x:t.x, t:'Wall', s:`${rcFmt(t.v)} blocked`} : null; }],
    ['heal', () => { if(n < 2) return null; const t = top(x => x.v.heal); return t ? {x:t.x, t:'Most healed', s:`${rcFmt(t.v)} HP`} : null; }],
    ['shark', () => { const t = top(x => x.v.cards); return t && (n > 1 || t.v >= 60) ? {x:t.x, t:'Card shark', s:`${rcFmt(t.v)} card${t.v === 1 ? "" : "s"} played`} : null; }],
    ['skull', () => { const t = top(x => x.v.culls); return t ? {x:t.x, t:'Executioner', s:`${rcFmt(t.v)} execution${t.v === 1 ? '' : 's'}`} : null; }],
    ['gold', () => { const t = top(x => x.v.goldIn); return t && (n > 1 || t.v >= 400) ? {x:t.x, t:'Hoarder', s:`${rcFmt(t.v)} gold earned`} : null; }],
  ];
  for(const [k, f] of cats){ const a = f(); if(a && res[a.x.h.id].length < 2) res[a.x.h.id].push([k, a.t, a.s]); }
  return res;
}
/* Rangliste: Platz nach dem Upload (asynchron); Gaeste laden nichts hoch */
function rcRank(won, el){
  const tile = el.querySelector('.rc-st.lb b'); if(!tile) return;
  const set = t => { if(tile.isConnected) tile.innerHTML = LB_TROPHY + t; };
  if(S.mode === 'guest' || !LB_URL){ set('–'); return; }
  const before = LB.last; let tries = 0;
  const poll = () => { if(!tile.isConnected) return;
    if(LB.last && LB.last !== before && LB.last.rank){ set('#' + LB.last.rank); return; }
    if(!LB.queue.length && !LB.qBusy){ set(LB.last && LB.last !== before ? '–' : '–'); return; }
    if(++tries > 40){ set('–'); return; }
    setTimeout(poll, 600); };
  set('…'); setTimeout(poll, 500);
}
function rcScore(won){
  try { const rs = S.rs; let deaths = 0; for(const id in rs.h) deaths += rs.h[id].falls || 0; const {fl, ol} = lbRooms(rs.fl, rs.ol); return lbScore({fl, ol, deaths, won:won ? 1 : 0, difficulty:S.difficulty || 'normal', dm:S.diffMult || undefined}); } catch(e){ return null; }
}
function rcClose(){ const e = document.getElementById('rcp'); if(e) e.remove(); }
{ const _rc = rsClose; rsClose = function(){ rcClose(); return _rc.apply(this, arguments); }; }
const rcOldShow = rsShow;   // alter Statistikschirm (mit Leaderboard-Knopf aus leaderboard.js), jetzt hinter "Full stats"
function rcFull(won){
  const el = document.getElementById('rcp'); if(el) el.style.display = 'none';
  try { rcOldShow(won, true); } catch(e){ console.error(e); }
  const old = document.getElementById('rsScreen'); if(!old){ if(el) el.style.display = ''; return; }
  try { const h = old.querySelector('.rs-head'); if(h && !h.querySelector('.rs-diff')){ const d = DIFFS[S.difficulty] ? S.difficulty : 'normal'; h.insertAdjacentHTML('beforeend', `<div class="rs-diff"><i class="dico dico-s">${diffIcon(d)}</i>${DIFFS[d].name}</div>`); } } catch(x){}
  const b = document.createElement('button'); b.className = 'mbtn b-sec rc-back'; b.id = 'rcBack'; b.textContent = '← Back to recap';
  b.onclick = ev => { ev.stopPropagation(); const o = document.getElementById('rsScreen'); if(o) o.remove(); if(typeof rsDeckClose === 'function') rsDeckClose(); const e2 = document.getElementById('rcp'); if(e2) e2.style.display = ''; };
  old.appendChild(b);
}
function rcMainMenu(){
  rsClose(); resetRunState(); const ps = document.getElementById('playerSide'); if(ps) ps.innerHTML = ''; S.runActive = false; S.mode = 'solo';
  Promise.resolve(leaveNet()).then(() => showTitle());
}
function rcTipPlace(cell){   // Tooltip der Reiseleiste im Bild halten (Buehne ist skaliert)
  const tip = cell.querySelector('.rc-tip'), st = document.getElementById('stage'); if(!tip || !st) return;
  tip.style.marginLeft = '0px';
  const r = tip.getBoundingClientRect(), s = st.getBoundingClientRect(), k = s.width / (st.offsetWidth || 1) || 1;
  let dx = 0; if(r.left < s.left + 6) dx = s.left + 6 - r.left; else if(r.right > s.right - 6) dx = s.right - 6 - r.right;
  tip.style.marginLeft = (dx / k) + 'px';
  tip.style.setProperty('--ar', (-dx / k) + 'px');
}
/* ---------- Endboss (Paket 11, nur bei FIN_ON): fuenfter Block "The Abyss" in der Reiseleiste ----------
   Zustand aus S.fin (finvote.js) und S.rs.fin (c30/finrun.js: {sanct, res, ph, t, parts}):
   win = Ommathra besiegt, lost = im Endkampf gefallen, left = nach Raum 40 gegangen, sanct = nur Sanctum, none = Run vorher beendet. Ohne FIN_ON kein Block, nichts aendert sich. */
const rcFinOn = () => { try { return typeof FIN_ON !== 'undefined' && !!FIN_ON; } catch(e){ return false; } };
function rcFinState(){
  if(!rcFinOn()) return null;
  const st = S.fin && S.fin.st, rf = (S.rs && S.rs.fin) || {};
  const sanct = !!(S.fin && (S.fin.hero || ['sanctum', 'boss', 'won', 'lost'].includes(st))) || !!rf.sanct;
  const k = st === 'won' || rf.res === 'won' ? 'win' : st === 'lost' || rf.res === 'lost' ? 'lost' : st === 'left' ? 'left' : sanct ? 'sanct' : 'none';
  return {k, sanct, ph:rf.ph | 0, t:rf.t | 0, parts:rf.parts || []};
}
const rcEyeG = (closed, w = 14, h = 10) => closed
  ? `<svg width="${w}" height="${h}" viewBox="0 0 28 20" class="rc-fg"><path d="M2 8 Q14 20 26 8" fill="none" stroke="#8a7aa8" stroke-width="2.4" stroke-linecap="round"/></svg>`
  : `<svg width="${w}" height="${h}" viewBox="0 0 28 20" class="rc-fg"><path d="M2 10 Q14 -2 26 10 Q14 22 2 10Z" fill="#2a1238" stroke="#ffcf5a" stroke-width="2"/><circle cx="14" cy="10" r="4" fill="#ffcf5a"/></svg>`;
function rcFinBlock(F, won){
  const miniOf = () => { try { const t = document.createElement('div'); t.innerHTML = OMMA.svg(4, {unr:0, w:44}); OMMA.pose(t, {t:1, lid:1, look:[0, 0], pupil:1}); return t.innerHTML; } catch(e){ return ''; } };
  const tip = (b, sub) => `<div class="rc-tip"><b>${rcEsc(b)}</b><span>${rcEsc(sub)}</span></div>`;
  const parts = F.parts.length ? F.parts.join(', ') : 'visited';
  const sc = F.sanct ? `<div class="rc-cell v p rc-fin-s"><div class="rc-pl"><div class="rc-pearl"></div></div>${tip('Sanctum of the Last Hope', parts.charAt(0).toUpperCase() + parts.slice(1) + '.')}</div>` : `<div class="rc-cell rc-fin-s"><div class="rc-pl"><div class="rc-sock"></div></div></div>`;
  let boss, lab = '';
  if(F.k === 'win'){ boss = `<div class="rc-cell v big boss end rc-fin-b"><div class="rc-pl"><div class="rc-ommi">${miniOf()}</div><div class="rc-endb">${RC_ICON.crown}</div></div>${tip('Ommathra, It That Remembers', `Defeated in ${F.t || '?'} turn${F.t === 1 ? '' : 's'}.`)}</div>`; lab = rcEyeG(false) + 'The Abyss'; }
  else if(F.k === 'lost'){ boss = `<div class="rc-cell v big boss end rc-fin-b lost"><div class="rc-pl"><div class="rc-ommi">${miniOf()}</div><div class="rc-endb">${RC_ICON.skull}</div></div>${tip('Ommathra, It That Remembers', `Fell to Ommathra, Phase ${F.ph || '?'}`)}</div>`; lab = rcEyeG(false) + 'The Abyss'; }
  else { boss = `<div class="rc-cell big boss rc-fin-b"><div class="rc-pl"><div class="rc-sock bs">${rcEyeG(true, 22, 16)}</div></div>${F.k === 'left' ? tip('The final descent', 'You left before the final descent.') : ''}</div>`; lab = rcEyeG(true); }
  return `<div class="rc-bio fin ${F.k}${F.k === 'win' || F.k === 'lost' ? '' : ' fut'}"><div class="rc-row">${sc}${boss}</div><div class="rc-bl">${lab}</div></div>`;
}
function recapShow(won, instant){
  if(!S.rs || FASTFWD || PREVIEW) return;
  try { lbRunEnd(won); } catch(e){}
  try { rsStop(); } catch(e){}
  { const o = document.getElementById('rsScreen'); if(o) o.remove(); } rcClose();
  try { if(typeof gxEvLayer !== 'undefined' && gxEvLayer){ gxEvLayer.remove(); gxEvLayer = null; } } catch(e){}   // liegengebliebenes Event-Ergebnisfenster
  try { const a = document.getElementById('anomFx'); if(a){ a.classList.remove('show'); a.innerHTML = ''; } } catch(e){}   // Anomaly-Ergebnis, falls nie weggeklickt
  const stage = document.getElementById('stage') || document.body, rs = S.rs;
  const D = rsData().heroes.map(x => Object.assign(x, {ex:rs.h[x.h.id] || {}}));
  const rooms = rcRooms(won), reached = Math.min(ROOMS_PER_RUN, S.room || 0), aw = rcAwards(D), FN = rcFinState(), finEnd = !!FN && (FN.k === 'win' || FN.k === 'lost');
  // ----- Kopfzeile -----
  const endRec = (rs.rm || [])[(rs.rm || []).length - 1];
  const cause = !won && endRec ? (endRec.t === 'event' && !endRec.en ? `during ${endRec.nm || 'an event'}` : endRec.en ? `to ${endRec.en}${endRec.ph ? `, Phase ${endRec.ph}` : ''}` : '') : '';
  const alive = D.filter(x => !x.h.dead).length, nb = Math.floor((S.room || 0) / BIOME_ROOMS);
  const subTxt = FN && FN.k === 'win' ? 'The abyss falls silent. <b>Ommathra</b> is defeated!'
    : FN && FN.k === 'lost' ? `The heroes cleared every biome, but fell to <b>Ommathra</b>${FN.ph ? `, Phase ${FN.ph}` : ''}.`
    : won ? (nb >= RUN_BIOMES ? 'All bosses have fallen. The dungeon is cleared!' : `The heroes leave the abyss after ${nb} biome${nb === 1 ? '' : 's'}.`) + (D.length > 1 ? ` <b>${alive} of ${D.length} heroes</b> made it out alive.` : alive ? '' : '')
    : `Fell ${cause ? `<b>${rcEsc(cause)}</b>, ` : ''}Room ${S.room}`;
  const score = rcScore(won);
  const stats = [['Time', rsFmtTime(rs.ms || 0)], ['Rooms', `${S.room} / ${ROOMS_PER_RUN}${FN && FN.sanct ? ' +2' : ''}`], ['Score', score == null ? '–' : rcFmt(score)], ['Leaderboard', '']];
  // ----- Reiseleiste -----
  const biomeAt = bi => { const k = (S.biomesSeen || [])[bi]; return k && BIOMES[k] ? BIOMES[k] : null; };
  let jr = '';
  for(let bi = 0; bi < RUN_BIOMES; bi++){
    const cells = rooms.slice(bi * BIOME_ROOMS, (bi + 1) * BIOME_ROOMS).map(c => {
      const big = c.t === 'elite' || c.t === 'boss' || (!c.vis && c.n % BOSS_EVERY === 0), cls = ['rc-cell', c.vis ? 'v' : '', c.vis && (c.n < reached || (FN && FN.sanct && c.n === ROOMS_PER_RUN)) ? 'p' : '', big ? 'big ' + (c.t === 'elite' ? 'elite' : 'boss') : '', c.end && !finEnd ? 'end' : ''].filter(Boolean).join(' ');
      let inner;
      if(!c.vis) inner = `<div class="rc-sock${c.n % BOSS_EVERY === 0 ? ' bs' : ''}"></div>`;
      else if(c.t === 'unk' || c.t === 'skip') inner = `<div class="rc-dot"></div>`;
      else inner = rcPl(c.b, c.t);
      const tip = c.vis ? `<div class="rc-tip"><b>${rcEsc(rcTipTitle(c))}</b><span>${rcEsc(rcTipSub(c))}</span></div>` : '';
      return `<div class="${cls}"><div class="rc-pl">${inner}${c.end && !finEnd ? `<div class="rc-endb">${won ? RC_ICON.crown : RC_ICON.skull}</div>` : ''}</div>${tip}</div>`; }).join('');
    const bm = biomeAt(bi), done = (bi + 1) * BIOME_ROOMS <= reached, cur = !done && bi * BIOME_ROOMS < reached;
    jr += `<div class="rc-bio${!done && !cur ? ' fut' : ''}"><div class="rc-row">${cells}</div>
      <div class="rc-bl"><em>${['I', 'II', 'III', 'IV'][bi]}</em>${bm && (done || cur) ? rcEsc(bm.name) : ''}${done ? '' : cur ? `` : ''}</div></div>`;
  }
  if(FN) jr += rcFinBlock(FN, won);
  // ----- Helden -----
  const RC_OBJ = [], RC_GOBJ = [];
  const heroHTML = x => {
    const h = x.h, v = x.v, dead = !!h.dead, pct = Math.round(Math.max(0, h.hp) / Math.max(1, h.maxHp) * 100), sp = h.spec && specOf(h.id, h.spec), cls = (HEROES[clsOf(h.id)] || {}).name || '';
    const art = (h.spec === 'acolyte' ? SPEC_ART['acolyte_' + corruptStage(h)] : (h.spec && SPEC_ART[h.spec])) || SVG[h.key] || '';
    const cards = rcTopCards(h).map(([k, n]) => {
      let c = (h.deck || []).filter(d => d.key === k).sort((a, b) => ((b.gems || []).length - (a.gems || []).length) || (((b.upgraded ? 1 : 0) + (isFoil(b) ? 1 : 0)) - ((a.upgraded ? 1 : 0) + (isFoil(a) ? 1 : 0))))[0] || {id:'rc' + k, key:k, gems:[]};
      const pb = CD_BUILD; CD_BUILD = true; let html = '';
      try { const el = makeCard(c); el.style.cssText += ';position:relative;margin:0;transform:none;left:auto;top:auto'; html = el.outerHTML; } catch(e){ html = `<div class="rc-nocard">${rcEsc((CARDS[k] || {}).name || k)}</div>`; }
      CD_BUILD = pb; RC_OBJ.push(c);
      return `<div class="rc-mc"><div class="rc-mcs" data-rcc="${RC_OBJ.length - 1}">${html}</div><div class="rc-cnt">×${rcFmt(n)}</div></div>`; }).join('');
    const gems = rcGems(h).map((g, i) => `<div class="rc-gem" data-rcg="${RC_GOBJ.push(g) - 1}" data-tip="${rcEsc(gemTitle(g))}">${gemSVG(Object.assign({}, g, {id:'rcg' + h.id + i}), 26)}<span>${rcEsc(GEM_TYPES[g.type].name)}</span></div>`).join('');
    const awh = (aw[h.id] || []).map(([k, t, s]) => `<div class="rc-aw" style="--a:${RC_AW[k][0]};--b:${RC_AW[k][1]}">${RC_ICON[k]}<b>${t}</b><span>${rcEsc(s)}</span></div>`).join('');
    const ck = typeof ckRecap === 'function' ? ckRecap(h) : null;   // Koop: Profilbild + Spielername statt Klassenzeile
    const fell = h.dead ? (x.ex.fr ? `Fell in Room ${x.ex.fr}` : 'Fallen') : `${Math.max(0, h.hp)} / ${h.maxHp} HP`;
    return `<div class="rc-pan rc-hero${dead ? ' dead' : ''}">
      <div class="rc-htop">
        <div class="rc-av" style="--bg:${(sp && sp.color) || '#4a3a66'}">${svgUid(art)}</div>
        <div class="rc-hinfo">
          <div class="rc-hn${(sp ? sp.name : heroLabel(h.id)).length > 14 ? ' lang' : ''}">${rcEsc(sp ? sp.name : heroLabel(h.id))}</div>${ck ? ck.line : `<div class="rc-hs">${rcEsc(cls)}</div>`}
          <div class="rc-hp"><i style="width:${pct}%"></i><span>${fell}</span></div>
        </div>${ck ? ck.av : ''}
      </div>
      <div class="rc-nums"><div><b>${rcFmt(v.dmg)}</b><small>Dealt</small></div><div><b>${rcFmt(v.blocked)}</b><small>Blocked</small></div><div><b>${rcFmt(v.heal)}</b><small>Healed</small></div><div class="g"><b>${rcFmt(h.gold || 0)}</b><small>Gold</small></div></div>
      <div class="rc-aws">${awh}</div>
      <div class="rc-cs"><div class="rc-lab">Most played</div><div class="rc-cards">${cards || '<div class="rc-none">No cards played</div>'}</div></div>
      <div class="rc-lab">Best gems</div>
      <div class="rc-gems">${gems || '<div class="rc-none">No gems</div>'}</div>
    </div>`;
  };
  // ----- Highlights (nur mit echten Daten) -----
  const HL = [];
  { let bh = null, bw = null; for(const x of D){ const b = x.ex.bh; if(b && b.n > 0 && (!bh || b.n > bh.n)){ bh = b; bw = x.h; } }
    if(bh && CARDS[bh.key]){ const c = {key:bh.key, upgraded:!!bh.up, foil:!!bh.fo, gems:[]};
      let art = ''; try { art = `<svg width="40" height="40" viewBox="0 0 54 54">${rcArt(bh.key)}</svg>`; } catch(e){}
      HL.push(['Biggest hit', art, `<b>${rcEsc(cardName(c))}</b> for <b class="n">${rcFmt(bh.n)}</b> damage`, `${rcEsc(heroLabel(bw.id))}, Room ${bh.r}`]); } }
  { let lf = null; for(const r of rs.rm || []){ if(r.tn > 0 && r.en && (!lf || r.tn > lf.tn)) lf = r; }
    if(lf && lf.tn >= 2){ const b = lf.b || (S.biomesSeen || [])[Math.floor((lf.n - 1) / BIOME_ROOMS)];
      HL.push(['Longest fight', `<div class="rc-hpl">${rcPl(b, lf.t === 'event' ? (lf.fk === 'elite' ? 'elite' : 'normal') : lf.t)}</div>`, `<b>${rcEsc(lf.en)}</b>, <b class="n">${lf.tn}</b> turns`, `Room ${lf.n}${rcBiomeName(b) ? ', ' + rcEsc(rcBiomeName(b)) : ''}`]); } }
  { const f = rs.ef;
    if(f){ let ic = '', nm = '';
      if(f.k === 'gem' && GEM_TYPES[f.ty]){ const g = {type:f.ty, tier:f.ti, fleeting:!!f.fl, id:'rcef'}; ic = `<div class="rc-hgem">${gemSVG(g, 40)}</div>`; nm = gemTitle(g); }
      else if(f.k === 'card' && CARDS[f.key]){ ic = `<svg width="40" height="40" viewBox="0 0 54 54">${rcArt(f.key)}</svg>`; nm = cardName({key:f.key, upgraded:!!f.up, foil:!!f.fo, gems:[]}); }
      if(nm) HL.push(['Best event find', ic, `<b>${rcEsc(nm)}</b>${f.ev ? ' from ' + rcEsc(rmEvName(f.ev) || f.ev) : ''}`, `${S.heroes[f.h] && D.length > 1 ? rcEsc(heroLabel(f.h)) + ', ' : ''}Room ${f.r}${rcBiomeName(f.b) ? ', ' + rcEsc(rcBiomeName(f.b)) : ''}`]); } }
  // ----- Aufbau -----
  const guest = S.mode === 'guest';
  const el = document.createElement('div'); el.id = 'rcp'; el.className = won ? 'win' : 'lose';
  el.innerHTML = `<div class="rc-head">
    <div class="rc-hl"><div class="rc-title">${won ? 'VICTORY' : 'DEFEAT'}</div>
      <div class="rc-sub">${won ? RC_ICON.crown : RC_ICON.skull}<span>${subTxt}</span></div></div>
    ${typeof diffRunBlock === 'function' ? diffRunBlock() : ''}
    <div class="rc-stats">${stats.map(([l, v], i) => `<div class="rc-st rc-pan${i === 3 ? ' lb' : ''}"><small>${l}</small><b>${i === 3 ? LB_TROPHY : ''}${v}</b></div>`).join('')}</div>
  </div>
  <div class="rc-jr rc-pan${FN ? ' has-fin' : ''}"><div class="rc-jh">THE JOURNEY<span>Hover a room for details</span></div><div class="rc-bios">${jr}</div></div>
  <div class="rc-heroes n${D.length}">${D.map(heroHTML).join('')}</div>
  ${HL.length ? `<div class="rc-hls" style="grid-template-columns:repeat(${HL.length},1fr)">${HL.map(([t, i, m, s]) => `<div class="rc-h rc-pan">${i}<div class="rc-ht"><small>${t}</small><div>${m}</div><em>${s}</em></div></div>`).join('')}</div>` : ''}
  <div class="rc-btns"><button class="b-sec" id="rcFull">Full stats</button><button class="b-sec" id="rcLb">${LB_TROPHY}Leaderboard</button>${guest ? '<div class="rc-wait">Waiting for the host to start a new run…</div>' : '<button class="b-pri" id="rcNew">New run</button>'}<button class="b-sec" id="rcMenu">Main menu</button></div>`;
  stage.appendChild(el);
  el.addEventListener('pointerdown', e => { e.stopPropagation(); const b = document.getElementById('rcBig'); if(b) b.remove(); });
  el.querySelector('#rcFull').onclick = () => rcFull(won);
  el.querySelector('#rcLb').onclick = () => lbOpen({won});
  el.querySelector('#rcMenu').onclick = () => rcMainMenu();
  { const nw = el.querySelector('#rcNew'); if(nw) nw.onclick = () => { if(nw.disabled) return; nw.disabled = true; setTimeout(() => { nw.disabled = false; }, 2500); restartRun(); }; }
  el.querySelectorAll('.rc-cell.v, .rc-fin-s, .rc-fin-b').forEach(c => c.addEventListener('mouseenter', () => rcTipPlace(c)));
  el.querySelectorAll('.rc-gem[data-rcg]').forEach(g => g.addEventListener('mouseenter', () => { try { const o = RC_GOBJ[+g.dataset.rcg]; g._tipHtml = `<div class="shx-tipgem">${gemTileHTML(o)}</div>`; showTip(g); } catch(e){} }));
  // Grosse Karte beim Drueberfahren (echter makeCard, Karte wie im Deck am Ende)
  el.querySelectorAll('.rc-mcs[data-rcc]').forEach(m => {
    const hide = () => { const b = document.getElementById('rcBig'); if(b) b.remove(); };
    m.addEventListener('mouseenter', () => { hide(); try {
      const pb = CD_BUILD; CD_BUILD = true; let cd; try { cd = makeCard(Object.assign({}, RC_OBJ[+m.dataset.rcc])); } finally { CD_BUILD = pb; }
      const b = document.createElement('div'); b.id = 'rcBig'; b.appendChild(cd); document.body.appendChild(b);
      const k = stageScale(); b.style.transformOrigin = '0 0'; b.style.transform = `scale(${k})`;
      const r = m.getBoundingClientRect(), w = b.offsetWidth * k, h = b.offsetHeight * k;
      let x = r.left + r.width / 2 - w / 2, y = r.top - h - 8; if(y < 8) y = Math.min(r.bottom + 8, innerHeight - h - 8);
      b.style.left = Math.max(8, Math.min(innerWidth - w - 8, x)) + 'px'; b.style.top = Math.max(8, Math.min(innerHeight - h - 8, y)) + 'px';
      requestAnimationFrame(() => b.classList.add('show')); } catch(e){} });
    m.addEventListener('mouseleave', hide);
  });
  { const v = document.getElementById('rsVeil'); if(v){ v.getAnimations().forEach(a => a.finish()); } else { const nv = document.createElement('div'); nv.id = 'rsVeil'; nv.className = won ? 'won' : 'lost'; nv.style.opacity = 1; nv.style.setProperty('--rsr', '-40%'); stage.insertBefore(nv, el); } }
  document.querySelectorAll('.gxl').forEach(l => l.style.opacity = 0);
  rcRank(won, el);
  if(!instant) rsSnd(won ? 'rest' : 'whoosh', won ? undefined : {d:.5, v:.06});
  requestAnimationFrame(() => el.classList.add('on'));
}
// 08.12.: nie schwarzer Schirm nach Sieg/Niederlage. Wirft die Recap-Anzeige (0.7.3: cardName ohne gems bei
// 'Best event find'), alter Statistikschirm; wirft der auch, schlichter Ergebnis-Kasten mit Main menu.
function rcFallback(won, err){
  try { console.error('recap failed', err); alog && alog('recap failed: ' + (err && err.message || err)); } catch(x){}
  rcClose();
  try { rcOldShow(won, true); } catch(e){ console.error(e); }
  if(document.getElementById('rsScreen')) return;
  const stage = document.getElementById('stage') || document.body;
  if(!document.getElementById('rsVeil')){ const v = document.createElement('div'); v.id = 'rsVeil'; v.className = won ? 'won' : 'lost'; v.style.opacity = 1; stage.appendChild(v); }
  const el = document.createElement('div'); el.id = 'rcp'; el.className = 'rc-safe on ' + (won ? 'win' : 'lose');
  el.style.cssText = 'position:absolute;inset:0;z-index:60;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:22px;opacity:1';
  el.innerHTML = `<div style="font:700 46px Georgia,serif;letter-spacing:.3em;color:${won ? '#f2d27a' : '#d8726a'}">${won ? 'VICTORY' : 'DEFEAT'}</div>`
    + `<div style="color:#cdbfd8;font-size:17px">Room ${S.room || 1}</div>`;
  const b = document.createElement('button'); b.className = 'mbtn'; b.style.cssText = 'width:auto;min-width:220px;align-self:center'; b.textContent = 'Main menu';
  b.onclick = ev => { ev.stopPropagation(); try { rcMainMenu(); } catch(e){ location.reload(); } };
  el.appendChild(b); stage.appendChild(el);
}
const RC_SEEN = new WeakSet();   // S.rs-Objekte, deren Ende schon angezeigt wurde (nur Anzeige-Merker, kein Spielzustand)
rsShow = function(won, instant){ try { if(S.rs) RC_SEEN.add(S.rs); } catch(x){} try { return recapShow(won, instant); } catch(e){ rcFallback(won, e); } };
// Waechter: Run verloren, aber kein Ende-Bildschirm, z. B. weil die Niederlage beim Koop-Nachspielen (Resync,
// FASTFWD/C3SV.resuming) passierte und rsBegin uebersprungen wurde -> Recap nachholen statt stehenbleiben.
{ let since = 0;
  setInterval(() => { try {
    const ph = S.phase, end = ph === 'lost';   // nur Niederlage: 'won' ist auch nach jedem Kampfsieg kurz gesetzt
    if(!end || !S.rs || RC_SEEN.has(S.rs) || PREVIEW || FASTFWD || (typeof C3SV !== 'undefined' && C3SV.resuming) || RS_T
      || document.getElementById('rcp') || document.getElementById('rsScreen') || document.querySelector('#overlay.show') || (typeof busy === 'function' && busy())){ since = 0; return; }
    if(!since){ since = Date.now(); return; }
    if(Date.now() - since < 2500) return;
    since = 0; alog && alog('recap watchdog: run ended without end screen (' + ph + ')'); rsBegin(false, 0);
  } catch(e){} }, 500); }
