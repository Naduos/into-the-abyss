/* === Runebinder 16.12.: Lichtfunke-Flug (Imprint vergeben), Verbrauchs-Animation am Siegel (Ring-Segment blitzt, wird grau, Splitter in Segmentrichtung; letztes Siegel zerspringt; Echo-Geisterkarte). Siegel-Kapsel oben neben der Kosten-Kugel (rune_ui.js) ===
   Nur Darstellung (lokale DOM-Ebene #rbFly, kein Spielzustand, nichts davon in PREVIEW/Sim). Alle Clients fuehren rbGive/rbConsume deterministisch aus, deshalb sieht jeder den Flug auch in fremden Haenden. */
function rbLayer(){   // Ebene IN #stage (sonst liegt sie hinter der Buehne); _k = Buehnen-Skalierung, rbL() rechnet Bildschirm- in Ebenen-Koordinaten um
  const st = document.getElementById('stage') || document.body;
  let L = document.getElementById('rbFly'); if(!L){ L = document.createElement('div'); L.id = 'rbFly'; L.style.cssText = 'position:absolute;left:0;top:0;width:0;height:0;z-index:8000;pointer-events:none;overflow:visible'; st.appendChild(L); }
  const r = st.getBoundingClientRect(); L._k = st.offsetWidth ? (r.width / st.offsetWidth) || 1 : 1; L._x = r.x; L._y = r.y; return L;
}
const rbL = (L, p) => [(p[0] - L._x) / L._k, (p[1] - L._y) / L._k];
const rbSp = () => Math.max(1, (typeof OPT !== 'undefined' && OPT.speed) || 1);
const rbAnim = (el, kf, o) => { const a = el.animate(kf, Object.assign({fill:'both', easing:'ease-out'}, o)); return a; };
/* ---------- Funkenflug ---------- */
/* Bahn: läuft unter den Gesichtern durch, zur Handkarte gleichmäßig hinunter, zu einem Helden in einem flachen Bogen über die Beine */
function rbSpark(P0, P1, col, onArrive){
  const L = rbLayer(), k = L._k, T = ms => ms / rbSp(), a = rbL(L, P0), b = rbL(L, P1);
  const C = [(a[0] + b[0]) / 2, b[1] > a[1] + 120 ? a[1] + (b[1] - a[1]) * .25 : Math.max(a[1], b[1]) + 34 + Math.abs(a[0] - b[0]) * .1];
  const bz = u => [(1 - u) * (1 - u) * a[0] + 2 * (1 - u) * u * C[0] + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * (1 - u) * u * C[1] + u * u * b[1]];
  const path = () => Array.from({length:17}, (_, i) => { const p = bz(i / 16); return {transform:`translate(${p[0]}px,${p[1]}px)`}; });
  const dur = T(620 + Math.min(300, Math.hypot(b[0] - a[0], b[1] - a[1]) * .35)), nodes = [];
  const mk = (css, h) => { const d = document.createElement('div'); d.style.cssText = 'position:absolute;left:0;top:0;pointer-events:none;' + css; if(h) d.innerHTML = h; L.appendChild(d); nodes.push(d); return d; };
  for(let n = 5; n >= 0; n--){ const sz = n ? 14 - n * 1.8 : 19, o = n ? .55 - n * .08 : 1;
    const d = mk(`width:${sz}px;height:${sz}px;margin:-${sz / 2}px 0 0 -${sz / 2}px;border-radius:50%;background:radial-gradient(circle,${n ? col : '#fff'} 0,${col} 45%,transparent 75%);box-shadow:0 0 ${n ? 6 : 12}px ${col};opacity:0`);
    rbAnim(d, path(), {duration:dur, delay:n * T(38), easing:'ease-in-out'}); rbAnim(d, [{opacity:0}, {opacity:o, offset:.08}, {opacity:o, offset:.92}, {opacity:0}], {duration:dur, delay:n * T(38)}); }
  setTimeout(() => { try {
    const ring = mk(`width:30px;height:30px;margin:-15px 0 0 -15px;border-radius:50%;border:3px solid ${col};box-shadow:0 0 14px ${col},inset 0 0 8px ${col};left:${b[0]}px;top:${b[1]}px;opacity:0`);
    rbAnim(ring, [{opacity:0, transform:'scale(.3)'}, {opacity:.95, transform:'scale(.9)', offset:.35}, {opacity:0, transform:'scale(1.6)'}], {duration:T(520)});
    if(onArrive) onArrive(); } catch(e){} }, dur + T(190));
  setTimeout(() => nodes.forEach(n => n.remove()), dur + T(900));
}
const RB_NIB = [0, 18.6];   // Federspitze im Koordinatensystem von part('quill') (hero_rev/runebinder.js)
function rbFly(c, t, o){
  if(PREVIEW || window.__SIM || !RBI[t]) return;
  const col = RBI[t].col, by = o.by != null && S.heroes ? S.heroes[o.by] : null, sp = rbSp(), now = performance.now();
  rbFly.q = Math.max(rbFly.q || 0, now); const wait = rbFly.q - now; rbFly.q += 140 / sp;
  setTimeout(() => { try {
    const src = by && by.el && by.el.querySelector('.sprite'); if(!src || !src.isConnected) return;
    const ow = o.hero || (c ? rbOwner(c) : null), q0 = heroHandPt(by, 'quill', RB_NIB), P0 = [q0.x, q0.y];   // Federspitze, sonst Hand
    let P1 = null;
    if(c){ const ce = [...document.querySelectorAll('#hand .card')].find(e => e._card && e._card.id === c.id); if(ce){ const sg = ce.querySelector('.rbsl.' + RBI[t].slot[0]) || ce.querySelector('.rbst');   // 16.12. v2: Ziel = Mitte des Siegels (Kapsel oben neben der Kugel)
      if(sg){ const r = sg.getBoundingClientRect(); P1 = [r.x + r.width / 2, r.y + r.height / 2]; } else { const r = ce.getBoundingClientRect(); P1 = [r.x + 36 * r.width / (ce.offsetWidth || r.width), r.y]; } } }
    if(!P1 && ow && ow.el){ const sp2 = ow.el.querySelector('.sprite'); if(sp2){ const r = sp2.getBoundingClientRect(); P1 = [r.x + r.width / 2, r.y + r.height * .62]; } }   // Brust, nicht Gesicht
    if(!P1 || Math.hypot(P1[0] - P0[0], P1[1] - P0[1]) < 30) return;
    rbSpark(P0, P1, col);
  } catch(e){ console.error(e); } }, 240 / sp + wait);
}
/* ---------- Verbrauch ---------- */
let RB_GH = null;
{ const _pci = playCardInner; playCardInner = async function(h, i, target){
    let g = null;
    try { const c = h.hand[i]; if(!PREVIEW && !window.__SIM && c && rbHas(c)){ const el = [...document.querySelectorAll('#hand .card')].find(e => e._card && e._card.id === c.id);
      if(el){ const r = el.getBoundingClientRect(); g = {id:c.id, cx:r.x + r.width / 2, cy:r.y + r.height / 2}; } } } catch(e){}
    if(g) RB_GH = g;
    try { return await _pci.apply(this, arguments); } finally { if(g && RB_GH === g) RB_GH = null; } }; }
{ const _rc = rbConsume; rbConsume = function(h, c){
    const m = rbImpOf(c), B = m ? {amp:m.amp ? {...m.amp} : null, mod:m.mod ? {...m.mod} : null} : null;
    const r = _rc.apply(this, arguments);
    try { if(B && !PREVIEW && !window.__SIM) rbSpendFx(h, c, B, rbImpOf(c) || {}); } catch(e){ console.error(e); }
    return r; }; }
function rbShards(host, col, n, rad, T, delay, ox, oy){
  for(let i = 0; i < n; i++){ const sh = document.createElement('i'); sh.style.cssText = `position:absolute;left:${ox}px;top:${oy}px;width:7px;height:7px;background:${col};border:1.5px solid #12081c;clip-path:polygon(0 0,100% 30%,40% 100%);pointer-events:none`; host.appendChild(sh);
    const ang = (i * (360 / n) + 20) * Math.PI / 180; rbAnim(sh, [{opacity:0, transform:'translate(0,0) rotate(0)'}, {opacity:1, offset:.12}, {opacity:0, transform:`translate(${Math.cos(ang) * rad}px,${Math.sin(ang) * rad}px) rotate(${i * 70}deg) scale(.5)`}], {duration:T(640), delay}); } }
function rbSpendFx(h, c, B, A){
  const L = rbLayer(), T = ms => ms / rbSp(); let cx, cy;
  if(RB_GH && RB_GH.id === c.id){ cx = RB_GH.cx; cy = RB_GH.cy; }
  else { const sp = h.el && h.el.querySelector('.sprite'); if(!sp) return; const r = sp.getBoundingClientRect(); cx = r.x + r.width / 2; cy = r.y - 90; }
  const wrap = document.createElement('div'); { const q = rbL(L, [cx, cy]); wrap.style.cssText = `position:absolute;left:${q[0]}px;top:${q[1]}px;width:0;height:0;pointer-events:none`; }
  const el = makeCard(c); el.style.cssText += ';position:absolute;left:-70px;top:-107px;margin:0;transform:none;pointer-events:none;z-index:1'; el.classList.remove('selected', 'playing'); wrap.appendChild(el); L.appendChild(wrap);
  /* Siegel im Zustand VOR dem Verbrauch zeigen (B), dann am Siegel abbauen */
  el.querySelectorAll('.rbst').forEach(n => n.remove()); { const hh = rbSealHTML(B, {mini:true}); if(hh){ el.classList.add('rbimp'); el.insertAdjacentHTML('beforeend', hh); } }
  rbAnim(wrap, [{opacity:.96, transform:'translateY(0)'}, {opacity:.96, transform:'translateY(-12px)', offset:.5}, {opacity:0, transform:'translateY(-34px)'}], {duration:T(1350), easing:'ease-out'});
  let ghost = false;
  for(const sl of ['amp', 'mod']){ const x = B[sl]; if(!x) continue; const a = A[sl], s = el.querySelector('.rbsl.' + sl[0]); if(!s) continue; const col = RBI[x.t].col;
    const ended = !a || a.g !== x.g, cap = Math.max(x.cap || x.ch, x.ch, 1), i = Math.max(0, (x.t === 'echo' ? 1 : x.ch) - 1), w = s.offsetWidth || 19;
    rbAnim(s, [{transform:'scale(1)', filter:'brightness(1)'}, {transform:'scale(1.35)', filter:'brightness(1.8)', offset:.3}, {transform:'scale(1)', filter:'brightness(1)'}], {duration:T(560), delay:T(200)});
    /* Segment der verbrauchten Ladung: weiss aufblitzen, dann grau; Splitter fliegen in Segmentrichtung */
    const d = 360 / cap, g = cap >= 5 ? 0 : cap > 3 ? 10 : cap > 1 ? 12 : 0, arc = cc => `conic-gradient(from 0deg,transparent 0 ${i * d + g}deg,${cc} ${i * d + g}deg ${(i + 1) * d - g}deg,transparent ${(i + 1) * d - g}deg)`;
    const k = s.querySelector('.k'), mkr = bgc => { const e = document.createElement('i'); e.className = 'r'; e.style.background = bgc; s.insertBefore(e, k); return e; };
    const gr = mkr(arc(RB_GREY)), fl = mkr(arc('#fff'));
    rbAnim(fl, [{opacity:0}, {opacity:1, offset:.4}, {opacity:0}], {duration:T(500), delay:T(400)});
    rbAnim(gr, [{opacity:0}, {opacity:0, offset:.45}, {opacity:1}], {duration:T(500), delay:T(400)});
    const ang = ((i + .5) * d - 90) * Math.PI / 180;
    for(let q = 0; q < 4; q++){ const sh = document.createElement('i'); sh.style.cssText = `position:absolute;left:${w / 2 - 3}px;top:${w / 2 - 3}px;width:6px;height:6px;background:${col};border:1.2px solid #12081c;clip-path:polygon(0 0,100% 30%,40% 100%);pointer-events:none;z-index:3;opacity:0`; s.appendChild(sh);
      const an = ang + (q - 1.5) * .5; rbAnim(sh, [{opacity:0, transform:`translate(${Math.cos(an) * 8}px,${Math.sin(an) * 8}px)`}, {opacity:1, offset:.15}, {opacity:0, transform:`translate(${Math.cos(an) * 26}px,${Math.sin(an) * 26}px) rotate(${q * 80}deg) scale(.5)`}], {duration:T(640), delay:T(520)}); }
    const nb = s.querySelector('.n'); if(nb && x.t !== 'echo' && !ended) setTimeout(() => { nb.textContent = Math.max(0, x.ch - 1); }, T(700));
    if(ended){ const d0 = T(950), parts = [...s.querySelectorAll('i,b')];
      parts.forEach(p => rbAnim(p, [{opacity:1}, {opacity:1, offset:.35}, {opacity:0, transform:'scale(1.6)'}], {duration:T(600), delay:d0}));
      rbShards(s, col, 6, 28, T, d0 + T(100), w / 2 - 3, w / 2 - 3);
      if(!A.amp && !A.mod){ const st = el.querySelector('.rbst'); if(st) rbAnim(st, [{opacity:1}, {opacity:0, transform:'scaleX(.6)'}], {duration:T(450), delay:d0 + T(250)}); }
      if(x.t === 'echo') ghost = true; } }
  if(ghost){ const gh = makeCard(c); gh.style.cssText += ';position:absolute;left:-70px;top:-107px;margin:0;transform:none;pointer-events:none;z-index:0;filter:sepia(1) hue-rotate(220deg) saturate(2.5) brightness(1.15) drop-shadow(0 0 10px #e0c8ff)'; gh.querySelectorAll('.rbst').forEach(e => e.remove()); wrap.insertBefore(gh, el);
    rbAnim(gh, [{opacity:0, transform:'translate(0,0)'}, {opacity:0, offset:.2}, {opacity:.65, transform:'translate(46px,-8px)', offset:.6}, {opacity:0, transform:'translate(78px,-4px)'}], {duration:T(1250), delay:T(300)}); }
  setTimeout(() => wrap.remove(), T(1600));
}
