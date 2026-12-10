/* 10.12. Endboss Paket 10 (Entwurf 8.1, Variante A): Fortschritts-Coda in der Run-Leiste #fightNo hinter Biom IV.
   Kleine Sanctum-Perle + Augen-Raute (.rp-fin). Nur sichtbar bei FIN_ON (im Build aus) - sonst bleibt die Leiste unveraendert.
   Zustand aus S.fin (finvote.js): ohne S.fin verschleiert; 'sanctum' / 'boss' / 'won' / 'lost'; 'left' oder Run vorher beendet = geschlossenes Lid.
   Nur transform/opacity animiert. Der Affix (affixused.js place()) liest die Leistenbreite per ResizeObserver und rueckt mit. */
(() => {
const K = '#0e0414', V = 'rgba(180,140,255,.26)';
const pearl = st => { const f = {veil:['none', V], now:['#ffe9a8', K], done:['#a8884a', K]}[st];
  return `<svg class="rpf-s ${st}" width="9" height="9" viewBox="0 0 9 9"><circle cx="4.5" cy="4.5" r="2.9" fill="${f[0]}" stroke="${f[1]}" stroke-width="1"/>${st === 'now' ? '<circle cx="3.6" cy="3.6" r=".8" fill="#fff"/>' : ''}</svg>`; };
const eye = st => { const P = {veil:['none', V, 'faint'], closed:['none', V, 'closed'], ready:['#5a2a9a', K, 'dot'], now:['#5a2a9a', K, 'dot'], won:['#d8a83a', K, 'slit'], lost:['#5a2a9a', '#a0202e', 'dot']}[st];
  const inner = P[2] === 'dot' ? '<path d="M4 6.5 H9" stroke="#ffcf5a" stroke-width="1"/><circle cx="6.5" cy="6.5" r=".9" fill="#ffcf5a"/>'
    : P[2] === 'slit' ? '<path d="M4 6.5 Q6.5 8.2 9 6.5" fill="none" stroke="#2a1238" stroke-width="1.2"/>'
    : P[2] === 'closed' ? '<path d="M4 6 Q6.5 8.4 9 6" fill="none" stroke="rgba(180,140,255,.45)" stroke-width="1"/>'
    : '<path d="M4 6.5 H9" stroke="rgba(255,207,90,.3)" stroke-width="1"/><circle cx="6.5" cy="6.5" r=".75" fill="rgba(255,207,90,.35)"/>';
  return `<svg class="rpf-e ${st}" width="13" height="13" viewBox="0 0 13 13"><path d="M6.5 .8 L12.2 6.5 L6.5 12.2 L.8 6.5Z" fill="${P[0]}" stroke="${P[1]}" stroke-width="${st === 'lost' ? 1.4 : 1}"/>${P[0] !== 'none' && st !== 'lost' ? '<circle cx="5" cy="3.6" r=".55" fill="#fff" opacity=".8"/>' : ''}${inner}</svg>`; };
function finBarState(){
  const f = S.fin, st = f && f.st;
  if(st === 'sanctum') return {k:'sanctum', p:'now', e:'ready', tip:'Run progress: Sanctum of the Last Hope'};
  if(st === 'boss') return {k:'boss', p:'done', e:'now', tip:'Run progress: Final boss'};
  if(st === 'won') return {k:'won', p:'done', e:'won', tip:'Run progress: Final boss, defeated'};
  if(st === 'lost') return {k:'lost', p:'done', e:'lost', tip:'Run progress: Final boss'};
  if(st === 'left') return {k:'left', p:'veil', e:'closed', tip:'The abyss watched you leave.'};
  if(S.phase === 'lost' || S.phase === 'won') return {k:'ended', p:'veil', e:'closed', tip:''};          // Run vorher beendet: kein Tooltip-Satz
  return {k:'veil', p:'veil', e:'veil', tip:'Beyond the last boss, something stirs.'};
}
function finBarSync(){
  const bar = document.getElementById('fightNo'); if(!bar) return;
  let g = bar.querySelector('.rp-fin');
  if(!FIN_ON){ if(g) g.remove(); return; }
  const s = finBarState();
  if(g && g.dataset.k === s.k) return;
  const was = g && g.dataset.k, n = document.createElement('span');
  n.className = 'rp-fin'; n.dataset.k = s.k; if(s.tip) n.dataset.tip = s.tip;
  n.innerHTML = pearl(s.p) + eye(s.e);
  if(was && !PREVIEW && ['sanctum', 'boss'].includes(s.k)) n.classList.add('fill');       // fuellt sich in 0,8 s (opacity/transform)
  if(g) g.replaceWith(n); else bar.appendChild(n);
}
{ const st = document.createElement('style'); st.textContent = `
#hud .rprog .rp-fin{display:flex;gap:3px;align-items:center;margin-left:0}
.rp-fin svg{display:block;flex:none}
.rp-fin .rpf-e.veil{animation:rpfBreath 5s ease-in-out infinite}
.rp-fin .rpf-s.now{filter:drop-shadow(0 0 2.5px #ffcf5a)}
.rp-fin .rpf-e.now{filter:drop-shadow(0 0 3px #b47cff);animation:rpfPulse 2.4s ease-in-out infinite}
.rp-fin .rpf-e.won{filter:drop-shadow(0 0 2px #d8a83a)}
.rp-fin.fill svg{animation:rpfFill .8s ease-out both}
.rp-fin.fill .rpf-e.now{animation:rpfFill .8s ease-out both,rpfPulse 2.4s ease-in-out .8s infinite}
@keyframes rpfBreath{0%,100%{opacity:.5}50%{opacity:1}}
@keyframes rpfPulse{0%,100%{transform:scale(1)}50%{transform:scale(1.08)}}
@keyframes rpfFill{from{opacity:.15;transform:scale(.6)}to{opacity:1;transform:scale(1)}}`;
  document.head.appendChild(st); }
{ const _u = updateRoomLabel; updateRoomLabel = function(){ const r = _u.apply(this, arguments); try { finBarSync(); } catch(e){} return r; }; }
{ const _fd = finDescend; finDescend = function(){ const r = _fd.apply(this, arguments); try { finBarSync(); } catch(e){} return r; }; }
{ const _fl = finLeave; finLeave = function(){ const r = _fl.apply(this, arguments); try { finBarSync(); } catch(e){} return r; }; }
{ const _d = defeat; defeat = function(){ const r = _d.apply(this, arguments); try { finBarSync(); } catch(e){} return r; }; }
setInterval(() => { try { finBarSync(); } catch(e){} }, 500);       // Netz: Zustandswechsel ohne Raumwechsel (Laden, Koop-Sync)
})();
