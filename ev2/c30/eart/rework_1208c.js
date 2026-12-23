/* === 08.12. Gegnerbilder-Rework Teil 2 (Fledermäuse, Beschwörungen; Geister seit 20.12. in ghosts_1220.js):
   Bat Matriarch, Blood Bat, Raised Bones (Necromancer), Shadow Imp (Malgrath).
   Jeder Gegner einzeln abschaltbar: Eintrag in REWORK_1208C auf 0 -> altes Bild. Stil wie Pebble Golem / Vampire Bat / Poacher
   (Regel 17b): dunkle Kontur, Schattenseite, weiche Verläufe, sehr dezenter Glanz (Regel 1b), Nase mittig zwischen den Augen.
   Fledermäuse: Flughäute mit Fingerknochen, Fell, Ohren.
   Gruppen ewf/ewb/edp für enemyfx.js. Eingehängt in ev2/c30.py direkt nach rework_1208.js. */
const REWORK_1208C = {bones:1};
(() => {
const {OL, n, mix, lt, dk, lg, rg, defs, P, C, E, line, grp, limb} = EA2;
/* Glanz sehr dezent (Regel 1b) */
const hl = (d, op = .3, w = 1) => `<path d="${d}" stroke="#fff" stroke-width="${w}" fill="none" opacity="${n(op * .5)}" stroke-linecap="round"/>`;
const PF = (d, fill, op = 1) => `<path d="${d}" fill="${fill}" opacity="${op}"/>`;

/* ============================== Beschwörungen (EBA-Bilder, gleiche Maße) ============================== */
const glowG = (id, c, op = .8) => `<radialGradient id="${id}"><stop offset="0" stop-color="${c}" stop-opacity="${op}"/><stop offset=".45" stop-color="${c}" stop-opacity="${n(op * .45)}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`;
const glow = (cx, cy, r, id) => `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}" fill="url(#${id})"/>`;
const svgW = (w, h, body) => `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" overflow="visible">${body}</svg>`;
const uid = (name, st) => 'eb' + name + Object.entries(st || {}).map(([k, v]) => String(k)[0] + String(v)).join('').replace(/[^a-zA-Z0-9]/g, '');
const anc = (k, x, y) => `<circle class="ebaAnc" data-k="${k}" cx="${n(x)}" cy="${n(y)}" r=".6" fill="none"/>`;
const bone = (d, w, c) => limb(d, w, c);
const knob = (x, y, r, c) => C(x, y, r, c, 1.2);

/* Raised Bones (Necromancer): Skelettkrieger mit schartigem Rostschwert und zerschlagenem Rundschild, grünes Seelenfeuer
   in Augen und Brust (Verbindung zum Necromancer), Lumpen am Gürtel. Maße wie bisher (116×156, Anker 'bone'). */
const rwBones = (st = {}) => { const id = uid('rb2', st), BN = '#ece4cc', BS = '#c4b694', GR = '#7cff4a', GRl = '#d8ffb8';
  const d = defs(lg(id + 'b', '#fbf6e4', '#c8ba94', false) + lg(id + 'bs', '#d8ccae', '#a49470', false) + rg(id + 'sk', '#fffaec', '#c4b48e', .38, .3, .85)
    + glowG(id + 'gg', GR, .75) + lg(id + 'rs', '#c8bcae', '#6a5e50', false) + rg(id + 'sh', '#9a6a3a', '#4a2a10', .4, .35, .8) + lg(id + 'rg', '#4a3a52', '#221a2a'));
  const B = `url(#${id}b)`, BB = `url(#${id}bs)`;
  /* Hinterarm + Schild (ewb) */
  const shield = C(90, 98, 14, `url(#${id}sh)`, 2) + `<circle cx="90" cy="98" r="11.4" fill="none" stroke="#2a1606" stroke-width="1" opacity=".5"/>`
    + `<path d="M77 92 A14 14 0 0 1 97 85.6" fill="none" stroke="#8a8e98" stroke-width="2.6"/><path d="M77 92 A14 14 0 0 1 97 85.6" fill="none" stroke="#c8ccd4" stroke-width="1" opacity=".7"/>`
    + line('M82 89 L86 96 L84 104 M96 104 L93 110', '#2a1406', 1.3, .85) + C(90, 98, 4, '#8a8e98', 1.3) + C(89.2, 97.2, 1.2, '#d8dce4', 0)
    + PF('M100 94 L104 98 L100 103 L103.6 106 A14 14 0 0 0 104 96Z', '#2a1406', .6) + [[81, 103], [99, 89], [95, 108]].map(([x, y]) => C(x, y, 1.1, '#c8c0a8', .8)).join('');
  const backArm = bone('M69 64 L78 80', 3.4, BB) + bone('M78 80 L86 92', 3, BB) + knob(78, 80, 2.6, BS) + knob(69, 64, 3.2, BS);
  /* Beine, Becken, Lumpen */
  const legs = bone('M51 110 L47 128', 4.2, B) + bone('M47 128 L45 144', 3.8, B) + knob(47, 128, 3, BN)
    + bone('M65 110 L69 128', 4.2, BB) + bone('M69 128 L72 144', 3.8, BB) + knob(69, 128, 3, BS)
    + P('M36 149 Q37 143 45 143 L50 145 L49 149Z', B, 1.4) + P('M80 149 Q79 143 71 143 L67 145 L68 149Z', BB, 1.4) + line('M40 146 v2.6 M44 145.6 v3 M76 146 v2.6 M72 145.6 v3', '#8a7a5a', .9, .8);
  const rag = P('M44 104 Q58 100 72 104 L71 116 L66 112 L62 122 L58 113 L53 120 L50 112 L45 116Z', `url(#${id}rg)`, 1.6) + line('M44 105 Q58 101 72 105', '#6a4a2a', 2.4) + P('M55 102 H61 V107 H55Z', '#8a8e98', 1);
  const pelvis = P('M47 98 Q58 94 69 98 L67 107 Q58 110 49 107Z', B, 1.7) + E(53.4, 102.6, 2.2, 1.7, '#2a2016', 0) + E(62.6, 102.6, 2.2, 1.7, '#2a2016', 0);
  /* Wirbelsäule, Rippen, Brustbein, Seelenfeuer */
  const spine = [66, 73, 80, 87, 93].map(y => `<rect x="55" y="${y}" width="6" height="5" rx="1.8" fill="${BB}" stroke="${OL}" stroke-width="1.1"/>`).join('');
  const soul = glow(58, 80, 13, id + 'gg') + P('M58 74 Q62 78 60.6 83 Q59 86 58 86 Q55 85 55.4 81 Q56 78 58 74Z', GR, 1) + PF('M57.8 78 Q59.6 81 58.6 84 Q57 84 57 82 Q57 80 57.8 78Z', GRl, .9);
  const ribs = [[70, 15], [77, 16], [84, 14], [90, 11]].map(([y, w], i) => {
    const L = `M56 ${y} Q${58 - w} ${y - 4} ${58 - w - 1} ${y + 5}`, R = `M60 ${y} Q${58 + w} ${y - 4} ${58 + w + 1} ${y + 5}`;
    return `<path d="${L} ${R}" stroke="${OL}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="${L}" stroke="${BN}" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="${R}" stroke="${BS}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`; }).join('');
  const sternum = P('M55.6 67 H60.4 L60 86 Q58 88 56 86Z', B, 1.2);
  const clav = bone('M44 64 L72 64', 3.2, B) + knob(46, 64, 3.2, BN) + knob(70, 64, 3.2, BS);
  /* Schädel (edp): Hirnschale mit Riss, Wangenknochen, Augenhöhlen mit grünem Glimmen, Nasenhöhle mittig zwischen den Augen
     (oben auf Augenhöhe), Oberkiefer-Zähne, abgesetzter Unterkiefer */
  const skull = P('M42 40 Q40 18 58 17 Q76 18 74 40 Q74 48 70 51 L68 56 L48 56 L46 51 Q42 48 42 40Z', `url(#${id}sk)`, 2.2)
    + PF('M68 21 Q76 28 74 40 Q74 48 70 51 L68 56 L63 56 Q72 44 68 21Z', '#8a7a5a', .3)
    + line('M52 18.6 L55 24 L52.6 28 L56 31', '#6a5a40', 1.2, .8)
    + glow(50.6, 40, 8, id + 'gg') + glow(65.4, 40, 8, id + 'gg')
    + P('M44.6 38 Q46 32 52 33 Q56.4 35 56 40.4 Q55 45.6 50 45.4 Q45 44.6 44.6 38Z', '#14100a', 1.3) + P('M71.4 38 Q70 32 64 33 Q59.6 35 60 40.4 Q61 45.6 66 45.4 Q71 44.6 71.4 38Z', '#14100a', 1.3)
    + C(50.6, 40, 2.2, GR, 0) + C(65.4, 40, 2.2, GR, 0) + C(50, 39.4, .8, GRl, 0) + C(64.8, 39.4, .8, GRl, 0)
    + P('M58 40 L60.4 47 Q58 48.6 55.6 47Z', '#14100a', 1)
    + line('M44 46 Q47 50 52 49 M72 46 Q69 50 64 49', '#8a7a5a', 1.1, .6)
    + P('M48 52 H68 L67 56 H49Z', BN, 1.2) + line('M52 52 V56 M56 52 V56.4 M60 52 V56.4 M64 52 V56', '#6a5a40', 1)
    + P('M48 57.6 H68 L66 63 Q58 65 50 63Z', BB, 1.5) + line('M52.6 57.6 V62.6 M56.6 57.6 V63.6 M60.6 57.6 V63.6 M64.4 57.6 V62.6', '#6a5a40', 1)
    + hl('M46 28 Q50 22 57 21', .55, 1.1);
  /* Vorderarm + Rostschwert (ewf) */
  const sword = `<g transform="translate(33 94) rotate(-30)">${P('M-2.8 0 L-2.8 -40 L-1.6 -42 L-2.8 -46 L0 -54 L2.8 -47 L2.8 -30 L1.4 -28 L2.8 -26 L2.8 0Z', `url(#${id}rs)`, 1.6)}`
    + line('M0 -6 L0 -46', '#5a4e42', 1, .6) + PF('M-1.6 -20 l2 -3 l1 3Z M.4 -36 l1.6 -2.6 l.6 2.6Z', '#8a4a20', .7)
    + P('M-9 0 Q0 2.4 9 0 L8 4 Q0 6 -8 4Z', '#6a4a2a', 1.4) + P('M-1.8 4 L1.8 4 L1.8 13 L-1.8 13Z', '#3a2410', 1.2) + C(0, 14.6, 2.2, '#8a8e98', 1) + `</g>`;
  const fist = C(34, 93, 3.6, BN, 1.3) + line('M31.6 91.6 l4.6 .4 M31.6 94 l4.6 .4', '#8a7a5a', .9);
  const frontArm = bone('M46 64 L38 80', 3.4, B) + bone('M38 80 L34 91', 3, B) + knob(38, 80, 2.6, BN) + knob(46, 64, 3.2, BN) + sword + fist;
  return svgW(116, 156, d + `<ellipse cx="58" cy="150" rx="30" ry="4.5" fill="#000" opacity=".35"/>`
    + grp('ewb', backArm + shield, [69, 64]) + legs + pelvis + rag + spine + soul + ribs + sternum + clav
    + grp('edp', skull, [58, 50]) + grp('ewf', frontArm, [46, 64]) + anc('bone', 57, 78)); };

/* ---------- Einschalten ---------- */
const BODY = {};
for(const [k, b] of Object.entries(BODY)) if(REWORK_1208C[k]){ EA2_BODY_FLY[b] = 1; EA2_ART_FIX[k] = {...(EA2_ART_FIX[k] || {}), body:b}; }
if(REWORK_1208C.bones) EBA_ART.bones = rwBones;
})();
