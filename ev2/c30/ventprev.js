/* 08.12. (Nutzer): Steam Vents (Citadel-Affix) in der Schadensvorschau. Der Stoss kommt zu Beginn der naechsten Runde
   (nach dem Gegnerzug), wenn diese durch ventEvery teilbar ist: vorderster Held + vorderster Gegner, % der max HP,
   ignoriert Block (loseHP: Ironless, Intangible, Vulnerable, bei Gegnern Aegis). Nur Anzeige, keine Zustandsaenderung. */
function ventPrevOn(){ try { return S.affix === 'steamVents' && S.phase === 'hero' && inCombat() && alive().length > 0 && (S.round + 1) % citAfx().ventEvery === 0; } catch(e){ return false; } }
function ventPrevFor(u){                       // erwarteter Steam-Schaden auf u (0 = kein Ziel)
  if(!u || u.dead || !ventPrevOn()) return 0;
  const tgt = u.hero ? formationLiving()[0] : alive()[0]; if(tgt !== u) return 0;
  let v = Math.max(1, Math.round(u.maxHp * citAfx().vent / 100));
  v = krDrIn(u, v); const st = u.status || {};
  if(st.intangible) v = Math.min(v, 1);
  if(st.vulnerable) v = Math.round(v * VULN_MULT);
  return Math.max(0, v);
}
{ const _inc = incomingFor; incomingFor = function(h){
    const r = _inc.apply(this, arguments);
    try { const v = ventPrevFor(h); h._incVent = v; return r + v; } catch(e){ return r; } }; }
{ const _il = incLethal; incLethal = function(h, blk){
    if(_il.apply(this, arguments)) return true;
    const vent = h._incVent || 0; if(!(vent > 0)) return false;
    const hits = h._incHits || [], hpr = incHealPerHit(h), mx = h.maxHp || h.hp;   // wie incLethal, danach der Dampfstoss
    let hp = h.hp - (h.status.intangible ? Math.min(1, h.status.poison || 0) : (h.status.poison || 0)), b = blk;
    for(const x of hits){ const a = Math.min(b, x); b -= a; hp -= x - a; if(hp <= 0) return true; if(hpr) hp = Math.min(mx, hp + hpr); }
    return hp - vent <= 0; }; }
{ const _ui = updateIncoming; updateIncoming = function(){
    const r = _ui.apply(this, arguments);
    try { if(PREVIEW) return r;
      for(const h of heroList()){ const vent = h._incVent || 0; if(!(vent > 0) || h.dead) continue;
        const box = h.el && h.el.querySelector('.hudstack > .incoming:not(.dmgprev)'); if(!box) continue;
        const n = incomingFor(h), hitPart = Math.max(0, n - vent);
        const blk0 = (h.block || 0) + living().reduce((a, u) => a + (u.status.heartForest || 0), 0), blk = typeof incBlkEff === 'function' ? incBlkEff(h, blk0, hitPart) : blk0, absorbed = Math.min(blk, hitPart), through = hitPart - absorbed + vent;
        const lethal = incLethal(h, blk), kind = absorbed > 0 ? 'broken' : 'hit', sk = lethal ? `<i class="dpk">${INC_ICON.skull}</i>` : '';
        box.className = 'incoming ' + kind;
        box.innerHTML = kind === 'broken' ? `<span class="ib">${INC_ICON.broken}<b>${absorbed}</b></span><span class="ir">${INC_ICON.hit}<b>${through}</b>${sk}</span>` : INC_ICON.hit + `<b>${n}</b>` + sk;
        box.dataset.tip = (hitPart > 0 ? (absorbed > 0 ? `Incoming this round: ${n} damage – your Block absorbs ${absorbed}, ${through} damage hits your HP.` : `Incoming this round: ${n} damage – you have no Block.`) : `Incoming: ${n} damage.`)
          + ` Steam Vents: ${vent} damage at the start of the next round (ignores Block).` + (lethal ? ' This would kill the hero!' : '');
      } } catch(e){}
    return r; }; }
{ const _dp = dotPreview; dotPreview = function(u, el){
    const r = _dp.apply(this, arguments);
    try { if(PREVIEW) return r; const bar = el.querySelector('.hp'); if(!bar) return r;
      let v = ventPrevFor(u);
      if(!u.hero && v > 0){ const ag = Math.max(0, ((u.status || {}).aegis || 0) - (u._dpAegUsed || 0)); v = Math.max(0, v - ag); }
      if(!(v > 0)){ cvBarSeg(bar, u, 'cvent', 0, 0, false, []); return r; }
      const M = u.maxHp || 1, hp = Math.max(0, u.hp);
      const used = [...bar.querySelectorAll('.hpdot.on:not(.cvent)')].reduce((a, x) => a + (parseFloat(x.style.width) || 0), 0) / 100 * M, h0 = Math.max(0, hp - used);
      if(!u.hero && typeof c3BossThr === 'function'){ const T = c3BossThr(u) || []; for(const x of T){ if(u._bsUsed && u._bsUsed[x]) continue; const c = Math.floor(u.maxHp * x / 100); if(h0 > c){ v = Math.min(v, h0 - c); break; } } }   // HP-Sperre wie c3BossCapAt, ohne dessen Merker zu setzen
      const lethal = v >= h0 && hp > 0;   // Leiste: Dampf allein (nach DoTs) toedlich; Totenkopf mit Treffern zeigt die Incoming-Anzeige
      cvBarSeg(bar, u, 'cvent', v, 0, lethal, []);
      if(lethal) bar.querySelectorAll('.hpdot.on').forEach(x => x.classList.add('lethal'));
      const add = `Steam Vents: −${Math.min(v, h0)} at the start of the next round, ignores Block${lethal ? ' – lethal!' : ''}`;
      bar.dataset.tip = (bar.dataset.tip ? bar.dataset.tip + '; ' : '') + add; { const hx = tpSeg('cvent', add); bar._tipHtml = bar._tipHtml ? bar._tipHtml + '<br>' + hx : hx; }
    } catch(e){}
    return r; }; }
{ const st = document.createElement('style'); st.textContent = `.hpdot.cvp.cvent{background:linear-gradient(#ffffff,#b8b4ac);border-left:1px solid #fff}`; document.head.appendChild(st); }
