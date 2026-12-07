/* === ERSTER GEGNERZUG: normale Gegner (kein Elite/Boss) wählen mit 60 % eine klassentypische Aktion aus ihrem EIGENEN Pool (e.moves), sonst wie bisher === */
const OPEN_CHANCE = 0.6;
const OPEN_DEB = ['poison','burn','weak','vulnerable','brittle','hex','ice','mark','drained','dream','owed'];
const OPEN_BUF = ['block','blockAllies','protect','strength','rallyStr','bulwark','aegis','healSelf'];
const OPEN_TYPE = {
  tank:     m => !m.dmg && (m.blockAllies || m.protect || m.taunt || m.block),
  summoner: m => !!m.summon,
  assassin: m => m.atk === 'back',
  berserker:m => m.atk === 'front',
  mage:     m => ['aoe', 'splash'].includes(m.atk),
  warlock:  m => OPEN_DEB.some(k => m[k]),
  archer:   m => m.atk === 'pierce',
  healer:   m => !!(m.healLow || m.healAllies || m.cleanse || m.cleanseHalf),   // moveOK lässt sie nur zu, wenn ein Verbündeter verletzt/verflucht ist
};
function openCands(e){
  const ok = (e.moves || []).filter(m => moveOK(e, m)), f = OPEN_TYPE[e.ecls];
  if(!f) return [];
  let c = ok.filter(f);
  if(e.ecls === 'summoner' && !c.length) c = ok.filter(m => !m.dmg && (OPEN_BUF.some(k => m[k]) || OPEN_DEB.some(k => m[k])));   // kein Platz/Beschwören nicht möglich: Buff oder Debuff
  if(e.ecls === 'healer' && !c.length) c = ok.filter(m => !m.dmg && OPEN_BUF.some(k => m[k]));                                 // bei vollen HP: Buffs/Schilde
  if(e.ecls === 'healer' && !c.length) c = ok.filter(m => m.dmg);                                                              // sonst Angriff
  return c;
}
{ const _ri0 = rollIntent;
  rollIntent = function(e){
    let saved = null;
    try {
      if(e && !e.boss && !e.elite && !e.turn && S.round === 0 && e.moves && e.moves.length && e.ai === moveAI && OPEN_TYPE[e.ecls]){
        const r = rng();
        if(r < (hardOn() ? 1 : OPEN_CHANCE)){ const c = openCands(e); if(c.length){ saved = e.moves; e.moves = c; e._openFirst = true; } }
      }
    } catch(x){}
    try { return _ri0.apply(this, arguments); } finally { if(saved) e.moves = saved; }
  };
}
