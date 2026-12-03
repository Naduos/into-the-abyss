"""Hover-Jitter-Test: Maus in 1-px-Schritten ueber Kartenraender, zaehlt Hover-Wechsel.
Aufruf: GAME=/pfad/game.html python3 tests/hover_jitter.py [--video]   (Standard /home/claude/src/game.html)
Erfolg: je Sweep hoechstens 1 Wechsel (rein/raus bzw. umgekehrt), also kein Hin-und-Her."""
import asyncio, os, sys, json
from playwright.async_api import async_playwright
GAME = os.environ.get('GAME', '/home/claude/src/game.html')
VIDEO = '--video' in sys.argv
STEP = open('/tmp/latejoin.py').read().split('STEP = """')[1].split('"""')[0]
CTX = {
 'generic':  dict(),
 'reward':   dict(wrap='reward'),
 'shop':     dict(wrap='shop-item'),
 'pickable': dict(cls='pickable'),
 'mini':     dict(cls='mini'),
 'vgrid':    dict(wrap='vgrid'),
 'upgrade-grid': dict(wrap='cgrid', cls='pickable', wid='upGrid'),
}
async def sweep(pg, sel, label, res):
    """Linien quer ueber Ober-, Unter-, Seitenkante (Ruhe-Rect), je 1 px."""
    await pg.mouse.move(5, 5); await pg.wait_for_timeout(400)
    r = await pg.evaluate("(s)=>{const e=document.querySelector(s); const b=e.getBoundingClientRect(); return {x:b.x,y:b.y,w:b.width,h:b.height}}", sel)
    lines = {
      'unten': [(r['x']+r['w']*f, r['y']+r['h']+d) for f in (0.5,) for d in range(-7, 8)],
      'unten-ecke': [(r['x']+r['w']-3, r['y']+r['h']+d) for d in range(-7, 8)],
      'oben': [(r['x']+r['w']*0.5, r['y']+d) for d in range(7, -8, -1)],
      'seite': [(r['x']+r['w']+d, r['y']+r['h']*0.8) for d in range(-7, 8)],
    }
    for name, pts in lines.items():
        await pg.mouse.move(5, 5); await pg.wait_for_timeout(250)
        hs = []
        for (x, y) in pts:
            await pg.mouse.move(x, y); await pg.wait_for_timeout(90)
            hs.append(await pg.evaluate("(s)=>{const e=document.querySelector(s); return e? e.matches(':hover')?1:0 : -1}", sel))
        ch = sum(1 for a, b in zip(hs, hs[1:]) if a != b)
        ok = ch <= 1
        res.append((label, name, ch, ok, ''.join(map(str, hs))))
        print(label, name, ch, flush=True)
async def main():
    res = []
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        kw = dict(viewport={'width':1280,'height':720})
        if VIDEO: kw.update(record_video_dir='/tmp/hjvid', record_video_size={'width':1280,'height':720})
        ctx = await b.new_context(**kw); pg = await ctx.new_page()
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pg.route('**/unpkg.com/**', lambda r: r.abort())
        await pg.goto('file://' + GAME); await pg.wait_for_timeout(1200)
        await pg.evaluate("OPT.speed=3; dispatch({t:'start', seed:21, roles:{knight:'host',mage:'host'}, party:['knight','mage'], specs:Object.fromEntries(['knight','mage'].map(id=>[id,SPECS[id][0].id])), mode:'solo'})")
        for k in range(120):
            if await pg.evaluate("S.phase==='hero' && !busy()"): break
            await pg.evaluate(STEP); await pg.wait_for_timeout(120)
        # 1) Upgrade-Vorschau (Lagerfeuer)
        await pg.evaluate("()=>{const h=S.heroes.knight; const c=h.deck.find(x=>canUpgrade(x))||h.deck[0]; showUpgradePreview(c,()=>{});}")
        await pg.wait_for_timeout(500)
        for side in ('old', 'new'):
            sel = f'#upPreview .upp-{side} .card'
            await pg.evaluate("(s)=>document.querySelector(s).id='hj_'+Math.random().toString(36).slice(2,6)", sel)
            await sweep(pg, sel, 'upgrade-' + side, res)
            # Position muss beim Hover fest bleiben
            r0 = await pg.evaluate("(s)=>{const b=document.querySelector(s).getBoundingClientRect(); return [b.y,b.height]}", sel)
            bx = await pg.evaluate("(s)=>{const b=document.querySelector(s).getBoundingClientRect(); return [b.x+b.width/2,b.y+b.height/2]}", sel)
            await pg.mouse.move(*bx); await pg.wait_for_timeout(500)
            r1 = await pg.evaluate("(s)=>{const b=document.querySelector(s).getBoundingClientRect(); return [b.y,b.height]}", sel)
            res.append(('upgrade-' + side, 'Position fest', 0 if abs(r0[0]-r1[0]) < 3 and abs(r0[1]-r1[1]) < 3 else 9, abs(r0[0]-r1[0]) < 3, str(r0)+'->'+str(r1)))
        await pg.evaluate("()=>document.getElementById('upPreview').remove()")
        # 2) synthetische Fenster
        for name, k in CTX.items():
            await pg.evaluate("""(k)=>{ document.querySelectorAll('.hj').forEach(e=>e.remove());
              const key=Object.keys(CARDS).find(x=>CARDS[x].char==='knight'&&CARDS[x].type==='attack'); const c=newCard(key);
              const w=document.createElement('div'); w.className='hj '+(k.wrap||''); if(k.wid) w.id=k.wid; w.style.cssText='position:fixed;left:400px;top:260px;z-index:9999';
              const el=makeCard(c); if(k.cls) el.classList.add(...k.cls.split(' ')); el.id='hjcard'; w.appendChild(el); document.body.appendChild(w); }""", k)
            await pg.wait_for_timeout(300)
            await sweep(pg, '#hjcard', name, res)
        await pg.evaluate("document.querySelectorAll('.hj').forEach(e=>e.remove())")
        # 3) Hand im Kampf (falls Karten da)
        n = await pg.evaluate("document.querySelectorAll('#hand .card').length")
        if n:
            await pg.evaluate("document.querySelectorAll('#hand .card')[%d].id='hjcard'" % (n // 2))
            await sweep(pg, '#hjcard', 'hand', res)
            if VIDEO:
                r = await pg.evaluate("(()=>{const b=document.getElementById('hjcard').getBoundingClientRect();return [b.x+b.width/2,b.y+b.height]})()")
                for d in list(range(-12, 13)) + list(range(12, -13, -1)):
                    await pg.mouse.move(r[0], r[1] + d); await pg.wait_for_timeout(60)
        else: res.append(('hand', 'keine Karten', 0, False, ''))
        await ctx.close(); await b.close()
    bad = 0
    for lab, nm, ch, ok, s in res:
        print(('OK  ' if ok else 'FAIL'), f'{lab:14} {nm:12} Wechsel={ch}  {s}'); bad += (not ok)
    print('Fehler im Spiel:', errs[:3]); print('GESAMT', 'OK' if not bad else f'{bad} FAIL'); sys.exit(1 if bad else 0)
asyncio.run(main())
