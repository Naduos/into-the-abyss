"""Angriffsschlange (gxAtk): Treffer verschiedener Karten duerfen nie zusammen oder unter fremdem Namen gezeichnet werden, auch wenn die Anzeige stockt (verdecktes Fenster, Koop-Host im Hintergrund).
Bildstopp: requestAnimationFrame steht, Zeitgeber laufen weiter. Geprueft wird, dass jeder Treffer unter seiner Karte gezeichnet wird, nicht dass man ihn sieht:
ein Effekt, der waehrend des Stopps ablaeuft, wird gewollt nicht nachgeholt (kein Fehler). Je Subklasse: zwei Karten hintereinander auf verschiedene Ziele, zweimal dieselbe Karte, Flaechenschlag, toedlicher Treffer, dazu alles fluessig.
Dazu fuer jede Angriffskarte fluessig: jeder Treffer genau einmal gezeichnet, alle Schadenszahlen gezeigt.
usage: GAME=/tmp/x/g.html python3 tests/atk_schlange_t.py [subklasse ...]"""
import asyncio, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'tools'))
import hero_atk_view as V
from playwright.async_api import async_playwright
KL = {'knight': 'templar barbarian gladiator', 'brawler': 'knockout drunkmaster nightfighter', 'assassin': 'assassin thief deathbringer', 'eldritch': 'acolyte dreamweaver tidecaller', 'mage': 'celestial druid elemental', 'ranger': 'deadeye stormweaver rift', 'singer': 'dissrapper melody popidol', 'soulbinder': 'chainweaver runebinder soulforger'}
HELD = {s: h for h, l in KL.items() for s in l.split()}; SPS = sys.argv[1:] or list(HELD); FAIL = []; OK = [0]; ERR = []
LOG = """()=>{ window.Z=[]; window.TR=[]; window.DQ=[0,0]; const F=gxAtkFlush, A=gxAtk, D=gxDqRun, P=Array.prototype.push, n=c=>c?c.name:null, e=t=>S.enemies.indexOf(t);
 gxAtk=function(h,t){ const r=A.apply(this,arguments); if(r) TR.push([n(h._gxCard),e(t)]); return r; };
 gxAtkFlush=function(q){ Z.push([n(q.card),q.ts.map(e)]); return F.apply(this,arguments); };
 gxDqRun=function(u,x){ if(!x.done) DQ[1]++; return D.apply(this,arguments); };
 const R=window.requestAnimationFrame.bind(window); let W=[], zu=0; window.requestAnimationFrame=f=>zu?(W.push(f),0):R(f); window.STOPP=an=>{ zu=an; if(!an){ const w=W; W=[]; w.forEach(f=>R(f)); } };
 window.START=()=>{ const h=heroList()[0]; h.dead=false; h.hp=h.maxHp; h.block=0; for(const s in h.status) delete h.status[s]; S.enemies.forEach(x=>{ x.hp=x.maxHp=5000; x.block=0; x.status={}; delete x._dq; }); S.enemies.forEach(updateUnit); h.hand.length=0; Z.length=TR.length=0; };
 window.SPIEL=(k,i,tot)=>{ const h=heroList()[0], t=S.enemies[i]; if(tot) t.hp=1; h.energy=9; h.hand.length=0; h.hand.push({key:k,id:'q'+Math.random(),gems:[]}); S.busy=false; window.PEND=1; Promise.resolve(playCard(h,0,t)).finally(()=>{ window.PEND=0; }); };
 window.OFFEN=()=>S.enemies.reduce((a,x)=>a+(x._dq||[]).filter(q=>!q.done).length,0); }"""
def chk(n, ok, i=''):
    if ok: OK[0] += 1
    else: FAIL.append(n); print('FAIL', n, '|', str(i)[:300], flush=True)
async def lauf(pg, ms): await pg.evaluate("async m=>{ for(let t=0;t<m;t+=1000/60){ await CLK.step(1000/60); } }", ms)
async def karte(pg, k, i=0, tot=0):
    await pg.evaluate('([k,i,t])=>SPIEL(k,i,t)', [k, i, tot]); await pg.evaluate("async ()=>{ for(let i=0;i<500&&window.PEND;i++){ await CLK.step(1000/60); if(i%8===7) await new Promise(r=>{ const c=new MessageChannel(); c.port1.onmessage=r; c.port2.postMessage(0); }); } }"); return await pg.evaluate('window.PEND')
async def folge(pg, L, stopp):      # L = [(karte, ziel, toedlich)]; liefert Zeichnungen und Treffer
    await pg.evaluate('START()'); await pg.evaluate('n=>STOPP(n)', stopp)
    for x in L: await karte(pg, *x)
    await pg.evaluate('STOPP(0)'); await lauf(pg, 1500); return await pg.evaluate('()=>[Z.slice(),TR.slice(),OFFEN()]')
async def main():
    async with async_playwright() as p:
        for sp in SPS:
            OPT = {'foes': ['oakshield', 'dewlily', 'reedarcher'], 'party': [HELD[sp]], 'specs': [sp]}; b, pg = await V.open_game(p, OPT); pg.on('pageerror', lambda e: ERR.append(str(e)[:200])); await pg.evaluate(LOG)
            K = await pg.evaluate("([s,c])=>Object.keys(CARDS).filter(k=>{const d=CARDS[k];return d.type==='attack'&&!d.ax?.noPool&&(d.spec===s||(d.char===c&&!d.spec));})", [sp, HELD[sp]]); name = await pg.evaluate("K=>Object.fromEntries(K.map(k=>[k,CARDS[k].name]))", K); ein = []; fl = []
            for k in K:      # fluessig: Treffer gleich Zeichnungen
                await pg.evaluate('START()')
                if await karte(pg, k): await pg.evaluate('()=>{window.PEND=0}'); continue
                await lauf(pg, 700); z, t, o = await pg.evaluate('()=>[Z.slice(),TR.slice(),OFFEN()]')
                chk(f'{sp} {k} jeder Treffer einmal gezeichnet', sorted(map(str, {(a, x) for a, x in map(tuple, t)})) == sorted({str((a, x)) for a, l in z for x in l}) and sum(len(l) for _, l in z) <= len(t), (z, t)); chk(f'{sp} {k} alle Zahlen gezeigt', o == 0, o)
                if z == [[name[k], [0]]] and len(t) == 1 and not await pg.evaluate("k=>!!CARDS[k].random||/random/i.test(cardDesc({key:k,id:'x',gems:[]}))", k): ein.append(k)      # Zufallsziele (Spark Arrow) taugen nicht als Vorgabe
                elif len(z) == 1 and len(z[0][1]) == 3 and len(t) == 3: fl.append(k)
            if len(ein) < 2: print(f'  {sp}: nur {len(ein)} Einzelschlaege ueber die Schlange, Bildstopp-Teil entfaellt'); await b.close(); continue
            a, c = ein[0], ein[1]; n = 0
            for st in (0, 1):      # frischer Kampf: beim toedlichen Treffer faellt ein Gegner
                await b.close(); b, pg = await V.open_game(p, OPT); pg.on('pageerror', lambda e: ERR.append(str(e)[:200])); await pg.evaluate(LOG)
                s = 'Bildstopp' if st else 'fluessig'; F = [('Kartenwechsel', [(a, 0), (c, 1)], [[name[a], [0]], [name[c], [1]]]), ('gleiches Ziel', [(c, 0), (a, 0)], [[name[c], [0]], [name[a], [0]]]), ('dieselbe Karte', [(a, 0), (a, 1)], [[name[a], [0]], [name[a], [1]]]), ('toedlich', [(a, 0, 1), (c, 1)], [[name[a], [0]], [name[c], [1]]])]
                if fl: F.insert(3, ('Flaeche', [(fl[0], 0), (a, 0)], [[name[fl[0]], [0, 1, 2]], [name[a], [0]]]))
                for nm, L, soll in F: z, t, o = await folge(pg, L, st); chk(f'{sp} {nm} {s}', z == soll and o == 0, (z, soll, o)); n += 1
            print(f'{sp}: {len(K)} Angriffskarten, {len(ein)} Einzelschlaege, {len(fl)} Flaeche, {n} Folgen', flush=True); await b.close()
    chk('keine Fehler', not ERR, ERR[:4]); print('schlange', 'ok' if not FAIL else 'FEHLER', OK[0], 'bestanden,', len(FAIL), 'nicht'); sys.exit(bool(FAIL))
asyncio.run(main())
