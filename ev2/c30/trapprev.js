/* === Fallen-Vorschau (08.12.): Schaden der liegenden Fallen am Gegner, Intent-Markierung, tödlich -> Angriff faellt aus.
   Nur Anzeige (PREVIEW-sicher, nur lesend, deterministisch pro Client). Laeuft VOR archer.js, damit der Fallen-Streifen rechts von Cover liegt (Falle loest zuerst aus). === */
/* === 08.12. (Nutzer): HP-Leisten-Tooltip in den Farben der Leistenstuecke. Jede Vorschau-Zeile bekommt Farbquadrat + Text in der Farbe ihres Segments
   (Farben aus dem CSS der Segmente); zu dunkle Toene werden mit Weiss gemischt, bis der Kontrast zum Tooltip-Hintergrund (#100c16) >= 4,5:1 ist. Nur Anzeige. === */
const TPC_SEG = {burn:['#ffae3a', '#b8480f'], pois:['#8cf04a', '#3d8a1e'], bleed:['#e0283a', '#7a0612'], trp:['#ffd76a', '#c27a12'], decov:['#6af5cf', '#1b9a82'],
  cvent:['#ffffff', '#b8b4ac'], rad:['#fff1c4', '#e8c56a'], dbvir:['#cf9bff', '#8a35e0'], c3sig:['#ff7a3a', '#ffd0a0'], blk:['#62b6ff', '#62b6ff']};
const TPC_CACHE = {};
function tpLum(r, g, b){ const f = c => { c /= 255; return c <= .03928 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4); }; return .2126 * f(r) + .7152 * f(g) + .0722 * f(b); }
function tpReadable(hex){                                          // Kontrast >= 4,5:1 auf dem dunklen Tooltip
  if(TPC_CACHE[hex]) return TPC_CACHE[hex];
  let c = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)); const bg = tpLum(16, 12, 22);
  for(let k = 0; k < 20 && (tpLum(...c) + .05) / (bg + .05) < 4.5; k++) c = c.map(v => Math.round(v + (255 - v) * .12));
  return TPC_CACHE[hex] = '#' + c.map(v => v.toString(16).padStart(2, '0')).join('');
}
function tpSeg(key, text){
  const D = TPC_SEG[key]; if(!D) return text;
  const body = String(text).replace(/\((\d+ Block[^)]*|breaks Aegis[^)]*)\)/g, (m, a) => `(<span class="tpb" style="--tb:${tpReadable(TPC_SEG.blk[0])}">${a}</span>)`);
  return `<span class="tpseg" style="--tc:${tpReadable(D[0])};--sw:linear-gradient(${D[0]},${D[1]})"><i class="tpsw"></i>${body}</span>`;
}
{ const st = document.createElement('style'); st.textContent = `#tip .tpseg{color:var(--tc);font-weight:600}
#tip .tpsw{display:inline-block;width:9px;height:9px;border-radius:2px;margin-right:5px;background:var(--sw);border:1px solid rgba(255,255,255,.5);vertical-align:-1px}
#tip .tpb{color:var(--tb)}`; document.head.appendChild(st); }
const TRP_DMG = new Set(['tripwire', 'spring', 'house', 'bellwire', 'springsnare', 'beartrap', 'groundtrap']);
const TRP_CRIT = new Set(['bellwire', 'springsnare', 'beartrap', 'groundtrap']);
const TRP_FX = {
  tripwire:t => 'the attack deals 25% less', snare:t => `steal ${t.n} Gold, 1 Weak (the attack deals less)`, spring:t => `+${t.m} Gold if it dies`,
  decoy:t => 'single-target attack is cancelled', house:t => `steal ${t.m} Gold, 2 Vulnerable`,
  bellwire:t => `${t.m} Mark`, springsnare:t => `${t.m} Momentum`, snarefield:t => `${t.n} Mark, ${t.m} Momentum`, beartrap:t => 'the attack deals 50% less', groundtrap:t => ''
};
/* ---------- Gemeinsame Simulation: Falle -> Cover genau wie im echten Gegnerzug (08.12.) ----------
   Der echte Ablauf (Fallen-Feuer, deCoverShot) laeuft auf einer Kopie des Zustands in PREVIEW durch: Block, Aegis, Vulnerable (auch von der Falle gesetzt),
   Weak/Might, Mark/Crit, Eternal Vigil (mehrere Schuesse), Edelstein-Zusatz der Falle. Nur Anzeige, nur lesend, Zufall (_seed) bleibt unberuehrt.
   Das Ergebnis wird je Zustand gemerkt (Signatur), damit das Neuzeichnen der Leiste nichts neu rechnet. Einzige Unschaerfe: Edelstein-Zufallsschaden "light" der Falle (0 bis X). */
const CVS = {sig:'', map:new Map(), raw:new Map()};
function cvSig(){
  const J = JSON.stringify, P = [S.round, heroList().map(h => h.id).join()];
  for(const e of alive()){ const i = e.intent || {}; P.push([e.id, e.hp, e.block || 0, e.frozen ? 1 : 0, e.mindStun ? 1 : 0, e.intentDone && !e.mirage ? 1 : 0, i.dmg, i.atk, i.tgt, i.hits, i.name, i.needsAegis ? 1 : 0, J(e.status), J(e.c3traps), J(e.m2dot), e.c3atkMul, J(e.passive), e.mult].join('~')); }
  for(const h of heroList()) P.push([h.id, h.hp, h.dead ? 1 : 0, h.block || 0, J(h.status), J(h.deCovBy), h.deRoof ? 1 : 0, h.deLock ? 1 : 0].join('~'));
  return P.join('|');
}
/* Vor dem Angriff passiert im echten Zug (enemyAction): Block/Schutz/Heilung/Bulwark/Haerten/Eingraben -> Falle und Cover treffen den Gegner NACH diesen Effekten.
   Aller Gegner-Block faellt zu Beginn des Gegnerzugs weg (nur das, was der Gegner oder ein vorher handelnder Verbuendeter in diesem Zug neu gibt, zaehlt). */
function cvPreAct(e, it){
  try {
    if(it.healAllies){ alive().forEach(o => { if(o !== e) heal(o, it.healAllies); }); heal(e, Math.round(it.healAllies / 2)); }
    if(it.healLow){ const w = alive().slice().sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0]; if(w) heal(w, it.healLow); }
    if(it.healSelf) heal(e, it.healSelf);
    if(it.protect){ const al = alive().filter(o => o !== e), w = (al.length ? al : [e]).sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0]; gainBlock(w, it.protect); }
    if(it.blockAllies) alive().forEach(o => gainBlock(o, it.blockAllies));
    if(it.block) gainBlock(e, it.block);
    if(it.bulwark) e.status.bulwark = it.bulwark;
    if(it.armorUp){ e.passive = e.passive || {}; e.passive.armor = (e.passive.armor || 0) + it.armorUp; }
    if(it.burrow || it.vanish) e.status.intangible = 1;
  } catch(x){}
}
/* trug (31.12., Mirage Djinn): Trugbilder greifen nicht an und loesen weder Cover noch Fallen aus. Fuer die Anzeige rechnet ein eigener Lauf so, als waere dieses Trugbild der echte (Rollen im Klon getauscht), damit beide genau gleich aussehen */
function cvRunAll(trug){
  const real = {...S}, sSeed = _seed, sUid = uid, sfx = AUDIO.sfx, out = new Map();
  const snap = pvClone({...real, history:[]}, new Map());
  PREVIEW = true; AUDIO.sfx = () => {};
  try {
    for(const k of Object.keys(S)) delete S[k];
    Object.assign(S, snap);
    if(trug){ const m = S.enemies.find(o => o.id === trug), q = S.enemies.find(o => o.elk === m.elk && !o.mirage && !o.dead); if(q){ q.mirage = true; m.mirage = false; m.intentDone = q.intentDone; m.intent = q.intent; } }
    const acting = alive(); for(const e of acting) e.block = 0;       // wie der echte Gegnerzug
    for(const h of heroList()) if(h.status.weak > 0) h.status.weak--;   // Weak der Helden haelt nur den eigenen Zug: ist weg, wenn die Gegner handeln
    for(const e of acting){ if(e.mirage) continue;
      const it = e.intent; if(e.dead || e.hp <= 0 || !it || e.frozen || e.mindStun || e.intentDone) continue;
      if(it.needsAegis && !e.status.aegis) continue;
      try {                                                              // Zugbeginn des Gegners: Burn und weitere Ticks kommen vor Falle und Cover
        if(e.status.burn){ S.actor = dotOwner(e, 'burn'); S.dotTick = true; loseHP(e, m2BurnTick(e), 'burn-f'); S.dotTick = false; S.actor = null; if(e.hp <= 0) continue; }
        if(krBleedTick(e) && e.hp <= 0) continue;
        if(m2EnemyTick(e) || e.hp <= 0) continue;
      } catch(x){ S.dotTick = false; S.actor = null; }
      const R = {trap:null, cover:null, cancel:false, dead:null, lightMax:0};
      const grab = () => ({hp:Math.max(0, e.hp), blk:e.block || 0, aeg:e.status.aegis || 0});
      const diff = (a, b) => ({dmg:a.hp - b.hp, blk:Math.max(0, a.blk - b.blk), aeg:Math.max(0, a.aeg - b.aeg)});
      cvPreAct(e, it);
      const s0 = grab(); let cancel = false;
      const tx = it.dmg ? 0 : tauntExtra(e), itT = it.dmg ? it : tx && c3TauntTgt(e) ? trTauntIt(e, tx) : null;   // Taunt-Zusatzschlag loest Fallen genauso aus
      if(itT && e.c3traps && e.c3traps.length){
        const L = e.c3traps.slice(); e.c3traps = []; const single = INVIS_SINGLE.has(atkOf(itT) || 'normal');
        for(const t of L){
          if(e.dead || e.hp <= 0) break;
          const h = S.heroes[t.by] || null, D = C3_TRAPS[t.k]; if(!D) continue;
          const cr = t.cr; t.cr = null;                                    // Edelstein-Zusatz rechnen wir unten selbst (die Huelle von tb3 liefe sonst spaeter ausserhalb der Kopie)
          try { const p = D.fire(h, e, t, {it:itT, single}); if(p && p.catch) p.catch(() => {}); } catch(x){}   // in PREVIEW komplett synchron
          if(t.k === 'decoy' && single) cancel = true;
          if(cr && !e.dead && e.hp > 0 && !(e.c3traps || []).includes(t)){ R.lightMax += cr.light || 0; const pa = S.actor; S.actor = h || pa; try { c3CarryHit(e, {...cr, light:0}); } finally { S.actor = pa; } }
        }
      }
      const s1 = grab(); R.trap = diff(s0, s1); R.cancel = cancel;
      if(e.dead || e.hp <= 0){ R.dead = 'trap'; out.set(e.id, R); continue; }
      if(!cancel){
        let T = [];
        if(it.dmg){ try { T = atkTargets(e, it).map(x => x[0]); } catch(x){} }
        else if(tauntExtra(e)){ const tn = c3TauntTgt(e); if(tn) T = [tn]; }
        T = T.filter(u => u && u.hero && !u.dead && u.status.deCover > 0);
        let fired = null; const gain = {}, shots = {};                   // je Held: Safeguard-Block und Schuesse (fuer die Heldenvorschau)
        for(const u of T){
          const sh0 = deShooter(u); if(!sh0) continue; const K = deShotsOf(sh0);
          for(let i = 0; i < K && !e.dead && e.hp > 0 && u.status.deCover > 0; i++){
            const sh = deShooter(u); if(!sh) break;
            if(!fired){ let c = false; try { c = deShotDmg(sh, u.status.deCover, e).crit; } catch(x){} fired = {hero:u.id, K:0, crit:c, sg:u.status.deSafeguard || 0, n:u.status.deCover}; }
            const b0 = u.block || 0;
            try { const p = deCoverShot(u, e, i === 0); if(p && p.catch) p.catch(() => {}); } catch(x){}
            gain[u.id] = (gain[u.id] || 0) + Math.max(0, (u.block || 0) - b0); shots[u.id] = (shots[u.id] || 0) + 1;
            fired.K++;
          }
        }
        if(fired){ const s2 = grab(); R.cover = {...diff(s1, s2), ...fired}; R.gain = gain; R.shots = shots; if(e.dead || e.hp <= 0) R.dead = 'cover'; }
      }
      if(R.trap.dmg || R.trap.blk || R.trap.aeg || R.cover || R.cancel || R.dead) out.set(e.id, R);
    }
  } catch(x){ console.warn('cvSim', x); }
  finally {
    for(const k of Object.keys(S)) delete S[k];
    Object.assign(S, real);
    _seed = sSeed; uid = sUid; AUDIO.sfx = sfx; PREVIEW = false;
  }
  return out;
}
function cvSim(){
  if(PREVIEW || S.phase !== 'hero' || !S.enemies || !alive().length) return new Map();
  if(CVS.freeze) return CVS.map;                                       // waehrend der Safeguard-Vorschau (archer.js): gemerktes Ergebnis, keine Neuberechnung
  /* 20.12.: Ergebnis nach Gegner-id merken, nicht nach Objekt. Nach einem Koop-Resync/Spielstand (c3SnapApply) sind die Gegner neue Objekte mit gleichen Werten:
     die Signatur blieb gleich, die alte Map (alte Objekte als Schluessel) fand nichts mehr -> Cover-/Fallen-Vorschau verschwand, obwohl der Schuss trotzdem kam. */
  const sig = cvSig();
  if(sig !== CVS.sig){
    const anyCover = heroList().some(h => h.status.deCover > 0 && !h.dead), anyTrap = alive().some(e => e.c3traps && e.c3traps.length);
    CVS.raw = anyCover || anyTrap ? cvRunAll() : new Map(); CVS.sig = sig;
    if(anyCover || anyTrap) for(const m of alive()) if(m.mirage){ const q = cvRunAll(m.id).get(m.id); if(q) CVS.raw.set(m.id, {...q, gain:{}, trug:true}); else CVS.raw.delete(m.id); }
  }
  const out = new Map(), R = CVS.raw || new Map();
  for(const e of alive()) if(R.has(e.id)) out.set(e, R.get(e.id));
  CVS.map = out; return out;
}
function trPlan(){
  const P = new Map(); if(PREVIEW || S.phase !== 'hero') return P;
  const SIM = cvSim();
  for(const e of alive()){
    if(e.frozen || e.mindStun || e.intentDone || !e.intent || !(e.intent.dmg || tauntExtra(e)) || !(e.c3traps && e.c3traps.length)) continue;
    if(e.intent.needsAegis && !e.status.aegis) continue;
    const st = e.status || {}, names = [], fx = [], cut = [], R = SIM.get(e), T0 = R && R.trap || {dmg:0, blk:0, aeg:0};
    for(const t of e.c3traps){
      const D = C3_TRAPS[t.k]; if(!D) continue;
      names.push(D.name); const f = TRP_FX[t.k] ? TRP_FX[t.k](t) : ''; if(f) fx.push(`${D.name}: ${f}`);
      if(t.k === 'tripwire') cut.push([D.name, 'attack deals 25% less']); if(t.k === 'beartrap') cut.push([D.name, 'attack deals 50% less']);
      if(t.k === 'snare' && !st.weak) cut.push([D.name, 'applies Weak, attack deals less']); if(t.k === 'decoy') cut.push([D.name, 'single-target attack is cancelled']);
    }
    const lethal = !!(R && R.dead === 'trap'), light = R ? R.lightMax : 0;
    if(!T0.dmg && !T0.blk && !T0.aeg && !fx.length && !cut.length) continue;
    P.set(e, {dmg:T0.dmg, blocked:T0.blk, aeg:T0.aeg, crit:false, lethal, unc:light > 0, light, names, fx, cut});
  }
  return P;
}
/* Taunt-Zusatzschlag: Wert nach den noch liegenden Fallen (Tripwire/Bear Trap/Snare mindern, Decoy 0); Vorschau und echter Schlag rechnen gleich */
function c3TauntPrev(e, v){ const r = c3AtkMod(e, v); return r <= 0 && v > 0 && !c3TrapPending(e).some(t => t.k === 'decoy') ? 1 : r; }
function trTauntIt(e, amount){ return {name:'Taunt strike', dmg:Math.max(1, Math.round(amount / (e.mult || 1))), atk:'normal', hits:1}; }
const cvBlk = o => [o.blocked ? `${o.blocked} Block` : '', o.aeg ? 'breaks Aegis' : ''].filter(Boolean).join(', ');
const trNote = o => (o.dmg || o.blocked || o.aeg ? `Trap: −${o.dmg}${cvBlk(o) ? ` (${cvBlk(o)})` : ''}${o.unc ? ` (+0–${o.light} random)` : ''}${o.lethal ? ' – dies to the trap, its attack is cancelled' : ''}` : '');
const trCertain = o => !!(o && o.lethal);
{ const _inc = incomingFor; incomingFor = function(h){
    if(h.dead || S.phase !== 'hero' || !alive().some(e => e.c3traps && e.c3traps.length)) return _inc.apply(this, arguments);
    const skip = [...trPlan()].filter(([e, o]) => trCertain(o)).map(([e]) => e);
    if(!skip.length) return _inc.apply(this, arguments);
    const hold = skip.map(e => [e, e.intentDone]); skip.forEach(e => { e.intentDone = true; });
    try { return _inc.apply(this, arguments); } finally { hold.forEach(([e, v]) => { e.intentDone = v; }); } }; }
/* Leistenstueck fuer Falle/Cover (gemeinsame Hilfe, auch von archer.js genutzt): glatte Flaeche wie Burn/Gift, blauer Rand = Block/Aegis wurde mit abgebaut */
function cvBarSeg(bar, u, cls, dmg, blk, lethal, skip){
  let D = bar.querySelector('.hpdot.' + cls); if(!D){ D = document.createElement('div'); D.className = 'hpdot cvp ' + cls; bar.appendChild(D); }
  if(!(dmg > 0 || blk > 0)){ D.classList.remove('on', 'lethal', 'blk', 'blkonly'); return D; }
  const M = u.maxHp || 1, hp = Math.max(0, u.hp);
  const used = [...bar.querySelectorAll('.hpdot.on')].filter(x => x !== D && !skip.some(c => x.classList.contains(c))).reduce((a, x) => a + (parseFloat(x.style.width) || 0), 0) / 100 * M;
  const w = Math.min(dmg, Math.max(0, hp - used));
  D.classList.add('on'); D.style.width = (w / M * 100) + '%'; D.style.left = ((hp - used - w) / M * 100) + '%';
  D.classList.toggle('lethal', !!lethal); D.classList.toggle('blk', blk > 0 && w > 0); D.classList.toggle('blkonly', blk > 0 && !(w > 0));
  return D;
}
{ const _dp = dotPreview; dotPreview = function(u, el){
    const r = _dp.apply(this, arguments);
    try { if(PREVIEW || u.hero) return r; const bar = el.querySelector('.hp'); if(!bar) return r;
      const o = trPlan().get(u);
      if(!o || !(o.dmg || o.blocked || o.aeg)){ cvBarSeg(bar, u, 'trp', 0, 0, false, []); return r; }
      cvBarSeg(bar, u, 'trp', o.dmg, o.blocked + o.aeg, o.lethal, ['decov']);
      const add = trNote(o); bar.dataset.tip = (bar.dataset.tip ? bar.dataset.tip + '; ' : '') + add; const hx = tpSeg('trp', add); bar._tipHtml = bar._tipHtml ? bar._tipHtml + '<br>' + hx : hx; } catch(x){}
    return r; }; }
/* Intent: Streichung, alter Wert bei gekürzter Angriffskraft, Tooltip */
function trIntentMark(u){
  const it = u.el && u.el.querySelector('.intent'); if(!it || it.classList.contains('hidden')) return;
  it.classList.remove('trlethal'); it.querySelectorAll('.trold,.trmark').forEach(x => x.remove());
  const tx = u.intent && !u.intent.dmg ? tauntExtra(u) : 0;                 // Taunt-Zusatzschlag (kein eigener Angriff)
  if(S.phase !== 'hero' || !u.intent || !(u.intent.dmg || tx) || !(u.c3traps && u.c3traps.length) || u.intentDone) return;
  const o = trPlan().get(u); if(!o) return;
  const hold = [u.c3traps, u.c3atkMul]; let v0 = null, v1 = null;
  try { if(tx){ v0 = tx; v1 = c3TauntPrev(u, tx); } else { v1 = intentValue(u, u.intent.dmg); u.c3traps = []; delete u.c3atkMul; v0 = intentValue(u, u.intent.dmg); } } catch(x){} finally { u.c3traps = hold[0]; if(hold[1] != null) u.c3atkMul = hold[1]; }
  const ip = it.querySelector('.ip.atk'), cutK = o.cut.length && v0 != null && v1 != null && v0 !== v1;
  if(ip && cutK){
    const tn = [...ip.childNodes].find(n => n.nodeType === 3 && n.textContent.trim() === String(tx ? v0 : v1));
    if(tn && tx) tn.textContent = String(v1);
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
{ const st = document.createElement('style'); st.textContent = `.hpdot.cvp.trp{background:linear-gradient(#ffd76a,#c27a12);border-left:1px solid #fff0b8}
.hpdot.cvp.decov{background:linear-gradient(#6af5cf,#1b9a82);border-left:1px solid #c8fff0}
.hpdot.cvp.blk{box-shadow:inset 0 2px 0 rgba(255,255,255,.35),inset 0 -3px 0 #62b6ff}
.hpdot.cvp.blkonly::after{content:'';position:absolute;right:0;top:0;bottom:0;width:4px;background:#62b6ff;box-shadow:0 0 4px #62b6ff}
.hpdot.cvp.on:not(.lethal){animation:cvpPulse 1.5s ease-in-out infinite alternate}
@keyframes cvpPulse{to{filter:brightness(1.22)}}
.intent.trlethal{position:relative;opacity:.8}.intent.trlethal::after{content:'';position:absolute;inset:-3px;background:linear-gradient(to top right,transparent 46%,#ff3a3a 46% 54%,transparent 54%);pointer-events:none;border-radius:6px}
.intent .trold{opacity:.65;font-size:.8em;margin-right:2px;text-decoration-color:#ff5a3a;text-decoration-thickness:2px}
.intent .trmark{display:inline-block;width:14px;height:14px;vertical-align:-2px;margin-right:2px}.intent .trmark svg{width:14px;height:14px}`; document.head.appendChild(st); }
