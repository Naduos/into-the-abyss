const EV3_ACT = {}, EV3_RESOLVE = {}, EV3_DONE = {}, EV3_VMOD = {}, EV3_AFTER = {}, EV3_PANEL = {}, EV3_INIT = {}, EV3_PICK = {};
/* =====================================================================
   NEUE EVENTS (28.11.): allgemeine Events + Biom-Events (je Biom eigener Pool)
   Allgemein: EVENT_TYPES (forge, arena, anomaly, buddy, campfire). Biom: BIOME_EVENTS[biom].
   Ein Event-Raum würfelt gleichverteilt aus (allgemein + Biom), jedes Event nur 1× pro Run (S.eventsSeen).
   Entscheidungen: 'vote' (jeder Spieler eine Stimme, Gleichstand = vorsichtigere Option),
   'hero' (jeder Held für sich), Spezial-UIs (Mine, Gildenhaus, Waffenkammer).
   Alle Zufälle im Spielzustand über rng(); Anzeige-Zufall über evRand.
   ===================================================================== */
const BIOME_EVENTS = {forest:['spring', 'altar', 'hunt', 'stag'], night:['bargain'], mountain:['mine', 'guild', 'golem', 'avalanche', 'armory'], desert:[]};
const evLevel = () => (S.biomeIdx || 0) + 1;                                 // Biom-Level 1–4
const evL = arr => arr[Math.min(arr.length, evLevel()) - 1];                 // Staffel-Wert nach Biom-Level
const evPool = () => [...EVENT_TYPES, ...(BIOME_EVENTS[S.biome] || [])].filter(t => !(S.eventsSeen || []).includes(t));
const evGem = tier => ({id:uid++, type:pick(GEM_ORDER.filter(t => gemFits(t, tier) && t !== 'foilgem')), tier, fleeting:false});
const evHurt = (h, n) => { if(h.dead || n <= 0) return; const v = Math.min(n, h.hp - 1); if(v > 0){ h.hp -= v; floatText(h, '-' + v, 'dmg'); histAdd && histAdd(h, 'hp', v); } updateUnit(h); };   // nie tödlich
const evGemsBack = (h, c) => { for(const g of c.gems || []) h.gems.push(g); if(c.rune) h.gems.push(c.rune); };   // Event-Bonus: Gems gehen zurück in den Beutel
const evRemoveCard = (h, cid) => { const c = h.deck.find(x => x.id === cid); if(!c || h.deck.length <= MIN_DECK) return null; h.deck = h.deck.filter(x => x !== c); evGemsBack(h, c); return c; };
const evSpecCards = (h, rarity, n = 3) => shuffle(cardPool(h.id, h.spec).filter(k => CARDS[k].rarity === rarity && !CARDS[k].token)).slice(0, n);
const evMyHeroes = () => heroList().filter(h => mine(h.id));

/* ---------- Event-Beschreibungen (Texte Englisch) ---------- */
const EV2 = {
  spring:{name:'The Heartwood Spring', biome:'forest', ac:'#7dff8a', mode:'hero', verb:'takes a blessing',
    story:['Beneath the oldest tree in the woods, a spring glows a soft, living green. The water hums, and the roots around it twitch like sleeping fingers.', 'The roots whisper to each of you in turn. One gift each – no more.'],
    rules:'Every hero takes one blessing. The spring falls silent once everyone has chosen.',
    opts:() => [
      {id:'well', icon:'well', name:'Wellspring', fx:'Heal to full HP. The roots strengthen one random card in your deck: it is upgraded.', extra:h => h.spec === 'acolyte' ? 'Acolyte: also −15 Corruption.' : ''},
      {id:'heart', icon:'heartwood', name:'Heartwood', fx:`+${evL([6, 8, 10, 12])} max HP (and heal the same amount).`},
      {id:'prune', icon:'prune', name:'Pruning', fx:'Remove one card from your deck for free. Its gems return to your bag.', off:h => h.deck.length <= MIN_DECK ? `Deck needs more than ${MIN_DECK} cards` : ''}]},
  altar:{name:'The Bloodroot Altar', biome:'forest', ac:'#ff5a5a', mode:'hero', verb:'may offer blood',
    story:['Black roots coil around a stone altar, clutching gems the way a miser clutches coins. The air smells of iron and wet earth.', 'The altar does not want gold. It wants blood – and the more you give, the brighter the stone it lets go.'],
    rules:'Every hero may offer blood once – a share of their max HP. Current HP must be higher than the offer.',
    opts:() => [
      {id:'thin', icon:'cut1', name:'Thin Cut', pct:15, tier:2, fx:'Take damage equal to 15% of your max HP: an Uncommon gem.'},
      {id:'deep', icon:'cut2', name:'Deep Cut', pct:30, tier:3, fx:'Take damage equal to 30% of your max HP: a Rare gem.'},
      {id:'vein', icon:'cut3', name:'Open Vein', pct:50, tier:4, fx:'Take damage equal to 50% of your max HP: an Epic gem.'},
      ...(evLevel() >= 3 ? [{id:'heart', icon:'cut4', name:"Heart's Blood", pct:75, tier:5, fx:'Take damage equal to 75% of your max HP: a Legendary gem.'}] : []),
      {id:'none', name:'Walk away', fx:'Offer nothing.', btn:true}].map(o => o.pct ? {...o, off:h => h.hp <= Math.round(h.maxHp * o.pct / 100) ? 'Not enough HP' : ''} : o)},
  hunt:{name:'The Spirit Hunt', biome:'forest', ac:'#5adcc8', mode:'vote', caution:['leave', 'bear', 'serpent', 'falcon', 'wolf'],
    story:['Four trails cross the clearing: wolf, bear, serpent and falcon, each glowing faintly in the moss. Morrgan\'s forms walk these woods without him.', 'Hunt one down, and its spirit leaves a totem behind – a piece of power Morrgan will miss.'],
    rules:'Hunt one spirit together. Victory grants a totem that weakens that form of Morrgan in the boss fight. After a hunt you may chase a second, different spirit – there is no healing in between. Never more than two hunts.'},
  stag:{name:'The Snared Stag', biome:'forest', ac:'#e8f0ff', mode:'vote', caution:['leave', 'free', 'trophy', 'rob'],
    story:['A white stag stands in the clearing, one leg caught in a poacher\'s snare. It does not struggle; it just watches you.', 'At the edge of the trees a campfire crackles. Voices drift over – poachers, arguing over what a white hide is worth.'],
    rules:'The group votes. Every option affects the whole team.'},
  bargain:{name:'The Dark Bargain', biome:'night', ac:'#c86aff', mode:'hero', verb:'considers the pact',
    story:['Under a starless sky, a tall figure waits beside a throne of black stone. Its smile is too wide, and its crown floats a hand\'s width above its head.', '"Every crown has a price," it purrs. "Take a little curse – and wear a little crown."'],
    rules:'Every hero chooses a pact or declines. If anyone declines, the demon attacks.',
    opts:() => [
      {id:'t1', icon:'pact1', name:'Lesser Pact', hex:1, fx:'1 Hex into your deck: choose 1 of 3 Epic cards.'},
      {id:'t2', icon:'pact2', name:'Greater Pact', hex:3, fx:'3 Hex into your deck: choose 1 of 3 Legendary cards.'},
      {id:'t3', icon:'pact3', name:'Crowned Pact', hex:5, fx:'5 Hex into your deck: choose 1 of 3 Legendary Foil cards.'},
      {id:'no', name:'Decline (anger the demon)', fx:'Anger the demon – an elite fight.', btn:true}]},
  mine:{name:'The Collapsing Mine', biome:'mountain', ac:'#ffb347', mode:'mine', caution:['take', 'dig'], overlay:ev => mineOverlay(ev),
    story:['An abandoned mine shaft, older than the dwarves who last worked it. A cart still stands on the rails, waiting for someone to push.', 'The timbers groan as you step inside. Deeper down the walls glitter – and deeper down, the dust keeps falling.'],
    rules:'Dig level by level, the cart collects everything you find. After every level the group votes: dig on or take the cart. A collapse loses the cart and hurts everyone (never deadly).'},
  guild:{name:'The Guildhall Donation Drive', biome:'mountain', ac:'#ffd770', mode:'guild',
    story:['A great hall of the mountain folk, half rebuilt. A dwarf sits behind a ledger the size of a door, quill already wet.', '"The Hall rebuilds," he says without looking up. "Every coin is written down – and the Hall remembers its friends."'],
    rules:'Pay gold into the shared pot as often as you like. Every tier you reach helps ALL heroes when you leave.'},
  golem:{name:'The Crystal Golem', biome:'mountain', ac:'#8fe8ff', mode:'vote', caution:['leave', 'feed', 'smash'],
    story:['A crystal giant sits half-buried in the snow, its eyes dim. It hums a single low note that makes your teeth ache.', 'Its chest is hollow, and something inside it is very, very hungry for gems.'],
    rules:'Feed it a gem and it fights at your side for 3 fights – or smash it for its crystals.'},
  avalanche:{name:'The Avalanche', biome:'mountain', ac:'#d8e8ff', mode:'vote', caution:['wait', 'dig', 'long'],
    story:['Where the pass used to be, there is now a wall of snow and broken stone. Somewhere above you, something is still sliding.', 'You can dig, you can wait, or you can turn around and take the long road down the mountain.'],
    rules:'Every option costs something. On a tie, you wait it out.'},
  armory:{name:'The Abandoned Armory', biome:'mountain', ac:'#ffcf6a', mode:'armory', overlayTop:ev => armoryOverlay(ev),
    story:['A dwarven armory, its great door hanging open. Whoever could have locked it is long gone.', 'Treasures lie scattered across the floor, gleaming in the torchlight – but not enough for everyone to take what they want.'],
    rules:'Every hero takes exactly one treasure – first come, first served. Team treasures help everyone. Whatever is left behind is lost.'},
};
const EV2_VOTES = {
  hunt:ev => [
    ...[['wolf', 'The Wolf', '3 Thorn Stalkers (weakened).', 'Reward: double gold instead of a card.', 'Totem: weakens the Wolf form of Morrgan.'],
        ['bear', 'The Bear', 'One huge tank with Taunt.', 'Reward: a Rare card choice.', 'Totem: weakens the Bear form of Morrgan.'],
        ['serpent', 'The Serpent', '2 Nightshades and a Spore Shaman.', 'Reward: a Rare gem instead of a card.', 'Totem: weakens the Serpent form of Morrgan.'],
        ['falcon', 'The Falcon', '2 Reed Archers and a Pinecone Sniper.', 'Reward: an Epic card choice.', 'Totem: weakens the Hawk form of Morrgan.']]
      .map(([id, name, foe, rew, tot]) => ({id, name, lines:[foe, rew, tot], off:(ev.hunted || []).includes(id) ? 'Already hunted' : '', icon:id})),
    {id:'leave', name:(ev.hunted || []).length ? 'Move on' : 'Leave', lines:[], btn:true}],
  stag:() => [
    {id:'free', icon:'free', name:'Free the stag', lines:['Every hero takes damage equal to 10% of their max HP. 40%: the poachers return – a fight with three of them.', "Stag's Blessing: after every fight in this biome, all heroes heal 10% max HP."]},
    {id:'trophy', icon:'trophy', name:'Take the trophy', lines:[`${evL([80, 100, 120, 140])} gold and an Uncommon gem for every hero.`, `Marked by the Forest: enemies of the next 3 fights start with +${2 * evLevel()} Strength.`]},
    {id:'rob', icon:'rob', name:'Rob the poachers', lines:['Fight all four poachers.', 'Victory: 100 gold for every hero plus the normal reward.']},
    {id:'leave', name:'Leave', lines:[], btn:true}],
  golem:() => { const any = heroList().some(h => h.gems.some(g => !g.rune));
    return [
    {id:'feed', icon:'feed', name:'Feed it', lines:['Give it one unsocketed gem from a bag.', 'It fights in front of you for 3 fights (Taunt, Armor 3) – the rarer the gem, the stronger. If it survives all 3, it leaves a gem one rarity higher.'], off:any ? '' : 'No unsocketed gems'},
    {id:'smash', icon:'smash', name:'Smash it', lines:['Fight the Crystal Giant (Armor 3).', 'Victory: 2 Rare gems, the heroes with the fewest gems first.']},
    {id:'leave', name:'Leave', lines:[], btn:true}]; },
  avalanche:() => [
    {id:'dig', icon:'shovel', name:'Dig through', lines:[`All heroes take damage equal to ${evL([20, 25, 30, 35])}% of their max HP (never deadly).`, 'Nothing else happens.']},
    {id:'wait', icon:'wait', name:'Wait it out', lines:[`Every hero loses ${evL([30, 40, 50, 60])} gold (or all they have).`, 'You are ambushed while waiting: a fight with one extra enemy.']},
    {id:'long', icon:'road', name:'Take the long road', lines:['No path choice for the next 2 rooms: both are forced regular fights.', 'They still count as progress towards the boss.']}],
  mine:ev => [{id:'dig', off:ev.depth >= 5 ? 'Bottom reached' : ''}, {id:'take'}],
};
const MINE_RISK = [20, 30, 40, 50, 60];
const evMineLoot = n => n === 1 ? `${evL([20, 30, 40, 50])} gold per hero` : `+1 ${RARITY[RARITY_ORDER[n - 1]].name} gem for every hero`;

/* ---------- Schätze der Waffenkammer ---------- */
const ARMORY = {
  plate:{name:'Dwarven Plate', team:false, fx:() => `+${evL([10, 12, 14, 16])} max HP and heal to full.`},
  rune:{name:'Thunder Rune', team:false, fx:() => 'An Epic gem.'},
  blueprint:{name:"Master's Blueprint", team:false, fx:() => 'Choose 1 of 3 Rare cards of your specialization – as Foil.'},
  hoard:{name:'Gold Hoard', team:false, fx:() => `${evL([150, 175, 200, 225])} gold.`},
  anvil:{name:'Rune Anvil', team:false, fx:() => 'Upgrade 2 cards of your choice.'},
  lantern:{name:"Miner's Lantern", team:false, fx:() => 'A Rare specialization gem for this hero.'},
  ale:{name:'Barrel of Dwarven Ale', team:true, fx:() => 'Team: all heroes heal 40%.'},
  map:{name:"Cartographer's Map", team:true, fx:() => 'Team: the next 3 path choices show 3 doors.'},
};

/* ---------- Start eines Events (im execute-Ablauf) ---------- */
function ev2Init(ev){
  const t = ev.type;
  ev.votes = {}; ev.picks = {}; ev.pend = {}; ev.leaveOk = {};
  if(EV3_INIT[t]) EV3_INIT[t](ev);
  if(t === 'hunt') ev.hunted = [];
  if(t === 'mine'){ ev.depth = 0; ev.cart = {gold:0, gems:[]}; }
  if(t === 'guild'){ ev.pot = 0; ev.ledger = {}; }
  if(t === 'armory'){ ev.items = shuffle(Object.keys(ARMORY)).slice(0, heroList().length + 1); ev.taken = {}; ev.layout = Math.floor(rng() * 1e6); }
}
/* Gruppen-Abstimmung: wenn alle Spieler gestimmt haben, gewinnt die Mehrheit, bei Gleichstand die vorsichtigere Option */
function ev2VoteDone(ev){
  const slots = playerSlots(); if(!slots.every(sl => ev.votes[sl])) return null;
  const cnt = {}; slots.forEach(sl => cnt[ev.votes[sl]] = (cnt[ev.votes[sl]] || 0) + 1);
  const top = Math.max(...Object.values(cnt)), best = Object.keys(cnt).filter(k => cnt[k] === top);
  if(best.length > 1 && EV2[ev.type].hostTie && best.includes(ev.votes.host)) return ev.votes.host;   // Gleichstand: der Host entscheidet
  const order = EV2[ev.type].caution || [];
  best.sort((a, b) => (order.indexOf(a) + 99) % 99 - (order.indexOf(b) + 99) % 99);
  return best[0];
}
const ev2Finish = () => { S.event.done = true; return enterMap(); };
/* Kampf aus einem Event (Gegnerliste wird in spawnEnemies über S.evFight gebaut) */
function ev2Fight(fight){ S.evFight = fight; S.arena = null; return startFight('event'); }
function evSpawnList(f){
  const r = S.room, list = [];
  const n = f.list.length, mult = f.elite ? roomMult(r, 'elite') : roomMult(r, 'normal') * (COUNT_MULT[Math.min(5, n)] || 1);
  for(const x of f.list){
    const T = x.t ? EV_TPL[x.t] : x.be ? BE[x.be] : x.mn ? MINIONS[x.mn] : BT[x.bt]; if(!T) continue;
    const e = makeEnemy(T, x.be ? roomMult(r, 'elite') : mult, (f.elite && x.t) || x.be ? {elite:true} : {});
    if(x.hpMul){ e.hp = e.maxHp = Math.max(1, Math.round(e.hp * x.hpMul)); }
    list.push(e);
  }
  return {list:list.slice(0, MAX_ENEMIES), special:f.special || null};
}
const EV_TPL = {bear:EV_SPIRIT_BEAR, demon:EV_DEMON, giant:EV_CRYSTAL_GIANT};
const HUNT_FIGHTS = {
  wolf:{list:[{bt:'thornstalker', hpMul:.7}, {bt:'thornstalker', hpMul:.7}, {bt:'thornstalker', hpMul:.7}], banner:'The Wolf Spirit', sub:'Three hunters in the shape of the wolf.'},
  bear:{list:[{t:'bear'}], banner:'The Bear Spirit', sub:'It stands its ground.'},
  serpent:{list:[{bt:'nightshade'}, {bt:'nightshade'}, {bt:'sporeshaman'}], banner:'The Serpent Spirit', sub:'Venom in every root.'},
  falcon:{list:[{bt:'reedarcher'}, {bt:'reedarcher'}, {bt:'pinesniper'}], banner:'The Falcon Spirit', sub:'Eyes in the treetops.'},
};
const POACHERS = ['poachbrute', 'poacharcher', 'poachknife', 'poachhex'];

/* ---------- Aktionen (laufen in execute → eventAction) ---------- */
async function ev2Action(a){
  const ev = S.event, D = EV2[ev.type], t = ev.type;
  const h = a.h ? S.heroes[a.h] : null;
  if(EV3_ACT[t]){ const r = await EV3_ACT[t](ev, a, h); if(r !== 'next') return r; }
  if(a.op === 'leave'){                                                  // jeder Spieler muss „Leave“ drücken
    if(a.h && S.roles[a.h]) ev.leaveOk[S.roles[a.h]] = true;
    if(!playerSlots().every(sl => ev.leaveOk[sl])) return;
    if(t === 'guild') return guildPayout(ev);
    if(t === 'armory'){ ev.done = true; return enterMap(); }
    return ev2Finish();
  }
  if(a.op === 'vote'){
    if(!h || !S.roles[a.h] || ev.resolved) return;
    const opts = (EV2_VOTES[t] || (() => []))(ev), o = opts.find(x => x.id === a.v); if(!o || o.off) return;
    if(t === 'mine' && ev.collapsed) return;
    ev.votes[S.roles[a.h]] = a.v;
    const win = ev2VoteDone(ev); if(!win) return;
    await ev2TieShow(ev, win);                                          // Gleichstand: Gewinner kurz hervorheben
    ev.votes = {};
    return ev2Resolve(ev, win);
  }
  if(a.op === 'pick' && D.mode === 'hero'){                              // Wahl pro Held
    if(!h || h.dead || ev.picks[h.id]) return;
    if(D.who && !D.who(ev).includes(h)) return;
    const o = D.opts(ev).find(x => x.id === a.v); if(!o || (o.off && o.off(h))) return;
    ev.picks[h.id] = a.v;
    await ev2HeroPick(ev, h, o);
    return ev2HeroCheck(ev);
  }
  if(a.op === 'claim'){                                                  // ausstehende Auswahl eines Helden (Karte, Upgrade, Entfernen)
    const q = h && ev.pend[h.id]; if(!q || !q.length) return;
    const c = q[0];
    if(c.kind === 'cards'){ const key = c.keys[a.i]; if(a.i !== -1 && !key) return;
      if(key){ const sn = GXS(); const nc = newCard(key); if(c.foil) nc.foil = true; h.deck.push(nc); if(c.rec) c.rec.push(nc.id); GXE(sn, {title:'Added to the deck', theme:'gold', col:'#ffd35a'}); } }
    else if(c.kind === 'prune' || c.kind === 'remove'){ if(a.card !== -1){ const rc = evRemoveCard(h, a.card); if(!rc) return; } }
    else if(c.kind === 'forage'){ if(a.i === -2){ h.gold += c.gold; floatText(h, `+${c.gold} Gold`, 'gold-f'); updateCounters(); } else { const key = c.keys[a.i]; if(!key) return; const sn = GXS(); h.deck.push(newCard(key)); GXE(sn, {title:'Added to the deck', theme:'heal', col:'#ffd35a'}); void(`${CARDS[key].name}`); } }
    else if(c.kind === 'foil'){ if(a.card !== -1){ const fc = h.deck.find(x => x.id === a.card); if(!fc || fc.foil) return; fc.foil = true; fc.djVanish = true; (c.rec || []).push(fc.id); GXE(GXS(), {title:'Foil!', theme:'crystal', col:'#ff9ad8', notes:[`${h.name}'s ${cardName(fc)} is now Foil – all values +50%`]}); } }
    else if(c.kind === 'upgrade'){ if(a.card !== -1){ const uc = h.deck.find(x => x.id === a.card); if(!uc || !canUpgrade(uc)) return; uc.upgraded = true; if(c.rec) c.rec.push(uc.id); } }
    q.shift(); updateUnit(h);
    return ev2HeroCheck(ev);
  }
  if(a.op === 'donate' && t === 'guild'){
    if(!h || ev.closed) return;
    const amt = Math.min(h.gold || 0, Math.max(0, Math.floor(a.amt || 0))); if(!amt) return;
    h.gold -= amt; ev.pot += amt; ev.ledger[h.id] = (ev.ledger[h.id] || 0) + amt; histGold && histGold(h, -amt);
    updateUnit(h); updateCounters(); return;
  }
  if(a.op === 'feedgem' && t === 'golem' && ev.stage === 'feed'){
    const g = h && h.gems.find(x => x.id === a.gem && !x.rune && x.tier < 6); if(!g || ev.fed) return;
    h.gems = h.gems.filter(x => x !== g); ev.fed = true;
    S.allyGolem = {tier:g.tier, owner:h.id, fights:3, hp:GOLEM_STATS[g.tier - 1].hp, maxHp:GOLEM_STATS[g.tier - 1].hp};
    return ev2Finish();
  }
  if(a.op === 'take' && t === 'armory'){
    const it = ev.items[a.i]; if(!h || h.dead || it === undefined || ev.taken[a.i] !== undefined || Object.values(ev.taken).includes(h.id)) return;
    ev.taken[a.i] = h.id;
    const arEl = typeof roomScreen !== 'undefined' && roomScreen.querySelector(`.ar-item[data-i="${a.i}"]`), arR = arEl && arEl.getBoundingClientRect(), g0 = h.gems.length, hp0 = h.maxHp, gd0 = h.gold;
    armoryGive(ev, h, it);
    try { gxArmoryFx(h, it, arEl, arR, h.gems.length > g0 ? h.gems[h.gems.length - 1] : null, {hp:h.maxHp - hp0, gold:h.gold - gd0}); } catch(e){}
    return ev2HeroCheck(ev);
  }
}
/* Ergebnis einer Abstimmung */
async function ev2Resolve(ev, v){
  const t = ev.type, L = evLevel();
  if(EV3_RESOLVE[t]) return EV3_RESOLVE[t](ev, v);
  if(t === 'hunt'){
    if(v === 'leave') return ev2Finish();
    const F = HUNT_FIGHTS[v]; ev.current = v;
    await banner(F.banner, F.sub, 1400);
    return ev2Fight({ev:'hunt', spirit:v, list:F.list, special:null});
  }
  if(t === 'stag'){
    if(v === 'leave') return ev2Finish();
    if(v === 'free'){
      const sn = GXS(); for(const h of heroList()) evHurt(h, Math.round(h.maxHp * 0.1));
      S.stagBlessing = S.biomeIdx; await gxWait(GXE(sn, {title:'The snare bites back', theme:'thorns', notes:["Stag's Blessing – heal 10% after every fight in this biome"]}));
      if(rng() < 0.4){ await banner('The poachers return!', 'They want their stag back.', 1500); return ev2Fight({ev:'stagfree', list:[{bt:'poachbrute'}, {bt:'poacharcher'}, {bt:'poachknife'}], special:null}); }
      return ev2Finish();
    }
    if(v === 'trophy'){
      const g = evL([80, 100, 120, 140]), sn = GXS();
      for(const h of heroList()){ h.gold += g; h.gems.push(evGem(2)); floatText(h, `+${g} Gold`, 'gold-f'); updateUnit(h); }
      S.markedForest = 3; updateCounters(); GXE(sn, {title:'Trophies taken', theme:'gold', notes:['Marked by the Forest – the next 3 fights are harder']});
      return ev2Finish();
    }
    if(v === 'rob'){ await banner('Rob the poachers', 'Four of them. One of you.', 1400); return ev2Fight({ev:'rob', list:POACHERS.map(bt => ({bt})), special:null}); }
  }
  if(t === 'golem'){
    if(v === 'leave') return ev2Finish();
    if(v === 'feed'){ ev.stage = 'feed'; ev.resolved = true; return; }
    if(v === 'smash'){ await banner('Smash it!', 'The giant wakes up.', 1300); return ev2Fight({ev:'smash', list:[{t:'giant'}], special:{name:'Crystal Giant', desc:EV_CRYSTAL_GIANT.desc}, elite:true}); }
  }
  if(t === 'avalanche'){
    if(v === 'dig'){ const p = evL([20, 25, 30, 35]), sn = GXS(); for(const h of heroList()) evHurt(h, Math.round(h.maxHp * p / 100)); GXE(sn, {title:'Dug through the snow', theme:'snow'}); return ev2Finish(); }
    if(v === 'wait'){
      const g = evL([30, 40, 50, 60]), sn = GXS(); for(const h of heroList()){ const x = Math.min(h.gold, g); h.gold -= x; if(x) floatText(h, `-${x} Gold`, 'dmg'); updateUnit(h); }
      updateCounters(); await gxWait(GXE(sn, {title:'Paid the mountain toll', theme:'snow'})); await banner('Ambush!', 'Something was waiting in the snow.', 1400);
      const base = biomeSpawnNormal(S.room).map(e => ({bt:e.key.slice(2)})).slice(0, 4);
      const pool = BIOMES[S.biome].normals.filter(x => !['healer', 'summoner'].includes(BIOME_ENEMIES[x].cls));
      base.push({bt:pick(pool)});
      return ev2Fight({ev:'wait', list:base, special:null});
    }
    if(v === 'long'){ S.forcedFights = 2; GXE(GXS(), {title:'The long road', theme:'snow', notes:['The next 2 rooms are fights']}); return ev2Finish(); }
  }
  if(t === 'mine'){
    if(v === 'take'){
      const c = ev.cart, sn = GXS();
      for(const h of heroList()){ if(c.gold){ h.gold += c.gold; floatText(h, `+${c.gold} Gold`, 'gold-f'); } for(const tier of c.gems) h.gems.push(evGem(tier)); updateUnit(h); }
      updateCounters(); if(ev.depth) GXE(sn, {title:'The cart is shared out', theme:'gold', col:'#ffd35a'});
      return ev2Finish();
    }
    if(v === 'dig'){
      const n = ev.depth + 1;
      if(rng() * 100 < MINE_RISK[ev.depth]){                              // Einsturz
        ev.collapsed = true; ev.cart = {gold:0, gems:[]};
        try { AUDIO.sfx('rumble'); } catch(e){}
        await banner('Collapse!', 'The shaft caves in. The cart is gone.', 1600);
        const hp0 = heroList().map(h => [h, h.hp]);
        for(const h of heroList()) evHurt(h, Math.round(h.maxHp * 0.2));
        try { gxRockFx(hp0.filter(([h]) => mine(h.id) && !h.dead).map(([h, v]) => ({h, from:v, to:h.hp}))); } catch(e){}
        ev.depth = n; return;
      }
      ev.depth = n;
      if(n === 1) ev.cart.gold += evL([20, 30, 40, 50]); else ev.cart.gems.push(n);
      if(!PREVIEW && !FASTFWD) try { mineFoundFx(ev, n); } catch(e){}
      if(n >= 5){ GXE(GXS(), {title:'The bottom of the mine!', theme:'crystal', notes:['No deeper level – take the cart']}); }
      return;
    }
  }
}
/* Wahl pro Held */
async function ev2HeroPick(ev, h, o){
  const t = ev.type;
  if(EV3_PICK[t]) EV3_PICK[t](ev, h, o);
  if(t === 'spring'){
    if(o.id === 'well'){ heal(h, h.maxHp); const up = h.deck.filter(x => !x.upgraded && canUpgrade(x)); if(up.length) pick(up).upgraded = true; if(h.spec === 'acolyte') addCorruption(h, -15); }   // 01.12.: statt „remove all debuffs“ (Debuffs halten nicht über Kämpfe)
    if(o.id === 'heart'){ const n = evL([6, 8, 10, 12]); h.maxHp += n; heal(h, n); floatText(h, `+${n} max HP`, 'heal-f'); }
    if(o.id === 'prune') ev.pend[h.id] = [{kind:'prune'}];
  }
  if(t === 'altar' && o.pct){
    const hp0 = h.hp; evHurt(h, Math.round(h.maxHp * o.pct / 100));
    const g = evGem(o.tier); h.gems.push(g);
    try { if(mine(h.id)) gxBloodFx(h, hp0, h.hp, g); } catch(e){}
  }
  if(t === 'bargain'){
    if(o.hex){
      const sn = GXS(); for(let k = 0; k < o.hex; k++) h.deck.push(newCard('hex')); GXE(sn, {title:'The bargain is sealed', theme:'curse'});
      floatText(h, `+${o.hex} Hex`, 'status-f');
      const rar = o.id === 't1' ? 'epic' : 'legendary';
      ev.pend[h.id] = [{kind:'cards', keys:evSpecCards(h, rar), foil:o.id === 't3'}];
    }
  }
  updateUnit(h);
}
/* Alle Helden fertig? → Event endet bzw. nächster Schritt */
async function ev2HeroCheck(ev){
  const t = ev.type, L = heroList().filter(h => !h.dead);
  const noPend = L.every(h => !(ev.pend[h.id] || []).length);
  if(t === 'guild'){ if(ev.closed && noPend) return ev2Finish(); return; }
  if(t === 'armory'){ if(noPend && L.every(h => Object.values(ev.taken).includes(h.id))){ ev.done = true; return enterMap(); } return; }
  if(EV2[t].mode !== 'hero'){ if(EV3_DONE[t] && noPend) return EV3_DONE[t](ev); return; }
  const W = EV2[t].who ? EV2[t].who(ev) : L;
  if(!W.every(h => ev.picks[h.id]) || L.some(h => (ev.pend[h.id] || []).length)) return;
  if(EV3_DONE[t]) return EV3_DONE[t](ev);
  if(t === 'bargain' && L.some(h => ev.picks[h.id] === 'no')){
    await banner('The demon is angered!', 'You refused the crown.', 1600);
    return ev2Fight({ev:'demon', list:[{t:'demon'}], special:{name:EV_DEMON.name, desc:EV_DEMON.desc}, elite:true});
  }
  return ev2Finish();
}
/* Waffenkammer: Schatz geben */
function armoryGive(ev, h, it){
  const L = evLevel();
  if(it === 'plate'){ const n = evL([10, 12, 14, 16]); h.maxHp += n; heal(h, h.maxHp); floatText(h, `+${n} max HP`, 'heal-f'); }
  if(it === 'rune'){ h.gems.push(evGem(4)); }
  if(it === 'blueprint'){ (ev.pend[h.id] = ev.pend[h.id] || []).push({kind:'cards', keys:evSpecCards(h, 'rare'), foil:true}); }
  if(it === 'hoard'){ const g = evL([150, 175, 200, 225]); h.gold += g; floatText(h, `+${g} Gold`, 'gold-f'); updateCounters(); }
  if(it === 'anvil'){ (ev.pend[h.id] = ev.pend[h.id] || []).push({kind:'upgrade'}, {kind:'upgrade'}); }
  if(it === 'lantern'){ const sk = (SPEC_GEMS[h.spec] || []).filter(k => gemFits(k, 3)); h.gems.push(sk.length ? {id:uid++, type:pick(sk), tier:3, fleeting:false} : evGem(3)); }
  if(it === 'ale'){ for(const x of heroList()) if(!x.dead) heal(x, Math.round(x.maxHp * 0.4)); }
  if(it === 'map'){ S.mapThree = 3; }
  updateUnit(h);
}
/* Gildenhaus: Stufen beim Verlassen */
const guildTiers = () => { const N = heroList().length; return [25 * N, 60 * N, 100 * N, 150 * N]; };
function guildPayout(ev){
  ev.closed = true; const sn = GXS();
  const tiers = guildTiers(), reached = tiers.filter(x => ev.pot >= x).length; ev.reached = reached;
  const L = heroList();
  if(reached >= 1) L.forEach(h => heal(h, Math.round(h.maxHp * 0.3)));
  if(reached >= 2) L.forEach(h => (ev.pend[h.id] = ev.pend[h.id] || []).push({kind:'cards', keys:evSpecCards(h, 'rare')}));
  if(reached >= 3) L.forEach(h => h.gems.push(evGem(4)));
  if(reached >= 4) L.forEach(h => { h.gems.push(evGem(5)); if(h.deck.length > MIN_DECK) (ev.pend[h.id] = ev.pend[h.id] || []).push({kind:'remove'}); });
  const top = Object.entries(ev.ledger).sort((a, b) => b[1] - a[1])[0];
  if(top && top[1] >= 50 && S.heroes[top[0]]){ ev.benefactor = top[0]; (ev.pend[top[0]] = ev.pend[top[0]] || []).push({kind:'cards', keys:evSpecCards(S.heroes[top[0]], 'rare'), bonus:true}); }
  L.forEach(updateUnit);
  if(!GXE(sn, {title:reached ? `The Hall reached tier ${reached}!` : 'The Hall reached no tier', theme:'gold', col:'#ffd35a'})) toast(reached ? `The Hall reached tier ${reached}!` : 'The Hall reached no tier.');
  return ev2HeroCheck(ev);
}

/* ---------- Hooks in den Kampfablauf ---------- */
function evVictoryMods(h, post){                                          // Belohnung nach Event-Kämpfen anpassen (in victory, pro Held)
  const f = S.evFight; if(!f || post.fell) return;
  if(f.ev === 'hunt'){
    if(f.spirit === 'wolf'){ h.gold += post.gold; post.gold *= 2; post.cards = []; post.foils = []; post.picked = true; post.bonus.push('Double gold'); }
    if(f.spirit === 'bear'){ post.cards = rewardChoices(h.id, 3, 'rare', 'card'); post.foils = post.cards.map(() => rollFoil()); }
    if(f.spirit === 'serpent'){ const g = evGem(3); h.gems.push(g); post.bonus.push(gemTitle(g)); post.cards = []; post.foils = []; post.picked = true; }
    if(f.spirit === 'falcon'){ post.cards = rewardChoices(h.id, 3, 'epic', 'card'); post.foils = post.cards.map(() => rollFoil()); }
  }
  if(f.ev === 'rob'){ h.gold += 100; post.gold += 100; }
  if(EV3_VMOD[f.ev]) EV3_VMOD[f.ev](h, post, f);
}
function evAfterVictory(){                                                // nach allen Belohnungen eines Event-Kampfes
  const f = S.evFight; S.evFight = null; if(!f) return;
  if(EV3_AFTER[f.ev]) EV3_AFTER[f.ev](f);
  if(f.ev === 'hunt'){
    S.totems = S.totems || []; if(!S.totems.includes(f.spirit)) S.totems.push(f.spirit);
    const ev = S.event; ev.hunted.push(f.spirit);
    GXE(GXS(), {title:`Totem of the ${f.spirit[0].toUpperCase() + f.spirit.slice(1)}`, theme:'thorns', notes:[`Morrgan's ${f.spirit} form is weakened`]});
    if(ev.hunted.length < 2) S.evReturn = true;
  }
  if(f.ev === 'smash'){                                                    // 2 Rare-Gems, wer am wenigsten hat zuerst
    for(let k = 0; k < 2; k++){ const L = heroList().filter(h => !S.post[h.id] || !S.post[h.id].fell); if(!L.length) break;
      const m = Math.min(...L.map(h => h.gems.length)), c = L.filter(h => h.gems.length === m), h = pick(c), g = evGem(3); h.gems.push(g); if(S.post[h.id]) S.post[h.id].bonus.push(gemTitle(g)); }
  }
}
/* Morrgan: Totems schwächen seine Formen */
const TOTEM_FORM = {wolf:'wolf', bear:'bear', serpent:'serpent', falcon:'hawk'};
const hasTotem = form => (S.totems || []).some(t => TOTEM_FORM[t] === form);
/* Kampfstart-Hooks: Marked by the Forest */
function evFightStart(list){
  if(S.markedForest > 0){ S.markedForest--; const n = 2 * evLevel(); list.forEach(e => { e.status.strength = (e.status.strength || 0) + n; }); if(!PREVIEW){ list.forEach(e => setTimeout(() => floatText(e, `Marked: +${n} Strength`, 'dmg'), 600)); try { gxAffixFlash('Marked by the Forest', '#7dd87a'); } catch(e){} } }
}
function evHealAfterFight(h){
  if(S.stagBlessing !== undefined && S.stagBlessing === S.biomeIdx){ heal(h, Math.round(h.maxHp * 0.1)); }
}
/* Totem-Anzeige über Morrgan (eigene Spalte, kein Überlappen mit Absicht/Status) */
const TOTEM_ICON = {wolf:'wolf', bear:'bear', serpent:'spider', falcon:'raven'};
function totemVis(u, el){
  let box = el.querySelector('.totems');
  const T = S.totems || [], key = T.join(',');
  if(!T.length){ if(box) box.remove(); return; }
  if(box && box.dataset.k === key) return;
  if(!box){ box = document.createElement('div'); box.className = 'totems'; el.querySelector('.sprite').appendChild(box); }
  box.dataset.k = key;
  const FN = {wolf:'Wolf', bear:'Bear', serpent:'Serpent', falcon:'Falcon'}, FX = {wolf:'Flanking Pounce hits 2× instead of 3×.', bear:'Maul gives 7 Block instead of 14.', serpent:'Venom Fang applies 1 Poison and no Weak.', falcon:'Diving Talons deal 5×2 and no Brittle.'};
  box.innerHTML = T.map(t => `<div class="totem" data-t="${t}"><svg viewBox="0 0 54 54">${(M2_ART.spirit[TOTEM_ICON[t]] || (() => ''))('#bff8f0')}</svg></div>`).join('');
  box.querySelectorAll('.totem').forEach(d => { const t = d.dataset.t; d.dataset.tip = `Totem of the ${FN[t]}`; d._tipHtml = `<b>Totem of the ${FN[t]}</b><div style="margin-top:3px">Morrgan's ${FN[t] === 'Falcon' ? 'Hawk' : FN[t]} form is weakened: ${FX[t]}</div>`; });
}
