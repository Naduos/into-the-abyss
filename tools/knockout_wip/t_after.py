import asyncio, sys, json
sys.path.insert(0,'/tmp/kow'); import kb
from playwright.async_api import async_playwright
JS = open('/tmp/kow/t_after.js').read()
async def main():
  async with async_playwright() as p:
    b, pg, errs = await kb.boot(p, url='file:///tmp/kow/gk.html')
    r = await pg.evaluate(JS + '({})')
    for k,v in r.items(): print('PASS' if v['ok'] else 'FAIL', k, '' if v['ok'] else json.dumps(v['info'])[:900])
    print('errs', errs[:3]); await b.close()
asyncio.run(main())
