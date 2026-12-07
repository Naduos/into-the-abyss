/* ===== 07.12.: Schwierigkeit + Hard-Modifiers sichtbar (Topbar im Run, Run-Recap). Nutzt nur die Helfer aus difficulty.js
   (diffIcon, diffModIcon, DIFF_MODS, DIFF_MOD_NAME, diffScoreMult). Optik des Modifiers-Fensters: difficulty.js/.css. ===== */
const DH_COL = {easy:'#7ed87e', normal:'#a9a2b8', hard:'#ff7a6a'};
const dhFmt = f => (+f).toFixed(2);   // immer zwei Nachkommastellen (x1.10, x2.94)
function diffRunInfo(){
  const k = DIFFS[S.difficulty] ? S.difficulty : 'normal';
  const ids = k === 'hard' && Array.isArray(S.diffMods) ? S.diffMods.filter(id => DIFF_MODS[id]) : [];
  const f = S.diffMult > 0 ? S.diffMult : diffScoreMult(k, ids);
  return {k, name:DIFFS[k].name, f, fac:dhFmt(f), mods:ids.map(id => ({id, name:DIFF_MOD_NAME[id] || DIFF_MODS[id].name, f:DIFF_MODS[id].f, desc:DIFF_MODS[id].desc || ''}))};
}
function diffRunTipHtml(I){
  I = I || diffRunInfo();
  const mods = I.mods.map(m => `<div class="dh-trow"><i class="dico">${diffModIcon((DIFF_MODS[m.id] && DIFF_MODS[m.id].icon) || m.id)}</i><span><b>${m.name}</b> <em>×${dhFmt(m.f)}</em><br>${m.desc}</span></div>`).join('');
  return `<div class="dtip dtip-run"><b><i class="dico dico-t">${diffIcon(I.k)}</i>${I.name}</b>${DIFF_TIP[I.k]}<div class="dtip-f">Score ×${I.fac}</div>${mods ? `<div class="dh-tmods">${mods}</div>` : ''}</div>`;
}
function diffModTipHtml(m){
  return `<div class="dtip dtip-run"><b><i class="dico dico-t">${diffModIcon((DIFF_MODS[m.id] && DIFF_MODS[m.id].icon) || m.id)}</i>${m.name}</b>${m.desc}<div class="dtip-f">Score ×${dhFmt(m.f)}</div></div>`;
}
/* Block fuer den Recap-Kopf */
function diffRunBlock(){
  const I = diffRunInfo();
  return `<div class="dh-rc dh-${I.k}" data-tip="${I.name}" data-tiph="${encodeURIComponent(diffRunTipHtml(I))}">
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
  const I = diffRunInfo(), sig = I.k + '|' + I.fac + '|' + I.mods.map(m => m.id).join(',');
  if(!e){ e = document.createElement('span'); e.id = 'diffHud'; R.insertBefore(e, R.firstChild); }
  e.style.display = '';
  if(sig === _dhSig) return; _dhSig = sig;
  e.className = 'dh-top dh-' + I.k;
  e.innerHTML = `<i class="dico">${diffIcon(I.k)}</i>${I.mods.length ? `<small>${I.mods.length}</small>` : ''}`;
  e.dataset.tip = I.name; e.dataset.tiph = encodeURIComponent(diffRunTipHtml(I));
}
setInterval(() => { try { diffHudUpdate(); } catch(x){} }, 400);
