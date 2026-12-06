# Haul-Test: 4 Helden solo, Archimedes P1, N Hauls, misst Sprite vs. Leiste/Name, Groesse. GAME=... python3 haul_t.py out.png [N] [speed]
import asyncio, json, os, sys
from playwright.async_api import async_playwright
GAME = os.environ.get('GAME', '/tmp/citdesync/g.html'); OUT = sys.argv[1]; N = int(sys.argv[2]) if len(sys.argv) > 2 else 10; SPD = sys.argv[3] if len(sys.argv) > 3 else '2'
MEAS = """(()=>{ return heroList().map(h=>{ const el=h.el, sp=el.querySelector('.sprite'), bar=el.querySelector('.hp'), nm=el.querySelector('.uname');
  const r=x=>x?x.getBoundingClientRect():null, a=r(sp), b=r(bar), c=r(nm);
  return {id:h.id, spX:a&&Math.round(a.x+a.width/2), spW:a&&Math.round(a.width), barX:b&&Math.round(b.x+b.width/2), nmX:c&&Math.round(c.x+c.width/2), tr:sp&&sp.style.translate, eltr:el.style.translate, elX:Math.round(el.getBoundingClientRect().x), z:getComputedStyle(el).zoom, sc:getComputedStyle(el).scale+'|'+getComputedStyle(sp).scale+'|'+getComputedStyle(sp).transform}; }); })()"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width':1280, 'height':720}); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pg.route('**/unpkg.com/**', lambda r: r.abort()); await pg.goto('file://' + GAME); await pg.wait_for_timeout(1500)
        await pg.evaluate("OPT.speed=%s; dispatch({t:'start', seed:9, roles:{singer:'host',mage:'host',brawler:'host',ranger:'host'}, party:['singer','mage','brawler','ranger'], specs:{singer:'popidol',mage:'druid',brawler:'nightfighter',ranger:'rift'}, mode:'solo'})" % SPD)
        for i in range(80):
            if await pg.evaluate("S.phase==='hero' && !busy()"): break
            await pg.evaluate("(()=>{ if(S.phase==='formation'){ const me=S.party; const o=S.formation.slice(); const bench=me.filter(id=>!o.includes(id)); if(bench.length&&o.includes(null)){ o[o.indexOf(null)]=bench[0]; dispatch({t:'formation', h:me[0], order:o}); } else dispatch({t:'fready', h:me[0]}); } })()"); await pg.wait_for_timeout(300)
        await pg.evaluate("S.phase='map'; S.enemies=[]; S.biome='citadel'; S.biomeIdx=0; S.affix=null; S.mapOpts=['boss']; BIOMES.citadel.boss='gearheart'; S.room=8; dispatch({t:'room', type:'boss'})")
        for i in range(80):
            await pg.wait_for_timeout(250)
            if await pg.evaluate("S.phase==='hero' && !busy() && S.enemies.some(e=>e.elk==='gearheart')"): break
        await pg.evaluate("heroList().forEach(h=>{ h.maxHp=h.hp=999; }); S.enemies.forEach(e=>{ e.maxHp=e.hp=e.hp*5; }); heroList().forEach(updateUnit); S.enemies.forEach(updateUnit)")
        await pg.wait_for_timeout(500)
        if os.environ.get('SHOT0'): await pg.screenshot(path=os.environ['SHOT0'])
        res = {'start': await pg.evaluate(MEAS), 'hauls': []}; hauls = 0
        for k in range(N * 3):
            if hauls >= N: break
            haul = await pg.evaluate("(()=>{ const g=S.enemies.find(e=>e.elk==='armgrabber'); return !!(g && g.intent && g.intent.elx==='haul'); })()")
            await pg.evaluate("(()=>{ for(const h of heroList()) if(!h.turnDone && !h.dead) dispatch({t:'end', h:h.id}); })()")
            for i in range(200):
                await pg.wait_for_timeout(150)
                if await pg.evaluate("S.phase==='hero' && !busy()"): break
            await pg.wait_for_timeout(900)
            if haul: hauls += 1; res['hauls'].append({'n':hauls, 'form':await pg.evaluate("S.formation.join(',')"), 'm':await pg.evaluate(MEAS)})
        await pg.screenshot(path=OUT)
        pre = res['start'] and await pg.evaluate("(S.formFight && S.formFight.f || []).join(',')")
        await pg.evaluate("(async()=>{ for(const e of S.enemies){ e.hp=0; e.dead=true; } await victory(); })()"); await pg.wait_for_timeout(2500)
        post = await pg.evaluate("(S.formation||[]).join(',')"); post_m = await pg.evaluate(MEAS)
        print('formation before fight', repr(pre), 'after victory', repr(post), 'RESET', 'OK' if pre == post else 'FAIL', 'aligned', all(abs(m['spX']-m['barX'])<=12 for m in post_m))
        bad = []
        for hh in res['hauls']:
            for m in hh['m']:
                if abs(m['spX'] - m['barX']) > 12 or abs(m['spX'] - m['nmX']) > 12 or (m['tr'] or '') not in ('', '0px 0px', '0px'): bad.append((hh['n'], m['id'], m['spX'], m['barX'], m['tr']))
        w0 = {m['id']: m['spW'] for m in res['start']}; wl = {m['id']: m['spW'] for m in (res['hauls'][-1]['m'] if res['hauls'] else [])}
        print('hauls', hauls, 'misaligned', len(bad), bad[:6]); print('width start', w0, 'end', wl); print('errs', errs[:3])
        json.dump(res, open(OUT + '.json', 'w'), indent=1); await b.close()
asyncio.run(main())
