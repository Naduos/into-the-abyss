Regressionstests 06.12. (Koop-Pause/Join-Fallback, Elites/Bosse Intent == Wirkung). jsdom, je 1 Prozess, unter Last ca. 2 min je Lauf.
  node fight.js GAME.html elite scarabqueen 2 2 s_scarab.js    -> shown == hit (Rally-Strength im Intent)
  node fight.js GAME.html elite bramblegolem 2 1 s_golem.js    -> Gripped-Tooltip-Zahl == firstHit
  node fight.js GAME.html elite vampirelord 2 1 s_vamp2.js     -> beide Ziele 14 (Vampir stirbt an Thorns mitten im Schwung)
  node fight.js GAME.html boss vaelor 2 1 s_vael.js            -> Pierce-Ziel 2 = Haelfte des Intents, obwohl Thorns eine Schicht bricht
  node fight.js GAME.html elite phantomduel 2 1 s_phan.js      -> kein 4er-Konter auf den Thorns-Helden, Konter bei Helden-Treffer bleibt
  node coop.js GAME.html 7 0 out.json                          -> 6 Checks (Menue offen nach Invite, needfull ohne Protokoll, Zeitlimit/Retry)
Immer auf privater Kopie der gebauten HTML.
