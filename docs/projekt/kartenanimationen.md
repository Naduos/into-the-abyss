# Kartenanimationen beim Ausspielen

Jede Karte bekommt beim Ausspielen ihre eigene Animation (Regel 8b), Mindestnote **4,7 von 5** je Animation, sonst neu machen.
Eigen heißt: eigenes Motiv aus Name, Bild und Wirkung der Karte. Eine andere Farbe reicht nicht.

## Was bisher geschah

- **Angriffe:** `HATK` (`ev2/c30/hero_atk/`) bewegt den Helden. Je Subklasse ein Grundschlag für Einzel, Multi, Area und Pierce, dazu wenige Schläge für einzelne Karten (`card()` im Eintrag der Klasse).
- **Skill, Block, Power:** keine Bewegung. Es erschien nur das Einheitsbild der Wirkung (Schild, Plus, Statussymbol).
- **Ältere eigene Animationen** außerhalb davon sind in `CANIM.old` eingetragen (Ende von `card_anim/core.js`), zum Beispiel die Hinrichtungen des Nightblade. Klassengesten, die viele Karten teilen (Rufe des Barbaren, Gesten des Idols, Geisterblitz des Druiden), zählen nicht als eigen.

## Konzept

**Seltenheit steigert die Wucht, nie die Qualität.** Eine Common ist genauso sauber gezeichnet und bewegt wie eine Legendary, sie hat nur weniger dahinter.

| Stufe | Bild |
|---|---|
| Common | eine Geste der Figur, ein feiner Akzent (Licht auf der Kante, Staub, ein Saum) |
| Uncommon | Geste und ein kleiner zweiter Moment |
| Rare | zwei Phasen, die aufeinander aufbauen |
| Epic | große Kulisse oder großes Bild, kleines Beben |
| Legendary | Szene um den Helden oder die ganze Gruppe, eigener Akkord |

Common bis Rare:

1. **Die Figur trägt die Karte:** Ausholen, Kontakt, Nachschwingen mit der echten Ausrüstung. Mindestens drei Haltungen, weiche Übergänge, nichts ploppt auf.
2. **Keine schwebenden Symbole** vor der Figur (Herz, Kreuz, Zusatzschild). Gegenstände gibt es nur, wenn sie in der Welt stehen und berührt oder benutzt werden, gezeichnet wie die Figur selbst.
3. **Der Effekt läuft an der Form entlang** (Plattenkante, Fuge, Klinge, Boden). Gesicht und Brust bleiben sichtbar.
4. **Ohne Namen erkennbar:** jede Karte hat eine andere Geste. Bei Zielkarten geht sichtbar etwas vom Helden zum Ziel.

Für alle Stufen:

- **Keine Wartezeit:** Die Wirkung kommt zur selben Zeit wie vorher (160 ms ohne Schaden, Kontakt der Klasse bei Angriffen). Die Animation holt in dieser Zeit aus und klingt neben dem Spiel aus. Die nächste Karte ist sofort spielbar und räumt den Rest der vorigen weg.
- **Nie drüber:** kein Vollbildblitz, Beben nur ab Epic oder bei schweren Schlägen, Glanz sehr dezent.

### Ebenen und Sichtbarkeit (eigener Punkt der Note)

- Je Effekt bewusst entscheiden: vorn, hinten oder beides. Umlaufendes (Ranke, Wind, Kette, Bodenring) immer teilen, `swirl` und `pool` machen das selbst.
- Was hinten liegt, muss deutlich über die Silhouette ragen. Beim Ritter verdeckt rechts der Schild und links der Umhang. Ragt es nicht heraus, kommt ein Teil nach vorn.
- Vorn nie vor Gesicht, Zahlen, HP-Leiste, Status oder Absicht.
- `b:1` bei Helden liegt hinter allen Helden, verdeckt also keinen Nachbarn. Große Kulissen in die Lücke stellen (`gap()` in `templar.js`).
- Mit 1, 2 und 4 Helden ansehen, in Wald und Nacht. Dunkle Kulissen brauchen nachts Licht dahinter.
- Ist der Hauptmoment bei normaler Größe nicht auf einen Blick zu sehen, höchstens 4,4 und neu machen.
- Hilfe: `python3 tools/card_anim_mess.py <subklasse> <held>` misst, wie viel Effektfläche im Höhepunkt zu sehen ist. Unter 0,5 ansehen.

**Hiebbogen:** eigene Schwungspur nur über `F.trail({part, a, b, t0, t1, w, col, core})`, sie liegt hinter dem Helden und läuft nie über Helm oder Gesicht. Breite `w` nach Seltenheit: Common/Uncommon .26 bis .4 und kurz (`t0` etwa -80), ab Rare .55 bis .66. Die Grundschläge je Subklasse stehen in `CANIM.base(spec, {steel, up, exec, shield})`.

### Kosten (Bildrate bei 4 Helden)
Prüfbefehl: `GAME=/tmp/x/g.html python3 tools/card_anim_cost.py <subklasse> <held>` (Grenzwert 75 % Mehrkosten je Karte gegenüber derselben Szene ohne Animation, zählt Prozessorbefehle und ist damit unabhängig von der Last des Rechners; noch nicht eingebaute Datei mit `--files <subklasse>`). `--bausteine` misst die Bausteine einzeln.
- **Teuer ist alles, was die Figur neu zeichnet:** `F.rim` und `F.sweep` am spielenden Helden folgen seiner Haltung (je etwa 20 bis 30 %). Davon höchstens einen Saum und ein Lichtband gleichzeitig, kurz halten, nicht über die ganze Karte.
- Säume und Lichtbänder der Mitspieler stehen still: die ersten kosten, weitere kaum. Trotzdem je Mitspieler nur eines zur Zeit.
- Nie `mask`, `clip-path` oder `filter` auf etwas, das sich im Körperteil bewegt. Lichtkanten über `F.gleam` (wandernder Verlauf, fast kostenlos), Zeichnungen über `F.on`, `F.grow`, `F.creep` (fast kostenlos).
- Alles hinter der Figur (`b:1`) kostet einmal rund 10 %, egal wie viele Teile: also ruhig zusammenlegen statt über die Zeit verteilen. Große Requisiten mit `F.mv`/`F.rise` sind billig.
- Figuren nur vermessen lassen, was die Bausteine selbst tun; kein eigenes `getBoundingClientRect` in Schleifen, kein `:has()` in Stilregeln.
- Wer `plain()` in `core.js` ändert oder eine neue Heldenfigur baut: `tests/card_anim_saum_t.py` (Saum aller Figuren punktgenau wie aus der vollen Zeichnung).

### Drei gute Beispiele (`templar.js`)

- **Lay on Hands** (Common, Ziel): Der Ritter stellt den Hammer ab, geht zum Ziel und legt die leere Hand auf. Erst bei der Berührung läuft ein grüner Saum um das Ziel. Kein Symbol, die Hand erzählt alles.
- **Battle Rhythm** (Common, selbst): Der Hammer schlägt zweimal kurz und einmal kräftig an den eigenen Schild. Jeder Schlag bringt etwas mehr Licht auf den Schildrand und einen Ring am Boden. Die gemeinsame Karte bekommt je Subklasse eine eigene Geste (Barbar stößt die Axt auf, Gladiator den Dreizack).
- **Retributive Aura** (Uncommon, selbst): Ranken laufen um die Figur, die hintere Hälfte dahinter, die vordere davor. Die Ringe liegen unter der Brust, das Gesicht bleibt frei.

## Aufbau (`ev2/c30/card_anim/`)

- `core.js` (`CANIM`): Anmeldung, Haltungen, Rahmen je Figur, Aufräumen. Reihenfolge beim Einhängen: nach `hero_atk`, dann `core`, `props`, danach die Klassen.
- `props.js` (`CAP`): gemeinsame Requisiten (Schild, Schwert, Turm, Mauer, Dorn, Ranke, Kette, Flamme, Herz, Kreuz, Wolke, Hand, Flügel, Strahl).
- `<subklasse>.js`: Haltungen, eigene Requisiten und ein Eintrag je Karte. Vorlage ist `templar.js`.

```js
CANIM.pose('templar', {guard:{w:160, D:640, tr:{…}}});          // Haltungen der Figur (Spuren wie in HATK, 0 = Wirkung)
CANIM.reg('templar', {
  karte:{p:'guard', fx(c){ c.to.drop(CAP.shield({c:'gold'}), 62, 110); c.to.ring(62, 110, 2); }, snd(c){ … }},   // ohne Schaden
  hieb:{...TW.single, atk:1, fx(c){ … }, hit(c, i, b, t){ const F = c.fr(t); F.flash(62, 90, 2); }, snd(c){ … }}  // Angriff: Clip der Klasse, eigener Treffer
});
```

- Rahmen `c.me` (Held), `c.to` (Ziel), `c.fr(figur)`, `c.party()` (ganze Gruppe). Maße in Figureinheiten: Mitte x = 62, Boden y = 157, Kopf bei etwa 45. Darüber liegen Leisten und Energie.
- Bausteine: `mv` (freie Bewegung), `rise`, `drop`, `pop`, `fly`, `seq`, `flash`, `ring`, `debris`, `dust`, `cloud`, `cut`, `crack`. `t` = Start in ms, `b:1` = hinter der Figur.
- Haltungen als Schlüsselbilder: `CANIM.keys(R0, S0)` liefert `K(dauer, [t, {hx, hy, tw, hd, R:[x, y, winkel], S:[…]}, kurve], …)`. Fehlende Werte bleiben wie im Bild davor. `p` darf eine Funktion `(held, ziel) => Clip` sein, `CANIM.dist` gibt den Abstand zum Ziel.
- An der Figur: `gleam` (Licht über Kanten), `on` (Zeichnung am Körperteil), `grow` (Dornen aus Fugen), `creep` (Ranke oder Riss auf dem Körperteil), `rim` (Farbsaum, folgt der Haltung), `sweep` (Lichtband über die Figur), `relic` (Ausrüstungsteil als Lichtbild), `echo` (Abbild einer Figur).
- Zwischen und um Figuren: `stream` (Strom vom Helden zum Ziel), `swirl` und `pool` (vorn und hinten geteilt). `c.then(ms, q => …)` startet später mit eigener Uhr. In `c.at()` keine Bausteine mit `t` benutzen, sonst zählt die Verzögerung doppelt.
- In `hit()` beginnt die Uhr beim Treffer dieses Ziels, in `fx()` ist 0 der erste Kontakt, das Ziel i folgt nach `c.tm[i]`.
- Kurzer Vorlauf einer Klasse: Bilder mit negativem `t` steigen mitten ein und enden trotzdem beim Kontakt.
- `atk:1` heißt, der Eintrag bringt selbst einen Clip mit. Bei `atk:'up'` oder `atk:'shield'` nimmt jede Subklasse ihren eigenen Schlag (`CANIM.base`, sonst `HATK`, sonst `single`), die Karte liefert nur das Motiv. So müssen gemeinsame Angriffe aussehen.
- Gemeinsame Karten einer Überklasse stehen unter `reg('knight', …)`. Requisiten müssen zu allen Subklassen passen, Haltungen fallen auf die allgemeinen zurück, wenn die Figur keine eigene hat.
- Echo des Endbosses, erzeugte Karten, Edelsteine und Koop laufen über `playCard` und brauchen nichts Eigenes. Bei Mehrfachauslösung kommt das große Bild einmal, danach ein kurzer Nachhall.

## Nächste Klasse anlegen

1. `python3 tools/kartenanim.py check <subklasse>` zeigt, was fehlt. Bilder der Karten ansehen, je Karte ein Motiv in einem Satz festlegen, doppelte Motive streichen.
2. Vier bis acht Haltungen für die Figur schreiben, dann die Karten nach Seltenheit.
3. `python3 tools/card_anim_view.py plan.json out.png` zeigt den Bogen, vergrößert ansehen, benoten, unter 4,7 neu machen.
4. `python3 tests/card_anim_t.py zeit|sonder|vier|last <subklasse> <held>`, danach `tools/card_anim_clip.py <subklasse> <hero_atk-Datei> --w … --arm …` für die Haltungen.
5. Datei in `ev2/card_anim.py` eintragen (läuft in `post29.py` nach `hero_atk.py`), bauen, `python3 tools/kartenanim.py` laufen lassen.
6. Im fertigen Spiel prüfen: `card_anim_t.py` erneut, `tests/card_anim_coop_t.py <subklasse> <held> host|gast` (zwei Fenster), `tests/card_anim_real_t.py <subklasse> <held>` (Bildrate, Licht 0/1/2, reduzierte Bewegung, 4 Helden).

## Noten Thornwarden (`card_anim/templar.js`)

Maßstab des Nutzers (5 von 5 für die Klasse insgesamt). Hier stehen nur Karten, die in ebenen_t unter 0,6 lagen; alle zehn sind im Bild abgenommen (24.12.).

| Karte | Schlüssel | Seltenheit | Note | ebenen_t | Anmerkung |
|---|---|---|---|---|---|
| Protect the Weak | protectweak | Common |  | 0,57 | im Bild abgenommen |
| Consecrated Ground | consecground | Uncommon |  | 0,57 | im Bild abgenommen |
| Divine Protection | divineprotect | Rare |  | 0,57 | im Bild abgenommen |
| Divine Bastion | divinebastion | Epic |  | 0,48 | im Bild abgenommen |
| Sacred Sanctuary | sacredsanct | Epic |  | 0,51 | im Bild abgenommen |
| Retribution Incarnate | retribincarn | Legendary |  | 0,54 | im Bild abgenommen |
| Celestial Fortress | celestialfort | Legendary |  | 0,52 | im Bild abgenommen |
| Avatar of the Guardian | avatarguard | Legendary |  | 0,53 | im Bild abgenommen |
| Holy Strike | pholystrike | Common |  | 0,45 | im Bild abgenommen |
| Smite | smite | Common | 4,8 | 0,45 | gemessen vor der Änderung c55fc576: der Strahl reicht jetzt bis zur Körpermitte |

## Noten Nightblade und gemeinsame Assassin-Karten (`card_anim/assassin.js`)

72 Karten, davon 8 gemeinsame mit eigener Geste. Je Karte 5 bis 9 Bilder vergrößert angesehen, nach den Korrekturen ein zweites Mal neben den Thornwarden-Karten gleicher Seltenheit. Nach der Durchsicht: Weg in den Rücken in vier Arten (Bodenschatten, Umhangschwung mit Schattenfahnen, Durchgleiten mit Nachbild, Satz mit Rolle), Rauchbank statt Klumpen. Shadow Clone und die bestehenden Hinrichtungen bleiben unverändert. Dazu Nacht mit zwei Helden (jede zweite Achtergruppe im Video) und Stichprobe mit 4 Helden. Eigenbewertung durch den Zeichner.

| Karte | Schlüssel | Seltenheit | Note | Handlung | Anmerkung |
|---|---|---|---|---|---|
| Evade | evade | Common | 4,8 | wiegt zur Seite weg, ein Hieb geht durch das Nachbild, das noch dort steht. Beim Verbündeten macht der dieselbe Bewegung, der Dolch gibt nur den Wink |  |
| Vanish | vanish | Common | 4,8 | wirft den Umhang hoch und fällt in sich zusammen: nur Rauch und zwei Augen bleiben |  |
| Shadow Step | shadowstep | Common | 4,8 | sinkt wie durch Wasser in den eigenen Schatten, der Schatten gleitet einen Schritt weiter und gibt ihn dort frei |  |
| Mark the Weak | markweak | Common | 4,8 | ritzt aus der Ferne ein Kreuz auf den letzten Gegner: zwei kurze Hiebe in die Luft, die Kratzer springen dort auf |  |
| Silent Approach | silentapproach | Common | 4,7 | schleicht zwei tiefe Schritte vor und zurück, die Klinge am Mund: still |  |
| Fade | fade | Common | 4,7 | der Umhang löst ihn von der Seite her auf: Stoffstreifen wehen ab, dahinter ist nichts mehr | zweiter Durchgang: sehr ruhig |
| Combo: Feint and Stab | sq_feint | Common | 4,8 | Finte: das Schattenbild stößt vor, er selbst steht längst wieder in Deckung |  |
| Cross Guard | sq_cross | Common | 4,7 | kreuzt beide Klingen vor der Brust, ein Schlag prallt daran ab |  |
| Stab | stab | Common | 4,8 | der gerade Stoß: Klinge an die Hüfte, ganzer Körper dahinter, ein Punkt |  |
| Precision | precision | Common | 4,8 | hält die Klinge ans Auge und zielt, ein Ring zieht sich auf den Punkt zusammen, dann ein kurzer Stich mitten hinein |  |
| Night Blade | nightblade | Common | 4,8 | Mondschnitt: die Klinge zieht eine Sichel, die als Mondsichel mit zwei Sternen in der Luft stehen bleibt |  |
| Throat Slit | throatslit | Common | 4,8 | huscht am Gegner vorbei; erst steht nur eine feine Linie am Hals, einen Herzschlag später öffnet sie sich |  |
| Quick Execution | quickexec | Common | 4,8 | kein Rauch, kein Tanz: Satz über den Gegner, ein senkrechter Hieb beim Landen, schon wieder daheim |  |
| Off-hand Stab | sq_t_stab | Common | 4,7 | Stich mit der Nebenhand: die nahe Hand schießt unter dem anderen Arm hervor, kurz und trocken | zweiter Durchgang: kurz und trocken |
| Main-hand Cut | sq_main | Common | 4,7 | ein einziger sauberer Zug quer über den Rücken, Klinge danach still nach unten |  |
| Twist the Knife | c3_twistknife | Common | 4,8 | sticht zu und dreht die Klinge in der Wunde: ein Wirbel aus Rot |  |
| Ambush | ambush | Common | 4,8 | aus einem Laubhaufen hinter dem Gegner bricht er hervor, beide Klingen über Kreuz |  |
| Dirty Trick | dirtytrick | Uncommon | 4,8 | greift in den Dreck, schleudert ihn dem Gegner in die Augen |  |
| Mark for Death | markdeath | Uncommon | 4,8 | ein Wurfdolch mit rotem Siegelband schlägt im letzten Gegner ein, das Band flattert |  |
| Umbral Cloak | umbralcloak | Uncommon | 4,8 | wirft den Umhang um sich: die Bahnen schlagen vorn zusammen, nur die Augen schauen heraus |  |
| Combo: Shadow Dance | shadowdance | Uncommon | 4,8 | drei Schritte in einem Atemzug: links, rechts, Mitte. Jeder lässt ein Schattenbild stehen, dann schlagen alle drei gemeinsam zu |  |
| Bait the Guard | sq_false | Uncommon | 4,8 | lässt ein goldenes Amulett an der Klinge pendeln, die Gegner schauen mit, dann schnappt er zu | 2. Durchgang, abgenommen (mind. 4,7) |
| Steel Cadence | sq_cadence | Uncommon | 4,7 | die erhobene Klinge schlägt wie ein Metronom hin und her, bei jedem Anschlag ein kurzer Ton aus Stahl |  |
| Whetted Shadow | sf_gift_nb_off | Uncommon | 4,7 | wetzt eine Klinge an der anderen: violette Funken, die Schneide wird Schatten |  |
| Shroud of Dusk | sf_gift_nb_def | Uncommon | 4,8 | zieht die Kapuze tief: Bahnen aus Dämmerlicht steigen vom Boden auf und schließen sich um ihn |  |
| Cheap Shot | cheapshot | Uncommon | 4,7 | tritt vors Schienbein und haut den Knauf hinterher: der Gegner sieht Sterne | zweiter Durchgang: lebt nur von Aufprall und Sternen |
| Combo: Open Wound | openwound | Uncommon | 4,8 | reißt mit der gezackten Rückseite der Klinge auf: der Riss klafft im Zickzack, das Blut läuft nach |  |
| Silent Kill | silentkill | Uncommon | 4,8 | taucht lautlos auf, die eine Hand zieht den Kopf zurück, die andere führt die Klinge. Kein Klirren, nur ein roter Schleier |  |
| Blink Strike | blinkstrike | Uncommon | 4,8 | zuckt in drei blauen Sprüngen im Zickzack zum Rücken des Gegners, jeder lässt einen Lichtriss |  |
| Expose | expose | Uncommon | 4,7 | hebelt mit der Klinge von hinten eine Platte ab, sie fliegt weg, darunter glüht die Blöße |  |
| Shadow Jab | shadowjab | Uncommon | 4,8 | bleibt daheim und sticht in den eigenen Schatten: der Arm mit der Klinge kommt aus dem Schatten des Gegners |  |
| Reverse Grip | sq_t_grip | Uncommon | 4,8 | wirft den Dolch in den Untergriff und schlägt ihn wie einen Eispickel von oben ein |  |
| Combo: Scissor Strike | sq_scissor | Uncommon | 4,8 | Scherenschluss: erst von oben links, dann schließen beide Klingen gegeneinander |  |
| Fan of Blades | fanblades | Uncommon | 4,8 | fächert vier Dolche in der Hand auf und schickt sie einzeln: jeder fliegt anders |  |
| Prepare | prepare | Rare | 4,8 | zieht eine Rolle Wurfmesser auf dem Boden auf, fünf springen heraus und stehen als Fächer in seiner Hand, dann wandern sie Klinge für Klinge in den Gurt |  |
| Phantom Form | phantomform | Rare | 4,8 | sein Schatten tritt aus ihm heraus, macht sich hinter ihm groß und fährt mit zwei blauen Kraftlichtern in ihn zurück |  |
| Combo: Ghost Chain | ghostchain | Rare | 4,8 | eine Geisterkette windet sich um ihn, vorn und hinten, zieht sich zu und klinkt am Dolch ein |  |
| Hunter's Mark | huntersmark | Rare | 4,9 | hinter ihm richtet sich ein Schattenwolf auf und bleckt die Zähne: ab jetzt jagt er mit |  |
| Assassination Window | assnwindow | Rare | 4,8 | eine Sanduhr so groß wie er steht hinter ihm und dreht sich um: jetzt läuft seine Zeit |  |
| Slip into Shadow | sq_t_fade | Rare | 4,7 | eine Tür aus Schatten geht hinter ihm auf, er gleitet rückwärts hinein, die zweite steht zwei Schritte weiter |  |
| Combo: Hidden Blades | sq_hidden | Rare | 4,8 | reißt den Umhang auf: innen steckt Reihe an Reihe Stahl, zwei Klingen springen heraus |  |
| Phantom Strike | phantomstrike | Rare | 4,8 | sein türkiser Geist läuft ihm voraus durch den Gegner hindurch, er selbst wartet auf der anderen Seite |  |
| Second Blade | sq_second | Rare | 4,8 | Second Blade: ein Hieb, und genau in seiner Bahn schlägt eine zweite Klinge aus Licht nach |  |
| Exposed Throat | c3_exposedthroat | Rare | 4,8 | der Kopf fliegt in den Nacken, ein waagrechter Zug, dahinter bricht der Halskragen in Stücke |  |
| Combo: Twin Assassins | twinassassins | Rare | 4,8 | Zwillinge: er kommt von hinten, sein roter Zwilling von vorn. Erst sticht der eine, dann der andere |  |
| Executioner's Mark | execmark | Rare | 4,8 | Executioner's Mark: brennt dem Gegner eine rote Raute mit Schädel auf, der zweite Hieb spaltet sie |  |
| Combo: Strike and Fade | sq_strikefade | Rare | 4,8 | Strike and Fade: der Hieb sitzt, und mit derselben Drehung zerfällt er selbst zu Schattenblättern |  |
| Death Blossom | deathblossom | Rare | 4,8 | stößt beide Klingen in den Boden, unter den Gegnern wächst eine Blüte aus Klingen, wird rot und zerspringt |  |
| Serrated Edge | serrated | Rare | 4,8 | die Sägeklinge steckt, dreimal hin und her, der Riss wird jedes Mal länger |  |
| Smoke Bomb | smokebomb | Epic | 4,8 | wirft die Bombe vor die eigenen Füße, der Rauch rollt in einer Bank über die Gegner | 2. Durchgang, abgenommen (mind. 4,7) |
| Silent Night | silentnight | Epic | 4,9 | legt den Finger an den Mund: ein großer Mond geht hinter den Helden auf, das Mondlicht legt sich schwer auf die Gegner |  |
| Veil of Night | veilnight | Epic | 4,9 | reißt ein Stück Nachthimmel wie ein Tuch hoch und wirft es über die ganze Gruppe |  |
| Combo: Killing Rhythm | killingrhythm | Epic | 4,8 | schlägt mit beiden Klingen einen Takt, Schläge laufen als rote Linie nach vorn, jeder höher als der vorige |  |
| Death Sentence | deathsentence | Epic | 4,8 | entrollt ein Todesurteil hinter dem letzten Gegner und nagelt es mit drei Dolchen fest: drei Hiebe stehen darauf |  |
| Open Season | c3_openseason | Epic | 4,9 | gibt mit gesenktem Dolch die Jagd frei: aus seinem Umhangschatten brechen Schattenhunde hervor, hetzen über den Boden und umkreisen als Jagdkreis je einen Gegner |  |
| Endless Edge | sq_endless | Epic | 4,8 | zwei Dolche fliegen in einer liegenden Acht um ihn, vorn herum und hinten herum, und hören nicht auf |  |
| Same Cut, Faster | sq_again | Epic | 4,8 | derselbe Schnitt dreimal: jeder schneller, die alten bleiben in der Luft stehen, zuletzt fallen alle zusammen |  |
| Contract Kill | contractkill | Epic | 4,8 | spießt den Vertrag mit rotem Siegel samt dem Gegner auf, das Blatt geht in Flammen auf: erledigt |  |
| Executioner's Finale | execfinale | Epic | 4,8 | roter Vorhang hinter dem Gegner, ein Lichtkegel, der letzte Hieb fällt im Rampenlicht, dann schließt sich der Vorhang |  |
| Bleed Out | c3_bleedout | Epic | 4,8 | sticht tief und zieht heraus: eine Fontäne steigt auf und fällt als Lache zu Boden |  |
| Rhythmic Strike | rhythmicstrike | Epic | 4,8 | die Klingen schlagen im Herztakt: eine rote Pulslinie läuft durch den Gegner, beim zweiten Schlag reißt sie aus |  |
| Combo: Blur of Steel | sq_blur | Epic | 4,8 | so schnell, dass man die Klinge mehrfach sieht: gestaffelte Abbilder im Fächer, bei jedem Treffer mehr |  |
| Dance of Death | danceofdeath | Legendary | 4,9 | dreht sich, seine Schatten tanzen im Kreis um ihn, und über allen hebt sich der Tod selbst aus dem Dunkel |  |
| Flawless Sequence | sq_perfect | Legendary | 4,8 | wirft fünf Dolche nacheinander in die Luft: sie bleiben hinter ihm als Stern stehen, Linien aus Licht verbinden sie |  |
| Assassinate | assassinate | Legendary | 4,9 | Neumond über dem Gegner färbt sich rot, er fällt aus ihm herab, beide Klingen voran. Die Welt steht einen Augenblick still |  |
| Final Execution | finalexec | Legendary | 4,8 | aus seinem Schatten wächst der Henker: ein riesiges Beil fällt hinter dem Gegner herab, der Hieb teilt das Bild |  |
| Killing Thrust | sq_t_thrust | Legendary | 4,8 | Lanzenstoß: die Klinge wird zur roten Lanze, der Stoß geht ganz durch den Gegner und tritt vorn wieder aus |  |
| Headsman's Verdict | ex_headsman | Legendary | 4,8 | Headsman's Verdict: er fällt das Urteil mit einem Hieb nach unten, hinter der Reihe steht der Henker auf und zieht sein Beil im Bogen durch alle. Wer darunter liegt, wird einzeln gespalten (card_anim/headsman.js) |  |
| The Final Cut | sq_final | Legendary | 4,8 | The Final Cut: die Welt wird dunkel, je Follow-up-Karte bleibt ein Nachbild stehen. Ein Schnitt durch das ganze Bild, Stille, erst beim Wegstecken der Klinge öffnet er sich und der Gegner rutscht auseinander |  |
| Death Waltz | deathwaltz | Legendary | 4,8 | letzter Tanz: jeder Schlag eine Drehung um den Gegner, die Klinge zieht ein Rad aus Licht vorn und hinten herum |  |
| Phantom Reaper | phantomreaper | Legendary | 4,9 | der Phantomschnitter: eine türkise Geistersense mäht dreimal, zuletzt steht der Tod selbst dahinter |  |
| Combo: Two-Blade Verdict | sq_crosscut | Legendary | 4,8 | Urteil der zwei Klingen: die erste zieht einen großen roten Strich, die zweite kreuzt ihn, dann glüht das Kreuz auf und bricht |  |
| Thousand Cuts | thousandcuts | Legendary | 4,9 | acht Schnitte aus wechselnden Winkeln, jeder bleibt als Lichtspur stehen, beim letzten gehen alle auf |  |

## Noten Dreamweaver und gemeinsame Eldritch-Karten (`card_anim/dreamweaver.js`)

62 Karten, davon 4 gemeinsame. Night Hag und The Dreamer Must Die behalten ihre eigene Animation. Je Karte mindestens vier Bilder angesehen, dazu die großen Karten mit vier Helden. Noch nicht freigegeben und nicht eingebaut (Eintrag in `ev2/card_anim.py` fehlt). Die gemeinsamen Karten brauchen die Haltungen give, read und veil später auch bei Acolyte und Tidecaller. Gelenke nach Regel 1h geprüft (`tests/gelenk_t.py`, alle Gestalten, Angriffe, Tod und Übergänge): keine Meldung mit den Figuren, die `HR6.arms` nutzen; Bilder vorher und nachher in `bilder/pruefung/gelenke/`.

| Karte | Schlüssel | Seltenheit | Note | Handlung | Ebenen | Anmerkung |
|---|---|---|---|---|---|---|
| Eldritch Bite | eldritchbite | Common | 4,8 | aus dem Boden unter dem Ziel klappt ein Schlund auf und schnappt um seine Beine zu | vorn |  |
| Abyssal Ward | abyssalward | Common | 4,8 | vier Fangarme steigen um den Schützling aus dem Boden und legen sich schützend um ihn: zwei hinter ihm, zwei davor | geteilt |  |
| Forbidden Lore | forbiddenlore | Uncommon | 4,8 | schlägt ein lebendes Buch auf: eine Seite schaut zurück, Zeichen steigen heraus | vorn |  |
| Veil of Madness | madnessveil | Rare | 4,7 | ein Schleier aus Nacht rollt hinter der ganzen Gruppe hoch, in seinen Falten gehen Augen auf | geteilt | neu gezeichnet (Saum und Falten) |
| Dream Seed | dreamseed | Common | 4,8 | pustet Traumsamen von der offenen Hand, zu Füßen jedes Gegners blüht eine Mondblume auf | vorn |  |
| Lullaby | lullaby | Common | 4,8 | zupft den Faden wie eine Harfe: ein Notenband wogt hinter den Gegnern her und wiegt sie | vorn |  |
| Night Whisper | nightwhisper | Common | 4,7 | ein Nachtgeist schwebt herüber, schmiegt sich an das Ohr des Gegners und flüstert hinter vorgehaltener Hand | vorn, neben dem Ziel |  |
| Pillow Fort | pillowfort | Common | 4,8 | wirft Kissen: sie stapeln sich zu einer Burg um den Schützling | vorn |  |
| Reality Is Bleeding | realitybleeds | Common | 4,8 | reißt mit einem Hieb von oben die Wirklichkeit schräg auf, aus dem Riss läuft es rot | vorn |  |
| Sleepwalk | sleepwalk | Common | 4,7 | schlafwandelt mit Mütze und geschlossenen Augen heran und sticht, ohne aufzuwachen | vorn |  |
| Whispers in the Dark | whispers | Common | 4,8 | flüstert: ein dunkles Band aus Worten schlängelt sich durch alle Ziele, überall öffnen sich Münder | vorn | Hand seitlich am Mund, beide Augen frei, ein Band aus einem Stück, kommt aus dem Mund; steht jemand vor ihr, läuft es unter seinem Gesicht über die Brust |
| Sweet Dreams | c3_sweetdreams | Common | 4,8 | streut Schlafsand über den Schützling, er rieselt golden herab und bleibt als Kranz liegen | vorn |  |
| Afterimage | dw2_afterimage | Common | 4,8 | sticht zu und ist schon fort, ihr Nachbild steht noch beim Ziel und sticht ein zweites Mal nach | vorn |  |
| Hazy Shelter | dw2_hazyshelter | Common | 4,7 | wickelt eine weiche Dunsthülle um den Schützling, drei Lagen übereinander | geteilt | Nebelringe bleiben etwas flach |
| Déjà Vu | dw2_dejavu | Common | 4,8 | eine Sternenkatze streicht an ihr vorbei, und gleich darauf noch einmal ganz genau so | geteilt |  |
| Bleeding Dream | bleeddream | Uncommon | 4,8 | pikst eine Traumblase am Ziel an: sie läuft blutrot voll und platzt | vorn |  |
| Dream Shard | dreamshard | Uncommon | 4,8 | bricht einen Splitter aus der Nacht und jagt ihn durch alle Ziele | vorn |  |
| Fade Out | fadeout | Uncommon | 4,8 | sie greift im Stand nach dem Traum und ballt die Hand, das Ziel verblasst Schicht um Schicht | hinten, ragt weit hinaus |  |
| Lucid Dream | luciddream | Uncommon | 4,7 | ein Fenster in den Traum hängt neben dem Kopf, sein Licht fällt auf den Helden | Fenster daneben, breite Strahlen hinten, schmaler vorn |  |
| Restful Sleep | restfulsleep | Uncommon | 4,8 | zählt Schäfchen: eins nach dem anderen springt im Bogen über die Füße des Schützlings | geteilt |  |
| Echo Strike | echostrike | Uncommon | 4,8 | ihr Spiegelbild tritt hinter dem Ziel hervor und sticht im selben Augenblick von der anderen Seite | vorn |  |
| Sleepless Echo | sleeplessecho | Uncommon | 4,8 | ein schlafloses Auge öffnet sich rechts oben neben dem Ziel (bei breiten Gegnern über dem Rücken) und starrt es an, drei blutunterlaufene Blicke aus Nadeln heften es fest | Auge und Nadeln vorn |  |
| Premonition | premonition | Uncommon | 4,7 | die vier Mondphasen ziehen am Ziel vorbei, der Vollmond bleibt vor der Brust stehen und schlägt ein | vorn |  |
| Daydream | c3_daydream | Uncommon | 4,8 | taucht das Öhr der Nadel in Traumlauge und pustet Seifenblasen: die größte schließt den Schützling ein und platzt | vorn |  |
| Lucid Strike | dw2_lucidstrike | Uncommon | 4,8 | klarer Schnitt: das dritte Auge öffnet sich, ein vierzackiger Stern steht im Ziel | vorn |  |
| Remember This | dw2_rememberthis | Uncommon | 4,7 | sie wickelt einen roten Faden um die aufrechte Nadel, zieht ihn fest, daraus springt eine Schleife auf | vorn |  |
| Phantom Blades | dw2_phantomblades | Uncommon | 4,8 | ein Kranz aus Geisternadeln schließt sich um das Ziel, zweimal, aus versetzten Richtungen | geteilt |  |
| Nightmare Lance | sf_gift_dw_off | Uncommon | 4,8 | stößt die Albtraumlanze in den Schatten zu ihren Füßen, sie bricht vor dem Ziel schräg aus dem Boden | vorn |  |
| Dreamquilt | sf_gift_dw_def | Uncommon | 4,8 | wirft die Flickendecke hoch und zieht sie sich bis zur Brust | vorn |  |
| Deep Slumber | deepslumber | Rare | 4,8 | das Ziel versinkt bis zu den Knien in einem Brunnen aus Nacht, der Schlaf steigt an ihm hoch | geteilt |  |
| Dream Ward | dreamward | Rare | 4,8 | spannt ein Himmelbett über die ganze Gruppe: Pfosten, Himmel mit Fransen, geraffte Vorhänge | geteilt |  |
| Night Terror | nightterror | Rare | 4,8 | das Albtraum-Ross prescht dreimal durch das Ziel: von links, von rechts, zuletzt von oben im Sprung | vorn | je Treffer ein Mahr, läuft hinter dem Gegner durch |
| Shared Slumber | sharedslumber | Rare | 4,7 | wirft dem Ziel eine Schlafmütze über, sie springt als Kopie auf die übrigen Gegner | vorn auf dem Kopf, Augen des Ziels frei |  |
| Somnambulist | somnambulist | Rare | 4,8 | spielt das Ziel wie eine Marionette: ein Spielkreuz hängt über ihm, jeder Zug an den Fäden reißt es herum | vorn |  |
| False Awakening | falseawakening | Rare | 4,8 | zeigt dem Ziel einen friedlichen Morgen im Spiegel und zerschlägt ihn mitsamt dem Ziel | vorn |  |
| Dream Snare | dreamsnare | Rare | 4,7 | zieht am Faden: ein Netz fährt unter dem Ziel hoch, schnürt sich über ihm zu und hängt am Mondhaken | geteilt | Fadenlinien recht gerade |
| Dreamcatcher | c3_dreamcatcher | Rare | 4,8 | hängt einen großen Traumfänger hinter sich auf, er dreht sich ein und fängt vorbeiziehende Träume | vorn |  |
| Shared Vision | c3_sharedvision | Rare | 4,8 | öffnet das Auge im Mond: vor der Gruppe öffnet sich ein großes Auge, von dem zu jedem Helden ein Blick fällt | Auge frei in der Lücke vor der Gruppe, Lichtringe vorn und hinten |  |
| Dream Within a Dream | dw2_dreamwithin | Rare | 4,8 | öffnet einen Rahmen, darin steht ein Rahmen, darin noch einer: ein Traum im Traum im Traum | geteilt |  |
| Rude Awakening | dw2_rudeawakening | Rare | 4,7 | ein großer Wecker schrillt neben dem Ziel und schlägt es wach | daneben und vorn |  |
| Recurring Nightmare | dw2_recurring | Rare | 4,7 | das Ding aus dem Schrank, ein gehörnter Schattenkopf, lehnt sich dem Ziel über die Schulter | daneben und vorn |  |
| Lucid Nightmare | lucidnightmare | Rare | 4,8 | gezäumter Albtraum: sie hält die Zügel, das Ross reißt sich los und beißt zu | vorn |  |
| Sleep Paralysis | sleepparalysis | Epic | 4,8 | der Alb steigt hinter dem Ziel auf und hält es mit beiden Klauen fest | geteilt | Arme setzen ohne Kante an der Schulter an |
| Collective Unconscious | unconscious | Epic | 4,8 | öffnet den Geist des Schützlings: hinter ihm wächst ein Kopf aus Sternen, in dem alle Gedanken zusammenlaufen | hinten, ragt weit hinaus |  |
| Devour Dreams | devourdreams | Epic | 4,8 | aus dem Rauch ihrer Sichel formt sich ein Mondmaul mit Nadelzähnen, saugt den Gegnern die Träume aus, schnappt zu und gibt ihr die Kraft zurück | frei in der Lücke zwischen Helden und Gegnern |  |
| Dream Eater | dreameater | Epic | 4,8 | der Baku wächst aus dem Rauch ihrer Sichel, reckt den Rüssel nacheinander zu den Gegnern und schlürft ihre Träume | frei in der Lücke zwischen Helden und Gegnern |  |
| Endless Dream | endlessdream | Epic | 4,8 | aus dem Mond bricht ein Strom aus Sternen, der ohne Ende hinter und vor allen Gegnern entlangfließt | geteilt |  |
| Thousandfold Echo | thousandecho | Epic | 4,7 | öffnet einen Fächer aus tausend Nadeln hinter sich: erst fliegt die obere Hälfte, dann die untere | vorn | Fächer ist nur kurz ganz offen |
| Echoing Assault | echoingassault | Epic | 4,8 | ihre Abbilder lösen sich der Reihe nach von ihr und stechen quer durch die ganze Linie | vorn |  |
| Between Two Worlds | betweenworlds | Epic | 4,8 | sie schwebt genau auf der Naht zwischen Tag und Nacht, der Traum des Ziels zerreißt daran zu Kraft | geteilt |  |
| Guardian of Sleep | c3_guardsleep | Epic | 4,8 | näht im Handumdrehen einen Riesenteddy, der sich hinter den Schützling setzt und die Tatzen um ihn legt | geteilt |  |
| Relive the Moment | dw2_relive | Epic | 4,8 | schließt sich in eine Schneekugel, schüttelt sie, und der letzte Augenblick spielt sich darin noch einmal ab | geteilt |  |
| Lucid Dreamer | dw2_luciddreamer | Epic | 4,8 | setzt sich im Schweben in eine Lotosblüte aus klarem Licht, die Augen zu, hellwach | geteilt |  |
| Nightmare Loop | dw2_nightmareloop | Epic | 4,8 | ein Karussell aus Albtraum-Rossen kreist endlos um die ganze Reihe, hinten herum und vorn vorbei | geteilt |  |
| Dreams of the Sleeper | sleeperdreams | Legendary | 4,8 | der Schläfer selbst: ein Riesengesicht erhebt sich wie ein Gebirge am Horizont, atmet, und sein Atem legt sich über die Gegner | hinten, ragt weit hinaus | ab dem Kinn von den Gegnern verdeckt, Gesicht frei |
| Lord of Dreams | dreamlord | Legendary | 4,8 | der Herr der Träume steigt aus dem Rauch, hebt die Hand, beugt sich vor und führt die Gegner an Fäden wie Puppen | frei in der Lücke zwischen Helden und Gegnern | Fäden in Spielgröße fein |
| Waking Nightmare | wakingnight | Legendary | 4,8 | der Nachtmahr beugt sich aus dem Rauch und schlägt zweimal von oben zu, seine Pranken greifen auch aus dem Boden | frei in der Lücke zwischen Helden und Gegnern | Gelenke rund, Hände bleiben sichtbar |
| A Thousand Sleeping Eyes | sleepingeyes | Legendary | 4,8 | aus der Finsternis hinter ihr öffnen sich nach und nach unzählige Augen, alle blinzeln gemeinsam | hinten, ragt weit hinaus |  |
| Lucidity's Last Gift | lucidgift | Legendary | 4,8 | fängt einen großen Stern, wirft ihn hoch, Strahlen und Geschenksterne fallen auf alle Helden | Stern vorn, breite Strahlen hinten, schmaler Strahl vorn |  |
| The Hour of Awakening | hourawakening | Legendary | 4,8 | eine Sonnenuhr breitet sich unter allen am Boden aus, Mondsteine wachsen ringsum, die Zeiger jagen auf die Gegner zu, beim Schlag bricht das Morgenlicht hervor | hinten am Boden unter allen, Licht dahinter | Mondsteine seitlich teils hinter den Figuren |
| Awakened Mind | dw2_awakenedmind | Legendary | 4,8 | die Hülle des Traums reißt an ihrem Rücken auf: Mondfalterflügel entfalten sich, ihr Geist ist erwacht | hinten, ragt weit hinaus |  |
| Dreamers' Pact | dw2_dreamerspact | Legendary | 4,8 | flicht einen roten Schicksalsfaden zu jedem Helden, ein gemeinsamer Traummond geht zwischen ihnen auf, ein großes Siegel schließt den Pakt | Faden, Mond und Siegel vorn, Schein hinten |  |
| Night Hag | nighthag | Epic | 4,8 | die Nachthexe erhebt sich in ganzer Größe neben dem Ziel und zieht ihre Kralle von oben durch das Ziel | Hexe neben und über dem Ziel, Kralle und Risse vorn |  |
| The Dreamer Must Die | dreamermustdie | Legendary | 4,8 | der Träumer erscheint als schlafendes Traumbild vor dem Ziel, die Nadel wächst im Flug auf Figurengröße und zerreißt ihn | Bild geteilt, Nadel und Fetzen vorn |  |

## Noten Thief (`card_anim/thief.js`)

64 Karten, davon 8 gemeinsame mit eigener Geste. Je Karte 5 bis 8 Bilder vergrößert angesehen, nach den Korrekturen neben den Thornwarden-Karten gleicher Seltenheit. Ebenen mit drei Mitspielern und drei Gegnern durchgesehen: Tür der Golden Opportunity verbreitert, Fat Purse größer und rot statt sackfarben. Hiebe nach Regel 1f durchgesehen: Cutpurse schlägt jetzt von oben statt von unten. Dazu Nacht mit zwei Helden (jede zweite Achtergruppe im Video) und Stichprobe mit 4 Helden. Eigenbewertung durch den Zeichner.

| Karte | Schlüssel | Seltenheit | Note | Handlung | Ebene | Anmerkung |
|---|---|---|---|---|---|---|
| Coin Toss | cointoss | Common | 4,7 | schnippt die Münze mit dem Daumen hoch, der Blick folgt, er klatscht sie auf den Handrücken und schaut nach | vorn | kleine Geste, trägt die große Münze |
| Light Fingers | lightfingers | Common | 4,8 | drei blitzschnelle Griffe in die Luft, jedes Mal steckt eine Münze mehr zwischen den Fingern | vorn | 2. Durchgang, abgenommen (mind. 4,7) |
| Quick Trade | quicktrade | Common | 4,7 | wirft eine Münze fort, auf derselben Bahn kommt eine blaue Energiekugel zurück in die Hand | vorn | 2. Durchgang, abgenommen (mind. 4,7) |
| Distraction | distraction | Common | 4,8 | lässt eine große Münze an der Kette pendeln, die Köpfe der Gegner gehen mit | vorn |  |
| Stolen Pouch | stolenpouch | Common | 4,7 | zieht einen prallen Beutel aus dem Mantel, wirft ihn hoch, wiegt ihn und lässt ihn über die Schulter in den Sack fallen | vorn |  |
| Duck and Roll | duckroll | Common | 4,8 | rollt sich über die Schulter ab, Staub fliegt, er kommt hinter dem Beutesack wieder hoch | vorn |  |
| Tripwire | c3_tripwire | Common | 4,8 | spannt dem Gegner einen Draht vor die Füße: zwei Pflöcke fahren in den Boden, die Schnur schnellt stramm und singt | vorn | 2. Durchgang, abgenommen (mind. 4,7) |
| Rabbit's Foot | th2_rabbitsfoot | Common | 4,8 | reibt die Hasenpfote an der Backe, grüner Klee schießt um seine Füße auf | vorn | 2. Durchgang, abgenommen (mind. 4,7) |
| Lucky Dodge | th2_luckydodge | Common | 4,8 | wirft einen großen Würfel vor das Ziel und duckt sich dahinter: der Schlag prallt am Würfel ab | vorn |  |
| Pickpocket | pickpocket | Common | 4,8 | rempelt den Gegner an und hat danach seinen Beutel in der Hand | vorn | 2. Durchgang, abgenommen (mind. 4,7) |
| Gilded Jab | tcheapshot | Common | 4,7 | gerader Faustschlag, die Goldringe drücken ein Münzmuster ein | vorn | 2. Durchgang, abgenommen (mind. 4,7) |
| Knucklebones | th2_knucklebones | Common | 4,7 | zwei Knochen hüpfen einmal auf und schlagen von unten ein | vorn | 2. Durchgang, abgenommen (mind. 4,7) |
| Stab | stab | Common | 4,7 | kurzer Stich von unten unter die Rippen, eine Münze springt heraus | vorn | schlicht |
| Precision | precision | Common | 4,8 | zielt über den Daumen und schnippt die Münze wie ein Geschoss genau ins Ziel | vorn | 2. Durchgang, abgenommen (mind. 4,7) |
| Evade | evade | Common | 4,7 | springt mit angezogenen Beinen über den Hieb hinweg | vorn |  |
| Vanish | vanish | Common | 4,8 | wirft den Sack hin und taucht kopfüber hinein: nur zwei Augen schauen aus der Öffnung | geteilt |  |
| Loaded Dice | loadeddice | Uncommon | 4,7 | schüttelt die Würfel am Ohr, wirft sie hin: sie taumeln und kippen beide schwer auf die Sechs | vorn | 2. Durchgang, abgenommen (mind. 4,7) |
| Shadow Investment | shadowinvest | Uncommon | 4,8 | sät eine Münze in seinen Schatten, ein violetter Dolch wächst daraus, er pflückt ihn | geteilt |  |
| Smokescreen Escape | smokeescape | Uncommon | 4,7 | zündet eine Rauchkugel an der Laterne, wirft sie dem Gegner vor die Füße und macht sich mit dem Sack davon | geteilt |  |
| Snare Purse | c3_snarepurse | Uncommon | 4,8 | legt einen fetten Beutel als Köder hin, die Schlinge ringsum zieht sich stramm | vorn | 2. Durchgang, abgenommen (mind. 4,7) |
| Sticky Fingers | c3_stickyfingers | Uncommon | 4,8 | klebrige Honigfäden schnellen aus den Fingern, haften am Gegner und reißen ihm etwas ab | vorn | 2. Durchgang, abgenommen (mind. 4,7) |
| Side Bet | th2_sidebet | Uncommon | 4,7 | schiebt Spielchips hinüber: sie stapeln sich vor dem Ziel, obendrauf landet der Würfel | vorn | 2. Durchgang, abgenommen (mind. 4,7) |
| Gilded Edge | sf_gift_th_off | Uncommon | 4,8 | zieht eine Münze die Klinge entlang: hinter ihr wird der Stahl zu Gold | vorn |  |
| Lucky Buckler | sf_gift_th_def | Uncommon | 4,7 | reißt einen kleinen runden Schild hoch, ein Würfel prallt daran ab und bleibt liegen | vorn |  |
| Cheap Shot | cheapshot | Uncommon | 4,7 | dreht sich ein und rammt mit dem ganzen Beutesack auf dem Rücken | vorn | schlicht; 2. Durchgang, abgenommen (mind. 4,7) |
| Cutpurse | cutpurse | Uncommon | 4,8 | schneidet drei Beutel vom Gürtel: jeder fällt und platzt auf | vorn |  |
| Mug | mug | Uncommon | 4,8 | Holzkeule von oben auf den Schädel: der Gegner sackt zusammen und sieht Sterne | vorn |  |
| Greedy Strike | greedystrike | Uncommon | 4,8 | sticht zu und dreht: das Gold rinnt an der Klinge entlang in seine Hand | vorn | 2. Durchgang, abgenommen (mind. 4,7) |
| Let It Ride | th2_letitride | Uncommon | 4,8 | tritt einen großen Würfel los; steigt er wieder hoch, kracht er noch einmal herunter | vorn | 2. Durchgang, abgenommen (mind. 4,7) |
| Hot Hand | th2_hothand | Uncommon | 4,8 | schlägt mit der brennenden flachen Hand zu: der glühende Abdruck bleibt stehen | vorn | 2. Durchgang, abgenommen (mind. 4,7) |
| Dirty Trick | dirtytrick | Uncommon | 4,7 | lässt Murmeln und Münzen unter die Füße kullern: der Gegner rutscht aus | vorn | 2. Durchgang, abgenommen (mind. 4,7) |
| Fence the Goods | fence | Rare | 4,8 | packt die Beute aus: Kelch, Leuchter und Krone wandern im Bogen hinaus, ein Schwall Münzen kommt zurück in den Sack | vorn | 2. Durchgang, abgenommen (mind. 4,7) |
| Vault Door | vault | Rare | 4,8 | zieht eine Tresortür vors Ziel, dreht das Rad, vier Riegel fahren heraus | vorn |  |
| Payday | thiefpayday | Rare | 4,8 | wirft eine Handvoll Münzen in die Luft: rechts und links wachsen die Stapel, einer höher als der andere | geteilt |  |
| Dead Man's Treasure | deadmanstreasure | Rare | 4,9 | tritt eine Schatztruhe auf: im blauen Schein steigt ein Schädel mit Edelsteinen in den Augen heraus | geteilt |  |
| Golden Opportunity | goldenopp | Rare | 4,8 | dreht einen goldenen Schlüssel in der Luft, hinter ihm geht eine Tür aus Licht auf | geteilt |  |
| Spring Blade | c3_springblade | Rare | 4,8 | tritt die Feder der Klinge hinein: Platte zuschlagen, die Klinge springt zur Probe heraus, wird gespannt | vorn | 2. Durchgang, abgenommen (mind. 4,7) |
| Sore Loser | th2_soreloser | Rare | 4,8 | der Würfel zeigt die Eins: er stampft auf, Dampf fährt aus der Kapuze | vorn |  |
| Weighted Die | th2_weighteddie | Rare | 4,8 | klopft ein Bleigewicht in den Würfel: er fällt wie ein Amboss herunter und liegt auf der Sechs | vorn |  |
| Golden Dagger | goldendagger | Rare | 4,8 | springt hoch und stößt den goldenen Dolch von oben hinein, Strahlen brechen heraus | vorn |  |
| Dirty Money | dirtymoney | Rare | 4,8 | holt tief aus dem Sack und schleudert eine Ladung verschmierter Münzen: grüner Dreck, Fliegen | vorn | 2. Durchgang, abgenommen (mind. 4,7) |
| Snake Eyes | th2_snakeeyes | Rare | 4,8 | wirft zwei Würfel: sie werden zu den Augen einer goldenen Schlange, die zubeißt | vorn | 2. Durchgang, abgenommen (mind. 4,7) |
| Prepare | prepare | Rare | 4,7 | jongliert Dietrich, Münze und Dolch und schnappt sich zwei davon | vorn | Gegenstände recht klein |
| Fat Purse | fatpurse | Epic | 4,9 | stellt den Beutesack ab, der schwillt höher als er selbst; er lehnt sich dran und klopft drauf | geteilt |  |
| Gem Dealer | gemdealer | Epic | 4,8 | wirft einen Rohstein hoch, spaltet ihn mit dem Dolch, der Edelstein bleibt funkelnd in der Luft stehen | vorn |  |
| High Roller | highroller | Epic | 4,8 | setzt sich mit Schwung den Zylinder auf und wirft einen einzigen großen Würfel | vorn |  |
| Riches to Power | richespower | Epic | 4,8 | die Faust wird zu Gold: er stößt sie nach oben, Münzen steigen in einer Spirale mit | geteilt | 2. Durchgang, abgenommen (mind. 4,7) |
| Black Market Deal | blackmarket | Epic | 4,8 | klappt hinter sich einen Marktstand auf: gestreifte Plane, Laternen, vorn die Kiste mit Ware | geteilt | öffnet im Spiel ein Fenster, das die letzten Augenblicke verdeckt |
| Decoy Chest | c3_decoychest | Epic | 4,8 | schiebt dem Gegner eine Truhe hin: der Deckel klappt auf, Augen und Zähne blitzen, zu | vorn |  |
| Grand Theft | c3_grandtheft | Epic | 4,8 | wirft ein Fangseil, angelt dem Gegner die Krone vom Kopf und setzt sie sich selbst auf | vorn | 2. Durchgang, abgenommen (mind. 4,7) |
| Hot Dice | th2_hotdice | Epic | 4,8 | bläst in die Faust: zwei Würfel fangen Feuer und umkreisen ihn als Flammenring | geteilt |  |
| All In | th2_allin | Epic | 4,8 | schiebt alles, was er hat, mit dem ganzen Arm nach vorn: Stapel, Chips, Würfel | vorn | 2. Durchgang, abgenommen (mind. 4,7) |
| Grand Larceny | larceny | Epic | 4,8 | saust maskiert dreimal durch den Gegner, vor, zurück, vor, und nimmt jedes Mal ein größeres Stück mit | vorn |  |
| Midas Touch | midas | Epic | 4,9 | legt die goldene Hand auf: der Gegner erstarrt zu Gold, dann springt die Schicht ab | vorn |  |
| Smoke Bomb | smokebomb | Epic | 4,8 | lässt eine Reihe kleiner Rauchkugeln über den Boden hüpfen, vor jedem Gegner geht eine hoch, er taucht hinter der letzten ab | geteilt |  |
| The King's Vault | kingsvault | Legendary | 4,9 | stampft auf: Goldbarren schlagen hinter ihm Reihe um Reihe zur Pyramide auf, die Krone fällt obenauf | geteilt |  |
| Golden Contract | goldencontract | Legendary | 4,8 | entrollt den Vertrag, unterschreibt mit großem Schwung, drückt das Siegel darauf | vorn |  |
| The Golden Empire | goldenempire | Legendary | 4,9 | hebt den Arm: hinter ihm wächst ein goldenes Schloss aus dem Boden, das Banner entrollt sich | geteilt |  |
| House of Traps | c3_houseoftraps | Legendary | 4,9 | reißt an den Schnüren in seiner Faust: vor jedem Gegner klappt ein Fangeisen auf, Stacheln fahren hoch | vorn | 2. Durchgang, abgenommen (mind. 4,7) |
| Lady Luck | th2_ladyluck | Legendary | 4,9 | die Eins wird zur Sechs: ein riesiges Kleeblatt öffnet sich hinter ihm, ein Heiligenschein schwebt über der Kapuze | geteilt |  |
| Shared Fortune | th2_sharedfortune | Legendary | 4,8 | wirft seine Münze hinter die Gruppe: ein Glücksrad dreht sich, zu jedem Helden fliegt ein eigener Würfel | geteilt |  |
| King's Ransom | kingsransom | Legendary | 4,8 | fesselt den Gegner Schlag um Schlag: Kette, Kette, dann das gekrönte Schloss | vorn | 2. Durchgang, abgenommen (mind. 4,7) |
| Millionaire's Gambit | millionaire | Legendary | 4,8 | wirft erst Goldstücke, dann Edelsteine: jeder Einsatz größer, der letzte ist ein Diamant | vorn | 2. Durchgang, abgenommen (mind. 4,7) |
| Break the Bank | th2_breakbank | Legendary | 4,9 | der Beutesack kracht gegen eine Tresortür vor dem Gegner: sie birst, das Gold bricht heraus | vorn |  |

## Noten Barbarian (`card_anim/barbarian.js`)

66 Karten, je Karte 6 bis 9 Bilder vergrößert neben den Thornwarden-Karten gleicher Seltenheit angesehen. Nach der Durchsicht im Hauptchat neu: Blutwoge (bricht mit Krone, vorn und hinten geteilt), Schreie (volle Bögen aus dem offenen Mund, Boden geht mit), Drehungen (voller Rundschlag der Axt statt gestauchter Figur). Alle Karten im Video mit drei Gegnern und Mitspieler, abwechselnd Wald und Nacht; fünf Karten in den Wutstufen 1 bis 3. Eigenbewertung durch den Zeichner. 23.12. Axtführung nach Regel 1f neu: alle Axtschläge kommen von oben oder schräg über die Schulter (kein Rundschlag aus der Hüfte mehr), beide Fäuste am Stiel, Blatt vor dem Gegner; Ebenen aller 66 Karten mit Mitspieler und drei Gegnern nachgemessen (mindestens die Hälfte des Effekts sichtbar, meist über 60 %).

| Karte | Schlüssel | Seltenheit | Note | Handlung | Anmerkung |
|---|---|---|---|---|---|
| Axe Cleave | axecleave | Common | 4,7 | Diagonalhieb, eine große rote Sichel | Wucht 4,7 (24.12. neu) |
| Reckless Swing | recklessswing | Common | 4,7 | heller Ring in Hüfthöhe, Ziel fliegt weit | Wucht 4,7 (24.12. neu) |
| Blood Rush | bloodrush | Common | 4,7 | ballt die Faust vor sich, das Blut schießt durch den Arm bis in die Brust, dann reißt er die Faust hoch | Adern am Arm klein, der Farbsaum trägt den Moment |
| Savage Roar | savageroar | Common | 4,8 | beugt sich vor und brüllt die Gegner an, der Schall rollt flach über den Boden zu ihnen | Axt aufrecht zur Seite gestellt |
| Deep Wound | deepwound | Common | 4,7 | Axt steckt, Stiefel dagegen, reißt sie heraus | Wucht 4,7 (24.12. neu) |
| Blood Feast | bloodfeast | Common | 4,9 | zieht eine Keule vom Gürtel, beißt ab, kaut, wirft den Knochen weg |  |
| Wild Charge | wildcharge | Common | 4,7 | Schulterrammstoß hebt das Ziel aus | Wucht 4,7 (24.12. neu) |
| War Cry | bwarcry | Common | 4,8 | setzt das Kriegshorn an und bläst, die Töne steigen schräg nach oben und zünden die Schneiden der Axt |  |
| Bloodletting | bloodletting | Common | 4,8 | legt die Axt quer und zieht den Unterarm über die Schneide: es tropft, die Lache unter ihm glüht auf |  |
| Bloodied Advance | bloodiedadv | Common | 4,7 | Blutspuren, Axthaken, Kopfstoß | Wucht 4,7 (24.12. neu) |
| Thunderous Bellow | wc_bellow | Common | 4,8 | stampft auf und brüllt nach oben: die Erschütterung läuft unter den Gegnern durch und wirft Brocken hoch | stößt das Stielende auf den Boden |
| Open Veins | bb_openveins | Common | 4,7 | fängt das Blut an seinem Arm in der Faust und schleudert es dem Ziel ins Gesicht |  |
| Bloodletter | bloodletter | Uncommon | 4,7 | waagerechter Halsschnitt, Blutfächer | Wucht 4,7 (24.12. neu) |
| Unrelenting Rage | unrelenting | Uncommon | 4,8 | ballt die Faust, sie fängt Feuer, er hält sie hoch und lässt nicht nach |  |
| Berserker's Charge | berserkcharge | Uncommon | 4,8 | schleifende Axt zieht Feuerspur, Ziel brennt | Wucht 4,8 (24.12. neu) |
| Intimidating Presence | intimidating | Uncommon | 4,8 | tritt vor, senkt den Kopf und starrt: hinter ihm wächst sein Schatten, die Gegner weichen | nachts mit rotem Rand nachgebessert |
| Blood Pact | bbloodpact | Uncommon | 4,8 | schneidet sich in die Hand und schlägt sie auf den Boden: der Blutkreis leuchtet, zwei Runen steigen auf |  |
| Bone Crusher | bonecrusher | Uncommon | 4,7 | hoher Sprung, Axt senkrecht auf den Schädel, Ziel platt | Wucht 4,8 (24.12. neu) |
| Last Stand | blaststand | Uncommon | 4,8 | drei Pfeile stecken in seiner Brust; er spannt sich an und sie brechen heraus |  |
| Blood Recovery | bloodrecovery | Uncommon | 4,8 | zieht vergossenes Blut mit der Hand vom Boden zurück in sich hinein, die Wunde an der Brust schließt sich |  |
| Brutal Drag | brutaldrag | Uncommon | 4,8 | Kettenhaken reißt das Ziel im Bogen heran | Wucht 4,7 (24.12. neu) |
| Blood for Blood | bloodforblood | Uncommon | 4,8 | schlägt sich mit der Faust an die Brust: das Blut spritzt heraus und kreist um ihn |  |
| Scent of Blood | c3_scentblood | Uncommon | 4,8 | reckt die Nase vor und wittert: rote Duftfäden ziehen von den Gegnern zu ihm |  |
| Bloodforged Fury | sf_gift_bb_off | Uncommon | 4,8 | legt die Axt quer und zieht den Wetzstein über die Schneide, Funken sprühen, die Schärfe blitzt |  |
| Bloodforged Resolve | sf_gift_bb_def | Uncommon | 4,8 | stößt den Axtstiel auf und brüllt den Schildwall herbei: vor jedem Helden stellt sich ein gehörnter Helm auf Stahl | Schild steht vor den Beinen |
| Echoing Cleave | wc_echocleave | Uncommon | 4,7 | einhändig, dann zwei wachsende goldene Geisteräxte | Wucht 4,7 (24.12. neu) |
| Rally the Warband | wc_rally | Uncommon | 4,8 | reißt die Axt mit beiden Händen in die Höhe, hinter jedem Helden schießt ein Feldzeichen aus dem Boden |  |
| Executioner's Axe | execaxe | Rare | 4,8 | riesige Stahlaxt fällt wie ein Fallbeil mit | Wucht 4,8 (24.12. neu) |
| Blood Rage | bloodrage | Rare | 4,8 | schüttelt den Kopf, bis er brennt: eine große Flamme steht hinter dem Schädel |  |
| Rampage | brampage | Rare | 4,7 | Stielstoß, Tritt, Sprunghieb | Wucht 4,7 (24.12. neu) |
| Bloodlust | bbloodlust | Rare | 4,8 | leckt das Blut von der Klinge, dann schlagen drei Kraftwellen durch ihn |  |
| Fearless | fearless | Rare | 4,8 | breitet die Arme aus und brüllt mit offener Brust: die Schattenhände der Angst zerstieben an ihm |  |
| Carnage | carnage | Rare | 4,8 | Salto, Sägeblatt fräst im Ziel | Wucht 4,8 (24.12. neu) |
| Blood Transfusion | transfusion | Rare | 4,7 | zwei Herzen: das Blut läuft vom schwachen in das starke, der Schlag geht durch den ganzen Körper | zwei Herzen sind Bildzeichen, aber in den Händen gehalten |
| Unstoppable | bunstoppable | Rare | 4,9 | eine Mauer wächst vor ihm hoch, er geht mit der Schulter hindurch |  |
| Blood-Crazed Charge | crazedcharge | Rare | 4,7 | Blutwirbel hebt das Ziel | Wucht 4,8 (24.12. neu) |
| Ruinous Cleave | ruinouscleave | Rare | 4,8 | Bodenhieb, Blutstacheln, Blut strömt zurück | Wucht 4,7 (24.12. neu) |
| Tear Open | c3_tearopen | Rare | 4,7 | bloße Hand reißt die Wunde quer auf | Wucht 4,7 (24.12. neu) |
| Blood Howl | wc_howl | Rare | 4,9 | wirft den Kopf in den Nacken und heult: hinter ihm geht ein roter Mond auf, den Gegnern tropft das Blut |  |
| Rising Chorus | wc_chorus | Rare | 4,9 | stimmt den Kriegsgesang an: zwei Ahnen aus Licht singen links und rechts hinter ihm mit, Wärme strömt zu den Helden |  |
| Sanguine Cleave | bb_sanguine | Rare | 4,7 | Fernhieb, zwei Blutsicheln, Bodenfurche | Wucht 4,7 (24.12. neu) |
| Blood Tide | bb_bloodtide | Rare | 4,8 | hebt die Arme: hinter ihm steigt eine Blutwoge auf und legt sich um seine Beine |  |
| Mountain Splitter | mountainsplit | Epic | 4,8 | Berg spaltet sich, Hälften stürzen | Wucht 4,8 (24.12. neu) |
| Endless Fury | endlessfury | Epic | 4,8 | stampft auf, ein Feuerring schließt sich um ihn und dreht sich |  |
| Bloodstorm | bloodstorm | Epic | 4,7 | drei Hiebe unter der Blutwolke, vierter mit Blutsäule | Wucht 4,8 (24.12. neu) |
| Berserker's Heart | berserkheart | Epic | 4,8 | greift sich an die Brust: das brennende Herz schlägt sichtbar, zwei Hörner aus Glut wachsen über ihm |  |
| Rupture | rupture | Epic | 4,7 | Dornstoß, glühende Risse, Berststern | Wucht 4,8 (24.12. neu) |
| Warpath | warpath | Epic | 4,7 | zieht sich mit der Hand die Kriegsbemalung durchs Gesicht, sie leuchtet; dann brüllt er drei Krallenspuren in die Luft | Krallen ziehen kurz über die Axtklinge |
| Blood Reaper | bloodreaper | Epic | 4,8 | riesige Blutsense mäht das Ziel heran | Wucht 4,7 (24.12. neu) |
| Blood-Soaked Frenzy | soakedfrenzy | Epic | 4,7 | hält die blutige Axt über sich, das Blut läuft über Haar, Gesicht und Brust, darunter glühen die Augen auf | Axt waagerecht, Energiekugeln frei |
| Butcher's March | butchermarch | Epic | 4,7 | Stampfanlauf mit Kratern, Hieb, Stiefeltritt | Wucht 4,8 (24.12. neu) |
| Reclaim the Blood | reclaimblood | Epic | 4,8 | kniet nieder, das Blut fließt von allen Seiten in seine offene Hand und wird dort zum Herzen, er drückt es an die Brust |  |
| Ironless Berserker | ironless | Epic | 4,9 | spannt sich an und sprengt die eigene Rüstung vom Leib: Brustplatte, Schulterstücke und Schienen fliegen |  |
| Unquenchable Blood | unquenchable | Epic | 4,8 | leert einen Kelch, der nicht leer wird: es läuft über, über Bart und Brust, und der Durst bleibt | trinkt aus der freien Hand, Kelch vor dem Bart |
| Blood Reservoir | reservoir | Epic | 4,8 | zerschlägt den gefüllten Krug vor sich am Boden: das Blut steigt als Schildkuppel um ihn auf |  |
| Call of the Clans | wc_clans | Epic | 4,9 | rammt die Axt in den Boden und bläst zum Krieg: hinter jedem Helden wachsen zwei Banner, die Klingen glühen |  |
| Warlord's Rhythm | wc_rhythm | Epic | 4,8 | setzt eine Kriegstrommel vor sich und schlägt mit beiden Fäusten den Takt, jeder Schlag geht als Welle über den Boden |  |
| Worldbreaker | worldbreaker | Legendary | 4,8 | Feuerkomet, Riss unter der ganzen Reihe | Wucht 4,9 (24.12. neu) |
| Unbound Berserker | unbound | Legendary | 4,9 | Ketten legen sich um Arme und Brust und halten ihn fest, er zerreißt sie; die Glieder fliegen, rote Glut bricht aus |  |
| Feast of Blood | feastofblood | Legendary | 4,8 | sinkt mit offenen Armen auf ein Knie: das Blut aller Gegner strömt in ihn, dann steht er auf, hell und heil |  |
| Apocalypse | apocalypse | Legendary | 4,8 | Flammenschädel, zweiter Hieb mit Lava | Wucht 4,9 (24.12. neu) |
| Avatar of Rage | avatarrage | Legendary | 4,9 | er wird zum Zorn selbst: hinter ihm richtet sich ein gehörnter Riese aus Glut auf und brüllt mit ihm | Hörner rahmen die Energiekugeln, verdecken sie nicht |
| Blood Apocalypse | bloodapoc | Legendary | 4,8 | befehligte Blutwelle bricht über das Ziel | Wucht 4,8 (24.12. neu) |
| The Last Drop | lastdrop | Legendary | 4,8 | entkorkt mit den Zähnen die Phiole und lässt den letzten Tropfen fallen: Stille, dann schlägt er in ihm ein |  |
| Roar That Shakes the Mountain | wc_mountain | Legendary | 4,9 | ein Schrei, der Berge spaltet: hinter den Gegnern wächst ein Gipfel, reißt in der Mitte auf und Brocken fallen auf sie | Axt aufrecht zur Seite gestellt |
| Thousand-Throat Echo | wc_thousand | Legendary | 4,8 | tausend Kehlen: hinter ihm antworten Reihe um Reihe die Krieger, jeder Schrei rollt als eigene Welle vor | Chor wird nach 260 ms von den wiederholten Schreien abgelöst |

## Noten Gladiator (`card_anim/gladiator.js`)

59 Karten, je Karte 6 bis 8 Bilder vergrößert angesehen (Wald, ein Held) und neben die Thornwarden-Karten gleicher Seltenheit gehalten. Alle Karten im Video mit drei Gegnern und Mitspieler, abwechselnd Wald und Nacht. Schallwelle vom Schild, Pulsschlag und beide Totenschädel überarbeitet. Bereits vorhandene eigene Animationen (gbarrage, gaegiscata) unverändert. Eigenbewertung durch den Zeichner. 23.12. Ebenen nach Regel 8b neu: acht Karten, die er selbst verdeckte, sind jetzt vorn und hinten geteilt; Schildschläge, Henkersbeil und Riesenschild liegen vor dem Gegner.

| Karte | Schlüssel | Seltenheit | Note | Handlung | Anmerkung |
|---|---|---|---|---|---|
| Shield Up | gshieldup | Common | 4,8 | reißt den Schild vor Gesicht und Brust hoch, der Stern blitzt, er stemmt sich dagegen |  |
| Counterattack | gcounterattack | Common | 4,7 | fängt den Hieb erst mit dem Schild ab, dass es funkt, dann sticht er durch die Lücke | Parade ist kurz |
| Arena Guard | garenaguard | Common | 4,8 | stellt sich ins Tor: hinter ihm wächst ein Steinbogen der Arena aus dem Sand, der Schild schließt die Mitte |  |
| Crowd Favorite | gcrowdfav | Common | 4,8 | verneigt sich, von den Rängen fliegen Rosen |  |
| Defensive Stance | gdefstance | Common | 4,8 | duckt sich hinter den Schild und legt den Dreizack über den Rand, bereit zum Stich |  |
| Trident Jab | gquickjab | Common | 4,7 | geduckt: ein kurzer schneller Stich schräg von unten, drei Lichtpunkte an den Zinken | bewusst knapp, drei kurze Stiche; 2. Durchgang, abgenommen (mind. 4,7) |
| Challenge the Crowd | gchallcrowd | Common | 4,8 | schlägt mit dem Schaft auf den Schild und winkt die Gegner heran |  |
| Arena Veteran | gveteran | Common | 4,8 | zieht den Helm gerade, der Busch schlägt aus, alter Lorbeer wächst um ihn |  |
| Finishing Move | gfinishing | Common | 4,7 | Sprung über das Ziel, der Dreizack nagelt es am Boden fest und bleibt einen Augenblick stecken | 2. Durchgang, abgenommen (mind. 4,7) |
| Shield Slam | gshieldbash | Common | 4,8 | der Schild prallt mit der ganzen Fläche auf, sein Stern bleibt als Abdruck stehen |  |
| Crowd Pleaser | c3_crowdpleaser | Common | 4,8 | wirbelt den Dreizack über der Hand, sticht zu, und die Ränge werfen Rosen und Münzen |  |
| Throw the Gauntlet | c3_gauntlet | Common | 4,8 | zieht den Panzerhandschuh und wirft ihn dem Gegner vor die Füße | 2. Durchgang, abgenommen (mind. 4,7) |
| Lunge | c3_lunge | Common | 4,8 | tiefer Ausfallschritt, der ganze Körper streckt sich in eine Linie |  |
| Riposte | griposte | Uncommon | 4,8 | lenkt den Hieb am Schild vorbei und stößt mit dem Schaftende nach, zwei Klingenlichter kreuzen sich |  |
| Combat Momentum | gcombatmom | Uncommon | 4,8 | tänzelt links, rechts, der Schild lädt sich blau auf und ein Blitz springt vom Rand in den Dreizack |  |
| Gladiator's Challenge | gglchallenge | Uncommon | 4,8 | senkt den Dreizack und zeigt der Reihe nach auf die Gegner, dann rammt er ihn neben sich in den Sand |  |
| Punishing Blow | gpunishing | Uncommon | 4,7 | reißt den Schild über den Helm und schmettert ihn mit der Kante herunter |  |
| Sandstorm Tactics | gsandstorm | Uncommon | 4,8 | tritt Sand hoch und dreht den Umhang: ein Wirbel verschluckt ihn, nur der Dreizack blitzt heraus | 2. Durchgang, abgenommen (mind. 4,7) |
| Duelist's Rhythm | gduelist | Uncommon | 4,8 | schlägt den Takt: Schaft, Schild, Schaft. Jeder Schlag wirft einen Ring, der letzte zwei gekreuzte Klingenlichter | 2. Durchgang, abgenommen (mind. 4,7) |
| Arena Bloodshed | gbloodshed | Uncommon | 4,8 | bohrt den Dreizack hinein und zieht das Blut am Schaft entlang zu sich | 2. Durchgang, abgenommen (mind. 4,7) |
| Unshaken | gunshaken | Uncommon | 4,8 | stemmt sich ein, drei Druckwellen brechen an ihm, hinter ihm steht der Fels |  |
| Momentum Breaker | gmombreaker | Uncommon | 4,9 | sprengt die eigene Deckung ab: blaue Schildsplitter schießen mit dem Stich ins Ziel |  |
| Shieldstrike | gshieldstrike | Uncommon | 4,8 | drei Schilde aus Licht laufen ihm voraus, der echte schlägt als letzter ein |  |
| Tactical Opening | gtactical | Uncommon | 4,7 | zeichnet mit den Zinken einen Plan in den Sand: Linie, Pfeil, Kreuz beim Gegner | Linie im Sand, ruhigste Karte der Klasse |
| Prize Fighter | c3_prizefighter | Uncommon | 4,8 | fängt mit dem Schild den Preis der Ränge: ein praller Beutel plumpst hinein, Münzen spritzen |  |
| False Opening | c3_feint | Uncommon | 4,8 | lässt eine Lücke: sein Trugbild öffnet links die Deckung, er selbst steht geduckt rechts dahinter |  |
| Press the Advantage | c3_press | Uncommon | 4,7 | zwei Stöße hintereinander treiben den Gegner zurück, Pfeile aus Licht laufen am Boden mit | zweiter Stoß nur wenig anders; 2. Durchgang, abgenommen (mind. 4,7) |
| Crowd's Verdict | sf_gift_gl_off | Uncommon | 4,8 | stößt den Dreizack zum Himmel, die Ränge richten: ein goldener Dreizack fällt auf das Ziel | goldener Dreizack kommt kurz hinter der Lebensleiste hervor; 2. Durchgang, abgenommen (mind. 4,7) |
| Gilded Scutum | sf_gift_gl_def | Uncommon | 4,8 | ein vergoldetes Scutum fällt vom Himmel und steht vor ihm im Sand |  |
| Champion's Strike | gchampstrike | Rare | 4,8 | Meisterstoß: hoher Sprung, goldener Dreizack, beim Aufprall springt der Siegerkranz auf |  |
| Iron Gladiator | gironglad | Rare | 4,9 | schlägt mit der Faust auf Helm und Brust: Eisen legt sich Platte um Platte auf ihn, hinter ihm steht der große Helm |  |
| Arena Dominance | garenadom | Rare | 4,8 | pflanzt das Banner der Arena, dreht den Dreizack zu den Rängen, alle Gegner sehen her |  |
| Bloodied Champion | gbloodchamp | Rare | 4,8 | blutender Gladiator senkt den Kopf und rammt den Helm hinein |  |
| Perfect Defense | gperfectdef | Rare | 4,9 | Schild steht, Facette um Facette schließt sich ein Diamant um ihn | vordere Facetten als klares Glas vor ihm, hintere dahinter |
| Gladiator's Endurance | gendurance | Rare | 4,8 | geht erschöpft in die Knie, das Herz schlägt zweimal, er drückt sich am Dreizack hoch | Umriss pocht statt Pulslinie; 2. Durchgang, abgenommen (mind. 4,7) |
| Crushing Counter | gcrushcounter | Rare | 4,8 | blockt, geht tief und reißt den Schild von unten hoch: das Ziel hebt ab | 2. Durchgang, abgenommen (mind. 4,7) |
| Battle Adaptation | gadapt | Rare | 4,8 | dreht den Schild einmal um die Hand: Rot läuft links herum, Blau rechts herum | 2. Durchgang, abgenommen (mind. 4,7) |
| Shield Explosion | gshieldexpl | Rare | 4,9 | rammt den Schild hinein, seine ganze Kraft platzt in Ringen und Platten nach außen |  |
| Sponsor's Favor | c3_sponsor | Rare | 4,8 | unterschreibt: der Vertrag rollt sich auf, das Siegel klatscht darauf, Goldstücke folgen |  |
| Single Combat | c3_single | Rare | 4,8 | wirft den Handschuh, um beide schließt sich ein brennender Kreis im Sand |  |
| To the Death | c3_todeath | Rare | 4,8 | küsst die Schneide, zieht eine Linie in den Sand: bis hierher, bis zum Tod. Ein Schädel steigt vor ihm aus der brennenden Linie | Schädel mit gekreuzten Dreizacken steigt vor ihm aus der brennenden Linie; 2. Durchgang, abgenommen (mind. 4,7) |
| Testudo | gtestudo | Rare | 4,8 | Schildkröte: vor ihm, über ihm, neben ihm rasten rote Scuta ein, bis nur Speerspitzen herausschauen |  |
| Colosseum Champion | gcolosseum | Epic | 4,8 | hebt den Pokal, hinter ihm wächst die Tribüne | Pokal vor dem Schild, Tribüne ragt über Kopf und Seiten hinaus |
| Endless Duel | gendlessduel | Epic | 4,8 | Duell ohne Ende: jeder Treffer zieht eine Schleife der liegenden Acht um beide, die letzte schließt sie | 2. Durchgang, abgenommen (mind. 4,7) |
| Unbreakable Champion | gunbchamp | Epic | 4,9 | der goldene Schild rastet vor ihm ein, dreimal prallt etwas ab, die Krone setzt sich darauf | goldener Riesenschild steht vor ihm, Krone sitzt auf dem Schildrand |
| Crowd's Roar | gcrowdroar | Epic | 4,9 | breitet die Arme aus, der Jubel der Ränge läuft als Welle von links nach rechts und trägt ihn hoch | erste Reihe jubelt vor ihm, zwei Reihen dahinter |
| Grand Counter | ggrandcounter | Epic | 4,8 | drei Klingen prallen in den Schild, er wirft sie zurück und stößt selbst hinterher |  |
| Arena Execution | garenaexec | Epic | 4,8 | Hinrichtung: er springt, über ihm fällt das Beil der Arena in einer Linie mit dem Dreizack | Beil schlägt vor dem Gegner ein; 2. Durchgang, abgenommen (mind. 4,7) |
| Master of Combat | gmaster | Epic | 4,8 | Stich links, Stich rechts, beide bleiben als Lichtbilder stehen, dann stößt er den glühenden Dreizack hoch |  |
| Counterhit | gcounterhit | Epic | 4,8 | aus dem Schild fahren Stacheln, ein fremdes Schwert zerbricht daran |  |
| Coup de Grâce | c3_coup | Epic | 4,8 | Gnadenstoß: alles hält still, ein einzelner senkrechter Lichtstrich, dann rieseln Rosenblätter und eine Krone rollt |  |
| Thumbs Down | c3_thumbs | Epic | 4,9 | streckt die Faust vor und wartet auf das Urteil: neben dem Duellgegner ruckt der Daumen; zeigt er nach unten, stürmt er los und vollstreckt, sonst zeigt er nach oben | Daumen dreht je nach Ausgang, danach vollstreckt er selbst |
| King of the Arena | gking | Legendary | 4,9 | legt den roten Königsmantel um, die Krone sinkt auf den Helm, hinter ihm steht der Thron | Krone fällt kurz hinter den Energiekugeln |
| Final Showdown | gshowdown | Legendary | 4,9 | letzter Akt: zwei Gladiatoren aus Licht laufen gegeneinander, Blitze zwischen ihnen, dann reißt der Stoß alles auf |  |
| The People's Champion | gpeople | Legendary | 4,8 | kniet ab, die Ränge werfen Herzen, sie schließen einen Kreis um ihn und werden zu Schilden aus Licht | Herzenkreis vorn und hinten geteilt, erste Reihe vor ihm; 2. Durchgang, abgenommen (mind. 4,7) |
| Titan's Shieldstrike | gtitanstrike | Legendary | 4,9 | der Schild wächst zum Turm aus Gold und schiebt die ganze vordere Reihe | Riesenschild prallt vor dem Gegner auf, gibt ihn schnell wieder frei |
| Undefeated | c3_undefeated | Legendary | 4,8 | Lorbeerkranz und roter Stern stehen über ihm, das Band wickelt sich um ihn, er stößt den Dreizack in den Himmel |  |
| Sudden Death | c3_sudden | Legendary | 4,9 | Himmel zu: ein Blitz schlägt zwischen beide, hinter jedem steht der Tod in der Kapuze, beide blicken in die Mitte. Der des Gegners fährt einmal durch ihn hindurch | Kapuzenschädel neben beiden Duellanten, der des Gegners fährt durch ihn hindurch; 2. Durchgang, abgenommen (mind. 4,7) |
| Unbreachable | gunbreach | Legendary | 4,8 | hinter ihm schließt sich ein eisenbeschlagenes Tor, der Schild ist das Schloss | hüfthohe Torflügel und Balken vor ihm, Torbogen dahinter |

## Noten Chainweaver und gemeinsame Soulbinder-Karten (`card_anim/chainweaver.js`)

Bildsprache: Kette, Kugel und Seelenfaden. Eigenbewertung durch den Zeichner neben Thornwarden-Karten gleicher Seltenheit, vergrößert angesehen (Wald und Nacht, Mitspieler daneben, drei Gegner).

| Karte | Schlüssel | Seltenheit | Note | Handlung | Ebenen (vor und hinter der Figur) | Anmerkung |
|---|---|---|---|---|---|---|
| Soul Spark | soulspark | Common | 4,75 | lässt die Kugel einmal über dem Kopf kreisen, aus ihr löst sich eine blaue Seelenflamme | vorn, Gesicht frei | 2. Durchgang |
| Soul Lash | sb_soullash | Common | 4,7 | seitlicher Peitschenhieb; eine blaue Seele fährt durch die Kette, knallt und huscht als Schild zum schwächsten Helden | vorn, Gesicht frei |  |
| Soul Siphon | sb_soulsiphon | Common | 4,7 | hakt die Kette ein, holt sie Hand über Hand ein; Seelentropfen laufen daran entlang und gehen zum schwächsten Helden | vorn, Gesicht frei |  |
| Spirit Veil | sb_spiritveil | Common | 4,7 | wirft ein Tuch aus Seelenlicht hoch; es sinkt von oben um die Schultern des Verbündeten und legt sich an | Hauptmotiv vorn, Kulisse hinten |  |
| Kindred Shield | sb_kindredshield | Common | 4,7 | schickt eine Kugel zum Ziel, behält eine: beide klappen zu Schilden auf, die Kette dazwischen spannt sich | vorn, Gesicht frei |  |
| Shared Insight | sb_sharedinsight | Common | 4,7 | hält die Kugel vor sich, die Lider gehen auf: ein Auge aus Seelenlicht sieht etwas und gibt es dem Ziel weiter | vorn, Gesicht frei |  |
| Spirit Mend | sb_spiritmend | Common | 4,7 | eine Seele fliegt in das Ziel hinein, kommt auf der anderen Seite mit etwas Dunklem im Arm wieder heraus und trägt es fort | vorn, Gesicht frei |  |
| Tether Lash | cw_tetherlash | Common | 4,7 | Einzelhieb aus dem Stand: weit über Kopf ausgeholt, die Welle läuft Glied für Glied durch die Kette und knallt am Gegner | vorn, Gesicht frei |  |
| Mending Thread | cw_mendingthread | Common | 4,7 | wirft die Kugel als Nadel zum Ziel und vernäht es über der Brust: vier Stiche, dann zieht sie den Faden stramm | vorn, Gesicht frei |  |
| Woven Guard | cw_wovenguard | Common | 4,7 | flicht zwischen den Fäusten ein Netz und stößt es dem Schützling vor die Brust | vorn, Gesicht frei |  |
| Pluck the Thread | cw_pluckthread | Common | 4,7 | spannt die Kette zur Kugel am Boden wie eine Saite, zupft sie, und der Ton läuft durch die Reihe | Hauptmotiv vorn, Kulisse hinten |  |
| Gather the Threads | cw_gatherthreads | Common | 4,7 | holt die Kette Hand über Hand ein; Fäden aus Seelenlicht laufen von allen Seiten in die Kugel | vorn, Gesicht frei |  |
| Binding Ward | cw_bindingward | Common | 4,7 | die Kette fliegt zum Schützling und schlingt sich dreimal um ihn; ein Ruck, und sie sitzt | vorn, Gesicht frei |  |
| Taut Line | cw_tautline | Common | 4,7 | legt dem Gegner die Kette tief um die Beine und reißt sie stramm: er knickt ein | vorn, Gesicht frei |  |
| Mend the Fray | cw_mendthefray | Common | 4,7 | um den Verbündeten hängt eine gerissene Kette; Glied für Glied wächst sie zusammen und schließt sich mit einem Klick | Hauptmotiv vorn, Kulisse hinten |  |
| Thread Sense | cw_threadsense | Common | 4,7 | schließt die Augen, lässt die Kugel tief pendeln: über den Boden laufen Fäden nach allen Seiten und melden sich zurück | vorn, Gesicht frei |  |
| Woven Retort | cw_wovenretort | Uncommon | 4,7 | fängt den Schlag mit dem Geflecht ab, es zerspringt, und aus den Stücken heraus prasseln ihre Kugelhiebe | vorn, Gesicht frei |  |
| Tighten the Bond | cw_tightenbond | Uncommon | 4,7 | verdreht beide Ketten zwischen den Fäusten, lehnt sich zurück und zieht den Knoten, bis er glüht | vorn, Gesicht frei |  |
| Resonant Remedy | cw_resonantremedy | Uncommon | 4,7 | lässt beide Kugeln wie ein Glockenspiel zusammenschlagen; der grüne Ton läuft zum Ziel und geht durch es hindurch | vorn, Gesicht frei |  |
| Lattice Shield | cw_latticeshield | Uncommon | 4,7 | rammt beide Kugeln in den Boden: vor der ganzen Gruppe wächst ein Zaun aus Pfosten und gekreuzten Ketten | vorn, Gesicht frei |  |
| Lifeweave | cw_lifeweave | Uncommon | 4,7 | hebt beide Hände: zwei Stränge, grün und blau, winden sich als Doppelwendel um das Ziel | vorn, Gesicht frei |  |
| Soothing Web | cw_soothingweb | Uncommon | 4,7 | kniet, legt beide Hände auf den Boden: ein Netz spannt sich unter der ganzen Gruppe, Tropfen aus Heillicht steigen auf | Hauptmotiv vorn, Kulisse hinten |  |
| Steady Weave | cw_steadyweave | Uncommon | 4,7 | webt mit schnellen Griffen ein Kettenhemd auf den eigenen Leib, Reihe um Reihe vom Gürtel aufwärts | vorn, Gesicht frei |  |
| Spare Thread | cw_sparethread | Uncommon | 4,7 | zieht sich ein Stück Reservekette aus dem Ärmel; zwei Seelen hängen daran und gleiten in ihre Brust | vorn, Gesicht frei |  |
| Thread the Needle | cw_threadneedle | Uncommon | 4,7 | zielt mit der Kette als Nadel und stößt sie durch ein schwebendes Öhr aus Licht | Hauptmotiv vorn, Schein hinten |  |
| Balanced Weave | cw_balancedweave | Uncommon | 4,7 | steht als Waage da: erst sinkt links, dann rechts, dann hängen beide Kugeln gleich hoch; um das Ziel kreuzen sich zwei Ringe | vorn, Gesicht frei |  |
| Stitched Mantle | sf_gift_cw_def | Uncommon | 4,7 | schwingt sich einen blauen Mantel um die Schultern, die Nähte laufen zu, die Spange klickt | Hauptmotiv vorn, Kulisse hinten |  |
| Taut Weave | cw_tautweave | Rare | 4,7 | spannt drei Ketten vor sich auf wie eine Harfe, streicht durch die Saiten: jede klingt, das Netz fängt an zu leuchten | vorn, Gesicht frei | Rahmen der Harfe ist dünn |
| Shared Bulwark | cw_sharedbulwark | Rare | 4,8 | zieht mit beiden Armen an der Kette: vor dem Ziel fährt ein mannshoher Kettenschild hoch, Ketten laufen von ihm zu kleinen Schilden der anderen | vorn, Gesicht frei |  |
| Restoring Weave | cw_restoringweave | Rare | 4,8 | wirft den Haken aus, zerrt zwei dunkle Knoten aus dem Ziel und zerreißt sie; helles Licht läuft in die Wunde nach | vorn, Gesicht frei |  |
| Overflowing Grace | cw_overflowinggrace | Rare | 4,8 | gießt Heillicht ins Ziel, bis es überläuft: was zu viel ist, tropft herab und erstarrt zu Kettenschilden, die um es kreisen | vorn, Gesicht frei |  |
| Unspool | cw_unspool | Rare | 4,8 | stellt eine Kettenspule neben sich, zieht mit aller Kraft: die Trommel rast, das Kettenende wickelt sich vor dem Ziel zu einem Wall | Hauptmotiv vorn, Kulisse hinten |  |
| Kindred Bloom | cw_kindredbloom | Rare | 4,8 | pflanzt eine Kette in den Boden neben dem Ziel: sie wächst als Ranke, zwei Seelenblüten gehen auf, erst grün, dann blau | vorn, Gesicht frei |  |
| Last Tether | cw_lasttether | Rare | 4,8 | hakt das Ziel an vier Ankerketten fest, die am Boden einrasten: es kann nicht mehr fallen | vorn, Gesicht frei |  |
| Shared Pulse | cw_sharedpulse | Rare | 4,8 | schlägt an die Kette, die beide verbindet: an jedem Ende hängt ein Seelenanhänger, der Herzschlag läuft hin und verstärkt zurück, beide schlagen im selben Takt | vorn, Gesicht frei |  |
| Barbed Knot | cw_barbedknot | Rare | 4,8 | knüpft vor sich einen Knoten, zieht ruckartig zu: ringsum springen Dornen heraus | vorn, Gesicht frei |  |
| Guardian Network | cw_guardiannetwork | Epic | 4,7 | reißt beide Arme hoch: hinter der Gruppe spannt sich ein Netz aus Knotenkugeln auf, jeder Knoten entzündet sich und wirft sein Schild vor einen Helden | Hauptmotiv vorn, Kulisse hinten | Netz teils hinter den Energiekugeln |
| Soul Retribution | cw_soulretribution | Epic | 4,8 | hinter ihr richtet sich die Seele aller Schläge auf, holt mit der Faust aus, stürzt über das Feld und hämmert auf den vordersten Gegner; die Kette in ihrer Hand hält sie | Seele hinter ihr, Faust vor dem Gegner | Arm wächst aus der Schulter der Seele, bleibt unter den Energiekugeln |
| Harmonic Convergence | cw_harmonicconvergence | Epic | 4,8 | vier Ketten schießen über ihr zusammen und schließen eine Kugel ein: die Seelen darin werden eins, Strahl um Strahl geht an die Gruppe | Hauptmotiv vorn, Schein hinten |  |
| Unbreakable Bond | cw_unbreakablebond | Epic | 4,8 | zwei Riesenglieder fahren von den Seiten her um das Ziel, eins von vorn, eins von hinten, und rasten vor der Brust ineinander: nichts geht mehr auf | geteilt: ein Riesenglied vorn, eins hinten, Gesicht frei |  |
| Wellspring Thread | cw_wellspringthread | Epic | 4,8 | zieht mit beiden Händen eine Kette aus dem Boden: ein Brunnen aus Gliedern steigt um das Ziel, seine Fontäne steht vor jedem Zugbeginn neu | vorn, Gesicht frei |  |
| Ever-Turning Spindle | cw_spindle | Epic | 4,8 | dreht ein großes Spinnrad an: der Faden läuft durch ihre Finger, und Karte um Karte webt sich Schild an Schild für die Gruppe | vorn, Gesicht frei |  |
| Bastion of Threads | cw_bastionofthreads | Epic | 4,8 | stampft auf: vier Türme aus Kettengeflecht wachsen um das Ziel, Ketten spannen sich dazwischen zur Bastion | Hauptmotiv vorn, Kulisse hinten |  |
| Loom of Souls | cw_loomofsouls | Epic | 4,8 | ein Webstuhl steht auf, zwei Seelenpaare schießen als Schiffchen hindurch, das Tuch mit den beiden Seelen darauf wächst Zeile um Zeile | vorn, Gesicht frei |  |
| Perfect Union | cw_perfectunion | Legendary | 4,85 | zwei Seelen lösen sich aus den Kugeln, umtanzen einander vor ihr und werden zu einer goldenen Endlosschleife aus Gliedern | geteilt, läuft vorn und hinten um die Figur | 2. Durchgang |
| The Living Weave | cw_livingweave | Legendary | 4,8 | aus dem Kettenknoten neben ihr wächst auf dem freien Feld ein breiter Baum aus Ketten (steht dort ein Mitspieler, bleibt er unter dessen Energiekugeln), seine Blätter lösen sich und werden vor jedem Helden zum Schild | Baum auf freiem Feld, Schilde vor den Helden |  |
| Reckoning Thread | cw_reckoningthread | Legendary | 4,8 | rings um den Gegner reißen Ketten aus dem Boden und schnüren ihn ein, ihre Kugeln wachsen über ihm zu Riesenseelen und schlagen von beiden Seiten zusammen; was darin steckte, kehrt zu ihr zurück | geteilt: Ketten vor und hinter dem Gegner, Seelen vorn |  |
| Heart of the Network | cw_heartofnetwork | Legendary | 4,8 | über ihr formt sich ein Herz aus Ketten, es schlägt; mit jedem Schlag laufen Ketten zu allen Helden und pumpen Licht hinein | Hauptmotiv vorn, Schein hinten |  |
| Aegis of the Bound | cw_aegisofthebound | Legendary | 4,8 | reißt die Arme auf: über der ganzen Gruppe schließt sich ein goldener Bogen, Ketten rasseln an seinen Pfeilern herab, wer gebunden ist, bekommt einen zweiten Schild | Hauptmotiv vorn, Kulisse hinten | Bogen teils hinter den Energiekugeln |
| Unseverable | cw_unseverable | Legendary | 4,9 | eine goldene Kette liegt um das Ziel, eine Riesenschere schnappt zu und zerspringt an ihr | vorn, Gesicht frei |  |

Bestehende eigene Angriffe bleiben: cw_resonantstrike, cw_crossstitch, cw_boundblow, sf_gift_cw_off, cw_networkpulse, cw_soulspear, cw_threadstorm.

## Noten Runebinder und gemeinsame Karten in seiner Fassung (`card_anim/runebinder.js`)

Bildsprache: Feder, Buch, Tinte und gezeichnete Runen. Eigenbewertung durch den Zeichner neben Thornwarden-Karten gleicher Seltenheit, vergrößert angesehen.

| Karte | Schlüssel | Seltenheit | Note | Handlung | Ebenen (vor und hinter der Figur) | Anmerkung |
|---|---|---|---|---|---|---|
| Soul Spark | soulspark | Common | 4,7 | schreibt drei schnelle Striche, die Tinte ballt sich zu einem kleinen Geist mit Augen, der den Gegner anspringt | vorn, Gesicht frei |  |
| Soul Lash | sb_soullash | Common | 4,7 | holt mit der Feder über die Schulter aus, ein Band aus Tinte peitscht heraus; aus dem Spritzer läuft die Farbe als Buchschild zum schwächsten Helden | vorn, Gesicht frei |  |
| Soul Siphon | sb_soulsiphon | Common | 4,7 | sticht die Feder in die Luft vor dem Gegner und saugt ihm die Farbe aus wie Tinte; damit schreibt er dem schwächsten Helden ein Heilzeichen | vorn, Gesicht frei |  |
| Spirit Veil | sb_spiritveil | Common | 4,7 | reißt Seiten aus dem Buch: sie wirbeln zum Verbündeten und legen sich als Hülle aus beschriebenem Pergament um ihn, vorn und hinten | geteilt, läuft vorn und hinten um die Figur |  |
| Kindred Shield | sb_kindredshield | Common | 4,7 | zeichnet zwei gleiche Schildrunen mit einem Strich; beide werden zu Schilden, ein Tintenfaden hält sie zusammen | vorn, Gesicht frei |  |
| Shared Insight | sb_sharedinsight | Common | 4,7 | schlägt das Buch auf: auf der Seite öffnet sich ein gezeichnetes Auge, die Seite löst sich und fliegt zum Ziel | vorn, Gesicht frei |  |
| Spirit Mend | sb_spiritmend | Common | 4,7 | schreibt dem Ziel ein grünes Kreuz an die Brust und streicht die dunkle Rune daneben durch, sie zerbröselt | vorn, Gesicht frei |  |
| Etched Strike | rb_etchedstrike | Common | 4,7 | schreibt die Kantenrune, sie streckt sich zur glühenden Klinge und fährt dem Gegner mitten hinein | vorn, Gesicht frei |  |
| Glyph Burst | rb_glyphburst | Common | 4,7 | das Buch schleudert den Runenstern über die Gegner, er zerplatzt dort und auf jeden regnen drei glühende Zeichen | vorn, Gesicht frei | der Stern steht kurz vor dem mittleren Gegner |
| Whetting Glyph | rb_whettingglyph | Common | 4,7 | zieht die Federspitze an einer schwebenden Klinge entlang wie einen Wetzstein: Funken, dann leuchtet der Pfeil darauf | vorn, Gesicht frei |  |
| Shield Sigil | rb_shieldsigil | Common | 4,7 | schreibt das Schutzzeichen, die Tinte zieht einen Schildrand darum; mit der flachen Feder schiebt er ihn vor den Schützling | vorn, Gesicht frei |  |
| Quickening Glyph | rb_quickeningglyph | Common | 4,7 | tippt die Sanduhr an: sie kippt, der Sand schießt als Blitz heraus und fährt in die Karte | vorn, Gesicht frei |  |
| Widening Sigil | rb_wideningsigil | Common | 4,7 | zieht einen Kreis in die Luft: drei Runenringe laufen auseinander, vier Pfeile treiben sie; ein kleiner Schild bleibt bei ihm | vorn, Gesicht frei |  |
| Mending Glyph | rb_mendingglyph | Common | 4,7 | ritzt das Kreuz in ein Steinherz, es wird warm und schlägt, dann trägt ein Stups es zum Verwundeten | vorn, Gesicht frei |  |
| Coiled Glyph | rb_coiledglyph | Common | 4,7 | wickelt eine Tintenspirale um das Ziel, drückt sie zusammen, sie schnellt hoch und bleibt gespannt | Hauptmotiv vorn, Kulisse hinten |  |
| Retrace | rb_retrace | Common | 4,7 | fährt eine verblasste Rune noch einmal nach, Strich für Strich kommt die Farbe zurück; ein goldener Pfeil schließt den Kreis | vorn, Gesicht frei |  |
| Keen Sight | rb_keensight | Uncommon | 4,7 | hält das Buch vor sich, aus den Seiten fällt ein roter Lichtkegel übers Feld: das Fadenkreuz tastet die Gegner ab und rastet auf dem vordersten ein | Fadenkreuz vor den Gegnern, Kegel unter ihnen |  |
| Deep Etch | rb_deepetch | Uncommon | 4,7 | kniet nieder und gräbt mit der Feder einen Ring tief in den Boden: Erde und Steine fliegen, die Furche glüht, aus ihr steigt die Klingenrune, vier Ladungen flammen am Rand auf | vorn, Gesicht frei |  |
| Flurry Sigil | rb_flurrysigil | Uncommon | 4,7 | drei schnelle Schnitte mit der Feder, jeder lässt eine Geisterklinge stehen; der Fächer dreht sich auf und jagt los | vorn, Gesicht frei |  |
| Rewrite | rb_rewrite | Uncommon | 4,7 | reißt die alte Seite aus dem Buch und wirft sie zerknüllt hinter sich; über dem leeren Blatt wirbeln drei frische Runen, eine bleibt groß stehen | vorn, Gesicht frei |  |
| Shift Sigil | rb_shiftsigil | Uncommon | 4,7 | bückt sich zum Stapel abgelegter Karten neben sich, angelt mit der Feder ein Siegel heraus, schwingt es an einem Lichtfaden vor sich herum und setzt es in die neue Karte | vorn, Gesicht frei |  |
| Etched Barrier | rb_etchedbarrier | Uncommon | 4,7 | schreibt auf den Boden, stampft auf: vor dem Ziel wächst eine Mauer, in jedem Stein glimmt das Schutzzeichen | vorn, Gesicht frei |  |
| Hurried Script | rb_hurriedscript | Uncommon | 4,7 | rollt eine Schriftrolle auf, der Blitz schreibt sich von allein, er schnippt sie dem Ziel zu | vorn, Gesicht frei |  |
| Rallying Glyph | rb_rallyingglyph | Uncommon | 4,7 | rammt ein Banner neben sich in den Boden, der Pfeil darauf leuchtet und steigt über jedem Helden auf | vorn, Gesicht frei |  |
| Keen Engraving | sf_gift_rb_off | Uncommon | 4,7 | Meißelgeste: er treibt die Feder einen Metallbarren entlang, ein Span rollt sich auf, zwei Klingen kreuzen sich | vorn, Gesicht frei |  |
| Steadfast Engraving | sf_gift_rb_def | Uncommon | 4,7 | ein Wappenschild auf einem kleinen Amboss, zwei Striche hinein, dann hebt er sich vor ihn | vorn, Gesicht frei |  |
| Mirror Glyph | rb_mirrorglyph | Rare | 4,8 | hält der Rune einen Spiegel hin: das Spiegelbild tritt als zweiter Stein heraus | vorn, Gesicht frei |  |
| Surge Glyph | rb_surgeglyph | Rare | 4,8 | steckt die Feder in den Himmel wie ein Schwert und haut sie in den Runenstein: der Blitz fährt hinein, drei Pfeile schießen übereinander aus dem Stein, jeder größer | vorn, Gesicht frei |  |
| Runic Renewal | rb_runicrenewal | Rare | 4,8 | gießt leuchtende Tinte aus dem Fläschchen über den Kopf des Verbündeten; drei erloschene Runen um ihn füllen sich | vorn, Gesicht frei |  |
| Greater Inscription | rb_greaterinscription | Rare | 4,8 | führt das große Siegel mit beiden Händen nach unten: ein goldener Stempel drückt sein Zeichen in die Luft, die Rune wird doppelt so groß | Hauptmotiv vorn, Schein hinten |  |
| Enduring Glyphs | rb_enduringglyphs | Rare | 4,8 | drei Prägungen steigen aus dem Buch und umkreisen ihn: bei jeder Runde springt ein Ladepunkt hinzu | vorn, Gesicht frei |  |
| Scatterglyph | rb_scatterglyph | Rare | 4,8 | schleudert den Stern hoch, er platzt: fünf Splitterrunen fliegen auf Bahnen auseinander, zwei finden ihre Karten | vorn, Gesicht frei |  |
| Perfect Etching | rb_perfectetching | Rare | 4,7 | breitet die Arme aus: hinter ihm zeichnen vier Lichtfedern gleichzeitig einen makellosen Kreis mit Dreieck, links und rechts rasten Präzision und Eile ein | Kreis hinter ihm, Plaketten vorn |  |
| Lightened Load | rb_lightenedload | Rare | 4,7 | jedem Helden hebt sich der schwere Rucksack von den Schultern, bekommt Flügel und flattert hoch | vorn, Gesicht frei | Tasche liegt teils vor der Schulter |
| Runic Preservation | rb_runicpreservation | Rare | 4,8 | stülpt eine Glasglocke über den Runenstein, sie schließt mit einem hellen Ton, innen glimmt die Rune weiter | vorn, Gesicht frei |  |
| Runic Convergence | rb_runicconvergence | Epic | 4,8 | ein schwerer Prägestempel fällt auf zwei Karten zugleich, beide tragen dieselbe Rune, ein Lichtfaden verbindet sie | vorn, Gesicht frei |  |
| Doubled Glyph | rb_doubledglyph | Epic | 4,8 | zwei Klingen kreuzen sich vor ihm, die eine graviert er mit der Feder, die andere mit bloßem Blick: beide zünden zugleich | Hauptmotiv vorn, Schein hinten |  |
| Glyphwall | rb_glyphwall | Epic | 4,9 | vier Runentafeln steigen vor der Gruppe aus dem Boden und rücken zur Wand zusammen, jede Tafel entzündet ihre Rune | vorn, Gesicht frei |  |
| Storm of Glyphs | rb_stormofglyphs | Epic | 4,8 | wirft eine Handvoll Zeichen hoch: der Runensturm dreht sich um ihn, drei Klingenrunen lösen sich und schlagen in Karten ein | vorn, Gesicht frei |  |
| Living Script | rb_livingscript | Epic | 4,8 | aus der offenen Schriftrolle wächst eine Ranke aus Tinte, an ihr öffnen sich Runen als Blüten und eine Blume | Hauptmotiv vorn, Schein hinten |  |
| Gathered Glyphs | rb_gatheredglyphs | Epic | 4,8 | stellt einen Kessel hin: überall lösen sich alte Runen vom Boden, werden hineingezogen und quellen als ein Licht zurück in seine Hand | vorn, Gesicht frei |  |
| Echo Inscription | rb_echoinscription | Legendary | 4,8 | ein schwarzer Runenstein wächst aus dem Boden; der Schlag mit der Feder lässt sein Zeichen dreimal nachhallen, jeder Nachhall fährt in die Karte | vorn, Gesicht frei |  |
| Eternal Inscription | rb_eternalinscription | Legendary | 4,8 | ein Riesenschwert rammt in den Boden; mit weiten Zügen brennt er vier Runen die Klinge hinauf, eine goldene Unendlichkeit läuft als Federzug mit an- und abschwellendem Strich um sie, vorn und hinten, und die Klinge wächst zweimal | Schleife geteilt, vorn und hinten um die Klinge |  |
| Master Engraver | rb_masterengraver | Legendary | 4,9 | eine riesige goldene Feder folgt seiner Hand und graviert drei Klingen in einem Zug, danach steht über ihm das Meisterzeichen | vorn, Gesicht frei |  |
| Spreading Script | rb_spreadingscript | Legendary | 4,8 | stößt das Tintenfass um: die Tinte bäumt sich auf, wird zu einem Fächer beschriebener Karten und fegt zu jedem Helden | vorn, Gesicht frei |  |
| Waking Glyphs | rb_wakingglyphs | Legendary | 4,8 | vier Steingesichter heben sich hinter der Gruppe, er pocht mit der Feder: nacheinander schlagen sie die Augen auf und ihr Blick weckt jeden Helden | Steingesichter hinten in den Lücken zwischen den Helden, Blick vorn |  |
| Masterpiece Etching | rb_masterpiece | Legendary | 4,8 | vor dem Meistersiegel schwebt eine große Klinge; eine riesige goldene Feder folgt seiner Hand und zieht eine glühende Gravur von Heft bis Spitze, dann schlagen Schärfe und Eile ein und die Krone senkt sich darauf | großes Hauptmotiv auf freiem Feld vor den Helden, Schein hinten |  |

Bestehende eigene Angriffe bleiben: rb_crackingblow, rb_honingstrike, rb_faultlinestrike, rb_sunderingedge, rb_codexstrike, rb_shatteringverdict.

## Noten Soulforger und gemeinsame Karten in seiner Fassung (`card_anim/soulforger.js`)

Bildsprache: Hammer, Seelenamboss, Glut. Der Hammerschlag kommt immer aus Schulter und Rumpf von oben auf den Amboss, jedes Stück springt aus der Glut. Der Stiel liegt quer in der Faust: L in den Haltungen gibt Handort und Hammerwinkel vor (0 = Kopf oben, 90 = nach vorn), den Unterarm stellt das Modell quer dazu, der Ellbogen liegt immer unter der Linie Schulter-Hand (grip in hero_rev/soulforger.js, Prüfung tests/hammergriff_t.py). Eigenbewertung durch den Zeichner vergrößert angesehen; Epic und Legendary zusätzlich über die Übersichtsbilder mit dem Thornwarden verglichen.

| Karte | Schlüssel | Seltenheit | Note | Handlung | Ebenen (vor und hinter der Figur) | Anmerkung |
|---|---|---|---|---|---|---|
| Soul Spark | soulspark | Common | 4,7 | ein Schlag auf den Amboss: statt Glut springt eine kleine Seele heraus und fährt dem Gegner in die Brust | vorn, Gesicht frei |  |
| Soul Lash | sb_soullash | Common | 4,7 | springt mit brennendem Hammer von oben zu; die türkise Glut springt vom Treffer ab und wird beim Schwächsten zum Schild | vorn, Gesicht frei |  |
| Soul Siphon | sb_soulsiphon | Common | 4,7 | der Schlag löst dem Gegner die Seele aus der Brust; der Hammer saugt sie auf, und sie heilt den Schwächsten | vorn, Gesicht frei |  |
| Spirit Veil | sb_spiritveil | Common | 4,8 | zieht mit dem Hammer eine Bahn um den Helden: aus dem Boden lodert ein Kranz aus Seelenflammen, hinten hoch, vorn niedrig, und schließt sich zum Mantel | geteilt: hohe Flammen hinten, niedrige vorn |  |
| Kindred Shield | sb_kindredshield | Common | 4,7 | spaltet den Schild auf dem Amboss mit einem Schlag in zwei gleiche Hälften; jede wird beim Fliegen wieder ganz | vorn, Gesicht frei |  |
| Shared Insight | sb_sharedinsight | Common | 4,7 | schmiedet ein Brennglas, hält es hoch und sieht hindurch: darin erscheint groß das Auge; dann reicht sie es weiter | vorn, Gesicht frei |  |
| Spirit Mend | sb_spiritmend | Common | 4,7 | der Geisterhammer flickt das gesprungene grüne Herz: zwei Schläge, die Risse schließen sich, die dunkle Schlacke platzt ab | Hauptmotiv vorn, Schein hinten |  |
| Forge Sparks | sf_forgesparks | Common | 4,7 | schlägt auf den Amboss: ein Fächer aus Funken steigt wie eine Garbe auf und prasselt als Glutregen auf alle; der Rest wird ihr Schild | vorn, Gesicht frei |  |
| Iron Instinct | sf_ironinstinct | Common | 4,7 | schlägt eine Eisenplatte: im Schild geht ein Auge auf, das schon weiß, was kommt | vorn, Gesicht frei |  |
| Gift of Might | sf_giftofpower | Common | 4,7 | knallt den Deckel auf ein rotes Geschenk; beim Helden springt er wieder auf und ein Schwert fährt heraus | vorn, Gesicht frei |  |
| Gift of Protection | sf_giftofprotection | Common | 4,7 | blaues Band wirbelt um einen Schild, das Paket schnürt sich zu; sie wirft es mit der freien Hand hinüber | geteilt, läuft vorn und hinten um die Figur |  |
| Anvil Guard | sf_anvilguard | Common | 4,7 | der große Geisteramboss kracht vor dem Helden auf den Boden, auf ihm steht der Schild | vorn, Gesicht frei |  |
| Seize the Lull | sf_seizethelull | Common | 4,7 | Nacht zieht auf: sie greift nach oben, pflückt den Stern neben dem Mond und reicht ihn weiter | Hauptmotiv vorn, Kulisse hinten |  |
| Quench | sf_quench | Common | 4,7 | taucht das glühende Schwert in den Löschkübel, Dampf zischt, es kommt blau gehärtet heraus | vorn, Gesicht frei |  |
| Spiked Rampart | sf_spikedrampart | Common | 4,7 | schlägt vor dem Helden Pfahl um Pfahl in den Boden, ein Querbalken sitzt, der Schild hängt sich davor | vorn, Gesicht frei |  |
| Stand Firm | sf_standfirm | Common | 4,7 | rammt einen mannshohen Turmschild vor sich in den Boden und stemmt sich dahinter | vorn, Gesicht frei |  |
| Bitter Foresight | sf_bitterforesight | Common | 4,7 | ein Giftfläschchen fliegt heran und zerplatzt am Schild, das Gift perlt ab, ein Ring aus Seelenlicht schließt sich | geteilt, läuft vorn und hinten um die Figur |  |
| Calm Before the Storm | sf_calmstorm | Uncommon | 4,7 | dreht die große Sanduhr mitten in die Wolke: solange es still ist, fährt der Blitz hinein und lädt den Sand | vorn, Gesicht frei | die Blitze sind kurz |
| Personal Protection | sf_personalprotection | Uncommon | 4,7 | schmiedet eine Schatulle nach Maß; sie fliegt zum Helden und springt auf: ein Band aus blauem Stahl windet sich in Ringen um ihn, vorn und hinten, und schließt sich zur Schleife | geteilt, vorn und hinten um den Helden, Gesicht frei |  |
| Whetstone Gift | sf_whetstonegift | Uncommon | 4,7 | zieht das Schwert über den drehenden Schleifstein, ein Funkenschweif sprüht; geschliffen fährt es dem Helden zu, das rote Paket hüpft hinterher | vorn, Gesicht frei |  |
| Brace for Impact | sf_braceforimpact | Uncommon | 4,7 | stellt neben den Helden eine schwere Bohlenwand auf und rammt die Stütze in den Boden: ein Felsbrocken kracht dagegen und zerspringt, die Wand hält | Wand vorn, Stütze hinten, Gesicht frei |  |
| Forewarning | sf_forewarning | Uncommon | 4,7 | sie schiebt die Brille hoch und sieht voraus: ein großes Auge öffnet sich über der Gruppe, sein Blick stellt jedem einen Schild hin, dem Gefährdetsten einen goldenen | Hauptmotiv vorn, Schein hinten |  |
| Draw Their Ire | sf_drawtheirire | Uncommon | 4,7 | zwei Hammerschläge auf den roten Fratzenschild: von allen Seiten kommen die Pfeile und bleiben darin stecken | vorn, Gesicht frei |  |
| Last Line | sf_lastline | Uncommon | 4,7 | ein eisernes Fallgitter rasselt vor dem Helden herunter, der Riegel fährt quer durch, der Schild hängt sich davor | vorn, Gesicht frei |  |
| Annealing | sf_annealing | Uncommon | 4,7 | zwei Schläge schließen den Riss im glühenden Reif; er fällt um den Helden, vorn und hinten, zischt ab und läuft von Orange über Violett in blauen Stahl an | geteilt, vorn und hinten um den Helden, Gesicht frei |  |
| Barbed Promise | sf_barbedpromise | Uncommon | 4,8 | zieht den Stacheldraht aus und schwingt ihn: er wickelt sich in drei Ringen um den Helden, vorn und hinten, die Dornen klappen auf | geteilt, läuft vorn und hinten um die Figur | 2. Durchgang |
| Count the Blows | sf_countblows | Uncommon | 4,7 | kratzt mit der Hammerfinne vier Striche und einen Querstrich in den Schild; vier Pfeile prallen nacheinander daran ab | vorn, Gesicht frei |  |
| Self-Forged Plate | sf_gift_sf_def | Uncommon | 4,7 | zwei Schläge auf den Brustpanzer, die Seelenflamme glimmt darin auf; er klappt sich ihr selbst um den Leib | vorn, Gesicht frei |  |
| Revenge Protocol | sf_revengeprotocol | Rare | 4,8 | zieht das Zackenrad auf wie eine Feder: der rote Hieb trifft den Totenkopf, das Rad dreht zurück und wirft ihn als goldenen Pfeil heim | vorn, Gesicht frei |  |
| Titan's Protection | sf_titansprotection | Rare | 4,8 | zwei Riesenhände aus Stein brechen aus dem Boden und legen sich schützend um den Helden, der Brocken zerbirst an ihnen | vorn, Gesicht frei |  |
| Masterwork | sf_masterwork | Rare | 4,9 | drei Schläge, jeder heller: aus der Glut hebt sich ein goldenes Paket, die Krone setzt sich obenauf, Strahlen gehen auf | Hauptmotiv vorn, Kulisse hinten |  |
| Foreseen Need | sf_foreseenneed | Rare | 4,8 | ein violettes Auge öffnet sich über dem noch grauen Paket, sieht nach und färbt es: links blau, rechts rot, dann entscheidet es sich | Hauptmotiv vorn, Schein hinten |  |
| Sentinel's Vigil | sf_sentinelsvigil | Rare | 4,8 | zieht an der Kette: die Wachlaterne gleitet über die Gruppe herab, ihr Schein fällt auf alle, in jedem Lichtkegel steht ein Schild | Hauptmotiv vorn, Schein hinten |  |
| Forge Routine | sf_forgeroutine | Rare | 4,8 | stellt das Zahnradwerk an: ein Schlag, und das große Rad mit dem Hammer darin läuft, zwei kleine greifen ein | vorn, Gesicht frei |  |
| Flashpoint | sf_flashpoint | Rare | 4,8 | ein einziger Schlag, alles entlädt sich: die Glut explodiert als Stern, daraus schießen Pfeil und Blitz zum Helden | Hauptmotiv vorn, Schein hinten |  |
| Long Watch | sf_longwatch | Rare | 4,8 | Mond und Sonne ziehen einen Bogen über den Helden: unter dem Mond steht der dunkle Schild, unter der Sonne der helle | Hauptmotiv vorn, Schein hinten |  |
| Shieldwall Oath | sf_shieldwalloath | Rare | 4,8 | links und rechts rücken Schilde an, zuletzt stemmt sich der goldene Schwurschild in der Mitte aus dem Boden hoch: der Wall steht vor der Brust, das Gesicht bleibt frei | vorn, Gesicht frei | alle fünf Schilde bleiben vor der Brust |
| Measured Bulwark | sf_measuredbulwark | Rare | 4,8 | legt den roten Brocken in die eine Waagschale: sie sinkt, und in der anderen wächst ein Turm, bis die Waage steht; er springt zum Helden und wird dort zur Zinnenmauer | vorn, Gesicht frei |  |
| Adaptive Preparation | sf_adaptiveprep | Epic | 4,8 | hält den Rohling in die Glut: mit jedem Atemzug steigt er eine Glutstufe, dunkelrot, orange, gelb, weiß, Funke um Funke springt der Pegel mit; weißglühend zerspringt er in Schild und zwei Klingen, genau was der Held braucht | vorn, Gesicht frei |  |
| Against All Odds | sf_againstallodds | Epic | 4,8 | der Totenkopf stürzt sich auf den Helden; das goldene Herz hält stand, der Schädel zerspringt, das Herz schlägt weiter | vorn, Gesicht frei |  |
| Perfect Balance | sf_perfectbalance | Epic | 4,8 | die goldene Waage: links das rote, rechts das blaue Geschenk, sie pendelt aus, steht genau gleich, beide hüpfen zum Helden | vorn, Gesicht frei |  |
| Soul Contingency | sf_soulcontingency | Epic | 4,8 | das blaue Geschenk steht fest, das rote ist nur ein Umriss aus Licht; ein Seelentropfen füllt es | vorn, Gesicht frei | 2. Durchgang |
| Echoing Anvil | sf_echoinganvil | Epic | 4,8 | schlägt den großen Amboss an wie eine Glocke: dreimal läuft der Schall hinaus, jedes Mal springt ein Geschenk heraus: blau, rot, blau | vorn, Gesicht frei |  |
| Soul Aegis | sf_soulaegis | Epic | 4,8 | der große Schutzkranz: Goldzacken schieben sich hinter dem Helden auf, davor schließt sich die violette Scheibe, in der die Seelenflamme brennt | geteilt: Zackenkranz hinten, Scheibe mit Flamme vorn |  |
| Spiteforged | sf_spiteforged | Epic | 4,8 | treibt die schwarze Eisenfratze aus dem Boden: die Augen gehen an, dann schießen rundum Stacheln heraus, bei allen Verbündeten sprießen kleinere | vorn, Gesicht frei |  |
| Answering Steel | sf_answeringsteel | Epic | 4,8 | Schild und Schwert antworten: der Schild fängt den roten Pfeil, das Schwert fährt aus der Deckung nach oben und stößt zurück | geteilt, läuft vorn und hinten um die Figur |  |
| Master of Contingencies | sf_mastercontingencies | Legendary | 4,8 | vor einem goldenen Uhrwerk aus Zahnrädern steigt eine mannshohe Sanduhr auf; sie dreht sie mit einem Schwung um, Schilde und Geschenke umkreisen sie, die Krone rastet ein, und alles schlägt ein zweites Mal | Uhrwerk hinten, Kranz läuft vorn und hinten um die Uhr |  |
| Nothing Wasted | sf_nothingwasted | Legendary | 4,8 | neben ihr brodelt der große Schmelztiegel: aus den Schilden aller Helden reißt es die Scherben hinein, sie schlägt an den Tiegel, aus der Lichtsäule steigt der Herzschild, schlägt zweimal und schickt jedem Helden seinen Teil zurück | großes Hauptmotiv auf freiem Feld vor den Helden, Schein hinten |  |
| Soul Attunement | sf_soulattunement | Legendary | 4,85 | schlägt die große Stimmgabel an: sie schwingt, der Ton läuft als Ringe über alle Helden, und bei jedem singt ein Schild mit | Hauptmotiv vorn, Schein hinten | 2. Durchgang |
| Master of the Forge | sf_masteroftheforge | Legendary | 4,9 | aus dem kleinen Amboss wächst der goldene Riesenamboss; zwei Meisterhämmer fahren im Wechsel nieder, bei jedem Schlag fliegen Geschenke zu allen | Hauptmotiv vorn, Schein hinten | Drehpunkt der Meisterhämmer ist das Stielende, Bahn von oben außen |
| Undying Forge | sf_undyingforge | Legendary | 4,85 | mauert den Seelenofen auf: Ziegel für Ziegel, die Krone darauf, dann zündet das violette Feuer und spuckt das erste Geschenk aus | vorn, Gesicht frei | 2. Durchgang |
| Bulwark of Ages | sf_bulwarkofages | Legendary | 4,9 | rammt den Hammer in die Erde: die Burgmauer schiebt sich in drei Abschnitten vor der ganzen Gruppe hoch, oben gehen die Fahnen auf | Mauer und Schilde vorn bis zur Hüfte, Gesichter frei |  |
| Daunting Vigil | sf_dauntingvigil | Legendary | 4,8 | vor den Helden stemmt sich ein mannshoher Wächterhelm aus dem Boden; das Visier klappt auf, Augen aus Glut starren die Gegner an, ihr Blick trifft jeden, und dieselben Augen glühen auf dem Schild des Helden | Helm auf freiem Feld vor den Helden, Blick und Treffer vor den Gegnern |  |

Bestehende eigene Angriffe bleiben: sf_anvilstrike, sf_strikewhilehot, sf_overforge, sf_quenchingblow, sf_gift_sf_off.

## Noten Acolyte (`card_anim/acolyte.js`)

41 Karten. Jede Karte in mehreren Bildern angesehen, die Gestalten 0 bis 4 gemischt. Noch nicht freigegeben und nicht eingebaut.

| Karte | Schlüssel | Seltenheit | Note | Handlung | Ebenen | Anmerkung |
|---|---|---|---|---|---|---|
| Tentacle Guard | tentacleguard | Common | 4,8 | zwei Fangarme brechen links und rechts aus dem Boden und kreuzen sich vor ihm zum Schild, zwei weitere stehen dahinter | geteilt | 2. Durchgang, abgenommen (mind. 4,7) |
| Whisper of Madness | madwhisper | Common | 4,7 | aus seiner Kapuze gleitet ein Schatten, legt sich dem Ziel an die Schulter und flüstert ihm mit der Hand am Mund zu | am Ziel, vor dem Gegner | Schatten auf dunklem Grund leise |
| Moment of Clarity | clarity | Common | 4,7 | zieht sich mit der Klaue den schwarzen Dunst aus der Stirn, bis ein klarer Tropfen fällt und der Boden ruhig wie Wasser wird | vorn | ruhige Karte, Wasserkreis fein; 2. Durchgang, abgenommen (mind. 4,7) |
| Restful Trance | trance | Common | 4,8 | schwebt mit geschlossenen Augen im Kerzenkreis, vorn drei Lichter, hinten vier | geteilt |  |
| Mark of the Deep | deepmark | Common | 4,7 | ritzt mit dem Dolch das Mal der Tiefe in den Boden, der Schnitt läuft einmal um ihn herum und das Auge darin geht auf | geteilt | Mal flach am Boden |
| Droning Chant | ac2_drone | Common | 4,8 | leiert den Singsang: aus der Kapuze quillt ein Fliegenschwarm und hüllt das Ziel ein | am Ziel, vor dem Gegner |  |
| Muttering Ward | ac2_mutterward | Common | 4,7 | murmelt ein Schutzgebet: das Spruchband windet sich in zwei Lagen um den Schützling | geteilt | schlicht |
| Festering Thought | ac2_festering | Common | 4,7 | schnippt dem Ziel einen faulen Gedanken auf den Kopf: das Geschwür krallt sich fest, treibt drei Beulen und platzt | am Ziel, vor dem Gegner | Geschwür in Spielgröße klein, bewusst dezent; 2. Durchgang, abgenommen (mind. 4,7) |
| Black Tide | blacktide | Uncommon | 4,8 | reißt die Arme hoch: die schwarze Flut bäumt sich hinter der ganzen Gruppe auf und bricht, vorn läuft die Gischt um die Füße | geteilt |  |
| Void Gaze | voidgaze | Uncommon | 4,8 | zieht mit gekrümmter Klaue einen Riss auf: hinter dem Ziel öffnet sich die Leere wie ein Auge und saugt ihm das Licht aus | geteilt | 2. Durchgang, abgenommen (mind. 4,7) |
| Thousand Eyes | thousandeyes | Uncommon | 4,8 | ringsum schieben sich Stielaugen aus dem Boden und starren das Ziel an; ab Stufe 3 auch die Nachbarn, ab Stufe 4 alle | geteilt |  |
| Isolation from Thoughts | isolation | Uncommon | 4,8 | ein Fangarm senkt eine Glasglocke über ihn, die Flüsterschatten prallen draußen ab | geteilt |  |
| Evil Thoughts | evilthoughts | Uncommon | 4,8 | sein Schatten löst sich vom Boden, wächst gehörnt über ihn hinaus und legt ihm die Klauen an die Schläfen | hinten, ragt weit hinaus |  |
| Chorus of the Deep | ac2_chorus | Uncommon | 4,8 | drei Tiefseeaale steigen um das Ziel aus schwarzem Wasser, singen kurz mit offenem Maul und stoßen von oben zu | am Ziel, vor dem Gegner |  |
| Recitation | ac2_recitation | Uncommon | 4,8 | lässt eine lange Schriftrolle bis auf den Boden fallen, Zeile um Zeile glüht unter dem Dolch auf und spricht | vorn |  |
| Hollow Hymn | ac2_hollowhymn | Uncommon | 4,8 | um jeden Helden schließt sich ein hohler Brustkorb aus altem Gebein und tönt wie eine Orgel | geteilt |  |
| Choir of the Forge | sf_g_choirforge | Uncommon | 4,8 | ein Fangarm hebt den glühenden Schmiedehammer weit über die Schulter und lässt ihn auf das Ziel krachen | am Ziel, vor dem Gegner |  |
| Lucid Bulwark | sf_g_lucidbulwark | Uncommon | 4,8 | rammt ein geschmiedetes Bollwerk vor sich in den Boden; das Auge darin geht auf, ganz klar und ruhig | vorn |  |
| Mad Offering | madoffering | Rare | 4,8 | reißt sich das Herz aus der Brust und hält es hoch; ein Greifarm aus der Höhe schnappt es und lässt zwei Seelenlichter zurück | vorn |  |
| Flesh of the Forgotten | fleshforgotten | Rare | 4,8 | streift eine alte Haut ab: die leere Hülle steht hinter ihm auf, sackt zusammen, und der Boden holt sie sich | geteilt |  |
| Steadfast | steadfast | Rare | 4,7 | rammt den Dolch auf, hinter ihm wächst ein schwarzer Obelisk; der Sturm der Stimmen teilt sich daran | geteilt | Stimmensturm feine Linien |
| Piercing Tentacle | piercingtentacle | Rare | 4,8 | eine Knochenharpune auf einem Riesenfangarm bricht vor den Gegnern aus dem Boden und jagt durch die ganze Reihe | am Ziel, vor dem Gegner |  |
| Abyssal Binding | abyssalbinding | Rare | 4,8 | Fangarme legen sich in drei Windungen fest um seinen Leib, davor schnappt ein Schloss mit wachem Auge zu | geteilt | 2. Durchgang, abgenommen (mind. 4,7) |
| Ceaseless Whisper | ac2_ceaseless | Rare | 4,8 | ein Fangarm hält ihm ein Muschelhorn ans Ohr: das Flüstern daraus kreist ohne Ende um seinen Kopf | geteilt |  |
| Shriek of Truth | ac2_shriek | Rare | 4,8 | hinter jedem Gegner steht der Spiegel der Wahrheit; jeder Schrei reißt ihn tiefer, der letzte zersprengt ihn in Scherben | geteilt | 2. Durchgang, abgenommen (mind. 4,7) |
| It Waits Beneath | ac2_waits | Rare | 4,8 | unter dem Ziel wird der Boden schwarz, zwei Augen gehen darin auf; dann schlägt die Pranke des Leviathans von oben zu und zieht sich zurück | am Ziel, vor dem Gegner |  |
| Sanity Hold | sanityhold | Epic | 4,8 | birgt die klare Flamme der Vernunft zwischen den Händen; Schattenhände greifen danach und verbrennen, als sie auflodert | geteilt |  |
| Gaze into the Abyss | gazeabyss | Epic | 4,8 | starrt in den Abgrund: aus dem Boden vor den Reihen steigt ein Riesenauge, wendet sich ihm zu und starrt zurück | Lücke zwischen den Reihen |  |
| Whispering Void | whisperingvoid | Epic | 4,8 | ballt die Leere über der Handfläche zur Kugel: sie dreht sich, schluckt das Licht ringsum und gibt zwei Seelenlichter frei | vorn |  |
| Eldritch Restraint | eldritchrestraint | Epic | 4,8 | Ketten schießen aus dem Boden und reißen ihn nieder; er stemmt sich hoch, sie bersten und seine Fangarme brechen frei | geteilt |  |
| Anchor of Will | anchorwill | Epic | 4,8 | ein uralter Anker stürzt neben ihm in den Boden, die Kette rasselt nach; er greift den Schaft und steht fest | geteilt |  |
| Whispers of R'lyeh | whispersrlyeh | Epic | 4,8 | hinter den Gegnern hebt sich die versunkene Stadt aus dem Dunst; dreimal öffnet sich ihr Tor und ein Flüsterschatten fährt ins Ziel | geteilt |  |
| The Silence | ac2_silence | Epic | 4,8 | zwischen den Reihen steigt die verhüllte Stille auf, legt den Finger an den vernähten Mund, und jedes Flüstern erstarrt und fällt | Lücke zwischen den Reihen |  |
| Many Mouths | ac2_manymouths | Epic | 4,8 | aus seinem Rücken fächern sich sechs Fangarme mit sprechenden Mäulern auf, alle reden durcheinander | hinten, ragt weit hinaus |  |
| Swallow the Words | ac2_swallow | Epic | 4,8 | ein Schlundwurm schießt aus dem Boden, wölbt sich über das Ziel, stülpt sich von oben darüber und würgt es wieder aus | am Ziel, vor dem Gegner |  |
| Regain Control | regaincontrol | Legendary | 4,8 | hinter ihm bäumt sich sein ungeheures Selbst auf; er wirft ihm die Kette um, reißt es Ruck um Ruck nieder und zwingt es zurück in die Brust | geteilt |  |
| The Forbidden One | forbiddenone | Legendary | 4,8 | der angekettete Götze erhebt sich hinter der Gruppe, seine Augen gehen nacheinander auf, die Ketten reißen, die Pranken schlagen neben ihm auf | hinten, ragt weit hinaus |  |
| Embrace the Void | embracevoid | Legendary | 4,8 | ein Wesen voller Sterne beugt sich über ihn und schließt ihn in die Arme: Rücken und Oberarme hinter, Unterarme und Hände vor ihm | geteilt |  |
| The Choir Assembles | ac2_choir | Legendary | 4,8 | er dirigiert: zwischen den Reihen und hinter der Gruppe steigen verhüllte Sänger mit Kerzen auf und fallen im Takt ein | geteilt |  |
| Fhtagn | ac2_fhtagn | Legendary | 4,8 | der Träumer erhebt sich hinter den Gegnern, die Augen gehen auf, seine Pranken fahren von oben auf alle nieder | geteilt |  |
| Eternal Litany | ac2_litany | Legendary | 4,7 | endlose Gebetskette: Perlen aus Schädel, Auge und Goldstein kreisen um ihn, jede springt in seiner Klaue weiter und leuchtet auf | geteilt | Perlen in Spielgröße klein |

## Noten Tidecaller (`card_anim/tidecaller.js`)

44 Karten; Undertow, Riptide, Tidal Surge, Maelstrom, Pressure Wave und Tsunami behalten ihre eigene Animation. Kreaturen sind dieselben wie in den Dienerkacheln. Jede Karte in mehreren Bildern angesehen. Noch nicht freigegeben und nicht eingebaut.

| Karte | Schlüssel | Seltenheit | Note | Handlung | Ebenen | Anmerkung |
|---|---|---|---|---|---|---|
| Call from Below | callfrombelow | Common | 4,8 | stampft auf: unter ihm wird der Boden zu tiefem Wasser, etwas Riesiges antwortet, seine Fluke hebt sich hinter ihm und klatscht nieder | hinten, ragt weit hinaus |  |
| Drowned Spawn | summonspawn | Common | 4,8 | lockt mit der Schwimmhauthand: neben ihm springt ein Anglerfisch aus der Lache, schnappt zweimal und hüpft an seinen Platz | vorn |  |
| Brine Shield | brineshield | Common | 4,8 | neigt den Dreizack: eine Welle richtet sich hinter dem Helden auf, Salzwasser läuft vor ihm hoch und erstarrt zu Kristallen | geteilt |  |
| Feed the Beast | feedbeast | Common | 4,7 | wirft einen Fisch hoch; der Rachen seines stärksten Dieners bricht aus dem Wasser und schnappt ihn aus der Luft | vorn | Rachen verdeckt den Dreizack |
| Ink Cloud | inkcloud | Common | 4,8 | ein Tintenkalmar taucht zwischen den Reihen auf, bläht sich und spritzt Tinte über alle Gegner; sie rinnt an ihnen herab | Lücke zwischen den Reihen |  |
| Sacrificial Offering | offering | Common | 4,7 | sein schwächster Diener kreist im Strudel vor ihm und wird hinabgezogen; aus dem Auge steigt die Kraft in die Kugel am Dreizack | vorn | kleiner Diener; 2. Durchgang, abgenommen (mind. 4,7) |
| Tentacle Wall | tentaclewall | Common | 4,8 | reißt den Dreizack hoch: eine Palisade dicker Fangarme schießt rings um ihn auf, vorn verschränken sich zwei und schlagen die Saugnäpfe nach außen | geteilt |  |
| Fling | fling | Common | 4,7 | holt aus: ein Fangarm packt den Diener wie in einer Schleuder, kreist einmal über ihm und schnellt nach vorn | vorn | die geschleuderte Kreatur zeigt die vorhandene Darstellung; 2. Durchgang, abgenommen (mind. 4,7) |
| Abyssal Healer | summonhealer | Common | 4,8 | eine Blase löst sich aus der Flut; in ihr erwacht die Heilqualle, pulsiert zweimal sanftes Licht und zieht an ihren Platz | vorn |  |
| Abyssal Fusion | abyssfusion | Uncommon | 4,8 | rührt mit dem Dreizack: zwei Diener jagen einander im Wasserwirbel, prallen zusammen und werden eine größere Kreatur | vorn |  |
| Abyssal Guardian | summonguardian | Uncommon | 4,7 | stößt den Dreizack in den Grund: vor ihm stemmt sich die Riesenkrabbe aus dem Wasser und schlägt die Scheren zusammen | vorn | steht vor ihm und deckt den Rumpf kurz ab, Gesicht frei |
| Feeding Frenzy | feedfrenzy | Uncommon | 4,8 | Finnen ziehen enger werdende Kreise um ihn, das Wasser schäumt, Kiefer schnappen aus der Flut | geteilt |  |
| Spawn Brood | spawnbrood | Uncommon | 4,8 | neben ihm quillt eine Traube Laich empor, die Eier beben; eines platzt, der Schlüpfling springt heraus | vorn |  |
| Tribute of the Deep | deeptribute | Uncommon | 4,8 | der Diener löst sich in einer Welle auf; sie rollt hinter der ganzen Gruppe her und legt vor jeden Helden einen Schild aus Wasser | geteilt |  |
| Command: Devour | cmddevour | Uncommon | 4,8 | zeigt nach vorn: hinter ihm wächst das Wasserbild seines stärksten Dieners als riesiges Gebiss, reißt auf und schlägt zu | hinten, ragt weit hinaus |  |
| Abyssal Assassin | summonassassin | Uncommon | 4,8 | nur eine Finne schneidet um ihn herum durchs Wasser, dann schnellt der Assassine vor ihm heraus und stößt mit dem ganzen Leib zu | geteilt |  |
| Call of the Abyss | callabyss | Uncommon | 4,8 | beugt sich über das schwarze Wasser: tief unten glimmt ein Köder auf, kommt näher, ein Auge öffnet sich, dann schließt sich die Flut | vorn |  |
| Call the Specialists | callspecialists | Uncommon | 4,7 | drei Wassersäulen brechen auf, auf jeder reitet ein Spezialist; der Dreizack weist sie der Reihe nach an | geteilt | hinterer Diener halb hinter der Schulter |
| Thick Hide | c3_thickhide | Uncommon | 4,8 | Wasser läuft an ihm hoch und wird zu Panzerplatten; sie schlagen von unten nach oben an, bis er im Schuppenkleid steht | vorn |  |
| Tidal Hatchling | sf_gift_tc_off | Uncommon | 4,8 | ein Schneckenhaus rollt aus der Brandung heran, bekommt Risse und bricht auf: der Jüngling sitzt darin und schnappt nach Luft | vorn |  |
| Kelp Bulwark | sf_gift_tc_def | Uncommon | 4,7 | Kelp wächst vor ihm aus dem Boden, die Halme verflechten sich zum Bollwerk, Muscheln setzen sich darauf | vorn | Muscheln dicht gesetzt |
| Blood in the Water | bloodwater | Rare | 4,8 | von der Dreizackspitze fällt ein Tropfen Blut; das Wasser färbt sich rot, sein stärkster Diener schießt daraus hervor, setzt über ihn hinweg und taucht wieder ein | geteilt |  |
| Deep Current | deepcurrent | Rare | 4,7 | eine Wassersäule legt sich in drei gegenläufigen Bändern um den Helden, Fische ziehen darin vorn und hinten vorbei, sie dreht sich fest | geteilt | Bänder recht gleichmäßig |
| Leviathan | summonleviathan | Rare | 4,8 | hebt den Dreizack: zwischen den Reihen steigt die Seeschlange auf, Buckel ragen aus dem Wasser, sie brüllt und taucht zu ihrem Platz ab | Lücke zwischen den Reihen |  |
| Tidal Offering | tidaloffering | Rare | 4,8 | ein Geysir hebt den schwächsten Diener in die Höhe, dort zerstiebt er; der Regen fällt auf alle Helden und wird zu Muschelschilden | geteilt |  |
| Command: Crush | cmdcrush | Rare | 4,8 | ballt die Hand: vor jedem Gegner brechen zwei Riesenscheren aus dem Boden und klappen von beiden Seiten über ihm zu | am Ziel, vor dem Gegner |  |
| Abyssal Instincts | abyssinstinct | Rare | 4,8 | hinter ihm taucht ein uralter Anglerfisch auf und schließt ihn in den offenen Rachen; über den Zähnen pendelt der Köder, das Auge am Dreizack antwortet | geteilt |  |
| Abyssal Exploder | summonexploder | Rare | 4,8 | lockt den Kugelfisch heran: er pumpt sich in drei Stößen auf, die Stacheln fahren aus, dann lässt er Luft ab und hüpft an seinen Platz | vorn |  |
| Abyssal Sacrifice | abyssacrifice | Rare | 4,8 | alle Diener werden in einen schwarzen Mahlstrom gerissen; er bricht als Reihe dunkler Wellen über den Gegnern nieder | geteilt |  |
| Last Offering | lastoffering | Rare | 4,7 | die Diener lösen sich in Lichtblasen auf, steigen über die Gruppe und zerplatzen; auf jeden Helden fällt ein heilender Tropfen | geteilt | ruhige Karte; 2. Durchgang, abgenommen (mind. 4,7) |
| Apex Predator | c3_apex | Rare | 4,8 | ruft den Urhai: er bricht hinter der Reihe aus dem Wasser, zieht im Bogen über den Rufer und schlägt vor ihm ein, seine Finne bleibt lauernd stehen | geteilt | 2. Durchgang, abgenommen (mind. 4,7) |
| Abyssal Pact | abyssalpact | Epic | 4,8 | streckt die Schwimmhauthand aus: aus der Lache wächst ein Arm aus Wasser, umfasst sie, der Pakt leuchtet auf und läuft in den Dreizack | vorn | 2. Durchgang, abgenommen (mind. 4,7) |
| Brood Mother | broodmother | Epic | 4,7 | ruft die Brutmutter: eine alte Riesenkrabbe wuchtet sich mit Eiern auf dem Panzer an Land, die Eier platzen, die Jungen springen ins Wasser | vorn | die Mutter ist die Kreatur aus der Kachel, groß und mit Laich |
| Hive Fusion | hivefusion | Epic | 4,8 | zwei Brutlinge springen in einen Kokon aus Rogen, er wird fest, pocht immer schneller und birst: heraus kommt ein einziger, viel größerer | vorn |  |
| The Awakening | awakening | Epic | 4,8 | hebt beide Arme: hinter der Gruppe wird das Wasser schwarz, sechs riesige Augen gehen nacheinander auf und folgen dem Dreizack zu den Gegnern | hinten, ragt weit hinaus |  |
| Abyssal Commander | abysscommander | Epic | 4,8 | stößt den Dreizack in den Grund: ein Korallenriff wächst hinter ihm zur Thronwand, seine Diener steigen vor ihm auf und verneigen sich | geteilt |  |
| Mass Fling | massfling | Epic | 4,7 | holt weit aus: Fangarme packen die Diener und schleudern sie einer nach dem anderen, zuletzt schlägt die ganze Flut am Ziel ein | geteilt | Welle deckt die geworfenen Diener kurz zu; 2. Durchgang, abgenommen (mind. 4,7) |
| Abyssal Mutation | abyssmutation | Epic | 4,8 | zeigt auf seinen Brutling: er schwillt an, bekommt Stacheln und Fangarme und steht nach drei Schüben als Ungeheuer da | vorn |  |
| Call the Endless Brood | endlessbrood | Epic | 4,8 | reißt den Dreizack hoch: eine Fontäne schießt aus dem Boden und speit Brutling um Brutling in hohem Bogen, sie landen rings um ihn und hüpfen davon | vorn |  |
| Consume the Brood | c3_consumebrood | Epic | 4,8 | der Stärkste reißt das Maul auf und schlingt die Geschwister hinunter, mit jedem Bissen wächst er; am Ende rülpst er eine Blase | vorn |  |
| Commander of the Sea | seacommander | Legendary | 4,8 | hebt den Dreizack: hinter der Gruppe rollt eine gewaltige Welle an, auf ihrem Kamm reiten alle fünf Diener, sie bricht und jeder springt an seinen Platz | geteilt |  |
| The Sleeping One | summonsleeper | Legendary | 4,8 | beugt sich ehrfürchtig: hinter den Helden hebt sich der Schläfer aus der Tiefe, atmet, ein Lid öffnet sich einen Spalt, dann sinkt er zurück | geteilt |  |
| Heart of the Abyss | heartabyss | Legendary | 4,8 | reißt die Hand hoch: aus der Tiefe steigt ein gewaltiges Herz, seine Adern greifen nach ihm und schlagen mit ihm im Takt; Wellen laufen durch alles | geteilt |  |
| Ancient Command | ancientcommand | Legendary | 4,8 | stampft auf: hinter ihm erhebt sich der ertrunkene König und stampft mit ihm, der Befehl läuft als Schockwelle durchs Wasser bis unter die Gegner, die Diener antworten | geteilt |  |

## Noten Knockout Champion und gemeinsame Brawler-Karten (`card_anim/knockout.js`)

64 Karten. Je Karte 5 bis 10 Bilder angesehen, danach Video mit Mitspieler und drei Gegnern, Wald und Nacht im Wechsel. Schläge nach Regel 1f, Ebenen nach Regel 8b. Eigenbewertung durch den Zeichner.

| Karte | Schlüssel | Seltenheit | Note | Ebene | Handlung | Anmerkung |
|---|---|---|---|---|---|---|
| Chokehold | chokehold | Common | 4,7 | vorn | packt den Gegner mit beiden Fäusten am Kragen und drückt zu, bis ihm schwindlig wird |  |
| Deep Breath | deepbreath | Common | 4,7 | vorn | zieht die Luft in Strömen ein, die Brust schwillt, dann stößt er sie weit nach vorn aus |  |
| Grit Teeth | grit | Common | 4,8 | vorn | beißt auf eine Eisenstange und zieht beide Enden nach unten: sie biegt sich, die Zähne halten, und dann ist sie durch |  |
| Iron Jaw | ironjaw | Common | 4,8 | vorn | schlägt sich selbst ans Kinn: es klingt nach Eisen, und eine genietete Kieferplatte sitzt da, wo der Schlag traf |  |
| Planning Ahead | planahead | Common | 4,7 | vorn | hebt eine große Sanduhr vor die Brust, dreht sie um und stellt sie neben sich: der grüne Sand läuft schon für die nächste Runde |  |
| Provoke | provoke | Common | 4,7 | vorn | schwingt ein rotes Tuch wie ein Stierkämpfer: die Gegner schauen nur noch darauf | ruhige Geste |
| Sturdy Body | sturdybody | Common | 4,9 | vorn | spannt den Rumpf an, und Ziegel für Ziegel mauert sich eine Wand auf seinem Bauch auf |  |
| Drop the Guard | dropguard | Common | 4,7 | vorn | er läßt die Fäuste sinken, der Schild, der vor ihm schwebte, kippt um und scheppert auf den Boden |  |
| Flex | flexcard | Common | 4,8 | vorn | spannt erst den einen, dann beide Arme an, der Bizeps wächst zu einem Berg |  |
| Hand Wraps | handwraps | Common | 4,7 | vorn | wickelt sich die weiße Bandage um die Faust, Lage für Lage, und zieht sie fest |  |
| Cover Up | ko_cover | Common | 4,8 | vorn | Doppeldeckung: drei Schläge prallen an den Unterarmen ab, jeder schiebt ihn ein Stück, dahinter glüht grün das Herz |  |
| Ring Entrance | ko_entrance | Common | 4,8 | geteilt | Einmarsch: verhüllt in der roten Kapuzenrobe unter dem Scheinwerfer, dann reißt er sie herunter |  |
| New Boxing-Gloves | ko_gloves | Common | 4,7 | vorn | ein nagelneues Paar pinker Handschuhe schwebt an der Schnur herab, er fährt hinein und schlägt sie zusammen |  |
| Jump Rope | ko_jumprope | Common | 4,8 | geteilt | springt Seil: der Bogen läuft vor den Füßen durch und hinter dem Kopf wieder hoch |  |
| Rope-a-Dope | ko_rope | Common | 4,8 | geteilt | läßt sich in die Ringseile fallen und deckt sich: kommt ruhig, ich warte |  |
| Mouthguard | mouthguard | Common | 4,7 | vorn | schiebt den türkisen Mundschutz ein, beißt zu, und die Zähne blitzen |  |
| Curfew | curfew | Uncommon | 4,8 | geteilt | zieht die nächtliche Straße hoch: Häuser mit warmen Fenstern stehen hinter der Gruppe, er zeigt „Ruhe“, und ein Licht nach dem anderen geht aus |  |
| Fire Escape | fireescape | Uncommon | 4,8 | geteilt | eine Feuerleiter rasselt herab, er springt hinauf, unter ihm züngeln die Flammen, und er landet daneben |  |
| Ice Bath | icebath | Uncommon | 4,8 | geteilt | lässt sich in eine Wanne voll Eiswasser fallen, das Wasser schwappt über den Rand, er schlottert und strahlt danach |  |
| Again | ko_again | Uncommon | 4,7 | vorn | haut zu; sein violettes Abbild tritt aus ihm heraus und haut an seiner Stelle noch einmal zu, weiter vorn und härter |  |
| Big Talk | ko_bigtalk | Uncommon | 4,8 | geteilt | das Mikrofon fährt hoch, er brüllt, und mit jedem Wort wird die Sprechblase größer, bis sie lichterloh brennt und die Gegner zurückdrückt |  |
| Driven into a Corner | ko_corner | Uncommon | 4,8 | geteilt | taumelt in die Ringecke, ist am Ende, da glüht die Ecke golden und hält ihn |  |
| Stare Down | ko_focus | Uncommon | 4,8 | vorn | Kopf vor, Blick starr: sein Schatten wird schmal, aus den Augen fällt das Zielkreuz auf den Gegner und rastet ein |  |
| Your Mate Too! | ko_mate | Uncommon | 4,8 | vorn | ein Schlag, drei Fäuste: der Hieb platzt auf und schießt auf jeden Kumpel einzeln los |  |
| Preparation | ko_prep | Uncommon | 4,7 | geteilt | setzt sich auf den Hocker in der Pause, Handtuch um den Hals, Wasser über den Kopf, Atem geht |  |
| Showboat | ko_showboat | Rare | 4,8 | geteilt | Ali-Shuffle: die Füße fliegen, der rechte Arm dreht das Schaufelrad, Wellen schäumen um die Stiefel |  |
| Thick Skin | ko_skin | Uncommon | 4,8 | vorn | verschränkt die Arme, ein Pfeil trifft die nackte Brust und zerbricht wie ein Zahnstocher |  |
| Standing Strong | ko_standing | Uncommon | 4,8 | geteilt | stampft sich auf einen Felssockel und stemmt sich in einen Orkan: Böen, Bretter und Blätter jagen an ihm vorbei, er rückt keinen Fingerbreit |  |
| I Am Strong | ko_strong | Uncommon | 4,8 | geteilt | reißt eine Langhantel vom Boden über den Kopf, die Knie zittern, dann steht er |  |
| Taped Up | sf_gift_ko_def | Uncommon | 4,8 | geteilt | wickelt Silberklebeband um die Rippen: die Rolle umkreist ihn vorn und hinten |  |
| Ringside Roar | sf_gift_ko_off | Uncommon | 4,8 | geteilt | reißt die Faust hoch, sie fängt Feuer, sein Gebrüll läßt den Ring beben |  |
| Bring It | bringit | Rare | 4,8 | vorn | scharrt mit dem Fuß wie ein Nashorn, schnaubt Dampf und senkt die Stirn: kommt schon |  |
| Chokeslam | chokeslam | Rare | 4,8 | geteilt | packt den Gegner am Hals, stemmt ihn über den Kopf und schmettert ihn in den Boden, daß die Nachbarn springen |  |
| Push Back | pushback | Rare | 4,8 | vorn | stemmt sich mit beiden Händen gegen den vordersten Gegner und schiebt ihn durch den zweiten hindurch |  |
| Safety Net | safetynet | Rare | 4,8 | geteilt | zwischen zwei Pfosten schnellt ein Netz hoch, er wirft sich hinein und wird weich zurückgefedert |  |
| Roaring Crowd | ko_crowd | Rare | 4,8 | geteilt | Arme hoch: hinter ihm springt das Publikum auf, Schaumfinger, Fahnen, Konfetti |  |
| Feint | ko_feint | Rare | 4,8 | geteilt | sein rotes Trugbild schlägt eine Gerade, er selbst taucht darunter ab und kommt mit dem Haken hoch |  |
| Hard Choice | ko_hard | Rare | 4,8 | vorn | in der einen Faust lodert die Wut, in der anderen wächst der Schild, beide werden schwer wie Waagschalen; dann schlägt er beides vor der Brust zusammen |  |
| Hit Me Baby | ko_hitme | Rare | 4,8 | vorn | zeigt aufs Kinn, breitet die Arme aus, kassiert die Riesenfaust und lacht: die Faust ist platt |  |
| Quick Jab | ko_jab | Rare | 4,7 | vorn | drei Geraden so schnell, daß die Fäuste wie ein Fächer in der Luft stehen |  |
| Tough as Nails | ko_nails | Rare | 4,8 | vorn | Eisennägel schieben sich aus dem Handschuh, eine graue Faust prallt drauf, die Nägel verbiegen, sein Herz lacht |  |
| Battle Tactics | ko_tactics | Legendary | 4,8 | geteilt | die Kreidetafel klappt auf, er zeigt drauf: Kreuz, Pfeil, Treffer, alles nach Plan |  |
| Transfer | ko_transfer | Rare | 4,8 | geteilt | der rechte Handschuh ist prall und glüht; er presst, und die ganze Kraft wandert über die Schultern in den linken, der zur stählernen Riesenfaust anschwillt |  |
| Turtle Up | ko_turtle | Rare | 4,7 | geteilt | duckt sich tief zusammen, der Panzer klappt über ihn, zwei Schläge kullern ab, dann lugt er heraus |  |
| Come At Me | comeatme | Epic | 4,8 | vorn | breitet die Arme aus, und rund um ihn fahren Igelstacheln auf: wer zuschlägt, tut sich selbst weh |  |
| Get Up | getup | Epic | 4,8 | geteilt | der Ringrichter zählt mit der flachen Hand auf dem Boden: sieben, acht, neun. Beim neunten Schlag steht er wieder |  |
| Immovable | immovable | Epic | 4,8 | vorn | stampft sich fest: Steine türmen sich um die Füße, der Körper wird grauer Fels, und ein Stoß geht einfach an ihm zu Bruch |  |
| Down With All of You | ko_down | Epic | 4,8 | vorn | holt aus wie beim Kegeln: die violette Kugel rollt durch alle Gegner, die Reihe fliegt hoch wie Kegel |  |
| FURY FURY FURY | ko_fff | Epic | 4,8 | geteilt | Hau den Lukas: dreimal schmettert er die Faust von oben auf den Block, der Zeiger schießt höher und höher, beim dritten Mal schlägt oben die Glocke und der Turm speit Feuer |  |
| Granite Chin | ko_granite | Epic | 4,9 | vorn | der Kopf wird zu Granit; die Faust, die ihn trifft, zerbröselt |  |
| Muscle Memory | ko_muscle | Epic | 4,8 | geteilt | der Sandsack kracht herab, vier Schläge aus dem Gedächtnis: die alten Schläge schlagen als Schatten mit |  |
| Overcharge | ko_overcharge | Epic | 4,8 | geteilt | zieht Blitze aus der Luft zwischen seine Fäuste, die Kugel wächst und zittert, er hält sie gerade noch |  |
| Second Round | ko_round2 | Epic | 4,8 | geteilt | der Gong, die Rundentafel: er stemmt das Schild mit der großen Zwei hoch, geht damit auf und ab und kommt mit der Faust zurück |  |
| Tricked You | ko_tricked | Epic | 4,8 | geteilt | stellt das Geschenk hin, klopft an, und statt Schleife springt die Federfaust heraus: reingelegt |  |
| Double, No Triple | ko_triple | Epic | 4,8 | vorn | ein Schlag, noch einer, und der dritte kommt als Fächer aus drei Riesenfäusten | 2. Durchgang |
| Unleash | ko_unleash | Epic | 4,8 | vorn | Ketten halten beide Handgelenke und die Brust; er reißt die Arme auseinander, die Glieder ziehen sich lang, und dann bersten alle Ketten |  |
| Unbreakable Will | unbreakable | Legendary | 4,8 | geteilt | ein Felsblock kracht auf seine Hände und drückt ihn in die Knie; er zittert, stemmt sich hoch, und der Fels bricht über ihm entzwei |  |
| Counter Punch | knockout | Legendary | 4,8 | geteilt | 26.12. neu: Feuerkugel über dem Kopf sammeln und schlagen, rot offensiv, blau defensiv, fünf Stufen nach Schaden |  |
| Come and Get It | ko_comeget | Legendary | 4,8 | geteilt | der ganze Ring klappt um die Gruppe auf, Scheinwerfer an, er winkt sie alle zu sich und steckt jeden Schlag weg |  |
| I Knock You Out | ko_knockyou | Legendary | 4,8 | geteilt | hinter ihm wächst er selbst als goldener Riese und führt jeden Schlag mit; der letzte wirft Sterne |  |
| Last Resort | ko_lastresort | Legendary | 4,8 | geteilt | letzter Ausweg: er schlägt die Scheibe des roten Notfallkastens ein, zieht die brennende Faust heraus und rammt sie in den Boden, der Riss läuft zu allen Gegnern | v3 (c55fc576): das Feuer umschließt auch große Gegner |
| Megaton Punch | ko_megaton | Legendary | 4,9 | geteilt | stemmt einen Handschuh in die Luft, der dreimal größer wird, bis er wie ein Komet brennt, und zieht ihn in die Faust |  |
| All Mighty | ko_mighty | Legendary | 4,9 | geteilt | Faust gen Himmel: eine Lichtsäule fällt herab, die Krone setzt sich auf den Handschuh, Funken strömen in die Faust |  |
| Round One K.O. | ko_round1 | Legendary | 4,9 | geteilt | geht hin, ein Aufwärtshaken von ganz unten, der Gegner fliegt; über ihm läutet der goldene Gong |  |

## Noten Drunken Master (`card_anim/drunkmaster.js`)

43 Karten. Je Karte 5 bis 10 Bilder angesehen, danach Video mit Mitspieler und drei Gegnern, Wald und Nacht im Wechsel. Schläge nach Regel 1f, Ebenen nach Regel 8b. Eigenbewertung durch den Zeichner.

| Karte | Schlüssel | Seltenheit | Note | Ebene | Handlung | Anmerkung |
|---|---|---|---|---|---|---|
| Chaser | chaser | Common | 4,7 | geteilt | kippt ein Gläschen, wirft es über die Schulter und beißt in die Limette |  |
| Oopsie Doopsie | dmoopsie | Common | 4,8 | geteilt | bestehender eigener Angriff, bleibt |  |
| I Thrive in Sadness | dmthrive | Common | 4,8 | geteilt | Regenwolke weint ihr in die Schale, dann schickt sie die Wolke zum Gegner, dort regnet Gift |  |
| Fume Jab | dmx_jab | Common | 4,7 | vorn | drei Handstöße, die Faust in grünem Dunst |  |
| Firewater Rinse | dmx_rinse | Common | 4,7 | vorn | gießt aus der umgedrehten Flasche brennenden Schnaps von oben, Feuersäulen schlagen hoch |  |
| Sobering Slap | dmx_sober | Common | 4,8 | geteilt | bestehende eigene Ohrfeigen, bleibt |  |
| Drunken Fist | drunkenfist | Common | 4,8 | vorn | drei Taumelfäuste mit doppelt gesehenen Händen |  |
| Hiccup Burst | hiccupburst | Common | 4,8 | vorn | aus dem Mund bläht sich eine dicke Hicks-Blase und platzt am Gegner in viele kleine |  |
| Bottle Smash | bottlesmash | Uncommon | 4,8 | geteilt | dicke grüne Weinflasche saust über die Schulter herab, zerspringt auf dem Kopf, der Flaschenhals bleibt in der Hand |  |
| Hit Back | dmhitback | Uncommon | 4,8 | vorn | bindet die Kürbisflasche an ein Seil um den Unterarm: grauer Schlag prallt am Bauch der Flasche ab und fliegt zurück |  |
| Ehh, He Touched Me | dmtouched | Uncommon | 4,8 | geteilt | sieht den giftgrünen Handabdruck auf ihrer Brust, erstarrt, wischt ihn mit spitzen Fingern weg: Gift spritzt nach allen Seiten |  |
| Toxic Drink | dmtoxic | Uncommon | 4,7 | vorn | saugt das Gift in einem grünen Bogen aus dem Gegner in ihre Schale und trinkt sie leer |  |
| You Wanna Fight? | dmwannafight | Uncommon | 4,7 | vorn | schlägt sich an die Brust, dann Kopfnuss und Rückhand mit Schaum |  |
| Fever Sweat | dmx_fever | Uncommon | 4,8 | vorn | peitscht mit dem nassen Schweißtuch, Dampf steigt vom Kopf |  |
| Fume Lure | dmx_lure | Uncommon | 4,8 | geteilt | bindet die Flasche als Räucherampel ans Seil, der Dunst kriecht in Haken zu den Gegnern und zieht sie heran |  |
| Prickly Drunk | dmx_prickly | Uncommon | 4,8 | geteilt | bläht sich auf, die Flasche treibt Stacheln und wächst hinter ihr zu einem riesigen Igelkürbis |  |
| Liquor Breath | firebreath | Uncommon | 4,8 | geteilt | bestehender eigener Feueratem, bleibt |  |
| Morning Draught | sf_gift_dm_def | Uncommon | 4,8 | vorn | zwei Hiebe mit dem dampfenden Teekrug von oben |  |
| Firewater Flask | sf_gift_dm_off | Uncommon | 4,8 | vorn | schleudert brennende Flachmänner, am Boden züngelt Feuer |  |
| Swig | swig | Uncommon | 4,7 | vorn | setzt die Flasche an, kippt sie steil hoch, der Bauch wird rund, dann ein zufriedener Seufzer |  |
| The Next Morning | dmnextmorning | Rare | 4,8 | vorn | drei Hiebe mit dem Kopfkissen, die Federn fliegen |  |
| Drunken Thief | dmthief | Rare | 4,8 | vorn | wirft die Kutte über, schleicht geduckt vor, schnappt einem Gegner den Schild weg und stopft ihn in die Kürbisflasche |  |
| Tipsy Insight | dmx_insight | Rare | 4,8 | vorn | blickt in die Schale, die hinter ihr groß aufsteigt: im Wein öffnet sich ein Auge |  |
| Pour One Out | dmx_pour | Rare | 4,8 | vorn | gießt aus der hoch gehaltenen Flasche: der Strahl füllt vor dem Verbündeten einen Schild bis zum Rand |  |
| Stale Breath | dmx_stale | Rare | 4,7 | vorn | holt tief Luft, bläht die Backen, dann rülpst sie drei dicke Gestankwolken durch die Reihe | Wolken schlicht |
| Hiccup Combo | hiccup | Rare | 4,8 | vorn | Hicks: hinter ihr platzt ein rosa Elefant hervor und rammt mit dem Rüssel zu | der Elefant verdeckt kurz ihren Unterkörper |
| Jug Toss | jugtoss | Rare | 4,8 | geteilt | zwei Krüge so groß wie ihr Oberkörper fliegen trudelnd und zerplatzen |  |
| Lean Back | leanback | Rare | 4,8 | geteilt | läßt sich rücklings auf die lila Couch fallen, setzt die Schale an den Mund, Beine hoch |  |
| Rice Wine Spray | winespray | Rare | 4,8 | geteilt | bestehender eigener Sprühstrahl, bleibt |  |
| Bottomless Gourd | bottomless | Epic | 4,8 | geteilt | riesige Kürbisflasche steigt hinter ihr auf, aus dem Hals schießt eine Weinfontäne, die sich um sie herumlegt |  |
| Afterparty Strike | dmafterstrike | Epic | 4,8 | vorn | Partyhut auf, Wecker gestellt: die Faust lädt sich mit Konfetti und Zeigern auf und hält zum Schlag bereit |  |
| Dual Edged Bottle | dmdual | Epic | 4,8 | geteilt | bestehender eigener Angriff mit zwei Flaschen, bleibt |  |
| Rehab | dmrehab | Epic | 4,8 | geteilt | Rehab: sie rammt ein Verbotsschild an seiner Stange in den Boden, kippt den Rest aus der Flasche darüber hinweg weg und lehnt sich nüchtern und stolz daran |  |
| Distill the Venom | dmx_distill | Epic | 4,9 | geteilt | Destille: Gift und Glut laufen aus dem Gegner durch die Kühlschlange, unten tropft rosa Lebenssaft in ihre Schale |  |
| Drunken Haze | dmx_haze | Epic | 4,9 | geteilt | schwankt so heftig, dass sie sich vervierfacht; ein grauer Schlag fährt durch ein Trugbild und verpufft |  |
| Leeching Fumes | dmx_leech | Epic | 4,8 | geteilt | zwei Dunstfäden, giftgrün und glutrot, winden sich aus den Gegnern zu einem Zopf und nähren das Herz vor ihrer Brust |  |
| Wobbly Fortress | wobblyfort | Epic | 4,8 | geteilt | Fässer stapeln sich von selbst zur Burg, Fahne drauf, alles wackelt und hält |  |
| Afterparty | dmafterparty | Legendary | 4,9 | geteilt | Party: Lichterkette über alle Helden, jeder bekommt einen Hut, die Bowle schwappt über, alle Fäuste dampfen giftgrün |  |
| Bottle Cap | dmbottlecap | Legendary | 4,8 | geteilt | tellergroße Kronkorken sägen von Kopf zu Kopf, der vierte ist ein Wagenrad |  |
| Fallback | dmfallback | Legendary | 4,9 | geteilt | läßt sich rücklings fallen: ein Faß fängt sie, zerbirst, die Weinwoge wirft sie wieder auf die Beine, aus einer Faust werden drei |  |
| Hangover Breakfast | dmhangover | Legendary | 4,8 | geteilt | Spiegeleier klatschen gegen die Beine, dann Würste und Speck, zuletzt trifft die riesige Bratpfanne flach die Scheitel der ganzen Reihe, Gesichter und Balken bleiben frei |  |
| Iron Liver | dmx_liver | Legendary | 4,8 | geteilt | drückt sich die eigene Leber vor den Bauch, nietet mit dem Hammer von oben drei Eisenplatten darauf, reckt die Fäuste, und das Gift perlt ab |  |
| Thousand-Cup Sage | dmx_sage | Legendary | 4,8 | geteilt | sechs Schläge im Kreis der Schalen, hinter jedem Ziel wächst ein Schalenberg, zuletzt kippt die Meisterschale aus und alles stürzt | bei drei Zielen verteilt sich der Schalenberg |

## Noten Nightfighter (`card_anim/nightfighter.js`)

45 Karten. Je Karte 5 bis 10 Bilder angesehen, danach Video mit Mitspieler und drei Gegnern, Wald und Nacht im Wechsel. Schläge nach Regel 1f, Ebenen nach Regel 8b. Eigenbewertung durch den Zeichner.

| Karte | Schlüssel | Seltenheit | Note | Ebene | Handlung | Anmerkung |
|---|---|---|---|---|---|---|
| Boxing Strike | boxingstrike | Common | 4,7 | vorn | Koffer als Deckung vor der Brust, dann die Gerade mit dem großen goldenen Schlagring |  |
| Brass Knuckles | brassknucks | Common | 4,8 | vorn | Gerade und Haken, der Ring drückt vier Male ein |  |
| Elbow Flurry | elbowflurry | Common | 4,7 | vorn | vier Ellbogenstöße mit breiten Schwungbögen |  |
| Loosen the Tie | loosentie | Common | 4,7 | vorn | zieht den Krawattenknoten auf, der Schlips schwingt frei, der oberste Knopf springt ab, tiefer Atemzug |  |
| Pocket Sand | pocketsand | Common | 4,7 | geteilt | greift in die Tasche und schleudert Sand: eine große Wolke hüllt den Kopf ein, danach kreisen Sternchen |  |
| Grease the Palm | sfg_grease | Common | 4,7 | geteilt | schnippt einen Goldtaler, der im Flug tellergroß wird und dem Gegner vor die Brust schlägt |  |
| Shakedown | sfg_shakedown | Common | 4,7 | vorn | dreht den Gegner auf den Kopf und schüttelt ihm Münzen aus den Taschen | die Hand hält den Fuß nicht bei jeder Gegnerform genau |
| Velvet Rope | sfg_velvet | Common | 4,8 | vorn | spannt die Kordel zwischen zwei goldenen Pfosten vor dem Schützling auf, bei gefüllter Kasse vor allen |  |
| Slip Away | slipaway | Common | 4,8 | geteilt | zieht den Hut, der Schützling versinkt in Rauchschwaden, nur der Hut schwebt noch und landet wieder auf dem Kopf |  |
| Briefcase Bonk | briefcasebonk | Uncommon | 4,8 | geteilt | bestehender eigener Kofferhieb über Kopf, bleibt |  |
| Call Them Out | callout | Uncommon | 4,7 | geteilt | brüllt dreimal ins Megafon: immer größere Schallwellen treffen, zuletzt steht der Gegner im Scheinwerferkegel |  |
| Nice Suit! | nicesuit | Uncommon | 4,8 | geteilt | läßt sich maßschneidern: das Maßband wirbelt um ihn, dann ein Ruck am Revers, goldene Nähte und Knöpfe blitzen auf |  |
| You Are Paying My Provision | provision | Uncommon | 4,7 | vorn | rollt eine endlose Rechnung zum Gegner aus und zieht ihn daran in die erste Reihe |  |
| Rabbit Punches | rabbitpunch | Uncommon | 4,7 | vorn | schlüpft mit Hasenohren hinter den Gegner, fünf Schläge in den Nacken | nutzt die vorhandenen Schläge von hinten, neu sind Ohren und Treffer |
| On the House | sf_gift_sn_def | Uncommon | 4,7 | vorn | serviert dem Gegner einen Cocktail aufs Haus: das Tablett deckt ihn selbst, das Glas segelt hinüber |  |
| Unpaid Tab | sf_gift_sn_off | Uncommon | 4,8 | vorn | zieht den langen Bierdeckelzettel aus, das Stempelholz schlägt von schräg oben auf den Leib des Gegners: dort steht DUE, das Gesicht bleibt frei |  |
| Collection Day | sfg_collection | Uncommon | 4,8 | vorn | Koffer, Gerade, Haken, je Treffer reißt ein Kalenderblatt ab |  |
| Hush Money | sfg_hush | Uncommon | 4,8 | vorn | Finger auf die Lippen, dann stapelt sich vor dem Schützling eine Mauer aus Geldbündeln |  |
| Settle Out of Court | sfg_settle | Uncommon | 4,75 | geteilt | hält den Schuldschein mit rotem Kreuz vor und zerreißt ihn, das Kreuz am Gegner bricht mit; die Fetzen werden zu Geldscheinen | `nightfighter2.js`, 01.01. |
| Generous Tip | sfg_tip | Uncommon | 4,8 | geteilt | wirft dem Mitspieler das volle Trinkgeldglas zu, dort platzt es in Scheine und blaue Funken |  |
| Sucker Punch | suckerpunch | Uncommon | 4,8 | vorn | pfeift unschuldig, dann der Haken: der Gegner hebt vom Boden ab, Münzen spritzen |  |
| Too Hard to Hit | toohard | Uncommon | 4,8 | vorn | er klopft sich zweimal auf die Brust: vor der ganzen Gruppe fährt eine Stahlwand hoch und schiebt eine zweite Reihe aus, Flasche und Barhocker fliegen im Bogen heran und zerbrechen daran |  |
| Alley Ambush | alleyambush | Rare | 4,8 | geteilt | Hinterhof mit Ziegelwand und Laterne, vier Schläge von hinten | Kulisse hinten, Laterne seitlich frei |
| Black Ledger | blackledger | Rare | 4,8 | vorn | schlägt das schwarze Buch auf, schreibt fünf Kreuze hinein; jedes brennt sich dem Gegner auf |  |
| I See You All | iseeyou | Rare | 4,8 | vorn | hält sich eine riesige Lupe vors Gesicht: sein Auge darin schaut die Reihe ab, der Lichtkegel nimmt jeden ins Visier |  |
| Last Call | lastcall | Rare | 4,8 | vorn | sechs Hiebe, der Bierkrug schwappt und schäumt |  |
| Next Time | nexttime | Rare | 4,8 | vorn | zieht die Taschenuhr am Rädchen auf, rote Glut der Vergeltung wird hineingesogen, Deckel zu |  |
| Daypay | payday | Rare | 4,8 | vorn | zwei Hiebe mit dem vollen Geldsack von oben, Nebenmänner bekommen Münzen ab |  |
| Hired Muscle | sfg_hired | Rare | 4,7 | geteilt | der gemietete Hüne stapft herbei, stellt sich neben den Schützling und schlägt zweimal die Faust in die Hand | Hüne steht neben dem Schützling |
| Paid Off the Ref | sfg_paidref | Rare | 4,8 | geteilt | pfeift auf der goldenen Pfeife ab und wirft jedem Gegner ein dickes Geldbündel zu, es platzt in Scheine auf |  |
| Breach of Contract | sfg_breach | Rare | 4,8 | geteilt | rollt den Vertrag aus, zahlt Handgeld und haut mit dem Schlagring das Siegel darauf; die Zeilen legen sich als Band um den Gegner | `nightfighter2.js`, 01.01. |
| On the Take | sfg_take | Rare | 4,7 | vorn | die Umschläge der Bestochenen fliegen ihm zu, er steckt sie ein und klopft sich auf die Brusttasche | Umschläge klein |
| Briefcase Swing | briefcaseswing | Epic | 4,8 | geteilt | der Koffer wächst im Schwung zum Ungetüm, Scheine und Münzen fliegen vom Ziel auf alle anderen |  |
| Compound Interest | interest | Epic | 4,8 | vorn | schnippt: neben jedem Gegner wachsen Münztürme, das rote Kreuz verdoppelt sich und verdoppelt sich wieder |  |
| Last Warning | lastwarning | Epic | 4,9 | vorn | die Warntafel saust von oben auf den Kopf, zwei kleine Tafeln bleiben stehen, Sternchen kreisen |  |
| Overtime | overtime | Epic | 4,8 | geteilt | sieben schnelle Schläge neben der großen Straßenuhr, deren Zeiger rasen |  |
| Selling All Savings | sellsavings | Epic | 4,8 | vorn | zwölf Münzstrahlen aus dem Sparschwein mit Rückstoß in Arm und Schulter, es bekommt Risse, wird am Ende leer geschüttelt (eine letzte Münze) und am Boden zerschlagen |  |
| Payroll | sfg_payroll | Epic | 4,8 | geteilt | Klemmbrett in der Hand, hakt Namen ab; zu jedem Haken steigt ein Lohnumschlag auf, alle drei kreisen um ihn |  |
| Everyone Has a Price | sfg_price | Epic | 4,8 | vorn | Auktion: der Hammer saust von oben nieder, dem Gegner hängt ein Preisschild um den Hals, verkauft |  |
| Make It Rain | sfg_rain | Epic | 4,8 | geteilt | bestehender eigener Geldregen, bleibt |  |
| Stock Market Genius | stockgenius | Epic | 4,9 | vorn | reißt den Arm hoch: neben ihm klettern Kurskerzen Stufe um Stufe, der goldene Pfeil schießt obenauf, Münzen regnen |  |
| Final Notice | finalnotice | Legendary | 4,9 | geteilt | Koffer über Kopf, der Riesenbrief kracht mit ihm auf den Gegner |  |
| I Got Your Back | gotyourback | Legendary | 4,8 | vorn | spannt den großen Schirm auf und stellt sich vor die Gruppe: Kugeln prallen von jedem Schirm ab |  |
| Pyramid Scheme | pyramid | Legendary | 4,9 | geteilt | breitet die Arme aus: neben ihm türmt sich die goldene Pyramide, das Auge schickt jedem Gegner einen Strahl | steht neben ihm, sehr breite Gruppen: ragt Richtung Gegner |
| Kingpin | sfg_kingpin | Legendary | 4,9 | geteilt | der Thron wächst hinter ihm, die Krone senkt sich auf sein Haupt, alle Gegner beugen das Knie und ihr Gold rollt zum Thron | Thron hinten, Armlehnen und Krone vorn |
| Hostile Takeover | sfg_takeover | Legendary | 4,8 | geteilt | je Treffer stürzt ein ganzes Hochhaus senkrecht auf den Gegner |  |
| Whole Block's Watching | wholeblock | Legendary | 4,8 | geteilt | eine ganze Häuserzeile wächst hinter den Gegnern, bei jedem der drei Beben gehen Fenster mit Zaungästen an |  |

## Noten Deadeye und gemeinsame Ranger-Karten (`card_anim/deadeye.js`)

65 Karten neu, 1 vorhandene eigene bleiben. Jede Karte in mehreren Zeitpunkten vergrößert angesehen (Mitspieler daneben, drei Gegner), Maßstab sind die Thornwarden-Karten. Ebenen je Karte gemessen (`card_anim_mess.py`); Karten, deren Hauptmotiv überwiegend hinter der Figur lag, sind danach umgebaut; ganz hinten bleiben nur Kulissen, die deutlich über die Figur hinausragen. Bogenhaltung nach Regel 1f: Bogenarm und Zugarm in einer Linie, Ellbogen hinten auf Schulterhöhe. Die gemeinsamen Karten tragen je Figur eigene Pfeile, der Rift Architect schießt sie durch seine Tore.

| Karte | Schlüssel | Seltenheit | Note | Ebenen | Handlung | Anmerkung |
|---|---|---|---|---|---|---|
| Spark Arrow | sparkarrow | Common | 4,7 | vorn | ein Funke springt aus der Spitze: kleiner Zackenring am Ziel, sonst nichts | sehr leise, erzeugte Karte |
| Loose Arrow | ar_loosearrow | Common | 4,8 | vorn | ohne langes Zielen: der Pfeil steckt, eine Feder löst sich und segelt herab |  |
| Hunter's Crouch | ar_crouch | Common | 4,8 | vorn | geht hinter hohem Gras in die Hocke |  |
| Twin Arrows | ar_twinarrows | Common | 4,7 | vorn | zwei Pfeile sitzen am Ende dicht nebeneinander, beim zweiten zittern beide |  |
| Scout Ahead | ar_scoutahead | Common | 4,8 | vorn | Hand über den Augen, sucht den Horizont ab; vor ihm wehen zwei Karten aus Wegzeichen auf |  |
| Leather Guard | ar_leatherguard | Common | 4,8 | vorn | Schuppe um Schuppe klappt ein genähter Lederschurz um die Hüfte, der Gurt zieht ihn fest |  |
| Heavy Draw | ar_heavydraw | Uncommon | 4,8 | vorn | der Bogen ächzt; der Pfeil schlägt so schwer ein, dass hinter dem Ziel der Boden aufreißt |  |
| Volley | ar_volley | Uncommon | 4,8 | vorn | Salve: hinter der Front gehen weitere Pfeile nieder und bleiben im Boden stehen |  |
| Field Dressing | ar_fielddressing | Uncommon | 4,8 | vorn | wickelt eine Binde: das Band läuft um das Ziel, zieht fest und wird mit einem Knoten geschlossen |  |
| Tag Shot | de_tagshot | Common | 4,8 | geteilt | aus der Hüfte: Bogen quer, kurzer Schuss, die Kreidepatrone platzt und malt ein Kreuz |  |
| Steady Shot | de_steadyshot | Common | 4,8 | vorn | der Peilstrahl zittert, sie atmet aus, er wird ruhig, dann ein glatter Schuss genau auf den Punkt |  |
| Finishing Shot | de_finishing | Common | 4,8 | geteilt | setzt einen Schritt nach und schießt den schwarzen Pfeil glatt hindurch: er steckt hinter dem Ziel im Boden |  |
| Spotter's Glass | de_spotglass | Common | 4,8 | vorn | dreht am Rädchen des Monokels: das Glas wirft eine Linse auf das Ziel, die scharf gestellt wird |  |
| Light Feet | de_lightfeet | Common | 4,7 | geteilt | zwei leichte Hüpfer: weg vom Fleck, noch ehe der Staub liegt |  |
| Overwatch | de_overwatch | Common | 4,7 | geteilt | steckt dem Schützling einen Pfeil vor die Füße, ihr Laser zieht davor einen Wachbogen über den Boden | der Wachbogen liegt beim Verbündeten nah am linken Bildrand |
| Sandbag Wall | de_sandbag | Common | 4,9 | vorn | fünf Sandsäcke klatschen nacheinander zu einer Brustwehr zusammen, sie duckt sich dahinter und klopft den obersten fest |  |
| Sentry Shot | de_sentry | Common | 4,8 | vorn | schießt, kniet ab und steckt den nächsten Pfeil griffbereit vor sich in den Boden: hier wird Wache gehalten |  |
| Bell Wire | de_bellwire | Common | 4,7 | vorn | spannt dem Gegner einen Draht mit Glöckchen vor die Füße | geht ohne Sprung in die liegende Falle über (`TRAPART`) |
| Nock and Draw | de_nockdraw | Common | 4,7 | vorn | zieht einen Pfeil, lässt ihn einmal um die Finger wirbeln und legt ihn auf | dezent, Lichtsichel folgt der Hand aus dem Köcher, Glanz an der Spitze beim Einrasten |
| Double Nock | de_doublenock | Common | 4,7 | geteilt | zwei Pfeile auf einer Sehne: einer geht gerade, der andere steigt steil auf und fällt als zweiter Treffer herab |  |
| Low Profile | de_lowprofile | Common | 4,8 | geteilt | flach auf den Boden hinter einen herangerollten Stamm; nur der Laser tastet am Boden die Gegner ab |  |
| Perfect Aim | sf_g_perfectaim | Uncommon | 4,8 | vorn | peilt über den Schaft; zwei Visiere gleiten aus zwei Richtungen aufs Ziel und werden eins |  |
| Defensive Precision | sf_g_defprecision | Uncommon | 4,7 | geteilt | hält den Bogen quer vor sich, vier Peilwinkel rasten an ihr ein, ein anfliegender Bolzen zerbricht daran |  |
| Paint Target | de_painttarget | Uncommon | 4,8 | vorn | malt mit dem Laser: der Strahl zieht Kreis um Kreis eine rote Zielscheibe, die Farbe läuft herunter |  |
| Piercing Round | de_piercinground | Uncommon | 4,8 | vorn | kniet ab, Stahlspitze dreht sich im Flug; hinter dem Ziel bricht der Schuss heraus und das Zeichen zerspringt |  |
| Hunter's Volley | de_huntvolley | Uncommon | 4,8 | geteilt | Pfeile mit langen roten Bändern: jedes Band wickelt sich um den Getroffenen |  |
| Double Tap | de_doubletap | Uncommon | 4,8 | vorn | der zweite Pfeil spaltet den ersten im Ziel der Länge nach | 2. Durchgang |
| Spring Snare | de_springsnare | Uncommon | 4,7 | geteilt | eine Schlinge legt sich um die Füße des Gegners, die gebogene Rute dahinter steht unter Spannung | geht ohne Sprung in die liegende Falle über |
| Spotter's Call | de_spottercall | Uncommon | 4,8 | geteilt | zeigt mit dem Pfeil auf jeden Angreifer, auf sie zu schnellen rote Winkel heran; dem Schützling ruft sie Deckung zu |  |
| Watchtower | de_watchtower | Uncommon | 4,8 | geteilt | hinter der Gruppe wächst ein Wachturm mit Laterne in die Höhe |  |
| Return Fire | de_returnfire | Uncommon | 4,8 | geteilt | duckt sich unter einem feindlichen Bolzen weg, der in ihrem Rücken einschlägt, und antwortet aus der Hocke |  |
| Covering Signal | de_signal | Uncommon | 4,8 | geteilt | schießt einen Leuchtpfeil steil hinauf; der helle Stern sinkt neben dem Schützling herab |  |
| Read the Field | de_readfield | Uncommon | 4,7 | vorn | legt die Hand auf den Boden: Fährten glühen auf und laufen von jedem Gegner zu ihr | 2. Durchgang |
| Camouflage Net | de_camonet | Uncommon | 4,8 | geteilt | wirft ein Tarnnetz über die ganze Gruppe: es senkt sich, das Laub bleibt an allen hängen |  |
| Marked for Death | de_markeddeath | Rare | 4,8 | geteilt | an jeden Gegner schlägt ein Steckbrief, mit einem Pfeil festgenagelt |  |
| Deadly Precision | de_deadlyprec | Rare | 4,9 | vorn | das Ziel erscheint im großen Fernrohr, es zoomt zweimal heran, dann sitzt der Schuss genau im Fadenkreuz und sprengt das Glas |  |
| Blast Arrow | de_blastarrow | Rare | bleibt | wie bisher | eigener Angriff der Klasse | vorhandene Animation unverändert |
| Hunter's Focus | de_huntfocus | Rare | 4,8 | geteilt | schließt das eigene Auge, das Monokel glüht auf; über ihrer Schulter rüttelt ein Falke |  |
| Snare Field | de_snarefield | Rare | 4,75 | geteilt | wirft eine Handvoll Schlingen: vor jedem Gegner spannen sich drei Schlingen zwischen Pflöcken und bleiben liegen | geht ohne Sprung in die liegende Falle über; 2. Durchgang |
| Rooftop Perch | de_rooftop | Rare | 4,9 | geteilt | springt auf einen Dachfirst, der unter ihr hochwächst, und legt von oben an; die Peillinie streicht über die Reihe |  |
| Crossfire | de_crossfire | Rare | 4,8 | geteilt | ihr Spiegelbild legt von der anderen Seite an: zwei Peillinien kreuzen sich über der Reihe, zwei Pfeile kreuzen ihren Weg | 2. Durchgang |
| Suppressing Fire | de_suppress | Rare | 4,7 | geteilt | legt sich fest und jagt Pfeil um Pfeil flach vor die Füße der Reihe: ein Zaun aus Schäften, dahinter stockt alles |  |
| Hunter's Rhythm | de_huntrhythm | Rare | 4,8 | geteilt | zupft die Sehne im Takt des Herzens: jeder Schlag läuft als Welle über den Boden, der dritte trifft |  |
| Brothers in Arms | de_brothers | Rare | 4,8 | geteilt | zwei Pfeile gekreuzt hinter der Gruppe, ein rotes Band schnürt sie zusammen: einer für alle |  |
| Ghillie Suit | de_ghillie | Rare | 4,8 | geteilt | aus jeder Naht wachsen Halme und Laub, bis nur noch das rote Glas herausschaut |  |
| Fire Discipline | de_firedisc | Rare | 4,8 | geteilt | geballte Faust: halt. Dann sinkt die Hand, und vor jedem Helden schlagen Pfeile im gleichen Abstand ein |  |
| Volley of Death | de_deathvolley | Epic | 4,9 | geteilt | fünf Salven schwarzer Pfeile: der große trifft und bleibt stecken, zwei weitere schlagen vor und hinter dem Ziel in den Boden |  |
| Lock On | de_lockon | Epic | 4,8 | geteilt | drei Ringe rasten nacheinander entlang der Schusslinie ein, die Pfeilspitze glüht auf |  |
| Rhythm of the Hunt | de_rhythmhunt | Epic | 4,9 | hinten | pfeift; ein Lichthirsch setzt hinter ihr zum Sprung an und nimmt sie mit in seinen Takt |  |
| Bear Trap | de_beartrap | Epic | 4,7 | geteilt | wirft ein großes Fangeisen: es schlägt offen auf, die Kette rasselt fest, die Backen klappen auf und bleiben scharf liegen | geht ohne Sprung in die liegende Falle über |
| Trapper's Instinct | de_trapinstinct | Epic | 4,8 | geteilt | legt die Hand auf die Erde und spürt jede Falle: um sie klappt ein Geistereisen hoch, unter den Gegnern glimmen Umrisse |  |
| Guardian Angel | de_guardian | Epic | 4,9 | geteilt | zwei Schwingen aus weißen Pfeilen öffnen sich hinter dem Schützling und schlagen einmal |  |
| Firing Line | de_firingline | Epic | 4,8 | geteilt | hebt die Hand, zwei rote Schattenschützen treten hinter ihr an, alle drei lassen im selben Moment los |  |
| Steady Vigil | de_steadyvigil | Epic | 4,8 | geteilt | entzündet einen Brandkorb und wacht im Knien: je länger das Feuer steht, desto dichter die Pfeile |  |
| Hunter's Bulwark | de_bulwark | Epic | 4,9 | geteilt | rammt den Bogen in den Boden: eine Palisade schießt hoch, hinten Pfähle, vorn Pfähle mit Seil |  |
| Glancing Round | de_glancing | Epic | 4,8 | geteilt | der Pfeil prallt ab, zerspringt in der Luft zu mehreren und kehrt um: vor jedem Helden schlägt einer als Deckung ein |  |
| Marked Pack | de_markedpack | Epic | 4,8 | geteilt | zieht am roten Faden: vom Gezeichneten spannt er sich zu jedem anderen, das Zeichen läuft daran entlang |  |
| Headshot | de_headshot | Legendary | 4,9 | vorn | hält den Atem an, alles wird still, dann ein einziger Schuss mitten in den Kopf: das Zeichen springt, ein Lichtstrich steht quer im Bild |  |
| Ballista Shot | de_ballista | Legendary | 4,9 | geteilt | der Bogen liegt auf einem Bock und wird zur Ballista: ein mannslanger Bolzen, der Rückstoß wirft sie zurück, der Bolzen geht durch das Ziel hindurch |  |
| Grand Detonation | de_granddet | Legendary | 4,9 | geteilt | drei Sprengpfeile, und die ganze Reihe geht in einer Feuerwand auf: Feuer hinter den Gegnern, Flammen nur zu ihren Füßen |  |
| Watcher's Verdict | de_verdict | Legendary | 4,9 | vorn | alle Deckungspfeile der Gruppe heben sich, sammeln sich hinter ihr zu einem Rad und jagen mit dem großen Pfeil ins Ziel | 2. Durchgang |
| Eternal Vigil | de_eternalvigil | Legendary | 4,8 | geteilt | sie spannt voll und schwenkt den Bogen wachsam übers Feld, der Peilstrahl geht mit; hinter ihr öffnet sich das große rote Wächterauge, ein Kranz aus Pfeilen dreht sich um sie, vorn und hinten | die Iris liegt hinter dem Kopf, der Lidrand und der Pfeilkranz tragen den Moment |
| Overdrive | de_overdrive | Legendary | 4,8 | geteilt | dreht am Monokel, bis es glüht, dann reißt sie zwei Pfeile heraus: überdreht, schneller als ihr eigenes Bild, Dampf schießt aus den Rollen des Bogens; das Räderwerk dahinter ist nur Kulisse |  |
| Endless Hunt | de_endlesshunt | Legendary | 4,9 | geteilt | der Mond steigt hinter ihr auf, ein Geisterrudel bricht aus ihrem Schatten und hetzt durch die Reihe der Gegner | das Rudel läuft kurz hinter den Namensschildern |
| Killing Ground | de_killground | Legendary | 4,7 | geteilt | der Boden unter den Gegnern wird zur roten Zone, Grube um Grube bricht auf und Pfähle schießen heraus | Power, legt beim Ausspielen noch keine Falle: Gruben wie die liegende Falle, schließen sich am Ende |
| No Man's Land | de_nomansland | Legendary | 4,8 | geteilt | die Fläche zwischen den Seiten wird zu Niemandsland: Pfähle, Stacheldraht, Pfeile, alle Gegner gezeichnet |  |

## Noten Stormweaver (`card_anim/stormweaver.js`)

55 Karten neu, 3 vorhandene eigene bleiben. Jede Karte in mehreren Zeitpunkten vergrößert angesehen (Mitspieler daneben, drei Gegner), Maßstab sind die Thornwarden-Karten. Ebenen je Karte gemessen (`card_anim_mess.py`); Karten, deren Hauptmotiv überwiegend hinter der Figur lag, sind danach umgebaut; ganz hinten bleiben nur Kulissen, die deutlich über die Figur hinausragen. Bogenhaltung nach Regel 1f: Bogenarm und Zugarm in einer Linie, Ellbogen hinten auf Schulterhöhe. Die Datei braucht `deadeye.js` davor (Baukasten `window.CAR`).

| Karte | Schlüssel | Seltenheit | Note | Ebenen | Handlung | Anmerkung |
|---|---|---|---|---|---|---|
| Crackle Shot | sw_crackleshot | Common | 4,8 | vorn | beim Loslassen springt ein Funke vom Bogen zurück in ihre Hand und wird zum nächsten Pfeil |  |
| Chain Volley | sw_chainvolley | Common | 4,8 | geteilt | drei Pfeile; von Pfeil zu Pfeil spannt sich eine Kette aus Blitz, die mit jedem Treffer länger wird |  |
| Rapid Fire | sw_rapidfire | Common | 4,7 | vorn | ein Zug, drei Pfeile dicht hintereinander im selben Loch: Nachbilder, die einholen |  |
| Spark Screen | sw_sparkscreen | Common | 4,8 | geteilt | zwei Pfeile rammen vor dem Schützling in den Boden, dazwischen spannt sich ein Gitter aus Blitzfäden |  |
| Nock Sparks | sw_nocksparks | Common | 4,7 | vorn | hebt zwei Pfeile, sie reibt sie aneinander: beide Spitzen zünden |  |
| Gathering Clouds | sw_gatheringclouds | Common | 4,8 | geteilt | kreist mit dem Bogen über dem Kopf: drei Wolken ziehen hinter ihr zu einer Bank zusammen |  |
| Rain Shield | sw_rainshield | Common | 4,8 | geteilt | ein Schirm aus Wasser spannt sich hinter dem Schützling auf, der Regen spritzt daran ab |  |
| Downdraft | sw_downdraft | Common | 4,8 | geteilt | eine Windsäule schlägt von oben auf das Ziel und drückt es zu Boden |  |
| Gust | sw_gust | Common | 4,7 | geteilt | eine Böe fährt von hinten durch Umhang und Haar, Blätter und ein Pfeil wirbeln ihr in die Hand |  |
| Crack of Thunder | sw_crackthunder | Common | 4,8 | geteilt | stößt den Bogen auf den Boden: eine Schockwelle aus Zacken läuft durch die Reihe, unter jedem schlägt der Blitz nach oben |  |
| Weathered Stance | sw_weatheredstance | Common | 4,8 | geteilt | der Wind bricht sich vor dem Schützling: ein Bogen verwitterter Steine fügt sich zusammen, Laub und Regen teilen sich daran |  |
| Gale Shot | sw_galeshot | Common | bleibt | wie bisher | eigener Angriff der Klasse | vorhandene Animation unverändert |
| Overcharged Soul | sf_g_overchargedsoul | Uncommon | 4,7 | geteilt | die Seele tritt als Blitzgestalt aus ihr heraus und wirft drei Pfeile in die Höhe, die in ihre Hand fallen | die drei erzeugten Karten des Spiels liegen kurz über dem Bild |
| Static Barrier | sf_g_staticbarrier | Uncommon | 4,8 | geteilt | fünf Blitzsäulen wachsen als Käfig um sie, oben schließen sie sich zu einer Krone |  |
| Static Barrage | sw_staticbarrage | Uncommon | 4,8 | geteilt | schnelle Folge kleiner Blitzkugeln von der Sehne, jede knistert am Ziel nach |  |
| Supercharge | sw_supercharge | Uncommon | 4,7 | geteilt | hält einen Pfeil hoch, der Bogen lädt ihn auf: er wächst zum gleißenden Blitz | der Kettenblitz des Spiels überlagert die Aufladung kurz |
| Grounding Spike | sw_groundingspike | Uncommon | 4,9 | geteilt | wirft einen eisernen Blitzableiter hinter den Gegner; der erste Funke schlägt sofort ein |  |
| Stormwall | sw_stormwall | Uncommon | 4,9 | geteilt | eine Wand aus Sturmwolken rollt vor die Gruppe, in ihr zucken Blitze |  |
| Forked Lightning | sw_forkedlightning | Uncommon | 4,8 | vorn | ein Blitz, der sich gabelt: drei Zinken schlagen auf drei Höhen ein und brechen hinten wieder heraus |  |
| Siphon Storm | sw_siphonstorm | Uncommon | 4,8 | geteilt | saugt zwei Wolken in einer Spirale in ihre Handfläche; übrig bleibt eine blaue Kugel |  |
| Quickening | sw_quickening | Uncommon | 4,8 | geteilt | verschwimmt vor Tempo: blaue Nachbilder greifen je einen Pfeil, alle fallen in ihr zusammen |  |
| Charged Air | sw_chargedair | Uncommon | 4,8 | geteilt | geladene Luft: Kugeln schweben um den Schützling, Funken springen von einer zur nächsten und schließen ein Netz |  |
| Echo Bolt | sw_echobolt | Uncommon | 4,7 | vorn | der Schuss hallt nach: jeder Wiederholung antwortet ein blasserer Blitz aus der anderen Richtung |  |
| Gale Force | sw_galeforce | Uncommon | bleibt | wie bisher | eigener Angriff der Klasse | vorhandene Animation unverändert |
| Splitting Arrow | sw_splittingarrow | Uncommon | 4,8 | vorn | der Pfeil teilt sich im Flug in zwei; der eine kommt von unten, der andere von oben |  |
| Crackling Aura | sw_cracklingaura | Uncommon | 4,7 | geteilt | Funken kriechen über Brustpanzer, Gürtel und Schultern, um die Füße steht ein Zackenring |  |
| Call Lightning | sw_calllightning | Rare | 4,8 | geteilt | reckt den Bogen; der Blitz schlägt in seine Spitze, sie schleudert ihn über die Wolken weiter auf die ganze Reihe |  |
| Brewing Tempest | sw_brewingtempest | Rare | 4,8 | geteilt | rührt mit dem Bogen; um ihre Hüfte dreht sich eine Scheibe aus Sturmwolken immer schneller |  |
| Cloudburst | sw_cloudburst | Rare | 4,8 | geteilt | Wolkenbruch: eine geschlossene Bank zieht über die ganze Reihe, Regen peitscht herab, Blitze stehen darin |  |
| Ion Tips | sw_iontips | Rare | 4,8 | geteilt | fünf Pfeile stecken im Fächer vor ihr; sie streicht darüber und Spitze um Spitze zündet |  |
| Static Burst | sw_staticburst | Rare | 4,9 | vorn | lädt sich auf und stößt alles auf einmal aus: ein Blitzkranz fährt aus dem Bogen durch jeden Gegner |  |
| Pressure Drop | sw_pressuredrop | Rare | 4,7 | geteilt | der Luftdruck fällt: Ringe sinken von oben herab, Laub fällt schwer, am Boden quillt ein Wolkenkranz auf |  |
| Stormcoat | sw_stormcoat | Rare | 4,8 | geteilt | ein Mantel aus Gewölk legt sich um den Schützling, am Saum läuft ein Blitz entlang |  |
| Lingering Clouds | sw_lingeringclouds | Rare | 4,8 | geteilt | legt sich in die Wolken zurück: ein Polster trägt sie, der Bogen lehnt, unter ihr grollt es leise |  |
| Rolling Thunder | sw_rollingthunder | Rare | 4,8 | vorn | eine Donnerkugel rollt als Wolkenwalze über den Boden ins Ziel und platzt |  |
| Live Current | sw_livecurrent | Rare | 4,8 | geteilt | der Strom läuft vom Boden durch Stiefel, Rumpf und Arm bis in den Bogen und schließt den Kreis |  |
| Humming Quiver | sw_hummingquiver | Rare | 4,8 | geteilt | der Köcher sirrt und leuchtet, die Funkenpfeile zittern darin, springen von selbst heraus und stürzen in hohem Bogen auf die Gegner |  |
| Storm Rhythm | sw_stormrhythm | Rare | 4,8 | geteilt | stampft mit dem Bogen dreimal den Takt; jeder Schlag wirft einen Ring aus Blitz und eine Wolke hoch |  |
| Arc Flood | sw_arcflood | Epic | 4,8 | geteilt | die Pfeile der Hand fächern sich vor ihr auf, Blitze verbinden sie zur Front, dann stürmen alle los |  |
| Skybreaker | sw_skybreaker | Epic | 4,9 | vorn | der Himmel reißt über dem Gegner auf und entlädt sich in einem einzigen gewaltigen Blitz |  |
| High Voltage | sw_highvoltage | Epic | 4,7 | geteilt | zwei Spulen fahren hinter ihr hoch, zwischen den Köpfen klettert ein Lichtbogen | der Kettenblitz des Spiels überlagert den Bogen kurz |
| Galvanic Flurry | sw_galvanicflurry | Epic | 4,8 | geteilt | drei Treffer zeichnen ein Dreieck aus Blitzen auf den Gegner, der letzte schließt es |  |
| Cloud Surge | sw_cloudsurge | Epic | 4,8 | hinten | eine Wolke teilt sich in zwei, zwei in vier; die Bank steht hinter ihr und grollt |  |
| Static Ward | sw_staticward | Epic | 4,8 | geteilt | vor jedem Helden zieht sich ein Schild aus Blitzen zusammen, ein Strang verbindet sie alle |  |
| Cloud Fortress | sw_cloudfortress | Epic | 4,9 | geteilt | eine Burg aus Sturmwolken wächst um den Schützling: Türme mit Zinnen hinten, die Mauer vorn |  |
| Lightning Speed | sw_lightningspeed | Epic | 4,8 | geteilt | sie wird zum Blitz: Zickzack durch vier Orte, an jedem bleibt ein Bild von ihr stehen |  |
| Hurricane Volley | sw_hurricanevolley | Epic | bleibt | wie bisher | eigener Angriff der Klasse | vorhandene Animation unverändert |
| Lightning Spear | sw_lightningspear | Epic | 4,9 | geteilt | schleudert einen mannslangen Speer aus Blitz; er bleibt stecken und zieht drei Einschläge an |  |
| Capacitor | sw_capacitor | Epic | 4,8 | geteilt | zwei Kupferplatten über und unter ihr laden sich auf und entladen sich quer durch den Raum |  |
| Endless Storm | sw_endlessstorm | Legendary | 4,7 | geteilt | eine Endlosschleife aus Blitz steht hinter ihr, zwei Kugelblitze jagen sich darin | die Schleife läuft jetzt vorn an der Hüfte vorbei, der Kettenblitz des Spiels überlagert sie kurz |
| Perfect Storm | sw_perfectstorm | Legendary | 4,9 | geteilt | ein Wirbelsturm wächst hinter ihr in den Himmel, sie steht aufrecht in seinem Fuß |  |
| Living Lightning | sw_livinglightning | Legendary | 4,9 | geteilt | aus dem Blitzschlag hinter ihr steigt ein Donnervogel und schlägt mit den Schwingen | Kopf des Vogels hinter den Energiekugeln |
| Skyfall | sw_skyfall | Legendary | 4,9 | geteilt | der Himmel selbst zerspringt und stürzt in Scherben auf die Reihe, jede Scherbe zieht einen Blitz nach |  |
| Lightning Rider | sw_lightningrider | Legendary | 4,8 | geteilt | springt auf einen liegenden Blitz und reitet ihn in weitem Bogen um den Platz, Pfeile und Wolken im Schlepp |  |
| Shared Sky | sw_sharedsky | Legendary | 4,8 | geteilt | über jedem Helden öffnet sich die Wolkendecke, ein Lichtschacht fällt herab und darin ein Pfeil |  |
| Stormcaller's Brand | sw_stormbrand | Legendary | 4,8 | geteilt | reckt den Bogen gegen den Feind; drei Blitze brennen ihm das Zeichen des Sturms ein |  |
| Eye of the Hurricane | sw_eyehurricane | Legendary | 4,9 | geteilt | im Auge des Orkans: zwei Wolkenkränze kreisen um sie, sie selbst steht still mit geschlossenen Augen |  |
| Grand Arc | sw_grandarc | Legendary | 4,9 | geteilt | der große Bogen: jeder Pfeil steigt in anderer Höhe über das Feld und zieht einen armdicken Blitzbogen nach, mit jedem Treffer dicker und wuchtiger |  |

## Noten Rift Architect (`card_anim/rift.js`)

57 Karten neu, 0 vorhandene eigene bleiben. Jede Karte in mehreren Zeitpunkten vergrößert angesehen (Mitspieler daneben, drei Gegner), Maßstab sind die Thornwarden-Karten. Ebenen je Karte gemessen (`card_anim_mess.py`); Karten, deren Hauptmotiv überwiegend hinter der Figur lag, sind danach umgebaut; ganz hinten bleiben nur Kulissen, die deutlich über die Figur hinausragen. Bogenhaltung nach Regel 1f: Bogenarm und Zugarm in einer Linie, Ellbogen hinten auf Schulterhöhe. Die Datei braucht `deadeye.js` davor (Baukasten `window.CAR`).

| Karte | Schlüssel | Seltenheit | Note | Ebenen | Handlung | Anmerkung |
|---|---|---|---|---|---|---|
| Rift Shot | ra_riftshot | Common | 4,7 | geteilt | der Pfeil fährt aus dem Portal im Rücken; zwei Splitter kehren zu seinem Kristall zurück |  |
| Shard Volley | ra_shardvolley | Common | 4,8 | geteilt | über jedem Gegner klappt ein Portal auf, drei Kristallsplitter regnen heraus |  |
| Glint Arrow | ra_glintarrow | Common | 4,8 | geteilt | ein Glanz läuft über den Pfeil, er trifft von schräg oben und hinterlässt ein sechseckiges Zielzeichen | 2. Durchgang, abgenommen (mind. 4,7) |
| Shardfall | ra_shardfall | Common | 4,8 | geteilt | ein einzelner schwerer Kristall fällt aus dem Himmelsportal, zerspringt; die Trümmer stehen als Zacken um das Ziel |  |
| Crystal Ward | ra_crystalward | Common | 4,8 | geteilt | drei Kristallplatten wachsen aus seinem Portal und schließen sich vor ihm |  |
| Waystone | ra_waystone | Common | 4,7 | geteilt | ein Wegstein steigt hinter dem Helden aus dem Boden, seine Rune leuchtet auf; zwei kleine Portale kreisen ein Stück weit | 2. Durchgang, abgenommen (mind. 4,7) |
| Scaffold | ra_scaffold | Common | 4,8 | geteilt | ein Gerüst aus Kristallbalken steckt sich Stück für Stück um den Helden zusammen |  |
| Prism Screen | ra_prismscreen | Common | 4,8 | geteilt | ein hohes Prisma dreht sich vor ihm ein; Licht fällt hinein und tritt hinter ihm als Farbfächer aus | 2. Durchgang, abgenommen (mind. 4,7) |
| Open Portal | ra_openportal | Common | 4,9 | geteilt | ein großes Portal geht hinter dem Helden auf, der Rand tritt vor ihn: er steht mitten darin | ebenen_t misst 0,56, im Bild abgenommen |
| Measure Twice | ra_measure | Common | 4,7 | vorn | er misst zweimal: ein Lichtmaßstab läuft an ihm hoch, die Schieblehre schließt sich einmal und noch einmal | 2. Durchgang, abgenommen (mind. 4,7) |
| Trace the Lines | ra_tracelines | Common | 4,7 | geteilt | er zieht mit dem Finger Linien in die Luft; am Gegner entsteht Strich um Strich ein Bauplan mit Knoten | 2. Durchgang, abgenommen (mind. 4,7) |
| Blueprint | ra_blueprint | Common | 4,8 | geteilt | ein Bauplan entrollt sich hinter ihm in der Luft, die Zeichnung des Bogens leuchtet auf | ebenen_t misst 0,56, im Bild abgenommen |
| Rune Forge | ra_runeforge | Common | 4,8 | geteilt | drei Runenplatten kreisen, eine fällt auf den Kristallamboss; der Schlag brennt das Zeichen ein |  |
| Soulscribed Rune | sf_g_soulscribedrune | Uncommon | 4,7 | geteilt | sein Seelenbild tritt aus ihm heraus und schreibt mit dem Finger eine Rune; sie setzt sich in den Bogen | 2. Durchgang, abgenommen (mind. 4,7) |
| Relay Bulwark | sf_g_relaybulwark | Uncommon | 4,8 | geteilt | eine Kristallbastion fährt vor ihm durch ein Portal und kommt hinter ihm wieder heraus: beide Seiten sind gedeckt |  |
| Gateway Arrow | ra_gatewayarrow | Uncommon | 4,8 | geteilt | ein Tor mit Zackenkranz steht um den Gegner, der Pfeil fährt durch dessen Mitte; ein zweites Tor öffnet sich beim Helden | ebenen_t misst 0,52, im Bild abgenommen |
| Rift Hook | ra_rifthook | Uncommon | 4,8 | geteilt | die Kette kommt aus dem Portal, der Haken fliegt am Ziel vorbei, beißt von hinten und reißt es nach vorn |  |
| Glyph Barrage | ra_glyphbarrage | Uncommon | 4,8 | geteilt | Runenplatten fliegen aus Portalen und prägen sich in den Gegner |  |
| Shatter Line | ra_shatterline | Uncommon | 4,8 | geteilt | der Pfeil schlägt in den Boden; eine Bruchlinie rast durch die Reihe und unter jedem Gegner brechen Kristalle auf |  |
| Vector Shift | ra_vectorshift | Uncommon | 4,7 | geteilt | er versetzt sich: Nachbilder links und rechts, drei Kristallvektoren zeigen die Bahn, dann steht er hinter der Platte | 2. Durchgang, abgenommen (mind. 4,7) |
| Anchor Point | ra_anchorpoint | Uncommon | 4,8 | geteilt | ein Kristallanker fährt an Lichtketten in sein Portal und hält; Ringe laufen zu allen mit Portal | 2. Durchgang, abgenommen (mind. 4,7) |
| Conduit | ra_conduit | Uncommon | 4,7 | geteilt | zwei Kristallzangen fassen einen Energiestrom aus dem Bodenportal und leiten ihn in seine Hand | 2. Durchgang, abgenommen (mind. 4,7) |
| Crystal Mend | ra_crystalmend | Uncommon | 4,8 | geteilt | zerbrochene Kristallteile fliegen heran und fügen sich vor seiner Brust zu einem heilen Kristall, der grün aufleuchtet | 2. Durchgang, abgenommen (mind. 4,7) |
| Chalk Rune | ra_chalkrune | Uncommon | 4,7 | geteilt | er schreibt mit Kreide eine große Rune auf eine Schieferplatte in der Luft, Staub rieselt | der Mitspieler verdeckt den linken Rand der Tafel |
| Kinetic Transfer | ra_kinetictransfer | Uncommon | 4,8 | geteilt | Kugelstoßpendel aus Kristall über dem Helden: ein Ende schlägt an, das andere gibt den Schwung als Energie weiter | 2. Durchgang, abgenommen (mind. 4,7) |
| Riftwalk | ra_riftwalk | Uncommon | 4,8 | geteilt | er sinkt in sein Bodenportal; der Schützling tritt zwischen zwei Toren hindurch, sein Bild geht von einem zum anderen | 2. Durchgang, abgenommen (mind. 4,7) |
| Runic Resonance | ra_runicresonance | Uncommon | 4,7 | geteilt | eine Stimmgabel aus Kristall schlägt an, drei Runenkränze laufen als Schwingung nach außen | 2. Durchgang, abgenommen (mind. 4,7) |
| Inscribed Bolt | ra_inscribedbolt | Rare | 4,8 | geteilt | ein langer Pfeil mit drei Runenplatten; beim Treffer lösen sie sich und schlagen eine nach der anderen nach |  |
| Rift Lance | ra_riftlance | Rare | 4,9 | geteilt | die Lanze fährt durch den Gegner in ein Portal dahinter und stößt aus dem nächsten von oben noch einmal hindurch |  |
| Refraction Volley | ra_refraction | Rare | 4,7 | geteilt | über der Reihe schwebt ein Prisma: der Schuss trifft es und bricht sich in farbige Strahlen, einer je Gegner | Prisma liegt teils hinter den HP-Leisten |
| Mirror Shard | ra_mirrorshard | Rare | 4,8 | geteilt | ein hoher Kristallspiegel klappt vor dem Helden auf, darin steht sein Gegenbild; Verbündete: auch vor ihm selbst einer |  |
| Phase Barrier | ra_phasebarrier | Rare | 4,7 | geteilt | zwei Schilde aus Sechsecken: der vordere ist fest, der hintere flackert noch zwischen den Phasen | 2. Durchgang, abgenommen (mind. 4,7) |
| Portal Network | ra_portalnetwork | Rare | 4,8 | geteilt | hinter jedem Helden steht ein Tor, Lichtleitungen verbinden sie, Knoten laufen hin und her | ebenen_t misst 0,43, im Bild abgenommen |
| Second Forge | ra_secondforge | Rare | 4,8 | geteilt | zwei Runenhälften werden von Kristallstempeln zusammengepresst, die fertige Platte glüht und dreht sich | 2. Durchgang, abgenommen (mind. 4,7) |
| Rift Sanctuary | ra_sanctuary | Rare | 4,8 | geteilt | spitze Kristallbögen wachsen wie Kirchenfenster hinter jedem Helden, warmes Licht fällt herab, Splitter tragen das Übel fort | ebenen_t misst 0,44, im Bild abgenommen |
| Displace | ra_displace | Rare | 4,9 | geteilt | ein Kristallrammbock schießt aus einem Tor und stößt den Gegner durch die Reihe zurück |  |
| Perpetual Engine | ra_perpetual | Rare | 4,8 | geteilt | ein Rad mit Kristallgewichten dreht sich hinter ihm von selbst immer weiter | ebenen_t misst 0,54, im Bild abgenommen |
| Kinetic Insight | ra_kineticinsight | Rare | 4,8 | geteilt | er wirft den Kristall aus der Hand in eine Umlaufbahn, der wird immer schneller; er fängt ihn wieder, und aus dem Schwung klappt eine Karte auf | 2. Durchgang, abgenommen (mind. 4,7) |
| Crystal Storm | ra_crystalstorm | Epic | 4,8 | geteilt | vier Salven aus wechselnden Portalen, jede etwas größer als die vorige |  |
| Bound Arrow | ra_boundarrow | Epic | 4,8 | geteilt | der Pfeil zieht eine Lichtkette hinter sich her; sie wickelt sich um das Ziel und zieht sich zu | ebenen_t misst 0,54, im Bild abgenommen |
| Through the Breach | ra_breach | Epic | 4,9 | geteilt | über dem Gegner reißt der Raum auf; die Lanze bricht heraus, dann greift eine Kristallfaust je Tor nach |  |
| Event Horizon | ra_eventhorizon | Epic | 4,9 | geteilt | ein schwarzes Loch hängt hinter ihm, seine glühende Scheibe läuft hinten hinauf und vorn vorbei | 2. Durchgang, abgenommen (mind. 4,7) |
| Crystal Bastion | ra_crystalbastion | Epic | 4,9 | geteilt | vor und hinter der Gruppe wächst eine Mauer aus Kristallzacken, Welle für Welle |  |
| Harmonic Lattice | ra_harmonic | Epic | 4,8 | hinten | ein Sechseckgitter aus Licht spannt sich hinter allen Helden auf, die Knoten schwingen im Gleichklang | 2. Durchgang, abgenommen (mind. 4,7) |
| Gravity Lock | ra_gravitylock | Epic | 4,9 | geteilt | Schwerkraft: ein dunkler Körper senkt sich über jeden Gegner, Ringe drücken ihn nieder, Zacken halten ihn fest | 2. Durchgang, abgenommen (mind. 4,7) |
| Relay Beacon | ra_relaybeacon | Epic | 4,8 | hinten | ein Leuchtturm aus Kristall steigt hinter ihm auf, sein Lichtkegel streicht über die Gruppe |  |
| Wormhole | ra_wormhole | Epic | 4,8 | geteilt | er reißt hinter sich einen Schlund in den Raum: Ringe laufen in die Tiefe, die geworfene Karte wird hineingezogen und kommt aus dem Schlund hinter dem anderen Helden heraus | bei vier Helden liegt der Schlauch hinter den Mitspielern dazwischen; ebenen_t misst 0,55, im Bild abgenommen |
| Living Runes | ra_livingrunes | Epic | 4,9 | geteilt | die Runen werden lebendig: Kristallplatten mit schlagenden Flügeln schwirren um ihn |  |
| Open Rift | ra_openrift | Epic | 4,9 | geteilt | er reißt mit beiden Händen einen Riss hinter sich auf, dahinter Sterne; Trümmer treiben heraus und hinein | ebenen_t misst 0,55, im Bild abgenommen |
| Grand Design | ra_granddesign | Legendary | 4,8 | geteilt | der große Entwurf: Kreise, Dreieck und Achsen zeichnen sich hinter ihm, dreimal schlägt eine Rune in die Ecken ein | die obere Rune sitzt halb hinter dem Kopf; ebenen_t misst 0,53, im Bild abgenommen |
| Runeheart Bow | ra_runeheart | Legendary | 4,9 | geteilt | der Bogen schlägt wie ein Herz; zwei Pfeile mit Runenherz, der zweite größer, sechs Runen sprengen heraus |  |
| Singularity | ra_singularity | Legendary | 4,9 | geteilt | ein schwarzes Loch geht in der Mitte der Reihe auf: Scheibe hinter und vor den Gegnern, alle werden hingezogen, dann bricht es zusammen |  |
| Prism Citadel | ra_prismcitadel | Legendary | 4,9 | geteilt | eine Zitadelle aus Prismen erhebt sich hinter der Gruppe, vorn schließt eine niedrige Mauer mit zwei Toren |  |
| Grand Nexus | ra_grandnexus | Legendary | 4,8 | geteilt | ein strahlender Knoten entsteht über ihm und schickt jedem Helden einen Strom aus Licht mit einer Energiekugel | die obere Spitze reicht an die Energiekugeln; ebenen_t misst 0,57, im Bild abgenommen |
| Infinite Corridor | ra_infinitecorridor | Legendary | 4,9 | hinten | hinter ihm Tor in Tor in Tor, die Rahmen laufen endlos auf den Betrachter zu, seine Bilder gehen mit |  |
| Keystone | ra_keystone | Legendary | 4,7 | hinten | Stein um Stein wölbt sich ein Bogen über ihm, zuletzt fällt der Schlussstein mit der Rune ein und alles leuchtet | der Schlussstein sitzt teils hinter Kopf und Energiekugeln, das Einrasten ist trotzdem klar |
| Kinetic Bulwark | ra_kineticbulwark | Legendary | 4,8 | geteilt | Kristallklingen kreisen immer schneller um ihn und rasten vor jedem Helden zu einem Schild ein | 2. Durchgang, abgenommen (mind. 4,7) |

## Noten Melody (`card_anim/melody.js`)

47 Karten mit eigener Animation. Noch nicht freigegeben und nicht eingebaut. „Vorn“ heißt vor dem Helden oder Gegner auf Bein- und Bauchhöhe, Gesichter frei; „geteilt“ heißt Kulisse, Schein oder Rückseite hinten, das Hauptmotiv ragt darüber hinaus oder liegt vorn.

| Karte | Schlüssel | Seltenheit | Note | Handlung | Ebenen | Anmerkung |
|---|---|---|---|---|---|---|
| Hum | sghum | Common | 4,7 | summt mit geschlossenem Mund, wiegt sich, die Hand auf der Brust. Um die Füße des Ziels gehen kleine Blüten auf | vorn |  |
| Soft Chord | sgsoftchord | Common | 4,7 | zieht vier Saiten aus der Blume auf und streicht darüber: der Akkord schwingt, legt sich als Notenzaun vor das Ziel | geteilt |  |
| Prelude | sgprelude | Common | 4,8 | knickst mit weitem Rock. Das Vorspiel öffnet sich wie eine Knospe und schließt sich um die Beine des Ziels | vorn |  |
| Cleansing Sound | sgcleansing | Common | 4,8 | schnippt an die Glockenblume wie an eine Stimmgabel. Ein klarer Ton läuft herab und spült dunkle Tropfen vom Ziel | geteilt |  |
| Loud Noise | sgloudnoise | Common | 4,7 | holt tief Luft und schreit in die Blume wie in ein Sprachrohr, das Haar fliegt nach hinten, der Klang fegt über die Gegner | vorn | Wellen laufen hinter Mitspielern vorbei |
| Warm Sound | sgwarmsound | Common | 4,8 | hebt die Blume wie eine Laterne hoch über sich. Ihr warmes Licht fällt auf die ganze Gruppe, hinter jedem geht eine Sonnenblume auf | geteilt |  |
| Pep Talk | sgpeptalk | Common | 4,7 | schwebt zum Ziel, beugt sich zu seinem Ohr und spricht ihm Mut zu, dann stupst sie es mit der Hand an | vorn | Blüten am Ziel klein, Handlung trägt die Karte |
| Grace Note | sggracenote | Common | 4,8 | ein Schmetterling sitzt auf ihrem Finger, sie pustet ihn an und er landet beim Ziel | vorn |  |
| Upbeat | sgtempo | Common | 4,7 | gibt den Auftakt: ein Schlag nach unten, dann reißt sie die Blume hoch, das Seidenband malt den Takt in die Luft | geteilt |  |
| Cradle Song | sglullaby | Common | 4,8 | wiegt die Arme wie um ein Kind. Ein großes Blatt schaukelt das Ziel, der Mond steht dahinter | geteilt |  |
| Change Melody | sgchangemel | Common | 4,8 | dreht sich in ihrem Kleid, drei Blumen in drei Farben kreisen um sie, eine fliegt dem Ziel zu | geteilt |  |
| Melancholy | sgmel_melancholy | Common | 4,8 | senkt den Kopf, die Glockenblume hängt nach unten, Regen fällt aus ihr und auf alle Helden: ein trauriges Lied | geteilt |  |
| Drive | sgmel_drive | Common | 4,8 | schlägt mit den Flügeln einen Trommelwirbel: drei Schläge, bei jedem fährt eine rote Welle durch den Boden, alle Helden glühen auf | geteilt |  |
| Lament | sgmel_lament | Common | 4,8 | spielt auf dem eigenen Haar wie auf einer Harfe: zieht eine Strähne nach vorn und zupft, vor jedem Helden stellt sich ein blaues Saitenspiel auf | geteilt |  |
| Cue | sgcue | Common | 4,8 | Einsatz: die Blume an den Lippen, die freie Hand zeigt auf den Verbündeten. Eine leuchtende Knospe springt zu ihm über und öffnet sich zum Kelch, in dem er steht | geteilt | hohe Blätter hinten, kurze vor den Beinen |
| Lingering Note | sglinger | Common | 4,7 | hält einen einzigen Ton: er bleibt als Ranke neben dem Ziel stehen, Tau perlt von ihren Blüten | geteilt |  |
| Clear Voice | sgclearvoice | Common | 4,8 | legt die Finger an die Kehle und singt rein und hoch: eine gläserne Glocke senkt sich über das Ziel | geteilt |  |
| Small Note | sgsmallnote | Uncommon | 4,8 | pustet eine Pusteblume an, die Samen schweben zum Ziel und jeder treibt dort eine Blüte | vorn |  |
| Listen | sglisten | Uncommon | 4,8 | legt den Finger an die Lippen: Stille. Eine schwarze Tulpe schließt sich um den Gegner | geteilt |  |
| Backing Vocals | sgbacking | Uncommon | 4,8 | große Glockenblumen wachsen hinter jedem Helden hoch und singen mit, sie gibt mit der Hand den Einsatz | vorn |  |
| Counterpoint | sgcounterpoint | Uncommon | 4,7 | führt mit beiden Händen zwei Stimmen gegeneinander: ein helles und ein dunkles Band kreuzen sich um den Gegner und ziehen sich fest | geteilt |  |
| Metronome | sgmetronome | Uncommon | 4,7 | wird selbst zum Pendel: ihr ganzer Körper schwingt im Takt nach links und rechts, vor ihr schlägt das Blütenpendel mit, bei jedem Ausschlag springt am Rand eine Blüte auf | geteilt | Gehäuse hinten, Pendel vorn unter dem Gesicht |
| Refrain | sgrefrain | Uncommon | 4,8 | zieht mit der Blume einen Kreis um sich, das Notenband läuft dem eigenen Anfang nach und schließt sich | geteilt |  |
| Belt It Out | sgbelt | Uncommon | 4,8 | wirft den Arm aus und singt aus voller Brust: der Ton schwillt zu einem breiten Strom an und hüllt das Ziel ein | geteilt |  |
| Rousing Verse | sf_gift_mel_off | Uncommon | 4,8 | schlägt ein Liederblatt aus Birkenrinde auf und trägt daraus vor, mit gestrecktem Arm. Die Zeilen lösen sich und stellen sich hinter das Ziel | geteilt |  |
| Soothing Coda | sf_gift_mel_def | Uncommon | 4,7 | fliegt neben das Ziel und schließt ein Paar Flügel um es, die Augen zu: der Schlussklang | vorn |  |
| Octave | sgoctave | Rare | 4,8 | atmet die Flüche aus den Verbündeten in ihre Blume, die sich dunkel färbt, und singt sie eine Oktave höher dem Gegner entgegen | geteilt | Blüte klappt hinter und vor dem Gegner zu, Gesicht frei |
| Reverberation | sgreverb | Rare | 4,8 | läutet eine große Glockenblume, die hinter der Gruppe hängt: sie schwingt zweimal, jeder Schlag läuft als Blütenring unter allen durch und kommt als Echo zurück | geteilt |  |
| Duett | sgduett | Rare | 4,8 | reicht dem Partner eine zweite Glockenblume. Ein rosa und ein blaues Band flechten sich zwischen beiden | geteilt |  |
| Headphones | sgheadphones | Rare | 4,7 | reißt sich zwei Mohnblüten als Kopfhörer über die Ohren, die Welt wird rot: Augen zu, der Kopf hämmert im Takt | geteilt |  |
| Up-Tempo | sguptempo | Rare | 4,7 | schwirrt auf der Stelle, die Flügel surren, dann saust sie dicht ans Ziel heran, ein gelber Wirbel legt sich um dessen Beine | geteilt | hält Abstand, damit das Gesicht des Ziels frei bleibt |
| Anthem | sganthem | Rare | 4,8 | pflanzt ein Banner aus Blättern und Blüten hinter die Gruppe, die Hand auf dem Herzen, alle Helden stehen darunter auf | geteilt |  |
| Sustain | sgsustain | Rare | 4,8 | hält den Ton und die offene Hand: über ihr füllt sich ein Blattkelch mit Tau, läuft über und erstarrt um sie zur blauen Schale | geteilt |  |
| Descant | sgdescant | Rare | 4,8 | steigt hoch über die Gruppe und singt die Oberstimme, zwei violette Bannringe mit Schlüssel senken sich von dort um das Ziel | geteilt |  |
| Sonata | sgsonata | Epic | 4,9 | drei Sätze: jede Armbewegung lässt hinter dem nächsten Helden der Reihe eine Fingerhut-Säule aufschießen, hoch, mittel, klein | vorn |  |
| Favourite Song | sgfavourite | Epic | 4,7 | legt ihre Lieblingsplatte auf: eine Sonnenblume groß wie sie selbst dreht sich hinter ihr, ein Dornenzweig ist die Nadel. Sie drückt die Blume an sich und wiegt sich | geteilt |  |
| Crescendo | sgcrescendo | Epic | 4,8 | die Glockenblume wächst in ihrer Hand in drei Stufen zur Lilientrompete, jeder Ton ist lauter als der vorige | geteilt |  |
| Requiem | sgrequiem | Epic | 4,9 | kniet, neigt den Kopf und singt leise. Weiße Lilien und Kerzen wachsen um das Ziel, ein weißer Falter steigt aus der Brust auf und kehrt zurück | geteilt |  |
| Polyphony | sgpolyphony | Epic | 4,8 | dirigiert vier Schilfpfeifen, die hinter ihr aufschießen. Jede singt eine eigene Farbe, sie schwingen gegeneinander | geteilt |  |
| Fortissimo | sgfortissimo | Epic | 4,8 | holt weit aus, reißt die Blume zum Mund und singt mit aller Kraft: das Haar fliegt, die Erde reißt auf, eine goldene Riesenblüte springt hinter ihr auf | geteilt |  |
| Ripple Aria | sgripple | Epic | 4,8 | zupft einen Klangtropfen aus der Blume. Er fällt in eine Wasserfläche unter dem Ziel, und aus der Krone springt der nächste zum schwächsten Mitstreiter weiter | geteilt |  |
| Wall of Sound | sgwallsound | Epic | 4,9 | beide Arme heben sich, hinter der ganzen Gruppe wächst eine Heckenmauer mit Zinnen empor, fünf Notenlinien und Blüten laufen darüber | geteilt |  |
| Rising Orchestra | sgrising | Legendary | 4,9 | hebt beide Arme, und hinter dem Ziel wächst ein ganzes Pflanzenorchester: Cello, Harfe, Lilientrompeten, Pilztrommel. Auf ihren Einsatz spielen alle | geteilt |  |
| Sing my Song | sgsingsong | Legendary | 4,8 | singt ihr Lied allen vor: aus der Blume laufen goldene Bänder zu jedem Mitstreiter, Lichtsamen wandern hinüber und lassen dort eine Sonnenblüte aufgehen | geteilt |  |
| Magnum Opus | sgmagnum | Legendary | 4,9 | ihr Lebenswerk: ein riesiges Buch aus Rinde und Moos schlägt hinter ihr auf, die Seiten blättern, das Notenband windet sich heraus und um sie empor, fünf Blüten bleiben auf dem Rand sitzen | geteilt |  |
| Fermata | sgfermata | Legendary | 4,8 | hält mitten im Lied inne, die Hand erhoben: über dem Ziel steht das Fermate-Zeichen, die Blütenblätter hängen still in der Luft, eine Bernsteinkuppel schließt sich. Dann fällt alles weiter | geteilt |  |
| Evergreen Ballad | sgevergreen | Legendary | 4,9 | wiegt sich in ihrer Ballade. Hinter der Gruppe wächst eine immergrüne Tanne, ihre Lichter gehen in drei Wellen an und heilen alle | geteilt |  |

## Noten Pop Idol (`card_anim/popidol.js`)

44 Karten mit eigener Animation. Ihre bisherige eigene Animation behalten: Catchy Hook, Chorus, Light Show, Final Bow. Noch nicht freigegeben und nicht eingebaut. „Vorn“ heißt vor dem Helden oder Gegner auf Bein- und Bauchhöhe, Gesichter frei; „geteilt“ heißt Kulisse, Schein oder Rückseite hinten, das Hauptmotiv ragt darüber hinaus oder liegt vorn.

| Karte | Schlüssel | Seltenheit | Note | Handlung | Ebenen | Anmerkung |
|---|---|---|---|---|---|---|
| High Note | sghighnote | Common | 4,7 | reißt den Arm hoch und trifft den höchsten Ton: vor dem Gegner steht ein Glas-Notenblatt, bekommt Risse und zerspringt | vorn |  |
| Pose | sgpose | Common | 4,8 | wirft sich in Pose, Hand am Kinn, zwinkert. Ein Sofortbild rahmt den Helden, Kamerablitze | vorn |  |
| Warm-Up | sgwarmup | Common | 4,8 | Aufwärmen: rollt die Schultern, Pegelbalken steigen links und rechts mit jeder Bewegung höher | vorn |  |
| Glitter Burst | sgglitter | Common | 4,7 | pustet Glitzer von der flachen Hand, die Wolke aus Sternen und Funken weht durch alle Gegner | vorn |  |
| Dance Step | sgdancestep | Common | 4,7 | gleitet zur Seite und zurück, Nachbilder in Pink und Türkis bleiben stehen, der LED-Boden leuchtet unter jedem Schritt auf | geteilt | Boden unter der Figur, zum Teil von ihr verdeckt |
| Blow a Kiss | sgblowkiss | Common | 4,7 | küsst die Fingerspitzen und schickt den Kuss los: ein Kussmund fliegt am Herzband zum Gegner und bleibt als Lippenstift auf ihm kleben | vorn |  |
| Step Into the Light | sgstepinto | Common | 4,8 | zeigt nach oben: ein Suchscheinwerfer schwenkt über die ganze Gruppe und hält | geteilt |  |
| Pop Beat | sgpopbeat | Common | 4,7 | tanzt nach vorn und tritt ein Drumpad durch: bei jedem Treffer springt vor dem Gegner eine leuchtende Trommel | vorn |  |
| Fan Service | sgfanservice | Common | 4,8 | winkt den Fans, sie kreuzen vor ihr die Leuchtstäbe zum Schutzgitter | vorn |  |
| Guest Spot | sgguestspot | Common | 4,7 | winkt den Gast herbei: unter ihm klappt ein goldener Stern aus dem Boden, der VIP-Pass pendelt vor ihm am Band | geteilt |  |
| Fan Wall | sgfanwall | Common | 4,8 | ruft ihre Fans: sie springen vor den Helden und bilden eine Mauer aus Rücken, Leuchtstäben und einem Herzbanner | vorn |  |
| Extended Set | sgextset | Common | 4,7 | zieht eine Setliste auf, sie rollt sich bis zum Boden aus, eine Zugabe nach der anderen wird abgehakt | vorn |  |
| Costume Change | sgcostume | Uncommon | 4,8 | dreht sich einmal um sich selbst, ein Vorhang aus Sternenstoff zieht sich um sie zu und wieder auf: das Kostüm glitzert neu | geteilt |  |
| Viral Hit | sgviral | Uncommon | 4,7 | dreht sich zum Handy und filmt sich: der große Bildschirm neben ihr zählt Herzen hoch, sie quellen über den Rand | vorn |  |
| Backup Dancers | sgbackup | Uncommon | 4,8 | zwei Tänzerinnen treten hinter ihr hervor und tanzen im Gleichschritt, vor jedem Helden gehen Leuchtstäbe über Kreuz | geteilt |  |
| Diva Moment | sgdivamoment | Uncommon | 4,7 | rollt dem Star den roten Teppich aus, goldene Absperrungen klappen vor ihm hoch, Blitzlichtgewitter | geteilt |  |
| Pass the Mic | sgpassmic | Uncommon | 4,8 | wirft dem Nächsten das Mikrofon zu: es überschlägt sich im Bogen, der Lichtkegel wandert mit hinüber | geteilt |  |
| Spotlight Solo | sgsolo | Uncommon | 4,8 | zieht eine Sternengitarre hervor und haut in die Saiten: drei Akkorde, Blitze schlagen aus dem Korpus, die Helden im Licht glühen auf | vorn |  |
| Glow Up | sgglowup | Uncommon | 4,8 | tupft sich an, und hinter jedem Helden geht ein Ringlicht an: Funkeln, frisches Make-up, ein Spiegelstern vorn | geteilt |  |
| Encore Burst | sf_gift_pi_off | Uncommon | 4,7 | zweimal Zugabe: springt heran und schickt den Stern in den Gegner, der beim zweiten Mal als Doppelstern zurückkommt | vorn |  |
| Backstage Pass | sf_gift_pi_def | Uncommon | 4,8 | hält den Backstage-Ausweis hoch, hinter den Helden ziehen sich von beiden Seiten Vorhänge zu, vor ihnen klappt eine Absperrung auf | geteilt |  |
| The Show Must Go On | sgshowgoeson | Rare | 4,8 | geht in die Knie, die goldene Maske bekommt einen Riss. Dann reißt sie sich hoch, die Scheinwerfer gehen wieder an, sie lacht | geteilt |  |
| Stage Presence | sgstagepres | Rare | 4,9 | unter ihr fährt ein rundes Podest hoch, Lichtstrahlen fächern hinter ihr auf, sie steht wie eine Statue | geteilt |  |
| Collab | sgcollab | Rare | 4,7 | ihr Duettpartner erscheint als Hologramm neben ihr, beide schlagen ein, der Funke springt auf den Helden im Licht über | geteilt |  |
| Earworm | sgearworm | Rare | 4,8 | singt, und aus dem Mikrofon springt ein dicker Wurm mit Kopfhörern: ein Satz über den Boden, er beißt zu, schlingt sich um den Gegner und trällert ihm das Lied ins Ohr | umläuft den Gegner, Rückseite hinter ihm | umläuft den Gegner, Rückseite hinter ihm |
| Laser Finale | sglaser | Rare | 4,8 | lädt das Mikrofon mit Licht auf, drei Laser schießen heraus, laufen zusammen und werden ein breiter Strahl, der durch alle Gegner geht. Weitere Treffer: Bodenstrahler kreuzen sich auf jedem | breiter Strahl läuft rund 0,1 s auf Brusthöhe durch die Gegner, weitere Treffer kreuzen von unten | breiter Strahl läuft rund 0,1 s auf Brusthöhe durch die Gegner, weitere Treffer kreuzen von unten |
| Standing Room Only | sgsro | Rare | 4,8 | ausverkauft: über ihr leuchtet die Anzeigetafel, davor drängen sich die Fans hinter dem Gitter | vorn |  |
| Meet & Greet | sgmeetgreet | Rare | 4,8 | formt mit beiden Händen ein Herz vor der Brust und schickt es los: es teilt sich, jeder Held bekommt eines | vorn |  |
| Big Reveal | sgbigreveal | Rare | 4,9 | reißt am Seil: vor dem Star fährt der rote Vorhang auf, Funkenfontänen, volles Licht | geteilt |  |
| Shared Spotlight | sgmeetsplit | Rare | 4,8 | ein Bühnentor spannt sich über beide, zwei Kegel kreuzen sich und werden zu einem, die Schutzgitter klappen vorn hoch | geteilt |  |
| Fan Favorite | sgfanfav | Rare | 4,8 | schwenkt einen riesigen Herzfächer wie die Fans in der ersten Reihe, unten recken sich Fächer und Leuchtstäbe | vorn |  |
| Afterglow | sgafterglow | Rare | 4,7 | der Scheinwerfer sinkt wie eine Abendsonne hinter ihr, sie schaut ihm nach, der warme Schein bleibt an allen haften | geteilt |  |
| Chart Topper | sgcharttopper | Epic | 4,7 | hinter ihr wachsen die Balken der Charts zu Stufen, sie springt hinauf auf die Eins, die Krone fällt ihr zu | geteilt |  |
| Encore, Encore! | sgencenc | Epic | 4,8 | aus dem Publikum fliegen Rosen auf die Bühne. Sie fängt den Strauß, drückt ihn an sich und verneigt sich tief | vorn |  |
| Prismatic Stage | sgprismatic | Epic | 4,9 | dreht ein Prisma ins Licht: ein weißer Strahl fällt hinein und fächert sich als Regenbogen über die ganze Bühne auf | geteilt |  |
| Blinding Lights | sgblinding | Epic | 4,8 | zieht die Discokugel herab und reißt den Arm nach vorn: weiße Strahlen schießen auf alle Gegner, vor ihren Augen tanzen Sterne | geteilt |  |
| Stadium Lights | sgstadium | Epic | 4,9 | gibt das Zeichen, links und rechts der Gruppe stehen Flutlichtmasten, Reihe um Reihe geht an, bis jeder im eigenen Licht steht | geteilt |  |
| Showstopper | sgshowstop | Epic | 4,8 | „Stopp!“: sie wirft die Hand hoch, die Vorstellung hält an. Zwei schwere Samtvorhänge fahren von links und rechts heran, schlagen vor dem Helden zusammen und werden mit der Goldkordel verriegelt. Die Lichter der anderen erlöschen und fliegen als Sterne auf den Stoff | geteilt |  |
| Residency | sgresidency | Epic | 4,9 | ihre eigene Show in der Leuchtreklame: die Tafel fährt hinter ihr hoch, die Lampen laufen im Kreis, sie wirft sich in die Showgirl-Pose | geteilt |  |
| Superstar | sgsuperstar | Legendary | 4,9 | wird selbst zum Stern: drei Kometen kreisen in sie hinein, dann springt hinter ihr ein riesiger Stern auf, sie hebt ab | geteilt |  |
| One More Time | sgonemore | Legendary | 4,7 | spult zurück: ein großer Rückspul-Pfeil dreht sich um sie, ihre letzten Posen laufen als Abbilder rückwärts in sie hinein, dann alles noch einmal | geteilt | spielt danach die Karten der Runde erneut, dann laufen deren Bilder mit |
| Legends Never Die | sglegends | Legendary | 4,9 | bricht in die Knie, das Licht geht aus. Aus dem Boden steigt ein goldenes Mikrofon im Lorbeer, Flügel aus Licht reißen sie wieder hoch | geteilt | Flügel als Schein hinten, Lorbeer und Goldmikrofon vorn |
| Star Maker | sgstarmaker | Legendary | 4,9 | springt, greift einen Stern vom Himmel und schleudert ihn ihrem Schützling zu: sein Name steht jetzt auf dem Boulevard | geteilt |  |
| Crowd Goes Wild | sgcrowdwild | Legendary | 4,9 | reißt die Faust hoch, und die ganze Halle tobt: Fans vor allen Helden, Fontänen, Konfettikanonen, La Ola läuft durch die Reihe | geteilt |  |
| Light Show | sglightshow | Uncommon | 4,7 | dirigiert die Anlage: bei jedem Gegner schwenken zwei Scheinwerfer hoch, ihre Kegel kreuzen sich nacheinander auf ihm |  |  |
| Final Bow | sggrandfinale | Epic | 4,8 | verneigt sich tief, vor dem Gegner fliegt der rote Samtvorhang von beiden Seiten zusammen und wieder auf | vorn |  |

## Noten Diss Rapper (`card_anim/dissrapper.js`)

39 Karten mit eigener Animation. Ihre bisherige eigene Animation behalten: Punchline, Career Ender, Rap Sheet. Noch nicht freigegeben und nicht eingebaut. „Vorn“ heißt vor dem Helden oder Gegner auf Bein- und Bauchhöhe, Gesichter frei; „geteilt“ heißt Kulisse, Schein oder Rückseite hinten, das Hauptmotiv ragt darüber hinaus oder liegt vorn.

| Karte | Schlüssel | Seltenheit | Note | Handlung | Ebenen | Anmerkung |
|---|---|---|---|---|---|---|
| Mic Check | sgmiccheck | Common | 4,7 | klopft aufs Mikrofon und spricht eine Silbe: ein gezackter Knall fährt in den Gegner | vorn |  |
| Hook | sghook | Common | 4,7 | wirft das Mikrofonkabel als Schlinge. Hype: sie legt sich golden um den Helden und strafft ihn. Diss: sie reißt den Gegner heran | geteilt |  |
| Duck | sgduck | Common | 4,7 | duckt sich weg: Dosen fliegen drüber. Vor den Helden rutscht eine Box, an der der Rest zerplatzt | vorn |  |
| Opening Bars | sgopeningbars | Common | 4,8 | die ersten Takte stehen: Pegelbalken schießen aus dem Boden. Hype: als Zaun vor dem Helden. Diss: als Spieße in den Gegner | vorn |  |
| Name Drop | sgnamedrop | Common | 4,7 | klatscht dem Gegner einen Namensaufkleber auf die Brust, der Name ist durchgestrichen, ein Pfeil zeigt drauf | vorn |  |
| Shout-Out | sgshoutout | Common | 4,8 | ruft den Namen des Freundes: ein gezackter Knall geht hinter ihm auf, eine Goldkette fällt ihm vor die Brust | geteilt |  |
| Crowd Work | sgcrowdwork | Common | 4,7 | hält das Mikrofon in die Menge und legt die Hand ans Ohr. Hype: Fäuste und Rückhall in Gold. Diss: Daumen runter | vorn |  |
| Heckle | sgheckle | Common | 4,9 | lacht sie aus und zeigt mit dem Finger: vor jedem Gegner platzt ein „BOO“ auf | vorn |  |
| Bounce | sgbounce | Common | 4,8 | federt auf dem Bass: zwei Boxen pumpen links und rechts, bei jeder Landung läuft ein gezackter Ring durch den Boden | vorn |  |
| Double Time | sgdoubletime | Uncommon | 4,8 | rappt doppelt so schnell: zwei Abbilder reißen sich links und rechts los, eines gold, eines rot, die Silben hämmern im Gleichtakt | geteilt |  |
| Ad-Lib | sgadlib | Uncommon | 4,7 | wirft „YEAH“ und „UH“ dazwischen: die Wörter knallen dem Gegner vor den Bauch | vorn |  |
| Call and Response | sgcallresp | Uncommon | 4,7 | Ruf nach links, Antwort nach rechts: vor jedem Helden stoßen Fäuste hoch, auf jeden Gegner sprüht sich ein Fadenkreuz | vorn | Fäuste nur auf Beinhöhe |
| Roast | sgroast | Uncommon | 4,8 | speit Feuer durchs Mikrofon. Diss: der Gegner steht in Flammen. Hype: vor allen Helden lodert ein Lagerfeuerkranz | vorn |  |
| Beef | sgbeef | Uncommon | 4,8 | zieht mit dem Schuh die Grenze und winkt: na komm. Ein rohes Steak klatscht dem Gegner auf die Brust, er kocht | vorn |  |
| Freestyle | sgfreestyle | Uncommon | 4,8 | schließt die Augen und lässt es laufen: Zettel und Zeilen wirbeln aus ihm heraus um ihn herum, zwei fängt er | geteilt |  |
| Clean Version | drcleanver | Uncommon | 4,7 | zieht den Zensurbalken über den Helden: das Böse wird überpiept und platzt ab, zurück bleibt ein sauberes Siegel | vorn | zufälliger Held: Bild läuft am übergebenen Ziel |
| Sixteen Bars | sf_gift_dr_off | Uncommon | 4,7 | sechzehn Felder auf dem Taktbrett laufen voll, dann schlägt er drauf. Hype: sechzehn Pegelbalken um den Helden, acht hohe hinten, acht vorn unter dem Gesicht. Diss: rote Balken fahren in den Gegner | geteilt |  |
| Crowd Cover | sf_gift_dr_def | Uncommon | 4,8 | pfeift die Crew zusammen. Hype: Rücken an Rücken stehen sie vor dem Helden. Diss: sie umringen den Gegner, Daumen runter | geteilt |  |
| Diss Track | sgdisstrack | Rare | 4,9 | legt die Platte auf und scratcht. Zwei Kassetten klatschen den Gegner von beiden Seiten zusammen: alles doppelt | vorn |  |
| Hype Train | sghypetrain | Rare | 4,8 | zieht an der Pfeife: ein Zug aus Boxen rollt vor der ganzen Gruppe durch, wer vorbeifährt, leuchtet auf | geteilt |  |
| Haters Gonna Hate | sghaters | Rare | 4,7 | klopft sich den Staub von der Schulter: Buhrufe prallen als Daumen an ihm ab und schlagen beim Gegner ein | vorn |  |
| Call Out | sgcallout | Rare | 4,9 | „Du da!“: er stößt den Finger vor, sein Ruf rollt als gezackter Schall hinüber, der Scheinwerfer springt auf den Genannten. Ein Wink zurück, und der Gegner schlittert samt Lichtkreis nach vorn | geteilt |  |
| Mic Drop | sgmicdrop | Rare | 4,8 | streckt den Arm, öffnet die Hand und sieht nicht hin: das Mikrofon überschlägt sich, wird größer, bohrt sich mit dem Kopf in den Boden. Die Erde reißt bis zum Gegner auf, unter ihm bricht der Bass hoch | ohne Boo fällt nur das kleine Mikrofon, es gibt dann keinen Treffer | ohne Boo fällt nur das kleine Mikrofon, es gibt dann keinen Treffer |
| Crowd Surf | sgcrowdsurf | Rare | 4,8 | lässt sich nach hinten in die Menge fallen: Hände tragen ihn und werfen ihn wieder auf die Füße, der Schwung schützt alle | vorn |  |
| Remix | sgremix | Rare | 4,9 | zwei Plattenteller. Hype: von Rot auf Gold gedreht. Diss: von Gold auf Rot. Die Platten springen hoch und tauschen die Seiten | geteilt |  |
| Triple Threat | drtriple | Rare | 4,7 | drei Dosen, drei Farben: sprüht Glut, Gift und Eis auf den Gegner, jede Farbe schlägt anders ein | vorn |  |
| Shots Fired | drshots | Rare | 4,7 | schießt aus dem Fingerlauf: Silben prallen von Gegner zu Gegner ab | vorn | Bahn auf Brusthöhe, unter den Gesichtern der Mitspieler |
| Platinum Record | sgplatinum | Epic | 4,8 | bekommt die Platte in Platin: der Rahmen schlägt neben ihm ein, er lehnt sich lässig dagegen, Funken und Blitzlicht | geteilt |  |
| Riot Starter | sgriot | Epic | 4,9 | tritt die Tonne um seine Wut herum an: Feuer in zwei Fässern, vorn schütteln sie die Fäuste, der Boden bricht auf | vorn |  |
| Feature | sgfeature | Epic | 4,9 | holt den Gast auf die Platte: sein Plakat rollt sich hinter ihm auf, sein Abbild tritt heraus, zwei Mikrofone kreuzen sich vor ihm | geteilt |  |
| Cancel Culture | sgcancel | Epic | 4,9 | der große rote Stempel: „CANCELLED“ quer über den Gegner, der Abdruck springt auf alle anderen über | geteilt |  |
| Royalties | drroyal | Epic | 4,7 | lässt es regnen: schnippt Scheine vom Bündel, sie wirbeln hoch und fallen vor und hinter ihm, unten wächst der Haufen | geteilt |  |
| Crew Love | drcrewlove | Epic | 4,8 | schlägt mit der Crew ein: eine Goldkette spannt sich vor allen Helden, an jedem hängt ein Medaillon, das Schlechte splittert ab | vorn |  |
| Ovation Reprise | sgrepov | Legendary | 4,8 | hebt dreimal die flache Hand, „lauter!“: vor jedem Helden klatschen große Hände, jedes Mal höher und schneller. Beim dritten Mal springt er, ein Lichterbogen geht hinter ihm an, Mützen, Münzen und Scheine fliegen | geteilt | Bogen und mittlere Flugteile hinten, Hände vorn auf Beinhöhe |
| Shutdown Reprise | sgrepsh | Legendary | 4,8 | greift das rote Stromkabel und reißt den Stecker aus dem Kasten: sein Scheinwerfer flackert aus, der Strom schlägt am Boden zu den Gegnern durch, vor jedem stirbt eine Box ab. Der Stecker baumelt aus der Faust, dann lässt er ihn fallen, vorn Daumen runter | geteilt | nur der Lichtkegel liegt hinten |
| Tumult Reprise | sgreptu | Legendary | 4,8 | zwei Pogosprünge mit der Pommesgabel, vor allen Helden springt der Haufen mit. Beim Aufprall löst sich eine Prügelwolke mit Fäusten und Schuhen und tobt durch die Gegner, solange die Hiebe fallen | vorn | Haltung nur 640 ms, weil danach die Schläge des Tumults beginnen |
| Curtain Call | sgcurtain | Legendary | 4,9 | der letzte Vorhang fällt vor ihm zu. Dann schlägt seine Stimme ihn von innen auf: Fetzen fliegen, er steht im Licht und verlangt mehr | geteilt |  |
| G.O.A.T. | sggoat | Legendary | 4,9 | G.O.A.T.: verschränkt den Arm, hinter ihm steigt ein goldener Ziegenkopf mit geringelten Hörnern auf, die Krone kommt von selbst | geteilt | Ziegenkopf steht hinten und ist zum Teil verdeckt, deshalb zusätzlich als Medaillon vorn |
| World Tour | sgworldtour | Legendary | 4,9 | tippt die Weltkugel an: sie dreht sich hinter ihm, ein Flugzeug zieht die Route um ihn herum, in jeder Stadt steckt eine Nadel | geteilt |  |
| Exposed | drexposed | Legendary | 4,8 | zwei Scheinwerfer fangen den Gegner, eine Maske liegt auf ihm. Der erste Ruf reißt sie an, der zweite sprengt sie: beide Hälften fliegen, alles Verborgene wirbelt heraus, er steht im grellen Licht | Maske verdeckt den Gegner bis zum Bruch absichtlich | Maske verdeckt den Gegner bis zum Bruch absichtlich |
| Hype Man | drhypeman | Legendary | 4,9 | holt den Hype Man: ein zweiter, goldener Rapper springt neben ihn, links und rechts wachsen Boxentürme, das Schlechte wird weggeblasen | geteilt |  |
| Rap Sheet | drrapsheet | Epic | 4,8 | schlägt die Rolle mit dem Sündenregister wie eine Peitsche aus, ein riesiges Mikrofon stempelt sie ab, die durchgestrichenen Zeilen fliegen davon |  |  |

## Noten Buddy

| Karte | Schlüssel | Note | Anmerkung |
|---|---|---|---|
| Buddy | __buddy, buddy<n> | 4,7 | ein Eintrag für alle Figuren (`card_anim/buddy.js`): Held beugt sich zum Messingroboter hinunter, das Herz steigt zur Brust und geht in ihn über, er richtet sich auf. Gesichter bleiben frei, geprüft an acht Figuren. Buddy-Karten vom Typ Attack behalten den Schlag der Klasse. |

Funke, Blitz und Kartenflug starten an Hand oder Werkzeug (`heroHandPt` in `floatfx2.js`), nie auf dem Gesicht; die Bahnen laufen unter den Gesichtern durch.

## Noten Elemental (`card_anim/elemental.js`)

Je Karte 5 bis 7 Bilder vergrößert angesehen (Wald, zwei Helden), dazu Stichprobe Nacht und mit 1, 2 und 4 Helden. Zweite Runde: eigene Hauptbilder für Magma, Inferno, Sunfall, Cataclysm und Eternal Flame, danach jede Karte darauf geprüft, was vor und was hinter der Figur liegt. Eigenbewertung durch den Zeichner, neben Thornwarden-Karten gleicher Seltenheit gehalten. Maßstab: Thornwarden = 5. Gelenke nach Regel 1h geprüft (`tests/gelenk_t.py`, alle Gestalten, Angriffe, Tod und Übergänge): keine Meldung mit den Figuren, die `HR6.arms` nutzen; Bilder vorher und nachher in `bilder/pruefung/gelenke/`.

| Karte | Schlüssel | Seltenheit | Note | Handlung | Ebenen (vor und hinter der Figur) | Anmerkung |
|---|---|---|---|---|---|---|
| Spark Initiate | sparkinit | Common | 4,7 | wirft den Blitz aus der Faust in den Himmel, er fährt als breiter Strahl in den Gegner und läuft in den Boden ab | Einschlag vorn, Blitz kommt von oben | Schaden kommt beim Blitz schon nach 40 ms, darum kurzer Aufbau |
| Arcane Circuit | arcanecircuit | Common | 4,7 | sauberer Ring mit Kontakten um die Hüfte, ein Funke läuft herum | geteilt, Gesicht frei |  |
| Ember Shot | embershot | Common | 4,7 | reißt den Stab hoch und schleudert einen Feuerball, er platzt am Gegner auf, drei Glutnester brennen nach | Glut hinter Mitspielern, Feuerfächer vorn aus dem Einschlag nach beiden Seiten | der Fächer deckt niedrige Gegner knapp eine halbe Sekunde am Körper |
| Frost Needle | frostneedle | Common | 4,7 | lange Eisnadel, um den Einstich wächst ein großer Kristall | vorn |  |
| Kindle | ekindle | Common | 4,7 | pustet einen Funken von der Stabspitze: er landet im Gras vor dem Gegner und fängt Feuer | Flamme am Fuß vorn | Glut bewusst klein |
| Chain Flicker | chainflicker | Common | 4,7 | der Funke springt vom letzten Getroffenen zum nächsten | Blitzkette vorn, sie springt von Gegner zu Gegner |  |
| Frost Armor | efrostarmor | Common | 4,7 | stößt den Stab auf, Reif läuft los und wächst am Schützling empor | Eiszacken geteilt, vordere niedrig |  |
| Fire Armor | efirearmor | Common | 4,9 | zieht mit der Stabflamme einen Feuerkreis: die Flammen stehen als Ring um den Schützling | Flammenring geteilt, vordere Flammen niedrig |  |
| Static Armor | estaticarmor | Common | 4,7 | drei runde Lichtbögen legen sich schräg um den Körper | geteilt |  |
| Cinder Toss | cindertoss | Common | 4,8 | greift Glut aus der Stabflamme und wirft zwei glühende Kohlen im Bogen, sie zerspringen in Brocken | Brocken im Bogen hinter Mitspielern, glühende Hälften und Asche vorn |  |
| Lightning Repeater | lightrepeater | Uncommon | 4,7 | kurze gezackte Bolzen im Takt mit Rückstoß | vorn |  |
| Voltage Surge | voltagesurge | Uncommon | 4,7 | die Ladung ballt sich in der Faust und springt auf den Stab über | vorn, Gesicht frei |  |
| Flame Detonation | flamedet | Uncommon | 4,8 | schnippt: am Gegner zieht sich die Glut zu einem Punkt zusammen und geht hoch | Feuerpilz hinten über Kopf und Schultern, Feuerwalze vorn am Boden |  |
| Infernal Mark | infernalmark | Uncommon | 4,8 | ein glühendes Siegel brennt sich auf der Brust ein | vorn |  |
| Crystal Prison | crystalprison | Uncommon | 4,8 | schließt die Faust um den Stab: Kristalle brechen rund um den Gegner hoch und klappen über ihm zusammen | Kristall geteilt, vorn durchscheinend |  |
| Shatterpoint | shatterpoint | Uncommon | 4,8 | tippt mit dem Stab: Eiskristalle wachsen rings um den Gegner, Sprünge laufen hindurch, beim Kontakt zerspringt alles | hohe Kristalle hinten, niedrige vorn, Gesicht frei |  |
| Frozen Echo | frozenecho | Uncommon | 4,8 | ein Ebenbild aus Eis steht neben ihm und zerspringt | daneben |  |
| Thunderstep | ethunderstep | Uncommon | 4,9 | tritt in den Blitz: ein Schlag, er ist fort, steht im nächsten Einschlag wieder da und die Erde kracht | Nachbild hinten, Ring vorn am Boden |  |
| Blazing Heart | blazingheart | Uncommon | 4,8 | legt die Hand auf die Brust: die Stola fängt Feuer, sein Herzschlag treibt Flammen rund um ihn hoch, von jedem brennenden Gegner kommt Glut | hohe Flammen hinten, niedrige vorn, Herzschein vorn |  |
| Prismatic Core | sf_g_prismaticcore | Uncommon | 4,8 | ein Kern aus drei Farben platzt in drei lange Strahlen | vorn |  |
| Rimeforged Ward | sf_g_rimeforgedward | Uncommon | 4,8 | hämmert mit dem Blitz auf den Kristall an seiner Stabseite, Schlag für Schlag wächst die Eisplatte | Eisplatten geteilt, vordere nur bis zum Knie |  |
| Infinite Circuit | infcircuit | Rare | 4,8 | eine saubere liegende Acht um die Hüfte, zwei Funken laufen darin | geteilt |  |
| Storm Engine | stormengine | Rare | 4,7 | ein großes Zahnrad und ein Ritzel rücken bei jedem Blitz einen Takt weiter, drei Regenwolken kreisen darüber | Räder hinten und ringsum sichtbar, Blitze vorn, Wolken geteilt |  |
| Lightning Barrage | lightbarrage | Rare | 4,8 | Speere im hohen Bogen, einer nach dem anderen, sie stecken im Boden rund um den Gegner und entladen sich | Blitze und Einschläge vorn |  |
| Inferno Spiral | infernospiral | Rare | 4,7 | ein Feuerwirbel bohrt sich aus der Stabspitze ins Ziel und schlägt dort als Flammensäule hoch | Wirbel vorn, Säule hinten, Flammenkranz am Fuß vorn |  |
| Icebreaker | icebreaker | Rare | 4,8 | jagt eine Reihe Eiszacken über den Boden, unter dem Gegner bricht sie auf | Eisspur am Boden, Zacken geteilt, vordere niedrig |  |
| Elemental Resonance | eresonance | Rare | 4,7 | Flammen, Eissplitter und ein gezackter Blitz winden sich um den Stab, darüber geht ein dreigeteiltes Siegel auf | geteilt um den Stab, Siegel vorn |  |
| Mana Surge | eoverclock | Rare | 4,8 | spitze Blitze wachsen in drei Stößen aus Faust und Stab | vorn, nach außen |  |
| Glacial Bastion | glacialbastion | Rare | 4,9 | rammt den Stab in den Boden: hinter dem Schützling türmt sich ein Gletscher mit Zinnen auf, vorn eine niedrige Eiswand | Mauer hinten, niedrige Zinnen vorn |  |
| Thermal Shock | thermalshock | Rare | 4,8 | von links Feuer, von rechts Eis, Zusammenprall und Dampfstoß | geteilt |  |
| Thunderstorm | thunderstorm | Epic | 4,8 | eine geschlossene Wolkenbank zieht über die Reihe, jeder Blitz reißt den Boden auf | Wolke über den Anzeigen, Blitz und Einschlag vorn |  |
| Magma Eruption | magmaeruption | Epic | 4,8 | schlägt den Stab von oben in den Boden: erst brechen Spalten auf, dann schießen Lavafontänen, Schollen und Brocken hoch | Fontänen hinten, vorn nur niedrige Lava |  |
| Absolute Zero | zeroabsolute | Epic | 4,8 | sammelt Splitter an der Stabspitze, eine schwere Eislanze trifft, der Gegner friert ein und der Block platzt | Speer hinter Mitspielern, Eiskranz geteilt |  |
| Elemental Fusion | efusion | Epic | 4,8 | Flamme und Eis halten beiderseits inne und stoßen im Ziel zusammen | vorn, Reste geteilt |  |
| Storm Collapse | stormcollapse | Epic | 4,9 | die Wolken ziehen sich über der Reihe zu einem Knäuel zusammen, beim letzten Schlag stürzt es hinter den Gegnern auf den Boden | Wolken über den Anzeigen, stürzen vor den Gegnern herab |  |
| Prismatic Ward | prismward | Epic | 4,9 | hebt den Stab: um den Schützling drehen sich drei Prismen (Feuer, Eis, Blitz), dahinter steht ein hoher Kristall, durch den Licht bricht | Kristallwand hinten, Edelsteine kreisen vorn |  |
| Inferno | inferno | Epic | 4,9 | stößt eine Feuerwoge los, die sich überschlägt und die ganze Reihe überrollt, er selbst fängt Feuer | hohe Feuerwoge hinten, ihr Kamm läuft hüfthoch vor jedem Gegner durch |  |
| Storm of a Thousand | thousandstorm | Legendary | 4,9 | schwebt mit ausgebreiteten Armen, zwei Wolkenbänke schieben sich gegeneinander, dazwischen wetterleuchtet es, Blitze auf der ganzen Reihe | Wolkenwand über den Anzeigen, Blitze vorn |  |
| Sunfall | sunfall | Legendary | 4,9 | zieht eine Sonne über die Reihe und reißt sie mit dem Stab herunter, sie versinkt als glühende Kuppel im Boden | Sonne und Kuppel hinten, Flammen schlagen vorn hoch |  |
| Frozen Eternity | frozeneternity | Legendary | 4,9 | der Winter bricht an: er selbst erstarrt im Eispanzer, ein Gletscher schiebt sich hinter der ganzen gegnerischen Reihe hoch, Schnee fällt | Gletscher geteilt, vordere Zacken unter Brusthöhe |  |
| Elemental Cataclysm | ecataclysm | Legendary | 4,9 | Feuer, Eis und Blitz kreisen als Kugeln über der Reihe, stürzen zusammen und schlagen gemeinsam ein; das gewählte Element führt | Strahlenstoß hinten, Flammen, Eis und Brocken vorn | im Koop mit nur einem Gegner stehen die Kugeln eng |
| Elemental Cataclysm | ecata_fire | Legendary | 4,9 | der Boden bricht auf: aus jedem Riss schlägt eine Feuersäule | Strahlenstoß hinten, Flammen und Brocken vorn |  |
| Elemental Cataclysm | ecata_light | Legendary | 4,9 | alle Blitze auf einmal: der Schlag springt von Gegner zu Gegner durch die ganze Reihe | Kugeln über den Anzeigen, Einschläge vorn |  |
| Elemental Cataclysm | ecata_ice | Legendary | 4,9 | lässt den Stab kreisen: der Gegner gefriert von den Füßen an, dann stürzt eine Eissäule auf ihn und bleibt stehen | Strahlenstoß hinten, Eis geteilt |  |
| Avatar of the Elements | avatarel | Legendary | 4,9 | steigt empor, hinter ihm wachsen seine drei Gestalten auf: Feuer, Eis und Blitz, dann fahren sie in ihn zurück | drei Gestalten hinten und seitlich, Feuer und Eis am Fuß vorn |  |
| Eternal Flame | eternalflame | Legendary | 4,8 | hinter ihm dreht sich ein geschlossener Feuerring; bei den Gegnern sinkt die Flamme fast auf null und schießt höher auf als zuvor | Feuerring hinten, Flammen am Saum vorn, bei den Gegnern ebenso |  |

Gemeinsame Mage-Karten in dieser Fassung:

| Karte | Schlüssel | Seltenheit | Note | Handlung | Ebenen (vor und hinter der Figur) | Anmerkung |
|---|---|---|---|---|---|---|
| Arcane Pulse | arcanepulse | Common | 4,7 | klopft den Stab nach vorn: aus der Krone springt ein Komet roher Magie, am Gegner schlägt er als Runenscheibe auf und zerspringt | Kristall hinter Mitspielern, Einschlag vorn |  |
| Mana Barrier | manabarrier | Common | 4,8 | pflanzt den Stab auf: um den Schützling klappen Waben aus Mana zu einer Schale hoch, hinten hoch, vorn niedrig | Platten geteilt, vordere am Boden |  |
| Arcane Focus | arcanefocus | Common | 4,7 | der Bannkreis zieht sich vorn enger und sitzt zuletzt in der Stabspitze | vorn |  |
| Spell Recall | spellrecall | Common | 4,7 | drei Seiten fliegen im Bogen vor ihm in die offene Hand | vorn |  |
| Arcane Explosion | arcaneexplosion | Uncommon | 4,8 | stampft mit dem Stab: eine violette Sonne reißt unter dem Ziel auf und wirft Runen nach allen Seiten | Stern hinten, Siegel und Splitter vorn |  |
| Mana Flow | manaflow | Uncommon | 4,7 | Wasser strömt weich am Stab empor in die erhobene Hand | geteilt |  |
| Mystic Protection | mysticprot | Uncommon | 4,7 | acht Runensteine rasten nacheinander zu einem Ring ein | geteilt |  |
| Arcane Overload | arcaneoverload | Rare | 4,8 | saugt die Magie von allen Seiten ein, bis ihm Licht aus den Nähten bricht, und entlädt sich in einem Ring | Stern hinten, Ring und Risse vorn |  |
| Spell Mastery | spellmastery | Epic | 4,8 | vier Runentafeln steigen vor ihm auf, leuchten der Reihe nach und verschmelzen | vorn, Bannkreis hinten |  |

## Noten Celestial (`card_anim/celestial.js`)

Jede Karte in Licht und Zorn, vergrößert angesehen (Wald, zwei Helden), dazu Stichproben in der Nacht, mit Mitspieler vor und hinter ihr, Ziel Ritter, Schützin und sie selbst, Gegner links, Mitte, rechts und als großer Boss. Zweite Runde: jede Karte darauf geprüft, was vor und was hinter der Figur liegt. Eigenbewertung durch den Zeichner, neben Thornwarden-Karten gleicher Seltenheit gehalten. Maßstab: Thornwarden = 5. Die Note gilt für die schwächere der beiden Gestalten. Gelenke nach Regel 1h geprüft (`tests/gelenk_t.py`, alle Gestalten, Angriffe, Tod und Übergänge): keine Meldung mit den Figuren, die `HR6.arms` nutzen; Bilder vorher und nachher in `bilder/pruefung/gelenke/`.

| Karte | Schlüssel | Seltenheit | Note | Handlung | Ebenen (vor und hinter der Figur) | Anmerkung |
|---|---|---|---|---|---|---|
| Celestial Mend | celmend | Common | 4,8 | gibt den Stern aus ihrer Hand weiter, er sinkt in die Brust. Zorn: die flache Hand brennt sich als Abdruck ein | Licht: Stern vorn auf dem Leib, zwei Bänder geteilt um den Körper. Zorn: Brandhand und seitliche Flammen vorn, hohe Flammen hinten |  |
| Starlit Renewal | starlit | Common | 4,7 | drei kleine Sterne lösen sich aus der Hand und bleiben als Reigen um den Schützling. Zorn: drei Glutsplitter bohren sich ein und glimmen nach | Licht: drei Sterne geteilt, sie kreisen. Zorn: Dornen und Glut vorn, sie stecken im Gegner |  |
| Astral Remedy | astralremedy | Common | 4,7 | zieht mit zwei Fingern einen Schattenwurm heraus, er zerplatzt in ihrer Hand zum Stern. Zorn: reißt dem Gegner einen glühenden Strang aus der Brust | Licht: Schatten vorn, er kommt aus dem Körper. Zorn: Strang hinter den Mitspielern, Haken vorn | Zorn: nur ein glühender Strang, kurz |
| Holy Spark | holyspark | Common | 4,7 | schnippt einen Lichtfunken in den Gegner. Zorn: schlägt ihm die Glut mit der Kralle ein | Beide: Funke fliegt hinter Mitspielern, Einschlag vorn |  |
| Blessing of the Stars | starblessing | Common | 4,8 | zeichnet mit erhobener Hand einen Stern, er fällt herab und klappt hinter dem Schützling groß auf. Zorn: ein glühender Stern spießt den Gegner auf | Licht: großer Stern geteilt mit Fenster fürs Gesicht. Zorn: Einschlag vorn, Schein hinten |  |
| Angelic Veil | angelicveil | Common | 4,8 | ein Flügelschlag schickt einen Schleier los, er hängt sich hinter und um den Schützling. Zorn: Asche schlägt über dem Gegner zusammen | Licht: Schleier geteilt, Gesicht frei. Zorn: Vorhang geteilt, vorn durchscheinend, bei Bossen stärker | Zorn: das Auge auf dem Gegner ist die Debuff-Animation des Spiels, nicht die der Karte |
| Guiding Light | guidinglight | Common | 4,7 | hebt den Stern hoch wie ein Leuchtfeuer, Strahlen drehen sich, der Kegel zieht über die Gruppe. Zorn: aus der Hand lodert eine Fackel | Beide: Kegel hinter den Gegnern (Licht), Stern an der Hand vorn | Kegel weich, zieht über die Gruppe |
| Sacred Flame | sacredflame | Common | 4,7 | eine helle Flamme steigt unter dem Gegner auf. Zorn: dieselbe Flamme schlägt schwarzrot und höher | Beide: Flamme geteilt, Zungen vorn nur am Fuß |  |
| Astral Infusion | astralinfusion | Common | 4,8 | neigt die Hand und gießt Licht über den Schützling, am Boden spritzt es als Krone hoch. Zorn: flüssige Glut läuft über den Gegner | Beide: Guss geteilt, vorn fließt er am Körper herab |  |
| Hymn of Dawn | hymndawn | Common | 4,8 | schlägt den Stab an wie eine Glocke, helle Klangbögen tragen eine halbe Sonne heran. Zorn: die Glocke dröhnt, eine rote Halbsonne reißt den Boden auf | Beide: halbe Sonne geteilt, Strahlen ragen seitlich heraus |  |
| Quiet Vespers | quietvespers | Common | 4,8 | senkt das Haupt und schließt die Flügel, drei Kerzen brennen ruhig auf. Im Zorn fällt dabei die Glut in Schuppen von ihr ab | Beide: Bogenfenster aus Licht hinten, Kerzen seitlich hinten und vorn. Zorn: dieselben Kerzen um sie selbst | ruhig |
| Greater Celestial Mend | greatermend | Uncommon | 4,8 | hält den Stern mit gestreckten Armen über sich, er wird groß und geht als Säule auf den Schützling nieder | Licht: Stern vorn, Säule geteilt und vorn schwach. Zorn: Säule vorn, Stoß hinten |  |
| Eternal Radiance | eternalradiance | Uncommon | 4,8 | legt einen Lichtkranz um den Schützling, der viermal atmet. Zorn: ein Feuerreif zieht sich viermal enger | Beide: Ringe geteilt, sie laufen um den Körper |  |
| Cleansing Ray | cleansingray | Uncommon | 4,8 | der Stab zeigt nach oben, ein breiter Lichtschacht wandert über den Schützling und brennt das Dunkel von ihm ab. Zorn: der Strahl kommt rot aus dem Boden | Licht: Strahl geteilt, vorn halb durchsichtig. Zorn: Strahl hinten, Flammenspur vorn |  |
| Seraphic Protection | seraphicprot | Uncommon | 4,8 | zwei Flügel aus Licht wachsen hinter dem Schützling und schließen sich um ihn. Zorn: verbrannte Schwingen klammern den Gegner ein | Beide: Schwingen geteilt, Spitzen schließen vorn, Gesicht frei | Zorn: das Auge auf dem Gegner ist die Debuff-Animation des Spiels |
| Light of Conviction | lightconviction | Uncommon | 4,7 | richtet die Hand aus: ein gerader Strahl fährt in den Gegner. Zorn: der Strahl schneidet rot | Beide: Strahl hinter Mitspielern, Lanze steckt vorn | die Zahl beim kritischen Treffer steht über der Lanze |
| Astral Convergence | astralconv | Uncommon | 4,8 | von beiden Seiten treiben zwei Sterne aufeinander zu und werden im Schützling eins. Zorn: zwei Feuerbälle zermalmen den Gegner | Beide: Sterne und innere Strahlen vorn, äußere Strahlen und Schein hinten |  |
| Dawn's Embrace | dawnembrace | Uncommon | 4,8 | zwei Bänder aus Morgenlicht legen sich wie Arme um den Schützling. Zorn: glühende Bänder schnüren den Gegner ein | Beide: Bänder geteilt, sie umschlingen den Körper |  |
| Starbound Promise | starbound | Uncommon | 4,8 | aus ihrer Hand steigt ein Bogen aus sieben verbundenen Sternen über den Schützling und schließt sich mit einem Reif. Zorn: eine glühende Kette spannt sich zum Gegner | Beide: Sternkranz geteilt. Zorn: Kette hinter Mitspielern |  |
| Fractured Halo | fracturedhalo | Uncommon | 4,8 | ihr Heiligenschein wird groß, bekommt Risse und bleibt als kreisende Bruchstücke stehen | Beide: großer Reif geteilt, oben hinter den Flügeln, unten vor dem Körper; Splitter vorn | startet erst mit der Wahl (m2DoPick), nicht unter dem abgedunkelten Fenster |
| Twin Stars | twinstars | Uncommon | 4,8 | zwei ungleiche Sterne, gold und blau, tanzen umeinander und klappen nacheinander hinter dem Schützling zu großen Sternen auf. Zorn: zwei Krallenhiebe über Kreuz | Licht: zwei Sterne geteilt mit Fenster. Zorn: Einschläge vorn, Schein hinten |  |
| Patient Light | c3_patientlight | Uncommon | 4,8 | hält ein kleines Licht in beiden Händen, bis es ganz ruhig brennt, und lässt es langsam hinüberschweben. Zorn: die Glut wartet am Gegner und geht dann hoch | Licht: Laterne vor allen Helden, kommt vor der Brust an. Zorn: Laterne vorn, Glut am Boden vorn |  |
| Soulforged Halo | sf_g_soulforgedhalo | Uncommon | 4,8 | zwei Hammerschläge mit dem Stab, ein frisch geschmiedeter Reif sinkt über den Schützling. Zorn: der Reif fliegt als Klinge, hin und zurück | Beide: Reif geteilt über dem Kopf, vordere Kante vor der Stirn |  |
| Starforged Aegis | sf_g_starforgedaegis | Uncommon | 4,8 | acht Sternplatten fügen sich hinter dem Schützling zu einem großen Schild | Beide: Schildstern geteilt mit Fenster fürs Gesicht |  |
| Divine Restoration | divinerest | Rare | 4,8 | breitet Arme und Flügel aus, ein Wasserfall aus Licht und Federn stürzt auf den Schützling. Zorn: eine Feuersäule bricht aus dem Boden | Licht: Ringe geteilt, Säule vorn schwach. Zorn: hohe Flammen hinten, niedrige vorn |  |
| Astral Purification | astralpurif | Rare | 4,8 | ein Brunnen aus Licht steigt aus dem Boden, spült den Schatten nach oben fort. Zorn: ein Geysir aus Glut | Licht: Brunnen geteilt. Zorn: Lavaguss geteilt |  |
| Seraph's Blessing | seraphblessing | Rare | 4,8 | sechs Federn stellen sich als Krone um den Kopf des Schützlings auf. Zorn: ein Sturm schwarzer Kiele nagelt den Gegner fest | Licht: Federkranz geteilt, unten vorn. Zorn: Federn stecken vorn |  |
| Wrathful Judgment | wrathjudg | Rare | 4,8 | ruft ein Urteil über den Gegner: Flügel und Reif aus Licht senken sich auf ihn. Zorn: brennende Schwingen schlagen zu | Licht: Waage vorn und seitlich. Zorn: Hammer vorn, schwingt nach dem Schlag vom Gesicht weg, Stoß hinten | Zorn: der Hammer verdeckt den Gegner nur im Moment des Schlags; 2. Durchgang, abgenommen (mind. 4,7) |
| Celestial Overgrowth | celoverg | Rare | 4,8 | goldene Ranken sprießen am Schützling empor und öffnen fünf Blüten. Zorn: Dornen aus Glut wuchern über den Gegner | Beide: Ranken geteilt, Blüten vorn |  |
| Reforged Halo | reforgedhalo | Rare | 4,8 | greift nach oben, die Bruchstücke fliegen zurück und schließen sich mit einem Schlag zum Ring, das Dunkel fällt ab | Licht: Reif hinter dem Kopf, Funken vorn |  |
| Divine Intervention | divineinterv | Rare | 4,8 | eine große Hand aus Licht senkt sich hinter dem Schützling und birgt ihn. Zorn: eine Klaue aus Glut wächst hinter dem Gegner hoch, packt ihn und drückt zu | Licht: Hand hinten hoch über den Schultern, vier Finger greifen vorn. Zorn: Handfläche hinten, vier Krallenfinger vorn um den Leib, Gesicht frei |  |
| Starlight Constellation | constellation | Rare | 4,8 | hinter dem Schützling zündet ein Sternbild Punkt für Punkt, jeder dritte Stern groß. Zorn: ein Siegel aus Brandnarben | Beide: Linien geteilt, Sterne vorn |  |
| Shattered Grace | shatteredgrace | Rare | 4,8 | krümmt sich, der Heiligenschein zerspringt, schwarze Splitter und Glut brechen aus ihr. Der Umschlag in den Zorn gehört ihr allein | Beide: Scherben vorn, Reif geteilt |  |
| Litany of Light | litanylight | Rare | 4,8 | vier Glockenschläge, jeder legt eine Zeile Licht auf den Schützling, jede höher und breiter. Zorn: vier verschiedene Hiebe | Beide: Klangringe geteilt, Zeichen vorn |  |
| Slow Sunrise | c3_slowsunrise | Rare | 4,8 | hebt die Hand Stufe um Stufe, die Sonne steigt viermal hinter dem Schützling und wächst dabei. Zorn: eine schwarze Sonne sinkt herab | Licht: Sonne hinten, sie steht hoch über Kopf und Schultern. Zorn: dunkle Sonne hinten, Glut vorn | steigt absichtlich in drei Schritten |
| Seraphim's Grace | seraphgrace | Epic | 4,9 | große Seraph-Gestalt hinter einer Figur: Kopf, Reif, Gewand und sechs Schwingen, nur aus Licht | Licht: Engel hinten, Schwingen schließen vorn. Zorn: brennender Engel ebenso |  |
| Wings of the Firmament | wingsfirm | Epic | 4,9 | gewaltige Sternenschwingen spannen sich hinter dem Schützling auf und bleiben schützend stehen. Zorn: sie sind verkohlt und drücken ihn nieder | Beide: Schwingen geteilt, Handschwingen vorn, Spitzen über den Schultern |  |
| Light of Absolution | lightabsol | Epic | 4,8 | ein Rosenfenster aus farbigem Glas setzt sich hinter dem Schützling zusammen, sein Licht fällt in bunten Bahnen. Zorn: das Fenster glüht und birst | Beide: Rosette geteilt mit Fenster fürs Gesicht |  |
| Wrath of Heaven | wrathheaven | Epic | 4,8 | zieht das Licht vom Himmel auf alle Gegner herab. Zorn: ein Feuersturz | Beide: Einschläge vorn, Lichtsäulen hinten |  |
| Aegis of the Seraphim | aegisseraph | Epic | 4,8 | sechs Federklingen fächern sich vor den Füßen und hinter dem Rücken auf, wie ein Schild aus Schwertern. Zorn: die Klingen stecken im Gegner fest | Beide: Schildblätter geteilt, untere vorn |  |
| Celestial Bond | celestialbond | Epic | 4,8 | ein Band aus Licht bindet beide, knüpft sich zur Schleife und pulst dreimal wie ein Herz. Zorn: eine brennende Leine reißt den Gegner heran | Licht: Herz geteilt, die Enden kreuzen sich vorn. Zorn: Fessel geteilt |  |
| Overflowing Light | c3_overflow | Epic | 4,8 | ein Kelch füllt sich hinter dem Schützling und läuft über. Zorn: im Kelch kocht Glut, die über den Gegner schwappt | Beide: Kelch geteilt, vorn die Schale, Gesicht frei |  |
| Atonement | atonement | Epic | 4,8 | sinkt auf ein Knie, senkt den Stab; aus ihrem Licht steigen Tropfen auf und fallen auf alle Helden. Der Zorn bröckelt dabei von ihr | Ring geteilt am Boden, Tropfen über den Köpfen, Strahlenkranz hinter den Schultern |  |
| Harvest of Dawn | harvestdawn | Epic | 4,8 | ein weiter Schnitt mit einer Lichtsichel, goldene Ähren fallen und alles Licht fährt auf einmal ein. Zorn: die Sichel mäht den Gegner nieder | Beide: Ähren vorn, Sichel vorn |  |
| Divine Rebirth | divinerebirth | Legendary | 4,9 | ein Phönix aus Licht steigt hinter dem Schützling auf, breitet die Schwingen aus und löst sich in Federn. Zorn: der brennende Phönix stürzt heran und reißt hinter dem Gegner die Schwingen auf | Licht: Phönix hinten und hoch, Schwung und Schweif vorn. Zorn: Phönix und Flammen hinten, Federn und Glut vorn |  |
| A Thousand Years of Light | thousandyears | Legendary | 4,9 | eine Sonnenuhr liegt am Boden, ihr Zeiger läuft durch fünf Stunden, bei jeder schießt ein Strahl hoch. Zorn: die Uhr ist aus Glut und läuft rückwärts | Beide: Säulen geteilt links und rechts neben dem Körper |  |
| Celestial Immortality | celimmortal | Legendary | 4,9 | eine liegende Acht aus Gold umkreist den Schützling, vorn und hinten, sein Körper wird golden. Zorn: dieselbe Schleife aus Glut lässt den Gegner nicht mehr los | Beide: Strahlenkranz hinten, Unendlichkeitsband vorn unterhalb des Gesichts |  |
| Starfall Judgment | starfall | Legendary | 4,9 | reißt die Sterne herunter, einer nach dem anderen schlägt ein. Zorn: brennende Sterne |  |  |
| Astral Benediction | astralbened | Legendary | 4,9 | eine Spirale aus Sternen dreht sich hinter dem Schützling auf und regnet in ihn ein. Zorn: sie saugt als glühender Strudel an ihm | Beide: Sternspirale geteilt, Arme laufen vorn vorbei, Gesicht frei |  |
| Eclipse | eclipse | Legendary | 4,9 | der Mond schiebt sich hinter dem Schützling über die Sonne, die Korona flammt als Ring auf. Zorn: die verfinsterte Sonne stürzt in den Gegner | Licht: Sonne und Mond hinten, hoch über dem Kopf, damit die Scheibe lesbar bleibt. Zorn: schwarze Sonne geteilt, sie trifft |  |

Gemeinsame Mage-Karten in dieser Fassung:

| Karte | Schlüssel | Seltenheit | Note | Handlung | Ebenen (vor und hinter der Figur) | Anmerkung |
|---|---|---|---|---|---|---|
| Arcane Pulse | arcanepulse | Common | 4,7 | flache Hand nach vorn: ein geflügelter Stern schießt los, am Gegner schlagen seine Schwingen links und rechts der Brust auf | Welle hinter Mitspielern, Einschlag vorn |  |
| Mana Barrier | manabarrier | Common | 4,7 | ein Flügelschlag stellt eine Wand aus übereinandergelegten Federn um den Schützling | Federkranz geteilt, niedrige Federn vorn | 2. Durchgang, abgenommen (mind. 4,7) |
| Arcane Focus | arcanefocus | Common | 4,7 | führt beide Hände zusammen, um die geschlossene Hand ziehen sich drei Ringe zu einem Lichtpunkt | Ring geteilt um die Hand | klein, sitzt an der Hand; 2. Durchgang, abgenommen (mind. 4,7) |
| Spell Recall | spellrecall | Common | 4,7 | winkt: drei lose Seiten flattern aus der Höhe zurück in ihre Hand | Karten vorn | 2. Durchgang, abgenommen (mind. 4,7) |
| Arcane Explosion | arcaneexplosion | Uncommon | 4,8 | breitet die Schwingen aus und schlägt sie zusammen: ein großer Lichtstern sprengt aus dem Boden durch alle Gegner | Blüte hinten, Splitter vorn |  |
| Mana Flow | manaflow | Uncommon | 4,8 | lässt Kraft durch den Körper laufen: zwei gegenläufige Ströme winden sich um sie herum nach oben | Bänder geteilt |  |
| Mystic Protection | mysticprot | Uncommon | 4,8 | legt dem Schützling einen Mantel aus Licht über die Schultern, das Dunkel tropft ab | Mantel geteilt, Gesicht frei | 2. Durchgang, abgenommen (mind. 4,7) |
| Arcane Overload | arcaneoverload | Rare | 4,8 | überlädt sich: Risse aus Licht laufen über den Körper, dann springt alles in einem Strahlenkranz ab | Risse vorn, Stern hinten |  |
| Spell Mastery | spellmastery | Epic | 4,8 | schlägt vor sich ein großes Buch aus Licht auf, Seiten blättern, das Siegel steigt aus ihm | Siegel hinten, Tafeln vorn | 2. Durchgang, abgenommen (mind. 4,7) |

## Noten Druid (`card_anim/druid.js`)

Je Karte 6 bis 8 Bilder vergrößert angesehen (Wald, zwei Helden), dazu Stichprobe Nacht, mit 1, 2 und 4 Helden und in allen fünf Gestalten. Eigenbewertung durch den Zeichner, neben Thornwarden-Karten gleicher Seltenheit gehalten. Maßstab: Thornwarden = 5. Fünf Karten hatten schon eine eigene Animation und bleiben unverändert: Ursine Swipe, Shadow Talons, Twin Fangs, Hoof Strike, Spider Swarm. Wechselt eine Karte die Gestalt, steht die neue Figur sofort da und spielt die Haltung; das kleine Tierzeichen auf ihrem Gesicht stammt von der Verwandlung des Spiels, nicht von der Karte. Gelenke nach Regel 1h geprüft (`tests/gelenk_t.py`, alle Gestalten, Angriffe, Tod und Übergänge): keine Meldung mit den Figuren, die `HR6.arms` nutzen; Bilder vorher und nachher in `bilder/pruefung/gelenke/`.

| Karte | Schlüssel | Seltenheit | Note | Handlung | Ebenen (vor und hinter der Figur) | Anmerkung |
|---|---|---|---|---|---|---|
| Wolf Spirit | sp_wolf | Common | 4,7 | obere und untere Zahnreihe | Wolf springt vorn an, Kopf des Gegners frei | im Wolfsgewand steht der eigene Kopf dicht am Tier |
| Bear Spirit | sp_bear | Common | 4,8 | stampft auf, hinter dem Schützling steht der Bär auf und setzt die Pranken vor ihn | Bär und Oberarme hinten, Tatzen vorn | ebenen_t misst 0,47, im Bild abgenommen |
| Deer Spirit | sp_deer | Common | 4,8 | führt den Hirsch heran, er senkt den Kopf zum Schützling, ringsum blüht es auf | Hirsch vorn links neben der Figur, Blüten vorn am Boden | ebenen_t misst 0,57, im Bild abgenommen |
| Raven Spirit | sp_raven | Common | 4,7 | der Rabe kommt von vorn und landet auf dem Arm | vorn |  |
| Spider Spirit | sp_spider | Common | 4,7 | dunkle Spinne am hellen Faden beißt das Ziel seitlich in die Flanke | vorn neben dem Ziel, Gesicht frei |  |
| Call of the Wolf | callwolf | Common | 4,7 | der Wolf steht vor ihr, heult und geht früher in sie über, mit Upgrade noch vor dem Sprung | vorn daneben |  |
| Call of the Bear | callbear | Common | 4,8 | springt auf und stampft, der Bär bricht neben ihr aus dem Boden, beide Pranken schlagen ein | Kopf neben ihr auf der freien Seite, Tatzen und Bodenriss vorn, nur der Rücken hinten |  |
| Call of the Deer | calldeer | Common | 4,8 | hebt die Arme, ein großes Geweih wächst hinter ihr, der Hirsch tritt heran und geht in sie über | Geweih und Hirsch hinten, Triebe vorn |  |
| Call of the Raven | callraven | Common | 4,8 | der Rabe kreist, Schwungfedern schlagen hinter ihr auf und schließen sich um sie | Schwungfedern hinten, Rabe vorn über dem Kopf |  |
| Nature's Touch | naturestouch | Common | 4,7 | reicht Licht hinüber, aus dem Boden am Schützling sprießen Ranken und Blüten | Ranken und Blüten vorn links und rechts | ebenen_t misst 0,58, im Bild abgenommen |
| Crippling Bite | thornwhip | Common | 4,8 | ein Geisterwolf packt das Ziel unten am Bein und zerrt daran; in Wolfsgestalt ihr eigener Biss | vorn neben dem Ziel, bei Bossen von hinten |  |
| Barkskin | dbarkskin | Common | 4,7 | geformte Rindenplatten klappen an Schienbein, Schurz, Brust und Schulter | vorn, Rand hinten, Gesicht frei |  |
| Cleansing Spores | cleansespores | Common | 4,8 | rings um den Schützling platzen Pilze auf, ihre Sporen nehmen das Dunkel mit | Pilze geteilt, Sporen vorn |  |
| Call of the Spider | callspider | Common | 4,8 | die Spinne fällt am Faden neben ihr herab, hinter ihr spannt sich ein Netz | Spinne ganz vorn auf der freien Seite, Netz hinten | Beine mit Kniegelenk und Kralle; ebenen_t misst 0,55, im Bild abgenommen |
| Spider Bite | spiderbite | Common | 4,7 | eine größere Spinne schwingt sich an und beißt mit ihren eigenen Zähnen | seitlich vorn, Gesicht frei |  |
| Snapping Jaws | c3_snapjaws | Common | 4,7 | ein Geisterwolf schnappt nach einer Finte dreimal schnell zu; in Wolfsgestalt ihr eigener Biss | vorn neben dem Ziel, bei Bossen von hinten |  |
| Fawn's Blessing | c3_fawnbless | Common | 4,8 | ein Kitz springt vor dem Schützling entlang, wo es aufsetzt, blüht es | Kitz springt vorn, Blüten vorn am Boden |  |
| Ill Omen | c3_illomen | Common | 4,9 | ein Rabe streicht heran und wird zu einem bösen Auge, sein Blick trifft den Gegner | Auge offen vor und neben dem Gegner, bei breiten Bossen über dem Rücken, nur der Blickkegel hinten |  |
| Shroud of Feathers | c3_shroudfeath | Common | 4,9 | Federn legen sich Schicht um Schicht als Umhang um den Schützling | Mantel geteilt, vordere Federn unter Brusthöhe | ebenen_t misst 0,52, im Bild abgenommen |
| Silk Snare | c3_silksnare | Common | 4,7 | schießt einen Faden, er wickelt den Gegner ein | Faden hinter Mitspielern, Wicklung vorn |  |
| Toxic Web | toxicweb | Uncommon | 4,8 | ein Netz spannt sich quer hinter allen Gegnern, Gift läuft die Fäden herab | Netz geteilt, vorn schwächer |  |
| Purging Venom | purgingvenom | Uncommon | 4,8 | Gift steigt in allen Helden hoch, wird oben hinausgedrückt und verweht als Blätter | Tropfen und Ring vorn, Blätter geteilt |  |
| Spirit Shift | spiritshift | Uncommon | 4,7 | fünf kleine Tiergeister jagen im Kreis um sie | geteilt |  |
| Healing Rain | healingrain | Uncommon | 4,8 | eine Wolke zieht über alle Anzeigen, warmer Regen fällt, unten sprießt es | Wolken über den Anzeigen, Tropfen vorn |  |
| Purifying Roots | purifyroots | Uncommon | 4,7 | spitz zulaufende Wurzeln brechen aus dem Boden und ziehen das Übel hinab | zwei hinten, drei vorn |  |
| Spirit Momentum | spiritmomentum | Uncommon | 4,7 | Windstreifen nur hinter ihr, vorn laufen Pfotenspuren | geteilt |  |
| Spirit Bond | spiritbond | Uncommon | 4,7 | ein zweisträhniges Lichtband von Stirn zu Stirn | vorn |  |
| Nature's Balance | naturesbalance | Uncommon | 4,8 | Hirsch links, Bär rechts, dazwischen dreht sich ein Kreis aus Blatt und Stein | Hirsch und Bär vorn am Fuß, Scheibe am Boden |  |
| Raven's Insight | raveninsight | Uncommon | 4,7 | das Auge geht über dem Kopf auf, von Federn gerahmt | über dem Kopf, Gesicht frei |  |
| Feathered Omen | c3_omen | Uncommon | 4,7 | der Rabe zieht vorn vorbei, eine große Feder pendelt in die offene Hand und glüht auf | vorn |  |
| Wild Leap | c3_wildleap | Uncommon | 4,7 | Wölfe springen durch die Reihe, grüne Krallenspuren links und rechts | Rudel und Spuren vorn | viele Spuren auf kleinem Raum |
| Wildsoul Calling | sf_g_wildsoulcalling | Uncommon | 4,8 | der Stab wird aufgestoßen, fünf Lichter fahren fächerförmig heraus und stehen als Tiere am Himmel, das gewählte wird groß | Zeichen seitlich und über den Schultern | startet erst mit der Wahl (m2DoPick), nicht unter dem abgedunkelten Fenster; die Verwandlung läuft dabei ungestört |
| Heartwood Aegis | sf_g_heartwoodaegis | Uncommon | 4,7 | reißt eine Scheibe Kernholz aus dem Boden und stellt sie als Schild vor sich, Hand am Rand | vorn neben ihr, Gesicht in jeder Gestalt frei |  |
| Neurotoxin | neurotoxin | Rare | 4,7 | violette Spinne beißt tief in die Flanke, Giftadern ziehen durch den Körper | vorn neben dem Ziel, Gesicht frei |  |
| Spirit Selection | spiritselect | Rare | 4,8 | der gewählte Geist tritt groß neben ihr hervor, die anderen vier weichen zurück; er fährt in sie, während sie sich wandelt, und steht dann als Schein hinter ihr | das gewählte Zeichen vorn, die anderen und der Schein hinten | startet erst mit der Wahl (m2DoPick), nicht unter dem abgedunkelten Fenster; die Verwandlung läuft dabei ungestört |
| Circle of Life | circleoflife | Rare | 4,8 | um alle Helden läuft ein Kranz: Spross, Blüte, rotes Laub, Schnee; er schließt sich im Boden | Blüten, Laub und Schnee kreisen, geteilt |  |
| Ancient Forest | ancientforest | Rare | 4,9 | hinter jedem Helden wächst ein alter Baum aus dem Boden, unten schließen sich Wurzeln | Bäume hinten, Wurzelwerk vorn |  |
| Spirit Awakening | spiritawaken | Rare | 4,8 | ihr Schatten reißt auf, links und rechts springt je ein Tier aus ihr heraus | zwei Tiere vorn links und rechts (Raben hinten), Stoß hinten | ebenen_t misst 0,56, im Bild abgenommen |
| Spirit Wolf | spiritwolf | Rare | 4,9 | ein riesiger Wolf legt sich hinter sie, hebt den Kopf und heult; er bleibt, bis er verblasst | großer Wolf und Mond hinten, Kopf ragt rechts heraus, Nebel vorn |  |
| Bloom of Renewal | bloomrenew | Rare | 4,9 | eine Lotosblüte öffnet sich um den Schützling, hinten hohe, vorn niedrige Blätter | Blüte geteilt, vordere Blätter bis zur Hüfte | ebenen_t misst 0,46, im Bild abgenommen |
| Spirit Conduit | spiritconduit | Rare | 4,8 | kleine Tiergeister laufen am Stab hinauf und fließen oben zu einem Licht zusammen | vorn am Stab, Lichtsäule hinten |  |
| Sacred Grove | c3_grove | Rare | 4,8 | junge Bäume und Steine wachsen im Kreis, hinten tritt der Hirsch zwischen die Stämme | Bäume und Hirsch hinten, Steine vorn |  |
| Grove Attunement | c3_attune | Rare | 4,7 | ein engerer Blattkranz wächst um jeden Helden | geteilt |  |
| Howling Rush | c3_howlrush | Rare | 4,7 | heult den Mond hinter sich an, das Rudel jagt durch alle Gegner | Mond hinten, Rudel und Spuren vorn | wie Wild Leap das Rudel der Klasse, eigen sind Mond und Schall |
| Mother Bear's Shelter | c3_grz_shelter | Rare | 4,8 | eine große Bärin steht hinter der ganzen Gruppe und legt ihre Arme mit den Tatzen um alle | Bärin und Oberarme hinten, Unterarme mit Tatzen vorn |  |
| Augury | c3_augury | Rare | 4,7 | wirft Knochensteine, sie rollen aus, Rune um Rune glimmt auf, das Ergebnis steigt empor | vorn, Rabe daneben |  |
| Silken Cocoon | c3_cocoon | Rare | 4,8 | Fäden wickeln sich von unten nach oben um den Schützling, hinten steht die Hülle, vorn offen | Hülle geteilt, vorn durchscheinend | ebenen_t misst 0,4, im Bild abgenommen |
| Plague Garden | plaguegarden | Epic | 4,9 | sät im Bogen; unter jedem Gegner wachsen Kannenpflanzen und speien Giftwolken | Kannen seitlich vorn neben den Gegnern |  |
| Venom Bloom | venombloom | Epic | 4,9 | auf dem Gegner springt eine Giftblume auf und wird doppelt so groß, ihr Staub fliegt zu allen Helden | große Blüte hinten, Kelch vorn am Bauch, Gesicht frei | ebenen_t misst 0,54, im Bild abgenommen |
| Alpha's Call | alphacall | Epic | 4,9 | der Leitwolf steigt auf einen Felsen neben ihr, heult, und das Rudel jagt durch die Gegner | Leitwolf auf der freien Seite sichtbar, Rudel vorn |  |
| Colossus Awakening | colossus | Epic | 4,9 | der Boden hebt sich, ein Bär aus Fels und Moos richtet sich riesig auf; jedem Helden wachsen Steinplatten | Bär hinten, Felsen und Risse vorn |  |
| Eternal Spring | eternalspring | Epic | 4,8 | der Hirsch stampft auf, ein Springbrunnen schießt hoch, seine Tropfen und eine Blumenwelle laufen zu allen | Hirsch vorn links, Brunnen rechts hinten, Blüten vorn am Boden |  |
| Raven's Prophecy | ravenprophecy | Epic | 4,9 | ein großer Rabe breitet über ihr die Schwingen aus, an ihrer Hand steht eine Sternkugel mit Zeichen | Kopf und Schwingen über der Figur, Kugel und Karten vorn |  |
| Spirit Communion | spiritcommunion | Epic | 4,8 | fünf Tiere in Kniehöhe schließen einen Lichtkreis um sie | Kreis geteilt, Tiere vorn |  |
| Murder of Crows | c3_crows | Epic | 4,8 | ihr Mantel zerfällt zu Raben, der Schwarm stürzt sich auf die Gegner | Schwarm hinter den Gegnern, Schnitte vorn | sie bleibt stehen und schickt den Raben auch, wenn sie schon Rabe ist |
| Primal Focus | c3_primal | Epic | 4,8 | ihre eigenen Arme werden zu Pranken und reißen links und rechts die Luft auf, Glut bricht aus den Rissen | Arme und Risse vorn |  |
| Bloodmoon Fangs | c3_bloodfangs | Epic | 4,8 | ein roter Mond geht neben dem Ziel auf, ein Blutwolf springt heraus und beißt bei jedem Treffer zu | Mond hinten neben dem Ziel, Wolf vorn |  |
| Great Bear's Roar | c3_bearroar | Epic | 4,8 | der Bär steht einen Kopf höher und weiter vorn, Schallbögen laufen aus dem Maul zu den Gegnern | Bär hinter ihr, Kopf und Maul frei daneben |  |
| White Hart | c3_whitehart | Epic | 4,9 | ein weißer Hirsch mit Mondreif springt im Bogen hinter ihr her, wo er aufsetzt, wächst Klee; sein Reif bleibt über ihr | Hirsch vorn links, Reif hinten, Triebe vorn |  |
| Broodmother | c3_brood | Epic | 4,9 | die große Spinne senkt sich neben ihr herab, Eier platzen, die Brut läuft los | Spinne vorn auf der einen, Eier auf der anderen Seite |  |
| Widow's Kiss | c3_widowkiss | Epic | 4,8 | die Witwe fällt am Faden herab und beißt, die rote Sanduhr auf ihrem Leib glüht | Spinne seitlich vorn, Gesicht frei, Netz hinten |  |
| Web of Life | weboflife | Legendary | 4,9 | hinter ihr steht ein goldgrünes Netz, Fäden laufen von jedem Gegner zu jedem Helden, das Gift wird unterwegs zu Licht | Netze geteilt, Fäden vorn | ebenen_t misst 0,49, im Bild abgenommen |
| Heart of the Forest | heartforest | Legendary | 4,8 | hinter der Gruppe wächst der Weltenbaum, in seiner Krone schlägt ein grünes Herz; jeder Schlag geht durch die Wurzeln zu allen | Baum hinten mittig, Herz frei daneben, Wurzeln vorn |  |
| Eternal Cycle | eternalcycle | Legendary | 5,0 | ein Ring aus vier Tierköpfen dreht sich hinter ihr, viermal rastet er ein, viermal schlägt das Licht des Geistes heraus | Köpfe stehen schräg außerhalb der Figur, die Tiere laufen vorn und hinten durch | Ring bleibt stehen, bis alle vier Geistkarten durch sind; ebenen_t misst 0,53, im Bild abgenommen |
| Avatar of the Wild | avatarwild | Legendary | 4,9 | sie wächst als Schattenriesin über sich hinaus, Geweih, Schwingen, Pranken und Spinnenbeine brechen aus ihr hervor | Geweih, Flügel und Oberarme hinten, Tatzen vorn | Spinnenbeine mit Gelenk über den Tatzen sichtbar |
| Primal Calling | c3_primalcall | Legendary | 4,8 | aus einem Urfeuer brechen alle fünf Tiergeister hervor, umringen sie und fahren in die neue Karte | Tiere vorn und daneben, Feuer hinten |  |
| Pack Frenzy | c3_spw_frenzy | Legendary | 4,7 | das Rudel fällt von beiden Seiten über den Gegner her, zuletzt schließen sich zwei große Zahnreihen | Rudel von beiden Seiten, Zähne kurz vorn | dicht, weil Rudel, Figur und Zahlen am selben Platz sind |
| Verdant Grace | c3_spd_grace | Legendary | 4,9 | der große Hirsch schreitet hinter der ganzen Gruppe entlang, unter seinen Hufen blüht der Boden auf, aller Schatten weht fort | Kopf und Geweih treten rechts neben der Gruppe frei heraus, Blüten vorn | ebenen_t misst 0,57, im Bild abgenommen |
| Ursine Bulwark | c3_spb_bulwark | Legendary | 4,9 | vor jedem Helden rammt eine Tatze einen Wall aus Stämmen in den Boden, hinter der Gruppe steht der Bär auf | Bär hinten, Palisade vorn bis zur Hüfte |  |
| Raven's Council | c3_spr_council | Legendary | 4,9 | hinter der Gruppe wächst ein kahler Ast, fünf Raben landen darauf, ihre Federn fallen allen in die Hand | Raben geteilt, seitlich und über den Schultern |  |
| Queen of Venom | c3_sps_venom | Legendary | 4,9 | die gekrönte Königin lässt sich neben dem Gegner herab und beißt zu, das Gift bricht als Welle über die anderen | Königin ganz vorn neben dem Gegner, bei breiten Bossen hinter der Schulter, nur das Netz hinten |  |

Gemeinsame Mage-Karten in dieser Fassung:

| Karte | Schlüssel | Seltenheit | Note | Handlung | Ebenen (vor und hinter der Figur) | Anmerkung |
|---|---|---|---|---|---|---|
| Arcane Pulse | arcanepulse | Common | 4,7 | drei Blattklingen aus Magie und ein Runenstein fahren in den Gegner | Klingen und Runenstein vorn | ruhig |
| Mana Barrier | manabarrier | Common | 4,7 | gebogene Farne schließen sich vor und über dem Ziel | geteilt |  |
| Arcane Focus | arcanefocus | Common | 4,7 | eine Blüte geht am Stab auf und schließt sich um das Licht | vorn am Stab |  |
| Spell Recall | spellrecall | Common | 4,7 | pflückt drei Runenblätter der Reihe nach vom Zweig | vorn |  |
| Arcane Explosion | arcaneexplosion | Uncommon | 4,8 | aus dem Bodenriss brechen ungleiche violette Klingen, die zweite Farbe richtet sich nach der Gestalt, dazu Splitter und Runensteine | lange Klingen hinten, kurze vorn unten und seitlich, Gesicht frei |  |
| Mana Flow | manaflow | Uncommon | 4,8 | der Saft steigt aus den Wurzeln, blaue Ranken laufen an ihr hoch und treiben Blüten | Ranken geteilt, Blüten vorn und hinten |  |
| Mystic Protection | mysticprot | Uncommon | 4,7 | deckende Rinde wächst hinten hoch und schließt sich vorn bis zur Hüfte | geteilt | ebenen_t misst 0,56, im Bild abgenommen |
| Arcane Overload | arcaneoverload | Rare | 4,7 | Triebe brechen aus Stab und Gewand | vorn |  |
| Spell Mastery | spellmastery | Epic | 4,8 | ein Zweig windet sich um sie, sechs Runen treiben als leuchtende Blätter aus | Zweig geteilt, Blätter vorn |  |

## Noten Plaguedoctor (`card_anim/deathbringer.js`)

65 Karten, davon 8 gemeinsame mit eigener Geste. Je Karte 5 bis 12 Bilder angesehen (Wald, ein und zwei Helden, drei Gegner), schwache neu gezeichnet; Gas und Rauch zuletzt überarbeitet, Totenköpfe und Säure liegen unter dem Gesicht der Gegner, danach neben den Thornwarden-Karten gleicher Seltenheit. Lance the Boil und Hollow Death hatten schon eine eigene und bleiben. Dazu Nacht mit zwei Helden (jede zweite Achtergruppe im Video) und Stichprobe mit 4 Helden. Eigenbewertung durch den Zeichner.

| Karte | Schlüssel | Seltenheit | Note | Handlung | Ebene | Anmerkung |
|---|---|---|---|---|---|---|
| Pox Cloak | db2_poxcloak | Common | 4,8 | reißt den Mantel vor sich: das pockennarbige Tuch fängt alles ab, eine Beule platzt und ihr Erreger fliegt zum Gegner | vorn |  |
| Toxic Mist | toxicmist | Common | 4,8 | holt tief Luft und bläst eine lange, schwere Giftbahn aus dem Schnabel; sie sinkt und kriecht allen Gegnern um die Füße | geteilt |  |
| Contaminated Blood | contamblood | Common | 4,8 | setzt sich selbst die Spritze an die Brust und drückt ab: Gift läuft durch die Adern, Kraft schießt hoch | geteilt |  |
| Spreading Infection | spreadinfect | Common | 4,7 | schlägt auf die Beule am Ziel: sie platzt, die Erreger springen auf die Nachbarn über | vorn |  |
| Antidote | antidote | Common | 4,8 | hebt das blaue Fläschchen an den Schnabel und trinkt: das Grün weicht aus ihm, Heilung steigt auf | geteilt |  |
| Venomous Preparation | venomprep | Common | 4,7 | der Gehstock wird zum Stößel: er rührt im Mörser vor sich, es brodelt über, eine Karte springt aus dem Dampf | geteilt |  |
| Incubate | db2_incubate | Common | 4,8 | stülpt eine Glasglocke über das Ziel, darin wächst der Erreger mit drei Schlägen zu voller Größe | geteilt |  |
| Tainted Needle | taintneedle | Common | 4,7 | wirft eine Spritze wie einen Dart: sie steckt, der Kolben fährt sichtbar hinein und das Gift kriecht in Adern weiter | vorn | kostet 0, bewusst klein |
| Venom Fang | venomfang | Common | 4,8 | eine Giftschlange schießt aus dem Ärmel und schlägt die Zähne hinein | vorn |  |
| Toxic Cut | toxiccut | Common | 4,7 | zieht das Skalpell waagerecht durch: die Wunde bleibt offen und tropft giftgrün | vorn |  |
| Plague Bite | db2_plaguebite | Common | 4,7 | hackt mit dem Schnabel der Maske zu | vorn |  |
| Evade | evade | Common | 4,7 | schlägt den Mantel vor und gleitet zurück: ein Umriss aus Gift bleibt stehen und verpufft | vorn |  |
| Stab | stab | Common | 4,7 | stößt den Stock wie einen Degen gerade durch | geteilt | bewusst trocken |
| Precision | precision | Common | 4,8 | hält die Lupe über den Gegner, sucht die Stelle und wirft das Skalpell mitten hindurch | vorn |  |
| Vanish | vanish | Common | 4,9 | zerfällt in einen Schwarm Krähen, der einmal kreist und sich wieder zu ihm fügt | geteilt |  |
| Venom Carapace | venomcarapace | Uncommon | 4,8 | zieht dem Gegner sein Gift ab: aus dem Strom schmieden sich sechs grüne Panzerplatten vor ihm | vorn |  |
| Miasma Mantle | sf_g_miasmamantle | Uncommon | 4,8 | sein Mantel zergeht zu langen violetten Bändern, die sich vorn und hinten um ihn winden; wer angreifen will, atmet sie ein | vorn |  |
| Venom Tolerance | venomtol | Uncommon | 4,8 | eine Schlange kriecht aus dem Ärmel und beißt ihn; er hält still, das Gift wird zu Heilkraft | geteilt |  |
| Blight | blight | Uncommon | 4,8 | stößt den Stock in die Erde: unter allen Gegnern bricht verdorrtes, eiterndes Gestrüpp hervor | geteilt |  |
| Plague Rat | plaguerat | Uncommon | 4,8 | pfeift: eine Pestratte huscht unter dem Mantel hervor, springt den Gegner an und beißt sich fest | vorn |  |
| Venom Sacrifice | venomsac | Uncommon | 4,8 | zerdrückt den prallen Giftsack über sich: die eine Hälfte schießt zum Gegner, die andere läuft über ihn selbst | vorn |  |
| Toxic Amplifier | toxicamp | Uncommon | 4,8 | schlägt mit dem Stock gegen die Phiole: der Klang läuft in Wellen zum Gegner, dort schwillt der Gifttropfen mit jedem Ton | vorn |  |
| Sealed Veins | c3_sealedveins | Uncommon | 4,7 | ballt die Faust: um jeden Gegner schließt sich eine Kette, das Schloss schnappt zu, das Gift darin kann nicht mehr heraus | vorn |  |
| Fevered Tithe | sf_g_feveredtithe | Uncommon | 4,8 | hält die Opferschale hoch: aus dem Sud steigt ein Geist auf, kreist einmal und fährt in den Gegner | geteilt |  |
| Fever Spike | db2_feverspike | Uncommon | 4,7 | hält das Fieberthermometer hoch und zeigt auf den Kranken: die Säule steigt in seiner Hand, dem Gegner schießt die Hitze aus dem Boden hoch, bis das Glas platzt | geteilt |  |
| Flea Swarm | db2_fleaswarm | Uncommon | 4,8 | schüttelt den Umhang aus: ein Schwarm Flöhe hüpft in Bögen über das Feld und auf den Gegnern herum | vorn |  |
| Tainted Edge | db3_taintedge | Uncommon | 4,8 | legt mit der Spritze an wie mit einem Gewehr: der violette Strahl trifft, am Boden zieht sich das Zielkreuz um den Gegner zu, die Klingen aller Helden tropfen davon | geteilt |  |
| Corrode | corrode | Uncommon | 4,7 | wirft eine Säureflasche hoch über das Ziel: sie zerspringt, die Säure läuft an ihm herab und frisst Löcher | vorn |  |
| Fester | fester | Uncommon | 4,7 | bohrt die Stockspitze hinein: drei Beulen schwellen an und platzen nacheinander | vorn |  |
| Caustic Blade | causticblade | Uncommon | 4,7 | tränkt den Stock mit Säure und haut von oben: ein ätzender Bogen brennt sich ein | vorn | Rückstand des Bogens ist kurz; 2. Durchgang |
| Infected Lancet | db2_lancet | Uncommon | 4,8 | setzt die Lanzette tief an und schlitzt nach oben auf: aus dem Schnitt quellen Erreger | vorn |  |
| Cheap Shot | cheapshot | Uncommon | 4,8 | hakt den Stockgriff hinter den Knöchel und reißt dem Gegner die Beine weg; er schlägt hart auf und sieht Sterne | vorn |  |
| Dirty Trick | dirtytrick | Uncommon | 4,8 | drückt aus der Spritze einen Strahl direkt in die Augen | vorn |  |
| Rot Ward | rotward | Rare | 4,8 | klopft mit dem Stock auf: drei morsche Bohlen schießen vor dem Helden hoch, Pilze sprießen, ihre Sporen treiben zu den Gegnern | vorn |  |
| Grave Gas | gravegas | Rare | 4,8 | winkt mit der offenen Hand nach oben: hinter dem Gegner bricht ein Grabstein aus der Erde, Grabgas quillt an ihm hoch und schlägt sich als Seuchenschleim nieder | geteilt |  |
| Toxic Burst | toxicburst | Rare | 4,8 | schleudert eine große Phiole hoch über das Feld; sie zerspringt an ihm, das Gift schlägt als Krone hoch, läuft herunter und kriecht als Schwade davon | vorn |  |
| Poison Extraction | poisonextract | Rare | 4,7 | setzt die große Spritze an und zieht den Kolben: das Gift wird in Strängen aus dem Gegner gerissen, bis er grau dasteht | vorn |  |
| Blood Catalyst | bloodcatalyst | Rare | 4,8 | gießt sein eigenes Blut in den Kolben: der Sud schlägt um, schießt hoch und drei Giftladungen umkreisen ihn | geteilt |  |
| Patient Zero | db2_patientzero | Rare | 4,8 | zeigt mit dem Stock auf den Ersten: er wird ganz grün, ein Kranz aus Erregern kreist um ihn, Fäden greifen nach allen anderen | geteilt |  |
| Fever Break | db2_feverbreak | Rare | 4,8 | der Kranke glüht und schwitzt, da stößt er ihm den Stock vor die Brust: das Fieber bricht, Dampf schießt aus den Schultern und die Seuche läuft herunter | vorn |  |
| Septic Bloom | db2_septic | Rare | 4,8 | träufelt aus der Phiole auf das Gift des Gegners: daraus öffnet sich eine riesige violette Blüte mit Erreger im Kelch | geteilt |  |
| Plague Pit | db3_plaguepit | Rare | 4,8 | reißt die Hand zu sich: unter dem Ziel klafft eine Pestgrube, die Erreger aller anderen stürzen hinein und schießen als Fangarme heraus | geteilt |  |
| Necrotic Touch | necrotouch | Rare | 4,8 | krallt die Finger: hinter dem Gegner steigt eine Knochenhand aus dem Boden, greift ihm mit Daumen und Fingern um den Leib und drückt zu | geteilt | als Knochenhand neu gezeichnet, vorn nur Fingerspitzen |
| Pestilence | pestilence | Rare | 4,7 | breitet den Mantel aus und bläst eine Seuchenwoge los, ein Schädel reitet an ihrer Spitze durch alle Gegner | geteilt |  |
| Prepare | prepare | Rare | 4,7 | klappt den Mantel auf: innen stecken seine Phiolen in Reihe, zwei leuchten auf und springen ihm als Karten in die Hand | vorn | das Mantelfutter ist recht groß |
| Miasma Shroud | miasmashroud | Epic | 4,8 | atmet das Gift aller Gegner ein: hinter ihm wächst ein riesiger Nebelwächter mit glühenden Augen und schließt die Arme um ihn | geteilt |  |
| Venom Lord | venomlord | Epic | 4,8 | hebt die Phiole zum Himmel: hinter ihm richtet sich eine riesige Schlange auf, die Krone senkt sich auf ihr Haupt, sie reißt das Maul auf | geteilt |  |
| Self-Inflicted Mutation | selfmutation | Epic | 4,8 | spritzt sich das eigene Mutagen: eine Doppelhelix windet sich um ihn, aus dem Rücken brechen vier Fangarme | geteilt |  |
| Plague Engine | plagueengine | Epic | 4,8 | legt den Stock wie einen Hebel um: hinter ihm greifen drei große Zahnräder ineinander, aus den Rohren quillt Pestgas | geteilt |  |
| Fever Pitch | db2_feverpitch | Epic | 4,8 | beugt sich keuchend vor: hinter ihm steigt das riesige Thermometer bis zum Anschlag, Hitze flimmert, die Kugel glüht | geteilt |  |
| Black Death | blackdeath | Epic | 4,9 | breitet die Arme aus: eine schwarze Wolkenwand mit Riesenschädel rollt über alle Gegner und verschlingt sie | vorn |  |
| Death's Door | deathsdoor | Epic | 4,9 | klopft dreimal mit dem Stock: hinter den Gegnern steigt das Totentor auf, springt auf und grünes Licht verschlingt sie | geteilt |  |
| Toxic Eruption | toxiceruption | Epic | 4,8 | rammt den Stock hinab: unter jedem Gegner wölbt sich ein Giftvulkan auf und schleudert ihn mit einer Fontäne hoch | geteilt |  |
| Epidemic | db2_epidemic | Epic | 4,7 | pustet eine Handvoll Erreger wie Pusteblumen aus: sie landen auf allen Gegnern und spannen ein leuchtendes Seuchennetz zwischen ihnen | vorn |  |
| Carrion Swarm | carrionswarm | Epic | 4,8 | reißt den Mantel auf: drei Wellen von Krähen stürzen heraus, jede größer, und hacken aus einer anderen Richtung | vorn |  |
| Corpse Spores | db3_corpsespores | Epic | 4,8 | schleudert dem Gegner einen Totenschädel vor die Füße: Pilze brechen ringsum daraus hervor, blähen sich und die Sporen gehen hoch | geteilt |  |
| Smoke Bomb | smokebomb | Epic | 4,8 | zerschmettert eine Flasche vor den Füßen: violetter Qualm schießt hoch und rollt als Wand über alle Gegner, er verschwindet darin | geteilt |  |
| Heart of Venom | heartvenom | Legendary | 4,9 | presst die Faust aufs Herz: es tritt riesig hinter ihm hervor, eine Schlange windet sich darum, beißt zu und es schlägt grün weiter | geteilt |  |
| Endless Plague | db2_endless | Legendary | 4,9 | beschreibt mit dem Stock einen Kreis: hinter ihm schließt sich der Ring der Schlange, die sich in den Schwanz beißt, und dreht sich ohne Ende | geteilt |  |
| Herald of Pestilence | db2_herald | Legendary | 4,9 | fasst den Mantel vor der Brust, reißt ihn auf und wird selbst zum Herold: der Mantel wird zu riesigen Rabenschwingen auf, sie schlagen und ein Krähenschwarm stiebt los | hinten |  |
| Wasting Sickness | db3_wasting | Legendary | 4,8 | hält eine Rose hoch, sie welkt in der Hand: ihr Staub weht zu den Gegnern, deren Waffen zerbröckeln und sie sacken zusammen | vorn |  |
| Plague of Ages | plagueofages | Legendary | 4,9 | schlägt das Buch der Seuchen auf: vier Plagen brechen nacheinander aus den Seiten und rasen über alle Gegner | vorn |  |
| Plaguelord's Touch | plaguetouch | Legendary | 4,9 | streckt den Arm: er wächst als langer Seuchenarm aus dem Ärmel quer über das Feld, tippt den Gegner mit der Kralle an und schwarze Adern reißen auf | geteilt |  |
| Pandemic | pandemic | Legendary | 4,8 | hebt ein bauchiges Glas voller Erreger und wirft es: es zerspringt, der Schwarm kreist den Gegner ein, bricht aus und springt auf alle anderen über | vorn |  |
| Plague Bell | db2_plaguebell | Legendary | 4,9 | zieht am Seil der Pestglocke: zwei schwere Schläge, die Wellen rollen über das Feld und jede Seuche bricht aus | geteilt |  |
| Hollow Death | hollowdeath | Legendary | 4,8 | am Stock wächst eine Geistersense, er schlägt sie von oben durch den Gegner; aus der Wunde steigt ein Totenschädel, höher als der Gegner, und zerfällt |  | 2. Durchgang |

## Stand je Subklasse

Erzeugt mit `python3 tools/kartenanim.py`, nicht von Hand ändern. **1346 Karten, 143 mit eigener Animation, 1203 ohne.** „Geteilt“ heißt, mehrere Karten zeigen denselben Schlag der Klasse. Erzeugte und nicht ziehbare Karten sind mitgezählt (Spalte „erzeugt“).

| Subklasse | intern | Karten | eigen | geteilt | allgemein | erzeugt |
|---|---|---|---|---|---|---|
| Gemeinsame Karten Assassin | assassin | 8 | 0 | 0 | 8 | 0 |
| Nightblade | assassin | 68 | 4 | 30 | 34 | 12 |
| Plaguedoctor | deathbringer | 59 | 2 | 7 | 50 | 2 |
| Thief | thief | 58 | 2 | 4 | 52 | 2 |
| Gemeinsame Karten Brawler | brawler | 18 | 0 | 0 | 18 | 0 |
| Drunk Kung Fu Master | drunkmaster | 43 | 8 | 3 | 32 | 2 |
| Knockout Champion | knockout | 46 | 0 | 0 | 46 | 3 |
| Street Fighter at Night | nightfighter | 45 | 3 | 10 | 32 | 2 |
| Gemeinsame Karten Eldritch | eldritch | 4 | 0 | 0 | 4 | 0 |
| Cthulhu's Acolyte | acolyte | 52 | 11 | 0 | 41 | 3 |
| Cthulhu's Dreamweaver | dreamweaver | 60 | 2 | 15 | 43 | 5 |
| Cthulhu's Tidecaller | tidecaller | 50 | 6 | 0 | 44 | 2 |
| Gemeinsame Karten Knight | knight | 10 | 10 | 0 | 0 | 1 |
| Barbarian | barbarian | 66 | 0 | 10 | 56 | 5 |
| Gladiator | gladiator | 61 | 2 | 11 | 48 | 2 |
| Thornwarden | templar | 44 | 44 | 0 | 0 | 2 |
| Gemeinsame Karten Mage | mage | 9 | 0 | 0 | 9 | 0 |
| Celestial Mage | celestial | 50 | 4 | 2 | 44 | 2 |
| Druid | druid | 76 | 5 | 9 | 62 | 12 |
| Elemental Mage | elemental | 46 | 6 | 16 | 24 | 5 |
| Gemeinsame Karten Ranger | ranger | 9 | 0 | 0 | 9 | 1 |
| Deadeye | deadeye | 57 | 3 | 7 | 47 | 2 |
| Rift Architect | rift | 57 | 2 | 4 | 51 | 2 |
| Stormweaver | stormweaver | 58 | 3 | 7 | 48 | 2 |
| Diss Rapper | dissrapper | 42 | 4 | 0 | 38 | 3 |
| Melody | melody | 47 | 0 | 0 | 47 | 7 |
| Pop Idol | popidol | 48 | 3 | 7 | 38 | 2 |
| Gemeinsame Karten Soulbinder | soulbinder | 7 | 0 | 0 | 7 | 1 |
| Chainweaver | chainweaver | 50 | 8 | 0 | 42 | 2 |
| Runebinder | runebinder | 46 | 6 | 0 | 40 | 2 |
| Soulforger | soulforger | 51 | 5 | 0 | 46 | 2 |
| Neutrale Karten | - | 1 | 0 | 0 | 1 | 0 |

### Gemeinsame Karten Assassin (assassin)

| Karte | Schlüssel | Typ | Seltenheit | eigene Animation |
|---|---|---|---|---|
| Evade | evade | Block | Common | nein |
| Precision | precision | Attack | Common | nein |
| Stab | stab | Attack | Common | nein |
| Vanish | vanish | Skill | Common | nein |
| Cheap Shot | cheapshot | Attack | Uncommon | nein |
| Dirty Trick | dirtytrick | Skill | Uncommon | nein |
| Prepare | prepare | Skill | Rare | nein |
| Smoke Bomb | smokebomb | Skill | Epic | nein |

### Nightblade (assassin)

| Karte | Schlüssel | Typ | Seltenheit | eigene Animation |
|---|---|---|---|---|
| Ambush | ambush | Attack | Common | nein, teilt sich einen Schlag |
| Combo: Feint and Stab | sq_feint | Block | Common | nein |
| Cross Guard | sq_cross | Block | Common | nein |
| Fade | fade | Skill | Common | nein |
| Main-hand Cut | sq_main | Attack | Common | nein, teilt sich einen Schlag |
| Mark the Weak | markweak | Skill | Common | nein |
| Night Blade | nightblade | Attack | Common | nein |
| Off-hand Stab | sq_t_stab | Attack | Common | nein, teilt sich einen Schlag |
| Quick Execution | quickexec | Attack | Common | nein, teilt sich einen Schlag |
| Shadow Step | shadowstep | Skill | Common | nein |
| Silent Approach | silentapproach | Skill | Common | nein |
| Throat Slit | throatslit | Attack | Common | nein |
| Twist the Knife | c3_twistknife | Attack | Common | nein, teilt sich einen Schlag |
| Bait the Guard | sq_false | Skill | Uncommon | nein |
| Blink Strike | blinkstrike | Attack | Uncommon | nein, teilt sich einen Schlag |
| Combo: Open Wound | openwound | Attack | Uncommon | nein |
| Combo: Scissor Strike | sq_scissor | Attack | Uncommon | nein, teilt sich einen Schlag |
| Combo: Shadow Dance | shadowdance | Skill | Uncommon | nein |
| Expose | expose | Attack | Uncommon | nein, teilt sich einen Schlag |
| Fan of Blades | fanblades | Attack | Uncommon | nein |
| Mark for Death | markdeath | Skill | Uncommon | nein |
| Mercy Stroke | ex_mercystroke | Attack | Uncommon | ja |
| Reverse Grip | sq_t_grip | Attack | Uncommon | nein, teilt sich einen Schlag |
| Shadow Jab | shadowjab | Attack | Uncommon | nein, teilt sich einen Schlag |
| Shroud of Dusk | sf_gift_nb_def | Skill | Uncommon | nein |
| Silent Kill | silentkill | Attack | Uncommon | nein, teilt sich einen Schlag |
| Steel Cadence | sq_cadence | Power | Uncommon | nein |
| Umbral Cloak | umbralcloak | Block | Uncommon | nein |
| Whetted Shadow | sf_gift_nb_off | Skill | Uncommon | nein |
| Assassination Window | assnwindow | Skill | Rare | nein |
| Combo: Ghost Chain | ghostchain | Skill | Rare | nein |
| Combo: Hidden Blades | sq_hidden | Skill | Rare | nein |
| Combo: Strike and Fade | sq_strikefade | Attack | Rare | nein, teilt sich einen Schlag |
| Combo: Twin Assassins | twinassassins | Attack | Rare | nein, teilt sich einen Schlag |
| Death Blossom | deathblossom | Attack | Rare | nein |
| Executioner's Mark | execmark | Attack | Rare | nein, teilt sich einen Schlag |
| Exposed Throat | c3_exposedthroat | Attack | Rare | nein, teilt sich einen Schlag |
| Hunter's Mark | huntersmark | Power | Rare | nein |
| Phantom Form | phantomform | Skill | Rare | nein |
| Phantom Strike | phantomstrike | Attack | Rare | nein, teilt sich einen Schlag |
| Reaper's Chain | ex_reaperchain | Attack | Rare | ja |
| Second Blade | sq_second | Attack | Rare | nein, teilt sich einen Schlag |
| Serrated Edge | serrated | Attack | Rare | nein, teilt sich einen Schlag |
| Slip into Shadow | sq_t_fade | Skill | Rare | nein |
| Bleed Out | c3_bleedout | Attack | Epic | nein, teilt sich einen Schlag |
| Combo: Blur of Steel | sq_blur | Attack | Epic | nein, teilt sich einen Schlag |
| Combo: Killing Rhythm | killingrhythm | Skill | Epic | nein |
| Contract Kill | contractkill | Attack | Epic | nein, teilt sich einen Schlag |
| Death Sentence | deathsentence | Skill | Epic | nein |
| Endless Edge | sq_endless | Power | Epic | nein |
| Executioner's Finale | execfinale | Attack | Epic | nein, teilt sich einen Schlag |
| Open Season | c3_openseason | Power | Epic | nein |
| Rhythmic Strike | rhythmicstrike | Attack | Epic | nein, teilt sich einen Schlag |
| Same Cut, Faster | sq_again | Skill | Epic | nein |
| Shadow Clone | shadowclone | Attack | Epic | ja |
| Silent Night | silentnight | Skill | Epic | nein |
| Veil of Night | veilnight | Block | Epic | nein |
| Assassinate | assassinate | Attack | Legendary | nein, teilt sich einen Schlag |
| Combo: Two-Blade Verdict | sq_crosscut | Attack | Legendary | nein, teilt sich einen Schlag |
| Dance of Death | danceofdeath | Skill | Legendary | nein |
| Death Waltz | deathwaltz | Attack | Legendary | nein, teilt sich einen Schlag |
| Final Execution | finalexec | Attack | Legendary | nein, teilt sich einen Schlag |
| Flawless Sequence | sq_perfect | Power | Legendary | nein |
| Headsman's Verdict | ex_headsman | Attack | Legendary | ja |
| Killing Thrust | sq_t_thrust | Attack | Legendary | nein, teilt sich einen Schlag |
| Phantom Reaper | phantomreaper | Attack | Legendary | nein, teilt sich einen Schlag |
| The Final Cut | sq_final | Attack | Legendary | ja |
| Thousand Cuts | thousandcuts | Attack | Legendary | nein |

### Plaguedoctor (deathbringer)

| Karte | Schlüssel | Typ | Seltenheit | eigene Animation |
|---|---|---|---|---|
| Antidote | antidote | Skill | Common | nein |
| Contaminated Blood | contamblood | Skill | Common | nein |
| Incubate | db2_incubate | Skill | Common | nein |
| Plague Bite | db2_plaguebite | Attack | Common | nein, teilt sich einen Schlag |
| Pox Cloak | db2_poxcloak | Block | Common | nein |
| Spreading Infection | spreadinfect | Skill | Common | nein |
| Tainted Needle | taintneedle | Attack | Common | nein, teilt sich einen Schlag |
| Toxic Cut | toxiccut | Attack | Common | nein, teilt sich einen Schlag |
| Toxic Mist | toxicmist | Skill | Common | nein |
| Venom Fang | venomfang | Attack | Common | nein, teilt sich einen Schlag |
| Venomous Preparation | venomprep | Skill | Common | nein |
| Blight | blight | Skill | Uncommon | nein |
| Caustic Blade | causticblade | Attack | Uncommon | nein, teilt sich einen Schlag |
| Corrode | corrode | Attack | Uncommon | nein |
| Fester | fester | Attack | Uncommon | nein |
| Fever Spike | db2_feverspike | Skill | Uncommon | nein |
| Fevered Tithe | sf_g_feveredtithe | Skill | Uncommon | nein |
| Flea Swarm | db2_fleaswarm | Skill | Uncommon | nein |
| Infected Lancet | db2_lancet | Attack | Uncommon | nein, teilt sich einen Schlag |
| Miasma Mantle | sf_g_miasmamantle | Block | Uncommon | nein |
| Plague Rat | plaguerat | Skill | Uncommon | nein |
| Sealed Veins | c3_sealedveins | Skill | Uncommon | nein |
| Tainted Edge | db3_taintedge | Skill | Uncommon | nein |
| Toxic Amplifier | toxicamp | Skill | Uncommon | nein |
| Venom Carapace | venomcarapace | Block | Uncommon | nein |
| Venom Sacrifice | venomsac | Skill | Uncommon | nein |
| Venom Tolerance | venomtol | Power | Uncommon | nein |
| Blood Catalyst | bloodcatalyst | Skill | Rare | nein |
| Fever Break | db2_feverbreak | Skill | Rare | nein |
| Grave Gas | gravegas | Skill | Rare | nein |
| Necrotic Touch | necrotouch | Attack | Rare | nein, teilt sich einen Schlag |
| Patient Zero | db2_patientzero | Skill | Rare | nein |
| Pestilence | pestilence | Attack | Rare | nein |
| Plague Pit | db3_plaguepit | Skill | Rare | nein |
| Poison Extraction | poisonextract | Skill | Rare | nein |
| Rot Ward | rotward | Block | Rare | nein |
| Septic Bloom | db2_septic | Skill | Rare | nein |
| Toxic Burst | toxicburst | Skill | Rare | nein |
| Black Death | blackdeath | Skill | Epic | nein |
| Carrion Swarm | carrionswarm | Attack | Epic | nein |
| Corpse Spores | db3_corpsespores | Attack | Epic | nein |
| Death's Door | deathsdoor | Skill | Epic | nein |
| Epidemic | db2_epidemic | Skill | Epic | nein |
| Fever Pitch | db2_feverpitch | Power | Epic | nein |
| Lance the Boil | db2_lancetheboil | Attack | Epic | ja |
| Miasma Shroud | miasmashroud | Block | Epic | nein |
| Plague Engine | plagueengine | Power | Epic | nein |
| Self-Inflicted Mutation | selfmutation | Power | Epic | nein |
| Toxic Eruption | toxiceruption | Skill | Epic | nein |
| Venom Lord | venomlord | Power | Epic | nein |
| Endless Plague | db2_endless | Power | Legendary | nein |
| Heart of Venom | heartvenom | Power | Legendary | nein |
| Herald of Pestilence | db2_herald | Power | Legendary | nein |
| Hollow Death | hollowdeath | Attack | Legendary | ja |
| Pandemic | pandemic | Skill | Legendary | nein |
| Plague Bell | db2_plaguebell | Skill | Legendary | nein |
| Plague of Ages | plagueofages | Skill | Legendary | nein |
| Plaguelord's Touch | plaguetouch | Skill | Legendary | nein |
| Wasting Sickness | db3_wasting | Power | Legendary | nein |

### Thief (thief)

| Karte | Schlüssel | Typ | Seltenheit | eigene Animation |
|---|---|---|---|---|
| Coin Toss | cointoss | Skill | Common | nein |
| Distraction | distraction | Skill | Common | nein |
| Duck and Roll | duckroll | Block | Common | nein |
| Gilded Jab | tcheapshot | Attack | Common | nein |
| Knucklebones | th2_knucklebones | Attack | Common | nein |
| Light Fingers | lightfingers | Skill | Common | nein |
| Lucky Dodge | th2_luckydodge | Block | Common | nein |
| Pickpocket | pickpocket | Attack | Common | nein |
| Quick Trade | quicktrade | Skill | Common | nein |
| Rabbit's Foot | th2_rabbitsfoot | Skill | Common | nein |
| Stolen Pouch | stolenpouch | Skill | Common | nein |
| Tripwire | c3_tripwire | Skill | Common | nein |
| Cutpurse | cutpurse | Attack | Uncommon | nein |
| Gilded Edge | sf_gift_th_off | Skill | Uncommon | nein |
| Gold Sack Swing | goldsack | Attack | Uncommon | ja |
| Greedy Strike | greedystrike | Attack | Uncommon | nein |
| Hot Hand | th2_hothand | Attack | Uncommon | nein |
| Let It Ride | th2_letitride | Attack | Uncommon | nein |
| Loaded Dice | loadeddice | Skill | Uncommon | nein |
| Lucky Buckler | sf_gift_th_def | Block | Uncommon | nein |
| Mug | mug | Attack | Uncommon | nein |
| Shadow Investment | shadowinvest | Skill | Uncommon | nein |
| Side Bet | th2_sidebet | Skill | Uncommon | nein |
| Smokescreen Escape | smokeescape | Skill | Uncommon | nein |
| Snare Purse | c3_snarepurse | Skill | Uncommon | nein |
| Sticky Fingers | c3_stickyfingers | Skill | Uncommon | nein |
| Dead Man's Treasure | deadmanstreasure | Skill | Rare | nein |
| Dirty Money | dirtymoney | Attack | Rare | nein |
| Fence the Goods | fence | Skill | Rare | nein |
| Golden Dagger | goldendagger | Attack | Rare | nein, teilt sich einen Schlag |
| Golden Opportunity | goldenopp | Skill | Rare | nein |
| Payday | thiefpayday | Skill | Rare | nein |
| Snake Eyes | th2_snakeeyes | Attack | Rare | nein |
| Sore Loser | th2_soreloser | Power | Rare | nein |
| Spring Blade | c3_springblade | Skill | Rare | nein |
| Vault Door | vault | Block | Rare | nein |
| Weighted Die | th2_weighteddie | Skill | Rare | nein |
| All In | th2_allin | Skill | Epic | nein |
| Black Market Deal | blackmarket | Skill | Epic | nein |
| Decoy Chest | c3_decoychest | Skill | Epic | nein |
| Fat Purse | fatpurse | Power | Epic | nein |
| Gem Dealer | gemdealer | Skill | Epic | nein |
| Grand Larceny | larceny | Attack | Epic | nein |
| Grand Theft | c3_grandtheft | Skill | Epic | nein |
| High Roller | highroller | Skill | Epic | nein |
| Hot Dice | th2_hotdice | Power | Epic | nein |
| Midas Touch | midas | Attack | Epic | nein, teilt sich einen Schlag |
| Riches to Power | richespower | Power | Epic | nein |
| Scatter the Dice | th2_scatterdice | Attack | Epic | ja |
| Break the Bank | th2_breakbank | Attack | Legendary | nein, teilt sich einen Schlag |
| Golden Contract | goldencontract | Skill | Legendary | nein |
| House of Traps | c3_houseoftraps | Skill | Legendary | nein |
| King's Ransom | kingsransom | Attack | Legendary | nein |
| Lady Luck | th2_ladyluck | Power | Legendary | nein |
| Millionaire's Gambit | millionaire | Attack | Legendary | nein, teilt sich einen Schlag |
| Shared Fortune | th2_sharedfortune | Power | Legendary | nein |
| The Golden Empire | goldenempire | Power | Legendary | nein |
| The King's Vault | kingsvault | Skill | Legendary | nein |

### Gemeinsame Karten Brawler (brawler)

| Karte | Schlüssel | Typ | Seltenheit | eigene Animation |
|---|---|---|---|---|
| Chokehold | chokehold | Skill | Common | nein |
| Deep Breath | deepbreath | Skill | Common | nein |
| Grit Teeth | grit | Skill | Common | nein |
| Iron Jaw | ironjaw | Skill | Common | nein |
| Planning Ahead | planahead | Skill | Common | nein |
| Provoke | provoke | Skill | Common | nein |
| Sturdy Body | sturdybody | Block | Common | nein |
| Curfew | curfew | Block | Uncommon | nein |
| Fire Escape | fireescape | Block | Uncommon | nein |
| Ice Bath | icebath | Skill | Uncommon | nein |
| Bring It | bringit | Skill | Rare | nein |
| Chokeslam | chokeslam | Skill | Rare | nein |
| Push Back | pushback | Skill | Rare | nein |
| Safety Net | safetynet | Power | Rare | nein |
| Come At Me | comeatme | Power | Epic | nein |
| Get Up | getup | Skill | Epic | nein |
| Immovable | immovable | Skill | Epic | nein |
| Unbreakable Will | unbreakable | Skill | Legendary | nein |

### Drunk Kung Fu Master (drunkmaster)

| Karte | Schlüssel | Typ | Seltenheit | eigene Animation |
|---|---|---|---|---|
| Chaser | chaser | Skill | Common | nein |
| Drunken Fist | drunkenfist | Attack | Common | nein |
| Firewater Rinse | dmx_rinse | Attack | Common | nein, teilt sich einen Schlag |
| Fume Jab | dmx_jab | Attack | Common | nein |
| Hiccup Burst | hiccupburst | Attack | Common | nein |
| I Thrive in Sadness | dmthrive | Skill | Common | nein |
| Oopsie Doopsie | dmoopsie | Attack | Common | ja |
| Sobering Slap | dmx_sober | Attack | Common | ja |
| Bottle Smash | bottlesmash | Attack | Uncommon | ja |
| Ehh, He Touched Me | dmtouched | Power | Uncommon | nein |
| Fever Sweat | dmx_fever | Attack | Uncommon | nein |
| Firewater Flask | sf_gift_dm_off | Attack | Uncommon | nein, teilt sich einen Schlag |
| Fume Lure | dmx_lure | Skill | Uncommon | nein |
| Hit Back | dmhitback | Skill | Uncommon | nein |
| Liquor Breath | firebreath | Attack | Uncommon | nein, teilt sich einen Schlag |
| Morning Draught | sf_gift_dm_def | Attack | Uncommon | nein |
| Prickly Drunk | dmx_prickly | Power | Uncommon | nein |
| Swig | swig | Skill | Uncommon | nein |
| Toxic Drink | dmtoxic | Skill | Uncommon | nein |
| You Wanna Fight? | dmwannafight | Attack | Uncommon | nein |
| Drunken Thief | dmthief | Power | Rare | nein |
| Hiccup Combo | hiccup | Attack | Rare | nein |
| Jug Toss | jugtoss | Attack | Rare | ja |
| Lean Back | leanback | Skill | Rare | nein |
| Pour One Out | dmx_pour | Skill | Rare | nein |
| Rice Wine Spray | winespray | Attack | Rare | ja |
| Stale Breath | dmx_stale | Skill | Rare | nein |
| The Next Morning | dmnextmorning | Attack | Rare | nein |
| Tipsy Insight | dmx_insight | Power | Rare | nein |
| Afterparty Strike | dmafterstrike | Attack | Epic | nein |
| Bottomless Gourd | bottomless | Power | Epic | nein |
| Distill the Venom | dmx_distill | Skill | Epic | nein |
| Drunken Haze | dmx_haze | Skill | Epic | nein |
| Dual Edged Bottle | dmdual | Attack | Epic | ja |
| Leeching Fumes | dmx_leech | Power | Epic | nein |
| Rehab | dmrehab | Power | Epic | nein |
| Wobbly Fortress | wobblyfort | Skill | Epic | nein |
| Afterparty | dmafterparty | Skill | Legendary | nein |
| Bottle Cap | dmbottlecap | Attack | Legendary | ja |
| Fallback | dmfallback | Power | Legendary | nein |
| Hangover Breakfast | dmhangover | Attack | Legendary | ja |
| Iron Liver | dmx_liver | Power | Legendary | nein |
| Thousand-Cup Sage | dmx_sage | Attack | Legendary | nein |

### Knockout Champion (knockout)

| Karte | Schlüssel | Typ | Seltenheit | eigene Animation |
|---|---|---|---|---|
| Cover Up | ko_cover | Skill | Common | nein |
| Drop the Guard | dropguard | Skill | Common | nein |
| Flex | flexcard | Skill | Common | nein |
| Hand Wraps | handwraps | Skill | Common | nein |
| Jump Rope | ko_jumprope | Skill | Common | nein |
| Mouthguard | mouthguard | Skill | Common | nein |
| New Boxing-Gloves | ko_gloves | Skill | Common | nein |
| Ring Entrance | ko_entrance | Skill | Common | nein |
| Rope-a-Dope | ko_rope | Skill | Common | nein |
| Again | ko_again | Skill | Uncommon | nein |
| Big Talk | ko_bigtalk | Skill | Uncommon | nein |
| Driven into a Corner | ko_corner | Skill | Uncommon | nein |
| I Am Strong | ko_strong | Skill | Uncommon | nein |
| Preparation | ko_prep | Skill | Uncommon | nein |
| Ringside Roar | sf_gift_ko_off | Skill | Uncommon | nein |
| Showboat | ko_showboat | Skill | Rare | nein |
| Standing Strong | ko_standing | Skill | Uncommon | nein |
| Stare Down | ko_focus | Skill | Uncommon | nein |
| Taped Up | sf_gift_ko_def | Skill | Uncommon | nein |
| Thick Skin | ko_skin | Power | Uncommon | nein |
| Your Mate Too! | ko_mate | Power | Uncommon | nein |
| Battle Tactics | ko_tactics | Skill | Legendary | nein |
| Feint | ko_feint | Skill | Rare | nein |
| Hard Choice | ko_hard | Skill | Rare | nein |
| Hit Me Baby | ko_hitme | Skill | Rare | nein |
| Quick Jab | ko_jab | Skill | Rare | nein |
| Roaring Crowd | ko_crowd | Skill | Rare | nein |
| Tough as Nails | ko_nails | Power | Rare | nein |
| Transfer | ko_transfer | Skill | Rare | nein |
| Turtle Up | ko_turtle | Skill | Rare | nein |
| Double, No Triple | ko_triple | Skill | Epic | nein |
| Down With All of You | ko_down | Power | Epic | nein |
| FURY FURY FURY | ko_fff | Skill | Epic | nein |
| Granite Chin | ko_granite | Power | Epic | nein |
| Muscle Memory | ko_muscle | Power | Epic | nein |
| Overcharge | ko_overcharge | Skill | Epic | nein |
| Second Round | ko_round2 | Skill | Epic | nein |
| Tricked You | ko_tricked | Power | Epic | nein |
| Unleash | ko_unleash | Skill | Epic | nein |
| All Mighty | ko_mighty | Skill | Legendary | nein |
| Come and Get It | ko_comeget | Skill | Legendary | nein |
| Counter Punch | knockout | Attack | Legendary | nein |
| I Knock You Out | ko_knockyou | Skill | Legendary | nein |
| Last Resort | ko_lastresort | Skill | Legendary | nein |
| Megaton Punch | ko_megaton | Skill | Legendary | nein |
| Round One K.O. | ko_round1 | Skill | Legendary | nein |

### Street Fighter at Night (nightfighter)

| Karte | Schlüssel | Typ | Seltenheit | eigene Animation |
|---|---|---|---|---|
| Boxing Strike | boxingstrike | Attack | Common | nein |
| Brass Knuckles | brassknucks | Attack | Common | nein |
| Elbow Flurry | elbowflurry | Attack | Common | nein |
| Grease the Palm | sfg_grease | Skill | Common | nein |
| Loosen the Tie | loosentie | Skill | Common | nein |
| Pocket Sand | pocketsand | Skill | Common | nein |
| Shakedown | sfg_shakedown | Attack | Common | nein, teilt sich einen Schlag |
| Slip Away | slipaway | Block | Common | nein |
| Velvet Rope | sfg_velvet | Block | Common | nein |
| Briefcase Bonk | briefcasebonk | Attack | Uncommon | ja |
| Call Them Out | callout | Skill | Uncommon | nein |
| Collection Day | sfg_collection | Attack | Uncommon | nein, teilt sich einen Schlag |
| Generous Tip | sfg_tip | Skill | Uncommon | nein |
| Hush Money | sfg_hush | Block | Uncommon | nein |
| Settle Out of Court | sfg_settle | Skill | Uncommon | ja |
| Nice Suit! | nicesuit | Power | Uncommon | nein |
| On the House | sf_gift_sn_def | Block | Uncommon | nein |
| Rabbit Punches | rabbitpunch | Attack | Uncommon | nein, teilt sich einen Schlag |
| Sucker Punch | suckerpunch | Attack | Uncommon | nein, teilt sich einen Schlag |
| Too Hard to Hit | toohard | Skill | Uncommon | nein |
| Unpaid Tab | sf_gift_sn_off | Skill | Uncommon | nein |
| You Are Paying My Provision | provision | Skill | Uncommon | nein |
| Alley Ambush | alleyambush | Attack | Rare | nein, teilt sich einen Schlag |
| Black Ledger | blackledger | Skill | Rare | nein |
| Daypay | payday | Attack | Rare | nein, teilt sich einen Schlag |
| Hired Muscle | sfg_hired | Skill | Rare | nein |
| I See You All | iseeyou | Skill | Rare | nein |
| Last Call | lastcall | Attack | Rare | nein |
| Next Time | nexttime | Skill | Rare | nein |
| On the Take | sfg_take | Power | Rare | nein |
| Paid Off the Ref | sfg_paidref | Skill | Rare | nein |
| Breach of Contract | sfg_breach | Skill | Rare | ja |
| Briefcase Swing | briefcaseswing | Attack | Epic | ja |
| Compound Interest | interest | Skill | Epic | nein |
| Everyone Has a Price | sfg_price | Skill | Epic | nein |
| Last Warning | lastwarning | Attack | Epic | nein, teilt sich einen Schlag |
| Make It Rain | sfg_rain | Attack | Epic | ja |
| Overtime | overtime | Attack | Epic | nein |
| Payroll | sfg_payroll | Power | Epic | nein |
| Selling All Savings | sellsavings | Attack | Epic | nein, teilt sich einen Schlag |
| Stock Market Genius | stockgenius | Power | Epic | nein |
| Final Notice | finalnotice | Attack | Legendary | nein, teilt sich einen Schlag |
| Hostile Takeover | sfg_takeover | Attack | Legendary | nein, teilt sich einen Schlag |
| I Got Your Back | gotyourback | Skill | Legendary | nein |
| Kingpin | sfg_kingpin | Power | Legendary | nein |
| Pyramid Scheme | pyramid | Power | Legendary | nein |
| Whole Block's Watching | wholeblock | Attack | Legendary | nein |

### Gemeinsame Karten Eldritch (eldritch)

| Karte | Schlüssel | Typ | Seltenheit | eigene Animation |
|---|---|---|---|---|
| Abyssal Ward | abyssalward | Block | Common | nein |
| Eldritch Bite | eldritchbite | Attack | Common | nein |
| Forbidden Lore | forbiddenlore | Skill | Uncommon | nein |
| Veil of Madness | madnessveil | Block | Rare | nein |

### Cthulhu's Acolyte (acolyte)

| Karte | Schlüssel | Typ | Seltenheit | eigene Animation |
|---|---|---|---|---|
| Corrupted Strike | corruptstrike | Attack | Common | ja |
| Droning Chant | ac2_drone | Attack | Common | nein |
| Festering Thought | ac2_festering | Attack | Common | nein |
| Lucid Terror | lucidterror | Attack | Common | ja |
| Mark of the Deep | deepmark | Power | Common | nein |
| Moment of Clarity | clarity | Skill | Common | nein |
| Muttering Ward | ac2_mutterward | Block | Common | nein |
| Restful Trance | trance | Skill | Common | nein |
| Tentacle Guard | tentacleguard | Block | Common | nein |
| Tentacle Lash | tentaclelash | Attack | Common | ja |
| Whisper of Madness | madwhisper | Skill | Common | nein |
| Black Tide | blacktide | Block | Uncommon | nein |
| Choir of the Forge | sf_g_choirforge | Attack | Uncommon | nein |
| Chorus of the Deep | ac2_chorus | Attack | Uncommon | nein |
| Evil Thoughts | evilthoughts | Skill | Uncommon | nein |
| Hollow Hymn | ac2_hollowhymn | Block | Uncommon | nein |
| Isolation from Thoughts | isolation | Block | Uncommon | nein |
| Lucid Bulwark | sf_g_lucidbulwark | Block | Uncommon | nein |
| Recitation | ac2_recitation | Skill | Uncommon | nein |
| Tentacle Pull | tentaclepull | Attack | Uncommon | ja |
| Tentacle Smash | tentaclesmash | Attack | Uncommon | ja |
| Tentacles of Order | tentaclesorder | Attack | Uncommon | ja |
| Thousand Eyes | thousandeyes | Skill | Uncommon | nein |
| Void Gaze | voidgaze | Skill | Uncommon | nein |
| Abyssal Binding | abyssalbinding | Power | Rare | nein |
| Ceaseless Whisper | ac2_ceaseless | Power | Rare | nein |
| Eldritch Roar | eldritchroar | Attack | Rare | ja |
| Flesh of the Forgotten | fleshforgotten | Skill | Rare | nein |
| It Waits Beneath | ac2_waits | Attack | Rare | nein |
| Mad Offering | madoffering | Skill | Rare | nein |
| Piercing Tentacle | piercingtentacle | Attack | Rare | nein |
| Shriek of Truth | ac2_shriek | Attack | Rare | nein |
| Steadfast | steadfast | Skill | Rare | nein |
| Unbroken Faith | unbrokenfaith | Attack | Rare | ja |
| Anchor of Will | anchorwill | Skill | Epic | nein |
| Eldritch Restraint | eldritchrestraint | Power | Epic | nein |
| Gaze into the Abyss | gazeabyss | Skill | Epic | nein |
| Harbinger of Ruin | harbinger | Attack | Epic | ja |
| Many Mouths | ac2_manymouths | Power | Epic | nein |
| Sanity Hold | sanityhold | Skill | Epic | nein |
| Swallow the Words | ac2_swallow | Attack | Epic | nein |
| The Silence | ac2_silence | Skill | Epic | nein |
| Whispering Void | whisperingvoid | Skill | Epic | nein |
| Whispers of R'lyeh | whispersrlyeh | Attack | Epic | nein |
| Abyssal Devastation | abyssaldevastation | Attack | Legendary | ja |
| Embrace the Void | embracevoid | Power | Legendary | nein |
| Eternal Litany | ac2_litany | Skill | Legendary | nein |
| Fhtagn | ac2_fhtagn | Attack | Legendary | nein |
| Regain Control | regaincontrol | Power | Legendary | nein |
| Seal of the Deep | sealdeep | Attack | Legendary | ja |
| The Choir Assembles | ac2_choir | Power | Legendary | nein |
| The Forbidden One | forbiddenone | Power | Legendary | nein |

### Cthulhu's Dreamweaver (dreamweaver)

| Karte | Schlüssel | Typ | Seltenheit | eigene Animation |
|---|---|---|---|---|
| Afterimage | dw2_afterimage | Attack | Common | nein, teilt sich einen Schlag |
| Dream Seed | dreamseed | Skill | Common | nein |
| Déjà Vu | dw2_dejavu | Skill | Common | nein |
| Hazy Shelter | dw2_hazyshelter | Block | Common | nein |
| Lullaby | lullaby | Skill | Common | nein |
| Night Whisper | nightwhisper | Skill | Common | nein |
| Pillow Fort | pillowfort | Block | Common | nein |
| Reality Is Bleeding | realitybleeds | Attack | Common | nein, teilt sich einen Schlag |
| Sleepwalk | sleepwalk | Attack | Common | nein, teilt sich einen Schlag |
| Sweet Dreams | c3_sweetdreams | Skill | Common | nein |
| Whispers in the Dark | whispers | Attack | Common | nein |
| Bleeding Dream | bleeddream | Attack | Uncommon | nein, teilt sich einen Schlag |
| Daydream | c3_daydream | Skill | Uncommon | nein |
| Dream Shard | dreamshard | Attack | Uncommon | nein |
| Dreamquilt | sf_gift_dw_def | Block | Uncommon | nein |
| Echo Strike | echostrike | Attack | Uncommon | nein, teilt sich einen Schlag |
| Fade Out | fadeout | Skill | Uncommon | nein |
| Lucid Dream | luciddream | Skill | Uncommon | nein |
| Lucid Strike | dw2_lucidstrike | Attack | Uncommon | nein |
| Nightmare Lance | sf_gift_dw_off | Attack | Uncommon | nein |
| Phantom Blades | dw2_phantomblades | Attack | Uncommon | nein, teilt sich einen Schlag |
| Premonition | premonition | Skill | Uncommon | nein |
| Remember This | dw2_rememberthis | Skill | Uncommon | nein |
| Restful Sleep | restfulsleep | Skill | Uncommon | nein |
| Sleepless Echo | sleeplessecho | Attack | Uncommon | nein, teilt sich einen Schlag |
| Deep Slumber | deepslumber | Skill | Rare | nein |
| Dream Snare | dreamsnare | Skill | Rare | nein |
| Dream Ward | dreamward | Block | Rare | nein |
| Dream Within a Dream | dw2_dreamwithin | Power | Rare | nein |
| Dreamcatcher | c3_dreamcatcher | Power | Rare | nein |
| False Awakening | falseawakening | Attack | Rare | nein, teilt sich einen Schlag |
| Lucid Nightmare | lucidnightmare | Attack | Rare | nein |
| Night Terror | nightterror | Attack | Rare | nein, teilt sich einen Schlag |
| Recurring Nightmare | dw2_recurring | Attack | Rare | nein, teilt sich einen Schlag |
| Rude Awakening | dw2_rudeawakening | Attack | Rare | nein, teilt sich einen Schlag |
| Shared Slumber | sharedslumber | Skill | Rare | nein |
| Shared Vision | c3_sharedvision | Skill | Rare | nein |
| Somnambulist | somnambulist | Attack | Rare | nein, teilt sich einen Schlag |
| Between Two Worlds | betweenworlds | Skill | Epic | nein |
| Collective Unconscious | unconscious | Skill | Epic | nein |
| Devour Dreams | devourdreams | Skill | Epic | nein |
| Dream Eater | dreameater | Power | Epic | nein |
| Echoing Assault | echoingassault | Attack | Epic | nein |
| Endless Dream | endlessdream | Skill | Epic | nein |
| Guardian of Sleep | c3_guardsleep | Skill | Epic | nein |
| Lucid Dreamer | dw2_luciddreamer | Power | Epic | nein |
| Night Hag | nighthag | Attack | Epic | ja |
| Nightmare Loop | dw2_nightmareloop | Attack | Epic | nein, teilt sich einen Schlag |
| Relive the Moment | dw2_relive | Skill | Epic | nein |
| Sleep Paralysis | sleepparalysis | Skill | Epic | nein |
| Thousandfold Echo | thousandecho | Attack | Epic | nein, teilt sich einen Schlag |
| A Thousand Sleeping Eyes | sleepingeyes | Power | Legendary | nein |
| Awakened Mind | dw2_awakenedmind | Skill | Legendary | nein |
| Dreamers' Pact | dw2_dreamerspact | Skill | Legendary | nein |
| Dreams of the Sleeper | sleeperdreams | Skill | Legendary | nein |
| Lord of Dreams | dreamlord | Skill | Legendary | nein |
| Lucidity's Last Gift | lucidgift | Skill | Legendary | nein |
| The Dreamer Must Die | dreamermustdie | Attack | Legendary | ja |
| The Hour of Awakening | hourawakening | Power | Legendary | nein |
| Waking Nightmare | wakingnight | Attack | Legendary | nein, teilt sich einen Schlag |

### Cthulhu's Tidecaller (tidecaller)

| Karte | Schlüssel | Typ | Seltenheit | eigene Animation |
|---|---|---|---|---|
| Abyssal Healer | summonhealer | Skill | Common | nein |
| Brine Shield | brineshield | Block | Common | nein |
| Call from Below | callfrombelow | Skill | Common | nein |
| Drowned Spawn | summonspawn | Skill | Common | nein |
| Feed the Beast | feedbeast | Skill | Common | nein |
| Fling | fling | Attack | Common | nein |
| Ink Cloud | inkcloud | Skill | Common | nein |
| Sacrificial Offering | offering | Skill | Common | nein |
| Tentacle Wall | tentaclewall | Block | Common | nein |
| Undertow | undertow | Attack | Common | ja |
| Abyssal Assassin | summonassassin | Skill | Uncommon | nein |
| Abyssal Fusion | abyssfusion | Skill | Uncommon | nein |
| Abyssal Guardian | summonguardian | Skill | Uncommon | nein |
| Call of the Abyss | callabyss | Skill | Uncommon | nein |
| Call the Specialists | callspecialists | Skill | Uncommon | nein |
| Command: Devour | cmddevour | Skill | Uncommon | nein |
| Feeding Frenzy | feedfrenzy | Skill | Uncommon | nein |
| Kelp Bulwark | sf_gift_tc_def | Block | Uncommon | nein |
| Riptide | riptide | Attack | Uncommon | ja |
| Spawn Brood | spawnbrood | Skill | Uncommon | nein |
| Thick Hide | c3_thickhide | Skill | Uncommon | nein |
| Tidal Hatchling | sf_gift_tc_off | Skill | Uncommon | nein |
| Tribute of the Deep | deeptribute | Skill | Uncommon | nein |
| Abyssal Exploder | summonexploder | Skill | Rare | nein |
| Abyssal Instincts | abyssinstinct | Power | Rare | nein |
| Abyssal Sacrifice | abyssacrifice | Skill | Rare | nein |
| Apex Predator | c3_apex | Power | Rare | nein |
| Blood in the Water | bloodwater | Skill | Rare | nein |
| Command: Crush | cmdcrush | Skill | Rare | nein |
| Deep Current | deepcurrent | Block | Rare | nein |
| Last Offering | lastoffering | Skill | Rare | nein |
| Leviathan | summonleviathan | Skill | Rare | nein |
| Tidal Offering | tidaloffering | Skill | Rare | nein |
| Tidal Surge | tidalsurge | Attack | Rare | ja |
| Abyssal Commander | abysscommander | Power | Epic | nein |
| Abyssal Mutation | abyssmutation | Power | Epic | nein |
| Abyssal Pact | abyssalpact | Skill | Epic | nein |
| Brood Mother | broodmother | Skill | Epic | nein |
| Call the Endless Brood | endlessbrood | Skill | Epic | nein |
| Consume the Brood | c3_consumebrood | Skill | Epic | nein |
| Hive Fusion | hivefusion | Skill | Epic | nein |
| Maelstrom | maelstrom | Attack | Epic | ja |
| Mass Fling | massfling | Attack | Epic | nein |
| Pressure Wave | pressurewave | Attack | Epic | ja |
| The Awakening | awakening | Power | Epic | nein |
| Ancient Command | ancientcommand | Skill | Legendary | nein |
| Commander of the Sea | seacommander | Skill | Legendary | nein |
| Heart of the Abyss | heartabyss | Power | Legendary | nein |
| The Sleeping One | summonsleeper | Skill | Legendary | nein |
| Tsunami | tsunami | Attack | Legendary | ja |

### Gemeinsame Karten Knight (knight)

| Karte | Schlüssel | Typ | Seltenheit | eigene Animation |
|---|---|---|---|---|
| Battle Rhythm | battlerhythm | Skill | Common | ja |
| Brace Yourself | braceyourself | Block | Common | ja |
| Heavy Strike | heavystrike | Attack | Common | ja |
| Mirror Strike | om_mirrorstrike | Attack | Common | ja |
| Second Wind | wsecondwind | Skill | Common | ja |
| Adrenaline Rush | wadrenaline | Skill | Uncommon | ja |
| Cleaving Blow | cleavingblow | Attack | Uncommon | ja |
| Unyielding Stance | unyielding | Block | Uncommon | ja |
| Finishing Blow | wexecute | Attack | Rare | ja |
| Indomitable | indomitable | Block | Rare | ja |

### Barbarian (barbarian)

| Karte | Schlüssel | Typ | Seltenheit | eigene Animation |
|---|---|---|---|---|
| Axe Cleave | axecleave | Attack | Common | nein |
| Blood Feast | bloodfeast | Skill | Common | nein |
| Blood Rush | bloodrush | Skill | Common | nein |
| Bloodied Advance | bloodiedadv | Attack | Common | nein, teilt sich einen Schlag |
| Bloodletting | bloodletting | Skill | Common | nein |
| Deep Wound | deepwound | Attack | Common | nein |
| Open Veins | bb_openveins | Skill | Common | nein |
| Reckless Swing | recklessswing | Attack | Common | nein |
| Savage Roar | savageroar | Skill | Common | nein |
| Thunderous Bellow | wc_bellow | Skill | Common | nein |
| War Cry | bwarcry | Skill | Common | nein |
| Wild Charge | wildcharge | Attack | Common | nein, teilt sich einen Schlag |
| Berserker's Charge | berserkcharge | Attack | Uncommon | nein, teilt sich einen Schlag |
| Blood Pact | bbloodpact | Skill | Uncommon | nein |
| Blood Recovery | bloodrecovery | Skill | Uncommon | nein |
| Blood for Blood | bloodforblood | Skill | Uncommon | nein |
| Bloodforged Fury | sf_gift_bb_off | Skill | Uncommon | nein |
| Bloodforged Resolve | sf_gift_bb_def | Skill | Uncommon | nein |
| Bloodletter | bloodletter | Attack | Uncommon | nein |
| Bone Crusher | bonecrusher | Attack | Uncommon | nein |
| Brutal Drag | brutaldrag | Attack | Uncommon | nein, teilt sich einen Schlag |
| Echoing Cleave | wc_echocleave | Attack | Uncommon | nein, teilt sich einen Schlag |
| Intimidating Presence | intimidating | Skill | Uncommon | nein |
| Last Stand | blaststand | Skill | Uncommon | nein |
| Rally the Warband | wc_rally | Skill | Uncommon | nein |
| Scent of Blood | c3_scentblood | Power | Uncommon | nein |
| Unrelenting Rage | unrelenting | Power | Uncommon | nein |
| Blood Howl | wc_howl | Skill | Rare | nein |
| Blood Rage | bloodrage | Power | Rare | nein |
| Blood Tide | bb_bloodtide | Power | Rare | nein |
| Blood Transfusion | transfusion | Skill | Rare | nein |
| Blood-Crazed Charge | crazedcharge | Attack | Rare | nein, teilt sich einen Schlag |
| Bloodlust | bbloodlust | Skill | Rare | nein |
| Carnage | carnage | Attack | Rare | nein |
| Executioner's Axe | execaxe | Attack | Rare | nein |
| Fearless | fearless | Skill | Rare | nein |
| Rampage | brampage | Attack | Rare | nein |
| Rising Chorus | wc_chorus | Skill | Rare | nein |
| Ruinous Cleave | ruinouscleave | Attack | Rare | nein, teilt sich einen Schlag |
| Sanguine Cleave | bb_sanguine | Attack | Rare | nein, teilt sich einen Schlag |
| Tear Open | c3_tearopen | Attack | Rare | nein |
| Unstoppable | bunstoppable | Power | Rare | nein |
| Berserker's Heart | berserkheart | Power | Epic | nein |
| Blood Reaper | bloodreaper | Attack | Epic | nein, teilt sich einen Schlag |
| Blood Reservoir | reservoir | Skill | Epic | nein |
| Blood-Soaked Frenzy | soakedfrenzy | Power | Epic | nein |
| Bloodstorm | bloodstorm | Attack | Epic | nein |
| Butcher's March | butchermarch | Attack | Epic | nein |
| Call of the Clans | wc_clans | Skill | Epic | nein |
| Endless Fury | endlessfury | Power | Epic | nein |
| Ironless Berserker | ironless | Power | Epic | nein |
| Mountain Splitter | mountainsplit | Attack | Epic | nein |
| Reclaim the Blood | reclaimblood | Skill | Epic | nein |
| Rupture | rupture | Attack | Epic | nein |
| Unquenchable Blood | unquenchable | Power | Epic | nein |
| Warlord's Rhythm | wc_rhythm | Power | Epic | nein |
| Warpath | warpath | Skill | Epic | nein |
| Apocalypse | apocalypse | Attack | Legendary | nein |
| Avatar of Rage | avatarrage | Power | Legendary | nein |
| Blood Apocalypse | bloodapoc | Attack | Legendary | nein, teilt sich einen Schlag |
| Feast of Blood | feastofblood | Skill | Legendary | nein |
| Roar That Shakes the Mountain | wc_mountain | Skill | Legendary | nein |
| The Last Drop | lastdrop | Power | Legendary | nein |
| Thousand-Throat Echo | wc_thousand | Skill | Legendary | nein |
| Unbound Berserker | unbound | Power | Legendary | nein |
| Worldbreaker | worldbreaker | Attack | Legendary | nein |

### Gladiator (gladiator)

| Karte | Schlüssel | Typ | Seltenheit | eigene Animation |
|---|---|---|---|---|
| Arena Guard | garenaguard | Block | Common | nein |
| Arena Veteran | gveteran | Power | Common | nein |
| Challenge the Crowd | gchallcrowd | Skill | Common | nein |
| Counterattack | gcounterattack | Attack | Common | nein |
| Crowd Favorite | gcrowdfav | Skill | Common | nein |
| Crowd Pleaser | c3_crowdpleaser | Attack | Common | nein |
| Defensive Stance | gdefstance | Block | Common | nein |
| Finishing Move | gfinishing | Attack | Common | nein, teilt sich einen Schlag |
| Lunge | c3_lunge | Attack | Common | nein |
| Shield Slam | gshieldbash | Attack | Common | nein, teilt sich einen Schlag |
| Shield Up | gshieldup | Block | Common | nein |
| Throw the Gauntlet | c3_gauntlet | Skill | Common | nein |
| Trident Jab | gquickjab | Attack | Common | nein |
| Arena Bloodshed | gbloodshed | Attack | Uncommon | nein |
| Combat Momentum | gcombatmom | Skill | Uncommon | nein |
| Crowd's Verdict | sf_gift_gl_off | Attack | Uncommon | nein, teilt sich einen Schlag |
| Duelist's Rhythm | gduelist | Skill | Uncommon | nein |
| False Opening | c3_feint | Block | Uncommon | nein |
| Gilded Scutum | sf_gift_gl_def | Block | Uncommon | nein |
| Gladiator's Challenge | gglchallenge | Skill | Uncommon | nein |
| Momentum Breaker | gmombreaker | Attack | Uncommon | nein |
| Press the Advantage | c3_press | Attack | Uncommon | nein |
| Prize Fighter | c3_prizefighter | Power | Uncommon | nein |
| Punishing Blow | gpunishing | Attack | Uncommon | nein |
| Riposte | griposte | Attack | Uncommon | nein |
| Sandstorm Tactics | gsandstorm | Block | Uncommon | nein |
| Shieldstrike | gshieldstrike | Attack | Uncommon | nein, teilt sich einen Schlag |
| Tactical Opening | gtactical | Skill | Uncommon | nein |
| Unshaken | gunshaken | Block | Uncommon | nein |
| Arena Dominance | garenadom | Skill | Rare | nein |
| Battle Adaptation | gadapt | Skill | Rare | nein |
| Bloodied Champion | gbloodchamp | Attack | Rare | nein, teilt sich einen Schlag |
| Champion's Strike | gchampstrike | Attack | Rare | nein, teilt sich einen Schlag |
| Crushing Counter | gcrushcounter | Attack | Rare | nein |
| Gladiator's Endurance | gendurance | Power | Rare | nein |
| Iron Gladiator | gironglad | Power | Rare | nein |
| Perfect Defense | gperfectdef | Block | Rare | nein |
| Shield Explosion | gshieldexpl | Attack | Rare | nein, teilt sich einen Schlag |
| Single Combat | c3_single | Skill | Rare | nein |
| Sponsor's Favor | c3_sponsor | Skill | Rare | nein |
| Testudo | gtestudo | Block | Rare | nein |
| To the Death | c3_todeath | Power | Rare | nein |
| Arena Execution | garenaexec | Attack | Epic | nein, teilt sich einen Schlag |
| Colosseum Champion | gcolosseum | Power | Epic | nein |
| Counterhit | gcounterhit | Power | Epic | nein |
| Coup de Grâce | c3_coup | Attack | Epic | nein, teilt sich einen Schlag |
| Crowd's Roar | gcrowdroar | Block | Epic | nein |
| Endless Duel | gendlessduel | Attack | Epic | nein |
| Grand Counter | ggrandcounter | Attack | Epic | nein |
| Master of Combat | gmaster | Power | Epic | nein |
| Shieldstrike Barrage | gbarrage | Attack | Epic | ja |
| Thumbs Down | c3_thumbs | Skill | Epic | nein |
| Unbreakable Champion | gunbchamp | Power | Epic | nein |
| Aegis Cataclysm | gaegiscata | Attack | Legendary | ja |
| Final Showdown | gshowdown | Attack | Legendary | nein, teilt sich einen Schlag |
| King of the Arena | gking | Power | Legendary | nein |
| Sudden Death | c3_sudden | Skill | Legendary | nein |
| The People's Champion | gpeople | Block | Legendary | nein |
| Titan's Shieldstrike | gtitanstrike | Attack | Legendary | nein, teilt sich einen Schlag |
| Unbreachable | gunbreach | Power | Legendary | nein |
| Undefeated | c3_undefeated | Power | Legendary | nein |

### Thornwarden (templar)

2. Durchgang, abgenommen (mind. 4,7): Battle Rhythm, Cleaving Blow, Divine Reckoning, Adrenaline Rush, Second Wind.

| Karte | Schlüssel | Typ | Seltenheit | eigene Animation |
|---|---|---|---|---|
| Blessed Armor | blessedarmor | Block | Common | ja |
| Holy Strike | pholystrike | Attack | Common | ja |
| Lay on Hands | playonhands | Skill | Common | ja |
| Mending Bulwark | c3_mendbulwark | Skill | Common | ja |
| Protect the Weak | protectweak | Block | Common | ja |
| Retribution | retribution | Skill | Common | ja |
| Shield Bash | shieldbash | Attack | Common | ja |
| Shield of Faith | shieldfaith | Block | Common | ja |
| Smite | smite | Attack | Common | ja |
| Taunting Presence | tauntpresence | Skill | Common | ja |
| Vow of Protection | vowprotect | Skill | Common | ja |
| Consecrated Ground | consecground | Block | Uncommon | ja |
| Divine Shield | pdivineshield | Skill | Uncommon | ja |
| Enduring Thorns | enduringthorns | Power | Uncommon | ja |
| Exorcism | exorcism | Attack | Uncommon | ja |
| Holy Chains | holychains | Skill | Uncommon | ja |
| Holy Recovery | holyrecovery | Skill | Uncommon | ja |
| Iron Shelter | sf_gift_tw_def | Block | Uncommon | ja |
| Living Iron | sf_gift_tw_off | Skill | Uncommon | ja |
| Retributive Aura | retribaura | Power | Uncommon | ja |
| Sanctified Shield | c3_sanctshield | Block | Uncommon | ja |
| Shield of the Faithful | shieldfaithful | Block | Uncommon | ja |
| Spiked Fortress | spikedfortress | Block | Uncommon | ja |
| Divine Protection | divineprotect | Block | Rare | ja |
| Fortress of Faith | fortressfaith | Block | Rare | ja |
| Guardian's Oath | guardianoath | Power | Rare | ja |
| Holy Reversal | holyreversal | Attack | Rare | ja |
| Judgment of the Divine | judgmentdivine | Attack | Rare | ja |
| Radiant Exorcism | radiantexorc | Attack | Rare | ja |
| Sacred Vow | sacredvow | Skill | Rare | ja |
| Shield of Mercy | c3_shieldmercy | Skill | Rare | ja |
| Thorned Halo | thornedhalo | Power | Rare | ja |
| Aegis of the Crusader | aegiscrusader | Block | Epic | ja |
| Divine Bastion | divinebastion | Power | Epic | ja |
| Heaven's Wrath | pheavenwrath | Attack | Epic | ja |
| Last Bastion | lastbastion | Skill | Epic | ja |
| Sacred Sanctuary | sacredsanct | Skill | Epic | ja |
| Thorns of Judgment | thornsjudg | Attack | Epic | ja |
| Unbreakable Faith | unbreakfaith | Power | Epic | ja |
| Avatar of the Guardian | avatarguard | Power | Legendary | ja |
| Celestial Fortress | celestialfort | Power | Legendary | ja |
| Divine Reckoning | divinereckon | Attack | Legendary | ja |
| Hand of the Divine | handdivine | Block | Legendary | ja |
| Retribution Incarnate | retribincarn | Power | Legendary | ja |

### Gemeinsame Karten Mage (mage)

| Karte | Schlüssel | Typ | Seltenheit | eigene Animation |
|---|---|---|---|---|
| Arcane Focus | arcanefocus | Skill | Common | nein |
| Arcane Pulse | arcanepulse | Attack | Common | nein |
| Mana Barrier | manabarrier | Block | Common | nein |
| Spell Recall | spellrecall | Skill | Common | nein |
| Arcane Explosion | arcaneexplosion | Attack | Uncommon | nein |
| Mana Flow | manaflow | Skill | Uncommon | nein |
| Mystic Protection | mysticprot | Block | Uncommon | nein |
| Arcane Overload | arcaneoverload | Skill | Rare | nein |
| Spell Mastery | spellmastery | Skill | Epic | nein |

### Celestial Mage (celestial)

| Karte | Schlüssel | Typ | Seltenheit | eigene Animation |
|---|---|---|---|---|
| Angelic Veil | angelicveil | Skill | Common | nein |
| Astral Infusion | astralinfusion | Skill | Common | nein |
| Astral Remedy | astralremedy | Skill | Common | nein |
| Blessing of the Stars | starblessing | Skill | Common | nein |
| Celestial Mend | celmend | Skill | Common | nein |
| Guiding Light | guidinglight | Skill | Common | nein |
| Holy Spark | holyspark | Attack | Common | ja |
| Hymn of Dawn | hymndawn | Skill | Common | nein |
| Quiet Vespers | quietvespers | Skill | Common | nein |
| Sacred Flame | sacredflame | Attack | Common | ja |
| Starlit Renewal | starlit | Skill | Common | nein |
| Astral Convergence | astralconv | Skill | Uncommon | nein |
| Cleansing Ray | cleansingray | Skill | Uncommon | nein |
| Dawn's Embrace | dawnembrace | Skill | Uncommon | nein |
| Eternal Radiance | eternalradiance | Skill | Uncommon | nein |
| Fractured Halo | fracturedhalo | Skill | Uncommon | nein |
| Greater Celestial Mend | greatermend | Skill | Uncommon | nein |
| Light of Conviction | lightconviction | Attack | Uncommon | nein, teilt sich einen Schlag |
| Patient Light | c3_patientlight | Skill | Uncommon | nein |
| Seraphic Protection | seraphicprot | Skill | Uncommon | nein |
| Soulforged Halo | sf_g_soulforgedhalo | Skill | Uncommon | nein |
| Starbound Promise | starbound | Skill | Uncommon | nein |
| Starforged Aegis | sf_g_starforgedaegis | Skill | Uncommon | nein |
| Twin Stars | twinstars | Skill | Uncommon | nein |
| Astral Purification | astralpurif | Skill | Rare | nein |
| Celestial Overgrowth | celoverg | Skill | Rare | nein |
| Divine Intervention | divineinterv | Skill | Rare | nein |
| Divine Restoration | divinerest | Skill | Rare | nein |
| Litany of Light | litanylight | Skill | Rare | nein |
| Reforged Halo | reforgedhalo | Skill | Rare | nein |
| Seraph's Blessing | seraphblessing | Skill | Rare | nein |
| Shattered Grace | shatteredgrace | Skill | Rare | nein |
| Slow Sunrise | c3_slowsunrise | Skill | Rare | nein |
| Starlight Constellation | constellation | Skill | Rare | nein |
| Wrathful Judgment | wrathjudg | Attack | Rare | nein, teilt sich einen Schlag |
| Aegis of the Seraphim | aegisseraph | Skill | Epic | nein |
| Atonement | atonement | Skill | Epic | nein |
| Celestial Bond | celestialbond | Skill | Epic | nein |
| Harvest of Dawn | harvestdawn | Skill | Epic | nein |
| Light of Absolution | lightabsol | Skill | Epic | nein |
| Overflowing Light | c3_overflow | Skill | Epic | nein |
| Seraphim's Grace | seraphgrace | Skill | Epic | nein |
| Wings of the Firmament | wingsfirm | Skill | Epic | nein |
| Wrath of Heaven | wrathheaven | Attack | Epic | ja |
| A Thousand Years of Light | thousandyears | Skill | Legendary | nein |
| Astral Benediction | astralbened | Skill | Legendary | nein |
| Celestial Immortality | celimmortal | Skill | Legendary | nein |
| Divine Rebirth | divinerebirth | Skill | Legendary | nein |
| Eclipse | eclipse | Skill | Legendary | nein |
| Starfall Judgment | starfall | Attack | Legendary | ja |

### Druid (druid)

| Karte | Schlüssel | Typ | Seltenheit | eigene Animation |
|---|---|---|---|---|
| Barkskin | dbarkskin | Block | Common | nein |
| Bear Spirit | sp_bear | Block | Common | nein |
| Call of the Bear | callbear | Skill | Common | nein |
| Call of the Deer | calldeer | Skill | Common | nein |
| Call of the Raven | callraven | Skill | Common | nein |
| Call of the Spider | callspider | Skill | Common | nein |
| Call of the Wolf | callwolf | Skill | Common | nein |
| Cleansing Spores | cleansespores | Skill | Common | nein |
| Crippling Bite | thornwhip | Attack | Common | nein, teilt sich einen Schlag |
| Deer Spirit | sp_deer | Skill | Common | nein |
| Fawn's Blessing | c3_fawnbless | Skill | Common | nein |
| Hoof Strike | c3_hoofstrike | Attack | Common | ja |
| Ill Omen | c3_illomen | Skill | Common | nein |
| Nature's Touch | naturestouch | Skill | Common | nein |
| Raven Spirit | sp_raven | Skill | Common | nein |
| Shroud of Feathers | c3_shroudfeath | Block | Common | nein |
| Silk Snare | c3_silksnare | Skill | Common | nein |
| Snapping Jaws | c3_snapjaws | Attack | Common | nein, teilt sich einen Schlag |
| Spider Bite | spiderbite | Attack | Common | nein, teilt sich einen Schlag |
| Spider Spirit | sp_spider | Skill | Common | nein |
| Ursine Swipe | c3_ursswipe | Attack | Common | ja |
| Wolf Spirit | sp_wolf | Attack | Common | nein, teilt sich einen Schlag |
| Feathered Omen | c3_omen | Skill | Uncommon | nein |
| Healing Rain | healingrain | Skill | Uncommon | nein |
| Heartwood Aegis | sf_g_heartwoodaegis | Block | Uncommon | nein |
| Nature's Balance | naturesbalance | Skill | Uncommon | nein |
| Purging Venom | purgingvenom | Skill | Uncommon | nein |
| Purifying Roots | purifyroots | Skill | Uncommon | nein |
| Raven's Insight | raveninsight | Skill | Uncommon | nein |
| Spirit Bond | spiritbond | Skill | Uncommon | nein |
| Spirit Momentum | spiritmomentum | Skill | Uncommon | nein |
| Spirit Shift | spiritshift | Skill | Uncommon | nein |
| Toxic Web | toxicweb | Skill | Uncommon | nein |
| Twin Fangs | c3_twinfangs | Attack | Uncommon | ja |
| Wild Leap | c3_wildleap | Attack | Uncommon | nein, teilt sich einen Schlag |
| Wildsoul Calling | sf_g_wildsoulcalling | Skill | Uncommon | nein |
| Ancient Forest | ancientforest | Block | Rare | nein |
| Augury | c3_augury | Skill | Rare | nein |
| Bloom of Renewal | bloomrenew | Skill | Rare | nein |
| Circle of Life | circleoflife | Skill | Rare | nein |
| Grove Attunement | c3_attune | Skill | Rare | nein |
| Howling Rush | c3_howlrush | Attack | Rare | nein, teilt sich einen Schlag |
| Mother Bear's Shelter | c3_grz_shelter | Block | Rare | nein |
| Neurotoxin | neurotoxin | Skill | Rare | nein |
| Sacred Grove | c3_grove | Skill | Rare | nein |
| Shadow Talons | c3_talons | Attack | Rare | ja |
| Silken Cocoon | c3_cocoon | Block | Rare | nein |
| Spider Swarm | spiderswarm | Attack | Rare | ja |
| Spirit Awakening | spiritawaken | Skill | Rare | nein |
| Spirit Conduit | spiritconduit | Skill | Rare | nein |
| Spirit Selection | spiritselect | Skill | Rare | nein |
| Spirit Wolf | spiritwolf | Power | Rare | nein |
| Alpha's Call | alphacall | Skill | Epic | nein |
| Bloodmoon Fangs | c3_bloodfangs | Attack | Epic | nein, teilt sich einen Schlag |
| Broodmother | c3_brood | Skill | Epic | nein |
| Colossus Awakening | colossus | Skill | Epic | nein |
| Eternal Spring | eternalspring | Skill | Epic | nein |
| Great Bear's Roar | c3_bearroar | Block | Epic | nein |
| Murder of Crows | c3_crows | Skill | Epic | nein |
| Plague Garden | plaguegarden | Power | Epic | nein |
| Primal Focus | c3_primal | Skill | Epic | nein |
| Raven's Prophecy | ravenprophecy | Skill | Epic | nein |
| Spirit Communion | spiritcommunion | Power | Epic | nein |
| Venom Bloom | venombloom | Skill | Epic | nein |
| White Hart | c3_whitehart | Power | Epic | nein |
| Widow's Kiss | c3_widowkiss | Attack | Epic | nein, teilt sich einen Schlag |
| Avatar of the Wild | avatarwild | Power | Legendary | nein |
| Eternal Cycle | eternalcycle | Skill | Legendary | nein |
| Heart of the Forest | heartforest | Power | Legendary | nein |
| Pack Frenzy | c3_spw_frenzy | Attack | Legendary | nein, teilt sich einen Schlag |
| Primal Calling | c3_primalcall | Skill | Legendary | nein |
| Queen of Venom | c3_sps_venom | Skill | Legendary | nein |
| Raven's Council | c3_spr_council | Skill | Legendary | nein |
| Ursine Bulwark | c3_spb_bulwark | Block | Legendary | nein |
| Verdant Grace | c3_spd_grace | Skill | Legendary | nein |
| Web of Life | weboflife | Power | Legendary | nein |

### Elemental Mage (elemental)

| Karte | Schlüssel | Typ | Seltenheit | eigene Animation |
|---|---|---|---|---|
| Arcane Circuit | arcanecircuit | Skill | Common | nein |
| Chain Flicker | chainflicker | Attack | Common | nein, teilt sich einen Schlag |
| Cinder Toss | cindertoss | Attack | Common | ja |
| Ember Shot | embershot | Attack | Common | nein, teilt sich einen Schlag |
| Fire Armor | efirearmor | Block | Common | nein |
| Frost Armor | efrostarmor | Block | Common | nein |
| Frost Needle | frostneedle | Attack | Common | nein, teilt sich einen Schlag |
| Kindle | ekindle | Skill | Common | nein |
| Spark Initiate | sparkinit | Attack | Common | ja |
| Static Armor | estaticarmor | Block | Common | nein |
| Blazing Heart | blazingheart | Block | Uncommon | nein |
| Crystal Prison | crystalprison | Skill | Uncommon | nein |
| Flame Detonation | flamedet | Attack | Uncommon | nein, teilt sich einen Schlag |
| Frozen Echo | frozenecho | Skill | Uncommon | nein |
| Infernal Mark | infernalmark | Skill | Uncommon | nein |
| Lightning Repeater | lightrepeater | Attack | Uncommon | nein, teilt sich einen Schlag |
| Prismatic Core | sf_g_prismaticcore | Attack | Uncommon | nein, teilt sich einen Schlag |
| Rimeforged Ward | sf_g_rimeforgedward | Block | Uncommon | nein |
| Shatterpoint | shatterpoint | Attack | Uncommon | nein, teilt sich einen Schlag |
| Thunderstep | ethunderstep | Skill | Uncommon | nein |
| Voltage Surge | voltagesurge | Skill | Uncommon | nein |
| Elemental Resonance | eresonance | Skill | Rare | nein |
| Glacial Bastion | glacialbastion | Block | Rare | nein |
| Icebreaker | icebreaker | Attack | Rare | ja |
| Inferno Spiral | infernospiral | Attack | Rare | ja |
| Infinite Circuit | infcircuit | Power | Rare | nein |
| Lightning Barrage | lightbarrage | Attack | Rare | nein, teilt sich einen Schlag |
| Mana Surge | eoverclock | Skill | Rare | nein |
| Storm Engine | stormengine | Power | Rare | nein |
| Thermal Shock | thermalshock | Power | Rare | nein |
| Absolute Zero | zeroabsolute | Attack | Epic | nein, teilt sich einen Schlag |
| Elemental Fusion | efusion | Skill | Epic | nein |
| Inferno | inferno | Skill | Epic | nein |
| Magma Eruption | magmaeruption | Attack | Epic | ja |
| Prismatic Ward | prismward | Block | Epic | nein |
| Storm Collapse | stormcollapse | Attack | Epic | nein, teilt sich einen Schlag |
| Thunderstorm | thunderstorm | Attack | Epic | nein, teilt sich einen Schlag |
| Avatar of the Elements | avatarel | Power | Legendary | nein |
| Elemental Cataclysm | ecataclysm | Attack | Legendary | nein, teilt sich einen Schlag |
| Elemental Cataclysm | ecata_fire | Attack | Legendary | nein, teilt sich einen Schlag |
| Elemental Cataclysm | ecata_light | Attack | Legendary | ja |
| Elemental Cataclysm | ecata_ice | Attack | Legendary | nein, teilt sich einen Schlag |
| Eternal Flame | eternalflame | Power | Legendary | nein |
| Frozen Eternity | frozeneternity | Skill | Legendary | nein |
| Storm of a Thousand | thousandstorm | Attack | Legendary | nein, teilt sich einen Schlag |
| Sunfall | sunfall | Attack | Legendary | nein, teilt sich einen Schlag |

### Gemeinsame Karten Ranger (ranger)

| Karte | Schlüssel | Typ | Seltenheit | eigene Animation |
|---|---|---|---|---|
| Hunter's Crouch | ar_crouch | Block | Common | nein |
| Leather Guard | ar_leatherguard | Block | Common | nein |
| Loose Arrow | ar_loosearrow | Attack | Common | nein |
| Scout Ahead | ar_scoutahead | Skill | Common | nein |
| Spark Arrow | sparkarrow | Attack | Common | nein |
| Twin Arrows | ar_twinarrows | Attack | Common | nein |
| Field Dressing | ar_fielddressing | Block | Uncommon | nein |
| Heavy Draw | ar_heavydraw | Attack | Uncommon | nein |
| Volley | ar_volley | Attack | Uncommon | nein |

### Deadeye (deadeye)

| Karte | Schlüssel | Typ | Seltenheit | eigene Animation |
|---|---|---|---|---|
| Bell Wire | de_bellwire | Skill | Common | nein |
| Double Nock | de_doublenock | Attack | Common | nein, teilt sich einen Schlag |
| Finishing Shot | de_finishing | Attack | Common | nein |
| Light Feet | de_lightfeet | Block | Common | nein |
| Low Profile | de_lowprofile | Block | Common | nein |
| Nock and Draw | de_nockdraw | Skill | Common | nein |
| Overwatch | de_overwatch | Skill | Common | nein |
| Sandbag Wall | de_sandbag | Block | Common | nein |
| Sentry Shot | de_sentry | Attack | Common | nein |
| Spotter's Glass | de_spotglass | Skill | Common | nein |
| Steady Shot | de_steadyshot | Attack | Common | nein |
| Tag Shot | de_tagshot | Attack | Common | nein |
| Camouflage Net | de_camonet | Block | Uncommon | nein |
| Covering Signal | de_signal | Skill | Uncommon | nein |
| Defensive Precision | sf_g_defprecision | Block | Uncommon | nein |
| Double Tap | de_doubletap | Attack | Uncommon | nein, teilt sich einen Schlag |
| Hunter's Volley | de_huntvolley | Attack | Uncommon | nein |
| Paint Target | de_painttarget | Skill | Uncommon | nein |
| Perfect Aim | sf_g_perfectaim | Skill | Uncommon | nein |
| Piercing Round | de_piercinground | Attack | Uncommon | nein, teilt sich einen Schlag |
| Read the Field | de_readfield | Skill | Uncommon | nein |
| Return Fire | de_returnfire | Attack | Uncommon | nein |
| Spotter's Call | de_spottercall | Block | Uncommon | nein |
| Spring Snare | de_springsnare | Skill | Uncommon | nein |
| Watchtower | de_watchtower | Skill | Uncommon | nein |
| Blast Arrow | de_blastarrow | Attack | Rare | ja |
| Brothers in Arms | de_brothers | Power | Rare | nein |
| Crossfire | de_crossfire | Power | Rare | nein |
| Deadly Precision | de_deadlyprec | Attack | Rare | nein, teilt sich einen Schlag |
| Fire Discipline | de_firedisc | Skill | Rare | nein |
| Ghillie Suit | de_ghillie | Block | Rare | nein |
| Hunter's Focus | de_huntfocus | Power | Rare | nein |
| Hunter's Rhythm | de_huntrhythm | Power | Rare | nein |
| Marked for Death | de_markeddeath | Skill | Rare | nein |
| Rooftop Perch | de_rooftop | Block | Rare | nein |
| Snare Field | de_snarefield | Skill | Rare | nein |
| Suppressing Fire | de_suppress | Attack | Rare | nein |
| Bear Trap | de_beartrap | Skill | Epic | nein |
| Firing Line | de_firingline | Power | Epic | nein |
| Glancing Round | de_glancing | Attack | Epic | nein, teilt sich einen Schlag |
| Guardian Angel | de_guardian | Skill | Epic | nein |
| Hunter's Bulwark | de_bulwark | Block | Epic | nein |
| Lock On | de_lockon | Skill | Epic | nein |
| Marked Pack | de_markedpack | Skill | Epic | nein |
| Rhythm of the Hunt | de_rhythmhunt | Skill | Epic | nein |
| Steady Vigil | de_steadyvigil | Power | Epic | nein |
| Trapper's Instinct | de_trapinstinct | Power | Epic | nein |
| Volley of Death | de_deathvolley | Attack | Epic | nein |
| Ballista Shot | de_ballista | Attack | Legendary | ja |
| Endless Hunt | de_endlesshunt | Power | Legendary | nein |
| Eternal Vigil | de_eternalvigil | Power | Legendary | nein |
| Grand Detonation | de_granddet | Attack | Legendary | ja |
| Headshot | de_headshot | Attack | Legendary | nein, teilt sich einen Schlag |
| Killing Ground | de_killground | Power | Legendary | nein |
| No Man's Land | de_nomansland | Skill | Legendary | nein |
| Overdrive | de_overdrive | Skill | Legendary | nein |
| Watcher's Verdict | de_verdict | Attack | Legendary | nein, teilt sich einen Schlag |

### Rift Architect (rift)

| Karte | Schlüssel | Typ | Seltenheit | eigene Animation |
|---|---|---|---|---|
| Blueprint | ra_blueprint | Skill | Common | nein |
| Crystal Ward | ra_crystalward | Block | Common | nein |
| Glint Arrow | ra_glintarrow | Attack | Common | nein |
| Measure Twice | ra_measure | Skill | Common | nein |
| Open Portal | ra_openportal | Skill | Common | nein |
| Prism Screen | ra_prismscreen | Block | Common | nein |
| Rift Shot | ra_riftshot | Attack | Common | nein |
| Rune Forge | ra_runeforge | Skill | Common | nein |
| Scaffold | ra_scaffold | Block | Common | nein |
| Shard Volley | ra_shardvolley | Attack | Common | nein |
| Shardfall | ra_shardfall | Attack | Common | nein |
| Trace the Lines | ra_tracelines | Skill | Common | nein |
| Waystone | ra_waystone | Block | Common | nein |
| Anchor Point | ra_anchorpoint | Block | Uncommon | nein |
| Chalk Rune | ra_chalkrune | Skill | Uncommon | nein |
| Conduit | ra_conduit | Skill | Uncommon | nein |
| Crystal Mend | ra_crystalmend | Skill | Uncommon | nein |
| Gateway Arrow | ra_gatewayarrow | Attack | Uncommon | nein |
| Glyph Barrage | ra_glyphbarrage | Attack | Uncommon | nein, teilt sich einen Schlag |
| Kinetic Transfer | ra_kinetictransfer | Skill | Uncommon | nein |
| Relay Bulwark | sf_g_relaybulwark | Block | Uncommon | nein |
| Rift Hook | ra_rifthook | Attack | Uncommon | ja |
| Riftwalk | ra_riftwalk | Skill | Uncommon | nein |
| Runic Resonance | ra_runicresonance | Power | Uncommon | nein |
| Shatter Line | ra_shatterline | Attack | Uncommon | nein |
| Soulscribed Rune | sf_g_soulscribedrune | Skill | Uncommon | nein |
| Vector Shift | ra_vectorshift | Block | Uncommon | nein |
| Displace | ra_displace | Skill | Rare | nein |
| Inscribed Bolt | ra_inscribedbolt | Attack | Rare | nein |
| Kinetic Insight | ra_kineticinsight | Power | Rare | nein |
| Mirror Shard | ra_mirrorshard | Block | Rare | nein |
| Perpetual Engine | ra_perpetual | Power | Rare | nein |
| Phase Barrier | ra_phasebarrier | Block | Rare | nein |
| Portal Network | ra_portalnetwork | Skill | Rare | nein |
| Refraction Volley | ra_refraction | Attack | Rare | nein |
| Rift Lance | ra_riftlance | Attack | Rare | nein, teilt sich einen Schlag |
| Rift Sanctuary | ra_sanctuary | Skill | Rare | nein |
| Second Forge | ra_secondforge | Skill | Rare | nein |
| Bound Arrow | ra_boundarrow | Attack | Epic | nein |
| Crystal Bastion | ra_crystalbastion | Block | Epic | nein |
| Crystal Storm | ra_crystalstorm | Attack | Epic | nein |
| Event Horizon | ra_eventhorizon | Block | Epic | nein |
| Gravity Lock | ra_gravitylock | Skill | Epic | nein |
| Harmonic Lattice | ra_harmonic | Skill | Epic | nein |
| Living Runes | ra_livingrunes | Power | Epic | nein |
| Open Rift | ra_openrift | Power | Epic | nein |
| Relay Beacon | ra_relaybeacon | Skill | Epic | nein |
| Through the Breach | ra_breach | Attack | Epic | nein, teilt sich einen Schlag |
| Wormhole | ra_wormhole | Skill | Epic | nein |
| Grand Design | ra_granddesign | Skill | Legendary | nein |
| Grand Nexus | ra_grandnexus | Skill | Legendary | nein |
| Infinite Corridor | ra_infinitecorridor | Power | Legendary | nein |
| Keystone | ra_keystone | Power | Legendary | nein |
| Kinetic Bulwark | ra_kineticbulwark | Power | Legendary | nein |
| Prism Citadel | ra_prismcitadel | Block | Legendary | nein |
| Runeheart Bow | ra_runeheart | Attack | Legendary | nein, teilt sich einen Schlag |
| Singularity | ra_singularity | Attack | Legendary | ja |

### Stormweaver (stormweaver)

| Karte | Schlüssel | Typ | Seltenheit | eigene Animation |
|---|---|---|---|---|
| Chain Volley | sw_chainvolley | Attack | Common | nein |
| Crack of Thunder | sw_crackthunder | Attack | Common | nein, teilt sich einen Schlag |
| Crackle Shot | sw_crackleshot | Attack | Common | nein |
| Downdraft | sw_downdraft | Attack | Common | nein |
| Gale Shot | sw_galeshot | Attack | Common | ja |
| Gathering Clouds | sw_gatheringclouds | Skill | Common | nein |
| Gust | sw_gust | Skill | Common | nein |
| Nock Sparks | sw_nocksparks | Skill | Common | nein |
| Rain Shield | sw_rainshield | Block | Common | nein |
| Rapid Fire | sw_rapidfire | Attack | Common | nein |
| Spark Screen | sw_sparkscreen | Block | Common | nein |
| Weathered Stance | sw_weatheredstance | Block | Common | nein |
| Charged Air | sw_chargedair | Block | Uncommon | nein |
| Crackling Aura | sw_cracklingaura | Power | Uncommon | nein |
| Echo Bolt | sw_echobolt | Attack | Uncommon | nein |
| Forked Lightning | sw_forkedlightning | Attack | Uncommon | nein, teilt sich einen Schlag |
| Gale Force | sw_galeforce | Attack | Uncommon | ja |
| Grounding Spike | sw_groundingspike | Skill | Uncommon | nein |
| Overcharged Soul | sf_g_overchargedsoul | Skill | Uncommon | nein |
| Quickening | sw_quickening | Skill | Uncommon | nein |
| Siphon Storm | sw_siphonstorm | Skill | Uncommon | nein |
| Splitting Arrow | sw_splittingarrow | Attack | Uncommon | nein |
| Static Barrage | sw_staticbarrage | Attack | Uncommon | nein |
| Static Barrier | sf_g_staticbarrier | Block | Uncommon | nein |
| Stormwall | sw_stormwall | Block | Uncommon | nein |
| Supercharge | sw_supercharge | Skill | Uncommon | nein |
| Brewing Tempest | sw_brewingtempest | Power | Rare | nein |
| Call Lightning | sw_calllightning | Skill | Rare | nein |
| Cloudburst | sw_cloudburst | Attack | Rare | nein, teilt sich einen Schlag |
| Humming Quiver | sw_hummingquiver | Attack | Rare | nein |
| Ion Tips | sw_iontips | Power | Rare | nein |
| Lingering Clouds | sw_lingeringclouds | Block | Rare | nein |
| Live Current | sw_livecurrent | Skill | Rare | nein |
| Pressure Drop | sw_pressuredrop | Skill | Rare | nein |
| Rolling Thunder | sw_rollingthunder | Attack | Rare | nein, teilt sich einen Schlag |
| Static Burst | sw_staticburst | Attack | Rare | nein |
| Storm Rhythm | sw_stormrhythm | Power | Rare | nein |
| Stormcoat | sw_stormcoat | Block | Rare | nein |
| Arc Flood | sw_arcflood | Skill | Epic | nein |
| Capacitor | sw_capacitor | Power | Epic | nein |
| Cloud Fortress | sw_cloudfortress | Block | Epic | nein |
| Cloud Surge | sw_cloudsurge | Skill | Epic | nein |
| Galvanic Flurry | sw_galvanicflurry | Attack | Epic | nein |
| High Voltage | sw_highvoltage | Power | Epic | nein |
| Hurricane Volley | sw_hurricanevolley | Attack | Epic | ja |
| Lightning Spear | sw_lightningspear | Attack | Epic | nein, teilt sich einen Schlag |
| Lightning Speed | sw_lightningspeed | Skill | Epic | nein |
| Skybreaker | sw_skybreaker | Attack | Epic | nein, teilt sich einen Schlag |
| Static Ward | sw_staticward | Block | Epic | nein |
| Endless Storm | sw_endlessstorm | Power | Legendary | nein |
| Eye of the Hurricane | sw_eyehurricane | Block | Legendary | nein |
| Grand Arc | sw_grandarc | Attack | Legendary | nein |
| Lightning Rider | sw_lightningrider | Skill | Legendary | nein |
| Living Lightning | sw_livinglightning | Power | Legendary | nein |
| Perfect Storm | sw_perfectstorm | Power | Legendary | nein |
| Shared Sky | sw_sharedsky | Power | Legendary | nein |
| Skyfall | sw_skyfall | Attack | Legendary | nein, teilt sich einen Schlag |
| Stormcaller's Brand | sw_stormbrand | Skill | Legendary | nein |

### Diss Rapper (dissrapper)

| Karte | Schlüssel | Typ | Seltenheit | eigene Animation |
|---|---|---|---|---|
| Bounce | sgbounce | Block | Common | nein |
| Crowd Work | sgcrowdwork | Skill | Common | nein |
| Duck | sgduck | Block | Common | nein |
| Heckle | sgheckle | Skill | Common | nein |
| Hook | sghook | Skill | Common | nein |
| Mic Check | sgmiccheck | Attack | Common | nein |
| Name Drop | sgnamedrop | Skill | Common | nein |
| Opening Bars | sgopeningbars | Skill | Common | nein |
| Punchline | sgpunchline | Attack | Common | ja |
| Shout-Out | sgshoutout | Skill | Common | nein |
| Ad-Lib | sgadlib | Attack | Uncommon | nein |
| Beef | sgbeef | Skill | Uncommon | nein |
| Call and Response | sgcallresp | Skill | Uncommon | nein |
| Clean Version | drcleanver | Skill | Uncommon | nein |
| Crowd Cover | sf_gift_dr_def | Skill | Uncommon | nein |
| Double Time | sgdoubletime | Skill | Uncommon | nein |
| Freestyle | sgfreestyle | Skill | Uncommon | nein |
| Roast | sgroast | Skill | Uncommon | nein |
| Sixteen Bars | sf_gift_dr_off | Skill | Uncommon | nein |
| Call Out | sgcallout | Skill | Rare | nein |
| Crowd Surf | sgcrowdsurf | Block | Rare | nein |
| Diss Track | sgdisstrack | Skill | Rare | nein |
| Haters Gonna Hate | sghaters | Power | Rare | nein |
| Hype Train | sghypetrain | Power | Rare | nein |
| Mic Drop | sgmicdrop | Attack | Rare | nein |
| Remix | sgremix | Skill | Rare | nein |
| Shots Fired | drshots | Power | Rare | nein |
| Triple Threat | drtriple | Skill | Rare | nein |
| Cancel Culture | sgcancel | Skill | Epic | nein |
| Career Ender | sgcareerender | Attack | Epic | ja |
| Crew Love | drcrewlove | Skill | Epic | nein |
| Feature | sgfeature | Skill | Epic | nein |
| Platinum Record | sgplatinum | Power | Epic | nein |
| Rap Sheet | drrapsheet | Attack | Epic | ja |
| Riot Starter | sgriot | Power | Epic | nein |
| Royalties | drroyal | Power | Epic | nein |
| Curtain Call | sgcurtain | Power | Legendary | nein |
| Ovation Reprise | sgrepov | Skill | Legendary | nein |
| Shutdown Reprise | sgrepsh | Skill | Legendary | nein |
| Tumult Reprise | sgreptu | Skill | Legendary | nein |
| Exposed | drexposed | Attack | Legendary | ja |
| G.O.A.T. | sggoat | Power | Legendary | nein |
| Hype Man | drhypeman | Power | Legendary | nein |
| World Tour | sgworldtour | Power | Legendary | nein |

### Melody (melody)

| Karte | Schlüssel | Typ | Seltenheit | eigene Animation |
|---|---|---|---|---|
| Change Melody | sgchangemel | Skill | Common | nein |
| Cleansing Sound | sgcleansing | Skill | Common | nein |
| Clear Voice | sgclearvoice | Block | Common | nein |
| Cradle Song | sglullaby | Block | Common | nein |
| Cue | sgcue | Skill | Common | nein |
| Drive | sgmel_drive | Power | Common | nein |
| Grace Note | sggracenote | Skill | Common | nein |
| Hum | sghum | Skill | Common | nein |
| Lament | sgmel_lament | Power | Common | nein |
| Lingering Note | sglinger | Skill | Common | nein |
| Loud Noise | sgloudnoise | Skill | Common | nein |
| Melancholy | sgmel_melancholy | Power | Common | nein |
| Pep Talk | sgpeptalk | Skill | Common | nein |
| Prelude | sgprelude | Block | Common | nein |
| Soft Chord | sgsoftchord | Block | Common | nein |
| Upbeat | sgtempo | Skill | Common | nein |
| Warm Sound | sgwarmsound | Block | Common | nein |
| Backing Vocals | sgbacking | Skill | Uncommon | nein |
| Belt It Out | sgbelt | Skill | Uncommon | nein |
| Counterpoint | sgcounterpoint | Skill | Uncommon | nein |
| Listen | sglisten | Skill | Uncommon | nein |
| Metronome | sgmetronome | Power | Uncommon | nein |
| Refrain | sgrefrain | Skill | Uncommon | nein |
| Rousing Verse | sf_gift_mel_off | Skill | Uncommon | nein |
| Small Note | sgsmallnote | Skill | Uncommon | nein |
| Soothing Coda | sf_gift_mel_def | Block | Uncommon | nein |
| Anthem | sganthem | Power | Rare | nein |
| Descant | sgdescant | Skill | Rare | nein |
| Duett | sgduett | Skill | Rare | nein |
| Headphones | sgheadphones | Power | Rare | nein |
| Octave | sgoctave | Skill | Rare | nein |
| Reverberation | sgreverb | Skill | Rare | nein |
| Sustain | sgsustain | Power | Rare | nein |
| Up-Tempo | sguptempo | Skill | Rare | nein |
| Crescendo | sgcrescendo | Skill | Epic | nein |
| Favourite Song | sgfavourite | Power | Epic | nein |
| Fortissimo | sgfortissimo | Power | Epic | nein |
| Polyphony | sgpolyphony | Power | Epic | nein |
| Requiem | sgrequiem | Skill | Epic | nein |
| Ripple Aria | sgripple | Skill | Epic | nein |
| Sonata | sgsonata | Skill | Epic | nein |
| Wall of Sound | sgwallsound | Power | Epic | nein |
| Evergreen Ballad | sgevergreen | Skill | Legendary | nein |
| Fermata | sgfermata | Skill | Legendary | nein |
| Magnum Opus | sgmagnum | Power | Legendary | nein |
| Rising Orchestra | sgrising | Skill | Legendary | nein |
| Sing my Song | sgsingsong | Skill | Legendary | nein |

### Pop Idol (popidol)

| Karte | Schlüssel | Typ | Seltenheit | eigene Animation |
|---|---|---|---|---|
| Blow a Kiss | sgblowkiss | Skill | Common | nein |
| Catchy Hook | sgcatchyhook | Attack | Common | ja |
| Dance Step | sgdancestep | Block | Common | nein |
| Extended Set | sgextset | Skill | Common | nein |
| Fan Service | sgfanservice | Block | Common | nein |
| Fan Wall | sgfanwall | Block | Common | nein |
| Glitter Burst | sgglitter | Attack | Common | nein, teilt sich einen Schlag |
| Guest Spot | sgguestspot | Skill | Common | nein |
| High Note | sghighnote | Attack | Common | nein, teilt sich einen Schlag |
| Pop Beat | sgpopbeat | Attack | Common | nein, teilt sich einen Schlag |
| Pose | sgpose | Block | Common | nein |
| Step Into the Light | sgstepinto | Skill | Common | nein |
| Warm-Up | sgwarmup | Skill | Common | nein |
| Backstage Pass | sf_gift_pi_def | Block | Uncommon | nein |
| Backup Dancers | sgbackup | Block | Uncommon | nein |
| Chorus | sgchorus | Attack | Uncommon | ja |
| Costume Change | sgcostume | Block | Uncommon | nein |
| Diva Moment | sgdivamoment | Skill | Uncommon | nein |
| Encore Burst | sf_gift_pi_off | Attack | Uncommon | nein, teilt sich einen Schlag |
| Glow Up | sgglowup | Skill | Uncommon | nein |
| Light Show | sglightshow | Attack | Uncommon | nein, teilt sich einen Schlag |
| Pass the Mic | sgpassmic | Skill | Uncommon | nein |
| Spotlight Solo | sgsolo | Skill | Uncommon | nein |
| Viral Hit | sgviral | Skill | Uncommon | nein |
| Afterglow | sgafterglow | Power | Rare | nein |
| Big Reveal | sgbigreveal | Skill | Rare | nein |
| Collab | sgcollab | Skill | Rare | nein |
| Earworm | sgearworm | Attack | Rare | ja |
| Fan Favorite | sgfanfav | Power | Rare | nein |
| Laser Finale | sglaser | Attack | Rare | nein, teilt sich einen Schlag |
| Meet & Greet | sgmeetgreet | Skill | Rare | nein |
| Shared Spotlight | sgmeetsplit | Skill | Rare | nein |
| Stage Presence | sgstagepres | Power | Rare | nein |
| Standing Room Only | sgsro | Block | Rare | nein |
| The Show Must Go On | sgshowgoeson | Power | Rare | nein |
| Blinding Lights | sgblinding | Skill | Epic | nein |
| Chart Topper | sgcharttopper | Power | Epic | nein |
| Encore, Encore! | sgencenc | Skill | Epic | nein |
| Final Bow | sggrandfinale | Attack | Epic | nein, teilt sich einen Schlag |
| Prismatic Stage | sgprismatic | Power | Epic | nein |
| Residency | sgresidency | Power | Epic | nein |
| Showstopper | sgshowstop | Skill | Epic | nein |
| Stadium Lights | sgstadium | Skill | Epic | nein |
| Crowd Goes Wild | sgcrowdwild | Power | Legendary | nein |
| Legends Never Die | sglegends | Power | Legendary | nein |
| One More Time | sgonemore | Skill | Legendary | nein |
| Star Maker | sgstarmaker | Skill | Legendary | nein |
| Superstar | sgsuperstar | Power | Legendary | nein |

### Gemeinsame Karten Soulbinder (soulbinder)

| Karte | Schlüssel | Typ | Seltenheit | eigene Animation |
|---|---|---|---|---|
| Kindred Shield | sb_kindredshield | Block | Common | nein |
| Shared Insight | sb_sharedinsight | Skill | Common | nein |
| Soul Lash | sb_soullash | Attack | Common | nein |
| Soul Siphon | sb_soulsiphon | Attack | Common | nein |
| Soul Spark | soulspark | Attack | Common | nein |
| Spirit Mend | sb_spiritmend | Skill | Common | nein |
| Spirit Veil | sb_spiritveil | Block | Common | nein |

### Chainweaver (chainweaver)

| Karte | Schlüssel | Typ | Seltenheit | eigene Animation |
|---|---|---|---|---|
| Binding Ward | cw_bindingward | Block | Common | nein |
| Cross Stitch | cw_crossstitch | Attack | Common | ja |
| Gather the Threads | cw_gatherthreads | Skill | Common | nein |
| Mend the Fray | cw_mendthefray | Skill | Common | nein |
| Mending Thread | cw_mendingthread | Skill | Common | nein |
| Pluck the Thread | cw_pluckthread | Skill | Common | nein |
| Resonant Strike | cw_resonantstrike | Attack | Common | ja |
| Taut Line | cw_tautline | Skill | Common | nein |
| Tether Lash | cw_tetherlash | Attack | Common | nein |
| Thread Sense | cw_threadsense | Skill | Common | nein |
| Woven Guard | cw_wovenguard | Block | Common | nein |
| Balanced Weave | cw_balancedweave | Block | Uncommon | nein |
| Bound Blow | cw_boundblow | Attack | Uncommon | ja |
| Lattice Shield | cw_latticeshield | Block | Uncommon | nein |
| Lifeweave | cw_lifeweave | Skill | Uncommon | nein |
| Needlepoint Strike | sf_gift_cw_off | Attack | Uncommon | ja |
| Resonant Remedy | cw_resonantremedy | Skill | Uncommon | nein |
| Soothing Web | cw_soothingweb | Skill | Uncommon | nein |
| Spare Thread | cw_sparethread | Skill | Uncommon | nein |
| Steady Weave | cw_steadyweave | Power | Uncommon | nein |
| Stitched Mantle | sf_gift_cw_def | Block | Uncommon | nein |
| Thread the Needle | cw_threadneedle | Skill | Uncommon | nein |
| Tighten the Bond | cw_tightenbond | Skill | Uncommon | nein |
| Woven Retort | cw_wovenretort | Attack | Uncommon | nein |
| Barbed Knot | cw_barbedknot | Skill | Rare | nein |
| Kindred Bloom | cw_kindredbloom | Skill | Rare | nein |
| Last Tether | cw_lasttether | Block | Rare | nein |
| Network Pulse | cw_networkpulse | Attack | Rare | ja |
| Overflowing Grace | cw_overflowinggrace | Power | Rare | nein |
| Restoring Weave | cw_restoringweave | Skill | Rare | nein |
| Shared Bulwark | cw_sharedbulwark | Block | Rare | nein |
| Shared Pulse | cw_sharedpulse | Skill | Rare | nein |
| Soul Spear | cw_soulspear | Attack | Rare | ja |
| Taut Weave | cw_tautweave | Power | Rare | nein |
| Unspool | cw_unspool | Block | Rare | nein |
| Bastion of Threads | cw_bastionofthreads | Block | Epic | nein |
| Ever-Turning Spindle | cw_spindle | Power | Epic | nein |
| Guardian Network | cw_guardiannetwork | Power | Epic | nein |
| Harmonic Convergence | cw_harmonicconvergence | Skill | Epic | nein |
| Loom of Souls | cw_loomofsouls | Skill | Epic | nein |
| Soul Retribution | cw_soulretribution | Power | Epic | nein |
| Threadstorm | cw_threadstorm | Attack | Epic | ja |
| Unbreakable Bond | cw_unbreakablebond | Block | Epic | nein |
| Wellspring Thread | cw_wellspringthread | Skill | Epic | nein |
| Aegis of the Bound | cw_aegisofthebound | Block | Legendary | nein |
| Heart of the Network | cw_heartofnetwork | Power | Legendary | nein |
| Perfect Union | cw_perfectunion | Skill | Legendary | nein |
| Reckoning Thread | cw_reckoningthread | Attack | Legendary | ja |
| The Living Weave | cw_livingweave | Power | Legendary | nein |
| Unseverable | cw_unseverable | Block | Legendary | nein |

### Runebinder (runebinder)

| Karte | Schlüssel | Typ | Seltenheit | eigene Animation |
|---|---|---|---|---|
| Coiled Glyph | rb_coiledglyph | Skill | Common | nein |
| Cracking Blow | rb_crackingblow | Attack | Common | ja |
| Etched Strike | rb_etchedstrike | Attack | Common | nein |
| Glyph Burst | rb_glyphburst | Attack | Common | nein |
| Mending Glyph | rb_mendingglyph | Skill | Common | nein |
| Quickening Glyph | rb_quickeningglyph | Skill | Common | nein |
| Retrace | rb_retrace | Skill | Common | nein |
| Shield Sigil | rb_shieldsigil | Block | Common | nein |
| Whetting Glyph | rb_whettingglyph | Skill | Common | nein |
| Widening Sigil | rb_wideningsigil | Skill | Common | nein |
| Deep Etch | rb_deepetch | Skill | Uncommon | nein |
| Etched Barrier | rb_etchedbarrier | Block | Uncommon | nein |
| Faultline Strike | rb_faultlinestrike | Attack | Uncommon | ja |
| Flurry Sigil | rb_flurrysigil | Skill | Uncommon | nein |
| Honing Strike | rb_honingstrike | Attack | Uncommon | ja |
| Hurried Script | rb_hurriedscript | Skill | Uncommon | nein |
| Keen Engraving | sf_gift_rb_off | Skill | Uncommon | nein |
| Keen Sight | rb_keensight | Skill | Uncommon | nein |
| Rallying Glyph | rb_rallyingglyph | Skill | Uncommon | nein |
| Rewrite | rb_rewrite | Skill | Uncommon | nein |
| Shift Sigil | rb_shiftsigil | Skill | Uncommon | nein |
| Steadfast Engraving | sf_gift_rb_def | Block | Uncommon | nein |
| Enduring Glyphs | rb_enduringglyphs | Power | Rare | nein |
| Greater Inscription | rb_greaterinscription | Power | Rare | nein |
| Lightened Load | rb_lightenedload | Skill | Rare | nein |
| Mirror Glyph | rb_mirrorglyph | Skill | Rare | nein |
| Perfect Etching | rb_perfectetching | Skill | Rare | nein |
| Runic Preservation | rb_runicpreservation | Power | Rare | nein |
| Runic Renewal | rb_runicrenewal | Skill | Rare | nein |
| Scatterglyph | rb_scatterglyph | Skill | Rare | nein |
| Sundering Edge | rb_sunderingedge | Attack | Rare | ja |
| Surge Glyph | rb_surgeglyph | Skill | Rare | nein |
| Codex Strike | rb_codexstrike | Attack | Epic | ja |
| Doubled Glyph | rb_doubledglyph | Skill | Epic | nein |
| Gathered Glyphs | rb_gatheredglyphs | Skill | Epic | nein |
| Glyphwall | rb_glyphwall | Block | Epic | nein |
| Living Script | rb_livingscript | Power | Epic | nein |
| Runic Convergence | rb_runicconvergence | Power | Epic | nein |
| Shattering Verdict | rb_shatteringverdict | Attack | Epic | ja |
| Storm of Glyphs | rb_stormofglyphs | Skill | Epic | nein |
| Echo Inscription | rb_echoinscription | Skill | Legendary | nein |
| Eternal Inscription | rb_eternalinscription | Skill | Legendary | nein |
| Master Engraver | rb_masterengraver | Power | Legendary | nein |
| Masterpiece Etching | rb_masterpiece | Skill | Legendary | nein |
| Spreading Script | rb_spreadingscript | Skill | Legendary | nein |
| Waking Glyphs | rb_wakingglyphs | Skill | Legendary | nein |

### Soulforger (soulforger)

| Karte | Schlüssel | Typ | Seltenheit | eigene Animation |
|---|---|---|---|---|
| Anvil Guard | sf_anvilguard | Block | Common | nein |
| Anvil Strike | sf_anvilstrike | Attack | Common | ja |
| Bitter Foresight | sf_bitterforesight | Block | Common | nein |
| Forge Sparks | sf_forgesparks | Attack | Common | nein |
| Gift of Might | sf_giftofpower | Skill | Common | nein |
| Gift of Protection | sf_giftofprotection | Skill | Common | nein |
| Iron Instinct | sf_ironinstinct | Block | Common | nein |
| Quench | sf_quench | Skill | Common | nein |
| Seize the Lull | sf_seizethelull | Skill | Common | nein |
| Spiked Rampart | sf_spikedrampart | Block | Common | nein |
| Stand Firm | sf_standfirm | Block | Common | nein |
| Annealing | sf_annealing | Block | Uncommon | nein |
| Barbed Promise | sf_barbedpromise | Block | Uncommon | nein |
| Brace for Impact | sf_braceforimpact | Block | Uncommon | nein |
| Calm Before the Storm | sf_calmstorm | Skill | Uncommon | nein |
| Count the Blows | sf_countblows | Block | Uncommon | nein |
| Draw Their Ire | sf_drawtheirire | Block | Uncommon | nein |
| Forewarning | sf_forewarning | Block | Uncommon | nein |
| Last Line | sf_lastline | Block | Uncommon | nein |
| Personal Protection | sf_personalprotection | Block | Uncommon | nein |
| Self-Forged Plate | sf_gift_sf_def | Block | Uncommon | nein |
| Strike While Hot | sf_strikewhilehot | Attack | Uncommon | ja |
| Tempering Blow | sf_gift_sf_off | Attack | Uncommon | ja |
| Whetstone Gift | sf_whetstonegift | Skill | Uncommon | nein |
| Flashpoint | sf_flashpoint | Skill | Rare | nein |
| Foreseen Need | sf_foreseenneed | Skill | Rare | nein |
| Forge Routine | sf_forgeroutine | Power | Rare | nein |
| Long Watch | sf_longwatch | Block | Rare | nein |
| Masterwork | sf_masterwork | Skill | Rare | nein |
| Measured Bulwark | sf_measuredbulwark | Block | Rare | nein |
| Overforge | sf_overforge | Attack | Rare | ja |
| Revenge Protocol | sf_revengeprotocol | Block | Rare | nein |
| Sentinel's Vigil | sf_sentinelsvigil | Block | Rare | nein |
| Shieldwall Oath | sf_shieldwalloath | Block | Rare | nein |
| Titan's Protection | sf_titansprotection | Block | Rare | nein |
| Adaptive Preparation | sf_adaptiveprep | Skill | Epic | nein |
| Against All Odds | sf_againstallodds | Block | Epic | nein |
| Answering Steel | sf_answeringsteel | Skill | Epic | nein |
| Echoing Anvil | sf_echoinganvil | Skill | Epic | nein |
| Perfect Balance | sf_perfectbalance | Skill | Epic | nein |
| Quenching Blow | sf_quenchingblow | Attack | Epic | ja |
| Soul Aegis | sf_soulaegis | Block | Epic | nein |
| Soul Contingency | sf_soulcontingency | Skill | Epic | nein |
| Spiteforged | sf_spiteforged | Power | Epic | nein |
| Bulwark of Ages | sf_bulwarkofages | Block | Legendary | nein |
| Daunting Vigil | sf_dauntingvigil | Block | Legendary | nein |
| Master of Contingencies | sf_mastercontingencies | Power | Legendary | nein |
| Master of the Forge | sf_masteroftheforge | Skill | Legendary | nein |
| Nothing Wasted | sf_nothingwasted | Power | Legendary | nein |
| Soul Attunement | sf_soulattunement | Power | Legendary | nein |
| Undying Forge | sf_undyingforge | Power | Legendary | nein |

### Neutrale Karten (neutral)

| Karte | Schlüssel | Typ | Seltenheit | eigene Animation |
|---|---|---|---|---|
| Buddy | __buddy | Skill | Common | ja |
