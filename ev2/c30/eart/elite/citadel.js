/* === ENTWURF (nicht eingebaut) Biom „The Clockwork Citadel“ (Design: tools/biome_citadel.md) + neuer Berge-Elite ===
   Gleicher Renderer/Stil wie die übrigen Elite-Entwürfe (EBA aus common.js): Kontur #140d0a, Verläufe 2–3 Stufen, feine Glanzlinien,
   Bodenschatten, Blick nach links. Lädt nach common.js; Zwergenköpfe über DWARF_HEAD (enemy/mountain.js).
   Messing #ffe8a0 → #5e3a18, Kupfer #f8b080 → #4a2014, Silber #f4f6fa → #343844 (wie Hintergrund-Entwurf biome_draft/citadel).
   st.anim === 0 schaltet die SMIL-Bewegungen (Zahnräder, Dampf, Propeller, Pendel) ab (Standbilder/Vergleich).

   Einheiten (je eigenes Sprite, alle EBA_ART[name](st)):
   - grimhorn (Mammut) st: {bellow}, {stampede}          · grimrider (Brann Frostbeard) st: {mounted} (klein, sitzt per Overlay im Sattel), {dismounted}
     Overlay: Ankerpunkt 'saddle' (Mammut) ↔ 'seat' (Reiter); Vorschau-Skript verschiebt das Reiter-Sprite auf den Sattel.
   - marionettist (The Grand Marionettist, ersetzt die verworfene Brass Hydra) st: {tangle}, {curtain}, {hurt:1|2}, {snap}, {used:[…]}
     MARIO_STRINGS.icon() Status-Symbol „Strings“, MARIO_STRINGS.overlay(...) Fäden Kreuz → Held (Vorschau: marionettist_shot.py)
   - ticktwin / tocktwin st: {sync (Standard), out (Out of Sync), offbeat}
   - greatclock st: {hours:1–6, toll, chime}
   - gearheart (Körper) st: {phase:1|2|3, dome:0–90, build:[Sockel…]}  · gearArm st: {kind:'saw'|'cannon'|'grabber'|'repair', dmg, mk2, weld}
     reactorcore st: {ice:0–4}
   - drone (Diener)
   - juggernautBrass: Farbvariante des Iron Juggernaut für die Citadel (Messing/Kupfer, Zahnrad-Emblem). */
(() => {
const {pv, anc, OL, n, mix, lt, dk, lg, rg, glowG, defs, P, C, E, limb, hl, shade, line, shadow, glow, geye, teeth, spike, svg, uid} = EBA;
const BS = 1.12, bsvg = (w, h, b) => svg(Math.round(w * BS), Math.round(h * BS), b, `0 0 ${w} ${h}`);
const BR = ['#ffe8a0', '#e0a845', '#a8702c', '#5e3a18'], CU = ['#f8b080', '#d0703e', '#8a4224', '#4a2014'], AG = ['#f4f6fa', '#b8bec8', '#6a7080', '#343844'];
const U = (id, k) => `url(#${id}${k})`;
/* gemeinsame Verläufe: b Messing quer, bv Messing senkrecht, c Kupfer, s Silber, k Eisen dunkel, w Holz, st Dampf */
const cdefs = id => lg(id + 'b', BR[0], BR[1], false, BR[3]) + lg(id + 'bv', BR[0], BR[2]) + lg(id + 'c', CU[0], CU[1], false, CU[3]) + lg(id + 's', AG[0], AG[1], false, AG[3])
  + lg(id + 'k', '#5a5e6a', '#1e2028') + lg(id + 'w', '#8a5232', '#5a2e18', false, '#2e140a') + rg(id + 'st', '#ffffff', '#c8ccd8', .4, .35, .8);
const gearD = (r, k, th) => { let d = ''; for(let i = 0; i < k; i++){ const a = i / k * Math.PI * 2, w = Math.PI / k, p = (rr, aa) => `${n(Math.cos(aa) * rr)} ${n(Math.sin(aa) * rr)}`;
  d += `${i ? 'L' : 'M'}${p(r, a - w * .55)}L${p(r + th, a - w * .38)}L${p(r + th, a + w * .38)}L${p(r, a + w * .55)}`; } return d + 'Z'; };
const spinA = (dur, dir = 1) => `<animateTransform attributeName="transform" type="rotate" from="0" to="${dir * 360}" dur="${dur}s" repeatCount="indefinite"/>`;
/* Zahnrad: o.spin Sekunden pro Umdrehung (nur mit anim), o.hole Lochfarbe, o.th Zahnhöhe */
const gear = (x, y, r, k, fill, o = {}) => { const th = o.th || Math.max(2.2, r * .2), sw = o.sw ?? 1.6;
  return `<g transform="translate(${n(x)} ${n(y)})"><g>${P(gearD(r, k, th), fill, sw)}${o.hole === 0 ? '' : C(0, 0, r * .45, o.hole || '#2a1a10', sw * .8)}${C(0, 0, r * .22, o.hub || BR[0], sw * .7)}`
    + `${o.nohl ? '' : hl(`M${n(-r * .7)} ${n(-r * .3)} Q${n(-r * .6)} ${n(-r * .75)} ${n(-r * .2)} ${n(-r * .82)}`, .3, 1)}${o.spin ? spinA(o.spin, o.dir || 1) : ''}</g></g>`; };
const rivets = (pts, col = BR[0], r = 1.8) => pts.map(([x, y]) => C(x, y, r, col, 1)).join('');
const puff = (x, y, r, id, op = .85, col) => [[0, 0, 1], [-r * .7, r * .2, .7], [r * .7, r * .15, .75], [0, -r * .5, .7]].map(([dx, dy, k]) => C(x + dx, y + dy, r * k, col || `url(#${id}st)`, 1.6, ` opacity="${op}"`)).join('');
/* aufsteigende Dampfwolke (SMIL) */
const risePuff = (x, y, r, id, dur, delay = 0, col) => `<g opacity="0">${puff(x, y, r, id, .9, col)}<animateTransform attributeName="transform" type="translate" values="0 0;-6 -26" dur="${dur}s" begin="${delay}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.9;0" dur="${dur}s" begin="${delay}s" repeatCount="indefinite"/></g>`;
const sparks = (x, y, s = 1, c = '#ffd84a') => `<g stroke="${c}" stroke-width="${n(1.6 * s)}" stroke-linecap="round">${[[-9, -6], [-4, -11], [5, -10], [10, -3], [-10, 3], [7, 6]].map(([a, b]) => `<path d="M${n(x + a * .35 * s)} ${n(y + b * .35 * s)} L${n(x + a * s)} ${n(y + b * s)}"/>`).join('')}</g>` + C(x, y, 2.6 * s, '#fff6c0', 0);
/* Gewindestange: Stahl mit dunklen Gewinderillen */
const rod = (d, w) => `<path d="${d}" stroke="${OL}" stroke-width="${w + 3.6}" fill="none" stroke-linecap="round"/><path d="${d}" stroke="#a8aeb8" stroke-width="${w}" fill="none" stroke-linecap="round"/>`
  + `<path d="${d}" stroke="#4a4e5a" stroke-width="${w}" fill="none" stroke-dasharray="1.3 2.9" opacity=".85"/><path d="${d}" stroke="#fff" stroke-width="${n(w * .18)}" fill="none" opacity=".35" transform="translate(${n(-w * .22)} 0)"/>`;
const ani = st => st.anim !== 0;

/* ====================================================================== Drone (Diener) */
EBA_ART.drone = (st = {}) => { const id = uid('dr', st), a = ani(st);
  const d = defs(cdefs(id) + rg(id + 'sp', BR[0], BR[2], .36, .3, .85) + glowG(id + 'eg', '#5aff8a', .9) + rg(id + 'ln', '#e8ffe0', '#1a9a4a', .4, .35, .8));
  const rotor = x => `<g>${C(x, 20, 3, U(id, 'b'), 1.2)}<ellipse cx="${x}" cy="17" rx="17" ry="2.6" fill="#3a3a44" stroke="${OL}" stroke-width="1.2">${a ? '<animate attributeName="rx" values="17;3;17" dur=".22s" repeatCount="indefinite"/>' : ''}</ellipse>`
    + `<ellipse cx="${x}" cy="17" rx="17" ry="2" fill="#c8ccd8" opacity=".25"/></g>`;
  const masts = P('M33 38 L31 20 L37 20 L39 36Z', U(id, 's'), 1.4) + P('M57 36 L59 20 L65 20 L63 38Z', U(id, 's'), 1.4);
  const fins = P('M66 46 L84 38 L80 52 L68 56Z', U(id, 'c'), 1.6) + P('M68 62 L84 70 L74 74 L66 66Z', U(id, 'c'), 1.6);
  const ball = C(48, 56, 23, U(id, 'sp'), 2.6) + shade('M60 38 Q74 56 62 74 Q52 80 42 78 Q64 66 60 38Z', BR[3], .4)
    + P('M25 54 Q48 62 71 54 L71 60 Q48 68 25 60Z', U(id, 'c'), 1.6) + rivets([[32, 59], [44, 62], [56, 62], [66, 58]], BR[0], 1.3) + hl('M34 40 Q40 34 50 34', .35, 1.3);
  const cannon = P('M38 76 Q48 84 58 76 L56 82 Q48 88 40 82Z', U(id, 'k'), 1.6) + P('M42 82 L30 98 L35 101 L48 85Z', U(id, 's'), 1.6) + C(31, 99, 1.6, '#1a1a1a', 0);
  const eye = glow(31, 52, 13, id + 'eg') + C(31, 52, 9, U(id, 'b'), 1.8) + C(31, 52, 6.4, U(id, 'ln'), 1.4) + C(30, 52, 2.6, '#0a3a1a', 0) + C(28.6, 50, 1.2, '#fff', 0);
  const bob = a ? '<animateTransform attributeName="transform" type="translate" values="0 0;0 -2;0 0" dur="2.2s" repeatCount="indefinite"/>' : '';
  return svg(96, 116, d + shadow(48, 110, 20, 4) + `<g>${masts}${rotor(34)}${rotor(62)}${fins}${ball}${cannon}${eye}${bob}</g>`);
};
EBA_STATES.drone = [['Drone', {}]];

/* ====================================================================== Grimhorn & Rider (Berge) */
const RUNE = '#5ff0ff';
const rune = (x, y, s, on, id) => (on ? glow(x, y, 16 * s, id + 'rg') : '') + `<path d="M${x} ${y - 9 * s} L${x} ${y + 9 * s} M${x} ${y - 9 * s} L${x + 6 * s} ${y - 3 * s} M${x} ${y} L${x - 6 * s} ${y - 6 * s} M${x} ${y + 2 * s} L${x + 6 * s} ${y + 8 * s}" stroke="${on ? RUNE : '#7a8aa0'}" stroke-width="${2.4 * s}" fill="none" stroke-linecap="round"/>`;
EBA_ART.grimhorn = (st = {}) => { const id = uid('gh', st), stp = st.stampede, bel = st.bellow, a = ani(st);
  const F = ['#d8945e', '#9a4e28', '#4a1e0c'];
  const d = defs(cdefs(id) + lg(id + 'f', F[0], F[1], false, F[2]) + lg(id + 'fd', '#7a3a1c', '#341208') + lg(id + 't', '#fffaf0', '#e0d0a8', false, '#a89268') + lg(id + 'pl', '#d0d4de', '#4e525e', false)
    + glowG(id + 'rg', RUNE, .75) + glowG(id + 're', '#ff3a1a', .9) + glowG(id + 'fl', '#ffa030', .85) + lg(id + 'bl', '#4a6ec0', '#1a2a5a') + lg(id + 'sd', '#9a6a3a', '#3a2010') + lg(id + 'pe', '#f0dcb0', '#b08a5a'));
  /* Beine als eigene Teile (eliteatk): legF/legB nah, legF2/legB2 fern */
  const farLegs = pv('legF2', 126, 150, P('M114 150 L112 204 L136 204 L138 150Z', U(id, 'fd'), 2.2) + P('M111 192 L137 192 L137 199 L111 199Z', '#3a3e48', 1.4))
    + pv('legB2', 203, 150, P('M192 150 L194 204 L216 204 L214 150Z', U(id, 'fd'), 2.2) + P('M193 192 L217 192 L217 199 L193 199Z', '#3a3e48', 1.4));
  const body = P('M64 98 Q70 54 122 46 Q168 36 202 60 Q230 84 228 130 Q226 162 206 178 L84 180 Q60 160 64 98Z', U(id, 'f'), 2.8)
    + shade('M202 62 Q230 84 228 130 Q226 162 206 178 L190 178 Q216 130 202 62Z', F[2], .45)
    + line('M92 74 Q98 92 94 112 M122 64 Q130 86 124 110 M160 58 Q166 82 160 106 M196 78 Q202 100 196 122 M110 120 Q116 140 110 160 M150 118 Q156 140 150 160 M186 128 Q192 148 186 166', F[2], 1.3, .55)
    + P('M80 172 L88 186 L96 174 L104 188 L114 174 L124 188 L134 174 L146 188 L156 174 L168 188 L178 174 L190 186 L200 174 L206 178 L84 180Z', U(id, 'f'), 1.6)
    + P('M98 54 Q110 40 126 44 Q140 34 158 38 Q174 34 190 48 Q178 52 168 48 Q152 52 140 48 Q124 54 112 52 Q104 56 98 54Z', '#f4f8ff', 1.6) + hl('M74 92 Q78 70 96 58', .25);
  const nearLegs = pv('legF', 103, 151, P('M90 150 L86 206 L114 206 L116 152Z', U(id, 'f'), 2.4) + P('M85 190 L115 190 L115 198 L85 198Z', U(id, 'pl'), 1.5) + [92, 100, 108].map(x => E(x, 206, 3.6, 2, '#f0e4c8', 1)).join(''))
    + pv('legB', 183, 151, P('M168 152 L166 206 L196 206 L198 150Z', U(id, 'f'), 2.4) + P('M165 190 L197 190 L197 198 L165 198Z', U(id, 'pl'), 1.5) + [172, 181, 190].map(x => E(x, 206, 3.6, 2, '#f0e4c8', 1)).join(''));
  /* Sattel mit Decke, Fell, Gurt und zwei Fackelhaltern */
  const torch = (x0, y0, x1, y1, far) => line(`M${x0} ${y0} L${x1} ${y1}`, OL, 5) + line(`M${x0} ${y0} L${x1} ${y1}`, far ? '#5a3418' : '#8a5a2a', 2.8)
    + (stp ? '' : glow(x1, y1 - 6, 14, id + 'fl') + P(`M${x1 - 5} ${y1} Q${x1 - 6} ${y1 - 8} ${x1} ${y1 - 16} Q${x1 + 6} ${y1 - 8} ${x1 + 5} ${y1}Z`, '#ff8a2a', 1.3) + P(`M${x1 - 2.4} ${y1} Q${x1 - 2} ${y1 - 5} ${x1} ${y1 - 9} Q${x1 + 2} ${y1 - 5} ${x1 + 2.4} ${y1}Z`, '#ffe08a', 0));
  const saddle = `<g${stp ? ' transform="rotate(13 150 64)"' : ''}>` + torch(186, 50, 194, 20, 1) + P('M118 50 Q148 42 182 46 L188 94 Q152 100 114 96Z', U(id, 'bl'), 2.2)
    + line('M118 90 Q152 94 186 88', '#e8c050', 1.8) + line('M122 58 L120 88 M140 54 L140 92 M160 52 L162 92 M178 52 L182 88', '#122048', 1.1, .6)
    + P('M122 52 Q150 58 178 50 L184 62 Q150 70 118 64Z', U(id, 'pe'), 1.6)
    + P('M128 50 Q150 56 172 48 L178 30 Q172 40 164 42 Q150 46 136 42 Q130 38 124 34Z', U(id, 'sd'), 2) + P('M120 36 L128 30 L132 44 L124 46Z', U(id, 'sd'), 1.6)
    + (stp ? P('M146 96 L154 96 L150 120 L144 118Z', '#4a2a14', 1.4) : P('M146 94 L154 94 L156 178 L148 178Z', '#4a2a14', 1.4) + P('M145 132 L157 132 L157 142 L145 142Z', U(id, 'b'), 1.2))
    + torch(178, 46, 182, 14, 0) + '</g>';
  const ear = P('M96 64 Q120 60 118 94 Q106 102 94 92Z', U(id, 'fd'), 2);
  const head = P('M34 106 Q28 64 58 50 Q86 42 100 62 Q108 82 102 110 Q92 124 70 126 Q46 124 34 106Z', U(id, 'f'), 2.6)
    + P('M50 54 Q54 36 68 42 Q74 32 86 42 Q94 38 98 54 Q86 46 74 50 Q62 46 50 54Z', U(id, 'f'), 1.8)
    + P('M42 68 Q58 52 86 56 L90 82 Q66 78 46 88Z', U(id, 'pl'), 2) + rivets([[46, 70], [84, 60], [86, 78], [50, 84]], '#c8a040', 1.6) + rune(66, 70, .62, !stp, id) + hl('M46 70 Q58 58 78 58', .3);
  const eyeS = stp ? glow(56, 94, 9, id + 're') + E(56, 94, 3.8, 2.6, '#ff3a1a', 1.2) + line('M48 86 L62 90', OL, 2.6) : E(56, 94, 3.4, 3, '#1a0e08', 1.2) + C(55, 93, 1, '#fff', 0) + line('M49 88 Q56 86 62 89', F[2], 1.6);
  const tuskFar = P('M54 112 Q30 142 4 126 Q0 122 4 120 Q28 130 48 106Z', U(id, 't'), 2);
  const trunkD = bel ? 'M30 98 Q8 96 8 72 Q8 54 20 50 Q28 50 26 58 Q18 64 20 78 Q24 92 48 108Z' : stp ? 'M30 98 Q14 120 6 140 Q0 152 6 158 Q14 160 16 150 Q22 130 46 108Z' : 'M30 98 Q18 124 20 152 Q20 170 12 176 Q6 182 12 188 Q22 192 28 180 Q32 168 32 150 Q32 126 48 108Z';
  const trunk = P(trunkD, U(id, 'f'), 2.4) + (bel ? line('M14 70 L24 72 M16 82 L26 82 M22 92 L32 90', F[2], 1.2, .7) : stp ? line('M18 124 L28 128 M10 140 L20 144', F[2], 1.2, .7) : line('M22 120 L32 122 M20 134 L31 135 M20 148 L32 148 M21 162 L31 160', F[2], 1.2, .7));
  const tusk = P('M60 116 Q40 152 10 142 Q4 138 8 134 Q36 140 52 110Z', U(id, 't'), 2.2) + P('M34 136 L40 130 L46 138 L40 144Z', U(id, 'pl'), 1.4) + P('M22 140 L27 135 L31 142 L26 146Z', U(id, 'pl'), 1.3) + hl('M50 124 Q40 138 20 140', .4);
  const mouth = line('M48 114 Q56 120 64 116', OL, 1.6);
  const breath = bel ? puff(10, 40, 9, id, .9) + puff(-4, 30, 7, id, .8) + [[30, 30], [6, 60], [44, 40], [-6, 46], [20, 18]].map(([x, y]) => C(x, y, 1.6, '#fff', .8)).join('') : '';
  const snort = stp ? puff(4, 166, 6, id, .8) + puff(-6, 160, 4.4, id, .7) : '';
  const HP = [98, 96];   // Nacken: Kopf, Rüssel und Stoßzähne drehen sich hier (eliteatk 'head', Rüssel zusätzlich 'trunk')
  const fig = farLegs + pv('head', HP[0], HP[1], tuskFar) + body + saddle + nearLegs + pv('head', HP[0], HP[1], ear + head + eyeS + pv('trunk', 40, 104, trunk + anc('trunk', bel ? 12 : stp ? 6 : 12, bel ? 52 : stp ? 156 : 184)) + mouth + tusk + anc('tusk', 10, 140) + breath + snort) + anc('saddle', 150, 44);
    /* beritten: 50 px Kopffreiheit oben, damit der Reiter (Overlay) unter der HP-Leiste sitzt; Stampede ohne Reiter = normale Höhe */
  return stp ? svg(236, 216, d + shadow(126, 207, 102, 7) + `<g transform="rotate(-6 206 206)">${fig}</g>`) : svg(236, 266, d + `<g transform="translate(0 50)">${shadow(126, 207, 102, 7)}${fig}</g>`);
};
EBA_STATES.grimhorn = [['Grimhorn (beritten)', {}], ['Bellow', {bellow:1}], ['Stampede', {stampede:1}]];

/* Brann Frostbeard: stehend (Standard / dismounted) oder klein im Sattel (mounted, Overlay) */
EBA_ART.grimrider = (st = {}) => { const id = uid('gr', st), mt = st.mounted, dis = st.dismounted;
  const pal = {m:'#5a6a8a', md:'#222a42', ml:'#9aaac8', beard:'#c4ecff', beardD:'#3e7ab0', skin:'#f0c8a0'};
  const d = defs(cdefs(id) + lg(id + 'cl', pal.ml, pal.m, false, pal.md) + lg(id + 'cl2', mix(pal.m, '#000', .2), mix(pal.md, '#000', .3)) + lg(id + 'fu', '#e8d0a0', '#8a6a3a')
    + lg(id + 'hn', '#f4ead0', '#b8a070') + lg(id + 'sh', '#9a6a3a', '#4a2a12') + lg(id + 'sp', '#e8ecf4', '#6a7080'));
  const legs = mt ? P('M60 166 Q40 172 38 190 L56 194 Q60 180 80 176Z', U(id, 'cl2'), 2.2) + P('M34 186 L58 188 L58 206 L28 206 Q26 196 34 194Z', '#2a1a10', 1.8)
    : P('M58 176 L56 204 L80 204 L80 178Z', U(id, 'cl2'), 2.2) + P('M90 178 L90 204 L114 204 L112 176Z', U(id, 'cl'), 2.2) + P('M50 202 L82 202 L82 210 L48 210Z', '#2a1a10', 1.8) + P('M88 202 L120 202 L122 210 L88 210Z', '#2a1a10', 1.8);
  const body = P('M48 108 Q84 92 122 108 L128 170 Q86 186 42 170Z', U(id, 'cl'), 2.6) + shade('M108 102 L122 108 L128 170 Q118 176 110 176 Q118 140 108 102Z', pal.md, .5)
    + line('M56 122 q4 3 8 0 q4 3 8 0 q4 3 8 0 q4 3 8 0 q4 3 8 0 q4 3 8 0 M54 134 q4 3 8 0 q4 3 8 0 q4 3 8 0 q4 3 8 0 q4 3 8 0 q4 3 8 0 q4 3 8 0', '#2a3450', 1, .6)
    + P('M44 150 L126 150 L127 162 L43 162Z', '#4a2a14', 1.8) + P('M78 148 L92 148 L92 164 L78 164Z', U(id, 'b'), 1.6) + hl('M52 116 Q48 140 50 160', .18)
    + P('M44 112 Q60 96 84 100 Q110 96 126 112 Q118 120 106 114 Q96 122 84 116 Q72 122 62 114 Q52 122 44 112Z', U(id, 'fu'), 2);
  const spear = `<g transform="rotate(26 128 70)">${line('M156 70 L52 70', OL, 5.6)}${line('M156 70 L52 70', '#8a5a2a', 3.2)}${P('M54 64 L30 70 L54 76 L50 70Z', U(id, 'sp'), 1.6)}${P('M150 66 L162 62 L160 70 L162 78 L150 74Z', '#c84a3a', 1.2)}</g>`;
  const backArm = limb('M116 112 Q132 96 128 72', 9, U(id, 'cl')) + C(128, 70, 6, pal.skin, 1.8);
  const horn = P('M110 154 Q126 156 134 170 L128 174 Q120 162 108 162Z', U(id, 'hn'), 1.8) + P('M130 168 L138 166 L138 178 L128 176Z', U(id, 'b'), 1.4);
  const look = {skin:pal.skin, beard:pal.beard, beardD:pal.beardD, W:17.5, bst:'braid', st:'handle', nose:'broad', brow:'bushy', helm:'horned', hc:'#a8aeb8', mouth:dis ? 'open' : 'snarl', age:1, eye:{c:'#3a9ae8'}};
  const head = typeof DWARF_HEAD !== 'undefined' ? DWARF_HEAD.draw(EBA, id, look, 85, 84, 1.38) : '';
  const frontArm = limb('M54 116 Q42 130 44 142', 10, U(id, 'cl'));
  const shield = C(40, 146, 32, U(id, 's'), 2.6) + C(40, 146, 26, U(id, 'sh'), 1.6) + line('M16 138 L64 138 M15 154 L65 154', '#3a2410', 1.2, .7)
    /* Mammutkopf-Wappen */
    + E(26, 138, 7, 9, '#c8d4e4', 1.3) + E(54, 138, 7, 9, '#c8d4e4', 1.3) + P('M28 140 Q28 124 40 124 Q52 124 52 140 Q52 146 46 148 L44 166 Q40 170 38 164 L36 148 Q28 146 28 140Z', '#e8eef8', 1.4)
    + P('M35 146 Q22 150 24 162 Q28 153 37 150Z', '#fff4d8', 1.2) + P('M45 146 Q58 150 56 162 Q52 153 43 150Z', '#fff4d8', 1.2)
    + C(35, 136, 1.4, OL, 0) + C(45, 136, 1.4, OL, 0) + rivets([[40, 118], [40, 174], [14, 146], [66, 146]], '#c8a040', 2) + hl('M18 130 Q24 120 34 116', .3);
  const dust = dis ? puff(26, 204, 7, id, .7, '#e8e4dc') + puff(120, 206, 6, id, .6, '#e8e4dc') : '';
  const headG = dis ? `<g transform="rotate(9 85 70)">${head}</g>` : head;
  /* Teile (eliteatk): arm = Speerarm (Schulter 116,112), horn (Gürtel), shield = Schildarm (54,116), head */
  const body2 = pv('arm', 116, 112, pv('spear', 128, 70, spear + anc('spear', 40, 27)) + backArm) + legs + body + pv('horn', 112, 158, horn + anc('hornM', 134, 172)) + pv('head', 85, 104, headG) + pv('shield', 54, 116, frontArm + shield) + dust + anc('seat', 85, 172);
  return mt ? svg(98, 141, d + body2, '0 0 150 216') : svg(150, 216, d + shadow(76, 208, 60, 6) + body2);
};
EBA_STATES.grimrider = [['Brann (im Sattel)', {mounted:1}], ['Brann stehend', {}], ['Dismounted', {dismounted:1}]];

/* ====================================================================== The Grand Marionettist (ersetzt Brass Hydra, Rev. 2) */
/* EINE Figur: überlanger Messing-Puppenspieler im roten Frack, Zylinder mit Zahnrad-Hutband, Porzellan-Theatermaske (links lachend,
   rechts weinend). Vier dünne Gliederarme: oben das goldene Spielkreuz, unten Taktstock und graue Uhrwerk-Puppe. Stelzenbeine mit
   Kniefedern, Brust = offene Spieluhr (Walze dreht sich).
   st: {tangle} Fäden schießen nach vorn · {curtain} Curtain Call (Verbeugung, Kreuz hoch, Vorhang hängt vom Kreuz, weinende Seite vorn,
       Fäden straff) · {hurt:1} unter 2/3 (1 Faden gerissen, Frack eingerissen) · {hurt:2} unter 1/3 (2 Fäden gerissen, Frack zerfetzt,
       Maske gesprungen, unterer Arm schlaff, Walze stottert) · {snap} Moment des Reißens (Funken) · {used:[i…]} Fadenösen, deren Faden
       gerade zu einem Helden läuft (Overlay), dort hängt kein eigener Faden.
   Anker 's0'…'s3' = Fadenösen am Kreuz → MARIO_STRINGS.overlay zieht von dort die Fäden zu den Helden. */
const MR_COAT = ['#ff6a64', '#d0202e', '#5a0812'], MR_STR = '#ffe48a';
const mrPt = (cx, cy, rot, x, y) => { const r = rot * Math.PI / 180; return [cx + x * Math.cos(r) - y * Math.sin(r), cy + x * Math.sin(r) + y * Math.cos(r)]; };
const mrRot = ([x, y], deg, ox, oy) => { const r = deg * Math.PI / 180, dx = x - ox, dy = y - oy; return [ox + dx * Math.cos(r) - dy * Math.sin(r), oy + dx * Math.sin(r) + dy * Math.cos(r)]; };
/* Faden: dunkle Kontur + Gold */
const mrStr = (d, w = 1.3, x = '') => `<path d="${d}" stroke="${OL}" stroke-width="${n(w + 1.6)}" fill="none" stroke-linecap="round" opacity=".85"${x}/><path d="${d}" stroke="${MR_STR}" stroke-width="${w}" fill="none" stroke-linecap="round"${x}/>`;
/* Gliederarm: Schulter → Ellbogen (Knick bend) → Hand; Messingstab mit Gelenkkugeln, weißer Handschuh */
const mrArm = (s, h, bend, id, w = 3.4, glove = 1) => { const mx = (s[0] + h[0]) / 2, my = (s[1] + h[1]) / 2, dx = h[0] - s[0], dy = h[1] - s[1], L = Math.hypot(dx, dy) || 1;
  const e = [mx - dy / L * bend, my + dx / L * bend];
  return limb(`M${n(s[0])} ${n(s[1])} L${n(e[0])} ${n(e[1])} L${n(h[0])} ${n(h[1])}`, w, U(id, 'bv')) + C(e[0], e[1], 2.8, BR[1], 1.2) + C(s[0], s[1], 3, BR[2], 1.2)
    + (glove ? C(h[0], h[1], 4.2, '#f6f2ea', 1.4) + line(`M${n(h[0] - 2)} ${n(h[1] - 1.5)} L${n(h[0] + 1.5)} ${n(h[1] - 1.5)}`, '#b8b0a4', .8) : ''); };
/* Porzellan-Theatermaske: links lachend, rechts weinend; flip = weinende Seite nach vorn (links) */
const mrMask = (cx, cy, id, flip, crack) => {
  const laugh = P(`M${cx - 10} ${cy - 3} Q${cx - 6} ${cy - 9} ${cx - 2} ${cy - 3} Q${cx - 6} ${cy - 6} ${cx - 10} ${cy - 3}Z`, '#1e1018', 1.1)
    + P(`M${cx} ${cy + 6} Q${cx - 6} ${cy + 12} ${cx - 11} ${cy + 3} Q${cx - 6} ${cy + 7} ${cx} ${cy + 6}Z`, '#3a0a12', 1.1)
    + E(cx - 8, cy + 3, 2.6, 1.6, '#ff8a8a', 0, ' opacity=".6"') + line(`M${cx - 11} ${cy - 8} Q${cx - 6} ${cy - 12} ${cx - 2} ${cy - 8}`, BR[2], 1.3);
  const weep = P(`M${cx + 2} ${cy - 4} Q${cx + 6} ${cy + 1} ${cx + 10} ${cy - 4} Q${cx + 6} ${cy - 2} ${cx + 2} ${cy - 4}Z`, '#1e1018', 1.1)
    + P(`M${cx} ${cy + 9} Q${cx + 5} ${cy + 6} ${cx + 9} ${cy + 12} Q${cx + 5} ${cy + 8.4} ${cx} ${cy + 9}Z`, '#3a0a12', 1.1)
    + P(`M${cx + 7} ${cy + 1} Q${cx + 9} ${cy + 5} ${cx + 7} ${cy + 6.4} Q${cx + 5} ${cy + 5} ${cx + 7} ${cy + 1}Z`, '#6ac8ff', .9)
    + line(`M${cx + 2} ${cy - 9} Q${cx + 7} ${cy - 10} ${cx + 11} ${cy - 6}`, BR[2], 1.3);
  const face = E(cx, cy, 12.5, 16.5, U(id, 'ms'), 2) + line(`M${cx} ${cy - 15} L${cx} ${cy + 15}`, '#c8b8a0', .8, .8) + laugh + weep
    + (crack ? line(`M${cx + 6} ${cy - 15} L${cx + 3} ${cy - 9} L${cx + 7} ${cy - 5} L${cx + 4} ${cy + 1}`, '#3a2a2a', 1) : '') + hl(`M${cx - 9} ${cy - 10} Q${cx - 10} ${cy - 2} ${cx - 8} ${cy + 6}`, .5, 1);
  return flip ? `<g transform="translate(${2 * cx} 0) scale(-1 1)">${face}</g>` : face; };
/* goldenes Spielkreuz (lokal: Querbalken ±24 bei y 0, Längsbalken y −14…20, zweiter Querbalken ±12 bei y 12) */
const MR_EYES = [[-23, 2.4], [23, 2.4], [-11, 14.4], [11, 14.4]];
const mrCross = (cx, cy, rot, id, glowOn) => { const bar = (d, w) => `<path d="${d}" stroke="${OL}" stroke-width="${w + 3}" stroke-linecap="round"/><path d="${d}" stroke="#e8b440" stroke-width="${w}" stroke-linecap="round"/>`;
  return `<g transform="translate(${n(cx)} ${n(cy)}) rotate(${rot})">${glowOn ? glow(0, 4, 34, id + 'sg') : ''}${bar('M-24 0 L24 0', 4.6)}${bar('M0 -14 L0 20', 4.6)}${bar('M-12 12 L12 12', 3.6)}`
    + C(-25, 0, 3, BR[0], 1.2) + C(25, 0, 3, BR[0], 1.2) + C(0, -15, 3, BR[0], 1.2) + C(0, 0, 2.6, BR[2], 1.1)
    + MR_EYES.map(([x, y]) => C(x, y, 1.5, 'none', 0, ` stroke="${BR[3]}" stroke-width="1.2"`)).join('') + line('M-22 -1.1 L22 -1.1 M-1.1 -12 L-1.1 18', '#fff3b0', .9, .7) + line('M-22 1.3 L22 1.3', '#9a6418', .8, .6) + '</g>'; };

EBA_ART.marionettist = (st = {}) => { const id = uid('mn', st), a = ani(st), tg = st.tangle, cc = st.curtain, hurt = st.hurt || 0, used = st.used || [];
  const d = defs(cdefs(id) + lg(id + 'fr', MR_COAT[0], MR_COAT[1], false, MR_COAT[2]) + lg(id + 'fl', '#8a1020', '#3a040c') + rg(id + 'ms', '#ffffff', '#e2d4bc', .4, .3, .85)
    + lg(id + 'ht', '#4e4660', '#1c1824', false, '#0a080e') + lg(id + 'cr', '#fff2a8', '#e8b038', true, '#9a6418') + glowG(id + 'sg', '#ffd860', .55)
    + lg(id + 'cv', '#e8404a', '#a8101e', false, '#4a0610') + lg(id + 'pp', '#c8ccd4', '#6a707c') + glowG(id + 'mb', '#ffc860', .7)
    + `<clipPath id="${id}cy"><rect x="85" y="101" width="13" height="10" rx="2"/></clipPath>`);
  const HIP = [92, 152], lean = cc ? -15 : 0;
  /* Pose: Kreuz-Mitte + Drehung (vor der Verbeugungsdrehung) */
  const [kx, ky, kr] = tg ? [24, 58, -22] : cc ? [60, 8, -4] : [40, 38, -8];
  const eyes = MR_EYES.map(([x, y]) => mrRot(mrPt(kx, ky, kr, x, y), lean, HIP[0], HIP[1]));
  const snapped = hurt >= 2 ? [2, 3] : hurt >= 1 ? [3] : [];
  /* ---- Rückseite: Vorhang (Curtain Call) hängt am Kreuz */
  const curtain = cc ? (() => { const [l, r] = [mrPt(kx, ky, kr, -23, 3), mrPt(kx, ky, kr, 23, 3)], B = 96, w = r[0] - l[0];
    const sc = Array.from({length:4}, (_, i) => { const x0 = l[0] + 2 + i * (w - 2) / 4; return `Q${n(x0 + (w - 2) / 8)} ${B + 8} ${n(x0 + (w - 2) / 4)} ${B}`; }).join(' ');
    return P(`M${n(l[0])} ${n(l[1])} L${n(r[0])} ${n(r[1])} Q${n(r[0] + 3)} ${n((r[1] + B) / 2)} ${n(r[0])} ${B} L${n(l[0] + 2)} ${B} Q${n(l[0] - 3)} ${n((l[1] + B) / 2)} ${n(l[0])} ${n(l[1])}Z`, U(id, 'cv'), 2)
      + `<path d="M${n(l[0] + 2)} ${B} ${sc} Z" fill="${MR_COAT[1]}" stroke="${OL}" stroke-width="1.4"/>`
      + [.25, .5, .75].map(t => line(`M${n(l[0] + w * t)} ${n(l[1] + 4)} Q${n(l[0] + w * t + (t - .5) * 6)} ${n((l[1] + B) / 2)} ${n(l[0] + w * t)} ${B + 3}`, '#5a0812', 1.5, .75)).join('')
      + hl(`M${n(l[0] + 4)} ${n(l[1] + 8)} Q${n(l[0] + 2)} ${n((l[1] + B) / 2)} ${n(l[0] + 4)} ${B - 6}`, .25)
      + Array.from({length:8}, (_, i) => C(l[0] + 4 + i * (w - 6) / 7, B + 5, 1.6, BR[0], .8)).join(''); })() : '';
  /* ---- obere Arme (hinterer zuerst) + Kreuz */
  const top = mrPt(kx, ky, kr, 0, -13), bot = mrPt(kx, ky, kr, 0, 19);
  const armBackUp = mrArm([100, 88], top, tg ? -10 : cc ? 12 : -14, id);
  const armFrontUp = mrArm([78, 92], bot, tg ? 10 : cc ? -8 : 12, id);
  /* ---- Fäden am Kreuz: frei hängend (idle) / nach vorn geschossen (Tangle) / straff (Curtain Call) / gerissen */
  const strs = eyes.map((p, i) => { if(used.includes(i)) return '';
    const [x, y] = p;
    if(snapped.includes(i)) return mrStr(`M${n(x)} ${n(y)} L${n(x - 1)} ${n(y + 7)} L${n(x + 1.5)} ${n(y + 9)} L${n(x - .5)} ${n(y + 11)}`, 1.1) + (st.snap ? sparks(x, y + 11, .55) : '');
    if(tg) return mrStr(`M${n(x)} ${n(y)} L${n(x - 64 - i * 6)} ${n(y - 10 + i * 6)}`, 1.5) + line(`M${n(x - 40)} ${n(y - 13 + i * 6)} L${n(x - 54)} ${n(y - 15 + i * 6)}`, '#fff6c8', 1, .7);
    if(cc) return mrStr(`M${n(x)} ${n(y)} L${n(x - 46 - i * 4)} ${n(y + 30 + i * 4)}`, 1.5);
    const L = [34, 42, 28, 36][i], sw = [3, -3, 2.5, -2.5][i], dd = s => `M${n(x)} ${n(y)} Q${n(x + s)} ${n(y + L * .6)} ${n(x + s * .6)} ${n(y + L)}`;
    const hook = `<g>${C(x, y + L + 2, 1.8, 'none', 0, ` stroke="${OL}" stroke-width="2.4"`)}${C(x, y + L + 2, 1.8, 'none', 0, ` stroke="${BR[1]}" stroke-width="1.1"`)}${a ? `<animateTransform attributeName="transform" type="translate" values="0 0;${sw * .6} 0;0 0" dur="${2.6 + i * .3}s" repeatCount="indefinite"/>` : ''}</g>`;
    return `<path d="${dd(sw)}" stroke="${OL}" stroke-width="2.6" fill="none" opacity=".8">${a ? `<animate attributeName="d" values="${dd(sw)};${dd(-sw)};${dd(sw)}" dur="${2.6 + i * .3}s" repeatCount="indefinite"/>` : ''}</path>`
      + `<path d="${dd(sw)}" stroke="${MR_STR}" stroke-width="1.1" fill="none">${a ? `<animate attributeName="d" values="${dd(sw)};${dd(-sw)};${dd(sw)}" dur="${2.6 + i * .3}s" repeatCount="indefinite"/>` : ''}</path>` + hook; }).join('');
  const cross = mrCross(kx, ky, kr, id, tg || cc);
  /* ---- Frack-Schwalbenschwänze (hinter den Beinen) */
  const tailD = hurt >= 2 ? 'M96 136 L106 134 Q112 160 116 182 L110 178 L112 188 L104 180 L102 190 Q98 166 96 150Z' : hurt ? 'M96 136 L106 134 Q114 168 124 208 L117 199 L118 205 L112 200 L108 212 Q100 176 96 150Z'
    : 'M96 136 L106 134 Q114 168 124 208 L114 200 L108 212 Q100 176 96 150Z';
  const tails = P(tailD, U(id, 'fr'), 2) + shade(hurt >= 2 ? 'M104 140 Q110 164 112 186 L108 180 Q104 160 100 142Z' : 'M104 140 Q112 172 120 204 L114 200 Q106 170 100 142Z', MR_COAT[2], .5)
    + (hurt ? line(hurt >= 2 ? 'M110 178 L114 186 M104 180 L104 188' : 'M117 199 L120 206 M112 200 L113 207', '#ffb0a0', .8, .8) : '');
  /* ---- Beine: schwarze Hose, Messing-Stelzen mit Kniefeder */
  const spring = (x, y) => line(`M${x - 3} ${y - 4} L${x + 3} ${y - 2} L${x - 3} ${y} L${x + 3} ${y + 2} L${x - 3} ${y + 4}`, OL, 3.6) + line(`M${x - 3} ${y - 4} L${x + 3} ${y - 2} L${x - 3} ${y} L${x + 3} ${y + 2} L${x - 3} ${y + 4}`, BR[1], 1.6);
  const leg = (hx, kx2, ax, sx, back) => limb(`M${hx} 152 L${kx2} 184`, 6.4, back ? '#1a1620' : '#2e2838') + spring(kx2, 189) + limb(`M${kx2} 194 L${ax} 238`, 3.4, back ? BR[2] : U(id, 'bv'))
    + C(ax, 238, 3, BR[1], 1.2) + P(`M${ax + 5} 236 L${ax + 6} 244 L${sx} 245 Q${sx - 4} 243 ${sx + 2} 239 Q${ax - 6} 238 ${ax - 2} 236Z`, back ? '#1a1418' : '#2a1e26', 1.6) + C(sx + 4, 241, 1.4, BR[0], 0);
  const legs = pv('legB', 98, 152, leg(98, 108, 114, 100, 1)) + pv('legF', 87, 152, leg(87, 78, 70, 54, 0));
  /* ---- Rumpf: roter Frack, Revers, Spieluhr-Brust, Epauletten, Knöpfe */
  const torso = P('M73 86 Q91 79 109 85 L104 118 Q101 138 103 150 L81 150 Q83 136 80 118Z', U(id, 'fr'), 2.4) + shade('M100 86 L109 85 L104 118 Q101 138 103 150 L96 150 Q96 120 100 86Z', MR_COAT[2], .45)
    + P('M76 88 L85 95 L85 128 L80 122 L79 104Z', U(id, 'fl'), 1.4) + P('M106 87 L98 95 L98 128 L103 122 L104 104Z', U(id, 'fl'), 1.4)
    + glow(91, 108, 14, id + 'mb') + P('M83 96 L100 96 L100 124 L83 124Z', '#1e140e', 1.8) + P('M83 96 L100 96 L100 99 L83 99Z', U(id, 'b'), 1) + P('M83 121 L100 121 L100 124 L83 124Z', U(id, 'b'), 1)
    + `<rect x="85" y="101" width="13" height="10" rx="2" fill="url(#${id}b)" stroke="${OL}" stroke-width="1.2"/>`
    + `<g clip-path="url(#${id}cy)"><g>${[0, 1, 2, 3, 4, 5].map(k => [87, 90.5, 94, 96.5].map((x, j) => C(x + (k + j) % 2, 99 + k * 4 + j % 2 * 2, .9, '#5e3a18', 0)).join('')).join('')}`
    + (a ? `<animateTransform attributeName="transform" type="translate" values="0 0;0 -8" dur="${hurt >= 2 ? '1.6' : '1.2'}s"${hurt >= 2 ? ' calcMode="discrete" keyTimes="0;.7"' : ''} repeatCount="indefinite"/>` : '') + '</g></g>'
    + line('M86 114 L86 119 M88.5 114 L88.5 119 M91 114 L91 119 M93.5 114 L93.5 119 M96 114 L96 119', '#c8ccd8', 1.1)
    + rivets([[85, 97.5], [98, 97.5], [85, 122.5], [98, 122.5]], BR[0], .9)
    + rivets([[86, 134], [97, 134], [86, 142], [97, 142]], BR[0], 1.4)
    + E(75, 87, 6, 3.2, U(id, 'b'), 1.4) + line('M70 89 L70 93 M73 90 L73 94 M76 90 L76 94 M79 89 L79 93', BR[1], 1.1)
    + (hurt >= 2 ? '' : E(107, 85, 5.4, 3, U(id, 'b'), 1.4) + line('M103 87 L103 91 M106 88 L106 92 M109 88 L109 92', BR[1], 1.1))
    + hl('M78 92 Q80 110 82 136', .22)
    + (hurt ? P('M93 124 L97 119 L99 125 L103 118 L105 126 L103 134 L106 140 L101 146 L98 141 L94 146 L95 136 L92 131Z', '#1e140e', 1.4)
      + line('M95 127 L103 125 M95 132 L103 131 M95 137 L102 137 M96 142 L100 142', BR[1], 1.3) + P('M103 118 L109 121 L106 131 L104 126Z', MR_COAT[2], 1.2)
      + line('M101 146 Q104 152 100 157', '#e86a6a', 1) : '')
    + (hurt >= 2 ? P('M76 98 L81 102 L78 108 L83 113 L79 119 L83 126 L77 124 L75 112Z', '#1e140e', 1.3) + line('M77 104 L80 106 M77 110 L80 112 M78 117 L81 119', BR[1], 1.2)
      + line('M76 124 Q73 130 75 136', '#e86a6a', 1) : '')
    + C(92, 152, 5.4, U(id, 'b'), 1.6) + C(92, 152, 2, BR[3], 0);
  /* ---- Kopf: Messinghals, Kragen + Fliege, Maske, Zylinder mit Zahnrad-Hutband */
  const head = line('M91 66 L91 84', OL, 5.6) + line('M91 66 L91 84', BR[1], 3.2)
    + P('M84 80 L91 86 L98 80 L97 86 L91 89 L85 86Z', '#f6f2ea', 1.2) + P('M85 84 L91 87 L85 90Z', '#1a1220', 1) + P('M97 84 L91 87 L97 90Z', '#1a1220', 1) + C(91, 87, 1.6, MR_COAT[1], .9)
    + mrMask(91, 50, id, cc, hurt >= 2)
    + `<g transform="rotate(${hurt >= 2 ? 8 : 5} 91 34)">` + P('M79 33 L81 3 Q92 -1 103 3 L104 33Z', U(id, 'ht'), 2) + (hurt >= 2 ? P('M81 8 L86 12 L82 15Z', '#0a080e', 1) : '')
    + P('M80 22 L104 22 L104 29 L80 29Z', U(id, 'c'), 1.4) + gear(97, 25.5, 3.6, 7, BR[0], {th:1.4, nohl:1, sw:1}) + E(92, 33, 19, 3.8, U(id, 'ht'), 1.8) + hl('M84 6 L83 20', .3) + '</g>';
  /* ---- untere Arme: Taktstock vorn, graue Uhrwerk-Puppe hinten (unter 1/3 hängt der Arm schlaff) */
  const bHand = hurt >= 2 ? [106, 150] : cc ? [130, 126] : [128, 136];
  const doll = (() => { const [x, y] = bHand;
    const fig = line(`M${x} ${y + 3} L${x + 1} ${y + 9}`, MR_STR, .9) + C(x + 1, y + 13, 4.4, U(id, 'pp'), 1.3) + line(`M${x - 1} ${y + 12} L${x + 3} ${y + 14} M${x + 3} ${y + 12} L${x - 1} ${y + 14}`, OL, .7)
      + P(`M${x - 3} ${y + 17} L${x + 5} ${y + 17} L${x + 4} ${y + 29} L${x - 2} ${y + 29}Z`, U(id, 'pp'), 1.3) + C(x + 1, y + 22, 1.4, BR[1], .6)
      + limb(`M${x - 3} ${y + 19} L${x - 5} ${y + 28}`, 1.8, '#9aa0ac') + limb(`M${x + 5} ${y + 19} L${x + 7} ${y + 28}`, 1.8, '#9aa0ac')
      + limb(`M${x} ${y + 29} L${x - 1} ${y + 40}`, 2, '#8a909c') + limb(`M${x + 3} ${y + 29} L${x + 4} ${y + 40}`, 2, '#8a909c');
    return `<g>${fig}${a ? `<animateTransform attributeName="transform" type="rotate" values="-6 ${x} ${y};6 ${x} ${y};-6 ${x} ${y}" dur="${hurt >= 2 ? 1.4 : 2.4}s" repeatCount="indefinite"/>` : ''}</g>`; })();
  const armBackLow = mrArm([102, 106], bHand, hurt >= 2 ? 2 : 10, id, 3);
  const fHand = tg ? [46, 104] : cc ? [56, 140] : [50, 114], tip = tg ? [26, 98] : cc ? [40, 154] : [30, 94];
  const armFrontLow = mrArm([82, 108], fHand, tg ? -8 : cc ? 6 : -12, id, 3)
    + line(`M${fHand[0]} ${fHand[1]} L${tip[0]} ${tip[1]}`, OL, 3.4) + line(`M${fHand[0]} ${fHand[1]} L${tip[0]} ${tip[1]}`, '#2a1e26', 1.8) + C(tip[0], tip[1], 1.6, '#f6f2ea', .8);
  /* ---- Ober­körper als Gruppe (Atmen/Wiegen, Verbeugung) */
  const sway = a && !cc ? `<animateTransform attributeName="transform" type="rotate" values="${lean - 1.3} 92 152;${lean + 1.3} 92 152;${lean - 1.3} 92 152" dur="3.4s" repeatCount="indefinite"/>` : '';
  const upper = `<g${lean && !sway ? ` transform="rotate(${lean} 92 152)"` : ''}>${sway}${pv('cross', 89, 90, curtain + armBackUp)}${pv('back', 102, 106, armBackLow + doll)}${tails}</g>`;
  const upperF = `<g${lean && !sway ? ` transform="rotate(${lean} 92 152)"` : ''}>${sway}${torso}${pv('head', 91, 84, head)}${pv('arm', 82, 108, armFrontLow + anc('baton', tip[0], tip[1]))}${pv('cross', 89, 90, armFrontUp + cross + strs + anc('xc', kx, ky))}</g>`;
  const fx = st.snap ? snapped.map(i => sparks(eyes[i][0], eyes[i][1] + 4, .7)).join('') : '';
  return svg(172, 256, d + shadow(92, 247, 40, 5) + upper + legs + upperF + fx + eyes.map((p, i) => anc('s' + i, p[0], p[1])).join(''));
};
EBA_STATES.marionettist = [['Idle', {}], ['Tangle', {tangle:1}], ['Curtain Call', {curtain:1}], ['unter 2/3 (1 Faden)', {hurt:1}], ['unter 1/3 (2 Fäden)', {hurt:2}], ['Snap (Moment)', {hurt:1, snap:1}]];

/* Strings: Status-Symbol (Helden-Debuff, 40er-viewBox wie DE_ICON) + Faden-Overlay Kreuz → Held (Seitenkoordinaten, Laufzeit-SVG) */
window.MARIO_STRINGS = {
  col:'#e8c050',
  icon:() => { const K = '#0a0614', S = MR_STR, bar = d => `<path d="${d}" stroke="${K}" stroke-width="7.6" stroke-linecap="round"/><path d="${d}" stroke="#e8b440" stroke-width="4.4" stroke-linecap="round"/>`,
      str = d => `<path d="${d}" stroke="${K}" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${S}" stroke-width="1.7" fill="none" stroke-linecap="round"/>`,
      ring = (x, y) => `<circle cx="${x}" cy="${y}" r="2.4" fill="#e8b440" stroke="${K}" stroke-width="1.4"/>`;
    return `<svg width="18" height="18" viewBox="1 0 38 40">${str('M8 13 Q6 23 9 32')}${str('M20 24 L20 35')}${str('M32 13 Q34 20 31 27')}${ring(9, 33)}${ring(20, 36)}${ring(31, 28)}`
      + `${bar('M6 12 L34 12')}${bar('M20 4 L20 23')}<path d="M8 10.6 L32 10.6" stroke="#fff3b8" stroke-width="1.1" opacity=".8" stroke-linecap="round"/><circle cx="20" cy="12" r="2.4" fill="#a8701a" stroke="${K}" stroke-width="1.2"/></svg>`; },
  /* from = Faden-Öse am Kreuz, top = Sammelpunkt über dem Helden, pts = Befestigungspunkte (Kopf, vordere Hand, hintere Hand, Knie) – n Fäden,
     mode: 'idle' (leicht durchhängend, wiegt), 'shoot' (schießt aus dem Kreuz heraus), 'taut' (straff, leuchtet) */
  overlay:(from, top, pts, k, mode = 'idle', part = 'all') => {   /* part 'back' = ganzer Faden (Ebene hinter den Einheiten), 'fan' = nur Aufspaltung + Ösen (vor dem Helden) */ const OLs = '#140d0a', taut = mode === 'taut', [fx, fy] = from, [tx, ty] = top;
    const dx = tx - fx, dy = ty - fy, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, sag = taut ? 0 : Math.min(60, L * .14);
    let s = '';
    pts.slice(0, k).forEach((p, i) => { const o = (i - (k - 1) / 2) * 2.2, a0 = [fx + nx * o * .4, fy + ny * o * .4], a1 = [tx + nx * o, ty + ny * o];
      const cpx = (a0[0] + a1[0]) / 2, cpy = (a0[1] + a1[1]) / 2 + sag;
      const fan = part === 'fan', d = fan ? `M${n(a1[0])} ${n(a1[1])} L${n(p[0])} ${n(p[1])}` : `M${n(a0[0])} ${n(a0[1])} Q${n(cpx)} ${n(cpy)} ${n(a1[0])} ${n(a1[1])} L${n(p[0])} ${n(p[1])}`;
      const d2 = fan ? d : `M${n(a0[0])} ${n(a0[1])} Q${n(cpx)} ${n(cpy + (taut ? 0 : 6))} ${n(a1[0])} ${n(a1[1])} L${n(p[0])} ${n(p[1])}`;
      const sw = mode === 'idle' ? `<animate attributeName="d" values="${d};${d2};${d}" dur="${3 + i * .25}s" repeatCount="indefinite"/>` : '';
      const sh = mode === 'shoot' ? ` pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1"` : '', shA = mode === 'shoot' ? `<animate attributeName="stroke-dashoffset" from="1" to="0" dur=".32s" begin="${(i * .05).toFixed(2)}s" fill="freeze"/>` : '';
      s += `<path d="${d}" stroke="${OLs}" stroke-width="3" fill="none" stroke-linecap="round" opacity=".75"${sh}>${sw}${shA}</path>`
        + `<path d="${d}" stroke="${taut ? '#fff2b0' : MR_STR}" stroke-width="${taut ? 1.8 : 1.4}" fill="none" stroke-linecap="round"${sh}>${sw}${shA}</path>`
        + (part === 'back' ? '' : `<circle cx="${n(p[0])}" cy="${n(p[1])}" r="2.6" fill="#e8b440" stroke="${OLs}" stroke-width="1.3"${mode === 'shoot' ? ` opacity="0"><animate attributeName="opacity" from="0" to="1" dur=".05s" begin="${(.3 + i * .05).toFixed(2)}s" fill="freeze"/></circle>` : '/>'}`); });
    if(taut) s = `<g style="filter:drop-shadow(0 0 3px #ffd860)">${s}</g>`;
    return s; }
};

/* ====================================================================== Gearwork Twins */
const twin = (who, st = {}) => { const tick = who === 'tick', id = uid(who, st), M = tick ? CU : AG, a = ani(st), out = st.out, ob = st.offbeat;
  const d = defs(cdefs(id) + lg(id + 'm', M[0], M[1], false, M[3]) + lg(id + 'md', M[2], M[3]) + rg(id + 'df', '#fffaf0', '#e8dcc0', .4, .35, .85) + glowG(id + 'cg', ob ? '#ff3a2a' : '#ffd060', .8));
  const MM = U(id, 'm'), MD = U(id, 'md');
  /* Beine als eigene Teile (eliteatk: legB hinten, legF vorn) */
  const legs = tick ? pv('legB', 90, 148, limb('M90 148 L108 176 L122 204', 6, MD) + C(108, 176, 4.4, U(id, 'b'), 1.4) + P('M114 200 L132 202 L130 208 L112 208Z', '#2a1a10', 1.6))
      + pv('legF', 66, 148, limb('M66 148 L48 174 L34 202', 6, MM) + C(48, 174, 4.4, U(id, 'b'), 1.4) + P('M20 200 L40 198 L40 206 L18 206Z', '#2a1a10', 1.6))
    : pv('legB', 92, 148, limb('M92 148 L100 178 L112 204', 6, MD) + C(100, 178, 4.4, U(id, 'b'), 1.4) + P('M104 200 L124 202 L122 208 L102 208Z', '#2a1a10', 1.6))
      + pv('legF', 66, 148, limb('M66 148 L58 176 L48 204', 6, MM) + C(58, 176, 4.4, U(id, 'b'), 1.4) + P('M34 200 L54 198 L54 206 L32 206Z', '#2a1a10', 1.6));
  const torso = P('M54 86 Q78 76 104 86 L98 132 Q78 140 58 132Z', MM, 2.4) + shade('M92 82 L104 86 L98 132 Q92 136 86 136 Q98 110 92 82Z', M[3], .45)
    + P('M58 130 L98 130 L108 152 L48 152Z', MD, 2) + line('M68 132 L64 152 M78 132 L78 152 M88 132 L92 152', M[3], 1.2, .8)
    + line('M78 86 L78 96', OL, 1.2) + rivets([[62, 92], [96, 92], [64, 124], [94, 124]], BR[0], 1.4) + hl('M60 94 Q58 110 62 126', .22);
  const chest = glow(78, 106, 16, id + 'cg') + pv('gear', 78, 106, gear(78, 106, 9, 10, tick ? U(id, 'c') : U(id, 's'), {th:2.6, hole:ob ? '#5a0a0a' : '#2a1a10', spin:a && !out && !ob ? 3 : 0, dir:tick ? 1 : -1}));
  const sw = `<path d="M0 0 L46 0" stroke="${OL}" stroke-width="4.6" stroke-linecap="round"/><path d="M0 0 L46 0" stroke="#e8eef6" stroke-width="2.4" stroke-linecap="round"/>`;
  const hilt = (x, y, r) => `<g transform="translate(${x} ${y}) rotate(${r})">${`<g transform="translate(-48 0)">${sw}</g>`}${P('M-4 -6 Q4 -8 6 0 Q4 8 -4 6Z', U(id, 'b'), 1.4)}${line('M6 0 L13 0', OL, 4)}${line('M6 0 L13 0', '#5a3418', 2.4)}</g>`;
  /* Tick: tiefer Ausfall nach vorn, Tock: hohe Garde (Spiegelpose) */
  const arms = tick ? pv('back', 98, 92, limb('M98 92 Q118 76 114 56', 6, MD) + C(114, 54, 4, M[1], 1.4)) + pv('arm', 60, 92, limb('M60 92 Q42 106 34 112', 6.4, MM) + hilt(30, 114, 12) + anc('tip', -17, 104))
    : pv('back', 98, 92, limb('M98 92 Q112 108 104 126', 6, MD) + C(104, 128, 4, M[1], 1.4)) + pv('arm', 60, 92, limb('M60 92 Q42 84 40 66', 6.4, MM) + hilt(40, 62, 48) + anc('tip', 8, 26));
  /* Zifferblatt-Kopf: Zeiger synchron (Sync), wild (Out of Sync), roter Zeiger + Sprung (Off Beat) */
  const hx = 78, hy = 52, hr = 23;
  const hand = (ang, len, w, col, spin) => `<g transform="translate(${hx} ${hy}) rotate(${ang})"><path d="M0 3 L0 ${-len}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>${spin ? spinA(spin) : ''}</g>`;
  const ticks = Array.from({length:12}, (_, i) => { const t = i * Math.PI / 6, r0 = i % 3 ? 15 : 13; return `<path d="M${n(hx + Math.sin(t) * r0)} ${n(hy - Math.cos(t) * r0)} L${n(hx + Math.sin(t) * 18)} ${n(hy - Math.cos(t) * 18)}" stroke="#3a2a1a" stroke-width="${i % 3 ? 1.2 : 2.2}"/>`; }).join('');
  const hands = ob ? hand(130, 13, 3, '#2a1a10') + hand(0, 16, 2.2, '#e8302a', a ? 1 : 0) + line(`M${hx - 6} ${hy - 20} L${hx - 1} ${hy - 8} L${hx - 7} ${hy + 2} L${hx - 2} ${hy + 14}`, '#3a2a1a', 1.4)
    : out ? hand(tick ? 205 : 40, 12, 3, '#2a1a10') + hand(tick ? 110 : 290, 17, 2, '#2a1a10')
    : hand(60, 12, 3, '#2a1a10') + hand(0, 17, 2, '#2a1a10', a ? 6 : 0);
  const cap = tick ? P('M70 30 L78 4 L86 30Z', MM, 1.8) + C(78, 4, 4, U(id, 'b'), 1.4) : P('M62 32 Q62 18 78 16 Q94 18 94 32Z', MM, 1.8) + P('M74 16 L74 8 Q78 4 82 8 L82 16', 'none', 2.2) + C(78, 10, 1.2, OL, 0);
  const head = pv('head', 78, 84, line(`M78 74 L78 84`, OL, 6) + line(`M78 74 L78 84`, M[2], 3.6) + cap + C(hx, hy, hr, MM, 2.6) + C(hx, hy, 19, U(id, 'df'), 1.6) + ticks + pv('hands', hx, hy, hands) + C(hx, hy, 2.4, U(id, 'b'), 1) + hl('M60 40 Q66 32 76 30', .35));
  const cable = ob ? rod('M78 106 Q96 116 100 140 Q100 150 106 156', 3.2) + sparks(106, 158, .6, '#ff9a4a') : '';
  const fx = out ? sparks(44, 40, .9) + sparks(112, 70, .7) : '';
  const fig = legs + torso + chest + arms + head + cable + fx + anc('sync', 78, 106);
  return svg(150, 216, d + shadow(78, 208, 56, 6) + (out ? `<g transform="rotate(${tick ? -6 : 6} 78 206)">${fig}</g>` : fig));
};
EBA_ART.ticktwin = st => twin('tick', st);
EBA_ART.tocktwin = st => twin('tock', st);
EBA_STATES.ticktwin = [['Tick (In Sync)', {}], ['Out of Sync', {out:1}], ['Off Beat', {offbeat:1}]];
EBA_STATES.tocktwin = [['Tock (In Sync)', {}], ['Out of Sync', {out:1}], ['Off Beat', {offbeat:1}]];

/* ====================================================================== The Great Clock */
EBA_ART.greatclock = (st = {}) => { const h = st.toll ? 0 : (st.hours ?? 4), id = uid('gc', st), a = ani(st), red = h === 1, toll = st.toll, chime = st.chime;
  const d = defs(cdefs(id) + rg(id + 'df', red ? '#fff0e0' : '#fffaf0', red ? '#ff9a7a' : '#ecdcb8', .45, .4, .8) + glowG(id + 'rd', '#ff3a1a', .75) + glowG(id + 'eg', red ? '#ff4a2a' : '#ffc040', .85)
    + lg(id + 'gl', '#2a3a44', '#101a22') + glowG(id + 'gd', '#ffd860', .8));
  const W = U(id, 'w'), B = U(id, 'b');
  const legs = limb('M68 204 L64 222', 9, U(id, 'k')) + limb('M108 204 L112 222', 9, U(id, 'k')) + C(66, 212, 5, B, 1.4) + C(110, 212, 5, B, 1.4)
    + P('M50 220 L76 220 L78 228 L48 228Z', B, 1.6) + P('M100 220 L126 220 L128 228 L98 228Z', B, 1.6);
  const base = P('M42 176 L134 176 L140 208 L36 208Z', W, 2.6) + P('M38 196 L138 196 L140 204 L36 204Z', B, 1.6) + P('M62 180 L114 180 L116 194 L60 194Z', 'none', 1.4) + gear(88, 187, 5, 8, B, {th:1.8, nohl:1});
  const swing = a ? `<animateTransform attributeName="transform" type="rotate" values="-11 88 114;11 88 114;-11 88 114" dur="2s" repeatCount="indefinite"/>` : '';
  const waist = P('M52 110 L124 110 L128 180 L48 180Z', W, 2.6) + shade('M112 110 L124 110 L128 180 L116 180Z', '#1a0a04', .45)
    + P('M62 118 L114 118 L116 172 L60 172Z', U(id, 'gl'), 2) + pv('pend', 88, 114, `<g>${line('M88 114 L88 156', OL, 4)}${line('M88 114 L88 156', BR[1], 2.2)}${C(88, 160, 11, B, 2)}${C(88, 160, 6, BR[0], 1)}${anc('bob', 88, 160)}${swing}</g>`)
    + P('M62 118 L72 118 L64 172 L60 172Z', '#fff', 0, ' opacity=".1"') + P('M58 112 L118 112 L118 116 L58 116Z', B, 1.2) + rivets([[56, 124], [120, 124], [54, 168], [122, 168]], BR[0], 1.6);
  const hood = P('M34 108 L34 44 Q34 20 88 14 Q142 20 142 44 L142 108Z', W, 2.8) + shade('M126 22 Q142 26 142 44 L142 108 L128 108Z', '#1a0a04', .45)
    + P('M30 100 L146 100 L146 110 L30 110Z', B, 1.8) + P('M32 40 L42 40 L42 100 L32 100Z', B, 1.6) + P('M134 40 L144 40 L144 100 L134 100Z', B, 1.6)
    /* Giebel mit Glocke */
    + P('M44 22 Q58 4 78 12 L78 18 Q60 12 50 26Z', B, 1.6) + P('M132 22 Q118 4 98 12 L98 18 Q116 12 126 26Z', B, 1.6)
    + pv('bell', 88, -2, P('M80 12 Q80 0 88 -2 Q96 0 96 12 L99 16 L77 16Z', B, 1.8) + C(88, 18, 2.2, BR[2], 1.2) + anc('bellc', 88, 8)) + hl('M38 50 L38 96', .18);
  /* Zifferblatt: 12 oben, 3/6/9 als Ziffern, Augen auf 10 und 2, Stundenzeiger auf (12 − Hours) */
  const cx = 88, cy = 60, R = 31;
  const ang = hh => hh * Math.PI / 6, px = (hh, r) => n(cx + Math.sin(ang(hh)) * r), py = (hh, r) => n(cy - Math.cos(ang(hh)) * r);
  const ticks = [1, 4, 5, 7, 8, 11].map(k => `<path d="M${px(k, 22)} ${py(k, 22)} L${px(k, 26)} ${py(k, 26)}" stroke="#3a2412" stroke-width="2"/>`).join('');
  const num = (t, k, s = 10) => `<text x="${px(k, 21)}" y="${n(+py(k, 21) + s * .36)}" font-family="Georgia,serif" font-weight="700" font-size="${s}" text-anchor="middle" fill="#2a1608">${t}</text>`;
  const eyeAt = k => { const x = +px(k, 18), y = +py(k, 18) + 2; return glow(x, y, 9, id + 'eg') + E(x, y, 4.6, 3.2, red ? '#ff4a2a' : '#ffb02a', 1.3) + E(x - 1.2, y - 1, 1.4, 1, '#fff', 0, ' opacity=".8"')
    + line(`M${n(x - 6)} ${n(y - (k === 10 ? 7 : 4))} L${n(x + 6)} ${n(y - (k === 10 ? 4 : 7))}`, OL, 2.2); };
  const hp = 12 - h, hourA = hp * 30;
  const hand = (deg, len, w, tip) => `<g transform="translate(${cx} ${cy}) rotate(${deg})"><path d="M0 4 L0 ${-len}" stroke="${OL}" stroke-width="${w + 1.6}" stroke-linecap="round"/><path d="M0 4 L0 ${-len}" stroke="${red ? '#8a1a0a' : '#2a1608'}" stroke-width="${w}" stroke-linecap="round"/>${tip ? P(`M-3.4 ${-len + 6} L0 ${-len - 2} L3.4 ${-len + 6}Z`, red ? '#8a1a0a' : '#2a1608', 1) : ''}</g>`;
  const dial = pv('dial', cx, cy, (red ? glow(cx, cy, 50, id + 'rd') : '') + C(cx, cy, R + 4, B, 2.6) + C(cx, cy, R, U(id, 'df'), 1.8) + ticks
    + num('12', 0, 10) + num('3', 3) + num('6', 6) + num('9', 9) + eyeAt(10) + eyeAt(2)
    + pv('min', cx, cy, hand(0, 23, 1.8)) + pv('hour', cx, cy, hand(hourA, 15, 3.4, 1)) + C(cx, cy, 3, B, 1.2) + hl('M64 46 Q70 36 82 32', .35));
  const shake = red ? line('M24 60 L18 62 M24 76 L16 76 M24 92 L18 90 M152 60 L158 62 M152 76 L160 76 M152 92 L158 90', '#ff6a4a', 1.8) : '';
  const rings = toll ? [0, 1, 2].map(i => `<path d="M${88 - 70 - i * 16} ${40 - i * 4} Q88 ${-40 - i * 18} ${88 + 70 + i * 16} ${40 - i * 4}" stroke="#ffe08a" stroke-width="${3 - i * .7}" fill="none" opacity="${.85 - i * .22}"/>`).join('') + glow(88, 6, 22, id + 'gd') : '';
  const notes = chime ? glow(150, 40, 18, id + 'gd') + [[150, 34], [164, 18], [22, 26]].map(([x, y]) => E(x, y + 8, 4, 3, '#ffd860', 1.2) + line(`M${x + 3.6} ${y + 8} L${x + 3.6} ${y - 6} L${x + 9} ${y - 3}`, OL, 1.6)).join('') : '';
  return svg(176, 236, d + shadow(88, 228, 64, 6) + legs + base + waist + hood + dial + shake + rings + notes);
};
EBA_STATES.greatclock = [['Hours 4', {hours:4}], ['Hours 3', {hours:3}], ['Hours 2', {hours:2}], ['Hours 1 (rot)', {hours:1}], ['Midnight Toll', {toll:1}], ['Chime', {hours:3, chime:1}]];

/* ====================================================================== Archimedes Gearheart, the Clockwork King */
const GH_SOCK = [[30, 178], [24, 222], [226, 92], [228, 156]];   // Sockel der 4 Arme (Saw, Cannon, Grabber, Repair)
EBA_ART.gearheart = (st = {}) => { const ph = st.phase || 1, id = uid('gh', st), a = ani(st), dome = st.dome ?? 90, build = st.build || [];
  const d = defs(cdefs(id) + lg(id + 'cg', '#5ab06a', '#2a6a3a', false, '#123a1e') + rg(id + 'sk', '#ffd8b8', '#e09a78', .4, .35, .85) + lg(id + 'hr', '#ffffff', '#c8ccd6') + rg(id + 'ns', '#ffb8a0', '#d8605a', .35, .3, .85) + rg(id + 'gl', '#5a7a8a', '#141e28', .35, .3, .85) + lg(id + 'vl', '#c83a4a', '#5a0a1a')
    + rg(id + 'dm', '#c8fff4', '#4ac8d8', .35, .3, .9) + glowG(id + 'mg', '#6aff7a', .9) + rg(id + 'ml', '#e8ffe0', '#2aa84a', .4, .35, .8)
    + rg(id + 'rc', '#fff6b0', '#ff5a1a', .45, .45, .7) + glowG(id + 'rg', '#ff5a1a', .9) + glowG(id + 'al', '#ff2a1a', .9) + glowG(id + 'bg', '#ffc84a', .7) + rg(id + 'sm', '#5a5258', '#1e1a1e', .4, .35, .8));
  const B = U(id, 'b'), K = U(id, 'k');
  const smokeCol = ph === 3 ? U(id, 'sm') : null;
  const chimney = (x, y, w, h) => P(`M${x} ${y} L${x + w} ${y} L${x + w - 2} ${y + h} L${x + 2} ${y + h}Z`, K, 2.2) + P(`M${x - 4} ${y - 6} L${x + w + 4} ${y - 6} L${x + w + 4} ${y + 2} L${x - 4} ${y + 2}Z`, B, 1.8)
    + (a ? risePuff(x + w / 2, y - 12, 7, id, 2.4, 0, smokeCol) + risePuff(x + w / 2, y - 12, 6, id, 2.4, 1.2, smokeCol) : puff(x + w / 2, y - 14, 7, id, .85, smokeCol));
  const boiler = (x, y, w, h) => P(`M${x} ${y + 8} Q${x} ${y} ${x + w / 2} ${y} Q${x + w} ${y} ${x + w} ${y + 8} L${x + w} ${y + h} L${x} ${y + h}Z`, U(id, 'c'), 2.2) + line(`M${x} ${y + 20} H${x + w} M${x} ${y + h - 12} H${x + w}`, CU[3], 1.6)
    + rivets([[x + 4, y + 24], [x + w - 4, y + 24]], CU[0], 1.4) + hl(`M${x + 4} ${y + 10} L${x + 4} ${y + h - 16}`, .3);
  const treads = P('M20 232 Q10 250 28 266 L224 266 Q242 250 232 232Z', K, 2.6) + [40, 72, 104, 136, 168, 200].map(x => C(x, 250, 11, B, 1.8) + C(x, 250, 4, BR[3], 1)).join('')
    + `<path d="M24 234 L228 234" stroke="#8a8e9a" stroke-width="3" stroke-dasharray="5 4"/>` + P('M28 210 L224 210 L232 236 L20 236Z', B, 2.4) + rivets([[40, 222], [80, 222], [120, 222], [160, 222], [200, 222]], BR[0], 1.8);
  /* Rückenlehne = „Brust“ des Throns mit großem Zahnrad (P3: Klappe offen, Reaktor) */
  const back = P('M130 56 Q178 42 226 58 L228 212 L128 212Z', B, 2.8) + shade('M210 54 Q222 56 226 58 L228 212 L214 212Z', BR[3], .5) + hl('M136 62 L134 200', .2)
    + rivets([[138, 66], [218, 66], [138, 200], [220, 200]], BR[0], 2);
  const emblem = ph === 3
    ? glow(180, 124, 52, id + 'rg') + C(180, 124, 30, '#2a0a06', 2.4) + `<circle cx="180" cy="124" r="22" fill="url(#${id}rc)" stroke="${OL}" stroke-width="2">${a ? '<animate attributeName="r" values="20;24;20" dur=".7s" repeatCount="indefinite"/>' : ''}</circle>`
      + line('M180 98 L180 150 M154 124 L206 124 M162 106 L198 142 M198 106 L162 142', '#7a2a0a', 2.2, .7)
      + P('M210 92 L238 80 L240 168 L210 156Z', B, 2.2) + gear(226, 124, 12, 10, U(id, 'c'), {th:3, nohl:1})   // aufgeklappte Tür
    : gear(180, 124, 26, 14, U(id, 'c'), {th:5, spin:a ? 9 : 0}) + gear(150, 172, 11, 9, B, {th:3, spin:a ? 4 : 0, dir:-1});
  const sockets = GH_SOCK.map(([x, y], i) => { const b = build.includes(i);
    return C(x, y, 10, B, 2) + C(x, y, 5.6, '#1a1208', 1.2) + (b ? gear(x, y, 8, 8, '#ffd060', {th:2.6, spin:a ? 2 : 0, hole:'#3a2a10'}) + (a ? risePuff(x, y - 8, 5, id, 2, 0) : '') : rod(`M${x} ${y} L${x + (x < 120 ? -12 : 12)} ${y + 2}`, 6)); }).join('');
  /* Sitz, Armlehne mit Hebeln */
  const seat = P('M62 162 L152 162 L158 188 L56 188Z', U(id, 'vl'), 2.2) + P('M58 186 L196 186 L200 212 L54 212Z', B, 2.4) + gear(92, 199, 7, 8, U(id, 'c'), {th:2.2, nohl:1}) + rivets([[70, 199], [116, 199], [140, 199], [184, 199]], BR[0], 1.6);
  const armrest = P('M40 124 L94 118 L98 160 L44 168Z', B, 2.4) + P('M48 130 L88 126 L90 140 L50 144Z', K, 1.4) + C(58, 150, 6, '#f4ecd8', 1.4) + line('M58 150 L61 146', '#c8201a', 1.4)
    + pv('lever', 66, 128, line('M66 128 L60 108', OL, 4) + line('M66 128 L60 108', '#9a9ea8', 2.4) + C(60, 106, 4.4, '#d83a2a', 1.4)) + pv('lever2', 80, 126, line('M80 126 L82 110', OL, 4) + line('M80 126 L82 110', '#9a9ea8', 2.4) + C(82, 108, 4, '#3aa84a', 1.4));
  /* Archimedes: kleiner, verrückter Gnom-Erfinder (große Nase, riesige Spitzohren, wilder Haarschopf + Bart, Schweißer-Lupenbrille, Grinsen, schiefe Krone, Werkzeuggürtel, Ölflecken) */
  const HR = U(id, 'hr'), SK = U(id, 'sk'), oil = (x, y, rx, ry) => E(x, y, rx, ry, '#1e1812', 0, ' opacity=".55"');
  const lgs = limb('M118 170 L102 174 L100 192', 6, '#7a3a2a') + limb('M128 172 L116 178 L116 194', 5.4, '#5e2a1e')
    + P('M106 190 L106 200 Q92 205 82 201 Q75 197 79 192 Q83 197 89 195 Q96 191 106 190Z', '#5a2e18', 1.6) + C(80, 191, 2.4, BR[1], 1)   // Ringelschuh
    + P('M121 192 L121 200 Q110 204 102 200 Q98 196 101 193 Q106 196 112 194Z', '#4a2412', 1.4);
  const torso = P('M100 128 Q121 118 142 128 L148 176 L96 177Z', U(id, 'cg'), 2.2) + P('M100 130 L112 162 L104 176 L96 177Z', '#3a8a4a', 1.4) + hl('M104 136 Q101 150 101 166', .2)
    + oil(134, 146, 4, 3) + oil(128, 152, 2, 1.6)
    + P('M97 158 L147 155 L148 164 L97 167Z', '#4a2a14', 1.6) + P('M110 156 L120 156 L120 166 L110 166Z', B, 1.4) + C(115, 161, 1.6, '#4a2a14', 0)
    + P('M128 158 L124 140 L127 139 L132 157Z', '#c8201a', 1.2) + line('M125 140 L122 132', '#b8bec8', 1.8)                     // Schraubenzieher
    + limb('M139 158 L141 136', 3.4, AG[1]) + P('M136 134 Q141 126 146 134 L144 137 L141 133 L138 137Z', AG[1], 1.3)               // Schraubenschlüssel
    + P('M144 160 L150 150 L153 152 L148 162Z', BR[1], 1.2);                                                                     // Ölkännchen-Tülle
  const fArm = limb('M106 134 Q92 142 84 122', 5.6, U(id, 'cg')) + C(83, 116, 5, SK, 1.6) + line('M80 114 L86 114 M80 118 L86 118', OL, .9, .6) + oil(84, 118, 2, 1.4);
  const laugh = ph === 3;
  const tilt = laugh ? (a ? '<animateTransform attributeName="transform" type="rotate" values="12 120 104;20 120 104;12 120 104" dur=".45s" repeatCount="indefinite"/>' : '') : '';
  const face = `<g${laugh && !a ? ' transform="rotate(16 120 104)"' : ''}>${tilt}`
    + P('M106 70 L96 54 L110 58 L106 40 L120 52 L122 34 L132 50 L144 38 L142 56 L158 50 L148 66 L164 70 L150 80 L162 92 L146 94 L152 108 L136 100Z', HR, 1.8)   // wilder Schopf
    + line('M118 46 L124 56 M140 48 L136 60 M152 72 L142 74', '#9aa0ac', 1.2, .8)
    + P('M105 77 Q94 66 82 48 Q97 55 108 67Z', SK, 1.8) + shade('M104 74 Q96 66 88 55 Q99 62 106 69Z', '#d87a6a', .6)                 // fernes Ohr
    + P('M102 82 Q102 66 118 64 Q136 64 138 82 Q138 98 124 104 Q106 106 102 94Z', SK, 2.2)
    + P('M134 80 Q152 70 172 48 Q168 74 154 90 Q146 97 134 95Z', SK, 2) + shade('M138 84 Q152 76 164 60 Q158 78 148 88Z', '#d87a6a', .7) // riesiges Spitzohr
    + C(152, 92, 2, BR[1], 1)                                                                                                     // Ohrring
    + P('M101 92 Q96 104 103 114 Q99 123 108 128 Q110 139 120 136 Q129 141 133 130 Q143 128 141 116 Q147 106 139 96 Q128 104 118 104 Q108 104 101 92Z', HR, 1.8)   // Bart
    + line('M108 112 Q110 120 114 126 M122 110 Q124 120 124 130 M134 106 Q136 114 134 122', '#9aa0ac', 1.1, .8)
    + (laugh ? P('M101 93 Q114 126 137 95 Q122 101 101 93Z', '#4a0e0a', 1.5) + P('M103 94 Q118 100 135 96 L133 100 Q118 103 105 98Z', '#fff8e8', .8) + P('M110 110 Q118 104 126 110 Q118 116 110 110Z', '#d8484a', 0)
             : P('M99 91 Q118 120 140 93 Q124 102 99 91Z', '#4a0e0a', 1.6) + P('M101 92 Q119 102 138 94 L135 100 Q119 109 103 97Z', '#fff8e8', .9) + P('M108 104 Q118 109 128 104 Q118 112 108 104Z', '#fff8e8', .7))
    + line(laugh ? 'M110 97 L110 101 M116 98 L116 102 M122 98 L122 102 M128 97 L128 101' : 'M108 96 L108 101 M114 98 L114 104 M120 98 L120 104 M126 98 L126 103 M132 96 L132 101', OL, .8, .7)
    + E(127, 91, 5, 3, '#f07a6a', 0, ' opacity=".5"') + oil(131, 95, 3.4, 2.4) + oil(114, 69, 2.4, 1.6)
    + E(96, 87, 11, 8.5, U(id, 'ns'), 2) + hl('M90 82 Q94 79 98 80', .4, 1.1) + C(92, 90, 1.4, '#a8403a', 0)                                                     // Knollennase
    + P('M103 73 Q120 68 139 75 L139 82 Q120 76 103 80Z', '#5a3a1e', 1.4)                                                         // Brillenband
    + line('M117 79 L120 79', OL, 3) + C(128, 79, 9, B, 2) + C(128, 79, 6, U(id, 'gl'), 1.2) + hl('M125 75 Q127 74 130 75', .55, 1.1)
    + glow(108, 78, 18, id + 'mg') + C(108, 78, 10.5, B, 2) + `<circle cx="108" cy="78" r="7.4" fill="url(#${id}ml)" stroke="${OL}" stroke-width="1.2">${a ? '<animate attributeName="opacity" values="1;.65;1" dur="1.6s" repeatCount="indefinite"/>' : ''}</circle>`
    + C(106, 78, 2.6, OL, 0) + C(105, 77, .9, '#fff', 0) + rivets([[100, 72], [116, 72], [100, 84]], BR[0], 1)
    + line('M100 70 L92 62', OL, 3) + line('M100 70 L92 62', BR[1], 1.6) + C(90, 60, 4, B, 1.4) + C(90, 60, 2.4, '#bfffc8', .8)   // Klapp-Lupe
    + P('M98 68 Q105 58 117 63 Q108 64 101 71Z', HR, 1.4) + P('M120 67 Q131 57 142 66 Q132 65 124 71Z', HR, 1.4)                   // wilde Brauen
    + `<g transform="rotate(16 124 52)">${P('M109 58 L139 58 L137 48 L111 48Z', B, 1.8)}${[113, 120, 127, 134].map(x => P(`M${x - 3} 49 L${x - 2} 41 L${x + 2} 41 L${x + 3} 49Z`, B, 1.3)).join('')}`
    + `${gear(124, 41, 5, 8, '#ffd060', {th:2, nohl:1})}${C(124, 53, 2, '#3ad8e8', 1)}${C(114, 53, 1.4, '#e8304a', .8)}${C(134, 53, 1.4, '#e8304a', .8)}</g>`
    + '</g>';
  const domeSvg = ph === 2 ? (() => { const cr = Math.round((1 - dome / 90) * 6);
    const cracks = ['M60 120 L76 104 L72 92', 'M190 40 L178 60 L188 72', 'M44 170 L60 160 L56 146', 'M120 22 L128 44 L118 56', 'M216 120 L200 130 L204 146', 'M90 50 L100 66']
      .slice(0, cr).map(c => line(c, '#e8fffc', 1.8, .9)).join('');
    return `<path d="M28 210 Q20 34 128 18 Q236 34 230 210Z" fill="url(#${id}dm)" opacity=".28" stroke="${OL}" stroke-width="2.4"/>` + `<path d="M28 210 Q20 34 128 18 Q236 34 230 210" stroke="#bafff6" stroke-width="1.6" fill="none" opacity=".7"/>`
      + hl('M44 160 Q40 70 100 36', .35, 2) + hl('M56 150 Q54 96 84 62', .2, 1.2) + cracks + P('M24 206 L234 206 L236 214 L22 214Z', B, 1.8); })() : '';
  const alarm = ph === 3 ? [[132, 50], [222, 50]].map(([x, y]) => `<g>${glow(x, y - 6, 16, id + 'al')}${P(`M${x - 7} ${y} L${x - 5} ${y - 12} Q${x} ${y - 16} ${x + 5} ${y - 12} L${x + 7} ${y}Z`, '#ff3a2a', 1.6)}${a ? '<animate attributeName="opacity" values="1;.25;1" dur=".6s" repeatCount="indefinite"/>' : ''}</g>`).join('')
    + [[6, 270], [118, 272], [238, 268]].map(([x, y], i) => P(`M${x} ${y} l9 -6 l6 7 l-6 4Z`, '#c8fff4', 1.2, ' opacity=".7"')).join('') : '';
  const redGlow = ph === 3 ? `<g>${glow(128, 140, 140, id + 'al')}${a ? '<animate attributeName="opacity" values=".55;.15;.55" dur=".7s" repeatCount="indefinite"/>' : ''}</g>` : '';
  const body = chimney(156, 10, 14, 34) + chimney(198, 20, 14, 30) + boiler(146, 38, 30, 52) + boiler(186, 46, 32, 46) + back + emblem
    + treads + seat + pv('gnome', 120, 176, lgs + torso + pv('head', 120, 104, face + anc('mouth', 118, 100)) + pv('arm', 106, 134, fArm + anc('hand', 83, 116))) + armrest + sockets + (domeSvg ? pv('dome', 128, 210, domeSvg) : '') + alarm + GH_SOCK.map(([x, y], i) => anc('arm' + i, x, y)).join('') + anc('core', 180, 124);
  return svg(252, 274, d + `<g opacity=".55">${redGlow}</g>` + shadow(126, 266, 112, 8) + body);
};
EBA_STATES.gearheart = [['Phase 1', {phase:1}], ['Phase 1, Neubau', {phase:1, build:[0]}], ['Phase 2 Dome 90 %', {phase:2, dome:90}], ['Phase 2 Dome 30 %', {phase:2, dome:30}], ['Phase 3', {phase:3}]];

/* Arme: eigener Fahrsockel (gleiche Ketten wie der Thron), Schlauch nach hinten zum Thron */
EBA_ART.gearArm = (st = {}) => { const kind = st.kind || 'saw', id = uid('ga' + kind, st), a = ani(st), mk2 = st.mk2, weld = st.weld, dmg = st.dmg;
  const segC = {saw:['#e0584a', '#8a1a14'], cannon:['#5a5e6a', '#1e2028'], grabber:['#ffd040', '#a87a10'], repair:['#5ab86a', '#1e6a32']}[kind];
  const d = defs(cdefs(id) + lg(id + 'g', lt(segC[0], .2), segC[0], false, segC[1]) + glowG(id + 'bl', '#4ac8ff', .9) + glowG(id + 'wd', '#ff8a2a', .9) + glowG(id + 'mz', '#ffb04a', .7));
  const B = U(id, 'b'), G = U(id, 'g');
  const base = P('M16 172 Q8 184 20 196 L100 196 Q112 184 104 172Z', U(id, 'k'), 2.2) + [30, 50, 70, 90].map(x => C(x, 184, 7, B, 1.4) + C(x, 184, 2.4, BR[3], 0)).join('')
    + rod('M86 164 Q100 162 110 154', 5) + P('M36 150 L84 150 L90 174 L30 174Z', B, 2.2) + rivets([[40, 160], [80, 160]], mk2 ? '#ffe060' : BR[0], mk2 ? 2.4 : 1.7)
    + (weld ? line('M30 174 L90 174 M36 150 L84 150', '#ffb04a', 2.6) + glow(60, 150, 12, id + 'wd') : '');
  const stripe = kind === 'grabber' ? (dd, w) => `<path d="${dd}" stroke="#1a1a1a" stroke-width="${w}" fill="none" stroke-dasharray="5 5"/>` : () => '';
  const lower = limb('M60 154 L84 98', 13, G) + stripe('M60 154 L84 98', 13) + line('M66 150 L86 104', '#d8dce4', 2.4, .7);
  const upper = limb('M84 98 L48 62', 11, G) + stripe('M84 98 L48 62', 11);
  const glowLo = mk2 ? line('M64 148 L82 104', '#7ae0ff', 2.6) + glow(72, 124, 18, id + 'bl') : '', glowUp = mk2 ? line('M78 92 L52 66', '#7ae0ff', 2.6) : '';
  const joints = C(84, 98, 9, B, 2) + C(84, 98, 3.4, BR[3], 0) + C(48, 62, 7, B, 1.8) + rivets(mk2 ? [[84, 90], [92, 98], [84, 106], [76, 98]] : [], '#ffe060', 1.6)
    + (weld ? glow(84, 98, 16, id + 'wd') + `<circle cx="84" cy="98" r="10" fill="none" stroke="#ffb04a" stroke-width="2"/>` : '');
  let tool = '';
  if(kind === 'saw') tool = P('M52 28 Q74 34 70 60 L62 58 Q64 40 50 36Z', G, 1.8) + pv('blade', 34, 46, gear(34, 46, 23, 20, U(id, 's'), {th:4.4, hole:'#c83a2a', spin:a ? .6 : 0, dir:-1}));
  if(kind === 'cannon') tool = `<g transform="translate(48 62) rotate(-140)">${P('M-2 -10 L50 -12 L50 12 L-2 10Z', U(id, 'k'), 2.2)}${P('M42 -14 L54 -14 L54 14 L42 14Z', B, 1.8)}${P('M14 -11 L22 -11 L22 11 L14 11Z', B, 1.6)}${E(54, 0, 4, 10, '#0a0a0a', 1.6)}${hl('M4 -6 L40 -8', .3)}</g>`
    + (a ? risePuff(10, 28, 6, id, 2.4, 0, '#8a8a90') : puff(8, 26, 5, id, .7, '#8a8a90'));
  if(kind === 'grabber') tool = P('M36 50 L54 46 L58 66 L40 70Z', U(id, 'k'), 2) + pv('jawU', 38, 56, P('M38 52 Q18 40 10 52 Q16 50 22 54 Q26 58 36 60Z', U(id, 's'), 1.8)) + pv('jawL', 38, 60, P('M38 64 Q20 74 14 66 Q20 66 24 62 Q28 60 36 58Z', U(id, 's'), 1.8))
    + pv('jawT', 42, 50, P('M44 48 Q36 28 22 30 Q28 34 30 40 Q34 46 42 52Z', U(id, 's'), 1.8));
  if(kind === 'repair') tool = P('M30 54 L50 50 L54 66 L34 70Z', U(id, 'k'), 1.8) + P('M32 58 L10 70 L14 74 L34 64Z', U(id, 's'), 1.6) + glow(9, 74, 12, id + 'bl')
    + `<path d="M12 72 L2 80 L8 76 L0 84" stroke="#bff4ff" stroke-width="2.2" fill="none" stroke-linecap="round">${a ? '<animate attributeName="opacity" values="1;.4;1" dur=".25s" repeatCount="indefinite"/>' : ''}</path>`
    + line('M46 70 L44 86', '#6a6e78', 1.4) + P('M36 86 L52 86 L54 100 L34 100Z', U(id, 'c'), 1.6) + P('M52 88 L62 82 L63 85 L54 92Z', U(id, 'c'), 1.2);
  const fx = dmg ? sparks(86, 96, 1) + sparks(50, 60, .7) : '';
  const mkp = mk2 ? P('M44 162 L76 162 L76 170 L44 170Z', '#1a2a3a', 1.2) + line('M48 166 L72 166', '#7ae0ff', 2.4) : '';
  /* Gelenkkette als Teile (eliteatk): arm (Schulter 60,154) > fore (Ellbogen 84,98) > tool (Handgelenk 48,62) */
  return svg(99, 163, d + shadow(60, 198, 50, 5) + base + mkp + pv('arm', 60, 154, lower + glowLo + pv('fore', 84, 98, upper + glowUp + joints + pv('tool', 48, 62, tool + anc('tip', ...({saw:[34, 46], cannon:[6.6, 27.3], grabber:[14, 58], repair:[2, 80]}[kind]))))) + fx + anc('arm', 110, 154), '0 0 124 204');
};
EBA_STATES.gearArm = [['Saw Arm', {kind:'saw'}], ['Cannon Arm', {kind:'cannon'}], ['Grabber Arm', {kind:'grabber'}], ['Repair Arm', {kind:'repair'}], ['Saw Mk II', {kind:'saw', mk2:1}], ['Cannon (P2 angeschweißt)', {kind:'cannon', weld:1}], ['beschädigt', {kind:'grabber', dmg:1}]];

EBA_ART.reactorcore = (st = {}) => { const id = uid('rc', st), ice = st.ice || 0, a = ani(st), slow = 0.7 + ice * .35;
  const d = defs(cdefs(id) + rg(id + 'cr', ice >= 3 ? '#fff6d8' : '#fff6b0', ice >= 3 ? '#e07a4a' : '#ff5a1a', .45, .45, .7) + glowG(id + 'g', ice >= 3 ? '#ff9a6a' : '#ff4a1a', .9) + lg(id + 'i', '#ffffff', '#8ad8ff'));
  const base = P('M16 150 Q8 162 20 174 L100 174 Q112 162 104 150Z', U(id, 'k'), 2.2) + [30, 50, 70, 90].map(x => C(x, 162, 7, U(id, 'b'), 1.4)).join('')
    + P('M30 128 L90 128 L96 152 L24 152Z', U(id, 'b'), 2.2) + `<path d="M32 136 L88 136" stroke="#1a1a1a" stroke-width="6" stroke-dasharray="6 6"/><path d="M32 136 L88 136" stroke="#ffd040" stroke-width="6" stroke-dasharray="6 6" stroke-dashoffset="6"/>`;
  const core = `<g>${glow(60, 78, 58, id + 'g')}${a ? `<animate attributeName="opacity" values="1;.45;1" dur="${slow}s" repeatCount="indefinite"/>` : ''}</g>`
    + `<circle cx="60" cy="78" r="30" fill="url(#${id}cr)" stroke="${OL}" stroke-width="2.4">${a ? `<animate attributeName="r" values="28;31;28" dur="${slow}s" repeatCount="indefinite"/>` : ''}</circle>`;
  const cage = `<ellipse cx="60" cy="78" rx="36" ry="12" fill="none" stroke="${OL}" stroke-width="5"/><ellipse cx="60" cy="78" rx="36" ry="12" fill="none" stroke="${BR[1]}" stroke-width="2.6"/>`
    + [24, 42, 60, 78, 96].map(x => line(`M${x} 38 L${x} 128`, OL, 5) + line(`M${x} 38 L${x} 128`, BR[1], 2.6)).join('')
    + P('M18 30 L102 30 L98 42 L22 42Z', U(id, 'b'), 2) + P('M22 116 L98 116 L102 128 L18 128Z', U(id, 'b'), 2) + rivets([[28, 36], [92, 36], [28, 122], [92, 122]], BR[0], 1.6)
    + line('M60 30 L60 14', OL, 5) + line('M60 30 L60 14', '#8a8e9a', 3) + C(60, 12, 4, '#ff3a2a', 1.4);
  const frost = ice ? [[30, 56, 210], [86, 60, -30], [40, 104, 150], [82, 100, 20]].slice(0, ice).map(([x, y, r]) => spike(x, y, r, 20, 10, U(id, 'i')) + spike(x, y, r + 40, 14, 8, U(id, 'i')) + spike(x, y, r - 40, 13, 8, U(id, 'i'))).join('')
    + C(60, 78, 32, 'none', 0) + `<circle cx="60" cy="78" r="${30 + ice}" fill="#bfefff" opacity="${.08 * ice}"/>` : '';
  return svg(100, 150, d + shadow(60, 176, 48, 4) + base + core + cage + frost, '0 0 120 180');
};
EBA_STATES.reactorcore = [['Reactor Core', {}], ['Ice 2/4', {ice:2}], ['Ice 4/4', {ice:4}]];

/* ====================================================================== Iron Juggernaut, Citadel-Farben (Variante) */
EBA_ART.juggernautBrass = (st = {}) => { if(!EBA_ART.juggernaut) return '';
  const rep = {'#a4aab8':'#ffe08a', '#7a8090':'#d8a040', '#363a46':'#6a4418', '#6a7080':'#b8783a', '#24262e':'#4a2410', '#d8a040':'#d0703e', '#ffd88a':'#f8b080', '#a8701a':'#7a3a1a', '#c8703a':'#ffe8a0'};
  let s = EBA_ART.juggernaut(st).replace(/#(a4aab8|7a8090|363a46|6a7080|24262e|d8a040|ffd88a|a8701a|c8703a)/gi, m => rep[m.toLowerCase()] || m);
  s = s.replace(/id="eb/g, 'id="ebJB').replace(/url\(#eb/g, 'url(#ebJB');
  const em = gear(124, 124, 9, 10, '#d0703e', {th:2.8, hole:'#2a1408'});
  return s.replace(/<\/svg>$/, em + '</svg>');
};
EBA_STATES.juggernautBrass = [['Pressure 0', {p:0}], ['3 (Full Steam)', {p:3}], ['Venting', {vent:1}]];
EBA.cit = {BR, CU, AG, U, cdefs, gear, gearD, rivets, puff, risePuff, sparks, rod, spinA, ani};
})();
