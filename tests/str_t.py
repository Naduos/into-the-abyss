import asyncio, sys
sys.path.insert(0,'/tmp'); import r40
from playwright.async_api import async_playwright
JS=r"""async ()=>{ const out=[]; const N=n=>Object.keys(CARDS).find(k=>CARDS[k].name===n);
 const h=S.heroes.knight, m=S.heroes.mage; const T=()=>S.enemies.find(e=>!e.dead);
 const reset=()=>{ S.enemies.forEach(e=>{ if(!e.dead){ e.maxHp=e.hp=500; e.status={}; e.block=0; } }); for(const u of heroList()){ u.energy=30; u.status={}; u.block=0; u.hp=Math.floor(u.maxHp*.6); } };
 const play=async (u,key,tgt)=>{ const c=newCard(key); u.deck.push(c); u.hand.push(c); u.energy=30; const d=CARDS[key]; const t=tgt!==undefined?tgt:(d.allyTarget?u.id:((stats(c).dmg||needsTarget(stats(c)))?T().id:null)); dispatch({t:'play',h:u.id,card:c.id,target:t}); for(let i=0;i<100&&busy();i++) await sleep(40); return c; };
 const atk=Object.keys(CARDS).find(x=>CARDS[x].char==='knight'&&CARDS[x].type==='attack'&&CARDS[x].dmg&&CARDS[x].hits===3&&!CARDS[x].aoe&&!CARDS[x].atk)||Object.keys(CARDS).find(x=>CARDS[x].char==='knight'&&CARDS[x].type==='attack'&&CARDS[x].dmg&&!CARDS[x].aoe&&!CARDS[x].atk&&!CARDS[x].ax&&!CARDS[x].kx);
 const sa=stats(newCard(atk)); out.push('Testangriff '+CARDS[atk].name+' '+sa.dmg+'×'+(sa.hits||1));
 reset(); await play(h,atk); const b0=500-T().hp; out.push('ohne: '+b0);
 reset(); const an=N('Anthem'), bf='bottomless';
 reset(); h.status.strength=2; await play(h,atk); out.push('Strength 2: '+(500-T().hp)+' (erwartet '+(b0+2*(sa.hits||1))+')');
 reset(); h.status.power=2; await play(h,atk); out.push('Might 2 (früher Wind-Up): '+(500-T().hp)+' (erwartet '+(b0+8)+', nur 1. Treffer)');
 reset(); await play(m, bf); out.push(CARDS[bf].name+': Mage-Status '+JSON.stringify(m.status)+' | Text: '+cardDesc(newCard(bf)).replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').slice(0,120));
 out.push('Anthem-Text: '+cardDesc(newCard(an)).replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').slice(0,120));
 out.push('Quick Jab: '+cardDesc(newCard('ko_jab')).replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').slice(0,80));
 out.push('Status-Tips: strength='+STATUS.strength.tip(3)+' | power='+STATUS.power.tip(2)+' | might-Eintrag='+(STATUS.might?'noch da':'weg'));
 out.push('Glossar: '+GLOSS_STATUS.filter(g=>/Might|Strength|Power cards|Wind/.test(g[1])).map(g=>g[1]+': '+g[2].slice(0,70)).join(' || '));
 out.push('Gem Spirit Wolf damage: '+(canSocket(newCard(N('Spirit Wolf')),{type:'damage',tier:3})||'OK')+', Battle Fury damage: '+(canSocket(newCard(bf),{type:'damage',tier:3})||'OK')+' → '+cardDesc(Object.assign(newCard(bf),{gems:[{id:9,type:'damage',tier:3}]})).replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').slice(0,90));
 return out.join('\n'); }"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=await b.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)[:200]))
    await pg.route('**/unpkg.com/**', lambda r: r.abort())
    await pg.goto('file://' + __import__('os').environ.get('GAME', '/home/claude/src/game.html')); await pg.wait_for_timeout(1200)
    await pg.evaluate("OPT.speed=3; dispatch({t:'start', seed:5, roles:{knight:'host',mage:'host'}, party:['knight','mage'], specs:{knight:'barbarian',mage:'elemental'}, formation:['knight','mage'], mode:'solo'})")
    for k in range(200):
      if await pg.evaluate("S.phase==='hero' && !busy()"): break
      await pg.evaluate(r40.STEP); await pg.wait_for_timeout(60)
    print(await pg.evaluate(JS)); print('errs', errs[:4]); await b.close()
asyncio.run(main())
