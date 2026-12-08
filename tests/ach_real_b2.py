# Natuerliche Gegenproben (Elites/Bosse): Gegner-KI laeuft echt ueber mehrere Runden, der "ohne X"-Fall wird real ausgeloest, danach Kill -> darf NICHT freischalten.
from ach_real_lib import *
OV = open('/home/claude/dev/tests/ach_real_b.py').read().split('OV = r"""')[1].split('"""')[0]
STALL = r"""
R.stall = async function(cond, max = 12, o = {}){
  const seen = [];
  for(let i = 0; i < max && S.phase === 'hero'; i++){
    for(const h of heroList()){ h.maxHp = h.hp = 9999; if(!o.keepBlock) h.block = 0; h.dead = false; }
    for(const e of S.enemies) if(!e.dead && !e.minion && !e._big && o.big !== false){ e._big = 1; e.maxHp = 3000; e.hp = 1500; }
    for(const e of S.enemies) if(!e.dead && e.elk === 'egg' && e.maxHp < 100){ e.maxHp = e.hp = 100; }
    seen.push(S.enemies.filter(e => !e.dead && e.intent).map(e => (e.elk || e.key) + ':' + (e.intent.elx || e.intent.name || '')).join(','));
    if(o.each) await o.each(i);
    await R.endTurn();
    if(cond && cond()) break;
  }
  return seen;
};
"""
async def run(pg, id, party, opts, js):
    return await scen(pg, party, opts, js, 200)
async def main():
    only = sys.argv[1].split(',') if len(sys.argv) > 1 else None
    p, b, pg, errs = await rlaunch(); await pg.evaluate(OV); await pg.evaluate(STALL); res = {}
    K = ['knight']
    T = {
     'el_bloodbloom': ("await TT.eliteFight('bloodbloom'); const q = S.enemies.find(x => x.elk === 'bloodbloom'); const F = ACH.f; const s = await R.stall(() => F.rootHeal, 8); const hp0 = q.hp; q.hp = 2; await R.kill(q); return {s, rootHeal:F.rootHeal, dead:q.dead};", False),
     'el_vampire': ("await TT.eliteFight('vampirelord'); const q = S.enemies.find(x => x.elk === 'vampirelord'); const F = ACH.f; const s = await R.stall(() => F.vampDrank, 8); const ch = q.elv && q.elv.chal; q.hp = 2; await R.kill(q); return {s, drank:F.vampDrank, chal:ch, dead:q.dead};", False),
     'el_scarabq': ("await TT.eliteFight('scarabqueen'); const q = S.enemies.find(x => x.elk === 'scarabqueen'); const F = ACH.f; const s = await R.stall(() => F.egg, 8); q.hp = 2; await R.kill(q); return {s, egg:F.egg, dead:q.dead};", False),
     'el_cactus': ("await TT.eliteFight('cactuswarlord'); const q = S.enemies.find(x => x.elk === 'cactuswarlord'); const F = ACH.f; const th = []; const s = await R.stall(() => { th.push(q.passive && q.passive.thorns); return F.thorns4; }, 12); q.hp = 2; await R.kill(q); return {s:s.length, t4:F.thorns4, th, dead:q.dead};", None),
     'el_giant': ("await TT.eliteFight('giant'); const q = S.enemies.find(x => x.efk === 'crystal'); const F = ACH.f; const s = await R.stall(() => F.refract, 8, {each: async () => { await R.hit(q); }}); const li = q.efv && q.efv.light; q.hp = 2; await R.kill(q); return {s, refract:F.refract, light:li, dead:q.dead};", False),
     'el_duelist': ("await TT.eliteFight('phantomduel'); const q = S.enemies.find(x => x.elk === 'phantomduel'); const F = ACH.f; const s = await R.stall(() => F.duelEG, 8, {each: async () => { await R.hit(q); }}); q.hp = 2; await R.kill(q); return {s, eg:F.duelEG, dead:q.dead};", False),
     'boss_khepri': ("await TT.fight('boss',{biome:'desert'}); const F = ACH.f; const b = S.enemies.find(x => x.key === 'b_khepri'); b.maxHp = 3000; b.hp = 900; b._big = 1; const s = await R.stall(() => F.devour, 14, {each: async () => { if(S.round < 2) await R.hit(b); }}); const ph = b.phase; await R.killAll(); return {s, devour:F.devour, ph};", False),
    }
    for id, (js, exp) in T.items():
        if only and id not in only: continue
        r = await run(pg, id, K, {}, js); g = await pg.evaluate("(id) => TT.got(id)", id)
        ok = (g == exp) if exp is not None else True
        print('OK  ' if ok else 'FAIL', id, 'got=', g, str(r)[:420], flush=True); res[id] = {'got':g, 'ok':ok, 'r':str(r)[:400]}
    print('errors:', errs[:5]); json.dump(res, open('/tmp/achtest/res_b2.json', 'w'), indent=1)
    await b.close(); await p.stop()
asyncio.run(main())
