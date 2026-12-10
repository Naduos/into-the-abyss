/* ===== OMMATHRA Phase 2 (10.12., Endboss Paket 7 + 8): Echoes (Spiegelbilder) + Echo-Hover =====
   Entwurf: tools/endboss_entwurf.md (Phase 2 "Echo (Grundwerte)", "Kartenspiel des Echos", "Budget-Planung", "Hover-Ansicht", Nachtrag 22). Alles hinter FIN_ON.
   Ein Echo je lebendem Held: HP 54, Spiegelstapel = Kopie von h.deck (inkl. Upgrade/Foil/Gems). Plan je Runde in rollIntent (rng()), Ausfuehrung ueber das
   echte enemyAction (Pseudo-Absichten mit omFix = feste Treffer-Werte), Vorschau ueber incExtraHits (Zahl ueber der Helden-HP-Leiste), Hover = echte makeCard-Karten.
   Zustand (alles in S, koop-/speicherfest): e.echo {hid,spec,pool,pile,gone,depth,pr}, e.servants, S.omEB (Rundenbudgets), e.intent.ops/cards.
   Spiegelbare Karten: Angriff/Block/Heilung/Status (weak, vuln, poison, burn, ice, bleed), Thorns, Strength/Might, Invisible, Tidecaller-Diener. Alles andere wird gefiltert
   (siehe tests/p7_bericht: "nicht umgesetzt"). Passive: Thornwarden, Barbarian, Celestial (Wrath), Thief, Nightblade, Cthulhu's Acolyte, Tidecaller, Drunk Kung Fu Master.
   Hooks in ommathra.js: omEnter2 -> OMECHO.enter, omEnter3 -> OMECHO.shatter, ommaPhase(echoes: OMECHO.els()). */
(() => {
if(typeof FIN_ON === 'undefined' || !FIN_ON) return;
const KEY = 'b_ommathra', EKEY = 'b_echo_';
const F = .7, EHP = 54, ENERGY = 5;
const isB = e => !!(e && !e.hero && e.key === KEY);
const isE = e => !!(e && !e.hero && e.echo);
const bossOf = () => (S.enemies || []).find(isB);
const echoes = () => (S.enemies || []).filter(e => isE(e) && !e.dead);
const solo = () => (S.party || []).length < 2;
const fast = () => { try { return gxOff() || FASTFWD; } catch(x){ return true; } };
const hardM = () => { try { return hardOn(); } catch(x){ return false; } };
const capFrac = () => hardM() ? 1 : .75;        // Nachtrag 22: aktiver Deckel Normal 75 %, Hard 100 % der max HP
const bf = () => hardM() ? 1 : .75;             // Block/Heilung der Echoes: Normal x 0,75, Hard x 1
const R = Math.round;
const hName = h => h.name || h.spec;
let CN = 0; const mkId = () => -(++CN);         // lokale negative Karten-IDs (verbrauchen keinen uid)

/* ---------------------------------------------------------------- Karten: Spiegelstapel-Eintraege */
const SNAPFLD = ['k', 'u', 'f', 'g'];
const dataOf = c => ({k:c.key, u:c.upgraded ? 1 : 0, f:c.foil ? 1 : 0, g:(c.gems || []).map(g => ({...g})), r:c.rune ? JSON.parse(JSON.stringify(c.rune)) : null});
const cardOf = d => { const c = {id:mkId(), key:d.k, gems:(d.g || []).map(g => ({...g}))}; if(d.u) c.upgraded = true; if(d.f) c.foil = true; if(d.r) c.rune = JSON.parse(JSON.stringify(d.r)); return c; };
function withProxy(h, st, fn){                  // echtes stats()/cardDesc() mit neutralem Zustand des Helden (Echo rechnet nicht mit dem Helden-Zustand)
  const keep = {status:h.status, servants:h.servants, m2:h.m2, block:h.block, hand:h.hand, energy:h.energy};
  h.status = {...(st.status || {})}; h.servants = st.servants || []; h.block = st.block || 0; h.energy = 3; if(st.m2) h.m2 = {...(h.m2 || {}), ...st.m2}; h.hand = st.hand || [];
  try { return fn(); } finally { Object.assign(h, keep); } }
const OKF = new Set(['cost', 'hits', 'repeats', 'imprintTimes', 'imprintCards', 'upgraded', 'dmg', 'dmgMin', 'dmgMax', 'hitsMin', 'hitsMax', 'aoe', 'random', 'block', 'blockAll', 'weak', 'weakAll', 'vuln', 'vulnAll',
  'poison', 'poisonAll', 'burn', 'burnAll', 'ice', 'iceAll', 'bleed', 'heal', 'healAll', 'thorns', 'selfDmg', 'buff', 'atkType', 'exhaust', 'banish', 'power', 'invis', 'draw', 'energy', 'drawAll', 'summon', 'depthGain', 'depthCost',
  'allyDraw', 'crit', '_gemD', '_gemDD', 'gemX2', 'gh', 'bonusRange', 'extra', 'leech', 'leechCap', 'initiate', 'critIf', 'gemFlex', 'taunt', 'summonUp', 'mindStun', 'leechFlat', 'healSelf']);
const OKAX = new Set(['needT', 'toBack', 'retain']), OKKX = new Set(['bleed', 'taunt']);
const BUFFS = {strength:'str', fortify:'fort'};  // Powers, die das Echo nutzt (Wirkung auf das Echo selbst)
function badOf(c, d, s){
  if(typeof s.cost !== 'number' || d.unplayable || d.curse || d.status) return 'x';
  for(const f in s){ const v = s[f]; if(!v || OKF.has(f)) continue;
    if(f === 'ax' || f === 'kx'){ for(const q in v) if(!(f === 'ax' ? OKAX : OKKX).has(q) && !(f === 'ax' && /^gem/.test(q))) return f + '.' + q; continue; }
    if(typeof v === 'object' && !Array.isArray(v) && !Object.keys(v).length) continue;
    return f; }
  if(d.cond && d.cond.length) return 'cond';
  if(d.spec === 'dreamweaver' && s.bleed) return 'dream';
  if(s.buff && !BUFFS[s.buff.key]) return 'buff:' + s.buff.key;
  if(s.summonList || s.pickSummon) return 'summon';
  if(s.summon && !SERVANTS[s.summon]) return 'summon';
  if(!(s.dmg || s.dmgMax || s.block || s.blockAll || s.weak || s.weakAll || s.vuln || s.vulnAll || s.poison || s.poisonAll || s.burn || s.burnAll || s.ice || s.iceAll || s.bleed || (s.kx && s.kx.bleed) || s.heal || s.healAll || s.thorns || s.power || s.buff || s.invis || s.summon || s.depthGain)) return 'empty';
  return ''; }
function snapDeck(h){
  const out = [];
  withProxy(h, {}, () => { for(const c of (h.deck || [])){ let ok = false; try { const d = CARDS[c.key], s = stats(c); h.hand = [c]; ok = !badOf(c, d, s); } catch(x){ ok = false; } if(ok) out.push(dataOf(c)); } });
  if(out.length < 3) while(out.length < 3) out.push({k:'__mirror', u:0, f:0, g:[], r:null});  // Mirror Strike (Angriff 6)
  return out; }
/* Mirror Strike: eigene Karte nur fuer die Auffuellung (Entwurf) */
try { if(!CARDS.om_mirrorstrike) CARDS.om_mirrorstrike = {name:'Mirror Strike', rarity:'common', cost:1, type:'attack', dmg:6, up:{dmg:3}, upText:'9 damage', char:'knight', art:() => (CARD_ART.pholystrike ? (typeof CARD_ART.pholystrike === 'function' ? CARD_ART.pholystrike() : CARD_ART.pholystrike) : '')}; } catch(x){}
const realKey = k => k === '__mirror' ? 'om_mirrorstrike' : k;

/* ---------------------------------------------------------------- Einheit */
const ET = spec => ({key:EKEY + spec, name:'Echo of ' + specName(spec), hp:EHP, passive:{}, ai:echoAI, desc:'', flyer:false});
function specName(spec){ for(const c in SPECS) for(const s of SPECS[c]) if(s.id === spec) return s.name; return spec; }
const echoAI = () => ({name:'Mirror'});
try { BIOME_BOSSES.ommathra.partAI = Object.assign(BIOME_BOSSES.ommathra.partAI || {}, {echo:echoAI}); } catch(x){}
const sv = (spec) => { try { const k = EKEY + spec; if(!SVG[k]) SVG[k] = OMMA.echoSvg(spec); } catch(x){ console.warn('echo svg', x); } };
Object.assign(STATUS.omReflection || (STATUS.omReflection = {}), {locked:true, tip:(n, u) => { const h = u && u.echo && S.heroes[u.echo.hid], nm = h ? hName(h) : 'its hero'; return `Reflection of ${nm}: ${solo() ? '' : `immune to ${nm}'s damage. `}While it stands, Ommathra takes 75% less damage from ${nm}. Unremovable.`; }});
try { if(LOCKED_BUFFS.add) LOCKED_BUFFS.add('omReflection'); } catch(x){}
const echoOfHero = hid => echoes().find(e => e.echo.hid === hid);

/* ---------------------------------------------------------------- Budgets (pro Runde, alle Echoes zusammen) */
function bud(){ if(!S.omEB || S.omEB.r !== S.round) S.omEB = {r:S.round, dot:{}, ice:{}}; return S.omEB; }
const DOTK = {poison:1, burn:1, bleed:1};

/* ---------------------------------------------------------------- Plan */
const rngI = n => Math.floor(rng() * n);
function shuffle(a){ for(let i = a.length - 1; i > 0; i--){ const j = rngI(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const SRV = k => SERVANTS[k];
function srvAtk(key, up){ const d = SRV(key); return up && d.upAtk ? d.upAtk : d.atk; }
function fighters(){ const f = formationLiving(); return f.length ? f : living(); }
function pickHero(E, mode){                     // Zielumkehr
  const L = fighters(); if(!L.length) return null;
  if(mode === 'own'){ const h = S.heroes[E.hid]; return h && !h.dead ? h : L[0]; }
  if(mode === 'rnd') return L[rngI(L.length)];
  if(mode === 'most') return L.slice().sort((a, b) => b.hp - a.hp)[0];
  return L[0]; }
function tgtsOf(e, atk, tgt){ try { return atkTargets(e, {atk, dmg:1, tgt}).filter(x => x[0] && !x[0].dead); } catch(x){ return []; } }
function planEcho(e){
  const E = e.echo, h = S.heroes[E.hid], spec = E.spec, B = bud();
  const hd = hardM(), bfv = bf();
  const sim = {str:e.status.strength | 0, thorns:(e.passive && e.passive.thorns) | 0, depth:(E.depth | 0) + 1, hp:e.hp, invis:!!e.status.invis, heals:0, wrath:false, fort:e.status.omFort | 0,
    srv:(e.servants || []).map(x => ({...x})), blk:0, atkd:false, nextInvisBonus:!!E.ib, hits:0};
  const ops = [], cards = [], dmgAtoms = [];
  let energy = ENERGY, zero = 0, tries = 0, nc = 0, capLeft = Math.max(1, Math.floor((h ? h.maxHp : 80) * capFrac()));
  if(!E.pile.length) refill(E);
  const addDmgAtoms = (op) => { for(const [t, m] of tgtsOf(e, op.atk, op.tgt)) for(let k = 0; k < op.hits; k++) dmgAtoms.push([op, k, t.id, m]); };
  /* Turn-Start: Fortify, Guardian-Diener */
  if(sim.fort){ const v = R(sim.fort * bfv); ops.push({o:'blk', v, ov:0, ci:-1}); }
  for(const s of sim.srv) if(s.key === 'guardian'){ const d = SRV('guardian'); ops.push({o:'blk', v:Math.max(1, R((s.blk != null ? s.blk : d.blk) * bfv)), ov:Math.max(1, R((s.blkO != null ? s.blkO : d.blkO) * bfv * .5)), ci:-1, srv:1}); }
  if(spec === 'tidecaller') ops.push({o:'dep', n:1, ci:-1});
  while(nc < 5 && energy >= 0 && tries < 8){
    if(!E.pile.length){ refill(E); if(!E.pile.length) break; }
    const d = E.pile.shift(), rk = realKey(d.k), c = cardOf({...d, k:rk});
    const snap = JSON.stringify(sim); let fx = null; try { fx = compile(e, h, c, d, sim, hd, bfv, capLeft); } catch(x){ console.warn('echo compile', rk, x); }
    const undo = () => { const o = JSON.parse(snap); for(const k in o) sim[k] = o[k]; };
    if(!fx){ undo(); E.gone.push(d.uid); continue; }
    if(fx.cost > energy || (fx.cost === 0 && zero >= 2) || fx.depthNeed > sim.depth){ undo(); E.pile.push(d); tries++; continue; }
    // Budget: Hauptwert < 50 % seines Vollwerts -> unter den Stapel, naechste Karte (hoechstens 4 Nachziehversuche gemeinsam mit Energie)
    let skip = false;
    if(fx.dmgFull > 0 && capLeft < fx.dmgFull * .5 && nc > 0) skip = true;
    if(fx.dotFull) for(const [hid, k, n] of fx.dotFull){ const used = (B.dot[hid] | 0), left = 20 - used; if(left < n * .5 && k in DOTK) skip = true; if(k === 'ice' && 8 - (B.ice[hid] | 0) < n * .5) skip = true; }
    if(skip){ undo(); E.pile.push(d); tries++; continue; }
    // annehmen
    energy -= fx.cost; if(fx.cost === 0) zero++; nc++; tries = 0;
    fx.ci = cards.length; cards.push({k:d.k, u:d.u, f:d.f, g:d.g, r:d.r, cost:fx.cost, ci:fx.ci, pw:fx.power ? 1 : 0});
    for(const op of fx.ops){ op.ci = fx.ci; ops.push(op); if(op.o === 'hit') addDmgAtoms(op); sim.hits++; }
    capLeft = Math.max(0, capLeft - (fx.dmgFull || 0));
    if(fx.removes) E.gone.push(d.uid);
    if(fx.endTurn) break; }
  /* Diener handeln am Zugende */
  const srvOps = servantOps(e, E, sim, bfv);
  for(const op of srvOps){ op.ci = -2; ops.push(op); if(op.o === 'hit') addDmgAtoms(op); }
  /* Schaden-Deckel: gleichmaessig kuerzen (abrunden, mind. 1) */
  const cap = Math.max(1, Math.floor((h ? h.maxHp : 80) * capFrac()));
  let tot = dmgAtoms.reduce((a, [op, k, id, m]) => a + Math.max(1, R(op.v[Math.min(k, op.v.length - 1)] * m)), 0);
  if(tot > cap){ const f = cap / tot;
    for(const op of ops) if(op.o === 'hit') op.v = op.v.map(v => Math.max(1, Math.floor(v * f)));
    let t2 = 0; const ar = dmgAtoms.map(([op, k, id, m]) => [op, k, m]); t2 = ar.reduce((a, [op, k, m]) => a + Math.max(1, R(op.v[Math.min(k, op.v.length - 1)] * m)), 0);
    const order = ar.slice().sort((a, b) => b[0].v[0] - a[0].v[0]); let g = 0;
    while(t2 < cap && g++ < 60){ let did = false; for(const [op, k, m] of order){ const need = Math.max(1, R(m)); if(t2 + need <= cap){ const i = Math.min(k, op.v.length - 1); op.v[i]++; t2 += need; did = true; if(t2 >= cap) break; } } if(!did) break; } }
  /* DoT/Ice: Budget pro Held und Runde (alle Echoes), Stapel kuerzen */
  for(const op of ops){ if(op.o !== 'sta' && !(op.o === 'hit' && op.st && op.st.length)) continue;
    const lst = op.o === 'sta' ? [[op.k, op.n]] : op.st;
    const tg = op.o === 'sta' ? (op.who === 'all' ? living().map(x => x.id) : [op.who]) : tgtsOf(e, op.atk, op.tgt).map(x => x[0].id);
    for(let i = 0; i < lst.length; i++){ const [k] = lst[i]; let n = lst[i][1];
      if(k in DOTK || k === 'ice'){ const M = k === 'ice' ? B.ice : B.dot, lim = k === 'ice' ? 8 : 20; let per = n * (op.o === 'hit' ? op.hits : 1);
        for(const id of tg){ const left = lim - (M[id] | 0); if(left < per) { per = Math.max(left, 0); } }
        n = op.o === 'hit' ? Math.max(0, Math.floor(per / op.hits)) : per; if(per > 0 && n < 1) n = 1;
        for(const id of tg) M[id] = (M[id] | 0) + n * (op.o === 'hit' ? op.hits : 1); lst[i][1] = n; if(op.o === 'sta') op.n = n; } }
    if(op.o === 'hit') op.st = op.st.filter(x => x[1] > 0); }
  const ops2 = ops.filter(o => o.o !== 'sta' || o.n > 0);
  E.pr = S.round; E.ib = sim.invisPending ? 1 : 0; E.simEnd = {depth:sim.depth};
  const it = {omEcho:1, name:'Mirror', ops:ops2, cards, hid:E.hid};
  return it; }
function refill(E){ const gone = new Set(E.gone); E.pile = shuffle(E.pool.filter(d => !gone.has(d.uid))); }
function servantOps(e, E, sim, bfv){
  const ops = []; const L = [];
  for(const s of sim.srv){ const d = SRV(s.key), a = s.atk != null ? s.atk : srvAtk(s.key, s.up), v = Math.max(1, R(a * F));
    if(s.key === 'exploder'){ s.timer = (s.timer != null ? s.timer : d.fuse) - 1; if(s.timer <= 0){ ops.push({o:'hit', atk:'aoe', tgt:null, hits:1, v:[v], st:[], srv:s.key}); ops.push({o:'srvDie', key:'exploder'}); L.push(s); } continue; }
    if(s.key === 'guardian') continue;
    if(s.key === 'healer'){ ops.push({o:'heal', v:Math.max(1, R(a * bfv)), srv:s.key}); continue; }
    if(s.key === 'spawn') ops.push({o:'hit', atk:'normal', tgt:(pickHero(E, 'rnd') || {}).id, hits:1, v:[v], st:[], srv:s.key});
    else if(s.key === 'assassin') ops.push({o:'hit', atk:'back', tgt:null, hits:1, v:[v], st:[], srv:s.key});
    else if(s.key === 'leviathan'){ ops.push({o:'hit', atk:'aoe', tgt:null, hits:1, v:[v], st:[], srv:s.key}); ops.push({o:'dep', n:1, srv:s.key}); }
    else if(s.key === 'sleeper') ops.push({o:'hit', atk:'aoe', tgt:null, hits:2, v:[v, v], st:[], srv:s.key}); }
  return ops; }

/* ---------------------------------------------------------------- Karte -> Effekte (generisch ueber stats()) */
const ST = {weak:'weak', vuln:'vulnerable', poison:'poison', burn:'burn', ice:'ice', bleed:'bleed'};
function compile(e, h, c, d, sim, hd, bfv, capLeft){
  const spec = e.echo.spec;
  let s, cd = CARDS[c.key], txt = null;
  withProxy(h, {hand:[c], m2:sim.wrath ? {heals:3, wrath:1} : {heals:0, wrath:0}}, () => { s = stats(c); });
  if(!s) return null;
  const wrathHeal = spec === 'celestial' && sim.wrath && (s.heal || s.healAll) && !s.dmg;
  if(badOf(c, cd, s) && !(wrathHeal)) return null;
  const fx = {cost:s.cost | 0, ops:[], dmgFull:0, dotFull:[], power:cd.type === 'buff', depthNeed:0, removes:!!(s.exhaust || s.banish || cd.type === 'buff'), uid:d.uid};
  // X-Kosten / unspielbar sind in badOf schon raus
  const type = s.aoe ? 'aoe' : s.random ? 'random' : ['front', 'back', 'pierce', 'splash'].includes(s.atkType) ? s.atkType : 'normal';
  const hits = s.hitsMax ? s.hitsMin + rngI(s.hitsMax - s.hitsMin + 1) : (s.hits || 1);
  const stl = []; for(const k in ST){ const n = s[k], na = s[k + 'All'] || (k === 'vuln' ? s.vulnAll : 0); if(n) stl.push([ST[k], n, false]); if(na) stl.push([ST[k], na, true]); }
  if(s.kx && s.kx.bleed && !s.bleed) stl.push(['bleed', s.kx.bleed, false]);
  const sc = n => Math.max(1, R(n * F));
  let dmgOnce = (s.dmg || s.dmgMax) > 0;
  /* Passive: Bonus auf die Treffer (vor Faktor 0,7) */
  let bonus = 0, mulCrit = 1;
  const hpPct = sim.hp / e.maxHp;
  if(spec === 'barbarian'){ if(hpPct < .75) bonus += 2; if(hpPct < .5) bonus += 4; if(hpPct < .25) mulCrit = 2; }
  if(spec === 'thief') bonus += Math.min(10, Math.floor((e.echo.snap.gold | 0) / 50));
  if(spec === 'acolyte') bonus += Math.floor((e.echo.snap.corr | 0) / 20);
  /* Schaden */
  if(dmgOnce){
    const mode = spec === 'drunkmaster' ? 'rnd' : null;
    const per = () => s.dmgMax ? s.dmgMin + rngI(s.dmgMax - s.dmgMin + 1) : s.dmg;
    const val = (b) => { const keepS = e.status.strength; e.status.strength = sim.str; let v; try { v = attackValue(e, Math.max(0, Math.round(b * mulCrit) + bonus)); } finally { if(keepS) e.status.strength = keepS; else delete e.status.strength; }
      v = Math.max(1, R(v * F)); if(sim.invis && !sim.atkd) v = Math.max(1, R(v * 1.5)); return v; };
    const sts = stl.filter(x => !x[2]).map(x => [x[0], sc(x[1])]);
    if(type === 'random' || mode === 'rnd'){
      for(let k = 0; k < hits; k++){ const t = pickHero(e.echo, 'rnd'); if(!t) break; fx.ops.push({o:'hit', atk:'normal', tgt:t.id, hits:1, v:[val(per())], st:sts.map(x => [...x]), rnd:1}); } }
    else { const vs = []; for(let k = 0; k < hits; k++) vs.push(val(per())); const t = (type === 'normal' || type === 'pierce' || type === 'splash') ? pickHero(e.echo, 'own') : null;
      fx.ops.push({o:'hit', atk:type, tgt:t ? t.id : null, hits, v:vs, st:sts.map(x => [...x])}); }
    sim.atkd = true; if(sim.invis){ sim.invis = false; sim.invisPending = 0; }
    // Vollwert fuer die Budgetpruefung
    fx.dmgFull = fx.ops.reduce((a, op) => a + (op.o === 'hit' ? op.v.reduce((x, y) => x + y, 0) * (type === 'aoe' ? Math.max(1, fighters().length) : 1) : 0), 0);
    for(const x of stl.filter(x => x[2])) fx.ops.push({o:'sta', k:x[0], n:sc(x[1]), who:'all'});
  } else {
    for(const [k, n, all] of stl){ const nn = sc(n); fx.ops.push({o:'sta', k, n:nn, who:all ? 'all' : ((pickHero(e.echo, 'own') || {}).id)}); } }
  for(const [k, n, all] of stl){ const nn = sc(n); const tg = all ? living() : [pickHero(e.echo, 'own')]; for(const t of tg) if(t) fx.dotFull.push([t.id, k, nn * (dmgOnce && !all ? hits : 1)]); }
  /* Block / Heilung / Selbst */
  const nonAtk = !dmgOnce;
  let blk = s.block ? Math.max(1, R(s.block * bfv)) : 0;
  if(spec === 'templar' && nonAtk && cd.type !== 'buff'){ blk = Math.max(1, R(((s.block || 0) + 1) * bfv)); sim.thorns += 2; fx.ops.push({o:'thorns', n:2, p:1}); }
  if(blk || s.blockAll){ const bo = s.blockAll ? Math.max(1, R(s.blockAll * bfv)) : 0; fx.ops.push({o:'blk', v:blk + bo, ov:s.blockAll ? Math.max(1, R(bo * .5)) : 0}); }
  if(wrathHeal){ const n = (s.heal ? s.dmg : 0); }
  if(s.heal || s.healAll){
    if(spec === 'celestial' && sim.wrath){ // Wrath: Heilung -> Schaden auf Helden (+50 %)
      const times = (s.hits || 1), base = (s.heal || s.healAll);
      const v = Math.max(1, R(base * 1.5 * F));
      const t = pickHero(e.echo, 'own'); fx.ops.push({o:'hit', atk:'normal', tgt:t ? t.id : null, hits:times, v:Array(times).fill(v), st:[], wrath:1}); fx.dmgFull += v * times; sim.atkd = true; }
    else { const times = (s.hits || 1), v = Math.max(1, R((s.heal || s.healAll) * bfv)); fx.ops.push({o:'heal', v, times}); if(spec === 'celestial'){ sim.heals += times; if(sim.heals >= 3) sim.wrath = true; } } }
  if(s.selfDmg) fx.ops.push({o:'self', n:s.selfDmg});
  if(s.power) { fx.ops.push({o:'str', n:s.power}); sim.str += s.power; }
  if(s.buff && BUFFS[s.buff.key] === 'str'){ fx.ops.push({o:'str', n:s.buff.n}); sim.str += s.buff.n; }
  if(s.buff && BUFFS[s.buff.key] === 'fort'){ fx.ops.push({o:'fort', n:s.buff.n}); sim.fort += s.buff.n; }
  if(s.thorns){ fx.ops.push({o:'thorns', n:s.thorns}); sim.thorns += s.thorns; }
  if(s.invis || (spec === 'assassin' && cd.type === 'skill' && s.invis)){ fx.ops.push({o:'invis'}); sim.invis = true; sim.invisPending = 1; }
  if(s.depthGain){ fx.ops.push({o:'dep', n:s.depthGain}); sim.depth += s.depthGain; }
  if(s.summon){ const sd = SRV(s.summon), cost = sd.depth; fx.depthNeed = cost; sim.depth -= cost;
    const up = !!(c.upgraded && (s.summonUp || cd.up && cd.up.summonUp)), a = srvAtk(s.summon, up);
    fx.ops.push({o:'sum', key:s.summon, up:up ? 1 : 0, atk:a, cost});
    const x = {key:s.summon, up:up ? 1 : 0, atk:a, next:0}; if(sd.fuse) x.timer = sd.fuse; if(sd.blk != null){ x.blk = up ? sd.upBlk : sd.blk; x.blkO = up ? sd.upBlkO : sd.blkO; }
    sim.srv.push(x); if(sim.srv.length > 5){ let wi = 0; sim.srv.forEach((q, i) => { if((q.atk || 0) < (sim.srv[wi].atk || 0)) wi = i; }); const w = sim.srv.splice(wi, 1)[0]; fx.ops.push({o:'srvOut', i:wi}); } }
  if(!fx.ops.length) return null;
  return fx; }

/* ---------------------------------------------------------------- Spawn / Shatter / Revive */
const PHB = {templar:[60, 3]};
async function spawnOne(boss, h, k, o = {}){
  const spec = h.spec; sv(spec);
  const t = ET(spec), g = makeEnemy(t, 1);
  g.hp = g.maxHp = EHP; g.mult = 1; g.minion = false; g.summoner = boss.id; g.name = 'Echo of ' + specName(spec); g.ai = echoAI; g.status = g.status || {}; g.status.omReflection = 1;
  const pool = snapDeck(h).map((d, i) => ({...d, uid:E_UID(h, i)}));
  g.echo = {hid:h.id, spec, pool, pile:[], gone:[], depth:3, pr:-1, ib:0, snap:{gold:h.gold | 0, corr:h.corruption | 0}, lives:1};
  if(o.revive){ g.echo.lives = 0; }
  const i = S.enemies.indexOf(boss), before = true;
  S.enemies.splice(i, 0, g);
  if(!PREVIEW){ const el = buildUnit(g, false); el.classList.add('summoned', 'om-echo-unit'); if(before) boss.el.before(el); else boss.el.after(el);
    if(spec === 'tidecaller'){ const box = document.createElement('div'); box.className = 'servants omE-sv'; el.prepend(box); } }
  refill(g.echo); rollIntent(g); updateUnit(g);
  if(!fast()){ try { ommaEchoIn(g.el, {reform:!!o.revive}); } catch(x){} await sleep(220); }
  return g; }
const E_UID = (h, i) => h.id + ':' + i;
async function enter(boss){
  let k = 0;
  for(const h of living()){
    if(echoOfHero(h.id)) continue;
    if(S.enemies.filter(o => !o.dead).length >= (typeof MAX_ENEMIES !== 'undefined' ? MAX_ENEMIES : 5)){ const esc = S.enemies.find(o => !o.dead && o.escort); if(esc){ esc.dead = true; try { killEnemy(esc); } catch(x){} } else break; }
    await spawnOne(boss, h, k++); }
  try { for(const u of living()) updateUnit(u); queueIncoming(); } catch(x){} }
function killEcho(e, quiet){ if(e.dead) return; e.dead = true; e.hp = 0; e.intentDone = true; e.servants = []; if(!PREVIEW){ try { servantHud(e, e.el); } catch(x){} } }
function shatter(){
  for(const e of echoes()){ killEcho(e); if(!PREVIEW){ try { updateUnit(e); e.el.classList.add('fled'); } catch(x){} } }
  try { queueIncoming(); } catch(x){} }
const elsOf = () => echoes().map(e => e.el).filter(Boolean);
async function revive(boss){
  const fallen = (S.enemies || []).filter(e => isE(e) && e.dead && e.echo.lives > 0 && !e.echo.gone2);
  if(!fallen.length) return false;
  // das Echo des Helden, das in dieser Phase den meisten Schaden bekam: einfach der erste noch lebende Held mit totem Echo
  const L = living().filter(h => fallen.some(e => e.echo.hid === h.id)); if(!L.length) return false;
  const old = fallen.slice().sort((a, b) => (b.echo.dmgTaken | 0) - (a.echo.dmgTaken | 0)).find(e => L.some(h => h.id === e.echo.hid)), h = S.heroes[old.echo.hid]; old.echo.gone2 = 1; 
  try { old.el && old.el.remove(); } catch(x){}
  S.enemies.splice(S.enemies.indexOf(old), 1);
  await spawnOne(boss, h, 0, {revive:true});
  const g = echoOfHero(h.id); if(g) g.echo.lives = 0;
  return true; }

/* ---------------------------------------------------------------- Immunitaet, 75 % weniger Schaden, Invisible */
function actHero(){ const a = S.actor; return a && a.hero ? a : null; }
const ow = fn => function(t, amount){
  const a = actHero(), args = Array.prototype.slice.call(arguments);
  if(!t || !a || PREVIEW){
    return fn.apply(this, args); }
  if(isE(t) && !t.dead){
    if(!solo() && t.echo.hid === a.id){ try { floatText(t, 'Immune', 'blk'); } catch(x){} return 0; }
    OM.last = t; t.echo.dmgTaken = (t.echo.dmgTaken | 0) + Math.max(0, amount | 0);
    if(t.status && t.status.invis && amount > 0 && !S.dotTick){ const c = a._gxCard; const single = c && !c.aoe && !c.random && !['aoe', 'splash', 'pierce'].includes(c.atk || c.atkType); if(single) args[1] = Math.max(1, Math.floor(amount * .5)); } }
  else if(isB(t) && amount > 0 && echoOfHero(a.id)) args[1] = Math.max(1, R(amount * .25));
  return fn.apply(this, args); };
const OM = {last:null};
dealDamage = ow(dealDamage); loseHP = ow(loseHP);
{ const _dd = dealDamage;                       // reaktive Obergrenze: Rueckschlaege (Thorns) eines Echos je Runde max. 50 % der max HP seines Helden
  dealDamage = function(t, amount){
    if(S._thornHit && t && t.hero && OM.last && isE(OM.last) && !PREVIEW){ const e = OM.last, h = S.heroes[e.echo.hid], cap = Math.max(1, Math.floor((h ? h.maxHp : 80) * .5));
      if(!S.omRB || S.omRB.r !== S.round) S.omRB = {r:S.round, m:{}}; const used = S.omRB.m[e.id] | 0; amount = Math.max(1, Math.min(amount, cap - used)); S.omRB.m[e.id] = used + amount; }
    return _dd.call(this, t, amount); }; }
{ const _sv = c3SwingVal; c3SwingVal = function(e, it, k){ if(it && it.omFix){ const a = it.omFix; return a[Math.min(k, a.length - 1)]; } return _sv.apply(this, arguments); }; }
/* Echo faellt: Diener weg, Vorschau neu */
{ const _ke = killEnemy;
  killEnemy = function(e){ const r = _ke.apply(this, arguments); try { if(isE(e)){ e.servants = []; if(!PREVIEW){ try { servantHud(e, e.el); } catch(x){} queueIncoming(); } } } catch(x){} return r; }; }
/* Spiegel-Diener nicht angreifbar: sie sind keine Einheiten (nur Plaketten ueber dem Echo) */

/* ---------------------------------------------------------------- Vorschau: Schaden auf die Helden (bestehende "incoming"-Zahl) */
function hitsFor(e, h){
  const it = e.intent; if(!isE(e) || !it || !it.omEcho || e.intentDone || e.frozen || e.mindStun) return [];
  const out = [];
  for(const op of it.ops){ if(op.o !== 'hit') continue;
    for(const [t, m] of tgtsOf(e, op.atk, op.tgt)){ if(t !== h) continue;
      for(let k = 0; k < op.hits; k++){ const v = op.v[Math.min(k, op.v.length - 1)];
        out.push(Math.round(c3GuardMul(e, h) * (m === 1 ? v : Math.max(1, Math.round(v * m))))); } } }
  return out; }
{ const _ix = window.incExtraHits;
  window.incExtraHits = (e, h) => { const r = typeof _ix === 'function' ? _ix(e, h) : []; try { const v = hitsFor(e, h); if(v.length) return [...r, ...v]; } catch(x){} return r; }; }
/* Absicht neu rechnen, wenn sich die Heldenreihe aendert (Tod): Ziele sind in der Absicht fest (Umzielen macht atkTargets) */

/* ---------------------------------------------------------------- Absicht (Planung) einhaengen */
{ const _ri = rollIntent;
  rollIntent = function(e){
    if(!isE(e) || PREVIEW) return _ri.apply(this, arguments);
    const E = e.echo;
    if(E.pr === S.round && e.intent && e.intent.omEcho && !e.intentDone) return;
    const r = _ri.apply(this, arguments);
    try { const it = planEcho(e); e.intent = it; e.intentDone = false; if(e.status.omFort == null) {} } catch(x){ console.error('echo plan', x); e.intent = {omEcho:1, name:'Mirror', ops:[], cards:[]}; }
    updateUnit(e); try { queueIncoming(); } catch(x){}
    return r; }; }

/* ---------------------------------------------------------------- Ausfuehrung */
const flyCard = async (e, c) => {
  if(fast() || !e.el) return;
  try { const el = document.createElement('div'); el.className = 'omE-fly'; const d = CARDS[realKey(c.k)], a = d && d.art ? (typeof d.art === 'function' ? d.art() : d.art) : '';
    el.innerHTML = `<div class="omE-flyc ${d ? d.type : 'skill'}"><svg width="46" height="46" viewBox="0 0 54 54">${svgUid(a).replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '')}</svg></div>`;
    const r = e.el.getBoundingClientRect(); el.style.left = (r.left + r.width / 2 - 28) + 'px'; el.style.top = (r.top + 10) + 'px'; document.body.appendChild(el);
    await sleep(520); el.remove(); } catch(x){} };
function applyEchoOps(e, it, _ea){
  return (async () => {
    const E = e.echo, hidOf = id => S.heroes[id];
    for(const op of it.ops){
      if(e.dead || allHeroesDead()) break;
      if(op.ci != null && op.ci >= 0 && op.first !== 1){ const k = it.cards[op.ci]; if(k && !k._shown){ k._shown = 1; await flyCard(e, k); } }
      switch(op.o){
        case 'blk': { gainBlock(e, op.v); const b = bossOf(); if(op.ov && b && !b.dead) gainBlock(b, op.ov); await sleep(160); break; }
        case 'heal': { for(let i = 0; i < (op.times || 1); i++){ heal(e, op.v); await sleep(120); } break; }
        case 'self': { const n = Math.min(op.n, Math.max(0, e.hp - 1)); if(n) loseHP(e, n, 'dmg'); await sleep(120); break; }
        case 'str': { applyStatus(e, 'strength', op.n); break; }
        case 'fort': { e.status.omFort = (e.status.omFort | 0) + op.n; break; }
        case 'thorns': { e.passive.thorns = (e.passive.thorns | 0) + op.n; e.status.thorns = e.passive.thorns; updateUnit(e); break; }
        case 'invis': { e.status.invis = 1; updateUnit(e); break; }
        case 'dep': { E.depth = (E.depth | 0) + op.n; updateUnit(e); break; }
        case 'sum': { const sd = SRV(op.key); E.depth = (E.depth | 0) - op.cost; const x = {key:op.key, up:op.up, atk:op.atk, next:0}; if(sd.fuse) x.timer = sd.fuse; if(sd.blk != null){ x.blk = op.up ? sd.upBlk : sd.blk; x.blkO = op.up ? sd.upBlkO : sd.blkO; }
          e.servants = e.servants || []; e.servants.push(x); if(e.servants.length > 5){ let wi = 0; e.servants.forEach((q, i) => { if((q.atk || 0) < (e.servants[wi].atk || 0)) wi = i; }); e.servants.splice(wi, 1); }
          if(!PREVIEW){ try { servantHud(e, e.el); } catch(x){} } await sleep(200); break; }
        case 'srvDie': { e.servants = (e.servants || []).filter(q => q.key !== op.key || (q.timer != null && q.timer > 1)); if(!PREVIEW){ try { servantHud(e, e.el); } catch(x){} } break; }
        case 'sta': { const L = op.who === 'all' ? living() : [hidOf(op.who)].filter(x => x && !x.dead); for(const h of L) applyStatus(h, op.k, op.n); await sleep(140); break; }
        case 'hit': {
          const p = {atk:op.atk, dmg:1, hits:op.hits, tgt:op.tgt, omFix:op.v, name:'Mirror', omEchoStep:1};
          const tg = tgtsOf(e, op.atk, op.tgt).map(x => x[0]);
          e.intent = p; try { await _ea.call(null, e); } finally { e.intent = it; }
          if(op.st && op.st.length) for(const h of tg) if(!h.dead) for(const [k, n] of op.st) applyStatus(h, k, n * op.hits);
          if(e.dead) break; await sleep(100); break; }
        default: break; } }
    // Diener-Zaehler/Timer
    for(const q of (e.servants || [])) if(q.timer != null && q.key === 'exploder') q.timer--;
    if(!PREVIEW){ try { servantHud(e, e.el); } catch(x){} } })(); }
{ const _ea = enemyAction;
  enemyAction = async function(e){
    const it = e && e.intent;
    if(!isE(e) || !it || !it.omEcho || PREVIEW) return _ea.apply(this, arguments);
    if(e.dead) return;
    const E = e.echo; E.depth = E.depth | 0;
    try { await applyEchoOps(e, it, _ea); } catch(x){ console.error('echo run', x); }
    try { for(const h of living()) updateUnit(h); checkHeroDeaths(); queueIncoming(); } catch(x){}
    return; }; }
/* Boss: Reflect belebt ein gefallenes Echo (nur einmal je Echo) */
{ const _ea2 = enemyAction;
  enemyAction = async function(e){
    const it = e && e.intent; const r = await _ea2.apply(this, arguments);
    try { if(isB(e) && it && it.omx === 'reflect' && e.phase === 2 && !e.dead && !PREVIEW){ await revive(e); } } catch(x){ console.error('echo revive', x); }
    return r; }; }

/* ---------------------------------------------------------------- Absichts-Anzeige (Faecher + Zahlen) */
const TCOL = {attack:['#e0524a', '#7a1a1a'], skill:['#a86ae0', '#4a1a7a'], block:['#4a8ae8', '#1a3a7a'], buff:['#f0c040', '#7a5a10']};
function mini(k, i, n){ const d = CARDS[realKey(k.k)] || {}, col = TCOL[d.type] || TCOL.skill; let a = d.art ? (typeof d.art === 'function' ? d.art() : d.art) : '';
  const inner = a ? `<svg width="18" height="18" viewBox="0 0 54 54">${svgUid(a).replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '')}</svg>` : '';
  const rot = (i - (n - 1) / 2) * 9, dy = Math.abs(i - (n - 1) / 2) * 2;
  return `<span class="omE-mini" style="margin-left:${i ? -5 : 0}px;transform:translateY(${dy}px) rotate(${rot}deg);background:linear-gradient(160deg,${col[0]},${col[1]})"><span class="omE-mi">${inner}</span><span class="omE-mc">${k.cost}</span></span>`; }
function summary(e, it){
  const per = {}; const hid = S.heroes; let blk = 0, ob = 0, heal = 0; const sts = {};
  for(const op of it.ops){
    if(op.o === 'hit'){ for(const [t, m] of tgtsOf(e, op.atk, op.tgt)) for(let k = 0; k < op.hits; k++){ const v = op.v[Math.min(k, op.v.length - 1)]; per[t.id] = (per[t.id] | 0) + (m === 1 ? v : Math.max(1, R(v * m))); }
      for(const [k, n] of (op.st || [])) sts[k] = (sts[k] | 0) + n; }
    else if(op.o === 'blk'){ blk += op.v; ob += op.ov || 0; }
    else if(op.o === 'heal') heal += op.v * (op.times || 1);
    else if(op.o === 'sta') sts[op.k] = (sts[op.k] | 0) + op.n; }
  return {per, blk, ob, heal, sts}; }
{ const _ih = intentHTML;
  intentHTML = function(e){
    const it = e && e.intent;
    if(!isE(e) || !it || !it.omEcho || e.mindStun || e.frozen) return _ih.apply(this, arguments);
    try { const S2 = summary(e, it), vals = Object.values(S2.per), lo = vals.length ? Math.min(...vals) : 0, hi = vals.length ? Math.max(...vals) : 0;
      const fan = `<span class="omE-fan">${it.cards.map((k, i) => mini(k, i, it.cards.length)).join('')}</span>`;
      let nums = '';
      if(hi) nums += `<span class="omE-n atk">${SVG.intentAtk ? SVG.intentAtk : ''}${lo === hi ? hi : lo + '-' + hi}</span>`;
      if(S2.blk) nums += `<span class="omE-n blk">${SVG.shield ? SVG.shield(.5) : ''}${S2.blk}</span>`;
      if(S2.heal) nums += `<span class="omE-n heal">${SVG.roleHealIcon || ''}${S2.heal}</span>`;
      for(const k in S2.sts) nums += `<span class="omE-n deb">${SVG[k + 'Icon'] || SVG.debuffIcon || ''}${S2.sts[k]}</span>`;
      const html = `<span class="ip omE-ip">${fan}${nums}</span>`;
      const line = (icon, text) => `<div class="tl"><span class="ti">${icon}</span><span>${text}</span></div>`;
      let tip = `<b>${e.name}</b>` + line('', 'Plays its hero\'s cards against the party. <b>Hover</b> to see the cards.');
      return {html, tip:'Mirror: plays its hero\'s cards against the party.', tipHtml:tip}; } catch(x){ console.error('echo intent', x); return _ih.apply(this, arguments); } }; }

/* ---------------------------------------------------------------- Hover: die Karten dieses Zuges als echte Karten */
const NAMEOF = id => { const h = S.heroes[id]; return h ? hName(h) : 'a hero'; };
function mirrorText(html, fx, e, ctxs){
  let h = html.replace(/<b class="(?:up|down|crit)">/g, m => m.includes('crit') ? m : '<b>');
  const B = n => `<b class="up">${n}</b>`;
  const hitOps = fx.ops.filter(o => o.o === 'hit'), op0 = hitOps[0];
  const who = op => !op ? '' : op.atk === 'aoe' ? ' to ALL heroes' : op.rnd || op.atk === 'random' ? ' to a random hero' : op.tgt ? ` to ${NAMEOF(op.tgt)}` : (op.atk === 'back' ? ' to the rearmost hero' : op.atk === 'front' ? ' to the frontmost hero' : '');
  h = h.replace(/<span class="tgt">[^<]*<\/span>/g, '');
  h = h.replace(/(?:<br>)?\s*Draw <b>\d+<\/b> cards?\.?/g, '').replace(/(?:<br>)?\s*Draw <b>\d+<\/b> cards? from [^.<]*\.?/g, '');
  h = h.replace(/(?:<br>)?\s*Gain <b>\d+<\/b> <span class="kwy">Energy<\/span>\.?/g, '').replace(/(?:<br>)?\s*The hero draws <b>\d+<\/b> cards?\.?/g, '');
  h = h.replace(/(?:<br>)?\s*<b><span class="kwy">Taunt<\/span><\/b> all enemies for <b>\d+<\/b> turns?\.?/g, '');
  h = h.replace(/(?:<br>)?\s*<span class="kwy">Retain<\/span>\.?(<br>)?/g, '');
  h = h.replace(/Targets the last enemy\.<br>/, '').replace(/\s*<span class="kwy">Crit<\/span>\.?/g, '');
  if(op0){ const vs = op0.v, vt = vs.every(x => x === vs[0]) ? vs[0] : `${Math.min(...vs)}–${Math.max(...vs)}`;
    let used = false;
    h = h.replace(/Deal <b>[^<]+<\/b> damage(?: to a random enemy)?(?: twice| <b>\d+<\/b> times)?/, () => { used = true;
      const n = op0.rnd ? hitOps.length : op0.hits; const rep = n === 2 ? ' twice' : n > 2 ? ` ${n} times` : '';
      if(op0.rnd){ const t = hitOps.map(o => o.v[0]); const a = Math.min(...t), b = Math.max(...t); return `Deal ${B(a === b ? a : a + '–' + b)} damage to a random hero${rep}`; }
      return `Deal ${B(vt)} damage${who(op0)}${rep}`; }); }
  const stOf = k => { const o = fx.ops.find(x => (x.o === 'sta' && x.k === k) || (x.o === 'hit' && (x.st || []).some(q => q[0] === k))); if(!o) return null; return o.o === 'sta' ? {n:o.n, all:o.who === 'all', who:o.who} : {n:o.st.find(q => q[0] === k)[1], all:false, who:o.tgt, hit:1}; };
  const SN = {Poison:'poison', Burn:'burn', Weak:'weak', Vulnerable:'vulnerable', Ice:'ice', Bleed:'bleed'};
  h = h.replace(/Apply <b>(\d+)<\/b> <span class="kwy">(Poison|Burn|Weak|Vulnerable|Ice|Bleed)<\/span>( to ALL enemies)?( per hit)?/g, (m, n, k, all, ph) => {
    const x = stOf(SN[k]); const nn = x ? x.n : 0; if(!nn) return `Apply <b>0</b> <span class="kwy">${k}</span>`;
    const tg = all ? ' to ALL heroes' : (op0 && op0.rnd ? '' : x && x.who ? ` to ${NAMEOF(x.who)}` : ''); return `Apply ${B(nn)} <span class="kwy">${k}</span>${tg}${ph || ''}`; });
  const bo = fx.ops.find(o => o.o === 'blk');
  if(bo){ h = h.replace(/(ALL heroes gain|Gain) <b>\d+<\/b> <span class="kwy">Block<\/span>/, (m, w) => w === 'Gain' ? `Gain ${B(bo.v)} <span class="kwy">Block</span>` : `Gain ${B(bo.v)} <span class="kwy">Block</span>${bo.ov ? `, Ommathra ${B(bo.ov)}` : ''}`); }
  const ho = fx.ops.find(o => o.o === 'heal');
  if(ho){ h = h.replace(/Heal ALL heroes <b>\d+<\/b> HP/, `Heal ${B(ho.v)} HP`).replace(/Heal <b>\d+<\/b> HP( twice| <b>\d+<\/b> times)?/, (m, r) => `Heal ${B(ho.v)} HP${r || ''}`); }
  h = h.replace(/Gain <b>(\d+)<\/b> <span class="kwy">Might<\/span>/, 'Gain <b>$1</b> <span class="kwy">Strength</span>');
  const so = fx.ops.find(o => o.o === 'sum');
  if(so){ const d = SRV(so.key), at = Math.max(1, R(so.atk * F)), bb = bf();
    h = h.replace(/At the end of your turn/g, 'At the end of the Echo’s turn').replace(/At turn start: you gain/, 'At turn start: the Echo gains').replace(/After 2 of your turns/, 'After 2 Echo turns')
      .replace(/random enemy/g, 'random hero').replace(/ALL enemies/g, 'ALL heroes').replace(/Back Attack for/, 'Back Attack for').replace(/heals the hero with the lowest HP/, 'heals the Echo').replace(/gives you 1 Depth/, 'gives the Echo 1 Depth').replace(/other heroes <b>\d+<\/b> Block/, `Ommathra ${B(Math.max(1, R((so.up ? d.upBlkO : d.blkO) * bb * .5)))} Block`);
    if(so.key === 'guardian') h = h.replace(/the Echo gains <b>\d+<\/b> Block/, `the Echo gains ${B(Math.max(1, R((so.up ? d.upBlk : d.blk) * bb)))} Block`);
    else if(so.key === 'healer') h = h.replace(/for <b[^>]*>\d+<\/b>/, `for ${B(Math.max(1, R(so.atk * bb)))}`);
    else h = h.replace(/for <b[^>]*>\d+<\/b>/, `for ${B(at)}`); }
  h = h.replace(/^(?:\s|<br>)+/, '').replace(/(?:<br>\s*){2,}/g, '<br>').replace(/(?:<br>\s*)+$/, '');
  return h; }
function echoCards(e){
  const it = e.intent; if(!it || !it.omEcho) return [];
  const E = e.echo, h = S.heroes[E.hid]; if(!h) return [];
  const out = [];
  for(const k of it.cards){
    const c = cardOf({...k, k:realKey(k.k)}), fx = {ops:it.ops.filter(o => o.ci === k.ci)};
    let el = null;
    withProxy(h, {hand:[c]}, () => {
      const _cd = cardDesc; const keep = window.cardDesc;
      cardDesc = function(cc){ const r = _cd.apply(this, arguments); return cc === c ? mirrorText(r, fx, e) : r; };
      try { el = makeCard(c); } finally { cardDesc = _cd; } });
    if(el) out.push([el, k]); }
  return out; }
let HV = null, HVT = 0;
function hoverOpen(e){
  hoverClose(); if(!isE(e) || e.dead || !e.intent || !e.intent.omEcho || !e.el) return;
  const st = document.getElementById('stage'); if(!st) return;
  const list = echoCards(e); if(!list.length) return;
  const sprite = e.el.querySelector('.sprite') || e.el, s0 = st.getBoundingClientRect(), kk = 1280 / s0.width, r = sprite.getBoundingClientRect();
  const box = document.createElement('div'); box.id = 'omEHover'; box.className = 'omE-hover';
  box.innerHTML = `<div class="omE-hd">${e.name} plays this turn</div><div class="omE-row"></div>`;
  const row = box.querySelector('.omE-row');
  list.forEach(([el, k], i) => { const w = document.createElement('div'); w.className = 'omE-cw'; w.appendChild(el); const n = document.createElement('div'); n.className = 'omE-n1'; n.textContent = i + 1; w.appendChild(n); row.appendChild(w); });
  st.appendChild(box);
  const bw = box.getBoundingClientRect().width * kk, bh = box.getBoundingClientRect().height * kk;
  const cx = (r.left - s0.left + r.width / 2) * kk;
  let x = Math.max(8, Math.min(1280 - bw - 8, cx - bw / 2)); const y = 44;   // ueber der Echo-Reihe: verdeckt keine Nachbar-Echoes
  box.style.left = x + 'px'; box.style.top = y + 'px';
  e.el.classList.add('hovered'); HV = {e, box}; }
function hoverClose(){ document.querySelectorAll('#omEHover').forEach(x => x.remove()); if(HV && HV.e && HV.e.el) HV.e.el.classList.remove('hovered'); HV = null; }
function bindHover(e){
  if(!e.el || e.el._omE) return; e.el._omE = 1;
  const on = () => { clearTimeout(HVT); hoverOpen(e); }, off = () => { clearTimeout(HVT); HVT = setTimeout(hoverClose, 120); };
  e.el.addEventListener('mouseenter', on); e.el.addEventListener('mouseleave', off);
  e.el.addEventListener('click', ev => { if(HV && HV.e === e) hoverClose(); else hoverOpen(e); }); }
{ const _uu = updateUnit;
  updateUnit = function(u){ const r = _uu.apply(this, arguments);
    try { if(isE(u) && u.el && !PREVIEW){ bindHover(u); if(u.dead) hoverClose(); if(u.echo.spec === 'tidecaller'){ servantHud(u, u.el); if((u.status.depth | 0) !== (u.echo.depth | 0)){ if(u.echo.depth) u.status.depth = u.echo.depth; else delete u.status.depth; _uu.call(this, u); } }
        const ic = u.el.querySelector('.intent'); if(ic && u.intent && u.intent.omEcho) ic.classList.remove('hidden'); } } catch(x){}
    return r; }; }
document.addEventListener('click', ev => { if(HV && !ev.target.closest('.om-echo-unit') && !ev.target.closest('#omEHover')) hoverClose(); });

globalThis.OMECHO = {enter, shatter, els:elsOf, revive, isEcho:isE, echoes, planEcho, hoverOpen, hoverClose, echoCards, snapDeck, badOf, hitsFor};
})();
