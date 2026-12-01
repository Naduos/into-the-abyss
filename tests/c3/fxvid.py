import asyncio, sys, json, subprocess, os
DEFSPEC = {'knight':'templar','mage':'elemental','assassin':'thief','ranger':'deadeye','brawler':'knockout','soulbinder':'chainweaver','eldritch':'acolyte','singer':'melody'}   # echte Subklassen, nie Grundmodell
sys.path.insert(0,'/tmp'); import r40
import recvid as RV
from playwright.async_api import async_playwright
FONT='/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf'
P = "const W=ms=>new Promise(r=>setTimeout(r,ms)); const A=alive(); const pl=(h,k,t)=>{ const c=newCard(k); S.heroes[h].hand.push(c); S.heroes[h].energy=10; dispatch({t:'play',h,card:c.id,target:t?t.id:undefined}); };"
SEGS = [
 ('traps','Traps (Tripwire, Snare Purse, Decoy Chest)', "S.heroes.assassin.spec='thief';",
  "pl('assassin','c3_tripwire',A[0]); await W(1000); pl('assassin','c3_snarepurse',A[0]); await W(1000); pl('assassin','c3_decoychest',A[1]); await W(1600); A[0].intent={dmg:12,atk:'front',name:'Hit'}; S.actor=A[0]; await enemyAction(A[0]); S.actor=null;", 8.5),
 ('static','Static (Ground Current, 5 Static = Paralyzed)', "S.heroes.ranger.spec='stormweaver'; A[0].status.c3static=3; updateUnit(A[0]);",
  "pl('ranger','c3_groundcurrent');", 4),
 ('chain','Pain Chain (Shackle, Shared Agony)', "S.heroes.soulbinder.spec='chainweaver';",
  "pl('soulbinder','c3_shackle',A[0]); await W(1400); pl('soulbinder','c3_sharedagony',A[0]);", 5),
 ('gang','Chain Gang + Tighten the Chain', "S.c3pcg={}; c3ChainDraw();",
  "pl('soulbinder','c3_chaingang'); await W(1400); pl('soulbinder','c3_tighten'); await W(1000); pl('soulbinder','c3_sharedagony',A[1]);", 5.5),
 ('sigil','Sigil (Sigil of Ruin, Feed the Sigil, Chain Detonation)', "S.c3pcg={}; c3ChainDraw(); S.heroes.soulbinder.spec='runebinder';",
  "pl('soulbinder','c3_sigilruin',A[1]); await W(1200); pl('soulbinder','c3_feedsigil',A[1]); await W(1200); pl('soulbinder','c3_chaindet');", 6),
 ('push','Push (Blink Shot) + Gravity Well', "S.heroes.ranger.spec='rift';",
  "pl('ranger','c3_blinkshot',alive()[0]); await W(1500); pl('ranger','c3_gravitywell');", 4.5),
 ('portal','Unstable Portal', "",
  "pl('ranger','c3_unstableportal',A[1]); await W(1500); const f=S.pendingFx.find(x=>x.kind==='c3uportal'); S.pendingFx=S.pendingFx.filter(x=>x!==f); await C3H.uportal.delayed(S.heroes.ranger,f); refreshUI();", 4.5),
 ('crows','Murder of Crows', "const m=S.heroes.mage; for(let i=0;i<4;i++) m.hand.push(newCard('c3_omen'));",
  "pl('mage','c3_crows');", 4),
 ('heroes','Overflowing Light, Lifeline, Soul Weapon', "",
  "pl('mage','c3_overflow',S.heroes.assassin); await W(1100); S.heroes.assassin.hp=S.heroes.assassin.maxHp-3; heal(S.heroes.assassin,20); await W(900); pl('soulbinder','c3_lifeline',S.heroes.ranger); await W(1200); pl('soulbinder','c3_soulblade',S.heroes.assassin);", 6),
]
segs=[]
async def main():
  async with async_playwright() as p:
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
    pg = await b.new_page(viewport={'width':1280,'height':720}); errs=[]
    pg.on('pageerror', lambda e: errs.append(str(e)))
    await pg.route('**/unpkg.com/**', lambda r: r.abort()); await pg.goto('file:///home/claude/src/game.html'); await pg.wait_for_timeout(1200)
    party=['assassin','ranger','soulbinder','mage']; specs={'assassin':'thief','ranger':'stormweaver','soulbinder':'chainweaver','mage':'druid'}
    await pg.evaluate(f"OPT.speed=1; dispatch({{t:'start', seed:5, roles:{json.dumps({k:'host' for k in party})}, party:{json.dumps(party)}, specs:{json.dumps(specs)}, mode:'solo'}})")
    for k in range(200):
      if await pg.evaluate("S.phase")=='spec':
        await pg.evaluate(f"Object.entries({json.dumps(specs)}).forEach(([h,s])=>{{ if(S.heroes[h] && !S.heroes[h].spec) dispatch({{t:'spec',h,spec:s}}); }})")
      if await pg.evaluate("S.phase==='hero' && !busy()"): break
      await pg.evaluate(r40.STEP); await pg.wait_for_timeout(150)
    await pg.wait_for_timeout(1200)
    await pg.evaluate("IDLE_ST.next = 1e15; S.affix=null; alive().forEach(e=>{ e.maxHp=e.hp=400; e.intent={block:5,name:'Guard'}; updateUnit(e); }); heroList().forEach(h=>{h.hand=[]; h.maxHp=Math.max(h.maxHp,80);}); refreshUI();")
    for name,label,setup,trig,dur in SEGS:
      await pg.evaluate(f"(async()=>{{ {P} {setup} heroList().forEach(updateUnit); alive().forEach(updateUnit); }})()")
      await pg.wait_for_timeout(400)
      crop = 'crop=700:394:40:150' if name=='heroes' else 'crop=700:394:560:130'
      os.environ['RVF'] = f"{crop},scale=1280:720,drawtext=fontfile={FONT}:text='{label}':x=24:y=20:fontsize=34:fontcolor=white:borderw=3:bordercolor=black"
      await RV.recvid(pg, 'fx_'+name, f"(async()=>{{ {P} {trig} }})(); 0", dur, K=1); segs.append(f'/tmp/cl/v_fx_{name}.mp4')
      for k in range(60):
        if not await pg.evaluate("busy()"): break
        await pg.wait_for_timeout(100)
      await pg.evaluate("heroList().forEach(h=>{h.hand=[];}); refreshUI();")
    print('errors', errs[:4]); await b.close()
  open('/tmp/cl/fx_list.txt','w').write(''.join(f"file '{s}'\n" for s in segs))
  subprocess.run(['ffmpeg','-y','-loglevel','error','-f','concat','-safe','0','-i','/tmp/cl/fx_list.txt','-c:v','libx264','-preset','veryfast','-crf','23','-c:a','aac','-ar','44100','/mnt/user-data/outputs/neue_effekte.mp4'], check=True)
asyncio.run(main())
