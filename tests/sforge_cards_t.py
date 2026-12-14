"""Soulforger Phase 2: Kartentexte/Kosten/Werte aller Karten in 4 Varianten gegen kern.json. GAME_URL=file:///tmp/sfk/g.html python3 tests/sforge_cards_t.py"""
import asyncio, sys, os, json, re
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import r40
from playwright.async_api import async_playwright
K = [e for e in json.load(open('/tmp/soulforger/kern.json')) if e['group'] != 'passive']
async def main():
    async with async_playwright() as p:
        b, pg, errs = await r40.boot(p, ['knight','mage','soulbinder','ranger'], 21, {'soulbinder':'soulforger'})
        R = await pg.evaluate("""(keys) => { const o = {}; const h = S.heroes.soulbinder;
          for(const k of keys){ o[k] = {}; for(const [l, v] of [['N',{}],['U',{upgraded:true}],['F',{foil:true}],['FU',{foil:true,upgraded:true}]]){
            try { const c = {...newCard(k), ...v}; c.gems = []; const st = stats(c); const el = makeCard(c);
              const txt = cardDesc(c).replace(/<br>/g, '\\n').replace(/<span class="tgt">[^<]*<\\/span>/, '').replace(/<[^>]+>/g, '').replace(/ +\\n/g, '\\n');
              o[k][l] = {cost:st.cost, txt, ov: el.scrollHeight > el.clientHeight + 2}; } catch(e){ o[k][l] = {err:String(e)}; } } }
          return o; }""", [e['key'] for e in K])
        bad = 0
        for e in K:
            for l in ['N','U','F','FU']:
                r = R[e['key']][l]; want = e['text'][l]; cost = e['cost'] if l == 'N' else e['costV'][l]
                if 'err' in r: print('ERR', e['key'], l, r['err']); bad += 1; continue
                got = re.sub(r'\s+', ' ', r['txt']).strip(); w = re.sub(r'\s+', ' ', want.replace('\n',' ')).strip()
                w2 = re.sub(r'\s*Vanish$', '', w)
                g2 = re.sub(r'\s*Vanish$', '', got)
                if g2 != w2 or r['cost'] != cost:
                    bad += 1; print('DIFF', e['key'], l, 'cost', r['cost'], cost, '\n   got :', g2[:300], '\n   want:', w2[:300])
        print('bad', bad, 'errs', errs[:3]); await b.close()
asyncio.run(main())
