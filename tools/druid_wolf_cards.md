# Druide (Wolf Spirit): 4 neue Angriffe, Entwurf

Überklasse **Mage**, Subklasse **Druid** (`spec:'druid'`, Einbau per `c3Add({...}, 'mage', 'druid')` wie `c3_antler`).
Grundidee: außerhalb von Wolf Spirit ein Einzeltreffer (bzw. bei Epic 3 Treffer), **in Wolf Spirit mehr Treffer mit weniger Schaden pro Treffer**, Summe gleich.
Der Vorteil in Wolf Spirit kommt über das Passiv (+5 Schaden pro Treffer gegen Weak-Gegner, `M.spirit === 'wolf'`, wirkt pro Treffer) und pro Treffer wirkende Effekte (Edelsteine, Spirit Wolf usw.).

Vorschaubilder (echter `makeCard`, nicht eingebaut): `/tmp/wolfcards/cards.png` (oben normal, unten in Wolf Spirit), `/tmp/wolfcards/variants.png` (normal/Upgrade/Foil/Foil+Upgrade), `/tmp/wolfcards/arts.png`.
Vorschau-Skript: `/tmp/wolfcards/py/render.py` (Kartendefinitionen + Wolf-Hook 1:1 übernehmbar), Bilder: `/tmp/wolfcards/py/arts.py`.

## Übersicht

| Karte | Subklasse | Seltenheit | Kosten | Normal | Wolf Spirit | Wolf gegen Weak (Ziel) |
|---|---|---|---|---|---|---|
| Snapping Jaws | Druid | Common | 1 | 6 | 3 ×2 | 16 |
| Wild Leap | Druid | Uncommon | 2 | 9, Splash | 3 ×3, Splash | 24 (Haupt-Ziel) |
| Howling Rush | Druid | Rare | 2 | 5 an ALLE | 3 ×2 an ALLE | 16 je Gegner |
| Bloodmoon Fangs | Druid | Epic | 3 | 6 ×3 | 3 ×6 | 48 |

Varianten (Upgrade / Foil / Foil+Upgrade, Foil = ×1,5 auf `dmg` und `wolfDmg`, Trefferzahl bleibt):

| Karte | Upgrade | Foil | Foil+Upgrade |
|---|---|---|---|
| Snapping Jaws | 9 / 4 ×2 | 9 / 5 ×2 | 14 / 6 ×2 |
| Wild Leap | 12 / 4 ×3 | 14 / 5 ×3 | 18 / 6 ×3 |
| Howling Rush | 7 / 4 ×2 | 8 / 5 ×2 | 11 / 6 ×2 |
| Bloodmoon Fangs | 8 ×3 / 4 ×6 | 9 ×3 / 5 ×6 | 12 ×3 / 6 ×6 |

## Karten

### Snapping Jaws (`c3_snapjaws`)
- **Subklasse:** Druid (Mage), **Common**, Kosten 1, Attack (Einzelziel)
- **Text:** `Deal 6 damage.`
  grau/grün: `In Wolf Spirit: deal 3 damage twice instead.`
- **Upgrade:** 9 damage, Wolf 4 twice (`up:{dmg:3, ax:{wolfDmg:1}}`, upText `9 damage, Wolf 4 twice`)
- **Balance:** Common Einzel 1E Median 5/E, Druiden-Vergleich Thorn Whip (6, Wolf +1 Weak). Ohne Weak gleiche Summe, gegen Weak 16 statt 11. **Auffällig:** 16 für 1 Energie ist stark, braucht aber Wolf + Weak. Bei Bedarf Wolf auf 2 ×2 senken (dann 14 gegen Weak).

### Wild Leap (`c3_wildleap`)
- **Subklasse:** Druid (Mage), **Uncommon**, Kosten 2, Attack (`atk:'splash'`, Nachbarn 50 %)
- **Text:** `Splash Attack. Deal 9 damage.`
  grau/grün: `In Wolf Spirit: deal 3 damage 3 times instead.`
- **Upgrade:** 12 damage, Wolf 4 ×3 (`up:{dmg:3, ax:{wolfDmg:1}}`)
- **Balance:** Antler Charge 9 @2 (Einzel), Arcane Explosion 12 @2 Splash (Mage-Basis). 9 Splash liegt für den Druiden passend darunter. Wolf: 3 Treffer, auch auf die Nachbarn (je 50 %, gerundet, min. 1). Gegen Weak 24 aufs Ziel.

### Howling Rush (`c3_howlrush`)
- **Subklasse:** Druid (Mage), **Rare**, Kosten 2, Attack (`aoe:true`)
- **Text:** `Area Attack. Deal 5 damage.`
  grau/grün: `In Wolf Spirit: deal 3 damage twice instead.`
- **Upgrade:** 7 damage, Wolf 4 twice (`up:{dmg:2, ax:{wolfDmg:1}}`)
- **Balance:** Rare Area 2E: Refraction Volley 5, Cloudburst 4, Suppressing Fire 4, also 5 = Median. Wolf 6 Summe je Gegner (+1). **Auffällig:** mit Toxic Web (Weak auf ALLE) 16 je Gegner, gegen 3 Gegner 48 für 2E. Starke Kombo, aber 2 Karten und Wolf-Spirit nötig. Vergleich Alpha's Call (Epic, 12 an alle Weak). Zur Sicherheit auch mit 3 Kosten (6 / 3 ×2) denkbar.

### Bloodmoon Fangs (`c3_bloodfangs`)
- **Subklasse:** Druid (Mage), **Epic**, Kosten 3, Attack (Einzelziel, `hits:3`)
- **Text:** `Deal 6 damage 3 times.`
  grau/grün: `In Wolf Spirit: deal 3 damage 6 times instead.`
- **Upgrade:** 8 ×3, Wolf 4 ×6 (`up:{dmg:2, ax:{wolfDmg:1}}`)
- **Balance:** Epic-Mehrfach 3E: Grand Larceny 6 ×3, Shadow Clone 5 ×3, Bloodstorm 6 ×4, Median ~19. 18 passt (Druide etwas unter Median). **Auffällig (stark):** in Wolf gegen Weak 48 (Upgrade 54), dazu Edelsteine 6× pro Treffer. Gewollt als Wolf-Abschluss, aber in der Balance-Sim beobachten. Notbremse: Wolf 5 Treffer statt 6 (40 gegen Weak).

## Texte bei aktivem Wolf Spirit
In Wolf Spirit zeigt die Hauptzeile schon die Wolfswerte (z. B. `Deal 3 damage twice.`). Damit nichts doppelt dasteht, wird die grüne Zeile kurz: `In Wolf Spirit: hits twice instead of once.` (Epic: `hits 6 times instead of 3 times.`). Siehe Bild `cards.png`, untere Reihe.

## Edelsteine
Nichts extra nötig, die Regeln greifen von selbst über `gemMulti(s)` (liest `s.hits`):
- außerhalb von Wolf (1 Treffer): doppelter Edelsteinwert (getestet: Value-Gem Stufe 2 → 6 wird 10)
- in Wolf (mehrere Treffer): einfacher Wert pro Treffer (3 wird 5 je Treffer)
- Epic ist immer Mehrfachtreffer, also immer einfacher Wert pro Treffer.
Alle vier Karten nehmen Schadens-, Gift-, Brand- usw. Edelsteine wie andere Angriffe. Kein Stein ohne Wirkung.

## Notiz für den Umsetzer
1. Karten per `c3Add({...}, 'mage', 'druid')` in `ev2/c30/cards.js` (Druiden-Block bei `c3_antler`), Definitionen wie in `/tmp/wolfcards/py/render.py`:
```js
const c3Tm = n => n === 1 ? 'once' : n === 2 ? 'twice' : n + ' times';
const c3WolfTxt = (s, x, b, h0) => s && s.wolfOn ? cnd(true, `In Wolf Spirit: hits ${c3Tm(x.wolfHits)} instead of ${c3Tm(h0)}.`)
  : cnd(cndOn('spirit', 'wolf'), `In Wolf Spirit: deal ${C3V(x, b, 'wolfDmg')} damage ${c3Tm(x.wolfHits)} instead.`);
c3Add({
  c3_snapjaws:  {name:'Snapping Jaws',   rarity:'common',   cost:1, type:'attack', dmg:6, ax:{wolfDmg:3, wolfHits:2}, up:{dmg:3, ax:{wolfDmg:1}}, upText:'9 damage, Wolf 4 twice', c3txt:(s, x, b) => [c3WolfTxt(s, x, b, 1)]},
  c3_wildleap:  {name:'Wild Leap',       rarity:'uncommon', cost:2, type:'attack', atk:'splash', dmg:9, ax:{wolfDmg:3, wolfHits:3}, up:{dmg:3, ax:{wolfDmg:1}}, upText:'12 damage, Wolf 4 ×3', c3txt:(s, x, b) => [c3WolfTxt(s, x, b, 1)]},
  c3_howlrush:  {name:'Howling Rush',    rarity:'rare',     cost:2, type:'attack', aoe:true, dmg:5, ax:{wolfDmg:3, wolfHits:2}, up:{dmg:2, ax:{wolfDmg:1}}, upText:'7 damage, Wolf 4 twice', c3txt:(s, x, b) => [c3WolfTxt(s, x, b, 1)]},
  c3_bloodfangs:{name:'Bloodmoon Fangs', rarity:'epic',     cost:3, type:'attack', dmg:6, hits:3, ax:{wolfDmg:3, wolfHits:6}, up:{dmg:2, ax:{wolfDmg:1}}, upText:'8 damage ×3, Wolf 4 ×6', c3txt:(s, x, b) => [c3WolfTxt(s, x, b, 3)]},
}, 'mage', 'druid');
```
   (`upText` darf statt „×3“ auch „3 times“ heißen, falls „×“ in upTexts vermieden werden soll.)
2. Foil: `'wolfDmg'` in `FOIL_FIELDS.ax` aufnehmen (nicht `wolfHits`, Trefferzahl bleibt).
3. Wolf-Tausch im Stats-Hook (nach Edelsteinen, damit Vorschau, Gegner-Schadensanzeige und Edelstein-Regel stimmen). Edelstein-/Schmiede-/Ruhm-Boni bleiben erhalten, weil nur der Grundwert ausgetauscht wird:
```js
{ const _sh = m2StatsHook; m2StatsHook = function(c, s, d){ const r = _sh.apply(this, arguments);
  if(s.ax && s.ax.wolfHits && d.char === 'mage' && S && S.heroes && inCombat()){ const h = m2Mage(c);
    if(h && h.spec === 'druid' && h.m2 && h.m2.spirit === 'wolf'){
      let b0 = d.dmg + (c.upgraded && d.up && d.up.dmg ? d.up.dmg : 0); if(isFoil(c)) b0 = Math.max(b0 + 1, Math.round(b0 * 1.5));
      s.dmg = Math.max(1, s.ax.wolfDmg + (s.dmg - b0)); s.hits = s.ax.wolfHits; s.wolfOn = 1; } }
  return r; }; }
```
   Prüfen: Celestial-Wrath-Hülle (`m2StatsHook` wird bei ~Z. 31020 schon umhüllt) bleibt unberührt. Prüfen, ob Spieleffekte, die `s.hits` nach dem Hook erhöhen (z. B. Bell-/Swig-Gem), korrekt draufaddieren.
4. Bilder: als `ART_V2[...]` (oder `CARD_ART`) eintragen, siehe unten. Alle vier neu, keine Dopplung. Hintergrundkreis wie andere Druiden-Karten.
5. Angriffs-Animation: Druiden-Angriffe laufen schon über die Spirit-Animation (Wolf: Biss, `atk2.py`). Prüfen, dass Splash/Area/Mehrfach die vorhandenen ATK_DEFS-Fälle nutzen.
6. Tests: alle 4 Varianten × Wolf an/aus, Edelstein Value 2 (normal 6→10, Wolf 3→5 pro Treffer), Splash-Nachbarn mit 3 Schaden (50 % → 2, nicht 1,5).
7. Sim-Bot: der Druiden-Bot sollte diese Karten bevorzugt in Wolf Spirit und gegen Weak-Ziele spielen. Danach Balance-Sim laufen lassen (besonders Bloodmoon Fangs und Howling Rush).
8. Namen geprüft: keine Kartennamen-Dopplung. „Pounce“ absichtlich vermieden (Morrgans Gegnerzüge „Flanking/Savage Pounce“).

## Bilder (SVG, 54×54, Inhalt ohne äußeres `<svg>`)
```js
ART_V2['c3_snapjaws'] = '<defs><linearGradient id="a2wsj1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9ab0c8"/><stop offset="1" stop-color="#4a5a78"/></linearGradient></defs><circle cx="27" cy="27" r="23" fill="#10281a"/><path d="M46 8Q53 14 51 24M42 5Q50 8 52 14" stroke="#7af0e0" stroke-width="1.5" fill="none" stroke-linecap="round" opacity=".8"/><path d="M46 44Q53 38 51 30" stroke="#7af0e0" stroke-width="1.5" fill="none" stroke-linecap="round" opacity=".8"/><path d="M24 28L48 21L44 36Q32 33 24 34Z" fill="#8a1a2a" stroke="#0a0614" stroke-width="1.4" stroke-linejoin="round"/><path d="M20 33Q30 31 45 36L43 40Q30 43 18 40Z" fill="url(#a2wsj1)" stroke="#0a0614" stroke-width="1.8" stroke-linejoin="round"/><path d="M27 33L28.5 29L30 33ZM33 33.6L34.5 29.5L36 34ZM39 34.6L40.5 31L42 35.4Z" fill="#fff8e8" stroke="#0a0614" stroke-width=".9" stroke-linejoin="round"/><path d="M5 24Q7 13 18 11L20 3L26 11Q36 11 44 16L50 20L48 22L26 28Q20 30 19 36Q11 36 6 31Z" fill="url(#a2wsj1)" stroke="#0a0614" stroke-width="2" stroke-linejoin="round"/><path d="M29 27L30.5 31.5L32 26.4ZM35 25.4L36.5 30L38 24.8ZM41 23.8L42.4 28L44 23Z" fill="#fff8e8" stroke="#0a0614" stroke-width=".9" stroke-linejoin="round"/><ellipse cx="48.5" cy="19.6" rx="2.4" ry="1.7" fill="#0a0614"/><path d="M27 17Q30 15 33 17Q30 19.5 27 17Z" fill="#ffd040" stroke="#0a0614" stroke-width="1"/><circle cx="30" cy="17" r=".9" fill="#0a0614"/><path d="M20 6L22 11L19 11Z" fill="#c87a8a" opacity=".8"/><path d="M10 19Q14 14 19 13M30 13Q37 13 42 16" stroke="#fff" stroke-width="1.1" fill="none" stroke-linecap="round" opacity=".7"/>';
ART_V2['c3_wildleap'] = '<defs><linearGradient id="a2wwl1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b8c8d8"/><stop offset="1" stop-color="#58688a"/></linearGradient></defs><circle cx="27" cy="27" r="23" fill="#10281a"/><path d="M6 40Q10 18 26 12" stroke="#7af0e0" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-dasharray="3 3" opacity=".75"/><path d="M38 42L40 37L42 42L47 43L42 45L40 50L38 45L33 43Z" fill="#ffd040" stroke="#0a0614" stroke-width="1.2" stroke-linejoin="round"/><path d="M29 46L30 43.5L31 46L33.5 47L31 48L30 50.5L29 48L26.5 47Z" fill="#ffa030" stroke="#0a0614" stroke-width="1" stroke-linejoin="round"/><path d="M49 36L50 33.5L51 36L53 37L51 38L50 40L49 38L47 37Z" fill="#ffa030" stroke="#0a0614" stroke-width="1" stroke-linejoin="round"/><path d="M12 18Q18 12 26 15L34 20Q40 22 42 28L44 34L40 33L37 28L33 30L35 36L31 35L28 29Q22 28 18 24L12 26L8 22L6 16Z" fill="url(#a2wwl1)" stroke="#0a0614" stroke-width="1.9" stroke-linejoin="round"/><path d="M34 20L40 16L41 12L43 16L48 22L46 25L41 24Z" fill="url(#a2wwl1)" stroke="#0a0614" stroke-width="1.7" stroke-linejoin="round"/><circle cx="43" cy="19.5" r="1" fill="#ffd040" stroke="#0a0614" stroke-width=".5"/><path d="M44.5 24L45.5 26.5L46.5 24.4Z" fill="#fff8e8" stroke="#0a0614" stroke-width=".7"/><path d="M12 18Q6 12 4 6Q10 10 14 14Z" fill="#8898b0" stroke="#0a0614" stroke-width="1.4" stroke-linejoin="round"/><path d="M15 16Q20 13 26 16M35 20Q38 21 39 24" stroke="#fff" stroke-width="1.1" fill="none" stroke-linecap="round" opacity=".75"/>';
ART_V2['c3_howlrush'] = '<defs><radialGradient id="a2whr1" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#fffbe0"/><stop offset="1" stop-color="#c8d0a0"/></radialGradient><linearGradient id="a2whr2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b8c8e0"/><stop offset="1" stop-color="#4a5878"/></linearGradient></defs><circle cx="27" cy="27" r="23" fill="#0e1e30"/><circle cx="15" cy="15" r="9" fill="url(#a2whr1)" stroke="#0a0614" stroke-width="1.6"/><circle cx="12.5" cy="12.5" r="1.8" fill="#b0b890" opacity=".6"/><circle cx="18" cy="18" r="1.3" fill="#b0b890" opacity=".6"/><path d="M43 7Q47 12 45 18M45 3Q51 10 48 21M47 0Q54 9 50 24" stroke="#7af0e0" stroke-width="1.7" fill="none" stroke-linecap="round" opacity=".9"/><path d="M12 52Q11 38 18 30L16 20L23 25L33 14L41 10L40 14L34 19L41 20L36 24Q29 29 29 38L31 52Z" fill="url(#a2whr2)" stroke="#0a0614" stroke-width="2" stroke-linejoin="round"/><path d="M34 19L40.2 14.6L40.6 19.8Z" fill="#8a1a2a" stroke="#0a0614" stroke-width=".9" stroke-linejoin="round"/><path d="M37.5 16.6L38.4 18.6L39.2 16Z" fill="#fff8e8"/><ellipse cx="41" cy="11.2" rx="1.6" ry="1.2" fill="#0a0614"/><path d="M25 25Q27.5 23 30 24.5Q27.5 27 25 25Z" fill="#ffd040" stroke="#0a0614" stroke-width=".9"/><path d="M17.5 22.5L19.5 25.5L17.8 26Z" fill="#c87a8a" opacity=".85"/><path d="M15 46Q14 37 19 32M26 23Q30 18 34 16" stroke="#fff" stroke-width="1.1" fill="none" stroke-linecap="round" opacity=".7"/><path d="M34 46L40 30M39 48L45 32M44 50L50 34" stroke="#0a0614" stroke-width="3.2" stroke-linecap="round"/><path d="M34 46L40 30M39 48L45 32M44 50L50 34" stroke="#ff5a5a" stroke-width="1.6" stroke-linecap="round"/>';
ART_V2['c3_bloodfangs'] = '<defs><radialGradient id="a2wbf1" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="#ff8a6a"/><stop offset="1" stop-color="#a01828"/></radialGradient><linearGradient id="a2wbf2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffaf0"/><stop offset="1" stop-color="#d8c8a8"/></linearGradient></defs><circle cx="27" cy="27" r="23" fill="#1e0e1a"/><circle cx="27" cy="27" r="13" fill="url(#a2wbf1)" stroke="#0a0614" stroke-width="1.8"/><circle cx="22" cy="22" r="2.4" fill="#c83040" opacity=".7"/><circle cx="32" cy="31" r="1.8" fill="#c83040" opacity=".7"/><path d="M19 20L26 34M24 18L31 32M29 17L35 29" stroke="#0a0614" stroke-width="3" stroke-linecap="round"/><path d="M19 20L26 34M24 18L31 32M29 17L35 29" stroke="#7af0e0" stroke-width="1.4" stroke-linecap="round"/><path d="M3 13Q27 1 51 13L49 18Q27 8 5 18Z" fill="#4a3a50" stroke="#0a0614" stroke-width="1.8" stroke-linejoin="round"/><path d="M9 16L11 24L13 14.5ZM15 13.5L18 27L21 12ZM33 12L36 27L39 13.5ZM41 14.5L43 24L45 16Z" fill="url(#a2wbf2)" stroke="#0a0614" stroke-width="1.2" stroke-linejoin="round"/><path d="M3 41Q27 53 51 41L49 36Q27 46 5 36Z" fill="#4a3a50" stroke="#0a0614" stroke-width="1.8" stroke-linejoin="round"/><path d="M9 38L11 30L13 39.5ZM15 40.5L18 28L21 42ZM33 42L36 28L39 40.5ZM41 39.5L43 30L45 38Z" fill="url(#a2wbf2)" stroke="#0a0614" stroke-width="1.2" stroke-linejoin="round"/><path d="M8 12Q27 4 46 12M16.5 15L17.5 22M34.5 14.5L35.5 22" stroke="#fff" stroke-width="1" fill="none" stroke-linecap="round" opacity=".7"/><path d="M21 22Q23 17 28 16" stroke="#ffd0c0" stroke-width="1.1" fill="none" stroke-linecap="round" opacity=".75"/>';
```

## Offene Fragen
1. Soll Wolf in der Summe wirklich gleich bleiben (Vorteil nur über Weak/Edelsteine) oder etwas mehr geben (z. B. Common 4 ×2)? Der Entwurf bleibt bewusst gleich, weil das Wolf-Passiv pro Treffer schon stark mitzieht.
2. Howling Rush: 2 oder 3 Kosten (Kombo mit Toxic Web)?
3. Bloodmoon Fangs: 6 Treffer (48 gegen Weak) so lassen oder 5?
4. Text bei aktivem Wolf: kurze grüne Zeile „hits twice instead of once.“ ok, oder die volle Zeile auch dann zeigen (steht dann doppelt da)?
