/* Leichterer Einstieg (03.12.): 1. Kampf des Runs -30 %, 2. Kampf -15 % auf Gegner-HP und direkten Angriffsschaden (Absicht, je Treffer).
   Zaehler = S.fight (startFight zaehlt hoch, resetRunState setzt zurueck; Spielstand/Koop laufen ueber Replay -> deterministisch).
   Nicht betroffen: Block, Heilung, Statusschaden (Burn/Poison etc.). Wirkt zusaetzlich zu Heldenzahl/Biom/Affixen. */
const EASY_FIGHT = [1, 0.70, 0.85];
function easyF(){ return PREVIEW || !S.runActive ? 1 : (EASY_FIGHT[S.fight | 0] || 1); }
