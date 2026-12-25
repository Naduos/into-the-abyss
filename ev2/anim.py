# 28.11.: kleine Animationen (Aufwerten, Einsetzen, Belohnung, Gold, Raumwechsel, Buff-Level-up, Sieg/Niederlage, seltene Karten)
rep("let GX_FX_SLOW = 1;", "var GX_FX_SLOW = 1;")
rep("function gxAfter(){ const t = setInterval(() => { if(!busy()){ clearInterval(t); renderGemScreen(); } }, 60); }",
    "function gxAfter(){ const t = setInterval(() => { if(!busy()){ clearInterval(t); renderGemScreen(); if(gxSockPending){ const sp = gxSockPending; gxSockPending = null; gxSocketFx(sp); } } }, 60); }")
for i in range(2):
    pass
rep("    () => { gxHintDone(); dispatch({t:'socket', h:h.id, card:c.id, gem:g.id}); gxAfter(); });",
    "    () => { gxHintDone(); gxSockPending = {cid:c.id, n:c.gems.length, vals:[...makeCard(c).querySelectorAll('.cdesc b')].map(b => b.textContent), col:gemColor(g)}; dispatch({t:'socket', h:h.id, card:c.id, gem:g.id}); gxAfter(); });", 2)
# 02.12.: Warteschlange – Oberfläche nur einmal pro Klick neu aufbauen. Der Aufbau zu Beginn läuft erst vor dem nächsten Frame
# (und nur, wenn die Aktion dann noch läuft); der Aufbau nach der letzten Aktion entfällt, weil direkt danach der Schluss-Aufbau kommt.
rep("""  qRunning = true; const run = S.runId; refreshUI();
  let reflow = false;""", """  qRunning = true; const run = S.runId; requestAnimationFrame(() => { if(qRunning && S.runId === run) refreshUI(); });
  let reflow = false;""")
rep("""    S.waiting = false;
    refreshUI();
  }
  if(S.runId === run){ qRunning = false; refreshUI();""", """    S.waiting = false;
    if(Q.length || S.runId !== run) refreshUI();
  }
  if(S.runId === run){ qRunning = false; refreshUI();""")
# Statusleiste nur bei Änderung neu, dann Buff-Level-up hüpfen lassen
rep("  el.querySelector('.statuses').innerHTML = statusHTML(u);",
    "  sbRender(u, el);")
# Belohnung: Karte fliegt zum Stapel, seltene Karten mit Glanz
rep("    card.addEventListener('click', () => { hideOverlay(); dispatch({t:'pick', h:h.id, key}); });",
    "    card.addEventListener('click', () => { gxRewardFx(card, box); hideOverlay(); dispatch({t:'pick', h:h.id, key}); });\n    if(['epic', 'legendary'].includes(CARDS[key].rarity)) gxShine(card, idx, key);")
rep("  const box = $('#reward');\n  p.cards.forEach((key, idx) => {", "  const box = $('#reward');\n  gxCoinFx(h, p);\n  p.cards.forEach((key, idx) => {")
# Aufwerten am Lagerfeuer
rep("roomScreen.classList.remove('show'); dispatch({t:'campup', h:h.id, card:c.id}); });",
    "roomScreen.classList.remove('show'); const oldEl = makeCard(c); dispatch({t:'campup', h:h.id, card:c.id}); gxUpgradeFx(oldEl, () => { const nc = h.deck.find(x => x.id === c.id); return nc && nc.upgraded ? makeCard(nc) : null; }); });")
# Raumwechsel
rep("async function enterRoom(type){\n  S.room++;", "async function enterRoom(type){\n  gxRoomFx();\n  S.room++;")
rep("  el.innerHTML = h; el.dataset.tip =", "  const prevR = +(el.dataset.r || 0); el.dataset.r = r;\n  el.innerHTML = h; if(r === prevR + 1 && prevR > 0) gxPipFx(el); el.dataset.tip =")
# Niederlage / Sieg
rep("function defeat(){ if(PREVIEW) return;\n  S.phase = 'lost'; S.active = null; refreshUI();",
    "function defeat(){ if(PREVIEW) return;\n  S.phase = 'lost'; S.active = null; refreshUI();\n  if(!FASTFWD && !defeat._fx){ defeat._fx = 1; gxDefeatFx(); return setTimeout(() => { defeat(); defeat._fx = 0; }, 1900 * GX_FX_SLOW); }")
rep("${canRestart ? '<button id=\"ovBtn\">New Run</button>' : '<p class=\"keys\">Waiting for the host to start a new run…</p>'}`, canRestart ? restartRun : null, true);\n}",
    "${canRestart ? '<button id=\"ovBtn\">New Run</button>' : '<p class=\"keys\">Waiting for the host to start a new run…</p>'}`, canRestart ? restartRun : null, true);\n  gxWinFx();\n}")

JS = r"""
/* ---------- Kleine Animationen (28.11.) ---------- */
let gxSockPending = null;
const gxK = () => GX_FX_SLOW || 1;
const gxOff = () => FASTFWD || PREVIEW;
function gxLayer(cls, ms){ const d = document.createElement('div'); d.className = 'gxl ' + (cls || ''); document.body.appendChild(d); if(ms) setTimeout(() => d.remove(), ms); return d; }
/* 26.12. (Nutzer): Jede veraenderte Karte (Verwandeln, Upgrade, Foil) bleibt GX_HOLD ms stehen, ein Klick schliesst sofort. Die Flaeche faengt Klicks ab, damit darunter nichts ausgeloest wird.
   wait: ms bis zum Halt, go: weiter (genau einmal; Zeit oder Klick), y: Hoehe des Hinweises in Pixeln (0 = ohne) */
const GX_HOLD = 5000;
function gxHold(wait, go, y){
  document.querySelectorAll('.gx-hold').forEach(e => e.gxGo && e.gxGo());
  const d = document.createElement('div'), t0 = performance.now(); let done = false; d.className = 'gx-hold';
  if(y){ d.innerHTML = '<span>Click to continue</span>'; d.firstChild.style.cssText = `top:${Math.min(innerHeight - 34, y)}px;font-size:${Math.max(12, 15 * Math.min(innerWidth / 1280, innerHeight / 720))}px;animation-delay:${wait}ms`; }
  const fin = () => { if(done) return; done = true; clearInterval(iv); d.remove(); try { go(); } catch(e){ console.error('gxHold', e); } };
  d.gxGo = fin; d.onclick = e => { e.stopPropagation(); if(performance.now() - t0 >= wait) fin(); };
  const iv = setInterval(() => { const t = performance.now() - t0; if(t >= wait + GX_HOLD) fin(); }, 40);   // auch wenn das Event nach der Wahl gleich zur Karte wechselt
  document.body.appendChild(d); return d;
}
function gxClone(el, layer){                                         // Kopie eines Elements exakt an seiner Bildschirmposition
  const r = el.getBoundingClientRect(), box = document.createElement('div'); box.className = 'gxc';
  box.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`;
  const cl = el.cloneNode(true); cl.style.margin = '0'; cl.style.transform = 'none'; box.appendChild(cl); layer.appendChild(box);
  const sc = r.width / (cl.offsetWidth || r.width); cl.style.transform = `scale(${sc})`; cl.style.transformOrigin = '0 0';
  return {box, r};
}
function gxArc(x0, y0, x1, y1, lift, n = 12){ const pts = []; for(let i = 0; i <= n; i++){ const t = i / n; pts.push([x0 + (x1 - x0) * t, y0 + (y1 - y0) * t - lift * 4 * t * (1 - t), t]); } return pts; }
/* Seltene Karte: Glanz-Wisch beim Aufdecken */
function gxShine(card, idx, key){
  if(gxOff()) return;
  const k = gxK(), col = RARITY[CARDS[key].rarity].color;
  const w = document.createElement('i'); w.className = 'gx-wipe'; w.innerHTML = '<b></b>'; card.appendChild(w);
  const d = (350 + idx * 160) * k;
  w.firstChild.animate([{transform:'translateX(-130%) skewX(-18deg)'}, {transform:'translateX(260%) skewX(-18deg)'}], {duration:750 * k, delay:d, easing:'cubic-bezier(.4,0,.2,1)', fill:'both'});
  card.animate([{boxShadow:'0 0 0 0 transparent'}, {boxShadow:`0 0 0 3px ${col}, 0 0 34px ${col}`, offset:.4}, {boxShadow:'0 0 0 0 transparent'}], {duration:1100 * k, delay:d});
  setTimeout(() => w.remove(), d + 800 * k);
}
/* Belohnung gewählt: Karte fliegt im Bogen zum Stapel, die anderen verblassen */
function gxRewardFx(card, box){
  if(gxOff()) return;
  const k = gxK(), L = gxLayer('', 1100 * k);
  const tgtEl = [$('#drawPile'), $('#invBtn')].find(e => e && e.getBoundingClientRect().width > 0);
  const tr = tgtEl ? tgtEl.getBoundingClientRect() : {left:innerWidth - 120, top:innerHeight - 160, width:60, height:80};
  [...box.querySelectorAll('.card')].forEach(c => {
    const {box: b, r} = gxClone(c, L);
    if(c !== card){ b.animate([{opacity:1, transform:'none'}, {opacity:0, transform:'translateY(24px) scale(.94)'}], {duration:420 * k, easing:'ease-in', fill:'forwards'}); return; }
    const x1 = tr.left + tr.width / 2 - (r.left + r.width / 2), y1 = tr.top + tr.height / 2 - (r.top + r.height / 2);
    b.animate(gxArc(0, 0, x1, y1, 160).map(([x, y, t]) => ({transform:`translate(${x}px,${y}px) rotate(${t * 18}deg) scale(${1 - .78 * t})`, opacity:t > .9 ? 1 - (t - .9) * 10 : 1})),
      {duration:820 * k, easing:'cubic-bezier(.35,0,.25,1)', fill:'forwards'});
  });
  setTimeout(() => { if(tgtEl) tgtEl.animate([{transform:'scale(1)'}, {transform:'scale(1.15)', filter:'brightness(1.6)'}, {transform:'scale(1)'}], {duration:300 * k}); }, 800 * k);
}
/* Gold: Münzen springen hinter dem Victory-Fenster von den Gegnern hoch und fliegen zur Goldanzeige */
const GX_COINS = new Set();
function gxCoinFx(h, p){
  if(gxOff() || !p.gold || !mine(h.id)) return;
  const key = S.runId + ':' + S.fight + ':' + h.id; if(GX_COINS.has(key)) return; GX_COINS.add(key);
  const ov = $('#overlay'); if(!ov) return;
  const k = gxK(), z = stageScale(), sr = $('#stage').getBoundingClientRect(), P = (x, y) => [(x - sr.left) / z, (y - sr.top) / z];
  const L = document.createElement('div'); L.className = 'gx-coinlayer'; ov.insertBefore(L, ov.firstChild); setTimeout(() => L.remove(), 2200 * k);
  const tEl = $('#hudGold').offsetWidth ? $('#hudGold') : $('#invBtn'), tr = tEl.getBoundingClientRect(), [tx, ty] = P(tr.left + 12, tr.top + tr.height / 2);
  const srcs = [...document.querySelectorAll('#enemySide .unit')].map(e => e.getBoundingClientRect()).filter(r => r.width > 0);
  const n = Math.min(12, 5 + Math.round(p.gold / 10));
  for(let i = 0; i < n; i++){
    const s = srcs.length ? srcs[i % srcs.length] : {left:sr.left + sr.width * .62, top:sr.top + sr.height * .35, width:sr.width * .25, height:sr.height * .25};
    const [x0, y0] = P(s.left + s.width * (.25 + Math.random() * .5), s.top + s.height * (.45 + Math.random() * .3));
    const xm = x0 + (Math.random() - .5) * 110, ym = y0 + 18 + Math.random() * 20;
    const c = document.createElement('i'); c.className = 'gx-coin'; c.innerHTML = coinIcon; L.appendChild(c);
    const hop = gxArc(x0, y0, xm, ym, 90 + Math.random() * 50, 6), fly = gxArc(xm, ym, tx, ty, 160 + Math.random() * 60, 10);
    const fr = [{transform:`translate(${x0}px,${y0}px) scale(.4)`, opacity:0, offset:0}];
    hop.forEach(([x, y], j) => fr.push({transform:`translate(${x}px,${y}px) scale(1)`, opacity:1, offset:.02 + j / hop.length * .4}));
    fly.forEach(([x, y, t], j) => j && fr.push({transform:`translate(${x}px,${y}px) scale(${1 - .35 * t})`, opacity:1, offset:.42 + j / (fly.length - 1) * .58}));
    c.animate(fr, {duration:1300 * k, delay:i * 65 * k, easing:'linear', fill:'both'});
  }
  setTimeout(() => {
    hudGold(); const hg = $('#hudGold');
    hg.animate([{transform:'scale(1)'}, {transform:'scale(1.25)', filter:'brightness(1.5) drop-shadow(0 0 8px #ffcf4a)'}, {transform:'scale(1)'}], {duration:420 * k});
    const t = document.createElement('i'); t.className = 'gx-goldfx'; t.innerHTML = `+${p.gold}`; t.style.left = tx + 'px'; t.style.top = (ty + 16) + 'px'; L.appendChild(t);
    t.animate([{opacity:0, transform:'translate(-50%,0)'}, {opacity:1, transform:'translate(-50%,6px)', offset:.2}, {opacity:0, transform:'translate(-50%,22px)'}], {duration:900 * k, fill:'forwards'});
  }, (1250 + n * 65) * k);
}
/* Raumwechsel: Blende wie ein Blick durch die Tür */
function gxRoomFx(){
  if(gxOff() || !S.runActive || !S.room) return;
  const k = gxK(), d = gxLayer('gxroom', 600 * k);
  d.animate([{'--gxr':'6%'}, {'--gxr':'110%'}], {duration:560 * k, easing:'cubic-bezier(.25,.6,.35,1)', fill:'forwards'});
}
function gxPipFx(el){
  if(gxOff()) return;
  const k = gxK(), now = el.querySelector('i.now'), done = [...el.querySelectorAll('i.done')].pop();
  if(done) done.animate([{background:'#ffd35a', boxShadow:'0 0 8px #ffcf4a'}, {background:'#a8884a', boxShadow:'none'}], {duration:700 * k});
  if(now) now.animate([{transform:`${now.classList.contains('boss') ? 'rotate(45deg) ' : ''}scale(2.4)`, filter:'brightness(2)'}, {transform:`${now.classList.contains('boss') ? 'rotate(45deg) ' : ''}scale(1)`, filter:'none'}], {duration:600 * k, delay:250 * k, easing:'cubic-bezier(.3,1.6,.5,1)', fill:'backwards'});
}
/* Buff steigt: Symbol hüpft, „+n“ steigt auf */
function gxBuffBump(u, sb){
  const all = {...(u.passive || {}), ...u.status}, now = {};
  for(const k in all){ const n = parseFloat(all[k]); if(!isNaN(n)) now[k] = n; }
  const prev = sb._st; sb._st = now;
  if(!prev || gxOff()) return;
  const k = gxK();
  for(const key in now){
    if(DEBUFF_SET.has(key) || !STATUS[key] || STATUS[key].flag) continue;
    const d = now[key] - (prev[key] || 0); if(d <= 0) continue;
    const ic = sb.querySelector('.status.s-' + key); if(!ic) continue;
    ic.animate([{transform:'none'}, {transform:'translateY(-8px) scale(1.3)', offset:.35}, {transform:'translateY(0) scale(.92)', offset:.7}, {transform:'none'}], {duration:480 * k, easing:'ease-out'});
    const t = document.createElement('i'); t.className = 'gx-bump'; t.textContent = '+' + (Math.round(d * 10) / 10); ic.appendChild(t);
    t.animate([{transform:'translate(-50%,0)', opacity:0}, {transform:'translate(-50%,-10px)', opacity:1, offset:.2}, {transform:'translate(-50%,-28px)', opacity:0}], {duration:1050 * k, easing:'ease-out', fill:'forwards'});
    setTimeout(() => t.remove(), 1080 * k);
  }
}
/* Gem eingesetzt: Gem schnappt in den Sockel, Lichtring, geänderte Werte blinken */
function gxSocketFx(sp){
  if(gxOff()) return;
  const k = gxK(), wrap = document.querySelector(`#gsDeck .gs-wrap[data-cid="${sp.cid}"]`), card = wrap && wrap.querySelector('.card'); if(!card) return;
  const sock = card.querySelectorAll('.sockets .socket')[sp.n];
  if(sock){
    sock.animate([{transform:'scale(2.6)', filter:'brightness(2.2)', opacity:0}, {transform:'scale(.85)', filter:'brightness(1.6)', opacity:1, offset:.55}, {transform:'scale(1.12)', offset:.78}, {transform:'scale(1)', filter:'none'}], {duration:520 * k, easing:'ease-out'});
    const cr = card.getBoundingClientRect(), sr = sock.getBoundingClientRect(), z = cr.width / (card.offsetWidth || cr.width);
    const ring = document.createElement('i'); ring.className = 'gx-ring'; ring.innerHTML = '<b></b>'; card.appendChild(ring);
    const b = ring.firstChild; b.style.left = (sr.left + sr.width / 2 - cr.left) / z + 'px'; b.style.top = (sr.top + sr.height / 2 - cr.top) / z + 'px'; b.style.borderColor = sp.col; b.style.boxShadow = `0 0 18px ${sp.col}, inset 0 0 14px ${sp.col}`;
    b.animate([{transform:'translate(-50%,-50%) scale(.1)', opacity:1}, {transform:'translate(-50%,-50%) scale(14)', opacity:0}], {duration:800 * k, delay:220 * k, easing:'cubic-bezier(.2,.6,.3,1)', fill:'both'});
    setTimeout(() => ring.remove(), 1100 * k);
  }
  card.animate([{boxShadow:'0 0 0 0 transparent'}, {boxShadow:`0 0 0 3px ${sp.col}, 0 0 30px ${sp.col}`, offset:.35}, {boxShadow:'0 0 0 0 transparent'}], {duration:1100 * k, delay:200 * k});
  [...card.querySelectorAll('.cdesc b')].forEach((bEl, i) => { if(bEl.textContent === sp.vals[i]) return;
    bEl.style.display = 'inline-block';
    bEl.animate([{transform:'scale(1)', color:'inherit'}, {transform:'scale(1.6)', color:'#fff', textShadow:`0 0 8px ${sp.col}`, offset:.2}, {transform:'scale(1)', offset:.4}, {transform:'scale(1.4)', color:'#fff', textShadow:`0 0 8px ${sp.col}`, offset:.6}, {transform:'scale(1)'}], {duration:1100 * k, delay:380 * k});
  });
}
/* Aufwerten: der Schmiedehammer schlägt 3× auf die Karte wie auf einen Amboss, beim 3. Schlag wird sie zur neuen Version */
const GX_HAMMER = `<svg viewBox="0 0 220 70" width="220" height="70" overflow="visible"><defs>
  <linearGradient id="gxhWd" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7a4a22"/><stop offset=".35" stop-color="#c98a4e"/><stop offset=".7" stop-color="#a86a34"/><stop offset="1" stop-color="#5e3414"/></linearGradient>
  <linearGradient id="gxhSt" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5a616e"/><stop offset=".4" stop-color="#e6ebf2"/><stop offset=".7" stop-color="#a3acb9"/><stop offset="1" stop-color="#454b56"/></linearGradient>
  <linearGradient id="gxhHd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e2a868"/><stop offset=".45" stop-color="#b87a40"/><stop offset="1" stop-color="#7a4620"/></linearGradient>
  <linearGradient id="gxhLe" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a4a26"/><stop offset="1" stop-color="#4a2210"/></linearGradient></defs>
  <path d="M206 44 C214 86 168 100 154 80 C146 66 182 58 200 46" fill="none" stroke="#1e0e04" stroke-width="9" stroke-linecap="round"/>
  <path d="M206 44 C214 86 168 100 154 80 C146 66 182 58 200 46" fill="none" stroke="#8a4a24" stroke-width="5" stroke-linecap="round"/>
  <path d="M203 52 C206 78 176 90 162 80" fill="none" stroke="#c47a44" stroke-width="1.6" stroke-linecap="round" opacity=".7"/>
  <path d="M70 27 Q140 25 206 28 L206 42 Q140 45 70 43Z" fill="url(#gxhHd)" stroke="#2a1406" stroke-width="3" stroke-linejoin="round"/>
  <path d="M78 31 Q140 29 196 31" stroke="#f2c08a" stroke-width="2" fill="none" opacity=".7" stroke-linecap="round"/>
  <path d="M90 38 q12 -2 24 0 M124 37 q14 2 26 0" stroke="#6a3a16" stroke-width="1.4" fill="none" opacity=".7"/>
  <path d="M150 25 H204 Q212 25 212 33 V37 Q212 45 204 45 H150Z" fill="url(#gxhLe)" stroke="#1e0e04" stroke-width="3" stroke-linejoin="round"/>
  <g stroke="#1e0e04" stroke-width="2" opacity=".85"><path d="M158 25 l-6 20 M168 25 l-6 20 M178 25 l-6 20 M188 25 l-6 20 M198 25 l-6 20"/></g>
  <path d="M154 29 H200" stroke="#b8703e" stroke-width="1.6" opacity=".7" stroke-linecap="round"/>
  <ellipse cx="212" cy="35" rx="7" ry="11" fill="url(#gxhSt)" stroke="#1c2028" stroke-width="3"/>
  <rect x="62" y="23" width="14" height="24" rx="3" fill="url(#gxhSt)" stroke="#1c2028" stroke-width="3"/>
  <path d="M10 -4 H58 Q66 -4 66 4 V66 Q66 74 58 74 H10 Q2 74 2 66 V4 Q2 -4 10 -4Z" fill="url(#gxhWd)" stroke="#2a1406" stroke-width="3.5"/>
  <g fill="none" stroke="#5a2e10" stroke-width="1.8" stroke-linecap="round" opacity=".8">
    <path d="M12 14 C18 24 12 34 18 44 C22 52 16 58 20 64"/><path d="M26 10 C32 22 24 30 32 42 C36 50 30 58 34 66"/><path d="M42 12 C46 20 40 28 46 38 C50 46 44 54 48 62"/><path d="M54 16 C58 26 52 36 58 48"/>
    <path d="M30 32 q4 -4 8 0 q-4 4 -8 0"/></g>
  <path d="M-2 -6 H70 Q74 -6 74 -2 V8 Q74 12 70 12 H-2 Q-6 12 -6 8 V-2 Q-6 -6 -2 -6Z" fill="url(#gxhSt)" stroke="#1c2028" stroke-width="3"/>
  <path d="M-2 58 H70 Q74 58 74 62 V72 Q74 76 70 76 H-2 Q-6 76 -6 72 V62 Q-6 58 -2 58Z" fill="url(#gxhSt)" stroke="#1c2028" stroke-width="3"/>
  <g fill="#2a2f38"><circle cx="6" cy="3" r="2"/><circle cx="62" cy="3" r="2"/><circle cx="6" cy="67" r="2"/><circle cx="62" cy="67" r="2"/></g>
  <path d="M2 -2 H50 M2 62 H50" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".85"/>
  <path d="M8 16 V54" stroke="#f2c890" stroke-width="2.4" stroke-linecap="round" opacity=".55"/></svg>`;
function gxUpgradeFx(oldEl, getNew){
  if(gxOff()) return;
  const k = gxK(), T = 2700 * k, L = gxLayer('gxup');
  L.innerHTML = '<div class="gxup-dim"></div>';
  const A = [];
  A.push(L.firstChild.animate([{opacity:0}, {opacity:1, offset:.07}, {opacity:1, offset:.9}, {opacity:0}], {duration:T, fill:'forwards'}));
  const st = document.createElement('div'); st.className = 'gxup-card'; st.appendChild(oldEl); L.appendChild(st);
  const cx = innerWidth / 2, cy = innerHeight * .48, sc = Math.min(innerWidth / 1280, innerHeight / 720) * 1.5;
  st.style.transform = `translate(-50%,-50%) scale(${sc})`;
  A.push(st.animate([{opacity:0, transform:`translate(-50%,-46%) scale(${sc * .9})`}, {opacity:1, transform:`translate(-50%,-50%) scale(${sc})`, offset:.08}, {opacity:1, transform:`translate(-50%,-50%) scale(${sc})`, offset:.9}, {opacity:0, transform:`translate(-50%,-52%) scale(${sc * .97})`}], {duration:T, fill:'forwards'}));
  /* Halt bei 88 % der Szene, danach ausblenden; camprest.js wartet ueber data-hold */
  L.dataset.hold = '1'; setTimeout(() => A.forEach(a => a.pause()), T * .88);
  gxHold(T * .88, () => { delete L.dataset.hold; A.forEach(a => a.play()); setTimeout(() => L.remove(), T * .12 + 80); }, cy + 107 * sc + 26 * sc / 1.5);
  const hs = sc / 1.5 * 1.7, ham = document.createElement('div'); ham.className = 'gxup-ham'; ham.innerHTML = GX_HAMMER; L.appendChild(ham);
  const px = cx + 205 * hs, py = cy + 70 * hs;                        // Drehpunkt am Griffende rechts unten
  ham.style.cssText = `left:${px - 214}px;top:${py - 35}px;transform-origin:214px 35px`;
  const S0 = 18, UP = 78, WIND = 92, R = 32, hits = [.24, .43, .62];
  const kf = [{offset:0, transform:`scale(${hs}) rotate(${UP}deg)`, opacity:0}, {offset:.08, transform:`scale(${hs}) rotate(${UP}deg)`, opacity:1}];
  hits.forEach((h, i) => { kf.push({offset:h - .055, transform:`scale(${hs * 1.14}) rotate(${WIND}deg)`, opacity:1, easing:'cubic-bezier(.6,0,1,.6)'}); kf.push({offset:h, transform:`scale(${hs * .94}) rotate(${S0}deg)`, opacity:1, easing:'cubic-bezier(.2,.8,.4,1)'});
    kf.push({offset:h + .035, transform:`scale(${hs}) rotate(${R}deg)`, opacity:1, easing:'ease-in-out'}); if(i < 2) kf.push({offset:h + .1, transform:`scale(${hs}) rotate(${UP}deg)`, opacity:1}); });
  kf.push({offset:.74, transform:`scale(${hs}) rotate(${UP}deg)`, opacity:.9}, {offset:.8, transform:`scale(${hs}) rotate(${UP + 10}deg) translate(60px,-20px)`, opacity:0}, {offset:1, transform:`scale(${hs}) rotate(${UP}deg)`, opacity:0});
  ham.animate(kf, {duration:T, fill:'forwards'});
  const hitPt = [cx + 6 * hs, cy + 6 * hs];
  const hitFx = n => {
    const [hx, hy] = hitPt, big = n === 2;
    st.animate([{transform:`translate(-50%,-50%) scale(${sc})`}, {transform:`translate(calc(-50% - 3px),calc(-50% + 5px)) scale(${sc * 1.02},${sc * .96})`, offset:.15}, {transform:`translate(calc(-50% + 3px),-50%) scale(${sc})`, offset:.4}, {transform:`translate(-50%,-50%) scale(${sc})`}], {duration:260 * k, composite:'replace'});
    st.style.filter = `brightness(${1 + .16 * (n + 1)}) drop-shadow(0 0 ${8 + n * 10}px rgba(255,190,80,${.4 + n * .2}))`;
    const fl = document.createElement('i'); fl.className = 'gxup-flash'; fl.style.left = hx + 'px'; fl.style.top = hy + 'px'; L.appendChild(fl);
    fl.animate([{opacity:0, transform:'translate(-50%,-50%) scale(.3)'}, {opacity:big ? 1 : .8, transform:'translate(-50%,-50%) scale(1)', offset:.12}, {opacity:0, transform:`translate(-50%,-50%) scale(${big ? 2.4 : 1.5})`}], {duration:(big ? 650 : 420) * k, fill:'forwards'});
    const ring = document.createElement('i'); ring.className = 'gxup-ring'; ring.style.left = hx + 'px'; ring.style.top = hy + 'px'; L.appendChild(ring);
    ring.animate([{opacity:.9, transform:'translate(-50%,-50%) scale(.2)'}, {opacity:0, transform:`translate(-50%,-50%) scale(${big ? 3.2 : 2})`}], {duration:(big ? 700 : 450) * k, easing:'cubic-bezier(.1,.7,.3,1)', fill:'forwards'});
    const m = big ? 34 : 16;
    for(let i = 0; i < m; i++){ const sp = document.createElement('i'); sp.className = 'gxup-spark'; L.appendChild(sp);
      const a = -Math.PI / 2 + (Math.random() - .5) * 3.4, v = (big ? 120 : 80) + Math.random() * (big ? 170 : 110), gx = Math.cos(a) * v, gy = Math.sin(a) * v;
      sp.style.left = hx + 'px'; sp.style.top = hy + 'px';
      sp.animate([{transform:'translate(0,0) scale(1)', opacity:1}, {transform:`translate(${gx * .65}px,${gy * .65}px) scale(.9)`, opacity:1, offset:.45}, {transform:`translate(${gx}px,${gy + 110}px) scale(.2)`, opacity:0}],
        {duration:(450 + Math.random() * 450) * k, easing:'cubic-bezier(.15,.6,.5,1)', fill:'forwards'}); }
  };
  const swap = ne => { st.replaceChild(ne, st.firstChild);
    st.style.filter = '';
    ne.animate([{filter:'brightness(3.5) saturate(0)'}, {filter:'brightness(1.5)', offset:.35}, {filter:'none'}], {duration:800 * k});
    st.animate([{filter:'drop-shadow(0 0 0 rgba(255,207,74,0))'}, {filter:'drop-shadow(0 0 34px rgba(255,207,74,1))', offset:.3}, {filter:'drop-shadow(0 0 10px rgba(255,207,74,.5))'}], {duration:1100 * k, fill:'forwards'});
    const w = document.createElement('i'); w.className = 'gx-wipe'; w.innerHTML = '<b></b>'; ne.appendChild(w);
    w.firstChild.animate([{transform:'translateX(-130%) skewX(-18deg)'}, {transform:'translateX(260%) skewX(-18deg)'}], {duration:700 * k, delay:250 * k, easing:'cubic-bezier(.4,0,.2,1)', fill:'both'});
    const lb = document.createElement('div'); lb.className = 'gxup-lbl'; lb.textContent = 'Upgraded!'; const br = ne.getBoundingClientRect(); lb.style.left = cx + 'px'; lb.style.top = (br.bottom + 18) + 'px'; L.appendChild(lb);
    lb.animate([{opacity:0, transform:'translate(-50%,8px) scale(.9)'}, {opacity:1, transform:'translate(-50%,0) scale(1)', offset:.3}, {opacity:1, offset:.75}, {opacity:0}], {duration:1000 * k, fill:'forwards'}); };
  hits.forEach((h, i) => setTimeout(() => { hitFx(i); if(i === 2){ let n = 0; const t = setInterval(() => { const ne = getNew(); if(ne || ++n > 150){ clearInterval(t); if(ne) swap(ne); } }, 20); } }, h * T));
}
/* Sieg: Konfetti und Lichtstrahlen */
function gxWinFx(){
  if(gxOff()) return;
  const k = gxK(), ov = $('#overlay'), rays = document.createElement('div'); rays.className = 'gx-rays'; ov.insertBefore(rays, ov.firstChild);
  rays.animate([{opacity:0, transform:'translate(-50%,-50%) rotate(0deg) scale(.6)'}, {opacity:1, transform:'translate(-50%,-50%) rotate(40deg) scale(1)', offset:.25}, {opacity:.85, transform:'translate(-50%,-50%) rotate(140deg) scale(1.05)'}], {duration:9000 * k, fill:'forwards'});
  const L = gxLayer('gxtop', 6000 * k), cols = ['#ffcf4a', '#ff6a8a', '#5ae08a', '#4ab4ff', '#c58aff', '#fff'];
  for(let i = 0; i < 110; i++){ const c = document.createElement('i'); c.className = 'gx-conf'; c.style.background = cols[i % cols.length]; c.style.left = (Math.random() * 100) + 'vw';
    if(i % 3 === 0) c.style.borderRadius = '50%';
    L.appendChild(c); const dx = (Math.random() - .5) * 160, rot = (Math.random() - .5) * 1440;
    c.animate([{transform:'translate(0,-20px) rotate(0deg)', opacity:1}, {transform:`translate(${dx}px,${innerHeight * .55}px) rotate(${rot / 2}deg)`, opacity:1, offset:.55}, {transform:`translate(${dx * 1.6}px,${innerHeight + 30}px) rotate(${rot}deg)`, opacity:.9}],
      {duration:(2600 + Math.random() * 1800) * k, delay:Math.random() * 1200 * k, easing:'cubic-bezier(.25,.4,.5,1)', fill:'both'}); }
}
/* Niederlage: Helden blenden langsam ins Dunkel aus */
function gxDefeatFx(){
  const k = gxK();
  document.querySelectorAll('#playerSide .unit').forEach((u, i) => u.animate([{filter:'none', opacity:1}, {filter:'brightness(.05) saturate(0)', opacity:.35}], {duration:1700 * k, delay:i * 120 * k, easing:'ease-in', fill:'forwards'}));
  const v = gxLayer('gxdark', 2200 * k);
  v.animate([{opacity:0}, {opacity:1, offset:.8}, {opacity:.85}], {duration:2100 * k, fill:'forwards'});
}
function gxAfter(){"""
rep("function gxAfter(){", JS)
CSS = """
@property --gxr{syntax:'<percentage>';inherits:false;initial-value:0%}
.gxl{position:fixed;inset:0;z-index:9997;pointer-events:none}.gxl.gxtop{z-index:9999}
.gx-hold{position:fixed;inset:0;z-index:9999;cursor:pointer}.gx-hold span{position:absolute;left:0;right:0;width:fit-content;margin:0 auto;padding:.3em 1.1em;border-radius:1em;background:rgba(16,9,26,.92);white-space:nowrap;font-weight:700;color:#e2d8f0;text-shadow:0 1px 3px #000,0 0 8px #000;opacity:0;animation:gxHoldIn .3s ease-out both}@keyframes gxHoldIn{from{opacity:0}to{opacity:1}}
.gxc{position:absolute}
.gx-wipe{position:absolute;inset:0;border-radius:inherit;overflow:hidden;pointer-events:none;z-index:6}
.gx-wipe b{position:absolute;top:-10%;bottom:-10%;left:0;width:45%;background:linear-gradient(90deg,transparent,rgba(255,255,255,.75),transparent);mix-blend-mode:overlay;transform:translateX(-130%)}
.gx-coinlayer{position:absolute;inset:0;pointer-events:none;overflow:visible}
.gx-coin{position:absolute;left:-11px;top:-11px;width:22px;height:22px;display:grid;place-items:center;filter:drop-shadow(0 0 6px rgba(255,210,90,.9))}.gx-coin svg{width:22px;height:22px}
.gx-gold{position:absolute;font:800 15px Inter,sans-serif;font-style:normal;color:#ffd770;text-shadow:0 2px 4px #000;white-space:nowrap}
.gxroom{z-index:9996;--gxr:0%;background:radial-gradient(ellipse at 50% 58%,transparent var(--gxr),#050308 calc(var(--gxr) + 14%))}
.rprog i.boss.now{animation:rpBoss 1.1s ease-in-out infinite}
@keyframes rpBoss{0%,100%{background:#c0392b;box-shadow:0 0 4px #ff5a4a}50%{background:#ff5a4a;box-shadow:0 0 12px #ff3a2a,0 0 3px #fff}}
.gx-bump{position:absolute;left:50%;top:-12px;font:800 15px Inter,sans-serif;font-style:normal;color:#ffe08a;text-shadow:0 1px 3px #000,0 0 4px #000;pointer-events:none;white-space:nowrap;z-index:3}
.gx-ring{position:absolute;inset:0;border-radius:inherit;overflow:hidden;pointer-events:none;z-index:6}
.gx-ring b{position:absolute;width:16px;height:16px;border-radius:50%;border:3px solid #fff}
.gxup .gxup-dim{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 50%,rgba(90,50,12,.82),rgba(14,8,4,.95) 50%,rgba(4,2,8,.97) 75%)}
.gxup-card{position:absolute;left:50%;top:48%;transform-origin:50% 50%}.gxup-card .card{margin:0}
.gxup-ham{position:absolute;width:220px;height:70px;filter:drop-shadow(0 10px 12px rgba(0,0,0,.7))}
.gxup-flash{position:absolute;width:180px;height:180px;border-radius:50%;background:radial-gradient(circle,#fff,rgba(255,225,140,.75) 25%,rgba(255,150,40,.25) 50%,transparent 70%);opacity:0}
.gxup-ring{position:absolute;width:120px;height:120px;border-radius:50%;border:3px solid rgba(255,220,130,.9);box-shadow:0 0 18px rgba(255,180,60,.8);opacity:0}
.gxup-lbl{position:absolute;font:800 26px Cinzel,serif;color:#ffd770;text-shadow:0 2px 8px #000,0 0 18px rgba(255,190,60,.7);white-space:nowrap;opacity:0}
.gxup-spark{position:absolute;width:5px;height:5px;margin:-2.5px;border-radius:50%;background:#fff6c8;box-shadow:0 0 6px 2px #ffa82a,0 0 12px 3px rgba(255,120,20,.6)}
.gx-rays{position:absolute;left:50%;top:50%;width:1500px;height:1500px;pointer-events:none;background:repeating-conic-gradient(from 0deg,rgba(255,215,110,.16) 0deg 7deg,transparent 7deg 20deg);-webkit-mask:radial-gradient(circle,#000 8%,transparent 62%);mask:radial-gradient(circle,#000 8%,transparent 62%);opacity:0}
#overlay .panel{position:relative}
.gx-conf{position:absolute;top:0;width:9px;height:14px;border-radius:2px}
.gxl.gxdark{z-index:40;background:radial-gradient(ellipse at 30% 60%,rgba(0,0,0,.25),rgba(0,0,0,.85) 70%);opacity:0}"""
rep(".gxfx{position:fixed;inset:0;z-index:9998;pointer-events:none}", ".gxfx{position:fixed;inset:0;z-index:9998;pointer-events:none}" + CSS)
# Rechtsklick-Ansicht: alle Eigenschaften der Karte übernehmen (Gems, Runen, Prägungen, Boni …), nur Upgrade/Foil variieren
rep("  const base = {key:c.key, gems:c.gems || [], rune:c.rune, imprints:c.imprints, bonusDmg:c.bonusDmg, bonusBlock:c.bonusBlock, bonus:c.bonus, id:c.id};",
    "  const base = {...c, gems:c.gems || [], upgraded:false, foil:false};")
# Follow-up einer aufgewerteten Karte als „Name+“ anzeigen (das Upgrade steckt dann in der Folgekarte)
rep("${s.followUp.n > 1 ? `<b>${s.followUp.n}</b> ` : ''}${CARDS[s.followUp.key].name}${s.followUp.bonus",
    "${s.followUp.n > 1 ? `<b>${s.followUp.n}</b> ` : ''}${CARDS[s.followUp.key].name}${c.upgraded && upgradeKind(CARDS[s.followUp.key]) ? '<b class=\"up\">+</b>' : ''}${s.followUp.bonus")
rep("function showOverlay(html, onBtn, wide = false){\n  hideHeroSelect();", "function showOverlay(html, onBtn, wide = false){\n  hideHeroSelect(); document.querySelectorAll('#overlay .gx-rays').forEach(e => e.remove());")
rep("function hideOverlay(){ $('#overlay').classList.remove('show'); }", "function hideOverlay(){ $('#overlay').classList.remove('show'); document.querySelectorAll('#overlay .gx-rays').forEach(e => e.remove()); }")
# Gold immer oben rechts neben Inventory (Münze + Zahl des angezeigten Helden); im Gem-Bildschirm kein eigenes Gold mehr
rep(".gx-gold{position:absolute;font:800 15px Inter", ".gx-goldfx{position:absolute;font:800 15px Inter")
rep('<span class="gx-gold" id="gsGold"></span>', '')
rep("  $('#gsGold').innerHTML = camp ? '' : `${coinIcon}${h.gold}`;\n", "  hudGold();\n")
rep('<div><button id="invBtn" class="hudBtn"', '<div class="hudR"><span id="hudGold" class="hudGold" data-tip="Gold of the hero you are looking at"></span><button id="invBtn" class="hudBtn"')
rep("function refreshUI(){ if(PREVIEW) return;\n", "function hudGold(){                                                   // Gold des angezeigten Helden neben Inventory\n  const el = $('#hudGold'); if(!el) return; const h = S.runActive && viewHero();\n  const t = h ? `${coinIcon}<b>${h.gold}</b>` : ''; if(el._t !== t){ el._t = t; el.innerHTML = t; } el.style.display = h ? '' : 'none';\n}\nfunction refreshUI(){ if(PREVIEW) return;\n  hudGold();\n")
rep(".gxfx{position:fixed;inset:0;z-index:9998;pointer-events:none}", """.gxfx{position:fixed;inset:0;z-index:9998;pointer-events:none}
#hud .hudR{display:flex;align-items:center;gap:12px}
.hudGold{display:flex;align-items:center;gap:5px;font:800 15px Inter,sans-serif;color:#ffd770;text-shadow:0 1px 3px #000;white-space:nowrap;cursor:default}
.hudGold svg{width:18px;height:18px}""")
rep("/* Sieg: Konfetti", r"""/* Waffenkammer: der genommene Schatz fliegt in die Mitte, zeigt was man bekommt, und fliegt dann zum Inventar */
function gxArmoryFx(h, it, el, r, gem, dv){
  if(gxOff() || !el || !r || !r.width || !mine(h.id)) return;
  const k = gxK(), T = 2750 * k, L = gxLayer('gxtop', T + 60), A = ARMORY[it];
  const f = ms => ms / 2750;                                          // Zeitpunkte in ms (bei normaler Geschwindigkeit)
  const cx = innerWidth / 2, cy = innerHeight * .4, z = Math.min(innerWidth / 1280, innerHeight / 720);
  let kick = `${h.name} takes`, name = A.name, line = A.fx(), col = '#ffcf6a', tgt = $('#invBtn');
  if(gem){ kick = `${h.name} gets a ${RARITY[gemRarity(gem)].name} gem`; name = gemTitle(gem).replace(RARITY[gemRarity(gem)].name + ' ', ''); line = gemFx(gem); col = gemColor(gem); }
  if(it === 'plate'){ line = `+${dv.hp} max HP, healed to full`; col = '#ff7a7a'; tgt = h.el || tgt; }
  if(it === 'hoard'){ line = `+${dv.gold} Gold`; tgt = $('#hudGold').offsetWidth ? $('#hudGold') : tgt; }
  if(A.team){ kick = 'For the whole team'; col = '#7ad8ff'; tgt = null; }
  const dim = document.createElement('div'); dim.className = 'gxar-dim'; L.appendChild(dim);
  dim.animate([{opacity:0}, {opacity:1, offset:f(350)}, {opacity:1, offset:f(2250)}, {opacity:0}], {duration:T, fill:'forwards'});
  const sz = Math.max(r.width, r.height), S1 = Math.min(3.2, 150 * z / sz);
  const ic = document.createElement('div'); ic.className = 'gxar-item'; ic.style.cssText = `left:${r.left + r.width / 2}px;top:${r.top + r.height / 2}px;width:${r.width}px;height:${r.height}px;--c:${col}`;
  ic.innerHTML = `<div class="gxar-art">${el.innerHTML}</div>${gem ? `<div class="gxar-gem">${gemSVG(gem, Math.round(r.height * .9))}</div>` : ''}`; L.appendChild(ic);
  const dx = cx - (r.left + r.width / 2), dy = cy - (r.top + r.height / 2);
  let ex = 0, ey = 0;
  if(tgt){ const tr = (tgt.querySelector && tgt.querySelector('.sprite') || tgt).getBoundingClientRect(); ex = tr.left + tr.width / 2 - (r.left + r.width / 2); ey = tr.top + tr.height / 2 - (r.top + r.height / 2); }
  const mid = gxArc(0, 0, dx, dy, 60 * z, 6).map(([x, y, t]) => ({transform:`translate(-50%,-50%) translate(${x}px,${y}px) scale(${1 + (S1 - 1) * t})`, offset:t * f(455)}));
  const out = tgt ? gxArc(dx, dy, ex, ey, 90 * z, 6).slice(1).map(([x, y, t]) => ({transform:`translate(-50%,-50%) translate(${x}px,${y}px) scale(${S1 + (.25 - S1) * t})`, opacity:1 - t * .6, offset:f(2260) + t * f(490)}))
    : [{transform:`translate(-50%,-50%) translate(${dx}px,${dy}px) scale(${S1 * 1.25})`, opacity:0, offset:1}];
  const at = (y, s2, o) => ({transform:`translate(-50%,-50%) translate(${dx}px,${dy + y}px) scale(${s2})`, offset:f(o)});   // sanftes Schweben während der Anzeige
  ic.animate([...mid, at(0, S1 * 1.06, 630), at(-4, S1, 880), at(2, S1 * 1.015, 1350), at(-3, S1 * .995, 1820), at(0, S1, 2260), ...out],
    {duration:T, easing:'cubic-bezier(.3,0,.3,1)', fill:'forwards'});
  ic.animate([{filter:'drop-shadow(0 0 0 transparent)'}, {filter:`drop-shadow(0 0 ${14 / S1}px ${col}) drop-shadow(0 0 ${4 / S1}px #fff)`, offset:f(525)}, {filter:`drop-shadow(0 0 ${8 / S1}px ${col})`, offset:f(1200)}, {filter:`drop-shadow(0 0 ${11 / S1}px ${col})`, offset:f(1800)}, {filter:`drop-shadow(0 0 ${8 / S1}px ${col})`, offset:f(2260)}], {duration:T, fill:'forwards'});
  if(gem){ ic.querySelector('.gxar-art').animate([{opacity:1}, {opacity:1, offset:f(455)}, {opacity:0, offset:f(560)}, {opacity:0}], {duration:T, fill:'forwards'});
    ic.querySelector('.gxar-gem').animate([{opacity:0, transform:'scale(.3) rotate(-30deg)'}, {opacity:0, transform:'scale(.3) rotate(-30deg)', offset:f(470)}, {opacity:1, transform:'scale(1.15) rotate(6deg)', offset:f(595)}, {opacity:1, transform:'scale(1) rotate(0)', offset:f(735)}, {opacity:1, transform:'none'}], {duration:T, fill:'forwards'}); }
  setTimeout(() => {                                                   // Lichtring beim Ankommen
    const rg = document.createElement('i'); rg.className = 'gxar-ring'; rg.style.cssText = `left:${cx}px;top:${cy}px;--c:${col}`; L.appendChild(rg);
    rg.animate([{opacity:.9, transform:'translate(-50%,-50%) scale(.3)'}, {opacity:0, transform:'translate(-50%,-50%) scale(2.4)'}], {duration:600 * k, easing:'cubic-bezier(.1,.7,.3,1)', fill:'forwards'});
  }, f(470) * T);
  const lb = document.createElement('div'); lb.className = 'gxar-lbl'; lb.style.cssText = `left:${cx}px;top:${cy + 95 * z}px`;
  lb.innerHTML = `<small>${kick}</small><b style="color:${col}">${name}</b><span>${line}</span>`; L.appendChild(lb);
  lb.animate([{opacity:0, transform:'translate(-50%,8px)'}, {opacity:0, transform:'translate(-50%,8px)', offset:f(490)}, {opacity:1, transform:'translate(-50%,0)', offset:f(630)}, {opacity:1, transform:'translate(-50%,0)', offset:f(2190)}, {opacity:0, transform:'translate(-50%,-4px)', offset:f(2380)}, {opacity:0}], {duration:T, fill:'forwards'});
  if(tgt) setTimeout(() => tgt.animate([{filter:'none'}, {filter:`brightness(1.6) drop-shadow(0 0 10px ${col})`}, {filter:'none'}], {duration:400 * k}), T * .98);
}
/* Sieg: Konfetti""")
rep(".gxfx{position:fixed;inset:0;z-index:9998;pointer-events:none}", """.gxfx{position:fixed;inset:0;z-index:9998;pointer-events:none}
.gxar-dim{position:absolute;inset:0;background:radial-gradient(circle at 50% 42%,rgba(20,14,26,.55),rgba(4,2,8,.82) 55%);opacity:0}
.gxar-item{position:absolute;display:grid;place-items:center}
.gxar-item>div{grid-area:1/1;display:grid;place-items:center;width:100%;height:100%}.gxar-item svg{max-width:100%;max-height:100%;overflow:visible}
.gxar-gem{opacity:0}
.gxar-ring{position:absolute;width:150px;height:150px;border-radius:50%;border:3px solid var(--c);box-shadow:0 0 22px var(--c),inset 0 0 18px var(--c);opacity:0}
.gxar-lbl{position:absolute;display:flex;flex-direction:column;align-items:center;gap:3px;text-align:center;white-space:nowrap;opacity:0}
.gxar-lbl small{font:700 11px Inter,sans-serif;letter-spacing:2px;text-transform:uppercase;color:#bfb0c8}
.gxar-lbl b{font:800 24px Cinzel,serif;text-shadow:0 2px 8px #000}
.gxar-lbl span{font:600 14px Inter,sans-serif;color:#efe6ff;text-shadow:0 1px 4px #000}""")

# Forge-Event und Event-Auswahl „upgrade a card“ (z. B. Rune Anvil): dieselbe Hammer-Animation
rep("showUpgradePreview(c, () => { if(!busy()) dispatch({t:'ev', op:'forge', h:h.id, card:c.id, stat:'up'}); });",
    "showUpgradePreview(c, () => { if(busy()) return; const oe = makeCard(c); dispatch({t:'ev', op:'forge', h:h.id, card:c.id, stat:'up'}); gxUpgradeFx(oe, () => { const nc = h.deck.find(x => x.id === c.id); return nc && nc.upgraded ? makeCard(nc) : null; }); });")

# Sounds an die Animationen hängen
SND = lambda k, o='': f"try {{ AUDIO.sfx('{k}'{', ' + o if o else ''}); }} catch(e){{}}"
rep("hits.forEach((h, i) => setTimeout(() => { hitFx(i);", "hits.forEach((h, i) => setTimeout(() => { " + SND('hammer', '{n:i}') + " hitFx(i);")
rep("  const swap = ne => { st.replaceChild(ne, st.firstChild);", "  const swap = ne => { " + SND('upgraded') + " st.replaceChild(ne, st.firstChild);")
rep("function gxSocketFx(sp){\n  if(gxOff()) return;", "function gxSocketFx(sp){\n  if(gxOff()) return; " + SND('socket'))
rep("function gxRewardFx(card, box){\n  if(gxOff()) return;", "function gxRewardFx(card, box){\n  if(gxOff()) return; " + SND('whoosh', '{d:.5, v:.4}'))
rep("  const w = document.createElement('i'); w.className = 'gx-wipe'; w.innerHTML = '<b></b>'; card.appendChild(w);\n  const d = (350 + idx * 160) * k;",
    "  const w = document.createElement('i'); w.className = 'gx-wipe'; w.innerHTML = '<b></b>'; card.appendChild(w);\n  const d = (350 + idx * 160) * k; setTimeout(() => { " + SND('shine') + " }, d);")
rep("    c.animate(fr, {duration:1300 * k, delay:i * 65 * k, easing:'linear', fill:'both'});", "    c.animate(fr, {duration:1300 * k, delay:i * 65 * k, easing:'linear', fill:'both'});\n    setTimeout(() => { " + SND('coin') + " }, (i * 65 + 1280) * k);")
rep("function gxRoomFx(){\n  if(gxOff() || !S.runActive || !S.room) return;", "function gxRoomFx(){\n  if(gxOff() || !S.runActive || !S.room) return; " + SND('whoosh', '{d:.45, v:.38, down:true}'))
rep("    ic.animate([{transform:'none'}, {transform:'translateY(-8px) scale(1.3)', offset:.35}", "    " + SND('bump') + "\n    ic.animate([{transform:'none'}, {transform:'translateY(-8px) scale(1.3)', offset:.35}")
rep("function gxWinFx(){\n  if(gxOff()) return;", "function gxWinFx(){\n  if(gxOff()) return; " + SND('win'))
rep("function gxDefeatFx(){\n  const k = gxK();", "function gxDefeatFx(){\n  const k = gxK(); " + SND('defeat'))
rep("  setTimeout(() => {                                                   // Lichtring beim Ankommen", "  " + SND('whoosh', '{d:.4, v:.3}') + "\n  setTimeout(() => { " + SND('reveal') + "                                                  // Lichtring beim Ankommen")
rep("  const at = 800 * k;", "  const at = 800 * k; " + SND('swirl', '{d:.8}') + " setTimeout(() => { " + SND('fuse') + " }, at);")
rep("function gxPoofFx(cardEl){                                           // Karte zerfällt: Verzerrung, Rauch, Glut\n  if(FASTFWD) return;", "function gxPoofFx(cardEl){                                           // Karte zerfällt: Verzerrung, Rauch, Glut\n  if(FASTFWD) return; " + SND('poof'))
rep("/* Sieg: Konfetti", r"""/* Mine eingestürzt: HP-Leisten der eigenen Helden, Steine fallen darauf, die Leiste sinkt */
const GX_ROCK = (s, c) => `<svg viewBox="0 0 40 34" width="${s}" height="${s * .85}"><path d="M5 22 L9 8 L22 3 L35 10 L37 24 L26 32 L10 31Z" fill="${c}" stroke="#1a1410" stroke-width="2.5" stroke-linejoin="round"/><path d="M10 10 L21 6 L30 11" stroke="#fff" stroke-width="2" fill="none" opacity=".35" stroke-linecap="round"/><path d="M22 3 L20 16 L37 24 M20 16 L10 31" stroke="#1a1410" stroke-width="1.3" opacity=".45" fill="none"/></svg>`;
function gxRockFx(list){
  if(gxOff() || !list.length) return;
  const k = gxK(), T = 2600 * k, L = gxLayer('gxtop', T + 60);
  const dim = document.createElement('div'); dim.className = 'gxrk-dim'; L.appendChild(dim); dim.animate([{opacity:0}, {opacity:1, offset:.08}, {opacity:1, offset:.86}, {opacity:0}], {duration:T, fill:'forwards'});
  const box = document.createElement('div'); box.className = 'gxrk'; L.appendChild(box);
  box.innerHTML = `<div class="gxrk-t">Collapse!</div>` + list.map((x, i) => `<div class="gxrk-row" data-i="${i}"><b>${x.h.name}</b><div class="gxrk-bar"><i class="gxrk-chip" style="width:${x.from / x.h.maxHp * 100}%"></i><i class="gxrk-fill" style="width:${x.from / x.h.maxHp * 100}%"></i><span>${x.from} / ${x.h.maxHp}</span></div></div>`).join('');
  box.animate([{opacity:0, transform:'translate(-50%,-46%) scale(.94)'}, {opacity:1, transform:'translate(-50%,-50%) scale(1)', offset:.08}, {opacity:1, transform:'translate(-50%,-50%)', offset:.86}, {opacity:0, transform:'translate(-50%,-52%)'}], {duration:T, fill:'forwards'});
  list.forEach((x, i) => {
    const row = box.querySelector(`.gxrk-row[data-i="${i}"]`), bar = row.querySelector('.gxrk-bar');
    for(let j = 0; j < 3; j++){
      const d = (380 + i * 140 + j * 160) * k, big = j === 1;
      setTimeout(() => {
        const br = bar.getBoundingClientRect(), x0 = br.left + br.width * (0.2 + 0.6 * Math.random() * (x.from / x.h.maxHp)), y1 = br.top + br.height / 2;
        const r = document.createElement('i'); r.className = 'gxrk-rock'; r.innerHTML = GX_ROCK(big ? 38 : 26, ['#8a7a6a', '#6e6258', '#9a8a76'][j]); L.appendChild(r);
        r.animate([{transform:`translate(${x0}px,${y1 - 170}px) rotate(${-40 + Math.random() * 80}deg)`, opacity:1}, {transform:`translate(${x0}px,${y1 - 10}px) rotate(${Math.random() * 120}deg)`, opacity:1, offset:.7, easing:'cubic-bezier(.3,0,1,1)'},
          {transform:`translate(${x0 + (Math.random() - .5) * 40}px,${y1 - 26}px) rotate(${Math.random() * 200}deg)`, opacity:1, offset:.85}, {transform:`translate(${x0 + (Math.random() - .5) * 60}px,${y1 + 30}px) rotate(${Math.random() * 260}deg)`, opacity:0}],
          {duration:520 * k, fill:'forwards'});
        setTimeout(() => {
          try { AUDIO.sfx('rock', {big}); } catch(e){}
          bar.animate([{transform:'translate(0,0)'}, {transform:'translate(-3px,3px)'}, {transform:'translate(3px,-1px)'}, {transform:'translate(0,0)'}], {duration:180 * k});
          for(let q = 0; q < 6; q++){ const p = document.createElement('i'); p.className = 'gxrk-dust'; L.appendChild(p); const a = -Math.PI * Math.random(), v = 20 + Math.random() * 40;
            p.animate([{transform:`translate(${x0}px,${y1 - 6}px) scale(1)`, opacity:.8}, {transform:`translate(${x0 + Math.cos(a) * v}px,${y1 - 6 + Math.sin(a) * v}px) scale(2)`, opacity:0}], {duration:500 * k, fill:'forwards'}); }
          const part = x.from - (x.from - x.to) * (j + 1) / 3, w = part / x.h.maxHp * 100;
          row.querySelector('.gxrk-fill').style.width = w + '%'; row.querySelector('span').textContent = `${Math.round(part)} / ${x.h.maxHp}`;
          if(j === 2){ setTimeout(() => row.querySelector('.gxrk-chip').style.width = w + '%', 250 * k);
            const dmg = document.createElement('i'); dmg.className = 'gxrk-dmg'; dmg.textContent = `−${x.from - x.to}`; row.appendChild(dmg);
            dmg.animate([{opacity:0, transform:'translateY(4px)'}, {opacity:1, transform:'translateY(-4px)', offset:.2}, {opacity:1, offset:.7}, {opacity:0, transform:'translateY(-14px)'}], {duration:1200 * k, fill:'forwards'}); }
        }, 360 * k);
      }, d);
    }
  });
}
/* Sieg: Konfetti""")
rep(".gxfx{position:fixed;inset:0;z-index:9998;pointer-events:none}", """.gxfx{position:fixed;inset:0;z-index:9998;pointer-events:none}
.gxrk-dim{position:absolute;inset:0;background:rgba(6,4,2,.55)}
.gxrk{position:absolute;left:50%;top:50%;min-width:480px;padding:20px 30px 22px;border-radius:16px;background:linear-gradient(#2a2320,#16110e);border:2px solid #6a5440;box-shadow:0 20px 50px rgba(0,0,0,.8);display:flex;flex-direction:column;gap:12px;opacity:0}
.gxrk-t{font:800 28px Cinzel,serif;color:#ffb06a;text-align:center;text-shadow:0 2px 6px #000}
.gxrk-row{position:relative;display:flex;align-items:center;gap:12px}
.gxrk-row>b{width:140px;font:800 16px Cinzel,serif;color:#e8dcc8;text-align:right}
.gxrk-bar{position:relative;flex:1;height:26px;border-radius:12px;background:#1a0e0e;border:2px solid #000;overflow:hidden}
.gxrk-fill,.gxrk-chip{position:absolute;left:0;top:0;bottom:0;border-radius:8px}
.gxrk-fill{background:linear-gradient(#ff6a5a,#b8252a);transition:width .25s ease-out}
.gxrk-chip{background:#ffd9a0;transition:width .5s ease-in}
.gxrk-bar span{position:absolute;inset:0;display:grid;place-items:center;font:800 14px Inter,sans-serif;color:#fff;text-shadow:0 1px 2px #000}
.gxrk-rock{position:absolute;left:-12px;top:-12px;filter:drop-shadow(0 3px 4px rgba(0,0,0,.6))}
.gxrk-dust{position:absolute;left:-4px;top:-4px;width:8px;height:8px;border-radius:50%;background:rgba(190,170,140,.7)}
.gxrk-dmg{position:absolute;right:-50px;font:800 18px Inter,sans-serif;font-style:normal;color:#ff6a5a;text-shadow:0 1px 3px #000}""")
rep("/* Sieg: Konfetti", r"""/* Blutopfer (Bloodroot Altar): HP-Leiste blutet aus, danach erscheint der Gem */
function gxBloodFx(h, from, to, gem){
  if(gxOff()) return;
  const k = gxK() * 0.9, T = 3600 * k, L = gxLayer('gxtop', T + 60), M = h.maxHp, col = gemColor(gem);   // 10 % schneller
  const dim = document.createElement('div'); dim.className = 'gxrk-dim'; L.appendChild(dim); dim.animate([{opacity:0}, {opacity:1, offset:.06}, {opacity:1, offset:.88}, {opacity:0}], {duration:T, fill:'forwards'});
  const box = document.createElement('div'); box.className = 'gxrk gxbl'; L.appendChild(box);
  box.innerHTML = `<div class="gxrk-t" style="color:#ff6a6a">The altar drinks</div><div class="gxrk-row gxbl-row"><b>${h.name}</b><div class="gxrk-bar"><i class="gxrk-chip" style="width:${from / M * 100}%"></i><i class="gxrk-fill gxbl-fill" style="width:${from / M * 100}%"></i><span>${from} / ${M}</span></div><i class="gxbl-dmg"></i></div>
    <div class="gxbl-gem" style="--c:${col}"><div class="gxbl-ic">${gemSVG(gem, 52)}</div><div><small style="color:${col}">${RARITY[gemRarity(gem)].name} gem</small><b>${gemTitle(gem).replace(RARITY[gemRarity(gem)].name + ' ', '')}</b><span>${gemFx(gem)}</span></div></div>`;
  box.animate([{opacity:0, transform:'translate(-50%,-46%) scale(.94)'}, {opacity:1, transform:'translate(-50%,-50%) scale(1)', offset:.06}, {opacity:1, transform:'translate(-50%,-50%)', offset:.88}, {opacity:0, transform:'translate(-50%,-52%)'}], {duration:T, fill:'forwards'});
  const bar = box.querySelector('.gxrk-bar'), fill = box.querySelector('.gxrk-fill'), chip = box.querySelector('.gxrk-chip'), lab = box.querySelector('.gxrk-bar span');
  try { setTimeout(() => AUDIO.sfx('heartbeat'), 300 * k); setTimeout(() => AUDIO.sfx('heartbeat'), 1200 * k); } catch(e){}
  const t0 = 400 * k, dur = 1500 * k, steps = 10;
  fill.style.transition = `width ${dur / steps / 1000 * 1.1}s linear`;
  for(let i = 1; i <= steps; i++) setTimeout(() => { const v = Math.round(from - (from - to) * i / steps); fill.style.width = v / M * 100 + '%'; lab.textContent = `${v} / ${M}`; if(i === steps) setTimeout(() => chip.style.width = v / M * 100 + '%', 250 * k); }, t0 + dur * i / steps);
  for(let i = 0; i < 16; i++){                                         // Tropfen fallen aus der Leiste
    const d = t0 + Math.random() * dur * .8;
    setTimeout(() => {
      const br = bar.getBoundingClientRect(), fw = fill.getBoundingClientRect(), x0 = fw.left + Math.max(8, fw.width) * (.35 + Math.random() * .65) - 4, y0 = br.bottom - 3;
      const dr = document.createElement('i'); dr.className = 'gxbl-drop'; dr.style.left = x0 + 'px'; dr.style.top = y0 + 'px'; L.appendChild(dr);
      dr.animate([{transform:'translateY(0) scaleY(.4)', opacity:1}, {transform:'translateY(6px) scaleY(1.3)', opacity:1, offset:.25}, {transform:`translateY(${22 + Math.random() * 14}px) scaleY(1)`, opacity:0}], {duration:(450 + Math.random() * 200) * k, easing:'cubic-bezier(.5,0,.9,.6)', fill:'forwards'});
      if(Math.random() < .5) try { AUDIO.sfx('drip'); } catch(e){}
    }, d);
  }
  bar.animate([{boxShadow:'0 0 0 0 rgba(255,40,40,0)'}, {boxShadow:'0 0 18px 2px rgba(255,40,40,.8)', offset:.5}, {boxShadow:'0 0 0 0 rgba(255,40,40,0)'}], {duration:dur, delay:t0, fill:'both'});
  const dm = box.querySelector('.gxbl-dmg'); dm.textContent = `−${from - to} HP`;
  dm.animate([{opacity:0, transform:'translateY(-4px)'}, {opacity:1, transform:'translateY(0)', offset:.2}, {opacity:1, offset:.75}, {opacity:.6}], {duration:1100 * k, delay:t0 + dur * .8 + 680 * k, fill:'both'});
  const ge = box.querySelector('.gxbl-gem'), at = t0 + dur + 150 * k;
  ge.animate([{opacity:0, maxHeight:'0px', paddingTop:'0px', paddingBottom:'0px', marginTop:'-12px', transform:'scale(.9)'}, {opacity:.45, maxHeight:'90px', paddingTop:'10px', paddingBottom:'10px', marginTop:'4px', transform:'scale(.94)', offset:.35}, {opacity:1, maxHeight:'90px', transform:'scale(1.04)', offset:.7}, {opacity:1, maxHeight:'90px', paddingTop:'10px', paddingBottom:'10px', marginTop:'4px', transform:'scale(1)'}], {duration:600 * k, delay:at, fill:'both', easing:'ease-out'});
  ge.querySelector('.gxbl-ic').animate([{transform:'scale(.3) rotate(-30deg)', filter:'drop-shadow(0 0 0 transparent)'}, {transform:'scale(1.25) rotate(6deg)', filter:`drop-shadow(0 0 16px ${col})`, offset:.5}, {transform:'scale(1)', filter:`drop-shadow(0 0 8px ${col})`}], {duration:650 * k, delay:at, fill:'both'});
  setTimeout(() => { try { AUDIO.sfx('reveal'); } catch(e){} }, at);
}
/* Sieg: Konfetti""")
rep(".gxrk-rock{position:absolute;", """.gxbl{min-width:420px;align-items:center}
.gxbl .gxbl-row{flex-direction:column;gap:6px;width:340px}.gxbl .gxbl-row>b{width:auto;text-align:center}.gxbl .gxrk-bar{flex:none;width:100%}
.gxbl-dmg{height:18px;font:800 15px Inter,sans-serif;font-style:normal;color:#ff6a6a;text-shadow:0 1px 3px #000;opacity:0}
.gxbl .gxbl-gem{width:340px;box-sizing:border-box}.gxbl-fill{background:linear-gradient(#ff4a4a,#8a0e18)}
.gxbl-drop{position:absolute;width:7px;height:11px;border-radius:50% 50% 50% 50% / 60% 60% 40% 40%;background:radial-gradient(circle at 35% 35%,#ff7a7a,#a80e18 60%,#5a0008);box-shadow:0 0 4px rgba(255,40,40,.6)}
.gxbl-gem{display:flex;align-items:center;gap:14px;margin-top:4px;overflow:hidden;padding:10px 14px;border-radius:12px;background:rgba(255,255,255,.04);border:1.5px solid color-mix(in srgb,var(--c) 60%,transparent);opacity:0}
.gxbl-gem small{display:block;font:700 11px Inter,sans-serif;letter-spacing:2px;text-transform:uppercase}
.gxbl-gem b{display:block;font:800 19px Cinzel,serif;color:#fff}.gxbl-gem span{font:600 13px Inter,sans-serif;color:#e0d6ea}
.gxrk-rock{position:absolute;""")
rep("/* Sieg: Konfetti", r"""/* ---------- Event-Ergebnis-Fenster (Grundlage: Altar) ---------- */
function gxSnap(){ return (S.party || []).map(id => S.heroes[id]).filter(Boolean).map(h => ({h, hp:h.hp, mx:h.maxHp, gold:h.gold, gems:new Set(h.gems.map(g => g.id)), deck:new Map(h.deck.map(c => [c.id, c]))})); }
const GXT = {                                                          // Themen: Farbe, Titelfarbe, Partikel, Sound
  thorns:{c:'#7dd87a', fill:'linear-gradient(#ff6a5a,#b8252a)', snd:'vine'}, snow:{c:'#bfe6ff', fill:'linear-gradient(#ff6a5a,#b8252a)', snd:'snow'},
  blades:{c:'#d8dde6', fill:'linear-gradient(#ff6a5a,#b8252a)', snd:'blade'}, sand:{c:'#e8c070', fill:'linear-gradient(#ff6a5a,#b8252a)', snd:'sandfx'},
  smoke:{c:'#c58aff', fill:'linear-gradient(#ff6a5a,#b8252a)', snd:'smoke'}, crimson:{c:'#ff4a5a', fill:'linear-gradient(#ff3a4a,#6a0010)', snd:'drip'},
  gold:{c:'#ffd35a', fill:'linear-gradient(#ff6a5a,#b8252a)', snd:'coin'}, heal:{c:'#7dff9a', fill:'linear-gradient(#ff6a5a,#b8252a)', snd:'heal'},
  crystal:{c:'#8fe8ff', fill:'linear-gradient(#ff6a5a,#b8252a)', snd:'reveal'}, curse:{c:'#b06aff', fill:'linear-gradient(#ff6a5a,#b8252a)', snd:'curse'},
};
function gxPart(L, th, x, y, k, up){                                   // ein Themen-Partikel an einer Stelle der Leiste
  const p = document.createElement('i'); p.className = 'gxev-p gxev-' + th; L.appendChild(p); p.style.left = x + 'px'; p.style.top = y + 'px';
  const r = (a, b) => a + Math.random() * (b - a), d = r(500, 800) * k;
  const A = {
    thorns:[{transform:`translate(${r(-6, 6)}px,${r(-18, -10)}px) rotate(${r(-60, 60)}deg) scale(0)`, opacity:0}, {transform:`translate(0,0) rotate(${r(-30, 30)}deg) scale(1)`, opacity:1, offset:.3}, {transform:`translate(${r(-4, 4)}px,${r(4, 10)}px) rotate(${r(-40, 40)}deg) scale(.8)`, opacity:0}],
    snow:[{transform:`translate(${r(-10, 10)}px,-60px) scale(${r(.6, 1.2)})`, opacity:0}, {transform:'translate(0,0)', opacity:1, offset:.6}, {transform:`translate(${r(-12, 12)}px,${r(2, 10)}px) scale(.6)`, opacity:0}],
    blades:[{transform:'translateY(34px) scaleY(.2)', opacity:0}, {transform:'translateY(0) scaleY(1)', opacity:1, offset:.25}, {transform:'translateY(4px) scaleY(1)', opacity:1, offset:.6}, {transform:'translateY(34px) scaleY(.3)', opacity:0}],
    sand:[{transform:`translate(${r(-8, 8)}px,-40px)`, opacity:0}, {transform:'translate(0,0)', opacity:1, offset:.5}, {transform:`translate(${r(-6, 6)}px,${r(18, 30)}px)`, opacity:0}],
    smoke:[{transform:'translate(0,0) scale(.4)', opacity:0}, {transform:`translate(${r(-8, 8)}px,${r(-14, -8)}px) scale(1)`, opacity:.8, offset:.3}, {transform:`translate(${r(-16, 16)}px,${r(-40, -26)}px) scale(1.8)`, opacity:0}],
    crimson:[{transform:'translateY(0) scaleY(.4)', opacity:1}, {transform:'translateY(6px) scaleY(1.3)', opacity:1, offset:.25}, {transform:`translateY(${r(22, 34)}px)`, opacity:0}],
    heal:[{transform:'translateY(6px) scale(.5)', opacity:0}, {transform:`translateY(${r(-14, -6)}px) scale(1)`, opacity:1, offset:.4}, {transform:`translateY(${r(-34, -24)}px) scale(.6)`, opacity:0}],
    gold:[{transform:`translateY(${up ? 0 : 0}px) scale(.6)`, opacity:0}, {transform:`translate(${r(-10, 10)}px,${up ? r(-26, -16) : r(10, 18)}px) scale(1)`, opacity:1, offset:.4}, {transform:`translate(${r(-16, 16)}px,${up ? r(-44, -34) : r(30, 40)}px) scale(.7)`, opacity:0}],
  }[th] || [{opacity:1}, {opacity:0}];
  p.animate(A, {duration:d, easing:'ease-out', fill:'forwards'}); setTimeout(() => p.remove(), d + 50);
}
function gxEvShow(snap, cfg = {}){
  if(gxOff() || !snap) return 0;
  const th = cfg.theme || 'smoke', TH = GXT[th] || GXT.smoke, col = cfg.col || TH.c, k = gxK() * 0.9;
  const mineRows = snap.filter(s => mine(s.h.id));
  const bars = mineRows.filter(s => s.h.hp !== s.hp || s.h.maxHp !== s.mx), golds = mineRows.filter(s => s.h.gold !== s.gold);
  const gems = [], cards = [];
  mineRows.forEach(s => { s.h.gems.forEach(g => { if(!s.gems.has(g.id)) gems.push({h:s.h, g}); });
    s.deck.forEach((c, id) => { if(!s.h.deck.some(x => x.id === id)) cards.push({h:s.h, c, lost:true}); });
    s.h.deck.forEach(c => { if(!s.deck.has(c.id)) cards.push({h:s.h, c, lost:false}); }); });
  const notes = cfg.notes || [];
  if(!bars.length && !golds.length && !gems.length && !cards.length && !notes.length) return 0;
  const many = mineRows.length > 1;
  let t = 380 * k; const tBar = t; if(bars.length) t += 1500 * k; const tGold = t; if(golds.length) t += 900 * k;
  const tGem = t; t += gems.length * 420 * k + (gems.length ? 250 * k : 0); const tCard = t; const addN = cards.filter(x => !x.lost).length; t += cards.length ? 1000 * k : 0; if(addN) t += 1500 * k;   // neue Karten: länger lesbar, dann wegfliegen
  const tNote = t; t += notes.length * 260 * k + (notes.length ? 200 * k : 0);
  const T = t + (addN ? 450 : 1400) * k, L = gxLayer('gxtop', T + 80); gxEvLayer = L;
  gxEvLater(() => { if(!L.isConnected) return;                         // 02.12.: Aufbau erst nach dem ersten Frame – die Reaktion auf den Klick wird zuerst gezeichnet
  const dim = document.createElement('div'); dim.className = 'gxrk-dim'; L.appendChild(dim); dim.animate([{opacity:0}, {opacity:1, offset:.06}, {opacity:1, offset:.9}, {opacity:0}], {duration:T, fill:'forwards'});
  const box = document.createElement('div'); box.className = 'gxrk gxbl gxev'; box.style.setProperty('--tc', col); L.appendChild(box);
  const maxM = s => Math.max(s.mx, s.h.maxHp);
  box.innerHTML = `<div class="gxrk-t" style="color:${col}">${cfg.title || ''}</div>`
    + bars.map((s, i) => `<div class="gxrk-row gxbl-row" data-b="${i}"><b>${s.h.name}</b><div class="gxev-track"><div class="gxrk-bar" style="width:${s.mx / maxM(s) * 100}%"><i class="gxrk-chip" style="width:${s.hp / s.mx * 100}%"></i><i class="gxrk-fill" style="width:${s.hp / s.mx * 100}%;background:${TH.fill}"></i><span>${s.hp} / ${s.mx}</span></div></div><i class="gxbl-dmg"></i></div>`).join('')
    + golds.map((s, i) => `<div class="gxev-gold" data-g="${i}">${many ? `<small>${s.h.name}</small>` : ''}<span class="gxev-coin">${coinIcon}</span><b>${s.gold}</b><i class="gxev-gd"></i></div>`).join('')
    + gems.map((x, i) => `<div class="gxbl-gem" data-m="${i}" style="--c:${gemColor(x.g)}"><div class="gxbl-ic">${gemSVG(x.g, 46)}</div><div><small style="color:${gemColor(x.g)}">${many ? x.h.name + ': ' : ''}${x.g.rune ? 'Rune' : RARITY[gemRarity(x.g)].name + ' gem'}</small><b>${x.g.rune ? RUNE_TYPES[x.g.type].name : gemTitle(x.g).replace(RARITY[gemRarity(x.g)].name + ' ', '')}</b><span>${x.g.rune ? RUNE_TYPES[x.g.type].fx : gemFx(x.g)}</span></div></div>`).join('')
    + (cards.length ? `<div class="gxev-cards">${cards.map((x, i) => `<div class="gxev-card ${x.lost ? (CARDS[x.c.key] && CARDS[x.c.key].type === 'curse' ? 'lost good' : 'lost') : 'add'}" data-c="${i}"><div class="gxev-cw"></div><small>${many ? x.h.name + ': ' : ''}${x.lost ? (CARDS[x.c.key] && CARDS[x.c.key].type === 'curse' ? 'removed' : 'lost') : 'added'}</small></div>`).join('')}</div>` : '')
    + notes.map(n => `<div class="gxev-note"><i style="background:${col}"></i>${n}</div>`).join('');
  box.querySelectorAll('.gxev-card').forEach((el, i) => { const ce = makeCard(cards[i].c); el.querySelector('.gxev-cw').appendChild(ce); });
  if(gems.length > 2){ const gw = document.createElement('div'); gw.className = 'gxev-gems'; box.querySelectorAll('.gxbl-gem').forEach(g => gw.appendChild(g)); const after = box.querySelector('.gxev-cards') || box.querySelector('.gxev-note'); after ? box.insertBefore(gw, after) : box.appendChild(gw); }
  { const hh = box.offsetHeight, lim = innerHeight * .9; if(hh > lim) box.style.zoom = String(lim / hh); }
  /* 08.12.: Fenster per CSS zentriert (inset:0, margin:auto) statt translate(-50%) und nur beim Ein-/Ausblenden animiert – sonst lag der Text dauerhaft auf einer Halbpixel-Ebene (Karten verwaschen) */
  box.style.opacity = 1;
  box.animate([{opacity:0, transform:'translateY(4%) scale(.94)'}, {opacity:1, transform:'none'}], {duration:Math.max(60, T * .05), fill:'backwards'});
  box.animate([{opacity:1, transform:'none'}, {opacity:0, transform:'translateY(-2%)'}], {duration:Math.max(60, T * .1), delay:T * .9, fill:'forwards'});
  const show = (el, at) => el.animate([{opacity:0, maxHeight:'0px', transform:'scale(.94)'}, {opacity:.45, maxHeight:'200px', transform:'scale(.96)', offset:.35}, {opacity:1, maxHeight:'200px', transform:'none'}], {duration:520 * k, delay:at, fill:'both', easing:'ease-out'});
  const snd = (n, o) => { if(!L.isConnected) return; try { AUDIO.sfx(n, o); } catch(e){} };   // abgebrochenes Fenster bleibt still
  /* HP / max HP */
  bars.forEach((s, i) => {
    const row = box.querySelector(`[data-b="${i}"]`), bar = row.querySelector('.gxrk-bar'), fill = row.querySelector('.gxrk-fill'), chip = row.querySelector('.gxrk-chip'), lab = row.querySelector('span'), dmg = row.querySelector('.gxbl-dmg');
    const h = s.h, d = h.hp - s.hp, dm = h.maxHp - s.mx, M = maxM(s), steps = 8, dur = 1100 * k, t0 = tBar + i * 120 * k;
    const healTh = d > 0 ? 'heal' : th;
    if(d){ fill.style.transition = `width ${dur / steps / 1000 * 1.1}s linear`;
      if(d > 0) chip.style.background = 'rgba(125,255,154,.55)';
      for(let j = 1; j <= steps; j++) setTimeout(() => { const v = Math.round(s.hp + d * j / steps), mxNow = j === steps && dm ? s.mx : s.mx; fill.style.width = v / mxNow * 100 + '%'; if(d > 0) chip.style.width = v / mxNow * 100 + '%'; lab.textContent = `${v} / ${s.mx}`; if(j === steps && d < 0) setTimeout(() => chip.style.width = v / s.mx * 100 + '%', 220 * k); }, t0 + dur * j / steps);
      for(let q = 0; q < 14; q++) setTimeout(() => { const br = bar.getBoundingClientRect(), fr = fill.getBoundingClientRect(); const x = (healTh === 'heal' ? br.left + Math.random() * fr.width : fr.left + Math.max(10, fr.width) * (.3 + Math.random() * .7)), y = healTh === 'blades' ? br.top + br.height / 2 : healTh === 'smoke' || healTh === 'heal' ? br.top : br.bottom - 3; gxPart(L, healTh, x, y, k); }, t0 + Math.random() * dur * .85);
      bar.animate([{boxShadow:`0 0 0 0 transparent`}, {boxShadow:`0 0 16px 2px ${d > 0 ? '#7dff9a' : col}`, offset:.5}, {boxShadow:'0 0 0 0 transparent'}], {duration:dur, delay:t0, fill:'both'});
      setTimeout(() => snd(d > 0 ? 'heal' : TH.snd), t0); if(d < 0) setTimeout(() => snd(TH.snd), t0 + dur * .5);
    }
    if(dm){ const ta = t0 + (d ? dur + 150 * k : 0);
      setTimeout(() => {
        const w = h.maxHp / M * 100;
        if(dm < 0){ const cut = document.createElement('i'); cut.className = 'gxev-cut'; cut.style.left = (h.maxHp / s.mx * 100) + '%'; cut.style.setProperty('--cc', col); bar.appendChild(cut);
          snd('crack'); cut.animate([{opacity:0}, {opacity:1, offset:.15}, {opacity:1, transform:'translate(0,0) rotate(0)', offset:.4}, {opacity:0, transform:'translate(12px,26px) rotate(14deg)'}], {duration:700 * k, fill:'forwards'});
          setTimeout(() => { bar.style.transition = `width ${.35 * k}s ease-in`; bar.style.width = w + '%'; fill.style.width = h.hp / h.maxHp * 100 + '%'; chip.style.width = h.hp / h.maxHp * 100 + '%'; cut.remove(); }, 380 * k);
        } else { snd('heal'); bar.style.transition = `width ${.5 * k}s ease-out`; bar.style.width = w + '%'; fill.style.width = h.hp / h.maxHp * 100 + '%'; chip.style.width = h.hp / h.maxHp * 100 + '%';
          bar.animate([{boxShadow:'0 0 0 0 transparent'}, {boxShadow:'0 0 18px 3px #7dff9a', offset:.4}, {boxShadow:'0 0 0 0 transparent'}], {duration:800 * k}); }
        lab.textContent = `${h.hp} / ${h.maxHp}`;
      }, ta);
    }
    const parts = [d ? `${d > 0 ? '+' : '−'}${Math.abs(d)} HP` : '', dm ? `${dm > 0 ? '+' : '−'}${Math.abs(dm)} max HP` : ''].filter(Boolean).join(', ');
    dmg.textContent = parts; dmg.style.color = d > 0 || dm > 0 ? '#7dff9a' : '#ff6a6a';
    dmg.animate([{opacity:0, transform:'translateY(-4px)'}, {opacity:1, transform:'translateY(0)', offset:.3}, {opacity:1}], {duration:700 * k, delay:t0 + (d ? dur : 0) + (dm ? 600 * k : 0) + 100 * k, fill:'both'});
  });
  /* Gold */
  golds.forEach((s, i) => {
    const el = box.querySelector(`[data-g="${i}"]`), num = el.querySelector('b'), gd = el.querySelector('.gxev-gd'), d = s.h.gold - s.gold, at = tGold + i * 120 * k;
    show(el, at);
    setTimeout(() => { snd(d > 0 ? 'sell' : 'coinloss'); const n = 10; for(let j = 1; j <= n; j++) setTimeout(() => num.textContent = Math.round(s.gold + d * j / n), j * 45 * k);
      const r = el.querySelector('.gxev-coin').getBoundingClientRect();
      for(let q = 0; q < 8; q++) setTimeout(() => { const c = document.createElement('i'); c.className = 'gx-coin gxev-fc'; c.innerHTML = coinIcon; L.appendChild(c);
        const x = r.left + r.width / 2, y = r.top + r.height / 2, dx = (Math.random() - .5) * 60, dy = d > 0 ? -50 - Math.random() * 20 : 46 + Math.random() * 20;
        c.animate(d > 0 ? [{transform:`translate(${x + dx}px,${y + 40}px) scale(.6)`, opacity:0}, {transform:`translate(${x + dx * .5}px,${y + 10}px) scale(1)`, opacity:1, offset:.5}, {transform:`translate(${x}px,${y}px) scale(.6)`, opacity:0}]
          : [{transform:`translate(${x}px,${y}px) scale(.8)`, opacity:1}, {transform:`translate(${x + dx * .5}px,${y - 14}px) scale(1)`, opacity:1, offset:.3}, {transform:`translate(${x + dx}px,${y + dy}px) scale(.7)`, opacity:0}], {duration:700 * k, easing:'ease-out', fill:'forwards'}); setTimeout(() => c.remove(), 750 * k); }, q * 55 * k);
    }, at + 250 * k);
    gd.textContent = `${d > 0 ? '+' : '−'}${Math.abs(d)}`; gd.style.color = d > 0 ? '#ffd770' : '#ff6a6a';
    gd.animate([{opacity:0}, {opacity:1, offset:.4}, {opacity:1}], {duration:600 * k, delay:at + 650 * k, fill:'both'});
  });
  /* Gems */
  gems.forEach((x, i) => { const el = box.querySelector(`[data-m="${i}"]`), at = tGem + i * 420 * k, gc = gemColor(x.g);
    show(el, at); el.querySelector('.gxbl-ic').animate([{transform:'scale(.3) rotate(-30deg)'}, {transform:'scale(1.25) rotate(6deg)', filter:`drop-shadow(0 0 16px ${gc})`, offset:.5}, {transform:'scale(1)', filter:`drop-shadow(0 0 8px ${gc})`}], {duration:620 * k, delay:at, fill:'both'});
    setTimeout(() => snd('reveal'), at); });
  /* Karten */
  if(cards.length){ const wrapEl = box.querySelector('.gxev-cards'); show(wrapEl, tCard);
    cards.forEach((x, i) => { const el = box.querySelector(`[data-c="${i}"]`), cw = el.querySelector('.gxev-cw'), at = tCard + 350 * k + i * 160 * k;
      if(x.lost){ setTimeout(() => { if(th === 'sand') snd('sandfx');
          if(th === 'sand'){ cw.animate([{transform:'translateY(0)', clipPath:'inset(0 0 0 0)'}, {transform:'translateY(50px)', clipPath:'inset(0 0 100% 0)'}], {duration:900 * k, easing:'ease-in', fill:'forwards'});
            const r = cw.getBoundingClientRect(); for(let q = 0; q < 16; q++) setTimeout(() => gxPart(L, 'sand', r.left + Math.random() * r.width, r.bottom - 6, k), q * 50 * k); }
          else gxPoofFx(cw.querySelector('.card')), cw.style.visibility = 'hidden'; }, at); }
      else { const an = cw.animate([{transform:'translateY(-40px) scale(.7) rotate(-8deg)', opacity:0, filter:'brightness(2)'}, {transform:'translateY(4px) scale(1.04)', opacity:1, filter:`drop-shadow(0 0 16px ${col}) brightness(1.2)`, offset:.6}, {transform:'none', opacity:1, filter:'none'}], {duration:600 * k, delay:at, fill:'both'}); /* Endzustand ohne filter/transform: Karte bleibt scharf, Glow per box-shadow (evcard) */ an.finished.then(() => an.cancel(), () => {}); setTimeout(() => snd(th === 'curse' ? 'curse' : 'whoosh', {d:.35, v:.3}), at);
        setTimeout(() => {                                             // nach dem Lesen: zum Deck nach unten rechts
          const ce = cw.querySelector('.card'); if(!ce) return; const dp = $('#drawPile'), dr = dp && dp.getBoundingClientRect();
          const tx = dr && dr.width ? dr.left + dr.width / 2 : innerWidth - 90, ty = dr && dr.width ? dr.top + dr.height / 2 : innerHeight - 100;
          const {box: b, r} = gxClone(ce, L); cw.style.visibility = 'hidden'; snd('whoosh', {d:.5, v:.35});
          const x1 = tx - (r.left + r.width / 2), y1 = ty - (r.top + r.height / 2);
          b.animate(gxArc(0, 0, x1, y1, 120, 12).map(([x, y, q]) => ({transform:`translate(${x}px,${y}px) rotate(${q * 20}deg) scale(${1 - .7 * q})`, opacity:q > .9 ? 1 - (q - .9) * 10 : 1})), {duration:750 * k, easing:'cubic-bezier(.35,0,.25,1)', fill:'forwards'});
        }, at + 2200 * k); }
    }); }
  /* Hinweise */
  box.querySelectorAll('.gxev-note').forEach((el, i) => { show(el, tNote + i * 260 * k); setTimeout(() => snd('bump'), tNote + i * 260 * k); });
  });
  return T;
}
let gxEvLayer = null;
const gxEvLater = f => requestAnimationFrame(() => setTimeout(() => { try { f(); } catch(e){ console.error(e); } }, 0));
const gxWait = ms => ms ? new Promise(r => setTimeout(r, ms)) : null;
const GXS = () => { try { return gxSnap(); } catch(e){ return null; } };
let gxEvUntil = 0;
const GXE = (sn, cfg) => {                                             // Ergebnis-Fenster laufen nacheinander, nie übereinander
  const run = () => { try { const T = gxEvShow(sn, cfg) || 0; if(T) gxEvUntil = performance.now() + T + 120; return T; } catch(e){ console.error(e); return 0; } };
  const wait = gxEvUntil - performance.now();
  if(wait > 0 && !gxOff() && playerSlots().length < 2){                  // 02.12.: Solo wartet nicht auf das alte Fenster – es wird sofort abgelöst (Koop unverändert)
    if(gxEvLayer){ gxEvLayer.remove(); gxEvLayer = null; } gxEvUntil = 0; return run(); }
  if(wait <= 0 || gxOff()) return run();
  setTimeout(run, wait); return wait + 2600;
};
/* Sieg: Konfetti""")
rep(".gxrk-rock{position:absolute;", """.gxev{max-width:520px;left:0;right:0;top:0;bottom:0;margin:auto;width:fit-content;height:fit-content}.gxev .gxbl-row{width:360px}
.gxev-track{width:100%;display:flex}.gxev .gxrk-bar{flex:none;overflow:visible}.gxev .gxrk-bar>i,.gxev .gxrk-bar>span{border-radius:10px}
.gxev-cut{position:absolute;top:-2px;bottom:-2px;right:-2px;border-radius:0 12px 12px 0;background:repeating-linear-gradient(-60deg,color-mix(in srgb,var(--cc) 70%,#000) 0 6px,color-mix(in srgb,var(--cc) 40%,#000) 6px 12px);border:2px solid #000;box-shadow:0 0 12px var(--cc);opacity:0}
.gxev-gold{display:flex;align-items:center;justify-content:center;gap:8px;font:800 20px Inter,sans-serif;color:#ffd770;text-shadow:0 1px 3px #000;overflow:hidden}
.gxev-gold small{font:700 12px Inter,sans-serif;color:#cfc2d8;margin-right:6px}.gxev-coin svg{width:24px;height:24px;display:block}.gxev-gd{font-style:normal;font-size:16px;opacity:0}
.gxev .gxbl-gem{width:360px;box-sizing:border-box}
.gxev-gems{display:grid;grid-template-columns:1fr 1fr;gap:8px;width:520px}.gxev-gems .gxbl-gem{width:auto;margin:0;padding:8px 10px;gap:10px}.gxev-gems .gxbl-ic svg{width:34px;height:34px}.gxev-gems .gxbl-gem b{font-size:15px}.gxev-gems .gxbl-gem span{font-size:11.5px}
.gxev{max-width:580px}
.gxev-cards{display:flex;justify-content:center;gap:16px;overflow:visible}
.gxev-card{display:flex;flex-direction:column;align-items:center;gap:4px}.gxev-card small{font:700 11px Inter,sans-serif;letter-spacing:1.5px;text-transform:uppercase;color:#cfc2d8}
.gxev-card.lost small{color:#ff8a7a}.gxev-card.lost.good small{color:#7dff9a}.gxev-card.add small{color:var(--tc)}
.gxev-cw{width:105px;height:161px;position:relative;margin-bottom:6px}.gxev-cw .card{transform:scale(.75);transform-origin:0 0;margin:0;position:absolute;left:0;top:0}
.gxev-note{display:flex;align-items:center;gap:10px;max-width:400px;font:600 14px Inter,sans-serif;color:#efe6ff;overflow:hidden;align-self:center}
.gxev-note i{flex:none;width:8px;height:8px;border-radius:50%;box-shadow:0 0 8px currentColor}
.gxev-p{position:absolute;pointer-events:none}
.gxev-thorns{width:12px;height:12px;margin:-6px;background:conic-gradient(from 200deg,#3a8a3a 0 25%,transparent 0);clip-path:polygon(50% 0,62% 45%,100% 50%,62% 58%,50% 100%,38% 58%,0 50%,38% 45%);background:#5acb4a;box-shadow:0 0 6px #2a6a2a}
.gxev-snow{width:9px;height:9px;margin:-4px;border-radius:50%;background:radial-gradient(circle,#fff,#cfeaff 60%,transparent 70%);box-shadow:0 0 6px #bfe6ff}
.gxev-blades{width:6px;height:30px;margin:-15px -3px;background:linear-gradient(#f4f8ff,#8a96a8);clip-path:polygon(50% 0,100% 100%,0 100%);transform-origin:50% 100%}
.gxev-sand{width:4px;height:4px;margin:-2px;border-radius:50%;background:#e8c070;box-shadow:0 0 3px #a87a30}
.gxev-smoke{width:18px;height:18px;margin:-9px;border-radius:50%;background:radial-gradient(circle,rgba(197,138,255,.8),rgba(120,60,200,.3) 55%,transparent 70%);filter:blur(1px)}
.gxev-crimson{width:7px;height:11px;margin:-1px -3px;border-radius:50% 50% 50% 50% / 60% 60% 40% 40%;background:radial-gradient(circle at 35% 35%,#ff5a6a,#7a0010 65%)}
.gxev-heal{width:10px;height:10px;margin:-5px;background:#7dff9a;clip-path:polygon(38% 0,62% 0,62% 38%,100% 38%,100% 62%,62% 62%,62% 100%,38% 100%,38% 62%,0 62%,0 38%,38% 38%);filter:drop-shadow(0 0 4px #7dff9a)}
.gxev-gold{}
.gxev-fc{position:absolute;left:-11px;top:-11px}
.gxrk-rock{position:absolute;""")
