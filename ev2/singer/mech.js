/* === SINGER – Mechaniken (Cheer, Boo, Melodien, Choose, Ovation/Shutdown/Tumult, Encore, Spotlight) === */
EXP_SPEC_CHAR.melody = EXP_SPEC_CHAR.dissrapper = EXP_SPEC_CHAR.popidol = 'singer';
const SG_MELS = ['melancholy', 'drive', 'lament'];
const SG_MEL_COL = {melancholy:'#8ab8ff', drive:'#ffb43a', lament:'#9ae87a'};
const SG_MEL_ST = {melancholy:'sgMelancholy', drive:'sgDrive', lament:'sgLament'};
const SG_CHEER_MAX_MEL = 10;
const sgOn = h => h && h.hero && (h.spec === 'melody' || h.spec === 'dissrapper' || h.spec === 'popidol');
const sgS = h => h.sg || (h.sg = {cheer:0, boo:0, turnCheer:0});
const sgRun = h => h.sgRun || (h.sgRun = {});
const sgFx = (fn) => { if(PREVIEW || (typeof FASTFWD !== 'undefined' && FASTFWD)) return; try { fn(); } catch(e){ console.warn('sg fx', e); } };
const sgSnd = (k, o) => { if(PREVIEW) return; try { AUDIO.sfx(k, o); } catch(e){} };
const sgFloat = (u, t, c) => { if(!PREVIEW) floatText(u, t, c); };
/* ---------- Melody ---------- */
function sgMelLv(h, m){                                                  // Stärke einer Melodie: 0, 1 oder 2 (Favourite Song)
  if(!h || h.spec !== 'melody' || sgRun(h).head) return 0;
  return (h.sgMel || []).includes(m) ? (sgRun(h).fav ? 2 : 1) : 0;
}
function sgMelSync(h){ if(h.spec !== 'melody') return;
  for(const m of SG_MELS){ const k = SG_MEL_ST[m]; if(sgMelLv(h, m)) h.status[k] = sgMelLv(h, m); else delete h.status[k]; }
  if(!PREVIEW) updateUnit(h); }
function sgMelStart(h){ return 3 * Math.max(0, 3 - living().filter(x => x !== h).length); }   // kleine Gruppen
function sgMelRefill(h){                                                 // Rundenbeginn: Cheer statt Energie
  const carry = h.status.sgMagnum ? (h.status.sgMagnum >= 2 ? h.energy : Math.min(5, h.energy)) : 0;
  const metro = h.status.sgMetro ? h.status.sgMetro : 0;
  h.energy = Math.min(SG_CHEER_MAX_MEL, sgMelStart(h) + carry + metro);
  const hadD = h.sgDuett || h.sgRising; delete h.sgDuett; delete h.sgRising; h.sgChanged = false; if(hadD && !PREVIEW) setTimeout(() => living().forEach(updateUnit), 0);
  if(metro && !PREVIEW) setTimeout(() => sgFloat(h, `Metronome +${metro} Cheer`, 'status-f'), 300);
}
function sgMelCheer(m, n, src){                                          // Melody bekommt Cheer (Energie = Cheer)
  if(!m || m.dead || n <= 0) return 0;
  const before = m.energy; m.energy = Math.min(SG_CHEER_MAX_MEL, m.energy + n); const got = m.energy - before;
  if(got > 0){ if(!PREVIEW && !(typeof FASTFWD !== 'undefined' && FASTFWD) && !document.hidden) requestAnimationFrame(() => m.el && m.el.isConnected && !m.dead && sgFx(() => sgCheerFx(m, got))); if(!PREVIEW) updateUnit(m); }
  return got;
}
function sgAllyPlayed(h){                                                // eine Verbündete Karte: Melody +1 Cheer, Melancholy löst Debuffs
  for(const m of living()){
    if(m === h || m.spec !== 'melody') continue;
    let n = 1;
    if(m.sgDuett){ n = m.sgDuett === h.id ? 2 : 0; }
    if(m.sgRising && (m.sgRising === h.id) && n > 0) n += 1;
    sgMelCheer(m, n);
    const lv = sgMelLv(m, 'melancholy');
    for(let k = 0; k < lv; k++){
      const L = []; for(const x of living()) for(const key of HERO_DEBUFF_KEYS) if((x.status[key] || 0) > 0) L.push([x, key]);
      if(!L.length) break;
      const [x, key] = pick(L); x.status[key]--; if(!x.status[key]) delete x.status[key];
      sgFloat(x, `${STATUS_LABEL[key] || key} −1`, 'heal-f'); if(!PREVIEW) updateUnit(x); sgFx(() => sgMelPulse(m, 'melancholy', x));
    }
  }
}
function sgMelCostAdj(h, d, s){                                          // Melodien: Kosten −1 (Favourite: −2), nie unter 1
  if(!h || h.spec !== 'melody' || !(s.cost > 0)) return;
  const cat = (d.ax && d.ax.sgCat) || (d.type === 'buff' && !d.ax ? 'buff' : null) || (d.type === 'buff' && d.buff ? 'buff' : null);
  const map = {cleanse:'melancholy', buff:'drive', heal:'lament'}, m = map[cat]; if(!m) return;
  const lv = sgMelLv(h, m); if(!lv) return;
  s.cost = Math.max(1, s.cost - 1); s.sgMelCut = 1;                      // Favourite Song verdoppelt nur den Bonus, nicht die Kostensenkung
}
function sgChangeMelody(h, opt, rec){
  if(sgRun(h).head || sgRun(h).fav && (h.sgMel || []).length) return;
  const act = h.sgMel || [];
  if(!SG_MELS.includes(opt) || act.includes(opt)) opt = SG_MELS.find(m => !act.includes(m));
  if(!opt) return;
  const poly = !!h.status.sgPoly;
  h.sgMel = poly ? [...act, opt].slice(-2) : [opt];
  h.sgChanged = true;
  sgMelSync(h);
  sgSnd('sgmel', {m:opt}); sgFx(() => sgMelChangeFx(h, opt));
  if(!sgRun(h).favPending){
    const x = rec; if(x && x !== h && !x.dead && x.spec !== 'melody'){ x.energy = Math.min(MAX_SAVED_ENERGY, x.energy + 1); sgFloat(x, '+1 Energy', 'blk'); sgFx(() => sgNoteFx(h, x, '#ffd24a')); if(!PREVIEW) updateUnit(x); }
  }
  if(sgRun(h).favPending){ sgRun(h).fav = opt; delete sgRun(h).favPending; sgMelSync(h); sgFloat(h, 'Favourite Song!', 'crit-f'); }
}
function sgGiveChangeCard(h){                                            // jede Runde genau eine „Change Melody“ auf die Hand
  const strip = L => L.filter(c => c.key !== 'sgchangemel');
  h.hand = strip(h.hand); h.draw = strip(h.draw); h.discard = strip(h.discard); h.vanished = strip(h.vanished || []);
  if(h.spec !== 'melody' || h.dead || sgRun(h).head || (sgRun(h).fav && !sgRun(h).favPending)) return;
  h.hand.unshift({...newCard('sgchangemel'), tmp:true, sgTok:true});
}
function sgHealOut(h, t, n, multi){                                      // Melody-Heilung (Lament +2 Einzelziel / +1 pro Ziel bei mehreren, Favourite verdoppelt; Sustain)
  if(!t || t.dead || n <= 0) return 0;
  const miss = t.maxHp - t.hp, over = Math.max(0, n - miss);
  const got = m2Heal(h, t, n);
  if(over > 0 && h.status.sgSustain){ const b = Math.min(over, bcpm(h, 'sgSustain', h.status.sgSustain)); if(b > 0) gainBlock(t, b, true); }
  sgFx(() => sgNoteFx(h, t, SG_MEL_COL.lament));
  return got;
}
/* ---------- gemeinsamer Treffer (Tumult, Mic Drop, Grand Finale, Headphones, Haters) ---------- */
function sgStrike(a, e, amount, o = {}){
  if(!e || e.dead) return 0;
  const pa = S.actor; S.actor = o.credit || a;   // credit: Schaden (Stats, Lifesteal) zaehlt beim Verursacher der Mechanik, Boni kommen von a
  if(o.buffs){ amount += a.status.might || 0; if(a.status.strength) amount += a.status.strength; }
  if(o.star) amount += sgStarBonus(a);
  if(a.status.sgOvation) amount = Math.round(amount * sgOvMul(a));
  if(e.status.mark) amount = Math.round(amount * (1 + e.status.mark / 100));
  if(a.status.weak) amount = Math.round(amount * WEAK_MULT);
  const dealt = dealDamage(e, Math.max(0, amount));
  if(e.hp <= 0) killEnemy(e);
  S.actor = pa;
  return dealt;
}
/* ---------- Diss Rapper ---------- */
const SG_NOT_BUFF = new Set(['krnext', 'krnextpct', 'krnextls', 'krturn', 'krkillgold', 'sgSpotlight', 'sgSpotIdol', 'sgSpotT', 'sgStarMade', 'sgMelancholy', 'sgDrive', 'sgLament', 'taunted', 'depth', 'momentum', 'fury', 'combo', 'reach', 'payback']);
const sgHeroBuffKeys = u => Object.keys(u.status || {}).filter(k => (u.status[k] || 0) > 0 && STATUS[k] && !SG_NOT_BUFF.has(k) && !HERO_DEBUFF_KEYS.includes(k) && !DEBUFF_SET.has(k));
const sgEnemyDebuffKeys = u => Object.keys(u.status || {}).filter(k => (u.status[k] || 0) > 0 && (ENEMY_DEBUFFS.includes(k) || DEBUFF_SET.has(k) || k === 'taunted' || k === 'bleed' || k === 'shaken' || k === 'fear'));
function sgSnap(){ const m = new Map(); for(const u of [...heroList(), ...(S.enemies || [])]) if(!u.dead) m.set(u, {...u.status}); return m; }
/* 26.12.: Kopien von Shots Fired geben je +1 Boo. Hier gemerkt, damit sie zusaetzlich zum eigentlichen Debuff zaehlen (Vorschau getrennt) */
const SG_CP = [{n:0, m:new Map()}, {n:0, m:new Map()}], sgCp = () => SG_CP[PREVIEW ? 1 : 0];
function sgDiffCount(snap, cp){                                              // wie viele Helden gebufft / Gegner gedebufft wurden
  let cheer = 0, boo = 0;
  snap.forEach((b, u) => { if(u.dead && u.hero) return;
    if(u.hero){ if(sgHeroBuffKeys(u).some(k => (u.status[k] || 0) > (b[k] || 0))) cheer++; }
    else if(sgEnemyDebuffKeys(u).some(k => (u.status[k] || 0) - ((cp && cp.m.get(u) || {})[k] || 0) > (b[k] || 0))) boo++; });
  if(cp) boo += cp.n;
  return {cheer, boo};
}
function sgGain(h, cheer, boo){                                          // Cheer/Boo gewinnen (mit Hype Train / Haters)
  const g = sgS(h); if(h.dead) return;
  if(cheer > 0){ g.cheer += cheer; sgFloat(h, `+${cheer} Cheer`, 'gold-f'); sgFx(() => sgCheerFx(h, cheer));
    if(h.status.sgHypeTrain){ const n = bcpm(h, 'sgHypeTrain', h.status.sgHypeTrain); for(let k = 0; k < cheer; k++){ const t = pick(living()); if(t) gainBlock(t, n, true); } } }
  if(boo > 0){ g.boo += boo; sgFloat(h, `+${boo} Boo`, 'dmg'); sgFx(() => sgBooFx(h, boo));
    if(h.status.sgHaters){ const n = bcpm(h, 'sgHaters', h.status.sgHaters); for(let k = 0; k < boo; k++){ const e = alive().length ? pick(alive()) : null; if(e) sgStrike(h, e, n); } } }
  if(!PREVIEW) updateUnit(h);
}
const sgNeed = h => h.status.sgPlatinum ? 7 : 10;
async function sgCheckThresholds(h){
  if(h.spec !== 'dissrapper' || h.dead) return;
  const g = sgS(h);
  let highroll = false;
  for(let guard = 0; guard < 6; guard++){
    if(!alive().length) return;
    if(!highroll && g.cheer >= sgNeed(h) && g.boo >= sgNeed(h)){   // Highroll 10/10: Ovation, dann Shutdown (Gegner mischen), dann Tumult mit allen Stacks (nichts wird vorher verbraucht)
      highroll = true; await sgOvation(h); if(!alive().length) return; await sgShutdown(h); if(!alive().length) return; await sgTumult(h); continue; }
    if(g.cheer >= 5 && g.boo >= 5){ await sgTumult(h); continue; }
    if(g.cheer >= sgNeed(h)){ g.cheer -= sgNeed(h); await sgOvation(h); continue; }
    if(g.boo >= sgNeed(h)){ g.boo -= sgNeed(h); await sgShutdown(h); continue; }
    break;
  }
}
async function sgTumult(h, nForced){
  const g = sgS(h);
  let n;
  if(nForced) n = nForced;
  else if(h.status.sgRiot){ const c = Math.ceil(g.cheer / 2), b = Math.ceil(g.boo / 2); g.cheer -= c; g.boo -= b; n = c + b; }
  else { n = g.cheer + g.boo; g.cheer = 0; g.boo = 0; }
  g.last = {k:'tumult', n}; sgCurtArm(h);
  if(!PREVIEW) updateUnit(h);
  sgSnd('sgtumult'); sgFx(() => sgTumultFx(h));
  sgFloat(h, `Tumult ×${n}!`, 'crit-f');
  await sleep(PREVIEW ? 0 : 420);
  const dmg = 4 + (h.status.sgRiot ? bcpm(h, 'sgRiot', h.status.sgRiot) : 0);
  for(let k = 0; k < n && alive().length; k++){
    const others = living().filter(x => x !== h), a = others.length ? pick(others) : h, e = pick(alive());
    sgStrike(a, e, dmg, {buffs:true, credit:h});
    await sleep(PREVIEW ? 0 : n > 8 ? 90 : 150);
  }
}
const sgOvMul = h => 1 + .5 * (+(h.status || {}).sgOvation || 0);   // 26.12.: mehrere Ovations in einer Runde addieren sich (+50 % je Ausloesung)
async function sgOvation(h){
  sgS(h).last = {k:'ovation'}; sgCurtArm(h);
  sgSnd('sgovation'); sgFx(() => sgOvationFx(h));
  sgFloat(h, 'Ovation!', 'crit-f');
  for(const x of living()){
    const b = Math.round((x.maxHp - x.hp) * 0.3); if(b > 0) gainBlock(x, b, true);
    applyStatus(x, 'sgOvation', 1);
    if(x.spec !== 'melody'){ x.energy = Math.min(MAX_SAVED_ENERGY, x.energy + 1); sgFloat(x, '+1 Energy', 'blk'); }
    if(!PREVIEW) updateUnit(x);
  }
  await sleep(PREVIEW ? 0 : 500);
}
function sgRepoOrder(){                                                  // Reposition: so ungünstig wie möglich für die Gegner
  const sc = e => { const it = e.intent || {}, heal = it.heal || it.healAll || it.healAlly || it.cleanse || /heal|priest|shaman|cleric|mend/i.test((e.key || '') + ' ' + (e.name || ''));
    const dmg = (it.dmg || (e.atk ? e.atk[1] || e.atk[0] : 0) || 0) * (it.hits || 1), tank = (e.passive && (e.passive.armor || e.passive.bulwark)) || e.status.taunt || it.block || it.protect;
    return (heal ? 1000 : 0) + dmg * 8 - e.maxHp * 0.6 - (tank ? 400 : 0); };
  return alive().slice().sort((a, b) => sc(b) - sc(a));
}
function sgReposition(order){
  if(!order || order.length < 2) return;
  if(S.special && S.special.parts) return;   // zusammengesetzte Bosse bleiben stehen
  /* 18.12.: in Bosskaempfen bleibt der Boss auf seinem Platz, die uebrigen Gegner werden auf die freien Plaetze gemischt */
  if(alive().some(e => e.boss)){ const cur = alive(), slots = cur.map(e => e.boss ? e : null), rest = order.filter(e => !e.boss); order = slots.map(x => x || rest.shift()); if(order.every((e, i) => e === cur[i])) return; }
  const dead = S.enemies.filter(e => e.dead);
  const old = S.enemies.slice();
  S.enemies = [...order, ...dead];
  if(!PREVIEW && old.some((e, i) => e !== S.enemies[i])){
    const side = $('#enemySide');
    try { krFlip(() => order.forEach(e => e.el && side.appendChild(e.el))); } catch(x){ order.forEach(e => e.el && side.appendChild(e.el)); }
    sgFx(() => order.forEach(e => sgRepoFx(e)));
  }
  if(!PREVIEW) refreshUI();
}
const sgUnremovable = e => !!(e.boss || e.elite || (S.special && (S.special.boss || S.special.parts)));
async function sgShutdown(h){
  sgS(h).last = {k:'shutdown'}; sgCurtArm(h);
  sgSnd('sgshutdown'); sgFx(() => sgShutdownFx(h));
  sgFloat(h, 'Shutdown!', 'crit-f');
  await sleep(PREVIEW ? 0 : 360);
  for(const e of alive()){
    applyStatus(e, 'weak', 3);
    const saved = {};
    for(const k of plEnemyBuffs(e)){ if(k === 'sgShut') continue; saved[k] = e.status[k]; delete e.status[k]; }
    if(e.passive && !sgUnremovable(e)){ const P = {}; for(const k of ['armor', 'thorns', 'rage', 'bulwark']) if(e.passive[k]){ P[k] = e.passive[k]; e.passive[k] = 0; } if(Object.keys(P).length) saved._passive = P; }
    if(Object.keys(saved).length){ e.sgShutSaved = Object.assign(e.sgShutSaved || {}, saved); }
    e.status.sgShut = 1; e.sgShutRound = S.round;
    if(!PREVIEW) updateUnit(e);
  }
  sgReposition(sgRepoOrder());
  await sleep(PREVIEW ? 0 : 400);
}
function sgShutRestore(e){
  if(!e || !e.status || !e.status.sgShut) return;
  delete e.status.sgShut;
  const sv = e.sgShutSaved; delete e.sgShutSaved;
  if(sv){ if(sv._passive && e.passive) Object.assign(e.passive, sv._passive); for(const k in sv) if(k !== '_passive') e.status[k] = (e.status[k] || 0) + sv[k]; }
  if(!PREVIEW) updateUnit(e);
}
/* ---------- Pop Idol ---------- */
const sgIdolMax = h => h.status && h.status.sgChart ? 30 : 20;
function sgIdolCheer(h, n, quiet){
  if(!h || h.dead || h.spec !== 'popidol' || !n) return 0;
  const g = sgS(h), b = g.cheer; g.cheer = Math.max(0, Math.min(sgIdolMax(h), g.cheer + n)); const d = g.cheer - b;
  if(d > 0){ if(!quiet) sgFloat(h, `+${d} Cheer`, 'gold-f'); sgFx(() => { sgCheerFx(h, d); sgIdolGesture(h); }); }
  if(d < 0){ sgFloat(h, `${d} Cheer`, 'dmg'); sgFx(() => sgCheerLossFx(h)); }
  if(!PREVIEW) updateUnit(h);
  return d;
}
/* Timed Spotlight (sgSpotT, Zahl = Restrunden) und Star Maker (sgStarMade) zaehlen ueberall als Spotlight */
const sgSpotTL = u => !!(u && u.status && !u.dead && ((u.status.sgSpotT || 0) > 0 || (u.status.sgStarMade || 0) > 0));
/* 12.12.: Das Pop Idol steht PERMANENT im Spotlight (zusaetzlich zum Haupt-Spotlight auf dem vordersten Verbuendeten; Status sgSpotIdol, unremovable).
   sgInSpotMain = altes Spotlight (Haupt/Timed/Star Maker): nur das loest Cheer-Regeln des Idols aus (Cheer-Verlust bei Treffern, +1 Cheer pro Treffer). */
const sgInSpotMain = u => !!(u && u.hero && !u.dead && ((S.sgSpot || []).includes(u.id) || sgSpotTL(u)));
const sgIdolPerm = u => !!(u && u.hero && !u.dead && u.spec === 'popidol' && inCombat());
const sgInSpot = u => sgInSpotMain(u) || sgIdolPerm(u);
const sgSpotAll = () => living().filter(sgInSpot);
/* Spotlight-Karten (Collab, Backup Dancers, Glow Up, Solo, Fan Wall, Guest Spot): Ziel = der angeklickte Held, wenn er im Spotlight ist, sonst der erste Spotlight-Held
   (Haupt-Spotlight vor Timed). Radius (s.extra) nimmt weitere Spotlight-Helden dazu: in Formationsreihenfolge nach dem Ziel, rundum. Ohne weiteren Spotlight-Helden: keine Wirkung. */
function sgSpotNext(main, n){ const L = sgSpotAll(), i = L.indexOf(main), rest = i < 0 ? L : L.slice(i + 1).concat(L.slice(0, i)); return rest.slice(0, Math.max(0, n || 0)); }
function sgSpotRecips(h, rec, s){
  const L = sgSpotAll(); if(!L.length) return [];
  const main = rec && sgInSpot(rec) ? rec : (L.find(u => (S.sgSpot || []).includes(u.id)) || L[0]);
  return [main, ...sgSpotNext(main, s && s.extra)];
}
/* Collab, Backup Dancers, Glow Up, Solo: wirken auf JEDEN Spotlight-Helden; Radius: dazu die ersten s.extra Helden ohne Spotlight (Formationsreihenfolge) */
function sgSpotEach(s){ const L = sgSpotAll(); return [...L, ...living().filter(u => !sgInSpot(u)).slice(0, Math.max(0, (s && s.extra) || 0))]; }
const sgPiNotSpot = () => { try { if(!(CND_CTX && CND_CTX.live)) return false; const t = cndDragTgt(); return !!(t && t.hero && !sgInSpot(t)); } catch(e){ return false; } };
function sgPiLines(s, opt){                                              // graue Zusatzzeilen: Ersatzziel und Radius
  const L = [], n = (s && s.extra) || 0; opt = opt || {};
  if(!opt.noFallback) L.push(cnd(sgPiNotSpot(), 'If not in the <b>Spotlight</b>: a Spotlight hero instead.'));
  if(n > 0) L.push(cnd((() => { try { return !!(CND_CTX && CND_CTX.live) && (opt.join || opt.other ? living().some(u => !sgInSpot(u)) : sgSpotAll().length > 1); } catch(e){ return false; } })(),
    opt.other ? `Radius: ${n === 1 ? 'another ally' : n + ' more allies'} without the <b>Spotlight</b> also ${n === 1 ? 'gets' : 'get'} this.` : opt.join ? `Radius: ${n === 1 ? 'another ally also joins' : n + ' more allies also join'} the <b>Spotlight</b>.` : `Radius: also affects ${n === 1 ? 'another' : n + ' more'} <b>Spotlight</b> hero${n > 1 ? 'es' : ''}.`));
  return L;
}
const isIdol0 = u => !!(u && u.spec === 'popidol');
function sgStarPer(h){ return h.status && h.status.sgStagePres ? 2 : 3; }
function sgStarBonus(h){                                                 // Star Power: eigener Bonus bzw. Spotlight-Bonus
  if(!h || !h.hero) return 0;
  if(h.spec === 'popidol') return Math.floor(sgS(h).cheer / sgStarPer(h));
  if(!sgInSpot(h)) return 0;
  let best = 0; for(const i of living()) if(i.spec === 'popidol') best = Math.max(best, Math.floor(sgS(i).cheer / sgStarPer(i)));
  return best * (h.status && h.status.sgStarMade ? 2 : 1);                // Star Maker: Bonus verdoppelt
}
/* Licht-Haltezeit: Der Kegel (Klasse sg-spot) wird erst gezeigt/entfernt, wenn der Strahl/Blitz den Helden erreicht (sgSpotFx),
   sonst leuchtet das Licht schon am Ziel, bevor der Strahl losgeht. Sicherheitsnetz: nach 1,2 s wird immer freigegeben. */
const SG_SPOT_HOLD = new Set(); let sgSpotHoldT = 0;
function sgSpotHoldOn(){ if(PREVIEW || (typeof FASTFWD !== 'undefined' && FASTFWD)) return; for(const x of heroList()) SG_SPOT_HOLD.add(x.id);
  clearTimeout(sgSpotHoldT); sgSpotHoldT = setTimeout(sgSpotHoldOff, 1200); }
function sgSpotHoldOff(){ clearTimeout(sgSpotHoldT); if(!SG_SPOT_HOLD.size) return; SG_SPOT_HOLD.clear(); try { sgSpotSync(); } catch(e){} }
function sgSpotSet(hero, by){
  if(!hero || hero.dead) return;
  sgSpotHoldOn();
  if(hero.spec === 'popidol'){ sgSnd('sgspot'); sgFx(() => sgSpotFx(hero)); return; }   // Idol steht ohnehin immer im Spotlight: belegt keinen Haupt-Platz
  delete hero.status.sgSpotT;                                            // Haupt-Spotlight und Timed Spotlight nie doppelt: Timed verfaellt (Restrunden gehen verloren)
  const max = by && by.status && by.status.sgPrism ? 2 : 1;
  let L = (S.sgSpot || []).filter(id => id !== hero.id && S.heroes[id] && !S.heroes[id].dead);
  L.push(hero.id); while(L.length > max) L.shift();
  S.sgSpot = L;
  for(const x of heroList()){ if(L.includes(x.id)) x.status.sgSpotlight = 1; else delete x.status.sgSpotlight; if(!PREVIEW) updateUnit(x); }
  sgSnd('sgspot'); sgFx(() => sgSpotFx(hero));
  if(typeof piShareSync === 'function') piShareSync();
}
function sgSpotSync(){ if(!PREVIEW) SGL.syncAll(); }   // Lichter: c30/hero_rev/spotlight.js
function sgEncCost(h, c){
  const s = stats(c), n = (s.ax && s.ax.sgEncore) || 0; if(!n) return 0;
  return Math.max(1, n - (h.status.sgSuperstar ? 1 : 0));               // mindestens 1 (Viral Hit macht sie gratis)
}
/* ---------- Kampfstart / Rundenstart / Zugstart ---------- */
const _sgKFS = krFightStart;
krFightStart = function(h){
  _sgKFS(h);
  if(!sgOn(h)) return;
  h.sg = {cheer:0, boo:0, turnCheer:0, last:null, played:[], ear:{}}; delete h.sgCurt; delete h.sgCurtPend; delete h.sgNoArm;
  delete h.sgEnc; delete h.sgDuett; delete h.sgRising; h.sgDT = 0; h.sgViral = 0; h.sgLegUsed = false;
  if(h.spec === 'melody'){ const R = sgRun(h); h.sgMel = R.fav ? [R.fav] : []; h.sgChanged = false; sgMelSync(h); }
  if(h.spec === 'popidol'){ S.sgSpot = []; h.status.sgSpotIdol = 1; }
};
const _sgKFE = krFightEnd;
krFightEnd = function(h){ _sgKFE(h); if(!sgOn(h)) return; delete h.sgEnc; delete h.sgCurt; delete h.sgCurtPend;
  for(const k of ['sgMelancholy', 'sgDrive', 'sgLament', 'sgSpotlight', 'sgSpotIdol', 'sgOvation', 'sgSpotT', 'sgStarMade']) delete h.status[k];
  h.hand = (h.hand || []).filter(c => c.key !== 'sgchangemel'); h.draw = (h.draw || []).filter(c => c.key !== 'sgchangemel'); h.discard = (h.discard || []).filter(c => c.key !== 'sgchangemel'); h.vanished = (h.vanished || []).filter(c => c.key !== 'sgchangemel');
  for(const x of heroList()) delete x.status.sgSpotlight; S.sgSpot = []; };
const _sgKTS = krTurnStart;
krTurnStart = function(h){
  _sgKTS(h);
  delete h.status.sgOvation; h.sgDT = 0; h.sgViral = 0; h.sgCardsTurn = 0; h.sgPlayedTurn = []; delete h.sgEnc;
  for(const c of h.hand || []) delete c.sgZero;
  if(h.status.sgDrawNext){ h.sgDrawBonus = h.status.sgDrawNext; delete h.status.sgDrawNext; } else h.sgDrawBonus = 0;
  if(!sgOn(h) || h.dead) return;
  sgCurtGive(h);
  const g = sgS(h); g.turnCheer = 0;
  if(h.spec === 'dissrapper' && h.status.sgWorldTour){ const n = bcpm(h, 'sgWorldTour', h.status.sgWorldTour); g.cheer += n; g.boo += n; sgFloat(h, `World Tour +${n}/+${n}`, 'gold-f'); }
  if(h.spec === 'popidol'){
    if(h.status.sgChart) sgIdolCheer(h, bcpm(h, 'sgChart', h.status.sgChart));
    h.status.sgSpotIdol = 1;
    if(!(S.sgSpot || []).length){ const o = living().filter(u => u !== h && u.spec !== 'popidol').sort((a, b) => b.maxHp - a.maxHp)[0]; if(o) sgSpotSet(o, h); }
  }
};
/* ---------- Kartenkosten ---------- */
const _sgStats = stats;
stats = function(c){
  const s = _sgStats(c), d = CARDS[c.key];
  if(c.sgZero && c.sgZero === S.fight + ':' + S.round) s.cost = 0;
  if(c.sgTax && !c.tmp) s.cost += c.sgTax;
  if(d && d.char === 'singer' && d.spec === 'melody' && !c.tmp && inCombat()){ const h = heroOfCard(c); if(h) sgMelCostAdj(h, d, s); }
  if(c.sgFreeEnc) s.cost = 0;
  return s;
};
/* ---------- Ausspielen ---------- */
function sgSide(h, d, target){                                           // Choose: welche Seite(n)?
  const both = !!(h.status.sgGoat || h.sgDT > 0);
  const first = target && !target.hero ? 'diss' : 'hype';
  return {first, both};
}
const sgHeadHeal = (h, d) => !!(h && h.spec === 'melody' && sgRun(h).head && d.ax && (d.ax.sgHeal || d.ax.sgHealAll || d.ax.sgReverb || d.ax.sgSonata));
function sgBothCard(h, d){ return !!(d && (d.choose || sgHeadHeal(h, d))); }
const _sgPre = krPre;
krPre = function(h, c, s, d, target, recipient){
  const K = _sgPre(h, c, s, d, target, recipient);
  if(!sgOn(h) && !(s.ax && (s.ax.sgCheerAny || s.ax.sgGiftHype))) return K;
  K.sgSnap = h.spec === 'dissrapper' && d.type !== 'buff' ? sgSnap() : null; if(K.sgSnap){ const q = sgCp(); q.n = 0; q.m.clear(); }
  K.sgTarget = target; K.sgOpt = S.playOpt; K.sgT2 = S.sgT2 ? (S.enemies.find(e => e.id === S.sgT2) || S.heroes[S.sgT2] || null) : null;
  if(h.spec === 'popidol' && s.ax && s.ax.sgEarworm && d.dmg){ const id = c.sgOrig || c.id; const n = (sgS(h).ear[id] || 0); s.dmg += n * s.ax.sgEarworm; }
  if(h.spec === 'popidol' && s.ax && s.ax.sgLaser && s.dmg){ s.hits = Math.max(1, Math.floor(sgS(h).cheer / 5)); }
  if(s.ax && s.ax.sgCrit3 && s.dmg) K.sgCrit3 = true;
  if(d.choose) K.sgSides = sgSide(h, d, target);
  return K;
};
const _sgHit = krHit;
krHit = function(h, s, t, K, amount){
  if(K && K.atk && h && h.hero){ const b = sgStarBonus(h); if(b) amount += b; }
  amount = _sgHit(h, s, t, K, amount);
  if(K && K.atk && K.sgCrit3 && !K.crit && sgEnemyDebuffKeys(t).length >= 3){ amount *= 2; sgFloat(t, 'CRIT!', 'crit-f'); K.crit = true; }
  if(K && K.atk && h && h.status && h.status.sgOvation) amount = Math.round(amount * sgOvMul(h));
  if(h && h.spec === 'dissrapper' && s.ax && s.ax.sgPerDebuff) amount += s.ax.sgPerDebuff * sgEnemyDebuffKeys(t).length;
  return amount;
};
const _sgOnHit = krOnHit;
krOnHit = function(h, s, t, K, dealt){
  const pre = sgEnemyDebuffKeys(t).length;
  _sgOnHit(h, s, t, K, dealt);
  if(h && h.spec === 'dissrapper' && s.ax && s.ax.sgAdLib && pre > 0) K.sgAdLibBoo = (K.sgAdLibBoo || 0) + 1;
};
async function sgSideEffects(h, x, side, t, s){                         // eine Seite einer Choose-Karte
  if(side === 'hype'){
    const r = t && t.hero && !t.dead ? t : h;
    if(x.sgHPower) applyStatus(r, 'power', x.sgHPower);
    if(x.sgHGuard) applyStatus(r, 'guard', x.sgHGuard);
    if(x.sgHGuardAll) living().forEach(u => applyStatus(u, 'guard', x.sgHGuardAll));
    if(x.sgHBlockAll) living().forEach(u => gainBlock(u, x.sgHBlockAll, true));
    if(x.sgHCheer) sgGain(h, x.sgHCheer, 0);
    if(x.sgHRemix){ const g = sgS(h), n = Math.min(g.boo, x.sgHRemix); g.boo -= n; g.cheer += n; if(n) sgFloat(h, `Remix: ${n} Boo → Cheer`, 'gold-f'); }
    sgFx(() => sgHypeFx(h, r));
  } else {
    const e = t && !t.hero && !t.dead ? t : (alive().length ? alive()[0] : null);
    if(e){ if(x.sgDWeak) applyStatus(e, 'weak', x.sgDWeak); if(x.sgDVuln) applyStatus(e, 'vulnerable', x.sgDVuln); sgFx(() => sgDissFx(h, e)); }
    if(x.sgDBoo) sgGain(h, 0, x.sgDBoo);
    if(x.sgDRemix){ const g = sgS(h), n = Math.min(g.cheer, x.sgDRemix); g.cheer -= n; g.boo += n; if(n) sgFloat(h, `Remix: ${n} Cheer → Boo`, 'dmg'); }
  }
  if(!PREVIEW){ updateUnit(h); await sleep(180); }
}
function sgAutoT2(h, side){                                              // zweites Ziel ohne Auswahl (Bot, Zeit abgelaufen)
  if(side === 'diss'){ const al = alive(); return al.slice().sort((a, b) => (sgEnemyDebuffKeys(a).length - sgEnemyDebuffKeys(b).length) || (b.hp - a.hp))[0] || null; }
  const L = living(); return L.slice().sort((a, b) => (b.status.might || 0) + (b.status.power || 0) * 0 - ((a.status.might || 0)) || (b.hp / b.maxHp - a.hp / a.maxHp))[0] || h;
}
const _sgPost = krPost;
krPost = async function(h, c, s, d, K){
  await _sgPost(h, c, s, d, K);
  if(h.dead) return;
  const x = s.ax || {}, tgt = K.sgTarget, rec = tgt && tgt.hero && !tgt.dead ? tgt : h, eT = tgt && !tgt.hero && !tgt.dead ? tgt : null;
  /* ---- allgemein / Melody ---- */
  if(c.key === 'sgcurtain') (h.sgCurt = h.sgCurt || []).push({up:!!c.upgraded});   // Curtain Call: pro gespielter Karte ein Eintrag (Upgrade: Karte kommt sofort)
  if(x.sgChange){ sgChangeMelody(h, K.sgOpt, rec); }
  if(x.sgHeal){ if(sgHeadHeal(h, d) && eT){ sgStrike(h, eT, x.sgHeal); sgFx(() => sgNoteFx(h, eT, '#ffd24a')); } else sgHealOut(h, rec, x.sgHeal); }
  if(x.sgHealAll){ if(sgHeadHeal(h, d) && eT){ for(const e of alive().slice()) sgStrike(h, e, x.sgHealAll); } else living().forEach(u => sgHealOut(h, u, x.sgHealAll, true)); await sleep(PREVIEW ? 0 : 150); }
  if(x.sgReverb){ if(sgHeadHeal(h, d) && eT){ const n = Math.round(h.maxHp * x.sgReverb / 100); for(const e of alive().slice()) sgStrike(h, e, n); }
    else living().forEach(u => sgHealOut(h, u, Math.round(u.maxHp * x.sgReverb / 100), true));
    if(x.sgReverbDraw) living().filter(u => u !== h).forEach(u => drawCards(u, 1)); }
  if(x.sgSonata){ if(!PREVIEW) h.sgSonataFight = S.fight;
    const sv = x.sgSonVal | 0, vals = [30 + sv, 20 + sv, 10 + sv]; if(x.sgSonataLast) vals.push(10 + sv);   // sgSonVal = Value-Gem (c30/valcards.js)
    if(sgHeadHeal(h, d) && eT){ const al = alive(); const fromBack = al.indexOf(eT) > (al.length - 1) / 2; const row = fromBack ? al.slice().reverse() : al; row.slice(0, vals.length).forEach((e, i) => sgStrike(h, e, vals[i] || 10)); }
    else { const F = formationLiving(); const fromBack = F.indexOf(rec) > (F.length - 1) / 2; const row = fromBack ? F.slice().reverse() : F;
      row.forEach((u, i) => { const v = i < vals.length ? vals[i] : (x.sgSonataLast && i === row.length - 1 ? 10 + sv : 0); if(v) sgHealOut(h, u, v, true); }); }
  }
  if(x.sgCleanse) sgCleanse(rec, x.sgCleanse);
  if(x.sgCleanseSelf) sgCleanse(h, 1);
  if(x.sgMelCleanse && sgMelLv(h, 'melancholy')) sgCleanse(rec, sgMelLv(h, 'melancholy'));
  if(x.sgWeakAll){ alive().forEach(e => applyStatus(e, 'weak', x.sgWeakAll)); sgFx(() => alive().forEach(e => sgSoundWaveFx(h, e, '#a08ac8'))); }
  if(x.sgPower) applyStatus(rec, 'power', x.sgPower);
  if(x.sgPowerOther){ const r2 = rec !== h ? rec : (living().filter(u => u !== h).sort((a, b) => b.hp - a.hp)[0] || h); applyStatus(r2, 'power', x.sgPowerOther); }
  if(x.sgPowerAll) living().forEach(u => applyStatus(u, 'power', x.sgPowerAll));
  if(x.sgMightAll) living().forEach(u => applyStatus(u, 'might', x.sgMightAll));
  if(x.sgMarkAll) alive().forEach(e => applyStatus(e, 'mark', x.sgMarkAll));
  if(x.sgDrawNext) applyStatus(rec, 'sgDrawNext', x.sgDrawNext);
  if(x.sgFirstDraw && !(h.sgCardsTurn > 0)) drawCards(h, 1);
  if(x.sgStun && eT){ mindStunEnemy(eT); sgFx(() => sgStunFx(h, eT)); }
  if(x.sgVuln && eT){ applyStatus(eT, 'vulnerable', x.sgVuln); if(x.sgMelWeak && sgMelLv(h, 'melancholy')) applyStatus(eT, 'weak', sgMelLv(h, 'melancholy')); sgFx(() => sgSoundWaveFx(h, eT, '#ff7a3a')); }
  if(x.sgOctave && eT){
    const solo = alive().length === 1; let any = false;
    for(const u of living()){ const k = HERO_DEBUFF_KEYS.find(k => (u.status[k] || 0) > 0); if(!k) continue; const n = u.status[k]; delete u.status[k]; if(!PREVIEW) updateUnit(u);
      const ek = {brittle:'vulnerable', drained:'weak'}[k] || k; const m = solo ? Math.max(1, Math.floor(n / 2)) : n; applyStatus(eT, ek, m); any = true; }
    if(any) sgFx(() => sgOctaveFx(h, eT));
  }
  if(x.sgDuett && rec){ h.sgDuett = rec.id; if(!PREVIEW) living().forEach(updateUnit); }
  if(x.sgRising && rec){ h.sgRising = rec.id; if(!PREVIEW) living().forEach(updateUnit); }
  if(x.sgDrawSelf) drawCards(h, x.sgDrawSelf);
  if(x.sgEnergy && rec && rec.spec !== 'melody'){ rec.energy = Math.min(MAX_SAVED_ENERGY, rec.energy + x.sgEnergy); sgFloat(rec, `+${x.sgEnergy} Energy`, 'blk'); }
  if(x.sgCresc && rec) applyStatus(rec, 'power', Math.min(x.sgCresc, (h.sgCardsTurn || 0)));
  if(x.sgRequiem){ S.sgRequiem = {round:S.round, n:x.sgRequiem}; if(!PREVIEW) living().forEach(updateUnit); }
  if(x.sgSingSong){ const n = h.energy; h.energy = 0; const got = new Set(); const others = living().filter(u => u !== h && u.spec !== 'melody');
    for(let k = 0; k < n && others.length; k++){ const open = others.filter(o => o.energy < MAX_SAVED_ENERGY); if(!open.length) break; const lo = Math.min(...open.map(o => o.energy)); const u = pick(open.filter(o => o.energy === lo));   // zuerst an die mit der wenigsten Energie, nichts verfällt
 u.energy = Math.min(MAX_SAVED_ENERGY, u.energy + 1); got.add(u); sgFx(() => sgNoteFx(h, u, '#ffd24a')); }
    got.forEach(u => { sgFloat(u, 'Energy!', 'blk'); if(x.sgSingDraw) drawCards(u, 1); if(!PREVIEW) updateUnit(u); }); }
  if(x.sgHeadphones){ const R = sgRun(h); R.head = true; R.headPct = x.headPct || 50; R.extraUp = (R.extraUp || 0) + 1; h.sgMel = []; sgMelSync(h); h.hand = h.hand.filter(y => y.key !== 'sgchangemel'); sgFloat(h, 'Headphones on!', 'crit-f'); sgFx(() => sgHeadFx(h)); }
  if(x.sgFavourite){ const R = sgRun(h); R.extraUp = (R.extraUp || 0) + 1; h.deck = h.deck.filter(y => y.key !== 'sgpolyphony');
    if((h.sgMel || []).length){ R.fav = h.sgMel[h.sgMel.length - 1]; h.sgMel = [R.fav]; sgMelSync(h); h.hand = h.hand.filter(y => y.key !== 'sgchangemel'); sgFloat(h, 'Favourite Song!', 'crit-f'); }
    else { R.favPending = true; sgFloat(h, 'Choose your Favourite Song!', 'status-f'); h.hand = h.hand.filter(y => y.key !== 'sgchangemel'); h.hand.unshift({...newCard('sgchangemel'), tmp:true, sgTok:true}); } }
  if(x.sgCheerAny){ const m = living().find(u => u.spec === 'melody'), r2 = living().find(u => u.spec === 'dissrapper'), p2 = living().find(u => u.spec === 'popidol');
    if(m) sgMelCheer(m, x.sgCheerAny); else if(r2) sgGain(r2, x.sgCheerAny, 0); else if(p2) sgIdolCheer(p2, x.sgCheerAny); }
  if(x.sgGiftHype){ if(h.spec === 'dissrapper') sgGain(h, x.sgGiftHype, x.sgGiftHype); else if(h.spec === 'popidol') sgIdolCheer(h, x.sgGiftHype); else if(h.spec === 'melody') sgMelCheer(h, x.sgGiftHype); }
  if(x.sgGemBlock) gainBlock(rec, x.sgGemBlock, true);
  if(x.sgGemHype && h.spec === 'dissrapper'){ if(tgt && !tgt.hero) sgGain(h, 0, x.sgGemHype); else sgGain(h, x.sgGemHype, 0); }
  /* ---- Diss Rapper ---- */
  if(h.spec === 'dissrapper'){
    if(K.sgSides){ const sd = K.sgSides, other = sd.first === 'hype' ? 'diss' : 'hype';
      await sgSideEffects(h, x, sd.first, tgt, s);
      if(sd.both){ if(!h.status.sgGoat && h.sgDT > 0) h.sgDT--;
        let t2 = K.sgT2; if(!t2 || t2.dead || (other === 'diss') !== !t2.hero) t2 = sgAutoT2(h, other);
        await sgSideEffects(h, x, other, t2, s); sgFloat(h, 'Both sides!', 'crit-f'); } }
    if(x.sgDoubleTime){ h.sgDT = (h.sgDT || 0) + 1; if(!PREVIEW) updateUnit(h); }
    if(x.sgMark && eT) applyStatus(eT, 'mark', x.sgMark);
    if(x.sgBlockPerCheer) gainBlock(h, Math.floor(sgS(h).cheer / 2), true);
    if(x.sgBeef && eT){ applyStatus(eT, 'vulnerable', x.sgBeef); const f = formationLiving()[0] || h; eT.dmTaunt = true; eT.status.taunted = 1; eT.tauntBy = f.id; if(!PREVIEW) updateUnit(eT); sgFloat(eT, 'Beef!', 'dmg'); sgFx(() => sgDissFx(h, eT)); }
    if(x.sgFreestyle && sgS(h).cheer === sgS(h).boo){ h.energy = Math.min(MAX_SAVED_ENERGY, h.energy + 1); sgFloat(h, '+1 Energy', 'blk'); }
    if(x.sgDissTrack && eT){ for(const k of ['weak', 'vulnerable', ...(x.sgDissTrack > 1 ? ['mark'] : [])]) if(eT.status[k]) applyStatus(eT, k, eT.status[k]); sgFx(() => sgDissFx(h, eT, true)); }
    if(x.sgCallOut && eT){ const al = alive(); if(al[0] !== eT){ sgReposition([eT, ...al.filter(e => e !== eT)]); sgFloat(eT, 'Called out!', 'status-f'); } applyStatus(eT, 'vulnerable', x.sgCallOut); }
    if(x.sgMicDrop && eT){ const g = sgS(h), n = g.boo; g.boo = 0; if(!PREVIEW) updateUnit(h); sgSnd('sgmicdrop'); sgFx(() => sgMicDropFx(h, eT)); await sleep(PREVIEW ? 0 : 380); if(n) sgStrike(h, eT, n * x.sgMicDrop, {buffs:true}); else sgFloat(h, 'No Boo', 'status-f'); }
    if(x.sgCrowdSurf){ const g = sgS(h), n = g.cheer; g.cheer = 0; if(!PREVIEW) updateUnit(h); if(n) living().forEach(u => gainBlock(u, n * x.sgCrowdSurf, true)); sgFx(() => sgCrowdFx(h)); }
    if(x.sgFeature && rec){ for(const k of ['might', 'power']) if(rec.status[k]) applyStatus(rec, k, rec.status[k]); sgFx(() => sgHypeFx(h, rec)); }
    if(x.sgCancel && eT){ const D = sgEnemyDebuffKeys(eT).filter(k => k !== 'taunted' && k !== 'sgShut'); for(const e of alive()) if(e !== eT) D.forEach(k => applyStatus(e, k, eT.status[k])); sgFx(() => alive().forEach(e => e !== eT && sgDissFx(h, e))); }
    if(x.sgTrigOv || x.sgTrigSh || x.sgTrigTu){ h.sgNoArm = true; try { if(x.sgTrigTu) await sgTumult(h, c.sgN || 10); else if(x.sgTrigOv) await sgOvation(h); else await sgShutdown(h); } finally { h.sgNoArm = false; } }
    if(K.sgAdLibBoo) sgGain(h, 0, K.sgAdLibBoo);
    if(x.sgKillCheer && K.killed) sgGain(h, x.sgKillCheer, 0);
    if(K.sgSnap){ const dc = sgDiffCount(K.sgSnap, sgCp()); if(dc.cheer || dc.boo) sgGain(h, dc.cheer, dc.boo); }
    await sgCheckThresholds(h);
  }
  /* ---- Pop Idol ---- */
  if(h.spec === 'popidol'){
    if(x.sgCheer) sgIdolCheer(h, x.sgCheer);
    if(x.sgBlockPerCheer) gainBlock(h, Math.floor(sgS(h).cheer / 2), true);
    if(x.sgSpotMove) sgSpotSet(rec, h);
    if(x.sgSpotTake) sgSpotSet(h, h);
    if(x.sgGuardSelf) applyStatus(h, 'guard', x.sgGuardSelf);
    if(x.sgViral){ h.sgViral = (h.sgViral || 0) + 1; if(!PREVIEW) updateUnit(h); }
    if(x.sgBackup) sgSpotEach(s).forEach(u => gainBlock(u, x.sgBackup, true));
    if(x.sgCollab) sgSpotEach(s).forEach(u => { if(u && !u.dead){ if(u.spec !== 'melody'){ u.energy = Math.min(MAX_SAVED_ENERGY, u.energy + x.sgCollab); sgFloat(u, `+${x.sgCollab} Energy`, 'blk'); } applyStatus(u, 'sgDrawNext', 2); } });
    if(x.sgSRO){ const n = alive().filter(e => e.intent && e.intent.dmg > 0).length; if(n) sgIdolCheer(h, n); }
    if(x.sgMeet){ if(sgS(h).cheer >= 5){ sgIdolCheer(h, -5); living().forEach(u => m2Heal(h, u, x.sgMeet)); sgFx(() => sgCrowdFx(h)); } }
    if(x.sgGrand && eT){ const g = sgS(h), n = g.cheer; g.cheer = 0; if(!PREVIEW) updateUnit(h); sgSnd('sgfinale'); sgFx(() => sgFinaleFx(h, eT)); await sleep(PREVIEW ? 0 : 420); if(n) sgStrike(h, eT, n * x.sgGrand, {buffs:true}); else sgFloat(h, 'No Cheer', 'status-f'); }
    if(x.sgEncAll){ const L = h.discard.filter(y => { const sy = stats(y); return sy.ax && sy.ax.sgEncore; }); h.discard = h.discard.filter(y => !L.includes(y)); L.forEach(y => { y.sgZero = S.fight + ':' + S.round; h.hand.push(y); }); if(L.length) sgFloat(h, `${L.length} Encore card${L.length > 1 ? 's' : ''} return`, 'status-f'); }
    if(x.sgBlind){ S.sgBlind = {round:S.round, n:x.sgBlind}; if(!PREVIEW) living().forEach(updateUnit); sgFx(() => alive().forEach(e => sgSoundWaveFx(h, e, '#ffffff'))); }
    if(x.sgOMT) K.sgOMT = true;
    if(s.ax && s.ax.sgEarworm){ const id = c.sgOrig || c.id; sgS(h).ear[id] = (sgS(h).ear[id] || 0) + 1; }
  }
};
function sgCleanse(u, n){
  if(!u || u.dead) return;
  for(let k = 0; k < n; k++){ const key = HERO_DEBUFF_KEYS.find(q => (u.status[q] || 0) > 0); if(!key) break; delete u.status[key]; sgFloat(u, `${STATUS_LABEL[key] || key} removed`, 'heal-f'); }
  sgFx(() => sgCleanseFx(u)); if(!PREVIEW) updateUnit(u);
}
/* ---------- Rahmen um jede gespielte Karte: Cheer der Melody, Star Power, Encore, One More Time ---------- */
const _sgPCI = playCardInner;
playCardInner = async function(h, i, target){
  const c = h.hand[i]; if(!c) return _sgPCI(h, i, target);
  const d = CARDS[c.key], replay = !!c.sgEcho, omt = !!(stats(c).ax && stats(c).ax.sgOMT);
  if(h.sgEnc) delete h.sgEnc;
  const tid = target ? target.id : null;
  let paid = 0; try { paid = stats(c).cost || 0; } catch(e){}   // 01.12.: 0-Kosten-Karten geben Melody kein Cheer
  const r = await _sgPCI(h, i, target);
  if(h.dead || !inCombat()) return r;
  if(!replay){
    if(!c.sgTok && paid > 0) sgAllyPlayed(h);
    if(sgOn(h)){ h.sgCardsTurn = (h.sgCardsTurn || 0) + 1; (h.sgPlayedTurn = h.sgPlayedTurn || []).push({c, tid}); }
    if(h.spec === 'popidol' && sgS(h).turnCheer < 3){ sgS(h).turnCheer++; sgIdolCheer(h, 1, true); }
  }
  if(h.spec === 'popidol' && !PREVIEW){
    if(omt) await sgOneMoreTime(h, c);
    else if(!c.sgOmtCopy){ const cost = sgEncCost(h, c.sgSrc || c); if(cost > 0 || ((c.sgSrc || c) && stats(c.sgSrc || c).ax && stats(c.sgSrc || c).ax.sgEncore)) sgOfferEncore(h, c.sgSrc || c, tid); }
  }
  if(!PREVIEW) refreshUI();
  return r;
};
function sgOfferEncore(h, src, tid){
  const cost = h.sgViral > 0 ? 0 : sgEncCost(h, src);
  if(!src || sgS(h).cheer < cost || !alive().length) return;
  h.sgEnc = {card:src.id, key:src.key, cost, tid, up:!!src.upgraded, foil:isFoil(src), gems:(src.gems || []).map(g => ({...g})), bonusDmg:src.bonusDmg || 0, orig:src.sgOrig || src.id, ...(src.rune ? {rune:{...src.rune}} : {})};   // Rune kommt mit (24.12. Nutzer)
  sgEncUI(h);
}
async function sgDoEncore(h){
  const E = h.sgEnc; if(!E || h.dead || h.turnDone) return; delete h.sgEnc; sgEncUI(h);
  const free = h.sgViral > 0; const cost = free ? 0 : E.cost;
  if(sgS(h).cheer < cost) return;
  if(free){ h.sgViral--; if(!PREVIEW) updateUnit(h); }
  if(cost) sgIdolCheer(h, -cost, true);
  sgFloat(h, `Encore!${cost ? ` −${cost} Cheer` : ''}`, 'crit-f'); sgSnd('sgencore'); sgFx(() => sgEncoreFx(h));
  if(h.status.sgSuperstar) drawCards(h, c3fx(h, 'sgSuperstar') ? 2 : 1);
  const copy = {...newCard(E.key), tmp:true, sgEcho:true, upgraded:E.up, foil:E.foil, gems:E.gems, bonusDmg:E.bonusDmg, sgOrig:E.orig, ...(E.rune ? {rune:{...E.rune}} : {})};
  copy.sgSrc = {id:E.card, key:E.key, upgraded:E.up, foil:E.foil, gems:E.gems, bonusDmg:E.bonusDmg, sgOrig:E.orig, ...(E.rune ? {rune:{...E.rune}} : {})};
  h.hand.push(copy);
  let t = E.tid ? (S.enemies.find(e => e.id === E.tid && !e.dead) || (S.heroes[E.tid] && !S.heroes[E.tid].dead ? S.heroes[E.tid] : null)) : null;
  if(!t && needsTarget(stats(copy)) && alive().length) t = alive()[0];
  await sleep(PREVIEW ? 0 : 260);
  await playCard(h, h.hand.indexOf(copy), t);
  if(h.turnPlayed && h.turnPlayed[copy.id]) delete h.turnPlayed[copy.id];
}
async function sgOneMoreTime(h, self){
  const L = (h.sgPlayedTurn || []).filter(p => p.c !== self && CARDS[p.c.key].type !== 'buff' && !p.c.sgTok && !(stats(p.c).ax && stats(p.c).ax.sgOMT));
  if(!L.length) return;
  sgFloat(h, 'One More Time!', 'crit-f'); sgSnd('sgencore'); sgFx(() => sgEncoreFx(h, true));
  for(const p of L){
    if(h.dead || !alive().length) break;
    const src = p.c, copy = {...newCard(src.key), tmp:true, sgEcho:true, sgOmtCopy:true, upgraded:!!src.upgraded, foil:isFoil(src), gems:(src.gems || []).map(g => ({...g})), bonusDmg:src.bonusDmg || 0, sgOrig:src.sgOrig || src.id, ...(src.rune ? {rune:{...src.rune}} : {})};
    h.hand.push(copy);
    const sc = stats(copy), dd = CARDS[copy.key];
    const t = needsTarget(sc) || sc.dmg ? pick(alive()) : (heroTargetable(dd) || dd.choose) ? (dd.choose && rng() < .5 && alive().length ? pick(alive()) : pick(living())) : null;
    await sleep(PREVIEW ? 0 : 300);
    await playCard(h, h.hand.indexOf(copy), t);
  }
}
/* ---------- Treffer auf Helden (Pop Idol, Spotlight, Blinding Lights) ---------- */
const _sgDD = dealDamage;
dealDamage = function(t, amount){
  const atk = S.actor, enemyHit = t && t.hero && atk && !atk.hero && !S.dotTick && !S.piSub;   // piSub: Anteil aus Shared Spotlight loest Cheer/Blinding nicht noch einmal aus
  const dmg = _sgDD(t, amount);
  if(!enemyHit || t.dead) return dmg;
  const spot = sgInSpotMain(t);                                         // Cheer-Regeln nur fuers Haupt-/Timed-Spotlight (Idol-Dauerspot zaehlt hier nicht)
  if(t.spec === 'popidol'){
    if(t.status.sgShowGo) sgIdolCheer(t, c3fx(t, 'sgShowGo') ? 2 : 1);
    else if(dmg > 0 && !spot && sgIdolCheer(t, -4) < 0 && window.clsHidCheer) clsHidCheer(t);   // Nutzer 05.12.: -4 pro unblockten Treffer (auch je Treffer eines Mehrfachangriffs)
  }
  if(spot) for(const i of living()) if(i.spec === 'popidol') sgIdolCheer(i, 1);
  if(sgInSpot(t)){
    if(S.sgBlind && S.sgBlind.round === S.round && !atk.dead){ const by = living().find(x => x.spec === 'popidol') || t; const n = S.sgBlind.n; setTimeout(() => {}, 0); sgStrike(by, atk, n); } }
  return dmg;
};
/* ---------- Requiem, Legends Never Die ---------- */
function sgSave(t){
  if(!t || !t.hero || t.hp > 0 || t.dead) return;
  if(S.sgRequiem && S.sgRequiem.round === S.round){ const n = S.sgRequiem.n; S.sgRequiem = null; t.hp = 1; if(!PREVIEW) living().forEach(updateUnit); sgFx(() => sgRequiemFx(t)); heal(t, n);   /* sofort: Timer = Koop-Desync */ return; }
  if(t.spec === 'popidol' && t.status.sgLegends && !t.sgLegUsed){ t.sgLegUsed = true; t.hp = c3fx(t, 'sgLegends') ? Math.min(t.maxHp, 10) : 1; const up = t.status.sgLegends >= 2; delete t.status.sgLegends;
    sgS(t).cheer = sgIdolMax(t); sgSpotSet(t, t); if(up) gainBlock(t, 15, true); sgFloat(t, 'Legends Never Die!', 'crit-f'); sgSnd('sgencore'); sgFx(() => sgLegendFx(t)); if(!PREVIEW) updateUnit(t); }
}
const _sgImm = m2Immortal;
m2Immortal = function(t){ _sgImm(t); sgSave(t); };
const _sgCHD = checkHeroDeaths;
checkHeroDeaths = function(){ try { heroList().forEach(sgSave); } catch(e){} return _sgCHD.apply(this, arguments); };
/* ---------- Gegner hat gehandelt: Shutdown endet ---------- */
const _sgEA = dmEnemyActed;
dmEnemyActed = function(e){ _sgEA(e); if(e && e.status && e.status.sgShut && e.sgShutRound !== undefined) sgShutRestore(e); };
/* ---------- Aktionen ---------- */
const _sgExec = execute;
execute = async function(a){
  const h = a && a.h ? S.heroes[a.h] : null;
  if(a && a.t === 'sgencore'){ if(S.phase === 'hero' && h && !h.dead && !h.turnDone && h.sgEnc) await sgDoEncore(h); return; }
  if(a && a.t === 'sgencno'){ if(h){ delete h.sgEnc; sgEncUI(h); } return; }
  if(a && a.t === 'play') S.sgT2 = a.target2 || null;
  if(a && (a.t === 'rest' || a.t === 'unsocket') && h){ const p = S.post[a.h]; if(p && p.sgUpOnly) return; }
  if(a && a.t === 'campup' && h){ const p = S.post[a.h]; const R = sgRun(h); const r = await _sgExec(a);
    if(p && p.upgradeDone && R.extraUp > 0){ R.extraUp--; p.upgradeDone = false; p.sgUpOnly = true; sgFloat(h, 'One more upgrade!', 'gold-f'); }
    return r; }
  if(a && a.t === 'end' && h && h.sgEnc){ delete h.sgEnc; sgEncUI(h); }
  return _sgExec(a);
};
/* ---------- Rundenstart: Change Melody, Ovation endet, Extra-Karten ---------- */
const _sgSTT = startTeamTurn;
startTeamTurn = async function(){
  for(const h of heroList()) if(!h.dead) sgGiveChangeCard(h);
  if(S.sgRequiem && S.sgRequiem.round !== S.round) S.sgRequiem = null;
  sgSpotSync();
  const r = await _sgSTT.apply(this, arguments);
  /* World Tour & Co.: Cheer/Boo aus Rundenstart-Effekten loesen Tumult/Ovation/Shutdown sofort aus (nach Block-Reset, Ziehen, allen Rundenstart-Effekten), ohne dass eine Karte gespielt werden muss */
  try { if(S.phase === 'hero') for(const h of heroList()) if(h.spec === 'dissrapper' && !h.dead && alive().length) await sgCheckThresholds(h); } catch(x){ console.error('sg turnstart thresholds', x); }
  return r;
};
/* ---------- Kartenpool: Favourite Song / Headphones / Polyphony schließen sich aus ---------- */
function sgPoolOk(h, k){
  if(!h || h.spec !== 'melody') return true;
  const R = sgRun(h);
  if(R.head && (k === 'sgpolyphony' || k === 'sgfavourite' || k === 'sgheadphones')) return false;
  if(R.fav && (k === 'sgpolyphony' || k === 'sgheadphones' || k === 'sgfavourite')) return false;
  return true;
}
const _sgPool = cardPool;
cardPool = function(heroId, spec){ const L = _sgPool(heroId, spec); const h = S.heroes && S.heroes[heroId]; return h && h.spec === 'melody' ? L.filter(k => sgPoolOk(h, k)) : L; };
/* ---------- Edelsteine ---------- */
const _sgGem = krGem;
krGem = function(s, type, t, f){
  if(type === 'harmonygem'){ s.ax = {...(s.ax || {}), sgGemBlock:((s.ax || {}).sgGemBlock || 0) + 2 * (t - 1) * f}; return true; }
  if(type === 'hypegem'){ s.ax = {...(s.ax || {}), sgGemHype:((s.ax || {}).sgGemHype || 0) + (t >= 5 ? 2 : 1) * f}; return true; }
  if(type === 'encoregem'){ const n = sgGemEnc(t); const cur = (s.ax || {}).sgEncore; s.ax = {...(s.ax || {}), sgEncore:cur ? Math.min(cur, n) : n}; return true; }   // Encore überall 1 Cheer billiger
  return _sgGem(s, type, t, f);
};
const _sgDP = krDescPost;
krDescPost = function(c, s, d, L){
  _sgDP(c, s, d, L);
  const x = s.ax || {};
  if(x.sgEncore && !(d.ax && d.ax.sgEncore)) L.push(`<b>Encore ${x.sgEncore}</b>.`);
  if(x.sgGemBlock) L.push(`The hero (or you) also gains <b>${x.sgGemBlock}</b> Block.`);
  if(x.sgGemHype) L.push(`Gain <b>${x.sgGemHype}</b> Cheer (hero target) or Boo (enemy target).`);
};
const _sgKW = krKeywords;
krKeywords = function(c, s, d, add){
  _sgKW(c, s, d, add);
  if(!d || (d.char !== 'singer' && !(s.ax && (s.ax.sgEncore || s.ax.sgGemHype)))) return;
  const x = s.ax || {}, txt = JSON.stringify(x);
  if(x.sgEncore) add('Encore');
  if(d.choose) add('Choose');
  if(x.sgSpotMove || x.sgSpotTake || x.sgBackup || x.sgCollab || x.sgBlind || (s.buff && ['sgPrism', 'sgLegends'].includes(s.buff.key))) add('Spotlight');
  if(x.sgChange) add('Change Melody');
  if(x.sgMelCleanse || x.sgMelWeak) add('Melancholy');
  if(x.sgCallOut) add('Reposition');
  if(x.sgStun) add('Stun');
  if(x.sgTrigOv) add('Ovation'); if(x.sgTrigSh) add('Shutdown'); if(x.sgTrigTu) add('Tumult');
  if(s.buff && s.buff.key === 'sgPlatinum'){ add('Ovation'); add('Shutdown'); }
  if(s.buff && s.buff.key === 'sgRiot') add('Tumult');
  if(s.buff && s.buff.key === 'sgCurtain'){ add('Ovation'); add('Shutdown'); add('Tumult'); }
  if(s.buff && s.buff.key === 'sgStagePres') add('Star Power');
};

/* ---------- Curtain Call (Diss Rapper, Legendary Power, Umbau 26.12.): jede Ovation/Shutdown/Tumult gibt pro gespieltem Curtain Call eine 0-Kosten-Karte,
   die genau diesen Effekt noch einmal ausloest (Tumult mit gleich vielen Treffern). Normal im naechsten Zug, mit Upgrade sofort. Was diese Karten ausloesen, zaehlt nicht (sgNoArm). ---------- */
const SG_REP = {ovation:'sgrepov', shutdown:'sgrepsh', tumult:'sgreptu'};
function sgCurtArm(h){
  if(PREVIEW || h.spec !== 'dissrapper' || h.sgNoArm || !h.status.sgCurtain || !h.sgCurt || !h.sgCurt.length) return;
  const L = sgS(h).last; if(!L || !SG_REP[L.k]) return;
  const P = Array.isArray(h.sgCurtPend) ? h.sgCurtPend : (h.sgCurtPend = []), now = [];
  for(const e of h.sgCurt){ const r = {k:L.k, ...(L.n ? {n:L.n} : {})}; if(e.up && !h.turnDone && h.hand.length + now.length < MAX_HAND) now.push(r); else P.push(r); }
  sgCurtPut(h, now);
}
function sgCurtPut(h, list){
  if(!list.length) return;
  for(const r of list) h.hand.push({...newCard(SG_REP[r.k]), sgGen:1, ...(r.n ? {sgN:r.n} : {})});
  for(const k in SG_REP){ const n = list.filter(r => r.k === k).length; if(!n) continue; const nm = CARDS[SG_REP[k]].name;
    sgFloat(h, `+${n} ${nm}`, 'gold-f'); try { histNote(`+${n > 1 ? n + ' ' : ''}${nm} to the hand (Curtain Call)`); } catch(e){} }
  updateUnit(h); try { renderHand(); } catch(e){}
}
function sgCurtGive(h){ const P = Array.isArray(h.sgCurtPend) ? h.sgCurtPend : []; h.sgCurtPend = []; if(!PREVIEW && h.sgCurt && h.sgCurt.length && h.status.sgCurtain) sgCurtPut(h, P); }
{ const _cd = cardDesc;
  cardDesc = function(c){ let out = _cd.apply(this, arguments); const K = w => `<span class="kwy">${w}</span>`;
    if(c && c.key === 'sgcurtain') out = out.replace(/(<b class="buffline">Until the end of the fight:<\/b> )[\s\S]*?next turn\./, (m, a1) => `${a1}After each ${K('Ovation')}, ${K('Shutdown')} or ${K('Tumult')}, add a 0-cost card that triggers it again to your hand ${c.upgraded ? '<b class="up">this turn</b>' : 'next turn'}.`);
    if(c && c.key === 'sgreptu' && c.sgN) out = out.replace(/(Trigger (?:<[^>]+>)?Tumult(?:<\/[^>]+>)?)\./, `$1 with <b>${c.sgN}</b> hits.`);
    return out; }; }
{ const _sk = showKeywords;                                              // Vorschau der drei Karten, die Curtain Call geben kann
  showKeywords = function(el, c){ _sk.apply(this, arguments);
    try { if(!c || c.key !== 'sgcurtain' || PREVIEW || document.getElementById('kwPrev')) return;
      const st = $('#stage'), sr = st.getBoundingClientRect(), k = stageScale(), r = el.getBoundingClientRect(), box = document.getElementById('kwPanel');
      const pv = document.createElement('div'); pv.id = 'kwPrev'; pv.innerHTML = '<div class="kwpt">Creates one of these</div>';
      const col = document.createElement('div'); col.style.cssText = 'zoom:.94;display:flex;flex-direction:column;gap:5px'; pv.appendChild(col);
      for(const q in SG_REP) col.appendChild(makeCard({id:'pv-' + SG_REP[q], key:SG_REP[q], gems:[]}));
      st.appendChild(pv);
      const bw = 150, bh = pv.offsetHeight || 700, sc = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
      const cr = {l:(r.left - sr.left) / k, r:(r.right - sr.left) / k, t:(r.top - sr.top) / k, b:(r.bottom - sr.top) / k};
      const pr = box && box.style.display !== 'none' ? {l:parseFloat(box.style.left), t:parseFloat(box.style.top), r:parseFloat(box.style.left) + (box.offsetWidth || 250), b:parseFloat(box.style.top) + box.offsetHeight} : null;
      const top = sc(cr.t - 30, 4, Math.max(4, 720 - bh - 4)), hit = (x, y, o) => o && x < o.r + 6 && x + bw > o.l - 6 && y < o.b + 6 && y + bh > o.t - 6;
      const cands = [cr.l - bw - 14, cr.r + 14, pr ? pr.r + 10 : null, pr ? pr.l - bw - 10 : null].filter(v => v !== null && v >= 4 && v + bw <= 1276);
      let px = cands.find(x => !hit(x, top, pr) && !hit(x, top, cr)); if(px === undefined) px = sc(cr.l - bw - 14, 4, 1126);
      pv.style.left = px + 'px'; pv.style.top = top + 'px';
    } catch(e){} }; }
/* Nutzer 05.12.: Prismatic Stage setzt das Spotlight zusaetzlich auf einen zufaelligen zweiten Helden (geteilter rng, Koop) */
{ const _pcPr = playCard; playCard = async function(h, i){
    const c = h && h.hand ? h.hand[i] : null, isPr = !PREVIEW && c && c.key === 'sgprismatic';
    const r = await _pcPr.apply(this, arguments);
    try { if(isPr && !h.hand.includes(c)){ const L = living().filter(x => x.spec !== 'popidol' && !(S.sgSpot || []).includes(x.id));
      if(L.length){ const pick = L[Math.floor(rng() * L.length)]; sgSpotSet(pick, h); let L2 = L.filter(x => x !== pick); const mx = 1 + (typeof c3Cps === 'function' ? c3Cps(h, 'sgPrism') : 1); while((S.sgSpot || []).length < mx && L2.length){ const p2 = L2[Math.floor(rng() * L2.length)]; sgSpotSet(p2, h); L2 = L2.filter(x => x !== p2); } } } } catch(x){ console.error('prism', x); }
    return r; }; }
/* Nutzer 05.12.: Blinding Lights endet mit dem Kampf (S.round beginnt im naechsten Kampf wieder bei 1) */
{ const _sfBl = startFight; startFight = function(){ delete S.sgBlind; return _sfBl.apply(this, arguments); }; }
