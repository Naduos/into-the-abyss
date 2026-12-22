"""22.12.: Sucht in allen Bildern (Karten, Gegner, Events, Hintergruende, Heldenavatare, Rahmen) Flaechen, die eine Kontur uebermalen oder ueber die Form ragen (tools/kontur_scan.js).
Aufruf: GAME_URL=file://kopie.html OUTF=x.json WAS=karten|gegner|events|hg|helden python3 tests/kontur_t.py"""
import asyncio, json, os, sys
D = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [os.path.join(D, 'chain')]
from cwlib import *
LIST = r"""(was) => { const o = {}; const add = (k, s) => { try { const v = typeof s === 'function' ? s({}) : s; if(typeof v === 'string' && v.includes('<')) o[k] = v; } catch(e){} };
 if(was === 'karten') for(const k of Object.keys(CARDS)) add(k, CARD_ART[k]);
 if(was === 'gegner'){ for(const k in BIOME_ENEMIES) add(k, () => enemyArt(BIOME_ENEMIES[k].art)); for(const k in EBA_ART) add('eba_' + k, EBA_ART[k]); }
 if(was === 'events'){ for(const T of ['EVBG', 'EVBG2', 'EVI', 'ARMORY_ART', 'BVIC']){ let t = null; try { t = eval(T); } catch(e){} for(const k in t || {}) add(T + '_' + k, () => t[k]); } }
 if(was === 'hg'){ const w = document.getElementById('wall'), B = {forest:['brook','ruin','elder','glade'], night:['graveyard','moor','castle','village'], mountain:['lake','gate','pass','summit'], desert:['oasis','canyon','temple','dunes'], citadel:['harbor','foundry','clock','viaduct']}; for(const b in B) for(const v of B[b]){ window.__bgForce = v; S.biome = b; setBiomeBg(b); o[v] = w.innerHTML; } delete window.__bgForce; for(const b of ['citram', 'deep']) try { setBiomeBg(b); o[b] = w.innerHTML; } catch(e){} }
 if(was === 'helden') for(const T of ['SPEC_ART', 'SPEC_ART_BASE']){ let t = null; try { t = eval(T); } catch(e){} for(const k in t || {}) add(T + '_' + k, () => t[k]); }
 return o; }"""
async def main():
    async with async_playwright() as p:
        b, pg, errs = await boot(p, ('knight', 'mage'), 21); was = os.environ.get('WAS', 'karten'); L = await pg.evaluate(LIST, was); await b.close()
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); q = await b.new_page(); await q.set_content('<body></body>'); await q.add_script_tag(path=os.path.join(D, '..', 'tools', 'kontur_scan.js')); res = {}
        for k, s in L.items():
            r = await q.evaluate("(s) => { document.body.innerHTML = /^\\s*(<defs>)?[\\s\\S]*?<svg/.test(s) && /^\\s*<svg/.test(s) ? s : '<svg viewBox=\"0 0 54 54\">' + s + '</svg>'; return [...document.body.querySelectorAll(':scope > svg, :scope > * > svg')].slice(0, 3).flatMap(x => konturScan(x)); }", s)
            if r: res[k] = r
        json.dump({'svg': {k: L[k] for k in res}, 'res': res}, open(os.environ['OUTF'], 'w')); print(was, len(L), 'Bilder,', len(res), 'mit Fund,', sum(len(x) for x in res.values()), 'Stellen')
        top = sorted(res.items(), key=lambda x: -max(r['cov'] * r['op'] + r['out'] * 2 for r in x[1]))[:14]; [print('  ', k, len(v), max(v, key=lambda r: r['cov'])) for k, v in top]; await b.close()
asyncio.run(main())
