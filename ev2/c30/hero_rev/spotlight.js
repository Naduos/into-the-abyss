/* ===== Spotlights im Kampf, ENTWURF 23.12. (nicht eingehaengt). Haken und alte Teile: README.md, Abschnitt Singer =====
   Je beleuchtetem Helden ein Buehnenstrahler: weicher Lichtkegel + Lichtfleck am Boden (beides als Kind von .unit hinter der Figur: die Abdunklung wartender Helden liegt auf .sprite und trifft das Licht so nicht), feiner Staub, sanftes Schwenken.
   Lichtbilder werden je Farbe EINMAL gerechnet (kleines Canvas, gerauscht gegen Streifen), danach laufen nur transform und opacity, keine Filter.
   Arten: idol (rosa, Herz im Fleck, dauerhaft) - main (warmweiss, glatter Fleck) - timed (tuerkis, Lichtpunkte vorn = Restrunden, hoechstens 6) - star (violett, Stern im Fleck: Star Maker)
   Shared Spotlight: die Flecken sind am Boden durch ein weiches Lichtband verbunden (eigene Ebene #spLink unter den Figuren).
   OPT.light: 0 = Kegel und Fleck stehen still, kein Staub; 1 = Schwenken + 3 Staubkoerner; 2 = Schwenken + 7 Staubkoerner + zweiter Strahl.
   SGL.sync(u) gleicht einen Helden ab (ein/aus/Art), SGL.syncAll() alle samt Lichtband, SGL.fx(u) = kurzer Moment beim Setzen (statt sgSpotFx). */
window.SGL = (() => {
  const COL = {idol:[255, 176, 220], main:[255, 241, 216], timed:[136, 236, 228], star:[186, 152, 255]}, IMG = {};
  const W = 190, H = 320, PW = 168, PH = 46;                              // Kegelbild, Bodenfleck (px im Kampfbild)
  const sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  const paint = (w, h, c, f) => { const e = document.createElement('canvas'); e.width = w; e.height = h; const g = e.getContext('2d'), d = g.createImageData(w, h);
    for(let y = 0, i = 0; y < h; y++) for(let x = 0; x < w; x++, i += 4){ const [a, wh] = f(x + .5, y + .5); d.data[i] = c[0] + (255 - c[0]) * wh; d.data[i + 1] = c[1] + (255 - c[1]) * wh; d.data[i + 2] = c[2] + (255 - c[2]) * wh; d.data[i + 3] = Math.max(0, a * 255 + (a > .002 ? Math.random() - .5 : 0)); }
    g.putImageData(d, 0, 0); return e; };
  const shape = {   // Motiv im Fleck (gestaucht wie der Boden), sehr leise
    idol:(g, r) => { g.moveTo(0, r * .8); g.bezierCurveTo(-r * 1.5, -r * .1, -r * .8, -r * 1.1, 0, -r * .35); g.bezierCurveTo(r * .8, -r * 1.1, r * 1.5, -r * .1, 0, r * .8); },
    star:(g, r) => { for(let i = 0; i < 10; i++){ const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .46 : r * 1.12; g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } g.closePath(); }};
  function img(k){ if(IMG[k]) return IMG[k]; const c = COL[k];
    const cone = (w0, w1, pow, amp) => paint(W, H, c, (x, y) => { const v = y / H, hw = w0 + (w1 - w0) * v, u = Math.abs(x - W / 2) / hw; if(u >= 1) return [0, 0];
      const q = Math.pow(1 - sm(0, 1, u), pow), ray = 1 + .07 * Math.sin((x - W / 2) / hw * 9 + 1) + .05 * Math.sin((x - W / 2) / hw * 17);      // feine Strahlen im Dunst
      return [amp * q * ray * sm(0, .34, v) * (1 - .3 * sm(.4, 1, v)) * (1 - sm(.93, 1, v)), .35 * q]; });
    const pool = paint(PW * 2, PH * 2, c, (x, y) => { const r = Math.hypot((x - PW) / (PW - 3), (y - PH) / (PH - 3)); return [r >= 1 ? 0 : .66 * (1 - sm(.7, 1, r)) * (.7 + .3 * r) + .18 * (1 - sm(0, .5, r)), .3 * (1 - r)]; });
    if(shape[k]){ const g = pool.getContext('2d'); g.save(); g.translate(PW, PH); g.scale(1, PH / PW); g.beginPath(); shape[k](g, PW * .6); g.lineJoin = 'round'; g.lineWidth = 11; g.strokeStyle = 'rgba(255,255,255,.2)'; g.stroke(); g.lineWidth = 5; g.strokeStyle = 'rgba(255,255,255,.3)'; g.stroke(); g.restore(); }
    return IMG[k] = {a:cone(15, 86, .85, .74).toDataURL(), b:cone(6, 42, 1.4, .42).toDataURL(), p:pool.toDataURL()}; }
  const CSS = `.spl{position:absolute;left:50%;width:0;height:0;z-index:-1;pointer-events:none}.spl *{position:absolute;pointer-events:none;background-size:100% 100%;background-repeat:no-repeat}
.spl .lean{left:0;top:0;width:0;height:0}.spl .sw{left:0;top:0;width:0;height:0;transform-origin:0 ${-H}px}
.spl .co{left:${-W / 2}px;top:${-H + 9}px;width:${W}px;height:${H}px}.spl .po{left:${-PW / 2}px;top:${-PH / 2}px;width:${PW}px;height:${PH}px}
.spl .dots b{width:7px;height:4px;margin:-2px 0 0 -3.5px;border-radius:50%;background:radial-gradient(#fff,rgb(170 246 240/.85) 45%,transparent)}
.spl .du{width:4px;height:4px;margin:-2px;border-radius:50%;background:radial-gradient(rgb(255 255 255/.95),rgb(var(--c)/.55) 45%,transparent 72%);opacity:0}
.spl.l1 .sw,.spl.l2 .sw{animation:splSw var(--sd) ease-in-out var(--dl) infinite alternate}.spl.l1 .pm,.spl.l2 .pm{animation:splPo var(--sd) ease-in-out var(--dl) infinite alternate}.spl .pm{left:0;top:0}
.spl.l2 .co.b{animation:splB 5.4s ease-in-out var(--dl) infinite alternate}.spl.l1 .du,.spl.l2 .du{animation:splDu var(--d) linear var(--e) infinite}
.spl.in .lean{animation:splIn .52s linear both}.spl.in:not(.land) .pg{animation:splPi .52s cubic-bezier(.2,.8,.3,1) both}.spl .pg{left:0;top:0}
.spl.out{opacity:0;transition:opacity .38s ease-in}.spl.out.dead{transition:opacity 1.3s ease-in}
@keyframes splSw{from{transform:rotate(1.1deg)}to{transform:rotate(-1.1deg)}}@keyframes splPo{from{transform:translateX(-6px)}to{transform:translateX(6px)}}@keyframes splB{from{opacity:.55}to{opacity:1}}
@keyframes splIn{0%{opacity:0}14%{opacity:.75}24%{opacity:.2}38%{opacity:.35}52%{opacity:1}100%{opacity:1}}@keyframes splPi{0%{opacity:0;transform:scale(.45)}30%{opacity:.3;transform:scale(.6)}100%{opacity:1;transform:none}}
@keyframes splDu{0%{transform:translate(var(--x),var(--y));opacity:0}22%{opacity:var(--o)}50%{transform:translate(calc(var(--x) + var(--w)),calc(var(--y) + 26px));opacity:calc(var(--o)*.55)}74%{opacity:var(--o)}100%{transform:translate(calc(var(--x) - 2px),calc(var(--y) + 54px));opacity:0}}
#spLink{position:absolute;inset:0;pointer-events:none}#spLink>*{position:absolute;left:0;top:0;background-size:100% 100%}#spLink .bd{transform-origin:0 50%;transition:opacity .35s}
#spLink .bd>i{position:absolute;inset:0;background:linear-gradient(90deg,rgb(255 255 255/.0),rgb(255 246 250/.7) 20%,rgb(255 246 250/.7) 80%,rgb(255 255 255/0));mask-image:linear-gradient(transparent,#000 50%,transparent);-webkit-mask-image:linear-gradient(transparent,#000 50%,transparent)}
@media (prefers-reduced-motion:reduce){.spl .sw,.spl .pm,.spl .co.b{animation:none!important}.spl .du{display:none}}`;
  const css = () => { if(document.getElementById('splCss')) return; const s = document.createElement('style'); s.id = 'splCss'; s.textContent = CSS; document.head.append(s); };
  const lvl = () => { const l = typeof OPT !== 'undefined' && OPT.light; return l === 0 ? 0 : l === 1 ? 1 : 2; };
  const kind = u => { try { if(!u || u.dead || !inCombat() || !sgInSpot(u)) return ''; const s = u.status || {}; return u.spec === 'popidol' ? 'idol' : s.sgStarMade ? 'star' : (S.sgSpot || []).includes(u.id) ? 'main' : s.sgSpotT > 0 ? 'timed' : 'main'; } catch(e){ return ''; } };
  const units = () => { const g = typeof allyGolem === 'function' && allyGolem(); return g ? [...heroList(), g] : heroList(); };   // auch der verbuendete Golem kann ein Timed Spotlight haben
  const lit = u => u.el && u.el.querySelector(':scope > .spl:not(.out)');
  const spr = u => u.el && u.el.querySelector('.sprite');
  /* Bodenlinie: alle Heldenbilder stehen auf y = 157 ihrer viewBox */
  const ground = sp => { const v = sp.querySelector(':scope > svg'); if(!v || !v.viewBox.baseVal.height) return 12; const b = v.viewBox.baseVal, h = parseFloat(getComputedStyle(v).height) || 0; return Math.max(0, (b.y + b.height - 157) * h / b.height); };
  const dots = n => { n = Math.min(6, n | 0); let s = ''; for(let i = 0; i < n; i++){ const a = Math.PI / 2 + ((n - 1) / 2 - i) * .3; s += `<b style="left:${(Math.cos(a) * PW * .43).toFixed(1)}px;top:${(Math.sin(a) * PH * .43).toFixed(1)}px"></b>`; } return s; };
  /* Lage zum Sprite; aendert sich die Breite des Helden (Statuszeile, Neuaufbau, andere Reihe), rueckt das Licht nach */
  const place = (el, sp, e) => { e.style.left = sp.offsetLeft + sp.offsetWidth / 2 + 'px'; e.style.bottom = (el.offsetHeight - sp.offsetTop - sp.offsetHeight + ground(sp)).toFixed(1) + 'px'; };
  const RO = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(L => { for(const {target:el} of L){ const e = el.querySelector(':scope > .spl:not(.out)'), sp = el.querySelector('.sprite'); if(e && sp) place(el, sp, e); else if(!e) RO.unobserve(el); } });
  function build(u, sp, k, fresh){ css(); const m = img(k), l = lvl(), i = Math.max(0, heroList().indexOf(u)), e = document.createElement('div'), r = n => { const x = Math.sin((i * 7 + n) * 12.9898) * 43758.5; return x - Math.floor(x); };
    e.className = `spl k-${k} l${l}${fresh ? ' in' : ''}${u._land ? ' land' : ''}`; u._land = 0; e.dataset.k = k; e.dataset.l = l; e.style.cssText = `--c:${COL[k].join(' ')};--sd:${(5.6 + i * .7).toFixed(1)}s;--dl:${(-i * 1.9).toFixed(1)}s`;
    let du = ''; for(let n = 0; n < [0, 3, 7][l]; n++){ const h = 60 + r(n) * 170, w = 10 + 60 * (1 - h / H); du += `<i class="du" style="--x:${((r(n + 20) * 2 - 1) * w).toFixed(0)}px;--y:${(-h).toFixed(0)}px;--w:${((r(n + 40) - .5) * 16).toFixed(0)}px;--o:${(.45 + r(n + 60) * .4).toFixed(2)};--d:${(6 + r(n + 80) * 5).toFixed(1)}s;--e:${(-r(n + 90) * 9).toFixed(1)}s"></i>`; }
    e.innerHTML = `<div class="pg"><div class="pm"><i class="po" style="background-image:url(${m.p})"></i><div class="dots"></div></div></div><div class="lean" style="transform:rotate(${[-5, 3, -2, 5][i % 4]}deg)"><div class="sw"><i class="co a" style="background-image:url(${m.a})"></i>${l > 1 ? `<i class="co b" style="background-image:url(${m.b})"></i>` : ''}${du}</div></div>`;
    place(u.el, sp, e); u.el.append(e); if(RO) RO.observe(u.el); if(fresh) setTimeout(() => e.classList.remove('in'), 560); return e; }
  const drop = (e, dead) => { e.classList.add('out'); if(dead) e.classList.add('dead'); setTimeout(() => e.remove(), dead ? 1350 : 420); };
  function sync(u){ if(typeof PREVIEW !== 'undefined' && PREVIEW) return; const sp = spr(u); if(!sp) return; if(typeof SG_SPOT_HOLD !== 'undefined' && SG_SPOT_HOLD.has(u.id)) return;
    const k = kind(u); let e = lit(u);
    if(e && (e.dataset.k !== k || +e.dataset.l !== lvl())){ const same = e.dataset.k === k; if(same) e.remove(); else drop(e, u.dead); e = null; if(same) u._spl = k; }
    if(k && !e){ e = build(u, sp, k, u._spl !== k); }
    if(e){ const n = k === 'timed' ? u.status.sgSpotT : 0; if(e._n !== n){ e._n = n; e.querySelector('.dots').innerHTML = dots(n); } }
    if(u._spl !== k){ u._spl = k; linkSoon(); } }
  /* Ebene unter den Figuren: Lichtband (Shared) und wandernder Fleck */
  const layer = () => { let l = document.getElementById('spLink'); if(l) return l; const a = document.getElementById('arena'); if(!a) return null; css(); l = document.createElement('div'); l.id = 'spLink'; a.before(l); return l; };
  const feet = u => { const l = layer(), sp = spr(u); if(!l || !sp) return null; const L = l.getBoundingClientRect(), z = L.width / (l.offsetWidth || 1) || 1, r = sp.getBoundingClientRect(); return [((r.left + r.right) / 2 - L.left) / z, (r.bottom - L.top) / z - ground(sp)]; };
  let tl = 0, key = ''; const linkSoon = () => { clearTimeout(tl); tl = setTimeout(link, 60); };
  function link(){ const l = layer(); if(!l) return; const on = S.piShare && S.piShare.round === S.round && inCombat(), P = on ? heroList().filter(u => kind(u)).map(feet).filter(Boolean).sort((a, b) => a[0] - b[0]) : [], k = P.map(p => p.map(Math.round)).join(';'); if(k === key && (!k || l.querySelector('.bd'))) return; key = k;
    l.querySelectorAll('.bd').forEach(e => { e.style.opacity = 0; setTimeout(() => e.remove(), 360); });
    for(let i = 1; i < P.length; i++){ const [a, b] = [P[i - 1], P[i]], d = Math.hypot(b[0] - a[0], b[1] - a[1]), e = document.createElement('div'); e.className = 'bd'; e.innerHTML = '<i></i>'; e.style.cssText = `width:${d.toFixed(0)}px;height:20px;transform:translate(${a[0].toFixed(1)}px,${(a[1] - 10).toFixed(1)}px) rotate(${Math.atan2(b[1] - a[1], b[0] - a[0]).toFixed(4)}rad)`; l.append(e);
      e.firstChild.animate([{transform:'scaleX(0)', opacity:0}, {transform:'none', opacity:1}], {duration:420, easing:'ease-out'}); } }
  /* Haupt-Spotlight zieht um: der Lichtfleck gleitet am Boden vom alten zum neuen Helden */
  function travel(a, b, k){ const l = layer(), A = a && feet(a), B = b && feet(b); if(!A || !B) return 0; const e = document.createElement('i'); e.style.cssText = `width:${PW}px;height:${PH}px;background-image:url(${img(k).p})`; l.append(e);
    const T = p => `translate(${(p[0] - PW / 2).toFixed(1)}px,${(p[1] - PH / 2).toFixed(1)}px)`; e.animate([{transform:T(A) + ' scale(.9)', opacity:.9}, {transform:T([(A[0] + B[0]) / 2, (A[1] + B[1]) / 2]) + ' scale(1.12,.9)', opacity:.6, offset:.5}, {transform:T(B) + ' scale(.9)', opacity:.9}], {duration:420, easing:'cubic-bezier(.45,0,.25,1)', fill:'both'}); setTimeout(() => e.remove(), 460); return 420; }   // bleibt kurz liegen, bis der feste Fleck steht: keine dunkle Luecke
  let last = null;
  function fx(u){ const id = (S.sgSpot || []).slice(-1)[0], from = last && last !== id && S.heroes[last], t = u.id === id && u.spec !== 'popidol' ? 1 : 0;
    const go = () => { if(typeof sgSpotHoldOff === 'function') sgSpotHoldOff(); syncAll(); const e = lit(u); if(!e) return;
      const p = e.querySelector('.po'), c = COL[e.dataset.k]; p.animate([{transform:'none'}, {transform:'scale(1.14)', offset:.35}, {transform:'none'}], {duration:620, easing:'ease-out'});      // kurzes Atmen des Flecks, dazu ein paar Lichtfunken aus dem Staub
      if(lvl()) for(let i = 0; i < 6; i++){ const d = document.createElement('i'), x = (i - 2.5) * 13, y = -30 - (i * 37) % 90; d.className = 'du'; d.style.cssText = `--c:${c.join(' ')};width:6px;height:6px;margin:-3px;animation:none`; e.append(d); d.animate([{transform:`translate(${x}px,${y}px) scale(.4)`, opacity:0}, {transform:`translate(${x * 1.1}px,${y - 14}px)`, opacity:.9, offset:.35}, {transform:`translate(${x * 1.2}px,${y - 34}px) scale(.5)`, opacity:0}], {duration:760, delay:180 + i * 45, easing:'ease-out', fill:'both'}).onfinish = () => d.remove(); } };
    if(t){ if(from && !from.dead && from.el){ last = id; const old = lit(from); if(old && kind(from) !== old.dataset.k){ drop(old); from._spl = ''; } u._land = 1; setTimeout(go, travel(from, u, 'main') * .97); return; /* der Fleck ist schon da, nur der Kegel geht an */ } last = id; } go(); }
  function syncAll(){ for(const u of units()) sync(u); if(!(S.sgSpot || []).length) last = null; linkSoon(); }
  return {sync, syncAll, fx, kind, link, img};
})();
