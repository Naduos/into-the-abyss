"""Ring Entrance Ablauf: Fenster, Wahl, Escape, Wiederholung, naechster Kampf, Speichern/Fortsetzen, Schnappschuss. Ergebnis /tmp/kow/flow.json
python3 t_flow.py [style=def|off]   (GAME_URL=file:///tmp/kow/gk.html)"""
import asyncio, sys, json, os
sys.path.insert(0, '/tmp/kow'); import kb
from playwright.async_api import async_playwright
STYLE = sys.argv[1] if len(sys.argv) > 1 else 'def'
URL = os.environ.get('GAME_URL', 'file:///tmp/kow/gk.html'); R = {}
def rec(n, ok, info=''): R[n] = {'ok': bool(ok), 'info': info}; print(('PASS ' if ok else 'FAIL ') + n, info if not ok else '')
KILL = """(async()=>{ const h=S.heroes.brawler; for(let i=0;i<14 && S.phase==='hero';i++){ if(busy()){ await new Promise(r=>setTimeout(r,200)); continue; }
  for(const e of alive()){ e.hp=Math.min(e.hp,1); } h.status.fury=Math.max(h.status.fury||0,10); dispatch({t:'end', h:h.id}); await new Promise(r=>setTimeout(r,900)); } return S.phase; })()"""
async def main():
  async with async_playwright() as p:
    b, pg, errs = await kb.boot(p, url=URL, seed=7)
    ev = pg.evaluate
    st = await ev("(()=>{ const h=S.heroes.brawler; const c=h.hand.find(c=>c.key==='ko_entrance'); return {inHand:!!c, deck:h.deck.filter(c=>c.key!=='knockout').length, style:h.koStyle||null, stats:c&&{cost:stats(c).cost, ini:stats(c).initiate, ban:stats(c).banish}}; })()")
    rec('Startdeck 10 + Ring Entrance, in der Starthand (Initiate), 0 Kosten, Banish', st['inHand'] and st['deck'] == 11 and st['stats']['cost'] == 0 and st['stats']['ini'] and st['stats']['ban'], st)
    # Escape bricht ab
    await ev("playDispatch({t:'play', h:'brawler', card:S.heroes.brawler.hand.find(c=>c.key==='ko_entrance').id, target:'brawler'})")
    await pg.wait_for_timeout(500); rec('Fenster oeffnet', await ev("!!document.getElementById('koStyle') && document.querySelectorAll('#koStyle .ks-opt').length===2"))
    await pg.screenshot(path='/tmp/kow/window.png')
    await pg.keyboard.press('Escape'); await pg.wait_for_timeout(400)
    rec('Escape: Fenster zu, nichts gewaehlt, Karte noch auf der Hand', await ev("!document.getElementById('koStyle') && !S.heroes.brawler.koStyle && S.heroes.brawler.hand.some(c=>c.key==='ko_entrance')"))
    h0 = await ev("S.heroes.brawler.hand.length")
    await ev("playDispatch({t:'play', h:'brawler', card:S.heroes.brawler.hand.find(c=>c.key==='ko_entrance').id, target:'brawler'})"); await pg.wait_for_timeout(500)
    await pg.click(f'#koStyle .ks-opt[data-id="{STYLE}"]'); await pg.wait_for_timeout(1800)
    for i in range(60):
        if not await ev('busy()'): break
        await pg.wait_for_timeout(100)
    r = await ev("(()=>{ const h=S.heroes.brawler; return {style:h.koStyle, win:!!document.getElementById('koStyle'), gone:!h.hand.some(c=>c.key==='ko_entrance')&&!h.deck.some(c=>c.key==='ko_entrance')&&!h.discard.some(c=>c.key==='ko_entrance'), hand:h.hand.length, icon:!!h.status[h.koStyle==='off'?'koStyOff':'koStyDef'], locked:LOCKED_BUFFS.has(h.koStyle==='off'?'koStyOff':'koStyDef'), tip:[...document.querySelectorAll('[data-tip]')].some(e=>/Unremovable/.test(e.dataset.tip)&&/Super Duper|Hit-Me/.test(e.dataset.tip))}; })()")
    rec(f'Wahl {STYLE}: gespeichert, Fenster zu, Karte gebannt, +1 Karte gezogen, Statussymbol Unremovable', r['style'] == STYLE and not r['win'] and r['gone'] and r['icon'] and r['locked'] and r['tip'] and r['hand'] == h0, r)
    # Wiederholung
    await ev("(()=>{ const h=S.heroes.brawler; h.hand.push(newCard('ko_entrance')); })()")
    await ev("playDispatch({t:'play', h:'brawler', card:S.heroes.brawler.hand.find(c=>c.key==='ko_entrance').id, target:'brawler'})"); await pg.wait_for_timeout(700)
    r = await ev("({win:!!document.getElementById('koStyle'), style:S.heroes.brawler.koStyle, left:S.heroes.brawler.hand.some(c=>c.key==='ko_entrance')})")
    rec('Wiederholung: kein Fenster, Stil unveraendert (Kopie zieht nur Karten)', not r['win'] and r['style'] == STYLE and not r['left'], r)
    await pg.screenshot(path='/tmp/kow/after_choice.png')
    # Schnappschuss
    r = await ev("(()=>{ const t=c3SnapTake(); const h=S.heroes.brawler, keep=h.koStyle; h.koStyle=null; const ok=c3SnapApply(t); return {ok, style:S.heroes.brawler.koStyle, keep}; })()")
    rec('Schnappschuss stellt den Stil wieder her', r['style'] == STYLE, r)
    # Kampf gewinnen, naechster Kampf
    f1 = await ev("S.fight"); await ev(KILL)
    for i in range(80):
        ph = await ev("S.phase")
        if ph == 'hero' and await ev("S.fight") != f1 and not await ev('busy()'): break
        await ev(__import__('r40').STEP if False else kb.STEP); await pg.wait_for_timeout(250)
    r = await ev("(()=>{ const h=S.heroes.brawler; const j=newCard('ko_jab'); return {fight:S.fight, ph:S.phase, style:h.koStyle, icon:!!h.status[h.koStyle==='off'?'koStyOff':'koStyDef'], jabFury:stats(j).fury, entr:h.deck.some(c=>c.key==='ko_entrance')}; })()")
    rec('naechster Kampf: Stil + Symbol da, Karten angepasst (neue Karte aus dem Pool), Ring Entrance nicht mehr im Deck', r['fight'] != f1 and r['style'] == STYLE and r['icon'] and r['jabFury'] == (0 if STYLE == 'def' else 4) and not r['entr'], r)
    rec('keine JS-Fehler', not errs, errs[:3])
    await b.close()
asyncio.run(main())
json.dump(R, open(f'/tmp/kow/flow_{STYLE}.json', 'w'), indent=1)
