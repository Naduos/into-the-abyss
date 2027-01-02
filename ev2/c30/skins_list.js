/* ===== Character Skins: Liste (01.01.2027). NUR HIER eintragen, der Rest geht von selbst (Ablauf: docs/projekt/skins-einbau.md) =====
   Je Zeile ein Skin: key = Name der Figur aus ev2/c30/hero_skins/<spec>.js ('templar_s1'). Name und Text kommen von dort, koennen hier mit name/text ueberschrieben werden.
   unlock (eine Bedingung genuegt, ohne unlock gehoert der Skin jedem):
     ach:'id'   Erfolg (achievements.js)
     key:'name' Schalter. Ein Schalter geht auf, wenn der Spieler ihn besitzt: durch einen eingeloesten Code oder ein DLC. Mehrere Skins duerfen denselben Schalter haben (= ein Paket).
     hint:'...' Text am grauen Skin, sonst wird er aus Erfolg bzw. Paket gebildet
   eyes: [[x, y], [x, y]] nur, wenn die Augen anders sitzen als beim Original (Ommathra-Echo, kleine Gesichter)
   Solange eine Subklasse hier keinen Eintrag hat, zeigt das Menue zwei Platzhalter (einer waehlbar, einer gesperrt); mit dem ersten Eintrag verschwinden sie. */
/* 02.01.2027 (Nutzer): Je Subklasse kommen zwei Skins aus Erfolgen: Nightmare-Sieg (nmw_<spec>) und versteckter Erfolg (nmh_<spec>), Tabelle in docs/projekt/klassen-erfolge-versteckt.md.
   Alle uebrigen bleiben gesperrt, bis ein Code oder ein DLC sie oeffnet. Bis ein Paket feststeht, hat jeder seinen eigenen Schalter (gleich seinem Namen); fuer ein Paket bekommen mehrere denselben. */
const SKIN_LIST = [
  // Acolyte
  {key:'acolyte_s1', unlock:{ach:'nmw_acolyte'}},   // Ashen Penitent
  {key:'acolyte_s2', unlock:{key:'acolyte_s2'}},   // Scoutmaster of the Deep
  {key:'acolyte_s3', unlock:{ach:'nmh_acolyte'}},   // Emerald Apostate (Prestige)
  {key:'acolyte_s4', unlock:{key:'acolyte_s4'}},   // Omakase
  {key:'acolyte_s7', unlock:{key:'acolyte_s7'}},   // Bite the Hand
  // Nightblade
  {key:'assassin_s1', unlock:{ach:'nmw_assassin'}},   // Cinderstalker
  {key:'assassin_s2', unlock:{key:'assassin_s2'}},   // Oni of the Quiet Blade
  {key:'assassin_s3', unlock:{ach:'nmh_assassin'}},   // Veil of a Thousand Nights (Prestige)
  {key:'assassin_s4', unlock:{key:'assassin_s4'}},   // Zero-Day
  {key:'assassin_s5', unlock:{key:'assassin_s5'}, eyes:[[60, 48], [96.4, 47]]},   // Still Life with Blades
  // Barbarian
  {key:'barbarian_s1', unlock:{ach:'nmw_barbarian'}},   // Fjord Reaver
  {key:'barbarian_s2', unlock:{key:'barbarian_s2'}},   // Rockstar
  {key:'barbarian_s3', unlock:{ach:'nmh_barbarian'}},   // Wolfcrowned (Prestige)
  {key:'barbarian_s4', unlock:{key:'barbarian_s4'}},   // Captain Shortfuse
  {key:'barbarian_s6', unlock:{key:'barbarian_s6'}},   // Standing Timber
  {key:'barbarian_s8', unlock:{key:'barbarian_s8'}},   // Physical Damage
  // Celestial Mage
  {key:'celestial_s1', unlock:{ach:'nmw_celestial'}},   // Herald of Daybreak
  {key:'celestial_s2', unlock:{key:'celestial_s2'}},   // Barnstorm Ace
  {key:'celestial_s3', unlock:{ach:'nmh_celestial'}},   // Oracle of Totality (Prestige)
  {key:'celestial_s4', unlock:{key:'celestial_s4'}},   // Powder Day
  {key:'celestial_s8', unlock:{key:'celestial_s8'}},   // Hush Hour
  // Chainweaver
  {key:'chainweaver_s1', unlock:{ach:'nmw_chainweaver'}},   // Verdigris Wayfarer
  {key:'chainweaver_s2', unlock:{key:'chainweaver_s2'}},   // Mirrorball Medium
  {key:'chainweaver_s3', unlock:{ach:'nmh_chainweaver'}},   // Duchess of Drowned Vows (Prestige)
  {key:'chainweaver_s4', unlock:{key:'chainweaver_s4'}},   // Walk the Dead
  {key:'chainweaver_s7', unlock:{key:'chainweaver_s7'}},   // Close Knit
  // Deadeye
  {key:'deadeye_s1', unlock:{ach:'nmw_deadeye'}},   // Frostline Scout
  {key:'deadeye_s3', unlock:{ach:'nmh_deadeye'}},   // Her Last Courtesy (Prestige)
  {key:'deadeye_s4', unlock:{key:'deadeye_s4'}},   // Dead or Orbiting
  {key:'deadeye_s5', unlock:{key:'deadeye_s5'}},   // Off-Duty Cupid
  {key:'deadeye_s7', unlock:{key:'deadeye_s7'}},   // Everybody Wins
  // Plaguedoctor
  {key:'deathbringer_s1', unlock:{ach:'nmw_deathbringer'}},   // Red Quarantine
  {key:'deathbringer_s2', unlock:{key:'deathbringer_s2'}},   // Tiki Toucan
  {key:'deathbringer_s3', unlock:{ach:'nmh_deathbringer'}},   // Nacre Raven (Prestige)
  {key:'deathbringer_s5', unlock:{key:'deathbringer_s5'}},   // Half-Life
  {key:'deathbringer_s6', unlock:{key:'deathbringer_s6'}},   // Cold Service
  // Diss Rapper
  {key:'dissrapper_s1', unlock:{ach:'nmw_dissrapper'}},   // Twelve Below
  {key:'dissrapper_s2', unlock:{key:'dissrapper_s2'}},   // The Licensed Fool
  {key:'dissrapper_s3', unlock:{ach:'nmh_dissrapper'}},   // King of the Sleepless City (Prestige)
  {key:'dissrapper_s4', unlock:{key:'dissrapper_s4'}},   // Doctor of Disses
  {key:'dissrapper_s7', unlock:{key:'dissrapper_s7'}},   // Echo Chamber
  // Dreamweaver
  {key:'dreamweaver_s1', unlock:{ach:'nmw_dreamweaver'}},   // Belladonna at Moonrise
  {key:'dreamweaver_s2', unlock:{key:'dreamweaver_s2'}},   // Midnight Ringmistress
  {key:'dreamweaver_s3', unlock:{ach:'nmh_dreamweaver'}},   // Lady Behind the Silver (Prestige)
  {key:'dreamweaver_s5', unlock:{key:'dreamweaver_s5'}},   // One Night a Year
  {key:'dreamweaver_s9', unlock:{key:'dreamweaver_s9'}},   // Every Color at Once
  // Druid
  {key:'druid_s1', unlock:{ach:'nmw_druid'}},   // Maple Elder
  {key:'druid_s2', unlock:{key:'druid_s2'}},   // Threadbare Sage
  {key:'druid_s3', unlock:{ach:'nmh_druid'}},   // Mended Oracle (Prestige)
  {key:'druid_s4', unlock:{key:'druid_s4'}},   // The Last Straw
  {key:'druid_s5', unlock:{key:'druid_s5'}},   // Best Before March
  // Drunken Master
  {key:'drunkmaster_s1', unlock:{ach:'nmw_drunkmaster'}},   // Plum Rain Drifter
  {key:'drunkmaster_s2', unlock:{key:'drunkmaster_s2'}},   // Bubble Tea Bruiser
  {key:'drunkmaster_s4', unlock:{key:'drunkmaster_s4'}},   // Prost Mortem
  {key:'drunkmaster_s7', unlock:{key:'drunkmaster_s7'}},   // One Hundred Proof
  {key:'drunkmaster_s8', unlock:{ach:'nmh_drunkmaster'}},   // No Fixed Abode
  // Elemental Mage
  {key:'elemental_s1', unlock:{ach:'nmw_elemental'}},   // Caldera King
  {key:'elemental_s3', unlock:{ach:'nmh_elemental'}},   // Black Opal Sovereign (Prestige)
  {key:'elemental_s4', unlock:{key:'elemental_s4'}},   // Brain Freeze
  {key:'elemental_s6', unlock:{key:'elemental_s6'}},   // Heavy Rotation
  {key:'elemental_s7', unlock:{key:'elemental_s7'}},   // Reel Bad Weather
  // Gladiator
  {key:'gladiator_s1', unlock:{ach:'nmw_gladiator'}},   // Harbor Champion
  {key:'gladiator_s2', unlock:{key:'gladiator_s2'}},   // Colosseum Chef
  {key:'gladiator_s3', unlock:{ach:'nmh_gladiator'}},   // Jade Ancestor (Prestige)
  {key:'gladiator_s4', unlock:{key:'gladiator_s4'}},   // Old Brasslung
  {key:'gladiator_s5', unlock:{key:'gladiator_s5'}},   // The Field Marshal
  // Knockout Champion
  {key:'knockout_s1', unlock:{ach:'nmw_knockout'}},   // The Old Guard
  {key:'knockout_s2', unlock:{key:'knockout_s2'}},   // Claw Division
  {key:'knockout_s3', unlock:{ach:'nmh_knockout'}},   // The Undisputed (Prestige)
  {key:'knockout_s4', unlock:{key:'knockout_s4'}},   // Tag Team
  {key:'knockout_s7', unlock:{key:'knockout_s7'}},   // Out Cold
  // Melody Weaver
  {key:'melody_s1', unlock:{ach:'nmw_melody'}},   // Cornflower Minstrel
  {key:'melody_s2', unlock:{key:'melody_s2'}},   // Starlight Carhop
  {key:'melody_s3', unlock:{ach:'nmh_melody'}},   // Dragonfly of the Golden Aria (Prestige)
  {key:'melody_s7', unlock:{key:'melody_s7'}},   // Three Chords and a Grudge
  {key:'melody_s8', unlock:{key:'melody_s8'}},   // Left Off the Guest List
  // Street Fighter at Night
  {key:'nightfighter_s1', unlock:{ach:'nmw_nightfighter'}},   // Smoke and Silk
  {key:'nightfighter_s3', unlock:{ach:'nmh_nightfighter'}},   // White Tiger (Prestige)
  {key:'nightfighter_s4', unlock:{key:'nightfighter_s4'}},   // Extra Cheese, No Witnesses
  {key:'nightfighter_s5', unlock:{key:'nightfighter_s5'}},   // Two Shows Nightly
  {key:'nightfighter_s7', unlock:{key:'nightfighter_s7'}},   // Not on the List
  // Pop Idol
  {key:'popidol_s1', unlock:{ach:'nmw_popidol'}},   // Midnight Encore
  {key:'popidol_s2', unlock:{key:'popidol_s2'}},   // President of the Fang Club
  {key:'popidol_s3', unlock:{ach:'nmh_popidol'}},   // Diva of the Final Curtain (Prestige)
  {key:'popidol_s5', unlock:{key:'popidol_s5'}},   // Eight Seconds of Fame
  {key:'popidol_s8', unlock:{key:'popidol_s8'}},   // Not Radio Friendly
  // Rift Architect
  {key:'rift_s1', unlock:{ach:'nmw_rift'}},   // Faultline Surveyor
  {key:'rift_s2', unlock:{key:'rift_s2'}},   // Lost Cosmonaut
  {key:'rift_s3', unlock:{ach:'nmh_rift'}},   // Keystone Regent (Prestige)
  {key:'rift_s5', unlock:{key:'rift_s5'}},   // Going Down
  {key:'rift_s6', unlock:{key:'rift_s6'}},   // Pit Boss
  // Runebinder
  {key:'runebinder_s1', unlock:{ach:'nmw_runebinder'}},   // Snowbound Archivist
  {key:'runebinder_s2', unlock:{key:'runebinder_s2'}},   // Sunday Morning Scribe
  {key:'runebinder_s3', unlock:{ach:'nmh_runebinder'}},   // Keeper of the Malachite Codex (Prestige)
  {key:'runebinder_s4', unlock:{key:'runebinder_s4'}},   // The Butler Did Nothing
  {key:'runebinder_s5', unlock:{key:'runebinder_s5'}},   // No Refunds
  // Soulforger
  {key:'soulforger_s2', unlock:{key:'soulforger_s2'}},   // Dead Heat
  {key:'soulforger_s3', unlock:{ach:'nmh_soulforger'}},   // Keeper of the Gilded Dead (Prestige)
  {key:'soulforger_s8', unlock:{ach:'nmw_soulforger'}},   // The Quiet Edge
  {key:'soulforger_s9', unlock:{key:'soulforger_s9'}},   // Night Shift 2199
  {key:'soulforger_s10', unlock:{key:'soulforger_s10'}},   // Mother of Anvils
  // Stormweaver
  {key:'stormweaver_s1', unlock:{ach:'nmw_stormweaver'}},   // Aurora Valkyrie
  {key:'stormweaver_s2', unlock:{key:'stormweaver_s2'}},   // Storm Chaser
  {key:'stormweaver_s3', unlock:{ach:'nmh_stormweaver'}},   // Fulgurite Empress (Prestige)
  {key:'stormweaver_s4', unlock:{key:'stormweaver_s4'}},   // Shark Got Half
  {key:'stormweaver_s7', unlock:{key:'stormweaver_s7'}},   // Maestra Fortissimo
  // Thornwarden
  {key:'templar_s1', unlock:{ach:'nmw_templar'}},   // Briarwood Warden
  {key:'templar_s2', unlock:{key:'templar_s2'}},   // Hivekeeper
  {key:'templar_s3', unlock:{ach:'nmh_templar'}},   // Vesper Saint (Prestige)
  {key:'templar_s6', unlock:{key:'templar_s6'}, eyes:[[65.8, 31], [85.6, 30.6]]},   // Hedge Knight
  {key:'templar_s5', unlock:{key:'templar_s5'}, eyes:[[67.4, 31.4], [82.6, 31]]},   // Saguaro Serenade
  // Thief
  {key:'thief_s1', unlock:{ach:'nmw_thief'}},   // Wharf Rat
  {key:'thief_s2', unlock:{key:'thief_s2'}},   // Not Santa
  {key:'thief_s4', unlock:{key:'thief_s4'}},   // Collection Day
  {key:'thief_s5', unlock:{key:'thief_s5'}},   // Cash for Teeth
  {key:'thief_s6', unlock:{ach:'nmh_thief'}},   // Now You Had It
  // Tidecaller
  {key:'tidecaller_s1', unlock:{ach:'nmw_tidecaller'}},   // Lionfish Despot
  {key:'tidecaller_s3', unlock:{ach:'nmh_tidecaller'}},   // Doge of the Sunken Republic (Prestige)
  {key:'tidecaller_s6', unlock:{key:'tidecaller_s6'}},   // Skeleton Crew
  {key:'tidecaller_s7', unlock:{key:'tidecaller_s7'}},   // Scrub Commander
  {key:'tidecaller_s8', unlock:{key:'tidecaller_s8'}},   // Red Tide
];
/* Pakete: Name fuer den Hinweis am grauen Skin; steam = DLC-Nummer (meldet spaeter die Steam-Huelle) */
const SKIN_PACKS = {
  dlc_all:{name:'All skin packs'},   // SKIN_KEY_ALL in skins.js
  // pack1:{name:'Founders Pack', steam:0},
};
