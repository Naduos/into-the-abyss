/* ===== Runen-Fusion (06.12.): im Gem-Bildschirm, Reiter "Fuse gems" =====
   5 lose Runen derselben Seltenheit (gemischte Arten erlaubt) -> 1 zufaellige Rune der naechsten Seltenheit.
   Epic ist die hoechste Stufe. Gesockelte Runen (c.rune) liegen nicht in h.gems und zaehlen nie.
   Aktion {t:'runefuse', h, gems:[5 ids]}; Zufall ueber rng() im Reduzierer (execute, case 'runefuse', per c30.py eingehaengt). */
const RUNE_FUSE_N = 5, RUNE_NEXT = {common:'uncommon', uncommon:'rare', rare:'epic'}, RUNE_RAR_ORDER = ['common', 'uncommon', 'rare', 'epic'];
const rfuseRar = g => (RUNE_TYPES[g.type] || {}).rarity || 'common';
function rfuseGroups(h){ const g = {}; (h.gems || []).forEach(x => { if(x.rune && !x.temp && RUNE_TYPES[x.type]) (g[rfuseRar(x)] = g[rfuseRar(x)] || []).push(x); });
  for(const k in g) g[k].sort((a, b) => RUNE_TYPES[a.type].name.localeCompare(RUNE_TYPES[b.type].name) || a.id - b.id); return g; }
/* Reduzierer: gleiche Pruefung bei allen Spielern, ein rng()-Aufruf */
function rfuseApply(h, a){
  if(!h) return;
  const ids = a.gems || [];
  const gs = ids.map(id => h.gems.find(g => g.id === id));
  if(gs.length !== RUNE_FUSE_N || new Set(ids).size !== RUNE_FUSE_N || gs.some(g => !g || !g.rune || g.temp || !RUNE_TYPES[g.type])) return;
  const rar = rfuseRar(gs[0]), nx = RUNE_NEXT[rar];
  if(!nx || gs.some(g => rfuseRar(g) !== rar)) return;
  const pool = RUNE_ORDER.filter(k => RUNE_TYPES[k].rarity === nx); if(!pool.length) return;
  h.gems = h.gems.filter(g => !gs.includes(g));
  const nr = rfNewRune(pool[Math.floor(rng() * pool.length)]); h.gems.push(nr);
  const p = S.post[a.h]; if(p) p.lastFused = nr.id;
}
let rfuseSel = [], rfuseInit = false;
const rfuseName = r => RARITY[r].name;
function rfuseRender(){
  const h = S.heroes[gsHero], p = S.post[gsHero], tab = document.querySelector('#gsTabs .gxtab[data-m="fuse"]');
  if(!h || !p || !$('#gemScreen').classList.contains('show')) return;
  if(gsMode !== 'fuse'){ rfuseSel = []; rfuseInit = false; }
  const groups = rfuseGroups(h), nReady = Object.keys(RUNE_NEXT).filter(r => (groups[r] || []).length >= RUNE_FUSE_N).length;
  if(tab && nReady){                                                // Reiter auch aktiv, wenn nur Runen verschmelzbar sind
    const sm = tab.querySelector('small'), tot = (sm ? parseInt(sm.textContent) || 0 : 0) + nReady;
    tab.classList.remove('off'); if(sm) sm.textContent = `${tot} ready`; else tab.insertAdjacentHTML('beforeend', `<small>${tot} ready</small>`);
  }
  const lf = p.lastFused && h.gems.find(g => g.id === p.lastFused), tt = $('#gsTitle');
  if(lf && lf.rune && tt && tt.textContent === 'Gem Fused!') tt.textContent = 'Rune Fused!';
  if(gsMode !== 'fuse') return;
  const fv = document.querySelector('#gsFuseView'); if(!fv) return;
  const any = RUNE_RAR_ORDER.some(r => (groups[r] || []).length);
  const em = fv.querySelector('.vempty'); if(em){ if(any) em.remove(); else em.textContent = 'No gems or Runes that can be fused.'; }
  if(!any) return;
  if(!rfuseInit){ rfuseInit = true; if(!gsFuse.length){ const r = Object.keys(RUNE_NEXT).find(r => (groups[r] || []).length >= RUNE_FUSE_N); if(r) rfuseSel = groups[r].slice(0, RUNE_FUSE_N).map(g => g.id); } }
  const all = h.gems.filter(g => g.rune); rfuseSel = rfuseSel.filter(id => all.some(g => g.id === id));
  const selRar = rfuseSel.length ? rfuseRar(all.find(g => g.id === rfuseSel[0])) : null;
  const hint = document.querySelector('#gsHint'); if(hint) hint.insertAdjacentHTML('beforeend', `<br>Runes: pick <b>${RUNE_FUSE_N} of the same rarity</b> for <b>1 random Rune of the next rarity</b>.`);
  fv.insertAdjacentHTML('beforeend', RUNE_RAR_ORDER.filter(r => (groups[r] || []).length).map(r => {
    const list = groups[r], nx = RUNE_NEXT[r], enough = !!nx && list.length >= RUNE_FUSE_N, sel = selRar === r ? rfuseSel.length : 0, col = RARITY[r].color;
    const info = !nx ? 'Cannot be fused further' : enough ? `${sel}/${RUNE_FUSE_N} selected` : `${list.length}/${RUNE_FUSE_N} – ${RUNE_FUSE_N - list.length} more needed`;
    const go = enough ? `<button class="gxf-go rfuse-go" data-r="${r}" ${sel === RUNE_FUSE_N ? '' : 'disabled'}>Fuse → 1 <b style="color:${RARITY[nx].color}">${rfuseName(nx)}</b> Rune</button>` : '';
    return `<div class="gxf rfuse ${enough ? '' : 'short'}" data-r="${r}"><div class="gxf-h"><b style="color:${col}">${rfuseName(r)} Runes</b><span class="gxf-n">${info}</span>${go}</div>
      <div class="gxf-row">${list.map(g => gxTile(g, rfuseSel.includes(g.id) ? 'pick' : enough ? '' : 'dim', false).replace('<small>Rune</small>', `<small style="color:${col}">${rfuseName(r)} Rune</small>`)).join('')}</div></div>`; }).join(''));
  fv.querySelectorAll('.rfuse .gxt').forEach(t => t.addEventListener('click', () => {
    const g = h.gems.find(x => x.id === +t.dataset.id); if(!g || !g.rune) return; const r = rfuseRar(g);
    if(!RUNE_NEXT[r] || (groups[r] || []).length < RUNE_FUSE_N) return;
    if(rfuseSel.includes(g.id)) rfuseSel = rfuseSel.filter(x => x !== g.id);
    else if(selRar && selRar !== r) rfuseSel = [g.id];
    else if(rfuseSel.length < RUNE_FUSE_N) rfuseSel.push(g.id);
    renderGemScreen();
  }));
  fv.querySelectorAll('.rfuse-go').forEach(b => b.onclick = () => {
    if(busy() || rfuseSel.length !== RUNE_FUSE_N) return;
    const ids = rfuseSel.slice(); rfuseSel = []; gsFuse = []; gsMode = 'socket'; p.fuseShown = false;
    const from = ids.map(id => { const t = fv.querySelector(`.gxt[data-id="${id}"]`), r = t.getBoundingClientRect(), g = h.gems.find(x => x.id === id); return {x:r.left + 25, y:r.top + r.height / 2, g}; });
    dispatch({t:'runefuse', h:h.id, gems:ids});
    const t = setInterval(() => { if(busy()) return; clearInterval(t); renderGemScreen(); if(p.lastFused) gxFuseFx(from, h.gems.find(x => x.id === p.lastFused)); }, 60);
  });
}
{ const _rg = renderGemScreen; renderGemScreen = function(){ _rg.apply(this, arguments); try { rfuseRender(); } catch(e){ console.error('rfuse', e); } }; }
/* Ergebnis-Animation: Seltenheit der Rune statt "Rare" */
{ const _ff = gxFuseFx; gxFuseFx = function(from, ng){ _ff(from, ng); if(!ng || !ng.rune || FASTFWD || !RUNE_TYPES[ng.type]) return;
  const all = document.querySelectorAll('.gxfx'), fx = all[all.length - 1], sm = fx && fx.querySelector('.gxfx-lbl small'); if(!sm) return;
  const r = rfuseRar(ng); sm.textContent = `${rfuseName(r)} Rune`; sm.style.color = RARITY[r].color; }; }
