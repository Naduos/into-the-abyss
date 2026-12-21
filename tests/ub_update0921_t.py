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
        # Gladiator
        ph = await fight('knight', 'gladiator', [])
        check(ph == 'hero', 'Gladiator Kampf')
        r = await E("""(()=>{ const h = S.heroes.knight; const o = {}; S.meta = {};
          h.block = 12; h.status = {}; plCounter(h); o.afterRoundStart = h.status.gcounter || 0;
          h.block = 12; h.hand = []; S.phase = 'hero'; h.status = {}; plCounterEnd(h); o.end33 = h.status.gcounter || 0;
          h.block = 100; h.status = {}; plCounterEnd(h); o.b100 = h.status.gcounter;
          h.block = 2; h.status = {}; plCounterEnd(h); o.b2 = h.status.gcounter || 0;
          h.block = 12; h.status = {}; plCounterEnd(h); const v = h.status.gcounter; h.block = 0; h.hp -= 1; S.actor = S.enemies[0]; dealDamage(h, 5); S.actor = null; plCounter(h); o.afterHit = [v, h.status.gcounter];
          S.meta = {knight:['MCR']}; h.block = 100; h.status = {}; plCounterEnd(h); o.mcr = h.status.gcounter; h.block = 10; plCounterEnd(h); o.mcr10 = h.status.gcounter;
          S.meta = {}; return o; })()""")
        check(r['afterRoundStart'] == 0 and r['end33'] == 3 and r['b100'] == 33 and r['b2'] == 0 and r['afterHit'] == [3, 3] and r['mcr'] == 40 and r['mcr10'] == 4, 'Gladiator Counterstrike ' + json.dumps(r))
        r = await E("(()=>{ const G = SPECS.knight.find(x => x.id==='gladiator'); return G.passive; })()"); check('33%' in r and 'end of his turn' in r, 'Passiv-Text ' + r)
        # Nightblade
        ph = await fight('assassin', 'assassin', [])
        check(ph == 'hero', 'Nightblade Kampf')
        r = await E("(()=>{ const h = S.heroes.assassin; return {invis:h.status.invis||0, hand:h.hand.length, round:S.round, p:SPECS.assassin.find(x=>x.id==='assassin').passive}; })()")
        check(r['invis'] >= 1 and r['hand'] == 5, 'Nightblade startet Invisible ' + json.dumps(r)); check('Starts each fight Invisible' in r['p'], 'Passiv-Text NB')
        await E("refreshUI()"); await A.wait_for_timeout(500); await A.screenshot(path=f'{OUT}/nightblade_invisible_kampf.png')
        # Invisible haelt durch Gegnerzug
        r = await E("(async()=>{ const h = S.heroes.assassin; const hp = h.hp; await endHeroTurn(h); await new Promise(r => setTimeout(r, 6000)); return {hp0:hp, hp1:h.hp, round:S.round, inv:h.status.invis||0}; })()")
        print(r)
        # Ambush
        ph = await fight('knight', 'gladiator', await E("pathTo('MK')"))
        r = await E("(()=>{ const h = S.heroes.knight; return {round:S.round, hand:h.hand.length, en:h.energy, nodes:S.meta}; })()"); print(r)
        check(r['hand'] == 6 and r['round'] == 1, 'Ambush: Starthand 5+1 ' + json.dumps(r))
        ph = await fight('knight', 'gladiator', [])
        r = await E("(()=>{ const h = S.heroes.knight; return {round:S.round, hand:h.hand.length, en:h.energy}; })()"); check(r['hand'] == 5, 'ohne Ambush 5 Karten ' + json.dumps(r))
        # Lifebond
        ph = await fight('knight', 'gladiator', [])
        await E("startRun1('knight','gladiator',[],777,['knight','mage'],{knight:'gladiator',mage:'elemental'},{knight:['JSV'],mage:[]})"); await A.wait_for_timeout(300)
        for i in range(40):
            await E("(()=>{ if(S.phase==='biome') dispatch({t:'biomego', h:'knight'}); })()"); await A.wait_for_timeout(250)
            if await E("S.phase==='hero' && S.heroes.knight.hand.length>0"): break
        r = await E("""(()=>{ const k = S.heroes.knight, m = S.heroes.mage, o = {}; S.meta = {knight: pathTo('JSV')}; S.round = 5; k.mfxLb = null; k.mfxOv = null;
          o.hp = [k.maxHp, m.maxHp];
          k.hp = k.maxHp - 1; m.hp = m.maxHp - 10; k.block = 0; heal(k, 10); o.a = [k.hp === k.maxHp, m.hp - (m.maxHp - 10), k.block];   // 1 fehlt, +2 Lifebond = 12, Ueberheilung 11 -> max 3 an Mage
          k.hp = k.maxHp - 1; heal(k, 10); o.b = [m.hp - (m.maxHp - 10)];                                                                      // Deckel 3 pro Zug: nichts mehr
          S.round = 6; k.hp = k.maxHp - 1; m.hp = m.maxHp - 10; heal(k, 4); o.c = [m.hp - (m.maxHp - 10)];                                     // 4+2-1 = 5 -> 3 (Deckel)
          S.round = 7; k.hp = k.maxHp - 1; m.hp = m.maxHp; heal(k, 4); o.d = m.hp === m.maxHp;                                                  // keiner verletzt: nichts
          S.round = 8; S.meta = {knight:[...pathTo('JSV'), ...pathTo('SK')]}; k.mfxLb = null; k.mfxOv = null; k.hp = k.maxHp - 1; m.hp = m.maxHp - 10; k.block = 0; S.actor = k; heal(k, 10); S.actor = null; o.e = [m.hp - (m.maxHp - 10), k.block];   // Lifebond 3, Rest 11-3=8 -> Overflow Block max 5
          S.meta = {knight: pathTo('JSV')}; k.hp = k.maxHp; heal(k, 3); o.f = m.hp; return o; })()"""); print(r)
        check(r['a'] == [True, 3, 0] and r['b'] == [3] and r['c'] == [3] and r['d'] and r['e'] == [3, 5], 'Lifebond ' + json.dumps(r))
        await B.close()
    print('FAIL' if FAIL else 'ALL OK', FAIL)
asyncio.run(main())
