"""Kartenanimationen (CANIM): Wirkung und Zeiten mit und ohne, Sonderfaelle, Aufraeumen. Uhr von Hand, ein Browser zur Zeit.
usage: GAME=/tmp/x/g.html python3 tests/card_anim_t.py [zeit|sonder|vier|last] <Subklasse> [Held] [Datei ...]   (Datei = card_anim/<datei>.js, Vorgabe: Subklasse; nur solange nicht eingebaut)"""
import asyncio, os, sys, json
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'tools'))
import hero_atk_view as V
from playwright.async_api import async_playwright
A = sys.argv[1:]; MODE = A.pop(0) if A and A[0] in ('zeit', 'sonder', 'vier', 'last') else 'zeit'; SP = A[0] if A else 'templar'; HERO = A[1] if len(A) > 1 else 'knight'; FILES = A[2:] or [SP]
D = V.C30 + 'card_anim/'; S0 = V.scripts; ERR = []; FAIL = []; OK = [0]
CODE = '\n'.join(open(D + f + '.js').read() for f in ['core', 'props'] + FILES)
_G = open(V.GAME, encoding='utf-8').read(); BUILT = 'CANIM = ' in _G; G_ON = G_OFF = V.GAME
if BUILT:     # eingebaut: fuer den Vergleich ohne Kartenanimationen eine Kopie ohne dieses Skript
    i = _G.rindex('CANIM = '); a, z = _G.rindex('<script', 0, i), _G.index('</script>', i) + 9; G_OFF = V.GAME + '.ohne.html'; open(G_OFF, 'w', encoding='utf-8').write(_G[:a] + _G[z:])
del _G
def chk(n, ok, i=''):
    if ok: OK[0] += 1
    else: FAIL.append(n); print('FAIL', n, '|', str(i)[:400])
LOG = """()=>{ window.LG=[]; const f=floatText; floatText=function(u,t){ LG.push([Math.round(CLK.t()-LG.t0), u.hero?'H'+heroList().indexOf(u):'E'+S.enemies.indexOf(u), String(t)]); return f.apply(this,arguments); }; window.SNAP=()=>JSON.stringify(heroList().concat(S.enemies).map(u=>[u.hp,u.block||0,u.dead?1:0,u.energy||0,Object.keys(u.status||{}).filter(k=>u.status[k]).sort().map(k=>k+u.status[k])])); window.TL=[]; window.TK=()=>{ const s=SNAP(); if(s!==TK.s){ TK.s=s; TL.push([Math.round(CLK.t()-LG.t0), s]); } }; }"""
RESET = """(o)=>{ const L=heroList(), h=L.find(x=>x.spec===SPEC0)||L[0]; S.busy=false; L.forEach(x=>{ x.block=0; x.energy=8; x.hp=Math.round(x.maxHp*.7); for(const k in x.status) delete x.status[k]; }); h.status.thorns=6; h.block=12; h.gold=60; S.enemies.forEach(e=>{ e.dead||(e.hp=e.maxHp=5000,e.block=0,e.status={}); }); if(PRE0) eval(PRE0); if(o.pre) eval(o.pre); L.concat(S.enemies).forEach(updateUnit); try{ S.rng=4711; }catch(e){} h.hand.length=0; h.hand.push({key:o.card,id:'t'+Math.random(),gems:o.gems||[],upgraded:!!o.upg,foil:!!o.foil}); renderHand(); LG.length=0; TL.length=0; TK.s=null; LG.t0=CLK.t(); const E=S.enemies.filter(e=>!e.dead), D=CARDS[o.card], ally=L.filter(x=>x!==h&&!x.dead)[0]; playCard(h,0,D.allyTarget?(ally||h):E[0]); }"""
RESET = RESET.replace('SPEC0', json.dumps(SP)).replace('PRE0', json.dumps(os.environ.get('PRE', '')))     # PRE='h.m2.wrath=1' = Celestial im Zorn
async def steps(pg, ms, s=1000 / 60):
    await pg.evaluate("async ([m,s])=>{ for(let t=0;t<m;t+=s){ await CLK.step(s); TK(); if((t/s|0)%8===0) await new Promise(r=>{ const c=new MessageChannel(); c.port1.onmessage=r; c.port2.postMessage(0); }); } }", [ms, s])
async def fight(p, on, **o):
    V.GAME = G_ON if on else G_OFF; V.scripts = lambda q: S0(q) + ('\n' + CODE if on and not BUILT else ''); b, pg = await V.open_game(p, {'foes': ['oakshield', 'dewlily', 'reedarcher'], 'party': [HERO], 'specs': [SP], **o}); pg.on('pageerror', lambda e: ERR.append(str(e)[:300])); pg.on('console', lambda m: m.type == 'error' and 'ERR_' not in m.text and ERR.append(m.text[:300])); await pg.evaluate(LOG); return b, pg
CLEAN = "()=>({ca:document.querySelectorAll('.ca-l').length, live:[...CANIM.LIVE].filter(q=>q.d.isConnected).length, busy:heroList().filter(h=>HATK.busy(h)).length, gx:document.querySelectorAll('.gxl.enatk>*').length, an:document.getAnimations().filter(a=>a.effect&&a.effect.target&&a.effect.target.closest('.ca-l')).length})"
async def clean(pg, n, ms=3200):
    await steps(pg, ms, 33); await pg.wait_for_timeout(400); c = await pg.evaluate(CLEAN); chk('aufgeraeumt ' + n, not any(c.values()), c)
CARDS_ = "([s])=>Object.keys(CARDS).filter(k=>{const c=CARDS[k];return (CANIM.DEF[s]&&CANIM.DEF[s][k])||(c.char&&!c.spec&&CANIM.DEF[c.char]&&CANIM.DEF[c.char][k]&&CANIM.find({spec:s},k));})"
async def zeit(p):
    b, pg = await fight(p, 1); K = await pg.evaluate(CARDS_, [SP]); await b.close(); mx = 0; K = K if not os.environ.get('CARDS') else os.environ['CARDS'].split(',')
    for spd in (1, 2):
        R = {}
        for on in (0, 1):
            b, pg = await fight(p, on, speed=spd)
            for k in K: await pg.evaluate(RESET, {'card': k}); await steps(pg, 2600 / spd); R[on, k] = await pg.evaluate('()=>[LG.slice(),TL.slice(),SNAP()]')
            if on: await clean(pg, f'x{spd}')
            await b.close()
        for k in K:
            a, c = R[0, k], R[1, k]; chk(f'{k} x{spd} Wirkung', a[2] == c[2], (a[2], c[2])); chk(f'{k} x{spd} Zahlen', [x[1:] for x in a[0]] == [x[1:] for x in c[0]], (a[0], c[0]))
            d = max([abs(x[0] - y[0]) for x, y in zip(a[1], c[1])] + [0]); mx = max(mx, d); chk(f'{k} x{spd} Zeit', d <= 34 and len(a[1]) == len(c[1]), (d, [x[0] for x in a[1]], [x[0] for x in c[1]]))
        print(f'x{spd}: {len(K)} Karten, groesste Zeitabweichung {mx} ms')
async def sonder(p):
    b, pg = await fight(p, 1); K = await pg.evaluate(CARDS_, [SP]); Q = "(k)=>{ const h=heroList()[0]; h.energy=9; h.hand.push({key:k,id:'q'+Math.random(),gems:[]}); S.busy=false; const E=S.enemies.filter(e=>!e.dead); playCard(h,h.hand.length-1,CARDS[k].allyTarget?h:E[0]); }"
    await pg.evaluate(RESET, {'card': K[0]})
    for k in (K[::max(1, len(K) // 10)])[:10]: await pg.evaluate(Q, k); await steps(pg, 150)
    n = await pg.evaluate("()=>document.querySelectorAll('.ca-l *').length"); print('10 Karten im Abstand von 150 ms, Knoten auf dem Hoehepunkt', n); await clean(pg, '10 schnelle Karten', 4500)
    for k in K:
        atk = await pg.evaluate("k=>CARDS[k].type==='attack'", k)
        if atk: await pg.evaluate(RESET, {'card': k, 'pre': 'S.enemies.forEach(e=>e.hp=1)' if k == K[0] else 'S.enemies[0].dead||(S.enemies[0].hp=1)'}); await steps(pg, 2600); break
    await clean(pg, 'Gegner stirbt'); await b.close()
    b, pg = await fight(p, 1)
    for v in ({'upg': 1}, {'foil': 1}, {'gems': [{'type': 'echogem', 'tier': 1, 'id': 901}]}):
        for k in K[::6]: await pg.evaluate(RESET, {'card': k, **v}); await steps(pg, 1500)
    await clean(pg, 'Varianten'); await b.close()
    for k, ms in ((K[-1], 260), (K[len(K) // 2], 400), (K[0], 200)):
        b, pg = await fight(p, 1); await pg.evaluate(RESET, {'card': k}); await steps(pg, ms); await pg.evaluate("()=>{ const h=heroList()[0]; h.hp=0; h.dead=true; updateUnit(h); }"); await steps(pg, 400); await pg.wait_for_timeout(300); n = await pg.evaluate("()=>document.querySelectorAll('.ca-l').length"); chk('Held faellt ' + k, n == 0, n); await b.close()
    for bi, bo in (('forest', None), ('citadel', None)):
        b, pg = await fight(p, 1, foes=None, biome=bi, boss=1); print(bi, await pg.evaluate('()=>S.enemies.map(e=>e.name+(e.boss?" (Boss)":""))'))
        for k in K[::5]: await pg.evaluate(RESET, {'card': k}); await steps(pg, 1500)
        await clean(pg, 'Boss ' + bi); await b.close()
async def vier(p):
    P = [HERO] + [x for x in ('mage', 'ranger', 'assassin', 'knight') if x != HERO][:3]; b, pg = await fight(p, 1, party=P); K = await pg.evaluate(CARDS_, [SP])
    for k in K: await pg.evaluate(RESET, {'card': k}); await steps(pg, 900)
    # alle vier spielen gleichzeitig
    await pg.evaluate("(K)=>{ heroList().forEach((h,i)=>{ h.energy=9; h.hand.length=0; h.hand.push({key:K[i],id:'v'+i,gems:[]}); S.busy=false; const E=S.enemies.filter(e=>!e.dead); playCard(h,0,CARDS[K[i]].allyTarget?h:E[0]); }); }", K[-4:]); await steps(pg, 600); await clean(pg, 'vier Helden', 4500); await b.close()
async def last(p):     # Wachstum statt Bestand: dieselben Karten dreimal. Einmalig angelegte Farbfilter und Verlaeufe zaehlen im ersten Durchgang, danach darf nichts mehr dazukommen
    b, pg = await fight(p, 1); K = (await pg.evaluate(CARDS_, [SP])); K = K[::max(1, len(K) // 20)][:20]; Z = []
    for d in range(3):
        for k in K: await pg.evaluate(RESET, {'card': k}); await steps(pg, 1300, 33)
        await clean(pg, f'Durchgang {d + 1}'); Z.append(await pg.evaluate("()=>[document.getAnimations().length, document.querySelectorAll('*').length, [...document.body.children].filter(e=>e.tagName==='svg'||(e.firstElementChild&&/^svg$/i.test(e.firstElementChild.tagName))).length]"))
    print(f'{len(K)} Karten je Durchgang; Animationen, Knoten, lose SVG am Seitenende:', Z); await b.close()
    chk('kein Zuwachs Knoten', Z[2][1] - Z[1][1] < 60 or Z[2][1] - Z[1][1] < (Z[1][1] - Z[0][1]) / 2, Z); chk('kein Zuwachs Animationen', Z[2][0] - Z[1][0] < 8, Z); chk('kein Zuwachs SVG', Z[2][2] <= Z[1][2], Z)
async def main():
    async with async_playwright() as p: await {'zeit': zeit, 'sonder': sonder, 'vier': vier, 'last': last}[MODE](p)
    chk('keine Fehler', not ERR, ERR[:4]); print(MODE, 'ok' if not FAIL else 'FEHLER', OK[0], 'bestanden,', len(FAIL), 'nicht')
asyncio.run(main())
