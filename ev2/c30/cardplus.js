/* Langer Kartentext (05.12.): Schrift schrumpft nur bis CP_MIN (gut lesbar). Passt es dann noch nicht, wird der Text mit Ausblendverlauf
   abgeschnitten, unten rechts sitzt ein kleines "+", die Zielzeile (Any hero / Self only) bleibt sichtbar unter dem Text, und beim
   Drueberfahren zeigt der normale Tooltip den vollstaendigen Karteneffekt (Hand, Deck, Belohnung, Shop, Sockel-Auswahl: ueberall makeCard). */
const CP_MIN = 8.5;
{ const st = document.createElement('style'); st.textContent = `
.card .cdesc.cpcut{max-height:68px;-webkit-mask-image:linear-gradient(#000 calc(100% - 12px),transparent);mask-image:linear-gradient(#000 calc(100% - 12px),transparent)}
.card .cpplus{position:absolute;right:7px;bottom:7px;width:13px;height:13px;border-radius:50%;background:rgba(10,8,16,.55);border:1px solid rgba(255,255,255,.28);color:rgba(255,255,255,.7);font:700 11px/11px Inter,sans-serif;text-align:center;z-index:5;pointer-events:none}
.card:hover .cpplus{border-color:#ffe08a;color:#ffe08a}
.card .cptgt{position:absolute;left:14px;right:14px;bottom:14px;text-align:center;z-index:4;pointer-events:none}
.card .cptgt .tgt{margin-top:0}
#tip .cpfull{margin-top:4px;text-align:center;font-size:12px;line-height:1.25}
#tip .cpfull .tgt{margin-top:4px}
#tip .cpfull b{display:inline;font:inherit;font-weight:800;margin:0;color:#ffe08a}`; document.head.appendChild(st); }

const cpUndo = el => {
  const d = el.querySelector('.cdesc'); if(d) d.classList.remove('cpcut');
  el.querySelectorAll('.cpplus').forEach(x => x.remove());
  const t = el.querySelector('.cptgt'); if(t && d){ while(t.firstChild) d.appendChild(t.firstChild); t.remove(); }
  if(el.dataset.cpfull){ delete el.dataset.cpfull; delete el.dataset.tip; delete el.dataset.tiph; }
};
const cpCheck = (el, tries = 0) => { try {
  const d = el.querySelector('.cdesc'); if(!d) return;
  if(!el.isConnected || !d.clientHeight){ if(tries < 30) requestAnimationFrame(() => cpCheck(el, tries + 1)); return; }
  if(el.dataset.cpfull) cpUndo(el);                                    // neu messen (Rune-Fit o. Ae. hat evtl. schon Platz geschaffen)
  if(d.scrollHeight <= d.clientHeight + 1) return;
  const full = d.innerHTML, tg = d.querySelector('.tgt');
  const nm = (el.querySelector('.cname') || {}).textContent || 'Card';
  if(tg){ const w = document.createElement('div'); w.className = 'cptgt'; w.appendChild(tg); el.appendChild(w); }
  d.classList.add('cpcut');
  const b = document.createElement('div'); b.className = 'cpplus'; b.textContent = '+'; el.appendChild(b);
  const tip = `<b>${nm}</b><div class="cpfull">${full}</div>`;
  el.dataset.cpfull = '1'; el.dataset.tip = nm + ': full text'; el.dataset.tiph = encodeURIComponent(tip);
} catch(e){ console.error(e); } };

/* Grundschrumpfung wie bisher, aber nur bis CP_MIN statt 7.5 */
fitCardDesc = function(el, tries = 0){
  if(PREVIEW) return;
  requestAnimationFrame(() => {
    if(!el.isConnected){ if(tries < 20) fitCardDesc(el, tries + 1); return; }
    const d = el.querySelector('.cdesc'); if(!d || !d.clientHeight) return;
    if(el.dataset.cpfull) cpUndo(el);
    const inner = d.querySelector('.tinydesc');
    let fs = parseFloat(getComputedStyle(inner || d).fontSize) || 12, guard = 0;
    while(d.scrollHeight > d.clientHeight + 1 && fs > CP_MIN && guard++ < 12){
      fs = Math.max(CP_MIN, fs - 0.5); (inner || d).style.fontSize = fs + 'px'; (inner || d).style.lineHeight = '1.1';
    }
    requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(() => cpCheck(el))));   // nach dem Rune-Fit (runes2.js)
  });
};
