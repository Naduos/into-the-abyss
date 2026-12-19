# Aufgabe 5: Mehrere Helden
Neu: ev2/c30/multihero.js (eingehaengt in ev2/c30.py vor incfix19), Optionszeilen in c30.py + ui_temple.js.
Schon vorhanden: Tab (switchHero), Klick auf eigene Figur (onHeroClick), Heldenleiste #heroSwitch.
Neu: Plaketten (Energie blau, spielbare Karten lila), ausgegraut wenn fertig, Goldrand wenn bereit; Shift+1-4 (1-4 sind Kartentasten); Tab-Guard (Textfeld/Drag); Auto-Wechsel (OPT.autoHero, Standard an, 650 ms, nur beim Uebergang spielbar -> nicht mehr); End-Turn-Rueckfrage (OPT.endAsk, "Don't ask again"), eigener Dialog #mhDlg (#confirm sitzt im Gem-Screen). Nichts in S.
Offen: Koop nicht live getestet (kein S-Zugriff, nur DOM/OPT). Klick auf Figur bei selKind 'both' wechselt evtl. statt zu zielen (bestehendes Verhalten).
