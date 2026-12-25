/* 25.12.: Heldenwahl mit sichtbarer Scrollleiste. Native Leisten sind im Spiel ueberall aus (noscroll.js), deshalb eine eigene
   neben der Heldenliste: nur da, wenn nicht alles passt. Ziehen, Klick in die Bahn, Pfeile, Mausrad, Touch, Tastatur. */
if(typeof showHeroSelect === 'function'){
  const STEP = 69;   // eine Heldenzeile
  const UP = '<svg viewBox="0 0 14 10" aria-hidden="true"><path d="M2 7.5L7 2.5L12 7.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const DOWN = UP.replace('M2 7.5L7 2.5L12 7.5', 'M2 2.5L7 7.5L12 2.5');
  const build = (el, g) => {
    const bar = document.createElement('div'); bar.className = 'hs-sbar'; bar.tabIndex = 0; bar.hidden = true;
    bar.setAttribute('role', 'scrollbar'); bar.setAttribute('aria-orientation', 'vertical'); bar.setAttribute('aria-label', 'Scroll the hero list'); bar.setAttribute('aria-valuemin', '0'); bar.setAttribute('aria-valuemax', '100');
    bar.innerHTML = `<button type="button" tabindex="-1" class="hs-sb-btn up b-no" aria-label="Scroll up">${UP}</button><div class="hs-sb-track"><div class="hs-sb-thumb"><i></i></div></div><button type="button" tabindex="-1" class="hs-sb-btn down b-no" aria-label="Scroll down">${DOWN}</button>`;
    g.parentElement.appendChild(bar);
    const track = bar.querySelector('.hs-sb-track'), thumb = track.firstChild, up = bar.firstChild, down = bar.lastChild;
    const max = () => g.scrollHeight - g.clientHeight;
    const go = (top, smooth) => g.scrollTo({top, behavior:smooth ? 'smooth' : 'instant'});
    let th = 0, drag = null;
    const paint = () => {
      const m = max(), t = Math.max(0, Math.min(m, g.scrollTop)), H = track.clientHeight;
      th = Math.max(48, Math.round(H * g.clientHeight / g.scrollHeight));
      thumb.style.height = th + 'px'; thumb.style.transform = `translateY(${m > 0 ? ((H - th) * t / m).toFixed(1) : 0}px)`;
      up.classList.toggle('off', t < 2); down.classList.toggle('off', t > m - 2); bar.classList.toggle('below', t < m - 2);
      bar.setAttribute('aria-valuenow', m > 0 ? Math.round(t / m * 100) : 0);
    };
    const fit = () => {
      if(!g.clientHeight) return;                     // Bildschirm gerade unsichtbar
      const need = max() > 4;
      if(need !== !bar.hidden){ bar.hidden = !need; g.classList.toggle('hs-barred', need); }
      if(!need) return;
      const k = typeof stageScale === 'function' ? stageScale() : 1;
      const w = Math.round(Math.max(26, Math.min(40, 20 / (k || 1))));    // auf kleinen Bildschirmen breiter, damit man sie greifen kann
      g.parentElement.style.setProperty('--sbw', w + 'px');
      bar.style.top = g.offsetTop + 'px'; bar.style.height = g.offsetHeight + 'px'; bar.style.left = (g.offsetLeft + g.offsetWidth + 2) + 'px';
      paint();
    };
    let q = 0; const later = () => { if(!q) q = requestAnimationFrame(() => { q = 0; fit(); }); };
    g.addEventListener('scroll', () => { if(!bar.hidden) paint(); }, {passive:true});
    g.addEventListener('transitionend', later);
    const ro = new ResizeObserver(later); ro.observe(g); g.querySelectorAll('.hs-row').forEach(r => ro.observe(r));
    addEventListener('resize', later);
    thumb.addEventListener('pointerdown', ev => { if(ev.button) return; ev.preventDefault(); ev.stopPropagation(); bar.focus({preventScroll:true});
      const r = track.getBoundingClientRect(); drag = {y:ev.clientY, top:g.scrollTop, k:r.height / track.offsetHeight || 1}; thumb.setPointerCapture(ev.pointerId); bar.classList.add('drag'); });
    thumb.addEventListener('pointermove', ev => { if(drag) go(drag.top + (ev.clientY - drag.y) / drag.k * max() / Math.max(1, track.clientHeight - th)); });
    const stop = () => { drag = null; bar.classList.remove('drag'); };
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
    document.addEventListener('keydown', ev => {                      // ohne Fokus: nur wenn die Heldenliste wirklich vorne liegt
      if(ev.defaultPrevented || ev.target !== document.body || bar.hidden || !el.classList.contains('show')) return;
      const r = g.getBoundingClientRect(), x = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      if(x && g.contains(x)) key(ev);
    });
    g._hsbar = later;
  };
  const _shs = showHeroSelect; showHeroSelect = function(){
    const r = _shs.apply(this, arguments);
    try { const el = document.getElementById('heroSelect'), g = el && el.querySelector('.hs-grid'); if(g){ if(!g._hsbar) build(el, g); g._hsbar(); } } catch(e){ console.error(e); }
    return r;
  };
  const st = document.createElement('style'); st.id = 'hsbarCss'; st.textContent = `
#heroSelect .hs-left{position:relative}
#heroSelect .hs-grid.hs-barred{margin-right:var(--sbw,26px)!important;padding-right:4px!important}
#heroSelect .hs-sbar{position:absolute;z-index:3;width:calc(var(--sbw,26px) - 4px);display:flex;flex-direction:column;align-items:center;gap:3px;outline:none;touch-action:none;user-select:none}
#heroSelect .hs-sbar[hidden]{display:none}
html body #heroSelect .hs-sbar button.hs-sb-btn{all:unset;box-sizing:border-box;flex:none;width:100%;height:24px;display:flex;align-items:center;justify-content:center;border-radius:7px;cursor:pointer;color:#ffd46a;background:linear-gradient(#3a2a40,#1c1224);border:2px solid #0e0712;box-shadow:inset 0 0 0 1px rgba(232,184,74,.5)}
html body #heroSelect .hs-sbar button.hs-sb-btn:hover{color:#fff0b8;background:linear-gradient(#52395a,#281a32)}
html body #heroSelect .hs-sbar button.hs-sb-btn.off{color:#6a5c74;box-shadow:inset 0 0 0 1px rgba(232,184,74,.18);cursor:default}
#heroSelect .hs-sb-btn svg{width:14px;height:10px;display:block}
#heroSelect .hs-sbar.below .hs-sb-btn.down svg{animation:hsSbMore 1.8s ease-in-out infinite}
@keyframes hsSbMore{0%,100%{transform:translateY(-1px)}50%{transform:translateY(2.5px)}}
#heroSelect .hs-sb-track{flex:1;min-height:0;width:100%;position:relative;border-radius:9px;cursor:pointer;background:#140c1a;border:2px solid #0e0712;box-sizing:border-box;box-shadow:inset 0 0 0 1px rgba(232,184,74,.34)}
#heroSelect .hs-sb-thumb{position:absolute;left:1px;right:1px;top:0;border-radius:7px;cursor:grab;touch-action:none;background:linear-gradient(90deg,#f0c464,#c8923a 45%,#8a5e22);border:2px solid #2a1a08;box-sizing:border-box;will-change:transform}
#heroSelect .hs-sb-thumb i{position:absolute;left:3px;right:3px;top:50%;height:2px;margin-top:-1px;border-radius:2px;background:#4a300c;box-shadow:0 -5px 0 #4a300c,0 5px 0 #4a300c}
#heroSelect .hs-sb-thumb:hover,#heroSelect .hs-sbar.drag .hs-sb-thumb{background:linear-gradient(90deg,#ffdc88,#dca648 45%,#9e6e2a)}
#heroSelect .hs-sbar.drag .hs-sb-thumb{cursor:grabbing}
#heroSelect .hs-sbar:focus-visible .hs-sb-track{box-shadow:inset 0 0 0 1px #ffd46a,0 0 0 2px #fff}
@media (prefers-reduced-motion:reduce){#heroSelect .hs-sbar .hs-sb-btn svg{animation:none!important}}`;
  document.head.appendChild(st);
}
