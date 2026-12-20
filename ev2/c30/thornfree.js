/* 20.12.: Thorns sind nie Unremovable (Nutzerwunsch). Gegner mit angeborenen Thorns (passive.thorns, z.B. Needle Cactus, Furious Blacksmith)
   zeigen sie ohne Schloss; Entfernen/Stehlen (plEnemyBuffs: Exorcism, Plunder, Sticky Fingers, Celestial ...) wandelt die Passiv-Dornen in Status-Dornen um,
   danach wirken sie wie jeder Buff (sinken, kommen nicht zurueck; Reflexion ueber den Status-Weg). Ausnahmen = echte Kernmechaniken: Thornwood, Cactus Warlord
   (elk), Bosse, Elites, Ommathra-Echos. Helden: schon immer ueber den Status (nur Power-Karten-Thorns bleiben nach der Power-Regel gesperrt). */
const TF_CORE = new Set(['thornwood', 'cactuswarlord']);
function tfFree(u, k){ return !!(u && !u.hero && k === 'thorns' && u.passive && u.passive.thorns > 0 && !u.boss && !u.elite && !u.echo && !TF_CORE.has(u.elk) && !(S.special && (S.special.boss || S.special.parts))); }
{ const _lk = isLockedBuff;
  isLockedBuff = function(u, k){ if(tfFree(u, k) && !(u.status && u.status.thorns) && !LOCKED_BUFFS.has('thorns') && !(STATUS.thorns && STATUS.thorns.locked)) return false; return _lk.apply(this, arguments); }; }
{ const _pe = plEnemyBuffs;
  plEnemyBuffs = function(e){
    if(tfFree(e, 'thorns')){
      if(!PREVIEW){ e.status = e.status || {}; e.status.thorns = (e.status.thorns || 0) + e.passive.thorns; e.passive.thorns = 0; try { updateUnit(e); } catch(x){} }
      else { const L = _pe(e); if(!L.includes('thorns')) L.push('thorns'); return L; }
    }
    return _pe.apply(this, arguments); }; }
{ const _sb = sbLocked;                                       // Tooltip-Schloss (statusbar.js) kennt die Passiv-Regel separat
  sbLocked = function(u, k){ if(tfFree(u, k) && !(u.status && u.status.thorns)) return false; return _sb.apply(this, arguments); }; }
