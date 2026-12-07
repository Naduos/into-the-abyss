/* =====================================================================
   WEITERE BIOM-EVENTS (28.11.): Wüste (Oasis, Djinn, Caravan, Quicksand), Nacht (Manor, Ferryman, Crimson Embrace)
   ===================================================================== */
BIOME_EVENTS.night.push('manor', 'ferry', 'embrace');
BIOME_EVENTS.desert.push('oasis', 'djinn', 'caravan', 'quicksand');
Object.assign(EV3_INIT, {
  oasis:ev => { ev.hour = 1; ev.log = []; ev.prayed = false; },
  djinn:ev => { ev.count = 0; ev.max = 3; ev.made = []; ev.double = false; ev.stage = null;
    ev.offer = shuffle(['riches', 'power', 'brilliance', 'life', 'knowledge', 'fortune', 'swiftness', 'protection']).slice(0, 5);
    if(rng() < .25) ev.offer[4] = 'more'; },
  quicksand:ev => { const L = heroList().filter(h => !h.dead); ev.sinker = (L.length ? pick(L) : heroList()[0]).id; },
  manor:ev => { ev.floor = 1; ev.doors = shuffle(Object.keys(MANOR_HINTS)).slice(0, 2); ev.last = ''; },
  ferry:ev => { ev.coins = {}; },
  embrace:ev => { ev.volunteer = null; },
});
EV3_DONE.djinn = ev => djinnNext(ev);
const evHeal = (h, pct) => { if(!h.dead) heal(h, Math.round(h.maxHp * pct)); };
const evLoseMax = (h, n) => { h.maxHp = Math.max(1, h.maxHp - n); h.hp = Math.min(h.hp, h.maxHp); updateUnit(h); };

/* ---------------- WÜSTE ---------------- */
Object.assign(EV2, {
  oasis:{name:'The Oasis at Dusk', biome:'desert', ac:'#ffb86a', mode:'vote', hostTie:true, caution:['leave', 'rest', 'pray', 'water', 'scout', 'forage', 'linger'],
    story:['Palms, still water and a sinking sun. After days of sand, the oasis feels almost unreal.', 'For a few hours, nothing here wants to kill you. How you spend them is up to you.'],
    rules:'You have 3 hours. Every hour the group votes on one activity (repeats allowed).',
    storyNow:ev => `<p class="evx-rules">${ev.hour <= 3 ? `<b>Hour ${ev.hour} of 3.</b>` : '<b>The sun is gone.</b> Stay for one more hour – or move on.'}${ev.log.length ? ' So far: ' + ev.log.join(', ') + '.' : ''}</p>`},
  djinn:{name:"The Djinn's Three Wishes", biome:'desert', ac:'#c86aff', mode:'vote', hostTie:true, caution:['stop'],
    story:['An old brass lamp lies half-buried in the dunes. The moment you touch it, violet smoke pours out and takes the shape of a grinning djinn.', '"Three wishes," it booms. "No more, no less – and every wish has its price."'],
    rules:'Up to 3 wishes, one vote per wish. Every wish has a visible price.',
    storyNow:ev => `<p class="evx-rules"><b>${ev.stage === 'free' ? 'Freedom: which wish do you take back?' : `Wish ${ev.count + 1} of ${ev.max}.`}</b>${ev.made.length ? ' Granted: ' + ev.made.map(m => DJINN[m.w].name).join(', ') + '.' : ''}${ev.double ? ' <span style="color:#ff9a8a">All prices are doubled.</span>' : ''}</p>`},
  caravan:{name:'The Stranded Caravan', biome:'desert', ac:'#ffd25a', mode:'vote', caution:['pass', 'escort', 'rob'],
    story:['Overturned wagons, scattered crates and a screaming merchant. Scarabs the size of dogs circle the wreck.', '"Help us to the next well," the merchant begs, "and you\'ll have the best prices in the desert!"'],
    rules:'Help them, rob them – or walk past.'},
  quicksand:{name:'The Quicksand', biome:'desert', ac:'#e8c070', mode:'hero', verb:'can help',
    story:['The sand gives way without a sound. By the time anyone screams, one of you is already sinking to the waist.', 'Every struggle pulls them deeper. Only the others can get them out – but it will cost them.'],
    rules:'Without help the sinking hero takes damage equal to 40% of their current HP and a random card is buried. Every other hero can help once – if everyone helps, they are saved. Alone, a passing nomad pulls you out and takes all your gold, up to 50.',
    who:ev => { const o = heroList().filter(h => !h.dead && h.id !== ev.sinker); return o.length ? o : heroList().filter(h => h.id === ev.sinker); },
    rowNote:(ev, h) => h.id === ev.sinker ? 'sinking!' : '',
    opts:ev => heroList().filter(h => !h.dead && h.id !== ev.sinker).length ? [
      {id:'rope', icon:'rope', name:'Rope', fx:'Pay 30 gold.', off:h => h.gold < 30 ? 'Not enough gold' : ''},
      {id:'pull', icon:'pull', name:'Pull', fx:'Take damage equal to 15% of your max HP.', off:h => h.hp <= Math.round(h.maxHp * .15) ? 'Not enough HP' : ''},
      {id:'sacrifice', icon:'sacrifice', name:'Sacrifice', fx:'A random card from your deck is lost (its gems return to your bag).', off:h => h.deck.length <= MIN_DECK ? `Deck needs more than ${MIN_DECK} cards` : ''},
      {id:'none', name:"Don't help", fx:'', btn:true}]
      : [{id:'stranger', icon:'rope', name:'Call for help', fx:'A passing nomad pulls you out. Takes all your gold, up to 50.'},
         {id:'none', name:'Struggle alone', fx:'', btn:true}]},   // 01.12.: allein gab es keinen Ausweg
});
const DJINN = {
  riches:{name:'Riches', fx:() => `+${evL([100, 120, 140, 160])} gold for every hero.`, price:'Every hero loses 10% of their max HP permanently (at least 3).', price2:'Every hero loses 10% of their max HP permanently, twice (at least 3 each).'},
  power:{name:'Power', fx:() => 'Every hero upgrades 2 cards of their choice.', price:'Every hero gets 1 Hex in their deck.', price2:'Every hero gets 2 Hex in their deck.'},
  brilliance:{name:'Brilliance', fx:() => 'Every hero makes 1 card of their choice Foil.', price:'That card also gains Vanish.'},
  life:{name:'Life', fx:() => 'All heroes heal fully and gain +8 max HP.', price:'Every hero loses 60 gold (or all they have).', price2:'Every hero loses 120 gold (or all they have).'},
  knowledge:{name:'Knowledge', fx:() => 'Every hero chooses 1 of 3 Epic cards.', price:'The biome boss has +10% HP.', price2:'The biome boss has +20% HP.'},
  fortune:{name:'Fortune', fx:() => 'Every hero gets a Rare gem.', price:'Every hero starts the next 2 fights with Burn 5.', price2:'Every hero starts the next 2 fights with Burn 10.'},
  swiftness:{name:'Swiftness', fx:() => 'For the rest of the biome: +1 Energy in round 1.', price:'Every hero starts every fight with Vulnerable 2.', price2:'Every hero starts every fight with Vulnerable 4.'},
  protection:{name:'Protection', fx:() => 'The next 5 fights: start with 12 Block.', price:'Every hero takes damage equal to 25% of their current HP now.', price2:'Every hero takes damage equal to 25% of their current HP, twice, now.'},
  freedom:{name:'Freedom', fx:() => 'Undo an earlier wish – its price and its gift.', price:'Counts as a wish.'},
  more:{name:'Wish for More Wishes', fx:() => '+2 more wishes.', price:'All prices double – also for wishes already granted.'},
};
Object.assign(EV2_VOTES, {
  oasis:ev => ev.hour > 3 ? [
      {id:'linger', icon:'linger', name:'Linger', lines:['All heroes heal 15%.', 'Then scarabs attack: a fight with one extra enemy.']},
      {id:'leave', name:'Move on', btn:true}] : [
      {id:'rest', icon:'rest', name:'Rest', lines:['All heroes heal 30%.']},
      {id:'water', icon:'water', name:'Fill waterskins', lines:['Hydrated for 2 fights: the Scorching Sun does not burn your heroes.', 'Again: +2 fights.'], off:S.affix === 'scorchingSun' ? '' : 'Only under the Scorching Sun'},
      {id:'forage', icon:'forage', name:'Forage', lines:[`Every hero takes ${evL([20, 30, 40, 50])} gold or 1 of 3 Uncommon cards.`]},
      {id:'scout', icon:'scout', name:'Scout', lines:['The next 3 path choices show 3 doors, elite doors reveal their enemy.']},
      {id:'pray', icon:'pray', name:'Pray at the shrine', lines:['Every hero gains +4 max HP.', 'Only once.'], off:ev.prayed ? 'Already prayed' : ''},
      {id:'leave', name:'Move on', btn:true}],
  djinn:ev => {
    const k = ev.double ? 2 : 1;
    if(ev.stage === 'free') return [...ev.made.map((m, i) => m.w === 'freedom' ? null : {id:'undo' + i, icon:m.w, name:`Undo ${DJINN[m.w].name}`, lines:['Its gift and its price are gone.']}).filter(Boolean), {id:'keep', name:'Keep everything', btn:true}];
    const made = ev.made.map(m => m.w);
    const list = ev.offer.filter(w => !made.includes(w) && !(w === 'more' && ev.double)).map(w => ({id:w, icon:w === 'more' ? 'morewishes' : w, name:DJINN[w].name, lines:[DJINN[w].fx(), `Price: ${k === 2 && DJINN[w].price2 ? DJINN[w].price2 : DJINN[w].price}`]}));
    if(ev.made.some(m => m.w !== 'freedom')) list.push({id:'freedom', icon:'freedom', name:'Freedom', lines:[DJINN.freedom.fx(), 'Price: counts as a wish.']});
    list.push({id:'stop', name:ev.made.length ? 'No more wishes' : 'Wish for nothing', btn:true});
    return list; },
  caravan:() => [
    {id:'escort', icon:'escort', name:'Escort', lines:[`The next 2 rooms are forced fights against scarabs (the 2nd with one more). +${evL([30, 40, 50, 60])} gold per hero after each.`, 'Then the caravan shop: −40% on everything and a free Rare gem for every hero.']},
    {id:'rob', icon:'rob', name:'Rob them', lines:[`${evL([100, 125, 150, 175])} gold for every hero right now.`, 'The next room is an elite fight: Hired Blades.']},
    {id:'pass', name:'Pass by', btn:true}],
});
EV3_RESOLVE.oasis = async (ev, v) => {
  if(v === 'leave') return ev2Finish();
  const nm = {rest:'Rest', water:'Waterskins', forage:'Forage', scout:'Scout', pray:'Prayer', linger:'Linger'}[v];
  const sn = GXS();
  if(v === 'rest') heroList().forEach(h => evHeal(h, .3));
  if(v === 'water'){ S.hydrated = (S.hydrated || 0) + 2; }
  if(v === 'forage'){ const g = evL([20, 30, 40, 50]); heroList().filter(h => !h.dead).forEach(h => (ev.pend[h.id] = ev.pend[h.id] || []).push({kind:'forage', gold:g, keys:shuffle(cardPool(h.id, h.spec).filter(k => CARDS[k].rarity === 'uncommon')).slice(0, 3)})); }
  if(v === 'scout'){ S.mapThree = 3; S.scoutLeft = 3; }
  if(v === 'pray'){ ev.prayed = true; heroList().forEach(h => { h.maxHp += 4; heal(h, 4); floatText(h, '+4 max HP', 'heal-f'); }); }
  heroList().forEach(updateUnit);
  if(v !== 'forage' && v !== 'linger') GXE(sn, {title:nm, theme:'heal', col:'#ffb86a', notes:v === 'water' ? [`Hydrated – Scorching Sun is ignored for ${S.hydrated} fights`] : v === 'scout' ? ['Scouted – the next 3 path choices show 3 doors'] : []});
  if(v === 'linger'){
    heroList().forEach(h => evHeal(h, .15));
    await banner('Ambush!', 'Scarabs crawl out of the dark sand.', 1400);
    const base = biomeSpawnNormal(S.room).map(e => ({bt:e.key.slice(2)})).slice(0, 4); base.push({bt:'scarab'});
    return ev2Fight({ev:'linger', list:base, special:null});
  }
  ev.log.push(nm); ev.hour++;
};
EV3_RESOLVE.djinn = async (ev, v) => {
  if(v === 'stop' || v === 'keep'){ if(v === 'keep'){ ev.stage = null; return djinnNext(ev); } if(!ev.made.length) GXE(GXS(), {title:'The djinn vanishes, offended', theme:'smoke', notes:['No wishes were made']}); return ev2Finish(); }
  if(ev.stage === 'free'){ const i = +v.slice(4), m = ev.made[i]; if(m){ const sn = GXS(); djinnUndo(m); m.undone = true; ev.made.splice(i, 1); heroList().forEach(updateUnit); GXE(sn, {title:`${DJINN[m.w].name} is undone`, theme:'smoke'}) || toast(`${DJINN[m.w].name} is undone.`); } ev.stage = null; return djinnNext(ev); }
  if(v === 'more'){ ev.double = true; ev.max += 2; const sn = GXS(); for(const m of ev.made) djinnPrice(m, true); heroList().forEach(updateUnit); GXE(sn, {title:'All prices double!', theme:'smoke', notes:['+2 more wishes']}) || toast('All prices double!'); return; }
  if(v === 'freedom'){ ev.count++; ev.made.push({w:'freedom', rec:{}}); ev.stage = 'free'; return; }
  const m = {w:v, rec:{}}; ev.made.push(m); ev.count++;
  const sn = GXS(); rwSrc('djinn wish: ' + v); djinnGift(m); djinnPrice(m, false); if(ev.double) djinnPrice(m, true);   // 06.12.: nach Wish for More Wishes doppelter Preis wie angezeigt
  heroList().forEach(updateUnit); updateCounters();
  GXE(sn, {title:`Wish: ${DJINN[v].name}`, theme:'smoke', notes:[DJINN[v].fx(), 'Price: ' + (ev.double && DJINN[v].price2 ? DJINN[v].price2 : DJINN[v].price)]});
  return djinnNext(ev);
};
function djinnNext(ev){ if(ev.count >= ev.max && !heroList().some(h => (ev.pend[h.id] || []).length)) return ev2Finish(); }
function djinnGift(m){
  const R = m.rec, L = heroList().filter(h => !h.dead);
  if(m.w === 'riches'){ R.g = evL([100, 120, 140, 160]); L.forEach(h => { h.gold += R.g; floatText(h, `+${R.g} Gold`, 'gold-f'); }); }
  if(m.w === 'power'){ R.up = []; L.forEach(h => (S.event.pend[h.id] = S.event.pend[h.id] || []).push({kind:'upgrade', rec:R.up}, {kind:'upgrade', rec:R.up})); }
  if(m.w === 'brilliance'){ R.foil = []; L.forEach(h => (S.event.pend[h.id] = S.event.pend[h.id] || []).push({kind:'foil', rec:R.foil})); }
  if(m.w === 'life'){ L.forEach(h => { h.maxHp += 8; heal(h, h.maxHp); }); }
  if(m.w === 'knowledge'){ R.cards = []; L.forEach(h => (S.event.pend[h.id] = S.event.pend[h.id] || []).push({kind:'cards', keys:evSpecCards(h, 'epic'), rec:R.cards})); }
  if(m.w === 'fortune'){ R.gems = []; L.forEach(h => { const g = evGem(3); h.gems.push(g); R.gems.push(g.id); }); }
  if(m.w === 'swiftness'){ S.swift = S.biomeIdx; }
  if(m.w === 'protection'){ S.protect = 5; }
}
function djinnPrice(m, again){                                            // again: Preis ein zweites Mal (Wish for More Wishes)
  const R = m.rec, L = heroList().filter(h => !h.dead);
  if(m.w === 'riches'){ R.hp = R.hp || {}; L.forEach(h => { const d = Math.max(3, Math.round(h.maxHp * .1)); R.hp[h.id] = (R.hp[h.id] || 0) + d; evLoseMax(h, d); }); }
  if(m.w === 'power'){ R.hex = R.hex || []; L.forEach(h => { const c = newCard('hex'); h.deck.push(c); R.hex.push(c.id); floatText(h, '+1 Hex', 'status-f'); }); }
  if(m.w === 'life'){ R.gold = R.gold || {}; L.forEach(h => { const x = Math.min(h.gold, 60); h.gold -= x; R.gold[h.id] = (R.gold[h.id] || 0) + x; }); }
  if(m.w === 'knowledge'){ S.bossHp = again ? .2 : (S.bossHp || 0) >= .1 ? S.bossHp : .1; }
  if(m.w === 'fortune'){ S.djinnFire = {n:2, burn:again ? 10 : 5}; }
  if(m.w === 'swiftness'){ S.swiftVuln = again ? 4 : 2; }
  if(m.w === 'protection'){ R.lost = R.lost || {}; L.forEach(h => { const v = Math.round(h.hp * .25); R.lost[h.id] = (R.lost[h.id] || 0) + v; evHurt(h, v); }); }
}
function djinnUndo(m){
  const R = m.rec, H = id => S.heroes[id];
  if(m.w === 'riches'){ heroList().forEach(h => { h.gold = Math.max(0, h.gold - R.g); h.maxHp += (R.hp || {})[h.id] || 0; }); }
  if(m.w === 'power'){ heroList().forEach(h => { h.deck = h.deck.filter(c => !(R.hex || []).includes(c.id)); h.deck.forEach(c => { if((R.up || []).includes(c.id)) c.upgraded = false; }); }); }
  if(m.w === 'brilliance'){ heroList().forEach(h => h.deck.forEach(c => { if((R.foil || []).includes(c.id)){ c.foil = false; delete c.djVanish; } })); }
  if(m.w === 'life'){ heroList().forEach(h => { evLoseMax(h, 8); h.gold += (R.gold || {})[h.id] || 0; }); }
  if(m.w === 'knowledge'){ heroList().forEach(h => { h.deck = h.deck.filter(c => !(R.cards || []).includes(c.id)); }); S.bossHp = 0; }
  if(m.w === 'fortune'){ heroList().forEach(h => { h.gems = h.gems.filter(g => !(R.gems || []).includes(g.id)); }); S.djinnFire = null; }
  if(m.w === 'swiftness'){ S.swift = null; S.swiftVuln = 0; }
  if(m.w === 'protection'){ heroList().forEach(h => heal(h, (R.lost || {})[h.id] || 0)); S.protect = 0; }
  heroList().forEach(updateUnit); updateCounters();
}
EV3_RESOLVE.caravan = async (ev, v) => {
  if(v === 'pass') return ev2Finish();
  if(v === 'escort'){ S.escort = {left:2, step:0}; S.forcedFights = 2; GXE(GXS(), {title:'Escort the caravan', theme:'gold', col:'#ffd25a', notes:['The next 2 rooms are fights – protect the caravan', 'Afterwards: the caravan shop']}); return ev2Finish(); }
  if(v === 'rob'){ const g = evL([100, 125, 150, 175]), sn = GXS(); heroList().forEach(h => { h.gold += g; floatText(h, `+${g} Gold`, 'gold-f'); updateUnit(h); }); updateCounters(); S.forcedElite = true; S.hiredBlades = true; GXE(sn, {title:'The caravan is robbed', theme:'gold', col:'#ff9a5a', notes:['The caravan will send hired blades after you…']}); return ev2Finish(); }
};
EV3_PICK.quicksand = (ev, h, o) => {
  const sn = GXS();
  if(o.id === 'stranger'){ const pay = Math.min(50, Math.max(0, h.gold)); h.gold -= pay; if(pay) floatText(h, `-${pay} Gold`, 'dmg'); updateCounters(); ev.saved = true; }
  if(o.id === 'rope'){ h.gold -= 30; floatText(h, '-30 Gold', 'dmg'); updateCounters(); }
  if(o.id === 'pull') evHurt(h, Math.round(h.maxHp * .15));
  if(o.id === 'sacrifice'){ const c = pick(h.deck); evRemoveCard(h, c.id); }
  updateUnit(h);
  GXE(sn, {title:{stranger:'A nomad throws a rope', rope:'A rope is thrown', pull:'Pulled with bare hands', sacrifice:'Lost to the sand'}[o.id] || 'The Quicksand', theme:'sand'});
};
EV3_DONE.quicksand = async ev => {
  const s = S.heroes[ev.sinker], others = heroList().filter(h => !h.dead && h.id !== ev.sinker);
  if(ev.saved){ GXE(GXS(), {title:`${s.name} is pulled out!`, theme:'sand', notes:['A passing nomad helped – for a price']}); return ev2Finish(); }
  if(others.length && others.every(h => ev.picks[h.id] && ev.picks[h.id] !== 'none')){ GXE(GXS(), {title:`${s.name} is pulled out!`, theme:'sand', notes:['Everyone helped – nobody sinks']}); return ev2Finish(); }
  const sn = GXS(); evHurt(s, Math.round(s.hp * .4));
  if(s.deck.length > MIN_DECK){ const c = pick(s.deck); evRemoveCard(s, c.id); }
  updateUnit(s); GXE(sn, {title:`${s.name} sinks into the sand`, theme:'sand'});
  return ev2Finish();
};
EV3_VMOD.escort = (h, post) => { const g = evL([30, 40, 50, 60]); h.gold += g; post.gold += g; };
EV3_AFTER.escort = () => { if(S.escort && S.escort.left <= 0){ S.escort = null; S.caravanShop = true; } };
EV3_VMOD.linger = () => {};
function caravanShopOpen(){                                                // Karawanen-Laden nach der Eskorte
  S.phase = 'post'; S.post = {}; const sn = GXS();
  for(const h of heroList()){
    if(h.dead){ h.dead = false; h.hp = Math.max(1, Math.round(h.maxHp * REVIVE_HP)); }
    const shop = makeShop(h);
    while(shop.cards.length < 3){ const k = pick(cardPool(h.id, h.spec).filter(x => CARDS[x].rarity === 'rare')); shop.cards.push({key:k, price:PRICES.rare, sold:false, foil:false}); }
    if(!shop.cards.some(c => RARITY_ORDER.indexOf(CARDS[c.key].rarity) >= 2)){ const k = pick(cardPool(h.id, h.spec).filter(x => CARDS[x].rarity === 'rare')); shop.cards[0] = {key:k, price:PRICES.rare, sold:false, foil:false}; }
    shop.cards = shop.cards.slice(0, 3); while(shop.gems.length < 3){ const g = rollGem('gem'); shop.gems.push({gem:g, price:PRICES[gemRarity(g)], sold:false}); } shop.gems = shop.gems.slice(0, 3);
    for(const o of [...shop.cards, ...shop.gems]){ const full = o.full || o.price; o.full = full; o.disc = 40; o.price = Math.max(1, Math.round(full * .6)); }
    h.gems.push(evGem(3));
    S.post[h.id] = {kind:'shop', shop, picked:true, gemsDone:true, ready:false, caravan:true};
    updateUnit(h);
  }
  GXE(sn, {title:'The caravan thanks you', theme:'gold', col:'#ffd25a', notes:['The caravan opens its wares – 40% off']}) || toast('The caravan opens its wares – and gives everyone a Rare gem!');
  return refreshUI();
}

/* ---------------- NACHT ---------------- */
const MANOR_HINTS = {candle:{name:'Flickering Candle', out:['rest', 'haunt']}, glint:{name:'Gold Glint Under the Door', out:['treasure', 'trap']}, scratch:{name:'Scratching and Whispers', out:['haunt', 'trap']}, musicbox:{name:'Music Box Melody', out:['rest', 'treasure']}};
const MANOR_OUT = {treasure:'Treasure! 40 gold and an Uncommon gem for every hero.', rest:'A quiet room: all heroes heal 25% and every Hex is removed.', trap:'A trap! All heroes take damage equal to 15% of their max HP.', haunt:'Haunted! The ghosts attack.'};
Object.assign(EV2, {
  manor:{name:'The Hollow Manor', biome:'night', ac:'#b08aff', mode:'vote', caution:['leave', 'climb'],
    story:['A villa stands alone in the moonlight, bats circling its gables. A single window burns with candlelight.', 'Inside, the halls are silent. Two doors on every floor – and behind each one, something is waiting.'],
    rules:'On each of the first two floors, pick one of two doors. Every sign fits two possible rooms. You may leave after every floor and keep what you found. The attic holds the master of the house.',
    storyNow:ev => `<p class="evx-rules">${ev.last ? `<b>${ev.last}</b> ` : ''}${ev.floor <= 2 ? `Floor ${ev.floor}: two doors.` : 'Only the attic remains.'}</p>`},
  ferry:{name:"The Ferryman's Toll", biome:'night', ac:'#8ad8c8', mode:'ferry',
    story:['A black river creeps through the mist. A narrow boat drifts out of it, lit by a single pale lantern.', 'The hooded ferryman holds out a bony hand. "A coin for the crossing," he rasps. "Pay now – and I will refuse you later."'],
    rules:'A coin protects one hero until (and including) the biome boss: if they fall, they rise again at once – once. Anyone can pay for anyone. Unused coins are lost at the end of the biome.'},
  embrace:{name:'The Crimson Embrace', biome:'night', ac:'#ff4a5a', mode:'embrace',
    story:['On a gothic balcony beneath a blood-red moon, a pale herald of the Vampire Lord raises a golden chalice.', '"One of you," she smiles, "may drink. A taste – or the full embrace."'],
    rules:'One hero may volunteer. Only one hero per run can accept the Embrace.'},
});
const FERRY = {copper:{name:'Copper Coin', price:40, fx:'Revive with 30% max HP.'}, silver:{name:'Silver Coin', price:80, fx:'Revive with 60% max HP and no debuffs.'}, gold:{name:'Golden Coin', price:140, fx:'Revive with full HP and 15 Block.'}};
EV2_VOTES.manor = ev => ev.floor <= 2 ? [
    ...ev.doors.map((d, i) => ({id:'door' + i, icon:d, name:MANOR_HINTS[d].name, lines:[`Door ${i ? 'right' : 'left'}.`]})),
    {id:'leave', name:ev.floor > 1 ? 'Leave the manor' : 'Turn back', btn:true}] : [
    {id:'climb', icon:'attic', name:'Climb to the attic', lines:['Face the master of the house and his imps.', 'Victory: a card choice (at least Epic) and a Rare gem for every hero.']},
    {id:'leave', name:'Leave the manor', btn:true}];
EV3_RESOLVE.manor = async (ev, v) => {
  if(v === 'leave') return ev2Finish();
  if(v === 'climb'){ await banner('The master of the house', 'He has been waiting for guests.', 1500);
    return ev2Fight({ev:'attic', list:[{be:'phantomduel', hpMul:1.3}, {mn:'imp'}, {mn:'imp'}], special:{name:'The Master of the House', desc:'A phantom duelist with two shadow imps.'}, elite:true}); }
  const hint = ev.doors[+v.slice(4)], out = pick(MANOR_HINTS[hint].out);
  ev.last = MANOR_OUT[out]; ev.floor++; ev.doors = shuffle(Object.keys(MANOR_HINTS)).slice(0, 2);
  const sn = GXS();
  if(out === 'treasure') rwSrc('manor treasure');
  if(out === 'treasure') heroList().forEach(h => { h.gold += 40; h.gems.push(evGem(2)); floatText(h, '+40 Gold', 'gold-f'); });
  const hexNotes = [];
  if(out === 'rest'){ rwSrc('manor rest'); const L = heroList(); L.forEach(h => { evHeal(h, .25); const n0 = h.deck.length; h.deck = h.deck.filter(c => c.key !== 'hex'); const n = n0 - h.deck.length; if(n) hexNotes.push(`${L.length > 1 ? h.name + ': ' : ''}${n} Hex removed`); }); }
  if(out === 'trap') heroList().forEach(h => evHurt(h, Math.round(h.maxHp * .15)));
  heroList().forEach(updateUnit); updateCounters();
  if(out !== 'haunt') GXE(sn, {title:{treasure:'Treasure!', rest:'A quiet room', trap:'A trap!'}[out] || ev.last && ev.last.name || 'The Manor', theme:{treasure:'gold', rest:'heal', trap:'blades'}[out] || 'smoke', col:{treasure:'#ffd35a', rest:'#9a8aff', trap:'#d8dde6'}[out], notes:hexNotes});
  if(out === 'haunt'){ await banner('Haunted!', 'The ghosts of the manor attack.', 1400); return ev2Fight({ev:'haunt', list:[{bt:'shade'}, {bt:'moaningwraith'}, {bt:'banshee'}, {bt:'gravehexer'}], special:null}); }
};
EV3_VMOD.haunt = (h, post) => { const g = evGem(3); h.gems.push(g); post.bonus.push(gemTitle(g)); };
EV3_AFTER.haunt = () => { S.evReturn = true; };
// Neuer Lauf: Reste eines verlorenen Event-Kampfes nicht mitnehmen. Sonst hält der erste Sieg des neuen Laufs ihn für den
// Event-Kampf (evVictoryMods/evAfterVictory), setzt evReturn und springt in ein Event ohne S.event (showEvent: null.type).
const _rrsEv = resetRunState;
resetRunState = function(keepQueue){ S.evFight = null; S.evReturn = false; S.caravanShop = false; S.escort = null; S.forcedFights = 0; return _rrsEv.apply(this, arguments); };
EV3_VMOD.attic = (h, post) => { post.cardMin = 'epic'; post.cardKind = 'card'; post.cards = rewardChoices(h.id, 3, 'epic', 'card'); post.foils = post.cards.map(() => rollFoil()); const g = evGem(3); h.gems.push(g); post.bonus.push(gemTitle(g)); };
EV3_ACT.ferry = async (ev, a, h) => {
  if(a.op !== 'coin') return 'next';
  const tgt = S.heroes[a.tgt], C = FERRY[a.coin]; if(!h || !tgt || tgt.dead || !C || ev.coins[tgt.id] || h.gold < C.price) return;
  h.gold -= C.price; ev.coins[tgt.id] = {coin:a.coin, payer:h.id};
  S.ferry = S.ferry || {}; S.ferry[tgt.id] = {coin:a.coin, biome:S.biomeIdx};
  floatText(h, `-${C.price} Gold`, 'dmg'); GXE(GXS(), {title:`${C.name}`, theme:'gold', col:'#e8c070', notes:[`${tgt.name} carries the coin${h !== tgt ? ` (paid by ${h.name})` : ''} – it saves them once from death`]});
  updateUnit(h); updateUnit(tgt); updateCounters();
};
EV3_ACT.embrace = async (ev, a, h) => {
  if(a.op !== 'drink') return 'next';
  if(!h || h.dead || ev.volunteer) return;
  if(a.v === 'embrace' && S.embraced) return;
  ev.volunteer = h.id; ev.choice = a.v; const sn = GXS();
  if(a.v === 'taste'){ const d = Math.round(h.maxHp * .1); h.taste = S.biomeIdx; h.tasteHp = d; evLoseMax(h, d); GXE(sn, {title:'A taste of blood', theme:'crimson', notes:[`${h.name}: heal 15% of the damage dealt until the biome boss`]}) || toast(`${h.name} took a taste – lifesteal until the end of the biome`); }
  if(a.v === 'embrace'){ const d = Math.round(h.maxHp * .2); evLoseMax(h, d); h.embrace = true; S.embraced = h.id; GXE(sn, {title:'The Crimson Embrace', theme:'crimson', notes:[`${h.name}: forever +1 damage and heal 1 HP per hit`, 'Campfires heal only 15%, Sun-Sick in the desert']}) || toast(`${h.name} accepted the Embrace`); }
  updateUnit(h);
  return ev2Finish();
};
EV3_PANEL.ferry = ev => {
  const W = heroList().filter(h => !h.dead);
  if(!W.find(h => h.id === ev2Sel.id) || ev.coins[ev2Sel.id]) ev2Sel.id = (W.find(h => !ev.coins[h.id] && mine(h.id)) || W.find(h => !ev.coins[h.id]) || {}).id || null;
  const tgt = ev2Sel.id && S.heroes[ev2Sel.id];
  const strip = W.map(h => { const c = ev.coins[h.id];
    return `<button class="ev2-hero${tgt === h ? ' cur' : ''}${c ? ' done' : ''}" data-h="${h.id}" ${c ? 'disabled' : ''}>${heroPortrait(h.id, 30, true)}<span><b>${h.name}</b><small>${h.gold} G</small><i>${c ? '✓ ' + FERRY[c.coin].name : tgt === h ? 'selected' : 'click to select'}</i></span></button>`; }).join('');
  const payer = tgt && ferryPayer(tgt);
  const coins = Object.keys(FERRY).map(k => { const C = FERRY[k], p = tgt && ferryPayer(tgt, C.price);
    return ev2Obj({id:k, icon:k, name:C.name, lines:[`${C.price} gold`, C.fx], off:!tgt ? 'Choose a hero' : !p ? 'Not enough gold' : ''}, 'coin'); }).join('');
  const {leftMe, lbl} = evLeaveInfo(ev);
  return `<div class="ev2-heroes">${strip}</div><div class="ev2-objs n3">${coins}</div>
    <p class="evx-note">${tgt ? `A coin for <b>${tgt.name}</b>${payer ? ` – paid by ${payer.name}` : ''}.` : 'Every hero carries a coin.'}</p>
    <div class="evx-btns"><button class="evx-btn" id="evLeave" ${leftMe ? 'disabled' : ''}>${lbl}</button></div>`;
};
function ferryPayer(tgt, price = 40){                                      // wer zahlt: der Held selbst, sonst der reichste eigene Held
  if(mine(tgt.id) && tgt.gold >= price) return tgt;
  return evMyHeroes().filter(h => !h.dead && h.gold >= price).sort((a, b) => b.gold - a.gold)[0] || null;
}
EV2.ferry.bind = ev => {
  roomScreen.querySelectorAll('.ev2-obj.coin').forEach(b => b.onclick = () => { const tgt = S.heroes[ev2Sel.id], C = FERRY[b.dataset.v]; const p = tgt && ferryPayer(tgt, C.price); if(p && !busy()) dispatch({t:'ev', op:'coin', h:p.id, tgt:tgt.id, coin:b.dataset.v}); });
};
EV3_PANEL.embrace = ev => {
  const W = evMyHeroes().filter(h => !h.dead);
  if(!W.find(h => h.id === ev2Sel.id)) ev2Sel.id = W.length ? W[0].id : null;
  const cur = ev2Sel.id && S.heroes[ev2Sel.id];
  const strip = heroList().filter(h => !h.dead).map(h => `<button class="ev2-hero${cur === h ? ' cur' : ''}" data-h="${h.id}" ${mine(h.id) ? '' : 'disabled'}>${heroPortrait(h.id, 30, true)}<span><b>${h.name}</b><small>${h.hp}/${h.maxHp} HP</small><i>${cur === h ? 'volunteers?' : mine(h.id) ? 'click to choose' : pName(S.roles[h.id])}</i></span></button>`).join('');
  const objs = [
    {id:'taste', icon:'taste', name:'A Taste', lines:['Until the biome boss: heal 15% of the damage you deal.', 'Price: lose 10% of your max HP until then.']},
    {id:'embrace', icon:'embrace', name:'The Embrace', lines:['Forever: +1 damage and heal 1 HP per hit.', 'Price: lose 20% of your max HP permanently. Campfires heal only 15%. Sun-Sick: the desert always burns you twice.'], off:S.embraced ? 'Someone already accepted' : ''}].map(o => ev2Obj(o, 'drink')).join('');
  const {leftMe, lbl} = evLeaveInfo(ev);
  return `<div class="ev2-heroes">${strip}</div><div class="ev2-objs n2 wide">${objs}</div><p class="evx-note">${cur ? `<b>${cur.name}</b> would drink.` : ''}</p>
    <div class="evx-btns"><button class="evx-btn" id="evLeave" ${leftMe ? 'disabled' : ''}>${lbl === 'Leave' ? 'Refuse the chalice' : lbl}</button></div>`;
};
EV2.embrace.bind = ev => {
  roomScreen.querySelectorAll('.ev2-obj.drink').forEach(b => b.onclick = () => { if(!b.disabled && ev2Sel.id && !busy()) dispatch({t:'ev', op:'drink', h:ev2Sel.id, v:b.dataset.v}); });
};
/* Wiederbelebung durch die Münze des Fährmanns (aus checkHeroDeaths) */
function ferryRevive(h){
  const f = S.ferry && S.ferry[h.id]; if(!f || f.biome !== S.biomeIdx || h.ally) return false;
  delete S.ferry[h.id];
  const pct = f.coin === 'copper' ? .3 : f.coin === 'silver' ? .6 : 1;
  h.hp = Math.max(1, Math.round(h.maxHp * pct));
  if(f.coin === 'silver') for(const k of HERO_DEBUFF_KEYS) delete h.status[k];
  if(f.coin === 'gold') h.block = (h.block || 0) + 15;
  updateUnit(h); return true;
}
/* Lebensraub für Helden (Crimson Embrace) – aus dealDamage */
function evLifesteal(h, dmg){
  if(!h || !h.hero || h.dead || h.ally) return;
  let n = 0;
  if(h.taste !== undefined && h.taste === S.biomeIdx) n += Math.round(dmg * .15);
  if(h.embrace) n += 1;
  if(n > 0 && h.hp < h.maxHp) heal(h, n);
}

/* ---------------- Hooks für Kampfbeginn / Runde / Biom ---------------- */
function evFightStart2(list, kind){
  S.hydraNow = (S.hydrated || 0) > 0; if(S.hydraNow) S.hydrated--;
  for(const h of heroList()){
    if(S.djinnFire && S.djinnFire.n > 0) h.status.burn = (h.status.burn || 0) + S.djinnFire.burn;
    if(S.swiftVuln && S.swift === S.biomeIdx) h.status.vulnerable = (h.status.vulnerable || 0) + S.swiftVuln;
  }
  if(S.djinnFire && S.djinnFire.n > 0){ S.djinnFire.n--; if(!PREVIEW) try { gxAffixFlash("Djinn's Fire", '#ff8a3a'); } catch(e){} }
  if(S.bossHp && kind === 'boss'){ list.forEach(e => { e.hp = e.maxHp = Math.round(e.maxHp * (1 + S.bossHp)); }); S.bossHp = 0; }
  if(S.swift !== undefined && S.swift !== null && S.swift !== S.biomeIdx){ S.swift = null; S.swiftVuln = 0; }
}
function evRoundStart(h){                                                  // nach dem Auffüllen der Energie in Runde 1
  if(S.round !== 1) return;
  if(S.swift === S.biomeIdx){ h.energy = Math.min(MAX_SAVED_ENERGY, h.energy + 1); }
  if(S.protect > 0) gainBlock(h, 12);
}
function evRound1Done(){ if(S.round === 1 && S.protect > 0) S.protect--; }
function evBiomeChange(k){
  for(const h of heroList()){ if(h.tasteHp && h.taste !== S.biomeIdx){ h.maxHp += h.tasteHp; delete h.tasteHp; delete h.taste; updateUnit(h); } }
  if(S.stagBlessing !== undefined && S.stagBlessing !== S.biomeIdx) S.stagBlessing = undefined;
  if(k === 'desert' && S.embraced) S.affix = 'scorchingSun';
}

/* ---------------- Szenen ---------------- */
EVBG2.oasis = () => { const R = evRand(311); let oaStars = ''; for(let i = 0; i < 26; i++) oaStars += `<circle cx="${(R() * 1280).toFixed(0)}" cy="${(R() * 170 + 8).toFixed(0)}" r="${(R() * 1.2 + .5).toFixed(1)}" fill="#fff4dc" opacity="${(.25 + R() * .45).toFixed(2)}"/>`;
  const palm = (x, y, s, f, m) => `<g transform="translate(${x} ${y}) scale(${f ? -s : s} ${m ? -s : s})"><path d="M0 0 Q-10 -90 10 -180" stroke="#3a2a1a" stroke-width="12" fill="none"/>${[[-70, -150], [-40, -200], [30, -210], [80, -160], [60, -130], [-60, -120]].map(([dx, dy]) => `<path d="M10 -180 Q${(dx / 2 + 10)} ${dy - 30} ${dx + 10} ${dy}" stroke="#1a3a1a" stroke-width="10" fill="none" stroke-linecap="round"/>`).join('')}</g>`;
  return ev2Svg(`<linearGradient id="oaSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a1a4a"/><stop offset=".55" stop-color="#e86a3a"/><stop offset="1" stop-color="#ffc86a"/></linearGradient>
   <linearGradient id="oaWater" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb86a"/><stop offset="1" stop-color="#2a4a6a"/></linearGradient>`,
  `<rect width="1280" height="720" fill="url(#oaSky)"/>${oaStars}<circle cx="640" cy="430" r="90" fill="#ffe08a"/><circle cx="640" cy="430" r="160" fill="#ffd06a" opacity=".25"/>
   <path d="M0 452 Q180 400 360 438 Q520 410 640 446 Q800 404 980 436 Q1140 408 1280 448 V720 H0Z" fill="#8a4a5a" stroke="#2a1420" stroke-width="3" opacity=".85"/>
   <path d="M0 470 Q300 430 640 460 Q980 430 1280 470 V720 H0Z" fill="#c8843a" stroke="#3a1e10" stroke-width="3"/><ellipse cx="640" cy="560" rx="420" ry="60" fill="url(#oaWater)" stroke="#1a2236" stroke-width="4"/>
   ${palm(330, 512, .3)}${palm(950, 510, .26, 1)}<g opacity=".35">${palm(330, 512, .3, 0, 1)}${palm(950, 510, .26, 1, 1)}</g>
   <ellipse cx="640" cy="538" rx="70" ry="7" fill="#ffe08a" opacity=".5"/><path d="M580 554 H700 M596 568 H684 M612 581 H668 M626 593 H654" stroke="#ffe8a8" stroke-width="3" stroke-linecap="round" opacity=".45"/>
   <path d="M380 560 H500 M780 560 H900" stroke="#ffe8a8" stroke-width="2" opacity=".3"/>
   <path d="M0 620 Q320 590 640 640 Q960 590 1280 620 V720 H0Z" fill="#a8642a"/>
   ${palm(90, 640, 1.1)}${palm(190, 600, .8, 1)}${palm(1040, 610, .85, 1)}${palm(1250, 650, 1.15, 1)}
   <path d="M1110 640 L1160 540 L1210 640Z" fill="#c8a870" stroke="#5a3a1a" stroke-width="3"/><circle cx="1160" cy="532" r="9" fill="#ffd23a"/><circle cx="1160" cy="532" r="30" fill="#ffd23a" opacity=".25" class="shx-lglow"/>
   ${ev2Motes(R, 24, '#ffe8a8', 100, 1180, 200, 600)}`); };
EVBG2.djinn = () => { const R = evRand(312); let stars = ''; for(let i = 0; i < 70; i++) stars += `<circle cx="${(R() * 1280).toFixed(0)}" cy="${(R() * 420).toFixed(0)}" r="${(R() * 1.5 + .3).toFixed(1)}" fill="#fff" opacity="${(.3 + R() * .6).toFixed(2)}"/>`;
  return ev2Svg(`<linearGradient id="djSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a0820"/><stop offset="1" stop-color="#3a1a4a"/></linearGradient>
   <radialGradient id="djGlow" cx="640" cy="360" r="340" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#c86aff" stop-opacity=".5"/><stop offset="1" stop-color="#c86aff" stop-opacity="0"/></radialGradient>
   <linearGradient id="djBody" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7a5aff"/><stop offset="1" stop-color="#3a1a8a" stop-opacity=".2"/></linearGradient>`,
  `<rect width="1280" height="720" fill="url(#djSky)"/>${stars}
   <path d="M0 560 Q200 500 420 540 Q640 470 860 540 Q1080 500 1280 560 V720 H0Z" fill="#3a2a3a"/><path d="M0 620 Q320 580 640 620 Q960 580 1280 620 V720 H0Z" fill="#2a1a2a"/>
   <circle cx="100" cy="380" r="300" fill="url(#djGlow)" class="shx-lglow"/>
   <g transform="translate(-10 150) scale(.82)"><path d="M80 420 Q40 360 60 300 Q100 240 70 180 Q50 120 80 90 Q120 70 150 100 Q170 140 140 190 Q120 250 150 300 Q170 360 110 420Z" fill="url(#djBody)"/>
    <circle cx="112" cy="70" r="40" fill="#8a6aff" stroke="#2a1a6a" stroke-width="3"/><path d="M78 58 Q112 26 146 58" stroke="#ffd23a" stroke-width="6" fill="none"/><circle cx="112" cy="34" r="8" fill="#ff3a6a"/>
    <circle cx="98" cy="70" r="5" fill="#fff"/><circle cx="126" cy="70" r="5" fill="#fff"/><path d="M96 90 Q112 100 128 90" stroke="#fff" stroke-width="3" fill="none"/>
    <path d="M70 150 Q20 140 0 110 M150 150 Q200 140 220 110" stroke="#8a6aff" stroke-width="18" fill="none" stroke-linecap="round"/></g>
   <g transform="translate(30 600) scale(.9)"><path d="M20 30 Q0 30 4 14 Q40 6 100 14 Q140 10 160 26 Q130 40 80 44 Q40 44 20 30Z" fill="#ffc83a" stroke="#6a4a0a" stroke-width="4"/><path d="M140 22 Q170 6 176 18" stroke="#ffc83a" stroke-width="6" fill="none"/></g>
   ${ev2Motes(R, 34, '#e8c8ff', 400, 880, 100, 600)}`); };
EVBG2.caravan = () => { const R = evRand(313);
  return ev2Svg(`<linearGradient id="caSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8a050"/><stop offset="1" stop-color="#ffe0a0"/></linearGradient>`,
  `<rect width="1280" height="720" fill="url(#caSky)"/><circle cx="1050" cy="150" r="70" fill="#fff6d0" opacity=".8"/>
   <path d="M0 440 Q260 380 560 420 Q860 370 1280 430 V720 H0Z" fill="#d8a060"/><path d="M0 560 Q320 520 640 560 Q960 510 1280 560 V720 H0Z" fill="#c08848"/>
   <g transform="translate(180 430) rotate(-14)"><rect width="260" height="110" rx="6" fill="#8a5a2a" stroke="#2a1a0a" stroke-width="5"/><path d="M0 0 Q130 -90 260 0" fill="#e8d8b0" stroke="#5a4a2a" stroke-width="4"/><circle cx="50" cy="120" r="30" fill="#5a3a1a" stroke="#1a0e04" stroke-width="5"/><circle cx="210" cy="140" r="30" fill="#5a3a1a" stroke="#1a0e04" stroke-width="5" transform="rotate(40 210 140)"/></g>
   <g transform="translate(820 470) rotate(80)"><rect width="200" height="90" rx="6" fill="#7a4a1a" stroke="#2a1a0a" stroke-width="5"/><circle cx="40" cy="100" r="26" fill="#5a3a1a" stroke="#1a0e04" stroke-width="5"/></g>
   ${[[520, 560], [640, 590], [960, 560]].map(([x, y]) => `<rect x="${x}" y="${y}" width="40" height="30" fill="#a8743a" stroke="#3a2a0a" stroke-width="3" transform="rotate(${(x % 30) - 15} ${x} ${y})"/>`).join('')}
   <g transform="translate(1180 486)"><circle cx="0" cy="0" r="14" fill="#e8b48a" stroke="#3a1a0a" stroke-width="2"/><path d="M-10 14 L-14 60 H14 L10 14Z" fill="#c83a3a"/><path d="M-12 22 L-34 4 M12 22 L34 4" stroke="#e8b48a" stroke-width="6" stroke-linecap="round"/><ellipse cx="0" cy="4" rx="5" ry="6" fill="#3a0a0a"/></g>
   ${[[400, 600], [1040, 620], [760, 640]].map(([x, y]) => `<g transform="translate(${x} ${y})"><ellipse rx="40" ry="24" fill="#3a2a1a" stroke="#0e0804" stroke-width="3"/><path d="M-40 -6 l-18 -10 M-40 6 l-18 10 M40 -6 l18 -10 M40 6 l18 10" stroke="#0e0804" stroke-width="5"/><circle cx="-30" cy="-6" r="4" fill="#ff3a3a"/></g>`).join('')}
   ${ev2Motes(R, 20, '#fff0c0')}`); };
EVBG2.quicksand = () => { const R = evRand(314); let rings = ''; for(let i = 0; i < 4; i++) rings += `<ellipse class="qs-ring" cx="1100" cy="620" rx="${70 + i * 45}" ry="${18 + i * 11}" fill="none" stroke="#a8743a" stroke-width="3" opacity="${(.7 - i * .12).toFixed(2)}" style="animation-delay:-${i * .6}s"/>`;
  return ev2Svg(`<linearGradient id="qsSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb86a"/><stop offset="1" stop-color="#ffe8b0"/></linearGradient>
   <radialGradient id="qsPit" cx="1100" cy="620" r="220" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#6a4420"/><stop offset="1" stop-color="#d8a060" stop-opacity="0"/></radialGradient>`,
  `<rect width="1280" height="720" fill="url(#qsSky)"/><circle cx="1120" cy="120" r="56" fill="#fff6d0" opacity=".85"/>
   <path d="M0 400 Q300 340 640 380 Q980 330 1280 400 V720 H0Z" fill="#e0b070"/><path d="M0 470 Q320 440 640 470 Q960 430 1280 470 V720 H0Z" fill="#d8a060"/>
   <ellipse cx="1100" cy="620" rx="260" ry="80" fill="url(#qsPit)"/>${rings}
   <g transform="translate(1070 566)"><path d="M10 50 Q4 20 20 6 L40 6 Q56 20 50 50Z" fill="#5a3a8a"/><circle cx="30" cy="0" r="14" fill="#e8b48a" stroke="#3a1a0a" stroke-width="2"/><path d="M14 20 L-20 -24 M46 20 L80 -20" stroke="#e8b48a" stroke-width="7" stroke-linecap="round"/><ellipse cx="30" cy="52" rx="60" ry="14" fill="#c08848"/></g>
   ${ev2Motes(R, 18, '#fff0c0')}`); };
EVBG2.manor = () => { const R = evRand(315); let bats = ''; for(let i = 0; i < 6; i++){ const x = 900 + R() * 340, y = 220 + R() * 90; bats += `<path class="ev-bat" style="animation-delay:-${(R() * 3).toFixed(1)}s" d="M${x.toFixed(0)} ${y.toFixed(0)} q8 -8 14 0 q6 -8 14 0 q-6 2 -14 8 q-8 -6 -14 -8z" fill="#0a0612"/>`; }
  return ev2Svg(`<linearGradient id="maSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a0618"/><stop offset="1" stop-color="#2a1a3a"/></linearGradient>
   <radialGradient id="maWin" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffd270"/><stop offset="1" stop-color="#ff9a3a" stop-opacity="0"/></radialGradient>`,
  `<rect width="1280" height="720" fill="url(#maSky)"/><circle cx="170" cy="140" r="64" fill="#f0e8ff"/><circle cx="170" cy="140" r="130" fill="#c8b8ff" opacity=".12"/>
   <g transform="translate(1090 245) scale(.62) translate(-640 0)"><path d="M360 620 V300 L460 210 L560 300 V250 L640 160 L720 250 V300 L820 210 L920 300 V620Z" fill="#1a1024" stroke="#3a2a4a" stroke-width="4"/>
   <path d="M400 300 H520 M760 300 H880 M600 250 H680" stroke="#3a2a4a" stroke-width="3"/>
   ${[[420, 360], [500, 360], [780, 360], [860, 360], [420, 460], [860, 460], [610, 300]].map(([x, y], i) => `<rect x="${x - 18}" y="${y - 30}" width="36" height="52" rx="16" fill="${i === 6 ? '#ffd270' : '#0e0818'}" stroke="#3a2a4a" stroke-width="3"/>${i === 6 ? `<circle cx="${x}" cy="${y}" r="70" fill="url(#maWin)" opacity=".6" class="shx-lglow"/>` : ''}`).join('')}
   <path d="M600 620 V520 Q640 480 680 520 V620Z" fill="#2a1a10" stroke="#3a2a4a" stroke-width="3"/></g>
   <rect y="610" width="1280" height="110" fill="#0e0818"/>${ev2Trees(R, 8, 640, '#06040a', 200, 320)}${bats}`); };
EVBG2.ferry = () => { const R = evRand(316);
  return ev2Svg(`<linearGradient id="feSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#06080e"/><stop offset="1" stop-color="#1a2a2a"/></linearGradient>
   <radialGradient id="feLamp" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#bfffe8" stop-opacity=".7"/><stop offset="1" stop-color="#8ad8c8" stop-opacity="0"/></radialGradient>`,
  `<rect width="1280" height="720" fill="url(#feSky)"/>${ev2Fog(380, '#5a7a7a', .25)}
   <rect y="430" width="1280" height="290" fill="#05080a"/>${Array.from({length:12}, (_, i) => `<path d="M${(R() * 1200).toFixed(0)} ${460 + i * 20} h${(60 + R() * 140).toFixed(0)}" stroke="#2a4a4a" stroke-width="2" opacity=".6"/>`).join('')}
   ${ev2Fog(470, '#8aa8a8', .2)}
   <g transform="translate(1000 470) scale(.92)"><path d="M0 60 Q120 96 260 60 L240 84 Q130 110 20 84Z" fill="#14100c" stroke="#3a2a1a" stroke-width="3"/>
    <path d="M150 60 V-60" stroke="#2a1a10" stroke-width="5"/><path d="M150 -60 L190 -70" stroke="#2a1a10" stroke-width="4"/><circle cx="190" cy="-44" r="70" fill="url(#feLamp)" class="shx-lglow"/><rect x="180" y="-62" width="20" height="26" rx="4" fill="#bfffe8"/>
    <path d="M70 60 Q60 -10 90 -40 Q120 -10 110 60Z" fill="#0a0a0e" stroke="#2a2a3a" stroke-width="2"/><circle cx="90" cy="-36" r="16" fill="#0a0a0e"/><circle cx="86" cy="-36" r="2" fill="#8ad8c8"/><circle cx="96" cy="-36" r="2" fill="#8ad8c8"/>
    <path d="M110 10 L130 4" stroke="#0a0a0e" stroke-width="7" stroke-linecap="round"/></g>
   ${ev2Fog(560, '#5a7a7a', .22)}${ev2Motes(R, 20, '#bfffe8', 100, 1180, 300, 600)}`); };
EVBG2.embrace = () => { const R = evRand(317);
  return ev2Svg(`<linearGradient id="emSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a0408"/><stop offset="1" stop-color="#3a0a14"/></linearGradient>
   <radialGradient id="emMoon" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ff5a5a"/><stop offset=".6" stop-color="#c01a2a"/><stop offset="1" stop-color="#5a0a10" stop-opacity="0"/></radialGradient>`,
  `<rect width="1280" height="720" fill="url(#emSky)"/><circle cx="640" cy="230" r="220" fill="url(#emMoon)" opacity=".9"/><circle cx="640" cy="230" r="120" fill="#e83a3a"/>
   <path d="M200 720 V380 Q200 300 260 300 H1020 Q1080 300 1080 380 V720" fill="none" stroke="#14060a" stroke-width="40"/>
   <path d="M160 520 H1120 V560 H160Z" fill="#2a0e14" stroke="#0a0204" stroke-width="3"/>${Array.from({length:16}, (_, i) => `<path d="M${200 + i * 58} 560 V650" stroke="#2a0e14" stroke-width="14"/>`).join('')}<rect x="150" y="640" width="980" height="24" fill="#2a0e14"/>
   <g transform="translate(1010 290)"><path d="M10 220 Q0 110 30 60 Q40 40 60 40 Q80 40 90 60 Q120 110 110 220Z" fill="#0e0408"/><path d="M20 70 Q60 20 100 70 L120 60 Q60 0 0 60Z" fill="#6a0a14"/>
    <circle cx="60" cy="36" r="18" fill="#e8e0e8" stroke="#2a1a20" stroke-width="2"/><circle cx="54" cy="34" r="2.5" fill="#c01a2a"/><circle cx="66" cy="34" r="2.5" fill="#c01a2a"/>
    <path d="M100 100 Q130 90 140 70" stroke="#0e0408" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M132 52 H156 Q156 70 144 74 Q132 70 132 52Z" fill="#e8b84a" stroke="#3a1a0a" stroke-width="2"/><path d="M134 56 H154 Q152 66 144 68 Q136 66 134 56Z" fill="#8a0a18"/></g>
   ${ev2Motes(R, 24, '#ff8a8a')}`); };

/* ---------------- Eskorte, Hired Blades, Späher ---------------- */
function escortSpawn(){
  const E = S.escort; E.left--; E.step++;
  const list = [{bt:'scarabshield'}, {bt:'broodworm'}, {mn:'scarab'}]; if(E.step >= 2) list.push({bt:'scarabcaller'});
  S.evFight = {ev:'escort', list, special:null};
  return evSpawnList(S.evFight);
}
function evSpecial(kind, sp){
  if(kind === 'elite' && S.hiredBlades && sp){ S.hiredBlades = false; return {...sp, name:'Hired Blades – ' + sp.name, desc:'The caravan paid them well. ' + (sp.desc || '')}; }
  return sp;
}
function evMapScout(){                                                      // Späher: nächste Elite-Tür verrät ihren Gegner
  S.scoutElite = null;
  if(!(S.scoutLeft > 0)) return;
  S.scoutLeft--;
  if(S.mapOpts.includes('elite')){ if(!S.eliteBag || !S.eliteBag.length) S.eliteBag = shuffle(BIOMES[S.biome].elites.slice()); S.scoutElite = S.eliteBag[S.eliteBag.length - 1]; }
}
const evDoorInfo = t => t === 'elite' && S.scoutElite && BE[S.scoutElite] ? `<div class="door-scout">Scouted: <b>${BE[S.scoutElite].name}</b></div>` : '';
const campHeal = h => h && h.embrace ? .15 : (typeof isEasyDiff === 'function' && isEasyDiff() ? .4 : CAMP_HEAL);   // Easy: 40 % (07.12.)

/* ---------------- Karawanen-Laden: eigene Wüstenszene mit Kamelen ---------------- */
function caravanCamel(x, y, s, col, flip, pack, rider){
  const legs = `<path d="M-30 -58 L-34 0 M-20 -58 L-18 0 M24 -60 L22 0 M34 -58 L40 0" stroke="${col}" stroke-width="7" stroke-linecap="round"/>`;
  const body = `<ellipse cx="0" cy="-66" rx="46" ry="19" fill="${col}"/><path d="M-30 -78 Q-14 -122 6 -82 Q14 -110 28 -80Z" fill="${col}"/>
    <path d="M36 -72 Q58 -84 60 -118" stroke="${col}" stroke-width="13" fill="none" stroke-linecap="round"/><ellipse cx="70" cy="-122" rx="15" ry="8" fill="${col}"/><path d="M60 -128 l-2 -7 l5 4z" fill="${col}"/>
    <path d="M-44 -70 Q-56 -58 -52 -44" stroke="${col}" stroke-width="3" fill="none"/>`;
  const bag = pack ? `<rect x="-22" y="-78" width="40" height="22" rx="4" fill="${pack}" stroke="#2a1608" stroke-width="2"/><path d="M-22 -70 H18 M-22 -63 H18" stroke="#e8c070" stroke-width="2" opacity=".7"/>` : '';
  const man = rider ? `<path d="M-6 -104 Q-4 -126 4 -128 Q12 -126 12 -104Z" fill="${rider}"/><circle cx="3" cy="-133" r="6" fill="${rider}"/><path d="M-4 -138 Q3 -146 10 -138" fill="${rider}"/>` : '';
  return `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})">${legs}${body}${bag}${man}</g>`;
}
const CARAVANSHOPBG = () => { const R = evRand(91);
  let stars = ''; for(let i = 0; i < 40; i++) stars += `<circle cx="${(R() * 1280).toFixed(0)}" cy="${(R() * 200).toFixed(0)}" r="${(R() * 1.3 + .3).toFixed(1)}" fill="#fff" opacity="${(.2 + R() * .5).toFixed(2)}"/>`;
  /* Karawane zieht links über die Düne (Silhouetten), weiter hinten noch eine kleine Kolonne rechts */
  let line = ''; [[40, 452, .62, '', '#2a120c'], [140, 446, .62, '#5a2414', ''], [240, 440, .62, '', '#2a120c'], [340, 436, .62, '#5a2414', '']].forEach(([x, y, s, pack, rider]) => line += caravanCamel(x, y, s, '#2a120c', false, pack, rider));
  line += `<g fill="#2a120c"><path d="M410 436 q2 -30 8 -34 q6 4 8 34z"/><circle cx="418" cy="398" r="6"/><path d="M424 410 L446 392" stroke="#2a120c" stroke-width="3"/></g>`;
  let far = ''; [[930, 384], [975, 382], [1020, 381]].forEach(([x, y], i) => far += caravanCamel(x, y, .26, '#5a2418', false, '', i === 0 ? '#5a2418' : ''));
  const stripes = (x, w, y0, y1, a, b) => Array.from({length:Math.ceil(w / 28)}, (_, i) => `<path d="M${x + i * 28} ${y0} L${x + i * 28 + 14} ${y1} L${x + i * 28 + 28} ${y1} L${x + i * 28 + 14} ${y0}Z" fill="${i % 2 ? a : b}"/>`).join('');
  const lantern = (x, y, d) => `<circle cx="${x}" cy="${y}" r="46" fill="url(#cvLamp)" class="shx-lglow" style="animation-delay:-${d}s"/><path d="M${x} ${y - 40} V${y - 14}" stroke="#2a1608" stroke-width="2"/><rect x="${x - 9}" y="${y - 14}" width="18" height="24" rx="5" fill="#ffcf6a" stroke="#5a3010" stroke-width="2"/><path d="M${x - 6} ${y - 14} H${x + 6} M${x - 6} ${y + 10} H${x + 6}" stroke="#5a3010" stroke-width="3"/>`;
  const crate = (x, y, w, h, c) => `<rect x="${x}" y="${y - h}" width="${w}" height="${h}" fill="${c}" stroke="#2a1608" stroke-width="3"/><path d="M${x} ${y - h} L${x + w} ${y} M${x + w} ${y - h} L${x} ${y}" stroke="#2a1608" stroke-width="2" opacity=".5"/>`;
  const pot = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-14 0 Q-24 -22 -12 -36 L-8 -46 H8 L12 -36 Q24 -22 14 0Z" fill="${c}" stroke="#2a1608" stroke-width="2.5"/><path d="M-16 -22 H16" stroke="#f0d090" stroke-width="2" opacity=".6"/></g>`;
  let sand = ''; for(let i = 0; i < 26; i++) sand += `<circle class="ev-mote" cx="${(R() * 1280).toFixed(0)}" cy="${(300 + R() * 380).toFixed(0)}" r="${(1 + R() * 1.6).toFixed(1)}" fill="#ffe0a8" style="animation-delay:-${(R() * 9).toFixed(1)}s;animation-duration:${(7 + R() * 6).toFixed(1)}s"/>`;
  let tracks = ''; for(let i = 0; i < 9; i++){ const x = 30 + i * 46, y = 470 - i * 3; tracks += `<ellipse cx="${x}" cy="${y}" rx="5" ry="2" fill="#6a3418" opacity=".5"/><ellipse cx="${x + 18}" cy="${y + 6}" rx="5" ry="2" fill="#6a3418" opacity=".5"/>`; }
  return `<svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg"><defs>
    <linearGradient id="cvSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1e1030"/><stop offset=".45" stop-color="#8a3a3a"/><stop offset=".8" stop-color="#f08a3a"/><stop offset="1" stop-color="#ffc46a"/></linearGradient>
    <linearGradient id="cvDune" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d8904a"/><stop offset="1" stop-color="#8a4a20"/></linearGradient>
    <linearGradient id="cvFront" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b8743a"/><stop offset="1" stop-color="#4a2410"/></linearGradient>
    <radialGradient id="cvSun" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff0b0"/><stop offset=".4" stop-color="#ffb04a" stop-opacity=".7"/><stop offset="1" stop-color="#ff7a2a" stop-opacity="0"/></radialGradient>
    <radialGradient id="cvLamp" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffd27a" stop-opacity=".55"/><stop offset="1" stop-color="#ff9a3a" stop-opacity="0"/></radialGradient>
    <linearGradient id="cvVig" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".55"/><stop offset=".3" stop-color="#000" stop-opacity=".1"/><stop offset=".75" stop-color="#000" stop-opacity=".15"/><stop offset="1" stop-color="#000" stop-opacity=".6"/></linearGradient></defs>
   <rect width="1280" height="720" fill="url(#cvSky)"/>${stars}<circle cx="640" cy="372" r="210" fill="url(#cvSun)"/><circle cx="640" cy="372" r="62" fill="#ffe8a0" opacity=".9"/>
   <path d="M0 380 Q200 350 420 372 Q640 396 860 366 Q1060 344 1280 374 V720 H0Z" fill="#a85a2c"/>${far}
   <path d="M0 470 Q200 430 460 432 Q700 440 900 470 Q1100 500 1280 480 V720 H0Z" fill="url(#cvDune)"/>${tracks}${line}
   <path d="M0 590 Q320 560 640 580 Q960 600 1280 570 V720 H0Z" fill="url(#cvFront)"/>
   <g><path d="M1300 610 L1262 300 L1042 300 L1004 610Z" fill="#5a2a3a"/>${stripes(1042, 220, 300, 332, '#3a6a9a', '#f0d8a0')}
    <path d="M1042 300 L1004 340 M1262 300 L1300 340" stroke="#3a1608" stroke-width="5"/><path d="M1052 332 V610 M1252 332 V610" stroke="#3a1608" stroke-width="7"/>
    <path d="M1080 610 L1096 470 H1220 L1236 610Z" fill="#7a3a8a" opacity=".85"/><path d="M1096 470 H1220" stroke="#ffd270" stroke-width="3"/>
    ${lantern(1100, 380, .7)}${lantern(1214, 384, 2.1)}
    ${crate(1112, 640, 70, 56, '#8a5a2a')}${crate(1182, 640, 54, 42, '#a0702e')}${crate(1130, 584, 46, 36, '#7a4a20')}
    ${pot(1252, 650, 1, '#c8703a')}</g>
   ${caravanCamel(78, 668, 1.05, '#a8682e', false, '#7a2a6a', '')}
   ${pot(190, 676, 1, '#3a7a9a')}${pot(226, 682, .8, '#a8502a')}
   ${sand}<rect width="1280" height="720" fill="url(#cvVig)"/></svg>`; };
