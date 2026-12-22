/* Nutzer 05.12.: Aktion im Namen eines Helden ausfuehren (Statistik-Zuordnung) */
function c3As(h, fn){ const a = S.actor; S.actor = h; try { return fn(); } finally { S.actor = a; } }
/*BOSSES2-BEGIN*/
/* ===== Boss-Rework (04.12.): Morrgan, Malgrath, Vaelor, Khepri =====
   Entwurf: tools/elite_boss_rework.md. Nur Mechanik, keine neue Optik (Artwork zeichnen die Grafiker).
   Zustand liegt auf den Gegnern/Helden (S wird in der Vorschau geklont): e.decrees, e.malCnt, e.malViol, e.aegisL (Schichten),
   e.aegisTot, e.aegisPts, e.staggered, e.shifts; Helden: status.condemned. Alles laeuft ueber Aktionen / Gegnerphase (deterministisch, kein rng).
   Quell-Patches (Aegis-Schichten in dealDamage/loseHP, Malgrath-Faktor) stehen in ev2/bosses2.py. */

/* ---------- Werte ---------- */
try { SHIFTER_BOSS.hp = 142; BIOME_BOSSES.morrgan.hp = 142; } catch(e){}
try { KHEPRI_BOSS.hp = 150; BIOME_BOSSES.khepri.hp = 150; } catch(e){}
const BS_LOCK = ['shifting', 'decree', 'decree2', 'charging', 'sundial', 'sunRad', 'sunless', 'corona'];
BS_LOCK.forEach(k => LOCKED_BUFFS.add(k));
const bsHeroN = () => Math.max(1, (S.party || []).length);
const bsBoss = key => (S.enemies || []).find(x => !x.dead && x.key === key) || null;

/* ---------- Symbole (16x16, viewBox 40x40) ---------- */
const BS_SEG = (n, col, r = 17, gap = 5) => { const C = 2 * Math.PI * r, L = C / n - gap; return `<circle cx="20" cy="20" r="${r}" fill="none" stroke="${col}" stroke-width="4" stroke-dasharray="${L.toFixed(1)} ${gap}" transform="rotate(-90 20 20)"/>`; };
const BS_SHIELD = `<path d="M20 10 L29 13.5 V22 Q29 29.5 20 33 Q11 29.5 11 22 V13.5Z" fill="#1a2240" stroke="#8fe8ff" stroke-width="2.4"/><circle cx="20" cy="21" r="3.4" fill="#dffaff"/>`;
const BS_SCROLL = c => `<svg width="16" height="16" viewBox="0 0 40 40"><rect x="7" y="5" width="26" height="30" rx="3" fill="#e8d6a8" stroke="#4a2a10" stroke-width="2.4"/><path d="M12 12 H28 M12 17 H28 M12 22 H22" stroke="#7a5a30" stroke-width="2.2" stroke-linecap="round"/><circle cx="27" cy="29" r="6.5" fill="${c}" stroke="#2a0a0a" stroke-width="2"/><path d="M24 29 H30 M27 26 V32" stroke="#ffe8c8" stroke-width="1.8"/></svg>`;
const BS_SUN = (col, rays, core = '#ffd23a') => `<svg width="16" height="16" viewBox="0 0 40 40"><g stroke="${col}" stroke-width="3.4" stroke-linecap="round">${Array.from({length:rays}, (_, i) => `<path transform="rotate(${i * 360 / rays} 20 20)" d="M20 3.5 V9"/>`).join('')}</g><circle cx="20" cy="20" r="9.5" fill="${core}" stroke="#4a2a06" stroke-width="2.4"/></svg>`;
const BS_DIAL = (i, dead) => { const pts = [[5, 27], [14, 11], [26, 11], [35, 27]]; const [x, y] = dead ? [20, 22] : pts[i];
  return `<svg width="16" height="16" viewBox="0 0 40 40"><path d="M4 30 Q20 -2 36 30" fill="none" stroke="${dead ? '#5a3a6a' : '#c8a050'}" stroke-width="3.2" stroke-linecap="round"/><path d="M3 32 H37" stroke="#6a4a20" stroke-width="3" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="${dead ? 8 : 6}" fill="${dead ? '#0a0612' : '#ffd23a'}" stroke="${dead ? '#ff8a2a' : '#4a2a06'}" stroke-width="2.4"/></svg>`; };
const BS_GLYPH = {
  bear:`<svg width="13" height="13" viewBox="0 0 40 40"><ellipse cx="20" cy="26" rx="10" ry="8.5" fill="#d8b070" stroke="#3a1a08" stroke-width="2.6"/><circle cx="7" cy="16" r="4.4" fill="#d8b070" stroke="#3a1a08" stroke-width="2.2"/><circle cx="15" cy="8" r="4.4" fill="#d8b070" stroke="#3a1a08" stroke-width="2.2"/><circle cx="25" cy="8" r="4.4" fill="#d8b070" stroke="#3a1a08" stroke-width="2.2"/><circle cx="33" cy="16" r="4.4" fill="#d8b070" stroke="#3a1a08" stroke-width="2.2"/></svg>`,
  hawk:`<svg width="13" height="13" viewBox="0 0 40 40"><path d="M3 24 Q10 6 24 5 Q34 5 37 12 Q28 12 24 18 Q30 22 25 32 Q22 24 14 26 Q8 28 3 24Z" fill="#b8884a" stroke="#3a1a08" stroke-width="2.4" stroke-linejoin="round"/><circle cx="29" cy="11" r="1.8" fill="#fff"/></svg>`,
  serpent:`<svg width="13" height="13" viewBox="0 0 40 40"><path d="M10 8 Q30 4 30 14 Q30 22 14 24 Q6 26 9 33 Q12 37 30 34" fill="none" stroke="#3a1a08" stroke-width="9" stroke-linecap="round"/><path d="M10 8 Q30 4 30 14 Q30 22 14 24 Q6 26 9 33 Q12 37 30 34" fill="none" stroke="#6ac04a" stroke-width="5" stroke-linecap="round"/></svg>`,
};
Object.assign(SVG, {
  morShiftIcon:`<svg width="16" height="16" viewBox="0 0 40 40"><ellipse cx="20" cy="27" rx="9.5" ry="7.5" fill="#e08a3a" stroke="#3a1a08" stroke-width="2.4"/><circle cx="8" cy="17" r="4" fill="#e08a3a" stroke="#3a1a08" stroke-width="2"/><circle cx="15" cy="9" r="4" fill="#e08a3a" stroke="#3a1a08" stroke-width="2"/><circle cx="25" cy="9" r="4" fill="#6ac04a" stroke="#1a3a10" stroke-width="2"/><circle cx="32" cy="17" r="4" fill="#6ac04a" stroke="#1a3a10" stroke-width="2"/><path d="M27 30 q5 -2 7 3 q-6 3 -7 -3Z" fill="#6ac04a" stroke="#1a3a10" stroke-width="1.6"/></svg>`,
  decree_silence:BS_SCROLL('#8a5ad8'), decree_steel:BS_SCROLL('#4a8ae8'), decree_fealty:BS_SCROLL('#e8b83a'), decree_haste:BS_SCROLL('#e8582a'),
  condemnedIcon:`<svg width="16" height="16" viewBox="0 0 40 40"><circle cx="20" cy="20" r="15" fill="#8a1a24" stroke="#2a0408" stroke-width="2.6"/><circle cx="20" cy="20" r="9" fill="none" stroke="#e06a70" stroke-width="2"/><path d="M22 4 L16 17 L24 21 L17 36" stroke="#1a0206" stroke-width="3.2" fill="none" stroke-linejoin="round"/><path d="M22 4 L16 17 L24 21 L17 36" stroke="#ffd8d0" stroke-width="1" fill="none" stroke-linejoin="round"/></svg>`,
  chargingIcon:`<svg width="16" height="16" viewBox="0 0 40 40"><path d="M20 3 L34 20 L20 37 L6 20Z" fill="#1a2a50" stroke="#8fe8ff" stroke-width="2.8" stroke-linejoin="round"/><circle cx="20" cy="20" r="6.5" fill="#dffaff"/><path d="M20 0 V6 M20 34 V40" stroke="#ffe060" stroke-width="2.6" stroke-linecap="round"/></svg>`,
  sunRadIcon:BS_SUN('#ffb02a', 8), sunlessIcon:`<svg width="16" height="16" viewBox="0 0 40 40"><circle cx="20" cy="20" r="15" fill="#4a4a58" stroke="#1a1a24" stroke-width="2.6"/><path d="M26 8 A13 13 0 1 0 31 27 A10 10 0 1 1 26 8Z" fill="#c8c8e0" stroke="#1a1a24" stroke-width="1.6"/></svg>`,
  coronaIcon:`<svg width="16" height="16" viewBox="0 0 40 40"><circle cx="20" cy="20" r="16" fill="none" stroke="#ff8a2a" stroke-width="3.4"/><circle cx="20" cy="20" r="11" fill="#0a0612" stroke="#ffd23a" stroke-width="1.6"/></svg>`,
  atkExecIcon:`<svg width="28" height="28" viewBox="0 0 28 28"><circle cx="14" cy="14" r="11" fill="#8a1a24" stroke="#2a0408" stroke-width="2"/><path d="M8 20 L20 8 M8 8 L20 20" stroke="#ffd8d0" stroke-width="2.6" stroke-linecap="round"/></svg>`,
});
for(let n = 1; n <= 4; n++) SVG['aegisL' + n] = `<svg width="16" height="18" viewBox="0 0 40 40">${BS_SEG(n, '#8fe8ff', 17, n === 1 ? 0.01 : 5)}${BS_SHIELD}</svg>`;
for(let i = 0; i < 4; i++) SVG['sundial' + i] = BS_DIAL(i, false);
SVG.sundial4 = BS_DIAL(0, true);
ATK_TYPES.exec = {name:'Royal Execution', desc:'strikes every Condemned hero once per stack'};
ATK_SVG.exec = s => SVG.atkExecIcon.replace(/width="28" height="28"/, `width="${Math.round(28 * s)}" height="${Math.round(28 * s)}"`);
SVG.atkKw_exec = ATK_SVG.exec(.8);
TAUNT_KEEPS.add('exec');
DEBUFF_SET.add('condemned');
Object.assign(DBF_COL, {condemned:'#c8283a'});
const BS_SEAL = `<svg viewBox="0 0 40 40" width="46" height="46"><circle cx="20" cy="20" r="14" fill="#c8283a" stroke="#2a0408" stroke-width="3"/><circle cx="20" cy="20" r="8" fill="none" stroke="#ff9a9a" stroke-width="2"/><path d="M22 6 L16 18 L24 22 L17 34" stroke="#2a0408" stroke-width="3" fill="none"/></svg>`;
DBF_FX.condemned = (u, c, d) => {                                       // Siegelwachs faellt auf den Helden, roter Ring schliesst sich
  AX.icon(u, BS_SEAL, [{transform:'translate(0,-46px) scale(.4)', opacity:0}, {transform:'translate(0,-4px) scale(1.1)', opacity:1, offset:.5}, {transform:'translate(0,0) scale(1.5,.6)', opacity:0}], 560, {at:'top', dy:10, delay:d, z:27, cls:'ax-g', c});
  AX.ring(u, c, 96, {at:'feet', flat:true, delay:d + 260, dur:520, s:1.4}); AX.ring(u, '#ffb0a0', 60, {at:'feet', flat:true, delay:d + 360, dur:420, s:1.1});
  AX.sparks(u, [c, '#ff9a9a', '#3a0408'], 8, {dist:30, sz:4, shape:'bubble', delay:d + 260, dur:520}); AX.flash(u, c, {delay:d + 260, b:1.2}); };
{ const _sfx = AUDIO.sfx; AUDIO.sfx = function(n, o){
    if(n === 'dbf' && o && o.k === 'condemned'){ const me = this; _sfx.call(me, 'dbf', {...o, k:'sentence'}); setTimeout(() => { try { _sfx.call(me, 'dbf', {...o, k:'hunted'}); } catch(e){} }, 120); return; }
    return _sfx.apply(this, arguments); }; }

/* ---------- Schaden-Fenster: Shifting +20 %, Sunless +30 % (Gegner nehmen mehr Schaden, auch Gift/Burn, Vorschau inklusive) ---------- */
const bsTakeMul = t => (t && !t.hero && t.status) ? (t.status.shifting ? 1.2 : 1) * (t.status.sunless ? 1.3 : 1) : 1;
{ const _dd = dealDamage; dealDamage = function(t, amount){ const m = bsTakeMul(t); if(m !== 1 && amount > 0) arguments[1] = Math.max(1, Math.round(amount * m)); return _dd.apply(this, arguments); };
  const _lh = loseHP; loseHP = function(t, amount, cls){ const m = bsTakeMul(t); if(m !== 1 && amount > 0) arguments[1] = Math.max(1, Math.round(amount * m)); return _lh.apply(this, arguments); }; }

/* ======================= Morrgan ======================= */
const MOR_FORMS = ['bear', 'hawk', 'serpent'], MOR_NAME = {bear:'Bear', hawk:'Hawk', serpent:'Serpent'};
function morNext(e){ const opts = MOR_FORMS.filter(f => f !== e.form); const k = ((parseInt(String(e.id).slice(1)) || 0) * 31 + (e.shifts || 0) * 17 + (S.fight || 0) * 13) % opts.length; return opts[k]; }   // deterministisch, kein rng
{ const _sf = shiftForm; shiftForm = function(e, form){ if(PREVIEW) return; const f = form || morNext(e); const r = _sf.call(this, e, f); e.status.shifting = 1; updateUnit(e);
    try { if(!gxOff()) AX.sparks(e, ['#6ac04a', '#e08a3a', '#a8e070'], 12, {dist:46, sz:6, shape:'leaf', dur:700}); } catch(x){}
    return r; }; }
shiftEffect = async function(e){                                         // wie bisher, Steigerung bei 4 Stufen gedeckelt (Block 34, Poison 11, Strength +6 je Falke)
  if(e.dead) return;
  const k = e.shifts = (e.shifts || 0) + 1, n = Math.min(4, k);
  if(e.form === 'bear'){ gainBlock(e, 10 + 6 * n); heal(e, Math.round(e.maxHp * 0.15)); floatText(e, 'Bear: Shield + Heal', 'status-f'); }
  else if(e.form === 'hawk'){ applyStatus(e, 'strength', 2 + n); floatText(e, `Hawk: +${2 + n} Strength`, 'dmg'); }
  else if(e.form === 'serpent'){ S.actor = e; living().forEach(h => applyStatus(h, 'poison', 3 + 2 * n + enemyDotBonus())); S.actor = null; floatText(e, `Serpent: ${3 + 2 * n + enemyDotBonus()} Poison on all`, 'poison-f'); }
  updateUnit(e); await sleep(700);
};
function morUi(u){
  const sc = u.el && u.el.querySelector('.shiftctr'); if(!sc) return;
  const old = sc.querySelector('.morNx'); if(old) old.remove();
  const nx = morNext(u); sc.insertAdjacentHTML('beforeend', `<span class="morNx" style="display:inline-flex;margin-left:3px;gap:2px;align-items:center" title="">${BS_GLYPH[nx]}</span>`);
  sc.dataset.tip = (sc.dataset.tip || '').replace(/ Next form: \w+\.$/, '') + ` Next form: ${MOR_NAME[nx]}.`;
}

/* ======================= Malgrath ======================= */
const MAL_DEC = {
  silence:{name:'Decree of Silence', who:'play a Skill'},
  steel:{name:'Decree of Steel', who:'play a Block card'},
  fealty:{name:'Decree of Fealty', who:'attack a Herald of the Crown (area attacks included)'},
  haste:{name:'Decree of Haste', who:'play fewer than 3 cards'},
};
const malHeralds = () => (S.enemies || []).filter(x => !x.dead && x.key === 'imp');
const malStacks = () => { try { return heroList().reduce((a, h) => a + (h.status.condemned || 0), 0); } catch(e){ return 0; } };
function malPick(e){                                                      // Dekrete fuer die kommende Heldenrunde (Rotation, kein rng)
  const ph = e.phase || 1; if(ph >= 3) return [];
  if(bsHeroN() === 1 && (e.turn || 1) % 2 === 0) return [];              // solo: nur jede 2. Runde
  const pool = ph === 1 ? ['silence', 'steel'] : ['silence', 'steel', 'fealty', 'haste'].filter(k => k !== 'fealty' || malHeralds().length);
  const n = Math.max(0, (e.turn || 1) - 1), a = pool[n % pool.length];
  return ph >= 2 && pool.length > 2 ? [a, pool[(n + 2) % pool.length]] : [a];
}
function malActive(e){ const L = e.decrees || []; return L.filter((k, i) => i === 0 || malHeralds().length).filter(k => k !== 'fealty' || malHeralds().length); }
const malTip = (u, i) => { const k = malActive(u)[i]; if(!k) return ''; const d = MAL_DEC[k];
  return `Royal Decree: ${d.name}. Heroes who ${d.who} this turn become Condemned (once per turn).${i === 0 && u.decrees && u.decrees[1] && malHeralds().length ? ' A second decree holds while a Herald lives.' : ''}`; };
function malSync(e){ const A = malActive(e); for(const [k, i] of [['decree', 0], ['decree2', 1]]){ if(A[i]) e.status[k] = 1; else delete e.status[k]; } }
function malBoss(){ return bsBoss('boss'); }
function malViolates(h, c, target){                                       // Verstoss gegen ein aktives Dekret? (Hand-Markierung, Spielen, Sim-Bot)
  const e = malBoss(); if(!e || !h || !c) return false; const A = malActive(e); if(!A.length) return false;
  const d = cardD(c), tg = target && typeof target === 'object' ? target : (target ? (S.enemies || []).find(x => x.id === target) : null);
  if(A.includes('silence') && d.type === 'skill') return true;
  if(A.includes('steel') && d.type === 'block') return true;
  if(A.includes('fealty') && d.type === 'attack' && tg && !tg.hero && tg.key === 'imp') return true;
  if(A.includes('fealty') && malHeralds().length){ let aoe = false; try { const s = stats(c); aoe = !!(s.aoe && ((s.dmg || 0) > 0 || (s.hits || 0) > 0)); } catch(x){} if(aoe) return true; }   // Nutzer 05.12.: Flaechenkarten treffen die Heralds mit
  return false;
}
/* 20.12. (Nutzer): Zufallsangriffe (Karte random oder Drunk-Master-Passiv) koennen einen Herald treffen -> in der Hand ebenfalls rot markieren.
   Lowest-HP-Karten (Bottle Smash) nur, wenn ihr festes Ziel ein Herald ist. Nur Anzeige, Condemned gibt es erst beim echten Treffer. */
function malMayHitHerald(h, c){
  try { const e = malBoss(); if(!e || !malActive(e).includes('fealty') || !malHeralds().length) return false;
    const d = cardD(c); if(d.type !== 'attack') return false; const s = stats(c);
    if(typeof lowHpCard === 'function' && lowHpCard(c)){ const t = lowestHpEnemy(S.enemies.filter(x => !x.dead)); return !!(t && t.herald); }
    return !!(s.random || h.spec === 'drunkmaster'); } catch(x){ return false; } }
function malCondemn(h){
  const e = malBoss(); if(!e || !h || h.dead || PREVIEW) return;
  e.malViol = e.malViol || {}; if(e.malViol[h.id]) return; e.malViol[h.id] = 1;
  applyStatus(h, 'condemned', 1);
}
{ const _pc = playCard; playCard = async function(h, i, target){
    const e = !PREVIEW && h && h.hero ? malBoss() : null, c = e && h.hand ? h.hand[i] : null;
    if(!c) return _pc.apply(this, arguments);
    const viol = malViolates(h, c, target);
    const pm = S._malAtk; S._malAtk = cardD(c).type === 'attack' ? h : null;   // 20.12.: Zufallstreffer auf einen Herald zaehlen auch (siehe dealDamage unten)
    let r; try { r = await _pc.apply(this, arguments); } finally { S._malAtk = pm; }
    if(!h.hand.includes(c)){ e.malCnt = e.malCnt || {}; e.malCnt[h.id] = (e.malCnt[h.id] || 0) + 1; if(viol) malCondemn(h);
      try { if(!e.dead && (viol || (e.malCnt[h.id] === 3 && malActive(e).includes('haste')))) updateUnit(e); } catch(x){} }   // 20.12.: Execution-Plakette (Condemned +Haste) sofort nachziehen
    return r; }; }
/* 20.12. (Nutzer): Decree of Fealty – auch Zufallstreffer (und jeder andere Treffer einer gespielten Attack) auf einen Herald machen den Helden Condemned */
{ const _dd = dealDamage; dealDamage = function(t, amount){
    try { const h = S._malAtk; if(!PREVIEW && h && !S.dotTick && t && !t.hero && !t.dead && t.herald && S.actor === h){ const e = malBoss(); if(e && malActive(e).includes('fealty') && !(e.malViol || {})[h.id]){ malCondemn(h); try { updateUnit(e); } catch(x){} } } } catch(x){}
    return _dd.apply(this, arguments); }; }
{ const _et = enemyTurn; enemyTurn = async function(){                     // Decree of Haste: am Ende der Heldenrunde pruefen
    const e = !PREVIEW ? malBoss() : null;
    if(e && malActive(e).includes('haste')) for(const h of heroList()) if(!h.dead && ((e.malCnt || {})[h.id] || 0) < 3) malCondemn(h);
    return _et.apply(this, arguments); }; }
{ const _rh = renderHand; renderHand = function(){ const r = _rh.apply(this, arguments);
    try { if(!PREVIEW){ const e = malBoss(), h = S.phase === 'hero' ? (typeof peekHero === 'function' && peekHero() || activeHero()) : null;
      document.querySelectorAll('#hand .card').forEach(el => el.classList.toggle('decreeViol', !!(e && h && el._card && (malViolates(h, el._card, null) || malMayHitHerald(h, el._card))))); } } catch(x){}
    return r; }; }
{ const st = document.createElement('style'); st.textContent = '#hand .card.decreeViol{outline:2px solid #c8283a;outline-offset:-2px;box-shadow:0 0 10px #c8283a99}'; document.head.appendChild(st); }
{ const _at = atkTargets; atkTargets = function(e, it){ if(it && it.exec) return formationLiving().filter(h => (h.status.condemned || 0) > 0).map(h => [h, 1]); return _at.apply(this, arguments); }; }
{ const _inc = incomingFor; incomingFor = function(h){                    // Vorschau: Royal Execution trifft jeden Condemned-Helden Stapel-mal
    const ex = (S.enemies || []).filter(e => !e.dead && e.intent && e.intent.exec && !e.intentDone);
    if(!ex.length) return _inc.apply(this, arguments);
    /* 19.12.: Decree of Haste verurteilt beim Zugende jeden Helden mit weniger als 3 Karten (enemyTurn-Huelle oben) - Vorschau rechnet diesen Stapel mit.
       dmg bleibt stehen (dmg 0 loeste sonst tauntExtra aus: falscher Taunt-Treffer auf den Taunter), Ziele kommen aus atkTargets (nur Condemned). */
    const mb = malBoss(), pend = [];
    if(mb && malActive(mb).includes('haste')) for(const u of heroList()) if(!u.dead && !(mb.malViol || {})[u.id] && ((mb.malCnt || {})[u.id] || 0) < 3){ pend.push([u, u.status.condemned]); u.status.condemned = (u.status.condemned || 0) + 1; }
    const hold = ex.map(e => [e, e.intent]); ex.forEach(e => { e.intent = {...e.intent, hits:Math.max(1, h.status.condemned || 0)}; });
    try { return _inc.apply(this, arguments); } finally { hold.forEach(([e, it]) => { e.intent = it; }); pend.forEach(([u, v]) => { if(v) u.status.condemned = v; else delete u.status.condemned; }); } }; }
const malAI0 = e => {
  const t = e.turn, ph = e.phase, st = malStacks(), EX = {atk:'exec', exec:1, dmg:6, name:'Royal Execution'};
  if(ph === 1) return [{atk:'front', dmg:13, name:"Sovereign's Edge"}, {atk:'normal', dmg:9, brittle:1, name:'Dread Command'}, EX][(t - 1) % 3];
  if(ph === 2){ if(malHeralds().length < 2 && t % 3 === 1) return {summon:'imp', block:12, name:'Call the Shadows'};
    return [{atk:'aoe', dmg:6, hits:2, burn:5, name:'Hellfire'}, {atk:'pierce', dmg:15, name:'Molten Cleave'}, EX][(t - 1) % 3]; }
  return t % 2 === 1 ? {block:25, strength:3, name:'Gathering Doom (Cataclysm next!)'} : {atk:'aoe', dmg:14 + 3 * st, cata:1, name:'Cataclysm'};
};
function malRename(e){                                                    // Shadow Imps heissen Heralds of the Crown
  for(const x of S.enemies) if(x.key === 'imp' && x.summoner === e.id && !x.herald){ x.herald = true; x.name = 'Herald of the Crown';
    try { const n = x.el && x.el.querySelector('.uname'); if(n) n.childNodes.forEach(c => { if(c.nodeType === 3) c.textContent = x.name; }); } catch(er){} }
}
async function malExecAction(e, it){
  try { await deCoverFire(e, it); } catch(x){}
  if(e.dead) { checkHeroDeaths(); return; }
  const L = formationLiving().filter(h => (h.status.condemned || 0) > 0);
  if(!L.length){                                                          // The court is silent
    const k = e.mult * 1.45 * 1.10; gainBlock(e, Math.max(1, Math.round(20 * k))); applyStatus(e, 'strength', 1); retrigger(e.el, 'shield'); updateUnit(e); await sleep(300); return; }
  for(const h of L){
    const n = h.status.condemned || 0;
    for(let k = 0; k < n && !h.dead && !e.dead; k++){
      retrigger(e.el, 'lunge'); await sleep(130);
      let v = Math.round(attackValue(e, it.dmg) * c3GuardMul(e, h)), total = 0; const plB0 = h.block, sp = plSplit(h, v);
      if(sp){ total += dealDamage(h, sp.a); dealDamage(sp.p, sp.b); try { plOathFx(sp.p, h, true); c3OathShieldHit(h); } catch(x){} } else total += dealDamage(h, v);
      plOnHit(h, v, plB0, e); c3AfterHit(e, h); gainFury(h, 1, 'hit');
      if(!e.dead){ const st = h.status;
        if(st.thorns){ try { plThornFx(h, e); } catch(x){} c3ThornDmg(h, e, plThornDmg(h)); }
        { const ow = h.kxOath && S.heroes[h.kxOath]; if(ow && ow !== h && !ow.dead && ow.status.thorns && e.hp > 0){ try { plThornFx(ow, e); c3OathShieldHit(h); } catch(x){} c3ThornDmg(ow, e, plThornDmg(ow)); } }
        if(st.staticArmor) c3As(h, () => dealDamage(e, st.maxRange ? st.staticArmor : rand(1, st.staticArmor)));
        m2Retaliate(h, e);
        if(e.hp <= 0) killEnemy(e); else { if(st.flameArmor) c3As(h, () => applyStatus(e, 'burn', st.flameArmor)); if(st.frostArmor) c3As(h, () => applyStatus(e, 'ice', st.frostArmor)); } }
      if(e.dead){ checkHeroDeaths(); return; }
      if(e.passive && e.passive.lifesteal && total > 0){ await sleep(100); heal(e, total); }
      checkHeroDeaths(); if(allHeroesDead()) return; await sleep(160);
    }
  }
  for(const h of heroList()){ if(h.status.condemned){ delete h.status.condemned; updateUnit(h); } }   // Schuld abgerechnet
}

/* ======================= Vaelor ======================= */
const vaDmg = (e, x) => { const v = Math.max(1, Math.round(x * e.mult * 1.45 * easyF())); return Math.max(1, Math.round(v * (PARTY_DMG[(S.party || []).length] || 1))); };
function vaSyncBeam(t){ const it = t.intent; if(!it || it.vaBase == null || t.intentDone) return; it.dmg = vaDmg(t, it.vaBase + (it.perLayer || 0) * (t.aegisL ? t.aegisL.length : 0)); if(!PREVIEW) updateUnit(t); }
function bsAegisHit(t, amount){                                           // ersetzt den Aegis-Block in dealDamage/loseHP (Patch in bosses2.py)
  const L = t.aegisL;
  if(!L || !L.length){                                                    // alte Aegis ohne Schichten
    if(hardOn() && amount > 0) amount = Math.max(0, amount - 1);
    const ab = Math.min(t.status.aegis, amount); t.status.aegis -= ab; amount -= ab;
    if(S.actor && S.actor.hero) statAdd(S.actor, 'dmg', ab, 'shield');
    if(!t.status.aegis){ delete t.status.aegis; floatText(t, 'Aegis broken!', 'crit-f'); retrigger(t.el, 'hit'); }
    return amount; }
  if(hardOn() && amount > 0) amount = Math.max(0, amount - 1);           // Hard: Plated Aegis, jeder Treffer auf die Aegis 1 weniger
  const ab = Math.min(L[0], amount); L[0] -= ab; amount -= ab;            // ein Treffer: hoechstens eine Schicht
  if(S.actor && S.actor.hero) statAdd(S.actor, 'dmg', ab, 'shield');
  if(L[0] <= 0){
    L.shift(); floatText(t, L.length ? 'Layer broken!' : 'Aegis broken!', 'crit-f'); retrigger(t.el, 'hit');
    if(L.length) amount = 0;                                              // Ueberschaden verfaellt, solange noch eine Schicht steht
    else {                                                                // alle Schichten weg: Staggered (Vulnerable 2, naechster Zug faellt aus)
      t.staggered = true; t.status.vulnerable = (t.status.vulnerable || 0) + 2; delete t.status.charging;
      if(!t.intentDone) t.intent = {name:'Staggered', stagger:1};
      floatText(t, 'Staggered!', 'crit-f'); }
  } else amount = 0;
  if(L.length) t.status.aegis = L[0]; else delete t.status.aegis;
  vaSyncBeam(t); if(!PREVIEW) updateUnit(t);
  return amount;
}
const vaAI0 = e => {   // 07.12.: Aegis-Wert -10 % (Rundung erst nach Skalierung, Easy/Hard-Faktoren obendrauf)
  const t = e.turn, low = e.hp < e.maxHp / 2, L = 3 + (low ? 1 : 0), solo = bsHeroN() === 1, base = (solo ? 30 : 28) + (low ? 6 : 0);   // solo: Schichten 10 Punkte, Strahl 30; Gruppe: 8 Punkte, Strahl 28 (Sim-Abgleich)
  switch((t - 1) % 4){
    case 0: return {aegis:(solo ? 10 : 8) * 0.9, layers:L, atk:'normal', dmg:8, cleanseHalf:1, cleanseOwn:1, name:'Raise Aegis'};
    case 1: return {charge:1, name:'Charging (1/2)'};
    case 2: return {atk:'pierce', dmg:base, vaBase:base, perLayer:4, needsAegis:true, name:'Annihilation Beam'};
    default: return {atk:'front', dmg:10, hits:2, brittle:1, name:'Shield Bash'};
  }
};

/* ======================= Khepri ======================= */
const KH_ST = ['Dawn', 'Zenith', 'Dusk', 'Night'];
const khRoll = () => (S.enemies || []).filter(x => !x.dead && x.roller);
const khAI0 = e => {
  const t = e.turn, ph = e.phase, rad = e.status.sunRad || 0, bn = Math.max(1, Math.ceil(rad / 2));
  if(ph >= 3){ const k = t % 3, left = 3 - ((t - 1) % 3);
    const it = k === 1 ? {atk:'front', dmg:24, name:'Umbral Bite', leech:1} : k === 2 ? {atk:'aoe', dmg:9, name:'Black Corona'} : {atk:'aoe', dmg:22, leech:1, name:'Devour the Sun'};
    return {...it, st:4, corona:left}; }
  const s = (t - 1) % 4;
  if(s === 0) return ph === 2 ? {atk:'front', dmg:22 + rad, rad:'rollers', dawn:1, st:0, name:'Emerge'} : {block:20, rad:2, dawn:1, st:0, name:'Rising Sun'};
  if(s === 1) return {atk:'pierce', dmg:17 + rad, burn:bn, sun:1, rad:1, st:1, name:'Solar Beam'};
  if(s === 2) return {atk:'aoe', dmg:9 + rad, burn:bn, sun:1, st:2, name:'Sun Flare'};
  return ph === 2 ? {burrow:1, night:1, st:3, name:'Sand Tomb'} : {atk:'front', dmg:12, night:1, st:3, name:'Sunset'};
};
function khGain(e, n){ if(!(n > 0)) return; e.status.sunRad = Math.min(6, (e.status.sunRad || 0) + n); updateUnit(e);
  try { if(!gxOff()) AX.flash(e, '#ffd24a', {b:1.4, dur:420}); } catch(x){} }

const KH_STAGE = ['dawn', 'zenith', 'dusk', 'night', 'eclipse'];
const khDark = e => !!(e && e.status && e.status.sunless) || (S.enemies || []).some(x => !x.dead && x.roller && x.status && x.status.sunless);   // Sunless-Fenster: die Sonne bleibt optisch unten, bis die Dawn-Aktion sie wirklich aufgehen laesst
function khBg(e){ try { if(e && e.intent && e.intent.st != null) e.sunStage = KH_STAGE[e.intent.st] === 'dawn' && khDark(e) ? 'night' : KH_STAGE[e.intent.st]; if(typeof KHEPRI_BG !== 'undefined' && KHEPRI_BG && KHEPRI_BG.sync) KHEPRI_BG.sync(); } catch(x){} }   // Hintergrund der Grafiker (liest e.sunStage / status.eclipse), Logik haengt nicht davon ab

/* ---------- Bosse ersetzen (ai + Phasen) ---------- */
const malAI = e => hardBossIt(e, malAI0(e)), vaAI = e => hardBossIt(e, vaAI0(e)), khAI = e => hardBossIt(e, khAI0(e));   // Hard: Zusaetze je Phase (c30/hardmode.js)
try { BIOME_BOSSES.malgrath.ai = malAI; BOSS.ai = malAI; BOSS.desc = BIOME_BOSSES.malgrath.desc = 'The king of the eternal night is an empty armor moved by a cursed crown. Every turn he issues a Royal Decree: obey it, or become Condemned and face his Royal Execution.'; } catch(e){}
try { BIOME_BOSSES.vaelor.ai = vaAI; AEGIS_BOSS.ai = vaAI; AEGIS_BOSS.desc = BIOME_BOSSES.vaelor.desc = 'The guardian of the peaks raises a layered Aegis. A single hit breaks only one layer. Break them all before the Annihilation Beam fires!'; } catch(e){}
try { BIOME_BOSSES.khepri.ai = khAI; KHEPRI_BOSS.ai = khAI; KHEPRI_BOSS.desc = BIOME_BOSSES.khepri.desc = 'A colossal scarab that holds the sun high above its head. Its Sun Dial turns from Dawn to Night: Block shades its burning light, and at Night the sun sets. At 2/3 HP its Sun-Rollers feed the sun, at 1/3 HP the eclipse begins.'; } catch(e){}
try { SHIFTER_BOSS.desc = BIOME_BOSSES.morrgan.desc = SHIFTER_BOSS.desc.replace('Each transform is stronger than the last!', 'Each transform is stronger than the last (up to 4 times). Right after he transforms he is Shifting and takes 20% more damage.'); } catch(e){}
{ const P = BOSS_PHASES.boss, _e2 = P[2].enter, _e3 = P[3].enter;
  P[2].name = 'Wrath'; P[2].desc = 'Malgrath gains 3 Strength and calls Heralds of the Crown. While a Herald lives, two decrees hold at once.';
  P[2].enter = async e => { await _e2(e); malRename(e); malSync(e); updateUnit(e); };
  P[3].name = 'The Crown Cracks'; P[3].desc = 'The crown splinters: no more decrees. He shields himself, feeds on your blood and charges a Cataclysm that grows with every Condemned stack.';
  P[3].enter = async e => { await _e3(e); e.decrees = []; malSync(e); updateUnit(e); }; }
{ const P = BOSS_PHASES.khepri;
  P[2].name = 'The Rolling Sun'; P[2].desc = 'Khepri digs into the sand and calls Sun-Rollers that feed her sun.';
  P[2].enter = async e => { const n = bsHeroN() >= 3 ? 3 : 2; for(let k = 0; k < n && alive().length < 5; k++){ await summonMinion(e, 'scarab');
      for(const x of S.enemies) if(/scarab$/.test(x.key) && x.summoner === e.id && !x.roller){ x.roller = true; x.name = 'Sun-Roller';
        try { const nm = x.el && x.el.querySelector('.uname'); if(nm) nm.childNodes.forEach(c => { if(c.nodeType === 3) c.textContent = x.name; }); } catch(er){} } } };
  P[3].name = 'Eclipse'; P[3].desc = 'The sun goes dark. Khepri devours everything.';
  P[3].enter = async e => { const r = e.status.sunRad || 0; delete e.status.sunRad; delete e.status.sunless; for(const x of S.enemies || []) if(x.roller && x.status){ delete x.status.sunless; if(!x.dead) updateUnit(x); } applyStatus(e, 'eclipse', Math.max(2, r)); e.passive.lifesteal = 1; updateUnit(e); e.sunStage = 'eclipse'; khBg(e); }; }

/* ---------- Absicht rollen: Zustand setzen ---------- */
{ const _ri = rollIntent; rollIntent = function(e){
    const r = _ri.apply(this, arguments);
    try { if(e && !PREVIEW){
      if(e.key === 'boss'){ e.decrees = malPick(e); e.malCnt = {}; e.malViol = {}; malSync(e); updateUnit(e); }
      else if(e.key === 'aegis' && e.intent){ if(e.intent.vaBase != null) vaSyncBeam(e); }
      else if(e.key === 'b_khepri' && e.intent){ e.status.sundial = 1; if(e.intent.corona) e.status.corona = e.intent.corona; else delete e.status.corona; updateUnit(e); khBg(e); }
    } } catch(x){}
    return r; }; }
{ const _sfb = startFight; startFight = async function(){ const r = await _sfb.apply(this, arguments); try { if(typeof KHEPRI_BG !== 'undefined' && KHEPRI_BG.sync) KHEPRI_BG.sync(); } catch(x){} return r; }; }
{ for(const fnName of ['victory', 'defeat']){ try { const _f = eval(fnName); eval(fnName + ' = function(){ try { if(typeof KHEPRI_BG !== "undefined" && KHEPRI_BG.leave) KHEPRI_BG.leave(); } catch(x){} return _f.apply(this, arguments); }'); } catch(x){} } }
{ const _uu = updateUnit; updateUnit = function(u){ try { if(u && !u.hero && u.key === 'boss' && !PREVIEW) malSync(u); if(u && u.key === 'b_khepri' && !PREVIEW && u.sunStage) khBg(u); } catch(x){}
    const r = _uu.apply(this, arguments); try { if(u && u.el && u.passive && u.passive.interrupt && !u.dead && !PREVIEW) morUi(u); } catch(x){} return r; }; }

/* ---------- Aktionen ---------- */
{ const _ea = enemyAction; enemyAction = async function(e){
    const it = e.intent; if(!it || !e.boss) return _ea.apply(this, arguments);
    if(e.status.shifting){ delete e.status.shifting; updateUnit(e); }
    if(it.stagger){ e.staggered = false; floatText(e, 'Staggered!', 'crit-f'); await sleep(500); return; }
    if(e.key === 'boss'){
      if(it.exec) return malExecAction(e, it);
      const r = await _ea.apply(this, arguments); malRename(e); return r;
    }
    if(e.key === 'aegis'){
      if(it.charge){                                                      // Charging: eine gebrochene Schicht kommt zurueck (nicht, wenn alle gebrochen)
        const L = e.aegisL;
        if(L && L.length && L.length < (e.aegisTot || 0)){ L.push(e.aegisPts); e.status.aegis = L[0]; retrigger(e.el, 'shield'); }
        if(it.brittle){ living().forEach(h => applyStatus(h, 'brittle', it.brittle)); await sleep(200); }   // Hard, unter 50 % HP (hardmode.js): dieser Zweig ruft die Grundaktion nicht auf
        e.status.charging = 1; updateUnit(e); vaSyncBeam(e); await sleep(450); return; }
      if(it.layers) e.aegisL = null;                                       // Restschicht verfaellt vor dem Angriff, sonst bricht der Rueckschlag (Thorns) sie und die neue Aegis ginge verloren
      const r = await _ea.apply(this, arguments);
      if(it.layers && !e.dead){ const pts = it.aegis; e.status.aegis = pts; e.aegisL = Array(it.layers).fill(pts); e.aegisTot = it.layers; e.aegisPts = pts; e.staggered = false; delete e.status.charging; updateUnit(e); }
      if(it.needsAegis){ delete e.status.charging; updateUnit(e); }
      return r;
    }
    if(e.key === 'b_khepri'){
      if(it.dawn){ delete e.status.sunless; for(const x of S.enemies) if(x.roller && x.status.sunless){ delete x.status.sunless; if(!x.dead) updateUnit(x); } khBg(e); updateUnit(e); }
      const sun = it.sun && it.burn, hp0 = sun ? new Map(heroList().map(h => [h, h.hp])) : null;
      if(sun) e.intent = {...it, burn:0};                                 // Shade: Burn nur, wo der Treffer HP-Schaden macht
      let r; try { r = await _ea.apply(this, arguments); } finally { if(sun) e.intent = it; }
      if(sun) for(const [h, v] of hp0) if(!h.dead && h.hp < v) applyStatus(h, 'burn', it.burn);
      if(!e.dead){
        if(it.rad && e.phase < 3) khGain(e, it.rad === 'rollers' ? khRoll().length : it.rad);   // Phase 3: kein Radiance mehr (alte Absicht beim Phasenwechsel)
        if(it.night){ delete e.status.sunRad;
          if(e.phase >= 2){ for(const x of khRoll()) x.status.sunless = 1; } else e.status.sunless = 1;
          updateUnit(e); for(const x of khRoll()) updateUnit(x); }
      }
      return r;
    }
    return _ea.apply(this, arguments);
  }; }

/* ---------- Absichten-Anzeige ---------- */
{ const _ih = intentHTML; intentHTML = function(e){
    const r = _ih.apply(this, arguments), it = e && e.intent; if(!it || !e.boss || e.mindStun || e.frozen) return r;
    const line = (icon, text) => `<div class="tl"><span class="ti">${icon}</span><span>${text}</span></div>`;
    const add = (pill, icon, text) => { if(pill) r.html += pill; r.tipHtml += line(icon, text); r.tip += `, ${text.replace(/<[^>]+>/g, '')}`; };
    try {
      if(it.stagger) return {html:`<span class="ip frz">${SVG.aegisIcon}Staggered</span>`, tip:'Staggered: every Aegis layer is broken. He is Vulnerable and loses this turn.', tipHtml:`<b>Staggered</b>${line(SVG.aegisIcon, 'Every layer is broken. He is Vulnerable and loses this turn!')}`};
      if(it.exec) add('', SVG.atkExecIcon, 'Strikes every <b>Condemned</b> hero once per stack, then the stacks are cleared. If no hero is Condemned, the court is silent: he gains Block and Strength.');
      if(it.cata) add('', SVG.atkExecIcon, 'Deals <b>+3 damage per Condemned stack</b> in your team.');
      if(it.layers) add('', SVG.aegisIcon, `Raises <b>${it.layers}</b> Aegis layers of <b>${it.aegis}</b> points. A single hit breaks only one layer.`);
      if(it.charge) add(`<span class="ip blk">${SVG.chargingIcon}</span>`, SVG.chargingIcon, 'Charging: restores <b>one</b> broken Aegis layer. The Annihilation Beam fires next turn.');
      if(it.perLayer) add('', SVG.aegisIcon, `Every Aegis layer still standing adds <b>+4</b> base damage (now ${e.aegisL ? e.aegisL.length : 0} layers).`);
      if(it.st != null){ const nm = it.st === 4 ? 'Eclipse' : KH_ST[it.st]; add('', SVG['sundial' + it.st], `Sun Dial: <b>${nm}</b>`); }
      if(it.sun && it.burn) add('', SVG.burnIcon || SVG.debuffIcon, 'Burn only lands on heroes who lose HP. <b>Block shades the sun.</b>');
      if(it.rad) add(`<span class="ip buf">${SVG.sunRadIcon}+${it.rad === 'rollers' ? Math.max(0, khRoll().length) : it.rad}</span>`, SVG.sunRadIcon, `Radiance +<b>${it.rad === 'rollers' ? khRoll().length : it.rad}</b> (+1 damage per stack${it.rad === 'rollers' ? ', +1 per living Sun-Roller' : ''})`);
      if(it.night && e.phase >= 2) add('', SVG.sunlessIcon, 'Night: the sun sets. Radiance drops to 0 and the <b>Sun-Rollers</b> become Sunless.');
      else if(it.night) add('', SVG.sunlessIcon, 'Night: the sun sets. Radiance drops to 0 and Khepri becomes <b>Sunless</b> (30% more damage).');
      if(it.corona) add('', SVG.coronaIcon, `Corona <b>${it.corona}</b>: Devour the Sun in ${it.corona} turn${it.corona > 1 ? 's' : ''}.`);
    } catch(x){}
    return r; }; }

/* ---------- Status ---------- */
Object.assign(STATUS, {
  shifting:{icon:'morShiftIcon', flag:true, tip:() => 'Shifting: still changing shape. Takes 20% more damage until its next turn.'},
  decree:{icon:'decree_silence', iconFor:u => 'decree_' + (malActive(u)[0] || 'silence'), flag:true, tip:(n, u) => malTip(u, 0)},
  decree2:{icon:'decree_silence', iconFor:u => 'decree_' + (malActive(u)[1] || 'steel'), flag:true, tip:(n, u) => malTip(u, 1)},
  condemned:{icon:'condemnedIcon', tip:n => `Condemned ${n}: defied the Hollow King. His Royal Execution strikes the hero ${n} time${n === 1 ? '' : 's'}. Unremovable.`},
  charging:{icon:'chargingIcon', flag:true, tip:() => 'Charging: the Annihilation Beam fires next turn. Every layer still standing adds 4 damage.'},
  sundial:{icon:'sundial0', iconFor:u => 'sundial' + (u.intent && u.intent.st != null ? u.intent.st : 0), flag:true,
    tip:(n, u) => { const s = u && u.intent && u.intent.st != null ? u.intent.st : 0; return s === 4 ? 'Sun Dial: Eclipse. The dial has stopped, the sun is black.' : `Sun Dial: ${KH_ST[s]} (Dawn, Zenith, Dusk, Night). Khepri moves one step every turn. At Night the sun sets and Khepri is Sunless.`; }},
  sunRad:{icon:'sunRadIcon', tip:n => `Radiance ${n}: Khepri's attacks deal +${n} damage. Her sun attacks inflict Burn, but only on heroes who lose HP.`},
  sunless:{icon:'sunlessIcon', flag:true, tip:() => 'Sunless: takes 30% more damage until the sun rises again at Dawn.'},
  corona:{icon:'coronaIcon', tip:n => `Corona ${n}: Devour the Sun in ${n} turn${n === 1 ? '' : 's'}.`},
});
Object.assign(STATUS_LABEL, {shifting:'Shifting', decree:'Royal Decree', decree2:'Royal Decree', condemned:'Condemned', charging:'Charging', sundial:'Sun Dial', sunless:'Sunless', corona:'Corona', sunRad:'Radiance'});
STATUS.aegis = {icon:'aegisIcon', iconFor:u => (u.aegisL && u.aegisL.length) ? 'aegisL' + Math.min(4, u.aegisL.length) : 'aegisIcon', show:(n, u) => n,
  tip:(n, u) => (u && u.aegisL && u.aegisL.length) ? `Aegis: ${u.aegisL.length} layer${u.aegisL.length === 1 ? '' : 's'} left, this layer absorbs ${n} more damage. A single hit breaks at most one layer. Break them all before the Annihilation Beam fires!` : `Aegis: a ${n}-point shield that absorbs damage before Block and HP. Break it before the Annihilation Beam fires!`};
GLOSS_STATUS.push(
  ['condemnedIcon', 'Condemned', 'Defied the Hollow King. His Royal Execution strikes the hero once per stack. Stacks stay until the Execution and cannot be removed.'],
  ['decree_silence', 'Royal Decree', 'A rule Malgrath issues every turn. Heroes who break it become Condemned (once per turn).'],
  ['sunRadIcon', "Khepri's Radiance", "Khepri's attacks deal +1 damage per stack. Her sun attacks inflict Burn only on heroes who lose HP. Drops to 0 at Night."],
  ['sunlessIcon', 'Sunless', 'Takes 30% more damage until the sun rises again at Dawn.']);
try { KW_SCAN = null; } catch(e){}
/*BOSSES2-END*/
/* Nutzer 05.12.: Heralds erscheinen direkt als Herald of the Crown (nicht erst als Imp) */
{ const _bu = buildUnit; buildUnit = function(g){ try { if(g && g.key === 'imp' && !g.herald && g.summoner){ const m = malBoss(); if(m && m.id === g.summoner){ g.herald = true; g.name = 'Herald of the Crown'; } } } catch(x){} return _bu.apply(this, arguments); }; }
/* Nutzer 05.12.: jede Boss-Schwelle (HP-Lock) greift nur einmal; heilt sich der Boss darueber, kommt kein neues Lock */
c3BossCapAt = function(t, hp){ const T = c3BossThr(t); if(!T || t.dead) return null;
  for(const x of T){ if(t._bsUsed && t._bsUsed[x]) continue; const v = Math.floor(t.maxHp * x / 100); if(hp > v) return v; if(!PREVIEW && hp === t.hp && !t._bsCapping) (t._bsUsed = t._bsUsed || {})[x] = 1; }
  return null; };
