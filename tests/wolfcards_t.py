#!/usr/bin/env python3
"""Druid Wolf-Karten: 4 Varianten x Bear/Wolf, Text, Vorschau vs. echter Schaden, Gems, Weak, Splash/AoE, Formwechsel. Ausgabe /tmp/wolft/out.json"""
import asyncio, sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import r40
from playwright.async_api import async_playwright
JS = r"""async () => {
  const h = S.heroes.mage, KEYS = ['c3_snapjaws','c3_wildleap','c3_howlrush','c3_bloodfangs'];
  const wait = async () => { for(let i = 0; i < 400 && busy(); i++) await sleep(30); };
  const VV = [['normal',{}],['Upgrade',{upgraded:true}],['Foil',{foil:true}],['Foil+Upgrade',{foil:true,upgraded:true}]];
  const tx = c => cardDesc(c).replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
  const res = [];
  const prep = (sp) => { h.m2.spirit = sp; h.hp = h.maxHp; for(const e of S.enemies){ e.maxHp = e.hp = 900; e.block = 0; e.status = {}; } h.hand.length = 0; h.energy = 10; };
  for(const k of KEYS) for(const [vn, v] of VV) for(const sp of ['bear','wolf']) for(const gem of [0, 1]) for(const weak of [0, 1]){
    prep(sp); const c = {...newCard(k), ...v}; c.gems = gem ? [{id:1, type:'damage', tier:2}] : []; h.hand.push(c);
    const st = stats(c), txt = tx(c); const tgt = S.enemies[Math.min(1, S.enemies.length - 1)]; if(weak) tgt.status.weak = 3;
    const hp0 = S.enemies.map(e => e.hp); const e0 = h.energy;
    await playCard(h, 0, tgt); await wait();
    const lost = S.enemies.map((e, i) => hp0[i] - e.hp);
    res.push({k, vn, sp, gem, weak, cost:st.cost, dmg:st.dmg, hits:st.hits, txt, lost, tidx:S.enemies.indexOf(tgt), spent:e0 - h.energy, n:S.enemies.length});
  }
  return res;
}"""
async def main():
    async with async_playwright() as p:
        b, pg, errs = await r40.boot(p, party=['mage'], seed=9, specs={'mage':'druid'})
        R = await pg.evaluate(JS)
        json.dump(R, open('/tmp/wolft/out.json','w'), indent=1)
        print('errs', errs[:3], len(R)); await b.close()
asyncio.run(main())
