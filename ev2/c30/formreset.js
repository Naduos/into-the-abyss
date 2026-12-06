/* ===== Formation nach dem Kampf zuruecksetzen (07.12., Nutzer) =====
   Jeder Held hat seinen festen Platz: Formationswechsel im Kampf (Grabber-Haul, Swap-Karten, Push/Pull von Gegnern) gelten nur fuer
   diesen Kampf. startFight merkt sich die Aufstellung (S.formFight, Teil von S: Koop-Schnappschuss/Speichern), victory stellt sie vor
   Belohnung/Karte wieder her. Nur wenn die Gruppe gleich geblieben ist (S.formation darf null-Plaetze enthalten, wird 1:1 zurueckgeschrieben). */
(() => {
{ const _sf = startFight; startFight = async function(){ try { S.formFight = {f:(S.formation || []).slice(), p:(S.party || []).join()}; } catch(x){} return _sf.apply(this, arguments); }; }
{ const _v = victory; victory = async function(){
    try { const F = S.formFight; if(!PREVIEW && F && Array.isArray(F.f) && F.p === (S.party || []).join() && F.f.join() !== (S.formation || []).join()){
        S.formation = F.f.slice(); try { arrangePlayerSide(); heroList().forEach(h => { const s = h.el && h.el.querySelector('.sprite'); if(s) s.style.translate = ''; }); } catch(x){} } } catch(x){ console.error('formreset', x); }
    if(!PREVIEW) S.formFight = null;
    return _v.apply(this, arguments); }; }
})();
