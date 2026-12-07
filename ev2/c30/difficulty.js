/* 07.12. Schwierigkeitswahl in der Fusszeile der Heldenwahl (nur Bedienung, noch keine Wirkung): Easy / Normal / Hard, Punktefaktor,
   bei Hard der Knopf "Modifiers" mit Overlay (Affixe folgen). Zustand HSEL.diff, localStorage 'abyssDiff', Start-Aktion traegt
   a.difficulty -> S.difficulty. Koop: Host schaltet um (lobbyData.diff), Gaeste sehen den Wert. Ersetzt .hs-cov. */
const DIFF_KEY = 'abyssDiff';
const DIFFS = {easy:{name:'Easy', f:0.6}, normal:{name:'Normal', f:1.0}, hard:{name:'Hard', f:1.5}};
const DIFF_ORDER = ['easy', 'normal', 'hard'];
const diffFac = k => (DIFFS[k] || DIFFS.normal).f.toFixed(1);
try { const v = localStorage.getItem(DIFF_KEY); HSEL.diff = DIFFS[v] ? v : 'normal'; } catch(e){ HSEL.diff = 'normal'; }
HSEL.mods = HSEL.mods || [];
function diffCur(ctx){                                   // Gast: Wert vom Host, sonst eigener Zustand
  if(ctx && ctx.mode === 'guest'){ const d = NET.lobby && NET.lobby.diff; return DIFFS[d] ? d : 'normal'; }
  return DIFFS[HSEL.diff] ? HSEL.diff : 'normal';
}
function diffSet(k){
  if(!DIFFS[k]) return;
  HSEL.diff = k; try { localStorage.setItem(DIFF_KEY, k); } catch(e){}
  if(HSEL.ctx && HSEL.ctx.mode === 'host'){ try { sendLobby(); } catch(e){} }
  drawDiff();
}
function diffModsHtml(){
  return `<div class="dmod-box"><div class="dmod-title">Hard Modifiers</div>
    <div class="dmod-fac">Total <b>×${diffFac('hard')}</b> score</div>
    <div class="dmod-grid"><div class="dmod-empty">More modifiers coming soon</div></div>
    <button class="mbtn b-pri dmod-done" data-dact="done">Done</button></div>`;
}
function drawDiff(){
  const el = heroSelectEl(), ctx = HSEL.ctx; if(!el || !ctx) return;
  const bar = el.querySelector('.hs-bar'); if(!bar) return;
  const cov = bar.querySelector('.hs-cov'); if(cov) cov.remove();
  const cur = diffCur(ctx), canSet = ctx.mode !== 'guest';
  let box = bar.querySelector('.hs-diff');
  const sig = [cur, canSet, HSEL.mods.length].join('|');
  if(!box){ box = document.createElement('div'); box.className = 'hs-diff'; bar.insertBefore(box, bar.firstChild); }
  if(box._sig !== sig){
    box._sig = sig;
    box.innerHTML = `<div class="dseg" role="group" aria-label="Difficulty">${DIFF_ORDER.map(k =>
      `<button class="dbtn b-no d-${k} ${k === cur ? 'on' : ''}" data-dsel="${k}" ${canSet ? '' : 'disabled'}>${DIFFS[k].name}</button>`).join('')}</div>
      ${cur === 'hard' ? `<button class="dmodbtn b-no" data-dact="mods">Modifiers (${HSEL.mods.length})</button>` : ''}
      <div class="dfac d-${cur}">×${diffFac(cur)} score${canSet ? '' : ' (set by host)'}</div>`;
  }
  if(cur !== 'hard'){ const o = el.querySelector('.dmod'); if(o) o.remove(); }
}
if(!window._diffClick){
  window._diffClick = 1;
  document.addEventListener('click', ev => {
    const t = ev.target.closest && ev.target.closest('[data-dsel],[data-dact]'); if(!t || !t.closest('#heroSelect')) return;
    if(t.dataset.dsel){ if(!t.disabled && HSEL.ctx && HSEL.ctx.mode !== 'guest') diffSet(t.dataset.dsel); return; }
    const el = heroSelectEl(), a = t.dataset.dact;
    if(a === 'mods' && !el.querySelector('.dmod')){
      const o = document.createElement('div'); o.className = 'dmod'; o.innerHTML = diffModsHtml(); el.appendChild(o);
      o.addEventListener('click', e => { if(e.target === o) o.remove(); });
    } else if(a === 'done'){ const o = el.querySelector('.dmod'); if(o) o.remove(); }
  });
}
{ const _d = drawHeroSelect; drawHeroSelect = function(){ const r = _d.apply(this, arguments); try { drawDiff(); } catch(e){ console.warn('diff', e); } return r; }; }
{ const _ld = lobbyData; lobbyData = function(){ const d = _ld.apply(this, arguments); d.diff = DIFFS[HSEL.diff] ? HSEL.diff : 'normal'; return d; }; }
{ const _la = logAct; logAct = function(a){ if(a && a.t === 'start' && !a.difficulty) a.difficulty = DIFFS[HSEL.diff] ? HSEL.diff : 'normal'; return _la.apply(this, arguments); }; }
{ const _sr = startRun; startRun = function(a){ S.difficulty = DIFFS[a && a.difficulty] ? a.difficulty : 'normal'; const r = _sr.apply(this, arguments); S.difficulty = DIFFS[a && a.difficulty] ? a.difficulty : 'normal'; return r; }; }
