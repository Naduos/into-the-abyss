#!/usr/bin/env python3
"""Kosten der Kartenanimationen, unabhängig von der Last des Rechners: feste Bildfolge (Uhr von Hand, 48 Bilder zu 33 ms), 4 Helden, je Karte im Wechsel mit und ohne Animation.
Gemessen werden die ausgeführten Prozessorbefehle aller Browserprozesse (Skript, Stil, Malen, Rastern, Zusammensetzen) in Millionen je Bild. Rechenzeit taugt nicht: laufen
nebenher andere Programme, schwankt sie um das Doppelte. Mit --schritte zusätzlich die Rechenzeit je Zeichenschritt in ms (nur zur Einordnung).
  GAME=/tmp/x/g.html card_anim_cost.py <subklasse> <held> [--cards a,b] [--n 4] [--max 75] [--party 4] [--out x.json] [--files klasse]     (--files: Datei noch nicht eingebaut, wird geladen)
  GAME=/tmp/x/g.html card_anim_cost.py <subklasse> <held> --bausteine [gleam,rim,…]                                                    einzelne Bausteine gegen eine leere Haltung
Dazu höchstens gleichzeitig: Animationen, Filter, Masken, eigene Ebenen, Knoten in Abbildern. Karten über --max (Mehrkosten in Prozent der Grundlast ohne Animation) werden gemeldet, Rückgabe 1."""
import argparse, asyncio, collections, ctypes, json, os, statistics as st, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import struct
import hero_atk_view as V
from playwright.async_api import async_playwright
A = argparse.ArgumentParser(); A.add_argument('spec'); A.add_argument('hero'); A.add_argument('--cards'); A.add_argument('--n', type=int, default=4); A.add_argument('--max', type=float, default=75); A.add_argument('--party', type=int, default=4); A.add_argument('--out'); A.add_argument('--files'); A.add_argument('--echt', action='store_true', help='Echtzeit statt Uhr von Hand (streut staerker, zeigt die Bildrate)'); A.add_argument('--schritte', action='store_true'); A.add_argument('--bausteine', nargs='?', const='', help='statt Karten die Bausteine einzeln messen, gegen eine leere Haltung (optional: Namen mit Komma)'); A.add_argument('--bilder', type=int, default=48); a = A.parse_args()
BLK = {'gleam': "F.gleam('shield',['M100 80 Q113 76 126 80 Q128 104 113 124 Q98 104 100 80','M113 82 V118 M104 96 H122'],{A:[113,124],B:[113,76],ms:1400,t:-100})", 'gleam_torso': "F.gleam(['torso','body'],['M44 70 Q62 78 80 70','M50 84 L62 100 L74 84'],{A:[62,120],B:[62,60],ms:1400,t:-100})", 'on': "F.on(['torso','body'],'<path d=\"M44 70 Q62 90 80 70 L76 110 H48Z\" fill=\"url(#ca-gold)\" stroke=\"#140b12\" stroke-width=\"2\"/>',{ms:1400,t:-100})", 'grow': "F.grow(['torso','body'],[[40,70,-50,26],[50,60,-20,26],[62,58,0,28],[74,60,20,26],[84,70,50,26]],{ms:1400,t:-100,under:1})", 'creep': "F.creep('shield',CAP.vine([[100,120],[128,100],[96,84],[122,74]],{n:16}),{ms:400,hold:900,t:-100})", 'rim': "F.rim({c:'gold',ms:1400,t:-100})", 'rim4': "c.team.forEach(u=>c.fr(u).rim({c:'gold',ms:1400,t:-100}))", 'sweep': "F.sweep({c:'gold',ms:1400,t:-100})", 'sweep4': "c.team.forEach(u=>c.fr(u).sweep({c:'gold',ms:1400,t:-100}))", 'echo': "F.echo([[0,30,0,0,1,0],[.2,50,0,0,1,.8],[.8,60,0,0,1,.8],[1,70,0,0,1,0]],1400,{c:'violet',t:-100})", 'pool': "F.pool({ms:1400,t:-100})", 'swirl': "F.swirl({ms:1200,n:6,t:-100})", 'stream': "F.stream([80,90],[-40,90],{ms:900,tail:400,lift:30,t:-100})", 'seq': "F.seq(CAP.vine([[20,157],[0,90],[120,90],[110,40]],{n:20}),{ms:400,hold:900,t:-100,b:1})", 'tower': "[-10,30,95,135].forEach(x=>F.rise(CAP.tower(30,110),x,157,{ms:1400,t:-100,b:1}))", 'glow': "F.mv(CAP.glow(90),[[0,62,90,0,.4,0],[.3,62,90,0,1,1],[.7,62,90,0,1.1,1],[1,62,90,0,1.2,0]],1400,{t:-100,b:1})", 'relic_filter': "F.mv(F.relic('shield',[113,98],'gold'),[[0,113,98,0,1,0],[.2,140,60,20,1.2,1],[.8,150,50,40,1.2,1],[1,160,40,60,1,0]],1400,{t:-100})", 'ring': "[0,200,400,600,800].forEach(t=>F.ring(62,100,3,'#ffd35a',{t}))", 'debris': "[0,300,600].forEach(t=>F.debris(62,100,{n:10,dir:270,spread:220,v:60,g:20,sh:['spark'],col:['#ffe39a'],t}))"}
PREPB = "()=>{ const D=CANIM.DEF[SPEC0], K0=Object.keys(D).find(k=>!D[k].atk&&CARDS[k].type!=='attack'), o=D[K0]; window.BLK=''; let off=0; D[K0]={key:K0,p:'guard',fx(c){ const F=c.me; if(!off) eval(BLK); }}; const F0=window.CSTPLAY; window.CSTOFF=(k,v)=>{ off=v; BLK=k; }; window.CSTPLAY=()=>F0(K0); }"
PREP = r"""()=>{ const D=CANIM.DEF, st={}; window.CSTOFF=(k,off)=>{ for(const s in D){ const c=HATK.SPEC[s]&&HATK.SPEC[s].clips; if(off){ if(D[s][k]){ st[s+k]=D[s][k]; delete D[s][k]; } if(c&&c['ca_'+k]){ st['c'+s+k]=c['ca_'+k]; delete c['ca_'+k]; } } else { if(st[s+k]) D[s][k]=st[s+k]; if(st['c'+s+k]) c['ca_'+k]=st['c'+s+k]; } } };
 window.CSTPLAY=k=>{ const h=heroList().find(x=>x.spec===SPEC0); heroList().forEach(x=>{ x.block=0; x.hp=Math.round(x.maxHp*.7); for(const s in x.status) delete x.status[s]; }); h.status.thorns=6; h.energy=8; S.enemies.forEach(e=>{ e.dead||(e.hp=e.maxHp=5000,e.block=0,e.status={}); }); h.hand.length=0; h.hand.push({key:k,id:'c'+Math.random(),gems:[]}); S.busy=false; heroList().concat(S.enemies).forEach(updateUnit); renderHand(); const o=heroList().find(x=>x!==h)||h; playCard(h,0,CARDS[k].allyTarget?o:alive()[0]); }; }"""
# feste Bildfolge: Uhr von Hand (hero_atk_view.py), nach jedem Schritt ein echtes Bild. So wird mit und ohne gleich oft gezeichnet, egal wie ausgelastet der Rechner ist
FRAME = "const fr=()=>new Promise(r=>RAF0(()=>RAF0(r)));"
RUN = "async([k,N])=>{ "+FRAME+" CSTPLAY(k); await CLK.step(.01); for(let i=0;i<N;i++){ await CLK.step(33.3); await fr(); } return N; }"
# Echtzeit: Bewegungen laufen im Zusammensetzer. Gegenprobe 23.12.: gleiche Verhaeltnisse wie von Hand, aber viel mehr Streuung
RUNE = "async([k,N])=>{ CSTPLAY(k); const t0=performance.now(); let n=0; await new Promise(r=>{ (function f(){ n++; performance.now()-t0<N*33.3?RAF0(f):r(); })(); }); return n; }"
IDLEE = "async()=>{ for(let i=0;i<100&&(i<12||busy()||document.querySelector('.ca-l,.ca-in'));i++) await new Promise(r=>setTimeout(r,50)); }"
IDLE = "async()=>{ "+FRAME+" for(let i=0;i<200&&(i<30||busy()||document.querySelector('.ca-l,.ca-in'));i++) await CLK.step(50); await fr(); await fr(); }"
CNT = r"""async([k,N])=>{ const M={anim:0,filter:0,mask:0,ebenen:0,abbild:0}; CSTPLAY(k); for(let i=0;i<N/2;i++){ if(HAND) await CLK.step(66); else await new Promise(r=>setTimeout(r,66)); const Q=[...document.querySelectorAll('.ca-l,.ca-in')], E=Q.flatMap(x=>[x,...x.querySelectorAll('*')]), q={anim:document.getAnimations().filter(x=>{const t=x.effect&&x.effect.target;return t&&t.closest&&t.closest('.ca-l,.ca-in');}).length, filter:E.filter(e=>e.style&&e.style.filter&&e.style.filter!=='none').length, mask:E.filter(e=>(e.getAttribute('mask')||e.tagName==='clipPath'||(e.style&&(e.style.maskImage||e.style.clipPath)))).length, ebenen:E.filter(e=>e.style&&e.style.willChange).length, abbild:E.filter(e=>e.tagName==='svg').reduce((s,e)=>s+(e.querySelector('[data-hp]')?e.querySelectorAll('*').length:0),0)}; for(const i in q) M[i]=Math.max(M[i],q[i]); } return M; }"""
def zaehler():     # perf_event_open: Befehle dieses Prozesses und aller Kinder (Browser), ohne Kern
    b = bytearray(128); struct.pack_into('IIQ', b, 0, 0, 128, 1); struct.pack_into('Q', b, 40, 2 | 32 | 64); fd = ctypes.CDLL(None).syscall(298, (ctypes.c_char * 128).from_buffer(b), 0, -1, -1, 0)
    if fd < 0: sys.exit('Befehlszaehler nicht verfuegbar (perf_event_paranoid > 2 oder virtuelle Maschine ohne Zaehler)')
    return lambda: struct.unpack('Q', os.read(fd, 8))[0] / 1e6
async def main():
    ins = zaehler(); idle = IDLE if (not a.echt) else IDLEE
    async with async_playwright() as p:
        V.CLOCK = 'window.RAF0=requestAnimationFrame.bind(window);' + V.CLOCK; err = []; V.CLOCK = V.CLOCK.replace('window.CLK={ on(){', 'window.CLK={ off(){ man=false; const q=Q,r=R; Q=[]; R=[]; q.forEach(x=>st(x.f,Math.max(0,x.at-vt))); r.forEach(x=>raf(x.f)); for(const a of document.getAnimations()) a.play(); document.querySelectorAll("svg").forEach(s=>{ try{ s.unpauseAnimations(); }catch(e){} }); }, on(){'); b, pg = await V.open_game(p, {'biome': 'forest', 'party': [a.hero] + [x for x in ('mage', 'ranger', 'singer', 'knight') if x != a.hero][:a.party - 1], 'specs': [a.spec], 'foes': ['oakshield', 'dewlily', 'reedarcher'], **({'atk': []} if not a.files else {})}); c = pg.context; pg.on('pageerror', lambda e: err.append(str(e)[:200]))
        if a.files: await pg.add_script_tag(content='\n'.join(open(V.C30 + 'card_anim/' + f + '.js').read() for f in a.files.split(',')))
        await pg.evaluate('s=>{window.SPEC0=s}', a.spec); await pg.evaluate(PREP); await pg.evaluate('OPT.light=2'); await pg.evaluate('()=>{ if(!%d) CLK.off(); }' % (not a.echt)); GR = {'FunctionCall': 'skript', 'UpdateLayoutTree': 'stil', 'Layout': 'stil', 'PrePaint': 'malen', 'Paint': 'malen', 'Layerize': 'malen', 'Commit': 'malen', 'RasterTask': 'raster', 'Display::DrawAndSwap': 'bild'}
        async def lauf(k):
            S = collections.Counter()
            if a.schritte: await b.start_tracing(page=pg, categories=['devtools.timeline', 'disabled-by-default-devtools.timeline', 'cc', 'viz'])
            x = ins(); N = await pg.evaluate(RUN if (not a.echt) else RUNE, [k, a.bilder]); S['summe'] = (ins() - x) / N; S['fps'] = round(N / (a.bilder * .0333))
            for e in json.loads(await b.stop_tracing())['traceEvents'] if a.schritte else []:
                if e.get('ph') == 'X' and e['name'] in GR: S[GR[e['name']]] += e.get('tdur', 0) / 1000 / a.bilder
            return S
        if a.bausteine is not None: await pg.evaluate(PREPB)
        K = [k for k in BLK if not a.bausteine or k in a.bausteine.split(',')] if a.bausteine is not None else a.cards.split(',') if a.cards else await pg.evaluate("s=>Object.keys(CANIM.DEF[s])", a.spec); R = {}
        for k in K[:1] * 2: await pg.evaluate('([k,o])=>CSTOFF(k,o)', [BLK.get(k, k), 0]); await pg.evaluate(idle); await lauf(BLK.get(k, k))     # aufwaermen
        for k in K:
            V0, V1 = [], []; nm = k; k = BLK[k] if a.bausteine is not None else k
            for i in range(a.n):
                for off in ((0, 1) if i % 2 else (1, 0)):
                    await pg.evaluate('([k,o])=>CSTOFF(k,o)', [k, off]); await pg.evaluate(idle); (V0 if off else V1).append(await lauf(k))
                    await pg.evaluate('([k,o])=>CSTOFF(k,o)', [k, 0])
            await pg.evaluate(idle); cn = await pg.evaluate(CNT.replace('HAND', str(int(not a.echt))), [k, a.bilder]); m = lambda L, q: min(v[q] for v in L)     # die Arbeit springt zwischen festen Stufen (Hintergrundtiere, Aufwaermen): der kleinste Wert ist auf etwa 1 % wiederholbar
            R[nm] = r = {**{q: round(m(V1, q) - m(V0, q), 2) for q in ('skript', 'stil', 'malen', 'raster', 'bild')}, 'mehr': round(m(V1, 'summe') - m(V0, 'summe'), 2), 'ohne': round(m(V0, 'summe'), 1), **cn}
            T1 = f"Skript {r['skript']:5.2f} Stil {r['stil']:5.2f} Malen {r['malen']:5.2f} Rastern {r['raster']:5.2f} Bild {r['bild']:5.2f} | " if a.schritte else ''; r['streu'] = round(max(max(v['summe'] for v in L) - min(v['summe'] for v in L) for L in (V0, V1)), 1)
            print(f"{nm:18s} mehr {r['mehr']:6.1f} ({r['mehr'] / r['ohne'] * 100:3.0f} %) Streuung {r['streu']:4.1f} | {T1}Anim {cn['anim']:3d} Filter {cn['filter']} Masken {cn['mask']:3d} Ebenen {cn['ebenen']:2d} Abbild {cn['abbild']:4d} | ohne {r['ohne']} | fps {max(v['fps'] for v in V0)}->{max(v['fps'] for v in V1)}", flush=True)
        await b.close(); 
        if a.out: json.dump(R, open(a.out, 'w'))
        T = [k for k in R if R[k]['mehr'] / R[k]['ohne'] * 100 > a.max]; print(f"Mittel {st.mean(r['mehr'] for r in R.values()):.2f}, hoechstens {max(r['mehr'] for r in R.values()):.2f} Mio. Befehle je Bild; ueber {a.max:.0f} %: {T}; Fehler {err[:2]}"); print('kosten', 'ok' if not T and not err else 'FEHLER'); sys.exit(bool(T or err))
asyncio.run(main())
