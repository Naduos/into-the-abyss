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
/* Nutzer 05.12.: Edelstein-Effekte, die ein „naechster Angriff“-Buff mitbringt (z.B. Poison per hit), im Tooltip des Verbuendeten zeigen */
(() => {
const NM = {poison:'Poison', burn:'Burn', ice:'Ice', bleed:'Bleed', mark:'Mark', dream:'Dream', light:'up to {n} extra damage'};
const carryTxt = u => { try { const L = (u && u.c3cr && u.c3cr.next) || []; let P = null; for(const q of L) P = c3CrAdd(P, q.p); if(!P) return '';
  const parts = Object.keys(P).filter(k => P[k] > 0 && NM[k]).map(k => k === 'light' ? NM.light.replace('{n}', P[k]) : `${P[k]} ${NM[k]}`);
  return parts.length ? ` Boosted attacks also apply ${parts.join(', ')} per hit.` : ''; } catch(x){ return ''; } };
for(const k of ['empower', 'hot']){ const S0 = STATUS[k]; if(!S0 || typeof S0.tip !== 'function') continue; const _t = S0.tip;
  S0.tip = function(n, u){ return _t.apply(this, arguments) + carryTxt(u); }; }
})();
/* Nutzer 05.12.: Dornen-Eigenschaden-Vorschau bei Einzelziel-Karten nur, wenn das anvisierte Ziel ihn ausloest */
function c3HurtSync(){ try { document.querySelectorAll('.dmgprev.selfhurt[data-by]').forEach(el => {
  const by = JSON.parse(el.dataset.by || '{}'), o = DRAG.over, v = o && !o.hero ? (by[o.id] || 0) : 0;
  el.style.display = v > 0 ? '' : 'none'; if(v > 0){ el.innerHTML = `<b>−${v}</b>`; el.dataset.tip = `You take ${v} damage (Thorns)`; } }); } catch(x){} }
{ const _dh = dragHighlight; dragHighlight = function(){ const r = _dh.apply(this, arguments); c3HurtSync(); return r; }; }
/* Nutzer 08.12.: Biom-Affix-Symbol oben sitzt mit festem Abstand (20 px) rechts neben Fortschrittsleiste/Medaille statt mittig (die Medaille steht jetzt den ganzen Run neben Stats).
   Lage wird aus der Leiste gelesen (Layout-Pixel, unabhaengig von Skalierung); alle Animationen lesen das Symbol per getBoundingClientRect und folgen automatisch. */
(() => {
const GAP = 24;   // 10.12. Paket 10: 20 -> 24 (Run-Leiste bekommt hinten die Endboss-Coda)
{ const st = document.createElement('style'); st.textContent = '#biomeLbl.biomeLbl:not([data-pl]){opacity:0}'; document.head.appendChild(st); }   // bis zur ersten echten Platzierung unsichtbar: kein Sprung von left:50%
const place = () => { try { const hud = document.getElementById('hud'), lbl = document.getElementById('biomeLbl'), L = hud && hud.firstElementChild, R = hud && hud.querySelector('.hudR');
  if(!hud || !lbl || !L) return; const w = lbl.offsetWidth || 30; let x = L.offsetLeft + L.offsetWidth + GAP;
  if(R && R.offsetWidth) x = Math.min(x, R.offsetLeft - GAP - w);
  lbl.style.left = (x + w / 2) + 'px'; if(L.offsetWidth > 0) lbl.dataset.pl = '1'; } catch(x){} };
{ const _u = updateBiomeLabel; updateBiomeLabel = function(){ const r = _u.apply(this, arguments); place(); return r; }; }
const hook = () => { const hud = document.getElementById('hud'); if(!hud) return setTimeout(hook, 300); place();
  if(window.ResizeObserver){ const ro = new ResizeObserver(place); ro.observe(hud); if(hud.firstElementChild) ro.observe(hud.firstElementChild); const R = hud.querySelector('.hudR'); if(R) ro.observe(R); const lb = document.getElementById('biomeLbl'); if(lb) ro.observe(lb); } };
hook(); window.addEventListener('resize', place);
})();
