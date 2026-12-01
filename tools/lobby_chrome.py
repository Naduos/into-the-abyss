import asyncio, sys
from playwright.async_api import async_playwright
INIT = open('/home/claude/tools/ready_chrome.py').read().split('INIT = """')[1].split('"""')[0]
async def run(order):
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width':1280,'height':720}); await ctx.add_init_script(INIT)
        H = await ctx.new_page(); G = await ctx.new_page()
        for pg, n in [(H,'H'),(G,'G')]: pg.on('pageerror', lambda e, n=n: print(n, 'PAGEERR', e))
        await H.goto('http://localhost:8765/'); await G.goto('http://localhost:8765/'); await H.wait_for_timeout(2500)
        await H.evaluate("hostGame()"); await H.wait_for_timeout(500)
        await G.evaluate(f"joinGame('{await H.evaluate('NET.code')}')"); await G.wait_for_timeout(3500)
        await G.click('.lobbypick .pp[data-id="brawler"]'); await H.click('.lobbypick .pp[data-id="knight"]'); await H.wait_for_timeout(600)
        first, second = (H, G) if order == 'host-first' else (G, H)
        sel = lambda pg: '#ovBtn' if pg is H else '#lobbyReady'
        await first.click(sel(first)); await H.wait_for_timeout(700)
        print(order, '| after first: host btn:', await H.inner_text('#ovBtn'), '| guest btn:', await G.inner_text('#lobbyReady'), 'disabled', await G.evaluate("$('#lobbyReady').disabled"), '| phase', await H.evaluate('S.phase'))
        if order == 'host-first': await G.screenshot(path='/home/claude/tools/lobby_g.png')
        await second.click(sel(second)); await H.wait_for_timeout(2000)
        print(order, '| after second: phase H/G', await H.evaluate('S.phase'), await G.evaluate('S.phase'), 'party', await G.evaluate('JSON.stringify(S.party)'))
        await b.close()
async def main():
    await run('host-first'); await run('guest-first')
asyncio.run(main())
