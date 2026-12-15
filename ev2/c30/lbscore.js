/* ===== Leaderboard: Punkteformel (EINE Quelle fuer Spiel und Worker) =====
   Diese Datei wird vom Spiel (ev2/c30.py) und per tools/lb_sync.py in cloudflare/leaderboard-worker.js eingebettet. Keine Abhaengigkeiten.
   Eingabe: run = {fl:[[raum, 'n'|'e'|'b', zuege], ...] gewonnene Kaempfe, ol:[raum, ...] Raeume ohne Kampf, deaths, won, difficulty}
   Raeume 1..40, 4 Akte (Biome) a 10 Raeume, Boss in Raum 10/20/30/40. Alle Zahlen ganzzahlig gerundet. */
const LB_DIFFS = {easy:{name:'Easy', f:0.6, on:true}, normal:{name:'Normal', f:1, on:true}, hard:{name:'Hard', f:1.5, on:true},
  nightmare:{name:'Nightmare', f:1.7, on:true, get hide(){ return typeof nmVisible === 'function' ? !nmVisible() : false; }}};   // 15.12.: Nightmare (Filterknopf nur sichtbar, wenn Nightmare sichtbar ist: nmVisible, ev2/c30/nightmare.js)   // Faktor je Stufe (Modifikatoren spaeter hier)
const LB_DM_MAX = 20;   // Obergrenze des Gesamtfaktors (Hard-Modifier/kuenftige Affixe); Worker prueft zusaetzlich dm <= 1.5 * 2^Modifier
const LB_ROOMS_PER_ACT = 10, LB_ROOMS_MAX = 40, LB_TURNS_CAP = 60;
const LB_FIGHT_BASE = [100, 150, 210, 280];      // Basispunkte eines normalen Kampfes im Akt 1..4 (Raum 1 des Akts)
const LB_ROOM_RAMP = 0.04;                       // +4 % je Raum im Akt (Raum 10 = +36 %)
const LB_TYPE_MULT = {n:1, e:1.6, b:2.5, f:4};     // Elite 60 % mehr, Boss 150 % mehr als ein normaler Kampf; f = Endboss Ommathra (+300 %), nur in Raum 42
/* Durchschnittliche Zuege je Typ und Akt. Akt 1 aus Sim-Laeufen (tools/sim.js, Bot, 10 Kaempfe: normal 3,4, Elite 3; der Bot kommt in 8 Min nur bis Raum 10),
   Akt 2 bis 4 hochgerechnet (staerkere Gegner, mehr HP). Nach echten Spielrunden nachjustieren. */
const LB_AVG_TURNS = {n:[3.5, 4, 4.5, 5], e:[4.5, 5, 5.5, 6], b:[7, 8, 9, 10], f:[15, 15, 15, 15]};
const LB_TIME_SLOPE = 0.5, LB_TIME_MIN = 0.8, LB_TIME_MAX = 1.3;   // Zeitfaktor = 1 + 0.5 * (Schnitt - Zuege) / Schnitt, begrenzt auf 0.8..1.3
const LB_NONFIGHT = 0.5;                         // Event, Lagerfeuer, Shop: 50 % eines normalen Kampfes an derselben Stelle
const LB_DEATH_PEN = 120, LB_DEATH_CAP = 0.4;    // je Tod -120, insgesamt hoechstens 40 % der Punkte
const LB_WIN_BONUS = 500, LB_CLEAR_BONUS = 1000; // Sieg +500, alle 4 Akte geschafft zusaetzlich +1000
/* Endboss (10.12., Paket 11): Raum 41 = Sanctum of the Last Hope (Nicht-Kampf-Raum, steht in ol), Raum 42 = Kampf gegen Ommathra (Typ 'f', steht in fl, nur wenn gewonnen).
   Beide zaehlen wie Raum 40 (Basis fest lbBase(40) = 380,8): Sanctum 190, Endboss 1523 bei Zeitfaktor 1. Sieg ueber Ommathra: zusaetzlich LB_FINAL_BONUS.
   Niederlage dort (won = 0): Win- und Clear-Bonus entfallen wie bei jeder Niederlage, die Raumpunkte (inkl. Sanctum) bleiben. Leave nach Raum 40 = won ohne Typ f, kein Final-Bonus. */
const LB_SANCT_ROOM = 41, LB_FIN_ROOM = 42, LB_ROOMS_TOP = 42, LB_FINAL_BONUS = 1000;
const lbAct = room => Math.min(4, Math.max(1, Math.ceil(room / LB_ROOMS_PER_ACT)));
const lbBase = room => { room = Math.min(room, LB_ROOMS_MAX); return LB_FIGHT_BASE[lbAct(room) - 1] * (1 + LB_ROOM_RAMP * ((room - 1) % LB_ROOMS_PER_ACT)); };
function lbTimeF(t, room, turns){ const avg = LB_AVG_TURNS[t][lbAct(room) - 1], z = Math.min(LB_TURNS_CAP, Math.max(1, turns));
  return Math.min(LB_TIME_MAX, Math.max(LB_TIME_MIN, 1 + LB_TIME_SLOPE * (avg - z) / avg)); }
const lbFightPts = (room, t, turns) => lbBase(room) * LB_TYPE_MULT[t] * lbTimeF(t, room, turns);
const lbOtherPts = room => lbBase(room) * LB_NONFIGHT;
function lbBreakdown(run){   // Aufschluesselung der Punkte (fuer die Detailansicht), total == lbScore
  let fights = 0, other = 0, maxRoom = 0;
  for(const [r, t, z] of run.fl || []){ fights += lbFightPts(r, t, z); maxRoom = Math.max(maxRoom, r); }
  for(const r of run.ol || []){ other += lbOtherPts(r); maxRoom = Math.max(maxRoom, r); }
  const raw = fights + other, pen = Math.min(raw * LB_DEATH_CAP, (run.deaths || 0) * LB_DEATH_PEN);
  const win = run.won ? LB_WIN_BONUS : 0, clear = run.won && maxRoom >= LB_ROOMS_MAX ? LB_CLEAR_BONUS : 0;
  const fin = run.won && (run.fl || []).some(f => f[1] === 'f') ? LB_FINAL_BONUS : 0;   // Sieg ueber Ommathra
  const d = LB_DIFFS[run.difficulty] || LB_DIFFS.normal, fm = run.dm > 0 && run.dm <= LB_DM_MAX ? run.dm : d.f;   // dm = beim Start gesicherter Gesamtfaktor (Stufe x Modifier)
  return {fights, other, pen, win, clear, fin, f:fm, maxRoom, total:Math.max(0, Math.round((raw - pen + win + clear + fin) * fm))};
}
const lbScore = run => lbBreakdown(run).total;
/* Statistik je Held, die mit dem Run hochgeladen wird (Schluessel wie in rsData() von runstats.js); Summen des Teams in LB_STAT_TOP */
const LB_STAT_KEYS = ['dmg', 'hp', 'shield', 'direct', 'dot', 'thorns', 'taken', 'heal', 'healSelf', 'healTeam', 'block', 'blockSelf', 'blockOth', 'blocked', 'debuff', 'dots', 'buff', 'cards', 'blows', 'culls', 'goldIn', 'goldOut', 'falls', 'deck'];
const LB_STAT_TOP = ['rt', 'rounds', 'ev', 'sh', 'ca', 'kN', 'kE', 'kB', 'bio'];   // Laufzeit (s), Runden, Events, Shops, Lager, Kills normal/elite/boss, Biome
