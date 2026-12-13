/* ---------- Oberfläche der neuen Events ----------
   Optionen erscheinen als bebilderte Objekte (EVI), nicht als Knopf-Raster. Pro Event höchstens 2–3 Standard-Knöpfe
   (Leave, Decline, Walk away …). Bei „pro Held“ wählt der gerade markierte eigene Held, Marken zeigen, wer was genommen hat. */
const evMeH = () => (S.party || []).find(id => mine(id) && !S.heroes[id].dead) || (S.party || []).find(mine);   // Stimme / Leave im Namen dieses Helden
const ev2Sel = {id:null};                                                    // lokal: welcher eigene Held gerade wählt
const ev2Pip = sl => `<span class="vpip" style="--vc:${voteColor(sl)}" title="${pName(sl)}">${(pName(sl) || '?').trim().charAt(0).toUpperCase()}</span>`;
const ev2Tok = h => `<span class="ev2-tok" title="${h.name}">${heroPortrait(h.id, 22, true)}</span>`;
function ev2Show(){
  const ev = S.event, D = EV2[ev.type], t = ev.type;
  const cls0 = `show event evx ev2 evx-${t}`; if(roomScreen.className !== cls0) roomScreen.className = cls0;
  roomScreen.style.setProperty('--ac', D.ac);
  if(!roomScreen.querySelector(`.evx-bg[data-t="${t}"]`))
    roomScreen.innerHTML = `<div class="evx-bg" data-t="${t}">${EVBG2[t]()}</div><div class="evx-shade"></div><div class="ev2-over"></div><div class="evx-ui"></div>`;
  const ui = roomScreen.querySelector('.evx-ui');
  const scroll = ui.querySelector('.ev2-scroll'), keep = scroll ? scroll.scrollTop : 0;
  let panel = '';
  if(D.mode === 'vote') panel = t === 'golem' && ev.stage === 'feed' ? ev2FeedHTML(ev) : ev2VoteHTML(ev);
  else if(D.mode === 'hero') panel = ev2HeroHTML(ev);
  else if(D.mode === 'mine') panel = ev2MineHTML(ev);
  else if(D.mode === 'guild') panel = ev2GuildHTML(ev);
  else if(D.mode === 'armory') panel = ev2ArmoryHTML(ev);
  else if(EV3_PANEL[D.mode]) panel = EV3_PANEL[D.mode](ev);
  const extraStory = D.storyNow ? D.storyNow(ev) : '';
  const story = D.story.map(p => `<p>${p}</p>`).join('') + (extraStory || `<p class="evx-rules">${D.rules}</p>`);
  const uiHtml = `<div class="ev2-scroll"><div class="evx-main ev2-main"><div class="evx-kicker">Event</div><h1>${D.name}</h1>
    <div class="evx-story">${story}</div>${panel}</div>${D.overlayTop ? `<div class="ev2-top-over">${D.overlayTop(ev)}</div>` : ''}</div>`;
  const claimHtml = ev2ClaimHTML(ev);
  /* Flackern vermeiden (Koop: jede fremde Stimme löst ev2Show aus): unveränderte Oberfläche bleibt stehen, und bereits gezeigte Marken/Stimm-Pips
     spielen ihre Einblend-Animation nicht erneut ab (nur neue Marken poppen). */
  /* 13.12.: Vergleich ohne SVG-Uid-Suffixe (heroPortrait/svgUid zählt bei jedem Aufruf hoch, sonst war das HTML nie gleich und alles wurde neu
     aufgebaut). Das eigene Auswahlfenster (ev2-claim) bleibt stehen, solange es sich nicht ändert – nur der Teil darüber wird ersetzt. */
  const nU = x => x.replace(/_u\d+(?=[")])/g, '_u');
  const uiN = nU(uiHtml), clN = nU(claimHtml), oldClaim = ui.querySelector(':scope > .ev2-claim');
  const sameUi = ui._h === uiN && ui._tw === ev.tieWin && ui._ch === clN && !!ui.querySelector('.ev2-scroll');
  if(!sameUi){
    const tokSig = u => new Set([...u.querySelectorAll('.ev2-tok,.vpip')].map(el => { const o = el.closest('[data-v]'); return (o ? o.dataset.v : '') + '|' + (el.title || '') + '|' + el.className; }));
    const had = ui.querySelector('.ev2-scroll') && ui._h ? tokSig(ui) : null;
    const sc0 = ui.querySelector(':scope > .ev2-scroll');
    if(sc0 && ui._ch === clN && (oldClaim || !claimHtml)){
      if(ui._h !== uiN || ui._tw !== ev.tieWin){ const tmp = document.createElement('div'); tmp.innerHTML = uiHtml; sc0.replaceWith(...tmp.childNodes); }
    } else ui.innerHTML = uiHtml + claimHtml;
    ui._h = uiN; ui._ch = clN; ui._tw = ev.tieWin;
    if(had) ui.querySelectorAll('.ev2-tok,.vpip').forEach(el => { const o = el.closest('[data-v]'); if(had.has((o ? o.dataset.v : '') + '|' + (el.title || '') + '|' + el.className)) el.style.animation = 'none'; });
    ui.querySelector('.ev2-scroll').scrollTop = keep;
  }
  const over = roomScreen.querySelector('.ev2-over');
  const overH = over ? (D.overlay ? D.overlay(ev) : '') : '';
  if(over && over._h !== overH){ over._h = overH; const cart0 = over.querySelector('.mine-cart'), d0 = cart0 ? cart0.style.getPropertyValue('--d') : null;
    over.innerHTML = overH;
    const cart = over.querySelector('.mine-cart');                       // Karren gleitet von der alten Tiefe zur neuen (statt zu springen)
    if(cart && d0 != null && d0 !== '' && cart.style.getPropertyValue('--d') !== d0){ const d1 = cart.style.getPropertyValue('--d'); cart.style.setProperty('--d', d0); cart.getBoundingClientRect(); requestAnimationFrame(() => cart.style.setProperty('--d', d1)); } }
  /* 13.12.: Kartenraster der eigenen Auswahl nur neu füllen, wenn sich die Wahl (Held, Angebot, Deck) geändert hat – sonst laufen bei jeder
     fremden Aktion makeCard + Einblendungen neu und Hover geht verloren. Die Builder (Basis + Wrapper) finden das Raster dann nicht und lassen es stehen. */
  const gk = ev2ClaimKey(ev), keepG = [...ui.querySelectorAll('.ev2-cgrid,.cit-cgrid')].filter(g => g._k === gk && g._hero === ev2ClaimHero(ev) && g.firstElementChild);
  keepG.forEach(g => { g._cls = g.className; g.className = 'cgrid ev2-gridkeep'; });
  try { ev2Bind(ev); } finally { keepG.forEach(g => { g.className = g._cls; }); }
  ui.querySelectorAll('.ev2-cgrid,.cit-cgrid').forEach(g => { g._k = gk; g._hero = ev2ClaimHero(ev); });
  if(ev.tieWin) ev2TieMark(ev);
}
const ev2ClaimHero = ev => { try { return evMyHeroes().find(x => ((ev.pend || {})[x.id] || []).length) || null; } catch(e){ return null; } };
function ev2ClaimKey(ev){
  try { const h = ev2ClaimHero(ev); if(!h) return '';
    return JSON.stringify([ev.type, h.id, ev.pend[h.id][0], (h.deck || []).map(c => [c.id, c.key, !!c.upgraded, !!c.foil, (c.gems || []).map(g => g.id + g.type + g.tier).join()])]);
  } catch(e){ return {}; }   // Fehler: nie gleich -> neu aufbauen
}
/* Gleichstand bei einer Abstimmung: Gewinner groß und leuchtend, Rest ausgegraut, Hinweis darunter (nur Anzeige) */
function ev2IsTie(ev){
  const slots = playerSlots(); if(slots.length < 2 || !slots.every(sl => ev.votes[sl])) return false;
  const cnt = {}; slots.forEach(sl => cnt[ev.votes[sl]] = (cnt[ev.votes[sl]] || 0) + 1);
  const top = Math.max(...Object.values(cnt));
  return Object.values(cnt).filter(v => v === top).length > 1;
}
async function ev2TieShow(ev, win){
  if(PREVIEW || FASTFWD || !ev2IsTie(ev)) return;
  ev.tieWin = win;
  try { if(roomScreen.classList.contains('show') && roomScreen.classList.contains('ev2')) ev2Show(); } catch(e){}
  try { AUDIO.sfx('ghit', {p:1}); } catch(e){}
  await new Promise(r => setTimeout(r, 1900));                          // feste Zeit, unabhängig von Game Speed
  delete ev.tieWin;
}
function ev2TieMark(ev){
  const ui = roomScreen.querySelector('.evx-ui'); if(!ui) return;
  const els = [...ui.querySelectorAll('[data-v]')]; if(!els.length) return;
  let name = '';
  els.forEach(el => { const w = el.dataset.v === ev.tieWin; el.classList.add(w ? 'ev2-tiewin' : 'ev2-tielose');
    if(w){ const b = el.querySelector('b'); name = (b ? b.textContent : el.childNodes[0] ? el.childNodes[0].textContent : '').trim(); } });
  ui.classList.add('ev2-tieing');
  const note = ui.querySelector('.evx-note'), html = `<div class="ev2-tiebanner"><span>Tie!</span> <b>${name || 'It'}</b> wins <small>${EV2[ev.type].hostTie ? 'the host decides' : 'the more careful option'}</small></div>`;
  if(note) note.outerHTML = html; else { const m = ui.querySelector('.ev2-main'); if(m) m.insertAdjacentHTML('beforeend', html); }
}
/* Ein bebildertes Objekt (Option) */
function ev2Obj(o, cls, top = ''){
  return `<button class="ev2-obj ${cls || ''}${o.off ? ' off' : ''}" data-v="${o.id}" ${o.off ? 'disabled' : ''}${o.style ? ` style="${o.style}"` : ''}>
    <div class="ev2-top">${top}</div>${o.deco || ''}<div class="ev2-ic">${EVI[o.icon] || ''}</div><b>${o.name}</b>${(o.lines || []).map(l => `<span>${l}</span>`).join('')}${o.off ? `<em class="ev2-off">${o.off}</em>` : ''}</button>`;
}
/* Abstimmung: Objekte mit Stimm-Kugeln; Optionen mit btn:true werden normale Knöpfe */
function ev2VoteHTML(ev){
  const opts = EV2_VOTES[ev.type](ev), mySl = myRole(), multi = playerSlots().length > 1;
  const pips = id => Object.keys(ev.votes).filter(sl => ev.votes[sl] === id).map(ev2Pip).join('');
  const objs = opts.filter(o => !o.btn).map(o => ev2Obj(o, `vote${ev.votes[mySl] === o.id ? ' mine' : ''}`, pips(o.id))).join('');
  const btns = opts.filter(o => o.btn).map(o => `<button class="evx-btn ev2-vbtn${ev.votes[mySl] === o.id ? ' mine' : ''}" data-v="${o.id}" ${o.off ? 'disabled' : ''}>${o.name}<span class="ev2-bpips">${pips(o.id)}</span></button>`).join('');
  const n = playerSlots().filter(sl => ev.votes[sl]).length;
  return `<div class="ev2-objs n${opts.filter(o => !o.btn).length}">${objs}</div>${btns ? `<div class="evx-btns">${btns}</div>` : ''}
    <p class="evx-note">${multi ? `Vote together – ${n}/${playerSlots().length} voted.${EV2[ev.type].hostTie ? ' On a tie, the host decides.' : ' On a tie, the more careful option wins.'}` : 'Choose for your group.'}</p>`;
}
/* Wahl pro Held: Heldenleiste + Objekte; wer gewählt hat, steht als Marke über dem Objekt */
function ev2HeroHTML(ev){
  const D = EV2[ev.type], W = D.who ? D.who(ev) : heroList().filter(h => !h.dead);
  const open = W.filter(h => mine(h.id) && !ev.picks[h.id]);
  if(!open.find(h => h.id === ev2Sel.id)) ev2Sel.id = open.length ? open[0].id : null;
  const cur = ev2Sel.id ? S.heroes[ev2Sel.id] : null;
  const opts = D.opts(ev);
  const strip = heroList().filter(h => !h.dead).map(h => {
    const isW = W.includes(h), ch = ev.picks[h.id], o = ch && opts.find(x => x.id === ch), my = mine(h.id), pend = (ev.pend[h.id] || []).length;
    const st = !isW ? (D.rowNote ? D.rowNote(ev, h) : '') : ch ? (pend ? 'choosing a card…' : `✓ ${o ? o.name : ''}`) : my ? (cur === h ? 'choosing…' : 'click to choose') : 'deciding…';
    return `<button class="ev2-hero${cur === h ? ' cur' : ''}${ch ? ' done' : ''}${!isW ? ' special' : ''}" data-h="${h.id}" ${my && isW && !ch ? '' : 'disabled'}>${heroPortrait(h.id, 30, true)}<span><b>${h.name}</b><small>${h.hp}/${h.maxHp} HP, ${h.gold} G</small><i>${st}</i></span></button>`;
  }).join('');
  const objs = opts.filter(o => !o.btn).map(o => {
    const off = cur && o.off ? o.off(cur) : '', ex = cur && o.extra ? o.extra(cur) : '';
    const toks = W.filter(h => ev.picks[h.id] === o.id).map(ev2Tok).join('');
    return ev2Obj({...o, off:cur ? off : '', lines:[o.fx + (ex ? ' ' + ex : '')]}, `hero${cur ? '' : ' wait'}`, toks);
  }).join('');
  const btns = opts.filter(o => o.btn).map(o => `<button class="evx-btn ev2-hbtn" data-v="${o.id}" ${cur ? '' : 'disabled'}>${o.name}<span class="ev2-bpips">${W.filter(h => ev.picks[h.id] === o.id).map(ev2Tok).join('')}</span></button>`).join('');
  const hint = cur ? `<b>${cur.name}</b> ${D.verb || 'chooses'}.` : W.some(h => !ev.picks[h.id]) ? 'Waiting for the others…' : '';
  return `<div class="ev2-heroes">${strip}</div><div class="ev2-objs n${opts.filter(o => !o.btn).length}">${objs}</div>
    ${btns ? `<div class="evx-btns">${btns}</div>` : ''}<p class="evx-note">${hint}</p>`;
}
/* Mine: Karren fährt auf den Schienen in die Tiefe; künftige Stufen bleiben verborgen */
const MINE_CRACKS = `<svg class="ev2-cracks" viewBox="0 0 200 120" preserveAspectRatio="none"><path class="c1" d="M8 14 L30 34 L22 52 L44 70" /><path class="c2" d="M192 18 L168 40 L178 60 L152 84 L160 104"/><path class="c3" d="M96 2 L104 26 L90 44 L110 62"/><path class="c4" d="M40 118 L58 96 L50 82 L74 66"/><path class="c5" d="M140 120 L130 98 L146 84 L132 64"/></svg>`;
function mineOverlay(ev){
  const d = ev.collapsed ? Math.max(0, ev.depth - 1) : ev.depth;
  return `<div class="mine-cart${ev.collapsed ? ' lost' : ''}" style="--d:${d}">${MINE_CART_SVG}${ev.collapsed ? '<div class="mine-rubble"></div>' : ''}</div>`;
}
function ev2MineHTML(ev){
  const loot = ev.collapsed ? '<span class="cart-lost">The cart is buried under rock.</span>'
    : `${ev.cart.gold ? `<span>${coinIcon} ${ev.cart.gold} gold per hero</span>` : ''}${ev.cart.gems.map(tr => `<span class="cg" style="--rc:${RARITY[RARITY_ORDER[tr - 1]].color}">${gemSVG({type:'damage', tier:tr}, 16)} ${RARITY[RARITY_ORDER[tr - 1]].name} gem for every hero</span>`).join('') || (ev.cart.gold ? '' : '<span class="cart-empty">Still empty.</span>')}`;
  const depth = `<div class="ev2-depth"><div class="ev2-ctitle">${ev.depth ? `Level ${ev.depth} – in the cart` : 'At the entrance'}</div>${loot}</div>`;
  if(ev.collapsed){ const {leftMe, lbl} = evLeaveInfo(ev); return `${depth}<div class="evx-btns"><button class="evx-btn pri" id="evLeave" ${leftMe ? 'disabled' : ''}>${lbl}</button></div>`; }
  const mySl = myRole(), pips = id => Object.keys(ev.votes).filter(sl => ev.votes[sl] === id).map(ev2Pip).join('');
  const dig = ev.depth < 5 ? `<button class="ev2-obj digbtn d${ev.depth}${ev.votes[mySl] === 'dig' ? ' mine' : ''}" data-v="dig" style="--crack:${Math.min(1, ev.depth / 4)}"><div class="ev2-top">${pips('dig')}</div>${MINE_CRACKS}<div class="ev2-ic">${EVI.dig}</div><b>Dig on</b><span>${['The first level looks quiet.', 'The timbers creak.', 'Dust trickles from above.', 'The timbers groan loudly.', 'The whole shaft is shaking.'][ev.depth]}</span></button>` : '';
  const take = `<button class="evx-btn ev2-vbtn${ev.votes[mySl] === 'take' ? ' mine' : ''}" data-v="take">${ev.depth ? 'Take the cart' : 'Leave'}<span class="ev2-bpips">${pips('take')}</span></button>`;
  return `${depth}<div class="ev2-objs mine-objs">${dig}</div><div class="evx-btns">${take}</div>`;
}
/* Gildenhaus */
function ev2GuildHTML(ev){
  const tiers = guildTiers(), names = ['Hearth', 'Armory', 'Vault', 'Throne'];
  const fx = ['All heroes heal 30%.', 'Every hero chooses 1 of 3 Rare cards.', 'Every hero gets an Epic gem.', 'Every hero gets a Legendary gem and removes a card for free.'];
  const bars = tiers.map((x, i) => { const prev = i ? tiers[i - 1] : 0, p = Math.max(0, Math.min(1, (ev.pot - prev) / (x - prev)));
    return `<div class="gt ${ev.pot >= x ? 'on' : ''}"><div class="gt-h"><b>${i + 1} – ${names[i]}</b><span>${x} gold</span></div><div class="gt-bar"><i style="width:${(p * 100).toFixed(0)}%"></i></div><small>${fx[i]}</small></div>`; }).join('');
  const ledger = heroList().map(h => `<div class="lg ${ev.benefactor === h.id ? 'top' : ''}">${heroPortrait(h.id, 22, true)}<span>${h.name}</span><b>${coinIcon} ${ev.ledger[h.id] || 0}</b></div>`).join('');
  const coins = ev.closed ? '' : evMyHeroes().filter(h => !h.dead).map(h => `<div class="gd"><span>${heroPortrait(h.id, 20, true)} ${h.name} <small>${coinIcon} ${h.gold}</small></span>${[10, 25, 50].map(v => `<button class="gcoin gdon" data-h="${h.id}" data-a="${v}" ${h.gold >= v ? '' : 'disabled'} title="Donate ${v} gold">${v}</button>`).join('')}<button class="gcoin all gdon" data-h="${h.id}" data-a="${h.gold}" ${h.gold ? '' : 'disabled'} title="Donate all your gold">All</button></div>`).join('');
  const {leftMe, lbl} = evLeaveInfo(ev);
  return `<div class="ev2-guild"><div class="ev2-pot"><div class="pot-sum">${coinIcon}<b>${ev.pot}</b><small>in the pot</small></div>${bars}</div>
    <div class="ev2-ledger"><div class="ev2-ctitle">The Ledger</div>${ledger}<div class="ev2-bene">Benefactor: the biggest donor (at least 50 gold) gets an extra Rare card choice.</div>${coins ? `<div class="ev2-ctitle" style="margin-top:4px">Drop coins into the pot</div>${coins}` : ''}</div></div>
    ${ev.closed ? '' : `<div class="evx-btns"><button class="evx-btn pri" id="evLeave" ${leftMe ? 'disabled' : ''}>${lbl === 'Leave' ? 'Close the ledger' : lbl}</button></div>`}`;
}
/* Kristall-Golem füttern */
function ev2FeedHTML(ev){
  const tiles = evMyHeroes().map(h => { const gs = h.gems.filter(g => !g.rune && g.tier < 6); return gs.length ? `<div class="fd"><b>${h.name}</b><div class="fd-gems">${sortGems(gs).map(g => `<div class="fdg" data-h="${h.id}" data-g="${g.id}">${gemTileHTML(g)}<small>${GOLEM_STATS[g.tier - 1].hp} HP, ${GOLEM_STATS[g.tier - 1].txt}</small></div>`).join('')}</div></div>` : ''; }).join('');
  return `<div class="ev2-feed"><div class="ev2-ctitle">Which gem does the golem get?</div>${tiles || '<p class="evx-note">Your heroes have no unsocketed gems – another player has to choose.</p>'}</div>`;
}
/* Waffenkammer: Schätze liegen in der Szene */
const ARMORY_SLOTS = [[38, 57.2], [52, 57.2], [65, 57.2], [71, 79], [21, 84], [41, 91], [56, 90], [86, 86]];   // % in der Szene (x, Oberkante der Fläche): Tisch, Regal, Boden
function ev2ArmoryHTML(ev){
  const next = evMyHeroes().find(h => !h.dead && !Object.values(ev.taken).includes(h.id));
  const who = next ? `<b>${next.name}</b> chooses a treasure.` : evMyHeroes().some(h => (ev.pend[h.id] || []).length) ? 'Make your choice.' : 'Waiting for the others…';
  return `<p class="evx-note ar-hint">${who} Hover a treasure to see what it does.</p>`;
}
function armoryOverlay(ev){
  const R = evRand(ev.layout), slots = ARMORY_SLOTS.map((s, i) => [s, R() + i * 0.001]).sort((a, b) => a[1] - b[1]).map(x => x[0]);
  const next = evMyHeroes().find(h => !h.dead && !Object.values(ev.taken).includes(h.id));
  return ev.items.map((it, i) => { const [x, y] = slots[i], tk = ev.taken[i] !== undefined;
    return `<div class="ar-item ${tk ? 'gone' : ''} ${next && !tk ? 'can' : ''}" data-i="${i}" style="left:${x}%;top:${y}%">${ARMORY_ART[it]}</div>`; }).join('');
}
/* Ausstehende Auswahl (Karte wählen, entfernen, upgraden, Foil) für den ersten eigenen Helden */
function ev2ClaimHTML(ev){
  const h = evMyHeroes().find(x => (ev.pend[x.id] || []).length); if(!h) return '';
  const c = ev.pend[h.id][0];
  if(c.kind === 'forage') return `<div class="evm ev2-claim"><div class="evm-head"><div><div class="evx-kicker">${EV2[ev.type].name}</div><h2>${h.name}: gold or a card?</h2></div><button class="evx-btn pri" id="ev2Gold">Take ${c.gold} gold</button></div>
    <p class="evx-note">Take the gold – or click one of the Uncommon cards instead.</p><div class="evm-scroll"><div class="cgrid ev2-cgrid" data-h="${h.id}"></div></div></div>`;
  const title = c.kind === 'cards' ? `${h.name}: choose a card${c.foil ? ' (Foil)' : ''}${c.bonus ? ' – Benefactor bonus' : ''}` : c.kind === 'upgrade' ? `${h.name}: upgrade a card` : c.kind === 'foil' ? `${h.name}: make a card Foil` : `${h.name}: remove a card`;
  const hint = c.kind === 'cards' ? 'Click a card to add it to your deck.' : c.kind === 'upgrade' ? 'Click a card to upgrade it.' : c.kind === 'foil' ? 'Click a card: it becomes Foil (+50% values) but gains Vanish.' : 'Click a card to remove it. Its gems go back to your bag.';
  return `<div class="evm ev2-claim"><div class="evm-head"><div><div class="evx-kicker">${EV2[ev.type].name}</div><h2>${title}</h2></div><button class="evx-btn" id="ev2Skip">Skip</button></div>
    <p class="evx-note">${hint}</p><div class="evm-scroll"><div class="cgrid ev2-cgrid" data-h="${h.id}"></div></div></div>`;
}
function ev2Bind(ev){
  const me = evMeH(), D = EV2[ev.type];
  roomScreen.querySelectorAll('.ev2-obj.vote, .ev2-vbtn, .ev2-obj.digbtn').forEach(b => b.onclick = () => { if(!b.disabled && me && !busy()){ if(b.classList.contains('digbtn')) mineSwingFx(b); dispatch({t:'ev', op:'vote', h:me, v:b.dataset.v}); } });
  roomScreen.querySelectorAll('.ev2-obj.hero, .ev2-hbtn').forEach(b => b.onclick = () => { if(!b.disabled && ev2Sel.id && !busy()) dispatch({t:'ev', op:'pick', h:ev2Sel.id, v:b.dataset.v}); });
  roomScreen.querySelectorAll('.ev2-hero').forEach(b => b.onclick = () => { if(b.disabled) return; ev2Sel.id = b.dataset.h; ev2Show(); });
  roomScreen.querySelectorAll('.gdon').forEach(b => b.onclick = () => { if(!b.disabled && !busy()) dispatch({t:'ev', op:'donate', h:b.dataset.h, amt:+b.dataset.a}); });
  roomScreen.querySelectorAll('.fdg').forEach(b => b.onclick = () => { if(!busy()) dispatch({t:'ev', op:'feedgem', h:b.dataset.h, gem:+b.dataset.g}); });
  const lv = $('#evLeave'); if(lv) lv.onclick = () => { if(me && !busy()) dispatch({t:'ev', op:'leave', h:me}); };
  roomScreen.querySelectorAll('.ar-item').forEach(el => {
    const it = ev.items[+el.dataset.i], A = ARMORY[it];
    el.dataset.tip = A.name; el._tipHtml = `<b>${A.name}</b><div style="margin-top:3px">${A.fx()}</div><div class="tpsub">${A.team ? 'Team treasure' : 'Personal treasure'}</div>`;
    el.onclick = () => { const h = evMyHeroes().find(x => !x.dead && !Object.values(ev.taken).includes(x.id)); if(h && ev.taken[+el.dataset.i] === undefined && !busy()) dispatch({t:'ev', op:'take', h:h.id, i:+el.dataset.i}); };
  });
  if(D.bind) D.bind(ev);
  // Auswahl-Fenster füllen
  const grid = roomScreen.querySelector('.ev2-cgrid'); if(!grid) return;
  grid.innerHTML = '';   // 10.12.: bleibt das HTML gleich (sameUi, z. B. nach der Wahl eines Mitspielers), wird nur neu gebunden – ohne Leeren hingen die Karten doppelt drin (6 statt 3)
  const h = S.heroes[grid.dataset.h], c = ev.pend[h.id][0];
  const send = o => { if(!busy()) dispatch({t:'ev', op:'claim', h:h.id, ...o}); };
  if($('#ev2Skip')) $('#ev2Skip').onclick = () => send(c.kind === 'cards' ? {i:-1} : {card:-1});
  if($('#ev2Gold')) $('#ev2Gold').onclick = () => send({i:-2});
  if(c.kind === 'cards' || c.kind === 'forage') c.keys.forEach((k, i) => { const el = makeCard({key:k, gems:[], foil:!!c.foil}); el.classList.add('pickable'); el.onclick = () => send({i}); grid.appendChild(el); });
  else sortCards(h.deck).forEach(card => {
    const ok = c.kind === 'upgrade' ? canUpgrade(card) : c.kind === 'foil' ? !card.foil : true;
    const w = document.createElement('div'); w.className = 'ev-card'; const el = makeCard(card); w.appendChild(el);
    if(ok){ el.classList.add('pickable'); el.onclick = () => c.kind === 'upgrade' ? showUpgradePreview(card, () => { if(busy()) return; const oe = makeCard(card); send({card:card.id}); gxUpgradeFx(oe, () => { const nc = h.deck.find(x => x.id === card.id); return nc && nc.upgraded ? makeCard(nc) : null; }); }) : (c.kind === 'remove' || c.kind === 'prune') ? (() => { if(busy()) return; try { gxPoofFx(el); el.style.visibility = 'hidden'; } catch(e){} setTimeout(() => send({card:card.id}), 900); })() : send({card:card.id}); }
    else { el.style.opacity = .45; w.insertAdjacentHTML('beforeend', `<div class="evbtns"><span class="keys">${c.kind === 'foil' ? 'Already Foil' : 'Already upgraded'}</span></div>`); }
    grid.appendChild(w);
  });
  grid.querySelectorAll('.card').forEach(x => { try { fitCardDesc(x); } catch(e){} });
}
const MINE_CART_SVG = `<svg viewBox="0 0 200 150" width="200" height="150"><ellipse cx="100" cy="140" rx="86" ry="8" fill="#000" opacity=".45"/>
  <path d="M20 40 L36 118 H164 L180 40Z" fill="#5a4a3a" stroke="#120a04" stroke-width="5"/><path d="M28 60 H172 M32 84 H168" stroke="#3a2a1a" stroke-width="4"/>
  <rect x="14" y="32" width="172" height="14" rx="4" fill="#7a6a5a" stroke="#120a04" stroke-width="4"/>
  <circle cx="58" cy="124" r="20" fill="#2a2a30" stroke="#0a0a0e" stroke-width="5"/><circle cx="58" cy="124" r="6" fill="#8a8e98"/><circle cx="142" cy="124" r="20" fill="#2a2a30" stroke="#0a0a0e" stroke-width="5"/><circle cx="142" cy="124" r="6" fill="#8a8e98"/>
  <path d="M30 38 Q60 6 92 28 Q120 2 150 26 Q166 20 172 38Z" fill="#8a7a6a" stroke="#120a04" stroke-width="3"/></svg>`;

/* Mine: sofortiges Feedback beim Graben (Spitzhacke schlägt zu, Steinsplitter), Fund springt in den Karren */
function mineSwingFx(b){
  if(gxOff()) return;
  const ic = b.querySelector('.ev2-ic'); if(ic) ic.animate([{transform:'rotate(0deg)'}, {transform:'rotate(-38deg) translateY(-3px)', offset:.35, easing:'ease-in'}, {transform:'rotate(18deg) translateY(2px)', offset:.55}, {transform:'rotate(0deg)'}], {duration:380});
  b.animate([{transform:'scale(1)'}, {transform:'scale(.96)', offset:.5}, {transform:'scale(1)'}], {duration:240});
  try { AUDIO.sfx('rock', {}); } catch(e){}
  const r = b.getBoundingClientRect(), L = gxLayer('', 900);
  for(let k = 0; k < 7; k++){ const e = document.createElement('i'), a = -Math.PI / 2 + (Math.random() - .5) * 2.4, d = 18 + Math.random() * 26, z = 3 + Math.random() * 4;
    e.style.cssText = `position:fixed;left:${r.left + r.width / 2}px;top:${r.top + r.height * .38}px;width:${z}px;height:${z}px;margin:${-z / 2}px;background:${k % 2 ? '#8a7a6a' : '#5a4a3a'};border-radius:2px;pointer-events:none`;
    L.appendChild(e); e.animate([{transform:'translate(0,0) rotate(0)', opacity:1}, {transform:`translate(${Math.cos(a) * d}px,${Math.sin(a) * d + 30}px) rotate(${Math.random() * 300}deg)`, opacity:0}], {duration:600, easing:'cubic-bezier(.2,.6,.5,1)', fill:'forwards'}); }
}
function mineFoundFx(ev, n){
  if(gxOff()) return;
  setTimeout(() => {
    const box = roomScreen.querySelector('.ev2-depth'); if(!box) return;
    box.animate([{boxShadow:'0 0 0 0 rgba(255,211,90,0)'}, {boxShadow:'0 0 22px 4px rgba(255,211,90,.55)', offset:.3}, {boxShadow:'0 0 0 0 rgba(255,211,90,0)'}], {duration:900});
    const last = box.querySelector('span:last-child'); if(last) last.animate([{transform:'scale(.6)', opacity:0}, {transform:'scale(1.12)', opacity:1, offset:.5}, {transform:'scale(1)', opacity:1}], {duration:420, easing:'ease-out'});
    try { AUDIO.sfx(n === 1 ? 'coinclink' : 'socket'); } catch(e){}
  }, 60);
}
