/* ===== 18.12. Nightmare: 7 neue Affixe (Frenzied, Disruptive, Plated, Splitting, Hunting, Withering, Siphoning).
   Daten stehen in NM_AFX_D (nightmare.js), Symbole in nm_afx_icons.js, Aura in nm_aura.js. Hier nur Zuteilungsregeln und Wirkung.
   Determinismus: nur Zustand im Gegner/Helden (e.nmSt, h.nmDis, c.nmDis), Zufall nur ueber rng() in Aktionen/Rundenablauf. ===== */
(function(){
const has = (e, id) => typeof nmHas === 'function' && nmHas(e, id);
const pct = (n, p) => Math.max(1, Math.round(n * p / 100));
const SINGLE = new Set(['normal', 'pierce', 'splash']);                       // Angriffsarten, die Hunting auf die Beute lenkt
const typeOf = it => (it && (atkOf(it) || 'normal')) || 'normal';
/* 22.12. (Nutzer): Gibt eine Mechanik des Gegners das Ziel vor (Tremor, Strings, Griff, Markierung ...), lenkt Hunting diesen Angriff nicht um und verstaerkt ihn nicht. */
const markedHero = k => living().some(h => h.status && h.status[k] > 0);
const HUNT_MARK = {smith:'thief', wolf:'prey', poach:'quarry'};                // Event-Gegner, wie markKey in eventfoes2.js
const fixedTgt = (e, it) => {
  if(!e || !it) return false;
  const ev = e.elv || {}, up = id => !!(id && S.heroes[id] && !S.heroes[id].dead), x = it.elx;
  if(x === 'tangle' || x === 'punch') return !!(it.tg && it.tg.some(up));       // Marionettist, Conductor: Ziele stehen in der Absicht
  if(x === 'devour') return up(ev.tremor);                                      // Colossal Sandworm
  if(x === 'crush') return !!(ev.grip && up(ev.grip.h));                        // Bramble Golem
  if(x === 'harvest') return markedHero('bloodroot');                           // Bloodbloom
  if(x === 'crossfire') return S.enemies.some(o => o !== e && !o.dead && (o.elk === 'tick' || o.elk === 'tock'));   // Tick & Tock treffen denselben Helden
  if(e.elk === 'phantomduel') return !(e.status && e.status.intangible) && living().some(h => ((ev.dmgBy || {})[S.round + ':' + h.id] || 0) > 0);   // Challenge
  if(e.key === 'b_sprout' && e.summoner) return markedHero('bloodroot') && S.enemies.some(o => o.id === e.summoner && o.elk === 'bloodbloom');
  return !!(e.efk && HUNT_MARK[e.efk] && markedHero(HUNT_MARK[e.efk])); };
const hunts = (e, it) => has(e, 'hunting') && SINGLE.has(typeOf(it)) && !fixedTgt(e, it);

/* ---------- Zuteilung ---------- */
const nmSplitOk = e => { const k = String(e.key || ''); const p = e.passive || {};
  return k.startsWith('b_') && !!BT[k.slice(2)] && !e.boss && !e.elite && !e.group && !e.minion && !e.summoner && !e.echo && !p.regrow && !p.hpReassemble && !/burrower/.test(k) && k !== 'b_slimeking'; };
{ const _el = nmEligible; nmEligible = function(e, id, list, o){
    if(!_el.apply(this, arguments)) return false;
    if(id === 'splitting') return nmSplitOk(e);
    if(id === 'hunting') return living().length >= 2;
    return true; }; }
/* Hunting: Beute = Held mit den wenigsten HP beim Kampfaufbau (bei Gleichstand der vorderste) */
const nmLowest = () => { const L = formationLiving(); let b = null; for(const h of L) if(!b || h.hp < b.hp) b = h; return b; };
function nmHunted(e){
  if(!has(e, 'hunting')) return null;
  const id = e.nmSt && e.nmSt.hunt, h = id && S.heroes[id];
  return h && !h.dead ? h : nmLowest();                                        // Beute tot: der aktuell schwaechste (wird zu Rundenbeginn fest gespeichert)
}
window.nmHunted = nmHunted;
const nmHuntFix = () => { for(const e of alive()) if(has(e, 'hunting')){ const h = nmHunted(e); e.nmSt = e.nmSt || {}; if(h) e.nmSt.hunt = h.id; } };
{ const _f = evFightStart2; evFightStart2 = function(){ const r = _f.apply(this, arguments);
    try { nmClearDis(); if(nmOn() && !PREVIEW) nmHuntFix(); } catch(x){ console.error('nm hunt', x); } return r; }; }

/* ---------- Frenzied + Hunting: Angriffswert (gilt fuer Intent, Vorschau und Treffer) ---------- */
const nmTaunted = e => { try { return !!(dmTauntedBy(e) || tauntHero() || (e.c3duel && S.heroes[e.c3duel.by] && !S.heroes[e.c3duel.by].dead)); } catch(x){ return false; } };
{ const _am = c3AtkMod; c3AtkMod = function(e, v){
    v = _am.apply(this, arguments);
    try {
      if(e && !e.hero && e.nmAfx && !e.nmSham && v > 0){
        let m = 1;
        if(has(e, 'frenzied') && e.hp > 0 && e.hp < e.maxHp / 2) m *= 1 + (e.nmV.frenzied || 0) / 100;
        if(e.intent && hunts(e, e.intent) && nmHunted(e) && !nmTaunted(e)) m *= 1 + (e.nmV.hunting || 0) / 100;
        if(m !== 1) v = Math.max(1, Math.round(v * m));
      }
    } catch(x){}
    return v; }; }
/* Hunting: Einzelangriffe zielen auf die Beute (Taunt/Duell haben Vorrang) */
{ const _at = atkTargets; atkTargets = function(e, it){
    let r = _at.apply(this, arguments);
    try {
      if(e && hunts(e, it) && !nmTaunted(e)){
        const g = nmHunted(e), L = formationLiving();
        if(g && L.includes(g)){ const j = L.indexOf(g), type = typeOf(it);
          if(type === 'pierce') r = [[g, 1], ...(L[j + 1] ? [[L[j + 1], 0.5]] : [])];
          else if(type === 'splash') r = [[g, 1], ...[L[j - 1], L[j + 1]].filter(Boolean).map(x => [x, 0.5])];
          else r = [[g, 1]]; }
      }
    } catch(x){}
    return r; }; }
/* Intent-Tooltip: Beute nennen */
{ const _ih = intentHTML; intentHTML = function(e){
    const r = _ih.apply(this, arguments);
    try {
      if(r && e && e.intent && e.intent.dmg && hunts(e, e.intent)){
        const g = nmHunted(e);
        if(g){ const txt = nmTaunted(e) ? `Hunting <b>${heroLabel(g.id)}</b> (Taunt overrides the hunt)` : `Hunting: focuses <b>${heroLabel(g.id)}</b> (+${e.nmV.hunting}% damage)`;
          const ic = `<span class="ti">${SVG.nmHunting || ''}</span>`;
          if(r.tipHtml){ if(!nmTaunted(e)) r.tipHtml = r.tipHtml.replace('hits one random hero', 'hits the hunted hero'); r.tipHtml += `<div class="tl">${ic}<span>${txt}</span></div>`; }
          if(r.tip) r.tip += ' ' + txt.replace(/<[^>]+>/g, ''); }
      }
    } catch(x){}
    return r; }; }

/* ---------- Plated (weniger Schaden ab dem 4. Treffer je Runde), auch in PREVIEW ---------- */
{ const _ad = affixDmg; affixDmg = function(t, amount){
    let r = _ad.apply(this, arguments);
    try {
      if(r > 0 && t && !t.hero && has(t, 'plated') && S.actor && S.actor.hero && !S.dotTick && !S._thornHit){
        const st = t.nmSt || (t.nmSt = {});
        if(st.plR !== S.round){ st.plR = S.round; st.plN = 0; }
        st.plN++;
        if(st.plN > 3){ r = Math.max(1, r - (t.nmV.plated || 0)); if(!PREVIEW && st.plN === 4) try { floatText(t, 'Plated!', 'blk'); } catch(x){} }
      }
    } catch(x){}
    return r; }; }

/* ---------- Withering: Heilung auf Helden schwaecher (staerkster Withering-Gegner zaehlt, nicht stapelnd) ---------- */
const nmWither = () => { if(!nmOn() || !S.enemies) return 0; let p = 0; for(const e of S.enemies) if(has(e, 'withering')) p = Math.max(p, e.nmV.withering || 0); return p; };
window.nmWither = nmWither;
{ const _h = heal; heal = function(t, amount){
    try { if(t && t.hero && amount > 0 && !t.dead){ const p = nmWither(); if(p) amount = Math.max(1, Math.round(amount * (1 - p / 100))); } } catch(x){}
    return _h.call(this, t, amount); }; }

/* ---------- Siphoning (18.12. nachmittags, Nutzerwunsch): stiehlt prinzipiell jeden Buff ----------
   Ungeblockter Treffer: ein zufaelliger Buff des Ziels. Gibt es fuer ihn eine Wirkung auf Gegnern (SX), wird er gestohlen und der Gegner
   bekommt DENSELBEN Buff (keine Umwandlung). Klassen-Ressourcen und rein heldische Buffs (Fury, Cheer, Momentum ...) werden nur verringert.
   Nicht angetastet: Debuffs, gesperrte/Unremovable, Schalter ohne Wert, kampflange Power-Effekte ("(buff)"), Corruption.
   Menge: Zaehl-Buffs v Stapel; Wert-Buffs (%/Schaden/Heilung/Dornen) v x 25 % des Werts (mind. 1). */
const SX = {
  strength:{c:1},                                                                   // Schaden: nativ bei Gegnern
  power:{c:1, first:4}, empower:{first:1}, krnext:{first:1}, c3rad:{first:1},      // naechster Treffer (Might: +4 je Stapel)
  eclipse:{per:1}, toxmight:{per:1}, krturn:{per:1, exp:1}, payback:{per:1, exp:1}, contract:{per:1, act:1},
  arcaneOv:{pct:1, act:1}, krnextpct:{pct:1, act:1},
  guard:{c:1, guard:1},                                                             // Guard: 10 % weniger je Stapel (max 50 %), jeder Treffer -1
  veil:{dr:1, exp:1}, guardian:{dr:1, exp:1}, gmSkin:{dr:1, exp:1}, wings:{dr:1},   // % weniger Schaden
  gmWard:{c:1, ward:1}, dbBlock:{c:1, ward:1},                                     // Ward: verhindert die naechsten Debuffs
  thorns:{thorn:1, exp:1}, thornArmor:{thorn:1, exp:1},                             // Dornen: Schaden zurueck je Treffer
  hot:{heal:1}, regrowHeal:{heal:1},                                                // Heilung zu Beginn seines naechsten Zugs
};
window.NM_SIPH_SX = SX;
const SX_COUNT = new Set(['fury', 'momentum', 'dwLucid', 'thLuck', 'thStreak', 'thRigged', 'depth', 'combo', 'reach', 'koInvul', 'koPrep', 'koLock', 'immortal', 'dmzDodge', 'invest', 'catalyst', 'acWhisper', 'dwReverie', 'dwPact', 'sgDT', 'sgViralOn', 'c3wep', 'paybackNext']);
/* 18.12.: nie stehlen/verringern: Taunt und Ziel-Mechaniken, Ueberlebens-Schalter, Gegner-/Boss-eigene Status, Kampfregeln */
const NM_SIPH_NO = new Set(['witching', 'wings', 'bened', 'constel', 'promise', 'vowHeal', 'bastionThorns', 'arenaDom', 'arenaGuard', 'celEclipse', 'c3guard', 'sgWall', 'sgFanFav', 'sgAfterglow', 'sgResid', 'sgCrowd',
  'sfSpite', 'sfMoC', 'sfNW', 'sfAtt', 'sfRoutine', 'sfUndying', 'rbGreater', 'rbEndure', 'rbMaster', 'rbPres', 'rbConv', 'rbLiving', 'toxmight', 'koLock', 'koPrep', 'dmhitback', 'dmrehab', 'taunt', 'tauntAll', 'provoke', 'stealth', 'invis', 'intangible', 'koInvul', 'immortal', 'sgRequiemOn', 'sgReqT', 'sgLegends', 'raHorizon', 'sgShare',
  'armor', 'aegis', 'sunRad', 'corona', 'reservoir', 'dmzTemp', 'c3oath', 'sfPrep', 'rbPrime', 'paybackNext']);
let NM_PWR = null;                                                                  // kampflange Power-Effekte (Tooltip "(buff)"), einmal ermittelt
const nmPwr = k => { if(!NM_PWR){ NM_PWR = new Set(); for(const [q, st] of Object.entries(STATUS)){ let t = ''; try { t = typeof st.tip === 'function' ? st.tip(3) : (st.tip || ''); } catch(x){} if(/\((buff|power)/i.test(String(t)) || /rest of the fight|whole fight|end of the fight|this fight|Ends with the fight|at the start of each|after each enemy turn|[Ww]henever|[Ww]hile Taunting|while you have|each round|every \d+(st|nd|rd|th) /.test(String(t))) NM_PWR.add(q); }   /* kampflange/ausloesende Effekte */
    /* 18.12.: alle Status, die eine Power-Karte setzt, sind kampflange Power-Effekte und weder stehlbar noch verringerbar */
    try { for(const d of Object.values(CARDS)){ if(d && d.type === 'buff'){ if(d.buff && d.buff.key) NM_PWR.add(d.buff.key); if(d.ax && d.ax.buffKey) NM_PWR.add(d.ax.buffKey); } } } catch(x){}
    for(const q of NM_SIPH_NO) NM_PWR.add(q); } return NM_PWR.has(k); };
const nmSiphOk = (h, k) => { const st = STATUS[k], n = h.status[k];
  return typeof n === 'number' && n > 0 && st && !st.locked && !st.flag && !DEBUFF_SET.has(k) && k !== 'corruption' && k !== 'taunt' && !nmPwr(k) && !(typeof isLockedBuff === 'function' && isLockedBuff(h, k)); };
window.nmSiphPool = h => Object.keys(h.status || {}).filter(k => nmSiphOk(h, k)).sort();
const nmSiphAmt = (k, have, v) => (SX[k] ? SX[k].c : SX_COUNT.has(k) || have <= 10) ? Math.min(have, v) : Math.min(have, Math.max(1, Math.ceil(have * .25 * v)));
function nmSiphon(e, h){
  const L = nmSiphPool(h); if(!L.length) return null;
  const k = L[Math.floor(rng() * L.length)], have = h.status[k], v = e.nmV.siphoning || 1;
  const n = SX[k] && !SX[k].c ? Math.min(have, Math.max(1, Math.ceil(have * .25 * v))) : nmSiphAmt(k, have, v);
  h.status[k] -= n; if(h.status[k] <= 0) delete h.status[k];
  const lab = STATUS_LABEL[k] || k;
  if(SX[k]){ e.status[k] = (e.status[k] || 0) + n; const T = e.nmSiT || (e.nmSiT = {}); T[k] = S.round; floatText(e, `+${n} ${lab}`, 'status-f'); }
  floatText(h, `${lab} −${n}`, 'status-f'); updateUnit(h); updateUnit(e);
  return {k, n, stolen:!!SX[k]};
}
window.nmSiphon = nmSiphon;
const sxSum = (u, f) => { let t = 0; for(const k in SX) if(SX[k][f] && u.status[k] > 0) t += u.status[k] * (f === 'first' ? SX[k].first : 1); return t; };
/* Tooltips gestohlener Buffs auf Gegnern: eigener Gegner-Text statt "this hero" (Helden-Text bleibt unveraendert) */
const SX_TIP = {
  strength:n => `Strength ${n}: its attacks deal ${n} more damage.`,
  power:n => `Might ${n}: its next hit deals +${n * 4} damage, then Might is used up.`,
  empower:n => `Empower: its next hit deals +${n} damage.`,
  krnext:n => `Next Attack: its next hit deals +${n} damage.`,
  c3rad:n => `Radiance ${n}: its next hit deals +${n} damage.`,
  eclipse:n => `Eclipse: its attacks deal +${n} damage per hit.`,
  toxmight:n => `Mutation: its attacks deal +${n} damage per hit.`,
  krturn:n => `Warpath: its attacks deal +${n} damage per hit until the end of its next turn.`,
  payback:n => `Payback ${n}: its attacks deal +${n} damage per hit until the end of its next turn.`,
  contract:n => `Golden Contract: its next attack deals +${n} damage per hit.`,
  arcaneOv:n => `Arcane Overload: its next attack deals ${n}% more damage.`,
  krnextpct:n => `Next Attack: its next attack deals ${n}% more damage.`,
  guard:n => `Guard ${n}: takes ${Math.round(Math.min(GUARD_MAX, n * GUARD_PCT) * 100)}% less damage from heroes (max ${Math.round(GUARD_MAX * 100)}%). Each hit removes 1 stack.`,
  veil:n => `Veil: takes ${n}% less damage until the end of its next turn.`,
  guardian:n => `Primordial Guardian: takes ${n}% less damage until the end of its next turn.`,
  gmSkin:n => `Stoneskin: takes ${n}% less damage until the end of its next turn.`,
  wings:n => `Wings of the Firmament: takes ${n}% less damage for the rest of the fight.`,
  gmWard:n => `Ward: prevents the next ${n > 1 ? n + ' debuffs' : 'debuff'} on it.`,
  dbBlock:n => `Aegis of the Seraphim: prevents the next ${n > 1 ? n + ' debuffs' : 'debuff'} on it.`,
  thorns:n => `Thorns ${n}: heroes that hit it take ${n} damage per hit until the end of its next turn.`,
  thornArmor:n => `Thorn Armor ${n}: heroes that hit it take ${n} damage per hit until the end of its next turn.`,
  hot:n => `Heal over Time: heals ${n} HP at the start of its next turn.`,
  regrowHeal:n => `Regrowth: heals ${n} HP at the start of its next turn.`,
};
window.NM_SX_TIP = SX_TIP;
const sxEnemy = u => !!(u && !u.hero && u.status);
let sxTipsOn = false;
function nmSxTips(){
  if(sxTipsOn || typeof STATUS === 'undefined') return; sxTipsOn = true;
  for(const k of Object.keys(SX_TIP)){ const d = STATUS[k]; if(!d) continue;
    const tx = (n, u) => (k === 'thorns' && !(u.nmSiT && u.nmSiT.thorns !== undefined) ? `Thorns ${Number(n) || 0}: every time you hit it, you take ${Number(n) || 0} damage.` : SX_TIP[k](Number(n) || 0)) + (u.nmSiT && u.nmSiT[k] !== undefined ? ' Stolen by Siphoning.' : '');
    const _t = d.tip; d.tip = function(n, u){ return sxEnemy(u) ? tx(n, u) : (typeof _t === 'function' ? _t.apply(this, arguments) : _t); };
    if(d.tipHtml){ const _h = d.tipHtml; d.tipHtml = function(n, u){ return sxEnemy(u) ? tx(n, u) : _h.apply(this, arguments); }; }
  }
}
window.nmSxTips = nmSxTips;
{ const _sh = statusHTML; statusHTML = function(u){ if(!sxTipsOn) nmSxTips(); return _sh.apply(this, arguments); }; }
/* Gestohlene Buffs wirken auf Gegnern: Angriffswert */
{ const _am = c3AtkMod; c3AtkMod = function(e, v){
    v = _am.apply(this, arguments);
    try { if(e && !e.hero && e.status && v > 0){
      const per = sxSum(e, 'per'), first = sxSum(e, 'first'), pc = sxSum(e, 'pct');
      if(per || first || pc) v = Math.max(1, Math.round((v + per + first) * (1 + pc / 100))); } } catch(x){}
    return v; }; }
/* Gestohlene Buffs wirken auf Gegnern: eingehender Schaden (Guard, % weniger), auch in PREVIEW */
{ const _ad = affixDmg; affixDmg = function(t, amount){
    let r = _ad.apply(this, arguments);
    try { if(r > 0 && t && !t.hero && t.status && S.actor && S.actor.hero && !S.dotTick && !S._thornHit){
      const dr = Math.min(75, sxSum(t, 'dr')); if(dr) r = Math.max(1, Math.round(r * (1 - dr / 100)));
      const g = t.status.guard || 0;
      if(g > 0){ r = Math.max(1, Math.ceil(r * (1 - Math.min(GUARD_MAX, g * GUARD_PCT)) - 1e-9)); t.status.guard--; if(!t.status.guard) delete t.status.guard; }
    } } catch(x){}
    return r; }; }
/* Gestohlener Ward/Aegis auf Gegnern verhindert Debuffs */
{ const _as = applyStatus; applyStatus = function(u, key, n){
    try { if(n > 0 && u && !u.hero && !u.dead && u.status && (DEBUFF_SET.has(key) || ENEMY_DEBUFFS.includes(key))){
      const w = (u.status.gmWard || 0) > 0 ? 'gmWard' : (u.status.dbBlock || 0) > 0 ? 'dbBlock' : null;
      if(w){ u.status[w]--; if(!u.status[w]) delete u.status[w]; if(!PREVIEW){ floatText(u, 'Prevented!', 'blk'); updateUnit(u); } return; } } } catch(x){}
    return _as.apply(this, arguments); }; }
/* Gestohlene Dornen: Held nimmt Schaden je Treffer (auch in PREVIEW).
   20.12.: nicht bei Ommathra-Echos (t.echo) - deren gespiegelte Thorns wirken schon ueber passive.thorns (sonst doppelter Rueckschlag) */
{ const _dd = dealDamage; dealDamage = function(t, amount){
    const r = _dd.apply(this, arguments);
    try { if(t && !t.hero && !t.echo && !t.dead && t.status && S.actor && S.actor.hero && !S.dotTick && !S._thornHit && !S._thornDmg && !NMX.mute && amount > 0){
      const th = sxSum(t, 'thorn');
      if(th > 0){ const h = S.actor; S._thornHit = true; NMX.mute = true; try { if(!PREVIEW) floatText(h, 'Thorns!', 'status-f'); dealDamage(h, th); } finally { S._thornHit = false; NMX.mute = false; } if(!PREVIEW) try { checkHeroDeaths(); } catch(x){} } } } catch(x){ console.error('nm sx thorns', x); }
    return r; }; }
/* Zugablauf des Gegners: Heilung zu Beginn, Verbrauch und Ablauf am Ende */
{ const _ea = enemyAction; enemyAction = async function(e){
    try { if(e && !e.dead && e.status && !PREVIEW){ const hl = sxSum(e, 'heal'); if(hl > 0){ for(const k in SX) if(SX[k].heal) delete e.status[k]; heal(e, hl); updateUnit(e); } } } catch(x){}
    const atk = !!(e && e.intent && e.intent.dmg);
    const r = await _ea.apply(this, arguments);
    try { if(e && e.status && !PREVIEW){ const T = e.nmSiT || {};
      for(const k in SX){ if(!(e.status[k] > 0)) continue;
        if((SX[k].act && atk) || (SX[k].exp && T[k] !== undefined && T[k] < S.round)) delete e.status[k]; }
      updateUnit(e); } } catch(x){}
    return r; }; }
/* ---------- Disruptive + Siphoning: Treffer des Gegners auf Helden ---------- */
{ const _dd = dealDamage; dealDamage = function(t, amount){
    const A = NMX.act, ok = !PREVIEW && A && !NMX.mute && t && t.hero && A.e && !A.e.dead && S.actor === A.e && amount > 0;
    const sa = S.actor, snap = {};                                                   // "naechster Treffer"-Buffs, die VOR diesem Treffer da waren
    if(!PREVIEW && t && t.hero && sa && !sa.hero && sa.status && amount > 0) for(const k in SX) if(SX[k].first && sa.status[k] > 0) snap[k] = sa.status[k];
    const r = _dd.apply(this, arguments);
    try {
      if(Object.keys(snap).length){ for(const k in snap){ sa.status[k] = (sa.status[k] || 0) - snap[k]; if(sa.status[k] <= 0) delete sa.status[k]; } updateUnit(sa); }
      if(ok && !t.dead){
        if(has(A.e, 'disruptive')){ const ds = A.ds || (A.ds = new Set());
          if(!ds.has(t)){ ds.add(t); t.nmDis = Math.min(2, (t.nmDis || 0) + 1); floatText(t, 'Disrupted', 'status-f'); } }
        if(has(A.e, 'siphoning') && r > 0) nmSiphon(A.e, t);
      }
    } catch(x){ console.error('nm new dd', x); }
    return r; }; }
/* Disruptive: beim naechsten Ziehen kostet je ausstehendem Stoerer eine zufaellige Karte der Hand 1 mehr (bis zum Ende dieses Zuges) */
function nmClearDis(){ try { for(const h of heroList()) for(const c of [...(h.hand || []), ...(h.draw || []), ...(h.discard || []), ...(h.exhaust || [])]) if(c && c.nmDis) delete c.nmDis; } catch(x){} }
window.nmClearDis = nmClearDis;
{ const _st = stats; stats = function(c){ const s = _st.apply(this, arguments); try { if(c && c.nmDis && s && typeof s.cost === 'number' && s.cost >= 0) s.cost += c.nmDis; } catch(x){} return s; }; }
{ const _dc = drawCards; drawCards = function(h, n){
    const r = _dc.apply(this, arguments);
    try {
      if(h && h.nmDis > 0 && !PREVIEW){
        let k = h.nmDis; h.nmDis = 0;
        const pool = (h.hand || []).filter(c => { const d = cardD(c); return typeof d.cost === 'number' && d.cost >= 0 && !d.unplayable && !c.nmDis; });
        while(k-- > 0 && pool.length){ const c = pool.splice(Math.floor(rng() * pool.length), 1)[0]; c.nmDis = 1; }
        try { if(typeof renderHand === 'function') renderHand(); } catch(x){}
      }
    } catch(x){ console.error('nm dis', x); }
    return r; }; }
/* Anzeige: gestoerte Karte bekommt ein Riss-Abzeichen an den Kosten und rote Kostenzahl */
{ const st = document.createElement('style'); st.textContent = `
.card.nm-dis .cost{color:#ff6a5a!important}
.card.nm-dis .nm-disb{position:absolute;left:24px;top:-9px;width:22px;height:22px;z-index:6;pointer-events:auto;filter:drop-shadow(0 1px 1px rgba(0,0,0,.6));animation:nmDisIn .5s cubic-bezier(.3,1.5,.5,1) both}
.card.nm-dis .nm-disb>svg{width:100%;height:100%;display:block}
.card.nm-dis .rbst>.nm-disb{position:relative;left:auto;top:auto;width:19px;height:19px;flex:none;margin-left:1px}
.card.nm-disrb .rbst.allv{display:flex}
.card.nm-disrb .rbst.allv>.rbsl.virt{display:none}
.card.nm-disrb:hover .rbst.allv>.rbsl.virt,.card.nm-disrb.selected .rbst.allv>.rbsl.virt{display:block}
@keyframes nmDisIn{0%{opacity:0;transform:scale(.3) rotate(-20deg)}100%{opacity:1;transform:none}}`; document.head.appendChild(st); }
{ const _mc = makeCard; makeCard = function(c){ const el = _mc.apply(this, arguments);
    try { if(c && c.nmDis && el && !PREVIEW){ el.classList.add('nm-dis'); const i = document.createElement('i'); i.className = 'nm-disb';
      i.innerHTML = (SVG.nmDisruptive || '').replace(/width="18" height="18"/, ''); i.dataset.tip = 'Disrupted: costs ' + c.nmDis + ' more this turn (Disruptive).'; const rb = el.querySelector(':scope>.rbst'); if(rb){ rb.appendChild(i); el.classList.add('nm-disrb'); } else el.appendChild(i); } } catch(x){}   /* 18.12.: bei Runebinder-Imprints als letztes Abzeichen in die Imprint-Leiste statt darueber */
    return el; }; }
{ const _tt = startTeamTurn; startTeamTurn = async function(){ try { if(nmOn()){ nmClearDis(); nmHuntFix(); } } catch(x){} return _tt.apply(this, arguments); }; }
{ const _v = victory; victory = async function(){ try { nmClearDis(); for(const h of heroList()) h.nmDis = 0; } catch(x){} return _v.apply(this, arguments); }; }

/* ---------- Splitting: beim Tod zwei kleinere Kopien ohne Affixe ---------- */
{ const _ke = killEnemy; killEnemy = function(e){
    const go = e && !e.dead && !PREVIEW && nmOn() && has(e, 'splitting') && !e.boss;
    const v = go ? (e.nmV.splitting || 25) : 0, r = _ke.apply(this, arguments);
    try {
      if(go && e.dead && !e.fled && alive().length < MAX_ENEMIES){
        const T = BT[String(e.key).slice(2)]; let at = S.enemies.indexOf(e), after = e.el;
        const hp = Math.max(1, Math.round(e.maxHp * v / 100));
        for(let k = 0; k < 2 && alive().length < MAX_ENEMIES && T; k++){
          const m = makeEnemy(T, e.mult); m.hp = m.maxHp = hp; m.nmSplit = 1; m.name = e.name;
          S.enemies.splice(++at, 0, m);
          const el = buildUnit(m, false); el.classList.add('summoned'); if(after && after.parentNode) after.after(el); else document.getElementById('enemySide').appendChild(el); after = el;
          rollIntent(m); m.intentDone = true; updateUnit(m);
        }
        floatText(e, 'Splits!', 'status-f');
        try { fitEnemySide(); } catch(x){}
      }
    } catch(x){ console.error('nm split', x); }
    return r; }; }

/* ---------- Zustand fuer Sync-Pruefung ---------- */
{ const _ss = stateStr; stateStr = function(){ let t = _ss.apply(this, arguments);
    try { for(const h of heroList()){ const d = (h.hand || []).filter(c => c.nmDis).map(c => c.id).join('.'); if(d || h.nmDis) t += '|nd' + h.id + ':' + (h.nmDis || 0) + ':' + d; } } catch(x){}
    return t; }; }
})();
