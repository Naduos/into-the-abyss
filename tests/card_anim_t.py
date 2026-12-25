"""Kartenanimationen (CANIM): Wirkung und Zeiten mit und ohne, Sonderfaelle, Aufraeumen. Uhr von Hand, ein Browser zur Zeit.
usage: GAME=/tmp/x/g.html python3 tests/card_anim_t.py [zeit|sonder|vier|last] <Subklasse> [Held] [Datei ...]   (Datei = card_anim/<datei>.js, Vorgabe: Subklasse; nur solange nicht eingebaut)"""
import asyncio, os, sys, json
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'tools'))
import hero_atk_view as V
from playwright.async_api import async_playwright
A = sys.argv[1:]; MODE = A.pop(0) if A and A[0] in ('zeit', 'sonder', 'vier', 'last', 'saum') else 'zeit'; SP = A[0] if A else 'templar'; HERO = A[1] if len(A) > 1 else next(h for h, l in {'knight': 'templar barbarian gladiator', 'brawler': 'knockout drunkmaster nightfighter', 'assassin': 'assassin thief deathbringer', 'eldritch': 'acolyte dreamweaver tidecaller', 'mage': 'celestial druid elemental', 'ranger': 'deadeye stormweaver rift', 'singer': 'dissrapper melody popidol', 'soulbinder': 'chainweaver runebinder soulforger'}.items() if SP in l.split()); FILES = A[2:] or [SP]
D = V.C30 + 'card_anim/'; S0 = V.scripts; ERR = []; FAIL = []; OK = [0]
CODE = '\n'.join(open(D + f + '.js').read() for f in ['core', 'props'] + FILES)
_G = open(V.GAME, encoding='utf-8').read(); BUILT = 'CANIM = ' in _G; G_ON = G_OFF = V.GAME
if BUILT:     # eingebaut: fuer den Vergleich ohne Kartenanimationen eine Kopie ohne dieses Skript
    i = _G.rindex('CANIM = '); a, z = _G.rindex('<script', 0, i), _G.index('</script>', i) + 9; G_OFF = V.GAME + '.ohne.html'; open(G_OFF, 'w', encoding='utf-8').write(__import__('ohne_kfx').ohne(_G[:a] + '<script>var c3TrapRender = () => 0, c3TrapFireFx = () => 0, C3_TRAP_SVG = () => "";</script>' + _G[z:]))     # die Fallen (trapart.js) stehen im selben Skript
del _G
def chk(n, ok, i=''):
    if ok: OK[0] += 1
    else: FAIL.append(n); print('FAIL', n, '|', str(i)[:400])
LOG = """()=>{ window.LG=[]; const f=floatText; floatText=function(u,t){ LG.push([Math.round(CLK.t()-LG.t0), u.hero?'H'+heroList().indexOf(u):'E'+S.enemies.indexOf(u), String(t)]); return f.apply(this,arguments); }; window.SNAP=()=>JSON.stringify(heroList().concat(S.enemies).map(u=>[u.hp,u.block||0,u.dead?1:0,u.energy||0,Object.keys(u.status||{}).filter(k=>u.status[k]).sort().map(k=>k+u.status[k])])); window.TL=[]; window.TK=()=>{ const s=SNAP(); if(s!==TK.s){ TK.s=s; TL.push([Math.round(CLK.t()-LG.t0), s]); } }; }"""
RESET = """(o)=>{ { const b=document.querySelector('#bmSkip'); if(b) b.click(); /* Kauffenster (Black Market Deal) schliessen, sonst spielt danach nichts mehr */ } const L=heroList(), h=L.find(x=>x.spec===SPEC0)||L[0]; S.busy=false; L.forEach(x=>{ x.block=0; x.energy=8; x.hp=Math.round(x.maxHp*.7); for(const k in x.status) delete x.status[k]; }); h.status.thorns=6; h.block=12; h.gold=90; S.enemies.forEach(e=>{ e.dead||(e.hp=e.maxHp=5000,e.block=0,e.status={}); }); if(PRE0) eval(PRE0); if(o.pre) eval(o.pre); L.concat(S.enemies).forEach(updateUnit); try{ S.rng=4711; }catch(e){} if(h.wcList) h.wcList=h.wcList.slice(-3); h.hand.length=0; h.hand.push({key:o.card,id:'t'+Math.random(),gems:o.gems||[],upgraded:!!o.upg,foil:!!o.foil}); renderHand(); LG.length=0; TL.length=0; TK.s=null; LG.t0=CLK.t(); const E=S.enemies.filter(e=>!e.dead), D=CARDS[o.card], ally=L.filter(x=>x!==h&&!x.dead)[0]; window.PEND=(window.PEND||0)+1; Promise.resolve(playCard(h,0,D.allyTarget?(ally||h):E[0])).finally(()=>{ PEND--; }); }"""
RESET = RESET.replace('SPEC0', json.dumps(SP)).replace('PRE0', json.dumps(os.environ.get('PRE', '')))     # PRE='h.m2.wrath=1' = Celestial im Zorn
async def steps(pg, ms, s=1000 / 60):
    await pg.evaluate("async ([m,s])=>{ for(let t=0;t<m;t+=s){ await CLK.step(s); TK(); if((t/s|0)%8===0) await new Promise(r=>{ const c=new MessageChannel(); c.port1.onmessage=r; c.port2.postMessage(0); }); } }", [ms, s])
async def reset(pg, o):     # erst weiter, wenn die vorige Karte ganz fertig ist (Thousand-Throat Echo spielt sekundenlang nach). Im Spiel erledigt das die Warteschlange, hier laeuft playCard direkt
    await pg.evaluate("async ()=>{ for(let i=0;i<600&&window.PEND>0&&!document.querySelector('#bmSkip');i++){ await CLK.step(33); if(i%8===7) await new Promise(r=>{ const c=new MessageChannel(); c.port1.onmessage=r; c.port2.postMessage(0); }); } }"); n = await pg.evaluate("document.querySelector('#bmSkip')?0:window.PEND||0"); n and chk('Karte vor ' + o['card'] + ' wird fertig', False, n); await pg.evaluate(RESET, o)
async def fight(p, on, **o):
    V.GAME = G_ON if on else G_OFF; V.scripts = lambda q: S0(q) + ('\n' + CODE if on and not BUILT else ''); b, pg = await V.open_game(p, {'foes': ['oakshield', 'dewlily', 'reedarcher'], 'party': [HERO], 'specs': [SP], **o}); pg.on('pageerror', lambda e: ERR.append(str(e)[:300])); pg.on('console', lambda m: (m.type == 'error' and 'ERR_' not in m.text or 'Invalid keyframe' in m.text) and ERR.append(m.text[:300])); await pg.evaluate(LOG); return b, pg
CLEAN = "()=>({ca:document.querySelectorAll('.ca-l').length, live:[...CANIM.LIVE].filter(q=>q.d.isConnected).length, busy:heroList().filter(h=>HATK.busy(h)).length, gx:document.querySelectorAll('.gxl.enatk>*').length, an:document.getAnimations().filter(a=>a.effect&&a.effect.target&&a.effect.target.closest('.ca-l')).length})"
async def clean(pg, n, ms=3200):
    n0 = await pg.evaluate("async ()=>{ for(let i=0;i<900&&(window.PEND>0||S.phase==='enemy');i++){ const b=document.querySelector('#bmSkip'); if(b){ S.busy=false; b.click(); } await CLK.step(33); if(i%8===7) await new Promise(r=>{ const c=new MessageChannel(); c.port1.onmessage=r; c.port2.postMessage(0); }); } return window.PEND||(S.phase==='enemy'?'Gegnerzug laeuft':0); }")     # erst wenn alle gespielten Karten und ein laufender Gegnerzug fertig sind (hoechstens 30 s Spielzeit), dann nachlaufen lassen
    chk('alle Karten fertig vor ' + n, not n0, n0)
    for v in range(4):       # endet der Zug waehrend des Nachlaufens, greifen die Gegner gerade an: erst danach messen. Reste muessen auch dann weg sein
        r0 = await pg.evaluate('()=>[S.round,S.phase]'); await steps(pg, ms, 33); await pg.wait_for_timeout(400); r1 = await pg.evaluate('()=>[S.round,S.phase]')
        if r0 == r1 or v == 3: break
        print(f'  {n}: Gegnerzug waehrend der Messung ({r0} -> {r1}), Stand dabei', await pg.evaluate(CLEAN)); await pg.evaluate("async ()=>{ for(let i=0;i<900&&S.phase==='enemy';i++) await CLK.step(33); }")
    c = await pg.evaluate(CLEAN); chk('aufgeraeumt ' + n, not any(c.values()), c)
CARDS_ = "([s])=>Object.keys(CARDS).filter(k=>{const c=CARDS[k];return (CANIM.DEF[s]&&CANIM.DEF[s][k])||(c.char&&!c.spec&&(SPECS[c.char]||[]).some(x=>x.id===s)&&CANIM.DEF[c.char]&&CANIM.DEF[c.char][k]&&CANIM.find({spec:s},k));})"
async def zeit(p):
    b, pg = await fight(p, 1); K = await pg.evaluate(CARDS_, [SP]); await b.close(); mx = 0; K = K if not os.environ.get('CARDS') else os.environ['CARDS'].split(',')
    for spd in (1, 2):
        R = {}
        for on in (0, 1):
            b, pg = await fight(p, on, speed=spd)
            for k in K: await reset(pg, {'card': k}); await steps(pg, 2600 / spd); R[on, k] = await pg.evaluate('()=>[LG.slice(),TL.slice(),SNAP()]')
            if on: await clean(pg, f'x{spd}')
            await b.close()
        for k in K:
            a, c = R[0, k], R[1, k]; chk(f'{k} x{spd} Wirkung', a[2] == c[2], (a[2], c[2])); chk(f'{k} x{spd} Zahlen', [x[1:] for x in a[0]] == [x[1:] for x in c[0]], (a[0], c[0]))
            d = max([abs(x[0] - y[0]) for x, y in zip(a[1], c[1])] + [0]); mx = max(mx, d); chk(f'{k} x{spd} Zeit', d <= 34 and len(a[1]) == len(c[1]), (d, [x[0] for x in a[1]], [x[0] for x in c[1]]))
        print(f'x{spd}: {len(K)} Karten, groesste Zeitabweichung {mx} ms')
async def sonder(p):
    b, pg = await fight(p, 1); K = await pg.evaluate(CARDS_, [SP]); Q = "(k)=>{ const h=heroList()[0]; h.energy=9; h.hand.push({key:k,id:'q'+Math.random(),gems:[]}); S.busy=false; const E=S.enemies.filter(e=>!e.dead); playCard(h,h.hand.length-1,CARDS[k].allyTarget?h:E[0]); }"
    await reset(pg, {'card': K[0]})
    for k in (K[::max(1, len(K) // 10)])[:10]: await pg.evaluate(Q, k); await steps(pg, 150)
    n = await pg.evaluate("()=>document.querySelectorAll('.ca-l *').length"); print('10 Karten im Abstand von 150 ms, Knoten auf dem Hoehepunkt', n); await clean(pg, '10 schnelle Karten', 4500)
    for k in K:
        atk = await pg.evaluate("k=>CARDS[k].type==='attack'", k)
        if atk: await reset(pg, {'card': k, 'pre': 'S.enemies.forEach(e=>e.hp=1)' if k == K[0] else 'S.enemies[0].dead||(S.enemies[0].hp=1)'}); await steps(pg, 2600); break
    await clean(pg, 'Gegner stirbt'); await b.close()
    b, pg = await fight(p, 1)
    for v in ({'upg': 1}, {'foil': 1}, {'gems': [{'type': 'echogem', 'tier': 1, 'id': 901}]}):
        for k in K[::6]: await reset(pg, {'card': k, **v}); await steps(pg, 1500)
    await clean(pg, 'Varianten'); await b.close()
    for k, ms in ((K[-1], 260), (K[len(K) // 2], 400), (K[0], 200)):
        b, pg = await fight(p, 1); await reset(pg, {'card': k}); await steps(pg, ms); await pg.evaluate("()=>{ const h=heroList()[0]; h.hp=0; h.dead=true; updateUnit(h); }"); await steps(pg, 400); await pg.wait_for_timeout(300); n = await pg.evaluate("()=>document.querySelectorAll('.ca-l').length"); chk('Held faellt ' + k, n == 0, n); await b.close()
    for bi, bo in (('forest', None), ('citadel', None)):
        b, pg = await fight(p, 1, foes=None, biome=bi, boss=1); print(bi, await pg.evaluate('()=>S.enemies.map(e=>e.name+(e.boss?" (Boss)":""))'))
        for k in K[::5]: await reset(pg, {'card': k}); await steps(pg, 1500)
        await clean(pg, 'Boss ' + bi); await b.close()
async def vier(p):
    P = [HERO] + [x for x in ('mage', 'ranger', 'assassin', 'knight') if x != HERO][:3]; b, pg = await fight(p, 1, party=P); K = await pg.evaluate(CARDS_, [SP])
    for k in K: await reset(pg, {'card': k}); await steps(pg, 900)
    # alle vier spielen gleichzeitig
    await pg.evaluate("(K)=>{ heroList().forEach((h,i)=>{ h.energy=9; h.hand.length=0; h.hand.push({key:K[i],id:'v'+i,gems:[]}); S.busy=false; const E=S.enemies.filter(e=>!e.dead); playCard(h,0,CARDS[K[i]].allyTarget?h:E[0]); }); }", K[-4:]); await steps(pg, 600); await clean(pg, 'vier Helden', 4500); await b.close()
async def last(p):     # Wachstum im selben Lauf statt gegen den Startwert (der schwankt): dieselben Karten dreimal. Gezaehlt werden Knoten, die in Runde 2 entstehen und Runde 3 ueberleben.
    # Einmalige Farbfilter und Verlaeufe stammen aus Runde 1, Oberflaeche und Wetter bauen sich staendig neu auf: beides zaehlt nicht. LECK=1 = Gegenprobe (je Karte bleibt ein Knoten liegen, der Test muss anschlagen)
    b, pg = await fight(p, 1); K = (await pg.evaluate(CARDS_, [SP])); K = K[::max(1, len(K) // 20)][:20]; Z = []; leak = "()=>document.body.appendChild(document.createElement('i'))" if os.environ.get('LECK') else '()=>0'
    for d in range(max(3, int(os.environ.get('RUNDEN', 3)))):      # RUNDEN=6: doppelt so lang, um Schwanken von Wachsen zu unterscheiden
        for k in K: await reset(pg, {'card': k}); await steps(pg, 1300, 33); await pg.evaluate(leak)
        await clean(pg, f'Durchgang {d + 1}'); Z.append(await pg.evaluate("""d=>{ const A=[...document.querySelectorAll('*')]; let r=[]; if(d===0) window.N1=new Set(A); if(d===1) window.N2=A.filter(e=>!N1.has(e)); if(d===2) r=N2.filter(e=>e.isConnected&&!e.parentNode.closest('body *')||e.isConnected&&!N2.includes(e.parentNode)); return [document.getAnimations().length, A.length, r.length, r.slice(0,6).map(e=>e.tagName+'.'+(e.getAttribute('class')||e.id||'')+' in '+(e.parentNode.id||e.parentNode.getAttribute('class')||e.parentNode.tagName))]; }""", d))
    print(f'{len(K)} Karten je Durchgang; Animationen {[z[0] for z in Z]}, Knoten {[z[1] for z in Z]}, aus Runde 2 liegen geblieben {Z[2][2]} {Z[2][3]}'); await b.close()
    chk('nichts bleibt liegen', Z[2][2] < max(3, .5 * len(K)), Z[2]); chk('kein Zuwachs Animationen', Z[-1][0] - max(z[0] for z in Z[:-1]) < 8, Z)
RIM = """()=>{ let R=[]; for(const d of document.querySelectorAll('.ca-rim')){ if(+getComputedStyle(d).opacity<.12) continue; const u=heroList().concat(S.enemies).find(x=>x===d._of), q=d.querySelector('svg'), s=u&&u.el&&(u.el.querySelector('.sprite>svg:not(.hr-old)')); if(!u||!q||!s||u.dead) continue; const P=z=>[...z.querySelectorAll('[data-hp]')].filter(e=>!e.closest('.a3-sh,.ca-in')), A=u.hero?P(s):[], B=u.hero?P(q):[]; let m=0, w='';
  const cmp=(a,b,n)=>{ const x=a.getScreenCTM(), y=b.getScreenCTM(); if(!x||!y) return; let bb; const X=[...a.querySelectorAll('.ca-in')], V=X.map(e=>e.style.display); X.forEach(e=>e.style.display='none'); try{ bb=a.getBBox(); }catch(e){ return; }finally{ X.forEach((e,i)=>e.style.display=V[i]); } if(!bb.width&&!bb.height) return; for(const [px,py] of [[bb.x,bb.y],[bb.x+bb.width,bb.y+bb.height]]){ const D=Math.hypot(x.a*px+x.c*py+x.e-y.a*px-y.c*py-y.e, x.b*px+x.d*py+x.f-y.b*px-y.d*py-y.f); if(D>m){ m=D; w=n; } } };
  if(A.length&&A.length===B.length) A.forEach((e,i)=>cmp(e,B[i],e.dataset.hp)); else { const x=s.getBoundingClientRect(), y=q.getBoundingClientRect(); m=Math.max(Math.hypot((x.left+x.right-y.left-y.right)/2,(x.top+x.bottom-y.top-y.bottom)/2), Math.abs(x.width-y.width)/2, Math.abs(x.height-y.height)/2); w='figur'; } R.push([Math.round(m*10)/10, u.hero?(u===heroList()[0]?'Held':'Mitheld'):'Gegner', w]); } return R; }"""
async def saum(p):     # liegt der Farbsaum in jedem Bild auf seiner Figur? Abweichung in Bildpunkten zwischen Koerperteil und Abbild
    b, pg = await fight(p, 1); K = os.environ['CARDS'].split(',') if os.environ.get('CARDS') else await pg.evaluate(CARDS_, [SP]); LIM = {'Gegner': 3, 'Mitheld': 6, 'Held': 6}; W = {}; n = 0
    for k in K:
        await reset(pg, {'card': k})
        for i in range(48):
            await steps(pg, 33.3, 16.67)
            for m, wer, teil in await pg.evaluate(RIM):
                n += 1
                if teil == 'brR' and SP == 'barbarian' and m < 16: continue     # rechter Zopf der Barbarin: liegt immer vor Wange und Schulter, sein Saum ist nie zu sehen (vergroessert geprueft, bis 14 px)
                if m > W.get((k, wer), (-1,))[0]: W[k, wer] = (m, teil, round(i * 33.3))
    await b.close(); L = sorted(((v, k) for k, v in W.items()), reverse=True); print(n, 'Saumbilder geprueft,', len({k for k, _ in W}), 'Karten mit Saum; groesste Abweichung', [(k, w, *v) for v, (k, w) in L[:8]]); chk('Saum liegt auf der Figur', all(v[0] <= LIM[w] for v, (k, w) in L), f"{sum(v[0] > LIM[w] for v, (k, w) in L)} ueber der Grenze")
async def main():
    async with async_playwright() as p: await {'zeit': zeit, 'sonder': sonder, 'vier': vier, 'last': last, 'saum': saum}[MODE](p)
    chk('keine Fehler', not ERR, ERR[:4]); print(MODE, 'ok' if not FAIL else 'FEHLER', OK[0], 'bestanden,', len(FAIL), 'nicht')
asyncio.run(main()); sys.exit(bool(FAIL))
