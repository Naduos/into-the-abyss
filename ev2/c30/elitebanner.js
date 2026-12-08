/* ===== ELITEBANNER (08.12.): Keine Banner bei Elite-Gegnern, nur Bosse behalten sie =====
   Nutzer: "Beim Conductor kommen 2 Banner nacheinander? Ich will bei Elitegegnern generell keine Banner. Nur bei Bossgegnern."
   Conductor: Event-Banner "The Conductor" (EV3_RESOLVE.tram) + Kampfstart-Banner "Elite: The Conductor" (startFight).
   Zentral in banner():
   1) Im laufenden Nicht-Boss-Kampf mit Spezialgegner (S.special, nicht boss): alle Banner aus, ausser Rundenbanner
      ("Your Turn"/"Enemy Turn") und Helden-Banner ("Knockout Punch!"). Betrifft "Elite: X", "Low Bridge!", "X transforms!", "X interrupts!".
   2) Event-Banner direkt vor einem Elite-Kampf (ELITE_PRE) ebenfalls aus; ein offenes Ergebnisfenster (gxEvUntil) wird weiter abgewartet.
   Info bleibt sichtbar: Low Bridge = Status "Low Bridge" auf den Helden + "Timetable"-Symbol und Absicht beim Conductor.
   Bosse (special.boss, gxBossIntro, Phasenwechsel) unveraendert. Nur Anzeige/Wartezeit, keine Zustandsaenderung -> koop-sicher. */
{ const _eb = banner;
  const ELITE_PRE = new Set(['The Conductor', 'The Bell Warden', 'Smash it!', 'The master of the house', 'The demon is angered!', 'The blacksmith is back!',
    'Ambush!', 'Collapse!', 'Haunted!', 'Rob the poachers', 'The poachers return!',
    'The Wolf Spirit', 'The Bear Spirit', 'The Falcon Spirit', 'The Serpent Spirit']);   // 08.12. Nutzer: auch Event-Kampf-Banner ohne Elite weg
  const KEEP = /^(Your Turn|Enemy Turn)$|Knockout Punch!$/;
  const inElite = () => { try { return (S.phase === 'fight' || S.phase === 'hero' || S.phase === 'enemy') && !!S.special && !S.special.boss && S.fightKind !== 'boss'; } catch(e){ return false; } };
  banner = async function(text){
    const t = String(text == null ? '' : text);
    if(PREVIEW || KEEP.test(t)) return _eb.apply(this, arguments);
    if(inElite()) return;
    if(ELITE_PRE.has(t)){
      try { if(!FASTFWD && typeof gxEvUntil !== 'undefined' && !(typeof gxOff === 'function' && gxOff())){
        const L = typeof gxEvLayer !== 'undefined' ? gxEvLayer : null, w = gxEvUntil - performance.now();
        if(L && L.isConnected && w > 0) await new Promise(r => setTimeout(r, Math.min(w, 6000))); } } catch(x){}
      return; }
    return _eb.apply(this, arguments); }; }
