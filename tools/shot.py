import asyncio, sys
from playwright.async_api import async_playwright
# Lobby-Ansicht rendern: Host mit 2 Spielern, Zustand direkt gesetzt
JS = ("window.__MORE=true;" if len(sys.argv)>2 else "") + """
NET.code='LBJB'; NET.isHost=true; NET.guests={p2:{slot:'g1',me:'x'}};
NET.assign={knight:'host', mage:'g1'}; NET.g=null;
hideTitle && hideTitle(); if(window.__MORE){CLASS_ORDER.push('knight2','mage2'); HEROES.knight2=HEROES.knight; HEROES.mage2=HEROES.mage; CLASS_INFO.knight2=CLASS_INFO.knight; CLASS_INFO.mage2=CLASS_INFO.mage; SVG.knight2=SVG.knight; SVG.mage2=SVG.mage;} renderHostLobby();
"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for w,h,name in [(1280,720,'host_1280'),(1920,1080,'host_1920')]:
            pg = await b.new_page(viewport={'width':w,'height':h})
            await pg.goto('file://'+sys.argv[1]); await pg.wait_for_timeout(1500)
            await pg.evaluate(JS); await pg.wait_for_timeout(600)
            await pg.screenshot(path=f'/home/claude/tools/{name}.png')
            r = await pg.evaluate("(()=>{const p=document.querySelector('#panel').getBoundingClientRect(), s=document.querySelector('#stage').getBoundingClientRect(); return [p.top,p.bottom,s.top,s.bottom]})()")
            print(name, r)
        await b.close()
asyncio.run(main())
