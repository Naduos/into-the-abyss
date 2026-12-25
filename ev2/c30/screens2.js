/* ===== SCREENS2 (25.12.): Sieg und Niederlage, Punkte-Fenster, Rangliste, Biom-Intro in neuer Optik =====
   Nur Anzeige: Aufbau, Knoepfe, IDs und Texte kommen weiter aus recap.js, fxtiers.js, leaderboard.js und der Basis; hier nur Szene und Kleid (screens2.css, scr_art2.js). ===== */
{ const _rs = recapShow; recapShow = function(won){ const r = _rs.apply(this, arguments);
    try { const el = document.getElementById('rcp'); if(el && !el.querySelector('.rcx-bg') && !el.classList.contains('rc-safe')){ el.classList.add('rcx'); el.insertAdjacentHTML('afterbegin', `<div class="rcx-bg">${won ? SCRB.dawn() : SCRB.fall()}</div>`); } } catch(e){ console.warn('s2 recap', e); } return r; }; }
{ const _fx = fxtScoreFx; fxtScoreFx = function(won, host){ const r = _fx.apply(this, arguments);
    try { const h = host.querySelector('.fxs .fxs-h'); if(h && !h.querySelector('.s2-crest')) h.insertAdjacentHTML('afterbegin', `<span class="s2-crest">${SCRB.crest(won)}</span>`); } catch(e){ console.warn('s2 score', e); } return r; }; }
/* Rangliste: weicher Auslauf und Pfeil, solange unten noch Zeilen folgen */
function s2More(b){ const y = b.querySelector('.lb-body'); if(!y) return; const d = document.createElement('button'); d.type = 'button'; d.className = 's2-dn b-no'; d.tabIndex = -1; d.setAttribute('aria-label', 'Scroll down');
  d.innerHTML = '<svg viewBox="0 0 16 12"><path d="M2.500 3L8 8.500L13.500 3" fill="none" stroke="#ffe7a8" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round"/></svg>'; b.appendChild(d); const fd = document.createElement('div'); fd.className = 's2-fd'; b.appendChild(fd);
  d.onclick = ev => { ev.stopPropagation(); y.scrollBy({top:y.clientHeight * .8, behavior:'smooth'}); };
  const upd = () => { const m = y.scrollHeight - y.clientHeight - y.scrollTop > 8; b.classList.toggle('s2-more', m); if(m){ const e = y.offsetTop + y.offsetHeight; d.style.top = (e - 11) + 'px'; fd.style.top = (e - 44) + 'px'; } };
  y.addEventListener('scroll', upd, {passive:true}); new MutationObserver(upd).observe(y, {childList:true}); new ResizeObserver(upd).observe(y); upd(); }
{ const _lo = lbOpen; lbOpen = function(){ const r = _lo.apply(this, arguments);
    try { const w = document.getElementById('lbWin'), b = w && w.querySelector('.lb-box'); if(b && !w.querySelector('.lb-hall')){ w.classList.add('s2'); w.insertAdjacentHTML('afterbegin', `<div class="lb-hall">${SCRB.hall()}</div>`); tplDecorate(b, {head:false}); b.classList.add('tpl-in'); s2More(b); } } catch(e){ console.warn('s2 lb', e); } return r; }; }
/* Biom-Intro: vier Wegsteine zeigen, welches Biom des Laufs beginnt; Dampf der Citadel mit weichem Rand statt harter Kreise */
{ const _bi = biomeIntroHTML; biomeIntroHTML = function(k){ let h = _bi.apply(this, arguments);
    try { const c = (BIOMES[k] || {}).color || '#ffd070'; h = h.replace('<div class="bi-box">', `<div class="bi-box" style="--bc:${c}">`);
      h = h.replace('<div class="bi-pre">', `<div class="bi-pips">${Array.from({length:RUN_BIOMES}, (_, i) => `<i class="${i < S.biomeIdx ? 'd' : i === S.biomeIdx ? 'n' : ''}"></i>`).join('')}</div><div class="bi-pre">`);
      if(k === 'citadel') h = h.replace('viewBox="0 0 1280 720"', 'viewBox="0 0 1280 720" preserveAspectRatio="none"').replace(/(<svg class="cit-steam"[^>]*>)/, '$1<defs><radialGradient id="s2Steam"><stop offset="0" stop-color="#f4e4d4"/><stop offset=".45" stop-color="#e8d0bc" stop-opacity=".5"/><stop offset="1" stop-color="#e0c4b0" stop-opacity="0"/></radialGradient></defs>').split('fill="#f0e6dc"').join('fill="url(#s2Steam)"'); } catch(e){ console.warn('s2 intro', e); } return h; }; }
