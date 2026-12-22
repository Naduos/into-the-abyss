"""22.12.: Prismatic Shadow: die ersten n Angriffe je Kampf verbrauchen Invisible nicht (0 bis 4 Kopien, Vorschau zaehlt nicht mit, Phantom Strike zaehlt nicht, neuer Kampf setzt zurueck, Spielstand behaelt den Zaehler).
Aufruf: GAME=... python3 tests/shadow_prism_t.py"""
import asyncio, os, sys
from playwright.async_api import async_playwright
JS = """async N => { OPT.speed = 20; const out = [], z = t => new Promise(r => setTimeout(r, t)), W = async () => { await z(120); for(let i = 0; i < 400 && busy(); i++) await z(20); };
  dispatch({t:'start', seed:5, roles:{assassin:'host', knight:'host'}, party:['knight', 'assassin'], specs:{assassin:'assassin', knight:'templar'}, mode:'solo'}); await W(); const h = () => S.heroes.assassin;
  for(let i = 0; i < N; i++){ const c = newCard('stab') || {}; c.gems = [{type:'shadowgem', tier:6, id:uid++}]; h().deck.push(c); }
  const fight = async () => { S.biome = 'forest'; S.biomeIdx = 0; S.room = 5; S.phase = 'x'; await startFight('normal'); for(let i = 0; i < 150 && (S.phase !== 'hero' || busy()); i++) await z(50); for(const e of S.enemies) e.hp = e.maxHp = 5000; };
  const play = async key => { const u = h(), e = alive()[alive().length - 1], c = newCard(key), hp = e.hp; c.gems = []; u.energy = 8; u.hand = [c]; dispatch({t:'play', h:'assassin', card:c.id, target:e.id}); await W(); return [!!u.status.invis, hp - e.hp]; };
  const A = 'stab', cap = Math.min(3, N);
  for(const f of [1, 2]){ await fight(); out.push(['Kampf ' + f + ': startet unsichtbar, Zaehler 0', !!h().status.invis && !(h().pdShade > 0), h().pdShade]);
    if(f === 1){ const c = newCard(A); h().hand = [c]; const a = h().pdShade || 0; try { for(let i = 0; i < 3; i++) cardDesc(c); renderHand(); } catch(e){} out.push(['Vorschau zaehlt nicht', (h().pdShade || 0) === a, h().pdShade]);
      const r = await play('phantomstrike'); out.push(['Phantom Strike verbraucht keine Ladung', r[0] && !(h().pdShade > 0), r]); }
    const L = []; for(let i = 0; i <= cap; i++) L.push(await play(A)); const last = await play(A);
    out.push(['Invisible bleibt genau ' + cap + 'x', L.every((x, i) => x[0] === (i < cap)), JSON.stringify(L)]); out.push(['Bonus nur solange unsichtbar', L.every(x => x[1] > last[1]), JSON.stringify([L, last])]);
    if(N){ const sn = JSON.parse(JSON.stringify(c3SnapTake())), v = h().pdShade, tip = STATUS.pdshadowgem.tip(cap, h()); h().pdShade = 0; const ok = c3SnapApply(sn); out.push(['Spielstand behaelt Zaehler', ok && h().pdShade === v && v === cap, [ok, v]]); out.push(['Tooltip', tip.includes('0 left this fight'), tip]); } }
  return out; }"""
async def main():
  bad = n = 0
  async with async_playwright() as p:
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    async def one(N):
      nonlocal bad, n
      pg = await (await b.new_context()).new_page(); er = []; pg.on('pageerror', lambda e: er.append(str(e)[:200]))
      await pg.route('**/unpkg.com/**', lambda r: r.abort()); await pg.goto('file://' + os.environ['GAME']); await pg.wait_for_timeout(1200)
      try: r = await pg.evaluate(JS, N)
      except Exception as x: r = [['Ablauf', False, str(x)[:400]]]
      for x in r + ([['Seitenfehler', False, er]] if er else []): n += 1; bad += not x[1]; print('OK  ' if x[1] else 'FAIL', N, 'Kopien:', x[0], '' if x[1] else x[2:], flush=True)
    await asyncio.gather(*[one(k) for k in (0, 1, 2, 3, 4)]); await b.close()
  print(n, 'Pruefungen,', bad, 'Fehler'); sys.exit(1 if bad or not n else 0)
asyncio.run(main())
