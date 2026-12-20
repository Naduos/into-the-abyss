/* ---------- Celestial Mage: Wrath-Fassungen fuer Schutz-/Buff-Karten (09.12.) ----------
   Im Wrath wird aus jeder Schutzkarte ein Fluch auf einem Gegner (Vorschlaege /tmp/wrath_celestial/vorschlaege.md):
   Remove debuff -> Remove buff, Veil -> Exposed, Wings -> Forsaken, Aegis -> Sealed, Infusion -> Smitten, Hymn -> Dirge,
   Promise -> Starcurse (Shaken), Constellation -> Dark Constellation, Immortality -> Condemned (Execute),
   Thousand Years: Shaken pro Radiant-Burn-Tick. Guiding Light / Overflowing Light behalten den Helden als Ziel.
   Alle Wirkungen laufen ueber den echten Spielablauf (dealDamage/loseHP/applyStatus), damit die Schadensvorschau stimmt.
   Zusaetzlich: Kopfzeilen "Wrath: ..." entfallen, "In Wrath:"-Zeilen werden im Wrath entdoppelt (nur der gueltige Wert). */

/* ===== Neue Gegner-Debuffs (Spiegel der Helden-Buffs) ===== */
const CEL_NEW = {};
const celSvg = body => `<svg width="18" height="18" viewBox="0 0 54 54">${body}</svg>`;
function celMkDeb(k, label, col, body, show, tip, gloss, glossText, fx){
  SVG[k + 'Icon'] = celSvg(body);
  STATUS[k] = {icon:k + 'Icon', show, tip};
  STATUS_LABEL[k] = label; STATUS_CLS[k] = 'crit-f';
  DEBUFF_SET.add(k); if(!ENEMY_DEBUFFS.includes(k)) ENEMY_DEBUFFS.push(k);
  DBF_COL[k] = col; DBF_FX[k] = fx;
  const g = gloss + ' (Celestial Mage)';
  GLOSS_STATUS.push([k + 'Icon', g, glossText]); KW_TERMS[g] = [];
  CEL_NEW[k] = g;
}
const celS = n => n === 1 ? '' : 's';
const celPlural = (n, w) => `${n} ${w}${celS(n)}`;

celMkDeb('celExposed', 'Exposed', '#ffb04a',
  '<path d="M27 5L46 12V27Q46 42 27 50Q8 42 8 27V12Z" fill="#6a2a2a" stroke="#ffd24a" stroke-width="4" stroke-linejoin="round"/><path d="M27 8L22 22L31 28L24 40L28 48" stroke="#fff3c0" stroke-width="3.2" fill="none" stroke-linejoin="round"/>',
  n => n + '%', n => `Exposed: takes ${n}% more damage until the Celestial Mage's next turn. Together with Forsaken: max ${CEL_EXPO_CAP}%.`,
  'Exposed', 'Wrath debuff of the Celestial Mage: the enemy takes the listed percentage more damage until the Celestial Mage\'s next turn. Stacks (together with Forsaken max 75%).',
  (u, c, d) => { AX.icon(u, DBS.eye(c), [{transform:'scaleY(0)', opacity:0}, {transform:'scaleY(1.15)', opacity:1, offset:.3}, {transform:'scaleY(1)', opacity:1, offset:.7}, {transform:'scaleY(0)', opacity:0}], 640, {cls:'ax-g', c, dy:-26, delay:d, z:27});
    AX.ring(u, c, 70, {delay:d + 200, dur:420}); AX.sparks(u, [c, '#fff3c0'], 6, {dist:36, sz:4, shape:'shard', spin:5, delay:d + 260, dur:460}); });
celMkDeb('celForsaken', 'Forsaken', '#b89aff',
  '<path d="M8 40Q8 16 30 8Q26 18 31 22Q39 21 47 14Q46 35 29 45Q22 48 16 45Z" fill="#3a3050" stroke="#c8b0ff" stroke-width="3" stroke-linejoin="round"/><path d="M19 26L35 38" stroke="#ff6a6a" stroke-width="3.4" stroke-linecap="round"/>',
  n => n + '%', n => `Forsaken: takes ${n}% more damage for the rest of the fight. Together with Exposed: max ${CEL_EXPO_CAP}%.`,
  'Forsaken', 'Wrath debuff of the Celestial Mage: the enemy takes the listed percentage more damage for the rest of the fight. Stacks (max 50%; Exposed and Forsaken together max 75%).',
  (u, c, d) => { AX.icon(u, DBS.arrow(c), [{transform:'translate(0,-34px) scale(.6)', opacity:0}, {transform:'translate(0,-6px) scale(1.1)', opacity:1, offset:.4}, {transform:'translate(0,10px) scale(.9)', opacity:0}], 560, {cls:'ax-g', c, at:'top', dy:-8, delay:d, z:27});
    AX.sparks(u, [c, '#e8dcff', '#3a3050'], 9, {at:'top', dy:6, dir:Math.PI / 2, spread:1.6, dist:44, sz:5, shape:'dust', grav:30, delay:d + 120, dur:700});
    const sp = AX.sp(u); if(sp) sp.animate([{filter:'none'}, {filter:'brightness(.7) saturate(.5)', offset:.4}, {filter:'none'}], {duration:640, delay:d + 80}); });
celMkDeb('celSealed', 'Sealed', '#ffd24a',
  '<rect x="11" y="24" width="32" height="23" rx="4" fill="#c8901e" stroke="#4a2a00" stroke-width="3.5"/><path d="M18 24V17Q18 8 27 8Q36 8 36 17V24" fill="none" stroke="#e8e8f0" stroke-width="5" stroke-linecap="round"/><circle cx="27" cy="34" r="3.8" fill="#2a1400"/><path d="M27 36V42" stroke="#2a1400" stroke-width="3"/>',
  n => n, (n, u) => { const b = u && u.m2sealN || 0; return `Sealed: the next ${celPlural(b, 'buff')} it would gain ${b === 1 ? 'is' : 'are'} prevented. ${celPlural(n, 'turn')} left. Unremovable buffs are not blocked.`; },
  'Sealed', 'Wrath debuff of the Celestial Mage: the enemy cannot gain its next buffs while this lasts (the number is the turns left, the tooltip shows how many buffs). Unremovable buffs are not blocked.',
  (u, c, d) => { AX.icon(u, DBS.chainX(c), [{transform:'scale(1.4) rotate(-20deg)', clipPath:'inset(0 50% 0 50%)', opacity:1}, {transform:'scale(1) rotate(0deg)', clipPath:'inset(0 0 0 0)', opacity:1, offset:.4}, {transform:'scale(.96)', clipPath:'inset(0 0 0 0)', opacity:1, offset:.75}, {transform:'scale(.9)', clipPath:'inset(0 0 0 0)', opacity:0}], 600, {delay:d, z:27});
    AX.ring(u, c, 64, {delay:d + 220, dur:380}); AX.flash(u, c, {delay:d + 220, b:1.25}); });
celMkDeb('celSmite', 'Smitten', '#ffe27a',
  '<path d="M27 4L33 20H48L36 30L41 46L27 36L13 46L18 30L6 20H21Z" fill="#ffe27a" stroke="#7a4a00" stroke-width="3" stroke-linejoin="round"/>',
  n => n, n => `Smitten: the Celestial Mage's next heal on it this turn deals ${n} more damage.`,
  'Smitten', 'Wrath debuff of the Celestial Mage: the next heal of the Celestial Mage that damages this enemy this turn deals the listed damage more.',
  (u, c, d) => { AX.icon(u, DBS.sun(c), [{transform:'scale(.3) rotate(-40deg)', opacity:0}, {transform:'scale(1) rotate(0deg)', opacity:1, offset:.4}, {transform:'scale(1.3) rotate(20deg)', opacity:0}], 520, {cls:'ax-g', c, delay:d, z:27}); AX.sparks(u, [c, '#fff'], 8, {dist:40, sz:4, shape:'glint', delay:d + 120, dur:520}); });
celMkDeb('celDirge', 'Dirge', '#ffd76a',
  '<circle cx="19" cy="40" r="7.5" fill="#ffd76a" stroke="#4a3000" stroke-width="3"/><path d="M26 40V10L44 17V25L30 20" fill="none" stroke="#4a3000" stroke-width="7" stroke-linejoin="round"/><path d="M26 40V10L44 17V25L30 20" fill="none" stroke="#ffd76a" stroke-width="3.2" stroke-linejoin="round"/>',
  n => n, n => `Dirge: the next Radiant Burn tick on it deals ${n} more damage.`,
  'Dirge', 'Wrath debuff of the Celestial Mage: the next Radiant Burn tick on this enemy deals the listed damage more.',
  (u, c, d) => { [0, 1, 2].forEach(i => AX.icon(u, DBS.zzz(c), [{transform:`translate(${i * 6}px,0) scale(${.5 + i * .2})`, opacity:0}, {transform:`translate(${12 + i * 10}px,${-14 - i * 12}px) scale(${.8 + i * .25})`, opacity:1, offset:.5}, {transform:`translate(${20 + i * 14}px,${-30 - i * 16}px) scale(${.9 + i * .3})`, opacity:0}], 640, {at:'top', dx:8, dy:6, delay:d + i * 110, z:27}));
    AX.flash(u, c, {delay:d + 150, b:1.25, dur:500}); });
celMkDeb('celStarcurse', 'Starcurse', '#b89aff',
  '<path d="M27 4L33 20H49L36 30L41 47L27 37L13 47L18 30L5 20H21Z" fill="#8a6aff" stroke="#2a1060" stroke-width="3" stroke-linejoin="round"/><path d="M15 15L39 41" stroke="#1a0838" stroke-width="5" stroke-linecap="round"/><path d="M15 15L39 41" stroke="#ff6a8a" stroke-width="2" stroke-linecap="round"/>',
  n => n, n => `Starcurse: whenever the Celestial Mage's heals damage it, it gains Shaken ${n}. Lasts until the end of the fight.`,
  'Starcurse', 'Wrath debuff of the Celestial Mage: whenever the Celestial Mage\'s heals damage this enemy, it gains the listed Shaken. Stacks and lasts until the end of the fight.',
  (u, c, d) => { AX.icon(u, DBS.sun(c), [{transform:'scale(2) rotate(60deg)', opacity:0}, {transform:'scale(1) rotate(0deg)', opacity:1, offset:.4}, {transform:'scale(.7) rotate(-30deg)', opacity:0}], 560, {cls:'ax-g', c, delay:d, z:27});
    AX.sparks(u, [c, '#2a1060', '#fff'], 8, {dist:44, sz:5, shape:'shard', spin:6, delay:d + 160, dur:520}); });
celMkDeb('celDarkConst', 'Dark Constellation', '#ffe27a',
  '<path d="M9 41L21 15L34 31L46 12" fill="none" stroke="#3a2a00" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/><path d="M9 41L21 15L34 31L46 12" fill="none" stroke="#ffe27a" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/><g fill="#fff3c0" stroke="#3a2a00" stroke-width="2.4"><circle cx="9" cy="41" r="5"/><circle cx="21" cy="15" r="5"/><circle cx="34" cy="31" r="5"/><circle cx="46" cy="12" r="5"/></g>',
  (n, u) => u && u.m2wconst ? celDCount(u) + '/' + u.m2wconst : n,
  (n, u) => { const N = u && u.m2wconst || 3, c = u ? celDCount(u) : 0; return `Dark Constellation: every ${N === 2 ? '2nd' : N + 'rd'} Radiant Burn tick deals ${n} more damage. ${c} of ${N} ticks counted.${c + 1 >= N ? ' The next tick is empowered.' : ''} Lasts until the end of the fight.`; },
  'Dark Constellation', 'Wrath debuff of the Celestial Mage: every 2nd or 3rd Radiant Burn tick on this enemy deals the listed damage more. The status shows the ticks counted. Lasts until the end of the fight.',
  (u, c, d) => { AX.ring(u, c, 90, {at:'feet', flat:true, delay:d, dur:520, s:1.3}); AX.sparks(u, [c, '#fff3c0'], 9, {dist:46, sz:4, shape:'glint', delay:d + 100, dur:620}); AX.flash(u, c, {delay:d + 120, b:1.3}); });
celMkDeb('celCondemned', 'Condemned', '#ff8a6a',
  '<path d="M27 5Q44 5 44 23Q44 33 37 37V46H17V37Q10 33 10 23Q10 5 27 5Z" fill="#e8e0cc" stroke="#2a1a0a" stroke-width="3" stroke-linejoin="round"/><circle cx="19" cy="24" r="5" fill="#2a1a0a"/><circle cx="35" cy="24" r="5" fill="#2a1a0a"/><path d="M22 41V46M27 41V46M32 41V46" stroke="#2a1a0a" stroke-width="2.4"/><path d="M27 30L24 36H30Z" fill="#2a1a0a"/>',
  n => n, n => `Condemned: ${n > 1 ? celPlural(n, 'time') : 'once'} per turn, when a hit leaves it below 10% HP: Execute (bosses take 15 damage). Lasts until the end of the fight.`,
  'Condemned', 'Wrath debuff of the Celestial Mage: once per turn (the listed number of times), when a hit leaves this enemy below 10% HP, it is executed. Bosses take 15 damage instead. Stacks and lasts until the end of the fight.',
  (u, c, d) => { AX.icon(u, DBS.skull(c), [{transform:'scale(2) translateY(-20px)', opacity:0}, {transform:'scale(1)', opacity:1, offset:.35}, {transform:'scale(1)', opacity:1, offset:.75}, {transform:'scale(.8)', opacity:0}], 560, {cls:'ax-g', c, dy:-18, delay:d, z:27, ease:'cubic-bezier(.5,0,.6,1.4)'});
    AX.ring(u, c, 56, {dy:-18, delay:d + 190, dur:340}); });
function celDCount(u){ const N = u.m2wconst || 0; return N ? Math.max(0, (u.m2wtick || 0) - (u.m2wcbase || 0)) % N : 0; }

/* Klaenge der neuen Debuffs (Regel 12): eigene kurze Toene ueber denselben Audio-Kontext wie die uebrigen Debuffs */
function celSfx(k){
  const A = (typeof daAud === 'function') ? daAud() : null; if(!A) return; const c = A.ctx, t = c.currentTime + .01, out = A.g.sfx;
  const tone = (f, dur, type, pk, at = 0, f2, lp = 2600) => { const o = c.createOscillator(), g = c.createGain(), l = c.createBiquadFilter(); o.type = type; o.frequency.setValueAtTime(f, t + at); if(f2) o.frequency.exponentialRampToValueAtTime(f2, t + at + dur);
    g.gain.setValueAtTime(.0001, t + at); g.gain.linearRampToValueAtTime(pk, t + at + .004); g.gain.exponentialRampToValueAtTime(.0001, t + at + .004 + dur); l.type = 'lowpass'; l.frequency.value = lp; o.connect(g); g.connect(l); l.connect(out); o.start(t + at); o.stop(t + at + dur + .1); };
  const noise = (dur, type, f, q, pk, at = 0, f2) => { const n = Math.max(1, Math.floor(c.sampleRate * (dur + .05))), b = c.createBuffer(1, n, c.sampleRate), dd = b.getChannelData(0); for(let i = 0; i < n; i++) dd[i] = Math.random() * 2 - 1;
    const s = c.createBufferSource(), x = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; x.type = type; x.frequency.setValueAtTime(f, t + at); if(f2) x.frequency.exponentialRampToValueAtTime(f2, t + at + dur); x.Q.value = q;
    g.gain.setValueAtTime(.0001, t + at); g.gain.linearRampToValueAtTime(pk, t + at + .005); g.gain.exponentialRampToValueAtTime(.0001, t + at + .005 + dur); s.connect(x); x.connect(g); g.connect(out); s.start(t + at); s.stop(t + at + dur + .05); };
  switch(k){
    case 'celExposed': tone(880, .22, 'triangle', .05, 0, 440); tone(1318, .3, 'sine', .03, .04, 1046); noise(.08, 'bandpass', 2400, 3, .06, .02); break;
    case 'celForsaken': tone(330, .5, 'sine', .08, 0, 150); tone(247, .5, 'triangle', .05, .04, 110); noise(.4, 'lowpass', 600, .7, .05, 0, 220); break;
    case 'celSealed': noise(.05, 'bandpass', 1400, 4, .13); tone(180, .16, 'square', .05, .02, 90, 900); tone(1046, .26, 'triangle', .035, .1, 880); break;
    case 'celSmite': tone(1568, .2, 'sine', .05, 0, 784); tone(392, .24, 'sawtooth', .04, 0, 196, 1500); noise(.1, 'highpass', 4000, 1, .05, 0); break;
    case 'celDirge': tone(294, .4, 'triangle', .06, 0, 262); tone(220, .5, 'sine', .06, .16, 196); tone(349, .35, 'triangle', .03, .3, 294); break;
    case 'celStarcurse': tone(988, .3, 'sine', .045, 0, 523); tone(740, .34, 'triangle', .04, .08, 370); noise(.3, 'bandpass', 1800, 2, .04, .02, 600); break;
    case 'celDarkConst': [784, 988, 1175, 1568].forEach((f, i) => tone(f, .16, 'sine', .035, i * .07, f * .75)); tone(196, .4, 'sine', .05, 0, 147); break;
    case 'celCondemned': tone(110, .5, 'sawtooth', .08, 0, 55, 700); tone(165, .3, 'square', .04, .05, 82, 900); noise(.35, 'lowpass', 500, .8, .08, 0, 150); break;
  }
}
{ const _sfx = AUDIO.sfx; AUDIO.sfx = function(n, o){
    try { if(n === 'dbf' && o && CEL_NEW[o.k]){ celSfx(o.k); return; } } catch(x){}
    return _sfx.call(this, n, o); }; }

/* Passiv-/Glossartext: Cleanse und Schutz kippen im Wrath */
(() => { const core = 'your cards hit the enemies with their inverted effect: heals deal damage, cleansing removes buffs, protection becomes a curse. Block stays the same. Deals +50% damage while in Wrath (not percentage heals). Heal over time counts once per hero each turn.';
  for(const g of GLOSS_STATUS) if(g[1] === 'Wrath (Celestial Mage)') g[2] = 'After 3 healing effects in one turn (Fractured Halo can change this) the Celestial Mage enters Wrath for the rest of the turn: ' + core + ' Some cards reset the Wrath counter (the healing effects counted toward Wrath).';
  try { for(const sp of SPECS.mage) if(sp.id === 'celestial') sp.passive = 'When you trigger 3 healing effects in one turn, you enter <b>Wrath</b> for the rest of the turn: ' + core; } catch(e){} })();

/* ===== Hilfen ===== */
const CELC = {astralremedy:'cleanse', dawnembrace:'cleanse', astralpurif:'cleanse', lightabsol:'cleanse', cleansingray:'cleanse',
  angelicveil:'veil', seraphicprot:'veil', astralinfusion:'infuse', hymndawn:'hymn', starbound:'promise', celestialbond:'promise',
  constellation:'constel', wingsfirm:'wings', aegisseraph:'aegis', celimmortal:'immortal', thousandyears:'thousand'};
const CELO = {guidinglight:1, c3_overflow:1};
const CEL_EXPO_CAP = 75, CEL_FORS_CAP = 50, CEL_EXEC_PCT = 10, CEL_EXEC_BOSS = 15;
const celIsBuff = (u, k) => !!(STATUS[k] && !DEBUFF_SET.has(k) && k !== 'taunted' && !isLockedBuff(u, k));
const celEn = t => !!(t && !t.hero && !t.ally);

/* Buffs vom Gegner entfernen (wie Exorcism des Paladins: nicht entfernbare bleiben, Intangible/Burrow beachtet) */
function celStrip(e, n){
  if(!celEn(e) || e.dead) return 0;
  const L = plEnemyBuffs(e).slice(0, n); L.forEach(k => delete e.status[k]);
  if(L.includes('intangible') && e.passive && e.passive.phase) e.phaseSkip = 1;
  if(L.includes('intangible') && e.burrowed){ const hole = e.burrowHole; e.burrowed = false; e.burrowHole = false; if(hole && !PREVIEW) try { gxBurrowFx(e, false); } catch(x){} }
  if(L.length && !PREVIEW){ floatText(e, `${L.map(k => STATUS_LABEL[k] || k).join(', ')} removed`, 'status-f'); updateUnit(e); try { plExorciseFx(e); } catch(x){} }
  return L.length;
}
/* Debuff mit Animation setzen (Zustand ueber applyStatus, damit Statistik/Historie stimmen; Animation auch bei Schadenskarten) */
function celDebuff(e, key, n){
  if(!celEn(e) || e.dead || !(n > 0)) return 0;
  applyStatus(e, key, n);
  if(!PREVIEW){ try { gxDebuff(e, key); } catch(x){} }
  return n;
}

/* ===== Gegnerschaden: Exposed + Forsaken (zusammen max 75 %), Execute (Condemned) ===== */
const celTakeMul = t => celEn(t) && t.status ? 1 + Math.min(CEL_EXPO_CAP, (t.status.celExposed || 0) + (t.status.celForsaken || 0)) / 100 : 1;
function celExecCheck(t){
  if(!celEn(t) || t.dead || t.hp <= 0 || S._celExecIn || !t.status) return;
  const n = t.status.celCondemned; if(!(n > 0) || t.hp / t.maxHp * 100 >= CEL_EXEC_PCT || (t.m2condUsed || 0) >= n) return;
  t.m2condUsed = (t.m2condUsed || 0) + 1; S._celExecIn = true;
  try {
    if(t.boss){ if(!PREVIEW) floatText(t, 'Execute!', 'crit-f'); loseHP(t, CEL_EXEC_BOSS, 'crit-f'); }
    else { delete t.status.intangible; delete t.status.aegis; t.block = 0; try { histAdd(t, 'cull', 1); } catch(x){} if(!PREVIEW) try { cullFx(t); } catch(x){} loseHP(t, t.hp, 'crit-f'); }
  } finally { S._celExecIn = false; }
}
{ const _dd = dealDamage; dealDamage = function(t, amount){
    const sm = S._celSmite;
    if(sm && t === sm.t && amount > 0){ S._celSmite = null; const na = amount + sm.n; try { if(DMG_BD) DMG_BD.push(['Smitten', na, amount, `+${sm.n}`]); } catch(x){} arguments[1] = amount = na; }
    const m = S._celExecIn ? 1 : celTakeMul(t);
    if(m !== 1 && amount > 0){ const na = Math.max(1, Math.round(amount * m)); try { if(DMG_BD) DMG_BD.push(['Exposed / Forsaken', na, amount, `+${Math.round((m - 1) * 100)}%`]); } catch(x){} arguments[1] = na; }
    const hp0 = t ? t.hp : 0;
    const r = _dd.apply(this, arguments);
    try { const o = S._celOver; if(o && celEn(t)) o.sum += Math.max(0, r - hp0); celExecCheck(t); } catch(x){}
    return r; }; }
{ const _lh = loseHP; loseHP = function(t, amount, cls){
    const m = S._celExecIn ? 1 : celTakeMul(t);
    if(m !== 1 && amount > 0) arguments[1] = Math.max(1, Math.round(amount * m));
    const r = _lh.apply(this, arguments);
    try { celExecCheck(t); } catch(x){}
    return r; }; }

/* ===== Sealed: verhindert die naechsten Buffs des Gegners ===== */
{ const _as = applyStatus; applyStatus = function(u, key, n){
    try { if(celEn(u) && !u.dead && n > 0 && u.status && u.status.celSealed > 0 && (u.m2sealN || 0) > 0 && celIsBuff(u, key)){
      u.m2sealN--; if(u.m2sealN <= 0){ u.m2sealN = 0; delete u.status.celSealed; u.m2sealUntil = 0; }
      if(!PREVIEW){ floatText(u, 'Sealed!', 'status-f'); updateUnit(u); } return; } } catch(x){}
    return _as.apply(this, arguments); }; }

/* ===== Hinweise, Bedingungen ===== */
{ const _co = cndOn; cndOn = function(key, n){
    if(key === 'healDealt'){ const x = CND_CTX; return !!(x && x.live && x.h.m2 && x.h.m2.healDealt); }
    if(key === 'tNoBurn'){ const x = CND_CTX; if(!x || !x.live) return false; return cndTargets().some(e => !(e.m2dot || []).length); }
    if(key === 'tBuffs'){ const x = CND_CTX; if(!x || !x.live) return false; return cndTargets().some(e => plEnemyBuffs(e).length >= n); }
    return _co.apply(this, arguments); }; }

/* ===== Kopfzeilen weg, "In Wrath"-Zeilen im Wrath entdoppeln ===== */
{ const _dp = m2DescPre; m2DescPre = function(c, s, d, L){
    const n0 = L.length; _dp.apply(this, arguments);
    for(let i = L.length - 1; i >= n0; i--) if(/class="wrathline"/.test(L[i])) L.splice(i, 1); }; }
{ const _ts = celTxtScale; celTxtScale = function(s){
    if(!s || s._celRaw) return s;
    const o = _ts.apply(this, arguments), x = o && o.ax;
    if(x && x.wrathDmg > 0 && o.dmg > 0){ o.dmg += x.wrathDmg; o.ax = {...x, wrathDmg:0, wrathFold:1}; }      // Sacred Flame, Wrath of Heaven: Wrath-Zuschlag steckt im Schaden
    return o; }; }
/* Ausserhalb Wrath nur die Bedingungszeile ohne Zahl (+50 % machte die Zahl verwirrend), im Wrath der echte Wert ohne Zusatzzeile */
for(const k of ['sacredflame', 'wrathheaven']){ const o = CARDS[k].txt; CARDS[k].txt = function(s, x, b){
    if(x && x.wrathFold) return [];
    if(x && x.wrathDmg > 0 && s.dmg > 0) return [cnd(cndOn('wrath'), 'Deals additional damage in Wrath.')];    // Zahl steht nur im Wrath (echter Wert), nicht ausserhalb
    return o.apply(this, arguments); }; }
{ const _cd = cardDesc; cardDesc = function(c){
    let out = _cd.apply(this, arguments);
    try { const h = c && celHeroOf(c);
      if(h && celWrathOn(h) && celCmb()) out = out.replace(/Outside (?:<span[^>]*>)?Wrath(?:<\/span>)?: heal <b[^>]*>\d+<\/b> more – in (?:<span[^>]*>)?Wrath(?:<\/span>)?: <b[^>]*>(\d+)<\/b> damage instead\./, (m, v) => `Also deal <b class="up">${Math.round(+v * celMulOf(h))}</b> damage.`);   // Halo-Edelstein
      else out = out.replace(/in (<span[^>]*>)?Wrath(<\/span>)?: <b>\d+<\/b> damage instead/, (m, a, b2) => `in ${a || ''}Wrath${b2 || ''}: deal additional damage instead`);   // Halo-Edelstein ausserhalb: keine Zahl
    } catch(e){}
    return out; }; }

/* ===== Kartenwerte im Wrath: Zielwechsel auf den Gegner ===== */
{ const _sh = m2StatsHook; m2StatsHook = function(c, s, d){
    const r = _sh.apply(this, arguments);
    try { const k = c && c.key;
      if((CELC[k] || CELO[k]) && d.char === 'mage' && (S && S.heroes || CEL_PREV) && celCmb()){ const h = celMageOf(c);
        if(celWrathOn(h) && h.m2 && h.m2.wrath){
          if(CELC[k]){ s.wrathConv = true; s.ax = {...s.ax, needT:1, cw:1}; }
          else s.ax = {...s.ax, cwo:1}; } } } catch(e){}
    return r; }; }

/* ===== Kartentexte im Wrath ===== */
{ const W = (k, f) => { const o = CARDS[k].txt; CARDS[k].txt = function(s, x, b){ return x && x.cw ? f.apply(this, arguments) : o.apply(this, arguments); }; };
  const BL = '<b class="buffline">Until the end of the fight:</b> ';
  const buffs = (n, b0) => `${m2v(n, b0)} buff${n > 1 ? 's' : ''}`;
  W('astralremedy', (s, x, b) => [`Remove ${buffs(x.cleanse, b('cleanse'))} from the target.`]);
  W('dawnembrace', (s, x, b) => [`Remove ${buffs(x.cleanse, b('cleanse'))} from the target.`]);
  W('cleansingray', () => ['Remove ALL buffs from the target.']);
  W('astralpurif', () => ['Remove ALL buffs from the target.']);
  W('lightabsol', (s, x, b) => ['Remove ALL buffs from the target.', cnd(cndOn('tBuffs', 2), `If at least 2 buffs were removed: draw ${m2v(x.absDraw, b('absDraw'))} card${x.absDraw > 1 ? 's' : ''}.`)]);
  for(const k of ['angelicveil', 'seraphicprot']) W(k, (s, x, b) => [`The target takes ${m2v(x.veil, b('veil'))}% more damage until your next turn.`]);
  W('astralinfusion', (s, x, b) => [`Your next heal on the target this turn deals ${m2v(celR(x.infuse), celR(b('infuse')))} more damage.`]);
  W('hymndawn', (s, x, b) => { const v = m2v(celR(x.hymn), celR(b('hymn'))); return [`The next Radiant Burn tick on the target deals ${v} more damage.`, cnd(cndOn('tNoBurn'), `If the target has no Radiant Burn: deal ${v} damage now instead.`)]; });
  for(const k of ['starbound', 'celestialbond']) W(k, (s, x, b) => [`${BL}whenever your heals damage the target, it gains Shaken ${m2v(x.promise, b('promise'))}.`]);
  W('constellation', (s, x) => [`${BL}every ${x.constel === 2 ? '<b class="up">2nd</b>' : '3rd'} Radiant Burn tick on the target deals <b${(x.constelV || 12) > 12 ? ' class="up"' : ''}>${celR(x.constelV || 12)}</b> more damage.`]);
  W('wingsfirm', (s, x, b) => [`${BL}the target takes ${m2v(x.wings, b('wings'))}% more damage.`]);
  W('aegisseraph', (s, x) => [`Prevent the next ${x.dbBlock > 1 ? '<b class="up">2</b> buffs' : 'buff'} the target would gain during the next <b>2</b> turns.`]);
  W('celimmortal', (s, x) => [`${BL}${x.immortal > 1 ? '<b class="up">twice</b>' : 'once'} per turn, when a hit leaves the target below ${CEL_EXEC_PCT}% HP: Execute (bosses take ${CEL_EXEC_BOSS} damage).`]);
  { const o = CARDS.thousandyears.txt; CARDS.thousandyears.txt = function(s, x, b){ const L = o.apply(this, arguments); return x && x.cw ? [...L, `Each tick: the target gains Shaken ${m2v(x.hotPow, b('hotPow'))}.`] : L; }; }
  { const o = CARDS.guidinglight.txt; CARDS.guidinglight.txt = function(s, x, b){ return x && x.cwo ? [cnd(cndOn('healDealt'), `If your heals already dealt damage this turn: draw <b>${x.healedDraw}</b> more.`)] : o.apply(this, arguments); }; }
  { const o = CARDS.c3_overflow.c3txt; CARDS.c3_overflow.c3txt = function(s, x, b){ const L = o.apply(this, arguments);
      return x && x.cwo ? L.map(t => t.replace("of the target's overheal becomes", "of the target's overheal and of your heals' overkill becomes").replace(', boosting its next Attack', ' for its next Attack')) : L; }; }
}
/* Hover-Begriffe: im Wrath keine Heil-/Schutzbegriffe, dafuer die neuen Debuffs */
{ const DROP = new Set(['Damage Reduction', 'Cleanse', 'Heal over Time', 'Empower']);
  const G = k => CEL_NEW[k], EXTRA = {veil:[G('celExposed')], wings:[G('celForsaken')], aegis:[G('celSealed')], infuse:[G('celSmite')], hymn:['Radiant Burn', G('celDirge')], promise:['Shaken', G('celStarcurse')], constel:['Radiant Burn', G('celDarkConst')], immortal:['Execute', G('celCondemned')], thousand:['Shaken'], cleanse:[]};
  { const _mk = m2Keywords; m2Keywords = function(c, s, d, add){
      const x = s.ax || {};
      if(!(x.cw && CELC[c.key])) return _mk.apply(this, arguments);
      const r = _mk.call(this, c, s, d, n => { if(!DROP.has(n)) add(n); });
      for(const n of EXTRA[CELC[c.key]] || []) add(n);
      return r; }; } }

/* ===== Spielablauf ===== */
{ const _pre = m2Pre; m2Pre = function(h, c, s, d, target, recipient){
    const x = s.ax || {}, MX = _pre.apply(this, arguments);
    try {
      const M = h.m2, t = target && !target.hero && !target.dead ? target : null;
      if(x.cwo && x.healedDraw) MX.healed0 = !!(M && M.healDealt);                                        // Guiding Light: bedingt durch Schaden der Heilkarten
      if(x.cw){
        if(t && (x.cleanse || x.cleanseAllT)) MX.celRem = celStrip(t, x.cleanseAllT ? 99 : x.cleanse);        // Buffs entfernen, vor dem Schaden
      }
      if(s.wrathConv && d.cel && s.dmg > 0){
        if(t && t.status && t.status.celSmite > 0){ S._celSmite = {t, n:t.status.celSmite}; delete t.status.celSmite; if(!PREVIEW) updateUnit(t); }   // Astral Infusion: fester Zuschlag auf den ersten Treffer
        if(heroList().some(u => !u.dead && u.c3ovl)) S._celOver = {sum:0};                                  // Overflowing Light: Overkill sammeln
      } 
    } catch(e){}
    return MX; }; }
/* Nach jedem in Schaden gewandelten Heilzauber: Guiding-Light-Merker, Starcurse -> Shaken, Overkill -> Radiance (Overflowing Light) */
function celConvPost(h, s, d, tgt){
  S._celSmite = null;
  if(!(s.wrathConv && d.cel && s.dmg > 0)){ S._celOver = null; return; }
  if(h.m2) h.m2.healDealt = 1;
  for(const e of s.aoe ? alive() : tgt ? [tgt] : []) if(!e.dead && e.status && e.status.celStarcurse > 0) celDebuff(e, 'shaken', e.status.celStarcurse);
  const o = S._celOver; S._celOver = null;
  if(o && o.sum > 0) for(const u of heroList()) if(!u.dead && u.c3ovl){ const add = Math.round(o.sum * u.c3ovl.p / 100), cur = u.status.c3rad || 0, nv = Math.min(u.c3ovl.q, cur + add); if(nv > cur){ u.status.c3rad = nv; if(!PREVIEW) updateUnit(u); } }
}
{ const _mp = m2Post; m2Post = async function(h, c, s, d, MX, target, recipient){
    const ax = s.ax, x = ax || {}, K = c && CELC[c.key], tgt = target && !target.hero && !target.dead ? target : null;
    if(!(x.cw && K)){
      const r = await _mp.apply(this, arguments);
      try { celConvPost(h, s, d, tgt); } catch(e){ S._celOver = null; }
      return r; }
    const n0 = tgt ? (tgt.m2dot || []).length : 0, reps = Math.max(1, s.repeats || 1);
    s.ax = {...ax, cleanse:0, cleanseAllT:0, absDraw:0, veil:0, wings:0, promise:0, hymn:0, constel:0, dbBlock:0, immortal:0, infuse:0};
    let r; try { r = await _mp.apply(this, arguments); } finally { s.ax = ax; }
    try {
      celConvPost(h, s, d, tgt);
      if(tgt && !tgt.dead){
        const st = tgt.status;
        if(K === 'veil'){ const add = Math.min(x.veil * reps, CEL_EXPO_CAP - (st.celExposed || 0)); if(add > 0) celDebuff(tgt, 'celExposed', add); }
        else if(K === 'wings'){ const add = Math.min(x.wings, CEL_FORS_CAP - (st.celForsaken || 0)); if(add > 0) celDebuff(tgt, 'celForsaken', add); }
        else if(K === 'aegis'){ tgt.m2sealN = (tgt.m2sealN || 0) + x.dbBlock; tgt.m2sealUntil = (S.round || 1) + 1; delete st.celSealed; celDebuff(tgt, 'celSealed', 2); }
        else if(K === 'infuse') celDebuff(tgt, 'celSmite', celWrathMul(h, x.infuse));
        else if(K === 'promise') celDebuff(tgt, 'celStarcurse', x.promise);
        else if(K === 'immortal') celDebuff(tgt, 'celCondemned', x.immortal);
        else if(K === 'constel'){ const had = tgt.m2wconst > 0; tgt.m2wconst = had ? Math.min(tgt.m2wconst, x.constel) : x.constel; if(!had) tgt.m2wcbase = tgt.m2wtick || 0; celDebuff(tgt, 'celDarkConst', celWrathMul(h, x.constelV || 12)); }
        else if(K === 'hymn'){ if((tgt.m2dot || []).length) celDebuff(tgt, 'celDirge', celWrathMul(h, x.hymn)); else { dealDamage(tgt, celWrathMul(h, x.hymn)); if(tgt.hp <= 0) killEnemy(tgt); } }
        else if(K === 'thousand'){ for(const q of (tgt.m2dot || []).slice(n0)) q.shk = (q.shk || 0) + x.hotPow; }
      }
      if(K === 'cleanse' && x.absDraw && MX && MX.celRem >= 2) drawCards(h, x.absDraw);                       // Light of Absolution
    } catch(e){ S._celOver = null; try { console.error('celcurse post', e); } catch(_){} }
    return r; }; }

/* Radiant-Burn-Tick: Dirge, Dark Constellation, Starcurse (Shaken je Tick), Shaken je Tick (Thousand Years) */
{ const _et = m2EnemyTick; m2EnemyTick = function(e){
    const L = (e.m2dot || []).slice();
    if(!L.length) return _et.apply(this, arguments);
    const add = new Map(); let shake = 0;
    try { let dirge = e.status.celDirge > 0;
      for(const q of L){ let b = 0;
        e.m2wtick = (e.m2wtick || 0) + 1;
        if(dirge){ b += e.status.celDirge; delete e.status.celDirge; dirge = false; }
        if(e.m2wconst && (e.m2wtick - (e.m2wcbase || 0)) % e.m2wconst === 0) b += e.status.celDarkConst || 18;
        if(b){ add.set(q, b); q.n += b; }
        shake += (q.shk || 0) + (e.status.celStarcurse || 0); } } catch(x){}
    const r = _et.apply(this, arguments);
    try { for(const [q, b] of add) if((e.m2dot || []).includes(q)) q.n -= b; if(add.size) m2DotStatus(e); if(shake > 0 && !e.dead && e.hp > 0) celDebuff(e, 'shaken', shake); updateUnit(e); } catch(x){}
    return r; }; }

/* Rundenwechsel: Exposed/Smitten laufen aus, Sealed zaehlt Runden, Condemned-Zaehler zurueck, Guiding-Light-Merker zurueck */
{ const _ts = m2TeamTurnStart; m2TeamTurnStart = function(){
    const r = _ts.apply(this, arguments);
    try {
      for(const e of S.enemies || []){ if(e.dead || !e.status) continue; let ch = false;
        if(e.status.celExposed){ delete e.status.celExposed; ch = true; }
        if(e.status.celSmite){ delete e.status.celSmite; ch = true; }
        if(e.m2sealUntil){ if(e.m2sealUntil < (S.round || 1)){ delete e.status.celSealed; e.m2sealN = 0; e.m2sealUntil = 0; } else e.status.celSealed = e.m2sealUntil - (S.round || 1) + 1; ch = true; }
        if(e.m2condUsed){ e.m2condUsed = 0; }
        if(ch) updateUnit(e); }
      for(const h of heroList()) if(h.m2) h.m2.healDealt = 0;
    } catch(x){}
    return r; }; }

/* Radiant-Burn-Vorschau am Lebensbalken/Tooltip: echter naechster Tick inkl. Dirge, Dark Constellation, Exposed/Forsaken */
if(typeof rbTickAmount === 'function'){ const _rb = rbTickAmount; rbTickAmount = function(u, a){
    const L = u && u.m2dot || [];
    if(!L.length || !celEn(u)) return _rb.apply(this, arguments);
    let bonus = 0, tick = u.m2wtick || 0, dirge = u.status && u.status.celDirge > 0 ? u.status.celDirge : 0;
    for(let i = 0; i < L.length; i++){ tick++; if(dirge){ bonus += dirge; dirge = 0; } if(u.m2wconst && (tick - (u.m2wcbase || 0)) % u.m2wconst === 0) bonus += (u.status.celDarkConst || 18); }
    const base = L.reduce((x, q) => x + (q.n || 0), 0), m = celTakeMul(u); let tot = base + bonus; if(m !== 1) tot = Math.max(1, Math.round(tot * m));
    const dd = tot - base; L[0].n += dd;
    try { return _rb.apply(this, arguments); } finally { L[0].n -= dd; } }; }
