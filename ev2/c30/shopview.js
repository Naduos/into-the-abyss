/* 25.12.: Vor dem Verlassen die Laeden ALLER Helden ansehen (kleine Helden-Reiter im Ladenkopf).
   Nur Anzeige auf dem eigenen Geraet: kein Netzverkehr, kein Eingriff in den Spielstand, nichts wird neu gewuerfelt
   (gezeigt wird, was in S.post[held].shop schon liegt). Fremde und bereits verlassene Laeden sind gesperrt.
   Nach shopscene.js laden: die Haken dort und in meta_fx.js laufen so fuer den gerade gezeigten Helden. */
{ let SHV = null;   // {id, at}: angesehener Held, gilt nur fuer diesen Raum
  let BASE = null, dirty = false;
  const at = () => `${S.room}:${S.biomeIdx}:${S.phase}`;
  const fin = () => S.phase === 'finsanctum' && !!S.fin;
  const shopOf = id => S.post && S.post[id] && S.post[id].kind === 'shop' ? S.post[id] : null;
  const gone = id => { const p = shopOf(id); if(!p) return true; return fin() ? !!(S.fin.ready || {})[S.roles[id]] : !!(p.ready || p.readySent || (mine(id) && p.shopDone)); };
  const LOCK = '<svg class="shs-lk" viewBox="0 0 14 16" aria-hidden="true"><path d="M3.6 7.4V5a3.4 3.4 0 0 1 6.8 0v2.4" fill="none" stroke="#120a16" stroke-width="3.6"/><path d="M3.6 7.4V5a3.4 3.4 0 0 1 6.8 0v2.4" fill="none" stroke="#d8d0e4" stroke-width="1.7"/><rect x="1.4" y="7" width="11.2" height="7.8" rx="1.8" fill="#b9aecb" stroke="#120a16" stroke-width="1.6"/><path d="M7 9.4v2.8" stroke="#120a16" stroke-width="1.8" stroke-linecap="round"/></svg>';
  const EYE = '<svg viewBox="0 0 16 12" aria-hidden="true"><path d="M1 6Q8 -2.6 15 6Q8 14.6 1 6Z" fill="#e8f2ff" stroke="#120a16" stroke-width="1.6" stroke-linejoin="round"/><circle cx="8" cy="6" r="2.7" fill="#3a6aa8" stroke="#120a16" stroke-width="1.2"/></svg>';
  const DONE = '<svg viewBox="0 0 14 14" aria-hidden="true"><circle cx="7" cy="7" r="6" fill="#5a5068" stroke="#120a16" stroke-width="1.6"/><path d="M4 7.2l2.2 2.2L10.2 5" fill="none" stroke="#e8e0f0" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const face = id => { let s = ''; try { s = lkPortrait(id, 34); } catch(e){} return s || heroPortrait(id, 26, true); };
  const owner = id => pName(S.roles[id]);

  function choose(id, base){
    if(!shopOf(id) || !shopOf(base)) return;
    hideKeywords();
    if(fin() && mine(id) && !gone(id)){ SHV = null; fin3Sel = id; S.post[id].shopDone = false; return fin3Show(); }   // eigener Held im Sanctum: wie an der Station wechseln
    SHV = id === base ? null : {id, at:at()};
    S.uiHero = base;
    showShop(S.heroes[base], S.post[base]);
    updateCounters(); hudGold();
  }
  function sendGold(from, to){
    const h = S.heroes[from]; if(!h) return;
    hideKeywords(); deselect();
    GOLDUI.from = from; S.viewOverride = from; GOLDUI.open = true; GOLDUI.amt = {};
    renderGoldSend(); $('#viewer').classList.add('show');
    const row = document.querySelector(`#vGrid .gs-row[data-to="${to}"]`); if(row) row.classList.add('shs-to');
  }

  const _sh = showShop; showShop = function(h, p){
    const base = h.id, list = heroList().filter(x => shopOf(x.id));
    const id = SHV && SHV.at === at() && shopOf(SHV.id) && S.heroes[SHV.id] ? SHV.id : base;
    if(id === base) SHV = null;
    const view = !mine(id) || gone(id);
    if(id !== base){ h = S.heroes[id]; p = S.post[id]; if(!view){ S.uiHero = id; hudGold(); } }
    const r = _sh.call(this, h, p);
    try { if(list.length > 1) deco(base, id, view, list); } catch(e){ console.error(e); }
    return r;
  };

  function deco(base, id, view, list){
    BASE = base;
    const h = S.heroes[id], ui = roomScreen.querySelector('.shx-ui'), head = ui.querySelector('.shx-head'), h1 = head.querySelector('h1');
    roomScreen.classList.add('shs'); if(view) roomScreen.classList.add('shs-view');
    const sm = h1.querySelector('small'); if(sm) sm.remove();
    if(view) head.querySelector('.shx-kick').textContent = `Viewing ${h.name}'s shop`;
    /* 26.12.: Reiter mit den Portraets bleiben stehen, solange nur das Gold wechselt */
    const sig = id + '|' + list.map(x => [x.id, x.name, mine(x.id), gone(x.id), owner(x.id), S.roles[x.id]].join()).join('|'), alt = h1.closest('.shs-row');
    if(alt && alt._sig === sig) list.forEach((x, i) => { const e = alt.querySelectorAll('.shs-tab em')[i], v = `${coinIcon}${x.gold}`; if(e && e._v !== x.gold){ e._v = x.gold; e.innerHTML = v; } });
    else {
    const row = document.createElement('div'); row.className = 'shs-row'; if(alt){ alt.before(h1); alt.remove(); } h1.before(row); row.appendChild(h1); row._sig = sig;
    const tabs = document.createElement('div'); tabs.className = 'shs-tabs n' + list.length; row.appendChild(tabs);
    for(const x of list){
      const mate = !mine(x.id), left = gone(x.id), b = document.createElement('button');
      b.className = 'shs-tab b-no' + (x.id === id ? ' cur' : '') + (mate ? ' mate' : '') + (left ? ' left' : ''); b.type = 'button'; b.dataset.id = x.id;
      b.setAttribute('aria-pressed', x.id === id ? 'true' : 'false');
      if(mate) b.style.setProperty('--pc', voteColor(S.roles[x.id]));
      b.dataset.tip = mate ? `${owner(x.id)}'s hero. You can look, not buy.${left ? '\nAlready left the shop.' : ''}` : left ? 'You already left this shop.' : x.id === id ? 'You are shopping for this hero.' : `Shop for ${x.name}`;
      b.innerHTML = `<span class="shs-face">${face(x.id)}</span><span class="shs-txt"><b>${x.name}</b><em>${coinIcon}${x.gold}</em></span>${left ? `<i class="shs-badge">${DONE}</i>` : mate ? `<i class="shs-badge">${EYE}</i>` : ''}`;
      b.onclick = () => choose(x.id, base);
      tabs.appendChild(b);
    }
    }
    const leave = head.querySelector('#shopLeave');
    if(!view){ const go = leave.onclick; leave.onclick = function(e){ SHV = null; return go.call(this, e); }; return; }
    /* nur ansehen: nichts klickbar, Preise mit Schloss, Verkaufen ersetzt durch den Hinweis */
    leave.onclick = null; leave.disabled = true; if(!leave.querySelector('.shs-lk')) leave.insertAdjacentHTML('afterbegin', LOCK); leave.setAttribute('aria-label', 'Leave Shop (locked)');
    ui.querySelectorAll('.mfx-lay').forEach(e => e.remove());
    ui.querySelectorAll('#shopCards .shop-item, #shopGems .shop-item').forEach(w => {
      const el = w.querySelector('.card, .gemtile'); if(el){ el.onclick = null; el.removeAttribute('data-price'); }
      delete w.dataset.price; const pr = w.querySelector('.price'); if(pr && !w.classList.contains('sold')) pr.insertAdjacentHTML('afterbegin', LOCK); });
    const sell = ui.querySelector('.shx-sell'), back = shopOf(base) && mine(base) && !gone(base) ? base : (list.find(x => mine(x.id) && !gone(x.id)) || {}).id;
    const from = back || (mine(base) ? base : (list.find(x => mine(x.id)) || {}).id);
    const gold = S.runActive && from && from !== id && !gone(id);
    const why = mine(id) ? 'You already left this shop.' : gone(id) ? `${owner(id)} already left this shop.` : `Only ${owner(id)} can buy here.`;
    sell.classList.add('shs-note');
    sell.innerHTML = `<h3>Look only</h3><p class="shs-why">${LOCK}<span>${why}</span></p>
      <p class="shs-bag">${h.gems.length ? `${h.gems.length} unused gem${h.gems.length === 1 ? '' : 's'} in the bag` : 'No unused gems in the bag'}</p>
      <div class="shs-btns">${back ? '<button type="button" class="shx-btn shs-back">Back to my shop</button>' : ''}${gold ? '<button type="button" class="shx-btn shs-gold">' + coinIcon + 'Send Gold</button>' : ''}</div>`;
    const bb = sell.querySelector('.shs-back'); if(bb) bb.onclick = () => choose(back, base);
    const gb = sell.querySelector('.shs-gold'); if(gb) gb.onclick = e => { e.stopPropagation(); sendGold(from, id); };
  }

  /* Koop: Aktionen fremder Helden zeichnen den Laden sonst nicht neu (runQueue) - Verkauft, Gold und Reiter sollen aber live sein */
  const _ex = execute; execute = async function(a){
    const other = S.phase === 'post' && a && a.h && S.heroes[a.h] && !mine(a.h);
    const r = await _ex.apply(this, arguments); if(other) dirty = true; return r; };
  const _rf = refreshUI; refreshUI = function(){
    const r = _rf.apply(this, arguments);
    if(dirty && !qRunning){ dirty = false;
      if(S.phase === 'post' && roomScreen.classList.contains('shs') && roomScreen.classList.contains('show') && BASE && S.heroes[BASE] && !gone(BASE)){ S.uiHero = BASE; showShop(S.heroes[BASE], S.post[BASE]); hudGold(); } }
    return r; };

  /* Sperre auch beim direkten Aufruf: fuer fremde (oder schon abgemeldete) Helden wird nichts gekauft, verkauft oder eingefroren */
  const _dp = dispatch; dispatch = function(a){
    if(a && a.h && (a.t === 'buy' || a.t === 'sellgem' || a.t === 'shopreroll' || (a.t === 'mfx' && a.k === 'lay')) && S.heroes && S.heroes[a.h]){
      if(!mine(a.h) || (S.phase === 'post' && shopOf(a.h) && S.post[a.h].ready)) return; }
    return _dp.apply(this, arguments); };

  const st = document.createElement('style'); st.id = 'shsCss'; st.textContent = `
.sms .shs-row{display:flex;align-items:center;gap:14px;height:36px}
.sms .shs-row h1{white-space:nowrap}
.sms .shs-tabs{display:flex;gap:6px;pointer-events:auto}
.sms .shs-row{margin-top:5px}
html body #roomScreen.sms .shs-tabs button.shs-tab{all:unset;box-sizing:border-box!important;position:relative!important;display:flex!important;align-items:center;gap:6px;width:114px;height:44px!important;min-height:0!important;margin:0!important;padding:0 6px 0 4px!important;border-radius:11px!important;cursor:pointer;background:linear-gradient(rgba(46,30,44,.96),rgba(18,11,22,.96))!important;border:2px solid #120a16!important;box-shadow:inset 0 0 0 1.5px rgba(232,184,74,.32),0 4px 10px rgba(0,0,0,.4)!important;text-shadow:none!important;-webkit-text-stroke:0!important;transform:none!important;filter:none!important}
html body #roomScreen.sms .shs-tabs.n2 button.shs-tab{width:168px;gap:9px}html body #roomScreen.sms .shs-tabs.n3 button.shs-tab{width:140px}
.sms .shs-tabs.n4 .shs-face{width:30px;height:30px}html body #roomScreen.sms .shs-tabs.n4 button.shs-tab{gap:4px;padding:0 3px 0 3px!important}
html body #roomScreen.sms .shs-tabs button.shs-tab:hover{box-shadow:inset 0 0 0 1.5px rgba(255,214,120,.8),0 4px 10px rgba(0,0,0,.4)!important}
html body #roomScreen.sms .shs-tabs button.shs-tab:focus-visible{outline:2px solid #fff!important;outline-offset:2px}
html body #roomScreen.sms .shs-tabs button.shs-tab.cur{background:linear-gradient(#77541f,#3d2910)!important;box-shadow:inset 0 0 0 2px #ffd46a,0 4px 12px rgba(0,0,0,.5)!important;cursor:default}
html body #roomScreen.sms .shs-tabs button.shs-tab.cur::after{content:"";position:absolute;left:50%;bottom:-9px;margin-left:-7px;width:0;height:0;background:none;border:7px solid transparent;border-bottom:0;border-top-color:#ffd46a;border-radius:0;filter:drop-shadow(0 1.5px 0 #120a16)}
html body #roomScreen.sms .shs-tabs button.shs-tab.mate{border-bottom:4px solid var(--pc)!important}
.sms .shs-face{flex:none;width:34px;height:34px;border-radius:50%;overflow:hidden;display:flex;align-items:flex-start;justify-content:center;background:#0c0810;box-shadow:0 0 0 1.5px #120a16,0 0 0 2.5px rgba(232,184,74,.45)}
.sms .shs-face svg{display:block;flex:none}.sms .shs-tabs.n4 .shs-face svg{width:30px;height:30px}
.sms .shs-tab.left .shs-face{filter:grayscale(.85) brightness(.75)}
.sms .shs-txt{display:flex;flex-direction:column;gap:1px;min-width:0;flex:1}
.sms .shs-txt b{font:700 10.5px/1.1 Inter,sans-serif;color:#efe4d2;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.sms .shs-tabs.n2 .shs-txt b{font-size:12px}
.sms .shs-tab.cur .shs-txt b{color:#fff2c8}
.sms .shs-txt em{display:flex;align-items:center;gap:3px;font:800 12px/1.1 Inter,sans-serif;font-style:normal;color:#ffd770}
.sms .shs-txt em svg{width:12px;height:12px;flex:none}
.sms .shs-badge{position:absolute;right:-4px;top:-6px;display:block;line-height:0}.sms .shs-badge svg{width:16px;height:14px}
.shs-lk{width:11px;height:13px;flex:none;vertical-align:-2px;margin-right:5px}
.sms.shs-view .shop-item .price{position:relative}.sms.shs-view .shop-item .price .shs-lk{position:absolute;left:-6px;top:-7px;margin:0;width:12px;height:14px}
.sms.shs-view .shx-kick{color:#a8d4ff}
html body #roomScreen.sms.shs-view .shx-head button#shopLeave{display:flex;align-items:center;cursor:not-allowed;filter:grayscale(1) brightness(.72)!important;opacity:.9;transform:none!important}
.sms.shs-view .shop-item .card,.sms.shs-view .shop-item .gemtile{cursor:default}
.sms.shs-view .shop-item:not(.sold) .price{filter:saturate(.55)}
.sms.shs-view #shopCards,.sms.shs-view #shopGems{opacity:1}
.sms .shx-row2>.shx-sell.shs-note{width:auto;justify-self:stretch;text-align:center;--pb:#8ab8e8}
.sms .shs-note p{margin:6px 0 0;font:600 13px/1.35 Inter,sans-serif;color:#efe4d2}
.sms .shs-note .shs-why{display:flex;align-items:center;justify-content:center;gap:3px;font-weight:800;color:#cfe6ff}
.sms .shs-note .shs-bag{font-size:11.5px;font-weight:500;color:#b4a8bc;margin-top:2px}
.sms .shs-btns{display:flex;justify-content:center;gap:10px;margin-top:10px}
.sms .shs-btns .shx-btn{display:inline-flex;align-items:center;gap:6px;margin:0;font-size:14px;padding:8px 16px}
.sms .shs-btns .shx-btn svg{width:15px;height:15px}
.gs-row.shs-to{box-shadow:0 0 0 2px #ffd46a;border-radius:10px}`;
  document.head.appendChild(st);
}
