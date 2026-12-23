// ===== 16.12.: Gegnerpass – neue Gegnerkoerper (EA2-System), freigegeben vom Nutzer =====
// Quelle: /tmp/gegnerpass2/art.js (Runde 1 + 2). Eingebaut: 25 (inkl. Wolf-/Falken-Geist, die ueber thornstalker/reedarcher erben).
// Behalten (alte Modelle, hier NICHT registriert): Thistle Sorcerer, Oasis Bloom. Geister seit 20.12. eigene Koerper in eart/ghosts_1220.js.
// ===== Gegnerpass 16.12.: neue Körper für schwach bewertete Gegner (EA2-System) =====
// Einbau: als Modul nach den bestehenden EA2-Reworks laden. Jeder Gegner bekommt einen eigenen Körper 'gp_<key>';
// Waffen, Hände, ewf/ewb-Gruppen (Angriffs-Animation) und edp (Todes-Teile) bleiben im EA2-System.
const GP_BODY = {};
(() => {
const {OL, n, mix, lt, dk, lum, lg, rg, defs, P, C, E, limb, hl, shade, line, shadow, eye, glowEye, frown, teeth, leaf, tones, grp} = EA2;
const glowG = (id, c, op = .8) => `<radialGradient id="${id}"><stop offset="0" stop-color="${c}" stop-opacity="${op}"/><stop offset=".45" stop-color="${c}" stop-opacity="${op * .45}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`;
const glow = (x, y, r, id) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="url(#${id})"/>`;
const U = (id, s) => `url(#${id}${s})`;
const at = (s, x, y, r = 0, sc = 1) => `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(r)}) scale(${sc})">${s}</g>`;
const ring = (k, f) => [...Array(k)].map((_, i) => f(i * 360 / k, i)).join('');
const GP_FLY = {}, GP_SCALE = {};

// ---------- Wald/Wüste: Blumen – jede mit eigener Blütenform ----------



// ---------- Wald: Ranken/Wurzeln – vier eigene Silhouetten ----------
const thornAt = (x, y, r, c, s = 1) => `<path d="M-2.8 0 Q0 -9 .8 -10 Q1.2 -4 2.8 0Z" transform="translate(${n(x)} ${n(y)}) rotate(${n(r)}) scale(${s})" fill="${c}" stroke="${OL}" stroke-width="1" stroke-linejoin="round"/>`;
const rune = (x, y, k, c, s = 1) => at(`<path d="${['M0 -5 V5 M0 -5 L4 -1 M0 0 L-4 4', 'M-3 -5 L3 0 L-3 5 M3 -5 V5', 'M0 -5 V5 M-4 -2 L4 2 M-4 2 L4 -2', 'M-3 5 V-5 L3 -2 L-3 1'][k % 4]}" stroke="${c}" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`, x, y, 0, s);


// ---------- Wüste: Kakteen – vier Arten statt vier Umfärbungen ----------



// ---------- Nacht: Geister – drei klar verschiedene Silhouetten ----------

// ---------- Nacht: Skelette – gemeinsamer Knochenbau, aber jede Figur mit eigener Ausrüstung/Silhouette ----------
const bn = (x1, y1, x2, y2, w, c) => `<path d="M${x1} ${y1} L${x2} ${y2}" stroke="${OL}" stroke-width="${w + 2.8}" stroke-linecap="round"/><path d="M${x1} ${y1} L${x2} ${y2}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`
  + `<circle cx="${x1}" cy="${y1}" r="${n(w * .62)}" fill="${c}" stroke="${OL}" stroke-width="1.1"/><circle cx="${x2}" cy="${y2}" r="${n(w * .62)}" fill="${c}" stroke="${OL}" stroke-width="1.1"/>`;
const SKB = '#efe6cc', SKD = '#b8ac8a';
const skel = (Pl, o = {}) => { const id = Pl.id, ec = o.eye || Pl.e;
  const d = rg(id + 'sk', '#fffbea', '#c8bc98', .38, .3, .85) + lg(id + 'bn', '#fbf4dc', '#b8ac8a', false);
  const B = U(id, 'bn');
  const legs = (o.legs || '') || (bn(50, 106, 47, 124, 4.6, SKB) + bn(47, 124, 46, 139, 4.2, SKB) + bn(70, 106, 73, 124, 4.6, SKD) + bn(73, 124, 74, 139, 4.2, SKD)
    + P('M36 145 Q37 138 47 139 L50 145Z', o.boot || SKB, 1.5) + P('M84 145 Q83 138 73 139 L70 145Z', o.boot || SKD, 1.5));
  const pelvis = P('M44 98 Q60 108 76 98 L73 110 Q60 116 47 110Z', B, 1.7) + E(53, 106, 2.6, 2, '#1a1010', 0) + E(67, 106, 2.6, 2, '#1a1010', 0);
  const spine = [62, 70, 78, 86, 94].map(y => `<rect x="56.6" y="${y}" width="6.8" height="5.6" rx="2" fill="${B}" stroke="${OL}" stroke-width="1.2"/>`).join('');
  const rib = (y, w) => `<path d="M58 ${y} Q${60 - w} ${y - 6} ${60 - w - 1} ${y + 4} M62 ${y} Q${60 + w} ${y - 6} ${60 + w + 1} ${y + 4}" stroke="${OL}" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M58 ${y} Q${60 - w} ${y - 6} ${60 - w - 1} ${y + 4} M62 ${y} Q${60 + w} ${y - 6} ${60 + w + 1} ${y + 4}" stroke="${SKB}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  const ribs = rib(66, 16) + rib(75, 17) + rib(84, 14) + P('M57 60 H63 L62 88 H58Z', B, 1.3);
  const shoulders = limb('M38 59 L82 59', 5, SKB) + C(38, 59, 4, SKB, 1.3) + C(82, 59, 4, SKD, 1.3);
  const armF = bn(38, 60, 31, 74, 4, SKB) + bn(31, 74, 26, 84, 3.6, SKB), armB = bn(82, 60, 89, 72, 4, SKD) + bn(89, 72, 92, 82, 3.6, SKD);
  const neck = `<rect x="56.4" y="48" width="7.2" height="9" rx="2" fill="${B}" stroke="${OL}" stroke-width="1.2"/>`;
  const skull = `${P('M40 30 Q40 9 60 9 Q80 9 80 30 Q80 40 74 43 L72 52 Q60 56 48 52 L46 43 Q40 40 40 30Z', U(id, 'sk'), 2)}`
    + `${shade('M72 14 Q80 20 80 30 Q80 40 74 43 L72 52 Q66 54 62 54 Q76 40 72 14Z', '#6a5a40', .25)}`
    + `${P('M45 29 Q46 22 53 23 Q58 25 57 31 Q55 37 49 36 Q44 35 45 29Z', '#160c0c', 0)}${P('M63 31 Q62 25 67 23 Q74 22 75 29 Q76 35 71 36 Q65 37 63 31Z', '#160c0c', 0)}`
    + `${glowEye(51, 30, 2.6, 2.6, ec)}${glowEye(69, 30, 2.6, 2.6, ec)}${P('M60 36 L57 42 H63Z', '#160c0c', 0)}`
    + (o.noJaw ? '' : `${P('M48 46 H72 L71 52 Q60 55 49 52Z', '#e4dabc', 1.2)}${line('M53 46 V52.6 M57 46 V53.4 M61 46 V53.6 M65 46 V53.2 M69 46 V52.4', '#6a5a40', 1.1)}`)
    + `${o.crack ? line('M52 11 L55 18 L52 22', '#6a5a40', 1.2) : ''}${hl('M46 19 Q50 13 57 12', .35, 1)}`;
  return {d, legs, pelvis, spine, ribs, shoulders, armF, armB, neck, skull};
};
const skelOut = (S, back, torso, front, head, extra = {}) => ({svg:`${S.defs}${shadow(60, 32)}${back}${S.legs}${torso}${grp('ewb', S.armB + (extra.armB || ''), [82, 60])}${S.neck}${grp('edp', S.skull + head, [60, 32])}${grp('ewf', S.armF + (extra.armF || ''), [38, 60])}${front}`,
  f:[26, 84], b:[92, 82], h:[60, 4], skin:SKB, pf:[38, 60], pb:[82, 60]});


// Skeleton Archer: Lederkapuze, Halstuch, Köcher am Rücken, Armschiene
GP_BODY.skelarcher = Pl => { const id = Pl.id, S = skel(Pl, {boot:'#4a3020'});
  S.defs = defs(S.d + lg(id + 'le', '#8a5a34', '#4a2a14', true) + lg(id + 'qv', '#9a6a3a', '#4a2a10', false));
  const quiver = P('M70 50 L86 42 L100 92 L86 98Z', U(id, 'qv'), 1.8) + line('M73 58 L89 50 M82 88 L97 82', '#2a1606', 1.2) + [[76, 44], [81, 41], [86, 38]].map(([x, y]) => limb(`M${x} ${y + 4} L${x - 3} ${y - 12}`, 1.5, '#e8dcc0') + P(`M${x - 3} ${y - 12} l-3 -4 l3 1 l3 -1Z`, '#c84a3a', 1)).join('');
  const strap = limb('M44 60 L76 96', 3.4, '#5a3418');
  const hood = P('M36 34 Q36 2 60 2 Q84 2 84 34 L80 40 Q82 18 60 16 Q38 18 40 40Z', U(id, 'le'), 2) + P('M60 2 Q66 -6 74 -6 Q70 0 68 6Z', U(id, 'le'), 1.4)
    + P('M44 46 Q60 54 76 46 L78 58 Q60 64 42 58Z', '#7a2a1e', 1.6) + line('M48 54 L46 62 M54 56 L53 64', '#7a2a1e', 2.2) + hl('M42 20 Q46 8 56 5', .3, 1.1);
  const bracer = P('M26 76 L34 72 L36 78 L28 82Z', '#5a3418', 1.2);
  return skelOut(S, quiver, S.pelvis + S.spine + S.ribs + strap + P('M42 98 L78 98 L77 103 L43 103Z', '#5a3418', 1.3), '', hood, {armF:bracer}); };





// Crypt Stalker: schwarzer Kapuzenmantel, Maske über dem Kiefer, flatternde Mantelzipfel, Dolchgürtel
GP_BODY.cryptstalker = Pl => { const id = Pl.id, S = skel(Pl, {boot:'#2a2030', noJaw:1});
  S.defs = defs(S.d + lg(id + 'cl', '#4a3a5a', '#1a1222', true, '#0a060e') + lg(id + 'ms', '#3a2a4a', '#140c1c'));
  const cape = P('M38 56 Q60 50 82 56 Q96 86 104 120 L94 114 L92 128 L82 116 Q70 110 66 104 L54 104 Q48 112 36 118 L28 126 L26 112 L16 116 Q26 86 38 56Z', U(id, 'cl'), 2.1)
    + line('M44 64 Q36 90 28 112 M76 64 Q86 90 96 114', '#0a060e', 1.2, .7) + hl('M40 62 Q30 86 24 104', .2, 1);
  const hood = P('M36 34 Q34 0 60 -2 Q86 0 84 34 L80 44 Q84 16 60 14 Q36 16 40 44Z', U(id, 'cl'), 2.1) + P('M60 -2 Q70 -8 80 -4 Q72 0 70 6Z', U(id, 'cl'), 1.4)
    + P('M44 40 Q60 46 76 40 L74 54 Q60 58 46 54Z', U(id, 'ms'), 1.6) + line('M48 46 Q60 50 72 46', '#5a4a6a', 1, .7) + hl('M42 20 Q46 8 56 4', .25, 1.1);
  const belt = P('M42 96 L78 96 L77 102 L43 102Z', '#2a1a14', 1.3) + [[48, 99], [66, 99]].map(([x, y]) => P(`M${x} ${y} l3 0 l-1 10 l-1 2 l-1 -2Z`, '#c8ccd4', .9)).join('');
  return skelOut(S, cape, S.pelvis + S.spine + S.ribs + belt, '', hood); };

// ---------- Wüste: Skorpione – Grundbau gleich, Merkmale je Rolle (Stachel-Schütze, Hexer, Lauerer) ----------
const TAILP = [[86, 104], [99, 101], [108, 92], [112, 79], [111, 65], [105, 51], [95, 41], [83, 35]];
const segTail = (id, w0, fill, ring, extra = () => '') => TAILP.map(([x, y], i) => { const nx = TAILP[Math.min(i + 1, TAILP.length - 1)], px = TAILP[Math.max(i - 1, 0)];
  const a = Math.atan2(nx[1] - px[1], nx[0] - px[0]) * 180 / Math.PI, w = w0 - i * .45;
  return `<g transform="translate(${x} ${y}) rotate(${n(a)})">${E(0, 0, 8.6 - i * .25, w, fill, 2)}${line(`M${n(-3)} ${n(-w * .8)} Q${n(2)} 0 ${n(-3)} ${n(w * .8)}`, ring, 1.2, .6)}${hl(`M${n(-4)} ${n(-w * .55)} Q0 ${n(-w * .8)} ${n(4)} ${n(-w * .55)}`, .35, 1)}${extra(i, w)}</g>`; }).join('');
const scLegs = (c1, c2, long = 0) => [['M50 116 L40 132 L36 144', 0], ['M62 118 L58 134 L56 145', 0], ['M76 118 L82 134 L86 145', 1], ['M88 114 L98 130 L104 142', 1]]
  .map(([p, f]) => limb(long ? p.replace(/L(\d+) (\d+) L/, (m, a, b) => `L${+a + (+a < 60 ? -4 : 4)} ${+b - 4} L`) : p, 3, f ? c2 : c1)).join('');
const scBody = (id, SG, ring) => `${E(68, 106, 30, 16, SG, 2.6)}${line('M56 93 V119 M68 91 V121 M80 93 V119', ring, 1.4, .7)}${hl('M48 100 Q56 92 70 91', .3, 1.1)}`;
const scClaw = (arm, pin, c, cl) => limb(arm, 6.4, c) + P(pin, cl, 1.8);
const scClaws = (c, cl, big = 1) => grp('ewb', scClaw('M40 104 Q26 98 18 88', big ? 'M18 88 Q0 82 4 66 Q14 70 18 78 Q20 66 30 68 Q30 82 18 88Z' : 'M18 88 Q3 82 6 69 Q14 73 18 79 Q20 69 28 70 Q28 82 18 88Z', c, cl), [40, 104])
  + grp('edp', scClaw('M42 112 Q26 116 16 112', big ? 'M16 112 Q-2 112 -1 96 Q9 98 13 104 Q13 92 23 94 Q25 108 16 112Z' : 'M16 112 Q1 112 2 99 Q10 101 14 105 Q14 95 22 96 Q24 108 16 112Z', c, cl), [30, 108]);

// Scorpion Stinger: Bernstein-Panzer, Schwanz voller Widerhaken-Stacheln (die er verschießt), dicke Giftblase
GP_BODY.scorpstinger = Pl => { const id = Pl.id;
  const d = defs(rg(id + 'sg', '#f0b060', '#8a4a10', .38, .3, .85) + lg(id + 'cl', '#ffd090', '#b86a1e') + rg(id + 'vn', '#ffe08a', '#c86a10', .35, .3, .85));
  const SG = U(id, 'sg'), ring = '#5a2a06';
  const barbs = (i, w) => i % 2 || i > 6 ? '' : `<path d="M-3 ${n(-w * .8)} L1 ${n(-w * 1.75)} L3 ${n(-w * .8)}Z" fill="#fff2d0" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/>`;
  const tail = segTail(id, 9, SG, ring, barbs);
  const sting = P('M84 33 Q74 22 62 26 Q60 34 66 40 Q76 42 84 38Z', U(id, 'vn'), 2) + P('M63 28 Q54 26 50 34 Q57 32 62 33Z', '#fff2d0', 1.4) + hl('M68 27 Q74 25 80 29', .45, 1.1)
    + line('M66 32 Q72 36 80 35', '#b85a10', 1, .7);
  const head = `${E(42, 104, 11.4, 10, SG, 2.2)}${glowEye(38, 100, 2.6, 2.6, '#ff5a1a')}${glowEye(45.4, 99, 2.6, 2.6, '#ff5a1a')}${C(41.6, 95.6, 1.4, '#ff5a1a', .6)}${line('M35 96 L40 97.6 M48 95 L43 97', OL, 1.4)}`;
  return {svg:`${d}${shadow(62, 45)}${scLegs('#b8742a', '#6a3a10')}${grp('ewf', tail + sting, [86, 104])}${scBody(id, SG, ring)}${scClaws('#c8843a', U(id, 'cl'), 0)}${head}`, f:[18, 88], b:[90, 60], h:[42, 92], pf:[86, 104], pb:[40, 104]}; };

// Scorpion Hexer: violetter Panzer mit leuchtenden Hex-Zeichen, Kristallstachel, Amulett-Kette am Schwanz, Hornkamm und drittes Auge
GP_BODY.scorphexer = Pl => { const id = Pl.id;
  const d = defs(rg(id + 'sg', '#9a6ac8', '#3a1a5a', .38, .3, .85) + lg(id + 'cl', '#c8a0f0', '#6a3a9a') + lg(id + 'cr', '#d8ffb0', '#3ac84a') + glowG(id + 'gl', '#5aff6a', .7));
  const SG = U(id, 'sg'), ring = '#22102e';
  const sig = (i, w) => i === 2 || i === 5 ? `${C(0, 0, w * .4, 'none', 0, ` stroke="#7aff7a" stroke-width="1.2" opacity=".9"`)}${C(0, 0, 1.2, '#7aff7a', 0)}` : '';
  const tail = segTail(id, 9, SG, ring, sig);
  const crystal = glow(70, 32, 12, id + 'gl') + P('M84 34 L74 24 L62 28 L58 36 L68 42 L82 40Z', U(id, 'cr'), 1.8) + line('M74 24 L68 42 M62 28 L82 40', '#1a8a2a', .9, .7) + hl('M64 29 L72 26', .6, 1);
  const amulet = line('M104 50 Q96 62 98 72', '#c8a040', 1.2) + C(101, 58, 1.4, '#c8a040', .6) + P('M98 72 L104 78 L98 86 L92 78Z', '#ffd24a', 1.3) + C(98, 79, 2.2, '#5aff6a', .8) + C(98, 79, .9, OL, 0);
  const body = scBody(id, SG, ring) + glow(68, 104, 14, id + 'gl') + rune(60, 104, 2, '#8aff8a', .8) + rune(76, 104, 0, '#8aff8a', .8);
  const head = `${E(42, 104, 11.4, 10, SG, 2.2)}${P('M36 96 L33 86 L39 93 L42 84 L45 93 L51 86 L48 96Z', '#5a2a8a', 1.2)}${glowEye(37.6, 101, 2.4, 2.4, '#5aff6a')}${glowEye(46, 100, 2.4, 2.4, '#5aff6a')}${glowEye(42, 95, 1.8, 1.8, '#5aff6a')}`;
  return {svg:`${d}${shadow(62, 45)}${scLegs('#6a3a8a', '#3a1a5a')}${grp('ewf', tail + crystal + amulet, [86, 104])}${body}${scClaws('#7a4a9a', U(id, 'cl'), 0)}${head}`, f:[18, 88], b:[90, 60], h:[42, 92], pf:[86, 104], pb:[40, 104]}; };

// ---------- Wüste: Skarabäen ----------
const btLegs = (c1, c2) => [['M40 106 L28 124 L20 142', 0], ['M56 110 L52 128 L48 144', 0], ['M76 108 L84 126 L92 142', 1], ['M90 102 L104 118 L110 136', 1]]
  .map(([p, f]) => limb(p, f ? 3.4 : 4, f ? c2 : c1) + (f ? '' : `<path d="${p.split(' L').slice(-1)[0].replace(/^/, 'M')} l-4 1 M${p.split(' L').slice(-1)[0]} l3 2" stroke="${OL}" stroke-width="1.6" stroke-linecap="round"/>`)).join('');


// Scarab Caller: Priester-Skarabäus mit Nemes-Kopftuch, Anch-Anhänger und kleinen Skarabäen auf dem Panzer
GP_BODY.scarabcaller = Pl => { const id = Pl.id;
  const d = defs(rg(id + 'sh', '#ffe07a', '#8a6a10', .4, .25, .9) + rg(id + 'hd', '#5a4a2a', '#1e160a', .4, .3, .8) + lg(id + 'ne', '#ffe48a', '#c8901e') + lg(id + 'nb', '#3a6ac8', '#1a2a6a') + rg(id + 'mi', '#6ad8d0', '#0e5a5a', .4, .3, .85));
  const shell = `${E(66, 84, 44, 32, U(id, 'sh'), 2.6)}${line('M66 53 V115', OL, 2.4)}${line('M40 66 Q54 58 63 63 M70 62 Q86 58 96 70', '#fff4b0', 3, .8)}`
    + [[44, 84], [52, 98], [86, 82], [80, 100]].map(([x, y], i) => C(x, y, 2.4, '#2a6a8a', 1)).join('') + line('M44 84 L52 98 M86 82 L80 100', '#2a6a8a', 1.2, .8)
    + `${shade('M66 116 Q96 114 108 92 Q110 80 104 70 Q104 100 66 108Z', '#4a3806', .4)}${hl('M38 74 Q42 62 54 58', .35, 1.2)}`;
  const mini = (x, y, r) => at(`${E(0, 0, 5, 4, U(id, 'mi'), 1.1)}${line('M0 -4 V4', OL, .8)}${C(-5.6, 0, 2, '#1e3a3a', .9)}${line('M-3 -3 l-2 -3 M3 -3 l2 -3 M-3 3 l-2 3 M3 3 l2 3', OL, .9)}`, x, y, r);
  const minis = mini(78, 64, -20) + mini(96, 86, 70);
  const nemes = P('M14 84 Q14 66 30 64 Q46 66 46 84 L50 108 L40 104 L38 92 L22 92 L20 104 L10 108Z', U(id, 'ne'), 1.8)
    + line('M16 76 Q30 70 44 76 M14 86 L46 86 M12 96 L20 96 M40 96 L48 98 M11 102 L20 102 M40 102 L49 104', U(id, 'nb'), 2.4)
    + P('M26 64 Q30 56 34 64 Q30 66 26 64Z', '#ffd24a', 1.1) + C(30, 60, 2, '#3ac8ff', .8);
  const face = `${E(30, 86, 11, 9, U(id, 'hd'), 1.8)}${eye(25, 85, 3.2, '#ffe07a', -1)}${eye(35, 84, 2.8, '#ffe07a', 1)}${P('M26 92 L34 92', 'none', 1.4)}`;
  const ankh = line('M24 92 Q30 100 36 92', '#c8a040', 1.2) + `<g transform="translate(30 100)">${C(0, -3, 2.4, 'none', 0, ` stroke="${OL}" stroke-width="3"`)}${C(0, -3, 2.4, 'none', 0, ' stroke="#ffd24a" stroke-width="1.4"')}${limb('M0 0 V7 M-3.6 1.6 H3.6', 1.4, '#ffd24a')}</g>`;
  const head = `${limb('M18 74 Q8 58 16 48', 2.4, '#3a2a10')}${limb('M24 70 Q22 56 30 48', 2, '#3a2a10')}${nemes}${face}${ankh}`;
  return {svg:`${d}${shadow(62, 44)}${btLegs('#5a4a2a', '#2a200a')}${shell}${minis}${grp('ewf', head, [46, 90])}`, f:[14, 104], b:[92, 66], h:[66, 52], pf:[46, 90]}; };

// ---------- Citadel: Clockwork Spider – Aufziehspinne mit klarer Silhouette ----------
const GP_CIT = {};
// ===== Runde 2: Pflanzen (Nightshade, Thistle, Reed Archer, Bramblefist, Thorn Stalker) =====
const vein = (dd, c, w = 1, op = .6) => line(dd, c, w, op);
const blob = (dd, f, sw = 2.2) => P(dd, f, sw);
const rootFoot = (x, dir, c) => P(`M${x} 132 Q${x + dir * 2} 142 ${x + dir * 14} 145 Q${x + dir * 18} 146 ${x + dir * 16} 141 Q${x + dir * 10} 140 ${x + dir * 8} 132Z`, c, 1.8);

// Nightshade: giftige Glockenblüte als Kapuze, bleiches Gesicht mit Grinsen, Giftperlen, Blattumhang
GP_BODY.nightshade = Pl => { const id = Pl.id;
  const d = defs(lg(id + 'bl', '#c070e8', '#7a2aa8', true, '#34104a') + lg(id + 'bl2', '#8a3ab8', '#3a0e52') + rg(id + 'in', '#2a0a3a', '#08020c', .5, .25, .9)
    + rg(id + 'fc', '#e8ffc0', '#8ab84a', .45, .35, .8) + lg(id + 'st', '#5a9a3a', '#1e4a14', false) + lg(id + 'lf', '#6ab04a', '#1e4a18', true, '#12300e')
    + rg(id + 'be', '#7a5aa8', '#0a0612', .32, .28, .8) + glowG(id + 'eg', '#c8ff5a', .85) + glowG(id + 'gl', '#b05aff', .35) + lg(id + 'dr', '#e0ff8a', '#5ac81a'));
  const feet = rootFoot(52, -1, '#2a5a1e') + rootFoot(68, 1, '#1e4a14');
  const stem = `<path d="M60 136 Q46 112 56 92 Q64 78 60 62" stroke="${OL}" stroke-width="16" fill="none" stroke-linecap="round"/><path d="M60 136 Q46 112 56 92 Q64 78 60 62" stroke="${U(id, 'st')}" stroke-width="12" fill="none" stroke-linecap="round"/>`
    + vein('M54 128 Q44 112 52 96', '#9ad06a', 1.2, .5) + vein('M64 132 Q54 112 62 94 Q68 80 64 66', '#123008', 1.4, .5);
  const cape = blob('M58 70 Q30 78 26 104 Q24 124 40 134 Q36 112 46 96 Q52 86 60 82Z', U(id, 'lf')) + vein('M54 78 Q36 92 36 124 M46 88 L34 92 M42 102 L30 106 M40 116 L30 122', '#0e2808', 1.1, .7)
    + blob('M62 72 Q92 78 96 104 Q98 122 84 132 Q86 110 76 96 Q70 86 62 82Z', U(id, 'lf')) + vein('M66 78 Q86 92 86 122 M76 88 L88 90 M80 102 L92 104 M82 116 L92 120', '#0e2808', 1.1, .7)
    + hl('M32 100 Q34 88 44 82', .22, 1.2);
  const berry = (x, y, r) => C(x, y, r, U(id, 'be'), 1.5) + C(x - r * .35, y - r * .4, r * .32, '#fff', 0, ' opacity=".75"') + P(`M${x - 2.4} ${y - r + .6} L${x} ${y - r - 2.4} L${x + 2.4} ${y - r + .6}`, 'none', 1.1, ` stroke="#3a7a2a"`);
  const necklace = line('M44 70 Q60 82 76 70', '#3a7a2a', 1.6) + berry(48, 76, 4.2) + berry(56, 80, 4.6) + berry(64, 80, 4.6) + berry(72, 76, 4.2);
  const lobes = 'M60 4 Q86 4 94 30 Q98 44 100 56 Q104 62 108 60 Q102 70 92 66 L86 72 Q80 64 74 70 L66 76 Q60 68 54 76 L46 70 Q40 64 34 72 L28 66 Q18 70 12 60 Q16 62 20 56 Q22 44 26 30 Q34 4 60 4Z';
  const bell = glow(60, 36, 48, id + 'gl') + blob(lobes, U(id, 'bl'), 2.4) + shade('M74 8 Q90 14 94 30 Q98 44 100 56 Q104 62 108 60 Q102 70 92 66 L86 72 Q84 44 74 8Z', '#2a0838', .4)
    + vein('M60 6 Q58 30 60 62 M46 10 Q36 34 34 64 M74 10 Q84 34 86 64 M36 18 Q26 40 24 58 M84 18 Q94 40 96 58', '#e0a8ff', 1.1, .45) + hl('M30 26 Q38 10 54 7', .35, 1.5) + hl('M26 40 Q27 34 30 30', .25, 1.2);
  const inner = blob('M28 58 Q34 30 60 28 Q86 30 92 58 Q80 70 60 70 Q40 70 28 58Z', U(id, 'in'), 1.6);
  const face = blob('M40 50 Q42 34 60 33 Q78 34 80 50 Q78 66 60 68 Q42 66 40 50Z', U(id, 'fc'), 1.8) + shade('M70 36 Q80 42 80 50 Q78 66 60 68 Q74 58 70 36Z', '#3a5a10', .3)
    + glow(51, 47, 9, id + 'eg') + glow(69, 47, 9, id + 'eg') + P('M44 44 L56 47 Q54 52 49 51 Q45 49 44 44Z', '#1a2a06', 1.2) + P('M76 44 L64 47 Q66 52 71 51 Q75 49 76 44Z', '#1a2a06', 1.2)
    + C(51, 48.4, 1.9, '#d8ff6a', 0) + C(69, 48.4, 1.9, '#d8ff6a', 0) + line('M42 40 L57 45 M78 40 L63 45', OL, 2.6)
    + P('M48 56 Q60 64 72 56 Q68 63 60 64 Q52 63 48 56Z', '#2a0a18', 1.4) + P('M51 57.6 L53 61 L55 58.6 L57 62 L59 59 L61 62 L63 58.6 L65 61 L67 58.4 L69 57', '#f2ead6', .9);
  const drip = (x, y, s) => at(`<path d="M0 -5 Q3.4 0 3.4 2 A3.4 3.4 0 0 1 -3.4 2 Q-3.4 0 0 -5Z" fill="${U(id, 'dr')}" stroke="${OL}" stroke-width="1"/>${C(-1, 1, .9, '#fff', 0, ' opacity=".8"')}`, x, y, 0, s);
  const sepal = P('M60 6 L50 -4 L58 2 L56 -8 L62 1 L68 -7 L66 3 L74 -3 L64 7Z', '#3a8a2a', 1.4) + limb('M62 -2 Q66 -10 74 -10', 2.4, '#2a6a1e');
  const head = bell + inner + face + sepal + drip(30, 78, .9) + drip(90, 76, 1);
  const arms = grp('ewb', limb('M70 92 Q86 90 94 84', 5.4, '#1e4a14') + leaf(94, 84, -40, 1, U(id, 'lf'), '#0e2808'), [70, 92])
    + grp('ewf', limb('M52 96 Q36 98 26 94', 5.4, '#4a8a32') + leaf(26, 94, 200, 1, U(id, 'lf'), '#0e2808'), [52, 96]);
  return {svg:`${d}${shadow(60, 30)}${feet}${stem}${cape}${arms}${grp('edp', head + necklace, [60, 40])}`, f:[26, 94], b:[94, 84], h:[60, 0], pf:[52, 96], pb:[70, 92]}; };

// Reed Archer: geflochtener Schilf-Waldläufer – Korbgeflecht-Torso, Schilfhaube mit Rohrkolben-Kamm, Blätterumhang, Köcher
GP_BODY.reedarcher = Pl => { const id = Pl.id;
  const d = defs(lg(id + 'wv', '#e8d890', '#a88a3a', false, '#6a5418') + lg(id + 'wd', '#c8b060', '#6a5420') + lg(id + 'lf', '#a8c85a', '#3a6a1a', true, '#24440e')
    + lg(id + 'ct', '#b8743a', '#5a2a10', false, '#3a1a08') + lg(id + 'qv', '#8a5a2a', '#3e2410', false) + rg(id + 'in', '#2a1e0a', '#0a0602', .5, .4, .8) + glowG(id + 'eg', '#ffe07a', .85));
  const weave = (x0, y0, x1, y1, rows) => [...Array(7)].map((_, i) => { const x = x0 + (x1 - x0) * (i + .5) / 7; return line(`M${n(x)} ${y0 + 2} Q${n(x + (i - 3) * .6)} ${n((y0 + y1) / 2)} ${n(x)} ${y1 - 2}`, '#6a5418', 1.1, .7); }).join('')
    + [...Array(7)].map((_, i) => { const x = x0 + (x1 - x0) * (i + 1) / 7.6; return hl(`M${n(x - 1.6)} ${y0 + 6} L${n(x - 1.6)} ${n(y0 + (y1 - y0) * .4)}`, .18, .9); }).join('');
  const tie = (y, x0, x1) => `<path d="M${x0} ${y} Q${(x0 + x1) / 2} ${y + 3} ${x1} ${y}" stroke="${OL}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M${x0} ${y} Q${(x0 + x1) / 2} ${y + 3} ${x1} ${y}" stroke="#c8402a" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
  const cape = blob('M40 50 Q24 80 22 118 L30 112 L34 126 L42 114 L48 128 L52 70Z', U(id, 'lf')) + blob('M80 50 Q96 80 98 118 L90 112 L86 126 L78 114 L72 128 L68 70Z', U(id, 'lf'))
    + vein('M40 60 Q30 90 30 112 M80 60 Q90 90 90 112', '#1a3a08', 1.2, .7);
  const quiver = blob('M74 40 L92 30 L106 80 L90 88Z', U(id, 'qv')) + line('M77 48 L95 38 M86 76 L103 68', '#d8b060', 1.6) + line('M80 60 L98 52', '#2a1406', 1, .6)
    + [[80, 34], [86, 30], [92, 27]].map(([x, y], i) => limb(`M${x} ${y + 4} L${x - 3 + i * 2} ${y - 16}`, 1.6, '#e8dca0') + P(`M${x - 3 + i * 2} ${y - 16} l-4 -6 l4 2 l4 -2Z`, ['#e84a3a', '#f2ead6', '#e84a3a'][i], 1)).join('');
  const legs = `<path d="M52 108 L48 140" stroke="${OL}" stroke-width="11" stroke-linecap="round"/><path d="M52 108 L48 140" stroke="${U(id, 'wd')}" stroke-width="7.6" stroke-linecap="round"/>`
    + `<path d="M68 108 L72 140" stroke="${OL}" stroke-width="11" stroke-linecap="round"/><path d="M68 108 L72 140" stroke="#8a7030" stroke-width="7.6" stroke-linecap="round"/>`
    + line('M46 120 L54 121 M47 130 L53 131 M66 121 L74 120 M67 131 L73 130', '#4a3a10', 1.4) + P('M40 145 Q42 138 50 139 L52 145Z', '#5a3a1a', 1.5) + P('M80 145 Q78 138 70 139 L68 145Z', '#4a2e14', 1.5);
  const torso = blob('M42 54 Q60 48 78 54 Q84 80 76 110 Q60 116 44 110 Q36 80 42 54Z', U(id, 'wv'), 2.3) + weave(42, 56, 78, 108, 9) + shade('M70 52 L78 54 Q84 80 76 110 L68 112 Q76 80 70 52Z', '#3a2a08', .35)
    + tie(66, 41, 79) + blob('M40 88 L80 88 L80 95 L40 95Z', '#5a3a1a', 1.4) + P('M56 87 h8 v9 h-8Z', '#c8a040', 1.1) + limb('M44 56 L76 98', 3, '#5a3418') + hl('M45 60 Q42 80 45 100', .3, 1.2);
  const head = blob('M60 2 Q72 -4 84 -2 Q78 4 80 10 Q86 22 84 36 Q80 54 60 56 Q40 54 36 36 Q34 18 44 8 Q50 3 60 2Z', U(id, 'lf'), 2.3)
    + vein('M60 4 Q52 20 44 34 M64 6 Q72 20 78 32 M60 4 Q60 14 60 20', '#1a3a08', 1.1, .7) + hl('M40 24 Q42 12 52 6', .35, 1.3)
    + blob('M44 34 Q46 22 60 22 Q74 22 76 34 Q74 48 60 50 Q46 48 44 34Z', U(id, 'in'), 1.6)
    + glow(53, 34, 8, id + 'eg') + glow(67, 34, 8, id + 'eg') + glowEye(53, 34, 3.6, 2.2, '#ffe07a', 8) + glowEye(67, 34, 3.6, 2.2, '#ffe07a', -8) + line('M49 29 L57 31 M71 29 L63 31', '#ffe07a', 1, .5)
    + P('M48 44 Q60 50 72 44 L70 52 Q60 56 50 52Z', '#c8402a', 1.4) + line('M52 47 L50 54 M58 49 L57 56', '#c8402a', 2)
    + limb('M74 10 L86 -14', 2, '#6a5a2a') + blob('M86 -12 Q92 -16 94 -8 Q96 4 90 8 Q84 8 84 0 Q84 -8 86 -12Z', U(id, 'ct'), 1.8) + hl('M88 -10 Q90 -12 92 -10', .4, 1);
  const arms = grp('ewb', `<path d="M74 62 Q86 66 94 70" stroke="${OL}" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M74 62 Q86 66 94 70" stroke="#8a7030" stroke-width="5.6" fill="none" stroke-linecap="round"/>`, [74, 62])
    + grp('ewf', `<path d="M46 62 Q34 76 26 92" stroke="${OL}" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M46 62 Q34 76 26 92" stroke="${U(id, 'wd')}" stroke-width="5.6" fill="none" stroke-linecap="round"/>` + line('M38 72 l4 3 M32 82 l4 3', '#4a3a10', 1.2), [46, 62]);
  return {svg:`${d}${shadow(60, 30)}${quiver}${cape}${legs}${arms.split('<g class="ewf"')[0]}${torso}${grp('edp', head, [60, 30])}<g class="ewf"${arms.split('<g class="ewf"')[1]}`, f:[24, 92], b:[94, 70], h:[60, -2], skin:'#c8b060', pf:[46, 62], pb:[74, 62]}; };

// Bramblefist: wuchtiger Dornranken-Schläger – Knäuel-Rumpf, gebeugter Kopf mit glühenden Augen, Ranken-Fäuste, Brombeeren
GP_BODY.bramblefist = Pl => { const id = Pl.id;
  const d = defs(rg(id + 'bd', '#7ab04a', '#2a5a1a', .38, .28, .9) + lg(id + 'vn', '#8ac85a', '#2a5a1a', false) + lg(id + 'vd', '#4a7a2e', '#16300c', false)
    + rg(id + 'be', '#8a4aa8', '#1a0828', .33, .28, .8) + glowG(id + 'eg', '#ffa02a', .9) + lg(id + 'lf', '#7ab84a', '#2a5a1a') + rg(id + 'mw', '#3a0a08', '#0a0202', .5, .3, .8));
  const vine = (dd, w, c) => `<path d="${dd}" stroke="${OL}" stroke-width="${w + 3.4}" fill="none" stroke-linecap="round"/><path d="${dd}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
  const legs = vine('M48 108 Q40 124 38 142', 11, U(id, 'vd')) + vine('M72 108 Q80 124 84 142', 11, U(id, 'vd')) + vine('M42 124 Q34 132 28 132', 3, '#2a5a1a') + vine('M80 126 Q90 130 94 126', 3, '#2a5a1a')
    + P('M28 145 Q30 137 40 138 L44 145Z', '#2e5220', 1.6) + P('M94 145 Q92 137 82 138 L78 145Z', '#1e4014', 1.6);
  const body = blob('M60 28 Q96 30 98 66 Q100 100 80 114 Q60 122 40 114 Q20 100 22 66 Q24 30 60 28Z', U(id, 'bd'), 2.6) + shade('M80 34 Q98 44 98 66 Q100 100 80 114 Q70 118 64 120 Q90 86 80 34Z', '#0e2208', .4);
  const tangles = vine('M26 86 Q46 76 66 88 Q84 96 90 108', 4.4, U(id, 'vn')) + vine('M84 36 Q96 52 92 74', 3.6, U(id, 'vn')) + vine('M30 40 Q24 60 28 80', 3.6, U(id, 'vn'))
    + [[40, 50, -60], [62, 49, -100], [84, 62, 40], [92, 84, 10], [52, 76, -90], [74, 84, -30], [50, 100, -140], [32, 74, -150], [96, 50, 20], [24, 96, -170], [60, 114, 90]].map(([x, y, r]) => thornAt(x, y, r + 90, '#f2e2b0', 1.5)).join('');
  const berries = (x, y) => [[0, 0], [5, 2], [2, 6], [-3, 4], [4, -4], [-2, -3]].map(([a, b]) => C(x + a, y + b, 3.3, U(id, 'be'), 1.1) + C(x + a - 1, y + b - 1.2, .9, '#fff', 0, ' opacity=".7"')).join('') + leaf(x - 2, y - 5, -140, .9, U(id, 'lf'), '#1a3a0a');
  const face = vine('M36 46 Q48 40 60 46 Q72 40 84 46', 6, U(id, 'vd'))
    + blob('M40 50 Q48 46 58 52 Q56 62 48 62 Q40 60 40 50Z', '#140a04', 1.4) + blob('M80 50 Q72 46 62 52 Q64 62 72 62 Q80 60 80 50Z', '#140a04', 1.4) + glow(49, 54, 10, id + 'eg') + glow(71, 54, 10, id + 'eg') + P('M42 52 L56 55 Q54 60 48 59 Q43 57 42 52Z', '#ffb02a', 1.3) + P('M78 52 L64 55 Q66 60 72 59 Q77 57 78 52Z', '#ffb02a', 1.3) + C(49, 56, 1.4, '#3a1000', 0) + C(71, 56, 1.4, '#3a1000', 0)
    + blob('M44 66 Q60 60 76 66 Q74 80 60 82 Q46 80 44 66Z', U(id, 'mw'), 1.8) + P('M46 67 L50 73 L53 66 L57 74 L60 65.6 L63 74 L67 66 L70 73 L74 67', '#f2ead6', 1.1) + P('M48 79 L52 74 L56 80 L60 74 L64 80 L68 74 L72 79', '#f2ead6', 1.1)
    + hl('M32 50 Q38 36 52 32', .3, 1.4);
  const crown = [[-50, 40, 34], [-25, 48, 28], [0, 60, 24], [25, 72, 28], [50, 80, 34]].map(([r, x, y]) => thornAt(x, y, r, '#f2e2b0', 2)).join('');
  const fist = (x, y, c) => C(x, y, 8, c, 2) + vine(`M${x - 7} ${y - 2} Q${x} ${y - 9} ${x + 7} ${y - 1}`, 1.6, '#2a5a1a') + vine(`M${x - 6} ${y + 4} Q${x} ${y - 1} ${x + 7} ${y + 5}`, 1.6, '#2a5a1a') + thornAt(x - 4, y - 7, -20, '#f2e2b0', 1);
  const arms = grp('ewb', vine('M88 60 Q104 70 98 84', 12, U(id, 'vd')) + fist(97, 86, '#3a6a24'), [88, 60]) + grp('ewf', vine('M32 60 Q16 70 22 82', 12, U(id, 'vn')) + fist(23, 85, '#5a9a3a'), [32, 60]);
  return {svg:`${d}${shadow(60, 36)}${legs}${arms.split('<g class="ewf"')[0]}${body}${tangles}${berries(34, 96)}${berries(88, 40)}${grp('edp', crown + face, [60, 56])}<g class="ewf"${arms.split('<g class="ewf"')[1]}`,
    f:[23, 86], b:[97, 86], h:[60, 20], skin:'#5a9a3a', pf:[32, 60], pb:[88, 60]}; };

// Thorn Stalker: geduckter Blatt-Assassine – Kapuze und Umhang aus großen Blättern, Rindenmaske mit roten Schlitzaugen, Dornen-Schulterstacheln
GP_BODY.thornstalker = Pl => { const id = Pl.id;
  const d = defs(lg(id + 'lf', '#4a8a3a', '#1a3a14', true, '#0a1e08') + lg(id + 'lf2', '#3a6a2e', '#0e2208') + rg(id + 'bk', '#c8a070', '#6a4420', .4, .3, .85) + rg(id + 'in', '#0e1a0a', '#020402', .5, .4, .8)
    + glowG(id + 'eg', '#ff3a2a', .9) + lg(id + 'vn', '#2e5a2a', '#0e220e', false) + lg(id + 'th', '#c86ad8', '#5a1a6a'));
  const vine = (dd, w, c) => `<path d="${dd}" stroke="${OL}" stroke-width="${w + 3.4}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${dd}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  const legs = vine('M56 110 L42 120 L30 144', 6.4, U(id, 'vn')) + vine('M68 110 L86 118 L94 144', 6.4, '#1a3a18') + P('M22 145 Q24 139 32 140 L34 145Z', '#1a2a14', 1.4) + P('M100 145 Q98 139 90 140 L88 145Z', '#122010', 1.4);
  const bigLeaf = (dd, rib, f) => blob(dd, f, 2) + vein(rib, '#5a2a5a', 1.2, .7);
  const cape = bigLeaf('M62 46 Q96 58 104 100 Q106 118 96 128 Q90 106 76 96 Q70 84 62 76Z', 'M66 56 Q90 74 98 120', U(id, 'lf'))
    + bigLeaf('M56 48 Q24 64 22 104 Q24 120 32 126 Q34 104 46 94 Q52 84 56 76Z', 'M52 58 Q30 78 30 118', U(id, 'lf2'))
    + vein('M80 74 L92 70 M86 90 L98 88 M90 106 L100 106 M40 76 L28 74 M34 92 L24 92', '#0a1a06', 1, .6);
  const body = blob('M48 52 Q60 46 72 52 Q78 80 72 108 Q60 114 48 108 Q42 80 48 52Z', U(id, 'vn'), 2.2) + vein('M54 58 Q52 82 56 104 M66 58 Q68 82 64 104', '#4a8a3a', 1, .5)
    + vine('M48 70 Q60 78 72 68', 2.4, '#4a2a4a') + vine('M48 90 Q60 96 72 88', 2.4, '#4a2a4a');
  const spikes = [[44, 50, -50], [52, 44, -20], [76, 50, 50], [68, 44, 20]].map(([x, y, r]) => `<path d="M-3.6 0 Q0 -14 1.2 -15 Q1.6 -6 3.6 0Z" transform="translate(${x} ${y}) rotate(${r})" fill="${U(id, 'th')}" stroke="${OL}" stroke-width="1.2" stroke-linejoin="round"/>`).join('');
  const hood = blob('M60 0 Q86 6 88 34 Q88 54 74 60 Q60 64 46 60 Q32 54 32 34 Q34 6 60 0Z', U(id, 'lf'), 2.3) + blob('M60 0 Q70 -10 84 -8 Q76 -2 72 6Z', U(id, 'lf'), 1.6)
    + vein('M60 2 Q56 20 46 34 M62 4 Q70 20 78 30', '#5a2a5a', 1.1, .7) + hl('M38 22 Q42 8 56 3', .3, 1.3)
    + blob('M40 34 Q42 20 60 20 Q78 20 80 34 Q78 54 60 56 Q42 54 40 34Z', U(id, 'in'), 1.4)
    + blob('M44 34 Q46 24 60 24 Q74 24 76 34 Q76 46 66 52 L60 56 L54 52 Q44 46 44 34Z', U(id, 'bk'), 1.8) + line('M50 28 Q52 40 50 48 M70 28 Q68 40 70 48 M60 26 V36', '#6a4420', 1, .6)
    + glow(52, 37, 9, id + 'eg') + glow(68, 37, 9, id + 'eg') + P('M46 34 L57 38 L55 40 L47 37Z', '#ff4a2a', 1.1) + P('M74 34 L63 38 L65 40 L73 37Z', '#ff4a2a', 1.1)
    + line('M54 47 L56 50 L58 47 L60 50 L62 47 L64 50 L66 47', OL, 1.4) + hl('M48 28 Q52 25 57 25', .4, 1);
  const claw = (x, y, r) => at([0, 1, 2].map(i => P(`M0 ${i * 2.4 - 2.4} Q-6 ${i * 3 - 5} -11 ${i * 4 - 3} Q-5 ${i * 3 - 2} 0 ${i * 2.4}Z`, '#e8c8f0', .9)).join(''), x, y, r);
  const arms = grp('ewb', vine('M70 60 Q84 66 94 64', 4.6, '#1a3a18'), [70, 60]) + grp('ewf', vine('M50 62 Q38 76 26 90', 4.6, U(id, 'vn')) + claw(28, 90, 30), [50, 62]);
  return {svg:`${d}${shadow(62, 34)}${cape}${legs}${arms.split('<g class="ewf"')[0]}${body}${spikes}${grp('edp', hood, [60, 34])}<g class="ewf"${arms.split('<g class="ewf"')[1]}`, f:[24, 90], b:[94, 64], h:[60, -6], skin:'#2e5a2a', pf:[50, 62], pb:[70, 60]}; };

// ===== Runde 2: Geister – drei starke, eigene Silhouetten =====

// ===== Runde 2: Kakteen =====


// ===== Runde 2: „Alt war besser“ – altes Design beibehalten und veredeln =====
// Dune Stalker: alte Skorpion-Form mit dickem Ringelschwanz, jetzt mit Panzerplatten-Glanz, Tarnflecken, rotglühender Stachelspitze, gezackten Scheren, Sandwölkchen
GP_BODY.dunestalker = Pl => { const id = Pl.id, M = '#8a7a52';
  const d = defs(rg(id + 'sg', '#c8b480', '#5a4a26', .38, .3, .85) + lg(id + 'cl', '#a89060', '#4a3a1a') + lg(id + 'st', '#f4e8c8', '#8a7a52') + glowG(id + 'gl', '#ff3a2a', .8) + rg(id + 'sd', '#f0dca0', '#c8a860', .5, .4, .8));
  const SG = U(id, 'sg');
  const legs = [['M50 116 L40 132 L36 142', 0], ['M62 118 L58 134 L56 144', 0], ['M76 118 L82 134 L86 144', 1], ['M88 114 L98 130 L104 140', 1]].map(([p, f]) => limb(p, 3.2, f ? '#4a3c1e' : '#7a6a42')).join('')
    + [[36, 142], [56, 144], [86, 144], [104, 140]].map(([x, y]) => E(x, y + 1, 6, 2.2, U(id, 'sd'), 0, ' opacity=".8"')).join('');
  const tp = 'M86 104 Q112 96 112 70 Q112 40 90 28 Q78 24 70 31';
  const tail = `<path d="${tp}" stroke="${OL}" stroke-width="18" fill="none" stroke-linecap="round"/><path d="${tp}" stroke="${SG}" stroke-width="14.4" fill="none" stroke-linecap="round"/>`
    + `<path d="${tp}" stroke="#3a2e12" stroke-width="14.4" fill="none" stroke-dasharray="1.8 8.2" opacity=".85"/><path d="M104 92Q112 80 110 62" stroke="#fff" stroke-width="1.4" fill="none" opacity=".3" stroke-linecap="round"/>`
    + `<path d="M98 34Q108 42 110 54" stroke="#fff" stroke-width="1.2" fill="none" opacity=".25" stroke-linecap="round"/>` + [[106, 84], [100, 40], [110, 64]].map(([x, y]) => E(x, y, 2.4, 1.6, '#4a3a1a', 0, ' opacity=".6"')).join('');
  const sting = glow(57, 40, 9, id + 'gl') + P('M72 26 Q56 24 54 42 Q62 38 70 37Z', U(id, 'st'), 1.9) + P('M58 34 Q55 38 54 42 Q57 40 60 39Z', '#ff3a2a', .9) + hl('M66 28 Q60 29 58 33', .5, 1);
  const body = E(68, 106, 30, 16, SG, 2.6) + line('M56 93 V119 M68 91 V121 M80 93 V119', '#3a2e12', 1.4, .75) + hl('M48 100 Q56 92 70 91', .35, 1.2)
    + [[60, 102], [74, 110], [86, 100]].map(([x, y]) => E(x, y, 3, 2, '#4a3a1a', 0, ' opacity=".55"')).join('') + shade('M84 94 Q98 100 98 108 Q94 118 80 122 Q92 108 84 94Z', '#1a1206', .35);
  const claw = (arm, pin) => limb(arm, 6.6, M) + P(pin, U(id, 'cl'), 1.9);
  const claws = grp('ewb', claw('M40 104 Q26 98 18 88', 'M18 88 Q3 82 6 69 L9 72 L10 68 L13 73 L14 70 Q16 74 18 79 Q20 69 28 70 Q28 82 18 88Z'), [40, 104])
    + grp('edp', claw('M42 112 Q26 116 16 112', 'M16 112 Q1 112 2 99 L5 101 L6 97 L9 102 L10 99 Q12 102 14 105 Q14 95 22 96 Q24 108 16 112Z'), [30, 108]);
  const head = E(42, 104, 11.6, 10, SG, 2.2) + hl('M34 100 Q38 96 44 95', .4, 1) + glowEye(38, 100, 2.5, 2.5, '#ff3a3a') + glowEye(45.4, 99, 2.5, 2.5, '#ff3a3a') + C(41.6, 95.4, 1.2, '#ff3a3a', .6) + line('M35 96 L40 97.6 M48 95 L43 97', OL, 1.5);
  return {svg:`${d}${shadow(62, 45)}${legs}${grp('ewf', tail + sting, [86, 104])}${body}${claws}${head}`, f:[18, 88], b:[90, 60], h:[42, 92], pf:[86, 104], pb:[40, 104]}; };

// Clockwork Spider: alte Form (Zahnrad-Hinterleib, Stachel, Augenhaufen, Nadel) – Beine jetzt sauber gegliedert mit Messinggelenken, mehr Glanz und Tiefe
GP_CIT.clockspider = (st = {}) => { const H = citArtInit().H, {BR, CU, AG, gear, rivets, cdefs} = H, {glowG, uid} = EBA;
  const id = uid('gcs2', st), a = st.anim !== 0;
  const d = defs(cdefs(id) + rg(id + 'ab', CU[0], CU[2], .38, .3, .85) + glowG(id + 'eg', '#4affd8', .9) + lg(id + 'nd', '#ffffff', '#8a90a0') + lg(id + 'lg', CU[0], CU[2], false) + lg(id + 'lgd', CU[2], CU[3], false));
  const sleg = (dd, far) => limb(dd, far ? 2.8 : 3.6, far ? U(id, 'lgd') : U(id, 'lg')) + (far ? '' : `<path d="${dd}" stroke="#fff" stroke-width=".9" fill="none" opacity=".35" stroke-linecap="round" stroke-linejoin="round" transform="translate(-.8 -.8)"/>`);
  const joint = (x, y, r = 2.8) => C(x, y, r, BR[1], 1.2) + C(x - r * .3, y - r * .3, r * .35, BR[0], 0);
  const farLegs = ['M70 98 L88 66 L104 142', 'M80 104 L106 76 L118 140', 'M60 104 L64 72 L80 142', 'M52 108 L42 76 L50 142'].map(x => sleg(x, 1)).join('') + [[88, 66], [106, 76], [64, 72], [42, 76]].map(([x, y]) => joint(x, y, 2.2)).join('');
  const nearLegs = ['M54 114 L30 82 L14 144', 'M62 118 L50 86 L36 146', 'M76 120 L92 92 L92 146', 'M90 114 L114 92 L116 146'].map(x => sleg(x, 0)).join('')
    + [[30, 82], [50, 86], [92, 92], [114, 92]].map(([x, y]) => joint(x, y)).join('') + [[14, 144], [36, 146], [92, 146], [116, 146]].map(([x, y]) => P(`M${x - 2.6} ${y - 6} L${x} ${y} L${x + 2.6} ${y - 6}Z`, AG[1], 1)).join('');
  const abd = C(82, 96, 25, U(id, 'ab'), 2.4) + C(82, 96, 18, '#2a1408', 1.6)
    + gear(76, 92, 9, 10, U(id, 'b'), {th:2.4, spin:a ? 3 : 0}) + gear(90, 104, 7, 9, U(id, 's'), {th:2, spin:a ? 2.4 : 0, dir:-1}) + gear(90, 86, 5, 8, U(id, 'c'), {th:1.8, spin:a ? 1.8 : 0})
    + `<path d="M64 84A20 20 0 0 1 92 74" stroke="#fff" stroke-width="1.6" fill="none" opacity=".4" stroke-linecap="round"/>` + shade('M100 82 Q108 92 106 102 Q102 116 90 120 Q102 102 100 82Z', '#2a0e06', .35) + rivets([[82, 72], [106, 96], [82, 120], [60, 108]], BR[0], 1.4);
  const sting = P('M104 88 Q118 72 112 56 Q108 62 104 64 Q112 72 100 84Z', U(id, 'c'), 1.7) + C(110, 70, 1.6, BR[1], .9) + P('M112 58 L106 38 L117 54Z', U(id, 'nd'), 1.3) + hl('M107 46 L110 54', .6, .9);
  const head = E(44, 106, 17, 13.5, U(id, 'ab'), 2.4) + P('M30 98 Q44 90 58 98 Q44 96 30 98Z', CU[3], 1) + hl('M36 99 Q44 94 52 95', .4, 1.2) + rivets([[56, 104], [52, 114]], BR[0], 1.1)
    + glow(38, 104, 13, id + 'eg') + [[34, 104, 2.9], [41, 102, 2.5], [37, 110, 2.1], [45, 108, 1.8]].map(([x, y, r]) => C(x, y, r, '#7affe8', 1) + C(x - r * .3, y - r * .3, r * .32, '#fff', 0)).join('');
  const needle = P('M34 114 L4 122 L34 118Z', U(id, 'nd'), 1.3) + P('M40 116 L18 130 L42 120Z', U(id, 'nd'), 1.2) + C(4, 122, 1.6, '#7affe8', 0) + C(18, 130, 1.3, '#7affe8', 0);
  return `${d}${EBA.shadow(64, 146, 46, 6)}<g>${farLegs}${sting}${abd}${nearLegs}<g class="cwpn cw-thrust" style="transform-origin:40px 116px">${needle}</g>${head}</g>`; };

// ---------- Registrierung ----------
for(const k in GP_BODY){
  if(!BIOME_ENEMIES[k]) continue;
  EA2_BODY['gp_' + k] = GP_BODY[k];
  if(GP_FLY[k]) EA2_BODY_FLY['gp_' + k] = 1;
  EA2_ART_FIX[k] = {...(EA2_ART_FIX[k] || {}), body:'gp_' + k, ...(GP_SCALE[k] ? {scale:GP_SCALE[k]} : {})};
  Object.assign(BIOME_ENEMIES[k].art, {body:'gp_' + k}, GP_SCALE[k] ? {scale:GP_SCALE[k]} : {});
  lazySvg('b_' + k, () => enemyArt2(ea2Art(k)));
}
{ const CA = citArtInit(); for(const k in GP_CIT){ CA[k] = GP_CIT[k]; if(BIOME_ENEMIES[k]) lazySvg('b_' + k, () => enemyArt2(ea2Art(k))); } }
})();
