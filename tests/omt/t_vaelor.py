import sys; sys.path.insert(0,'/home/claude/dev/tests/omt')
from lib import *
async def main():
  async with async_playwright() as p:
    br = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); errs=[]
    ctx, pg = await newpage(br, errs); ev = lambda js: pg.evaluate(js)
    await ev("OPT.speed=6")
    await ev("dispatch({t:'start', seed:7, roles:{knight:'host'}, party:['knight'], specs:{knight:'templar'}, mode:'solo'})")
    await drive(pg, "S.phase==='map' && !busy()"); await idle(pg)
    await ev("(()=>{ S.biome='mountain'; BIOMES[S.biome].boss='vaelor'; S.biomeIdx=2; S.room=19; S.biomeFor=10; heroList().forEach(h=>{h.maxHp=600;h.hp=600;}); S.mapOpts=['boss']; })()")
    await ev("dispatch({t:'room', type:'boss', h:'knight'})"); await pg.wait_for_timeout(3000)
    for k in range(100):
        if await ev("S.phase==='hero' && !busy()"): break
        await pg.wait_for_timeout(200)
    e = await ev("(()=>{const e=S.enemies.find(x=>x.boss); return e?{k:e.key,hp:e.hp,max:e.maxHp,thr:c3BossThr(e)}:null})()"); print(e)
    chk('[Vaelor] Boss gestartet (Schwelle %s)' % (e and e['thr']), bool(e) and bool(e['thr']), e)
    PRE = {'poison':8,'burn':6,'bleed':5,'weak':2,'vulnerable':2,'ice':4,'scorch':2,'dream':3,'brittle':1,'mark':2,'condemned':1,'benedBurn':3,'sentence':2}
    await ev("(()=>{const e=S.enemies.find(x=>x.boss); Object.assign(e.status, %s); e.block=0; updateUnit(e);})()" % json.dumps(PRE))
    # Schwelle ueberschreiten per echter Karte
    for k in range(6):
        d = await ev("(()=>{const e=S.enemies.find(x=>x.boss); const thr=c3BossThr(e)[0]; return e.hp-Math.floor(e.maxHp*thr/100)})()")
        if d <= 0: break
        cid = await give(pg, 'knight', 'pholystrike', {'bonusDmg': int(d*1.6+5)})
        await ev("dispatch({t:'play', h:'knight', card:%d, target:S.enemies.find(x=>x.boss).id})" % cid); await idle(pg)
    await pg.wait_for_timeout(1500); await idle(pg)
    st = await ev("(()=>{const e=S.enemies.find(x=>x.boss); return Object.keys(e.status)})()")
    gone = [k for k in ('poison','burn','bleed','weak','vulnerable','ice','scorch') if k in st]; kept = [k for k in ('dream','brittle','mark','condemned','benedBurn','sentence') if k not in st]
    chk('[Vaelor] Reinigung am Lock: verfallende weg, kampflange bleiben', not gone and not kept, {'noch da': gone, 'fehlt': kept, 'st': st})
    await shot(pg, 'vaelor_lock'); chk('[Vaelor] Keine JS-Fehler', not errs, errs[:3])
    open('/tmp/omt/vaelor.log','w').write('\n'.join(LOG)); await br.close()
asyncio.run(main())
