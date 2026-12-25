/* === GLADIATOR-NEUAUFLAGE (29.11.2026): 44 Karten rund um Block, Konter, Crit. Präfix gl === */
DRUNK_OPTS.glAdapt = [{id:'gOff', name:'Offensive', text:'Your next 2 damage cards deal +6 damage.'}, {id:'gDef', name:'Defensive', text:'Gain 20 Block.'}];
DRUNK_OPTS.glAdaptUp = [{id:'gOff', name:'Offensive', text:'Your next 2 damage cards deal +9 damage.'}, {id:'gDef', name:'Defensive', text:'Gain 26 Block.'}];
krAdd({
  // Common
  gshieldup:     {name:'Shield Up',           rarity:'common', cost:1, type:'block', block:9, selfOnly:true, up:{block:4}, upText:'13 Block', artFrom:'scutum'},
  gcounterattack:{name:'Counterattack',       rarity:'common', cost:1, type:'attack', dmg:6, kx:{hasBlockAdd:4}, up:{dmg:3, kx:{hasBlockAdd:1}}, upText:'9, or 14 with Block', artFrom:'counterthrust'},
  garenaguard:   {name:'Arena Guard',         rarity:'common', cost:1, type:'block', block:7, selfOnly:true, kx:{arenaGuard:5}, up:{block:3, kx:{arenaGuard:2}}, upText:'10 Block, +7'},
  gcrowdfav:     {name:'Crowd Favorite',      rarity:'common', cost:1, type:'skill', kx:{nextDmg:4, nextKillGold:8}, up:{kx:{nextDmg:2, nextKillGold:4}}, upText:'+6, 12 Gold', artFrom:'crowdplease'},
  gdefstance:    {name:'Defensive Stance',    rarity:'common', cost:1, type:'block', block:10, selfOnly:true, kx:{nextDmg:3}, up:{block:4, kx:{nextDmg:2}}, upText:'14 Block, +5', artFrom:'parry'},
  gquickjab:     {name:'Quick Jab',           rarity:'common', cost:0, type:'attack', dmg:4, kx:{hasBlockAdd:3}, up:{dmg:2, kx:{hasBlockAdd:1}}, upText:'6, +4 with Block', artFrom:'gladius'},
  gchallcrowd:   {name:'Challenge the Crowd', rarity:'common', cost:1, type:'skill', block:4, selfOnly:true, kx:{taunt:1}, up:{block:4, kx:{taunt:1}}, upText:'2 turns, 8 Block', artFrom:'thumbsup'},
  gveteran:      {name:'Arena Veteran',       rarity:'common', cost:1, type:'buff', buff:{key:'veteran', n:3}, buffText:'Your first Attack each turn deals +3 damage.', up:{buffN:2}, upText:'+5 damage', artFrom:'vetpoise'},
  gfinishing:    {name:'Finishing Move',      rarity:'common', cost:1, type:'attack', dmg:10, kx:{tgtLo30Add:5}, up:{dmg:4, kx:{tgtLo30Add:3}}, upText:'14, +8'},
  gshieldbash:   {name:'Shield Bash',         rarity:'common', cost:1, type:'attack', dmg:6, kx:{blk8Bonus:6, blk8Block:3}, up:{dmg:3, kx:{blk8Bonus:2, blk8Block:2}}, upText:'9, +8, 5 Block', artFrom:'defend'},
  // Uncommon
  griposte:      {name:'Riposte',             rarity:'uncommon', cost:2, type:'attack', block:8, dmg:12, kx:{hadBlockAdd:6}, up:{block:4, dmg:4, kx:{hadBlockAdd:2}}, upText:'12 Block, 16, +8', artFrom:'riposte'},
  gcombatmom:    {name:'Combat Momentum',     rarity:'uncommon', cost:1, type:'skill', kx:{blkReq:8, blkE:1, blkDraw:1}, up:{kx:{blkReq:-2, blkE:1}}, upText:'6 Block, 2 Energy', artFrom:'battlecry'},
  gglchallenge:  {name:"Gladiator's Challenge", rarity:'uncommon', cost:2, type:'skill', block:12, selfOnly:true, kx:{taunt:2}, up:{block:6, kx:{taunt:1}}, upText:'3 turns, 18 Block', artFrom:'bladestorm'},
  gpunishing:    {name:'Punishing Blow',      rarity:'uncommon', cost:2, type:'attack', dmg:14, kx:{critIfBlock:10}, up:{dmg:4, kx:{critIfBlock:-2}}, upText:'18, Crit at 8 Block', artFrom:'earthshaker'},
  gsandstorm:    {name:'Sandstorm Tactics',   rarity:'uncommon', cost:1, type:'block', block:8, selfOnly:true, kx:{nextPierce:1}, up:{block:4, kx:{nextPierce:1}}, upText:'12 Block, next 2 damage cards'},
  gduelist:      {name:"Duelist's Rhythm",    rarity:'uncommon', cost:1, type:'skill', kx:{nextDmg:3, nextUses:2, nextTurn:1, nextHitDraw:1}, up:{kx:{nextDmg:2}}, upText:'+5 damage', artFrom:'feint'},
  gbloodshed:    {name:'Arena Bloodshed',     rarity:'uncommon', cost:2, type:'attack', dmg:14, kx:{healSelf:4, healBlk:3}, up:{dmg:4, kx:{healSelf:2, healBlk:1}}, upText:'18, heal 6 or 10', artFrom:'bloodbath'},
  gunshaken:     {name:'Unshaken',            rarity:'uncommon', cost:2, type:'block', block:18, selfOnly:true, kx:{lo50Block:8}, up:{block:6, kx:{lo50Block:4}}, upText:'24, +12', artFrom:'attrition'},
  gmombreaker:   {name:'Momentum Breaker',    rarity:'uncommon', cost:2, type:'attack', dmg:12, kx:{eat5:12}, up:{dmg:4, kx:{eat5:4}}, upText:'16, +16', artFrom:'trident'},
  gshieldstrike: {name:'Shieldstrike',        rarity:'uncommon', cost:2, type:'attack', kx:{blockDmgPct:100}, up:{kx:{blockDmgPct:25}}, upText:'125% of Block', artFrom:'shieldslam'},
  gtactical:     {name:'Tactical Opening',    rarity:'uncommon', cost:1, type:'skill', kx:{nextDmg:5, nextCritBlk:15}, up:{kx:{nextDmg:3, nextCritBlk:-3}}, upText:'+8, Crit at 12 Block', artFrom:'netthrow'},
  // Rare
  gchampstrike:  {name:"Champion's Strike",   rarity:'rare', cost:3, type:'attack', dmg:24, kx:{blk15Pct:50}, up:{dmg:6, kx:{blk15Pct:25}}, upText:'30, +75%', artFrom:'champion'},
  gironglad:     {name:'Iron Gladiator',      rarity:'rare', cost:2, type:'buff', buff:{key:'ironGlad', n:2}, buffText:'Whenever you gain Block, your next damage card gains +2 damage.', up:{buffN:2}, upText:'+4 damage', artFrom:'titanstrike'},
  garenadom:     {name:'Arena Dominance',     rarity:'rare', cost:2, type:'skill', block:20, selfOnly:true, kx:{taunt:2, arenaDom:1}, up:{block:5, kx:{arenaDom:1}}, upText:'25 Block, 2 Energy', artFrom:'chariot'},
  gbloodchamp:   {name:'Bloodied Champion',   rarity:'rare', cost:2, type:'attack', dmg:20, kx:{critIfLo:50}, up:{dmg:6, kx:{critIfLo:10}}, upText:'26, Crit below 60%', artFrom:'bloodstrike'},
  gperfectdef:   {name:'Perfect Defense',     rarity:'rare', cost:2, type:'block', block:25, selfOnly:true, kx:{nextDmg:10, nextNeedBlock:1, endTurn:1}, up:{block:7, kx:{nextDmg:4}}, upText:'32 Block, +14', artFrom:'perfectform'},
  gendurance:    {name:"Gladiator's Endurance", rarity:'rare', cost:2, type:'buff', buff:{key:'glEndure', n:3}, buffText:'Whenever you take damage while you have Block, gain 3 Block at the start of your next turn.', up:{buffN:2}, upText:'5 Block'},
  gcrushcounter: {name:'Crushing Counter',    rarity:'rare', cost:3, type:'attack', dmg:15, kx:{blockAddPct:50}, up:{dmg:5, kx:{blockAddPct:25}}, upText:'20, 75%', artFrom:'crush'},
  gadapt:        {name:'Battle Adaptation',   rarity:'rare', cost:2, type:'skill', kx:{adapt:1, adaptDmg:6, adaptBlk:20}, up:{kx:{adapt:1, adaptDmg:3, adaptBlk:6}}, upText:'+9 or 26 Block', artFrom:'netandtrident'},
  gshieldexpl:   {name:'Shield Explosion',    rarity:'rare', cost:3, type:'attack', kx:{blockDmgPct:125, eatBlock:1}, up:{kx:{blockDmgPct:25}}, upText:'150%'},
  // Epic
  gcolosseum:    {name:'Colosseum Champion',  rarity:'epic', cost:3, type:'buff', buff:{key:'colChamp', n:1}, buffText:'Whenever you kill an enemy: gain 10 Block, your next damage card deals +10 damage.', buffTextUp:'Whenever you kill an enemy: gain <b class="up">15</b> Block, your next damage card deals <b class="up">+15</b> damage.', up:{buffN:1}, upText:'15 Block, +15', artFrom:'emperorfavor'},
  gendlessduel:  {name:'Endless Duel',        rarity:'epic', cost:3, type:'attack', dmg:12, hits:3, kx:{hasBlockAdd:3}, up:{dmg:4, kx:{hasBlockAdd:1}}, upText:'16 per hit, +4', artFrom:'whirlwind'},
  gunbchamp:     {name:'Unbreakable Champion',rarity:'epic', cost:3, type:'buff', buff:{key:'unbChamp', n:1}, buffText:'The first time each turn you fall below 50% HP: gain 20 Block and 1 Energy.', buffTextUp:'The first time each turn you fall below 50% HP: gain <b class="up">30</b> Block and <b class="up">2</b> Energy.', up:{buffN:1}, upText:'30 Block, 2 Energy', artFrom:'freedom'},
  gcrowdroar:    {name:"Crowd's Roar",        rarity:'epic', cost:3, type:'block', block:15, selfOnly:true, kx:{turnDmg:8, blk20Draw:2}, up:{block:5, kx:{turnDmg:4}}, upText:'+12, 20 Block', artFrom:'crowdroar'},
  ggrandcounter: {name:'Grand Counter',       rarity:'epic', cost:3, type:'attack', dmg:20, kx:{critIfBlock:1, blockAddPct:50}, up:{dmg:5, kx:{blockAddPct:25}}, upText:'25, 75%', artFrom:'cleave'},
  garenaexec:    {name:'Arena Execution',     rarity:'epic', cost:3, type:'attack', dmg:30, kx:{execPct:40, execBonus:50, critIfBlock:15}, up:{dmg:8, kx:{execBonus:25}}, upText:'38, +75%', artFrom:'brutalswing'},
  gmaster:       {name:'Master of Combat',    rarity:'epic', cost:3, type:'buff', buff:{key:'moc', n:3}, buffText:'Every third Attack you play gains Crit and +10 damage.', buffTextUp:'Every <b class="up">second</b> Attack you play gains Crit and +10 damage.', up:{buffN:-1}, upText:'Every second', artFrom:'battlefury'},
  gbarrage:      {name:'Shieldstrike Barrage',rarity:'epic', cost:4, type:'attack', aoe:true, kx:{blockDmgPct:100}, up:{kx:{blockDmgPct:25}}, upText:'125%'},
  gcounterhit:   {name:'Counterhit',          rarity:'epic', cost:3, type:'buff', buff:{key:'counterhit', n:100}, buffNoCap:true, buffText:'Whenever you are attacked and still have Block after the hit, deal damage equal to your remaining Block back to the attacker.', buffTextUp:'Whenever you are attacked and still have Block after the hit, deal damage equal to <b class="up">150%</b> of your remaining Block back to the attacker.', up:{buffN:50}, upText:'150%'},
  // Legendary
  gking:         {name:'King of the Arena',   rarity:'legendary', cost:4, type:'buff', buff:{key:'kingArena', n:1}, buffText:'Whenever you gain Block, your next damage card gains +2 damage. Whenever you deal Attack damage, gain 3 Block. Whenever you kill an enemy, gain 1 Energy.', buffTextUp:'Whenever you gain Block, your next damage card gains <b class="up">+3</b> damage. Whenever you deal Attack damage, gain <b class="up">5</b> Block. Whenever you kill an enemy, gain <b class="up">2</b> Energy.', up:{buffN:1}, upText:'+3, 5 Block, 2 Energy'},
  gshowdown:     {name:'Final Showdown',      rarity:'legendary', cost:4, type:'attack', dmg:40, kx:{critIfBlock:15, lo50Pct:50}, up:{dmg:10, kx:{lo50Pct:25}}, upText:'50, +75%', artFrom:'strike'},
  gpeople:       {name:"The People's Champion", rarity:'legendary', cost:4, type:'block', block:35, selfOnly:true, kx:{nextDmg:10, nextUses:3, nextKillDraw:2}, up:{block:10, kx:{nextDmg:4}}, upText:'45 Block, +14'},
  gaegiscata:    {name:'Aegis Cataclysm',     rarity:'legendary', cost:3, type:'attack', aoe:true, kx:{blockDmgPct:125, eatBlock:1}, up:{kx:{blockDmgPct:50}}, upText:'175%'},
  gtitanstrike:  {name:"Titan's Shieldstrike",rarity:'legendary', cost:2, type:'attack', atk:'front', kx:{blockDmgPct:175}, up:{kx:{blockDmgPct:50}}, upText:'225%'},
}, 'gladiator');
SPECS.knight.find(x => x.id === 'gladiator').starter = ['gcounterattack','gcounterattack','gcounterattack','gshieldup','gshieldup','gchallcrowd','gquickjab','gdefstance','gshieldbash','gcrowdfav'];
SPECS.knight.find(x => x.id === 'gladiator').desc = 'A balanced arena fighter: he stacks Block and turns it into damage – counters, Shieldstrikes and Crits when his guard is up.';
/* ---------- Mechanik ---------- */
function glPre(h, c, s, d, target, K){
  const x = s.kx || {};
  K.opt = S.playOpt || null;
  if(x.lo50Block && krLo(h, 50)) s.block += x.lo50Block;
  if(x.eat5 && h.block >= 5){ h.block -= 5; K.eat5 = x.eat5; if(!PREVIEW){ floatText(h, '−5 Block', 'blk'); updateUnit(h); } }
  if(K.atk){
    if(h.status.veteran && !(h.kxTurn = h.kxTurn || {}).vet){ h.kxTurn.vet = 1; K.vet = h.status.veteran; }
    if(h.status.moc){ h.kxMoc = (h.kxMoc || 0) + 1; if(h.kxMoc >= h.status.moc){ h.kxMoc = 0; K.moc = true; } if(!PREVIEW) updateUnit(h); }
  }
}
function glHit(h, s, t, K, amount){
  const x = s.kx || {};
  if(x.hasBlockAdd && h.block > 0) amount += x.hasBlockAdd;
  if(x.hadBlockAdd && K.blk0 > 0) amount += x.hadBlockAdd;
  if(x.tgtLo30Add && krPct(t) < 30) amount += x.tgtLo30Add;
  if(x.blk8Bonus && K.blk0 >= 8) amount += x.blk8Bonus;
  if(x.blockAddPct && h.block > 0) amount += Math.round(h.block * x.blockAddPct / 100);
  if(K.eat5 && !K.eat5Used){ amount += K.eat5; K.eat5Used = true; }
  if(K.vet && !K.vetUsed){ amount += K.vet; K.vetUsed = true; }
  if(K.moc) amount += 10 * Math.max(1, bcp(h, 'moc'));
  if(x.blk15Pct && K.blk0 >= 15) amount = Math.round(amount * (1 + x.blk15Pct / 100));
  return amount;
}
const glCrit = (h, s, t, K) => { const x = s.kx || {}; return !!(K.moc || K.critNext || (x.critIfBlock && h.block >= x.critIfBlock) || (x.critIfLo && krLo(h, x.critIfLo))); };
async function glPost(h, c, s, d, K){
  const x = s.kx || {}, last = () => (h.kxNext || [])[h.kxNext.length - 1];
  if(x.blk8Block && K.blk0 >= 8) gainBlock(h, x.blk8Block, true);
  if(x.healSelf && !h.dead) heal(h, x.healSelf + (K.blk0 > 0 ? x.healBlk || 0 : 0));
  if(x.arenaGuard) h.status.arenaGuard = Math.max(h.status.arenaGuard || 0, x.arenaGuard);
  if(x.arenaDom) h.status.arenaDom = Math.max(h.status.arenaDom || 0, x.arenaDom);
  if(x.blkReq && K.blk0 >= x.blkReq){ h.manaTurn = (h.manaTurn || 0) + x.blkE; h.energy = Math.min(MAX_SAVED_ENERGY, h.energy + x.blkE); if(!PREVIEW) floatText(h, `+${x.blkE} Energy`, 'blk'); if(x.blkDraw) drawCards(h, x.blkDraw); }
  if(x.blk20Draw && h.block >= 20) drawCards(h, x.blk20Draw);
  const L = last();
  if(x.nextDmg && L){ if(x.nextKillDraw) L.killDraw = x.nextKillDraw; if(x.nextKillGold) L.killGold = x.nextKillGold; if(x.nextHitDraw) L.hitDraw = x.nextHitDraw; if(x.nextNeedBlock) L.needBlock = true; if(x.nextCritBlk && h.block >= x.nextCritBlk) L.crit = true; krSyncNext(h); }
  if(x.nextPierce) krNext(h, {pierce:true, uses:x.nextPierce, turn:true});
  if(x.adapt){ if(K.opt === 'gDef') gainBlock(h, x.adaptBlk, true); else krNext(h, {dmg:x.adaptDmg, uses:2}); }
  if(K.killDrawObjs && K.killed) for(const n of K.killDrawObjs) if(!n.kdUsed){ n.kdUsed = true; if(n.killDraw) drawCards(h, n.killDraw); if(n.killGold){ h.gold += n.killGold; if(!PREVIEW) floatText(h, `+${n.killGold} Gold`, 'heal-f'); } }
  if(K.hitDraw && K.dealt > 0) drawCards(h, K.hitDraw);
  if(h.status.kingArena && K.atk && K.dealt > 0) gainBlock(h, (h.status.kingArena >= 2 ? 5 : 3) * bcp(h, 'kingArena'));
  if(x.endTurn) K.endTurn = true;
}
function glOnKill(h){
  if(h.status.colChamp){ const up = h.status.colChamp >= 2, c = bcp(h, 'colChamp'); gainBlock(h, (up ? 15 : 10) * c); h.kxRage = (h.kxRage || 0) + (up ? 15 : 10) * c; krSyncNext(h); }
  if(h.status.kingArena){ const n = (h.status.kingArena >= 2 ? 2 : 1) * bcp(h, 'kingArena'); h.energy = Math.min(MAX_SAVED_ENERGY, h.energy + n); if(!PREVIEW) floatText(h, `+${n} Energy`, 'blk'); }
}
function glBlockAfter(u, amount){
  const r = (u.status.ironGlad || 0) + (u.status.kingArena ? (u.status.kingArena >= 2 ? 3 : 2) * bcp(u, 'kingArena') : 0);
  if(r){ u.kxRage = (u.kxRage || 0) + r; krSyncNext(u); }
}
function glOnHit(h, e, b0){
  if(h.dead) return;
  if(h.status.arenaGuard){ const n = h.status.arenaGuard; delete h.status.arenaGuard; gainBlock(h, n); }
  if(h.status.arenaDom && !(h.kxTurn = h.kxTurn || {}).dom){ h.kxTurn.dom = 1; const n = h.status.arenaDom; h.energy = Math.min(MAX_SAVED_ENERGY, h.energy + n); if(!PREVIEW) floatText(h, `Arena Dominance +${n} Energy`, 'blk'); }
  if(h.status.glEndure && b0 > 0) h.kxEndure = (h.kxEndure || 0) + h.status.glEndure;
  if(h.status.counterhit && h.block > 0 && e && !e.dead && e.hp > 0){
    const v = Math.round(h.block * h.status.counterhit / 100);
    if(!PREVIEW) try { glCounterhitFx(h, e); } catch(er){}
    const a0 = S.actor; S.actor = h; c3CrRun(c3CrGet(h, 'counterhit'), () => dealDamage(e, v)); S.actor = a0;
    if(e.hp <= 0){ killEnemy(e); glOnKill(h); }
  }
}
function glTurnStart(h){
  delete h.status.arenaGuard; delete h.status.arenaDom;
  if(h.kxEndure && !h.dead){ const n = h.kxEndure; h.kxEndure = 0; gainBlock(h, n); }
}
function glHpCross(h, p0, p1){
  if(h.status.unbChamp && p0 >= 50 && p1 < 50 && !(h.kxTurn = h.kxTurn || {}).unbc){ h.kxTurn.unbc = 1; const up = h.status.unbChamp >= 2, c = bcp(h, 'unbChamp'); if(!PREVIEW) floatText(h, 'Unbreakable Champion!', 'crit-f'); gainBlock(h, (up ? 30 : 20) * c); h.energy = Math.min(MAX_SAVED_ENERGY, h.energy + (up ? 2 : 1) * c); }
}
/* ---------- Kartentext ---------- */
function glDescPre(c, s, d, L){
  const x = s.kx || {};
  if(x.blockDmgPct) L.push(`${x.eatBlock ? 'Consume all your Block. ' : ''}Deal damage equal to <b${x.blockDmgPct > ((d.kx || {}).blockDmgPct || 0) ? ' class="up"' : ''}>${x.blockDmgPct}%</b> of your ${x.eatBlock ? 'consumed' : 'current'} Block${s.aoe ? ' to ALL enemies' : ''}.${x.eatBlock ? '' : ' Does not consume Block.'}`);
}
function glDescPost(c, s, d, L){
  const x = s.kx || {}, b = k => (d.kx || {})[k] || 0, v = k => `<b${(x[k] || 0) > b(k) ? ' class="up"' : ''}>${x[k]}</b>`;
  const H = CND_CTX && CND_CTX.live ? CND_CTX.h : null, blk = H ? H.block : 0;
  if(x.hasBlockAdd) L.push(cnd(blk > 0, `If you have Block: +${v('hasBlockAdd')} damage${s.hits > 1 ? ' per hit' : ''}.`));
  if(x.hadBlockAdd) L.push(cnd(blk > 0, `If you had Block before playing this: +${v('hadBlockAdd')} damage.`));
  if(x.tgtLo30Add) L.push(cnd(!!H && alive().some(e => krPct(e) < 30), `If the target is below 30% HP: +${v('tgtLo30Add')} damage.`));
  if(x.blk8Bonus) L.push(cnd(blk >= 8, `If you have at least 8 Block: +${v('blk8Bonus')} damage and gain ${v('blk8Block')} Block.`));
  if(x.blockAddPct) L.push(cnd(blk > 0, `If you have Block: +${v('blockAddPct')}% of your Block as damage.`));
  if(x.eat5) L.push(cnd(blk >= 5, `If you have at least 5 Block: consume 5 Block and deal +${v('eat5')} damage.`));
  if(x.blk15Pct) L.push(cnd(blk >= 15, `If you have at least 15 Block: +${v('blk15Pct')}% damage.`));
  if(x.critIfBlock) L.push(cnd(x.critIfBlock <= 1 ? blk > 0 : blk >= x.critIfBlock, x.critIfBlock <= 1 ? 'Crits when you have Block.' : `Crits when you have at least <b${x.critIfBlock < b('critIfBlock') ? ' class="up"' : ''}>${x.critIfBlock}</b> Block.`));
  if(x.critIfLo) L.push(cnd(!!H && krLo(H, x.critIfLo), `Crits when you are below <b${x.critIfLo > b('critIfLo') ? ' class="up"' : ''}>${x.critIfLo}%</b> HP.`));
  if(x.lo50Block) L.push(cnd(!!H && krLo(H, 50), `Below 50% HP: gain ${v('lo50Block')} more Block.`));
  if(x.arenaGuard) L.push(`If an enemy attacks you before your next turn: gain ${v('arenaGuard')} more Block.`);
  if(x.arenaDom) L.push(`The first time an enemy attacks you each turn: gain ${v('arenaDom')} Energy.`);
  if(x.blkReq) L.push(cnd(blk >= x.blkReq, `If you have at least <b${x.blkReq < b('blkReq') ? ' class="up"' : ''}>${x.blkReq}</b> Block: gain ${v('blkE')} Energy${x.blkDraw ? ' and draw 1 card' : ''}.`));
  if(x.blk20Draw) L.push(cnd(!!H && blk + (s.block || 0) >= 20, `If you then have at least 20 Block: draw ${x.blk20Draw} cards.`));
  if(x.nextKillGold) L.push(cnd(false, `If ${x.nextUses > 1 ? 'one of them' : 'it'} kills an enemy: gain ${v('nextKillGold')} Gold.`));
  if(x.nextKillDraw) L.push(cnd(false, `If ${x.nextUses > 1 ? 'one of them' : 'it'} kills an enemy: draw ${v('nextKillDraw')} card${x.nextKillDraw > 1 ? 's' : ''}.`));
  if(x.nextHitDraw) L.push('If the first one hits: draw 1 card.');
  if(x.nextNeedBlock) L.push('Only if you still have Block when you play that Attack.');
  if(x.nextCritBlk) L.push(cnd(blk >= x.nextCritBlk, `If you have at least <b${x.nextCritBlk < b('nextCritBlk') ? ' class="up"' : ''}>${x.nextCritBlk}</b> Block: it also gains <b>Crit</b>.`));
  if(x.nextPierce) L.push(`Your next ${x.nextPierce > 1 ? `<b class="up">${x.nextPierce}</b> Attacks` : 'Attack'} this turn ${x.nextPierce > 1 ? 'ignore' : 'ignores'} enemy Block.`);
  if(x.healSelf) L.push(`Heal ${v('healSelf')} HP, or <b>${x.healSelf + x.healBlk}</b> if you have Block.`);
  if(x.adapt) L.push(`Choose one: your next 2 damage cards deal +${v('adaptDmg')} damage, or gain ${v('adaptBlk')} Block.`);
  if(x.endTurn) L.push('<b>End your turn.</b>');
}
function glKeywords(c, s, d, add){
  const x = s.kx || {};
  if(x.critIfBlock || x.critIfLo || x.nextCritBlk || (s.buff && s.buff.key === 'moc')) add('Crit');
  if(x.blockDmgPct || x.hasBlockAdd || x.blk8Bonus || x.blockAddPct || x.eat5 || x.blk15Pct) add('Block');
  if(x.taunt) add('Taunt');
}
function glCounterhitFx(h, e){
  if(gxOff() || !h.el || !e.el) return;
  const sh = '<svg viewBox="-20 -24 40 48" width="40" height="48"><path d="M0 -22 L18 -15 V0 Q18 15 0 22 Q-18 15 -18 0 V-15Z" fill="#4a90e2" stroke="#0a2a4a" stroke-width="2.2"/><path d="M-8 6 L8 -6 M2 -8 L8 -6 L6 0" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  AX.icon(h, sh, [{transform:'scale(.5)', opacity:0}, {transform:'scale(1.15)', opacity:1, offset:.3}, {transform:'scale(1)', opacity:0}], 520, {z:27});
  AX.streak(h, e, '', {h:5, dur:300, c:'#8ac8ff', delay:120});
  AX.flash(e, '#8ac8ff', {delay:260, b:1.3}); AX.knock(e, 8, {delay:260});
}

/* Battle Adaptation: Gem-Werte (Damage -> Schadensbonus, Protection -> Block) */
GEM_FLEX.dmg.fields.push('adaptDmg'); GEM_FLEX.blk.fields.push('adaptBlk');
