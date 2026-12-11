import asyncio, sys, os, json
sys.path.insert(0, '/home/claude/dev/tests'); import r40
from playwright.async_api import async_playwright
JS = r"""
() => {
  const nums = h => [...h.matchAll(/<b(?: class="[^"]*")?>([^<]*)<\/b>/g)].map(m => m[1]);
  const VARS = [['N',{}],['U',{upgraded:true}],['F',{foil:true}],['FU',{foil:true,upgraded:true}]];
  let sc = document.getElementById('gemScreen'); if(!sc){ sc = document.createElement('div'); sc.id = 'gemScreen'; document.body.appendChild(sc); } sc.classList.add('show');
  const GT = {op:{type:'openergem',tier:6}, bp:{type:'bloodpactgem',tier:5}, gam:{type:'gamblegem',tier:4}, val:{type:'damage',tier:3}, prot:{type:'protection',tier:3}, poi:{type:'poison',tier:3}, bur:{type:'burn',tier:3}, ice:{type:'ice',tier:3}, kn:{type:'knowledge',tier:3}, en:{type:'energy',tier:5}};
  const res = [];
  for(const k of Object.keys(CARDS)){
    if(k.startsWith('__')) continue; const d = CARDS[k];
    if(d.curse || d.type === 'curse' || d.token || k === 'hex') continue;
    for(const [vl, v] of VARS){
      const rec = {k, v:vl, nm:d.name, spec:d.spec||'', rar:d.rarity};
      try {
        const c0 = {...newCard(k), ...v, gems:[]}; const H = heroList()[0]; H.hand.push(c0); rec._h = 1;
        const s0 = stats(c0); rec.L0 = gmvList(s0); rec.n0 = nums(cardDesc(c0)); rec.html = cardDesc(c0);
        rec.sock = {}; rec.chg = {}; rec.L = {};
        for(const [gk, g] of Object.entries(GT)){
          let sk = ''; try { sk = canSocket(c0, {...g}) || ''; } catch(e){ sk = 'ERR'; }
          rec.sock[gk] = sk;
          const c1 = {...c0, gems:[{...g}]};
          if(gk === 'gam'){ for(const w of ['lo','hi']){ GAM.disp = w; GAM.obj = c1; try { rec.L['gam'+w] = gmvList(stats(c1)); } finally { GAM.disp = null; GAM.obj = null; } } }
          const t = nums(cardDesc(c1)); const ch = []; for(let i = 0; i < Math.max(t.length, rec.n0.length); i++) if(t[i] !== rec.n0[i]) ch.push(i);
          rec.chg[gk] = ch; if(['op','bp','val','prot'].includes(gk)) rec.L[gk] = gmvList(stats(c1));
        }
      } catch(e){ rec.err = String(e.message||e).slice(0,150); }
      try { const H = heroList()[0]; H.hand.pop(); } catch(e){}
      res.push(rec);
    }
  }
  return res;
}
"""
async def main():
    async with async_playwright() as p:
        b, pg, errs = await r40.boot(p, party=['knight'], seed=21, specs={'knight':'templar'})
        res = await pg.evaluate(JS)
        json.dump({'res':res,'errs':errs[:20]}, open(sys.argv[1],'w'), ensure_ascii=False)
        print(len(res), 'pageerrs', len(errs), errs[:3]); await b.close()
asyncio.run(main())
