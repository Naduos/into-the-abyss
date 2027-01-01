#!/usr/bin/env python3
"""Sichtbare Spruenge: jeder Moment, in dem ein Teil schlagartig erscheint, verschwindet, die Ebene wechselt oder umspringt, mit der dabei sichtbar geaenderten Flaeche.
  sprung.py <spec|key[,key..]> [clip,clip..] [--ab 40] [--bild out.png]     z. B. SKIN=/pfad/celestial.js sprung.py celestial_s9,celestial_s9_wrath death
<spec> = alle Skins samt Gestalten; ohne Clips alle ausser den Angriffen (ATK=1 nimmt sie dazu, schnelle Hiebe melden dort viel Bewegung). Ausgabe je Stelle: Figur, Clip, Zeit, Flaeche (Einheiten^2, verdeckte Wechsel zaehlen nicht), Ort im Bild, Teile; "Vorlage" = die Grundfigur springt dort genauso.
--ab = kleinste gemeldete Flaeche, --bild = je Stelle die beiden 1/30-s-Bilder davor und danach in 150 px. Lider und Muender schalten mit Absicht hart und fehlen (GESICHT=1 zeigt sie).
So misst es: Bewegung im 1-ms-Takt, an jeder Sprungstelle dasselbe Bild mit den springenden Teilen vorher und nachher gerendert; Kanten schneller Bewegung (2 px) fallen heraus. Arme zaehlen nur, wenn sie auch ohne die Laufzeit-Bremse (tame) springen."""
import asyncio, io, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image
from playwright.async_api import async_playwright
import bogen
S, X0, Y0, BW, BH = 4, -33, -28, 190, 200
LISTE = """([k,cl,b])=>{ const F=HR6.FIG[k], C=F&&F.clips[cl]; if(!C) return null; const o=x=>x.op==null?1:x.op, L=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]), W=(a,b)=>Math.abs((((a||0)-(b||0))%360+540)%360-180);
 const spr=(a,b)=>!(!a||!b||o(a)<.03&&o(b)<.03)&&(Math.abs(o(a)-o(b))>.2||!!(a.P&&b.P)&&(L(a.P,b.P)>1.2||W(a.a,b.a)>4||Math.abs((a.sx??1)-(b.sx??1))>.12||Math.abs((a.sy??1)-(b.sy??1))>.12));
 const fr=HR6.frames(F,C,0,1000,false), ar=F.arms; let roh=fr; if(ar){ F.arms=0; try{ roh=HR6.frames(F,C,0,1000,false); }finally{ F.arms=ar; } }
 const out=[]; for(let i=1;i<fr.length;i++){ const w=[]; for(const p in fr[i]) if(spr(fr[i-1][p],fr[i][p])&&(!/^(arm|fore|hand|drp|elb|pau)[RL]$/.test(p)||spr(roh[i-1][p],roh[i][p]))) w.push(p); if(w.length) out.push([i,w]); } if(!b) window.FR=fr; return [out,fr.length,C.D]; }"""
BILD = """([k,i,w])=>{ let s=document.querySelector('svg.xx'); if(!s||s.dataset.k!==k){ document.body.innerHTML=FIGS(k,%d,%d,'%d %d %d %d'); s=document.querySelector('svg'); s.setAttribute('class','xx'); s.dataset.k=k; s.style.cssText='position:absolute;left:0;top:0'; }
 s.querySelectorAll('[data-hp]').forEach(e=>{ const p=e.dataset.hp, q=FR[w.includes(p)?i-1:i][p]; if(!q){ e.style.opacity=e.style.transform=""; return; } if(q.P){ const c=q.p||[0,0]; e.style.transform=`translate(${q.P[0]}px,${q.P[1]}px) rotate(${q.a||0}deg) skewX(${q.k||0}deg) scale(${q.sx??1},${q.sy??1}) translate(${-c[0]}px,${-c[1]}px)`; } e.style.opacity=q.op!=null?q.op:""; }); }""" % (BW * S, BH * S, X0, Y0, BW, BH)
def eng(d):
    for _ in range(2): d = d & np.roll(d, 1, 0) & np.roll(d, -1, 0) & np.roll(d, 1, 1) & np.roll(d, -1, 1)
    return d
async def main(a, ab, bild):
    ks = a[0].split(','); spec = bogen.spec_of(ks[0]); gesicht = bool(os.environ.get('GESICHT')); reihe = []
    async with async_playwright() as p:
        b, pg = await bogen.seite(p, spec, BW * S, BH * S)
        if ks == [spec]: ks = await pg.evaluate("s=>Object.keys(HR6.FIG).filter(k=>k.startsWith(s)&&/_s\\d+/.test(k))", spec)
        async def foto(k, i, w=()):
            await pg.evaluate(BILD, [k, i, list(w)]); return Image.open(io.BytesIO(await pg.screenshot())).convert('RGB')
        for k in ks:
            cls = a[1].split(',') if len(a) > 1 else await pg.evaluate("k=>HR6.FIG[k]?Object.keys(HR6.FIG[k].clips):[]", k); n = 0
            if len(a) < 2 and not os.environ.get('ATK'): cls = [c for c in cls if not c.startswith('a_')]
            for cl in cls:
                v = await pg.evaluate(LISTE, [bogen.base_key(k), cl, 1]) if bogen.base_key(k) != k else None; r = await pg.evaluate(LISTE, [k, cl, 0])
                if not r: print(k, cl, 'fehlt'); continue
                L, N, D = r; G = []
                for i, w in L:   # zusammenhaengende Stellen derselben Teile nur einmal
                    if G and i - G[-1][-1][0] < 3 and set(w) & set(G[-1][-1][1]): G[-1].append((i, w))
                    else: G.append([(i, w)])
                for g in G:
                    i, w = g[len(g) // 2]
                    if not gesicht and all(x in ('lid', 'mth', 'mth2', 'mth3', 'eyes') for x in w): continue
                    d = eng(np.abs(np.asarray(await foto(k, i), int) - np.asarray(await foto(k, i, w), int)).max(2) > 36); A = d.sum() / S / S
                    if A < ab: continue
                    y, x = np.nonzero(d); t = i * D / (N - 1); n += 1; alt = v and any(abs(j - i) < 12 and set(u) & set(w) for j, u in v[0])
                    print(f"{k} {cl} {t:.3f} s  {A:.0f}  x {x.min()/S+X0:.0f}..{x.max()/S+X0:.0f} y {y.min()/S+Y0:.0f}..{y.max()/S+Y0:.0f}  {' '.join(w)[:110]}{'  (Vorlage)' if alt else ''}", flush=True)
                    if bild:
                        q = (N - 1) / D / 30; j = int((i - .5) // q); reihe.append([(await foto(k, min(N - 1, round(m * q)))).resize((150, 158), Image.LANCZOS) for m in (j, j + 1)])
            print(f'== {k}: {n} Stellen ab {ab:g} in {len(cls)} Clips', flush=True)
        await b.close()
    if bild and reihe:
        o = Image.new('RGB', (1260, 162 * ((len(reihe) + 3) // 4)), '#556')
        for z, (q, r) in enumerate(reihe): X = z % 4 * 315; o.paste(q, (X, z // 4 * 162)); o.paste(r, (X + 152, z // 4 * 162))
        o.save(bild); print(bild)
if __name__ == '__main__':
    a = sys.argv[1:]; ab, bild = 40.0, None
    if '--ab' in a: i = a.index('--ab'); ab = float(a[i + 1]); del a[i:i + 2]
    if '--bild' in a: i = a.index('--bild'); bild = a[i + 1]; del a[i:i + 2]
    if not a: sys.exit(__doc__)
    with bogen.allein(): asyncio.run(main(a, ab, bild))
