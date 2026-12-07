/* === Fallen-Vorschau (08.12.): Schaden der liegenden Fallen am Gegner, Intent-Markierung, tödlich -> Angriff faellt aus.
   Nur Anzeige (PREVIEW-sicher, nur lesend, deterministisch pro Client). Laeuft VOR archer.js, damit der Fallen-Streifen rechts von Cover liegt (Falle loest zuerst aus). === */
const TRP_DMG = new Set(['tripwire', 'spring', 'house', 'bellwire', 'springsnare', 'beartrap', 'groundtrap']);
const TRP_CRIT = new Set(['bellwire', 'springsnare', 'beartrap', 'groundtrap']);
const TRP_FX = {
  tripwire:t => 'the attack deals 25% less', snare:t => `steal ${t.n} Gold, 1 Weak (the attack deals less)`, spring:t => `+${t.m} Gold if it dies`,
  decoy:t => 'single-target attack is cancelled', house:t => `steal ${t.m} Gold, 2 Vulnerable`,
  bellwire:t => `${t.m} Mark`, springsnare:t => `${t.m} Momentum`, snarefield:t => `${t.n} Mark, ${t.m} Momentum`, beartrap:t => 'the attack deals 50% less', groundtrap:t => ''
};
function trPlan(){
  const P = new Map(); if(PREVIEW || S.phase !== 'hero') return P;
  for(const e of alive()){
    if(e.frozen || e.mindStun || e.intentDone || !e.intent || !e.intent.dmg || !(e.c3traps && e.c3traps.length)) continue;
    if(e.intent.needsAegis && !e.status.aegis) continue;
    const st = e.status || {}; let hp = e.hp, blk = e.block || 0, mark = st.mark || 0, vuln = !!st.vulnerable, dmg = 0, blocked = 0, crit = false, unc = !!st.aegis, lethal = false;
    const names = [], fx = [], cut = [];
    for(const t of e.c3traps){
      const D = C3_TRAPS[t.k]; if(!D) continue; const h = S.heroes[t.by] || null;
      names.push(D.name); const f = TRP_FX[t.k] ? TRP_FX[t.k](t) : ''; if(f) fx.push(`${D.name}: ${f}`);
      if(t.k === 'tripwire') cut.push([D.name, 'attack deals 25% less']); if(t.k === 'beartrap') cut.push([D.name, 'attack deals 50% less']);
      if(t.k === 'snare' && !st.weak) cut.push([D.name, 'applies Weak, attack deals less']); if(t.k === 'decoy') cut.push([D.name, 'single-target attack is cancelled']);
      if(TRP_CRIT.has(t.k) && h && h.status.deTrapI) mark += h.status.deTrapI;
      if(TRP_DMG.has(t.k)){
        let v = (t.n || 0) + (h ? (h.status.strength || 0) + greedBonus(h) : 0);
        const c = TRP_CRIT.has(t.k) && mark >= 20; if(c){ v *= 2; crit = true; }
        if(mark) v = Math.round(v * (1 + Math.min(MARK_CAP, mark) / 100));
        if(h && h.status.weak) v = Math.round(v * WEAK_MULT);
        if(st.bulwark) v = Math.round(v * (1 - st.bulwark / 100));
        if(vuln) v = Math.round(v * VULN_MULT);
        if((st.dream || 0) >= 7) v = Math.floor(v * 1.25);
        if(e.passive && e.passive.armor) v = Math.max(0, v - e.passive.armor);
        if(st.intangible) v = Math.min(v, 1);
        const b = Math.min(blk, v); blk -= b; blocked += b; v -= b; v = Math.min(v, hp); hp -= v; dmg += v;
        if(t.cr) unc = true;
        if(hp <= 0){ lethal = true; break; }
      }
      if(t.k === 'bellwire') mark += t.m || 0; if(t.k === 'snarefield') mark += t.n || 0; if(t.k === 'house') vuln = true;
    }
    if(!dmg && !blocked && !fx.length && !cut.length) continue;
    P.set(e, {dmg, blocked, crit, lethal, unc, names, fx, cut, mark});
  }
  return P;
}
const trNote = o => (o.dmg || o.blocked ? `Trap: −${o.dmg}${o.blocked ? ` (${o.blocked} Block)` : ''}${o.crit ? ' (Crit)' : ''}${o.unc ? ' (approx.)' : ''}${o.lethal ? (o.unc ? ' – may die to the trap' : ' – dies to the trap, its attack is cancelled') : ''}` : '');
const trCertain = o => !!(o && o.lethal && !o.unc);
/* Cover: Falle loest zuerst aus (tödlich -> kein Cover-Schuss, sonst weniger Leben für die Cover-Schwelle) */
{ const _cp = deCoverPlan; deCoverPlan = function(){
    const P = _cp.apply(this, arguments); if(!P.size) return P;
    try { const T = trPlan(); for(const [e, o] of [...P]){ const t = T.get(e); if(!t) continue; if(trCertain(t)) P.delete(e); else { if(t.mark !== (e.status.mark || 0)){ const m0 = e.status.mark; e.status.mark = t.mark; try { const sh = deShooter(o.hero); const r = deShotDmg(sh, o.hero.status.deCover, e); o.shot = r.v * deShotsOf(sh); o.crit = r.crit; } finally { e.status.mark = m0; } } o.lethal = o.shot >= e.hp - t.dmg; } } } catch(x){}
    return P; }; }
{ const _inc = incomingFor; incomingFor = function(h){
    if(h.dead || S.phase !== 'hero' || !alive().some(e => e.c3traps && e.c3traps.length)) return _inc.apply(this, arguments);
    const skip = [...trPlan()].filter(([e, o]) => trCertain(o)).map(([e]) => e);
    if(!skip.length) return _inc.apply(this, arguments);
    const hold = skip.map(e => [e, e.intentDone]); skip.forEach(e => { e.intentDone = true; });
    try { return _inc.apply(this, arguments); } finally { hold.forEach(([e, v]) => { e.intentDone = v; }); } }; }
{ const _dp = dotPreview; dotPreview = function(u, el){
    const r = _dp.apply(this, arguments);
    try { if(PREVIEW || u.hero) return r; const bar = el.querySelector('.hp'); if(!bar) return r;
      let D = bar.querySelector('.hpdot.trp'); if(!D){ D = document.createElement('div'); D.className = 'hpdot trp'; bar.appendChild(D); }
      const o = trPlan().get(u), M = u.maxHp || 1, hp = Math.max(0, u.hp);
      if(!o || !o.dmg){ D.classList.remove('on', 'lethal'); return r; }
      const used = [...bar.querySelectorAll('.hpdot.on:not(.trp):not(.decov)')].reduce((a, x) => a + (parseFloat(x.style.width) || 0), 0) / 100 * M;
      const w = Math.min(o.dmg, Math.max(0, hp - used));
      D.classList.add('on'); D.style.width = (w / M * 100) + '%'; D.style.left = ((hp - used - w) / M * 100) + '%'; D.classList.toggle('lethal', !!o.lethal);
      const add = trNote(o); bar.dataset.tip = (bar.dataset.tip ? bar.dataset.tip + '; ' : '') + add; bar._tipHtml = bar._tipHtml ? bar._tipHtml + '<br>' + add : add; } catch(x){}
    return r; }; }
/* Intent: Streichung, alter Wert bei gekürzter Angriffskraft, Tooltip */
function trIntentMark(u){
  const it = u.el && u.el.querySelector('.intent'); if(!it || it.classList.contains('hidden')) return;
  it.classList.remove('trlethal'); it.querySelectorAll('.trold,.trmark').forEach(x => x.remove());
  if(S.phase !== 'hero' || !u.intent || !u.intent.dmg || !(u.c3traps && u.c3traps.length) || u.intentDone) return;
  const o = trPlan().get(u); if(!o) return;
  const hold = [u.c3traps, u.c3atkMul]; let v0 = null, v1 = null;
  try { v1 = intentValue(u, u.intent.dmg); u.c3traps = []; delete u.c3atkMul; v0 = intentValue(u, u.intent.dmg); } catch(x){} finally { u.c3traps = hold[0]; if(hold[1] != null) u.c3atkMul = hold[1]; }
  const ip = it.querySelector('.ip.atk'), cutK = o.cut.length && v0 != null && v1 != null && v0 !== v1;
  if(ip && cutK){
    const tn = [...ip.childNodes].find(n => n.nodeType === 3 && n.textContent.trim() === String(v1));
    if(tn){ const s = document.createElement('s'); s.className = 'trold'; s.textContent = v0; const m = document.createElement('span'); m.className = 'trmark';
      const key = (u.c3traps.find(t => t.k === 'beartrap') || u.c3traps.find(t => ['tripwire', 'snare', 'decoy'].includes(t.k)) || {}).k; if(key){ try { m.innerHTML = C3_TRAP_SVG(key); } catch(x){} }
      ip.insertBefore(s, tn); ip.insertBefore(m, s); } }
  if(trCertain(o)) it.classList.add('trlethal');
  const lines = []; o.cut.filter(c => cutK || c[1].indexOf('cancel') >= 0).forEach(c => lines.push(`${c[0]}: ${c[1]}`));
  const n = trNote(o); if(n) lines.push(n);
  o.fx.filter(f => !o.cut.some(c => f.startsWith(c[0] + ':') && /less|cancel|Weak/.test(f))).forEach(f => lines.push(f));
  if(!lines.length) return;
  const txt = lines.join(' | '); if(!(it.dataset.tip || '').includes(txt)) it.dataset.tip = (it.dataset.tip || '') + (it.dataset.tip ? ' | ' : '') + txt;
  if(it._tipHtml) it._tipHtml += `<div class="trtip">${lines.map(l => `<div class="tl"><span class="ti">▸</span><span>${l}</span></div>`).join('')}</div>`; else it._tipHtml = `<div class="trtip">${lines.join('<br>')}</div>`;
}
{ const _uu = updateUnit; updateUnit = function(u){
    const r = _uu.apply(this, arguments);
    try { if(!PREVIEW && u && !u.hero && u.el) trIntentMark(u); } catch(x){}
    return r; }; }
{ const _st = c3SetTrap; c3SetTrap = function(h, e){
    const r = _st.apply(this, arguments);
    try { if(!PREVIEW && e && !e.dead){ updateUnit(e); queueIncoming(); } } catch(x){}
    return r; }; }
{ const st = document.createElement('style'); st.textContent = `.hpdot.trp{background:repeating-linear-gradient(135deg,#ffc83a 0 3px,#8a4a06 3px 6px);opacity:0;pointer-events:none;position:absolute;top:0;bottom:0}
.hpdot.trp.on{opacity:.9}.hpdot.trp.lethal{box-shadow:0 0 6px #ffc83a}
.intent.trlethal{position:relative;opacity:.8}.intent.trlethal::after{content:'';position:absolute;inset:-3px;background:linear-gradient(to top right,transparent 46%,#ff3a3a 46% 54%,transparent 54%);pointer-events:none;border-radius:6px}
.intent .trold{opacity:.65;font-size:.8em;margin-right:2px;text-decoration-color:#ff5a3a;text-decoration-thickness:2px}
.intent .trmark{display:inline-block;width:14px;height:14px;vertical-align:-2px;margin-right:2px}.intent .trmark svg{width:14px;height:14px}`; document.head.appendChild(st); }
