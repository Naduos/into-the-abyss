import asyncio, sys, json
sys.path.insert(0,'/tmp/kow'); import kb
from playwright.async_api import async_playwright
JS = """async (style)=>{ const h=S.heroes.brawler; h.koStyle=style; const R={};
 const g={id:uid++,type:'furygem',tier:2,fleeting:false}; h.gems=[g]; S.phase='post'; S.post=S.post||{}; S.post[h.id]={kind:'rest'};
 const cd=h.deck.find(c=>c.key==='ko_gloves')||h.deck[0]; const atk=h.deck.find(c=>c.key==='knockout');
 R.why = {gloves: canSocket(newCard('ko_gloves'), g), jab: canSocket(newCard('ko_jab'), g), punch: atk? canSocket(atk,g):'-', ironjaw: canSocket(newCard('ironjaw'), g)};
 // Sockel-Dialog
 document.getElementById('gemScreen').classList.add('show'); gsHero=h.id; gsMode='socket'; gsSel=g.id; renderGemScreen();
 await new Promise(r=>setTimeout(r,300));
 R.dlg = [...document.querySelectorAll('#gsDeck .gs-wrap')].slice(0,40).map(w=>({cls:w.className, why:(w.querySelector('.why')||{}).textContent, name:(w.querySelector('.cname,.name')||{}).textContent})).filter(x=>x.why).slice(0,6);
 R.noCount = document.querySelectorAll('#gsDeck .gs-wrap.no').length; R.okCount = document.querySelectorAll('#gsDeck .gs-wrap.ok').length;
 R.fx = GEM_TYPES.furygem.fx(2);
 // Socket-Aktion erzwingen
 const c=h.deck.find(c=>c.key==='ko_jab')||(()=>{const n=newCard('ko_jab');h.deck.push(n);return n;})();
 const before=h.deck.find(x=>x.id===c.id).gems.length; await dispatch({t:'socket',h:h.id,card:c.id,gem:g.id}); await new Promise(r=>setTimeout(r,300));
 R.socketed = c.gems.length-before;
 // bereits gesockelt: Wirkung
 const cc={...newCard('ko_jab'),gems:[{id:uid++,type:'furygem',tier:2}]}; R.stFury=stats(cc).fury; R.stFuryNo=stats(newCard('ko_jab')).fury;
 R.tipPlain = cardDesc(cc).replace(/<[^>]+>/g,' ').replace(/\\s+/g,' ');
 await window.pgShot&&0; return R; }"""
async def main():
  async with async_playwright() as p:
    for style in ('def','off'):
      b, pg, errs = await kb.boot(p, url='file:///tmp/kow/gk.html')
      r = await pg.evaluate("("+JS+f")('{style}')")
      await pg.screenshot(path=f'/tmp/kow/gem_{style}.png')
      print(style, json.dumps(r)[:1500], errs[:2]); await b.close()
asyncio.run(main())
