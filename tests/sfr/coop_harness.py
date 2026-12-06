import asyncio, json, os, re
from playwright.async_api import async_playwright
SRC = open('/home/claude/dev/tests/coop_desync.py').read()
INIT = SRC.split('INIT = """')[1].split('"""')[0]
STEP = SRC.split('STEP = """')[1].split('"""')[0]
GAME = os.environ.get('GAME', '/home/claude/src/game.html')
# Testaktion tgive: laeuft als normale Aktion durch Host-Commit/Log (wie 'bmbuy' im Schwarzmarkt) -> auf beiden Clients identisch
PATCH = """(()=>{ if(window.__tg) return; window.__tg=1; const _ex = execute;
 execute = async function(a){ if(a && a.t==='tgive'){ const h=S.heroes[a.h]; if(!h) return; const nc=newCard(a.key); if(a.up) nc.upgraded=true; if(a.foil) nc.foil=true; h.deck.push(nc); if(inCombat() && !h.dead) h.hand.push(nc); updateUnit(h); return; }
   return _ex.apply(this, arguments); }; })()"""
class Coop:
    async def start(self, party, specs, hostHeroes, guestHeroes, seed=7, name_log=None):
        self.p = await async_playwright().start()
        self.b = await self.p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        self.ctx = await self.b.new_context(viewport={'width':1280,'height':720})
        self.pages = {}; self.errs = []; self.log = []
        self.H = await self.mk('host'); await self.H.evaluate("OPT.name='Anna'; OPT.speed=3")
        roles = {h:'host' for h in party}
        await self.H.evaluate(f"dispatch({{t:'start', seed:{seed}, roles:{json.dumps(roles)}, party:{json.dumps(party)}, mode:'solo', specs:{json.dumps(specs)}}})")
        for i in range(80):
            if await self.H.evaluate("S.phase==='hero' && !busy()"): break
            await self.H.evaluate(STEP); await self.H.wait_for_timeout(200)
        await self.H.evaluate("openMenu(); renderPlayersPage()"); await self.H.click('#mpOpen'); await self.H.wait_for_timeout(800)
        self.G = await self.mk('guest'); await self.G.evaluate("OPT.name='Ben'; OPT.speed=3")
        await self.G.evaluate(f"joinGame('{await self.H.evaluate('NET.code')}')"); await self.G.wait_for_timeout(5000)
        for hid in guestHeroes:
            await self.H.click(f'.mphero button[data-h="{hid}"][data-s="g1"]'); await self.H.wait_for_timeout(800)
        await self.H.evaluate("closeMenu()")
        await self.settle(1500)
    async def mk(self, name):
        pg = await self.ctx.new_page()
        pg.on('pageerror', lambda e: self.errs.append(name+': '+str(e)[:300]))
        pg.on('console', lambda m: self.errs.append(name+' console: '+m.text[:300]) if m.type=='error' else None)
        async def relay(m):
            for n, o in self.pages.items():
                if n != name: asyncio.ensure_future(o.evaluate("m=>window.__recv(m)", json.loads(m)))
        await pg.expose_function('relay', relay)
        await pg.add_init_script(INIT + f"window.__me='{name}';")
        await pg.route('**/unpkg.com/**', lambda r: r.abort())
        await pg.goto('file://'+GAME); await pg.wait_for_timeout(1500)
        await pg.evaluate(PATCH)
        self.pages[name] = pg; return pg
    async def idle(self, pg):
        for i in range(150):
            if await pg.evaluate("!busy()"): return
            await pg.wait_for_timeout(100)
    async def settle(self, ms=900):
        await self.H.wait_for_timeout(ms); await self.idle(self.H); await self.idle(self.G); await self.H.wait_for_timeout(200)
    def pg_of(self, hid):
        return self.G if hid in self.guestHeroes else self.H
    async def act(self, hid, a, ms=700):
        a = {**a, 'h':hid}
        await self.pg_of(hid).evaluate(f"dispatch({json.dumps(a)})"); await self.settle(ms)
    async def hashes(self, tag):
        hs = await self.H.evaluate("stateHash()"); gs = await self.G.evaluate("stateHash()")
        ok = hs == gs; self.log.append((tag, ok, hs, gs)); print(('SAME ' if ok else 'DIFF ') + tag, hs, gs if not ok else '')
        return ok

async def hero_state(c, pg, hid):
    return await pg.evaluate(f"(()=>{{const h=S.heroes['{hid}']; return {{hp:h.hp,en:h.energy,hand:h.hand.map(x=>x.id+':'+x.key+(x.dwCopy?'*':'')),st:h.status,tmp:h.thLuck,streak:h.thStreak,rig:h.thRigged,rev:(h.dwRev||[]).length,luc:h.dwLucid}}}})()")
async def en_state(pg):
    return await pg.evaluate("S.enemies.filter(e=>!e.dead).map(e=>({id:e.id,k:e.key,hp:e.hp,inf:e.status.dbInfect||0,vir:e.status.dbVir||0,zero:e.status.dbZero||0}))")
async def play_att(c, hid, tid, maxn=9, tag=''):
    n = 0
    for _ in range(maxn):
        r = await c.pg_of(hid).evaluate(f"""(()=>{{ const h=S.heroes['{hid}']; if(S.phase!=='hero'||h.turnDone||h.dead) return null; const e=S.enemies.find(x=>x.id==='{tid}'&&!x.dead)||alive()[0]; if(!e) return null;
          const cd=h.hand.find(c=>{{const s=stats(c); return s.dmg>0 && !s.aoe && s.cost<=h.energy && !CARDS[c.key].unplayable && !CARDS[c.key].exhaust && !CARDS[c.key].allyTarget && !CARDS[c.key].selfOnly && !axBlocked(h,s);}});
          if(!cd) return null; return [cd.id, cd.key, e.id]; }})()""")
        if not r: break
        await c.act(hid, {'t':'play','card':r[0],'target':r[2]}, 500); n += 1
        if not await c.hashes(f'{tag} {hid} plays {r[1]}'): break
    return n
async def end_turns(c, order):
    for hid in order:
        if await c.pg_of(hid).evaluate(f"(()=>{{const h=S.heroes['{hid}']; return S.phase==='hero'&&!h.turnDone&&!h.dead}})()"):
            await c.act(hid, {'t':'end'}, 400)
    await c.settle(1500)
async def wait_turn(c, rnd0):
    for i in range(150):
        r = await c.H.evaluate("[S.phase,S.round,busy()]")
        if r[0]=='hero' and r[1]>rnd0 and not r[2]: break
        if r[0] not in ('hero',): break
        await c.H.wait_for_timeout(200)
    await c.settle(500)
async def play_key(c, hid, key, tid=None, tag='', opt=None):
    r = await c.pg_of(hid).evaluate(f"(()=>{{const h=S.heroes['{hid}']; const cd=h.hand.find(c=>c.key==='{key}'); return cd?cd.id:null}})()")
    if r is None: print('  !! card not in hand', key); return False
    a = {'t':'play','card':r}
    if tid: a['target']=tid
    await c.act(hid, a, 700); return await c.hashes(f'{tag} {hid} plays {key}')
async def give(c, hid, key, up=False, foil=False):
    a={'t':'tgive','h':hid,'key':key}
    if up: a['up']=True
    if foil: a['foil']=True
    await c.pg_of(hid).evaluate(f"dispatch({json.dumps(a)})"); await c.settle(300)
