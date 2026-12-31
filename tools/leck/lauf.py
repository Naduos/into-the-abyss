#!/usr/bin/env python3
# Speicherleck-Messung: Bot spielt echte Raeume (mit Zeichnen), nach jedem Raum Muellabfuhr + Zaehlung, am Ende Heap-Abbild.
# Aufruf: python3 tools/leck/lauf.py <html> <ausgabe-praefix> [raeume=12] [klassen=knight,mage] [seed=11] [sek=420]
# Schreibt <praefix>.json (Zeitreihe) und <praefix>.heapsnapshot (auswerten mit tools/leck/heap.js). Sendet nichts ins Netz.
import asyncio, json, os, sys, time
from playwright.async_api import async_playwright
A = sys.argv[1:]; HTML, OUT = A[0], A[1]; N = int(A[2]) if len(A) > 2 else 12
PARTY = (A[3] if len(A) > 3 else '').split(',') if len(A) > 3 and A[3] else None
SEED = int(A[4]) if len(A) > 4 else 11; SEK = int(A[5]) if len(A) > 5 else 420
JS = r"""
window.LK = { stop:0, err:0,
  async run(party, seed){
    party = party || Object.keys(HEROES).slice(0, 4);
    const specs = Object.fromEntries(party.map(i => [i, SPECS[i][0].id]));
    if(!this.weiter) dispatch({t:'start', seed, roles:Object.fromEntries(party.map(i => [i, 'host'])), party, specs, mode:'solo', difficulty:'normal', diffMods:[], dm:1});
    OPT.speed = 8; let key = '', same = 0;
    while(!this.stop){
      await new Promise(r => setTimeout(r, 45)); if(this.pause) continue;
      if(S.phase === 'lost' || !S.runActive && S.phase === 'won') break;   /* 'won' kommt auch kurz nach jedem Kampf */
      if(S.phase === 'hero') for(const h of heroList()) if(!h.dead) h.hp = h.maxHp;
      if(S.phase === 'hero' && S.round >= 3) for(const e of S.enemies) if(!e.dead && e.hp > 6) e.hp = Math.max(1, Math.round(e.hp * .6));
      const k = S.phase + S.room + ':' + S.round + ':' + (S.enemies || []).reduce((a, e) => a + e.hp, 0) + heroList().reduce((a, h) => a + h.hand.length, 0);
      same = k === key ? same + 1 : 0; key = k;
      if(same > 500){ this.fest = (this.fest || []).concat(k + (S.event ? S.event.type : '')); same = 0; try { S.phase = 'map'; S.event = null; endRoom && endRoom(); } catch(e){} }
      if(window.FRISCH && FRISCH.laeuft || busy() || qRunning || Q.length) continue;
      if(this.wart && /^(map|post)$/.test(S.phase) && this.gew !== S.phase + S.room){ this.gew = S.phase + S.room; await new Promise(r => setTimeout(r, this.wart)); continue; }   /* Denkpause auf Wegwahl und Belohnung wie ein Spieler */
      try { botDigest(); const a = botStep(0); if(a) botApply(a); } catch(e){ this.err++; this.last = String(e); }
    } } };
"""
def ahn(d):   # alle Vorfahren
  o = []
  while d and d != '0':
    try: d = open(f'/proc/{d}/stat').read().rsplit(')', 1)[1].split()[1]
    except Exception: break
    o.append(d)
  return o
def rss():
  m, me = 0, str(os.getpid())
  for d in os.listdir('/proc'):
    if d.isdigit():
      try:
        if '--type=renderer' in open(f'/proc/{d}/cmdline').read() and me in ahn(d): m = max(m, int([l for l in open(f'/proc/{d}/status') if l.startswith('VmRSS')][0].split()[1]) // 1024)
      except Exception: pass
  return m
async def aufteilung(b):   # Chrome-Speicherabzug: MB je Bereich im Spielprozess
  c = await b.new_browser_cdp_session(); D = []; fertig = asyncio.Event()
  c.on('Tracing.dataCollected', lambda e: D.extend(e['value'])); c.on('Tracing.tracingComplete', lambda e: fertig.set())
  await c.send('Tracing.start', {'transferMode':'ReportEvents', 'traceConfig':{'includedCategories':['disabled-by-default-memory-infra'], 'excludedCategories':['*'], 'memoryDumpConfig':{'triggers':[]}}})
  await c.send('Tracing.requestMemoryDump', {'deterministic':False, 'levelOfDetail':'detailed'}); await c.send('Tracing.end'); await asyncio.wait_for(fertig.wait(), 60)
  best = {}
  for e in D:
    al = e.get('args', {}).get('dumps', {}).get('allocators') if e.get('ph') == 'v' else None
    if not al: continue
    o = {}
    for k, v in al.items():
      a = v.get('attrs', {}); z = a.get('size') or a.get('effective_size')
      if z and k.count('/') <= 2 and not k.startswith('global/'): 
        q = '/'.join(x for x in k.split('/') if not x.startswith('0x')); o[q] = o.get(q, 0) + int(z['value'], 16) / 1e6
    if o.get('blink_gc', 0) + o.get('v8', 0) > best.get('blink_gc', 0) + best.get('v8', 0): best = o
  return {k:round(v, 1) for k, v in sorted(best.items(), key=lambda x: -x[1])[:28] if v > 1}
async def main():
  async with async_playwright() as p:
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--host-resolver-rules=MAP * ~NOTFOUND', '--js-flags=--expose-gc', '--autoplay-policy=no-user-gesture-required'])
    pg = await (await b.new_context(viewport={'width':1280, 'height':720})).new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:160]))
    await pg.goto('file://' + HTML); await pg.wait_for_timeout(2500)
    await pg.add_script_tag(path='/home/claude/dev/tools/sim_bot.js'); await pg.evaluate(JS); await pg.mouse.click(5, 5)
    c = await pg.context.new_cdp_session(pg); await c.send('HeapProfiler.enable')
    async def mess():
      await pg.evaluate("LK.pause = 1"); await pg.wait_for_timeout(1200)
      for _ in range(2): await c.send('HeapProfiler.collectGarbage')
      d = await c.send('Memory.getDOMCounters'); h = await c.send('Runtime.getHeapUsage')
      r = await pg.evaluate("({room:S.room||0, ph:S.phase, live:document.getElementsByTagName('*').length, fest:LK.fest, err:LK.err, last:LK.last})")
      await pg.evaluate("LK.pause = 0"); return {**r, 'nodes':d['nodes'], 'lis':d['jsEventListeners'], 'mb':round(h['usedSize'] / 1e6, 1), 'rss':rss()}
    R = [await mess()]; print(R[-1], flush=True); T0 = await aufteilung(b)
    await pg.evaluate(f"void LK.run({json.dumps(PARTY)}, {SEED})"); t0 = time.time(); last = 0
    while time.time() - t0 < SEK:
      await pg.wait_for_timeout(250); s = await pg.evaluate("[S.room||0, S.phase]")
      if s[0] > last and s[1] == 'hero': last = s[0]; R.append(await mess()); R[-1]['t'] = round(time.time() - t0); print(R[-1], flush=True)
      if s[0] >= N or s[1] == 'lost': break
    R.append(await mess()); print('ENDE', R[-1], 'Fehler', errs[:4]); T1 = await aufteilung(b); print('AUFTEILUNG vorher', T0); print('AUFTEILUNG nachher', T1); json.dump({'reihe':R, 'fehler':errs, 'vor':T0, 'nach':T1}, open(OUT + '.json', 'w'))
    if len(A) > 6: await b.close(); return   # 7. Wert: ohne Heap-Abbild
    await pg.evaluate("LK.pause = 1"); await pg.wait_for_timeout(1500)
    f = open(OUT + '.heapsnapshot', 'w'); c.on('HeapProfiler.addHeapSnapshotChunk', lambda e: f.write(e['chunk']))
    await c.send('HeapProfiler.takeHeapSnapshot', {'reportProgress':False}); f.close(); await b.close()
asyncio.run(main())
