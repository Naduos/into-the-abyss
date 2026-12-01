import asyncio, sys, json
DEFSPEC = {'knight':'templar','mage':'elemental','assassin':'thief','ranger':'deadeye','brawler':'knockout','soulbinder':'chainweaver','eldritch':'acolyte','singer':'melody'}   # echte Subklassen, nie Grundmodell
sys.path.insert(0,'/tmp'); import r40
from playwright.async_api import async_playwright
JS_LIST = """(()=>{ const out=[]; for(const k in CARDS){ const d=CARDS[k]; if(d.token||d.curse||d.dmg||d.dmgMin||d.blockStrike||(d.ax&&(d.ax.cata||d.ax.efuse))) continue;
  if(d.heal && !d.healAll) continue; if(k==='sgrequiem') continue;
  let own=null; for(const c in SPECS) for(const x of SPECS[c]){ const id=x.id||x; if(d.spec===id) own=[c,id]; }
  if(!own && d.char && SPECS[d.char]) own=[d.char,(SPECS[d.char][0].id||SPECS[d.char][0])];
  if(!own) own=['knight',(SPECS.knight[0].id||SPECS.knight[0])];
  out.push([k,own[0],own[1]]); } return out; })()"""
INSTR = """(()=>{ if(window.RADI) return; window.RADI=1; window.RAD={hit:0};
  const _rs=radiusSpread; radiusSpread=async function(h,s,snap){ try{ const u=snap.u; const db=(u.block||0)-snap.block; let ds=0;
     for(const k of Object.keys(u.status||{})){ const v=u.status[k], v0=snap.st[k]||0; if(typeof v==='number'&&v>v0&&STATUS[k]&&!DEBUFF_SET.has(k)&&!RADIUS_NO_KEYS.has(k)&&!RADIUS_NO_BUFF.has(k)) ds++; }
     if(db>0||ds) RAD.hit|=1; }catch(e){} return _rs.apply(this,arguments); };
  const _re=radiusSpreadEnemy; radiusSpreadEnemy=async function(h,s,snap){ try{ const t=snap.u; for(const k of Object.keys(t.status||{})){ const v=t.status[k], v0=snap.st[k]||0; if(typeof v==='number'&&v>v0&&DEBUFF_SET.has(k)) RAD.hit|=2; } }catch(e){} return _re.apply(this,arguments); };
})()"""
RUN = """async ([cls,key,prep])=>{ const h=S.heroes[cls]; if(!h) return 'nohero';
  S.enemies.forEach(e=>{ if(!e.dead){ e.maxHp=e.hp=900; e.status={}; e.block=0; e.c3traps=[]; } }); const t=S.enemies.find(e=>!e.dead);
  heroList().forEach(x=>{ x.dead=false; x.hp=Math.max(1,Math.floor(x.maxHp*0.5)); x.block=0; }); h.energy=30; h.gold=400; h.sanity=60; h.status={};
  if(prep){ h.block=25; h.corruption=100; h.status.momentum=6; h.status.depth=12; h.status.fury=8; S.enemies.forEach(e=>{ if(!e.dead){ e.status.poison=10; e.status.burn=6; e.status.dream=7; e.status.mark=25; e.status.weak=1; e.status.ice=3; e.block=8; } }); }
  const c=newCard(key); c.gems=[{id:uid++,type:'radius',tier:3,fleeting:false}]; h.deck.push(c); h.hand.push(c); RAD.hit=0;
  const d=CARDS[key]; const tg = d.allyTarget ? h.id : (needsTarget(stats(c)) ? t.id : null);
  try { dispatch({t:'play',h:h.id,card:c.id,target:tg}); } catch(e){ return 'err:'+e.message; }
  for(let i=0;i<100&&busy();i++) await sleep(40);
  if(h.hand.includes(c)){ h.hand=h.hand.filter(x=>x!==c); return 'np'; }
  S.choice=null; try{ document.querySelectorAll('.overlay,.pickov').forEach(x=>x.remove()); }catch(e){}
  return RAD.hit; }"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=await b.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)[:160])); await pg.route('**/unpkg.com/**', lambda r: r.abort()); await pg.goto('file:///home/claude/src/game.html'); await pg.wait_for_timeout(1200)
    L=await pg.evaluate(JS_LIST)
    classes=await pg.evaluate("Object.keys(SPECS)")
    groups={}
    for k,c,sp in L: groups.setdefault((c,sp),[]).append(k)
    res={}
    for (cls,sp),keys in groups.items():
      others=[x for x in ['knight','mage','assassin','ranger','eldritch','soulbinder','singer','brawler'] if x!=cls and x in classes][:3]
      party=[cls]+others
      roles=','.join(f"{x}:'host'" for x in party)
      await pg.evaluate(f"OPT.speed=3; dispatch({{t:'start', seed:7, roles:{{{roles}}}, party:{json.dumps(party)}, specs:{json.dumps({c:DEFSPEC[c] for c in party if c in DEFSPEC})}, mode:'solo'}})")
      ok=False
      for k in range(300):
        if await pg.evaluate("S.phase")=='spec':
          for x in party:
            spx = sp if x==cls else None
            await pg.evaluate(f"(()=>{{ const x='{x}'; if(S.heroes[x] && !S.heroes[x].spec) dispatch({{t:'spec',h:x,spec:{json.dumps(spx) if spx else 'SPECS[x][0].id||SPECS[x][0]'}}}); }})()")
        if await pg.evaluate("S.phase==='hero' && !busy()"): ok=True; break
        await pg.evaluate(r40.STEP); await pg.wait_for_timeout(50)
      if not ok: print('no fight', cls, sp); continue
      await pg.evaluate(INSTR)
      async def ready():
        for k in range(200):
          st=await pg.evaluate("[S.phase, busy(), !!(S.heroes['%s'] && !S.heroes['%s'].dead), S.enemies.some(e=>!e.dead)]"%(cls,cls))
          if st[0]=='hero' and not st[1] and st[2] and st[3]: return True
          if st[0]=='hero' and not st[1] and not st[3]: return False
          await pg.evaluate(r40.STEP); await pg.wait_for_timeout(40)
        return False
      only=set(json.load(open('/tmp/radredo.json'))) if len(sys.argv)>1 else None
      for key in keys:
        if only is not None and key not in only: continue
        if not await ready(): print('not ready', key); res[key]=['nr','nr']; continue
        hits=[]
        for prep in (False, True):
          try: r=await pg.evaluate(RUN,[cls,key,prep])
          except Exception as e: r='EXC '+str(e)[:80]
          hits.append(r)
          if not await ready(): break
        res[key]=hits
      print(cls, sp, len(keys), flush=True)
    json.dump(res, open('/tmp/radres2.json' if len(sys.argv)>1 else '/tmp/radres.json','w'))
    print('errs', len(errs), errs[:5]); await b.close()
asyncio.run(main())
