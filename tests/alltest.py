import asyncio, sys, json
sys.path.insert(0,'/tmp'); import r40
from playwright.async_api import async_playwright
CLS = sys.argv[1]
JS = r"""async (cls) => {
  FASTFWD = true; OPT.speed = 50;
  const h = S.heroes[cls]; const out = []; const errs = [];
  const specs = (SPECS[cls] || []).map(x => x.id);
  const keys = Object.keys(CARDS).filter(k => CARDS[k].char === cls && !CARDS[k].unplayable);
  const wait = async () => { for(let i = 0; i < 300 && busy(); i++) await new Promise(r => setTimeout(r, 10)); return !busy(); };
  const reset = (spec) => {
    h.spec = spec || specs[0]; h.dead = false; h.maxHp = 300; h.hp = 300; h.block = 0; h.status = {}; h.energy = 30; h.gold = 500; h.turnDone = false; h.hand = []; h.discard = []; h.vanished = [];
    h.draw = [...Array(15)].map(() => newCard(keys.find(k => CARDS[k].type === 'attack' && !CARDS[k].spec) || keys[0]));
    if(typeof krFightStart === 'function') try { krFightStart(h); } catch(e){}
    if(cls === 'eldritch'){ h.corruption = 30; h.sanity = 30; h.status.depth = 40; h.servants = []; }
    h.servants = h.servants || [];
    S.enemies.forEach((e, i) => { e.dead = false; e.hp = e.maxHp = 400; e.block = 0; e.status = {}; updateUnit(e); });
    S.phase = 'hero'; S.active = h.id; updateUnit(h);
  };
  for(const k of keys){
    for(const up of [false, true]){
      const d = CARDS[k]; reset(d.spec);
      const e0 = window.__errN || 0;
      let text = '';
      try { const el = makeCard({id:'t' + k + up, key:k, gems:[], upgraded:up}); text = (el.querySelector('.cdesc') || el).innerText; } catch(ex){ errs.push(k + ' makeCard: ' + ex.message); }
      if(/undefined|NaN|\[object/.test(text)) errs.push(k + (up ? '+' : '') + ' text: ' + text.replace(/\s+/g, ' '));
      const c = newCard(k); if(up) c.upgraded = true; h.hand.push(c); h.deck.push(c);
      const st = stats(c);
      const ally = (d.allyTarget || d.anyHero) ? h : null;
      const tgt = ally || alive()[0];
      const hp0 = S.enemies.reduce((a, e) => a + e.hp, 0), en0 = h.energy;
      try { dispatch({t:'play', h:h.id, card:c.id, target:tgt ? tgt.id : undefined, opt: d.style === 'both' ? 'steal|plunder' : undefined}); } catch(ex){ errs.push(k + ' dispatch: ' + ex.message); }
      const ok = await wait();
      if(!ok){ errs.push(k + (up ? '+' : '') + ' HANG (busy)'); }
      const played = !h.hand.includes(c);
      const dmg = hp0 - S.enemies.reduce((a, e) => a + e.hp, 0);
      if(!played) errs.push(k + (up ? '+' : '') + ' not played (cost ' + st.cost + ', energy ' + en0 + ')');
      else if(st.dmg > 0 && d.type === 'attack' && dmg <= 0 && !(st.kx && st.kx.dmDelayDmg)) errs.push(k + (up ? '+' : '') + ' attack dealt no damage');
      if((window.__errN || 0) > e0) errs.push(k + (up ? '+' : '') + ' JS error: ' + window.__errs.slice(e0).join(' | ').slice(0, 300));
      // Auswahl-Fenster schließen
      document.querySelectorAll('#optPick, .op-wrap, #bmShop').forEach(x => x.remove());
      if(S.playPick || S.pick) { S.playPick = null; }
    }
  }
  return {n:keys.length, errs};
}"""
async def main():
  async with async_playwright() as p:
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); pg = await b.new_page(viewport={'width':1280,'height':720})
    await pg.add_init_script("window.__errs=[]; window.__errN=0; addEventListener('error', e => { window.__errs.push(String(e.message)); window.__errN++; }); addEventListener('unhandledrejection', e => { window.__errs.push('rej ' + String(e.reason && e.reason.message || e.reason)); window.__errN++; });")
    await pg.route('**/unpkg.com/**', lambda r: r.abort()); await pg.goto('file://' + __import__('os').environ.get('GAME', '/home/claude/src/game.html')); await pg.wait_for_timeout(1200)
    party = [CLS] if CLS != 'knight' else ['knight']
    _P = [CLS] if CLS == 'ranger' else [CLS, 'ranger']
    await pg.evaluate(f"OPT.speed=5; dispatch({{t:'start', seed:9, roles:{{{CLS}:'host', ranger:'host'}}, party:{_P}, specs:Object.fromEntries({_P}.map(id=>[id,SPECS[id][0].id])), mode:'solo'}})")
    for k in range(150):
      if await pg.evaluate("S.phase==='hero' && !busy()"): break
      await pg.evaluate(r40.STEP); await pg.wait_for_timeout(120)
    r = await pg.evaluate(JS, CLS)
    print(CLS, r['n'], 'cards'); print('\n'.join(r['errs']) or 'no problems')
    await b.close()
asyncio.run(main())
