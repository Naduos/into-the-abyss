"""Regression: Verbindungslinien (links.js) treffen ihre Anker bei jeder Fenstergroesse (#stage skaliert),
auch nach Live-Resize, Tod und Neubeschwoerung. Aufruf: GAME=/tmp/x/g.html python3 tests/links_scale_t.py"""
import asyncio, os, sys
from playwright.async_api import async_playwright
GAME = os.environ.get('GAME', '/home/claude/src/game.html')
# Abstand Pfad-Start/-Ende (Bildschirm) zu den gemessenen Ankern
CHK = """(()=>{ const r=[]; for(const [a,b,kind] of ebaPairs()){ const K=EBA_LINK[kind], it=EBA_LK.items.get(`${a.id}>${b.id}:${kind}`); if(!it){ r.push(999); continue; }
  const P=it.back.querySelector(K.ground?'.rm':'path.lk'), M=P.getScreenCTM(), L=P.getTotalLength();
  const sc=q=>{ const p=P.getPointAtLength(q); return [M.a*p.x+M.c*p.y+M.e, M.b*p.x+M.d*p.y+M.f]; };
  const pa=ebaAnchor(a,kind,K.fa,ebaCenterX(b)), pb=ebaAnchor(b,kind,K.fb,ebaCenterX(a)), s=sc(0), e=sc(L);
  r.push(Math.round(Math.max(Math.hypot(s[0]-pa[0],s[1]-pa[1]), K.ground?0:Math.hypot(e[0]-pb[0],e[1]-pb[1])))); } return r; })()"""
async def run(b, elite, biome, setup):
  pg = await b.new_page(viewport={'width':1920,'height':1080}); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
  await pg.route('**/unpkg.com/**', lambda r: r.abort()); await pg.goto('file://' + GAME); await pg.wait_for_timeout(1200)
  await pg.evaluate("OPT.speed=3; dispatch({t:'start', seed:7, roles:{knight:'host', mage:'host'}, party:['knight','mage'], specs:{knight:'templar',mage:'elemental'}, mode:'solo'})")
  await pg.wait_for_timeout(1500)
  await pg.evaluate("(async()=>{ S.biome='%s'; S.affix=null; S.eliteBag=['%s']; await startFight('elite'); })()" % (biome, elite))
  for k in range(80):
    if await pg.evaluate("S.phase==='hero' && !busy()"): break
    await pg.wait_for_timeout(200)
  if setup: await pg.evaluate(setup)
  await pg.wait_for_timeout(1200); res = {'1920': await pg.evaluate(CHK)}
  for w, h in [(2560, 1440), (1366, 768), (1600, 900)]:
    await pg.set_viewport_size({'width':w, 'height':h}); await pg.wait_for_timeout(500); res[str(w)] = await pg.evaluate(CHK)
  if elite == 'necromancer':   # Tod + Neubeschwoerung
    await pg.evaluate("(async()=>{ for(const m of S.enemies.filter(e=>e.minion&&!e.dead)){ S.actor=heroList()[0]; dealDamage(m,999); if(m.hp<=0) killEnemy(m); S.actor=null; } })()")
    await pg.wait_for_timeout(1500); res['dead'] = await pg.evaluate("ebaPairs().length")
    await pg.evaluate("(async()=>{ await summonMinion(S.enemies.find(e=>e.key==='necromancer'),'bones'); })()"); await pg.wait_for_timeout(1500); res['resummon'] = await pg.evaluate(CHK)
  await pg.close(); return res, errs
async def main():
  bad = 0
  async with async_playwright() as p:
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    for elite, biome, setup in [('necromancer','night',None),
        ('dwarfthane','mountain',"(async()=>{ const t=S.enemies.find(e=>(e.key==='b_dwarfthane'||e.elk==='dwarfthane')); if(!S.enemies.some(e=>e.minion&&!e.dead)) await summonMinion(t,'dwshield'); })()"),
        ('bloodbloom','forest',"applyStatus(heroList()[0],'bloodroot',2)")]:
      res, errs = await run(b, elite, biome, setup)
      ok = all(isinstance(v, list) and v and max(v) <= 3 for k, v in res.items() if k != 'dead') and res.get('dead', 0) == 0 and not errs
      bad += not ok; print(elite, 'OK' if ok else 'FAIL', res, errs[:2])
    await b.close()
  print('links_scale', 'ok' if not bad else 'FAIL'); sys.exit(1 if bad else 0)
asyncio.run(main())
