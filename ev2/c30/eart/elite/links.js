/* === ENTWURF Verbindungs-Linien im Kampf (Laufzeit, nicht im Figurenbild) ===
   Linie exakt von einem festen Ankerpunkt am Beschwörer zu einem festen Ankerpunkt am Summon:
     Anker = unsichtbarer Punkt im Figuren-SVG (EBA.anc → <circle class="ebaAnc" data-k="…">), gemessen mit getBoundingClientRect,
     folgt dadurch jeder CSS-Bewegung (Lunge, Hit, Schweben, Positionswechsel, Fenstergröße). Fehlt ein Anker (fremdes Modell), gilt ein Bruchteil der Sprite-Box.
     bone  Necromancer-Hand   → Brust jeder Raised Bones (Bone Ward)        grün
     soul  Lich-Brust         → Seelengefäß des Phylactery                  hellgrün
     rune  Thane-Schildrune   → Rune am Schildträger/Golem vor ihm          cyan
     vine  Briarblade-Hand    ↔ Thornblade-Hand (Entwined)                  grün
     root  Bloodbloom-Wurzel  → Füße des Helden mit Bloodroot (am Boden)    blutrot
   Zeichnung: weicher kubischer Bogen (leichter Durchhang), gleichmäßige Breite, runder Abschluss, Glow per Blur, laufende Lichtpunkte.
   Ebene liegt über den Figuren (Endpunkte treffen sichtbar die Anker), unter Absicht/HP (die sitzen oberhalb der Sprites).
   Einbau später: ebaLinksStart() einmal pro Kampf; die Paare werden jeden Frame aus S.enemies/S.heroes neu bestimmt
   (Summon tot oder unsichtbar → Linie blendet aus, neu beschworen → blendet ein). */
const EBA_LINK = {
  bone: {col:'#7cff4a', core:'#eaffd8', w:2.4, fa:[.22, .56], fb:[.5, .42]},
  soul: {col:'#6aff8a', core:'#e0ffe8', w:2.6, fa:[.6, .48], fb:[.5, .45]},
  rune: {col:'#5ff0ff', core:'#e8ffff', w:2.6, fa:[.22, .65], fb:[.75, .55]},
  vine: {col:'#7ce05a', core:'#e4ffc8', w:3, fa:[.27, .6], fb:[.7, .6]},
  root: {col:'#8a1a2a', core:'#e8405a', w:4, fa:[.31, .95], fb:[.5, .955], ground:true},
};
let EBA_LK_N = 0;
const EBA_LK = {host:null, svg:null, items:new Map(), run:false, extra:() => []};
/* Anker messen; hat eine Figur mehrere Anker derselben Art (links/rechts), wird weich zwischen ihnen geblendet,
   je nachdem, auf welcher Seite der Partner steht – kein Springen, auch wenn Figuren beim Tauschen aneinander vorbeigleiten. */
function ebaAnchor(u, kind, frac, towardX){
  const sp = u.el && u.el.querySelector('.sprite'); if(!sp) return null;
  const all = [...sp.querySelectorAll(`.ebaAnc[data-k="${kind}"]`)].map(a => { const r = a.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
  if(!all.length){ const r = (sp.querySelector('svg') || sp).getBoundingClientRect(); return [r.left + r.width * frac[0], r.top + r.height * frac[1]]; }
  if(all.length === 1 || towardX == null) return all[0];
  all.sort((a, b) => a[0] - b[0]); const L = all[0], R = all[all.length - 1], mid = (L[0] + R[0]) / 2, span = Math.max(30, (R[0] - L[0]) * 1.2);
  const t = Math.max(0, Math.min(1, (towardX - mid) / span + .5)), s = t * t * (3 - 2 * t);
  return [L[0] + (R[0] - L[0]) * s, L[1] + (R[1] - L[1]) * s];
}
const ebaCenterX = u => { const sp = u.el && u.el.querySelector('.sprite'); if(!sp) return null; const r = sp.getBoundingClientRect(); return r.left + r.width / 2; };
function ebaVisible(u){ if(!u || !u.el || u.dead || !u.el.isConnected) return 0; let o = 1, n = u.el; while(n && n !== document.body){ const s = getComputedStyle(n); if(s.display === 'none' || s.visibility === 'hidden') return 0; o *= +s.opacity; n = n.parentElement; } return o; }
function ebaPairs(){
  if(typeof S === 'undefined' || !S.enemies) return [];
  const E = S.enemies.filter(e => !e.dead), H = heroList().filter(h => !h.dead), out = [];
  const byKey = k => E.filter(e => e.key === k);
  for(const n of byKey('necromancer')) for(const b of byKey('bones')) out.push([n, b, 'bone']);
  for(const l of byKey('lich')) for(const p of E.filter(e => e.phylactery)) out.push([l, p, 'soul']);
  for(const t of byKey('b_dwarfthane')) for(const g of E.filter(e => e.minion && (e.key === 'b_pebble' || e.key === 'shieldbearer' || e.wallOf === t.id))) out.push([t, g, 'rune']);
  for(const a of byKey('b_briarblade')) for(const b of byKey('b_thornblade')) out.push([a, b, 'vine']);
  for(const q of byKey('b_bloodbloom')) for(const h of H.filter(h => h.status && h.status.bloodroot)) out.push([q, h, 'root']);
  return out.concat(EBA_LK.extra());
}
function ebaLinksEnsure(){
  const any = (S.enemies || []).find(e => e.el && e.el.isConnected); if(!any) return null;
  const host = any.el.parentElement.parentElement;
  if(EBA_LK.host !== host || !EBA_LK.svg || !EBA_LK.svg.isConnected){
    EBA_LK.host = host; EBA_LK.items.clear(); if(getComputedStyle(host).position === 'static') host.style.position = 'relative';
    const o = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); o.setAttribute('class', 'ebaLinks');
    o.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:4;overflow:visible';
    o.innerHTML = '<defs><filter id="ebaLkGlow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.6"/></filter></defs>';
    host.appendChild(o); EBA_LK.svg = o;
    const bk = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); bk.setAttribute('class', 'ebaLinks ebaLinksBack');
    bk.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:0;overflow:visible';
    host.insertBefore(bk, host.firstChild); EBA_LK.back = bk;
  }
  return EBA_LK.svg;
}
function ebaLinkPath(A, B, K){
  const [x1, y1] = A, [x2, y2] = B, dx = x2 - x1;
  if(K.ground){ const sag = 5; return `M${x1.toFixed(1)} ${y1.toFixed(1)} C${(x1 + dx * .33).toFixed(1)} ${(y1 + sag).toFixed(1)} ${(x1 + dx * .66).toFixed(1)} ${(y2 + sag).toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`; }
  const sag = Math.min(34, 8 + Math.abs(dx) * .12);
  return `M${x1.toFixed(1)} ${y1.toFixed(1)} C${(x1 + dx * .3).toFixed(1)} ${(y1 + sag).toFixed(1)} ${(x2 - dx * .3).toFixed(1)} ${(y2 + sag).toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
}
function ebaLinksFrame(){
  const o = ebaLinksEnsure(); if(!o) return;
  /* Bildschirm- → Ebenen-Koordinaten: die Bühne (#stage) ist per transform skaliert (stageScale), getBoundingClientRect liefert
     skalierte Pixel, das SVG zeichnet in unskalierten Arena-Pixeln → durch den Faktor teilen (sonst bei 1920×1080 & Co. verschoben/außerhalb) */
  /* 13.12. Leistung: ohne Verbindungen (fast alle Kaempfe) nichts messen; vorher erzwang getBoundingClientRect hier in jedem Bild Stil+Layout */
  const PAIRS = ebaPairs(); if(!PAIRS.length && !EBA_LK.items.size) return;
  const HR = EBA_LK.host.getBoundingClientRect(), seen = new Set(), H0 = EBA_LK.host;
  const kx = HR.width / (H0.offsetWidth || HR.width) || 1, ky = HR.height / (H0.offsetHeight || HR.height) || 1;
  const loc = p => [(p[0] - HR.left) / kx, (p[1] - HR.top) / ky];
  for(const [a, b, kind] of PAIRS){
    const K = EBA_LINK[kind], key = `${a.id}>${b.id}:${kind}`, op = Math.min(ebaVisible(a), ebaVisible(b));
    const pa = ebaAnchor(a, kind, K.fa, ebaCenterX(b)), pb = ebaAnchor(b, kind, K.fb, ebaCenterX(a)); if(!pa || !pb) continue; seen.add(key);
    let it = EBA_LK.items.get(key); if(it && it.dying){ clearTimeout(it.dying); it.dying = null; }
    if(K.ground){ if(!it){ it = ebaRootCreate(K); EBA_LK.items.set(key, it); } ebaRootUpdate(it, loc(pa), loc(pb), b, op); continue; }
    if(!it){ it = ebaLineCreate(K, key); EBA_LK.items.set(key, it); }
    const A = loc(pa), B = loc(pb), d = ebaLinkPath(A, B, K);
    if(it.__d !== d){ it.__d = d;   /* 19.12. (Perf): nur bei Aenderung schreiben (sonst jedes Bild SVG-Neuaufbau) */
for(const g of it.parts) g.querySelectorAll('path.lk').forEach(p => p.setAttribute('d', d));
    it.front.querySelectorAll('.ca').forEach(c => { c.setAttribute('cx', A[0]); c.setAttribute('cy', A[1]); });
    it.front.querySelectorAll('.cb').forEach(c => { c.setAttribute('cx', B[0]); c.setAttribute('cy', B[1]); }); }
    for(const g of it.parts) g.style.opacity = op > .05 ? op : 0;
  }
  for(const [key, it] of EBA_LK.items) if(!seen.has(key)){ (it.parts || [it.g]).forEach(g => g.style.opacity = 0); if(!it.dying){ it.dying = setTimeout(() => { (it.parts || [it.g]).forEach(g => g.remove()); EBA_LK.items.delete(key); }, 500); } }
}
function ebaLinksStart(){ if(EBA_LK.run) return; EBA_LK.run = true; const tick = () => { if(!EBA_LK.run) return; try { ebaLinksFrame(); } catch(e){} requestAnimationFrame(tick); }; requestAnimationFrame(tick); }
function ebaLinksStop(){ EBA_LK.run = false; if(EBA_LK.svg) EBA_LK.svg.remove(); if(EBA_LK.back) EBA_LK.back.remove(); EBA_LK.svg = null; EBA_LK.items.clear(); }
/* alte Einmal-Aufrufe aus den Entwurfsbildern */
function ebaLinksAuto(extra = []){ const ex = extra.map(p => Array.isArray(p) ? p : [p.from, p.to, p.kind]); EBA_LK.extra = () => ex; ebaLinksStart(); ebaLinksFrame(); }

/* ---- Bloodroot: Ranke wächst aus dem Wurzelfuß der Queen, läuft am Boden (hinter den Figuren) und umschlingt die Füße des Helden (vor ihm) ---- */
function ebaRootCreate(K){
  const NS = 'http://www.w3.org/2000/svg', back = document.createElementNS(NS, 'g'), front = document.createElementNS(NS, 'g');
  const vine = c => `<path class="${c}o" stroke="#140d0a" stroke-width="${K.w + 3.4}" fill="none" stroke-linecap="round"/><path class="${c}m" stroke="${K.col}" stroke-width="${K.w}" fill="none" stroke-linecap="round"/><path class="${c}v" stroke="${K.core}" stroke-width="1" fill="none" stroke-dasharray="3 5" opacity=".85"/>`;
  back.innerHTML = vine('r') + `<g class="th"></g><path class="pulse" stroke="#ff2a3a" stroke-width="${K.w - .6}" fill="none" stroke-linecap="round" opacity="0"/><path class="cbk"/>` + vine('cb');
  front.innerHTML = vine('cf') + `<g class="thf"></g>`;
  [back, front].forEach(g => { g.style.transition = 'opacity .45s ease'; g.style.opacity = 0; });
  EBA_LK.back.appendChild(back); EBA_LK.svg.appendChild(front);
  return {g:back, back, front, parts:[back, front], born:performance.now()};
}
function ebaRootUpdate(it, A, B, hero, op){
  const f = v => v.toFixed(1), [x1, y1] = A, [x2, y2] = B, dx = x2 - x1, n = Math.max(3, Math.round(Math.abs(dx) / 70));
  /* am Boden: sanfte Wellen (2–3 px), Höhe gleitet von Queen-Fuß zu Helden-Fuß */
  let d = `M${f(x1)} ${f(y1)}`;
  for(let i = 1; i <= n; i++){ const t0 = (i - 1) / n, t1 = i / n, xm = x1 + dx * (t0 + t1) / 2, ym = y1 + (y2 - y1) * (t0 + t1) / 2 + (i % 2 ? 2.6 : -2.2);
    d += ` Q${f(xm)} ${f(ym)} ${f(x1 + dx * t1)} ${f(y1 + (y2 - y1) * t1)}`; }
  /* Umschlingung der Füße: hintere Hälfte (hinter dem Helden), vordere Hälfte (vor dem Helden) */
  const rx = 20, ry = 5.5, cx = x2, cy = y2 - 7;
  const backArc = `M${f(cx - rx)} ${f(cy)} A${rx} ${ry} 0 0 1 ${f(cx + rx)} ${f(cy)} M${f(cx - rx + 4)} ${f(cy - 11)} A${rx - 4} ${ry} 0 0 1 ${f(cx + rx - 4)} ${f(cy - 11)}`;
  const frontArc = `M${f(cx + rx)} ${f(cy)} A${rx} ${ry} 0 0 1 ${f(cx - rx)} ${f(cy)} Q${f(cx - rx - 2)} ${f(cy - 6)} ${f(cx - rx + 4)} ${f(cy - 11)} M${f(cx + rx - 4)} ${f(cy - 11)} A${rx - 4} ${ry} 0 0 1 ${f(cx - rx + 4)} ${f(cy - 11)}`;
  const set = (g, c, dd) => g.querySelectorAll(`.${c}o,.${c}m,.${c}v`).forEach(p => p.setAttribute('d', dd));
  set(it.back, 'r', d + ` L${f(cx - rx)} ${f(cy)}`); set(it.back, 'cb', backArc); set(it.front, 'cf', frontArc);
  /* kleine Dornen entlang der Ranke */
  const P = it.back.querySelector('.rm'), L = P.getTotalLength(); let th = '';
  for(let s = 26; s < L - 30; s += 46){ const p = P.getPointAtLength(s), q = P.getPointAtLength(s + 2), a = Math.atan2(q.y - p.y, q.x - p.x) - Math.PI / 2 * ((s / 46 | 0) % 2 ? 1 : -1);
    th += `<path d="M${f(p.x - 2)} ${f(p.y)} L${f(p.x + Math.cos(a) * 6)} ${f(p.y + Math.sin(a) * 6)} L${f(p.x + 2)} ${f(p.y)}Z" fill="#d8a0a8" stroke="#140d0a" stroke-width=".8"/>`; }
  it.back.querySelector('.th').innerHTML = th;
  it.front.querySelector('.thf').innerHTML = [-12, 0, 12].map(k => `<path d="M${f(cx + k - 2)} ${f(cy + ry - 1)} L${f(cx + k)} ${f(cy + ry + 4)} L${f(cx + k + 2)} ${f(cy + ry - 1)}Z" fill="#d8a0a8" stroke="#140d0a" stroke-width=".8"/>`).join('');
  /* Wachsen beim Erscheinen (0,8 s), danach voll */
  const age = (performance.now() - it.born) / 800, grow = Math.min(1, age);
  it.back.querySelectorAll('.ro,.rm,.rv').forEach(p => { p.style.strokeDasharray = grow < 1 ? `${L * grow} ${L}` : (p.classList.contains('rv') ? '3 5' : 'none'); });
  const coil = grow >= 1 ? 1 : 0; it.back.querySelectorAll('.cbo,.cbm,.cbv').forEach(p => p.style.opacity = coil); it.front.style.opacity = op > .05 ? op * coil : 0;
  it.back.style.opacity = op > .05 ? op : 0;
  /* Blut-Puls Held → Queen (ebaRootPulse) */
  const pu = it.back.querySelector('.pulse'); pu.setAttribute('d', d);
  if(it.pulseT){ const t = (performance.now() - it.pulseT) / 900; if(t >= 1){ it.pulseT = 0; pu.setAttribute('opacity', 0); } else { pu.setAttribute('opacity', .95); pu.style.strokeDasharray = `26 ${L + 40}`; pu.style.strokeDashoffset = -(L * (1 - t)) + 13; } }
  it.L = L;
}
/* beim Heilen der Queen aufrufen: Blut läuft sichtbar die Ranke entlang zur Queen */
function ebaRootPulse(queen){ for(const [key, it] of EBA_LK.items) if(it.parts && key.startsWith(queen.id + '>')) it.pulseT = performance.now(); }

/* Normale Linie: ganze Linie HINTER den Figuren (schneidet nie durch Figuren, die dazwischen stehen),
   dazu nur die Enden (Kreis um jeden Anker) noch einmal VOR den Figuren, damit die Linie sichtbar am Anker ansetzt. */
function ebaLineCreate(K, key){
  const NS = 'http://www.w3.org/2000/svg', mid = 'ebaLkM' + (++EBA_LK_N);
  const body = `<path class="lk" stroke="${K.col}" stroke-width="${K.w + 5}" fill="none" stroke-linecap="round" opacity=".5" filter="url(#ebaLkGlow)"/>`
    + `<path class="lk" stroke="#140d0a" stroke-width="${K.w + 2.6}" fill="none" stroke-linecap="round" opacity=".7"/>`
    + `<path class="lk" stroke="${K.col}" stroke-width="${K.w}" fill="none" stroke-linecap="round"/>`
    + `<path class="lk" stroke="${K.core}" stroke-width="${Math.max(1, K.w * .38)}" fill="none" stroke-linecap="round" stroke-dasharray="1.5 12"><animate attributeName="stroke-dashoffset" from="27" to="0" dur="1s" repeatCount="indefinite"/></path>`;
  const back = document.createElementNS(NS, 'g'), front = document.createElementNS(NS, 'g');
  back.innerHTML = body;
  front.innerHTML = `<mask id="${mid}" maskUnits="userSpaceOnUse" x="-5000" y="-5000" width="10000" height="10000"><circle class="ca" r="24" fill="#fff"/><circle class="cb" r="24" fill="#fff"/></mask><g mask="url(#${mid})">${body}</g>`
    + `<circle class="ca" r="${K.w * .9}" fill="${K.core}"/><circle class="cb" r="${K.w * .9}" fill="${K.core}"/>`;
  [back, front].forEach(g => { g.style.transition = 'opacity .35s'; g.style.opacity = 0; });
  EBA_LK.back.appendChild(back); EBA_LK.svg.appendChild(front);
  return {g:back, back, front, parts:[back, front]};
}
