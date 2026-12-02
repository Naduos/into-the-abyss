/* === Drunk Kung Fu Master (Schwarz/Weiß/Rot, V-Form, 02.12.): Figur, Ruhe-Moment (Trinken + Hicks), Tod (Blasen, Kalebasse rollt) – nutzt art4/brawl_base.js (B4, b4All) === */
/* ======================= Drunk Kung Fu Master (Schwarz/Weiß/Rot) ======================= */
const B4_DM = (() => {
const {OL, SO, SK, SKD, SKH, f1, limb, limb2} = B4, {sv, lg, shadow} = A3;
const SKF = '#f0c2a0', SKFD = '#c98e6a';
const defs = lg('dmPant', '#3a3a42', '#0e0e12') + lg('dmWh', '#ffffff', '#cfd2da') + lg('dmRed', '#e8323a', '#8a0c14') + lg('dmHair', '#3a3440', '#0c0a10') + lg('dmSk', '#f4caa6', '#d29a74') +
  `<radialGradient id="dmGo" cx=".36" cy=".3" r=".85"><stop offset="0" stop-color="#ff6a5a"/><stop offset=".5" stop-color="#c81a24"/><stop offset="1" stop-color="#5a060c"/></radialGradient>`;
/* Kalebasse (roter Lack, schwarze Schnur, weiße Quaste), Mitte = Griffpunkt */
/* Körperform: V-Form (breite Schultern, schmale Taille), enge Kung-Fu-Hose */
const SHR = [79.6, 67.4], ELR = [94, 74], HR = [102, 57];
const AL = ['M44.6 68 Q35 75 31 90', [44.6, 68], [35, 79], 'M42 69.4 Q36.4 74.6 33.4 83'];
const RHL = 'M81.6 66 L92 71';
const pants = `<path d="M48.6 100 Q41 113 40.4 128 Q39.4 140 41.4 150 L58.4 150 Q59 136 62 122 Q65 136 65.6 150 L82.6 150 Q84.6 140 83.6 128 Q83 113 75.4 100Z" fill="url(#dmPant)" stroke="${OL}" stroke-width="2.2" stroke-linejoin="round"/>
  <path d="M47.6 114 Q51.6 126 49.4 145 M76.4 114 Q72.4 126 74.6 145" stroke="#55555f" stroke-width="1.3" fill="none" stroke-linecap="round"/><path d="M62 122 Q61 136 61.6 148" stroke="${OL}" stroke-width="1.1" fill="none"/>
  <path d="M41 145.6 H58.6 L58.4 151 H41.2Z M65.4 145.6 H83 L82.8 151 H65.6Z" fill="url(#dmWh)" stroke="${OL}" stroke-width="1.5" stroke-linejoin="round"/>
  <path d="M44 106 Q41.4 118 41.6 130" stroke="#6a6a76" stroke-width="1" fill="none" opacity=".5"/>`;
const feet = `<path d="M42.4 151 Q40 157 44 157.6 H57 Q58.4 155 57.4 151Z M66.6 151 Q65.6 155 67 157.6 H80 Q84 157 81.6 151Z" fill="${SKF}" stroke="${SO}" stroke-width="1.6" stroke-linejoin="round"/>
  <path d="M48 154.6 V157 M51.6 154.6 V157 M72.4 154.6 V157 M76 154.6 V157" stroke="${SKFD}" stroke-width=".8"/>`;
const sash = `<path d="M48.4 96.6 H75.6 L76.6 105.4 H47.4Z" fill="url(#dmRed)" stroke="${OL}" stroke-width="1.8" stroke-linejoin="round"/><path d="M48.8 98.8 H75.2" stroke="#ff8a80" stroke-width=".8" opacity=".45"/>
  <g class="dm-sashEnd" style="transform-origin:74px 102.4px"><path d="M70.4 102.4 Q75.4 111.4 73.4 123.4 L78 122.4 Q80.4 111.4 75 102.4Z M74 102.4 Q81.4 108.4 82.8 119.4 L86.4 117 Q83.4 107.4 77 101.4Z" fill="url(#dmRed)" stroke="${OL}" stroke-width="1.5" stroke-linejoin="round"/></g>
  <ellipse cx="74" cy="101.4" rx="3.6" ry="3" fill="#b0141c" stroke="${OL}" stroke-width="1.4"/>`;
const torso = `<path d="M42.6 65.4 Q62 59.4 81.4 65.4 Q84 71 80.4 82 Q77.2 90 75.8 98 H48.2 Q46.8 90 43.6 82 Q40 71 42.6 65.4Z" fill="url(#dmSk)" stroke="${SO}" stroke-width="2" stroke-linejoin="round"/>
  <path d="M42.4 70 Q62 65.6 81.6 70 Q81.4 78 79.4 85 Q62 81.4 44.6 85 Q42.6 78 42.4 70Z" fill="url(#dmWh)" stroke="${OL}" stroke-width="1.6" stroke-linejoin="round"/>
  <path d="M42.8 74.6 Q62 70.6 81.2 74.6 M43.6 79.8 Q62 75.8 80.4 79.8 M55.6 70.8 L59.6 84 M68.4 70.4 L64.4 83" stroke="#a8acb8" stroke-width="1" fill="none"/>
  <path d="M51.4 88 Q53.6 92 52.6 96 M72.6 88 Q70.4 92 71.4 96" stroke="${SKD}" stroke-width="1.1" fill="none" stroke-linecap="round" opacity=".8"/>
  <path d="M59.4 92 Q62 94.2 64.6 92" stroke="${SKD}" stroke-width="1.3" fill="none" stroke-linecap="round"/><path d="M48 66.4 Q53 64.8 58 65.4" stroke="#fff" stroke-width="1" fill="none" opacity=".4" stroke-linecap="round"/>`;
const gourd = `<g class="dm-gourd"><path d="M0 -15.4 Q4.2 -15.4 4 -11 Q8.8 -9 8.4 -3.4 Q8 1 4.6 2.4 Q10 5 10 11 Q9.6 18.6 0 19 Q-9.6 18.6 -10 11 Q-10 5 -4.6 2.4 Q-8 1 -8.4 -3.4 Q-8.8 -9 -4 -11 Q-4.2 -15.4 0 -15.4Z" fill="url(#dmGo)" stroke="${OL}" stroke-width="1.8" stroke-linejoin="round"/>
  <path d="M-3 -18.6 H3 V-15 H-3Z" fill="#6a4a32" stroke="${OL}" stroke-width="1.2"/><path d="M-5 2.2 Q0 4.2 5 2.2" stroke="${OL}" stroke-width="2.6" fill="none"/><path d="M-5 2.2 Q0 4.2 5 2.2" stroke="#2a2a30" stroke-width="1.2" fill="none"/>
  <path d="M4.6 3 Q9 7 7.4 12.6" stroke="#f4f4f8" stroke-width="1.2" fill="none" stroke-linecap="round"/><path d="M7.4 12.6 l-1.4 4.2 M7.4 12.6 l.4 4.4 M7.4 12.6 l2 3.8" stroke="#f4f4f8" stroke-width=".9" stroke-linecap="round"/>
  <path d="M-5.4 -6.4 Q-5 -9.4 -2.4 -10.4 M-6.6 8.4 Q-6 5.4 -3 4.8" stroke="#ffb4ac" stroke-width="1" fill="none" stroke-linecap="round" opacity=".45"/></g>`;




const dmL = limb2(AL[0], 8.6, SKF, SO, AL[1], AL[2], AL[3]);
const armLU = `<g class="dm-armL">${dmL.under}</g>`;
const armL = `<g class="dm-armL">${dmL.over}<path d="M27.8 86 L35.4 88.6 L34.4 92.4 L26.8 89.8Z" fill="url(#dmWh)" stroke="${OL}" stroke-width="1.2"/>
  <circle cx="30" cy="93.6" r="5" fill="${SKF}" stroke="${SO}" stroke-width="1.6"/><path d="M27 92.6 Q30 94.6 33 92.4" stroke="${SKFD}" stroke-width=".9" fill="none"/></g>`;
const dmR = limb2(`M${SHR} L${ELR}`.replace(/,/g, ' '), 8.6, SKF, SO, SHR, ELR, RHL), armRUp = dmR.over;
const armRU = `<g class="dm-armR"><g class="dm-armRi">${dmR.under}</g></g>`;
const armRFore = `${limb(`M${ELR} L${HR}`.replace(/,/g, ' '), 8, SKF, SO)}<path d="M95.4 66.4 L101.2 69.6 L99.4 73 L93.6 69.8Z" fill="url(#dmWh)" stroke="${OL}" stroke-width="1.2"/>`;
const hand = `<circle cx="${HR[0]}" cy="${HR[1]}" r="4.8" fill="${SKF}" stroke="${SO}" stroke-width="1.6"/>`;
const armR = `<g class="dm-armR"><g class="dm-armRi">${armRUp}<g class="dm-foreR">${armRFore}</g></g></g>`;
/* Kalebasse getrennt vom Arm (gleiche Drehpunkte), damit sie beim Tod frei fallen kann */
const gourdW = `<g class="dm-gW"><g class="dm-gS"><g class="dm-gE"><g class="dm-gT"><g transform="translate(${HR[0] + 1} ${HR[1] - 3}) rotate(-24)">${gourd}</g></g></g></g></g>`;
const handW = `<g class="dm-hW"><g class="dm-hS"><g class="dm-hE">${hand}<path d="M98.6 56 Q102 58.6 105.4 56" stroke="${SKFD}" stroke-width=".9" fill="none"/></g></g></g>`;
const hairBack = `<path d="M47 46 Q44 30 54 25 Q62 21.4 70 25 Q80 30 77 46 Q75 52 72 54 L52 54 Q49 52 47 46Z" fill="url(#dmHair)" stroke="${OL}" stroke-width="1.8" stroke-linejoin="round"/>`;
const face = `<ellipse cx="62" cy="44.6" rx="13.6" ry="15.4" fill="url(#dmSk)" stroke="${SO}" stroke-width="2"/>
  <g class="dm-eyes"><path d="M53.6 45 Q57 42 60.4 45 M63.6 45 Q67 42 70.4 45" stroke="${OL}" stroke-width="2" fill="none" stroke-linecap="round"/></g>
  <ellipse cx="54" cy="50.4" rx="3.4" ry="1.9" fill="#ff7a7a" opacity=".55"/><ellipse cx="70" cy="50.4" rx="3.4" ry="1.9" fill="#ff7a7a" opacity=".55"/>
  <path class="dm-mouth" d="M58.4 53.6 Q62 56.8 65.6 53.6" stroke="#9a2a30" stroke-width="1.9" fill="none" stroke-linecap="round"/>`;
const hairFront = `<path d="M48.4 44 Q47.4 31 57 28.6 Q62 27.6 67 28.6 Q76.6 31 75.6 44 Q73 36.4 66 35 Q63.4 38.6 58 38.4 Q61 35.6 60.6 34 Q52.6 36.4 48.4 44Z" fill="url(#dmHair)" stroke="${OL}" stroke-width="1.6" stroke-linejoin="round"/>
  <path d="M55 31.4 Q60 29.6 65 30.4" stroke="#8a8494" stroke-width="1" fill="none" opacity=".5" stroke-linecap="round"/>
  <ellipse cx="62" cy="19.6" rx="9.6" ry="7.8" fill="url(#dmHair)" stroke="${OL}" stroke-width="1.8"/><path d="M56.4 17 Q62 13.6 67.6 17" stroke="#7a7486" stroke-width="1" fill="none" opacity=".5"/>
  <path d="M53 14.6 L70.4 22.6 M55.4 23.6 L69 13.4" stroke="${OL}" stroke-width="2.6" stroke-linecap="round"/><path d="M53 14.6 L70.4 22.6 M55.4 23.6 L69 13.4" stroke="#ececf2" stroke-width="1.2" stroke-linecap="round"/><circle cx="53" cy="14.6" r="1.3" fill="#c8141c" stroke="${OL}" stroke-width=".7"/><circle cx="69" cy="13.4" r="1.3" fill="#c8141c" stroke="${OL}" stroke-width=".7"/>`;
const ribbon = `<g class="dm-rib"><g class="dm-ribIn"><path d="M53.4 24.6 Q47 22 44.6 26 Q47.4 30 53.6 27.4Z M53.4 24.6 Q48 30.6 49.6 36.4 L53.4 33 Q52.6 29.4 54.6 27Z" fill="url(#dmRed)" stroke="${OL}" stroke-width="1.3" stroke-linejoin="round"/><circle cx="54" cy="25.8" r="2" fill="#b0141c" stroke="${OL}" stroke-width="1.1"/></g></g>`;
const neck = `<path d="M57 56 H67 V66 Q62 67.4 57 66Z" fill="${SKF}"/><path d="M57 56 V65 M67 56 V65" stroke="${SO}" stroke-width="1.6"/>`;
const bubbles = `<g class="dm-bub" fill="#fff6e6" stroke="#8a7a6a" stroke-width=".5">${[[108, 38, 2.2, 0], [113, 33, 1.6, 1.3], [104, 30, 1.3, 2.4]].map(([x, y, r, b]) => `<circle cx="${x}" cy="${y}" r="${r}" opacity="0"><animate attributeName="opacity" values="0;.75;0" dur="3.6s" begin="${b}s" repeatCount="indefinite"/><animate attributeName="cy" values="${y};${y - 16}" dur="3.6s" begin="${b}s" repeatCount="indefinite"/></circle>`).join('')}</g>`;
const body = `${shadow(40)}<g class="dm-sw"><g class="dm-body"><g class="dm-legs">${pants}${feet}</g>${armLU}${armRU}<g class="dm-tor">${torso}${sash}</g>${armL}
  <g class="dm-headW"><g class="dm-head">${hairBack}${neck}${face}${hairFront}</g></g>${armR}</g>${ribbon}${gourdW}${handW}${bubbles}</g>`;
return {svg:sv(body, defs), SHR, ELR, HR}; })();
SPEC_ART.drunkmaster = B4_DM.svg; try { SPEC_ART_BASE.drunkmaster = B4_DM.svg; } catch(e){}

/* Ruhe-Moment Drunk Master: hebt die Kalebasse an den Mund, Kopf in den Nacken, kleiner Schluck – dann ein Hickser (kleiner Hüpfer, Blase) */
IDLE.drunkmaster = function(h){
  /* Trinkbewegung ohne Drehen: für jede Pose wird die Gesamtneigung der Kalebasse (phi, Bild-Winkel) vorgegeben und die Hand so gesetzt,
     dass die Öffnung am Mund sitzt; Arm per IK, die Kalebasse kippt im Handgelenk nur um den Rest. Max. Neigung ~110°, alle Winkel monoton. */
  const {SHR, ELR, HR} = B4_DM, D = 2800, G0 = -24, rad = d => d * Math.PI / 180;
  const rot = ([x, y], a) => [x * Math.cos(rad(a)) - y * Math.sin(rad(a)), x * Math.sin(rad(a)) + y * Math.cos(rad(a))];
  const tip = (() => { const o = rot([0, -17.4], G0); return [1 + o[0], -3 + o[1]]; })();      // Öffnung relativ zum Griffpunkt (Ruhe)
  /* Pose = Hand-Ziel + Gesamtdrehung der Kalebassen-Gruppe (Arm + Handgelenk) */
  const P = (handT, turn) => { const [r1, r2] = handT ? B4.ik(SHR, ELR, HR, handT) : [0, 0]; return [r1, r2, turn - r1 - r2]; };
  const atMouth = (turn, M) => { const w = rot(tip, turn); return [M[0] - w[0], M[1] - w[1]]; };   // Hand so, dass die Öffnung bei M liegt
  const M = [64.6, 53.4];
  const lift = P([84, 55], -18);                       // Arm hebt, Kalebasse leicht geneigt
  const sip = P(atMouth(-66, M), -66);                 // Öffnung am Mund, ~90° geneigt (Ruhe -24 + -66)
  const glug = P(atMouth(-84, [M[0] - .4, M[1] - 1.2]), -84);   // Kopf im Nacken, ~110° geneigt
  const R = [[0, 0, 0, 0], [...lift, .16], [...sip, .3], [...glug, .42], [...glug, .5], [...sip, .58], [...lift, .7], [0, 0, 0, .84], [0, 0, 0, 1]];
  const kf = i => R.map(([a, b, c, o]) => ({transform:`rotate(${[a, b, c][i].toFixed(2)}deg)`, offset:o}));
  const E = {duration:D, easing:'linear'}, ease = 'cubic-bezier(.45,0,.55,1)';
  const kfE = i => kf(i).map((k, n, A) => n < A.length - 1 ? Object.assign(k, {easing:ease}) : k);
  for(const s of ['.dm-armR', '.dm-gS', '.dm-hS']) b4All(h, s, ...SHR, kfE(0), E);
  for(const s of ['.dm-foreR', '.dm-gE', '.dm-hE']) a3An(a3Q(h, s), ...ELR, kfE(1), E);
  a3An(a3Q(h, '.dm-gT'), ...HR, kfE(2), E);
  const hk = [{transform:'none'}, {transform:'none', offset:.16}, {transform:'rotate(-4deg)', offset:.3}, {transform:'rotate(-9deg)', offset:.42}, {transform:'rotate(-9deg)', offset:.5}, {transform:'rotate(-4deg)', offset:.58}, {transform:'none', offset:.72}, {transform:'translateY(-1.6px) rotate(3deg)', offset:.86}, {transform:'none', offset:.93}, {transform:'none'}];
  a3An(a3Q(h, '.dm-head'), 62, 60, hk, D); a3An(a3Q(h, '.dm-rib'), 62, 60, hk, D);
  a3An(a3Q(h, '.dm-sw'), 62, 157, [{transform:'none'}, {transform:'none', offset:.82}, {transform:'translateY(-3px) scaleY(1.01)', offset:.86}, {transform:'translateY(.6px) scaleY(.99)', offset:.91}, {transform:'none', offset:.96}, {transform:'none'}], D);
  a3Later(h, D * .85, () => { const g = a3Add(h, `<circle cx="74" cy="46" r="3" fill="#fff6e6" stroke="#8a7a6a" stroke-width=".7" opacity=".85"/>`); if(g){ g.style.transformBox = 'view-box'; g.style.transformOrigin = '74px 46px';
    g.animate([{transform:'translate(0,0) scale(.3)', opacity:0}, {transform:'translate(4px,-8px) scale(1)', opacity:.9, offset:.5}, {transform:'translate(6px,-14px) scale(1.4)', opacity:0}], {duration:700}); a3Kill(g, 720); } });
  return 'gulp'; };

DEATH_STYLE.drunkmaster = 'b4drunk';
{ const rnd = (i, k) => ((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1 + 1) % 1, f1 = B4.f1;
  /* Drunk Master: Blasen steigen von unten nach oben aus der Figur, am Ende eine einzelne Blase, die platzt; kleine Pfütze unter der Kalebasse */
  let bub = '';
  for(let i = 0; i < 24; i++){ const fy = 154 - rnd(i, 2) * 128, [x, y] = a3P(40 + rnd(i, 1) * 46, fy), b = .75 + (154 - fy) / 128 * .9 + rnd(i, 3) * .2, r = 1.2 + rnd(i, 5) * 2.2, d = 1 + rnd(i, 4) * .5;
    bub += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${i % 3 ? '#fff6ee' : '#ffd0c8'}" fill-opacity=".55" stroke="#ffffff" stroke-width=".6" opacity="0">${a3Smil('opacity', '0;.9;.7;0', d, b, ' keyTimes="0;.15;.7;1"')}${a3SmilT('translate', `0 0;${f1((rnd(i, 7) - .5) * 16)} ${f1(-22 - rnd(i, 8) * 26)}`, d, b, ' calcMode="spline" keySplines=".2 .6 .4 1"')}</circle>`; }
  const [px, py] = a3P(112, 157.4);
  const puddle = `<ellipse cx="${px}" cy="${py}" rx="0" ry="0" fill="#e8d8c8" opacity=".55" stroke="#8a6a5a" stroke-width=".6">${a3Smil('rx', '0;0;11', 1.6, 0, ' keyTimes="0;.72;1"')}${a3Smil('ry', '0;0;2.2', 1.6, 0, ' keyTimes="0;.72;1"')}</ellipse>`;
  const [lx, ly] = a3P(62, 30);
  const last = `<circle cx="${lx}" cy="${ly}" r="3.4" fill="#fff6ee" fill-opacity=".5" stroke="#fff" stroke-width=".8" opacity="0">${a3Smil('opacity', '0;.9;.9;0', 1.1, 2.1, ' keyTimes="0;.2;.85;1"')}${a3SmilT('translate', '0 0;0 -14', 1.1, 2.1)}${a3Smil('r', '3.4;3.8;6', 1.1, 2.1, ' keyTimes="0;.85;1"')}</circle>`;
  DEATH_PROPS.b4drunk = {b:puddle, f:bub + last};
}
