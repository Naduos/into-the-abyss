/* === 08.12. Gegnerbilder-Rework Teil 2 (Fledermäuse, Beschwörungen; Geister seit 20.12. in ghosts_1220.js):
   Bat Matriarch, Blood Bat, Raised Bones (Necromancer), Shadow Imp (Malgrath).
   Jeder Gegner einzeln abschaltbar: Eintrag in REWORK_1208C auf 0 -> altes Bild. Stil wie Pebble Golem / Vampire Bat / Poacher
   (Regel 17b): dunkle Kontur, Schattenseite, weiche Verläufe, sehr dezenter Glanz (Regel 1b), Nase mittig zwischen den Augen.
   Fledermäuse: Flughäute mit Fingerknochen, Fell, Ohren.
   Gruppen ewf/ewb/edp für enemyfx.js. Eingehängt in ev2/c30.py direkt nach rework_1208.js. */
const REWORK_1208C = {batmother:1, bloodbat:1, bones:1, imp:1};
(() => {
const {OL, n, mix, lt, dk, lg, rg, defs, P, C, E, line, grp, limb} = EA2;
/* Verlauf mit Deckkraft je Stopp: st = [[offset, farbe, deckkraft], ...] */
const lgo = (id, st, vert = true) => `<linearGradient id="${id}" x1="0" y1="0" x2="${vert ? 0 : 1}" y2="${vert ? 1 : 0}">${st.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`;
/* Glanz sehr dezent (Regel 1b) */
const hl = (d, op = .3, w = 1) => `<path d="${d}" stroke="#fff" stroke-width="${w}" fill="none" opacity="${n(op * .5)}" stroke-linecap="round"/>`;
const PF = (d, fill, op = 1) => `<path d="${d}" fill="${fill}" opacity="${op}"/>`;
const mir = s => s.replace(/(-?\d+(?:\.\d+)?)[ ,](-?\d+(?:\.\d+)?)/g, (_, x, y) => `${n(120 - +x)} ${y}`);
const shadowF = (cx = 60, rx = 22) => `<ellipse cx="${cx}" cy="146" rx="${rx}" ry="5" fill="#000" opacity=".32"/>`;
/* Leuchtauge (mandelförmig), Lichtpunkt oben links */
const geye = (x, y, rot, col, s = 1, pupil = '#1a0e24') => `<g transform="translate(${n(x)} ${n(y)}) rotate(${rot}) scale(${s})"><ellipse rx="7.4" ry="5.4" fill="${col}" opacity=".26"/>`
  + `<path d="M-5 .6 Q0 -4.2 5 .6 Q0 3.8 -5 .6Z" fill="${col}" stroke="${OL}" stroke-width="1.1"/><ellipse cx=".2" cy=".5" rx="1.5" ry="1.9" fill="${pupil}" opacity=".75"/>`
  + `<circle cx="-1.6" cy="-.6" r=".8" fill="#fff" opacity=".9"/></g>`;

/* ============================== Fledermäuse ==============================
   Flughaut zwischen Fingerknochen (Daumenkralle am Handgelenk, gezackter Hautrand), Fellkörper mit Brustfell, große Ohren
   mit Innenfarbe, Schnauze mit Nasenblatt mittig zwischen den Augen, Fangzähne, Krallenfüße. */
const batBase = (Pl, o) => { const id = Pl.id, m = Pl.m, dd = Pl.d, bn = o.bone || lt(m, .3), mem = o.mem || mix(m, dd, .25);
  const d = defs(lg(id + 'wo', lt(mem, .12), mix(mem, dd, .45)) + lgo(id + 'wi', [[0, o.memIn || Pl.a, .85], [1, o.memIn || Pl.a, .15]], false)
    + rg(id + 'bd', lt(m, .22), mix(m, dd, .45), .4, .3, .85) + rg(id + 'fz', o.fur || lt(Pl.a, .25), mix(o.fur || Pl.a, m, .55), .5, .3, .85)
    + rg(id + 'hd', lt(m, .26), mix(m, dd, .35), .42, .3, .8) + (o.defs || ''));
  /* Flügel links (gespiegelt rechts). Schulter 49/68, Ellbogen 36/52, Handgelenk 20/36 */
  const wing = mr => { const X = mr ? mir : (s => s);
    const tips = o.tips || [[3, 26], [0, 50], [8, 66], [24, 74]];
    const sh = [49, 70], el = [35, 52], wr = [21, 37], bodyAt = [47, 86];
    const scal = (a, b, k = .22) => { const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2; return `Q${n(mx + (wr[0] - mx) * k)} ${n(my + (wr[1] - my) * k)} ${b[0]} ${b[1]}`; };
    let mD = `M${sh[0]} ${sh[1]} Q${el[0] + 2} ${el[1] - 4} ${el[0]} ${el[1]} Q${wr[0] + 4} ${wr[1] + 1} ${wr[0]} ${wr[1]} L${tips[0][0]} ${tips[0][1]} `;
    for(let i = 1; i < tips.length; i++) mD += scal(tips[i - 1], tips[i], o.scal || .26) + ' ';
    mD += scal(tips[tips.length - 1], bodyAt, .3) + 'Z';
    const inner = `M${sh[0]} ${sh[1] + 2} Q${el[0] + 3} ${el[1] + 2} ${wr[0] + 3} ${wr[1] + 4} L${tips[2][0] + 8} ${tips[2][1] - 4} Q${tips[3][0] + 6} ${tips[3][1] - 4} ${bodyAt[0] - 2} ${bodyAt[1] - 3}Z`;
    const fingers = tips.slice(1).map(t => `M${wr[0]} ${wr[1]} L${t[0]} ${t[1]}`).join(' ');
    const veins = `M${n((wr[0] + tips[1][0]) / 2)} ${n((wr[1] + tips[1][1]) / 2)} Q${n((wr[0] + tips[2][0]) / 2 - 2)} ${n((wr[1] + tips[2][1]) / 2 - 4)} ${n((wr[0] + tips[2][0]) / 2)} ${n((wr[1] + tips[2][1]) / 2)} M${n((wr[0] + tips[2][0]) / 2 + 2)} ${n((wr[1] + tips[2][1]) / 2 + 1)} Q${n((tips[2][0] + tips[3][0]) / 2 + 4)} ${n((wr[1] + tips[3][1]) / 2)} ${n((wr[0] + tips[3][0]) / 2 + 2)} ${n((wr[1] + tips[3][1]) / 2)}`;
    const B = mr ? mix(bn, dd, .3) : bn;
    return `<path d="${X(mD)}" fill="url(#${id}wo)" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>`
      + `<path d="${X(inner)}" fill="url(#${id}wi)" opacity="${mr ? .45 : .7}"/>`
      + line(X(veins), mix(mem, dd, .5), .9, .5)
      + `<path d="${X(fingers)}" stroke="${OL}" stroke-width="3" fill="none" stroke-linecap="round"/><path d="${X(fingers)}" stroke="${B}" stroke-width="1.3" fill="none" stroke-linecap="round"/>`
      + limb(X(`M${sh[0]} ${sh[1]} Q${el[0] + 2} ${el[1] - 4} ${el[0]} ${el[1]} L${wr[0]} ${wr[1]}`), 2.6, B)
      + C(...(mr ? [120 - el[0], el[1]] : el), 2.2, B, 1.2) + C(...(mr ? [120 - wr[0], wr[1]] : wr), 2.4, B, 1.2)
      + P(X(`M${wr[0] - 1} ${wr[1] - 2} Q${wr[0] - 3} ${wr[1] - 8} ${wr[0] + 1} ${wr[1] - 11} Q${wr[0] + 1} ${wr[1] - 6} ${wr[0] + 2} ${wr[1] - 2}Z`), o.claw || '#efe2cc', 1)
      + (mr ? '' : hl(`M${sh[0] - 4} ${sh[1] - 4} Q${el[0]} ${el[1] - 6} ${wr[0] + 2} ${wr[1] - 3}`, .35, 1)); };
  /* Körper mit Fellrand und Brustfell */
  const body = P('M60 60 Q74 60 77 76 Q79 92 72 100 Q66 106 60 106 Q54 106 48 100 Q41 92 43 76 Q46 60 60 60Z', `url(#${id}bd)`, 2.2)
    + PF('M50 72 L53 75 L56 71 L60 74 L64 71 L67 75 L70 72 Q72 84 68 93 Q64 99 60 100 Q56 99 52 93 Q48 84 50 72Z', `url(#${id}fz)`, .8)
    + line('M54 80 l2 3 M60 84 l2 3 M64 78 l2 3 M56 90 l2 2.6 M63 92 l2 2.4', mix(o.fur || Pl.a, dd, .5), 1, .55)
    + PF('M68 64 Q78 72 76 88 Q74 100 62 105 Q72 90 68 64Z', dd, .35) + hl('M47 74 Q48 66 54 62', .35, 1) + (o.bodyX || '');
  /* Kopf: Ohren, Schädel, Schnauze, Nasenblatt (mittig, Wurzel auf Augenhöhe), Augen, Maul mit Fängen */
  const hy = o.hy ?? 54, earC = o.ear || Pl.a;
  const ears = P(`M47 ${hy + 2} Q38 ${hy - 14} 40 ${hy - 26} Q50 ${hy - 18} 56 ${hy - 6}Z`, `url(#${id}hd)`, 1.8) + P(`M73 ${hy + 2} Q82 ${hy - 14} 80 ${hy - 26} Q70 ${hy - 18} 64 ${hy - 6}Z`, `url(#${id}hd)`, 1.8)
    + PF(`M47.6 ${hy - 2} Q42.6 ${hy - 13} 42.6 ${hy - 21} Q49 ${hy - 15} 52.6 ${hy - 6}Z`, earC, .75) + PF(`M72.4 ${hy - 2} Q77.4 ${hy - 13} 77.4 ${hy - 21} Q71 ${hy - 15} 67.4 ${hy - 6}Z`, earC, .55)
    + line(`M45 ${hy - 10} l3 1 M44 ${hy - 15} l3 1 M75 ${hy - 10} l-3 1 M76 ${hy - 15} l-3 1`, mix(earC, dd, .5), .9, .6) + (o.earX || '');
  const skull = P(`M46 ${hy + 4} Q45 ${hy - 9} 60 ${hy - 10} Q75 ${hy - 9} 74 ${hy + 4} Q73 ${hy + 13} 66 ${hy + 16} Q60 ${hy + 18} 54 ${hy + 16} Q47 ${hy + 13} 46 ${hy + 4}Z`, `url(#${id}hd)`, 2)
    + PF(`M68 ${hy - 6} Q75 ${hy - 2} 73 ${hy + 7} Q70 ${hy + 13} 64 ${hy + 15} Q71 ${hy + 6} 68 ${hy - 6}Z`, dd, .3) + hl(`M49 ${hy - 2} Q51 ${hy - 7} 56 ${hy - 8}`, .35, 1) + (o.skullX || '');
  const eyes = geye(53.4, hy + 1, 10, Pl.e, .74, '#160808') + geye(66.6, hy + 1, -10, Pl.e, .74, '#160808')
    + line(`M48 ${hy - 4} L56 ${hy - 1} M72 ${hy - 4} L64 ${hy - 1}`, OL, 1.9);
  const snout = P(`M60 ${hy} Q62.6 ${hy + 4} 63 ${hy + 7.4} Q60 ${hy + 9} 57 ${hy + 7.4} Q57.4 ${hy + 4} 60 ${hy}Z`, mix(m, dd, .3), 1.2)
    + P(`M56 ${hy + 8} Q60 ${hy + 5.4} 64 ${hy + 8} Q63.6 ${hy + 11} 60 ${hy + 11.4} Q56.4 ${hy + 11} 56 ${hy + 8}Z`, o.nose || mix(Pl.a, dd, .35), 1.2)
    + C(58.4, hy + 9, .7, OL, 0) + C(61.6, hy + 9, .7, OL, 0);
  const mouth = o.mouth || (P(`M53 ${hy + 12.4} Q60 ${hy + 15} 67 ${hy + 12.4} Q65 ${hy + 18} 60 ${hy + 18.4} Q55 ${hy + 18} 53 ${hy + 12.4}Z`, '#2a0a10', 1.4)
    + P(`M54.4 ${hy + 13} l1.2 5 l1.6 -4.6Z`, '#fff6ea', .8) + P(`M62.8 ${hy + 13.4} l1.6 4.6 l1.2 -5Z`, '#fff6ea', .8));
  const feet = `<path d="M54 104 l-2 8 M52 112 l-2.6 2 M52 112 l.6 3 M66 104 l2 8 M68 112 l2.6 2 M68 112 l-.6 3" stroke="${OL}" stroke-width="3" fill="none" stroke-linecap="round"/>`
    + `<path d="M54 104 l-2 8 M66 104 l2 8" stroke="${mix(m, dd, .2)}" stroke-width="1.2" fill="none" stroke-linecap="round"/>`;
  const head = ears + skull + eyes + snout + mouth + (o.headX || '');
  return {svg:`${d}${shadowF(60, 20)}${o.under || ''}${grp('ewb', wing(1), [71, 70])}${grp('ewf', wing(0), [49, 70])}${feet}${body}${grp('edp', head, [60, hy + 6])}${o.over || ''}`,
    f:[20, 60], b:[100, 60], h:[60, hy - 26], fly:1, pf:[49, 70], pb:[71, 70], noHands:1}; };

/* Bat Matriarch (Summoner): ältere, größere Fledermaus in Violettgrau, silbrige Fellmähne um den Hals, Ohrbüschel,
   Silbersträhne auf der Stirn, ruhiger strenger Blick (Mutter des Schwarms) */
EA2_BODY.rw_batmother = Pl => { const id = Pl.id, SV = '#d8cce4', SVd = '#8a7a9e';
  const mane = P('M44 66 Q40 74 44 80 Q42 86 48 88 Q50 82 54 84 Q56 78 60 82 Q64 78 66 84 Q70 82 72 88 Q78 86 76 80 Q80 74 76 66 Q68 72 60 71 Q52 72 44 66Z', `url(#${id}mn)`, 1.6)
    + line('M48 76 l-2 5 M54 78 l0 4 M60 76 l0 5 M66 78 l0 4 M72 76 l2 5', '#3a2e4a', 1, .6);
  return batBase(Pl, {fur:'#a898b8', defs:rg(id + 'mn', '#b8aac8', '#5e4e72', .5, .25, .85), mem:'#4a3a5a', memIn:'#8a6aa8', bone:'#8e7ea4',
    tips:[[2, 24], [-2, 48], [6, 66], [22, 76]], over:mane,
    skullX:P('M57 45 Q60 41 63 45 Q61.6 49 60 52 Q58.4 49 57 45Z', SV, .9)}); };

/* Blood Bat (Berserker): blutrot, eingerissene Ohren, gesträubtes Nackenfell, gelbe Augen, aufgerissenes Maul mit
   Fängen und Blutstropfen, dunkelrote Flughäute mit blassen Knochen */
EA2_BODY.rw_bloodbat = Pl => { const id = Pl.id, hy = 54;
  const spikes = P('M46 62 L42 56 L49 59 L48 52 L54 58 L56 51 L60 57 L64 51 L66 58 L72 52 L71 59 L78 56 L74 62 Q60 66 46 62Z', `url(#${id}hd)`, 1.5);
  const mouth = P(`M52 ${hy + 11.6} Q60 ${hy + 14} 68 ${hy + 11.6} Q66 ${hy + 21} 60 ${hy + 21.6} Q54 ${hy + 21} 52 ${hy + 11.6}Z`, '#2a0408', 1.4)
    + PF(`M55 ${hy + 18} Q60 ${hy + 16} 65 ${hy + 18} Q62 ${hy + 20.6} 60 ${hy + 20.8} Q58 ${hy + 20.6} 55 ${hy + 18}Z`, '#c83a4a', .75)
    + P(`M53.6 ${hy + 12.2} l1.4 6 l1.8 -5.6Z`, '#fff6ea', .8) + P(`M63.2 ${hy + 12.6} l1.8 5.6 l1.4 -6Z`, '#fff6ea', .8)
    + P(`M55.4 ${hy + 20} Q54.4 ${hy + 23} 55.6 ${hy + 24} Q57 ${hy + 23} 56.2 ${hy + 20}Z`, '#d8203a', .7);
  /* Kerben in den Ohren */
  const notch = PF('M41 38 l4 2 l-3 2Z', '#0a0204', 1) + PF('M79.6 40 l-4 1.6 l3 2.4Z', '#0a0204', 1);
  return batBase(Pl, {fur:'#e05a6a', mem:'#5a0e1a', memIn:'#c83a4a', bone:'#f2e0d0', claw:'#f2e0d0', ear:'#ff8a9a',
    tips:[[6, 22], [0, 44], [6, 62], [22, 72]], scal:.34, under:spikes, mouth, earX:notch, nose:'#5a1018',
    bodyX:line('M50 66 Q46 74 46 82 M72 68 Q75 76 74 84', '#3a0408', 1, .5)}); };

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

/* Shadow Imp (Malgrath): kleiner Teufel mit Fledermausflügeln (Fingerknochen), gerippten Hörnern, Spitzohren, grinsendem Maul,
   heller Bauchpanzerung, Pfeilschwanz und violettem Feuer in der Klaue (Fire Bolt). Maße wie bisher (120×124). */
const rwImp = (st = {}) => { const id = uid('si2', st), VI = '#b45cff', VL = '#ecd4ff', SK = '#5a3a86', SKd = '#2a1446', HN = '#efe2c8';
  const d = defs(rg(id + 'b', '#8a64c0', SKd, .4, .3, .85) + rg(id + 'h', '#9470cc', '#34185a', .4, .3, .85) + lg(id + 'w', '#4a2a6a', '#14061e') + lg(id + 'bl', '#b49ad8', '#6a4a94')
    + lg(id + 'hn', '#fff6e4', '#b8a888', false) + glowG(id + 'eg', VI, .85) + glowG(id + 'fg', '#c87aff', .8) + lgo(id + 'wi', [[0, '#8a4ad8', .5], [1, '#8a4ad8', 0]], false));
  /* Flügel: Arm von der Schulter, Fingerknochen, gezackte Haut */
  const wing = mr => { const X = s => mr ? s.replace(/(-?\d+(?:\.\d+)?)[ ,](-?\d+(?:\.\d+)?)/g, (_, x, y) => `${n(120 - +x)} ${y}`) : s;
    const mem = 'M54 56 Q44 42 30 34 L10 30 Q16 38 12 44 Q20 44 20 52 Q28 50 30 58 Q38 56 40 64 Q46 60 54 64Z';
    const fing = 'M30 34 L12 44 M30 34 L20 52 M30 34 L30 58';
    return `<path d="${X(mem)}" fill="url(#${id}w)" stroke="${OL}" stroke-width="1.9" stroke-linejoin="round"/>` + `<path d="${X('M52 58 Q42 46 30 38 L22 50 L30 56 L40 62Z')}" fill="url(#${id}wi)"/>`
      + `<path d="${X(fing)}" stroke="${OL}" stroke-width="2.8" fill="none" stroke-linecap="round"/><path d="${X(fing)}" stroke="#8a6ab8" stroke-width="1.1" fill="none" stroke-linecap="round"/>`
      + limb(X('M54 56 Q44 42 30 34 L10 30'), 1.8, mr ? '#5a3a86' : '#7a58aa') + P(X('M29 33 Q27 27 31 25 Q31 29 33 32Z'), HN, .9); };
  /* Schwanz mit Pfeilspitze */
  const tail = `<path d="M68 90 Q88 100 96 86 Q100 76 106 76" stroke="${OL}" stroke-width="5.4" fill="none" stroke-linecap="round"/><path d="M68 90 Q88 100 96 86 Q100 76 106 76" stroke="${SK}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`
    + P('M103 70 L115 76 L103 82 L106 76Z', '#3a1a5a', 1.4);
  /* Beine (Hocke, Krallen) */
  const legs = limb('M54 90 Q48 96 52 106', 4.4, SKd) + limb('M66 90 Q72 96 68 106', 4.4, '#3a1a5a')
    + P('M47 108 L50 104 L56 106 L55 109Z', '#1a0a2a', 1.1) + P('M73 108 L70 104 L64 106 L65 109Z', '#1a0a2a', 1.1);
  /* Körper mit Bauchplatten */
  const body = P('M47 58 Q60 50 73 58 Q78 74 71 90 Q60 96 49 90 Q42 74 47 58Z', `url(#${id}b)`, 2.2)
    + P('M53 64 Q60 61 67 64 Q66 80 60 88 Q54 80 53 64Z', `url(#${id}bl)`, 1.2) + line('M54 70 Q60 72 66 70 M55 76 Q60 78 65 76 M57 82 Q60 83.4 63 82', '#4a2a7a', 1, .7)
    + PF('M68 60 Q76 72 72 86 Q68 92 62 93 Q72 80 68 60Z', '#14061e', .35);
  const backArm = limb('M72 62 Q82 68 84 76', 3.6, '#3a1a5a') + P('M82 76 l1 5 l2 -3 l2 3 l0 -5Z', '#1a0a2a', 1);
  /* Kopf (edp) */
  const horn = mr => { const X = s => mr ? s.replace(/(-?\d+(?:\.\d+)?)[ ,](-?\d+(?:\.\d+)?)/g, (_, x, y) => `${n(120 - +x)} ${y}`) : s;
    return P(X('M48 32 Q40 24 40 12 Q46 18 54 27Z'), `url(#${id}hn)`, 1.6) + line(X('M44.6 26 L47.6 24 M42.6 21 L45.6 19.6 M41.4 16.4 L44 15.4'), '#8a7a5a', .9, .8); };
  const head = horn(0) + horn(1)
    + P('M44 40 L32 33 L36 44 Q40 46 45 46Z', `url(#${id}h)`, 1.5) + P('M76 40 L88 33 L84 44 Q80 46 75 46Z', `url(#${id}h)`, 1.5)
    + PF('M42 41 L36 37 L38 43Z', '#c88aff', .4)
    + P('M44 40 Q44 24 60 24 Q76 24 76 40 Q76 52 68 56 Q60 59 52 56 Q44 52 44 40Z', `url(#${id}h)`, 2.2)
    + PF('M70 28 Q77 34 75 44 Q73 52 66 56 Q73 44 70 28Z', '#14061e', .32)
    + glow(53, 40, 6.5, id + 'eg') + glow(67, 40, 6.5, id + 'eg')
    + geye(53, 40, 12, VI, .72, '#1a0626') + geye(67, 40, -12, VI, .72, '#1a0626')
    + P('M46.6 34.6 Q51 33 56.6 37.4 L56 39 Q51 36 47 37Z', OL, .9) + P('M73.4 34.6 Q69 33 63.4 37.4 L64 39 Q69 36 73 37Z', OL, .9)
    + P('M60 39 Q61.6 43 62.2 46 Q60 47.4 57.8 46 Q58.4 43 60 39Z', '#4a2a76', 1.1)
    + P('M51 50 Q60 55 69 50 Q66 56 60 56.6 Q54 56 51 50Z', '#1a0410', 1.3)
    + P('M53 51 l1.4 3 l1.4 -2.4Z M65.6 51 l1.4 2.4 l-1.4 3 l-1.4 -3Z', '#f6ecdc', .7) + PF('M57.4 52.4 l1.2 2.2 l1.2 -2Z M60.4 52.4 l1.2 2 l1.2 -2.2Z', '#f6ecdc', .9)
    + hl('M48 33 Q51 27 57 26', .5, 1);
  /* Vorderarm mit violettem Feuer (ewf) */
  const flame = glow(26, 56, 14, id + 'fg') + P('M26 66 Q18 64 19 56 Q20 50 24 44 Q25 50 28 50 Q28 44 32 40 Q34 50 33 57 Q32 65 26 66Z', '#a04aff', 1.3)
    + PF('M26 63.6 Q21.4 62 22.4 57 Q23.4 53 25.4 50.6 Q26.4 54 28.6 54 Q29.4 51 30.6 49 Q31.6 56 30.4 59.6 Q29 63.4 26 63.6Z', '#d8a8ff', .95)
    + PF('M26 61.4 Q24 60 24.6 57.6 Q25.4 56 26.6 55.4 Q27 57 28.4 57 Q28.6 60 26 61.4Z', '#ffffff', .85);
  const frontArm = limb('M49 62 Q38 68 32 64', 3.8, '#3a1a5a') + P('M30 66 Q27 63 29 60 L34 61 Q35 65 32 67Z', '#3a1a5a', 1.2) + flame;
  return svgW(120, 124, d + `<ellipse cx="60" cy="118" rx="22" ry="3.5" fill="#000" opacity=".35"/>`
    + grp('ewb', wing(1), [66, 56]) + wing(0) + tail + legs + grp('ewb', backArm, [72, 62]) + body + grp('edp', head, [60, 46]) + grp('ewf', frontArm, [49, 62])); };

/* ---------- Einschalten ---------- */
const BODY = {batmother:'rw_batmother', bloodbat:'rw_bloodbat'};
for(const [k, b] of Object.entries(BODY)) if(REWORK_1208C[k]){ EA2_BODY_FLY[b] = 1; EA2_ART_FIX[k] = {...(EA2_ART_FIX[k] || {}), body:b}; }
if(REWORK_1208C.bones) EBA_ART.bones = rwBones;
if(REWORK_1208C.imp) EBA_ART.imp = rwImp;
})();
