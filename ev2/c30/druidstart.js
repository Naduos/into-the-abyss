/* === Druid: 2 Start-Spirits (07.12.) ===
   Heldenwahl: der Druide waehlt GENAU 2 von 5 Spirits, sie bestimmen die Zusatzkarten im Startdeck.
   Grunddeck: Arcane Pulse, Mana Barrier, 2x Nature's Touch. Paket je Spirit siehe DS_PKG (Bear: Barkskin, Ursine Swipe, Call of the Bear).
   Auswahl gehoert zum Spieler (Solo/Host: C3DS.mine, Gast: C3DS.mine + 'claim'-Nachricht, Host haelt NET.spirits[slot]).
   Start-Aktion traegt spirits:{heldenId:[a,b]} (deterministisch fuer alle Clients); ohne Angabe (Testwerkzeuge/Sim-Bot) waehlt der Seed 2 Spirits. */
const DS_ORDER = ['wolf', 'bear', 'deer', 'raven', 'spider'];
const DS_BASE = ['arcanepulse', 'manabarrier', 'naturestouch', 'naturestouch'];
const DS_PKG = {
  wolf:   ['c3_snapjaws', 'thornwhip', 'callwolf'],
  bear:   ['dbarkskin', 'c3_ursswipe', 'callbear'],
  deer:   ['c3_fawnbless', 'c3_fawnbless', 'calldeer'],
  raven:  ['c3_shroudfeath', 'c3_illomen', 'callraven'],
  spider: ['spiderbite', 'c3_silksnare', 'callspider'],
};
const DS_NAME = {wolf:'Wolf', bear:'Bear', deer:'Deer', raven:'Raven', spider:'Spider'};
const C3DS = {mine:[], view:[], run:{}, seed:1, flash:[], hint:''};
const dsNorm = a => DS_ORDER.filter(k => Array.isArray(a) && a.includes(k)).slice(0, 2);       // gueltig, ohne Doppelte, feste Reihenfolge
const dsValid = a => Array.isArray(a) && a.length === 2 && a[0] !== a[1] && a.every(k => DS_ORDER.includes(k));
const dsDeck = sp => { const n = dsNorm(sp); return DS_BASE.concat(...n.map(k => DS_PKG[k])); };
const dsPick = (seed, id) => { let x = ((+seed || 1) * 2654435761 + [...String(id)].reduce((a, c) => a * 31 + c.charCodeAt(0), 7)) >>> 0;
  x = Math.imul(x ^ (x >>> 15), 2246822519) >>> 0; const i = x % 5; x = Math.imul(x ^ (x >>> 13), 3266489917) >>> 0; const j = (i + 1 + x % 4) % 5; return dsNorm([DS_ORDER[i], DS_ORDER[j]]); };
{ const sp = (SPECS.mage || []).find(x => x.id === 'druid');
  const miss = DS_BASE.concat(...DS_ORDER.map(k => DS_PKG[k])).filter(k => !CARDS[k]);
  if(!sp) console.warn('druidstart: Spec druid fehlt');
  else if(miss.length) console.warn('druidstart: Karten fehlen', miss.join(','));
  else Object.defineProperty(sp, 'starter', {configurable:true, enumerable:true, get(){ return dsDeck(C3DS.view); }, set(v){}}); }   // Vorschau/Lesen: je nach gewaehlten Spirits

/* ---- Start: Spirits je Druide aus der Start-Aktion ---- */
{ const _sr = startRun; startRun = function(a){ C3DS.run = (a && a.spirits) || {}; C3DS.seed = a && a.seed; return _sr.apply(this, arguments); }; }
{ const _as = applySpec; applySpec = function(h, specId){
    if(specId !== 'druid') return _as.apply(this, arguments);
    const raw = C3DS.run && C3DS.run[h.id], sp = dsValid(raw) ? dsNorm(raw) : dsPick(C3DS.seed, h.id), prev = C3DS.view;
    C3DS.view = sp; let r;
    try { r = _as.apply(this, arguments); } finally { C3DS.view = prev; }
    h.dsp = sp.slice();
    return r; }; }
/* Start-Aktion (Solo/Host): {heldenId:[a,b]} fuer alle Druiden der Gruppe; ownerOf(id) -> Besitzer */
function c3DsStart(party, specs, ownerOf, mineOf){
  const o = {}; party.forEach(id => { if(specs[id] === 'druid'){ const s = mineOf(ownerOf(id)); if(dsValid(s)) o[id] = dsNorm(s); } }); return o; }
function c3DsAllSet(party, specs, ownerOf, mineOf){ return party.every(id => specs[id] !== 'druid' || dsValid(mineOf(ownerOf(id)))); }
function c3DsHostMine(slot){ return slot === 'host' ? C3DS.mine : ((NET.spirits || {})[slot] || []); }
/* Host: Nachricht 'claim' eines Gastes traegt dessen Spirits (immer, auch leer) */
function c3SpClaim(slot, d){
  if(!d || !Array.isArray(d.spirits)) return false;
  NET.spirits = NET.spirits || {}; const n = dsNorm(d.spirits), old = JSON.stringify(NET.spirits[slot] || []);
  NET.spirits[slot] = n; return JSON.stringify(n) !== old; }
{ const _ld = lobbyData; lobbyData = function(){ const d = _ld.apply(this, arguments); NET.spirits = NET.spirits || {}; NET.spirits.host = C3DS.mine.slice(); d.spirits = NET.spirits; return d; }; }

/* ---- Heldenwahl ---- */
const dsOwnerView = ctx => {                                          // wessen Auswahl zeigt die Vorschau? {owner, mine}
  const t = ctx && ctx.team && teamKeys().map(k => ctx.team[k]).find(x => x && x.spec === 'druid');
  const owner = t ? t.owner : ctx.me;
  return {owner, mine: owner === ctx.me, picked: !!t};
};
const dsOf = (ctx, owner) => owner === ctx.me ? C3DS.mine : dsNorm(ctx.mode === 'host' ? (NET.spirits || {})[owner] : ((NET.lobby && NET.lobby.spirits) || {})[owner]);
const dsMissing = ctx => {                                           // Druide(n) im Team ohne 2 Spirits: {own:Boolean, others:[Spielernamen]}
  const r = {own:false, others:[]}; if(!ctx || !ctx.team) return r;
  teamKeys().forEach(k => { const t = ctx.team[k]; if(!t || t.spec !== 'druid') return;
    if(dsValid(dsOf(ctx, t.owner))) return;
    if(t.owner === ctx.me) r.own = true; else r.others.push(typeof pName === 'function' ? pName(t.owner) : t.owner); });
  return r; };
const dsBlocked = ctx => { const m = dsMissing(ctx); return m.own; };
function dsClick(tile){
  const ctx = HSEL.ctx; if(!ctx) return; const k = tile.dataset.ds, ov = dsOwnerView(ctx); if(!ov.mine) return;
  const cur = C3DS.mine.slice(), i = cur.indexOf(k);
  if(i >= 0) cur.splice(i, 1);
  else if(cur.length >= 2){ return; }
  else { cur.push(k); C3DS.flash = DS_PKG[k].slice(); }
  if(i >= 0) C3DS.flash = [];
  C3DS.hint = ''; C3DS.mine = dsNorm(cur);
  if(ctx.mode === 'solo') return showSoloSelect();
  if(ctx.mode === 'host'){ NET.hostReady = false; sendLobby(); return renderHostLobby(); }
  const hk = teamKeys().find(x => ctx.team[x] && ctx.team[x].spec === 'druid' && ctx.team[x].owner === ctx.me);
  if(hk) NET.g && NET.g.emit('claim', {hero:hk, spec:'druid', spirits:C3DS.mine}).catch(() => {});
  drawHeroSelect();
}
function dsBlockHtml(ctx){
  const ov = dsOwnerView(ctx), sel = ov.mine ? C3DS.mine : dsOf(ctx, ov.owner), n = sel.length, full = n >= 2;
  const tiles = DS_ORDER.map(k => { const on = sel.includes(k), dim = !on && full;
    return `<button type="button" class="ds-tile ${on ? 'on' : ''} ${dim ? 'dim' : ''}" data-ds="${k}" ${ov.mine ? '' : 'disabled'} aria-pressed="${on}" title="${M2_SPIRITS[k].name}: ${M2_SPIRITS[k].fx}">
      <span class="ds-pic">${svgUid(SVG['card_sp_' + k] || '')}</span><b>${DS_NAME[k]}</b><i class="ds-chk">${on ? '✓' : ''}</i></button>`; }).join('');
  const title = C3DS.hint ? C3DS.hint : ov.mine ? 'Choose 2 Starting Spirits' : `${typeof pName === 'function' ? pName(ov.owner) : ov.owner}'s Starting Spirits`;
  return `<div class="ds-title ${C3DS.hint ? 'warn' : ''}"><b>${title}</b><span class="ds-count ${full ? 'ok' : ''}">${n}/2</span></div><div class="ds-tiles">${tiles}</div>`;
}
{ const _dhs = drawHeroSelect; drawHeroSelect = function(){
    const ctx = HSEL.ctx; if(!ctx) return _dhs.apply(this, arguments);
    const el = heroSelectEl(); let r;
    for(let pass = 0; pass < 2; pass++){
      const isD = HSEL.view && HSEL.view[1] === 'druid', ov = dsOwnerView(ctx);
      C3DS.view = isD ? (ov.mine ? C3DS.mine : dsOf(ctx, ov.owner)) : [];
      const key = JSON.stringify([isD, C3DS.view, C3DS.hint, C3DS.flash, ov.owner, ctx.me]);
      if(el._dsK !== key){ el._dsK = key; if(el._k){ el._k.dbody = null; el._k.foot = null; } }
      r = _dhs.apply(this, arguments);
      if(!(HSEL.view && HSEL.view[1] === 'druid') === !isD) break;      // Ansicht hat im ersten Durchlauf gewechselt: noch einmal
    }
    try { dsPost(el, ctx); } catch(e){ console.warn('druidstart', e); }
    return r; }; }
function dsPost(el, ctx){
  const isD = HSEL.view && HSEL.view[1] === 'druid', box = el.querySelector('.hs-dbody'); if(!box) return;
  const h3 = box.querySelector('h3'); let blk = h3 && h3.querySelector('.ds-box');
  if(!isD || !h3){ if(blk) blk.remove(); return; }
  const html = dsBlockHtml(ctx);
  if(!blk){ blk = document.createElement('div'); blk.className = 'ds-box'; h3.appendChild(blk); }
  const hs = svgSig(html); if(blk._h !== hs){ blk._h = hs; blk.innerHTML = html; }
  { const ov = dsOwnerView(ctx); blk.classList.toggle('need', ov.mine && C3DS.mine.length < 2); }   // sanftes Blinken, solange nicht genau 2 gewaehlt
  if(C3DS.flash.length){                                              // neue Paket-Karten kurz hervorheben
    const uniq = [...new Set(dsDeck(C3DS.view))], grid = box.querySelector('.hs-cards');
    if(grid) [...grid.children].forEach((c, i) => { if(C3DS.flash.includes(uniq[i])) c.classList.add('ds-new'); });
    C3DS.flash = []; el._dsK = null;
  }
}
/* Popup (Stil der Spiel-Dialoge) ueber der Heldenwahl */
function dsPopup(ctx, m){
  const el = heroSelectEl(); let pop = el.querySelector('#dsPop'); if(pop) pop.remove();
  const own = m.own, who = m.others.join(' and ');
  const head = own ? 'Choose 2 Starting Spirits for the Druid first.' : `${who} still has to choose 2 Starting Spirits for the Druid.`;
  const sub = own ? `You have chosen ${C3DS.mine.length} of 2. The Spirits decide the Druid's extra starting cards.` : 'The run can start as soon as the Druid player has chosen.';
  pop = document.createElement('div'); pop.id = 'dsPop';
  pop.innerHTML = `<div class="panel ds-panel"><h2>Starting Spirits</h2><p class="ds-p1">${head}</p><p class="ds-p2">${sub}</p><div class="mrow"><button class="mbtn" id="dsPopOk">OK</button></div></div>`;
  el.appendChild(pop);
  const close = () => { pop.remove();
    if(!own) return;
    HSEL.view = [clsOf(teamKeys().find(k => ctx.team[k] && ctx.team[k].spec === 'druid' && ctx.team[k].owner === ctx.me) || 'mage'), 'druid'];
    drawHeroSelect();
    const bx = el.querySelector('.ds-box'); if(bx){ try { bx.scrollIntoView({block:'nearest'}); } catch(e){} bx.classList.remove('pulse'); void bx.offsetWidth; bx.classList.add('pulse'); setTimeout(() => bx.classList.remove('pulse'), 1800); } };
  pop.querySelector('#dsPopOk').onclick = close; pop.addEventListener('click', ev => { if(ev.target === pop) close(); });
  const k = ev => { if(ev.key === 'Enter' || ev.key === 'Escape'){ ev.preventDefault(); document.removeEventListener('keydown', k, true); if(pop.isConnected) close(); } }; document.addEventListener('keydown', k, true);
  document.addEventListener('keydown', k, true);
  setTimeout(() => { const b = pop.querySelector('#dsPopOk'); b && b.focus(); }, 30);
}
/* Start ohne 2 Spirits: Popup statt Start (Solo, Host, Gast); Host wartet auf den Druiden-Spieler */
{ const _shs = showHeroSelect; showHeroSelect = function(ctx){
    if(ctx && ctx.onGo){ const og = ctx.onGo; ctx.onGo = function(){ const m = dsMissing(ctx); if(m.own){ dsPopup(ctx, m); return; }   /* 07.12.: nur der Druiden-Spieler bekommt den Hinweis; alle anderen duerfen Ready druecken (Start wartet ohnehin auf die Spirits, c3DsAllSet) */ return og.apply(this, arguments); }; }
    return _shs.apply(this, arguments); }; }
document.addEventListener('click', ev => { const t = ev.target.closest && ev.target.closest('#heroSelect .ds-tile'); if(t && !t.disabled){ ev.stopPropagation(); dsClick(t); } }, true);
