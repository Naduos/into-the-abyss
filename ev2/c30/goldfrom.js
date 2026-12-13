/* 13.12.: Gold senden - Absender-Leiste "From" (eigene Helden mit Goldbetrag), unabhaengig vom aktiven Helden.
   Nur UI-Zustand (GOLDUI.from); gesendet wird weiter per dispatch({t:'sendgold', h:<Absender>, ...}). */
(function(){
const st = document.createElement('style'); st.textContent = `
.gs-from{display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:8px 10px;margin:0 auto 14px;max-width:760px}
.gs-from>b{font:700 12px 'Abyss Serif',Georgia,serif;letter-spacing:2px;text-transform:uppercase;color:#a99bd0}
.gs-from .inv-tab{display:flex;align-items:center;gap:8px;padding:6px 12px;max-width:220px;min-width:0}
.gs-from .inv-tab span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
.gs-from .inv-tab small{font:800 13px Inter,sans-serif;color:#ffd770;margin-left:2px;flex:none}
.gs-from .inv-tab:not(.on){opacity:.78}
`; document.head.appendChild(st);
const _r = renderGoldSend;
renderGoldSend = function(){
  if(GOLDUI.from && S.heroes[GOLDUI.from] && mine(GOLDUI.from)) S.viewOverride = GOLDUI.from;
  const r = _r.apply(this, arguments);
  try {
    const own = heroList().filter(x => mine(x.id)), cur = viewHero(), g = document.getElementById('vGrid');
    if(own.length < 2 || !cur || !mine(cur.id) || !g || !g.querySelector('.goldsend')) return r;
    const bar = document.createElement('div'); bar.className = 'gs-from';
    bar.innerHTML = '<b>From</b>' + own.map(x => `<button class="inv-tab ${x === cur ? 'on' : ''}" data-from="${x.id}">${heroPortrait(x.id, 24, true)}<span>${x.name}</span><small>${x.gold}</small></button>`).join('');
    g.insertBefore(bar, g.firstChild);
    bar.querySelectorAll('[data-from]').forEach(b => b.onclick = e => { e.stopPropagation(); GOLDUI.from = b.dataset.from; S.viewOverride = b.dataset.from; GOLDUI.amt = {}; renderGoldSend(); });
  } catch(e){ console.warn('goldfrom', e); }
  return r;
};
/* Neues Oeffnen ueber Inventar/Bag: Auswahl vergessen, der dort gewaehlte Held gilt */
for(const k of ['showInventory', 'showBag']){ try { const f = eval(k); if(typeof f === 'function') eval(`${k} = function(){ GOLDUI.from = null; return f.apply(this, arguments); }`); } catch(e){} }
})();
