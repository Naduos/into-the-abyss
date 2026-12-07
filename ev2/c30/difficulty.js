/* 07.12. Schwierigkeitswahl in der Fusszeile der Heldenwahl (nur Bedienung, noch keine Wirkung): Easy / Normal / Hard, Punktefaktor,
   bei Hard der Knopf "Modifiers" mit Overlay (Affixe folgen). Zustand HSEL.diff, localStorage 'abyssDiff', Start-Aktion traegt
   a.difficulty -> S.difficulty. Koop: Host schaltet um (lobbyData.diff), Gaeste sehen den Wert. Ersetzt .hs-cov. */
/* Schwierigkeits-Symbole (viewBox 0 0 24 24): easy=gruener Schaedel mit Schleife, normal=heller Schaedel, hard=roter Schaedel mit Hoernern */
const DIFF_ICON = {
 "easy": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"100%\" height=\"100%\"><defs><linearGradient id=\"es3S\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#c2f78f\"/><stop offset=\"1\" stop-color=\"#2f9640\"/></linearGradient><linearGradient id=\"es3B\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#ff9cc0\"/><stop offset=\"1\" stop-color=\"#c8306a\"/></linearGradient></defs><path d=\"M12 6.6C8.3 6.6 5.9 9.2 5.9 12.5C5.9 14.4 6.7 15.7 7.9 16.4L8 17.8C8 18.6 8.6 19.2 9.4 19.2L14.6 19.2C15.4 19.2 16 18.6 16 17.8L16.1 16.4C17.3 15.7 18.1 14.4 18.1 12.5C18.1 9.2 15.7 6.6 12 6.6Z\" fill=\"url(#es3S)\" stroke=\"#0a0614\" stroke-width=\"1.3\" stroke-linejoin=\"round\"/><path d=\"M8.3 12.8C9 11.9 10.2 11.9 10.9 12.8\" fill=\"none\" stroke=\"#0a0614\" stroke-width=\"1.2\" stroke-linecap=\"round\"/><circle cx=\"14.4\" cy=\"12.6\" r=\"1.55\" fill=\"#0a0614\"/><circle cx=\"14.9\" cy=\"12.1\" r=\".5\" fill=\"#fff\"/><path d=\"M12 14.1L11.4 15.0H12.6Z\" fill=\"#0a0614\" stroke=\"#0a0614\" stroke-width=\".5\" stroke-linejoin=\"round\"/><ellipse cx=\"7.9\" cy=\"15.0\" rx=\".9\" ry=\".5\" fill=\"#ff9aa8\" opacity=\".7\"/><ellipse cx=\"16.1\" cy=\"15.0\" rx=\".9\" ry=\".5\" fill=\"#ff9aa8\" opacity=\".7\"/><path d=\"M9.9 15.8C11.1 17.3 12.9 17.3 14.1 15.8Z\" fill=\"#0a0614\" stroke=\"#0a0614\" stroke-width=\".8\" stroke-linejoin=\"round\"/><path d=\"M11.3 16.5C11.8 17.0 12.4 17.0 12.8 16.5\" fill=\"#ff7a8c\"/><path d=\"M8 11.0C8.6 9.6 9.8 8.6 11.2 8.3\" fill=\"none\" stroke=\"#fff\" stroke-opacity=\".32\" stroke-width=\".9\" stroke-linecap=\"round\"/><path d=\"M15.6 6.9L19.8 4.6C20.9 5.7 20.9 8.6 19.8 9.6Z\" fill=\"url(#es3B)\" stroke=\"#0a0614\" stroke-width=\"1\" stroke-linejoin=\"round\"/><path d=\"M15.6 6.9L12.8 3.4C11.6 4.4 11.4 7 12.4 8.2Z\" fill=\"url(#es3B)\" stroke=\"#0a0614\" stroke-width=\"1\" stroke-linejoin=\"round\"/><circle cx=\"15.6\" cy=\"6.9\" r=\"1.2\" fill=\"#ff7aa8\" stroke=\"#0a0614\" stroke-width=\".9\"/><path d=\"M17 6.2L19 5.3\" stroke=\"#fff\" stroke-opacity=\".45\" stroke-width=\".6\" stroke-linecap=\"round\"/></svg>",
 "normal": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"100%\" height=\"100%\"><defs><linearGradient id=\"dnS\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#ece6d6\"/><stop offset=\"1\" stop-color=\"#8c8576\"/></linearGradient></defs><path d=\"M12 4.4C7.6 4.4 4.9 7.5 4.9 11.4C4.9 13.6 5.9 15 7.3 15.8L7.5 18C7.5 18.8 8.1 19.5 8.9 19.5L15.1 19.5C15.9 19.5 16.5 18.8 16.5 18L16.7 15.8C18.1 15 19.1 13.6 19.1 11.4C19.1 7.5 16.4 4.4 12 4.4Z\" fill=\"url(#dnS)\" stroke=\"#0a0614\" stroke-width=\"1.3\" stroke-linejoin=\"round\"/><ellipse cx=\"9.2\" cy=\"11.7\" rx=\"1.9\" ry=\"2.1\" fill=\"#0a0614\"/><ellipse cx=\"14.8\" cy=\"11.7\" rx=\"1.9\" ry=\"2.1\" fill=\"#0a0614\"/><path d=\"M12 14.1L11 15.8H13Z\" fill=\"#0a0614\"/><path d=\"M10.4 17.2V19.4M12 17.2V19.4M13.6 17.2V19.4\" stroke=\"#0a0614\" stroke-width=\"1\" stroke-linecap=\"round\"/><path d=\"M7.6 8.4C8.4 6.9 9.8 6 11.4 5.8\" fill=\"none\" stroke=\"#fff\" stroke-opacity=\".35\" stroke-width=\".9\" stroke-linecap=\"round\"/></svg>",
 "hard": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"100%\" height=\"100%\"><defs><linearGradient id=\"dhH\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#9a8a78\"/><stop offset=\"1\" stop-color=\"#3a2a24\"/></linearGradient><linearGradient id=\"dhS\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#d8424a\"/><stop offset=\"1\" stop-color=\"#5c0c16\"/></linearGradient><radialGradient id=\"dhE\"><stop offset=\"0\" stop-color=\"#ffb14a\"/><stop offset=\".6\" stop-color=\"#e2401e\"/><stop offset=\"1\" stop-color=\"#e2401e\" stop-opacity=\"0\"/></radialGradient></defs><path d=\"M6.6 9.4C3.9 8.6 2.3 5.9 2.5 2.2C3.9 4.5 5.9 5.7 8.6 6.3Z\" fill=\"url(#dhH)\" stroke=\"#0a0614\" stroke-width=\"1.2\" stroke-linejoin=\"round\"/><path d=\"M6.6 9.4C3.9 8.6 2.3 5.9 2.5 2.2C3.9 4.5 5.9 5.7 8.6 6.3Z\" transform=\"matrix(-1 0 0 1 24 0)\" fill=\"url(#dhH)\" stroke=\"#0a0614\" stroke-width=\"1.2\" stroke-linejoin=\"round\"/><path d=\"M12 4.4C7.6 4.4 4.9 7.5 4.9 11.4C4.9 13.6 5.9 15 7.3 15.8L7.5 18C7.5 18.8 8.1 19.5 8.9 19.5L15.1 19.5C15.9 19.5 16.5 18.8 16.5 18L16.7 15.8C18.1 15 19.1 13.6 19.1 11.4C19.1 7.5 16.4 4.4 12 4.4Z\" fill=\"url(#dhS)\" stroke=\"#0a0614\" stroke-width=\"1.3\" stroke-linejoin=\"round\"/><path d=\"M6.9 10.2L11.1 11.9L10.7 13.8C9 14.3 7.4 13.2 6.9 10.2Z\" fill=\"#0a0614\"/><path d=\"M17.1 10.2L12.9 11.9L13.3 13.8C15 14.3 16.6 13.2 17.1 10.2Z\" fill=\"#0a0614\"/><circle cx=\"9.5\" cy=\"12.4\" r=\"1.2\" fill=\"url(#dhE)\"/><circle cx=\"14.5\" cy=\"12.4\" r=\"1.2\" fill=\"url(#dhE)\"/><path d=\"M12 14.2L11 15.9H13Z\" fill=\"#0a0614\"/><path d=\"M10.4 17.2V19.4M12 17.2V19.4M13.6 17.2V19.4\" stroke=\"#0a0614\" stroke-width=\"1\" stroke-linecap=\"round\"/><path d=\"M7.6 8.4C8.4 6.9 9.8 6 11.4 5.8\" fill=\"none\" stroke=\"#fff\" stroke-opacity=\".35\" stroke-width=\".9\" stroke-linecap=\"round\"/></svg>"
};

/* Symbol je Instanz mit eindeutigen Gradient-IDs (mehrfach auf einer Seite nutzbar): diffIcon('hard') */
function diffIcon(k){
  const svg = DIFF_ICON[k] || DIFF_ICON.normal, n = (window._diffIconN = (window._diffIconN || 0) + 1);
  return svg.replace(/id="([^"]+)"/g, 'id="$1_' + n + '"').replace(/url\(#([^)]+)\)/g, 'url(#$1_' + n + ')');
}
window.DIFF_ICON = DIFF_ICON; window.diffIcon = diffIcon;

const DIFF_KEY = 'abyssDiff';
const DIFFS = {easy:{name:'Easy', f:0.6}, normal:{name:'Normal', f:1.0}, hard:{name:'Hard', f:1.5}};
const DIFF_ORDER = ['easy', 'normal', 'hard'];
const DIFF_MODS = {};                                    // Modifier-Register: id -> {name, f} (f = Punktefaktor), folgt
/* Gesamtfaktor = Basis der Stufe x Produkt der Faktoren aller aktiven Modifier (nur bei Hard). Fuer lbScore nutzbar. */
function diffScoreMult(k, mods){
  const d = DIFFS[k] || DIFFS.normal; let m = d.f;
  if(k === 'hard') (mods || HSEL.mods || []).forEach(id => { const q = DIFF_MODS[id]; if(q && q.f) m *= q.f; });
  return Math.round(m * 100) / 100;
}
window.diffScoreMult = diffScoreMult; window.DIFF_MODS = DIFF_MODS;
const diffFac = (k, mods) => { const v = diffScoreMult(k, mods); return String(parseFloat(v.toFixed(2))).replace(/^(\d+)$/, '$1.0'); };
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
  return `<div class="dmod-box"><div class="dmod-title"><i class="dico dico-m">${diffIcon('hard')}</i>Hard Modifiers</div>
    <div class="dmod-fac">Total <b>×${diffFac('hard', HSEL.mods)}</b> score</div>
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
      `<button class="dbtn b-no d-${k} ${k === cur ? 'on' : ''}" data-dsel="${k}" ${canSet ? '' : 'disabled'}><i class="dico">${diffIcon(k)}</i>${DIFFS[k].name}</button>`).join('')}</div>
      <button class="dmodbtn b-no" data-dact="mods" ${cur === 'hard' ? '' : 'tabindex="-1" aria-hidden="true" style="visibility:hidden"'}><i class="dico dico-s">${diffIcon('hard')}</i>Modifiers (${HSEL.mods.length})</button>
      <div class="dfac d-${cur}">×${diffFac(cur, HSEL.mods)} score${canSet ? '' : ' (set by host)'}</div>`;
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
