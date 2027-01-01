"""Anzeige von Gem Sense, Prospector und Keen Eye im echten Ablauf (Sieg, Karten, Gem-Bildschirm), Bilder und Video.
  GAME=/tmp/x/g.html python3 tests/tierup_film.py <was> <ordner>     was: keen | sense | prosp | event"""
import asyncio, os, sys, base64, io
from PIL import Image
from playwright.async_api import async_playwright
GAME = os.environ['GAME']; W, OUT = sys.argv[1], sys.argv[2]; os.makedirs(OUT, exist_ok=True)
NODE = {'keen':'FM3', 'sense':'FCR', 'prosp':'FNL', 'event':'FCR'}[W]
SLOW, SECS, FR = 8, 3.6, []
SLOWJS = "(() => { const K = 8, st = window.setTimeout, an = Element.prototype.animate; window.setTimeout = (f, t, ...a) => st(f, (t || 0) * K, ...a); Element.prototype.animate = function(){ const r = an.apply(this, arguments); r.playbackRate = 1 / K; return r; }; setInterval(() => document.getAnimations().forEach(a => { if(a.playbackRate === 1) a.playbackRate = 1 / K; }), 15); const s = document.createElement('style'); s.textContent = '#achToasts,.ach-toast,.achToast,[class*=achtoast],[id*=achToast]{display:none!important}'; document.head.appendChild(s); })()"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--host-resolver-rules=MAP * ~NOTFOUND']); errs = []
        c = await b.new_context(viewport={'width':1280, 'height':720})
        await c.add_init_script("try{localStorage.setItem('dc-tips', JSON.stringify({v:1, seen:[], off:1, intro:['templar','knight','Thornwarden','knight:templar'], tutAsked:true, tutDone:true}))}catch(e){}")
        pg = await c.new_page(); cd = await c.new_cdp_session(pg)
        def fr(e): FR.append((e['metadata']['timestamp'], base64.b64decode(e['data']))); asyncio.ensure_future(cd.send('Page.screencastFrameAck', {'sessionId':e['sessionId']}))
        cd.on('Page.screencastFrame', fr); t0 = asyncio.get_event_loop().time(); pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        pg.on('console', lambda m: errs.append(m.text[:200]) if m.type in ('error', 'warning') and 'tierup' in m.text else None)
        await pg.goto('file://' + GAME); await pg.wait_for_function("typeof dispatch === 'function' && typeof TIERUP !== 'undefined'"); await pg.wait_for_timeout(1200)
        r = await pg.evaluate("""async ([W, N, SJ]) => { const w = m => new Promise(r => setTimeout(r, m));
          dispatch({t:'start', seed:5, roles:{knight:'host'}, party:['knight'], specs:{knight:'templar'}, mode:'solo'}); await w(1200); hideBiomeIntro(); OPT.tips = 0; achToast = () => {}; S.biome = 'forest'; S.biomeIdx = 1; S.biomeOk = {}; S.room = 6; S.phase = 'map';
          await startFight('normal'); for(let i = 0; i < 90 && (busy() || S.phase !== 'hero'); i++) await w(80);
          const h = S.heroes.knight; h.hp = h.maxHp; h.gems.push({id:uid++, type:'damage', tier:1, fleeting:false}); S.meta = {knight:[N]};
          // Ausloesen erzwingen: so lange wuerfeln, bis das Talent greift (echte Funktionen, echter Ablauf)
          if(W === 'event'){ eval(SJ); S.phase = 'event'; for(let i = 0; i < 900; i++){ const q = evGemH(h, 3); if(q.mup){ h.gems.push(q); return [q.type, q.tier, q.mup]; } } return 0; }
          const rc = rewardChoices, rg = rollGem;
          if(W === 'keen') rewardChoices = function(id){ let r; for(let i = 0; i < 9000; i++){ r = rc.apply(this, arguments); const k = S.heroes[id].mfxKE; if(k && CARDS[k.from].rarity === 'rare') break; } return r; };
          else rollGem = function(k, x){ let g; for(let i = 0; i < 9000; i++){ TIERUP.Q.length = 0; x.mfxProsp = undefined; g = rg.apply(this, arguments); if(g.mup && g.tier === (W === 'sense' ? 4 : 3)) break; } return g; };
          for(let i = 0; i < 30; i++){ const b = [...document.querySelectorAll('button')].find(x => /^Got it/.test(x.textContent.trim()) && x.offsetWidth); if(b){ b.click(); await w(500); break; } await w(100); }
          for(const e of S.enemies){ e.dead = true; e.hp = 0; updateUnit(e); } await victory(); rewardChoices = rc; rollGem = rg;
          return [h.mfxKE, h.gems.filter(g => g.mup).map(g => [g.type, g.tier, g.mup])]; }""", [W, NODE, SLOWJS])
        print(W, r); start = asyncio.get_event_loop().time() - t0
        async def film():   # 8-fach verlangsamt aufnehmen (Zeitgeber und Animationen), in Originaltempo als GIF ausgeben
            await pg.mouse.move(640, 715); await cd.send('Page.startScreencast', {'format':'jpeg', 'quality':88, 'everyNthFrame':1}); t = asyncio.get_event_loop().time()
            if W in ('sense', 'prosp'): await pg.evaluate("document.querySelector('#ovBtn').click()")
            await pg.wait_for_timeout(int(SECS * SLOW * 1000)); await cd.send('Page.stopScreencast')
        shot = lambda n: pg.screenshot(path=f'{OUT}/{W}_{n}.png')
        if W == 'event': await film()
        else:
            
            await pg.evaluate(SLOWJS)
            for i in range(40):
                q = await pg.evaluate("(() => { const b = [...document.querySelectorAll('button')].find(x => /^Got it/.test(x.textContent.trim()) && x.offsetWidth); if(b) b.click(); if(!document.querySelector('#ovBtn')) postFlow(); return [busy(), menuOpen(), S.phase, !!document.querySelector('#ovBtn')]; })()")
                if q[3]: break
                await pg.wait_for_timeout(250)
            print(q);
            await film()
        left = await pg.evaluate("[document.querySelectorAll('.tup,.tuc-o,.tuc-f,.tuc-t').length, TIERUP.Q.length]"); print('Reste', left, 'Fehler', errs[:3], 'Video ab', round(start, 1)); await c.close(); await b.close()
asyncio.run(main())
if FR:
    t0 = FR[0][0]; dt = .05; out = []; k = 0
    for i in range(int(SECS / dt)):
        while k + 1 < len(FR) and (FR[k + 1][0] - t0) / SLOW <= i * dt: k += 1
        out.append(Image.open(io.BytesIO(FR[k][1])).convert('RGB').resize((960, 540), Image.LANCZOS))
    pal = [x.quantize(128, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE) for x in out]
    pal[0].save(f'{OUT}/{W}.gif', save_all=True, append_images=pal[1:], duration=50, loop=0, optimize=False); print(len(FR), 'Bilder', os.path.getsize(f'{OUT}/{W}.gif') // 1024, 'KB')
    for i, x in enumerate(out[::6]): x.save(f'{OUT}/{W}_{i:02d}.png')
