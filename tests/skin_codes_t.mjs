// Geschenk-Codes: Worker /redeem gegen lokale SQLite. Aufruf: node tests/skin_codes_t.mjs
import {DatabaseSync} from 'node:sqlite'; import fs from 'node:fs'; import assert from 'node:assert/strict'; import {execFileSync} from 'node:child_process'; import {createHash} from 'node:crypto';
const R = '/home/claude/dev/'; fs.writeFileSync('/tmp/skin_worker_test.mjs', fs.readFileSync(R + 'cloudflare/leaderboard-worker.js')); const W = (await import('/tmp/skin_worker_test.mjs')).default, db = new DatabaseSync(':memory:');
db.exec(execFileSync('python3', [R + 'tools/skin_codes.py', '--tabellen'], {encoding:'utf8'}));
const env = {DB:{prepare(sql){ const st = db.prepare(sql); let a = []; const o = {bind(...x){ a = x; return o; }, async first(){ return st.get(...a) || null; }, async run(){ return {meta:{changes:Number(st.run(...a).changes)}}; }}; return o; }}};
const add = (c, k, m) => db.prepare('INSERT INTO gift_codes (hash, keys, max_uses) VALUES (?, ?, ?)').run(createHash('sha256').update('gift' + c).digest('hex'), k, m), P = c => c.repeat(20);
const go = async (code, pid, ip = '1.1.1.1') => (await W.fetch(new Request('https://x.test/redeem', {method:'POST', headers:{'CF-Connecting-IP':ip}, body:JSON.stringify({code, pid})}), env)).json();
add('AAAABBBBCCCC', 'pack1', 1); add('DDDDEEEEFFFF', 'pack1,pack2', 2);
assert.deepEqual(await go('AAAABBBBCCCC', P('a')), {ok:true, keys:['pack1']}); assert.deepEqual(await go('AAAABBBBCCCC', P('a')), {ok:true, keys:['pack1']}); assert.equal((await go('AAAABBBBCCCC', P('b'))).error, 'used');
assert.deepEqual((await go('DDDDEEEEFFFF', P('a'))).keys, ['pack1', 'pack2']); assert.equal((await go('DDDDEEEEFFFF', P('b'))).ok, true); assert.equal((await go('DDDDEEEEFFFF', P('c'))).error, 'used');
assert.equal((await go('AAAABBBBCCCC', 'kurz')).error, 'code'); for(let i = 0; i < 12; i++) assert.equal((await go('XXXXXXXXXXX' + 'ABCDEFGHJKLM'[i], P('d'), '2.2.2.2')).error, 'code');
assert.equal((await go('XXXXXXXXXXXX', P('d'), '2.2.2.2')).error, 'rate'); assert.equal((await go('AAAABBBBCCCC', P('a'), '3.3.3.3')).ok, true); add('ABCD', 'pack1', 1); add('SEHRLANGERCODE123456', 'pack2', 3); assert.equal((await go('ABCD', P('e'), '4.4.4.4')).ok, true); assert.equal((await go('SEHRLANGERCODE123456', P('e'), '4.4.4.4')).ok, true); assert.equal((await go('ABC', P('e'), '4.4.4.4')).error, 'code'); console.log('skin_codes ok');
