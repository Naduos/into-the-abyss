# Regression (3a3b1dc): Block-Karten mit Gegnerziel (ax.needT) - On the House (Soulforger-Gift fuer Nightfighter) und Venom Carapace (Plaguedoctor)
# Zielfuss nie "Any hero" (Hand, Gift-Vorschau, Deckliste, cardDesc) und Targeting im Kampf = Gegner (Block auf den Spieler, Status auf das Ziel).
# Nutzung: python3 tests/needt_tgt_t.py [game.html]
import asyncio, sys, json
sys.path.insert(0, '/home/claude/dev/tests'); import r40
from startrun import start_run
from playwright.async_api import async_playwright
G = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/src/game.html'
CHECK = r"""(() => { const out = {fails: [], rows: []}; const F = m => out.fails.push(m);
  const tags = el => (el.innerHTML.match(/class="tgt[^"]*">[^<]*</g) || []).map(x => x.replace(/.*>/, '').replace('<', ''));
  const nf = S.heroes[Object.keys(S.heroes).find(id => S.heroes[id].spec === 'nightfighter')];
  const db = S.heroes[Object.keys(S.heroes).find(id => S.heroes[id].spec === 'deathbringer')];
  for(const [k, h] of [['sf_gift_sn_def', nf], ['venomcarapace', db]]) for(const v of [{}, {upgraded:true}, {foil:true}, {foil:true, upgraded:true}]){
    const c = {...newCard(k), ...v}; c.gems = c.gems || []; if(CARDS[k].sfGift) c.sfGift = 1; h.hand.push(c);
    const d = CARDS[k], nm = k + JSON.stringify(v);
    const tH = tags(makeCard(c)), tD = tags(detailCard(c)), tC = (cardDesc(c).match(/class="tgt[^"]*">[^<]*</g) || []).map(x => x.replace(/.*>/, '').replace('<', ''));
    out.rows.push([nm, tH, tD, tC, heroTargetable(d, c), !!needsTarget(stats(c))]);
    if(heroTargetable(d, c)) F(nm + ': heroTargetable true');
    if(!needsTarget(stats(c))) F(nm + ': needsTarget false');
    for(const [w, t] of [['hand', tH], ['deck', tD], ['desc', tC]]) if(!t.some(x => /single enemy/i.test(x))) F(nm + ' ' + w + ': Fuss "Single enemy" fehlt (' + t.join(',') + ')');
    for(const [w, t] of [['hand', tH], ['deck', tD], ['desc', tC]]) if(t.some(x => /any hero|self only/i.test(x))) F(nm + ' ' + w + ': Zielfuss ' + t.join(','));
    h.hand.pop(); }
  if(typeof sfuGiftCard === 'function') for(const v of ['N', 'U', 'F', 'FU']){ const c = sfuGiftCard(nf, 'def', v); if(!c || c.key !== 'sf_gift_sn_def'){ F('Gift-Vorschau: ' + (c && c.key)); continue; }
    const t = tags(makeCard(c)); if(t.some(x => /any hero/i.test(x))) F('Gift-Vorschau ' + v + ': ' + t.join(',')); if(!t.some(x => /single enemy/i.test(x))) F('Gift-Vorschau ' + v + ': Fuss fehlt (' + t.join(',') + ')'); }
  { const a = newCard('stab'); a.gems = []; if(tags(makeCard(a)).some(x => /enemy/i.test(x))) F('Attacke stab: darf keinen Gegner-Fuss haben'); }
  return out; })()"""
PLAY = r"""([k, specId]) => { const h = S.heroes[Object.keys(S.heroes).find(id => S.heroes[id].spec === specId)];
  if(S.enemies.filter(e => !e.dead).length < 2) return 'needs 2 enemies';
  S.active = h.id; h.turnDone = false; h.energy = 3; h.block = 0; const c = newCard(k); c.gems = []; if(CARDS[k].sfGift) c.sfGift = 1; h.hand = [c];
  S.selected = null; S.selKind = null; onCardClick(0); return [S.selKind, h.id]; }"""
async def main():
  async with async_playwright() as p:
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); pg = await b.new_page(viewport={'width': 1280, 'height': 720})
    await pg.add_init_script("window.__errs=[]; addEventListener('error', e => window.__errs.push(String(e.message)));")
    await pg.route('**/unpkg.com/**', lambda r: r.abort()); await pg.goto('file://' + G); await pg.wait_for_timeout(1200)
    cls = await pg.evaluate("(() => { const f = s => Object.keys(SPECS).find(c => SPECS[c].some(x => x.id === s)); return [f('nightfighter'), f('deathbringer')]; })()")
    await pg.evaluate('OPT.speed=5'); await start_run(pg, 9, {cls[0]: 'nightfighter', cls[1]: 'deathbringer'}, cls)
    for _ in range(150):
      if await pg.evaluate("S.phase==='hero' && !busy()"): break
      await pg.evaluate(r40.STEP); await pg.wait_for_timeout(100)
    r = await pg.evaluate(CHECK); fails = r['fails']
    for row in r['rows']: print(row)
    await pg.evaluate("(async () => { if(S.enemies.filter(e => !e.dead).length < 2) await summonMinion(S.enemies[0], Object.keys(MINIONS)[0]); S.enemies.forEach(e => { e.hp = e.maxHp = 300; e.block = 0; }); })()")
    await pg.wait_for_timeout(300)
    for k, sp, st in [('sf_gift_sn_def', 'nightfighter', 'sfBribed'), ('venomcarapace', 'deathbringer', None)]:
      sel = await pg.evaluate(PLAY, [k, sp]); print(k, 'selKind', sel)
      if not isinstance(sel, list) or sel[0] != 'enemy': fails.append(f'{k}: Auswahl {sel} statt enemy'); continue
      eid = await pg.evaluate("(() => { const e = S.enemies.filter(e => !e.dead)[1]; e.status.poison = 5; return e.id; })()")   # Ziel = 2. Gegner; Gift 5 fuer Venom Carapace (Block = Gift des Ziels)
      await pg.evaluate(f"(() => {{ const h = S.heroes['{sel[1]}']; playDispatch({{t:'play', h:h.id, card:h.hand[0].id, target:{json.dumps(eid)}}}); }})()")
      for _ in range(60):
        if not await pg.evaluate("busy()"): break
        await pg.wait_for_timeout(100)
      res = await pg.evaluate(f"(() => {{ const h = S.heroes['{sel[1]}'], e = S.enemies.find(x => x.id === {json.dumps(eid)}); return [h.block, h.hand.length, Object.keys(e.status || {{}}).filter(s => e.status[s])]; }})()")
      print(k, 'nach Spielen: block/hand/status Ziel', res)
      if res[0] <= 0: fails.append(f'{k}: kein Block auf dem Spieler')
      if res[1] != 0: fails.append(f'{k}: Karte nicht gespielt')
      if st and st not in res[2]: fails.append(f'{k}: {st} fehlt auf dem Ziel ({res[2]})')
    errs = await pg.evaluate('window.__errs'); fails += ['JS: ' + e for e in errs[:3]]
    await b.close()
  print('FAIL' if fails else 'OK', fails)
  sys.exit(1 if fails else 0)
asyncio.run(main())
