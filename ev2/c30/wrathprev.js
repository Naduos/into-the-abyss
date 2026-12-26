/* Celestial Mage: Hover auf Handkarte zeigt rechts daneben (leicht transparent) die jeweils andere Fassung:
   außerhalb des Wrath die Wrath-Fassung, im Wrath die normale. Überall (Belohnung, Shop, Events, Upgrade, Deck, Glossar); außerhalb des Kampfes immer 'In Wrath'.
   Kontext CEL_PREV (celwrath.js) erzwingt kurzzeitig die Wrath-Texte/-Bilder beim Rendern.
   "Hat Wrath-Variante" wird generisch ermittelt: Karte einmal mit h.m2.wrath = 0 und = 1 beschreiben (cardDesc/stats/Name/Kosten),
   unterscheiden sich die Texte, gibt es eine Variante. Neu ergänzte Wrath-Texte (wrathConv, celtxt) kommen so automatisch mit.
   Platzierung wie madeprev.js (kwPrev), aber neben allen schon sichtbaren Vorschauen (kwPanel, kwPrev, kwCor), nie darüber. */
{ const st = document.createElement('style');
  st.textContent = `#kwWr{position:absolute;z-index:121;pointer-events:none;width:150px;display:flex;flex-direction:column;align-items:center;gap:6px}
#kwWr .kwpt{font-size:12px;color:#ffd9a0;background:rgba(20,10,8,.9);padding:3px 8px;border-radius:6px;white-space:nowrap;border:1px solid #c9803a88}
#kwWr .card,#kwPrev .card,#kwPrev .kwPrevX .card{margin:0;transform:none;opacity:.97;filter:saturate(.78) brightness(.88)}
body:has(>.gxfx) #kwWr,#stage:has(>#gemScreen.gx-dragging) #kwWr{display:none!important}`;
  document.head.appendChild(st); }
/* Held für die Vorschau: im Kampf der Besitzer; sonst Besitzer, sonst eigener/irgendein Celestial der Party, sonst Platzhalter (Glossar/Klassenwahl). */
function wrathPrevHero(c){
  let h = null; try { h = S && S.heroes ? heroOfCard(c) : null; } catch(e){}
  if(h && h.spec === 'celestial' && h.m2) return h.dead && inCombat() ? null : h;
  const d = cardD(c); if(!d || d.spec !== 'celestial') return null;
  try { if(S && S.heroes){ const L = heroList().filter(x => x.spec === 'celestial' && x.m2 && !x.dead);
    h = L.find(x => { try { return mine(x.id); } catch(e){ return false; } }) || L[0]; if(h) return h; } } catch(e){}
  return {hero:true, spec:'celestial', dead:false, id:'wrprev', m2:{wrath:0}, status:{}, deck:[], hand:[], draw:[], discard:[], vanished:[], c3lim:[], _fake:true};
}
function wrathAltCard(c){
  if(PREVIEW || !c) return null;
  const h = wrathPrevHero(c); if(!h) return null;
  const cmb = !!(inCombat() && !h._fake && heroOfCard(c) === h);
  const sig = () => { const s = stats(c); return [cardName(c), s.cost, String(cardDesc(c)).replace(/<span class="ctiers">[\s\S]*?<\/span><\/span>/g, '').replace(/<[^>]+>/g, '')].join('|'); };
  const was = h.m2.wrath, now = cmb && !!was; let el = null, same = false;
  const pc = CEL_PREV; CEL_PREV = {h};
  try { h.m2.wrath = 0; const a = sig(); h.m2.wrath = 1; same = a === sig();
    if(!same){ h.m2.wrath = now ? 0 : 1; el = makeCard(c); } }
  finally { h.m2.wrath = was; CEL_PREV = pc; }
  return !same && el ? {el, label:now ? 'Outside Wrath' : 'In Wrath'} : null;
}
{ const _hk = hideKeywords; hideKeywords = function(){ _hk.apply(this, arguments); if(PREVIEW) return; const x = document.getElementById('kwWr'); if(x) x.remove(); }; }
{ const _sk = showKeywords;
  showKeywords = function(el, c){
    _sk.apply(this, arguments);
    try {
      if(PREVIEW || !c || !el || !el.getBoundingClientRect || !el.closest || el.closest('#kwWr,#kwPrev,#kwCor')) return;
      const alt = wrathAltCard(c); if(!alt) return;
      const st = $('#stage'), sr = st.getBoundingClientRect(), k = stageScale(), r = el.getBoundingClientRect();
      const pv = document.createElement('div'); pv.id = 'kwWr'; pv.innerHTML = `<div class="kwpt">${alt.label}</div>`; pv.appendChild(alt.el); st.appendChild(pv);
      const bw = 150, bh = pv.offsetHeight || 240, sc = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
      const cr = {l:(r.left - sr.left) / k, r:(r.right - sr.left) / k, t:(r.top - sr.top) / k};
      const occ = []; for(const id of ['kwPanel', 'kwPrev', 'kwCor']){ const b = document.getElementById(id);
        if(b && b.style.display !== 'none' && b.offsetWidth){ const l = parseFloat(b.style.left) || 0, t = parseFloat(b.style.top) || 0; occ.push({l, t, r:l + b.offsetWidth, b:t + b.offsetHeight}); } }
      /* Auch andere sichtbare Karten (Belohnung, Sockel, Deck, Shop) gelten als belegt – die Wrath-Karte darf keine Nachbarkarte verdecken (Handkarten ausgenommen, die überlappen sich ohnehin). */
      for(const q of document.querySelectorAll('.card')){
        if(q === el || q.contains(el) || el.contains(q) || q.closest('#kwWr,#kwPrev,#kwCor,#hand,#cardDetail,.dragGhost') || !q.offsetWidth) continue;
        const qr = q.getBoundingClientRect(); if(qr.width < 20) continue;
        occ.push({l:(qr.left - sr.left) / k, t:(qr.top - sr.top) / k, r:(qr.right - sr.left) / k, b:(qr.bottom - sr.top) / k, card:1}); }
      const ov = (x, y, o) => Math.max(0, Math.min(x + bw, o.r) - Math.max(x, o.l)) * Math.max(0, Math.min(y + bh, o.b) - Math.max(y, o.t));
      const tops = [sc(cr.t - 30, 4, 720 - bh - 4), 4, 720 - bh - 4];
      const cands = [cr.r + 14, ...occ.map(o => o.r + 10), cr.l - bw - 14, ...occ.map(o => o.l - bw - 10)].filter(v => v >= 4 && v + bw <= 1276);
      let best = null;
      for(const ty of tops) for(const x of cands){ const cost = occ.reduce((a, o) => a + ov(x, ty, o), 0) + ov(x, ty, {l:cr.l, r:cr.r, t:cr.t, b:cr.t + 400}) * 4 + (ty === tops[0] ? 0 : 1);
        if(!best || cost < best.cost - 0.5) best = {x, ty, cost}; }
      const px = best ? best.x : sc(cr.r + 14, 4, 1126), top = best ? best.ty : tops[0];
      pv.style.left = px + 'px'; pv.style.top = top + 'px';
    } catch(e){ try { console.error('wrathprev', e); } catch(_){} } };
}
