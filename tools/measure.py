import asyncio, sys, json
from playwright.async_api import async_playwright
JS = r"""(() => {
  const out = [];
  const host = document.createElement('div'); document.body.appendChild(host);
  const arts = {};
  for (const k in SPEC_ART) arts['spec:'+k] = SPEC_ART[k];
  for (const k of ['knight','mage','assassin','ranger','brawler','soulbinder','eldritch']) arts['hero:'+k] = SVG[k];
  for (let st = 0; st <= 4; st++) arts['acolyteArt:'+st] = acolyteArt(st);
  for (const [k, a] of Object.entries(arts)) {
    if (!a || typeof a !== 'string' || !a.startsWith('<svg')) continue;
    host.innerHTML = a; const svg = host.querySelector('svg');
    svg.pauseAnimations && svg.pauseAnimations();
    const vb = svg.viewBox.baseVal;
    let shadow = null, feet = -1e9;
    for (const el of svg.querySelectorAll('ellipse')) { if ((el.getAttribute('fill')||'') === '#000') { const b = el.getBBox(); shadow = {cy: b.y + b.height/2, bottom: b.y + b.height}; break; } }
    for (const el of svg.querySelectorAll('path,rect,circle,ellipse,polygon')) {
      if ((el.getAttribute('fill')||'') === '#000') continue;
      if (el.closest('[opacity="0"]')) continue;
      try { const b = el.getBBox(); if (b.height > 0 && b.height < 200) feet = Math.max(feet, b.y + b.height); } catch(e){}
    }
    out.push([k, vb.y + vb.height, shadow && +shadow.cy.toFixed(1), +feet.toFixed(1), svg.getAttribute('height')]);
  }
  return out;
})()"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page()
        await pg.goto('file://'+sys.argv[1]); await pg.wait_for_timeout(1000)
        for row in await pg.evaluate(JS):
            k, vbBottom, shCy, feet, h = row
            flag = ''
            if shCy is not None:
                if vbBottom - shCy > 14: flag += f' SPACE_BELOW_SHADOW={vbBottom-shCy:.0f}'
                if feet < shCy - 5: flag += f' FEET_ABOVE_SHADOW={shCy-feet:.0f}'
            print(f'{k:24} vbBottom={vbBottom:6.1f} shadowCy={shCy} feet={feet} h={h}{flag}')
        await b.close()
asyncio.run(main())
