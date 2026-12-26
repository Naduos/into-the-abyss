"""26.12.: Combo-Symbol des Nightblade: jede Follow-up-Karte echt gespielt, Symbol = Kartenart (Back Attack, Skill), Follow up klein in der Ecke. Koop, Host spielt, Gast muss dasselbe sehen.
GAME=/tmp/x/g.html [OUT=ordner] python3 tests/nbcombo_symbol_t.py"""
import os, asyncio
__file__ = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'menues_t.py'); exec(open(__file__).read().replace('asyncio.run(main())', '').replace('brawler:\'knockout\'', 'brawler:\'knockout\''))
OUT = os.environ.get('OUT', '')
VOR = """()=>{ const h=heroList()[0]; h.spec='assassin'; h.key=h.key; h.maxHp=h.hp=999; S.enemies.forEach(e=>{e.maxHp=9999;e.hp=9999;}); h.nbLast=null; updateUnit(h); return h.id; }"""
LES = "()=>{ const h=heroList()[0], e=h.el.querySelector('.nbcombo'), L=h.nbLast; return {zeigt:e&&e.dataset.state, soll:!L?'none':(L.b?'back':L.s?'skill':L.f?'follow':'none')+(L.f&&(L.b||L.s)?'+fu':''), L:L&&[L.b,L.s,L.f].join(''), klein:!!(e&&e.querySelector('.nbc-fu svg')), tip:e&&e.dataset.tip}; }"
async def main():
    bad = []
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--host-resolver-rules=MAP * ~NOTFOUND']); S = await koop(b); H = S['host']; hid = None
        await H.evaluate("()=>{ document.querySelectorAll('#biomeIntro').forEach(e=>e.remove()); }")
        for pg in S.values(): await pg.evaluate("()=>{ _seed=5; startFight('normal'); }")
        await H.wait_for_timeout(5000)
        for pg in S.values(): hid = await pg.evaluate(VOR)
        K = await H.evaluate("()=>[...new Set(Object.values(CARDS).flatMap(c=>{ const f=c.followUp; return f?[].concat(f).map(x=>x.key||x):[]; }).concat(Object.keys(CARDS).filter(k=>/^sq_t_/.test(k))))].filter(k=>CARDS[k]&&(/^sq_/.test(k)||CARDS[k].spec==='assassin')).map(k=>[k,CARDS[k].name,CARDS[k].atk||'',CARDS[k].type])"); print(K)
        for i, (k, name, atk, typ) in enumerate(K):
            for pg in S.values(): await pg.evaluate("([k,i])=>{ const h=heroList()[0]; h.energy=10; h.turnDone=false; h.hand=[{id:'t'+i,key:k,gems:[],follow:true}]; S.active=h.id; renderHand(); }", [k, i])
            await H.evaluate("([i])=>{ const h=heroList()[0]; dispatch({t:'play',h:h.id,card:'t'+i,target:S.enemies.find(e=>!e.dead).id}); }", [i])
            for _ in range(60):
                await H.wait_for_timeout(100)
                if not await H.evaluate('busy()'): break
            await H.wait_for_timeout(900)
            for w, pg in S.items():
                r = await pg.evaluate(LES); ok = r['zeigt'] == r['soll'] and r['klein'] == ('+fu' in r['soll']) and (atk != 'back' or r['zeigt'].startswith('back')); print('ok  ' if ok else 'FAIL', w, name, atk, typ, r['L'], r['zeigt'], '|', r['tip'][:90])
                if not ok: bad.append((w, k, r['zeigt']))
                if OUT and w == 'host':
                    e = await pg.query_selector('.nbcombo'); q = await e.bounding_box(); await pg.screenshot(path=f"{OUT}/{k}.png", clip={'x': max(0, q['x'] - 60), 'y': max(0, q['y'] - 40), 'width': 170, 'height': 130})
        bad += [e for pg in S.values() for e in pg.err]; await b.close()
    print('ERGEBNIS', 'alles ok' if not bad else 'FAIL', bad[:6])
asyncio.run(main())
