/* ===== 15.12. Nightmare-Affixe in den Schadensvorschauen (nach nightmare.js, aeusserer Wrapper).
   Shattering: Incoming-Anzeige der Helden rechnet den zerstoerten Block ein (einmal je Angriff und Ziel, vor dem ersten Treffer, Gegner in alive()-Reihenfolge
   wie enemyTurn; Wert = nmPct(Block zu diesem Zeitpunkt)). Umsetzung: je Shattering-Angriff ein Schein-Treffer in h._incHits, der genau den zerstoerten Block
   verbraucht -> Block-/Durchschlag-/Lethal-Rechnungen (incLethal, Safeguard, Vent/Rock, dpLethal) stimmen ohne eigene Anpassung. Der Schein-Treffer zaehlt nicht
   als Schaden: Anzeige/Tooltip zeigen den echten Schaden, sfThreatCalc (Incoming Damage der Soulforger-Karten) sieht die Liste ohne Schein-Treffer.
   Searing/Lacerating: DoT-Vorschau (HP-Leiste "Coming up") zaehlt die Burn/Bleed-Stapel dazu, die am Rundenende noch kommen (ticken vor dem naechsten Zug).
   Determinismus: kein rng, keine Zustandsaenderung (intentDone wird nur kurz umgeschaltet und im finally zurueckgesetzt), Mengen in einer WeakMap. ===== */
const NMP = {raw:0, busy:0, shat:new WeakMap()};
function nmShatPlan(h, inner, self){
  const A = alive(), hold = A.map(e => e.intentDone), segs = [];
  NMP.busy++;
  try {
    A.forEach(e => { e.intentDone = true; });
    inner.call(self, h); let len = (h._incHits || []).length; const base = (h._incHits || []).slice();
    A.forEach((e, k) => { e.intentDone = hold[k]; if(hold[k]) return; inner.call(self, h); const H = h._incHits || []; segs.push({e, hits:H.slice(len)}); len = H.length; });
    return {base, segs};
  } finally { A.forEach((e, k) => { e.intentDone = hold[k]; }); NMP.busy--; }
}
const nmShatHitsMe = (e, h) => { try { const it = e.intent; return !!(it && it.dmg && !e.frozen && !e.mindStun && atkTargets(e, it).some(x => x[0] === h && x[1] > 0)); } catch(x){ return false; } };
{ const _inc = incomingFor; incomingFor = function(h){
    const r = _inc.apply(this, arguments);
    try {
      if(h && h.hero) NMP.shat.delete(h);
      if(NMP.raw || NMP.busy || !nmOn() || !h || !h.hero || h.dead || S.phase !== 'hero' || !((h.block || 0) > 0)) return r;
      if(!alive().some(e => nmHas(e, 'shattering') && !e.intentDone && nmShatHitsMe(e, h))) return r;
      const full = (h._incHits || []).slice(), raw = h._incRaw, keep = {vent:h._incVent, rock:h._incRock};
      const P = nmShatPlan(h, _inc, this);
      let b = h.block || 0, lost = 0; const out = P.base.slice(); for(const v of out) b -= Math.min(b, v);
      let used = P.base.length;
      for(const sg of P.segs){
        if(b > 0 && nmHas(sg.e, 'shattering') && sg.hits.some(v => v > 0) && nmShatHitsMe(sg.e, h)){ const l = Math.min(b, nmPct(b, sg.e.nmV.shattering)); b -= l; lost += l; out.push(l); }
        for(const v of sg.hits){ out.push(v); b -= Math.min(b, v); }
        used += sg.hits.length;
      }
      for(const v of full.slice(used)) out.push(v);                                   // uebrige Treffer (Echo, Eid ...) wie im Original hinten
      _inc.apply(this, arguments); h._incRaw = raw; if(keep.vent !== undefined) h._incVent = keep.vent; if(keep.rock !== undefined) h._incRock = keep.rock;
      if(!lost) return r;
      h._incHits = out; NMP.shat.set(h, lost);
      return r + lost;
    } catch(x){ console.error('nm shat prev', x); return r; } }; }
const nmShatLost = h => NMP.shat.get(h) || 0;
window.nmShatLost = nmShatLost;
/* Incoming Damage (Soulforger: Schaden/Treffer/Angriffe) ohne Schein-Treffer */
if(typeof sfThreatCalc === 'function'){ const _st = sfThreatCalc; sfThreatCalc = function(){ NMP.raw++; try { return _st.apply(this, arguments); } finally { NMP.raw--; } }; }
/* Anzeige: echter Schaden in Zahl und Tooltip, Schild zeigt den Block, der nach Shattering noch schuetzt */
{ const _ui = updateIncoming; updateIncoming = function(){
    const r = _ui.apply(this, arguments);
    try {
      if(PREVIEW || !nmOn()) return r;
      for(const h of heroList()){
        if(h.dead) continue; const box = h.el && h.el.querySelector('.hudstack > .incoming:not(.dmgprev)'); if(!box) continue;
        const n = incomingFor(h), lost = nmShatLost(h); if(!lost || !n) continue;
        const dmg = n - lost, kind = (box.className.match(/\b(safe|broken|hit)\b/) || [])[1], B = box.querySelectorAll('b');
        if(kind === 'safe' && B[0]) B[0].textContent = dmg;
        if(kind === 'broken' && B[0]) B[0].textContent = Math.max(0, +B[0].textContent - lost);
        let tip = (box.dataset.tip || '').replace(/^Incoming this round: \d+ damage/, `Incoming this round: ${dmg} damage`);
        tip = tip.replace(/(Incoming this round: \d+ damage)/, `$1 – Shattering destroys ${lost} of your Block first`).replace(' damage – Shattering destroys', ' damage. Shattering destroys');
        box.dataset.tip = tip.replace(/Block first – /, 'Block first, ').replace(/your Block absorbs (\d+)/, (m, x) => `the remaining ${Math.max(0, +x - lost)} Block absorbs`);
      }
    } catch(x){ console.error('nm shat ui', x); }
    return r; }; }
/* DoT-Vorschau der Helden: Searing/Lacerating legen am Rundenende noch Burn/Bleed nach (tickt vor dem naechsten Zug des Helden) */
const nmDotAdd = () => { const o = {burn:0, bleed:0}; try { if(!nmOn() || !S.enemies || S.phase !== 'hero') return o;
    for(const e of alive()){ if(nmHas(e, 'searing')) o.burn += e.nmV.searing || 0; if(nmHas(e, 'lacerating')) o.bleed += e.nmV.lacerating || 0; } } catch(x){} return o; };
{ const _dp = dotPreview; dotPreview = function(u, el){
    if(PREVIEW || !u || !u.hero || u.dead) return _dp.apply(this, arguments);
    const a = nmDotAdd(); if(!a.burn && !a.bleed) return _dp.apply(this, arguments);
    const st = u.status, hb = st.burn, hl = st.bleed;
    if(a.burn) st.burn = (hb || 0) + a.burn; if(a.bleed) st.bleed = (hl || 0) + a.bleed;
    try { return _dp.apply(this, arguments); }
    finally { if(hb === undefined) delete st.burn; else st.burn = hb; if(hl === undefined) delete st.bleed; else st.bleed = hl; } }; }
