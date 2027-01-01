#!/usr/bin/env python3
"""Kommen trotz „Gems passen immer ins Deck“ noch alle Gems vor? Je Subklasse: welche Gem-Arten passen in irgendeine erspielbare Karte (Startdeck + Kartenpool), welche ins Startdeck allein,
und was faellt wirklich (viele Wuerfe mit wachsendem Zufallsdeck). Fehler: eine Gem-Art (Art x Stufe), die keine Subklasse je finden kann.   usage: GAME=/tmp/x.html python3 tests/gem_reach_t.py"""
import asyncio, os
from playwright.async_api import async_playwright
JS = r"""() => { const KD = Object.keys(DROP).filter(k => /gem/i.test(k)); const out = {kd:KD, never:[], spec:[], drop:{}, n:0}, all = {}, got = {}, src = {};
 const bag = (t, tier) => ({id:1, type:t, tier});
 for(const cls of Object.keys(SPECS)) for(const sp of SPECS[cls]){ const id = cls, spec = sp.id, start = (sp.starter || (typeof STARTER !== 'undefined' && STARTER[cls]) || []).filter(k => CARDS[k]), pool = [...new Set(cardPool(cls, spec))];
   const h = {id, spec, deck:[], gems:[], hero:true, status:{}, maxHp:60, hp:60};
   S.heroes = {[id]:h}; S.party = [id]; const own = {id:2, key:'', gems:[]};   // die Probekarte gehoert diesem Helden (sonst gilt kein klassen-eigener Gem als passend)
   const fits = (L, t, tier) => L.some(k => { own.key = k; h.deck = [own]; const c = own; try { return canSocket(c, bag(t, tier)) === ''; } catch(e){ return false; } });
   const types = [...GEM_ORDER.filter(t => t !== 'foilgem'), ...(SPEC_GEMS[spec] || [])], S0 = [], SX = [];
   for(const t of types) for(let tier = 1; tier <= 5; tier++){ if(!gemFits(t, tier)) continue; const k = t + ':' + tier; all[k] = all[k] || 0; if(fits([...start, ...pool], t, tier)) all[k]++; else SX.push(k); if(!fits(start, t, tier)) S0.push(k); }
   for(let r = 0; r < 30; r++){ h.deck = start.map((k, i) => ({id:i + 10, key:k, gems:[]})); for(let i = 0; i < r % 20; i++) h.deck.push({id:100 + i, key:pool[Math.floor(rng() * pool.length)], gems:[]});
     for(let q = 0; q < 20; q++){ for(let tier = 1; tier <= 5; tier++){ const g = evGem(tier); gemForDeck(h, g); out.n++; const k = g.type + ':' + g.tier; got[k] = (got[k] || 0) + 1; (src[k] = src[k] || new Set()).add(spec); } for(const kd of KD){ let g; try { g = rollGem(kd, h); } catch(e){ continue; } if(!g) continue; out.n++; const k = g.type + ':' + g.tier; got[k] = (got[k] || 0) + 1; (src[k] = src[k] || new Set()).add(spec); } } }
   out.spec.push([spec, start.length, pool.length, types.length, [...new Set(SX.map(x => x.split(':')[0]))].join(), [...new Set(S0.map(x => x.split(':')[0]))].length]); }
 // seltene Arten gezielt: faellt genau dieser Gem und der Held hat eine passende Karte, bleibt er, wie er ist; und der Wurf des Spiels hat ihn in der Liste
 out.direct = []; for(const k of Object.keys(all).filter(k => !got[k])){ const [t, n] = k.split(':'), tier = +n; let ok = 0; for(const cls of Object.keys(SPECS)) for(const sp of SPECS[cls]){ if(!(SPEC_GEMS[sp.id] || []).includes(t) && !GEM_ORDER.includes(t)) continue; const c = {id:2, key:'', gems:[]}, h = {id:cls, spec:sp.id, deck:[c], gems:[], hand:[], hero:true, status:{}, maxHp:60, hp:60}; S.heroes = {[cls]:h}; S.party = [cls];
   for(const key of [...(sp.starter || []), ...cardPool(cls, sp.id)].filter(k => CARDS[k])){ c.key = key; const g = bag(t, tier); let r = 'x'; try { r = canSocket(c, g); } catch(e){} if(r === ''){ gemForDeck(h, g); if(g.type === t && g.tier === tier && gemFits(t, tier)) ok = 1; } } } out.direct.push([k, ok]); }
 out.never = Object.keys(all).filter(k => !all[k]); out.nodrop = Object.keys(all).filter(k => !got[k]); out.kinds = Object.keys(all).length; out.rare = Object.entries(got).sort((a, b) => a[1] - b[1]).slice(0, 12).map(([k, n]) => k + '=' + n + ' (' + [...src[k]].join('/').slice(0, 40) + ')');
 const byT = {}; for(const [k, n] of Object.entries(got)){ const t = k.split(':')[0]; byT[t] = (byT[t] || 0) + n; } out.byT = Object.entries(byT).sort((a, b) => b[1] - a[1]).map(x => x.join(' ')).join(', ');
 const pr = prismPool(), pg = {}; out.prism = []; for(const cls of Object.keys(SPECS)) for(const sp of SPECS[cls]){ const L = [...(sp.starter || []), ...cardPool(cls, sp.id)]; for(const t of pr) if(L.some(k => { try { return CARDS[k] && canSocket({id:2, key:k, gems:[]}, bag(t, 6)) === ''; } catch(e){ return false; } })) pg[t] = 1; } out.prism = pr.filter(t => !pg[t]); out.prismN = pr.length;
 return out; }"""
async def m():
  async with async_playwright() as p:
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--num-raster-threads=1', '--host-resolver-rules=MAP * ~NOTFOUND']); pg = await b.new_page()
    await pg.goto('file://' + os.environ['GAME'], timeout=90000); await pg.wait_for_function("typeof dispatch==='function'"); await pg.wait_for_timeout(1500)
    r = await pg.evaluate(JS); print(f"{r['kinds']} Gem-Arten (Art x Stufe), {r['n']} Wuerfe, {r['prismN']} Prismatic-Arten")
    print('Wege:', ', '.join(r['kd']))
    for s in r['spec']: print(f"  {s[0]:14} Startkarten {s[1]:2} Pool {s[2]:3}  Gem-Typen {s[3]}, nie passend: {s[4] or '-'}; erst mit gefundenen Karten: {s[5]}")
    print('Fuer keine Subklasse passend:', r['never'] or '-'); print('Nie gefallen:', r['nodrop'] or '-', ' gezielt geprueft:', ', '.join(f"{k} {'moeglich' if o else 'NICHT MOEGLICH'}" for k, o in r['direct']) or '-'); print('Prismatic ohne passende Karte:', r['prism'] or '-'); print('Seltenste:', '; '.join(r['rare'])); print('Je Typ:', r['byT'])
    print('ALLES OK' if not (r['never'] or any(not o for k, o in r['direct']) or r['prism']) else 'NICHT OK'); await b.close()
asyncio.run(m())
