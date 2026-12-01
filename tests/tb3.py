import asyncio, sys, json
DEFSPEC = {'knight':'templar','mage':'elemental','assassin':'thief','ranger':'deadeye','brawler':'knockout','soulbinder':'chainweaver','eldritch':'acolyte','singer':'melody'}   # echte Subklassen, nie Grundmodell
sys.path.insert(0,'/tmp'); import r40
from playwright.async_api import async_playwright
# [key, gem, tier, prep(js), after ('atk' | 'atk3' | 'enemyatk' | None), [cls,spec]?]
async def main(TESTS):
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=await b.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)[:200])); pg.on('console', lambda m: print('CONSOLE',m.text[:300]) if m.text.startswith('CR') else None); await pg.route('**/unpkg.com/**', lambda r: r.abort()); await pg.goto('file:///home/claude/src/game.html'); await pg.wait_for_timeout(1200)
    cur=None
    for T in TESTS:
      key,gem,tier,prep,after=T[:5]
      own=T[5] if len(T)>5 else await pg.evaluate("""k=>{ const d=CARDS[k]; for(const c in SPECS){ for(const x of SPECS[c]){ const id=x.id||x; if(d.spec===id) return [c,id]; } } return null; }""", key)
      if not own: print('?? owner', key); continue
      cls,sp=own
      if cur!=(cls,sp):
        other='knight' if cls!='knight' else 'mage'
        await pg.evaluate(f"OPT.speed=3; dispatch({{t:'start', seed:5, roles:{{{cls}:'host', {other}:'host'}}, party:['{cls}','{other}'], specs:{{{cls}:'{DEFSPEC[cls]}', {other}:'{DEFSPEC[other]}'}}, mode:'solo'}})")
        for k in range(200):
          if await pg.evaluate("S.phase")=='spec': await pg.evaluate(f"dispatch({{t:'spec',h:'{cls}',spec:'{sp}'}}); dispatch({{t:'spec',h:'{other}',spec:(SPECS['{other}'][0].id||SPECS['{other}'][0])}})")
          if await pg.evaluate("S.phase==='hero' && !busy()"): break
          await pg.evaluate(r40.STEP); await pg.wait_for_timeout(60)
        cur=(cls,sp)
      r=await pg.evaluate("""async ([cls,key,gem,tier,prep,after])=>{ const h=S.heroes[cls]; S.enemies.forEach(e=>{ if(!e.dead){ e.maxHp=e.hp=500; e.status={}; e.block=0; } }); const t=S.enemies.find(e=>!e.dead);
        const mk=(g)=>{ const c=newCard(key); h.deck.push(c); c.gems=[]; if(g){ const gg={id:uid++,type:gem,tier:tier,fleeting:false}; const why=canSocket(c,gg); c.gems=[gg]; c._why=why; } return c; };
        const run=async (g)=>{ S.enemies.forEach(e=>{ if(!e.dead){ e.hp=500; e.status={}; e.block=0; e.c3traps=[]; } }); h.energy=20; h.hp=Math.floor(h.maxHp*0.4); h.block=0; h.status={}; h.gold=200; if(h.c3cr) h.c3cr={}; h.kxNext=[]; eval(prep); const c=mk(g); const desc=cardDesc(c).replace(/<[^>]+>/g,''); const hp0=h.hp;
          h.hand.push(c); dispatch({t:'play',h:h.id,card:c.id,target:CARDS[key].allyTarget?h.id:t.id}); for(let i=0;i<120&&busy();i++) await sleep(50);
          const blk=h.block, hpA=h.hp, d1=S.enemies.map(e=>e.dead?'X':500-e.hp).join(',');
          const atkN = after==='atk3'?3:after==='atk'?1:0;
          for(let n=0;n<atkN;n++){ const a=newCard('strike' in CARDS ? 'strike' : Object.keys(CARDS).find(k=>CARDS[k].dmg&&CARDS[k].type==='attack'&&!CARDS[k].aoe)); h.hand.push(a); h.energy=20; dispatch({t:'play',h:h.id,card:a.id,target:t.id}); for(let i=0;i<80&&busy();i++) await sleep(50); }
          if(after==='enemyatk'){ for(const e of S.enemies) if(!e.dead && e.c3traps && e.c3traps.length){ await c3TrapsFire(e,{dmg:5,atk:'normal'}); } }
          return {sv:(h.servants||[]).length, th:h.status.thorns||0, oth:heroList().filter(x=>x!==h).map(x=>x.block+'b/'+x.hp+'hp/'+JSON.stringify(x.status)).join(' '), why:c._why||'', desc:desc.slice(0,200), afterPlay:d1, dmg:S.enemies.map(e=>e.dead?'X':500-e.hp).join(','), st:S.enemies.map(e=>JSON.stringify(e.status)).join(' '), blk, heal:hpA-hp0, cost:stats(c).cost}; };
        const base=await run(false), withG=await run(true); return {base, withG}; }""", [cls,key,gem,tier,prep,after])
      print(f"== {key} + {gem}{tier} ({after})\n  ohne: {json.dumps(r['base'],ensure_ascii=False)[:360]}\n  mit:  {json.dumps(r['withG'],ensure_ascii=False)[:460]}")
    print('errs', errs[:4]); await b.close()
asyncio.run(main(json.loads(open(sys.argv[1]).read())))
