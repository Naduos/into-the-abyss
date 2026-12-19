Kartenaudit (alle CARDS in normal/Upgrade/Foil/Foil+Upgrade): `sh tests/cardaudit/run_all.sh`.
Neu hier: `art_audit.py` (Bild vorhanden, nicht leer, kein Duplikat, Render nicht leer), `gem_marker.py` (Edelstein aendert Text, geaenderte Zahlen farbig).
Weitere Teile liegen in tests/allcards_*.py (Spielen + Auswertung) und tests/gem_text_all.py (Edelstein Text/Stats/Kampf).
Bekannte Rauschquellen: Karten mit Bedingungen/Servants/Zufall (Kampfprobe "wirkungslos"), Drunkmaster-Passiv verteilt Treffer, Soulforger-Gifts brauchen sfGift/sfv.
