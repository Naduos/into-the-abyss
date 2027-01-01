/* ===== Einheitlicher Rahmen um jedes Achievement-Symbol (02.01.2027) =====
   Die Seltenheit folgt den XP (metaAchXpOf): bis 10 gewoehnlich, 25 ungewoehnlich, 50 selten, 100 episch, 200 legendaer, in den Seltenheitsfarben der Karten. Je seltener, desto mehr Schmuck.
   Der Rahmen ist je Stufe EIN Hintergrundbild (data-URI), kein eigenes SVG je Symbol. Der alte Ring der Symbole (zwei Kreise r 29.5 und 26.4) faellt beim Zeichnen weg, Scheibe und Motiv bleiben.
   Neue Achievements brauchen nichts: Symbol wie bisher zeichnen, die Stufe kommt aus den XP. Gesperrt: das Motiv ist grau, der Rahmen behaelt gedaempft seine Farbe. */
const ACH_RT = [[10, 'common', '#bdbac6', '#5b5866', '#eef1f6'], [25, 'uncommon', '#6fe0a2', '#1f7446', '#d8ffd8'], [50, 'rare', '#74b0ff', '#234f9f', '#e0f2ff'], [100, 'epic', '#c992ff', '#6430a4', '#f4e2ff'], [1e9, 'legendary', '#ffcf62', '#d4620e', '#fff6d0']];
const achTier = d => { const x = typeof metaAchXpOf === 'function' ? metaAchXpOf(d) : 0; return ACH_RT.findIndex(t => x <= t[0]) + 1; };
function achRingSvg(n){
  const [, , a, b, g] = ACH_RT[n - 1], K = '#1a1420', O = `stroke="${K}" stroke-linejoin="round"`, rot = (w, t) => w.map(x => `<g transform="rotate(${x} 32 32)">${t}</g>`).join('');
  const gem = (r, w, h, col = g) => `<path d="M32 ${32 - r - h}L${32 + w} ${32 - r}L32 ${32 - r + h}L${32 - w} ${32 - r}Z" fill="${col}" ${O} stroke-width="1.6"/><path d="M32 ${32 - r - h + 1.6}L${32 + w - 1.4} ${32 - r}H32Z" fill="#fff" opacity=".45"/>`;
  const spike = (w, h) => `<path d="M${32 - w} 5Q${32 - w * .55} ${1.6 - h * .3} 32 ${3 - h}Q${32 + w * .55} ${1.6 - h * .3} ${32 + w} 5Z" fill="url(#m)" ${O} stroke-width="1.7"/><path d="M32 ${5.6 - h}Q${32 + w * .45} ${2 - h * .2} ${32 + w * .8} 5H32Z" fill="${b}" opacity=".55"/>`;
  const stud = '<circle cx="32" cy="4.9" r="2.1" fill="' + g + `" stroke="${K}" stroke-width="1.5"/>`;
  const unten = n === 4 ? rot([45, 135, 225, 315], spike(11, 9)) : n === 5 ? rot([30, 60, 120, 150, 210, 240, 300, 330], spike(6.5, 7.6)) + rot([0, 90, 180, 270], spike(11.5, 10.4)) : '';
  const oben = n === 2 ? rot([45, 135, 225, 315], stud) : n === 3 ? rot([0, 90, 180, 270], gem(27, 3.5, 4.6)) : n === 4 ? rot([0, 90, 180, 270], gem(27, 3.9, 5.2)) + rot([45, 135, 225, 315], stud) : n === 5 ? rot([0, 90, 180, 270], gem(28, 4.3, 6, '#ff6a4a')) + rot([45, 135, 225, 315], stud) : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-8 -8 80 80"><defs><linearGradient id="m" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient><linearGradient id="n" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${b}"/><stop offset="1" stop-color="${a}"/></linearGradient></defs>${unten}`
    + `<circle cx="32" cy="32" r="27" fill="none" stroke="${K}" stroke-width="8.4"/><circle cx="32" cy="32" r="27.1" fill="none" stroke="url(#m)" stroke-width="5.2"/><circle cx="32" cy="32" r="25.3" fill="none" stroke="url(#n)" stroke-width="1.7"/><path d="M10.2 19.4A25.2 25.2 0 0 1 24 8" transform="translate(-.8 -1)" fill="none" stroke="#fff" stroke-width="1.3" stroke-linecap="round" opacity=".4"/>${oben}</svg>`;
}
const achRingWrap = (d, h) => `<span class="ach-rg t${achTier(d)}"><span class="ach-rg-m">${h}</span></span>`;
const ACH_OLDRING = /<circle cx="32" cy="32" r="29\.5"[^>]*\/><circle cx="32" cy="32" r="26\.4"[^>]*\/>/;
{ const _i = achIconOf; achIconOf = function(d){ const h = _i.apply(this, arguments); return achRingWrap(d, h.replace(ACH_OLDRING, '').replace(/<path d="M12 20 ?Q17 9 30 5\.6"[^>]*\/>/, '')); }; }
/* Geheim: Fragezeichen auf derselben Scheibe */
const ACH_SEC_IC = '<svg viewBox="0 0 64 64" width="54" height="54" class="ach-ic"><circle cx="32" cy="32" r="23.2" fill="#2c2440" stroke="#1a1420" stroke-width="2"/><circle cx="32" cy="29" r="17" fill="#3b3154" opacity=".7"/><path d="M24.5 26Q24.5 17.5 32.4 17.5Q40.2 17.5 40.2 24.6Q40.2 29.2 35 31.6Q32.4 33 32.4 37" fill="none" stroke="#1a1420" stroke-width="7.6" stroke-linecap="round"/><circle cx="32.4" cy="44.4" r="4.3" fill="#1a1420"/><path d="M24.5 26Q24.5 17.5 32.4 17.5Q40.2 17.5 40.2 24.6Q40.2 29.2 35 31.6Q32.4 33 32.4 37" fill="none" stroke="#d8d2ea" stroke-width="4.4" stroke-linecap="round"/><circle cx="32.4" cy="44.4" r="2.8" fill="#d8d2ea"/></svg>';
{ const _s = achSecretIcon; achSecretIcon = function(d){ return d ? achRingWrap(d, ACH_SEC_IC) : _s(); }; }
{ const st = document.createElement('style'); st.textContent = `
.ach-rg{position:relative;display:block;width:100%;height:100%}.ach-rg-m{position:absolute;inset:0;display:block}
.ach-rg::before{content:'';position:absolute;inset:-12.5%;background:center/100% 100% no-repeat;pointer-events:none}
${ACH_RT.map((t, i) => `.ach-rg.t${i + 1}::before{background-image:url("data:image/svg+xml,${encodeURIComponent(achRingSvg(i + 1))}")}`).join('\n')}
.ach-rg .ach-rg-m>svg{display:block;width:100%!important;height:100%!important;filter:none!important}
.ach-rg .nc-st{display:block;position:absolute;inset:11.5%}.ach-rg .nc-st>svg{display:block;width:100%!important;height:100%!important;filter:none!important}
#achWin .ach-tile:not(.got):not(.sec) .ach-ic-w,#achWin .ach-tile.sec .ach-ic-w{filter:none;opacity:1}
#achWin .ach-tile:not(.got):not(.sec) .ach-rg-m,#achWin .ach-det:not(.got):not(.sec) .ach-big .ach-rg-m{filter:grayscale(.85) brightness(.6)}
#achWin .ach-tile:not(.got) .ach-rg::before,#achWin .ach-det:not(.got) .ach-rg::before{filter:saturate(.7) brightness(.62)}
#achWin .ach-det.got .ach-big{filter:drop-shadow(0 0 8px rgba(255,200,90,.28))}
`; document.head.appendChild(st); }
