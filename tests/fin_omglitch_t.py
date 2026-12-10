"""Ommathra: erinnerte Handkarten (Glow + Glitch, ev2/c30/ommathra_glitch.js).
usage: GAME=/tmp/omgl/g.html python3 tests/fin_omglitch_t.py [novid]   (private Kopie der gebauten HTML)
Ergebnis: OK/FAIL-Zeilen, /tmp/omglitch.png, /tmp/omglitch_mid.png, /tmp/omglitch_coop.png, /tmp/omglitch.mp4"""
import asyncio, sys, os, subprocess, shutil
sys.path.insert(0, os.path.dirname(__file__))
_src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fin5_memory_t.py')).read(); _ns = {}
exec(_src[:_src.index('async def main')], _ns); boot, wait_hero, HELP = _ns['boot'], _ns['wait_hero'], _ns['HELP']
from playwright.async_api import async_playwright
res = []
def chk(name, ok, info=''):
    print(('OK   ' if ok else 'FAIL ') + name + (' | ' + str(info) if info != '' else ''), flush=True); res.append(bool(ok))
PUSH = """window.tPush = async (pct) => { const e = tB(), K = S.heroes.knight; e.block = 0; e.hp = Math.floor(e.maxHp * pct / 100) + 10; const he = histBegin(K, 'Push'); S.actor = K; dealDamage(e, 100); S.actor = null; histEnd(he); await checkBossPhase(e); for(let i = 0; i < 80 && busy(); i++) await sleep(100); await sleep(300); return e; };
window.tHand = (id, list) => { const h = S.heroes[id]; h.hand.length = 0; for(const [k, v] of list) h.hand.push({...newCard(k), ...(v || {}), gems:[]}); h.energy = 3; S.active = id; S.uiHero = id; S.peek = null; S.peekPin = null; renderHand(); };
window.tGl = () => [...document.querySelectorAll('#hand > .card')].map(el => (el.classList.contains('omrem') ? '*' : '') + el._card.key + (el._card.upgraded ? '+' : '') + (el._card.foil ? 'F' : ''));
0;"""
FRAMES = """window.tFrames = { t:0, due:new Map(), anims:[] };
window.tStep = (dt) => { const F = tFrames; F.t += dt;
  for(const el of document.querySelectorAll('#hand > .card.omrem')){ const id = el._card.id; if(!F.due.has(id)) F.due.set(id, 150 + Math.random() * 1600);
    if(F.t >= F.due.get(id)){ F.due.set(id, F.t + 1500 + Math.random() * 500); const before = new Set(document.getAnimations()); OMGLITCH.glitch(el);
      for(const a of document.getAnimations()) if(!before.has(a) && !(a instanceof CSSAnimation) && !(a instanceof CSSTransition)){ a.pause(); F.anims.push([a, F.t]); } } }
  F.anims = F.anims.filter(([a, t0]) => { const d = a.effect.getTiming().duration, x = F.t - t0; if(x >= d){ a.finish(); return false; } a.currentTime = x; return true; }); };
0;"""
async def main():
  async with async_playwright() as p:
    b, pg, errs = await boot(p)
    E = pg.evaluate
    await E(HELP); await E(PUSH)
    await E("OMGLITCH.auto = false; tRst(); S.difficulty = 'normal'")
    await E("tInj('knight','card:pholystrike',300); tInj('knight','thorns',250); tInj('ranger','cover',120)")
    await E("tPush(75)"); await pg.wait_for_timeout(1500); await wait_hero(pg)
    await E("document.querySelectorAll('.gxboss,.banner').forEach(x=>x.remove())")
    chk('Lock 75 gelernt (echtes Lernen)', await E("JSON.stringify(tB().mem.R)") == '{"knight":{"card:pholystrike":50},"ranger":{"cover":50}}', await E("JSON.stringify(tB().mem.R)"))
    await E("tHand('knight', [['pholystrike'], ['pholystrike', {upgraded:true}], ['pholystrike', {foil:true}], ['pholystrike', {foil:true, upgraded:true}], ['blessedarmor']])")
    g = await E("tGl()"); chk('Normal/Upgrade/Foil/Foil+Upgrade leuchten, andere nicht', g == ['*pholystrike', '*pholystrike+', '*pholystrikeF', '*pholystrike+F', 'blessedarmor'], g)
    hk = await E("S.heroes.knight.hand.map(c=>c.key)")
    # Bildhand: 2 erinnerte neben normalen Karten des Startdecks
    deck = await E("[...new Set(S.heroes.knight.deck.map(c=>c.key))].filter(k => k !== 'pholystrike').slice(0, 4)")
    import json; L = [[k] for k in deck[:2]] + [['pholystrike'], ['pholystrike', {'foil':True, 'upgraded':True}]] + [[k] for k in deck[2:4]]
    await E("tHand('knight', %s)" % json.dumps(L))
    g = await E("tGl()"); chk('Bildhand: genau 2 leuchtend', sum(x.startswith('*') for x in g) == 2, g)
    an = await E("(async()=>{ await sleep(900); return document.getAnimations().filter(a => a.playState === 'running' && a.effect && a.effect.getComputedTiming().endTime === Infinity && a.effect && a.effect.target && a.effect.target.closest && a.effect.target.closest('#hand')).map(a => (a.animationName || 'waapi') + '@' + a.effect.target.className.baseVal + a.effect.target.className + '/' + (a.effect.target.closest('.card') || {}).className); })()")
    rb = await E("(async()=>{ let n = 0; const H = document.querySelector('#hand'), first = H.firstElementChild; const mo = new MutationObserver(m => { for(const r of m) if(r.target === H) n++; }); mo.observe(H, {childList:true}); await sleep(3000); mo.disconnect(); return [n, first === H.firstElementChild]; })()")
    print('rebuilds in 3 s', rb, await E("document.getAnimations().filter(a => a.animationName === 'omGlIn').map(a => [a.currentTime, a.playbackRate, a.timeline && a.timeline.currentTime, a.startTime])"))
    chk('Ruhezustand: keine endlose Glitch-/Glow-Animation (kein Dauer-Repaint) (kein Dauer-Repaint)', not [x for x in an if 'om' in x.split('/')[0]], an[:6])
    await pg.wait_for_timeout(400); await pg.screenshot(path='/tmp/omglitch.png')
    # Video: Bild fuer Bild (40 ms), Glitches manuell gesteuert
    await E(FRAMES)
    fd = '/tmp/omgl/fr'; mid = False
    if 'novid' not in sys.argv:
        shutil.rmtree(fd, ignore_errors=True); os.makedirs(fd)
        for i in range(150):
            await E("tStep(40)")
            await pg.screenshot(path='%s/%04d.png' % (fd, i))
            if not mid and await E("document.querySelectorAll('#hand .omgx').length > 0 && tFrames.anims.some(([a,t]) => tFrames.t - t > 50 && tFrames.t - t < 110)"):
                shutil.copy('%s/%04d.png' % (fd, i), '/tmp/omglitch_mid.png'); mid = True
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', '25', '-i', fd + '/%04d.png', '-c:v', 'libx264', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', '-crf', '20', '/tmp/omglitch.mp4'], check=True)
        chk('Video geschrieben, Glitch-Reste aufgeraeumt', os.path.exists('/tmp/omglitch.mp4') and await E("(async()=>{ for(let i=0;i<10;i++) tStep(40); await sleep(50); return document.querySelectorAll('#hand .omgx').length; })()") == 0)
    # Performance: 10 Karten, 10 Glitches gleichzeitig
    await E("OMGLITCH.auto = true")
    await E("tHand('knight', Array.from({length:10}, (_, i) => ['pholystrike', i % 2 ? {foil:true} : {}]))")
    ms = await E("(()=>{ const t0 = performance.now(); document.querySelectorAll('#hand > .card.omrem').forEach(el => OMGLITCH.glitch(el)); return (performance.now() - t0) / 10; })()")
    chk('10 Karten: Glitch anlegen im Mittel < 8 ms (Glitches laufen versetzt, selten 2 gleichzeitig)', ms < 8, round(ms, 1))
    await pg.wait_for_timeout(600)
    chk('Glitch-Ebenen nach Ablauf entfernt (keine aelter als 500 ms)', await E("[...document.querySelectorAll('#hand .omgx')].filter(b => performance.now() - b._t > 500).length") == 0)
    # Koop-Ansicht: Hand eines anderen Helden (peek) - Resistenz gilt pro Held
    await E("tHand('eldritch', [['pholystrike'], ...S.heroes.eldritch.deck.slice(0, 3).map(c => [c.key])]); 0")
    g = await E("tGl()"); chk('Anderer Held: pholystrike leuchtet nicht (Resistenz pro Held)', not any(x.startswith('*') for x in g), [g, await E("(peekHero()||activeHero()).id")])
    await E("tHand('knight', [['pholystrike'], ['blessedarmor']]); S.active = 'eldritch'; S.roles.knight = 'p2'; S.peekPin = 'knight'; renderHand()")
    chk('Peek auf Knights Hand: leuchtet fuer Knight', (await E("tGl()"))[0] == '*pholystrike', await E("tGl()"))
    await pg.screenshot(path='/tmp/omglitch_coop.png')
    await E("S.peekPin = null; S.roles.knight = S.roles.eldritch; S.active = 'knight'; S.uiHero = 'knight'; renderHand()")
    # Lock 50 -> Phase 3, Kristall des Knights zerstoeren -> Glow weg
    deck2 = await E("S.heroes.knight.deck.map(c=>c.key).find(k => k !== 'pholystrike' && CARDS[k].type === 'attack')")
    await E("tInj('knight','card:pholystrike',400); tInj('knight','card:%s',300)" % deck2)
    await E("tPush(50)"); await pg.wait_for_timeout(1500); await wait_hero(pg)
    await E("tHand('knight', [['pholystrike'], ['%s'], ['blessedarmor']])" % deck2)
    g = await E("tGl()"); chk('Lock 50: zweite Karte gelernt -> leuchtet auch', g == ['*pholystrike', '*' + deck2, 'blessedarmor'], g)
    await E("(async()=>{ const sh = S.enemies.find(x => x.key === 'b_omshard' && x.omHero === 'knight'); sh.hp = 0; killEnemy(sh); await sleep(2900); })()")
    await pg.wait_for_timeout(3200)
    g = await E("tGl()"); chk('Kristall zerstoert: kein Glow mehr', not any(x.startswith('*') for x in g), g)
    # ausserhalb des Kampfs
    await E("tInj('knight','card:pholystrike',1); tB().mem.R.knight = {'card:pholystrike':50}; OMMEM.sync(tB()); tHand('knight', [['pholystrike']])")
    chk('Wieder gelernt -> Glow', (await E("tGl()"))[0] == '*pholystrike')
    await E("S.enemies = S.enemies.filter(x => x.key !== 'b_ommathra'); renderHand()")
    chk('Ohne Ommathra: kein Glow', await E("document.querySelectorAll('#hand .omrem, #hand .omgl').length") == 0)
    e2 = [x for x in errs if 'favicon' not in x]
    chk('keine Seitenfehler', not e2, e2[:3])
    await b.close()
  print('%d/%d OK' % (sum(res), len(res)))
asyncio.run(main())
