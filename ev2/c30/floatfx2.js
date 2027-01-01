/* 06.12.: Schwebetexte aufraeumen, Teil 2 (Regel 11/12). Aeusserste Huelle um floatText.
   Jede Zeile in FX2_MAP = [Kennung, Muster, Animationstyp, Parameter]. Treffer -> kein Text, stattdessen kurze Animation (<= 0,8 s).
   Typen: mute (nur weg), trig (Statussymbol pulsiert + kleiner Funkeneffekt), energy (dazu Energiekugeln), dbf (Debuff-Animation DBF_FX + Klang),
   card (Karte fliegt in die Hand), cardout (Karte loest sich auf), gold+/gold- (Muenzen), move (Staubwolke + Bewegungsspur),
   form (Morrgan-Form), sing (Noten/Licht am Saenger), servant (Diener pulsieren), allies (Ringe um Verbuendete).
   Reine Anzeige: kein Spielzustand, kein rng, kein dispatch; PREVIEW/FASTFWD ohne Animation (Text bleibt trotzdem weg). Liste: /tmp/floatfx2/mapping.md */
{
const RX = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const NUM = '[+−-]?\\d+';
/* Namenslisten erst beim ersten Aufruf (alle Karten/Diener/Status sind dann geladen) */
let NM = null;
const names = () => NM || (NM = {
  card: new Set(Object.values(CARDS).map(d => d && d.name).filter(Boolean)),
  sv: new Set(Object.values(typeof SERVANTS !== 'undefined' ? SERVANTS : {}).map(d => d && d.name).filter(Boolean)),
  lab: new Map(Object.entries(STATUS_LABEL || {}).map(([k, v]) => [String(v), k])),
  sp: new Map(Object.entries(typeof M2_SPIRITS !== 'undefined' ? M2_SPIRITS : {}).map(([k, v]) => [v.name, k])),
});
const isCard = n => names().card.has(n) || names().card.has(String(n).replace(/s$/, ''));
const isSv = n => names().sv.has(n);
const labKey = n => names().lab.get(n);

/* [Kennung, Muster, Typ, Parameter, Pruefung der Namen (optional)] */
const FX2_MAP = [
  // ---------- ueberfluessig: Symbol/Animation/Zahl zeigt es schon ----------
  ['heal-names', /^(Heal over time|Planned|Planning Ahead|Avatar of Rage|Dawn|Dreamcatcher|Sanctified Shield|Halo reforged|Regrowth|Web of Life|Heart of the Forest)$/, 'mute'],
  ['distilled', /^(Distilled|Purged) \d+$/, 'mute'],
  ['cc-names', /^(Corrupted Mind!?|Paralyzed!|Frozen!?|Dazed|Rusted!|Beef!|Combo!|Mutated! ×2)$/, 'mute'],
  ['enemy-self', /^(Emerges!|Enraged!|Harden!|Rally!|Blizzard!|Front Attack!|No attack|Payback saved)$/, 'mute'],
  ['move', /^(Pulled!|Pushed!|Pushed back!|Called out!)$/, 'move'],
  // ---------- Morrgan: Formwechsel ----------
  ['form-bear', /^Bear: Shield \+ Heal$/, 'form', 'bear'],
  ['form-serpent', /^Serpent: \d+ Poison on all$/, 'form', 'serpent'],
  ['form-hawk', /^Hawk: \+\d+ Strength$/, 'form', 'hawk'],
  // ---------- Debuffs / DoT ----------
  ['dbf-scorch', /^Infernal Mark$/, 'dbf', 'scorch'],
  ['dbf-radiant', /^Radiant Burn$/, 'dbf', 'radiance'],
  ['dbf-bened', /^Benediction Burn$/, 'dbf', 'benedBurn'],
  ['dbf-burnpop', /^Detonate!$/, 'dbf', 'burn'],
  ['dbf-poison', /^(Venom Bloom!|Amplified!|Infected!)$/, 'dbf', 'poison'],
  ['t-poison', /^(Contagion!|Extracted!|Plague Garden|Plague Engine)$/, 'trig', {keys:['plagueGarden', 'plagueEng', 'poison'], col:'#7cd42a', shape:'drop'}],
  ['t-virus', /^(Outbreak!|Infection jumps!|Gathered!|Spores spread!)$/, 'trig', {keys:['dbInfect', 'dbVir'], col:'#c05ad8', shape:'bubble'}],
  ['dbf-sentence', /^Sentenced$/, 'dbf', 'sentence'],
  ['dbf-hunted', /^Hunted$/, 'dbf', 'hunted'],
  ['dbf-premon', /^Premonition!$/, 'dbf', 'dream'],
  ['dbf-str', /^−\d+ Strength$/, 'dbfx', 'weak'],
  // ---------- Energie aus Passiv/Buff ----------
  ['energy-trig', /^(Endless Fury|Unstoppable|Heart of Venom)! \+\d+ Energy$/, 'energy', {Endless:'endlessfury', Unstoppable:'unstop', Heart:'heartVenom'}],
  ['gold-energy', /^\+\d+ Gold, \+\d+ Energy$/, 'gold+energy'],
  // ---------- Gold im Kampf ----------
  ['gold-pm', /^\+\d+ Protection Money$/, 'gold+', 'pm'],
  ['gold-spend', /^−\d+ Gold$/, 'gold-'],
  ['gold-bm', /^Black Market!$/, 'gold-', 'shop'],
  // ---------- Karten ----------
  ['card-made', new RegExp('^\\+(\\d+) (.+?)( \\(.+\\))?$'), 'card', null, m => isCard(m[2])],
  ['card-encore', /^\+(\d+) (?:Ovation|Shutdown|Tumult) Reprise$/, 'card', 'sgrep'],
  ['card-encret', /^(\d+) Encore cards? returns?$/, 'card'],
  ['card-returns', /^(.+) returns$/, 'card', null, m => isCard(m[1])],
  ['card-back', /^(Returns!|Refrain!)$/, 'card'],
  ['card-reforged', /^Reforged: (.+)$/, 'cardglow'],
  ['card-whisper', /^(.+) (whispers|empowered|gains Reverie)$/, 'cardglow', null, m => isCard(m[1])],
  ['card-melt', /^(.+) melted$/, 'cardout', null, m => isCard(m[1])],
  ['card-banish', /^Banished$/, 'cardout'],
  ['card-nodraw', /^No more draws$/, 'nodraw'],
  // ---------- Diener (Eldritch) ----------
  ['sv-named', /^(.+?)(?: flung!| explodes!| returns to the deep| \+\d+| devours \d+! \+\d+|: next attack \+\d+%)$/, 'servant', null, m => isSv(m[1])],
  ['sv-sac', /^Sacrificed (\d+ Servants|.+)$/, 'servant'],
  ['sv-cmd', /^(Ancient Command!|Fused!)$/, 'servant'],
  // ---------- Saenger ----------
  ['sing', /^(Favourite Song!|Choose your Favourite Song!|Tumult ×\d+!|Ovation!|Shutdown!|Headphones on!|Both sides!|One More Time!|Encore!(?: −\d+ Cheer)?|One more upgrade!)$/, 'sing'],
  ['sing-remix', /^Remix: \d+ (Boo → Cheer|Cheer → Boo)$/, 'sing', 'remix'],
  // ---------- Druide ----------
  ['druid-spirit', /^(.+)!$/, 'mute', null, m => names().sp.has(m[1])],
  ['druid-already', /^Already (.+)$/, 'spirit', null, m => names().sp.has(m[1])],
  // ---------- Passiv-/Karten-Ausloeser: Statussymbol pulsiert + kleiner Effekt ----------
  ['stack-copy', /^(.+) ×(\d+)$/, 'trig', null, m => !!labKey(m[1])],
  ['stack-less', /^(.+) −1$/, 'cleanse1', null, m => !!labKey(m[1])],
  ['dr', /^−\d+% damage$/, 'trig', {keys:['veil', 'm2dr', 'bulwark'], col:'#7fb0ff', shape:'shard'}],
  ['t-counter', /^(Counterstrike!|Hit Back!)$/, 'trig', {keys:['gcounter', 'dmhitback'], col:'#ffb25a'}],
  ['t-lastdrop', /^(The Last Drop!|Bleed consumed ×\d+)$/, 'trig', {keys:['lastDrop', 'bleed'], col:'#e0283a', shape:'drop'}],
  ['t-owed', /^Paid in full! \+\d+$/, 'trig', {keys:['owed'], col:'#ff3ad8', shape:'coin'}],
  ['t-momentum', /^(Momentum ×\d+!|Momentum 10!|Surge!)$/, 'trig', {keys:['momentum'], col:'#7fe0ff'}],
  ['t-imprint', /^(Imprint: .+|Runes doubled!)$/, 'trig', {keys:[], col:'#b47cff'}],
  ['t-soul', /^(Resonance!|\d+ Resonating!|Soul Surge!|Soulbound!|Soul Network)$/, 'trig', {keys:[], col:'#5ff0e0'}],
  ['t-elem', /^(Resonance ×\d+|Fusion!|Instability: twice!|Unstable!|Storm Engine!|Infinite Circuit!)$/, 'trig', {keys:['stormEngine', 'avatarEl'], col:['#ff7a1a', '#8fe8ff', '#fff27a']}],
  ['t-wrath', /^WRATH!$/, 'trig', {keys:['m2wrath'], col:'#ffb03a', big:1}],
  ['t-wolf', /^Spirit Wolf!$/, 'trig', {keys:['spWolf'], col:'#9fd8ff'}],
  ['t-focus', /^(Focus!|Afterparty Strike!|Played twice!|Bonus!)$/, 'trig', {keys:['sfMuscle'], col:'#ffd24a', burst:1}],
  ['t-ambush', /^Ambush!$/, 'trig', {keys:[], col:'#8a7aa8', shape:'dust'}],
  ['t-dream', /^(Nightmare!|Dreams devoured)$/, 'trig', {keys:['dream'], col:'#b89aff'}],
  ['t-acolyte', /^Transforms!$/, 'trig', {keys:['corruption'], col:'#b06bff'}],
  ['t-prism', /^Prismatic!$/, 'trig', {keys:[], col:['#ff6a8a', '#ffd24a', '#7aff9a', '#7ab8ff', '#d49aff']}],
  ['t-crows', /^\d+ crows!$/, 'trig', {keys:[], col:'#6a7ac8', shape:'leaf'}],
  ['t-sigil', /^Sigil!$/, 'mute'],
  ['allies', /^Choose an ally$/, 'allies'],
];

/* ---------- Bausteine ---------- */
const st = document.createElement('style');
st.textContent = `
.fx2l{position:fixed;left:0;top:0;width:0;height:0;pointer-events:none;z-index:60}
.fx2l>*{position:absolute;left:0;top:0;pointer-events:none;will-change:transform,opacity}
.fx2card .card{transform-origin:0 0;margin:0!important}
.fx2coin svg{display:block}
#hand .card.fx2new{animation:fx2new .55s ease-out}
@keyframes fx2new{0%{filter:brightness(2.2) drop-shadow(0 0 10px #fff2b0)}100%{filter:none}}`;
document.head.appendChild(st);
const off = () => PREVIEW || (typeof FASTFWD !== 'undefined' && FASTFWD);
const alive = u => u && u.el && u.el.isConnected;
const U = () => window.UFX || {};
const pulse = (u, keys) => { try { if(keys && keys.length) U().ufxPulse(u, keys, null); } catch(e){} };
const rnd = () => Math.random();                                           // nur Optik (kein Spiel-rng)
const sfx = (n, o) => { try { AUDIO.sfx(n, o); } catch(e){} };
const layer = ms => { const d = document.createElement('div'); d.className = 'fx2l'; document.body.appendChild(d); setTimeout(() => d.remove(), ms); return d; };
const mid = el => { const r = el.getBoundingClientRect(); return {x:r.left + r.width / 2, y:r.top + r.height / 2, r}; };
const sprMid = u => mid(AX.sp(u) || u.el);

/* kleiner Funkeneffekt am Helden: Funken (Form waehlbar) + kurzes Aufleuchten */
function spark(u, col, o = {}){
  const c = [].concat(col);
  AX.sparks(u, [...c, '#fff'], o.n || 7, {dist:o.dist || 34, sz:o.sz || 4, shape:o.shape || 'glint', dir:o.dir, spread:o.spread, grav:o.grav, dur:o.dur || 520, dy:o.dy || -6});
  AX.flash(u, c[0], {b:1.3, dur:360});
  if(o.burst) AX.burst(u, c[0], 58, {dur:320, core:'#fff'});
  if(o.big) AX.ring(u, c[0], 110, {dur:560, s:2});
}

/* Karte fliegt vom Helden in die Hand (eigener sichtbarer Held) bzw. steigt am Helden auf und verblasst */
/* Punkt an der Hand oder am Werkzeug des Helden, live gelesen (die Figur kann gerade ausholen). o.tip = Spitze des Teils im eigenen Koordinatensystem.
   Ohne Hand (Gegner, Gestalten): neben der Figur auf Brusthöhe. Effekte, die an der Figur starten, nehmen diesen Punkt, damit sie nie auf dem Gesicht liegen */
const handPt = window.heroHandPt = function(u, part, tip){
  const f = u && u.el && u.el.querySelector('svg.hr-fig'), sp = mid(AX.sp(u) || u.el), e = f && (f.querySelector(`[data-hp="${part || 'handL'}"]`) || f.querySelector('[data-hp="handR"]'));
  if(e){ let r = e.getBoundingClientRect(); if(tip && e.getAttribute('data-hp') === part){ const m = e.getScreenCTM(); if(m) return {x:m.a * tip[0] + m.c * tip[1] + m.e, y:m.b * tip[0] + m.d * tip[1] + m.f, r:sp.r}; }
    if(r.width) return {x:r.left + r.width / 2, y:r.top + r.height / 2, r:sp.r}; }
  return {x:sp.x + sp.r.width * .38, y:sp.y + sp.r.height * .1, r:sp.r};
};
function cardFly(u, cards, noHand){
  if(!cards.length) return;
  const toHand = !noHand && viewHeroSafe() === u && $('#hand') && $('#hand').offsetWidth;
  const k = stageScale(), L = layer(1100), from = handPt(u);
  cards.slice(0, 3).forEach((c, i) => {
    let el; try { el = makeCard(c); } catch(e){ return; }
    const w = document.createElement('div'); w.className = 'fx2card'; w.appendChild(el); L.appendChild(w);
    const W = el.offsetWidth || 150, H = el.offsetHeight || 210, s0 = 0.16 * k, s1 = (toHand ? 0.42 : 0.3) * k;
    let to;
    if(toHand){
      const he = [...$('#hand').querySelectorAll('.card')].find(x => x._card === c);
      to = he ? mid(he) : mid($('#hand'));
      if(he) setTimeout(() => { he.classList.remove('fx2new'); void he.offsetWidth; he.classList.add('fx2new'); setTimeout(() => he.classList.remove('fx2new'), 600); }, 560 + i * 90);
    } else to = {x:from.x + (12 + i * 26) * k, y:from.y - 78 * k};   // neben dem Kopf, nicht davor
    const xm = (from.x + to.x) / 2, ym = from.y + (to.y - from.y) * .3;   // von der Hand hinunter ins Blatt, nie über ein Gesicht
    const T = (x, y, s, r) => `translate(${x - W * s / 2}px,${y - H * s / 2}px) rotate(${r}deg) scale(${s})`;
    w.style.opacity = 0;
    w.animate(toHand
      ? [{transform:T(from.x, from.y, s0, -8), opacity:0}, {transform:T(from.x + 6 * k, from.y - 10 * k, s0 * 1.4, -4), opacity:1, offset:.18}, {transform:T(xm, ym, (s0 + s1) / 1.6, 4), opacity:1, offset:.55}, {transform:T(to.x, to.y, s1, 0), opacity:.9, offset:.92}, {transform:T(to.x, to.y, s1, 0), opacity:0}]
      : [{transform:T(from.x, from.y, s0, -6), opacity:0}, {transform:T(to.x, (from.y + to.y) / 2, s1, 0), opacity:1, offset:.35}, {transform:T(to.x, to.y, s1, 3), opacity:1, offset:.75}, {transform:T(to.x, to.y - 14 * k, s1 * .9, 3), opacity:0}],
      {duration:680, delay:i * 90, easing:'cubic-bezier(.3,.6,.4,1)', fill:'both'});
  });
  AX.sparks(u, ['#fff2b0', '#fff'], 5, {at:'top', dy:8, dir:-Math.PI / 2, spread:1.6, dist:26, sz:3, shape:'glint', dur:460});
  setTimeout(() => sfx('whoosh'), 40);
}
const viewHeroSafe = () => { try { return viewHero(); } catch(e){ return null; } };
/* passende Karten aus der Hand (neueste zuerst gesucht) */
function handCards(u, name, n){
  const H = (u.hand || []).slice();
  let L = name ? H.filter(c => { try { const nm = cardName(c), b = CARDS[c.key] && CARDS[c.key].name; return nm === name || b === name || b + 's' === name || nm.replace(/\+$/, '') === name; } catch(e){ return false; } }) : H;
  return L.slice(-Math.max(1, n || 1));
}
/* Karte loest sich auf (Banish, Melt): Kartenumriss steigt links neben dem Kopf und zerfaellt, nie ueber dem Gesicht */
function cardOut(u, col = '#c8c0d8'){
  const svg = `<svg viewBox="-12 -16 24 32" width="26" height="34"><rect x="-10" y="-14" width="20" height="28" rx="3" fill="${col}" fill-opacity=".85" stroke="#1a1020" stroke-width="2"/><path d="M-6 -8 H6 M-6 -3 H4" stroke="#fff" stroke-opacity=".7" stroke-width="1.6"/></svg>`;
  const dx = -AX.side(u);
  AX.icon(u, svg, [{transform:'translate(0,-2px) scale(.6)', opacity:0}, {transform:'translate(0,-24px) scale(1)', opacity:1, offset:.35}, {transform:'translate(0,-46px) scale(1.1) rotate(8deg)', opacity:0, filter:'blur(2px)'}], 640, {cls:'ax-g', z:28, dx});
  AX.sparks(u, [col, '#fff', '#8a7aa8'], 8, {at:'top', dx, dy:2, dir:-Math.PI / 2, spread:2.6, dist:30, sz:3, shape:'dust', grow:1, delay:260, dur:500});
}
/* Muenzen: zum Goldzaehler / zur Protection-Money-Anzeige (gain) oder vom Helden weg (spend) */
const COIN = `<svg viewBox="-6 -6 12 12" width="15" height="15"><circle r="5.2" fill="#f2c14a" stroke="#6a400a" stroke-width="1.3"/><circle r="3.2" fill="none" stroke="#fff3b0" stroke-width=".8" opacity=".8"/><path d="M-2 -3 Q1 -3.6 2 -1" stroke="#fff" stroke-width=".9" fill="none"/></svg>`;
function coins(u, gain, tgtEl){
  const k = stageScale(), L = layer(1000), a = sprMid(u), n = 6;
  const to = tgtEl && tgtEl.offsetWidth ? mid(tgtEl) : null;
  for(let i = 0; i < n; i++){
    const c = document.createElement('i'); c.className = 'fx2coin'; c.innerHTML = COIN; L.appendChild(c);
    const x0 = a.x + (gain ? (rnd() - .5) * 30 : (u.hero ? 1 : -1) * (16 + rnd() * 12)) * k, y0 = a.y + (gain ? -10 : 22) * k, xm = x0 + (gain ? (rnd() - .5) * 70 : (u.hero ? 1 : -1) * (14 + i * 8)) * k, ym = y0 - (gain ? 40 + rnd() * 30 : 14 + rnd() * 16) * k;   /* 01.01.: Bezahltes faellt vor der Huefte heraus, nicht vor dem Gesicht */
    const fr = gain && to
      ? gxArc(x0, y0, to.x, to.y, (60 + rnd() * 40) * k, 8).map(([x, y, t]) => ({transform:`translate(${x - 7}px,${y - 7}px) scale(${k * (1 - .3 * t)})`, opacity:t > .95 ? 0 : 1}))
      : [{transform:`translate(${x0 - 7}px,${y0 - 7}px) scale(${k * .6})`, opacity:0}, {transform:`translate(${xm - 7}px,${ym - 7}px) scale(${k})`, opacity:1, offset:.4}, {transform:`translate(${xm + (xm - x0) * .4 - 7}px,${ym + 70 * k - 7}px) scale(${k * .7}) rotate(200deg)`, opacity:0}];
    c.animate(fr, {duration:gain ? 620 : 560, delay:i * 45, easing:gain ? 'ease-in' : 'ease-out', fill:'both'});
  }
  setTimeout(() => sfx('coin'), gain ? 560 : 60);
  if(to) setTimeout(() => { try { tgtEl.animate([{transform:'scale(1)'}, {transform:'scale(1.25)', filter:'brightness(1.6) drop-shadow(0 0 6px #ffcf4a)'}, {transform:'scale(1)'}], {duration:360}); } catch(e){} }, 640);
}
/* Bewegung: Staubwolke am Boden + Bewegungsspur */
function moveFx(u){
  AX.sparks(u, ['#c8b090', '#a89070', '#e0d0b0'], 9, {at:'feet', dy:-6, dir:-Math.PI / 2, spread:3, dist:34, sz:12, shape:'dust', grow:1, dur:560});
  const svg = `<svg viewBox="-40 -20 80 40" width="80" height="40"><path d="M-36 -10 H10 M-30 0 H22 M-36 10 H6" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".75"/></svg>`;
  AX.icon(u, svg, [{transform:'translate(30px,0) scaleX(.3)', opacity:0}, {transform:'translate(0,0) scaleX(1)', opacity:.8, offset:.3}, {transform:'translate(-26px,0) scaleX(1.2)', opacity:0}], 420, {z:26});
}
/* Morrgan: Formwechsel – Sinnbild ueber dem Kopf, Ring am Boden, Funken in Formfarbe */
const FORM = {
  bear:{c:'#c08a4a', sh:'dust', svg:'<ellipse cx="0" cy="6" rx="9" ry="8" fill="#8a5a2a" stroke="#1a0e06" stroke-width="2"/><circle cx="-9" cy="-6" r="4" fill="#8a5a2a" stroke="#1a0e06" stroke-width="2"/><circle cx="-3" cy="-11" r="4" fill="#8a5a2a" stroke="#1a0e06" stroke-width="2"/><circle cx="4" cy="-11" r="4" fill="#8a5a2a" stroke="#1a0e06" stroke-width="2"/><circle cx="10" cy="-6" r="4" fill="#8a5a2a" stroke="#1a0e06" stroke-width="2"/><path d="M-4 2 Q0 0 4 3" stroke="#d8a868" stroke-width="1.6" fill="none"/>'},
  hawk:{c:'#e8e0c8', sh:'leaf', svg:'<path d="M-14 4 Q-4 -16 14 -14 Q4 -8 2 0 Q8 2 12 8 Q0 6 -14 4Z" fill="#c8b890" stroke="#1a1408" stroke-width="2"/><path d="M-8 2 Q0 -6 8 -10" stroke="#fff8e0" stroke-width="1.4" fill="none"/>'},
  serpent:{c:'#7cd42a', sh:'drop', svg:'<path d="M-12 12 Q-14 2 -4 2 Q6 2 4 -6 Q2 -12 8 -14 Q14 -14 12 -8" stroke="#1a2a06" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M-12 12 Q-14 2 -4 2 Q6 2 4 -6 Q2 -12 8 -14 Q14 -14 12 -8" stroke="#6ab82a" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="11" cy="-10" r="1.2" fill="#ffe04a"/>'},
};
function formFx(u, f){
  const F = FORM[f]; if(!F) return;
  AX.icon(u, `<svg viewBox="-20 -20 40 40" width="40" height="40">${F.svg}</svg>`, [{transform:'translate(0,6px) scale(.4)', opacity:0}, {transform:'translate(0,-8px) scale(1.5)', opacity:1, offset:.35}, {transform:'translate(0,-12px) scale(1.4)', opacity:1, offset:.7}, {transform:'translate(0,-18px) scale(1.2)', opacity:0}], 720, {cls:'ax-g', c:F.c, z:28});   // mitten auf dem Koerper, nie ueber HP/Status
  AX.ring(u, F.c, 110, {at:'feet', flat:true, dur:520, s:1.6});
  AX.sparks(u, [F.c, '#fff'], 9, {dist:44, sz:5, shape:F.sh, dur:560});
  AX.flash(u, F.c, {b:1.35, r:14, dur:420});
}
/* Saenger: Noten steigen auf, weiches Licht */
function singFx(u, remix){
  const cols = u.spec === 'dissrapper' ? ['#ffd24a', '#fff0a0'] : u.spec === 'popidol' ? ['#ffc4ec', '#b8fff0', '#a8d8ff'] : ['#d8ffb0', '#fff0a0'];
  const C = remix ? ['#ffd24a', '#ff7a6a'] : cols;
  for(let i = 0; i < 3; i++) AX.icon(u, sgNoteHtml(C[i % C.length], i % 2), [{transform:`translate(${(i - 1) * 8}px,-6px) scale(.4)`, opacity:0}, {transform:`translate(${(i - 1) * 14}px,-30px) scale(1)`, opacity:1, offset:.35}, {transform:`translate(${(i - 1) * 20 + (i === 1 ? 0 : 4)}px,-58px) scale(.85)`, opacity:0}], 700, {delay:i * 70, at:'top', z:27});
  AX.flash(u, C[0], {b:1.25, dur:380});
}

/* ---------- Abspielen ---------- */
function play(u, t, m, arg){
  if(off() || !alive(u)) return;
  switch(t){
    case 'mute': return;
    case 'move': return moveFx(u);
    case 'form': return formFx(u, arg);
    case 'dbf': {                                                          // schon gerade (<0,5 s) dieselbe Debuff-Animation am Ziel? dann nur pulsieren
      const t0 = performance.now();
      setTimeout(() => { if(!alive(u)) return; const last = (LAST.get(u) || {})[arg] || 0; if(Math.abs(t0 - last) > 500){ try { gxDebuffFx(u, arg, 0); } catch(e){} } }, 70);   // nach dem rAF der Karten-Debuffs
      return pulse(u, [arg, 'poison', 'burn']);
    }
    case 'dbfx': { const c = (DBF_COL && DBF_COL[arg]) || '#a08ac8'; try { DBF_FX[arg](u, c, 0); } catch(e){} sfx('dbf', {k:arg}); return pulse(u, ['strength']); }
    case 'energy': { const w = m[1].split(' ')[0]; pulse(u, [arg[w]]); spark(u, '#9fe0ff', {n:6}); try { U().ufxEnergy(u); } catch(e){} return; }
    case 'gold+energy': coins(u, true, $('#hudGold')); try { U().ufxEnergy(u); } catch(e){} return;
    case 'gold+': return coins(u, true, (u.el.querySelector('.hudstack > .sfpm')) || (viewHeroSafe() === u ? $('#hudGold') : null));
    case 'gold-': return coins(u, false, null);
    case 'card': {
      let n = 1, name = null;
      if(m[0].startsWith('+') && m[2]){ n = +m[1]; name = m[2]; }
      else if(arg === 'sgrep'){ n = +m[1]; name = m[0].replace(/^\+\d+ /, ''); }
      else if(/^\d+ Encore/.test(m[0])) n = +m[1];
      else if(/ returns$/.test(m[0])) name = m[1];
      const deck = /\(deck\)/.test(m[3] || '');
      let L = deck ? [] : handCards(u, name, n);
      if(!L.length && name) L = Array.from({length:Math.min(3, n)}, () => newCardShow(name)).filter(x => x.key);
      return cardFly(u, L, deck);
    }
    case 'cardglow': { const L = handCards(u, m[1], 1); spark(u, '#fff2b0', {n:5}); if(L.length && viewHeroSafe() === u) setTimeout(() => { const he = [...document.querySelectorAll('#hand .card')].find(x => x._card === L[0]); if(he){ he.classList.remove('fx2new'); void he.offsetWidth; he.classList.add('fx2new'); } }, 60); return; }
    case 'cardout': return cardOut(u);
    case 'nodraw': return cardOut(u, '#8a8a9a');
    case 'servant': { try { U().pulseServants(u); } catch(e){} return spark(u, '#ffd070', {n:5, shape:'dot'}); }
    case 'sing': return singFx(u, arg === 'remix');
    case 'spirit': { const g = u.el.querySelector('.m2spi'); if(g) g.animate([{transform:'translateX(0)'}, {transform:'translateX(-3px)'}, {transform:'translateX(3px)'}, {transform:'translateX(0)'}], {duration:300}); try { U().ufxRing(u, '#c8c0d8'); } catch(e){} return; }
    case 'cleanse1': { try { U().ufxGlitter(u, '#9fffd0', 6); } catch(e){} return pulse(u, [labKey(m[1])]); }
    case 'allies': { for(const x of living()) if(x !== u) try { U().ufxRing(x, '#ffe08a'); } catch(e){} return; }
    case 'trig': {
      const a = arg || {};
      if(m.length > 1 && labKey(m[1])) pulse(u, [labKey(m[1])]); else pulse(u, a.keys);
      return spark(u, a.col || '#ffe08a', {shape:a.shape, burst:a.burst, big:a.big});
    }
  }
}
/* Ersatzkarte nur zum Zeigen, falls die erzeugte Karte schon nicht mehr in der Hand ist (Name -> Schluessel, ohne newCard-Zaehler) */
function newCardShow(name){ const k = Object.keys(CARDS).find(k => CARDS[k].name === name || CARDS[k].name + 's' === name); return k ? {key:k, id:'fx2_' + k, gems:[], tmp:true} : {}; }
/* Zeitpunkt der letzten Debuff-Animation je Ziel/Debuff (gegen doppelte Animation) */
const LAST = new WeakMap();
{ const _g = gxDebuffFx; gxDebuffFx = function(u, key){ try { if(u){ const o = LAST.get(u) || {}; o[key] = performance.now(); LAST.set(u, o); } } catch(e){} return _g.apply(this, arguments); }; }

function fx2Match(s){
  for(const [id, re, t, arg, chk] of FX2_MAP){ const m = re.exec(s); if(m && (!chk || chk(m))) return {id, t, m, arg}; }
  return null;
}
window.FX2_MAP = FX2_MAP; window.fx2Match = fx2Match;
const _ft = floatText;
floatText = function(u, t, cls){
  try { if(S.phase === 'event' && S.event && typeof EVGAIN !== 'undefined' && !(S.enemies || []).some(e => !e.dead)) return; } catch(e){}   // Events: Gewinne/Verluste zeigt evgain.js, nichts doppelt
  try {
    if(u && !window.FX2_OFF){ const r = fx2Match(String(t)); if(r){ try { play(u, r.t, r.m, r.arg); } catch(e){ console.warn('fx2', e); } return; } }
  } catch(e){ console.error(e); }
  return _ft.apply(this, arguments);
};
}
