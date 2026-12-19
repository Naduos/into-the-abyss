/* === Kartenänderungen 30.11. – Teil 2: neue Mechaniken (Trap, Static, Push, Radiance, Retain-Zähler, Sealed Veins,
       Pain Chain, Lifeline, Sigil, Soul Weapon, Reforge, Overheat, Daydream, Guardian of Sleep …) === */
const C3H = {};                                                          // Kartenlogik je Karte (ax.c3 = Schlüssel)
const c3x = s => s && s.ax && s.ax.c3 ? C3H[s.ax.c3] : null;
const c3Gold = (h, n, why) => { if(!h || !n) return; h.gold = (h.gold || 0) + n; if(!PREVIEW){ floatText(h, `+${n} Gold`, 'gold-f'); try { histGold(h, n); } catch(e){} updateCounters(); } };
const c3Energy = (h, n) => { if(!h || h.dead || !n) return; h.manaTurn = (h.manaTurn || 0) + n; h.energy = Math.min(MAX_SAVED_ENERGY, h.energy + n); if(!PREVIEW){ floatText(h, `+${n} Energy`, 'blk'); updateUnit(h); } };
const c3Live = () => CND_CTX && CND_CTX.live && CND_CTX.h ? CND_CTX.h : null;
const c3Created = c => !!(c && c.tmp && c.by);
const c3Owner = c => { try { return heroOfCard(c); } catch(e){ return null; } };
/* ---------- Schaden des Besitzers außerhalb einer Karte (Falle, Siegel, Portal …): Might, Greed, Mark, Vulnerable wirken ---------- */
function c3OwnerHit(h, e, base, o = {}){
  if(!e || e.dead) return 0;
  let v = base + (h ? (h.status.might || 0) + greedBonus(h) : 0);
  if(o.crit){ v *= 2; if(!PREVIEW) floatText(e, 'CRIT!', 'crit-f'); }
  if(e.status.mark) v = Math.round(v * (1 + Math.min(MARK_CAP, e.status.mark) / 100));
  if(h && h.status.weak) v = Math.round(v * WEAK_MULT);
  const pa = S.actor; S.actor = h || pa; const dealt = dealDamage(e, v); S.actor = pa;
  if(!PREVIEW) retrigger(e.el, 'hit');
  if(e.hp <= 0) killEnemy(e);
  return dealt;
}
/* ---------- Trap (Thief, Deadeye) ---------- */
const C3_TRAPS = {};                                                     // Schlüssel → {name, art, fire(h, e, t, ctx)}
function c3SetTrap(h, e, key, v){
  if(!e || e.dead) return;
  const had = (e.c3traps || []).some(t => t.k === key);
  e.c3traps = (e.c3traps || []).filter(t => t.k !== key); e.c3traps.push({k:key, by:h.id, ...v});
  if(!PREVIEW){ c3TrapRender(e, key); try { AUDIO.sfx('card', 'skill'); } catch(x){} }
}
function c3TrapPending(e){ return (e && !e.dead && e.c3traps) || []; }
async function c3TrapsFire(e, it){                                       // unmittelbar vor der Angriffs-Aktion
  const L = c3TrapPending(e).slice(); if(!L.length) return false;
  e.c3traps = []; let cancel = false;
  const single = INVIS_SINGLE.has(atkOf(it) || 'normal');
  for(const t of L){
    if(e.dead) break;
    const h = S.heroes[t.by] || null, D = C3_TRAPS[t.k]; if(!D) continue;
    const he = histBegin(h || e, `Trap – ${D.name}`);
    if(!PREVIEW){ c3TrapFireFx(e, t.k); await sleep(260); }
    const r = await D.fire(h, e, t, {it, single});
    if(r === 'cancel') cancel = true;
    histEnd(he);
    if(!PREVIEW){ updateUnit(e); await sleep(L.length > 1 ? 380 : 260); }
  }
  if(!PREVIEW) c3TrapRender(e);
  return cancel;
}
/* Vorschau: Angriffswert inkl. noch liegender Fallen (Tripwire −25 %, Snare Purse Weak, Decoy 0) */
function c3AtkMod(e, v){
  if(!e || e.hero) return v;
  if(e.c3atkMul != null) v = Math.round(v * e.c3atkMul);
  const P = c3TrapPending(e); if(!P.length) return v;
  for(const t of P){ const D = C3_TRAPS[t.k]; if(D && D.prev) v = D.prev(e, v, t); }
  return v;
}
{ const _as = applyStatus; applyStatus = function(u, key, n){
    const r = _as.apply(this, arguments);
    try {
      if(key === 'poison' && n > 0 && u && !u.hero && !u.dead && c3SealedOn()) { u.status.c3sealed = S.c3sealed.until - S.round + 1; if(!PREVIEW) updateUnit(u); }
    } catch(e){}
    return r; }; }
/* ---------- Push (Rift Architect) ---------- */
function c3Push(e){
  if(!e || e.dead) return false;
  const A = alive(), i = A.indexOf(e), b = A[i + 1];
  if(!b){ if(!PREVIEW) floatText(e, 'Nothing behind', 'status-f'); return false; }
  if(e.status.etaunt || b.status.etaunt || e.boss || b.boss){ if(!PREVIEW) floatText(e, 'Holds its ground', 'status-f'); return false; }
  const ia = S.enemies.indexOf(e), ib = S.enemies.indexOf(b); S.enemies[ia] = b; S.enemies[ib] = e;
  if(!PREVIEW && e.el && b.el){ try { krFlip(() => b.el.after(e.el)); } catch(x){} floatText(e, 'Pushed!', 'status-f'); }
  if(!PREVIEW) refreshUI();
  return true;
}
function c3PullLast(){
  const A = alive(); if(A.length < 2) return A[0] || null;
  const t = A[A.length - 1], first = A[0];
  if(first.status.etaunt){ if(!PREVIEW) floatText(t, 'Blocked by Taunt', 'status-f'); return t; }
  S.enemies.splice(S.enemies.indexOf(t), 1); S.enemies.splice(S.enemies.indexOf(first), 0, t);
  if(!PREVIEW && first.el && t.el){ try { krFlip(() => first.el.before(t.el)); } catch(x){} floatText(t, 'Pulled!', 'status-f'); }
  if(!PREVIEW) refreshUI();
  return t;
}
/* ---------- Sealed Veins (Deathbringer) ---------- */
const c3SealedOn = () => !!(S.c3sealed && S.c3sealed.until >= (S.round || 1));
const c3Sealed = e => c3SealedOn() && !e.hero;
/* ---------- Phasenwechsel-Reinigung (Nutzer 10.12.): EINE gemeinsame Funktion fuer alle Bosse mit Phasen/HP-Locks ----------
   Entfernt nur Debuffs, die von selbst ueber Zuege verfallen (Dauer-/Abklingstapel, Zugdauer). Bleiben: kampflange Effekte, Marks ohne Verfall,
   gesperrte Boss-Mechaniken (STATUS.locked/LOCKED_BUFFS, om*), Skill-/Power-Effekte mit Kampfdauer. Entscheidung je Status ueber die Tabelle,
   unbekannte Status ueber den Tooltip-Text (kampflang -> bleibt, Zug-/Tick-Abbau -> weg, sonst bleibt). Ausnahme: Poison bleibt bei Sealed Veins. */
const C3_CL_REMOVE = {poison:'Tick-Abbau (-1 je Tick)', burn:'Tick-Abbau (-1 je Tick)', bleed:'Tick-Abbau (-1 je Tick)', weak:'Zugdauer', vulnerable:'Zugdauer', ice:'Aufbau-Stapel, Zugdauer des Frostes', radiance:'Radiant Burn: Zugdauer (m2dot)',
  scorch:'Zugdauer (m2scT)', drained:'naechste Runde', shaken:'naechster Angriff', fear:'1 Runde', hunted:'1 Zug', taunted:'naechster Angriff', frozen:'naechster Zug', corruptedMind:'naechster Zug',
  sfBribed:'Zugdauer', celExposed:'bis zum naechsten Zug des Mages', celSealed:'Zugdauer', celSmite:'nur dieser Zug', celDirge:'naechster Radiant-Tick (Radiant wird entfernt)',
  swRod:'Zugdauer', c3sigil:'zuendet im naechsten Zug', c3portal:'zuendet im naechsten Zug', dbInfect:'Countdown in Zuegen', dbVir:'gehoert zur Infektion', dbZero:'gehoert zur Infektion',
  sgShut:'Shutdown: bis Ende des naechsten Zuges', c3sealed:'Sealed Veins: Zugdauer (3 Runden)'};
const C3_CL_KEEP = {dream:'kein Zeitverfall (baut bis Nightmare auf)', brittle:'kampflang (Tooltip: Lasts for this fight)', mark:'verfaellt nie', owed:'bis eingeloest', sentence:'zaehlt Angriffe, kein Zeitverfall', condemned:'kampflang', celCondemned:'kampflang', celForsaken:'kampflang', celStarcurse:'kampflang', celDarkConst:'kampflang', benedBurn:'kampflang (Tooltip)',
  swBrand:'kampflang', c3chain:'bis ein Verkettetes stirbt', c3duel:'bis der Duellant stirbt', c3trapped:'Falle (Skill) bis zum Angriff', c3decoy:'Falle (Skill) bis zum Angriff', hauled:'Boss-Mechanik'};
function c3BossCleanse(e){
  const gone = [], kept = {}; if(!e || !e.status) return {gone, kept};
  const keys = new Set(Object.keys(C3_CL_REMOVE)); try { DEBUFF_SET.forEach(k => keys.add(k)); } catch(x){} try { ENEMY_DEBUFFS.forEach(k => keys.add(k)); } catch(x){}
  for(const k of keys){ if(!(k in e.status)) continue;
    let lk = k.startsWith('om'); try { lk = lk || LOCKED_BUFFS.has(k) || !!(STATUS[k] && STATUS[k].locked); } catch(x){}
    if(lk){ kept[k] = 'gesperrte Boss-Mechanik'; continue; }
    if(k === 'poison' && c3Sealed(e)){ kept[k] = 'Sealed Veins'; continue; }
    let rm = null;
    if(k in C3_CL_REMOVE) rm = true; else if(k in C3_CL_KEEP) rm = false;
    else { let t = ''; try { t = String(STATUS[k].tip(e.status[k], e)).replace(/<[^>]+>/g, ''); } catch(x){}
      rm = /rest of the fight|end of the fight|whole fight|for this fight|until it dies|do not fade|never fade/i.test(t) ? false : /turn|round|each tick|reduced by 1|loses 1 stack|decay|fades/i.test(t); }
    if(rm){ delete e.status[k]; gone.push(k); } else kept[k] = C3_CL_KEEP[k] || 'kein Zeitverfall / kampflang'; }
  if(gone.includes('radiance')) e.m2dot = [];
  if(gone.includes('scorch')) e.m2scT = 0;
  if(e.dotBy){ for(const k of ['poison', 'burn', 'bleed']) if(!(k in e.status)) delete e.dotBy[k]; }
  return {gone, kept}; }

function c3SealedSync(){
  for(const e of (S.enemies || [])){ if(e.dead) continue;
    if(c3SealedOn() && e.status.poison) e.status.c3sealed = S.c3sealed.until - S.round + 1; else delete e.status.c3sealed;
    if(!PREVIEW) updateUnit(e); }
}
/* ---------- Pain Chain / Chain Gang (Chainweaver) ---------- */
function c3ChainOf(e){ const g = e && e.c3pc != null && S.c3pcg ? S.c3pcg[e.c3pc] : null; return g && g.ids.includes(e.id) ? g : null; }
function c3Unchain(e){
  const g = c3ChainOf(e); if(!g) { if(e) delete e.c3pc; return; }
  g.ids = g.ids.filter(id => id !== e.id); delete e.c3pc;
  if(g.ids.length < 2){ for(const id of g.ids){ const o = S.enemies.find(x => x.id === id); if(o) delete o.c3pc; } delete S.c3pcg[g.id]; }
}
function c3MakeChain(list, pct){
  list = list.filter(e => e && !e.dead); if(list.length < 2) return null;
  list.forEach(c3Unchain);
  S.c3pcg = S.c3pcg || {}; const id = (S.c3pcN = (S.c3pcN || 0) + 1);
  S.c3pcg[id] = {id, pct, ids:list.map(e => e.id)}; list.forEach(e => { e.c3pc = id; });
  if(!PREVIEW){ list.forEach(e => updateUnit(e)); c3ChainDraw(); }
  return S.c3pcg[id];
}
const c3ChainPct = g => Math.max(g.pct, S.c3tight && S.c3tight.r === S.round ? S.c3tight.pct : 0);
function c3ChainPass(t, dealt, full){                                     // Angriffsschaden weitergeben (ignoriert Block, löst keine Kette aus)
  const g = c3ChainOf(t); if(!g || dealt <= 0) return;
  const pct = c3ChainPct(g);
  for(const id of g.ids){ if(id === t.id) continue;
    const o = S.enemies.find(x => x.id === id); if(!o || o.dead) continue;
    const v = full ? dealt : Math.round(dealt * pct / 100); if(v <= 0) continue;
    loseHP(o, v, 'dmg'); if(!PREVIEW) try { c3ChainFx(t, o); } catch(x){}
    if(o.hp <= 0) killEnemy(o); }
}
/* ---------- Lifeline ---------- */
function c3LifeOf(h){ const L = S.c3life; if(!L || !h) return null; if(L.a === h.id) return S.heroes[L.b]; if(L.b === h.id) return S.heroes[L.a]; return null; }
function c3SetLife(a, b){
  if(!a || !b || a === b) return false;
  for(const id of [S.c3life && S.c3life.a, S.c3life && S.c3life.b]) if(id && S.heroes[id]) delete S.heroes[id].status.c3life;
  S.c3life = {a:a.id, b:b.id};
  a.status.c3life = 1; b.status.c3life = 1;
  if(!PREVIEW){ try { soulBeam(a, b, '#ff8aa8'); } catch(x){} updateUnit(a); updateUnit(b); }
  return true;
}
/* ---------- Heilung: Radiance (Überheilung) und Lifeline ---------- */
{ const _hl = heal; heal = function(t, amount){
    if(!t || t.dead || !(amount > 0)) return _hl.apply(this, arguments);
    const hp0 = t.hp, max0 = t.maxHp;
    const r = _hl.apply(this, arguments);
    try {
      if(t.hero && t.c3ovl && !t.dead){ const gained = t.hp - hp0, ov = amount - Math.max(0, gained);
        if(ov > 0){ const add = Math.round(ov * t.c3ovl.p / 100), cur = t.status.c3rad || 0, nv = Math.min(t.c3ovl.q, cur + add);
          if(nv > cur){ t.status.c3rad = nv; if(!PREVIEW) updateUnit(t); } } }
      if(t.hero && !S._c3lifeIn){ const p = c3LifeOf(t);
        if(p && !p.dead){ const v = Math.round(amount * .5); if(v > 0){ S._c3lifeIn = true; try { const pa = S.actor; heal(p, v); S.actor = pa; } finally { S._c3lifeIn = false; } } } }
    } catch(e){ S._c3lifeIn = false; }
    return r; }; }
/* ---------- Sigil (Runebinder) ---------- */
function c3AddSigil(h, e, n, bind){
  if(!e || e.dead || !n) return;
  e.status.c3sigil = (e.status.c3sigil || 0) + n; e.c3sigBy = h.id; e.c3sigR = S.round;
  if(bind) e.c3sigB = Math.max(e.c3sigB || 0, bind);
  if(!PREVIEW){ try { c3SigilFx(e); } catch(x){} updateUnit(e); }
}
async function c3Detonate(e, spill = 0){
  const n = e.status.c3sigil || 0; if(!n || e.dead) return;
  const h = S.heroes[e.c3sigBy] || null, bind = e.c3sigB || 0;
  delete e.status.c3sigil; delete e.c3sigB;
  const A = alive(), i = A.indexOf(e), nb = spill ? [A[i - 1], A[i + 1]].filter(Boolean) : [];
  const he = histBegin(h || e, 'Sigil');
  if(!PREVIEW){ floatText(e, 'Sigil!', 'crit-f'); try { c3SigilBoomFx(e); } catch(x){} }
  const pa = S.actor; S.actor = h || null;
  loseHP(e, n, 'crit-f'); if(e.hp <= 0) killEnemy(e);
  else if(bind){ applyStatus(e, 'weak', bind); applyStatus(e, 'vulnerable', bind); }
  for(const o of nb){ if(o.dead) continue; const v = Math.round(n * spill / 100); if(v > 0){ loseHP(o, v, 'crit-f'); if(o.hp <= 0) killEnemy(o); } }
  S.actor = pa; histEnd(he);
  if(!PREVIEW){ updateUnit(e); await sleep(300); }
}
/* ---------- Soul Weapon (Soulforger) ---------- */
function c3GiveWeapon(t, charges, dmg){
  if(!t || t.dead) return;
  t.status.c3wep = Math.max(t.status.c3wep || 0, 0) + charges; t.c3wepDmg = Math.max(t.c3wepDmg || 0, dmg);
  if(!PREVIEW) updateUnit(t);
}
/* ---------- Erschaffene Karten (Melt Down, Reforge, Scrap Armor, Overheat) ---------- */
function c3ScrapBlock(){ for(const x of living()) if(x.status.c3scrap) gainBlock(x, x.status.c3scrap, true); }
{ const _k = kinship; kinship = function(c){ const r = _k.apply(this, arguments); try { if(c3Created(c)) c3ScrapBlock(); } catch(e){} return r; }; }
function c3CardWorth(c){ try { const s = stats(c); return s.dmg * s.hits + s.block + s.blockAll + s.heal + s.draw * 3 + s.energy * 4; } catch(e){ return 0; } }
{ const _cn = cardName; cardName = function(c){ if(c && c.c3merge && CARDS[c.c3merge.key]) return `${baseCardName(c)} & ${CARDS[c.c3merge.key].name}`; return _cn.apply(this, arguments); }; }
/* ---------- Werte, die von der Lage abhängen (stats-Haken) ---------- */
{ const _st = stats; stats = function(c){
    const s = _st.apply(this, arguments);
    try {
      const d = CARDS[c.key], x = s.ax || {};
      try { c3GemDouble(s, d, c); } catch(e){}
      if(c.c3merge && CARDS[c.c3merge.key] && !c._c3m){                 // Reforge: beide Karten in einer
        const s2 = _st({key:c.c3merge.key, upgraded:!!c.c3merge.up, gems:[], id:-1});
        for(const k in s2){ const v = s2[k];
          if(['cost', 'hits', 'repeats', 'hitsMin', 'hitsMax'].includes(k)) continue;
          if(typeof v === 'number' && v > 0) s[k] = (s[k] || 0) + v;
          else if(v === true && !s[k]) s[k] = true;
          else if(v && typeof v === 'object' && !Array.isArray(v) && (k === 'ax' || k === 'kx')){ const o = {...(s[k] || {})}; for(const kk in v) o[kk] = typeof v[kk] === 'number' && typeof o[kk] === 'number' ? o[kk] + v[kk] : (o[kk] ?? v[kk]); s[k] = o; }
          else if(v && !s[k] && (k === 'craft' || k === 'createCard' || k === 'buff')) s[k] = v; }
        s.cost = 0; s.exhaust = true;
      }
      if(x.retain && x.c3ret){ const n = c.c3retF === S.fight ? (c.c3ret || 0) : 0;   // Patient Light / Patient Hunter
        const add = Math.min(x.c3q, x.c3n * n); if(add){ if(x.c3ret === 'heal' && !s.wrathConv) s.heal += add; else { s.dmg += add; } } s.c3retN = n; }
      if(inCombat() && c3Created(c) && S.c3heat && S.c3heat.r === S.round){   // Overheat
        const m = v => Math.round(v * (1 + S.c3heat.pct / 100));
        for(const k of UP_STATS) if(typeof s[k] === 'number' && s[k] > 0) s[k] = m(s[k]);
        if(s.dmgMax){ s.dmgMin = m(s.dmgMin); s.dmgMax = m(s.dmgMax); }
        for(const k of ['draw', 'energy']) if(s[k] > 0) s[k] = m(s[k]);
        s.c3heat = true; }
      if(inCombat()){ const o = c3Owner(c); if(o && o.c3day && o.c3day.r === S.round && !(d && d.unplayable)) s.cost = Math.max(0, s.cost - 1); }   // Daydream
    } catch(e){}
    return s; }; }
/* ---------- Retain-Zähler ---------- */
function c3Retained(keep){ for(const c of keep){ if(c.c3retF !== S.fight){ c.c3retF = S.fight; c.c3ret = 0; } c.c3ret = (c.c3ret || 0) + 1; } }
/* ---------- Karten-Haken: vor dem Spielen, pro Treffer, nach dem Spielen ---------- */
{ const _pre = krPre; krPre = function(h, c, s, d, target, recipient){
    const H = c3x(s);
    if(H && H.pre0) try { H.pre0(h, c, s, d, target, recipient); } catch(e){ console.error(e); }
    if(h.c3day && h.c3day.r === S.round){                                // Daydream: diese Karte war billiger; Angriff → Dream
      if(d.type === 'attack' && s.dmg) s.dream = (s.dream || 0) + h.c3day.n;
      delete h.c3day; }
    const K = _pre.apply(this, arguments);
    K.c3t = target; K.c3r = recipient; K.c3c = c; K.c3hits = [];
    if(K.atk && d.type === 'attack'){
      if(h.status.c3rad){ K.c3rad = h.status.c3rad; delete h.status.c3rad; if(!PREVIEW) updateUnit(h); }
      if(h.status.c3wep > 0 && !d.punchCard){ K.c3wep = h.c3wepDmg || 4; h.status.c3wep--; if(!h.status.c3wep){ delete h.status.c3wep; delete h.c3wepDmg; } if(!PREVIEW) updateUnit(h); }
    }
    if(H && H.pre) try { H.pre(h, c, s, d, target, recipient, K); } catch(e){ console.error(e); }
    return K; }; }
{ const _hit = krHit; krHit = function(h, s, t, K, amount){
    if(K.atk){ let add = 0;
      if(K.c3rad && !K.c3radUsed){ add += K.c3rad; K.c3radUsed = true; }
      if(K.c3wep && !K.c3wepUsed){ add += K.c3wep; K.c3wepUsed = true; }
      if(h.status.c3scent && (t.status.bleed || 0) > 0) add += h.status.c3scent;
      const H = c3x(s); if(H && H.hit) add += H.hit(h, s, t, K) || 0;
      amount += add; }
    amount = _hit.call(this, h, s, t, K, amount);
    return amount; }; }
{ const _oh = krOnHit; krOnHit = function(h, s, t, K, dealt){
    const r = _oh.apply(this, arguments);
    try {
      if(!K.c3hits.includes(t)) K.c3hits.push(t);
      const H = c3x(s); if(H && H.onHit) H.onHit(h, s, t, K, dealt);
      if(h.status.c3open && s.atkType === 'back' && (t.status.vulnerable || 0) > 0 && !K.c3os){ K.c3os = true; gainBlock(h, h.status.c3open, true); }   // Open Season
      if(K.atk && dealt > 0) c3ChainPass(t, dealt, K.c3agony === t);   // Pain Chain
    } catch(e){ console.error(e); }
    return r; }; }
{ const _po = krPost; krPost = async function(h, c, s, d, K){
    const r = await _po.apply(this, arguments);
    try {
      const H = c3x(s); if(H && H.post && !h.dead) await H.post(h, c, s, d, K);
      if(c.c3ret) c.c3ret = 0;
      if(K.killed && K.gcUsed && h.status.c3prize) c3Gold(h, h.status.c3prize);                           // Prize Fighter
      if(d.type === 'attack' && !h.c3noRec){ (h.c3turnAtk = h.c3turnAtk || []).push({c, r:S.round, key:c.key}); }
    } catch(e){ console.error(e); }
    return r; }; }
{ const _dp = krDescPost; krDescPost = function(c, s, d, L){
    const r = _dp.apply(this, arguments);
    try { const x = s.ax || {}, b = k => (d.ax || {})[k] || 0;
      if(d.c3txt) L.push(...d.c3txt(s, x, b, c));
      if(c.c3merge && CARDS[c.c3merge.key] && CARDS[c.c3merge.key].txt){ const d2 = CARDS[c.c3merge.key]; L.push(...d2.txt(s, x, k => (d2.ax || {})[k] || 0)); }
      if(s.c3heat) L.push('<b class="up">Overheated: +' + S.c3heat.pct + '%</b>');
      if(d.c3fix) d.c3fix(s, x, L); } catch(e){}
    return r; }; }
{ const _kw = krKeywords; krKeywords = function(c, s, d, add){ const r = _kw.apply(this, arguments); try { (d.c3kw || []).forEach(k => add(k)); } catch(e){} return r; }; }
{ const _tb = dmTouchesBuffs; dmTouchesBuffs = function(c){ try { const d = CARDS[c.key]; if(d && d.c3steal) return true; } catch(e){} return _tb.apply(this, arguments); }; }
/* ---------- Sperren mit Grund (Kartenspezifisch) ---------- */
{ const _br = c30BlockReason; c30BlockReason = function(h, s){
    const r = _br.apply(this, arguments); if(r) return r;
    try { const H = c3x(s); if(H && H.need){ const q = H.need(h, s); if(q) return q; } } catch(e){}
    return ''; }; }
/* ---------- Rundenbeginn (nach dem Block-Verfall): Siegel, Portale, Paradox, Anker … ---------- */
{ const _pc = plCounter; plCounter = function(h){                       // vor dem Block-Verfall: Sanctified Shield
    try { if(h.c3sanct && !h.dead && h.c3sanct.r < S.round){ const q = h.c3sanct; delete h.c3sanct;
        const v = Math.min(q.max, Math.floor((h.block || 0) / 2)); if(v > 0){ const by = S.heroes[q.by]; const pa = S.actor; S.actor = by || null; if(!PREVIEW) floatText(h, 'Sanctified Shield', 'heal-f'); heal(h, v); S.actor = pa; } } } catch(e){}
    return _pc.apply(this, arguments); }; }
{ const _rp = runPendingFx; runPendingFx = async function(){
    const due = (S.pendingFx || []).filter(f => f.round <= S.round && String(f.kind).startsWith('c3'));
    S.pendingFx = (S.pendingFx || []).filter(f => !due.includes(f));
    await _rp.apply(this, arguments);
    try {
      for(const f of due){ const h = S.heroes[f.h]; const H = C3H[f.kind.slice(2)]; if(H && H.delayed) await H.delayed(h, f); }
      for(const e of (S.enemies || []).slice()) if(!e.dead && e.status.c3sigil){ const o = S.heroes[e.c3sigBy]; if(!o || o.dead || (e.c3sigR || 0) < S.round) await c3Detonate(e); }
      c3SealedSync();
      for(const h of heroList()){ if(h.c3guard && h.c3guard.r < S.round){ delete h.c3guard; delete h.status.c3guard; if(!PREVIEW) updateUnit(h); } h.c3turnAtk = []; }
      if(S.c3grove && S.c3grove.r < S.round){ delete S.c3grove; heroList().forEach(x => { delete x.status.c3grove; if(!PREVIEW) updateUnit(x); }); }
    } catch(e){ console.error(e); }
  }; }
/* Zugende der Helden: „this turn“-Effekte enden */
{ const _te = plTeamTurnEnd; plTeamTurnEnd = function(){
    const r = _te.apply(this, arguments);
    try { for(const h of heroList()){ delete h.c3day; } } catch(e){}
    return r; }; }
/* ---------- Schaden an Helden: Sacred Grove, Guardian of Sleep ---------- */
{ const _dr = m2DrPct; m2DrPct = function(t){
    let v = _dr.apply(this, arguments);
    try { if(t && t.hero && S.c3grove && t.hp < t.maxHp * .5) v = Math.min(75, v + S.c3grove.pct); } catch(e){}
    return v; }; }
function c3GuardMul(e, h){ return h && h.c3guard && e && !e.hero && (e.status.dream || 0) > 0 ? 1 - h.c3guard.pct / 100 : 1; }
function c3AfterHit(e, h){
  if(h && h.c3guard && e && !e.dead && !(e._c3gd === S.round)){ e._c3gd = S.round; addDream(e, h.c3guard.dream); }
}
/* ---------- Dreamcatcher, Diener, Tod ---------- */
{ const _nm = nightmare; nightmare = function(e){
    const was = e && !e.dead && (e.status.dream || 0) > 0;
    const r = _nm.apply(this, arguments);
    try { if(was) for(const x of living()) if(x.status.c3dcatch){ const v = x.status.c3dcatch, pa = S.actor; S.actor = x; if(!PREVIEW) floatText(x, 'Dreamcatcher', 'heal-f'); living().forEach(u => heal(u, v)); S.actor = pa; } } catch(err){}
    return r; }; }
{ const _ke = killEnemy; killEnemy = function(e){
    const r = _ke.apply(this, arguments);
    try { if(e && e.dead){ if(e.c3traps && e.c3traps.length){ e.c3traps = []; if(!PREVIEW) c3TrapRender(e, null, true); } c3Unchain(e); if(!PREVIEW) c3ChainDraw(); } } catch(x){}
    return r; }; }
/* ---------- Slow Sunrise: steigende Heilung pro Tick ---------- */
{ const _ts = m2TeamTurnStart; m2TeamTurnStart = function(){
    const L = []; for(const t of living()) for(const q of (t.m2hot || [])) if(q.c3step) L.push([t, q]);
    const r = _ts.apply(this, arguments);
    for(const [t, q] of L) if((t.m2hot || []).includes(q)){ q.n += q.c3step; m2HotStatus(t); }
    return r; }; }
{ const _et = m2EnemyTick; m2EnemyTick = function(e){
    const L = (e.m2dot || []).filter(q => q.c3step);
    const r = _et.apply(this, arguments);
    for(const q of L) if((e.m2dot || []).includes(q)) q.n += q.c3step;
    return r; }; }
{ const _mp = m2Post; m2Post = async function(h, c, s, d, MX, target, recipient){
    const nh = recipient ? (recipient.m2hot || []).length : 0, tg = target && !target.hero ? target : null, nd = tg ? (tg.m2dot || []).length : 0;
    const r = await _mp.apply(this, arguments);
    try { const x = s.ax || {}; if(x.c3 === 'sunrise'){ const q = recipient && (recipient.m2hot || [])[nh]; if(q) q.c3step = x.c3n; const q2 = tg && (tg.m2dot || [])[nd]; if(q2) q2.c3step = celWrathMul(h, x.c3n); } } catch(e){}
    return r; }; }
/* ---------- Paradox: alle Angriffe dieses Zuges im nächsten Zug noch einmal (gratis, zufällige Ziele) ---------- */
async function c3Replay(h, list){
  for(const o of list.slice(0, 12)){
    if(h.dead || !alive().length || S.phase === 'won') break;
    const src = o.c; if(!CARDS[src.key]) continue;
    const cp = {...src, id:uid++, tmp:true, follow:false, imprints:src.imprints ? src.imprints.map(x => ({...x})) : undefined, gems:(src.gems || []).map(g => ({...g, fleeting:false}))};
    delete cp.c3ret;
    h.hand.push(cp); if(!PREVIEW) renderHand();
    h.c3noRec = true; S.c3depth = (S.c3depth || 0) + 1;
    try { await playCardInner(h, h.hand.indexOf(cp), pick(alive())); } finally { delete h.c3noRec; S.c3depth--; }
    if(!PREVIEW) await sleep(200);
  }
}
/* Testbericht 30.11.: Avatar of Rage heilt einmal pro Zug auch, wenn man den Zug schon unter 25 % HP beginnt */
{ const _ks = krTurnStart; krTurnStart = function(h){
    const r = _ks.apply(this, arguments);
    try { if(h && !h.dead && h.status.avatarRage && h.hp > 0 && h.hp < h.maxHp * .25){ h.kxTurn = h.kxTurn || {};
        if(!h.kxTurn.avatar){ h.kxTurn.avatar = 1; if(!PREVIEW) floatText(h, 'Avatar of Rage', 'heal-f'); heal(h, krAvHeal(h)); }   /* sofort: Timer = Koop-Desync beim Nachspielen */ } } catch(e){}
    return r; }; }
/* 30.11.: Foil für Buff-Karten mit fester Zahl – echte Verbesserung statt nur geänderter Textzahl */
function c3fx(u, key){ return !!(u && u.status && u.status[key] && u.c3fx && u.c3fx[key]); }
const C3_FOILFX = {
  c3apex:[['it attacks one more time each turn', 'it attacks <b class="up">two more times</b> each turn']],
  sgShowGo:[['Gain 1 ', 'Gain <b class="up">2</b> ']],
  sgSuperstar:[[', draw 1.', ', draw <b class="up">2</b>.']],
  sgLegends:[['survive with 1 HP', 'survive with <b class="up">10</b> HP']]};
const C3_FOILCOST = new Set(['sgStagePres']);                          // keine sinnvolle Zahl: Foil = 1 Energie billiger
{ const _af = applyFoil;
  applyFoil = function(s, d){ const k = s.buff && s.buff.key;
    if((s.kx && s.kx.execBonus > 0) || (s.ax && s.ax.c3 === 'sunrise')){ const eb = s.kx && s.kx.execBonus, st = s.ax && s.ax.c3n; const r = _af.call(this, s, d);   // Execute: nur ×1,5 (nicht doppelt); Slow Sunrise: auch die Schritte ×1,5
      if(eb > 0) s.kx = {...s.kx, execBonus:fpc(eb)}; if(st > 0 && s.ax.c3 === 'sunrise') s.ax = {...s.ax, c3n:Math.max(st + 1, Math.round(st * 1.5))}; return r; }
    if(s.ax && (s.ax.c3 === 'gthumbs' || (s.ax.c3 === 'gduel' && !s.ax.c3sd))){ const c0 = s.cost, u = !!s.upgraded, r = _af.call(this, s, d);   // Gladiator-Duellkarten: Foil = stärkerer Effekt, Kosten bleiben
      s.cost = c0; delete s.foilCost; if(s.foilDraw){ s.draw = 0; delete s.foilDraw; }
      if(s.ax.c3 === 'gthumbs') s.ax = {...s.ax, c3n:u ? 40 : 33, c3m:u ? 75 : 60, c3g:20};
      else if(s.ax.c3blk) s.ax = {...s.ax, c3n:u ? 5 : 4, c3blk:u ? 13 : 10};
      else s.ax = {...s.ax, c3n:u ? 9 : 7, c3sc:u ? 50 : 40};
      return r; }
    if(s.ax && s.ax.c3sd){ const r = _af.call(this, s, d); s.ax = {...s.ax, c3n:s.ax.c3n >= 13 ? 17 : 12}; return r; }   // Sudden Death: Foil = mehr Duel (12, mit Upgrade 17)
    if(k && C3_FOILFX[k]){ const b0 = s.buff; const r = _af.call(this, s, d); s.buff = {...b0, fx:1}; return r; }
    if(k && C3_FOILCOST.has(k)){ const b0 = s.buff; delete s.buff; const r = _af.call(this, s, d); s.buff = b0; return r; }
    if(s.ax && s.ax.sgHeal > 0){ const c0 = s.cost, r = _af.call(this, s, d);                 // Melody-Heilkarten: Foil = +50 % Heilung statt 0 Cheer
      s.ax = {...s.ax, sgHeal:Math.max(s.ax.sgHeal + 1, Math.round(s.ax.sgHeal * 1.5))}; if(s.foilCost){ s.cost = c0; delete s.foilCost; } if(s.foilDraw){ s.draw = 0; delete s.foilDraw; } return r; }
    return _af.call(this, s, d); };
  const _cd = cardDesc;
  cardDesc = function(c){ let out = _cd.apply(this, arguments); const d = c && CARDS[c.key], k = d && d.buff && d.buff.key;
    if(c && isFoil(c) && k && C3_FOILFX[k]) for(const [a, b] of C3_FOILFX[k]) out = out.split(a).join(b);
    if(k === 'sgWorldTour'){ const n = stats(c).buff.n, up = n !== d.buff.n; const N = up ? `<b class="up">${n}</b>` : String(n);   // beide Zahlen (Cheer und Boo) gleich
      out = out.replace(/Gain (?:<b class="up">)?\d+(?:<\/b>)?( (?:<span[^>]*>)?Cheer(?:<\/span>)? and )(?:<b class="up">)?\d+(?:<\/b>)?/, (m, mid) => `Gain ${N}${mid}${N}`); }
    return out; };
  const _ba = buffApply;
  buffApply = function(u, key, n, foil){ if(u && !(u.status && u.status[key]) && u.c3fx) delete u.c3fx[key]; return _ba.apply(this, arguments); }; }

/* 30.11.: Banish ersetzt Vanish (nicht doppelt anzeigen); Meet & Greet erst ab 5 Cheer spielbar */
{ const _cd2 = cardDesc; cardDesc = function(c){ let out = _cd2.apply(this, arguments); try { if(c && stats(c).banish) out = out.replace(/\s*<b class="vanishkw">(?:(?!<\/b>)[\s\S])*<\/b>/, ''); } catch(e){} return out; };
  const _br2 = c30BlockReason; c30BlockReason = function(h, s){ const r = _br2.apply(this, arguments); if(r) return r; try { if(s && s.ax && s.ax.sgMeet && sgS(h).cheer < 5) return 'Needs 5 Cheer'; if(s && s.ax && s.ax.sgSonata && h.sgSonataFight === S.fight) return 'Once per fight'; } catch(e){} return r; }; }
/* 30.11.: tote Helden: SMIL-Idle angehalten (Grundpose) */
{
  const _uu3 = updateUnit; updateUnit = function(u){ const r = _uu3.apply(this, arguments);
    try { if(u && !PREVIEW && S.history && S.phase !== 'title'){ if(u.dead && !u._c3hd){ u._c3hd = 1; const fled = u.minion && !u._c3killed && u.hp > 0;   // History: Tode mit Zeitpunkt (Runde/Aktion)
        const txt = `<span class="hdeathn">☠ ${histName(u)} ${fled ? 'flees' : 'died'}</span>`;
        if(S.histStack && S.histStack.length) S.histStack[S.histStack.length - 1].fx.push({kind:'note', text:txt, n:1});
        else S.history.push({round:S.round || 1, hero:!!u.hero, who:'Effect', what:'', fx:[{kind:'note', text:txt, n:1}]}); }
      else if(!u.dead && u._c3hd) u._c3hd = 0; } } catch(e){}
    try { if(u && u.hero && u.el && !PREVIEW){ const svg = u.el.querySelector('.sprite>svg');
      if(svg && svg.pauseAnimations){ if(u.dead){ if(!svg._c3still){ svg._c3still = 1; svg.setCurrentTime(0); svg.pauseAnimations(); } } else if(svg._c3still){ svg._c3still = 0; svg.unpauseAnimations(); } } } } catch(e){}
    return r; }; }

/* History: Wiederbelebung/neuer Kampf setzt die Todes-Markierung zurück */
{ const _ke = killEnemy; killEnemy = function(e){ try { if(e) e._c3killed = 1; } catch(x){} return _ke.apply(this, arguments); }; }
/* Shop: Preise rot/erschwinglich nach jedem Goldwechsel neu einfärben */
function c3ShopPoorSync(){ try { document.querySelectorAll('.shop-item[data-price]').forEach(el => { const h = S.heroes[el.dataset.h]; if(!h || el.classList.contains('sold')) return; el.classList.toggle('poor', (h.gold || 0) < +el.dataset.price); }); } catch(e){} }
{ const _hg = hudGold; hudGold = function(){ const r = _hg.apply(this, arguments); c3ShopPoorSync(); return r; }; }
{ const _uc = updateCounters; updateCounters = function(){ const r = _uc.apply(this, arguments); c3ShopPoorSync(); return r; }; }
/* ---------- Gegner: nie zwei Cleanses direkt nacheinander ---------- */
{ const _ea = enemyAction; enemyAction = async function(e){ const it = e && e.intent; const r = await _ea.apply(this, arguments); try { if(e && it) e._clLast = !!(it.cleanse || it.cleanseHalf); } catch(x){} return r; };
  const _ri = rollIntent; rollIntent = function(e){ let r = _ri.apply(this, arguments);
    try { const cl = it => it && (it.cleanse || it.cleanseHalf);
      if(e && e._clLast && cl(e.intent)){ if(!e.boss){ for(let k = 0; k < 4 && cl(e.intent); k++){ e.turn--; r = _ri.apply(this, arguments); } }
        if(cl(e.intent)){ const it = {...e.intent}; delete it.cleanse; delete it.cleanseHalf; delete it.cleanseOwn; e.intent = it; } } } catch(x){}
    return r; }; }
/* ---------- Boss-Schwellen: lila Ketten auf der HP-Leiste, Bruch mit Partikeln, Phasen-Animation ---------- */
const C3_BOSS_THR = {};   // Boss-Key -> eigene Lock-Schwellen in % (z. B. b_ommathra [75, 50, 25]); Shield je Lock: e.bsShield (Anteil max HP, Standard 0,2)
function c3BossThr(e){ if(!e || e.hero || !e.boss) return null; const k = e.key === 'b_khepri' ? 'khepri' : e.key;
  if(C3_BOSS_THR[k]) return C3_BOSS_THR[k];
  if(BOSS_PHASES[k]) return [200 / 3, 100 / 3]; if(k === 'aegis') return [50]; return null; }
const C3_BOSS_COL = {khepri:['#ffb84a', '#2a1404'], b_khepri:['#ffb84a', '#2a1404'], boss:['#ff4a4a', '#1a0404'], aegis:['#7ad0ff', '#04121e']};
function c3BossChainSvg(T){                                           // je Schwelle: kurze Kette über die Leiste + Vorhängeschloss davor; gelegentlich Glanz-Wisch + Glitzern
  const geo = (m) => {                                                  // m = true: weiße Maske für den Glanz
    const K = m ? '#fff' : '#12051c', IR = m ? '#fff' : 'url(#bsIr)', GD = m ? '#fff' : 'url(#bsGd)', LK = m ? '#fff' : 'url(#bsLk)', KH = m ? '#fff' : 'url(#bsKh)';
    const ring = y => `<ellipse cx="13" cy="${y}" rx="3.9" ry="5.6" fill="none" stroke="${K}" stroke-width="3.6"/><ellipse cx="13" cy="${y}" rx="3.9" ry="5.6" fill="none" stroke="${IR}" stroke-width="2"/>${m ? '' : `<path d="M10.6 ${y - 3.6} q-.9 3.6 0 7.2" stroke="#f1e2ff" stroke-width=".8" fill="none" opacity=".8"/>`}`;
    const side = y => `<rect x="11.3" y="${y - 4.6}" width="3.4" height="9.2" rx="1.7" fill="${IR}" stroke="${K}" stroke-width="1.1"/>${m ? '' : `<rect x="12.1" y="${y - 3.4}" width=".9" height="6" rx=".45" fill="#f1e2ff" opacity=".7"/>`}`;
    const lock = `<g transform="translate(13 22) scale(.62) translate(-13 -30)"><g class="bsc-lock"><path d="M7.6 41 V35.4 a5.4 5.4 0 0 1 10.8 0 V41" fill="none" stroke="${K}" stroke-width="4.6" stroke-linecap="round"/><path d="M7.6 41 V35.4 a5.4 5.4 0 0 1 10.8 0 V41" fill="none" stroke="${GD}" stroke-width="2.6" stroke-linecap="round"/>
      <rect x="2.6" y="40" width="20.8" height="18" rx="3.6" fill="${LK}" stroke="${K}" stroke-width="1.6"/>${m ? '' : `<rect x="3.9" y="41.3" width="18.2" height="15.4" rx="2.6" fill="none" stroke="url(#bsGd)" stroke-width="1.5"/>
      <path d="M4.8 43.2 h16.4" stroke="#ffe7a0" stroke-width=".8" opacity=".55"/><circle cx="6.6" cy="44.6" r=".9" fill="#ffe7a0"/><circle cx="19.4" cy="44.6" r=".9" fill="#ffe7a0"/><circle cx="6.6" cy="54.2" r=".9" fill="#d9a640"/><circle cx="19.4" cy="54.2" r=".9" fill="#d9a640"/>
      <g class="bsc-kh"><circle cx="13" cy="47.6" r="2.5" fill="${KH}" stroke="${K}" stroke-width=".8"/><path d="M11.6 49 L13 54 L14.4 49 Z" fill="${KH}" stroke="${K}" stroke-width=".7"/></g>`}</g></g>`;
    return m ? `${ring(12.6)}${side(19.6)}${lock}` : `<g class="bsc-top">${ring(12.6)}</g><g class="bsc-bot">${side(19.6)}</g>${lock}`; };
  const defs = `<defs><linearGradient id="bsIr" x1="0" x2="1"><stop offset="0" stop-color="#6a3aa8"/><stop offset=".45" stop-color="#c9a2ff"/><stop offset="1" stop-color="#4a2380"/></linearGradient>
    <linearGradient id="bsLk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4c3a5e"/><stop offset=".5" stop-color="#2a1d38"/><stop offset="1" stop-color="#160c20"/></linearGradient>
    <linearGradient id="bsGd" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe7a0"/><stop offset=".5" stop-color="#d9a640"/><stop offset="1" stop-color="#8a5a14"/></linearGradient>
    <radialGradient id="bsKh"><stop offset="0" stop-color="#f2d8ff"/><stop offset=".5" stop-color="#b47cff"/><stop offset="1" stop-color="#5a1aa8"/></radialGradient>
    <linearGradient id="bsSh" x1="0" y1="0" x2="1" y2=".35"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".42" stop-color="#e6c8ff" stop-opacity=".0"/><stop offset=".5" stop-color="#fff" stop-opacity=".95"/><stop offset=".58" stop-color="#ffd9f4" stop-opacity=".0"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <mask id="bsMk" maskUnits="userSpaceOnUse" x="-10" y="-10" width="46" height="80">${geo(true)}</mask></defs>`;
  const star = (x, y, k) => `<path class="bsc-tw tw${k}" d="M${x} ${y - 3.2} L${x + .7} ${y - .7} L${x + 3.2} ${y} L${x + .7} ${y + .7} L${x} ${y + 3.2} L${x - .7} ${y + .7} L${x - 3.2} ${y} L${x - .7} ${y - .7} Z" fill="#fff"/>`;
  return T.map((t, i) => { const dl = (1.3 + i * 2.7 + Math.random() * 2).toFixed(2);
    return `<div class="bsc" data-i="${i}" style="left:${t}%;--bsd:${dl}s"><svg viewBox="0 0 26 60" width="20" height="46">${defs}${geo(false)}<g mask="url(#bsMk)"><rect class="bsc-sheen" x="-14" y="-4" width="20" height="56" fill="url(#bsSh)"/></g>${star(9.5, 9, 1)}${star(17.5, 27, 2)}</svg></div>`; }).join(''); }
function c3BossChainSync(e){
  if(PREVIEW || !e || !e.el || e._bsCapping) return; const hp = e.el.querySelector('.hp'); if(!hp) return;
  const T = c3BossThr(e), bars = hp.parentElement; let ch = bars.querySelector(':scope > .bschain') || hp.querySelector('.bschain');
  if(!T || e.dead){ if(ch) ch.remove(); return; }
  if(ch && (!ch.querySelector('.bsc') || ch.parentElement !== bars)){ ch.remove(); ch = null; }
  if(!ch){ ch = document.createElement('div'); ch.className = 'bschain'; ch.innerHTML = c3BossChainSvg(T); bars.appendChild(ch); e.el.classList.add('bschained'); }   // in .bars (nicht in .hp: das schneidet ab); unter der HP-Zahl (z-index)
  const p = e.hp / e.maxHp * 100, U = e._bsUsed || {}, nb = T.filter(t => p < t || U[t]).length;
  ch.querySelectorAll('.bsc').forEach(g => g.classList.toggle('broke', p < T[+g.dataset.i] || !!U[T[+g.dataset.i]]));
  // Nutzer 05.12.: gebrochene Ketten bleiben gebrochen (Heilung ueber die Schwelle baut sie nicht neu auf)
  if(e._bsN == null) e._bsN = nb;
  if(nb > e._bsN){ for(let i = e._bsN; i < nb; i++) c3BossChainBreak(e, i, T[i]); e._bsN = nb; } else if(nb < e._bsN) e._bsN = nb;
  ch.dataset.tip = T.map(t => `${Math.round(t)}% HP`).join(', ');
  const sh = Math.round(e.maxHp * (e.bsShield || 0.2));                                  // jede Sperre einzeln hoverbar (Maus + Tippen über das globale data-tip)
  ch.querySelectorAll('.bsc').forEach(g => { const i = +g.dataset.i, t = T[i], pc = Math.round(t), hv = Math.floor(e.maxHp * t / 100), broke = p < t || !!U[t];
    const tx = `HP Lock ${pc}%: One hit can't take the boss below ${pc}% HP (${hv}). When it's reached, the boss gains ${sh} Shield.`;
    g.dataset.tip = tx; g._tipHtml = `<b>HP Lock ${pc}%</b><span class="krp">One hit can't take the boss below <b style="color:#5fd46a;display:inline">${pc}% HP</b> (${hv}).</span><span class="krp">When it's reached, the boss gains <b style="color:#5aa9ff;display:inline">${sh} Shield</b>.</span>${broke ? '<span class="krp" style="color:#9a90a8">Already broken.</span>' : ''}`; });
}
function c3BossChainBreak(e, i, t){
  e._bsBroke = e._bsBroke || {}; if(e._bsBroke[i]) return; e._bsBroke[i] = true;   // jede Kette nur einmal (Neuaufbau der Einheit löst sonst den Klang erneut aus)
  if(gxOff() || !e.el) return; const hp = e.el.querySelector('.hp'); if(!hp) return;
  const r = hp.getBoundingClientRect(), x = r.left + r.width * t / 100, y = r.top + r.height / 2;
  krSpark(x, y, ['#c89aff', '#9a5aff', '#ffffff', '#6a2ad8'], 16, {spread:6.28, dist:30, sz:3, grav:6, dur:700});
  setTimeout(() => krSpark(x, r.bottom + 14, ['#ffe7a0', '#d9a640', '#ffffff'], 12, {spread:6.28, dist:30, sz:2.6, grav:8, dur:700}), 160);
  hp.animate([{transform:'translateX(0)'}, {transform:'translateX(-3px)'}, {transform:'translateX(3px)'}, {transform:'translateX(-1px)'}, {transform:'translateX(0)'}], {duration:300});
  try { AUDIO.sfx('chainbrk'); } catch(x){}
  if(c3BossThr(e).length === 1 && !BOSS_PHASES[e.key]) setTimeout(() => { c3BossPhaseFx(e, true); }, 250);   // Vaelor: Schwelle ohne eigene Phase
}
async function c3BossPhaseFx(e, quick){                                // Kettenbruch: kurz zum Boss heranzoomen, Abdunkeln, Ringe/Funken in Boss-Farbe (ohne Text)
  if(gxOff() || !e || !e.el || FASTFWD) return;
  const [c1, c2] = C3_BOSS_COL[e.key] || ['#b47cff', '#14061e'];
  const sp = e.el.querySelector('.sprite') || e.el, r = sp.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height * .55;
  const T = 1350, L = document.createElement('div'); L.className = 'c3bph'; L.style.cssText = `--c1:${c1};--c2:${c2};--x:${cx}px;--y:${cy}px`;
  L.innerHTML = `<div class="c3bph-dark"></div><div class="c3bph-ring"></div><div class="c3bph-ring r2"></div><div class="c3bph-core"></div>`;
  document.body.appendChild(L);
  L.querySelector('.c3bph-dark').animate([{opacity:0}, {opacity:1, offset:.2}, {opacity:1, offset:.7}, {opacity:0}], {duration:T, easing:'ease-in-out', fill:'forwards'});
  L.querySelectorAll('.c3bph-ring').forEach((g, k) => g.animate([{transform:'translate(-50%,-50%) scale(.15)', opacity:0}, {opacity:1, offset:.12}, {transform:'translate(-50%,-50%) scale(2.8)', opacity:0}], {duration:820, delay:180 + k * 170, easing:'cubic-bezier(.2,.7,.3,1)', fill:'both'}));
  L.querySelector('.c3bph-core').animate([{transform:'translate(-50%,-50%) scale(.2)', opacity:0}, {transform:'translate(-50%,-50%) scale(1.1)', opacity:.85, offset:.3}, {transform:'translate(-50%,-50%) scale(1.5)', opacity:0}], {duration:820, delay:120, fill:'both'});
  sp.animate([{filter:'none'}, {filter:`brightness(.5) drop-shadow(0 0 10px ${c1})`, offset:.2}, {filter:`brightness(1.45) drop-shadow(0 0 20px ${c1})`, offset:.45}, {filter:'none'}], {duration:T, easing:'ease-in-out'});
  const ar = document.getElementById('arena');
  if(ar){ const ab = ar.getBoundingClientRect(), z = typeof stageScale === 'function' ? stageScale() : 1;
    ar.style.transformOrigin = `${(cx - ab.left) / z}px ${(cy - ab.top) / z}px`;
    ar.animate([{transform:'scale(1)'}, {transform:'scale(1.06)', offset:.28}, {transform:'scale(1.06)', offset:.68}, {transform:'scale(1)'}], {duration:T, easing:'cubic-bezier(.45,0,.3,1)'});
    setTimeout(() => { ar.style.transformOrigin = ''; }, T + 30); }
  setTimeout(() => krSpark(cx, cy, [c1, '#ffffff', '#b47cff'], 18, {spread:6.28, dist:80, sz:3.4, dur:760}), 260);
  setTimeout(() => krSpark(cx, cy, [c1, '#e0c8ff'], 10, {spread:6.28, dist:120, sz:2.4, dur:820}), 420);
  await sleep(quick ? 700 : 1000);
  setTimeout(() => L.remove(), T);
}
/* Boss-Schwellen: ein einzelner Schaden kann den Boss nicht unter die nächste Kette bringen (auch Debuffs) */
function c3BossCapAt(t, hp){ const T = c3BossThr(t); if(!T || t.dead) return null; for(const x of T){ const v = Math.floor(t.maxHp * x / 100); if(hp > v) return v; } return null; }
function c3BossCapHp(t){ return c3BossCapAt(t, t.hp); }
{ const wrap = fn => function(t){ const cap = t && !t.hero ? c3BossCapHp(t) : null; if(cap != null) t._bsCapping = (t._bsCapping || 0) + 1; let r;
    try { r = fn.apply(this, arguments); } finally { if(cap != null) t._bsCapping--; }
    try { if(cap != null && t.hp < cap){ t.hp = cap; if(!PREVIEW) updateUnit(t); } else if(cap != null && !t._bsCapping && !PREVIEW) c3BossChainSync(t); } catch(x){} return r; };
  dealDamage = wrap(dealDamage); loseHP = wrap(loseHP); }
{ const _uu4 = updateUnit; updateUnit = function(u){ const r = _uu4.apply(this, arguments); try { if(u && !u.hero) c3BossChainSync(u); } catch(e){} return r; }; }
/* Thousand-Cuts-Edelstein auf jede Karte (auch Skills, Blocks, Buffs) */
try { GEM_TYPES.cuts.attackOnly = false; } catch(e){}
/* Schwebetexte: nur noch, was sonst nirgends sichtbar ist (Schaden/Heilung, Crits, Hinweise warum etwas nicht ging, besondere Momente).
   Weg: Block/Energie/Cheer/Boo/Momentum/Depth/Sanity/Max-HP-Zuwächse (Anzeigen am Helden zeigen das), „Taunted!“ (Symbol). Regel: keine neuen Schwebetexte für Dinge, die ein Symbol oder eine Anzeige schon zeigt. */
const C3_FLOAT_MUTE = [/^\+\d+ Block$/, /^−\d+ Block$/, /^-\d+ Block$/, /^Block consumed$/, /^\+\d+ Energy( \(.+\))?$/, /^Energy!$/, /^[+−-]\d+ (Cheer|Boo|Momentum|Depth|Sanity)$/, /^\+\d+ Max HP$/, /^Taunted!$/, /^\+\d+ Hex$/, /^Metronome \+\d+ Cheer$/, /^World Tour /, /^Static Armor$/, /^\+Thorns$/];
{ const _ft = floatText; floatText = function(u, t, cls){ try { const s = String(t); if(C3_FLOAT_MUTE.some(r => r.test(s))) return; } catch(e){} return _ft.apply(this, arguments); }; }

/* 30.11. abends: Build-your-Buddy-Gacha neu – der Knopf leuchtet nacheinander in den Seltenheiten (wird langsamer) und bleibt auf der gewürfelten stehen. Keine Drehung, kein Wackeln. */
function buddyGacha(ev){
  buddyAnimFor = ev.rolled; evUi.animating = true; evUi.menu = false;
  const g = $('#gacha'), btn = $('#evAct'); if(!g || !btn){ evUi.animating = false; return; }
  const upto = Math.max(0, RARITY_ORDER.indexOf(ev.rarity)), N = RARITY_ORDER.length * 2 + upto + 1;
  const seq = []; for(let i = 0; i < N; i++){ const p = i / (N - 1); seq.push([RARITY_ORDER[i % RARITY_ORDER.length], Math.round(70 + 430 * Math.pow(p, 2.6))]); }
  g.classList.remove('spin', 'hit'); g.classList.add('bg-roll'); btn.onclick = null; btn.style.pointerEvents = 'none';   // nicht „disabled“: sonst greift das globale Grau für gesperrte Knöpfe
  btn.style.minWidth = Math.max(btn.offsetWidth, 270) + 'px';
  let pips = g.querySelector('.bg-pips');
  if(!pips){ pips = document.createElement('div'); pips.className = 'bg-pips'; pips.innerHTML = RARITY_ORDER.map(r => `<i style="--pc:${RARITY[r].color}"></i>`).join(''); g.appendChild(pips); }
  const P = [...pips.children];
  let i = 0;
  const alive = () => S.phase === 'event' && S.event === ev && btn.isConnected;
  const step = () => {
    if(!alive()){ evUi.animating = false; return; }
    if(i < seq.length){
      const [r, ms] = seq[i++], ri = RARITY_ORDER.indexOf(r);
      g.style.setProperty('--rc', RARITY[r].color); btn.textContent = RARITY[r].name;
      P.forEach((p, k) => p.classList.toggle('on', k === ri));
      g.classList.remove('bg-tick'); void g.offsetWidth; g.classList.add('bg-tick');
      try { AUDIO.sfx('gtick', {p:ri, last:i === seq.length}); } catch(e){}
      return setTimeout(step, i === seq.length ? 260 : ms);
    }
    // Treffer
    g.classList.remove('bg-tick', 'bg-roll'); g.classList.add('bg-hit');
    btn.textContent = RARITY[ev.rarity].name + '!';
    const sp = document.createElement('div'); sp.className = 'bg-sparks';
    for(let k = 0; k < 14; k++){ const a = k / 14 * Math.PI * 2 + Math.random() * .3, d = 70 + Math.random() * 50; sp.insertAdjacentHTML('beforeend', `<i style="--dx:${Math.cos(a) * d * 1.6}px;--dy:${Math.sin(a) * d}px;--dl:${Math.random() * 90}ms"></i>`); }
    g.appendChild(sp); setTimeout(() => sp.remove(), 1300);
    try { AUDIO.sfx('ghit', {p:upto}); } catch(e){}
    setTimeout(() => { evUi.animating = false; if(alive()){ evUi.menu = true; showEvent(); } }, 1250);
  };
  step();
}
/* ---------- Nightmare: eigener Klang; ausgelöst durch Reality Distortion (9+): größerer, böserer Riss ---------- */
{ const _sk = nightmareSkull; let lastT = 0; nightmareSkull = function(e){
    if(PREVIEW || !e || !e.el) return;
    const rift = (e.nmBoost || 1) > 1, now = performance.now();
    if(now - lastT > 140){ lastT = now; try { AUDIO.sfx(rift ? 'nmrift' : 'nmare'); } catch(x){} }   // mehrere gleichzeitig (AoE): nur ein Klang
    if(rift && !gxOff()) return c3NmRift(e);
    return _sk.apply(this, arguments); }; }
/* Nightmare-Schädel: genau über der HP-Leiste des Gegners durchsichtiger (Maske folgt der Animation Bild für Bild) */
function c3NmMask(sk0, e){
  const sk = sk0.querySelector('svg') || sk0;                               // Maske aufs SVG, damit der Schein (Filter am Rahmen) nicht abgeschnitten wird
  const tick = () => {
    if(!sk.isConnected) return;
    const bar = e.el && (e.el.querySelector('.bars') || e.el.querySelector('.hp'));
    if(bar){ const r = bar.getBoundingClientRect(), s = sk.getBoundingClientRect(), bw = sk.offsetWidth || (sk.width && sk.width.baseVal && sk.width.baseVal.value) || sk0.offsetWidth, k = bw ? s.width / bw : 1;
      if(k > 0.01 && r.width){ const x = (r.left - s.left) / k - 2, y = (r.top - s.top) / k - 2, w = r.width / k + 4, h = r.height / k + 4;
        const m = `linear-gradient(#000,#000) 0 0 / 100% 100% no-repeat, linear-gradient(rgba(0,0,0,.72),rgba(0,0,0,.72)) ${x}px ${y}px / ${w}px ${h}px no-repeat`;
        sk.style.webkitMask = m; sk.style.mask = m; sk.style.webkitMaskComposite = 'source-out'; sk.style.maskComposite = 'subtract'; } }
    requestAnimationFrame(tick); };
  tick();
}
function c3NmRift(e){
  const sp = e.el.querySelector('.sprite') || e.el, T = 2300;
  const W = document.createElement('div'); W.className = 'nmrift';
  const tear = (d, w) => `<path d="${d}" class="nr-tb" stroke-width="${w + 3}"/><path d="${d}" class="nr-tc" stroke-width="${w}"/>`;
  W.innerHTML = `<svg class="nr-tear" viewBox="0 0 100 100" preserveAspectRatio="none">
      ${tear('M50 48 L44 36 L47 27 L39 14 L42 4', 2.2)}${tear('M50 48 L60 40 L66 44 L78 30 L92 26', 2)}${tear('M50 48 L58 58 L54 68 L63 80 L60 96', 2.2)}
      ${tear('M50 48 L38 54 L30 50 L18 62 L6 64', 1.8)}${tear('M47 27 L56 22', 1.1)}${tear('M54 68 L44 74', 1.1)}${tear('M66 44 L70 56', 1)}</svg>
    <div class="nr-ring"></div><div class="nr-ring r2"></div>
    <div class="nr-skull"><svg viewBox="-4 -14 126 146"><defs>
      <radialGradient id="nrG" cx="50%" cy="38%" r="62%"><stop offset="0" stop-color="#3a1240"/><stop offset=".65" stop-color="#0c0310"/><stop offset="1" stop-color="#000"/></radialGradient>
      <radialGradient id="nrM" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#ff5ab0"/><stop offset=".6" stop-color="#c8186a"/><stop offset="1" stop-color="#3a0420" stop-opacity="0"/></radialGradient></defs>
      <g class="nr-smoke" fill="#0a0410"><path d="M26 96 Q14 120 30 132 Q34 114 42 104Z"/><path d="M92 96 Q104 120 88 132 Q84 114 76 104Z"/><path d="M52 112 Q48 126 59 134 Q70 126 66 112Z"/></g>
      <path d="M26 30 Q4 20 0 -10 Q14 10 34 18Z M92 30 Q114 20 118 -10 Q104 10 84 18Z" fill="#0a0410" stroke="#000" stroke-width="1.5"/>
      <ellipse class="nr-maw" cx="59" cy="99" rx="23" ry="9" fill="url(#nrM)"/>
      <g class="nr-jaw"><path d="M30 94 Q32 120 59 122 Q86 120 88 94 L82 94 L78 103 L73 95 L68 104 L63 96 L59 105 L55 96 L50 104 L45 95 L40 103 L36 94Z" fill="url(#nrG)" stroke="#000" stroke-width="2"/></g>
      <path d="M59 6 C26 6 12 30 14 56 C15 70 22 78 28 84 L30 94 L36 94 L40 101 L44 94 L48 102 L52 94 L56 102 L59 94 L62 102 L66 94 L70 102 L74 94 L78 101 L82 94 L88 94 L90 84 C96 78 103 70 104 56 C106 30 92 6 59 6Z" fill="url(#nrG)" stroke="#000" stroke-width="2"/>
      <path class="nr-crk" d="M59 7 L54 20 L62 29 L55 41 M62 29 L70 33" fill="none" stroke="#d04aff" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M22 56 C22 44 34 42 43 45 C51 48 50 60 46 67 C42 73 29 73 25 67Z M96 56 C96 44 84 42 75 45 C67 48 68 60 72 67 C76 73 89 73 93 67Z" fill="#000"/>
      <path d="M26 48 L44 54 M92 48 L74 54" stroke="#000" stroke-width="4" stroke-linecap="round"/>
      <g class="nr-eye"><circle cx="36" cy="59" r="12" fill="#ff2a6a" opacity=".28"/><circle cx="82" cy="59" r="12" fill="#ff2a6a" opacity=".28"/>
        <ellipse cx="36" cy="59" rx="5.5" ry="4.2" fill="#ff3a7a"/><ellipse cx="82" cy="59" rx="5.5" ry="4.2" fill="#ff3a7a"/><path d="M36 56 V62 M82 56 V62" stroke="#2a0010" stroke-width="1.6"/></g>
      <path d="M59 71 L51 85 L59 82 L67 85Z" fill="#000"/></svg></div>`;
  for(let i = 0; i < 9; i++){ const m = document.createElement('i'); m.className = 'nr-mote'; m.style.cssText = `--x:${(i / 8 - .5) * 150 + (Math.random() * 16 - 8)}px;--h:${70 + Math.random() * 70}px;--d:${(.25 + Math.random() * .55).toFixed(2)}s`; W.appendChild(m); }
  e.el.appendChild(W); setTimeout(() => W.remove(), T + 100);
  sp.animate([{filter:'none', transform:'none'}, {filter:'brightness(.35) saturate(2.2) hue-rotate(-40deg) drop-shadow(-4px 0 0 #ff2a8a) drop-shadow(4px 0 0 #6a3aff)', transform:'translateX(-4px) skewX(-6deg)', offset:.06},
    {filter:'brightness(1.6) drop-shadow(5px 0 0 #ff2a8a) drop-shadow(-5px 0 0 #6a3aff)', transform:'translateX(5px) skewX(5deg)', offset:.1}, {filter:'brightness(.4) drop-shadow(0 0 14px #c83aff)', transform:'translateX(-2px)', offset:.15},
    {filter:'brightness(.55) drop-shadow(0 0 16px #c83aff)', transform:'none', offset:.55}, {filter:'none', transform:'none'}], {duration:T * .8, easing:'ease-out'});
  const V = document.createElement('div'); V.className = 'nr-vign'; const r = sp.getBoundingClientRect(); V.style.cssText = `--x:${r.left + r.width / 2}px;--y:${r.top + r.height / 2}px`;
  document.body.appendChild(V); V.animate([{opacity:0}, {opacity:1, offset:.14}, {opacity:.8, offset:.5}, {opacity:0}], {duration:1500, easing:'ease-in-out', fill:'forwards'}); setTimeout(() => V.remove(), 1600);
}
/* ---------- Guardian's Oath: Bindung endet mit dem Kampf, schwebendes Schild vor dem Geschützten ---------- */
{ const _fs = krFightStart; krFightStart = function(h){ if(h) delete h.kxOath; return _fs.apply(this, arguments); }; }
const C3_OSHIELD = `<svg viewBox="0 0 60 72"><defs><linearGradient id="c3osG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff6c8" stop-opacity=".7"/><stop offset=".5" stop-color="#ffe27a" stop-opacity=".38"/><stop offset="1" stop-color="#8ac4ff" stop-opacity=".45"/></linearGradient></defs>
  <path d="M30 3 L55 12 V33 Q55 56 30 69 Q5 56 5 33 V12Z" fill="url(#c3osG)" stroke="#ffe8a0" stroke-width="2.6" stroke-opacity="1"/>
  <path d="M30 10 L48 17 V33 Q48 50 30 61 Q12 50 12 33 V17Z" fill="none" stroke="#fff4c4" stroke-width="1" stroke-opacity=".5"/>
  <path d="M30 20 V48 M20 30 H40" stroke="#fff0b0" stroke-width="3.4" stroke-linecap="round" stroke-opacity=".85"/>
  <path class="c3os-sh" d="M10 14 L22 9 L14 40Z" fill="#fff" opacity=".25"/></svg>`;
function c3OathShieldSync(u){
  if(PREVIEW || !u || !u.el) return;
  const sp = u.el.querySelector('.sprite'); if(!sp) return;
  let el = sp.querySelector(':scope > .c3oshield'); const on = !!u.status.c3oath;
  if(on && !el){ el = document.createElement('div'); el.className = 'c3oshield'; el.innerHTML = C3_OSHIELD; sp.appendChild(el); }
  else if(!on && el){ el.classList.add('off'); setTimeout(() => el.remove(), 400); }
}
function c3OathShieldHit(u){ const el = u && u.el && u.el.querySelector('.c3oshield'); if(!el || gxOff()) return; el.classList.remove('hit'); void el.offsetWidth; el.classList.add('hit'); }
/* Lagerfeuer/Events: während der Upgrade-Animation den Bildschirm nicht neu aufbauen (Aktionen anderer Spieler) – danach nachholen */
{ const _pf = postFlow; postFlow = function(){
    if(!PREVIEW && !FASTFWD && document.querySelector('body > .gxl.gxup')){ clearTimeout(postFlow._t); postFlow._t = setTimeout(() => postFlow(), 250); return; }
    return _pf.apply(this, arguments); }; }
/* ---------- Debuff-Edelsteine auf „Trägern“: Karten ohne eigenen Angriff, deren Schadens-Bonus woanders Schaden macht
   (Buffs wie Hour of Awakening, Spirit Wolf, Might/Blood Rage; nächster Angriff +X; Angriffe diesen Zug +X; Afterparty Strike …).
   Der Effekt des Edelsteins (Poison, Burn, Ice, Lightning, Bleed, Toxin, Mark, Dream) wird von diesem Schaden getragen. ---------- */
const C3_CARRY_GEMS = ['poison', 'burn', 'ice', 'lightning', 'toxingem', 'bleedgem', 'markgem', 'dreamgem'];
const C3_CARRY_DIRECT = ['hourAwake', 'spWolf'];                         // Buffs, die selbst Schaden machen
function c3IsCarrier(c){
  const d = CARDS[c.key]; if(!d || d.dmg || d.dmgMin || d.blockStrike || (d.ax && (d.ax.cata || d.ax.efuse))) return false;
  try { const st = stats({...c, gems:[]}); return !!(gemFlexHas(st, 'dmg') && !st.dmg && !st.dmgMax); } catch(e){ return false; }
}
function c3CarryOk(c, g){
  if(!g || !C3_CARRY_GEMS.includes(g.type) || !c3IsCarrier(c)) return false;
  const T = GEM_TYPES[g.type]; if(T.spec && !(c.gems || []).length && false) return false;
  return true;
}
function c3CrAdd(a, b){ if(!b) return a; const r = {...(a || {})}; for(const k in b) if(b[k]) r[k] = (r[k] || 0) + b[k]; return Object.keys(r).length ? r : null; }
function c3CrGet(h, k){ return h && h.c3cr && h.c3cr[k] || null; }
function c3CrRun(P, fn){ const pv = S._c3cc; S._c3cc = c3CrAdd(c3CrAdd(null, pv), P); try { return fn(); } finally { S._c3cc = pv; } }
function c3CarryHit(e, P){
  if(!P || !e || e.hero || e.dead || e.hp <= 0) return;
  if(P.poison) applyStatus(e, 'poison', P.poison);
  if(P.burn) applyStatus(e, 'burn', P.burn);
  if(P.ice) applyStatus(e, 'ice', P.ice);
  if(P.bleed) applyStatus(e, 'bleed', P.bleed);
  if(P.mark) applyStatus(e, 'mark', P.mark);
  if(P.dream && !e.dead) addDream(e, P.dream);
  if(P.light && !e.dead && e.hp > 0){ const x = rand(0, P.light); if(x > 0){ S._c3ccIn = 1; try { dealDamage(e, x); } finally { S._c3ccIn = 0; } } }
}
/* stats: Edelstein-Anteile der Debuffs aus der Karte herausnehmen und als „carry“ merken */
{ const _st = stats; stats = function(c){
    const s = _st.apply(this, arguments);
    try { if(c && (c.gems || []).some(g => C3_CARRY_GEMS.includes(g.type)) && c3IsCarrier(c)){
      const s0 = _st.call(this, {...c, gems:(c.gems || []).filter(g => !C3_CARRY_GEMS.includes(g.type))}), P = {};
      const df = (a, b) => Math.max(0, (a || 0) - (b || 0));
      P.poison = df(s.poison, s0.poison); P.burn = df(s.burn, s0.burn); P.ice = df(s.ice, s0.ice); P.light = df(s.bonusRange, s0.bonusRange);
      P.bleed = df(s.kx && s.kx.bleed, s0.kx && s0.kx.bleed); P.mark = df(s.mark, s0.mark); P.dream = df(s.dream, s0.dream);
      s.poison = s0.poison; s.burn = s0.burn; s.ice = s0.ice; s.bonusRange = s0.bonusRange; s.mark = s0.mark; s.dream = s0.dream;
      if(s.kx) s.kx = {...s.kx, bleed:s0.kx && s0.kx.bleed || 0};
      s.carry = c3CrAdd(null, P); } } catch(e){}
    return s; }; }
const C3_CARRY_TXT = P => [P.poison && `${P.poison} Poison`, P.burn && `${P.burn} Burn`, P.ice && `${P.ice} Ice`, P.bleed && `${P.bleed} Bleed`, P.mark && `${P.mark} Mark`, P.dream && `${P.dream} Dream`].filter(Boolean);
function c3CarryKind(s){ const x = {...(s.ax || {}), ...(s.kx || {})};
  if(s.buff && C3_CARRY_DIRECT.includes(s.buff.key)) return 'direct';
  if(x.alphaDmg || x.dmDelayDmg) return 'direct';
  return 'boost'; }
function c3CarryLine(s){
  const P = s.carry; if(!P) return '';
  const L = C3_CARRY_TXT(P), lt = P.light ? ` and +0–${P.light} damage` : '';
  const what = L.length ? `applies ${L.join(', ')}${lt}` : `deals +0–${P.light} damage`;
  return c3CarryKind(s) === 'direct' ? `Its damage also ${what.replace(/^applies/, 'applies')}.` : `Attacks it boosts also ${what.replace(/^applies/, 'apply').replace(/^deals/, 'deal')} per hit.`;
}
/* Ausspielen: Ladung an der passenden Stelle ablegen; Angriffe nehmen aktive Ladungen mit */
{ const _pc = playCard; playCard = async function(h, i, target){
    const c = h && h.hand && h.hand[i]; let s = null, ctxSet = false, pv = S._c3cc;
    try { if(c && !PREVIEW !== undefined){ s = stats(c); const d = CARDS[c.key];
      const R = h.c3cr = h.c3cr || {};
      try { if(s.carry && s.ax && s.ax.fullPow){ const tg0 = target && typeof target === 'object' ? target : (target ? S.heroes[target] : null), rc0 = tg0 && tg0.hero && d.allyTarget ? tg0 : h; S._c3empB = [rc0, rc0.status.empower || 0]; } } catch(e){}
      let P = s.carry && c3CarryKind(s) === 'direct' ? s.carry : null;       // Alpha's Call: eigener Schaden
      if((s.dmg || s.dmgMax || d.type === 'attack') && !s.carry){               // Angriff: aktive Ladungen
        for(const k in R) if(!['next', 'turn', 'might', 'bloodrage'].includes(k) && !C3_CARRY_DIRECT.includes(k) && h.status[k] && R[k] && typeof R[k] === 'object' && !Array.isArray(R[k]) && !('r' in R[k])) P = c3CrAdd(P, R[k]);   // weitere Verstärker-Buffs
        if(h.status.might && R.might) P = c3CrAdd(P, R.might);
        if(h.status.bloodrage && R.bloodrage && krLo(h, 50)) P = c3CrAdd(P, R.bloodrage);    // nur wenn Blood Rage gerade wirkt
        if(R.next && R.next.length && !(h.kxNext || []).length) R.next = R.next.filter(q => !q.kx);   // „nächster Angriff“ abgelaufen
        if(R.turn && R.turn.r === S.round) P = c3CrAdd(P, R.turn.p);
        if(R.emp && R.emp.length){ R.emp = R.emp.filter(q => !q.hot || (h.m2hot && h.m2hot.length)); if(h.status.empower > 0){ for(const q of R.emp) P = c3CrAdd(P, q.p); R.emp = R.emp.filter(q => !q.once); } }   // Empower-Karten (Starblessing, Hymn, Promise, Thousand Years, Benediction): Stapel nur auf Angriffen, die wirklich verstaerkt werden
        if(R.next && R.next.length){ for(const q of R.next){ P = c3CrAdd(P, q.p); q.n--; } R.next = R.next.filter(q => q.n > 0); }   // alle wartenden „nächster Angriff“-Boni gelten für diesen Angriff
      }
      if(P){ S._c3cc = c3CrAdd(c3CrAdd(null, pv), P); ctxSet = true; } } } catch(e){}
    try { return await _pc.apply(this, arguments); }
    finally {
      if(ctxSet) S._c3cc = pv;
      try { if(s && s.carry && !s.carryDirect){ const x = {...(s.ax || {}), ...(s.kx || {})};
        const tH = target && typeof target === 'object' ? (target.hero ? target : null) : (target ? S.heroes[target] : null), rc = tH && CARDS[c.key].allyTarget ? tH : h, R = rc.c3cr = rc.c3cr || {};
        if(s.buff) R[s.buff.key] = c3CrAdd(R[s.buff.key], s.carry);
        else if(x.turnDmg) R.turn = {r:S.round, p:c3CrAdd(R.turn && R.turn.r === S.round ? R.turn.p : null, s.carry)};
        else if(x.investDmg) (R.next = R.next || []).push({p:s.carry, n:x.invest || 1});
        else if(x.sentDmg) (R.next = R.next || []).push({p:s.carry, n:x.sentN || 1});
        else if(x.feastPer) (R.next = R.next || []).push({p:s.carry, n:3});
        else if(x.fullPow || x.hymn || x.promise || x.hotPow || x.bened){ const eb = S._c3empB; S._c3empB = null;
          if(!x.fullPow || (eb && eb[0] === rc && (rc.status.empower || 0) > eb[1])) (R.emp = R.emp || []).push({p:s.carry, once:!!(x.fullPow || x.hymn), hot:!!x.hotPow}); }   // fullPow nur wenn Empower wirklich vergeben wurde
        else if(x.rebirth){ if(rc.hp >= rc.maxHp && !s.wrathConv) R.strength = c3CrAdd(R.strength, s.carry); }   // Divine Rebirth: Strength bis Kampfende -> Edelstein-Stapel auf ALLEN Angriffen, solange die Strength hält (nicht nur dem naechsten)
        else if(x.nextDmg || x.lo50Dmg || x.lo50Next || x.shiftDmg || x.weakDmg || x.invisDmg || x.spDmg || x.pDmg || x.contract || x.rebirth || x.c3n) (R.next = R.next || []).push({p:s.carry, n:1, kx:!!(x.nextDmg || x.lo50Next)}); } } catch(e){}
    } }; }
{ const _fs2 = krFightStart; krFightStart = function(h){ if(h) delete h.c3cr; return _fs2.apply(this, arguments); }; }
{ const _dd = dealDamage; dealDamage = function(t, amount){
    const r = _dd.apply(this, arguments);
    try { const P = S._c3cc; if(P && !S._c3ccIn && t && !t.hero && amount > 0) c3CarryHit(t, P); } catch(x){}
    return r; }; }
/* Kartentexte: „it“ für Helden → they/them/their (bzw. „the hero“) */
const C3_HERO_PRON = [
  [/If this brings it to full HP: it deals (.+?) more damage per hit/g, 'If this fully heals the hero: +$1 damage per hit'],
  [/\b([Hh])eal it (?=.{0,40}?\bagain\b)/g, '$1eal '],
  [/heal the target (.+?) of its max HP/g, 'heal the target $1 of max HP'],
  [/heal it (.+?) max HP each turn; every 2nd heal-over-time tick on it\b/g, 'heal the hero $1 max HP each turn; every 2nd heal-over-time tick'],
  [/Reaching full HP: its next attack/g, 'Reaching full HP: next attack'],
  [/bonus damage on its next Attack's first hit/g, "bonus damage on the first hit of the target's next Attack"],
  [/\bits next attack/g, "the target's next attack"],
  [/can't die from a single hit – it stays at 1 HP instead/g, "can't die from a single hit and stays at 1 HP instead"],
  [/heal it (.+?) for every 2 (.+?) it still has/g, 'heal the hero $1 for every 2 $2 left'],
  [/hand: it gains\b/g, 'hand: the hero gains'], [/A hero gets (.+?) shuffled into their draw pile/g, "Shuffle $1 into a hero's draw pile"],
  [/round it draws/g, 'round the hero draws'],
  [/when they attack it\b/g, 'when they attack the hero'],
  [/You take half the damage it takes, and enemies that hit it take/g, "You take half the ally's damage. Enemies that hit the ally take"],
];
{ const _cd3 = cardDesc; cardDesc = function(c){ let out = _cd3.apply(this, arguments);
    try { const d = c && CARDS[c.key]; if(d && (d.allyTarget || /Any hero|the hero|ally/i.test(out))) for(const [a, b] of C3_HERO_PRON) out = out.replace(a, b); } catch(e){}
    return out; }; }
/* „Next Attack“-Buff: klares Waffen-Symbol (Schwert mit Glühen und Plus) statt Axt/Dreizack (sah aus wie ein Schirm) */
SVG.krnextIcon = KRI(`<defs><linearGradient id="krnBl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#cfd6e0"/><stop offset="1" stop-color="#8590a2"/></linearGradient></defs>
  <path d="M38 2 L34 11.5 L19.5 26 L14 20.5 L28.5 6Z" fill="#ff6a1a" opacity=".55" transform="translate(1.5 1.5)"/>
  <path d="M38 2 L34 11.5 L19.5 26 L14 20.5 L28.5 6Z" fill="url(#krnBl)" stroke="#141820" stroke-width="2" stroke-linejoin="round"/>
  <path d="M35.5 4.5 L17.5 22.5" stroke="#6a7486" stroke-width="1.4"/>
  <path d="M10 19.5 L20.5 30" stroke="#141820" stroke-width="7" stroke-linecap="round"/><path d="M10 19.5 L20.5 30" stroke="#f2c24a" stroke-width="4.2" stroke-linecap="round"/>
  <path d="M15.5 25 L8.5 32" stroke="#141820" stroke-width="6" stroke-linecap="round"/><path d="M15.5 25 L8.5 32" stroke="#b0302a" stroke-width="3.4" stroke-linecap="round"/>
  <circle cx="7" cy="33.5" r="3.4" fill="#f2c24a" stroke="#141820" stroke-width="1.8"/>
  <path d="M2.5 12 h11 M8 6.5 v11" stroke="#141820" stroke-width="6" stroke-linecap="round"/><path d="M2.5 12 h11 M8 6.5 v11" stroke="#ffd04a" stroke-width="3.6" stroke-linecap="round"/>`);
try { STATUS.krnext.iconFor = () => 'krnextIcon'; } catch(e){}
/* Dornenschaden: zählt für den Helden mit den Dornen (Stats „Thorns“) */
function c3ThornDmg(h, e, v){ const pa = S.actor; S.actor = h; S._thornDmg = 1; try { return dealDamage(e, v); } finally { S._thornDmg = 0; S.actor = pa; } }
/* Foil einheitlich: Wird die normale Foil-Version 1 Energie billiger, gilt das auch für Foil+ (statt anderer Foil-Boni) */
{ const _st3 = stats; stats = function(c){
    const s = _st3.apply(this, arguments);
    try { if(c && isFoil(c) && c.upgraded && !s.foilCost && !c._c3fb){
      const b = _st3.call(this, {...c, upgraded:false, _c3fb:1});
      if(b.foilCost){ const u = _st3.call(this, {...c, foil:false, gems:(c.gems || []).filter(g => g.type !== 'foilgem'), _c3fb:1}); if(u.cost > 0) return {...s, ...u, cost:u.cost - 1, foilCost:true}; } } } catch(e){}
    return s; }; }
/* Mehrzahl: „draw 2 card“ → „draw 2 cards“ */
{ const _cd4 = cardDesc; cardDesc = function(c){ let out = _cd4.apply(this, arguments);
    try { out = out.replace(/(\b(?:[2-9]|\d{2,})(?:<\/b>)?\s+(?:extra\s+|more\s+)?)card\b(?!s)/g, '$1cards'); } catch(e){} return out; }; }
/* Dream-Tooltip: Nightmare-Schwelle und -Schaden mit Dream Eater (20 / doppelt) */
try { STATUS.dream.tip = n => { const de = dreamEaterOn(), cap = dreamCap();
  return `Dream ${n}/${cap}: ${n >= 7 ? 'takes 25% more damage and deals 25% less' : n >= 4 ? 'deals 25% less damage' : 'harmless for now'}. At ${cap}: Nightmare – takes damage equal to ${de ? 40 : 20}% of its max HP (bosses ${de ? 20 : 10}%).`; }; } catch(e){}
/* ===== Buffs mehrfach spielen (30.11. abends): jede Kopie lohnt sich =====
   Zahlen-Buffs: Werte addieren sich (Status-Zahl). Stufen-/Schalter-Buffs (BUFF_LEVEL_KEYS): beste Stufe zählt, die Wirkung
   wird mit der Summe der Kopien multipliziert (normale Kopie 1, Foil-Kopie 1,5). Sonderfälle siehe C3_STACK. */
Object.assign(BUFF_LEVEL_KEYS, {sgPoly:'max', sgMagnum:'max', sgPlatinum:'max', sgGoat:'max', sgShowGo:'max', sgStagePres:'max', sgPrism:'max', sgSuperstar:'max',
  c3apex:'max', koSplash:'max', koTricked:'max', heartabyss:'max', sgLegends:'max', sgChart:'max'});
function c3Cps(u, k){ return u && u.status && u.status[k] ? Math.max(1, ((u.bcl && u.bcl[k]) || []).length || (u.bcopy && u.bcopy[k]) || 1) : 0; }   // Anzahl Kopien
{ const _ba = buffApply; buffApply = function(u, key, n, foil){
    const had = !!(u && u.status && u.status[key]);
    const r = _ba.apply(this, arguments);
    try { u.bcl = u.bcl || {}; if(!had || !u.bcl[key]) u.bcl[key] = []; u.bcl[key].push({n, foil:foil || 1}); } catch(e){}
    return r; }; }
bcp = function(u, key){
  if(!u || !u.status || !u.status[key]) return 0;
  if(!BUFF_LEVEL_KEYS[key]) return 1;                                     // Zahlen-Buffs: die Zahl selbst ist schon die Summe
  const L = u.bcl && u.bcl[key];
  if(L && L.length) return L.reduce((a, c) => a + (c.foil || 1), 0);
  return Math.max(1, (u.bcopy && u.bcopy[key]) || 1) * ((u.bfoil && u.bfoil[key]) || 1); };
/* Enduring Thorns: jede Kopie halbiert den Verlust (Upgrade zählt doppelt): 50 / 75 / 87,5 % … */
function c3EndKeep(h){ const L = (h.bcl && h.bcl.enduring) || [{n:h.status.enduring || 1}]; const k = L.reduce((a, c) => a + ((c.n || 1) >= 2 ? 2 : 1), 0); return 1 - Math.pow(0.5, k); }
try { STATUS.enduring.tip = (n, u) => `Enduring Thorns (buff): at the start of your turn you keep ${Math.round((u ? c3EndKeep(u) : (n >= 2 ? .75 : .5)) * 1000) / 10}% of your Thorns. Every extra copy halves the loss.`; } catch(e){}
/* Dream Eater: Nightmare-Schaden ×(1 + Kopien) */
function c3DEMult(){ let m = 0; for(const x of (S.heroes ? living() : [])) if(x.status.dreameater) m = Math.max(m, bcp(x, 'dreameater')); return m ? 1 + m : 1; }
/* Avatar of the Wild: automatische Auslösungen = Upgrade-Kopien + weitere Kopien */
function c3AvWildN(h){ const L = (h.bcl && h.bcl.avatarWild) || [{n:h.status.avatarWild || 1}]; return (L.some(c => (c.n || 1) >= 2) ? 1 : 0) + Math.max(0, L.length - 1); }
/* Magnum Opus: 5 Cheer je Kopie, mit einer Upgrade-Kopie alles */
function c3MagCarry(h){ const L = (h.bcl && h.bcl.sgMagnum) || [{n:h.status.sgMagnum || 1}]; return L.some(c => (c.n || 1) >= 2) ? Infinity : 5 * L.length; }
/* Legends Never Die: eine Rettung pro Kopie; jede Kopie behält ihre Stufe */
function c3LegUse(t){ const L = t.bcl && t.bcl.sgLegends && t.bcl.sgLegends.length ? t.bcl.sgLegends : [{n:t.status.sgLegends || 1}]; const i = L.findIndex(c => (c.n || 1) >= 2); const c = L.splice(i >= 0 ? i : 0, 1)[0];
  if(t.bcl) t.bcl.sgLegends = L; if(!L.length) delete t.status.sgLegends; else if(t.bcopy) t.bcopy.sgLegends = L.length; return (c.n || 1) >= 2; }
/* Schalter-Buffs ohne steigerbare Wirkung (G.O.A.T.): ist der Buff schon aktiv, zieht die Karte stattdessen 2 Karten */
const C3_BUFF_DUP_DRAW = new Set(['sgGoat']);
{ const _pc = playCard; playCard = async function(h, i, target){
    let dup = null; try { const c = h && h.hand && h.hand[i], d = c && CARDS[c.key]; if(d && d.buff && C3_BUFF_DUP_DRAW.has(d.buff.key)){ const rc = d.allyTarget && target ? (typeof target === 'object' ? (target.hero ? target : h) : (S.heroes[target] || h)) : h; if(rc.status[d.buff.key]) dup = h; } } catch(e){}
    const r = await _pc.apply(this, arguments);
    try { if(dup && !dup.dead) drawCards(dup, 2); } catch(e){}
    return r; }; }
{ const _cd5 = cardDesc; cardDesc = function(c){ let out = _cd5.apply(this, arguments);
    try { const d = c && CARDS[c.key]; if(d && d.buff && C3_BUFF_DUP_DRAW.has(d.buff.key)) out = out.replace(/(<b class="vanishkw">)/, 'If already active: draw <b>2</b> cards instead. $1'); } catch(e){} return out; }; }
/* Regel für neue Buffs: Schalter-Buffs (Status ohne Zahl, flag) sind automatisch Stufen-Buffs (beste Stufe × Kopien über bcp/c3Cps) */
try { for(const k in CARDS){ const b = CARDS[k].buff; if(b && STATUS[b.key] && STATUS[b.key].flag && !BUFF_LEVEL_KEYS[b.key]) BUFF_LEVEL_KEYS[b.key] = 'max'; } } catch(e){}

/* ---------- Edelsteine auf Karten mit direktem Schaden ohne Grundschaden (Devour Dreams, Grave Gas, Shieldstrike, Mic Drop …):
   Damage-Edelstein: +X auf jeden Schaden, den die Karte austeilt. Poison/Burn/Ice/Lightning/Bleed/Toxin/Mark/Dream/Vampire: wirken auf jeden dieser Treffer. ---------- */
const C3_DIRECT_CACHE = {};
function c3IsDirect(key){
  if(key in C3_DIRECT_CACHE) return C3_DIRECT_CACHE[key];
  C3_DIRECT_CACHE[key] = false;
  const d = CARDS[key]; if(!d || d.buff || d.dmg || d.dmgMin || d.token) return false;
  let t = ''; try { t = cardDesc({key, id:-9, gems:[]}).replace(/<[^>]+>/g, ''); } catch(e){ return false; }
  const hit = /\b(deal|deals|take|takes)\b[^.]*\bdamage\b|\d+ damage per\b/i.test(t);
  const no = /Trap\.|At the start of your next turn|After \d+ of your turns|[Nn]ext (Attack|attack|Counter Punch|Lightning|Back Attack|heal|Poison)|Attacks? (gain|deal)|Servants'|less damage|% more (Fire )?damage|Imprint|hits the target|[Ww]henever|Until your next turn|that hit|this round/.test(t);
  return C3_DIRECT_CACHE[key] = hit && !no;
}
const C3_NATIVE = {};
function c3GemNative(key, type){                                          // passt der Edelstein schon von sich aus (ohne Träger-Regel)?
  const id = key + '|' + type; if(id in C3_NATIVE) return C3_NATIVE[id];
  C3_NATIVE[id] = true;                                                     // Schutz: canSocket0 ruft stats → nicht rekursiv neu prüfen
  let r = ''; try { r = canSocket0({key, id:-9, gems:[], upgraded:false}, {type, tier:3}); } catch(e){ r = ''; }
  return C3_NATIVE[id] = !/^(Attacks only|No .* on this card)$/.test(r || '');
}
C3_CARRY_GEMS.push('vampire');
{ const _ok = c3CarryOk; c3CarryOk = function(c, g){
    if(_ok(c, g)) return true;
    return !!(g && c && (C3_CARRY_GEMS.includes(g.type) || g.type === 'damage') && c3IsDirect(c.key));
  }; }
/* Damage-Edelstein auf Verstärker-Karten: weitere Felder, die als Schaden gelten */
GEM_FLEX.dmg.fields.push('contract', 'fullPow', 'hymn', 'promise', 'rebirth', 'hotPow', 'feastPer', 'focus', 'lo50Next');
const C3_FLEX_CARD = {};
{ const _st4 = stats; stats = function(c){
    const s = _st4.apply(this, arguments);
    try { if(c && c.gems && c.gems.length){
      const d = CARDS[c.key], dir = c3IsDirect(c.key), F = C3_FLEX_CARD[c.key];
      if(F){ const n = c.gems.filter(g => g.type === 'damage').reduce((a, g) => a + g.tier * (g.fleeting ? FLEET_MULT : 1), 0); if(n){ s.ax = {...(s.ax || {})}; F.forEach(f => { if(s.ax[f] > 0) s.ax[f] += n; }); } }
      if(dir){
        const mv = c.gems.filter(g => (C3_CARRY_GEMS.includes(g.type) || g.type === 'damage') && !c3GemNative(c.key, g.type));
        if(mv.length){
          const s0 = _st4.call(this, {...c, gems:c.gems.filter(g => !mv.includes(g))}), P = {}, df = (a, b) => Math.max(0, (a || 0) - (b || 0));
          P.poison = df(s.poison, s0.poison); P.burn = df(s.burn, s0.burn); P.ice = df(s.ice, s0.ice); P.light = df(s.bonusRange, s0.bonusRange);
          P.bleed = df(s.kx && s.kx.bleed, s0.kx && s0.kx.bleed); P.mark = df(s.mark, s0.mark); P.dream = df(s.dream, s0.dream);
          P.dmg = mv.filter(g => g.type === 'damage').reduce((a, g) => a + g.tier * (g.fleeting ? FLEET_MULT : 1), 0);
          P.vamp = mv.filter(g => g.type === 'vampire').reduce((a, g) => a + (g.tier - 1) * (g.fleeting ? FLEET_MULT : 1), 0);
          for(const k of ['poison', 'burn', 'ice', 'mark', 'dream']) s[k] = s0[k]; s.bonusRange = s0.bonusRange; s.dmg = s0.dmg; s.leech = s0.leech; s.leechCap = s0.leechCap;
          if(s.kx) s.kx = {...s.kx, bleed:s0.kx && s0.kx.bleed || 0};
          s.carry = c3CrAdd(s.carry || null, P); s.carryDirect = true; } } } } catch(e){}
    return s; }; }
{ const _ck = c3CarryKind; c3CarryKind = function(s){ return s && s.carryDirect ? 'direct' : _ck(s); }; }
{ const _cl = c3CarryLine; c3CarryLine = function(s){
    const P = s.carry || {}; let line = '';
    const rest = {...P}; delete rest.dmg; delete rest.vamp;
    if(Object.values(rest).some(v => v)) line = _cl({...s, carry:rest});
    const ex = [P.dmg && `+${P.dmg} damage`, P.vamp && `heal ${P.vamp} HP (max 10 per card)`].filter(Boolean);
    if(ex.length) line = (line ? line + ' ' : '') + `Each hit: ${ex.join(', ')}.`;
    return line; }; }
{ const _dd2 = dealDamage; dealDamage = function(t, amount){
    try { const P = S._c3cc; if(P && P.dmg && !S._c3ccIn && t && !t.hero && amount > 0){ const a = [...arguments]; a[1] = amount + P.dmg; const r = _dd2.apply(this, a);
        if(P.vamp && S.actor && S.actor.hero){ P._v = P._v || 0; const x = Math.min(P.vamp, 10 - P._v); if(x > 0){ P._v += x; heal(S.actor, x); } } return r; }
      if(P && P.vamp && !S._c3ccIn && t && !t.hero && amount > 0 && S.actor && S.actor.hero){ const r = _dd2.apply(this, arguments); P._v = P._v || 0; const x = Math.min(P.vamp, 10 - P._v); if(x > 0){ P._v += x; heal(S.actor, x); } return r; } } catch(e){}
    return _dd2.apply(this, arguments); }; }
/* Weitere Karten für Damage-/Debuff-Edelsteine: Buffs mit Schadenszahl, Fallen, Imprints, Rüstungen */
GEM_FLEX.dmg.buffs.push('voidembrace', 'sgHaters', 'veteran', 'unrelent', 'endlessfury', 'soaked', 'ironGlad', 'hunterBuff', 'c3scent', 'sgRiot', 'awakening', 'toxmut');
GEM_FLEX.dmg.fields.push('tArmor', 'armShMin', 'armShMax', 'sgBlind', 'lnMin', 'lnMax', 'resF');
C3_CARRY_DIRECT.push('voidembrace', 'sgHaters');
Object.assign(C3_FLEX_CARD, {c3_tripwire:['c3n'], c3_springblade:['c3n'], c3_houseoftraps:['c3n'], c3_crows:['c3n']});
const C3_IMPRINT_DMG = ['edge', 'smart', 'master'];
{ const _ic = c3IsCarrier; c3IsCarrier = function(c){ return _ic(c) || !!(c && C3_FLEX_CARD[c.key]); }; }
{ const _ok2 = c3CarryOk; c3CarryOk = function(c, g){
    if(_ok2(c, g)) return true;
    const d = c && CARDS[c.key]; if(!g || !d) return false;
    if(g.type === 'damage' && (C3_FLEX_CARD[c.key] || (d.imprint && C3_IMPRINT_DMG.includes(d.imprint.type)))) return true;
    return false; }; }
{ const _st5 = stats; stats = function(c){
    const s = _st5.apply(this, arguments);
    try { const d = c && CARDS[c.key]; if(d && d.imprint && C3_IMPRINT_DMG.includes(d.imprint.type) && s.imprint && !c3GemNative(c.key, 'damage')){
      const n = (c.gems || []).filter(g => g.type === 'damage').reduce((a, g) => a + g.tier * (g.fleeting ? FLEET_MULT : 1), 0); if(n) s.imprint = {...s.imprint, n:s.imprint.n + n}; } } catch(e){}
    return s; }; }
/* Schaden über loseHP (z. B. „takes damage equal to its Poison“) trägt die Edelstein-Ladung genauso */
{ const _dd3 = dealDamage; dealDamage = function(){ const pv = S._c3inDD; S._c3inDD = true; try { return _dd3.apply(this, arguments); } finally { S._c3inDD = pv; } }; }
{ const _lh3 = loseHP; loseHP = function(t, amount, cls){
    try { const P = S._c3cc; if(P && !S._c3inDD && !S._c3ccIn && !S.dotTick && t && !t.hero && amount > 0){
      const a = [...arguments]; if(P.dmg) a[1] = amount + P.dmg; const r = _lh3.apply(this, a);
      if(P.vamp && S.actor && S.actor.hero){ P._v = P._v || 0; const x = Math.min(P.vamp, 10 - P._v); if(x > 0){ P._v += x; heal(S.actor, x); } }
      c3CarryHit(t, P); return r; } } catch(e){}
    return _lh3.apply(this, arguments); }; }

/* ---------- Lagerfeuer (30.11. abends): nach der Aktion automatisch fertig, dann gemütlich am Feuer warten ---------- */
const c3CampChosen = p => !!(p && (p.restDone || p.upgradeDone || p.unsocketDone));
function c3CampWait(){
  $('#gemScreen').classList.remove('show'); hideOverlay(); S.uiHero = null;
  const party = (S.party || []).map(id => S.heroes[id]).filter(Boolean), half = Math.ceil(party.length / 2);
  roomScreen.className = 'show shx cpx cpx-wait';
  if(!roomScreen.querySelector('.shx-bg[data-k="camp"]'))
    roomScreen.innerHTML = `<div class="shx-bg" data-k="camp">${CAMPBG()}</div><div class="cpx-scene"></div><div class="shx-ui"></div>`;
  const sc = roomScreen.querySelector('.cpx-scene'), pp = x => S.post[x.id] || {};
  const key = 'wait|' + party.map(x => x.id + x.hp + pp(x).campDone + pp(x).ready + pp(x).restDone + pp(x).upgradeDone + pp(x).unsocketDone).join();
  if(sc.dataset.k !== key){ sc.dataset.k = key;
    sc.innerHTML = `<div class="cpx-side l">${party.slice(0, half).reverse().map(x => campHeroHTML(x, false)).join('')}</div>${CAMP_FIRE()}<div class="cpx-side r">${party.slice(half).map(x => campHeroHTML(x, false)).join('')}</div>`; }
  const open = party.filter(x => S.post[x.id] && !S.post[x.id].ready && !S.post[x.id].campDone);
  const who = open.length ? `${waitNames(open.map(x => x.id))} ${waitVerb()} still at the fire` : 'Everyone is ready';
  const ui = roomScreen.querySelector('.shx-ui'), uk = who + '|' + open.length;
  if(ui.dataset.k !== uk){ ui.dataset.k = uk;
    ui.innerHTML = `<div class="shx-head"><div><div class="shx-kick">A moment of rest</div><h1>Campfire<small>enjoy the warmth</small></h1></div></div>
      <div class="cpx-chill"><div class="cpx-chill-in"><span class="cpx-ember"></span><b>${who}</b><span class="cpx-dots"><i></i><i></i><i></i></span></div>
      <small>The journey continues as soon as everyone is done.</small></div>`; }
}
{ const _pf = postFlow; postFlow = function(){
    try {
      if(!PREVIEW && S.phase === 'post' && S.post && !busy() && !menuOpen() && !document.querySelector('body > .gxl.gxup')){
        const P = S.party || [];
        for(const x of P){ const p = S.post[x];                                  // Aktion gewählt → automatisch fertig (kein „Leave“ mehr nötig)
          if(mine(x) && p && p.kind === 'camp' && !p.campDone && !p.ready && c3CampChosen(p) && p._c3cd !== S.room){ p._c3cd = S.room; if(S.postPick === x) S.postPick = null; dispatch({t:'campdone', h:x}); return; } }
        const mineP = P.filter(x => mine(x) && S.post[x]);
        if(mineP.length && mineP.every(x => S.post[x].kind === 'camp' && (S.post[x].ready || S.post[x].campDone))){
          for(const x of mineP){ const p = S.post[x]; if(!p.ready && !p.readySent){ p.readySent = true; dispatch({t:'ready', h:x}); } }
          if(S.phase === 'post') return c3CampWait();
          return;
        }
      }
    } catch(e){ console.error(e); }
    return _pf.apply(this, arguments);
}; }
/* Lagerfeuer: Status der Mitspieler live nachziehen (Gast bekam Änderungen sonst erst beim nächsten Bildaufbau) */
setInterval(() => { try {
  if(PREVIEW || S.phase !== 'post' || !roomScreen.classList.contains('cpx') || !roomScreen.classList.contains('show') || busy() || menuOpen()) return;
  if(roomScreen.classList.contains('cpx-wait')) return c3CampWait();
  roomScreen.querySelectorAll('.cpx-scene .cpx-hero[data-hid]').forEach(el => { const x = S.heroes[el.dataset.hid]; if(!x) return;
    const d = document.createElement('div'); d.innerHTML = campHeroHTML(x, el.classList.contains('cur'));
    const nt = d.querySelector('.cpx-tag'), ot = el.querySelector('.cpx-tag'); if(nt && ot && nt.innerHTML !== ot.innerHTML) ot.innerHTML = nt.innerHTML; });
} catch(e){} }, 500);

/* ===================== 30.11. spät ===================== */
/* Mehrtreffer-Überlauf: nächster lebender Gegner dahinter, sonst davor */
function c3NextTgt(d, AL){
  AL = AL || alive(); if(!AL.length) return null; if(!d) return pick(AL);
  const i = S.enemies.indexOf(d); if(i < 0) return pick(AL);
  for(let j = i + 1; j < S.enemies.length; j++) if(!S.enemies[j].dead && AL.includes(S.enemies[j])) return S.enemies[j];
  for(let j = i - 1; j >= 0; j--) if(!S.enemies[j].dead && AL.includes(S.enemies[j])) return S.enemies[j];
  return pick(AL);
}

/* Boss-Ketten: erreicht ein Angriff eine Kette, stoppt der GESAMTE restliche Schaden dieser Karte dort.
   Danach bekommt der Boss 20 % seiner Max-HP als Block (bei jeder Kette). */
let C3_ACT = 0, C3_ACTN = 0;
let c3ActNow = () => C3_ACT || null;
function c3BossShield(t){ const n = Math.round(t.maxHp * (t.bsShield || 0.2)); t.block = (t.block || 0) + n; if(!PREVIEW){ updateUnit(t); try { retrigger(t.el, 'blockup'); } catch(e){} try { AUDIO.sfx('block'); } catch(e){} } }
{ const wrap = fn => function(t, amount){
    if(!t || t.hero || !c3BossThr(t)) return fn.apply(this, arguments);
    const act = c3ActNow();
    if(act && t._bsLockAct === act){                                   /* 19.12. (Nutzer): nach dem HP-Lock machen die restlichen Treffer derselben Aktion 0 Schaden (auch Counter Punch, Mehrfachtreffer) */
      const hp = t.hp, bl = t.block, ag = t.status && t.status.aegis;
      const r = fn.call(this, t, 0, ...[].slice.call(arguments, 2));
      t.hp = hp; t.block = bl; if(ag) t.status.aegis = ag; return 0 * (r || 0);
    }
    const cap = c3BossCapHp(t);
    const r = fn.apply(this, arguments);
    if(cap != null && !t.dead && t.hp <= cap){                          // Kette erreicht
      if(act) t._bsLockAct = act;
      try { if(!BOSS_PHASES[t.key === 'b_khepri' ? 'khepri' : t.key]){ const cl = c3BossCleanse(t); if(cl.gone.length && !PREVIEW){ floatText(t, 'Cleansed!', 'heal-f'); updateUnit(t); } } } catch(x){ console.error('boss cleanse', x); }   // Bosse mit Phasen reinigt checkBossPhase; reine HP-Lock-Bosse hier
      if(act && C3_ACT === act) t._bsShieldPend = (t._bsShieldPend || 0) + 1; else c3BossShield(t);
    }
    return r; };
  dealDamage = wrap(dealDamage); loseHP = wrap(loseHP); }
function c3ActEnd(id){
  for(const e of S.enemies || []) if(e._bsLockAct === id){ delete e._bsLockAct; const n = e._bsShieldPend || 0; delete e._bsShieldPend; if(!e.dead) for(let k = 0; k < n; k++) c3BossShield(e); }
}
{ const _pc = playCard; playCard = async function(){
    const outer = !C3_ACT; if(outer) C3_ACT = ++C3_ACTN;
    const id = C3_ACT;
    try { return await _pc.apply(this, arguments); }
    finally { if(outer){ C3_ACT = 0; c3ActEnd(id); } } }; }

/* Tidecaller: Schaden-Buffs (Might, Star Power …) wirken zu 50 % auf jeden Diener-Treffer */
function c3SvBuff(h){ if(!h || h.spec !== 'tidecaller') return 0; const st = h.status || {};
  let b = (st.might || 0); try { b += sgStarBonus(h) || 0; } catch(e){}
  return Math.floor(b / 2); }
{ const _sv = svHit; svHit = function(h, sv, e, dmg){ const b = dmg > 0 ? c3SvBuff(h) : 0; return _sv.call(this, h, sv, e, dmg + b); }; }
try { const sp = SPECS.eldritch.find(x => x.id === 'tidecaller'); if(sp && !/50%/.test(sp.passive)) sp.passive += '<br>Damage buffs on you (Might, Star Power …) also boost every Servant hit by 50% of their value (rounded down).'; } catch(e){}

/* Beschwören: Portal am neuen Platz, Gegner rücken weich zur Seite */
{ const _sm = summonMinion; summonMinion = async function(leader, kind){
    if(PREVIEW || gxOff() || FASTFWD) return _sm.apply(this, arguments);
    const side = document.getElementById('enemySide'); if(!side) return _sm.apply(this, arguments);
    const kids0 = [...side.children], off0 = new Map(kids0.map(x => [x, x.offsetLeft])), z0 = parseFloat(side.style.scale) || 1;
    const p = _sm.apply(this, arguments);                                    // fügt synchron ein, wartet dann
    const nu = [...side.children].find(x => !off0.has(x));
    if(!nu) return p;
    nu.classList.remove('summoned');
    try { fitEnemySide(); } catch(e){}
    const z1 = parseFloat(side.style.scale) || 1, D = 620, EZ = 'cubic-bezier(.33,.9,.32,1)';
    if(Math.abs(z1 - z0) > .001) side.animate([{scale:String(z0)}, {scale:String(z1)}], {duration:D, easing:EZ});
    for(const x of kids0){ if(!x.isConnected) continue; const dx = off0.get(x) - x.offsetLeft; if(Math.abs(dx) < 1) continue;
      x.animate([{translate:`${dx}px 0`}, {translate:'0 0'}], {duration:D, easing:EZ}); }
    const col = (C3_BOSS_COL[leader && leader.key] || ['#b47cff'])[0];
    const sp = nu.querySelector('.sprite');
    const pt = document.createElement('div'); pt.className = 'c3sum'; pt.style.setProperty('--c', col);
    pt.innerHTML = `<div class="c3sum-glow"></div><svg class="c3sum-ring" viewBox="0 0 120 40"><ellipse cx="60" cy="20" rx="56" ry="17" fill="none" stroke="${col}" stroke-width="2.4" stroke-dasharray="7 5"/><ellipse cx="60" cy="20" rx="42" ry="12" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.2" stroke-dasharray="2 6"/></svg>`;
    (sp || nu).appendChild(pt);
    pt.animate([{transform:'translateX(-50%) scale(0,.2)', opacity:0}, {transform:'translateX(-50%) scale(1.1,1)', opacity:1, offset:.18}, {transform:'translateX(-50%) scale(1,1)', opacity:1, offset:.75}, {transform:'translateX(-50%) scale(.2,.15)', opacity:0}], {duration:1250, easing:'ease-out', fill:'forwards'});
    setTimeout(() => pt.remove(), 1300);
    const svg = sp && sp.querySelector(':scope > svg');
    if(svg){ const hh = svg.getBoundingClientRect().height / (parseFloat(side.style.scale) || 1) || 120;   // steigt aus dem Portal: was unter dem Boden ist, bleibt verborgen
      svg.animate([{clipPath:`inset(-60% -60% ${hh}px -60%)`, transform:`translateY(${hh}px)`, filter:`brightness(2.2) drop-shadow(0 0 14px ${col})`},
        {clipPath:`inset(-60% -60% ${hh * .12}px -60%)`, transform:`translateY(${hh * .12}px)`, filter:`brightness(1.5) drop-shadow(0 0 10px ${col})`, offset:.7},
        {clipPath:'inset(-60% -60% 0px -60%)', transform:'translateY(0)', filter:'none'}], {duration:820, delay:200, easing:'cubic-bezier(.3,.75,.35,1)', fill:'backwards'}); }
    [...nu.children].filter(x => x !== sp).forEach(x => x.animate([{opacity:0}, {opacity:1}], {duration:320, delay:600, fill:'backwards'}));
    if(leader && leader.el){ const ls = leader.el.querySelector('.sprite'); if(ls) ls.animate([{filter:'none'}, {filter:`brightness(1.5) drop-shadow(0 0 12px ${col})`, offset:.35}, {filter:'none'}], {duration:700}); }
    setTimeout(() => { try { const r = (sp || nu).getBoundingClientRect(); krSpark(r.left + r.width / 2, r.bottom - 8, [col, '#ffffff', col], 14, {spread:1.2, dir:-Math.PI / 2, dist:70, sz:2.6, grav:-2, dur:900}); } catch(e){} }, 220);
    try { AUDIO.sfx('whoosh', {d:.5, v:.16}); } catch(e){}
    await p; await sleep(650);
  }; }
/* 30.11. nachts */
/* Requiem: jede Kopie über den Radius-Edelstein rettet einen weiteren Helden */
{ const _pc = playCard; playCard = async function(h, i){
    const c = h && h.hand && h.hand[i]; let s = null; try { s = c ? stats(c) : null; } catch(e){}
    const r = await _pc.apply(this, arguments);
    try { if(s && s.ax && s.ax.sgRequiem && S.sgRequiem && S.sgRequiem.round === S.round) S.sgRequiem.left = 1 + (s.extra || 0); } catch(e){}
    return r; }; }
{ const _ss = sgSave; sgSave = function(t){
    const R = S.sgRequiem, keep = R && R.round === S.round && (R.left || 1) > 1 && t && t.hero && t.hp <= 0 && !t.dead ? {...R, left:R.left - 1} : null;
    const r = _ss.apply(this, arguments);
    if(keep && !S.sgRequiem && t.hp > 0) S.sgRequiem = keep;              // noch eine Rettung übrig
    return r; }; }
/* Sandsturm-Affix: Diener-Treffer können auch verfehlen (Diener greifen immer im Namen ihres Helden an) */
{ const _sv2 = svHit; svHit = function(h){ const a = S.actor; if(!a) S.actor = h; try { return _sv2.apply(this, arguments); } finally { S.actor = a; } }; }
/* Fling: zählt alle Treffer des Dieners (The Sleeping One: 2 Treffer) */
{ const _fl = flingServant; flingServant = function(h, sv, mult, enemy){ const n = (SERVANTS[sv.key] || {}).hits || 1; return _fl.call(this, h, sv, mult * n, enemy); }; }
/* Boss-Ketten bei DoTs: erreicht Gift/Brand/Blutung eine Kette, bleibt in dieser Runde jeder weitere DoT-Schaden dort stehen */
{ const _now = c3ActNow; c3ActNow = () => _now() || (S.dotTick ? 'dot' + S.round : null); }
try { const _rt = CARDS.sgrequiem.txt; CARDS.sgrequiem.txt = function(s, x, b){ const L = _rt.apply(this, arguments); const n = 1 + ((s && s.extra) || 0);
    return n > 1 ? L.map(t => t.replace('The next hero who would die this round survives', `The next ${n} heroes who would die this round survive`).replace(' survives with 1 HP and heals', ' survive with 1 HP and heal').replace('survive with 1 HP and heals', 'survive with 1 HP and heal')) : L; }; } catch(e){}
/* Golem-Verbündeter: Karten mit „ALL heroes“-Block/-Heilung erreichen ihn auch; ohne gewählte Karte ist er kein Hand-Ansicht-Ziel */
{ const _pc = playCard; playCard = async function(h, i){
    const c = h && h.hand && h.hand[i]; let s = null; try { s = c ? stats(c) : null; } catch(e){}
    const r = await _pc.apply(this, arguments);
    try { const g = allyGolem(); if(g && s && !g.dead){ const n = s.repeats || 1;
      if(s.blockAll > 0) for(let k = 0; k < n; k++) gainBlock(g, s.blockAll, true);
      if(s.healAll > 0) for(let k = 0; k < n; k++) heal(g, s.healAll);
      updateUnit(g); } } catch(e){}
    return r; }; }
{ const _ohc = onHeroClick; onHeroClick = function(t){ if(t && t.ally && S.selKind !== 'hero') return; return _ohc.apply(this, arguments); }; }
/* Arcane Focus: Buff in der Statusleiste (Wert = Bonus auf die nächste Attacke/Skill) */
SVG.arcaneFocusIcon = `<svg width="18" height="18" viewBox="0 0 54 54"><circle cx="27" cy="27" r="20" fill="#2a1a5a" stroke="#9ac8ff" stroke-width="3"/><circle cx="27" cy="27" r="11" fill="none" stroke="#e0b8ff" stroke-width="2.6"/><circle cx="27" cy="27" r="4" fill="#fff4c0"/><path d="M27 3 V13 M27 41 V51 M3 27 H13 M41 27 H51" stroke="#9ac8ff" stroke-width="3" stroke-linecap="round"/></svg>`;
STATUS.arcaneFocus = {icon:'arcaneFocusIcon', tip:n => `Arcane Focus: your next Attack or Skill gains +${n} to its main effect (damage, Block or healing). With several hits or heals, only the first one gets it.`};
try { STATUS_LABEL.arcaneFocus = 'Arcane Focus'; } catch(e){}
try { RADIUS_NO_KEYS.add('arcaneFocus'); } catch(e){}
{ const _uuF = updateUnit; updateUnit = function(u){ try { if(!PREVIEW && u && u.hero && u.status){ const f = u.m2 && u.m2.focus || 0; if(f > 0) u.status.arcaneFocus = f; else delete u.status.arcaneFocus; } } catch(e){} return _uuF.apply(this, arguments); }; }
/* Eternal Cycle: jede Auslösung spielt die Spiritkarte wirklich (gratis) – Wolf-Passiv, Might, Heil-/Block-Buffs, Spirit Wolf usw. wirken wie beim Ausspielen von Hand */
{ const _st5 = stats; stats = function(c){ const s = _st5.apply(this, arguments);
    try { if(c && c._cyUp){ const k = c.key; if(k === 'sp_wolf') s.dmg = 3; if(k === 'sp_bear') s.block = 3; if(k === 'sp_deer') s.heal = 5; if(k === 'sp_spider') s.poison = 5; } } catch(e){}
    return s; }; }
{ const _sfx = m2SpiritFx; m2SpiritFx = async function(h, k, times, up, real){
    if(!real || !M2_SPIRITS[k]) return _sfx.apply(this, arguments);
    const used = new Map(), fewest = L => { const m = Math.min(...L.map(u => used.get(u) || 0)); return L.filter(u => (used.get(u) || 0) === m); };
    for(let i = 0; i < times && !h.dead; i++){
      if(i){ await sleep(PREVIEW || FASTFWD ? 0 : 330); if(h.dead) break; }
      let t = null;
      if(k === 'wolf' || k === 'spider'){ const L = alive(); if(!L.length) break; const C = fewest(L);
        if(k === 'wolf'){ const m0 = Math.min(...C.map(e => e.status.weak || 0)); t = C.filter(x => (x.status.weak || 0) === m0).sort((a, b) => m2IntentDmg(b) - m2IntentDmg(a))[0]; }
        else t = C.slice().sort((a, b) => b.hp - a.hp)[0]; }
      if(k === 'bear'){ const C = fewest(living()); t = C.slice().sort((a, b) => incomingFor(b) - incomingFor(a))[0] || h; }
      if(k === 'deer') t = living().slice().sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0] || h;
      if(t) used.set(t, (used.get(t) || 0) + 1);
      try { m2SpiritFlash(h, k); } catch(e){}
      const c = newCard(M2_SPIRITS[k].card); if(up) c._cyUp = true;
      h.hand.push(c); await playCard(h, h.hand.indexOf(c), t);
    }
    if(up && k === 'raven' && !h.dead){ h.energy = Math.min(MAX_SAVED_ENERGY, h.energy + 1); if(!PREVIEW){ floatText(h, '+1 Energy', 'blk'); updateUnit(h); } }
  }; }
/* Raben-Passiv: die WIRKLICH gezogene Karte erscheint beim Raben, wird groß in der Mitte gezeigt und fliegt dann genau an ihren Platz in der Hand
   (die Handkarte bleibt so lange unsichtbar, auch wenn die Hand zwischendurch neu aufgebaut wird) */
let C3_RAVEN_HIDE = null;
const c3HandEl = id => [...document.querySelectorAll('#hand .card')].find(el => el._card && el._card.id === id) || null;
{ const _rh = renderHand; renderHand = function(){ const r = _rh.apply(this, arguments);
    try { if(C3_RAVEN_HIDE != null){ const el = c3HandEl(C3_RAVEN_HIDE); if(el) el.style.visibility = 'hidden'; } } catch(e){} return r; }; }
{ const _rc = m2RavenCard; m2RavenCard = function(h, card){
    if(!card || PREVIEW || FASTFWD || gxOff()) return card ? undefined : _rc.apply(this, arguments);
    const own = mine(h.id) && S.active === h.id;
    if(own){ C3_RAVEN_HIDE = card.id; const el0 = c3HandEl(card.id); if(el0) el0.style.visibility = 'hidden'; }
    const done = () => { if(C3_RAVEN_HIDE === card.id) C3_RAVEN_HIDE = null; const el = c3HandEl(card.id); if(el) el.style.visibility = ''; };
    setTimeout(() => { try {
      if(!h.el || !h.el.isConnected){ done(); return; }
      const src = (h.el.querySelector('.m2spirit') || h.el).getBoundingClientRect(), x0 = src.left + src.width / 2, y0 = src.top + src.height / 2;
      const xm = innerWidth / 2, ym = innerHeight * .42;
      const w = document.createElement('div'); w.className = 'm2rbig'; w.appendChild(makeCard(card)); document.body.appendChild(w);
      w.style.transform = `translate(${xm}px,${ym}px) translate(-50%,-50%)`; const base = w.getBoundingClientRect();   // Grundgröße der Karte
      const T = (x, y, s, r = 0) => `translate(${x}px,${y}px) translate(-50%,-50%) rotate(${r}deg) scale(${s})`;
      const a1 = w.animate([{transform:T(x0, y0, .18, -25), opacity:0}, {transform:T(xm, ym - 10, 1.3, 3), opacity:1, offset:.7}, {transform:T(xm, ym, 1.25, 0), opacity:1}], {duration:620, easing:'cubic-bezier(.2,.8,.3,1)', fill:'forwards'});
      for(let i = 0; i < 5; i++){ const f = document.createElement('div'); f.className = 'm2rfeather'; document.body.appendChild(f);
        f.animate([{transform:`translate(${xm + (i - 2) * 26}px,${ym}px) rotate(${i * 50}deg)`, opacity:0}, {transform:`translate(${xm + (i - 2) * 44}px,${ym - 20}px) rotate(${i * 50 + 30}deg)`, opacity:.9, offset:.3}, {transform:`translate(${xm + (i - 2) * 80}px,${ym + 110 + i * 12}px) rotate(${i * 50 + 170}deg)`, opacity:0}], {duration:1400 + i * 120, delay:380, easing:'ease-out', fill:'forwards'}); setTimeout(() => f.remove(), 2100); }
      a1.finished.then(() => new Promise(r => setTimeout(r, 650))).then(() => {
        const tgt = own ? c3HandEl(card.id) : null;
        let end;
        if(tgt){ const r = tgt.getBoundingClientRect(); let ang = 0;
          try { const m = new DOMMatrix(getComputedStyle(tgt).transform); ang = Math.atan2(m.b, m.a) * 180 / Math.PI; } catch(e){}
          const sc = (tgt.offsetWidth ? tgt.offsetWidth * (r.width / Math.max(1, Math.abs(Math.cos(ang * Math.PI / 180)) * tgt.offsetWidth + Math.abs(Math.sin(ang * Math.PI / 180)) * tgt.offsetHeight)) : r.width) / base.width;
          end = {transform:T(r.left + r.width / 2, r.top + r.height / 2, sc, ang), opacity:1}; }
        else end = {transform:T(xm, ym - 40, 1.1, 0), opacity:0};
        const a2 = w.animate([{transform:T(xm, ym, 1.25, 0), opacity:1}, end], {duration:520, easing:'cubic-bezier(.45,0,.25,1)', fill:'forwards'});
        a2.finished.then(() => { done(); w.remove(); });
      }).catch(() => { done(); w.remove(); });
    } catch(e){ done(); } }, 380);
  }; }
/* ---------- Koop-Desync-Bericht ---------- */
const C3_RING = {};
{ const _nh = noteHash; noteHash = function(a){ const r = _nh.apply(this, arguments);
    try { const q = SEQ_OF.get(a); if(q){ C3_RING[q] = {a:JSON.stringify(a).slice(0, 240), s:stateStr(), h:STATE_HASH[q]}; delete C3_RING[q - 30]; } } catch(e){}
    return r; }; }
function c3DsSave(rep){ try { localStorage.setItem('abyssDesync', JSON.stringify(rep)); } catch(e){} }
function c3DsReport(q, hostHash){                                         // Gast: Abweichung erkannt
  const rep = {when:new Date().toISOString(), side:'guest', me:NET.me, q, hostHash, mine:STATE_HASH[q], ring:C3_RING};
  c3DsSave(rep); NET.dsLogged = q; c3DsLog('guest', q, hostHash);
  try { NET.g && NET.g.emit('dsrep', {me:NET.me, name:myName(), q, hostHash, ring:C3_RING}).catch(() => {}); } catch(e){}
  try { c3SyncDlg(q); } catch(e){}
}
/* 05.12.: bei jedem Sync-Fehler schreibt jeder Client seinen stateHash-Verlauf ins Protokoll (Save log) */
function c3DsLog(side, q, other){
  try {
    alog(`sync error (${side}) at action ${q}${other ? ', host hash ' + other + ', mine ' + (STATE_HASH[q] || '-') : ''}, room ${S.room || 0}, round ${S.round || 0}`);
    const ks = Object.keys(C3_RING).map(Number).sort((a, b) => a - b).slice(-12);
    for(const k of ks){ const r = C3_RING[k]; let t = '?'; try { t = JSON.parse(r.a).t; } catch(e){ t = String(r.a).slice(0, 30); }
      alog(`  #${k} ${t} hash ${r.h} ${String(r.a).slice(0, 110)}`); }
    if(ks.length) alog(`  state ${String(C3_RING[ks[ks.length - 1]].s).slice(0, 280)}`);
    alogSave();
  } catch(e){}
}
function c3DsGot(d, peer){                                                // Host: Bericht eines Gasts
  if(!d || !d.ring) return;
  c3DsSave({when:new Date().toISOString(), side:'host', q:d.q, from:d.name || d.me, guest:d.ring, host:C3_RING, round:S.round, room:S.room});
  c3DsLog('host, reported by ' + (d.name || 'a guest'), d.q);
  try { NET.g && NET.g.emit('dslog', {q:d.q}).catch(() => {}); } catch(e){}
  toast('A sync problem was recorded – Menu → Players → “Copy sync report”.');
}
{ const _rpp = renderPlayersPage; renderPlayersPage = function(){ const r = _rpp.apply(this, arguments);
    try { const rep = localStorage.getItem('abyssDesync'); const box = $('#mPlayersBody');
      if(rep && box && !box.querySelector('#mpDsr')){
        box.insertAdjacentHTML('beforeend', `<div class="mrow"><button class="mbtn" id="mpDsr">Copy sync report</button></div><textarea id="mpDsrT" readonly style="display:none;width:100%;height:90px;font-size:10px"></textarea>`);
        box.querySelector('#mpDsr').onclick = async () => { const t = box.querySelector('#mpDsrT'); t.value = rep; t.style.display = 'block'; t.select();
          let ok = false; try { await navigator.clipboard.writeText(rep); ok = true; } catch(e){ try { ok = document.execCommand('copy'); } catch(e2){} }
          box.querySelector('#mpDsr').textContent = ok ? 'Copied – paste it to Claude' : 'Select the text below and copy it'; };
        box.querySelector('#mpDsr').insertAdjacentHTML('afterend', ' <button class="mbtn" id="mpDsrLog" onclick="alogExport()">Save log</button>');
      } } catch(e){}
    return r; }; }
/* Regrowth: ausstehende Heilung als Status sichtbar (mehrere Regrowths addieren sich) */
SVG.regrowHealIcon = `<svg width="18" height="18" viewBox="0 0 54 54"><circle cx="27" cy="27" r="22" fill="#1e4a2a" stroke="#7affa8" stroke-width="3"/><path d="M27 44 V22" stroke="#c8f0a0" stroke-width="3.5" stroke-linecap="round"/><path d="M27 30 Q16 30 14 18 Q25 18 27 30Z M27 25 Q38 25 40 13 Q29 13 27 25Z" fill="#7affa8"/></svg>`;
STATUS.regrowHeal = {icon:'regrowHealIcon', tip:n => `Regrowth: heals ${n} HP at the end of your next turn.`};
try { STATUS_LABEL.regrowHeal = 'Regrowth'; RADIUS_NO_KEYS.add('regrowHeal'); } catch(e){}
{ const _uuR = updateUnit; updateUnit = function(u){ try { if(!PREVIEW && u && u.hero && u.status){ const n = (u.m2later || []).reduce((a, q) => a + (q.n || 0), 0); if(n > 0) u.status.regrowHeal = n; else delete u.status.regrowHeal; } } catch(e){} return _uuR.apply(this, arguments); }; }

/* Tote/geflohene Gegner belegen nach ihrer Todesanimation keinen Platz mehr (sonst wuchs die Reihe mit jedem
   Beschwören, die Seite schrumpfte und der Beschwörer rutschte nach hinten). Rein optisch, kein Spielzustand. */
const c3IsGone = el => el.classList.contains('dead') || el.classList.contains('fled');
function c3FitLoop(ms){ const t1 = performance.now() + ms; const tick = () => { try { fitEnemySide(); } catch(e){} if(performance.now() < t1) requestAnimationFrame(tick); }; requestAnimationFrame(tick); }
function c3Collapse(el, delay){
  const side = el.parentElement; if(!side || side.id !== 'enemySide' || el._c3col || el.classList.contains('c3gone')) return;
  el._c3col = setTimeout(() => {
    el._c3col = 0;
    if(!el.isConnected || el.parentElement !== side || !c3IsGone(el) || el.classList.contains('c3gone')) return;
    if(side.classList.contains('joined') || !alive().length) return;      // zusammengesetzte Bosse / Sieg: Szene ruhig lassen
    if(PREVIEW || FASTFWD || gxOff() || document.hidden){ el.classList.add('c3gone'); try { fitEnemySide(); } catch(e){} return; }
    const gap = parseFloat(getComputedStyle(side).columnGap) || 0, w = el.offsetWidth, D = 480;
    const a = el.animate([{width:w + 'px', minWidth:'0px', marginRight:'0px'}, {width:'0px', minWidth:'0px', marginRight:-gap + 'px'}], {duration:D, easing:'cubic-bezier(.4,0,.2,1)', fill:'forwards'});
    el._c3anim = a; c3FitLoop(D + 60);
    a.finished.then(() => { if(el._c3anim !== a) return; el._c3anim = null; if(c3IsGone(el)) el.classList.add('c3gone'); a.cancel(); try { fitEnemySide(); } catch(e){} }, () => {});
  }, delay == null ? 700 : delay);                                                                 // .dead/.fled blenden in 0,6 s aus
}
function c3Restore(el){
  if(el._c3col){ clearTimeout(el._c3col); el._c3col = 0; }
  const a = el._c3anim; if(a){ el._c3anim = null; a.cancel(); }
  if(!el.classList.contains('c3gone')) return;
  el.classList.remove('c3gone');                                           // wiederbelebt: weich zurück in die Reihe
  const side = el.parentElement, gap = side ? parseFloat(getComputedStyle(side).columnGap) || 0 : 0, w = el.offsetWidth;
  if(!(PREVIEW || FASTFWD || gxOff())){ el.animate([{width:'0px', minWidth:'0px', marginRight:-gap + 'px'}, {width:w + 'px', minWidth:'0px', marginRight:'0px'}], {duration:420, easing:'cubic-bezier(.4,0,.2,1)'}); c3FitLoop(480); }
  else try { fitEnemySide(); } catch(e){}
}
{ const _fes = fitEnemySide; fitEnemySide = function(){                 // nur sichtbare, nicht weggeklappte Einheiten zählen
    const side = document.getElementById('enemySide'); if(!side || PREVIEW) return;
    [...side.children].forEach(x => { if(x.classList.contains('c3gone') && !c3IsGone(x)) c3Restore(x); });
    return _fes.apply(this, arguments); }; }
setTimeout(() => { const side = document.getElementById('enemySide'); if(!side) return;
  new MutationObserver(ms => { for(const m of ms){ const t = m.target; if(t.parentElement !== side || !t.classList || !t.classList.contains('unit')) continue;
      if(c3IsGone(t)) c3Collapse(t); else if(t._c3col || t._c3anim || t.classList.contains('c3gone')) c3Restore(t); } })
    .observe(side, {attributes:true, attributeFilter:['class'], subtree:true});
  new MutationObserver(() => requestAnimationFrame(() => { try { fitEnemySide(); } catch(e){} })).observe(side, {childList:true}); }, 0);
