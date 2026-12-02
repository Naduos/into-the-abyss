// Leaderboard: Formel-Unit-Test + Worker gegen lokale SQLite-D1-Attrappe. Aufruf: node tests/lb_t.mjs
import {DatabaseSync} from 'node:sqlite';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const R = '/home/claude/dev/';
// --- Formel (aus ev2/c30/lbscore.js) ---
const F = new Function(fs.readFileSync(R + 'ev2/c30/lbscore.js', 'utf8') + '\nreturn {lbScore, lbFightPts, lbOtherPts, lbBase, LB_AVG_TURNS, LB_TIME_MAX, LB_TIME_MIN, LB_WIN_BONUS};')();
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
db.exec("CREATE TABLE runs (id INTEGER PRIMARY KEY AUTOINCREMENT, created_at TEXT NOT NULL DEFAULT (datetime('now')), players INTEGER NOT NULL CHECK (players BETWEEN 1 AND 4), names TEXT NOT NULL, classes TEXT NOT NULL DEFAULT '', difficulty TEXT NOT NULL DEFAULT 'normal', score INTEGER NOT NULL, won INTEGER NOT NULL DEFAULT 0, act INTEGER NOT NULL DEFAULT 1, fights INTEGER NOT NULL DEFAULT 0, elites INTEGER NOT NULL DEFAULT 0, bosses INTEGER NOT NULL DEFAULT 0, events INTEGER NOT NULL DEFAULT 0, turns INTEGER NOT NULL DEFAULT 0, deaths INTEGER NOT NULL DEFAULT 0, version TEXT NOT NULL DEFAULT '', run_id TEXT UNIQUE, ip_hash TEXT DEFAULT '')");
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
await bad('difficulty hard (noch aus)', good('run-bbbbbbbc1', {difficulty: 'hard'}));
await bad('Tode 99', good('run-bbbbbbbc2', {deaths: 99}));
await bad('run_id', good('x'));
await bad('kein JSON', '{{{');
await bad('Event in Bossraum', good('run-bbbbbbbc3', {ol: [10]}));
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
console.log('lb_t OK');
