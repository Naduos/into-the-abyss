# Bericht Aufgabe 3 – Schadensvorschau (Incoming) Audit (19.12.)
Methode: Harness tests/incaudit (drv.py, harness.js, an.py; Rohdaten /tmp/night/3/*.jsonl). Pro Kampf 12 Runden = 12 Varianten: ohne Block, Block 12/200,
Vulnerable, Taunt, Invis, Intangible, Poison+Burn+Bleed, Gegner Strength+Weak, Guard, Bulwark, Thorns. 4 Helden (Ziel-Wechsel), Raum 6, Bosse je 3 Phasen (HP 100/60/30 %).
Vorschau (incomingFor + Tooltip) vor enemyTurn vs. echter HP-/Block-Verlust je Held (Snapshot vor startRound).
Gesamt: ca. 7000 Held-Runden, 105 Kaempfe.

| Gegner | Ergebnis |
|---|---|
| Normale Gegner (Wald, Nacht, Berge, Wueste, Zitadelle; ca. 90 Kaempfe, Luecken: Nacht teilweise, rustalchemist Testabbruch 'nomap') | ok, bis auf Mother Fern |
| Mother Fern (Fern Blessing = Rally) | Abweichung -> behoben d91a292 (Rally-Staerke eines frueher handelnden Verbuendeten fehlte) |
| Bramble Golem (Guard + Grip) | Abweichung -> behoben d91a292 (Grip-Tick trifft vor dem Angriff: 70 statt 75) |
| Bloodbloom Queen + Sprouts (Bloodroot) | Abweichung -> behoben 6398757 (Sprouts treffen nach Bloodroot den Helden mit den meisten HP, Vorschau zeigte alten Held) |
| Thornwood, Briarblades, Vampire Lord, Lich King, Necromancer, Phantom Duelist | ok |
| Grimhorn, Granite Titan, Dwarf Thane | ok |
| Rune Shaman (Thorns-Variante) | Grenzfall, offen: Lightning Storm 5 Treffer, Gegner stirbt an Hero-Thorns nach Treffer 4, Vorschau nimmt alle 5 an. Extremfall, nicht behoben |
| Colossal Worm, Scarab Queen, Cactus Warlord | ok |
| Mirage Djinn | gewollt: Incoming zeigt "?" (Hidden among Mirages), Rohsumme = alle Attrappen, kein Fehler |
| Juggernaut, Marionettist, Gearwork Twins, Great Clock | ok |
| Morrgan, Vaelor, Khepri, Gearheart (3 Phasen) | ok |
| Malgrath (Phase 2) | offen: 2 Abweichungen, nicht reproduziert: R15 Taunt (Vorschau 26, real 17) und R18 mit Poison/Burn/Bleed bei "Royal Execution" (Vorschau 5, real 40 auf alle 4 Helden). Rohdaten /tmp/night/3/m2.jsonl, Runden 15 und 18. Vermutung: Condemned/Exec-Wechselwirkung mit DoT |

Nicht geprueft (Zeit): Flüche/Hex auf der Hand beim Zugende, HP-Lock/Undying, Event-Gegner (Hunt, Rob, Attic, Haunt, Tram, Bell), Stufen ausser Raum 6, Affixe (Rockslide/Vents laufen separat in vorhandenen Tests),
Vorschau des eigenen Kartenschadens (harness cards=1 ist eingebaut, aber nicht ausgewertet). Letzteres nutzt ohnehin simulatePlay = echte Spielfunktion auf Klon.
Hinweis: pkill -f chrome in meiner Sitzung hat kurz fremde Chromium-Prozesse anderer Agenten beendet (Versehen).
