"""26.12.: Schadensvorschau: Zufallsziele (Tumult, zufaellige Treffer) zeigen nie einen sicheren Totenkopf, hoechstens "?"; fester Schaden weiter sicher.
Aufruf: GAME=/tmp/x/g.html OUT=ordner/ python3 tests/pv_zufall_t.py"""
import asyncio, os, sys
from playwright.async_api import async_playwright
GAME=os.environ.get('GAME','/tmp/x/g.html'); OUT=os.environ.get('OUT','/tmp/')
START="""async () => { const W=m=>new Promise(r=>setTimeout(r,m)); dispatch({t:'start',seed:5,roles:{singer:'host',knight:'host',mage:'host'},party:['singer','knight','mage'],specs:{singer:'dissrapper',knight:'templar',mage:'elemental'},mode:'solo'}); await W(1500); const s=S.heroes.singer; S.biome='forest'; S.affix=null; S.room=3; startFight('normal'); await W(4500); return s.spec; }"""
PV="""async ([hid, key, hp, cheer, boo, n]) => { const W=m=>new Promise(r=>setTimeout(r,m)), h=S.heroes[hid]; h.energy=10; h.status={}; S.enemies.forEach((e,i)=>{ e.block=0; e.status={}; e.passive={}; e.maxHp=Math.max(e.maxHp,60); e.hp=hp; e.dead=false; }); if(hid==='singer'){ const g=sgS(h); g.cheer=cheer; g.boo=boo; }
 const c=h.hand[0]; c.key=key; c.upgraded=false; c.foil=false; c.gems=[]; S.active=hid; refreshUI(); renderHand(); await W(200); DRAG.active=true; await dmgPreviewStart(h,c); await W(50); const r=S.enemies.filter(e=>!e.dead).map(e=>{ const x=e.el.querySelector('.dmgprev'); return x ? (x.classList.contains('lethal')?'SICHER ':x.querySelector('.dpk')?'viell ':'- ')+x.textContent.replace(/\\s+/g,' ') : 'nichts'; }); return r; }"""
fails=[]
def ck(n,ok,x=''):
    print('ok  ' if ok else 'FAIL',n,x)
    if not ok: fails.append(n)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--host-resolver-rules=MAP * ~NOTFOUND']); pg=await b.new_page(viewport={'width':1280,'height':720}); er=[]; pg.on('pageerror',lambda e: er.append(str(e)[:200]))
        await pg.add_init_script("try{localStorage.setItem('dc-tips', JSON.stringify({v:1,seen:[],intro:[],off:true,tutAsked:true,tutDone:true}))}catch(e){}")
        await pg.goto('file://'+GAME); await pg.wait_for_timeout(2500); await pg.evaluate(START)
        r = await pg.evaluate(PV, ['singer','sgbeef',6,5,4,0]); ck('Tumult durch Beef: nie sicher, aber mit ?', not any(x.startswith('SICHER') for x in r) and any(x.startswith('viell') for x in r), r)
        await pg.screenshot(path=OUT + 'tumult.png')
        r = await pg.evaluate(PV, ['singer','sgbeef',40,5,4,0]); ck('Tumult bei 40 HP: Spanne, kein sicherer Kill', not any(x.startswith('SICHER') for x in r) and any('–' in x for x in r), r)
        r = await pg.evaluate(PV, ['singer','sgcareerender',6,0,0,0]); ck('fester Schaden bleibt sicher', all(x.startswith('SICHER') for x in r), r)
        r = await pg.evaluate(PV, ['singer','sgcareerender',40,0,0,0]); ck('fester Schaden ohne Kill: eine Zahl', all(x.startswith('- ') and '–' not in x for x in r), r)
        Z = await pg.evaluate("Object.keys(CARDS).filter(k => { try { return CARDS[k].random && CARDS[k].dmg && CARDS[k].spec === 'elemental'; } catch(e){ return false; } }).slice(0, 4)"); Z = Z or await pg.evaluate("Object.keys(CARDS).filter(k => CARDS[k].random && CARDS[k].dmg && !CARDS[k].spec).slice(0, 3)")
        for k in Z: r = await pg.evaluate(PV, ['mage',k,3,0,0,0]); ck(f'Zufallskarte {k}: nie sicher', not any(x.startswith('SICHER') for x in r) and any(x.startswith('viell') for x in r), r)
        await b.close(); ck('Seitenfehler', not er, er[:2]); print('ERGEBNIS', 'alles ok' if not fails else f'{len(fails)} Fehler: ' + '; '.join(fails)); sys.exit(1 if fails else 0)
asyncio.run(main())
