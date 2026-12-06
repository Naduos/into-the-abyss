"""Vorschau Citadel-Event „The Fortune Engine“ (Entwurf fortune.js, nichts eingebaut).
python3 shoot_fortune.py [stills|event|video] -> /tmp/citadel_art4/fortune_*.png, fortune_pull.mp4"""
import asyncio, sys, os, subprocess, base64
from playwright.async_api import async_playwright
D = os.path.dirname(os.path.abspath(__file__)) + '/'
OUT = '/tmp/citadel_art4/'; GAME = os.environ.get('GAME', '/tmp/citadel_art4/x/g.html')
JS = open(D + 'fortune.js').read()
STORY = ["In a dusty arcade stands a brass slot machine as tall as a door. A painted fortune teller smiles from its top, her smile cracked, and three reels wait behind a glass window in its chest. The lever is as long as your arm.",
         "A plate below the coin slot reads: 'Every fortune is fair. Not every fortune is kind.' Orange rust creeps across the casing, and something inside it rattles like a loose bolt."]
RULES = "Every hero plays for themselves. The first pull costs 15 gold, each further pull costs 10 gold more. Every pull makes the machine rustier. Three Rust on the reels and it explodes."

async def light(b, w, h, scale=1):
  pg = await b.new_page(viewport={'width':w, 'height':h}, device_scale_factor=scale)
  await pg.set_content('<html><body style="margin:0;background:#1e1b26;font:14px sans-serif;color:#ddd"></body></html>'); await pg.add_script_tag(content=JS); return pg

async def stills(b):
  pg = await light(b, 1280, 720)
  await pg.evaluate("document.body.innerHTML = FORTUNE.scene({rust:0, reels:[3, 1, 2], lamps:'on'}, 'event')")
  await pg.screenshot(path=OUT + 'fortune_scene_bare.png'); await pg.close()
  # Walzensymbole
  pg = await light(b, 900, 200, 2)
  await pg.evaluate("""()=>{ const k=['coin','gem','card','crown','rust']; document.body.innerHTML='<div id=sh style="display:inline-flex;gap:10px;padding:10px">'+k.map(x=>'<div style="background:#3a3546;border-radius:6px;padding:8px;text-align:center"><svg width="120" height="120" viewBox="-22 -22 44 44"><defs>'+FORTUNE.SYMDEFS+'</defs><rect x="-21" y="-21" width="42" height="42" rx="3" fill="#fff8ea"/>'+FORTUNE.sym(x)+'</svg><br><svg width="40" height="40" viewBox="-22 -22 44 44"><defs>'+FORTUNE.SYMDEFS+'</defs>'+FORTUNE.sym(x)+'</svg><div>'+x[0].toUpperCase()+x.slice(1)+'</div></div>').join('')+'</div>'; }""")
  await pg.locator('#sh').screenshot(path=OUT + 'fortune_symbols.png'); await pg.close()
  # Optionskarten-Bilder (groß und in Originalgröße 64)
  pg = await light(b, 700, 300, 2)
  await pg.evaluate("""()=>{ const c=[['Pull the lever','Pay 15 gold and pull.',FORTUNE.icon.pull(15)],['Pull the lever (Zug 3)','Pay 35 gold and pull.',FORTUNE.icon.pull(35)],['Walk away','Keep what you have won.',FORTUNE.icon.walk()]];
    document.body.innerHTML='<div id=sh style="display:inline-flex;gap:10px;padding:10px">'+c.map(([a,t,s])=>'<div style="background:#2a2030;border:2px solid #7a5a3a;border-radius:8px;padding:10px;width:170px;text-align:center"><div style="zoom:2">'+s+'</div><div>'+s+'</div><b>'+a+'</b><div style="font-size:12px;color:#bbb">'+t+'</div></div>').join('')+'</div>'; }""")
  await pg.locator('#sh').screenshot(path=OUT + 'fortune_cards.png'); await pg.close()
  # Rost-Stufen 0–6 + Wrack
  pg = await light(b, 2200, 520)
  await pg.evaluate("""()=>{ let h='<div id=sh style="display:inline-flex;gap:6px;padding:8px">';
    for(let r=0;r<=7;r++){ const st=r<7?{rust:r, reels:[r, r+4, r+8], t:r*.3, spark:0}:{rust:6, wreck:1, t:2.2}; h+='<div style="background:#3a3546;border-radius:6px;padding:6px;text-align:center"><svg width="250" height="460" viewBox="-40 -20 400 660">'+FORTUNE.machine(st)+'</svg><div>'+(r<7?'Rust-Stufe '+r:'Wrack (nach Boom)')+'</div></div>'; }
    document.body.innerHTML=h+'</div>'; }""")
  await pg.locator('#sh').screenshot(path=OUT + 'fortune_rust_stages.png'); await pg.close()
  print('stills ok')

async def event(b):
  """echter Event-Bildschirm (ev2Show) mit Szene und den zwei Optionskarten"""
  pg = await b.new_page(viewport={'width':1280, 'height':720}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
  await pg.route('**/*', lambda r: r.continue_() if r.request.url.startswith(('file:', 'data:')) else r.abort())
  await pg.goto('file://' + GAME, wait_until='domcontentloaded', timeout=90000); await pg.wait_for_timeout(900)
  await pg.add_script_tag(content=JS)
  await pg.evaluate("""()=>{ OPT.speed=50; dispatch({t:'start', seed:7, roles:{knight:'host',mage:'host',brawler:'host'}, party:['knight','mage','brawler'], mode:'solo', specs:{knight:'templar',mage:'elemental',brawler:'knockout'}}); }""")
  STEP = open('/tmp/eld/step.js').read()
  for i in range(200):
    if await pg.evaluate("S.phase==='hero' && !busy()"): break
    await pg.evaluate(STEP); await pg.wait_for_timeout(60)
  await pg.evaluate("""([story, rules])=>{ EVBG2.fortune = () => FORTUNE.scene({rust:0, reels:[3, 1, 2], lamps:'on'}, 'event'); EVI.fortunePull = FORTUNE.icon.pull(15); EVI.fortuneWalk = FORTUNE.icon.walk();
    EV2.fortune = {name:'The Fortune Engine', biome:'citadel', ac:'#ffc860', mode:'hero', verb:'may pull the lever', story, rules,
      opts:() => [{id:'pull', icon:'fortunePull', name:'Pull the lever', fx:'Pay 15 gold and pull.'}, {id:'walk', icon:'fortuneWalk', name:'Walk away', fx:'Keep what you have won.'}]};
    S.biome='forest'; S.biomeIdx=2; S.room=2; S.sinceElite=0; S.evFight=null; heroList().forEach(h=>{ h.dead=false; h.hp=h.maxHp; h.gold=120; });
    S.eventsSeen=[...EVENT_TYPES, ...Object.values(BIOME_EVENTS).flat()].filter(x=>x!=='spring'); S.phase='map'; S.mapOpts=['event']; hideAllScreens(); dispatch({t:'room', type:'event'}); }""", [STORY, RULES])
  await pg.wait_for_timeout(1500)
  await pg.evaluate("()=>{ S.event.type='fortune'; S.event.picks={}; S.event.pend={}; roomScreen.innerHTML=''; ev2Show(); }")
  await pg.wait_for_timeout(1500); await pg.screenshot(path=OUT + 'fortune_scene.png'); print('event', errs[:3]); await pg.close()

async def video(b, fps=25):
  pg = await light(b, 1280, 720)
  await pg.add_script_tag(path=D + 'fortune_video.js')
  T = await pg.evaluate("FV.T"); fr = OUT + 'fframes/'; os.makedirs(fr, exist_ok=True)
  for x in os.listdir(fr): os.remove(fr + x)
  cdp = await pg.context.new_cdp_session(pg)
  for i in range(int(T * fps)):
    await pg.evaluate(f"FV.frame({i / fps})")
    r = await cdp.send('Page.captureScreenshot', {'format':'jpeg', 'quality':90})
    open(fr + f'{i:04d}.jpg', 'wb').write(base64.b64decode(r['data']))
  await pg.close()
  subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', str(fps), '-i', fr + '%04d.jpg', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '22', '-pix_fmt', 'yuv420p', OUT + 'fortune_pull.mp4'], check=True)
  print('video ok')

async def main():
  os.makedirs(OUT, exist_ok=True)
  async with async_playwright() as p:
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--disable-dev-shm-usage'])
    for nm in sys.argv[1:] or ['stills', 'event', 'video']: await globals()[nm](b)
    await b.close()
asyncio.run(main())
