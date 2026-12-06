# Musik pro Spielbereich (06.12.): Bereichswechsel -> richtiges Lied, Überblendung, keine JS-Fehler; Mitschnitt Karte -> Kampf.
# usage: python3 tests/music2_t.py game.html [out.webm]
import asyncio, sys, json, base64
from playwright.async_api import async_playwright
GAME = sys.argv[1]; OUT = sys.argv[2] if len(sys.argv) > 2 else '/tmp/music2_ingame.webm'
PARTY = ['knight', 'mage']
TAP = """(() => {   // alles, was an ctx.destination geht, zusätzlich mitschneiden
  const c0 = AudioNode.prototype.connect;
  AudioNode.prototype.connect = function(d, ...r){ const ctx = this.context;
    if(d === ctx.destination && !ctx.__rec){ ctx.__rec = ctx.createMediaStreamDestination(); }
    if(d === ctx.destination) c0.call(this, ctx.__rec);
    return c0.call(this, d, ...r); };
})();"""
async def main():
  async with async_playwright() as p:
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
    pg = await b.new_page(viewport={'width':1280, 'height':720}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
    await pg.add_init_script(TAP)
    await pg.route('**/unpkg.com/**', lambda r: r.abort()); await pg.goto('file://' + GAME); await pg.wait_for_timeout(1200)
    await pg.mouse.click(5, 5); await pg.wait_for_timeout(500)
    await pg.add_script_tag(path='/home/claude/dev/tools/sim_bot.js')
    log = []
    async def want(tag, wait=1500):
      await pg.wait_for_timeout(wait)
      st = await pg.evaluate("(()=>{ const A = AUDIO.state; return {want:A.want, cur:A.cur && A.cur.name, old:(A.old||[]).map(o=>o.name), ctx:A.ctx && A.ctx.state, phase:S.phase, biome:S.biome, area:mus2Area()}; })()")
      log.append(tag + ' ' + json.dumps(st)); return st
    await want('title', 300)
    await pg.evaluate("OPT.speed=4; dispatch({t:'start', seed:7, roles:Object.fromEntries(%s.map(i=>[i,'host'])), party:%s, specs:Object.fromEntries(%s.map(i=>[i,SPECS[i][0].id])), mode:'solo'})" % (json.dumps(PARTY), json.dumps(PARTY), json.dumps(PARTY)))
    # bis zur Karte/Biom (Erkundung) laufen lassen
    for k in range(80):
      if await pg.evaluate("S.biome && ['map','biome','event','post'].includes(S.phase)"): break
      await pg.evaluate("(()=>{ const a = botStep(0); if(a) botApply(a); })()"); await pg.wait_for_timeout(120)
    await want('explore', 5000)
    # Mitschnitt starten, dann Kampf
    await pg.evaluate("""(()=>{ const ctx = AUDIO.state.ctx; const r = new MediaRecorder(ctx.__rec.stream, {mimeType:'audio/webm;codecs=opus', audioBitsPerSecond:192000});
      window.__chunks = []; r.ondataavailable = e => window.__chunks.push(e.data); r.start(500); window.__r = r; window.__t0 = performance.now(); })()""")
    await pg.wait_for_timeout(8000)
    await pg.evaluate("window.__tFight = (performance.now() - window.__t0) / 1000; startFight('normal')")
    await want('fight', 2500)
    await pg.wait_for_timeout(9000)
    await pg.evaluate("window.__r.stop()"); await pg.wait_for_timeout(800)
    b64 = await pg.evaluate("(async()=>{ const bl = new Blob(window.__chunks, {type:'audio/webm'}); const u = new Uint8Array(await bl.arrayBuffer()); let s=''; for(let i=0;i<u.length;i+=8192) s += String.fromCharCode.apply(null, u.subarray(i,i+8192)); return btoa(s); })()")
    open(OUT, 'wb').write(base64.b64decode(b64)); tf = await pg.evaluate("window.__tFight"); log.append('fight requested at %.2fs of recording' % tf)
    # Boss, Phase 3, Lagerfeuer, Elite
    await pg.evaluate("(async()=>{ S.biome='night'; S.room=8; await startFight('boss'); })()")
    await want('boss', 6000)
    await pg.evaluate("(async()=>{ const e = S.enemies.find(x=>BOSS_PHASES[x.key]) || S.enemies[0]; e.hp = Math.round(e.maxHp * 0.3); await checkBossPhase(e); window.__bp = [e.key, e.phase, !!BOSS_PHASES[e.key], S.enemies.map(x=>x.key+':'+x.phase).join(',')]; })()")
    await pg.wait_for_timeout(1500); log.append('boss phase ' + json.dumps(await pg.evaluate("window.__bp")))
    await want('boss3', 3000)
    await pg.evaluate("enterRoomCamp()")
    await want('camp', 4000)
    await pg.evaluate("(async()=>{ await startFight('elite'); })()")
    await want('elite', 4000)
    await pg.evaluate("S.runActive=false; AUDIO.music('title')")
    await want('back to title', 3500)
    n = await pg.evaluate("AUDIO.state.old.length")
    log.append('old buses still alive after 3.5s: %d' % n)
    await pg.wait_for_timeout(5000); log.append('old buses after 8.5s: %d' % await pg.evaluate("AUDIO.state.old.length"))
    print('\n'.join(log)); print('ERRS', errs[:8]); await b.close()
asyncio.run(main())
