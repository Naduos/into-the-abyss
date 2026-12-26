# Gem-Bildschirm neu (28.11.): Reiter Socket / Fuse / Remove, Tasche links, Deck rechts, Ziehen, Vorschau
a = s.index('    <div class="gs-top">'); b = s.index('<div class="gs-deck" id="gsDeck"></div>', a) + len('<div class="gs-deck" id="gsDeck"></div>')
s = s[:a] + '''    <div class="gx-head"><div class="gx-title"><span id="gsKick"></span><h1 id="gsTitle">Gems</h1></div>
      <div class="gx-tabs" id="gsTabs"></div>
      <div class="gx-end"><span class="gx-gold" id="gsGold"></span><button id="gsContinue">Done</button></div></div>
    <div class="gs-hint" id="gsHint"></div>
    <div class="gx-main"><div class="gx-bag"><div class="gs-label">Gem bag</div><div class="gs-bag" id="gsBag"></div></div>
      <div class="gs-deck" id="gsDeck"></div><div class="gx-fuse" id="gsFuseView"></div></div>''' + s[b:]
a = s.index('/* ---------- Edelstein-Bildschirm ---------- */'); b = s.index('function openConfirm(', a)
s = s[:a] + r'''/* ---------- Edelstein-Bildschirm (neu 28.11.: Reiter Socket / Fuse / Remove, Tasche links, Deck rechts) ---------- */
let gsMode = 'socket', gsHero = null, gsSel = null, gsKey = null, gsFuse = [], gsNewId = null, gxDrag = null, gxDragged = false;
function showGemScreen(h, p, mode){
  hideOverlay();
  const newHero = gsKey !== h.id + ':' + S.fight;
  gsHero = h.id; gsKey = h.id + ':' + S.fight;
  if(newHero){ gsFuse = []; gsNewId = p.gem ? p.gem.id : null; gsSel = gsNewId; }
  if(mode) gsMode = mode; else if(newHero || gsMode === 'unsocket') gsMode = 'socket';
  $('#gemScreen').classList.add('show');
  renderGemScreen();
}
const GX_TAB = {socket:'Socket gem', fuse:'Fuse gems', remove:'Remove card'};
function gxFuseGroups(h){ const g = {}; h.gems.forEach(x => { if(!x.rune && x.tier < 5) (g[x.tier] = g[x.tier] || []).push(x); }); return g; }
function gxTile(g, cls, isNew, full){                                 // Symbol + Name; full (Beutel links): Kurzfassung aus gemshort.js, voller Text im Tooltip
  const t = g.rune ? null : GEM_TYPES[g.type], sel = full || cls.includes('sel');
  const name = g.rune ? RUNE_TYPES[g.type].name : `${g.fleeting ? '<span class="fleet">Fleeting</span> ' : ''}${t.name}`;
  const fx = g.rune ? runeFxOf(g) : gemFx(g);
  const only = g.rune ? 'Rift Architect only' : [t.spec ? ((Object.values(SPECS).flat().find(x => x.id === t.spec) || {}).name || 'Other') + ' only' : '', t.attackOnly && !t.noOnlyLabel ? (t.skillDebuff ? 'Attacks and single-target Skills' : 'Attacks only') + (t.noAoe ? ' (not ALL-enemy)' : '') : ''].filter(Boolean).join(', ');
  const plain = x => x.replace(/<[^>]+>/g, '').replace(/"/g, '&quot;'), extra = t && t.tipExtra ? t.tipExtra : '';
  const tip = full ? ` data-tip="${plain(fx + (only ? '\n' + only : '') + (extra ? ' ' + extra : ''))}" data-tiph="${encodeURIComponent(`<b style="color:${gemColor(g)}">${name}</b><div class="gxtip-fx">${fx}</div>${only ? `<div class="gxtip-only">${only}</div>` : ''}${extra ? `<div class="gxtip-ex">${extra}</div>` : ''}`)}"`
    : sel ? '' : ` data-tip="${plain(fx + (only ? ', ' + only : '') + (extra ? ' ' + extra : ''))}"`;
  return `<div class="gxt ${cls}" data-id="${g.id}" style="--sr:${gemColor(g)}"${tip}>${gemSVG(g, 30)}
    <div class="gxt-t"><b>${name}</b><small>${g.rune ? (typeof runeRarOf === 'function' ? RARITY[runeRarOf(g)].name + ' Rune' : 'Rune') : RARITY[gemRarity(g)].name}</small>${full ? `<div class="gxt-fx">${gemShort(g, fx)}</div>` : sel ? `<div class="gxt-fx">${fx}</div>${only ? `<div class="gxt-only">${only}</div>` : ''}` : ''}</div>${isNew ? '<i class="gxt-new">NEW</i>' : ''}</div>`;
}
function gxPreselectFuse(h){
  const groups = gxFuseGroups(h), tr = Object.keys(groups).map(Number).sort((a, b) => a - b).find(t => groups[t].length >= 3);
  gsFuse = tr ? groups[tr].slice(0, 3).map(g => g.id) : [];
}
function renderGemScreen(){
  const h = S.heroes[gsHero], p = S.post[gsHero];
  if(!h || !p || !$('#gemScreen').classList.contains('show')) return;
  const camp = gsMode === 'unsocket';
  if(p.lastFused && h.gems.find(g => g.id === p.lastFused) && !camp && !p.fuseShown){ gsSel = gsNewId = p.lastFused; p.fuseShown = true; }
  if(!h.gems.find(g => g.id === gsSel)) gsSel = h.gems.length ? sortGems(h.gems)[0].id : null;
  gsFuse = gsFuse.filter(id => h.gems.find(g => g.id === id));
  const groups = gxFuseGroups(h), nFuse = Object.values(groups).filter(a => a.length >= 3).length;
  const canRemove = !p.removed && h.gold >= removeCost(h) && h.deck.length > MIN_DECK;
  const whyRemove = p.removed ? 'Already removed a card after this fight' : h.deck.length <= MIN_DECK ? `The deck needs more than ${MIN_DECK} cards` : h.gold < removeCost(h) ? `${h.name} has only ${h.gold} Gold` : '';
  $('#gemScreen').dataset.m = gsMode;
  $('#gsKick').textContent = h.name;
  $('#gsTitle').textContent = camp ? 'Take a Gem Out' : gsNewId && gsNewId === p.lastFused && h.gems.find(g => g.id === gsNewId) ? 'Gem Fused!' : p.gem ? 'Gem Found!' : 'Gems';
  $('#gsTabs').innerHTML = camp ? '' : ['socket', 'fuse', 'remove'].map(m => {
    const sub = m === 'socket' ? String(h.gems.length) : m === 'fuse' ? (nFuse ? `${nFuse} ready` : '') : `${coinIcon}${removeCost(h)}`;
    const off = m === 'socket' ? !h.gems.length : m === 'fuse' ? !nFuse : !canRemove;
    return `<button class="gxtab ${gsMode === m ? 'on' : ''} ${off ? 'off' : ''}" data-m="${m}">${GX_TAB[m]}${sub ? `<small>${sub}</small>` : ''}</button>`;
  }).join('');
  $('#gsTabs').querySelectorAll('.gxtab').forEach(b => b.onclick = () => { if(gsMode === b.dataset.m) return; gsMode = b.dataset.m; gsFuse = []; if(gsMode === 'fuse') gxPreselectFuse(h); renderGemScreen(); });
  $('#gsGold').innerHTML = camp ? '' : `${coinIcon}${h.gold}`;
  const left = h.gems.length;
  $('#gsContinue').innerHTML = camp ? 'Back<small>to the campfire</small>' : `Done<small>${left ? `${left} gem${left === 1 ? '' : 's'} stay${left === 1 ? 's' : ''} in your bag` : 'Bag is empty'}</small>`;
  const gem = gsMode === 'socket' ? h.gems.find(g => g.id === gsSel) : null;
  $('#gsHint').innerHTML = camp ? `Click a card to take <b>one gem</b> out. It goes back into ${h.name}'s bag.`
    : gsMode === 'remove' ? (canRemove ? `Click a card to <b>remove it</b> from the deck for <b>${removeCost(h)} Gold</b>. Its gems are lost. Once per fight.` : `<span class="gx-no">${whyRemove}.</span>`)
    : gsMode === 'fuse' ? `Pick <b>3 gems of the same rarity</b> – they become <b>1 random gem of the next rarity</b>.`
    : gem ? `Drag the gem onto a card or click a <b>glowing</b> card. <span class="gx-sub">Only a Campfire can take gems out again.</span>` : 'No gems in the bag.';
  /* Tasche (nur Socket) */
  const bag = $('#gsBag');
  const bagList = sortGems(h.gems).sort((a, b) => (b.id === gsNewId) - (a.id === gsNewId));
  bag.innerHTML = bagList.length ? bagList.map(g => gxTile(g, g.id === gsSel ? 'sel' : '', g.id === gsNewId, true)).join('') : '<div class="vempty">No gems.</div>';
  bag.querySelectorAll('.gxt').forEach(t => {
    t.addEventListener('click', () => { if(gxDragged) return; gsSel = +t.dataset.id; renderGemScreen(); });
    t.addEventListener('pointerdown', ev => gxDragStart(ev, +t.dataset.id));
  });
  /* Verschmelzen */
  const fv = $('#gsFuseView');
  if(gsMode === 'fuse'){
    const fuseTier = gsFuse.length ? h.gems.find(g => g.id === gsFuse[0]).tier : null;
    const tiers = Object.keys(groups).map(Number).sort((a, b) => a - b);
    fv.innerHTML = tiers.length ? tiers.map(tr => {
      const list = sortGems(groups[tr]), enough = list.length >= 3, sel = fuseTier === tr ? gsFuse.length : 0;
      return `<div class="gxf ${enough ? '' : 'short'}"><div class="gxf-h"><b style="color:${gemColor(list[0])}">${RARITY[gemRarity(list[0])].name}</b>
        <span class="gxf-n">${enough ? `${sel}/3 selected` : `${list.length}/3 – ${3 - list.length} more needed`}</span>
        ${enough ? `<button class="gxf-go" data-t="${tr}" ${sel === 3 ? '' : 'disabled'}>Fuse → 1 random <b style="color:${RARITY[RARITY_ORDER[tr]].color}">${RARITY[RARITY_ORDER[tr]].name}</b> gem</button>` : ''}</div>
        <div class="gxf-row">${list.map(g => gxTile(g, gsFuse.includes(g.id) ? 'pick' : enough ? '' : 'dim', false)).join('')}</div></div>`;
    }).join('') : `<div class="vempty">No gems or Runes that can be fused.</div>`;
    fv.querySelectorAll('.gxt').forEach(t => t.addEventListener('click', () => {
      const g = h.gems.find(x => x.id === +t.dataset.id); if(!g || (groups[g.tier] || []).length < 3) return;
      if(gsFuse.includes(g.id)) gsFuse = gsFuse.filter(x => x !== g.id);
      else if(fuseTier !== null && g.tier !== fuseTier) gsFuse = [g.id];
      else if(gsFuse.length < 3) gsFuse.push(g.id);
      renderGemScreen();
    }));
    fv.querySelectorAll('.gxf-go').forEach(b => b.onclick = () => {
      if(busy() || gsFuse.length !== 3) return;
      const ids = gsFuse.slice(); gsFuse = []; gsMode = 'socket'; p.fuseShown = false;
      dispatch({t:'fuse', h:h.id, gems:ids});
    });
  } else fv.innerHTML = '';
  /* Deck */
  const deck = $('#gsDeck'); deck.innerHTML = '';
  if(gsMode !== 'fuse') sortCards(h.deck).forEach(c => {
    const wrap = document.createElement('div');
    let why = '', ok = false, action = null;
    if(gsMode === 'remove'){ ok = canRemove; action = () => askRemove(h, c); }
    else if(camp){ ok = c.gems.length > 0; why = ok ? '' : 'No gems'; action = () => askUnsocket(h, c); }
    else if(gem){ why = canSocket(c, gem); ok = !why; action = () => askSocket(h, c, gem); }
    wrap.className = 'gs-wrap ' + (gsMode === 'remove' ? (ok ? 'ok rm' : 'no') : (gem || camp) ? (ok ? 'ok' : 'no') : '');
    wrap.dataset.cid = c.id;
    wrap.appendChild(makeCard(c));
    wrap.insertAdjacentHTML('beforeend', `<div class="why">${why}</div>`);
    if(ok && action) wrap.addEventListener('click', ev => { if(ev.target.closest('.card')) action(); });
    if(ok && gem && !camp && gsMode === 'socket'){                    // Drübermausen: Karte mit eingesetztem Gem
      const swap = el => { const old = wrap.querySelector('.card'); if(old) wrap.replaceChild(el, old); };
      wrap.addEventListener('mouseenter', () => { if(gxDrag) return; const pv = makeCard(gem.rune ? {...c, rune:gem} : {...c, gems:[...c.gems, gem]}); pv.classList.add('gx-pv'); swap(pv); });
      wrap.addEventListener('mouseleave', () => { hideKeywords(); swap(makeCard(c)); });
    }
    deck.appendChild(wrap);
  });
}
function gxDragStart(ev, id){                                          // Gem auf eine Karte ziehen
  if(gsMode !== 'socket' || ev.button !== 0) return;
  const h = S.heroes[gsHero], g = h && h.gems.find(x => x.id === id); if(!g) return;
  const x0 = ev.clientX, y0 = ev.clientY; gxDragged = false;
  const clear = () => document.querySelectorAll('#gsDeck .gs-wrap.hov').forEach(x => x.classList.remove('hov'));
  const move = e => {
    if(!gxDrag){
      if(Math.hypot(e.clientX - x0, e.clientY - y0) < 6) return;
      gxDragged = true; if(gsSel !== id){ gsSel = id; renderGemScreen(); }
      gxDrag = document.createElement('div'); gxDrag.className = 'gx-ghost'; gxDrag.innerHTML = gemSVG(g, 46); document.body.appendChild(gxDrag);
      $('#gemScreen').classList.add('gx-dragging');
    }
    gxDrag.style.left = e.clientX + 'px'; gxDrag.style.top = e.clientY + 'px';
    const el = document.elementFromPoint(e.clientX, e.clientY), tw = el && el.closest('#gsDeck .gs-wrap.ok');
    clear(); if(tw) tw.classList.add('hov');
  };
  const up = e => {
    removeEventListener('pointermove', move); removeEventListener('pointerup', up);
    if(!gxDrag) return;
    gxDrag.remove(); gxDrag = null; $('#gemScreen').classList.remove('gx-dragging');
    const el = document.elementFromPoint(e.clientX, e.clientY), tw = el && el.closest('#gsDeck .gs-wrap.ok'); clear();
    if(tw){ const c = h.deck.find(x => String(x.id) === tw.dataset.cid); if(c) askSocket(h, c, g); }
    setTimeout(() => gxDragged = false, 0);
  };
  addEventListener('pointermove', move); addEventListener('pointerup', up);
}
''' + s[b:]
a = s.index("$('#gsFuse').addEventListener('click', () => {"); b = s.index("$('#cfNo').addEventListener", a)
s = s[:a] + s[b:]
rep(".gs-wrap.no .card:hover{transform:none}", """.gs-wrap.no .card:hover{transform:none}
#gemScreen{padding:54px 30px 6px}
.gx-head{display:flex;align-items:center;gap:20px}
.gx-title{min-width:250px}.gx-title span{display:block;font:700 11px Inter,sans-serif;letter-spacing:2px;text-transform:uppercase;color:#9a90a8}
.gx-title h1{font-family:Cinzel,serif;color:#ffcf6a;margin:0;font-size:28px;white-space:nowrap}
.gx-tabs{display:flex;gap:6px;flex:1;justify-content:center}
.gxtab{all:unset;cursor:pointer;padding:9px 18px;border-radius:11px;border:1.5px solid #3a3342;background:rgba(255,255,255,.03);font:800 14px Inter,sans-serif;color:#cfc6da;display:flex;align-items:center;gap:8px;transition:background .12s}
.gxtab small{font:700 11px Inter,sans-serif;color:#9a90a8;display:inline-flex;align-items:center;gap:3px;padding:2px 7px;border-radius:8px;background:rgba(0,0,0,.3)}
.gxtab small svg{width:12px;height:12px}
.gxtab:hover{background:rgba(255,255,255,.08)}
.gxtab.on{border-color:#ffcf4a;background:rgba(255,207,74,.13);color:#ffe6a8}.gxtab.on small{color:#ffcf6a}
.gxtab.off:not(.on){opacity:.45}
.gx-end{display:flex;align-items:center;gap:16px;min-width:250px;justify-content:flex-end}
.gx-gold{font:800 15px Inter,sans-serif;color:#ffd770;display:flex;align-items:center;gap:5px}.gx-gold svg{width:18px;height:18px}
#gemScreen #gsContinue{padding:9px 24px;font-size:18px}
#gemScreen .gs-hint{margin:10px 0 0 0;text-align:center;font-size:14px}
.gs-hint .gx-sub{color:#8a8096;font-size:12px;margin-left:6px}.gs-hint .gx-no{color:#ff9a8a}
.gx-main{flex:1;min-height:0;display:flex;gap:18px;margin-top:8px}
.gx-bag{width:250px;flex:none;display:flex;flex-direction:column;min-height:0;border-right:1px solid #2a2433;padding-right:14px}
#gemScreen .gx-bag .gs-bag{flex:1;max-height:none;flex-direction:column;flex-wrap:nowrap;gap:6px;overflow-y:auto;padding:4px 4px 10px 2px}
#gemScreen[data-m="fuse"] .gx-bag,#gemScreen[data-m="remove"] .gx-bag,#gemScreen[data-m="unsocket"] .gx-bag{display:none}
#gemScreen[data-m="fuse"] .gs-deck{display:none}
#gemScreen:not([data-m="fuse"]) .gx-fuse{display:none}
#gemScreen .gs-deck{padding:18px 10px 20px}
.gxt{position:relative;display:flex;align-items:center;gap:9px;padding:6px 10px 6px 6px;border-radius:10px;background:rgba(255,255,255,.035);border:1.5px solid #3a3342;cursor:pointer;touch-action:none;user-select:none;transition:background .12s,border-color .12s}
.gxt:hover{background:rgba(255,255,255,.08)}
.gxt svg{flex:none;filter:drop-shadow(0 0 5px var(--sr))}
.gxt-t{display:flex;flex-direction:column;min-width:0}
.gxt-t b{font:800 13px Inter,sans-serif;color:#efe6ff;line-height:1.2}
.gxt-t small{font:700 9.5px Inter,sans-serif;letter-spacing:1.3px;text-transform:uppercase;color:var(--sr)}
.gxt-fx{font:12px/1.35 Inter,sans-serif;color:#d6cce2;margin-top:4px}
.gxt-only{font:600 10.5px Inter,sans-serif;color:#ffcf6a;margin-top:2px}
.gxt.sel{border-color:var(--sr);background:color-mix(in srgb,var(--sr) 13%,rgba(20,14,26,.9));box-shadow:0 0 14px color-mix(in srgb,var(--sr) 40%,transparent)}
.gxt-new{position:absolute;top:-7px;right:-5px;font:800 9.5px/1 Inter,sans-serif;font-style:normal;letter-spacing:1px;padding:3px 6px;border-radius:6px;background:linear-gradient(#ffe08a,#d9a23a);color:#2a1a04;box-shadow:0 2px 6px rgba(0,0,0,.5)}
.gx-fuse{flex:1;overflow-y:auto;display:flex;flex-direction:column;gap:14px;padding:6px 120px 20px}
.gxf{border:1.5px solid #3a3342;border-radius:14px;padding:12px 14px;background:rgba(255,255,255,.025)}
.gxf.short{opacity:.55}
.gxf-h{display:flex;align-items:center;gap:14px;margin-bottom:10px}
.gxf-h>b{font:800 16px Cinzel,serif}
.gxf-n{font:700 12px Inter,sans-serif;color:#9a90a8}
.gxf-go{margin-left:auto;padding:7px 16px;border-radius:10px;border:1.5px solid #6a4a9a;background:linear-gradient(#5a3a8a,#3a2260);color:#fff;font:800 13px Inter,sans-serif;cursor:pointer}
.gxf-go:not(:disabled){background:linear-gradient(#c58aff,#7a3ab0);border-color:#3a1a5a;box-shadow:0 0 14px rgba(197,138,255,.55)}
.gxf-go:disabled{opacity:.45;cursor:default}
.gxf-row{display:flex;flex-wrap:wrap;gap:8px}.gxf-row .gxt{width:220px}
.gxt.pick{border-color:#c58aff;background:rgba(197,138,255,.16);box-shadow:0 0 12px rgba(197,138,255,.45)}
.gxt.dim{cursor:default;opacity:.6}
#gemScreen .gs-wrap.ok:not(.rm) .card{box-shadow:0 0 0 2px color-mix(in srgb,#ffd35a 70%,transparent),0 0 16px rgba(255,207,74,.35)}
#gemScreen .gs-wrap.ok .card.gx-pv{transform:translateY(-8px) scale(1.04);box-shadow:0 0 0 3px #ffd35a,0 0 26px #ffcf4a}
#gemScreen .gs-wrap.hov .card{transform:translateY(-8px) scale(1.05);box-shadow:0 0 0 3px #ffd35a,0 0 28px #ffcf4a}
#gemScreen.gx-dragging .gs-wrap.no .card{filter:grayscale(1) brightness(.3)}
.gx-ghost{position:fixed;z-index:9999;pointer-events:none;transform:translate(-50%,-50%) scale(1.1);filter:drop-shadow(0 0 12px rgba(255,220,120,.8))}""")
# Nach Gem-Aktionen neu zeichnen, sobald die Aktion durch ist (auch außerhalb der Post-Phase)
rep("function gxDragStart(ev, id){", "function gxAfter(){ const t = setInterval(() => { if(!busy()){ clearInterval(t); renderGemScreen(); } }, 60); }\nfunction gxDragStart(ev, id){")
rep("    () => dispatch({t:'socket', h:h.id, card:c.id, gem:g.id}));", "    () => { dispatch({t:'socket', h:h.id, card:c.id, gem:g.id}); gxAfter(); });", 2)
rep("() => { gsMode = 'socket'; dispatch({t:'remove', h:h.id, card:c.id}); });", "() => { gsMode = 'socket'; dispatch({t:'remove', h:h.id, card:c.id}); gxAfter(); });")
rep("    dispatch({t:'unsocket', h:h.id, card:c.id, gem:+t.dataset.id});", "    dispatch({t:'unsocket', h:h.id, card:c.id, gem:+t.dataset.id}); gxAfter();")
rep("      dispatch({t:'fuse', h:h.id, gems:ids});\n    });", "      dispatch({t:'fuse', h:h.id, gems:ids}); gxAfter();\n    });")
rep(".gx-ghost{position:fixed;", "#stage:has(>#gemScreen.gx-dragging) #kwPanel,#stage:has(>#gemScreen.gx-dragging) #kwPrev,#stage:has(>#gemScreen.gx-dragging) #kwCor{display:none!important}\n.gx-ghost{position:fixed;")
# Leave-Knopf oben rechts (wie im Shop)
rep("""<button id="gsContinue">Done</button>""", """<button id="gsContinue" class="shx-btn gx-leave">Leave</button>""")
rep("""$('#gsContinue').innerHTML = camp ? 'Back<small>to the campfire</small>' : `Done<small>${left ? `${left} gem${left === 1 ? '' : 's'} stay${left === 1 ? 's' : ''} in your bag` : 'Bag is empty'}</small>`;""",
    """$('#gsContinue').innerHTML = camp ? 'Leave<small>back to the campfire</small>' : `Leave<small>${left ? `${left} gem${left === 1 ? '' : 's'} stay${left === 1 ? 's' : ''} in your bag` : 'Bag is empty'}</small>`;""")
rep(".gx-ghost{position:fixed;", """#gemScreen #gsContinue.gx-leave{align-self:auto;font-family:Cinzel,serif;font-weight:800;font-size:17px;padding:9px 22px;border-radius:12px;color:#f0e4d0;background:rgba(26,16,10,.9);border:2px solid #7a5a3a;text-shadow:0 2px 3px #000;box-shadow:none;line-height:1.15}
#gemScreen #gsContinue.gx-leave:hover{transform:translateY(-2px);border-color:#ffd35a;box-shadow:0 6px 18px rgba(0,0,0,.6)}
#gemScreen #gsContinue.gx-leave small{font:600 11px Inter,sans-serif;color:#e8c880;opacity:1;margin-top:2px}
.gx-ghost{position:fixed;""")
# Verschmelz-Animation
rep("""      const ids = gsFuse.slice(); gsFuse = []; gsMode = 'socket'; p.fuseShown = false;
      dispatch({t:'fuse', h:h.id, gems:ids}); gxAfter();""",
    """      const ids = gsFuse.slice(); gsFuse = []; gsMode = 'socket'; p.fuseShown = false;
      const from = ids.map(id => { const t = fv.querySelector(`.gxt[data-id="${id}"]`), r = t.getBoundingClientRect(), g = h.gems.find(x => x.id === id); return {x:r.left + 25, y:r.top + r.height / 2, g}; });
      dispatch({t:'fuse', h:h.id, gems:ids});
      const t = setInterval(() => { if(busy()) return; clearInterval(t); renderGemScreen(); if(p.lastFused) gxFuseFx(from, h.gems.find(x => x.id === p.lastFused)); }, 60);""")
rep("function gxAfter(){", r"""let GX_FX_SLOW = 1;                                                   // nur für Aufnahmen (GIF): Animation verlangsamen
function gxFuseFx(from, ng){                                          // 3 Gems wirbeln zusammen, Blitz, neuer Gem erscheint und fliegt in die Tasche
  if(!ng || FASTFWD) return;
  const k = GX_FX_SLOW, col = gemColor(ng), W = innerWidth, H = innerHeight, cx = W / 2, cy = H * 0.46;
  const tile = document.querySelector(`#gsBag .gxt[data-id="${ng.id}"]`);
  if(tile) tile.style.opacity = '0';
  const fx = document.createElement('div'); fx.className = 'gxfx'; fx.style.setProperty('--gc', col); document.body.appendChild(fx);
  fx.innerHTML = `<div class="gxfx-dim"></div><div class="gxfx-ring"></div><div class="gxfx-ring r2"></div>`;
  fx.querySelector('.gxfx-dim').animate([{opacity:0}, {opacity:1, offset:.15}, {opacity:1, offset:.8}, {opacity:0}], {duration:2300 * k, fill:'forwards'});
  const sc = Math.min(W / 1280, H / 720) || 1;
  from.forEach((f, i) => {
    const el = document.createElement('div'); el.className = 'gxfx-gem'; el.innerHTML = gemSVG(f.g, 40 * sc); fx.appendChild(el);
    const a0 = i * 2.094, ox = Math.cos(a0) * 120 * sc, oy = Math.sin(a0) * 120 * sc, a1 = a0 + 2.2, mx = Math.cos(a1) * 55 * sc, my = Math.sin(a1) * 55 * sc;
    el.animate([
      {transform:`translate(${f.x}px,${f.y}px) translate(-50%,-50%) scale(1) rotate(0deg)`, opacity:1},
      {transform:`translate(${cx + ox}px,${cy + oy}px) translate(-50%,-50%) scale(1.5) rotate(140deg)`, opacity:1, offset:.45},
      {transform:`translate(${cx + mx}px,${cy + my}px) translate(-50%,-50%) scale(1.2) rotate(320deg)`, opacity:1, offset:.8},
      {transform:`translate(${cx}px,${cy}px) translate(-50%,-50%) scale(.3) rotate(480deg)`, opacity:0}
    ], {duration:820 * k, easing:'cubic-bezier(.5,0,.6,1)', fill:'forwards'});
  });
  const at = 800 * k;
  fx.querySelectorAll('.gxfx-ring').forEach((r, i) => { r.style.left = cx + 'px'; r.style.top = cy + 'px';
    r.animate([{transform:'translate(-50%,-50%) scale(.1)', opacity:0}, {transform:'translate(-50%,-50%) scale(.2)', opacity:1, offset:.05}, {transform:`translate(-50%,-50%) scale(${i ? 2.6 : 1.8})`, opacity:0}],
      {duration:(i ? 900 : 650) * k, delay:at + i * 90 * k, easing:'cubic-bezier(.2,.7,.3,1)', fill:'both'}); });
  for(let i = 0; i < 16; i++){                                        // Funken
    const sp = document.createElement('i'); sp.className = 'gxfx-spark'; fx.appendChild(sp);
    const a = i / 16 * 6.283 + Math.random() * .3, d = (110 + Math.random() * 90) * sc;
    sp.animate([{transform:`translate(${cx}px,${cy}px) scale(1)`, opacity:1}, {transform:`translate(${cx + Math.cos(a) * d}px,${cy + Math.sin(a) * d}px) scale(.2)`, opacity:0}],
      {duration:(600 + Math.random() * 300) * k, delay:at, easing:'cubic-bezier(.1,.8,.3,1)', fill:'both'});
  }
  const big = document.createElement('div'); big.className = 'gxfx-new';
  big.innerHTML = `${gemSVG(ng, 64 * sc)}<div class="gxfx-lbl"><small style="color:${col}">${RARITY[gemRarity(ng)].name}</small><b>${gemTitle(ng)}</b></div>`;
  fx.appendChild(big); big.style.left = cx + 'px'; big.style.top = cy + 'px';
  const tr = tile ? tile.getBoundingClientRect() : null;
  const land = tr ? `translate(${tr.left + 25 - cx}px,${tr.top + tr.height / 2 - cy}px) translate(-50%,-50%) scale(.45)` : 'translate(-50%,-50%) scale(.8)';
  big.animate([
    {transform:'translate(-50%,-50%) scale(0) rotate(-40deg)', opacity:0},
    {transform:'translate(-50%,-50%) scale(1.35) rotate(8deg)', opacity:1, offset:.18},
    {transform:'translate(-50%,-50%) scale(1.15) rotate(0deg)', opacity:1, offset:.3},
    {transform:'translate(-50%,-50%) scale(1.15) rotate(0deg)', opacity:1, offset:.72},
    {transform:land, opacity:.9, offset:.98},
    {transform:land, opacity:0}
  ], {duration:1500 * k, delay:at, easing:'ease-out', fill:'both'});
  big.querySelector('.gxfx-lbl').animate([{opacity:0}, {opacity:0, offset:.15}, {opacity:1, offset:.28}, {opacity:1, offset:.62}, {opacity:0, offset:.72}, {opacity:0}], {duration:1500 * k, delay:at, fill:'both'});
  setTimeout(() => { fx.remove(); const t2 = document.querySelector(`#gsBag .gxt[data-id="${ng.id}"]`); if(t2){ t2.style.opacity = ''; t2.animate([{boxShadow:`0 0 0 2px ${col}, 0 0 30px ${col}`}, {boxShadow:'0 0 0 0 transparent'}], {duration:700 * k}); } }, at + 1500 * k);
}
function gxAfter(){""")
rep(".gx-ghost{position:fixed;", """.gxfx{position:fixed;inset:0;z-index:9998;pointer-events:none}
.gxfx-dim{position:absolute;inset:0;background:radial-gradient(circle at 50% 46%,color-mix(in srgb,var(--gc) 22%,transparent),rgba(0,0,0,.55) 55%);opacity:0}
.gxfx-gem{position:absolute;left:0;top:0;filter:drop-shadow(0 0 10px var(--gc)) drop-shadow(0 0 4px #fff)}
.gxfx-gem svg,.gxfx-new svg{display:block}
.gxfx-ring{position:absolute;width:220px;height:220px;border-radius:50%;border:5px solid var(--gc);box-shadow:0 0 30px var(--gc),inset 0 0 30px var(--gc);opacity:0}
.gxfx-ring.r2{border-width:2px;border-color:#fff}
.gxfx-spark{position:absolute;left:-4px;top:-4px;width:8px;height:8px;border-radius:50%;background:#fff;box-shadow:0 0 10px 3px var(--gc);opacity:0}
.gxfx-new{position:absolute;display:flex;flex-direction:column;align-items:center;gap:10px;filter:drop-shadow(0 0 18px var(--gc)) drop-shadow(0 0 6px #fff);opacity:0}
.gxfx-lbl{text-align:center;white-space:nowrap;filter:none}
.gxfx-lbl small{display:block;font:800 12px Inter,sans-serif;letter-spacing:2px;text-transform:uppercase}
.gxfx-lbl b{font:800 20px Cinzel,serif;color:#fff;text-shadow:0 2px 6px #000}
.gx-ghost{position:fixed;""")
rep("<b>${gemTitle(ng)}</b></div>`;", "<b>${ng.rune ? RUNE_TYPES[ng.type].name : `${ng.fleeting ? 'Fleeting ' : ''}${GEM_TYPES[ng.type].name} Gem`}</b></div>`;")
rep(".gxfx-dim{position:absolute;inset:0;background:radial-gradient(circle at 50% 46%,color-mix(in srgb,var(--gc) 22%,transparent),rgba(0,0,0,.55) 55%);opacity:0}",
    ".gxfx-dim{position:absolute;inset:0;background:radial-gradient(circle at 50% 46%,color-mix(in srgb,var(--gc) 28%,rgba(6,4,10,.8)),rgba(6,4,10,.9) 45%);opacity:0}\nbody:has(>.gxfx) #kwPanel,body:has(>.gxfx) #kwPrev,body:has(>.gxfx) #kwCor,body:has(>.gxfx) #tip{display:none!important}")
rep("color-mix(in srgb,var(--gc) 28%,rgba(6,4,10,.8)),rgba(6,4,10,.9) 45%);opacity:0}", "color-mix(in srgb,var(--gc) 22%,rgba(4,2,8,.9)),rgba(4,2,8,.97) 42%);opacity:0}")
