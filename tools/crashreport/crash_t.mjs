// Test des /crash-Endpunkts gegen lokale SQLite-D1-Attrappe. Aufruf: node tools/crashreport/crash_t.mjs
import {DatabaseSync} from 'node:sqlite'; import fs from 'node:fs'; import assert from 'node:assert/strict';
const R = '/home/claude/dev/';
fs.writeFileSync('/tmp/crash_worker_test.mjs', fs.readFileSync(R + 'cloudflare/leaderboard-worker.js', 'utf8'));
const W = (await import('/tmp/crash_worker_test.mjs')).default;
const db = new DatabaseSync(':memory:'); db.exec(fs.readFileSync(R + 'tools/crashreport/crash.sql', 'utf8'));
const env = {DB: {prepare(sql){ const st = db.prepare(sql); let a = []; const o = {bind(...x){ a = x; return o; }, async first(){ return st.get(...a) || null; }, async run(){ return st.run(...a); }, async all(){ return {results: st.all(...a)}; }}; return o; }}};
const post = async b => { const r = await W.fetch(new Request('https://x.test/crash', {method: 'POST', headers: {'Content-Type': 'text/plain', 'CF-Connecting-IP': '1.2.3.4'}, body: typeof b === 'string' ? b : JSON.stringify(b)}), env); return {s: r.status, j: await r.json()}; };
const rep = {id: 'abc123xyz', kind: 'hang', msg: 'x', stall_ms: 8100, ctx: {ver: 'dev', build: 5, phase: 'enemy', room: 7, role: 'host', pn: 'deadbeef'}, crumbs: ['a', 'b'], log: ['l1'], snap: 'H4sIAAAA'};
assert.equal((await post(rep)).s, 200); assert.equal((await post(rep)).s, 200);   // doppelt: ignoriert
assert.equal(db.prepare('SELECT COUNT(*) n FROM crash_reports').get().n, 1);
assert.equal((await post({...rep, kind: 'stutter', update: 1, stall_ms: 12000})).s, 200);
const row = db.prepare('SELECT * FROM crash_reports').get(); assert.equal(row.kind, 'stutter'); assert.equal(row.stall_ms, 12000); assert.equal(row.phase, 'enemy'); assert.equal(row.player, 'deadbeef'); assert.ok(!/1\.2\.3\.4/.test(JSON.stringify(row)));
assert.equal((await post('nojson')).s, 400); assert.equal((await post({id: '!', kind: 'hang'})).s, 400); assert.equal((await post({id: 'abcdefgh', kind: 'evil'})).s, 400);
assert.equal((await post({id: 'bigbig123', kind: 'error', pad: 'x'.repeat(700000)})).s, 413);
for(let i = 0; i < 40; i++) await post({id: 'rate' + i + 'abcd', kind: 'error', msg: 'm'}); assert.ok(db.prepare('SELECT COUNT(*) n FROM crash_reports').get().n <= 31, 'Mengenbegrenzung');
console.log('crash endpoint ok');
