/* ===== 22.12.: Heldenvorschau rechnet Burn/Bleed mit, die Gegner in ihrem kommenden Zug erst noch auftragen (tickt zum naechsten Heldenzug) =====
   Wie enemyAction/Hard Mode/Endboss: Angriffe tragen nur bei Treffer auf (Ausweichen, Fallen und Umlenken stecken in den Vorschau-Treffern je Gegner), "sun" und Endboss nur bei HP-Verlust bzw. Treffer,
   pbleed/hpHit je Treffer. "Prevented" (dbBlock) verbraucht der Reihe nach. Kein rng, keine Zustandsaenderung (intentDone nur kurz umgeschaltet). Searing/Lacerating kommen weiter aus nm_prev/prevfix. */
const DPV_ORDER = ['poison', 'burn', 'brittle', 'weak', 'vulnerable'];
const dpvHas = e => { const it = e.intent || {}, H = e.hpHit || {}; return !!(it.burn || it.bleed || it.pbleed || it.omBleed || it.elx === 'meltdown' || H.burn || H.bleed); };
function dotIncoming(h){
  const o = {burn:0, bleed:0};
  try {
    if(PREVIEW || S.phase !== 'hero' || !h || !h.hero || h.dead) return o;
    const A = alive(), act = e => !(e.frozen || e.mindStun || e.intentDone || !e.intent || (e.intent.needsAegis && !e.status.aegis)); if(!A.some(e => act(e) && dpvHas(e))) return o;
    let ward = h.status.dbBlock || 0, blk = h.block || 0;
    const put = (k, n) => { if(!(n > 0)) return; if(ward > 0 && M2_DEBUFF_KEYS.includes(k)){ ward--; return; } if(k in o) o[k] += n; };
    const hold = A.map(e => e.intentDone), keep = {_incRaw:h._incRaw, _incHits:h._incHits, _incVent:h._incVent, _incRock:h._incRock}; let segs;
    try { A.forEach(e => { e.intentDone = true; }); incomingFor(h); let len = (h._incHits || []).length; for(const v of (h._incHits || [])) blk -= Math.min(blk, v);
      segs = A.map((e, k) => { if(!act({...e, intentDone:hold[k]})) return []; e.intentDone = hold[k]; incomingFor(h); const H = h._incHits || [], r = H.slice(len); len = H.length; return r; });
    } finally { A.forEach((e, k) => { e.intentDone = hold[k]; }); for(const k in keep) if(keep[k] === undefined) delete h[k]; else h[k] = keep[k]; }
    A.forEach((e, k) => { if(!act(e)) return; const it = e.intent, H = segs[k], hard = hardOn(); let lost = 0;
      for(const v of H){ const a = Math.min(blk, v); blk -= a; lost += v - a;
        if(hard){ put('bleed', it.pbleed); if(it.ppoison) put('poison', it.ppoison); if(e.hpHit) for(const q in e.hpHit) put(q, e.hpHit[q] + (['poison', 'burn', 'bleed'].includes(q) ? enemyDotBonus() : 0)); } }
      const hit = it.dmg ? H.length > 0 : atkTargets(e, it).some(x => x[0] === h);
      if(hit) for(const q of DPV_ORDER) if(it[q] && !(q === 'burn' && it.sun && !lost)) put(q, it[q]);
      if(hit && hard && it.bleed && (!it.dmg || H.some(v => v > 0))) put('bleed', it.bleed);
      if(it.elx === 'meltdown') put('burn', 2 + enemyDotBonus());
      if(it.omBleed && H.some(v => v > 0)) put('bleed', it.omBleed);
    });
  } catch(x){ console.error('dot incoming', x); }
  return o;
}
function dpvWith(u, f){ const a = dotIncoming(u); if(!a.burn && !a.bleed) return f(); const st = u.status, b0 = st.burn, l0 = st.bleed;
  if(a.burn) st.burn = (b0 || 0) + a.burn; if(a.bleed) st.bleed = (l0 || 0) + a.bleed;
  try { return f(); } finally { if(b0 === undefined) delete st.burn; else st.burn = b0; if(l0 === undefined) delete st.bleed; else st.bleed = l0; } }
{ const _id = incDotDmg; incDotDmg = function(h){ return dpvWith(h, () => _id.call(this, h)); }; }
{ const _dp = dotPreview; dotPreview = function(u, el){ return PREVIEW || !u || !u.hero || u.dead ? _dp.apply(this, arguments) : dpvWith(u, () => _dp.call(this, u, el)); }; }
/* Anzeige: hinter dem Angriffsschaden steht klein, was Burn/Bleed danach zum Start des naechsten Zuges machen */
{ const _ui = updateIncoming; updateIncoming = function(){ const r = _ui.apply(this, arguments);
    try { if(!PREVIEW) for(const h of heroList()){ if(h.dead || !h.el) continue; const box = h.el.querySelector('.hudstack > .incoming:not(.dmgprev)'); if(!box) continue;
      box.querySelectorAll('.idot').forEach(x => x.remove()); const n = S.phase === 'hero' && alive().length ? incDotDmg(h) : 0; if(!n) continue;
      const st = h.status, a = dotIncoming(h), nm = nmDotAdd(), B = (st.burn || 0) + a.burn + nm.burn, L = (st.bleed || 0) + a.bleed + nm.bleed;
      if(!/\b(safe|broken|hit)\b/.test(box.className)){ box.className = 'incoming hit'; box.dataset.tip = `No attack incoming, but ${n} damage from ${[B ? 'Burn' : '', L ? 'Bleed' : ''].filter(Boolean).join(' and ')} at the start of your next turn.`; }
      const s = document.createElement('span'); s.className = 'idot'; s.innerHTML = `${B ? SVG.burnIcon : ''}${L ? SVG.bleedIcon : ''}<b>${n}</b>`; box.insertBefore(s, box.querySelector(':scope > .dpk')); }
    } catch(x){ console.error('dot incoming ui', x); }
    return r; }; }
{ const st = document.createElement('style'); st.textContent = `
.incoming .idot,.incoming.broken .idot{display:inline-flex;align-items:center;gap:2px;color:#ffb070}
.incoming .idot svg{width:14px;height:14px}
.incoming :is(b,span)+.idot{margin-left:4px;padding-left:6px;border-left:1px solid #5a3a5a}`; document.head.appendChild(st); }
