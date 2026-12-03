/* === Druid (Mage-Subklasse, intern druid) – eingehängt über ev2/art4.py (04.12.), ersetzt das alte Magier-Modell ===
       Design unverändert: Hirschschädel-Maske mit grün glimmenden Augen und Ranken, Geweih mit rosa Blüten und Blättern, langes braunes Haar,
       schwarzer Federmantel, olivbraune Robe mit hellerem, gezacktem Saum und Moos, gekreuzte Lederriemen mit Knochenscheibe,
       Knochenanhänger mit roten Perlen, Knorrenstab mit grüner Leuchtkugel (links), rechter Arm aus Holz mit Zweigfingern und Ranke.
       Ruhe A: Knospe an der Ranke erblüht und verliert die Blütenblätter. Ruhe B: Geisterruf (Stab hebt sich, Lichter steigen ums Geweih).
       Angriff: Figur-Haltung je Geist (dr4Cast), die Ziel-Effekte je Geist stehen unverändert in ATK_DEFS.druid.
       Tod a4bloom: Körper sinkt in den Boden, die Maske fällt zur Seite, der Stab bleibt stehen, aus dem Moos wächst eine Blume, die langsam welkt. === */
const DR4 = (() => {
  const OL = '#100c08', K = 1.04, ORB = [24, 41], TIP = [113, 99];
  const P = (d, fill, sw = 1.8, x = '') => `<path d="${d}" fill="${fill}" stroke="${OL}" stroke-width="${sw}" stroke-linejoin="round"${x}/>`;
  const limb = (d, w, col) => `<path d="${d}" stroke="${OL}" stroke-width="${w + 3}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="${col}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  /* Blüte (5 Blätter), Mitte (0,0) */
  const bloom = (id, r = 3, rot = 0) => `<g transform="rotate(${rot})">${[0, 72, 144, 216, 288].map(a => `<ellipse cy="${-r * .95}" rx="${r * .62}" ry="${r}" transform="rotate(${a})" fill="url(#${id}Pet)" stroke="${OL}" stroke-width=".7"/>`).join('')}<circle r="${r * .42}" fill="#ffe14a" stroke="${OL}" stroke-width=".55"/></g>`;
  const leaf = (x, y, r, s = 1, id = 'dr4') => `<path d="M0 0 Q${3 * s} ${-3 * s} ${7 * s} 0 Q${3 * s} ${3 * s} 0 0Z" transform="translate(${x} ${y}) rotate(${r})" fill="url(#${id}Leaf)" stroke="${OL}" stroke-width=".7"/>`;
  const defs = id => A3.lg(id + 'Pet', '#ffd2e6', '#f06aa8') + A3.lg(id + 'Leaf', '#8ae06a', '#2e8a3a');
  return {OL, K, ORB, TIP, P, limb, bloom, leaf, defs};
})();
(() => {
const {sv, lg, shadow} = A3, {OL, P, limb, bloom, leaf} = DR4, [OX, OY] = DR4.ORB, [TX, TY] = DR4.TIP;
const SK = 'url(#dr4Sk)', BONE = 'url(#dr4Bone)', WOOD = 'url(#dr4Wood)', FE = 'url(#dr4Fea)';
const defs = lg('dr4Robe', '#564a32', '#241d12') + lg('dr4Hem', '#6e583a', '#3a2c1a') + lg('dr4Sleeve', '#3e3626', '#1a160e') + lg('dr4Sk', '#dcae86', '#a87a58') +
  lg('dr4Bone', '#f6eed8', '#c4b48e') + lg('dr4Ant', '#cf9458', '#76461e') + lg('dr4Wood', '#8a5a34', '#4a2c14', false) + lg('dr4Staff', '#7a5232', '#3e2410', false) +
  lg('dr4Fea', '#34324a', '#0e0d16') + lg('dr4Hair', '#6a4a32', '#2e1e12') + lg('dr4Strap', '#6e4826', '#3a2410') + lg('dr4Vine', '#5ab84a', '#2a6a2a') + DR4.defs('dr4') +
  `<radialGradient id="dr4Orb" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#f2fff6"/><stop offset=".4" stop-color="#8affb4"/><stop offset="1" stop-color="#1e8a52"/></radialGradient>
   <radialGradient id="dr4Glow"><stop offset="0" stop-color="#7affa8" stop-opacity=".55"/><stop offset="1" stop-color="#7affa8" stop-opacity="0"/></radialGradient>`;

/* Feder: Ansatz (0,0), zeigt nach unten, gedreht um r */
const fea = (x, y, L, w, r) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M0 0 Q${w * .62} ${L * .42} ${w * .1} ${L} Q0 ${L * 1.04} ${-w * .1} ${L} Q${-w * .62} ${L * .42} 0 0Z" fill="${FE}" stroke="${OL}" stroke-width="1.2" stroke-linejoin="round"/>
  <path d="M0 2 Q${w * .08} ${L * .5} 0 ${L * .88}" stroke="#4a4866" stroke-width=".7" fill="none"/><path d="M${-w * .22} ${L * .3} Q${-w * .3} ${L * .5} ${-w * .2} ${L * .66}" stroke="#6a6890" stroke-width=".6" fill="none" opacity=".45"/></g>`;
const mantleL = [[55, 68, 15, 10, 50], [49, 70, 20, 12, 66], [44, 73, 22, 12.5, 58], [40, 77, 22, 12.5, 46], [38, 82, 19, 11, 32], [47, 76, 18, 10.5, 42]].map(a => fea(...a)).join('');
const mantleR = [[69, 68, 11.7, 10, -50], [75, 70, 15.6, 12, -66], [80, 73, 17.2, 12.5, -58], [84, 77, 17.2, 12.5, -46], [86, 82, 14.8, 11, -32], [77, 76, 14.0, 10.5, -42]].map(a => fea(...a)).join('');
const collar = [[50, 66, 14, 10, 60], [56, 64, 13, 10, 30], [68, 64, 13, 10, -30], [74, 66, 14, 10, -60]].map(a => fea(...a)).join('');

/* Robe mit hellerem Saum (gezackt), Falten, Moos */
const hemZig = 'M35.6 134 Q62 140 88.4 134 L91 156 L87.6 152 L84.4 157 L81 152.4 L77.6 157.4 L74.2 152.6 L70.8 157.6 L67.4 152.8 L64 157.8 L60.6 152.8 L57.2 157.6 L53.8 152.6 L50.4 157.4 L47 152.4 L43.6 157 L40.4 152 L37 156.6 L33 155Z';
const robe = `<g class="dr4-robe">${P('M48 72 Q40 98 38 122 Q36 140 33 156 L91 156 Q88 140 86 122 Q84 98 76 72Z', 'url(#dr4Robe)', 2)}
  ${P(hemZig, 'url(#dr4Hem)', 1.6)}<path d="M36.4 139 Q62 145 87.6 139" stroke="#8a7448" stroke-width="1" fill="none" stroke-dasharray="2 1.6" opacity=".8"/>
  <path d="M47 112 Q45 128 43 150 M56 116 Q55 132 54 152 M76 112 Q78 128 80 150" stroke="#14100a" stroke-width="1" fill="none" opacity=".55"/>
  <path d="M42 100 Q41 108 40.4 118" stroke="#6e624a" stroke-width=".8" fill="none" opacity=".35" stroke-linecap="round"/>
  <path d="M38 152 Q40 146 45 147 Q47 142 52 145 Q55 142 58 146 Q56 150 50 151 Q44 153 38 152Z" fill="#3e7a2e" stroke="${OL}" stroke-width="1"/>
  <path d="M41 148 Q44 146 46.6 147.6 M50 146 Q53 145 55.6 146.6" stroke="#7ac85a" stroke-width=".8" fill="none" opacity=".7"/>
  ${leaf(45, 146, -120, .9)}${leaf(55, 145, -50, .8)}${leaf(78, 150, -140, .8)}</g>`;
/* gekreuzte Riemen, Knochenscheibe, Anhänger */
const strap = d => `<path d="${d}" stroke="${OL}" stroke-width="5.6" fill="none" stroke-linecap="round"/><path d="${d}" stroke="url(#dr4Strap)" stroke-width="3.4" fill="none" stroke-linecap="round"/>`;
const charm = (x, y, L, bead) => `<path d="M${x} ${y} v${L}" stroke="${OL}" stroke-width="3.6" stroke-linecap="round"/><path d="M${x} ${y} v${L}" stroke="#e8dcc0" stroke-width="1.9" stroke-linecap="round"/>` +
  (bead ? `<circle cx="${x}" cy="${y + L + 2.4}" r="2.2" fill="#c83a3a" stroke="${OL}" stroke-width=".9"/><circle cx="${x - .6}" cy="${y + L + 1.8}" r=".6" fill="#ffb0a0" opacity=".7"/>` : '');
const chest = `${strap('M46.6 80 L76.6 108')}${strap('M77.4 80 L47.4 108')}
  <circle cx="62" cy="94" r="5.6" fill="${BONE}" stroke="${OL}" stroke-width="1.5"/><circle cx="62" cy="94" r="3.6" fill="none" stroke="#a8966c" stroke-width=".7"/>
  <path d="M62 91 V97 M59 94 H65" stroke="#4a3a22" stroke-width="1.3" stroke-linecap="round"/><path d="M59.4 91.2 Q60.6 89.8 62.4 89.6" stroke="#fff" stroke-width=".7" fill="none" opacity=".5" stroke-linecap="round"/>
  ${charm(50.4, 106, 8, 0)}${charm(54.2, 107, 10, 1)}${charm(69.8, 107, 10, 1)}${charm(73.6, 106, 8, 0)}`;

/* Kopf: Haar hinten, Hirschschädel-Maske, Geweih mit Blüten */
const antD = ['M52 36 Q42 24 34 6', 'M41 21 Q33 18 26 21', 'M36.6 12 Q32 6 33 -2', 'M47 30 Q43 24 45 17'];
const mir = d => d.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (_, x, y) => `${(124 - +x).toFixed(1)} ${y}`);
const antler = m => { const ds = m ? antD.map(mir) : antD, f = m ? mir : (d => d);
  return `<g class="dr4-ant${m ? 'R' : 'L'}" transform="translate(0 36) scale(1 .86) translate(0 -36)">${ds.map(d => `<path d="${d}" stroke="${OL}" stroke-width="6.6" fill="none" stroke-linecap="round"/>`).join('')}${ds.map((d, i) => `<path d="${d}" stroke="url(#dr4Ant)" stroke-width="${i ? 3.6 : 4.4}" fill="none" stroke-linecap="round"/>`).join('')}
    <path d="${f('M50 32 Q43 24 37.4 12')}" stroke="#f0c890" stroke-width=".8" fill="none" opacity=".4" stroke-linecap="round"/></g>`; };
const antBlooms = `<g class="dr4-abl">
  ${leaf(28, 22.2, -160, 1.1)}${leaf(31, 21.4, -100, .9)}${leaf(96, 22.2, -20, 1.1)}${leaf(93, 20.5, -80, .9)}${leaf(46, 24.8, 200, .8)}
  <g transform="translate(36 16.2)"><g class="dr4-ab dr4-ab1">${bloom('dr4', 3.1, 10)}</g></g><g transform="translate(89 13.6)"><g class="dr4-ab dr4-ab2">${bloom('dr4', 3.1, -14)}</g></g>
  <g transform="translate(44.4 24.0)"><g class="dr4-ab dr4-ab3">${bloom('dr4', 2.3, 30)}</g></g><g transform="translate(81 27.4)"><g class="dr4-ab dr4-ab4">${bloom('dr4', 2, 0)}</g></g></g>`;
const hairBack = P('M50 40 Q44 52 44 70 Q44 80 48 84 Q51 76 51 66 Q52 54 54 46Z M74 40 Q80 52 80 70 Q80 80 76 84 Q73 76 73 66 Q72 54 70 46Z', 'url(#dr4Hair)', 1.4) +
  `<path d="M47 56 Q46 66 47.6 76 M77 56 Q78 66 76.4 76" stroke="#1e140a" stroke-width=".8" fill="none" opacity=".6"/>`;
const mask = `${P('M48.4 36 Q62 29 75.6 36 L75 46 Q73.6 55 68.6 62 L65 69.6 Q62 72.6 59 69.6 L55.4 62 Q50.4 55 49 46Z', BONE, 1.8)}
  <path d="M70 40 Q74.4 44 72.6 52 Q70.6 58 66.6 63 L64.4 68.4 Q66 60 69 52 Q71 46 70 40Z" fill="#9a8a62" opacity=".38"/>
  <path d="M52 36.4 Q56 34.4 60 34" stroke="#fffaf0" stroke-width=".9" fill="none" opacity=".55" stroke-linecap="round"/>
  <path d="M52.6 39.6 Q57 37.6 60 40 M71.4 39.6 Q67 37.6 64 40" stroke="#8a7a54" stroke-width=".9" fill="none"/>
  ${P('M52.4 43.6 Q55.6 40.4 59.2 43.4 Q59 49.6 54.8 50.4 Q52.2 48.6 52.4 43.6Z', '#18120a', 1.2)}${P('M71.6 43.6 Q68.4 40.4 64.8 43.4 Q65 49.6 69.2 50.4 Q71.8 48.6 71.6 43.6Z', '#18120a', 1.2)}
  <g class="dr4-eyes" style="filter:drop-shadow(0 0 1.8px #7affa8)"><circle cx="56" cy="45.6" r="1.6" fill="#9affc0"/><circle cx="68" cy="45.6" r="1.6" fill="#9affc0"/></g>
  <path d="M62 50 L60.4 55.6 L62 57 L63.6 55.6Z" fill="#2a2014" stroke="${OL}" stroke-width=".8" stroke-linejoin="round"/>
  <path d="M58.6 62.4 H65.4 M59.4 65.4 H64.6 M60.6 61.6 V66 M62 61.4 V66.6 M63.4 61.6 V66" stroke="#6a5a3a" stroke-width=".9" fill="none"/>
  <path d="M66 33.6 L64.6 37 L66.4 38.6" stroke="#6a5a3a" stroke-width=".7" fill="none"/>
  <path d="M49.6 38 Q45.6 46 47.4 54 Q48.6 59 51.4 61" stroke="${OL}" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M49.6 38 Q45.6 46 47.4 54 Q48.6 59 51.4 61" stroke="url(#dr4Vine)" stroke-width="1.8" fill="none" stroke-linecap="round"/>
  <path d="M74.4 38 Q78.4 46 76.6 54 Q75.4 59 72.6 61" stroke="${OL}" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M74.4 38 Q78.4 46 76.6 54 Q75.4 59 72.6 61" stroke="url(#dr4Vine)" stroke-width="1.8" fill="none" stroke-linecap="round"/>
  ${leaf(47, 47, 160, .8)}${leaf(77, 47, 20, .8)}${leaf(49.6, 58, 130, .7)}${leaf(74.4, 58, 50, .7)}`;
const head = `<g class="dr4-head"><g class="dr4-bob">${antler(false)}${antler(true)}${antBlooms}
  ${P('M49 38 Q52 30 62 29.4 Q72 30 75 38 Q68 34 62 34 Q56 34 49 38Z', 'url(#dr4Hair)', 1.3)}
  ${mask}</g></g>`;

/* linker Arm mit Knorrenstab (Kugel oben) */
const staff = `<g class="dr4-staff"><path d="M26.4 50 Q28 100 33.6 157" stroke="${OL}" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M26.4 50 Q28 100 33.6 157" stroke="url(#dr4Staff)" stroke-width="3.6" fill="none" stroke-linecap="round"/>
  <path d="M27 70 l-2.4 -1.4 M28.6 128 l2.6 -1.6" stroke="${OL}" stroke-width="2.2" stroke-linecap="round"/><path d="M27.2 62 Q27.6 66 27.8 70" stroke="#b0845a" stroke-width=".7" fill="none" opacity=".5"/>
  <circle class="dr4-oglow" cx="${OX}" cy="${OY}" r="13" fill="url(#dr4Glow)"/>
  <path d="M26.4 52 Q20 50 18.4 43 Q18 38 20.6 35.4 M26.4 52 Q31.6 49 30.6 41.4 Q30 37 27.4 35 M26.6 51 Q25.4 44 24.6 36" stroke="${OL}" stroke-width="4" fill="none" stroke-linecap="round"/>
  <path d="M26.4 52 Q20 50 18.4 43 Q18 38 20.6 35.4 M26.4 52 Q31.6 49 30.6 41.4 Q30 37 27.4 35 M26.6 51 Q25.4 44 24.6 36" stroke="url(#dr4Staff)" stroke-width="2" fill="none" stroke-linecap="round"/>
  <g class="dr4-orb"><circle cx="${OX}" cy="${OY}" r="5.4" fill="url(#dr4Orb)" stroke="${OL}" stroke-width="1.3"/><path d="M${OX - 2.6} ${OY - 1.6} Q${OX - 1.8} ${OY - 3.4} ${OX} ${OY - 3.6}" stroke="#fff" stroke-width=".9" fill="none" opacity=".7" stroke-linecap="round"/></g>
  <path d="M24.6 35.4 Q23 30 18.6 29.4 M24.6 35.4 Q26.4 30.6 30 30.6" stroke="${OL}" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M24.6 35.4 Q23 30 18.6 29.4 M24.6 35.4 Q26.4 30.6 30 30.6" stroke="url(#dr4Vine)" stroke-width="1.2" fill="none" stroke-linecap="round"/>
  ${leaf(18.6, 29.4, 200, .9)}${leaf(30, 30.6, -30, .8)}</g>`;
const armL = `<g class="dr4-armL">${staff}<g class="dr4-armLb">${limb('M45 80 Q36 90 31 106', 8, 'url(#dr4Sleeve)')}
  ${P('M26 100 Q31 97 37 101 L35 108 Q30 110 26.6 107Z', 'url(#dr4Sleeve)', 1.4)}
  <ellipse cx="30.4" cy="108" rx="4.6" ry="4.2" fill="${SK}" stroke="${OL}" stroke-width="1.3"/><path d="M27 106.6 Q30.4 105.4 34 106.8 M27.2 109 Q30.4 108 33.8 109.2" stroke="#7a5236" stroke-width=".7" fill="none"/></g></g>`;
/* rechter Arm aus Holz, Zweigfinger, Ranke mit Knospe */
const vine = `<path d="M90 82 Q98 82 98 90 Q96 95 101 97 Q105 99 102.6 104 Q101 106 104 106" stroke="${OL}" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M90 82 Q98 82 98 90 Q96 95 101 97 Q105 99 102.6 104 Q101 106 104 106" stroke="url(#dr4Vine)" stroke-width="1.6" fill="none" stroke-linecap="round"/>
  ${leaf(97.6, 87, -20, .9)}${leaf(101, 97, 20, .8)}
  <g class="dr4-tip"><path d="M100 104 Q106 100 107 94 Q108.6 90 ${TX} ${TY - 1}" stroke="${OL}" stroke-width="2.8" fill="none" stroke-linecap="round"/><path d="M100 104 Q106 100 107 94 Q108.6 90 ${TX} ${TY - 1}" stroke="url(#dr4Vine)" stroke-width="1.4" fill="none" stroke-linecap="round"/>
    ${leaf(107, 95, -60, .8)}<path class="dr4-bud" d="M${TX} ${TY + 1} Q${TX - 2.6} ${TY - 2} ${TX} ${TY - 5.6} Q${TX + 2.6} ${TY - 2} ${TX} ${TY + 1}Z" fill="url(#dr4Pet)" stroke="${OL}" stroke-width=".8"/></g>`;
const armR = `<g class="dr4-armR">${limb('M80 77 Q97 83 100.6 97 Q102 106 103.6 111', 8.6, WOOD)}
  <path d="M86 81 Q95 86 98 93 M99.6 101 Q100.4 106 101.6 109" stroke="#2a1608" stroke-width=".9" fill="none" opacity=".75"/><path d="M86 78.6 Q95 81.6 99 90" stroke="#c08a5a" stroke-width=".8" fill="none" opacity=".45" stroke-linecap="round"/>
  <ellipse cx="99.6" cy="96" rx="1.6" ry="1" fill="#2a1608" opacity=".7" transform="rotate(70 99.6 96)"/>
  <path d="M103.6 111 L110 113 M103.6 111 L108 117.6 M103 111.6 L102.4 119 M103.6 111 L109.4 109.6" stroke="${OL}" stroke-width="3.8" fill="none" stroke-linecap="round"/>
  <path d="M103.6 111 L110 113 M103.6 111 L108 117.6 M103 111.6 L102.4 119 M103.6 111 L109.4 109.6" stroke="${WOOD}" stroke-width="2" fill="none" stroke-linecap="round"/>
  ${vine}</g>`;
const body = `${shadow(40)}
<g class="dr4-body"><g class="dr4-up">
<g class="dr4-hairB">${hairBack}</g>
<g class="dr4-collar">${collar}</g>
${robe}
<g class="dr4-chest">${chest}</g>
${armR}${armL}
<g class="dr4-mantle">${mantleL}${mantleR}</g>
${head}
</g></g>`;
SPEC_ART.druid = sv(body, defs, DR4.K); try { SPEC_ART_BASE.druid = SPEC_ART.druid; } catch(e){}
try { delete ART_ANIM.druid; } catch(e){}
})();

/* ---------- Ruhe-Momente (zwei Fassungen, Zufall) ---------- */
const DR4_IDLE = {
  /* A: Holzarm hebt sich leicht, die Knospe an der Ranke erblüht zur Blume, hält kurz, dann lösen sich die Blätter und taumeln zu Boden */
  A(h){
    const arm = a3Q(h, '.dr4-armR'), bud = a3Q(h, '.dr4-bud'); if(!arm) return null;
    const D = 4600, [TX, TY] = DR4.TIP, F = [TX, TY - 4];
    a3An(arm, 80, 77, [{transform:'none'}, {transform:'rotate(-7deg)', offset:.14}, {transform:'rotate(-7deg)', offset:.5}, {transform:'rotate(-2deg)', offset:.62}, {transform:'none'}], {duration:D});
    if(bud) bud.animate([{opacity:1}, {opacity:1, offset:.14}, {opacity:0, offset:.2}, {opacity:0, offset:.9}, {opacity:1}], {duration:D});
    const pet = [0, 72, 144, 216, 288].map(a => `<g class="dr4-ip"><ellipse cx="${F[0]}" cy="${F[1] - 4}" rx="2.6" ry="4.2" transform="rotate(${a} ${F[0]} ${F[1]})" fill="#ffb4d4" stroke="${DR4.OL}" stroke-width=".7"/><ellipse cx="${F[0]}" cy="${F[1] - 5.4}" rx="1" ry="2" transform="rotate(${a} ${F[0]} ${F[1]})" fill="#fff0f6" opacity=".6"/></g>`).join('');
    const g = a3Add(h, `${pet}<circle class="dr4-ic" cx="${F[0]}" cy="${F[1]}" r="1.9" fill="#ffe14a" stroke="${DR4.OL}" stroke-width=".6"/>`, 'dr4-ibl', '.dr4-armR');
    if(!g) return null;
    const ps = [...g.querySelectorAll('.dr4-ip')], c = g.querySelector('.dr4-ic');
    a3An(c, F[0], F[1], [{transform:'scale(0)'}, {transform:'scale(0)', offset:.16}, {transform:'scale(1.15)', offset:.24}, {transform:'scale(1)', offset:.3}, {transform:'scale(1)', offset:.78}, {transform:'scale(0)', offset:.86}, {transform:'scale(0)'}], {duration:D, fill:'forwards'});
    ps.forEach((p, i) => { const o = .17 + i * .012, fl = .5 + i * .05, sx = (i % 2 ? 1 : -1) * (6 + i * 3), dy = 40 + i * 6;
      a3An(p, F[0], F[1], [{transform:'scale(0)', opacity:1}, {transform:'scale(0)', opacity:1, offset:o}, {transform:'scale(1.1)', opacity:1, offset:o + .08}, {transform:'scale(1)', opacity:1, offset:fl},
        {transform:`translate(${sx * .5}px,${dy * .3}px) rotate(${50 + i * 10}deg) scale(.9)`, opacity:1, offset:fl + .12},
        {transform:`translate(${-sx * .4}px,${dy * .65}px) rotate(${120 + i * 15}deg) scale(.8)`, opacity:.8, offset:Math.min(.96, fl + .26)},
        {transform:`translate(${sx}px,${dy}px) rotate(${200 + i * 20}deg) scale(.7)`, opacity:0}], {duration:D, fill:'forwards'}); });
    a3Kill(g, D + 50);
    a3Later(h, D * .26, () => { const p = a3Pos(h, 62 + (F[0] - 62) * DR4.K, 157 + (F[1] - 157) * DR4.K); AX.sparks(h, ['#ffe0f0', '#fff6b0'], 5, {dx:p.dx, dy:p.dy, dist:11, sz:2.2, shape:'glint', dur:520}); });
    return 'sparkle'; },
  /* B: Geisterruf – Stab hebt sich, Kugel flammt auf, grüne Lichter steigen spiralförmig ums Geweih, die Geweihblüten gehen auf, zwei Blätter fallen */
  B(h){
    const arm = a3Q(h, '.dr4-armL'), orb = a3Q(h, '.dr4-orb'), og = a3Q(h, '.dr4-oglow'), eyes = a3Q(h, '.dr4-eyes'), hd = a3Q(h, '.dr4-head'); if(!arm) return null;
    const D = 3600, [OX, OY] = DR4.ORB;
    a3An(arm, 45, 80, [{transform:'none'}, {transform:'translate(1px,-7px) rotate(4deg)', offset:.18}, {transform:'translate(1px,-7px) rotate(4deg)', offset:.66}, {transform:'none', offset:.86}, {transform:'none'}], {duration:D});
    if(hd) a3An(hd, 62, 70, [{transform:'none'}, {transform:'rotate(-3deg)', offset:.22}, {transform:'rotate(-3deg) translateY(-1px)', offset:.6}, {transform:'none', offset:.85}, {transform:'none'}], {duration:D});
    if(orb) a3An(orb, OX, OY, [{transform:'none', filter:'none'}, {transform:'none', filter:'none', offset:.18}, {transform:'scale(1.3)', filter:'brightness(1.5) drop-shadow(0 0 3px #7affa8)', offset:.26}, {transform:'scale(1.15)', filter:'brightness(1.25) drop-shadow(0 0 2px #7affa8)', offset:.66}, {transform:'none', filter:'none', offset:.86}, {transform:'none', filter:'none'}], {duration:D});
    if(og) a3An(og, OX, OY, [{transform:'none', opacity:1}, {transform:'none', opacity:1, offset:.18}, {transform:'scale(1.7)', opacity:1, offset:.28}, {transform:'scale(1.3)', opacity:.8, offset:.66}, {transform:'none', opacity:1}], {duration:D});
    if(eyes) eyes.animate([{filter:'drop-shadow(0 0 1.8px #7affa8)'}, {filter:'drop-shadow(0 0 1.8px #7affa8)', offset:.24}, {filter:'drop-shadow(0 0 3.4px #7affa8) brightness(1.4)', offset:.32}, {filter:'drop-shadow(0 0 1.8px #7affa8)', offset:.8}, {filter:'drop-shadow(0 0 1.8px #7affa8)'}], D);
    a3Q(h, '.dr4-head') && [...a3Svg(h).querySelectorAll('.dr4-ab')].forEach((b, i) => { b.style.transformBox = 'fill-box'; b.style.transformOrigin = '50% 50%'; b.animate([{transform:'none'}, {transform:'none', offset:.36 + i * .03}, {transform:'scale(1.4) rotate(20deg)', offset:.44 + i * .03}, {transform:'scale(1.2) rotate(12deg)', offset:.7}, {transform:'none'}], {duration:D, easing:'ease-in-out'}); });
    /* Lichter: von der Kugel in einer Spirale zum Geweih */
    const W = [0, 1, 2, 3].map(i => `<circle class="dr4-w" r="${1.6 - i * .15}" fill="#c8ffdc" style="filter:drop-shadow(0 0 2px #7affa8)" opacity="0"/>`).join('');
    const g = a3Add(h, W, 'dr4-iw');
    if(g){ [...g.children].forEach((w, i) => { const kf = []; const N = 14;
        for(let k = 0; k <= N; k++){ const t = k / N, x = OX + (62 - OX) * t + Math.sin(t * Math.PI * 2.4 + i * 1.6) * (10 + 6 * t), y = OY - 6 - t * 32 + Math.cos(t * Math.PI * 2.4 + i * 1.6) * 3;
          kf.push({transform:`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`, opacity:t < .1 ? t * 10 : t > .8 ? (1 - t) * 5 : 1}); }
        w.animate(kf, {duration:1700, delay:D * .26 + i * 160, easing:'ease-in-out', fill:'both'}); });
      a3Kill(g, D * .26 + 2400); }
    /* zwei Blätter lösen sich vom Geweih */
    const lf = a3Add(h, `${DR4.leaf(0, 0, 0, 1)}${DR4.leaf(0, 0, 0, .9)}`.replace(/url\(#dr4Leaf\)/g, '#5ac85a'), 'dr4-ilf');
    if(lf){ [[30, 22, 1], [94, 21, -1]].forEach(([x, y, s], i) => { const L = lf.children[i];
        L.animate([{transform:`translate(${x}px,${y}px) rotate(0deg)`, opacity:0}, {transform:`translate(${x}px,${y}px) rotate(0deg)`, opacity:1, offset:.05},
          {transform:`translate(${x + s * 8}px,${y + 24}px) rotate(${s * 120}deg)`, opacity:1, offset:.4}, {transform:`translate(${x - s * 4}px,${y + 50}px) rotate(${s * 220}deg)`, opacity:1, offset:.75},
          {transform:`translate(${x + s * 6}px,${y + 76}px) rotate(${s * 320}deg)`, opacity:0}], {duration:2200, delay:D * .4 + i * 260, easing:'ease-in-out', fill:'both'}); });
      a3Kill(lf, D * .4 + 2800); }
    a3Later(h, D * .27, () => { const p = a3Pos(h, 62 + (OX - 62) * DR4.K, 157 + (OY - 157) * DR4.K); AX.sparks(h, ['#c8ffdc', '#7affa8'], 6, {dx:p.dx, dy:p.dy, dist:14, sz:2.4, shape:'glint', dur:520}); });
    return 'sparkle'; },
};
IDLE.druid = h => DR4_IDLE[Math.random() < .5 ? 'A' : 'B'](h);

/* ---------- Angriff (Figur): gemeinsamer Teil = Holzarm und Kugel in Geistfarbe; Haltung je Geist verschieden.
   Die Ziel-Effekte je Geist (Wolf Kiefer, Bär Pranke + Beben, Hirsch Blütenstoß, Rabe Sturzflug, Spinne Netz + Gift, ohne Geist Ranken) bleiben in ATK_DEFS.druid. ---------- */
function dr4Cast(h, o){ if(PREVIEW || FASTFWD || !h || h.spec !== 'druid' || !h.el || !a3Svg(h)) return;
  const k = axSpi(h), q = s => a3Q(h, s), arm = q('.dr4-armR'), tip = q('.dr4-tip'), orb = q('.dr4-orb'), up = q('.dr4-up'), hd = q('.dr4-head'), armL = q('.dr4-armL');
  const c = (ATK_DEFS.druid.cols(h) || ['#5ad89a'])[0], g = o && o.last ? 1.15 : 1, D = Math.round(360 * (o && o.last ? 1.1 : 1));
  const r = v => (v * g).toFixed(1), A = (el, ox, oy, kf, d = D) => el && a3An(el, ox, oy, kf, {duration:d});
  if(orb) orb.animate([{filter:'none'}, {filter:`brightness(1.6) drop-shadow(0 0 3px ${c})`, offset:.4}, {filter:'none'}], {duration:D + 140});
  const ghost = () => { const sp = h.el.querySelector('.m2spirit'); if(sp) sp.animate([{translate:'0 0', scale:'1'}, {translate:`${r(12)}px -2px`, scale:'1.1', offset:.4}, {translate:'0 0', scale:'1'}], {duration:D + 60, easing:'ease-out'}); };
  if(k === 'wolf'){                                                    // Wolf: schneller Ausfall nach vorn, Geist springt mit
    A(arm, 80, 77, [{transform:'none'}, {transform:`rotate(${r(-12)}deg)`, offset:.25}, {transform:`rotate(${r(12)}deg) translateX(3px)`, offset:.5}, {transform:'none'}]);
    A(up, 62, 156, [{transform:'none'}, {transform:`translateX(${r(3)}px) skewX(-2deg)`, offset:.45}, {transform:'none'}]); ghost();
  } else if(k === 'bear'){                                             // Bär: Holzarm hoch, schwerer Schlag nach unten, Figur staucht
    A(arm, 80, 77, [{transform:'none'}, {transform:`rotate(${r(-30)}deg)`, offset:.35}, {transform:`rotate(${r(16)}deg)`, offset:.55}, {transform:`rotate(${r(12)}deg)`, offset:.7}, {transform:'none'}], D + 80);
    A(up, 62, 156, [{transform:'none'}, {transform:'translateY(-2px)', offset:.35}, {transform:`scale(1.03,${(1 - .04 * g).toFixed(3)})`, offset:.56}, {transform:'none'}], D + 80); ghost();
    a3Later(h, (D + 80) * .55, () => { const p = a3Pos(h, 106, 156); AX.sparks(h, ['#8a7a6a', '#6a5a4a'], 4, {dx:p.dx, dy:p.dy, dir:-Math.PI / 2, spread:2.4, dist:12, sz:9, shape:'dust', grow:true, dur:420}); });
  } else if(k === 'deer'){                                             // Hirsch: Kopfstoß mit dem Geweih, Stab stößt mit, Geweihblüten leuchten
    A(hd, 62, 70, [{transform:'none'}, {transform:'rotate(-5deg)', offset:.3}, {transform:`rotate(${r(7)}deg) translateX(2px)`, offset:.55}, {transform:'none'}]);
    A(armL, 45, 80, [{transform:'none'}, {transform:`translateX(${r(4)}px) rotate(5deg)`, offset:.5}, {transform:'none'}]);
    A(arm, 80, 77, [{transform:'none'}, {transform:`rotate(${r(8)}deg)`, offset:.5}, {transform:'none'}]); ghost();
    a3Svg(h).querySelectorAll('.dr4-ab').forEach(b => b.animate([{filter:'none'}, {filter:'brightness(1.4) drop-shadow(0 0 2px #ffb8d8)', offset:.5}, {filter:'none'}], D + 100));
  } else if(k === 'raven'){                                            // Rabe: Arm schnellt nach oben, Federn lösen sich aus dem Mantel
    A(arm, 80, 77, [{transform:'none'}, {transform:`rotate(${r(-32)}deg)`, offset:.4}, {transform:`rotate(${r(-26)}deg)`, offset:.6}, {transform:'none'}], D + 60); ghost();
    a3Later(h, D * .35, () => { const p = a3Pos(h, 86, 78); AX.sparks(h, ['#1a2448', '#2a3a7a', '#141a34'], 3, {dx:p.dx, dy:p.dy, dir:-Math.PI / 3, spread:1.4, dist:22, sz:5, shape:'leaf', spin:8, grav:18, dur:620}); });
  } else if(k === 'spider'){                                           // Spinne: Ranke peitscht zweimal, Zweigfinger zucken
    A(tip, 100, 104, [{transform:'none'}, {transform:`rotate(${r(-26)}deg)`, offset:.2}, {transform:`rotate(${r(22)}deg)`, offset:.42}, {transform:`rotate(${r(-16)}deg)`, offset:.64}, {transform:`rotate(${r(12)}deg)`, offset:.82}, {transform:'none'}], D + 120);
    A(arm, 80, 77, [{transform:'none'}, {transform:'rotate(-6deg)', offset:.2}, {transform:`rotate(${r(8)}deg)`, offset:.42}, {transform:'rotate(-4deg)', offset:.64}, {transform:'none'}], D + 120); ghost();
  } else {                                                             // ohne Geist: Holzarm weist zum Boden, Ranken wachsen beim Gegner
    A(arm, 80, 77, [{transform:'none'}, {transform:`rotate(${r(-8)}deg)`, offset:.25}, {transform:`rotate(${r(18)}deg)`, offset:.55}, {transform:'none'}]);
    A(tip, 100, 104, [{transform:'none'}, {transform:`rotate(${r(24)}deg) scale(1.1)`, offset:.55}, {transform:'none'}], D + 80);
    a3Later(h, D * .5, () => { const p = a3Pos(h, 104, 156); AX.sparks(h, ['#5ac85a', '#8ae08a'], 4, {dx:p.dx, dy:p.dy, dir:-Math.PI / 2, spread:1.8, dist:16, sz:4, shape:'leaf', spin:6, grav:14, dur:520}); });
  }
}
{ const _c = ATK_DEFS.druid.core; ATK_DEFS.druid.core = function(h, t, o){ if(!o.from && !o.i) try { dr4Cast(h, o); } catch(e){} return _c.apply(this, arguments); }; }

/* ---------- Tod a4bloom: Zucken, Augen erlöschen; Körper sinkt in den Boden, die Maske fällt zur Seite und bleibt liegen, der Stab bleibt stehen
             (Kugel erlischt), Federn wehen davon, Moos wächst, eine Blume treibt aus, erblüht und welkt langsam ---------- */
DEATH_STYLE.druid = 'a4bloom';
{ const K = DR4.K, OL = DR4.OL, P = (x, y) => a3P(x, y, K);
  const [mx, my] = P(50, 157), [fx, fy] = P(50, 152);
  const mound = `<g transform="translate(${mx} ${my})"><g transform="scale(1 0)">${a3SmilT('scale', '1 0;1.05 1.1;1 1', .6, 1, ' keyTimes="0;.7;1"')}
    <path d="M-22 0 Q-20 -7 -12 -8 Q-6 -13 2 -10 Q10 -13 16 -7 Q23 -6 24 0 Q0 3 -22 0Z" fill="#4a3a24" stroke="${OL}" stroke-width="1.4" stroke-linejoin="round"/>
    <path d="M-18 -3 Q-14 -9 -6 -8 Q0 -12 6 -8 Q12 -10 18 -4 Q8 -5 0 -6 Q-10 -5 -18 -3Z" fill="#3e7a2e" stroke="${OL}" stroke-width="1"/>
    <path d="M-12 -7 Q-6 -10 0 -9" stroke="#7ac85a" stroke-width=".8" fill="none" opacity=".7"/></g></g>`;
  const pet = [0, 72, 144, 216, 288].map((a, i) => `<g transform="rotate(${a})"><ellipse cy="-5.6" rx="3.4" ry="5.6" fill="#ffb4d4" stroke="${OL}" stroke-width=".8">
      ${a3Smil('fill', '#ffb4d4;#ffb4d4;#c88a8a', 2, 3.6, ' keyTimes="0;.2;1"')}${i === 1 || i === 3 ? `${a3SmilT('translate', `0 0;0 0;${i === 1 ? 10 : -8} 26`, 1.6, 4 + i * .2, ' keyTimes="0;.1;1"')}${a3Smil('opacity', '1;1;0', 1.6, 4 + i * .2, ' keyTimes="0;.7;1"')}` : ''}</ellipse></g>`).join('');
  const flower = `<g transform="translate(${fx} ${fy})"><g transform="scale(1 0)">${a3SmilT('scale', '1 0;1 1', .8, 1.45)}
    <path d="M0 0 Q-3 -14 1 -26" stroke="${OL}" stroke-width="4" fill="none" stroke-linecap="round">${a3Smil('d', 'M0 0 Q-3 -14 1 -26;M0 0 Q-3 -14 1 -26;M0 0 Q4 -14 11 -20', 2.4, 3.4, ' keyTimes="0;.2;1"')}</path>
    <path d="M0 0 Q-3 -14 1 -26" stroke="#4aa83a" stroke-width="2.2" fill="none" stroke-linecap="round">${a3Smil('d', 'M0 0 Q-3 -14 1 -26;M0 0 Q-3 -14 1 -26;M0 0 Q4 -14 11 -20', 2.4, 3.4, ' keyTimes="0;.2;1"')}${a3Smil('stroke', '#4aa83a;#4aa83a;#7a7a3a', 2.4, 3.4, ' keyTimes="0;.2;1"')}</path>
    <path d="M-1 -10 Q-9 -14 -11 -8 Q-5 -6 -1 -10Z" fill="#5ac85a" stroke="${OL}" stroke-width=".8"/><path d="M0 -16 Q8 -20 10 -14 Q4 -12 0 -16Z" fill="#5ac85a" stroke="${OL}" stroke-width=".8"/>
    <g transform="translate(1 -26)">${a3SmilT('translate', '1 -26;1 -26;11 -20', 2.4, 3.4, ' keyTimes="0;.2;1"')}<g transform="scale(0)">${a3SmilT('scale', '0;1.15;1', .6, 2.1)}
      <g>${a3SmilT('rotate', '0;0;38', 2.4, 3.4, ' keyTimes="0;.2;1"')}${pet}<circle r="2.6" fill="#ffe14a" stroke="${OL}" stroke-width=".7">${a3Smil('fill', '#ffe14a;#ffe14a;#b89a3a', 2, 3.6, ' keyTimes="0;.2;1"')}</circle></g></g></g></g></g>`;
  const glints = [0, 1, 2].map(i => { const [x, y] = P(44 + i * 7, 120 - i * 6); return `<circle cx="${x}" cy="${y}" r="1.4" fill="#fff0f6" opacity="0" style="filter:drop-shadow(0 0 2px #ffb8d8)">${a3Smil('opacity', '0;1;0', .7, 2.2 + i * .12)}${a3SmilT('translate', '0 0;0 -10', .7, 2.2 + i * .12)}</circle>`; }).join('');
  const feathers = [[40, 78, -26, 18, .55], [86, 80, 24, 12, .7], [48, 86, -14, 30, .85]].map(([x, y, dx, dy, b]) => { const [px, py] = P(x, y);
    return `<g opacity="0">${a3Smil('opacity', '0;1;1;0', 1.4, b, ' keyTimes="0;.1;.7;1"')}<g transform="translate(${px} ${py})">${a3SmilT('translate', `${px} ${py};${px + dx * .5} ${py - 10};${px + dx} ${py + dy}`, 1.4, b, ' keyTimes="0;.4;1"')}
      <path d="M0 -6 Q3 0 0 7 Q-3 0 0 -6Z" fill="#24223a" stroke="${OL}" stroke-width=".8">${a3SmilT('rotate', `0;${dx > 0 ? 160 : -160}`, 1.4, b)}</path></g></g>`; }).join('');
  DEATH_PROPS.a4bloom = {b:`${mound}${flower}`, f:`${feathers}${glints}`};
}
