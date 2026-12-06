# Into the Abyss – Soulforger Rework

**Status:** Abgestimmtes Kernkonzept, erste Balance-Werte und Implementierungsvorschläge. Kein vollständiger Kartenpool und keine bereits implementierte Spieländerung. Grundlage: Design-Leitfaden v0.6.5 und Soulbinder-Kartenstand vom 06.12.2026.

## 1. Klassenidentität

**Klasse:** Soulbinder · **Subklasse:** Soulforger · **Rollen:** tank, support

Der Soulforger ist ein defensiver Ausrüster und situativer Off-Tank. Er erschafft zusätzliche Karten für das Team, statt vorhandene Deckkarten zu verändern. Seine Mitspieler entscheiden selbst, wann sie die Ausrüstung einsetzen. Er kann gegnerische Angriffe umlenken, Tanks unterstützen und bei Bedarf selbst Schaden abfangen. Tailored Gifts für die einzelnen Subklassen bleiben erhalten.

**Builds (genau zwei, frei kombinierbar):**

| Build | Schwerpunkt | Spielweise |
|---|---|---|
| Soul Guardian | Schutz, Taunt, Schadensumleitung | Gefährdete Mitspieler retten, vorhandenen Block im Team ausnutzen und situativ selbst tanken. |
| Spirit Smith | Ausrüstung, Temper, Salvage, Durability, Tailored Gifts | Passende Gegenstände herstellen und effizient verteilen, hochwertige Ausrüstung über mehrere Runden nutzen. |

Die offensive Unterstützung durch Waffen und Gifts ist eine Ergänzung der defensiven Rolle, kein dritter Build.

## 2. Passive – Soulforge

**English passive text:**

> At the start of each round, forge a Spirit Ward for the hero facing the highest incoming damage.\
> Whenever a hero plays a card you forged for the first time, gain 1 Energy. Max 2 per round.

Ersetzt Kinship als bisheriges Passiv, übernimmt aber dessen Energie-Rückgewinnung mit reduziertem Limit (bisher 3, neu 2). Die automatische Herstellung geschieht nach dem regulären Kartenziehen und vor der Freigabe der Heldenaktionen. Keine Auswahl oder Bestätigung am Rundenanfang.

- Ziel anhand der bekannten gegnerischen Intents, bei Gleichstand der vorderste lebende Held. Falls kein Ziel eindeutig bestimmbar ist, ebenfalls der vorderste lebende Held. Solo mit einem Helden: dieser Held.
- Für die Energie-Rückgewinnung zählt jede ursprünglich geschmiedete Karteninstanz höchstens einmal. Wiederholungen und weitere Einsätze haltbarer Ausrüstung lösen sie nicht erneut aus. Das Limit gilt für den erzeugenden Soulforger insgesamt pro Heldenrunde, auch bei mehreren Empfängern. Allgemeine Energiegrenzen bleiben erhalten.
- Die automatische Spirit Ward zählt grundsätzlich als geschmiedet und kann den ersten Energiegewinn auslösen. Dies ist ein zu testender Balance-Punkt (kostenloser Block plus Energie).
- Passiv-Icon: kleiner Amboss mit violetter Seelenflamme, dunkel konturiert.

## 3. Soulcraft, Equipment und neue Begriffe

Regulär geschmiedete Karten kosten den Empfänger 0 Energie. Sie zählen als gespielte Karten und können passende Klasseneffekte auslösen, anders als Soul Mend des Chainweavers. Normale Ausrüstung hat Vanish und verfällt ungenutzt am Ende der Heldenrunde; haltbare Ausrüstung ist die ausdrücklich definierte Ausnahme. Alle Gegenstände sind kampfgebunden, keine dauerhaften Änderungen am Deck. Tailored Gifts bleiben eigene generierte Karten, nicht automatisch Equipment.

| Begriff | English tooltip (Entwurf) | Regel / Icon |
|---|---|---|
| Soulcraft | Forge temporary cards for a hero. | Bestehendes System; Seelenflamme. |
| Equipment | A forged item that grants an effect when played. | Kartenkennzeichnung, kein neuer Kartentyp; kleiner Amboss. |
| Temper | Increase the eligible base values of Equipment by 50%, rounded up. Equipment can only be Tempered once. | Einmalig; nur Schaden, Block und vergleichbare numerische Nutzwerte, keine Kosten, Energie, Dauer, Taunt, Wiederholungen oder Durability. Goldener Hammer. |
| Salvage | Destroy unused Equipment without playing it. | Einmaliges Ereignis; Ertrag ausschließlich über die auslösende Karte. Gebrochener Amboss. |
| Durability | Lose 1 Durability when played. Return to hand next round if Durability remains. Break at 0. | Kartenstatus mit Zahl; goldener Kristall, Risse bei sinkender Haltbarkeit. |

Temper wird möglichst bereits bei der Herstellung angewendet. Keine obligatorische zweite Auswahl. Ein bereits veredelter Gegenstand kann nicht erneut veredelt werden. Runebinder-Imprints ändern normale Karten, Soulforger-Temper ausschließlich eigene Equipment-Karten.

### Normale generierte Ausrüstung

Alle folgenden Beispiele: 0 Energy, Self only, Vanish als letzte Zeile; Fading davor für den Verfall ungenutzter Karten (genaue vorhandene Fading-Semantik mit Engine abgleichen). Empfänger ist der Besitzer der geschmiedeten Karte. Kein separater Ausrüstungsslot.

| Key / Name | Typ | English effect (vor Fading/Vanish) | Bildidee |
|---|---|---|---|
| spirit_ward / Spirit Ward | Block | Gain 5 Block. | Kleiner runder Geisterschild |
| spirit_armor / Spirit Armor | Block | Gain 4 Block at the start of each of the next 2 rounds. | Violetter Brustpanzer |
| spirit_weapon / Spirit Weapon | Skill | Your next 2 Attacks deal 3 additional damage. | Schwebende Klinge mit Seelenfunken |
| spirit_banner / Spirit Banner | Block | Gain 8 Block. Gain 1 Taunt. | Wimpel mit Schildwappen |
| spirit_boots / Spirit Boots | Skill | Gain 1 Energy at the start of the next round. | Stiefel mit einem Lichtstreifen |
| spirit_helmet / Spirit Helmet | Skill | Reduce the next incoming attack's damage by 4. | Geschlossener Helm mit leuchtendem Visier |

Die Basisversionen sind generierte Tokens, keine regulären Loot-Karten. Ihre vier Varianten sind noch nicht als eigenständige Loot-Varianten vorgesehen; Varianten der Schmiedekarten bestimmen stattdessen die erzeugte Ausrüstung. Sollte die Engine eigenständige Token-Varianten verlangen, müssen diese separat definiert werden.

**Stacking-Vorschlag für temporäre Buffs:** Spirit Armor addiert die jeweils fälligen Block-Beträge pro Runde; Spirit Weapon speichert getrennte, auf die nächsten zwei Angriffe begrenzte Bonus-Pakete, deren Werte beim selben Angriff addieren; Boots addieren die fällige Energie (allgemeine Limits gelten); Helmet addiert den Reduktionswert für den nächsten geeigneten Angriff. Keine unbegrenzte Verlängerung der Dauer. Thorns und Taunt nach bestehenden Spielregeln.

## 4. Durability – haltbare Ausrüstung

Normale Equipment-Karten sind einmalig verwendbar. Hochwertige Gegenstände besitzen 2–3 Durability, Foil-Sonderfälle bis 4. Sie kehren nach Gebrauch erst in der nächsten Heldenrunde automatisch zurück, sofern Haltbarkeit übrig ist. Eine Karteninstanz ist maximal einmal pro Runde verwendbar. Nicht verwendete haltbare Ausrüstung bleibt kampfgebunden erhalten und verliert keine Haltbarkeit. Bei 0 zerbricht sie und ist nicht wiederherstellbar. Sie darf nicht normal in den Nachzieh-/Ablagestapel wandern. Kein gewöhnliches Vanish oder Fading, das die Rückkehr verhindern würde; stattdessen eigene Durability-Lebenszyklusregel.

- Maximal ein haltbarer Gegenstand pro Held gleichzeitig, unabhängig vom Erzeuger (vorläufige Sicherheitsgrenze). Herstellung für einen bereits voll belegten Helden darf nicht stillschweigend den bestehenden Gegenstand vernichten; Ziel nicht zulässig oder ausdrückliche Alternative.
- Keine Kopien, Haltbarkeits-Erneuerung oder Wiederherstellung zerbrochener Gegenstände.
- Salvage darf die verbleibende Haltbarkeit nicht kostenlos zurücksetzen; reguläres Reforge erzeugt aus haltbarer Ausrüstung höchstens einen normalen, einmaligen Gegenstand. Andere Umwandlungen benötigen explizite Regeln.
- Repeats dürfen keine zusätzliche Nutzung haltbarer Ausrüstung ermöglichen; Interaktion mit Echo, Soulbind und anderen Kopier-/Wiederholungseffekten ausdrücklich prüfen.
- Ein bereits eingesetzter Gegenstand kann für seine nächste Rückkehr nicht erneut als frisch geschmiedet behandelt werden.

| Equipment (generiert) | Typ / Kosten / Ziel | English effect | Bildidee |
|---|---|---|---|
| Eternal Shield | Block / 0 / Self only | Gain 8 Block. Durability 3. | Goldgefasster großer Schild mit Kristall |
| Eternal Armor | Block / 0 / Self only | Gain 4 Block. Gain 1 Thorns this round. Durability 3. | Goldener Plattenpanzer mit Dornenbesatz |
| Eternal Blade | Skill / 0 / Self only | Your next Attack deals 6 additional damage. Durability 3. | Lange goldene Klinge mit violettem Kern |

Durability der Eternal Equipment wird von Enduring Forge festgelegt. Kein Equipment bleibt nach dem Kampf erhalten. Ein Eternal Shield erzeugt bei vollständiger Nutzung 24 Block über mindestens drei Runden; bei Durability 4 sind es 32. Das ist theoretischer Bruttowert, nicht garantierte Schadensvermeidung.

## 5. Ausgewählte Schlüsselkarten (erste vollständige Varianten)

Alle regulären Karten unten haben Subklasse **Soulforger**. Keine abschließende Pool-Liste. Upgrade und Foil+Upgrade beziehen sich jeweils auf die Normalversion; Foil und kombinierte Variante werden explizit angegeben. Kartenwerte, Bildideen und Gem-Kompatibilität sind Vorschläge. Nicht aufgeführte Gems sind noch nicht freigegeben; keine Gems ohne funktionalen Effekt zulassen.

| Key / Name / Build | Seltenheit · Typ · Kosten · Ziel | Normal (EN) | Upgrade | Foil | Foil + Upgrade | Gems (Vorschlag) / Bildidee / Rolle |
|---|---|---|---|---|---|---|
| raise_banner / Raise the Banner / Guardian | Uncommon · Skill · 2 · Any hero | Forge a Spirit Banner for the target hero. | Cost 1. | Forge a Tempered Spirit Banner. | Cost 1; Tempered Banner. | Keine bestätigten; Gem-Wirkung auf Tokens prüfen. Banner auf Werkbank. Freiwilliges Taunt. |
| soul_interception / Soul Interception / Guardian | Rare · Block · 2 · Other hero | Gain 10 Block. Redirect the next single-target attack against the target hero to yourself. | 13 Block. | 15 Block. | 20 Block. | Protection. Zwei sich überlagernde Schilde. Situatives Off-Tanking. |
| emergency_forge / Emergency Forge / Guardian | Rare · Skill · 1 · Any hero | Forge a Spirit Ward for the target hero. If the target is below 25% HP: Temper the Spirit Ward. | Cost 0. | Forged Ward grants 8 Block before Temper. | Cost 0; Ward grants 8 Block before Temper. | Keine bestätigten. Rissiger Schild mit Seelenflamme. Schutz bei niedrigen HP ohne Heilung. |
| guardian_of_souls / Guardian of Souls / Guardian | Legendary · Power · 3 · Self only | Until the end of the fight: The first time another hero would take unblocked attack damage each round, redirect up to 8 of that damage to yourself. Vanish | 10 damage. | 12 damage. | 15 damage. | Keine bestätigten. Schild umgeben von zwei Seelen. Macht eigenen Block für das Team nutzbar. |
| master_smith / Master Smith / Smith | Rare · Skill · 2 · Any hero | Forge a Tempered Spirit Armor for the target hero. | Cost 1. | Armor grants 6 Block per round before Temper. | Cost 1; 6 Block before Temper. | Keine bestätigten. Hammer über glühendem Brustpanzer. Hochwertiger verzögerter Block. |
| full_equipment / Full Equipment / Smith | Epic · Skill · 3 · Any hero | Forge a Spirit Armor, Spirit Weapon and Spirit Ward for the target hero. | Cost 2. | Forge all 3 as Tempered. | Cost 2; all 3 Tempered. | Keine bestätigten. Drei Gegenstände auf Schmiedetisch. Breite Versorgung. |
| personal_commission / Personal Commission / Smith | Rare · Skill · 2 · Any hero | Forge the target hero's Tailored Gift and a Spirit Ward. | Cost 1. | Temper the Spirit Ward. | Cost 1; Temper the Spirit Ward. | Keine bestätigten. Versiegeltes Geschenk neben Schild. Klassensynergie. |
| legendary_forge / Legendary Forge / Smith | Legendary · Power · 3 · Self only | Until the end of the fight: The first Equipment you forge each round is automatically Tempered. Vanish | Cost 2. | First 2 Equipment each round. | Cost 2; first 2 Equipment. | Keine bestätigten. Goldener Amboss mit Funken. Automatisierte Veredelung. |
| recycling_forge / Recycling Forge / Smith | Epic · Power · 2 · Self only | Until the end of the fight: At round end, Salvage up to 1 unused Equipment. Forge a Spirit Ward per item at the start of the next round. Vanish | Cost 1. | Up to 2 Equipment. | Cost 1; up to 2 Equipment. | Keine bestätigten. Schmelztiegel mit Schildfragment. Rückgewinnung ungenutzter Ausrüstung. |
| enduring_forge / Enduring Forge / Smith | Legendary · Skill · 3 · Any hero | Choose and forge an Eternal Equipment for the target hero. Once per fight. Vanish | Cost 2. | Durability 4. | Cost 2; Durability 4. | Keine bestätigten. Goldener Amboss mit Haltbarkeitskristall. Mehrfach nutzbare Ausrüstung. |

**Neue Ausformulierungen gegenüber der Besprechung:** Varianten außer Enduring Forge, einige Kartentexte und konkrete technische Einschränkungen sind hier ergänzende Entwürfe. Full Equipment Foil, Emergency Forge Foil und Master Smith Foil sind ausdrücklich auf Kombinationen mit Temper und automatischer Veredelung zu testen; ein Gegenstand darf trotzdem nur einmal Temper erhalten. Die Foil-Boni der erzeugten Tokens sind keine zweite Temper-Anwendung.

### Power-Stacking und Ausführungsregeln

- Guardian of Souls: Kopien addieren den maximal umlenkbaren Schaden; nur das erste passende Schadensereignis pro Runde. Umleitung erst nach Block des ursprünglich betroffenen Helden, danach gegen Block des Soulforgers, keine erneute Umleitung und keine doppelte Berechnung von Angriffsmodifikatoren. Kein Selbstschaden, HP-Opfer oder Damage-over-Time. Zielkonflikte mit anderen Schutzmechaniken müssen eindeutig geregelt werden.
- Legendary Forge: zusätzliche Kopien erhöhen die Anzahl der automatisch veredelbaren Gegenstände. Pro Gegenstand höchstens einmal. Schon veredelte Gegenstände verbrauchen kein zusätzliches Kontingent (Vorschlag). Automatische Spirit Ward profitiert ab der folgenden Runde.
- Recycling Forge: Kopien addieren die Anzahl recycelbarer Gegenstände. Nur ungenutzte normale, manuell geschmiedete Ausrüstung, keine passiven/recycelten Wards, Gifts oder haltbaren Gegenstände. Automatisch vor dem regulären Verfall auslösen. Die neu erzeugten Wards erhalten die aktuelle Zielbestimmung des Passivs. Kein rekursives Recycling. Deterministische Auswahl ohne Menü (z. B. älteste geeignete Instanz).
- Enduring Forge: einmal pro Karteninstanz pro Kampf, keine erneute Auslösung durch Repeats; zusätzlich gilt das Limit von einem haltbaren Gegenstand pro Held. Ob ein gemeinsames Limit pro Soulforger sinnvoll ist, bleibt Balance-Testfrage.

## 6. Weitere Kartenideen (noch keine abgabefertigen Karten)

- Reforge: ungenutztes Equipment einschmelzen und einen anderen Gegenstand schmieden.
- Melt Down: Equipment einschmelzen und gezielt Block vergeben.
- Reclamation: aus ungenutzter Ausrüstung einen Tempered-Gegenstand herstellen.
- Phoenix Forge: verbrauchte normale Ausrüstung einmalig wiederherstellen, nicht zerbrochene haltbare Ausrüstung.
- Hardened Steel / Reinforced Armor: günstigere Zugänge zu Durability 2, damit der Build nicht ausschließlich von einer Legendary abhängt.
- Final Strike / Shattered Guard: Zusatzschaden bzw. Schutz beim letzten Einsatz oder tatsächlichen Zerbrechen von haltbarer Ausrüstung. Kein Trigger bei Salvage.
- Lasting Craft: zusätzlicher Block beim ersten Einsatz neu geschmiedeter haltbarer Ausrüstung.

Diese Ideen benötigen noch alle vier Varianten, konkrete Kartentexte, individuelle Bildideen, Gems und Redundanzprüfung. Keine zusätzliche Scrap-/Metal-Ressource vorgesehen.

## 7. Tailored Gifts

Bestehende Gifts erhalten und auf die Mechanik der jeweiligen Subklasse abstimmen. Beispielrichtungen: Barbarian – Block ohne Heilung und Low-HP-Synergie; Thornwarden – Block/Thorns; Deadeye – Mark/Crit; Stormweaver – Spark Arrows; Rift Architect – Runes; Plaguedoctor – Poison; Pop Idol – Star Power. Chainweaver- und Runebinder-Gifts müssen auf die neuen Kernmechaniken abgestimmt werden. Keine pauschale Verteilung identischer generischer Buffs. Die bestehende vollständige Gift-Liste wird in diesem Entwurf nicht ersetzt.

## 8. Koop-UX und technische Regeln

- Kein verpflichtendes Auswahlfenster am Rundenanfang. Passive Ausrüstung und Rückkehr haltbarer Ausrüstung vor den Heldenaktionen abwickeln.
- Mitspieler müssen nicht auf die Schmiedekarten warten. Bereits erfolgte Aktionen verhindern nicht, dass Schutz für die Gegnerphase sinnvoll ist. Empfänger wählen selbst, ob und wann sie ein Gift, Banner oder anderen Gegenstand benutzen.
- Normales Handlimit bleibt 10. Offene Implementierungsentscheidung: automatische/retournierende Equipment-Karten bei voller Hand bevorzugt in eine begrenzte temporäre Angebots-Warteschlange legen, ohne reguläre Karten zu verdrängen; bei freiem Platz automatisch nachrücken. Normale Angebote verfallen am Rundenende, haltbare behalten ihre Haltbarkeit. Kein Überschreiten des Handlimits. Zu prüfen, ob eine solche Warteschlange tatsächlich nötig ist.
- Salvage nimmt nur ungespielte, eigene erzeugte Karten; keine regulären Deckkarten und keine bereits laufenden Buffs. Optional Empfängerbestätigung bei gezieltem Salvage, sofern die Bedienung dadurch nicht erneut stockt. Automatisches Recycling erst am Rundenende benötigt keine Zustimmung.
- Taunt verwendet vorhandene Regeln; keine automatische erzwungene Taunt-Vergabe durch das Passiv. Umleitung ist kein neuer Angriff und darf sich nicht selbst erneut auslösen.

## 9. Balance- und Simulationstests

1. Runde 1 mit 5 Energie, kostenloser Ward und 0/1/2 Energie-Rückerstattungen; Vergleich mit anderen Tank-/Support-Subklassen. Maximal 2 zurückgewonnene Energie = 40 % des normalen Rundenbudgets. Insbesondere 0-Kosten-Upgrade von Emergency Forge testen.
2. Kurze Kämpfe versus lange Bosskämpfe: tatsächlich genutzte Ausrüstung, verfallene Gegenstände, theoretischer und effektiver Block, Zahl der erzeugten Karten.
3. Vierer-Koop, Solo und mehrere Soulforger: Rückkehr bei voller Hand, Zielbestimmung bei unklaren Intents, gleichzeitige Auslösung, Besitzerwechsel, Todesfall.
4. Chainweaver/Runebinder-Kombinationen: Resonating, Echo, zusätzliche Treffer, Gem-Boni, Temper und Foil dürfen keine Wiederholungs- oder Energie-Schleifen erzeugen.
5. Berserker unter 25 % HP: gezielter Schutz ohne ungewollte Heilung. Keine automatisch erzwungene Schadensumleitung zum Berserker.
6. Durability: maximal eine Verwendung pro Runde; volle Ausnutzung von 3–4 Anwendungen; keine neue Energie durch wiederholte Einsätze; keine kostenlose Verlängerung über Salvage oder Reforge.
7. Power-Kopien: klare additive Wirkung ohne rekursive Herstellung. Falls die freie automatische Ward allein zu effizient ist, zuerst deren Energie-Rückgewinnung oder Blockwert überprüfen, nicht das Koop-Tempo verschlechtern.

**Simulations-Bot (vorläufig):** Schütze zuerst Helden mit drohendem HP-Verlust; bevorzuge Block vor gegnerischem Angriff, Taunt nur bei ausreichender Überlebensfähigkeit; verteile offensive Ausrüstung an Helden, die sie nutzen können; bevorzuge haltbare Ausrüstung in erwartbar langen Kämpfen; recycle nur nicht mehr benötigte Gegenstände.

## 10. Offene Aufgaben für die spätere vollständige Subklassen-Abgabe

- Bestehenden Kartenpool (32 Pool-Karten, gemeinsames Basisset und Gifts) systematisch überarbeiten; Redundanz-Tabelle pro Karte erstellen.
- Startdeck mit genau 10 Karten aktualisieren, beide Build-Richtungen spielbar machen.
- Vollständige Gift-Liste für alle Subklassen, Spec-Gems (2–5, mit Prismatic-Fähigkeiten), Buddy-Mods (2), Soulforger-Gift, genaue Gem-Kompatibilität und vier Varianten aller finalen Karten.
- Avatar, Statussymbole, Angriff-/Todesanimationen, Ruhe-Momente und Klänge nach Design-Leitfaden; alle Karten mit eigenständigen 54×54-Motiven.
- Tatsächlicher Balance-Test und Engine-Abgleich, insbesondere Handlimit/Fading, Taunt und Schadensumleitung, Kopierregeln, Token-Varianten und Limits mehrerer Soulforger.

**Designziel:** Der Soulforger gibt seinen Mitspielern zusätzliche defensive Handlungsmöglichkeiten. Der Chainweaver verbindet Karten; der Runebinder verändert Karten; der Soulforger erschafft Karten. Diese klare Trennung und die Minimierung von Koop-Wartezeit sollen bei jeder weiteren Karte erhalten bleiben.
