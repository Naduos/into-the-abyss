/* ---------- 25.12.: Hand und Stichwort-Tafel ohne doppelte Arbeit ----------
   Eine gespielte Karte liess die Hand bis zu siebenmal in derselben Browser-Aufgabe neu rechnen, obwohl nur das letzte Ergebnis zu sehen ist. Reine Auffrischungen (gleiche Karten in gleicher Folge)
   laufen jetzt einmal, vor dem naechsten Bild. Kommt oder geht eine Karte oder aendert sie sich selbst (Upgrade, Foil, Edelstein), wird weiter sofort gezeichnet: Kartenflug und Glanz suchen sich dann ihr Element.
   Nur Anzeige: was der Spielstand braucht (spbSync), laeuft weiter sofort. */
{
  let an = 0;
  const lage = c => c.id + c.key + (c.upgraded ? 1 : 0) + (c.foil ? 1 : 0) + (c.rune ? 1 : 0) + (c.gems || []).map(g => g && (g.type || g.t || '') + (g.tier || g.lvl || g.n || '')).join('');
  const gleich = () => { const H = document.getElementById('hand'), h = S.phase === 'hero' && (peekHero() || activeHero()); if(!H || !h || !h.hand || H._h !== h.id) return false; const L = [...H.children].filter(e => e._card);   // am Ende haengt auch Beiwerk (Kettenlinien)
    return L.length === h.hand.length && h.hand.every((c, i) => { const e = L[i]; return e._card === c && !e._out && e._lage === lage(c); }); };
  const nach = () => { if(!an) return; if(PREVIEW) return void setTimeout(nach, 4); an = 0; renderHand(); };
  window.handSpaet = function(){
    if(PREVIEW) return; if(document.hidden || window.__SIM || !S.runActive || S.selected != null || DRAG.active || !gleich()) return renderHand();
    for(const h of living()) spbSync(h); if(!an){ an = 1; requestAnimationFrame(nach); } };
  { const _rh = renderHand; renderHand = function(){ if(PREVIEW) return; an = 0; const r = _rh.apply(this, arguments);
    const H = document.getElementById('hand'), h = S.phase === 'hero' ? peekHero() || activeHero() : null; if(H){ H._h = h && h.id; for(const e of H.children) if(e._card) e._lage = lage(e._card); } return r; }; }

  /* Stichwort-Tafel: Karte und Buehne einmal messen, bevor die alte Tafel geht; danach wird nur noch geschrieben. Groesse der Tafel je Inhalt gemerkt */
  const M = new Map(); addEventListener('resize', () => M.clear());
  window.kwMass = (box, w, list) => { const k = list.map(x => x[1] + '|' + x[2]).join('\n'); let v = M.get(k); if(!v){ v = [box.offsetHeight, box.offsetWidth || w]; if(v[0] && document.fonts && document.fonts.status === 'loaded'){ if(M.size > 300) M.clear(); M.set(k, v); } } return v; };
  const mass = el => [el.getBoundingClientRect(), document.getElementById('stage').getBoundingClientRect()];
  let T = 0, G = null;
  { const _sk = showKeywords; showKeywords = function(el, c){ const st = document.getElementById('stage'); if(PREVIEW || !el || !st || !el.getBoundingClientRect || el === st) return _sk.apply(this, arguments);
    const m = G || mass(el); G = null; el.getBoundingClientRect = () => m[0]; st.getBoundingClientRect = () => m[1]; try { return _sk.apply(this, arguments); } finally { delete el.getBoundingClientRect; delete st.getBoundingClientRect; } }; showKeywords._orig = _sk._orig; }
  { const _hk = hideKeywords; hideKeywords = function(){ if(!PREVIEW) clearTimeout(T); return _hk.apply(this, arguments); }; }
  /* Beim schnellen Darueberfahren nur fuer die Karte rechnen, auf der die Maus bleibt (30 ms) */
  window.kwGleich = (el, c) => { const m = mass(el); hideKeywords(); const los = () => { if(handHover !== c.id || !el.isConnected || DRAG.active) return; if(PREVIEW) return void (T = setTimeout(los, 6)); G = m; showKeywords(el, c); }; T = setTimeout(los, 30); };
  /* Statusleiste: gleiche Symbole mit gleicher Einordnung nicht neu zerlegen (bis zu 35-mal je Karte) */
  const R = new WeakMap(), art = (u, L) => { let t = srCap(u) + ''; for(const k of L){ const c = srClassify(k, u); t += k + (sbLocked(u, k) ? 'l' : '') + (c.deb ? 'd' : 'b') + c.grp; } return t; };
  let H1 = null; { const _sh = statusHTML; statusHTML = function(u){ if(H1){ const h = H1; H1 = null; return h; } return _sh.apply(this, arguments); }; }
  { const _sr = srRows; srRows = function(u){ if(!u || PREVIEW) return _sr.apply(this, arguments); const h = statusHTML(u); if(!h || typeof h !== 'string') return {buf:'', deb:''}; const a = R.get(u);
    if(a && a.h === h && a.s === art(u, a.L)) return a.r; H1 = h; let r; try { r = _sr.apply(this, arguments); } finally { H1 = null; }
    const L = [...(r.buf + r.deb).matchAll(/ data-st="(\w+)"/g)].map(x => x[1]); R.set(u, {h, L, s:art(u, L), r}); return r; }; }
}
