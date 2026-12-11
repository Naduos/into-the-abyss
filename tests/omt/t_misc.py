import sys; sys.path.insert(0,'/home/claude/dev/tests/omt')
from lib import *
async def main():
  async with async_playwright() as p:
    br = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); errs=[]
    ctx, pg = await newpage(br, errs); ev = lambda js: pg.evaluate(js)
    # 9) BODY
    r = await ev("""(()=>{ const bad=[]; let n=0; for(const k of Object.keys(BIOME_ENEMIES)){ try{ n++; const a=ea2Art(k); const s=enemyArt2(a); if(typeof s!=='string'||s.length<50) bad.push(k+':leer'); }catch(e){ bad.push(k+':'+String(e.message).slice(0,80)); } }
      const bb=[]; for(const k of Object.keys(BIOME_BOSSES||{})){ try{ const T=BIOME_BOSSES[k]; if(T.art){ enemyArt2(T.art); } }catch(e){ bb.push(k+':'+e.message.slice(0,60)); } }
      const nb=Object.entries(BIOME_ENEMIES).filter(([k,v])=>v.art&&v.art.body&&!EA2_BODY[ea2Art(k).body]&&typeof BODY[ea2Art(k).body]!=='function'&&!(typeof SVG['b_'+k]==='string'&&SVG['b_'+k].length>50)).map(x=>x[0]);
      return JSON.stringify({n,bad,bb,nb}); })()""")
    chk('[9] BODY[art.body]: alle Gegner-Art erzeugen ohne Fehler', json.loads(r)['bad'] == [] and json.loads(r)['nb'] == [], r)
    # Reinigung: Klassifizierung aller Debuffs
    r = await ev("""(()=>{ const keys=new Set(Object.keys(C3_CL_REMOVE)); try{DEBUFF_SET.forEach(k=>keys.add(k))}catch(e){} try{ENEMY_DEBUFFS.forEach(k=>keys.add(k))}catch(e){} const out={};
      for(const k of keys){ const e={status:{[k]:3}, maxHp:100, hp:100}; const c=c3BossCleanse(e); let t=''; try{ t=String(STATUS[k].tip(3,e)).replace(/<[^>]+>/g,'').slice(0,160)}catch(x){} out[k]={gone:c.gone.includes(k), tip:t}; }
      return JSON.stringify(out); })()""")
    open('/tmp/omt/cleanse_keys.json', 'w').write(r)
    d = json.loads(r); chk('[2] Klassifizierung Reinigung dumped', len(d) > 20, '%d Keys, bleiben: %s' % (len(d), [k for k, v in d.items() if not v['gone']]))
    print(json.dumps({k: v for k, v in d.items() if not v['gone']}, indent=0)[:3500])
    await br.close()
    open('/tmp/omt/misc.log','w').write('\n'.join(LOG))
asyncio.run(main())
