/* Nutzer 05.12.: Restless-Dead-Symbol oben ausgegraut, sobald es in diesem Kampf schon ausgeloest hat (nur Anzeige) */
(() => {
{ const st = document.createElement('style'); st.textContent = '#biomeLbl .bl-affix.used{filter:grayscale(1) brightness(.6);opacity:.65}'; document.head.appendChild(st); }
const mark = () => { try { const ax = document.querySelector('#biomeLbl .bl-affix'); if(!ax) return;
  const used = S.affix === 'restlessDead' && S.restless && S.restless.enemy && (S.enemies || []).length > 0 && !['map', 'post', 'won', 'lost'].includes(S.phase);
  ax.classList.toggle('used', !!used); if(used && ax._tipHtml && !/Already used/.test(ax._tipHtml)) ax._tipHtml += '<div class="tpsub">Already used in this fight.</div>'; } catch(x){} };
{ const _u = updateBiomeLabel; updateBiomeLabel = function(){ const r = _u.apply(this, arguments); mark(); return r; }; }
{ const _k = killEnemy; killEnemy = function(){ const r = _k.apply(this, arguments); if(!PREVIEW) mark(); return r; }; }
{ const _sr = startRound; startRound = async function(){ const r = await _sr.apply(this, arguments); if(!PREVIEW) mark(); return r; }; }
{ const _sf = startFight; startFight = async function(){ const r = _sf.apply(this, arguments); setTimeout(mark, 50); return r; }; }
{ const _em = enterMap; enterMap = function(){ const r = _em.apply(this, arguments); setTimeout(mark, 50); return r; }; }
})();
