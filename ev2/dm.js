/* === DRUNK KUNG FU MASTER NEU (29.11., Excel „Into_the_abyss_-_Karten.xlsx“, Blatt „Drunk Kung Fu Master“) === */
for(const k in CARDS) if(CARDS[k].spec === 'drunkmaster') delete CARDS[k];             // alte Drunk-Master-Karten raus (allgemeine Brawler-Karten bleiben)
{
  const A = (to, from) => { if(CARD_ART[from]) CARD_ART[to] = CARD_ART[from]; };
  A('swig', 'bottomsup'); A('dmwannafight', 'tipsytiger'); A('dmhitback', 'swayingpalm'); A('dmtouched', 'staggerdance'); A('dmtoxic', 'thousandsips');
  A('dmthief', 'monkeydance'); A('dmnextmorning', 'lastround'); A('dmafterstrike', 'bottomsparty'); A('dmafterparty', 'barbrawl'); A('dmdual', 'eightimmortals'); A('dmfallback', 'tumblekick');
  Object.assign(CARD_ART, {
    dmthrive: '<circle cx="27" cy="25" r="17" fill="#e8b48a" stroke="#6a3a1a" stroke-width="2"/><path d="M17 21 q4 -3 8 0 M29 21 q4 -3 8 0" stroke="#2a1a0a" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M20 34 q7 -5 14 0" stroke="#2a1a0a" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M19 25 q-2 6 0 9 q3 2 3 -2 q0 -3 -3 -7Z" fill="#8bd42a" stroke="#2a5a0a" stroke-width="1.2"/><path d="M36 25 q-2 6 0 9 q3 2 3 -2 q0 -3 -3 -7Z" fill="#8bd42a" stroke="#2a5a0a" stroke-width="1.2"/><path d="M10 46 h34" stroke="#4a90e2" stroke-width="4" stroke-linecap="round"/><path d="M14 46 L27 40 L40 46" fill="#4a90e2" stroke="#0a2a4a" stroke-width="1.6"/>',
    dmrehab: '<path d="M17 12 H37 L34 46 Q27 49 20 46Z" fill="#cfeaff" stroke="#2a4a6a" stroke-width="2"/><path d="M19 24 H35 L33 45 Q27 47 21 45Z" fill="#7ac8ff" opacity=".8"/><circle cx="24" cy="32" r="1.6" fill="#fff"/><circle cx="30" cy="38" r="1.2" fill="#fff"/><path d="M38 10 q8 2 8 10 q-8 0 -8 -10Z" fill="#5ac85a" stroke="#1a5a1a" stroke-width="1.6"/><rect x="8" y="16" width="8" height="2.6" fill="#e02a2a"/><rect x="10.7" y="13.3" width="2.6" height="8" fill="#e02a2a"/>',
    dmhangover: '<ellipse cx="27" cy="38" rx="22" ry="9" fill="#f0f0f0" stroke="#5a5a6a" stroke-width="2"/><ellipse cx="27" cy="36" rx="16" ry="5.5" fill="#e0e0e6"/><ellipse cx="21" cy="35" rx="7" ry="4" fill="#fff" stroke="#c8c8c8"/><circle cx="21" cy="35" r="2.6" fill="#ffc83a"/><path d="M30 33 q4 -2 8 0 q-1 3 -4 4 q-3 -1 -4 -4Z" fill="#b8642a" stroke="#5a2a0a" stroke-width="1"/><path d="M14 22 q3 -5 0 -10 M22 20 q3 -5 0 -10 M30 22 q3 -5 0 -10" stroke="#c8c8d8" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M40 12 l3 3 l-3 3 l-3 -3Z" fill="#8bd42a"/>',
    dmoopsie: '<path d="M8 46 h38" stroke="#5a3a1a" stroke-width="3" stroke-linecap="round"/><g transform="rotate(-38 27 30)"><path d="M23 8 h8 v8 q6 3 6 10 v16 q0 3 -3 3 h-14 q-3 0 -3 -3 v-16 q0 -7 6 -10Z" fill="#5a9a3a" stroke="#1a3a0a" stroke-width="2"/><rect x="22" y="5" width="10" height="4" rx="1" fill="#c8a040" stroke="#5a3a08" stroke-width="1.4"/><path d="M19 26 h16 v8 h-16Z" fill="#f0e0b0" stroke="#6a4a18" stroke-width="1"/></g><path d="M40 20 q6 4 4 10 q-3 -3 -6 -2 q2 -4 2 -8Z" fill="#9ad8ff" stroke="#2a6a9a" stroke-width="1.2"/><circle cx="44" cy="36" r="2.2" fill="#9ad8ff"/><circle cx="38" cy="40" r="1.6" fill="#9ad8ff"/><path d="M10 14 l4 3 M8 22 l5 0 M12 8 l3 4" stroke="#ffd04a" stroke-width="2" stroke-linecap="round"/>',
    dmbottlecap: '<circle cx="27" cy="28" r="17" fill="#e0b030" stroke="#6a4a08" stroke-width="2"/><path d="M27 9 l3 4 l5 -2 l1 5 l5 1 l-2 5 l4 3 l-4 3 l2 5 l-5 1 l-1 5 l-5 -2 l-3 4 l-3 -4 l-5 2 l-1 -5 l-5 -1 l2 -5 l-4 -3 l4 -3 l-2 -5 l5 -1 l1 -5 l5 2Z" fill="none" stroke="#8a6a18" stroke-width="1.6"/><circle cx="27" cy="28" r="9" fill="#c8301a" stroke="#6a1008" stroke-width="1.6"/><path d="M23 28 h8 M27 24 v8" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><path d="M10 48 q8 -4 16 0 q8 4 16 0" stroke="#ffe07a" stroke-width="2" fill="none"/>',
  });
  ['staggerstrike', 'tipsykick', 'wobblejab', 'stumblecrane', 'drunkengod', 'hairofdog', 'bottomsup', 'tipsytiger', 'swayingpalm', 'staggerdance', 'thousandsips', 'monkeydance',
   'lastround', 'bottomsparty', 'barbrawl', 'eightimmortals', 'tumblekick'].forEach(k => { delete CARD_ART[k]; });
}
const DM_CARDS = {
  // Common
  chaser:       {name:'Chaser',              rarity:'common',    cost:1, type:'skill',  heal:4, draw:1, selfOnly:true, up:{heal:2}, upText:'Heal 6'},
  hiccupburst:  {name:'Hiccup Burst',        rarity:'common',    cost:2, type:'attack', dmg:2, hitsMin:2, hitsMax:4, random:true, style:'off', up:{hitsMin:1}, upText:'3–4 hits'},
  drunkenfist:  {name:'Drunken Fist',        rarity:'common',    cost:2, type:'attack', dmg:2, hits:3, random:true, style:'def', up:{dmg:1}, upText:'3 damage per hit'},
  dmoopsie:     {name:'Oopsie Doopsie',      rarity:'common',    cost:2, type:'attack', dmg:6, random:true, style:'def', up:{cost:-1}, upText:'−1 cost'},
  dmthrive:     {name:'I Thrive in Sadness', rarity:'common',    cost:3, type:'skill',  poison:4, kx:{dmBlkPois:2}, up:{cost:-1}, upText:'−1 cost'},
  // Uncommon
  swig:         {name:'Swig',                rarity:'uncommon',  cost:0, type:'skill',  heal:5, draw:1, selfOnly:true, exhaust:true, up:{exhaust:false}, upText:'no longer Vanishes'},
  firebreath:   {name:'Liquor Breath',       rarity:'uncommon',  cost:2, type:'attack', dmg:1, hits:3, burn:1, random:true, style:'off', up:{hits:1}, upText:'4 hits'},
  bottlesmash:  {name:'Bottle Smash',        rarity:'uncommon',  cost:3, type:'attack', dmg:8, ax:{lowHp:1}, style:'off', kx:{dmKillGem:1}, up:{dmg:3}, upText:'11 damage'},
  dmtouched:    {name:'Ehh, He Touched Me',  rarity:'uncommon',  cost:4, type:'buff',   buff:{key:'dmtouched', n:1}, buffText:'Whenever an enemy hit removes Block from you: apply 1 Poison to a random enemy per Block removed.', up:{cost:-1}, upText:'−1 cost'},
  dmtoxic:      {name:'Toxic Drink',         rarity:'uncommon',  cost:4, type:'skill',  ax:{needT:1}, kx:{dmHealPois:1}, up:{cost:-2}, upText:'−2 cost'},   // gezielt trotz Zufalls-Passiv
  dmwannafight: {name:'You Wanna Fight?',    rarity:'uncommon',  cost:2, type:'attack', dmg:2, hits:2, random:true, style:'def', kx:{dmTauntHit:1}, up:{kx:{dmSoloE:1}}, upText:'+1 Energy if only 1 enemy is hit'},
  dmhitback:    {name:'Hit Back',            rarity:'uncommon',  cost:3, type:'skill',  selfOnly:true, kx:{dmHitBack:1}, up:{kx:{dmHitBack:1}}, upText:'lasts 2 turns'},
  // Rare
  leanback:     {name:'Lean Back',           rarity:'rare',      cost:1, type:'skill',  heal:3, cleanseN:2, draw:1, selfOnly:true, up:{heal:2}, upText:'Heal 5'},
  jugtoss:      {name:'Jug Toss',            rarity:'rare',      cost:2, type:'attack', dmg:5, hits:2, random:true, style:'off', kx:{dmVulnFirst:1}, up:{dmg:2, kx:{dmVulnAll:1}}, upText:'7 damage, Vulnerable on every hit'},
  hiccup:       {name:'Hiccup Combo',        rarity:'rare',      cost:2, type:'attack', dmg:3, random:true, style:'off', exhaust:true, kx:{dmCombo:5}, up:{dmg:1, kx:{dmCombo:1}}, upText:'4 damage, max 6 repeats'},
  winespray:    {name:'Rice Wine Spray',     rarity:'rare',      cost:2, type:'attack', atk:'splash', dmg:1, hits:4, poison:1, random:true, style:'def', up:{poison:1}, upText:'2 Poison per hit'},
  dmthief:      {name:'Drunken Thief',       rarity:'rare',      cost:2, type:'buff',   buff:{key:'dmthief', n:1}, buffText:'Absorb gives you +1 Block for every Block it steals.', up:{draw:1}, upText:'Draw 1 card'},
  dmnextmorning:{name:'The Next Morning',    rarity:'rare',      cost:3, type:'attack', dmg:3, hits:3, random:true, style:'def', up:{cost:-1}, upText:'−1 cost'},
  // Epic
  dmafterstrike:{name:'Afterparty Strike',   rarity:'epic',      cost:2, type:'attack', random:true, style:'off', kx:{dmDelayDmg:5, dmDelayHits:5}, up:{kx:{dmDelayDmg:2}}, upText:'7 damage per hit'},
  wobblyfort:   {name:'Wobbly Fortress',     rarity:'epic',      cost:3, type:'skill',  heal:10, cleanseSelf:true, draw:2, selfOnly:true, up:{heal:5}, upText:'Heal 15'},
  bottomless:   {name:'Bottomless Gourd',    rarity:'epic',      cost:3, type:'buff',   buff:{key:'might', n:2}, buffText:'Your attacks deal +2 damage per hit.', exhaust:true, up:{cost:-1}, upText:'−1 cost'},
  dmdual:       {name:'Dual Edged Bottle',   rarity:'epic',      cost:3, type:'attack', dmg:3, hits:3, random:true, style:'both', up:{dmg:1}, upText:'4 damage per hit'},
  dmrehab:      {name:'Rehab',               rarity:'epic',      cost:3, type:'buff',   kx:{dmRehab:1}, up:{kx:{dmRehab:1}}, upText:'+2 damage per hit'},
  // Legendary
  dmfallback:   {name:'Fallback',            rarity:'legendary', cost:3, type:'buff',   kx:{dmFallback:1}, up:{kx:{dmFallPois:1}}, upText:'every hit applies +1 Poison'},
  dmafterparty: {name:'Afterparty',          rarity:'legendary', cost:3, type:'skill',  kx:{dmParty:1}, up:{kx:{dmParty:1}}, upText:'+2 Poison per hit'},
  dmhangover:   {name:'Hangover Breakfast',  rarity:'legendary', cost:3, type:'attack', dmg:6, hits:3, aoe:true, style:'off', up:{poison:1}, upText:'+1 Poison per hit'},
  dmbottlecap:  {name:'Bottle Cap',          rarity:'legendary', cost:4, type:'attack', atk:'splash', dmg:4, hits:4, random:true, style:'def', kx:{dmCap:1}, up:{cost:-1}, upText:'−1 cost'},
};
for(const k in DM_CARDS){
  if(CARDS[k]) console.warn('duplicate card key', k);
  const d = DM_CARDS[k]; d.char = 'brawler'; d.spec = 'drunkmaster'; d.costConverted = true; d.dm = true;
  d.art = () => SVG['card_' + k] || SVG.bottle;
  CARDS[k] = d;
}
{ const sp = SPECS.brawler.find(x => x.id === 'drunkmaster');
  sp.starter = ['drunkenfist', 'drunkenfist', 'dmoopsie', 'hiccupburst', 'hiccupburst', 'chaser', 'sturdybody', 'ironjaw', 'grit', 'provoke'];
  sp.desc = 'No Block cards – her attacks are the defense. When playing an attack, she picks a bonus: defensive (Absorb Block, pass on debuffs, heal) or offensive (Plunder, Pierce, Focus). Poison and single-target Taunts round out her brawl.'; }
DRUNK_OPTS.both = [...DRUNK_OPTS.def, ...DRUNK_OPTS.off];

/* ---------- Mechanik ---------- */
function dmFightStart(h){ h.dmCombo = []; h.dmDelayed = []; h.dmRehabB = 0; h.dmFallPois = 0; ['dmhitback', 'dmrehab', 'dmfallback', 'dmparty', 'dmcombo', 'dmdelay'].forEach(k => delete h.status[k]); }
function dmTurnStart(h){
  delete h.status.intangible; delete h.status.bulwark;                   // gestohlene Gegner-Buffs halten bis zum eigenen Zug
  if(h.status.dmhitback){ h.status.dmhitback--; if(h.status.dmhitback <= 0) delete h.status.dmhitback; }
  if(h.status.dmrehab){ h.status.dmrehab--; if(h.status.dmrehab <= 0){ delete h.status.dmrehab; h.dmRehabB = 0; } }
  h.dmCombo = []; delete h.status.dmcombo;
  const D = h.dmDelayed || []; h.dmDelayed = []; delete h.status.dmdelay;
  if(D.length) h._dmPending = (h._dmPending || []).concat(D);          // Afterparty Strike: läuft erst nach „Your Turn“ (dmPendingStrikes)
}
function dmTeamTurnEnd(){ heroList().forEach(x => { if(x.dmCombo && x.dmCombo.length){ x.dmCombo = []; if(x.status) delete x.status.dmcombo; updateUnit(x); } });
  if(S.dmParty){ S.dmParty = null; heroList().forEach(x => { if(x.status && x.status.dmparty){ delete x.status.dmparty; updateUnit(x); } }); } }
/* Unremovable: feste Mechaniken von Gegnern, Elites und Bossen – weder Exorcism (Paladin) noch Plunder (Drunk Master) kommen dran.
   Regel für neue Gegner: wichtige Mechanik als Passive (e.passive), als Status mit STATUS[k].locked oder in der Gegner-Vorlage `locked:[…]`. */
const LOCKED_BUFFS = new Set(['aegis', 'ccImmune', 'eclipse']);
function isLockedBuff(u, k){
  if(!u || u.hero || DEBUFF_SET.has(k)) return false;
  if(LOCKED_BUFFS.has(k) || (STATUS[k] && STATUS[k].locked)) return true;
  if(u.passive && u.passive[k] && !(u.status && u.status[k])) return true;        // Passive (Lifesteal, Summoner, Restless, Armor …)
  if(k === 'intangible' && u.burrowed) return true;                                // eingegraben / abgetaucht
  if(u.locked && u.locked.includes(k)) return true;
  return false;
}
function dmTouchesBuffs(c){ try { const st = stats(c); return !!((st.kx && st.kx.removeBuff) || st.style === 'off' || st.style === 'both'); } catch(e){ return false; } }
function dmStealable(t){ return plEnemyBuffs(t).filter(k => k !== 'taunted'); }
function dmPlunderSteal(h, t){                                             // Plunder: ein Buff wird so übernommen, wie er war
  const L = dmStealable(t); if(!L.length) return false;
  const order = ['strength', 'etaunt', 'bulwark', 'intangible', 'thorns'];
  const k = L.slice().sort((a, b) => (order.includes(a) ? order.indexOf(a) : 9) - (order.includes(b) ? order.indexOf(b) : 9))[0];
  const whole = k === 'intangible' || k === 'bulwark' || (STATUS[k] && STATUS[k].flag);   // Schalter/Prozent-Buffs: ganz, sonst 1 Stapel
  const n = whole ? t.status[k] : 1;
  if(whole || t.status[k] <= 1) delete t.status[k]; else t.status[k] -= 1;
  if(k === 'intangible' && whole && t.burrowed){ const hole = t.burrowHole; t.burrowed = false; t.burrowHole = false; if(hole && !PREVIEW) try { gxBurrowFx(t, false); } catch(e){} }
  if(k === 'etaunt'){ h.status.taunt = (h.status.taunt || 0) + n; setTimeout(() => living().forEach(syncRage), 0); }
  else if(k === 'intangible'){ h.status.intangible = 1; if(t.passive && t.passive.phase) t.phaseSkip = 1; }   // Phasen-Gegner: eine Runde Pause
  else applyStatus(h, k, n);
  updateUnit(t); updateUnit(h);
  if(!PREVIEW) floatText(t, `${STATUS_LABEL[k === 'etaunt' ? 'taunt' : k] || k} plundered!`, 'status-f');
  return true;
}
function dmPlunder(h, t){ dmPlunderSteal(h, t); }
async function dmPendingStrikes(){                                     // nach Banner und Ziehen, mit kurzer Pause – damit man sieht, was passiert
  const L = living().filter(h => (h._dmPending || []).length); if(!L.length) return;
  await sleep(650);
  for(const h of L){ const D = h._dmPending; h._dmPending = []; for(const q of D){ await dmDelayedStrike(h, q); await sleep(300); } }
}
async function dmDelayedStrike(h, q){                                           // Afterparty Strike: Angriff im Zug danach
  if(h.dead || !alive().length) return;
  const opts = String(q.opt || '').split('|'), pre = Array.from({length:q.hits}, () => pick(alive()));
  const focus = opts.includes('solo') && pre.every(x => x === pre[0]);
  if(!PREVIEW) floatText(h, 'Afterparty Strike!', 'crit-f');
  const pa = S.actor; S.actor = h; const plundered = new Set();
  for(let k = 0; k < q.hits; k++){
    let t = pre[k]; if(!t || t.dead) t = alive().length ? pick(alive()) : null; if(!t) break;
    let v = q.dmg + (h.status.might || 0) + (h.dmRehabB || 0);
    if(focus) v *= 2;
    if(h.status.weak) v = Math.round(v * WEAK_MULT);
    if(opts.includes('pierce')){ const b = t.block; t.block = 0; dealDamage(t, v); if(!t.dead) t.block = b; } else dealDamage(t, v);
    if(opts.includes('plunder') && !t.dead && t.hp > 0) dmPlunder(h, t);   // pro Treffer
    if(t.hp <= 0 && !t.dead) killEnemy(t);
    if(k < q.hits - 1) await sleep(200);
  }
  S.actor = pa; if(!PREVIEW) refreshUI();
}
function dmPre(h, c, s, d, target, K){
  const x = s.kx || {};
  K.dmTarget = target && !target.hero ? target : null; K.dmB0 = h.block; K.dmHit = new Set();
  if(h.status.dmfallback && s.dmg && d.type === 'attack'){                  // Fallback: jeder Angriff trifft 1× öfter
    if(s.hitsMax){ s.hitsMin = (s.hitsMin || 1) + 1; s.hitsMax += 1; } else s.hits = (s.hits || 1) + 1;
  }
}
function dmHitAdd(h, s){ return h.dmRehabB && s.dmg ? h.dmRehabB : 0; }      // Rehab: +X pro Treffer
function dmOnHit(h, s, t, K, dealt){
  const x = s.kx || {};
  if(K.dmHit) K.dmHit.add(t);
  const alive_ = t.hp > 0 && !t.dead;
  if(x.dmTauntHit && alive_ && formationLiving()[0] !== h){ if(!K.dmTauntFail){ K.dmTauntFail = true; if(!PREVIEW) floatText(h, 'Taunt fails – not in front', 'status-f'); } }   // Taunt nur von vorne
  else if(x.dmTauntHit && alive_){ t.status.taunted = Math.max(t.tauntGlobal ? 0 : (t.status.taunted || 0), 1); t.tauntBy = h.id; t.dmTaunt = true; delete t.tauntGlobal; if(!PREVIEW && !K.dmTaunted){ floatText(t, 'Taunted!', 'status-f'); } (K.dmTaunted = K.dmTaunted || new Set()).add(t); updateUnit(t); }
  if(x.dmVulnAll && alive_) applyStatus(t, 'vulnerable', x.dmVulnAll);
  else if(x.dmVulnFirst && alive_ && !K.dmVulnDone){ K.dmVulnDone = true; applyStatus(t, 'vulnerable', x.dmVulnFirst); }
  if(h.dmFallPois && alive_ && s.dmg) applyStatus(t, 'poison', h.dmFallPois);
  if(S.dmParty && alive_ && s.dmg){ applyStatus(t, 'poison', S.dmParty.n); const dm = S.heroes[S.dmParty.by]; if(dm && !dm.dead) gainBlock(dm, S.dmParty.n); }
}
async function dmPost(h, c, s, d, K){
  const x = s.kx || {};
  if(x.dmBlkPois && K.dmTarget){ const n = Math.floor((K.dmTarget.status.poison || 0) / x.dmBlkPois); if(n > 0) gainBlock(h, n, true); }
  if(x.dmHealPois && K.dmTarget){ const n = K.dmTarget.status.poison || 0; if(n > 0) heal(h, n); }
  if(x.dmKillGem && K.killed && !PREVIEW){ const g = {id:uid++, type:'poison', tier:Math.max(1, GEM_TYPES.poison.minTier || 1), fleeting:false}; h.gems.push(g); rwShowGem(h, g); try { axCnt(); } catch(e){} }
  if(x.dmSoloE && K.dmHit && K.dmHit.size === 1){ h.energy = Math.min(MAX_SAVED_ENERGY, h.energy + x.dmSoloE); h.manaTurn = (h.manaTurn || 0) + x.dmSoloE; if(!PREVIEW) floatText(h, `+${x.dmSoloE} Energy`, 'blk'); }
  if(x.dmHitBack){ h.status.dmhitback = Math.max(h.status.dmhitback || 0, x.dmHitBack); updateUnit(h); }
  if(x.dmRehab){ h.status.dmrehab = 10; h.dmRehabB = Math.max(h.dmRehabB || 0, x.dmRehab); updateUnit(h); }
  if(x.dmFallback){
    h.status.dmfallback = 1;
    if(h.status.dmrehab){ delete h.status.dmrehab; h.dmRehabB = 0; h.dmFallPois = (h.dmFallPois || 0) + 1; if(!PREVIEW) floatText(h, 'Rehab cancelled – Poison!', 'status-f'); }
    if(x.dmFallPois) h.dmFallPois = (h.dmFallPois || 0) + x.dmFallPois;
    updateUnit(h);
  }
  if(x.dmParty){ S.dmParty = {by:h.id, n:(S.dmParty && S.dmParty.by === h.id ? S.dmParty.n : 0) + x.dmParty}; living().forEach(u => { u.status.dmparty = S.dmParty.n; updateUnit(u); }); }
  if(x.dmDelayDmg){ (h.dmDelayed = h.dmDelayed || []).push({dmg:x.dmDelayDmg, hits:x.dmDelayHits || 1, opt:S.playOpt || 'plunder'}); h.status.dmdelay = h.dmDelayed.reduce((a, q) => a + q.hits, 0); updateUnit(h); }
  if(x.dmCap && !h.dead){                                                // Bottle Cap: Münzwurf über den gewonnenen Block
    const got = Math.max(0, h.block - (K.dmB0 || 0));
    if(got > 0){ const r = Math.floor(rng() * 3);
      if(!PREVIEW) floatText(h, ['Cap: double Block!', 'Cap: Block for all!', 'Cap: heal all!'][r], 'crit-f');
      if(r === 0) gainBlock(h, got, true);
      else if(r === 1) living().filter(u => u !== h).forEach(u => gainBlock(u, got, true));
      else living().forEach(u => heal(u, got)); }
  }
  // Hiccup Combo: merkt sich Schaden, Modus (Offensive) und Rest-Zähler; die Wiederholungen löst jede Karte eines Verbündeten aus (dmComboFire)
  if(x.dmCombo && !h.dead){
    const fx = {}; for(const k of ['poison', 'burn', 'ice', 'weak', 'vuln', 'mark']) if(s[k] > 0) fx[k] = s[k];
    (h.dmCombo = h.dmCombo || []).push({dmg:s.dmg || 0, left:x.dmCombo, opt:S.playOpt || DRUNK_OPTS.off[0].id, fx});
    dmComboSync(h);
  }
}
function dmComboSync(h){ const L = h.dmCombo || []; const n = L.reduce((a, q) => a + q.left, 0); if(n > 0) h.status.dmcombo = n; else delete h.status.dmcombo; if(!PREVIEW) updateUnit(h); }
async function dmComboFire(p){                                            // p = Held, der gerade eine Karte gespielt hat: jede Hiccup Combo der anderen Helden wiederholt sich
  for(const h of heroList()){
    if(h === p || h.dead || !(h.dmCombo || []).length) continue;
    for(const q of h.dmCombo.slice()){
      if(q.left <= 0) continue;
      if(!alive().length) return;
      q.left--;
      const t = pick(alive()), opts = String(q.opt || '').split('|');
      let v = q.dmg + (h.status.might || 0) + (h.dmRehabB || 0) + (h.hero ? h.status.strength || 0 : 0);
      if(h.status.weak) v = Math.round(v * WEAK_MULT);
      if(opts.includes('solo')) v *= 2;                                  // Focus: ein Treffer auf ein Ziel = Crit
      const pa = S.actor; S.actor = h;
      if(!PREVIEW){ try { retrigger(h.el, 'lunge'); } catch(e){} }
      if(opts.includes('solo') && !PREVIEW) floatText(t, 'CRIT!', 'crit-f');   // vor dem Treffer, sonst käme „CRIT!“ auch nach einem Fehlschlag
      if(opts.includes('pierce')){ const b = t.block; t.block = 0; dealDamage(t, v); if(!t.dead) t.block = b; } else dealDamage(t, v);
      if(opts.includes('plunder') && !t.dead && t.hp > 0) dmPlunder(h, t);
      if(t.hp > 0 && !t.dead){
        for(const k in q.fx) applyStatus(t, k === 'vuln' ? 'vulnerable' : k, q.fx[k]);
        if(h.dmFallPois) applyStatus(t, 'poison', h.dmFallPois);
      }
      if(t.hp <= 0 && !t.dead) killEnemy(t);
      S.actor = pa;
      if(q.left <= 0) h.dmCombo.splice(h.dmCombo.indexOf(q), 1);
      dmComboSync(h);
      if(!PREVIEW) await sleep(170);
    }
  }
}
function dmHeroHit(h, e, b0){                                             // Gegner trifft einen Helden (nach dem Treffer)
  if(h.dead) return;
  const lost = Math.max(0, (b0 || 0) - (h.block || 0));
  if(!lost) return;
  if(h.status.dmhitback && e && !e.dead && e.hp > 0){ const pa = S.actor; S.actor = h; dealDamage(e, lost); if(!PREVIEW) floatText(e, 'Hit Back!', 'status-f'); if(e.hp <= 0 && !e.dead) killEnemy(e); S.actor = pa; }
  if(h.status.dmtouched && alive().length){
    const n = lost * h.status.dmtouched, cnt = new Map();
    for(let k = 0; k < n; k++){ const t = pick(alive()); cnt.set(t, (cnt.get(t) || 0) + 1); }
    const pa = S.actor; S.actor = h; for(const [t, v] of cnt) applyStatus(t, 'poison', v); S.actor = pa;
  }
}
function dmEnemyActed(e){ if(e.status.taunted){ e.status.taunted--; if(e.status.taunted <= 0){ delete e.status.taunted; delete e.tauntBy; delete e.dmTaunt; delete e.tauntGlobal; } } }
function dmTauntedBy(e){ if(!e || !e.dmTaunt) return null; const h = e.status && e.status.taunted && e.tauntBy && S.heroes[e.tauntBy]; return h && !h.dead && formationLiving()[0] === h ? h : null; }   // nur solange der Taunter vorne steht   // nur der Einzel-Taunt des DM; normaler Taunt läuft über tauntHero()
function dmSyncOne(e, t){                                                  // normaler Taunt: Debuff „Taunted“ auf allen Gegnern anzeigen
  if(!e || e.hero || e.dead || e.dmTaunt) return false;
  if(t && typeof c3DuelTaunter === 'function' && c3DuelTaunter(e)) t = null;   // Duel geht vor Taunt: Duellgegner zeigt kein „Taunted“
  if(t){ if(e.status.taunted === t.status.taunt && e.tauntBy === t.id) return false; e.status.taunted = t.status.taunt; e.tauntBy = t.id; e.tauntGlobal = true; return true; }
  if(e.tauntGlobal){ delete e.status.taunted; delete e.tauntBy; delete e.tauntGlobal; return true; }
  return false;
}
function dmSyncTaunted(u){
  if(!u || !S.enemies || !inCombat()) return;
  const L = formationLiving(), t = L[0] && L[0].status.taunt ? L[0] : null;
  if(u.hero){ const ch = alive().filter(e => dmSyncOne(e, t)); if(ch.length) setTimeout(() => ch.forEach(e => { if(!e.dead) updateUnit(e); }), 0); }
  else dmSyncOne(u, t);
}
function dmPickBoth(a, c){                                                 // Dual Edged Bottle: erst defensiv, dann offensiv wählen
  const step = (style, prev) => {
    const box = document.createElement('div'); box.id = 'optPick';
    box.innerHTML = `<div class="op-inner"><h3>${cardName(c)} – ${style === 'def' ? 'Defensive bonus (1/2)' : 'Offensive bonus (2/2)'}</h3>
      ${DRUNK_OPTS[style].map((o, k) => `<button class="op-btn" data-id="${o.id}"><b>${k + 1}. ${o.name}</b><span>${o.text}</span></button>`).join('')}</div>`;
    $('#stage').appendChild(box);
    const done = id => { box.remove(); removeEventListener('keydown', key, true); if(!id) return deselect(); if(style === 'def') step('off', id); else dispatch({...a, opt:prev + '|' + id}); };
    box.addEventListener('click', ev => { if(ev.target === box){ ev.stopPropagation(); done(null); } });
    const key = ev => { const n = +ev.key; if(n >= 1 && n <= DRUNK_OPTS[style].length){ ev.preventDefault(); ev.stopPropagation(); done(DRUNK_OPTS[style][n - 1].id); } if(ev.key === 'Escape'){ ev.stopPropagation(); done(null); } };
    addEventListener('keydown', key, true);
    box.querySelectorAll('.op-btn').forEach(b => b.onclick = ev => { ev.stopPropagation(); done(b.dataset.id); });
  };
  step('def');
}
function dmDescPost(c, s, d, L){
  const x = s.kx || {}, b = k => (d.kx || {})[k] || 0, v = k => `<b${(x[k] || 0) > b(k) ? ' class="up"' : ''}>${x[k]}</b>`;
  if(x.dmBlkPois) L.push(`Gain 1 Block per ${x.dmBlkPois} Poison on the target.`);
  if(x.dmHealPois) L.push('Choose an enemy: heal 1 HP per Poison on it.');
  if(x.dmKillGem) L.push(cnd(false, 'If it kills an enemy: create a Poison gem.'));
  if(x.dmTauntHit) L.push('Every enemy it hits is <b>Taunted</b>.');
  if(x.dmSoloE) L.push(cnd(false, 'If it hits only one enemy: gain 1 Energy.'));
  if(x.dmHitBack) L.push(`${x.dmHitBack > 1 ? `For ${v('dmHitBack')} turns` : 'Until your next turn'}: whenever an enemy hits your Block, deal the blocked damage back to it.`);
  if(x.dmVulnAll) L.push('Every hit applies 1 Vulnerable.');
  else if(x.dmVulnFirst) L.push('The first hit applies 1 Vulnerable.');
  if(x.dmCombo) L.push(`Repeats whenever an ally plays a card this turn (max ${v('dmCombo')}).`);
  if(x.dmDelayDmg) L.push(`Next turn: deal ${v('dmDelayDmg')} damage ${x.dmDelayHits} times.`);
  if(x.dmRehab) L.push(`For 10 rounds: your attacks deal +${v('dmRehab')} damage per hit.`);
  if(x.dmFallback){ L.push('Until the end of the fight: your attacks hit 1 additional time.'); L.push(cnd(!!(CND_CTX && CND_CTX.h && CND_CTX.h.status && CND_CTX.h.status.dmrehab), 'If Rehab is active: end it – every hit also applies 1 Poison.')); }
  if(x.dmFallPois) L.push(`Every hit applies +${v('dmFallPois')} Poison.`);
  if(x.dmParty) L.push(`This turn: every hit of every hero applies +${v('dmParty')} Poison. You gain 1 Block per Poison applied this way.`);
  if(x.dmCap) L.push('Flip a bottle cap for the Block this card gave you: double it, give it to all allies, or heal all allies by that much.');
}
function dmKeywords(c, s, d, add){
  const x = s.kx || {};
  if(x.dmTauntHit) add('Taunted');
  if(x.dmBlkPois || x.dmHealPois || x.dmKillGem || x.dmFallback || x.dmFallPois || x.dmParty) add('Poison');
  if(s.style === 'both'){ add('Offensive (Drunk Master)'); add('Defensive (Drunk Master)'); }
}
/* === DRUNK KUNG FU MASTER NEU ENDE === */
/* === Buffs mehrfach gespielt (29.11.): Wirkung verdoppelt sich, statt Schwellen zu verschieben ===
   Jeder Buff zählt, wie oft er gespielt wurde (u.bcopy). Buffs, deren Zahl eine Schwelle/Stufe ist, addieren sich nicht mehr,
   sondern behalten die beste Stufe – die Wirkung wird stattdessen mit der Anzahl multipliziert (bcp). */
const BUFF_LEVEL_KEYS = {infCircuit:'min', stormEngine:'min', moc:'min', avatarEl:'max', eternalFlame:'max', avatarRage:'max', lastDrop:'max', unbound:'max',
  dreameater:'max', sleepingeyes:'max', avatarWild:'max', communion:'max', colChamp:'max', kingArena:'max', unbChamp:'max', pyramid:'max', soulAnvil:'max',
  guardAvatar:'max', celFort:'max', retInc:'max', enduring:'max', unbreak:'max', critBuff:'max', forbidden:'max', heartVenom:'max'};
function buffApply(u, key, n){
  const had = !!(u.status && u.status[key]), lv = BUFF_LEVEL_KEYS[key];
  u.bcopy = u.bcopy || {};
  if(!had){ u.bcopy[key] = 1; applyStatus(u, key, n); return; }
  u.bcopy[key] = (u.bcopy[key] || 1) + 1;
  if(lv){ u.status[key] = lv === 'min' ? Math.min(u.status[key], n) : Math.max(u.status[key], n); if(!PREVIEW){ floatText(u, `${STATUS_LABEL[key] || key} ×${u.bcopy[key]}`, 'status-f'); updateUnit(u); } }
  else applyStatus(u, key, n);
}
function bcp(u, key){ return u && u.status && u.status[key] ? Math.max(1, (u.bcopy && u.bcopy[key]) || 1) : 0; }
