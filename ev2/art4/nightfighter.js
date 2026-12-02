/* === Street Fighter at Night (Nachtblau/Neon, 02.12.): Figur, Ruhe-Moment, Tod (Neon flackert aus, Koffer und Schlagring fallen) === */
(() => {
const {OL, SO, SK, SKD, SKH, f1, limb, limb2} = B4, {sv, lg, shadow} = A3, NM = '#ff3ad8', NC = '#3ae8ff';
const defs = lg('nfSuit', '#3a3f5c', '#151826') + lg('nfPant', '#262a3e', '#0e1018') + lg('nfShirt', '#ffffff', '#c8ccd8') + lg('nfTie', '#e0303a', '#7a0c14') + lg('nfHair', '#2e2a34', '#08070c') +
  lg('nfCase', '#7a4a2a', '#3a1e10') + lg('nfBrass', '#ffe08a', '#a8741a') + lg('nfSk', '#e8b48c', '#c08258') + lg('nfShoe', '#2a2a30', '#060608');
const legs = `<g class="nf-legs">${limb('M53 114 L49.4 148', 11.6, 'url(#nfPant)', OL)}${limb('M71 114 L74.6 148', 11.6, '#1c1f30', OL)}
  <path d="M51.6 118 L49.4 144" stroke="#4a5070" stroke-width="1" opacity=".6"/>
  <path d="M40 147 H56 V152 Q57 157 52 157.6 H38 Q35.4 157 36.4 152Z M68 147 H84 L87.6 152 Q88.6 157 86 157.6 H72 Q67 157 68 152Z" fill="url(#nfShoe)" stroke="${OL}" stroke-width="1.6" stroke-linejoin="round"/>
  <path d="M41 152.4 Q45 150.6 50 151 M73 151 Q78 150.6 83 152.4" stroke="#8a8aa0" stroke-width=".9" fill="none" opacity=".6"/></g>`;
const jacket = `<path d="M42 62 Q62 55 82 62 L85 118 Q74 121 64 118 L62 100 L60 118 Q50 121 39 118Z" fill="url(#nfSuit)" stroke="${OL}" stroke-width="2.2" stroke-linejoin="round"/>`;
const shirt = `<path d="M53.6 60 L62 96 L70.4 60 Q62 57.6 53.6 60Z" fill="url(#nfShirt)" stroke="${OL}" stroke-width="1.4" stroke-linejoin="round"/><path d="M57.6 61.6 L62 78 L66.4 61.6Z" fill="url(#nfSk)"/>
  <path d="M60 66 l2 1.6 M61.6 71 l1 1.6" stroke="#9a5a3a" stroke-width=".9"/>`;
const tie = `<g class="nf-tie"><path d="M58.4 66 L63.4 66.6 L62.4 70.4 L59 70Z" fill="url(#nfTie)" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/><path d="M59.2 70 L62.4 70.4 L65 88 L61.6 92 L58.6 88Z" fill="url(#nfTie)" stroke="${OL}" stroke-width="1.3" stroke-linejoin="round"/><path d="M60.4 73 L62.2 86" stroke="#ff8a8a" stroke-width=".7" opacity=".45"/></g>`;
const lapels = `<path d="M53.6 60 L47.4 96 L58.6 101 M70.4 60 L76.6 96 L65.4 101" stroke="${OL}" stroke-width="2" fill="none" stroke-linejoin="round"/>
  <path d="M53.4 61 L48.4 94 L57 98 Z M70.6 61 L75.6 94 L67 98Z" fill="#2a2e46" stroke="${OL}" stroke-width="1.2" stroke-linejoin="round"/>
  <circle cx="62" cy="104" r="1.4" fill="#0c0c14"/><circle cx="62" cy="110" r="1.4" fill="#0c0c14"/><path d="M45 66 Q43 84 43.4 104" stroke="#5a6488" stroke-width="1" fill="none" opacity=".6"/>`;
const rim = `<g class="nf-rim" fill="none" stroke-linecap="round"><path d="M41 66 Q39 92 40 116" stroke="${NM}" stroke-width="1" opacity=".55"/><path d="M83 66 Q85 92 84 116" stroke="${NC}" stroke-width="1" opacity=".5"/></g>`;
/* Arme: links (Bildseite) hält den Koffer, rechts die Faust mit Schlagring */
const nfL = limb2('M44 66 Q31 80 31 100', 11, '#2a2e46', OL, [44, 66], [33, 84]), nfR = limb2('M80 66 Q94 78 98.6 92', 11, '#2a2e46', OL, [80, 66], [93, 80]);
const armsU = `<g class="nf-armL">${nfL.under}</g><g class="nf-armR">${nfR.under}</g>`;
const armL = `<g class="nf-armL">${nfL.over}<path d="M40 70 Q33 80 33.4 92" stroke="#5a6488" stroke-width="1" fill="none" opacity=".6"/>
  <path d="M26.6 98 L35.6 99 L35.2 102.6 L26.2 101.6Z" fill="url(#nfShirt)" stroke="${OL}" stroke-width="1.1"/><circle cx="30.6" cy="105.4" r="4.8" fill="url(#nfSk)" stroke="${SO}" stroke-width="1.5"/></g>`;
const armR = `<g class="nf-armR">${nfR.over}<path d="M85 70 Q93 78 96 86" stroke="#5a6488" stroke-width="1" fill="none" opacity=".5"/>
  <path d="M94 90 L103 89 L103.4 92.6 L94.4 93.6Z" fill="url(#nfShirt)" stroke="${OL}" stroke-width="1.1"/><circle cx="99.4" cy="98" r="5.4" fill="url(#nfSk)" stroke="${SO}" stroke-width="1.6"/></g>`;
const knuck = `<g class="nf-knW"><g class="nf-kn"><path d="M92.6 95 Q92.4 92.6 95 92.6 H104.6 Q107 92.6 106.8 95 V98.4 Q106.4 101 104 101 H95.4 Q92.6 101 92.6 98.4Z" fill="url(#nfBrass)" stroke="#3a2406" stroke-width="1.4"/>
  ${[0, 1, 2].map(i => `<circle cx="${96.2 + i * 3.6}" cy="95.6" r="1.4" fill="#1a1020" stroke="#3a2406" stroke-width=".7"/>`).join('')}<path d="M94.6 93.6 H104.8" stroke="#fff6c0" stroke-width=".8" opacity=".6" stroke-linecap="round"/>
  <path class="nf-glint" d="M104 92 l1 -2 l1 2 l2 1 l-2 1 l-1 2 l-1 -2 l-2 -1Z" fill="#fff" opacity="0"/></g></g>`;
const blood = (x, y) => `<path d="M${x} ${y} q-2 .6 -2.4 3 q.8 1.8 2 .4 q.6 2.6 1.6 .4 q1 -1.6 .6 -3.6Z" fill="#a0121c" stroke="#3a0406" stroke-width=".5"/>`;
const caseG = `<g class="nf-caseW"><g class="nf-case">
  <path d="M26.4 107 Q26.4 103 30.6 103 Q34.8 103 34.8 107" stroke="${OL}" stroke-width="3.4" fill="none"/><path d="M26.4 107 Q26.4 103 30.6 103 Q34.8 103 34.8 107" stroke="#4a2a16" stroke-width="1.8" fill="none"/>
  <rect x="16.6" y="107" width="28" height="20" rx="2.4" fill="url(#nfCase)" stroke="${OL}" stroke-width="1.8"/>
  <path d="M17 112.4 H44.2" stroke="#2a140a" stroke-width="1.2"/><rect x="28.6" y="110.6" width="4" height="3.6" rx=".6" fill="url(#nfBrass)" stroke="#3a2406" stroke-width=".8"/>
  <path d="M19.6 109.4 H30" stroke="#c08a5a" stroke-width=".8" opacity=".5" stroke-linecap="round"/>
  ${blood(17.6, 124)}${blood(43, 108.4)}${blood(43.4, 124.6)}</g></g>`;
const head = `<g class="nf-headW"><g class="nf-head"><path d="M56 50 H68 V62 Q62 64 56 62Z" fill="url(#nfSk)" stroke="${SO}" stroke-width="1.6"/>
  <ellipse cx="62" cy="40.6" rx="14.6" ry="16.6" fill="url(#nfSk)" stroke="${SO}" stroke-width="2"/>
  <path d="M47.4 40 Q46 24 58 22.4 Q70 20.6 76 28 Q78.4 33 76.6 40 Q74 31 66 30 Q58 29.6 52 33 Q48.6 35.6 47.4 40Z" fill="url(#nfHair)" stroke="${OL}" stroke-width="1.6" stroke-linejoin="round"/>
  <path d="M53 28 Q60 24 70 25.6" stroke="#8a84a0" stroke-width="1.1" fill="none" opacity=".55" stroke-linecap="round"/>
  <path d="M51.6 37.4 L59.6 40.6 M72.4 37.4 L64.4 40.6" stroke="${OL}" stroke-width="2.6" stroke-linecap="round"/>
  <circle cx="56.6" cy="43.4" r="2" fill="${OL}"/><circle cx="67.4" cy="43.4" r="2" fill="${OL}"/><circle cx="57.2" cy="42.8" r=".55" fill="#fff"/><circle cx="68" cy="42.8" r=".55" fill="#fff"/>
  <path d="M70.4 46 L73.6 50.6 M71.6 46.4 l-1 1.4 M72.8 48.2 l-1 1.4" stroke="#b0141c" stroke-width="1.1" stroke-linecap="round"/>
  <path d="M56.4 51.4 Q61 53.6 67.6 50.4" stroke="${SO}" stroke-width="1.9" fill="none" stroke-linecap="round"/></g></g>`;
const body = `${shadow(40)}<g class="nf-body">${legs}${armsU}<g class="nf-tor">${jacket}${shirt}${tie}${lapels}${rim}</g>${armL}${armR}${head}</g>${caseG}${knuck}`;
SPEC_ART.nightfighter = sv(body, defs); try { SPEC_ART_BASE.nightfighter = SPEC_ART.nightfighter; } catch(e){}
})();

/* Ruhe-Moment Street Fighter: Nacken knacken (Kopf rechts, links, je ein kurzes Knack-Zeichen), dann zieht er die Krawatte locker; Schlagring blitzt */
IDLE.nightfighter = function(h){
  const D = 2400, hd = a3Q(h, '.nf-head'); if(!hd) return null;
  a3An(hd, 62, 60, [{transform:'none'}, {transform:'rotate(16deg)', offset:.16}, {transform:'rotate(16deg)', offset:.26}, {transform:'rotate(-16deg)', offset:.44}, {transform:'rotate(-16deg)', offset:.54}, {transform:'none', offset:.68}, {transform:'none'}], D);
  a3An(a3Q(h, '.nf-tor'), 62, 118, [{transform:'none'}, {transform:'none', offset:.7}, {transform:'translateY(-.8px) scaleY(1.01)', offset:.8}, {transform:'none', offset:.9}, {transform:'none'}], D);
  a3An(a3Q(h, '.nf-tie'), 61, 66, [{transform:'none'}, {transform:'none', offset:.7}, {transform:'translate(1.6px,1.6px) rotate(6deg)', offset:.8}, {transform:'translate(1px,1.2px) rotate(4deg)', offset:.9}, {transform:'none'}], D);
  b4All(h, '.nf-armR', 80, 66, [{transform:'none'}, {transform:'none', offset:.68}, {transform:'rotate(-6deg)', offset:.8}, {transform:'none', offset:.92}, {transform:'none'}], D);
  a3An(a3Q(h, '.nf-kn'), 80, 66, [{transform:'none'}, {transform:'none', offset:.68}, {transform:'rotate(-6deg)', offset:.8}, {transform:'none', offset:.92}, {transform:'none'}], D);
  const gl = a3Q(h, '.nf-glint'); if(gl) gl.animate([{opacity:0}, {opacity:0, offset:.8}, {opacity:.9, offset:.86}, {opacity:0, offset:.94}, {opacity:0}], {duration:D});
  [[.16, 1], [.44, -1]].forEach(([o, s]) => a3Later(h, D * o, () => { const x = 62 + s * 9; const g = a3Add(h, `<path d="M${x} 58 l${s * 3} -2 M${x + s * .6} 62 l${s * 4} 0 M${x} 66 l${s * 3} 2" stroke="#fff" stroke-width="1.3" stroke-linecap="round"/>`);
    if(g){ g.animate([{opacity:0}, {opacity:.9, offset:.15}, {opacity:0}], {duration:300}); a3Kill(g, 320); } }));
  return 'crack'; };

DEATH_STYLE.nightfighter = 'b4night';
{ const rnd = (i, k) => ((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1 + 1) % 1, f1 = B4.f1;
  /* Street Fighter: Neon-Streifen huschen beim Verlöschen über die Figur; Geldscheine rutschen aus dem aufgesprungenen Koffer */
  const scan = [...Array(7)].map((_, i) => { const [x, y] = a3P(38, 34 + i * 17), b = .55 + rnd(i, 1) * .7, c = i % 2 ? '#ff3ad8' : '#3ae8ff';
    return `<rect x="${x}" y="${y}" width="50" height="1.6" fill="${c}" opacity="0" style="filter:drop-shadow(0 0 2px ${c})">${a3Smil('opacity', '0;.8;0;.6;0', .5, b)}${a3SmilT('translate', `0 0;${f1((rnd(i, 2) - .5) * 14)} 0`, .5, b)}</rect>`; }).join('');
  const bills = [0, 1, 2].map(i => { const [x, y] = a3P(30, 152), b = 1.05 + i * .08, dx = -10 - i * 9, rot = -20 + i * 26;
    return `<g opacity="0">${a3Smil('opacity', '0;1', .05, b)}<g>${a3SmilT('translate', `0 0;${dx * .6} -6;${dx} 1`, .6, b, ' keyTimes="0;.4;1"')}<g transform="translate(${x} ${y}) rotate(${rot})"><rect x="-5" y="-2.6" width="10" height="5.2" rx=".6" fill="#e8f0e4" stroke="#2a3a2a" stroke-width=".8"/><circle r="1.4" fill="none" stroke="#5a7a5a" stroke-width=".6"/></g></g></g>`; }).join('');
  DEATH_PROPS.b4night = {b:'', f:scan + bills};
}
