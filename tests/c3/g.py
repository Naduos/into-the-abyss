import asyncio, json
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); pg = await b.new_page()
    await pg.route('**/unpkg.com/**', lambda r: r.abort()); await pg.goto('file:///home/claude/src/game.html'); await pg.wait_for_timeout(1000)
    print(await pg.evaluate("GLOSS_STATUS.map(g=>g[1]).filter(n=>/Imprint|Soul|Nightmare|Servant|Depth|Dream|Spark|Vanish/i.test(n))"))
    await b.close()
asyncio.run(main())
