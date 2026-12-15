"""Nightmare-Affixe in den Schadensvorschauen (15.12.): Incoming-Anzeige der Helden (Shattering, Brutal, Ascending), DoT-Vorschau (Searing/Lacerating),
Kartenvorschau (Thorned, Volatile, Undying, Elusive/Shielding). Vergleich Vorschau == echte Aufloesung. GAME_URL = private Spielkopie. Bilder: SHOT=/tmp/shatfix/x"""
import asyncio, json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import r40
from playwright.async_api import async_playwright
SHOT = os.environ.get('SHOT', '')
R = []
def rec(name, ok, det=''):
    R.append((name, bool(ok))); print(('PASS ' if ok else 'FAIL ') + name, json.dumps(det)[:400])
HELP = r"""() => { window.NT = {
  hero(){ return S.heroes.knight; },
  async setup(o){
    S.difficulty = 'nightmare'; S.runActive = true; if(o.mods) S.diffMods = o.mods;
    for(const h of heroList()){ h.block = 0; h.status = {}; h.hp = h.maxHp; h.dead = false; }
    const h = NT.hero(); h.hp = o.hp; h.block = o.block;
    const E = S.enemies.filter(e => !e.dead);
    E.forEach((e, i) => { const x = o.enemies[i]; e.status = {}; e.block = 0;
      if(!x){ e.intentDone = true; e.nmAfx = []; e.nmV = {}; return; }
      e.hp = e.maxHp = 200; e.nmAfx = x.afx.slice(); e.nmV = {...x.v}; e.nmSt = {}; e.frozen = false; e.mindStun = false; e.intentDone = false;
      if(x.str) e.status.strength = x.str;
      e.intent = {name:'Strike', dmg:x.dmg, hits:x.hits || 1, tgt:x.tgt || 'knight', ...(x.it || {})};
      if(x.roll){ for(let k = 0; k < 30; k++){ rollIntent(e); if(e.intent && e.intent.dmg > 0) break; } e.intent = {...e.intent, tgt:'knight'}; e.intentDone = false; }
      updateUnit(e); });
    heroList().forEach(updateUnit); updateIncoming(); await sleep(60);
  },
  prev(){ const h = NT.hero(), box = h.el.querySelector('.hudstack > .incoming:not(.dmgprev)');
    const n = incomingFor(h), nums = [...box.querySelectorAll('b')].map(b => +b.textContent);
    const kind = (box.className.match(/safe|broken|hit/) || [''])[0];
    const through = kind === 'broken' ? nums[1] : kind === 'hit' ? nums[0] : 0;
    return {n, kind, nums, through, lethal:!!box.querySelector('.dpk'), tip:box.dataset.tip || '', rock:h._incRock || 0, vent:h._incVent || 0, lost:(window.nmShatLost ? nmShatLost(h) : 0), dot:h.el.querySelector('.hp').dataset.tip || ''}; },
  async real(){ const h = NT.hero(); let snap = null; const _sr = startRound;
    startRound = async function(){ if(!snap) snap = {hp:h.hp, block:h.block, dead:!!h.dead || h.hp <= 0}; startRound = _sr; return _sr.apply(this, arguments); };
    const hp0 = h.hp; S.phase = 'hero'; await enemyTurn(); for(let i = 0; i < 200 && (busy() || S.phase !== 'hero'); i++) await sleep(50);
    startRound = _sr; const hp1 = snap ? snap.hp : h.hp;
    return {loss:hp0 - Math.max(0, hp1), dotLoss:Math.max(0, hp1) - h.hp, burn:h.status.burn || 0, bleed:h.status.bleed || 0, dead:snap ? snap.dead : h.dead, blockLeft:snap ? snap.block : null, hpNext:h.hp, phase:S.phase}; },
  async card(o){                                                   // Kartenvorschau (simulatePlay) gegen echtes Ausspielen
    S.difficulty = 'nightmare'; S.runActive = true; for(const u of heroList()){ u.block = 0; u.hp = u.maxHp; u.status = {}; }
    const h = NT.hero(), E = alive(); E.forEach(e => { e.status = {}; e.block = 0; e.nmAfx = []; e.nmV = {}; e.nmSt = {}; e.hp = e.maxHp = 200; });
    const t = E[o.ti || 0]; t.nmAfx = o.afx.slice(); t.nmV = {...o.v}; if(o.thp) t.hp = o.thp; if(o.shield){ E[1].nmAfx = ['shielding']; E[1].nmV = {shielding:25}; }
    const ok = x => { const s = stats(x); return cardD(x).type === 'attack' && s.dmg > 0 && !s.hitsMax && !s.dmgMax && needsTarget(s) && !s.ax; };
    let c = h.hand.find(ok);
    if(!c) for(const P of [h.discard, h.draw]){ const j = P.findIndex(ok); if(j >= 0){ c = P.splice(j, 1)[0]; h.hand.push(c); break; } }
    h.energy = 3; h.turnDone = false; renderHand();
    const sim = await simulatePlay(h.id, c.id, t.id, null);
    const hp0 = heroList().map(u => u.hp), thp0 = t.hp; S.actor = h; S.phase = 'hero';
    await playCard(h, h.hand.indexOf(c), t); for(let i = 0; i < 100 && busy(); i++) await sleep(50);
    const hurt = heroList().map((u, k) => hp0[k] - u.hp), sh = heroList().map(u => (sim._hurt || {})[u.id] || 0);
    return {card:c.key, inHand:h.hand.includes(c), simT:sim[t.id], realT:{hp:Math.max(0, thp0 - Math.max(0, t.hp)), dead:!!t.dead || t.hp <= 0}, hurt, simHurt:sh}; },
}; }"""
CASES = [
  ('Shattering 1 Angreifer 1 Treffer', dict(hp=40, block=20, enemies=[dict(afx=['shattering'], v=dict(shattering=25), dmg=18)])),
  ('Shattering Mehrfachtreffer 3x7', dict(hp=40, block=20, enemies=[dict(afx=['shattering'], v=dict(shattering=30), dmg=7, hits=3)])),
  ('Shattering 2 Angreifer', dict(hp=40, block=30, enemies=[dict(afx=['shattering'], v=dict(shattering=25), dmg=10), dict(afx=['shattering'], v=dict(shattering=30), dmg=9, hits=2)])),
  ('Shattering + normaler Angreifer davor', dict(hp=40, block=24, enemies=[dict(afx=[], v={}, dmg=8), dict(afx=['shattering'], v=dict(shattering=25), dmg=12)])),
  ('Shattering toedlich', dict(hp=6, block=20, enemies=[dict(afx=['shattering'], v=dict(shattering=30), dmg=8, hits=3)])),
  ('Brutal (rollIntent)', dict(hp=60, block=5, enemies=[dict(afx=['brutal'], v=dict(brutal=10), dmg=0, roll=True)])),
  ('Ascending mit Strength', dict(hp=60, block=4, enemies=[dict(afx=['ascending'], v=dict(ascending=2), dmg=9, str=3)])),
  ('Searing + Lacerating (DoT)', dict(hp=60, block=0, dot=1, enemies=[dict(afx=['searing', 'lacerating'], v=dict(searing=2, lacerating=3), dmg=0)])),
]
CARDS = [
  ('Elusive (nicht vorne)', dict(afx=['elusive'], v=dict(elusive=30), ti=1)),
  ('Shielding (Nachbar)', dict(afx=[], v={}, shield=1)),
  ('Thorned', dict(afx=['thorned'], v=dict(thorned=4))),
  ('Undying (ueberlebt)', dict(afx=['undying'], v=dict(undying=25), thp=3)),
  ('Volatile (stirbt)', dict(afx=['volatile'], v=dict(volatile=13), thp=3)),
]
async def main():
    async with async_playwright() as p:
        b, pg, errs = await r40.boot(p, ['knight', 'mage'], 21)
        await pg.evaluate(HELP)
        for name, o in CASES:
            await pg.evaluate("o => NT.setup(o)", o)
            det = await pg.evaluate("() => { const a = stateStr() + '|' + _seed + '|' + uid; NT.prev(); updateIncoming(); heroList().forEach(updateUnit); return a === stateStr() + '|' + _seed + '|' + uid; }")
            if not det: rec(f'{name}: Vorschau aendert Zustand/rng', False)
            pv = await pg.evaluate("() => NT.prev()")
            if SHOT: await pg.screenshot(path=f"{SHOT}_{len(R)}_pre.png")
            rl = await pg.evaluate("() => NT.real()")
            if SHOT: await pg.screenshot(path=f"{SHOT}_{len(R)}_post.png")
            ex = pv['rock'] + pv['vent']; thr = pv['through'] - ex
            dead = rl['dead'] or (ex > 0 and o['hp'] - rl['loss'] - ex <= 0)
            rec(f'{name}: Vorschau {thr} HP (n={pv["n"]}){" (toedlich)" if pv["lethal"] else ""}{" Shattering -%d Block" % pv["lost"] if pv["lost"] else ""} == echt {rl["loss"]}{" (tot)" if rl["dead"] else ""}',
                min(thr, o['hp']) == rl['loss'] and pv['lethal'] == dead, {'pv': pv, 'real': rl})
            if o.get('dot'):
                import re
                nb = sum(int(x) for x in re.findall(r'(\d+) (?:Burn|Bleed)', pv['dot']))
                rec(f'{name}: DoT-Vorschau {nb} == echt {rl["dotLoss"] - pv["rock"]}', nb == rl['dotLoss'] - pv['rock'], {'dot': pv['dot'], 'real': rl})
        for name, o in CARDS:
            await pg.evaluate("o => NT.setup({hp:60, block:0, enemies:[]})", {})
            r = await pg.evaluate("o => NT.card(o)", o)
            if SHOT and name.startswith('Volatile'): pass
            rec(f'Karte {name}: Vorschau Ziel {r["simT"]} / Helden {r["simHurt"]} == echt {r["realT"]} / {r["hurt"]}',
                r['simT'] and r['simT']['hp'] == r['realT']['hp'] and r['simT']['dead'] == r['realT']['dead'] and r['simHurt'] == r['hurt'], r)
        rec('Vorschau ohne Zustands-/rng-Aenderung (stateStr, _seed, uid)', not any(n.endswith('aendert Zustand/rng') for n, _ in R))
        print('ERRS', errs[:5]); await b.close()
    print(f"{sum(ok for _, ok in R)}/{len(R)} PASS")
asyncio.run(main())
