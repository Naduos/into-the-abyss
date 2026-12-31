/* 12.12.: Schwebende/fliegende Gegner (.unit.flyer): der Schatten liegt auf der Bodenlinie (wie bei den anderen Figuren), nicht direkt unter der Figur.
   Der Schatten im Sprite-SVG wird ausgeblendet, stattdessen ein Bodenschatten (kleiner und blasser wegen der Hoehe), der im Takt der Schwebe-Animation leicht atmet. Name/HP-Leiste bleiben unveraendert. */
(() => {
  const st = document.createElement('style');
  st.textContent = `.unit.flyer .fly-gr{position:relative;width:100%;height:0;pointer-events:none;z-index:0}
.unit.flyer .fly-gr i{position:absolute;left:50%;top:-11px;width:var(--fsw,60px);height:12px;margin-left:calc(var(--fsw,60px) / -2);border-radius:50%;background:radial-gradient(ellipse at center,rgba(0,0,0,.5) 0,rgba(0,0,0,.34) 55%,rgba(0,0,0,0) 100%);animation:flyshadow 1.6s ease-in-out infinite alternate;transform-origin:50% 50%}
@keyframes flyshadow{from{transform:scale(1,1);opacity:.85}to{transform:scale(.86,.86);opacity:.6}}`;
  document.head.appendChild(st);
  const hideSrc = sp => { try { const svg = sp.querySelector('svg'); if(!svg) return; let best = null, by = -1e9;
      const vb = (svg.getAttribute('viewBox') || '').split(/[ ,]+/).map(Number), vh = vb[3] || +svg.getAttribute('height') || 150;
      svg.querySelectorAll('ellipse').forEach(el => { const f = (el.getAttribute('fill') || '').toLowerCase(), cy = +el.getAttribute('cy') || 0, ry = +el.getAttribute('ry') || 0;
        const dark = f === '#000' || f === '#000000' || f === 'black', flat = ry <= 8 && cy >= vh * .85;   // schwarzer Schatten oder flache farbige Bodenellipse (Wisp)
        if(!(dark || flat) || el.dataset.flysh) return; if(cy > by){ by = cy; best = el; } });
      if(best){ best.dataset.flysh = '1'; best.style.display = 'none'; }
      const gr = sp.parentNode.querySelector('.fly-gr'), cw = svg.clientWidth; if(gr && cw && gr._cw === cw) return;   // gleiche Figurgroesse: nicht mitten in einer Treffer-Bewegung neu messen (Schatten blieb sonst breiter oder schmaler)
      const w = svg.getBoundingClientRect().width || +(svg.getAttribute('width') || 120);
      if(gr) gr._cw = cw; if(gr) gr.style.setProperty('--fsw', Math.round(Math.max(36, Math.min(110, w * .5))) + 'px'); } catch(x){} };
  const _bu = buildUnit;
  buildUnit = function(u, isHero){ const el = _bu.apply(this, arguments);
    try { if(!PREVIEW && el && !isHero && el.classList && el.classList.contains('flyer')){ const sp = el.querySelector('.sprite');
        if(sp && !el.querySelector('.fly-gr')){ const gr = document.createElement('div'); gr.className = 'fly-gr'; gr.innerHTML = '<i></i>'; sp.after(gr); hideSrc(sp);
          try { new MutationObserver(() => hideSrc(sp)).observe(sp, {childList:true}); } catch(x){} } } } catch(x){}
    return el; };
})();
