#!/usr/bin/env python3
"""Hover-Flaeche der Helden bleibt am Platz (26.12., Nutzer). Maus steht in der Mitte des Felds, Helden greifen an: keine Passive, keine Handvorschau.
Maus am Platz: Passive erscheint, auch waehrend des Angriffs. Klick und Ziehziel treffen den Helden. usage: GAME=/tmp/x/g.html python3 tests/heldhover_t.py"""
import asyncio, os, sys
from playwright.async_api import async_playwright
GAME = os.environ['GAME']; FAIL = []
def chk(n, ok, info=''): print('OK  ' if ok else 'FAIL', n, '' if ok else str(info)[:300]); ok or FAIL.append(n)
P = [{'knight':'barbarian','assassin':'assassin','brawler':'knockout','mage':'druid'}, {'knight':'gladiator','eldritch':'tidecaller','singer':'melody','soulbinder':'soulforger'}]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--host-resolver-rules=MAP * ~NOTFOUND'])
        for sp in P:
            pg = await (await b.new_context(viewport={'width':1280, 'height':720})).new_page(); er = []; pg.on('pageerror', lambda e: er.append(str(e)[:200])); await pg.add_init_script("localStorage.setItem('dc-tips', JSON.stringify({v:1,seen:[],intro:[],off:true,tutAsked:true,tutDone:true}))"); await pg.goto('file://' + GAME); await pg.wait_for_timeout(1800); ids = list(sp); n = '/'.join(sp.values())
            await pg.evaluate("([ids,sp])=>dispatch({t:'start',seed:7,roles:Object.fromEntries(ids.map(i=>[i,'host'])),party:ids,specs:sp,mode:'solo'})", [ids, sp]); await pg.wait_for_timeout(300)
            await pg.evaluate("()=>{const e=document.getElementById('biomeIntro');e&&e.classList.remove('show');S.formation=S.party.slice();try{arrangePlayerSide()}catch(e){};S.biome='forest';S.room=2;OPT.tips=0;startFight('normal')}"); await pg.wait_for_timeout(3500)
            await pg.evaluate("()=>{S.enemies.forEach(e=>{e.maxHp=e.hp=900});heroList().forEach(h=>h.energy=10)}")
            ids = await pg.evaluate('heroList().map(h=>h.id)')
            Z = await pg.evaluate("heroList().map(h=>{const z=h.el._hz,q=z&&z.getBoundingClientRect(),s=h.el.querySelector('.sprite').getBoundingClientRect();return z?{x:q.x+q.width/2,y:q.y+q.height*.6,r:[q.x,q.y,q.width,q.height].map(Math.round),s:[s.x,s.y,s.width,s.height].map(Math.round),in:[...h.el.querySelectorAll('.sprite [data-tip],.sprite [title]')].map(e=>e.className)}:null})")
            chk(n + ': Flaeche deckt die Figur in Ruhe', all(z and max(abs(a - c) for a, c in zip(z['r'], z['s'])) <= 3 for z in Z), Z); chk(n + ': keine Hinweise in der Figur verdeckt', all(z and not z['in'] for z in Z), Z)
            for i, z in enumerate(Z):
                await pg.mouse.move(640, 60); await pg.mouse.move(z['x'], z['y']); await pg.wait_for_timeout(250)
                g = await pg.evaluate("([x,y,i])=>{const h=heroList()[i],e=document.elementFromPoint(x,y);return [e.className,e.closest('.unit')===h.el,tipEl.classList.contains('show'),tipEl.textContent.slice(0,40),tipFor===h.el._hz]}", [z['x'], z['y'], i]); chk(f'{ids[i]}: Passive am Platz', g[1] and g[2] and g[4], g)
            # Maus in die Mitte, alle Helden greifen an, je Bild pruefen; dann dasselbe mit der Maus am Platz
            A = """async([i,ms])=>{const h=heroList()[i],r=h.el._hz.getBoundingClientRect();let weit=0,tip=0,an=0,n=0,zz=0;const t0=performance.now();strikeAnim(h);while(performance.now()-t0<ms){await new Promise(requestAnimationFrame);n++;const s=h.el.querySelector('.sprite>svg').getBoundingClientRect(),q=h.el._hz.getBoundingClientRect();weit=Math.max(weit,s.right-r.right);zz=Math.max(zz,Math.abs(q.x-r.x));const e=document.elementFromPoint(X,Y);if(e&&e.closest('.unit.player'))tip++;if(tipEl.classList.contains('show')&&/hz|sprite/.test(tipFor.className))an++;}return {weit:Math.round(weit),zz:Math.round(zz),tip,an,n}}"""
            st = "h=>{const e=alive()[0];if(typeof HATK!=='undefined'&&HATK.strike)HATK.strike(h,[e],'single',1);}"
            for i, z in enumerate(Z):
                mx = await pg.evaluate("(()=>{const a=Math.max(...heroList().map(h=>h.el.getBoundingClientRect().right)),b=Math.min(...S.enemies.map(e=>e.el.getBoundingClientRect().left));return (a+b)/2})()")
                await pg.evaluate("f=>{window.strikeAnim=eval(f)}", st); await pg.mouse.move(mx, z['y']); await pg.wait_for_timeout(200)
                g = await pg.evaluate(A.replace('X', str(mx)).replace(',Y', ',' + str(z['y'])), [i, 1100]); chk(f'{ids[i]}: Maus in der Mitte bleibt frei (Figur {g["weit"]} px vor)', g['tip'] == 0 and g['an'] == 0 and g['zz'] <= 1, g)
            z = Z[0]; await pg.mouse.move(z['x'], z['y'] + 2); await pg.wait_for_timeout(200); g = await pg.evaluate(A.replace('X', str(z['x'])).replace(',Y', ',' + str(z['y'])), [0, 900]); chk('Maus am Platz: Passive bleibt waehrend des Angriffs', g['an'] >= g['n'] - 1, g)
            await pg.mouse.click(Z[1]['x'], Z[1]['y']); await pg.wait_for_timeout(300); chk('Klick auf den Platz waehlt den Helden', await pg.evaluate("S.active===heroList()[1].id"), await pg.evaluate('S.active')); chk(n + ': keine Seitenfehler', not er, er); await pg.close()
        await b.close()
    print('heldhover', 'ok' if not FAIL else 'FEHLER ' + str(len(FAIL))); sys.exit(bool(FAIL))
asyncio.run(main())
