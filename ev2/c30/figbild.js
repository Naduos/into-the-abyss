/* ---------- 26.12. (Nutzer: Leistung sparen ohne weniger Bilder je Sekunde, "Sachen als Bilder einfuegen anstatt sie immer neu zu zeichnen"): ruhende Helden aus gespeicherten Bildern ----------
   Eine atmende Figur neu zu zeichnen war im ruhenden Kampf der groesste Posten. Steht alles still, wird ihr Atemzug einmal in kleinen Schritten als Bildfolge (30 je Sekunde) gespeichert und danach nur noch abgespielt.
   Die Zeichnung bleibt unsichtbar an ihrem Platz (Masse, Ziele, Klone stimmen weiter). Sobald gespielt, getroffen, gegriffen oder irgendetwas an der Figur geaendert wird, zeichnet sie im selben Bild wieder live.
   Nur Anzeige, kein Spielzustand. Speicher gedeckelt (MAX), aeltestes zuerst weg. */
const FIGBILD = (() => {
  const {baked, put, time} = HR6.intern, MAX = 200e6, MAXF = 64e6, RUHE = 700, B = new Map(), ON = new Set(), UI = new WeakMap();   // B: Schluessel -> {F:[ImageBitmap], bytes, ...}; ON: Figuren, die gerade aus Bildern laufen
  const api = {on:true, B, ON, wach:() => { for(const s of [...ON]) aus(s); }}; let calm = 0, sum = 0, dran = null;
  const st = document.createElement('style'); st.textContent = '.fb-on>svg.hr-fig{visibility:hidden!important}.fb-on>svg.hr-fig *{visibility:hidden!important}.shs-face{position:relative}.fb-cv{position:absolute;pointer-events:none;display:block;max-width:none}'; document.head.append(st);
  const PR = ['opacity', 'fill', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin', 'stroke-opacity', 'fill-opacity', 'mix-blend-mode', 'display', 'filter'];
  const ruhig = () => !document.hidden && api.on && !(typeof FASTFWD !== 'undefined' && FASTFWD) && !PREVIEW && !qRunning && !Q.length && S.runActive && (S.phase === 'hero' || !(S.enemies || []).some(e => !e.dead));
  /* Zustand einer Figur beobachten: jede fremde Aenderung holt sie zurueck; Aenderungen am Aufbau (Randlicht, Requisite) machen den Schluessel ungueltig */
  function ui(svg){ let u = UI.get(svg); if(u) return u; u = {key:null, at:performance.now()}; UI.set(svg, u);
    new MutationObserver(M => { if(!ON.has(svg)){ M = M.filter(m => !(m.attributeName === 'style' && m.target !== svg && m.target.dataset && m.target.dataset.hp)); if(!M.length) return; }   /* eigene Atemschritte zaehlen nicht */ if(M.some(m => m.type === 'childList' || m.target === svg || m.attributeName !== 'style')) u.key = null; u.at = performance.now(); aus(svg); }).observe(svg, {subtree:true, childList:true, attributes:true});
    if(svg.parentNode) new MutationObserver(M => { if(M.some(m => [...m.addedNodes, ...m.removedNodes].some(n => n !== u.cv && !(n.classList && n.classList.contains('lt-sh'))))){ u.at = performance.now(); aus(svg); } }).observe(svg.parentNode, {childList:true});
    return u; }
  const frei = (svg, h, u) => { if(!svg.isConnected || h.mini || svg._soft || svg._frz || svg.dataset.static || performance.now() - u.at < RUHE) return false; const p = svg.parentNode; if(!p || p.querySelectorAll(':scope>svg.hr-fig').length !== 1 || svg.closest('.dead,.dying,.hatk')) return false;
    return !svg.getAnimations({subtree:true}).some(a => a.playState !== 'finished'); };
  function vorlage(svg, h){ const c = svg.cloneNode(true), a = svg.getElementsByTagName('*'), b = c.getElementsByTagName('*'), x = [];
    for(let i = 0; i < a.length; i++) if(a[i].getAttribute('class') && !(a[i].dataset.hp && a[i].getAttribute('class') === '')){ const s = getComputedStyle(a[i]); const fl = a[i].classList.contains('lt-kf') && parseFloat(s.getPropertyValue('--o')); for(const p of PR){ const v = p === 'stroke-opacity' && fl ? String(fl * .87) : s.getPropertyValue(p); /* Fackelschein auf der Figur: Mittelwert des Flackerns */ if(v && (p !== 'opacity' || !a[i].dataset.hp)) b[i].style.setProperty(p, v); } }
    c.removeAttribute('style'); c.removeAttribute('class'); c.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); for(const e of c.querySelectorAll('[data-hp]')){ const t = h.b.find(q => q.e.dataset.hp === e.dataset.hp); if(t) x.push({e, t:t.t, id:-1}); } put({b:x}, 0); return {c, b:x}; }
  const mass = svg => { const r = svg.getBoundingClientRect(), d = devicePixelRatio || 1, v = svg.viewBox.baseVal, M = svg.getScreenCTM(), mir = !!M && M.a < 0, l = mir ? -r.right * d : r.left * d; return {r, d, l, mir,   // gespiegelt: von rechts gemessen
     k:r.width * d / v.width, fx:Math.round((l % 1 + 1) % 1 * 4) / 4 % 1, fy:Math.round((r.top * d % 1 + 1) % 1 * 4) / 4 % 1}; };
  function schluessel(svg, h, u){ const m = mass(svg), g = m.k.toFixed(3) + '|' + m.fx + '|' + m.fy; if(u.key && u.g === g) return u.key; const V = vorlage(svg, h), I = {}; let n = 0, x = 7; const t = new XMLSerializer().serializeToString(V.c).replace(/(\bid="|url\(&quot;#|url\(#|href="#)([^")&]+)/g, (q, a, b) => a + (I[b] = I[b] || ++n));
    for(let i = 0; i < t.length; i++) x = Math.imul(x ^ t.charCodeAt(i), 16777619); u.V = V; u.g = g; return u.key = svg.dataset.hr + '|' + g + '|' + h.N + '|' + (x >>> 0) + '|' + t.length; }
  const laden = async t => { const u = URL.createObjectURL(new Blob([t], {type:'image/svg+xml'})), i = new Image(); i.src = u; try { await i.decode(); } finally { URL.revokeObjectURL(u); } return i; };
  const pause = ms => new Promise(r => setTimeout(r, ms)), leer = () => new Promise(r => requestAnimationFrame(() => setTimeout(r, 0)));
  const text = (V, i, x, y, w, h, W, H) => { put(V, i); const c = V.c; c.setAttribute('viewBox', `${x} ${y} ${w} ${h}`); c.setAttribute('width', W); c.setAttribute('height', H); return new XMLSerializer().serializeToString(c); };
  /* Bildfolge herstellen: je ruhigem Bild hoechstens eins; wird gespielt, wartet die Arbeit */
  async function backe(svg, h, u, key){ const V = u.V, v = svg.viewBox.baseVal, m = mass(svg), N = h.N, E = {F:[], bytes:0, N}, ok = () => svg.isConnected && u.key === key;
    const warte = async () => { while(ok() && (!ruhig() || performance.now() - calm < 300)) await pause(200); await leer(); return ok(); };
    /* wie weit ragt die Figur im ganzen Atemzug? Proben in Viertelgroesse */
    const P = 45, z = .5, cw = Math.ceil((v.width + 2 * P) * z), ch = Math.ceil((v.height + 2 * P) * z), cv = document.createElement('canvas'), cx = (cv.width = cw, cv.height = ch, cv.getContext('2d', {willReadFrequently:true})); let x0 = cw, y0 = ch, x1 = 0, y1 = 0;
    for(let i = 0; i < 12; i++){ if(!await warte()) return; cx.drawImage(await laden(text(V, Math.floor(i * N / 12), v.x - P, v.y - P, v.width + 2 * P, v.height + 2 * P, cw, ch)), 0, 0); }
    { const D = cx.getImageData(0, 0, cw, ch).data; for(let y = 0; y < ch; y++) for(let x = 0; x < cw; x++) if(D[(y * cw + x) * 4 + 3] > 2){ if(x < x0) x0 = x; if(x > x1) x1 = x; if(y < y0) y0 = y; if(y > y1) y1 = y; } } if(x1 <= x0) return;
    const L = Math.floor((x0 / z - P - 5) * m.k + m.fx), T = Math.floor((y0 / z - P - 5) * m.k + m.fy), W = Math.ceil(((x1 + 1) / z - P + 5) * m.k + m.fx) - L, H = Math.ceil(((y1 + 1) / z - P + 5) * m.k + m.fy) - T;   // Geraetepixel ab der (abgerundeten) Ecke der Zeichnung
    E.bytes = W * H * 4 * N; if(E.bytes > MAXF){ E.zu = 1; B.set(key, E); return; } while(sum + E.bytes > MAX){ const o = [...B].find(([k, q]) => q.F.length && ![...ON].some(s => UI.get(s).an === k)); if(!o){ E.zu = 1; B.set(key, E); setTimeout(() => B.delete(key), 60000); return; } o[1].F.forEach(b => b.close()); sum -= o[1].bytes; B.delete(o[0]); }
    sum += E.bytes; const id = []; for(let i = 0; i < N; i++){ if(!await warte()){ E.F.forEach((b, j) => id[j] === j && b.close()); sum -= E.bytes; return; }
      E.F.push(await createImageBitmap(await laden(text(V, i, v.x + (L - m.fx) / m.k, v.y + (T - m.fy) / m.k, W / m.k, H / m.k, W, H)))); id.push(i); }
    Object.assign(E, {L, T, W, H, fx:m.fx, fy:m.fy}); B.set(key, E); }
  function ein(svg, h, u, E, key){ const p = svg.parentNode, m = mass(svg), pr = p.getBoundingClientRect(), s = pr.width / p.offsetWidth; if(!(s > 0)) return; const c = u.cv || (u.cv = document.createElement('canvas')), cs = getComputedStyle(svg), x = Math.floor(m.l + .125) + E.L, y = Math.floor(m.r.top * m.d + .125) + E.T;
    c.className = 'fb-cv'; if(c.width !== E.W || c.height !== E.H){ c.width = E.W; c.height = E.H; } c.style.cssText = `left:${((x / m.d - (m.mir ? -pr.right : pr.left)) / s - p.clientLeft).toFixed(3)}px;top:${((y / m.d - pr.top) / s - p.clientTop).toFixed(3)}px;width:${(E.W / m.d / s).toFixed(3)}px;height:${(E.H / m.d / s).toFixed(3)}px;opacity:${cs.opacity};filter:${cs.filter};z-index:${cs.zIndex}`;
    if(getComputedStyle(p).position === 'static') return; if(c.parentNode !== p) svg.after(c); const g = c.getContext('2d'); let l = -1; u.an = key; u.w = m.r.width; B.delete(key); B.set(key, E);
    h.bild = i => { if(i === l) return; l = i; g.clearRect(0, 0, E.W, E.H); g.drawImage(E.F[i], 0, 0); }; h.bild(Math.floor(time(svg, HR6.FIG[svg.dataset.hr]) / HR6.FIG[svg.dataset.hr].T * h.N) % h.N); p.classList.add('fb-on'); ON.add(svg); }
  function aus(svg){ if(!ON.delete(svg)) return; const u = UI.get(svg), h = svg._hb; u.an = null; if(h){ h.bild = null; const fig = HR6.FIG[svg.dataset.hr]; h.vis = true; if(fig) put(h, Math.floor(time(svg, fig) / fig.T * h.N) % h.N); } if(u.cv){ if(u.cv.parentNode) u.cv.parentNode.classList.remove('fb-on'); u.cv.remove(); } u.wart = 1; }
  api.aus = svg => { const u = svg && UI.get(svg); if(u) u.at = performance.now(); if(svg) aus(svg); };
  function schau(){ try { if(!ruhig()){ calm = performance.now(); if(ON.size) api.wach(); return; } if(performance.now() - calm < RUHE) return;
      for(const svg of ON){ const u = UI.get(svg); if(!svg.isConnected || Math.abs(svg.getBoundingClientRect().width - u.w) > .3 || svg.closest('.hatk,.dead')) aus(svg); }
      for(const svg of document.querySelectorAll('#playerSide .unit.player .sprite>svg.hr-fig,#roomScreen .cpx-fig>svg.hr-fig,.shs-face>svg.hr-fig')){ const h = svg._hb; if(!h || !h.vis || ON.has(svg)) continue; const u = ui(svg); if(!frei(svg, h, u)) continue; const k = schluessel(svg, h, u), E = B.get(k); if(E){ if(!E.zu) ein(svg, h, u, E, k); } else if(!dran){ dran = k; backe(svg, h, u, k).catch(e => { api.err = String(e); }).then(() => { dran = null; }); } } } catch(e){ api.err = String(e && e.stack || e); } }
  setInterval(schau, 150);
  for(const n of ['play', 'soft', 'stop', 'swap']){ const f = HR6[n]; HR6[n] = function(svg){ if(svg && n !== 'soft') api.aus(svg); return f.apply(this, arguments); }; }
  { const _d = dispatch; dispatch = function(){ api.wach(); return _d.apply(this, arguments); }; }
  addEventListener('resize', api.wach); return api;
})();
window.FIGBILD = FIGBILD;
