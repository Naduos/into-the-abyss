#!/usr/bin/env python3
"""Regression 08.12.: Rockslide-Vorschau (Held/Gegner, Totenkopf, Tooltip-Farbe >= 4,5:1) und Vorschau = echter Felssturz.
usage: python3 tests/rockprev.py GAME.html  -> /tmp/rockprev/{vorschau_held,vorschau_gegner,tooltip}.png"""
import asyncio, json, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from playwright.async_api import async_playwright
STEP = r"""(()=>{ const ph=S.phase; if(busy()) return 'busy'; const me=S.party.filter(mine); if(!me.length) return 'none';
          if(ph==='formation'){ const o=S.formation.slice(), bench=S.party.filter(id=>!o.includes(id)); if(bench.length){ o[o.indexOf(null)]=bench[0]; dispatch({t:'formation', h:me[0], order:o}); } else if(!(S.formReady||{})[myRole()]) dispatch({t:'fready', h:me[0]}); return ph; }
          if(ph==='biome'){ if(!(S.biomeOk||{})[myRole()]) dispatch({t:'biomego', h:me[0]}); return ph; }
          if(ph==='map'){ if(myRole()==='host') dispatch({t:'room', type:S.mapOpts.includes('normal')?'normal':S.mapOpts[0], h:me[0]}); return ph; }
          if(ph==='event'){ dispatch({t:'ev', op:'leave', h:me[0]}); return ph; }
          if(ph==='post'){ for(const id of me){ const p=S.post[id]; if(!p||p.ready) continue; if(p.kind==='reward'&&!p.picked){ dispatch({t:'pick', h:id, key:(p.cards||[])[0]||null}); return ph; } if(p.kind==='camp'&&!p.campDone){ dispatch({t:'campdone', h:id}); return ph; } dispatch({t:'ready', h:id}); return ph; } return ph; }
          if(ph==='hero'){ const h=heroList().find(x=>mine(x.id)&&!x.dead&&!x.turnDone); if(!h) return ph; const e=alive()[0];
            const c=h.hand.find(c=>{const s=stats(c); return s.cost<=h.energy && !CARDS[c.key].unplayable && !(s.dmg && !e);});
            if(c) dispatch({t:'play', h:h.id, card:c.id, target:stats(c).dmg?e.id:h.id}); else dispatch({t:'end', h:h.id}); return ph; }
          return ph; })()"""
GAME = sys.argv[1]; os.makedirs('/tmp/rockprev', exist_ok=True)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': 1280, 'height': 720}); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pg.route('**/unpkg.com/**', lambda r: r.abort())
        await pg.goto('file://' + GAME); await pg.wait_for_timeout(1500)
        await pg.evaluate("OPT.speed=3")
        ph = await pg.evaluate("async () => { HSEL.team = {knight:'templar', mage:'elemental'}; HSEL.starting = false; showSoloSelect(); await sleep(400); document.querySelector('#hsStart').click(); await sleep(400); return S.phase; }")
        for k in range(200):
            if await pg.evaluate("S.phase==='hero' && !busy() && inCombat()"): break
            await pg.evaluate(STEP); await pg.wait_for_timeout(80)
        out = {'phase': ph}
        out['setup'] = await pg.evaluate("""(()=>{ S.affix='rockslide'; S.biomeIdx=1; S.round=2;
          const f=formationLiving()[0]; f.block=30; f.hp=Math.round(f.maxHp*0.08); const e=window.__E=(alive().find(x=>rockEnemyBlock(x)===0)||alive()[0]); e.hp=Math.max(1,Math.round(e.maxHp*0.06)); e.block=0;
          heroList().forEach(h=>updateUnit(h)); alive().forEach(x=>updateUnit(x)); updateIncoming();
          const box=f.el.querySelector('.hudstack > .incoming:not(.dmgprev)'), bar=f.el.querySelector('.hp'), ebar=e.el.querySelector('.hp');
          const seg=x=>{ const s=x.querySelector('.hpdot.crock'); return s&&s.classList.contains('on')?s.style.width:null; };
          return {rock:AFX().rock, hero:rockPrevFor(f), enemy:rockPrevFor(e), inc:incomingFor(f), lethal:incLethal(f,f.block), box:box.className, boxTxt:box.textContent, tip:box.dataset.tip,
            hSeg:seg(bar), eSeg:seg(ebar), hTip:bar.dataset.tip, eTip:ebar.dataset.tip, ehp:e.hp, hhp:f.hp}; })()""")
        await pg.wait_for_timeout(300)
        out['evenRound'] = await pg.evaluate("(()=>{ const r={}; for(const k of [0,1,3]){ S.round=k; r[k]=rockPrevFor(formationLiving()[0])+rockPrevFor(alive()[0]); } S.round=2; S.affix='stoneskin'; r.other=rockPrevFor(alive()[0]); S.affix='rockslide'; return r; })()")
        # Bilder
        async def shot(sel_js, path):
            r = await pg.evaluate(sel_js)
            await pg.screenshot(path=path, clip={'x': max(0, r[0]-60), 'y': max(0, r[1]-80), 'width': 360, 'height': 260})
        await shot("(()=>{ const r=formationLiving()[0].el.getBoundingClientRect(); return [r.x,r.y]; })()", '/tmp/rockprev/vorschau_held.png')
        await shot("(()=>{ const r=__E.el.getBoundingClientRect(); return [r.x,r.y]; })()", '/tmp/rockprev/vorschau_gegner.png')
        bb = await pg.evaluate("(()=>{ const r=__E.el.querySelector('.hp').getBoundingClientRect(); return [r.x+r.width/2, r.y+r.height/2]; })()")
        await pg.mouse.move(bb[0], bb[1]); await pg.wait_for_timeout(400)
        out['tipHtml'] = await pg.evaluate("(()=>{ const t=document.querySelector('#tip'); const s=t&&t.querySelector('.tpseg'); if(!s) return null; const c=getComputedStyle(s).color.match(/\\d+/g).map(Number); const L=a=>a.map(v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)}); const lum=a=>{const q=L(a);return .2126*q[0]+.7152*q[1]+.0722*q[2]}; return {txt:t.textContent, color:c, contrast:(lum(c)+.05)/(lum([16,12,22])+.05)}; })()")
        await pg.screenshot(path='/tmp/rockprev/tooltip.png', clip={'x': max(0, bb[0]-220), 'y': max(0, bb[1]-60), 'width': 460, 'height': 300})
        await pg.mouse.move(5, 5)
        # echter Felssturz: Gegner ohne Absicht, Block der Helden wird zu Rundenbeginn 0
        out['real'] = await pg.evaluate("""(async()=>{ S.round=2; const f=formationLiving()[0], e=__E;
          heroList().forEach(h=>{ h.hp=h.maxHp; h.block=200; h.status={}; updateUnit(h); }); alive().forEach(x=>{ x.hp=x.maxHp; x.block=0; x.status={}; updateUnit(x); });
          const pv={h:rockPrevFor(f), e:rockPrevFor(e), eAfterBlock:Math.max(0,rockPrevFor(e)-(Math.max(0,((e.status||{}).aegis||0))) -rockEnemyBlock(e)), intent:JSON.stringify(e.intent), name:e.name, armor:e.passive&&e.passive.armor}, hp0=f.hp, ehp0=e.hp; const eb=rockEnemyBlock(e);
          heroList().filter(h=>!h.dead&&!h.turnDone).forEach(h=>dispatch({t:'end', h:h.id}));
          for(let i=0;i<600 && !(S.phase==='hero' && !busy() && S.round===3);i++) await sleep(50);
          return {pv, eBlockEst:eb, heroLost:hp0-f.hp, enemyLost:ehp0-e.hp, round:S.round, ph:S.phase}; })()""")
        r = out['real']; out['OK'] = (r['heroLost'] == r['pv']['h'] and r['enemyLost'] == r['pv']['eAfterBlock'] and out['setup']['hSeg'] and (out['tipHtml'] or {}).get('contrast', 0) >= 4.5 and not errs)
        out['errs'] = errs[:5]
        print(json.dumps(out, indent=1)); await b.close(); sys.exit(0 if out['OK'] else 1)
asyncio.run(main())
