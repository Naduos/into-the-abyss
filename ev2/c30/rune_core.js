/* === Runebinder Rework (15.12.): Kern – Imprints, Slots, Aufladungen, Prime, Passiv Runic Infusion ===
   Entwurf: /tmp/runebinder/kern.md (Abschnitt 2), spec.md. Die Subklasse bleibt gesperrt (sb_lock.js: SB_LOCKED); rbApplySpec() setzt die Klassendaten, sobald sie nicht mehr gesperrt ist
   (beim Laden oder per Test-Entsperrung: SB_LOCKED.splice + rbApplySpec()).
   Zustand: S.rbImp[kartenId] = {amp, mod}, je Imprint {t, v, ch, cap, by, auto, g}. Liegt an der Instanz-ID, nie am Kartentyp: Kopien (neue ID) erben nichts.
   S.rb = {seq, play:{id:Snapshot}, pres, conv, liv, pasRound}. Held: h.rbPrime = {t, v, ch, by}. Karte (Deck): c.permDmg (Eternal Inscription, einziger dauerhafter Wert).
   Verbrauch: genau einmal in playCardInner (Beginn, nach dem Bezahlen), der Karte bleibt fuer das Ausspielen ein Snapshot (S.rb.play). Echo = repeats +1.
   Alter Imprint-Code (IMPRINTS, addImprint, lastingEtch, Gems wardgem/permgem, alte Karten etchecho/giftetch) ist ausgehaengt (siehe unten). */
const RBI = {
  edge:     {name:'Edge',      slot:'amp', v:3, ch:3, col:'#ff6a4a', max:9},
  fortify:  {name:'Fortify',   slot:'amp', v:3, ch:3, col:'#5aa0ff', max:9},
  mending:  {name:'Mending',   slot:'amp', v:2, ch:2, col:'#6ad46a', max:6},
  precision:{name:'Precision', slot:'amp', v:0, ch:1, col:'#ff3a5a'},
  shatter:  {name:'Shatter',   slot:'amp', v:0, ch:2, col:'#ff9a3a'},
  quicken:  {name:'Quicken',   slot:'mod', v:0, ch:2, col:'#ffd24a'},
  radius:   {name:'Radius',    slot:'mod', v:0, ch:2, col:'#c88aff'},
  flurry:   {name:'Flurry',    slot:'mod', v:0, ch:1, col:'#c88aff'},
  echo:     {name:'Echo',      slot:'mod', v:0, ch:1, col:'#e0c8ff'},
};
const RB_MAXCH = 5, RB_NUM = new Set(['edge', 'fortify', 'mending']);
const rbS = () => (S.rb = S.rb || {seq:0, play:{}, pres:{r:0, n:0}, conv:{r:0, n:0}, liv:{r:0, n:0}, pasRound:0});
const rbImpOf = c => (c && S.rbImp && S.rbImp[c.id]) || null;
const rbHas = c => { const m = rbImpOf(c); return !!(m && (m.amp || m.mod)); };
const rbCount = c => { const m = rbImpOf(c); return m ? (m.amp ? 1 : 0) + (m.mod ? 1 : 0) : 0; };
let RB_SKIP = 0;
function rbBase(c){ RB_SKIP++; try { return stats(c); } finally { RB_SKIP--; } }
const rbOwner = c => { for(const h of heroList()) for(const p of [h.hand, h.draw, h.discard, h.c3lim]) if(p && p.includes(c)) return h; return null; };
function rbFind(id){ for(const h of heroList()) for(const p of [h.hand, h.draw, h.discard]) { const c = (p || []).find(x => x.id === id); if(c) return {h, c, pile:p === h.hand ? 'hand' : p === h.draw ? 'draw' : 'discard'}; } return null; }

/* ---------- alter Code: ausgehaengt ---------- */
try { for(const k of Object.keys(IMPRINTS)) delete IMPRINTS[k]; } catch(e){}
addImprint = function(){}; imprintOk = () => false; teamImprints = () => 0; resolveImprintType = t => t;
for(const k of ['etchecho', 'giftetch', 'etchedge', 'etchward', 'etchmend', 'etchhaste']) { try { delete CARDS[k]; } catch(e){} }
try { for(const k of ['wardgem', 'permgem']){ delete GEM_TYPES[k]; for(const sp in SPEC_GEMS) SPEC_GEMS[sp] = SPEC_GEMS[sp].filter(x => x !== k); } } catch(e){}
try { delete GIFT_BY_SPEC.runebinder; } catch(e){}

/* ---------- Eignung ---------- */
function rbSlotOf(t){ return RBI[t].slot; }
function rbOk(c, t, o){   // o.manual: belegter Slot darf ersetzt werden
  const d = c && cardD(c); if(!d || d.unplayable || c.rune || d.type === 'curse' || d.type === 'status') return false;
  const m = rbImpOf(c), cur = m && m[RBI[t].slot];
  if(cur && cur.t !== t){ if(!(o && o.manual) || cur.t === 'echo') return false; }
  if(cur && cur.t === t && t === 'echo') return false;
  const s = rbBase(c), atk = d.type === 'attack' && (s.dmg > 0 || s.dmgMax > 0) && !s.punchCard && !s.blockStrike;
  switch(t){
    case 'edge': case 'shatter': return atk;
    case 'precision': return atk && !s.crit && !s.assn && !s.critIf && !d.crit && !(s.kx && (s.kx.critBelow || s.kx.critIfRemoved)) && !(s.ax && s.ax.rbNoCrit);
    case 'fortify': return s.block > 0 || s.blockAll > 0;
    case 'mending': return s.heal > 0 || s.healAll > 0;
    case 'quicken': return s.cost >= 1 && !d.xCost && !(s.ax && s.ax.xCost);
    case 'radius': { if(!atk || s.aoe || s.random && false) return false; try { return canSocket0(c, {type:'radius', tier:3, id:-1}) === ''; } catch(e){ return false; } }
    case 'flurry': { if(!atk || s.punchDmg) return false; try { return gm4FlOk(s) && canSocket0(c, {type:'flurrygem', tier:5, id:-1}) === ''; } catch(e){ return false; } }
    case 'echo': return atk && s.cost >= 1;
  }
  return false;
}
/* ---------- Auftragen ---------- */
function rbGive(c, t, o){
  o = o || {}; const T = RBI[t]; if(!c || !T || !rbOk(c, t, o)) return null;
  const R = rbS(); S.rbImp = S.rbImp || {}; const m = S.rbImp[c.id] = S.rbImp[c.id] || {amp:null, mod:null}, sl = T.slot, cur = m[sl];
  let v = o.v != null ? o.v : T.v, ch = o.ch != null ? o.ch : T.ch;
  const by = o.by != null && S.heroes[o.by] ? S.heroes[o.by] : null;
  if(by && RB_NUM.has(t)) ch += by.status.rbEndure || 0;
  if(t === 'echo') ch = 1;
  ch = Math.min(RB_MAXCH, ch); if(T.max) v = Math.min(T.max, v);
  if(cur && cur.t === t){ cur.v = Math.max(cur.v, v); cur.ch = Math.max(cur.ch, ch); cur.cap = Math.max(cur.cap, cur.ch); if(!o.auto) cur.auto = false; }
  else m[sl] = {t, v:T.v ? v : 0, ch, cap:ch, by:o.by != null ? o.by : null, auto:!!o.auto, pas:o.pas || 0, g:++R.seq};
  if(t === 'edge' && o.pas) m[sl].pas = o.pas;
  try { rbFx(c, t, o); } catch(e){}
  return m[sl];
}
function rbClear(c){ if(c && S.rbImp) delete S.rbImp[c.id]; }
function rbClearAll(){ S.rbImp = {}; const R = rbS(); R.play = {}; for(const h of heroList()){ delete h.rbPrime; delete h.status.rbPrime; for(const k of RB_STATUS) delete h.status[k]; } R.pres = {r:0, n:0}; R.conv = {r:0, n:0}; R.liv = {r:0, n:0}; R.pasRound = 0; }

/* ---------- Anzeige-Zustand fuer stats: gespielter Snapshot oder lebender Zustand (+ virtueller Prime) ---------- */
function rbEff(c){
  const R = S.rb; if(!c || !S.rbImp && !(R && R.play)) { return rbVirtual(c, null); }
  if(R && R.play && R.play[c.id]) return R.play[c.id];
  return rbVirtual(c, S.rbImp && S.rbImp[c.id] || null);
}
function rbVirtual(c, m){
  if(!c || !S.heroes || !inCombat()) return m;
  for(const h of heroList()){ const p = h.rbPrime; if(!p || h.dead || !(h.hand || []).includes(c)) continue;
    const sl = RBI[p.t].slot, cur = m && m[sl]; if(cur && cur.t !== p.t) return m;
    if(!rbOk(c, p.t)) return m;
    const o = {amp:m ? m.amp : null, mod:m ? m.mod : null}; o[sl] = cur && cur.t === p.t ? {...cur, v:Math.max(cur.v, p.v), ch:Math.max(cur.ch, p.ch)} : {t:p.t, v:p.v, ch:p.ch, cap:p.ch, virt:1}; return o; }
  return m;
}
/* ---------- stats: Wirkung der Imprints (zuletzt, nach Resonating/Foil/Edelstein-Verdopplung: wird nie vervielfacht) ---------- */
function rbAddDmg(s, v){ s.dmg += v; if(s.dmgMax){ s.dmgMin += v; s.dmgMax += v; } if(s.backstab) s.backstab = s.backstab.map(x => x + v); }
function rbStatsApply(c, s, m){
  const d = cardD(c), perm = c.permDmg || 0, ed = m && m.amp && m.amp.t === 'edge' ? m.amp.v : 0, tot = ed + perm;
  if(tot > 0 && (s.dmg > 0 || s.dmgMax > 0)){
    if((s.hits || 1) === 1 && !s.hitsMax && !s.random){ rbAddDmg(s, tot); }
    else { if(perm > 0) s.rbFirst = (s.rbFirst || 0) + perm;                      // Eternal: dauerhafter Bonus nur auf den ersten Treffer
      if(ed > 0){ s.rbEach = ed; s.rbCap = m.amp.ch; s.rbCid = c.id; } } }          // Edge: jeder Treffer, jeder Treffer verbraucht 1 Ladung (Anzahl = Aufladungen)
  if(!m) return;
  const a = m.amp, o = m.mod;
  if(a){
    if(a.t === 'precision' && (s.dmg > 0 || s.dmgMax > 0)) s.rbPrec = 1;
    if(a.t === 'fortify'){ if(s.block > 0) s.block += a.v; else if(s.blockAll > 0) s.blockAll += a.v; }
    if(a.t === 'mending'){ if(s.heal > 0) s.heal += a.v; else if(s.healAll > 0) s.healAll += a.v; }
    if(a.t === 'shatter' && (s.dmg > 0 || s.dmgMax > 0)) s.rbShat = 1;
  }
  if(o){
    if(o.t === 'quicken' && s.cost >= 1) s.cost -= 1;
    if(o.t === 'radius' && !s.aoe) s.extra = (s.extra || 0) + 1;
    if(o.t === 'echo') s.repeats += 1;
  }
}
/* Wird NACH den Chainweaver-Modulen installiert (c30.py ruft rbInstallStats() am Ende von chain_ui.js): aeusserster stats-Wrapper, damit Resonating (+x %) die Imprint-Werte nicht vervielfacht. */
window.rbInstallStats = function(){ if(window.__rbStatsOn) return; window.__rbStatsOn = 1; const _st = stats; stats = function(c){
    const s = _st.apply(this, arguments);
    if(RB_SKIP || !c || c.id == null || !s || !S.heroes) return s;
    try { const m = rbEff(c); if(m || c.permDmg) rbStatsApply(c, s, m);
      const d = CARDS[c.key]; if(d && d.rb && d.rb.K.st) d.rb.K.st(c, s, m); } catch(e){ console.error('rbstats', e); }
    return s; }; };
/* Flurry-Imprint: wie der Flurry-Edelstein (zusaetzlicher Treffer vor der Edelstein-Verdopplung) */
{ const _gd = c3GemDouble; c3GemDouble = function(s, d, c){
    try { if(!RB_SKIP && c && !c.rune && s && !s._rbFl){ const m = rbEff(c); if(m && m.mod && m.mod.t === 'flurry' && gm4FlOk(s) && !s.punchDmg){
      s.hits = (s.hits || 1) + 1; if(s.hitsMax > 0){ s.hitsMin = (s.hitsMin || 0) + 1; s.hitsMax += 1; } s._rbFl = 1; } } } catch(e){ console.error(e); }
    return _gd.apply(this, arguments); }; }
/* Erster Treffer: Edge/Dauer-Bonus bei Mehrfachtreffern; Precision: erster Treffer ist ein Crit */
{ const _ha = m2HitAdd; m2HitAdd = function(h, s, t, MX, k){
    let a = _ha.apply(this, arguments);
    try { s._rbK = k; if(k === 0 && s.rbFirst) a += s.rbFirst; if(s.rbEach) a += rbEdgeHit(h, s, k); } catch(e){ console.error(e); }
    return a; }; }
/* Edge auf Mehrfachtreffern: jeder Treffer (nicht jedes Ziel eines Treffers) bekommt den Bonus und verbraucht 1 Ladung. Die erste Ladung zahlt rbConsume beim Ausspielen,
   weitere Treffer zahlen hier. Ohne Ladung mehr: kein Bonus. Zaehler im Snapshot S.rb.play. In PREVIEW/ohne Snapshot nur Anzeige (Treffer k < Ladungen), kein Verbrauch. */
function rbEdgeHit(h, s, k){
  const R = S.rb, pl = R && R.play && R.play[s.rbCid];
  if(!pl || PREVIEW) return k < (s.rbCap || 0) ? s.rbEach : 0;
  const st = pl.hit = pl.hit || {n:0, k:-1, on:false};
  if(k !== st.k){ st.k = k; st.on = false;
    if(st.n < (s.rbCap || 0)){ st.on = true; st.n++; if(st.n > 1) rbEdgePay(h, pl, s.rbCid); } }
  return st.on ? s.rbEach : 0;
}
function rbEdgePay(h, pl, cid){
  const m = S.rbImp && S.rbImp[cid], a = m && m.amp; if(!a || a.t !== 'edge' || !pl.amp || a.g !== pl.amp.g) return;
  const R = rbS(); if(rbPreserveLeft() > 0){ R.pres.n++; return; }
  a.ch -= 1; if(a.ch <= 0){ m.amp = null; if(!m.mod) delete S.rbImp[cid]; rbOnEnd(h, pl.c || null, a); }
}
{ const _kh = krHit; krHit = function(h, s, t, K, amount){
    let r = _kh.apply(this, arguments);
    try { if(K && s.rbPrec && s._rbK === 0 && s.dmg > 0 && !K.crit){ K.crit = true; K.preCrit = r; r *= 2; K._rbc = 1; if(!PREVIEW) floatText(t, 'CRIT!', 'crit-f'); }
      else if(K && K._rbc && s._rbK !== 0){ K.crit = false; K.preCrit = null; K._rbc = 0; } } catch(e){}
    return r; }; }
/* Shatter: +1 Vulnerable, einmal pro Ausspielen und Ziel */
{ const _oh = krOnHit; krOnHit = function(h, s, t, K, dealt){
    const r = _oh.apply(this, arguments);
    try { if(s.rbShat && t && !t.hero && !t.dead && t.hp > 0){ const S0 = K.rbShat = K.rbShat || new Set(); if(!S0.has(t)){ S0.add(t); applyStatus(t, 'vulnerable', 1); } } } catch(e){}
    return r; }; }

/* ---------- Verbrauch beim regulaeren Ausspielen ---------- */
const RB_STATUS = ['rbGreater', 'rbEndure', 'rbMaster', 'rbPres', 'rbConv', 'rbLiving'];
function rbMaterializePrime(h, c){
  const p = h.rbPrime; if(!p || !c) return;
  if(!rbOk(c, p.t)) return;
  const m = rbImpOf(c), cur = m && m[RBI[p.t].slot]; if(cur && cur.t !== p.t) return;
  rbGive(c, p.t, {v:p.v, ch:p.ch, by:p.by, auto:true}); delete h.rbPrime; delete h.status.rbPrime; if(!PREVIEW) try { updateUnit(h); } catch(e){}
}
function rbPreserveLeft(){ const R = rbS(); if(R.pres.r !== S.round){ R.pres = {r:S.round, n:0}; } let cap = 0; for(const x of heroList()) if(!x.dead) cap += x.status.rbPres || 0; return cap - R.pres.n; }
function rbConsume(h, c){
  const m = rbImpOf(c); if(!m || !(m.amp || m.mod)) return;
  const R = rbS(); R.play[c.id] = {amp:m.amp ? {...m.amp} : null, mod:m.mod ? {...m.mod} : null, c};
  const ended = [];
  for(const sl of ['amp', 'mod']){ const x = m[sl]; if(!x) continue;
    if(x.t === 'echo'){ m[sl] = null; continue; }
    if(sl === 'amp' && RB_NUM.has(x.t) && rbPreserveLeft() > 0){ R.pres.n++; continue; }
    x.ch -= 1; if(x.ch <= 0){ m[sl] = null; ended.push(x); } }
  let ex = false; try { ex = rbBase(c).exhaust; } catch(e){}
  if(ex || (!m.amp && !m.mod)) delete S.rbImp[c.id];
  for(const x of ended) rbOnEnd(h, c, x);
}
function rbOnEnd(h, c, x){   // Living Script: zufaelliger Imprint (nicht Echo) auf eine zufaellige andere passende Karte der Hand des Helden, hoechstens 3x je Runde und Kopie
  try { const R = rbS(); if(R.liv.r !== S.round) R.liv = {r:S.round, n:0}; let cap = 0, extra = 0, own = null; for(const u of heroList()) if(!u.dead && u.status.rbLiving){ cap += 3 * u.status.rbLiving; extra = Math.max(extra, u.rbLivV || 0); own = own || u; }
    if(R.liv.n >= cap || !cap) return;
    const t = (c && rbOwner(c)) || h; const pk = rbLivingPick(t, c ? [c.id] : [], false); if(!pk) return;
    const T = RBI[pk.t]; if(rbGive(pk.c, pk.t, {v:T.v, ch:T.ch + extra, by:own.id, auto:true})){ R.liv.n++; rbAnnounce(h, [pk.c], 'Living Script', T.col); } } catch(e){ console.error(e); }
}
{ const _pci = playCardInner; playCardInner = async function(h, i, target){
    const c = h.hand[i];
    try { if(c && h.rbPrime) rbMaterializePrime(h, c); } catch(e){ console.error(e); }
    try { return await _pci.apply(this, arguments); }
    finally { if(c && S.rb && S.rb.play) delete S.rb.play[c.id]; }
  }; }
/* Verbrauch direkt nach dem Bezahlen: krPre laeuft unmittelbar nach h.hand.splice (Karte ist ausgespielt) */
{ const _kp = krPre; krPre = function(h, c, s, d, target, recipient){
    try { if(c && rbHas(c) && !(S.rb && S.rb.play && S.rb.play[c.id])) rbConsume(h, c); } catch(e){ console.error('rbconsume', e); }
    return _kp.apply(this, arguments); }; }

/* ---------- Auswahl (deterministisch, ohne Zufall) ---------- */
function rbScore(c, t){
  const s = rbBase(c); let v = 0;
  if(t === 'edge' || t === 'shatter' || t === 'precision' || t === 'echo' || t === 'flurry' || t === 'radius') v = (s.dmg || s.dmgMax || 0) * (s.hits || 1) * (s.repeats || 1) * (t === 'radius' ? 1 : 1) + (s.aoe ? 6 : 0);
  else if(t === 'quicken') v = s.cost * 100 + (s.dmg || 0) + s.block;
  else if(t === 'fortify') v = (s.block || 0) + (s.blockAll || 0) * 2; else if(t === 'mending') v = (s.heal || 0) + (s.healAll || 0) * 2;
  if(t === 'radius' && alive().length < 2) v = 0;
  if(t === 'echo') v = v * Math.max(1, s.cost);
  return v;
}
function rbHeroOrder(by, heroes){
  const L = (heroes || heroList()).filter(u => !u.dead);
  return L.map((u, i) => ({u, i, n:(u.hand || []).filter(rbHas).length, last:u === by ? 1 : 0})).sort((a, b) => a.last - b.last || a.n - b.n || a.i - b.i).map(x => x.u);
}
/* wahlfreie Karten fuer automatische Vergabe: n Karten, optional perHero, Karten mit freiem Slot zuerst, danach (o.renew) Auto-Imprints gleicher Art erneuern */
function rbAutoCards(t, by, o){
  o = o || {}; const slot = RBI[t].slot, out = [], ex = new Set(o.exclude || []);
  const pool = u => (o.hand ? (u.hand || []) : (u.hand || [])).filter(c => !ex.has(c.id) && rbOk(c, t, {manual:false}));
  const ord = rbHeroOrder(by, o.heroes);
  const cand = ord.map(u => ({u, free:pool(u).filter(c => { const m = rbImpOf(c); return !(m && m[slot]); }), ren:pool(u).filter(c => { const m = rbImpOf(c), x = m && m[slot]; return x && x.t === t && x.auto && (!o.v || x.v <= o.v) && !(o.noRenew); })}));
  const key = c => { const tmp = c.tmp ? 1 : 0; return [tmp, -(o.score ? o.score(c) : rbScore(c, t)), c.id]; };
  const cmp = (a, b) => { const x = key(a), y = key(b); for(let i = 0; i < 3; i++) if(x[i] !== y[i]) return x[i] - y[i]; return 0; };
  for(const g of cand){ g.free.sort(cmp); g.ren.sort(cmp); }
  const taken = {}; const per = o.perHero || 99; let guard = 0;
  for(const phase of ['free', 'ren']){
    if(phase === 'ren' && (o.noRenew)) break;
    let prog = true;
    while(out.length < (o.n || 1) && prog && guard++ < 200){ prog = false;
      for(const g of cand){ if(out.length >= (o.n || 1)) break; if((taken[g.u.id] || 0) >= per) continue;
        const L = g[phase].filter(c => !out.includes(c) && !(o.pasSkip && c.rbPasR === S.round)); if(!L.length) continue;
        out.push(L[0]); taken[g.u.id] = (taken[g.u.id] || 0) + 1; prog = true; } }
  }
  return out;
}
/* Passiv Runic Infusion: Beginn jeder Runde nach dem Ziehen */
function rbPassiveV(h){ return 3 + (h.status.rbGreater || 0) + (typeof pdCopies === 'function' ? pdCopies(h, 'etchgem') : 0); }
function rbPassive(){
  const R = rbS(); if(R.pasRound === S.round) return; R.pasRound = S.round;
  for(const h of heroList()){ if(h.spec !== 'runebinder' || h.dead) continue;
    const n = 2 + (h.status.rbMaster || 0), v = rbPassiveV(h);
    const L = rbAutoCards('edge', h, {n, v, pasSkip:true});
    for(const c of L){ const m = rbGive(c, 'edge', {v, ch:2, by:h.id, auto:true, pas:S.round}); if(m) c.rbPasR = S.round; }
    if(L.length && !PREVIEW) { try { rbPassiveFx(h, L); } catch(e){} } }
}
{ const _a = m2AfterDraw; m2AfterDraw = function(){ const r = _a.apply(this, arguments); try { rbPassive(); } catch(e){ console.error('rbpassive', e); } return r; }; }
/* Gluecklichkeit des Rundenbeginns: Runde 1 Prismatic Glyphwork (Prime Quicken) kommt aus rune_gems.js */

/* ---------- Prime ---------- */
function rbPrime(h, t, o){
  o = o || {}; if(!h || h.dead) return false; const T = RBI[t];
  if(h.rbPrime && o.auto) return false;
  const ch = Math.min(RB_MAXCH, (o.ch != null ? o.ch : T.ch) + (o.by && S.heroes[o.by] && RB_NUM.has(t) ? (S.heroes[o.by].status.rbEndure || 0) : 0));
  h.rbPrime = {t, v:T.v ? Math.min(T.max || 99, o.v != null ? o.v : T.v) : 0, ch, by:o.by != null ? o.by : null};
  h.status.rbPrime = ch; if(!PREVIEW) try { updateUnit(h); rbFx(null, t, {hero:h, prime:true}); renderHand(); } catch(e){}
  return true;
}
/* ---------- Aufraeumen ---------- */
{ const _fs = krFightStart; krFightStart = function(h){ const r = _fs.apply(this, arguments); try { delete h.rbPrime; delete h.status.rbPrime; for(const k of RB_STATUS) delete h.status[k]; delete h.rbLivV; if(h === heroList()[0]){ S.rbImp = {}; S.rb = null; rbS(); } } catch(e){} return r; }; }
{ const _fe = krFightEnd; krFightEnd = function(h){ const r = _fe.apply(this, arguments); try { delete h.rbPrime; delete h.status.rbPrime; for(const k of RB_STATUS) delete h.status[k]; delete h.rbLivV; } catch(e){} return r; }; }
/* Siegbildschirm: alle Imprints weg (alle Stapel, auch tmp/Limbus/Vanish), dauerhaft bleibt nur permDmg; Eternal Inscription wird hier ausgezahlt */
lastingEtch = function(){ try { rbVictory(); } catch(e){ console.error(e); } };
function rbVictory(){
  const R = rbS(), list = R.eternal || []; R.eternal = [];
  for(const e of list){ const h = S.heroes[e.hero]; if(!h) continue; const c = (h.deck || []).find(x => x.id === e.card); if(c){ c.permDmg = (c.permDmg || 0) + e.n; try { toast(`${cardName(c)} permanently gains +${e.n} damage`); } catch(x){} } }
  S.rbImp = {}; R.play = {};
}
{ const _cs = clearSoulState; clearSoulState = function(h){ try { _cs.apply(this, arguments); } catch(e){} try { delete h.rbPrime; delete h.status.rbPrime; } catch(e){} }; }
{ const _ss = stateStr; stateStr = function(){ let t = _ss.apply(this, arguments);
    try { t += '|rb' + Object.keys(S.rbImp || {}).sort().map(k => { const m = S.rbImp[k]; return k + ':' + ['amp', 'mod'].map(s => m[s] ? m[s].t + m[s].v + '/' + m[s].ch : '-').join(','); }).join(';'); for(const h of heroList()) if(h.rbPrime) t += `|rp${h.id}:${h.rbPrime.t}${h.rbPrime.ch}`; } catch(e){} return t; }; }

/* ---------- Klasse (nur wirksam, wenn nicht gesperrt) ---------- */
function rbApplySpec(){
  const sp = SPECS.soulbinder.find(s => s.id === 'runebinder'); if(!sp) return;
  delete sp.locked;
  Object.assign(sp, {tag:'Imprints', color:'#b47cff', icon:'souletch',
    desc:'Changes cards instead of creating them: Imprints boost damage, Block and healing, cut costs, widen attacks or repeat them, for her own cards and her allies\'.',
    passiveName:'Runic Infusion',
    passive:'At the start of each round, apply <span class="kwy">Edge</span> to 2 Attacks in your team\'s hands.<br><span class="sp-mom">Imprint:</span> a temporary enhancement on a card. It uses 1 charge each time the card is played and ends with the fight.',
    starter:['sb_soullash', 'sb_soullash', 'sb_spiritveil', 'sb_spiritmend', 'rb_etchedstrike', 'rb_crackingblow', 'rb_whettingglyph', 'rb_shieldsigil', 'rb_quickeningglyph', 'rb_coiledglyph']});
  SPEC_ROLES.runebinder = ['support'];
  try { SPEC_PASSIVE_ICON.runebinder = 'rbPassiveIcon'; } catch(e){}
  BUDDY_CLASS.runebinder = [
    {set:{rbBuddy:{t:'edge', pick:'passive'}}, label:'Runic Spark: apply Edge to the Attack with the highest damage in an ally\'s hand'},
    {set:{rbBuddy:{t:'quicken', pick:'costliest'}}, label:'Quickening Touch: apply Quicken to the most expensive card in an ally\'s hand'}];
  try { SF_GIFTS.runebinder = {off:'sf_gift_rb_off', def:'sf_gift_rb_def'}; } catch(e){}
}
if(!SB_LOCKED.includes('runebinder')) rbApplySpec();
window.rbUnlock = () => { const i = SB_LOCKED.indexOf('runebinder'); if(i >= 0) SB_LOCKED.splice(i, 1); rbApplySpec(); };   // nur fuer Tests (private Kopie)
