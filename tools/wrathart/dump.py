import asyncio, json
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); pg = await b.new_page()
    await pg.route('**/unpkg.com/**', lambda r: r.abort()); await pg.goto('file:///home/claude/src/game.html'); await pg.wait_for_timeout(1200)
    R = await pg.evaluate("""() => { const o={}; for(const k in CARDS){ const d=CARDS[k]; if(d.char==='mage' && d.spec==='celestial') o[k]={name:d.name, art:d.art(), raw:CARD_ART[k]||null}; } return o; }""")
    json.dump(R, open('/tmp/wrathart/arts_orig.json','w'), indent=0)
    print(len(R)); 
    await b.close()
asyncio.run(main())
