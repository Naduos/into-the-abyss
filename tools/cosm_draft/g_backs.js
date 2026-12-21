window.GAL_BACKS = (w) => { const ids=['sunken','moth','tome','wisp','gate'], d=document.createElement('div');
  d.style.cssText='display:flex;gap:26px;justify-content:center;padding:30px 10px 0';
  ids.forEach(id=>{ const c=document.createElement('div'); c.style.cssText='text-align:center'; c.appendChild(cardBackEl(w||210,{id}));
    c.insertAdjacentHTML('beforeend','<div style="font:400 20px KLilita;color:#f0dca8;margin-top:10px">'+CARD_BACKS[id].name+'</div><div style="font:700 13px Inter;color:#b8a8d0">Level '+CARD_BACKS[id].lvl+'</div>'); d.appendChild(c); });
  setTimeout(()=>{ const o=document.getElementById('galOv'); o.innerHTML='<div style="text-align:center;font:400 28px KLilita;color:#f0c868;padding-top:22px">Card backs: level rewards</div>'; o.appendChild(d); },300);
  return ''; };
