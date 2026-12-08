# Achievements: Speichern/Laden, Belohnungs-Abgleich (idempotent), Robustheit (50 Kaempfe per Bot: DOM-Knoten, Listener, Heap, Zeit pro Aktion; Achievements an/aus).
# Aufruf: GAME=/tmp/ach/g.html python3 tests/ach_robust_t.py save|perf [on|off]   (Ergebnis /tmp/ach/robust_*.json)
import asyncio, sys, json, time
sys.path.insert(0, '/home/claude/dev/tests')
from ach_lib import *
MODE = sys.argv[1] if len(sys.argv) > 1 else 'save'; SW = sys.argv[2] if len(sys.argv) > 2 else 'on'

async def save_test():
    p, b, pg, errs = await launch(); out = {}
    await pg.evaluate("TT.newRun(['knight'])")
    await pg.evaluate("(async()=>{ await TT.killAll(); achCollect('gen_allelites', 'thornwood'); achCollect('gen_allelites', 'lichking'); achProgress('gen_10runs', 3); achUnlock('gen_solo'); achFlush(); })()")
    before = await pg.evaluate("JSON.stringify({g:Object.keys(achLoad().got).sort(), p:achLoad().prog, s:achLoad().sets})")
    await pg.reload(); await pg.wait_for_timeout(1500)
    after = await pg.evaluate("JSON.stringify({g:Object.keys(achLoad().got).sort(), p:achLoad().prog, s:achLoad().sets})")
    out['persist'] = before == after; print('Speichern/Laden gleich:', out['persist'], after[:160])
    # beschaedigter Speicher, alte Version, fehlende Felder
    for name, raw in [('kaputtes JSON', '{bad'), ('Version 0 ohne Felder', '{"v":0,"got":{"gen_solo":1}}'), ('Felder falsch', '{"v":1,"got":[],"prog":5,"sets":null}')]:
        await pg.evaluate("(raw) => { localStorage.setItem('abyssAch', raw); }", raw); await pg.reload(); await pg.wait_for_timeout(1200)
        r = await pg.evaluate("(()=>{ const d = achLoad(); return {ok: typeof d.got === 'object' && !Array.isArray(d.got) && typeof d.prog === 'object' && typeof d.sets === 'object' && typeof d.rw === 'object', solo: !!d.got.gen_solo, tot: achTotals().all}; })()")
        out[name] = r; print(name, r)
    # Belohnungs-Abgleich: nie doppelt, auch rueckwirkend
    r = await pg.evaluate("""(()=>{ const n0 = ACH_DEFS.length; let granted = 0; const _g = achGrantReward; achGrantReward = d => { granted++; };
      localStorage.removeItem('abyssAch'); ACH.d = null; achUnlock('gen_solo'); achUnlock('gen_runwin');
      const d = achDef('gen_solo'); d.reward = 'Test reward'; achSyncRewards(); achSyncRewards(); achSyncRewards(); const a = granted;
      achDef('gen_runwin').reward = 'Another'; achSyncRewards(); achSyncRewards(); const b = granted;
      delete d.reward; delete achDef('gen_runwin').reward; achGrantReward = _g; return {a, b, rw: JSON.stringify(achLoad().rw)}; })()""")
    out['rewards'] = r; print('Belohnungs-Abgleich (erwartet a=1, b=2):', r)
    print('page errors', errs); json.dump(out, open('/tmp/ach/robust_save.json', 'w'), indent=1)
    await b.close(); await p.stop()

async def perf_test():
    p, b, pg, errs = await launch(); cdp = await pg.context.new_cdp_session(pg); await cdp.send('Performance.enable')
    async def metrics():
        await cdp.send('HeapProfiler.collectGarbage')
        m = {x['name']: x['value'] for x in (await cdp.send('Performance.getMetrics'))['metrics']}
        return {'nodes':m['Nodes'], 'listeners':m['JSEventListeners'], 'heapMB':round(m['JSHeapUsedSize'] / 1e6, 1)}
    if SW == 'off': await pg.evaluate("window.SIM_LITE = true")
    await pg.evaluate("TT.boot(['knight','mage','assassin'], {diff:'easy'})"); await pg.evaluate("TT.idle()")
    await pg.evaluate("window.__fights = 0; const _v = victory; victory = function(){ __fights++; return _v.apply(this, arguments); };")
    RUN = """(async()=>{ const t = []; const end = performance.now() + 60000;
      while(performance.now() < end && S.phase !== 'lost' && S.phase !== 'won'){ if(S.phase === 'hero') for(const h of heroList()){ if(!h.dead && h.hp < h.maxHp * .6) h.hp = h.maxHp; } if(S.phase === 'map' && !busy() && t.length > 3) break; const a = botStep(0); if(!a){ await sleep(40); continue; } const s = performance.now(); botApply(a); await TT.idle(300); t.push(performance.now() - s); }
      return {fights:__fights, t:t, phase:S.phase}; })()"""
    allt = []; series = []; t0 = time.time(); last = -1
    for k in range(400):
        r = await pg.evaluate(RUN); allt += r['t']
        if r['phase'] in ('lost', 'won'): break
        if r['fights'] != last and r['phase'] == 'map':
            last = r['fights']; await pg.wait_for_timeout(1200)
            if r['fights'] % 5 == 0: series.append({'fights':r['fights'], **(await metrics())})
        if r['fights'] >= 50: break
    allt.sort(); n = len(allt); m1 = await metrics()
    res = {'mode':SW, 'fights':r['fights'], 'end_phase':r['phase'], 'actions':n, 'wall_s':round(time.time() - t0), 'mean_ms':round(sum(allt) / max(1, n), 1), 'p50_ms':round(allt[n // 2], 1) if n else 0, 'p95_ms':round(allt[int(n * .95)], 1) if n else 0, 'end':m1, 'series':series,
           'ach_state': await pg.evaluate("({q:ACH.q.length, toastBoxes:document.querySelectorAll('#achToasts').length, toasts:document.querySelectorAll('.ach-tst').length, got:Object.keys(achLoad().got).length})"), 'errors':errs[:3]}
    print(json.dumps(res)); json.dump(res, open(f'/tmp/ach/robust_perf_{SW}.json', 'w'), indent=1)
    await b.close(); await p.stop()
asyncio.run(save_test() if MODE == 'save' else perf_test())
