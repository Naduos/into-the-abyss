#!/usr/bin/env python3
"""Alle eingetragenen Character Skins im echten Spiel: gesperrt bis zum Schalter oder Erfolg, dann anlegen, Kampf starten, Figur pruefen (Zeichnung, Malhilfe, Angriffshaltung einmal), Karten ausspielen, Treffer, Tod. Ohne Seitenfehler.
GAME=/tmp/x/S.html python3 tests/skins_alle_t.py [bilderordner]   NUR=templar,druid  TEIL=0/3 (jede dritte Subklasse, fuer parallele Laeufe)"""
import asyncio, os, re, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER); sys.path.insert(0, HIER + '/../tools/skin_schau')
import r40, bogen; sperre = bogen.allein()   # hoechstens 3 Browser zusammen
from playwright.async_api import async_playwright
GAME = os.environ['GAME']; B = sys.argv[1] if len(sys.argv) > 1 else ''; NUR = [x for x in os.environ.get('NUR', '').split(',') if x]; T, V = map(int, os.environ.get('TEIL', '0/1').split('/'))
HELD = re.search(r'HELD = """([\s\S]*?)"""', open(HIER + '/skinschau_t.py', encoding='utf-8').read()).group(1).replace('\\\\b', '\\b').replace("split('~')[1]", "split('~').slice(1).map(x => s + '_' + x)[0]")   # im Spiel steht dort nur die Kennung (s1)
ANLEGEN = """([sp, id]) => { const s = skinDef(sp, id), f = [], u = s && s.unlock; if(!s) return ['nicht in der Liste']; const d = metaLoad(); d.keys = []; d.skins = {}; metaFlush(); skinOwn(); const ag = achLoad().got; for(const k in ag) if(/^nm[wh]_/.test(k)) delete ag[k];
 if(u){ if(skinOwned(s) || skinSet(sp, id)) f.push('ohne Freischaltung waehlbar'); if(!skinHint(s) || skinHint(s) === 'Locked') f.push('kein Hinweis am grauen Skin'); if(u.key){ if(!skinKeyAdd(u.key)) f.push('Schalter unbrauchbar ' + u.key); } else { if(!achDef(u.ach)) f.push('Erfolg fehlt ' + u.ach); ag[u.ach] = Date.now(); } }
 if(!skinSet(sp, id)) f.push('laesst sich nicht anlegen'); return f; }"""
async def main():
  schlecht = []; n = 0
  async with async_playwright() as p:
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--mute-audio', '--host-resolver-rules=MAP * ~NOTFOUND']); pg = None
    async def neu():
      pg = await (await b.new_context(viewport={'width':1280, 'height':720})).new_page(); pg.errs = []; pg.on('pageerror', lambda e: pg.errs.append(str(e)[:200])); pg.on('console', lambda m: m.type in ('error', 'warning') and re.search('skin|hero_atk|hero_rev', m.text) and pg.errs.append(m.text[:200]))
      await pg.add_init_script("localStorage.setItem('dc-tips', JSON.stringify({v:1,seen:[],intro:[],tutAsked:true,tutDone:true}))"); await pg.goto('file://' + GAME); await pg.wait_for_timeout(2000); await pg.evaluate("OPT.speed = 3"); return pg
    pg = await neu(); L = await pg.evaluate("Object.entries(SPECS).flatMap(([c, L]) => L.map(s => [c, s.id, skinReal(s.id).map(x => x.key), skinsOf(s.id).filter(x => x.key).map(x => x.id)]))")
    for c, sp, K, ids in (L if not NUR else [x for x in L if x[1] in NUR])[T::V]:
      if len(K) != len(ids): schlecht.append(f'{sp}: {len(K)} eingetragen, {len(ids)} im Spiel')
      for i in ids:
        n += 1; f = await pg.evaluate(ANLEGEN, [sp, i])
        await pg.evaluate("([h, sp, id]) => dispatch({t:'start', seed:7, roles:{[h]:'host'}, party:[h], specs:{[h]:sp}, skins:{[h]:id}, mode:'solo'})", [c, sp, i])
        for _ in range(150):
          if await pg.evaluate("S.phase === 'hero' && !busy() && S.round === 1"): break
          await pg.evaluate(r40.STEP); await pg.wait_for_timeout(60)
        else: f.append('Kampf startet nicht')
        r = await pg.evaluate(HELD, sp); f += r['f']
        g = await pg.evaluate("""async h => { const H = S.heroes[h], W = m => new Promise(r => setTimeout(r, m)); let n = 0; S.enemies.forEach(e => { e.hp = e.maxHp = 9999; }); for(const t of ['attack', 'block', 'attack', 'skill']){ H.energy = 10; const k = H.hand.find(c => CARDS[c.key].type === t && !CARDS[c.key].unplayable); if(!k) continue;
          dispatch({t:'play', h, card:k.id, target:t === 'attack' ? S.enemies.find(e => !e.dead).id : h}); n++; await W(450); } return n; }""", c)
        if not g: f.append('keine Karte gespielt')
        if B: await pg.screenshot(path=f'{B}/{sp}_{i}.png')
        t = await pg.evaluate("async sp => { const h = heroList().find(h => h.spec === sp), v = HRH.svg(h); HR6.play(v, 'hurtBig'); await new Promise(r => setTimeout(r, 250)); HR6.play(v, 'death'); await new Promise(r => setTimeout(r, 500)); return [v.dataset.hr, v._hr ? v._hr.an.length : -1]; }", sp)
        if t[1] < 1: f.append(f'Tod laeuft nicht {t}')
        f += pg.errs; pg.errs.clear(); print(sp, i, r['l'], 'Haltung', r['n'], 'Karten', g, *f, flush=True); schlecht += [f'{sp}_{i}: {x}' for x in f]
      await pg.context.close(); pg = await neu()
    await b.close()
  print('skins_alle', n, 'Skins', 'ok' if not schlecht else f'{len(schlecht)} FEHLER', *schlecht[:20], sep='\n  ')
asyncio.run(main())
