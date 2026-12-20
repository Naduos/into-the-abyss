"""Ruckel-Messung mit 4 Helden (Normalkampf, alle Biom-Bosse, Ommathra-Finale).
usage: GAME=/tmp/x/g.html python3 tests/perf4h.py [--cpu 4] [--plays 6] [--prof out.json] [--out res.json] [szenario ...]
  Szenarien: forest forest_boss night_boss mountain_boss desert_boss citadel_boss ommathra ommathra2 (Standard: alle)
  ommathra = Finale Phase 1, ommathra2 = Echo-Phase (Spiegel der 4 Helden).
Je Kartenspiel (dispatch play bis !busy + 300 ms) und fuer die Gegnerphase:
  - Hauptthread-CPU aus dem Chrome-Trace (Thread-Zeit, kaum abhaengig von der Rechnerlast): cpu, Layout, Stil, Paint, laengste Aufgabe
  - Zaehler: renderHand, makeCard, stats-Berechnungen (Aufrufe minus Treffer im Zwischenspeicher PF_ST_HIT), soulHud, updateUnit,
    fitEnemySide, getBoundingClientRect, Layout-/Stil-Laeufe (CDP Performance.getMetrics)
  - Bildzeiten (rAF) nur bei unbelastetem Rechner aussagekraeftig.
CPU-Drosselung per CDP (Emulation.setCPUThrottlingRate)."""
import asyncio, json, os, sys, statistics as st
from playwright.async_api import async_playwright
GAME = os.environ.get('GAME', '/home/claude/src/game.html')
A = sys.argv[1:]
def opt(n, d):
    if n in A: i = A.index(n); v = A[i + 1]; del A[i:i + 2]; return v
    return d
CPU = float(opt('--cpu', '4')); PLAYS = int(opt('--plays', '6')); PROF = opt('--prof', ''); OUT = opt('--out', '')
SC = A or ['forest', 'forest_boss', 'night_boss', 'mountain_boss', 'desert_boss', 'citadel_boss', 'ommathra', 'ommathra2']
SPECS = {'knight': 'templar', 'singer': 'melody', 'eldritch': 'dreamweaver', 'brawler': 'knockout'}
BOSS = {'forest': 'morrgan', 'night': 'malgrath', 'mountain': 'vaelor', 'desert': 'khepri', 'citadel': 'gearheart'}
INSTR = """(()=>{ if(window.__pf) return; const P = window.__pf = {fr:[], c:{}};
  const loop = t => { P.fr.push(t); requestAnimationFrame(loop); }; requestAnimationFrame(loop);
  const g = Element.prototype.getBoundingClientRect; Element.prototype.getBoundingClientRect = function(){ P.c.gbcr = (P.c.gbcr || 0) + 1; return g.apply(this, arguments); };
  P.wrap = () => { for(const k of ['renderHand', 'soulHud', 'makeCard', 'fitEnemySide', 'refreshUI', 'updateUnit', 'stats']) try { const f = eval(k); if(f.__pfw) continue; const w = function(){ P.c[k] = (P.c[k] || 0) + 1; return f.apply(this, arguments); }; w.__pfw = 1; eval(k + ' = w'); } catch(e){} };
})()"""
PICK = """(()=>{ const h = heroList().find(x => !x.dead && !x.turnDone); if(!h) return null; const al = alive(); const e = al.find(x => !x.untargetable) || al[0];
  const c = h.hand.find(c => { const s = stats(c); return s.cost <= h.energy && !CARDS[c.key].unplayable && !(s.dmg && !e) && !(typeof lacksSanity==='function' && lacksSanity(h, s)); });
  if(!c) return {end:h.id}; return {t:'play', h:h.id, card:c.id, target:stats(c).dmg ? e.id : h.id, key:c.key}; })()"""
MK = ['LayoutCount', 'RecalcStyleCount']
async def wait_hero(pg, n=600):
    for k in range(n):
        if await pg.evaluate("S.phase==='hero' && !busy()"): return True
        await pg.wait_for_timeout(150)
    return False
async def idle(pg, n=1200):
    for k in range(n):
        if await pg.evaluate("!busy()"): return True
        await pg.wait_for_timeout(50)
    return False
def frames(fr):
    d = [b - a for a, b in zip(fr, fr[1:])]
    if not d: return {'fr_mean': 0, 'fr_max': 0}
    return {'fr_mean': round(st.mean(d), 1), 'fr_max': round(max(d))}
def trace_sum(raw):
    ev = json.loads(raw)['traceEvents']
    main = {(e['pid'], e['tid']) for e in ev if e.get('ph') == 'M' and e.get('name') == 'thread_name' and e['args'].get('name') == 'CrRendererMain'}
    o = {'cpu': 0, 'layout': 0, 'style': 0, 'paint': 0, 'longest': 0, 'tasks50': 0}
    for e in ev:
        if (e.get('pid'), e.get('tid')) not in main or e.get('ph') != 'X': continue
        td = e.get('tdur', e.get('dur', 0)) / 1000; n = e.get('name')
        if n in ('RunTask', 'ThreadControllerImpl::RunTask'):
            o['cpu'] += td; o['longest'] = max(o['longest'], td); o['tasks50'] += td > 50
        elif n == 'Layout': o['layout'] += td
        elif n in ('UpdateLayoutTree', 'RecalculateStyles'): o['style'] += td
        elif n in ('Paint', 'PrePaint', 'Layerize', 'UpdateLayer'): o['paint'] += td
    return {k: round(v, 1) for k, v in o.items()}
TCATS = ['devtools.timeline', 'disabled-by-default-devtools.timeline', 'toplevel', '__metadata']
async def boot(p, sc):
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    pg = await b.new_page(viewport={'width': 1280, 'height': 720}); errs = []; pg.set_default_timeout(300000)
    pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
    pg.on('console', lambda m: errs.append('C:' + m.text[:300]) if m.type == 'error' and 'ERR_FAILED' not in m.text else None)
    await pg.add_init_script("localStorage.setItem('abyssFin','1')")
    await pg.route('**/unpkg.com/**', lambda r: r.abort()); await pg.goto('file://' + GAME); await pg.wait_for_timeout(1500)
    party = list(SPECS)
    await pg.evaluate("dispatch({t:'start', seed:7, roles:Object.fromEntries(%s.map(i=>[i,'host'])), party:%s, specs:%s, mode:'solo'})" % (json.dumps(party), json.dumps(party), json.dumps(SPECS)))
    await pg.wait_for_timeout(1500)
    await pg.evaluate("heroList().forEach(h=>{ h.maxHp=400; h.hp=h.maxHp; })")
    if sc == 'forest':
        await pg.evaluate("(async()=>{ S.biome='forest'; S.room=2; await startFight('normal'); })()")
    elif sc.endswith('_boss'):
        bi = sc[:-5]
        if bi == 'citadel':
            await pg.evaluate("(async()=>{ S.fight=30; S.room=30; S.biome='citadel'; S.biomeIdx=2; await startFight('boss'); })()")
        else:
            await pg.evaluate("(async()=>{ S.biome='%s'; BIOMES[S.biome].boss='%s'; S.biomeIdx=0; S.room=8; await startFight('boss'); })()" % (bi, BOSS[bi]))
    else:   # Ommathra-Finale direkt starten (wie tests/p7c_echo_t.py)
        await pg.evaluate("(async()=>{ S.fight=39; S.room=40; S.biome='citadel'; S.biomeIdx=3; S.fin={st:'boss',ready:{}}; await startFight('boss'); })()")
    await pg.wait_for_timeout(3000); await wait_hero(pg)
    if sc == 'ommathra2':
        await pg.evaluate("(async()=>{ const e=S.enemies.find(x=>x.key==='b_ommathra'); S.actor=S.heroes[S.party[0]]; for(let i=0;i<3&&e.phase===1;i++){ dealDamage(e, Math.round(e.maxHp*.3)); await checkBossPhase(e); } S.actor=null; })()")
        await pg.wait_for_timeout(5000); await wait_hero(pg)
    await pg.evaluate("document.querySelectorAll('.gxboss,.banner').forEach(x=>x.remove())")
    return b, pg, errs
async def run(p, sc):
    b, pg, errs = await boot(p, sc)
    info = await pg.evaluate("({phase:S.phase, enemies:S.enemies.map(e=>e.key+(e.phase?':p'+e.phase:'')), n:S.enemies.length, echoes:typeof OMECHO!=='undefined'?OMECHO.echoes().length:0})")
    cdp = await pg.context.new_cdp_session(pg)
    await pg.evaluate(INSTR); await pg.evaluate("__pf.wrap()")
    await cdp.send('Emulation.setCPUThrottlingRate', {'rate': CPU}); await cdp.send('Performance.enable')
    async def met():
        m = {x['name']: x['value'] for x in (await cdp.send('Performance.getMetrics'))['metrics']}
        return {k: m.get(k, 0) for k in MK}
    if PROF: await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', {'interval': 200}); await cdp.send('Profiler.start')
    await pg.wait_for_timeout(1000)
    plays = []; enemy = None
    async def measure(fn):
        await pg.evaluate("__pf.fr=[]; __pf.c={}; __pf.h0=window.PF_ST_HIT|0"); m0 = await met()
        await b.start_tracing(page=pg, categories=TCATS)
        await fn()
        raw = await b.stop_tracing()
        m1 = await met()
        c = await pg.evaluate("Object.assign({}, __pf.c, {stats:(__pf.c.stats||0)-((window.PF_ST_HIT|0)-__pf.h0)})")
        r = dict(trace_sum(raw), **frames(await pg.evaluate("__pf.fr")), **c)
        r.update({k: m1[k] - m0[k] for k in MK}); return r
    for i in range(PLAYS + 10):
        if len(plays) >= PLAYS: break
        if await pg.evaluate("S.phase") != 'hero': await wait_hero(pg)
        a = await pg.evaluate(PICK)
        if not a: break
        if 'end' in a:
            last = await pg.evaluate("heroList().filter(h=>!h.dead&&!h.turnDone).length<=1")
            async def end():
                await pg.evaluate("dispatch({t:'end', h:'%s'})" % a['end'])
                if last: await pg.wait_for_timeout(300); await wait_hero(pg); await pg.wait_for_timeout(300)
            if last and enemy is None: enemy = await measure(end); await pg.evaluate("heroList().forEach(h=>{ h.hp=h.maxHp; })")
            else: await end()
            continue
        key = a.pop('key')
        async def play():
            await pg.evaluate("a=>dispatch(a)", a); await pg.wait_for_timeout(100); await idle(pg); await pg.wait_for_timeout(300)
        r = await measure(play); r['key'] = key; plays.append(r)
        if await pg.evaluate("S.phase") in ('post', 'won', 'lost', 'map'): break
    if enemy is None and await pg.evaluate("S.phase==='hero'"):
        async def endall():
            await pg.evaluate("(()=>{ for(const h of heroList()) if(!h.dead && !h.turnDone) dispatch({t:'end', h:h.id}); })()")
            await pg.wait_for_timeout(300); await wait_hero(pg); await pg.wait_for_timeout(300)
        enemy = await measure(endall)
    prof = None
    if PROF: prof = (await cdp.send('Profiler.stop'))['profile']
    await b.close()
    keys = sorted({k for x in plays for k in x if k != 'key'})
    avg = {k: round(st.mean([x.get(k, 0) for x in plays]), 1) for k in keys} if plays else {}
    res = {'sc': sc, 'info': info, 'plays': len(plays), 'avg': avg, 'max_longest': max([x['longest'] for x in plays] or [0]), 'enemy': enemy or {}, 'errs': errs[:5], 'detail': plays}
    return res, prof
def summarize_prof(profs, path):
    tot = {}; inc = {}
    for pr in profs:
        nodes = {n['id']: n for n in pr['nodes']}; par = {}
        for n in pr['nodes']:
            for c in n.get('children', []): par[c] = n['id']
        key = lambda nid: (lambda cf: f"{cf['functionName'] or '(anon)'}:{cf['lineNumber'] + 1}")(nodes[nid]['callFrame'])
        cnt = {}
        for s_ in pr['samples']: cnt[s_] = cnt.get(s_, 0) + 1
        dt = (pr['endTime'] - pr['startTime']) / max(1, len(pr['samples'])) / 1000
        for nid, c in cnt.items():
            tot[key(nid)] = tot.get(key(nid), 0) + c * dt
            seen = set(); x = nid
            while x is not None:
                k = key(x)
                if k not in seen: seen.add(k); inc[k] = inc.get(k, 0) + c * dt
                x = par.get(x)
    top = sorted(tot.items(), key=lambda x: -x[1])[:60]; topi = sorted(inc.items(), key=lambda x: -x[1])[:600]
    json.dump({'self': top, 'incl': topi}, open(path, 'w'), indent=0)
    json.dump(profs, open(path + '.raw', 'w'))
async def main():
    out = []; profs = []
    async with async_playwright() as p:
        for sc in SC:
            try:
                r, pr = await run(p, sc)
            except Exception as e:
                print(sc, 'FEHLER', str(e)[:300], flush=True); continue
            out.append(r)
            if pr: profs.append(pr)
            a, e = r['avg'], r['enemy']
            print(f"{sc:13s} gegner={r['info']['n']} echos={r['info']['echoes']} spiele={r['plays']} | je Karte: cpu={a.get('cpu')}ms layout={a.get('layout')} stil={a.get('style')} paint={a.get('paint')} laengste={a.get('longest')}ms (max {r['max_longest']}) "
                  f"renderHand={a.get('renderHand')} makeCard={a.get('makeCard')} stats={a.get('stats')} soulHud={a.get('soulHud')} updateUnit={a.get('updateUnit')} gbcr={a.get('gbcr')} layouts={a.get('LayoutCount')} stil#={a.get('RecalcStyleCount')} | "
                  f"Gegnerphase: cpu={e.get('cpu')} laengste={e.get('longest')} layouts={e.get('LayoutCount')} gbcr={e.get('gbcr')} | errs={len(r['errs'])}", flush=True)
            if r['errs']: print('  ERR', r['errs'][:2], flush=True)
    if OUT: json.dump(out, open(OUT, 'w'), indent=1)
    if PROF and profs: summarize_prof(profs, PROF)
asyncio.run(main())
