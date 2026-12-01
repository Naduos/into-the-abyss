import asyncio, sys, json
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); pg = await b.new_page(viewport={'width':1280,'height':720}); errs=[]
    pg.on('pageerror', lambda e: errs.append(str(e)))
    await pg.route('**/unpkg.com/**', lambda r: r.abort()); await pg.goto('file:///home/claude/src/game.html'); await pg.wait_for_timeout(1200)
    r = await pg.evaluate("""()=>{ const out=[]; const G=new Set(GLOSS_STATUS.map(g=>g[1]));
      for(const k in CARDS){ if(!k.startsWith('c3_')) continue; const d=CARDS[k];
        for(const v of [{},{upgraded:true},{foil:true},{upgraded:true,foil:true}]){ let t='';
          try{ const c={...newCard(k),...v}; t=cardDesc(c); }catch(e){ out.push(k+' ERR '+e.message); continue; }
          if(/undefined|NaN/.test(t)) out.push(k+' BAD '+JSON.stringify(v)+' '+t.replace(/<[^>]+>/g,'')); }
        for(const w of (d.c3kw||[])) if(!G.has(w)) out.push(k+' KW? '+w);
        if(!SVG['card_'+k]) out.push(k+' noart'); }
      return {out, n:Object.keys(CARDS).filter(k=>k.startsWith('c3_')).length, gone:['chargestorm','stormsequence','etchecho'].filter(k=>CARDS[k])}; }""")
    print(json.dumps(r, indent=0)[:4000]); print('errs', errs[:5]); await b.close()
asyncio.run(main())
