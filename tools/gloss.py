import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width':1280,'height':720})
        pg.on('pageerror', lambda e: print('PAGEERR', e))
        await pg.goto('file:///home/claude/src/game.html'); await pg.wait_for_timeout(1200)
        await pg.evaluate("hideTitle(); showGlossary('cards')"); await pg.wait_for_timeout(500)
        await pg.screenshot(path='/home/claude/tools/gloss.png')
        await b.close()
asyncio.run(main())
