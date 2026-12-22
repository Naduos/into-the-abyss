import asyncio, sys, json
sys.path.insert(0,'/tmp'); import r40
from playwright.async_api import async_playwright
JS = r"""async ()=>{
 const out=[]; const h=S.heroes.mage, k=S.heroes.knight; const T=()=>S.enemies.find(e=>!e.dead);
 const reset=()=>{ S.enemies.forEach(e=>{ if(!e.dead){ e.maxHp=e.hp=500; e.status={}; e.block=0; } }); for(const u of [h,k]){ u.energy=30; u.block=0; u.hp=Math.floor(u.maxHp*.5); u.status={}; if(u.m2){ u.m2.focusQ=[]; u.m2.focus=0; u.m2.spirit=null; } u.c3cr={}; } };
 const play=async (u,key,gems=[],tgt)=>{ const c=newCard(key); c.gems=gems.map(([t,ti])=>({id:uid++,type:t,tier:ti})); u.deck.push(c); u.hand.push(c); u.energy=30; u.turnDone=false;
   const d=CARDS[key]; const t = tgt!==undefined?tgt:(d.allyTarget? u.id : (stats(c).dmg||needsTarget(stats(c)) ? T().id : null));
   dispatch({t:'play',h:u.id,card:c.id,target:t}); for(let i=0;i<100&&busy();i++) await sleep(40); return c; };
 const st=()=>({e:500-T().hp, burn:T().status.burn||0, pois:T().status.poison||0, mf:h.m2&&h.m2.focus, kf:k.m2&&k.m2.focus});
 // Basiskarten
 const atk='strike' in CARDS?'strike':'thornwhip', blk='manabarrier', kblk=Object.keys(CARDS).find(x=>CARDS[x].char==='knight'&&CARDS[x].type==='block'&&CARDS[x].block&&!CARDS[x].ax&&!CARDS[x].kx&&!CARDS[x].allyTarget)||'defend', katk=Object.keys(CARDS).find(x=>CARDS[x].char==='knight'&&CARDS[x].type==='attack'&&CARDS[x].dmg&&!CARDS[x].hits&&!CARDS[x].aoe&&!CARDS[x].atk&&!CARDS[x].ax&&!CARDS[x].kx);
 out.push('Karten: Angriff '+atk+' ('+stats(newCard(atk)).dmg+'), Block '+blk+' ('+stats(newCard(blk)).block+'), Knight '+kblk+' ('+stats(newCard(kblk)).block+') / '+katk+' ('+stats(newCard(katk)).dmg+')');
 reset(); await play(h,atk); const b0=st().e; out.push('Angriff ohne Fokus: '+b0);
 reset(); await play(h,blk); const bb0=h.block; out.push('Block ohne Fokus: '+bb0);
 // 1
 reset(); await play(h,'arcanefocus'); out.push('1) Arcane Focus → Fokus '+h.m2.focus+', Status '+h.status.arcaneFocus); await play(h,atk); out.push('   Angriff: '+st().e+' (erwartet '+(b0+4)+'), Fokus danach '+h.m2.focus);
 // 2
 reset(); const af=await play(h,'arcanefocus',[['burn',3]]); out.push('2) Arcane Focus + Burn: Text: '+cardDesc(af).replace(/<[^>]+>/g,'').slice(0,190));
 await play(h,blk); out.push('   Block: '+h.block+' (erwartet '+(bb0+4)+')'); await play(h,atk); out.push('   Angriff danach: Schaden '+st().e+', Burn '+st().burn+' (erwartet 0)');
 // 3
 reset(); await play(h,'arcanefocus',[['burn',3]]); await play(h,atk); out.push('3) Arcane Focus + Burn → Angriff: Schaden '+st().e+', Burn '+st().burn); await play(h,atk); out.push('   nächster Angriff: Burn bleibt '+st().burn);
 // 4
 reset(); const ga=await play(h,'c3_attune'); out.push('4) Grove Attunement: '+cardDesc(ga).replace(/<[^>]+>/g,'').slice(0,160)+' | Fokus Mage '+h.m2.focus+', Knight '+k.m2.focus+', Status Knight '+k.status.arcaneFocus);
 const kb0=(()=>{ return 0; })(); await play(k,kblk); out.push('   Knight Block '+k.block+' (ohne '+stats(newCard(kblk)).block+')'); await play(h,atk); out.push('   Mage Angriff '+st().e+' (erwartet '+(b0+5)+')');
 // 5
 reset(); await play(h,'c3_attune',[['poison',3]]); await play(k,katk); out.push('5) Attunement + Poison: Knight-Angriff Schaden '+st().e+', Poison '+st().pois); await play(h,blk); out.push('   Mage Block '+h.block+', Poison danach '+st().pois+' (bleibt)'); await play(h,atk); out.push('   Mage Angriff danach: Poison '+st().pois+' (kein neues)');
 // 6
 reset(); const pf=await play(h,'c3_primal',[['burn',3]]); out.push('6) Primal Focus + Burn: '+cardDesc(pf).replace(/<[^>]+>/g,'').slice(0,200)+' | Fokus '+h.m2.focus+' tip '+(h.el.querySelector('[data-tip*="Focus:"]')||{dataset:{}}).dataset.tip);
 await play(h,blk); out.push('   1. Karte Block: '+h.block+' (erwartet '+(bb0+8)+'), Fokus '+h.m2.focus); await play(h,atk); out.push('   2. Karte Angriff: '+st().e+' (erwartet '+(b0+8)+'), Burn '+st().burn); await play(h,atk); out.push('   3. Karte: Schaden gesamt '+st().e+' (+'+b0+' erwartet), Fokus '+h.m2.focus);
 // 7
 reset(); const pd=await play(h,'c3_primal',[['damage',3]]); out.push('7) Primal Focus + Damage: '+cardDesc(pd).replace(/<[^>]+>/g,'').slice(0,120)+' | Fokus '+h.m2.focus); await play(h,atk); await play(h,atk); out.push('   2 Angriffe: '+st().e+' (= 2×'+b0+' + 2×'+h.m2.focus+'?) ');
 reset(); const pu=newCard('c3_primal'); pu.upgraded=true; out.push('   Primal+: '+cardDesc(pu).replace(/<[^>]+>/g,'').slice(0,90)+' | Attune+: '+cardDesc(Object.assign(newCard('c3_attune'),{upgraded:true})).replace(/<[^>]+>/g,'').slice(0,100));
 // 8 stapeln
 reset(); await play(h,'arcanefocus'); await play(h,'c3_primal'); out.push('8) Arcane Focus + Primal: Fokus '+h.m2.focus); await play(h,atk); out.push('   1. Angriff '+st().e+' (erwartet '+(b0+12)+'), Fokus '+h.m2.focus); 
 // 9 Draw-Skill
 reset(); await play(h,'arcanefocus'); const dr=Object.keys(CARDS).find(x=>CARDS[x].char==='mage'&&CARDS[x].type==='skill'&&CARDS[x].draw&&!CARDS[x].block&&!CARDS[x].heal&&!CARDS[x].dmg&&!CARDS[x].spec); await play(h,dr); out.push('9) '+dr+' (nur Ziehen) → Fokus bleibt '+h.m2.focus);
 // Gem-Einsatz
 const ck=(kk,g,t)=>canSocket(newCard(kk),{type:g,tier:t})||'OK';
 out.push('Gems Primal: damage '+ck('c3_primal','damage',3)+', burn '+ck('c3_primal','burn',3)+', poison '+ck('c3_primal','poison',3)+', vampire '+ck('c3_primal','vampire',3)+', radius '+ck('c3_primal','radius',3)+', cuts '+ck('c3_primal','cuts',4)+', infinite '+ck('c3_primal','infinite',5));
 out.push('Gems Attune: damage '+ck('c3_attune','damage',3)+', ice '+ck('c3_attune','ice',3)+', radius '+ck('c3_attune','radius',3));
 return out.join('\n'); }"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=await b.new_page(viewport={'width':1280,'height':720}); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)[:200]))
    await pg.route('**/unpkg.com/**', lambda r: r.abort())
    await pg.goto('file://' + __import__('os').environ.get('GAME', '/home/claude/src/game.html')); await pg.wait_for_timeout(1200)
    await pg.evaluate("OPT.speed=3; dispatch({t:'start', seed:5, roles:{mage:'host',knight:'host'}, party:['mage','knight'], specs:{mage:'druid',knight:'templar'}, formation:['knight','mage'], mode:'solo'})")
    for k in range(200):
      if await pg.evaluate("S.phase==='hero' && !busy()"): break
      await pg.evaluate(r40.STEP); await pg.wait_for_timeout(60)
    print(await pg.evaluate(JS))
    await pg.evaluate("(async()=>{ const h=S.heroes.mage; const c=newCard('c3_primal'); h.hand.push(c); const c2=newCard('c3_attune'); h.hand.push(c2); refreshUI(); })()"); await pg.wait_for_timeout(600)
    await pg.screenshot(path='/tmp/focus_hand.png')
    print('errs', errs[:5]); await b.close()
asyncio.run(main())
