# Regression 11.12. Archimedes-Haul: Greifer stirbt am Konter (Thorns = Greifer-HP) -> Held wird trotzdem nach vorn gezogen,
# nie zwei Helden auf einem Platz, Sprites am Ende sauber, Speichern/Laden nach dem Zug gleich.
# GAME=... python3 tests/arch_pull_t.py NH THORNS(0/1) NHAULS [shotprefix]   -> Zeile 'ARCH_PULL OK|FAIL'
import asyncio, json, os, sys
from playwright.async_api import async_playwright
GAME=os.environ.get('GAME','/tmp/arch_pull/g0.html'); NH=int(sys.argv[1]); TH=int(sys.argv[2]); N=int(sys.argv[3]); SP=sys.argv[4] if len(sys.argv)>4 else ''
PARTY=['singer','mage','brawler','ranger'][:NH]; SPECS={'singer':'popidol','mage':'druid','brawler':'nightfighter','ranger':'rift'}
POS="""(()=>{ const r=heroList().filter(h=>h.el).map(h=>{ const s=h.el.querySelector('.sprite'), b=s.getBoundingClientRect(); return [h.id, Math.round(b.x+b.width/2), h.dead?1:0]; });
 return {f:S.formation.join(','), p:r}; })()"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--host-resolver-rules=MAP * ~NOTFOUND'])
    pg=await b.new_page(viewport={'width':1280,'height':720}); errs=[]
    pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    await pg.route(__import__('re').compile(r'^(https?|wss?):'), lambda r: r.abort()); await pg.goto('file://'+GAME); await pg.wait_for_timeout(1500)
    await pg.evaluate("OPT.speed=1; dispatch({t:'start', seed:9, roles:%s, party:%s, specs:%s, mode:'solo'})"%(json.dumps({k:'host' for k in PARTY}), json.dumps(PARTY), json.dumps({k:SPECS[k] for k in PARTY})))
    for i in range(80):
      if await pg.evaluate("S.phase==='hero' && !busy()"): break
      await pg.evaluate("(()=>{ if(S.phase==='formation'){ const me=S.party; const o=S.formation.slice(); const bench=me.filter(id=>!o.includes(id)); if(bench.length&&o.includes(null)){ o[o.indexOf(null)]=bench[0]; dispatch({t:'formation', h:me[0], order:o}); } else dispatch({t:'fready', h:me[0]}); } })()"); await pg.wait_for_timeout(300)
    await pg.evaluate("S.phase='map'; S.enemies=[]; S.biome='citadel'; S.biomeIdx=0; S.affix=null; S.mapOpts=['boss']; BIOMES.citadel.boss='gearheart'; S.room=8; dispatch({t:'room', type:'boss'})")
    for i in range(80):
      await pg.wait_for_timeout(250)
      if await pg.evaluate("S.phase==='hero' && !busy() && S.enemies.some(e=>e.elk==='gearheart')"): break
    await pg.evaluate("heroList().forEach(h=>{ h.maxHp=h.hp=999; }); S.enemies.forEach(e=>{ if(e.elk!=='armgrabber') e.maxHp=e.hp=e.hp*5; }); heroList().forEach(updateUnit); S.enemies.forEach(updateUnit)")
    res={'start':await pg.evaluate(POS),'hauls':[]}; hauls=0
    for k in range(N*4):
      if hauls>=N: break
      haul=await pg.evaluate("(()=>{ const g=S.enemies.find(e=>e.elk==='armgrabber'); return !!(g && !g.dead && g.intent && g.intent.elx==='haul'); })()")
      pre=await pg.evaluate("formationOrder().join()")
      if haul and TH: await pg.evaluate("(()=>{ const g=S.enemies.find(e=>e.elk==='armgrabber'); heroList().forEach(h=>{ h.status.thorns=g.hp+(g.block||0); updateUnit(h); }); })()")
      await pg.evaluate("(()=>{ for(const h of heroList()) if(!h.turnDone && !h.dead) dispatch({t:'end', h:h.id}); })()")
      tl=[]; t=0
      for i in range(400):
        await pg.wait_for_timeout(50); t+=50
        if haul: tl.append([t, await pg.evaluate(POS)])
        if haul and SP and t in (700,1000,2000): await pg.screenshot(path=f'{SP}{hauls+1}_{t}.png')
        if t>800 and await pg.evaluate("S.phase==='hero' && !busy()"): break
      await pg.wait_for_timeout(800)
      if haul:
        hauls+=1; g=await pg.evaluate("(()=>{ const g=S.enemies.find(e=>e.elk==='armgrabber'); return g?{dead:g.dead,hp:g.hp}:null; })()")
        # overlap: min Abstand zweier lebender Sprites
        ov=[]
        for tt,P in tl:
          xs=[x for _,x,d in P['p'] if not d]; xs.sort(); m=min([xs[i+1]-xs[i] for i in range(len(xs)-1)] or [999]); ov.append((tt,m,P['f']))
        end=await pg.evaluate(POS); post=await pg.evaluate("formationOrder().join()")
        sl=await pg.evaluate("(()=>{ const h0=stateHash(), f0=S.formation.join(); const sn=c3SnapTake(); c3SnapApply(JSON.parse(JSON.stringify(sn))); return h0===stateHash() && f0===S.formation.join(); })()")
        P=pre.split(','); want=','.join([P[-1]]+P[:-1]); xs=sorted(x for _,x,d in end['p'] if not d)
        tr=await pg.evaluate("heroList().map(h=>h.el&&h.el.querySelector('.sprite').style.translate||'').join('|')")
        ok=(post==want) and len(set(post.split(',')))==len(P) and min([xs[i+1]-xs[i] for i in range(len(xs)-1)] or [999])>=60 and sl and tr.strip('|')=='' and (not TH or g['dead'])
        res['hauls'].append({'n':hauls,'g':g,'pre':pre,'post':post,'want':want,'sl':sl,'ok':ok,'end':end,'minGap':min(ov,key=lambda z:z[1]),'tl':tl})
        if TH: await pg.evaluate("heroList().forEach(h=>{ delete h.status.thorns; updateUnit(h); })")
    for h in res['hauls']: print('haul',h['n'],'grabber',h['g'],'pre',h['pre'],'post',h['post'],'want',h['want'],'saveLoad',h['sl'],'ok',h['ok'])
    good=len(res['hauls'])==N and all(h['ok'] for h in res['hauls']) and not errs
    print('ARCH_PULL', 'OK' if good else 'FAIL', 'NH',NH,'thorns',TH)
    print('start',res['start'],'errs',errs[:3])
    json.dump(res,open(f'/tmp/arch_pull_t_{NH}_{TH}.json','w'))
    await b.close()
asyncio.run(main())
