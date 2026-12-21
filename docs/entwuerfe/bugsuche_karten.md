# Bugsuche Karten und Texte (21.12.)

Geprueft: alle 1346 CARDS in 4 Varianten (normal, Upgrade, Foil, Foil+Upgrade) mit `tests/card_audit_t.py` (neu, statisch: Textmuster, Zeilenreihenfolge, Foil/Upgrade-Unterschied, Typfarbe, makeCard gegen cardDesc, Hover-Keywords, Status-Tooltips, Klassen-Passive)
und `tests/allcards_check.py` + `allcards_analyze.py` (Spielen aller Karten, Text gegen Wirkung, ca. 2000 Zahlenvergleiche), `tests/allcards_ovf.py` (Textueberlauf), `tests/cardaudit/art_audit.py` (Bilder, keine Duplikate).

## Gefunden und behoben
| Karte/Fall | Fehler | Fix |
|---|---|---|
| Primal Calling (c3_primalcall) | Upgrade zeigt im Text nicht "upgraded" (Text las `s.upgraded`, das nur bei Foil gesetzt wird) | `ev2/c30/primal.js`: `c.upgraded` mitpruefen |
| Soul Retribution (cw_soulretribution) | Upgrade identisch zu normal (50/50/75/75 %) | `chain_cards_data.js`: 50/60/75/90 % (Design: bitte bestaetigen) |
| Voidgaze, Madwhisper | "Vulnerable" gelb, aber kein Tooltip (Hover las textContent, Wort klebte an "Single enemy") | neu `ev2/c30/kwspace.js` (cardKeywords prueft zusaetzlich mit Leerzeichen-Text) |
| Spirit-Karten sp_* | "Fading" gelb ohne Tooltip | `c3kw` Fading in `kwspace.js` |
| Serrated Edge, Thousand Cuts | Text "Apply 1 Bleed per hit", Engine gibt Bleed nur einmal pro Ziel und Karte (K.bled) | Text ohne "per hit" (`ev2/c30.py`) |
| Guardian's Oath | "Take half its damage; enemies hitting it" (it = Held, Regel 4) | `ev2/ovtext.py`: "the ally's" |

## Kein Fehler / Rauschen
Textueberlauf 0, doppelte Bilder 0, JS-Fehler 0, "Any ally" 0, Mittelpunkte 0, undefined/NaN 0, Vanish-Reihenfolge ok, Typfarben einheitlich. Hex/Soul Spark/sp_* Upgrade=normal sind Token/Fluch (gewollt). Karten mit `noUpgrade` ausgenommen.

## Design-Fragen (nicht angefasst)
1. Bleed auf Mehrfachtreffer-Karten (Serrated Edge 3 Treffer, Thousand Cuts 8 Treffer): Engine einmal pro Ziel und Karte. Soll es pro Treffer gelten (Balance, Thousand Cuts wuerde 8 statt 3 Bleed geben)?
2. db3_wasting Foil: "1.5% less damage per Virulence" und forbiddenone "+0.5% / +0.75%": Dezimalprozent (Regel 5 "keine halben Werte"?).
3. db2_endless Foil: "150% of its Virulence" (Regel 8: Prozent durch Foil max 100 %).
4. ex_mercystroke, sq_t_thrust: Foil hebt Schwelle von 20 % auf 25 % HP (Regel 8 sagt nie verdoppeln, hier +5 Punkte; ok?).
5. sp_* Spirit-Token haben keinen Upgrade-Unterschied.
