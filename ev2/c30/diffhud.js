/* ===== 07.12.: Schwierigkeit + Hard-Modifiers sichtbar (Topbar im Run, Run-Recap). Nutzt nur die Helfer aus difficulty.js
   (diffIcon, diffModIcon, DIFF_MODS, DIFF_MOD_NAME, diffScoreMult). Optik des Modifiers-Fensters: difficulty.js/.css. ===== */
const DH_COL = {easy:'#7ed87e', normal:'#a9a2b8', hard:'#ff7a6a'};
const dhFmt = f => (+f).toFixed(2);   // immer zwei Nachkommastellen (x1.10, x2.94)
function diffRunInfo(){
  const k = DIFFS[S.difficulty] ? S.difficulty : 'normal';
  const ids = (k === 'hard' || k === 'nightmare') && Array.isArray(S.diffMods) ? S.diffMods.filter(id => DIFF_MODS[id]) : [];
  const f = S.diffMult > 0 ? S.diffMult : diffScoreMult(k, ids);
  return {k, name:DIFFS[k].name, f, fac:dhFmt(f), mods:ids.map(id => ({id, name:DIFF_MOD_NAME[id] || DIFF_MODS[id].name, f:DIFF_MODS[id].f, desc:DIFF_MODS[id].desc || ''}))};
}
/* Aktueller Score = was der Run jetzt beim Ende bekaeme (gleiche Funktion wie Recap: rcScore -> lbScore, inkl. S.diffMult). Nur neu gerechnet, wenn sich Raeume/Tode/Faktor aendern. */
let _dhScKey = '', _dhScVal = null;
function dhScore(){
  try {
    const rs = S.rs; if(!rs) return null;
    let d = 0; for(const id in rs.h) d += rs.h[id].falls || 0;
    const key = (rs.fl || []).length + '|' + (rs.ol || []).length + '|' + d + '|' + (S.diffMult || 0) + '|' + S.difficulty;
    if(key !== _dhScKey){ _dhScKey = key; _dhScVal = rcScore(false); }
    return _dhScVal;
  } catch(x){ return null; }
}
function diffRunTipHtml(I, sc){
  I = I || diffRunInfo(); if(sc === undefined) sc = dhScore();
  const mods = I.mods.map(m => `<div class="dh-trow"><i class="dico">${diffModIcon((DIFF_MODS[m.id] && DIFF_MODS[m.id].icon) || m.id)}</i><span><b>${m.name}</b> <em>×${dhFmt(m.f)}</em><br>${m.desc}</span></div>`).join('');
  return `<div class="dtip dtip-run"><b><i class="dico dico-t">${diffIcon(I.k)}</i>${I.name}</b>${DIFF_TIP[I.k]}<div class="dtip-f">Score ×${I.fac}</div>${sc != null ? `<div class="dtip-f dh-cur">Current score: ${sc.toLocaleString('en-US')} (×${I.fac} included)</div>` : ''}${mods ? `<div class="dh-tmods">${mods}</div>` : ''}</div>`;
}
function diffModTipHtml(m){
  return `<div class="dtip dtip-run"><b><i class="dico dico-t">${diffModIcon((DIFF_MODS[m.id] && DIFF_MODS[m.id].icon) || m.id)}</i>${m.name}</b>${m.desc}<div class="dtip-f">Score ×${dhFmt(m.f)}</div></div>`;
}
/* Block fuer den Recap-Kopf */
function diffRunBlock(){
  const I = diffRunInfo();
  return `<div class="dh-rc dh-${I.k}" data-tip="${I.name}" data-tiph="${encodeURIComponent(diffRunTipHtml(I, null))}">
    <div class="dh-r1"><i class="dico">${diffIcon(I.k)}</i><b>${I.name}</b><span>×${I.fac}</span></div>
    ${I.mods.length ? `<div class="dh-r2">${I.mods.map(m => `<i class="dico dh-m" data-tip="${m.name}" data-tiph="${encodeURIComponent(diffModTipHtml(m))}">${diffModIcon((DIFF_MODS[m.id] && DIFF_MODS[m.id].icon) || m.id)}</i>`).join('')}</div>` : ''}</div>`;
}
window.diffRunInfo = diffRunInfo; window.diffRunBlock = diffRunBlock;
/* Topbar-Element (rechts, vor dem Gold) */
let _dhSig = '';
function diffHudUpdate(){
  const R = document.querySelector('#hud .hudR'); if(!R) return;
  let e = document.getElementById('diffHud');
  if(!S.runActive || !S.heroes){ if(e) e.style.display = 'none'; _dhSig = ''; return; }
  const I = diffRunInfo(), sc = dhScore(), sig = I.k + '|' + I.fac + '|' + I.mods.map(m => m.id).join(',') + '|' + sc;
  if(!e){ e = document.createElement('span'); e.id = 'diffHud'; R.insertBefore(e, R.firstChild); }
  e.style.display = '';
  if(sig === _dhSig) return; _dhSig = sig;
  e.className = 'dh-top dh-' + I.k;
  e.innerHTML = `<i class="dico">${diffIcon(I.k)}</i>${I.mods.length ? `<small>${I.mods.length}</small>` : ''}${sc != null ? `<b class="dh-sc">\u2605 ${sc.toLocaleString('en-US')}</b>` : ''}`;
  e.dataset.tip = I.name; e.dataset.tiph = encodeURIComponent(diffRunTipHtml(I, sc));
}
setInterval(() => { try { diffHudUpdate(); } catch(x){} }, 400);
