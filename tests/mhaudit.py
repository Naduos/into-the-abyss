import asyncio, sys, json
sys.path.insert(0,'/tmp'); from r40 import *
JS = r"""async (spec)=>{
  const [sp, v] = spec.split(':'); const cls = Object.keys(SPECS).find(c => SPECS[c].some(x => x.id === sp)); const h = heroList().find(x => x.id === cls) || heroList()[0]; if(!h || h.id !== cls) return {spec, skip:true, fx:[], snd:[]}; try { applySpec(h, sp); } catch(e){} h.spec = sp; updateUnit(h); h.m2 = h.m2 || {}; h.m2.spirit = v || null; h.m2.wrath = v === 'wrath';
  S.enemies.forEach(e => { e.hp = e.maxHp = 5000; e.block = 0; e.status = {}; }); alive().forEach(updateUnit);
  const out = {spec, fx:[], snd:[]}; const t0 = performance.now();
  const fx = ATK_FX[sp]; const W = {};
  if(fx) for(const k of ['hit','area','pierce']) if(fx[k]){ W[k] = fx[k]; fx[k] = function(...a){ out.fx.push([k, a[2], !!a[3], Math.round(performance.now() - t0)]); return W[k].apply(this, a); }; }
  const os = AUDIO.sfx; AUDIO.sfx = (k, o) => { out.snd.push([k, Math.round(performance.now() - t0), o && o.last ? 'L' : '']); return os.call(AUDIO, k, o); };
  const key = '__mh'; CARDS[key] = Object.assign({}, CARDS[Object.keys(CARDS).find(k => CARDS[k].type === 'attack' && CARDS[k].hits === 3 && !CARDS[k].aoe)], {name:'MH', cost:0, hits:3, dmg:2});
  h.hand.push({id:'mh' + Math.floor(Math.random()*1e9), key, gems:[]}); h.energy = 9; S.active = h.id;
  const c = h.hand[h.hand.length - 1]; dispatch({t:'play', h:h.id, card:c.id, target:alive()[0].id});
  await new Promise(r => setTimeout(r, 2600));
  for(const k in W) fx[k] = W[k]; AUDIO.sfx = os; return out; }"""
async def main():
  async with async_playwright() as p:
    for party in (['knight','mage','ranger','brawler'], ['assassin','soulbinder','eldritch','knight'] ):
      try:
        b,pg,errs = await boot(p, party)
      except Exception as e:
        print('boot fail', party, e); continue
      await pg.evaluate("OPT.speed=1")
      specs = await pg.evaluate("Object.keys(ATK_FX)")
      for sp in specs:
        if sp in ('fire','ice','storm'): continue
        try: r = await pg.evaluate(JS, sp)
        except Exception as e: print(sp, 'EXC', str(e)[:120]); continue
        if r.get('skip'): continue
        print(sp, 'fx:', [(f[0],f[1],f[2]) for f in r['fx']], '| snd:', [(s[0],s[2]) for s in r['snd'] if s[0] not in ('card','orb','amb','click','buff')])
      print('ERR', errs[:5]); await b.close()
asyncio.run(main())
