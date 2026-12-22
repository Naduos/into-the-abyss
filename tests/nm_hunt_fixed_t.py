"""22.12.: Hunting lenkt Angriffe mit festem Ziel (Tremor, Tangle, Griff, Markierungen ...) nicht um und verstaerkt sie nicht; normale Einzelangriffe weiterhin schon.
Aufruf: GAME=... python3 tests/nm_hunt_fixed_t.py"""
import asyncio, os, sys
from playwright.async_api import async_playwright
JS = """async ([bio, kind, key]) => { OPT.speed = 20; const zz = t => new Promise(r => setTimeout(r, t)), W = async () => { await zz(150); for(let i = 0; i < 400 && busy(); i++) await zz(20); };
  dispatch({t:'start', seed:7, roles:{knight:'host', mage:'host', brawler:'host'}, party:['knight','mage','brawler'], specs:{knight:'templar', mage:'elemental', brawler:'knockout'}, mode:'solo', difficulty:'nightmare'}); await W();
  S.biome = bio; S.biomeIdx = 0; S.room = 5; S.eliteBag = [key]; await startFight(kind); for(let i = 0; i < 100 && (S.phase !== 'hero' || busy()); i++) await zz(50);
  for(const x of S.enemies) for(const id of Object.keys(NM_AFX_D)) nmTake(x, id);
  const e = S.enemies.find(x => x.elk === key) || alive()[0], L = formationLiving(), out = [], ids = r => r.map(x => x[0].id).join();
  const chk = (name, it, want, tw) => { e.intent = it; const v0 = c3AtkMod(e, 40), t0 = ids(atkTargets(e, it)); nmGive(e, 'hunting'); e.nmSt = {...(e.nmSt || {}), hunt:L[1].id};
    const t1 = ids(atkTargets(e, it)), v1 = c3AtkMod(e, 40), tip = String((intentHTML(e) || {}).tipHtml || '').includes('Hunting'); nmTake(e, 'hunting');
    out.push([name, want === 'fix' ? t0 === t1 && v0 === v1 && !tip && (!tw || t1 === tw) : t1 === L[1].id && v1 > v0 && tip, t0, t1, v0, v1, tip]); };
  const V = e.elv || (e.elv = {}), hit = {atk:'normal', dmg:10, name:'Hit', tgt:L[0].id};
  chk('normaler Angriff jagt', {...hit}, 'hunt');
  if(key === 'colossalworm'){ V.tremor = L[2].id; chk('Devour', {...hit, elx:'devour'}, 'fix', L[2].id); V.tremor = null; chk('Devour ohne Markierung jagt', {...hit, elx:'devour'}, 'hunt');
    // echter Zug: Hunting auf L[1], Tremor auf L[2]
    V.tremor = L[2].id; L[2].status.tremor = 1; nmGive(e, 'hunting'); e.nmSt.hunt = L[1].id; e.intent = {atk:'normal', dmg:16, elx:'devour', name:'Emerge & Devour', tgt:L[0].id}; for(const h of L){ h.hp = h.maxHp = 500; h.block = 0; }
    for(const h of heroList()) dispatch({t:'end', h:h.id}); await zz(300); for(let i = 0; i < 300 && (S.phase !== 'hero' || busy()); i++) await zz(40);
    out.push(['Devour im echten Zug', L[2].hp < 500 && L[1].hp === 500 && L[0].hp === 500, L.map(h => h.id + ' ' + h.hp).join()]); }
  if(key === 'marionettist'){ const tg = L.map(h => h.id); chk('Tangle', {...hit, elx:'tangle', tg}, 'fix', tg.join());
    nmGive(e, 'hunting'); e.nmSt.hunt = L[1].id; e.intent = {atk:'normal', dmg:7, elx:'tangle', name:'Tangle', tg}; for(const h of L){ h.hp = h.maxHp = 500; h.block = 0; }
    for(const h of heroList()) dispatch({t:'end', h:h.id}); await zz(300); for(let i = 0; i < 300 && (S.phase !== 'hero' || busy()); i++) await zz(40);
    out.push(['Tangle im echten Zug', L.every(h => h.hp < 500), L.map(h => h.id + ' ' + h.hp).join()]); }
  if(key === 'bramblegolem'){ V.grip = {h:L[2].id}; chk('Crush', {...hit, elx:'crush', tgt:L[2].id}, 'fix', L[2].id); }
  if(key === 'bloodbloom'){ L[2].status.bloodroot = 1; chk('Harvest', {...hit, elx:'harvest', tgt:L[2].id}, 'fix', L[2].id); }
  if(key === 'phantomduel'){ V.dmgBy = {[S.round + ':' + L[2].id]:9}; chk('Challenge', {...hit}, 'fix', L[2].id); }
  if(key === 'x'){ for(const [f, k] of [['smith','thief'],['wolf','prey'],['poach','quarry']]){ e.efk = f; L[2].status[k] = 1; chk(f, {...hit}, 'fix', L[2].id); delete L[2].status[k]; chk(f + ' ohne Markierung jagt', {...hit}, 'hunt'); } }
  return out; }"""
async def main():
  bad = n = 0
  async with async_playwright() as p:
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    async def one(job):
      nonlocal bad, n
      pg = await (await b.new_context()).new_page(); er = []; pg.on('pageerror', lambda e: er.append(str(e)[:200]))
      await pg.route('**/unpkg.com/**', lambda r: r.abort()); await pg.goto('file://' + os.environ['GAME']); await pg.wait_for_timeout(1200)
      try: r = await pg.evaluate(JS, job)
      except Exception as x: r = [['Ablauf', False, str(x)[:300]]]
      for x in r + ([['Seitenfehler', False, er]] if er else []): n += 1; bad += not x[1]; print('OK  ' if x[1] else 'FAIL', job[2], x[0], '' if x[1] else x[2:], flush=True)
    bio = await b.new_page(); await bio.goto('file://' + os.environ['GAME']); await bio.wait_for_timeout(1000)
    m = await bio.evaluate("ks => ks.map(k => [Object.keys(BIOMES).find(b => (BIOMES[b].elites || []).includes(k)) || 'forest', 'elite', k])", ['colossalworm', 'marionettist', 'bramblegolem', 'bloodbloom', 'phantomduel']); await bio.close()
    await asyncio.gather(*[one(j) for j in m + [['forest', 'normal', 'x']]]); await b.close()
  print(n, 'Pruefungen,', bad, 'Fehler'); sys.exit(1 if bad or not n else 0)
asyncio.run(main())
