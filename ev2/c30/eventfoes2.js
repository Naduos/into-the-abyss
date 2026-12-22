/* ===== EVENTFOES2 (04.12.): Mechanik der Event-Gegner nach tools/elite_boss_rework.md (Abschnitt Event-Gegner) =====
   Furious Blacksmith (Grudge/Thief), Hollow Crown Demon (Hunger), Crystal Giant (Stored Light), Spirit Hunt (Bear/Wolf/Serpent/Falcon),
   Master of the House (Candle Imps), Hired Blades (Well Paid), Poachers (Quarry), Arena hard (keine stapelnden Elite-Paare).
   Zustand liegt in e.efv (Wahrheit) und wird in e.passive gespiegelt (Anzeige). Alles sofort (kein setTimeout fuer Zustand).
   Quell-Patches (Block, Gift, Phasing) in ev2/eventfoes2.py. Abschaltbar: window.__EF2_OFF = true (Sim: vorher/nachher). */
(() => {
if(window.__EF2_OFF) return;
const NH = () => Math.max(1, (S.party || []).length);
const EF = e => e.efv || (e.efv = {});
const efSc = (e, base, single) => Math.max(1, Math.round(base * (e.mult || 1) * (e.boss || e.elite ? 1.45 : .85) * easyF() * (single ? (PARTY_DMG[NH()] || 1) : 1)));
const fx = (u, c, n, o) => { if(PREVIEW) return; try { AX.sparks(u, c, n, o); } catch(x){} };

/* ---------- Statussymbole (flach, dunkle Kontur) ---------- */
const ico = b => `<svg width="16" height="18" viewBox="0 0 40 46">${b}</svg>`;
const ST = (k, label, body, tip, o = {}) => { SVG['ef_' + k] = ico(body); STATUS_LABEL[k] = label; STATUS[k] = Object.assign({icon:'ef_' + k, tip, locked:true}, o); };
ST('thief', 'Thief', `<circle cx="20" cy="23" r="16" fill="#5a0e14" stroke="#2a0408" stroke-width="3"/><circle cx="20" cy="23" r="10.5" fill="none" stroke="#ff5a4a" stroke-width="2.6"/><circle cx="20" cy="23" r="3.6" fill="#ff8a6a"/><g transform="rotate(-40 20 23)"><rect x="18" y="16" width="4.4" height="24" rx="2" fill="#a8622a" stroke="#2a1404" stroke-width="2"/><rect x="8" y="6" width="24" height="12" rx="2.4" fill="#ffb03a" stroke="#2a1404" stroke-width="2.6"/><rect x="8" y="6" width="9" height="12" rx="2" fill="#ff7a1a" stroke="#2a1404" stroke-width="2.6"/><path d="M19 9.5 H29" stroke="#fff2c0" stroke-width="1.8" stroke-linecap="round" opacity=".85"/></g>`,
  () => `Thief: the Furious Blacksmith wants his hammer back. His single-target attacks hit the hero (Taunt still goes first). Unremovable.`, {flag:true});
ST('hunger', 'Hunger', `<path d="M4 34 L8 10 L14 22 L20 6 L26 22 L32 10 L36 34Z" fill="#e8b84a" stroke="#3a1a0a" stroke-width="3" stroke-linejoin="round"/><path d="M8 34 H32" stroke="#3a1a0a" stroke-width="3"/><path d="M10 34 V40 M15 34 V41 M20 34 V40 M25 34 V41 M30 34 V40" stroke="#f0e8d8" stroke-width="3" stroke-linecap="round"/>`,
  n => `Hunger ${n}: attacks deal +${(hardOn() ? 5 : 4) * (+n || 0)} damage. Taking 25% of its max HP in damage within a round lowers Hunger by 2. Hunger grows by 1 every turn.`);
ST('storedLight', 'Stored Light', `<path d="M20 4 L36 34 H4Z" fill="#a8d8ff" stroke="#2a3a6a" stroke-width="3" stroke-linejoin="round"/><path d="M20 4 L20 34 M12 20 L28 20" stroke="#fff" stroke-width="1.8" opacity=".75"/><path d="M2 40 H38" stroke="#ff9ad8" stroke-width="3" stroke-linecap="round"/><path d="M8 44 H32" stroke="#ffe86a" stroke-width="2.4" stroke-linecap="round"/>`,
  n => `Stored Light ${n}: every Area hit against the Crystal Giant stores ${hardOn() ? 3 : 2} Light. Refract adds ${n} damage, then the Light is spent.`);
ST('thickHide', 'Thick Hide', `<path d="M6 8 Q20 2 34 8 Q38 24 30 34 Q24 42 20 44 Q16 42 10 34 Q2 24 6 8Z" fill="#4a9a8a" stroke="#0a2a24" stroke-width="3"/><path d="M12 14 Q20 10 28 14 M10 22 Q20 18 30 22 M14 30 Q20 27 26 30" stroke="#8ae8d0" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M14 36 L12 40 M26 36 L28 40" stroke="#3a7a2a" stroke-width="3" stroke-linecap="round"/>`,
  () => `Thick Hide: Block does not expire. Maul spends all Block and deals half of it as extra damage.`, {flag:true});
ST('prey', 'Prey', `<path d="M8 4 L18 40 M18 4 L26 40 M28 4 L34 40" stroke="#d8e8f4" stroke-width="5" stroke-linecap="round"/><path d="M8 4 L18 40 M18 4 L26 40 M28 4 L34 40" stroke="#6a4a3a" stroke-width="1.8" stroke-linecap="round"/><circle cx="20" cy="26" r="3" fill="#ff5a5a" stroke="#3a0a0a" stroke-width="1.4"/>`,
  () => `Prey: the wolves hunt the hero this round (Taunt still goes first). Each wolf attack after the first deals ${hardOn() ? 3 : 2} more damage. Cleansable.`, {flag:true});
ST('coilingVenom', 'Coiling Venom', `<path d="M10 40 Q-2 30 12 26 Q30 22 24 14 Q20 6 30 6" stroke="#3a8a3a" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M10 40 Q-2 30 12 26 Q30 22 24 14 Q20 6 30 6" stroke="#a8e86a" stroke-width="2.4" fill="none" stroke-linecap="round"/><circle cx="32" cy="7" r="4" fill="#3a8a3a" stroke="#0a2a0a" stroke-width="2"/><path d="M14 40 H34" stroke="#8a3aca" stroke-width="3" stroke-linecap="round"/>`,
  () => `Coiling Venom: while the Serpent Heart lives, Poison on heroes does not decay.`, {flag:true});
ST('updraft', 'Updraft', `<path d="M34 4 Q16 6 8 24 Q6 32 8 40 Q16 30 22 26 L16 40 Q30 32 34 4Z" fill="#e8f0f8" stroke="#3a4a5a" stroke-width="3" stroke-linejoin="round"/><path d="M14 30 Q22 20 30 10" stroke="#8ab8d8" stroke-width="2" fill="none"/><path d="M3 12 Q10 10 14 14 M2 20 Q8 18 11 21" stroke="#9ad8ff" stroke-width="2.4" fill="none" stroke-linecap="round"/>`,
  () => `Updraft: dodges the next hit against it.`, {flag:true});
ST('candleLight', 'Candle Flame', `<rect x="14" y="20" width="12" height="22" rx="2" fill="#f4ecd0" stroke="#5a4a2a" stroke-width="3"/><path d="M20 4 Q30 14 26 20 Q20 24 14 20 Q10 14 20 4Z" fill="#ffb02a" stroke="#6a2a04" stroke-width="2.4"/><path d="M20 12 Q24 16 20 20 Q16 16 20 12Z" fill="#fff0a0"/>`,
  () => `Candle Imp: while it burns, the Master of the House stays a phantom for 2 turns.`, {flag:true});
ST('wellPaid', 'Well Paid', `<path d="M14 12 Q20 4 26 12 L32 36 Q32 44 20 44 Q8 44 8 36Z" fill="#c8a040" stroke="#4a2a08" stroke-width="3"/><path d="M13 12 H27" stroke="#4a2a08" stroke-width="4" stroke-linecap="round"/><path d="M20 22 V36 M16 26 H24 M16 32 H24" stroke="#4a2a08" stroke-width="2.4" stroke-linecap="round"/>`,
  () => `Well Paid: only the elite itself starts with Block and carries a purse. At 25% HP it drops the purse and becomes Desperate.`, {flag:true});
ST('desperate', 'Desperate', `<path d="M20 3 L25 15 L38 14 L28 24 L33 38 L20 30 L7 38 L12 24 L2 14 L15 15Z" fill="#e84a2a" stroke="#3a0a04" stroke-width="3" stroke-linejoin="round"/><circle cx="20" cy="22" r="4" fill="#ffd86a"/>`,
  () => `Desperate: the purse is dropped, it fights on with +2 Strength.`, {flag:true});
ST('quarry', 'Quarry', `<circle cx="20" cy="23" r="15" fill="none" stroke="#c8a050" stroke-width="3.4"/><path d="M20 2 V14 M20 32 V44 M2 23 H12 M28 23 H38" stroke="#c8a050" stroke-width="3.4" stroke-linecap="round"/><circle cx="20" cy="23" r="3.4" fill="#d83a2a" stroke="#3a0a04" stroke-width="1.4"/><circle cx="20" cy="23" r="15" fill="none" stroke="#2a1a08" stroke-width="1" opacity=".6"/>`,
  n => `Quarry ${n}: the poachers target the hero with their single-target attacks (Taunt still goes first) and deal ${hardOn() ? 3 : 2} more damage. ${n} turn${n > 1 ? 's' : ''} left. Cleansable.`);
const HERO_KEYS = ['thief', 'prey', 'quarry'];
for(const k of HERO_KEYS) DEBUFF_SET.add(k);
HERO_DEBUFF_KEYS.push('prey', 'quarry');
const clearHero = () => { try { heroList().forEach(h => HERO_KEYS.forEach(k => delete h.status[k])); } catch(x){} };

/* ---------- Debuff-Animationen und Klaenge der neuen Helden-Debuffs ---------- */
Object.assign(DBF_COL, {thief:'#ff8a3a', prey:'#b8c8d8', quarry:'#c8a050'});
const FXI = (u, body, d, o = {}) => { try { AX.icon(u, `<svg viewBox="-20 -24 40 48" width="40" height="48">${body}</svg>`, [{transform:'translate(0,26px) scale(.7,.2)', opacity:0}, {transform:'translate(0,0) scale(1)', opacity:1, offset:.45}, {transform:'translate(0,-4px) scale(1.05)', opacity:0}], 640, Object.assign({delay:d, z:27}, o)); } catch(x){} };
DBF_FX.thief = (u, c, d) => { FXI(u, `<rect x="-14" y="-16" width="24" height="13" rx="3" fill="#9a9aa8" stroke="#2a2a32" stroke-width="2.4"/><path d="M8 -3 L14 18" stroke="#8a5a2a" stroke-width="5" stroke-linecap="round"/><path d="M-10 -12 H4" stroke="#e8e8f4" stroke-width="2" stroke-linecap="round"/><path d="M-16 6 V14" stroke="${c}" stroke-width="4.4" stroke-linecap="round"/><circle cx="-16" cy="20" r="3" fill="${c}"/>`, d, {dy:-18});
  AX.sparks(u, [c, '#ffd86a', '#fff'], 10, {dir:Math.PI / 2, spread:2.4, dist:46, sz:4, shape:'glint', grav:70, delay:d + 240, dur:620}); AX.flash(u, c, {delay:d + 200, b:1.3}); };
DBF_FX.prey = (u, c, d) => { FXI(u, `<path d="M-14 -18 L-6 18 M-2 -18 L4 18 M10 -18 L14 18" stroke="#eef6ff" stroke-width="4.4" stroke-linecap="round"/><path d="M-14 -18 L-6 18 M-2 -18 L4 18 M10 -18 L14 18" stroke="#c43a3a" stroke-width="1.6" stroke-linecap="round"/>`, d);
  AX.sparks(u, [c, '#ff6a6a'], 7, {dist:40, sz:4, shape:'shard', spin:4, delay:d + 260, dur:480}); };
DBF_FX.quarry = (u, c, d) => { FXI(u, `<circle cx="0" cy="0" r="15" fill="none" stroke="${c}" stroke-width="3.2"/><path d="M0 -20 V-8 M0 8 V20 M-20 0 H-8 M8 0 H20" stroke="${c}" stroke-width="3.2" stroke-linecap="round"/><circle cx="0" cy="0" r="3.2" fill="#d83a2a"/>`, d, {dy:-18});
  AX.ring(u, c, 70, {delay:d + 160, dur:480}); AX.sparks(u, [c, '#fff'], 6, {dist:38, sz:4, shape:'glint', delay:d + 220, dur:440}); };
{ const _sfx = AUDIO.sfx; const M = {thief:'brittle', prey:'hunted', quarry:'mark'};
  AUDIO.sfx = function(n, o){ if(n === 'dbf' && o && M[o.k]) o = {...o, k:M[o.k]}; return _sfx.call(this, n, o); }; }

/* ---------- Kampfkontext: Karte (Flaeche?) ---------- */
{ const _pc = playCardInner;
  playCardInner = async function(h, i, target){
    let cx = null; try { const s = stats(h.hand[i]); cx = {aoe:!!s.aoe}; } catch(x){}
    const pv = S._efCtx; S._efCtx = cx;
    try { return await _pc.apply(this, arguments); } finally { S._efCtx = pv; } }; }

/* ---------- Vorlagen: neue Zugfolgen und Passive ---------- */
const mod = (moves, o) => moves.map(m => o[m.name] ? {...m, ...o[m.name]} : m);
{ // 07.12.: Hammer Blow -5 % (24*0.95, Rundung nach Skalierung). Schmied: Hammer Blow wird Einzelangriff (zielt auf den Thief), Werte bleiben (Nutzer: keine Schadenssenkung)
  SMITH.ai = e => e.turn === 1 ? {strength:3, block:8, name:'Stoke the Forge'}
       : e.turn % 3 === 2 ? {atk:'splash', dmg:24 * 0.95, strength:2, name:'Hammer Blow'}
       : e.turn % 3 === 0 ? {dmg:5, burn:3, strength:2, name:'Molten Spray'}
       : {block:12, strength:2, name:'Temper'};
  window.evSmithAI = SMITH.ai;   // fuer den Schnappschuss registriert (siehe elites2.js)
  SMITH.desc = 'He caught you at his anvil. The hero who upgraded the most is the Thief: his hammer blows go there. Heats up more every round (+2 Strength, stacking).'; }
EV_DEMON.passive = {hunger:'0'};
EV_DEMON.desc = 'You refused his bargain. He only strikes the front, and he is always hungry. Hunger grows every turn. Burst him down to starve it.';
EV_DEMON.ai = e => ({atk:'front', dmg:11, efx:'hunger', name:['Claw', 'Rend', 'Crush', 'Devour', 'Unmake'][Math.min(4, e.turn - 1)]});
EV_CRYSTAL_GIANT.passive = {armor:3, storedLight:'0'};
EV_CRYSTAL_GIANT.desc = 'Half-buried and very much awake. Armor 3. Every Area hit against it stores Light, and Refract spends it.';
EV_CRYSTAL_GIANT.ai = e => e.turn % 2 ? {atk:'front', dmg:10, name:'Crystal Fist'} : {atk:'splash', dmg:6, efx:'refract', name:'Refract'};
EV_SPIRIT_BEAR.passive = {thickHide:1};
EV_SPIRIT_BEAR.desc = "One of Morrgan's shapes, roaming without him. Its fur shield never fades, and Maul spends all of it.";
EV_SPIRIT_BEAR.ai = e => e.turn % 3 === 1 ? {atk:'front', dmg:12, name:'Crushing Paw', ...(hardOn() ? {vulnerable:1} : {})} : e.turn % 3 === 2 ? {block:14, taunt:1, name:'Stand Your Ground'} : {atk:'front', dmg:10, efx:'maul', name:'Maul'};
MINIONS.imp.efCandle = true;

/* ---------- Erzeugung: Event-Kaempfe markieren und anpassen ---------- */
const NAMES = {smith:'Furious Blacksmith'};
{ const _esl = evSpawnList;
  evSpawnList = function(f){
    let f2 = f;
    if(f && f.ev === 'attic') f2 = {...f, list:f.list.map(x => x.be ? {...x, hpMul:1.1} : x).concat(hardOn() ? [{mn:'imp'}] : []), special:{name:'The Master of the House', desc:'A phantom duelist with two candle imps. While one burns, he stays a phantom for 2 turns.'}};
    const r = _esl.call(this, f2);
    try {
      const L = r.list, ev = f && f.ev;
      for(const e of L){
        if(ev === 'demon' && e.name === 'Hollow Crown Demon'){ e.efk = 'demon'; EF(e).hunger = 0; }
        else if(ev === 'smash' && e.name === 'Crystal Giant'){ e.efk = 'crystal'; EF(e).light = 0; }
        else if(ev === 'hunt' && f.spirit === 'bear'){ e.efk = 'bear'; }
        else if(ev === 'hunt' && f.spirit === 'wolf' && e.name === 'Thorn Stalker'){ e.efk = 'wolf'; e.moves = mod(e.moves, {Backstab:{dmg:10}, 'Poison Barb':{dmg:6}}); }
        else if(ev === 'hunt' && f.spirit === 'serpent'){
          if(e.name === 'Nightshade') e.moves = mod(e.moves, {'Toxic Bloom':{poison:hardOn() ? 3 : 2}});
          if(e.name === 'Spore Shaman'){ e.efk = 'serpentheart'; e.passive.coilingVenom = 1; } }
        else if(ev === 'hunt' && f.spirit === 'falcon'){ e.efk = 'falcon'; e.moves = mod(e.moves, {'Aimed Shot':{dmg:10}, 'Pinecone Shot':{dmg:10}}); }
        else if(ev === 'attic'){
          if(e.name === 'Phantom Duelist'){ e.efk2 = 'master'; e.name = 'The Master of the House'; }   // nur Anzeigename, Logik laeuft ueber elk/efk2
          if(e.key === 'imp'){ e.name = 'Candle Imp'; e.efk = 'candle'; e.passive.candleLight = 1; } }
        else if(ev === 'rob' || ev === 'stagfree'){ e.efk = 'poach'; if(e.name === 'Poacher Marksman'){ e.efm = true; e.moves = mod(e.moves, {'Aimed Shot':{dmg:10}}); } }
      }
    } catch(x){ console.error('eventfoes2 spawn', x); }
    return r; }; }
{ const _sb = spawnBiome;
  spawnBiome = function(kind){
    const r = _sb.apply(this, arguments);
    try {
      if(kind === 'smith' && r.list[0]){ r.list[0].efk = 'smith'; if(hardOn()) r.list[0].status.strength = (r.list[0].status.strength || 0) + 2; }
      if(kind === 'elite' && S.hiredBlades){                             // Hired Blades: Well Paid
        for(const e of r.list){ if(e.minion || e.mirage || e.elite !== true || !e.elk || e.elk === 'phylactery' || e.elk === 'egg') continue;   // nur die Elite selbst, nie Biom-Zusatzeinheiten/Summons
          e.hp = e.maxHp = Math.max(1, Math.round(e.maxHp * .92)); e.block = Math.max(1, Math.round(e.maxHp * (hardOn() ? .15 : .1))); e.efpurse = true; e.passive.wellPaid = 1; } }
    } catch(x){ console.error('eventfoes2 biome', x); }
    return r; }; }

/* ---------- Arena (hard): keine stapelnden Elite-Paare ---------- */
const BAD_PAIRS = [['necromancer', 'lichking'], ['miragedjinn', 'scarabqueen'], ['dwarfthane', 'granitetitan']];
{ const _be = biomeElites;
  biomeElites = function(n){
    const out = _be.apply(this, arguments);
    try {
      const ids = () => out.map(x => x && x.id);
      const bad = () => BAD_PAIRS.some(p => p.every(k => ids().includes(k)));
      if(n === 2 && out.length === 2 && bad()){
        const B = BIOMES[S.biome], cand = B.elites.filter(id => BE[id] && BE[id] !== out[0] && !BAD_PAIRS.some(p => p.includes(id) && p.includes(out[0].id)));
        if(cand.length) out[1] = BE[cand[Math.floor(rng() * cand.length)]];
      }
    } catch(x){ console.error('eventfoes2 arena', x); }
    return out; }; }

/* ---------- Spiegelung in die Anzeige ---------- */
const mirrorN = (e, k, v) => { e.passive[k] = v > 0 ? v : '0'; };
const syncE = e => { try { if(e.efk === 'demon') mirrorN(e, 'hunger', EF(e).hunger | 0); if(e.efk === 'crystal') mirrorN(e, 'storedLight', EF(e).light | 0); } catch(x){} };

/* ---------- Helfer: Markierte Helden ---------- */
const heroWith = k => formationLiving().find(h => h.status && h.status[k] > 0);
const retarget = (r, type, g) => { const L = formationLiving(); if(!g || g.dead || !L.includes(g)) return r; const j = L.indexOf(g);
  if(type === 'pierce') return [[g, 1], ...(L[j + 1] ? [[L[j + 1], .5]] : [])];
  if(type === 'splash') return [[g, 1], ...[L[j - 1], L[j + 1]].filter(Boolean).map(x => [x, .5])];
  return [[g, 1]]; };
const markKey = e => e.efk === 'smith' ? 'thief' : e.efk === 'wolf' ? 'prey' : e.efk === 'poach' ? 'quarry' : null;

{ const _at = atkTargets;
  atkTargets = function(e, it){
    let r = _at.apply(this, arguments);
    try {
      const k = e && markKey(e); if(!k) return r;
      const type = atkOf(it) || 'normal';
      if(type === 'aoe' || (dmTauntedBy(e) || tauntHero())) return r;
      const g = heroWith(k); if(g && r.length) r = retarget(r, type, g);
    } catch(x){}
    return r; }; }

/* ---------- Dynamischer Schaden (live in der Absicht) ---------- */
const preyAhead = e => { let n = 0; for(const o of S.enemies){ if(o === e) break; if(o.efk === 'wolf' && !o.dead && !o.intentDone && o.intent && o.intent.dmg) n++; } return n; };
{ const _am = c3AtkMod;
  c3AtkMod = function(e, v){
    v = _am.apply(this, arguments);
    try {
      if(!e || e.hero || !e.efk) return v;
      const it = e.intent; if(!it || !it.dmg) return v;
      if(e.efk === 'demon' && it.efx === 'hunger') v += efSc(e, (hardOn() ? 5 : 4) * (EF(e).hunger | 0), true);
      else if(e.efk === 'crystal' && it.efx === 'refract') v += (EF(e).light | 0);
      else if(e.efk === 'bear' && it.efx === 'maul') v += Math.floor((e.block || 0) / 2);
      else if(e.efk === 'wolf'){ const t = atkTargets(e, it)[0]; if(t && t[0].status && t[0].status.prey){ const n = (S.efPreyN | 0) + preyAhead(e); v += (hardOn() ? 3 : 2) * Math.min(2, n); } }
      else if(e.efk === 'poach' && atkOf(it) !== 'aoe'){ const t = atkTargets(e, it)[0]; if(t && t[0].status && t[0].status.quarry) v += (hardOn() ? 3 : 2); }
    } catch(x){}
    return v; }; }

/* ---------- Schaden auf Gegner: Updraft, Light, Hunger, Purse ---------- */
const purseCheck = t => { if(!t.efpurse || t.dead || !(t.hp > 0) || t.hp > Math.ceil(t.maxHp * .25)) return;
  t.efpurse = false; delete t.passive.wellPaid; t.passive.desperate = 1; applyStatus(t, 'strength', 2);
  fx(t, ['#ffd86a', '#c8a040', '#fff3a0'], 12, {dist:54, sz:5, shape:'glint', grav:60, dur:620}); if(!PREVIEW) updateUnit(t); };
const hungerHit = (t, lost) => { const ev = EF(t); if(ev.hrk !== S.round){ ev.hrk = S.round; ev.hr = 0; ev.dropped = false; }
  ev.hr += lost; if(!ev.dropped && ev.hr >= Math.max(1, Math.ceil(t.maxHp * .25))){ ev.dropped = true; if(ev.hunger > 0){ ev.hunger = Math.max(0, ev.hunger - 2); syncE(t); if(!PREVIEW){ updateUnit(t); fx(t, ['#8a3aca', '#e8b84a'], 8, {dist:40, sz:4, shape:'shard', dur:480}); } } } };
const afterLoss = (t, lost) => { if(lost > 0){ if(t.efk === 'demon') hungerHit(t, lost); } purseCheck(t); };
{ const _dd = dealDamage;
  dealDamage = function(t, amount){
    if(!t || t.dead || t.hero || !(t.efk || t.efpurse)) return _dd.apply(this, arguments);
    const A = S.actor, byHero = !!(A && A.hero) && !S.dotTick;
    if(byHero && amount > 0 && t.passive && t.passive.updraft){ delete t.passive.updraft; if(!PREVIEW){ floatText(t, 'Dodged', 'blk'); updateUnit(t); } return 0; }
    if(t.efk === 'crystal' && byHero && S._efCtx && S._efCtx.aoe){ EF(t).light = Math.min(20, (EF(t).light | 0) + (hardOn() ? 3 : 2)); syncE(t); if(!PREVIEW) updateUnit(t); }
    const hp0 = t.hp;
    const r = _dd.apply(this, arguments);
    try { afterLoss(t, hp0 - t.hp); } catch(x){ console.error('eventfoes2 dd', x); }
    return r; }; }
{ const _lh = loseHP;
  loseHP = function(t, amount, cls){
    if(!t || t.dead || t.hero || !(t.efk || t.efpurse)) return _lh.apply(this, arguments);
    const hp0 = t.hp;
    const r = _lh.apply(this, arguments);
    try { afterLoss(t, hp0 - t.hp); } catch(x){ console.error('eventfoes2 lh', x); }
    return r; }; }

/* ---------- Absicht: zusaetzliche Zeilen ---------- */
const ICN = k => SVG['ef_' + k] || '';
const LINES = (e, it) => {
  const L = [], add = (icon, text, part) => L.push({icon, text, part});
  if(it.efx === 'hunger'){ const h = EF(e).hunger | 0; add(ICN('hunger'), `Hunger <b>${h}</b>: <b>+${efSc(e, (hardOn() ? 5 : 4) * h, true)}</b> damage`, ''); }
  if(it.efx === 'refract'){ const n = EF(e).light | 0; add(ICN('storedLight'), `Refract: spends <b>${n}</b> stored Light as extra damage`, ''); }
  if(it.efx === 'maul'){ const b = e.block | 0; add(ICN('thickHide'), `Maul: spends all Block (<b>${b}</b>), half of it is extra damage`, ''); }
  if(e.efk === 'falcon' && ((e.turn || 0) % 2 === 0 || hardOn())) add(ICN('updraft'), 'Take Wing: dodges the next hit against it', `<span class="ip buf">${ICN('updraft')}</span>`);
  if(e.efk === 'wolf' && it.dmg){ const t = atkTargets(e, it)[0]; if(t && t[0].status && t[0].status.prey) add(ICN('prey'), `Hunts the Prey: <b>+${(hardOn() ? 3 : 2) * Math.min(2, (S.efPreyN | 0) + preyAhead(e))}</b> damage from earlier wolf attacks`, ''); }
  if(e.efk === 'smith' && it.dmg && markKey(e) && heroWith('thief')) add(ICN('thief'), `Goes for the Thief: <b>${heroWith('thief').name}</b>`, '');
  return L; };
{ const _ih = intentHTML;
  intentHTML = function(e){
    const r = _ih.apply(this, arguments);
    try { const it = e.intent; if(!it || e.frozen || e.mindStun) return r;
      const L = LINES(e, it); if(!L.length) return r;
      r.html += L.map(l => l.part || '').join('');
      r.tip += (r.tip.endsWith(': ') ? '' : ', ') + L.map(l => l.text.replace(/<[^>]+>/g, '')).join(', ');
      r.tipHtml += L.map(l => `<div class="tl"><span class="ti">${l.icon}</span><span>${l.text}</span></div>`).join('');
    } catch(x){}
    return r; }; }

/* ---------- Runden-Takt: Thief, Prey, Quarry ---------- */
const pickRand = L => L.length ? L[Math.floor(rng() * L.length)] : null;
const setMark = (h, k, n) => { if(!h) return; delete h.status[k]; applyStatus(h, k, n); };
{ const _sr = startRound;
  startRound = async function(){
    if(!PREVIEW) try {
      const r = (S.round || 0) + 1, L = living();
      for(const h of L){ if(h.status.quarry){ h.status.quarry--; if(h.status.quarry <= 0) delete h.status.quarry; updateUnit(h); } if(h.status.prey){ delete h.status.prey; updateUnit(h); } }
      const smith = S.enemies.find(o => o.efk === 'smith' && !o.dead);
      if(smith && !EF(smith).thief && L.length){                        // Thief: meiste Upgrades in diesem Forge-Besuch (Gleichstand zufaellig)
        const up = S.efUp || {}; let best = -1, c = [];
        for(const h of L){ const n = up[h.id] | 0; if(n > best){ best = n; c = [h]; } else if(n === best) c.push(h); }
        const h = pickRand(c); if(h){ EF(smith).thief = h.id; setMark(h, 'thief', 1); } }
      const wolves = S.enemies.filter(o => o.efk === 'wolf' && !o.dead);
      S.efPreyN = 0;
      if(wolves.length && L.length){ const f = formationLiving(), tn = f[0] && f[0].status.taunt ? f[0] : null; const h = tn || L.slice().sort((a, b) => a.hp - b.hp)[0]; setMark(h, 'prey', 1); }
      const mk = S.enemies.find(o => o.efm && !o.dead);
      if(mk && L.length && (r - 1) % 3 === 0) setMark(pickRand(L), 'quarry', 2);
    } catch(x){ console.error('eventfoes2 round', x); }
    return _sr.apply(this, arguments); }; }
{ const _ea = enemyAction;
  enemyAction = async function(e){
    const it = e && e.intent;
    if(!e || !e.efk || PREVIEW || !it) return _ea.apply(this, arguments);
    let hitsPrey = false;
    try { if(e.efk === 'wolf' && it.dmg){ const t = atkTargets(e, it)[0]; hitsPrey = !!(t && t[0].status && t[0].status.prey); } } catch(x){}
    const r = await _ea.apply(this, arguments);
    try {
      if(e.dead) return r;
      if(e.efk === 'demon'){ const ev = EF(e); ev.hunger = (ev.hunger | 0) + 1; syncE(e); updateUnit(e); }
      else if(e.efk === 'bear' && it.efx === 'maul'){ e.block = 0; updateUnit(e); }
      else if(e.efk === 'crystal' && it.efx === 'refract'){ EF(e).light = 0; syncE(e); updateUnit(e); }   // Refract verbraucht das gespeicherte Light
      else if(e.efk === 'falcon' && ((e.turn || 0) % 2 === 0 || hardOn())){ e.passive.updraft = 1; fx(e, ['#e8f0f8', '#9ad8ff'], 8, {dist:40, sz:4, shape:'glint', dur:520}); updateUnit(e); }
      else if(e.efk === 'wolf' && hitsPrey){ S.efPreyN = (S.efPreyN | 0) + 1; }
    } catch(x){ console.error('eventfoes2 act', x); }
    return r; }; }

/* ---------- Tod: Markierungen enden ---------- */
{ const _ke = killEnemy;
  killEnemy = function(e){
    const r = _ke.apply(this, arguments);
    try {
      if(e && e.efm && !S.enemies.some(o => o.efm && !o.dead)){ heroList().forEach(h => { if(h.status.quarry){ delete h.status.quarry; if(!PREVIEW) updateUnit(h); } }); }
      if(e && e.efk === 'wolf' && !S.enemies.some(o => o.efk === 'wolf' && !o.dead)){ heroList().forEach(h => { if(h.status.prey){ delete h.status.prey; if(!PREVIEW) updateUnit(h); } }); }
      if(e && e.efk === 'smith') clearHero();
      if(e && e.efk === 'candle' && !S.enemies.some(o => o.efk === 'candle' && !o.dead)){ const m = S.enemies.find(o => o.efk2 === 'master' && !o.dead); if(m) m.phaseSkip = 0; }
    } catch(x){ console.error('eventfoes2 kill', x); }
    return r; }; }

/* ---------- Forge: Upgrades pro Held zaehlen (fuer Thief) ---------- */
{ const _ea = eventAction;
  eventAction = async function(a){
    try { const ev = S.event;
      if(a && a.op === 'forge' && ev && ev.type === 'forge' && S.phase === 'event'){
        const h = S.heroes[a.h], c = h && h.deck.find(x => x.id === a.card);
        if(c && canUpgrade(c)){ ev.efUp = ev.efUp || {}; ev.efUp[h.id] = (ev.efUp[h.id] | 0) + 1; S.efUp = ev.efUp; } }
    } catch(x){}
    return _ea.apply(this, arguments); }; }

window.EF_NOTES = {
  'Furious Blacksmith':'Grudge: zu Kampfbeginn wird der Held mit den meisten Upgrades in diesem Forge-Besuch Thief (Gleichstand zufaellig, Unremovable). Alle Angriffe des Schmieds mit Ziel (Hammer Blow war bisher Flaechenangriff 13 und ist jetzt Splash 24: Thief voll, Nachbarn halb) gehen auf den Thief, Taunt geht vor. Werte unveraendert, Eskalation +2 Str pro Zug bleibt.',
  'Hollow Crown Demon':'Hunger: +1 pro Zug (Start 0). Angriff = Front 11 + 4 pro Hunger, keine Staerke mehr. Mindestens 25 % seiner max HP Schaden in einer Runde senken Hunger um 2.',
  'Crystal Giant':'Stored Light: jeder Area-Treffer gegen ihn speichert 2 Light (max 20). Refract: Splash 6 + gespeichertes Light, danach 0. Crystal Fist 10. Armor 3 bleibt.',
  'Spirit of the Bear':'Thick Hide: Block verfaellt nicht. Maul (10) verbraucht den ganzen Block und macht die Haelfte davon als Zusatzschaden. Crushing Paw 12.',
  'Wolf Spirit (3 Thorn Stalker)':'Pack Hunt: zu Rundenbeginn wird ein Held Prey (Taunt-Held, sonst niedrigste HP). Wolfs-Einzelangriffe gehen auf ihn, jeder weitere Wolfsangriff auf ihn in derselben Runde +2 (0/+2/+4). Backstab 10, Poison Barb 6.',
  'Serpent Spirit (2 Nightshade + Spore Shaman)':'Coiling Venom: solange der Spore Shaman (Serpent Heart) lebt, zerfaellt Poison auf Helden nicht. Toxic Bloom Poison 2 (vorher 3).',
  'Falcon Spirit (2 Reed Archer + Pinecone Sniper)':'Updraft: nach jedem 2. Zug eines Falken weicht der naechste Heldentreffer gegen ihn aus (je Falke). Aimed Shot 10, Pinecone Shot 10.',
  'The Master of the House':'Candle Imps (statt Shadow Imps): solange einer brennt, dauert die Phantom-Runde des Duelisten 2 statt 1 Runde. HP-Faktor x1,1 (vorher x1,3).',
  'Hired Blades':'Well Paid: nur die Elite selbst (nicht Zusatzeinheiten/Summons) startet mit Block = 10 % max HP, HP -8 %. Bei 25 % HP laesst er den Geldbeutel fallen (kein Bonus-Gold) und wird Desperate (+2 Str).',
  'Poachers (Snared Stag)':'Quarry: der Marksman markiert zu Kampfbeginn und alle 3 Runden einen Helden (2 Zuege, reinigbar). Alle Einzeltreffer der Wilderer gehen auf ihn, +2 Schaden. Stirbt der Marksman, endet Quarry. Aimed Shot 10.',
  'Arena (hard)':'Keine Paare Necromancer + Lich King, Mirage Djinn + Scarab Queen, Dwarf Thane + Granite Titan.'
};

/* ---------- Hooks fuer die Quell-Patches (eventfoes2.py) ---------- */
window.EF2 = {
  keepBlock: e => !!(e && e.efk === 'bear'),                           // Thick Hide: Block verfaellt nicht
  poisonHold: () => S.enemies.some(o => o.efk === 'serpentheart' && !o.dead),   // Coiling Venom: Gift auf Helden zerfaellt nicht
  phaseOn: e => { if(e.efk2 === 'master' && S.enemies.some(o => o.efk === 'candle' && !o.dead)) e.phaseSkip = 1; }   // Candle Imps: Phantom-Runde dauert 2 Runden
};
{ const _sf = startFight; startFight = function(){ clearHero(); S.efUpUse = S.efUp; if(arguments[0] !== 'smith') S.efPreyN = 0; return _sf.apply(this, arguments); }; }
{ const _v = victory; victory = function(){ clearHero(); return _v.apply(this, arguments); }; }
})();
