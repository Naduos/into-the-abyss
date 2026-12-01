/* ===== High Roller: Würfel immer im Vordergrund (01.12.) =====
   Vorher hing der Würfel im Einheiten-Element (eigener Stapelkontext, z-index 20) und konnte von Nachbarn,
   HP-Leisten, Statuszeilen usw. verdeckt werden. Jetzt: fixed in <body> (z-index 9990, über Einheiten, Hand,
   Zahlen, Bannern; Tooltips bleiben darüber), Position folgt dem Helden; Ablauf/Timing wie zuvor. */
(() => {
  const st = document.createElement('style');
  st.textContent = '.dicefx{position:fixed !important;z-index:9990 !important;pointer-events:none !important}';
  document.head.appendChild(st);
})();
diceAnim = function(h, r){ if(PREVIEW || FASTFWD || !h.el) return;
  const d = document.createElement('div'); d.className = 'dicefx'; document.body.appendChild(d);
  const place = () => { if(!h.el || !h.el.isConnected) return; const b = h.el.getBoundingClientRect(); d.style.left = (b.left + b.width / 2) + 'px'; d.style.top = (b.top - 20) + 'px'; };
  place();
  let k = 0; const spin = () => { place(); if(k++ < 9){ d.innerHTML = diceFace(1 + Math.floor(Math.random() * 6)); d.style.transform = `translateX(-50%) rotate(${k * 47}deg)`; setTimeout(spin, 60); }
    else { d.innerHTML = diceFace(r); d.style.transform = 'translateX(-50%) rotate(0deg) scale(1.25)'; d.classList.add('land'); setTimeout(() => d.remove(), 1400); } };
  spin();
};
