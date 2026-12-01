import asyncio, json, sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width':1280,'height':720})
        await pg.goto('file://'+sys.argv[1]); await pg.wait_for_timeout(1200)
        party=json.loads(sys.argv[2]); specs=json.loads(sys.argv[3])
        await pg.evaluate("""(async()=>{ OPT.speed=50; hideTitle(); const party=%s;
          dispatch({t:'start', seed:%s, roles:Object.fromEntries(party.map(id=>[id,'host'])), party, mode:'solo'});
          await new Promise(r=>setTimeout(r,300));
          for(const [h,s] of Object.entries(%s)) dispatch({t:'spec', h, spec:s}); })()""" % (json.dumps(party), sys.argv[4], json.dumps(specs)))
        await pg.wait_for_timeout(2500)
        await pg.evaluate("document.querySelectorAll('#overlay,#specScreen,#banner').forEach(e=>e.classList.remove('show'))")
        r = await pg.evaluate("""[...document.querySelectorAll('.unit')].map(u => { const s=u.querySelector('.sprite svg'); const sh=[...s.querySelectorAll('ellipse')].find(e=>e.getAttribute('fill')==='#000');
           const rs=sh?sh.getBoundingClientRect():null;
           return [(u.querySelector('.uname')||{}).textContent?.trim().slice(0,30), u.className, rs?Math.round(rs.top+rs.height/2):null, Math.round(s.getBoundingClientRect().bottom), getComputedStyle(u.querySelector('.sprite')).transform]; })""")
        for x in r: print(x)
        await pg.screenshot(path=sys.argv[5])
        await b.close()
asyncio.run(main())
