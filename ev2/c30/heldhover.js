/* 26.12. (Nutzer): Die Fläche zum Drübermausen bleibt immer am Platz des Helden, auch wenn die Figur beim Angriff nach vorn läuft.
   Vorher hing die Passive an der Figur selbst: lief sie unter der Maus durch, ging die Tafel auf und die Handvorschau sprang um.
   .hz = unsichtbare Fläche in der Größe des Sprites, in .unit (bewegt sich nicht mit); die Figur ist für die Maus durchlässig. */
{ const st = document.createElement('style'); st.id = 'heldhoverCss'; st.textContent = '.unit>.hz{position:absolute}.sprite.hzf,.sprite.hzf *{pointer-events:none!important}'; document.head.appendChild(st);
  const lage = z => { const s = z._sp; z.style.left = s.offsetLeft + 'px'; z.style.top = s.offsetTop + 'px'; z.style.width = s.offsetWidth + 'px'; z.style.height = s.offsetHeight + 'px'; };
  const RO = new ResizeObserver(L => { for(const z of new Set(L.map(e => e.target._hz))) if(z && z.isConnected) lage(z); });   // hier steht das Layout schon, keine Neuberechnung
  const _uu = updateUnit; updateUnit = function(u){ const r = _uu.apply(this, arguments);
    try { const el = u && u.hero && !PREVIEW && u.el; if(el && el.classList.contains('player') && !el._hz){ const sp = el.querySelector(':scope>.sprite'); if(sp){ const z = document.createElement('div'); z.className = 'hz'; z._sp = sp; el._hz = sp._hz = z; sp.classList.add('hzf'); sp.after(z); RO.observe(el); RO.observe(sp); } } } catch(e){}
    return r; };
  const _ts = tipSource; tipSource = function(t){ const z = t && t.classList && t.classList.contains('hz') ? t : null; if(!z) return _ts.apply(this, arguments);
    const s = z._sp; if(!s.dataset.tip) return null; if(z.dataset.tip !== s.dataset.tip) z.dataset.tip = s.dataset.tip; z._tipHtml = s._tipHtml; return z; }; }
