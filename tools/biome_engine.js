/* =====================================================================
   BIOM-ENGINE: Vorlagen, Zug-KI, Angriffsarten & Ziele, Spawnen, Affixe, Biom-Ablauf
   ===================================================================== */
/* ---------- Symbole der Angriffsarten ---------- */
const ATK_SVG = {
  normal:s => SVG.sword(s),
  front:s => `<svg width="${Math.round(26 * s)}" height="${Math.round(26 * s)}" viewBox="0 0 26 26"><path d="M5 23 L13 12" stroke="#6a4a2a" stroke-width="3.4" stroke-linecap="round"/><path d="M11 13 Q10 5 17 3 Q24 4 23 11 Q20 17 13 15Z" fill="#8a5a32" stroke="#2a1a0a" stroke-width="1.6"/><circle cx="17" cy="8" r="1.4" fill="#2a1a0a"/><circle cx="19.5" cy="11.5" r="1.2" fill="#2a1a0a"/></svg>`,
  back:s => `<svg width="${Math.round(26 * s)}" height="${Math.round(26 * s)}" viewBox="0 0 26 26"><path d="M7 19 Q10 15 9 12 Q12 10 11 7 Q14 5 13 2 Q17 5 15 8 Q17 11 14 13 Q16 16 12 19Z" fill="#d8dce4" stroke="#4a4e58" stroke-width="1.2"/><path d="M4 19 H16" stroke="#c8a030" stroke-width="2.6" stroke-linecap="round"/><path d="M10 20 L9 25" stroke="#5a3a1a" stroke-width="3" stroke-linecap="round"/></svg>`,
  aoe:s => `<svg width="${Math.round(26 * s)}" height="${Math.round(26 * s)}" viewBox="0 0 26 26"><path d="M13 1 L15.5 7 L21.5 4.5 L19 10.5 L25 13 L19 15.5 L21.5 21.5 L15.5 19 L13 25 L10.5 19 L4.5 21.5 L7 15.5 L1 13 L7 10.5 L4.5 4.5 L10.5 7Z" fill="#ff7a2a" stroke="#7a1a0a" stroke-width="1.2"/><circle cx="13" cy="13" r="4.5" fill="#ffe07a"/></svg>`,
  splash:s => `<svg width="${Math.round(26 * s)}" height="${Math.round(26 * s)}" viewBox="0 0 26 26"><path d="M13 3 Q8 10 8 14 Q8 19 13 19 Q18 19 18 14 Q18 10 13 3Z" fill="#5ab8ff" stroke="#14507a" stroke-width="1.2"/><path d="M11 13 Q11 16 13 17" stroke="#d8f0ff" stroke-width="1.4" fill="none"/><ellipse cx="13" cy="22" rx="10" ry="2.4" fill="#3a8ad8" opacity=".7"/><circle cx="3.5" cy="16" r="2" fill="#5ab8ff"/><circle cx="22.5" cy="16" r="2" fill="#5ab8ff"/><circle cx="5" cy="10" r="1.4" fill="#8ad0ff"/><circle cx="21" cy="10" r="1.4" fill="#8ad0ff"/></svg>`,
  pierce:s => `<svg width="${Math.round(26 * s)}" height="${Math.round(26 * s)}" viewBox="0 0 26 26"><path d="M2 13 H20" stroke="#c8ccd4" stroke-width="2.6"/><path d="M25 13 L17 8.5 L18.5 13 L17 17.5Z" fill="#e8ecf4" stroke="#4a4e58" stroke-width="1"/><path d="M2 13 l3 -3 M2 13 l3 3" stroke="#a83a2a" stroke-width="2"/><circle cx="9" cy="13" r="3" fill="none" stroke="#ff5a5a" stroke-width="1.4"/><circle cx="15" cy="13" r="3" fill="none" stroke="#ff5a5a" stroke-width="1.4" opacity=".6"/></svg>`,
};
const atkOf = it => it.atk || (it.dmg ? 'aoe' : null);              // alte Absichten ohne Art = alle Helden

/* ---------- Ziele (über die Formation: vorne -> hinten) ---------- */
function atkPool(){ const L = formationLiving(), vis = L.filter(h => !h.status.invis); return vis.length ? vis : L; }
function atkTargets(e, it){                                          // -> [[Held, Faktor], …]
  const L = formationLiving(); if(!L.length) return [];
  const taunter = L.find(h => h.status.taunt);
  if(taunter) return [[taunter, 1]];                                 // Taunt: alles wird zum Normalangriff auf den Provokateur
  const type = atkOf(it) || 'normal';
  const pool = atkPool();
  let t = it.tgt && S.heroes[it.tgt]; if(!t || t.dead) t = pool[0];
  const i = L.indexOf(t);
  if(type === 'front') return [[L[0], 1]];
  if(type === 'back') return [[L[L.length - 1], 1]];
  if(type === 'aoe') return L.map(h => [h, 1]);
  if(type === 'splash') return [L[i - 1], t, L[i + 1]].filter(Boolean).map(h => [h, 1]);
  if(type === 'pierce') return [[t, 1], ...(L[i + 1] ? [[L[i + 1], 0.5]] : [])];
  return [[t, 1]];
}
function rollTarget(it){                                             // zufälliges Ziel beim Würfeln festlegen (Vorschau = Wirklichkeit)
  const a = atkOf(it);
  if(a === 'normal' || a === 'splash' || a === 'pierce' || (!it.dmg && (it.poison || it.burn || it.weak || it.brittle || it.drain) && !it.atk)){
    const p = atkPool(); if(p.length) it.tgt = p[Math.floor(rng() * p.length)].id;
    if(!it.dmg && !it.atk) it.atk = 'normal';                        // Fluch ohne Schaden: trifft ein Ziel
  }
}

/* ---------- Vorlagen aus den Biom-Daten ---------- */
const BODY_FLY = {ghost:1, bat:1, djinn:1, whirl:1};
function classDesc(d){ const C = ENEMY_CLASSES[d.cls]; return d.cls === 'minion' ? 'A small summoned creature.' : (C ? `${C.name}: ${C.desc}` : '') + (d.desc ? ' ' + d.desc.replace(/^Specialist: /, '') : ''); }
const BT = {};                                                        // biome template by data key
for(const [k, d] of Object.entries(BIOME_ENEMIES)){
  const key = 'b_' + k; SVG[key] = enemyArt(d.art);
  BT[k] = {key, name:d.name, hp:d.hp, passive:d.passive, desc:classDesc(d), ecls:d.cls, moves:d.moves, ai:d.ai || moveAI, minion:!!d.minion, flyer:!!BODY_FLY[d.art.body], pos:(ENEMY_CLASSES[d.cls] || {pos:9}).pos};
  if(d.minion) MINIONS[k] = BT[k];
}
const BE = {};                                                        // Elites
for(const [k, d] of Object.entries(BIOME_ELITES)){
  const mk = (p, id) => { let key = p.art; if(typeof p.art === 'object'){ key = 'b_' + id; SVG[key] = enemyArt(p.art); }
    return {key, name:p.name, hp:p.hp, passive:p.passive, desc:p.desc || d.desc, ai:p.ai, flyer:typeof p.art === 'object' ? !!BODY_FLY[p.art.body] : ['phantom','vampire'].includes(p.art)}; };
  BE[k] = d.parts ? {id:k, name:d.name, desc:d.desc, parts:d.parts.map(p => mk(p, p.key))} : {id:k, ...mk(d, k)};
}
/* Bosse: alte Bosse mit Angriffsarten, Khepri neu */
Object.assign(SHIFT_FORMS.wolf, {ai:e => ({atk:'back', dmg:4, hits:3, name:'Flanking Pounce'})});
Object.assign(SHIFT_FORMS.bear, {ai:e => ({atk:'front', dmg:12, block:14, name:'Maul'})});
Object.assign(SHIFT_FORMS.serpent, {ai:e => ({atk:'splash', dmg:5, poison:3, weak:1, name:'Venom Fang'})});
Object.assign(SHIFT_FORMS.hawk, {ai:e => ({atk:'normal', dmg:6, hits:2, brittle:1, name:'Diving Talons'})});
SHIFTER_BOSS.desc = BIOME_BOSSES.morrgan.desc; SHIFTER_BOSS.hp = BIOME_BOSSES.morrgan.hp;
BOSS.ai = BIOME_BOSSES.malgrath.ai; BOSS.desc = BIOME_BOSSES.malgrath.desc; BOSS.hp = BIOME_BOSSES.malgrath.hp;
AEGIS_BOSS.ai = BIOME_BOSSES.vaelor.ai; AEGIS_BOSS.desc = BIOME_BOSSES.vaelor.desc; AEGIS_BOSS.hp = BIOME_BOSSES.vaelor.hp;
SVG.b_khepri = enemyArt(BIOME_BOSSES.khepri.art);
const KHEPRI_BOSS = {...BIOME_BOSSES.khepri, key:'b_khepri'};
const BIOME_BOSS_T = {morrgan:SHIFTER_BOSS, malgrath:BOSS, vaelor:AEGIS_BOSS, khepri:KHEPRI_BOSS};

/* ---------- Zug-KI der Normalgegner: gewichtete Wahl ---------- */
const biomeTier = () => S.biomeIdx || 0;                              // 0 = erstes Biom des Runs
function moveOK(e, m){
  if((m.minTier || 0) > biomeTier()) return false;
  if(m.cd && (e.cds || {})[m.name] > 0) return false;
  const A = alive();
  if(m.if === 'hurt') return A.some(o => o.hp < o.maxHp * 0.75);
  if(m.if === 'debuffed') return A.some(o => ENEMY_DEBUFFS.some(k => o.status[k]));
  if(m.if === 'canSummon') return A.length < 5 && A.filter(o => o.minion).length < 2;
  if(m.if === 'noTaunt') return !A.some(o => o.status.etaunt);
  return true;
}
function moveAI(e){
  e.cds = e.cds || {}; for(const k in e.cds) if(e.cds[k] > 0) e.cds[k]--;
  let opts = (e.moves || []).filter(m => moveOK(e, m));
  if(!opts.length) opts = (e.moves || []).filter(m => m.dmg) || e.moves;
  const w = m => { let x = m.w || 1; if(e.lastName === m.name) x *= m.dmg ? .6 : .25;
    if(e.ecls === 'berserker' && m.dmg) x *= 2; if(m.if === 'hurt') x *= 1.5; return x; };
  const tot = opts.reduce((s, m) => s + w(m), 0); let r = rng() * tot, pickM = opts[0];
  for(const m of opts){ r -= w(m); if(r <= 0){ pickM = m; break; } }
  if(pickM.cd) e.cds[pickM.name] = pickM.cd + 1;
  const it = {};
  for(const [k, v] of Object.entries(pickM)) if(!['w','if','cd','minTier','up'].includes(k)) it[k] = v;
  (pickM.up || []).slice(0, biomeTier()).forEach(u => { for(const [k, v] of Object.entries(u)){
    if(typeof v === 'number'){ if(k === 'dmg' && !it.dmg) continue; if(k === 'heal'){ ['healLow','healAllies','healSelf'].forEach(h => { if(it[h]) it[h] += v; }); continue; } it[k] = (it[k] || 0) + v; } else it[k] = v; } });
  return it;
}
MINIONS.grunt.ai = MINIONS.imp.ai = MINIONS.bones.ai = e => (e.lastMove === 'block' || rng() < e.atkChance) ? {atk:'normal', dmg:rand(...e.atk), name:'Attack'} : {block:rand(...e.blk), name:'Defend'};

/* ---------- Spawnen ---------- */
function biomeSpawnNormal(r){
  const B = BIOMES[S.biome], n = S.party.length;
  let maxC = 5, minC = 2;
  if(r <= 5){ maxC = Math.max(1, n); minC = Math.min(2, maxC); }   // erste 5 Kämpfe: höchstens so viele Gegner wie Helden
  const count = rand(minC, maxC);
  const mult = roomMult(r, 'normal') * COUNT_MULT[count];
  const list = []; let heal = 0, summ = 0, spec = 0;
  const specOk = rng() < 0.4;
  for(let tries = 0; list.length < count && tries < 60; tries++){
    const k = pick(B.normals), d = BIOME_ENEMIES[k];
    if(d.cls === 'healer' && heal >= 1) continue;
    if(d.cls === 'summoner' && summ >= 1) continue;
    if(d.cls === 'special' && (spec >= 1 || !specOk)) continue;
    if(list.length === count - 1 && list.every(x => x.ecls === 'healer' || x.ecls === 'summoner') && (d.cls === 'healer' || d.cls === 'summoner')) continue;
    if(d.cls === 'healer') heal++; if(d.cls === 'summoner') summ++; if(d.cls === 'special') spec++;
    list.push(makeEnemy(BT[k], mult));
  }
  return list.sort((a, b) => BT[a.key.slice(2)].pos - BT[b.key.slice(2)].pos);
}
function biomeExtras(r, room, max = 1){                              // Elite- und Bosskämpfe: manchmal normale Biom-Gegner dazu
  const B = BIOMES[S.biome], out = [];
  for(let k = 0; k < max && room > 0; k++){
    const pool = B.normals.filter(x => !['special','summoner','healer'].includes(BIOME_ENEMIES[x].cls));
    out.push(makeEnemy(BT[pick(pool)], roomMult(r, 'normal'))); room--;
  }
  return out;
}
function biomeElites(n){
  const B = BIOMES[S.biome], out = [];
  while(out.length < n){
    if(!S.eliteBag || !S.eliteBag.length) S.eliteBag = shuffle(B.elites.slice());
    const id = S.eliteBag.pop(), el = BE[id];
    if(!out.includes(el)) out.push(el);
  }
  return out;
}
const biomeEliteUnits = (el, mult) => el.parts ? el.parts.map(p => makeEnemy(p, mult, {elite:true, group:el.id})) : [makeEnemy(el, mult, {elite:true})];
function spawnBiome(kind){
  const r = S.room;
  if(kind === 'normal') return {list:biomeSpawnNormal(r), special:null};
  const mult = roomMult(r, 'elite');
  if(kind === 'boss'){
    const T = BIOME_BOSS_T[BIOMES[S.biome].boss];
    const list = [makeEnemy(T, roomMult(r, 'boss'))];
    if(rng() < 0.35) list.unshift(...biomeExtras(r, 2, rng() < 0.4 ? 2 : 1));
    return {list, special:T};
  }
  if(kind === 'smith') return {list:[makeEnemy(SMITH, mult, {elite:true})], special:SMITH};
  if(kind === 'double'){
    const [a, b] = biomeElites(2);
    return {list:[...biomeEliteUnits(a, mult), ...biomeEliteUnits(b, mult)].slice(0, 5), special:{name:`${a.name} & ${b.name}`, desc:'Two elites at once!', double:true}};
  }
  const [el] = biomeElites(1);
  const list = biomeEliteUnits(el, mult);
  if(rng() < 0.4) list.unshift(...biomeExtras(r, 5 - list.length, 1));
  return {list, special:el};
}

/* ---------- Biom-Ablauf ---------- */
function chooseBiome(){
  S.biomesSeen = S.biomesSeen || [];
  const left = BIOME_KEYS.filter(k => !S.biomesSeen.includes(k));
  const k = (left.length ? left : BIOME_KEYS)[Math.floor(rng() * (left.length || BIOME_KEYS.length))];
  S.biomesSeen.push(k); S.biome = k; S.biomeIdx = S.biomesSeen.length - 1;
  S.affix = pick(BIOMES[k].affixes); S.eliteBag = [];
  S.phase = 'biome';
  updateBiomeLabel();
}
function updateBiomeLabel(){
  const el = $('#biomeLbl'); if(!el) return;
  const B = S.biome && BIOMES[S.biome], A = S.affix && AFFIXES[S.affix];
  if(!B){ el.innerHTML = ''; delete el.dataset.tip; return; }
  el.innerHTML = `<span style="font-family:${B.font};color:${B.color};text-shadow:0 0 8px ${B.glow}">${B.name}</span>`;
  el.dataset.tip = A ? `${A.name}: ${A.desc}` : B.name;
}
function biomeIntroHTML(k){
  const B = BIOMES[k], A = AFFIXES[S.affix];
  return `<svg class="bi-bg" viewBox="0 0 1280 470" preserveAspectRatio="xMidYMid slice">${BIOME_BG[k]()}</svg><div class="bi-shade"></div>
    <div class="bi-box"><div class="bi-pre">Biome ${S.biomeIdx + 1} of ${RUN_BIOMES}</div>
      <h1 class="bi-name" style="font-family:${B.font};color:${B.color};text-shadow:0 0 24px ${B.glow},0 4px 0 #000">${B.name}</h1>
      <p class="bi-sub">${B.sub}</p>
      <button class="bi-go" id="biomeGo">Continue</button>
      <div class="bi-affix"><span class="bi-ai">${SVG[A.icon] || ''}</span><div><b>Affix: ${A.name}</b><span>${A.desc}</span></div></div></div>`;
}
function showBiomeIntro(){
  let el = $('#biomeIntro');
  if(!el){ el = document.createElement('div'); el.id = 'biomeIntro'; $('#stage').appendChild(el); }
  if(el.dataset.k !== S.biome + S.biomeIdx){ el.dataset.k = S.biome + S.biomeIdx; el.innerHTML = biomeIntroHTML(S.biome); }
  el.classList.add('show');
  const me = (S.party || []).find(mine);
  $('#biomeGo').onclick = () => { if(!busy() && me) dispatch({t:'biomego', h:me}); };
}
function hideBiomeIntro(){ const el = $('#biomeIntro'); if(el) el.classList.remove('show'); }

/* ---------- Affixe ---------- */
function rageFx(){                                                   // Wut-Symbole über den Gegnern (Taunt)
  for(const e of alive()){
    if(!e.el) continue;
    const r = document.createElement('div'); r.className = 'ragefx';
    r.innerHTML = `<svg width="34" height="34" viewBox="0 0 34 34"><g stroke="#ff2a2a" stroke-width="4" stroke-linecap="round" fill="none"><path d="M6 13 Q13 13 13 6"/><path d="M21 6 Q21 13 28 13"/><path d="M28 21 Q21 21 21 28"/><path d="M13 28 Q13 21 6 21"/></g></svg>`;
    e.el.appendChild(r); setTimeout(() => r.remove(), 1700);
  }
}
async function affixFightStart(){
  S.restless = {hero:false, enemy:false};
  if(S.affix === 'overgrowth'){
    const h = living().length ? pick(living()) : null, e = alive().length ? pick(alive()) : null;
    if(h) applyStatus(h, 'overgrown', 1); if(e) applyStatus(e, 'overgrown', 1);
  }
}
async function affixRoundStart(){
  const A = S.affix; if(!A || !alive().length) return;
  const all = [...living(), ...alive()], prev = S.actor; S.actor = null;
  if(A === 'naturesHealing' && S.round % 5 === 0){
    for(const u of all) for(const k of [...HERO_DEBUFF_KEYS, ...ENEMY_DEBUFFS, 'vulnerable']){ const v = u.status[k]; if(v){ u.status[k] = v - Math.ceil(v / 2); if(!u.status[k]) delete u.status[k]; } }
    all.forEach(updateUnit); toast("Nature's Healing: half of all debuffs fade.");
  }
  if(A === 'witchingHour' && S.round % 4 === 0){ all.forEach(u => applyStatus(u, 'witching', 1)); toast('Witching Hour: everyone hits harder!'); }
  if(A === 'stoneskin') all.forEach(u => gainBlock(u, 3));
  if(A === 'rockslide' && S.round % 3 === 0){
    toast('Rockslide!'); all.forEach(u => dealDamage(u, 5));
    for(const e of alive()) if(e.hp <= 0) killEnemy(e);
    checkHeroDeaths(); await sleep(350);
  }
  if(A === 'scorchingSun') all.forEach(u => { u.status.burn = (u.status.burn || 0) + 1; updateUnit(u); });
  if(A === 'shiftingSands'){ const h = living().length ? pick(living()) : null, e = alive().length ? pick(alive()) : null; if(h) applyStatus(h, 'weak', 1); if(e) applyStatus(e, 'weak', 1); }
  S.actor = prev;
}
function affixDmg(t, amount){                                        // Treffer von einer Seite auf die andere
  const a = S.actor; if(!a || !!a.hero === !!t.hero) return amount;
  if(a.status && a.status.overgrown) amount = Math.round(amount * 1.25);
  if(a.status && a.status.witching) amount += 2 * a.status.witching;
  if(S.affix === 'sandstorm' && amount > 0 && rng() < 0.15){ floatText(t, 'Miss!', 'blk'); return -1; }
  return amount;
}
