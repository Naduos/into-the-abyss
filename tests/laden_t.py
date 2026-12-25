"""Laden (shopscene.js): Koop (stateHash gleich, Kauf-Animation nur beim Besitzer), Anordnung in mehreren Fenstergroessen, Lichtstufen, Umgebungen.
usage: GAME=/tmp/x/g.html python3 tests/laden_t.py"""
import asyncio, json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import netlock
from playwright.async_api import async_playwright
SRC = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'coop_desync.py')).read(); INIT = SRC.split('INIT = """')[1].split('"""')[0]; STEP = SRC.split('STEP = """')[1].split('"""')[0]
GAME = 'file://' + os.environ.get('GAME', '/home/claude/src/game.html'); fails = []
def ok(c, t): print('ok  ' if c else 'FAIL', t); c or fails.append(t)
SHOP = "b=>{ const fin=b==='sanctum'; if(!fin && S.fin){ S.fin=null; S.phase='map'; } S.biome=fin?'citadel':b; S.biomeIdx=fin?3:1; S.enemies=[]; heroList().forEach(h=>{ h.gold=900; h.gems=[]; for(let i=0;i<6;i++) h.gems.push(rollGem('gem')); }); if(!fin) return enterRoom('shop'); S.fin={st:'sanctum',ready:{}}; S.phase='finsanctum'; fin3Init(); Object.values(S.post).forEach(x=>x.shopDone=false); fin3View='shop'; hideAllScreens(); fin3Show(); }"
WATCH = "()=>{ window.__fx=0; new MutationObserver(l=>l.forEach(m=>m.addedNodes.forEach(n=>{ if(n.className==='smfx') window.__fx++; }))).observe(document.body,{childList:true}); }"
async def send(o, m):
    try: await o.evaluate("m=>window.__recv(m)", json.loads(m))
    except Exception: pass
async def koop(b):
    ctx = await b.new_context(viewport={'width': 1280, 'height': 720}); pages = {}; errs = []
    async def mk(name):
        pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(name + ': ' + str(e)[:300]))
        async def relay(m):
            for n, o in pages.items():
                if n != name: asyncio.ensure_future(send(o, m))
        await pg.expose_function('relay', relay); await pg.add_init_script(INIT + f"window.__me='{name}';"); await pg.route(re.compile(r'^(https?|wss?):'), lambda r: r.abort())
        await pg.goto(GAME); await pg.wait_for_timeout(1500); pages[name] = pg; return pg
    P = {'knight': 'templar', 'mage': 'elemental'}; H = await mk('host'); await H.evaluate("OPT.name='Anna'; OPT.speed=2")
    await H.evaluate("P=>dispatch({t:'start', seed:7, roles:Object.fromEntries(Object.keys(P).map(k=>[k,'host'])), party:Object.keys(P), mode:'solo', specs:P})", P)
    for i in range(80):
        if await H.evaluate("S.phase==='hero' && !busy()"): break
        await H.evaluate(STEP); await H.wait_for_timeout(200)
    await H.evaluate("openMenu(); renderPlayersPage()"); await H.click('#mpOpen'); await H.wait_for_timeout(800)
    G = await mk('guest'); await G.evaluate("OPT.name='Ben'; OPT.speed=2"); await G.evaluate(f"joinGame('{await H.evaluate('NET.code')}')"); await G.wait_for_timeout(5000)
    await H.click('.mphero button[data-h="mage"][data-s="g1"]'); await H.wait_for_timeout(1500); await H.evaluate("closeMenu()")
    for pg in (H, G):
        for _ in range(100):
            if await pg.evaluate("!busy()"): break
            await pg.wait_for_timeout(100)
        await pg.evaluate(WATCH); await pg.evaluate(SHOP, 'mountain')
    for pg in (H, G):
        for _ in range(100):
            if await pg.evaluate("!!document.querySelector('#roomScreen.show.sms #shopCards .card')"): break
            await pg.evaluate("()=>{ hideOverlay(); postFlow(); }"); await pg.wait_for_timeout(200)
        print(await pg.evaluate("[S.phase, busy(), menuOpen(), roomScreen.className, myRole(), JSON.stringify(S.roles)]"))
    async def eq(t):
        await H.wait_for_timeout(1400); a, c = await H.evaluate("stateHash()"), await G.evaluate("stateHash()"); ok(a == c, f'stateHash gleich: {t} {a} {c}'); r = [await x.evaluate("(()=>{ const n=window.__fx; window.__fx=0; return n; })()") for x in (H, G)]; return r
    await eq('Laden offen')
    for who, nm in ((H, 'Host'), (G, 'Gast')):
        ok(await who.evaluate("!!document.querySelector('.sms .shx-bg svg .sm-k-mountain')"), f'{nm} sieht den Laden')
        for sel, t in (('#shopCards .shop-item:not(.sold) .card', 'Karte'), ('#shopGems .shop-item:not(.sold) .gemtile', 'Gem'), ('#shopSell .gmini', 'Verkauf')):
            g0 = await who.evaluate("viewHero().gold"); ob = await who.evaluate("s=>{ const e=document.querySelector(s), r=e.getBoundingClientRect(), x=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2); const o=e.contains(x)?'':(x.id||x.className); e.click(); return o; }", sel); ok(not ob or ob.startswith('tut'), f'{nm} {t}: nichts liegt darueber {ob}'); r = await eq(f'{nm} {t}'); g1 = await who.evaluate("viewHero().gold")
            ok(g0 != g1, f'{nm} {t}: Gold {g0} -> {g1}'); ok(r == ([1, 0] if who is H else [0, 1]), f'{nm} {t}: Animation nur beim Besitzer {r}')
    # schnell hintereinander kaufen, waehrend die Animation laeuft
    await H.evaluate("()=>{ for(let i=0;i<3;i++){ const e=document.querySelector('#shopSell .gmini'); e && e.click(); } }"); r = await eq('drei schnelle Verkaeufe'); ok(r[1] == 0 and not await H.evaluate("document.querySelectorAll('.smfx').length"), f'Ebenen aufgeraeumt {r}')
    ok(not errs, 'keine Seitenfehler (Koop) ' + str(errs[:3])); await ctx.close()
LAY = """()=>{ const k=document.querySelector('#stage').getBoundingClientRect().width/1280, R=e=>e.getBoundingClientRect(), P=[...document.querySelectorAll('.sms .shx-panel')].map(R), head=R(document.querySelector('.sm-head')), box=R(document.querySelector('.sm-k-'+SHOPX.key()+' .sm-chest')), u=R(document.querySelector('.shx-ui'));
 const hit=(a,b)=>Math.min(a.right,b.right)-Math.max(a.left,b.left)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1; let o=0; P.forEach((a,i)=>P.forEach((b,j)=>{ if(j>i&&hit(a,b)) o++; }));
 const over=[...document.querySelectorAll('.sms .shop-item')].filter(e=>{ const p=R(e.closest('.shx-panel')), r=R(e); return r.left<p.left-1||r.right>p.right+1||(!e.closest('#shopSell')&&r.bottom>p.bottom+1); }).length, l=R(document.querySelector('#shopLeave'));
 return {head:P.some(a=>hit(a,head)||hit(a,box)), o, over, leave:hit(l,head)||P.some(a=>hit(a,l)), low:Math.max(...P.map(a=>a.bottom))<=u.bottom+1, dach:(()=>{ const s=R(document.querySelector('.sms .shx-bg svg.sm-svg')), q=document.createRange(); q.selectNodeContents(document.querySelector('.sms .shx-head h1')); const h=R(q), f=s.width/1280, x=(l.right-s.left)/f; return x>884||hit(l,h) ? [x,(h.right-s.left)/f,(l.left-s.left)/f].map(Math.round).join() : 0; })(), k}; }"""
GEMS = """gs=>{ const h=viewHero(), p=S.post[h.id]; p.shop.gems=Array.from({length:4},(_,i)=>({gem:gs&&GEM_TYPES[gs[i][0]]?{id:9e5+i,type:gs[i][0],tier:gs[i][1],fleeting:gs[i][2]}:rollGem('gem',h),price:141,sold:false})); while(h.gems.length<30) h.gems.push(rollGem('gem')); showShop(h,p); }"""
PET = """()=>{ const sv=document.querySelector('.sms .shx-bg svg.sm-svg').getBoundingClientRect(), k=sv.width/1280, P=[...document.querySelectorAll('.sms .shx-panel')].map(e=>e.getBoundingClientRect()); let n=0, z=0; for(const e of document.querySelectorAll('.sm-pet')){ if(e.style.display==='none') continue; const m=/scale\\(([\\d.]+)/.exec(e.getAttribute('transform')||''); z=m?+m[1]:1;
 for(const c of e.children){ const r=c.getBoundingClientRect(); if(r.width<2) continue; for(const p of P) if(Math.min(p.right,r.right)-Math.max(p.left,r.left)>7*k&&Math.min(p.bottom,r.bottom)-Math.max(p.top,r.top)>2*k) n++; } } return [z,n]; }"""
async def lage(b):
    for vw, vh in ((1280, 720), (1024, 768), (1720, 720), (1920, 1080), (800, 900)):
        c = await b.new_context(viewport={'width': vw, 'height': vh}); await netlock.lock(c); pg = await c.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        await pg.goto(GAME); await pg.wait_for_timeout(1200); await pg.evaluate("dispatch({t:'start', seed:7, roles:{mage:'host',knight:'host'}, party:['mage','knight'], mode:'solo', specs:{mage:'elemental',knight:'templar'}})"); await pg.wait_for_timeout(800)
        for bi in ('forest', 'night', 'mountain', 'desert', 'citadel', 'sanctum'):
            await pg.evaluate(SHOP, bi); await pg.wait_for_timeout(300)
            await pg.evaluate("()=>{ const h=viewHero(), p=S.post[h.id]; while(h.gems.length<30) h.gems.push(rollGem('gem')); while(p.shop.gems.length<4) p.shop.gems.push({gem:rollGem('gem'),price:60,sold:false}); showShop(h,p); }"); await pg.wait_for_timeout(400)
            r = await pg.evaluate(LAY); ok(not r['head'] and not r['o'] and not r['over'] and not r['leave'] and not r['dach'] and r['low'], f'{vw}x{vh} {bi}: Haendler frei, nichts ueberlappt {r}')
        # laengste Gem-Texte: das Tier ist ganz frei (evtl. kleiner) oder ganz weg, nie halb hinter einem Kasten
        for bi in ('forest', 'night', 'mountain', 'desert', 'citadel', 'sanctum'):
            await pg.evaluate(SHOP, bi); await pg.wait_for_timeout(200); w = []
            for g in ([['markgem', 5, True]] * 4, [['bulwarkgem', 4, False], ['damage', 4, True], ['burn', 4, False], ['markgem', 4, True]], [['value', 5, True]] * 2 + [['markgem', 5, True]] * 2, None, None, None):
                await pg.evaluate(GEMS, g); await pg.wait_for_timeout(150); w.append(await pg.evaluate(PET))
            ok(all(x[1] == 0 for x in w) and all(x[0] > .9 for x in w[3:]), f'{vw}x{vh} {bi}: Tier frei, Groesse {[x[0] for x in w]}, verdeckt {[x[1] for x in w]}')
        for l in (0, 1, 2):
            await pg.evaluate("v=>{ OPT.light=v; const h=viewHero(); showShop(h,S.post[h.id]); }", l); v = await pg.evaluate("(()=>{ const e=document.querySelector('.sms .sl-g'), c=getComputedStyle(e); return [c.display, c.animationName]; })()"); ok((v[0] == 'none') == (l == 0) and (v[1] != 'none') == (l == 2), f'Licht {l}: {v}')
        ok(not errs, 'keine Seitenfehler ' + str(errs[:3])); await c.close()
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=netlock.ARGS); await koop(b); await lage(b); await b.close()
    print('FEHLER:', len(fails), fails[:6]) if fails else print('alles ok'); sys.exit(1 if fails else 0)
asyncio.run(main())
