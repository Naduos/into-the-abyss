"""Regression: Verbindungen (linkart.js) treffen ihre Anker bei jeder Fenstergroesse (#stage skaliert),
auch nach Live-Resize, Tod und Neubeschwoerung. Aufruf: GAME=/tmp/x/g.html python3 tests/links_scale_t.py"""
import asyncio, os, sys
from playwright.async_api import async_playwright
GAME = os.environ.get('GAME', '/home/claude/src/game.html')
# Abstand der gezeichneten Enden (.lk-Knoten auf dem Bildschirm) zu den Ankern .ebaAnc der Figuren; mehrere Anker = irgendwo auf der Strecke dazwischen, ohne Anker = innerhalb der Figur
CHK = """(()=>{ const r=[], LK=LINKART.LK; for(const [a,b,kind] of ebaPairs()){ const it=[...LK.items.values()].find(x=>x.a===a&&x.b===b&&x.kind===kind); if(!it||!it.A||!it.ea.isConnected){ r.push(999); continue; }
  const o=e=>{ return e.style.transform.match(/-?[\\d.]+/g).slice(0,2).map(Number); }, H=LK.host.getBoundingClientRect(), k=H.width/LK.host.offsetWidth;
  const dist=(u,e)=>{ const p=o(e), x=H.left+p[0]*k, y=H.top+p[1]*k, sv=[...u.el.querySelectorAll('.sprite > svg')].pop(), P=[...sv.querySelectorAll('.ebaAnc[data-k="'+kind+'"]')].map(n=>{ const q=n.getBoundingClientRect(); return [q.left+q.width/2,q.top+q.height/2]; }).sort((m,n)=>m[0]-n[0]);
    if(!P.length){ const q=sv.getBoundingClientRect(); return x>q.left&&x<q.right&&y>q.top&&y<q.bottom+12*k?0:500; } const A=P[0], B=P[P.length-1], dx=B[0]-A[0], dy=B[1]-A[1], t=Math.min(1,Math.max(0,((x-A[0])*dx+(y-A[1])*dy)/(dx*dx+dy*dy||1))); return Math.hypot(x-A[0]-dx*t,y-A[1]-dy*t); };
  r.push(Math.round(Math.max(dist(a,it.ea),dist(b,it.eb)))); } return r; })()"""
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
    await pg.wait_for_timeout(1500); res['dead'] = await pg.evaluate("ebaPairs().length + LINKART.LK.items.size")
    await pg.evaluate("(async()=>{ await summonMinion(S.enemies.find(e=>e.key==='necromancer'),'bones'); })()"); await pg.wait_for_timeout(1500); res['resummon'] = await pg.evaluate(CHK)
  await pg.close(); return res, errs
async def main():
  bad = 0
  async with async_playwright() as p:
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--host-resolver-rules=MAP * ~NOTFOUND'])
    for elite, biome, setup in [('necromancer','night',None),
        ('dwarfthane','mountain',"(async()=>{ const t=S.enemies.find(e=>(e.key==='b_dwarfthane'||e.elk==='dwarfthane')); if(!S.enemies.some(e=>e.minion&&!e.dead)) await summonMinion(t,'dwshield'); })()"),
        ('bloodbloom','forest',"applyStatus(heroList()[0],'bloodroot',2)")]:
      res, errs = await run(b, elite, biome, setup)
      ok = all(isinstance(v, list) and v and max(v) <= 3 for k, v in res.items() if k != 'dead') and res.get('dead', 0) == 0 and not errs
      bad += not ok; print(elite, 'OK' if ok else 'FAIL', res, errs[:2])
    await b.close()
  print('links_scale', 'ok' if not bad else 'FAIL'); sys.exit(1 if bad else 0)
asyncio.run(main())
