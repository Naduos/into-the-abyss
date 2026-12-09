# Diss Rapper (Singer) stärken – Entwürfe 08.12.2026

Status: **nur Entwurf**, nichts eingebaut. Alle Karten: Klasse Singer, **Subklasse Diss Rapper** (intern `dissrapper`).
Bilder (echter Renderer `makeCard`, gebaute HTML vom 08.12.):
- `/tmp/ddraft/vorschlag_A.png` – A: vorher + 4 Varianten nachher (Hook, Opening Bars, Roast, Crowd Work, Mic Drop)
- `/tmp/ddraft/vorschlag_B.png` – B: Passiv vorher/nachher + Platinum Record vorher + 4 Varianten
- `/tmp/ddraft/vorschlag_C.png` – C: 2 neue Karten, je 4 Varianten (Platzhalter-Bilder, als Entwurf markiert)

## Befund (Code + Balance-Bot)
- Passiv zählt **Einheiten, nicht Stapel**: pro eigener Nicht-Power-Karte +1 Cheer je Held, dessen Buff gestiegen ist, +1 Boo je Gegner, dessen Debuff gestiegen ist (`sgSnap`/`sgDiffCount`, `ev2/singer/mech.js`). Choose-Karten auf ein Ziel geben daher genau 1.
- Cheer/Boo starten jeden Kampf bei 0 (`krFightStart`-Hülle setzt `h.sg` neu).
- Startdeck (10): 3 Mic Check, 3 Duck, Punchline erzeugen **nichts**; nur 2 Hook + Opening Bars (je 1). Etwa 3 Punkte pro Deckdurchlauf, 6–8 pro Kampf → Ovation/Shutdown (10) praktisch nie, Tumult (5+5) selten.
- Bot-Messung (`tools/balance_2026-12-08.md`): Ø Raum 8.0 (Ridge −2.1 ±0.6, schlechteste Subklasse), **Ovation 1.0 und Tumult 0.2 pro Lauf** (nicht pro Kampf).
- Fazit: echtes Designproblem. Ziel: im Schnitt **1 Auslöser pro normalem Kampf ab Zug 3–4**, 2 in langen Kämpfen (Elite/Boss).

Referenz Median (Common, 1 Energie, Skill): ca. 2 Weak/Vulnerable oder 2 Might auf ein Ziel. Hook (1 Might ODER 1 Weak) liegt **unter** dem Median – der Aufpreis war als Zähler gedacht, der Zähler ist aber zu langsam.

---

## Vorschlag A – Zahlen-Anpassung bestehender Karten (klein, nur `data.js`)
Nutzt die schon vorhandenen Felder `sgHCheer` / `sgDBoo` in `sgSideEffects` (keine neue Logik nötig, außer Mic Drop nur Wert).

| Karte (Subklasse Diss Rapper) | Seltenheit | Kosten | Typ | Text normal (EN) | Upgrade | Foil | Foil+Upgrade |
|---|---|---|---|---|---|---|---|
| **Hook** | Common (Start) | 1 | Skill | Hype: the hero gains 1 Might, +1 Cheer. Diss: apply 1 Weak, +1 Boo. | 2 Might / 2 Weak (+1 bleibt) | Kosten 0 (wie bisher) | Kosten 0, 2 Might / 2 Weak |
| **Opening Bars** | Common (Start) | 1 | Skill | Hype: the hero gains 2 Guard, +1 Cheer. Diss: apply 2 Vulnerable, +1 Boo. | 3 Guard / 3 Vulnerable | Kosten 0 | Kosten 0, 3 / 3 |
| **Roast** | Uncommon | 2 | Skill | Hype: ALL heroes gain 1 Guard and 3 Block. Diss: apply 2 Weak and 2 Vulnerable, +2 Boo. | 5 Block / 3 Weak, 3 Vulnerable | Kosten 1 | Kosten 1, 5 / 3+3 |
| **Crowd Work** | Common | 0 | Skill | Hype: gain 2 Cheer. Diss: gain 2 Boo. Draw 1 card. (vorher 1) | 3 Cheer / 3 Boo (vorher 2) | Draw 2 | 3 / 3, Draw 2 |
| **Mic Drop** | Rare | 2 | Attack | Spend all Boo: deal 4 damage per Boo. (vorher 3) | 5 per Boo (vorher 4) | Kosten 1 | Kosten 1, 5 per Boo |

Begründung:
- Hook/Opening Bars: mit Passiv jetzt **2 Punkte pro Karte** → Startdeck ca. 6 pro Durchlauf, ca. 12–15 pro Kampf → im Schnitt 1 Tumult (ca. 10 × 4 = 40 Schaden, zufällig verteilt) ab Zug 3–4.
- Roast Hype gibt in Koop schon bis zu 4 Cheer (jeder Held gebufft), Diss nur 1 → nur die Diss-Seite bekommt +2 Boo (Symmetrie). Solo bleibt Hype schwächer, das ist gewollt (Koop-Klasse).
- Crowd Work: 0-Kosten-Ziehkarte, +1 je Seite; bleibt unter einer echten Common-Effektkarte.
- Mic Drop konkurriert mit Shutdown (Boo wird bei 10 verbraucht, Ø Boo im Kampf ca. 4–6): 3/Boo = 12–18 für 2 Energie lag unter Rare-Median (ca. 18–22 für 2).

Abschätzung: Stärke +ca. 0,5 Karten-Werte pro Zug, Ridge-Erwartung von −2.1 auf ca. −1.0. Wahrscheinlich **noch nicht genug allein** (Duck/Mic Check bleiben leer). Risiko gering.
Foil-Regel: Foil unterscheidet sich überall (Kosten −1 bzw. Draw +1, wie die bestehende Foil-Logik); keine Schwellen verdoppelt; die festen +1/+2 werden von Foil nicht verändert.

---

## Vorschlag B – Passiv/Mechanik-Anpassung (mittel, `mech.js` + Passivtext)
Passiv **Hype & Diss** neu (EN, Spieltext):
> Buff a hero: +1 Cheer. Debuff an enemy: +1 Boo. Choose cards give +1 more for each side they do.
> 8 Cheer → Ovation: all heroes gain Block (30% of their missing HP), +50% damage this round and 1 Energy.
> 8 Boo → Shutdown: all enemies get 3 Weak, lose their buffs until their next turn ends and are shuffled.
> 4 Cheer + 4 Boo → Tumult: both are used up, each point lets a random ally hit a random enemy for 4.

Änderungen:
1. Choose-Karten (`d.choose`): pro ausgeführter Seite +1 Cheer (Hype) bzw. +1 Boo (Diss) zusätzlich. Mit Double Time/G.O.A.T. also +1/+1.
2. Schwellen Ovation/Shutdown 10 → **8** (`sgNeed`), Tumult 5+5 → **4+4** (`sgCheckThresholds`).
3. **Platinum Record** (Epic, Power, 3 Kosten): „need 3 fewer“ → **„need 2 fewer stacks“** (sonst Schwelle 5, gleich nach Tumult-Schwelle). Upgrade Kosten 2, Foil Kosten 2, Foil+Upgrade Kosten 1 (wie bisher). Bild siehe B.
4. Passivtext ohne Gedankenstrich-Liste mit „ · “ (Regel 4 eingehalten).

Begründung: Fix liegt an der Ursache (Tempo des Zählers), nicht an einzelnen Karten; alle bestehenden und künftigen Choose-Karten profitieren. Tumult bei 4+4 heißt weniger Treffer pro Auslösung (8 statt 10), dafür häufiger und planbarer.
Abschätzung: ca. 7–8 Choose-Seiten pro Kampf × 2 = 15 Punkte → ca. 2 Auslöser pro Kampf (erster Zug 3). Ridge-Erwartung ca. 0 bis +0.5. **Auffällig/Risiko:** World Tour (Legendary) gibt dann 2/2 pro Zug → Tumult alle 2 Züge ohne Karte; Riot Starter halbiert den Verbrauch → Tumult fast jeden Zug. Beide nach Sim prüfen, ggf. World Tour 2 → 1 (Upgrade 2, Foil 2, Foil+Upgrade 3).

---

## Vorschlag C – 2 neue Karten (Ergänzung zu A oder B)
Platzhalter-Bilder eigene SVG (`sgx_hottake`: Flammen-Sprechblase, `sgx_hypecycle`: Kreispfeile gelb/rot mit Mikrofon). Keys nur Entwurf.

### Hot Take – Subklasse Diss Rapper
- Seltenheit **Common**, Kosten **1**, Typ **Attack** (Einzeltreffer)
- Text: `Deal 6 damage.` / `Gain 1 Boo.`
- Upgrade: 9 damage. Foil: 9 damage. Foil+Upgrade: 14 damage (Foil-Faktor wie Mic Check 5/8/8/12). Boo bleibt 1 in allen Varianten.
- Begründung: Der Diss Rapper hat keinen Angriff, der den Zähler füttert; Mic Check (5 dmg) ist reines Füllmaterial. Hot Take = 1 dmg unter Common-Median (Mic Check-Upgrade-Niveau) für +1 Boo. Optional **1 Mic Check im Startdeck ersetzen**.
- Edelsteine: normaler Einzeltreffer-Angriff, alle Schadens-Edelsteine wirken (doppelter Wert nach Regel 13 über die Standardlogik); Hype-Edelstein wirkt (Gegner-Ziel → Boo).

### Hype Cycle – Subklasse Diss Rapper
- Seltenheit **Rare**, Kosten **1**, Typ **Skill**
- Text: `Gain 1 Cheer per buffed hero and 1 Boo per debuffed enemy (max 3 each).`
- Upgrade: max 4 each, Draw 1 card. Foil: Kosten 0 (max 3). Foil+Upgrade: Kosten 0, max 4, Draw 1.
- Begründung: skaliert mit Koop (mehr Helden mit Buffs, mehr gedebuffte Gegner), belohnt vorheriges Buffen/Debuffen und wirkt sofort als „Zünder“. Deckel 3/4 verhindert Sofort-Tumult aus dem Nichts (max 6 bzw. 8 Punkte). Solo realistisch 1 + 2 = 3 Punkte.
- **Auffällig (stark):** Foil+Upgrade = 0 Kosten, zieht 1, bis 8 Punkte → mit B (Tumult 4+4) praktisch ein Tumult pro Kopie. Bei Kombination mit B Deckel auf 2/3 senken.

Abschätzung C allein: zu wenig (nur Rare/Common im Pool). **Empfehlung: A + C** (geringes Risiko, sofort messbar) oder **B allein** (sauberer Fix) – nicht A + B zusammen (dann zu stark, ca. 3 Auslöser pro Kampf).

---

## Notiz für den Umsetzer
- A: nur `ev2/singer/data.js` (Felder `ax.sgHCheer`, `ax.sgDBoo`, Texte in `txt`). Mic Drop `ax.sgMicDrop` 4, Upgrade +1.
- B: `sgNeed` (8/6), Tumult-Bedingung `>= 4`, Choose-Bonus in `sgSideEffects` (nur wenn `CARDS[c.key].choose`), Passivtext in `SPECS.singer[1].passive`, Platinum `buffText`. Bot `tools/sim_bot2.js` Schwellen mit anpassen.
- C: neue Felder brauchen Logik in der Diss-Rapper-Kette von `krPost` (`ax.sgFlatBoo` → `sgGain(h,0,n)`; `ax.sgHypeCycle` → zählen mit `sgHeroBuffKeys`/`sgEnemyDebuffKeys`). Eigene `CARD_ART` zeichnen (Platzhalter sind nur Entwurf). Hype-Edelstein und Glossar prüfen.
- Im Render erschien der Rahmen von „Hype Cycle“ (Skill, Self only) blau statt lila – prüfen, ob Singer-Skills ohne Ziel die Block-Farbe bekommen (Regel 3).
- Alle 4 Varianten nach Einbau testen, danach Balance-Lauf mit n ≥ 40 (Diss Rapper solo + Koop).

## Offene Fragen
1. A + C oder B? (Empfehlung oben.)
2. Sollen Buffs/Debuffs der **Verbündeten** auch Cheer/Boo geben (z. B. 1 pro Zug)? Würde Koop stark belohnen, solo nichts ändern.
3. Cheer/Boo teilweise in den nächsten Kampf mitnehmen (z. B. max 3)? Hilft gegen den langsamen Start.
4. Startdeck: 1 Mic Check → Hot Take tauschen?
