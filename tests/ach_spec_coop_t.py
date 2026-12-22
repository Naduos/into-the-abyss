"""Koop-Kurztest + Performance: nur der Besitzer des Helden bekommt das Klassen-Achievement, stateHash bleibt gleich (mit/ohne Achievement-Hooks).
Private Kopie /tmp/b/g2.html. Ergebnis wird ausgegeben."""
import asyncio, json, os, shutil, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import ach_spec_t as T
from playwright.async_api import async_playwright
G2 = '/tmp/b/as2' + '.html'
async def page(p, party, specs, roles, off=False):
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu'])
    pg = await b.new_page(viewport={'width':1280, 'height':720}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    await pg.route('**/unpkg.com/**', lambda r: r.abort()); await pg.goto('file://' + G2, timeout=180000); await pg.wait_for_timeout(1200)
    await pg.evaluate("localStorage.removeItem('abyssAch'); ACH.d = null;")
    if off: await pg.evaluate("ACH_DEFS.splice(0)")
    await pg.evaluate(f"OPT.speed=8; dispatch({{t:'start', seed:21, roles:{json.dumps(roles)}, party:{json.dumps(party)}, specs:{json.dumps(specs)}, mode:'solo'}})")
    await T.fight(pg, 0); await pg.wait_for_timeout(1500); await pg.evaluate(T.LIB); return b, pg, errs
async def main():
    shutil.copy(T.SRC, G2); out = []
    party, specs = T.P['A']; roles = {'knight':'host', 'mage':'host', 'assassin':'g1', 'ranger':'host'}
    async with async_playwright() as p:
        b, pg, errs = await page(p, party, specs, roles)
        r = await pg.evaluate("""(async()=>{ T.clean(5); const t=T.H('templar'), el=T.H('elemental'), de=T.H('deadeye'), th=T.H('thief');
          const own=[mine_(t), mine_(el), mine_(de), mine_(th)]; function mine_(h){ return mine(h.id); }
          applyStatus(t,'thorns',100); th.gold=500; el.status.spare=0;
          await T.swp(); return {mine:own, templar:T.got('sp_templar_1'), thief:T.got('sp_thief_1')}; })()""")
        out.append(f"Koop-Besitz: {r}  (erwartet: templar true (eigener Held), thief false (Held gehoert dem Mitspieler g1))")
        ok = r['templar'] and not r['thief'] and r['mine'] == [True, True, True, False]
        await b.close()
        # stateHash mit/ohne Hooks nach gleicher Aktionsfolge, plus Zeit
        res = {}
        for off in (False, True):
            b, pg, errs = await page(p, party, specs, {k:'host' for k in party}, off)
            t0 = time.time()
            await pg.evaluate("""(async()=>{ for(let i=0;i<110;i++){ const h=heroList().find(x=>!x.dead&&!x.turnDone); if(!h){ for(let k=0;k<400&&S.phase!=='hero';k++) await new Promise(r=>setTimeout(r,50)); continue; } const e=alive()[0];
              const c=h.hand.find(c=>{const s=stats(c); return s.cost<=h.energy && !CARDS[c.key].unplayable && !(s.dmg && !e);});
              if(c) dispatch({t:'play', h:h.id, card:c.id, target:stats(c).dmg?e.id:h.id}); else dispatch({t:'end', h:h.id});
              for(let k=0;k<400;k++){ await new Promise(r=>setTimeout(r,20)); if(!busy()) break; } } })()""")
            dt = time.time() - t0
            res[off] = await pg.evaluate("[stateHash(), S.round, S.fight, S.phase]")
            res[str(off)+'t'] = dt; out.append(f"Hooks {'AUS' if off else 'AN'}: hash/round/fight/phase={res[off]} Zeit 110 Aktionen={dt:.1f}s errors={errs[:2]}")
            if not off:
                bench = await pg.evaluate("""(()=>{ const t0=performance.now(); for(let i=0;i<2000;i++) achEmit('bSweep',{by:{},all:heroList(),en:alive()}); const a=(performance.now()-t0)/2000;
                  const h=heroList()[0]; const t1=performance.now(); for(let i=0;i<2000;i++) achEmit('cardPlayed',{h,key:'x',type:'attack',mine:true}); const b=(performance.now()-t1)/2000;
                  const t2=performance.now(); for(let i=0;i<2000;i++) achEmit('damageDealt',{t:alive()[0],amount:5,h,mine:true}); return [a,b,(performance.now()-t2)/2000]; })()""")
                out.append(f"Mikro-Messung je Ereignis (ms): bSweep={bench[0]:.4f} cardPlayed={bench[1]:.4f} damageDealt={bench[2]:.4f}")
            await b.close()
        same = res[False] == res[True]; out.append(f"stateHash gleich mit/ohne Hooks: {same}")
    os.remove(G2); print('\n'.join(out)); print('KOOP', 'ok' if ok and same else 'FEHLER')
asyncio.run(main())
