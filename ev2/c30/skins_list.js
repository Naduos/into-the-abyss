/* ===== Character Skins: Liste (01.01.2027). NUR HIER eintragen, der Rest geht von selbst (Ablauf: docs/projekt/skins-einbau.md) =====
   Je Zeile ein Skin: key = Name der Figur aus ev2/c30/hero_skins/<spec>.js ('templar_s1'). Name und Text kommen von dort, koennen hier mit name/text ueberschrieben werden.
   unlock (eine Bedingung genuegt, ohne unlock gehoert der Skin jedem):
     ach:'id'   Erfolg (achievements.js)
     key:'name' Schalter. Ein Schalter geht auf, wenn der Spieler ihn besitzt: durch einen eingeloesten Code oder ein DLC. Mehrere Skins duerfen denselben Schalter haben (= ein Paket).
     hint:'...' Text am grauen Skin, sonst wird er aus Erfolg bzw. Paket gebildet
   eyes: [[x, y], [x, y]] nur, wenn die Augen anders sitzen als beim Original (Ommathra-Echo, kleine Gesichter)
   Solange eine Subklasse hier keinen Eintrag hat, zeigt das Menue zwei Platzhalter (einer waehlbar, einer gesperrt); mit dem ersten Eintrag verschwinden sie. */
const SKIN_LIST = [
  // {key:'templar_s1', unlock:{ach:'spec_templar'}},
  // {key:'templar_s2', unlock:{key:'pack1'}},
];
/* Pakete: Name fuer den Hinweis am grauen Skin; steam = DLC-Nummer (meldet spaeter die Steam-Huelle) */
const SKIN_PACKS = {
  // pack1:{name:'Founders Pack', steam:0},
};
