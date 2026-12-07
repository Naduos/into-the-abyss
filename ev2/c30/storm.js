/* ===== Stormweaver-Umbau (03.12.): Mechanik. Karten stehen in storm_cards.js, Entwurf in tools/stormweaver_rework.md (Abschnitt 0 hat Vorrang). =====
   Chain Lightning: jede 3. Karte pro Zug (Sparks zaehlen nicht) -> Spark Arrow in die Hand. Volle Hand: Zaehler bleibt auf 3/3, der Arrow kommt, sobald Platz frei ist
                    (die Karte, die Platz macht, zaehlt nicht mit). Sparks aus anderen Karten gehen bei voller Hand verloren (addTempCard-Deckel).
   Spark Arrow:     5 Schaden, zufaelliger Gegner (Lightning Rod / Branded lenken), Fading (verschwindet am Zugende, nie ins Deck), Zaehler als Attack.
   Thundercloud:    Heldenstatus swCloud (max 100). Am Zugende (vor den Gegnern) schlagen n Blitze zu je 2 Schaden (schnell, SWFX.discharge), dann loest sich die Wolke auf.
   Zustand pro Stormweaver: h.swT = {cards, atk, sb, sparks} (pro Zug), h.swN/h.swPend (Chain), h.swLivN (Living Lightning, ueber den Kampf), h.swAF (Arc Flood Bonus). */
const SW_K = '#0a0614';
const SWI = body => `<svg width="18" height="18" viewBox="0 0 40 40">${body}</svg>`;
const SW_BOLT = (c = '#ffe24a', t = '') => `<path ${t} d="M23 4 L11 22 H19 L15 36 L30 16 H22Z" fill="${c}" stroke="${SW_K}" stroke-width="1.6" stroke-linejoin="round"/>`;
Object.assign(SVG, {
  swAuraIcon: SWI(`<path d="M20 4 L34 9 V20 Q34 31 20 37 Q6 31 6 20 V9Z" fill="#3a74d8" stroke="${SW_K}" stroke-width="2" stroke-linejoin="round"/>${SW_BOLT()}`),
  swBrewIcon: SWI(`<g stroke="${SW_K}" stroke-width="2"><circle cx="13" cy="19" r="7" fill="#586086"/><circle cx="22" cy="14" r="9" fill="#6e7aa0"/><circle cx="29" cy="20" r="6.5" fill="#586086"/></g><path d="M7 21 H35 V26 H7Z" fill="#48507a"/><path d="M13 30 V37 M21 29 V36 M29 30 V37" stroke="#7ac0ff" stroke-width="2.6" stroke-linecap="round"/>`),
  swIonIcon: SWI(`<path d="M20 36 V16" stroke="${SW_K}" stroke-width="6" stroke-linecap="round"/><path d="M20 36 V16" stroke="#8a6ad8" stroke-width="3" stroke-linecap="round"/><path d="M20 3 L30 21 L20 17 L10 21Z" fill="#c8a8ff" stroke="${SW_K}" stroke-width="2" stroke-linejoin="round"/><path d="M33 26 L31 31 L36 29Z M7 30 L9 34 L4 33Z" fill="#fff" stroke="${SW_K}" stroke-width="1"/>`),
  swRhythmIcon: SWI(`<ellipse cx="20" cy="13" rx="13" ry="5" fill="#a8c0f0" stroke="${SW_K}" stroke-width="2"/><path d="M7 13 V27 Q20 36 33 27 V13" fill="#6a84c8" stroke="${SW_K}" stroke-width="2" stroke-linejoin="round"/>${SW_BOLT('#ffe24a', 'transform="translate(2 5) scale(.7)"')}`),
  swVoltIcon: SWI(`<path d="M20 3 L31 37 M20 3 L9 37 M12 26 H28 M15 16 H25" stroke="${SW_K}" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M20 3 L31 37 M20 3 L9 37 M12 26 H28 M15 16 H25" stroke="#aab4cc" stroke-width="2.8" fill="none" stroke-linecap="round"/><path d="M4 8 L9 12 L5 14 L10 19" stroke="#ffe24a" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`),
  swCapIcon: SWI(`<path d="M20 3 V10 M20 30 V37" stroke="${SW_K}" stroke-width="4.4" stroke-linecap="round"/><rect x="7" y="10" width="26" height="6" rx="2" fill="#c8d4ec" stroke="${SW_K}" stroke-width="2"/><rect x="7" y="24" width="26" height="6" rx="2" fill="#c8d4ec" stroke="${SW_K}" stroke-width="2"/>${SW_BOLT('#ffe24a', 'transform="translate(10 8) scale(.5)"')}`),
  swEndlessIcon: SWI(`<path d="M20 20 C14 8 4 10 4 20 C4 30 14 32 20 20 C26 8 36 10 36 20 C36 30 26 32 20 20Z" fill="none" stroke="${SW_K}" stroke-width="6" stroke-linejoin="round"/><path d="M20 20 C14 8 4 10 4 20 C4 30 14 32 20 20 C26 8 36 10 36 20 C36 30 26 32 20 20Z" fill="none" stroke="#6ae0ff" stroke-width="2.8" stroke-linejoin="round"/>`),
  swPerfectIcon: SWI(`<circle cx="20" cy="20" r="16" fill="#26345a" stroke="${SW_K}" stroke-width="2"/><path d="M20 20 m0 0 a3 3 0 0 1 6 0 a6 6 0 0 1 -12 0 a9 9 0 0 1 18 0 a12 12 0 0 1 -24 0" stroke="#d6e6ff" stroke-width="2.2" fill="none" stroke-linecap="round"/>`),
  swLivingIcon: SWI(`${SW_BOLT('#5affb0')}<path d="M30 11 Q37 13 38 21 Q33 18 30 19Z M30 22 Q36 25 34 31 Q31 28 28 28Z" fill="#b8ffe0" stroke="${SW_K}" stroke-width="1.3" stroke-linejoin="round"/>`),
  swSharedIcon: SWI(`<path d="M20 20 L7 7 M20 20 L33 7 M20 20 L7 33 M20 20 L33 33" stroke="${SW_K}" stroke-width="6" stroke-linecap="round"/><path d="M20 20 L7 7 M20 20 L33 7 M20 20 L7 33 M20 20 L33 33" stroke="#ffe24a" stroke-width="2.8" stroke-linecap="round"/><circle cx="20" cy="20" r="4.5" fill="#fff6c0" stroke="${SW_K}" stroke-width="1.6"/>`),
  swSuperIcon: SWI(`<path d="M5 35 L28 12" stroke="${SW_K}" stroke-width="7" stroke-linecap="round"/><path d="M5 35 L28 12" stroke="#ffe24a" stroke-width="3.6" stroke-linecap="round"/><path d="M5 35 L28 12" stroke="#fff" stroke-width="1.2" stroke-linecap="round"/><path d="M35 5 L26 7 L33 14Z" fill="#fff2a0" stroke="${SW_K}" stroke-width="1.8" stroke-linejoin="round"/>`),
  swLingerIcon: SWI(`<g stroke="${SW_K}" stroke-width="2"><circle cx="13" cy="15" r="7" fill="#a0acc8"/><circle cx="22" cy="11" r="8.5" fill="#bcc8e0"/><circle cx="29" cy="16" r="6.5" fill="#a0acc8"/></g><path d="M7 17 H35 V21 H7Z" fill="#8892b0"/><path d="M20 22 V33 M14 33 H26" stroke="${SW_K}" stroke-width="5" stroke-linecap="round"/><path d="M20 22 V33 M14 33 H26" stroke="#8a8ea0" stroke-width="2.4" stroke-linecap="round"/>`),
  swEyeIcon: SWI(`<path d="M3 20 Q20 5 37 20 Q20 35 3 20Z" fill="#e8f4ff" stroke="${SW_K}" stroke-width="2" stroke-linejoin="round"/><circle cx="20" cy="20" r="8" fill="#4a8ad8" stroke="${SW_K}" stroke-width="1.8"/><path d="M20 20 m0 0 a2 2 0 0 1 4 0 a4 4 0 0 1 -8 0" stroke="#e8f4ff" stroke-width="1.6" fill="none" stroke-linecap="round"/>`),
  swFadeKw: `<svg width="22" height="22" viewBox="0 0 40 40"><path d="M5 35 L28 12" stroke="${SW_K}" stroke-width="6" stroke-linecap="round" opacity=".6"/><path d="M5 35 L28 12" stroke="#ffe24a" stroke-width="3" stroke-linecap="round" stroke-dasharray="7 4" opacity=".75"/><path d="M35 5 L26 7 L33 14Z" fill="#fff2a0" stroke="${SW_K}" stroke-width="1.6" stroke-linejoin="round" opacity=".5"/></svg>`,
  swSparkKw: `<svg width="22" height="22" viewBox="0 0 54 54">${CARD_ART.sparkarrow}</svg>`,
});
/* ---------- Status, Glossar, Hover-Begriffe ---------- */
const swVoltOf = u => (u && u.status && u.status.swVolt) || 0;
const swKeepPct = u => u && u.status && u.status.swPerfect ? Math.min(100, (c3fx(u, 'swPerfect') ? 75 : 50) + 25 * (u.status.swPerfect - 1)) : 0;
GLOSS_STATUS.push(
  ['swSparkKw', 'Spark Arrow', 'A free Attack: 0 Energy, 3 damage to a random enemy, and you gain 1 Thundercloud. Created by Chain Lightning and by cards. Spark Arrows fade at the end of your turn.'],
  ['swFadeKw', 'Fading', 'If this card is still in your hand at the end of your turn, it vanishes. It does not go to the draw or discard pile.'],
  ['swCloudIcon', 'Thundercloud', 'A cloud above the Stormweaver (max 100). At the end of the turn it strikes: every Thundercloud sends one bolt for 2 damage to a random enemy. Then the cloud disperses. Bolts are hits, not Attacks.'],
  ['swRodIcon', 'Lightning Rod', 'An enemy debuff for a number of turns: Spark Arrows and Thundercloud bolts hit this enemy instead of a random one.'],
  ['swBrandIcon', 'Branded', 'An enemy debuff for the whole fight: Spark Arrows and Thundercloud bolts always hit this enemy and deal that much more damage to it. When it dies, Branded moves to a random enemy.'],
  ['swChainIcon', 'Chain Lightning', 'Stormweaver passive: every 3rd card you play in a turn adds a Spark Arrow to your hand. Spark Arrows don\'t count. If your hand is full, the Spark Arrow appears as soon as there is room.']);
Object.assign(KW_TERMS, {'Spark Arrow':['Spark Arrows', 'Spark Arrow'], 'Fading':['Fading'], 'Thundercloud':['Thundercloud'], 'Lightning Rod':['Lightning Rod'], 'Branded':['Branded'], 'Chain Lightning':['Chain Lightning']});
try { KW_SCAN = null; } catch(e){}
Object.assign(STATUS, {
  swCloud:{icon:'swCloudIcon', tip:(n, u) => { const keep = swKeepPct(u), lin = u && u.status && u.status.swLinger;
    return `Thundercloud ${n} (max 100): at the end of your turn, ${n} bolts each deal ${2 + swVoltOf(u)} damage to a random enemy. ${lin ? 'It does not disperse this turn.' : keep ? `Then it keeps ${keep}% of the cloud.` : 'Then the cloud disperses.'}`; }},
  swRod:{icon:'swRodIcon', tip:n => `Lightning Rod ${n}: your Spark Arrows and Thundercloud bolts hit this enemy instead of a random one. ${n} turn${n > 1 ? 's' : ''}.`},
  swBrand:{icon:'swBrandIcon', tip:n => `Branded ${n}: your Spark Arrows and Thundercloud bolts always hit this enemy and deal ${n} more damage to it. Lasts the whole fight. When this enemy dies, Branded moves to a random enemy.`},
  swSuper:{icon:'swSuperIcon', tip:n => `Supercharge (buff): this turn, your Spark Arrows deal +${n} damage.`},
  swLinger:{icon:'swLingerIcon', flag:true, tip:() => 'Lingering Clouds (buff): your Thundercloud does not disperse at the end of this turn.'},
  swEye:{icon:'swEyeIcon', tip:n => `Eye of the Hurricane (buff): until your next turn, whenever an enemy attacks you, gain ${n} Thundercloud.`},
  swAura:{icon:'swAuraIcon', tip:n => `Crackling Aura (power): whenever you play a Spark Arrow, gain ${n} Block.`},
  swBrew:{icon:'swBrewIcon', tip:n => `Brewing Tempest (power): whenever you play a Skill or Block, gain ${n} Thundercloud.`},
  swIon:{icon:'swIonIcon', tip:n => `Ion Tips (power): your Spark Arrows deal +${n} damage.`},
  swRhythm:{icon:'swRhythmIcon', tip:n => `Storm Rhythm (power): whenever you gain Momentum, gain ${n} Thundercloud.`},
  swVolt:{icon:'swVoltIcon', tip:n => `High Voltage (power): your Thundercloud bolts deal +${n} damage.`},
  swCap:{icon:'swCapIcon', tip:n => `Capacitor (power): when you play your 2nd Spark Arrow each turn, gain ${n} Energy.`},
  swEndless:{icon:'swEndlessIcon', tip:(n, u) => `Endless Storm (power): Chain Lightning triggers on every 2nd card${n > 1 ? ` and adds ${n} Spark Arrows` : ''}.${c3fx(u, 'swEndless') ? ' Your Spark Arrows deal +1 damage.' : ''}`},
  swPerfect:{icon:'swPerfectIcon', tip:(n, u) => `Perfect Storm (power): your Thundercloud no longer disperses. At the end of your turn it strikes, then keeps ${swKeepPct(u)}%.`},
  swLiving:{icon:'swLivingIcon', tip:(n, u) => { const ex = n - 1 + (c3fx(u, 'swLiving') ? 1 : 0);
    return `Living Lightning (power): whenever you play 2 Spark Arrows, draw 1 card. Your Spark Arrows no longer fade at the end of your turn.${ex > 0 ? ` Each Spark Arrow you play also gives ${ex} Thundercloud.` : ''}`; }},
  swShared:{icon:'swSharedIcon', tip:(n, u) => `Shared Sky (power): at the start of your turn, every hero adds ${n} Spark Arrow${n > 1 ? 's' : ''} to their hand${c3fx(u, 'swShared') ? ' (you get 1 more)' : ''}.`},
});
Object.assign(STATUS_LABEL, {swCloud:'Thundercloud', swRod:'Lightning Rod', swBrand:'Branded', swSuper:'Supercharge', swLinger:'Lingering Clouds', swEye:'Eye of the Hurricane', swAura:'Crackling Aura', swBrew:'Brewing Tempest',
  swIon:'Ion Tips', swRhythm:'Storm Rhythm', swVolt:'High Voltage', swCap:'Capacitor', swEndless:'Endless Storm', swPerfect:'Perfect Storm', swLiving:'Living Lightning', swShared:'Shared Sky'});
try { ['swAura', 'swBrew', 'swIon', 'swRhythm', 'swVolt', 'swCap', 'swEndless', 'swPerfect', 'swLiving', 'swShared'].forEach(k => RADIUS_NO_BUFF.add(k)); } catch(e){}
['swRod', 'swBrand'].forEach(k => { DEBUFF_SET.add(k); if(!ENEMY_DEBUFFS.includes(k)) ENEMY_DEBUFFS.push(k); });
Object.assign(DBF_COL, {swRod:'#ffe24a', swBrand:'#ffb03a'});
DBF_FX.swRod = (u, c, d) => {                                           // Eisenpfeil bohrt sich vor dem Gegner in den Boden, Funke springt ueber
  AX.icon(u, SVG.swRodIcon.replace('width="18" height="18"', 'width="46" height="46"'), [{transform:'translate(0,-70px) scale(.9) rotate(-8deg)', opacity:0}, {transform:'translate(0,-2px) scale(1) rotate(0deg)', opacity:1, offset:.45}, {transform:'translate(0,2px) scale(1,.92)', opacity:1, offset:.55}, {transform:'translate(0,2px) scale(1)', opacity:0}], 640, {at:'feet', dy:-26, delay:d, z:27});
  AX.sparks(u, ['#ffe24a', '#fff', '#7ae8ff'], 8, {at:'feet', dy:-22, dir:-Math.PI / 2, spread:2.4, dist:30, sz:3, shape:'glint', delay:d + 280, dur:420});
  AX.ring(u, c, 56, {at:'feet', flat:true, delay:d + 270, dur:380}); AX.flash(u, c, {delay:d + 300, b:1.3}); };
DBF_FX.swBrand = (u, c, d) => {                                         // glühendes Zeichen brennt sich ein
  AX.icon(u, SVG.swBrandIcon.replace('width="18" height="18"', 'width="52" height="52"'), [{transform:'scale(2.3) rotate(-14deg)', opacity:0}, {transform:'scale(1) rotate(0deg)', opacity:1, offset:.38}, {transform:'scale(1.05)', opacity:1, offset:.72}, {transform:'scale(.8)', opacity:0}], 700, {cls:'ax-g', c, delay:d, z:27});
  AX.sparks(u, [c, '#ff6a1a', '#fff2c0'], 9, {dist:34, sz:4, shape:'glint', delay:d + 250, dur:520}); AX.ring(u, c, 62, {delay:d + 240, dur:420}); AX.flash(u, c, {delay:d + 260, b:1.4}); };
{ const _sfx = AUDIO.sfx; AUDIO.sfx = function(n, o){
    if(n === 'dbf' && o && (o.k === 'swRod' || o.k === 'swBrand')){ try { SWFX.play(o.k === 'swRod' ? 'ting' : 'brand', 0); } catch(e){} return; }
    return _sfx.apply(this, arguments); }; }

/* ---------- Zaehler / Helfer ---------- */
const swIs = h => !!(h && h.spec === 'stormweaver');
const swCloud = h => (h && h.status && h.status.swCloud) || 0;
const swT = h => h.swT || (h.swT = {cards:0, atk:0, sb:0, sparks:0});
const swLive = () => { const h = c3Live(); return swIs(h) ? h : null; };
/* Prismatic Nimbus (Regel 13b): Karte mit Prismatic-Nimbus im Stammdeck = Kampfstart +3 Thundercloud, je Kopie, max 3 Kopien (nicht fluechtig) */
function swPrismN(h){ return Math.min(3, (h.deck || []).filter(c => (c.gems || []).some(g => g && !g.rune && g.type === 'nimbusgem' && g.tier >= 6 && !g.fleeting)).length); }
function swKeepSpark(c){ return !!(c && c.key === 'sparkarrow' && heroList().some(x => x.status && x.status.swLiving && x.hand && x.hand.includes(c))); }
const swSparksIn = h => h ? (h.hand || []).filter(c => c.key === 'sparkarrow').length : 0;
const swFree = h => Math.max(0, MAX_HAND - h.hand.length);
const swNeed = h => h && h.status && h.status.swEndless ? 2 : 3;
const swPer = h => h && h.status && h.status.swEndless ? h.status.swEndless : 1;
function swGive(h, n){ const k = Math.min(n, swFree(h)); if(k > 0 && !h.dead) addTempCard(h, 'sparkarrow', k); return Math.max(0, k); }
function swCloudAdd(h, n){ if(!h || h.dead || !(n > 0)) return; applyStatus(h, 'swCloud', n); }           // Deckel 100: applyStatus-Huelle unten
function swCloudSet(h, n){ n = Math.max(0, Math.min(100, n | 0)); if(n) h.status.swCloud = n; else delete h.status.swCloud; if(!PREVIEW) updateUnit(h); }
function swSpendMom(h, n){ const m = (h.status.momentum || 0) - n; if(m > 0) h.status.momentum = m; else delete h.status.momentum; if(!PREVIEW) updateUnit(h); }
{ const _as = applyStatus; applyStatus = function(u, key, n){
    if(key === 'swCloud' && u && n > 0){ n = Math.min(n, 100 - (u.status.swCloud || 0)); if(n <= 0) return; }
    return _as.call(this, u, key, n); }; }
/* Spark Arrows: bei voller Hand gehen weitere verloren (nur durch Karten; das Passiv wartet, s. swChain) */
{ const _atc = addTempCard; addTempCard = function(h, key, n){
    if(key === 'sparkarrow' && h && h.hand){ n = Math.min(n == null ? 1 : n, Math.max(0, MAX_HAND - h.hand.length)); if(n <= 0) return; const a = [...arguments]; a[2] = n; return _atc.apply(this, a); }
    return _atc.apply(this, arguments); }; }

/* ---------- Spark Arrow (Token) ---------- */
Object.assign(CARDS.sparkarrow, {dmg:3, random:true, token:true, exhaust:true, c3kw:['Fading'], art:() => SVG.card_sparkarrow,
  c3txt:(s, x, b, c) => { const h = swLive(), a = h ? swSparkBonus(h, null) : 0; return [`Gain 1 Thundercloud. Fading.${a > 0 ? ` <b class="up">Now: +${a} damage</b>` : ''}`]; }});
delete CARDS.sparkarrow.mark;
if(CARDS.giftgale) delete CARDS.giftgale.mark;                           // Spark Arrow setzt keine Mark mehr: das Gift der Stormweaver-Gabe auch nicht
function swSparkBonus(h, t){
  let a = (h.status.swIon || 0) + (h.status.swSuper || 0) + (h.swAF || 0);
  if(h.status.swEndless && c3fx(h, 'swEndless')) a += 1;
  if(t && t.status && t.status.swBrand) a += t.status.swBrand;
  return a;
}
{ const _hit = krHit; krHit = function(h, s, t, K, amount){
    try { const c = K && K.c3c; if(K.atk && c && c.key === 'sparkarrow') amount += swSparkBonus(h, t); } catch(e){}
    return _hit.call(this, h, s, t, K, amount); }; }

/* ---------- Ziele: Branded und Lightning Rod lenken Spark Arrows und Blitze ---------- */
function swTarget(A){
  const B = A.filter(e => (e.status.swBrand || 0) > 0); if(B.length) return B.length === 1 ? B[0] : pick(B);
  const R = A.filter(e => (e.status.swRod || 0) > 0); if(R.length) return R.length === 1 ? R[0] : pick(R);
  return null;
}
function swPick(c, A){ if(c && c.key === 'sparkarrow'){ const t = swTarget(A); if(t) return t; } return pick(A); }
{ const _ke = killEnemy; killEnemy = function(e){
    const b = e && !e.dead && e.status ? (e.status.swBrand || 0) : 0;
    const r = _ke.apply(this, arguments);
    try { if(b && e.dead && !PREVIEW){ const A = alive(); if(A.length){ const t = pick(A); applyStatus(t, 'swBrand', b); updateUnit(t); } } else if(b && e.dead){ const A = alive(); if(A.length) applyStatus(pick(A), 'swBrand', b); } } catch(x){}
    return r; }; }

/* ---------- Passiv Chain Lightning ---------- */
function swChain(h, c, s){
  const need = swNeed(h), per = swPer(h);
  if(h.swPend > 0){                                                      // wartet auf Platz: die Karte, die ihn frei macht, zaehlt nicht
    const k = Math.min(h.swPend, swFree(h));
    if(k > 0){ swGive(h, k); h.swPend -= k; if(h.swPend <= 0){ h.swPend = 0; h.swN = 0; } }
    return;
  }
  if(c.key === 'sparkarrow') return;                                     // Spark Arrows zaehlen nicht
  const w = s.ax && s.ax.swChain3 ? 3 : 1, tot = (h.swN || 0) + w, trig = Math.floor(tot / need);
  h.swN = tot % need;
  if(trig){ const want = trig * per, k = swGive(h, want); if(k < want){ h.swPend = want - k; h.swN = need; } }
}
function swSparkPlayed(h){
  const T = swT(h), st = h.status;
  swCloudAdd(h, 1);                                                      // Spark Arrow gibt selbst 1 Thundercloud
  if(st.swAura) gainBlock(h, st.swAura, true);
  if(st.swCap && T.sparks === 2) c3Energy(h, st.swCap);
  if(st.swLiving){
    h.swLivN = (h.swLivN || 0) + 1; if(h.swLivN % 2 === 0) drawCards(h, 1);
    const ex = st.swLiving - 1 + (c3fx(h, 'swLiving') ? 1 : 0); if(ex > 0) swCloudAdd(h, ex);
  }
}
function swAfterPlay(h, c, s, d){                                         // aus playCardInner, nach dem Ausspielen (siehe c30.py)
  const T = swT(h), spark = c.key === 'sparkarrow';
  T.cards++; if(d.type === 'attack') T.atk++; if(d.type === 'skill' || d.type === 'block') T.sb++;
  if(spark){ T.sparks++; swSparkPlayed(h); }
  if(h.status.swBrew && (d.type === 'skill' || d.type === 'block')) swCloudAdd(h, h.status.swBrew);
  if(!h.swNoChain) swChain(h, c, s);
  if(!PREVIEW) updateUnit(h);
}
function swChainHud(u){
  const need = swNeed(u), per = swPer(u), wait = u.swPend > 0, n = wait ? need : (u.swN || 0), nth = need === 2 ? '2nd' : '3rd';
  const tip = `Chain Lightning ${n}/${need}: every ${nth} card you play this turn adds ${per > 1 ? per + ' Spark Arrows' : 'a Spark Arrow'} to your hand. Spark Arrows don't count.${wait ? ' Your hand is full: it appears as soon as there is room.' : ''} Spark Arrows played this turn: ${swT(u).sparks}.`;
  return `<div class="rh-spark${wait ? ' swwait' : ''}" data-tip="${tip}">${SVG.swChainIcon.replace('width="54" height="54"', 'width="16" height="16"')}<b>${n}/${need}</b></div>`;
}
{ const st = document.createElement('style'); st.textContent = `.rh-spark.swwait{border-color:#ffe24a;animation:swWait 1.1s ease-in-out infinite}@keyframes swWait{50%{box-shadow:0 0 9px #ffe24a,0 2px 6px #000}}`; document.head.appendChild(st); }
{ const _ks = krTurnStart; krTurnStart = function(h){
    const r = _ks.apply(this, arguments);
    try { if(h && !h.dead){
        if(swIs(h)){ h.swT = {cards:0, atk:0, sb:0, sparks:0}; h.swN = 0; h.swPend = 0; delete h.swAF; if(S.round === 1){ h.swLivN = 0; const pn = swPrismN(h); if(pn) swCloudAdd(h, 3 * pn); } delete h.status.swSuper; delete h.status.swLinger; }
        if(h.status.swEye) delete h.status.swEye;
        if(!PREVIEW) updateUnit(h); } } catch(e){ console.error(e); }
    return r; }; }
{ const _st = startTeamTurn; startTeamTurn = async function(){                 // Lightning Rod: Zuege zaehlen herunter
    try { for(const e of alive()) if(e.status.swRod){ e.status.swRod--; if(e.status.swRod <= 0) delete e.status.swRod; if(!PREVIEW) updateUnit(e); } } catch(x){}
    return _st.apply(this, arguments); }; }
{ const _ad = m2AfterDraw; m2AfterDraw = function(){                           // Shared Sky: zu Beginn des Zuges bekommt jeder Held Sparks
    const r = _ad.apply(this, arguments);
    try { for(const h of heroList()){ if(h.dead || !h.status.swShared) continue;
      for(const u of living()) swGive(u, h.status.swShared + (u === h && c3fx(h, 'swShared') ? 1 : 0)); } } catch(e){ console.error(e); }
    return r; }; }
{ const _gm = gainMomentum; gainMomentum = function(h, n){                     // Storm Rhythm
    const b = h && h.status ? h.status.momentum || 0 : 0;
    const r = _gm.apply(this, arguments);
    try { if(h && !h.dead && h.status.swRhythm && n > 0 && (h.status.momentum || 0) > b) swCloudAdd(h, h.status.swRhythm); } catch(e){}
    return r; }; }
{ const _oh = plOnHit; plOnHit = function(h, dealt, b0, e){                    // Eye of the Hurricane: einmal je angreifendem Gegner
    const r = _oh.apply(this, arguments);
    try { if(h && !h.dead && h.status.swEye && e){ const k = e.id + ':' + S.round; if(h._swEyeK !== k){ h._swEyeK = k; swCloudAdd(h, h.status.swEye); } } } catch(x){}
    return r; }; }

/* ---------- Zugende: Wolke entlaedt sich, Spark Arrows verschwinden ---------- */
function swBoltVal(h, t, bonus){
  let v = 2 + swVoltOf(h) + (bonus || 0) + ((t.status && t.status.swBrand) || 0);
  v += (h.status.might || 0) + greedBonus(h);
  if(t.status.mark) v = Math.round(v * (1 + Math.min(MARK_CAP, t.status.mark) / 100));
  if(h.status.weak) v = Math.round(v * WEAK_MULT);
  return Math.max(1, v);
}
async function swStrike(h, n, o = {}){                                         // n Blitze auf zufaellige Gegner (Rod/Branded zuerst), Schaden je Ziel zusammengefasst
  if(!(n > 0) || !alive().length || h.dead) return;
  const list = [], cnt = new Map(), sum = new Map();
  for(let i = 0; i < n; i++){ const A = alive(); if(!A.length) break; const t = swTarget(A) || pick(A); cnt.set(t, (cnt.get(t) || 0) + 1); list.push({t}); }
  const he = histBegin(h, 'Thundercloud');
  const pa = S.actor;
  list.forEach(b => { b.onHit = t => {
    if(t.dead){ return; }
    sum.set(t, (sum.get(t) || 0) + swBoltVal(h, t, o.bonus)); cnt.set(t, cnt.get(t) - 1);
    if(cnt.get(t) > 0) return;
    S.actor = h; dealDamage(t, sum.get(t)); S.actor = pa;
    if(!PREVIEW) retrigger(t.el, 'hit');
    if(t.hp <= 0) killEnemy(t); else if(!PREVIEW) updateUnit(t); }; });
  try { if(typeof SWFX !== 'undefined' && !PREVIEW) await SWFX.discharge(h, list, {keep:true}); else list.forEach(b => b.onHit(b.t)); }
  finally { S.actor = pa; histEnd(he); }
}
async function swFade(h){
  if(!h || !h.hand || h.status.swLiving) return;
  const L = h.hand.filter(c => c.key === 'sparkarrow'); if(!L.length) return;
  if(!PREVIEW){
    const els = [...document.querySelectorAll('#hand .card')].filter(el => el._card && L.some(c => c === el._card || c.id === el._card.id));
    els.forEach(el => el.animate([{opacity:1, filter:'none', transform:'none'}, {opacity:0, filter:'brightness(2.2) saturate(.5)', transform:'translateY(-18px) scale(.9)'}], {duration:300, easing:'ease-in', fill:'forwards'}));
    if(els.length) await sleep(300);
  }
  h.hand = h.hand.filter(c => c.key !== 'sparkarrow'); if(!PREVIEW) renderHand();
}
async function swTurnEnd(h){
  if(PREVIEW || !h || h.dead) return null;
  if(swIs(h)){
    const n = swCloud(h);
    if(n > 0){
      const lin = !!h.status.swLinger, pct = swKeepPct(h);
      await swStrike(h, n, {});
      if(lin || pct >= 100){ /* bleibt */ } else if(pct > 0) swCloudSet(h, Math.floor(n * pct / 100)); else swCloudSet(h, 0);
    }
    delete h.status.swLinger; delete h.status.swSuper; h.swN = 0; h.swPend = 0; delete h.swAF; updateUnit(h);
  }
  await swFade(h);
  if(!alive().length){ h.discard.push(...h.hand.filter(y => !CARDS[y.key].spirit && y.key !== 'sparkarrow')); h.hand = []; renderHand(); return 'won'; }
  return null;
}
{ const _f = finishHeroTurn; finishHeroTurn = async function(h){
    try { const r = await swTurnEnd(h); if(r) return r; } catch(e){ console.error(e); }
    return _f.apply(this, arguments); }; }
{ const _te = plTeamTurnEnd; plTeamTurnEnd = function(){                        // Spark Arrows gehen nie ins Deck (auch nicht spaet erzeugte)
    const r = _te.apply(this, arguments);
    try { for(const h of heroList()){ if(h.status.swLiving) continue; h.discard = h.discard.filter(c => c.key !== 'sparkarrow'); h.draw = h.draw.filter(c => c.key !== 'sparkarrow'); } } catch(e){}
    return r; }; }

/* ---------- Kartenlogik (ein Handler fuer alle Stormweaver-Karten, ax.c3 = 'sw') ---------- */
async function swPlaySparks(h, bonus){                                           // Arc Flood: alle Spark Arrows der Hand ausspielen (zaehlen als gespielt, aber nicht fuers Passiv)
  const snap = {lt:h.lastType, mo:h.status.momentum || 0};
  h.swAF = bonus; h.swNoChain = true; let n = 0; S.c3depth = (S.c3depth || 0) + 1;
  try {
    for(let g = 0; g < 20 && !h.dead && alive().length; g++){
      const i = h.hand.findIndex(c => c.key === 'sparkarrow'); if(i < 0) break;
      await playCardInner(h, i, pick(alive())); n++;
      if(S.phase !== 'hero') break;
    }
  } finally { S.c3depth--; delete h.swAF; delete h.swNoChain; h.lastType = snap.lt; h.status.momentum = snap.mo; if(!snap.mo) delete h.status.momentum; if(!PREVIEW) updateUnit(h); }
  return n;
}
/* Einzeltreffer-Doppelwert (Gem): nur, wenn die Karte wirklich nur einmal trifft. Bedingung schon in stats pruefen, damit die Anzeige stimmt */
{ const _gd = c3GemDouble; c3GemDouble = function(s, d, c){
    try { const x = s && s.ax; if(x && (x.swEcho || x.swGA || x.swHQ) && c && inCombat()){ const h = c3Owner(c), T = h && swIs(h) ? swT(h) : null;
        if(T && ((x.swEcho && Math.min(x.swEcho, T.sparks) > 0) || (x.swGA && Math.min(x.swGA, T.cards) > 0) || (x.swHQ && swSparksIn(h) >= 2))) return; } } catch(e){}
    return _gd.apply(this, arguments); }; }
const SWH = {
  pre0(h, c, s, d){
    const x = s.ax, T = swT(h), cl = swCloud(h), mom = h.status.momentum || 0;
    if(x.swCV && T.sparks > 0){ s.hits += 1; c3GemUndo(s, c); }                                       // Chain Volley
    if(x.swAtk) s.dmg += x.swAtk * T.atk;                                          // Rapid Fire
    if(x.swCard) s.block += x.swCard * T.cards;                                    // Weathered Stance
    if(x.swCT && cl >= 5) s.dmg += x.swCT;                                         // Crack of Thunder
    if(x.swSB && T.sparks >= 2) s.dmg += x.swSB;                                   // Static Barrage
    if(x.swSBu) s.dmg += x.swSBu * T.sparks;                                       // Static Burst
    if(x.swSC) s.block += x.swSC * swSparksIn(h);                                  // Stormcoat
    if(x.swSW) s.blockAll = Math.max(s.blockAll, x.swSW * T.sparks);               // Static Ward
    if(x.swEcho){ s.hits += Math.min(x.swEcho, T.sparks); c3GemUndo(s, c); }                           // Echo Bolt
    if(x.swGA){ s.hits += Math.min(x.swGA, T.cards); c3GemUndo(s, c); }                                // Grand Arc
    if(x.swHQ){ s.hits = Math.max(1, swSparksIn(h)); c3GemUndo(s, c); }                                // Humming Quiver
    if(x.swFork) s.dmg += Math.min(x.swForkMax, cl * x.swFork);                    // Forked Lightning
    if(x.swSky){ const n = cl; if(n > 0){ s.dmg += x.swSky * n; swCloudSet(h, 0); } }   // Skybreaker: alles verbrauchen
    if(x.swCF){ const bonus = s.block - x.swCFmin; s.block = bonus + Math.min(x.swCFmax, Math.max(x.swCFmin, x.swCF * cl)); }   // Cloud Fortress
    if(x.swGF && mom >= 2){ s.dmg += x.swGF; swSpendMom(h, 2); }                   // Gale Force
    if(x.swGS && mom >= 2){ s.swGS = true; swSpendMom(h, 2); }                    // Gale Shot
    if(x.swHV && mom >= 3){ s.swHV = true; swSpendMom(h, 3); }                    // Hurricane Volley
    if((x.swRT || x.swLR) && mom > 0){ s.swMomSpent = mom; swSpendMom(h, mom); }   // Rolling Thunder / Lightning Rider: alles ausgeben
  },
  onHit(h, s, t, K){ const x = s.ax; if(x.swCH) K.swCH = (K.swCH || 0) + x.swCH; },                                        // Downdraft: Wolke je Treffer
  async post(h, c, s, d, K){                                                  // Thousand Cuts: alle Wirkungen wiederholen sich (s.repeats), Ausgaben (Momentum) geschahen schon in pre0
    for(let rr = 0, m = Math.max(1, s.repeats || 1); rr < m && !h.dead; rr++) await SWH.postOnce(h, c, s, d, K);
  },
  async postOnce(h, c, s, d, K){
    const x = s.ax, T = swT(h), tg = K.c3t && !K.c3t.hero && !K.c3t.dead ? K.c3t : null;
    let add = (x.swCl || 0) + (x.gemNimbus || 0);
    if(x.swCH && K.swCH) add += K.swCH;
    if(x.swCB) add += x.swCB * K.c3hits.length;                                    // Cloudburst
    if(x.swCA) add += x.swCA * T.sparks;                                           // Charged Air
    if(x.swPD) add += x.swPD + x.swPDper * T.sb;                                   // Pressure Drop
    if(s.swMomSpent && x.swRT) add += x.swRT * s.swMomSpent;                       // Rolling Thunder
    if(s.swMomSpent && x.swLR) add += x.swLR * s.swMomSpent;                       // Lightning Rider
    if(add) swCloudAdd(h, add);
    if(x.swCS){ if(x.swCSadd) swCloudAdd(h, x.swCSadd); swCloudAdd(h, swCloud(h)); }   // Cloud Surge: verdoppeln
    if(x.swSp) swGive(h, x.swSp);                                                  // Spark Arrows hinzufuegen
    if(s.swGS) swGive(h, 1);                                                       // Gale Shot
    if(s.swHV) swGive(h, 3);                                                       // Hurricane Volley
    if(x.swLR && s.swMomSpent) swGive(h, 1);                                       // Lightning Rider
    if(x.swLC && T.sparks >= 2) c3Energy(h, x.swLC);                               // Live Current
    if(x.swSiphon && swCloud(h) >= x.swSiphon){ swCloudSet(h, swCloud(h) - x.swSiphon); c3Energy(h, 1); drawCards(h, x.swSiphonD || 1); }   // Siphon Storm
    if(x.swSuper) applyStatus(h, 'swSuper', x.swSuper);                            // Supercharge
    if(x.swLinger) applyStatus(h, 'swLinger', 1);                                  // Lingering Clouds
    if(x.swEye) applyStatus(h, 'swEye', x.swEye);                                  // Eye of the Hurricane
    if(tg && x.swRod) applyStatus(tg, 'swRod', x.swRod);                           // Lightning Rod
    if(tg && x.swBr) applyStatus(tg, 'swBrand', x.swBr);                           // Branded
    if(x.swAF) await swPlaySparks(h, x.swAF);                                      // Arc Flood
    if(x.swCall){ const n = Math.min(x.swCall, swCloud(h)); if(n > 0 && !PREVIEW) await swStrike(h, n, {bonus:x.swCallB || 0}); else if(n > 0){ /* Vorschau: keine Animation */ } }   // Call Lightning
    if(x.swSF){ const n = swCloud(h); if(n > 0){ if(!PREVIEW) await swStrike(h, n * 2, {}); swCloudSet(h, 0); } }   // Skyfall
  },
};
C3H.sw = SWH;

/* ---------- Bedingungen fuer Kartentexte (grau/gruen) ---------- */
{ const _co = cndOn; cndOn = function(key, n){
    const x = CND_CTX;
    if(key === 'swSpark') return !!(x && x.live && x.h && swT(x.h).sparks >= n);
    if(key === 'swCloud') return !!(x && x.live && x.h && swCloud(x.h) >= n);
    if(key === 'swMom') return !!(x && x.live && x.h && (x.h.status.momentum || 0) >= n);
    return _co.apply(this, arguments); }; }

/* ---------- Edelstein Nimbus ---------- */
Object.assign(GEM_TYPES, {nimbusgem:{name:'Nimbus', spec:'stormweaver', minTier:2, color:'#c0cce0', adj:'Clouded', fx:t => `You gain +${t - 1} Thundercloud`}});
{ const L = SPEC_GEMS.stormweaver = SPEC_GEMS.stormweaver || []; if(!L.includes('nimbusgem')) L.push('nimbusgem'); L.sort((a, b) => GEM_TYPES[a].minTier - GEM_TYPES[b].minTier); }
try { if(!PRISM_TYPES.includes('nimbusgem')) PRISM_TYPES.push('nimbusgem'); GEM_TYPES.nimbusgem.prism = true; } catch(e){}
{ const _st = stats; stats = function(c){
    const s = _st.apply(this, arguments);
    try { if(c && c.gems && c.gems.some(g => g.type === 'nimbusgem')){
      const n = c.gems.filter(g => g.type === 'nimbusgem').reduce((a, g) => a + (g.tier - 1) * (g.fleeting ? FLEET_MULT : 1), 0);
      if(n) s.ax = {...(s.ax || {}), gemNimbus:((s.ax || {}).gemNimbus || 0) + n, c3:(s.ax && s.ax.c3) || 'sw'}; } } catch(e){}
    return s; }; }
{ const _gf = gemFx; gemFx = function(g){ const r = _gf.apply(this, arguments); return g && !g.rune && g.type === 'nimbusgem' && typeof r === 'string' && g.fleeting ? `You gain +${(g.tier - 1) * FLEET_MULT} Thundercloud, card gains Vanish` : r; }; }

/* ---------- Passiv-Text und Symbol ---------- */
{ const sp = SPECS.ranger.find(x => x.id === 'stormweaver'), mom = sp.passive.slice(sp.passive.indexOf('<br>'));
  sp.desc = 'Spark Arrows and a growing Thundercloud. Long turns create Spark Arrows, Skills and Blocks gather the cloud that strikes at the end of the turn.';
  sp.passive = 'Every 3rd card the Stormweaver plays in a turn adds a Spark Arrow to his hand (Spark Arrows don\'t count). If his hand is full, it appears as soon as there is room.' + mom; }
SPEC_PASSIVE_ICON.stormweaver = 'swChainIcon';

/* Supercharge: Text "Spark Arrows deal +N damage" ist kein eigener Schaden der Karte -> keine Schadens-/Status-Edelsteine (Regel 13: kein Edelstein ohne Wirkung) */
try { C3_ATKGEM_NONE.add('sw_supercharge'); C3_NOT_DIRECT.add('sw_supercharge'); } catch(e){ console.warn('storm: C3_ATKGEM_NONE', e); }
