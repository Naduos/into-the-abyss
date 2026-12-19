/* ===== 19.12. Nachtschicht Grafik: Briarblade Twins neu (ersetzt twin()/briarblade/thornblade in ev2/c30/eart/elite/forest.js) =====
   Gleiche Schnittstelle: EBA_ART.briarblade(st) / EBA_ART.thornblade(st) 150x186, Boden y=180; st.seed 1–2 (Vine Seed, Zwilling als Samen).
   Teile wie vorher: Briarblade pv('back',88,88) + pv('arm',66,86) mit Langschwert; Thornblade beide Arme mit Schwertern. Anker 'vine' 46,112 und 104,112.
   Neu: geflochtener Doppelranken-Leib mit Blattkrause und Wurzelfuß, Rinden-Brustpanzer, Blatt-Schulterstücke, Blattumhang mit Adern,
   Dornenkrone mit Blätterhaar, Dornklingen mit rankenumwickeltem Griff. Samen: dorniger Samen mit leuchtenden Rissen und Keimblättern.
   Leerlauf (SMIL, aus bei anim:0): Oberkörper wiegt, Blätterhaar weht, Ranken-Ringe glimmen, Samen pulsiert. */
(() => {
const {pv, anc, OL, n, mix, lt, dk, lg, rg, glowG, defs, P, C, E, limb, hl, shade, line, shadow, glow, eye, teeth, leaf, spike, svg, uid} = EBA;
const spl = (vals, dur, beg = 0) => `values="${vals}" dur="${dur}s" begin="${beg}s" repeatCount="indefinite" calcMode="spline" keySplines="${vals.split(';').slice(1).map(() => '.45 0 .55 1').join(';')}"`;
const TH = '#f0d890';
const twin = (name, pal) => (st = {}) => { const id = uid(name, st), {m, dk2, lt2, acc} = pal, an = st.anim !== 0;
  const d = defs(lg(id + 'v', lt2, m, false, dk2) + lg(id + 'vv', lt2, dk2) + lg(id + 'c', mix(acc, '#fff', .12), acc, false, mix(acc, '#000', .55)) + lg(id + 'bk', pal.bark[0], pal.bark[1], false, pal.bark[2])
    + lg(id + 'bl', '#ffffff', '#b8c0cc', false, '#6a7484') + glowG(id + 'vg', '#9dff6a', .6) + lg(id + 'gd', '#ffe08a', '#b07a1a') + rg(id + 'sd', lt2, dk2, .4, .3, .85));
  if(st.seed){ const k = st.seed;
    const pod = P('M56 176 Q46 144 76 120 Q106 144 96 176 Q76 186 56 176Z', `url(#${id}sd)`, 2.4)
      + shade('M88 128 Q106 146 96 176 Q86 180 80 180 Q100 150 88 128Z', dk2, .45)
      + `<g>${an ? `<animate attributeName="opacity" ${spl('.5;1;.5', 1.8)}/>` : ''}${line('M76 128 L72 146 L78 160 L74 176 M66 146 L72 152 M84 140 L80 150', '#d8ff9a', 1.6)}</g>`
      + [[58, 150, 200], [94, 150, -20], [62, 132, 230], [90, 132, -50], [54, 166, 180], [98, 166, 0], [76, 120, -90]].map(([x, y, a]) => spike(x, y, a, 10, 5, TH)).join('')
      + hl('M62 150 Q62 136 70 128', .35, 1.4);
    const sprouts = [...Array(3)].map((_, i) => { const on = i < k, x = 66 + i * 10, y = 116 - (i === 1 ? 6 : 0);
      return limb(`M${x + 2} 124 Q${x} ${y + 4} ${x} ${y}`, 1.6, on ? '#6ac84a' : '#4a5a3a') + leaf(x, y, -120 + i * 30, 1.7, on ? '#7ce05a' : '#4a5a3a'); }).join('');
    return svg(150, 186, d + shadow(76, 180, 32, 5) + `<g>${an ? `<animate attributeName="opacity" ${spl('.6;1;.6', 2.2)}/>` : ''}${glow(76, 150, 32, id + 'vg')}</g>` + pod + sprouts
      + leaf(46, 178, 190, 1.8, `url(#${id}v)`) + leaf(98, 178, -10, 1.8, `url(#${id}v)`));
  }
  /* geflochtener Doppelranken-Leib */
  const s1 = 'M70 178 Q56 156 74 140 Q92 124 74 106 Q64 96 76 84', s2 = 'M80 178 Q94 160 76 144 Q58 128 78 110 Q88 98 76 84';
  const body = limb(s2, 9, `url(#${id}vv)`) + limb(s1, 10, `url(#${id}v)`) + `<path d="${s1}" stroke="${lt(m, .45)}" stroke-width="2" fill="none" opacity=".5" transform="translate(-1.6 -1)"/>`
    + [[64, 160, 200], [86, 150, -10], [66, 134, 210], [86, 122, -20], [66, 112, 200]].map(([x, y, a]) => spike(x, y, a, 8, 4, TH)).join('')
    + leaf(84, 168, 20, 1.6, `url(#${id}v)`) + leaf(62, 126, 200, 1.4, `url(#${id}v)`);
  /* Wurzelfuß mit Blättern */
  const feet = P('M52 180 Q72 170 96 180Z', dk2, 2) + limb('M60 178 Q50 180 44 176', 2.4, dk2) + limb('M90 178 Q100 180 106 176', 2.4, dk2)
    + leaf(48, 178, 180, 1.9, `url(#${id}v)`) + leaf(96, 178, 0, 1.9, `url(#${id}v)`) + leaf(70, 180, -100, 1.4, `url(#${id}v)`);
  /* Blattumhang mit Adern */
  const cape = P('M60 66 Q76 58 96 66 L106 122 L96 112 L90 126 L80 110 L72 124 L66 108 L54 118Z', `url(#${id}c)`, 2.2)
    + line('M78 66 L80 108 M70 70 L66 104 M88 68 L94 110', mix(acc, '#000', .5), 1.1, .7) + hl('M64 74 Q60 94 58 110', .2, 1.2);
  /* Rinden-Brustpanzer + Blatt-Schulterstücke */
  const chest = P('M64 76 Q78 70 92 76 L90 100 Q78 106 66 100Z', `url(#${id}bk)`, 2) + line('M70 80 Q72 90 70 98 M78 78 L78 102 M86 80 Q84 90 86 98', pal.bark[2], 1.1, .7)
    + P('M74 86 L78 82 L82 86 L78 92Z', '#7ce05a', 1.1) + hl('M68 80 Q67 88 68 96', .3, 1);
  const pauld = leaf(58, 82, 200, 2.4, `url(#${id}v)`) + leaf(98, 80, -20, 2.4, `url(#${id}v)`);
  /* Kopf: Blätterhaar (weht), Dornenkrone, Gesicht */
  const hair = `<g>${an ? `<animateTransform attributeName="transform" type="rotate" ${spl('0 80 50;3 80 50;0 80 50', 2.6)}/>` : ''}`
    + leaf(96, 46, 10, 2.6, `url(#${id}v)`) + leaf(98, 58, 40, 2.4, `url(#${id}v)`) + leaf(94, 68, 70, 2, `url(#${id}v)`) + leaf(90, 36, -30, 2.2, `url(#${id}v)`) + '</g>';
  const head = P('M60 70 Q58 44 78 38 Q98 42 96 70 Q88 82 78 82 Q66 82 60 70Z', `url(#${id}v)`, 2.4)
    + shade('M90 44 Q98 54 96 70 Q90 78 84 80 Q94 62 90 44Z', dk2, .45)
    + P('M58 52 Q76 22 100 50 Q92 40 78 42 Q66 44 58 52Z', `url(#${id}c)`, 2)
    + spike(80, 36, -100, 13, 5, TH) + spike(92, 42, -60, 11, 4.4, TH) + spike(66, 40, -130, 11, 4.4, TH) + spike(72, 36, -115, 9, 3.6, TH)
    + eye(70, 62, 3.8, pal.eye) + eye(86, 62, 3.8, pal.eye)
    + `<path d="M70 74 Q78 70 86 74" stroke="${OL}" stroke-width="2" fill="none" stroke-linecap="round"/>` + teeth(71, 73, 14, 3, '#f2ead6', 3)
    + line('M64 68 Q66 72 70 72', dk2, 1, .7) + hl('M64 54 Q66 46 72 43', .35, 1.1);
  /* Dornklinge mit rankenumwickeltem Griff */
  const sword = (x, y, rot, l = 52) => `<g transform="translate(${x} ${y}) rotate(${rot})">`
    + P(`M-3.4 0 L-3.4 ${-l * .6} Q-4 ${-l * .85} 0 ${-l - 8} Q4 ${-l * .85} 3.4 ${-l * .6} L3.4 0Z`, `url(#${id}bl)`, 1.8)
    + spike(-3, -l * .4, 200, 6, 3, '#d8dce4') + spike(3, -l * .65, -20, 6, 3, '#d8dce4')
    + line(`M-1 -4 L-1 ${-l * .8}`, '#fff', .8, .7)
    + P('M-11 0 Q0 -4 11 0 L9 5 Q0 2 -9 5Z', `url(#${id}gd)`, 1.6) + P('M-2.2 5 L2.2 5 L2.2 16 L-2.2 16Z', '#4a2a14', 1.4)
    + line('M-2.2 7 L2.2 9 M-2.2 11 L2.2 13', '#7ce05a', 1.2) + C(0, 18, 3, `url(#${id}gd)`, 1.2) + '</g>';
  /* Ranken-Ringe an den Handgelenken (Ranke zum Zwilling: links.js) */
  const tether = `<g>${an ? `<animate attributeName="opacity" ${spl('.55;1;.55', 2)}/>` : ''}${[46, 104].map(x => glow(x, 112, 11, id + 'vg')).join('')}</g>`
    + [46, 104].map(x => `<circle cx="${x}" cy="112" r="6.5" fill="none" stroke="${OL}" stroke-width="4"/><circle cx="${x}" cy="112" r="6.5" fill="none" stroke="#7ce05a" stroke-width="2.2"/>` + leaf(x + 4, 106, -40, 1, '#9aff6a')).join('');
  const wL = E(46, 112, 4.5, 4.5, m, 1.6), wR = E(104, 112, 4.5, 4.5, m, 1.6);
  const arms = pal.twin
    ? pv('arm', 66, 86, limb('M66 86 Q48 96 46 112', 5, `url(#${id}v)`) + sword(46, 112, -30) + wL) + pv('back', 88, 88, limb('M88 88 Q106 98 104 112', 5, `url(#${id}v)`) + sword(104, 112, 24) + wR)
    : pv('back', 88, 88, limb('M88 88 Q110 92 108 116', 5, `url(#${id}v)`) + wR) + pv('arm', 66, 86, limb('M66 86 Q48 96 46 112', 5, `url(#${id}v)`) + sword(46, 112, -24, 62) + wL);
  const upper = `<g>${an ? `<animateTransform attributeName="transform" type="rotate" ${spl('0 76 170;-1.4 76 170;0 76 170;1 76 170;0 76 170', 3.2, pal.twin ? -1.6 : 0)}/>` : ''}` + body + hair + cape + chest + pauld + head + '</g>';
  return svg(150, 186, d + shadow(76, 180, 36, 5) + feet + upper + tether + arms + anc('vine', 46, 112) + anc('vine', 104, 112));
};
EBA_ART.briarblade = twin('bb', {m:'#4c9a3a', dk2:'#20501e', lt2:'#8ad05a', acc:'#3a7a5a', eye:'#e8302a', side:1, bark:['#8a6a3a', '#5a3e1e', '#2a1a0a']});
EBA_ART.thornblade = twin('tb', {m:'#8a4a2a', dk2:'#4a200e', lt2:'#c0784a', acc:'#7a2a2a', eye:'#ffcc2a', side:-1, twin:1, bark:['#6a5a4a', '#3e3228', '#1a140e']});
EBA_KEYS.briarblade = 'b_briarblade'; EBA_KEYS.thornblade = 'b_thornblade';
EBA_STATES.briarblade = [['Entwined', {}], ['Vine Seed 2', {seed:2}], ['Seed 1', {seed:1}]];
EBA_STATES.thornblade = [['Entwined', {}], ['Vine Seed 2', {seed:2}]];
try { SVG.b_briarblade = EBA_ART.briarblade(); SVG.b_thornblade = EBA_ART.thornblade(); } catch(x){}
})();
