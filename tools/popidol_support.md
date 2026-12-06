# Pop Idol – 14 neue Support-Karten (zeitlich begrenzte Spotlights)

Subklasse aller Karten: **Pop Idol** (Singer, intern `popidol`). Entwurf, nichts eingebaut.
Bilder mit echtem Renderer (`makeCard`, Build vom 06.12. 13:30):
`/tmp/idolsup/cards_normal.png`, `/tmp/idolsup/cards_upgrade.png`, zusätzlich `/tmp/idolsup/cards_foil.png`, `/tmp/idolsup/cards_foilup.png`.
Kartenbilder (SVG, 54×54): `tools/popidol_support_arts.py` (Keys `pi_*` sind nur Vorschau-Keys, beim Einbau auf `sg…` umbenennen). Render-Skript: `/tmp/idolsup/render.py`.

## Grundmechanik: Timed Spotlight (neu, nötig)

Bisher gibt es nur **ein** dauerhaftes Spotlight (2 mit Prismatic Stage), das verschoben wird. Neu kommen **zeitlich begrenzte Spotlights** dazu:

- Status `sgSpotT` auf einem Helden, **Zahl = verbleibende Runden** (Regel 12/11: Statussymbol, kein Schwebetext). Symbol = vorhandenes `sgSpotIcon` mit Zahl. Kein eigenes neues Keyword: der Hover-Begriff bleibt **Spotlight**, der Glossartext wird ergänzt (siehe unten).
- Ein Held mit `sgSpotT` gilt in **allen** Abfragen als Spotlight-Held: Star-Power-Bonus (neue Regel: gilt für alle Spotlight-Verbündeten), +1 Cheer wenn ein Gegner ihn trifft, Backup Dancers, Collab, Blinding Lights, Idol-Cheer-Verlust (falls sie selbst eins hat).
- Timed Spotlights zählen **nicht** gegen die Obergrenze 1 (bzw. 2 mit Prismatic) des Haupt-Spotlights und verdrängen es nicht. Hat ein Held beides, bleibt er nach Verschieben des Haupt-Spotlights für die Restrunden im Licht.
- Stapeln: neue Runden werden **addiert** (Regel 10).
- **Herunterzählen zu Rundenbeginn** (vor dem Heldenzug, `startTeamTurn`): „for 2 rounds“ = diese und die nächste Runde. So wirken Belohnungen beim Ende (Afterglow-Block) noch in der Runde.
- Kampfende: alle `sgSpotT` löschen. Tod des Helden: löschen.
- Hilfsfunktion-Vorschlag: `sgInSpot(u)` = Haupt-Spotlight **oder** `sgSpotT > 0` **oder** Star Maker; alle bisherigen `(S.sgSpot || []).includes(id)`-Stellen darauf umstellen (mech.js Treffer/Star-Bonus, Backup Dancers, Collab, Blinding Lights, `art.js` sgBlindOn, `idolpv.js` Vorschau).
- Glossar `Spotlight` ergänzen: „… A timed Spotlight shows the rounds left and ends at the start of a round.“

Werte-Basis (Median): Common 1 E ≈ 6 Schaden / 5 Block; Step Into the Light (C, 1 E) = Spotlight verschieben + 1 Karte; Collab (R, 2 E) = 2 Energie + 2 Karten nächster Zug; Prismatic Stage (E, 3 E) = dauerhaft 2. Spotlight. Eine Spotlight-Runde ist je nach Cheer ca. +0 bis +5 Schaden pro Treffer des Helden plus Cheer bei Treffern auf ihn.

---

## Common

### 1. Guest Spot
- **Subklasse:** Pop Idol – **Common** – **1 Energie** – **Skill** (lila), Ziel: Verbündeter (nicht die Idol selbst)
- **Text:** The hero joins the Spotlight for 2 rounds.
  Gain 1 Cheer.
- **Upgrade:** 3 rounds. **Foil:** 2 rounds, 2 Cheer. **Foil+:** 3 rounds, 2 Cheer.
- **Rolle:** Grundbaustein, setzt ein timed Spotlight (2. Licht neben dem Haupt-Spotlight).
- **Balance:** 1 E für 2 Runden Bonus auf einen zweiten Helden + 1 Cheer. Früh im Kampf (wenig Cheer) eher schwach, später klar über Median. Passt zu Common, weil es allein kaum Wirkung hat.
- **Ähnlichste:** Step Into the Light → verschiebt das Haupt-Spotlight dauerhaft (alter Held verliert es); Guest Spot fügt ein **zusätzliches, befristetes** hinzu.
- **Bild:** Gäste-Pass (pink, goldener Stern) am Band im Lichtkegel.

### 2. Fan Wall
- **Subklasse:** Pop Idol – **Common** – **1 Energie** – **Block** (blau), Ziel: Any hero
- **Text:** Gain 5 Block.
  *(bedingt)* If the hero is in the Spotlight: +3 Block.
- **Upgrade:** 7 Block, +4. **Foil:** 8 Block, +5. **Foil+:** 11 Block, +6.
- **Rolle:** Schutz für Spotlight-Helden (sie ziehen Gegnertreffer an, weil die Idol daran Cheer verdient).
- **Balance:** 5 = Median, bedingt 8 = leicht über Median, typisch für bedingte Commons.
- **Ähnlichste:** Pose (5 Block, Any hero) → Fan Wall belohnt Spotlight-Ziele; Backup Dancers (U) → gibt allen Block, Fan Wall ist günstiger Einzelschutz.
- **Bild:** blauer Schild mit Herz, zwei Leuchtstäbe.
- **Edelsteine:** Block-Gems wirken (Einzelziel).

### 3. Extended Set *(die gewünschte „+1 Runde für alle“-Karte)*
- **Subklasse:** Pop Idol – **Common** – **0 Energie** – **Skill** (lila), kein Ziel
- **Text:** Every timed Spotlight lasts 1 more round.
  Draw 1 card.
- **Upgrade:** Draw 2. **Foil:** Draw 2. **Foil+:** Draw 3.
- **Rolle:** Verlängern. Mit 0 Spotlights trotzdem ein Cantrip, also nie tot.
- **Balance:** 0 E + 1 Karte = neutral; Verlängerung ist der Gewinn (je timed Spotlight ca. ½ Guest Spot). Bewusst keine +1 Runde durch Foil/Upgrade (Rundenzahl wirkt wie Schwelle für Residency/Big Reveal).
- **Ähnlichste:** keine Verlängerungskarte vorhanden; Warm-Up (Cheer + Karte) → anderer Effekt.
- **Bild:** Setliste mit großem pinkem „+1“.
- **Notiz:** Zeile „Draw“ steht im Render oben (Standard `draw`-Feld); beim Einbau Spotlight-Zeile zuerst (`txtPre`).

## Uncommon

### 4. Pass the Mic
- **Subklasse:** Pop Idol – **Uncommon** – **1 Energie** – **Skill**, Ziel: Any hero
- **Text:** Move the Spotlight to the hero. The hero who had it stays in the Spotlight for 2 rounds.
- **Upgrade:** Costs 0. **Foil:** 3 rounds. **Foil+:** Costs 0, 3 rounds.
- **Rolle:** Verschieben ohne Verlust: aus 1 Licht werden kurzzeitig 2.
- **Balance:** Step Into the Light (C) + Guest Spot in einer Karte, ohne Draw und Cheer → Uncommon 1 E passt.
- **Ähnlichste:** Step Into the Light → dort verliert der alte Held das Licht sofort.
- **Bild:** Mikrofon fliegt im Bogen von einer Hand zur anderen.
- **Notiz:** Mit Prismatic Stage wird der Held, den `sgSpotSet` aus der Liste schiebt, zum „Held, der es hatte“. Hatte niemand das Spotlight: nur verschieben.

### 5. Spotlight Solo
- **Subklasse:** Pop Idol – **Uncommon** – **1 Energie** – **Skill**, kein Ziel (Team)
- **Text:** Each Spotlight hero gains 2 Might.
- **Upgrade:** 3 Might. **Foil:** 3 Might. **Foil+:** 5 Might.
- **Rolle:** Sofort-Auszahlung für Spotlight-Helden (Burst-Runde), nutzt bestehendes Might (+4 auf nächsten Treffer je Stapel).
- **Balance:** 1 Held = +8 Schaden für 1 E (Median), 2 Helden = +16 (Lohn fürs Aufbauen).
- **Ähnlichste:** Feature (Diss Rapper, Epic: verdoppelt Might) → andere Subklasse; bei Pop Idol gibt es keinen Might-Geber.
- **Bild:** pinke E-Gitarre mit Blitz im Lichtkegel.

### 6. Glow Up
- **Subklasse:** Pop Idol – **Uncommon** – **1 Energie** – **Skill**, kein Ziel (Team)
- **Text:** Each Spotlight hero heals 4 HP and removes 1 debuff.
- **Upgrade:** Heal 6. **Foil:** Heal 6. **Foil+:** Heal 9.
- **Rolle:** Pflege für Spotlight-Helden (die bewusst Treffer fangen).
- **Balance:** 1 Ziel = 4 HP + Cleanse (leicht unter Median), 2–3 Ziele deutlich darüber.
- **Ähnlichste:** Costume Change (U) → nur selbst, Block statt Heilung; Meet & Greet (R) → alle Helden, kostet 5 Cheer, kein Cleanse.
- **Bild:** offene Puderdose mit Spiegel und Funkeln.
- **Edelsteine:** Heil-Gems wirken (pro Ziel).

## Rare

### 7. Big Reveal
- **Subklasse:** Pop Idol – **Rare** – **0 Energie** – **Skill**, Ziel: Any hero
- **Text:** End the hero's timed Spotlight: +1 Energy per round left (max 2).
- **Upgrade:** max 3. **Foil:** max 2, draw 1. **Foil+:** max 3, draw 1.
- **Rolle:** Auslösen: Spotlight-Runden in Energie umwandeln.
- **Balance:** Guest Spot+ (1 E, 3 Runden) → nächste Runde Big Reveal = 2 Energie für insgesamt 1 E und 2 Karten, plus 1 Runde Licht. Etwa Collab-Niveau (2 E → 2 Energie + 2 Karten), aber nur mit Vorarbeit.
- **Ähnlichste:** Collab (R) → gibt dem Haupt-Spotlight-Helden Energie, ohne Spotlight zu verbrauchen.
- **Bild:** roter Vorhang öffnet sich, gelber Blitz in der Mitte.
- **Notiz:** Melody hat keine Energie → bei ihr stattdessen +2 Cheer pro Runde (wie Collab sie überspringt, aber nicht leer ausgehen lassen). `MAX_SAVED_ENERGY` beachten. Ohne timed Spotlight: nichts (Karte nicht spielbar oder Hinweis „No timed Spotlight“).

### 8. Fan Favorite
- **Subklasse:** Pop Idol – **Rare** – **2 Energie** – **Power** (gelb)
- **Text:** Whenever a Spotlight hero plays an Attack, gain 1 Cheer (max 3 per round).
- **Upgrade:** Costs 1. **Foil (automatisch über Power-Text):** gain 2 Cheer, max 5 per round. **Foil+:** dasselbe, Costs 1.
- **Rolle:** Belohnung/Motor: Team-Angriffe füllen Cheer, das wieder den Team-Star-Power-Bonus speist. Umgeht die Grenze „max 3 pro Zug“ der eigenen Karten (Max-Cheer 20 bleibt).
- **Balance:** ~+2–3 Cheer pro Runde ≈ +1 Star Power alle 1–2 Runden für alle Spotlight-Helden. Mittel-Rare.
- **Ähnlichste:** The Show Must Go On (R) → Cheer wenn **sie** getroffen wird; Fan Favorite: wenn Spotlight-Helden **angreifen**.
- **Bild:** gelbe Schaumstoff-Hand „#1“ mit Herz.
- **Buff-Stapeln:** zweite Kopie: +1 Cheer pro Angriff und +3 max (Zahlen addieren).

### 9. Afterglow
- **Subklasse:** Pop Idol – **Rare** – **2 Energie** – **Power**
- **Text:** Whenever a timed Spotlight ends, the hero gains 6 Block and draws 1 extra card next turn.
- **Upgrade:** Costs 1. **Foil (automatisch):** 9 Block, 2 extra cards. **Foil+:** dasselbe, Costs 1.
- **Rolle:** Belohnung beim Ende (auch durch Big Reveal/Showstopper beendet).
- **Balance:** pro Ende ≈ ½ Karte Wert; bei 2–3 Enden im Kampf klar positiv. Rare-Power-Niveau.
- **Ähnlichste:** Collab (Extra-Karten, Skill) → einmalig; Afterglow ist die dauerhafte Abschluss-Belohnung.
- **Bild:** Sonnenuntergang über Bühnenrand, verblassende Strahlen (einziges Bild mit Verlauf, Glanz sehr dezent).
- **Notiz:** Extra-Karte über bestehendes `sgDrawNext`. Block zu Rundenbeginn (Countdown-Zeitpunkt) → wirkt in der Runde.

## Epic

### 10. Stadium Lights
- **Subklasse:** Pop Idol – **Epic** – **2 Energie** – **Skill**, kein Ziel
- **Text:** ALL heroes join the Spotlight for 1 round.
- **Upgrade:** 2 rounds. **Foil:** Costs 1 (Standard-Foil). **Foil+:** Costs 1, 2 rounds.
- **Rolle:** Teilen – die große Team-Runde: alle bekommen Star Power, die Idol verliert in der Runde kein Cheer und erhält +1 Cheer für **jeden** Gegnertreffer auf Helden.
- **Balance:** Bei 12–16 Cheer (+3–4/Treffer) und ~8 Team-Treffern ≈ +25–30 Schaden + 3–6 Cheer für 2 E. Stark, aber nur 1 Runde und Cheer-abhängig → Epic.
- **Ähnlichste:** Prismatic Stage (E) → dauerhaft nur 2 Helden; Blinding Lights (E) → Weak + Rückschlag, nur am Spotlight-Helden.
- **Bild:** Flutlichtmast mit Lampenraster, Lichtstrahlen nach unten.
- **Notiz:** Die Idol selbst bekommt es auch (sie ist ein Held) – gewollt.

### 11. Showstopper
- **Subklasse:** Pop Idol – **Epic** – **2 Energie** – **Skill**, kein Ziel
- **Text:** End ALL timed Spotlights. For each round removed, that hero hits a random enemy for 6 damage.
- **Upgrade:** 8 damage. **Foil:** 9. **Foil+:** 12.
- **Rolle:** Auslösen für alle – Finale in Schaden (Treffer kommen von den Helden, mit deren Buffs, wie Tumult).
- **Balance:** typ. 3–4 Restrunden → 18–24 Schaden für 2 E (Epic-Median ~20); mit Stadium Lights+/Extended Set deutlich mehr, kostet aber die Spotlights.
- **Ähnlichste:** Final Bow (E, Cheer → Schaden der Idol); Tumult (Diss Rapper) → zufällige Verbündete per Cheer/Boo. Showstopper verbraucht **Spotlight-Runden**, nicht Cheer.
- **Bild:** rotes Stoppschild-Achteck mit weißem Stern und Strahlen.
- **Edelsteine:** Schadens-Gems ja, Status-Gems nein (wie `C3_STATGEM_NONE` für Tumult-artige Karten); kein Einzeltreffer → normaler Gem-Wert.

### 12. Residency
- **Subklasse:** Pop Idol – **Epic** – **3 Energie** – **Power**
- **Text:** While you have 10 or more Cheer, timed Spotlights do not run out.
- **Upgrade:** Costs 2. **Foil:** 8 or more Cheer. **Foil+:** 8, Costs 2.
- **Rolle:** Verlängern dauerhaft, an Cheer gekoppelt (Risiko: −4 Cheer pro ungeblocktem Treffer auf die Idol stoppt es).
- **Balance:** macht Guest Spot/Pass the Mic quasi permanent → mehrere Dauerlichter. Stärker als Prismatic Stage, aber bedingt und braucht Zusatzkarten. Epic 3 E.
- **Ähnlichste:** Prismatic Stage (E) → fest 2 Lichter ohne Bedingung.
- **Bild:** lila Leuchtschild mit Glühbirnenrand und Stern.
- **Buff-Stapeln:** zweite Kopie senkt die Schwelle um 2 (Schwelle nie durch Foil verdoppelt, nur gesenkt).
- **Auffällig (stark):** mit 2+ timed Spotlights im Sim prüfen.

## Legendary

### 13. Star Maker
- **Subklasse:** Pop Idol – **Legendary** – **3 Energie** – **Skill**, Ziel: Verbündeter (nicht die Idol), **Vanish**
- **Text:** The hero stays in the Spotlight until the end of the fight.
  The hero's Star Power bonus is doubled.
  Vanish
- **Upgrade:** Costs 2. **Foil:** Costs 2 (Standard-Foil). **Foil+:** Costs 1.
- **Rolle:** einen Helden zum Star machen – dauerhaftes Extra-Licht, doppelter Bonus.
- **Balance:** bei 16 Cheer: +8 pro Treffer für einen Mehrfachtreffer-Helden → sehr stark, aber nur 1 Held, Vanish, und fällt mit dem Cheer der Idol. Legendary passt.
- **Ähnlichste:** Prismatic Stage → 2. Licht ohne Verdopplung; Feature (Diss) → verdoppelt Might/Power.
- **Bild:** Hand setzt goldenen Stern über kleine Figur im Lichtkegel.
- **Neuer Status:** `sgStarMade` (gesperrt/Unremovable wie `sgSpotlight`, Icon Stern+Krone), Tooltip „Star Maker: always in the Spotlight, double Star Power.“ Hover-Begriff „Star Power“ ist vorhanden.
- **Auffällig (stark):** Foil+ für 1 E ist günstig – ggf. Foil stattdessen „+5 Cheer“.

### 14. Crowd Goes Wild
- **Subklasse:** Pop Idol – **Legendary** – **3 Energie** – **Power**
- **Text:** The first Attack each Spotlight hero plays each round: spend 3 Cheer to play it again.
- **Upgrade:** Costs 2. **Foil:** 2 Cheer. **Foil+:** 2 Cheer, Costs 2.
- **Rolle:** „Encore für das Team“ – Spotlight-Helden spielen ihre erste Attacke doppelt, bezahlt mit Cheer.
- **Balance:** pro Spotlight-Held und Runde eine Gratis-Attacke (~10–15 Schaden) für 3 Cheer (≈ −1 Star Power). Selbstbegrenzend über Cheer; Synergie mit Fan Favorite gewollt.
- **Ähnlichste:** Superstar (L) → nur eigenes Encore billiger; One More Time (L) → eigene Karten, einmalig.
- **Bild:** jubelndes Publikum mit hochgerissenen Armen und Konfetti.
- **Notiz:** Nur wenn Cheer ≥ Kosten (sonst nichts). Kopie wie `sgOmtCopy` (kostenlos, gleiche Ziele, bei totem Ziel zufällig), Kopie löst keine weiteren Wiederholungen/Encore aus. X-Kosten-Karten mit dem gezahlten X wiederholen oder ausschließen (Umsetzer entscheiden). Koop: Auslösung beim spielenden Helden, Cheer-Abzug bei der Idol.
- **Auffällig (stark):** mit 4 Helden + Stadium Lights sehr hoch → im Sim prüfen.

---

## Notiz für den Umsetzer
- Keys beim Einbau `sg…` (z. B. `sgguestspot, sgfanwall, sgextset, sgpassmic, sgsolo, sgglowup, sgbigreveal, sgfanfav, sgafterglow, sgstadium, sgshowstop, sgresidency, sgstarmaker, sgcrowdwild`), Eintrag in `ev2/singer/data.js` (Pop-Idol-Block) bzw. neues Modul in `ev2/c30/`.
- Rundenwerte/Cheer/Heilung in die Foil-Felder aufnehmen (Werte oben). Bei Pass the Mic darf Foil **nicht** 1 Energie senken, sondern Runden +1 (im Render über Wrapper erzwungen).
- Team-Skills (Extended Set, Spotlight Solo, Glow Up, Stadium Lights, Showstopper) zeigen sonst „Self only“: Regex in `cardDesc` (`selfish`) um `Spotlight hero|Spotlights|ALL heroes` ergänzen bzw. Tag entfernen.
- Guest Spot / Star Maker: Ziel nur Verbündete (nicht die Idol); im Render steht noch „Any hero“ → passenden Tag (z. B. „Ally“) verwenden.
- Powers über `buff:{key, n}` + `buffText` (Stapeln: Zahlen addieren, `buffs-mehrfach.md` ergänzen: Fan Favorite, Afterglow, Residency, Crowd Goes Wild).
- Keywords: `Spotlight` überall in `cardKeywords` (Zeile mit `sgSpotMove …` um neue ax-Keys erweitern), dazu Cheer/Might/Star Power wo genannt.
- Encore-Gem (`encoregem`) wirkt auf alle Skills; keine Karte bekommt einen Gem ohne Wirkung.
- Sim-Bot muss timed Spotlights setzen/verlängern können; Balance-Test (1/2/4 Helden) vor Freigabe.
- Kartenbilder: `tools/popidol_support_arts.py` → `CARD_ART` (alle 14 Motive einzigartig, Glanz sehr dezent).

## Offene Fragen
1. Timed Spotlight auf der Idol selbst erlauben (Guest Spot, Star Maker)? Vorschlag: nein (sonst Diva Moment entwertet und kein Cheer-Verlust-Risiko mehr).
2. Countdown zu Rundenbeginn (Vorschlag) oder am Ende der Gegnerrunde?
3. Residency und Crowd Goes Wild: nach Sim ggf. Schwelle 12 bzw. Kosten 4 Cheer.
4. Star Maker Foil: Kosten −1 (Standard) oder lieber +5 Cheer?
5. Big Reveal bei Melody: +2 Cheer pro Runde als Ersatz ok?

## Nutzer-Feedback 06.12. 13:55
- Guest Spot: nur noch 1 Runde Timed Spotlight (statt 2); Upgrade: bekommt Initiate (statt +1 Runde).
