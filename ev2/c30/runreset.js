/* 08.12.: Run-Zustaende beim neuen Run zuruecksetzen. Diese Felder auf S wurden von startRun nicht geleert und hingen in den naechsten Run hinein
   (Spirit-Hunt-Totems, Crimson Embrace, Hydrated, Marked by the Forest, Stag's Blessing, Kristallgolem, Djinn-Wuensche/-Preise, Scout/Karte,
   Karawane (Hired Blades), Abyss-Curse-Merker, Ember-Forge-Upgrades, Imprint-Sperre je Kampf). Laeuft in startRun (auch beim Koop-Gast, da per dispatch),
   VOR allen inneren Fassungen; Spielstaende stellen S vollstaendig wieder her und sind davon nicht betroffen. */
const RUN_RESET_KEYS = ['totems', 'embraced', 'hydrated', 'hydraNow', 'markedForest', 'stagBlessing', 'allyGolem',
  'bossHp', 'swift', 'swiftVuln', 'protect', 'djinnFire', 'scoutLeft', 'scoutElite', 'mapThree', 'forcedElite', 'hiredBlades',
  'dmCurse', 'efUp', 'efUpUse', 'efPreyN', 'c30Perm',
  /* 22.12.: Anchor of Will (einmal pro Run), Faehrmann-Muenze, erzwungene Karte und Kampfreste eines mitten im Kampf beendeten Runs */
  'onceFound', 'ferry', 'mapForced', 'citAid', 'restless', 'shiftCount', 'pendingFx', 'c3life', 'c3sealed', 'c3grove', 'piShare', 'dmParty', 'rb', 'rbImp', 'teamEnding'];
/* 08.12.: S.round blieb vom letzten Kampf des vorigen Runs stehen; steckt im Koop-Pruefwert (stateStr) -> Host nach einem Solo-Run
   ohne Neuladen meldete bei Aktion 1 (Run-Start) einen Desync ("A sync problem was recorded"), Gaeste luden den Run neu. */
function runResetState(){ for(const k of RUN_RESET_KEYS) delete S[k]; S.round = 0; }
{ const _sr = startRun; startRun = function(){ runResetState(); return _sr.apply(this, arguments); }; }
/* 08.12.: Upgrade-Vorschau nie gestapelt: neue Vorschau ersetzt eine offene (sonst blieben Karten-Knoten + Escape-Listener liegen, z. B. wenn
   das Event/der Bildschirm unter der offenen Vorschau endet); beim Run-Wechsel offene Vorschau entfernen. */
{ const _sup = showUpgradePreview; showUpgradePreview = function(){ document.querySelectorAll('#upPreview').forEach(b => b.remove()); return _sup.apply(this, arguments); }; }
{ const _rr = resetRunState; resetRunState = function(){ document.querySelectorAll('#upPreview').forEach(b => b.remove()); return _rr.apply(this, arguments); }; }
