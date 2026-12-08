# Debuff-Audit 08.12.2026 (Regel 12)

Pruefung: (1) DBF_FX-Animation am Ziel + DBF_COL, (2) Klang (dbf), (3) Statussymbol passt in die Kachel (tests/stfit_measure.py, alle 63 Symbole <= 0,5 px), (4) Tooltip mit Staerke/Dauer.
Quelle: Laufzeit-Abfrage STATUS/DEBUFF_SET/ENEMY_DEBUFFS/HERO_DEBUFF_KEYS/DBF_FX/DBF_COL + Ausloese-Test (Gegner->Held, Held-Skill->Gegner).

**Wichtigster Befund:** Debuffs, die Gegner/Fallen/Events auf Helden legen, zeigten nur das hochspringende Symbol – keine DBF_FX, kein Klang (Ausnahme Bleed).
Behoben in `ev2/c30/dbfaudit.js` (Hook in applyStatus, nur Anzeige; Klang je Debuff hoechstens alle 0,25 s, Animation je Held+Debuff hoechstens alle 0,5 s).
Bewusst unveraendert: Debuffs aus Angriffskarten zeigen nur das Symbol (Kartenangriff ist die Animation, Regel aus dbf.py).

Neu: 11 Animationen + 11 Klaenge (Shaken, Fearful, Taunted, Shutdown, Sigil, Sealed Veins, Pain Chain, Trapped, Unstable Portal, Tripped, Duel), Corrupted Mind = Paralyze-Animation/-Klang.
Bilder: /tmp/debuffs/sheet.png, Video /tmp/debuffs/new_anims.mp4.

| Key | Name | Ziel | (1) DBF_FX + Farbe | (2) Klang | (3) Kachel | (4) Tooltip | Anmerkung |
|---|---|---|---|---|---|---|---|
| owed | Deserves a Beating | Held+Gegner | ja #ff3ad8 | eigen | ok | ok |  |
| drained | Drained | Held+Gegner | ja #6a8aff | eigen | ok | ok |  |
| mark | Mark | Held+Gegner | ja #ff4a4a | eigen | ok | ok |  |
| vulnerable | Vulnerable | Held+Gegner | ja #ff7a3a | eigen | ok | ok |  |
| weak | Weak | Held+Gegner | ja #a08ac8 | eigen | ok | ok |  |
| poison | Poison | Held+Gegner | ja #7cd42a | eigen | ok | ok |  |
| burn | Burn | Held+Gegner | ja #ff7a1a | eigen | ok | ok |  |
| ice | Ice | Held+Gegner | ja #8fe8ff | eigen | ok | ok |  |
| frozen | - | Held+Gegner | ja #8fe8ff | eigen | ok | ok |  |
| brittle | Brittle | Held+Gegner | ja #e8dcc8 | eigen | ok | ok |  |
| corruptedMind | - | Held+Gegner | NEU  | NEU (=paralyze) | ok | ok |  |
| dream | Dream | Held+Gegner | ja #b89aff | eigen | ok | ok |  |
| deepmark | Mark of the Deep | Held+Gegner | – (kein Debuff)  | Standardton | ok | ok | Tooltip sagt "(buff)" (Abyssal-Power), steht aber in DEBUFF_SET: kein Debuff, keine Animation noetig. Klaerung offen. |
| binding | Abyssal Binding | Held+Gegner | ja #9a6ad8 | eigen | ok | ok | Tooltip "Abyssal Binding (buff)" = Helden-Power; DBF_FX vorhanden (Karten-Debuff gleichen Namens?). Klaerung offen. |
| sentence | Death Sentence | Held+Gegner | ja #d01a2a | eigen | ok | ok |  |
| hunted | Hunter's Mark | Held+Gegner | ja #ff3a3a | eigen | ok | ok |  |
| radiance | Radiant Burn | Held+Gegner | ja #ffd76a | eigen | ok | ok | Tooltip-Zahl kommt aus Zielwerten (Test-Ziel: "0 turn left"). |
| scorch | Infernal Mark | Held+Gegner | ja #ff5a1a | eigen | ok | ok |  |
| bleed | Bleed | Held+Gegner | ja #c0182a | hbBleedSnd | ok | ok | Helden: eigene Huelle (hardart.js), Gegner: Barbaren-Schnitt. |
| shaken | Shaken | Held+Gegner | NEU #ff8a6a | NEU eigen | ok | ok |  |
| fear | Fearful | Held+Gegner | NEU #b89adf | NEU eigen | ok | ok |  |
| taunted | Taunted | Held+Gegner | NEU  | NEU eigen | ok | ok |  |
| sgShut | Shutdown | Held+Gegner | NEU  | NEU eigen | ok | ok |  |
| c3sigil | Sigil | Held+Gegner | NEU  | NEU eigen | ok | ok |  |
| c3sealed | Sealed Veins | Held+Gegner | NEU  | NEU eigen | ok | ok |  |
| c3chain | Pain Chain | Held+Gegner | NEU  | NEU eigen | ok | pruefen | Tooltip ohne Staerke/Dauer ("Pain Chain") – Text fehlt. |
| c3trapped | Trapped | Held+Gegner | NEU  | NEU eigen | ok | pruefen | Tooltip mit Doppel-Leerzeichen, Staerke nur wenn Daten am Ziel. |
| c3portal | Unstable Portal | Held+Gegner | NEU  | NEU eigen | ok | ok |  |
| c3decoy | Tripped | Held+Gegner | NEU  | NEU eigen | ok | ok |  |
| c3duel | Duel | Held+Gegner | NEU  | NEU eigen | ok | pruefen | Tooltip: "the Gladiator's" nach Punkt klein. |
| benedBurn | Benediction Burn | Held+Gegner | ja #ffd76a | radiance | ok | ok |  |
| bloodroot | - | Held+Gegner | ja #c8203a | poison | ok | ok |  |
| gripped | - | Held+Gegner | ja #5a8a2a | binding | ok | ok |  |
| challenged | - | Held+Gegner | ja #8ad8ff | hunted | ok | ok |  |
| tremor | - | Held+Gegner | ja #d8b060 | brittle | ok | ok |  |
| condemned | Condemned | Held+Gegner | ja #c8283a | sentence+hunted | ok | ok |  |
| thief | Thief | Held+Gegner | ja #ff8a3a | brittle | ok | ok |  |
| prey | Prey | Held+Gegner | ja #b8c8d8 | hunted | ok | ok |  |
| quarry | Quarry | Held+Gegner | ja #c8a050 | mark | ok | ok |  |
| rust | Rust | Held+Gegner | ja #c0602a | citSfx rust | ok | ok |  |
| spotted | Spotted | Held+Gegner | ja #e0503a | citSfx horn | ok | ok |  |
| strings | Strings | Held+Gegner | ja #e8c050 | p3Sfx strings | ok | ok |  |
| hauled | Hauled | Held+Gegner | ja #ffd040 | p3Sfx grab | ok | ok |  |
| sfBribed | Bribed | Held+Gegner | ja #ffcf3a | owed | ok | ok |  |
| dbInfect | Infection | Held+Gegner | ja #b04aff | poison+drained | ok | ok |  |
| dbVir | Infection | Held+Gegner | ja #b04aff | poison | ok | ok |  |
| dbZero | Patient Zero | Held+Gegner | ja #7cd42a | hunted | ok | ok |  |
| swRod | Lightning Rod | Held+Gegner | ja #ffe24a | SWFX ting | ok | ok |  |
| swBrand | Branded | Held+Gegner | ja #ffb03a | SWFX brand | ok | ok |  |
| toll | Toll | Bell/Boss | fehlt | eigener Glockenklang | ok | ok | Bell-Mechanik (paralleler Event-Agent): kein DBF_FX, nur Statussymbol – nicht angefasst. |
| bwSilenced | Silenced | Bell/Boss | fehlt | eigener Glockenklang | ok | ok | Debuff auf Bell Warden (paralleler Event-Agent): kein DBF_FX – offen, nicht angefasst. |
| exposed | - | Boss | Boss-eigener Zustand, Optik ueber Boss-Phase/Statussymbol | – | ok | ok | nicht angefasst (Boss-Agent parallel) |
| overheated | - | Boss | Boss-eigener Zustand, Optik ueber Boss-Phase/Statussymbol | – | ok | ok | nicht angefasst (Boss-Agent parallel) |
| choking | - | Boss | Boss-eigener Zustand, Optik ueber Boss-Phase/Statussymbol | – | ok | ok | nicht angefasst (Boss-Agent parallel) |
| crumbling | - | Boss | Boss-eigener Zustand, Optik ueber Boss-Phase/Statussymbol | – | ok | ok | nicht angefasst (Boss-Agent parallel) |
| outOfSync | Out of Sync | Boss | Boss-eigener Zustand, Optik ueber Boss-Phase/Statussymbol | – | ok | ok | nicht angefasst (Boss-Agent parallel) |
| sunless | Sunless | Boss | Boss-eigener Zustand, Optik ueber Boss-Phase/Statussymbol | – | ok | ok | nicht angefasst (Boss-Agent parallel) |
| shifting | Shifting | Boss | Boss-eigener Zustand, Optik ueber Boss-Phase/Statussymbol | – | ok | ok | nicht angefasst (Boss-Agent parallel) |
| dismounted | Dismounted | Boss | Boss-eigener Zustand, Optik ueber Boss-Phase/Statussymbol | – | ok | ok | nicht angefasst (Boss-Agent parallel) |
| bGrip | - | – | – | – | ok | ok | Golem-Zustand (kein Debuff) |
| entwined | - | – | – | – | ok | ok | Zwillings-Mechanik (kein Debuff) |
| vineSeed | - | – | – | – | ok | ok | Wiedergeburt (kein Debuff) |
| acWhisper | Whispering | – | – | – | ok | ok | eigener Helden-Zustand (Acolyte) |

Weitere Quellen geprueft: Hart-Modus-Passive (hpFuneralToll, hpDeathBloom, hpVolatileFlasks …) und Biom-Affixe legen nur Standard-Debuffs (Weak, Poison, Rust …) – dadurch jetzt mit Animation am Helden.
Offen (nicht in diesem Auftrag): bwSilenced/Toll (Bell-Warden-Agent), Tooltip-Texte c3chain/c3duel, Einordnung deepmark/binding (Buff in DEBUFF_SET).
