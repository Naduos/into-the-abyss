# Dauerpruefung auf echte Lecks: ein Run nach dem anderen mit wechselnden Klassen, alle 30 s erzwungene Muellabfuhr -> es bleibt nur, was wirklich benutzt wird. python3 tools/leck/dauer.py <html> <ab-gruppe> <sek> [raeume je Run]
import asyncio, re, sys, time
AB=sys.argv[2]; SEK=int(sys.argv[3]); RM=int(sys.argv[4]) if len(sys.argv)>4 else 999
sys.path.insert(0,'/home/claude/dev/tests')
from playwright.async_api import async_playwright
LK=re.search(r'JS = r"""(.*?)"""',open('/home/claude/dev/tools/leck/lauf.py').read(),re.S).group(1).replace('SPECS[i][0].id','(LK.specs&&LK.specs[i]||SPECS[i][0].id)')
SEEN=open('/home/claude/dev/tests/takt_alle_t.py').read()
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--host-resolver-rules=MAP * ~NOTFOUND','--js-flags=--expose-gc','--autoplay-policy=no-user-gesture-required'])
    pg=await (await b.new_context(viewport={'width':1280,'height':720})).new_page(); c=await pg.context.new_cdp_session(pg)
    await pg.goto('file://'+sys.argv[1]+''); await pg.wait_for_timeout(2500); await pg.add_script_tag(path='/home/claude/dev/tools/sim_bot.js'); await pg.evaluate(LK); await pg.mouse.click(5,5)
    await pg.evaluate("""()=>{ const alle=Object.keys(HEROES); let k=+"%s"; const RM=%s; void (async()=>{ for(;;){ const party=[0,1,2,3].map(i=>alle[(k*4+i)%%alle.length]).filter((x,i,a)=>a.indexOf(x)===i); LK.specs=Object.fromEntries(party.map(h=>[h,SPECS[h][Math.floor(k*4/alle.length)%%SPECS[h].length].id])); LK.nr=k; LK.stop=0; const w=setInterval(()=>{ if(S.runActive && S.room>=RM) LK.stop=1; },300); await LK.run(party,11+k); clearInterval(w); LK.stop=0; k++; await new Promise(r=>setTimeout(r,1500)); try{ showTitle(); }catch(e){} await new Promise(r=>setTimeout(r,2500)); } })(); }""" % (AB, RM))
    async def n(t):
      d=await c.send('Memory.getDOMCounters'); h=await c.send('Runtime.getHeapUsage'); print(t,'Knoten',d['nodes'],'Hoerer',d['jsEventListeners'],'Seite',round(h.get('embedderHeapUsedSize',0)/1e6),'JS',round(h['usedSize']/1e6),flush=True)
    t0=time.time(); k=0
    while time.time()-t0<SEK:
      await pg.wait_for_timeout(30000); await pg.evaluate("LK.pause=1"); await pg.wait_for_timeout(1500)
      for _ in range(3): await c.send('HeapProfiler.collectGarbage')
      h=await c.send('Runtime.getHeapUsage'); d=await c.send('Memory.getDOMCounters'); r=await pg.evaluate("[LK.nr,Object.values(LK.specs).join(),S.room,S.phase,S.biome,LK.err,(S.history||[]).length]"); print(round(time.time()-t0),r,'Seite',round(h['embedderHeapUsedSize']/1e6,1),'JS',round(h['usedSize']/1e6,1),'Puffer',round(h.get('backingStorageSize',0)/1e6,1),'Knoten',d['nodes'],'Hoerer',d['jsEventListeners'],flush=True); await pg.evaluate("LK.pause=0")
    await b.close()
asyncio.run(main())
