#!/usr/bin/env python3
"""Kartenanimationen (ev2/c30/card_anim/*.js) im echten Kampf ansehen, Uhr von Hand (wie hero_atk_view.py). Sind sie noch nicht eingebaut, werden sie zur Laufzeit geladen.
  card_anim_view.py <plan.json> <out.png|out.mp4>     png = Bogen, mp4 = Video mit Kartenname und Seltenheit
plan: {"files":["templar"],"party":["knight"],"specs":["templar"],"cards":["shieldfaith",...],"step":80,"from":0,"to":900,"crop":[x,y,w,h],"zoom":1,"cols":8,"ally":1,"pre":"code","foes":[...],"gap":12,"hold":{karte:ms}}
"cards":"all" = alle Karten aus CANIM.DEF[spec]. "karte@rn_shelter" = Karte mit Rune (Rift). "ally":n = Ziel bei Heldenkarten (Platz in der Gruppe), "peak":ms = nur ein Bild je Karte (Übersicht); "peaks":{karte:ms}. Laufzeit eines Aufrufs unter einer Minute halten, Karten aufteilen und mit "join" (hero_atk_view.py) zusammensetzen: out endet auf "/" = Einzelbilder."""
import asyncio, io, json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import hero_atk_view as V
from PIL import Image, ImageDraw
from playwright.async_api import async_playwright
D = V.C30 + 'card_anim/'; COL = {'common': '#cfd6e0', 'uncommon': '#7fe08a', 'rare': '#6fb6ff', 'epic': '#c98aff', 'legendary': '#ffb84a'}
BUILT = 'window.CANIM' in (_t := open(V.GAME, encoding='utf-8').read()) or 'CANIM = ' in _t; del _t     # im Spiel eingebaut: nichts nachladen
PLAY = r"""(o)=>{ const L=heroList(), h=L.find(x=>x.spec===o.spec)||L[0], E=S.enemies.filter(e=>!e.dead), D=CARDS[o.card]; h.energy=8; L.forEach(x=>{ x.block=0; x.hp=Math.round(x.maxHp*.7); for(const k in x.status) delete x.status[k]; }); h.status.thorns=o.thorns==null?6:o.thorns; if(o.block) h.block=o.block; E.forEach(e=>{ e.hp=e.maxHp=o.hp||500; if(o.eblock) e.block=o.eblock; }); if(o.pre) eval(o.pre); L.concat(E).forEach(updateUnit);
 h.hand.length=0; h.hand.push({key:o.card,id:'t'+Math.random(),gems:o.gems||[],...(o.rune?{rune:rfNewRune(o.rune)}:{})}); renderHand(); S.busy=false; const s=stats(h.hand[0]), ally=L.filter(x=>x!==h&&!x.dead)[(o.ally||1)-1]; const t=(o.rune?s.block||s.heal||s.rfTgt==='any'||(D.allyTarget||heroTargetable(D,h.hand[0]))&&!(s.dmg>0):D.allyTarget)&&o.target==null?(o.self||!ally?h:ally):E[o.target||0]; playCard(h,0,t); return [D.name,D.rarity,D.type,o.rune?RUNE_TYPES[o.rune].name:'']; }"""
async def main():
    o = json.load(open(sys.argv[1])); out = sys.argv[2]; built = o.get('canim') or BUILT
    s0 = V.scripts; V.scripts = lambda q: s0(q) + ('' if built else '\n' + '\n'.join(open(D + f + '.js').read() for f in ['core', 'props'] + o.get('files', ['templar'])))
    o.setdefault('party', ['knight']); o.setdefault('biome', 'forest'); spec = o.setdefault('specs', ['templar'])[0]; step = o.get('step', 33.3333); fr = []; F = V.font(15); FB = V.font(22)
    async with async_playwright() as p:
        b, pg = await V.open_game(p, o); cards = o['cards'] if isinstance(o.get('cards'), list) else await pg.evaluate("s=>Object.keys(CANIM.DEF[s])", spec)
        for i, k in enumerate(cards):
            k, _, rune = k.partition('@')
            nm = await pg.evaluate(PLAY, {**{q: o[q] for q in ('ally', 'thorns', 'block', 'eblock', 'pre', 'gems', 'self', 'hp', 'target') if q in o}, 'spec': spec, 'card': k, 'rune': rune or None, **(o.get('per', {}).get(k, {}))})
            await pg.evaluate('()=>CLK.step(.01)')   # neue Animationen anhalten, sonst zeigt das erste Bild Teile zu frueh
            a, z = o.get('from', 0), o.get('hold', {}).get(k, o.get('to', 900)); pk = o.get('peaks', {}).get(k, o.get('peak'))
            if pk is not None: a = z = pk
            t = 0
            while t <= z + .1:
                if t >= a - .1:
                    im = Image.open(io.BytesIO(await V.shot(pg, o))).convert('RGB'); zz = o.get('zoom', 1); im = im.resize((round(im.width * zz), round(im.height * zz)), Image.LANCZOS) if zz != 1 else im; d = ImageDraw.Draw(im)
                    if out.endswith('.png'): d.text((5, 3), f'{nm[0]}' + (f' {t - 160:.0f}' if pk is None else f'\n{nm[1]}'), fill=COL[nm[1]], stroke_width=2, stroke_fill='#000', font=F)
                    else: d.text((16, im.height - 58), nm[0], fill='#fff', stroke_width=3, stroke_fill='#000', font=FB); d.text((16, im.height - 30), f"{nm[1].capitalize()} {'Power' if nm[2] == 'buff' else nm[2].capitalize()}{', ' + nm[3] if nm[3] else ', without Rune' if any('@' in x for x in cards) else ''}", fill=COL[nm[1]], stroke_width=2, stroke_fill='#000', font=F)
                    q = io.BytesIO(); im.save(q, 'JPEG', quality=92); fr.append(q.getvalue())
                dt = min(step, (a - t) if t < a else step) if pk is None else min(33.3333, max(.2, pk - t)); await pg.evaluate('s=>CLK.step(s)', dt); t += dt
            for _ in range(o.get('gap', 14)): await pg.evaluate('()=>CLK.step(33)')
            rest = await pg.evaluate("()=>document.querySelectorAll('.ca-l').length")
            if rest and o.get('gap', 14) > 30: print('REST', k, rest)
        await b.close()
    if out.endswith('.png'):
        I = [Image.open(io.BytesIO(f)) for f in fr]; c = o.get('cols') or min(12, len(I)); w, h = I[0].size; S = Image.new('RGB', (w * c, h * -(-len(I) // c))); [S.paste(f, (i % c * w, i // c * h)) for i, f in enumerate(I)]; S.save(out); print(out, S.size)
    elif out.endswith('/'): os.makedirs(out, exist_ok=True); [open(f'{out}{i:05d}.jpg', 'wb').write(f) for i, f in enumerate(fr)]; print(out, len(fr))
    else: await V.encode(fr, out, 30, float(os.environ.get('BR', '5e6')))
if __name__ == '__main__': asyncio.run(main())
