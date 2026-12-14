import asyncio, json, sys
from cwlib import *
from cwj import HELP
async def main():
    async with async_playwright() as p:
        for (vw, vh) in [(1280, 720), (1920, 1080), (1000, 640)]:
            b, pg, errs = await boot(p, vw=vw, vh=vh); await pg.evaluate(HELP)
            await pg.evaluate("""async () => { S.viewOverride = 'soulbinder'; const sb = S.heroes.soulbinder; const e = Object.values(S.sb.edges)[0];
              e.state = 'primed'; e.res = [e.b]; S.sb.essence.soulbinder = 3; cwSyncStatus(); S.sb.done = 1; renderHand(); cwUiRefresh(); await sleep(400); }""")
            await pg.wait_for_timeout(500)
            await pg.screenshot(path=f'/tmp/chainweaver/ingame_ui_{vw}.png')
            if vw == 1280:
                r = await pg.evaluate("""async () => { const m = document.querySelector('#cwMend .cwm.top'); const r0 = !!m; m && m.click(); const sel = document.querySelector('#arena').classList.contains('cwTargeting');
                  const kn = S.heroes.knight; kn.hp = 10; const hp0 = kn.hp, en0 = cwEssence(S.heroes.soulbinder), eg = S.energy;
                  kn.el.click(); for(let i=0;i<60&&busy();i++) await sleep(40); await sleep(200);
                  return {r0, sel, heal:kn.hp - hp0, ess:[en0, cwEssence(S.heroes.soulbinder)]}; }""")
                print('MEND', r)
                await pg.screenshot(path='/tmp/chainweaver/ingame_ui_mend.png')
            print(vw, errs[:4]); await b.close()
asyncio.run(main())
