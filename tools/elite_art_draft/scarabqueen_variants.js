/* === ENTWURF Scarab Queen: 3 Varianten zur Wahl (ägyptisch, Türkis/Gold/Lapis, Eier-Hinterleib als Gimmick) ===
   A „Pharaonin“: Seitenansicht, gewölbter Türkis-Panzer mit Goldintarsien, Nemes-Kopftuch mit Uräus, durchscheinender Eiersack hinten.
   B „Thronende“: aufgerichtet, Flügel gefächert, Hörnerkrone mit Sonnenscheibe, hält ein Anch-Zepter, Eier-Hinterleib unten.
   C „Brutmutter“: breit und flach, Deckflügel leicht geöffnet, langer segmentierter Eier-Hinterleib, Diadem mit zwei Federn, Gelege daneben.
   st.lay = legt gerade (Eier glühen). Alle stehen auf dem Boden (y ≈ 212). */
(() => {
const {anc, OL, n, mix, lt, dk, lg, rg, glowG, defs, P, C, E, limb, hl, shade, line, shadow, glow, eye, geye, teeth, leaf, spike, svg, uid} = EBA;
const TQ = '#2fc4b8', TQD = '#126a6e', LA = '#2a48a8', LAD = '#101e52', GD = '#f2c23a';
const qDefs = id => lg(id + 'tq', '#7ae8dc', TQ, true, TQD) + lg(id + 'la', '#4a6ad8', LA, true, LAD) + lg(id + 'lg', '#2a3a78', '#0c1438') + lg(id + 'gd', '#ffe58a', '#c8901e')
  + rg(id + 'egg', '#fff6c8', '#e0a030', .4, .35, .8) + lg(id + 'sac', '#f4e4c0', '#c8a878') + glowG(id + 'eg', '#ffcf3a', .7) + glowG(id + 'tg', '#5ff0e0', .75)
  + lg(id + 'wg', '#bff6f0', '#5ab8c8') + lg(id + 'ns', '#3a5ad0', '#1a2a7a', false);
const egg = (id, x, y, r, lay, rot = 0) => `<g transform="rotate(${rot} ${x} ${y})">${(lay ? glow(x, y, r * 2.2, id + 'eg') : '')}${E(x, y, r, r * 1.25, `url(#${id}egg)`, 1.5)}${line(`M${n(x - r * .5)} ${n(y - r * .3)} Q${x} ${n(y + r * .3)} ${n(x + r * .5)} ${n(y - r * .2)}`, lay ? '#ff7a2a' : '#c8801a', 1, .9)}<circle cx="${n(x - r * .35)}" cy="${n(y - r * .5)}" r="${n(r * .18)}" fill="#fff" opacity=".55"/></g>`;
const uraeus = (id, x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${P('M0 0 Q-4 -6 -2 -12 Q2 -18 -2 -22 Q-8 -20 -8 -14 Q-6 -10 -8 -6', `url(#${id}gd)`, 1.6)}${P('M-2 -22 Q-9 -26 -12 -20 Q-10 -16 -6 -17Z', `url(#${id}gd)`, 1.4)}${C(-8, -20, 1.2, '#e8302a', 0)}</g>`;

/* ---------------- A: Pharaonin ---------------- */
EBA_ART.scarabqueenA = (st = {}) => { const id = uid('sqa', st), lay = st.lay, legC = `url(#${id}lg)`, leg = d => limb(d, 5, legC);
  const d = defs(qDefs(id));
  const farLegs = limb('M92 156 Q82 180 74 210', 4.4, '#0c1430') + limb('M118 158 Q128 184 138 210', 4.4, '#0c1430');
  const sac = (lay ? glow(152, 160, 44, id + 'eg') : '') + P('M120 128 Q160 106 186 138 Q200 168 180 198 Q160 214 134 200 Q116 186 116 158Z', `url(#${id}sac)`, 2.4)
    + line('M134 120 Q150 160 144 204 M160 112 Q176 150 168 206', '#a8865a', 1.2, .6) + [[140, 146, 8, -10], [162, 140, 7.5, 10], [154, 166, 8.5, 0], [176, 166, 7, 15], [140, 184, 7.5, -5], [164, 190, 7, 5]].map(([x, y, r, a]) => egg(id, x, y, r, lay, a)).join('')
    + hl('M128 134 Q140 118 156 114', .3);
  const shell = P('M48 150 Q46 102 98 92 Q146 94 150 140 Q148 172 100 178 Q56 178 48 150Z', `url(#${id}tq)`, 2.6) + `<path d="M98 92 Q102 136 100 178" stroke="${OL}" stroke-width="2.2" fill="none"/>`
    + P('M50 152 Q100 168 148 148 Q146 172 100 178 Q56 178 50 152Z', `url(#${id}la)`, 1.8) + line('M56 140 Q100 156 146 138', GD, 2.2) + line('M62 120 Q78 106 94 104 M106 104 Q126 106 138 122', GD, 1.6, .9)
    + `<g transform="translate(78 128)">${C(0, 0, 6, `url(#${id}gd)`, 1.4)}${[0, 45, 90, 135, 180, 225, 270, 315].map(a => `<path d="M0 -8 L0 -11" transform="rotate(${a})" stroke="${GD}" stroke-width="1.4"/>`).join('')}</g>`
    + shade('M128 100 Q150 120 150 140 Q148 172 100 178 Q136 150 128 100Z', TQD, .4) + hl('M60 118 Q72 102 90 98', .28, 1.2);
  const nearLegs = leg('M68 164 Q56 186 46 212') + leg('M96 172 Q98 192 92 212') + leg('M124 166 Q140 186 150 212') + [[46, 212], [92, 212], [150, 212]].map(([x, y]) => E(x, y, 4, 2, `url(#${id}gd)`, 1)).join('');
  const thorax = E(56, 136, 22, 20, `url(#${id}la)`, 2.4) + line('M38 128 Q56 118 74 128', GD, 1.8, .9);
  /* Kopf mit Nemes-Kopftuch und Uräus */
  const head = P('M14 142 L8 132 L16 134 L14 124 L22 128 L24 118 Q36 112 44 124 Q48 140 38 150 Q24 154 14 142Z', `url(#${id}gd)`, 2.2)
    + `<clipPath id="${id}nc"><path d="M24 122 Q34 104 54 108 Q64 118 64 148 Q58 156 50 150 L48 132 Q42 122 30 126Z"/></clipPath>`
    + P('M24 122 Q34 104 54 108 Q64 118 64 148 Q58 156 50 150 L48 132 Q42 122 30 126Z', `url(#${id}ns)`, 2.2)
    + `<g clip-path="url(#${id}nc)">${[0, 1, 2, 3, 4, 5, 6].map(i => `<rect x="20" y="${108 + i * 7}" width="50" height="3.2" fill="${GD}"/>`).join('')}</g>`
    + P('M24 122 Q34 104 54 108 Q64 118 64 148 Q58 156 50 150 L48 132 Q42 122 30 126Z', 'none', 2.2) + P('M22 124 Q36 116 50 124 L48 128 Q36 122 24 128Z', `url(#${id}gd)`, 1.4)
    + geye(32, 134, 4.4, 3.6, '#5ff0e0', id + 'tg') + `<path d="M25 129 L39 131" stroke="${OL}" stroke-width="2.2" stroke-linecap="round"/>` + uraeus(id, 28, 124, .85);
  return svg(196, 222, d + shadow(108, 213, 86, 6) + farLegs + sac + shell + nearLegs + thorax + head);
};

/* ---------------- B: Thronende ---------------- */
EBA_ART.scarabqueenB = (st = {}) => { const id = uid('sqb', st), lay = st.lay, legC = `url(#${id}lg)`, leg = d => limb(d, 5, legC);
  const d = defs(qDefs(id) + rg(id + 'sd', '#ffe08a', '#d8301a', .45, .4, .7));
  const wings = P('M112 92 Q150 40 184 58 Q170 80 176 104 Q150 108 120 122Z', `url(#${id}wg)`, 1.8, ' opacity=".85"') + line('M118 110 Q148 72 178 62 M120 116 Q150 96 174 94', '#2a8a9a', 1.2, .7)
    + P('M90 96 Q66 52 40 62 Q52 84 48 104 Q70 110 88 118Z', `url(#${id}wg)`, 1.8, ' opacity=".7"');
  const sac = (lay ? glow(104, 180, 46, id + 'eg') : '') + P('M64 176 Q62 148 104 146 Q148 148 146 178 Q142 206 104 208 Q68 206 64 176Z', `url(#${id}sac)`, 2.4)
    + [[82, 172, 8, -10], [104, 166, 8.5, 0], [126, 172, 8, 10], [92, 192, 7.5, -5], [116, 192, 7.5, 5]].map(([x, y, r, a]) => egg(id, x, y, r, lay, a)).join('') + line('M70 186 Q104 198 140 186', '#a8865a', 1.2, .6);
  const legs = leg('M80 150 Q60 176 52 210') + leg('M128 150 Q150 176 158 210') + leg('M92 156 Q86 186 88 210') + leg('M118 156 Q124 186 122 210') + [[52, 210], [158, 210], [88, 210], [122, 210]].map(([x, y]) => E(x, y, 4, 2, `url(#${id}gd)`, 1)).join('');
  const body = P('M72 132 Q66 92 104 78 Q142 92 136 132 Q130 156 104 158 Q78 156 72 132Z', `url(#${id}tq)`, 2.6) + `<path d="M104 82 L104 158" stroke="${OL}" stroke-width="2"/>`
    + line('M76 136 Q104 148 132 136', GD, 2.2) + line('M80 104 Q92 96 100 98 M108 98 Q118 96 128 104', GD, 1.6, .9) + shade('M118 84 Q140 100 136 132 Q130 156 106 158 Q130 130 118 84Z', TQD, .4) + hl('M80 100 Q88 88 98 84', .28, 1.2);
  const thorax = E(104, 76, 20, 14, `url(#${id}la)`, 2.4) + line('M88 72 Q104 66 120 72', GD, 1.6);
  /* Anch-Zepter in den Vorderbeinen */
  const ankh = limb('M38 210 L38 70', 3.4, '#e8b830') + `<ellipse cx="38" cy="56" rx="8" ry="11" fill="none" stroke="${OL}" stroke-width="6"/><ellipse cx="38" cy="56" rx="8" ry="11" fill="none" stroke="#f2c23a" stroke-width="3.4"/>` + limb('M26 70 L50 70', 3.4, '#e8b830');
  const fore = leg('M86 92 Q60 98 42 100') + leg('M90 104 Q66 116 42 120');
  const head = P('M64 74 Q60 58 76 52 Q92 52 94 66 Q92 80 80 84 Q66 84 64 74Z', `url(#${id}la)`, 2.4) + P('M66 78 L56 76 L62 70 L54 66 L64 62 L62 54 Q72 58 74 66Z', `url(#${id}gd)`, 1.8)
    + geye(76, 66, 4.2, 3.4, '#5ff0e0', id + 'tg') + `<path d="M69 60 L83 62" stroke="${OL}" stroke-width="2.2" stroke-linecap="round"/>`
    + P('M70 52 Q58 30 66 16 Q68 34 78 46Z', `url(#${id}gd)`, 1.8) + P('M90 50 Q104 30 98 16 Q92 34 84 46Z', `url(#${id}gd)`, 1.8) + C(82, 30, 10, `url(#${id}sd)`, 1.8) + uraeus(id, 78, 54, .8);
  return svg(196, 222, d + shadow(104, 212, 70, 6) + wings + legs + sac + body + thorax + ankh + fore + head);
};

/* ---------------- C: Brutmutter ---------------- */
EBA_ART.scarabqueenC = (st = {}) => { const id = uid('sqc', st), lay = st.lay, legC = `url(#${id}lg)`, leg = d => limb(d, 5, legC);
  const d = defs(qDefs(id));
  const clutch = [[176, 202, 7, 10], [188, 204, 6, -8], [166, 206, 6, 0]].map(([x, y, r, a]) => egg(id, x, y, r, lay, a)).join('');
  /* langer, segmentierter Eier-Hinterleib */
  const abd = (lay ? glow(150, 176, 40, id + 'eg') : '') + [0, 1, 2, 3].map(i => { const x = 118 + i * 16, y = 170 + i * 6, r = 22 - i * 3; return E(x, y, r, r * .8, `url(#${id}sac)`, 2.2) + egg(id, x, y - 2, r * .42, lay, i * 8); }).join('')
    + P('M168 182 Q178 190 176 198 L168 196Z', `url(#${id}sac)`, 1.6);
  const legs = leg('M58 168 Q40 186 30 210') + leg('M84 174 Q82 194 76 210') + leg('M110 176 Q122 194 130 210') + [[30, 210], [76, 210], [130, 210]].map(([x, y]) => E(x, y, 4, 2, `url(#${id}gd)`, 1)).join('');
  const wing = P('M100 122 Q150 96 176 112 Q156 132 120 146Z', `url(#${id}wg)`, 1.8, ' opacity=".85"') + line('M106 130 Q140 108 170 112 M110 138 Q140 124 162 122', '#2a8a9a', 1.1, .7);
  const shell = P('M40 164 Q40 124 84 116 Q124 118 128 156 Q124 180 84 182 Q46 182 40 164Z', `url(#${id}tq)`, 2.6) + P('M86 118 Q118 104 136 120 Q124 138 108 150Z', `url(#${id}tq)`, 2.2)
    + line('M44 166 Q84 178 124 162', GD, 2.2) + line('M52 140 Q66 128 82 126', GD, 1.6, .9) + line('M90 122 Q112 114 128 122', GD, 1.6, .9) + shade('M100 124 Q128 136 128 156 Q124 180 90 182 Q118 160 100 124Z', TQD, .4) + hl('M52 134 Q62 122 76 120', .28, 1.2);
  const thorax = E(46, 150, 20, 18, `url(#${id}la)`, 2.4) + line('M30 144 Q46 136 62 144', GD, 1.6);
  const head = P('M8 158 L2 148 L10 150 L8 140 L16 144 L18 134 Q30 130 36 140 Q40 154 30 162 Q16 166 8 158Z', `url(#${id}gd)`, 2.2)
    + geye(24, 148, 4.2, 3.4, '#5ff0e0', id + 'tg') + `<path d="M17 142 L31 144" stroke="${OL}" stroke-width="2.2" stroke-linecap="round"/>`
    + P('M16 134 Q26 124 38 132 L36 138 Q26 132 18 138Z', `url(#${id}gd)`, 1.6) + [20, 28].map(x => C(x, 134, 1.8, TQ, .8)).join('')
    + P('M30 130 Q26 104 36 84 Q40 104 36 130Z', `url(#${id}tq)`, 1.6) + line('M33 126 Q32 106 36 90', GD, 1, .8) + P('M36 130 Q40 106 52 90 Q50 110 40 132Z', `url(#${id}gd)`, 1.6) + uraeus(id, 14, 136, .8);
  return svg(200, 222, d + shadow(104, 212, 92, 6) + clutch + wing + abd + legs + shell + thorax + head);
};
EBA_STATES.scarabqueenA = [['A Pharaonin', {}], ['legt Eier', {lay:1}]];
EBA_STATES.scarabqueenB = [['B Thronende', {}], ['legt Eier', {lay:1}]];
EBA_STATES.scarabqueenC = [['C Brutmutter', {}], ['legt Eier', {lay:1}]];
EBA_KEYS.scarabqueenA = 'b_scarabqueen'; EBA_KEYS.scarabqueenB = 'b_scarabqueen'; EBA_KEYS.scarabqueenC = 'b_scarabqueen';
})();
