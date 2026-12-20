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
