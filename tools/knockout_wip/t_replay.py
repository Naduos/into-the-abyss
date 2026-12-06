"""Wiedergabe des Aktionslogs (Weg des Fortsetzens/Koop-Nachjoinens) in frischer Seite: Stil + stateHash muessen gleich sein. Ergebnis /tmp/kow/replay_<style>.json"""
import asyncio, sys, json, os
sys.path.insert(0, '/tmp/kow'); import kb
from playwright.async_api import async_playwright
STYLE = sys.argv[1] if len(sys.argv) > 1 else 'def'; URL = 'file:///tmp/kow/gk.html'
async def main():
  async with async_playwright() as p:
    b, pg, errs = await kb.boot(p, url=URL, seed=9); ev = pg.evaluate
    await ev("playDispatch({t:'play', h:'brawler', card:S.heroes.brawler.hand.find(c=>c.key==='ko_entrance').id, target:'brawler'})"); await pg.wait_for_timeout(500)
    await pg.click(f'#koStyle .ks-opt[data-id="{STYLE}"]'); await pg.wait_for_timeout(1500)
    for i in range(40):
        if not await ev('busy()'): break
        await pg.wait_for_timeout(100)
    # ein paar Karten spielen und Runde beenden
    for i in range(3):
        await ev("(()=>{ const h=S.heroes.brawler; const c=h.hand.find(c=>stats(c).cost<=h.energy && !CARDS[c.key].unplayable); if(c) dispatch({t:'play', h:h.id, card:c.id, target:h.id}); })()"); await pg.wait_for_timeout(700)
    await ev("dispatch({t:'end', h:'brawler'})")
    for i in range(80):
        await pg.wait_for_timeout(300)
        if await ev("S.phase==='hero' && !busy() && S.round>=2"): break
    await ev("c3SaveNow()"); await pg.wait_for_timeout(500)
    A = await ev("(()=>{ const s=c3SaveRead(); const h=S.heroes.brawler; return {acts:s.acts, hash:stateHash(), style:h.koStyle, fury:h.status.fury||0, guard:h.status.guard||0, deck:h.deck.map(c=>c.key).join(',')}; })()")
    pg2 = await (await b.new_context(viewport={'width':1280,'height':720})).new_page(); errs2 = []; pg2.on('pageerror', lambda e: errs2.append(str(e)))
    await pg2.route('**/unpkg.com/**', lambda r: r.abort()); await pg2.goto(URL); await pg2.wait_for_timeout(1500)
    B = await pg2.evaluate("""async (acts) => { FASTFWD = true; NET.seq = 0; NET.log = []; NET.runStart = 0; for(const a of acts){ logAct(a); Q.push(a); } if(!qRunning) runQueue();
      for(let n = 0; (qRunning || Q.length) && n < 4000; n++) await new Promise(r => setTimeout(r, 25)); FASTFWD = false;
      const h = S.heroes.brawler; return {hash:stateHash(), style:h && h.koStyle, fury:h && (h.status.fury||0), guard:h && (h.status.guard||0), deck:h && h.deck.map(c=>c.key).join(',')}; }""", A['acts'])
    ok = A['hash'] == B['hash'] and A['style'] == B['style'] == STYLE and A['deck'] == B['deck']
    r = {'ok': ok, 'A': {k: v for k, v in A.items() if k != 'acts'}, 'B': B, 'acts': len(A['acts']), 'errs': errs + errs2}
    json.dump(r, open(f'/tmp/kow/replay_{STYLE}.json', 'w'), indent=1); print('REPLAY', 'OK' if ok else 'FAIL', json.dumps(r)[:600]); await b.close()
asyncio.run(main())
