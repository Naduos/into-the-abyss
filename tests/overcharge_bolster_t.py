# Regressionstest 15.12.: Knockout Champion "Overcharge" (ko_overcharge), alle 4 Varianten, Text = Wirkung.
# Fehler war: Deck-Bolster ("erste Buff-Karte im Zug +n Stapel") wurde bei KO-Karten mit Tabellenwerten (KOV) in der Referenzrechnung
# mitgezaehlt und hob sich weg (FU + Bolster 1: Text/Wirkung 3 statt 4). Fix: Referenz mit _gmRef (ko_new.js, gem_status_fx.js, gem_halo.js).
import asyncio, sys, json, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import r40
JS = r"""async (args) => { const [sty, gemT, deckT] = args; const h = S.heroes.brawler; h.koStyle = sty; const out = [];
  for(const [l, v] of [['N',{}],['U',{upgraded:true}],['F',{foil:true}],['FU',{foil:true,upgraded:true}]]){
    h.status.power = 0; h.status.fury = 0; h.energy = 5; h.gm4Ub = null; h.gm4Ud = null; S.phase = 'hero';
    delete h.status.pdbolstergem; if(deckT) h.status.pdbolstergem = deckT;
    const c = {...newCard('ko_overcharge'), ...v}; c.gems = gemT ? [{type:'bolstergem', tier:gemT}] : [];
    h.hand.push(c); const st = stats(c); const txt = cardDesc(c).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
    const m = txt.match(/Gain (\d+) Might/), f = txt.match(/Gain (\d+) Fury/);
    const p0 = h.status.power || 0, f0 = h.status.fury || 0;
    dispatch({t:'play', h:h.id, card:c.id}); for(let i = 0; i < 200 && busy(); i++) await sleep(30); await sleep(100);
    out.push({v:l, txtPow:m ? +m[1] : 0, txtFury:f ? +f[1] : 0, gotPow:(h.status.power || 0) - p0, gotFury:(h.status.fury || 0) - f0}); }
  return out; }"""
EXP = {'N':(1,0), 'U':(2,0), 'F':(2,0), 'FU':(3,2)}   # Tabelle ko_nadu.json: Might, Fury
FAIL = []
async def main():
  from playwright.async_api import async_playwright
  async with async_playwright() as p:
    b, pg, errs = await r40.boot(p, party=['brawler'], seed=9, specs={'brawler':'knockout'}); await pg.evaluate("OPT.speed=5")
    for args in [[None,0,0],[None,0,1],[None,0,2],[None,1,0],[None,1,1],['off',0,1]]:
      for r in await pg.evaluate(JS, args):
        bon = args[2] + (1 if args[1] else 0)   # Deck-Bolster +n; Karten-Bolster Stufe 1 (15 %, aufgerundet) +1
        ep, ef = EXP[r['v']]; ep += bon
        ff = ef + (2 * r['gotPow'] if args[0] == 'off' else 0)
        ok = r['txtPow'] == r['gotPow'] == ep and r['txtFury'] == ef and r['gotFury'] == ff
        print(('OK   ' if ok else 'FAIL ') + f"{args} {r['v']}: Text {r['txtPow']} Might/{r['txtFury']} Fury, Wirkung {r['gotPow']}/{r['gotFury']}, erwartet {ep}")
        if not ok: FAIL.append((args, r))
    if errs: FAIL.append(errs[:3]); print('errs', errs[:3])
    await b.close()
  print('FAILS', len(FAIL)); sys.exit(1 if FAIL else 0)
asyncio.run(main())
