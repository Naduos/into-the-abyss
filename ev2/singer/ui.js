/* === SINGER – Oberfläche: Melodie-Wahl, Choose-Ziele, Encore-Knopf, Anzeigen am Helden === */
/* Melodie-Wahl: Karten für jede gerade nicht aktive Melodie (wie Elemental Cataclysm) */
function sgMelPick(a, h, c){
  const act = h.sgMel || [], opts = SG_MELS.filter(m => !act.includes(m));
  if(opts.length <= 1){ return dispatch({...a, opt:opts[0] || SG_MELS[0]}); }
  const box = document.createElement('div'); box.id = 'optPick'; box.className = 'cataPick sgMelPick';
  box.innerHTML = `<div class="op-inner cata-inner"><h3>${sgRun(h).favPending ? 'Favourite Song – choose your Melody for the run' : 'Change Melody – choose a Melody'}</h3><div class="cata-row"></div></div>`;
  const row = box.querySelector('.cata-row');
  const pb = CD_BUILD; CD_BUILD = true;
  opts.forEach((m, k) => { const w = document.createElement('div'); w.className = 'cata-opt sg-mel-opt'; w.dataset.id = m; w.style.setProperty('--mc', SG_MEL_COL[m]);
    const el = makeCard({id:'sgm' + k, key:'sgmel_' + m, gems:[]}); w.appendChild(el); w.insertAdjacentHTML('beforeend', `<span class="cata-key">${k + 1}</span>`); row.appendChild(w); });
  CD_BUILD = pb;
  $('#stage').appendChild(box); row.querySelectorAll('.card').forEach(el => { try { fitCardDesc(el); } catch(e){} });
  const done = id => { box.remove(); removeEventListener('keydown', key, true); if(id) dispatch({...a, opt:id}); else deselect(); };
  box.addEventListener('click', ev => { if(ev.target === box){ ev.stopPropagation(); done(null); } });
  const key = ev => { const n = +ev.key; if(n >= 1 && n <= opts.length){ ev.preventDefault(); ev.stopPropagation(); done(opts[n - 1]); } if(ev.key === 'Escape'){ ev.stopPropagation(); done(null); } };
  addEventListener('keydown', key, true);
  row.querySelectorAll('.cata-opt').forEach(w => { w.onmouseenter = () => { try { AUDIO.sfx('swirl'); } catch(e){} }; w.onclick = ev => { ev.stopPropagation(); done(w.dataset.id); }; });
}
/* Choose: braucht die andere Seite ein eigenes Ziel? */
function sgNeeds2(h, c, a){
  const d = CARDS[c.key]; if(!d.choose || h.spec !== 'dissrapper') return null;
  if(!(h.status.sgGoat || h.sgDT > 0)) return null;
  const s = stats(c), x = s.ax || {}, tgt = a.target ? (S.enemies.find(e => e.id === a.target) || S.heroes[a.target]) : null;
  const first = tgt && !tgt.hero ? 'diss' : 'hype', other = first === 'hype' ? 'diss' : 'hype';
  if(other === 'diss' && (x.sgDWeak || x.sgDVuln) && alive().length > 1) return 'diss';
  if(other === 'hype' && (x.sgHPower || x.sgHGuard) && living().length > 1) return 'hype';
  return null;
}
/* Zielwahl der zweiten Seite. Zustand bewusst NICHT in S: die Schadensvorschau (simulatePlay) tauscht S gegen eine Kopie
   und setzt es danach zurück – ein Start während der Vorschau ließ sonst das Banner ohne Zustand stehen (Esc/Klick wirkungslos). */
let SG_PICK2 = null;
const sgPickActive = () => !!SG_PICK2;
const sgAfterPreview = fn => { dmgPreviewClear(); const go = () => PREVIEW ? setTimeout(go, 15) : fn(); go(); };
function sgPick2Start(a, side, h, c){
  sgPick2End();
  SG_PICK2 = {a, side}; const i = h.hand.indexOf(c); S.selected = i >= 0 ? i : null; S.selKind = side === 'diss' ? 'enemy' : 'hero';
  renderHand(); refreshUI();
  const hint = document.createElement('div'); hint.id = 'sgPick2'; hint.className = 'sg-pick2 ' + side;
  hint.innerHTML = `<b>${side === 'diss' ? 'Diss' : 'Hype'} side</b> – click ${side === 'diss' ? 'an enemy' : 'a hero'} <span>Esc: cancel</span>`;
  $('#stage').appendChild(hint);
  const esc = ev => { if(ev.key === 'Escape'){ ev.stopImmediatePropagation(); sgPick2End(); deselect(); } };
  SG_PICK2.esc = esc; addEventListener('keydown', esc, true);
}
function sgPick2End(){ const P = SG_PICK2; SG_PICK2 = null; if(P && P.esc) removeEventListener('keydown', P.esc, true); document.querySelectorAll('.sg-pick2').forEach(x => x.remove()); }
function sgPick2Done(u){ const P = SG_PICK2; if(!P) return false; if((P.side === 'diss') === !!u.hero) return true;
  if(PREVIEW){ const id = u.id; sgAfterPreview(() => { if(SG_PICK2 === P) sgPick2Done(S.enemies.find(e => e.id === id) || S.heroes[id] || u); }); return true; }
  sgPick2End(); S.selected = null; S.selKind = null; dispatch({...P.a, target2:u.id}); return true; }
/* Sicherheitsnetz: Wahl endet mit dem Zug/Kampf; ohne aktive Wahl verschwindet jedes übrige Banner */
function sgPick2Sync(){
  const P = SG_PICK2;
  if(!P){ document.querySelectorAll('.sg-pick2').forEach(x => x.remove()); return; }
  const h = S.heroes[P.a.h];
  if(S.phase !== 'hero' || !inCombat() || !h || h.dead || h.turnDone || !mine(h.id) || !h.hand.some(x => x.id === P.a.card)){ sgPick2End(); S.selected = null; S.selKind = null; }
}
{ const _dsl = deselect; deselect = function(){ if(!PREVIEW) sgPick2End(); return _dsl.apply(this, arguments); }; }   // Rechtsklick/Abbruch
const _sgPD = playDispatch;
playDispatch = function(a){
  const h = S.heroes[a.h], c = h && h.hand.find(x => x.id === a.card), st = c && stats(c);
  if(st && st.style === 'melody') return sgMelPick(a, h, c);
  if(c && !a.target2){ const side = sgNeeds2(h, c, a); if(side){ if(PREVIEW) return void sgAfterPreview(() => playDispatch(a)); return sgPick2Start(a, side, h, c); } }
  return _sgPD(a);
};
/* Ziehen/Klicken: Choose-Karten (und Headphones-Heilkarten) gehen auf Helden UND Gegner */
const _sgDD0 = dragDown;
dragDown = function(ev, i){
  _sgDD0(ev, i);
  if(!DRAG.down) return;
  const h = activeHero(), c = h && h.hand[i], d = c && CARDS[c.key];
  if(d && sgBothCard(h, d)) DRAG.kind = 'both';
};
const _sgDUA = dragUnitAt;
dragUnitAt = function(x, y){
  if(DRAG.kind !== 'both') return _sgDUA(x, y);
  const el = document.elementFromPoint(x, y), uEl = el && el.closest('.unit'); if(!uEl) return null;
  return alive().find(e => e.el === uEl) || living().find(t => t.el === uEl) || null;
};
const _sgDHL = dragHighlight;
dragHighlight = function(u){
  _sgDHL(u);
  if(DRAG.ghost && DRAG.kind === 'both'){ DRAG.ghost.classList.toggle('sg-show-hype', !!(u && u.hero)); DRAG.ghost.classList.toggle('sg-show-diss', !!(u && !u.hero)); }
};
const _sgDE = dragEnd;
dragEnd = function(ev, cancel){
  if(DRAG.down && DRAG.active && DRAG.kind === 'both'){
    const u = cancel ? null : dragUnitAt(ev.clientX, ev.clientY);
    DRAG.kind = u ? (u.hero ? 'hero' : 'enemy') : 'enemy';
  }
  return _sgDE(ev, cancel);
};
const _sgOCC = onCardClick;
onCardClick = function(i){
  if(SG_PICK2 && !PREVIEW){ sgPick2End(); }
  const h = activeHero(), c = h && h.hand[i], d = c && CARDS[c.key];
  if(h && c && d && sgBothCard(h, d) && S.phase === 'hero' && mine(h.id) && !h.turnDone && !peekHero()){
    const s = stats(c);
    if(s.cost > h.energy){ return _sgOCC(i); }
    S.selected = S.selected === i ? null : i; S.selKind = S.selected === null ? null : 'both'; return renderHand();
  }
  return _sgOCC(i);
};
const _sgOEC = onEnemyClick;
onEnemyClick = function(e){
  if(SG_PICK2 && !e.dead){ sgPick2Done(e); return; }
  if(S.selKind === 'both'){ S.selKind = 'enemy'; }
  return _sgOEC(e);
};
const _sgOHC = onHeroClick;
onHeroClick = function(t){
  if(SG_PICK2 && !t.dead){ if(sgPick2Done(t)) return; }
  if(S.selKind === 'both'){ S.selKind = 'hero'; }
  return _sgOHC(t);
};
/* Encore-Knopf über der Hand */
function sgEncUI(h){ if(PREVIEW) return; try { sgEncRefresh(); } catch(e){} }
function sgEncRefresh(){
  if(PREVIEW) return;
  const st = $('#stage'); if(!st) return;
  let el = document.getElementById('sgEncBtn');
  const h = activeHero(), E = h && h.sgEnc;
  const show = !!(E && S.phase === 'hero' && mine(h.id) && !h.dead && !h.turnDone && !peekHero());
  if(!show){ if(el){ el.classList.remove('on'); clearTimeout(el._t); el._t = setTimeout(() => { if(!el.classList.contains('on')) el.remove(); }, 260); } return; }
  if(!el){ el = document.createElement('div'); el.id = 'sgEncBtn'; st.appendChild(el); }
  clearTimeout(el._t);
  const free = h.sgViral > 0, cost = free ? 0 : E.cost, can = sgS(h).cheer >= cost;
  const k = `${E.card}|${cost}|${can}|${sgS(h).cheer}`;
  if(el.dataset.k !== k){ el.dataset.k = k;
    el.innerHTML = `<button class="sg-enc-go"${can ? '' : ' disabled'}><span class="sg-enc-t">Encore!</span><span class="sg-enc-c">${CARDS[E.key].name} again: ${free ? '<b>free</b>' : `<b>${cost}</b> Cheer`}</span></button><button class="sg-enc-no" data-tip="Skip the Encore">✕</button>`;
    el.querySelector('.sg-enc-go').onclick = ev => { ev.stopPropagation(); dispatch({t:'sgencore', h:h.id}); el.classList.remove('on'); };
    el.querySelector('.sg-enc-no').onclick = ev => { ev.stopPropagation(); dispatch({t:'sgencno', h:h.id}); el.classList.remove('on'); }; }
  requestAnimationFrame(() => el.classList.add('on'));
}
addEventListener('keydown', ev => { if(ev.key !== 'e' && ev.key !== 'E') return; const h = activeHero(); if(h && h.sgEnc && S.phase === 'hero' && mine(h.id) && !h.turnDone && !ev.repeat && !/INPUT|TEXTAREA/.test((ev.target && ev.target.tagName) || '')){ ev.preventDefault(); dispatch({t:'sgencore', h:h.id}); } });
const _sgRUI = refreshUI;
refreshUI = function(){ const r = _sgRUI.apply(this, arguments); if(!PREVIEW){ try { sgPick2Sync(); sgEncRefresh(); sgSpotSync(); $('#arena').classList.toggle('sgBoth', S.selKind === 'both'); } catch(e){} } return r; };
/* Tooltips der Singer-Anzeigen: Titel + kurze Zeilen (HTML über data-tiph) */
const sgK = t => `<span class="sgk">${t}</span>`;
const sgTipAttr = (title, rows, sub, stat) => { const h = `<b>${title}</b>${stat ? `<div class="sgst">${stat}</div>` : ''}<div class="tpas">${rows.filter(Boolean).map(r => `<div class="sgtr">${r}</div>`).join('')}</div>${sub ? `<div class="tpsub">${sub}</div>` : ''}`; return `data-tip="${title}" data-tiph="${encodeURIComponent(h)}"`; };
const sgL = (name, c, when) => `<span class="sgl" style="color:${c}">${name}</span>${when ? ` <span class="sgw">(${when})</span>` : ''} –`;
const SG_MEL_ROWS = {melancholy:['Each card an ally plays removes 1 debuff stack from an ally.', 'Cleanse and debuff cards cost 1 less.'], drive:['Buff cards cost 1 less.', 'Her buffs give +1 stack.'], lament:['Heal cards cost 1 less.', 'Her heals give +2 on a single target, +1 per target on several heroes.']};
/* Anzeigen am Helden */
const sgPip = (n, max, cls) => `<i class="sgpip ${cls}" style="--p:${Math.min(1, n / max)}"></i>`;
function sgHud(u){
  if(PREVIEW || !u || !u.el) return;
  const box = u.el.querySelector('.sghud'); if(!box) return;
  const fight = inCombat() && ['hero', 'enemy', 'won'].includes(S.phase);
  if(!sgOn(u) || u.dead || !fight){ if(box.innerHTML){ box.innerHTML = ''; box.dataset.k = ''; } u.el.classList.remove('sg-mel-melancholy', 'sg-mel-drive', 'sg-mel-lament'); return; }
  let html = '', key = '';
  if(u.spec === 'melody'){
    const act = u.sgMel || [], R = sgRun(u);
    key = 'm' + act.join(',') + (R.fav ? 'F' : '') + (R.head ? 'H' : '');
    for(const m of SG_MELS) u.el.classList.toggle('sg-mel-' + m, act.includes(m));
    if(R.head) html = `<div class="sgmel head" ${sgTipAttr('Headphones', ['No Melodies for the rest of the run.', 'Her heal cards can target enemies and deal their healing as damage.'], 'Melody')}>${SVG.sgHeadIcon}</div>`;
    else html = act.length ? act.map(m => `<div class="sgmel" style="--mc:${SG_MEL_COL[m]}" ${sgTipAttr(STATUS_LABEL[SG_MEL_ST[m]] || m, SG_MEL_ROWS[m].concat(R.fav ? [`${sgL('Favourite Song', '#ffd84a')}: bonus doubled (not the cost reduction).`] : []), 'Active Melody')}>${SVG[SG_MEL_ST[m] + 'Icon']}${R.fav ? '<b>×2</b>' : ''}</div>`).join('')
      : `<div class="sgmel none" ${sgTipAttr('No Melody', ['Play Change Melody (0 Cheer) to pick one.'], 'Melody')}>${SVG.sgMelodyKwIcon}</div>`;
  }
  if(u.spec === 'dissrapper'){
    const g = sgS(u), need = sgNeed(u);
    key = `r${g.cheer}/${g.boo}/${need}`;
    const td = 4 + (u.status.sgRiot ? bcpm(u, 'sgRiot', u.status.sgRiot) : 0);
    const tip = sgTipAttr('Crowd', [`${sgL('Ovation', '#ffd84a', need + ' Cheer')} all heroes gain Block (30% of missing HP), +50% damage this round and 1 Energy.`, `${sgL('Shutdown', '#ff6a5a', need + ' Boo')} all enemies get 3 Weak, lose their buffs until their next turn ends and are shuffled (bosses keep their place).`, `${sgL('Tumult', '#9ae87a', '5 Cheer + 5 Boo')} uses up both: one hit of <em>${td} damage</em> per point${g.cheer >= 5 && g.boo >= 5 ? '' : ''}.`], 'Buff: +1 Cheer, Debuff: +1 Boo', `<span>Cheer <em>${g.cheer}</em>/${need}</span><span>Boo <em>${g.boo}</em>/${need}</span>`);
    html = `<div class="sgcb" ${tip}><div class="sgcb-row ch"><span class="sgcb-i">${SVG.sgCheerMini}</span><div class="sgcb-bar"><i style="width:${Math.min(100, g.cheer / need * 100)}%"></i><em style="left:${5 / need * 100}%"></em></div><b>${g.cheer}</b></div>
      <div class="sgcb-row bo"><span class="sgcb-i">${SVG.sgBooMini}</span><div class="sgcb-bar"><i style="width:${Math.min(100, g.boo / need * 100)}%"></i><em style="left:${5 / need * 100}%"></em></div><b>${g.boo}</b></div></div>`;
    box.classList.toggle('sg-tumult', g.cheer >= 4 && g.boo >= 4);
  }
  if(u.spec === 'popidol'){
    const g = sgS(u), max = sgIdolMax(u), b = Math.floor(g.cheer / sgStarPer(u));
    key = `p${g.cheer}/${max}/${b}`;
    const per = sgStarPer(u), nx = (b + 1) * per; html = `<div class="sgstar" ${sgTipAttr('Star Power', ['Bonus for her and every hero in the Spotlight.', g.cheer < max && nx <= max ? `Next +1 at <em>${nx}</em> Cheer.` : '', 'Unblocked hit taken: −4 Cheer.'], '+1 damage per ' + per + ' Cheer', `<span>Cheer <em>${g.cheer}</em>/${max}</span><span><em>+${b}</em> damage per hit</span>`)}>${SVG.sgStarHud}<b>${g.cheer}</b><span>+${b}</span></div>`;
  }
  if(box.dataset.k !== key){ box.dataset.k = key; box.innerHTML = html; }
}
const _sgUU = updateUnit;
updateUnit = function(u){
  const r = _sgUU(u);
  if(PREVIEW || !u || !u.hero || !u.el) return r;
  try { sgHud(u);
    const box = u.el.querySelector('.energy');
    if(box){ const mel = u.spec === 'melody'; box.classList.toggle('sg-cheer', mel);
      if(mel){ const t = document.createElement('i'); t.innerHTML = `<i ${sgTipAttr('Melody\'s Cheer', ['Her cards cost Cheer instead of Energy.', '+1 whenever an ally plays a card that costs Energy.', sgMelStart(u) ? `+${sgMelStart(u)} at the start of each round (small group).` : '', 'Lost at the end of the round.'], 'Melody', `<span>Cheer <em>${u.energy}</em>/10</span>`)}></i>`; box.dataset.tip = t.firstChild.dataset.tip; box.dataset.tiph = t.firstChild.dataset.tiph; }
      else if(box.dataset.tiph){ delete box.dataset.tiph; } }
    if(!SG_SPOT_HOLD.has(u.id)) u.el.classList.toggle('sg-spot', sgInSpot(u) && inCombat());
  } catch(e){}
  return r;
};
/* Melody-Karten: Kosten in Cheer (grüne Kugel) */
const _sgMC = makeCard;
makeCard = function(c){ const el = _sgMC(c); try { const d = CARDS[c.key]; if(d && d.char === 'singer' && d.spec === 'melody'){ el.classList.add('sg-cheercost'); const k = el.querySelector('.cost'); if(k) k.dataset.tip = 'Costs Cheer (Melody has no Energy).'; } } catch(e){} return el; };
