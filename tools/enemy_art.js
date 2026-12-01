/* ---------- Biom-Gegner: Modelle aus Bausteinen (Körper + Palette + Waffe) ----------
   Jeder Körpertyp hat Ankerpunkte: f = vordere Hand (links, zu den Helden), b = hintere Hand, h = Kopf (für Krone) */
const EPAL = {
  // Wald
  oak:{m:'#8a6236', d:'#3e2a14', a:'#5aa83a', a2:'#3a7a22', e:'#ffd23a'}, thorn:{m:'#3f7a2c', d:'#1e3a12', a:'#e0d0a0', a2:'#2c5a1c', e:'#ff6a3a'},
  lily:{m:'#f4ecff', d:'#6a5a8a', a:'#4a9a3a', a2:'#ffd84a', e:'#3a2a5a'}, moss:{m:'#6aa84a', d:'#2a4a1a', a:'#ece0c2', a2:'#9ad06a', e:'#1a2a0a'},
  nightshade:{m:'#7a2a9a', d:'#2a0e3a', a:'#3a7a2a', a2:'#1a1a2a', e:'#c8ff5a'}, hexroot:{m:'#5a3a5a', d:'#22121e', a:'#4a7a3a', a2:'#c88aff', e:'#d8a8ff'},
  sun:{m:'#ffcf4a', d:'#8a5a0a', a:'#4a9a3a', a2:'#ff8a1a', e:'#5a2a00'}, thistle:{m:'#a86ad8', d:'#3a1a5a', a:'#5a8a3a', a2:'#e0c8ff', e:'#2a0a3a'},
  reed:{m:'#9ab84a', d:'#3a4a12', a:'#c8a860', a2:'#6a8a2a', e:'#ffe07a'}, pine:{m:'#6a4a2a', d:'#2a1a0a', a:'#2f6a3a', a2:'#1e4a28', e:'#ffd23a'},
  fern:{m:'#4a9a4a', d:'#1a3a1a', a:'#2e7a34', a2:'#9ae07a', e:'#fff07a'}, spore:{m:'#a8743a', d:'#4a2a0a', a:'#f2e2c2', a2:'#c8ff8a', e:'#2a1a0a'},
  briar:{m:'#5a3a24', d:'#20120a', a:'#a8242a', a2:'#3a6a22', e:'#ff3a2a'}, bramble:{m:'#3f6a2a', d:'#18300e', a:'#c8b088', a2:'#6a2a1a', e:'#ff7a2a'},
  flytrap:{m:'#6ab83a', d:'#2a4a12', a:'#d8303a', a2:'#f2f0d8', e:'#ffef3a'}, sprout:{m:'#8ad84a', d:'#3a6a1a', a:'#a8743a', a2:'#c8f08a', e:'#1a2a0a'},
  elder:{m:'#5a4228', d:'#24180a', a:'#3a7a2a', a2:'#8ab84a', e:'#ffb02a'}, bloodbloom:{m:'#b81a3a', d:'#4a0612', a:'#3a6a2a', a2:'#ffd84a', e:'#ffe07a'},
  briarblade:{m:'#4f7a2a', d:'#1e3410', a:'#c8c8d0', a2:'#a8242a', e:'#ff4a2a'}, thornblade:{m:'#7a4a2a', d:'#2e1a0a', a:'#c8c8d0', a2:'#3a6a22', e:'#ffcf3a'},
  // Nacht
  bone:{m:'#ece4ce', d:'#6a604c', a:'#7a6a52', a2:'#a8a8b0', e:'#ff3a2a'}, hexbone:{m:'#e0d8c0', d:'#5a5040', a:'#4a2a6a', a2:'#b47cff', e:'#c88aff'},
  bonemage:{m:'#e8e0c8', d:'#5a5040', a:'#2a2a6a', a2:'#8a7aff', e:'#9a8aff'}, necro:{m:'#e0d8c0', d:'#4a4436', a:'#1e3a2a', a2:'#5aff9a', e:'#5aff9a'},
  zombie:{m:'#7a9a6a', d:'#2a3a22', a:'#4a3a5a', a2:'#6a5a4a', e:'#ffef5a'}, nurse:{m:'#8aa87a', d:'#2a3a22', a:'#e8e4dc', a2:'#a83a3a', e:'#ffef5a'},
  ghoul:{m:'#6a7a5a', d:'#22281a', a:'#3a2a2a', a2:'#c83a2a', e:'#ff3a2a'}, blood:{m:'#c83a4a', d:'#4a0a12', a:'#ff8a9a', a2:'#ffd0d6', e:'#fff2a0'},
  wraith:{m:'#8ab8d8', d:'#2a4a6a', a:'#d8f0ff', a2:'#4a7aa8', e:'#eaffff'}, banshee:{m:'#dce8ff', d:'#5a6a8a', a:'#a8b8e8', a2:'#ffffff', e:'#3a4a7a'},
  shade:{m:'#2e2c40', d:'#0a0a14', a:'#5a5478', a2:'#a88aff', e:'#c8a8ff'}, bloodbat:{m:'#7a1a2a', d:'#2a0408', a:'#c83a4a', a2:'#f2e0d0', e:'#ffd23a'},
  batmother:{m:'#4a3a5a', d:'#1a1222', a:'#8a6aa8', a2:'#f2e0d0', e:'#ff5a3a'}, smallbat:{m:'#3a2a3a', d:'#140a14', a:'#6a4a6a', a2:'#f2e0d0', e:'#ffd23a'},
  // Gipfel
  granite:{m:'#8a8a92', d:'#3a3a42', a:'#6a6a74', a2:'#5aa8ff', e:'#7ad8ff'}, lichen:{m:'#8a8a80', d:'#3a3a32', a:'#7aa84a', a2:'#c8e07a', e:'#c8ff7a'},
  obsidian:{m:'#2c2a3a', d:'#0a0a12', a:'#4a4458', a2:'#c84aff', e:'#e08aff'}, magma:{m:'#4a2a1e', d:'#1a0a06', a:'#ff7a1a', a2:'#ffcf3a', e:'#ffe07a'},
  boulder:{m:'#9a8a7a', d:'#3e342a', a:'#7a6a5a', a2:'#c8b8a0', e:'#ffb03a'}, earth:{m:'#8a6a4a', d:'#36260f', a:'#6a8a3a', a2:'#c8a060', e:'#ffe07a'},
  avalanche:{m:'#c8d4e2', d:'#4a5a6e', a:'#f2f8ff', a2:'#8aa8c8', e:'#5ad8ff'}, crystal:{m:'#7ac8f0', d:'#1a4a6a', a:'#c8f0ff', a2:'#3a8ac8', e:'#ffffff'},
  pebble:{m:'#a8a098', d:'#4a4440', a:'#8a8278', a2:'#c8c0b8', e:'#ffd23a'}, titan:{m:'#7a7a84', d:'#2a2a32', a:'#5a5a66', a2:'#ffb03a', e:'#ffcf3a'},
  shieldwall:{m:'#e0a882', d:'#3a2a1e', a:'#8a8e98', a2:'#c8742a', e:'#2a1a0a'}, cleric:{m:'#e0a882', d:'#3a2a1e', a:'#c8a850', a2:'#f0f0f0', e:'#2a1a0a'},
  delver:{m:'#d89a76', d:'#3a2a1e', a:'#5a4a3a', a2:'#6a3a1a', e:'#2a1a0a'}, thunder:{m:'#e0a882', d:'#3a2a1e', a:'#2a5aa8', a2:'#b8b8c0', e:'#2a1a0a'},
  xbow:{m:'#e0a882', d:'#3a2a1e', a:'#7a5a3a', a2:'#c83a1a', e:'#2a1a0a'}, shaper:{m:'#d89a76', d:'#3a2a1e', a:'#6a4a2a', a2:'#2a2a2a', e:'#2a1a0a'},
  slayer:{m:'#e0a882', d:'#3a2a1e', a:'#3a2a1e', a2:'#ff7a1a', e:'#2a1a0a'}, thane:{m:'#e0a882', d:'#3a2a1e', a:'#c8a030', a2:'#e8e8f0', e:'#2a1a0a'},
  storm:{m:'#e0a882', d:'#3a2a1e', a:'#1e3a7a', a2:'#d8d8e0', e:'#2a1a0a'},
  // Wüste
  barrel:{m:'#5a9a4a', d:'#1e3a1a', a:'#f2e8c8', a2:'#ff6aa8', e:'#2a1a0a'}, suncactus:{m:'#7aa84a', d:'#2a3a12', a:'#f2e8c8', a2:'#ff9a2a', e:'#5a1a00'},
  needle:{m:'#5a9a5a', d:'#1e3a1e', a:'#f8f0d8', a2:'#ffef6a', e:'#1a0a0a'}, saguaro:{m:'#4a8a3a', d:'#1a3a12', a:'#f2e8c8', a2:'#d83a3a', e:'#ff3a1a'},
  warlord:{m:'#3f7a34', d:'#142a10', a:'#f2e8c8', a2:'#c8a030', e:'#ff4a1a'}, scarabblue:{m:'#2a5a9a', d:'#0a1a3a', a:'#5aa8e8', a2:'#c8a030', e:'#ffd23a'},
  scarabgold:{m:'#c8a020', d:'#4a3806', a:'#ffe07a', a2:'#2a6a8a', e:'#2a1a0a'}, scarab:{m:'#2a7a6a', d:'#0a2a22', a:'#5ad8b8', a2:'#c8a030', e:'#ffd23a'},
  queen:{m:'#7a2a8a', d:'#2a0a32', a:'#c8a030', a2:'#ff9a3a', e:'#ffd23a'}, oasis:{m:'#4ac8c8', d:'#0e4a4a', a:'#4a9a3a', a2:'#ffef8a', e:'#0a2a3a'},
  aloe:{m:'#7ab88a', d:'#2a4a34', a:'#c8e8d0', a2:'#e8a83a', e:'#1a2a1a'}, hexscorp:{m:'#6a3a8a', d:'#22102e', a:'#a86ad8', a2:'#5aff6a', e:'#5aff6a'},
  scorp:{m:'#b8742a', d:'#4a2a0a', a:'#e0a050', a2:'#3a2a1a', e:'#ff3a1a'}, djinn:{m:'#4a8ad8', d:'#12305a', a:'#c8a030', a2:'#ffffff', e:'#ffef8a'},
  mirage:{m:'#9a5ad8', d:'#2e124a', a:'#ffcf4a', a2:'#ffc8f0', e:'#ffffff'}, dust:{m:'#c8a870', d:'#6a4a22', a:'#e8d0a0', a2:'#a8845a', e:'#3a1a00'},
  brood:{m:'#c89a6a', d:'#5a3a1a', a:'#e8c8a0', a2:'#7a2a1a', e:'#2a0a0a'}, sandworm:{m:'#c8a07a', d:'#5a3a1e', a:'#e8cca8', a2:'#8a2a1a', e:'#2a0a0a'},
  burrower:{m:'#a87a4a', d:'#4a2a0e', a:'#d8b080', a2:'#7a2a1a', e:'#ffd23a'}, colossal:{m:'#b88a5a', d:'#4a2e12', a:'#e0c090', a2:'#8a1a12', e:'#ffcf3a'},
  khepri:{m:'#1e5a6a', d:'#06222a', a:'#c8a030', a2:'#ffcf3a', e:'#ffef8a'},
};
const EYE = (x, y, r, c, ang = 1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/><circle cx="${x - r * .35}" cy="${y}" r="${r * .45}" fill="#1a0a0a"/>` +
  (ang ? `<path d="M${x - r * 1.5} ${y - r * 1.6} L${x + r * 1.4} ${y - r * .7}" stroke="#1a0a0a" stroke-width="${Math.max(1.6, r * .7)}" stroke-linecap="round"/>` : '');
const EYE2 = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const sh = (cx, rx) => `<ellipse cx="${cx}" cy="146" rx="${rx}" ry="5" fill="#000" opacity=".4"/>`;
/* ---------- Körper ---------- */
const BODY = {
  sapling:P => ({svg:`${sh(60,30)}<path d="M50 140 Q44 132 38 140 M70 140 Q76 132 82 140" stroke="${P.d}" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M46 140 Q42 96 50 66 L70 66 Q78 96 74 140Z" fill="${P.m}" stroke="${P.d}" stroke-width="2.5"/><path d="M54 76 Q56 100 52 130 M66 80 Q64 104 68 132" stroke="${P.d}" stroke-width="1.5" opacity=".5" fill="none"/>
    <path d="M50 84 Q36 80 28 88" stroke="${P.m}" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M70 82 Q84 74 92 80" stroke="${P.m}" stroke-width="6" fill="none" stroke-linecap="round"/>
    <circle cx="60" cy="40" r="24" fill="${P.a}" stroke="${P.a2}" stroke-width="2.5"/><circle cx="42" cy="52" r="14" fill="${P.a}" stroke="${P.a2}" stroke-width="2"/><circle cx="80" cy="50" r="15" fill="${P.a}" stroke="${P.a2}" stroke-width="2"/><circle cx="62" cy="22" r="13" fill="${P.a}"/>
    <path d="M52 34 q4 -4 8 0 M66 26 q4 -4 8 0" stroke="${P.a2}" stroke-width="2" fill="none"/>
    ${EYE(53, 82, 4, P.e)}${EYE(66, 82, 4, P.e)}<path d="M53 96 Q60 92 67 96" stroke="#1a0a0a" stroke-width="2.5" fill="none"/>`, f:[28, 88], b:[92, 80], h:[60, 18]}),
  bush:P => ({svg:`${sh(60,38)}<path d="M46 128 L42 142 M74 128 L78 142" stroke="${P.d}" stroke-width="5" stroke-linecap="round"/>
    <circle cx="60" cy="88" r="38" fill="${P.m}" stroke="${P.d}" stroke-width="3"/><circle cx="34" cy="96" r="20" fill="${P.m}" stroke="${P.d}" stroke-width="2.5"/><circle cx="86" cy="94" r="21" fill="${P.m}" stroke="${P.d}" stroke-width="2.5"/><circle cx="60" cy="60" r="22" fill="${P.m}" stroke="${P.d}" stroke-width="2.5"/>
    <circle cx="60" cy="90" r="30" fill="${P.m}"/>
    <g fill="${P.a}" stroke="${P.d}" stroke-width="1">${[[24,80],[22,104],[40,58],[78,52],[98,82],[100,106],[60,42],[44,122],[78,122]].map(([x,y]) => `<path d="M${x} ${y} l-6 -3 l6 -3Z" transform="rotate(${(x * 7) % 360} ${x} ${y})"/>`).join('')}</g>
    <g fill="${P.a2}">${[[48,72],[74,68],[40,104],[82,108],[62,116]].map(([x,y]) => `<circle cx="${x}" cy="${y}" r="3"/>`).join('')}</g>
    ${EYE(49, 86, 5, P.e)}${EYE(69, 86, 5, P.e)}<path d="M48 102 l4 -3 l4 3 l4 -3 l4 3 l4 -3 l4 3" stroke="#1a0a0a" stroke-width="2.4" fill="none"/>`, f:[22, 96], b:[98, 90], h:[60, 40]}),
  flower:P => ({svg:`${sh(60,26)}<path d="M50 142 Q54 132 60 134 Q66 132 70 142" stroke="${P.a}" stroke-width="5" fill="none"/>
    <path d="M60 136 Q54 110 60 76" stroke="${P.a}" stroke-width="9" fill="none" stroke-linecap="round"/>
    <path d="M58 112 Q38 104 26 92 Q42 92 58 104" fill="${P.a}" stroke="${P.d}" stroke-width="1.2"/><path d="M62 104 Q82 92 94 84 Q84 100 62 112" fill="${P.a}" stroke="${P.d}" stroke-width="1.2"/>
    <g fill="${P.m}" stroke="${P.d}" stroke-width="1.8">${[0,45,90,135,180,225,270,315].map(a => `<ellipse cx="60" cy="28" rx="11" ry="20" transform="rotate(${a} 60 50)"/>`).join('')}</g>
    <circle cx="60" cy="50" r="17" fill="${P.a2}" stroke="${P.d}" stroke-width="2"/>${EYE(53, 48, 3.6, '#fff')}${EYE(66, 48, 3.6, '#fff')}<path d="M54 58 Q60 54 66 58" stroke="#1a0a0a" stroke-width="2.2" fill="none"/>`, f:[26, 92], b:[94, 84], h:[60, 12]}),
  mushroom:P => ({svg:`${sh(60,30)}<path d="M48 140 v-8 M72 140 v-8" stroke="${P.a}" stroke-width="8" stroke-linecap="round"/>
    <path d="M42 136 Q38 96 48 66 L72 66 Q82 96 78 136Z" fill="${P.a}" stroke="${P.d}" stroke-width="2.5"/>
    <path d="M46 84 Q32 90 26 100" stroke="${P.a}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M74 84 Q88 90 94 98" stroke="${P.a}" stroke-width="7" fill="none" stroke-linecap="round"/>
    <path d="M10 66 Q14 18 60 14 Q106 18 110 66 Q60 78 10 66Z" fill="${P.m}" stroke="${P.d}" stroke-width="3"/>
    <g fill="${P.a2}" opacity=".9"><circle cx="38" cy="40" r="7"/><circle cx="66" cy="30" r="6"/><circle cx="88" cy="48" r="8"/><circle cx="52" cy="58" r="5"/></g>
    ${EYE(52, 92, 4, P.e === '#1a2a0a' || P.e === '#2a1a0a' ? '#fff' : P.e)}${EYE(68, 92, 4, P.e === '#1a2a0a' || P.e === '#2a1a0a' ? '#fff' : P.e)}<path d="M54 106 Q60 102 66 106" stroke="#1a0a0a" stroke-width="2.3" fill="none"/>`, f:[26, 100], b:[94, 98], h:[60, 12]}),
  vine:P => ({svg:`${sh(60,30)}<path d="M40 142 Q50 132 60 140 Q70 132 80 142" stroke="${P.d}" stroke-width="5" fill="none"/>
    <path d="M60 140 Q38 116 60 96 Q82 76 60 56" stroke="${P.m}" stroke-width="15" fill="none" stroke-linecap="round"/><path d="M60 140 Q38 116 60 96 Q82 76 60 56" stroke="${P.d}" stroke-width="1.5" stroke-dasharray="3 8" fill="none"/>
    <path d="M50 112 Q34 104 24 92" stroke="${P.m}" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M72 88 Q88 80 94 70" stroke="${P.m}" stroke-width="6" fill="none" stroke-linecap="round"/>
    <g fill="${P.a}" stroke="${P.d}" stroke-width="1"><path d="M44 124 q-14 -2 -16 -12 q12 0 16 12Z"/><path d="M74 104 q14 -6 18 2 q-10 6 -18 -2Z"/><path d="M52 78 q-12 -6 -10 -16 q10 6 10 16Z"/></g>
    <path d="M40 40 Q42 14 60 12 Q80 14 82 40 Q78 60 60 62 Q42 60 40 40Z" fill="${P.m}" stroke="${P.d}" stroke-width="2.5"/>
    <path d="M60 12 Q56 4 48 4 M62 12 Q68 2 76 6" stroke="${P.a}" stroke-width="3" fill="none"/>
    ${EYE(52, 38, 4.2, P.e)}${EYE(69, 38, 4.2, P.e)}<path d="M50 50 l5 3 l5 -3 l5 3 l5 -3" stroke="#1a0a0a" stroke-width="2.2" fill="none"/>`, f:[24, 92], b:[94, 70], h:[60, 4]}),
  fern:P => ({svg:`${sh(60,40)}<g fill="${P.a}" stroke="${P.d}" stroke-width="1.5">${[-60,-35,-12,12,35,60].map(a => `<path d="M60 110 Q56 60 60 14 Q64 60 60 110Z" transform="rotate(${a} 60 112)"/>`).join('')}</g>
    <g stroke="${P.a2}" stroke-width="1.2" opacity=".7">${[-60,-35,-12,12,35,60].map(a => `<path d="M60 108 L60 24" transform="rotate(${a} 60 112)"/>`).join('')}</g>
    <path d="M44 142 Q40 110 48 86 L72 86 Q80 110 76 142Z" fill="${P.m}" stroke="${P.d}" stroke-width="2.5"/>
    <circle cx="60" cy="78" r="18" fill="${P.m}" stroke="${P.d}" stroke-width="2.5"/>${EYE(53, 76, 3.8, P.e, 0)}${EYE(67, 76, 3.8, P.e, 0)}<path d="M54 87 Q60 90 66 87" stroke="#1a0a0a" stroke-width="2" fill="none"/>
    <path d="M46 100 Q34 104 28 112" stroke="${P.m}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M74 100 Q86 102 92 110" stroke="${P.m}" stroke-width="7" fill="none" stroke-linecap="round"/>`, f:[28, 112], b:[92, 110], h:[60, 58]}),
  flytrap:P => ({svg:`${sh(60,30)}<path d="M44 142 Q52 132 60 138 Q68 132 76 142" stroke="${P.d}" stroke-width="5" fill="none"/>
    <path d="M60 138 Q72 110 62 84" stroke="${P.m}" stroke-width="12" fill="none" stroke-linecap="round"/>
    <path d="M60 120 Q40 120 30 108 Q48 104 60 114Z" fill="${P.m}" stroke="${P.d}" stroke-width="1.5"/><path d="M64 106 Q86 104 96 92 Q78 90 64 100Z" fill="${P.m}" stroke="${P.d}" stroke-width="1.5"/>
    <path d="M64 86 Q14 84 10 52 Q40 44 66 64Z" fill="${P.m}" stroke="${P.d}" stroke-width="2.5"/><path d="M64 70 Q16 66 14 26 Q46 14 70 56Z" fill="${P.m}" stroke="${P.d}" stroke-width="2.5"/>
    <path d="M62 82 Q22 80 16 56 Q40 52 62 68Z" fill="${P.a}"/><path d="M64 66 Q24 60 20 32 Q46 24 66 58Z" fill="${P.a}"/>
    <g fill="${P.a2}">${[[22,54],[30,58],[40,62],[50,66],[24,34],[32,40],[42,46],[52,52]].map(([x,y],i) => `<path d="M${x} ${y} l3 ${i < 4 ? -8 : 8} l3 ${i < 4 ? 8 : -8}Z"/>`).join('')}</g>
    ${EYE(56, 30, 4.5, P.e)}`, f:[30, 108], b:[96, 92], h:[44, 16]}),
  skeleton:P => ({svg:`${sh(60,32)}<path d="M50 104 L46 142 M70 104 L74 142" stroke="${P.m}" stroke-width="7" stroke-linecap="round"/><path d="M38 143 h14 M70 143 h14" stroke="${P.d}" stroke-width="5" stroke-linecap="round"/>
    <path d="M44 96 Q60 108 76 96 L72 108 Q60 114 48 108Z" fill="${P.m}"/><path d="M60 56 L60 98" stroke="${P.m}" stroke-width="6"/>
    <g stroke="${P.m}" stroke-width="4.5" fill="none" stroke-linecap="round"><path d="M45 66 Q60 59 75 66"/><path d="M43 76 Q60 69 77 76"/><path d="M45 86 Q60 80 75 86"/></g>
    ${P.a !== '#7a6a52' ? `<path d="M38 58 Q60 50 82 58 L88 112 Q60 120 32 112Z" fill="${P.a}" opacity=".85" stroke="${P.d}" stroke-width="2"/>` : ''}
    <path d="M38 58 L82 58" stroke="${P.m}" stroke-width="7" stroke-linecap="round"/><path d="M82 58 L90 78 L92 82" stroke="${P.m}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M38 58 L30 78 L26 84" stroke="${P.m}" stroke-width="5" fill="none" stroke-linecap="round"/>
    <circle cx="60" cy="30" r="20" fill="${P.m}" stroke="${P.d}" stroke-width="1.5"/><rect x="48" y="40" width="24" height="13" rx="4" fill="${P.m}" stroke="${P.d}" stroke-width="1.5"/>
    <circle cx="52" cy="30" r="6" fill="#140c0c"/><circle cx="68" cy="30" r="6" fill="#140c0c"/><circle cx="51" cy="30" r="2.4" fill="${P.e}"/><circle cx="67" cy="30" r="2.4" fill="${P.e}"/><path d="M60 36 l-3 5 h6Z" fill="#140c0c"/>
    <path d="M52 46 v6 M57 46 v6 M63 46 v6 M68 46 v6" stroke="${P.d}" stroke-width="1.5"/>`, f:[26, 84], b:[92, 82], h:[60, 10]}),
  zombie:P => ({svg:`${sh(60,32)}<path d="M50 106 L44 142 M70 106 L76 142" stroke="${P.a2}" stroke-width="10" stroke-linecap="round"/><path d="M44 142 h-6 M76 142 h6" stroke="${P.m}" stroke-width="5" stroke-linecap="round"/>
    <path d="M38 60 Q60 52 82 60 L84 110 L76 104 L70 112 L62 104 L54 112 L46 104 L36 110Z" fill="${P.a}" stroke="${P.d}" stroke-width="2.5"/>
    <path d="M50 64 L70 98 M66 66 l-4 6 l6 2 l-4 6" stroke="${P.d}" stroke-width="1.6" fill="none"/>
    <path d="M38 64 Q26 72 22 86" stroke="${P.m}" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M82 64 Q94 74 96 88" stroke="${P.m}" stroke-width="9" fill="none" stroke-linecap="round"/>
    <path d="M42 30 Q42 10 62 10 Q80 12 80 32 Q80 54 60 54 Q42 52 42 30Z" fill="${P.m}" stroke="${P.d}" stroke-width="2.5"/><path d="M48 14 Q60 4 76 16" stroke="#3a2a1a" stroke-width="4" fill="none"/>
    <path d="M70 22 l4 4 M72 20 l-4 8" stroke="${P.d}" stroke-width="1.5"/>${EYE2(52, 30, 5, '#fff')}${EYE2(68, 31, 4, '#fff')}<circle cx="51" cy="30" r="2" fill="#1a0a0a"/><circle cx="67" cy="31" r="1.8" fill="#1a0a0a"/>
    <path d="M50 44 Q58 40 68 46" stroke="#1a0a0a" stroke-width="2.4" fill="#3a0a0a"/><path d="M54 43 v3 M62 43 v3" stroke="#e8e0cc" stroke-width="1.5"/>`, f:[22, 88], b:[96, 88], h:[60, 8]}),
  ghost:P => ({svg:`${sh(60,22)}<path d="M28 46 Q28 8 60 8 Q92 8 92 46 L94 104 Q86 96 80 110 Q72 98 64 120 Q56 104 48 124 Q42 104 34 112 Q30 96 26 104Z" fill="${P.m}" stroke="${P.d}" stroke-width="2.5" opacity=".92"/>
    <path d="M36 40 Q36 18 60 16" stroke="${P.a}" stroke-width="4" fill="none" opacity=".7"/>
    <path d="M30 60 Q18 66 14 80" stroke="${P.m}" stroke-width="9" fill="none" stroke-linecap="round" opacity=".92"/><path d="M90 60 Q102 64 106 76" stroke="${P.m}" stroke-width="9" fill="none" stroke-linecap="round" opacity=".92"/>
    <ellipse cx="48" cy="44" rx="7" ry="10" fill="#0a0a14"/><ellipse cx="70" cy="44" rx="7" ry="10" fill="#0a0a14"/><circle cx="47" cy="44" r="3" fill="${P.e}"/><circle cx="69" cy="44" r="3" fill="${P.e}"/>
    <ellipse cx="58" cy="68" rx="9" ry="12" fill="#0a0a14"/>`, f:[14, 80], b:[106, 76], h:[60, 6], fly:1}),
  bat:P => ({svg:`${sh(60,22)}<path d="M52 66 Q30 34 4 40 Q14 52 10 64 Q22 60 26 72 Q36 66 40 78Z" fill="${P.m}" stroke="${P.d}" stroke-width="2"/><path d="M68 66 Q90 34 116 40 Q106 52 110 64 Q98 60 94 72 Q84 66 80 78Z" fill="${P.m}" stroke="${P.d}" stroke-width="2"/>
    <path d="M10 64 L40 72 M26 72 L44 74 M110 64 L80 72 M94 72 L76 74" stroke="${P.d}" stroke-width="1.2" opacity=".6"/>
    <ellipse cx="60" cy="78" rx="18" ry="24" fill="${P.m}" stroke="${P.d}" stroke-width="2.5"/><ellipse cx="60" cy="84" rx="10" ry="14" fill="${P.a}" opacity=".6"/>
    <path d="M46 60 L44 40 L54 54Z M74 60 L76 40 L66 54Z" fill="${P.m}" stroke="${P.d}" stroke-width="2"/>${EYE(53, 66, 4, P.e)}${EYE(67, 66, 4, P.e)}
    <path d="M54 76 l2 6 l2 -6 M62 76 l2 6 l2 -6" fill="${P.a2}" stroke="${P.a2}" stroke-width="1"/><path d="M52 100 l-2 8 M68 100 l2 8" stroke="${P.d}" stroke-width="3" stroke-linecap="round"/>`, f:[24, 72], b:[96, 72], h:[60, 42], fly:1}),
  golem:P => ({svg:`${sh(60,40)}<rect x="38" y="108" width="18" height="34" rx="4" fill="${P.m}" stroke="${P.d}" stroke-width="2.5"/><rect x="64" y="108" width="18" height="34" rx="4" fill="${P.m}" stroke="${P.d}" stroke-width="2.5"/>
    <path d="M28 50 L92 50 L98 114 L22 114Z" fill="${P.m}" stroke="${P.d}" stroke-width="3"/><path d="M40 64 L52 80 L46 96 M80 60 L72 78 L82 94" stroke="${P.d}" stroke-width="2" fill="none"/>
    <path d="M40 64 L52 80 L46 96 M80 60 L72 78" stroke="${P.a2}" stroke-width="1.2" fill="none" opacity=".8"/>
    <rect x="10" y="52" width="20" height="44" rx="6" fill="${P.a}" stroke="${P.d}" stroke-width="2.5"/><rect x="90" y="52" width="20" height="44" rx="6" fill="${P.a}" stroke="${P.d}" stroke-width="2.5"/>
    <rect x="8" y="92" width="24" height="16" rx="5" fill="${P.m}" stroke="${P.d}" stroke-width="2.5"/><rect x="88" y="92" width="24" height="16" rx="5" fill="${P.m}" stroke="${P.d}" stroke-width="2.5"/>
    <path d="M44 22 L76 22 L80 50 L40 50Z" fill="${P.a}" stroke="${P.d}" stroke-width="2.5"/><rect x="46" y="32" width="10" height="5" fill="${P.e}"/><rect x="64" y="32" width="10" height="5" fill="${P.e}"/>
    <rect x="46" y="32" width="10" height="5" fill="${P.e}" opacity=".5" filter="blur(2px)"/><path d="M50 43 h20" stroke="${P.d}" stroke-width="2.5"/>
    <g fill="${P.a2}" opacity=".85"><circle cx="34" cy="60" r="3"/><circle cx="86" cy="104" r="2.5"/><circle cx="58" cy="102" r="3"/></g>`, f:[20, 100], b:[100, 100], h:[60, 20]}),
  dwarf:P => ({svg:`${sh(60,36)}<rect x="40" y="118" width="16" height="24" rx="4" fill="${P.a}" stroke="${P.d}" stroke-width="2"/><rect x="64" y="118" width="16" height="24" rx="4" fill="${P.a}" stroke="${P.d}" stroke-width="2"/>
    <path d="M36 144 h22 M62 144 h22" stroke="#2a1a0e" stroke-width="6" stroke-linecap="round"/>
    <path d="M28 76 Q60 64 92 76 L92 122 L28 122Z" fill="${P.a}" stroke="${P.d}" stroke-width="3"/><rect x="28" y="106" width="64" height="8" fill="#3a2a1a"/><rect x="54" y="104" width="12" height="12" rx="2" fill="#c8a030" stroke="${P.d}"/>
    <path d="M30 80 Q18 88 16 102" stroke="${P.a}" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M90 80 Q102 88 104 102" stroke="${P.a}" stroke-width="12" fill="none" stroke-linecap="round"/>
    <circle cx="16" cy="104" r="6" fill="${P.m}" stroke="${P.d}" stroke-width="1.5"/><circle cx="104" cy="104" r="6" fill="${P.m}" stroke="${P.d}" stroke-width="1.5"/>
    <circle cx="60" cy="54" r="20" fill="${P.m}" stroke="${P.d}" stroke-width="2.5"/>
    <path d="M40 58 Q38 92 60 102 Q82 92 80 58 Q70 66 60 66 Q50 66 40 58Z" fill="${P.a2}" stroke="${P.d}" stroke-width="2"/><path d="M50 72 Q52 88 56 96 M60 70 v30 M70 72 Q68 88 64 96" stroke="${P.d}" stroke-width="1.2" opacity=".5" fill="none"/>
    <path d="M38 50 Q40 26 60 26 Q80 26 82 50Z" fill="#9a9ea8" stroke="${P.d}" stroke-width="2.5"/><path d="M60 26 v24" stroke="${P.d}" stroke-width="2"/><path d="M36 50 h48" stroke="${P.d}" stroke-width="4" stroke-linecap="round"/>
    ${EYE(52, 56, 3.2, '#fff')}${EYE(68, 56, 3.2, '#fff')}<ellipse cx="60" cy="64" rx="5" ry="4" fill="#d08a6a"/>`, f:[16, 104], b:[104, 104], h:[60, 24]}),
  cactus:P => ({svg:`${sh(60,30)}<path d="M40 142 h40" stroke="#a8743a" stroke-width="8" stroke-linecap="round"/><path d="M36 136 Q60 128 84 136 L80 146 L40 146Z" fill="#c8743a" stroke="#5a2a0a" stroke-width="2"/>
    <rect x="40" y="30" width="40" height="110" rx="20" fill="${P.m}" stroke="${P.d}" stroke-width="3"/><path d="M50 36 V134 M60 32 V136 M70 36 V134" stroke="${P.d}" stroke-width="1.4" opacity=".45"/>
    <path d="M42 82 H28 Q20 82 20 72 V56" stroke="${P.m}" stroke-width="14" fill="none" stroke-linecap="round"/><path d="M42 82 H28 Q20 82 20 72 V56" stroke="${P.d}" stroke-width="16" fill="none" stroke-linecap="round" opacity=".25"/>
    <path d="M78 96 H92 Q100 96 100 86 V70" stroke="${P.m}" stroke-width="14" fill="none" stroke-linecap="round"/>
    <g stroke="${P.a}" stroke-width="1.6" stroke-linecap="round">${[[40,48],[80,52],[38,108],[82,116],[44,126],[16,64],[24,58],[96,78],[104,74],[78,72],[42,66]].map(([x,y]) => `<path d="M${x} ${y} l-4 -3 M${x} ${y} l4 -3"/>`).join('')}</g>
    <circle cx="60" cy="28" r="7" fill="${P.a2}"/><circle cx="54" cy="26" r="5" fill="${P.a2}"/><circle cx="66" cy="26" r="5" fill="${P.a2}"/><circle cx="60" cy="25" r="3" fill="#fff4a0"/>
    ${EYE(52, 58, 4, '#fff')}${EYE(68, 58, 4, '#fff')}<path d="M52 72 Q60 68 68 72" stroke="#1a0a0a" stroke-width="2.4" fill="none"/>`, f:[20, 56], b:[100, 70], h:[60, 18]}),
  beetle:P => ({svg:`${sh(60,42)}<g stroke="${P.d}" stroke-width="4" stroke-linecap="round" fill="none"><path d="M40 106 L28 124 L20 142"/><path d="M56 110 L52 128 L48 144"/><path d="M76 108 L84 126 L92 142"/><path d="M90 102 L104 118 L110 136"/></g>
    <ellipse cx="66" cy="84" rx="44" ry="32" fill="${P.m}" stroke="${P.d}" stroke-width="3"/><path d="M66 52 V116" stroke="${P.d}" stroke-width="2.5"/>
    <path d="M40 66 Q56 58 64 64 M70 62 Q86 58 96 70" stroke="${P.a}" stroke-width="4" fill="none" opacity=".75" stroke-linecap="round"/>
    <ellipse cx="28" cy="88" rx="18" ry="16" fill="${P.d}" stroke="${P.d}" stroke-width="2"/><path d="M14 80 Q4 64 12 52" stroke="${P.d}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M14 80 Q4 64 12 52" stroke="${P.a}" stroke-width="2" fill="none"/>
    <path d="M14 96 Q4 100 2 108 M18 100 Q12 108 14 114" stroke="${P.d}" stroke-width="3" fill="none"/>${EYE(22, 84, 3.6, P.e, 0)}${EYE(32, 82, 3, P.e, 0)}`, f:[14, 104], b:[92, 66], h:[66, 52]}),
  aloe:P => ({svg:`${sh(60,34)}<path d="M36 136 Q60 128 84 136 L80 146 L40 146Z" fill="#b86a3a" stroke="#5a2a0a" stroke-width="2"/>
    <g fill="${P.m}" stroke="${P.d}" stroke-width="2">${[-70,-48,-24,0,24,48,70].map(a => `<path d="M60 136 Q50 90 60 30 Q70 90 60 136Z" transform="rotate(${a} 60 136)"/>`).join('')}</g>
    <g fill="${P.a}">${[-70,-48,-24,0,24,48,70].map(a => `<circle cx="60" cy="70" r="2" transform="rotate(${a} 60 136)"/><circle cx="60" cy="96" r="2" transform="rotate(${a} 60 136)"/>`).join('')}</g>
    <ellipse cx="60" cy="102" rx="18" ry="16" fill="${P.m}" stroke="${P.d}" stroke-width="2.5"/>${EYE(53, 100, 3.6, '#fff', 0)}${EYE(67, 100, 3.6, '#fff', 0)}<path d="M54 110 Q60 114 66 110" stroke="#1a0a0a" stroke-width="2" fill="none"/>
    <circle cx="60" cy="30" r="5" fill="${P.a2}"/>`, f:[22, 104], b:[98, 100], h:[60, 26]}),
  scorpion:P => ({svg:`${sh(62,44)}<g stroke="${P.d}" stroke-width="3.5" stroke-linecap="round" fill="none"><path d="M50 116 L40 132 L36 142"/><path d="M62 118 L58 134 L56 144"/><path d="M76 118 L82 134 L86 144"/><path d="M88 114 L98 130 L104 140"/></g>
    <path d="M86 104 Q112 96 112 70 Q112 40 90 28 Q74 22 66 34" stroke="${P.m}" stroke-width="13" fill="none" stroke-linecap="round"/><path d="M86 104 Q112 96 112 70 Q112 40 90 28 Q74 22 66 34" stroke="${P.d}" stroke-width="13" fill="none" stroke-dasharray="2 10" opacity=".6"/>
    <path d="M68 32 Q56 30 54 44 Q62 40 68 40Z" fill="${P.a2}" stroke="${P.d}" stroke-width="2"/><circle cx="58" cy="40" r="3" fill="${P.e}" opacity=".9"/>
    <ellipse cx="68" cy="106" rx="30" ry="16" fill="${P.m}" stroke="${P.d}" stroke-width="3"/><path d="M56 94 V118 M68 92 V120 M80 94 V118" stroke="${P.d}" stroke-width="1.5" opacity=".5"/>
    <path d="M40 104 Q26 98 18 88" stroke="${P.m}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M18 88 Q4 82 6 70 Q14 74 18 80 Q20 70 28 70 Q28 82 18 88Z" fill="${P.a}" stroke="${P.d}" stroke-width="2"/>
    <path d="M42 112 Q26 116 16 112" stroke="${P.m}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M16 112 Q2 112 2 100 Q10 102 14 106 Q14 96 22 96 Q24 108 16 112Z" fill="${P.a}" stroke="${P.d}" stroke-width="2"/>
    <ellipse cx="42" cy="104" rx="11" ry="10" fill="${P.m}" stroke="${P.d}" stroke-width="2.5"/>${EYE2(38, 100, 2.6, P.e)}${EYE2(45, 99, 2.6, P.e)}`, f:[18, 88], b:[90, 60], h:[42, 92]}),
  djinn:P => ({svg:`${sh(60,20)}<path d="M50 96 Q30 116 52 128 Q70 136 60 144 Q84 136 74 120 Q64 108 74 96Z" fill="${P.m}" stroke="${P.d}" stroke-width="2" opacity=".85"/>
    <path d="M40 52 Q60 44 80 52 L76 100 L44 100Z" fill="${P.m}" stroke="${P.d}" stroke-width="2.5"/><path d="M44 72 h32" stroke="${P.a}" stroke-width="4"/>
    <path d="M42 56 Q26 62 22 78" stroke="${P.m}" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M78 56 Q94 62 98 78" stroke="${P.m}" stroke-width="10" fill="none" stroke-linecap="round"/>
    <circle cx="22" cy="80" r="3" fill="none" stroke="${P.a}" stroke-width="2.5"/><circle cx="98" cy="80" r="3" fill="none" stroke="${P.a}" stroke-width="2.5"/>
    <circle cx="60" cy="34" r="16" fill="${P.m}" stroke="${P.d}" stroke-width="2.5"/>
    <path d="M42 30 Q42 8 60 8 Q78 8 78 30 Q60 22 42 30Z" fill="${P.a2}" stroke="${P.d}" stroke-width="2"/><circle cx="60" cy="18" r="4" fill="${P.a}" stroke="${P.d}"/><path d="M78 24 Q90 20 92 30" stroke="${P.a2}" stroke-width="4" fill="none"/>
    ${EYE2(53, 34, 3.2, P.e)}${EYE2(67, 34, 3.2, P.e)}<path d="M52 33 l4 -2 M68 33 l-4 -2" stroke="#1a0a0a" stroke-width="1.6"/><path d="M52 42 Q60 48 68 42" stroke="#1a0a0a" stroke-width="2" fill="none"/>
    <path d="M54 46 Q60 58 66 46" fill="#1a1a1a" opacity=".7"/>`, f:[22, 80], b:[98, 80], h:[60, 6], fly:1}),
  whirl:P => ({svg:`${sh(60,16)}<path d="M18 30 Q60 14 102 30 Q60 44 18 30Z" fill="${P.m}" stroke="${P.d}" stroke-width="2"/>
    ${[[24,50,96],[30,70,90],[36,88,84],[42,104,78],[48,118,72],[54,130,66]].map(([x,y,x2],i) => `<path d="M${x} ${y} Q60 ${y + 10} ${x2} ${y} Q60 ${y - 12} ${x} ${y}Z" fill="${i % 2 ? P.a : P.m}" stroke="${P.d}" stroke-width="1.8" opacity=".92"/>`).join('')}
    <path d="M30 36 Q14 48 28 62 M92 40 Q108 54 92 66 M40 90 Q26 100 38 112" stroke="${P.a2}" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    ${EYE(50, 54, 4.2, P.e === '#3a1a00' ? '#fff' : P.e)}${EYE(70, 54, 4.2, P.e === '#3a1a00' ? '#fff' : P.e)}<ellipse cx="60" cy="70" rx="7" ry="4" fill="#2a1a0a"/>`, f:[26, 62], b:[94, 66], h:[60, 20], fly:1}),
  worm:P => ({svg:`<ellipse cx="60" cy="140" rx="52" ry="10" fill="#c89a5a" stroke="#7a5a2a" stroke-width="2"/><path d="M14 138 Q30 128 46 136 M74 136 Q90 126 106 138" stroke="#e0b878" stroke-width="3" fill="none"/>
    <path d="M78 140 Q92 100 80 70 Q66 40 44 34" stroke="${P.d}" stroke-width="42" fill="none" stroke-linecap="round"/><path d="M78 140 Q92 100 80 70 Q66 40 44 34" stroke="${P.m}" stroke-width="37" fill="none" stroke-linecap="round"/>
    ${[[84,124],[87,104],[84,84],[74,64],[60,48]].map(([x,y]) => `<path d="M${x - 18} ${y - 4} Q${x} ${y + 8} ${x + 18} ${y - 2}" stroke="${P.d}" stroke-width="2" fill="none" opacity=".6"/>`).join('')}
    <path d="M86 116 Q96 104 94 92" stroke="${P.a}" stroke-width="5" fill="none" opacity=".6" stroke-linecap="round"/>
    <ellipse cx="36" cy="32" rx="16" ry="20" fill="${P.a2}" stroke="${P.d}" stroke-width="3" transform="rotate(-30 36 32)"/><ellipse cx="34" cy="32" rx="9" ry="12" fill="#1a0606" transform="rotate(-30 34 32)"/>
    <g fill="#f2ead8">${[0,60,120,180,240,300].map(a => `<path d="M34 32 l0 -13 l3 5Z" transform="rotate(${a - 30} 34 32)"/>`).join('')}</g>`, f:[30, 80], b:[96, 90], h:[44, 12], noHands:1}),
  treant:P => ({svg:`${sh(60,46)}<path d="M30 142 Q40 130 46 140 M74 140 Q80 128 92 142 M52 142 Q58 132 66 142" stroke="${P.d}" stroke-width="7" fill="none" stroke-linecap="round"/>
    <path d="M36 142 Q30 90 40 58 L80 58 Q92 90 86 142Z" fill="${P.m}" stroke="${P.d}" stroke-width="3"/><path d="M48 70 Q52 100 46 136 M70 66 Q66 104 74 136 M58 80 v40" stroke="${P.d}" stroke-width="2" opacity=".5" fill="none"/>
    <path d="M40 74 Q20 70 10 54 M14 60 L4 56 M16 62 L10 72" stroke="${P.m}" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M82 72 Q102 66 112 50 M106 56 L116 54 M104 58 L110 68" stroke="${P.m}" stroke-width="9" fill="none" stroke-linecap="round"/>
    <circle cx="60" cy="34" r="30" fill="${P.a}" stroke="${P.d}" stroke-width="2.5"/><circle cx="34" cy="44" r="18" fill="${P.a}" stroke="${P.d}" stroke-width="2"/><circle cx="88" cy="42" r="19" fill="${P.a}" stroke="${P.d}" stroke-width="2"/><circle cx="60" cy="10" r="16" fill="${P.a}"/>
    <g fill="${P.a2}" opacity=".8"><circle cx="46" cy="26" r="5"/><circle cx="76" cy="20" r="4"/><circle cx="88" cy="40" r="5"/><circle cx="32" cy="46" r="4"/></g>
    <path d="M44 84 Q52 78 58 84 M64 84 Q70 78 78 84" stroke="#1a0a0a" stroke-width="3" fill="none"/>${EYE2(51, 88, 4.5, P.e)}${EYE2(71, 88, 4.5, P.e)}<path d="M48 108 Q60 100 74 108 Q60 116 48 108Z" fill="#1a0a06"/>
    <g stroke="${P.a}" stroke-width="3" stroke-linecap="round">${[[38,96],[84,104],[42,126],[80,124]].map(([x,y]) => `<path d="M${x} ${y} l${x < 60 ? -6 : 6} -3"/>`).join('')}</g>`, f:[6, 56], b:[114, 52], h:[60, 0]}),
  khepri:P => ({svg:`${sh(60,48)}<circle cx="60" cy="26" r="24" fill="${P.a2}" stroke="#a8641a" stroke-width="3"/><circle cx="60" cy="26" r="30" fill="none" stroke="${P.a2}" stroke-width="2" opacity=".5" stroke-dasharray="4 6"/>
    <g stroke="${P.d}" stroke-width="4" stroke-linecap="round" fill="none"><path d="M36 100 L22 118 L14 140"/><path d="M52 108 L48 126 L44 144"/><path d="M72 108 L78 126 L84 144"/><path d="M88 100 L100 118 L108 140"/>
    <path d="M38 70 L22 52 L32 40"/><path d="M82 70 L98 52 L88 40"/></g>
    <ellipse cx="60" cy="88" rx="42" ry="30" fill="${P.m}" stroke="${P.d}" stroke-width="3"/><path d="M60 58 V118" stroke="${P.a}" stroke-width="3"/>
    <path d="M30 76 Q44 64 56 70 M64 70 Q76 64 90 76 M30 100 Q44 108 56 104 M64 104 Q76 108 90 100" stroke="${P.a}" stroke-width="3" fill="none"/>
    <path d="M38 62 Q60 46 82 62 Q60 70 38 62Z" fill="${P.d}" stroke="${P.a}" stroke-width="2"/>${EYE2(50, 60, 3, P.e)}${EYE2(70, 60, 3, P.e)}
    <path d="M44 56 L38 44 M76 56 L82 44" stroke="${P.a}" stroke-width="3" stroke-linecap="round"/>`, f:[32, 40], b:[88, 40], h:[60, 0], noHands:1}),
};
/* ---------- Waffen (Griff bei 0,0, zeigen nach oben) ---------- */
const WPN = {
  club:()=>`<path d="M-2 10 L-4 -30 Q0 -46 8 -38 L4 10Z" fill="#7a5230" stroke="#3a220e" stroke-width="2"/><circle cx="2" cy="-30" r="2" fill="#3a220e"/><circle cx="4" cy="-20" r="1.6" fill="#3a220e"/>`,
  sword:()=>`<path d="M-3 -6 L-3 -52 L0 -60 L3 -52 L3 -6Z" fill="#d8dce4" stroke="#5a5e68" stroke-width="1.5"/><rect x="-10" y="-8" width="20" height="4" rx="2" fill="#8a6a2a"/><rect x="-2" y="-4" width="4" height="12" fill="#5a3a1a"/>`,
  axe:()=>`<rect x="-2.5" y="-46" width="5" height="58" rx="2" fill="#6a4a2a" stroke="#2a1a0a"/><path d="M2 -44 Q22 -48 24 -30 Q22 -14 2 -20Z" fill="#c8ccd4" stroke="#4a4e58" stroke-width="2"/>`,
  scimitar:()=>`<path d="M-2 -6 Q-8 -36 6 -60 Q4 -34 4 -6Z" fill="#e0e4ec" stroke="#5a5e68" stroke-width="1.5"/><rect x="-9" y="-8" width="16" height="4" rx="2" fill="#c8a030"/><rect x="-2" y="-4" width="4" height="12" fill="#3a2a1a"/>`,
  hammer:()=>`<rect x="-2.5" y="-40" width="5" height="54" rx="2" fill="#6a4a2a" stroke="#2a1a0a"/><rect x="-14" y="-52" width="28" height="16" rx="3" fill="#8a8e98" stroke="#3a3e48" stroke-width="2"/><path d="M-6 -44 h12" stroke="#c8a030" stroke-width="2"/>`,
  bow:()=>`<path d="M0 -40 Q-22 0 0 40" stroke="#7a5230" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M0 -40 L0 40" stroke="#e8e0c8" stroke-width="1.2"/><path d="M-26 0 H4" stroke="#8a6a3a" stroke-width="2"/><path d="M-30 0 l6 -3 v6Z" fill="#c8ccd4"/>`,
  crossbow:()=>`<rect x="-30" y="-3" width="40" height="6" rx="2" fill="#6a4a2a" stroke="#2a1a0a"/><path d="M-24 -18 Q-32 0 -24 18" stroke="#4a4e58" stroke-width="4" fill="none"/><path d="M-24 -18 L-12 0 L-24 18" stroke="#e8e0c8" stroke-width="1"/><path d="M-36 0 H-10" stroke="#c8ccd4" stroke-width="2"/>`,
  staffDew:()=>`<rect x="-2" y="-56" width="4" height="70" fill="#6a4a2a"/><path d="M0 -76 Q-10 -62 -6 -56 Q0 -50 6 -56 Q10 -62 0 -76Z" fill="#8ad8ff" stroke="#2a6a9a" stroke-width="1.5"/><circle cx="-2" cy="-60" r="2" fill="#fff"/>`,
  staffLeaf:()=>`<path d="M0 14 Q-4 -20 0 -56" stroke="#6a4a2a" stroke-width="4" fill="none"/><path d="M0 -56 Q-14 -66 -10 -78 Q2 -70 0 -56Z M0 -56 Q14 -64 14 -76 Q2 -72 0 -56Z" fill="#6ac84a" stroke="#2a5a1a"/>`,
  staffSkull:()=>`<rect x="-2" y="-54" width="4" height="68" fill="#3a2a2a"/><circle cx="0" cy="-62" r="9" fill="#e8e0c8" stroke="#6a604c"/><circle cx="-3" cy="-63" r="2.4" fill="#1a0a0a"/><circle cx="3" cy="-63" r="2.4" fill="#1a0a0a"/><rect x="-4" y="-56" width="8" height="4" fill="#e8e0c8"/>`,
  staffOrb:(o)=>`<rect x="-2" y="-52" width="4" height="66" fill="#5a3a22"/><path d="M-6 -52 Q0 -48 6 -52 L6 -58 L-6 -58Z" fill="#c8a030"/><circle cx="0" cy="-66" r="9" fill="${o || '#7ad8ff'}" stroke="#fff" stroke-width="1.2"/><circle cx="0" cy="-66" r="15" fill="${o || '#7ad8ff'}" opacity=".25"/><circle cx="-3" cy="-69" r="2.5" fill="#fff" opacity=".8"/>`,
  staffRune:()=>`<rect x="-2" y="-52" width="4" height="66" fill="#6a4a2a"/><path d="M0 -76 L10 -64 L0 -52 L-10 -64Z" fill="#8a8e98" stroke="#3a3e48" stroke-width="1.5"/><path d="M-3 -68 L3 -60 M3 -68 L-3 -60" stroke="#5ad8ff" stroke-width="1.8"/>`,
  wand:()=>`<rect x="-1.5" y="-30" width="3" height="40" fill="#3a2a3a"/><path d="M0 -42 l3 7 l7 1 l-5 5 l1 7 l-6 -3 l-6 3 l1 -7 l-5 -5 l7 -1Z" fill="#c88aff" stroke="#5a2a8a"/>`,
  totem:()=>`<rect x="-2" y="-40" width="4" height="54" fill="#6a4a2a"/><rect x="-8" y="-62" width="16" height="24" rx="3" fill="#8a5a2a" stroke="#3a220e" stroke-width="1.5"/><circle cx="-3" cy="-54" r="2" fill="#ffd23a"/><circle cx="3" cy="-54" r="2" fill="#ffd23a"/><path d="M-4 -46 h8" stroke="#3a220e" stroke-width="2"/><path d="M-8 -62 l-6 -6 M8 -62 l6 -6" stroke="#4a9a3a" stroke-width="3"/>`,
  scepter:()=>`<rect x="-2" y="-46" width="4" height="58" fill="#c8a030" stroke="#6a4a0a"/><circle cx="0" cy="-54" r="8" fill="#d8304a" stroke="#c8a030" stroke-width="2.5"/><path d="M-8 -60 L-10 -68 L-4 -62 L0 -70 L4 -62 L10 -68 L8 -60" fill="#c8a030"/>`,
  boulder:()=>`<path d="M-18 -26 Q-22 -46 -4 -52 Q16 -54 20 -36 Q22 -18 4 -14 Q-14 -12 -18 -26Z" fill="#8a7a6a" stroke="#3e342a" stroke-width="2.5"/><path d="M-8 -40 l6 4 M6 -30 l6 -2" stroke="#3e342a" stroke-width="1.5"/>`,
  chalice:()=>`<path d="M-9 -22 Q-9 -8 0 -6 Q9 -8 9 -22Z" fill="#c8a030" stroke="#6a4a0a" stroke-width="1.5"/><rect x="-1.5" y="-6" width="3" height="10" fill="#c8a030"/><rect x="-6" y="4" width="12" height="3" rx="1" fill="#c8a030"/><ellipse cx="0" cy="-22" rx="9" ry="3" fill="#a8121e"/>`,
  lantern:(o)=>`<path d="M0 -40 v8" stroke="#3a3a3a" stroke-width="2"/><rect x="-8" y="-32" width="16" height="22" rx="3" fill="${o || '#ffd23a'}" opacity=".9" stroke="#3a3a3a" stroke-width="2"/><circle cx="0" cy="-21" r="14" fill="${o || '#ffd23a'}" opacity=".25"/><path d="M-10 -10 h20" stroke="#3a3a3a" stroke-width="3"/>`,
  book:()=>`<path d="M-16 -26 Q-8 -30 0 -26 Q8 -30 16 -26 L16 -8 Q8 -12 0 -8 Q-8 -12 -16 -8Z" fill="#2a3a2a" stroke="#0a1a0a" stroke-width="1.5"/><path d="M-14 -24 Q-7 -27 -1 -24 V-10 Q-7 -13 -14 -10Z M1 -24 Q7 -27 14 -24 V-10 Q7 -13 1 -10Z" fill="#e8e0c8"/><circle cx="0" cy="-34" r="5" fill="#5aff9a" opacity=".6"/>`,
  claws:()=>`<path d="M-2 0 Q-14 -8 -16 -20 M2 -2 Q-6 -14 -4 -26 M6 -2 Q4 -16 10 -24" stroke="#e8e0cc" stroke-width="2.6" fill="none" stroke-linecap="round"/>`,
  shieldBark:()=>`<ellipse cx="0" cy="0" rx="18" ry="22" fill="#7a5230" stroke="#3a220e" stroke-width="2.5"/><path d="M-10 -14 Q-4 0 -10 14 M0 -20 V20 M10 -14 Q4 0 10 14" stroke="#3a220e" stroke-width="1.5" fill="none" opacity=".6"/><circle cx="0" cy="0" r="5" fill="#5aa83a" stroke="#2a5a1a"/>`,
  shieldSpike:()=>`<circle cx="0" cy="0" r="18" fill="#4a7a2a" stroke="#1e3a12" stroke-width="2.5"/><g fill="#e0d0a0">${[0,45,90,135,180,225,270,315].map(a => `<path d="M0 -26 l3 9 h-6Z" transform="rotate(${a})"/>`).join('')}</g><circle r="6" fill="#e0d0a0"/>`,
  shieldRound:()=>`<circle cx="0" cy="0" r="19" fill="#8a6a3a" stroke="#3a2a1a" stroke-width="3"/><circle r="15" fill="none" stroke="#c8a030" stroke-width="2"/><circle r="5" fill="#a8acb4" stroke="#4a4e58"/>`,
  shieldTomb:()=>`<path d="M-16 24 L-16 -12 Q-16 -28 0 -28 Q16 -28 16 -12 L16 24Z" fill="#8a8a92" stroke="#3a3a42" stroke-width="2.5"/><path d="M0 -18 V6 M-8 -10 H8" stroke="#3a3a42" stroke-width="3"/><path d="M-10 14 Q-4 10 2 16" stroke="#5a8a3a" stroke-width="2" fill="none"/>`,
  shieldSlab:()=>`<path d="M-18 -26 L16 -30 L20 26 L-16 28Z" fill="#7a7a84" stroke="#2a2a32" stroke-width="2.5"/><path d="M-8 -14 L2 0 L-4 14 M8 -20 L10 4" stroke="#2a2a32" stroke-width="1.5" fill="none"/>`,
  shieldTower:()=>`<rect x="-15" y="-30" width="30" height="58" rx="4" fill="#8a8e98" stroke="#3a3e48" stroke-width="2.5"/><rect x="-11" y="-26" width="22" height="50" rx="3" fill="none" stroke="#c8a030" stroke-width="2"/><path d="M0 -14 L8 0 L0 14 L-8 0Z" fill="#c8742a" stroke="#6a3a0a"/>`,
};
WPN.twinBlades = WPN.sword; WPN.twinAxes = WPN.axe; WPN.twinScimitars = WPN.scimitar;
const TWIN = {twinBlades:1, twinAxes:1, twinScimitars:1};
function enemyArt(art){
  const P = EPAL[art.pal] || EPAL.oak, B = BODY[art.body](P), sc = art.scale || 1;
  const w = art.weapon, o = art.off;
  const place = (fn, at, rot, flip) => `<g transform="translate(${at[0]} ${at[1]}) rotate(${rot})${flip ? ' scale(-1 1)' : ''}">${fn(art.orb || art.glow)}</g>`;
  let back = '', front = '';
  if(!B.noHands){
    if(w && TWIN[w]){ back += place(WPN[w], B.b, 20); front += place(WPN[w], B.f, -24); }
    else if(w && o){ back += place(WPN[w], B.b, 18); front += place(WPN[o], [B.f[0] + 4, B.f[1] - 4], 0); }
    else if(w){ front += place(WPN[w], B.f, w === 'bow' || w === 'crossbow' ? 0 : -18); }
    else if(o){ front += place(WPN[o], [B.f[0] + 4, B.f[1] - 4], 0); }
  }
  const crown = art.crown ? `<g transform="translate(${B.h[0]} ${B.h[1]})"><path d="M-14 4 L-16 -12 L-7 -4 L0 -16 L7 -4 L16 -12 L14 4Z" fill="#ffcf3a" stroke="#8a5a0a" stroke-width="1.5"/><circle cx="0" cy="-2" r="2.6" fill="#d83a4a"/></g>` : '';
  const glow = art.glow && !w ? '' : '';
  const W = Math.round(124 * sc), H = Math.round(150 * sc);
  return `<svg width="${W}" height="${H}" viewBox="-2 -12 124 162" overflow="visible">${back}${B.svg}${front}${crown}${glow}</svg>`;
}
