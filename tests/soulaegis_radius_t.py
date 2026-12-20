"""Soul Aegis + Radius-Gem: Nachbarn bekommen sofortigen und vorbereiteten Block (4 Helden, alle Varianten, Stufen 1-3).
Aufruf: GAME=/tmp/sa/g.html python3 tests/soulaegis_radius_t.py   (Bild: /tmp/soulaegis/kampf.png)"""
import asyncio, sys, os, json
os.environ.setdefault('GAME', '/tmp/sa/g.html')
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import ach_lib
SETUP = r"""async()=>{ const cls=Object.keys(SPECS).find(c=>SPECS[c].some(x=>x.id==='soulforger')); const others=Object.keys(SPECS).filter(c=>c!==cls&&c!=='soulbinder').slice(0,3);
 await TT.boot([cls,...others],{specs:[ 'soulforger', ...others.map(o=>SPECS[o][0].id)]}); await TT.idle(); S.biome='forest'; S.room=3; S.phase='map'; await startFight('normal'); await TT.idle();
 for(const h of heroList()){ h.hp=h.maxHp=300; } return heroList().map(h=>h.id); }"""
RUN = r"""async([up,foil,tier,ids])=>{ const hs=heroList(); const h=hs[0]; for(const u of hs){ u.block=0; u.sfPrep=[]; u.energy=10; }
 const c=newCard('sf_soulaegis'); c.upgraded=up; if(foil) c.foil=true; if(tier) c.gems=[{id:777,type:'radius',tier}]; h.hand.push(c); S.active=h.id; S.phase='hero';
 const tgt=hs[1]; const ex=stats(c).extra||0; const txt=cardDesc(c).replace(/<[^>]+>/g,'');
 dispatch({t:'play',h:h.id,card:c.id,target:tgt.id}); await TT.idle();
 const pb=u=>(u.sfPrep||[]).reduce((a,e)=>a+((e.pkg&&e.pkg.block)||0),0);
 return {ex, txt:txt.slice(0,200), played:!h.hand.some(x=>x.id===c.id), blk:hs.map(u=>u.block), prep:hs.map(pb)}; }"""
async def main():
    p, b, pg, errs = await ach_lib.launch(); ids = await pg.evaluate(SETUP); bad = []
    for tier in (0, 1, 2, 3, 4, 5, 6):
        for up in (False, True):
            for foil in (False, True):
                r = await pg.evaluate(RUN, [up, foil, tier, ids]); print(tier, up, foil, json.dumps(r))
                if (tier == 0 or r['ex'] <= 0) and (any(r['blk'][i] for i in (2, 3)) or any(r['prep'][i] for i in (2, 3))): bad.append(('ohne Radius streut', r))
                if r['ex'] > 0:
                    nb = [i for i in (0, 2, 3) if r['blk'][i] > (1 if i == 0 else 0)]; npb = [i for i in (0, 2, 3) if r['prep'][i] > 0]
                    if len(nb) != min(r['ex'], 3) or len(npb) != len(nb) or any(r['blk'][i] - (1 if i == 0 else 0) != r['blk'][1] or r['prep'][i] != r['prep'][1] for i in nb): bad.append(('Nachbarn', tier, up, foil, r))
                    if 'more hero' not in r['txt']: bad.append(('Text fehlt', r))
    await pg.evaluate(RUN, [False, False, 5, ids])
    await pg.screenshot(path='/tmp/soulaegis/kampf.png'); await b.close()
    print('JS-Fehler', errs[:3]); print('FEHLER', bad); sys.exit(1 if bad or errs else 0)
asyncio.run(main())
