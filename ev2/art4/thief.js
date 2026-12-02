/* === Thief (Rogue, intern thief) – ENTWURF 02.12., nicht eingehängt ===
   Kapuzendieb: dunkelbrauner, zerrissener Mantel, Stoffmaske über Nase/Mund (nur die Augen sichtbar), großer geflickter Beutesack über der rechten Schulter,
   kleine Messinglaterne am Gürtel, Münze in der linken Hand.
   Gold-Aura: je 50 Gold des Helden (h.gold) kreist eine Münze mehr um die Hüfte (max. 10 bei 500 Gold, passend zum Passiv „Greed“).
   Idle: Atmen, Saum weht, Laterne pendelt, Sack wippt. Ruhe-Moment: schnippt die Münze hoch, fängt sie, rückt den Sack zurecht.
   Tod: Körper sackt ein und versinkt als Schatten im Boden, Laterne fällt und verlischt, Beutesack kippt um und Münzen rollen heraus (bleiben liegen). */
(() => {
const {sv, lg, shadow} = A3, OL = '#120c0a', HL = '#a08a78';
const defs = lg('thCoat', '#5a4a40', '#1c1614') + lg('thHood', '#55463c', '#1a1412') + lg('thJerk', '#7a5638', '#2e1e14') + lg('thLeg', '#3c3436', '#141012') +
  lg('thLeath', '#8a6444', '#33231a') + lg('thBoot', '#4a3a30', '#16100c') + lg('thGlove', '#4a3a32', '#1a1310') + lg('thMask', '#34302e', '#100e0e') +
  lg('thSack', '#c8a46a', '#7a5630') + lg('thSackD', '#a8844e', '#5a3e20') + lg('thRope', '#b08a50', '#5e4422') + lg('thBrass', '#f0c860', '#7a5418') +
  lg('thSkin', '#3a2418', '#d9a47e') +
  `<linearGradient id="thGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff0a8"/><stop offset=".45" stop-color="#f2c14a"/><stop offset="1" stop-color="#a8700e"/></linearGradient>
  <radialGradient id="thGlass" cx=".5" cy=".55" r=".6"><stop offset="0" stop-color="#fff2c0"/><stop offset=".5" stop-color="#ffc85a"/><stop offset="1" stop-color="#c8741a"/></radialGradient>
  <radialGradient id="thHalo"><stop offset="0" stop-color="#ffc45a" stop-opacity=".32"/><stop offset="1" stop-color="#ffc45a" stop-opacity="0"/></radialGradient>
  <radialGradient id="thVoid" cx=".5" cy=".4" r=".65"><stop offset="0" stop-color="#1a1210"/><stop offset="1" stop-color="#2c2220"/></radialGradient>
  <clipPath id="thOrbF" clipPathUnits="userSpaceOnUse"><rect x="-20" y="108" width="170" height="60"/></clipPath>`;
/* ---- Beutesack (hinter dem Körper, über der rechten Schulter) ---- */
const sack = `<g class="th-sackw"><g class="th-sack">
  <path d="M78 86 Q71 72 75 57 Q81 42 96 41 Q112 42 114 60 Q116 80 106 94 Q97 102 87 98 Q80 94 78 86Z" fill="url(#thSack)" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>
  <path d="M110 66 Q112 84 104 93 Q96 100 88 97 Q100 94 106 84 Q110 76 110 66Z" fill="#6a4824" opacity=".55"/>
  <path d="M84 52 Q90 46 98 46" stroke="#e8cc94" stroke-width="1" fill="none" opacity=".45" stroke-linecap="round"/>
  <path d="M104 50 Q109 62 107 78 M88 64 Q94 72 92 86 M98 84 Q103 90 101 96" stroke="#6a4a26" stroke-width="1.1" fill="none" stroke-linecap="round"/>
  <path d="M94 56 L105 58 L103.6 69 L92.6 67Z" fill="url(#thSackD)" stroke="${OL}" stroke-width="1.2" stroke-linejoin="round"/>
  <path d="M95 57.4 l1 1.4 M98 58 l.8 1.4 M101 58.4 l.8 1.4 M104 59 l.6 1.4 M93.8 66 l1 -1.2 M97 66.6 l1 -1.2 M100.2 67.2 l1 -1.2" stroke="#3a2812" stroke-width=".7"/>
  <path d="M106 86.6 Q109 85 110.4 88 Q108 91 105.4 89.6Z" fill="#2a1c10" stroke="${OL}" stroke-width=".8"/>
  <circle cx="107.8" cy="88" r="1.5" fill="url(#thGold)" stroke="#4a2c06" stroke-width=".5"/>
</g></g>`;
/* Sackhals mit Kordel vorn an der Schulter (gehört zum Sack, fällt mit ihm) */
const neck = `<g class="th-neckw"><g class="th-neck">
  <path d="M72 86 Q75 80 81 81 Q84 84 82 89 Q78 93 73 92 Q70 90 72 86Z" fill="url(#thSack)" stroke="${OL}" stroke-width="1.6" stroke-linejoin="round"/>
  <path d="M74.4 84.6 Q70.6 79.6 72.6 75.4 Q75 78.4 76.6 76.4 Q78 79 80.2 77.6 Q81 81.4 79.4 84.6Z" fill="url(#thSack)" stroke="${OL}" stroke-width="1.4" stroke-linejoin="round"/>
  <path d="M74.6 82.6 Q74 80 74.4 78.4 M77.2 82.4 Q77.4 80.4 78.4 79.4" stroke="#6a4a26" stroke-width=".8" fill="none" stroke-linecap="round"/>
  <path d="M75.4 84 Q79 85.4 81.6 84" stroke="${OL}" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M75.4 84 Q79 85.4 81.6 84" stroke="url(#thRope)" stroke-width="1.6" fill="none" stroke-linecap="round"/>
</g></g>`;
/* ---- Mantel hinten, zerrissen ---- */
const hem = (x0, x1, y, n) => { let s = ''; for(let i = 1; i <= n; i++){ const x = x0 + (x1 - x0) * i / n, xm = x0 + (x1 - x0) * (i - .5) / n; s += ` L${xm.toFixed(1)} ${y - 5 - (i % 3) * 2} L${x.toFixed(1)} ${y + (i % 2 ? 1 : 4)}`; } return s; };
const coatB = `<g class="th-coatB"><path d="M46 84 Q34 110 27 147${hem(27, 97, 148, 9)} Q90 110 78 84Z" fill="url(#thCoat)" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>
  <path d="M37 112 Q33 128 30 142 M87 112 Q91 128 94 142" stroke="${HL}" stroke-width="1" fill="none" opacity=".3"/>
  <path d="M33 132 L36 128 L35.4 134Z M90 128 L92.6 133 L89.6 131.4Z" fill="#0e0a09"/></g>`;
const leg = (x, bx) => `<path d="M${x} 118 H${x + 8} L${x + 8.4} 146 H${x - .4}Z" fill="url(#thLeg)" stroke="${OL}" stroke-width="1.5" stroke-linejoin="round"/>
  <path d="M${bx} 138 H${bx + 10} V151 Q${bx + 15} 152 ${bx + 16} 157 H${bx - 1} Q${bx - 2} 148 ${bx} 146Z" fill="url(#thBoot)" stroke="${OL}" stroke-width="1.5" stroke-linejoin="round"/>
  <path d="M${bx - .2} 140.4 L${bx + 10.2} 142 M${bx - .2} 143.6 L${bx + 10.2} 145.2 M${bx - .2} 146.8 L${bx + 10.2} 148.4" stroke="#6a5444" stroke-width="1.1"/>
  <path d="M${bx + 1.4} 150 V154" stroke="${HL}" stroke-width=".8" opacity=".4"/>`;
const legs = `<g class="th-legs">${leg(53.6, 52.2)}${leg(62.4, 62.2)}</g>`;
/* ---- Rumpf: Lederwams, Schrägriemen mit Wurfmesser, Gürtel mit Geldbeutel ---- */
const torso = `<g class="th-torso">
  <path d="M49 84 Q62 80 75 84 L76.4 118 Q62 121 47.6 118Z" fill="url(#thJerk)" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>
  <path d="M62 86 V114" stroke="#2a1a10" stroke-width="1"/><path d="M58.6 90 h-2 M58.6 96 h-2 M58.6 102 h-2 M58.6 108 h-2 M65.4 90 h2 M65.4 96 h2 M65.4 102 h2 M65.4 108 h2" stroke="#c09870" stroke-width=".7" opacity=".7"/>
  <path d="M52 87 Q56 84.6 60 84.4" stroke="#c09870" stroke-width=".9" fill="none" opacity=".4" stroke-linecap="round"/>
  <path d="M51 88 L74 112" stroke="${OL}" stroke-width="4.6" stroke-linecap="round"/><path d="M51 88 L74 112" stroke="url(#thLeath)" stroke-width="3" stroke-linecap="butt"/>
  <g transform="rotate(44 60 97)"><rect x="57.6" y="94.4" width="5" height="5.6" rx=".8" fill="#2a1c14" stroke="${OL}" stroke-width=".9"/><path d="M60.1 94.4 L60.1 89.6 L61.2 88 L62.3 89.6 L62.3 94.4" fill="#cdd4e0" stroke="${OL}" stroke-width=".8" stroke-linejoin="round" transform="translate(-1.1 0)"/></g>
  <path d="M47.4 114.6 H76.6 L76.8 120.6 H47.2Z" fill="#2a1c14" stroke="${OL}" stroke-width="1.3"/><path d="M48.4 115.8 H75.6" stroke="#8a6a50" stroke-width=".7"/>
  <rect x="59.6" y="115.2" width="5" height="5" rx=".8" fill="none" stroke="${OL}" stroke-width="2"/><rect x="59.6" y="115.2" width="5" height="5" rx=".8" fill="none" stroke="url(#thBrass)" stroke-width="1"/>
  <g class="th-purse"><path d="M68 119 Q66.4 124 67.6 127.4 Q71 129.6 74.6 127.4 Q75.8 124 74 119Z" fill="url(#thLeath)" stroke="${OL}" stroke-width="1.2" stroke-linejoin="round"/>
  <path d="M67.8 120.6 Q71 122 74.2 120.6" stroke="${OL}" stroke-width="1" fill="none"/><circle cx="71" cy="124.6" r="1.1" fill="url(#thGold)" stroke="#4a2c06" stroke-width=".4"/></g>
</g>`;
/* ---- Mantel vorn: zwei offene, zerrissene Bahnen ---- */
const coatF = `<g class="th-coatF">
  <path d="M48.4 84 Q45 104 46 118 Q45 130 38 144 L42 141.4 L44.2 147 L47.4 142 L50.4 145.4 L52.4 137 Q54 126 54 120 Q53.4 100 52.4 86Z" fill="url(#thCoat)" stroke="${OL}" stroke-width="1.8" stroke-linejoin="round"/>
  <path d="M51.2 92 Q52 110 51 134" stroke="${HL}" stroke-width=".9" fill="none" opacity=".35"/>
  <path d="M75.6 84 Q79 104 78 118 Q79 130 86 144 L82 141.4 L79.8 147 L76.6 142 L73.6 145.4 L71.6 137 Q70 126 70 120 Q70.6 100 71.6 86Z" fill="url(#thCoat)" stroke="${OL}" stroke-width="1.8" stroke-linejoin="round"/>
  <path d="M72.8 92 Q72 110 73 134" stroke="${HL}" stroke-width=".8" fill="none" opacity=".25"/><path d="M76 128 L78.6 124.6 L78.2 130Z" fill="#0e0a09"/>
</g>`;
/* ---- Laterne am Gürtel links (pendelt, Drehpunkt Haken 49/118) ---- */
const lantern = `<g class="th-lantw"><g class="th-lant">
  <ellipse cx="47" cy="130" rx="11" ry="11" fill="url(#thHalo)" class="th-halo"/>
  <path d="M49 118 Q47.6 120 47 122.4" stroke="${OL}" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M49 118 Q47.6 120 47 122.4" stroke="url(#thBrass)" stroke-width=".9" fill="none" stroke-linecap="round"/>
  <path d="M43.4 124 H50.6 L49.6 122.4 H44.4Z" fill="url(#thBrass)" stroke="${OL}" stroke-width="1" stroke-linejoin="round"/>
  <rect x="43.2" y="124" width="7.6" height="8.6" rx="1" fill="url(#thGlass)" stroke="${OL}" stroke-width="1.2" class="th-glass"/>
  <path d="M47 125.4 Q48.6 127.6 47.6 129.6 Q47 130.6 46.4 129.6 Q45.4 127.6 47 125.4Z" fill="#fff6d8" opacity=".85" class="th-flame"/>
  <path d="M45.7 124 V132.6 M48.3 124 V132.6" stroke="#6a4a14" stroke-width=".7"/>
  <path d="M42.8 132.6 H51.2 L50.4 134.6 H43.6Z" fill="url(#thBrass)" stroke="${OL}" stroke-width="1" stroke-linejoin="round"/>
</g></g>`;
/* ---- Arme ---- */
const sleeve = (d, w = 10.5) => `<path d="${d}" stroke="${OL}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="url(#thCoat)" stroke-width="${w - 3.1}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
const glove = (x, y) => `<circle cx="${x}" cy="${y}" r="4.8" fill="url(#thGlove)" stroke="${OL}" stroke-width="1.3"/><path d="M${x - 2.6} ${y - 2.2} Q${x - .6} ${y - 3.8} ${x + 2} ${y - 3.2}" stroke="${HL}" stroke-width=".8" fill="none" opacity=".45"/>`;
const bracer = (x0, y0, x1, y1) => `<path d="M${x0} ${y0} L${x1} ${y1}" stroke="${OL}" stroke-width="9.6" stroke-linecap="butt"/><path d="M${x0} ${y0} L${x1} ${y1}" stroke="url(#thLeath)" stroke-width="7.2" stroke-linecap="butt"/>`;
/* links: hängt locker, Münze zwischen den Fingern */
const armL = `<g class="th-armLw"><g class="th-armL">${sleeve('M50 87 Q44 96 41 109')}
  <path d="M47.6 89 Q44 95 42.4 101" stroke="${HL}" stroke-width=".9" fill="none" opacity=".4"/>${bracer(42.6, 101.4, 41.2, 108.2)}
  ${glove(40, 113.5)}<path d="M36.4 114.4 Q40 116.4 43.6 114.4" stroke="${OL}" stroke-width=".8" fill="none"/>
  <g class="th-fcoin"><ellipse cx="42.6" cy="110.2" rx="3.2" ry="3.2" fill="url(#thGold)" stroke="#4a2c06" stroke-width=".8"/><ellipse cx="42.6" cy="110.2" rx="1.5" ry="1.5" fill="none" stroke="#a8700e" stroke-width=".5"/></g>
</g></g>`;
/* rechts: angewinkelt, hält den Sackhals an der Schulter */
const armR = `<g class="th-armRw"><g class="th-armR">${sleeve('M74 87 Q84 94 85 104 Q84 96 78 89')}
  <path d="M77 88.4 Q82 92 83.6 98" stroke="${HL}" stroke-width=".8" fill="none" opacity=".3"/>${glove(77.6, 88.6)}
  <path d="M74.6 87 Q77.6 85.6 80.6 87" stroke="${OL}" stroke-width=".8" fill="none"/></g></g>`;
/* ---- Schulterumhang der Kapuze ---- */
const cape = `<g class="th-cape"><path d="M46 79 Q39 86 39 97 L42.4 94 L44.6 99 L48 94.4 L51 98.6 Q56 92 62 91 Q68 92 73 98.6 L76 94.4 L79.4 99 L81.6 94 L85 97 Q85 86 78 79 Q62 86 46 79Z" fill="url(#thHood)" stroke="${OL}" stroke-width="1.8" stroke-linejoin="round"/>
  <path d="M44 84 Q41.4 88 41.4 93" stroke="${HL}" stroke-width=".9" fill="none" opacity=".4" stroke-linecap="round"/><path d="M52 88 Q57 86 62 86.4" stroke="#2a201c" stroke-width="1" fill="none"/></g>`;
/* ---- Kopf: Kapuze, schattiges Gesicht mit Augen, Stoffmaske über Nase und Mund ---- */
const head = `<g class="th-headw"><g class="th-head">
  <g class="th-hood"><path d="M41 70 Q38 46 51 34 Q57 28 64 24 Q68 29 73 34 Q86 46 83 70 Q82 80 76 86 Q62 90 48 86 Q42 80 41 70Z" fill="url(#thHood)" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>
  <path d="M45.4 58 Q45 43 56 33.6" stroke="#8a7464" stroke-width="1" fill="none" stroke-linecap="round" opacity=".4"/>
  <path d="M63.6 26 Q65 34 62.6 43" stroke="#2a201c" stroke-width="1.1" fill="none"/><path d="M45 76 Q50 84 58 86.4 M79 76 Q74 84 66 86.4" stroke="#2a201c" stroke-width="1" fill="none"/>
  <path d="M48.4 66 Q48 48 62 45 Q76 48 75.6 66 Q75 79 62 82 Q49 79 48.4 66Z" fill="url(#thVoid)" stroke="#2e2420" stroke-width="1.3"/></g>
  <path d="M50.6 66 Q50.6 50 62 48.6 Q73.4 50 73.4 66Z" fill="url(#thSkin)"/>
  <g class="th-eyes"><path d="M53.4 60.4 Q57 57.8 60.4 60 Q57 61.8 53.4 60.4Z" fill="#f4e6d0"/><path d="M63.6 60 Q67 57.8 70.6 60.4 Q67 61.8 63.6 60Z" fill="#f4e6d0"/>
    <circle cx="57.4" cy="60" r="1.45" fill="#3a2410"/><circle cx="66.8" cy="60" r="1.45" fill="#3a2410"/><circle cx="57.8" cy="59.5" r=".45" fill="#fff"/><circle cx="67.2" cy="59.5" r=".45" fill="#fff"/></g>
  <path class="th-brows" d="M52.6 56.4 Q56.6 55.4 60.4 57.4 M63.6 57.4 Q67.4 55.4 71.4 56.4" stroke="#2a1810" stroke-width="1.5" fill="none" stroke-linecap="round"/>
  <path d="M49.6 63.6 Q62 60.4 74.4 63.6 L75 70 Q73 79.6 62 82 Q51 79.6 49 70Z" fill="url(#thMask)" stroke="${OL}" stroke-width="1.3" stroke-linejoin="round"/>
  <path d="M51 64.6 Q62 62 73 64.6" stroke="#5a524c" stroke-width=".8" fill="none" opacity=".6"/><path d="M55 70 Q58 74 57 78 M69 70 Q66 74 67 78 M62 66 Q63 72 62 80" stroke="#050404" stroke-width=".8" fill="none" opacity=".8"/>
</g></g>`;
/* ---- Gold-Aura: Bahn um die Hüfte, Mittelpunkt 62/108; Ebene hinten (hinter dem Körper) und vorn (nur untere Hälfte, clip) ---- */
const body = `${shadow(38)}<g class="th-orbB"></g>
<g class="th-body"><g class="th-fig">${sack}${coatB}${legs}${torso}${coatF}${lantern}${armL}${cape}${head}${armR}${neck}</g></g>
<g class="th-orbF" clip-path="url(#thOrbF)"></g>`;
SPEC_ART.thief = sv(body, defs); try { SPEC_ART_BASE.thief = SPEC_ART.thief; } catch(e){}
try { ART_ANIM.thief = ''; } catch(e){}

/* ---- Gold-Aura: Münzen nach Gold des Helden (1 je 50 Gold, max 10 bei 500) ---- */
const TH_ORB = {cx:62, cy:108, rx:47, ry:8.5, dur:7};
const thCoin = (i, n) => { const b = -(TH_ORB.dur * i / n).toFixed(2), sp = (0.9 + (i % 3) * .17).toFixed(2), {cx, cy, rx, ry} = TH_ORB, bob = (i % 2 ? 2.2 : -2.2);
  return `<g><animateMotion dur="${TH_ORB.dur}s" begin="${b}s" repeatCount="indefinite" path="M${cx + rx} ${cy} A${rx} ${ry} 0 1 1 ${cx - rx} ${cy} A${rx} ${ry} 0 1 1 ${cx + rx} ${cy}"/>
    <g><animateTransform attributeName="transform" type="translate" values="0 0;0 ${bob};0 0" dur="${(2.6 + i * .23).toFixed(2)}s" repeatCount="indefinite"/>
    <g><animateTransform attributeName="transform" type="scale" values="1 1;.2 1;1 1;.2 1;1 1" dur="${sp * 2}s" begin="${b}s" repeatCount="indefinite"/>
    <circle r="3.7" fill="#f2c14a" stroke="#5a3606" stroke-width=".9"/><path d="M-3 1.6 A3.3 3.3 0 0 0 3 1.6 A4 4 0 0 1 -3 1.6Z" fill="#b8801a"/><circle r="2.1" fill="none" stroke="#c08a1c" stroke-width=".6"/><circle cx="-1.3" cy="-1.4" r=".7" fill="#fff6c8" opacity=".5"/></g></g></g>`; };
const thTier = h => Math.max(0, Math.min(10, Math.floor((+(h && h.gold) || 0) / 50)));
function thSyncCoins(h){
  const svg = h && h.el && h.el.querySelector('.sprite > svg'); if(!svg) return;
  const B = svg.querySelector('.th-orbB'), F = svg.querySelector('.th-orbF'); if(!B || !F) return;
  const n = h.dead ? 0 : thTier(h); if(svg._thN === n) return; svg._thN = n;
  let s = ''; for(let i = 0; i < n; i++) s += thCoin(i, n);
  B.innerHTML = s; F.innerHTML = s; F.style.opacity = B.style.opacity = '';
  if(n){ const a = [{opacity:0}, {opacity:1}]; B.animate(a, 500); F.animate(a, 500); }
}
/* alte Gold-Aura (große leuchtende CSS-Münzen + Goldsack am Boden) entfällt: das Modell zeigt das Gold selbst */
try { goldFx = function(u){ const fx = u && u.el && u.el.querySelector('.sprite .goldfx'); if(fx) fx.remove(); }; } catch(e){}
window.thSyncCoins = thSyncCoins; window.thTier = thTier;
try { const _uu = updateUnit; updateUnit = function(u){ const r = _uu.apply(this, arguments); try { if(u && u.spec === 'thief') thSyncCoins(u); } catch(e){} return r; }; } catch(e){}
setInterval(() => { try { if(S && S.heroes) Object.values(S.heroes).forEach(h => h && h.spec === 'thief' && thSyncCoins(h)); } catch(e){} }, 400);
})();

/* ---------- Ruhe-Moment: schnippt die Münze hoch (sie dreht sich in der Luft), der Blick folgt ihr, fängt sie und rückt danach den Sack auf der Schulter zurecht ---------- */
IDLE.thief = function(h){
  const arm = a3Q(h, '.th-armL'), coin = a3Q(h, '.th-fcoin'), hd = a3Q(h, '.th-head'), ey = a3Q(h, '.th-eyes'); if(!arm || !coin) return null;
  const D = 3000, k = (o, v) => Object.assign(v, {offset:o});
  /* Arm: kurz ausholen (Hand nach außen/oben), schnippen, still halten, fangen (leicht nachgeben) */
  a3An(arm, 50, 87, [k(0, {transform:'none'}), k(.1, {transform:'rotate(14deg)'}), k(.16, {transform:'rotate(16deg)'}), k(.2, {transform:'rotate(-3deg)'}), k(.26, {transform:'none'}),
    k(.56, {transform:'rotate(6deg)'}), k(.62, {transform:'rotate(8deg)'}), k(.67, {transform:'rotate(2deg)'}), k(.74, {transform:'none'}), k(1, {transform:'none'})], D);
  /* Münze: Flugbahn relativ zur Hand (Arm steht beim Abflug/Fang auf ~0/8°), dreht sich um die Querachse */
  const T0 = .2, T1 = .62;
  const fr = []; for(let i = 0; i <= 40; i++){ const t = i / 40, u = (t - T0) / (T1 - T0);
    if(u <= 0 || u >= 1){ fr.push({offset:t, transform:'none'}); continue; }
    const y = -46 * 4 * u * (1 - u), x = -13 * Math.sin(Math.PI * u), sy = Math.cos(u * Math.PI * 5);
    fr.push({offset:t, transform:`translate(${x.toFixed(2)}px,${y.toFixed(2)}px) scale(1,${(Math.abs(sy) < .2 ? .2 * Math.sign(sy || 1) : sy).toFixed(3)})`}); }
  a3An(coin, 42.6, 110.2, fr, {duration:D, easing:'linear'});
  /* Kopf und Augen folgen der Münze */
  a3An(hd, 62, 86, [k(0, {transform:'none'}), k(.2, {transform:'none'}), k(.38, {transform:'rotate(-4deg)'}), k(.5, {transform:'rotate(-4deg)'}), k(.66, {transform:'rotate(-1deg)'}), k(.8, {transform:'none'}), k(1, {transform:'none'})], D);
  if(ey) ey.animate([k(0, {transform:'none'}), k(.22, {transform:'none'}), k(.38, {transform:'translate(-.8px,-1px)'}), k(.5, {transform:'translate(-.8px,-1px)'}), k(.64, {transform:'translate(-.6px,.5px)'}), k(.8, {transform:'none'}), k(1, {transform:'none'})], {duration:D, easing:'ease-in-out'});
  /* Sack zurechtrücken: Schulter hebt sich, Sack hüpft kurz hoch und setzt sich mit kleinem Nachwippen */
  const hitch = [k(0, {transform:'none'}), k(.74, {transform:'none'}), k(.82, {transform:'translate(-.6px,-3.4px) rotate(-2deg)'}), k(.89, {transform:'translate(.2px,.8px) rotate(.6deg)'}), k(.94, {transform:'translate(0,-.4px)'}), k(1, {transform:'none'})];
  for(const s of ['.th-sack', '.th-neck', '.th-armR']) a3An(a3Q(h, s), 80, 90, hitch, D);
  return 'rustle'; };

/* ---------- Tod: Körper sackt ein und versinkt als Schatten im Boden; Laterne fällt und verlischt; Beutesack fällt, kippt um, Münzen rollen heraus und bleiben liegen ---------- */
DEATH_STYLE.thief = 'a3thief';
{ const rnd = (i, k) => ((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1 + 1) % 1;
  /* Schattenlache unter dem Helden: wächst, während der Körper versinkt, und zieht sich dann zusammen */
  const [px, py] = a3P(62, 156);
  const pool = `<ellipse cx="${px}" cy="${py}" rx="4" ry="2" fill="#07050a" opacity="0" style="filter:blur(1px)">${a3Smil('opacity', '0;.9;.9;0', 2.4, .3, ' keyTimes="0;.25;.7;1"')}${a3Smil('rx', '6;30;30;8', 2.4, .3, ' keyTimes="0;.3;.7;1"')}${a3Smil('ry', '2;6;6;1.6', 2.4, .3, ' keyTimes="0;.3;.7;1"')}</ellipse>`;
  /* Schattenfetzen steigen nur flach aus der Lache (bleiben unten, nichts überlappt HUD) */
  let wisps = ''; for(let i = 0; i < 12; i++){ const [x, y] = a3P(40 + rnd(i, 1) * 44, 150 - rnd(i, 2) * 30), b = .5 + rnd(i, 3) * .9, r = 3 + rnd(i, 4) * 4;
    wisps += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="${i % 3 ? '#0e0a0c' : '#2a2026'}" opacity="0" style="filter:blur(1.2px)">${a3Smil('opacity', '0;.8;0', 1, b)}${a3Smil('r', `${(r * .6).toFixed(1)};${(r * 1.6).toFixed(1)}`, 1, b)}${a3SmilT('translate', `0 0;${((rnd(i, 5) - .5) * 14).toFixed(0)} ${(-8 - rnd(i, 6) * 10).toFixed(0)}`, 1, b)}</circle>`; }
  /* Münzen rollen aus der Sacköffnung (Sack liegt links, Öffnung bei ~70/150) und bleiben liegen */
  const [mx, my] = a3P(70, 152), T = 1.25;
  const coin = (dx, dd, b, flat) => { const ex = mx + dx, ey = my + 3 + flat * 2.4;
    return `<g opacity="0">${a3Smil('opacity', '0;1', .05, b)}${a3SmilT('translate', `${mx} ${my};${(mx + dx * .55).toFixed(1)} ${(my - 3).toFixed(1)};${ex.toFixed(1)} ${ey.toFixed(1)}`, dd, b, ' keyTimes="0;.35;1" calcMode="spline" keySplines=".2 .6 .4 1;.3 0 .4 1"')}
      <ellipse rx="1.7" ry="3" fill="url(#thdGold)" stroke="#4a2c06" stroke-width=".7">${a3Smil('rx', `1.7;1.7;1.1;3`, dd + .35, b, ' keyTimes="0;.7;.85;1"')}${a3Smil('ry', `3;3;3;1.3`, dd + .35, b, ' keyTimes="0;.7;.85;1"')}</ellipse></g>`; };
  const coins = [[-26, .9, T, 0], [-15, .7, T + .08, 1], [-6, .5, T + .16, 0], [10, .65, T + .1, 1], [22, .9, T + .22, 0], [-34, 1.05, T + .3, 1], [3, .4, T + .32, 0], [30, 1.05, T + .4, 1]]
    .map(([dx, dd, b, f]) => coin(dx, dd, b, f)).join('');
  /* Laternen-Aufschlag: kleiner Funkenhauch, dann aus */
  const [lx, ly] = a3P(40, 152);
  const sparks = [[-1, 1], [1, .8], [.3, 1.3]].map(([s, kk], i) => `<circle cx="${lx}" cy="${ly}" r=".9" fill="#ffd27a" opacity="0">${a3Smil('opacity', '0;.9;0', .45, .86 + i * .03)}${a3SmilT('translate', `0 0;${(s * 6 * kk).toFixed(0)} ${(-7 * kk).toFixed(0)}`, .45, .86 + i * .03)}</circle>`).join('');
  DEATH_PROPS.a3thief = {b:pool, f:`<defs><linearGradient id="thdGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff0a8"/><stop offset=".45" stop-color="#f2c14a"/><stop offset="1" stop-color="#a8700e"/></linearGradient></defs>${wisps}${sparks}${coins}`};
}
