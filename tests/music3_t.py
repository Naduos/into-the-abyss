# Musik v3 im echten Spiel: Titel, je Biom explore/fight/boss/boss3/camp, Pegel (AnalyserNode am Ausgang), Speicher (Samples), JS-Fehler.
# usage: GAME=/tmp/m3i/g.html python3 tests/music3_t.py [biom,biom,...] [mitschnitt.webm]   (Mitschnitt: Wald explore -> Kampf)
import asyncio, os, sys, json
sys.path.insert(0, '/home/claude/dev/tests')
from ach_lib import JS
from playwright.async_api import async_playwright
GAME = os.environ.get('GAME', '/tmp/m3i/g.html')
BIOMES = (sys.argv[1] if len(sys.argv) > 1 else 'forest,night,mountain,desert,citadel').split(',')
REC = sys.argv[2] if len(sys.argv) > 2 else None
TAP = """(() => {   // alles, was an ctx.destination geht: Pegelmessung + Mitschnitt
  const c0 = AudioNode.prototype.connect;
  AudioNode.prototype.connect = function(d, ...r){ const ctx = this.context;
    if(d === ctx.destination && !ctx.__an){ ctx.__an = ctx.createAnalyser(); ctx.__an.fftSize = 2048; ctx.__rec = ctx.createMediaStreamDestination(); window.__lv = {pk: 0, clip: 0, n: 0, sq: 0};
      const buf = new Float32Array(2048); setInterval(() => { ctx.__an.getFloatTimeDomainData(buf); let p = 0, q = 0; for(const v of buf){ const a = Math.abs(v); if(a > p) p = a; q += v * v; } const L = window.__lv; L.pk = Math.max(L.pk, p); L.sq += q / 2048; L.n++; if(p >= 0.99) L.clip++; }, 40); }
    if(d === ctx.destination){ c0.call(this, ctx.__an); c0.call(this, ctx.__rec); }
    return c0.call(this, d, ...r); };
})();"""
STATE = "(()=>{ const D = m3.dir, A = AUDIO.state; return {want: A.want, cur: D && D.cur && D.cur.name, old: D ? D.old.map(o => o.name) : [], area: mus2Area(), bankMB: +(M3.bankBytes()/1e6).toFixed(1), insts: Object.keys(M3.bankInfo()).length, ctx: A.ctx && A.ctx.state}; })()"
async def main():
  bad = []; log = []; errs = []
  async with async_playwright() as p:
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
    pg = await b.new_page(viewport={'width':1280, 'height':720})
    pg.on('pageerror', lambda e: errs.append(str(e)[:300])); pg.on('console', lambda m: (m.type == 'error' and 'ERR_FAILED' not in m.text or 'music3' in m.text or 'M3' in m.text) and errs.append('C:' + m.text[:400]))
    await pg.add_init_script(TAP); await pg.route('**/unpkg.com/**', lambda r: r.abort())
    await pg.goto('file://' + GAME); await pg.wait_for_timeout(1200)
    await pg.add_script_tag(path='/home/claude/dev/tools/sim_bot.js'); await pg.evaluate(JS)
    cdp = await pg.context.new_cdp_session(pg); await cdp.send('Performance.enable')
    async def lvl(reset=True):
      r = await pg.evaluate("(()=>{ const L = window.__lv; const o = {pk: +(20*Math.log10(Math.max(L.pk,1e-6))).toFixed(1), clip: L.clip, rmsDb: +(10*Math.log10(Math.max(L.sq/Math.max(L.n,1),1e-9))).toFixed(1)}; if(%s) window.__lv = {pk:0, clip:0, n:0, sq:0}; return o; })()" % ('true' if reset else 'false'))
      return r
    async def cpu(sec):
      m0 = {x['name']: x['value'] for x in (await cdp.send('Performance.getMetrics'))['metrics']}; await pg.wait_for_timeout(int(sec*1000))
      m1 = {x['name']: x['value'] for x in (await cdp.send('Performance.getMetrics'))['metrics']}; return round((m1['TaskDuration'] - m0['TaskDuration']) / sec * 100, 1)
    async def want(tag, song, wait=4500, tries=6):
      for i in range(tries):
        await pg.wait_for_timeout(wait if i == 0 else 2500)
        st = await pg.evaluate(STATE)
        if st['cur'] == song and st['want'] == song: break
      L = await lvl(); ok = st['cur'] == song and st['want'] == song and st['ctx'] == 'running' and L['clip'] == 0 and L['pk'] > -80
      log.append('%-24s %s %s %s' % (tag, 'OK ' if ok else 'FEHLER', json.dumps(st), json.dumps(L)))
      if not ok:
        bad.append(tag); log.append('  Diagnose: ' + json.dumps(await pg.evaluate('window.__log.slice(-12)'))[:900])
      return st
    await pg.mouse.click(5, 5)
    await want('title', 'title', 6000)
    log.append('Titel Speicher %s MB' % (await pg.evaluate(STATE))['bankMB'])
    await pg.evaluate("tipsSet('tutAsked', true)")
    await pg.evaluate("TT.boot(['knight','mage'])"); await pg.wait_for_timeout(800)
    await pg.evaluate("(()=>{ window.__log=[]; const p0=M3.prepare; M3.prepare = async function(n,...r){ const t=performance.now(); window.__log.push(['prep>',Math.round(t),n.join(',')]); try { return await p0.call(M3,n,...r); } finally { window.__log.push(['prep<',Math.round(performance.now()-t)]); } }; })()")
    for bi, B in enumerate(BIOMES):
      await pg.evaluate("(()=>{ S.biome = '%s'; S.room = 3; S.phase = 'map'; S.post = {}; setBiomeBg('%s'); AUDIO.music('%s'); })()" % (B, B, B))
      await want(B + ' explore', B + '_explore', 6000)
      if REC and bi == 0:
        await pg.evaluate("(()=>{ const ctx = AUDIO.state.ctx; const r = new MediaRecorder(ctx.__rec.stream, {mimeType:'audio/webm;codecs=opus', audioBitsPerSecond:192000}); window.__chunks = []; r.ondataavailable = e => window.__chunks.push(e.data); r.start(500); window.__r = r; })()")
        await pg.wait_for_timeout(11000)
      log.append('%s main-thread %% (explore, 6s) %s' % (B, await cpu(6)))
      await pg.evaluate("TT.fight('normal', {biome:'%s', room:4})" % B)
      await want(B + ' fight', B + '_fight', 3500)
      if REC and bi == 0:
        await pg.wait_for_timeout(12000); await pg.evaluate("window.__r.stop()"); await pg.wait_for_timeout(800)
        import base64
        b64 = await pg.evaluate("(async()=>{ const bl = new Blob(window.__chunks, {type:'audio/webm'}); const u = new Uint8Array(await bl.arrayBuffer()); let s=''; for(let i=0;i<u.length;i+=8192) s += String.fromCharCode.apply(null, u.subarray(i,i+8192)); return btoa(s); })()")
        open(REC, 'wb').write(base64.b64decode(b64))
      await pg.evaluate("TT.fight('boss', {biome:'%s', room:8})" % B)
      await want(B + ' boss', B + '_boss', 3500)
      await pg.evaluate("(()=>{ S.enemies.forEach(e => { e.phase = 3; }); })()")
      await want(B + ' boss phase 3', B + '_boss3', 3500)
      log.append('%s main-thread %% (boss3, 6s) %s' % (B, await cpu(6)))
      await pg.evaluate("(()=>{ S.phase = 'map'; S.enemies = []; S.post = {}; enterRoomCamp(); })()")
      await want(B + ' camp', B + '_camp', 4500)
      await pg.wait_for_timeout(9000)    # Aufräumen abwarten (alte Biome freigeben)
      st = await pg.evaluate(STATE); log.append('%s Speicher nach Aufräumen: %s MB, %s Instrumente' % (B, st['bankMB'], st['insts']))
    await pg.evaluate("S.runActive = false; AUDIO.music('title')")
    await want('zurueck zum Titel', 'title', 4500)
    # Stummschalten / Regler wirken
    await pg.evaluate("OPT.music = 0; AUDIO.volumes()"); await pg.wait_for_timeout(1200); await lvl(); await pg.wait_for_timeout(1500); L = await lvl()
    log.append('Musik 0 %%: Pegel %s (Titelmusik stumm, Rest Stille)' % json.dumps(L)); 
    if L['pk'] > -60: bad.append('stumm')
    await pg.evaluate("OPT.music = 60; AUDIO.volumes()")
    log.append('JS-Fehler: ' + json.dumps([e for e in errs if 'without own art' not in e][:8]))
    if [e for e in errs if 'without own art' not in e]: bad.append('js-fehler')
    await b.close()
  print('\n'.join(log)); print('FEHLER:', bad if bad else 'keine'); sys.exit(1 if bad else 0)
asyncio.run(main())
