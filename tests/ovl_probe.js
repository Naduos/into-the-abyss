/* Messsonde: alle 250 ms Ueberdeckung der Tutorial-/Tipp-Blase mit harten Elementen (HP-Leisten, Absichten, Status, Titel, Knoepfe, Handkarten) in Bildschirm-Pixeln. Ergebnis in window.__ovl */
window.__ovl = []; window.__ovlN = 0;
(() => {
const FIGHT = '.unit .hp,.unit .intent,.unit .statuses,.unit .incoming,.unit .energy,.unit .uname,#endTurn,#hand .card,#drawPile,#discardPile';
const GEM = '#gsKick,#gsTitle,#gsTabs button,#gsHint,#gsContinue,#gsBag .gxt,#gsDeck .card';
const OVL = '#panel h1,#panel p,#panel button,#panel .card,#panel .herohead';
const ROOM = '#roomScreen h1,#roomScreen h2,#roomScreen p,#roomScreen button,#roomScreen .door,#roomScreen .ev2-obj,#roomScreen .card';
const vis = el => { const r = el.getBoundingClientRect(); if(r.width < 3 || r.height < 3) return false; const cs = getComputedStyle(el); return cs.display !== 'none' && cs.visibility !== 'hidden' && parseFloat(cs.opacity) > .05; };
const area = (a, b) => Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
setInterval(() => {
  const bub = document.querySelector('#tutLayer .tutBub, #tipLayer .tipBub'); if(!bub || bub.style.visibility === 'hidden') return;
  const st = document.getElementById('stage').getBoundingClientRect(), sc = Math.min(innerWidth / 1280, innerHeight / 720);
  const tx = (bub.querySelector('.tutTxt,.tipTxt') || {}).textContent; if(window.__ovlT !== tx){ window.__ovlT = tx; window.__ovlT0 = Date.now(); } if(Date.now() - window.__ovlT0 < 900) return; /* Einblendung/Neuanordnung abwarten */
  const br = bub.getBoundingClientRect(), pl = bub.querySelector('.tutPlate,.tipPlate').getBoundingClientRect();
  const box = {left:Math.min(br.left, pl.left), top:Math.min(br.top, pl.top), right:Math.max(br.right, pl.right), bottom:Math.max(br.bottom, pl.bottom)};
  const gem = document.getElementById('gemScreen').classList.contains('show'), ov = document.getElementById('overlay').classList.contains('show'), rs = document.getElementById('roomScreen').classList.contains('show');
  const sel = (gem ? GEM : ov ? OVL : rs ? ROOM : FIGHT) + ',#hud button,#hud .hudBtn,.tutSkip';
  const hits = []; document.querySelectorAll(sel).forEach(el => { if(el.closest('#tutLayer,#tipLayer') && !el.classList.contains('tutSkip')) return; if(!vis(el)) return; const a = area(box, el.getBoundingClientRect()) / (sc * sc); if(a > 1) hits.push((el.id || el.className || el.tagName).toString().slice(0, 30) + ':' + Math.round(a)); });
  window.__ovlN++;
  if(box.top < st.top + 56 * sc - 1) hits.push('HUD-Band ' + Math.round(box.top) + ' ' + Math.round(st.top));
  if(hits.length) window.__ovl.push({t:(bub.querySelector('.tutTxt,.tipTxt') || {}).textContent.slice(0, 40), hits:hits.slice(0, 4)});
}, 250);
})();
/* Zusatz 20.12.: Springen (Blase wechselt bei gleichem Text die Stelle) und Pfeil ueber der Blase. Ergebnis in window.__jump {text: Anzahl Wechsel}, window.__arrowHit [text] */
window.__jump = {}; window.__arrowHit = [];
(() => { let lastT = null, lastP = null;
setInterval(() => {
  const bub = document.querySelector('#tutLayer .tutBub, #tipLayer .tipBub'); if(!bub || bub.style.visibility === 'hidden'){ lastT = null; return; }
  const tx = ((bub.querySelector('.tutTxt,.tipTxt') || {}).textContent || '').slice(0, 50), p = bub.style.left + '/' + bub.style.top;
  if(tx === lastT && p !== lastP) window.__jump[tx] = (window.__jump[tx] || 0) + 1;
  lastT = tx; lastP = p;
  const svg = document.querySelector('#tutLayer svg.tutArrow'); if(!svg || svg.style.display === 'none') return;
  const path = svg.querySelector('path'); if(!path) return; const br = bub.getBoundingClientRect(), m = path.getScreenCTM(); if(!m) return;
  const L = path.getTotalLength(); let hit = 0;
  for(let i = 1; i < 30; i++){ const q = path.getPointAtLength(L * i / 30), x = m.a * q.x + m.c * q.y + m.e, y = m.b * q.x + m.d * q.y + m.f; if(x > br.left && x < br.right && y > br.top && y < br.bottom) hit++; }
  if(hit && !window.__arrowHit.includes(tx)) window.__arrowHit.push(tx);
}, 120); })();
/* Zusatz 21.12.: Flackern (Blase mit gleichem Text sichtbar -> weg/unsichtbar/neu gebaut -> sichtbar) und Knopfwechsel (Knopf wird waehrend sichtbar von grau auf aktiv geschaltet o. ae.).
   Ergebnis in window.__flicker {text: Anzahl}, window.__btnflip {text: Anzahl} */
window.__flicker = {}; window.__btnflip = {};
(() => { let lastEl = null, lastT = null, lastVis = false, goneT = null, lastB = null;
setInterval(() => {
  const bub = document.querySelector('#tutLayer .tutBub, #tipLayer .tipBub'), vis = !!bub && bub.style.visibility !== 'hidden';
  const tx = bub ? ((bub.querySelector('.tutTxt,.tipTxt') || {}).textContent || '').slice(0, 50) : null;
  if(vis){
    if(lastVis && bub !== lastEl && tx === lastT) window.__flicker[tx] = (window.__flicker[tx] || 0) + 1;   /* neu gebaut (Pop-Animation) bei gleichem Text */
    if(!lastVis && goneT === tx) window.__flicker[tx] = (window.__flicker[tx] || 0) + 1;                   /* sichtbar -> weg -> wieder sichtbar */
    const b = [...bub.querySelectorAll('.tutBtns button,.tipBtns button')].map(x => x.disabled ? 0 : 1).join('');
    if(lastVis && tx === lastT && lastB !== null && b.length && lastB.length === b.length && b !== lastB) window.__btnflip[tx] = (window.__btnflip[tx] || 0) + 1;
    lastB = b; goneT = null;
  } else { if(lastVis) goneT = lastT; lastB = null; }
  lastEl = bub; lastT = tx; lastVis = vis;
}, 40); })();
/* Zusatz 21.12.: Pfeil laeuft ueber die HUD (oberste 56 px) und Ziel (Ring) sieht grau aus (opacity < .9 oder grayscale/brightness-Filter). Ergebnis window.__arrowHud [text], window.__grey {text: Element} */
window.__arrowHud = []; window.__grey = {};   /* Ziel gilt erst als grau, wenn es 3 Messungen (600 ms) am Stueck grau ist: Ausspiel-Moment zaehlt nicht */
(() => { setInterval(() => {
  const L = document.getElementById('tutLayer'), st = document.getElementById('stage'); if(!L || !st) return;
  const bub = L.querySelector('.tutBub'); if(!bub || bub.style.visibility === 'hidden') return;
  const tx = ((bub.querySelector('.tutTxt') || {}).textContent || '').slice(0, 50), sr = st.getBoundingClientRect(), sc = sr.width / 1280;
  const svg = L.querySelector('svg.tutArrow');
  if(svg && svg.style.display !== 'none'){ const path = svg.querySelector('path'), m = path && path.getScreenCTM();
    if(m){ const Ln = path.getTotalLength(); for(let i = 0; i <= 30; i++){ const q = path.getPointAtLength(Ln * i / 30), y = m.b * q.x + m.d * q.y + m.f; if(y < sr.top + 56 * sc){ if(!window.__arrowHud.includes(tx)) window.__arrowHud.push(tx); break; } } } }
  /* Klickziele tragen .tutHot (tutorial.js): Deckkraft ueber die ganze Ahnenkette und Grau-Filter pruefen */
  if(typeof DRAG !== 'undefined' && (DRAG.active || DRAG.down)) return;   /* gezogene Karte ist absichtlich ausgeblendet (Geisterbild folgt der Maus) */
  document.querySelectorAll('.tutHot').forEach(el => { const b = el.getBoundingClientRect(); if(b.width < 4 || b.height < 4) return; if(el.matches('.dragging,.playing,.selected,.used')) return;
    let op = 1, bad = ''; for(let e = el; e && e !== document.body; e = e.parentElement){ const cs = getComputedStyle(e); op *= parseFloat(cs.opacity); if(/grayscale\((0\.[3-9]|1)|brightness\(0\.[0-7]/.test(cs.filter)) bad = cs.filter; }
    if(!(op < .9 || bad)){ el._greyN = 0; return; }
    if((el._greyN = (el._greyN || 0) + 1) >= 3) window.__grey[tx] = (el.className || el.tagName).toString().slice(0, 70) + ' op=' + op.toFixed(2) + (bad ? ' ' + bad : ''); });
}, 200); })();
