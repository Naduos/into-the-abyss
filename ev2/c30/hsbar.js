/* 25.12.: Sichtbare Scrollleiste. Native Leisten sind im Spiel ueberall aus (noscroll.js), deshalb eine eigene:
   nur da, wenn nicht alles passt. Ziehen, Klick in die Bahn, Pfeile, Mausrad, Touch, Tastatur.
   Heldenwahl: Leiste neben der Heldenliste. Alle anderen Listen (SB_LISTS): innen am rechten Rand, die Liste rueckt um --sbp ein.
   Neue Liste mit overflow-y:auto -> Selektor in SB_LISTS eintragen (Test: tests/scrollbar_t.py meldet Listen ohne Leiste). */
const SB_LISTS = ['#viewer .vgrid', '#viewer .tpl-deck', '#viewer .tpl-left', '.tpl-tut .tpl-tpage', '#gemScreen .gs-deck', '#gemScreen .gs-bag', '#gemScreen .gx-fuse', '#upGrid', '#achWin .ach-body', '.pf-b', '#achWin .cz-grid',
  '#lbWin .lb-body', '#rsDeck .lb-body', '#shopSell', '.shx-ui', '.ev2-scroll', '.evm-scroll', '.dmod-grid', '.anf-scroll', '#heroSelect .hs-deck', '#rbPick .rp-grid', '#soulPick .sp-inner', '#muTree .mu-abl', '.mu-cg', '#muLvl .cz-rg', '#clWin .cl-body', '#skGift .skg-l'].join(',');
if(typeof showHeroSelect === 'function'){
  const STEP = 69;   // eine Heldenzeile
  const UP = '<svg viewBox="0 0 14 10" aria-hidden="true"><path d="M2 7.5L7 2.5L12 7.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const DOWN = UP.replace('M2 7.5L7 2.5L12 7.5', 'M2 2.5L7 7.5L12 2.5');
  const all = new Set();   // Listen mit Leiste
  /* Fenster neu gezeichnet (z. B. Inventar, wenn ein Mitspieler etwas tut): die neue Liste bekommt noch vor dem naechsten Bild denselben Einzug,
     und eine ans Ende gescrollte Liste bleibt am Ende (ohne Einzug war sie kuerzer und die Position abgeschnitten) */
  addEventListener('resize', () => all.forEach(g => { if(g.isConnected) g._hsbar(); else all.delete(g); }));   // 30.12. Speicherleck: ein Hoerer fuer alle, frueher blieb je Liste einer haengen und hielt den alten Bildschirm fest
  const roots = new WeakSet(), kind = g => g.className.replace(/\s*hs-barred/, '');
  const watch = g => { const R = g.parentElement && g.parentElement.closest('[id]'); if(!R || roots.has(R)) return; roots.add(R);
    new MutationObserver(() => { const old = [...all].filter(o => !o.isConnected && o._hsRoot === R); if(!old.length) return;
      for(const o of old){ all.delete(o); if(o._hsBarEl.hidden) continue; const n = [...R.querySelectorAll(SB_LISTS)].find(x => !x._hsbar && kind(x) === kind(o)); if(!n) continue;
        const end = n.scrollTop > 0 && n.scrollTop >= n.scrollHeight - n.clientHeight - 2; n.style.setProperty('--sbp', o.style.getPropertyValue('--sbp')); n.classList.add('hs-barred');
        if(end && o._hsTop > n.scrollTop) n.scrollTop = o._hsTop; }
      find(); }).observe(R, {childList:true}); };
  const build = (g, inn) => {
    const bar = document.createElement('div'); bar.className = 'hs-sbar' + (inn ? ' inn' : ''); bar.tabIndex = 0; bar.hidden = true;
    bar.setAttribute('role', 'scrollbar'); bar.setAttribute('aria-orientation', 'vertical'); bar.setAttribute('aria-label', inn ? 'Scroll the list' : 'Scroll the hero list'); bar.setAttribute('aria-valuemin', '0'); bar.setAttribute('aria-valuemax', '100');
    bar.innerHTML = `<button type="button" tabindex="-1" class="hs-sb-btn up b-no" aria-label="Scroll up">${UP}</button><div class="hs-sb-track"><div class="hs-sb-thumb"><i></i></div></div><button type="button" tabindex="-1" class="hs-sb-btn down b-no" aria-label="Scroll down">${DOWN}</button>`;
    g.parentElement.appendChild(bar);
    const track = bar.querySelector('.hs-sb-track'), thumb = track.firstChild, up = bar.firstChild, down = bar.lastChild;
    const max = () => g.scrollHeight - g.clientHeight;
    const go = (top, smooth) => g.scrollTo({top, behavior:smooth ? 'smooth' : 'instant'});
    let th = 0, drag = null, tH = '';
    const paint = () => {
      const m = drag ? drag.m : max(), t = Math.max(0, Math.min(m, g.scrollTop)), H = drag ? drag.H : track.clientHeight;   // beim Ziehen gelten die Masse vom Anfang: kein Nachmessen je Bild
      if(!drag){ th = Math.min(H, Math.max(inn && H < 150 ? 26 : 48, Math.round(H * g.clientHeight / g.scrollHeight))); if(tH !== th + 'px') thumb.style.height = tH = th + 'px'; }
      thumb.style.transform = `translateY(${m > 0 ? ((H - th) * t / m).toFixed(1) : 0}px)`;
      up.classList.toggle('off', t < 2); down.classList.toggle('off', t > m - 2); bar.classList.toggle('below', t < m - 2);
      bar.setAttribute('aria-valuenow', m > 0 ? Math.round(t / m * 100) : 0);
    };
    const place = () => {   // innen am rechten Rand; ueber Rechtecke, weil manche Listen ein eigenes zoom haben
      const P = bar.offsetParent; if(!P) return;
      const a = g.getBoundingClientRect(), b = P.getBoundingClientRect(), k = b.width / P.offsetWidth || 1, h = a.height / k, mini = h < 190, w = mini ? 12 : 18, bw = parseFloat(getComputedStyle(g).borderRightWidth) || 0;
      bar.classList.toggle('mini', mini); g.style.setProperty('--sbp', (w + 8) + 'px');
      bar.style.width = w + 'px'; bar.style.height = (h - 8 - bw * 2) + 'px'; bar.style.top = ((a.top - b.top) / k - P.clientTop + P.scrollTop + 4 + bw) + 'px'; bar.style.left = ((a.right - b.left) / k - P.clientLeft + P.scrollLeft - w - 3 - bw) + 'px';
    };
    const fit = () => {
      if(!g.clientHeight){ if(inn) bar.hidden = true; return; }                     // Bildschirm gerade unsichtbar
      if(!bar.isConnected && g.parentElement) g.parentElement.appendChild(bar);
      const need = max() > 4 && (!inn || /auto|scroll/.test(getComputedStyle(g).overflowY));
      if(need !== !bar.hidden || need !== g.classList.contains('hs-barred')){ bar.hidden = !need; g.classList.toggle('hs-barred', need); }
      if(!need) return;
      if(inn){ place(); paint(); return; }
      const k = typeof stageScale === 'function' ? stageScale() : 1;
      const w = Math.round(Math.max(26, Math.min(40, 20 / (k || 1))));    // auf kleinen Bildschirmen breiter, damit man sie greifen kann
      g.parentElement.style.setProperty('--sbw', w + 'px');
      bar.style.top = g.offsetTop + 'px'; bar.style.height = g.offsetHeight + 'px'; bar.style.left = (g.offsetLeft + g.offsetWidth + 2) + 'px';
      paint();
    };
    let pq = 0; const ruhe = () => { try { HR6.ruhe(220); } catch(e){} };
    let q = 0; const later = () => { if(!q) q = requestAnimationFrame(() => { q = 0; fit(); }); };
    g.addEventListener('scroll', () => { g._hsTop = g.scrollTop; if(!inn) ruhe(); if(!bar.hidden && !pq) pq = requestAnimationFrame(() => { pq = 0; paint(); }); }, {passive:true});
    g.addEventListener('transitionend', later);
    const ro = new ResizeObserver(later); ro.observe(g); if(!inn){ const rows = () => g.querySelectorAll('.hs-row').forEach(r => ro.observe(r)); rows(); new MutationObserver(() => { rows(); later(); }).observe(g, {childList:true, subtree:true}); }
    if(inn){ new MutationObserver(later).observe(g, {childList:true, subtree:true}); bar.addEventListener('click', ev => ev.stopPropagation()); }
    thumb.addEventListener('pointerdown', ev => { if(ev.button) return; ev.preventDefault(); ev.stopPropagation(); bar.focus({preventScroll:true});
      const r = track.getBoundingClientRect(); drag = {y:ev.clientY, top:g.scrollTop, k:r.height / track.offsetHeight || 1, m:max(), H:track.clientHeight}; thumb.setPointerCapture(ev.pointerId); bar.classList.add('drag'); });
    thumb.addEventListener('pointermove', ev => { if(!drag) return; if(!inn) ruhe(); go(drag.top + (ev.clientY - drag.y) / drag.k * drag.m / Math.max(1, drag.H - th)); });
    const stop = () => { if(!drag) return; drag = null; later(); bar.classList.remove('drag'); };
    thumb.addEventListener('pointerup', stop); thumb.addEventListener('pointercancel', stop); thumb.addEventListener('lostpointercapture', stop);
    track.addEventListener('pointerdown', ev => { if(ev.button || thumb.contains(ev.target)) return; ev.preventDefault(); bar.focus({preventScroll:true});
      go(g.scrollTop + (ev.clientY < thumb.getBoundingClientRect().top ? -1 : 1) * g.clientHeight * .85, true); });
    up.addEventListener('click', () => go(g.scrollTop - STEP * 2, true)); down.addEventListener('click', () => go(g.scrollTop + STEP * 2, true));
    bar.addEventListener('wheel', ev => { ev.preventDefault(); go(g.scrollTop + ev.deltaY * (ev.deltaMode === 1 ? 40 : 1)); }, {passive:false});
    const key = ev => {
      const d = {ArrowUp:-STEP, ArrowDown:STEP, PageUp:-g.clientHeight * .85, PageDown:g.clientHeight * .85, Home:-1e6, End:1e6}[ev.key];
      if(d === undefined || ev.ctrlKey || ev.altKey || ev.metaKey || bar.hidden) return;
      ev.preventDefault(); go(g.scrollTop + d, true);
    };
    bar.addEventListener('keydown', key);
    all.add(g); g._hsKey = key; g._hsBarEl = bar;
    if(inn){ g._hsRoot = g.parentElement && g.parentElement.closest('[id]'); watch(g); }
    g._hsbar = later;
  };
  document.addEventListener('keydown', ev => {                        // ohne Fokus: die Liste unter der Maus, sonst die groesste, die wirklich vorne liegt
    if(ev.defaultPrevented || ev.target !== document.body || !/^(Arrow(Up|Down)|Page|Home|End)/.test(ev.key)) return;
    let best = null, size = 0;
    all.forEach(g => { if(!g.isConnected){ all.delete(g); return; } if(g._hsBarEl.hidden || !g.clientHeight) return;
      const r = g.getBoundingClientRect(), x = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2), n = g.matches(':hover') || g._hsBarEl.matches(':hover') ? 1e9 : r.width * r.height; if(x && g.contains(x) && n > size){ best = g; size = n; } });
    if(best) best._hsKey(ev);
  });
  /* Oeffnungs-Animationen eines Fensters aendern den Bezugsrahmen der Leiste -> danach neu ansetzen */
  document.addEventListener('animationend', ev => { all.forEach(g => { if(ev.target.contains && ev.target.contains(g)) g._hsbar(); }); }, true);
  /* Listen entstehen erst beim Oeffnen eines Fensters: nach Klick/Taste nachsehen, sonst nur alle 0,8 s (reine Suche, kein Layout) */
  const find = () => { document.querySelectorAll(SB_LISTS).forEach(g => { if(!g._hsbar) build(g, true); else if(g._hsBarEl.isConnected) return; g._hsbar(); }); };
  const soon = () => { requestAnimationFrame(find); setTimeout(find, 120); };
  window.sbSoon = soon;   // Fenster, die ohne Klick aufgehen (Antwort vom Server)
  addEventListener('click', soon, true); addEventListener('keyup', soon, true); setInterval(() => { if(document.hidden) return; find();
    all.forEach(g => { if(!g.isConnected) all.delete(g); else if(!g._hsBarEl.hidden) g._hsbar(); }); }, 800);   // Liste kuerzer geworden (Filter): Leiste geht wieder
  const _shs = showHeroSelect; showHeroSelect = function(){
    const r = _shs.apply(this, arguments);
    try { const el = document.getElementById('heroSelect'), g = el && el.querySelector('.hs-grid'); if(g){ if(!g._hsbar) build(g); g._hsbar(); } } catch(e){ console.error(e); }
    return r;
  };
  const st = document.createElement('style'); st.id = 'hsbarCss'; st.textContent = `
#heroSelect .hs-left{position:relative}
#heroSelect .hs-grid.hs-barred{margin-right:var(--sbw,26px)!important;padding-right:4px!important}
.hs-sbar:not(#_){position:absolute;z-index:3;width:calc(var(--sbw,26px) - 4px);display:flex;flex-direction:column;align-items:center;gap:3px;outline:none;touch-action:none;user-select:none}
.hs-sbar:not(#_)[hidden]{display:none}
html body .hs-sbar:not(#_):not(#__) button.hs-sb-btn{all:unset;box-sizing:border-box;flex:none;width:100%;height:24px;display:flex;align-items:center;justify-content:center;border-radius:7px;cursor:pointer;color:#ffd46a;background:linear-gradient(#3a2a40,#1c1224);border:2px solid #0e0712;box-shadow:inset 0 0 0 1px rgba(232,184,74,.5)}
html body .hs-sbar:not(#_):not(#__) button.hs-sb-btn:hover{color:#fff0b8;background:linear-gradient(#52395a,#281a32)}
html body .hs-sbar:not(#_):not(#__) button.hs-sb-btn.off{color:#6a5c74;box-shadow:inset 0 0 0 1px rgba(232,184,74,.18);cursor:default}
.hs-sbar:not(#_) .hs-sb-btn svg{width:14px;height:10px;display:block}
.hs-sbar:not(#_).below .hs-sb-btn.down svg{animation:hsSbMore 1.8s ease-in-out infinite}
@keyframes hsSbMore{0%,100%{transform:translateY(-1px)}50%{transform:translateY(2.5px)}}
.hs-sbar:not(#_) .hs-sb-track{flex:1;min-height:0;width:100%;position:relative;border-radius:9px;cursor:pointer;background:#140c1a;border:2px solid #0e0712;box-sizing:border-box;box-shadow:inset 0 0 0 1px rgba(232,184,74,.34)}
.hs-sbar:not(#_) .hs-sb-thumb{position:absolute;left:1px;right:1px;top:0;border-radius:7px;cursor:grab;touch-action:none;background:linear-gradient(90deg,#f0c464,#c8923a 45%,#8a5e22);border:2px solid #2a1a08;box-sizing:border-box;will-change:transform}
.hs-sbar:not(#_) .hs-sb-thumb i{position:absolute;left:3px;right:3px;top:50%;height:2px;margin-top:-1px;border-radius:2px;background:#4a300c;box-shadow:0 -5px 0 #4a300c,0 5px 0 #4a300c}
.hs-sbar:not(#_) .hs-sb-thumb:hover,.hs-sbar:not(#_).drag .hs-sb-thumb{background:linear-gradient(90deg,#ffdc88,#dca648 45%,#9e6e2a)}
.hs-sbar:not(#_).drag .hs-sb-thumb{cursor:grabbing}
.hs-sbar:not(#_):focus-visible .hs-sb-track{box-shadow:inset 0 0 0 1px #ffd46a,0 0 0 2px #fff}
.hs-barred:not(.hs-grid){padding-right:var(--sbp,26px)!important}
.hs-sbar.inn:not(#_):not(#__):not(#___){z-index:4;position:absolute!important;margin:0!important;padding:0!important;max-width:none!important}
#lbWin:has(.lb-body.hs-barred) .s2-dn{display:none!important}
.sms #shopSell.compact.hs-barred{grid-template-columns:repeat(8,48px)}
.hs-sbar.inn:not(#_)::before{content:'';position:absolute;inset:0 -4px 0 -8px;z-index:-1}
html body .hs-sbar.inn:not(#_):not(#__) button.hs-sb-btn{height:20px;border-radius:6px}
.hs-sbar.inn:not(#_) .hs-sb-btn svg{width:11px;height:8px}
.hs-sbar.mini:not(#_){gap:0}
html body .hs-sbar.mini:not(#_):not(#__) button.hs-sb-btn{display:none}
@media (prefers-reduced-motion:reduce){.hs-sbar:not(#_) .hs-sb-btn svg{animation:none!important}}`;
  document.head.appendChild(st);
}
