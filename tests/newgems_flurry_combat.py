import asyncio, sys, os, json
sys.path.insert(0,'/home/claude/dev/tests'); import r40
from playwright.async_api import async_playwright
CASES=[('stab','assassin','thief','single'),('tentaclelash','eldritch','acolyte','front'),('quickexec','assassin','thief','back'),('piercingtentacle','eldritch','acolyte','pierce'),('eldritchroar','eldritch','acolyte','aoe'),('arcaneexplosion','mage','elemental','splash'),('elbowflurry','brawler','knockout','random multi'),('giftnight','assassin','thief','multi'),('sparkarrow','ranger','deadeye','random single')]
CASE=r"""async ([key, gems]) => { const h=S.heroes[Object.keys(S.heroes)[0]]; const es=alive(); for(const e of es){ e.hp=e.maxHp=99999; e.block=0; e.status={}; } h.hp=h.maxHp; h.energy=10; h.status={};
 const c={...newCard(key),gems:gems.map((g,i)=>({id:900+i,...g}))}; h.hand.push(c); const s=stats(c); const hp0=es.map(e=>e.hp);
 const txt=cardDesc(c).replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').slice(0,140); const tgt=es[es.length>1?1:0];
 dispatch({t:'play',h:h.id,card:c.id,target:tgt.id}); for(let i=0;i<80;i++){ await sleep(80); if(!busy()&&i>3) break; }
 return {dmgs:es.map((e,i)=>hp0[i]-e.hp), tot:es.reduce((t,e,i)=>t+hp0[i]-e.hp,0), dmg:s.dmg, hits:s.hits, hmax:s.hitsMax, flurry:s._flurry||0, x2:!!s.gemX2, atk:s.atkType, txt, n:es.length}; }"""
async def main():
    out={}
    async with async_playwright() as p:
        for key,cls,spec,kind in CASES:
            b,pg,errs=await r40.boot(p,party=[cls],seed=21,specs={cls:spec})
            for gn,gems in [('base',[]),('V3',[{'type':'damage','tier':3}]),('F5',[{'type':'flurrygem','tier':5}]),('F6',[{'type':'flurrygem','tier':6}]),('F5V3',[{'type':'flurrygem','tier':5},{'type':'damage','tier':3}])]:
                try: out[f'{key}|{gn}']=await pg.evaluate(CASE,[key,gems])
                except Exception as ex: out[f'{key}|{gn}']={'err':str(ex)[:100]}
            await b.close()
    json.dump(out,open('/tmp/newgems/flurry_combat.json','w'),ensure_ascii=False)
    for k,v in out.items(): print(k, {a:v.get(a) for a in ('tot','dmg','hits','hmax','flurry','x2','n','err')}, v.get('txt','')[:90])
asyncio.run(main())
