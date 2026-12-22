# Koop-Determinismus ueber VOLLE Kaempfe: Host + Gast, stateHash je Runde, Elites, Bosse und Event-Gegner.
# usage: GAME=/pfad/game.html python3 tests/bosscoop_all.py [elite:thornwood boss:malgrath event:smith ...]   (ohne Argumente: alles)
# Optional REJOIN=1: Gast tritt in Runde 3 jedes Bosskampfs neu bei, danach muss der Hash wieder gleich sein.
import asyncio, json, os, sys
from playwright.async_api import async_playwright
SRC = open('/tmp/coop_desync.py').read()
INIT = SRC.split('INIT = """')[1].split('"""')[0]
STEP = SRC.split('STEP = """')[1].split('"""')[0]
ELITES = {'thornwood':'forest','bloodbloom':'forest','briarblades':'forest','bramblegolem':'forest','vampirelord':'night','lichking':'night','necromancer':'night','phantomduel':'night','juggernaut':'mountain','granitetitan':'mountain','dwarfthane':'mountain','runeshaman':'mountain','colossalworm':'desert','scarabqueen':'desert','cactuswarlord':'desert','miragedjinn':'desert'}
BOSSES = {'morrgan':'forest','malgrath':'night','vaelor':'mountain','khepri':'desert'}
EVJS={
 'smith':"(async()=>{ S.biome='forest'; S.biomeIdx=0; S.room=4; S.efUp={[S.party[S.party.length-1]]:2}; await startFight('smith'); })()",
 'demon':"(async()=>{ S.biome='forest'; S.biomeIdx=0; S.room=4; await ev2Fight({ev:'demon', list:[{t:'demon'}], special:{name:EV_DEMON.name, desc:EV_DEMON.desc}, elite:true}); })()",
 'smash':"(async()=>{ S.biome='forest'; S.biomeIdx=0; S.room=4; await ev2Fight({ev:'smash', list:[{t:'giant'}], special:{name:'Crystal Giant', desc:EV_CRYSTAL_GIANT.desc}, elite:true}); })()",
 'wolf':"(async()=>{ S.event={hunted:[]}; S.biome='forest'; S.biomeIdx=0; S.room=4; await ev2Fight({ev:'hunt', spirit:'wolf', list:HUNT_FIGHTS.wolf.list, special:null}); })()",
 'bear':"(async()=>{ S.event={hunted:[]}; S.biome='forest'; S.biomeIdx=0; S.room=4; await ev2Fight({ev:'hunt', spirit:'bear', list:HUNT_FIGHTS.bear.list, special:null}); })()",
 'serpent':"(async()=>{ S.event={hunted:[]}; S.biome='forest'; S.biomeIdx=0; S.room=4; await ev2Fight({ev:'hunt', spirit:'serpent', list:HUNT_FIGHTS.serpent.list, special:null}); })()",
 'falcon':"(async()=>{ S.event={hunted:[]}; S.biome='forest'; S.biomeIdx=0; S.room=4; await ev2Fight({ev:'hunt', spirit:'falcon', list:HUNT_FIGHTS.falcon.list, special:null}); })()",
 'attic':"(async()=>{ S.biome='night'; S.biomeIdx=0; S.room=4; await ev2Fight({ev:'attic', list:[{be:'phantomduel', hpMul:1.3}, {mn:'imp'}, {mn:'imp'}], special:{name:'The Master of the House', desc:'x'}, elite:true}); })()",
 'rob':"(async()=>{ S.biome='forest'; S.biomeIdx=0; S.room=4; await ev2Fight({ev:'rob', list:POACHERS.map(bt => ({bt})), special:null}); })()",
 'stagfree':"(async()=>{ S.biome='forest'; S.biomeIdx=0; S.room=4; await ev2Fight({ev:'stagfree', list:[{bt:'poachbrute'}, {bt:'poacharcher'}, {bt:'poachknife'}], special:null}); })()",
 'hired':"(async()=>{ S.biome='mountain'; S.biomeIdx=0; S.room=4; S.hiredBlades=true; S.eliteBag=['granitetitan']; await startFight('elite'); })()",
}

ALL = ['elite:' + k for k in ELITES] + ['boss:' + k for k in BOSSES] + ['event:' + k for k in EVJS]
async def main():
    todo = sys.argv[1:] or ALL
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width':1280,'height':720})
        pages = {}; errs = []
        async def mk(name):
            pg = await ctx.new_page()
            pg.on('pageerror', lambda e: errs.append(name+': '+str(e)[:200]))
            pg.on('console', lambda m: errs.append(name+' console: '+m.text[:900]) if (m.type=='error' and 'ERR_FAILED' not in m.text and 'Failed to load' not in m.text) else None)
            async def relay(m):
                for n, o in pages.items():
                    if n != name: asyncio.ensure_future(o.evaluate("m=>window.__recv(m)", json.loads(m)))
            await pg.expose_function('relay', relay)
            await pg.add_init_script(INIT + f"window.__me='{name}';")
            await pg.route('**/unpkg.com/**', lambda r: r.abort())
            await pg.goto('file://' + os.environ.get('GAME', '/home/claude/src/game.html')); await pg.wait_for_timeout(1500)
            pages[name] = pg; return pg
        H = await mk('host'); await H.evaluate("OPT.name='Anna'; OPT.speed=6")
        await H.evaluate("dispatch({t:'start', seed:7, roles:{knight:'host',mage:'host',brawler:'host'}, party:['knight','mage','brawler'], mode:'solo', specs:{knight:'templar',mage:'elemental',brawler:'knockout'}})")
        for i in range(60):
            if await H.evaluate("S.phase==='hero' && !busy()"): break
            await H.evaluate(STEP); await H.wait_for_timeout(200)
        await H.evaluate("openMenu(); renderPlayersPage()"); await H.click('#mpOpen'); await H.wait_for_timeout(800)
        code = await H.evaluate('NET.code')
        G = await mk('guest'); await G.evaluate("OPT.name='Ben'; OPT.speed=6")
        await G.evaluate(f"joinGame('{code}')"); await G.wait_for_timeout(5000)
        await H.click('.mphero button[data-h="mage"][data-s="g1"]', timeout=180000); await H.wait_for_timeout(800); await H.evaluate("closeMenu()")
        async def both(js):
            await H.evaluate(js); await G.evaluate(js)
        async def idle():
            for pg in (H, G):
                for i in range(200):
                    if await pg.evaluate("!busy()"): break
                    await pg.wait_for_timeout(100)
        res = {}
        for item in todo:
            kind, key = item.split(':')
            await both("(()=>{ heroList().forEach(h=>{h.dead=false; h.hp=h.maxHp;}); S.biomeFor=null; S.evFight=null; S.event={hunted:[]}; })()")
            if kind == 'boss':
                await both("(()=>{ S.biome='%s'; BIOMES[S.biome].boss='%s'; S.biomeIdx=0; S.room=8; S.phase='map'; S.mapVote={}; S.mapOpts=['boss']; })()" % (BOSSES[key], key))
                await H.evaluate("dispatch({t:'room', type:'boss'})")
            elif kind == 'elite':
                await both("(()=>{ S.biome='%s'; S.biomeIdx=0; S.room=4; S.eliteBag=['%s']; S.phase='map'; S.mapVote={}; S.mapOpts=['elite']; })()" % (ELITES[key], key))
                await H.evaluate("dispatch({t:'room', type:'elite'})")
            else:
                await both("(async()=>{ " + EVJS[key].strip()[len("(async()=>{"):-len("})()")] + " })()")
            await H.wait_for_timeout(3000)
            if kind != 'event':   # nach einer Niederlage laeuft deren Abspann noch: Raumwahl wiederholen, bis der Kampf startet
                for t in range(6):
                    if await H.evaluate("S.enemies && S.enemies.length>0 && S.phase!=='map' && S.phase!=='lost' && S.phase!=='won'"): break
                    await idle(); await H.wait_for_timeout(1500)
                    await both("(()=>{ heroList().forEach(h=>{h.dead=false; h.hp=h.maxHp;}); S.phase='map'; S.mapVote={}; S.enemies=[]; S.mapOpts=['%s']; })()" % kind); await H.evaluate("dispatch({t:'room', type:'%s'})" % kind); await H.wait_for_timeout(3000)
            for w in range(60):
                if await H.evaluate("S.enemies && S.enemies.length>0 && !['post','map','lost','won','biome','deeper'].includes(S.phase)"): break
                await H.wait_for_timeout(500)
            await idle()
            # VOLLE Kampflaenge: Gegner-HP x LONG (Standard 4), Helden-HP einmalig x3, damit der naive Bot-Zug nicht nach 3 Runden gewinnt
            LONG = float(os.environ.get('LONG', '4'))
            if LONG != 1:
                await both("(()=>{ for(const e of (S.enemies||[])){ e.hp = e.maxHp = Math.round(e.maxHp * %s); } heroList().forEach(h => { if(!h.__big){ h.__big = 1; h.maxHp *= 3; } h.hp = h.maxHp; h.dead = false; }); })()" % LONG)
            diffs = 0; rounds = 0; last = None; rj = ''
            for k in range(int(os.environ.get('MAXSTEPS', '3000'))):
                ph = await H.evaluate("S.phase")
                if ph in ('post', 'map', 'lost', 'won', 'biome', 'deeper'): break
                await H.evaluate(STEP); await G.evaluate(STEP); await H.wait_for_timeout(200)
                if await H.evaluate("S.phase==='hero' && !busy()") and await G.evaluate("S.phase==='hero' && !busy()"):
                    r = await H.evaluate("S.round")
                    if r > int(os.environ.get('MAXR', '40')): break
                    if r != last:
                        last = r; rounds += 1; await idle()
                        hs, gs = await H.evaluate("stateHash()"), await G.evaluate("stateHash()")
                        if hs != gs: diffs += 1; print('   DIFF', item, 'round', r, flush=True)
                        if os.environ.get('REJOIN') and rounds == 3:
                            await G.evaluate(f"joinGame('{code}')"); await G.wait_for_timeout(6000); await idle()
                            hs, gs = await H.evaluate("stateHash()"), await G.evaluate("stateHash()"); rj = 'rejoin ' + ('SAME' if hs == gs else 'DIFF')
                            if hs != gs: print('   H', await H.evaluate('stateStr()'), '\n   G', await G.evaluate('stateStr()'), flush=True)
            if not rounds: print('   FAIL', item, 'Kampf ist nicht gestartet', flush=True)
            res[item] = {'rounds': rounds, 'diff': diffs, 'phase': await H.evaluate("S.phase"), 'rejoin': rj}
            print(item, res[item], flush=True)
            await both("(()=>{ S.phase='map'; S.enemies=[]; })()")
        print('ERRS', errs[:8]); print('ALL SAME' if all(v['diff'] == 0 for v in res.values()) else 'DESYNC'); await b.close()
asyncio.run(main())
