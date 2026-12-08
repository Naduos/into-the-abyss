# Entwurf 2026-12-09: Celestial-HoT-Aufräumen (4 Ersatzkarten) + Lucidity (3 neue Karten)

Nur Entwurf, nichts eingebaut. Alle Bilder mit echtem `makeCard` aus einer Kopie der gebauten `game.html` (Stand 08.12., Night Hag bereits "Apply Dream, then deal damage, Reality Distortion").
Render-Skript (nicht im Repo): `/tmp/cw/render.py`, Texte aller gerenderten Varianten: `/tmp/cw/texts.json`.

- `/tmp/celestial/hots.png` – alle HoT-Karten des Celestial Mage (normal + Upgrade), gruppiert
- `/tmp/celestial/ideen.png` – 4 Ideen, normal/Upgrade/Foil/Foil+Upgrade, darunter dieselben in Wrath
- `/tmp/lucidity/karten.png` – alle Lucidity-Karten (4 Varianten)
- `/tmp/lucidity/ideen.png` – 3 Lucidity-Ideen (4 Varianten)

Platzhalterbilder: gestreiftes Feld mit Buchstabe und gelbem "DRAFT", je Karte eigene Farbe/Buchstabe. Vor Einbau echtes `CARD_ART` zeichnen lassen (Regel 1).

---

## Teil 1: Celestial Mage (Klasse Mage, Subklasse **Celestial Mage**, intern `celestial`)

### Bestand HoT (Heal over Time)

| Gruppe | Karten | Befund |
|---|---|---|
| A – gleiche Vorlage "Heal X, dann X zu Beginn der nächsten N Züge" | Starlit Renewal (C, 1E, 3+3×2, Retain), Eternal Radiance (U, 2E, 4+4×3), Celestial Overgrowth (R, 2E, 5+5×4), Eternal Starlight (E, 3E, 6+6×4) | **Doppeln sich.** Vier Stufen derselben Karte, nur Zahlen. Eternal Starlight ist Overgrowth +1 für 1 Energie mehr. |
| B – eigene HoT-Formen | Slow Sunrise (R, 2E, 2/4/6/8, Retain), A Thousand Years of Light (L, 4E, 10 % max HP × 5 + Empower 3 pro Tick), Astral Benediction (L, 4E, Vanish, 5 % pro Zug für den Kampf, +Empower bei voller HP) | Slow Sunrise ist eigenständig. **Thousand Years und Benediction doppeln sich** (beide Legendary 4E, %-HoT + Empower). |
| C – HoT-Verstärker | Hymn of Dawn (C), Starlight Constellation (R) | Keine Heilung selbst, brauchen HoTs. Bleiben, deshalb müssen nach dem Aufräumen genug HoT-Quellen übrig sein. |

Nebenbefund (kein HoT): **Starbound Promise (U, 2E, +2/+3) und Celestial Bond (E, 2E, +3/+5) haben exakt denselben Text**, nur andere Zahlen. Siehe offene Fragen.

### Vorschlag: ersetzen

| Raus | Rein | Warum |
|---|---|---|
| Eternal Radiance (U) | **Dawnbreak** (U) | mittlere Stufe der Vorlage A |
| Celestial Overgrowth (R) | **Choir of Dawn** (R) | Vorlage A; Slow Sunrise bleibt als Rare-HoT |
| Eternal Starlight (E) | **Harvest of Dawn** (E) | Vorlage A, nur +1 gegenüber Overgrowth |
| A Thousand Years of Light (L) | **Eclipse** (L) | doppelt sich mit Astral Benediction |

Danach bleiben als HoT-Quellen: Starlit Renewal (C), Slow Sunrise (R), Astral Benediction (L), Choir of Dawn (R, neu, Team-HoT), dazu der Edelstein "Dawn". Dawnbreak und Harvest of Dawn nutzen vorhandene HoTs auf neue Art (Tick jetzt bzw. alles auf einmal). Damit bleiben Hymn of Dawn und Constellation spielbar.

Wrath-Regel (Glossar): In Wrath zielen Einzelheilungen auf einen Gegner, HoT wird zu Radiant Burn, +50 % Schaden (`CEL_WRATH_MUL` 1,5, gerundet mit `Math.round`). Alle Wrath-Werte unten folgen dieser Regel, Bedingungen gehen auf das gegnerische Ziel über (Regel 10a).

---

### 1. Dawnbreak
- **Subklasse:** Celestial Mage (`celestial`) | **Seltenheit:** Uncommon | **Kosten:** 1 | **Typ:** Skill (lila) | Any hero | `cel:true`
- **Ersetzt:** Eternal Radiance
- **Text (normal):**
  ```
  Every Heal over Time on the target ticks once now and heals 2 more.
  [cnd] If the target has no Heal over Time: heal 4 HP instead.
  ```
- **Text (Wrath):**
  ```
  Every Radiant Burn on the target ticks once now and deals 3 more.
  [cnd] If the target has no Radiant Burn: deal 6 damage instead.
  ```
- **Werte:**

  | | Bonus pro Tick | Ersatzheilung | Wrath: Bonus | Wrath: Ersatzschaden |
  |---|---|---|---|---|
  | normal | 2 | 4 | 3 | 6 |
  | Upgrade | 4 | 6 | 6 | 9 |
  | Foil | 3 | 6 | 5 | 9 |
  | Foil+Upgrade | 6 | 9 | 9 | 14 |
- **Upgrade-Text:** `+4 per tick, heal 6`
- **Balance:** Mit einem Starlit Renewal auf dem Ziel = 5 Heilung für 1E, mit Slow Sunrise bis 10, mit Choir of Dawn + Benediction mehr. Ohne HoT ist die Ersatzheilung 4 (unter Celestial Mend 6) – bewusst etwas schwach, damit sich der Aufbau lohnt. Im Median Uncommon (Astral Convergence 5–10 für 1E).
- **Notiz für den Umsetzer:**
  - Der Zusatz-Tick verbraucht **keine** Restdauer (`q.left` bleibt). Hymn of Dawn wird vom ersten Zusatz-Tick verbraucht, Constellation zählt jeden Zusatz-Tick mit.
  - Alle Zusatz-Ticks zusammen zählen als **ein** Heilungseffekt (`m2HealCount` einmal), wie bei Starfall "Heal over time counts once per hero". Sonst wäre Wrath mit 3 HoTs auf einem Ziel sofort ausgelöst.
  - Astral Benediction ist kein `m2hot`-Eintrag und tickt nicht mit (gewollt).
  - Wrath: Ziel ist ein Gegner, wirkt auf dessen `m2dot`.
- **Edelsteine:** Heil-/Halo-Edelsteine wirken normal.

### 2. Choir of Dawn
- **Subklasse:** Celestial Mage (`celestial`) | **Seltenheit:** Rare | **Kosten:** 2 | **Typ:** Skill (lila) | kein Ziel (alle Helden) | `cel:true`
- **Ersetzt:** Celestial Overgrowth
- **Text (normal):** `At the start of your next 3 turns, heal ALL heroes 3 HP.`
- **Text (Wrath):** `ALL enemies gain Radiant Burn: 5 damage at the start of their next 3 turns.`
- **Werte (pro Tick, 3 Ticks):** normal 3 / Upgrade 4 / Foil 5 / Foil+Upgrade 6. Wrath: 5 / 6 / 8 / 9.
- **Upgrade-Text:** `4 per tick`
- **Balance:** Erster Team-HoT des Celestial (bisher heilt nur Atonement alle). 4 Helden: 36 Heilung (Overgrowth: 25 auf einen). Solo nur 9 – **auffällig schwach im Solo** (siehe offene Fragen). Wrath: 15 pro Gegner, bei 3 Gegnern 45 – **beobachten**. Starke Synergie mit Starfall Judgment (zählt pro Held einmal → +5 je Held) und Hymn of Dawn/Constellation auf jedem Helden.
- **Notiz für den Umsetzer:** Pro Held ein eigener `m2hot`-Eintrag `{n:3, left:3}` (kein sofortiger Tick). Wrath: auf jeden lebenden Gegner `m2dot` mit `celWrathMul`.

### 3. Harvest of Dawn
- **Subklasse:** Celestial Mage (`celestial`) | **Seltenheit:** Epic | **Kosten:** 1 | **Typ:** Skill (lila) | Any hero | Retain | `cel:true`
- **Ersetzt:** Eternal Starlight
- **Text (normal):** `Retain.` / `End every Heal over Time on the target: heal all remaining healing at once, 50% more.`
- **Text (Wrath):** `Retain.` / `End every Radiant Burn on the target: deal all remaining damage at once, 50% more.`
- **Werte:** normal 50 % / Upgrade 75 % / Foil 75 % / Foil+Upgrade 100 % (Foil-Grenze 100 % eingehalten).
- **Upgrade-Text:** `75% more`
- **Balance:** Combo-Auszahlung. Slow Sunrise (20) + Harvest = 30 Heilung sofort für 3E; Choir auf dem Ziel (9) → 14. Allein ohne HoT nutzlos, daher Retain. **Kann je nach HoT-Dichte schwach sein** – im Balance-Test prüfen, Fallback: Kosten 0.
- **Notiz für den Umsetzer:** Summe über alle `m2hot`-Einträge `n × left` (bei Prozent-HoT `pct` umrechnen), ×(1 + p/100), als **ein** Heilungseffekt; Einträge entfernen. Hymn of Dawn wird einmal mitgenommen, Constellation zählt das als einen Tick. Astral Benediction bleibt unberührt. Wrath: gleiche Rechnung mit `m2dot` des gegnerischen Ziels.

### 4. Eclipse
- **Subklasse:** Celestial Mage (`celestial`) | **Seltenheit:** Legendary | **Kosten:** 3 | **Typ:** Skill (lila) | Any hero | Vanish | `cel:true`
- **Ersetzt:** A Thousand Years of Light
- **Text (normal):**
  ```
  Heal 10 HP.
  Until the end of the fight: in Wrath, damage from your heals also heals the hero with the lowest HP for 40% of it.
  Vanish
  ```
- **Text (Wrath):** erste Zeile `Deal 15 damage.` (Ziel Gegner), Rest gleich.
- **Werte:**

  | | Heilung | Wrath-Schaden | Anteil |
  |---|---|---|---|
  | normal | 10 | 15 | 40 % |
  | Upgrade | 14 | 21 | 60 % |
  | Foil | 15 | 23 | 60 % |
  | Foil+Upgrade | 21 | 32 | 90 % |
- **Upgrade-Text:** `Heal 14, 60%`
- **Balance:** Neue Spielweise statt weiterem HoT: Wrath verliert seinen Nachteil teilweise. Stark mit Fractured Halo (Focused Wrath) und Shattered Grace. Beispiel: Greater Celestial Mend in Wrath 21 Schaden → 8 Heilung. Günstiger als die 4E-Legendaries, weil der Effekt erst Wrath braucht. **Foil+Upgrade 90 % beobachten.**
- **Notiz für den Umsetzer:**
  - Gilt für alle in Wrath umgewandelten Heilungen inkl. Radiant-Burn-Ticks (ggf. nur Karten, falls zu stark). Prozentheilungen sind von Wrath ausgenommen und zählen daher nicht.
  - Die Rückheilung zählt **nicht** als Heilungseffekt (keine Schleifen mit Wrath-Zähler, Starfall, Atonement) und nicht für Starbound Promise/Celestial Bond.
  - Neuer Status mit Symbol nötig (Regel 11), z. B. `eclipse` mit Prozentwert; mehrfach gespielt: Prozente addieren (Regel 10), Deckel 100 %.

---

## Teil 2: Dreamweaver (Klasse Eldritch, Subklasse **Dreamweaver**, intern `dreamweaver`)

### Lucidity kurz
- **Bekommen:** Jeder Dreamweaver bekommt +1, wenn **irgendein Held** des Teams eine Dreamcopy spielt. Zusätzlich direkt über Karten: Déjà Vu+ (+1, Foil+ +2), Relive the Moment+ (+1), Remember This nur als Foil (+1).
- **Grenze/Dauer:** max. 10 (`DW_CAP`), hält den ganzen Kampf, startet jeden Kampf bei 0.
- **Verlieren:** nur durch Ausgeben – Rude Awakening (alles), Awakened Mind (bis 6/8).
- **Wirkung:** Lucid Strike (+1/+2 Schaden pro Lucidity, ohne Ausgeben), Rude Awakening (+3/+5 pro Lucidity, gibt alles aus), Lucid Dreamer (ab 4+ bzw. Foil 3+: jede Dreamcopy zieht 1 Karte), Awakened Mind (pro 2: +1 Energie, 1 Karte).
- Nur dem Namen nach (keine Lucidity-Mechanik, nicht gerendert): Lucid Dream, Lucidity's Last Gift.

Lücken: keine günstige Lucidity-Quelle ohne Dreamcopy, keine Brücke zu Dream/Nightmare, kein Team-Nutzen, keine Verteidigung.

### 5. Pinch Yourself
- **Subklasse:** Dreamweaver (`dreamweaver`) | **Seltenheit:** Common | **Kosten:** 0 | **Typ:** Skill (lila) | Self only | Vanish
- **Text:** `Gain 2 Lucidity.` / `Vanish`
- **Werte:** normal 2 Lucidity / Upgrade 2 + Draw 1 card / Foil 3 / Foil+Upgrade 3 + Draw 1 card.
- **Upgrade-Text:** `Draw 1 card`
- **Balance:** Erste Common-Quelle. 2 Lucidity ≈ +2 Lucid Strike, +6 Rude Awakening, 1 Energie + 1 Karte über Awakened Mind. 0E Vanish ohne Kartenvorteil ist als Common in Ordnung. Mit Reverie (Remember This, Dreamers' Pact) kommt sie als Dreamcopy zurück: 2 + 1 = 3 Lucidity.
- **Edelsteine:** keine sinnvoll (nur Sockel, die immer wirken).

### 6. Lucid Nightmare
- **Subklasse:** Dreamweaver (`dreamweaver`) | **Seltenheit:** Rare | **Kosten:** 2 | **Typ:** Attack (rot), Einzelziel
- **Text:**
  ```
  Apply 1 Dream per Lucidity (max 5).
  Then deal 8 damage.
  Reality Distortion.
  ```
- **Werte:** normal 8 Schaden, max 5 / Upgrade 10, max 6 / Foil 12, max 5 / Foil+Upgrade 15, max 6 (Foil verdoppelt die Obergrenze nicht).
- **Upgrade-Text:** `+2 damage, max 6`
- **Balance:** Brücke Lucidity → Dream, gibt Lucidity **nicht** aus. Ohne Lucidity = Reality Is Bleeding (Common, 2E, 8 + RD). Bei 5+ Lucidity bringt sie ein Ziel mit 4+ Dream sicher über die 9er-Stufe (Nightmare). Rare-Median 2E-Angriff (False Awakening 12) passt.
- **Notiz für den Umsetzer:** Reihenfolge wie die geänderte Night Hag (`dreamFirst:true`, `bleed:true`): erst Dream, dann Treffer, Reality Distortion liest den Dream-Wert vor dem Treffer, also inkl. der neuen Stacks. Dream-Edelstein addiert sich zum Dream.

### 7. Wide Awake
- **Subklasse:** Dreamweaver (`dreamweaver`) | **Seltenheit:** Epic | **Kosten:** 2 | **Typ:** Block (blau), alle Helden
- **Text:**
  ```
  Spend up to 5 Lucidity.
  ALL heroes gain 3 Block, +2 per Lucidity spent.
  ```
- **Werte:**

  | | Grund-Block | pro Lucidity | max. Ausgabe | max. Block je Held |
  |---|---|---|---|---|
  | normal | 3 | 2 | 5 | 13 |
  | Upgrade | 3 | 2 | 6 | 15 |
  | Foil | 5 | 3 | 5 | 20 |
  | Foil+Upgrade | 5 | 3 | 6 | 23 |
- **Upgrade-Text:** `Spend up to 6`
- **Balance:** Team-Verteidigung aus Lucidity, passt zur Koop-Quelle (alle Helden erzeugen Lucidity). Dream Ward (R, 3E): 5 Block für alle. Bei voller Ausgabe in 4er-Gruppe 52 Block insgesamt – **im Koop stark, beobachten**; ohne Lucidity nur 3 Block für alle (schwach, gewollt).
- **Edelsteine:** Block-Edelsteine wirken auf den Grund-Block.

---

## Offene Fragen
1. Sollen die 4 Celestial-Karten wirklich ersetzt werden (raus aus dem Pool), oder nur dazukommen? Ersetzen ist hier der Zweck, Kartenzahl wird dadurch nicht kleiner.
2. Starbound Promise (U) und Celestial Bond (E) haben denselben Text – eine davon zusätzlich umbauen?
3. Eclipse als Skill + Vanish (wie Wings of the Firmament, Celestial Bond) oder als Power-Karte (gelb)? Celestial hat bisher keine Power-Karte.
4. Choir of Dawn im Solo sehr schwach (9 Heilung) – akzeptieren (Koop-Karte) oder im Solo pro Tick +2?
5. Eclipse: Radiant-Burn-Ticks mitzählen oder nur Karten-Schaden?
6. Harvest of Dawn: falls im Balance-Test zu schwach, Kosten 0?
7. Lucid Nightmare: soll sie Lucidity ausgeben (dann höhere Obergrenze) oder wie vorgeschlagen behalten?
