import asyncio, sys
sys.path.insert(0,'/tmp'); import r40
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    pg = await b.new_page(viewport={'width':1280,'height':720}); errs=[]
    pg.on('pageerror', lambda e: errs.append(str(e)))
    await pg.route('**/unpkg.com/**', lambda r: r.abort()); await pg.goto('file:///home/claude/src/game.html'); await pg.wait_for_timeout(1200)
    await pg.evaluate("OPT.speed=5; dispatch({t:'start', seed:7, roles:{knight:'host'}, party:['knight'], specs:{knight:'templar'}, mode:'solo'})")
    for k in range(150):
      if await pg.evaluate("S.phase==='hero' && !busy()"): break
      await pg.evaluate(r40.STEP); await pg.wait_for_timeout(120)
    print(await pg.evaluate("""(()=>{ const h=heroList()[0]; const out={};
      // Pool: Retain nur bei Rare
      out.pool=[1,2,3,4,5].map(t=>gemFits('retaingem',t)); out.inOrder=GEM_ORDER.includes('retaingem'); const cnt={}; for(let i=0;i<3000;i++){ const g=rollGem(['gem','eliteGem','bossGem'][i%3]); if(g.type==='retaingem') cnt[g.tier]=(cnt[g.tier]||0)+1; } out.rolled=cnt;
      // jeder Kartentyp sockelbar
      out.sock = ['attack','skill','block','buff'].map(tp=>{ const k=Object.keys(CARDS).find(k=>CARDS[k].type===tp && !CARDS[k].custom && CARDS[k].rarity==='rare'); const c=newCard(k); return tp+':'+(canSocket(c,{type:'retaingem',tier:3,fleeting:false})||'ok'); });
      const c=h.hand[0]; c.gems.push({id:7777,type:'retaingem',tier:3,fleeting:false}); out.card=CARDS[c.key].name; out.text=cardDesc(c).slice(0,80); out.handBefore=h.hand.length; out.cid=c.id;
      return out; })()"""))
    await pg.evaluate("dispatch({t:'end', h:heroList()[0].id})")
    for k in range(80):
      await pg.wait_for_timeout(250)
      if await pg.evaluate("S.phase==='hero' && !busy() && S.round>=2"): break
    print(await pg.evaluate("(()=>{ const h=heroList()[0]; return {round:S.round, hand:h.hand.length, kept:h.hand.some(c=>c.id===7777||c.gems.some(g=>g.id===7777))}; })()"))
    print(errs[:3]); await b.close()
asyncio.run(main())
