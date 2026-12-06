/* ===== Runen-Fusion (06.12.): im Gem-Bildschirm, Reiter "Fuse gems" =====
   5 lose Runen derselben Seltenheit (gemischte Arten erlaubt) -> 1 zufaellige Rune der naechsten Seltenheit.
   Epic ist die hoechste Stufe. Gesockelte Runen (c.rune) liegen nicht in h.gems und zaehlen nie.
   Aktion {t:'runefuse', h, gems:[5 ids]}; Zufall ueber rng() im Reduzierer (execute, case 'runefuse', per c30.py eingehaengt). */
const RUNE_FUSE_N = 3, RUNE_NEXT = {common:'uncommon', uncommon:'rare', rare:'epic', epic:'legendary'}, RUNE_RAR_ORDER = ['common', 'uncommon', 'rare', 'epic', 'legendary'];
const rfuseRar = g => RUNE_TYPES[g.type] ? runeRarOf(g) : 'common';          // Seltenheit = Stufe der Rune (alte Runen ohne lv: Basis-Seltenheit)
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
  const nl = RUNE_RAR.indexOf(nx), pool = RUNE_ORDER.filter(k => rfLevels(k).includes(nl)); if(!pool.length) return;   // jede Rune, die es in der naechsten Seltenheit gibt (auch hoehere Stufen alter Runen)
  h.gems = h.gems.filter(g => !gs.includes(g));
  const nr = rfNewRune(rfOpt(pool[Math.floor(rng() * pool.length)], nl)); h.gems.push(nr);
  const p = S.post[a.h]; if(p) p.lastFused = nr.id;
}
let rfuseSel = [], rfuseInit = false;
const rfuseName = r => RARITY[r].name;
function rfuseRender(){
  const h = S.heroes[gsHero], p = S.post[gsHero], tab = document.querySelector('#gsTabs .gxtab[data-m="fuse"]');
  if(!h || !p || !$('#gemScreen').classList.contains('show')) return;
  if(gsMode !== 'fuse'){ rfuseSel = []; rfuseInit = false; }
  if(!rfIs(h)){                                                     // Runen gibt es nur beim Rift Architect: alle anderen sehen das Fenster wie vor der Runen-Fusion
    const em = gsMode === 'fuse' && document.querySelector('#gsFuseView .vempty'); if(em) em.textContent = 'No gems that can be fused.'; return; }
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
  const hint = document.querySelector('#gsHint'); if(hint) hint.insertAdjacentHTML('beforeend', `<br>Runes: pick <b>${RUNE_FUSE_N} of the same rarity</b> for <b>1 random Rune of the next rarity</b>.`);
  if(!any) return;
  if(!rfuseInit){ rfuseInit = true; if(!gsFuse.length){ const r = Object.keys(RUNE_NEXT).find(r => (groups[r] || []).length >= RUNE_FUSE_N); if(r) rfuseSel = groups[r].slice(0, RUNE_FUSE_N).map(g => g.id); } }
  const all = h.gems.filter(g => g.rune); rfuseSel = rfuseSel.filter(id => all.some(g => g.id === id));
  const selRar = rfuseSel.length ? rfuseRar(all.find(g => g.id === rfuseSel[0])) : null;
  fv.insertAdjacentHTML('beforeend', RUNE_RAR_ORDER.filter(r => (groups[r] || []).length).map(r => {
    const list = groups[r], nx = RUNE_NEXT[r], enough = !!nx && list.length >= RUNE_FUSE_N, sel = selRar === r ? rfuseSel.length : 0, col = RARITY[r].color;
    const info = !nx ? 'Cannot be fused further' : enough ? `${sel}/${RUNE_FUSE_N} selected` : `${list.length}/${RUNE_FUSE_N} – ${RUNE_FUSE_N - list.length} more needed`;
    const go = enough ? `<button class="gxf-go rfuse-go" data-r="${r}" ${sel === RUNE_FUSE_N ? '' : 'disabled'}>Fuse → 1 <b style="color:${RARITY[nx].color}">${rfuseName(nx)}</b> Rune</button>` : '';
    return `<div class="gxf rfuse ${enough ? '' : 'short'}" data-r="${r}"><div class="gxf-h"><b style="color:${col}">${rfuseName(r)} Runes</b><span class="gxf-n">${info}</span>${go}</div>
      <div class="gxf-row">${list.map(g => gxTile(g, rfuseSel.includes(g.id) ? 'pick' : enough ? '' : 'dim', false).replace(/<small>[^<]*Rune<\/small>/, `<small style="color:${col}">${rfuseName(r)} Rune</small>`)).join('')}</div></div>`; }).join(''));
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
/* Ergebnis-Animation (06.12.): wie die Gem-Fusion, aber die echten Runensteine der 5 gewaehlten Runen wirbeln zusammen
   (gleichmaessig im Kreis verteilt), Ringe/Funken in der Seltenheitsfarbe der neuen Rune, Beschriftung "<Seltenheit> Rune".
   Klang: Gem-Fusion + leiser, tiefer Stein-Akzent beim Verschmelzen. */
{ const _ff = gxFuseFx; gxFuseFx = function(from, ng){ _ff(from, ng); if(!ng || !ng.rune || FASTFWD || !RUNE_TYPES[ng.type]) return;
  const all = document.querySelectorAll('.gxfx'), fx = all[all.length - 1]; if(!fx) return;
  const r = rfuseRar(ng), col = RARITY[r].color, k = GX_FX_SLOW, W = innerWidth, H = innerHeight, cx = W / 2, cy = H * 0.46, sc = Math.min(W / 1280, H / 720) || 1, n = from.length || 1;
  fx.classList.add('rfusefx'); fx.style.setProperty('--gc', col);
  fx.querySelectorAll('.gxfx-gem').forEach(e => e.remove());
  from.forEach((f, i) => {
    if(!f.g || !RUNE_TYPES[f.g.type]) return;
    const el = document.createElement('div'); el.className = 'gxfx-gem rfuse-fly'; el.style.filter = `drop-shadow(0 0 6px ${RARITY[rfuseRar(f.g)].color}) drop-shadow(0 2px 2px rgba(0,0,0,.6))`; el.innerHTML = runeSVG(f.g, 46 * sc); fx.insertBefore(el, fx.querySelector('.gxfx-new'));
    const a0 = -1.571 + i * 6.283 / n, ox = Math.cos(a0) * 130 * sc, oy = Math.sin(a0) * 130 * sc, a1 = a0 + 2.2, mx = Math.cos(a1) * 55 * sc, my = Math.sin(a1) * 55 * sc;
    el.animate([
      {transform:`translate(${f.x}px,${f.y}px) translate(-50%,-50%) scale(1) rotate(0deg)`, opacity:1},
      {transform:`translate(${cx + ox}px,${cy + oy}px) translate(-50%,-50%) scale(1.4) rotate(70deg)`, opacity:1, offset:.45},
      {transform:`translate(${cx + mx}px,${cy + my}px) translate(-50%,-50%) scale(1.1) rotate(200deg)`, opacity:1, offset:.8},
      {transform:`translate(${cx}px,${cy}px) translate(-50%,-50%) scale(.3) rotate(300deg)`, opacity:0}
    ], {duration:820 * k, delay:i * 30 * k, easing:'cubic-bezier(.5,0,.6,1)', fill:'both'});
  });
  const sm = fx.querySelector('.gxfx-lbl small'); if(sm){ sm.textContent = `${rfuseName(r)} Rune`; sm.style.color = col; }
  setTimeout(() => { try { AUDIO.sfx('runefusestone'); } catch(e){} }, 800 * k); }; }
/* Stein-Akzent: dumpfer, tiefer Aufschlag + kurzes Steinknirschen (Tiefpass, keine hohen Toene). Pegel unter 'fuse'. */
{ const _sfx = AUDIO.sfx; AUDIO.sfx = function(n, o){
    if(n !== 'runefusestone') return _sfx.apply(this, arguments);
    try { if(typeof FASTFWD !== 'undefined' && FASTFWD) return; const A = AUDIO.state, c = A && A.ctx, g = A && A.g; if(!c || !g || !g.sfx) return;
      const t = c.currentTime + .01, out = c.createGain(); out.gain.value = .5; const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1400; out.connect(lp); lp.connect(g.sfx);
      const env = (t0, a, peak, dec) => { const e = c.createGain(); e.gain.setValueAtTime(0, t0); e.gain.linearRampToValueAtTime(peak, t0 + a); e.gain.exponentialRampToValueAtTime(.0001, t0 + a + dec); return e; };
      const thud = c.createOscillator(); thud.type = 'sine'; thud.frequency.setValueAtTime(110, t); thud.frequency.exponentialRampToValueAtTime(48, t + .25); thud.start(t); thud.stop(t + .5);
      const te = env(t, .003, .22, .32); thud.connect(te); te.connect(out);
      const noise = (t0, d, f, q, v) => { const len = Math.floor(c.sampleRate * d), b = c.createBuffer(1, len, c.sampleRate), x = b.getChannelData(0); for(let i = 0; i < len; i++) x[i] = Math.random() * 2 - 1;
        const s = c.createBufferSource(); s.buffer = b; const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = q; const e = env(t0, .003, v, d * .8); s.connect(bp); bp.connect(e); e.connect(out); if(g.sfxRev) e.connect(g.sfxRev); s.start(t0); s.stop(t0 + d + .02); };
      noise(t, .09, 520, 1.2, .16);                                     // Stein auf Stein
      [.05, .1, .17].forEach((dt, i) => noise(t + dt, .05, 700 - i * 90, 2, .07 - i * .015));   // kurzes Knirschen
    } catch(e){}
  }; }
