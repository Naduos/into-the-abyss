/* === 01.12.: Knockout – Counter Punch in der Schadensvorschau (finaler Schaden mit allen Buffs) === */
let C3_PV_PUNCHED = null;                                               // Gegner-IDs, die der Counter Punch in der Vorschau trifft
const koWillPunch = k => k && !k.dead && k.spec === 'knockout' && (k.status.fury || 0) >= FURY_NEED && (k.koDelayR == null || S.round >= k.koDelayR + 1);
/* Ziehen einer Karte: nach der Karte feuert in der Vorschau auch der Counter Punch (er käme spätestens am Zugende) */
{ const _pc = playCard; let depth = 0; playCard = async function(){
    if(!PREVIEW) return _pc.apply(this, arguments);
    depth++; let r;
    try { r = await _pc.apply(this, arguments); } finally { depth--; }
    if(depth === 0 && inCombat() && alive().length){
      const KO = living().filter(koWillPunch);
      if(KO.length){ const hp0 = new Map(S.enemies.map(e => [e.id, e.hp])); S._koEnd = true;
        try { for(const k of KO) await checkPunchInner(k); } catch(e){ console.warn('punch preview', e); } finally { S._koEnd = false; }
        C3_PV_PUNCHED = C3_PV_PUNCHED || new Set(); for(const e of S.enemies) if(e.hp < hp0.get(e.id)) C3_PV_PUNCHED.add(e.id); }
    }
    return r; }; }
{ const _dps = dmgPreviewStart; dmgPreviewStart = async function(){
    C3_PV_PUNCHED = null; c3PunchIdleClear();
    const r = await _dps.apply(this, arguments);
    try { if(C3_PV_PUNCHED && DRAG.active) for(const e of alive()) if(C3_PV_PUNCHED.has(e.id) && e.el){ const el = e.el.querySelector('.dmgprev'); if(el && !el.querySelector('.c3fist')){ el.insertAdjacentHTML('afterbegin', `<span class="c3fist">${C3_FIST}</span>`); el.dataset.tip = (el.dataset.tip ? el.dataset.tip + ' · ' : '') + 'includes your Counter Punch (all buffs)'; } } } catch(e){}
    return r; }; }
const C3_FIST = '<svg viewBox="0 0 24 24" width="15" height="15"><path d="M5 11 Q5 7 8 7 L8 6 Q8 4 10 4 Q12 4 12 6 Q12 4 14 4 Q16 4 16 6 Q16 5 18 5 Q20 5 20 8 L20 14 Q20 20 14 20 L10 20 Q5 20 5 15Z" fill="#ff6a3a" stroke="#3a0a04" stroke-width="1.6"/><path d="M8 7 V10 M12 6 V10 M16 6 V10" stroke="#3a0a04" stroke-width="1.2"/><path d="M5 12 Q8 11 10 13" stroke="#3a0a04" stroke-width="1.2" fill="none"/></svg>';
/* Ruhezustand: steht der Counter Punch an (Fury ≥ 10), zeigt das Ziel dauerhaft seinen finalen Schaden */
async function c3SimPunch(){
  if(qRunning || PREVIEW) return null;
  const real = {...S}, savedSeed = _seed, savedUid = uid, sfx = AUDIO.sfx, out = {};
  const snap = pvClone(real, new Map());
  PREVIEW = true; AUDIO.sfx = () => {};
  try {
    for(const k of Object.keys(S)) delete S[k];
    Object.assign(S, snap);
    const before = new Map(S.enemies.map(e => [e.id, e.hp]));
    S._koEnd = true;
    for(const k of living().filter(koWillPunch)) await checkPunchInner(k);
    for(const e of S.enemies){ const b = before.get(e.id); if(b != null && e.hp < b) out[e.id] = {hp:b - Math.max(0, e.hp), dead:!!e.dead || e.hp <= 0}; }
  } catch(err){ console.warn('punch preview', err); }
  finally {
    for(const k of Object.keys(S)) delete S[k];
    Object.assign(S, real);
    _seed = savedSeed; uid = savedUid; AUDIO.sfx = sfx; PREVIEW = false;
  }
  return out;
}
function c3PunchIdleClear(){ document.querySelectorAll('.c3punchpv').forEach(x => x.remove()); }
let c3PunchTok = 0, c3PunchTimer = null, c3PunchKey = '';
function c3PunchIdle(){
  if(c3PunchTimer) return;
  c3PunchTimer = setTimeout(async () => { c3PunchTimer = null;
    try {
      const ok = inCombat() && S.phase === 'hero' && !(DRAG && DRAG.active) && !qRunning && living().some(koWillPunch);
      if(!ok){ c3PunchIdleClear(); c3PunchKey = ''; return; }
      const key = JSON.stringify([S.round, living().map(k => [k.id, k.status.fury, k.status.power, k.status.strength, k.status.combo, k.status.reach, k.koTimes, k.maxHp, k.status.weak]), alive().map(e => [e.id, e.hp, e.block, e.status.mark, e.status.vulnerable])]);
      if(key === c3PunchKey && document.querySelector('.c3punchpv')) return;
      const tok = ++c3PunchTok; const r = await c3SimPunch(); if(tok !== c3PunchTok || !r) return;
      c3PunchIdleClear(); c3PunchKey = key;
      if(DRAG && DRAG.active) return;
      for(const e of alive()){ const x = r[e.id]; if(!x || !e.el) continue;
        const el = document.createElement('div'); el.className = 'incoming c3punchpv hit' + (x.dead ? ' lethal' : '');
        el.innerHTML = `<span class="c3fist">${C3_FIST}</span><b>${x.hp}</b>${x.dead ? `<i class="dpk">${INC_ICON.skull}</i>` : ''}`;
        el.dataset.tip = `Counter Punch (fires at the end of your turn): ${x.hp} damage with all current buffs${x.dead ? ' – lethal' : ''}`;
        e.el.appendChild(el); }
    } catch(err){ console.warn(err); }
  }, 180);
}
{ const _ru = refreshUI; refreshUI = function(){ const r = _ru.apply(this, arguments); if(!PREVIEW){ try { c3PunchIdle(); } catch(e){} } return r; }; }
{ const _dc = dmgPreviewClear; dmgPreviewClear = function(){ const r = _dc.apply(this, arguments); if(!PREVIEW) setTimeout(() => { try { c3PunchIdle(); } catch(e){} }, 0); return r; }; }
