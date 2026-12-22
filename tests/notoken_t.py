import asyncio, json, sys
sys.path.insert(0,'/home/claude/dev/tests'); sys.path.insert(0,'/tmp')
import r40
from playwright.async_api import async_playwright
JS = """(()=>{
const res={draws:{}, leaks:{}, specs:0};
const bad=k=>{const d=CARDS[k]; return d && (d.token||d.noPool);};
const note=(w,k)=>{res.draws[w]=(res.draws[w]||0)+1; if(bad(k)){res.leaks[w]=(res.leaks[w]||{}); res.leaks[w][k]=(res.leaks[w][k]||0)+1;}};
let ix=0; for(const hid of Object.keys(HEROES)){ for(const sp of (SPECS[hid]||[])){ if(ix++ % PART_N !== PART_I) continue; const id=sp.id; res.specs++;
  const h=S.heroes[hid]||(S.heroes[hid]={id:hid,spec:id,deck:[],hand:[]}); h.spec=id; h.id=hid;
  for(let i=0;i<5000;i++){
    try{ for(const kind of ['card','eliteCard','bossCard','arena']){ rewardChoices(hid,3,null,kind).forEach(x=>note('reward',x.key||x)); } }catch(e){res.err=String(e).slice(0,100)}
    if(i<1000){
      try{ const sh=makeShop(h); (sh&&sh.cards||[]).forEach(c=>note('shop',c.key)); }catch(e){res.err2=String(e).slice(0,100)}
      try{ h.hand=[]; axRandCard(h,[1,2,3,4,5][i%5]); h.hand.forEach(c=>note('axRand',c.key)); }catch(e){res.err3=String(e).slice(0,100)}
      try{ evSpecCards(h,['common','uncommon','rare','epic','legendary'][i%5],3).forEach(k=>note('evSpec',k)); }catch(e){}
    }
  }
  cardPool(hid,id).forEach(k=>note('pool',k));
}}
return res;})()"""
PI, PN = (sys.argv[1] if len(sys.argv) > 1 else '0/1').split('/')   # Teil i/n fuer parallele Laeufe
JS = JS.replace('PART_N', PN).replace('PART_I', PI)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width':1280,'height':720}); errs=[]
        pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pg.route('**/unpkg.com/**', lambda r: r.abort())
        await pg.goto('file://' + __import__('os').environ.get('GAME', '/home/claude/src/game.html')); await pg.wait_for_timeout(1200)
        await pg.evaluate("OPT.speed=5; dispatch(%s)" % json.dumps({'t':'start','seed':21,'roles':{'ranger':'host'},'party':['ranger'],'specs':{'ranger':'stormweaver'},'mode':'solo'}))
        for k in range(200):
            if await pg.evaluate("S.phase==='hero' && !busy()"): break
            await pg.evaluate(r40.STEP); await pg.wait_for_timeout(100)
        r = await pg.evaluate(JS); print(json.dumps(r)); print('OK' if not r['leaks'] and r['specs'] else 'FAIL Token-/noPool-Karte in Belohnung, Shop oder Zufall')
        # Stormweaver passive still creates arrow
        print(await pg.evaluate("""(()=>{const h=heroList()[0]; h.hand=[]; addTempCard(h,'sparkarrow',1); return [h.hand.map(c=>c.key), typeof swGive]})()"""))
        # klassenwahl preview / glossary
        print(await pg.evaluate("""(()=>{const out={}; for(const sp of SPECS.ranger){ showGlossary('cards','ranger:'+sp.id); out[sp.id]=[...document.querySelectorAll('#vGrid .card')].some(e=>/Spark Arrow/.test(e.textContent)); } return out})()"""))
        print('errs',errs[:5])
        await b.close()
asyncio.run(main())
