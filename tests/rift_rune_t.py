#!/usr/bin/env python3
"""Runen auf Karten des Rift Archers: jede eigene und gemeinsame Karte mit jeder passenden Rune, die ihre Wirkung aendert (Sheltering, Mending, Breadth, Focus).
  GAME=/tmp/x/g.html python3 tests/rift_rune_t.py [rn_shelter,rn_mend,...|alle] [karten,...] [self|fremd]     self = auf sich selbst, fremd = ein anderer Held spielt die Karte (Wormhole)
  GAME=/tmp/x/g.html python3 tests/rift_rune_t.py koop [rn_shelter,...] [karten,...] [host|gast]               zwei Fenster, beide zeigen die Animation, Spielstand gleich
Geprueft wird Bild fuer Bild (50 ms): der Held spielt einen Clip, jede Figur, die Block, Heilung, Schaden oder Status bekommt, traegt zur Wirkzeit (-300 bis +450 ms) eine Zeichnung (Gegner bis zum sichtbaren Treffer, das Spiel rechnet den Schaden vorher),
keine andere Figur bekommt eine, bei Sheltering liegt nichts auf Gegnern (Schwaechungen daneben, z. B. Refraction Volley, zeigt das Spiel selbst), bei Mending ist das Motiv gruen statt violett, danach bleibt nichts stehen, keine Fehler."""
import asyncio, os, re, sys
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(os.path.dirname(H), 'tools')); R4 = ['rn_shelter', 'rn_mend', 'rn_wide', 'rn_focus']
LIST = "R=>{ const out=[]; for(const k in CARDS){ const d=CARDS[k]; if(k!=='sparkarrow'&&(!(d.spec==='rift'||d.char==='ranger'&&!d.spec)||d.noPool||d.tmp||d.token||!rfHasSlot({key:k}))) continue; for(const r of R) if(!rfFits({key:k,gems:[]},r)) out.push([k,r]); } return out; }"
PLAY = r"""([k,r,mode])=>{ const L=heroList(), rift=L.find(x=>x.spec==='rift'), h=mode==='fremd'?L.find(x=>x!==rift):rift, E=S.enemies.filter(e=>!e.dead), D=CARDS[k]; h.energy=8; L.forEach(x=>{ x.block=0; x.hp=Math.round(x.maxHp*.5); for(const s in x.status) delete x.status[s]; }); h.status.momentum=3; E.forEach(e=>{ e.hp=e.maxHp=5000; e.block=0; for(const s in e.status) delete e.status[s]; }); L.concat(E).forEach(updateUnit);
 h.hand.length=0; h.hand.push({key:k,id:'t'+Math.random(),gems:[],rune:rfNewRune(r)}); renderHand(); S.busy=false; const s=stats(h.hand[0]), hero=s.block||s.heal||s.rfTgt==='any'||(D.allyTarget||heroTargetable(D,h.hand[0]))&&!(s.dmg>0), o=L.filter(x=>x!==h).pop();
 window.__U=L.concat(E); window.__st0=__U.map(u=>[u.block||0,u.hp,JSON.stringify(u.status)]); window.__h=h; window.__s=s; playCard(h,0,hero?(mode==='self'?h:o):E[1]||E[0]); return D.name; }"""
# Angriffe: gezaehlt wird der Schaden, Status daneben (Portal, Mark) zeigt das Spiel selbst
SEE = r"""()=>{ const box=u=>{ const q=(u.el.querySelector('.sprite')||u.el).getBoundingClientRect(); return [q.left+q.width*.2,q.top+q.height*.25,q.right-q.width*.2,q.bottom]; }, B=__U.map(box), on=__U.map(()=>0), own=__U.map(()=>0), vio=[0,0]; let n=0;
 for(const d of document.querySelectorAll('.ca-l > div')){ if(+getComputedStyle(d).opacity<.3) continue; let a=1e9,b=1e9,c=-1e9,e=-1e9; for(const g of d.querySelectorAll('path,circle,ellipse,rect')){ const q=g.getBoundingClientRect(); if(q.width+q.height<3) continue; a=Math.min(a,q.left); b=Math.min(b,q.top); c=Math.max(c,q.right); e=Math.max(e,q.bottom); const m=/^#(..)(..)(..)$/.exec(g.getAttribute('fill')||''); if(m){ const [R,G,Y]=m.slice(1).map(v=>parseInt(v,16)), w=Math.sqrt(q.width*q.height), mx=Math.max(R,G,Y), mn=Math.min(R,G,Y); if(mx-mn>50&&mx>70){ if(Y===mx&&R>G+12) vio[0]+=w; else if(G===mx) vio[1]+=w; } } } if(c-a<4||c-a>2000) continue; n++;
  const x=(a+c)/2, y=(b+e)/2, U=d.closest('.unit'); __U.forEach((u,i)=>{ const q=B[i]; if(a<q[2]&&c>q[0]&&b<q[3]&&e>q[1]){ on[i]=1; if(U===u.el||x>q[0]&&x<q[2]&&y>q[1]&&y<q[3]) own[i]=1; } }); }
 return {n,on,own,vio,busy:HATK.busy(__h)?1:0,ch:__U.map((u,i)=>{ const o=__st0[i]; if(!u.hero&&(__s.rfShelter||__s.dmg>0)) return u.hp!==o[1]; if(u.hero&&__s.dmg>0) return u.hp!==o[1]||(u.block||0)!==o[0]; return (u.block||0)!==o[0]||u.hp!==o[1]||JSON.stringify(u.status)!==o[2]; }),hero:__U.map(u=>!!u.hero),me:__U.indexOf(__h)}; }"""
async def solo(runes, cards, mode):
    import hero_atk_view as V
    from playwright.async_api import async_playwright
    async with async_playwright() as p:
        party = ['ranger', 'mage', 'knight'] if mode != 'mitte' else ['mage', 'ranger', 'knight']
        b, pg = await V.open_game(p, {'party': party, 'specs': ['rift' if q == 'ranger' else None for q in party], 'biome': 'forest', 'foes': ['oakshield', 'dewlily', 'oakshield']}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200])); pg.on('console', lambda m: m.type == 'error' and 'ERR_' not in m.text and errs.append(m.text[:200]))
        L = [x for x in await pg.evaluate(LIST, runes) if (not cards or x[0] in cards) and not (mode == 'fremd' and x[0] == 'ra_shardfall' and x[1] == 'rn_mend')]; bad = 0; cnt = {}     # Shardfall mit Mending bleibt ein Angriff: der andere Held nimmt dort seinen eigenen Schlag
        for k, r in L:
            errs.clear(); name = await pg.evaluate(PLAY, [k, r, mode]); await pg.evaluate('()=>CLK.step(.01)'); F = []
            for i in range(23): F.append(await pg.evaluate(SEE)); await pg.evaluate('()=>CLK.step(50)')
            for _ in range(24): await pg.evaluate('()=>CLK.step(50)')
            for _ in range(12): await pg.evaluate('()=>CLK.step(100)')
            rest = await pg.evaluate("()=>[...document.querySelectorAll('.ca-l > div')].filter(e=>+getComputedStyle(e).opacity>.05).length"); M = []; N = len(F[0]['on']); me = F[0]['me']; hero = F[0]['hero']; t0 = {}
            for i in range(N):
                j = next((q for q, f in enumerate(F) if f['ch'][i]), None)
                if j is not None: t0[i] = j
            if not any(f['busy'] for f in F): M.append('Figur bewegt sich nicht')
            if not any(f['n'] for f in F): M.append('keine Zeichnung')
            for i, j in t0.items():
                if i == me and len(t0) > 1: continue
                if not any(f['on'][i] for f in F[max(0, j - 6):j + (10 if hero[i] else 20)]): M.append(f'{"Held" if hero[i] else "Gegner"} {i}: Wirkung bei {j * 50 - 160} ms ohne Zeichnung')
            for i in range(N):
                if i in t0 or i == me: continue
                q = sum(f['own'][i] for f in F)
                if q > 3 and (r == 'rn_shelter' or not hero[i]) or r == 'rn_shelter' and not hero[i] and q: M.append(f'{"Held" if hero[i] else "Gegner"} {i} ist nicht betroffen, traegt aber {q} Bilder lang eine Zeichnung')
            if r == 'rn_shelter' and any(not hero[i] for i in t0): M.append('Gegner bekommt Schaden')
            if r == 'rn_mend' and k != 'ra_shardfall':
                v, g = (sum(f['vio'][z] for f in F[6:14]) for z in (0, 1))
                if v > g * .45: M.append(f'wirkt violett ({v:.0f} zu {g:.0f} gruen)')
            if not t0: M.append('Karte ohne Wirkung')
            if rest: M.append(f'{rest} Teile bleiben stehen')
            M += errs[:2]; cnt[r] = cnt.get(r, 0) + 1
            if M: bad += 1; print(f'FEHLER {name} ({k}) {r}: ' + '; '.join(M), flush=True)
        await b.close(); print(f'{len(L)} Paare {cnt}, Modus {mode or "Mitspieler"}: {bad} fehlerhaft'); return bad
def koop(a):
    r = a[0].split(',') if a and a[0] != 'alle' else R4; src = open(os.path.join(H, 'card_anim_coop_t.py')).read(); z = "h.hand.push({key:k,id:'ct'+i,gems:[]})"; assert src.count(z) == 1; import subprocess; rc = 0; cards = a[1] if len(a) > 1 else ''; who = a[2] if len(a) > 2 else 'host'
    import tempfile
    for x in r:
        K = cards or ','.join(k for k, q in KO if q == x); f = os.path.join(H, f'_rift_rune_koop_{os.getpid()}.py'); open(f, 'w').write(src.replace(z, f"h.hand.push({{key:k,id:'ct'+i,gems:[],rune:rfNewRune('{x}')}})").replace("target:d.allyTarget?o.id:e.id", "target:(s=>s.block||s.heal||s.rfTgt==='any'||d.allyTarget)(stats(heroList().find(q=>q.id===H).hand[0]))?o.id:e.id"))
        try: print('Koop', x, flush=True); rc |= subprocess.run([sys.executable, f, 'rift', 'ranger', who, K]).returncode
        finally: os.remove(f)
    return rc
if __name__ == '__main__':
    A = sys.argv[1:]
    if A[:1] == ['koop']:
        async def lst():
            import hero_atk_view as V
            from playwright.async_api import async_playwright
            async with async_playwright() as p: b, pg = await V.open_game(p, {'party': ['ranger'], 'specs': ['rift'], 'biome': 'forest'}); q = await pg.evaluate(LIST, R4); await b.close(); return q
        KO = [] if len(A) > 2 and A[2] else asyncio.run(lst()); sys.exit(koop(A[1:]))
    sys.exit(1 if asyncio.run(solo(R4 if not A or A[0] == 'alle' else A[0].split(','), A[1].split(',') if len(A) > 1 and A[1] not in ('', 'alle') else None, A[2] if len(A) > 2 else '')) else 0)
