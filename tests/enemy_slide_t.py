"""Gegnerreihe stabil (12.12., Scarab Queen rutschte): je Kampf 3 s Leerlauf + Hover ueber Helden/Gegner/Karten,
zaehlt Lageaenderungen (osc = Ruecksprung in eine fruehere Lage = Fehler; einmaliges Einschwingen wie Mirage-Djinn-Abstand nur gemeldet) der Gegnerhaelfte (left/right/scale/gap/padding + offsetLeft der Einheiten) und prueft
Abstand zur Heldenseite, rechten Rand und Ueberlappung von Intents/Leisten/Status benachbarter Gegner.
Aufruf: GAME=/pfad/game.html python3 tests/enemy_slide_t.py [out.json]   Erfolg: 'FAIL 0'."""
import asyncio, os, sys, json
from playwright.async_api import async_playwright
GAME = os.environ.get('GAME', '/home/claude/src/game.html'); OUT = sys.argv[1] if len(sys.argv) > 1 else '/tmp/enemy_slide.json'
KEY = """(()=>{const es=document.getElementById('enemySide');return [es.style.left,es.style.right,es.style.scale,es.style.columnGap,es.style.justifyContent,es.style.paddingLeft].join('/')+' '+[...es.children].filter(e=>e.offsetParent&&!e.classList.contains('dead')).map(e=>e.offsetLeft).join(',')})()"""
CHK = """(()=>{const es=document.getElementById('enemySide'),ps=document.getElementById('playerSide'),st=document.getElementById('stage').getBoundingClientRect(),sc=st.width/1280;
 const e=fgExtent(es),h=fgExtent(ps); const r={gap:e&&h?+(e[0]-h[1]).toFixed(1):null,right:e?+(1280-e[1]).toFixed(1):null,ov:0,n:S.enemies.filter(x=>!x.dead).length};
 const us=[...es.children].filter(u=>u.classList.contains('unit')&&!u.classList.contains('dead')&&u.offsetParent); const bx=us.map(u=>fgUnitBoxes(u,sc,st.left));
 for(let j=1;j<us.length;j++) for(const a of bx[j-1]) for(const b of bx[j]) if(a.t<b.b&&b.t<a.b) r.ov=Math.max(r.ov,+(a.r-b.l).toFixed(1)); return r;})()"""
async def run(p, party, fights, res):
  b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
  pg = await (await b.new_context(viewport={'width':1280,'height':720})).new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:160]))
  await pg.route('**/unpkg.com/**', lambda r: r.abort()); await pg.goto('file://' + GAME); await pg.wait_for_timeout(1200)
  await pg.add_script_tag(path='/home/claude/dev/tools/sim_bot.js')
  await pg.evaluate("OPT.speed=8; dispatch({t:'start', seed:7, roles:Object.fromEntries(%s.map(i=>[i,'host'])), party:%s, specs:Object.fromEntries(%s.map(i=>[i,SPECS[i][0].id])), mode:'solo'})" % ((json.dumps(party),) * 3))
  for k in range(300):
    if await pg.evaluate("S.phase==='map'"): break
    await pg.evaluate("(()=>{ const a = botStep(0); if(a) botApply(a); })()"); await pg.wait_for_timeout(100)
  await pg.evaluate("OPT.speed=1")
  for (biome, kind, extra) in fights:
    tag = '%d:%s:%s:%s' % (len(party), biome, kind, extra or '')
    try:
      await pg.evaluate("""(async()=>{ S.biome=%s; setBiomeBg(S.biome); S.biomeIdx=1; S.room=%d; S.bossesSeen=[]; if(%s) S.eliteBag=[%s]; for(const h of heroList()){h.dead=false;h.hp=h.maxHp;} await startFight(%s); })()"""
        % (json.dumps(biome), 6 if kind == 'normal' else 4, 'true' if extra else 'false', json.dumps(extra or ''), json.dumps(kind)))
      for i in range(120):
        if await pg.evaluate("S.phase==='hero' && !busy()"): break
        await pg.wait_for_timeout(100)
      await pg.wait_for_timeout(1500); keys = [await pg.evaluate(KEY)]
      for i in range(25): await pg.wait_for_timeout(120); keys.append(await pg.evaluate(KEY))
      tg = await pg.evaluate("""(()=>[...document.querySelectorAll('#enemySide .unit .sprite, #enemySide .intent, #enemySide .status, #playerSide .unit .sprite, #playerSide .status, #hand .card')].filter(e=>e.offsetParent).slice(0,24).map(e=>{const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]}))()""")
      for x, y in tg: await pg.mouse.move(x, y, steps=3); await pg.wait_for_timeout(160); keys.append(await pg.evaluate(KEY))
      await pg.mouse.move(640, 40); await pg.wait_for_timeout(300)
      ch = sum(1 for a, c in zip(keys, keys[1:]) if a != c); c = await pg.evaluate(CHK)
      c.update(changes=ch, osc=sum(1 for i in range(1, len(keys)) if keys[i] != keys[i-1] and keys[i] in keys[:i-1]), diff=[[a, c2] for a, c2 in zip(keys, keys[1:]) if a != c2][:3], names=await pg.evaluate("S.enemies.filter(x=>!x.dead).map(x=>x.name).join(', ')")); res[tag] = c; print(tag, c, flush=True)
    except Exception as ex: res[tag] = {'err': str(ex)[:160]}
  res['errs:%d' % len(party)] = errs; await b.close()
async def main():
  res = {}
  async with async_playwright() as p:
    pass
    B = ['forest', 'night', 'mountain', 'desert']
    if os.environ.get('ONLY'): full = [tuple(x.split(':')) for x in os.environ['ONLY'].split(',')]; full = [(a, b, c or None) for a, b, c in full]; await run(p, ['knight', 'mage', 'brawler', 'assassin'], full, res); json.dump(res, open(OUT, 'w'), indent=0); return
    full = [(bm, 'boss', None) for bm in B] + [('desert', 'elite', e) for e in ['scarabqueen', 'colossalworm', 'cactuswarlord', 'miragedjinn']] + [(bm, 'normal', None) for bm in B for _ in range(2)]
    W = os.environ.get('WHICH', '421')
    if '4' in W: await run(p, ['knight', 'mage', 'brawler', 'assassin'], full, res)
    if '2' in W: await run(p, ['knight', 'mage'], [('desert', 'elite', 'scarabqueen'), ('mountain', 'elite', 'granitetitan')] + [(bm, 'boss', None) for bm in B] + [(bm, 'normal', None) for bm in B], res)
    if '1' in W: await run(p, ['knight'], [('desert', 'elite', 'scarabqueen'), ('desert', 'boss', None), ('forest', 'normal', None)], res)
  json.dump(res, open(OUT, 'w'), indent=0)
  fails = [k for k, v in res.items() if isinstance(v, dict) and ('err' in v or v.get('osc', 0) > 0 or (v.get('gap') is not None and v['gap'] < 57) or (v.get('right') is not None and v['right'] < 0) or v.get('ov', 0) > 0)]
  fails += [k for k, v in res.items() if k.startswith('errs') and v]
  for k in fails: print('FAIL', k, res[k])
  print('fights', sum(1 for k in res if not k.startswith('errs')), 'FAIL', len(fails))
asyncio.run(main())
