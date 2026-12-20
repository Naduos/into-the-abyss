/* 03.12.: Statussymbole in der Status-Kachel einpassen.
   Kachel 21x20 mit 1px Rahmen (innen 19x18); 22px-SVGs liegen oben links in der Kachel und ragten deshalb unten/rechts heraus.
   Je Symbol [scale, dx, dy] in viewBox-Einheiten (transform: translate(dx dy) scale(s)), gemessen mit tests/stfit_measure.py
   (Union der gezeichneten Formen gegen die Innenkante des Rahmens). Gilt nur in Status-Kacheln, Glossar/Tooltips bleiben unveraendert. */
const ST_FIT = {
  stockgeniusIcon:[0.92, -1.0, -1.9],
  spiritbondIcon:[1.25, -6.75, -6.75],
  pyramidIcon:[0.9, -0.27, -1.19],
  anvilIcon:[0.86, 0.98, -0.84],
  corruptIcon:[0.86, 0.98, -0.84],
  mindIcon:[0.86, 0.98, -0.84],
  dreamIcon:[0.86, 0.98, -0.84],
  depthIcon:[0.86, 0.98, -0.84],
  instinctIcon:[0.92, -1.13, 1.6],
  commanderIcon:[0.82, 3.6, -0.53],
  mutationIcon:[0.89, 2.2, -1.44],
  heartabyssIcon:[1, -2.27, -3.82],
  awakeningIcon:[0.91, -0.93, 1.76],
  deepmarkIcon:[0.86, 0.98, -0.84],
  bindingIcon:[0.86, 0.98, -0.84],
  restraintIcon:[0.86, 0.98, -0.84],
  regainIcon:[0.86, 0.98, -0.84],
  forbiddenIcon:[0.86, 0.98, -0.84],
  dreameaterIcon:[0.93, 1.39, -1.97],
  sleepingeyesIcon:[0.97, -2.13, -2.45],
  voidembraceIcon:[0.86, 0.98, -0.84],
  dwLucidIcon:[0.86, 0.98, -0.84],
  dwReverieIcon:[0.9, 2.15, -3.89],
  dwPactIcon:[1, 0.0, -2.72],
  dwDreamInIcon:[0.87, 0.78, -1.04],
  dwLDreamerIcon:[0.87, 2.6, -1.04],
  thLuckIcon:[0.98, 0.4, -3.5],
  thStreakIcon:[0.84, 3.24, -0.44],
  thRiggedIcon:[0.89, 2.23, -1.38],
  thSoreIcon:[0.84, 1.38, -0.44],
  thHotDiceIcon:[0.79, 4.2, 0.56],
  thLadyIcon:[0.92, 1.6, -0.72],
  thSharedIcon:[0.8, 2.18, 0.36],
  acWhisperIcon:[0.84, 0.47, -0.64],
  acCeaselessIcon:[0.89, 2.31, -1.88],
  acMouthsIcon:[0.91, -0.95, -2.64],
  acChoirIcon:[0.86, 0.42, -1.4],
  nbCadenceIcon:[0.85, 0.27, 2.7],
  nbPerfectIcon:[0.98, -1.42, -3.24],
  comeAtMeIcon:[0.87, 0.78, -1.04],
  dbInfectIcon:[0.86, 0.51, -2.17],
  dbOutbreakIcon:[0.88, 0.58, -1.24],
  dbZeroIcon:[0.85, 1.18, -0.64],
  dbFeverIcon:[0.86, 2.8, -0.36],
  dbEndlessIcon:[0.93, -1.26, -3.17],
  dbHeraldIcon:[0.95, -3.15, 0.91],
  dbTaintIcon:[0.88, -1.75, -1.8],
  dbWasteIcon:[0.86, 0.07, -1.35],
  gBwkPermIcon:[0.9, -0.73, -2.09],
  /* Deadeye (Archer-Umbau 03.12.), gemessen mit tests/stfit_measure.py */
  deCoverIcon:[0.95, -1.79, -3.17],
  deSafeguardIcon:[0.9, -0.7, -2.06],
  deFocusIcon:[0.87, -0.11, -1.02],
  deCrossfireIcon:[0.9, -0.81, -1.71],
  deRhythmIcon:[0.86, 0.55, -1.31],
  deBrothersIcon:[0.93, -1.31, -0.92],
  deTrapIIcon:[0.96, -1.84, -2.75],
  deFiringIcon:[1, -2.73, -3.64],
  deSteadyIcon:[0.97, -2.2, -2.37],
  deEternalIcon:[0.88, -0.3, -1.21],
  deEndlessIcon:[1, -1.41, -5.65],
  deGroundIcon:[1, -2.73, -4.04],
  deLockIcon:[0.9, -0.81, -1.71],
  deRoofIcon:[0.92, -1.21, -1.33]
};
const _stFitC = new Map();
function stFitSvg(ic, s){
  const f = ST_FIT[ic]; if(!f || typeof s !== 'string') return s;
  let o = _stFitC.get(s); if(o) return o;
  o = s.replace(/^(\s*<svg[^>]*>)([\s\S]*)(<\/svg>\s*)$/, `$1<g transform="translate(${f[1]} ${f[2]}) scale(${f[0]})">$2</g>$3`);
  _stFitC.set(s, o); return o;
}
/* Ausgabe von statusHTML ist schon DOM-serialisiert (z. B. "></path>"), daher je Kachel ueber den Status-Schluessel einpassen. */
const ST_FIT_RE = /(<div class="status s-(\w+)(?:(?!<div)[\s\S])*?>(?:<i class="st-lock">[\s\S]*?<\/i>)?<svg[^>]*>)([\s\S]*?)(<\/svg>)/g;
{ const _stHTML = statusHTML;
  statusHTML = function(u){ const h = _stHTML.apply(this, arguments); if(!h || typeof h !== 'string') return h;
    return h.replace(ST_FIT_RE, (m, a, k, body, z) => { const d = STATUS[k]; if(!d) return m;
      let ic = d.icon; try { if(d.iconFor) ic = d.iconFor(u) || ic; } catch(e){}
      const f = ST_FIT[ic]; return f ? `${a}<g transform="translate(${f[1]} ${f[2]}) scale(${f[0]})">${body}</g>${z}` : m; }); }; }
