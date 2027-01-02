import asyncio, os, sys, json
from playwright.async_api import async_playwright
# 21.12.: Gladiator-Counterstrike (Zugende, 33/40%), Nightblade startet Invisible, Ambush (+2 Energie, +1 Karte), Lifebond (+2 Heilung, Ueberheilung -> schwaechster Held, 3/Zug, vor Overflow)
GAME = os.environ.get('GAME', '/tmp/ub/g.html'); OUT = '/home/claude/dev/bilder/update0918'; os.makedirs(OUT, exist_ok=True); FAIL = []
def check(ok, msg):
    print(('OK   ' if ok else 'FAIL ') + msg, flush=True)
    if not ok: FAIL.append(msg)
async def main():
    async with async_playwright() as P:
        B = await P.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await B.new_context(viewport={'width':1280,'height':720})
        await ctx.add_init_script("try{ if(!localStorage.getItem('dc-tips')) localStorage.setItem('dc-tips', JSON.stringify({v:1, seen:[], intro:[], tutAsked:true, tutDone:true})); }catch(e){}")
        A = await ctx.new_page(); A.set_default_timeout(120000)
        A.on('pageerror', lambda e: print('PAGEERR', str(e)[:200]))
        await A.route(lambda u: not u.startswith('file:') and not u.startswith('data:'), lambda r: r.abort())
        await A.goto('file://' + GAME, wait_until='domcontentloaded'); await A.wait_for_timeout(3500)
        await A.evaluate("OPT.speed=3; OPT.name='x'; localStorage.removeItem('abyssMeta')")
        E = A.evaluate
        await E("""window.pathTo = id => { const prev = {start:null}, q = ['start']; while(q.length){ const n = q.shift(); if(n === id) break; for(const m of META_TREE[n].adj) if(!(m in prev)){ prev[m] = n; q.push(m); } }
          const out = []; for(let n = id; n && n !== 'start'; n = prev[n]) out.push(n); return out.reverse(); };""")
        await E("""window.startRun1 = (cls, spec, nodes, seed, party, specs, meta) => { party = party || [cls]; specs = specs || {[cls]:spec}; const roles = {}; party.forEach((c, i) => roles[c] = i ? 'bot' : 'host'); dispatch({t:'start', seed:seed || 777, roles:roles, party:party, specs:specs, mode:'solo', difficulty:'normal', diffMods:[], meta:meta || {[cls]:nodes}}); };""")
        async def fight(cls, spec, nodes, party=None):
            await E(f"startRun1('{cls}','{spec}',{json.dumps(nodes)},777)"); await A.wait_for_timeout(200)
            for i in range(40):
                await E(f"(()=>{{ if(S.phase==='biome') dispatch({{t:'biomego', h:'{cls}'}}); }})()"); await A.wait_for_timeout(250)
                if await E("S.phase==='hero' && S.heroes[S.party[0]].hand.length>0"): break
            return await E("S.phase")
        # Nightblade: Reaper's Chain
        CLS = await E("(()=>{ const f=sp=>Object.keys(SPECS).find(k=>SPECS[k].some(x=>x.id===sp)); return {a:f('assassin'), b:f('barbarian')}; })()"); print(CLS)
        ph = await fight(CLS['a'], 'assassin', [])
        check(ph == 'hero', 'Nightblade Kampf ' + str(ph))
        async def play(js):
            await E("(()=>{" + js + "})()")
            for i in range(60):
                await A.wait_for_timeout(250)
                if await E("S.phase==='hero' && !S.busy && !(typeof ANIM!=='undefined' && ANIM.busy)"): break
            await A.wait_for_timeout(1500)
        info = await E("(()=>({hid:S.party[0], spec:S.heroes[S.party[0]].spec, n:S.enemies.length}))()")
        print(info)
        # 3 Gegner: Ziel (hinten) stirbt durch normalen Treffer -> Kette auf hintersten lebenden
        await E("(async()=>{ const L=S.enemies[0]; const k=Object.keys(MINIONS)[0]; await summonMinion(L,k); await summonMinion(L,k); })()"); await A.wait_for_timeout(2500)
        await E("""(()=>{ const h=S.heroes[S.party[0]]; h.energy=6; h.status={}; S.enemies.forEach(e=>{ e.maxHp=100; e.hp=100; e.block=0; e.status={}; }); })()""")
        r0 = await E("S.enemies.map(e=>[e.id,e.hp,e.dead])")
        await E("(()=>{ const r=rearmost(); r.hp=3; })()")
        await play("const h=S.heroes[S.party[0]]; const c=newCard('ex_reaperchain'); h.hand.push(c); dispatch({t:'play', h:h.id, card:c.id, target:rearmost().id});")
        r1 = await E("S.enemies.map(e=>[e.id,e.hp,!!e.dead])")
        print('vor', r0, 'nach', r1)
        dead = [x for x in r1 if x[2]]; hit = [x for x in r1 if not x[2] and x[1] < 100]
        check(len(dead) >= 1 and len(hit) >= 1, 'Reapers Chain: normaler Kill loest Kette aus ' + json.dumps(r1))
        idx_hit = [i for i,x in enumerate(r1) if not x[2] and x[1] < 100]
        alive_idx = [i for i,x in enumerate(r1) if not x[2]]
        check(idx_hit and idx_hit[-1] == alive_idx[-1], 'Kette trifft den hintersten lebenden Gegner')
        # 02.01. Nutzer: kein Limit mehr, die Kette laeuft, solange jedes Glied toetet
        ph = await fight(CLS['a'], 'assassin', [])
        await E("(async()=>{ const L=S.enemies[0], k=Object.keys(MINIONS)[0]; for(let i=0;i<8 && alive().length<5;i++) await summonMinion(L,k); })()"); await A.wait_for_timeout(2500)
        n0 = await E("(()=>{ const h=S.heroes[S.party[0]]; h.energy=6; h.status={}; const A=alive(); A.forEach((e,i)=>{ e.maxHp=100; e.hp=i?3:100; e.block=0; e.status={}; }); window.__A=A; return A.length; })()")
        await play("const h=S.heroes[S.party[0]]; const c=newCard('ex_reaperchain'); h.hand.push(c); dispatch({t:'play', h:h.id, card:c.id, target:rearmost().id});")
        q = await E("__A.map(e=>[!!e.dead,e.hp])"); print('ohne Limit', q)
        check(n0 >= 5 and all(x[0] for x in q[1:]) and not q[0][0] and q[0][1] < 100, 'Kette ohne Limit: alle schwachen Gegner sterben, das letzte Glied trifft den vordersten ' + json.dumps(q))
        # 02.01. Nutzer: jeder Treffer nutzt Invisible fuer sich, auch das vom Kill davor
        for inv in (0, 1):
            ph = await fight(CLS['a'], 'assassin', [])
            await E("(async()=>{ const L=S.enemies[0], k=Object.keys(MINIONS)[0]; for(let i=0;i<8 && alive().length<3;i++) await summonMinion(L,k); })()"); await A.wait_for_timeout(2500)
            await E("iv=>{ const h=S.heroes[S.party[0]]; h.energy=6; h.status=iv?{invis:1}:{}; const A=alive(); A.forEach((e,i)=>{ e.maxHp=100; e.hp=i===2?3:100; e.block=0; e.status={}; }); window.__A=A; }", inv)
            await play("const h=S.heroes[S.party[0]]; const c=newCard('ex_reaperchain'); h.hand.push(c); dispatch({t:'play', h:h.id, card:c.id, target:rearmost().id});")
            q = await E("({hp:__A.map(e=>e.hp), inv:!!S.heroes[S.party[0]].status.invis})"); print('Invisible je Treffer', inv, q)
            # 7 Schaden x1,5 Invisible = 11 (gerundet), x1,5 Assassinate = 17
            check(q['hp'][2] <= 0 and q['hp'][1] == 83 and q['hp'][0] == 100 and not q['inv'], f'2. Treffer mit Invisible vom Kill davor, danach verbraucht (Start invisible={inv}) ' + json.dumps(q))
        txt = await E("cardDesc(newCard('ex_reaperchain')).replace(/<[^>]*>/g,'')")
        check('rearmost' in txt and 'or kill' in txt and 'max' not in txt, 'Text ' + txt)
        # Barbarian: Thunderous Bellow mit Passiv
        ph = await fight(CLS['b'], 'barbarian', [])
        hid = await E("S.party[0]")
        out = {}
        for pct in (100, 60):
            await E(f"(()=>{{ const h=S.heroes[S.party[0]]; h.hp=Math.floor(h.maxHp*{pct}/100); h.energy=6; h.status={{}}; S.enemies.forEach(e=>{{ e.maxHp=200; e.hp=200; e.block=0; e.status={{}}; }}); }})()")
            await play("const h=S.heroes[S.party[0]]; const c=newCard('wc_bellow'); h.hand.push(c); dispatch({t:'play', h:h.id, card:c.id, target:null});")
            out[pct] = await E("S.enemies.filter(e=>!e.dead).map(e=>200-e.hp)")
        print('bellow', out)
        check(out[60] and out[100] and out[60][0] == out[100][0] + 2, 'Bellow: Passiv +2 unter 75% ' + json.dumps(out))
        await B.close()
    print('FAILS', FAIL)
asyncio.run(main())
