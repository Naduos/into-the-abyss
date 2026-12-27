/* ---------- 27.12. (Nutzer): Fog of War zeigt nirgends eingehenden Schaden ----------
   Muss nach allen anderen Huellen um intentHTML, updateIncoming und showAtkArrows laufen (ev2/sparsam.py haengt es an). Vorher stand die Regel mitten in der Kette, und Burn/Bleed-, Hex- und Safeguard-Anzeige schrieben die Zahl wieder hinein.
   Symbole bleiben (wer angegriffen wird, ob Burn/Bleed tickt), Zahlen, Totenkopf und Schild-Vergleich verschwinden. Test: tests/nebel_t.py */
{
  const an = () => { try { return !PREVIEW && dmOn('fogOfWar'); } catch(e){ return false; } };
  { const _f = intentHTML; intentHTML = function(){ const r = _f.apply(this, arguments); try { if(r && dmOn('fogOfWar')) return {...r, html:dmFogHtml(r.html), tip:typeof r.tip === 'string' ? dmFogTxt(r.tip) : r.tip, tipHtml:dmFogHtml(r.tipHtml)}; } catch(e){} return r; }; }
  const feld = h => { const box = h.el && h.el.querySelector('.hudstack > .incoming:not(.dmgprev)'); if(!box || !box.innerHTML) return;
    const dot = box.querySelector('.idot'), nurDot = /^No attack incoming/.test(box.dataset.tip || ''), ic = dot ? [...dot.querySelectorAll('svg,img')].map(x => x.outerHTML).join('') : '';
    const html = (nurDot ? '' : INC_ICON.hit) + (ic ? `<span class="idot">${ic}</span>` : ''); box.className = html ? 'incoming hit fog' : 'incoming'; box.innerHTML = html;
    if(html) box.dataset.tip = [nurDot ? 'No attack incoming.' : 'Targeted by an enemy attack this round.', ic ? 'Burn or Bleed deals damage at the start of your next turn.' : ''].filter(Boolean).join(' '); else delete box.dataset.tip; };
  { const _f = updateIncoming; updateIncoming = function(){ const r = _f.apply(this, arguments); if(an()) try { for(const h of [...heroList(), ...(allyGolem() ? [allyGolem()] : [])]) feld(h); } catch(e){ console.error('fog', e); } return r; }; }
  { const _f = showAtkArrows; showAtkArrows = function(){ const r = _f.apply(this, arguments); try { if(dmOn('fogOfWar')){ const a = document.getElementById('atkArrows'); if(a) a.querySelectorAll('text').forEach(t => t.remove()); } } catch(e){} return r; }; }
}
