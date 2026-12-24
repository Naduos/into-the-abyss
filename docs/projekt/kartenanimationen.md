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
| Bait the Guard | sq_false | Uncommon | 4,8 | lässt ein goldenes Amulett an der Klinge pendeln, die Gegner schauen mit, dann schnappt er zu |  |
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
| Smoke Bomb | smokebomb | Epic | 4,8 | wirft die Bombe vor die eigenen Füße, der Rauch rollt in einer Bank über die Gegner |  |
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
| The Final Cut | sq_final | Legendary | 4,9 | The Final Cut: ein Schnitt, danach Stille. Er steckt die Klinge weg, erst dann rutscht das Bild des Gegners auseinander |  |
| Death Waltz | deathwaltz | Legendary | 4,8 | letzter Tanz: jeder Schlag eine Drehung um den Gegner, die Klinge zieht ein Rad aus Licht vorn und hinten herum |  |
| Phantom Reaper | phantomreaper | Legendary | 4,9 | der Phantomschnitter: eine türkise Geistersense mäht dreimal, zuletzt steht der Tod selbst dahinter |  |
| Combo: Two-Blade Verdict | sq_crosscut | Legendary | 4,8 | Urteil der zwei Klingen: die erste zieht einen großen roten Strich, die zweite kreuzt ihn, dann glüht das Kreuz auf und bricht |  |
| Thousand Cuts | thousandcuts | Legendary | 4,9 | acht Schnitte aus wechselnden Winkeln, jeder bleibt als Lichtspur stehen, beim letzten gehen alle auf |  |

## Noten Celestial (`card_anim/celestial.js`)

Jede Karte in Licht und Zorn, vergrößert angesehen (Wald, zwei Helden), dazu Stichproben in der Nacht, mit Mitspieler vor und hinter ihr, Ziel Ritter, Schützin und sie selbst, Gegner links, Mitte, rechts und als großer Boss. Zweite Runde: jede Karte darauf geprüft, was vor und was hinter der Figur liegt. Eigenbewertung durch den Zeichner, neben Thornwarden-Karten gleicher Seltenheit gehalten. Maßstab: Thornwarden = 5. Die Note gilt für die schwächere der beiden Gestalten.

| Karte | Schlüssel | Seltenheit | Note | Handlung | Ebenen (vor und hinter der Figur) | Anmerkung |
|---|---|---|---|---|---|---|
| Celestial Mend | celmend | Common | 4,7 | gibt den Stern aus ihrer Hand weiter, er sinkt in die Brust. Zorn: die flache Hand brennt sich als Abdruck ein | Licht: Stern vorn auf der Brust, er ist die Heilung. Zorn: Brandhand vorn, Flammen hinten | kleine Geste, der Stern trägt den Moment |
| Starlit Renewal | starlit | Common | 4,7 | drei kleine Sterne lösen sich aus der Hand und bleiben als Reigen um den Schützling. Zorn: drei Glutsplitter bohren sich ein und glimmen nach | Licht: drei Sterne geteilt, sie kreisen. Zorn: Dornen und Glut vorn, sie stecken im Gegner |  |
| Astral Remedy | astralremedy | Common | 4,7 | zieht mit zwei Fingern einen Schattenwurm heraus, er zerplatzt in ihrer Hand zum Stern. Zorn: reißt dem Gegner einen glühenden Strang aus der Brust | Licht: Schatten vorn, er kommt aus dem Körper. Zorn: Strang hinter den Mitspielern, Haken vorn | Zorn: nur ein glühender Strang, kurz |
| Holy Spark | holyspark | Common | 4,7 | schnippt einen Lichtfunken in den Gegner. Zorn: schlägt ihm die Glut mit der Kralle ein | Beide: Funke fliegt hinter Mitspielern, Einschlag vorn |  |
| Blessing of the Stars | starblessing | Common | 4,8 | zeichnet mit erhobener Hand einen Stern, er fällt herab und klappt hinter dem Schützling groß auf. Zorn: ein glühender Stern spießt den Gegner auf | Licht: großer Stern geteilt mit Fenster fürs Gesicht. Zorn: Einschlag vorn, Schein hinten |  |
| Angelic Veil | angelicveil | Common | 4,8 | ein Flügelschlag schickt einen Schleier los, er hängt sich hinter und um den Schützling. Zorn: Asche schlägt über dem Gegner zusammen | Licht: Schleier geteilt, Gesicht frei. Zorn: Vorhang geteilt, vorn durchscheinend, bei Bossen stärker | Zorn: das Auge auf dem Gegner ist die Debuff-Animation des Spiels, nicht die der Karte |
| Guiding Light | guidinglight | Common | 4,7 | hebt den Stern hoch wie ein Leuchtfeuer, Strahlen drehen sich, der Kegel zieht über die Gruppe. Zorn: aus der Hand lodert eine Fackel | Beide: Kegel hinter den Gegnern (Licht), Stern an der Hand vorn | Kegel weich, zieht über die Gruppe |
| Sacred Flame | sacredflame | Common | 4,7 | eine helle Flamme steigt unter dem Gegner auf. Zorn: dieselbe Flamme schlägt schwarzrot und höher | Beide: Flamme geteilt, Zungen vorn nur am Fuß |  |
| Astral Infusion | astralinfusion | Common | 4,8 | neigt die Hand und gießt Licht über den Schützling, am Boden spritzt es als Krone hoch. Zorn: flüssige Glut läuft über den Gegner | Beide: Guss geteilt, vorn fließt er am Körper herab |  |
| Hymn of Dawn | hymndawn | Common | 4,8 | schlägt den Stab an wie eine Glocke, helle Klangbögen tragen eine halbe Sonne heran. Zorn: die Glocke dröhnt, eine rote Halbsonne reißt den Boden auf | Beide: halbe Sonne geteilt, Strahlen ragen seitlich heraus |  |
| Quiet Vespers | quietvespers | Common | 4,7 | senkt das Haupt und schließt die Flügel, drei Kerzen brennen ruhig auf. Im Zorn fällt dabei die Glut in Schuppen von ihr ab | Licht: Kerzen vorn im Halbkreis um ihn. Zorn: dieselben Kerzen um sie selbst | ruhig, Kerzen schmal |
| Greater Celestial Mend | greatermend | Uncommon | 4,8 | hält den Stern mit gestreckten Armen über sich, er wird groß und geht als Säule auf den Schützling nieder | Licht: Stern vorn, Säule geteilt und vorn schwach. Zorn: Säule vorn, Stoß hinten |  |
| Eternal Radiance | eternalradiance | Uncommon | 4,8 | legt einen Lichtkranz um den Schützling, der viermal atmet. Zorn: ein Feuerreif zieht sich viermal enger | Beide: Ringe geteilt, sie laufen um den Körper |  |
| Cleansing Ray | cleansingray | Uncommon | 4,8 | der Stab zeigt nach oben, ein breiter Lichtschacht wandert über den Schützling und brennt das Dunkel von ihm ab. Zorn: der Strahl kommt rot aus dem Boden | Licht: Strahl geteilt, vorn halb durchsichtig. Zorn: Strahl hinten, Flammenspur vorn |  |
| Seraphic Protection | seraphicprot | Uncommon | 4,8 | zwei Flügel aus Licht wachsen hinter dem Schützling und schließen sich um ihn. Zorn: verbrannte Schwingen klammern den Gegner ein | Beide: Schwingen geteilt, Spitzen schließen vorn, Gesicht frei | Zorn: das Auge auf dem Gegner ist die Debuff-Animation des Spiels |
| Light of Conviction | lightconviction | Uncommon | 4,7 | richtet die Hand aus: ein gerader Strahl fährt in den Gegner. Zorn: der Strahl schneidet rot | Beide: Strahl hinter Mitspielern, Lanze steckt vorn | Zorn: beim kritischen Treffer überstrahlt der Lichtblitz des Spiels den Einschlag |
| Astral Convergence | astralconv | Uncommon | 4,8 | von beiden Seiten treiben zwei Sterne aufeinander zu und werden im Schützling eins. Zorn: zwei Feuerbälle zermalmen den Gegner | Beide: Sterne laufen von hinten zusammen und treffen vorn |  |
| Dawn's Embrace | dawnembrace | Uncommon | 4,8 | zwei Bänder aus Morgenlicht legen sich wie Arme um den Schützling. Zorn: glühende Bänder schnüren den Gegner ein | Beide: Bänder geteilt, sie umschlingen den Körper |  |
| Starbound Promise | starbound | Uncommon | 4,8 | aus ihrer Hand steigt ein Bogen aus sieben verbundenen Sternen über den Schützling und schließt sich mit einem Reif. Zorn: eine glühende Kette spannt sich zum Gegner | Beide: Sternkranz geteilt. Zorn: Kette hinter Mitspielern |  |
| Fractured Halo | fracturedhalo | Uncommon | 4,7 | ihr Heiligenschein wird groß, bekommt Risse und bleibt als kreisende Bruchstücke stehen | Beide: Reif hinter dem Kopf (er gehört dorthin), Splitter vorn | das Auswahlfenster des Spiels dunkelt die Szene ab |
| Twin Stars | twinstars | Uncommon | 4,8 | zwei ungleiche Sterne, gold und blau, tanzen umeinander und klappen nacheinander hinter dem Schützling zu großen Sternen auf. Zorn: zwei Krallenhiebe über Kreuz | Licht: zwei Sterne geteilt mit Fenster. Zorn: Einschläge vorn, Schein hinten |  |
| Patient Light | c3_patientlight | Uncommon | 4,8 | hält ein kleines Licht in beiden Händen, bis es ganz ruhig brennt, und lässt es langsam hinüberschweben. Zorn: die Glut wartet am Gegner und geht dann hoch | Licht: Laterne vorn. Zorn: Laterne vorn, Glut am Boden vorn |  |
| Soulforged Halo | sf_g_soulforgedhalo | Uncommon | 4,8 | zwei Hammerschläge mit dem Stab, ein frisch geschmiedeter Reif sinkt über den Schützling. Zorn: der Reif fliegt als Klinge, hin und zurück | Beide: Reif geteilt über dem Kopf, vordere Kante vor der Stirn |  |
| Starforged Aegis | sf_g_starforgedaegis | Uncommon | 4,8 | acht Sternplatten fügen sich hinter dem Schützling zu einem großen Schild | Beide: Schildstern geteilt mit Fenster fürs Gesicht |  |
| Divine Restoration | divinerest | Rare | 4,8 | breitet Arme und Flügel aus, ein Wasserfall aus Licht und Federn stürzt auf den Schützling. Zorn: eine Feuersäule bricht aus dem Boden | Licht: Ringe geteilt, Säule vorn schwach. Zorn: hohe Flammen hinten, niedrige vorn |  |
| Astral Purification | astralpurif | Rare | 4,8 | ein Brunnen aus Licht steigt aus dem Boden, spült den Schatten nach oben fort. Zorn: ein Geysir aus Glut | Licht: Brunnen geteilt. Zorn: Lavaguss geteilt |  |
| Seraph's Blessing | seraphblessing | Rare | 4,8 | sechs Federn stellen sich als Krone um den Kopf des Schützlings auf. Zorn: ein Sturm schwarzer Kiele nagelt den Gegner fest | Licht: Federkranz geteilt, unten vorn. Zorn: Federn stecken vorn |  |
| Wrathful Judgment | wrathjudg | Rare | 4,8 | ruft ein Urteil über den Gegner: Flügel und Reif aus Licht senken sich auf ihn. Zorn: brennende Schwingen schlagen zu | Licht: Waage vorn und seitlich. Zorn: Hammer vorn, schwingt nach dem Schlag vom Gesicht weg, Stoß hinten | Zorn: der Hammer verdeckt den Gegner nur im Moment des Schlags |
| Celestial Overgrowth | celoverg | Rare | 4,8 | goldene Ranken sprießen am Schützling empor und öffnen fünf Blüten. Zorn: Dornen aus Glut wuchern über den Gegner | Beide: Ranken geteilt, Blüten vorn |  |
| Reforged Halo | reforgedhalo | Rare | 4,8 | greift nach oben, die Bruchstücke fliegen zurück und schließen sich mit einem Schlag zum Ring, das Dunkel fällt ab | Licht: Reif hinter dem Kopf, Funken vorn |  |
| Divine Intervention | divineinterv | Rare | 4,8 | eine große Hand aus Licht senkt sich hinter dem Schützling und birgt ihn. Zorn: eine Faust aus Glut schlägt von oben ein | Licht: Hand hinten hoch über den Schultern, vier Finger greifen vorn. Zorn: Faust vorn, Säule hinten | Zorn: die Faust verdeckt den Gegner für rund eine Zehntelsekunde |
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
| Atonement | atonement | Epic | 4,7 | sinkt auf ein Knie, senkt den Stab; aus ihrem Licht steigen Tropfen auf und fallen auf alle Helden. Der Zorn bröckelt dabei von ihr | Ring geteilt am Boden, Tropfen über den Köpfen | Hauptmoment ist die Haltung und der Ring, wenig Kulisse |
| Harvest of Dawn | harvestdawn | Epic | 4,8 | ein weiter Schnitt mit einer Lichtsichel, goldene Ähren fallen und alles Licht fährt auf einmal ein. Zorn: die Sichel mäht den Gegner nieder | Beide: Ähren vorn, Sichel vorn |  |
| Divine Rebirth | divinerebirth | Legendary | 4,9 | ein Phönix aus Licht steigt hinter dem Schützling auf, breitet die Schwingen aus und löst sich in Federn. Zorn: der Phönix brennt und stürzt herab | Licht: Phönix hinten und hoch, Schwung und Schweif vorn. Zorn: Phönix stürzt vorn herab, Flammen hinten |  |
| A Thousand Years of Light | thousandyears | Legendary | 4,9 | eine Sonnenuhr liegt am Boden, ihr Zeiger läuft durch fünf Stunden, bei jeder schießt ein Strahl hoch. Zorn: die Uhr ist aus Glut und läuft rückwärts | Beide: Säulen geteilt links und rechts neben dem Körper |  |
| Celestial Immortality | celimmortal | Legendary | 4,9 | eine liegende Acht aus Gold umkreist den Schützling, vorn und hinten, sein Körper wird golden. Zorn: dieselbe Schleife aus Glut lässt den Gegner nicht mehr los | Beide: Strahlenkranz hinten, Unendlichkeitsband vorn unterhalb des Gesichts |  |
| Starfall Judgment | starfall | Legendary | 4,9 | reißt die Sterne herunter, einer nach dem anderen schlägt ein. Zorn: brennende Sterne |  |  |
| Astral Benediction | astralbened | Legendary | 4,9 | eine Spirale aus Sternen dreht sich hinter dem Schützling auf und regnet in ihn ein. Zorn: sie saugt als glühender Strudel an ihm | Beide: Sternspirale geteilt, Arme laufen vorn vorbei, Gesicht frei |  |
| Eclipse | eclipse | Legendary | 4,9 | der Mond schiebt sich hinter dem Schützling über die Sonne, die Korona flammt als Ring auf. Zorn: die verfinsterte Sonne stürzt in den Gegner | Licht: Sonne und Mond hinten, hoch über dem Kopf, damit die Scheibe lesbar bleibt. Zorn: schwarze Sonne geteilt, sie trifft |  |

Gemeinsame Mage-Karten in dieser Fassung:

| Karte | Schlüssel | Seltenheit | Note | Handlung | Ebenen (vor und hinter der Figur) | Anmerkung |
|---|---|---|---|---|---|---|
| Arcane Pulse | arcanepulse | Common | 4,7 | flache Hand nach vorn: ein geflügelter Stern schießt los, am Gegner schlagen seine Schwingen links und rechts der Brust auf | Welle hinter Mitspielern, Einschlag vorn |  |
| Mana Barrier | manabarrier | Common | 4,7 | ein Flügelschlag stellt eine Wand aus übereinandergelegten Federn um den Schützling | Federkranz geteilt, niedrige Federn vorn |  |
| Arcane Focus | arcanefocus | Common | 4,7 | führt beide Hände zusammen, um die geschlossene Hand ziehen sich drei Ringe zu einem Lichtpunkt | Ring geteilt um die Hand | klein, sitzt an der Hand |
| Spell Recall | spellrecall | Common | 4,7 | winkt: drei lose Seiten flattern aus der Höhe zurück in ihre Hand | Karten vorn |  |
| Arcane Explosion | arcaneexplosion | Uncommon | 4,8 | breitet die Schwingen aus und schlägt sie zusammen: ein großer Lichtstern sprengt aus dem Boden durch alle Gegner | Blüte hinten, Splitter vorn |  |
| Mana Flow | manaflow | Uncommon | 4,8 | lässt Kraft durch den Körper laufen: zwei gegenläufige Ströme winden sich um sie herum nach oben | Bänder geteilt |  |
| Mystic Protection | mysticprot | Uncommon | 4,8 | legt dem Schützling einen Mantel aus Licht über die Schultern, das Dunkel tropft ab | Mantel geteilt, Gesicht frei |  |
| Arcane Overload | arcaneoverload | Rare | 4,8 | überlädt sich: Risse aus Licht laufen über den Körper, dann springt alles in einem Strahlenkranz ab | Risse vorn, Stern hinten |  |
| Spell Mastery | spellmastery | Epic | 4,8 | schlägt vor sich ein großes Buch aus Licht auf, Seiten blättern, das Siegel steigt aus ihm | Siegel hinten, Tafeln vorn |  |

## Noten Thief (`card_anim/thief.js`)

64 Karten, davon 8 gemeinsame mit eigener Geste. Je Karte 5 bis 8 Bilder vergrößert angesehen, nach den Korrekturen neben den Thornwarden-Karten gleicher Seltenheit. Ebenen mit drei Mitspielern und drei Gegnern durchgesehen: Tür der Golden Opportunity verbreitert, Fat Purse größer und rot statt sackfarben. Hiebe nach Regel 1f durchgesehen: Cutpurse schlägt jetzt von oben statt von unten. Dazu Nacht mit zwei Helden (jede zweite Achtergruppe im Video) und Stichprobe mit 4 Helden. Eigenbewertung durch den Zeichner.

| Karte | Schlüssel | Seltenheit | Note | Handlung | Ebene | Anmerkung |
|---|---|---|---|---|---|---|
| Coin Toss | cointoss | Common | 4,7 | schnippt die Münze mit dem Daumen hoch, der Blick folgt, er klatscht sie auf den Handrücken und schaut nach | vorn | kleine Geste, trägt die große Münze |
| Light Fingers | lightfingers | Common | 4,8 | drei blitzschnelle Griffe in die Luft, jedes Mal steckt eine Münze mehr zwischen den Fingern | vorn |  |
| Quick Trade | quicktrade | Common | 4,7 | wirft eine Münze fort, auf derselben Bahn kommt eine blaue Energiekugel zurück in die Hand | vorn |  |
| Distraction | distraction | Common | 4,8 | lässt eine große Münze an der Kette pendeln, die Köpfe der Gegner gehen mit | vorn |  |
| Stolen Pouch | stolenpouch | Common | 4,7 | zieht einen prallen Beutel aus dem Mantel, wirft ihn hoch, wiegt ihn und lässt ihn über die Schulter in den Sack fallen | vorn |  |
| Duck and Roll | duckroll | Common | 4,8 | rollt sich über die Schulter ab, Staub fliegt, er kommt hinter dem Beutesack wieder hoch | vorn |  |
| Tripwire | c3_tripwire | Common | 4,8 | spannt dem Gegner einen Draht vor die Füße: zwei Pflöcke fahren in den Boden, die Schnur schnellt stramm und singt | vorn |  |
| Rabbit's Foot | th2_rabbitsfoot | Common | 4,8 | reibt die Hasenpfote an der Backe, grüner Klee schießt um seine Füße auf | vorn |  |
| Lucky Dodge | th2_luckydodge | Common | 4,8 | wirft einen großen Würfel vor das Ziel und duckt sich dahinter: der Schlag prallt am Würfel ab | vorn |  |
| Pickpocket | pickpocket | Common | 4,8 | rempelt den Gegner an und hat danach seinen Beutel in der Hand | vorn |  |
| Gilded Jab | tcheapshot | Common | 4,7 | gerader Faustschlag, die Goldringe drücken ein Münzmuster ein | vorn |  |
| Knucklebones | th2_knucklebones | Common | 4,7 | zwei Knochen hüpfen einmal auf und schlagen von unten ein | vorn |  |
| Stab | stab | Common | 4,7 | kurzer Stich von unten unter die Rippen, eine Münze springt heraus | vorn | schlicht |
| Precision | precision | Common | 4,8 | zielt über den Daumen und schnippt die Münze wie ein Geschoss genau ins Ziel | vorn |  |
| Evade | evade | Common | 4,7 | springt mit angezogenen Beinen über den Hieb hinweg | vorn |  |
| Vanish | vanish | Common | 4,8 | wirft den Sack hin und taucht kopfüber hinein: nur zwei Augen schauen aus der Öffnung | geteilt |  |
| Loaded Dice | loadeddice | Uncommon | 4,7 | schüttelt die Würfel am Ohr, wirft sie hin: sie taumeln und kippen beide schwer auf die Sechs | vorn |  |
| Shadow Investment | shadowinvest | Uncommon | 4,8 | sät eine Münze in seinen Schatten, ein violetter Dolch wächst daraus, er pflückt ihn | geteilt |  |
| Smokescreen Escape | smokeescape | Uncommon | 4,7 | zündet eine Rauchkugel an der Laterne, wirft sie dem Gegner vor die Füße und macht sich mit dem Sack davon | geteilt |  |
| Snare Purse | c3_snarepurse | Uncommon | 4,8 | legt einen fetten Beutel als Köder hin, die Schlinge ringsum zieht sich stramm | vorn |  |
| Sticky Fingers | c3_stickyfingers | Uncommon | 4,8 | klebrige Honigfäden schnellen aus den Fingern, haften am Gegner und reißen ihm etwas ab | vorn |  |
| Side Bet | th2_sidebet | Uncommon | 4,7 | schiebt Spielchips hinüber: sie stapeln sich vor dem Ziel, obendrauf landet der Würfel | vorn |  |
| Gilded Edge | sf_gift_th_off | Uncommon | 4,8 | zieht eine Münze die Klinge entlang: hinter ihr wird der Stahl zu Gold | vorn |  |
| Lucky Buckler | sf_gift_th_def | Uncommon | 4,7 | reißt einen kleinen runden Schild hoch, ein Würfel prallt daran ab und bleibt liegen | vorn |  |
| Cheap Shot | cheapshot | Uncommon | 4,7 | dreht sich ein und rammt mit dem ganzen Beutesack auf dem Rücken | vorn | schlicht |
| Cutpurse | cutpurse | Uncommon | 4,8 | schneidet drei Beutel vom Gürtel: jeder fällt und platzt auf | vorn |  |
| Mug | mug | Uncommon | 4,8 | Holzkeule von oben auf den Schädel: der Gegner sackt zusammen und sieht Sterne | vorn |  |
| Greedy Strike | greedystrike | Uncommon | 4,8 | sticht zu und dreht: das Gold rinnt an der Klinge entlang in seine Hand | vorn |  |
| Let It Ride | th2_letitride | Uncommon | 4,8 | tritt einen großen Würfel los; steigt er wieder hoch, kracht er noch einmal herunter | vorn |  |
| Hot Hand | th2_hothand | Uncommon | 4,8 | schlägt mit der brennenden flachen Hand zu: der glühende Abdruck bleibt stehen | vorn |  |
| Dirty Trick | dirtytrick | Uncommon | 4,7 | lässt Murmeln und Münzen unter die Füße kullern: der Gegner rutscht aus | vorn |  |
| Fence the Goods | fence | Rare | 4,8 | packt die Beute aus: Kelch, Leuchter und Krone wandern im Bogen hinaus, ein Schwall Münzen kommt zurück in den Sack | vorn |  |
| Vault Door | vault | Rare | 4,8 | zieht eine Tresortür vors Ziel, dreht das Rad, vier Riegel fahren heraus | vorn |  |
| Payday | thiefpayday | Rare | 4,8 | wirft eine Handvoll Münzen in die Luft: rechts und links wachsen die Stapel, einer höher als der andere | geteilt |  |
| Dead Man's Treasure | deadmanstreasure | Rare | 4,9 | tritt eine Schatztruhe auf: im blauen Schein steigt ein Schädel mit Edelsteinen in den Augen heraus | geteilt |  |
| Golden Opportunity | goldenopp | Rare | 4,8 | dreht einen goldenen Schlüssel in der Luft, hinter ihm geht eine Tür aus Licht auf | geteilt |  |
| Spring Blade | c3_springblade | Rare | 4,8 | tritt die Feder der Klinge hinein: Platte zuschlagen, die Klinge springt zur Probe heraus, wird gespannt | vorn |  |
| Sore Loser | th2_soreloser | Rare | 4,8 | der Würfel zeigt die Eins: er stampft auf, Dampf fährt aus der Kapuze | vorn |  |
| Weighted Die | th2_weighteddie | Rare | 4,8 | klopft ein Bleigewicht in den Würfel: er fällt wie ein Amboss herunter und liegt auf der Sechs | vorn |  |
| Golden Dagger | goldendagger | Rare | 4,8 | springt hoch und stößt den goldenen Dolch von oben hinein, Strahlen brechen heraus | vorn |  |
| Dirty Money | dirtymoney | Rare | 4,8 | holt tief aus dem Sack und schleudert eine Ladung verschmierter Münzen: grüner Dreck, Fliegen | vorn |  |
| Snake Eyes | th2_snakeeyes | Rare | 4,8 | wirft zwei Würfel: sie werden zu den Augen einer goldenen Schlange, die zubeißt | vorn |  |
| Prepare | prepare | Rare | 4,7 | jongliert Dietrich, Münze und Dolch und schnappt sich zwei davon | vorn | Gegenstände recht klein |
| Fat Purse | fatpurse | Epic | 4,9 | stellt den Beutesack ab, der schwillt höher als er selbst; er lehnt sich dran und klopft drauf | geteilt |  |
| Gem Dealer | gemdealer | Epic | 4,8 | wirft einen Rohstein hoch, spaltet ihn mit dem Dolch, der Edelstein bleibt funkelnd in der Luft stehen | vorn |  |
| High Roller | highroller | Epic | 4,8 | setzt sich mit Schwung den Zylinder auf und wirft einen einzigen großen Würfel | vorn |  |
| Riches to Power | richespower | Epic | 4,8 | die Faust wird zu Gold: er stößt sie nach oben, Münzen steigen in einer Spirale mit | geteilt |  |
| Black Market Deal | blackmarket | Epic | 4,8 | klappt hinter sich einen Marktstand auf: gestreifte Plane, Laternen, vorn die Kiste mit Ware | geteilt | öffnet im Spiel ein Fenster, das die letzten Augenblicke verdeckt |
| Decoy Chest | c3_decoychest | Epic | 4,8 | schiebt dem Gegner eine Truhe hin: der Deckel klappt auf, Augen und Zähne blitzen, zu | vorn |  |
| Grand Theft | c3_grandtheft | Epic | 4,8 | wirft ein Fangseil, angelt dem Gegner die Krone vom Kopf und setzt sie sich selbst auf | vorn |  |
| Hot Dice | th2_hotdice | Epic | 4,8 | bläst in die Faust: zwei Würfel fangen Feuer und umkreisen ihn als Flammenring | geteilt |  |
| All In | th2_allin | Epic | 4,8 | schiebt alles, was er hat, mit dem ganzen Arm nach vorn: Stapel, Chips, Würfel | vorn |  |
| Grand Larceny | larceny | Epic | 4,8 | saust maskiert dreimal durch den Gegner, vor, zurück, vor, und nimmt jedes Mal ein größeres Stück mit | vorn |  |
| Midas Touch | midas | Epic | 4,9 | legt die goldene Hand auf: der Gegner erstarrt zu Gold, dann springt die Schicht ab | vorn |  |
| Smoke Bomb | smokebomb | Epic | 4,8 | lässt eine Reihe kleiner Rauchkugeln über den Boden hüpfen, vor jedem Gegner geht eine hoch, er taucht hinter der letzten ab | geteilt |  |
| The King's Vault | kingsvault | Legendary | 4,9 | stampft auf: Goldbarren schlagen hinter ihm Reihe um Reihe zur Pyramide auf, die Krone fällt obenauf | geteilt |  |
| Golden Contract | goldencontract | Legendary | 4,8 | entrollt den Vertrag, unterschreibt mit großem Schwung, drückt das Siegel darauf | vorn |  |
| The Golden Empire | goldenempire | Legendary | 4,9 | hebt den Arm: hinter ihm wächst ein goldenes Schloss aus dem Boden, das Banner entrollt sich | geteilt |  |
| House of Traps | c3_houseoftraps | Legendary | 4,9 | reißt an den Schnüren in seiner Faust: vor jedem Gegner klappt ein Fangeisen auf, Stacheln fahren hoch | vorn |  |
| Lady Luck | th2_ladyluck | Legendary | 4,9 | die Eins wird zur Sechs: ein riesiges Kleeblatt öffnet sich hinter ihm, ein Heiligenschein schwebt über der Kapuze | geteilt |  |
| Shared Fortune | th2_sharedfortune | Legendary | 4,8 | wirft seine Münze hinter die Gruppe: ein Glücksrad dreht sich, zu jedem Helden fliegt ein eigener Würfel | geteilt |  |
| King's Ransom | kingsransom | Legendary | 4,8 | fesselt den Gegner Schlag um Schlag: Kette, Kette, dann das gekrönte Schloss | vorn |  |
| Millionaire's Gambit | millionaire | Legendary | 4,8 | wirft erst Goldstücke, dann Edelsteine: jeder Einsatz größer, der letzte ist ein Diamant | vorn |  |
| Break the Bank | th2_breakbank | Legendary | 4,9 | der Beutesack kracht gegen eine Tresortür vor dem Gegner: sie birst, das Gold bricht heraus | vorn |  |

## Noten Barbarian (`card_anim/barbarian.js`)

66 Karten, je Karte 6 bis 9 Bilder vergrößert neben den Thornwarden-Karten gleicher Seltenheit angesehen. Nach der Durchsicht im Hauptchat neu: Blutwoge (bricht mit Krone, vorn und hinten geteilt), Schreie (volle Bögen aus dem offenen Mund, Boden geht mit), Drehungen (voller Rundschlag der Axt statt gestauchter Figur). Alle Karten im Video mit drei Gegnern und Mitspieler, abwechselnd Wald und Nacht; fünf Karten in den Wutstufen 1 bis 3. Eigenbewertung durch den Zeichner. 23.12. Axtführung nach Regel 1f neu: alle Axtschläge kommen von oben oder schräg über die Schulter (kein Rundschlag aus der Hüfte mehr), beide Fäuste am Stiel, Blatt vor dem Gegner; Ebenen aller 66 Karten mit Mitspieler und drei Gegnern nachgemessen (mindestens die Hälfte des Effekts sichtbar, meist über 60 %).

| Karte | Schlüssel | Seltenheit | Note | Handlung | Anmerkung |
|---|---|---|---|---|---|
| Axe Cleave | axecleave | Common | 4,8 | knapper Hieb über die Schulter, schräg nach unten | knapper Hieb über die Schulter, schräg nach unten, beidhändig |
| Reckless Swing | recklessswing | Common | 4,9 | dreht sich einmal ganz mit der Axt, trifft, und der Schwung reißt ihn selbst aus dem Stand | Axt kreist über dem Kopf, der Hieb reißt ihn mit |
| Blood Rush | bloodrush | Common | 4,7 | ballt die Faust vor sich, das Blut schießt durch den Arm bis in die Brust, dann reißt er die Faust hoch | Adern am Arm klein, der Farbsaum trägt den Moment |
| Savage Roar | savageroar | Common | 4,8 | beugt sich vor und brüllt die Gegner an, der Schall rollt flach über den Boden zu ihnen | Axt aufrecht zur Seite gestellt |
| Deep Wound | deepwound | Common | 4,8 | schlägt von oben ein und zieht die Klinge nach unten durch: die Wunde klafft und tropft weiter | Überkopfschlag, dann zieht er die Klinge nach unten durch |
| Blood Feast | bloodfeast | Common | 4,9 | zieht eine Keule vom Gürtel, beißt ab, kaut, wirft den Knochen weg |  |
| Wild Charge | wildcharge | Common | 4,8 | senkt den Kopf wie ein Stier und rammt das Ziel mit der Schulter weg | Axt quer in beiden Händen, Schulter voran |
| War Cry | bwarcry | Common | 4,8 | setzt das Kriegshorn an und bläst, die Töne steigen schräg nach oben und zünden die Schneiden der Axt |  |
| Bloodletting | bloodletting | Common | 4,8 | legt die Axt quer und zieht den Unterarm über die Schneide: es tropft, die Lache unter ihm glüht auf |  |
| Bloodied Advance | bloodiedadv | Common | 4,8 | stapft heran, jeder Tritt lässt einen blutigen Abdruck, dann hakt er die Axt ein und zieht das Ziel zu sich | Überkopfschlag und Rückzug |
| Thunderous Bellow | wc_bellow | Common | 4,8 | stampft auf und brüllt nach oben: die Erschütterung läuft unter den Gegnern durch und wirft Brocken hoch | stößt das Stielende auf den Boden |
| Open Veins | bb_openveins | Common | 4,7 | fängt das Blut an seinem Arm in der Faust und schleudert es dem Ziel ins Gesicht |  |
| Bloodletter | bloodletter | Uncommon | 4,8 | reißt die Klinge von unten hoch: aus der Wunde steigt eine Blutfontäne und regnet nieder | schräger Hieb, tief durchgezogen |
| Unrelenting Rage | unrelenting | Uncommon | 4,8 | ballt die Faust, sie fängt Feuer, er hält sie hoch und lässt nicht nach |  |
| Berserker's Charge | berserkcharge | Uncommon | 4,8 | schleift die Axt funkenschlagend hinter sich her und schlägt aus dem Lauf über Kopf zu | Sprung mit Überkopfschlag |
| Intimidating Presence | intimidating | Uncommon | 4,8 | tritt vor, senkt den Kopf und starrt: hinter ihm wächst sein Schatten, die Gegner weichen | nachts mit rotem Rand nachgebessert |
| Blood Pact | bbloodpact | Uncommon | 4,8 | schneidet sich in die Hand und schlägt sie auf den Boden: der Blutkreis leuchtet, zwei Runen steigen auf |  |
| Bone Crusher | bonecrusher | Uncommon | 4,8 | dreht die Axt auf den Rücken und drischt sie flach wie einen Hammer nieder, Knochen splittern |  |
| Last Stand | blaststand | Uncommon | 4,8 | drei Pfeile stecken in seiner Brust; er spannt sich an und sie brechen heraus |  |
| Blood Recovery | bloodrecovery | Uncommon | 4,8 | zieht vergossenes Blut mit der Hand vom Boden zurück in sich hinein, die Wunde an der Brust schließt sich |  |
| Brutal Drag | brutaldrag | Uncommon | 4,9 | wirft eine Hakenkette aus der Faust und reißt das Ziel mit beiden Armen zu sich, er selbst bleibt stehen |  |
| Blood for Blood | bloodforblood | Uncommon | 4,8 | schlägt sich mit der Faust an die Brust: das Blut spritzt heraus und kreist um ihn |  |
| Scent of Blood | c3_scentblood | Uncommon | 4,8 | reckt die Nase vor und wittert: rote Duftfäden ziehen von den Gegnern zu ihm |  |
| Bloodforged Fury | sf_gift_bb_off | Uncommon | 4,8 | legt die Axt quer und zieht den Wetzstein über die Schneide, Funken sprühen, die Schärfe blitzt |  |
| Bloodforged Resolve | sf_gift_bb_def | Uncommon | 4,8 | stößt den Axtstiel auf und brüllt den Schildwall herbei: vor jedem Helden stellt sich ein gehörnter Helm auf Stahl | Schild steht vor den Beinen |
| Echoing Cleave | wc_echocleave | Uncommon | 4,8 | ein Hieb, und der Schrei schlägt ihn noch einmal: ein Abbild aus Schall holt hinter ihm nach | schräger Hieb |
| Rally the Warband | wc_rally | Uncommon | 4,8 | reißt die Axt mit beiden Händen in die Höhe, hinter jedem Helden schießt ein Feldzeichen aus dem Boden |  |
| Executioner's Axe | execaxe | Rare | 4,9 | hebt die Axt langsam mit beiden Händen, die Schneide blitzt, dann fällt sie senkrecht | steiler Fall von ganz oben |
| Blood Rage | bloodrage | Rare | 4,8 | schüttelt den Kopf, bis er brennt: eine große Flamme steht hinter dem Schädel |  |
| Rampage | brampage | Rare | 4,8 | Amoklauf: erst das Stielende in den Leib, dann hört die Schneide nicht mehr auf | schneller Einhandhieb statt Stoß mit dem Stielende, freier Arm schwingt gegen |
| Bloodlust | bbloodlust | Rare | 4,8 | leckt das Blut von der Klinge, dann schlagen drei Kraftwellen durch ihn |  |
| Fearless | fearless | Rare | 4,8 | breitet die Arme aus und brüllt mit offener Brust: die Schattenhände der Angst zerstieben an ihm |  |
| Carnage | carnage | Rare | 4,9 | springt hoch und schlägt ein, alles rundum wird rot |  |
| Blood Transfusion | transfusion | Rare | 4,7 | zwei Herzen: das Blut läuft vom schwachen in das starke, der Schlag geht durch den ganzen Körper | zwei Herzen sind Bildzeichen, aber in den Händen gehalten |
| Unstoppable | bunstoppable | Rare | 4,9 | eine Mauer wächst vor ihm hoch, er geht mit der Schulter hindurch |  |
| Blood-Crazed Charge | crazedcharge | Rare | 4,9 | wirbelt als Kreisel quer durchs Feld und reißt das Ziel im Schwung herum | zwei Kreise über dem Kopf, dann der Hieb |
| Ruinous Cleave | ruinouscleave | Rare | 4,9 | der Hieb öffnet alle Wunden auf einmal: das Blut springt in die Klinge, sie glüht auf | schräger Hieb, lange tief gehalten |
| Tear Open | c3_tearopen | Rare | 4,7 | packt mit der bloßen Faust zu und reißt die Wunde quer auf | Axt hoch erhoben, die freie Hand reißt; Statuskachel daneben zieht den Blick |
| Blood Howl | wc_howl | Rare | 4,9 | wirft den Kopf in den Nacken und heult: hinter ihm geht ein roter Mond auf, den Gegnern tropft das Blut |  |
| Rising Chorus | wc_chorus | Rare | 4,9 | stimmt den Kriegsgesang an: zwei Ahnen aus Licht singen links und rechts hinter ihm mit, Wärme strömt zu den Helden |  |
| Sanguine Cleave | bb_sanguine | Rare | 4,8 | streift sein Blut über die Klinge und schlägt aus der Ferne: eine rote Sichel fliegt los | Hieb über die Schulter im Stand, das Blut fliegt aus der Schneide zum Gegner |
| Blood Tide | bb_bloodtide | Rare | 4,8 | hebt die Arme: hinter ihm steigt eine Blutwoge auf und legt sich um seine Beine |  |
| Mountain Splitter | mountainsplit | Epic | 4,9 | springt hoch und spaltet den Boden: der Riss läuft unter dem Ziel durch, zwei Felsplatten klappen auf |  |
| Endless Fury | endlessfury | Epic | 4,8 | stampft auf, ein Feuerring schließt sich um ihn und dreht sich |  |
| Bloodstorm | bloodstorm | Epic | 4,8 | Klingensturm unter einer Blutwolke: jeder Treffer lässt es stärker regnen | Kreis über dem Kopf in den Hieb |
| Berserker's Heart | berserkheart | Epic | 4,8 | greift sich an die Brust: das brennende Herz schlägt sichtbar, zwei Hörner aus Glut wachsen über ihm |  |
| Rupture | rupture | Epic | 4,8 | rammt die Speerspitze hinein, hält einen Atemzug, dann platzt die Wunde von innen auf | beidhändiger Stich mit der Dornspitze |
| Warpath | warpath | Epic | 4,7 | zieht sich mit der Hand die Kriegsbemalung durchs Gesicht, sie leuchtet; dann brüllt er drei Krallenspuren in die Luft | Krallen ziehen kurz über die Axtklinge |
| Blood Reaper | bloodreaper | Epic | 4,9 | Schnitter: die Axt greift hinter das Ziel und mäht zu ihm zurück, eine riesige rote Sense folgt der Klinge | Hieb und Rückzug mit der Klinge |
| Blood-Soaked Frenzy | soakedfrenzy | Epic | 4,7 | hält die blutige Axt über sich, das Blut läuft über Haar, Gesicht und Brust, darunter glühen die Augen auf | Axt waagerecht, Energiekugeln frei |
| Butcher's March | butchermarch | Epic | 4,7 | Schlachter: kurze Beilhiebe senkrecht von oben, bei jedem Schritt zieht er das Stück näher | schnelle Einhandhiebe |
| Reclaim the Blood | reclaimblood | Epic | 4,8 | kniet nieder, das Blut fließt von allen Seiten in seine offene Hand und wird dort zum Herzen, er drückt es an die Brust |  |
| Ironless Berserker | ironless | Epic | 4,9 | spannt sich an und sprengt die eigene Rüstung vom Leib: Brustplatte, Schulterstücke und Schienen fliegen |  |
| Unquenchable Blood | unquenchable | Epic | 4,8 | leert einen Kelch, der nicht leer wird: es läuft über, über Bart und Brust, und der Durst bleibt | trinkt aus der freien Hand, Kelch vor dem Bart |
| Blood Reservoir | reservoir | Epic | 4,8 | zerschlägt den gefüllten Krug vor sich am Boden: das Blut steigt als Schildkuppel um ihn auf |  |
| Call of the Clans | wc_clans | Epic | 4,9 | rammt die Axt in den Boden und bläst zum Krieg: hinter jedem Helden wachsen zwei Banner, die Klingen glühen |  |
| Warlord's Rhythm | wc_rhythm | Epic | 4,8 | setzt eine Kriegstrommel vor sich und schlägt mit beiden Fäusten den Takt, jeder Schlag geht als Welle über den Boden |  |
| Worldbreaker | worldbreaker | Legendary | 4,9 | der Hieb, der die Welt spaltet. Sprung aus dem Bild, Einschlag, die Erde bricht in Schollen auf, Licht aus der Tiefe |  |
| Unbound Berserker | unbound | Legendary | 4,9 | Ketten legen sich um Arme und Brust und halten ihn fest, er zerreißt sie; die Glieder fliegen, rote Glut bricht aus |  |
| Feast of Blood | feastofblood | Legendary | 4,8 | sinkt mit offenen Armen auf ein Knie: das Blut aller Gegner strömt in ihn, dann steht er auf, hell und heil |  |
| Apocalypse | apocalypse | Legendary | 4,9 | die Axt steht in Flammen; hinter den Zielen steigt ein brennender Schädel auf |  |
| Avatar of Rage | avatarrage | Legendary | 4,9 | er wird zum Zorn selbst: hinter ihm richtet sich ein gehörnter Riese aus Glut auf und brüllt mit ihm | Hörner rahmen die Energiekugeln, verdecken sie nicht |
| Blood Apocalypse | bloodapoc | Legendary | 4,9 | ein Meer aus Blut steigt hinter dem Ziel auf und spült es ihm vor die Axt |  |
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
| Trident Jab | gquickjab | Common | 4,7 | geduckt: ein kurzer schneller Stich schräg von unten, drei Lichtpunkte an den Zinken | bewusst knapp, drei kurze Stiche |
| Challenge the Crowd | gchallcrowd | Common | 4,8 | schlägt mit dem Schaft auf den Schild und winkt die Gegner heran |  |
| Arena Veteran | gveteran | Common | 4,8 | zieht den Helm gerade, der Busch schlägt aus, alter Lorbeer wächst um ihn |  |
| Finishing Move | gfinishing | Common | 4,7 | Sprung über das Ziel, der Dreizack nagelt es am Boden fest und bleibt einen Augenblick stecken |  |
| Shield Slam | gshieldbash | Common | 4,8 | der Schild prallt mit der ganzen Fläche auf, sein Stern bleibt als Abdruck stehen |  |
| Crowd Pleaser | c3_crowdpleaser | Common | 4,8 | wirbelt den Dreizack über der Hand, sticht zu, und die Ränge werfen Rosen und Münzen |  |
| Throw the Gauntlet | c3_gauntlet | Common | 4,8 | zieht den Panzerhandschuh und wirft ihn dem Gegner vor die Füße |  |
| Lunge | c3_lunge | Common | 4,8 | tiefer Ausfallschritt, der ganze Körper streckt sich in eine Linie |  |
| Riposte | griposte | Uncommon | 4,8 | lenkt den Hieb am Schild vorbei und stößt mit dem Schaftende nach, zwei Klingenlichter kreuzen sich |  |
| Combat Momentum | gcombatmom | Uncommon | 4,8 | tänzelt links, rechts, der Schild lädt sich blau auf und ein Blitz springt vom Rand in den Dreizack |  |
| Gladiator's Challenge | gglchallenge | Uncommon | 4,8 | senkt den Dreizack und zeigt der Reihe nach auf die Gegner, dann rammt er ihn neben sich in den Sand |  |
| Punishing Blow | gpunishing | Uncommon | 4,7 | reißt den Schild über den Helm und schmettert ihn mit der Kante herunter |  |
| Sandstorm Tactics | gsandstorm | Uncommon | 4,8 | tritt Sand hoch und dreht den Umhang: ein Wirbel verschluckt ihn, nur der Dreizack blitzt heraus |  |
| Duelist's Rhythm | gduelist | Uncommon | 4,8 | schlägt den Takt: Schaft, Schild, Schaft. Jeder Schlag wirft einen Ring, der letzte zwei gekreuzte Klingenlichter |  |
| Arena Bloodshed | gbloodshed | Uncommon | 4,8 | bohrt den Dreizack hinein und zieht das Blut am Schaft entlang zu sich |  |
| Unshaken | gunshaken | Uncommon | 4,8 | stemmt sich ein, drei Druckwellen brechen an ihm, hinter ihm steht der Fels |  |
| Momentum Breaker | gmombreaker | Uncommon | 4,9 | sprengt die eigene Deckung ab: blaue Schildsplitter schießen mit dem Stich ins Ziel |  |
| Shieldstrike | gshieldstrike | Uncommon | 4,8 | drei Schilde aus Licht laufen ihm voraus, der echte schlägt als letzter ein |  |
| Tactical Opening | gtactical | Uncommon | 4,7 | zeichnet mit den Zinken einen Plan in den Sand: Linie, Pfeil, Kreuz beim Gegner | Linie im Sand, ruhigste Karte der Klasse |
| Prize Fighter | c3_prizefighter | Uncommon | 4,8 | fängt mit dem Schild den Preis der Ränge: ein praller Beutel plumpst hinein, Münzen spritzen |  |
| False Opening | c3_feint | Uncommon | 4,8 | lässt eine Lücke: sein Trugbild öffnet links die Deckung, er selbst steht geduckt rechts dahinter |  |
| Press the Advantage | c3_press | Uncommon | 4,7 | zwei Stöße hintereinander treiben den Gegner zurück, Pfeile aus Licht laufen am Boden mit | zweiter Stoß nur wenig anders |
| Crowd's Verdict | sf_gift_gl_off | Uncommon | 4,8 | stößt den Dreizack zum Himmel, die Ränge richten: ein goldener Dreizack fällt auf das Ziel | goldener Dreizack kommt kurz hinter der Lebensleiste hervor |
| Gilded Scutum | sf_gift_gl_def | Uncommon | 4,8 | ein vergoldetes Scutum fällt vom Himmel und steht vor ihm im Sand |  |
| Champion's Strike | gchampstrike | Rare | 4,8 | Meisterstoß: hoher Sprung, goldener Dreizack, beim Aufprall springt der Siegerkranz auf |  |
| Iron Gladiator | gironglad | Rare | 4,9 | schlägt mit der Faust auf Helm und Brust: Eisen legt sich Platte um Platte auf ihn, hinter ihm steht der große Helm |  |
| Arena Dominance | garenadom | Rare | 4,8 | pflanzt das Banner der Arena, dreht den Dreizack zu den Rängen, alle Gegner sehen her |  |
| Bloodied Champion | gbloodchamp | Rare | 4,8 | blutender Gladiator senkt den Kopf und rammt den Helm hinein |  |
| Perfect Defense | gperfectdef | Rare | 4,9 | Schild steht, Facette um Facette schließt sich ein Diamant um ihn | vordere Facetten als klares Glas vor ihm, hintere dahinter |
| Gladiator's Endurance | gendurance | Rare | 4,8 | geht erschöpft in die Knie, das Herz schlägt zweimal, er drückt sich am Dreizack hoch | Umriss pocht statt Pulslinie |
| Crushing Counter | gcrushcounter | Rare | 4,8 | blockt, geht tief und reißt den Schild von unten hoch: das Ziel hebt ab |  |
| Battle Adaptation | gadapt | Rare | 4,8 | dreht den Schild einmal um die Hand: Rot läuft links herum, Blau rechts herum |  |
| Shield Explosion | gshieldexpl | Rare | 4,9 | rammt den Schild hinein, seine ganze Kraft platzt in Ringen und Platten nach außen |  |
| Sponsor's Favor | c3_sponsor | Rare | 4,8 | unterschreibt: der Vertrag rollt sich auf, das Siegel klatscht darauf, Goldstücke folgen |  |
| Single Combat | c3_single | Rare | 4,8 | wirft den Handschuh, um beide schließt sich ein brennender Kreis im Sand |  |
| To the Death | c3_todeath | Rare | 4,8 | küsst die Schneide, zieht eine Linie in den Sand: bis hierher, bis zum Tod. Ein Schädel steigt vor ihm aus der brennenden Linie | Schädel mit gekreuzten Dreizacken steigt vor ihm aus der brennenden Linie |
| Testudo | gtestudo | Rare | 4,8 | Schildkröte: vor ihm, über ihm, neben ihm rasten rote Scuta ein, bis nur Speerspitzen herausschauen |  |
| Colosseum Champion | gcolosseum | Epic | 4,8 | hebt den Pokal, hinter ihm wächst die Tribüne | Pokal vor dem Schild, Tribüne ragt über Kopf und Seiten hinaus |
| Endless Duel | gendlessduel | Epic | 4,8 | Duell ohne Ende: jeder Treffer zieht eine Schleife der liegenden Acht um beide, die letzte schließt sie |  |
| Unbreakable Champion | gunbchamp | Epic | 4,9 | der goldene Schild rastet vor ihm ein, dreimal prallt etwas ab, die Krone setzt sich darauf | goldener Riesenschild steht vor ihm, Krone sitzt auf dem Schildrand |
| Crowd's Roar | gcrowdroar | Epic | 4,9 | breitet die Arme aus, der Jubel der Ränge läuft als Welle von links nach rechts und trägt ihn hoch | erste Reihe jubelt vor ihm, zwei Reihen dahinter |
| Grand Counter | ggrandcounter | Epic | 4,8 | drei Klingen prallen in den Schild, er wirft sie zurück und stößt selbst hinterher |  |
| Arena Execution | garenaexec | Epic | 4,8 | Hinrichtung: er springt, über ihm fällt das Beil der Arena in einer Linie mit dem Dreizack | Beil schlägt vor dem Gegner ein |
| Master of Combat | gmaster | Epic | 4,8 | Stich links, Stich rechts, beide bleiben als Lichtbilder stehen, dann stößt er den glühenden Dreizack hoch |  |
| Counterhit | gcounterhit | Epic | 4,8 | aus dem Schild fahren Stacheln, ein fremdes Schwert zerbricht daran |  |
| Coup de Grâce | c3_coup | Epic | 4,8 | Gnadenstoß: alles hält still, ein einzelner senkrechter Lichtstrich, dann rieseln Rosenblätter und eine Krone rollt |  |
| Thumbs Down | c3_thumbs | Epic | 4,9 | streckt die Faust vor und wartet auf das Urteil: neben dem Duellgegner ruckt der Daumen; zeigt er nach unten, stürmt er los und vollstreckt, sonst zeigt er nach oben | Daumen dreht je nach Ausgang, danach vollstreckt er selbst |
| King of the Arena | gking | Legendary | 4,9 | legt den roten Königsmantel um, die Krone sinkt auf den Helm, hinter ihm steht der Thron | Krone fällt kurz hinter den Energiekugeln |
| Final Showdown | gshowdown | Legendary | 4,9 | letzter Akt: zwei Gladiatoren aus Licht laufen gegeneinander, Blitze zwischen ihnen, dann reißt der Stoß alles auf |  |
| The People's Champion | gpeople | Legendary | 4,8 | kniet ab, die Ränge werfen Herzen, sie schließen einen Kreis um ihn und werden zu Schilden aus Licht | Herzenkreis vorn und hinten geteilt, erste Reihe vor ihm |
| Titan's Shieldstrike | gtitanstrike | Legendary | 4,9 | der Schild wächst zum Turm aus Gold und schiebt die ganze vordere Reihe | Riesenschild prallt vor dem Gegner auf, gibt ihn schnell wieder frei |
| Undefeated | c3_undefeated | Legendary | 4,8 | Lorbeerkranz und roter Stern stehen über ihm, das Band wickelt sich um ihn, er stößt den Dreizack in den Himmel |  |
| Sudden Death | c3_sudden | Legendary | 4,9 | Himmel zu: ein Blitz schlägt zwischen beide, hinter jedem steht der Tod in der Kapuze, beide blicken in die Mitte. Der des Gegners fährt einmal durch ihn hindurch | Kapuzenschädel neben beiden Duellanten, der des Gegners fährt durch ihn hindurch |
| Unbreachable | gunbreach | Legendary | 4,8 | hinter ihm schließt sich ein eisenbeschlagenes Tor, der Schild ist das Schloss | hüfthohe Torflügel und Balken vor ihm, Torbogen dahinter |

## Noten Buddy

| Karte | Schlüssel | Note | Anmerkung |
|---|---|---|---|
| Buddy | __buddy, buddy<n> | 4,7 | ein Eintrag für alle Figuren (`card_anim/buddy.js`): Held beugt sich zum Messingroboter hinunter, das Herz steigt zur Brust und geht in ihn über, er richtet sich auf. Gesichter bleiben frei, geprüft an acht Figuren. Buddy-Karten vom Typ Attack behalten den Schlag der Klasse. |

Funke, Blitz und Kartenflug starten an Hand oder Werkzeug (`heroHandPt` in `floatfx2.js`), nie auf dem Gesicht; die Bahnen laufen unter den Gesichtern durch.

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
| Showboat | ko_showboat | Uncommon | 4,8 | geteilt | Ali-Shuffle: die Füße fliegen, der rechte Arm dreht das Schaufelrad, Wellen schäumen um die Stiefel |  |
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
| Battle Tactics | ko_tactics | Rare | 4,8 | geteilt | die Kreidetafel klappt auf, er zeigt drauf: Kreuz, Pfeil, Treffer, alles nach Plan |  |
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
| Double, No Triple | ko_triple | Epic | 4,9 | vorn | ein Schlag, noch einer, und der dritte kommt als Fächer aus drei Riesenfäusten |  |
| Unleash | ko_unleash | Epic | 4,8 | vorn | Ketten halten beide Handgelenke und die Brust; er reißt die Arme auseinander, die Glieder ziehen sich lang, und dann bersten alle Ketten |  |
| Unbreakable Will | unbreakable | Legendary | 4,8 | geteilt | ein Felsblock kracht auf seine Hände und drückt ihn in die Knie; er zittert, stemmt sich hoch, und der Fels bricht über ihm entzwei |  |
| Counter Punch | knockout | Legendary | 4,8 | geteilt | bestehender flammender Counter Punch, unverändert (freigegeben) |  |
| Come and Get It | ko_comeget | Legendary | 4,8 | geteilt | der ganze Ring klappt um die Gruppe auf, Scheinwerfer an, er winkt sie alle zu sich und steckt jeden Schlag weg |  |
| I Knock You Out | ko_knockyou | Legendary | 4,8 | geteilt | hinter ihm wächst er selbst als goldener Riese und führt jeden Schlag mit; der letzte wirft Sterne |  |
| Last Resort | ko_lastresort | Legendary | 4,8 | geteilt | letzter Ausweg: er schlägt die Scheibe des roten Notfallkastens ein, zieht die brennende Faust heraus und rammt sie in den Boden, der Riss läuft zu allen Gegnern |  |
| Megaton Punch | ko_megaton | Legendary | 4,9 | geteilt | stemmt einen Handschuh in die Luft, der dreimal größer wird, bis er wie ein Komet brennt, und zieht ihn in die Faust |  |
| All Mighty | ko_mighty | Legendary | 4,9 | geteilt | Faust gen Himmel: eine Lichtsäule fällt herab, die Krone setzt sich auf den Handschuh, Funken strömen in die Faust |  |
| Round One K.O. | ko_round1 | Legendary | 4,9 | geteilt | geht hin, ein Aufwärtshaken von ganz unten, der Gegner fliegt; über ihm läutet der goldene Gong |  |

## Noten Chainweaver und gemeinsame Soulbinder-Karten (`card_anim/chainweaver.js`)

Bildsprache: Kette, Kugel und Seelenfaden. Eigenbewertung durch den Zeichner neben Thornwarden-Karten gleicher Seltenheit, vergrößert angesehen (Wald und Nacht, Mitspieler daneben, drei Gegner).

| Karte | Schlüssel | Seltenheit | Note | Handlung | Ebenen (vor und hinter der Figur) | Anmerkung |
|---|---|---|---|---|---|---|
| Soul Spark | soulspark | Common | 4,7 | lässt die Kugel einmal über dem Kopf kreisen, aus ihr löst sich eine blaue Seelenflamme | vorn, Gesicht frei |  |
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
| Perfect Union | cw_perfectunion | Legendary | 4,9 | zwei Seelen lösen sich aus den Kugeln, umtanzen einander vor ihr und werden zu einer goldenen Endlosschleife aus Gliedern | geteilt, läuft vorn und hinten um die Figur |  |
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
| Barbed Promise | sf_barbedpromise | Uncommon | 4,7 | zieht den Stacheldraht aus und schwingt ihn: er wickelt sich in drei Ringen um den Helden, vorn und hinten, die Dornen klappen auf | geteilt, läuft vorn und hinten um die Figur |  |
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
| Soul Contingency | sf_soulcontingency | Epic | 4,8 | das blaue Geschenk steht fest, das rote ist nur ein Umriss aus Licht; ein Seelentropfen füllt es | vorn, Gesicht frei |  |
| Echoing Anvil | sf_echoinganvil | Epic | 4,8 | schlägt den großen Amboss an wie eine Glocke: dreimal läuft der Schall hinaus, jedes Mal springt ein Geschenk heraus: blau, rot, blau | vorn, Gesicht frei |  |
| Soul Aegis | sf_soulaegis | Epic | 4,8 | der große Schutzkranz: Goldzacken schieben sich hinter dem Helden auf, davor schließt sich die violette Scheibe, in der die Seelenflamme brennt | geteilt: Zackenkranz hinten, Scheibe mit Flamme vorn |  |
| Spiteforged | sf_spiteforged | Epic | 4,8 | treibt die schwarze Eisenfratze aus dem Boden: die Augen gehen an, dann schießen rundum Stacheln heraus, bei allen Verbündeten sprießen kleinere | vorn, Gesicht frei |  |
| Answering Steel | sf_answeringsteel | Epic | 4,8 | Schild und Schwert antworten: der Schild fängt den roten Pfeil, das Schwert fährt aus der Deckung nach oben und stößt zurück | geteilt, läuft vorn und hinten um die Figur |  |
| Master of Contingencies | sf_mastercontingencies | Legendary | 4,8 | vor einem goldenen Uhrwerk aus Zahnrädern steigt eine mannshohe Sanduhr auf; sie dreht sie mit einem Schwung um, Schilde und Geschenke umkreisen sie, die Krone rastet ein, und alles schlägt ein zweites Mal | Uhrwerk hinten, Kranz läuft vorn und hinten um die Uhr |  |
| Nothing Wasted | sf_nothingwasted | Legendary | 4,8 | neben ihr brodelt der große Schmelztiegel: aus den Schilden aller Helden reißt es die Scherben hinein, sie schlägt an den Tiegel, aus der Lichtsäule steigt der Herzschild, schlägt zweimal und schickt jedem Helden seinen Teil zurück | großes Hauptmotiv auf freiem Feld vor den Helden, Schein hinten |  |
| Soul Attunement | sf_soulattunement | Legendary | 4,8 | schlägt die große Stimmgabel an: sie schwingt, der Ton läuft als Ringe über alle Helden, und bei jedem singt ein Schild mit | Hauptmotiv vorn, Schein hinten |  |
| Master of the Forge | sf_masteroftheforge | Legendary | 4,9 | aus dem kleinen Amboss wächst der goldene Riesenamboss; zwei Meisterhämmer fahren im Wechsel nieder, bei jedem Schlag fliegen Geschenke zu allen | Hauptmotiv vorn, Schein hinten | Drehpunkt der Meisterhämmer ist das Stielende, Bahn von oben außen |
| Undying Forge | sf_undyingforge | Legendary | 4,9 | mauert den Seelenofen auf: Ziegel für Ziegel, die Krone darauf, dann zündet das violette Feuer und spuckt das erste Geschenk aus | vorn, Gesicht frei |  |
| Bulwark of Ages | sf_bulwarkofages | Legendary | 4,9 | rammt den Hammer in die Erde: die Burgmauer schiebt sich in drei Abschnitten vor der ganzen Gruppe hoch, oben gehen die Fahnen auf | Mauer und Schilde vorn bis zur Hüfte, Gesichter frei |  |
| Daunting Vigil | sf_dauntingvigil | Legendary | 4,8 | vor den Helden stemmt sich ein mannshoher Wächterhelm aus dem Boden; das Visier klappt auf, Augen aus Glut starren die Gegner an, ihr Blick trifft jeden, und dieselben Augen glühen auf dem Schild des Helden | Helm auf freiem Feld vor den Helden, Blick und Treffer vor den Gegnern |  |

Bestehende eigene Angriffe bleiben: sf_anvilstrike, sf_strikewhilehot, sf_overforge, sf_quenchingblow, sf_gift_sf_off.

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
| The Final Cut | sq_final | Attack | Legendary | nein, teilt sich einen Schlag |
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
| Showboat | ko_showboat | Skill | Uncommon | nein |
| Standing Strong | ko_standing | Skill | Uncommon | nein |
| Stare Down | ko_focus | Skill | Uncommon | nein |
| Taped Up | sf_gift_ko_def | Skill | Uncommon | nein |
| Thick Skin | ko_skin | Power | Uncommon | nein |
| Your Mate Too! | ko_mate | Power | Uncommon | nein |
| Battle Tactics | ko_tactics | Skill | Rare | nein |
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
| Encore! | sgdencore | Skill | Legendary | nein |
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
