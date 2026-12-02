/* ===== Brawler: Come At Me (02.12.) – Umbau =====
   Vorher identisch mit Safety Net (2 Guard je Zug). Neu: Power, Kampfdauer. Jedes Mal, wenn ein Gegner den Helden angreift
   (eine Angriffsaktion, Mehrfachtreffer zählen einmal; Taunt-Zusatzangriff ist ein eigener Angriff), bekommt dieser Gegner Vulnerable.
   Status comeAtMe = Zahl-Buff, die Zahl ist die Vulnerable-Menge pro Angriff (Kopien addieren sich, Foil 2 pro Kopie).
   Auslösung in plOnHit (vor Thorns, damit Dornenschaden schon verstärkt ist) und in m2Retaliate (Taunt-Zusatzangriff); Doppelzählung
   je Gegner-Angriff und Held über e._camSeen verhindert, das vor/nach enemyAction und tauntStrike geleert wird. */
SVG.comeAtMeIcon = '<svg width="22" height="22" viewBox="0 0 40 40"><circle cx="20" cy="20" r="17" fill="#3a1414" stroke="#0a0614" stroke-width="2"/><path d="M12 33 V21 Q12 18 15 18 V11 Q15 8 18 8 Q21 8 21 11 V17 Q24 15 26 17 Q29 19 28 23 L27 31 Q26 34 22 34 H15 Q12 34 12 33Z" fill="#f0b888" stroke="#0a0614" stroke-width="1.8" stroke-linejoin="round"/><path d="M15.5 12 V16 M18 17 V13" stroke="#fff3dc" stroke-width="1.2" stroke-linecap="round"/><path d="M29 8 L33 12 M33 7 L35 14 M26 6 L27 11" stroke="#ff5a4a" stroke-width="2.2" stroke-linecap="round"/></svg>';
GLOSS_STATUS.push(['comeAtMeIcon', 'Come At Me (Buff)', 'Until the end of the fight: whenever an enemy attacks the hero, that enemy gains Vulnerable. Playing it again adds to it.']);
STATUS.comeAtMe = {icon:'comeAtMeIcon', tip:n => `Come At Me (buff): whenever an enemy attacks the hero, that enemy gains ${n} Vulnerable. Multi-hit attacks count once. Playing it again adds to it.`};
STATUS_LABEL.comeAtMe = 'Come At Me';
try { KW_SCAN = null; } catch(e){}
Object.assign(CARDS.comeatme, {cost:3, type:'buff', buff:{key:'comeAtMe', n:1}, buffText:'Whenever an enemy attacks the hero, that enemy gains 1 Vulnerable.', up:{cost:-1}, upText:'−1 cost'});
delete CARDS.comeatme.buffTextUp;
function camHit(h, e){
  try {
    if(PREVIEW || !h || !e || e.dead || e.hero || h.dead || !h.status || !(h.status.comeAtMe > 0)) return;
    const seen = e._camSeen || (e._camSeen = new Set()); if(seen.has(h.id)) return; seen.add(h.id);
    applyStatus(e, 'vulnerable', h.status.comeAtMe); e._camGain = (e._camGain || 0) + h.status.comeAtMe;
  } catch(x){}
}
{ const _oh = plOnHit; plOnHit = function(h, dealt, b0, e){ camHit(h, e); return _oh.apply(this, arguments); }; }
{ const _mr = m2Retaliate; m2Retaliate = function(h, e){ camHit(h, e); return _mr.apply(this, arguments); }; }
{ const _ea = enemyAction; enemyAction = async function(e){ if(e) e._camSeen = null; try { return await _ea.apply(this, arguments); } finally { if(e) e._camSeen = null; } }; }
{ const _ts = tauntStrike; tauntStrike = async function(e){ if(e) e._camSeen = null; try { return await _ts.apply(this, arguments); } finally { if(e) e._camSeen = null; } }; }
/* Gegner senken Vulnerable direkt nach der eigenen Aktion um 1 (enemyTurn). Damit Come At Me nicht sofort verpufft, wird dieser eine
   Abzug einmal ausgeglichen: die angezeigte Zahl gilt dann ab dem nächsten Heldenzug (wie bei Vulnerable durch Heldenkarten). */
{ const _eact = enemyAct; enemyAct = async function(e){ if(e) e._camGain = 0;
    try { return await _eact.apply(this, arguments); }
    finally { if(e && e._camGain > 0){ e._camGain = 0; if(!e.dead && e.status.vulnerable){ e.status.vulnerable += 1; if(!PREVIEW) updateUnit(e); } } } }; }
