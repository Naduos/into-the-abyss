import asyncio, sys, os, json
sys.path.insert(0,'/home/claude/dev/tests'); import r40
from startrun import DEFSPEC
from playwright.async_api import async_playwright
A=r"""async () => { const h=S.heroes[Object.keys(S.heroes)[0]]; const o={};
 // Deckkarten mit Prismatic-Gems
 const mk=(k,gems)=>({...newCard(k),gems:gems.map((g,i)=>({id:700+i,...g}))});
 const dc=mk('dirtytrick',[{type:'malicegem',tier:6}]); const dc2=mk('chokehold',[]); h.deck.push(dc); h.hand.push(dc2); 
 const bc=mk('ironjaw',[{type:'bolstergem',tier:6}]); h.deck.push(bc); const fc=mk('stab',[{type:'flurrygem',tier:6}]); h.deck.push(fc);
 h.status.pdmalicegem=2; h.status.pdbolstergem=1; h.status.pdflurrygem=1; o.pd=['pdmalicegem','pdbolstergem','pdflurrygem'].map(k=>h.status[k]||0);
 const e=alive()[0]; e.hp=e.maxHp=99999; h.energy=10; h.status={...h.status}; e.status={};
 const chk=(k)=>{ const c=mk(k,[]); h.hand.push(c); return c; };
 const w1=chk('chokehold'), w2=chk('chokehold'); o.pre=[stats(w1).vuln,stats(w2).vuln];
 dispatch({t:'play',h:h.id,card:w1.id,target:e.id}); for(let i=0;i<40;i++){ await sleep(80); if(!busy()&&i>3) break; }
 o.v1=e.status.vulnerable||0; o.post=[stats(w2).vuln]; e.status={}; h.energy=10;
 dispatch({t:'play',h:h.id,card:w2.id,target:e.id}); for(let i=0;i<40;i++){ await sleep(80); if(!busy()&&i>3) break; }
 o.v2=e.status.vulnerable||0;
 // Flurry-Deck: erster Angriff
 const a1=chk('stab'), a2=chk('stab'); o.fpre=[stats(a1).hits,stats(a2).hits]; h.energy=10; const hp0=e.hp;
 dispatch({t:'play',h:h.id,card:a1.id,target:e.id}); for(let i=0;i<40;i++){ await sleep(80); if(!busy()&&i>3) break; }
 o.fd1=hp0-e.hp; o.fpost=stats(a2).hits; h.energy=10; const hp1=e.hp; dispatch({t:'play',h:h.id,card:a2.id,target:e.id}); for(let i=0;i<40;i++){ await sleep(80); if(!busy()&&i>3) break; } o.fd2=hp1-e.hp;
 o.stateStr=stateStr().slice(-60);
 return o; }"""
B=r"""() => { const o={}; const h=S.heroes[Object.keys(S.heroes)[0]];
 const c={...newCard('giftvenom'),gems:[{id:1,type:'malicegem',tier:5},{id:2,type:'bloodpactgem',tier:4},{id:3,type:'openergem',tier:4},{id:4,type:'gamblegem',tier:4},{id:5,type:'resonancegem',tier:5}]};
 o.c=stats(c).poison; o.c0=stats({...c,gems:[]}).poison; o.cm=stats({...c,gems:[c.gems[0]]}).poison; o.cb=stats({...c,gems:[c.gems[1]]}).poison;
 o.txt=cardDesc(c).replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').slice(0,200);
 // rollGem Verteilung
 const cnt={}; for(let t=1;t<=6;t++){ for(let i=0;i<1500;i++){ let g; try{ g=rollGem(t); }catch(e){ g=null } const k=g&&g.type; if(['bolstergem','malicegem','resonancegem','flurrygem'].includes(k)){ cnt[t+':'+k]=(cnt[t+':'+k]||0)+1; } } }
 o.cnt=cnt; o.rollSig=String(rollGem).slice(0,200);
 return o; }"""
async def main():
    async with async_playwright() as p:
        b,pg,errs=await r40.boot(p,party=['assassin'],seed=21,specs={'assassin':'thief'})
        # Gem-Prismatic Deck: hero must refresh status at fight start; use fresh fight
        await pg.evaluate("()=>{}")
        
        print(json.dumps(await pg.evaluate(A),ensure_ascii=False)); print(errs[:3]); await b.close()
asyncio.run(main())
