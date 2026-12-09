/* ===== CITADEL (06.12.) Phase 1: Rahmen fuer das Biom "The Clockwork Citadel" =====
   Entwurf: tools/biome_citadel.md. Hier: BIOMES-Eintrag, Biom-Reihenfolge, Intro, Karte, Shop, Klang-Helfer.
   Weitere Dateien: citadel_bg.js (Kampf-Hintergrund), citadel_camp.js (Lagerfeuer + Tiere), citadel_affix.js (Rust, Steam Vents, Wind-Up Key),
   citadel_elites.js (Steam Dreadnought, Grimhorn & Rider).

   >>> FUER PHASE 2-4 <<<
   - Inhalt (Gegner/Elites/Boss/Events) traegt jede Phase in CIT_CONTENT bzw. BIOMES.citadel ein (siehe unten), NICHT in neue Biom-Literale.
   - Das Biom ist erst im Biom-Pool, wenn BIOMES.citadel.ready === true. Phase 4 setzt am Ende ready:true (eine Zeile, unten bei CIT_READY).
   - Tests: vor dem Run  BIOMES.citadel.ready = true  setzen (und die anderen Biome auf ready:false, um die Citadel zu erzwingen). */

const CIT_READY = true;    // <<< Phase 4: am Ende auf true setzen (Citadel kommt dann in den zufaelligen Biom-Pool)
const CIT_CONTENT = {
  normals: [],                                          // Phase 2: 16 Keys aus BIOME_ENEMIES (Zwei Tank, zwei Berserker …, siehe Entwurf 3)
  elites: ['juggernaut', 'marionettist', 'gearworktwins', 'greatclock'],
  boss: 'gearheart',                                    // Phase 3: Schluessel in BIOME_BOSS_T
  minion: 'drone',                                      // Phase 2: Diener (MINIONS.drone)
  events: [],                                           // Phase 4: Event-IDs, die EVENT_TYPES/BIOME_EVENTS.citadel nutzen ('fortune', 'pawn', 'tram', 'replicator', 'buddy')
};
BIOMES.citadel = {name:'The Clockwork Citadel', font:"'IM Fell English SC', serif", color:'#f0c070', glow:'#9a5a1a',
  sub:'The city never stops ticking. Every gear turns for its mad king.',
  affixes:['rust', 'steamVents', 'windUpKey'], minion:CIT_CONTENT.minion, boss:CIT_CONTENT.boss,
  normals:CIT_CONTENT.normals, elites:CIT_CONTENT.elites, ready:CIT_READY};
BIOME_KEYS.push('citadel');
if(!BIOME_EVENTS.citadel) BIOME_EVENTS.citadel = CIT_CONTENT.events;

/* ---------- Biom-Reihenfolge (neue Regel 06.12.) ----------
   Die 4 Biome eines Runs werden zufaellig (rng, Run-Seed, koop-synchron) aus allen Biomen mit ready !== false gezogen, jedes hoechstens einmal.
   S.biomeIdx ist die POSITION im Run (0-3): AFX-Werte, up-Stufen, Epic/Legendary ab Biom 2, Event-Level, Ferryman/Stag/Swift/Taste haengen am Index, nie am Biom. */
const citPool = () => BIOME_KEYS.filter(k => BIOMES[k] && BIOMES[k].ready !== false);
chooseBiome = function(){
  S.biomesSeen = S.biomesSeen || [];
  const pool = citPool(), left = pool.filter(k => !S.biomesSeen.includes(k));
  const src = left.length ? left : pool;                              // (nur Notfall: Pool kleiner als der Run)
  const k = src[Math.floor(rng() * src.length)];
  S.biomesSeen.push(k); S.biome = k; S.biomeIdx = S.biomesSeen.length - 1;
  S.affix = pick(BIOMES[k].affixes); S.eliteBag = [];
  evBiomeChange(k);
  S.phase = 'biome';
  updateBiomeLabel();
};

/* ---------- Klang-Helfer (rein lokal, WebAudio ueber den Sfx-Bus des Spiels) ---------- */
const citAud = () => { try { const A = AUDIO.state; return A && A.ctx && A.g && A.g.sfx ? A : null; } catch(e){ return null; } };
const citNoise = (c, t, dur) => { const n = Math.max(1, Math.floor(c.sampleRate * dur)), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
  for(let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; const s = c.createBufferSource(); s.buffer = b; s.start(t); return s; };
const citEnv = (c, t, a, pk, dec) => { const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(pk, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + dec); return g; };
function citTone(f, t0, dur, type = 'sine', vol = .22){ const A = citAud(); if(!A) return; const c = A.ctx, t = c.currentTime + t0;
  const o = c.createOscillator(); o.type = type; o.frequency.value = f; const g = citEnv(c, t, .004, vol, dur); o.connect(g); g.connect(A.g.sfx); if(A.g.sfxRev) g.connect(A.g.sfxRev); o.start(t); o.stop(t + dur + .1); }
function citSfx(kind, o = {}){
  const A = citAud(); if(!A) return; const c = A.ctx, t = c.currentTime + .01, out = A.g.sfx;
  const noise = (dur, type, f, q, pk, a, dec, at = 0) => { const n = citNoise(c, t + at, dur), x = c.createBiquadFilter(); x.type = type; x.frequency.value = f; x.Q.value = q || 1; const g = citEnv(c, t + at, a, pk, dec); n.connect(x); x.connect(g); g.connect(out); };
  const tone = (f, dur, type, pk, at = 0, f2) => { const os = c.createOscillator(); os.type = type; os.frequency.setValueAtTime(f, t + at); if(f2) os.frequency.exponentialRampToValueAtTime(f2, t + at + dur); const g = citEnv(c, t + at, .003, pk, dur); os.connect(g); g.connect(out); os.start(t + at); os.stop(t + at + dur + .1); };
  switch(kind){
    case 'tick': tone(1700, .03, 'square', .07); noise(.03, 'highpass', 4000, 1, .12, .001, .03); break;                       // Uhrticken / Zahnradzahn
    case 'steam': noise(.9, 'highpass', 2600, .8, .3, .06, .8); noise(.5, 'bandpass', 900, 1.2, .18, .02, .45); tone(70, .35, 'sine', .35, 0, 38); break;   // Dampfstoss
    case 'hiss': noise(.55, 'highpass', 3200, .8, .12, .12, .45); break;                                                      // Gitter zischt (Vorwarnung)
    case 'rust': noise(.32, 'bandpass', 3200, 2.5, .22, .01, .3); noise(.28, 'bandpass', 1500, 3, .14, .02, .25, .06); tone(95, .35, 'sawtooth', .07, .02, 70); break;   // Kratzen + Knarzen
    case 'death': for(const [f, a] of [[210, 1], [580, .6], [1130, .4], [2200, .25]]) tone(f, .55, 'sine', .22 * a); noise(.4, 'bandpass', 2500, 1.4, .25, .002, .3); noise(.3, 'highpass', 5000, 1, .12, .08, .25, .1); break;   // Blech scheppert
    case 'key': for(let i = 0; i < 3; i++){ tone(1500 + i * 90, .025, 'square', .06, i * .055); noise(.03, 'highpass', 5000, 1, .08, .001, .03, i * .055); } break;    // Aufziehschluessel ratscht
    case 'horn': tone(262, .38, 'sawtooth', .13, 0, 392); tone(392, .3, 'square', .05, .02, 523); break;                      // Horn-Signal (Spotted)
    case 'hammer': tone(180, .16, 'sine', .25, 0, 90); noise(.12, 'bandpass', 2400, 2, .2, .001, .1); tone(1650, .35, 'triangle', .05, .01); break;
    case 'bell': for(const [f, a] of [[392, 1], [784, .5], [1180, .3]]) tone(f, 2.2, 'sine', .1 * a); break;
    case 'gear': noise(.4, 'bandpass', 2800, 5, .1, .02, .35); tone(520, .3, 'triangle', .04, 0, 380); break;
    case 'music': [[784, 0], [988, .22], [1318, .44]].forEach(([f, at]) => { tone(f, .5, 'triangle', .11, at); tone(f * 2, .35, 'sine', .035, at); }); break;   // Spieluhr, 3 Toene
  }
}
{ const _sfx = AUDIO.sfx;
  AUDIO.sfx = function(n, o){
    try { if(n === 'dbf' && o && o.k === 'rust'){ citSfx('rust'); return; }
      if(n === 'dbf' && o && o.k === 'spotted'){ citSfx('horn'); return; }
      if(n === 'death' && o && o.b === 'citadel'){ citSfx('death'); return; }
      if(n === 'amb' && o && /^cit/.test(o.k || '')){ citSfx(o.k.slice(3)); return; } } catch(e){}
    return _sfx.apply(this, arguments); }; }
AMB.citadel = [['cittick', 5], ['citsteam', 2], ['cithammer', 2], ['citbell', 1], ['citgear', 1]];   // Ambient: Ticken, Dampf, Hammern, ferne Glocke, Zahnrad

/* ---------- Biom-Intro: grosses Zahnrad (1 Zahn pro Tick, mit Klang) und Dampf, der durch die Schrift zieht ---------- */
/* 09.12.: Zahn-Ticks weich statt steps(24): je Sekunde 0,6 s Ruhe, dann 0,4 s sanftes Weiterdrehen um 15 Grad (ease-in-out), Winkel laeuft ueber 24 s durch */
const CIT_TICK_KF = '@keyframes citTick{' + Array.from({length:24}, (_, k) => `${(k * 100 / 24).toFixed(3)}%,${((k + .6) * 100 / 24).toFixed(3)}%{transform:rotate(${k * 15}deg);animation-timing-function:cubic-bezier(.45,0,.3,1)}`).join('') + '100%{transform:rotate(360deg)}}';
{ const st = document.createElement('style'); st.id = 'citCss'; st.textContent = `
#biomeIntro .cit-gearw{position:absolute;left:50%;top:128px;width:520px;height:520px;margin-left:-260px;opacity:.94;pointer-events:none;will-change:opacity}   /* 09.12.: Deckkraft auf eigenem Wrapper, Drehung durchgehend auf dem SVG darin (kein Sprung am Ende des Einblendens) */
#biomeIntro .cit-gear{display:block;width:520px;height:520px;will-change:transform;animation:citTick 24s linear infinite;filter:brightness(.62) saturate(.9) drop-shadow(0 0 22px rgba(240,160,60,.3))}   /* 08.12.: fast deckend und dunkler (ruhiger, Schrift lesbar) */
${CIT_TICK_KF}
#biomeIntro .cit-steam{position:absolute;left:0;top:0;width:1280px;height:720px;pointer-events:none}
#biomeIntro .bi-box{z-index:2}
#roomScreen.map.cit{background:radial-gradient(ellipse at 50% 40%,rgba(18,52,92,.96),rgba(8,24,46,.98)),#0a1c34;backdrop-filter:none;background-blend-mode:normal}
#roomScreen.map.cit::before{content:"";position:absolute;inset:0;pointer-events:none;background:
  repeating-linear-gradient(0deg,rgba(190,220,255,.07) 0 1px,transparent 1px 24px),repeating-linear-gradient(90deg,rgba(190,220,255,.07) 0 1px,transparent 1px 24px),
  repeating-linear-gradient(0deg,rgba(190,220,255,.1) 0 1px,transparent 1px 120px),repeating-linear-gradient(90deg,rgba(190,220,255,.1) 0 1px,transparent 1px 120px)}
#roomScreen.map.cit::after{content:"CLOCKWORK CITADEL  -  SHEET 1 OF 4   -   SCALE 1:1";position:absolute;right:22px;bottom:14px;font:600 12px/1 Inter,sans-serif;letter-spacing:3px;color:rgba(200,225,255,.45);border:1px solid rgba(200,225,255,.3);padding:6px 10px}
#roomScreen.map.cit .rs-panel{position:relative;z-index:1}
#roomScreen.map.cit .rs-panel h1{font-family:'IM Fell English SC',Cinzel,serif;color:#f0c070;text-shadow:0 0 14px rgba(154,90,26,.7)}
#roomScreen.map.cit .rs-panel p{color:#bcd4f0}
#roomScreen.map.cit .doors{position:relative}
#roomScreen.map.cit .doors::before{content:"";position:absolute;left:2%;right:2%;top:50%;border-top:2px dashed rgba(200,225,255,.35);z-index:0}
#roomScreen.map.cit .door{position:relative;z-index:1;border-radius:10px;border:2px solid rgba(200,225,255,.7);background:linear-gradient(rgba(14,46,84,.95),rgba(8,28,54,.97));box-shadow:0 0 0 4px rgba(8,24,46,.9),0 0 0 5px rgba(200,225,255,.35),0 10px 26px rgba(0,0,0,.55)}
#roomScreen.map.cit .door:hover{border-color:#f0c070;box-shadow:0 0 0 4px rgba(8,24,46,.9),0 0 0 5px #f0c070,0 0 26px rgba(240,192,112,.35)}
#roomScreen.map.cit .door b{font-family:'IM Fell English SC',Cinzel,serif;color:#f0c070;letter-spacing:1px}
#roomScreen.map.cit .door span{color:#bcd4f0}
`; document.head.appendChild(st); }
{ const _bi = biomeIntroHTML;
  biomeIntroHTML = function(k){
    const h = _bi.apply(this, arguments); if(k !== 'citadel') return h;
    const cols = ['#ffe08a', '#e0a845', '#a8702c'];
    const steam = Array.from({length:9}, (_, i) => { const x = 240 + i * 100, d = 5 + (i % 3), b = (i * .9) % d;
      return `<circle cx="${x}" cy="760" r="30" fill="#f0e6dc" opacity="0"><animate attributeName="cy" values="760;250" dur="${d}s" begin="-${b}s" repeatCount="indefinite"/><animate attributeName="r" values="26;70" dur="${d}s" begin="-${b}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.1;.05;0" dur="${d}s" begin="-${b}s" repeatCount="indefinite"/></circle>`; }).join('');
    const gear = `<div class="cit-gearw"><svg class="cit-gear" viewBox="-130 -130 260 260">${citGear(0, 0, 100, 24, cols, 0, 1, {th:16, holes:8, noShine:false}).replace('translate(0 0)', 'translate(0 0)')}</svg></div>`;
    return h.replace('<div class="bi-box">', `${gear}<svg class="cit-steam" viewBox="0 0 1280 720">${steam}</svg><div class="bi-box">`); }; }
{ let last = 0; setInterval(() => { try { const el = document.getElementById('biomeIntro'); if(!el || !el.classList.contains('show') || S.biome !== 'citadel' || document.hidden) return;
  const g = el.querySelector('.cit-gear'), a = g && g.getAnimations ? g.getAnimations()[0] : null;   // 09.12.: Klick genau beim Einrasten jedes Zahns (Ende der weichen Drehung)
  if(a && a.currentTime != null){ const k = Math.floor(a.currentTime / 1000); if(k !== last){ if(k > 0 && k > last) citSfx('tick'); last = k; } return; }
  const now = performance.now(); if(now - last >= 1000){ last = now; citSfx('tick'); } } catch(e){} }, 40); }

/* ---------- Karte: Blaupausen-Optik und Raum-Plaketten aus Messing ---------- */
const CIT_PLAQ = (inner) => `<svg width="64" height="64" viewBox="0 0 64 64"><defs><linearGradient id="citPq" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe08a"/><stop offset=".55" stop-color="#d49a3c"/><stop offset="1" stop-color="#7a4a1a"/></linearGradient></defs>
  <circle cx="32" cy="32" r="29" fill="url(#citPq)" stroke="#1c1014" stroke-width="3"/><circle cx="32" cy="32" r="23" fill="none" stroke="#5e3a18" stroke-width="1.6"/>
  ${[[10, 32], [54, 32], [32, 10], [32, 54]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2" fill="#ffe8a0" stroke="#1c1014" stroke-width="1"/>`).join('')}
  <path d="M14 22A22 22 0 0 1 28 10" stroke="#fff3c8" stroke-opacity=".5" stroke-width="2" fill="none" stroke-linecap="round"/>${inner}</svg>`;
const citGearPath = (r, n, th) => { let d = ''; for(let i = 0; i < n; i++){ const a = i / n * Math.PI * 2, w = Math.PI / n, p = (rr, aa) => `${(Math.cos(aa) * rr).toFixed(1)} ${(Math.sin(aa) * rr).toFixed(1)}`; d += `${i ? 'L' : 'M'}${p(r, a - w * .55)}L${p(r + th, a - w * .38)}L${p(r + th, a + w * .38)}L${p(r, a + w * .55)}`; } return d + 'Z'; };
const CIT_RICON = {
  normal: () => CIT_PLAQ(`<g stroke="#1c1014" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"><g transform="rotate(45 32 32)"><path d="M29 14h6v26h-6z M26 14a6 6 0 0 1 12 0v4h-4v-4h-4v4h-4z" fill="#d8dce6"/><path d="M29 40h6v10a3 3 0 0 1-6 0z" fill="#9aa2b2"/></g><g transform="rotate(-45 32 32)"><path d="M29 14h6v26h-6z M26 14a6 6 0 0 1 12 0v4h-4v-4h-4v4h-4z" fill="#eef0f6"/><path d="M29 40h6v10a3 3 0 0 1-6 0z" fill="#b4bccb"/></g></g>`),
  elite: () => CIT_PLAQ(`<g transform="translate(32 32)"><path d="${citGearPath(13, 10, 5)}" fill="#8a5a24" stroke="#1c1014" stroke-width="2.4" stroke-linejoin="round"/><circle r="11" fill="#e8e2d4" stroke="#1c1014" stroke-width="2"/><circle cx="-4" cy="-1" r="2.8" fill="#1c1014"/><circle cx="4" cy="-1" r="2.8" fill="#1c1014"/><path d="M-1.4 4l1.4 -2l1.4 2z" fill="#1c1014"/><path d="M-5 8v-3M0 8v-3M5 8v-3" stroke="#1c1014" stroke-width="1.6"/></g>`),
  event: () => CIT_PLAQ(`<g transform="translate(32 32)"><path d="${citGearPath(15, 12, 4)}" fill="#8a5a24" stroke="#1c1014" stroke-width="2.4" stroke-linejoin="round"/><circle r="12" fill="#f4ead0" stroke="#1c1014" stroke-width="2"/><path d="M-4 -4a4 4 0 1 1 6 3.4c-2 1.2-2 2-2 3.6" fill="none" stroke="#1c1014" stroke-width="3" stroke-linecap="round"/><circle cy="8" r="1.9" fill="#1c1014"/></g>`),
  camp: () => CIT_PLAQ(`<g stroke="#1c1014" stroke-width="2.2" stroke-linejoin="round"><path d="M14 30h36l-4 16a6 6 0 0 1-6 4H24a6 6 0 0 1-6-4z" fill="#5a4a50"/><path d="M12 27h40v6H12z" fill="#a8702c"/><path d="M32 13c7 7 10 10 7 16h-14c-3-6 0-9 7-16z" fill="#ff7a2a"/><path d="M32 20c3 4 5 6 3 9h-6c-2-3 0-5 3-9z" fill="#ffe27a" stroke-width="1.4"/></g>`),
  shop: () => CIT_PLAQ(`<g transform="translate(32 32)"><path d="${citGearPath(14, 16, 3)}" fill="#c0c8d4" stroke="#1c1014" stroke-width="2.2" stroke-linejoin="round"/><circle r="11.5" fill="#f4d060" stroke="#1c1014" stroke-width="2"/><path d="M0 -6v12M-3.4 -3.4c1-2 6-2 6.4 0c.4 2.2-6.4 1.6-6.4 4c0 2 5.4 2 6.6 0" fill="none" stroke="#6a4410" stroke-width="2" stroke-linecap="round"/></g>`),
  boss: () => CIT_PLAQ(`<g stroke="#1c1014" stroke-width="2" stroke-linejoin="round"><path d="M14 44l-2-20l10 9l10-16l10 16l10-9l-2 20z" fill="#e0a845"/><path d="M14 44h36v5H14z" fill="#a8702c"/>${[[12, 24], [32, 17], [52, 24]].map(([x, y]) => `<g transform="translate(${x} ${y})"><path d="${citGearPath(4, 8, 1.8)}" fill="#ffe08a"/><circle r="1.6" fill="#1c1014" stroke="none"/></g>`).join('')}</g>`),
};
for(const t of Object.keys(CIT_RICON)){ const _i = ROOM_TYPES[t].icon; ROOM_TYPES[t].icon = () => S.biome === 'citadel' ? CIT_RICON[t]() : _i(); }
{ const _sm = showMap;
  showMap = function(){ const r = _sm.apply(this, arguments); try { roomScreen.classList.toggle('cit', S.biome === 'citadel'); } catch(e){} return r; }; }
{ const _he = hideEventScreens; hideEventScreens = function(){ const r = _he.apply(this, arguments); try { roomScreen.classList.remove('cit'); } catch(e){} return r; }; }

/* ---------- Schrift (Google Fonts) steht im Kopf der Seite (c30.py); Offline faellt sie auf Serif zurueck ---------- */

/* ---------- Shop: Haendler ist ein Verkaufsautomat, Ware haengt an Haken auf einem Foerderband ---------- */
const SHOPBG_CITADEL = () => {
  const O = '#1c1014', hooks = Array.from({length:7}, (_, i) => { const x = 300 + i * 130, c = ['#e0443a', '#4ad07a', '#5a9aff', '#ffd34a', '#ff5ad8', '#c8d0dc', '#f0a040'][i];
    return `<g><path d="M${x} 330V372" stroke="#6a5a4a" stroke-width="3"/><path d="M${x} 372q-9 0 -9 9" fill="none" stroke="#a89878" stroke-width="3"/><g><animateTransform attributeName="transform" type="translate" values="0 0;0 4;0 0" dur="${3 + i % 3}s" repeatCount="indefinite"/><rect x="${x - 15}" y="384" width="30" height="40" rx="6" fill="${c}" stroke="${O}" stroke-width="2.5"/><rect x="${x - 8}" y="376" width="16" height="9" rx="2" fill="#7a5a30" stroke="${O}" stroke-width="2"/><rect x="${x - 10}" y="392" width="4" height="24" rx="2" fill="#fff" opacity=".28"/></g></g>`; }).join('');
  return `<svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg"><defs>
   <linearGradient id="shCw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a3040"/><stop offset="1" stop-color="#22141c"/></linearGradient>
   <linearGradient id="shBr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe08a"/><stop offset=".5" stop-color="#c8903a"/><stop offset="1" stop-color="#7a4a1a"/></linearGradient>
   <radialGradient id="shCl" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffc870" stop-opacity=".5"/><stop offset="1" stop-color="#ffc870" stop-opacity="0"/></radialGradient></defs>
   <rect width="1280" height="720" fill="url(#shCw)"/>
   ${Array.from({length:8}, (_, i) => `<path d="M${i * 180} 0V720" stroke="#1c1014" stroke-width="3" opacity=".5"/>${[40, 200, 360, 520, 680].map(y => `<circle cx="${i * 180 + 12}" cy="${y}" r="3" fill="#8a6a40" stroke="${O}"/>`).join('')}`).join('')}
   <path d="M0 90H1280M0 180H1280" stroke="#6a5a4a" stroke-width="14" opacity=".8"/><path d="M0 90H1280M0 180H1280" stroke="#a89878" stroke-width="5" opacity=".7"/>
   <g opacity=".5">${[[120, 140, 70, 14, 1], [1150, 160, 56, 12, -1]].map(([x, y, r, n, d]) => citGear(x, y, r, n, ['#8a6a40', '#6a4a28', '#3a2418'], 90, d, {noShine:true})).join('')}</g>
   <rect x="270" y="320" width="880" height="12" fill="#5a4a3a" stroke="${O}" stroke-width="3"/>${hooks}
   <rect x="60" y="150" width="190" height="400" rx="14" fill="url(#shBr)" stroke="${O}" stroke-width="5"/><rect x="78" y="168" width="154" height="170" rx="8" fill="#2a1a22" stroke="${O}" stroke-width="4"/>
   <ellipse cx="124" cy="226" rx="17" ry="20" fill="#fff4c8" stroke="${O}" stroke-width="3"/><ellipse cx="186" cy="226" rx="17" ry="20" fill="#fff4c8" stroke="${O}" stroke-width="3"/>
   <circle cx="127" cy="230" r="8" fill="#1c1014"><animate attributeName="cx" values="127;121;127;133;127" dur="6s" repeatCount="indefinite"/></circle><circle cx="189" cy="230" r="8" fill="#1c1014"><animate attributeName="cx" values="189;183;189;195;189" dur="6s" repeatCount="indefinite"/></circle>
   <rect x="128" y="282" width="52" height="9" rx="4" fill="#0a0608" stroke="#f0c070" stroke-width="2"/><path d="M104 196q20 -14 40 0M166 196q20 -14 40 0" stroke="#1c1014" stroke-width="4" fill="none" stroke-linecap="round"/>
   <rect x="86" y="360" width="138" height="70" rx="6" fill="#3a2a30" stroke="${O}" stroke-width="3"/><rect x="100" y="452" width="110" height="68" rx="6" fill="#1a1014" stroke="${O}" stroke-width="3"/>
   ${[0, 1, 2].map(i => `<circle cx="${112 + i * 40}" cy="395" r="9" fill="#e0a845" stroke="${O}" stroke-width="2.5"/>`).join('')}
   <circle cx="640" cy="260" r="330" fill="url(#shCl)"/><rect y="640" width="1280" height="80" fill="#140c10"/><path d="M0 640H1280" stroke="#c8903a" stroke-opacity=".4" stroke-width="3"/>
   ${citSteam(1100, 640, 3, 1, 5, '#cbb8b0')}</svg>`;
};
const SHOPBG = () => (typeof S !== 'undefined' && S.biome === 'citadel') ? SHOPBG_CITADEL() : SHOPBG_BASE();
