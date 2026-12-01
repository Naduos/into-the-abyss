import asyncio, sys, json
DEFSPEC = {'knight':'templar','mage':'elemental','assassin':'thief','ranger':'deadeye','brawler':'knockout','soulbinder':'chainweaver','eldritch':'acolyte','singer':'melody'}   # echte Subklassen, nie Grundmodell
sys.path.insert(0,'/tmp'); import r40
from playwright.async_api import async_playwright
COMBOS=[['N'],['N','N'],['N','N','N'],['U'],['U','U'],['N','U'],['F'],['F','N'],['F','U']]
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=await b.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)[:200])); await pg.route('**/unpkg.com/**', lambda r: r.abort()); await pg.goto('file:///home/claude/src/game.html'); await pg.wait_for_timeout(1200)
    groups=await pg.evaluate("""(()=>{ const G={}; for(const k in CARDS){ const d=CARDS[k]; if(!d.buff || (d.token&&d.basic)) continue;
       let cls=d.char, sp=d.spec; if(sp && !cls){ for(const c in SPECS){ const L=Array.isArray(SPECS[c])?SPECS[c].map(x=>x.id||x):Object.keys(SPECS[c]); if(L.includes(sp)) cls=c; } }
       if(!cls){ cls='knight'; } if(!sp){ const L=Array.isArray(SPECS[cls])?SPECS[cls].map(x=>x.id||x):Object.keys(SPECS[cls]); sp=L[0]; }
       (G[cls+'/'+sp]=G[cls+'/'+sp]||[]).push(k); } return G; })()""")
    results=[]
    for g,cards in groups.items():
      cls,sp=g.split('/')
      other = 'mage' if cls!='mage' else 'knight'
      await pg.evaluate(f"OPT.speed=3; dispatch({{t:'start', seed:5, roles:{{{cls}:'host', {other}:'host'}}, party:['{cls}','{other}'], specs:{{{cls}:'{DEFSPEC[cls]}', {other}:'{DEFSPEC[other]}'}}, mode:'solo'}})")
      for k in range(200):
        if await pg.evaluate("S.phase")=='spec': await pg.evaluate(f"dispatch({{t:'spec',h:'{cls}',spec:'{sp}'}}); dispatch({{t:'spec',h:'{other}',spec:(SPECS['{other}'][0].id||Object.keys(SPECS['{other}'])[0]||SPECS['{other}'][0])}})")
        if await pg.evaluate("S.phase==='hero' && !busy()"): break
        await pg.evaluate(r40.STEP); await pg.wait_for_timeout(60)
      for key in cards:
        for combo in COMBOS:
          r=await pg.evaluate("""async ([cls,key,combo])=>{ const h=S.heroes[cls]; if(!h || S.phase!=='hero') return {err:'nohero '+S.phase};
            S.enemies.forEach(e=>{ if(!e.dead){ e.maxHp=e.hp=9999; } });
            const bk=CARDS[key].buff.key; for(const u of living()){ delete u.status[bk]; if(u.bcopy) delete u.bcopy[bk]; if(u.bfoil) delete u.bfoil[bk]; if(u.bcl) delete u.bcl[bk]; }
            const exp=[]; let err='';
            for(const v of combo){ const c=newCard(key); c.upgraded=(v==='U'); c.foil=(v==='F'); const s=stats(c); exp.push({n:s.buff.n, foil:s.buff.foil||1});
              h.hand.push(c); h.energy=20; h.sanity=100; if(h.spec==='melody'||h.cheer!==undefined){} 
              const tg = CARDS[key].allyTarget ? h.id : undefined;
              dispatch({t:'play', h:h.id, card:c.id, target:tg}); for(let i=0;i<60&&busy();i++) await sleep(50);
              if(h.hand.includes(c)){ err='not played'; h.hand=h.hand.filter(x=>x!==c); } }
            const rc = h; const st=rc.status[bk]; return {st, bcp:bcp(rc,bk), copies:c3Cps(rc,bk), exp, lvl:BUFF_LEVEL_KEYS[bk]||'', bk, err}; }""", [cls,key,combo])
          r['key']=key; r['combo']='+'.join(combo); results.append(r)
    json.dump(results, open('/tmp/stack_res.json','w')); print(len(results), errs[:5]); await b.close()
asyncio.run(main())
