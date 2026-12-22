import asyncio, sys
sys.path.insert(0,'/tmp'); import r40
from playwright.async_api import async_playwright
JS=r"""async ()=>{ const out=[]; const h=S.heroes.knight, m=S.heroes.mage;
 const E=()=>alive();
 const reset=()=>{ S.enemies.forEach(e=>{ if(!e.dead){ e.maxHp=e.hp=300; e.status={}; e.block=0; delete e.c3duel; } }); for(const u of heroList()){ u.energy=30; u.status={}; u.block=0; u.hp=u.maxHp; delete u.c3feintR; delete u.c3feintCrit; } };
 const play=async (u,key,tgt,up)=>{ const c=newCard(key); c.upgraded=!!up; u.deck.push(c); u.hand.push(c); u.energy=30; dispatch({t:'play',h:u.id,card:c.id,target:tgt}); for(let i=0;i<100&&busy();i++) await sleep(40); return c; };
 const tgtName=(e,it)=>atkTargets(e,it).map(([u,f])=>u.id+'×'+f.toFixed(2)).join(',');
 out.push('Aufstellung: '+formationLiving().map(u=>u.id).join(' → ')+' (vorne zuerst), Gegner: '+E().length);
 reset(); const [a,b]=E();
 out.push('Ohne Duell, Gegner A normaler Angriff zielt auf: '+tgtName(a,{dmg:10,atk:'normal',tgt:'mage'}));
 await play(h,'c3_gauntlet',a.id); out.push('1) Throw the Gauntlet → A Duel '+a.status.c3duel+', Knight Block '+h.block);
 out.push('   A normal → '+tgtName(a,{dmg:10,atk:'normal',tgt:'mage'})+' | Front → '+tgtName(a,{dmg:10,atk:'front'})+' | Splash → '+tgtName(a,{dmg:10,atk:'splash',tgt:'mage'})+' | Area → '+tgtName(a,{dmg:10,atk:'aoe'})+' | B normal → '+tgtName(b,{dmg:10,atk:'normal',tgt:'mage'}));
 const atk=Object.keys(CARDS).find(k=>CARDS[k].char==='knight'&&CARDS[k].type==='attack'&&CARDS[k].dmg===10&&!CARDS[k].hits&&!CARDS[k].aoe&&!CARDS[k].atk&&!CARDS[k].ax&&!CARDS[k].kx)||'gcounterattack';
 let hp=a.hp; await play(h,'c3_lunge',a.id); out.push('2) Lunge 7 auf Duellgegner (Duel 2): Schaden '+(hp-a.hp)+', Handkarten gezogen: '+(h.hand.length));
 hp=b.hp; await play(h,'c3_lunge',b.id); out.push('   Lunge auf B (kein Duell): Schaden '+(hp-b.hp));
 hp=a.hp; await play(h,'c3_press',a.id); out.push('3) Press the Advantage 6×2 auf A: Schaden '+(hp-a.hp)+' (2+6, 3+6 = 17), Duel danach '+a.c3duel.n);
 hp=a.hp; await play(h,'c3_coup',a.id); out.push('4) Coup de Grâce 22 mit Duel '+a.c3duel.n+' ×3: Schaden '+(hp-a.hp));
 // Single Combat
 reset(); await play(h,'c3_single',b.id); out.push('5) Single Combat auf B: Duel '+b.status.c3duel+' | A Back-Angriff auf Knight: '+tgtName(a,{dmg:10,atk:'back'})+' | B: '+tgtName(b,{dmg:10,atk:'normal'}));
 await play(h,'c3_gauntlet',a.id); out.push('   neues Duell auf A ersetzt: A '+(a.status.c3duel||0)+', B '+(b.status.c3duel||0));
 // Sudden Death
 reset(); await play(h,'c3_sudden',a.id); out.push('6) Sudden Death auf A: Duel '+a.status.c3duel+' | A → '+tgtName(a,{dmg:10,atk:'normal'}));
 hp=a.hp; await play(h,'c3_lunge',a.id); out.push('   Lunge 7 + Duel 5 mit Crit: '+(hp-a.hp)+' (erwartet (7+5)×2 = 24)');
 // Feint
 reset(); await play(h,'c3_gauntlet',a.id); await play(h,'c3_feint',null); out.push('7) Feint: Block '+h.block);
 S.actor=a; dealDamage(h,5); S.actor=null; out.push('   A greift an → feintCrit '+(h.c3feintCrit===a.id));
 hp=a.hp; await play(h,'c3_lunge',a.id); out.push('   nächster Angriff auf A: '+(hp-a.hp)+' (erwartet (7+2)×2 = 18), danach Crit weg: '+(!h.c3feintCrit));
 // Cleanse
 delete a.status.c3duel; updateUnit(a); out.push('8) Gegner-Cleanse löscht Status → nach Anzeige wieder da: '+a.status.c3duel);
 // Victory
 reset(); await play(h,'c3_todeath',null); await play(h,'c3_undefeated',null); await play(h,'c3_gauntlet',a.id); const en0=h.energy, hand0=h.hand.length, st0=h.status.strength||0, bl0=h.block;
 a.hp=3; await play(m,'zap' in CARDS?'zap':Object.keys(CARDS).find(k=>CARDS[k].char==='mage'&&CARDS[k].type==='attack'&&CARDS[k].dmg>=3&&!CARDS[k].aoe&&!CARDS[k].hits), a.id);
 out.push('9) Mage tötet den Duellgegner → Victory: Energie '+en0+' → '+h.energy+', Hand '+hand0+' → '+h.hand.length+', Strength '+st0+' → '+(h.status.strength||0)+', Block '+bl0+' → '+h.block+', neues Duell: '+E().map(e=>e.name+' '+(e.status.c3duel||0)).join(', '));
 // Thumbs Down
 reset(); out.push('10) Thumbs Down ohne Duell spielbar? '+(typeof c30BlockReason==='function'?c30BlockReason(h,stats(newCard('c3_thumbs'))):'?')); await play(h,'c3_gauntlet',b.id);
 b.hp=Math.floor(b.maxHp*0.4); await play(h,'c3_thumbs',null); out.push('   B bei 40 %: lebt '+!b.dead+', HP '+b.hp);
 const g0=h.gold; b.hp=Math.floor(b.maxHp*0.2); await play(h,'c3_thumbs',null); out.push('   B bei 20 %: tot '+(b.dead||b.hp<=0)+', Gold +'+(h.gold-g0));
 return out.join('\n'); }"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=await b.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)[:200]))
    await pg.route('**/unpkg.com/**', lambda r: r.abort())
    await pg.goto('file://' + __import__('os').environ.get('GAME', '/home/claude/src/game.html')); await pg.wait_for_timeout(1200)
    await pg.evaluate("OPT.speed=3; dispatch({t:'start', seed:21, roles:{knight:'host',mage:'host'}, party:['knight','mage'], specs:{knight:'gladiator',mage:'elemental'}, formation:['mage','knight'], mode:'solo'})")
    for k in range(200):
      if await pg.evaluate("S.phase==='hero' && !busy()"): break
      await pg.evaluate(r40.STEP); await pg.wait_for_timeout(60)
    print(await pg.evaluate(JS)); print('errs', errs[:4]); await b.close()
asyncio.run(main())
