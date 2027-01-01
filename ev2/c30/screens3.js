/* ===== SCREENS3 (25.12.): Heldenwahl und Koop-Lobby (Halle, Rahmen, Nischen mit Namen), eigene Symbole fuer jede Option =====
   Nur Anzeige: Auswahl, Ziehen, Lobby und die Scrollleiste (hsbar.js) bleiben unveraendert. Aussehen: screens3.css. ===== */
const SCRC = (() => {
const {mk, OL, P, L, EL, RC, at} = EVART; let c = '';
function gate(){ const S = mk(1701);
  S.add('<rect x="-20" y="-500" width="1320" height="540" fill="#171032"/>', S.wall(-20, -60, 1300, 640, 44, ['#33265e', '#403072', '#271c4c'], {line:'#140c2a', sw:2.6}), `<rect x="-20" y="-60" width="1320" height="700" fill="${S.V('rgba(10,5,24,.55)', [.25, 'rgba(10,5,24,.05)'], 'rgba(10,5,24,.45)')}"/>`);
  [[8, 34], [1272, 34]].forEach(([x, w]) => S.add(S.column(x, -30, 640, w, ['#a89ed0', '#6e6498', '#3a3260'])));
  S.add(S.floor(640, ['#4a3a78', '#221640'], 600, 300, {}));
  return S.end(0).replace('xMidYMid slice', 'xMidYMax slice'); }
return {gate:() => c || (c = gate())};
})();
if(typeof heroSelectEl === 'function'){ const _hs = heroSelectEl; heroSelectEl = function(){ const el = _hs.apply(this, arguments);
    try { if(el && !el.querySelector('.s3-bg')){ el.classList.add('s3'); el.insertAdjacentHTML('afterbegin', `<div class="s3-bg">${SCRC.gate()}</div>`); } } catch(e){ console.warn('s3 hs', e); } return el; }; }

/* ---------- Optionen: jede Zeile hat ihr eigenes Symbol ---------- */
Object.assign(TPL_ICON, {
  swap:`<svg viewBox="0 0 24 24"><circle cx="6.600" cy="8" r="3" fill="#ffc93c" ${TPL_O}/><path d="M2 17.600c.2-3.600 1.900-5.400 4.600-5.400s4.400 1.800 4.600 5.400z" fill="#e0902a" ${TPL_O}/><circle cx="17.400" cy="11" r="3" fill="#5ab4ff" ${TPL_O}/><path d="M12.800 20.600c.2-3.600 1.900-5.400 4.600-5.400s4.400 1.800 4.600 5.400z" fill="#2a78c8" ${TPL_O}/><path d="M12 3.600h4.600V1.600l4.200 3.500-4.200 3.500v-2H12z" fill="#7ae07a" ${TPL_O}/></svg>`,
  ask:`<svg viewBox="0 0 24 24"><path d="M6 2.600h12v3c0 3-2.400 4.600-4 6.400 1.600 1.800 4 3.400 4 6.400v3H6v-3c0-3 2.400-4.600 4-6.400-1.600-1.800-4-3.400-4-6.400z" fill="#c8e4ff" ${TPL_O}/><path d="M7.600 7.200h8.800c-.6 1.800-2.800 3-4.400 4.600-1.600-1.600-3.800-2.800-4.400-4.600zM7.200 20.200c.4-2.600 2.800-3.400 4.800-4.200 2 .8 4.400 1.600 4.800 4.200z" fill="#ffb83a"/><path d="M4.600 2.600h14.800M4.600 21.400h14.800" stroke="#0a0614" stroke-width="4.400" stroke-linecap="round"/><path d="M4.600 2.600h14.800M4.600 21.400h14.800" stroke="#c88a3a" stroke-width="2" stroke-linecap="round"/></svg>`,
  undo:`<svg viewBox="0 0 24 24"><path d="M8 8.500h6.500a5 5 0 0 1 0 10H8" fill="none" stroke="#0a0614" stroke-width="5.600" stroke-linecap="round"/><path d="M8 8.500h6.500a5 5 0 0 1 0 10H8" fill="none" stroke="#ff9a5a" stroke-width="2.800" stroke-linecap="round"/><path d="M9.600 3v11L2.600 8.500z" fill="#ff9a5a" ${TPL_O}/></svg>`,
  tip:`<svg viewBox="0 0 24 24"><path d="M12 2.400a7 7 0 0 0-4 12.700c.8.600 1.200 1.300 1.200 2.300h5.600c0-1 .4-1.700 1.200-2.300A7 7 0 0 0 12 2.400z" fill="#ffe27a" ${TPL_O}/><path d="M9.400 18.200h5.200v2.200L13 22h-2l-1.600-1.600z" fill="#9aa4bc" ${TPL_O}/><path d="M10 9.500l2 2 2-2M12 11.500v5" fill="none" stroke="#b8741a" stroke-width="1.400"/></svg>`,
  bug:`<svg viewBox="0 0 24 24"><path d="M4 6h16v11H10l-4 4v-4H4z" fill="#e0565a" ${TPL_O}/><path d="M12 8.200v4.400" stroke="#fff4e0" stroke-width="2.400" stroke-linecap="round"/><circle cx="12" cy="14.900" r="1.300" fill="#fff4e0"/></svg>` });
const S3_OPT = {optAutoHero:'swap', optEndAsk:'ask', optReopen:'undo', optTips:'tip', optTipsReset:'undo', optCrash:'bug'};
function s3Opts(){ for(const id in S3_OPT){ const x = document.getElementById(id), r = x && x.closest('.orow'), s = r && r.querySelector(':scope > span'); if(!s) continue;
    let i = s.querySelector('.tpl-oi'); if(!i){ s.insertAdjacentHTML('afterbegin', '<i class="tpl-oi"></i>'); i = s.querySelector('.tpl-oi'); } if(i.dataset.s3 !== id){ i.dataset.s3 = id; i.innerHTML = TPL_ICON[S3_OPT[id]]; } } }
try { const op = document.getElementById('mOpts'); if(op){ setTimeout(() => { try { s3Opts(); } catch(e){} }, 0); new MutationObserver(() => { try { s3Opts(); } catch(e){} }).observe(op, {childList:true}); } } catch(e){}
