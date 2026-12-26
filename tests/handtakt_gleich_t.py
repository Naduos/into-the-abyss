"""26.12.: Hand wird nur neu aufgebaut, wenn eine Karte anders aussieht (handtakt.js). Automatisch gespielter 4er-Koop, Host und Gast: 260 ms nach jeder Ruhe muss jede Handkarte so aussehen, wie sie frisch gebaut aussaehe.
GAME=/tmp/x/g.html [SEK=60] python3 tests/handtakt_gleich_t.py"""
import os, asyncio, time
__file__ = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'menues_t.py'); exec(open(__file__).read().replace('asyncio.run(main())', ''))
PR = """async()=>{ const W=m=>new Promise(r=>setTimeout(r,m)); await W(300); const bild=()=>{ const h=S.phase==='hero'&&(peekHero()||activeHero()); return h?JSON.stringify([h.id,S.selected,h.hand.map(c=>c.id),stateHash()]):''; }; const a=bild(); if(!a||busy()) return null; await W(320); if(bild()!==a||busy()) return null;
 const h=peekHero()||activeHero(), L=[...document.getElementById('hand').children].filter(e=>e._card), out=[]; if(L.length!==h.hand.length) return ['Anzahl '+L.length+'/'+h.hand.length]; h.hand.forEach((c,i)=>{ const n=makeCard(c); n._weg=true; if(L[i]._card!==c) out.push('Reihenfolge '+c.key); else if(svgSig(n.outerHTML)!==L[i]._kern) out.push('Text '+c.key); if(handSperre(h,c)!==L[i].classList.contains('unplayable')) out.push('Sperre '+c.key); });
 if(+document.getElementById('drawCount').textContent!==h.draw.length) out.push('Zaehler'); return out; }"""
async def main():
    bad = []; n = 0
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--host-resolver-rules=MAP * ~NOTFOUND']); S = await koop(b); t = time.time()
        for pg in S.values(): await pg.evaluate("()=>{ heroList().forEach(h=>{ h.maxHp=9999; h.hp=9999; }); const r=renderHand; window.__rn=[0,0]; renderHand=function(){ __rn[0]++; if(window.HAND_GLEICH) __rn[1]++; return r.apply(this,arguments); }; }")
        while time.time() - t < float(os.environ.get('SEK', '60')):
            for i in range(5):
                for pg in S.values(): await pg.evaluate(STEP)
                await S['host'].wait_for_timeout(130)
            for k, r in zip(S, await asyncio.gather(*[pg.evaluate(PR) for pg in S.values()])):
                if r is not None: n += 1; bad += [k + ' ' + x for x in r]
        print('Aufbauten, davon ohne Kartenbau', [await pg.evaluate('__rn') for pg in S.values()], 'JS-Fehler', [pg.err[:2] for pg in S.values()]); bad += [e for pg in S.values() for e in pg.err]; await b.close()
    print('ERGEBNIS', 'alles ok' if not bad and n > 5 else 'FAIL', n, 'Vergleiche', bad[:8])
asyncio.run(main())
