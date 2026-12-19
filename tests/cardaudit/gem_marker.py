#!/usr/bin/env python3
"""Edelstein-Markierung im Kartentext: fuer jede Karte x sockelbaren Edelstein x 4 Varianten muss sich der Text aendern
UND jede geaenderte Zahl farbig markiert sein (b.gmy = Edelstein-Gold, b.gamr, b.up = gruen; Zusatzzeilen wie Initiate/Opener werden nur auf Textaenderung geprueft). Ausnahmen: infinite (Kosten), foilgem.
Ausgabe /tmp/night/ca_gem_marker.json (Liste 'nomark', 'same'). Aufruf: GAME_URL=... python3 tests/cardaudit/gem_marker.py"""
import asyncio, sys, os, json
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); import r40
from playwright.async_api import async_playwright
OUT = os.environ.get('CAOUT', '/tmp/night/ca_gem_marker.json')
JS = r"""() => {
 const strip = x => String(x).replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
 const clsOfSpec = sp => Object.keys(SPECS).find(c => SPECS[c].some(x => x.id === sp));
 const VAR = [['N',{}],['U',{upgraded:true}],['F',{foil:true}],['FU',{foil:true,upgraded:true}]];
 const heroOf = {}; for(const h of heroList()) heroOf[clsOf(h.id)] = h;
 const res = {same:[], nomark:[], err:[], n:0};
 const bs = h => [...h.matchAll(/<b( class="([^"]*)")?>([^<]*)<\/b>/g)].map(m => [m[3], m[2] || '']).filter(x => /\d/.test(x[0]));
 const unmarked = (h0, h1) => { const A = bs(h0), B = bs(h1); const bad = []; for(let i = 0; i < B.length; i++){ const a = A[i]; if(!a || a[0] !== B[i][0]){ if(!/gmy|gamr|up\b|gam/.test(B[i][1])) bad.push(B[i][0]); } } return bad; };
 for(const k in CARDS){ const d = CARDS[k]; if(d.token || d.curse || d.noGem || d.punchCard) continue;
   const cls = d.char || (d.spec && clsOfSpec(d.spec)); const h = heroOf[cls]; if(!h) continue;
   const keep = h.spec; if(d.spec) h.spec = d.spec;
   for(const [vn, v] of VAR){ const c0 = {...newCard(k), ...v, gems:[]}; h.deck.push(c0);
     let a0; try { a0 = cardDesc(c0); } catch(e){ res.err.push(k+'|'+vn+'|'+e.message); h.deck.pop(); continue; }
     const types = Object.keys(GEM_TYPES).filter(t => !GEM_TYPES[t].spec || GEM_TYPES[t].spec === h.spec);
     for(const t of types){ const G = GEM_TYPES[t]; const tier = Math.min(G.maxTier || 9, Math.max(G.minTier || 1, 3)); if(!gemFits(t, tier)) continue;
       let why; try { why = canSocket(c0, {type:t, tier}); } catch(e){ continue; } if(why) continue;
       if(t === 'foilgem' || t === 'infinite') continue;
       c0.gems = [{id:1, type:t, tier}]; let a1; try { a1 = cardDesc(c0); } catch(e){ res.err.push(k+'|'+vn+'|'+t+'|'+e.message); c0.gems = []; continue; } c0.gems = [];
       res.n++; if(strip(a0) === strip(a1)) res.same.push(k+'|'+vn+'|'+t); else { const u = unmarked(a0, a1); if(u.length && bs(a0).length === bs(a1).length) res.nomark.push(k+'|'+vn+'|'+t+'|'+u.join(',')); } }
     h.deck.pop(); }
   h.spec = keep; }
 return res; }"""
async def main():
    R = {'same': [], 'nomark': [], 'err': [], 'n': 0, 'pageerrs': []}
    async with async_playwright() as p:
        for pty in (['knight','mage','assassin','ranger'], ['brawler','soulbinder','eldritch','singer']):
            b, pg, errs = await r40.boot(p, party=pty, seed=7)
            a = await pg.evaluate(JS)
            for k in ('same','nomark','err'): R[k] += a[k]
            R['n'] += a['n']; R['pageerrs'] += errs[:5]; await b.close()
    json.dump(R, open(OUT, 'w'), indent=0)
    print({k: (len(v) if isinstance(v, list) else v) for k, v in R.items()})
    sys.exit(1 if R['same'] or R['nomark'] or R['err'] or R['pageerrs'] else 0)
asyncio.run(main())
