# Kampfstart-Messung (03.12.): GAME=… NH=1|3 python3 tests/fightstart_bench.py [haunt normal elite boss]; braucht /tmp/coop_desync.py (INIT/STEP)
import asyncio, json, os, sys, collections
from playwright.async_api import async_playwright
SRC = open('/tmp/coop_desync.py').read()
INIT = SRC.split('INIT = """')[1].split('"""')[0]
STEP = SRC.split('STEP = """')[1].split('"""')[0]
GAME = os.environ.get('GAME', '/tmp/fs/base.html'); TAG = os.environ.get('TAG', 'x')
NH = int(os.environ.get('NH', '3')); PROF = os.environ.get('PROF', '')
SCENS = (sys.argv[1:] or ['haunt', 'normal', 'elite', 'boss'])
WRAP = os.environ.get('WRAP', 'startFight,startRound,refreshUI,renderHand,updateUnit,buildUnit,sbFit,fitEnemySide,banner,gxBossIntro,c3SaveNow,saveRun,rollIntent,setBiomeBg,allySpawn,affixFightStart,ev2Show,gxEvShow,updateCounters,renderStatus,drawCards').split(',')
PROBE = r"""
(()=>{ const L=window.__P={on:false,t0:0,cnt:{},lt:[]};
const W=(n)=>{ const f=window[n]; if(typeof f!=='function') return; window[n]=function(){ if(!L.on) return f.apply(this,arguments); const t=performance.now(); try{ return f.apply(this,arguments);} finally{ const c=L.cnt[n]||(L.cnt[n]=[0,0,Math.round(t-L.t0)]); c[0]++; c[1]+=performance.now()-t; } }; };
WRAPLIST.forEach(W);
new PerformanceObserver(l=>l.getEntries().forEach(e=>{ if(L.on) L.lt.push([Math.round(e.startTime-L.t0), Math.round(e.duration)]); })).observe({entryTypes:['longtask']});
new MutationObserver(ms=>{ if(!L.on) return; for(const m of ms) for(const n of m.addedNodes){ if(n.nodeType!==1) continue; const sv=n.tagName==='svg'?1:n.getElementsByTagName('svg').length; const sm=n.getElementsByTagName('animate').length+n.getElementsByTagName('animateTransform').length; L.addSvg+=sv; L.addSmil+=sm; if(sm){ const k=(m.target.id||m.target.className||m.target.tagName)+''; L.where[k.slice(0,40)]=(L.where[k.slice(0,40)]||0)+sm; } } }).observe(document.documentElement,{childList:true,subtree:true});
L.start=()=>{ L.on=true; L.addSvg=0; L.addSmil=0; L.where={}; L.t0=performance.now(); L.cnt={}; L.lt=[]; L.ready=null; L.fight=null;
  const tk=()=>{ const t=Math.round(performance.now()-L.t0);
    if(L.fight==null && S.phase==='fight') L.fight=t;
    if(L.ready==null && S.phase==='hero' && !busy() && document.querySelector('#hand .card')){ L.ready=t; return; }
    if(t<20000) setTimeout(tk,4); };
  tk(); };
})();
""".replace('WRAPLIST', json.dumps(WRAP))

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 1280, 'height': 720})
        pg = await ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.expose_function('relay', lambda m: None)
        await pg.add_init_script(INIT + "window.__me='host';")
        await pg.route('**/unpkg.com/**', lambda r: r.abort())
        await pg.goto('file://' + GAME); await pg.wait_for_timeout(1500)
        await pg.evaluate("OPT.name='Anna'; OPT.speed=3")
        await pg.mouse.click(5, 5)
        party = ['knight', 'mage', 'assassin'][:NH]
        specs = {'knight': 'templar', 'mage': 'druid', 'assassin': 'thief'}
        await pg.evaluate(f"dispatch({{t:'start', seed:7, roles:{json.dumps({h:'host' for h in party})}, party:{json.dumps(party)}, mode:'solo', specs:{json.dumps({h:specs[h] for h in party})}}})")
        for i in range(60):
            if await pg.evaluate("S.phase==='hero' && !busy()"): break
            await pg.evaluate(STEP); await pg.wait_for_timeout(200)
        await pg.evaluate(PROBE)
        cdp = await ctx.new_cdp_session(pg); await cdp.send('Performance.enable')
        async def met():
            return {m['name']: m['value'] for m in (await cdp.send('Performance.getMetrics'))['metrics']}
        async def idle():
            for i in range(150):
                if await pg.evaluate("!busy()"): break
                await pg.wait_for_timeout(100)
        async def prep(biome, opts):
            await pg.evaluate(f"(()=>{{ S.biome='{biome}'; S.biomeIdx=2; S.room=2; S.biomeFor=null; S.sinceElite=0; heroList().forEach(h=>{{h.dead=false; h.hp=h.maxHp; h.gold=400;}}); S.eventsSeen=[...EVENT_TYPES, ...Object.values(BIOME_EVENTS).flat()].filter(x=>x!=='manor'); S.phase='map'; S.mapOpts={json.dumps(opts)}; S.post={{}}; S.enemies.forEach(e=>e.dead=true); hideAllScreens(); }})()")
        async def run(scen):
            if scen == 'haunt':
                await prep('night', ['event'])
                await pg.evaluate("dispatch({t:'room', type:'event'})"); await pg.wait_for_timeout(2500); await idle()
                await pg.evaluate("S.event.doors=['candle','candle']; MANOR_HINTS.candle.out=['haunt']; ev2Show()"); await pg.wait_for_timeout(1200)
                xy = await pg.evaluate("""(()=>{const b=document.querySelector('#roomScreen [data-v="door0"]'); const r=b.getBoundingClientRect(); return [r.x+r.width/2,r.y+r.height/2];})()""")
            else:
                await prep('night' if scen != 'boss' else 'night', [scen]); await pg.wait_for_timeout(800)
            if PROF: await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', {'interval': 200}); await cdp.send('Profiler.start')
            m0 = await met()
            if os.environ.get('TRACE'): await b.start_tracing(page=pg, path=f'/tmp/fs/{TAG}_{scen}_{NH}.trace.json', categories=['devtools.timeline','disabled-by-default-devtools.timeline','v8.execute','blink','cc','gpu'])
            if scen == 'haunt':
                await pg.evaluate("__P.start()"); await pg.mouse.click(xy[0], xy[1])
            else:
                await pg.evaluate(f"__P.start(); dispatch({{t:'room', type:'{scen}'}})")
            for i in range(200):
                await pg.wait_for_timeout(100)
                if await pg.evaluate("__P.ready!=null"): break
            await pg.wait_for_timeout(300)
            m1 = await met()
            if os.environ.get('TRACE'): await b.stop_tracing()
            P = await pg.evaluate("(()=>{__P.on=false; return __P;})()")
            if PROF:
                prof = (await cdp.send('Profiler.stop'))['profile']; json.dump(prof, open(f'/tmp/fs/{TAG}_{scen}_{NH}.cpuprofile', 'w'))
            c = {k: (v[0], round(v[1])) for k, v in sorted(P['cnt'].items(), key=lambda kv: -kv[1][1])}
            lt = P['lt']
            print(f"{TAG} NH={NH} {scen}: fight@{P.get('fight')} ready={P.get('ready')}ms longtasks={len(lt)}/{sum(x[1] for x in lt)}ms max={max([x[1] for x in lt] or [0])} layouts={int(m1['LayoutCount']-m0['LayoutCount'])} styles={int(m1['RecalcStyleCount']-m0['RecalcStyleCount'])} script={round((m1['ScriptDuration']-m0['ScriptDuration'])*1000)}ms layoutT={round((m1['LayoutDuration']-m0['LayoutDuration'])*1000)}ms styleT={round((m1['RecalcStyleDuration']-m0['RecalcStyleDuration'])*1000)}ms nodes={int(m0['Nodes'])}->{int(m1['Nodes'])} taskT={round((m1['TaskDuration']-m0['TaskDuration'])*1000)}ms", flush=True)
            print('   calls(n,ms)', c, flush=True)
            print('   lt', lt[:20], flush=True)
            print('   added svg', P['addSvg'], 'smil', P['addSmil'], sorted(P['where'].items(), key=lambda x:-x[1])[:12], 'smilNow', await pg.evaluate("document.querySelectorAll('animate,animateTransform').length"), flush=True)
            # Kampf beenden fuer naechstes Szenario
            await pg.evaluate("S.enemies.forEach(e=>{e.dead=true; e.hp=0;})"); await idle()
        for s in SCENS: await run(s)
        h = await pg.evaluate("stateHash()")
        print(TAG, 'ERRS', errs[:3], 'hash', h)
        await b.close()
asyncio.run(main())
