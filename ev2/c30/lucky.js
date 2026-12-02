/* ===== Thief: Lucky Streak (02.12.) – Würfelglück =====
   15 neue Thief-Karten (Roll, Jackpot, Luck, Hot Streak, Rigged) + Spec-Edelstein "Lucky".
   Zentrale Wurf-Funktion thRoll(h, opt): läuft über den Spiel-RNG (rng()), daher Koop-sicher (Aktions-Log / stateHash).
   Reihenfolge eines Wurfs: Rigged (Ergebnis 6, kein Luck-Verbrauch) | Luck (1 Luck ab, zweimal würfeln, der höhere zählt) | normal;
   danach Lady Luck (1 zählt als 6, ab Stufe 2 auch die 2). 6 = Jackpot (Hot Streak +1, Hot Dice, Shared Fortune), 1 oder 2 = +1 Luck
   (nicht, wenn Lady Luck daraus eine 6 gemacht hat), dann Sore Loser.
   Heldenzustand (alles deterministisch): h.thLuck (max 5, mit Prismatic-Lucky-Edelstein im Deck 6), h.thStreak (max 10), h.thRigged.
   Alles endet mit dem Kampf (krFightStart / krFightEnd). Statussymbole werden in updateUnit abgeleitet (thLuck, thStreak, thRigged).
   Buffs (echt, stapeln durch Addieren): thSore, thHotDice, thShared; Stufen-Buff (BUFF_LEVEL_KEYS): thLady.
   ax: thRoll (Anzahl Würfe), thAdd (Wurf zum Schaden), thAddB (Wurf zum Block), thGold/thJDraw/thEnergyJ/thVuln (Jackpot-Zeilen),
       thAgain (Let It Ride), thPair (Snake Eyes), thPer (Schaden pro Hot Streak), thRig (Rigged), thSide (Ziel zieht), gemLuck (Lucky-Edelstein). */
const TH_LUCK_MAX = 5, TH_STREAK_MAX = 10;
Object.assign(SVG, TH_ICONS);
for(const k in TH_ARTS){ CARD_ART[k] = TH_ARTS[k]; SVG['card_' + k] = `<svg width="54" height="54" viewBox="0 0 54 54">${TH_ARTS[k]}</svg>`; }
GLOSS_STATUS.push(
  ['thRollIcon', 'Roll', 'Roll a die (1 to 6). A 6 is a Jackpot. A 1 or 2 gives you 1 Luck.'],
  ['thJackpotIcon', 'Jackpot', 'A roll of 6. Each Jackpot adds 1 Hot Streak.'],
  ['thLuckIcon', 'Luck', 'Max 5. When you roll, spend 1 Luck: roll twice and keep the higher result. Ends with the fight.'],
  ['thStreakIcon', 'Hot Streak', 'Jackpots you hit this fight (max 10). Some cards grow stronger with it. Ends with the fight.'],
  ['thRiggedIcon', 'Rigged', 'Your next roll is a Jackpot. The roll does not use up Luck.'],
  ['thSoreIcon', 'Sore Loser (Buff)', 'Until the end of the fight: whenever you roll 1 or 2, deal 5 damage to a random enemy and gain 5 Block (upgraded 7).'],
  ['thHotDiceIcon', 'Hot Dice (Buff)', 'Until the end of the fight: whenever you hit a Jackpot, deal 8 damage to ALL enemies (upgraded 11).'],
  ['thLadyIcon', 'Lady Luck (Buff)', 'Until the end of the fight: whenever you roll a 1, it counts as a 6. Playing it twice also turns a 2 into a 6.'],
  ['thSharedIcon', 'Shared Fortune (Buff)', 'Until the end of the fight: whenever you hit a Jackpot, ALL heroes gain 1 Energy. Playing it again adds to it.']);
Object.assign(KW_TERMS, {'Jackpot':['Jackpots', 'Jackpot'], 'Roll':['Roll', 'roll'], 'Luck':['Luck'], 'Hot Streak':['Hot Streak'], 'Rigged':['Rigged']});
try { KW_SCAN = null; } catch(e){}
BUFF_LEVEL_KEYS.thLady = 'max';
/* Luck-Maximum: 5, mit einem Prismatic-Lucky-Edelstein in einer Karte des Decks 6 */
const thLuckMax = h => TH_LUCK_MAX + (h && (h.deck || []).some(c => (c.gems || []).some(g => g.type === 'luckgem' && g.tier >= 6)) ? 1 : 0);
const thLuckN = h => Math.min(h && h.thLuck || 0, thLuckMax(h));
Object.assign(STATUS, {
  thLuck:{icon:'thLuckIcon', tip:(n, u) => `Luck ${n} (max ${thLuckMax(u)}): when you roll, spend 1 Luck to roll twice and keep the higher result. Ends with the fight.`},
  thStreak:{icon:'thStreakIcon', tip:n => `Hot Streak ${n} (max ${TH_STREAK_MAX}): Jackpots you hit this fight. Some cards deal more damage per Hot Streak.`},
  thRigged:{icon:'thRiggedIcon', tip:n => `Rigged ${n}: your next ${n > 1 ? n + ' rolls are Jackpots' : 'roll is a Jackpot'}. Rigged rolls do not use up Luck.`},
  thSore:{icon:'thSoreIcon', tip:n => `Sore Loser (buff): whenever you roll 1 or 2, deal ${n} damage to a random enemy and gain ${n} Block.`},
  thHotDice:{icon:'thHotDiceIcon', tip:n => `Hot Dice (buff): whenever you hit a Jackpot, deal ${n} damage to ALL enemies.`},
  thLady:{icon:'thLadyIcon', tip:(n, u) => `Lady Luck (buff): whenever you roll a ${bcp(u, 'thLady') >= 2 ? '1 or 2' : '1'}, it counts as a 6.`},
  thShared:{icon:'thSharedIcon', tip:(n, u) => `Shared Fortune (buff): whenever you hit a Jackpot, ALL heroes gain ${n} Energy${c3fx(u, 'thShared') ? ' and draw 1 card' : ''}.`},
});
Object.assign(STATUS_LABEL, {thLuck:'Luck', thStreak:'Hot Streak', thRigged:'Rigged', thSore:'Sore Loser', thHotDice:'Hot Dice', thLady:'Lady Luck', thShared:'Shared Fortune'});
{ const st = document.createElement('style');
  st.textContent = `.dicefx.thdice{display:flex;gap:5px;align-items:center}
.dicefx.thdice .thd{display:block;transition:transform .25s cubic-bezier(.3,1.6,.5,1),opacity .25s}
.dicefx.thdice .thd.drop{opacity:.38;transform:scale(.8)}
.dicefx.thdice .thd.keep{transform:scale(1.15)}
.dicefx.thdice .thd.lady{filter:drop-shadow(0 0 7px #ffd24a) drop-shadow(0 0 3px #fff6c0)}
.cdesc .thgemln{display:block;margin-top:2px}`;
  document.head.appendChild(st); }

/* ---------- Karten ---------- */
const THJ = t => cnd(cndOn('thJackpot'), t);
c3Add({
  th2_knucklebones:{name:'Knucklebones', rarity:'common', cost:1, type:'attack', dmg:2, ax:{thRoll:1, thAdd:1, thGold:5}, up:{dmg:2}, upText:'+2 damage', c3kw:['Roll', 'Jackpot'],
    c3txt:(s, x, b) => ['Roll: add the roll to the damage.', THJ(`Jackpot: gain ${C3V(x, b, 'thGold')} Gold.`)]},
  th2_rabbitsfoot:{name:"Rabbit's Foot", rarity:'common', cost:1, type:'skill', draw:1, selfOnly:true, ax:{thLuck:2}, up:{ax:{thLuck:1}}, upText:'3 Luck', c3kw:['Luck'],
    c3txt:(s, x, b) => [`Gain ${C3V(x, b, 'thLuck')} Luck.`]},
  th2_luckydodge:{name:'Lucky Dodge', rarity:'common', cost:1, type:'block', block:3, ax:{thRoll:1, thAddB:1, thJDraw:1}, up:{block:2}, upText:'+2 Block', c3kw:['Roll', 'Jackpot'],
    c3txt:() => ['Roll: add the roll to the Block.', THJ('Jackpot: draw 1 card.')]},
  th2_sidebet:{name:'Side Bet', rarity:'uncommon', cost:1, type:'skill', allyTarget:true, draw:1, ax:{thRoll:1, thSide:1, thEnergyJ:2}, up:{cost:-1}, upText:'Costs 0', c3kw:['Roll', 'Jackpot'],
    c3txt:(s, x, b) => ['Roll.', THJ(`Jackpot: the target gains ${C3V(x, b, 'thEnergyJ')} Energy.`)]},
  th2_letitride:{name:'Let It Ride', rarity:'uncommon', cost:2, type:'attack', dmg:7, ax:{thRoll:1, thAgain:1}, up:{dmg:2}, upText:'+2 damage', c3kw:['Roll', 'Jackpot'],
    c3txt:() => ['Roll: on 4 or more, deal the damage again.', THJ('Jackpot: deal it a third time.')]},
  th2_hothand:{name:'Hot Hand', rarity:'uncommon', cost:1, type:'attack', dmg:5, ax:{thPer:2}, up:{dmg:2}, upText:'+2 damage', c3kw:['Hot Streak'],
    c3txt:(s, x, b) => [`+${C3V(x, b, 'thPer')} damage per Hot Streak.`]},
  th2_soreloser:{name:'Sore Loser', rarity:'rare', cost:1, type:'buff', buff:{key:'thSore', n:5}, buffText:'Whenever you roll 1 or 2, deal 5 damage to a random enemy and gain 5 Block.', buffTextUp:'Whenever you roll 1 or 2, deal <b class="up">7</b> damage to a random enemy and gain <b class="up">7</b> Block.', up:{buffN:2}, upText:'+2 damage and Block', c3kw:['Roll']},
  th2_snakeeyes:{name:'Snake Eyes', rarity:'rare', cost:2, type:'attack', dmg:4, ax:{thRoll:2, thAdd:1, thPair:1}, up:{dmg:2}, upText:'+2 damage', c3kw:['Roll'],
    c3txt:() => ['Roll twice: add both rolls to the damage.', cnd(false, 'If both rolls match: double the damage.')]},
  th2_weighteddie:{name:'Weighted Die', rarity:'rare', cost:1, type:'skill', draw:1, selfOnly:true, ax:{thRig:1}, up:{cost:-1}, upText:'Costs 0', c3kw:['Jackpot', 'Rigged'],
    c3txt:() => ['Your next roll is a Jackpot.']},
  th2_scatterdice:{name:'Scatter the Dice', rarity:'epic', cost:3, type:'attack', aoe:true, dmg:4, ax:{thRoll:1, thAdd:2, thVuln:2}, up:{dmg:2}, upText:'+2 damage', c3kw:['Roll', 'Jackpot'],
    c3txt:(s, x, b) => ['Roll: add twice the roll to the damage.', THJ(`Jackpot: apply ${C3V(x, b, 'thVuln')} Vulnerable to ALL enemies.`)]},
  th2_hotdice:{name:'Hot Dice', rarity:'epic', cost:2, type:'buff', buff:{key:'thHotDice', n:8}, buffText:'Whenever you hit a Jackpot, deal 8 damage to ALL enemies.', buffTextUp:'Whenever you hit a Jackpot, deal <b class="up">11</b> damage to ALL enemies.', up:{buffN:3}, upText:'+3 damage', c3kw:['Jackpot']},
  th2_allin:{name:'All In', rarity:'epic', cost:1, type:'skill', exhaust:true, selfOnly:true, ax:{c3:'thAllIn'}, up:{cost:-1}, upText:'Costs 0', c3kw:['Luck', 'Roll'],
    c3txt:() => ['Spend all Luck. Roll once per Luck spent.', 'Each 5 or 6: gain 1 Energy and draw 1 card.']},
  th2_ladyluck:{name:'Lady Luck', rarity:'legendary', cost:3, type:'buff', buff:{key:'thLady', n:1}, buffText:'Whenever you roll a 1, it counts as a 6.', up:{cost:-1}, upText:'Costs 2', c3kw:['Roll', 'Jackpot']},
  th2_breakbank:{name:'Break the Bank', rarity:'legendary', cost:3, type:'attack', dmg:12, ax:{thRoll:1, thPer:6, thGold:30}, up:{dmg:3}, upText:'+3 damage', c3kw:['Hot Streak', 'Roll', 'Jackpot'],
    c3txt:(s, x, b) => [`+${C3V(x, b, 'thPer')} damage per Hot Streak.`, 'Roll.', THJ(`Jackpot: gain ${C3V(x, b, 'thGold')} Gold.`)]},
  th2_sharedfortune:{name:'Shared Fortune', rarity:'legendary', cost:2, type:'buff', buff:{key:'thShared', n:1}, buffText:'Whenever you hit a Jackpot, ALL heroes gain 1 Energy.', up:{cost:-1}, upText:'Costs 1', c3kw:['Jackpot']},
}, 'assassin', 'thief');
FOIL_FIELDS.ax.push('thPer', 'thGold', 'thLuck', 'thVuln');
/* Foil: Shared Fortune zieht zusätzlich 1 Karte (Wert bleibt), Lady Luck hat keine Zahl: Foil = 1 Energie billiger */
C3_FOILFX.thShared = [['gain 1 Energy.', 'gain 1 Energy <b class="up">and draw 1 card</b>.']];
C3_FOILCOST.add('thLady');
/* Let It Ride wiederholt sich: Angriffs-Edelsteine zählen pro Treffer (kein Einzeltreffer-Doppel) */
{ const _gd = c3GemDouble; c3GemDouble = function(s, d){ if(s && s.ax && s.ax.thAgain) return; return _gd.apply(this, arguments); }; }

/* ---------- Werte (live auf der Hand) ---------- */
{ const _st = stats; stats = function(c){
    const s = _st.apply(this, arguments);
    try { const x = s.ax;
      if(x && x.thPer && s.dmg > 0 && inCombat()){ const o = c3Owner(c); const n = o ? (o.thStreak || 0) : 0; if(n) s.dmg += x.thPer * n; }          // hot hand / Break the Bank
    } catch(e){}
    return s; }; }
/* Text der Powers aus dem echten Wert (Foil/Upgrade) */
{ const _cd = cardDesc; cardDesc = function(c){
    let out = _cd.apply(this, arguments);
    try { const d = c && CARDS[c.key], k = d && d.buff && d.buff.key;
      if(k === 'thSore' || k === 'thHotDice'){
        const n = stats(c).buff.n, N = n !== d.buff.n ? `<b class="up">${n}</b>` : `${n}`;
        const NUM = '(?:<[^>]+>)*\\d+(?:<\\/[^>]+>)*';
        if(k === 'thSore') out = out.replace(new RegExp('(deal )' + NUM + '( damage to a random enemy and gain )' + NUM), (m, a, b) => a + N + b + N);
        else out = out.replace(new RegExp('(deal )' + NUM + '( damage to ALL enemies)'), (m, a, b) => a + N + b);
      } } catch(e){}
    return out; }; }
/* Bedingung "Jackpot": nur grün, wenn der nächste Wurf sicher ein Jackpot ist (Rigged) */
{ const _co = cndOn; cndOn = function(key, n){ if(key === 'thJackpot'){ const x = CND_CTX; return !!(x && x.live && x.h && (x.h.thRigged || 0) > 0); } return _co.apply(this, arguments); }; }
/* Keywords: Edelstein-Zeile, High Roller würfelt ohne Luck (kein Roll-Hover) */
{ const _kw = krKeywords; krKeywords = function(c, s, d, add){ const r = _kw.apply(this, arguments); try { if(s && s.ax && s.ax.gemLuck > 0) add('Luck'); } catch(e){} return r; }; }
{ const _ck = cardKeywords; cardKeywords = function(c, txt){ const r = _ck.apply(this, arguments); try { if(c && c.key === 'highroller' && Array.isArray(r)) return r.filter(n => (Array.isArray(n) ? n[1] : n) !== 'Roll'); } catch(e){} return r; }; }

/* ---------- Spec-Edelstein "Lucky" (Thief): ab Legendary, Prismatic: 2 Luck und Maximum 6 ---------- */
GEM_TYPES.luckgem = {name:'Lucky', spec:'thief', minTier:5, noFleet:true, prism:true, color:'#2fd062', adj:'Lucky',
  fx:t => t >= 6 ? 'Gain 2 Luck. While it is in your deck, max Luck is 6' : 'Gain 1 Luck'};
{ SPEC_GEMS.thief = [...(SPEC_GEMS.thief || []).filter(k => k !== 'luckgem'), 'luckgem'].sort((a, b) => GEM_TYPES[a].minTier - GEM_TYPES[b].minTier); }
const thRollCard = key => { const d = CARDS[key]; return !!(d && ((d.ax && (d.ax.thRoll || d.ax.c3 === 'thAllIn')) || (d.up && d.up.ax && d.up.ax.thRoll))); };
{ const _asg = applySpecGem; applySpecGem = function(s, type, t, f){
    if(type === 'luckgem'){ s.ax = {...(s.ax || {}), gemLuck:((s.ax || {}).gemLuck || 0) + (t >= 6 ? 2 : 1) * f}; return; }
    return _asg.apply(this, arguments); }; }
{ const _cs = canSocket; canSocket = function(c, g){
    const r = _cs.apply(this, arguments); if(r || !c || !g || g.rune || g.type !== 'luckgem') return r;
    return thRollCard(c.key) ? '' : 'Roll cards only'; }; }
{ const _gf = gemFx; gemFx = function(g){ const r = _gf.apply(this, arguments); return g && !g.rune && g.type === 'luckgem' && typeof r === 'string' ? r + ' (Roll cards only)' : r; }; }
/* Gem-Symbol: Edelstein mit kleinem Kleeblatt */
const TH_CLOVER = `<g transform="translate(20 17)"><circle r="2.6" cx="-2.6" cy="-1.4" fill="#eafff0"/><circle r="2.6" cx="2.6" cy="-1.4" fill="#eafff0"/><circle r="2.6" cx="-1.6" cy="2.2" fill="#eafff0"/><circle r="2.6" cx="1.6" cy="2.2" fill="#eafff0"/><path d="M0 1 Q1.2 6 -1 9" stroke="#eafff0" stroke-width="1.5" fill="none" stroke-linecap="round"/></g>`;
{ const _gs = gemSVG; gemSVG = function(g, size = 16){ const r = _gs.apply(this, arguments);
    return g && !g.rune && g.type === 'luckgem' && typeof r === 'string' && size >= 20 ? r.replace(/<\/svg>\s*$/, TH_CLOVER + '</svg>') : r; }; }
/* Text der Karte: Edelstein-Zeile */
{ const _dp = m2DescPost; m2DescPost = function(c, s, d, L){
    _dp.apply(this, arguments);
    const N = s && s.ax && s.ax.gemLuck; if(N > 0) L.push(`<span class="thgemln">Lucky: gain <b>${N}</b> Luck.</span>`);
  }; }

/* ---------- Zustand ---------- */
function thLuckAdd(h, n){ if(!h || h.dead || !n) return; h.thLuck = Math.min(thLuckMax(h), (h.thLuck || 0) + n); }
function thLuckClear(h){ if(h){ h.thLuck = 0; h.thStreak = 0; h.thRigged = 0; } }
{ const _fs = krFightStart; krFightStart = function(h){ const r = _fs.apply(this, arguments); thLuckClear(h); return r; }; }
{ const _fe = krFightEnd; krFightEnd = function(h){ const r = _fe.apply(this, arguments); thLuckClear(h); if(!PREVIEW && h && h.status){ for(const k of ['thLuck', 'thStreak', 'thRigged']) delete h.status[k]; } return r; }; }
{ const _uu = updateUnit; updateUnit = function(u){
    try { if(!PREVIEW && u && u.hero && u.status){ const set = (k, v) => { if(v) u.status[k] = v; else delete u.status[k]; };
      set('thLuck', thLuckN(u)); set('thStreak', u.thStreak || 0); set('thRigged', u.thRigged || 0); } } catch(e){}
    return _uu.apply(this, arguments); }; }
{ const _ss = stateStr; stateStr = function(){ let t = _ss.apply(this, arguments);
    try { for(const h of heroList()) t += `|th${h.id}:${h.thLuck || 0}:${h.thStreak || 0}:${h.thRigged || 0}`; } catch(e){}
    return t; }; }

/* ---------- Würfel-Animation (wie High Roller: Würfel vorne, dicetop.js) ---------- */
function thDiceAnim(h, dice, r, conv){
  if(PREVIEW || FASTFWD || !h.el) return;
  if(dice.length === 1 && !conv) return diceAnim(h, r, true);
  const d = document.createElement('div'); d.className = 'dicefx thdice'; document.body.appendChild(d);
  const place = () => { if(!h.el || !h.el.isConnected) return; const b = h.el.getBoundingClientRect(); d.style.left = (b.left + b.width / 2) + 'px'; d.style.top = (b.top - 20) + 'px'; };
  place();
  const face = (n, cls) => `<span class="thd ${cls || ''}">${diceFace(n)}</span>`;
  const DT = 60 / Math.min(4, Math.max(.5, +OPT.speed || 1));
  let k = 0; const spin = () => { place();
    if(k++ < 4){ d.innerHTML = dice.map(() => face(1 + Math.floor(Math.random() * 6))).join(''); d.style.transform = `translateX(-50%) rotate(${k * 47}deg)`; setTimeout(spin, DT); return; }
    const keep = dice.indexOf(Math.max(...dice));
    d.innerHTML = dice.map((n, i) => face(n, dice.length > 1 ? (i === keep ? 'keep' : 'drop') : 'keep')).join('');
    d.style.transform = 'translateX(-50%) rotate(0deg) scale(1.25)'; d.classList.add('land');
    if(conv) setTimeout(() => { const el = d.querySelector('.thd.keep'); if(el){ el.innerHTML = diceFace(6); el.classList.add('lady'); } }, 260);
    setTimeout(() => d.remove(), 1300); };
  spin();
}
function thJackpotFx(h){
  if(PREVIEW || FASTFWD || !h.el) return;
  try { AUDIO.sfx('register'); AUDIO.sfx('shine'); } catch(e){}
  try { AX.flash(h, '#ffd24a', {b:1.3}); AX.sparks(h, ['#ffd24a', '#fff6c0', '#ffb21a'], 12, {shape:'coin', dist:70, grav:26, sz:5}); AX.sparks(h, ['#fff6c0', '#ffffff'], 8, {shape:'glint', dist:56, sz:4}); } catch(e){}
  floatText(h, 'JACKPOT!', 'gold-f');
}

/* ---------- Der Wurf ---------- */
/* Ergebnis ziehen (ohne Animation/Folgen): Reihenfolge der rng()-Aufrufe wie bisher (a, bei Luck b) */
function thRollCalc(h, o = {}){
  const lady = bcp(h, 'thLady');
  let r, dice, spent = false, rigged = false, conv = false;
  if((h.thRigged || 0) > 0){ h.thRigged--; r = 6; dice = [6]; rigged = true; }
  else {
    const a = 1 + Math.floor(rng() * 6);
    if(thLuckN(h) > 0 && !o.noLuck){ h.thLuck = thLuckN(h) - 1; const b = 1 + Math.floor(rng() * 6); dice = [a, b]; r = Math.max(a, b); spent = true; }
    else { dice = [a]; r = a; }
    if(lady && (r === 1 || (lady >= 2 && r === 2))){ conv = true; }
  }
  const shown = r; if(conv) r = 6;
  histNote(`Rolled a ${shown}${spent ? ' (Luck)' : ''}${rigged ? ' (Rigged)' : ''}${conv ? ', counts as a 6' : ''}`);
  return {r, shown, dice, spent, rigged, conv, jackpot:r === 6, low:r <= 2};
}
const TH_ROLL_WAIT = 290;
/* Folgen eines Wurfs (nach der Animation): Hot Streak, Luck, Jackpot-Effekte, Sore Loser */
async function thRollApply(h, w){
  const {r, jackpot, low, dice, spent} = w;
  if(h.dead) return {r, jackpot, low, dice, spent};
  if(jackpot) h.thStreak = Math.min(TH_STREAK_MAX, (h.thStreak || 0) + 1);
  if(low) thLuckAdd(h, 1);
  if(!PREVIEW) updateUnit(h);
  if(jackpot){
    thJackpotFx(h);
    const hd = h.status.thHotDice || 0, sf = h.status.thShared || 0;
    if(hd && alive().length){ const pa = S.actor; S.actor = h; for(const e of alive().slice()){ dealDamage(e, hd); if(e.hp <= 0) killEnemy(e); } S.actor = pa; await sleep(PREVIEW ? 0 : 200); }
    if(sf){ const fx = c3fx(h, 'thShared'); for(const u of living()){ c3Energy(u, sf); if(fx) drawCards(u, 1); } }
  }
  if(low && h.status.thSore && !h.dead){
    const n = h.status.thSore;
    if(alive().length){ const e = pick(alive()), pa = S.actor; S.actor = h; dealDamage(e, n); if(e.hp <= 0) killEnemy(e); S.actor = pa; }
    gainBlock(h, n, true);
  }
  checkHeroDeaths();
  if(!PREVIEW) updateUnit(h);
  return {r, jackpot, low, dice, spent};
}
async function thRoll(h, o = {}){
  const w = thRollCalc(h, o);
  thDiceAnim(h, w.dice, w.r, w.conv);
  await sleep(PREVIEW ? 0 : TH_ROLL_WAIT);   // Würfel kurz (Landung ~240 ms), Karte wirkt sofort danach; Nachglühen läuft weiter
  return thRollApply(h, w);
}
/* Zwei Würfel auf einmal (Snake Eyes): gleichzeitig nebeneinander geworfen (dicePairAnim), danach die Folgen beider Würfe der Reihe nach */
async function thRollPair(h){
  const ws = [thRollCalc(h), thRollCalc(h)];
  const ms = dicePairAnim(h, ws.map(w => ({dice:w.dice, r:w.shown, conv:w.conv})), true);
  await sleep(PREVIEW ? 0 : (ms || TH_ROLL_WAIT));
  const out = [];
  for(const w of ws) out.push(await thRollApply(h, w));
  return out;
}
/* Würfe einer Karte (vor Schaden/Block): verändert Schaden, Block und Trefferzahl der laufenden Karte */
async function thRollPhase(h, c, s, d, K, recipient){
  const x = s && s.ax; if(!x || !x.thRoll || h.dead) return;
  const per0 = h.thStreak || 0, R = {rolls:[], jackpots:0};
  K.thRes = R; K.thRec = recipient || h;
  if(x.thRoll === 2){ for(const o of await thRollPair(h)){ R.rolls.push(o.r); if(o.jackpot) R.jackpots++; } }   // zwei Würfel: zusammen geworfen
  else for(let i = 0; i < x.thRoll; i++){ const o = await thRoll(h); R.rolls.push(o.r); if(o.jackpot) R.jackpots++; }
  const sum = R.rolls.reduce((a, b) => a + b, 0);
  if(x.thAdd && s.dmg > 0) s.dmg += x.thAdd * sum;
  if(x.thAddB && s.block > 0) s.block += x.thAddB * sum;
  if(x.thPair && R.rolls.length > 1 && R.rolls[0] === R.rolls[1] && s.dmg > 0) s.dmg *= 2;
  if(x.thPer && s.dmg > 0) s.dmg += x.thPer * ((h.thStreak || 0) - per0);                    // der eigene Wurf zählt vor dem Schaden
  if(x.thAgain){ s.hits = (s.hits || 1) + (R.rolls[0] >= 4 ? 1 : 0) + (R.jackpots ? 1 : 0); }
  if(x.thSide && K.thRec !== h){ K.thSideDraw = s.draw || 0; s.draw = 0; }                   // Side Bet: das Ziel zieht
}
/* Jackpot-Zeilen und Edelstein (nach der Karte) */
{ const _po = krPost; krPost = async function(h, c, s, d, K){
    const r = await _po.apply(this, arguments);
    try {
      if(h.dead || !s) return r;
      const x = s.ax || {}, R = K && K.thRes;
      if(R){
        if(R.jackpots){
          if(x.thGold) c3Gold(h, x.thGold);
          if(x.thJDraw) drawCards(h, x.thJDraw);
          if(x.thEnergyJ) c3Energy(K.thRec || h, x.thEnergyJ);
          if(x.thVuln) for(const e of alive().slice()) applyStatus(e, 'vulnerable', x.thVuln);
        }
        if(K.thSideDraw) drawCards(K.thRec || h, K.thSideDraw);
      }
      if(x.thRig){ h.thRigged = (h.thRigged || 0) + x.thRig; }
      if(x.thLuck){ thLuckAdd(h, x.thLuck); }
      if(x.gemLuck && (x.thRoll || x.c3 === 'thAllIn')) thLuckAdd(h, x.gemLuck);
      if(!PREVIEW) updateUnit(h);
    } catch(e){ console.error(e); }
    return r; }; }
/* All In: ALLES Luck ausgeben, pro Luck ein Wurf (ohne Luck-Vorteil, 1 oder 2 geben neues Luck, das bleibt) */
C3H.thAllIn = {need:h => thLuckN(h) > 0 ? '' : 'You have no Luck', post:async (h) => {
  const n = thLuckN(h); h.thLuck = 0; if(!PREVIEW) updateUnit(h);
  for(let i = 0; i < n; i++){ if(h.dead) break; const o = await thRoll(h, {noLuck:true}); if(o.r >= 5){ c3Energy(h, 1); drawCards(h, 1); } }
  if(!PREVIEW) updateUnit(h); }};
