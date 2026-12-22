import asyncio, sys
sys.path.insert(0,'/tmp'); import r40
from playwright.async_api import async_playwright
JS=r"""async ()=>{ const out=[]; const N=n=>Object.keys(CARDS).find(k=>CARDS[k].name===n);
 const h=S.heroes.knight; const T=()=>S.enemies.find(e=>!e.dead);
 const reset=()=>{ S.enemies.forEach(e=>{ if(!e.dead){ e.maxHp=e.hp=500; e.status={}; e.block=0; } }); for(const u of heroList()){ u.energy=30; u.status={}; u.block=0; u.hp=Math.floor(u.maxHp*.4); } };
 const play=async (u,key,gems)=>{ const c=newCard(key); c.gems=gems||[]; u.deck.push(c); u.hand.push(c); u.energy=30; const d=CARDS[key]; const t=d.allyTarget?u.id:((stats(c).dmg||needsTarget(stats(c)))?T().id:null); dispatch({t:'play',h:u.id,card:c.id,target:t}); for(let i=0;i<100&&busy();i++) await sleep(40); return c; };
 const G=(t,f)=>[{id:uid++,type:'damage',tier:t,fleeting:!!f}];
 const atkblk='boxingstrike';
 const fort=Object.keys(CARDS).find(k=>CARDS[k].type==='buff'&&CARDS[k].buff&&CARDS[k].buff.key==='fortify');
 const cases=[['shieldfaith','Block-Karte'],['sghum','Heilkarte (Any hero)'],['playonhands','Heilkarte'],[atkblk,'Angriff + Block'],[fort,'Power: Fortify'],['bottomless','Power: Strength'],['arcanefocus','Skill: Fokus'],[N('Counterattack'),'Angriff']];
 for(const [k,lab] of cases){ if(!k||!CARDS[k]){ out.push(lab+': ?'); continue; }
   const c0=newCard(k), c1=newCard(k); c1.gems=G(3); const cf=newCard(k); cf.gems=G(3,true);
   const ds=x=>cardDesc(x).replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim().slice(0,95);
   out.push(lab+' – '+CARDS[k].name+' | erlaubt: '+(canSocket(c0,{type:'damage',tier:3})||'JA')+'\n   ohne: '+ds(c0)+'\n   Value 3: '+ds(c1)+'\n   Fleeting: '+ds(cf));
 }
 // im Kampf
 reset(); await play(h,'shieldfaith'); const b0=h.block; reset(); await play(h,'shieldfaith',G(3)); out.push('Kampf Shield of Faith: Block '+b0+' → '+h.block);
 reset(); await play(h,'playonhands'); const hp0=h.hp-Math.floor(h.maxHp*.4); reset(); await play(h,'playonhands',G(3)); out.push('Kampf Lay on Hands: Heilung '+hp0+' → '+(h.hp-Math.floor(h.maxHp*.4)));
 if(atkblk){ reset(); await play(h,atkblk); const a0=[500-T().hp,h.block]; reset(); await play(h,atkblk,G(3)); out.push('Kampf '+CARDS[atkblk].name+': Schaden/Block '+a0+' → '+[500-T().hp,h.block]); }
 out.push('Gem: '+GEM_TYPES.damage.name+' / '+GEM_TYPES.damage.adj+' – '+GEM_TYPES.damage.fx(3));
 const none=['hex','anchorwill'].map(k=>k+': '+(CARDS[k]?canSocket(newCard(k),{type:'damage',tier:3}):'?')); out.push('Ohne Werte: '+none.join(' | '));
 let cnt=0, tot=0; for(const k in CARDS){ const d=CARDS[k]; if(d.token||d.curse) continue; tot++; try{ if(!canSocket({key:k,id:-9,gems:[],upgraded:false},{type:'damage',tier:3})) cnt++; }catch(e){} } out.push('Value passt auf '+cnt+' von '+tot+' Karten');
 return out.join('\n'); }"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=await b.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)[:200]))
    await pg.route('**/unpkg.com/**', lambda r: r.abort())
    await pg.goto('file://' + __import__('os').environ.get('GAME', '/home/claude/src/game.html')); await pg.wait_for_timeout(1200)
    await pg.evaluate("OPT.speed=3; dispatch({t:'start', seed:5, roles:{knight:'host',mage:'host'}, party:['knight','mage'], specs:{knight:'gladiator',mage:'druid'}, formation:['knight','mage'], mode:'solo'})")
    for k in range(200):
      if await pg.evaluate("S.phase==='hero' && !busy()"): break
      await pg.evaluate(r40.STEP); await pg.wait_for_timeout(60)
    print(await pg.evaluate(JS)); print('errs', errs[:4]); await b.close()
asyncio.run(main())
