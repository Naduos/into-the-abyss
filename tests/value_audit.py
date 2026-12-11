#!/usr/bin/env python3
"""Value-Edelstein-Audit: stats()/cardDesc() aller Karten x 4 Varianten mit/ohne Value-Gem (Stufe 1). Nur lesend.
Aufruf: GAME_URL=file:///tmp/value_audit/g.html python3 tests/value_audit.py  -> /tmp/value_audit/raw.json"""
import asyncio, sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import r40
from playwright.async_api import async_playwright
JS = r"""
() => {
  const plain = h => { const d = document.createElement('div'); d.innerHTML = h; d.querySelectorAll('.tip,.tooltip').forEach(x=>x.remove()); return d.textContent.replace(/\s+/g,' ').trim(); };
  const diff = (a, b, p, out, dep) => {
    if(dep > 5) return;
    if(typeof a === 'function' || typeof b === 'function') return;
    if(a && b && typeof a === 'object' && typeof b === 'object'){
      for(const k of new Set([...Object.keys(a), ...Object.keys(b)])){ if(k === '_flex') continue; diff(a[k], b[k], p ? p + '.' + k : k, out, dep + 1); } return; }
    if(a !== b && !(a == null && b == null)) { if(typeof a === 'object' || typeof b === 'object') { if(JSON.stringify(a) === JSON.stringify(b)) return; } out.push([p, a === undefined ? null : a, b === undefined ? null : b]); }
  };
  const VARS = [['N',{}],['U',{upgraded:true}],['F',{foil:true}],['FU',{foil:true,upgraded:true}]];
  const res = [];
  for(const k of Object.keys(CARDS)){
    if(k.startsWith('__')) continue; const d = CARDS[k];
    if(d.curse || d.type === 'curse' || d.token || k === 'hex') continue;
    for(const [vl, v] of VARS){
      const rec = {k, name:d.name, spec:d.spec||'', ch:d.char||'', type:d.type, v:vl};
      try {
        const c0 = {...newCard(k), ...v}; c0.gems = [];
        const c1 = {...newCard(k), ...v}; c1.gems = [{type:'damage', tier:1}];
        try { rec.sock = canSocket(c0, {type:'damage', tier:1}) || ''; } catch(e){ rec.sock = 'ERR'; }
        const s0 = JSON.parse(JSON.stringify(stats(c0), (kk, vv) => typeof vv === 'function' ? undefined : vv));
        const s1 = JSON.parse(JSON.stringify(stats(c1), (kk, vv) => typeof vv === 'function' ? undefined : vv));
        const out = []; diff(s0, s1, '', out, 0); rec.sd = out;
        const t0 = plain(cardDesc(c0)), t1 = plain(cardDesc(c1)); rec.t0 = t0; rec.t1 = t1;
      } catch(e){ rec.err = String(e.message||e).slice(0,150); }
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
        json.dump({'res':res,'errs':errs[:20]}, open('/tmp/value_audit/raw.json','w'), ensure_ascii=False)
        print(len(res), 'Zeilen', 'pageerrs', len(errs), errs[:3])
        await b.close()
asyncio.run(main())
