/* ===== SCREENS1 (25.12.): Statistik, Gem Found, Aufwerten und Bestaetigungen in neuer Optik =====
   Nur Anzeige: alle Knoepfe, IDs, Handler und Texte bleiben; die alten Funktionen bauen weiter, hier wird nur eingekleidet. Szenen: scr_art.js, Aussehen: screens1.css.
   Alles in try/catch, damit ein Fehler hier nie eine Funktion blockiert. ===== */
/* ---------- Statistik ---------- */
const S1_IC = {   // Spaltensymbole 24x24, dunkle Kontur
  dmg:`<svg viewBox="0 0 24 24"><path d="M21.200 2.400L20.800 7.800L11 16.600L7.400 13L16 3.200z" fill="#f0f2fa" ${TPL_O}/><path d="M20 4L9.400 14.800" stroke="#9aa4bc" stroke-width="1.600"/><path d="M4.800 11.400l8 8-2 2-2.400-2.200-3.400 3.400-3.400-3.400L5 15.800l-2.200-2.400z" fill="#ff6a5a" ${TPL_O}/></svg>`,
  heal:`<svg viewBox="0 0 24 24"><path d="M12 20.5C4.5 15.4 2.6 11.6 3.4 8 4.400 4.200 9.4 3.4 12 7.200 14.6 3.400 19.600 4.200 20.600 8c.8 3.600-1.100 7.400-8.600 12.500z" fill="#5cc85c" ${TPL_O}/><path d="M12 9v6.400M8.800 12.200h6.400" stroke="#f0fff0" stroke-width="2.200" stroke-linecap="round"/></svg>`,
  block:`<svg viewBox="0 0 24 24"><path d="M12 2.600l8 2.800v6c0 4.800-3 8-8 10-5-2-8-5.200-8-10v-6z" fill="#5aa8ff" ${TPL_O}/><path d="M12 3.600v16.600c4.200-1.800 7-4.600 7-8.800V6z" fill="#2f6cc4"/><path d="M12 2.600l8 2.800v6c0 4.800-3 8-8 10-5-2-8-5.200-8-10v-6z" fill="none" ${TPL_O}/></svg>`,
  debuff:`<svg viewBox="0 0 24 24"><path d="M12 2.600c4.400 5 6.600 8.400 6.600 11.800a6.600 6.600 0 0 1-13.200 0C5.400 11 7.600 7.600 12 2.600z" fill="#b060f0" ${TPL_O}/><path d="M12 9.200v6M9.200 13l2.800 3 2.800-3" fill="none" stroke="#f4e4ff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  buff:`<svg viewBox="0 0 24 24"><path d="M12 2.400l3 6 6.600.9-4.800 4.600 1.200 6.600L12 17.300l-6 3.200 1.200-6.600L2.400 9.300 9 8.400z" fill="#ffc93c" ${TPL_O}/><path d="M12 15V9.600M9.600 12L12 9.400l2.400 2.600" fill="none" stroke="#6a4208" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  fight:TPL_ICON.swords, run:TPL_ICON.path, history:TPL_ICON.log, ach:TPL_ICON.crown };
const S1_COLS = ['dmg', 'heal', 'block', 'debuff', 'buff'];
function s1Stats(){
  const v = document.getElementById('viewer'), g = document.getElementById('vGrid'), t = document.getElementById('vTitle'), vp = v && v.querySelector('.vpanel'); if(!vp || !g || !t || t.textContent !== 'Stats') return;
  tplViewerDeco(); v.classList.remove('tpl-inv'); v.classList.add('st1'); vp.classList.add('tpl');
  document.querySelectorAll('#vNote .gtab').forEach(b => { if(!b.querySelector('.s1-ti') && S1_IC[b.dataset.t]) b.insertAdjacentHTML('afterbegin', `<i class="s1-ti">${S1_IC[b.dataset.t]}</i>`); });
  const tb = g.querySelector('.stbl');
  if(tb && !tb.dataset.s1){ tb.dataset.s1 = 1; tb.classList.toggle('few', !tb.querySelector('.stenemy'));
    tb.querySelectorAll('.sthead').forEach(h => [...h.children].slice(1).forEach((s, i) => s.insertAdjacentHTML('afterbegin', `<i class="s1-ic">${S1_IC[S1_COLS[i]]}</i>`)));
    /* Bestwert je Spalte und Seite: kleine Krone */
    const hero = {}, foe = {}; let side = hero;
    [...tb.children].forEach(r => { if(r.classList.contains('stenemy')){ side = foe; r.classList.add('s1-sep'); return; } if(r.classList.contains('sthead')) return;
      const h = S.heroes && r.querySelector('.stcell') && S.heroes[r.querySelector('.stcell').dataset.u], sp = h && h.spec && specOf(h.id, h.spec); r.style.setProperty('--c', sp && sp.color || (h ? '#cbbfd8' : '#c8505a')); if(!h) r.classList.add('foe');
      r.querySelectorAll('.stcell').forEach(c => { const n = +c.querySelector('b').textContent || 0, k = c.dataset.k; c.classList.toggle('nil', !n); if(n > 0) (side[k] = side[k] || []).push([n, c]); }); });
    if(tb.querySelectorAll('.strow:not(.foe):not(.sthead)').length > 1) Object.values(hero).forEach(l => { const m = Math.max(...l.map(x => x[0])); l.filter(x => x[0] === m).forEach(x => x[1].querySelector('b').insertAdjacentHTML('beforeend', RS_CROWN)); }); }
  const em = g.querySelector('.vempty'); if(em && !em.querySelector('.s1-em')) em.insertAdjacentHTML('afterbegin', `<i class="s1-em">${TPL_ICON.log}</i>`);
}
{ const _ss = showStats; showStats = function(){ const v = document.getElementById('viewer'), was = !!(v && v.classList.contains('show') && v.classList.contains('st1')), r = _ss.apply(this, arguments);
    try { s1Stats(); if(!was && v.classList.contains('st1')){ const vp = v.querySelector('.vpanel'); vp.classList.remove('tpl-in'); void vp.offsetWidth; vp.classList.add('tpl-in'); } } catch(e){ console.warn('s1 stats', e); } return r; }; }
/* Andere Ansichten im selben Fenster (Inventar, Glossar, Stapel): Statistik-Kleid ablegen */
try { const g = document.getElementById('vGrid'), v = document.getElementById('viewer');
  new MutationObserver(() => { if(v.classList.contains('st1') && document.getElementById('vTitle').textContent !== 'Stats'){ v.classList.remove('st1'); if(!v.classList.contains('tpl-inv')) v.querySelector('.vpanel').classList.remove('tpl', 'tpl-in'); } }).observe(g, {childList:true}); } catch(e){}

/* ---------- Gem Found: Edelsteinhoehle, der gewaehlte Stein schwebt gross ueber dem Sockel ---------- */
const S1_TAB = {socket:'socket', fuse:'fuse', remove:'card'};
function s1Gem(){
  const gs = document.getElementById('gemScreen'); if(!gs || !gs.classList.contains('show')) return;
  if(!gs.querySelector('.gv-bg')){ gs.classList.add('gv'); gs.insertAdjacentHTML('afterbegin', `<div class="gv-bg">${SCRA.cave()}</div>`); gs.querySelector('.gx-main').insertAdjacentHTML('afterend', '<div class="gv-alt"><div class="gv-plate"></div><div class="gv-gem"></div></div>');
    gs.querySelector('.gv-gem').addEventListener('pointerdown', ev => { if(gsMode === 'socket' && gsSel != null) gxDragStart(ev, gsSel); }); }
  const h = S.heroes[gsHero], pl = gs.querySelector('.gv-plate'), gm = gs.querySelector('.gv-gem'); if(!h) return;
  gs.querySelectorAll('#gsTabs .gxtab').forEach(b => { if(!b.querySelector('.s1-ti')) b.insertAdjacentHTML('afterbegin', `<i class="s1-ti">${TPL_ICON[S1_TAB[b.dataset.m]] || ''}</i>`); });
  const cam = gsMode === 'unsocket', g = gsMode === 'socket' ? h.gems.find(x => x.id === gsSel) : null, pick = gsMode === 'fuse' ? gsFuse.map(id => h.gems.find(x => x.id === id)).filter(Boolean) : [];
  const sig = [gsHero, gsMode, g ? [g.id, g.type, g.tier, g.fleeting].join() : '', pick.map(x => x.id).join(), gemColor(g || {tier:1, type:'damage'})].join('|'); if(gs._gv === sig) return; gs._gv = sig;
  gs.classList.toggle('gv-drag', !!g);
  if(g){ const col = gemColor(g), rn = !!g.rune, tile = document.createElement('div'); tile.innerHTML = gxTile(g, 'sel', false);
    const nm = tile.querySelector('.gxt-t b'), sm = tile.querySelector('.gxt-t small'), fx = tile.querySelector('.gxt-fx'), on = tile.querySelector('.gxt-only');
    pl.style.cssText = `--sr:${col}`; pl.style.display = ''; pl.innerHTML = `<small>${sm ? sm.innerHTML : ''}</small><b class="${nm ? nm.className : ''}">${nm ? nm.innerHTML : ''}</b>${fx ? `<div class="gv-fx">${fx.innerHTML}</div>` : ''}${on ? `<div class="gv-only">${on.innerHTML}</div>` : ''}`;
    gm.style.cssText = `--sr:${col}`; gm.className = 'gv-gem one' + (rn ? ' rune' : ''); gm.innerHTML = `<i class="gv-gl"></i><div class="gv-fl">${gemSVG(g, 104)}</div>`;
    gm.animate && gm.animate([{opacity:.2, transform:'translateY(14px) scale(.8)'}, {opacity:1, transform:'none'}], {duration:260, easing:'cubic-bezier(.2,.9,.3,1)'});
  } else if(gsMode === 'fuse'){
    const t = pick.length ? pick[0].tier : 0, col = pick.length ? gemColor(pick[0]) : '#8a7ab0', nx = t >= 5 ? '#f0b0ff' : t ? RARITY[RARITY_ORDER[t]].color : '#8a7ab0';
    pl.style.display = 'none'; gm.style.cssText = `--sr:${pick.length === 3 ? nx : col}`; gm.className = 'gv-gem three' + (pick.length === 3 ? ' ready' : '');
    gm.innerHTML = `<i class="gv-gl"></i>${[0, 1, 2].map(i => `<span class="gv-s s${i}">${pick[i] ? gemSVG(pick[i], 46) : ''}</span>`).join('')}<span class="gv-res" style="color:${nx}">?</span>`;
  } else { pl.style.display = 'none'; gm.style.cssText = ''; gm.className = 'gv-gem prop'; gm.innerHTML = gsMode === 'remove' ? SCRA.brazier() : cam ? SCRA.pliers() : ''; }
}
{ const _rg = renderGemScreen; renderGemScreen = function(){ const r = _rg.apply(this, arguments); try { s1Gem(); } catch(e){ console.warn('s1 gem', e); } return r; }; }

/* ---------- Bestaetigung im Edelstein-Bildschirm und Aufwerten: Tempelrahmen, Bild in der Mitte ---------- */
{ const _oc = openConfirm; openConfirm = function(title){ const r = _oc.apply(this, arguments);
    try { const c = document.getElementById('confirm'), p = c.querySelector('.cf-panel'), ar = c.querySelector('.cf-arrow'); tplDecorate(p); p.classList.add('s1-cf'); p.classList.remove('tpl-in'); void p.offsetWidth; p.classList.add('tpl-in');
      const h = S.heroes && S.heroes[gsHero], g = /^Socket this/.test(title) && h && h.gems.find(x => x.id === gsSel);
      ar.innerHTML = (g ? `<span class="s1-mid">${gemSVG(g, 58)}</span>` : '') + '<i class="s1-ar"></i>'; } catch(e){ console.warn('s1 confirm', e); } return r; }; }
{ const _up = showUpgradePreview; showUpgradePreview = function(){ const r = _up.apply(this, arguments);
    try { const b = [...document.querySelectorAll('#upPreview')].pop(), p = b && b.querySelector('.upp-inner'); if(p){ tplDecorate(p); p.classList.add('s1-up', 'tpl-in'); p.insertAdjacentHTML('afterbegin', '<i class="s1-heat"></i>'); p.querySelector('.upp-arrow').innerHTML = `<span class="s1-mid">${SCRA.strike()}</span><i class="s1-ar"></i>`; } } catch(e){ console.warn('s1 upgrade', e); } return r; }; }
{ const _cu = showCampUpgrade; showCampUpgrade = function(){ const r = _cu.apply(this, arguments);
    try { const rs = document.getElementById('roomScreen'); if(rs && document.getElementById('upGrid')){ rs.classList.add('s1-smith'); rs.insertAdjacentHTML('afterbegin', `<div class="s1-bg">${SCRA.smithy()}</div>`); } } catch(e){ console.warn('s1 smithy', e); } return r; }; }
