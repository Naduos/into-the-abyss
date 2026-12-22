/* 08.12.: Debuff-Audit (Regel 12) – fehlende Debuff-Animationen (DBF_FX) + Farben (DBF_COL) + eigene Klaenge.
   Nur Optik/Klang, keine Spiellogik. Liste und Pruefergebnis: tools/debuff_audit_2026-12-08.md.
   1) Neue DBF_FX fuer Debuffs ohne eigene Animation: Shaken, Fearful, Taunted, Shutdown, Sigil, Sealed Veins, Pain Chain,
      Trapped, Unstable Portal, Tripped, Duel; Corrupted Mind nutzt die vorhandene Paralyze-Animation.
   2) Eigene, dezente Klaenge (keine hohen Toene, Pegel wie die uebrigen dbf-Klaenge) statt des Standard-Tons.
   3) Debuffs, die Gegner (oder Fallen/Events) auf Helden legen, zeigten bisher nur das hochspringende Statussymbol:
      jetzt spielt am Helden auch die DBF_FX-Animation + Klang (wie Bleed seit 07.12.). Klang je Debuff hoechstens alle 0,25 s
      (Flaechen-Debuffs auf 4 Helden klingen einmal). Bleed behaelt seine eigene Huelle. */
{
const DA_SVG = (body, w = 40, h = 48, sc = 1) => `<svg viewBox="${-w / 2} ${-h / 2} ${w} ${h}" width="${w * sc}" height="${h * sc}">${body}</svg>`;
const DA_GL = d => `<path d="${d}" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".45"/>`;   // sehr dezenter Glanz
const DA_POP = [{transform:'scale(.3)', opacity:0}, {transform:'scale(1.1)', opacity:1, offset:.3}, {transform:'scale(1)', opacity:1, offset:.7}, {transform:'scale(1.05)', opacity:0}];
const daIcon = (u, body, d, kf, dur, o = {}) => { try { AX.icon(u, DA_SVG(body, o.w, o.h, o.sc), kf || DA_POP, dur || 620, Object.assign({delay:d, z:27}, o)); } catch(x){} };
const daSp = (u, kf, dur, d) => { try { const sp = AX.sp(u); if(sp) sp.animate(kf, {duration:dur, delay:d, composite:'add'}); } catch(x){} };

Object.assign(DBF_COL, {shaken:DBF_COL.shaken || '#ff8a6a', fear:DBF_COL.fear || '#b89adf', taunted:'#ff4a3a', sgShut:'#ff5aa8', c3sigil:'#5ac8ff', c3sealed:'#7cd42a',
  c3chain:'#c8303a', c3trapped:'#c8a050', c3portal:'#a46aff', c3decoy:'#ffd040', c3duel:'#ffb03a', bwSilenced:'#aeb0c0', corruptedMind:DBF_COL.paralyze || '#c05ad8'});

/* Shaken: drei Erschuetterungslinien links/rechts, Figur zittert kurz, Schweisstropfen */
DBF_FX.shaken = (u, c, d) => {
  for(const s of [-1, 1]) daIcon(u, `<path d="M${s * 6} -12 Q${s * 12} -6 ${s * 6} 0 M${s * 12} -14 Q${s * 19} -6 ${s * 12} 2 M${s * 6} 4 Q${s * 12} 10 ${s * 6} 14" stroke="#2a0e08" stroke-width="5.4" fill="none" stroke-linecap="round"/>`
    + `<path d="M${s * 6} -12 Q${s * 12} -6 ${s * 6} 0 M${s * 12} -14 Q${s * 19} -6 ${s * 12} 2 M${s * 6} 4 Q${s * 12} 10 ${s * 6} 14" stroke="${c}" stroke-width="2.8" fill="none" stroke-linecap="round"/>`,
    d, [{transform:`translate(${-s * 6}px,0) scale(.6)`, opacity:0}, {transform:'translate(0,0) scale(1)', opacity:1, offset:.3}, {transform:`translate(${s * 4}px,0) scale(1)`, opacity:1, offset:.65}, {transform:`translate(${s * 8}px,0) scale(.9)`, opacity:0}], 560, {dx:s * 32, dy:-8, sc:1.25});
  daSp(u, [{transform:'rotate(0)'}, {transform:'rotate(-3deg)'}, {transform:'rotate(3deg)'}, {transform:'rotate(-2deg)'}, {transform:'rotate(0)'}], 380, d + 80);
  AX.sparks(u, ['#bfe6ff', '#fff'], 4, {at:'top', dy:14, dir:-Math.PI / 2, spread:2.2, dist:26, sz:4, shape:'drop', grav:50, delay:d + 160, dur:480}); };

/* Fearful: lila Schreckgeist steigt aus der Figur, Figur weicht zurueck und wird blass */
DBF_FX.fear = (u, c, d) => {
  daIcon(u, `<path d="M-12 14 V-4 A12 12 0 0 1 12 -4 V14 L8 10 L4 14 L0 10 L-4 14 L-8 10Z" fill="${c}" stroke="#1e0e30" stroke-width="2.6" stroke-linejoin="round"/>`
    + `<ellipse cx="-4.5" cy="-3" rx="2.4" ry="3.4" fill="#1e0e30"/><ellipse cx="4.5" cy="-3" rx="2.4" ry="3.4" fill="#1e0e30"/><ellipse cx="0" cy="5" rx="2.6" ry="3.2" fill="#1e0e30"/>${DA_GL('M-8 -8 Q-5 -13 0 -14')}`,
    d, [{transform:'translate(0,16px) scale(.5,.3)', opacity:0}, {transform:'translate(0,-4px) scale(1)', opacity:1, offset:.35}, {transform:'translate(3px,-14px) scale(1.02)', opacity:1, offset:.7}, {transform:'translate(6px,-26px) scale(.9)', opacity:0}], 700, {dy:-10});
  daSp(u, [{transform:'translateX(0) scale(1)', filter:'none'}, {transform:'translateX(5px) scale(.96)', filter:'saturate(.35) brightness(.8)', offset:.4}, {transform:'translateX(0) scale(1)', filter:'none'}], 640, d + 60);
  AX.sparks(u, [c, '#5a3a8a'], 6, {dir:-Math.PI / 2, spread:1.6, dist:36, sz:6, shape:'dust', delay:d + 120, dur:620}); };

/* Taunted: Zornesader (vier Boegen) springt oben seitlich auf, roter Blitz */
DBF_FX.taunted = (u, c, d) => {
  const arc = 'M-3 -10 Q-3 -3 -10 -3 M3 -10 Q3 -3 10 -3 M-3 10 Q-3 3 -10 3 M3 10 Q3 3 10 3';
  daIcon(u, `<path d="${arc}" stroke="#2a0606" stroke-width="7" fill="none" stroke-linecap="round"/><path d="${arc}" stroke="${c}" stroke-width="3.8" fill="none" stroke-linecap="round"/>${DA_GL('M-4.5 -9 Q-4.5 -5 -8 -4.5')}`,
    d, [{transform:'scale(.2) rotate(-20deg)', opacity:0}, {transform:'scale(1.25) rotate(4deg)', opacity:1, offset:.25}, {transform:'scale(.95) rotate(0)', opacity:1, offset:.45}, {transform:'scale(1.1)', opacity:1, offset:.6}, {transform:'scale(1)', opacity:0}], 640, {at:'top', dx:22, dy:12, w:32, h:32});
  AX.flash(u, c, {delay:d + 120, b:1.2}); };

/* Shutdown (Pop Idol): rosa Verbotsschild stempelt auf, Noten fallen herunter */
DBF_FX.sgShut = (u, c, d) => {
  daIcon(u, `<circle r="13" fill="#2a0a1a" opacity=".35"/><path d="M-5 5 V-6 L6 -9 V2" stroke="#2a0a1a" stroke-width="5" fill="none" stroke-linejoin="round"/><path d="M-5 5 V-6 L6 -9 V2" stroke="#ffe0f0" stroke-width="2.4" fill="none" stroke-linejoin="round"/>`
    + `<circle cx="-7.5" cy="5.5" r="3" fill="#ffe0f0" stroke="#2a0a1a" stroke-width="1.6"/><circle cx="3.5" cy="2.5" r="3" fill="#ffe0f0" stroke="#2a0a1a" stroke-width="1.6"/>`
    + `<circle r="14" fill="none" stroke="#2a0a1a" stroke-width="6.4"/><path d="M-10 -10 L10 10" stroke="#2a0a1a" stroke-width="6.4" stroke-linecap="round"/>`
    + `<circle r="14" fill="none" stroke="${c}" stroke-width="3.6"/><path d="M-10 -10 L10 10" stroke="${c}" stroke-width="3.6" stroke-linecap="round"/>${DA_GL('M-9 -9 Q-4 -13 2 -13')}`,
    d, [{transform:'scale(1.9)', opacity:0}, {transform:'scale(.92)', opacity:1, offset:.28}, {transform:'scale(1)', opacity:1, offset:.7}, {transform:'scale(1)', opacity:0}], 640, {dy:-14});
  AX.ring(u, c, 60, {dy:-14, delay:d + 170, dur:340});
  AX.sparks(u, [c, '#ffd0ea'], 5, {dy:-14, dir:Math.PI / 2, spread:1.8, dist:34, sz:5, shape:'glint', grav:40, delay:d + 220, dur:520}); };

/* Sigil (Runebinder): Runenkreis zeichnet sich flach am Boden, Glyphe steigt auf */
DBF_FX.c3sigil = (u, c, d) => {
  AX.ring(u, c, 84, {at:'feet', flat:true, delay:d, dur:560, s:1.3}); AX.ring(u, '#d8f4ff', 60, {at:'feet', flat:true, delay:d + 140, dur:520, s:1.2});
  daIcon(u, `<path d="M0 -14 L10 6 H-10Z M0 -14 V14 M-12 -2 H12" stroke="#081a2a" stroke-width="5.6" fill="none" stroke-linejoin="round" stroke-linecap="round"/>`
    + `<path d="M0 -14 L10 6 H-10Z M0 -14 V14 M-12 -2 H12" stroke="${c}" stroke-width="2.8" fill="none" stroke-linejoin="round" stroke-linecap="round"/>${DA_GL('M-2 -9 L-6 -1')}`,
    d + 120, [{transform:'translate(0,18px) scale(.6)', opacity:0}, {transform:'translate(0,0) scale(1)', opacity:1, offset:.4}, {transform:'translate(0,-6px) scale(1)', opacity:1, offset:.7}, {transform:'translate(0,-12px) scale(.9)', opacity:0}], 620);
  AX.sparks(u, [c, '#e8fbff'], 6, {at:'feet', dir:-Math.PI / 2, spread:1, dist:50, sz:4, shape:'glint', delay:d + 200, dur:520}); };

/* Sealed Veins: gruenes Siegel stempelt auf, Giftblase wird eingeschlossen */
DBF_FX.c3sealed = (u, c, d) => {
  daIcon(u, `<path d="M0 -15 L4 -11 L10 -12 L11 -6 L15 -2 L12 3 L13 9 L7 11 L3 15 L-2 12 L-8 14 L-10 8 L-15 4 L-12 -2 L-14 -8 L-8 -10 L-5 -15 L0 -12Z" fill="#3a7a1a" stroke="#0e2406" stroke-width="2.4" stroke-linejoin="round"/>`
    + `<circle r="7.5" fill="${c}" stroke="#0e2406" stroke-width="1.8"/><path d="M0 -4.5 Q3.5 0 3.5 1.8 A3.5 3.5 0 0 1 -3.5 1.8 Q-3.5 0 0 -4.5Z" fill="#0e2406"/>${DA_GL('M-9 -8 Q-5 -12 0 -12')}`,
    d, [{transform:'scale(1.8) rotate(-25deg)', opacity:0}, {transform:'scale(.9) rotate(0)', opacity:1, offset:.28}, {transform:'scale(1) rotate(0)', opacity:1, offset:.72}, {transform:'scale(1)', opacity:0}], 640);
  AX.ring(u, c, 56, {delay:d + 170, dur:360});
  AX.sparks(u, [c, '#d8ff9a'], 6, {dist:34, sz:5, shape:'bubble', delay:d + 220, dur:460}); };

/* Pain Chain: zwei Kettenglieder schliessen sich (Aufdecken von der Mitte), Metallsplitter */
DBF_FX.c3chain = (u, c, d) => {
  const lk = '<rect x="-15" y="-6" width="16" height="12" rx="6" transform="rotate(-20)"/><rect x="-1" y="-6" width="16" height="12" rx="6" transform="rotate(-20)"/>';
  daIcon(u, `<g fill="none" stroke="#1a0606" stroke-width="7">${lk}</g><g fill="none" stroke="#9a9aa8" stroke-width="4">${lk}</g><g fill="none" stroke="${c}" stroke-width="1.8" opacity=".85">${lk}</g>${DA_GL('M-12 -6 Q-8 -9 -4 -9')}`,
    d, [{transform:'scale(1.4) rotate(-14deg)', clipPath:'inset(0 50% 0 50%)', opacity:1}, {transform:'scale(1) rotate(0)', clipPath:'inset(0 0 0 0)', opacity:1, offset:.4}, {transform:'scale(1)', clipPath:'inset(0 0 0 0)', opacity:1, offset:.75}, {transform:'scale(.95)', clipPath:'inset(0 0 0 0)', opacity:0}], 640, {dy:-4});
  AX.flash(u, c, {delay:d + 230, b:1.2});
  AX.sparks(u, ['#d8d8e0', c], 6, {dist:34, sz:4, shape:'shard', spin:5, grav:30, delay:d + 240, dur:420}); };

/* Trapped: Fallen-Zahnbuegel schnappen an den Fuessen zu */
DBF_FX.c3trapped = (u, c, d) => {
  for(const s of [-1, 1]) daIcon(u, `<path d="M-16 0 Q0 ${s * 10} 16 0 L12 ${-s * 5} L8 0 L4 ${-s * 5} L0 0 L-4 ${-s * 5} L-8 0 L-12 ${-s * 5}Z" fill="${c}" stroke="#2a1a06" stroke-width="2.2" stroke-linejoin="round"/>`,
    d, [{transform:`translate(0,${s * 14}px) scaleY(.7)`, opacity:0}, {transform:`translate(0,${s * 10}px)`, opacity:1, offset:.3}, {transform:`translate(0,${s * 2}px)`, opacity:1, offset:.45}, {transform:`translate(0,${s * 2}px)`, opacity:1, offset:.75}, {transform:`translate(0,${s * 2}px)`, opacity:0}], 600, {at:'feet', dy:-12, w:36, h:24, sc:1.3});
  AX.sparks(u, ['#fff3c0', c], 6, {at:'feet', dy:-12, dir:-Math.PI / 2, spread:2.6, dist:30, sz:4, shape:'glint', delay:d + 270, dur:380});
  daSp(u, [{transform:'translateY(0)'}, {transform:'translateY(3px)', offset:.3}, {transform:'translateY(0)'}], 300, d + 260); };

/* Unstable Portal: violette Spirale dreht sich ueber dem Ziel auf und zu, Funken werden eingesogen */
DBF_FX.c3portal = (u, c, d) => {
  daIcon(u, `<ellipse rx="16" ry="9" fill="#1a0a30" stroke="#0a0418" stroke-width="2.4"/><ellipse rx="16" ry="9" fill="none" stroke="${c}" stroke-width="3.4"/>`
    + `<path d="M-9 0 Q-6 -6 0 -5 Q7 -4 6 1 Q4 5 -1 3" stroke="#e0c8ff" stroke-width="2" fill="none" stroke-linecap="round"/>${DA_GL('M-11 -5 Q-4 -9 4 -8.6')}`,
    d, [{transform:'scale(0,.2) rotate(0)', opacity:0}, {transform:'scale(1,1) rotate(160deg)', opacity:1, offset:.35}, {transform:'scale(1.05,1) rotate(300deg)', opacity:1, offset:.7}, {transform:'scale(0,.2) rotate(420deg)', opacity:0}], 700, {dy:-12, w:40, h:28});
  AX.sparks(u, [c, '#e0c8ff'], 7, {dy:-12, dist:40, sz:4, shape:'glint', grav:-80, delay:d + 120, dur:460}); };

/* Tripped: drei kleine Sterne kreisen ueber dem Kopf, Figur kippt kurz */
DBF_FX.c3decoy = (u, c, d) => {
  const star = '<path d="M0 -6 L1.8 -1.8 L6 -1.6 L2.8 1.2 L3.8 5.6 L0 3.2 L-3.8 5.6 L-2.8 1.2 L-6 -1.6 L-1.8 -1.8Z"/>';
  for(let i = 0; i < 3; i++){ const a0 = i * 120;
    daIcon(u, `<g fill="${c}" stroke="#3a2a06" stroke-width="1.6" stroke-linejoin="round">${star}</g>`, d + i * 40,
      [0, .3, .65, 1].map((f, j) => ({transform:`rotate(${a0 + f * 300}deg) translate(15px) rotate(${-(a0 + f * 300)}deg) scale(${j === 0 || j === 3 ? .4 : 1}, ${j === 0 || j === 3 ? .4 : 1})`, opacity:j === 0 || j === 3 ? 0 : 1, offset:f})),
      720, {at:'top', dy:6, w:16, h:16}); }
  daSp(u, [{transform:'rotate(0)'}, {transform:'rotate(-5deg)', offset:.35}, {transform:'rotate(0)'}], 420, d + 40); };

/* Duel: zwei Klingen schwingen herein und kreuzen sich ueber dem Ziel, Funke am Kreuzpunkt */
DBF_FX.c3duel = (u, c, d) => {
  const blade = '<path d="M0 -17 L2.4 -13 V6 H-2.4 V-13Z" fill="#e8eef8" stroke="#1a1a24" stroke-width="1.8" stroke-linejoin="round"/><path d="M-6 6 H6" stroke="#1a1a24" stroke-width="5" stroke-linecap="round"/>'
    + `<path d="M-6 6 H6" stroke="${c}" stroke-width="2.6" stroke-linecap="round"/><path d="M0 7 V13" stroke="#5a3010" stroke-width="3.6" stroke-linecap="round"/>`;
  for(const s of [-1, 1]) daIcon(u, blade, d, [{transform:`rotate(${s * 80}deg)`, opacity:0}, {transform:`rotate(${s * 28}deg)`, opacity:1, offset:.3}, {transform:`rotate(${s * 34}deg)`, opacity:1, offset:.7}, {transform:`rotate(${s * 34}deg)`, opacity:0}], 600, {dy:-18, origin:'50% 78%', w:20, h:40, sc:1.45});
  AX.burst(u, c, 40, {dy:-30, delay:d + 180, dur:260, n:6});
  AX.sparks(u, ['#fff3c0', c], 5, {dy:-30, dist:30, sz:4, shape:'glint', delay:d + 190, dur:360}); };

/* Silenced (Bell Warden): graue Glocke schwingt, verstummt (Schwingung erlischt) und eine daempfende graue Welle zieht ueber die Figur */
DBF_FX.bwSilenced = (u, c, d) => {
  const bell = `<path d="M0 -15 Q11 -13 12 2 L16 11 H-16 L-12 2 Q-11 -13 0 -15Z" fill="#8a8a98" stroke="#1a1a24" stroke-width="2.4" stroke-linejoin="round"/><circle cy="14" r="3.2" fill="#6a6a78" stroke="#1a1a24" stroke-width="1.6"/>${DA_GL('M-8 -8 Q-4 -12 1 -12')}`
    + `<path d="M-15 -14 L15 16" stroke="#1a0606" stroke-width="6" stroke-linecap="round"/><path d="M-15 -14 L15 16" stroke="#d83a3a" stroke-width="3.2" stroke-linecap="round"/>`;
  daIcon(u, bell, d, [{transform:'scale(.5) rotate(-18deg)', opacity:0}, {transform:'scale(1.1) rotate(14deg)', opacity:1, offset:.2}, {transform:'scale(1) rotate(-9deg)', opacity:1, offset:.38}, {transform:'scale(1) rotate(4deg)', opacity:1, offset:.55}, {transform:'scale(1) rotate(0)', opacity:1, offset:.75}, {transform:'scale(.9)', opacity:0}], 820);
  AX.ring(u, c, 84, {delay:d + 60, dur:560}); AX.ring(u, '#6a6a78', 54, {delay:d + 220, dur:520});
  AX.sparks(u, [c, '#d8d8e8'], 8, {dist:40, sz:9, shape:'dust', grav:-20, delay:d + 160, dur:600});
  daSp(u, [{filter:'brightness(1)'}, {filter:'brightness(.7)', offset:.4}, {filter:'brightness(1)'}], 520, d + 120); };

/* Corrupted Mind = dieselbe Szene wie Paralyze (dbfIcon zeigt dafuer schon das Mind-Symbol) */
if(DBF_FX.paralyze && !DBF_FX.corruptedMind) DBF_FX.corruptedMind = DBF_FX.paralyze;

/* ---------- Klaenge: kurz, tief bis mittel, leise (Pegel wie dbf in SFX_DB_K) ---------- */
var daAud = () => { try { const A = AUDIO.state; return A && A.ctx && A.g && A.g.sfx ? A : null; } catch(e){ return null; } };
function daSfx(k){
  const A = daAud(); if(!A) return; const c = A.ctx, t = c.currentTime + .01, out = A.g.sfx;
  const env = (t0, a, pk, dec) => { const g = c.createGain(); g.gain.setValueAtTime(.0001, t0); g.gain.linearRampToValueAtTime(pk, t0 + a); g.gain.exponentialRampToValueAtTime(.0001, t0 + a + dec); return g; };
  const lpf = f => { const x = c.createBiquadFilter(); x.type = 'lowpass'; x.frequency.value = f; x.connect(out); return x; };
  const tone = (f, dur, type, pk, at = 0, f2, lp = 2400) => { const o = c.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t + at); if(f2) o.frequency.exponentialRampToValueAtTime(f2, t + at + dur);
    const g = env(t + at, .004, pk, dur); o.connect(g); g.connect(lpf(lp)); o.start(t + at); o.stop(t + at + dur + .1); };
  const noise = (dur, type, f, q, pk, at = 0, f2) => { const n = Math.max(1, Math.floor(c.sampleRate * (dur + .05))), b = c.createBuffer(1, n, c.sampleRate), dd = b.getChannelData(0);
    for(let i = 0; i < n; i++) dd[i] = Math.random() * 2 - 1; const s = c.createBufferSource(); s.buffer = b; const x = c.createBiquadFilter(); x.type = type; x.frequency.setValueAtTime(f, t + at); if(f2) x.frequency.exponentialRampToValueAtTime(f2, t + at + dur); x.Q.value = q;
    const g = env(t + at, .005, pk, dur); s.connect(x); x.connect(g); g.connect(out); s.start(t + at); s.stop(t + at + dur + .05); };
  switch(k){
    case 'shaken': tone(150, .16, 'sine', .16, 0, 95); for(let i = 0; i < 3; i++) noise(.035, 'bandpass', 900 + i * 120, 3, .09, .05 + i * .07); break;       // Rumms + Klappern
    case 'fear': tone(392, .5, 'triangle', .06, 0, 300); tone(466, .5, 'triangle', .04, .03, 349); noise(.5, 'lowpass', 500, .7, .05, 0, 240); break;         // fallender Moll-Zweiklang + Hauch
    case 'taunted': tone(150, .14, 'sawtooth', .07, 0, 120, 700); tone(170, .16, 'sawtooth', .06, .13, 130, 700); break;                                     // zweifaches Knurren
    case 'sgShut': tone(587, .22, 'sine', .07, 0, 196); noise(.1, 'lowpass', 420, .8, .12, .02); tone(98, .14, 'sine', .1, .02, 70); break;                 // Ton bricht ab + dumpfer Klick
    case 'c3sigil': tone(98, .5, 'sine', .1); tone(392, .45, 'triangle', .04, .04); tone(587, .4, 'triangle', .03, .1); break;                               // Runen-Summen (Quinte)
    case 'c3sealed': tone(120, .18, 'sine', .16, 0, 60); noise(.12, 'bandpass', 700, 1.4, .1, .01); tone(262, .3, 'triangle', .04, .06); break;            // Siegel-Stempel
    case 'c3chain': for(let i = 0; i < 4; i++) noise(.04, 'bandpass', 1500 + i * 90, 6, .08, i * .055); tone(140, .14, 'sine', .1, .22, 80); break;          // Kettenklirren + Ruck
    case 'c3trapped': noise(.05, 'bandpass', 1200, 2, .16); tone(200, .14, 'sine', .14, 0, 90); tone(740, .18, 'triangle', .03, .01); break;                 // Zuschnappen
    case 'c3portal': noise(.5, 'bandpass', 400, 2.2, .1, 0, 1300); tone(220, .45, 'triangle', .04, .05, 440); break;                                          // Sog
    case 'c3decoy': tone(300, .1, 'sine', .12, 0, 180); [880, 784, 988].forEach((f, i) => tone(f, .1, 'triangle', .025, .1 + i * .08)); break;              // Plumps + kleine Sterne
    case 'bwSilenced': tone(523, .5, 'triangle', .07, 0, 330); tone(1046, .3, 'sine', .03, 0, 700); noise(.5, 'lowpass', 600, .8, .08, .05, 180); tone(110, .2, 'sine', .08, .3, 70); break;   // Glockenton verstummt (faellt, gedaempft) + dumpfer Schlag
    case 'c3duel': noise(.12, 'bandpass', 1800, 3, .1); tone(1046, .35, 'triangle', .03, 0, 1000, 1600); tone(784, .4, 'triangle', .03, .01, 770); break;    // Klingen kreuzen
  }
}
const DA_SND = new Set(['shaken', 'fear', 'taunted', 'sgShut', 'c3sigil', 'c3sealed', 'c3chain', 'c3trapped', 'c3portal', 'c3decoy', 'c3duel', 'bwSilenced']);
{ const _sfx = AUDIO.sfx; AUDIO.sfx = function(n, o){
    try { if(n === 'dbf' && o && o.k === 'corruptedMind') o = {...o, k:'paralyze'};
      if(n === 'dbf' && o && DA_SND.has(o.k)){ daSfx(o.k); return; } } catch(x){}
    return _sfx.call(this, n, o); }; }

/* ---------- 3) Debuffs auf Helden (von Gegnern, Fallen, Events): DBF_FX + Klang am Helden ---------- */
const DA_SKIP = new Set(['bleed']);   // eigene Huelle (hardart.js)
const daLast = new WeakMap(); var daSndT = {};   // var: auch im Taunted-Waechter unten (ausserhalb dieses Blocks) sichtbar
{ const _as = applyStatus; applyStatus = function(u, key, n){
    const before = u && u.status ? (u.status[key] || 0) : 0;
    const r = _as.apply(this, arguments);
    try {
      if(!PREVIEW && n > 0 && u && u.hero && !u.dead && u.el && u.el.isConnected && !S.dotTick && !(S.actor && S.actor.hero) && !DA_SKIP.has(key)
         && DEBUFF_SET.has(key) && DBF_FX[key] && (u.status[key] || 0) > before && !gxOff()){
        const now = performance.now(), m = daLast.get(u) || {}; if(now - (m[key] || 0) > 500){ m[key] = now; daLast.set(u, m);
          const c = DBF_COL[key] || '#d0507a';
          try { DBF_FX[key](u, c, 40); } catch(e){}
          if(now - (daSndT[key] || 0) > 250){ daSndT[key] = now; setTimeout(() => { try { AUDIO.sfx('dbf', {k:key}); } catch(e){} }, 40); } }
      }
    } catch(e){}
    return r; }; }
}

/* 20.12. (Nutzer): Wut-Ader DAUERHAFT ueber jedem Gegner, solange er Taunted ist – egal aus welcher Quelle (Taunt eines Helden,
   You Wanna Fight?, Fume Lure, Beef, Drunken Lure, Come at me …). Verallgemeinert die bestehende Dauer-Anzeige syncRage
   (bisher nur bei tauntHero()). Optik wie DBF_FX.taunted (dunkle Kontur), ruhiges CSS-Pulsieren, sanftes Ausblenden. Nur Optik. */
{ const RG_ARC = 'M-3 -10 Q-3 -3 -10 -3 M3 -10 Q3 -3 10 -3 M-3 10 Q-3 3 -10 3 M3 10 Q3 3 10 3';
  const RG_SVG = `<svg width="34" height="34" viewBox="-15 -15 30 30"><path d="${RG_ARC}" stroke="#2a0606" stroke-width="7" fill="none" stroke-linecap="round"/>`
    + `<path d="${RG_ARC}" stroke="#ff4a3a" stroke-width="3.8" fill="none" stroke-linecap="round"/><path d="M-4.5 -9 Q-4.5 -5 -8 -4.5" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".45"/></svg>`;
  const st = document.createElement('style');
  st.textContent = '.ragefx.loop.rg2{left:64%;top:12px;z-index:8;animation:rg2Pop .5s cubic-bezier(.3,1.6,.5,1) both,rg2Pulse 1.6s ease-in-out .5s infinite}'
    + '.ragefx.rg2>svg{display:block}'
    + '@keyframes rg2Pop{0%{transform:translate(-30%,6px) scale(.2) rotate(-20deg);opacity:0}100%{transform:translate(-30%,-6px) scale(1) rotate(0);opacity:1}}'
    + '@keyframes rg2Pulse{0%,100%{transform:translate(-30%,-6px) scale(1) rotate(0);opacity:1}45%{transform:translate(-30%,-8px) scale(1.12) rotate(4deg);opacity:.85}}';
  document.head.appendChild(st);
  const rgOn = u => { if(u.dead || !inCombat()) return false;
    if(u.hero){ const A = alive(); return !!(A[0] && A[0].status.etaunt && !A[0].status.intangible); }
    return (u.status && u.status.taunted > 0) || (!!tauntHero() && !c3DuelTaunter(u)); };
  syncRage = function(u){ if(PREVIEW || !u || !u.el) return;
    try { const sp = u.el.querySelector('.sprite') || u.el;
      sp.querySelectorAll('.ragefx.loop:not(.rg2)').forEach(e => e.remove());              // alte Dauer-Ader (ohne Kontur) ersetzen
      const r = sp.querySelector('.ragefx.rg2:not(.out)'), on = rgOn(u);
      if(on && !r){ const e = document.createElement('div'); e.className = 'ragefx loop rg2'; e.innerHTML = RG_SVG; sp.appendChild(e); }
      else if(!on && r){ r.classList.add('out'); const a = r.animate([{opacity:getComputedStyle(r).opacity}, {opacity:0}], {duration:320, easing:'ease-in', fill:'forwards'});
        a.onfinish = () => r.remove(); setTimeout(() => r.remove(), 600); } } catch(e){} };
  /* Einmal-Animation: bei Gegnern uebernimmt das Aufspringen der Dauer-Ader (kein doppeltes Symbol), roter Blitz bleibt */
  const _tfx = DBF_FX.taunted; DBF_FX.taunted = function(u, c, d){
    if(u && !u.hero && u.el){ try { AX.flash(u, c, {delay:(d || 0) + 120, b:1.2}); syncRage(u); } catch(e){} return; }
    return _tfx.apply(this, arguments); }; }


/* 20.12. (Nutzer): Taunted-Animation IMMER, wenn ein Gegner den Debuff neu bekommt – auch wenn Karten ihn direkt setzen
   (Fume Lure, You Wanna Fight?, Beef …, ohne applyStatus). Waechter in updateUnit: Uebergang 0 -> >0, keine Doppel-Animation (600 ms). Nur Optik. */
{ const tSeen = new WeakMap(), tFx = new WeakMap();
  const _fx = DBF_FX.taunted; DBF_FX.taunted = function(u){ try { tFx.set(u, performance.now()); } catch(e){} return _fx.apply(this, arguments); };
  const _uu = updateUnit; updateUnit = function(u){
    const r = _uu.apply(this, arguments);
    try { if(u && !u.hero && u.status){ const on = (u.status.taunted || 0) > 0, was = !!tSeen.get(u); tSeen.set(u, on);
        if(on && !was && !PREVIEW && !u.dead && u.el && u.el.isConnected && !gxOff() && performance.now() - (tFx.get(u) || 0) > 600){
          try { DBF_FX.taunted(u, DBF_COL.taunted || '#ff4a3a', 40); } catch(e){}
          const now = performance.now(); if(now - (daSndT.taunted || 0) > 250){ daSndT.taunted = now; setTimeout(() => { try { AUDIO.sfx('dbf', {k:'taunted'}); } catch(e){} }, 40); } } } } catch(e){}
    return r; }; }
