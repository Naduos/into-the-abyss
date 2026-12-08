#!/usr/bin/env python3
"""Regression 08.12.: Steam-Vents-Vorschau (Held mit Block, Totenkopf, Gegnerleiste) und Vorschau = echter Stoss.
usage: python3 tests/ventprev.py GAME.html  -> /tmp/steamvents/preview.png"""
import asyncio, json, sys
from playwright.async_api import async_playwright
STEP = r"""(()=>{ const ph=S.phase; if(busy()) return 'busy'; const me=S.party.filter(mine); if(!me.length) return 'none';
          if(ph==='spec'){ me.filter(id=>!S.heroes[id].spec).forEach(id=>dispatch({t:'spec', h:id, spec:SPECS[id][0].id})); return ph; }
          if(ph==='formation'){ const o=S.formation.slice(), bench=S.party.filter(id=>!o.includes(id)); if(bench.length){ o[o.indexOf(null)]=bench[0]; dispatch({t:'formation', h:me[0], order:o}); } else if(!(S.formReady||{})[myRole()]) dispatch({t:'fready', h:me[0]}); return ph; }
          if(ph==='biome'){ if(!(S.biomeOk||{})[myRole()]) dispatch({t:'biomego', h:me[0]}); return ph; }
          if(ph==='map'){ if(myRole()==='host') dispatch({t:'room', type:S.mapOpts.includes('normal')?'normal':S.mapOpts[0], h:me[0]}); return ph; }
          if(ph==='event'){ dispatch({t:'ev', op:'leave', h:me[0]}); return ph; }
          if(ph==='post'){ for(const id of me){ const p=S.post[id]; if(!p||p.ready) continue; if(p.kind==='reward'&&!p.picked){ dispatch({t:'pick', h:id, key:(p.cards||[])[0]||null}); return ph; } if(p.kind==='camp'&&!p.campDone){ dispatch({t:'campdone', h:id}); return ph; } dispatch({t:'ready', h:id}); return ph; } return ph; }
          if(ph==='hero'){ const h=heroList().find(x=>mine(x.id)&&!x.dead&&!x.turnDone); if(!h) return ph; const e=alive()[0];
            const c=h.hand.find(c=>{const s=stats(c); return s.cost<=h.energy && !CARDS[c.key].unplayable && !(s.dmg && !e);});
            if(c) dispatch({t:'play', h:h.id, card:c.id, target:stats(c).dmg?e.id:h.id}); else dispatch({t:'end', h:h.id}); return ph; }
          return ph; })()"""
GAME = sys.argv[1]; import os; os.makedirs('/tmp/steamvents', exist_ok=True)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': 1280, 'height': 720}); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pg.route('**/unpkg.com/**', lambda r: r.abort())
        await pg.goto('file://' + GAME); await pg.wait_for_timeout(1500)
        await pg.evaluate("OPT.speed=3; dispatch({t:'start', seed:11, roles:{knight:'host',mage:'host'}, party:['knight','mage'], specs:{knight:'barbarian', mage:'elemental'}, mode:'solo'})")
        for k in range(300):
            if await pg.evaluate("S.phase==='hero' && !busy()"): break
            await pg.evaluate(STEP); await pg.wait_for_timeout(80)
        out = {}
        # 1) Anzeige: Runde 1 -> Stoss zu Beginn von Runde 2. Vorderster Held mit Block, wenig HP (toedlich nur durch den Dampf)
        out['setup'] = await pg.evaluate("""(()=>{ S.affix='steamVents'; S.biomeIdx=1; S.round=1;
          const f=formationLiving()[0]; f.block=8; f.hp=Math.round(f.maxHp*0.07); updateUnit(f);
          heroList().forEach(h=>updateUnit(h)); alive().forEach(e=>updateUnit(e)); updateIncoming();
          const box=f.el.querySelector('.hudstack > .incoming:not(.dmgprev)'), bar=f.el.querySelector('.hp');
          const e=alive()[0], ebar=e.el.querySelector('.hp'), seg=ebar.querySelector('.hpdot.cvent');
          return {front:f.id, hp:f.hp, max:f.maxHp, block:f.block, vent:f._incVent, inc:incomingFor(f), raw:(f._incHits||[]), lethal:incLethal(f, f.block),
            box:box&&box.className, boxTxt:box&&box.textContent, tip:box&&box.dataset.tip, barTip:bar.dataset.tip,
            enemy:e.name, ehp:e.hp, emax:e.maxHp, eVent:ventPrevFor(e), eSeg:seg&&seg.className, eSegW:seg&&seg.style.width, eTip:ebar.dataset.tip,
            other:ventPrevFor(heroList().find(h=>h!==f))}; })()""")
        await pg.wait_for_timeout(400)
        await pg.screenshot(path='/tmp/steamvents/preview.png')
        out['after'] = await pg.evaluate("(()=>{ const f=formationLiving()[0], box=f.el.querySelector('.hudstack > .incoming:not(.dmgprev)'); const n=incomingFor(f); return {n, raw:f._incHits, vent:f._incVent, txt:box.textContent, tip:box.dataset.tip, intents:alive().map(e=>JSON.stringify(e.intent)), str:alive().map(e=>JSON.stringify(e.status))}; })()")
        # 2) gerade Runde -> naechste ungerade: keine Vorschau
        out['evenRound'] = await pg.evaluate("(()=>{ S.round=2; const f=formationLiving()[0]; const r={vent:ventPrevFor(f), e:ventPrevFor(alive()[0])}; S.round=1; return r; })()")
        # 3) echter Stoss vs. Vorschau: Gegner ohne Absicht, Helden voll, kein Block
        out['real'] = await pg.evaluate("""(async()=>{ const f=formationLiving()[0], e=alive()[0];
          heroList().forEach(h=>{ h.hp=h.maxHp; h.block=200; h.status={}; updateUnit(h); }); alive().forEach(x=>{ x.block=0; x.status={}; updateUnit(x); });
          const pv={h:ventPrevFor(f), e:ventPrevFor(e)}, hp0=f.hp, ehp0=e.hp;
          heroList().filter(h=>!h.dead&&!h.turnDone).forEach(h=>dispatch({t:'end', h:h.id}));
          for(let i=0;i<500 && !(S.phase==='hero' && !busy() && S.round===2);i++) await sleep(50);
          return {pv, heroLost:hp0-f.hp, enemyLost:ehp0-e.hp, round:S.round, ph:S.phase, hist:(S.affixHist||null)}; })()""")
        out['errs'] = errs[:5]
        print(json.dumps(out, indent=1)); await b.close()
asyncio.run(main())
