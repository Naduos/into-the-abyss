// Leaderboard: Formel-Unit-Test + Worker gegen lokale SQLite-D1-Attrappe. Aufruf: node tests/lb_t.mjs
import {DatabaseSync} from 'node:sqlite';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const R = '/home/claude/dev/';
// --- Formel (aus ev2/c30/lbscore.js) ---
const F = new Function(fs.readFileSync(R + 'ev2/c30/lbscore.js', 'utf8') + '\nreturn {lbScore, lbBreakdown, LB_FINAL_BONUS, LB_WIN_BONUS, LB_CLEAR_BONUS, LB_STAT_KEYS, LB_STAT_TOP, lbFightPts, lbOtherPts, lbBase, LB_AVG_TURNS, LB_TIME_MAX, LB_TIME_MIN, LB_WIN_BONUS};')();
const avg = F.LB_AVG_TURNS.n[0];
const short = F.lbFightPts(5, 'n', 2), mid = F.lbFightPts(5, 'n', Math.round(avg)), long = F.lbFightPts(5, 'n', 12), huge = F.lbFightPts(5, 'n', 60);
assert(short > mid && mid > long, 'kurzer Kampf zaehlt mehr');
assert(short <= F.lbBase(5) * 1.3 + 1e-9, 'Zeitfaktor nach oben begrenzt');
assert(Math.abs(long - huge) < 1e-9 && long >= F.lbBase(5) * 0.8 - 1e-9, 'Verschleppen bringt nichts (untere Grenze)');
assert(F.lbOtherPts(5) < long, 'Event unter dem schlechtesten Kampf'); assert(F.lbOtherPts(5) < mid);
assert(F.lbFightPts(5, 'e', F.LB_AVG_TURNS.e[0]) > mid, 'Elite > Kampf');
assert(F.lbFightPts(10, 'b', F.LB_AVG_TURNS.b[0]) > F.lbFightPts(9, 'e', F.LB_AVG_TURNS.e[0]), 'Boss > Elite');
const base = {fl: [[1, 'n', 3], [2, 'n', 4], [3, 'e', 4]], ol: [4], deaths: 0, won: 0};
const s0 = F.lbScore(base), s1 = F.lbScore({...base, deaths: 2});
assert(s0 > s1 && s0 - s1 >= 100, 'Tod-Abzug');
assert(F.lbScore({...base, won: 1}) === s0 + F.LB_WIN_BONUS, 'Siegbonus');
assert(F.lbScore({...base, deaths: 99}) >= Math.round(s0 * 0.6) - 1, 'Abzug gedeckelt');
assert(Number.isInteger(s0) && F.lbScore({fl: [], ol: [], deaths: 5}) === 0);
const fullRun = {fl: [], ol: [], deaths: 1, won: 1}; for(let r = 1; r <= 40; r++){ if(r % 10 === 0) fullRun.fl.push([r, 'b', F.LB_AVG_TURNS.b[r / 10 - 1]]); else if(r % 5 === 0) fullRun.fl.push([r, 'e', 5]); else if(r % 4 === 0) fullRun.ol.push(r); else fullRun.fl.push([r, 'n', 4]); }
console.log('Beispiel Vollrun (Schnitt, 1 Tod, Sieg):', F.lbScore(fullRun), '| 10 Raeume:', F.lbScore({fl: fullRun.fl.filter(x => x[0] <= 10), ol: [4, 8], deaths: 0, won: 0}));
// --- Worker gegen SQLite ---
let code = fs.readFileSync(R + 'cloudflare/leaderboard-worker.js', 'utf8');
const sync = (await import('node:child_process')).spawnSync('python3', [R + 'tools/lb_sync.py', '--check']); assert.equal(sync.status, 0, 'Worker nicht mit lbscore.js synchron (tools/lb_sync.py ausfuehren)');
fs.writeFileSync('/tmp/lb_worker_test.mjs', code);
const W = (await import('/tmp/lb_worker_test.mjs')).default;
const db = new DatabaseSync(':memory:');
db.exec("CREATE TABLE runs (id INTEGER PRIMARY KEY AUTOINCREMENT, created_at TEXT NOT NULL DEFAULT (datetime('now')), players INTEGER NOT NULL CHECK (players BETWEEN 1 AND 4), names TEXT NOT NULL, classes TEXT NOT NULL DEFAULT '', difficulty TEXT NOT NULL DEFAULT 'normal', score INTEGER NOT NULL, won INTEGER NOT NULL DEFAULT 0, act INTEGER NOT NULL DEFAULT 1, fights INTEGER NOT NULL DEFAULT 0, elites INTEGER NOT NULL DEFAULT 0, bosses INTEGER NOT NULL DEFAULT 0, events INTEGER NOT NULL DEFAULT 0, turns INTEGER NOT NULL DEFAULT 0, deaths INTEGER NOT NULL DEFAULT 0, version TEXT NOT NULL DEFAULT '', run_id TEXT UNIQUE, ip_hash TEXT DEFAULT '', stats TEXT NOT NULL DEFAULT '{}')");
const env = {DB: {prepare(sql){ const st = db.prepare(sql); let a = []; const o = {bind(...x){ a = x; return o; }, async first(){ return st.get(...a) || null; }, async all(){ return {results: st.all(...a)}; }, async run(){ st.run(...a); return {success: true}; }}; return o; }}};
let ipn = 0;
const call = async (method, path, body, ip = '1.1.1.1') => { const r = await W.fetch(new Request('https://x.test' + path, {method, headers: {'CF-Connecting-IP': ip}, body: body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body)}), env); return {status: r.status, cors: r.headers.get('Access-Control-Allow-Origin'), j: await r.text().then(t => t ? JSON.parse(t) : null)}; };
const good = (id, extra = {}) => ({players: 2, names: ['Kaelen', 'Mira'], classes: ['Nightblade', 'Plaguedoctor'], difficulty: 'normal', fl: [[1, 'n', 3], [2, 'n', 4], [5, 'e', 4], [10, 'b', 7]], ol: [3], deaths: 1, won: 1, version: '0.6.9', run_id: id, score: 99999999, ...extra});
let r = await call('GET', '/top?players=2'); assert.equal(r.status, 200); assert.deepEqual(r.j.rows, []); assert.equal(r.cors, '*');
assert.equal((await call('OPTIONS', '/submit')).status, 204);
r = await call('POST', '/submit', good('run-aaaaaaaa1')); assert.equal(r.status, 200, JSON.stringify(r.j));
const exp = F.lbScore({fl: good('x').fl, ol: [3], deaths: 1, won: 1, difficulty: 'normal'}); assert.equal(r.j.score, exp, 'Server rechnet selbst (Client-Score ignoriert)'); assert.equal(r.j.rank, 1);
r = await call('GET', '/top?players=2'); assert.equal(r.j.rows.length, 1); assert.equal(r.j.rows[0].names[0], 'Kaelen'); assert.equal(r.j.rows[0].score, exp);
assert.equal((await call('GET', '/top?players=1')).j.rows.length, 0);
assert.equal((await call('POST', '/submit', good('run-aaaaaaaa1'))).status, 409, 'run_id einmalig');
const mkStats0 = players => ({own: Array.from({length: players}, (_, i) => i % 2), rt: 5400, rounds: 120, ev: 3, sh: 1, ca: 2, kN: 40, kE: 5, kB: 2, bio: 2, h: Array.from({length: players}, (_, i) => Object.fromEntries([['dead', 0], ...F.LB_STAT_KEYS.map((k, j) => [k, 10 + j])]))});
const bad = async (name, b, st = 400) => { const x = await call('POST', '/submit', b, '2.2.2.' + (++ipn)); assert.equal(x.status, st, name + ' ' + JSON.stringify(x.j)); };
await bad('players 5', good('run-bbbbbbbb1', {players: 5}));
await bad('players 0', good('run-bbbbbbbb2', {players: 0}));
await bad('classes count', good('run-bbbbbbbb3', {classes: ['A']}));
await bad('kein Kampf', good('run-bbbbbbbb4', {fl: []}));
await bad('Boss in Raum 3', good('run-bbbbbbbb5', {fl: [[3, 'b', 5]]}));
await bad('Raum doppelt', good('run-bbbbbbbb6', {fl: [[1, 'n', 3], [1, 'n', 3]]}));
await bad('Raum 41', good('run-bbbbbbbb7', {fl: [[41, 'n', 3]]}));
await bad('Zuege 0', good('run-bbbbbbbb8', {fl: [[1, 'n', 0]]}));
await bad('Sieg ohne Boss', good('run-bbbbbbbb9', {fl: [[1, 'n', 3]], ol: [], won: 1}));
await bad('difficulty unbekannt', good('run-bbbbbbbc1', {difficulty: 'impossible'}));
await bad('Tode 99', good('run-bbbbbbbc2', {deaths: 99}));
await bad('run_id', good('x'));
await bad('kein JSON', '{{{');
await bad('Event in Bossraum', good('run-bbbbbbbc3', {ol: [10]}));
// --- Endboss (Paket 11): Raum 41 = Sanctum (ol), Raum 42 = Ommathra (Typ f, nur Sieg) ---
{ const fl40 = [], ol40 = []; for(let q = 1; q <= 40; q++){ if(q % 10 === 0) fl40.push([q, 'b', 8]); else if(q % 3 === 0) ol40.push(q); else fl40.push([q, q % 5 === 0 ? 'e' : 'n', 5]); }
  const full = {fl: fl40, ol: ol40, won: 1, deaths: 0}, win = {fl: [...fl40, [42, 'f', 14]], ol: [...ol40, 41], won: 1, deaths: 0};
  const sc = x => F.lbScore({...x, difficulty: 'normal'});
  // Formel: Endboss 4,0 x Basis Raum 40, Sanctum 190, Final-Bonus nur bei Sieg
  assert.equal(Math.round(F.lbFightPts(42, 'f', 15)), 1523); assert.equal(Math.round(F.lbOtherPts(41)), 190);
  assert.equal(sc(win) - sc(full), Math.round(F.lbFightPts(42, 'f', 14) + F.lbOtherPts(41) + F.LB_FINAL_BONUS), 'Sieg: Endboss + Sanctum + 1000');
  const left = {...full, ol: [...ol40, 41]}; assert.equal(sc(left) - sc(full), Math.round(F.lbOtherPts(41)), 'Sanctum zaehlt, ohne Final-Bonus');
  const lost = {fl: fl40, ol: [...ol40, 41], won: 0, deaths: 2}; const bl = F.lbBreakdown({...lost, difficulty: 'normal'});
  assert.equal(bl.win, 0); assert.equal(bl.clear, 0); assert.equal(bl.fin, 0); assert(bl.fights + bl.other > 0, 'Raumpunkte bleiben');
  assert.equal(sc({...lost, won: 1}) - sc(lost), F.LB_WIN_BONUS + F.LB_CLEAR_BONUS, 'Niederlage: Win- und Clear-Bonus weg');
  assert.equal(F.lbBreakdown({...win, difficulty: 'normal'}).fin, F.LB_FINAL_BONUS); assert.equal(F.lbBreakdown({...win, won: 0, difficulty: 'normal'}).fin, 0);
  // Server
  const sub = (id, o, ip) => call('POST', '/submit', good(id, {fl: [], ol: [], players: 3, names: ['A', 'B', 'C'], classes: ['Barbarian', 'Thief', 'Druid'], ...o}), ip);   // eigene Spielerzahl, damit die Raenge der anderen Tests gleich bleiben
  r = await sub('run-finwin001', {...win, stats: undefined}, '9.9.1.1'); assert.equal(r.status, 200, JSON.stringify(r.j)); assert.equal(r.j.score, sc(win), 'Worker == Spiel (Sieg)');
  r = await sub('run-finleave01', left, '9.9.1.2'); assert.equal(r.status, 200, JSON.stringify(r.j)); assert.equal(r.j.score, sc(left), 'Worker == Spiel (Leave)');
  r = await sub('run-finlost001', {...lost, finph: 3, stats: mkStats0(3)}, '9.9.1.3'); assert.equal(r.status, 200, JSON.stringify(r.j)); assert.equal(r.j.score, sc(lost), 'Worker == Spiel (Niederlage)');
  assert.deepEqual((await call('GET', '/run?id=run-finlost001')).j.run.stats.fin, {ph: 3}, 'fin-Feld Niederlage');
  r = await sub('run-finwin002', {...win, stats: mkStats0(3)}, '9.9.1.4'); assert.equal(r.status, 200); assert.deepEqual((await call('GET', '/run?id=run-finwin002')).j.run.stats.fin, {w: 1}, 'fin-Feld Sieg');
  assert(!('fin' in (await call('GET', '/run?id=run-finleave01')).j.run.stats), 'kein fin bei Leave');
  const nb = async (n, o, ip) => { const x = await sub('run-finbad' + n, o, ip); assert.equal(x.status, 400, n + ' ' + JSON.stringify(x.j)); };
  await nb('01', {...win, won: 0}, '9.9.2.1');                                   // Endboss besiegt, aber nicht gewonnen
  await nb('02', {...win, fl: [...fl40, [42, 'n', 5]]}, '9.9.2.2');             // Raum 42 nur als Typ f
  await nb('03', {...win, fl: [...fl40, [41, 'f', 5]]}, '9.9.2.3');             // Typ f nur in Raum 42
  await nb('04', {...win, fl: [...fl40, [41, 'n', 5], [42, 'f', 5]]}, '9.9.2.4'); // Raum 41 kein Kampf
  await nb('05', {...win, ol: [...ol40, 42]}, '9.9.2.5');                        // Raum 42 kein Nicht-Kampf-Raum
  await nb('06', {...win, ol: [...ol40, 43]}, '9.9.2.6');
  await nb('07', {fl: [...fl40.filter(f => f[0] !== 40), [42, 'f', 5]], ol: [...ol40, 41], won: 1}, '9.9.2.7');   // ohne Raum-40-Boss
  await nb('08', {fl: [...fl40, [42, 'f', 5]], ol: ol40, won: 1}, '9.9.2.8');   // ohne Sanctum
  await nb('09', {fl: [...fl40, [43, 'f', 5]], ol: ol40, won: 1}, '9.9.2.9');
  r = await sub('run-finph0001', {...lost, finph: 9, stats: mkStats0(3)}, '9.9.3.1'); assert.equal(r.status, 200); assert(!('fin' in (await call('GET', '/run?id=run-finph0001')).j.run.stats), 'ungueltige Phase -> kein fin');
  r = await sub('run-finph0002', {...left, finph: 2, won: 0, ol: ol40, stats: mkStats0(3)}, '9.9.3.2'); assert.equal(r.status, 200); assert(!('fin' in (await call('GET', '/run?id=run-finph0002')).j.run.stats), 'finph ohne Sanctum -> kein fin');
}
// Namen saeubern
r = await call('POST', '/submit', good('run-cccccccc1', {names: ['<b>Evil</b>\u0000Name_that_is_too_long_for_sure', '  ', 'A&"B']}), '3.3.3.3'); assert.equal(r.status, 200);
const nm = db.prepare("SELECT names FROM runs WHERE run_id='run-cccccccc1'").get().names; const arr = JSON.parse(nm);
assert(arr.every(n => n.length <= 16 && !/[<>&"\u0000]/.test(n)) && arr.length === 2, nm);
// Rate-Limit: 10/Std. pro IP
let last; for(let i = 0; i < 12; i++) last = await call('POST', '/submit', good('run-dddddddd' + i), '4.4.4.4');
assert.equal(last.status, 429); assert.equal(db.prepare("SELECT COUNT(*) n FROM runs WHERE ip_hash=(SELECT ip_hash FROM runs WHERE run_id='run-dddddddd0')").get().n, 10);
// Sortierung
await call('POST', '/submit', good('run-eeeeeeee1', {fl: [[1, 'n', 3], [2, 'n', 3], [3, 'n', 3], [10, 'b', 5]], ol: []}), '5.5.5.5');
r = await call('GET', '/top?players=2&limit=3'); assert.equal(r.j.rows.length, 3); assert(r.j.rows[0].score >= r.j.rows[1].score && r.j.rows[0].rank === 1);
assert.equal((await call('GET', '/top?players=9')).status, 400); assert.equal((await call('GET', '/nope')).status, 404);
// --- stats + /run ---
const mkStats = (players, over = {}) => ({own: Array.from({length: players}, (_, i) => i % 2), rt: 5400, rounds: 120, ev: 3, sh: 1, ca: 2, kN: 40, kE: 5, kB: 2, bio: 2, h: Array.from({length: players}, (_, i) => Object.fromEntries([['dead', i % 2], ...F.LB_STAT_KEYS.map((k, j) => [k, 100 + i * 10 + j])])), ...over});
r = await call('POST', '/submit', good('run-ffffffff1', {stats: mkStats(2)}), '6.6.6.1'); assert.equal(r.status, 200, JSON.stringify(r.j));
r = await call('GET', '/run?id=run-ffffffff1'); assert.equal(r.status, 200); const D = r.j.run;
assert.equal(D.players, 2); assert.deepEqual(D.names, ['Kaelen', 'Mira']); assert.equal(D.stats.h.length, 2); assert.equal(D.stats.h[1].dead, 1); assert.equal(D.stats.h[0].dmg, 100); assert.equal(D.stats.rt, 5400);
assert.deepEqual(D.stats.fl, good('x').fl, 'Kampfliste aus dem geprueften Lauf'); assert.deepEqual(D.stats.own, [0, 1]); assert.equal(D.rank, 1); assert.equal(D.version, '0.6.9'); assert(/^\d{4}-\d\d-\d\d$/.test(D.date));
assert.equal(D.fights, 4); assert.equal(D.bosses, 1); assert.equal(D.elites, 1); assert.equal(D.events, 1); assert.equal(D.deaths, 1);
const bd = F.lbBreakdown({fl: D.stats.fl, ol: D.stats.ol, deaths: D.deaths, won: D.won, difficulty: D.difficulty}); assert.equal(bd.total, D.score, 'Aufschluesselung == Score');
r = await call('GET', '/top?players=2&limit=50'); const row = r.j.rows.find(x => x.run_id === 'run-ffffffff1'); assert.deepEqual(row.own, [0, 1], '/top liefert own'); assert(!('stats' in row), 'keine Statistik in /top');
assert.equal(r.j.rows.find(x => x.run_id === 'run-aaaaaaaa1').own, null, 'alter Eintrag ohne own'); assert.equal(r.j.rows.find(x => x.run_id === 'run-aaaaaaaa1').look, null, 'alter Eintrag ohne look');
// Profilbilder je Spielername (22.12.): gute Werte bleiben, falsche Form -> null je Spieler bzw. ohne look
const LK = ['moonfang', 'gold', 2, 't40', 65];
r = await call('POST', '/submit', good('run-look00001', {stats: mkStats(2, {look: [LK, null]})}), '6.6.7.1'); assert.equal(r.status, 200, JSON.stringify(r.j));
r = await call('GET', '/top?players=2&limit=50'); assert.deepEqual(r.j.rows.find(x => x.run_id === 'run-look00001').look, [LK, null], '/top liefert look');
r = await call('GET', '/run?id=run-look00001'); assert.deepEqual(r.j.run.stats.look, [LK, null], '/run liefert look');
let lkN = 1; for(const [bad, want] of [[[LK], undefined], ['x', undefined], [[LK, ['<b>', 'gold', 0, '', 1]], [LK, null]], [[LK, ['a', 'gold', 9, '', 1]], [LK, null]], [[LK, ['a', 'gold', 0, '"><', 1]], [LK, null]], [[LK, ['a', 'gold', 0, '', 1e9]], [LK, null]], [[LK, [...LK, 'x'.repeat(9999)]], [LK, null]]]){
  const id = 'run-lookbad0' + lkN++; r = await call('POST', '/submit', good(id, {stats: mkStats(2, {look: bad})}), '6.6.8.' + lkN); assert.equal(r.status, 200); r = await call('GET', '/run?id=' + id); assert.deepEqual(r.j.run.stats.look, want, 'look ' + JSON.stringify(bad).slice(0, 60)); }
r = await call('GET', '/run?id=run-aaaaaaaa1'); assert.equal(r.status, 200); assert.deepEqual(r.j.run.stats, {}, 'ohne Stats: leeres Objekt');
assert.equal((await call('GET', '/run?id=nope-nope-nope')).status, 404); assert.equal((await call('GET', '/run?id=x')).status, 400); assert.equal((await call('GET', '/run')).status, 400);
// Validierung: boese Werte werden geklemmt/gesaeubert, falsche Form -> ohne Stats (Lauf zaehlt trotzdem)
const evil = mkStats(2); evil.h[0].dmg = -5; evil.h[0].hp = 'abc'; evil.h[0].shield = 1e20; evil.h[0].evil = 'x'.repeat(5000); evil.h[1].dmg = 12.7; evil.extra = {a: 1}; evil.rt = null; evil.own = [0, 9];
r = await call('POST', '/submit', good('run-ffffffff2', {stats: evil}), '6.6.6.2'); assert.equal(r.status, 200);
const E2 = (await call('GET', '/run?id=run-ffffffff2')).j.run.stats;
assert.equal(E2.h[0].dmg, 0); assert.equal(E2.h[0].hp, 0); assert.equal(E2.h[0].shield, 99999999); assert(!('evil' in E2.h[0]) && !('extra' in E2)); assert.equal(E2.h[1].dmg, 13); assert.equal(E2.rt, 0); assert(!('own' in E2), 'ungueltiges own verworfen');
assert(Object.keys(E2.h[0]).length === F.LB_STAT_KEYS.length + 2);
for(const [n, st] of [['falsche Heldenzahl', mkStats(3)], ['kein Array', {h: 'x'}], ['String', 'hallo'], ['Zahl', 5]]){
  r = await call('POST', '/submit', good('run-gggggggg' + n.length, {stats: st}), '6.6.6.' + (3 + n.length)); assert.equal(r.status, 200, n);
  assert.deepEqual((await call('GET', '/run?id=run-gggggggg' + n.length)).j.run.stats, {}, n); }
r = await call('POST', '/submit', good('run-hhhhhhhh1'), '6.6.7.1'); assert.equal(r.status, 200, 'Upload ohne stats bleibt gueltig');
const big = mkStats(4); big.h = big.h.slice(0, 2); r = await call('POST', '/submit', good('run-hhhhhhhh2', {stats: big}), '6.6.7.2'); assert.equal(r.status, 200);
const raw4 = db.prepare("SELECT length(stats) n FROM runs WHERE run_id='run-ffffffff1'").get().n; assert(raw4 < 16384, 'Stats-Groesse ' + raw4);
// groesster Fall: 4 Helden, 40 Raeume
const fl40 = [], ol40 = []; for(let q = 1; q <= 40; q++){ if(q % 10 === 0) fl40.push([q, 'b', 8]); else if(q % 3 === 0) ol40.push(q); else fl40.push([q, q % 5 === 0 ? 'e' : 'n', 5]); }
const st4 = mkStats(4); for(const h of st4.h){ for(const k of F.LB_STAT_KEYS) h[k] = 9999999; h.d = Array.from({length: 70}, (_, i) => ['card_key_' + i, 1, 1, [['crit', 4, 1], ['power', 3, 0]], '']); } Object.assign(st4, {rt: 99999, rounds: 9999});
r = await call('POST', '/submit', good('run-iiiiiiii1', {players: 4, names: ['A', 'B', 'C', 'D'], classes: ['Barbarian', 'Thief', 'Druid', 'Melody'], fl: fl40, ol: ol40, stats: st4}), '6.6.8.1'); assert.equal(r.status, 200, JSON.stringify(r.j));
const big4 = db.prepare("SELECT length(stats) n FROM runs WHERE run_id='run-iiiiiiii1'").get().n; assert(big4 < 16384 && big4 > 100, 'Maximalfall ' + big4); console.log('Stats-Bytes (Maximalfall):', big4);
const w = fs.readFileSync(R + 'cloudflare/leaderboard-worker.js', 'utf8'); assert(!/`|\$\{/.test(w), 'Worker ohne Backticks und "${"');
// --- Decks ---
const hv = mkStats(4); for(const h of hv.h) h.d = Array.from({length: 60}, (_, i) => ['a_rather_long_card_key_number_' + i, 1, 1, [['crit_gem_type', 4, 1], ['power_gem_type', 3, 0], ['other_gem_type', 3, 0]], 'rune_of_marking']);
r = await call('POST', '/submit', good('run-kkkkkkkk1', {players: 4, names: ['A', 'B', 'C', 'D'], classes: ['Barbarian', 'Thief', 'Druid', 'Melody'], stats: hv}), '6.6.9.9'); assert.equal(r.status, 200);
{ const Z = (await call('GET', '/run?id=run-kkkkkkkk1')).j.run.stats; assert.equal(Z.h.length, 4); assert.deepEqual(Z.h[0].d, [], 'zu grosse Decks fallen weg, Zahlen bleiben'); assert.equal(Z.h[0].dmg, 100); }
assert.equal(JSON.parse(db.prepare("SELECT stats FROM runs WHERE run_id='run-iiiiiiii1'").get().stats).h[0].d.length, 60, 'max 60 Karten je Held');
const dk = mkStats(2); dk.h[0].d = [['slash', 1, 0, [['crit', 2, 0], ['power', 5, 1]], ''], ['Bad Key!', 0, 0, [], ''], ['ok_card', 2, 1, [['a b', 1, 0], ['pow', 99, 1], 'x'], 'marking'], 'nope', ['k', 0, 0, [], '<img>']];
dk.h[1].d = 'kaputt';
r = await call('POST', '/submit', good('run-jjjjjjjj1', {stats: dk}), '6.6.9.1'); assert.equal(r.status, 200);
const DD = (await call('GET', '/run?id=run-jjjjjjjj1')).j.run.stats.h;
assert.deepEqual(DD[0].d, [['slash', 1, 0, [['crit', 2, 0], ['power', 5, 1]], ''], ['ok_card', 1, 1, [['pow', 9, 1]], 'marking'], ['k', 0, 0, [], '']], JSON.stringify(DD[0].d)); assert.deepEqual(DD[1].d, []);
const w2 = fs.readFileSync(R + 'cloudflare/leaderboard-worker.js', 'utf8'); assert(!/`|\$\{/.test(w2));
// 02.12.: Tod im ersten Kampf (keine Kaempfe) -> 0 Punkte, angenommen; Event-Kampf-Raum zusaetzlich in ol -> angenommen, nicht doppelt gezaehlt; Boss-Regel bleibt
{ const ok = async (b, ip) => { const x = await call('POST', '/submit', b, ip); assert.equal(x.status, 200, JSON.stringify(x.j)); return x.j; };
  let j = await ok({...good('nofight-0001'), players: 1, names: ['Nadu'], classes: ['Nightblade'], fl: [], ol: [], won: 0, deaths: 1, room: 1}, '7.7.7.1'); assert.equal(j.score, 0);
  j = await ok({...good('nofight-0002'), players: 1, names: ['Nadu'], classes: ['Nightblade'], fl: [], ol: [1, 2], won: 0, deaths: 1, room: 3}, '7.7.7.2'); assert.equal(j.score, F.lbScore({fl: [], ol: [1, 2], deaths: 1, won: 0}));
  j = await ok({...good('evfight-0001'), players: 1, names: ['Nadu'], classes: ['Nightblade'], fl: [[1, 'n', 3], [2, 'n', 5]], ol: [2, 3], won: 0, deaths: 1}, '7.7.7.3');
  assert.equal(j.score, F.lbScore({fl: [[1, 'n', 3], [2, 'n', 5]], ol: [3], deaths: 1, won: 0}), 'Event-Kampf nicht doppelt');
  j = await ok({...good('dupfight-001'), players: 1, names: ['Nadu'], classes: ['Nightblade'], fl: [[1, 'n', 3], [1, 'n', 3]], ol: [], won: 0, deaths: 0}, '7.7.7.4'); assert.equal(j.score, F.lbScore({fl: [[1, 'n', 3]], ol: [], deaths: 0, won: 0}));
  await bad('boss ausserhalb Raum 10', {...good('bossbad-0001'), fl: [[3, 'b', 5]], won: 0});
  await bad('Sieg ohne Boss', {...good('winnob-0001'), fl: [], ol: [1], won: 1});
  const d = (await call('GET', '/run?id=nofight-0001')).j.run; assert.equal(d.act, 1); assert.equal(d.fights, 0); }
console.log('lb_t OK');
