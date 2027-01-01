/* ===== LIGHTFX (22.12.): Licht im Kampf (Sonne, Mond, Feuer, Lampen, Fenster, Schmelze) =====
   Nur Anzeige: kein Spielzustand, kein Seed. Einstellung OPT.light: 0 = Off (exakt das Bild ohne dieses Modul), 1 = Low, 2 = High.
   LICHTQUELLEN stehen nicht als Koordinaten im Code: die leuchtenden Elemente der Hintergruende tragen data-lt="sun|moon|fire|lamp|win|lava|..."
     (bgvar_fnm.js, bgvar_dc.js, citadel_bg.js, boss_rev_mk.js), ihre Bildschirmlage wird gemessen (Szenenwechsel, Fenstergroesse, neue Figur).
     Neues Licht in einem Hintergrund: Attribut ans leuchtende Element setzen, fertig. Himmelslicht ohne sichtbare Quelle: LT_SKY.
   TEURES WIRD EINMAL GERECHNET und als Bild abgelegt: Strahlen (Hintergrund ohne Himmel als Maske, vom Licht aus verwischt), Scheine, Schatten.
   LICHTKANTE: je Figur werden die Umrissstuecke zur Lichtseite einmal bestimmt und als feine Linien in dieselbe Gruppe der Figur gesetzt.
     Sie bewegen sich so mit Arm, Kopf und Waffe mit; kein Filter. SCHATTEN: Bild der Figur, im Sprite unter der Zeichnung, vom Licht weg gekippt.
   EBENE: #ltFx liegt zwischen Boden und Arena, also unter Figuren, Leisten, Absichten, Karten.
   Test: tests/lightfx_t.py; LTFX.debug(true) zeigt ein Fadenkreuz auf jeder gefundenen Quelle. */
const LTFX = (() => {
  if(OPT.light == null) OPT.light = 2;
  const W = 1280, NS = 'http://www.w3.org/2000/svg', $1 = s => document.querySelector(s), wall = () => $1('#wall'), stage = () => $1('#stage');
  const calm = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch(e){ return false; } };
  /* Art: Farbe, Scheinradius (fest oder je Pixel Groesse), Deckkraft, Gewicht als Figurenlicht, r0 = Reichweite (0 = ueberall), Flackern, Bodenschein */
  const KIND = {
    sun:{c:'#ffc95a', R:470, a:.30, w:1, rays:1}, ksun:{c:'#ffd27a', R:330, a:.34, w:1}, moon:{c:'#c9d2ff', rim:'#a9bcff', R:320, a:.15, w:.62, rays:.2},
    vortex:{c:'#b07cf0', R:330, a:.10, w:.6}, clock:{c:'#ffd890', R:210, a:.20, w:.46, r0:520},
    fire:{c:'#ff9a3c', R:135, a:.58, w:.8, r0:250, fl:1, pool:1}, lava:{c:'#ff9238', R:96, k:.55, a:.44, w:.72, r0:250, fl:1, pool:1},
    ember:{c:'#ff8a3a', R:48, a:.22, w:.1, r0:90}, lamp:{c:'#ffa63c', R:112, a:.44, w:.7, r0:250, pool:1}, win:{c:'#ffb23e', R:9, k:2.1, a:.36, w:.02, wk:1, r0:170},
    face:{c:'#e8a860', R:24, k:.5, a:.16, w:.03, r0:120}, crystal:{c:'#7ae4ff', R:16, k:.7, a:.34, w:.08, r0:120}, wisp:{c:'#7af0e0', R:70, a:.16, w:.3, r0:120},
    spark:{c:'#a8dcff', R:120, a:.22, w:.3, r0:260}, warn:{c:'#ff7a4a', R:60, a:.30, w:.15, r0:200}, beacon:{c:'#ffe8b8', R:120, a:.32, w:.32, r0:420}
  };
  /* Himmelslicht ohne sichtbare Scheibe (Richtung aus den gemalten Strahlen bzw. den hellen Bergflanken); r = Strahlfarbe */
  const SKY = { brook:{x:740, y:-260, c:'#fff4c4', w:.8, sky:1}, elder:{x:1130, y:-300, c:'#f2ffc0', w:.75, sky:1}, gate:{x:300, y:-220, c:'#eef5ff', w:.62},
    clock:{x:640, y:-200, c:'#d8a8c8', w:.2}, foundry:{x:640, y:-200, c:'#e89a78', w:.2}, harbor:{x:900, y:-160, c:'#d8a8d8', w:.3}, viaduct:{x:560, y:-160, c:'#d8b0d8', w:.1}, citram:{x:420, y:-40, c:'#ffb48a', w:.4} };
  /* Schattenfarbe und Szenentoene; ray = Farbe von Sonne/Mond in dieser Szene */
  /* Feinschliff je Szene: fl = Sonne/Mond/Himmel auf dem Boden, win/lamp = Staerke kleiner Lichter */
  const TW = {castle:{fl:1.7, win:1.5}, brook:{fl:1.9}, elder:{fl:1.6}, pass:{fl:1.35, lamp:1.35}};
  const TONE = { forest:{sh:'8,34,20', a:.58, dk:'0,34,44', da:.19, sun:'#ffd75e', hi:225, mat:.72}, night:{sh:'5,2,20', a:.74, dk:'8,4,34', da:.26, hi:165}, mountain:{sh:'30,36,92', a:.52, dk:'18,34,110', da:.11, sun:'#ffcf78', hi:250}, desert:{sh:'78,20,46', a:.64, dk:'98,10,34', da:.19, sun:'#ffc244', hi:250, len:.2}, citadel:{sh:'16,3,14', a:.68, dk:'18,2,34', da:.24, hi:175}, citram:{sh:'26,6,14', a:.58, dk:'18,2,34', da:.2, hi:180}, deep:{sh:'4,1,14', a:.74, dk:'6,2,26', da:.24, hi:140} };
  const SCOL = { lake:'#ffb45c', ruin:'#ffcb50', pass:'#ffe2a0', summit:'#ffd884', glade:'#ffdc62' };

  const css = document.createElement('style'); css.id = 'ltCss';
  css.textContent = `#ltFx,#ltOld{position:absolute;inset:0;overflow:hidden;pointer-events:none}#ltFx canvas,#ltFx .lt-l,#ltOld canvas,#ltOld .lt-l{position:absolute;left:0;top:0;width:100%;height:100%}
#ltFx .lt-in{opacity:0;transition:opacity 1.2s ease}#ltFx .lt-in.on{opacity:1}#ltFx.cloud .lt-sunf{opacity:.4;transition:opacity 2.6s ease}#ltFx.dark .lt-sunf{opacity:0;transition:opacity 1.4s ease}#ltFx .lt-gf{animation:ltFf 2.9s linear infinite;will-change:opacity}@keyframes ltFf{0%,100%{opacity:.8}19%{opacity:1}38%{opacity:.84}56%{opacity:.97}77%{opacity:.78}}#ltFx.cloud .lt-sunl{opacity:.38;transition:opacity 2.6s ease}#ltFx .lt-shade,#ltOld .lt-shade{background:#0a0a26;opacity:0;transition:opacity 2.6s ease}#ltFx.cloud .lt-shade{opacity:.06}
#ltFx.dark .lt-shade{opacity:.34;background:#03040f;transition:opacity 1.8s ease}#ltFx.dark .lt-sunl{opacity:0;transition:opacity 1.4s ease}
#ltFx .lt-b{will-change:opacity;animation:ltShim 12s linear infinite}@keyframes ltShim{0%,100%{opacity:.12}50%{opacity:1}}
#ltFx .lt-g,#ltOld .lt-g{position:absolute;will-change:opacity,transform;animation:ltFk 2.3s linear infinite}@keyframes ltFk{0%,100%{opacity:.78;transform:scale(1)}14%{opacity:.95;transform:scale(1.025)}27%{opacity:.8;transform:scale(.99)}45%{opacity:1;transform:scale(1.035)}58%{opacity:.86;transform:scale(1)}74%{opacity:.97;transform:scale(1.02)}88%{opacity:.76;transform:scale(.985)}}
/* aktiver Held hat schon seinen gelben Schein: Kante dort noch schwaecher */
#arena .unit.player.active .lt-r{stroke-opacity:calc(var(--o)*.85)}
#ltFx .lt-sw{position:absolute;left:0;width:2560px;height:110px;background-size:1280px 110px;will-change:transform;animation:ltSw 18s linear infinite}@keyframes ltSw{to{transform:translateX(-1280px)}}
#ltFx .lt-d{position:absolute;width:3px;height:3px;border-radius:50%;background:#fffbe0;opacity:0;will-change:opacity,transform;animation:ltDust linear infinite}@keyframes ltDust{0%{opacity:0;transform:translate(0,0)}25%{opacity:.75}60%{opacity:.5}100%{opacity:0;transform:translate(-34px,46px)}}
#ltFx.rest .lt-gf,#ltFx.rest .lt-sw,#ltFx.rest .lt-b,#ltFx.rest .lt-g,#ltFx.rest .lt-d{animation-play-state:paused}#ltFx.eco .lt-bw,#ltFx.eco .lt-dw{opacity:0;transition:opacity 2s ease}#ltFx.eco2 .lt-b,#ltFx.eco2 .lt-d{display:none}#ltFx.eco .lt-sw{opacity:0;transition:opacity 2s ease}#ltFx.eco2 .lt-g,#ltFx.eco2 .lt-gf{animation:none;opacity:.9}
#ltFx .lt-fl{position:absolute;width:900px;height:900px;margin:-450px 0 0 -450px;opacity:0;will-change:opacity,transform}
.sprite>.lt-sh,.fly-gr>.lt-sh{position:absolute;z-index:-1;pointer-events:none;background-size:100% 100%;transition:opacity 1.2s ease;border:0;margin:0;border-radius:0;animation:none}
.unit.flyer .fly-gr>i.lt-sh{animation:none!important;margin:0!important;border-radius:0!important}
.lt-r{fill:none;stroke-linecap:round;stroke-linejoin:round;pointer-events:none;stroke-opacity:var(--o);transition:stroke-opacity 1.2s ease}.lt-r.fl{transition:none}
/* weiche Aufhellung der Flaechen zur Lichtseite: Kopie der Form mit Verlauf, die Kontur liegt unveraendert obenauf */
.lt-r.fi{stroke-opacity:1!important;fill-opacity:1;transition:fill-opacity 1.2s ease}#arena.lt-cloud .lt-r.fi.k{fill-opacity:.5}#arena.lt-dark .lt-r.fi.k{fill-opacity:0}
#arena.lt-cloud .lt-r.k{stroke-opacity:calc(var(--o)*.42)}#arena.lt-cloud .lt-sh{opacity:.45!important}#arena.lt-dark .lt-r.k{stroke-opacity:0}#arena.lt-dark .lt-sh.k{opacity:0!important}#arena.lt-dark .sprite>svg{filter:brightness(.74) saturate(.9)}
#arena.lf1 .lt-kf.lt-kf{stroke-opacity:calc(var(--o)*.74)}#arena.lf2 .lt-kf.lt-kf{stroke-opacity:calc(var(--o)*.87)}#arena .unit.back .lt-r.w,#arena .unit.back .lt-r.s{display:none}.unit.dead .lt-sh,.unit.burrowed .lt-sh{opacity:0!important}
@media (prefers-reduced-motion:reduce){#ltFx .lt-b,#ltFx .lt-g,#ltFx .lt-d{animation:none}#ltFx .lt-b{opacity:.5}#ltFx .lt-g,#ltFx .lt-gf{opacity:.9;animation:none}}
#stage[data-ltr="1"] #wall [data-lt-ray]{display:none}`;
  document.head.appendChild(css);

  /* ---------- Hilfen ---------- */
  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; }, rgba = (h, a) => `rgba(${rgb(h)},${a})`;
  const cv = (w, h, rd) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); c._x = c.getContext('2d', rd ? {willReadFrequently:true} : undefined); return c; };
  const hash = t => { let x = 2166136261; for(let i = 0; i < t.length; i++){ x ^= t.charCodeAt(i); x = Math.imul(x, 16777619); } return x >>> 0; };
  const rnd = s => { let v = s % 2147483647 || 1; return () => (v = v * 16807 % 2147483647) / 2147483647; };   // eigener Zufall, nie der Spiel-Seed
  const svgImg = (svg, w, h) => new Promise(res => { svg.setAttribute('xmlns', NS); svg.setAttribute('width', w); svg.setAttribute('height', h); const u = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)], {type:'image/svg+xml'})), i = new Image(); i.onload = () => { URL.revokeObjectURL(u); res(i); }; i.onerror = () => { URL.revokeObjectURL(u); res(null); }; i.src = u; });
  const frame = () => { const r = stage().getBoundingClientRect(), k = r.width / W || 1; return {k, h:r.height / k, x:v => (v - r.left) / k, y:v => (v - r.top) / k}; };
  const ANI = 'animate,animateTransform,animateMotion,set';
  /* bewegt sich das Element ueber den Bildschirm (Zug, Kran, Boot, Irrlicht)? Dann haengt der Schein in der Zeichnung selbst */
  /* Wolken: Gruppen, die mindestens eine Minute lang ziehen. takt.js wandelt die Bewegung um, danach steht die Dauer an der neuen Hülle (data-fl-d): ohne das galten sie bei jeder Neuberechnung (Fenstergröße) als Hindernis und warfen falsche Strahlen */
  const wolken = s => [...s.querySelectorAll('g')].filter(g => +g.dataset.flD >= 60 && g.firstElementChild && g.firstElementChild.tagName === 'g' || [...g.children].some(a => a.tagName === 'animateTransform' && (a.getAttribute('type') || 'translate') === 'translate' && parseFloat(a.getAttribute('dur')) >= 60));
  const moving = el => { for(let e = el; e && e.id !== 'wall'; e = e.parentNode){ if(e.dataset && +e.dataset.flW > 2.5) return true; for(const a of e.children || []) if(a.tagName === 'animateTransform' && a.getAttribute('type') === 'translate'){ const n = (a.getAttribute('values') || '').split(';').map(v => v.trim().split(/[ ,]+/).map(Number)); let d = 0; for(const p of n) d = Math.max(d, Math.abs(p[0] - n[0][0]), Math.abs((p[1] || 0) - (n[0][1] || 0))); if(d > 2.5) return true; } if(e.tagName === 'svg') break; } return false; };

  let on = 0, root = null, scene = null, tok = 0, dbg = null, tCloud = 0;
  const lvl = () => +OPT.light || 0, inFight = () => { try { return !!(S.enemies && S.enemies.length && $1('#enemySide .unit') && !/^(event|shop|camp|map|biome)$/.test(S.phase)); } catch(e){ return false; } };
  const night = () => { const k = wall() && wall().dataset.kst; return k === 'night' || k === 'eclipse'; };
  const sceneId = () => { const w = wall(); return w ? w.dataset.bgvar || w.dataset.biome || '' : ''; };

  /* ---------- Quellen messen ---------- */
  const small = /^(win|face|lamp|ember|crystal|warn|beacon)$/;
  /* liegt ein deckendes Stueck der Zeichnung davor (Ofen, Turm, Zahnrad)? Dann leuchtet dort nichts */
  function covered(el, x, y){ let L; try { L = document.elementsFromPoint(x, y); } catch(e){ return false; } const svg = el.ownerSVGElement, q = el.getBoundingClientRect(), nf = n => (n.getAttribute('fill') || (n.parentNode.getAttribute && n.parentNode.getAttribute('fill')) || '') === 'none'; if(nf(el)) return false;
    for(const e of L){ if(e === el) return false; if(e.ownerSVGElement !== svg) continue; if(e.classList.contains('lt-mv') || el.contains(e)) continue; const f = e.getAttribute('fill') || '', w = e.getAttribute('width'); if(f === 'none' || (!f && !(e.parentNode.getAttribute && e.parentNode.getAttribute('fill'))) || (w === '1280' && f.startsWith('url')) || (e.parentNode === el.parentNode && e.tagName === 'path' && f === 'none')) continue;
      let o = 1; for(let p = e; p && p !== svg; p = p.parentNode) o *= +(p.getAttribute('opacity') || 1); if(o < .6) continue; const b = e.getBoundingClientRect(); if(b.width * b.height < q.width * q.height * .6) continue; if(f.startsWith('url') && /circle|ellipse/.test(e.tagName)) continue; return true; }
    return false; }
  function sources(){
    const w = wall(), F = frame(), out = []; if(!w) return out; const dark = !!w.dataset.kst, nt = night(), used = new Set();
    const list = [...w.querySelectorAll('.abg:not(.bv-night) [data-lt]')]; if(dark) list.push(...document.querySelectorAll('#enemySide .unit:not(.dead) .sprite > svg [data-lt="ksun"]'));
    for(const el of list){ const t = el.dataset.lt; if(!KIND[t] || el.classList.contains('kbg-sunhidden') || (dark && t === 'sun') || (t === 'ksun' && nt)) continue;
      let r; if(t === 'ksun'){ const m = el.getScreenCTM(); if(!m) continue; const q = Math.hypot(m.a, m.b) * 34; r = {left:m.e - q, right:m.e + q, top:m.f - q, bottom:m.f + q}; } else r = el.getBoundingClientRect();
      const x = F.x((r.left + r.right) / 2), y = F.y((r.top + r.bottom) / 2), bw = (r.right - r.left) / F.k, bh = (r.bottom - r.top) / F.k; if(!(bw > 0 && bh > 0)) continue;
      const f = el.getAttribute('fill') || '', c = el.dataset.ltc || (t === 'win' && /^#[0-9a-f]{6}$/i.test(f) ? f : null);
      const key = t + Math.round(x) + '_' + Math.round(y); if(used.has(key)) continue; used.add(key); if(small.test(t) && covered(el, (r.left + r.right) / 2, (r.top + r.bottom) / 2)) continue;
      out.push({t, x, y, w:bw, h:bh, c, el, mv:t !== 'ksun' && moving(el), off:x < -bw / 2 || x > W + bw / 2 || y < -bh / 2}); }
    return out;
  }
  const KST = {dawn:'#ffc890', zenith:'#ffe6a0', dusk:'#ff9a5c'}, colOf = s => s.c || (s.t === 'ksun' && KST[wall().dataset.kst]) || (s.t === 'sun' && (SCOL[sceneId()] || (TONE[S.biome] || {}).sun)) || KIND[s.t].c;
  const radOf = s => { const k = KIND[s.t]; return k.R + (k.k || 0) * Math.max(s.w, s.h); };

  /* ---------- Strahlen: was vor der Sonne gezeichnet ist, verdeckt sie ---------- */
  const rayCache = new Map();
  async function rays(src, F){ return src.sky ? skyRays(src, F) : sunRays(src, F); }
  function skyRays(src, F){ const key = [sceneId(), 'sky', Math.round(F.h), Math.round(src.x / 6), Math.round(src.y / 6), wall().dataset.kst || ''].join('|'); if(rayCache.has(key)) return rayCache.get(key); const res = bake(src, F, null, src.k || .3); rayCache.set(key, res); if(rayCache.size > 4) rayCache.delete(rayCache.keys().next().value); return res; }
  async function sunRays(src, F){
    const svg = src.el.ownerSVGElement, key = sceneId() + '|' + Math.round(F.h) + '|' + Math.round(src.x) + '|' + Math.round(src.y); if(rayCache.has(key)) return rayCache.get(key);
    const r = svg.getBoundingClientRect(), sw = r.width / F.k, sh = r.height / F.k, sx0 = F.x(r.left), sy0 = F.y(r.top);
    let top = src.el; while(top.parentNode !== svg) top = top.parentNode; const at = [...svg.children].indexOf(top), c = svg.cloneNode(true), ch = [...c.children];
    ch.forEach((e, i) => { if(e.tagName !== 'defs' && i <= at && !e.querySelector('defs') && !/Gradient|clipPath/.test(e.tagName)) e.remove(); });
    c.querySelectorAll('.lt-mv,[data-lt-ray],rect[width="1280"][fill^="url"],.kbg-sky').forEach(e => e.remove());
    wolken(c).forEach(g => g.remove());   // Wolken: eigene Behandlung
    c.querySelectorAll(ANI).forEach(a => a.remove());
    const img = await svgImg(c, Math.round(sw), Math.round(sh)); if(!img) return null;
    const Q = 3, w = Math.round(W / Q), h = Math.round(F.h / Q), x = src.x / Q, y = src.y / Q, a = cv(w, h), b = cv(w, h);
    const o = cv(w, h, 1); o._x.drawImage(img, sx0 / Q, sy0 / Q, sw / Q, sh / Q);
    { const d = o._x.getImageData(0, 0, w, h), p = d.data, R = 400 / Q; for(let i = 0, j = 0; j < h; j++) for(let k = 0; k < w; k++, i += 4){ const al = p[i + 3], q = Math.hypot(k - x, j - y) / R, v = q >= 1 || j > 430 / Q ? 0 : (1 - q * q) * (al < 110 ? 1 : al > 200 ? 0 : (200 - al) / 90); p[i] = p[i + 1] = p[i + 2] = 255 * v; p[i + 3] = 255; } o._x.putImageData(d, 0, 0); }
    a._x.drawImage(o, 0, 0); let A = a, B = b;
    for(const dl of [.012, .024, .048, .095, .18, .3, .42]){ const z = 1 / (1 - dl); B._x.globalAlpha = 1; B._x.drawImage(A, 0, 0); B._x.globalAlpha = .5; B._x.setTransform(z, 0, 0, z, x - x * z, y - y * z); B._x.drawImage(A, 0, 0); B._x.setTransform(1, 0, 0, 1, 0, 0); [A, B] = [B, A]; }
    const g = cv(w, h, 1); g._x.drawImage(A, 0, 0); const lum = lanes(g._x.getImageData(0, 0, w, h).data, w, h, x, y);
    const res = bake(src, F, lum, KIND[src.t].rays); rayCache.set(key, res); if(rayCache.size > 4) rayCache.delete(rayCache.keys().next().value); return res;
  }
  /* Lichtbahnen: nur dort, wo ein Verdecker (Baum, Bogen, Turm, Ast) das Licht teilt. Je Abstand wird die Helligkeit mit dem Mittel der Nachbarrichtungen verglichen;
     offener Himmel hat keinen Unterschied und bleibt ohne Strahl (kein gleichmaessiger Stern). */
  function lanes(p, w, h, x, y){ const NA = 720, RM = Math.ceil(Math.hypot(Math.max(x, w - x), Math.max(y, h - y))), out = new Float32Array(w * h), pol = new Float32Array(NA * (RM + 1));
    for(let r = 1; r <= RM; r++){ const row = new Float32Array(NA), ok = new Uint8Array(NA); let last = 0;
      for(let a = 0; a < NA; a++){ const t = a / NA * Math.PI * 2, X = Math.round(x + Math.cos(t) * r), Y = Math.round(y + Math.sin(t) * r); if(X >= 0 && Y >= 0 && X < w && Y < h){ row[a] = p[(Y * w + X) * 4]; ok[a] = 1; } }
      const B = 52, wd = B * 2 + 1; let sm = 0, n = 0; for(let a = -B; a <= B; a++){ const q = (a + NA) % NA; if(ok[q]){ sm += row[q]; n++; } }
      for(let a = 0; a < NA; a++){ const av = n ? sm / n : 0; pol[r * NA + a] = ok[a] && av > 1 ? Math.max(0, row[a] - av) / (av + 48) * Math.min(1, av / 20) * (n / wd) ** 3 : 0; const o = (a - B + NA) % NA, i = (a + B + 1) % NA; if(ok[o]){ sm -= row[o]; n--; } if(ok[i]){ sm += row[i]; n++; } } }
    /* weich auslaufende Raender: zweimal ueber die Nachbarrichtungen, dann nach aussen traege */
    for(let k = 0; k < 2; k++) for(let r = 1; r <= RM; r++){ const o = r * NA, c = pol.slice(o, o + NA), B = 5; let sm = 0; for(let a = -B; a <= B; a++) sm += c[(a + NA) % NA]; for(let a = 0; a < NA; a++){ pol[o + a] = sm / (B * 2 + 1); sm += c[(a + B + 1) % NA] - c[(a - B + NA) % NA]; } }
    for(let r = 2; r <= RM; r++) for(let a = 0, o = r * NA; a < NA; a++) pol[o + a] = pol[o + a - NA] * .93 + pol[o + a] * .07;
    for(let j = 0; j < h; j++) for(let q = 0; q < w; q++){ const dx = q - x, dy = j - y, r = Math.hypot(dx, dy); if(r < 2 || r >= RM) continue; const a = ((Math.atan2(dy, dx) / (Math.PI * 2) + 1) * NA) % NA, a0 = Math.floor(a), f = a - a0, r0 = Math.floor(r); let v = 0; for(const [m, wt] of [[-2, .15], [-1, .22], [0, .26], [1, .22], [2, .15]]) v += wt * (pol[r0 * NA + (a0 + m + NA) % NA] * (1 - f) + pol[r0 * NA + (a0 + m + 1 + NA) % NA] * f); out[j * w + q] = Math.min(255, Math.pow(v, .85) * 620); }
    return out; }
  /* zwei Strahlenbilder (fest und schimmernd) aus Sichtbarkeit lum, Faecher und Abstand */
  function bake(src, F, lum, k){ const Q = 3, w = Math.round(W / Q), h = Math.round(F.h / Q), x = src.x / Q, y = src.y / Q;
    const wedge = sd => { const R = rnd(sd), n = 1440, t = new Float32Array(n); let p = R() * 20; while(p < n){ const wd = 14 + R() * 46, v = .35 + R() * .65; for(let i = 0; i < wd; i++){ const e = Math.min(1, Math.min(i, wd - i) / 7); t[Math.round(p + i) % n] = Math.max(t[Math.round(p + i) % n], v * e); } p += wd + 10 + R() * 58; } return t; };
    const s0 = hash(sceneId()) % 9999 + 7, ft = F.y($1('#floor').getBoundingClientRect().top), sm = Array.from({length:h}, (_, j) => { const u = Math.max(0, Math.min(1, (j * Q - ft) / 44)); return .62 + .38 * u * u * (3 - 2 * u); }), col = rgb(src.sky ? src.c : colOf(src)), RM = (src.sky ? 820 : src.t === 'moon' ? 620 : 760) / Q, out = [];
    for(const [sd, base, gain] of [[s0, lum ? 1 : .08, 1], [s0 + 77, lum ? .35 : 0, lum ? .55 : .8]]){ const t = wedge(sd), c2 = cv(w, h, 1), d = c2._x.createImageData(w, h), p = d.data; let mx = 0;
      for(let i = 0, j = 0; j < h; j++) for(let q = 0; q < w; q++, i += 4){ const v = lum ? lum[i >> 2] : 200; if(!v) continue; const dx = q - x, dy = j - y, rr = Math.hypot(dx, dy) / RM; if(rr >= 1) continue; const an = (Math.atan2(dy, dx) / (Math.PI * 2) + 1) * 1440, i0 = Math.floor(an) % 1440, f = an - Math.floor(an), wd = t[i0] * (1 - f) + t[(i0 + 1) % 1440] * f;
          const near = Math.min(1, rr * 7), fy = j * Q > 560 ? Math.max(0, 1 - (j * Q - 560) / 90) : 1, al = Math.min(1, v / 255 * (lum ? 1 : 2.1)) * (base + (1 - base) * wd * near) * Math.pow(1 - rr, .9) * fy * gain * k * (lum ? (dy < 0 ? Math.max(.22, 1 + dy / rr / RM * .9) : 1) * sm[j] : 1); p[i] = col[0]; p[i + 1] = col[1]; p[i + 2] = col[2]; p[i + 3] = Math.min(112, al * 255); }
      c2._x.putImageData(d, 0, 0); out.push(c2); }
    /* Staubplaetze: nur dort, wo wirklich Strahlen sind */
    const pd = out[1]._x.getImageData(0, 0, w, h).data; let pm = 0; for(let i = 3; i < pd.length; i += 4) if(pd[i] > pm) pm = pd[i]; const Rn = rnd(s0 + 5), dust = []; for(let i = 0; i < 900 && dust.length < 7; i++){ const u = Math.floor(Rn() * w), v = Math.floor((.12 + Rn() * .56) * h); if(pd[(v * w + u) * 4 + 3] > Math.max(1, Math.min(10, pm * .4))) dust.push([u * Q, v * Q]); }
    return {a:out[0], b:out[1], dust};
  }

  /* ---------- Szene aufbauen ---------- */
  function clear(soft){ tok++; clearTimeout(tCloud); clearTimeout(tFl); $1('#arena').classList.remove('lf1', 'lf2'); if(root){ const o = root; root = null; o.id = 'ltOld'; if(soft){ o.style.transition = 'opacity 1.1s ease'; o.getBoundingClientRect(); o.style.opacity = 0; setTimeout(() => o.remove(), 1200); } else o.remove(); } if(!soft) document.querySelectorAll('#ltOld').forEach(e => e.remove()); scene = null; document.querySelectorAll('#wall .lt-mv').forEach(e => e.remove()); const a = $1('#arena'); if(a) a.classList.remove('lt-cloud', 'lt-dark', 'lt-hit'); if(stage()) delete stage().dataset.ltr; }
  /* weicher Schein; core = halbe Groesse der Quelle: dort duenner, damit Flamme, Fenster, Scheibe ihre eigene Farbe behalten */
  function blob(x, px, py, R, col, a, core){ const g = x.createRadialGradient(px, py, 0, px, py, R), q = rgb(col), w = q.map(v => Math.round(v + (255 - v) * .3)), k = Math.min(.5, (core || 0) / R); if(k > .02){ g.addColorStop(0, `rgba(${w},${a * .14})`); g.addColorStop(k * .8, `rgba(${w},${a * .3})`); g.addColorStop(Math.min(.6, k * 1.15), `rgba(${w},${a * .82})`); } else g.addColorStop(0, `rgba(${w},${a})`);
    for(let i = 1; i <= 10; i++){ const t = i / 10; if(k <= .02 || t > .15) g.addColorStop(k + (1 - k) * t, `rgba(${q},${(a * .8 * (Math.exp(-t * t * 4.2) * (1 - t * t))).toFixed(4)})`); } x.fillStyle = g; x.fillRect(px - R, py - R, R * 2, R * 2); }
  /* Ebene auf ihren sichtbaren Teil zuschneiden (weniger Flaeche je Bild) */
  function crop(c, H = root.offsetHeight || 720, Y = 0){ const w = c.width, h = c.height, d = c._x.getImageData(0, 0, w, h).data; let x0 = w, x1 = -1, y0 = h, y1 = -1; for(let j = 0; j < h; j += 2) for(let i = 0; i < w; i += 2) if(d[(j * w + i) * 4 + 3] > 2){ if(i < x0) x0 = i; if(i > x1) x1 = i; if(j < y0) y0 = j; if(j > y1) y1 = j; } if(x1 < 0) return c;
    x0 = Math.max(0, x0 - 2); y0 = Math.max(0, y0 - 2); x1 = Math.min(w, x1 + 3); y1 = Math.min(h, y1 + 3); const q = cv(x1 - x0, y1 - y0); q._x.drawImage(c, -x0, -y0); q.className = c.className; q.style.cssText = `left:${x0 / w * 100}%;top:${Y + y0 / h * H}px;width:${(x1 - x0) / w * 100}%;height:${(y1 - y0) / h * H}px`; return q; }
  let bld = 0; async function build(){ bld++; try { await build0(); } finally { bld--; if(scene && scene.main && scene.main.t === 'ksun') setTimeout(sonneNach, 700); } }
  /* Neues Licht mitten im Kampf (Sonne der Khepri, Bosswechsel) in Stuecken: sonst 100 ms am Stueck. Alles blendet ohnehin ueber 1,1 s ein */
  const luft = () => new Promise(r => setTimeout(r, 0));
  async function build0(){
    clear(!!scene && scene.id === sceneId() && scene.lvl === lvl()); if(!lvl() || !wall() || !wall().querySelector('.abg')) return; const my = tok, F = frame(), hi = lvl() > 1, L = sources(), id = sceneId(), ev = window.EVWALL && EVWALL.LT[id] || {}, tone = ev.tone || (TONE[S.biome] && !/^(citram|deep)$/.test(id) ? TONE[S.biome] : TONE[id] || TONE.night);
    const tw = k => (ev.tw || TW[wall().dataset.bgvar] || {})[k] || 1; root = document.createElement('div'); root.id = 'ltFx'; const fl = $1('#floor'); fl.after(root); root.innerHTML = `<div class="lt-l lt-shade" style="background:${S.biome === 'mountain' && !ev.tone ? 'rgb(20,48,150)' : `rgb(${tone.sh})`}"></div>`;
    const fTop = F.y(fl.getBoundingClientRect().top), sky = ev.sky || SKY[id], main = L.filter(s => !s.off && /^(sun|ksun|moon|vortex|clock)$/.test(s.t))[0] || null;
    scene = {id, lvl:lvl(), L, tone, fTop, sky, main, F, dark:night()};
    if(scene.dark) requestAnimationFrame(() => { if(my === tok) root.classList.add('dark'); }); $1('#arena').classList.toggle('lt-dark', scene.dark);
    /* 1. feste Ebene: Randabdunklung vom Licht weg, kleine Lichter, Bodenschein */
    const zs = .8, s = cv(W * zs, F.h * zs), z = .5, x = s._x; x.scale(zs, zs); s.className = 'lt-in';
    const lp = main ? [main.x, main.y] : sky ? [sky.x, 0] : [W / 2, 0]; { const g = x.createRadialGradient(lp[0], lp[1], 300, lp[0], lp[1], 1180); g.addColorStop(0, `rgba(${tone.dk},0)`); g.addColorStop(1, `rgba(${tone.dk},${tone.da})`); x.fillStyle = g; x.fillRect(0, 0, W, F.h); }
    const small = [], fires = [];
    for(const q of L){ const k = KIND[q.t], R = radOf(q), c = colOf(q); if(q === main && /sun|moon|vortex|clock/.test(q.t)) continue; if(q.mv){ small.push(q); continue; } if(q.off) continue;
      if(k.fl && hi && fires.length < 4){ fires.push(q); continue; } glow(x, q, R * Math.sqrt(tw(q.t)), c, tw(q.t) > 1 ? {...k, a:k.a * tw(q.t)} : k, fTop); }
    if(main){ const k = KIND[main.t], c = colOf(main); if(hi && /^(sun|moon)$/.test(main.t)) halo(main, S.biome === 'mountain' && !/lake/.test(id) ? {...k, a:k.a * (/pass/.test(id) ? .62 : .8)} : k, S.biome === 'mountain' && !/lake/.test(id) ? '#fff0cf' : c); else if(!hi || main.t !== 'ksun') /* Low: Schein fest in der Ebene (im bewegten Hintergrund-SVG wuerde er jedes Bild neu gemalt) */ blob(x, main.x, main.y, k.R, c, /^(sun|moon)$/.test(main.t) ? k.a * .8 : k.a, /vortex/.test(main.t) ? 0 : main.w / 2); }
    try { mirror(x, L, sky); } catch(e){ if(window.LTDEBUG) console.warn('lightfx', e); }
    root.appendChild(s);
    let sunFl = null; { const tx = await floorTex(); if(my !== tok) return; if(tx){ const S1 = [], add = (P, cls) => { if(!P.length) return; let c = floorLight(tx, P, tone.hi, P === S1 ? tone.mat || 0 : 0); if(P === S1 && hi && main && main.t !== 'ksun' || P === S1 && hi && !main){ sunFl = c; return; } if(!hi && !(main && main.t === 'ksun')){ x.drawImage(c, 0, fTop, W, 300); return; } if(cls === 'lt-in' && P !== S1){ x.drawImage(c, 0, fTop, W, 300); return; } c.className = cls; c = crop(c, 300, fTop); root.appendChild(c); if(cls === 'lt-in') requestAnimationFrame(() => c.classList.add('on')); return c; };
        const P = [], Q = []; for(const q of L){ if(/^(sun|ksun|moon|vortex|clock)$/.test(q.t)) continue; const p = poolOf(q, fTop); if(p) (KIND[q.t].fl && hi ? Q : P).push(p); }
        if(main && /sun|moon/.test(main.t)){ const mo = main.t === 'moon', c = S.biome === 'desert' && !mo ? '#ffae52' : S.biome === 'mountain' && !/lake/.test(id) ? '#ffe2a6' : colOf(main); S1.push({x:main.x, y:-10, rx:mo ? 300 : 430, ry:mo ? 70 : 110, c, a:(mo ? .2 : .36) * tw('fl') * (tone.hi > 249 && S.biome === 'mountain' ? .7 : 1)}, {x:main.x, y:20, rx:mo ? 80 : 120, ry:mo ? 110 : 170, c, a:(mo ? .2 : .34) * tw('fl') * (S.biome === 'mountain' ? .7 : 1), beam:1}); }
        else if(sky && sky.sky) S1.push({x:sky.x - 60, y:30, rx:330, ry:90, c:sky.c, a:.26 * tw('fl')}); else if(main && main.t === 'clock') P.push({x:main.x, y:6, rx:260, ry:60, c:colOf(main), a:.26}); else if(main && main.t === 'vortex') P.push({x:main.x, y:6, rx:330, ry:80, c:colOf(main), a:.3});
        if(id === 'citram'){ P.push({x:640, y:-6, rx:1100, ry:34, c:'#ff9a52', a:.42});
          if(hi && !calm()){ const flat = new Float32Array(W * 300).fill(1), c = floorLight(flat, [50, 420, 830, 1190, -90].map((x, i) => ({x:x < 0 ? 1280 + x : x, y:2, rx:92 - i % 2 * 14, ry:44, c:'#ffa548', a:.4})), 215), t = cv(W, 110); t._x.drawImage(c, 0, 0); const w2 = document.createElement('div'); w2.className = 'lt-sw'; const svg = wall().querySelector('.abg'); w2.style.cssText = `top:${fTop}px;background-image:url(${t.toDataURL()});animation-delay:-${((svg && svg.getCurrentTime && svg.getCurrentTime()) || 0) % 18}s`; root.appendChild(w2); } }
        const e = add(S1, 'lt-in'); if(e) e.classList.add('lt-sunf'); await luft(); if(my !== tok) return; add(P, 'lt-in'); await luft(); if(my !== tok) return; add(Q, 'lt-gf'); await luft(); if(my !== tok) return; } }
    /* 2. Feuer und Schmelze flackern (eigene kleine Ebenen, nur opacity/transform) */
    fires.forEach((q, i) => { const k = KIND[q.t], R = radOf(q), hw = R * (q.w > q.h * 2 ? 1.5 : 1), hh = R * 2, c = cv(hw * 2 * z, hh * z); c._x.scale(z, z); c._x.translate(hw - q.x, R - q.y); glow(c._x, q, R, colOf(q), k, fTop); c.className = 'lt-g'; c.style.cssText = `left:${q.x - hw}px;top:${q.y - R}px;width:${hw * 2}px;height:${hh}px;transform-origin:${hw}px ${R}px;animation-delay:-${(i * .83).toFixed(2)}s;animation-duration:${(2.1 + i % 3 * .37).toFixed(2)}s`; root.appendChild(c); });
    /* 3. bewegte Quellen: Schein in dieselbe Gruppe der Zeichnung */
    if(hi && small.length <= 40) small.forEach(mvGlow);
    requestAnimationFrame(() => s.classList.add('on'));
    /* 4. Sonne/Mond: Schein und Strahlen */
    const lit = main && /sun|moon/.test(main.t) ? main : !main && sky && sky.sky ? sky : null;
    if(lit){ const k = lit.sky ? {rays:1} : KIND[lit.t], c = lit.sky ? lit.c : colOf(lit), wrap = document.createElement('div'); wrap.className = 'lt-l lt-sunl'; root.appendChild(wrap); const za = sunFl ? .75 : z; let a = cv(W * za, F.h * za); a.className = 'lt-in'; a._x.scale(za, za); if(sunFl) a._x.drawImage(sunFl, 0, fTop, W, 300); if(hi && lit.t === 'ksun') blob(a._x, lit.x, lit.y, k.R, c, k.a, lit.w / 2);
      wrap.appendChild(a);
      if(k.rays){ const R = await rays(lit, F); if(my !== tok) return; if(R){ if(!lit.sky) stage().dataset.ltr = '1'; const t = lit.t === 'ksun' || (hi && clouds().length) ? a : s; t._x.drawImage(R.a, 0, 0, W, F.h); if(t === s){ if(sunFl) s._x.drawImage(sunFl, 0, fTop, W, 300); a.remove(); if(!hi) wrap.remove(); } else { const q = crop(a); a.replaceWith(q); a = q; }
          if(hi){ const bw = document.createElement('div'); bw.className = 'lt-l lt-in lt-bw'; const b = crop(R.b); b.className = 'lt-b'; bw.appendChild(b); wrap.appendChild(bw); requestAnimationFrame(() => bw.classList.add('on'));
            const dw = document.createElement('div'); dw.className = 'lt-l lt-dw'; R.dust.slice(0, 2).forEach(([u, v], i) => { const d = document.createElement('i'), sh = []; d.className = 'lt-d'; for(let n = 0; n < 5; n++){ const A = n * 2.4 + i, r = 34 + n * 21; sh.push(`${Math.round(Math.cos(A) * r * 1.3)}px ${Math.round(Math.sin(A) * r)}px 0 ${n % 2 ? .3 : -.3}px rgba(255,251,224,${(1 - n * .14).toFixed(2)})`); } d.style.cssText = `left:${u}px;top:${v}px;box-shadow:${sh.join()};animation-duration:${11 + i * 3.4}s;animation-delay:-${i * 6}s`; dw.appendChild(d); }); wrap.appendChild(dw); } } }
      requestAnimationFrame(() => a.classList.add('on')); if(hi) cloudInit(); }
    root.classList.toggle('rest', !inFight()); ecoApply(); await luft(); if(my !== tok) return; units(true); clearTimeout(tFl); tFl = setTimeout(flick, 600); if(dbg) debug(true);
  }
  function glow(x, q, R, c, k, fTop){ const lw = Math.max(1, q.w / Math.max(18, q.h)); x.save(); x.translate(q.x, q.y); if(lw > 2.2) x.scale(Math.min(1.5, 1 + (lw - 1) * .08), .8); blob(x, 0, 0, R, c, k.a, Math.min(q.w, q.h) / 2); x.restore();
  }
  /* ---------- Boden wirklich beleuchten: Pflaster rastern, je Punkt Lichtfarbe mal Helligkeit des Steins (Fugen bleiben dunkel). Einmal gerechnet, danach nur ein Bild ---------- */
  const texCache = new Map();
  async function floorTex(){ const f = $1('#floor'), m = /url\("([^"]+)"\)/.exec(getComputedStyle(f).backgroundImage); if(!m) return null; const bk = +getComputedStyle(f).getPropertyValue('--bk') || 1, k = f.className + m[1].length + '|' + bk; if(texCache.has(k)) return texCache.get(k);
    const im = new Image(); im.src = m[1]; try { await im.decode(); } catch(e){ return null; } const w = W, h = 300, c = cv(w, h, 1); let d; c._x.fillStyle = '#807870'; c._x.fillRect(0, 0, w, h); c._x.drawImage(im, (w - w * bk) / 2, 0, w * bk, h * bk); try { d = c._x.getImageData(0, 0, w, h).data; } catch(e){ return null; }
    const t = new Float32Array(w * h); let s = 0; for(let i = 0; i < t.length; i++){ t[i] = d[i * 4] * .3 + d[i * 4 + 1] * .55 + d[i * 4 + 2] * .15; s += t[i]; } s /= t.length; for(let i = 0; i < t.length; i++) t[i] = Math.max(.12, Math.min(1.45, .25 + .75 * t[i] / s)); t.rgb = d; t.avg = s; if(+getComputedStyle(f).getPropertyValue('--bvf')) t.fd = 44 * bk;   /* Boden geht weich aus der Szene hervor (bgvar_fnm.js): das Bodenlicht auch, sonst steht an der Naht eine helle Kante */
    texCache.set(k, t); if(texCache.size > 3) texCache.delete(texCache.keys().next().value); return t; }
  /* P: [{x, y, rx, ry, c, a}], y ab Bodenkante; beam = Lichtbahn der tiefen Sonne auf den Betrachter zu (wird nach vorn breiter) */
  function floorLight(t, P, hi, mat = 0){ const w = W, h = 300, c = cv(w, h, 1), im = c._x.createImageData(w, h), d = im.data, A = new Float32Array(w * h), C = new Float32Array(w * h * 3);
    for(const p of P){ const q = rgb(p.c), x0 = Math.max(0, Math.floor(p.x - p.rx * 2.4)), x1 = Math.min(w - 1, Math.ceil(p.x + p.rx * 2.4)), y1 = Math.min(h - 1, Math.ceil(p.y + p.ry * 2.4));
      for(let y = 0; y <= y1; y++){ const v = (y - p.y) / p.ry, rx = p.beam ? p.rx * (.55 + y / 190) : p.rx, ev = Math.exp(-v * v); if(ev < .01) continue; for(let x = x0; x <= x1; x++){ const u = (x - p.x) / rx, a = p.a * ev * Math.exp(-u * u); if(a < .004) continue; const i = y * w + x, tt = t[i] * hi / 255, b = 1 - a; A[i] = A[i] * b + a; const g = mat ? 215 / t.avg : 0, m1 = 1 - mat; for(let k = 0; k < 3; k++) C[i * 3 + k] = C[i * 3 + k] * b + (q[k] * tt * m1 + (mat ? Math.min(255, t.rgb[i * 4 + k] * g * (.35 + .65 * q[k] / 255)) * mat : 0)) * a; } } }
    for(let i = 0; i < A.length; i++) if(A[i] > .003){ d[i * 4] = Math.min(255, C[i * 3] / A[i]); d[i * 4 + 1] = Math.min(255, C[i * 3 + 1] / A[i]); d[i * 4 + 2] = Math.min(255, C[i * 3 + 2] / A[i]); const y = i / w | 0, u = t.fd && y < t.fd ? y / t.fd : 1; d[i * 4 + 3] = A[i] * 255 * u * u * (3 - 2 * u); }
    c._x.putImageData(im, 0, 0); return c; }
  const poolOf = (q, fTop) => { const k = KIND[q.t], up = Math.max(0, fTop - q.y), sz = Math.max(q.w, q.h); if(q.off || q.mv || up > 230) return null;
    if(q.t === 'fire' || q.t === 'lava'){ const n = Math.max(1, q.w / 40); return {x:q.x, y:10, rx:125 + 34 * Math.min(4, n), ry:52, c:colOf(q), a:(q.t === 'lava' ? .7 : .92) / (1 + (up / 170) ** 2)}; }
    if(q.t === 'lamp' || q.t === 'warn') return {x:q.x, y:16, rx:128, ry:46, c:colOf(q), a:(sz < 14 ? .3 : .66) / (1 + (up / 170) ** 2)};
    if(q.t === 'win' && sz > 15) return {x:q.x, y:6, rx:46 + sz * 1.3, ry:30, c:colOf(q), a:Math.min(.5, sz / 58) / (1 + (up / 130) ** 2)};
    if(q.t === 'crystal' && sz > 24 || q.t === 'wisp') return {x:q.x, y:4, rx:70, ry:24, c:k.c, a:.2 / (1 + (up / 110) ** 2)}; return null; };
  /* Spiegelung auf Wasser und Eis (data-lt-w): waagrechte Lichtstriche unter jeder Quelle, auf die Wasserform beschnitten */
  function mirror(x, L, sky){ wall().querySelectorAll('.abg:not(.bv-night) [data-lt-w]').forEach((e, n) => { const F = frame(), m = e.getScreenCTM(), r = e.getBoundingClientRect(), st = stage().getBoundingClientRect(); if(!m) return; const y0 = F.y(r.top), y1 = Math.min(F.y(r.bottom), F.y($1('#floor').getBoundingClientRect().top)), X0 = F.x(r.left), X1 = F.x(r.right), R = rnd(77 + n), h = y1 - y0; if(h < 6) return;
      x.save(); const p = new Path2D(), M = new DOMMatrix([m.a / F.k, m.b / F.k, m.c / F.k, m.d / F.k, (m.e - st.left) / F.k, (m.f - st.top) / F.k]); p.addPath(new Path2D(e.getAttribute('d')), M); x.clip(p);
      const S2 = L.filter(q => !q.off && !q.mv && q.y < y0 + 4 && q.x > X0 - 10 && q.x < X1 + 10 && /sun|moon|lamp|fire|win|wisp/.test(q.t) && Math.max(q.w, q.h) > 8); if(sky && sky.sky) S2.push({x:sky.x - 90, y:0, w:90, h:60, t:'sun', c:sky.c});
      for(const q of S2){ const big = /sun|moon/.test(q.t), wd = big ? 62 : 15, c = colOf(q), g = x.createRadialGradient(0, 0, 0, 0, 0, 1); [[0, .34], [.5, .14], [1, 0]].forEach(([o, a]) => g.addColorStop(o, rgba(c, a * (big ? 1 : .9)))); x.save(); x.translate(q.x, y0 + h * .4); x.scale(wd * 1.5, h * .8); x.fillStyle = g; x.fillRect(-1, -1, 2, 2); x.restore();
        x.lineCap = 'round'; for(let y = y0 + 3, i = 0; y < y1; y += 4.4, i++){ const w = wd * (.45 + R() * .75) * (1 - .25 * i * 4.4 / h), o = (R() - .5) * wd * .3; x.strokeStyle = rgba(mix(c, .35), (big ? .5 : .55) * (.5 + R() * .5)); x.lineWidth = 1.5; x.beginPath(); x.moveTo(q.x + o - w / 2, y); x.lineTo(q.x + o + w / 2, y); x.stroke(); } }
      x.restore(); }); }
  const mix = (c, k) => '#' + rgb(c).map(v => Math.round(v + (255 - v) * k).toString(16).padStart(2, '0')).join('');
  /* Schein von Sonne und Mond: in der Zeichnung direkt hinter der Scheibe, also hinter Baeumen und Mauern (kein Schleier ueber dem Vordergrund) */
  function halo(q, k, c){ const svg = q.el.ownerSVGElement, m = q.el.getScreenCTM(), F = frame(); if(!m) return; const b = q.el.getBBox(), sc = Math.hypot(m.a, m.b) / F.k || 1, g = document.createElementNS(NS, 'radialGradient'), o = document.createElementNS(NS, 'circle'), R = k.R / sc, i0 = Math.min(.45, b.width / 2 / R); g.id = 'ltHalo'; g.setAttribute('class', 'lt-mv');
    const st = [[0, 0], [i0 * .97, 0], [i0, 1]]; for(let i = 1; i <= 8; i++){ const t = i / 8; st.push([i0 + (1 - i0) * t, Math.exp(-t * t * 3.6) * (1 - t * t)]); } g.innerHTML = st.map(([p, a]) => `<stop offset="${p.toFixed(3)}" stop-color="${c}" stop-opacity="${(a * k.a * (q.t === 'moon' ? 1.35 : 1.6)).toFixed(3)}"/>`).join(''); svg.insertBefore(g, svg.firstChild);
    o.setAttribute('class', 'lt-mv'); o.setAttribute('cx', b.x + b.width / 2); o.setAttribute('cy', b.y + b.height / 2); o.setAttribute('r', R.toFixed(1)); o.setAttribute('fill', 'url(#ltHalo)'); o.style.transition = 'opacity 2.6s ease'; scene.halo = o; q.el.after(o); }
  function mvGlow(q){ const k = KIND[q.t], svg = q.el.ownerSVGElement, c = colOf(q), gid = 'ltg' + c.slice(1); if(q.t === 'wisp') return;   // Irrlichter tragen ihren Schein schon in der Zeichnung
    if(!svg.querySelector('#' + gid)){ const g = document.createElementNS(NS, 'radialGradient'); g.id = gid; g.setAttribute('class', 'lt-mv'); g.innerHTML = `<stop offset="0" stop-color="${c}" stop-opacity=".56"/><stop offset=".4" stop-color="${c}" stop-opacity=".2"/><stop offset="1" stop-color="${c}" stop-opacity="0"/>`; svg.insertBefore(g, svg.firstChild); }
    const b = q.el.getBBox(), o = document.createElementNS(NS, 'circle'), m = q.el.getCTM(), sc = m ? Math.hypot(m.a, m.b) / (frameScale(svg)) : 1; o.setAttribute('class', 'lt-mv'); o.setAttribute('cx', b.x + b.width / 2); o.setAttribute('cy', b.y + b.height / 2); o.setAttribute('r', (radOf(q) * .55 / Math.max(.2, sc)).toFixed(1)); o.setAttribute('fill', `url(#${gid})`); q.el.after(o); }
  const frameScale = svg => { const m = svg.getCTM(); const v = svg.viewBox.baseVal, r = svg.clientWidth || 1280; return Math.max(r / v.width, (svg.clientHeight || 470) / v.height) || 1; };

  /* ---------- Wolke vor der Sonne: einmal je Sekunde die Lage der wenigen Wolken in Sonnenhoehe messen ---------- */
  function clouds(){ const m = scene && scene.main; if(!m || !/^(sun|moon)$/.test(m.t)) return []; const svg = m.el.ownerSVGElement, r = m.el.getBoundingClientRect(), L = [];
    wolken(svg).forEach(g => { if(!(m.el.compareDocumentPosition(g) & 4)) return;
      g.querySelectorAll('path').forEach(p => { const b = p.getBoundingClientRect(); if(b.width > r.width * .8 && b.width < r.width * 14 && b.top < r.bottom - r.height * .35 && b.bottom > r.top + r.height * .35) L.push(p); }); });
    return L; }
  function cloudInit(){ scene.clouds = clouds(); cloudTick(); }
  /* Feuerschein auf den Figuren: eine Klasse an der Arena, etwa dreimal je Sekunde (keine Animation je Kante: die kostet jeden Frame Stilberechnung) */
  const LF = [0, 1, 0, 2, 1, 0, 2, 0, 1, 2]; let tFl = 0, iFl = 0;
  function flick(){ clearTimeout(tFl); const a = $1('#arena'); if(!root || lvl() < 2 || eco || calm() || !a.querySelector('.lt-r.fl')){ a.classList.remove('lf1', 'lf2'); return; }
    if(!document.hidden && inFight()){ const v = LF[iFl = (iFl + 1) % LF.length]; a.classList.toggle('lf1', v === 1); a.classList.toggle('lf2', v === 2); }
    tFl = setTimeout(flick, 240 + iFl % 4 * 70); }
  function cloudTick(){ clearTimeout(tCloud); if(!root || !scene || !scene.clouds || !scene.clouds.length) return;
    if(!document.hidden && !scene.dark && !root.classList.contains('rest')){ const r = scene.main.el.getBoundingClientRect(), A = r.width * r.height; let best = 0;
      for(const p of scene.clouds){ const b = p.getBoundingClientRect(), w = Math.min(b.right, r.right) - Math.max(b.left, r.left), h = Math.min(b.bottom, r.bottom) - Math.max(b.top, r.top); if(w > 0 && h > 0) best = Math.max(best, w * h / A); }
      const hit = best > (root.classList.contains('cloud') ? .3 : .42); if(hit !== root.classList.contains('cloud')){ root.classList.toggle('cloud', hit); if(scene.halo) scene.halo.style.opacity = hit ? .4 : 1; $1('#arena').classList.toggle('lt-cloud', hit); } }
    tCloud = setTimeout(cloudTick, 1000); }

  /* ---------- Figuren ---------- */
  const figCache = new Map(); let host = null;
  const lab = () => { if(!host){ const d = document.createElement('div'); d.style.cssText = 'position:fixed;left:-9999px;top:0;width:10px;height:10px;visibility:hidden;pointer-events:none;contain:strict'; document.body.appendChild(d); host = d.attachShadow({mode:'open'}); } return host; };
  const SHP = 'path,circle,ellipse,rect,polygon,polyline', isGround = e => { const f = (e.getAttribute('fill') || '').toLowerCase(); return e.tagName === 'ellipse' && (e.classList.contains('a3-sh') || e.dataset.flysh || ((f === '#000' || f === '#000000' || f === 'black') && +(e.getAttribute('opacity') || 1) < .7)); };
  /* Bild der Figur (Ruhelage) mit Alphakarte; einmal je Zeichnung */
  async function figure(svg, key){
    let g = figCache.get(key); if(g){ figCache.delete(key); figCache.set(key, g); return g; }   /* zuletzt benutzte bleiben */ const vb = svg.viewBox.baseVal; if(!vb || !vb.width) return null;
    const px = vb.width * .32, py = vb.height * .22, bx = {x:vb.x - px, y:vb.y - py, w:vb.width + px * 2, h:vb.height + py * 1.5}, K = Math.min(2.4, 430 / Math.max(bx.w, bx.h)), w = Math.round(bx.w * K), h = Math.round(bx.h * K);
    const c = svg.cloneNode(true), so = [...svg.querySelectorAll('*')], sc = [...c.querySelectorAll('*')], hid = [], shapes = [];
    so.forEach((e, i) => { const n = sc[i]; n._i = i; if(e.classList.contains('lt-r')){ hid.push(n); return; } if(isGround(e)) hid.push(n); else if((e.getAttribute('class') || e.getAttribute('style')) && !e.closest('defs')){ const q = getComputedStyle(e); if(q.display === 'none' || q.visibility === 'hidden' || (+q.opacity < .05 && !e.querySelector(':scope>animate'))) hid.push(n); } });
    const idx = so.filter(e => !e.classList.contains('lt-r')); const pos = new Map(idx.map((e, i) => [e, i])); sc.forEach((n, i) => n._p = pos.get(so[i]));
    hid.forEach(n => n.remove()); const an = new Map(); c.querySelectorAll(ANI).forEach(a => { const p = a.parentNode; if(!an.has(p)) an.set(p, []); an.get(p).push(a.getAttribute('attributeName') || a.tagName); a.remove(); });
    c.setAttribute('viewBox', `${bx.x} ${bx.y} ${bx.w} ${bx.h}`); c.removeAttribute('style'); c.removeAttribute('class'); c.setAttribute('preserveAspectRatio', 'none');
    const img = await svgImg(c, w, h); if(!img) return null; const cc = cv(w, h, 1), X = cc._x, ST = inFight() ? 1 : 8;
    /* ausserhalb des Kampfs in Streifen auf ganze Zeilen geschnitten (gleiche Punkte): am Stueck hielt das Zeichnen rund 80 ms an */
    for(let i = 0; i < ST; i++){ const y0 = Math.round(h * i / ST), y1 = Math.round(h * (i + 1) / ST); if(ST > 1){ X.save(); X.beginPath(); X.rect(0, y0, w, y1 - y0); X.clip(); } X.drawImage(img, 0, 0, w, h); if(ST > 1){ X.restore(); X.getImageData(0, y0, 1, 1); await new Promise(z => setTimeout(z, 12)); } } let al; try { const d = cc._x.getImageData(0, 0, w, h).data; al = new Uint8Array(w * h); for(let i = 0; i < al.length; i++) al[i] = d[i * 4 + 3]; } catch(e){ return null; }
    let y1 = 0, sx = 0, n = 0; for(let j = h - 1; j > 0 && !y1; j--){ let q = 0; for(let i = 0; i < w; i++) if(al[j * w + i] > 150) q++; if(q > 3) y1 = j; } for(let j = Math.max(0, y1 - 8); j <= y1; j++) for(let i = 0; i < w; i++) if(al[j * w + i] > 150){ sx += i; n++; }
    c.querySelectorAll(SHP).forEach(e => { if(e.closest('defs,clipPath,mask,pattern,symbol')) return; for(let p = e; p && p !== c; p = p.parentNode) if(+(p.getAttribute('opacity') || 1) < .55) return; const a = an.get(e) || []; if(a.some(q => /^(d|cx|cy|r|rx|ry|x|y|points|transform|animateTransform)$/.test(q))) return; if((e.getAttribute('fill') || '') === 'none' && !(e.getAttribute('stroke'))) return; shapes.push(e); });
    g = {key, w, h, K, bx, al, c, cc, shapes, foot:y1, fx:n ? sx / n : w / 2, rims:new Map(), sh:new Map()}; figCache.set(key, g); if(figCache.size > 20) figCache.delete(figCache.keys().next().value); return g;
  }
  /* Punkte auf einem Umriss: eigene Laengentabelle statt getPointAtLength (das misst den Pfad bei jedem Aufruf neu und hielt das Spiel je Figur bis ueber eine Sekunde an) */
  function walk(e){ const n = k => parseFloat(e.getAttribute(k)) || 0, T = e.tagName; let d;
    if(T === 'path') d = e.getAttribute('d') || ''; else if(T === 'circle' || T === 'ellipse'){ const r = n('r'), a = T === 'circle' ? r : n('rx'), b = T === 'circle' ? r : n('ry'), x = n('cx'), y = n('cy'); d = `M${x + a} ${y}A${a} ${b} 0 0 1 ${x} ${y + b}A${a} ${b} 0 0 1 ${x - a} ${y}A${a} ${b} 0 0 1 ${x} ${y - b}A${a} ${b} 0 0 1 ${x + a} ${y}Z`; }
    else if(T === 'polygon' || T === 'polyline') d = 'M' + (e.getAttribute('points') || '') + (T === 'polygon' ? 'Z' : ''); else if(T === 'rect' && !n('rx') && !n('ry')) d = `M${n('x')} ${n('y')}h${n('width')}v${n('height')}h${-n('width')}Z`; else return null;
    const S = [], Q = []; let i = 0, len = 0, x = 0, y = 0, sx = 0, sy = 0, px = 0, py = 0, c = '', last = '';   // S: Strecken [Anfang der Laenge, x, y, x2, y2, Laenge]
    const ws = () => { while(i < d.length && /[\s,]/.test(d[i])) i++; }, num = () => { ws(); const m = /^[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?/.exec(d.slice(i, i + 28)); if(!m) throw 0; i += m[0].length; return +m[0]; }, flag = () => { ws(); return +d[i++]; };
    const to = (a, b) => { const l = Math.hypot(a - x, b - y); if(l > 0){ S.push([len, x, y, a, b, l]); len += l; } x = a; y = b; }, bez = (a, b, a2, b2, u, v) => { const X = x, Y = y, k = Math.max(5, Math.min(26, Math.ceil((Math.hypot(a - X, b - Y) + Math.hypot(a2 - a, b2 - b) + Math.hypot(u - a2, v - b2)) / 1.6))); for(let j = 1; j <= k; j++){ const t = j / k, w = 1 - t; to(w * w * w * X + 3 * w * w * t * a + 3 * w * t * t * a2 + t * t * t * u, w * w * w * Y + 3 * w * w * t * b + 3 * w * t * t * b2 + t * t * t * v); } };
    const arc = (rx, ry, rot, la, sw, u, v) => { rx = Math.abs(rx); ry = Math.abs(ry); if(!rx || !ry || (u === x && v === y)) return to(u, v); const f = rot * Math.PI / 180, C = Math.cos(f), Z = Math.sin(f), hx = (x - u) / 2, hy = (y - v) / 2, a = C * hx + Z * hy, b = -Z * hx + C * hy, q = a * a / rx / rx + b * b / ry / ry; if(q > 1){ rx *= Math.sqrt(q); ry *= Math.sqrt(q); }
      const den = rx * rx * b * b + ry * ry * a * a, s = (la === sw ? -1 : 1) * Math.sqrt(Math.max(0, (rx * rx * ry * ry - den) / den)), ox = s * rx * b / ry, oy = -s * ry * a / rx, cx = C * ox - Z * oy + (x + u) / 2, cy = Z * ox + C * oy + (y + v) / 2, t0 = Math.atan2((b - oy) / ry, (a - ox) / rx); let dt = Math.atan2((-b - oy) / ry, (-a - ox) / rx) - t0; if(sw && dt < 0) dt += Math.PI * 2; if(!sw && dt > 0) dt -= Math.PI * 2;
      const k = Math.max(4, Math.min(40, Math.ceil(Math.abs(dt) * Math.max(rx, ry) / 1.6))); for(let j = 1; j <= k; j++){ const t = t0 + dt * j / k, X = rx * Math.cos(t), Y = ry * Math.sin(t); to(C * X - Z * Y + cx, Z * X + C * Y + cy); } };
    try { for(;;){ ws(); if(i >= d.length) break; if(/[a-zA-Z]/.test(d[i])) c = d[i++]; else if(!c || /[zZ]/.test(c)) break; else if(c === 'M') c = 'L'; else if(c === 'm') c = 'l'; const r = c >= 'a', X = r ? x : 0, Y = r ? y : 0, K = c.toUpperCase();
      if(K === 'Z'){ to(sx, sy); } else if(K === 'M'){ x = X + num(); y = Y + num(); sx = x; sy = y; } else if(K === 'L'){ const a = X + num(); to(a, Y + num()); } else if(K === 'H') to(X + num(), y); else if(K === 'V') to(x, Y + num());
      else if(K === 'C' || K === 'S'){ let a = 2 * x - px, b = 2 * y - py; if(K === 'C'){ a = X + num(); b = Y + num(); } else if(!/[CS]/.test(last)){ a = x; b = y; } const a2 = X + num(), b2 = Y + num(), u = X + num(), v = Y + num(); bez(a, b, a2, b2, u, v); px = a2; py = b2; }
      else if(K === 'Q' || K === 'T'){ let a = 2 * x - px, b = 2 * y - py; if(K === 'Q'){ a = X + num(); b = Y + num(); } else if(!/[QT]/.test(last)){ a = x; b = y; } const u = X + num(), v = Y + num(); bez(x + (a - x) * 2 / 3, y + (b - y) * 2 / 3, u + (a - u) * 2 / 3, v + (b - v) * 2 / 3, u, v); px = a; py = b; }
      else if(K === 'A'){ const a = num(), b = num(), o = num(), l = flag(), s = flag(), u = X + num(); arc(a, b, o, l, s, u, Y + num()); } else break; last = K; } } catch(z){}
    let k = 0; return S.length ? {len, at:v => { while(k < S.length - 1 && v > S[k][0] + S[k][5]) k++; while(k && v < S[k][0]) k--; const q = S[k], t = Math.max(0, Math.min(1, (v - q[0]) / q[5])); return {x:q[1] + (q[3] - q[1]) * t, y:q[2] + (q[4] - q[2]) * t}; }} : null; }
  /* Umrissstuecke zur Lichtseite. Der Rand wird im Bild der Figur gesucht: erst hinter der dunklen Kontur beginnt das Material; seine Farbe und seine Dicke
     (bis zur naechsten dunklen Linie) bestimmen Farbe, Breite und Staerke. Rueckgabe: [Elementnummer, d, Breite, Staerke, [r,g,b], Dicke in Bildpunkten] */
  /* 26.12. (Nutzer: Biom-Bildschirm hakt am Anfang): die Suche hielt das Spiel je Figur bis 200 ms an. Ausserhalb des Kampfs in Haeppchen von 4 ms (rimS), im Kampf am Stueck (rim); gleiches Ergebnis */
  function rim(g, dx, dy, q){ const it = rimG(g, dx, dy, q); let r; do r = it.next(); while(!r.done); return r.value; }
  async function rimS(g, dx, dy, q){ const it = rimG(g, dx, dy, q); let r, t = performance.now(); for(;;){ r = it.next(); if(r.done) return r.value; if(performance.now() - t > 4){ await new Promise(z => setTimeout(z, 12)); t = performance.now(); } } }
  function* rimG(g, dx, dy, q){
    const dk = Math.round(Math.atan2(dy, dx) / (Math.PI / 8)) + ''; if(g.rims.has(dk)) return g.rims.get(dk);
    const A = +dk * Math.PI / 8, lx = Math.cos(A), ly = Math.sin(A), {al, w, h, K} = g, ix = (x, y) => { x = Math.round(x); y = Math.round(y); return x < 0 || y < 0 || x >= w || y >= h ? -1 : y * w + x; }, at = (x, y) => { const i = ix(x, y); return i < 0 ? 0 : al[i]; }, seen = new Uint8Array(w * h), out = [], root = lab(); root.innerHTML = ''; root.appendChild(g.c);
    const D = g.cc._x.getImageData(0, 0, w, h).data, mat = (x, y) => { const i = ix(x, y); return i >= 0 && al[i] > 150 && D[i * 4] * .3 + D[i * 4 + 1] * .59 + D[i * 4 + 2] * .11 > 34; };
    const px = K / q, BW = 1.9 * px, TH = 13 * px;   // Rasterpunkte je Bildschirmpunkt, groesste Breite, ab hier zaehlt ein Teil als dick
    for(let n = g.shapes.length - 1; n >= 0; n--){ const e = g.shapes[n]; let len, m; if(n < g.shapes.length - 1){ yield; if(g.c.parentNode !== root){ root.innerHTML = ''; root.appendChild(g.c); } } const wk = walk(e); try { len = wk ? wk.len : e.getTotalLength(); m = e.getCTM(); } catch(x){ continue; } if(!m || !(len > 0)) continue; const sc = Math.hypot(m.a, m.b) || 1; if(len * sc < 9 * px) continue;
      const st = e.getAttribute('stroke'), sw = st && st !== 'none' ? (parseFloat(e.getAttribute('stroke-width') || (e.parentNode.getAttribute && e.parentNode.getAttribute('stroke-width')) || 1) * sc) : 0, N = Math.min(420, Math.max(6, Math.round(len * sc / (1.9 * px)))), P = [];
      for(let i = 0; i <= N; i++){ const p = wk ? wk.at(len * i / N) : e.getPointAtLength(len * i / N); P.push([p.x * m.a + p.y * m.c + m.e, p.x * m.b + p.y * m.d + m.f]); }
      const inv = m.inverse(); let run = [], mark = [], dup = 0; const f = v => +v.toFixed(2);
      const flush = () => { const c = run.length; if(c > 6 && dup < c * .5){ let sum = 0, tw = 0, C = [0, 0, 0]; for(const r of run){ sum += r[2]; tw += r[3]; for(let k = 0; k < 3; k++) C[k] += r[4 + k]; } tw /= c; C = C.map(v => v / c); const W0 = Math.min(BW, tw * .24), bld2 = (w5) => { const L = run.map(r => { const o = r[7] + w5, X = r[0] - r[8] * o, Y = r[1] - r[9] * o; return [X * inv.a + Y * inv.c + inv.e, X * inv.b + Y * inv.d + inv.f]; });
          let K2 = L; if(L.length > 6){ const keep = [L[0]]; let a = L[0], j = 1; for(let i = 2; i < L.length; i++){ const b = L[i], vx = b[0] - a[0], vy = b[1] - a[1], vl = Math.hypot(vx, vy) || 1; let bad = false; for(let q = j; q < i; q++) if(Math.abs((L[q][0] - a[0]) * vy - (L[q][1] - a[1]) * vx) / vl > .3 * px / sc){ bad = true; break; } if(bad || i - j > 6){ a = L[i - 1]; keep.push(a); j = i; } } keep.push(L[L.length - 1]); K2 = keep; }
          let d = `M${f(K2[0][0])} ${f(K2[0][1])}`; for(let i = 1; i < K2.length - 1; i++) d += `Q${f(K2[i][0])} ${f(K2[i][1])} ${f((K2[i][0] + K2[i + 1][0]) / 2)} ${f((K2[i][1] + K2[i + 1][1]) / 2)}`; d += `L${f(K2[K2.length - 1][0])} ${f(K2[K2.length - 1][1])}`; return d; }, d = bld2(W0 * .55), d2 = tw > 7 * px ? bld2(Math.min(W0 * 1.75, tw * .3)) : '';
          const thin = Math.max(0, Math.min(1, (tw / px - 2) / 11)); out.push([e._p, d, W0 / sc, Math.min(1, .5 + sum / c * .6) * (.3 + .7 * thin), C, tw / px, c, d2]); for(const k of mark) if(k >= 0 && k < seen.length) seen[k] = 1; }
        run = []; mark = []; dup = 0; };
      let lastT = 0;
      for(let i = 0; i <= N; i++){ const a = P[Math.max(0, i - 1)], b = P[Math.min(N, i + 1)], tx = b[0] - a[0], ty = b[1] - a[1], tl = Math.hypot(tx, ty); if(!tl){ flush(); continue; } let nx = ty / tl, ny = -tx / tl; const p = P[i], o = sw / 2 + 1.5 * px;
        let ou = at(p[0] + nx * o, p[1] + ny * o), iu = at(p[0] - nx * o, p[1] - ny * o); if(ou > iu){ nx = -nx; ny = -ny; [ou, iu] = [iu, ou]; } const nl = nx * lx + ny * ly; if(ou > 70 || iu < 150 || nl < .22){ flush(); continue; }
        /* nach innen: Ende der Kontur, dann Dicke des Materials */
        let s = -sw / 2, e0 = sw / 2 + 2.6 * px; while(s < e0 && !mat(p[0] - nx * s, p[1] - ny * s)) s += .5; if(s >= e0){ flush(); continue; } let t = s + 1; while(t < s + TH && mat(p[0] - nx * t, p[1] - ny * t)) t += .7; const T = t - s; if(T < 1.6 * px){ flush(); continue; }
        if(run.length && (T > lastT * 1.9 + 2 * px || T < lastT * .52 - px)) flush(); lastT = run.length ? lastT * .7 + T * .3 : T;
        const j = ix(p[0] - nx * (s + Math.min(T * .4, 1.6 * px)), p[1] - ny * (s + Math.min(T * .4, 1.6 * px))) * 4, cx = p[0] - nx * s, cy = p[1] - ny * s, ci = Math.round(cy / 2) * 2 * w + Math.round(cx / 2) * 2; if(seen[ci]) dup++; mark.push(ci); run.push([p[0], p[1], nl, T, D[j], D[j + 1], D[j + 2], s, nx, ny]); }
      flush(); }
    root.innerHTML = ''; const M = new Map(); for(const o of out){ const k = o[0] + '|' + Math.round(o[3] * 3) + '|' + Math.round(o[2] * 2) + '|' + o[4].map(v => v >> 5), m = M.get(k); if(m){ m[1] += o[1]; m[6] += o[6]; m[7] += o[7]; } else M.set(k, o); }   // Stuecke derselben Form: ein Pfad
    const res = [...M.values()].sort((a, b) => b[6] * b[3] - a[6] * a[3]).slice(0, 14); g.rims.set(dk, res); return res;
  }
  /* Material im Licht: eigene Farbe kraeftig aufhellen, nur wenig Lichtfarbe dazu (nie die Lichtfarbe selbst: sonst verschwinden Holz und Metall) */
  const litSat = (m, l, k) => { const y = m[0] * .3 + m[1] * .59 + m[2] * .11, g = Math.min(1 + 1.1 * k, 235 / Math.max(60, Math.max(...m))); return '#' + m.map((v, i) => Math.round(Math.max(0, Math.min(255, (y + (v - y) * 1.12) * g + l[i] * k * (.2 + .16 * (1 - y / 255))))).toString(16).padStart(2, '0')).join(''); };
  function shadowURL(g, tint){ if(g.sh.has(tint)) return g.sh.get(tint); const z = .6, c = cv(g.w * z, g.h * z), x = c._x, fy = (g.foot + 1) * z; x.filter = 'blur(1.6px)'; x.drawImage(g.cc, 0, 0, c.width, c.height); x.filter = 'none'; x.globalCompositeOperation = 'source-in'; const gr = x.createLinearGradient(0, fy, 0, fy - 150 * g.K * z); gr.addColorStop(0, `rgba(${tint},1)`); gr.addColorStop(.45, `rgba(${tint},.86)`); gr.addColorStop(1, `rgba(${tint},.5)`); x.fillStyle = gr; x.fillRect(0, 0, c.width, c.height); x.globalCompositeOperation = 'destination-out'; x.fillStyle = '#000'; x.fillRect(0, fy + 1, c.width, c.height); const u = c.toDataURL(); g.sh.set(tint, u); if(g.sh.size > 5) g.sh.delete(g.sh.keys().next().value); return u; }
  /* staerkstes Licht und naechstes Feuer fuer einen Punkt */
  function lightAt(x, y){ const L = []; const sc = scene; for(const s of sc.L){ if(s.off || (s.mv && s.t !== 'wisp')) continue; const k = KIND[s.t], d = Math.hypot(s.x - x, s.y - y), w = (k.wk ? k.w * Math.max(s.w, s.h) : k.w) / (k.r0 ? 1 + (d / k.r0) ** 2 : 1); if(sc.dark && !k.r0) continue; L.push({x:s.x, y:s.y, c:k.rim || (/sun/.test(s.t) ? mix(colOf(s), .36) : colOf(s)), e:w, loc:!!k.r0, fl:k.fl, t:s.t}); }
    if(sc.sky && !sc.dark) L.push({x:sc.sky.x, y:sc.sky.y, c:sc.sky.c, e:sc.sky.w, t:'sky'}); L.sort((a, b) => b.e - a.e); const key = L[0] || null, two = key && L.find(l => l !== key && l.loc && l.e > .13 && Math.abs(Math.atan2(l.y - y, l.x - x) - Math.atan2(key.y - y, key.x - x)) > .5) || null; return {key, two}; }
  const strip = svg => { svg.querySelectorAll('.lt-r').forEach(e => e.remove()); };
  const sgn = el => { let s = 1; for(let e = el; e && e.id !== 'arena'; e = e.parentElement){ const t = getComputedStyle(e).transform; if(t && t !== 'none'){ const m = new DOMMatrix(t); if(m.a < 0) s = -s; } } return s; };
  /* Licht auf der ganzen Figur: jede groessere Form bekommt eine Kopie mit einem Verlauf ueber die FIGUR (Lichtseite in Lichtfarbe, Gegenseite leicht dunkel).
     Die Kopie steht direkt hinter der Form, wandert also mit Arm und Bein mit; ihre Kontur wird obenauf unveraendert wiederholt. */
  const FACE = {n:12, light:.82, shade:.23}; let nFace = 0;
  /* Farbe einer Fuellung als [r,g,b]; Verlaeufe gemittelt; null bei durchscheinenden (Schein, Aura) */
  function fillOf(f, svg){ const n = v => { const q = (v.match(/[\d.]+/g) || []).map(Number); return q.length < 3 || q[3] < .95 ? null : q.slice(0, 3); }; if(!/^url/.test(f)) return n(f);
    const id = (f.match(/#([^"')]+)/) || [])[1]; let G = id && document.getElementById(id), k = 0; while(G && !G.querySelector('stop') && k++ < 3){ const h = G.getAttribute('href') || G.getAttribute('xlink:href'); G = h ? document.getElementById(h.slice(1)) : null; } if(!G) return null;
    const S2 = [...G.querySelectorAll('stop')].map(e => { const c = getComputedStyle(e); return +c.stopOpacity < .95 ? null : n(c.stopColor); }); return !S2.length || S2.includes(null) ? null : [0, 1, 2].map(i => S2.reduce((a, c) => a + c[i], 0) / S2.length); }
  function faces(g, svg, order, lx, ly, c, e, cls){ const root = svg.getScreenCTM(); if(!root) return; const inv = root.inverse(), L = []; let lo = 1e9, hi = -1e9;
    for(const s of g.shapes){ const t = order[s._p]; if(!t || !t.parentNode || t.childElementCount || !/^(path|ellipse|circle|rect|polygon)$/.test(t.tagName)) continue; const cs = getComputedStyle(t); if(cs.fill === 'none' || +cs.opacity < 1 || +cs.fillOpacity < .9 || +cs.strokeOpacity < 1 || cs.animationName !== 'none' || cs.display === 'none') continue;
      let b, m; try { b = t.getBBox(); m = inv.multiply(t.getScreenCTM()); } catch(x){ continue; } const col = fillOf(cs.fill, svg); if(!col) continue; const A = b.width * b.height * Math.abs(m.a * m.d - m.b * m.c); if(!(A > 0)) continue;
      const P = [[b.x, b.y], [b.x + b.width, b.y], [b.x, b.y + b.height], [b.x + b.width, b.y + b.height]].map(([x, y]) => (m.a * x + m.c * y + m.e) * lx + (m.b * x + m.d * y + m.f) * ly); L.push({t, m, A, col, a:Math.min(...P), z:Math.max(...P)}); }
    L.sort((a, b) => b.A - a.A); const top = L.slice(0, FACE.n).filter(o => o.A > 60); for(const o of top){ lo = Math.min(lo, o.a); hi = Math.max(hi, o.z); } if(!(hi > lo)) return;
    const vb = svg.viewBox.baseVal, qx = vb.x + vb.width / 2, qy = vb.y + vb.height / 2, q0 = qx * lx + qy * ly, f = v => v.toFixed(1), tone = `rgb(${scene.tone.sh})`;
    const lc = rgb(c), stops = col => { const E = FACE.light * e * Math.min(1, .42 + (col[0] * .3 + col[1] * .59 + col[2] * .11) / 190), k = `rgb(${col.map((v, i) => Math.round(Math.min(255, v * 1.22 + lc[i] * .3)))})`; return [[0, k, E], [.3, k, E * .55], [.58, k, 0], [.59, tone, 0], [1, tone, FACE.shade]].map(([p, k, a]) => `<stop class="lt-r" offset="${p}" stop-color="${k}" stop-opacity="${a.toFixed(3)}"/>`).join(''); };
    for(const {t, m, col} of top){ const n = m.inverse(), at = v => { const x = qx + lx * (v - q0), y = qy + ly * (v - q0); return [n.a * x + n.c * y + n.e, n.b * x + n.d * y + n.f]; }, [x1, y1] = at(hi), [x2, y2] = at(lo), G = document.createElementNS(NS, 'linearGradient'), q = document.createElementNS(NS, t.tagName), id = 'ltf' + ++nFace;
      G.setAttribute('class', 'lt-r'); G.id = id; for(const [k, v] of [['gradientUnits', 'userSpaceOnUse'], ['x1', f(x1)], ['y1', f(y1)], ['x2', f(x2)], ['y2', f(y2)]]) G.setAttribute(k, v); G.innerHTML = stops(col);
      q.setAttribute('class', 'lt-r fi ' + cls); for(const a of t.attributes) if(!/^(class|id|style|fill|filter)$|^data-/.test(a.name)) q.setAttribute(a.name, a.value); if(t.style.transform) q.style.transform = t.style.transform; q.style.fill = `url(#${id})`; t.after(G, q); } }
  let busyU = false, again = 0;
  /* Blendet gerade der Biom-Bildschirm ein? Er verdeckt das Spielfeld ganz, Licht und Figuren dahinter warten so lange */
  const auftritt = () => !!(window.biAuftritt && biAuftritt());
  const ortOf = el => { const p = el.parentElement || el, q = p.style; return [el.offsetLeft, el.offsetTop, el.offsetWidth, p.offsetLeft, p.offsetWidth, q.scale, el.classList.contains('flyer')].join('|'); };
  async function units(force){
    if(busyU){ again = Math.max(again, force === true ? 3 : force ? 2 : 1); return; } if(!root || !scene) return; busyU = true; const my = tok;
    try { for(const el of document.querySelectorAll('#arena .unit')){ while(my === tok && auftritt()) await new Promise(r => setTimeout(r, 100)); if(my !== tok) break; const sp = el.querySelector('.sprite'), svg = sp && sp.querySelector(':scope > svg'); if(!svg) continue;
        const dead = el.classList.contains('dead') || !!el.dataset.death; const ort = ortOf(el); if((!force || (force === 'ort' && svg._lto === ort)) && svg._lt === tok && svg._ltn === svg.childElementCount && svg._ltd === dead) continue;
        const hr = svg.dataset.hr || (svg.classList.contains('hr-fig') && [...svg.classList].join('_')); const raw = hr ? 'hr' + hr + skinTag(hr) + svg.querySelectorAll('*:not(.lt-r)').length : svg.innerHTML.replace(/<linearGradient class="lt-r[\s\S]*?<\/linearGradient>|<\w+ class="lt-r[^>]*>(<\/\w+>)?/g, ''), key = hash(raw.replace(/_[a-z]*\d+_?(q\d+)?/g, '')) + '_' + raw.length % 97 + (el.dataset.art || '');
        const stale = () => my !== tok || !svg.isConnected;
        try { await figUnit(el, sp, svg, key, dead, stale); } catch(e){ if(window.LTDEBUG) console.warn('lightfx', e); }
        if(stale()) continue; svg._lt = tok; svg._lto = ort; svg._ltn = svg.childElementCount; svg._ltd = dead; await new Promise(r => setTimeout(r, 0)); } }
    finally { busyU = false; if(again){ const f = again > 2 || (again > 1 && 'ort'); again = 0; units(f); } }
  }
  async function figUnit(el, sp, svg, key, dead, stale){
    const old = el.querySelectorAll('.lt-sh'); if(dead){ strip(svg); old.forEach(o => { o.style.opacity = 0; setTimeout(() => o.remove(), 1300); }); return; }
    const g = await figure(svg, key); if(!g || stale()) return; const F = frame(), r = svg.getBoundingClientRect(); if(!r.width) return; const cx = F.x((r.left + r.right) / 2), cy = F.y(r.top + r.height * .45), q = r.width / F.k / svg.viewBox.baseVal.width, li = el._li || lightAt(cx, cy), sg = sgn(svg), order = [...svg.querySelectorAll('*')].filter(e => !e.classList.contains('lt-r'));
    const dir = l => { let vx = l.x - cx, vy = l.y - cy; if(!l.loc){ const m = Math.abs(vy) * .95; if(Math.abs(vx) < m) vx = (vx < 0 ? -1 : 1) * m; vy *= .75; } const d = Math.hypot(vx, vy) || 1; return [vx / d * sg, vy / d]; };
    if((el._li || !inFight()) && lvl() > 1) for(const l of [0, li.key, li.two]){ if(l) await rimS(g, ...dir(l), q); await new Promise(z => setTimeout(z, 16)); if(stale()) return; }   // Hauptmenue: in Haeppchen vorrechnen (rim merkt sich das Ergebnis)
    strip(svg); const put = (l, cls, a) => { let nw = 0; const [ux, uy] = dir(l); const LC = rgb(l.c), ST = [.5, .26, .55]; /* Deckung schmal / weich, Aufhellung */ for(const [i, dd, w, s, C, T, , d2] of rim(g, ux, uy, q).slice(0, l === li.key ? 11 : 5)){ const t = order[i]; if(!t || !t.parentNode) continue;
      const mk = (D, sw, o, col, wd) => { const p = document.createElementNS(NS, 'path'); p.setAttribute('class', 'lt-r ' + cls + (wd ? ' w' : '') + (l.fl ? ' fl lt-kf' : '')); /* lt-kf: eigene Klasse, sonst rechnet jedes Flackern alle Randlichter neu */ p.setAttribute('d', D); const tf = t.getAttribute('transform'); if(tf) p.setAttribute('transform', tf); if(t.style.transform) p.style.transform = t.style.transform; p.setAttribute('stroke', col); p.setAttribute('stroke-width', sw.toFixed(2)); p.style.setProperty('--o', o.toFixed(2)); return p; };
      t.after(...(d2 && nw++ < 6 && l === li.key ? [mk(d2, w * 2.5, a * s * ST[1], litSat(C, LC, .55), 1)] : []), mk(dd, w, a * s * ST[0], litSat(C, LC, ST[2]))); } };
    if(lvl() > 1 && li.two) put(li.two, 'f s', Math.min(1, .55 + li.two.e * .8)); if(lvl() > 1 && li.key) put(li.key, li.key.loc ? 'f' : 'k', Math.min(1, .72 + li.key.e * .4));
    if(lvl() > 1 && li.key){ const l = li.key, [ux, uy] = dir(l); faces(g, svg, order, ux, uy, l.c, Math.min(1, .7 + l.e * .4), l.loc ? 'f' : 'k'); }
    old.forEach(o => o.remove()); if(!li.key) return;
    /* Schatten: Fusspunkt, vom Licht weg nach vorn gekippt; tiefes Licht = laenger */
    const fly = el.classList.contains('flyer') && el.querySelector('.fly-gr'), l = li.key, fy = cy + r.height / F.k * .5, dy = Math.max(60, fy - l.y), len = (Math.max(.36, Math.min(.56, .74 - dy / 1000)) + (scene.tone.len || 0)) * (fly ? .7 : 1), sk0 = (cx - l.x) / dy * 1.15, sk = (sk0 < 0 ? -1 : 1) * Math.max(.6, Math.min(1.2 + (scene.tone.len || 0), Math.abs(sk0))) * sgn(sp), s = document.createElement('i');
    const sw = svg.clientWidth || r.width / F.k, z = sw / svg.viewBox.baseVal.width, bw = g.bx.w * z, bh = g.bx.h * z, fX = g.fx / g.K * z, fY = g.foot / g.K * z, wrapW = (fly || sp).clientWidth, x0 = (wrapW - sw) / 2 + (g.bx.x - svg.viewBox.baseVal.x) * z, y0 = fly ? -fY - 3 : (g.bx.y - svg.viewBox.baseVal.y) * z;   // Masse im Layout des Sprites, ohne die Verkleinerung der hinteren Reihe
    s.className = 'lt-sh ' + (l.loc ? 'f' : 'k'); s.style.cssText = `left:${x0.toFixed(1)}px;top:${y0.toFixed(1)}px;width:${bw.toFixed(1)}px;height:${bh.toFixed(1)}px;right:auto;bottom:auto;background:url(${shadowURL(g, scene.tone.sh)}) 0 0/100% 100% no-repeat;transform-origin:${fX.toFixed(1)}px ${(fY - 2).toFixed(1)}px;transform:matrix(1,0,${(-sk).toFixed(3)},${(-len).toFixed(3)},0,0);opacity:${(scene.tone.a * Math.min(1, .55 + l.e * .5) * (fly ? .7 : 1)).toFixed(2)}`; (fly || sp).appendChild(s);
  }

  /* ---------- Kampf: Feuer, Blitz, Heilig ---------- */
  const FL = {fire:['#ff8a34', .34, 620], bolt:['#fff0a0', .36, 460], holy:['#ffe7a0', .32, 760]}; let lastFl = -1e9;
  function flash(kind, t){ const f = FL[kind], n = performance.now(); if(!f || !root || document.hidden || !+OPT.flash || n - lastFl < 750) return false; lastFl = n; const F = frame(), a = $1('#arena'), e = t && t.el || $1('#enemySide'), sp = e.querySelector && e.querySelector('.sprite') || e, r = sp.getBoundingClientRect(); if(!r.width) return false; const c = calm(), i = document.createElement('i'); i.className = 'lt-fl';
    i.style.left = F.x((r.left + r.right) / 2) + 'px'; i.style.top = F.y(r.top + r.height * .55) + 'px'; i.style.background = `radial-gradient(closest-side,${rgba(f[0], .85)},${rgba(f[0], .34)} 34%,${rgba(f[0], .1)} 66%,transparent)`; root.appendChild(i);
    const pk = f[1] * (lvl() > 1 ? 1.25 : 1) * (c ? .5 : 1), an = i.animate(c ? [{opacity:0}, {opacity:pk, offset:.4}, {opacity:0}] : [{opacity:0, transform:'scale(.7)'}, {opacity:pk, transform:'scale(.95)', offset:.16}, {opacity:pk * .55, offset:.45}, {opacity:0, transform:'scale(1.12)'}], {duration:f[2] * (c ? 1.8 : 1), easing:'ease-out'}); an.onfinish = an.oncancel = () => i.remove(); setTimeout(() => i.remove(), 2500);
    if(!c && lvl() > 1){ if(!flash.r){ const q = document.createElement('style'); q.textContent = '#arena.lt-hit .lt-r:not(.fi){transition:none}'; document.head.append(q); flash.r = q.sheet.cssRules[0]; } if(flash.f !== f[0]) flash.r.style.stroke = flash.f = f[0]; a.classList.add('lt-hit'); clearTimeout(flash.t); flash.t = setTimeout(() => a.classList.remove('lt-hit'), Math.min(420, f[2] * .6)); } return true; }
  /* Namen, die nur so klingen (Schuesse, Schnaps, flinke Finger, Blut- und Fadensturm ...) */
  const NOFL = /^(rapid|return|suppressing|cross|shots) ?fire|^fire (escape|discipline)|firewater|liquor|^light (fingers|feet|show)|spotlight|melanchol|blood ?storm|thread ?storm|sandstorm|storm of glyphs|stormwall|stormcoat|storm rhythm|calm before|crystal storm|holy chains|lightning speed/i;
  const kindOf = c => { try { const d = CARDS[c.key || c] || {}, n = d.name || '', g = (c.gems || []).map(q => q && (q.type || q.t || q)).join(' '); if(NOFL.test(n)) return null; if(d.el === 'fire' || (d.type === 'attack' && d.burn)) return 'fire'; if(d.el === 'lightning' || d.el === 'bolt' || /lightning|thunder|\bstorm|(sand|perfect ?)storm/i.test(n)) return 'bolt'; if(/\bfire|flame|\bember|infern|blaz|meteor|magma|cinder/i.test(n)) return 'fire'; if(/\b(holy|divine|smite|radian|sacred|bless|dawn|sunlight|halo|heaven|judg|light\b|starlight)/i.test(n)) return 'holy'; if(/lightning/i.test(g) && d.type === 'attack') return 'bolt'; } catch(e){} return null; };
  /* erst im Moment des Treffers leuchten: angezeigtes Leben des Ziels beobachten (nur lesend); voll geblockt = kurz nach der Verrechnung. Ohne Angriff gleich nach dem Ausspielen */
  function atHit(k, t, atk){ if(!atk){ setTimeout(() => { try { flash(k, t); } catch(e){} }, 260 / (OPT.speed || 1)); return; }
    const L = t ? [t] : S.enemies.slice(), hp = e => { const q = e.el && e.el.querySelector('.hptext'); return q ? q.textContent : ''; }, lo = e => (e.hp || 0) + '|' + (e.block || 0), b = L.map(e => [hp(e), lo(e)]), t0 = performance.now(); let tl = 0;
    const go = () => { try { const n = performance.now(), i = L.findIndex((e, j) => hp(e) !== b[j][0]); if(!tl && L.some((e, j) => lo(e) !== b[j][1])) tl = n; if(i >= 0 || (tl && n - tl > 900 / (OPT.speed || 1))){ flash(k, L[Math.max(0, i)]); return; } if(n - t0 < 2600) setTimeout(go, 50); } catch(e){} }; setTimeout(go, 50); }
  { const _pc = playCard; playCard = function(h, i, target){ try { if(root && !PREVIEW && !FASTFWD && h && h.hand && h.hand[i]){ const k = kindOf(h.hand[i]); if(k){ const t = target && target.el ? target : (CARDS[h.hand[i].key] || {}).type === 'attack' ? null : h; atHit(k, t, (CARDS[h.hand[i].key] || {}).type === 'attack'); } } } catch(e){} return _pc.apply(this, arguments); }; }

  /* ---------- Steuerung: Beobachter statt Schleifen ---------- */
  let pend = 0, pu = 0, sig = '';
  const later = (ms = 60) => { clearTimeout(pend); pend = setTimeout(() => { pend = 0; if(auftritt()) return later(120); build(); }, ms); };
  /* Kurzlebige Effektteile (Kartenanimation, Schwebetext, Licht) aendern weder Figur noch Stelle */
  const FXC = ['lt-r', 'lt-sh', 'ca-l', 'ca-in', 'ca-rim', 'ax', 'float', 'slash'], FXN = m => { const A = [...m.addedNodes, ...m.removedNodes]; return A.length > 0 && A.every(n => n.classList && FXC.some(c => n.classList.contains(c))); };
  const unitsSoon = () => { if(!pu && root) pu = setTimeout(() => { pu = 0; if(root) root.classList.toggle('rest', !inFight()); units(false); }, 90); };
  const sigOf = () => { const w = wall(); return w ? [w.dataset.biome, w.dataset.bgvar, w.dataset.kst, w.childElementCount ? w.firstElementChild._ltId || (w.firstElementChild._ltId = ++sigN) : 0].join('|') : ''; }; let sigN = 0;
  const check = () => { const s = sigOf(); if(s === sig) return; const k0 = sig.split('|')[2], ks = wall().dataset.kst; sig = s; if(!lvl()) return; later(ks !== k0 && ks ? 350 : 40); };
  function init(){ const w = wall(), a = $1('#arena'); if(!w || !a) return; new MutationObserver(check).observe(w, {childList:true, attributes:true, attributeFilter:['data-biome', 'data-bgvar', 'data-kst']});
    new MutationObserver(ms => { if(root) for(const m of ms){ if(m.type === 'attributes'){ if(m.target.classList.contains('unit') && m.target.classList.contains('dead') !== !!m.target._ltDead){ m.target._ltDead = !m.target._ltDead; unitsSoon(); } continue; } const t = m.target; if(FXN(m)) continue; if(t.classList && (t.classList.contains('sprite') || t.id === 'enemySide' || t.id === 'playerSide' || t.tagName === 'svg')){ if([...m.addedNodes].every(n => n.classList && (n.classList.contains('lt-r') || n.classList.contains('lt-sh'))) && m.addedNodes.length) continue; if(t.id) placeSoon(); if(t.id === 'enemySide') setTimeout(sonneNach, 340); unitsSoon(); return; } } }).observe(a, {childList:true, subtree:true, attributes:true, attributeFilter:['class']});
    let rz = 0; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if(lvl()) build(); }, 220); }); document.addEventListener('visibilitychange', () => { if(root) root.classList.toggle('rest', document.hidden || !inFight()); });
    row(); sig = sigOf(); if(lvl()) later(0); setInterval(tick, 2500); }
  /* Figuren rutschen nach (Tod, Beschwoerung): Licht neu ausrichten, wenn die Aufstellung ruht */
  /* Aufstellung neu: nur Einheiten neu beleuchten, die wirklich anders stehen (Stelle, Breite, Verkleinerung der Seite) */
  let pl = 0; const placeSoon = () => { clearTimeout(pl); pl = setTimeout(() => { if(root) units('ort'); }, 900); };
  /* Khepri traegt die Sonne: steht sie woanders als beim letzten Aufbau (Platzwechsel, Aufstellung), das Licht neu aufbauen, sobald die Bewegung ruht (26.12.) */
  let kw = 0; const sonne = () => { const m0 = scene && scene.main; if(!root || !m0 || m0.t !== 'ksun' || pend || bld) return null; const e = m0.el.isConnected ? m0.el : document.querySelector('#enemySide .unit:not(.dead) .sprite > svg [data-lt="ksun"]'), m = e && e.getScreenCTM(), F = frame(); return m ? [F.x(m.e), F.y(m.f)] : null; };
  const sonneNach = () => { clearTimeout(kw); let p = sonne(), n = 0; if(!p || Math.hypot(p[0] - scene.main.x, p[1] - scene.main.y) < 14) return; const f = () => { const q = sonne(); if(!q || Math.hypot(q[0] - scene.main.x, q[1] - scene.main.y) < 14) return; n = Math.hypot(q[0] - p[0], q[1] - p[1]) < 4 ? n + 1 : 0; p = q; if(n > 1) later(0); else kw = setTimeout(f, 130); }; kw = setTimeout(f, 130); };
  /* ---------- Bildrate: dauerhaft unter 45 -> Schimmer, Staub, Flackern weich ausblenden (Einstellung bleibt) ---------- */
  let low = 0, eco = false, mon = 0, gut = 0, aus = 0;
  const goEco = () => { eco = true; if(root){ root.classList.add('eco'); setTimeout(() => { if(root && eco) root.classList.add('eco2'); }, 2200); } };
  const ecoApply = () => { if(root && eco) root.classList.add('eco', 'eco2'); };
  function tick(){ if(!root || document.hidden) return; sonneNach(); const r = !inFight(); if(root.classList.contains('rest') !== r) root.classList.toggle('rest', r); if(r || lvl() < 2 || eco || mon || api.noEco) return; if(gut > 3 && ++aus % 4) return;   /* laeuft es fluessig, nur noch alle 10 s messen: das Messen selbst fordert 0,9 s lang jedes Bild an */ mon = 1; const t0 = performance.now(); let n = 0; const f = t => { n++; if(performance.now() - t0 < 450) return requestAnimationFrame(f); mon = 0; const fps = n / ((performance.now() - t0) / 1000); api.fps = Math.round(fps); low = fps < 45 && !document.hidden ? low + 1 : 0; gut = low ? 0 : gut + 1; if(low >= 4)goEco(); }; requestAnimationFrame(f); }
  /* ---------- Einstellung ---------- */
  function row(){ const ref = document.getElementById('optFlash'), at = ref && ref.closest('.orow'); if(!at || document.getElementById('optLight')) return; const d = document.createElement('div'); d.className = 'orow'; d.innerHTML = `<span>${ref.closest('#mOpts') && at.querySelector('.tpl-oi') ? '<i class="tpl-oi"><svg width="16" height="16" viewBox="0 0 24 24"><g stroke="currentColor" stroke-width="2.2" stroke-linecap="round" fill="none"><circle cx="12" cy="12" r="4.4"/><path d="M12 2.5v2.6M12 18.9v2.6M2.5 12h2.6M18.9 12h2.6M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/></g></svg></i>' : ''}Light effects</span><div class="seg" id="optLight"><button data-v="0">Off</button><button data-v="1">Low</button><button data-v="2">High</button></div>`; at.after(d); d.querySelectorAll('button').forEach(b => b.addEventListener('click', () => set(+b.dataset.v))); mark(); }
  const mark = () => document.querySelectorAll('#optLight button').forEach(b => b.classList.toggle('on', +b.dataset.v === lvl()));
  function off(){ clear(); document.querySelectorAll('.lt-r,.lt-sh').forEach(e => e.remove()); document.querySelectorAll('#arena .sprite > svg').forEach(s => { delete s._lt; }); }
  function set(v){ OPT.light = v; try { localStorage.setItem('dc-options', JSON.stringify(OPT)); } catch(e){} mark(); eco = false; low = 0; off(); if(v) build(); try { SGL.syncAll(); } catch(e){} }
  /* ---------- Kontrolle ---------- */
  function debug(v){ if(dbg){ dbg.remove(); dbg = null; } if(!v) return; dbg = document.createElement('div'); dbg.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:99'; dbg.innerHTML = sources().filter(s => !s.off).map(s => { const q = Math.max(5, Math.min(16, Math.max(s.w, s.h) * .7)); return `<svg style="position:absolute;left:${s.x - 20}px;top:${s.y - 20}px;overflow:visible" width="40" height="40"><path d="M${20 - q} 20H${20 + q}M20 ${20 - q}V${20 + q}" stroke="#000" stroke-width="3.4"/><path d="M${20 - q} 20H${20 + q}M20 ${20 - q}V${20 + q}" stroke="#5dff3c" stroke-width="1.6"/></svg>`; }).join(''); stage().appendChild(dbg); return sources().filter(s => !s.off).length; }
  /* Hauptmenue (menurev.js): Licht auf den Titelhelden, Quellen kommen fertig mit; je Figur eine Pause, damit nichts stockt */
  async function menu(L, tone, ok){ const own = {tone}, old = scene; scene = own; try { for(const {el, key, li} of L){ const sp = el.querySelector('.sprite'), svg = sp && sp.querySelector(':scope > svg'); if(!svg) continue; await new Promise(r => setTimeout(r, 60)); if(scene !== own || !ok()) return; el._li = li;
    try { await figUnit(el, sp, svg, key, false, () => !ok() || scene !== own || !svg.isConnected); } catch(e){ if(window.LTDEBUG) console.warn('lightfx', e); } } } finally { if(scene === own) scene = old; } }
  const api = {menu, goEco, sources, build, units, flash, debug, set, kindOf, get scene(){ return scene; }, get eco(){ return eco; }, set eco(v){ eco = v; ecoApply(); }, get busy(){ return busyU || bld > 0 || !!pend || !!pu; }, stat:() => ({fig:figCache.size, ray:rayCache.size, nodes:root ? root.querySelectorAll('*').length : 0, rims:document.querySelectorAll('.lt-r').length, wide:document.querySelectorAll('.lt-r.w').length, forms:document.querySelectorAll('#arena .sprite>svg *').length, sh:document.querySelectorAll('.lt-sh').length})};
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  return api;
})();
window.LTFX = LTFX;
