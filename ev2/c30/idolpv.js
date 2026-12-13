/* Pop Idol: Cheer-Verlust-Vorschau nur beim Hovern ueber den Angriffs-Intent eines Gegners (nicht dauerhaft).
   -4 Cheer pro voraussichtlich unblocktem Treffer (Mehrfachtreffer: je Treffer, der nach Block durchkommt). Im Spotlight: keine Vorschau. */
const C3_IDOL_LOSS = 4;
function c3IdolLossFor(e){
  const out = [];
  if(!e || e.dead || !e.intent || !e.intent.dmg || e.frozen || e.mindStun || e.intentDone) return out;
  const it = e.intent;
  for(const h of living()){
    if(h.spec !== 'popidol' || !h.el) continue;
    if(sgInSpotMain(h) || (h.status && h.status.sgShowGo)) continue;   // 12.12.: Dauer-Spotlight des Idols zaehlt nicht (sie verliert weiter Cheer)
    const m = (atkTargets(e, it).find(x => x[0] === h) || [0, 0])[1]; if(!m) continue;
    let blk = h.block || 0, n = 0;
    for(let k = 0; k < (it.hits || 1); k++){
      let v = m === 1 ? attackValue(e, it.dmg) : Math.max(1, Math.round(attackValue(e, it.dmg) * m));
      const a = Math.min(blk, v); blk -= a; v -= a; if(v > 0) n++;
    }
    const dv = !!(h.status && h.status.sgDiva), lose = dv ? Math.min(n, Math.max(0, sgIdolMax(h) - (sgS(h).cheer || 0))) : Math.min(n * C3_IDOL_LOSS, sgS(h).cheer || 0);
    if(lose > 0) out.push([h, dv ? lose : -lose, n]);
  }
  return out;
}
function c3IdolLossClear(){ document.querySelectorAll('.sglosspv').forEach(x => x.remove()); }
{ const _sa = showAtkArrows; showAtkArrows = function(e){ const r = _sa.apply(this, arguments);
    if(PREVIEW) return r;
    try { c3IdolLossClear(); for(const [h, lose, n] of c3IdolLossFor(e)){ const hs = h.el.querySelector('.hudstack'); if(!hs) continue;
      const el = document.createElement('div'); el.className = 'incoming dmgprev sglosspv' + (lose > 0 ? ' sggain' : '');
      el.innerHTML = lose > 0 ? `<b>+${lose}</b>` : `<b>−${-lose}</b>`; el.dataset.tip = lose > 0 ? `Cheer gained (Diva Moment): 1 per unblocked hit (${n} expected)` : `Cheer lost: ${C3_IDOL_LOSS} per unblocked hit (${n} expected)`; hs.appendChild(el); } } catch(err){}
    return r; }; }
{ const _ha = hideAtkArrows; hideAtkArrows = function(){ const r = _ha.apply(this, arguments); try { c3IdolLossClear(); } catch(e){} return r; }; }
(function(){ const st = document.createElement('style'); st.textContent = '.incoming.sglosspv{border-color:#a05aa0}.incoming.sglosspv b{color:#ff7a8a}.incoming.sglosspv.sggain b{color:#9ae87a}'; document.head.appendChild(st); })();
