/* ===== Tutorial, Ebene 2 + 3: Tipps beim ersten Auftreten und Subklassen-Intro (Plan docs/projekt/tutorial-plan.md, Abschnitte 3 und 4) =====
   Alles AUS, solange tutAvail() (aus tutorial.js: TUT_ENABLED oder window.TUT_FORCE) false ist.
   Nur lokal: nichts in S, kein dispatch, kein Netz, nichts im Run-Speicher. Speicher: localStorage['dc-tips'] {seen:[ids], intro:[specIds]} (tipsLoad/tipsSet),
   Schalter OPT.tips (dc-options). Ausloeser werden alle 450 ms aus Zustand/DOM geprueft (kein Wrapper noetig, daher unabhaengig von der Ladereihenfolge). */
(() => {
const avail = () => typeof window.tutAvail === 'function' && window.tutAvail();
const optOn = () => OPT.tips === undefined || +OPT.tips !== 0;
const rectOf = el => window.tutRectOf(el);
const now = () => performance.now();
const hl = html => { try { return hsPassiveColor(html); } catch(e){ return html; } };
const own = () => heroList().filter(h => mine(h.id));
const inFight = () => S.runActive && S.phase === 'hero';
const vis = el => { if(!el || !el.isConnected) return false; const r = el.getBoundingClientRect(); return r.width > 2 && r.height > 2; };
const handCards = () => [...document.querySelectorAll('#hand .card')].filter(el => el._card);
const handCard = pred => handCards().find(el => { try { return pred(el._card, CARDS[el._card.key] || {}); } catch(e){ return false; } }) || null;
const bannerUp = () => { const b = document.getElementById('banner'); return !!(b && b.classList.contains('show') && parseFloat(getComputedStyle(b).opacity) > .05); };
const tutOn = () => !!(window.TUTG && window.TUTG.on);
function active(){
  if(!avail() || !optOn()) return false;
  try { if(PREVIEW || FASTFWD || (typeof C3SV !== 'undefined' && C3SV.resuming) || window.__SIM || tutOn()) return false; } catch(e){ return false; }
  return !!S.runActive && !!document.querySelector('#stage');
}

/* ---------- Tipps (Texte EN, als Daten). ok() liefert Anker-Element (Form A), true (Tippkarte) oder null ---------- */
const ANYHERO = () => own()[0];
const TIPS = [
  {id:'atk_types', form:'A', ok:() => inFight() && handCard((c, d) => ['back', 'pierce', 'splash', 'aoe'].includes(d.atk)),
    text:'Not every attack hits the front. Hover the yellow attack word on a card to see who it hits.'},
  {id:'formation', form:'C', ok:() => inFight() && (S.party || []).length >= 2 && !!document.querySelector('#playerSide .unit'),
    text:'Your heroes stand in a line. Enemy Back Attacks reach the hero at the back, so keep fragile heroes in mind.'},
  {id:'taunt_enemy', form:'A', ok:() => { const e = (S.enemies || []).find(x => !x.dead && x.status && x.status.etaunt && x.el && vis(x.el)); return e ? e.el : null; },
    text:'This enemy has Taunt. Your single-target attacks must hit it until its next turn.'},
  {id:'hero_skull', form:'A', ok:() => { if(!inFight()) return null; const h = own().find(x => !x.dead && x.el && x.el.querySelector('.incoming .dpk')); return h ? (h.el.querySelector('.incoming') || h.el) : null; },
    text:'A skull on the incoming damage means the hero would fall to those hits. Block, heal or defeat the attacker.'},
  {id:'energy_saved', form:'A', ok:() => { if(!inFight() || S.round < 2) return null; const h = own().find(x => !x.dead && x.spec !== 'melody' && x.energy > MAX_ENERGY && x.el); return h ? (h.el.querySelector('.energy') || h.el) : null; },
    text:'Unused Energy carries over to the next turn, up to 10.'},
  {id:'hand_limit', form:'C', ok:() => inFight() && own().some(h => !h.dead && h.hand.length >= MAX_HAND && h === (viewHero() || h)),
    text:'Your hand is full at 10 cards. You can only draw more after playing some.'},
  {id:'power_card', form:'A', ok:() => inFight() && handCard((c, d) => d.type === 'buff'),
    text:'A Power card has a lasting effect: once played, it stays active for the whole fight.'},
  {id:'hero_fallen', form:'C', ok:() => S.runActive && (S.phase === 'hero' || S.phase === 'enemy') && own().some(h => h.dead),
    text:'A fallen hero gets no rewards from this fight, but is back for the next one. The other heroes fight on.'},
  {id:'map', form:'A', ok:() => { const r = document.getElementById('roomScreen'); return r && r.classList.contains('show') && r.classList.contains('map') ? r.querySelector('.doors') : null; },
    text:() => S.mode === 'guest' ? 'The host picks the room. Click a door to show where you want to go.' : 'Pick your next room. Each door shows what waits behind it.'},
  {id:'reward', form:'C', ok:() => { const o = document.getElementById('overlay'); return o && o.classList.contains('show') && o.querySelector('#reward .card') ? true : null; },
    text:'Pick one card for your deck, or skip for +1 Reroll Token. A Reroll Token lets you swap the offered cards.'},
  {id:'rarity', form:'C', ok:() => { const o = document.getElementById('overlay'); if(!(o && o.classList.contains('show'))) return null; return [...o.querySelectorAll('#reward .card')].some(el => el._card && ['rare', 'epic', 'legendary'].includes((CARDS[el._card.key] || {}).rarity)) ? true : null; },
    text:'The label under a card shows its rarity. Common, Uncommon, Rare, Epic, Legendary: higher rarity means stronger cards and more gem slots.'},
  {id:'upgrade_foil', form:'C', ok:() => { const o = document.getElementById('overlay'); return o && o.classList.contains('show') && o.querySelector('#reward .foiltxt') ? true : null; },
    text:'Right-click any card to compare its upgraded and Foil versions. Foil cards are rare and stronger.'},
  {id:'gem_first', form:'A', ok:() => { if(!S.runActive || !own().some(h => h.gems && h.gems.length)) return null; if(document.getElementById('gemScreen').classList.contains('show')) return null; const o = document.getElementById('overlay'); if(o && o.classList.contains('show')) return null; const b = document.getElementById('invBtn'); return vis(b) ? b : null; },
    text:'You found a gem! Open the Inventory to socket it into a card.'},
  {id:'socket', form:'C', ok:() => document.getElementById('gemScreen').classList.contains('show') && S.runActive ? true : null,
    text:'A card has 1 gem slot per rarity step, up to 5 on Legendary. Gems stay in the card until you unsocket them at a Campfire.'},
  {id:'fuse', form:'A', ok:() => { if(!S.runActive) return null; if(!own().some(h => { try { return Object.values(gxFuseGroups(h)).some(g => g.length >= 3); } catch(e){ return false; } })) return null; const b = document.getElementById('invBtn'); return vis(b) ? b : null; },
    text:'You can fuse 3 gems of the same rarity into 1 gem of the next rarity.'},
  {id:'prismatic', form:'C', ok:() => own().some(h => { try { return (h.gems || []).some(g => !g.rune && g.tier >= 6) || (gxFuseGroups(h)[5] || []).length >= 3; } catch(e){ return false; } }) ? true : null,
    text:'Three Legendary gems fuse into a Prismatic gem, the strongest kind. It also works in your deck while its card is in it.'},
  {id:'campfire', form:'C', ok:() => { const r = document.getElementById('roomScreen'); return r && r.classList.contains('show') && r.classList.contains('cpx') && r.querySelector('.camp') ? true : null; },
    text:'Each hero picks one: rest to heal, upgrade a card or unsocket a gem.'},
  {id:'shop', form:'C', ok:() => { const r = document.getElementById('roomScreen'); return r && r.classList.contains('show') && r.classList.contains('shopx') && r.querySelector('.shx-ui') && !r.classList.contains('cpx') && !r.querySelector('.shx-bg[data-k="camp"]') ? true : null; },
    text:'Spend your Gold on cards and gems. Every hero has their own Gold.'},
  {id:'event', form:'C', ok:() => { const r = document.getElementById('roomScreen'); return r && r.classList.contains('show') && r.querySelector('.evx-ui') && S.event && !S.event.done ? true : null; },
    text:'Events are choices. Hover an option card to see what it does.'},
  {id:'elite', form:'A', ok:() => { if(!inFight()) return null; const e = (S.enemies || []).find(x => !x.dead && x.elite && !x.boss && x.el && vis(x.el)); return e ? e.el : null; },
    text:'An Elite! Every Elite has its own trick. Hover its icons and intents before you strike.'},
  {id:'unremovable', form:'A', ok:() => { if(!inFight()) return null; const s = document.querySelector('#enemySide .unit:not(.dead) .status.locked, #playerSide .unit:not(.dead) .status.locked'); return vis(s) ? s : null; },
    text:'A lock means this effect is Unremovable. Hover a card that affects buffs to see the locks.'},
  {id:'boss_chain', form:'A', ok:() => { if(!inFight()) return null; const e = (S.enemies || []).find(x => !x.dead && x.boss && x.el && x.el.querySelector('.bschain')); const c = e && e.el.querySelector('.bschain'); return vis(c) ? c : null; },
    text:'The chains on the boss HP bar are phase locks. One hit cannot push the boss past a chain, and breaking one starts a new phase.'},
  {id:'deeper', form:'C', ok:() => { const r = document.getElementById('roomScreen'); return S.runActive && S.phase === 'deeper' && r && r.classList.contains('show') && r.querySelector('.ev2-obj[data-v="go"]') ? true : null; },
    text:'You beat the biome! End the run with your victory, or go deeper into the next biome.'},
  {id:'vote', form:'C', ok:() => { if(!S.runActive || S.mode === 'solo' || (typeof playerSlots === 'function' && playerSlots().length < 2)) return null; const r = document.getElementById('roomScreen'); return r && r.classList.contains('show') && r.querySelector('.ev2-obj.vote') ? true : null; },
    text:'Everyone votes here. The option with the most votes wins once all votes are in.'},
  {id:'coop_switch', form:'A', ok:() => { if(!inFight()) return null; const b = document.getElementById('heroSwitch'); return own().length >= 2 && vis(b) && b.querySelectorAll('.hsw').length >= 2 ? b : null; },
    text:'Switch between your heroes with the buttons, Tab or Shift+1-4. The turn only ends when you press End Turn, so use every hero first.'},
  {id:'coop_join', form:'C', ok:() => S.runActive && S.mode === 'guest' && (S.phase === 'hero' || S.phase === 'enemy') ? true : null,
    text:'You control the heroes your host gave you. Everyone plays at the same time.'}
];

/* ---------- Subklassen-Intros (Ebene 3). Texte gegen die Passive im Build vom 19.12. geprueft ---------- */
const SOLO_HINT = ' Works best with allies.';
const INTRO = {
  templar:    () => 'Every non-Attack card the Thornwarden plays gives 1 Block and 2 Thorns until the next turn. Play a few Skills and every enemy that hits the Thornwarden pays for it.',
  barbarian:  () => "The lower the Barbarian's HP, the harder the Attacks hit: +2 damage below 75% HP, +4 more below 50%, and every Attack Crits below 25% HP. The bonuses stack. Cards like Reckless Swing cost HP on purpose, Blood Feast heals it back.",
  gladiator:  () => 'At the end of each round, half of the unused Block turns into bonus damage for the first Attack of the next turn. Keep 12 Block and that first hit deals +6.',
  elemental:  () => 'Every card has an element: Fire, Ice or Lightning. Play all 3 elements in one turn and the next elemental card this turn is played twice. Once per turn.',
  druid:      () => 'Each fight starts with a random Spirit. At the start of every round, and whenever you change Spirit, you get its free Spirit Card. The Wolf, for example, adds +5 damage against Weak enemies.',
  celestial:  () => 'Trigger 3 healing effects in one turn to enter Wrath for the rest of the turn. In Wrath your heals hurt enemies instead, and your damage is +50%.',
  thief:      () => 'The Thief deals +1 damage per hit for every 50 Gold owned, up to +10 at 500 Gold. Every coin you spend makes the Thief a little weaker.',
  assassin:   () => 'Whenever the Nightblade defeats an enemy, the Nightblade becomes Invisible: single-target enemy attacks deal no damage until the next turn, and the next Attack hits 50% harder. Chain your kills.',
  deathbringer: () => 'When a poisoned enemy dies, its Poison spreads to the nearest enemy. Stack Poison high on one target and let it jump. Poison on the Plaguedoctor deals only 50% damage.',
  deadeye:    () => "Each Mark makes the enemy take +1% damage from every hit. Against enemies with 20 or more Marks, the Deadeye's Crit cards Crit. All Archers gain Momentum whenever they play a different card type than the previous card.",
  stormweaver: () => "Every 3rd card the Stormweaver plays in a turn adds a Spark Arrow to the hand. Spark Arrows don't count. Mix card types for Momentum, then fire the arrows.",
  rift:       () => 'Every card has a Rune slot. Rune Forge starts each fight in the hand: choose 1 of 3 Runes to change what a card does. Mix card types for Momentum.',
  knockout:   () => 'Every hit the Knockout Champion takes gives 1 Fury, even a Poison, Burn or Bleed tick. At 10 Fury at the start or end of the turn, Counter Punch fires on its own: 10 damage plus 10% of max HP against the enemy with the most HP, and it heals. At 15 Fury it hits 60% harder, at 20 Fury 120% harder.',
  drunkmaster: () => 'All attacks hit random enemies, so they shine when few foes are left. Some cards let you choose Offensive or Defensive when you play them.',
  nightfighter: () => 'Every hit puts Deserves a Beating on the target. When an ally attacks that target, the stack pays out: bonus damage, Block for all heroes, and Payback for the Street Fighter, which adds damage to every hit next turn. His finishers spend all Payback.' + ((S.party || []).length < 2 ? SOLO_HINT : ''),
  acolyte:    () => 'Corruption lasts the whole run and gives +1 damage per hit for every 20. It also drains Sanity each turn, and at 0 Sanity the Acolyte loses the turn and all Energy. Keep both in balance.',
  dreamweaver: () => 'Attacks that hit an enemy with Dream add +1 Dream. At 4 Dream the enemy deals 25% less damage, at 7 it takes 25% more, and at 10 a Nightmare removes 20% of its max HP (10% for bosses), ignoring Block.',
  tidecaller: () => 'The Tidecaller starts every fight with 3 Depth, and gains 1 each turn and whenever an enemy dies. Spend it on Servants that fight on their own: a Spawn costs 2, The Sleeping One 10.',
  melody:     () => 'Her cards cost Cheer instead of Energy. Cheer comes when allies play cards, and unused Cheer is lost each round. Pick a Melody every round on the bar above her HP.' + ((S.party || []).length < 4 ? ' With fewer than 3 allies she gets +3 Cheer per missing ally each round.' : '') + ((S.party || []).length < 2 ? SOLO_HINT : ''),
  dissrapper: () => 'Buffing a hero gives +1 Cheer, debuffing an enemy +1 Boo. 10 Cheer starts an Ovation, 10 Boo a Shutdown, and 5 of each a Tumult.',
  popidol:    () => 'Every card she plays gives +1 Cheer, up to 3 per turn. Every 4 Cheer, her attacks deal +1 damage per hit, and so do the attacks of every hero in the Spotlight. Unblocked hits cost her 4 Cheer, so protect her.'
};
window.TIPS_INTRO_IDS = Object.keys(INTRO);

/* ---------- Darstellung ---------- */
const CSS = `
#tipLayer{position:absolute;inset:0;z-index:70;pointer-events:none;font-family:Inter,system-ui,sans-serif}
#tipLayer .tipBub{position:absolute;box-sizing:border-box;background:#2a2350;color:#f4efff;border:3px solid #0d0a1c;border-radius:12px 5px 12px 5px;box-shadow:4px 4px 0 #0d0a1c;padding:24px 16px 14px;pointer-events:auto;font-size:15px;line-height:1.35;will-change:transform,opacity}
#tipLayer .tipBub.in{animation:tipPop .18s ease-out}
#tipLayer .tipBub.card.in{animation:tipSlide .22s ease-out}
@keyframes tipPop{from{opacity:0;transform:scale(.9)}to{opacity:1;transform:scale(1)}}
@keyframes tipSlide{from{opacity:0;transform:translateX(24px)}to{opacity:1;transform:translateX(0)}}
#tipLayer .tipBub .tipPlate{position:absolute;left:-8px;top:-15px;transform:rotate(-3deg);display:flex;align-items:center;gap:6px;font:400 14px 'KLilita','Lilita One','Arial Black',sans-serif;letter-spacing:.3px;color:#fff3d8;background:repeating-linear-gradient(178deg,rgba(0,0,0,0) 0 5px,rgba(60,30,10,.18) 5px 6px),linear-gradient(180deg,#b07a42 0%,#8a5628 100%);border:2.5px solid #1c1008;border-radius:5px;padding:0 9px 1px;box-shadow:0 3px 0 #1c1008;text-shadow:-1px -1px 0 #1c1008,1px -1px 0 #1c1008,-1px 1px 0 #1c1008,1px 1px 0 #1c1008;white-space:nowrap}
#tipLayer .tipBub .tipPlate svg{width:20px;height:20px;flex:none;margin:1px 0 0}
#tipLayer .tipBub .tipTxt .kwy{color:#ffd860}
#tipLayer .tipBub .tipBtns{display:flex;justify-content:flex-end;margin-top:10px}
#tipLayer .tipBub .tipBtns button{pointer-events:auto;width:auto!important;min-width:110px;flex:none}
#tipLayer .tipBub i.tipTail{position:absolute;width:14px;height:14px;background:#2a2350;border:3px solid #0d0a1c;transform:rotate(45deg)}
#tipDlgBg{position:absolute;inset:0;background:rgba(8,6,18,.7);display:grid;place-items:center;z-index:200}
#tipDlg{width:360px;max-width:92%;box-sizing:border-box;background:#2a2350;color:#f4efff;border:3px solid #0d0a1c;border-radius:12px 5px 12px 5px;box-shadow:4px 4px 0 #0d0a1c;padding:22px 20px 16px;text-align:center;animation:tipPop .18s ease-out}
#tipDlg p{margin:0 0 14px;font-size:15px;line-height:1.4}
#tipDlg .row{display:flex;gap:10px;justify-content:center}
#menu #mOpts .orow .mbtn.tipReset{width:auto;min-width:0;margin:0;padding:4px 14px;font:700 12.5px Georgia,serif}
`;
function ensureCss(){ if(document.getElementById('tipCss')) return; const s = document.createElement('style'); s.id = 'tipCss'; s.textContent = CSS; document.head.appendChild(s); }
let L = null, cur = null; /* cur = {id, kind, el, anchor(), ok(), t0, form, place()} */
function layer(){ ensureCss(); if(L && L.isConnected) return L; L = document.createElement('div'); L.id = 'tipLayer'; document.getElementById('stage').appendChild(L); return L; }
function ovl(a, b){ return Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y)); }
function softRects(){
  const s = [...document.querySelectorAll('#playerSide .unit,#enemySide .unit:not(.dead)')].map(rectOf);
  const hd = document.getElementById('hand'); if(hd) s.push(rectOf(hd));
  const et = document.getElementById('endTurn'); if(et) s.push(rectOf(et));
  return s;
}
/* Position: Form 'C' oben rechts unter der HUD; sonst am Anker, nie ueber dem Anker. Gibt false zurueck, wenn nur ueber dem Anker Platz waere. */
function placeCard(c){ c.el.classList.add('card'); c.el.style.width = '320px'; c.el.style.left = (1280 - 320 - 10) + 'px'; c.el.style.top = '48px'; c.el.querySelector('.tipTail').style.display = 'none'; }
function placeAt(c, anc, strict){
  const el = c.el, W = 1280, H = stageH(), bw = el.offsetWidth, bh = el.offsetHeight, tail = el.querySelector('.tipTail'), soft = softRects(), g = 18;
  const avoid = {x:anc.x - 6, y:anc.y - 6, w:anc.w + 12, h:anc.h + 12}, cands = [];
  for(const off of [0, -70, 70, -140, 140]){
    cands.push({x:anc.x + anc.w + g, y:anc.y + anc.h / 2 - bh / 2 + off}, {x:anc.x - bw - g, y:anc.y + anc.h / 2 - bh / 2 + off},
      {x:anc.x + anc.w / 2 - bw / 2 + off, y:anc.y - bh - g}, {x:anc.x + anc.w / 2 - bw / 2 + off, y:anc.y + anc.h + g});
  }
  cands.push({x:(W - bw) / 2, y:70}, {x:40, y:90}, {x:W - bw - 40, y:90});
  let best = null;
  for(const q of cands){
    const x = Math.max(8, Math.min(W - bw - 8, q.x)), y = Math.max(60, Math.min(H - bh - 8, q.y)), r = {x, y, w:bw, h:bh};
    let sc = Math.abs(x - q.x) + Math.abs(y - q.y) + ovl(r, avoid) * 40;
    for(const o of soft) if(!(o.x <= anc.x + 1 && o.y <= anc.y + 1 && o.x + o.w >= anc.x + anc.w - 1 && o.y + o.h >= anc.y + anc.h - 1)) sc += ovl(r, o) * (c.kind === 'intro' ? 3 : 5);
    sc += Math.hypot(x + bw / 2 - (anc.x + anc.w / 2), y + bh / 2 - (anc.y + anc.h / 2)) * .05;
    if(!best || sc < best.sc) best = {sc, x, y, hit:ovl(r, avoid)};
  }
  if(strict && best.hit > 0) return false;
  el.style.left = best.x + 'px'; el.style.top = best.y + 'px';
  const cx = best.x + bw / 2, cy = best.y + bh / 2, ax = anc.x + anc.w / 2, ay = anc.y + anc.h / 2, dx = ax - cx, dy = ay - cy;
  tail.style.display = '';
  if(Math.abs(dx) / bw > Math.abs(dy) / bh){ const right = dx > 0; tail.style.top = Math.max(14, Math.min(bh - 28, ay - best.y - 7)) + 'px'; tail.style.left = right ? (bw - 9) + 'px' : '-9px'; tail.style.borderWidth = right ? '3px 3px 0 0' : '0 0 3px 3px'; }
  else { const down = dy > 0; tail.style.left = Math.max(14, Math.min(bw - 28, ax - best.x - 7)) + 'px'; tail.style.top = down ? (bh - 9) + 'px' : '-9px'; tail.style.borderWidth = down ? '0 3px 3px 0' : '3px 0 0 3px'; }
  return true;
}
function build(plate, html, w, plateSvg){
  layer();
  const el = document.createElement('div'); el.className = 'tipBub in'; el.style.width = w + 'px'; el.style.visibility = 'hidden';
  el.innerHTML = `<div class="tipPlate"></div><div class="tipTxt"></div><div class="tipBtns"><button class="mbtn b-pri">Got it</button></div><i class="tipTail"></i>`;
  const pl = el.querySelector('.tipPlate'); if(plateSvg) pl.innerHTML = plateSvg; pl.appendChild(document.createTextNode(plate));
  el.querySelector('.tipTxt').innerHTML = html; L.appendChild(el); return el;
}
function close(mark){
  if(!cur) return; const c = cur; cur = null; try { c.el.remove(); } catch(e){}
  if(c.kind === 'intro' && mark){ const o = tipsLoad(); if(!o.intro.includes(c.id)){ o.intro.push(c.id); tipsSet('intro', o.intro); } }
  c.after && c.after();
}
function show(c){
  /* c: {id, kind:'tip'|'intro', form, text, anchor(), ok()} */
  const w = c.kind === 'intro' ? 420 : (c.form === 'A' ? 300 : 320);
  const el = build(c.kind === 'intro' ? c.plate : 'Tip', hl(c.text), w, c.plateSvg);
  c.el = el; c.t0 = now(); c.last = null;
  el.querySelector('button').onclick = ev => { ev.stopPropagation(); close(true); };
  cur = c;
  const anc = c.anchor ? c.anchor() : null;
  if(c.form === 'A' || c.kind === 'intro'){
    if(anc && vis(anc)){ const ok = placeAt(c, rectOf(anc), c.kind !== 'intro'); if(!ok){ c.form = 'C'; el.style.width = '320px'; placeCard(c); } }
    else { c.form = 'C'; el.style.width = '320px'; placeCard(c); }
  } else placeCard(c);
  el.style.visibility = '';
  try { AUDIO.sfx('click'); } catch(e){}
}
function reposition(c){
  if(!c.anchor || (c.form !== 'A' && c.kind !== 'intro')) return;
  const a = c.anchor(); if(!a || !vis(a)) return; const r = rectOf(a), k = r.x.toFixed(0) + ',' + r.y.toFixed(0);
  if(k !== c.last){ c.last = k; placeAt(c, r, false); }
}

/* ---------- Schleife ---------- */
const state = {turnKey:'', shownKeys:{}};
const turnKey = () => (S.phase === 'hero' || S.phase === 'enemy') ? ['t', S.room, S.fight || 0, S.round || 0].join(':') : ['s', S.phase, S.room, S.fight || 0].join(':');
function stillValid(c){
  if(!active()) return false;
  if(c.kind === 'intro'){ return !!(c.hero && c.hero.el && c.hero.el.isConnected && !c.hero.dead) && S.runActive; }
  if(c.tip.ok() == null) return false;
  if(c.form === 'A' && c.anchor && !vis(c.anchor())) return false;
  return true;
}
function pump(){
  try {
    if(!active()){ if(cur) close(false); return; }
    if(cur){
      if(!stillValid(cur)){ if(cur.kind === 'intro' && !cur.hero.dead && S.runActive && cur.hero.el && cur.hero.el.isConnected) {} const c = cur; close(false); return; }
      if(cur.kind === 'tip' && now() - cur.t0 > 14000) { close(true); return; }
      reposition(cur); return;
    }
    const calm = !busy() && !bannerUp() && !(typeof DRAG !== 'undefined' && DRAG.active);
    if(!calm) return;
    const o = tipsLoad();
    /* Ebene 3: erstes Mal eine eigene Subklasse im Kampf */
    if(inFight()){
      const h = own().find(x => !x.dead && x.el && INTRO[x.spec] && !o.intro.includes(x.spec));
      if(h){
        const sp = Object.values(SPECS).flat().find(s => s.id === h.spec);
        if(sp){
          let ico = ''; try { ico = svgUid(passiveIconOf(sp)); } catch(e){}
          show({id:h.spec, kind:'intro', form:'A', hero:h, plate:sp.passiveName, plateSvg:ico, text:INTRO[h.spec](), anchor:() => h.el});
          return;
        }
      }
    }
    /* Ebene 2: max. 1 neuer Tipp pro Zug */
    const tk = turnKey(); if(state.turnKey === tk) return;
    for(const t of TIPS){
      if(o.seen.includes(t.id)) continue;
      const r = t.ok(); if(r == null || r === false) continue;
      const anchor = r === true ? null : (() => { try { return t.ok(); } catch(e){ return null; } });
      state.turnKey = tk; o.seen.push(t.id); tipsSet('seen', o.seen);
      show({id:t.id, kind:'tip', form:t.form, tip:t, text:typeof t.text === 'function' ? t.text() : t.text, anchor: typeof r === 'object' ? anchor : null});
      return;
    }
  } catch(e){ console.error('tips', e); }
}

/* ---------- Optionen: Zeile "Tips" + "Reset tips" ---------- */
function saveOpt(){ try { localStorage.setItem('dc-options', JSON.stringify(OPT)); } catch(e){} }
function optShow(){ const seg = document.getElementById('optTips'); if(seg) seg.querySelectorAll('button').forEach(b => b.classList.toggle('on', +b.dataset.v === (optOn() ? 1 : 0))); }
function confirmReset(){
  const st = document.getElementById('stage'); if(!st || document.getElementById('tipDlgBg')) return; ensureCss();
  const bg = document.createElement('div'); bg.id = 'tipDlgBg';
  bg.innerHTML = `<div id="tipDlg"><p>All tips and hero intros will show again.</p><div class="row"><button class="mbtn b-sec" id="tipNo">Cancel</button><button class="mbtn b-pri" id="tipYes">Reset</button></div></div>`;
  st.appendChild(bg);
  bg.addEventListener('click', ev => { ev.stopPropagation(); if(ev.target === bg) bg.remove(); });
  bg.querySelector('#tipNo').onclick = ev => { ev.stopPropagation(); bg.remove(); };
  bg.querySelector('#tipYes').onclick = ev => { ev.stopPropagation(); tipsSet('seen', []); tipsSet('intro', []); bg.remove(); try { toast('Tips reset'); } catch(e){} };
}
function ensureOpts(){
  if(!avail()) return;
  const op = document.getElementById('mOpts'), anchor = document.getElementById('optEndAsk');
  if(!op || !anchor || document.getElementById('optTips')) return;
  const rowEnd = anchor.closest('.orow'); if(!rowEnd) return;
  const oi = rowEnd.querySelector('.tpl-oi');
  const r1 = document.createElement('div'); r1.className = 'orow';
  r1.innerHTML = `<span>${oi ? oi.outerHTML : ''}Tips</span><div class="seg" id="optTips"><button data-v="1">On</button><button data-v="0">Off</button></div>`;
  const r2 = document.createElement('div'); r2.className = 'orow';
  r2.innerHTML = `<span>${oi ? oi.outerHTML : ''}Reset tips</span><button class="mbtn tipReset" id="optTipsReset">Reset</button>`;
  rowEnd.after(r1); r1.after(r2);
  r1.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { OPT.tips = +b.dataset.v; saveOpt(); optShow(); if(!optOn() && cur) close(false); }));
  r2.querySelector('button').addEventListener('click', ev => { ev.stopPropagation(); confirmReset(); });
  optShow();
}
if(avail()){
  setInterval(pump, 450);
  const mo = document.getElementById('mOptions'); if(mo) mo.addEventListener('click', () => { ensureOpts(); optShow(); });
  setTimeout(ensureOpts, 800); setTimeout(ensureOpts, 3000);
  window.addEventListener('resize', () => { if(cur){ cur.last = null; } });
}
window.tipsDebug = {TIPS, INTRO, pump, get cur(){ return cur; }, state};
})();
