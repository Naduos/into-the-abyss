# Incoming-Audit 19.12.: python3 tests/incaudit/drv.py --game GAME.html --kinds normal,elite,boss [--only key,key] [--rounds 12] --out res.jsonl ; dann python3 tests/incaudit/an.py res.jsonl
import asyncio, sys, json, os, time, argparse
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ap = argparse.ArgumentParser()
ap.add_argument('--game', default='/tmp/night/3/game.html'); ap.add_argument('--only', default=''); ap.add_argument('--kinds', default='normal,elite,boss')
ap.add_argument('--room', type=int, default=6); ap.add_argument('--out', default='/tmp/night/3/res.jsonl'); ap.add_argument('--party', default='knight,mage,assassin,ranger')
ap.add_argument('--rounds', type=int, default=12); ap.add_argument('--shard', default='0/1'); ap.add_argument('--trio', type=int, default=0); ap.add_argument('--affix', default=''); ap.add_argument('--cards', type=int, default=0)
# 20.12.: --hex 1 (2 Hex je Held auf der Hand, Zugende vor dem Gegnerzug), --nm AFFIX|rot (Nightmare, Affix erzwungen), --bidx N (Biom-Stufe), --diff hard, kinds 'event' (Event-Gegner)
ap.add_argument('--hex', type=int, default=0); ap.add_argument('--specs', default=''); ap.add_argument('--seed', type=int, default=21); ap.add_argument('--nm', default=''); ap.add_argument('--bidx', type=int, default=-1); ap.add_argument('--diff', default='')
A = ap.parse_args()
os.environ['GAME_URL'] = 'file://' + A.game
import r40
from playwright.async_api import async_playwright
H = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'harness.js')).read()
INIT = """window.__F=null; { const o=spawnEnemies; spawnEnemies=function(kind){ if(window.__F){const f=window.__F; window.__F=null; return f();} return o.apply(this,arguments); }; }"""
async def to_map(pg):
    for i in range(150):
        ph = await pg.evaluate("S.phase")
        if ph == 'map' and not await pg.evaluate("busy()"): return True
        if ph == 'event' and await pg.evaluate("!S.event && !busy()"): await pg.evaluate("S.phase='map'"); continue   # Event-Kampf ohne Event-Rahmen (Harness) -> zurueck zur Karte
        if ph in ('hero','enemy') and await pg.evaluate("alive().length"):
            await pg.evaluate("(()=>{ for(const e of S.enemies.slice()) if(!e.dead){ e.hp=0; try{killEnemy(e)}catch(x){} } })()")
        else:
            await pg.evaluate(r40.STEP)
        await pg.wait_for_timeout(120)
    print('to_map stuck', await pg.evaluate("S.phase + ' busy=' + busy() + ' ev=' + !!S.event + ' scr=' + [...document.querySelectorAll('.screen.active,.overlay.show')].map(x=>x.id).join(',')"), flush=True)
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
EVENTS = [('forest','hunt_wolf'),('forest','hunt_bear'),('forest','hunt_serpent'),('forest','hunt_falcon'),('forest','stagfree'),('desert','rob'),('mountain','smash'),
  ('night','demon'),('night','attic'),('night','haunt'),('citadel','tram'),('night','bell'),('mountain','wait'),('desert','linger'),('forest','smith'),('desert','hired'),('desert','escort')]
EVJS = {'stagfree':"ev2Fight({ev:'stagfree', list:[{bt:'poachbrute'}, {bt:'poacharcher'}, {bt:'poachknife'}], special:null})",
  'rob':"ev2Fight({ev:'rob', list:POACHERS.map(bt => ({bt})), special:null})",
  'smash':"ev2Fight({ev:'smash', list:[{t:'giant'}], special:{name:'Crystal Giant', desc:EV_CRYSTAL_GIANT.desc}, elite:true})",
  'demon':"ev2Fight({ev:'demon', list:[{t:'demon'}], special:{name:EV_DEMON.name, desc:EV_DEMON.desc}, elite:true})",
  'attic':"ev2Fight({ev:'attic', list:[{be:'phantomduel', hpMul:1.3}, {mn:'imp'}, {mn:'imp'}], special:{name:'The Master of the House', desc:''}, elite:true})",
  'haunt':"ev2Fight({ev:'haunt', list:[{bt:'shade'}, {bt:'moaningwraith'}, {bt:'banshee'}, {bt:'gravehexer'}], special:null})",
  'tram':"ev2Fight({ev:'tram', list:[{be:'conductor'}], special:{name:'The Conductor', desc:''}, elite:true})",
  'bell':"ev2Fight({ev:'bell', list:[{be:'bellwarden'}, {be:'thebell'}], special:{name:'The Bell Warden', desc:''}, elite:true})",
  'wait':"(() => { const base = biomeSpawnNormal(S.room).map(e => ({bt:e.key.slice(2)})).slice(0, 4); base.push({bt:BIOMES[S.biome].normals[0]}); return ev2Fight({ev:'wait', list:base, special:null}); })()",
  'linger':"(() => { const base = biomeSpawnNormal(S.room).map(e => ({bt:e.key.slice(2)})).slice(0, 4); base.push({bt:'scarab'}); return ev2Fight({ev:'linger', list:base, special:null}); })()",
  'smith':"startFight('smith')",
  'hired':"(S.forcedElite = true, S.hiredBlades = true, S.mapOpts=['elite'], dispatch({t:'room',type:'elite'}))",
  'escort':"(S.escort = {left:2, step:0}, S.forcedFights = 2, S.mapOpts=['normal'], dispatch({t:'room',type:'normal'}))"}
def evjs(k):
    if k.startswith('hunt_'): v = k[5:]; return f"ev2Fight({{ev:'hunt', spirit:'{v}', list:HUNT_FIGHTS['{v}'].list, special:null}})"
    return EVJS[k]
NMIDS = ['ascending','venomous','searing','brutal','lacerating','shattering','fortified','thorned','undying','warded','hexing','vampiric','rallying','shielding','elusive','volatile','frenzied','disruptive','plated']
async def main():
    biomes = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'biomes.json')))
    jobs = []
    for b, d in biomes.items():
        for k in d['normals']: jobs.append((b,'normal',k,'N'))
        for k in d['elites']: jobs.append((b,'elite',k,'E'))
        jobs.append((b,'boss',d['boss'],'B'))
    for (b, k) in EVENTS: jobs.append((b, 'event', k, 'V'))
    if A.only: jobs = [j for j in jobs if j[2] in A.only.split(',') or A.only=='all']
    jobs = [j for j in jobs if j[1] in A.kinds.split(',')]
    si, sn = map(int, A.shard.split('/')); jobs = jobs[si::sn]
    async with async_playwright() as p:
        party = A.party.split(',')
        b, pg, errs = await r40.boot(p, party, A.seed, dict(x.split('=') for x in A.specs.split(',')) if A.specs else None)
        pg.on('pageerror', lambda e: errs.append('STACK ' + (getattr(e, 'stack', '') or '')[:400]) if len(errs) < 40 else None)
        pg.on('console', lambda m: errs.append('console: ' + m.text[:300]) if m.type == 'error' and len(errs) < 40 else None)   # 20.12.: auch console.error (TypeError in Vorschau/stats)
        await pg.evaluate(INIT); await pg.evaluate(H)
        await pg.evaluate("OPT.speed=8"); S_DIFF = await pg.evaluate("S.difficulty")
        f = open(A.out, 'a')
        global AFXJS
        for ji, (bi, kind, k, c) in enumerate(jobs):
            t = time.time()
            nmid = '' if not A.nm else (NMIDS[ji % len(NMIDS)] if A.nm == 'rot' else A.nm)
            await pg.evaluate(f"(()=>{{ S.difficulty = {json.dumps('nightmare' if A.nm else (A.diff or S_DIFF))}; window.NM_TEST = {'true' if A.nm else 'false'}; window.__NM_FORCE = {json.dumps([nmid] if nmid else None)}; if({A.bidx} >= 0) S.biomeIdx = {A.bidx}; }})()")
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
            elif kind == 'event':
                if not await to_map(pg): st = 'nomap'
                else:
                    await pg.evaluate(f"S.biome='{bi}'; S.room={A.room}; S.affix={AFXJS}; " + evjs(k))
                    st = 'nofight'
                    for i in range(150):
                        if await pg.evaluate("S.phase==='hero' && !busy() && alive().length"): st = 'ok'; break
                        await pg.wait_for_timeout(100)
            else: st = await fight(pg, bi, kind, spec)
            tag = f"{bi}/{kind}/{k}" + ('/afx'+A.affix if A.affix else '') + ('/nm'+nmid if nmid else '') + ('/hex' if A.hex else '') + (f'/b{A.bidx}' if A.bidx >= 0 else '') + ('/trio' if A.trio and kind=='normal' else '') + f"/r{A.room}"
            if st != 'ok':
                f.write(json.dumps({'tag':tag,'err':st})+'\n'); f.flush(); print(tag, st); 
                if st.startswith('no'): await pg.evaluate("S.phase='map'")
                continue
            names = await pg.evaluate("alive().map(e=>e.name)")
            try:
                res = await asyncio.wait_for(pg.evaluate(f"TH.run({{tag:{json.dumps(tag)}, boss:{'true' if kind=='boss' else 'false'}, cards:{'true' if A.cards else 'false'}, hex:{'true' if A.hex else 'false'}, rounds:{A.rounds * (3 if kind=='boss' else 1)}}})"), 600)
            except Exception as ex:
                res = [{'tag':tag,'err':'timeout '+str(ex)[:80]}]
            for r in res: r['names'] = names; f.write(json.dumps(r)+'\n')
            f.flush(); print(tag, st, len(res), round(time.time()-t,1), flush=True)
        f.write(json.dumps({'tag':'ERRS','errs':errs[:40]})+'\n'); f.close(); await b.close()
asyncio.run(main())
