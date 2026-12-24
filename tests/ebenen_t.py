#!/usr/bin/env python3
"""Ebenen der Kartenanimationen (Regel 8b): wie viel vom Effekt einer Karte ist trotz Helden und Gegnern zu sehen, und deckt er Gesicht oder HP-Leiste zu?
  GAME=/tmp/x/g.html python3 tests/ebenen_t.py <subklasse> [--cards a,b] [--foes a,b,c | --boss] [--biome forest] [--teil 0/3] [--aus out.jsonl] [--pre code] [--step 100] [--bis 1300] [--grenze .6]
Haelt alle --step ms an und vergleicht vier Bilder auf leerem Grund: mit und ohne Effekt, jeweils mit und ohne Figuren (ohne beides ist der Grund einfarbig, das Bild entfaellt).
  Anteil = Effektflaeche, die trotz Figuren zu sehen ist / Effektflaeche ohne Figuren. Hauptmoment = groesste Effektflaeche, gewertet wird er mit je zwei Zeitpunkten davor und danach, getrennt links (Helden) und rechts (Gegner).
  tief = am Hauptmoment der Anteil im unguenstigsten zusammenhaengenden Stueck ab 12 % der Effektflaeche: das Motiv selbst kann verdeckt sein, waehrend Funken daneben zaehlen.
  Gesicht und HP-Leiste: Zeit in ms, in der mehr als 35 % (Gesicht) bzw. 25 % (Leiste) hinter dem Effekt liegen. Gesicht der Gegner geschaetzt (oberes Bilddrittel, Mitte).
Farbsaum (.ca-rim), Lichtband (Maske) und alles schwach Deckende zaehlen nicht. Zahlen, Leisten und Hintergrund sind beim Messen ausgeblendet. Die Zahl entscheidet nicht allein: alles unter --grenze im Spiel ansehen (tools/card_anim_view.py mit "peaks").
Je Karte eine Zeile JSON nach --aus, schon gemessene Karten werden uebersprungen. Rueckgabe 1, wenn Karten unter der Grenze liegen."""
import argparse, asyncio, io, json, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))) if os.path.exists(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'tools')) else '/home/claude/dev', 'tools'))
import card_anim_view as C, hero_atk_view as V, numpy as np
from PIL import Image
from playwright.async_api import async_playwright
GRUND = (122, 106, 128); FX = '.ca-l,.ca-l *,.gxl,.gxl *'; FG = '.unit .sprite,.unit .sprite *'
CSS = {'': '', 'leer': f"html,body{{background:rgb{GRUND}!important}}body,body *{{visibility:hidden!important}}body *:not(:is({FX})){{transition:none!important}}"}     # ohne transition:none blieben die Energiekugeln (transition:all) je nach Rechnerlast im ersten Bild stehen und zaehlten als Effekt
def css(fig, fx, bars=0):
    s = CSS['leer']; on = '{visibility:visible!important}'
    if fig: s += FG + on
    if fx: s += FX + on
    else: s += FX + '{visibility:hidden!important}'
    if bars: s += '.unit .bars,.unit .bars *' + on
    return s + '.ca-rim,.ca-rim *,.ca-l [style*="mask-image"],.ca-l [style*="mask-image"] *{visibility:hidden!important}'
ZU = "{ delete h.m2pick; const q=document.querySelector('#m2Pick'); if(q) q.remove(); if(h.spec==='celestial'&&h.m2) h.m2.wrath=0; } "     # offene Auswahl schliessen; Celestial im Zorn mit --pre 'h.m2.wrath=1'
SET = "m=>{ let s=document.getElementById('ebCss'); if(!s){ s=document.createElement('style'); s.id='ebCss'; document.head.appendChild(s); } s.textContent=m; }"
WO = """()=>{ const r=(e,a,b,c,d)=>{ if(!e) return null; const q=e.getBoundingClientRect(); return q.width?[q.left+q.width*a,q.top+q.height*b,q.width*c,q.height*d]:null; }, U=heroList().concat(S.enemies.filter(e=>!e.dead));
  return U.map(u=>{ const s=u.el.querySelector('.sprite > svg.hr-fig:not(.hr-old)')||u.el.querySelector('.sprite > svg')||u.el.querySelector('.sprite'), h=u.hero&&s.querySelector('[data-hp="head"]'), b=u.el.querySelector('.bars .hp,.bars .hpbar,.bars'); return {h:u.hero?1:0, f:h?r(h,.25,.35,.55,.5):r(s,.3,.12,.4,.28), b:r(b,0,0,1,1), s:r(s,0,0,1,1)}; }); }"""
SAAT = "k=>{ let s=7; for(const q of k) s=Math.imul(s^q.charCodeAt(0),16777619)>>>0; Math.random=()=>{ s=(s+0x6D2B79F5)|0; let t=Math.imul(s^s>>>15,1|s); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }"
def stuecke(M):     # zusammenhaengende Flaechen auf grobem Raster (4 Punkte), ohne scipy
    h, w = (M.shape[0] // 4) * 4, (M.shape[1] // 4) * 4; G = M[:h, :w].reshape(h // 4, 4, w // 4, 4).sum((1, 3)) > 5; L = np.zeros(G.shape, int); n = 0
    for y, x in zip(*np.nonzero(G)):
        if L[y, x]: continue
        n += 1; st = [(y, x)]; L[y, x] = n
        while st:
            a, b = st.pop()
            for c, d in ((a + 1, b), (a - 1, b), (a, b + 1), (a, b - 1)):
                if 0 <= c < G.shape[0] and 0 <= d < G.shape[1] and G[c, d] and not L[c, d]: L[c, d] = n; st.append((c, d))
    return np.kron(L, np.ones((4, 4), int)), n
async def starten(p, o):     # wie V.open_game, aber der Kampf entsteht schon unter der angehaltenen Uhr: Ruhebewegungen, Lichtkanten und Zufall sind in jedem Lauf gleich
    F, S, V.FIGHT, V.SETUP = V.FIGHT, V.SETUP, '()=>0', '()=>0'
    try: b, pg = await V.open_game(p, o)
    finally: V.FIGHT, V.SETUP = F, S
    await pg.evaluate(SAAT, 'start'); await pg.evaluate("([f,o])=>{ window.__da=0; eval('('+f+')')(o).then(()=>{ window.__da=1; }); }", [F, {'biome': 'forest', **o}])
    for i in range(150):
        await pg.evaluate('()=>SCHRITT(33)')
    assert await pg.evaluate('()=>window.__da'), 'Kampf nicht gestartet'
    await pg.evaluate(S, o); await pg.evaluate('()=>CLK.on()')
    for i in range(30): await pg.evaluate('()=>SCHRITT(33)')
    return b, pg
async def main():
    ap = argparse.ArgumentParser(); A = ap.add_argument; A('spec'); A('--cards'); A('--foes', default='oakshield,dewlily,reedarcher'); A('--boss', action='store_true'); A('--biome', default='forest'); A('--teil'); A('--aus'); A('--pre'); A('--step', type=float, default=130); A('--bis', type=float, default=1300); A('--grenze', type=float, default=.6); a = ap.parse_args()
    HERO = {'knight': 'templar barbarian gladiator', 'assassin': 'thief assassin deathbringer', 'ranger': 'deadeye stormweaver rift', 'mage': 'celestial elemental druid', 'singer': 'dissrapper melody popidol', 'brawler': 'knockout drunkmaster nightfighter', 'eldritch': 'dreamweaver acolyte tidecaller', 'soulbinder': 'chainweaver runebinder soulforger'}; hero = next(k for k, v in HERO.items() if a.spec in v.split())
    k = .5; o = {'party': [hero, 'mage' if hero != 'mage' else 'knight'], 'specs': [a.spec], 'biome': a.biome, 'scale': k, 'crop': [0, 40, 1280, 540]}; o.update({'boss': 1} if a.boss else {'foes': a.foes.split(',')}); done = {json.loads(l)['k'] for l in open(a.aus)} if a.aus and os.path.exists(a.aus) else set(); low = 0
    # gleiche Ausgangslage in jedem Lauf: feste Uhr, Ruhebewegungen am Anfang, gleicher Zufall je Karte (sonst haengt die Atemphase von der Ladezeit ab)
    for u, v in (('on(){ vt=pn();', 'on(){ if(!man) vt=1e5;'), ('d0=dn()-vt;', 'd0=17e11;'), ('t:dt==null?+c||0:0', 't:0'), ('try{ s.pauseAnimations(); }', 'try{ s.pauseAnimations(); s.setCurrentTime(0); }')):
        assert V.CLOCK.count(u) == 1, 'Uhr in hero_atk_view.py geaendert: ' + u
        V.CLOCK = V.CLOCK.replace(u, v)
    # onfinish und finished feuern erst beim naechsten echten Bild: nach jedem Schritt zwei Bilder abwarten, sonst raeumt das Spiel je nach Rechnerlast einen Schritt frueher oder spaeter auf
    V.CLOCK = '(' + SAAT + ')("laden");window.RAF0=requestAnimationFrame.bind(window); window.SMT=new Map(); window.SCHRITT=async s=>{ await CLK.step(s); document.querySelectorAll(\'svg\').forEach(e=>{ if(e.ownerSVGElement) return; let z=SMT.get(e); if(z===undefined){ z=e.querySelector(\'animate,animateTransform,animateMotion,set\')?0:-1; if(z===0) e.pauseAnimations(); } else if(z>=0) z+=s/1000; SMT.set(e,z); if(z>=0) e.setCurrentTime(z); }); for(let i=0;i<2;i++) await new Promise(r=>RAF0(r)); };' + V.CLOCK
    async with async_playwright() as p:
        b, pg = await starten(p, o); K = a.cards.split(',') if a.cards else await pg.evaluate("([s,h])=>[...new Set([...Object.keys(CANIM.DEF[s]||{}),...Object.keys(CANIM.DEF[h]||{})])].filter(k=>CARDS[k]&&(!CARDS[k].spec||CARDS[k].spec===s))", [a.spec, hero])
        if a.teil: i, n = map(int, a.teil.split('/')); K = K[len(K) * i // n:len(K) * (i + 1) // n]
        async def im(m): await pg.evaluate(SET, m); return np.asarray(Image.open(io.BytesIO(await pg.screenshot(type='png', clip=dict(x=0, y=40, width=1280, height=540)))).convert('RGB')).astype(int)
        def cut(M, r):
            if not r: return None
            x, y, w, h = r[0] * k, (r[1] - 40) * k, r[2] * k, r[3] * k; q = M[max(0, int(y)):int(y + h), max(0, int(x)):int(x + w)]; return q if q.size else None
        for c in K:
            if c in done: continue
            await pg.evaluate("()=>{ const b=document.querySelector('#bmSkip'); if(b) b.click(); }"); await pg.evaluate(SAAT, c); nm = await pg.evaluate(C.PLAY, {'spec': a.spec, 'card': c, 'block': 12, 'hp': 5000, 'pre': ZU + (a.pre or '')}); await pg.evaluate('()=>SCHRITT(.01)'); t = 0; P = []; gh = {}; hp = {}
            while t < a.bis:
                for _ in range(3): await pg.evaluate('s=>SCHRITT(s)', a.step / 3)
                t += a.step; f = await im(css(0, 1)); F = np.abs(f - GRUND).sum(2) > 70; n = int(F.sum())
                if n < 40:
                    P.append((round(t), 0, 0, 0, 0, None))
                    if t > 750 and len(P) > 3 and not any(q[2] + q[4] for q in P[-3:]) and any(q[2] + q[4] for q in P): break     # Effekt ist vorbei
                    continue
                x, y = await im(css(1, 1)), await im(css(1, 0)); W = await pg.evaluate(WO); D = np.abs(x - y).sum(2) > 24; Z = F & D; hx = [u['s'] for u in W if u['h'] and u['s']]; ex = [u['s'] for u in W if not u['h'] and u['s']]; m = int(((max(q[0] + q[2] for q in hx) if hx else 0) + (min(q[0] for q in ex) if ex else 1280)) / 2 * k); m = min(max(m, int(420 * k)), int(620 * k))
                P.append((round(t), int(Z[:, :m].sum()), int(F[:, :m].sum()), int(Z[:, m:].sum()), int(F[:, m:].sum()), (F, Z, m)))
                bars = 0
                for i, u in enumerate(W):
                    q = cut(D & F, u['f'])
                    if q is not None and q.mean() > .35: gh[i] = gh.get(i, 0) + a.step
                    q = cut(F, u['b']); bars |= q is not None and q.mean() > .25
                if bars:
                    x, y = await im(css(0, 1, 1)), await im(css(0, 0, 1)); D = np.abs(x - y).sum(2) > 40
                    for i, u in enumerate(W):
                        q = cut(D, u['b'])
                        if q is not None and q.mean() > .25: hp[i] = hp.get(i, 0) + a.step
            N = len([1 for u in W if u['h']]) if (W := await pg.evaluate(WO)) else 0
            def seite(z, g):
                j = max(range(len(P)), key=lambda i: P[i][g]); Q = P[max(0, j - 2):j + 3]; G = sum(q[g] for q in Q); return (None if P[j][g] < 120 else round(sum(q[z] for q in Q) / G, 2)), P[j][g], P[j][0], j
            H, E = seite(1, 2), seite(3, 4); tief = {}
            for nme, S, li in (('h', H, 1), ('g', E, 0)):
                if S[0] is None: continue
                F, Z, m = P[S[3]][5]; F = F.copy(); F[:, m:] &= not li; F[:, :m] &= bool(li); L, n = stuecke(F); F = F[:L.shape[0], :L.shape[1]]; Z = Z[:L.shape[0], :L.shape[1]]; T = F.sum(); w = 1
                if n: 
                    fa = np.bincount(L[F], minlength=n + 1); za = np.bincount(L[F & Z], minlength=n + 1); w = min([za[i] / fa[i] for i in range(1, n + 1) if fa[i] > .12 * T] or [1])
                tief[nme] = round(float(w), 2)
            r = {'k': c, 'n': nm[0], 'r': nm[1], 'held': H[0], 'heldF': round(H[1] / k / k), 'heldT': H[2], 'gegner': E[0], 'gegnerF': round(E[1] / k / k), 'gegnerT': E[2], 'tief': tief, 'gesicht': {('H' if i < N else 'G') + str(i if i < N else i - N): v for i, v in gh.items()}, 'hp': {('H' if i < N else 'G') + str(i if i < N else i - N): v for i, v in hp.items()}}
            if a.aus: open(a.aus, 'a').write(json.dumps(r) + '\n')
            bad = any(v is not None and v < a.grenze for v in (H[0], E[0])); low += bad; print(f"{c:22} Held {H[0]} Gegner {E[0]} tief {tief} Gesicht {r['gesicht']} HP {r['hp']}{'  ANSEHEN' if bad else ''}", flush=True)
            await pg.evaluate(SET, ''); await pg.evaluate("async ()=>{ for(let i=0;i<60;i++){ await SCHRITT(50); if(i>8&&!document.querySelector('.ca-l>div>*')&&!heroList().some(h=>HATK.busy(h))) break; } }")
        await b.close()
    print(a.spec, 'fertig,', low, 'unter', a.grenze); return 1 if low else 0
if __name__ == '__main__': sys.exit(asyncio.run(main()))
