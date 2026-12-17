/* === Runebinder 16.12.: Hover-Vorschau "wohin geht der Imprint" ===
   Hover ueber eine Karte, die einen Imprint vergibt (Auto-Karten mit sel + give): Zielkarte(n) im Trockenlauf (dry: kein rng, kein Zustand), Pfeil vom Hover zur Zielkarte in der eigenen Hand bzw. zur Mini-Karte ueber dem Helden (auch fremde Haende).
   Feste Wahl (Smart): durchgezogener Pfeil, Zielkarte zeigt das gestrichelte Siegel. Zufall: keine Pfeile (Nutzerwunsch 17.12.), Kandidaten gestrichelt, Helden-Etikett "N possible". Rein lokal, nichts davon im Spielzustand. */
{ const st = document.createElement('style'); st.textContent = `
.rbprev .rbsl.virt{display:block}
.rbpv-ring{position:absolute;inset:-5px;border-radius:13px;border:3px solid var(--rc);box-shadow:0 0 14px var(--rc),inset 0 0 10px color-mix(in srgb,var(--rc) 70%,transparent);z-index:9;pointer-events:none}
.rbpv-ring.rnd{border-style:dashed;box-shadow:0 0 8px var(--rc)}
.rbpv-q{position:absolute;top:-13px;left:50%;transform:translateX(-50%);z-index:10;font:900 12px Inter,sans-serif;color:#1a0c26;background:var(--rc);border:2px solid #12081c;border-radius:9px;padding:0 7px;pointer-events:none}
.rbpv-chip{position:absolute;display:flex;flex-direction:column;align-items:center;gap:2px;pointer-events:none}
.rbpv-chip .lb{font:800 11px Inter,sans-serif;color:#fff;background:#160c22f0;border:1.5px solid var(--rc);border-radius:8px;padding:2px 7px;white-space:nowrap;box-shadow:0 0 10px var(--rc)}
.rbpv-chip .lb svg{width:13px;height:13px;vertical-align:-2px}
.rbpv-chip .mc{zoom:.56;padding:0 16px;filter:drop-shadow(0 0 8px var(--rc))}
.rbpv-chip .mc .card{position:relative;margin:0;left:auto;top:auto;transform:none}
body.rbpvdrag #tip{display:none!important}
`; document.head.appendChild(st); }
let RBPV = null, RBPV_EL = null;
function rbPvClear(){
  if(!RBPV) return; for(const f of RBPV.undo) try { f(); } catch(e){}
  for(const n of RBPV.nodes) try { n.remove(); } catch(e){}
  RBPV = null; document.body.classList.remove('rbpvdrag');
}
function rbPvTargets(c){   // Trockenlauf: {t, col, rand, picks[], gives, h}
  const d = c && CARDS[c.key], K = d && d.rb && d.rb.K; if(!K || !K.sel || !K.give) return null;
  const h = rbOwner(c); if(!h || h.dead) return null; const s = stats(c), vi = s.ax && s.ax.rbV | 0, gives = K.give(vi); if(!gives.length || !RBI[gives[0].t]) return null;
  const t = gives[0].t, rand = /rbPickRandom/.test(String(K.sel));
  let picks = K.sel({h, c, vi, dry:true, taken:[c.id], s}) || []; if(!picks.length) return null;
  if(rand){ const fr = picks.filter(p => rbSlotFree(p, t)); if(fr.length) picks = fr; } else picks = picks.slice(0, 1);
  return {t, col:RBI[t].col, rand, picks, gives, h};
}
const rbPvMini = (c, T) => { const m0 = rbImpOf(c) || {}, m = {amp:m0.amp, mod:m0.mod}, g = T.gives[0], B = RBI[T.t];
  m[B.slot] = {t:T.t, v:g.v != null ? g.v : B.v, ch:g.ch != null ? g.ch : B.ch, cap:g.ch != null ? g.ch : B.ch, virt:1}; return m; };
/* 17.12.: eigene Ebene ueber der gezogenen Karte (die haengt am body mit z-index 9999): gleiche Geometrie wie #stage, damit die Etiketten beim Ziehen nicht verdeckt werden */
function rbPvLayer(){
  const st = document.getElementById('stage') || document.body, r = st.getBoundingClientRect(), k = st.offsetWidth ? (r.width / st.offsetWidth) || 1 : 1;
  let L = document.getElementById('rbPvTop'); if(!L){ L = document.createElement('div'); L.id = 'rbPvTop'; document.body.appendChild(L); }
  L.style.cssText = `position:fixed;left:${r.x}px;top:${r.y}px;width:0;height:0;overflow:visible;pointer-events:none;z-index:10000;transform:scale(${k});transform-origin:0 0`;
  L._k = k; L._x = r.x; L._y = r.y; return L; }
function rbPvShow(cardEl){
  if(PREVIEW || window.__SIM || !inCombat() || S.phase !== 'hero') return;
  const c = cardEl._card; let T; try { T = rbPvTargets(c); } catch(e){ return; } if(!T) return;
  if(rbPvDrag()){ document.body.classList.add('rbpvdrag'); }   /* beim Ziehen keine Helden-Tooltips ueber dem Etikett */
  const L = rbPvLayer(), k = L._k, col = T.col, nodes = [], undo = []; RBPV = {nodes, undo};
  const shown = typeof peekHero === 'function' ? (peekHero() || activeHero()) : activeHero();
  const hr = cardEl.getBoundingClientRect(), P0 = rbL(L, [hr.x + hr.width / 2, hr.y + 6]);
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.style.cssText = 'position:absolute;left:0;top:0;width:1px;height:1px;overflow:visible;pointer-events:none';
  svg.innerHTML = `<defs><marker id="rbah" markerWidth="8" markerHeight="8" refX="5" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="${col}" stroke="#12081c" stroke-width="1"/></marker></defs>`; L.appendChild(svg); nodes.push(svg);
  const arrow = Q => { const Q2 = rbL(L, Q), mx = (P0[0] + Q2[0]) / 2, my = Math.min(P0[1], Q2[1]) - 60, d = `M${P0[0]},${P0[1]} Q${mx},${my} ${Q2[0]},${Q2[1]}`;
    svg.insertAdjacentHTML('beforeend', `<path d="${d}" fill="none" stroke="#12081c" stroke-width="6" opacity=".7"/><path d="${d}" fill="none" stroke="${col}" stroke-width="3" ${T.rand ? 'stroke-dasharray="8 6"' : ''} marker-end="url(#rbah)" style="filter:drop-shadow(0 0 4px ${col})"/>`); };
  const by = new Map(); for(const p of T.picks){ const o = rbOwner(p); if(!o) continue; if(!by.has(o)) by.set(o, []); by.get(o).push(p); }
  const tabs = [...document.querySelectorAll('#heroSwitch button')], hl = heroList(), ic = (SVG[RB_ICON_OF[T.t]] || '').replace('<svg', '<svg style="width:13px;height:13px;vertical-align:-2px"');
  for(const [o, cs] of by){
    const tab = tabs[hl.indexOf(o)];
    if(tab && o !== shown){ const old = [tab.style.outline, tab.style.boxShadow]; tab.style.outline = `2px solid ${col}`; tab.style.boxShadow = `0 0 12px ${col}`; undo.push(() => { tab.style.outline = old[0]; tab.style.boxShadow = old[1]; }); }
    if(o === shown){
      for(const p of cs){ const el = [...document.querySelectorAll('#hand .card')].find(e => e._card === p); if(!el) continue;
        const ring = document.createElement('div'); ring.className = 'rbpv-ring' + (T.rand ? ' rnd' : ''); ring.style.setProperty('--rc', col); el.appendChild(ring); undo.push(() => ring.remove());
        if(T.rand){ const q = document.createElement('div'); q.className = 'rbpv-q'; q.style.setProperty('--rc', col); q.textContent = '?'; el.appendChild(q); undo.push(() => q.remove()); }
        else { const hold = [...el.querySelectorAll('.rbst,.rbrail')]; hold.forEach(n => n.style.display = 'none'); el.insertAdjacentHTML('beforeend', rbSealHTML(rbPvMini(p, T), {mini:true})); el.classList.add('rbprev');
          const added = [...el.querySelectorAll('.rbst,.rbrail')].filter(n => !hold.includes(n)); undo.push(() => { added.forEach(n => n.remove()); hold.forEach(n => n.style.display = ''); el.classList.remove('rbprev'); }); }
        if(!T.rand){ const r = el.getBoundingClientRect(); arrow([r.x + r.width / 2, r.y - 8]); } }
      continue; }
    const sp = o.el && o.el.querySelector('.sprite'); if(!sp) continue; const sr = sp.getBoundingClientRect(), cx = rbL(L, [sr.x + sr.width / 2, sr.y])[0];
    const chip = document.createElement('div'); chip.className = 'rbpv-chip'; chip.style.setProperty('--rc', col);
    if(!T.rand){ const mc = document.createElement('div'); mc.className = 'mc rbprev'; const ce = makeCard(cs[0]); ce.querySelectorAll('.rbst,.rbrail').forEach(n => n.remove()); ce.insertAdjacentHTML('beforeend', rbSealHTML(rbPvMini(cs[0], T), {mini:true})); ce.style.position = 'relative'; mc.appendChild(ce); chip.appendChild(mc); }
    chip.insertAdjacentHTML('beforeend', `<div class="lb">${ic} ${T.rand ? cs.length + ' possible' : RBI[T.t].name + ' → ' + cardName(cs[0])}</div>`);
    L.appendChild(chip); nodes.push(chip); const cr = chip.getBoundingClientRect(), cw = cr.width / k, ch = cr.height / k;
    const top = Math.max(4, rbL(L, [0, sr.y])[1] - ch - (T.rand ? 26 : 8)); chip.style.left = (cx - cw / 2) + 'px'; chip.style.top = top + 'px'; if(!T.rand) arrow([cx * k + L._x, (top + ch) * k + L._y + 4]); }
}
/* 17.12.: Vorschau bleibt auch beim Ziehen der Karte (bis losgelassen) */
const rbPvDrag = () => DRAG.down || DRAG.active;
document.addEventListener('mouseover', ev => {
  if(rbPvDrag()) return;
  const el = ev.target && ev.target.closest ? ev.target.closest('#hand .card') : null; if(el === RBPV_EL) return;
  RBPV_EL = el; rbPvClear(); if(el && el._card) try { rbPvShow(el); } catch(e){ console.error(e); } }, true);
document.addEventListener('mousedown', ev => { const el = ev.target && ev.target.closest ? ev.target.closest('#hand .card') : null; if(el && el === RBPV_EL) return; RBPV_EL = null; rbPvClear(); }, true);
document.addEventListener('mouseup', () => setTimeout(() => { if(!rbPvDrag()){ RBPV_EL = null; rbPvClear(); } }, 0), true);
{ const _rh = renderHand; renderHand = function(){
    if(PREVIEW) return _rh.apply(this, arguments); /* Schadensvorschau baut die Hand im Trockenlauf: Rune-Vorschau dabei nicht anfassen */
    const keep = RBPV && rbPvDrag() && RBPV_EL ? RBPV_EL._card : null;
    if(RBPV) rbPvClear();
    const r = _rh.apply(this, arguments);
    if(keep){ const el = [...document.querySelectorAll('#hand .card')].find(e => e._card === keep || (e._card && e._card.id === keep.id));
      const src = el || (DRAG.ghost ? {_card:keep, getBoundingClientRect:() => DRAG.ghost.getBoundingClientRect()} : null);
      if(src){ RBPV_EL = el || RBPV_EL; try { rbPvShow(src); } catch(e){ console.error(e); } } else RBPV_EL = null; }
    else RBPV_EL = null;
    return r; }; }
