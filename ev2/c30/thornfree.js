/* 20.12.: Thorns sind nie Unremovable (Nutzerwunsch; Bosse/Elites mit Thorns als Kernmechanik und Power-Thorns bleiben gesperrt, Echos frei). Gegner mit angeborenen Thorns (passive.thorns)
   zeigen sie ohne Schloss; Entfernen/Stehlen (plEnemyBuffs: Exorcism, Plunder, Sticky Fingers, Celestial ...) wandelt die Passiv-Dornen in Status-Dornen um (e.tfMat),
   danach wirken sie wie jeder Buff. Thornwood/Cactus Warlord rechnen ihre Zaehler (Ring, Wachstum, Abwurf) danach auf dem Status weiter (tfTh/tfSetTh/tfSyncTw).
   Ommathra-Echo: passive.thorns ist ein Spiegel des Status (Getter). Power-Thorns (u.pw) bleiben gesperrt (Power-Regel). */
const tfTh = e => e ? (e.tfMat ? (e.status.thorns | 0) : ((e.passive && e.passive.thorns) | 0)) : 0;
function tfSetTh(e, v){ if(e.tfMat){ if(v > 0) e.status.thorns = v; else delete e.status.thorns; } else e.passive.thorns = v; }
function tfSyncTw(e, want){                                  // Thornwood: Thorns = 3 + Ringe; nach Materialisierung nur die Aenderung auf den Status buchen
  if(!e.tfMat){ e.passive.thorns = want; e.tfLast = want; return; }
  const d = want - (e.tfLast == null ? want : e.tfLast); e.tfLast = want;
  if(d){ const n = Math.max(0, (e.status.thorns | 0) + d); if(n > 0) e.status.thorns = n; else delete e.status.thorns; } }
const TF_CORE = new Set(['thornwood', 'cactuswarlord']);
/* Kernmechanik (Nutzer 20.12.): Thorns von Bossen/Elites bleiben Unremovable; frei sind nur normale Gegner. Echos: Thorns sind gespiegelte Helden-Stapel, kein fester Mechanikwert -> frei. */
function tfCore(u){ return !!(u && !u.hero && !u.echo && (u.boss || u.elite || TF_CORE.has(u.elk) || (S.special && (S.special.boss || S.special.parts)))); }
function tfFree(u, k){ return !!(u && !u.hero && k === 'thorns' && !u.echo && !u.tfMat && !tfCore(u) && u.passive && u.passive.thorns > 0); }
function tfEchoMirror(e){ try { e.passive = e.passive || {}; Object.defineProperty(e.passive, 'thorns', {get:() => (e.status && e.status.thorns) | 0, set:() => {}, enumerable:true, configurable:true}); } catch(x){} }
{ const _lk = isLockedBuff;
  isLockedBuff = function(u, k){ if(tfFree(u, k)) return false; return _lk.apply(this, arguments); }; }
{ const _sb = sbLocked;
  sbLocked = function(u, k){ if(tfFree(u, k)) return false; return _sb.apply(this, arguments); }; }
{ const _pe = plEnemyBuffs;
  plEnemyBuffs = function(e){
    if(e && e.echo && !e.hero) tfEchoMirror(e);
    else if(tfFree(e, 'thorns')){
      if(!PREVIEW){ e.status = e.status || {}; e.tfLast = e.elk === 'thornwood' ? e.passive.thorns : e.tfLast; e.status.thorns = (e.status.thorns || 0) + e.passive.thorns; e.passive.thorns = 0; e.tfMat = 1; try { updateUnit(e); } catch(x){} }
      else { const L = _pe(e); if(!L.includes('thorns')) L.push('thorns'); return L; }
    }
    return _pe.apply(this, arguments); }; }
