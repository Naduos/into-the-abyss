import asyncio
from playwright.async_api import async_playwright
# Zwei echte Chrome-Seiten, verbunden über BroadcastChannel (Ersatz für den Koop-Server)
INIT = """
window.claude = {use: async () => ({ join: async name => {
  const bc = new BroadcastChannel(name), me = Math.random().toString(36).slice(2), handlers = {};
  bc.onmessage = ev => { const m = ev.data; if(m.from === me) return; (handlers[m.topic] || []).forEach(f => f({topic:m.topic, data:m.data, peer:m.from, sameTab:false})); };
  return { name, emit: async (topic, data) => bc.postMessage({topic, data, from:me}), on: (t, f) => { (handlers[t] = handlers[t] || []).push(f); return () => {}; },
    onPeers: () => () => {}, leave: async () => bc.close(), peers: () => [], connected: () => true };
}})};
"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width':1280,'height':720})
        await ctx.add_init_script(INIT)
        H = await ctx.new_page(); G = await ctx.new_page()
        for pg, n in [(H,'H'),(G,'G')]: pg.on('pageerror', lambda e, n=n: print(n, 'PAGEERR', e))
        await H.goto('http://localhost:8765/'); await G.goto('http://localhost:8765/'); await H.wait_for_timeout(2500)
        await H.evaluate("hostGame()"); await H.wait_for_timeout(500)
        code = await H.evaluate("NET.code")
        await G.evaluate(f"joinGame('{code}')"); await G.wait_for_timeout(3500)
        await G.click('.lobbypick .pp[data-id="brawler"]'); await H.click('.lobbypick .pp[data-id="knight"]'); await H.wait_for_timeout(500)
        await G.click('#lobbyReady'); await H.wait_for_timeout(600)
        await H.click('#ovBtn'); await H.wait_for_timeout(2000)
        for pg in (H, G):
            await pg.wait_for_selector('#specScreen.show', timeout=5000)
            await pg.click('#specScreen .sp-opt >> nth=0'); await pg.wait_for_timeout(200); await pg.click('#spChoose')
        await H.wait_for_timeout(1500)
        print('phase H/G:', await H.evaluate('S.phase'), await G.evaluate('S.phase'))
        async def drag(pg, src, dst):
            a = await pg.locator(src).bounding_box(); d = await pg.locator(dst).bounding_box()
            await pg.mouse.move(a['x']+a['width']/2, a['y']+a['height']/2); await pg.mouse.down()
            for k in range(1, 11): await pg.mouse.move(a['x']+a['width']/2 + (d['x']+d['width']/2-a['x']-a['width']/2)*k/10, a['y']+a['height']/2 + (d['y']+d['height']/2-a['y']-a['height']/2)*k/10)
            await pg.mouse.up(); await pg.wait_for_timeout(700)
        await drag(H, '.fbench .fhero[data-id="knight"]', '.fslot[data-i="0"]')
        await drag(G, '.fbench .fhero[data-id="brawler"]', '.fslot[data-i="1"]')
        print('formation H/G:', await H.evaluate('JSON.stringify(S.formation)'), await G.evaluate('JSON.stringify(S.formation)'))
        print('btns before:', await H.inner_text('#formReady'), '|', await G.inner_text('#formReady'), await G.evaluate("$('#formReady').disabled"))
        await H.click('#formReady'); await H.wait_for_timeout(1000)
        print('after host ready:', await H.inner_text('#formReady'), '|', await G.inner_text('#formReady'), 'disabled', await G.evaluate("$('#formReady').disabled"), 'busy', await G.evaluate('busy()'))
        await G.screenshot(path='/home/claude/tools/g_form.png')
        await G.click('#formReady', timeout=3000); await G.wait_for_timeout(2000)
        print('after guest ready: phase', await H.evaluate('S.phase'), await G.evaluate('S.phase'), await H.evaluate('JSON.stringify(S.formReady)'))
        await b.close()
asyncio.run(main())
