/* 09.12.: Kartenruecken-Oberflaeche: Reiter "Card Backs" im Achievement-Fenster, Freischaltung ueber Achievements (CARD_BACK_UNLOCK),
   Equip-Knopf in der Achievement-Meldung, Ruecken-Symbol in der Heldenwahl (Koop: Ruecken der Mitspieler an Namen und Plaetzen).
   Nutzt cardback.js (CARD_BACKS, cardBackEl, setCardBack, cardBackId) und achievements.js (ACH_DEFS, achOpen, achRender, achGrantReward, achToast).
   Besitz: in den Achievement-Daten (achLoad().cb) gespeichert und zusaetzlich live aus den erreichten Achievements berechnet (rueckwirkend).
   Ausgeruestet: localStorage 'abyssCardBack' (setCardBack). Test-Schalter: localStorage abyssCbAll='1' schaltet alle Ruecken frei.
   Neue Ruecken: Eintrag in CARD_BACKS (cardback.js) + Zeile in CARD_BACK_UNLOCK. */
/* Freischalt-Tabelle (Vorschlag, leicht aenderbar). Bedingung: ach:'id' | ach:['id', ...] (alle) | cat:'kategorie' (alle dieser Kategorie); hint = eigener Text. 'abyss' ist immer frei. */
const CARD_BACK_UNLOCK = {
  hard:   {ach:'aby_win'},            // Hard Mode      <- Into the Deep (Win a run at x2.5 or higher)
  grove:  {ach:'boss_morrgan'},       // Wildwood       <- Spirit-Bound (Morrgan, Raging Woods)
  moon:   {ach:'boss_malgrath'},      // Moonveil       <- Uncondemned (Malgrath, Eternal Night)
  citadel:{ach:'boss_gearheart'},     // Clockwork      <- Disarmed (Archimedes, Citadel)
  desert: {ach:'boss_khepri'},        // Sunscorch      <- Eclipse Averted (Khepri, Scorching Sands)
  peaks:  {ach:'boss_vaelor'},        // Frostpeak      <- Aegis Shattered (Vaelor, Shattered Peaks)
  crest:  {pct:25},                   // Royal Crest    <- 25 % aller Achievements
  astral: {pct:50},                   // Starchart      <- 50 %
  crystal:{pct:75},                   // Prism Heart    <- 75 %
  maelstrom:{pct:100},                // Prismatic Maelstrom <- 100 %
  omma:   {ach:'fin_abyssal'}         // It That Remembers <- The Abyss Remembers You (Ommathra bei x2.5+, nur mit FIN_ON; finrun.js laedt spaeter -> cbuInitRewards nachholen)
};
const CARD_BACK_SOON = [];   // Platzhalter fuer Meilensteine ohne Ruecken, z. B. {id:'_soon100', pct:100} (Coming soon)
const CBU = {};
const cbuPct = () => { const T = achTotals(); return T.all ? T.got / T.all * 100 : 0; };
const cbuReq = id => { const u = CARD_BACK_UNLOCK[id]; if(!u || u.pct) return []; if(u.cat) return ACH_DEFS.filter(d => d.cat === u.cat).map(d => d.id); return [].concat(u.ach || []).filter(a => achDef(a)); };
const cbuAll = () => { try { return localStorage.getItem('abyssCbAll') === '1'; } catch(e){ return false; } };
/* 21.12.: Ruecken mit Feld lvl gehoeren ab diesem Spielerlevel (cosm.js darf cosmLvlOwned(lvl) liefern, sonst Metaprogression direkt) */
function cbLvlOwned(id){ const L = CARD_BACKS[id].lvl; try { if(typeof cosmLvlOwned === 'function') return !!cosmLvlOwned(L); return typeof metaLoad === 'function' && (metaLoad().lvl | 0) >= L; } catch(e){ return false; } }
function cbOwned(id){
  if(id === 'abyss' || cbuAll()) return !!CARD_BACKS[id];
  if(CARD_BACKS[id] && CARD_BACKS[id].lvl) return cbLvlOwned(id);   // 21.12.: Level-Belohnungen (Spielerlevel)
  if(!CARD_BACKS[id] || !CARD_BACK_UNLOCK[id]) return false;
  try { if((achLoad().cb || {})[id]) return true; } catch(e){}
  const u = CARD_BACK_UNLOCK[id]; if(u.pct) return cbuPct() >= u.pct - 1e-9;
  const r = cbuReq(id); return r.length > 0 && r.every(a => achGot(a));
}
const cbBackOf = achId => Object.keys(CARD_BACK_UNLOCK).filter(b => CARDBACK_ON && CARD_BACKS[b] && cbuReq(b).includes(achId));
const cbPctBacks = () => Object.keys(CARD_BACK_UNLOCK).filter(b => CARD_BACKS[b] && CARD_BACK_UNLOCK[b].pct);
/* Belohnungstext + Vergabe-Haken (achGrantReward ist ein leerer Platzhalter in achievements.js; wir huellen ihn ein) */
function cbuInitRewards(){
  for(const b in CARD_BACK_UNLOCK){ if(!CARD_BACKS[b]) continue; for(const a of cbuReq(b)){ const d = achDef(a); if(!d) continue;
    const t = 'Card back: ' + CARD_BACKS[b].name; if(!d.reward) d.reward = t; else if(!d.reward.includes(t)) d.reward += ', ' + t; delete d.rewardId; } }
}
cbuInitRewards(); queueMicrotask(cbuInitRewards); addEventListener('load', cbuInitRewards);   // 10.12.: Achievements aus spaeter geladenen Modulen (finrun.js)
/* 10.12.: Ruecken eines noch geheimen Achievements: Name '???' (Kachel, Detail); Ruecken, deren Achievement es nicht gibt (z. B. FIN_ON aus), erscheinen gar nicht */
const cbuSecret = id => { if(cbOwned(id)) return false; const r = cbuReq(id); return r.length > 0 && r.some(a => { const d = achDef(a); return d && d.hidden && !achGot(a); }); };
const cbuName = id => cbuSecret(id) ? '???' : CARD_BACKS[id].name;
const cbuGone = id => { const u = CARD_BACK_UNLOCK[id]; return !!(u && (u.ach || u.cat) && !cbuReq(id).length && !cbuAll()); };
CBU.newBy = {};
{ const _g = achGrantReward; achGrantReward = function(def){ try { _g.apply(this, arguments); } catch(e){}
    try { const s = achLoad(); for(const b of cbBackOf(def.id)){ if(!cbuReq(b).every(a => achGot(a)) || (s.cb && s.cb[b])) continue;
      (s.cb = s.cb || {})[b] = Date.now(); (CBU.newBy[def.id] = CBU.newBy[def.id] || []).push(b); achSave(); } } catch(e){ console.warn('cardback_ui grant', e); } }; }
/* Prozent-Meilensteine: beim Freischalten (vor der Meldung) und beim Laden rueckwirkend vergeben */
function cbuPctGrant(achId){
  try { const s = achLoad(); for(const b of cbPctBacks()){ if((s.cb && s.cb[b]) || !cbOwned(b)) continue; (s.cb = s.cb || {})[b] = Date.now();
    if(achId) (CBU.newBy[achId] = CBU.newBy[achId] || []).push(b); achSave(); } } catch(e){}
}
{ const _t = achToast; achToast = function(d){ cbuPctGrant(d && d.id); return _t.apply(this, arguments); }; }
addEventListener('load', () => setTimeout(() => cbuPctGrant(null), 20));
/* ausruesten (+ im Koop erneut uebertragen, nur Anzeige) */
function cbEquip(id){
  if(!cbOwned(id)) return false; setCardBack(id); return true;
}
{ const _sc = setCardBack; setCardBack = function(id){ const r = _sc.apply(this, arguments);
    try { if(r){ cbuNetSend(); cbuSyncAll(); } } catch(e){} return r; }; }
/* eigener Platz: in der Heldenwahl/Lobby steht er in HSEL.ctx.me (S.mode ist dort noch nicht 'guest'), sonst myRole() */
const cbuMe = () => { try { const c = HSEL && HSEL.ctx; if(c && c.me && document.getElementById('heroSelect').classList.contains('show')) return c.me; } catch(e){} try { return NET.mySlot && S.mode !== 'solo' && S.mode !== 'host' ? NET.mySlot : myRole(); } catch(e){ return 'host'; } };
const cbuSlotBack = sl => { const id = sl === cbuMe() ? cardBackId : (NET.backs || {})[sl]; return CARD_BACKS[id] ? id : 'abyss'; };
function cbuNetSend(){
  try { if(!CARDBACK_ON || !NET || !NET.g || !NET.room && !NET.code) return; const me = cbuMe();
    if(me === 'host'){ if(typeof sendLobby === 'function') sendLobby(); }
    else NET.g.emit('cbk', {me:NET.me, back:cardBackId}).catch(() => {}); } catch(e){}
}
/* beim Laden: nicht freigeschalteten gespeicherten Ruecken zuruecksetzen */
/* 19.12.: cardBackId wird in cardback.js gesetzt, bevor spaetere Module (nm_backs.js usw.) ihre Ruecken in CARD_BACKS eintragen ->
   gespeicherten Ruecken hier nach dem Laden aller Module erneut aus localStorage uebernehmen (gilt fuer alle kuenftigen Ruecken) */
addEventListener('load', () => setTimeout(() => { try {
  let v = null; try { v = localStorage.getItem('abyssCardBack'); } catch(e){}
  if(v && v !== cardBackId && CARD_BACKS[v] && cbOwned(v)) setCardBack(v);
  else if(!cbOwned(cardBackId)) setCardBack('abyss');
  try { if(typeof mm2BadgeBack === 'function') mm2BadgeBack(); } catch(e){}
} catch(e){} }, 50));

/* ---------- Texte ---------- */
function cbuHint(id){
  if(CARD_BACKS[id] && CARD_BACKS[id].lvl) return `Reach player level ${CARD_BACKS[id].lvl}.`;
  const u = CARD_BACK_UNLOCK[id]; if(!u) return '';
  if(u.hint) return u.hint;
  if(u.pct) return `Unlock ${u.pct}% of all achievements.`;
  const r = cbuReq(id); if(!r.length) return 'Coming soon.';
  if(u.cat) return `Complete every ${achCatName(u.cat)} achievement.`;
  const ds = r.map(achDef); if(ds.length === 1){ const d = ds[0]; return d.hidden && !achGot(d.id) ? 'Unlock a secret achievement.' : (d.desc || d.name); }
  return `Complete ${ds.length} achievements: ${ds.map(d => d.name).join(', ')}.`;
}
function cbuJump(id){
  const r = cbuReq(id), u = CARD_BACK_UNLOCK[id];
  if(u.pct){ ACHW.cat = 'all'; ACHW.detail = null; try { achSnd('open'); } catch(e){} return achRender(); }
  if(!r.length) return;
  const w = document.getElementById('achWin'); if(!w) return;
  if(r.length === 1 && !u.cat){ const d = achDef(r[0]); ACHW.cat = d.cat; ACHW.detail = d.id; }
  else { ACHW.cat = u.cat || achDef(r.find(a => !achGot(a)) || r[0]).cat; ACHW.detail = null; }
  try { achSnd('open'); } catch(e){}
  achRender();
}

/* ---------- Reiter "Card Backs" ---------- */
/* Kein eigener Reiter mehr: Knopf rechts neben der Fortschrittsleiste (cbuBtn), Ansicht ueber ACHW.cat === 'backs' */
const cbuIds = () => Object.keys(CARD_BACKS).filter(k => CARD_BACKS[k] && !cbuGone(k));
const cbuLock = '<svg class="cbu-lk" viewBox="0 0 24 24" width="30" height="30" aria-hidden="true"><path d="M7.5 11V8a4.5 4.5 0 0 1 9 0v3" fill="none" stroke="#0b0612" stroke-width="5" stroke-linecap="round"/><path d="M7.5 11V8a4.5 4.5 0 0 1 9 0v3" fill="none" stroke="#c8bcd8" stroke-width="2.4" stroke-linecap="round"/><rect x="4.5" y="10.5" width="15" height="11" rx="2.4" fill="#8a7aa4" stroke="#0b0612" stroke-width="1.8"/><rect x="5.6" y="11.6" width="12.8" height="3" rx="1.4" fill="#fff" opacity=".18"/><circle cx="12" cy="15.6" r="1.8" fill="#1a1024"/><rect x="11.2" y="15.8" width="1.6" height="3.4" rx=".8" fill="#1a1024"/></svg>';
function cbuTile(id, big){
  const B = CARD_BACKS[id], own = cbOwned(id), eq = cardBackId === id, t = document.createElement('div');
  t.className = 'cbu-tile' + (own ? ' own' : ' lock') + (eq ? ' eq' : ''); t.dataset.b = id; t.style.setProperty('--cbglow', B.glow);
  const cw = document.createElement('div'); cw.className = 'cbu-cw'; cw.appendChild(cardBackEl(big || 74, {id, still:!own}));
  if(!own) cw.insertAdjacentHTML('beforeend', cbuLock);
  const tx = document.createElement('div'); tx.className = 'cbu-tx';
  const u = CARD_BACK_UNLOCK[id], req = cbuReq(id).map(achDef);
  tx.innerHTML = `<b>${achEsc(cbuName(id))}</b>` + (own
    ? `<span class="cbu-sub">${id === 'abyss' ? 'Always available.' : CARD_BACKS[id].lvl ? 'Player level ' + CARD_BACKS[id].lvl + ' reward.' : (u && u.pct ? 'Unlocked at ' + u.pct + '%.' : u && req.length ? achEsc(req.length === 1 ? 'Unlocked by ' + req[0].name : 'Unlocked') : 'Unlocked')}</span>`
    : `<span class="cbu-sub">${achEsc(cbuHint(id))}</span><em class="cbu-go">${u && u.pct ? 'Show progress ›' : req.length === 1 && !(req[0].hidden && !achGot(req[0].id)) ? achEsc(req[0].name) + ' ›' : req.length ? 'Show achievement ›' : ''}</em>`);
  if(own){ const bt = document.createElement('button'); bt.className = 'cbu-eqb b-no' + (eq ? ' on' : ''); bt.textContent = eq ? 'Equipped' : 'Equip'; bt.disabled = eq; bt.dataset.b = id;
    bt.onclick = ev => { ev.stopPropagation(); if(cbEquip(id)){ cbuRenderBody(); const n = document.querySelector('#achWin .cbu-tile.eq'); if(n){ n.classList.add('flash'); setTimeout(() => n.classList.remove('flash'), 700); } } };
    tx.appendChild(bt); }
  else if(req.length || (u && u.pct)) t.onclick = () => cbuJump(id);
  t.append(cw, tx); return t;
}
function cbuRenderBody(){
  const w = document.getElementById('achWin'); if(!w || ACHW.cat !== 'backs' || ACHW.detail) return;
  const body = w.querySelector('.ach-body'); if(!body) return; const st = body.scrollTop;
  const ids = cbuIds(), n = ids.filter(cbOwned).length, pct = ids.length ? Math.round(n / ids.length * 100) : 0;
  w.querySelector('.ach-sum').innerHTML = `<div class="ach-sum-t"><b>${n} / ${ids.length}</b> card backs unlocked</div><div class="ach-bar"><i style="width:${pct}%"></i></div><div class="ach-pct">${pct}%</div>`;
  body.innerHTML = ''; const g = document.createElement('div'); g.className = 'cbu-grid';
  ids.slice().sort((a, b) => (cbOwned(b) - cbOwned(a)) || (ids.indexOf(a) - ids.indexOf(b))).forEach(id => g.appendChild(cbuTile(id)));
  CARD_BACK_SOON.forEach(o => { const t = document.createElement('div'); t.className = 'cbu-tile lock soon'; const cw = document.createElement('div'); cw.className = 'cbu-cw soonc'; cw.innerHTML = '<div class="cbu-q"></div>' + cbuLock;
    const tx = document.createElement('div'); tx.className = 'cbu-tx'; tx.innerHTML = `<b>???</b><span class="cbu-sub">Coming soon.<br>Unlock ${o.pct}% of all achievements.</span>`; t.append(cw, tx); g.appendChild(t); });
  body.appendChild(g); body.scrollTop = st;
}
function cbuMarks(){
  const w = document.getElementById('achWin'); if(!w) return; const sum = w.querySelector('.ach-sum'); if(!sum) return;
  sum.querySelectorAll('.cbm-w').forEach(e => { const b = e.querySelector('.ach-bar'); if(b) e.parentNode.insertBefore(b, e); e.remove(); });
  if(ACHW.cat !== 'all' || ACHW.detail && false) { sum.classList.remove('cbm'); return; }       // Marker nur im Reiter All (Gesamtzaehlung)
  const bar = sum.querySelector('.ach-bar'); if(!bar) return; sum.classList.add('cbm');
  const wr = document.createElement('div'); wr.className = 'cbm-w'; bar.parentNode.insertBefore(wr, bar); wr.appendChild(bar);
  const pc = cbuPct(), L = Object.keys(CARD_BACK_UNLOCK).filter(b => CARD_BACKS[b] && CARD_BACK_UNLOCK[b].pct).map(b => ({pct:CARD_BACK_UNLOCK[b].pct, b}));
  CARD_BACK_SOON.forEach(o => { if(!L.some(x => x.pct === o.pct)) L.push({pct:o.pct, b:null}); });
  L.forEach(({pct, b}) => { const m = document.createElement('i'); m.className = 'cbm-m' + (pc >= pct - 1e-9 ? ' on' : '') + (b ? '' : ' soon'); m.style.left = pct + '%';
    m.title = pct + '%: ' + (b ? CARD_BACKS[b].name : 'Coming soon');
    if(b){ const cb = cardBackEl(13, {id:b, still:pc < pct}); cb.title = m.title; m.appendChild(cb); } else m.insertAdjacentHTML('beforeend', '<span class="cbm-q" title="' + m.title + '">?</span>');
    m.insertAdjacentHTML('beforeend', '<s></s>'); wr.appendChild(m); });
}
function cbuBtn(){
  const w = document.getElementById('achWin'); if(!w) return; const sum = w.querySelector('.ach-sum'); if(!sum) return;
  sum.querySelectorAll('.cbu-open').forEach(e => e.remove());
  const ids = cbuIds(), on = ACHW.cat === 'backs', b = document.createElement('button'); b.className = 'cbu-open b-no' + (on ? ' on' : ''); b.type = 'button';
  b.removeAttribute('title');
  const ic = document.createElement('i'); ic.appendChild(cardBackEl(16, {id:cardBackId, still:true})); b.appendChild(ic);
  b.insertAdjacentHTML('beforeend', `<u>Card Backs</u><span>${ids.filter(cbOwned).length}/${ids.length}</span>`);
  b.onclick = ev => { ev.stopPropagation(); ACHW.cat = on ? 'all' : 'backs'; ACHW.detail = null; try { achSnd('open'); } catch(e){} achRender(); };
  sum.appendChild(b); sum.classList.add('cbu-sum');
}
const cbuTabFix = () => {};
function cbuDetailFix(){
  const w = document.getElementById('achWin'); if(!w || !ACHW.detail) return; const rw = w.querySelector('.ach-det .ach-rw.big'); if(!rw) return;
  const L = cbBackOf(ACHW.detail);
  if(!L.length){ const d = achDef(ACHW.detail); if(d && d.reward && CBU_RW_ICON[d.id] && !(d.hidden && !achGot(d.id))){   // 10.12.: Belohnung ohne Ruecken (The scar)
      const row = document.createElement('div'); row.className = 'cbu-dr cbu-drx'; row.insertAdjacentHTML('beforeend', CBU_RW_ICON[d.id]); const s = document.createElement('span'); s.textContent = d.reward; row.appendChild(s);
      rw.parentNode.insertBefore(row, rw.nextSibling); } return; }
  const row = document.createElement('div'); row.className = 'cbu-dr';
  L.forEach(b => { const o = cbOwned(b), c = cardBackEl(34, {id:b, still:true}); if(!o) c.classList.add('dim'); row.appendChild(c);
    const s = document.createElement('span'); s.textContent = cbuName(b); row.appendChild(s);
    if(o){ const e = document.createElement('button'); e.className = 'cbu-eqb sm b-no' + (cardBackId === b ? ' on' : ''); e.textContent = cardBackId === b ? 'Equipped' : 'Equip'; e.disabled = cardBackId === b;
      e.onclick = () => { if(cbEquip(b)) achRender(); }; row.appendChild(e); } });
  rw.parentNode.insertBefore(row, rw.nextSibling);
}
{ const _r = achRender; achRender = function(){ const r = _r.apply(this, arguments);
    try { cbuRenderBody(); cbuMarks(); cbuBtn(); cbuDetailFix(); } catch(e){ console.warn('cardback_ui render', e); } return r; }; }
/* Reiter direkt oeffnen (Heldenwahl, Toast) */
function cbOpenTab(){ achOpen(); ACHW.cat = 'backs'; ACHW.detail = null; achRender(); }

/* ---------- Achievement-Meldung: Ruecken-Vorschau + Equip ---------- */
/* 10.12.: Belohnungen ohne Kartenruecken (z. B. Eye to Eye: 'The scar') in derselben Zeile wie neue Ruecken; Symbol aus CBU_RW_ICON */
const CBU_RW_ICON = {fin_normal:'<svg class="cbu-rwi" viewBox="0 0 40 40" width="30" height="30" aria-hidden="true"><circle cx="20" cy="20" r="18.4" fill="#1a0e24" stroke="#0b0612" stroke-width="2.4"/><circle cx="20" cy="20" r="16" fill="none" stroke="#c89a46" stroke-width="1.1" opacity=".7"/><path d="M5.5 21 Q20 8 34.5 21 Q20 34 5.5 21Z" fill="#3a1a5a" stroke="#0b0612" stroke-width="1.8" stroke-linejoin="round"/><circle cx="20" cy="21" r="6.6" fill="#b47cff" stroke="#0b0612" stroke-width="1.4"/><path d="M20 15.8 Q21.9 21 20 26.2 Q18.1 21 20 15.8Z" fill="#0b0612"/><circle cx="17.7" cy="18.6" r="1.2" fill="#fff" opacity=".7"/><path d="M14 6.5 L16.6 11.5 L14.8 15 L19 19.6 L17.4 23.6 L20.8 31" fill="none" stroke="#07040a" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M14 6.5 L16.6 11.5 L14.8 15 L19 19.6 L17.4 23.6 L20.8 31" fill="none" stroke="#c04a60" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M13.4 13.6 L17.6 15.8 M16.8 22.6 L21 24.6" stroke="#a89a9a" stroke-width=".9" stroke-linecap="round"/><path d="M9 12 Q12 7.4 17 5.6" fill="none" stroke="#fff" stroke-width="1" stroke-linecap="round" opacity=".3"/></svg>'};
function cbuRwToast(el, d){
  if(!d || !d.reward || !CBU_RW_ICON[d.id] || cbBackOf(d.id).length) return; el._extra = 1;
  const row = document.createElement('div'); row.className = 'cbu-tst'; row.style.setProperty('--cbglow', '#e6c860');
  row.insertAdjacentHTML('beforeend', CBU_RW_ICON[d.id]); const s = document.createElement('i'); s.innerHTML = `<small>New reward</small><em>${achEsc(d.reward)}</em>`; row.appendChild(s); el.appendChild(row);
}
function achToastExtra(el, d){
  try { cbuRwToast(el, d); } catch(e){}
  const L = (CBU.newBy[d.id] || []).filter(b => CARD_BACKS[b] && cbOwned(b)); if(!L.length) return; delete CBU.newBy[d.id]; el._extra = 1;
  const host = el;
  L.forEach(b => { const row = document.createElement('div'); row.className = 'cbu-tst'; row.style.setProperty('--cbglow', CARD_BACKS[b].glow);
    row.appendChild(cardBackEl(25, {id:b})); const s = document.createElement('i'); s.innerHTML = `<small>New card back</small><em>${achEsc(CARD_BACKS[b].name)}</em>`; row.appendChild(s);
    const bt = document.createElement('button'); bt.className = 'cbu-eqb sm b-no'; bt.textContent = cardBackId === b ? 'Equipped' : 'Equip'; bt.disabled = cardBackId === b;
    const stop = ev => { ev.stopPropagation(); ev.preventDefault(); };
    bt.addEventListener('pointerdown', ev => { stop(ev); if(bt.disabled) return; if(cbEquip(b)){ bt.textContent = 'Equipped'; bt.disabled = true; bt.classList.add('on'); } });
    bt.addEventListener('click', ev => ev.stopPropagation()); bt.addEventListener('mousedown', ev => ev.stopPropagation());
    row.appendChild(bt); host.appendChild(row); });
}

/* ---------- Heldenwahl: Symbol "aktueller Ruecken" + Ruecken der Mitspieler ---------- */
function cbuHeroSel(){
  const el = document.getElementById('heroSelect'); if(!el || !CARDBACK_ON) return; const ctx = (typeof HSEL !== 'undefined' && HSEL.ctx);
  const bar = el.querySelector('.hs-left .hs-sub');   // neben den Rollen-Filtern (Fusszeile ist durch die Schwierigkeitswahl voll)
  if(bar){ let b = bar.querySelector('.hs-cbbtn');
    if(!b){ b = document.createElement('button'); b.className = 'hs-cbbtn b-no'; b.type = 'button'; b.title = 'Card back';
      b.onclick = ev => { ev.stopPropagation(); cbOpenTab(); };
      const f = bar.querySelector('.hs-filter'); bar.insertBefore(b, f ? f.nextSibling : null); }
    if(b.dataset.back !== cardBackId || !b.firstChild){ b.dataset.back = cardBackId; b.innerHTML = ''; b.appendChild(cardBackEl(13, {id:cardBackId})); b.insertAdjacentHTML('beforeend', '<u>Card back</u>'); b.title = 'Card back: ' + CARD_BACKS[cardBackId].name + ' (click to change)'; } }
  if(ctx && ctx.mode !== 'solo' && ctx.players){
    const backOf = sl => cbuSlotBack(sl);
    el.querySelectorAll('.lobbyroster > span').forEach((sp, i) => { const sl = ctx.players[i]; if(!sl) return; const id = backOf(sl);
      let m = sp.querySelector(':scope > .hs-mb'); if(m && m.dataset.back === id) return; if(m) m.remove();
      m = document.createElement('i'); m.className = 'hs-mb'; m.dataset.back = id; m.title = pName(sl) + ': ' + CARD_BACKS[id].name; m.appendChild(cardBackEl(14, {id, still:true})); sp.insertBefore(m, sp.firstChild); });
    el.querySelectorAll('.hs-slot[data-cls]').forEach(s => { const t = ctx.team && ctx.team[s.dataset.cls]; if(!t) return; const id = backOf(t.owner);
      let m = s.querySelector(':scope > .hs-sb'); if(m && m.dataset.back === id) return; if(m) m.remove();
      m = document.createElement('i'); m.className = 'hs-sb'; m.dataset.back = id; m.title = pName(t.owner) + ': ' + CARD_BACKS[id].name; m.appendChild(cardBackEl(15, {id, still:true})); s.appendChild(m); });
  }
}
{ const _d = drawHeroSelect; drawHeroSelect = function(){ const r = _d.apply(this, arguments); try { cbuHeroSel(); } catch(e){ console.warn('cardback_ui hs', e); } return r; }; }
/* Lobby-Meldungen zeichnen nur bei Aenderungen neu: Ruecken der Mitspieler leicht nachziehen */
function cbuSyncAll(){ try { cbuHeroSel(); cbuTabFix(); } catch(e){} }
setInterval(() => { if(document.getElementById('heroSelect') && document.getElementById('heroSelect').classList.contains('show')) cbuSyncAll(); }, 700);
