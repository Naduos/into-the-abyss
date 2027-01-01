/* ===== EVENTS 01.01.2027: The Magpie Queen (Wald), The Midnight Portrait (Nacht), The Giant's Scales (Gipfel), The Bureau of Corrections (Citadel) =====
   Entwurf: docs/entwuerfe/events_karte_entfernen.md. Szenen und Symbole: ev_0101_art_fnm.js, ev_0101_art_bureau.js. Animationen: ev_0101_fx_*.js (EVOFX.R).
   Jedes Event hat eine Option, die eine Karte entfernt. Der Preis wird erst beim bestaetigten Entfernen faellig; "Back" fuehrt kostenlos zu den Optionen zurueck.
   Zustand: S.event (ev.mq / ev.gs / ev.bu), S.gallery {idx, pct} bis zum Biom-Boss, h.magpie {left, gold}, h.paper {left}, h.portrait {loss, gain}. Zufall nur ueber shuffle()/rng(). */
(() => {
const alive = () => heroList().filter(h => !h.dead), N = () => alive().length || 1, pct = (h, p) => Math.max(1, Math.round(h.maxHp * p));
const fx = () => { try { return !PREVIEW && !FASTFWD && !gxOff(); } catch(x){ return false; } };
const D = c => CARDS[c.key] || {}, NORM = -1;
const cut = h => !c3Cut(h) ? `Deck needs more than ${MIN_DECK} cards` : !h.deck.some(c => cutOk(h, c)) ? 'Cannot be removed' : '';
const cutOk = (h, c) => { const d = cardD(c); return !d.punchCard && !d.noRemove && c3Cut(h, c); };
const gold = (h, n) => { h.gold = Math.max(0, h.gold + n); floatText(h, `${n < 0 ? '-' : '+'}${Math.abs(n)} Gold`, n < 0 ? 'dmg' : 'gold-f'); try { histGold(h, n); } catch(x){} updateCounters(); updateUnit(h); };
const hp = (h, p) => h.hp <= pct(h, p) ? 'Not enough HP' : '';

/* ---------- Werte ---------- */
const MQ_GEM = [0, 8, 12, 18, 26, 36], MQ_FIGHTS = 5;
const V = {mqPick:() => evL([10, 15, 20, 25]), nest:() => evL([45, 55, 65, 75]), sit:() => evL([8, 10, 12, 14]), frame:() => evL([30, 40, 50, 60]), purse:() => evL([25, 30, 35, 40]), sign:() => evL([30, 35, 40, 45]), refund:() => evL([60, 70, 80, 90])};
const GS_W = {common:1, uncommon:2, rare:3, epic:4, legendary:5}, weight = c => D(c).type === 'curse' ? 0 : GS_W[D(c).rarity] || 1;
const galPct = ev => { const v = Object.values(ev.gal || {}); return Math.max(-10, Math.min(10, 5 * v.reduce((a, b) => a + b, 0))); };
const buN = ev => Math.max(1, (ev.bu.n > 1 ? 3 : 2) - ev.bu.sign);
const sign = n => (n < 0 ? '−' : '+') + Math.abs(n);

/* ---------- Anfangszustand ---------- */
EV3_INIT.magpie = ev => { ev.mq = {nest:V.nest() * N(), cap:V.nest() * 2, draw:{}}; };
EV3_INIT.portrait = ev => { ev.gal = {}; };
EV3_INIT.giantscales = ev => { ev.gs = {boulder:2 * N() + 1, pan:0, put:[], n:N()}; };
EV3_INIT.bureau = ev => { ev.bu = {n:N(), sign:0, file:[]}; };

EV2.bureau = {name:'The Bureau of Corrections', biome:'citadel', ac:'#f0c070', mode:'hero', verb:'may visit one counter',
  story:['The sign says BUREAU OF MINOR CORRECTIONS. Behind it, a brass clerk with eleven arms stamps, files and shreds without ever looking up. The queue consists of you and a skeleton holding number 46.',
    '"Errors in your personal record can be struck out," the clerk rattles. "Form 12, in triplicate. Processing starts at once. The paperwork, I regret to say, is yours."'],
  rules:'Every hero may visit one counter. Paperwork: 1 less Energy in round 1 of each fight.'};
/* ---------- Optionen (Texte aus den Zeichner-Modulen, hier mit Sperren und Live-Werten) ---------- */
const mqGems = h => h.gems.filter(g => !g.rune && g.tier >= 1 && g.tier <= 5);
EV2.magpie.opts = ev => { const q = ev.mq || {nest:V.nest() * N(), cap:V.nest() * 2}; return [
  {id:'pick', icon:'mqPick', name:'Let Her Pick', fx:`She pulls 3 random cards from your deck. Choose one to remove. She leaves you ${V.mqPick()} gold.`, off:cut},
  {id:'gem', icon:'mqGem', name:'Offer a Gem', fx:`Give her a gem from your bag. She brings you ${MQ_GEM[1]} to ${MQ_GEM[5]} gold after each of your next ${MQ_FIGHTS} fights. The better the gem, the more she brings.`, off:h => !mqGems(h).length ? 'No gem to give' : h.magpie ? 'She already follows you' : ''},
  {id:'rob', icon:'mqRob', name:'Rob the Nest', fx:`Take damage equal to 10% of your max HP. The nest holds ${q.nest} gold${N() > 1 ? ', shared by everyone who robs it' : ''}.${N() > 2 ? ` No hero can carry more than ${q.cap}.` : ''}`, off:h => hp(h, .1)},
  {id:'leave', icon:'mqBack', name:'Back Away', fx:'Nothing happens.'}]; };
EV2.portrait.overlay = (o => ev => o({picks:Object.fromEntries(Object.entries(ev.gal || {}).map(([k, v]) => [k, v > 0 ? 'paint' : 'slash']))}))(EV2.portrait.overlay);
EV2.portrait.opts = () => [
  {id:'paint', icon:'mpPaint', name:'Have a Card Painted', fx:'Remove a card from your deck. The biome boss has +5% HP.', off:cut},
  {id:'sit', icon:'mpSit', name:'Sit for a Portrait', fx:`Lose 10% of your max HP until the biome boss is defeated. Then you get it back and gain +${V.sit()} max HP.`, off:h => h.portrait ? 'Already painted' : ''},
  {id:'slash', icon:'mpSlash', name:'Slash the Canvases', fx:'Take damage equal to 10% of your max HP. The biome boss has 5% less HP.', off:h => hp(h, .1)},
  {id:'frame', icon:'mpFrame', name:'Pocket a Silver Frame', fx:`Gain ${V.frame()} gold.`}];
EV2.giantscales.opts = ev => { const n = ev.gs ? ev.gs.n : N(); return [
  {id:'card', icon:'gsCard', name:'Lay Down a Card', fx:'Remove a card from your deck. It weighs 1 to 5, the rarer the heavier.', off:cut},
  ...(n > 1 ? [{id:'purse', icon:'gsPurse', name:'Lay Down Your Purse', fx:`Pay ${V.purse()} gold. It weighs 2.`, off:h => h.gold < V.purse() ? 'Not enough gold' : ''}] : []),
  {id:'chip', icon:'gsChip', name:'Chip the Boulder', fx:'Take damage equal to 15% of your max HP. Gain an Uncommon gem. The boulder weighs 1 less.', off:h => hp(h, .15)},
  {id:'rest', icon:'gsRest', name:'Rest on the Steps', fx:'Heal 10% of your max HP.'}]; };
EV2.bureau.opts = ev => { const b = ev.bu || {n:N(), sign:0}, k = buN({bu:b}); return [
  {id:'file', icon:'buFile', name:'File Form 12', fx:`Remove a card from your deck. You have Paperwork for the next ${k === 1 ? 'fight' : k + ' fights'}.`, off:cut},
  ...(b.n > 1 ? [{id:'cosign', icon:'buSign', name:'Co-sign a Form', fx:`Gain ${V.sign()} gold. Paperwork from this event lasts 1 fight less for every hero.`}] : []),
  {id:'refund', icon:'buRefund', name:'Claim a Refund', fx:`Gain 3 gold for every card in your deck, up to ${V.refund()}.`, extra:h => `<bdi class="evl-r">Right now: ${refund(h)} gold.</bdi>`},
  {id:'number', icon:'buNumber', name:'Take a Number', fx:'Heal 20% of your max HP. Your number is never called.'}]; };
const refund = h => Math.min(V.refund(), 3 * h.deck.filter(c => !cardD(c).punchCard).length);

/* ---------- Auswahl ---------- */
const TAKE = {
  'magpie.pick':{title:h => `${h.name}: she wants one of these`, hint:() => `Click the card she may keep. It is removed from your deck, its gems return to your bag. She leaves you ${V.mqPick()} gold.`},
  'portrait.paint':{title:h => `${h.name}: have a card painted`, hint:() => 'Click a card to remove it from your deck. Its gems return to your bag. The biome boss has +5% HP.'},
  'giantscales.card':{title:h => `${h.name}: lay down a card`, hint:ev => `${window.EV01FX_scalesMenu ? '' : `Boulder ${ev.gs.boulder}, pan ${ev.gs.pan}. `}Click a card to remove it from your deck and lay it on the pan. Its gems return to your bag.`, tag:c => `Weighs ${weight(c)}`, scales:1},
  'bureau.file':{title:h => `${h.name}: file Form 12`, hint:() => 'Click a card to remove it from your deck. Its gems return to your bag.'},
};
const GEMK = 'magpie.gem';
const pend = (ev, h) => { const q = h && ev.pend && (ev.pend[h.id] || [])[0]; return q && q.ev01 ? q : null; };
const openPick = (ev, h, k, o = {}) => { ev.pend[h.id] = [{kind:'ev01', ev01:k, ...o}]; };
EV3_PICK.magpie = (ev, h, o) => {
  if(o.id === 'pick'){ const d = ev.mq.draw; if(!d[h.id]) d[h.id] = shuffle(h.deck.filter(c => cutOk(h, c))).slice(0, 3).map(c => c.id); openPick(ev, h, 'magpie.pick', {ids:d[h.id]}); }   // einmal gezogen: Zurueck und wieder hinein aendert nichts
  if(o.id === 'gem') openPick(ev, h, GEMK);
  if(o.id === 'rob') evHurt(h, pct(h, .1));
};
EV3_PICK.portrait = (ev, h, o) => { const sn = GXS();
  if(o.id === 'paint') openPick(ev, h, 'portrait.paint');
  if(o.id === 'slash'){ evHurt(h, pct(h, .1)); ev.gal[h.id] = -1; GXE(sn, {title:'The canvas screams', theme:'crimson', col:'#c89aff', notes:[`Biome boss: ${sign(galPct(ev))}% HP`]}); }
  if(o.id === 'frame'){ gold(h, V.frame()); GXE(sn, {title:'A silver frame', theme:'gold', col:'#c89aff'}); }
  if(o.id === 'sit'){ const loss = Math.max(3, pct(h, .1)); h.maxHp -= loss; h.hp = Math.min(h.hp, h.maxHp); h.portrait = {loss, gain:V.sit()}; updateUnit(h); GXE(sn, {title:'Hold still', theme:'curse', col:'#c89aff', notes:[`${h.name}: -${loss} max HP until the biome boss is defeated`]}); }
};
EV3_PICK.giantscales = (ev, h, o) => { const sn = GXS(), g = ev.gs;
  if(o.id === 'card') openPick(ev, h, 'giantscales.card');
  if(o.id === 'purse'){ gold(h, -V.purse()); g.pan += 2; g.put.push(h.id); }
  if(o.id === 'chip'){ evHurt(h, pct(h, .15)); g.boulder = Math.max(0, g.boulder - 1); rwSrc('giant scales chip'); h.gems.push(evGemH(h, 2)); updateCounters(); updateUnit(h); GXE(sn, {title:'A chip off the mountain', theme:'crystal', col:'#8ad8ff'}); }
  if(o.id === 'rest'){ evHeal(h, .1); updateUnit(h); GXE(sn, {title:'A short rest', theme:'heal', col:'#8ad8ff'}); }
};
EV3_PICK.bureau = (ev, h, o) => { const sn = GXS();
  if(o.id === 'file') openPick(ev, h, 'bureau.file');
  if(o.id === 'cosign'){ ev.bu.sign++; gold(h, V.sign()); GXE(sn, {title:'Signed and sealed', theme:'gold', col:'#f0c070'}); }
  if(o.id === 'refund'){ gold(h, refund(h)); GXE(sn, {title:'Refund granted', theme:'gold', col:'#f0c070'}); }
  if(o.id === 'number'){ evHeal(h, .2); updateUnit(h); GXE(sn, {title:'Please wait', theme:'heal', col:'#f0c070'}); }
};
const act = async (ev, a, h) => {
  if(a.op === 'citBack'){ if(pend(ev, h)){ delete ev.picks[h.id]; ev.pend[h.id] = []; } return; }
  if(a.op !== 'ev01') return ['claim'].includes(a.op) && pend(ev, h) ? undefined : 'next';
  const q = pend(ev, h); if(!q || h.dead) return;
  if(q.ev01 === GEMK){
    const g = mqGems(h).find(x => x.id === a.gem); if(!g) return;
    await show(ev, h, q, {gem:{...g}}); const sn = GXS();
    h.gems = h.gems.filter(x => x !== g); h.magpie = {left:MQ_FIGHTS, gold:MQ_GEM[g.tier]}; sync(h); ev.pend[h.id] = []; updateCounters(); updateUnit(h);
    GXE(sn, {title:'A feathered friend', theme:'gold', col:'#7ad0ff', lost:'give', notes:[`${h.name}: ${h.magpie.gold} gold after each of the next ${MQ_FIGHTS} fights`]});
    return ev2HeroCheck(ev);
  }
  const c = h.deck.find(x => x.id === a.card); if(!c || !cutOk(h, c) || (q.ids && !q.ids.includes(c.id))) return;
  await show(ev, h, q, {card:{...JSON.parse(JSON.stringify(c, (k, v) => k[0] === '_' ? undefined : v))}}); const sn = GXS();
  if(!evRemoveCard(h, c.id)) return;
  ev.pend[h.id] = []; const notes = [];
  if(q.ev01 === 'magpie.pick') gold(h, V.mqPick());
  if(q.ev01 === 'portrait.paint'){ ev.gal[h.id] = 1; notes.push(`Biome boss: ${sign(galPct(ev))}% HP`); }
  if(q.ev01 === 'giantscales.card'){ ev.gs.pan += weight(c); ev.gs.put.push(h.id); notes.push(`The card weighs ${weight(c)}`); }
  if(q.ev01 === 'bureau.file') ev.bu.file.push(h.id);
  updateCounters(); updateUnit(h);
  GXE(sn, {title:{'magpie.pick':'She is delighted', 'portrait.paint':'Oil on canvas', 'giantscales.card':'Stone on stone', 'bureau.file':'Record corrected'}[q.ev01], theme:q.ev01 === 'portrait.paint' ? 'curse' : 'gold', col:EV2[ev.type].ac, lost:'give', notes});
  return ev2HeroCheck(ev);
};
for(const k of ['magpie', 'portrait', 'giantscales', 'bureau']) EV3_ACT[k] = act;
/* Animation der Option erst beim bestaetigten Entfernen (Auswahlfenster kurz zu), nicht schon beim Oeffnen der Auswahl */
async function show(ev, h, q, info){ if(!fx() || !mine(h.id)) return; const [t, k] = q.ev01.split('.'); ev.pend[h.id] = []; try { if(S.event === ev && mine(h.id)) ev2Show(); await EVOFX.play(t, 'do_' + k, {h:h.id, v:k, ...info}); } catch(x){ console.error('ev0101 anim', x); } ev.pend[h.id] = [q]; }
window.EV0101_FXKEYS = () => { const R = EVOFX.R; for(const k of [...Object.keys(TAKE), GEMK]){ if(R[k]){ R[k.replace('.', '.do_')] = R[k]; delete R[k]; } } };   // ruft das letzte Animations-Modul auf

/* ---------- Abschluss, wenn alle gewaehlt haben ---------- */
const once = f => async ev => { if(ev.settled) return; ev.settled = true; await f(ev); return ev2Finish(); };
EV3_DONE.magpie = once(async ev => { const L = alive().filter(h => ev.picks[h.id] === 'rob'); if(!L.length) return; const sn = GXS(), n = Math.min(ev.mq.cap, Math.floor(ev.mq.nest / L.length)); L.forEach(h => gold(h, n)); await gxWait(GXE(sn, {title:'The nest is yours', theme:'gold', col:'#7ad0ff'})); });
EV3_DONE.portrait = once(async ev => { const p = galPct(ev); if(p) S.gallery = {idx:S.biomeIdx, pct:p}; });
EV3_DONE.giantscales = once(async ev => { const g = ev.gs, ok = g.pan === g.boulder && g.put.length > 0; if(!g.put.length) return;
  if(fx()){ try { ev2Show(); if(window.EV01FX_scales) await window.EV01FX_scales(ok, {diff:g.boulder - g.pan}); } catch(x){ console.error('scales fx', x); } }
  const sn = GXS(); if(ok){ rwSrc('giant scales'); alive().forEach(h => { h.gems.push(evGemH(h, 3)); updateUnit(h); }); updateCounters(); } else alive().filter(h => g.put.includes(h.id)).forEach(h => evHurt(h, pct(h, .1)));
  await gxWait(GXE(sn, {title:ok ? 'In perfect balance' : 'The scales tip over', theme:ok ? 'crystal' : 'boom', col:'#8ad8ff', notes:[`Boulder ${g.boulder}, pan ${g.pan}`]})); });
EV3_DONE.bureau = once(async ev => { const k = buN(ev); alive().filter(h => ev.bu.file.includes(h.id)).forEach(h => { h.paper = {left:((h.paper || {}).left || 0) + k}; sync(h); updateUnit(h); }); });

/* ---------- Auswahlfenster ---------- */
{ const _ch = ev2ClaimHTML;
  ev2ClaimHTML = function(ev){
    const h = ev2ClaimHero(ev), q = h && pend(ev, h); if(!q) return _ch.apply(this, arguments);
    const T = TAKE[q.ev01], gem = q.ev01 === GEMK, three = q.ev01 === 'magpie.pick', gsm = !gem && T.scales && window.EV01FX_scalesMenu;   // gsm: gezeichnete Waage, Zahlen traegt ev2Bind nach (so baut ein Mitspieler-Zug das Fenster nicht neu auf)
    const body = gem ? `<div class="cit-gems"><div class="cit-grow">${sortGems(mqGems(h)).map(g => `<button class="cit-gbtn b-no" data-g="${g.id}">${gemTileHTML(g)}<small>${MQ_GEM[g.tier]} gold per fight, <b>${MQ_GEM[g.tier] * MQ_FIGHTS}</b> in total</small></button>`).join('')}</div></div>` : `<div class="cgrid cit-cgrid${three ? ' ev01-three' : ''}" data-h="${h.id}"></div>`;
    return `<div class="evm ev2-claim cit-claim ev01-claim${three ? ' ev01-peek' : gsm ? ' ev01-gsm' : ''}"><div class="evm-head"><div><div class="evx-kicker">${EV2[ev.type].name}</div><h2>${gem ? `${h.name}: offer a gem` : T.title(h)}</h2></div><button class="evx-btn b-sec" id="citBack">Back</button></div>
      <p class="evx-note">${gem ? `Click a gem to give it to her. She brings you gold after each of your next ${MQ_FIGHTS} fights.` : T.hint(ev)}</p>${three && window.EV01FX_queenPeek ? `<div class="ev01-queen">${window.EV01FX_queenPeek()}</div>` : gsm ? '<div class="ev01-sc"></div>' : ''}<div class="evm-scroll">${body}</div></div>`; };
  const _bd = ev2Bind;
  ev2Bind = function(ev){
    const r = _bd.apply(this, arguments);
    try {
      const h = ev2ClaimHero(ev), q = h && pend(ev, h); if(!q) return r;
      const send = o => { if(!busy()) dispatch({t:'ev', h:h.id, ...o}); };
      const bk = roomScreen.querySelector('.ev01-claim #citBack'); if(bk) bk.onclick = () => send({op:'citBack'});
      roomScreen.querySelectorAll('.ev01-claim .cit-gbtn').forEach(b => b.onclick = () => send({op:'ev01', gem:+b.dataset.g}));
      const gsm = roomScreen.querySelector('.ev01-gsm'), gsUp = () => gsm && window.EV01FX_scalesMenu(gsm, {boulder:ev.gs.boulder, full:2 * ev.gs.n + 1, pan:ev.gs.pan, put:ev.gs.put.map(i => ev.picks[i] === 'purse' ? 'purse' : 'card')});
      const grid = roomScreen.querySelector('.ev01-claim .cit-cgrid'); if(!grid){ gsUp(); return r; } grid.innerHTML = '';
      const T = TAKE[q.ev01], L = q.ids ? q.ids.map(i => h.deck.find(c => c.id === i)).filter(Boolean) : sortCards(h.deck);
      L.forEach(card => { const ok = cutOk(h, card), w = document.createElement('div'); w.className = 'ev-card'; const el = makeCard(card); w.appendChild(el);
        if(ok){ el.classList.add('pickable'); el.onclick = () => send({op:'ev01', card:card.id}); } else el.style.opacity = .45;
        if(gsm && ok){ w.dataset.w = weight(card); w.dataset.k = card.key; w.insertAdjacentHTML('beforeend', window.EV01FX_scalesMenu.weight(weight(card))); grid.appendChild(w); return; }
        const t = ok ? (T.tag ? T.tag(card) : '') : 'Cannot be removed'; if(t) w.insertAdjacentHTML('beforeend', `<div class="evbtns"><span class="keys ev01-tag">${t}</span></div>`);
        grid.appendChild(w); });
      grid.querySelectorAll('.card').forEach(x => { try { fitCardDesc(x); } catch(e){} }); gsUp();
    } catch(x){ console.error('ev0101 bind', x); }
    return r; }; }

/* ---------- Folgen ---------- */
const defST = (k, svg, tip, label, gloss, o = {}) => { SVG['ev01_' + k] = `<svg width="16" height="18" viewBox="0 0 40 46">${svg}</svg>`; STATUS[k] = {icon:'ev01_' + k, tip, locked:true, ...o}; STATUS_LABEL[k] = label; try { LOCKED_BUFFS.add(k); } catch(x){} GLOSS_STATUS.push(['ev01_' + k, label, gloss + ' Unremovable.']); };
const K = '#140a1a', fights = n => `${n} more fight${n == 1 ? '' : 's'}`;
defST('magpieGift', `<path d="M4 33Q9 15 22 13Q23 5 30 6Q36 7 35 14L39 18L33 19Q32 33 19 35L8 43L11 35Z" fill="#26305a" stroke="${K}" stroke-width="2.8" stroke-linejoin="round"/><path d="M12 31Q16 20 26 20Q25 30 16 32Z" fill="#eef2ff" stroke="${K}" stroke-width="1.8"/><path d="M14 29Q20 23 30 24Q26 31 16 31Z" fill="#3f86e0" stroke="${K}" stroke-width="1.8"/><circle cx="30" cy="11.500" r="1.900" fill="#ffc44a"/><circle cx="31" cy="37" r="6.500" fill="#ffc93a" stroke="${K}" stroke-width="2.4"/><circle cx="31" cy="37" r="3" fill="none" stroke="#b8760f" stroke-width="1.500"/>`,
  (n, u) => `Magpie ${n}: she brings ${(u && u.magpie || {}).gold || 0} gold after each fight, for ${fights(n)}.`, 'Magpie', 'A present from the Magpie Queen. She brings gold after every fight, for the shown number of fights.');
defST('paperwork', `<path d="M6 8L28 4L34 36L12 41Z" fill="#d8c8a0" stroke="${K}" stroke-width="2.6" stroke-linejoin="round"/><path d="M5 5H29V39H5Z" fill="#fff6dc" stroke="${K}" stroke-width="2.8" stroke-linejoin="round"/><path d="M10 12H24M10 18H24M10 24H18" stroke="#8a7a64" stroke-width="2.4" stroke-linecap="round"/><circle cx="25" cy="31" r="8" fill="#d8383c" stroke="${K}" stroke-width="2.4"/><path d="M21.500 31H28.500" stroke="#fff" stroke-width="2.800" stroke-linecap="round"/>`,
  n => `Paperwork ${n}: 1 less Energy in round 1, for ${fights(n)}.`, 'Paperwork', 'Forms from the Bureau of Corrections. 1 less Energy in round 1 of each fight, for the shown number of fights.');
defST('unfinishedPortrait', `<path d="M3 4H37V42H3Z" fill="#e0a83c" stroke="${K}" stroke-width="2.800" stroke-linejoin="round"/><path d="M9 10H31V36H9Z" fill="#3a2460" stroke="${K}" stroke-width="2.200"/><path d="M12 36Q12 27 20 27Q28 27 28 36Z" fill="none" stroke="#e8d8ff" stroke-width="2.200" stroke-dasharray="3 2.400"/><circle cx="20" cy="19.500" r="5.500" fill="#c89aff" stroke="${K}" stroke-width="1.800"/>`,
  (n, u) => { const p = u && u.portrait || {}; return `Unfinished Portrait: -${p.loss || n} max HP. Defeat the biome boss to get it back and gain +${p.gain || 0} max HP.`; }, 'Unfinished Portrait', 'Part of your max HP hangs on a canvas. Defeat the biome boss to get it back, plus extra max HP.');
defST('royalGallery', `<path d="M3 12H37V42H3Z" fill="#e0a83c" stroke="${K}" stroke-width="2.800" stroke-linejoin="round"/><path d="M9 18H31V36H9Z" fill="#4a2480" stroke="${K}" stroke-width="2.200"/><path d="M12 32L11 23L16 27L20 20.500L24 27L29 23L28 32Z" fill="#ffd45a" stroke="${K}" stroke-width="1.800" stroke-linejoin="round"/><path d="M12 12L20 3L28 12" fill="none" stroke="${K}" stroke-width="2.400"/>`,
  (n, u) => `Royal Gallery: this boss has ${u && u.galNeg ? `${n}% less` : `+${n}%`} HP.`, 'Royal Gallery', 'The Midnight Portrait changed the HP of this boss by the shown percentage.');
const sync = h => { if(!h || !h.hero || !h.status) return; for(const [k, v] of [['magpieGift', h.magpie && h.magpie.left], ['paperwork', h.paper && h.paper.left], ['unfinishedPortrait', h.portrait && h.portrait.loss]]) if(v > 0) h.status[k] = v; else delete h.status[k]; };
const syncAll = () => { try { if(!PREVIEW) heroList().forEach(sync); } catch(x){} };
{ const _sf = startFight; startFight = async function(){ syncAll(); return _sf.apply(this, arguments); }; }
{ const _sr = startRound; startRound = async function(){ syncAll(); return _sr.apply(this, arguments); }; }
/* Boss-HP: Prozente addieren sich mit dem Wunsch des Dschinns */
{ const _fs = evFightStart2; evFightStart2 = function(list, kind){
    const g = S.gallery; if(g && g.idx !== S.biomeIdx) S.gallery = null; else if(g && kind === 'boss'){ S.bossHp = (S.bossHp || 0) + g.pct / 100; S.gallery = null; const b = list.find(e => e.boss) || list[0]; if(b){ b.status.royalGallery = Math.abs(g.pct); b.galNeg = g.pct < 0; } }
    return _fs.apply(this, arguments); }; }
{ const _rs = evRoundStart; evRoundStart = function(h){ const r = _rs.apply(this, arguments); if(S.round === 1 && h.paper && h.paper.left > 0) h.energy = Math.max(0, h.energy - 1); return r; }; }
const unpaint = (h, gain) => { const p = h.portrait; if(!p) return 0; const n = p.loss + (gain ? p.gain : 0); delete h.portrait; if(h.status) delete h.status.unfinishedPortrait; h.maxHp += n; if(!h.dead) h.hp += n; return n; };
{ const _bc = evBiomeChange; evBiomeChange = function(){ S.gallery = S.gallery && S.gallery.idx === S.biomeIdx ? S.gallery : null; return _bc.apply(this, arguments); }; }
{ const _vc = victory; victory = async function(){
    if(PREVIEW) return _vc.apply(this, arguments);
    const notes = [], boss = !!(S.special && S.special.boss);
    if(boss) for(const h of heroList()){ const n = unpaint(h, true); if(n) notes.push(`${h.name}: the portrait is finished, +${n} max HP`); }   // vor der Heilung nach dem Boss
    const r = await _vc.apply(this, arguments);
    try { const sn = GXS(); let any = notes.length;
      for(const h of heroList()){
        if(h.magpie){ gold(h, h.magpie.gold); any = 1; if(--h.magpie.left <= 0) delete h.magpie; }
        if(h.paper && --h.paper.left <= 0) delete h.paper;
        delete h.status.magpieGift; delete h.status.paperwork; }
      if(any) GXE(sn, {title:notes.length ? 'The portrait is finished' : 'The magpie returns', theme:'gold', col:notes.length ? '#c89aff' : '#7ad0ff', notes}); } catch(x){ console.error('ev0101 victory', x); }
    return r; }; }
RUN_RESET_KEYS.push('gallery');

/* ---------- Einhaengen ---------- */
BIOME_EVENTS.forest.push('magpie'); BIOME_EVENTS.night.push('portrait'); BIOME_EVENTS.mountain.push('giantscales'); BIOME_EVENTS.citadel.push('bureau'); try { CIT_CONTENT.events.push('bureau'); } catch(x){}
Object.assign(EVL_TABLE, {'magpie/pick':['nnr'], 'magpie/gem':['brn'], 'magpie/rob':['brn'], 'magpie/leave':['n'], 'portrait/paint':['gb'], 'portrait/sit':['bg'], 'portrait/slash':['bg'], 'portrait/frame':['r'],
  'giantscales/card':['gn'], 'giantscales/purse':['bn'], 'giantscales/chip':['brg'], 'giantscales/rest':['g'], 'bureau/file':['gb'], 'bureau/cosign':['rg'], 'bureau/refund':['rr'], 'bureau/number':['gn']});
{ const st = document.createElement('style'); st.id = 'ev0101Css'; st.textContent = `
.ev01-claim .ev01-tag{color:#8ae6ff;font-weight:700}
.ev01-peek .cit-cgrid.ev01-three{display:flex;justify-content:center;gap:34px;padding-top:34px}
.ev01-claim .cit-gems{padding-top:14px}
.ev01-peek .ev01-queen{position:absolute;right:0;bottom:0;pointer-events:none}`; document.head.appendChild(st); }
window.EV0101 = {alive, N, pct, fx, cut, cutOk, gold, hp, mqGems, V, MQ_GEM, weight, galPct, buN, sync};
})();
