/* Langer Kartentext (05.12.): Schrift schrumpft nur bis CP_MIN (gut lesbar). Passt es dann noch nicht, wird der Text mit Ausblendverlauf
   abgeschnitten, unten rechts sitzt ein kleines "+", die Zielzeile (Any hero / Self only) bleibt sichtbar unter dem Text, und beim
   Drueberfahren zeigt der normale Tooltip den vollstaendigen Karteneffekt (Hand, Deck, Belohnung, Shop, Sockel-Auswahl: ueberall makeCard). */
const CP_MIN = 8.5;
{ const st = document.createElement('style'); st.textContent = `
.card .cpbody{overflow:hidden;display:block}
.card .cppill{display:block;width:max-content;margin:2px auto 0;padding:0 7px;border-radius:8px;border:1px solid currentColor;font:700 8px/11px Inter,sans-serif;letter-spacing:.8px;text-transform:uppercase;color:rgba(255,255,255,.6);background:rgba(8,6,12,.35);pointer-events:none}
.card.attack .cppill{color:#ff9a8a}.card.skill .cppill{color:#c9a4ff}.card.block .cppill{color:#8cc4ff}.card.buff .cppill{color:#ffd86a}
.card:hover .cppill{background:rgba(255,255,255,.12)}
#tip .cpfull{margin-top:4px;text-align:left;font-size:12px;line-height:1.25}#tip .cpfull *{text-align:left !important}
#tip .cpfull .tgt{margin-top:4px}
#tip .cpfull b{display:inline;font:inherit;font-weight:800;margin:0;color:#ffe08a}`; document.head.appendChild(st); }

const cpUndo = el => {
  const d = el.querySelector('.cdesc'), bd = d && d.querySelector('.cpbody');
  if(bd){ const P = bd.parentNode; while(bd.firstChild) P.insertBefore(bd.firstChild, bd); bd.remove(); }
  el.querySelectorAll('.cppill').forEach(x => x.remove());
  if(el.dataset.cpfull){ delete el.dataset.cpfull; delete el.dataset.tip; delete el.dataset.tiph; }
};
const cpCheck = (el, tries = 0) => { try {
  const d = el.querySelector('.cdesc'); if(!d) return;
  if(!el.isConnected || !d.clientHeight){ if(tries < 30) requestAnimationFrame(() => cpCheck(el, tries + 1)); return; }
  if(el.dataset.cpfull) cpUndo(el);                                    // neu messen
  if(d.scrollHeight <= d.clientHeight + 1) return;
  const full = d.innerHTML, tg = d.querySelector('.tgt');
  const nm = (el.querySelector('.cname') || {}).textContent || 'Card';
  const inner = d.querySelector('.tinydesc') || d;
  const lh = parseFloat(getComputedStyle(inner).lineHeight) || 11;
  const bd = document.createElement('div'); bd.className = 'cpbody';
  if(tg && tg.parentNode !== d) d.appendChild(tg);                      // .tgt kann in .tinydesc stecken: auf Ebene von .cdesc holen
  const P = d;
  [...P.childNodes].forEach(n => { if(n !== tg) bd.appendChild(n); });
  P.insertBefore(bd, tg || null);
  const pill = document.createElement('div'); pill.className = 'cppill'; pill.textContent = '+ more'; P.insertBefore(pill, tg || null);
  d.style.maxHeight = 'none';                                           // frei messen
  const cs = getComputedStyle(d), pad = (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0);
  const avail = 86 - pad - pill.offsetHeight - 2 - (tg ? tg.offsetHeight + 3 : 0);
  d.style.maxHeight = '';
  const h = Math.max(lh * 2, Math.floor(avail / lh) * lh);
  bd.style.height = h + 'px';
  bd.style.webkitMaskImage = bd.style.maskImage = `linear-gradient(#000 calc(100% - ${Math.round(lh)}px),rgba(0,0,0,.25))`;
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
