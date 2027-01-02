/* Into the Abyss - Leaderboard Worker (Cloudflare Workers + D1, Binding "DB")
   GET  /top?players=N&difficulty=normal&limit=50   -> {ok, rows:[{rank,names,classes,own,difficulty,score,won,act,run_id,date}]}
   GET  /run?id=<run_id>                             -> {ok, run:{rank,players,names,classes,difficulty,score,won,act,fights,elites,bosses,events,turns,deaths,version,date,stats}}
   POST /submit  (JSON, optional "stats")            -> {ok, score, rank}
   Der Server rechnet den Score selbst aus den Kampfdaten neu aus (Client-Score wird ignoriert). */

// ===== LBSCORE BEGIN (automatisch aus ev2/c30/lbscore.js, nicht von Hand aendern) =====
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
// ===== LBSCORE END =====

// ===== CRASH BEGIN (aus tools/crashreport/crash-endpoint.js, nicht von Hand aendern) =====
/* POST /crash: Absturz-/Haenger-Bericht annehmen (Quelle; wird per tools/crashreport/sync_worker.py in cloudflare/leaderboard-worker.template.js eingebettet).
   Nutzt json, CORS, SALT aus dem Worker. Nimmt text/plain mit JSON (kein CORS-Preflight noetig). */
const CR_MAX_BODY = 600000, CR_PER_HOUR = 30, CR_KINDS = ['error', 'hang', 'stutter', 'unclean'];
const crStr = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').slice(0, n);
const crArr = (a, n, m) => Array.isArray(a) ? a.slice(-n).map(x => crStr(typeof x === 'string' ? x : JSON.stringify(x), m)) : [];
async function crashSubmit(req, env){
  const txt = await req.text();
  if(txt.length > CR_MAX_BODY) return json({ok: false, error: 'too large'}, 413);
  let b; try { b = JSON.parse(txt); } catch(e){ return json({ok: false, error: 'json'}, 400); }
  if(!b || typeof b !== 'object' || !/^[a-z0-9]{6,40}$/.test(String(b.id || '')) || !CR_KINDS.includes(b.kind)) return json({ok: false, error: 'fields'}, 400);
  const stall = Math.max(0, Math.min(86400000, Math.round(Number(b.stall_ms) || 0)));
  if(b.update){   // Haenger hat sich erholt: Bericht von hang auf stutter mit echter Dauer
    await env.DB.prepare("UPDATE crash_reports SET kind = ?, stall_ms = ? WHERE report_id = ? AND kind = 'hang'").bind(b.kind, stall, b.id).run();
    return json({ok: true});
  }
  /* Mengenbegrenzung je Absender: nur ein Tages-Hash der IP (nicht rueckrechenbar), keine IP gespeichert */
  const day = new Date().toISOString().slice(0, 10), buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(SALT + 'crash' + day + (req.headers.get('CF-Connecting-IP') || 'x')));
  const ip = [...new Uint8Array(buf)].slice(0, 10).map(x => x.toString(16).padStart(2, '0')).join('');
  const rate = await env.DB.prepare("SELECT COUNT(*) AS n FROM crash_reports WHERE ip_hash = ? AND created_at > datetime('now', '-1 hour')").bind(ip).first();
  if(rate && rate.n >= CR_PER_HOUR) return json({ok: false, error: 'rate'}, 429);
  const c = b.ctx && typeof b.ctx === 'object' ? b.ctx : {};
  const snap = typeof b.snap === 'string' && /^[A-Za-z0-9+/=]*$/.test(b.snap) && b.snap.length <= 460000 ? b.snap : '';
  await env.DB.prepare('INSERT OR IGNORE INTO crash_reports (report_id, kind, stall_ms, version, build, phase, room, biome, role, exe, player, msg, stack, file, line, ctx, crumbs, cur, log, snap, ip_hash) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)')
    .bind(b.id, b.kind, stall, crStr(c.ver, 20), Math.round(Number(c.build) || 0), crStr(c.phase, 20), Math.round(Number(c.room) || 0), crStr(c.biome, 20), crStr(c.role, 10), c.exe ? 1 : 0,
      /^[0-9a-f]{0,8}$/.test(String(c.pn || '')) ? String(c.pn || '') : '', crStr(b.msg, 300), crStr(b.stack, 3000), crStr(b.file, 60), Math.round(Number(b.line) || 0),
      crStr(JSON.stringify(c), 1500), JSON.stringify(crArr(b.crumbs, 40, 140)), crStr(JSON.stringify(b.cur || null), 300), JSON.stringify(crArr(b.log, 50, 320)), snap, ip).run();
  if(Math.random() < 0.02) await env.DB.prepare("DELETE FROM crash_reports WHERE created_at < datetime('now', '-30 days')").run();   // Aufbewahrung 30 Tage
  return json({ok: true});
}
// ===== CRASH END =====


const MAX_NAME = 16, MAX_CLASS = 24, RATE_PER_HOUR = 10, SALT = 'abyss-lb-v1';
const CORS = {'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Max-Age': '86400'};
const json = (o, status = 200) => new Response(JSON.stringify(o), {status, headers: {...CORS, 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store'}});
const cleanName = n => String(n == null ? '' : n).replace(/[\u0000-\u001f\u007f-\u009f<>&"'\x60\\]/g, '').replace(/\s+/g, ' ').trim().slice(0, MAX_NAME);
const cleanClass = n => String(n == null ? '' : n).replace(/[^A-Za-z ]/g, '').trim().slice(0, MAX_CLASS);
const isInt = (x, a, b) => Number.isInteger(x) && x >= a && x <= b;

/* Prueft und saeubert einen Lauf. Gibt {run} oder {err} zurueck. */
function lbValidate(b){
  if(!b || typeof b !== 'object') return {err: 'bad body'};
  const players = b.players;
  if(!isInt(players, 1, 4)) return {err: 'players'};
  if(!Array.isArray(b.names) || b.names.length < 1 || b.names.length > 4) return {err: 'names'};
  const names = b.names.map(cleanName).filter(Boolean);
  if(!names.length) return {err: 'names'};
  if(!Array.isArray(b.classes) || b.classes.length !== players) return {err: 'classes'};
  const classes = b.classes.map(cleanClass);
  if(classes.some(c => !c)) return {err: 'classes'};
  const difficulty = String(b.difficulty || 'normal');
  if(!LB_DIFFS[difficulty] || !LB_DIFFS[difficulty].on) return {err: 'difficulty'};
  const runId = String(b.run_id || '');
  if(!/^[A-Za-z0-9_-]{8,48}$/.test(runId)) return {err: 'run_id'};
  if(!Array.isArray(b.fl) || b.fl.length > LB_ROOMS_TOP || !Array.isArray(b.ol || []) || (b.ol || []).length > LB_ROOMS_TOP) return {err: 'rooms'};
  const used = new Set(), fl = [];
  let bosses = 0, elites = 0, turns = 0, finFight = false;
  for(const f of b.fl){
    if(!Array.isArray(f) || f.length !== 3) return {err: 'fight'};
    const [r, t, z] = f;
    if(!isInt(r, 1, LB_ROOMS_TOP) || !['n', 'e', 'b', 'f'].includes(t) || !isInt(z, 1, 400)) return {err: 'fight'};
    if((r === LB_FIN_ROOM) !== (t === 'f')) return {err: 'final room'};   // Endboss (Typ f) nur in Raum 42 und dort immer; Raum 41 ist nur ein Nicht-Kampf-Raum
    if(r === LB_SANCT_ROOM) return {err: 'final room'};
    if(used.has(r)) continue;   // doppelter Raum: nur der erste zaehlt (aeltere Clients)
    if(t !== 'f' && (r % LB_ROOMS_PER_ACT === 0) !== (t === 'b')) return {err: 'boss room'};   // Boss nur in Raum 10/20/30/40 und dort immer
    used.add(r); fl.push([r, t, Math.min(LB_TURNS_CAP, z)]);
    if(t === 'f') finFight = true; else if(t === 'b') bosses++; else if(t === 'e') elites++;
    turns += Math.min(LB_TURNS_CAP, z);
  }
  const ol = [];
  for(const r of b.ol || []){ if(!isInt(r, 1, LB_SANCT_ROOM) || r % LB_ROOMS_PER_ACT === 0) return {err: 'room'}; if(used.has(r)) continue; used.add(r); ol.push(r); }   // Event-Kampf: Raum steht schon in fl
  /* Run ohne gewonnenen Kampf (Tod im ersten Kampf) wird mit 0 Punkten angenommen; erreichter Raum aus b.room (nur fuer den Akt) */
  if(!isInt(b.deaths, 0, 40)) return {err: 'deaths'};
  const won = b.won ? 1 : 0;
  if(won && !bosses) return {err: 'won without boss'};
  if(finFight && (!won || !used.has(LB_ROOMS_MAX) || !used.has(LB_SANCT_ROOM) && !ol.includes(LB_SANCT_ROOM))) return {err: 'final without descent'};   // Endboss-Sieg nur als Sieg, nach Raum 40 und dem Sanctum
  /* Feld fin in den Stats: {w:1} = Ommathra besiegt, {ph:1..4} = im Endkampf gefallen (nur Niederlage nach dem Sanctum) */
  const finph = Number(b.finph), fin = finFight ? {w: 1} : !won && ol.includes(LB_SANCT_ROOM) && isInt(finph, 1, 4) ? {ph: finph} : null;
  const maxRoom = Math.max(used.size ? Math.max(...used) : 1, isInt(b.room, 1, LB_ROOMS_MAX) && b.room <= (used.size ? Math.max(...used) : 0) + 1 ? b.room : 1);
  /* Gesamtfaktor dm + Modifier-ids: easy/normal immer Basisfaktor; hard und nightmare: Basis <= dm <= min(LB_DM_MAX, Basis * 2^Anzahl(mods)), sonst Basisfaktor */
  const mods = Array.isArray(b.mods) ? b.mods.slice(0, 30).filter(x => typeof x === 'string' && /^[a-zA-Z0-9_]{1,40}$/.test(x)) : [];
  const base = LB_DIFFS[difficulty].f, dmIn = Number(b.dm);
  const dm = (difficulty === 'hard' || difficulty === 'nightmare') && Number.isFinite(dmIn) && dmIn >= base && dmIn <= LB_DM_MAX && dmIn <= base * Math.pow(2, mods.length) + 1e-9 ? Math.round(dmIn * 1000) / 1000 : base;
  const run = {players, names, classes, difficulty, dm, mods: difficulty === 'hard' || difficulty === 'nightmare' ? mods : [], fl, ol, deaths: b.deaths, won};
  return {run, runId, raw: b, fin, fights: fl.length, elites, bosses, events: ol.length, turns, act: lbAct(maxRoom), version: String(b.version || '').replace(/[^A-Za-z0-9._ -]/g, '').slice(0, 20)};
}

/* Deck eines Helden: [Karten-Key, up 0/1, foil 0/1, [[Edelstein-Typ, Stufe 1..9, fleeting 0/1], ...max 6], Runentyp oder ''], max 60 Karten; ungueltige Eintraege werden verworfen */
function lbDeck(d){
  if(!Array.isArray(d)) return [];
  const out = [];
  for(const e of d){
    if(out.length >= DECK_MAX) break;
    if(!Array.isArray(e) || typeof e[0] !== 'string' || !KEYRE.test(e[0])) continue;
    const gems = [];
    for(const g of Array.isArray(e[3]) ? e[3].slice(0, 6) : []){ if(Array.isArray(g) && typeof g[0] === 'string' && KEYRE.test(g[0])) gems.push([g[0], Math.min(9, Math.max(1, statNum(g[1]))), g[2] ? 1 : 0]); }
    out.push([e[0], e[1] ? 1 : 0, e[2] ? 1 : 0, gems, typeof e[4] === 'string' && KEYRE.test(e[4]) ? e[4] : '']);
  }
  return out;
}

/* Statistik-Objekt: nur erlaubte Felder, nur Zahlen (geklemmt), je Held ein Eintrag. Kampf-/Raumlisten kommen aus dem geprueften Lauf. Fehler -> kein Stats (Lauf zaehlt trotzdem). */
const STAT_MAX = 99999999, STAT_BYTES = 16384, DECK_MAX = 60, KEYRE = /^[a-z0-9_]{1,40}$/;
const statNum = x => { const n = Number(x); return Number.isFinite(n) ? Math.min(STAT_MAX, Math.max(0, Math.round(n))) : 0; };
/* Profilbild je Spielername: [Symbol, Rahmen, Sterne, Titel, Level] oder null (nur Form pruefen, der Client kennt die Listen) */
function lbLook(b, v){
  const L = b.stats.look; if(!Array.isArray(L) || L.length !== b.names.length) return null;
  const id = s => typeof s === 'string' && /^[a-z0-9_]{1,24}$/i.test(s);
  const out = L.filter((x, i) => cleanName(b.names[i])).map(a => Array.isArray(a) && a.length === 5 && id(a[0]) && id(a[1]) && isInt(a[2], 0, 5) && typeof a[3] === 'string' && /^([a-z]\d{1,4})?$/.test(a[3]) && isInt(a[4], 0, 9999) ? a : null);
  return out.length === v.run.names.length && out.some(Boolean) ? out : null;
}
function lbStats(b, v){
  try {
    const st = b && b.stats; if(!st || typeof st !== 'object' || !Array.isArray(st.h) || st.h.length !== v.run.players) return '{}';
    const o = {};
    for(const k of LB_STAT_TOP) o[k] = statNum(st[k]);
    o.h = st.h.map(h => { const q = {dead: h && h.dead ? 1 : 0}; for(const k of LB_STAT_KEYS) q[k] = statNum(h && h[k]); q.d = lbDeck(h && h.d); return q; });
    if(Array.isArray(st.own) && st.own.length === v.run.players && st.own.every(i => isInt(i, 0, v.run.names.length - 1))) o.own = st.own;
    const look = lbLook(b, v); if(look) o.look = look;
    if(Array.isArray(st.pub) && st.pub.length === b.names.length){ const pu = st.pub.filter((x, i) => cleanName(b.names[i])).map(x => typeof x === 'string' && PFID.test(x) ? x : null); if(pu.length === v.run.names.length && pu.some(Boolean)) o.pub = pu; }   // oeffentliche Profilnummer je Spielername
    o.fl = v.run.fl; o.ol = v.run.ol;
    if(v.fin) o.fin = v.fin;
    if(v.run.mods.length) o.mods = v.run.mods;
    if(v.run.dm !== LB_DIFFS[v.run.difficulty].f) o.dm = v.run.dm;
    const out = JSON.stringify(o);
    if(out.length <= STAT_BYTES) return out;
    for(const q of o.h) q.d = [];   // zu gross: Decks weglassen, Zahlen behalten
    const out2 = JSON.stringify(o);
    return out2.length > STAT_BYTES ? '{}' : out2;
  } catch(e){ return '{}'; }
}

async function ipHash(req){
  const ip = req.headers.get('CF-Connecting-IP') || 'unknown';
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(SALT + ip));
  return [...new Uint8Array(buf)].slice(0, 12).map(x => x.toString(16).padStart(2, '0')).join('');
}

async function submit(req, env){
  let body; try { body = await req.json(); } catch(e){ return json({ok: false, error: 'json'}, 400); }
  const v = lbValidate(body);
  if(v.err) return json({ok: false, error: v.err}, 400);
  const ip = await ipHash(req);
  const rate = await env.DB.prepare("SELECT COUNT(*) AS n FROM runs WHERE ip_hash = ? AND created_at > datetime('now', '-1 hour')").bind(ip).first();
  if(rate && rate.n >= RATE_PER_HOUR) return json({ok: false, error: 'rate limit'}, 429);
  const score = lbScore(v.run);   // Client-Score wird ignoriert
  const stats = lbStats(v.raw, v);
  try {
    await env.DB.prepare('INSERT INTO runs (players, names, classes, difficulty, score, won, act, fights, elites, bosses, events, turns, deaths, version, run_id, ip_hash, stats) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)')
      .bind(v.run.players, JSON.stringify(v.run.names), JSON.stringify(v.run.classes), v.run.difficulty, score, v.run.won, v.act, v.fights, v.elites, v.bosses, v.events, v.turns, v.run.deaths, v.version, v.runId, ip, stats).run();
  } catch(e){
    if(/UNIQUE/i.test(String(e && e.message))) return json({ok: false, error: 'duplicate run'}, 409);
    return json({ok: false, error: 'db'}, 500);
  }
  const r = await env.DB.prepare('SELECT COUNT(*) + 1 AS rank FROM runs WHERE players = ? AND difficulty = ? AND score > ?').bind(v.run.players, v.run.difficulty, score).first();
  return json({ok: true, score, rank: r ? r.rank : null});
}

async function top(url, env){
  const players = parseInt(url.searchParams.get('players') || '1', 10), difficulty = url.searchParams.get('difficulty') || 'normal';
  const limit = Math.min(100, Math.max(1, parseInt(url.searchParams.get('limit') || '50', 10) || 50));
  if(!isInt(players, 1, 4) || !LB_DIFFS[difficulty]) return json({ok: false, error: 'query'}, 400);
  const q = await env.DB.prepare("SELECT names, classes, json_extract(stats, '$.own') AS own, json_extract(stats, '$.look') AS look, json_extract(stats, '$.pub') AS pub, difficulty, score, won, act, run_id, created_at FROM runs WHERE players = ? AND difficulty = ? ORDER BY score DESC, id ASC LIMIT ?").bind(players, difficulty, limit).all();
  const parse = s => { try { const a = JSON.parse(s); return Array.isArray(a) ? a : []; } catch(e){ return []; } };
  const rows = (q.results || []).map((r, i) => { const cl = parse(r.classes), own = parse(r.own), names = parse(r.names), look = parse(r.look), pub = parse(r.pub); return {rank: i + 1, names, classes: cl, own: own.length === cl.length ? own : null, look: look.length === names.length ? look : null, pub: pub.length === names.length ? pub : null, difficulty: r.difficulty, score: r.score, won: r.won, act: r.act, run_id: r.run_id, date: String(r.created_at).slice(0, 10)}; });
  return json({ok: true, players, difficulty, rows});
}

async function runDetail(url, env){
  const id = String(url.searchParams.get('id') || '');
  if(!/^[A-Za-z0-9_-]{8,48}$/.test(id)) return json({ok: false, error: 'id'}, 400);
  const r = await env.DB.prepare('SELECT players, names, classes, difficulty, score, won, act, fights, elites, bosses, events, turns, deaths, version, created_at, stats FROM runs WHERE run_id = ?').bind(id).first();
  if(!r) return json({ok: false, error: 'not found'}, 404);
  const parse = (s, d) => { try { const a = JSON.parse(s); return a && typeof a === 'object' ? a : d; } catch(e){ return d; } };
  const k = await env.DB.prepare('SELECT COUNT(*) + 1 AS rank FROM runs WHERE players = ? AND difficulty = ? AND score > ?').bind(r.players, r.difficulty, r.score).first();
  return json({ok: true, run: {rank: k ? k.rank : null, players: r.players, names: parse(r.names, []), classes: parse(r.classes, []), difficulty: r.difficulty, score: r.score, won: r.won, act: r.act, fights: r.fights, elites: r.elites, bosses: r.bosses, events: r.events, turns: r.turns, deaths: r.deaths, version: r.version, date: String(r.created_at).slice(0, 10), stats: parse(r.stats, {})}});
}

/* ===== Geschenk-Codes fuer Character Skins (01.01.2027). Tabellen und neue Codes: tools/skin_codes.py. In der Datenbank stehen nur Hashwerte der Codes.
   Ein Code gilt fuer einen Spieler (zufaellige Kennung des Spiels, kein Name); derselbe Spieler darf ihn erneut eingeben, z. B. nach geloeschtem Spielstand. max_uses > 1 = Code fuer viele. */
const hex = async t => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))].map(x => x.toString(16).padStart(2, '0')).join('');
async function redeem(req, env){
  const txt = await req.text(); if(txt.length > 400) return json({ok: false, error: 'code'}, 413); let b; try { b = JSON.parse(txt); } catch(e){ return json({ok: false, error: 'code'}, 400); }
  const code = String(b && b.code || ''), pid = String(b && b.pid || ''); if(!/^[a-z0-9]{20}$/.test(pid)) return json({ok: false, error: 'code'}, 400);
  const ip = (await hex(SALT + 'gift' + new Date().toISOString().slice(0, 10) + (req.headers.get('CF-Connecting-IP') || 'x'))).slice(0, 20);
  const n = await env.DB.prepare("SELECT COUNT(*) AS n FROM gift_tries WHERE ip_hash = ? AND at > datetime('now', '-1 hour')").bind(ip).first(); if(n && n.n >= 12) return json({ok: false, error: 'rate'}, 429);
  const c = /^[A-Z0-9]{4,20}$/.test(code) ? await env.DB.prepare('SELECT hash, keys, max_uses FROM gift_codes WHERE hash = ?').bind(await hex('gift' + code)).first() : null;
  if(!c){ await env.DB.prepare('INSERT INTO gift_tries (ip_hash) VALUES (?)').bind(ip).run(); await env.DB.prepare("DELETE FROM gift_tries WHERE at < datetime('now', '-2 days')").run(); return json({ok: false, error: 'code'}); }
  const keys = c.keys.split(','); if(await env.DB.prepare('SELECT 1 AS x FROM gift_uses WHERE hash = ? AND pid = ?').bind(c.hash, pid).first()) return json({ok: true, keys});
  const r = await env.DB.prepare('INSERT INTO gift_uses (hash, pid) SELECT ?, ? WHERE (SELECT COUNT(*) FROM gift_uses WHERE hash = ?) < ?').bind(c.hash, pid, c.hash, c.max_uses).run();   // eine Anweisung: zwei Spieler zugleich koennen ihn nicht beide einloesen
  return r.meta && r.meta.changes ? json({ok: true, keys}) : json({ok: false, error: 'used'});
}

/* ===== Spielerprofile + weltweite Achievement-Zaehlung (02.01.2027). Tabellen: cloudflare/profile.sql.
   POST /profile {pid, p, got} -> {ok, id, players, n}: eigenes Profil speichern. pid = geheime Kennung des Spiels (wird nie gespeichert oder herausgegeben), id = daraus berechnete oeffentliche Nummer.
   GET  /profile?id=<id>       -> {ok, p, got, at, players, n}: Profil eines anderen Spielers.
   n = {Achievement: Anzahl Spieler}, players = Spieler mit mindestens einem Achievement. Die Zaehlung geht ueber alle Profile und wird deshalb zwischengespeichert (PF_HOURS). */
const PFID = /^[0-9a-f]{20}$/, PF_NEW_PER_DAY = 20, PF_BODY = 16000, PF_NUM = ['runs', 'wins', 'ms', 'room', 'fights', 'rounds', 'kN', 'kE', 'kB', 'events', 'dmg', 'heal', 'block', 'taken', 'cards', 'falls', 'gold', 'since', 'best', 'lvl', 'achAll', 'cnt', 'fast', 'streak', 'bstreak', 'mult', 'mdmg', 'mkill'];
const PF_HOURS = n => Math.min(24, Math.max(1, Math.ceil(n / 150)));   // mehr Spieler = seltener neu zaehlen (bleibt im kostenlosen Tarif)
const pfNum = x => { const n = Number(x); return Number.isFinite(n) ? Math.min(9e15, Math.max(0, Math.round(n))) : 0; };
const pfDiff = x => LB_DIFFS[x] ? x : 'normal', pfKey = x => typeof x === 'string' && KEYRE.test(x) ? x : '';
function pfClean(p){   // nur bekannte Felder, Zahlen geklemmt
  if(!p || typeof p !== 'object' || Array.isArray(p)) return null; const o = {v: 1, name: cleanName(p.name)};
  for(const k of PF_NUM) o[k] = pfNum(p[k]);
  const look = lbLook({stats: {look: [p.look]}, names: ['x']}, {run: {names: ['x']}}); o.look = look ? look[0] : null;
  for(const k of ['card', 'foe']) o[k] = Array.isArray(p[k]) && pfKey(p[k][0]) ? [p[k][0], pfNum(p[k][1])] : null; o.hit = Array.isArray(p.hit) ? [pfNum(p.hit[0]), pfKey(p.hit[1])] : null;
  o.fig = pfKey(p.fig); o.h = {}; for(const k of Object.keys(p.h && typeof p.h === 'object' ? p.h : {}).slice(0, 60)) if(KEYRE.test(k) && Array.isArray(p.h[k])) o.h[k] = [0, 1, 2].map(i => pfNum(p.h[k][i]));
  o.last = (Array.isArray(p.last) ? p.last : []).slice(0, 10).filter(x => x && typeof x === 'object').map(x => ({t: pfNum(x.t), won: x.won ? 1 : 0, diff: pfDiff(x.diff), room: pfNum(x.room), score: pfNum(x.score), n: Math.min(4, Math.max(1, pfNum(x.n))), ms: pfNum(x.ms), sp: (Array.isArray(x.sp) ? x.sp : []).slice(0, 4).map(pfKey).filter(Boolean)}));
  o.ach = (Array.isArray(p.ach) ? p.ach : []).slice(0, 3).filter(x => Array.isArray(x) && pfKey(x[0])).map(x => [x[0], pfNum(x[1])]);
  return o;
}
async function pfWorld(env){
  const c = await env.DB.prepare("SELECT data, (julianday('now') - julianday(at)) * 24 AS h FROM ach_cache WHERE k = 1").first(); let d = null; try { d = c && JSON.parse(c.data); } catch(e){}
  if(d && c.h < PF_HOURS(d.players)) return d;
  const a = await env.DB.prepare("SELECT COUNT(*) AS n FROM profiles WHERE got <> '[]'").first(), q = await env.DB.prepare('SELECT j.value AS id, COUNT(*) AS n FROM profiles, json_each(profiles.got) AS j GROUP BY j.value').all();
  d = {players: a ? a.n : 0, n: Object.fromEntries((q.results || []).map(r => [r.id, r.n]))};
  await env.DB.prepare("INSERT INTO ach_cache (k, data, at) VALUES (1, ?, datetime('now')) ON CONFLICT(k) DO UPDATE SET data = excluded.data, at = excluded.at").bind(JSON.stringify(d)).run(); return d;
}
async function profilePut(req, env){
  const txt = await req.text(); if(txt.length > PF_BODY) return json({ok: false, error: 'size'}, 413); let b; try { b = JSON.parse(txt); } catch(e){ return json({ok: false, error: 'json'}, 400); }
  const pid = String(b && b.pid || ''), p = pfClean(b && b.p); if(!/^[a-z0-9]{20}$/.test(pid) || !p || !Array.isArray(b.got)) return json({ok: false, error: 'profile'}, 400);
  const id = (await hex('profile' + pid)).slice(0, 20), got = [...new Set(b.got.slice(0, 600).filter(x => pfKey(x)))].sort();
  if(!await env.DB.prepare('SELECT 1 AS x FROM profiles WHERE id = ?').bind(id).first()){   // neue Profile je Anschluss und Tag begrenzen
    const ip = await ipHash(req), n = await env.DB.prepare("SELECT COUNT(*) AS n FROM profiles WHERE ip_hash = ? AND created_at > datetime('now', '-1 day')").bind(ip).first(); if(n && n.n >= PF_NEW_PER_DAY) return json({ok: false, error: 'rate'}, 429);
    await env.DB.prepare('INSERT OR IGNORE INTO profiles (id, prof, got, ip_hash) VALUES (?, ?, ?, ?)').bind(id, JSON.stringify(p), JSON.stringify(got), ip).run();
  } else await env.DB.prepare("UPDATE profiles SET prof = ?, got = ?, at = datetime('now') WHERE id = ?").bind(JSON.stringify(p), JSON.stringify(got), id).run();
  const hist = b.hist === 1 && p.name ? (await runsOf(env, p.name)).runs : undefined;   // einmalig: Runs von vor dem Profil (pfSeed im Spiel)
  return json({ok: true, id, hist, ...await pfWorld(env)});
}
const pfOut = async (r, env) => json({ok: true, id: r.id, p: JSON.parse(r.prof), got: JSON.parse(r.got), at: String(r.at).slice(0, 10), ...await pfWorld(env)}), pfRow = (env, id) => env.DB.prepare('SELECT id, prof, got, at FROM profiles WHERE id = ?').bind(id).first();
async function profileGet(url, env){
  if(url.searchParams.has('run')) return profileOfRun(url, env);
  const id = String(url.searchParams.get('id') || ''); if(!PFID.test(id)) return json({ok: false, error: 'id'}, 400);
  const r = await pfRow(env, id); return r ? pfOut(r, env) : json({ok: false, error: 'not found'}, 404);
}
/* GET /profile?run=<run_id>&i=<Spieler>: Profil zu einem Eintrag der Bestenliste ohne Profilnummer (aeltere Runs). Reihenfolge: Nummer aus einem anderen Run desselben Namens, sonst das einzige Profil mit diesem Namen,
   sonst {runs:[..]} = Zahlen aus allen Runs dieses Namens; der Client baut daraus ein Profil. */
const J = (t, d) => { try { const a = JSON.parse(t); return a && typeof a === 'object' ? a : d; } catch(e){ return d; } };
/* Zahlen aus allen Runs dieses Namens (neueste zuerst, ohne Decks) */
async function runsOf(env, name){
  const q = await env.DB.prepare("SELECT names, classes, difficulty, score, won, act, fights, turns, version, created_at, json_remove(stats, '$.h[0].d', '$.h[1].d', '$.h[2].d', '$.h[3].d') AS stats FROM runs WHERE EXISTS (SELECT 1 FROM json_each(runs.names) AS j WHERE lower(j.value) = lower(?)) ORDER BY id DESC LIMIT 200").bind(name).all(), low = String(name).toLowerCase(), runs = []; let pub = '';
  for(const r of q.results || []){ const names = J(r.names, []), cl = J(r.classes, []), st = J(r.stats, {}), k = names.findIndex(x => String(x).toLowerCase() === low); if(k < 0) continue; if(!pub && Array.isArray(st.pub) && PFID.test(st.pub[k] || '')) pub = st.pub[k];
    const own = Array.isArray(st.own) && st.own.length === cl.length ? st.own : names.length === 1 ? cl.map(() => 0) : [], mine = cl.map((c, x) => x).filter(x => own[x] === k), H = mine.map(x => (st.h || [])[x]).filter(Boolean), sum = f => H.reduce((a, h) => a + statNum(h[f]), 0), R = [...(st.fl || []).map(f => f[0]), ...(st.ol || [])];
    runs.push({v: r.version, t: Date.parse(String(r.created_at).replace(' ', 'T') + 'Z') || 0, won: r.won ? 1 : 0, diff: r.difficulty, score: r.score, n: cl.length, ms: statNum(st.rt) * 1000, room: R.length ? Math.min(LB_ROOMS_TOP, Math.max(...R) + (r.won ? 0 : 1)) : (r.act - 1) * LB_ROOMS_PER_ACT + 1, rounds: statNum(st.rounds) || r.turns, fights: r.fights, events: statNum(st.ev), kN: statNum(st.kN), kE: statNum(st.kE), kB: statNum(st.kB), dm: st.dm || (LB_DIFFS[r.difficulty] || LB_DIFFS.normal).f, look: (Array.isArray(st.look) && st.look[k]) || null, cl: mine.map(x => cl[x]), dmg: sum('dmg'), heal: sum('heal'), block: sum('block'), taken: sum('taken'), cards: sum('cards'), falls: sum('falls'), gold: sum('goldIn')}); }
  return {runs, pub};
}
async function profileOfRun(url, env){
  const id = String(url.searchParams.get('run') || ''), i = parseInt(url.searchParams.get('i') || '0', 10); if(!/^[A-Za-z0-9_-]{8,48}$/.test(id) || !isInt(i, 0, 3)) return json({ok: false, error: 'id'}, 400);
  const r0 = await env.DB.prepare('SELECT names FROM runs WHERE run_id = ?').bind(id).first(), name = r0 && J(r0.names, [])[i]; if(!name) return json({ok: false, error: 'not found'}, 404);
  const {runs, pub} = await runsOf(env, name);
  let p = pub ? await pfRow(env, pub) : null; if(!p){ const L = (await env.DB.prepare("SELECT id, prof, got, at FROM profiles WHERE lower(json_extract(prof, '$.name')) = lower(?) LIMIT 2").bind(name).all()).results || []; if(L.length === 1) p = L[0]; }
  return p ? pfOut(p, env) : json({ok: true, name, runs});
}

export default {
  async fetch(req, env){
    if(req.method === 'OPTIONS') return new Response(null, {status: 204, headers: CORS});
    const url = new URL(req.url);
    try {
      if(req.method === 'GET' && url.pathname === '/top') return await top(url, env);
      if(req.method === 'GET' && url.pathname === '/run') return await runDetail(url, env);
      if(req.method === 'POST' && url.pathname === '/submit') return await submit(req, env);
      if(req.method === 'POST' && url.pathname === '/crash') return await crashSubmit(req, env);
      if(req.method === 'POST' && url.pathname === '/redeem') return await redeem(req, env);
      if(req.method === 'POST' && url.pathname === '/profile') return await profilePut(req, env);
      if(req.method === 'GET' && url.pathname === '/profile') return await profileGet(url, env);
      if(url.pathname === '/' ) return json({ok: true, name: 'into-the-abyss-leaderboard'});
    } catch(e){ return json({ok: false, error: 'server'}, 500); }
    return json({ok: false, error: 'not found'}, 404);
  }
};
