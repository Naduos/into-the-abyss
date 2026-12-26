/* 19.12.: Spielen mit mehreren Helden: Plaketten (Energie, spielbare Karten) in der Heldenliste, Shift+1-4, Auto-Wechsel, Rueckfrage bei End Turn.
   Alles nur lokale UI (OPT, DOM), nichts in S und nichts im Sync. Tab und Klick auf die eigene Figur gab es schon (switchHero, onHeroClick). */
(function(){
const css = document.createElement('style');
css.textContent = `
.hsw .mhb{display:flex;gap:3px;flex:none;margin-left:auto;font-style:normal}
.hsw .mhb u{display:inline-flex;align-items:center;justify-content:center;min-width:16px;height:16px;padding:0 3px;border-radius:8px;font:800 10px Inter,sans-serif;text-decoration:none;box-sizing:border-box}
.hsw .mhb .mhe{background:#1d3f6e;color:#9fd4ff;border:1px solid #4d8fd6}
.hsw .mhb .mhc{background:#4a2c6e;color:#e6c8ff;border:1px solid #9a68d0;border-radius:3px}
.hsw.mh-spent:not(.on){opacity:.42;filter:grayscale(.7)}
.hsw.mh-spent .mhb u{background:#2a2830;color:#8a8794;border-color:#4a4852}
.hsw.mh-ready:not(.on):not(.done){border-color:#8a7a3a;box-shadow:0 0 7px rgba(255,210,100,.28)}
#mhDlg{position:absolute;inset:0;display:grid;place-items:center;background:rgba(0,0,0,.7);z-index:60}
#mhDlg h2{font-size:20px;max-width:420px;line-height:1.3}
#mhAsk{display:flex;align-items:center;justify-content:center;gap:8px;margin:14px 0 0;color:#cfc4dc;font:600 13px Inter,sans-serif;cursor:pointer}
#mhAsk input{width:16px;height:16px;cursor:pointer}
`;
document.head.appendChild(css);
const live = () => (typeof PREVIEW === 'undefined' || !PREVIEW) && !window.__SIM;
const optOn = k => OPT[k] === undefined || +OPT[k] !== 0;
const save = () => { try { localStorage.setItem('dc-options', JSON.stringify(OPT)); } catch(e){} };
const playCount = h => { let n = 0;
  try { for(const c of h.hand){ const s = stats(c), d = cardD(c);
    if(d.unplayable || ((d.xCost || (s.ax && s.ax.xCost)) && h.energy < 1) || s.cost > h.energy || s.depthCost > (h.status.depth || 0) || lacksSanity(h, s) || noServant(h, s) || axBlocked(h, s)) continue; n++; } } catch(e){}
  return n; };
window.mhPlayCount = playCount;
const canAct = h => !!h && !h.dead && !h.turnDone && playCount(h) > 0;   // 26.12. (Nutzer): auch ohne Energie, solange eine kostenlose Karte (z. B. Follow-up) spielbar ist
window.mhCanAct = canAct;
const ownList = () => heroList().filter(x => mine(x.id) && !x.dead);

function badges(){
  if(!live()) return;
  const box = document.getElementById('heroSwitch'); if(!box || S.phase !== 'hero') return;
  box.querySelectorAll('.hsw').forEach(b => { const h = S.heroes[b.dataset.id]; if(!h) return;
    const n = playCount(h), can = canAct(h);
    let m = b.querySelector('.mhb'); if(!m){ m = document.createElement('em'); m.className = 'mhb'; m.innerHTML = '<u class="mhe"></u><u class="mhc"></u>'; b.appendChild(m); }
    const e = m.firstChild, c = m.lastChild, et = String(h.energy), ct = String(n);
    if(e.textContent !== et) e.textContent = et; if(c.textContent !== ct) c.textContent = ct;
    e.title = 'Energy left'; c.title = 'Cards you can play now';
    b.classList.toggle('mh-spent', !can); b.classList.toggle('mh-ready', can);
  });
}
let raf = 0; const soon = () => { if(raf) return; raf = requestAnimationFrame(() => { raf = 0; try { badges(); autoCheck(); } catch(e){} }); };

/* Auto-Wechsel: nur wenn der aktive Held gerade von spielbar auf nicht mehr spielbar gefallen ist */
const prev = {}; let prevRound = -1, autoT = 0;
function autoCheck(){
  if(!live() || S.phase !== 'hero'){ return; }
  if(prevRound !== S.round){ prevRound = S.round; for(const k in prev) delete prev[k]; }
  const a = activeHero(); if(!a || !mine(a.id)) return;
  const was = prev[a.id], now = canAct(a);
  prev[a.id] = now;
  if(was !== true || now || !optOn('autoHero')) return;
  clearTimeout(autoT); const id = a.id;
  const hop = () => {
    if(S.phase === 'hero' && S.active === id && (qRunning || Q.length)){ autoT = setTimeout(hop, 200); return; }   // Karte laeuft noch und kann eine kostenlose nachziehen
    try { if(S.phase !== 'hero' || S.active !== id || S.selected !== null || DRAG.active || canAct(S.heroes[id])) return;
      const l = ownList(); if(l.length < 2) return;
      const i = l.findIndex(x => x.id === id);
      for(let k = 1; k < l.length; k++){ const n = l[(i + k) % l.length]; if(canAct(n)){ switchHero(n.id); return; } }
    } catch(e){} };
  autoT = setTimeout(hop, 650);
}
['renderHeroSwitch', 'refreshUI', 'renderHand'].forEach(nm => { try { const f = window[nm] || eval(nm); if(typeof f !== 'function') return;
  const w = function(){ const r = f.apply(this, arguments); soon(); return r; };
  eval(nm + ' = w'); } catch(e){} });

/* Tasten: Shift+1 bis Shift+4 waehlt den eigenen Helden (1-4 ohne Shift bleiben Kartentasten). Tab nicht in Textfeldern/waehrend Ziehen. */
const blocked = () => { try { return menuOpen() || viewerOpen() || $('#confirm').classList.contains('show') || $('#gemScreen').classList.contains('show') || $('#overlay').classList.contains('show') || DRAG.active || document.getElementById('mhDlg'); } catch(e){ return true; } };
const typing = t => t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || (t && t.isContentEditable);
addEventListener('keydown', ev => {
  if(!live() || S.phase !== 'hero') return;
  if(ev.key === 'Tab'){ if(typing(ev.target) || DRAG.active) ev.stopImmediatePropagation(); return; }
  const m = /^Digit([1-4])$/.exec(ev.code || '');
  if(!m || !ev.shiftKey || ev.ctrlKey || ev.altKey || ev.metaKey) return;
  if(typing(ev.target) || blocked()) return;
  ev.preventDefault(); ev.stopImmediatePropagation();
  const l = ownList(), h = l[+m[1] - 1]; if(h && h.id !== S.active) switchHero(h.id);
}, true);

/* End Turn: Rueckfrage, wenn ein eigener Held noch spielen kann */
let bypass = false;
const needAsk = () => { if(!live() || S.phase !== 'hero' || !optOn('endAsk') || bypass) return null;
  const l = ownList().filter(h => h.energy > 0 && canAct(h)); return l.length ? l : null; };
function ask(l, go){
  if(document.getElementById('mhDlg')) return;
  const names = l.map(x => heroLabel(x.id)); const who = names.length > 1 ? names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1] : names[0];
  const d = document.createElement('div'); d.id = 'mhDlg'; d.className = 'show';
  d.innerHTML = `<div class="cf-panel"><h2></h2><label id="mhAsk"><input type="checkbox"> Don't ask again</label><div class="cf-btns"><button class="skip" id="mhNo">Keep playing</button><button id="mhYes">End turn</button></div></div>`;
  d.querySelector('h2').textContent = `${who} can still play cards. End turn anyway?`;
  ($('#stage') || document.body).appendChild(d);
  const close = () => { d.remove(); removeEventListener('keydown', key, true); };
  const yes = () => { const c = d.querySelector('input').checked; close(); if(c){ OPT.endAsk = 0; save(); optShow(); } go(); };
  const key = ev => { const k = ev.key.toLowerCase(); ev.stopImmediatePropagation(); ev.preventDefault(); if(k === 'enter') yes(); else if(k === 'escape') close(); };
  addEventListener('keydown', key, true);
  d.querySelector('#mhYes').onclick = ev => { ev.stopPropagation(); yes(); };
  d.querySelector('#mhNo').onclick = ev => { ev.stopPropagation(); close(); };
  d.addEventListener('click', ev => { ev.stopPropagation(); if(ev.target === d) close(); });
  setTimeout(() => { try { d.querySelector('#mhYes').focus(); } catch(e){} }, 0);
}
const doEnd = f => { bypass = true; try { f(); } finally { bypass = false; } };
const orig = localEndTurn;
localEndTurn = function(){ const l = needAsk(); if(l){ deselect(); return ask(l, () => doEnd(orig)); } return orig.apply(this, arguments); };
document.addEventListener('click', ev => { const b = ev.target && ev.target.closest && ev.target.closest('#endTurn'); if(!b) return;
  const l = needAsk(); if(!l) return; ev.stopImmediatePropagation(); ev.preventDefault(); deselect(); ask(l, () => doEnd(orig)); }, true);
/* Enter/Leertaste im Dialog: der globale Handler behandelt #confirm schon (Enter = Ja, Esc = Nein) */

/* Optionen */
function optShow(){ [['optAutoHero', 'autoHero'], ['optEndAsk', 'endAsk']].forEach(([id, k]) => { const seg = document.getElementById(id); if(seg) seg.querySelectorAll('button').forEach(b => b.classList.toggle('on', +b.dataset.v === (optOn(k) ? 1 : 0))); }); }
[['optAutoHero', 'autoHero'], ['optEndAsk', 'endAsk']].forEach(([id, k]) => { const seg = document.getElementById(id); if(!seg) return;
  seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { OPT[k] = +b.dataset.v; save(); optShow(); })); });
const mo = document.getElementById('mOptions'); if(mo) mo.addEventListener('click', optShow);
optShow();
})();
