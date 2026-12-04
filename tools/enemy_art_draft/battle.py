# Usage: battle.py <biome> <out.png> <enemyKeysJSON> [useNew=1]
import asyncio, sys, json
from playwright.async_api import async_playwright
import os
D=os.environ.get('DRAFT_DIR','/home/claude/dev/tools/enemy_art_draft/')
async def main():
    biome, out, keys = sys.argv[1], sys.argv[2], json.loads(sys.argv[3]); use_new = len(sys.argv)<5 or sys.argv[4]=='1'
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width':1280,'height':720})
        await pg.route('**/unpkg.com/**', lambda r: r.abort())
        errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file:///tmp/ead/g.html'); await pg.wait_for_timeout(1200)
        if use_new:
            for f in ['common.js'] + [x for x in ['forest.js','night.js','mountain.js','desert.js'] if __import__('os').path.exists(D+x)]: await pg.add_script_tag(content=open(D+f).read())
            await pg.evaluate("""(biome)=>{ for(const k of BIOMES[biome].normals.concat([BIOMES[biome].minion])) SVG['b_'+k]=enemyArt2(typeof ea2Art==='function'?ea2Art(k):BIOME_ENEMIES[k].art); if(typeof EA2_BODY_FLY!=='undefined') for(const k of Object.keys(BT)) if(BIOME_ENEMIES[k]) BT[k].flyer=!!EA2_BODY_FLY[ea2Art(k).body]; }""", biome)
        party = await pg.evaluate("""()=>{ const want=['druid','deadeye','tidecaller','stormweaver','rift']; const out={};
          for(const [h,L] of Object.entries(SPECS)) for(const s of L) if(want.includes(s.id) && !out[h]) out[h]=s.id; return out; }""")
        party = dict(list(party.items())[:4]); print(party)
        await pg.evaluate("""([party,keys,biome])=>{ OPT.speed=50; const ids=Object.keys(party);
          spawnEnemies = kind => ({list: keys.map(k=>makeEnemy(BT[k],1)), special:null});
          const _cb=chooseBiome; chooseBiome = function(){ S.biomesSeen=BIOME_KEYS.filter(k=>k!==biome); const r=_cb(); S.biomesSeen=[biome]; S.biomeIdx=0; return r; };
          dispatch({t:'start', seed:7, roles:Object.fromEntries(ids.map(id=>[id,'host'])), party:ids, specs:party, formation:ids, mode:'solo'}); }""", [party, keys, biome])
        for i in range(120):
            ph = await pg.evaluate("S.phase")
            if ph=='hero' and await pg.evaluate("!busy()"): break
            r = await pg.evaluate(open("/tmp/ead/step.js").read()); await pg.wait_for_timeout(150)
        await pg.evaluate("document.querySelectorAll('#overlay,#specScreen,#banner').forEach(e=>e.classList.remove('show'))")
        await pg.wait_for_timeout(1200)
        await pg.screenshot(path=out)
        print('phase', await pg.evaluate("S.phase"), 'biome', await pg.evaluate("S.biome"), await pg.evaluate("S.enemies.map(e=>e.key).join(',')"), errs[:3])
        await b.close()
asyncio.run(main())
