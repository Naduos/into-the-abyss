/* ===== 13.12.: Anomaly (innen) und Forge (Kartenwahl) als eigene Event-Oberflaeche im Spielstil (Nutzerauftrag).
   Anomaly: nur die eigenen Helden (Tabs oben), Kartenraster des gewaehlten Helden, Klick = Transform (anomalyFx bleibt), fremde Spieler nur
   als kleine Statusanzeige. Forge: alle Helden als Tabs, Schmied-Risiko als Leiste, nur der Host kann klicken (Upgrade-Vorschau wie bisher),
   Gaeste sehen zu. Beide laufen ueber showEventWork (Basis-showEvent ruft es fuer Anomaly innen und Forge mit offener Ansicht auf,
   Patch in c30.py). Kein Flackern im Koop: Kopf/Tabs nur bei geaendertem HTML neu, Kartenraster nur bei geaendertem Deck/Tab. ===== */
const ANF = {sel:{}, ev:null};
const ANF_O = 'stroke="#0a0614" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"';
const ANF_HAMMER = `<svg viewBox="0 0 24 24"><path d="M10.6 11.2l-6.8 7a1.6 1.6 0 0 0 2.3 2.3l7-6.8z" fill="#8a5a30" ${ANF_O}/><path d="M9.2 4.6l4.4-2 7.8 7.8-2 4.4-2.4-2.4-1.6 1.6-5.4-5.4 1.6-1.6z" fill="#9aa4b8" ${ANF_O}/><path d="M12.2 4.4l1.4-.7" stroke="#fff" stroke-opacity=".35" stroke-width="1" fill="none" stroke-linecap="round"/></svg>`;
const ANF_EYE = `<svg viewBox="0 0 24 24"><path d="M2 12c2.6-4.4 6-6.6 10-6.6s7.4 2.2 10 6.6c-2.6 4.4-6 6.6-10 6.6S4.6 16.4 2 12z" fill="#c8bce0" ${ANF_O}/><circle cx="12" cy="12" r="3.4" fill="#3a2e52" ${ANF_O}/></svg>`;
const ANF_RIFT = `<svg viewBox="0 0 24 24"><path d="M12 1.8c2.6 3.4 3.8 6.8 3.8 10.2S14.6 18.8 12 22.2C9.4 18.8 8.2 15.4 8.2 12S9.4 5.2 12 1.8z" fill="#8a5aff" ${ANF_O}/><path d="M12 6.4c1.1 1.9 1.6 3.7 1.6 5.6s-.5 3.7-1.6 5.6c-1.1-1.9-1.6-3.7-1.6-5.6s.5-3.7 1.6-5.6z" fill="#e8dcff" ${ANF_O}/></svg>`;

/* Forge-Ansicht sichtbar? (gleiche Bedingung wie das alte Fenster: Entscheider immer, andere bis sie "Back" druecken) */
function anfForgeOn(ev){ try { return !!(ev && ev.type === 'forge' && ev.view && (decider() || evUi.noView !== ev.viewN)); } catch(e){ return false; } }
const anfOn = ev => !!ev && ((ev.type === 'anomaly' && ev.entered) || anfForgeOn(ev));
const anfN = svgSig;
const anfEsc = s => String(s == null ? '' : s).replace(/[&<>"]/g, ch => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'})[ch]);
const anfGold = n => `<span class="anf-gold">${coinIcon}<b>${n}</b></span>`;

function anfHeroes(ev){
  const all = heroList();
  return ev.type === 'anomaly' ? all.filter(h => mine(h.id)) : [...all.filter(h => mine(h.id)), ...all.filter(h => !mine(h.id))];   // eigene zuerst
}
function anfCur(ev, hs){
  const t = ev.type; let id = ANF.sel[t];
  if(!hs.find(h => h.id === id)){ const m = hs.find(h => mine(h.id)); id = (m || hs[0] || {}).id; ANF.sel[t] = id; }
  return S.heroes[id] || null;
}
/* Nutzer 26.12.: in der Forge wertet nur der Host auf, dafuer die Karten aller Helden. Gaeste sehen zu (Sperre auch beim Host: Anfrage-Pruefung in c30.py) */
const anfCanAct = (ev, h) => !!h && !h.dead && (ev.type === 'forge' ? decider() : mine(h.id));

function anfTabs(ev, hs, cur){
  return hs.map(h => {
    let sub = '', badge = '';
    if(ev.type === 'anomaly'){
      const n = anomTries(ev, h.id), cost = n * 10;
      sub = `Tries: ${n}, next: ${cost ? `<b class="${h.gold >= cost ? '' : 'anf-no'}">${cost} Gold</b>` : '<b class="anf-free">Free</b>'}`;
      badge = anfGold(h.gold);
    } else {
      const n = (ev.upBy || {})[h.id] || 0;
      sub = `Upgrades here: <b>${n}</b>`;
    }
    return `<div role="button" tabindex="0" class="anf-tab${h === cur ? ' cur' : ''}${mine(h.id) || anfCanAct(ev, h) ? '' : ' foreign'}" data-h="${h.id}" title="${anfEsc(h.name)}"><span class="anf-pt">${heroPortrait(h.id, 38, true)}</span>
      <span class="anf-tx"><span class="anf-nm"><b>${anfEsc(h.name)}</b>${badge}</span><small>${sub}</small></span></div>`;
  }).join('');
}

/* Schmied-Risiko: 5 Stufen (20 % je Upgrade), die Stufe des naechsten Upgrades leuchtet */
function anfRisk(ev){
  const next = Math.min(5, (ev.upgrades || 0) + 1), pct = next * 20;
  const seg = [1, 2, 3, 4, 5].map(i => `<i class="${i < next ? 'on' : i === next ? 'nx' : ''}" style="--k:${i}"></i>`).join('');
  return `<div class="anf-risk" title="Chance that the blacksmith comes back after the next upgrade"><span class="anf-hm">${ANF_HAMMER}</span>
    <span class="anf-rk"><small>Blacksmith returns</small><span class="anf-seg">${seg}</span></span><b class="anf-pct">${pct}%</b></div>`;
}

/* Anomaly im Koop: die Helden der anderen Spieler nur als kleine Marken (Versuche, ob schon fertig) */
function anfOthers(ev){
  const oth = heroList().filter(h => !mine(h.id)); if(!oth.length) return '';
  const done = sl => !!(ev.leaveOk || {})[sl];
  return `<div class="anf-oth"><small>Other players</small><span>${oth.map(h => { const sl = S.roles && S.roles[h.id], n = anomTries(ev, h.id), d = sl && done(sl);
    return `<span class="anf-om${d ? ' done' : ''}" title="${anfEsc((typeof pName === 'function' && sl ? pName(sl) + ': ' : '') + h.name)}, ${n} ${n === 1 ? 'try' : 'tries'}${d ? ', done' : ''}">${heroPortrait(h.id, 24, true)}<b>${d ? '&#10003;' : n}</b></span>`; }).join('')}</span></div>`;
}

function anfHead(ev, E){
  const t = ev.type, {leftMe, lbl} = evLeaveInfo(ev);
  const sub = t === 'anomaly'
    ? ['Click a card to throw it into the rift. It comes back as a different, random card.', 'Your first try is free, every further try costs 10 Gold more.']
    : [decider() ? 'Click a card to upgrade it, right-click to see all versions.' : 'The host picks the upgrades for all heroes. Right-click a card to see all versions.', 'Every upgrade makes it more likely that the blacksmith comes back.'];
  const side = t === 'anomaly' ? anfOthers(ev) + `<button class="evx-btn anf-btn" id="evLeave" ${leftMe ? 'disabled' : ''}>${lbl}</button>`
    : anfRisk(ev) + `<button class="evx-btn anf-btn" id="evmClose">Back</button>`;
  return `<div class="anf-ttl"><span class="anf-ic">${t === 'anomaly' ? ANF_RIFT : ANF_HAMMER}</span><div><div class="evx-kicker">Event</div><h1>${E.name}</h1>
    <p class="anf-sub">${sub.map(x => `<span>${x}</span>`).join('')}</p></div></div><div class="anf-side">${side}</div>`;
}

/* Zeile ueber dem Raster: was hier gerade geht */
function anfInfo(ev, cur){
  if(!cur) return '';
  if(ev.type === 'anomaly'){
    const cost = anomTries(ev, cur.id) * 10;
    if(cur.gold < cost) return `<span class="anf-warn">Not enough gold for the next try (${cost} Gold).</span>`;
    return `<span>${cost ? `The next try costs <b class="anf-gtx">${cost} Gold</b>.` : 'The next try is <b class="anf-free">free</b>.'}</span>`;
  }
  if(!anfCanAct(ev, cur)) return `<span class="anf-vobar">${ANF_EYE}<b>View only.</b> ${cur.dead ? 'This hero is down.' : 'Only the host can upgrade cards here.'}</span>`;
  const n = cur.deck.filter(canUpgrade).length;
  return `<span>${n ? `${n} card${n === 1 ? '' : 's'} can be upgraded.` : 'Every card of this hero is already upgraded.'}</span>`;
}

function anfGridKey(ev, cur){
  if(!cur) return '';
  const act = anfCanAct(ev, cur);
  return JSON.stringify([ev.type, cur.id, act, ev.type === 'anomaly' ? [anomTries(ev, cur.id), cur.gold >= anomTries(ev, cur.id) * 10] : 0,
    cur.deck.map(c => [c.id, c.key, !!c.upgraded, !!c.foil, (c.gems || []).map(g => g.id + g.type + g.tier).join()])]);
}

function anfFillGrid(grid, ev, cur){
  grid.innerHTML = '';
  if(!cur) return;
  const t = ev.type, act = anfCanAct(ev, cur);
  let cards = sortCards(cur.deck);
  if(t === 'forge') cards = cards.filter(canUpgrade);       // auch bei Gaesten: alle sehen dieselbe Auswahl. Regel 30.11.: Upgrade-Auswahl ohne aufgewertete/nicht aufwertbare Karten
  if(!cards.length){ grid.innerHTML = `<div class="anf-empty">${t === 'forge' ? 'Nothing left to upgrade here.' : 'No cards.'}</div>`; return; }
  const cost = anomTries(ev, cur.id) * 10;
  cards.forEach((c, i) => {
    const w = document.createElement('div'); w.className = 'anf-cw'; w.style.setProperty('--i', Math.min(i, 24));
    const el = makeCard(c); w.appendChild(el);
    el.oncontextmenu = e => { e.preventDefault(); e.stopPropagation(); showCardDetail(c); };
    if(t === 'anomaly'){
      const lock = !!(cardD(c).noRemove || cardD(c).punchCard), ok = act && !lock && cur.gold >= cost;
      if(ok){ el.classList.add('pickable'); w.classList.add('can');
        /* als <button> (b-no: ohne globalen Knopfstil), damit autoLeaveTick eine moegliche Aktion sieht und nicht automatisch verlaesst */
        w.insertAdjacentHTML('beforeend', `<button class="anf-tag b-no" tabindex="-1">${ANF_RIFT}Transform${cost ? ` <em>${cost} Gold</em>` : ' <em class="anf-free">Free</em>'}</button>`);
        el.onclick = () => { if(!busy()) dispatch({t:'ev', op:'transform', h:cur.id, card:c.id}); };
      } else { w.classList.add('off'); if(lock) w.insertAdjacentHTML('beforeend', `<span class="anf-tag show">Can't be transformed</span>`); }
    } else if(act){
      el.classList.add('pickable'); w.classList.add('can');
      w.insertAdjacentHTML('beforeend', `<button class="anf-tag b-no" tabindex="-1">${ANF_HAMMER}Upgrade</button>`);
      el.onclick = () => showUpgradePreview(c, () => { const oe = makeCard(c); dispatch({t:'ev', op:'forge', h:cur.id, card:c.id, stat:'up'});
        gxUpgradeFx(oe, () => { const nc = ((S.heroes[cur.id] || cur).deck || []).find(x => x.id === c.id); return nc && nc.upgraded ? makeCard(nc) : null; }); });
    } else w.classList.add('vo');
    { const tg = w.querySelector('button.anf-tag'); if(tg) tg.onclick = ev => { ev.stopPropagation(); el.click(); }; }   // 20.12.: Knopf unter der Karte ist selbst klickbar
    grid.appendChild(w);
  });
}

function anfRender(ev){
  const E = EVENTS[ev.type], t = ev.type;
  if(ANF.ev !== ev){ ANF.ev = ev; }
  let root = roomScreen.querySelector(':scope > .anf');
  if(!root || root.dataset.t !== t){
    roomScreen.innerHTML = '';
    root = null;
  }
  roomScreen.className = `show event evs-on anf-on anf-on-${t}`;
  roomScreen.style.setProperty('--ac', E.ac);
  if(!roomScreen.querySelector(':scope > .evx-bg')){
    const f = (typeof EVBG2 !== 'undefined' && EVBG2[t]) || EVBG[t]; let svg = ''; try { svg = f ? f() : ''; } catch(e){}
    roomScreen.insertAdjacentHTML('afterbegin', `<div class="evx-bg evs-back" data-t="anf-${t}">${svg}</div><div class="evs-shade"></div>`);
  }
  if(!root){
    roomScreen.insertAdjacentHTML('beforeend', `<div class="anf anf-${t}" data-t="${t}"><div class="anf-head"></div><div class="anf-tabs"></div>
      <div class="anf-info"></div><div class="anf-scroll"><div class="cgrid anf-grid"></div></div></div>`);
    root = roomScreen.querySelector(':scope > .anf');
  }
  const hs = anfHeroes(ev), cur = anfCur(ev, hs);
  const put = (sel, html) => { const el = root.querySelector(sel), n = anfN(html); if(el._h !== n){ el.innerHTML = html; el._h = n; return true; } return false; };
  const headNew = put('.anf-head', anfHead(ev, E));
  const tabsEl = root.querySelector('.anf-tabs'); tabsEl.className = `anf-tabs n${hs.length}`;
  put('.anf-tabs', anfTabs(ev, hs, cur));
  put('.anf-info', anfInfo(ev, cur));
  const grid = root.querySelector('.anf-grid'), sc = root.querySelector('.anf-scroll'), gk = anfGridKey(ev, cur);
  if(grid._k !== gk || grid._cur !== cur){   // 27.12.: auch neu, wenn der Spielstand neu geladen wurde (neue Heldenobjekte), sonst haengen die Karten an alten Daten
    const sameHero = grid._hero === (cur && cur.id), top = sc.scrollTop;
    anfFillGrid(grid, ev, cur); grid._k = gk; grid._hero = cur && cur.id; grid._cur = cur;
    grid.classList.toggle('anf-in', !sameHero);
    sc.scrollTop = sameHero ? top : 0;
  }
  if(headNew){
    const lv = root.querySelector('#evLeave');
    if(lv) lv.onclick = () => { const {leftMe} = evLeaveInfo(S.event); const m = (S.party || []).find(mine); if(m && !leftMe) dispatch({t:'ev', op:'leave', h:m}); };
    const cl = root.querySelector('#evmClose');
    if(cl) cl.onclick = () => { const e2 = S.event; if(!e2) return; if(decider()){ if(!busy()) dispatch({t:'ev', op:'forgeview', open:false}); } else { evUi.noView = e2.viewN; showEvent(); } };
  }
  root.querySelectorAll('.anf-tab').forEach(b => b.onclick = () => { if(ANF.sel[t] === b.dataset.h) return; ANF.sel[t] = b.dataset.h; anfRender(S.event); });
}

{ const _anfWork = showEventWork; showEventWork = function(ev){
  if(!anfOn(ev)) return _anfWork.apply(this, arguments);
  try { return anfRender(ev); } catch(e){ console.error('anforge', e); roomScreen.innerHTML = ''; return _anfWork.apply(this, arguments); }
}; }

/* Upgrades je Held in diesem Besuch (fuer die Tabs); laeuft bei allen Spielern in eventAction -> gleicher Stand */
{ const _anfEa = eventAction; eventAction = function(a){
  try { const ev = S.event;
    if(ev && a && a.op === 'forge' && ev.type === 'forge'){ const h = S.heroes[a.h], c = h && h.deck.find(x => x.id === a.card);
      if(c && canUpgrade(c)){ ev.upBy = ev.upBy || {}; ev.upBy[h.id] = (ev.upBy[h.id] || 0) + 1; } }
  } catch(e){}
  return _anfEa.apply(this, arguments);
}; }

/* 17.12. (Nutzer): Anomaly mit mehreren eigenen Helden – nicht automatisch verlassen, solange ein anderer eigener Held noch Gold fuer einen Versuch und eine verwandelbare Karte hat */
function anfOtherCan(ev){
  try { if(!ev || ev.type !== 'anomaly') return false;
    return heroList().some(h => anfCanAct(ev, h) && h.gold >= anomTries(ev, h.id) * 10 && (h.deck || []).some(c => !cardD(c).noRemove && !cardD(c).punchCard)); } catch(e){ return false; } }
