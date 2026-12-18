/* 08.12. (Nutzer): Rockslide (Shattered-Peaks-Affix) in der Schadensvorschau, wie Steam Vents (ventprev.js).
   Zu Beginn der naechsten Runde (nach dem Gegnerzug), wenn diese durch 3 teilbar ist: AFX().rock Schaden auf JEDEN Helden und JEDEN Gegner
   ueber dealDamage (Bulwark, Vulnerable, Armor, Intangible, Aegis, Schadensminderung, Guard). Heldenblock ist da schon 0 (startRound), Gegnerblock
   wird beim Gegnerzug zurueckgesetzt und kommt nur aus den Absichten (rockEnemyBlock). Nur Anzeige, keine Zustandsaenderung. */
function rockPrevOn(){ try { return S.affix === 'rockslide' && S.phase === 'hero' && inCombat() && alive().length > 0 && (S.round + 1) % 3 === 0; } catch(e){ return false; } }
function rockPrevFor(u, raw){                     // erwarteter Felsschaden auf u (vor Aegis des Gegners); raw=true: ohne Aegis (immer)
  if(!u || u.dead || !rockPrevOn()) return 0;
  let st = u.status || {}; let v = AFX().rock;
  if(!u.hero && u.passive && u.passive.phase && !u.phaseSkip){ st = Object.assign({}, st); if(st.intangible) delete st.intangible; else st.intangible = 1; }   // Phasen-Gegner wechseln am Ende des Gegnerzugs
  if(u.hero && st.koInvul) return 0;
  if(!u.hero && u.elk){ const ev = (typeof EV === 'function') ? EV(u) : {};
    if(u.mirage || ev.hollow) return 0;
    if(u.elk === 'phantomduel' && !st.intangible) v = Math.round(v * 1.25);
    else if(u.elk === 'granitetitan') v = ev.plates > 0 ? Math.max(0, v - ev.plates) : Math.round(v * 1.25);
    else if(u.elk === 'necromancer' && v > 1 && alive().some(o => o.key === 'bones' && !o.dead)) v -= Math.floor(v * (hardOn() ? .5 : .4)); }
  if(st.bulwark && !u.hero) v = Math.round(v * (1 - st.bulwark / 100));   /* 18.12.: Helden-Bulwark ist beim Felssturz (Rundenstart) schon abgelaufen */
  if(st.vulnerable) v = Math.round(v * VULN_MULT);
  if(!u.hero && (st.dream || 0) >= 7) v = Math.floor(v * 1.25);
  if((!u.hero || u.ally) && u.passive && u.passive.armor) v = Math.max(0, v - u.passive.armor);
  if(st.intangible) v = Math.min(v, 1);
  if(!u.hero && st.aegis && !raw && v > 0 && hardOn()) v = Math.max(0, v - 1);
  if(u.hero){
    if(v > 0){ const pct = m2DrPct(u); if(pct) v = Math.round(v * (1 - pct / 100));
      const bl = m2BearLeft(u); if(bl > 0 && v > 0) v -= Math.min(bl, v); }
    let g = st.guard || 0; if(g > 0 && !u.guardLock) g = Math.max(0, g - (u._incHits || []).filter(x => x > 0).length);   // Guard nach den Gegnertreffern
    if(g > 0 && v > 0) v = Math.ceil(v * (1 - Math.min(GUARD_MAX, g * GUARD_PCT)) - 1e-9);
    u._rockPb = 0; if(v > 0 && typeof sfPrepBlockNext === 'function'){ const pb = sfPrepBlockNext(u); if(pb > 0){ u._rockPb = Math.min(pb, v); v -= u._rockPb; } }   // 17.12.: vorbereiteter Block kommt vor dem Felssturz an
  }
  return Math.max(0, v);
}
function rockEnemyBlock(e){                       // Block des Gegners beim Felssturz: Reset beim Gegnerzug, danach Block aus den Absichten
  let b = (window.EF2 && EF2.keepBlock(e)) ? (e.block || 0) : 0;
  const acts = o => o.intent && !o.frozen && !o.mindStun && !o.intentDone && !o.dead;
  if(acts(e) && e.intent.block) b += e.intent.block;
  for(const o of alive()) if(acts(o) && o.intent.blockAllies) b += o.intent.blockAllies;
  return b;
}
{ const _inc = incomingFor; incomingFor = function(h){
    const r = _inc.apply(this, arguments);
    try { const v = rockPrevFor(h); h._incRock = v; return r + v; } catch(e){ return r; } }; }
{ const _il = incLethal; incLethal = function(h, blk){
    if(_il.apply(this, arguments)) return true;
    const rock = h._incRock || 0; if(!(rock > 0)) return false;
    const hits = h._incHits || [], hpr = incHealPerHit(h), mx = h.maxHp || h.hp;
    let hp = h.hp - (h.status.intangible ? Math.min(1, h.status.poison || 0) : (h.status.poison || 0)), b = blk;
    for(const x of hits){ const a = Math.min(b, x); b -= a; hp -= x - a; if(hp <= 0) return true; if(hpr) hp = Math.min(mx, hp + hpr); }
    return hp - rock <= 0; }; }
{ const _ui = updateIncoming; updateIncoming = function(){
    const r = _ui.apply(this, arguments);
    try { if(PREVIEW) return r;
      for(const h of heroList()){ const rock = h._incRock || 0;
        if(!(rock > 0) && h._rockPb > 0 && !h.dead && rockPrevOn()){                 // 17.12.: Felssturz komplett von vorbereitetem Block abgefangen
          const box = h.el && h.el.querySelector('.hudstack > .incoming:not(.dmgprev)'), pt = ` Rockslide next round: ${h._rockPb} damage – fully blocked by your prepared Block.`;
          if(box && !incomingFor(h)){ box.className = 'incoming safe'; box.innerHTML = INC_ICON.safe + `<b>${h._rockPb}</b>`; box.dataset.tip = pt.trim(); }
          else if(box && box.dataset.tip && box.dataset.tip.indexOf('Rockslide') < 0) box.dataset.tip += pt;
          continue; }
        if(!(rock > 0) || h.dead) continue;
        const box = h.el && h.el.querySelector('.hudstack > .incoming:not(.dmgprev)'); if(!box) continue;
        const n = incomingFor(h), hitPart = Math.max(0, n - rock);
        const blk0 = (h.block || 0) + living().reduce((a, u) => a + (u.status.heartForest || 0), 0), blk = typeof incBlkEff === 'function' ? incBlkEff(h, blk0, hitPart) : blk0, absorbed = Math.min(blk, hitPart), through = hitPart - absorbed + rock;
        const lethal = incLethal(h, blk), kind = absorbed > 0 ? 'broken' : 'hit', sk = lethal ? `<i class="dpk">${INC_ICON.skull}</i>` : '';
        box.className = 'incoming ' + kind;
        box.innerHTML = kind === 'broken' ? `<span class="ib">${INC_ICON.broken}<b>${absorbed}</b></span><span class="ir">${INC_ICON.hit}<b>${through}</b>${sk}</span>` : INC_ICON.hit + `<b>${n}</b>` + sk;
        box.dataset.tip = (hitPart > 0 ? (absorbed > 0 ? `Incoming this round: ${n} damage – your Block absorbs ${absorbed}, ${through} damage hits your HP.` : `Incoming this round: ${n} damage – you have no Block.`) : `Incoming: ${n} damage.`)
          + ` Rockslide: ${rock} damage at the start of the next round (your Block is gone by then${h._rockPb ? `, your prepared Block absorbs ${h._rockPb}` : ''}).` + (lethal ? ' This would kill the hero!' : '');
      } } catch(e){}
    return r; }; }
{ const _dp = dotPreview; dotPreview = function(u, el){
    const r = _dp.apply(this, arguments);
    try { if(PREVIEW) return r; const bar = el.querySelector('.hp'); if(!bar) return r;
      let v = rockPrevFor(u);
      if(!u.hero && v > 0){ const ag = Math.max(0, ((u.status || {}).aegis || 0) - (u._dpAegUsed || 0)); v = Math.max(0, v - ag); v = Math.max(0, v - rockEnemyBlock(u)); }
      if(!(v > 0)){ cvBarSeg(bar, u, 'crock', 0, 0, false, []); return r; }
      const M = u.maxHp || 1, hp = Math.max(0, u.hp);
      const used = [...bar.querySelectorAll('.hpdot.on:not(.crock)')].reduce((a, x) => a + (parseFloat(x.style.width) || 0), 0) / 100 * M, h0 = Math.max(0, hp - used);
      if(!u.hero && typeof c3BossThr === 'function'){ const T = c3BossThr(u) || []; for(const x of T){ if(u._bsUsed && u._bsUsed[x]) continue; const c = Math.floor(u.maxHp * x / 100); if(h0 > c){ v = Math.min(v, h0 - c); break; } } }
      const lethal = v >= h0 && hp > 0;
      cvBarSeg(bar, u, 'crock', v, 0, lethal, []);
      if(lethal) bar.querySelectorAll('.hpdot.on').forEach(x => x.classList.add('lethal'));
      const add = `Rockslide: −${Math.min(v, h0)} at the start of the next round${lethal ? ' – lethal!' : ''}`;
      bar.dataset.tip = (bar.dataset.tip ? bar.dataset.tip + '; ' : '') + add; { if(!TPC_SEG.rock) TPC_SEG.rock = ['#b08050', '#5e4128']; const hx = tpSeg('rock', add); bar._tipHtml = bar._tipHtml ? bar._tipHtml + '<br>' + hx : hx; }
    } catch(e){}
    return r; }; }
{ const st = document.createElement('style'); st.textContent = `.hpdot.cvp.crock{background:linear-gradient(#b08050,#5e4128);border-left:1px solid #e0c090}`; document.head.appendChild(st); }
