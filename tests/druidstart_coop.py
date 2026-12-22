# Druid Start-Spirits Koop: Host Warrior (knight), Gast waehlt Druide + 2 Spirits; Host sieht Auswahl, Start ohne Auswahl blockiert, stateHash gleich.
import asyncio, json, os
from playwright.async_api import async_playwright
INIT = open(os.path.join(os.path.dirname(__file__), 'coop_desync.py')).read().split('INIT = """')[1].split('"""')[0]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']) if os.path.exists('/usr/bin/google-chrome') else await p.chromium.launch()
        ctx = await b.new_context(viewport={'width':1280,'height':720}); pages = {}; errs = []
        async def mk(name):
            pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(name+': '+str(e)))
            async def relay(m):
                for n, o in pages.items():
                    if n != name: asyncio.ensure_future(o.evaluate("m=>window.__recv(m)", json.loads(m)))
            await pg.expose_function('relay', relay)
            await pg.add_init_script(INIT + f"window.__me='{name}';")
            await pg.route('**/unpkg.com/**', lambda r: r.abort())
            await pg.goto('file://' + __import__('os').environ.get('GAME', '/home/claude/src/game.html')); await pg.wait_for_function('typeof HSEL!=="undefined"', timeout=30000); await pg.wait_for_timeout(800)
            pages[name] = pg; return pg
        H = await mk('host'); await H.evaluate("OPT.name='Anna'")
        await H.evaluate("hostGame()"); await H.wait_for_timeout(1500)
        G = await mk('guest'); await G.evaluate("OPT.name='Ben'")
        code = await H.evaluate("NET.code"); await G.evaluate(f"joinGame('{code}')"); await G.wait_for_timeout(4000)
        # Host: Knight/Templar-Spec, Gast: Druide ohne Spirits
        spec0 = await H.evaluate("SPECS.knight[0].id")
        await H.evaluate(f"lobbyClaim('host','knight','{spec0}'); sendLobby(); renderHostLobby()"); await H.wait_for_timeout(500)
        await G.evaluate("HSEL.ctx.onPick('mage','druid')"); await G.wait_for_timeout(800)
        print('host sees guest druid, spirits:', await H.evaluate("JSON.stringify([NET.assign.mage, NET.specs.mage, NET.spirits])"))
        # Gast: Ready ohne Spirits -> Popup, Host: Ready -> Popup (Druide fehlt)
        await G.evaluate("HSEL.ctx.onGo()"); await G.wait_for_timeout(300)
        print('guest popup:', await G.evaluate("!!document.querySelector('#dsPop')"), '| guest ready:', await H.evaluate("JSON.stringify(lobbyData().ready)"))
        await G.evaluate("document.querySelector('#dsPopOk').click()")
        await H.evaluate("HSEL.ctx.onGo()"); await H.wait_for_timeout(300)
        # 07.12.: Nicht-Druide (Host) bekommt KEIN Popup, darf Ready druecken; Start wartet trotzdem auf die Spirits
        print('host popup (soll None):', await H.evaluate("document.querySelector('#dsPop') ? document.querySelector('#dsPop .ds-p1').textContent : null"), '| host ready (soll true):', await H.evaluate("!!NET.hostReady"), '| run (soll False):', await H.evaluate("S.runActive"))
        await H.screenshot(path='/tmp/druidstart/ready_host.png')
        # Gast waehlt 2 Spirits per Klick (Wolf + Raven), Host sieht sie
        await G.evaluate("HSEL.view=['mage','druid']; drawHeroSelect()"); await G.wait_for_timeout(300)
        await G.click('.ds-tile[data-ds=wolf]'); await G.click('.ds-tile[data-ds=raven]'); await G.wait_for_timeout(800)
        print('host NET.spirits:', await H.evaluate("JSON.stringify(NET.spirits)"))
        await H.evaluate("HSEL.view=['mage','druid']; drawHeroSelect()"); await H.wait_for_timeout(400)
        print('host preview title:', await H.evaluate("document.querySelector('.ds-title').textContent"), '| deck:', await H.evaluate("document.querySelector('.hs-dbody h3').textContent.slice(0,40)"))
        await H.screenshot(path='/tmp/druidstart/coop_host_view.png')
        # beide bereit -> Start
        await G.evaluate("HSEL.ctx.onGo()"); await G.wait_for_timeout(4000)   # Host ist schon bereit -> Start sobald der Druide bereit ist
        sn = "({run:S.runActive, mode:S.mode, h:stateHash(), dsp:S.heroes.mage && S.heroes.mage.dsp, deck:S.heroes.mage && S.heroes.mage.deck.map(c=>c.key).join(','), phase:S.phase})"
        a, c = await H.evaluate(sn), await G.evaluate(sn)
        print('H', a); print('G', c); print('hash same:', a['h'] == c['h'], '| errs', errs[:3])
        await b.close()
asyncio.run(main())
