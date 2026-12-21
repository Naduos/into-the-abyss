/* === KRIEGER-NEUAUFLAGE START === */
/* =====================================================================
   KRIEGER-NEUAUFLAGE (29.11.2026): alle alten Krieger-Karten (allgemein, Barbar, Gladiator, Paladin) entfernt.
   Neu: 9 allgemeine Warrior-Karten + Barbar (50 Karten, Passiv Bloodied Fury, Bleed, Lifesteal, War Cry, Bloodied).
   Gladiator und Paladin folgen; bis dahin spielen sie mit den allgemeinen Karten.
   Funktionen mit Präfix kr.
   ===================================================================== */
const KR_OLD_ART = {};                                                   // alte Bilder (werden für neue Karten wiederverwendet)
for(const k of Object.keys(CARDS)) if(CARDS[k].char === 'knight'){ if(CARD_ART[k]) KR_OLD_ART[k] = CARD_ART[k]; else if(CARDS[k].art) KR_OLD_ART[k] = CARDS[k].art; delete CARDS[k]; }
for(const k of ['heavyblow','crush','rampage','strike','defend']) if(KR_OLD_ART[k] && CARD_ART[k]) delete CARD_ART[k];
function krAdd(cards, spec){
  for(const k in cards){
    if(CARDS[k]) console.warn('duplicate card key', k);
    const d = cards[k]; d.char = 'knight'; d.kr = true; d.costConverted = true; if(spec && !d.spec) d.spec = spec;
    if(d.artFrom){ const a = KR_OLD_ART[d.artFrom]; if(typeof a === 'string') CARD_ART[k] = a; else if(typeof a === 'function') d.art = a; delete d.artFrom; }
    if(!d.art) d.art = () => SVG['card_' + k] || SVG.sword(.9);
    CARDS[k] = d;
  }
}
/* ---------- Allgemeine Warrior-Karten (alle Krieger) ---------- */
krAdd({
  heavystrike:  {name:'Heavy Strike',      rarity:'common',   cost:1, type:'attack', dmg:8, up:{dmg:4}, upText:'12 damage', artFrom:'heavyblow'},
  braceyourself:{name:'Brace Yourself',    rarity:'common',   cost:2, type:'block', block:10, selfOnly:true, up:{block:4}, upText:'14 Block', artFrom:'brace'},
  battlerhythm: {name:'Battle Rhythm',     rarity:'common',   cost:1, type:'skill', kx:{nextDmg:5, nextTurn:1}, up:{kx:{nextDmg:5}}, upText:'+10 damage', artFrom:'twin'},
  wsecondwind:  {name:'Second Wind',       rarity:'common',   cost:1, type:'skill', heal:5, selfOnly:true, up:{heal:3}, upText:'Heal 8 HP', artFrom:'mending'},
  cleavingblow: {name:'Cleaving Blow',     rarity:'uncommon', cost:2, type:'attack', dmg:12, kx:{blockBonus:8}, up:{dmg:4, kx:{blockBonus:2}}, upText:'16 damage, bonus +10', artFrom:'sunder'},
  unyielding:   {name:'Unyielding Stance', rarity:'uncommon', cost:2, type:'block', block:16, selfOnly:true, kx:{nextDmg:4, nextTurn:1}, up:{block:6, kx:{nextDmg:2}}, upText:'22 Block, +6 damage', artFrom:'ironwall'},
  wadrenaline:  {name:'Adrenaline Rush',   rarity:'uncommon', cost:1, type:'skill', energy:1, kx:{fade:1}, up:{energy:1}, upText:'Gain 2 Energy', artFrom:'sundering'},
  wexecute:     {name:'Finishing Blow',     rarity:'rare',     cost:3, type:'attack', dmg:20, kx:{execPct:30, execBonus:50}, up:{dmg:6, kx:{execPct:20}}, upText:'26 damage, below 50%', artFrom:'judgment'},
  indomitable:  {name:'Indomitable',       rarity:'rare',     cost:3, type:'block', block:25, selfOnly:true, kx:{cleanse:1}, up:{block:10, kx:{cleanse:1}}, upText:'35 Block, 2 stacks', artFrom:'ironwill'},
});
/* ---------- Barbar ---------- */
krAdd({
  // Common
  axecleave:    {name:'Axe Cleave',        rarity:'common', cost:1, type:'attack', atk:'front', dmg:9, up:{dmg:4}, upText:'13 damage'},
  recklessswing:{name:'Reckless Swing',    rarity:'common', cost:1, type:'attack', atk:'front', selfDmg:4, dmg:14, up:{selfDmg:-1, dmg:6}, upText:'Lose 3 HP, 20 damage'},
  bloodrush:    {name:'Blood Rush',        rarity:'common', cost:1, type:'skill', selfDmg:5, energy:1, up:{energy:1}, upText:'Gain 2 Energy'},
  savageroar:   {name:'Savage Roar',       rarity:'common', cost:1, type:'skill', kx:{warcry:1, shake:2, nextDmg:3}, up:{kx:{shake:1, nextDmg:2}}, upText:'3 less, +5 damage', artFrom:'bloodroar'},
  deepwound:    {name:'Deep Wound',        rarity:'common', cost:1, type:'attack', atk:'front', dmg:7, kx:{bleed:4}, up:{dmg:3, kx:{bleed:2}}, upText:'10 damage, Bleed 6', artFrom:'savage'},
  bloodfeast:   {name:'Blood Feast',       rarity:'common', cost:1, type:'skill', heal:5, selfOnly:true, kx:{lo50Heal:3}, up:{heal:3, kx:{lo50Heal:1}}, upText:'Heal 8, or 12', artFrom:'meatshank'},
  wildcharge:   {name:'Wild Charge',       rarity:'common', cost:1, type:'attack', atk:'front', dmg:9, kx:{lo50Dmg:7}, up:{dmg:3, kx:{lo50Dmg:3}}, upText:'12 damage, +10', artFrom:'rampcharge'},
  bwarcry:      {name:'War Cry',           rarity:'common', cost:1, type:'skill', kx:{warcry:1, nextDmg:4, nextUses:2, nextTurn:1}, up:{kx:{nextDmg:2}}, upText:'+6 damage', artFrom:'warcry'},
  bloodletting: {name:'Bloodletting',      rarity:'common', cost:1, type:'skill', selfOnly:true, selfDmg:4, energy:1, kx:{selfBleed:4}, up:{selfDmg:-1, energy:1, kx:{selfBleed:1}}, upText:'Lose 3 HP, Bleed 5, 2 Energy'},
  bloodiedadv:  {name:'Bloodied Advance',  rarity:'common', cost:1, type:'attack', dmg:7, kx:{pull:1, lo50Dmg:5, lo25Ls:25}, up:{dmg:3, kx:{lo50Dmg:1, lo25Ls:15}}, upText:'10/16 damage, Lifesteal 40%', artFrom:'shoulder'},
  // Uncommon
  bloodletter:  {name:'Bloodletter',       rarity:'uncommon', cost:2, type:'attack', atk:'front', dmg:16, kx:{bleed:6, lo50Bleed:3}, up:{dmg:5, kx:{bleed:2}}, upText:'21 damage, Bleed 8/11', artFrom:'rendsweep'},
  unrelenting:  {name:'Unrelenting Rage',  rarity:'uncommon', cost:2, type:'buff', buff:{key:'unrelent', n:2}, buffText:'Whenever you lose HP, your next damage card gains +2 damage.', up:{buffN:1}, upText:'+3 damage', artFrom:'warlordfury'},
  berserkcharge:{name:"Berserker's Charge",rarity:'uncommon', cost:2, type:'attack', atk:'front', selfDmg:6, dmg:22, up:{selfDmg:-2, dmg:7}, upText:'Lose 4 HP, 29 damage', artFrom:'gore'},
  intimidating: {name:'Intimidating Presence', rarity:'uncommon', cost:2, type:'skill', weakAll:2, kx:{warcry:1, lo50WeakAll:1}, up:{weakAll:1}, upText:'Weak 3, or 4', artFrom:'intimidate'},
  bbloodpact:   {name:'Blood Pact',        rarity:'uncommon', cost:1, type:'skill', selfDmg:8, draw:2, up:{selfDmg:-3, draw:1}, upText:'Lose 5 HP, draw 3', artFrom:'bloodpact'},
  bonecrusher:  {name:'Bone Crusher',      rarity:'uncommon', cost:2, type:'attack', atk:'front', dmg:20, kx:{debuffBonus:8}, up:{dmg:6, kx:{debuffBonus:2}}, upText:'26 damage, bonus +10', artFrom:'skullbash'},
  blaststand:   {name:'Last Stand',        rarity:'uncommon', cost:2, type:'skill', kx:{lsLowE:3, lsHp:5, lsE:1}, up:{kx:{lsLowE:1, lsHp:-2, lsE:1}}, upText:'4 Energy / lose 3, gain 2', artFrom:'laststand'},
  bloodrecovery:{name:'Blood Recovery',    rarity:'uncommon', cost:2, type:'skill', heal:12, selfOnly:true, kx:{lo25Heal:6}, up:{heal:4, kx:{lo25Heal:2}}, upText:'Heal 16 or 24', artFrom:'gnawbone'},
  brutaldrag:   {name:'Brutal Drag',       rarity:'uncommon', cost:2, type:'attack', dmg:13, vuln:1, kx:{pull:1}, up:{dmg:5, vuln:1}, upText:'18 damage, Vulnerable 2'},
  bloodforblood:{name:'Blood for Blood',   rarity:'uncommon', cost:1, type:'skill', selfOnly:true, draw:2, kx:{selfBleed:6, nextLs:33, lo50Energy:1}, up:{draw:1, kx:{selfBleed:2, nextLs:17, lo50Energy:1}}, upText:'Bleed 8, draw 3, 50%, 2 Energy'},
  // Rare
  execaxe:      {name:"Executioner's Axe", rarity:'rare', cost:3, type:'attack', atk:'front', dmg:27, kx:{critBelow:40}, up:{dmg:8, kx:{critBelow:10}}, upText:'35 damage, Crit below 50%', artFrom:'executioner'},
  bloodrage:    {name:'Blood Rage',        rarity:'rare', cost:2, type:'buff', buff:{key:'bloodrage', n:5}, buffText:'Below 50% HP, all your damage cards gain +5 damage.', up:{buffN:2}, upText:'+7 damage', artFrom:'bloodavatar'},
  brampage:     {name:'Rampage',           rarity:'rare', cost:3, type:'attack', atk:'front', dmg:7, hits:3, kx:{lo50Dmg:3}, up:{dmg:2, kx:{lo50Dmg:1}}, upText:'9 per hit, +4', artFrom:'rampage'},
  bbloodlust:   {name:'Bloodlust',         rarity:'rare', cost:2, type:'skill', selfDmg:10, energy:3, kx:{nextPct:50}, up:{selfDmg:-4, kx:{nextPct:25}}, upText:'Lose 6 HP, +75%'},
  fearless:     {name:'Fearless',          rarity:'rare', cost:2, type:'skill', kx:{warcry:1, fear:30, lo50Next:5}, up:{kx:{fear:10, lo50Next:3}}, upText:'40% less, +8 damage', artFrom:'warpaint'},
  carnage:      {name:'Carnage',           rarity:'rare', cost:3, type:'attack', atk:'front', dmg:24, kx:{lostPct:50}, up:{dmg:6, kx:{lostPct:25}}, upText:'30 damage, +75%', artFrom:'decapitate'},
  transfusion:  {name:'Blood Transfusion', rarity:'rare', cost:2, type:'skill', heal:16, selfOnly:true, kx:{lo25Heal:9, lo25Cleanse:1}, up:{heal:4, kx:{lo25Heal:3}}, upText:'Heal 20 or 32'},
  bunstoppable: {name:'Unstoppable',       rarity:'rare', cost:3, type:'buff', buff:{key:'unstop', n:1}, buffText:'The first time each turn you fall below 25% HP: gain 1 Energy, your next damage card gains +8 damage.', buffTextUp:'The first time each turn you fall below 25% HP: gain <b class="up">2</b> Energy, your next damage card gains <b class="up">+12</b> damage.', up:{buffN:1}, upText:'2 Energy, +12 damage', artFrom:'unstoppable'},
  crazedcharge: {name:'Blood-Crazed Charge', rarity:'rare', cost:3, type:'attack', selfDmg:8, dmg:24, kx:{pull:1, ls:10}, up:{selfDmg:-3, dmg:8}, upText:'Lose 5 HP, 32 damage'},
  ruinouscleave:{name:'Ruinous Cleave',    rarity:'rare', cost:3, type:'attack', atk:'front', dmg:20, kx:{consumeBleed:2, ls:50}, up:{dmg:6, kx:{consumeBleed:1, ls:25}}, upText:'26 damage, +3 per Bleed, 75%', artFrom:'skullsplit'},
  // Epic
  mountainsplit:{name:'Mountain Splitter', rarity:'epic', cost:4, type:'attack', atk:'front', dmg:38, kx:{lo50Pct:50}, up:{dmg:10, kx:{lo50Pct:25}}, upText:'48 damage, +75%'},
  endlessfury:  {name:'Endless Fury',      rarity:'epic', cost:3, type:'buff', buff:{key:'endlessfury', n:3}, buffText:'Every time you lose HP, your next damage card gains +3 damage. The first time each turn you fall below 25% HP: gain 1 Energy.', up:{buffN:1}, upText:'+4 damage'},
  bloodstorm:   {name:'Bloodstorm',        rarity:'epic', cost:3, type:'attack', atk:'front', dmg:5, hits:4, up:{dmg:2}, upText:'7 per hit', artFrom:'axethrow'},
  berserkheart: {name:"Berserker's Heart", rarity:'epic', cost:3, type:'buff', buff:{key:'bheart', n:1}, buffText:'Below 50% HP: gain 1 Energy at the start of each turn.', up:{buffN:1}, upText:'2 Energy', artFrom:'bloodlust'},
  rupture:      {name:'Rupture',           rarity:'epic', cost:3, type:'attack', atk:'front', selfDmg:10, dmg:32, kx:{bleed:8}, up:{selfDmg:-4, dmg:10, kx:{bleed:4}}, upText:'Lose 6 HP, 42 damage, Bleed 12'},
  warpath:      {name:'Warpath',           rarity:'epic', cost:2, type:'skill', selfDmg:5, kx:{warcry:1, turnDmg:8, lo50Draw:2}, up:{selfDmg:-2, kx:{turnDmg:4}}, upText:'+12 damage, lose 3 HP', artFrom:'warbanner'},
  bloodreaper:  {name:'Blood Reaper',      rarity:'epic', cost:3, type:'attack', atk:'front', dmg:32, kx:{ls:25}, up:{dmg:10, kx:{ls:8}}, upText:'42 damage, 33%'},
  soakedfrenzy: {name:'Blood-Soaked Frenzy', rarity:'epic', cost:3, type:'buff', buff:{key:'soaked', n:4}, buffText:'Whenever you apply Bleed to yourself, your next damage card gains +4 damage per stack.', up:{buffN:1}, upText:'+5 per stack', artFrom:'bloodfrenzy'},
  butchermarch: {name:"Butcher's March",   rarity:'epic', cost:3, type:'attack', dmg:14, hits:2, kx:{pull:1, killHeal:10}, up:{dmg:4, kx:{killHeal:5}}, upText:'18 per hit, heal 15'},
  reclaimblood: {name:'Reclaim the Blood', rarity:'epic', cost:2, type:'skill', selfOnly:true, kx:{reclaim:3, reclaimE:5}, up:{kx:{reclaim:1, reclaimE:-1}}, upText:'4 HP per Bleed, 1 Energy per 4'},
  ironless:     {name:'Ironless Berserker',rarity:'epic', cost:3, type:'buff', buff:{key:'ironless', n:25}, buffText:'You can no longer gain Block. Instead you take 25% less damage from everything, including your own HP loss.', up:{buffN:10}, upText:'35%', artFrom:'toughhide'},
  unquenchable: {name:'Unquenchable Blood',rarity:'epic', cost:3, type:'buff', buff:{key:'unquench', n:50}, buffText:'You can no longer be healed by allies. Your own healing (also Lifesteal) is increased by 50%.', up:{buffN:25}, upText:'+75%'},
  reservoir:    {name:'Blood Reservoir',   rarity:'epic', cost:4, type:'skill', selfOnly:true, kx:{resCut:25, resConv:100}, up:{kx:{resCut:-10, resConv:50}}, upText:'Max HP cut only 15%, +50% Block'},
  // Legendary
  worldbreaker: {name:'Worldbreaker',      rarity:'legendary', cost:5, type:'attack', atk:'front', dmg:55, kx:{lo50Pct:50}, up:{dmg:15, kx:{lo50Pct:25}}, upText:'70 damage, +75%'},
  unbound:      {name:'Unbound Berserker', rarity:'legendary', cost:4, type:'buff', buff:{key:'unbound', n:1}, buffText:'Below 50% HP, your damage cards deal +25% damage. Below 25% HP, +50% instead.', buffTextUp:'Below 50% HP, your damage cards deal <b class="up">+40%</b> damage. Below 25% HP, <b class="up">+75%</b> instead.', up:{buffN:1}, upText:'+40% / +75%'},
  feastofblood: {name:'Feast of Blood',    rarity:'legendary', cost:4, type:'skill', heal:35, selfOnly:true, kx:{feastPer:2}, up:{heal:10, kx:{feastPer:1}}, upText:'Heal 45, +3 per 10 HP', artFrom:'feast'},
  apocalypse:   {name:'Apocalypse',        rarity:'legendary', cost:4, type:'attack', atk:'front', selfDmg:20, dmg:24, hits:2, up:{selfDmg:-10, dmg:8}, upText:'Lose 10 HP, 2 × 32', artFrom:'ragnarok'},
  avatarrage:   {name:'Avatar of Rage',    rarity:'legendary', cost:4, type:'buff', buff:{key:'avatarRage', n:3}, buffText:'HP thresholds 85%, 60%, 35%. Damage cards +3 damage per threshold you are below. First time each turn below 25% HP: heal 10.',
                  buffTextUp:'HP thresholds <b class="up">90%, 65%, 40%</b>. Damage cards <b class="up">+4</b> damage per threshold you are below. First time each turn below 25% HP: heal <b class="up">15</b>.', up:{buffN:1}, upText:'90/65/40, +4, heal 15'},
  bloodapoc:    {name:'Blood Apocalypse',  rarity:'legendary', cost:4, type:'attack', selfDmg:15, dmg:40, kx:{pull:1, consumeBleed:3}, up:{selfDmg:-5, dmg:15, kx:{consumeBleed:1}}, upText:'Lose 10 HP, 55 damage, +4 per Bleed'},
  lastdrop:     {name:'The Last Drop',     rarity:'legendary', cost:4, type:'buff', buff:{key:'lastDrop', n:1}, buffText:'Once per turn, when you fall below 25% HP: remove all your Bleed, heal 15 HP and gain 2 Energy. Your damage cards gain Lifesteal 10%.',
                  buffTextUp:'Once per turn, when you fall below 25% HP: remove all your Bleed, heal <b class="up">25</b> HP and gain <b class="up">3</b> Energy. Your damage cards gain Lifesteal <b class="up">15%</b>.', up:{buffN:1}, upText:'Heal 25, 3 Energy, 15%'},
}, 'barbarian');

/* ---------- Startdecks (Gladiator/Paladin vorläufig mit allgemeinen Karten, bis ihre Karten kommen) ---------- */
{ const S_ = SPECS.knight, by = id => S_.find(x => x.id === id);
  const b = by('barbarian');
  b.desc = 'An aggressive front fighter who hurts himself on purpose to become ever more dangerous. His own HP are a resource: the closer he gets to death, the harder his huge two-handed axe hits.';
  b.passiveName = 'Bloodied Fury';
  b.passive = '<span class="krp"><b class="krhp t0">Below 75% HP</b>: +2 damage on all damage cards.</span><span class="krp"><b class="krhp t1">Below 50% HP</b>: +4 more.</span><span class="krp"><b class="krhp t2">Below 25% HP</b>: all his damage cards Crit.</span><span class="krp krsub">The bonuses stack.</span>';
  b.tag = 'Berserker';
  b.starter = ['axecleave','axecleave','axecleave','recklessswing','deepwound','bloodrush','savageroar','bloodfeast','braceyourself','braceyourself'];
  by('templar').starter = ['heavystrike','heavystrike','heavystrike','braceyourself','braceyourself','braceyourself','wsecondwind','battlerhythm','cleavingblow','unyielding'];
  by('gladiator').starter = ['heavystrike','heavystrike','heavystrike','braceyourself','braceyourself','braceyourself','battlerhythm','wadrenaline','cleavingblow','unyielding'];
  HEROES.knight.starter = by('templar').starter.slice();
}

/* ---------- Edelsteine des Barbaren ---------- */
GEM_TYPES.bleedgem = {name:'Bleed', spec:'barbarian', minTier:3, attackOnly:true, color:'#b0101e', adj:'Bleeding', fx:t => `Apply +${2 * (t - 1)} Bleed`};
GEM_TYPES.ragegem  = {name:'Rage',  spec:'barbarian', minTier:4, attackOnly:true, color:'#ff3a1a', adj:'Raging', fx:t => `+${t === 4 ? 6 : 9} damage per hit below 50% HP`};
GEM_TYPES.bloodgem = {name:'Blood', spec:'barbarian', minTier:5, attackOnly:true, color:'#7a0612', adj:'Bloodthirsty', fx:() => 'Lifesteal 10%'};
SPEC_GEMS.barbarian = ['bleedgem', 'ragegem', 'bloodgem']; SPEC_GEM.barbarian = 'bleedgem';
function krGem(s, type, t, f){
  if(type === 'bleedgem'){ s.kx = {...(s.kx || {})}; s.kx.bleed = (s.kx.bleed || 0) + 2 * (t - 1) * f; return true; }
  if(type === 'ragegem'){ s.kx = {...(s.kx || {})}; s.kx.lo50Dmg = (s.kx.lo50Dmg || 0) + (t === 4 ? 6 : 9) * f; return true; }
  if(type === 'bloodgem'){ s.kx = {...(s.kx || {})}; s.kx.ls = (s.kx.ls || 0) + 10 * f; return true; }
  return false;
}

/* ---------- Schwellen, Stufen ---------- */
const krPct = u => u.maxHp ? Math.max(0, u.hp) / u.maxHp * 100 : 100;
/* Avatar of Rage: Heilung bis zur untersten HP-Schwelle (35 % bzw. 40 %) */
function krAvHeal(h){ const T = krThr(h); return Math.max(0, Math.ceil(h.maxHp * T[T.length - 1] / 100) - h.hp); }
function krThr(h){ const a = h.status && h.status.avatarRage; return a ? (a >= 4 ? [90, 65, 40] : [85, 60, 35]) : [75, 50, 25]; }
function krStage(h){ if(!h || h.spec !== 'barbarian' || h.dead) return 0; const p = krPct(h); return krThr(h).filter(t => p < t).length; }
const krLo = (h, n) => !!h && krPct(h) < n;
function krPassiveDmg(h){                                               // Bloodied Fury (+ Avatar of Rage)
  const st = krStage(h); let v = 0;
  if(h.spec === 'barbarian'){ if(st >= 1) v += 2; if(st >= 2) v += 4; }
  if(h.status.avatarRage) v += h.status.avatarRage * st * bcp(h, 'avatarRage');
  return v;
}

/* ---------- Kampfbeginn/-ende, Zugbeginn ---------- */
function krFightStart(h){ dmFightStart(h); h.kxNext = []; h.kxRage = 0; h.kxTurnDmg = 0; h.kxLost = false; h.kxTurn = {}; if(h.kxResMax){ h.maxHp = h.kxResMax; delete h.kxResMax; } }
function krFightEnd(h){ if(h.kxResMax){ const lost = h.kxResMax - h.maxHp; h.maxHp = h.kxResMax; delete h.kxResMax; if(lost > 0) updateUnit(h); } h.kxNext = []; h.kxRage = 0; }
function krTurnStart(h){
  h.kxTurnDmg = 0; h.kxLost = false; h.kxTurn = {}; h.kxNext = (h.kxNext || []).filter(x => !x.turn); glTurnStart(h); dmTurnStart(h);
  if(h.status.bheart && krLo(h, 50) && !h.dead){ h.energy = Math.min(MAX_SAVED_ENERGY, h.energy + h.status.bheart); if(!PREVIEW) floatText(h, `Berserker's Heart +${h.status.bheart} Energy`, 'blk'); }
  krSyncNext(h);
}
function krSyncNext(h){                                                 // Anzeige: „Next damage card +X“ als Status
  if(!h || !h.status) return;
  const L = h.kxNext || [], dmg = L.reduce((t, x) => t + (x.dmg || 0), 0) + (h.kxRage || 0), pct = L.reduce((t, x) => t + (x.pct || 0), 0), ls = L.reduce((t, x) => t + (x.ls || 0), 0);
  if(dmg) h.status.krnext = dmg; else delete h.status.krnext;
  if(pct) h.status.krnextpct = pct; else delete h.status.krnextpct;
  if(ls) h.status.krnextls = ls; else delete h.status.krnextls;
  if(h.kxTurnDmg) h.status.krturn = h.kxTurnDmg; else delete h.status.krturn;
  const kg = L.reduce((t, x) => t + (x.killGold || 0), 0); if(kg) h.status.krkillgold = kg; else delete h.status.krkillgold;
  if(!PREVIEW) updateUnit(h);
}
function krNext(h, o){ (h.kxNext = h.kxNext || []).push(Object.assign({uses:1}, o)); krSyncNext(h); }

/* ---------- Bleed ---------- */
async function krBleedTick(){                                           // zu Rundenbeginn: Bleed schadet allen Betroffenen
  const L = [...living(), ...alive()].filter(u => (u.status.bleed || 0) > 0);
  if(!L.length) return;
  for(const u of L){
    if(u.dead) continue;
    const n = u.status.bleed;
    S.actor = u.hero ? null : (heroList().find(x => x.spec === 'barbarian' && !x.dead) || null); S.dotTick = true;
    if(!PREVIEW) krBleedFx(u, n);
    loseHP(u, n, 'bleed-f');
    S.dotTick = false; S.actor = null;
    if(u.status.bleed) { u.status.bleed--; if(!u.status.bleed) delete u.status.bleed; }
    updateUnit(u);
    if(!u.hero && u.hp <= 0) killEnemy(u);
    if(u.hero) checkHeroDeaths();
    await sleep(260);
  }
  for(const e of S.enemies) if(e.boss && !e.dead) await checkBossPhase(e);
}
function krBleedStop(t){                                                // Heilung stoppt Bleed
  if(!t.status || !t.status.bleed) return;
  delete t.status.bleed;
  if(!PREVIEW){ floatText(t, 'Bleeding stopped', 'heal-f'); try { krBleedStopFx(t); } catch(e){} }
}

/* ---------- HP-Änderungen: Schwellen, Buffs ---------- */
function krHp(t, before){
  if(!t || !t.hero || before === t.hp) return;
  const h = t, M = h.maxHp || 1, p0 = before / M * 100, p1 = h.hp / M * 100;
  if(h.hp < before){
    h.kxLost = true;
    const add = (h.status.unrelent || 0) + (h.status.endlessfury || 0);
    if(add && !h.dead){ h.kxRage = (h.kxRage || 0) + add; krSyncNext(h); }
    plHpCross(h, p0, p1); glHpCross(h, p0, p1);
    if(p0 >= 25 && p1 < 25 && h.hp > 0 && !h.dead){
      h.kxTurn = h.kxTurn || {};
      if(h.status.endlessfury && !h.kxTurn.efury){ h.kxTurn.efury = 1; const c = bcp(h, 'endlessfury'); h.energy = Math.min(MAX_SAVED_ENERGY, h.energy + c); if(!PREVIEW) floatText(h, `Endless Fury! +${c} Energy`, 'crit-f'); }
      if(h.status.unstop && !h.kxTurn.unstop){ h.kxTurn.unstop = 1; const n = h.status.unstop; h.energy = Math.min(MAX_SAVED_ENERGY, h.energy + n); krNext(h, {dmg:4 + 4 * n}); if(!PREVIEW) floatText(h, `Unstoppable! +${n} Energy`, 'crit-f'); }
      if(h.status.lastDrop && !h.kxTurn.drop){ h.kxTurn.drop = 1; const L = h.status.lastDrop >= 2; delete h.status.bleed; if(!PREVIEW) floatText(h, 'The Last Drop!', 'crit-f');
        const c = bcp(h, 'lastDrop'); h.energy = Math.min(MAX_SAVED_ENERGY, h.energy + (L ? 3 : 2) * c); heal(h, (L ? 25 : 15) * c); }   // sofort, nicht per Timer: sonst heilt der Gast beim Nachspielen (FASTFWD) zu spät -> Koop-Desync
      if(h.status.avatarRage && !h.kxTurn.avatar){ h.kxTurn.avatar = 1; heal(h, krAvHeal(h)); }   // sofort (Timer = Desync beim Nachspielen)
    }
  }
  if(h.spec === 'barbarian' && !PREVIEW){
    const thr = krThr(h), s0 = thr.filter(x => p0 < x).length, s1 = thr.filter(x => p1 < x).length;
    if(s0 !== s1 && !h.dead && h.hp > 0) krStageFx(h, s0, s1);
  }
}

/* ---------- Karten: vor/bei/nach den Treffern ---------- */
function krPre(h, c, s, d, target, recipient){
  glDmgPre(h, s, d);
  const x = s.kx || {}, K = {dmg:0, pct:0, ls:x.ls || 0, crit:false, dealt:0, killed:false, consumed:0, atk:!!(s.dmg && d.type === 'attack'), dmgc:!!((s.dmg > 0 || x.wcAoe) && (d.type === 'attack' || ['barbarian', 'templar', 'gladiator'].includes(h.spec))), missing:h.maxHp - h.hp};
  if(x.pull && target && !target.hero && S.enemies.includes(target) && !target.dead && alive()[0] !== target){   // Pull: vor dem Angriff nach vorne ziehen
    const first = alive()[0];
    S.enemies.splice(S.enemies.indexOf(target), 1); S.enemies.splice(S.enemies.indexOf(first), 0, target);
    if(!PREVIEW && first.el && target.el && first.el.before){ try { krPullFx(h, target); } catch(e){} krFlip(() => first.el.before(target.el)); floatText(target, 'Pulled!', 'status-f'); }
    if(!PREVIEW) refreshUI();
  }
  if(x.pull) s.atkType = 'front';
  if(K.dmgc){                                                            // „nächste Schadenskarte“-Boni verbrauchen (21.12.: nicht nur Attacks)
    for(const n of (h.kxNext || [])){ n.uses--; if(n.needBlock && !(h.block > 0)) continue; K.dmg += n.dmg || 0; K.pct += n.pct || 0; K.ls += n.ls || 0; if(n.crit) K.critNext = true; if(n.pierce) K.pierce = true; if((n.killDraw || n.killGold) && !n.kdUsed) (K.killDrawObjs = K.killDrawObjs || []).push(n); if(n.hitDraw && !n.hdUsed){ n.hdUsed = true; K.hitDraw = (K.hitDraw || 0) + n.hitDraw; } }
    K.dmg += h.kxRage || 0; h.kxRage = 0;
    h.kxNext = (h.kxNext || []).filter(n => n.uses > 0); krSyncNext(h);
    if(h.status.lastDrop) K.ls += (h.status.lastDrop >= 2 ? 15 : 10) * bcp(h, 'lastDrop');
    if(x.lo25Ls && krLo(h, 25)) K.ls += x.lo25Ls;
  }
  if(x.lo50Heal && krLo(h, 50)) s.heal += x.lo50Heal;
  if(x.lo25Heal && krLo(h, 25)) s.heal += x.lo25Heal;
  if(x.lo50WeakAll && krLo(h, 50)) s.weakAll += x.lo50WeakAll;
  if(x.consumeBleed && h.status.bleed){ K.consumed = h.status.bleed; delete h.status.bleed; if(!PREVIEW){ floatText(h, `Bleed consumed ×${K.consumed}`, 'crit-f'); updateUnit(h); } }
  if(x.lsHp != null && !krLo(h, 30)) s.selfDmg += x.lsHp;            // Last Stand: sonst HP verlieren
  dmPre(h, c, s, d, target, K);
  plPre(h, c, s, d, target, recipient, K);
  return K;
}
function krHit(h, s, t, K, amount){                                     // pro Treffer: flache Boni, Prozente, Crit
  const x = s.kx || {};
  if(K.dmgc){                                                            // 21.12.: alle Warrior-/Barbarian-Boni auf allen Schadenskarten (nicht nur Attacks)
    amount += krPassiveDmg(h) + K.dmg + (h.kxTurnDmg || 0) + dmHitAdd(h, s) + (h.hero ? h.status.strength || 0 : 0);
    if(h.status.bloodrage && krLo(h, 50)) amount += h.status.bloodrage;
    if(x.lo50Dmg && krLo(h, 50)) amount += x.lo50Dmg;
    if(x.blockBonus && t.block > 0) amount += x.blockBonus;
    if(x.debuffBonus && ENEMY_DEBUFFS.concat(['bleed','shaken','fear']).some(k => (t.status[k] || 0) > 0)) amount += x.debuffBonus;
    if(K.consumed && x.consumeBleed && !K.bleedUsed){ amount += K.consumed * x.consumeBleed; K.bleedUsed = true; }
    amount = plHit(h, s, t, K, amount);
    amount = glHit(h, s, t, K, amount);
    let pct = K.pct;
    if(h.status.unbound){ const up = h.status.unbound >= 2, c = bcp(h, 'unbound'); if(krLo(h, 25)) pct += (up ? 75 : 50) * c; else if(krLo(h, 50)) pct += (up ? 40 : 25) * c; }
    if(x.lo50Pct && krLo(h, 50)) pct += x.lo50Pct;
    if(x.lostPct && h.kxLost) pct += x.lostPct;
    if(x.execPct && krPct(t) < x.execPct) pct += x.execBonus || 50;
    if(pct) amount = Math.round(amount * (1 + pct / 100));
    K.crit = (h.spec === 'barbarian' && krStage(h) >= 3) || (x.critBelow && krPct(t) < x.critBelow) || !!K.crit2 || glCrit(h, s, t, K);
    if(K.crit){ K.preCrit = amount; amount *= 2; floatText(t, 'CRIT!', 'crit-f'); } else K.preCrit = null;   // preCrit: Wert vor dem Verdoppeln (History-Schritt „Crit ×2“)
  }
  return amount;
}
function krOnHit(h, s, t, K, dealt){
  K.dealt += Math.max(0, dealt || 0);
  dmOnHit(h, s, t, K, dealt);
  if(t.hp <= 0 && !(K.killedSet = K.killedSet || new Set()).has(t)){ K.killedSet.add(t); K.killed = true; glOnKill(h); }
  const x = s.kx || {};
  if(x.bleed && t.hp > 0 && !t.dead){ (K.bled || (K.bled = new Set())).add(t); applyStatus(t, 'bleed', x.bleed + (x.lo50Bleed && krLo(h, 50) ? x.lo50Bleed : 0)); }
}
async function krPost(h, c, s, d, K){
  const x = s.kx || {};
  await dmPost(h, c, s, d, K);
  if(K.ls && K.dealt > 0 && !h.dead){ const v = Math.round(K.dealt * K.ls / 100); if(v > 0){ if(!PREVIEW) try { krLsFx(h, K.ls); } catch(e){} await sleep(PREVIEW ? 0 : 380); heal(h, v); } }
  if(x.killHeal && K.killed && !h.dead) heal(h, x.killHeal);
  if(x.warcry && !PREVIEW) try { krWarCryFx(h); } catch(e){}
  if(x.shake) alive().forEach(e => applyStatus(e, 'shaken', x.shake));
  if(x.fear) alive().forEach(e => { e.status.fear = Math.max(e.status.fear || 0, x.fear); if(!PREVIEW) updateUnit(e); });
  if(x.selfBleed){ applyStatus(h, 'bleed', x.selfBleed); if(h.status.soaked) krNext(h, {dmg:h.status.soaked * x.selfBleed}); }
  if(x.nextDmg) krNext(h, {dmg:x.nextDmg, uses:x.nextUses || 1, turn:!!x.nextTurn});
  if(x.nextPct) krNext(h, {pct:x.nextPct});
  if(x.nextLs) krNext(h, {ls:x.nextLs});
  if(x.lo50Next && krLo(h, 50)) krNext(h, {dmg:x.lo50Next});
  if(x.fade){ h.status.fade = 1; S.anyFade = true; }
  if(x.turnDmg){ h.kxTurnDmg = (h.kxTurnDmg || 0) + x.turnDmg; krSyncNext(h); }
  if(x.lo50Draw && krLo(h, 50)) drawCards(h, x.lo50Draw);
  const gainE = n => { if(n > 0){ h.manaTurn = (h.manaTurn || 0) + n; h.energy = Math.min(MAX_SAVED_ENERGY, h.energy + n); if(!PREVIEW) floatText(h, `+${n} Energy`, 'blk'); } };
  if(x.lo50Energy && krLo(h, 50)) gainE(x.lo50Energy);
  if(x.lsLowE != null) gainE(krLo(h, 30) ? x.lsLowE : x.lsE);
  let cl = (x.cleanse || 0) + (x.lo25Cleanse && krLo(h, 25 + 0.0001 + (s.heal ? 100 : 0) * 0) ? x.lo25Cleanse : 0);
  if(cl) krCleanse(h, cl);
  if(x.reclaim){ const n = h.status.bleed || 0; delete h.status.bleed; if(n){ if(krLo(h, 25) && x.reclaimE) gainE(Math.floor(n / x.reclaimE)); heal(h, n * x.reclaim); } else if(!PREVIEW) floatText(h, 'No Bleed', 'status-f'); }
  if(x.resCut && !h.kxResMax){ h.kxResMax = h.maxHp; h.maxHp = Math.max(1, Math.round(h.maxHp * (1 - x.resCut / 100))); h.hp = Math.min(h.hp, h.maxHp); h.status.reservoir = x.resConv || 100; if(!PREVIEW){ floatText(h, `Max HP −${x.resCut}%`, 'status-f'); updateUnit(h); } }
  if(x.feastPer){ const b = x.feastPer * Math.floor(K.missing / 10); if(b) krNext(h, {dmg:b, uses:3}); }
  await plPost(h, c, s, d, K);
  if(!PREVIEW) updateUnit(h);
}
function krCleanse(h, n){                                               // n Debuff-Stapel entfernen (neueste zuerst)
  const keys = HERO_DEBUFF_KEYS.concat(['bleed']);
  for(let i = 0; i < n; i++){
    const order = (h.m2dbs || []).slice().reverse().concat(keys), k = order.find(k => (h.status[k] || 0) > 0);
    if(!k) break;
    h.status[k]--; if(!h.status[k]) delete h.status[k];
  }
  if(!PREVIEW){ floatText(h, n > 1 ? `Cleansed ×${n}` : 'Cleansed', 'heal-f'); updateUnit(h); }
}
/* Schaden an Helden: Ironless Berserker */
function krDrIn(t, amount){ return t.hero && t.status.ironless && amount > 0 ? Math.round(amount * (1 - t.status.ironless / 100)) : amount; }
/* Heilung: Unquenchable Blood (keine Heilung von Verbündeten, eigene +%), Blood Reservoir (Überheilung → Block), Bleed stoppen */
function krHealIn(t, amount){
  if(!t.hero || amount <= 0) return amount;
  if(t.status.unquench){ if(S.actor && S.actor.hero && S.actor !== t){ if(!PREVIEW) floatText(t, 'Refused!', 'status-f'); return 0; } amount = Math.round(amount * (1 + t.status.unquench / 100)); }
  return amount;
}
function krOverheal(t, amount){ if(t.hero && t.status.reservoir){ const ex = amount - (t.maxHp - t.hp); if(ex > 0) return Math.round(ex * t.status.reservoir / 100); } return 0; }

/* ---------- Kartentext ---------- */
const krCnd = n => CND_CTX && CND_CTX.live && krLo(CND_CTX.h, n);
function krDescPre(c, s, d, L){
  const x = s.kx || {};
  if(x.warcry) L.push('<b>War Cry</b>.');
  if(x.pull) L.push('Pull any enemy to the front row.');
  if(CND_CTX && CND_CTX.live && CND_CTX.h && CND_CTX.h.spec === 'barbarian' && (s.dmg || x.wcAoe) && krStage(CND_CTX.h) >= 3) L.push('<b class="up">Crit</b> (Bloodied Fury).');
  plDescPre(c, s, d, L);
}
function krDescPost(c, s, d, L){
  dmDescPost(c, s, d, L);
  const x = s.kx || {}, b = k => (d.kx || {})[k] || 0, v = (k, base) => `<b${(x[k] || 0) > (base == null ? b(k) : base) ? ' class="up"' : ''}>${x[k]}</b>`;
  if(!d.kr && !x.bleed && !x.lo50Dmg && !x.ls) return;
  const per = s.hits > 1 ? ' per hit' : '';
  if(x.bleed) L.push(`Apply ${v('bleed')} Bleed${s.dmg && (s.hits > 1 || s.hitsMax > 1) ? ' per hit' : ''}.`);
  if(x.lo50Bleed) L.push(cnd(krCnd(50), `Below 50% HP: apply <b>${x.bleed + x.lo50Bleed}</b> Bleed instead.`));
  if(x.selfBleed) L.push(`Apply ${v('selfBleed')} Bleed to yourself.`);
  if(x.shake) L.push(`ALL enemies deal ${v('shake')} less damage on their next attack.`);
  if(x.fear) L.push(`ALL enemies deal ${v('fear')}% less damage this turn.`);
  if(x.nextDmg) L.push(x.nextUses > 1 ? `Your next <b>${x.nextUses}</b> damage cards${x.nextTurn ? ' this turn' : ''} gain +${v('nextDmg')} damage.` : `Your next damage card${x.nextTurn ? ' this turn' : ''} gains +${v('nextDmg')} damage.`);
  if(x.nextPct) L.push(`Your next damage card deals +${v('nextPct')}% damage.`);
  if(x.nextLs) L.push(`Your next damage card gains Lifesteal ${v('nextLs')}%.`);
  if(x.fade) L.push('Your next damage card costs 1 less.');
  if(x.turnDmg) L.push(`Your damage cards this turn gain +${v('turnDmg')} damage.`);
  if(x.blockBonus) L.push(cnd(CND_CTX && CND_CTX.live && alive().some(e => e.block > 0), `If the enemy has Block: +${v('blockBonus')} damage.`));
  if(x.debuffBonus) L.push(cnd(CND_CTX && CND_CTX.live && alive().some(e => ENEMY_DEBUFFS.concat(['bleed']).some(k => (e.status[k] || 0) > 0)), `If the enemy has a debuff: +${v('debuffBonus')} damage.`));
  if(x.execPct) L.push(cnd(CND_CTX && CND_CTX.live && alive().some(e => krPct(e) < x.execPct), `If the enemy is below <b${x.execPct > b('execPct') ? ' class="up"' : ''}>${x.execPct}%</b> HP: +${x.execBonus || 50}% damage.`));
  if(x.critBelow) L.push(cnd(CND_CTX && CND_CTX.live && alive().some(e => krPct(e) < x.critBelow), `If the enemy is below <b${x.critBelow > b('critBelow') ? ' class="up"' : ''}>${x.critBelow}%</b> HP: <b>Crit</b>.`));
  if(x.consumeBleed) L.push(`Consume all your Bleed: +${v('consumeBleed')} damage per stack.`);
  if(x.lo50Dmg) L.push(cnd(krCnd(50), `Below 50% HP: +${v('lo50Dmg')} damage${per}.`));
  if(x.lo50Pct) L.push(cnd(krCnd(50), `Below 50% HP: +${v('lo50Pct')}% damage.`));
  if(x.lostPct) L.push(cnd(CND_CTX && CND_CTX.live && !!CND_CTX.h.kxLost, `If you lost HP this turn: +${v('lostPct')}% damage.`));
  if(x.lo50Heal) L.push(cnd(krCnd(50), `Below 50% HP: heal <b>${s.heal + x.lo50Heal}</b> instead.`));
  if(x.lo25Heal && !x.lo25Cleanse) L.push(cnd(krCnd(25), `Below 25% HP: heal <b>${s.heal + x.lo25Heal}</b> instead.`));
  if(x.lo25Cleanse) L.push(cnd(krCnd(25), `Below 25% HP: remove 1 debuff stack and heal <b>${s.heal + (x.lo25Heal || 0)}</b> instead.`));
  if(x.lo50WeakAll) L.push(cnd(krCnd(50), `Below 50% HP: Weak <b>${s.weakAll + x.lo50WeakAll}</b> instead.`));
  if(x.lo50Energy) L.push(cnd(krCnd(50), `Below 50% HP: gain ${v('lo50Energy')} Energy.`));
  if(x.lo50Draw) L.push(cnd(krCnd(50), `Below 50% HP: draw <b>${x.lo50Draw}</b> cards.`));
  if(x.lo50Next) L.push(cnd(krCnd(50), `Below 50% HP: your next damage card gains +${v('lo50Next')} damage.`));
  if(x.lsLowE != null){ L.push(cnd(krCnd(30), `Below 30% HP: gain ${v('lsLowE')} Energy.`)); L.push(cnd(CND_CTX && CND_CTX.live && !krLo(CND_CTX.h, 30), `Otherwise: lose <b>${x.lsHp}</b> HP and gain ${v('lsE')} Energy.`)); }
  if(x.cleanse) L.push(`Remove ${v('cleanse')} debuff stack${x.cleanse > 1 ? 's' : ''} from yourself.`);
  if(x.reclaim){ L.push(`Remove all your Bleed and heal ${v('reclaim')} HP per stack.`); L.push(cnd(krCnd(25), `Below 25% HP: gain 1 Energy per <b${x.reclaimE < b('reclaimE') ? ' class="up"' : ''}>${x.reclaimE}</b> Bleed removed.`)); }
  if(x.resCut) L.push(`Reduce your Max HP by <b${x.resCut < b('resCut') ? ' class="up"' : ''}>${x.resCut}%</b> for this fight. Excess healing becomes Block${x.resConv > 100 ? ` <b class="up">(+${x.resConv - 100}%)</b>` : ''}.`);
  if(x.feastPer) L.push(`Your next 3 damage cards gain +${v('feastPer')} damage for every 10 HP you were missing.`);
  if(x.killHeal) L.push(cnd(false, `If this kills: heal ${v('killHeal')} HP.`));
  if(x.ls) L.push(`<b>Lifesteal</b> ${v('ls')}%.`);
  if(x.lo25Ls) L.push(cnd(krCnd(25), `Below 25% HP: <b>Lifesteal</b> ${v('lo25Ls')}%.`));
  plDescPost(c, s, d, L);
}
function krKeywords(c, s, d, add){
  const x = s.kx || {};
  dmKeywords(c, s, d, add);
  if(x.bleed || x.selfBleed || x.consumeBleed || x.reclaim || (s.buff && s.buff.key === 'soaked')) add('Bleed');
  if(x.ls || x.lo25Ls || x.nextLs || (s.buff && s.buff.key === 'lastDrop')) add('Lifesteal');
  if(x.warcry) add('War Cry');
  if(Object.keys(x).some(k => /^lo\d|^lsLowE/.test(k)) || (s.buff && ['bloodrage','unbound','bheart','unstop','lastDrop','avatarRage'].includes(s.buff.key))) add('Bloodied');
  if(x.critBelow || (CND_CTX && CND_CTX.live && CND_CTX.h && CND_CTX.h.spec === 'barbarian' && s.dmg && krStage(CND_CTX.h) >= 3)) add('Crit');
  if(x.pull) add('Pull');
  plKeywords(c, s, d, add);
}
/* === KRIEGER-NEUAUFLAGE (Daten/Mechanik) ENDE === */
