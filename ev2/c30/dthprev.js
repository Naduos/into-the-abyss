/* 12.12. (Nutzer-Bug: Totenkopf ueber dem Nightblade, er hat aber ueberlebt): Todesvorschau gegen den echten Gegnerzug abgeglichen.
   Harness /tmp/dpv (sc.js gezielte Faelle, h.js Zufallskaempfe). Nur Anzeige/Vorschau, keine Zustandsaenderung (Probelauf auf Kopie wie cvRunAll).
   1) Gegner, die vor ihrem Angriff sicher ausfallen, zaehlen nicht: Tod durch eigenes Burn-/DoT-Tick zu Beginn ihres Zuges,
      Gearwork-Zwilling "Recalibrating" (Partner eingefroren/korrumpiert -> twinSync laesst den anderen aussetzen).
   2) Sichere Heilung vor den Treffern: faelliger Knockout Punch am Zugende (+1 Max HP/HP + Mindestheilung aus dem Fury-Tooltip),
      Zugende-Heilung (Regrowth, Heart of the Forest, White Hart, Web of Life) per Probelauf von m2TeamTurnEnd.
   3) Totenkopf auch bei voll geblockten Treffern, wenn Gift (ignoriert Block) toetet; Totenkopf weg, wenn die Heilung rettet. */
{
  const dpDotKills = e => {                       // wie enemyTurn: Burn-Tick, dann m2EnemyTick (m2dot), jeweils ueber loseHP (Ironless, Intangible, Vulnerable, Aegis)
    if(!e || e.boss || !(e.hp > 0)) return false;
    const st = e.status || {}; let ag = st.aegis || 0, hp = e.hp;
    const lh = v => { v = typeof krDrIn === 'function' ? krDrIn(e, v) : v; if(!(v > 0)) return 0; if(st.intangible) v = Math.min(v, 1); if(st.vulnerable) v = Math.round(v * VULN_MULT); const a = Math.min(ag, v); ag -= a; return v - a; };
    if(st.burn){ hp -= lh(m2BurnTick(e)); if(hp <= 0) return true; }
    const dot = (e.m2dot || []).reduce((a, q) => a + (q.n || 0), 0); if(dot > 0){ hp -= lh(dot); if(hp <= 0) return true; }
    return false; };
  const dpTwinSkip = e => {                        // twinSync: ist ein Zwilling eingefroren/korrumpiert, setzt der andere aus (Recalibrating)
    if(!e || (e.elk !== 'tick' && e.elk !== 'tock')) return false;
    if(e.elv && e.elv.recal) return true;
    const T = (S.enemies || []).filter(o => (o.elk === 'tick' || o.elk === 'tock') && !o.dead);
    return T.length >= 2 && !(e.frozen || e.mindStun) && T.some(o => o.frozen || o.mindStun); };
  window.dpSkipEnemies = () => { try { return alive().filter(e => e.intent && !e.intentDone && !e.frozen && !e.mindStun && (dpDotKills(e) || dpTwinSkip(e))); } catch(x){ return []; } };
  { const _inc = incomingFor; incomingFor = function(h){
      if(!h || h.dead || S.phase !== 'hero' || !alive().length) return _inc.apply(this, arguments);
      const skip = dpSkipEnemies(); if(!skip.length) return _inc.apply(this, arguments);
      const hold = skip.map(e => [e, e.intentDone]); skip.forEach(e => { e.intentDone = true; });
      try { return _inc.apply(this, arguments); } finally { hold.forEach(([e, v]) => { e.intentDone = v; }); } }; }

  /* faelliger Knockout Punch am Zugende (enemyTurn-Huelle aus ko.js): gleiche Verzoegerungsregeln wie checkPunchInner mit S._koEnd */
  const dpKoFires = h => {
    if(!h || h.dead || h.spec !== 'knockout' || (h.status.fury || 0) < FURY_NEED || !alive().length) return false;
    try { if(typeof punchCardOf === 'function' && !punchCardOf(h)) return false; } catch(x){}
    if(h.koDelayArm || (typeof koDelayAtOk === 'function' && !koDelayAtOk(h))) return false; let r = h.koDelayR; if(h.koOver && !h.koOverD) r = S.round;
    return r == null || S.round >= r + 1; };
  const dpKoHeal = h => {                          // sicher: +1 Max HP/HP; dazu die Mindestheilung aus dem Fury-Tooltip ("Heals <b>lo–hi HP</b>")
    if(!dpKoFires(h)) return 0;
    let lo = 0; try { const m = /Heals <b>(\d+)/.exec(furyTipHTML(h) || ''); if(m) lo = +m[1]; } catch(x){}
    return 1 + lo; };
  /* Zugende-Heilung: m2TeamTurnEnd (synchroner Teil) auf einer Kopie, nach dem Gift-Tick wie in enemyTurn */
  const dpTeNeeded = () => living().some(u => u.status.heartForest || u.status.whiteHart || u.status.webLife || (u.m2later || []).some(q => q.at <= S.round));
  let dpTeCache = null;
  const dpTeHeal = () => {
    if(!dpTeNeeded()) return {};
    const key = JSON.stringify([S.round, heroList().map(u => [u.id, u.hp, u.maxHp, u.dead, u.status.poison || 0, u.status.heartForest || 0, u.status.whiteHart || 0, u.status.webLife || 0, (u.m2later || []).length]), alive().map(e => e.status.poison || 0)]);
    if(dpTeCache && dpTeCache.key === key) return dpTeCache.v;
    const real = {...S}, sSeed = _seed, sUid = uid, sfx = AUDIO.sfx, out = {};
    const snap = pvClone({...real, history:[]}, new Map());
    PREVIEW = true; AUDIO.sfx = () => {};
    try {
      for(const k of Object.keys(S)) delete S[k];
      Object.assign(S, snap);
      for(const u of living()) if(u.status.poison) loseHP(u, u.spec === 'deathbringer' ? Math.ceil(u.status.poison / 2) : u.status.poison, 'poison-f');
      const hp1 = new Map(heroList().map(u => [u.id, u.hp]));
      const p = m2TeamTurnEnd(); if(p && p.catch) p.catch(() => {});
      for(const u of heroList()){ const d = u.hp - (hp1.get(u.id) || 0); if(!u.dead && d > 0) out[u.id] = d; }
    } catch(x){ console.warn('dpTeHeal', x); }
    finally {
      for(const k of Object.keys(S)) delete S[k];
      Object.assign(S, real);
      _seed = sSeed; uid = sUid; AUDIO.sfx = sfx; PREVIEW = false;
    }
    dpTeCache = {key, v:out}; return out; };
  /* Tod vorhersagen: KO-Heilung -> Gift -> Zugende-Heilung -> Treffer (incLethal inkl. Vents/Rockslide/Safeguard-Huellen) */
  window.dpLethal = (h, blk, te) => {
    const kh = dpKoHeal(h), pre = (te || {})[h.id] || 0;
    if(!kh && !pre) return {lethal:incLethal(h, blk), heal:0};
    const pois = h.status.intangible ? Math.min(1, h.status.poison || 0) : (h.status.poison || 0);
    let hp = h.hp + kh; if(hp - pois <= 0) return {lethal:true, heal:kh + pre};
    hp = Math.min(h.maxHp + (kh ? 1 : 0), hp - pois + pre);
    const save = h.hp, mx = h.maxHp; h.hp = hp + pois; if(kh) h.maxHp = mx + 1;
    try { return {lethal:incLethal(h, blk), heal:hp + pois - save}; } finally { h.hp = save; h.maxHp = mx; } };
  const KILL_TXT = ' This would kill the hero!';
  { const _ui = updateIncoming; updateIncoming = function(){
      const r = _ui.apply(this, arguments);
      try { if(PREVIEW || !inCombat() || S.phase !== 'hero') return r;
        const te = dpTeHeal();
        for(const h of [...heroList(), ...(typeof allyGolem === 'function' && allyGolem() ? [allyGolem()] : [])]){
          if(h.dead) continue;
          const box = h.el && h.el.querySelector('.hudstack > .incoming:not(.dmgprev)'); if(!box) continue;
          const n = incomingFor(h); if(!n) continue;
          const blk0 = (h.block || 0) + (typeof incHeartBlk === 'function' ? incHeartBlk() : 0);
          const blk = typeof incBlkEff === 'function' ? incBlkEff(h, blk0, Math.max(0, n - (h._incVent || 0) - (h._incRock || 0))) : blk0;
          const q = dpLethal(h, blk, te), sk = box.querySelector('.dpk');
          let tip = (box.dataset.tip || '').replace(KILL_TXT, '').replace(/ Heals \d+ HP before the enemies act\./, '').replace(' Poison ignores Block.', '');
          if(q.heal > 0) tip += ` Heals ${q.heal} HP before the enemies act.`;
          if(q.lethal && !sk){ (box.querySelector('.ir') || box).insertAdjacentHTML('beforeend', `<i class="dpk">${INC_ICON.skull}</i>`);
            if(/safe/.test(box.className) && (h.status.poison || 0) > 0) tip += ' Poison ignores Block.'; }
          if(!q.lethal && sk) sk.remove();
          if(q.lethal) tip += KILL_TXT;
          box.dataset.tip = tip;
        } } catch(x){ console.warn('dpUpdateIncoming', x); }
      return r; }; }
}
