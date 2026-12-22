import asyncio, sys
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=await b.new_page(); await pg.route('**/unpkg.com/**', lambda r: r.abort()); await pg.goto('file://' + __import__('os').environ.get('GAME', '/home/claude/src/game.html')); await pg.wait_for_timeout(1000)
    print(await pg.evaluate(sys.argv[1]))
    await b.close()
asyncio.run(main())
