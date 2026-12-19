# Incoming-Audit 19.12.: python3 tests/incaudit/drv.py --game GAME.html --kinds normal,elite,boss [--only key,key] [--rounds 12] --out res.jsonl ; dann python3 tests/incaudit/an.py res.jsonl
import asyncio, sys, json, os, time, argparse
sys.path.insert(0,'/home/claude/dev-wt/tests')
ap = argparse.ArgumentParser()
ap.add_argument('--game', default='/tmp/night/3/game.html'); ap.add_argument('--only', default=''); ap.add_argument('--kinds', default='normal,elite,boss')
ap.add_argument('--room', type=int, default=6); ap.add_argument('--out', default='/tmp/night/3/res.jsonl'); ap.add_argument('--party', default='knight,mage,assassin,ranger')
ap.add_argument('--rounds', type=int, default=12); ap.add_argument('--shard', default='0/1'); ap.add_argument('--trio', type=int, default=0); ap.add_argument('--affix', default=''); ap.add_argument('--cards', type=int, default=0)
A = ap.parse_args()
os.environ['GAME_URL'] = 'file://' + A.game
import r40
from playwright.async_api import async_playwright
H = open('/home/claude/dev/tests/incaudit/harness.js').read()
INIT = """window.__F=null; { const o=spawnEnemies; spawnEnemies=function(kind){ if(window.__F){const f=window.__F; window.__F=null; return f();} return o.apply(this,arguments); }; }"""
async def to_map(pg):
    for i in range(150):
        ph = await pg.evaluate("S.phase")
        if ph == 'map' and not await pg.evaluate("busy()"): return True
        if ph in ('hero','enemy') and await pg.evaluate("alive().length"):
            await pg.evaluate("(()=>{ for(const e of S.enemies.slice()) if(!e.dead){ e.hp=0; try{killEnemy(e)}catch(x){} } })()")
        else:
            await pg.evaluate(r40.STEP)
        await pg.wait_for_timeout(120)
    return False
AFXJS = 'null'
async def fight(pg, biome, kind, spec):
    if not await to_map(pg): return 'nomap'
    js = f"""(()=>{{ S.biome='{biome}'; S.biomeIdx=Math.min(4,S.biomeIdx||0); S.room={A.room}; S.affix={AFXJS}; S.mapOpts=['{kind}']; BIOMES['{biome}'].boss=BIOMES['{biome}'].boss;
      window.__F = () => {{ {spec} }}; dispatch({{t:'room',type:'{kind}'}}); }})()"""
    await pg.evaluate(js)
    for i in range(150):
        if await pg.evaluate("S.phase==='hero' && !busy() && alive().length"): return 'ok'
        await pg.wait_for_timeout(100)
    return 'nofight:'+await pg.evaluate("S.phase")
async def main():
    biomes = json.load(open('/home/claude/dev/tests/incaudit/biomes.json'))
    jobs = []
    for b, d in biomes.items():
        for k in d['normals']: jobs.append((b,'normal',k,'N'))
        for k in d['elites']: jobs.append((b,'elite',k,'E'))
        jobs.append((b,'boss',d['boss'],'B'))
    if A.only: jobs = [j for j in jobs if j[2] in A.only.split(',') or A.only=='all']
    jobs = [j for j in jobs if j[1] in A.kinds.split(',')]
    si, sn = map(int, A.shard.split('/')); jobs = jobs[si::sn]
    async with async_playwright() as p:
        party = A.party.split(',')
        b, pg, errs = await r40.boot(p, party, 21)
        await pg.evaluate(INIT); await pg.evaluate(H)
        await pg.evaluate("OPT.speed=8")
        f = open(A.out, 'a')
        global AFXJS
        for (bi, kind, k, c) in jobs:
            t = time.time()
            AFXJS = 'null' if not A.affix else (json.dumps(A.affix) if A.affix!='rot' else f"BIOMES['{bi}'].affixes[{len(bi)%2}]")
            if kind == 'normal':
                others = [x for x in biomes[bi]['normals'] if x != k]; i0 = biomes[bi]['normals'].index(k)
                ks = [k] + ([others[i0 % len(others)], others[(i0+5) % len(others)]] if A.trio else [])
                spec = f"const m = roomMult(S.room,'normal')*(COUNT_MULT[{len(ks)}]||1); return {{list:{json.dumps(ks)}.map(k => makeEnemy(BT[k], m)), special:null}};"
            elif kind == 'elite':
                spec = f"const el = BE['{k}'], m = roomMult(S.room,'elite'); return {{list:biomeEliteUnits(el, m), special:el}};"
            else: spec = None
            if kind == 'boss':
                await pg.evaluate(f"BIOMES['{bi}'].boss='{k}'")
                st = await fight(pg, bi, 'boss', "return spawnBiomeOrig('boss');") if False else None
            # boss: use normal spawn flow
            if kind == 'boss':
                if not await to_map(pg): st = 'nomap'
                else:
                    await pg.evaluate(f"S.biome='{bi}'; S.room={A.room}; S.affix={AFXJS}; S.mapOpts=['boss']; dispatch({{t:'room',type:'boss'}})")
                    st = 'nofight'
                    for i in range(150):
                        if await pg.evaluate("S.phase==='hero' && !busy() && alive().length"): st = 'ok'; break
                        await pg.wait_for_timeout(100)
            else: st = await fight(pg, bi, kind, spec)
            tag = f"{bi}/{kind}/{k}" + ('/afx'+A.affix if A.affix else '') + ('/trio' if A.trio and kind=='normal' else '') + f"/r{A.room}"
            if st != 'ok':
                f.write(json.dumps({'tag':tag,'err':st})+'\n'); f.flush(); print(tag, st); 
                if st.startswith('no'): await pg.evaluate("S.phase='map'")
                continue
            names = await pg.evaluate("alive().map(e=>e.name)")
            try:
                res = await asyncio.wait_for(pg.evaluate(f"TH.run({{tag:{json.dumps(tag)}, boss:{'true' if kind=='boss' else 'false'}, cards:{'true' if A.cards else 'false'}, rounds:{A.rounds * (3 if kind=='boss' else 1)}}})"), 600)
            except Exception as ex:
                res = [{'tag':tag,'err':'timeout '+str(ex)[:80]}]
            for r in res: r['names'] = names; f.write(json.dumps(r)+'\n')
            f.flush(); print(tag, st, len(res), round(time.time()-t,1), flush=True)
        f.write(json.dumps({'tag':'ERRS','errs':errs[:10]})+'\n'); f.close(); await b.close()
asyncio.run(main())
