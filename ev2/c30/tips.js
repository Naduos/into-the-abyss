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
  {id:'coop_switch', form:'A', ok:() => { if(!inFight()) return null; const b = document.getElementById('heroSwitch'); return own().length >= 2 && vis(b) && !b._off && b.querySelectorAll('.hsw').length >= 2 ? b : null; },
    text:'Switch between your heroes with the buttons, Tab or Shift+1-4. The turn only ends when you press End Turn, so use every hero first.'},
  {id:'coop_join', form:'C', ok:() => S.runActive && S.mode === 'guest' && (S.phase === 'hero' || S.phase === 'enemy') ? true : null,
    text:'You control the heroes your host gave you. Everyone plays at the same time.'}
];

/* ---------- Subklassen-Intros (Ebene 3). Texte gegen die Passive im Build vom 19.12. geprueft ---------- */
/* Marker: [[Wert]] gold, {{gut}} gruen, ~~Nachteil~~ rot. Aufbau je Intro: lead (1 Satz), pts (2-4 Punkte), tip (optional) */
const SOLO_HINT = 'Works best with allies.';
const INTRO = {
  templar:    () => ({lead:'Every non-Attack card turns the Thornwarden into a wall of spikes.', pts:['Each non-Attack card played gives [[1 Block]] and [[2 Thorns]] until the next turn.', 'Every enemy that hits the Thornwarden pays for it.'], tip:'Play a few Skills before the enemies act.'}),
  barbarian:  () => ({lead:"The lower the Barbarian's HP, the harder his damage cards hit.", pts:['Below [[75% HP]]: {{+2 damage}}.', 'Below [[50% HP]]: {{+4 damage}} more. The bonuses stack.', 'Below [[25% HP]]: every damage card Crits.'], tip:'Cards like Reckless Swing cost HP on purpose, Blood Feast heals it back.'}),
  gladiator:  () => ({lead:'Block turns into bonus damage.', pts:['At the end of your turn, [[33%]] of your Block becomes bonus damage.', 'It boosts the first Attack of the next turn.'], tip:'End your turn with 12 Block and that first hit deals {{+3}}.'}),
  elemental:  () => ({lead:'Every card has an element: Fire, Ice or Lightning.', pts:['Play all [[3 elements]] in one turn.', 'The next elemental card this turn is {{played twice}}.', 'Once per turn.']}),
  druid:      () => ({lead:'Each fight starts with a random Spirit.', pts:['At the start of every round, and whenever you change Spirit, you get its free Spirit Card.', 'The Wolf, for example, adds {{+5 damage}} against Weak enemies.']}),
  celestial:  () => ({lead:'Healing builds up to Wrath.', pts:['Trigger [[3 healing effects]] in one turn to enter Wrath for the rest of the turn.', 'In Wrath your heals hurt enemies instead.', 'Your damage is {{+50%}} in Wrath.']}),
  thief:      () => ({lead:'Gold is the Thief\'s weapon.', pts:['{{+1 damage}} per hit for every [[50 Gold]] owned, up to {{+10}} at [[500 Gold]].', '~~Every coin you spend makes the Thief a little weaker.~~']}),
  assassin:   () => ({lead:'Every kill makes the Nightblade vanish.', pts:['When the Nightblade defeats an enemy, the Nightblade becomes Invisible until the next turn.', 'Single-target enemy attacks deal [[no damage]] while Invisible.', 'The next Attack hits {{50% harder}}.', 'Every fight starts with the Nightblade Invisible.'], tip:'Chain your kills.'}),
  deathbringer: () => ({lead:"A dying enemy's Poison jumps on.", pts:['When a poisoned enemy dies, its Poison spreads to the [[nearest enemy]].', 'Stack Poison high on one target and let it jump.', '~~Poison on the Plaguedoctor deals only 50% damage.~~']}),
  deadeye:    () => ({lead:'Marks make every hit count more.', pts:['Each Mark: the enemy takes {{+1% damage}} from every hit.', 'Against enemies with [[20 or more Marks]], the Deadeye\'s Crit cards Crit.', 'All Archers gain Momentum whenever they play a different card type than the previous card.']}),
  stormweaver: () => ({lead:'Every third card charges a Spark Arrow.', pts:['Every [[3rd card]] the Stormweaver plays in a turn adds a Spark Arrow to the hand.', "Spark Arrows don't count."], tip:'Mix card types for Momentum, then fire the arrows.'}),
  rift:       () => ({lead:'Runes change what a card does.', pts:['Every card has a Rune slot.', 'Rune Forge starts each fight in the hand: choose [[1 of 3]] Runes.'], tip:'Mix card types for Momentum.'}),
  knockout:   () => ({lead:'Every hit the Knockout Champion takes builds Fury.', pts:['Each hit gives [[1 Fury]], even a Poison, Burn or Bleed tick.', 'At [[10 Fury]] at the start or end of the turn, Counter Punch fires on its own: {{10 damage}} plus {{10% of max HP}} against the enemy with the most HP, and it heals.', 'At [[15 Fury]] it hits {{60% harder}}, at [[20 Fury]] {{120% harder}}.']}),
  drunkmaster: () => ({lead:'All attacks hit random enemies.', pts:['They shine when few foes are left.', 'Some cards let you choose [[Offensive or Defensive]] when you play them.']}),
  nightfighter: () => ({lead:'Every hit marks the target for a payout.', pts:['Every hit puts Deserves a Beating on the target.', 'When an ally attacks that target, the stack pays out: bonus damage, {{Block for all heroes}}, and Payback for the Street Fighter.', 'Payback adds damage to every hit next turn. His finishers spend [[all Payback]].'].concat((S.party || []).length < 2 ? [SOLO_HINT] : [])}),
  acolyte:    () => ({lead:'Corruption grows all run, and Sanity pays for it.', pts:['Corruption lasts the whole run: {{+1 damage}} per hit for every [[20]].', 'It also drains Sanity each turn.', 'At [[0 Sanity]] the Acolyte ~~loses the turn and all Energy~~.'], tip:'You can play high Corruption for big hits, or keep it low and stay safe.'}),
  dreamweaver: () => ({lead:'Attacks feed Dream on enemies.', pts:['Attacks that hit an enemy with Dream add [[+1 Dream]].', 'At [[4 Dream]] the enemy deals {{25% less}} damage.', 'At [[7 Dream]] it takes {{25% more}}.', 'At [[10 Dream]] a Nightmare deals damage equal to {{16% of its max HP}} ([[8%]] for bosses).']}),
  tidecaller: () => ({lead:'Depth buys Servants that fight on their own.', pts:['Starts every fight with [[3 Depth]], and gains [[1]] each turn and whenever an enemy dies.', 'A Spawn costs [[2]], The Sleeping One [[10]].']}),
  melody:     () => ({lead:'Her cards cost Cheer instead of Energy.', pts:['Cheer comes when allies play cards.', '~~Unused Cheer is lost each round.~~', 'Pick a Melody every round on the bar above her HP.'].concat((S.party || []).length < 4 ? ['With fewer than 3 allies she gets {{+3 Cheer}} per missing ally each round.'] : []).concat((S.party || []).length < 2 ? [SOLO_HINT] : [])}),
  chainweaver: () => ({lead:'Soulbound card pairs power the Chainweaver.', pts:["At the start of each round, [[2 pairs]] of cards in the team's hands are Soulbound.", 'Whenever a Soulbind completes, the Chainweaver gains [[1 Soul Essence]].', 'Soul Mend is a free action next to the hand that heals any hero for {{2 HP}}.']}),
  runebinder: () => ({lead:'Edge and Imprint upgrade cards on the fly.', pts:["At the start of each round, [[2 Attacks]] in the team's hands get Edge.", 'Imprint is a temporary enhancement on a card: it uses [[1 charge]] each time the card is played and ends with the fight.']}),
  soulforger: () => ({lead:'The most threatened hero gets Block automatically.', pts:['At the start of each round, the hero with the highest Incoming Damage compared to max HP gets {{5 Block}}.', '{{3 more}} if that hero is In Danger.'], tip:'Prepare: the effect happens at the start of the next round.'}),
  dissrapper: () => ({lead:'Buffs earn Cheer, debuffs earn Boo.', pts:['Buffing a hero gives [[+1 Cheer]], debuffing an enemy [[+1 Boo]].', '[[10 Cheer]] starts an Ovation, [[10 Boo]] a Shutdown.', '[[5 of each]] start a Tumult.']}),
  popidol:    () => ({lead:'Every card she plays builds Cheer.', pts:['Each card gives [[+1 Cheer]], up to [[3 per turn]].', 'Every [[4 Cheer]], her attacks deal {{+1 damage}} per hit, and so do the attacks of every hero in the Spotlight.', '~~Unblocked hits cost her 4 Cheer.~~'], tip:'Protect her.'})
};
window.TIPS_INTRO_IDS = Object.keys(INTRO);
/* zentrale Darstellung: Kernzeile, Punkte mit Marker, Tipp */
function introHtml(o){
  const m = s => s.replace(/\[\[(.+?)\]\]/g, '<b class="tiv">$1</b>').replace(/\{\{(.+?)\}\}/g, '<b class="tig">$1</b>').replace(/~~(.+?)~~/g, '<b class="tib">$1</b>');
  return `<div class="tiLead">${m(o.lead)}</div><ul class="tiPts">${o.pts.map(p => `<li>${m(p)}</li>`).join('')}</ul>${o.tip ? `<div class="tiTip">Tip: ${m(o.tip)}</div>` : ''}`;
}

/* ---------- Darstellung ---------- */
const CSS = `
#stage.h-vw>#tipLayer{visibility:hidden}   /* Tipp-Blasen nicht ueber Stats/Inventar/Glossar */
#tipLayer{position:absolute;inset:0;z-index:70;pointer-events:none;font-family:Inter,system-ui,sans-serif}
#tipLayer .tipBub{position:absolute;box-sizing:border-box;background:#2a2350;color:#f4efff;border:3px solid #0d0a1c;border-radius:12px 5px 12px 5px;box-shadow:4px 4px 0 #0d0a1c;padding:24px 16px 14px;pointer-events:auto;font-size:15px;line-height:1.35;will-change:transform,opacity}
#tipLayer .tipBub.in{animation:tipPop .18s ease-out}
#tipLayer .tipBub.tcard.in{animation:tipSlide .22s ease-out}
@keyframes tipPop{from{opacity:0;transform:scale(.9)}to{opacity:1;transform:scale(1)}}
@keyframes tipSlide{from{opacity:0;transform:translateX(24px)}to{opacity:1;transform:translateX(0)}}
#tipLayer .tipBub .tipPlate{position:absolute;left:-8px;top:-15px;transform:rotate(-3deg);display:flex;align-items:center;gap:6px;font:400 14px 'KLilita','Lilita One','Arial Black',sans-serif;letter-spacing:.3px;color:#fff3d8;background:repeating-linear-gradient(178deg,rgba(0,0,0,0) 0 5px,rgba(60,30,10,.18) 5px 6px),linear-gradient(180deg,#b07a42 0%,#8a5628 100%);border:2.5px solid #1c1008;border-radius:5px;padding:0 9px 1px;box-shadow:0 3px 0 #1c1008;text-shadow:-1px -1px 0 #1c1008,1px -1px 0 #1c1008,-1px 1px 0 #1c1008,1px 1px 0 #1c1008;white-space:nowrap}
#tipLayer .tipBub .tipPlate svg{width:20px;height:20px;flex:none;margin:1px 0 0}
#tipLayer .tipBub .tipTxt .kwy{color:#ffd860}
#tipLayer .tipBub .tipTxt .tiLead{font-weight:700;font-size:15.5px;line-height:1.35;margin:0 0 7px;color:#fff}
#tipLayer .tipBub .tipTxt .tiPts{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:5px;font-size:14px;line-height:1.38}
#tipLayer .tipBub .tipTxt .tiPts li{position:relative;padding-left:16px;text-align:left}
#tipLayer .tipBub .tipTxt .tiPts li::before{content:'';position:absolute;left:3px;top:.5em;width:6px;height:6px;background:#ffd860;border:1.5px solid #0d0a1c;transform:rotate(45deg);box-sizing:content-box}
#tipLayer .tipBub .tipTxt .tiTip{margin-top:8px;padding-top:6px;border-top:1px solid rgba(255,255,255,.14);font-size:13px;font-style:italic;color:#b9b0d8}
#tipLayer .tipBub .tipTxt .tiv{color:#ffc94a;font-weight:800}
#tipLayer .tipBub .tipTxt .tig{color:#7fe08a;font-weight:800}
#tipLayer .tipBub .tipTxt .tib{color:#ff7a6a;font-weight:700}
#tipLayer .tipBub .tipBtns{display:flex;justify-content:flex-end;margin-top:10px}
#tipLayer .tipBub .tipBtns button{pointer-events:auto;width:auto!important;min-width:110px;flex:none}
#tipLayer .tipBub i.tipTail{position:absolute;width:14px;height:14px;background:#2a2350;border:3px solid #0d0a1c;transform:rotate(45deg)}
#tipDlgBg{position:absolute;inset:0;background:rgba(8,6,18,.7);display:grid;place-items:center;z-index:200}
#tipDlg{width:360px;max-width:92%;box-sizing:border-box;background:#2a2350;color:#f4efff;border:3px solid #0d0a1c;border-radius:12px 5px 12px 5px;box-shadow:4px 4px 0 #0d0a1c;padding:22px 20px 16px;text-align:center;animation:tipPop .18s ease-out}
#tipDlg p{margin:0 0 14px;font-size:15px;line-height:1.4}
#tipDlg .row{display:flex;gap:10px;justify-content:center}
html body #menu #mOpts .orow .mbtn.tipReset{width:auto;min-width:0;margin:0;padding:3px 14px;flex:none;font:700 12.5px Georgia,serif}
/* Optionen passten seit den Tipp-Zeilen nicht mehr in den Rahmen (Zurueck/Diagnose lagen ausserhalb): Zeilen kompakter */
html body #menu #mOpts .orow{padding:1.5px 4px}html body #menu #mOpts .tpl-sep{margin-top:4px;margin-bottom:4px}
`;
function ensureCss(){ if(document.getElementById('tipCss')) return; const s = document.createElement('style'); s.id = 'tipCss'; s.textContent = CSS; document.head.appendChild(s); }
let L = null, cur = null; /* cur = {id, kind, el, anchor(), ok(), t0, form, place()} */
function layer(){ ensureCss(); if(L && L.isConnected) return L; L = document.createElement('div'); L.id = 'tipLayer'; document.getElementById('stage').appendChild(L); return L; }
/* Position: Form 'C' oben rechts unter der HUD; sonst am Anker, nie ueber dem Anker. Gibt false zurueck, wenn nur ueber dem Anker Platz waere. */
function setTail(c, sp, anc){
  const el = c.el, bw = el.offsetWidth, bh = el.offsetHeight, tail = el.querySelector('.tipTail');
  if(!anc){ tail.style.display = 'none'; return; }
  const cx = sp.x + bw / 2, cy = sp.y + bh / 2, ax = anc.x + anc.w / 2, ay = anc.y + anc.h / 2, dx = ax - cx, dy = ay - cy;
  tail.style.display = '';
  if(Math.abs(dx) / bw > Math.abs(dy) / bh){ const right = dx > 0; tail.style.top = Math.max(14, Math.min(bh - 28, ay - sp.y - 7)) + 'px'; tail.style.left = right ? (bw - 9) + 'px' : '-9px'; tail.style.borderWidth = right ? '3px 3px 0 0' : '0 0 3px 3px'; }
  else { const down = dy > 0; tail.style.left = Math.max(14, Math.min(bw - 28, ax - sp.x - 7)) + 'px'; tail.style.top = down ? (bh - 9) + 'px' : '-9px'; tail.style.borderWidth = down ? '0 3px 3px 0' : '3px 0 0 3px'; }
}
/* fester Platz: die bisherige Stelle bleibt, solange sie frei ist (kein Hin- und Herspringen) */
const keep = c => c.frozen && c.pos && c.pos.w === c.el.offsetWidth && c.pos.h === c.el.offsetHeight ? [{x:c.pos.x, y:c.pos.y}] : [];
/* kurz belegte Stelle (Animationen): erst nach 900 ms dauerhafter Belegung umziehen */
const settle = (c, sp) => { const p = keep(c)[0];
  if(p && (sp.x !== p.x || sp.y !== p.y)){ if(!c.blk) c.blk = now(); if(now() - c.blk < 900){ c.last = null; return {x:p.x, y:p.y, hit:sp.hit}; } }
  c.blk = 0; return sp; };
/* Tippkarte: bevorzugt oben rechts unter der HUD, sonst naechste freie Stelle ohne harte Hindernisse (HP-Leisten, Absichten, Titel, Knoepfe) */
function placeCard(c){
  const el = c.el; el.classList.add('tcard'); el.style.width = '320px';   // 20.12.: nicht 'card' – sonst greifen die Spielkarten-Regeln (Hoehe) und das Fenster wird riesig
  const sp = settle(c, window.tutFindSpot(320, el.offsetHeight, {pref:{x:1280 - 320 - 10, y:76}, slots:keep(c)})); c.hit = sp.hit; c.pos = {x:sp.x, y:sp.y, w:320, h:el.offsetHeight};
  el.style.left = sp.x + 'px'; el.style.top = sp.y + 'px'; setTail(c, sp, null);
}
/* Blase am Anker: nie ueber dem Anker und nie ueber harten Hindernissen. strict: false zurueckgeben, wenn keine freie Stelle existiert */
function placeAt(c, anc, strict){
  const el = c.el, g = 6, extra = [{x:anc.x - g, y:anc.y - g, w:anc.w + 2 * g, h:anc.h + 2 * g}];
  const sp = settle(c, window.tutFindSpot(el.offsetWidth, el.offsetHeight, {anchor:anc, extra, slots:keep(c)}));
  if(strict && sp.hit > 0) return false; c.hit = sp.hit;
  c.pos = {x:sp.x, y:sp.y, w:el.offsetWidth, h:el.offsetHeight};
  el.style.left = sp.x + 'px'; el.style.top = sp.y + 'px'; setTail(c, sp, anc);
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
  /* 20.12.: Blase bleibt fest. Erst unsichtbar Platz suchen, bis er 300 ms feststeht (Karten/Einheiten fliegen evtl. noch ein),
     dann zeigen und nie mehr bewegen. */
  c.pos = null; let lastP = '', stableT = now();
  const settleLoop = () => { if(cur !== c || !el.isConnected) return;
    c.last = null; reposition(c);
    const p = el.style.left + '/' + el.style.top + '/' + el.style.width; if(p !== lastP){ lastP = p; stableT = now(); }
    if(now() - stableT >= 300 || now() - c.t0 > 1500){
      /* 26.12. (Nutzer: Tipps verdecken Dinge): im Event ohne freien Platz gar nicht zeigen, der Tipp kommt dann im naechsten Event */
      if(c.kind === 'tip' && S.phase === 'event' && c.hit > 0){ const o = tipsLoad(); if(o.seen.includes(c.id)){ o.seen = o.seen.filter(x => x !== c.id); tipsSet('seen', o.seen); } close(false); return; }
      c.evk = evKey(); c.frozen = true; el.style.visibility = ''; try { AUDIO.sfx('click'); } catch(e){} return; }
    requestAnimationFrame(settleLoop); };
  requestAnimationFrame(settleLoop);
}
function reposition(c){
  if(c.frozen) return;   /* sichtbare Blase bewegt sich nie mehr */
  const hk = window.tutHardRects().map(q => (q.x | 0) + ',' + (q.y | 0) + ',' + (q.w | 0)).join(';');
  if(c.form === 'C' && c.kind !== 'intro'){ if(hk !== c.last){ c.last = hk; placeCard(c); } return; }
  if(!c.anchor) return;
  const a = c.anchor(); if(!a || !vis(a)) return; const r = rectOf(a), k = r.x.toFixed(0) + ',' + r.y.toFixed(0) + '|' + hk;
  if(k !== c.last){ c.last = k; placeAt(c, r, false); }
}

/* ---------- Schleife ---------- */
const state = {turnKey:'', shownKeys:{}};
const turnKey = () => (S.phase === 'hero' || S.phase === 'enemy') ? ['t', S.room, S.fight || 0, S.round || 0].join(':') : ['s', S.phase, S.room, S.fight || 0].join(':');
/* wechselt das Event die Ansicht (Kartenauswahl, geschlossen), gehoert die Blase nicht mehr dorthin */
const evKey = () => S.phase === 'event' && S.event ? [S.event.type, S.event.stage, !!S.event.closed, !!document.querySelector('#roomScreen .ev2-cgrid')].join() : '';
function stillValid(c){
  if(c.kind === 'tip' && c.evk && c.evk !== evKey()) return false;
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
          show({id:h.spec, kind:'intro', form:'A', hero:h, plate:sp.passiveName, plateSvg:ico, text:introHtml(INTRO[h.spec]()), anchor:() => h.el});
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
  const op = document.getElementById('mOpts'), anchor = document.getElementById('optReopen') || document.getElementById('optEndAsk');
  if(!op || !anchor || document.getElementById('optTips')) return;
  ensureCss();                                                  /* Reset-Knopf/Zeilenabstand brauchen das Tipp-CSS auch ohne sichtbaren Tipp */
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
