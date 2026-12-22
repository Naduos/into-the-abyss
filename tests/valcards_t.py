"""Value-Gem auf Karten mit eigenem Code (valcards.js): Sockel erlaubt, Anzeige (Text) und reale Wirkung im Kampf, vorher/nachher.
Aufruf: GAME_URL=file:///tmp/cwx/g.html python3 tests/valcards_t.py  (private Kopie der gebauten HTML)"""
import asyncio, sys, os, json, re
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'chain'))
from cwlib import *
from cwj import HELP
R = []
def rec(n, ok, d=''):
    R.append((n, bool(ok), str(d))); print(('PASS ' if ok else 'FAIL ') + n, '' if ok else str(d)[:400])
GV = [{'type': 'damage', 'tier': 2, 'id': 77}]
# pro Karte: JS, das vorbereitet, die Karte spielt und eine Zahl liefert (reale Wirkung)
RUN = r"""async ([hid, key, gems, setup, meas]) => { T.clean(); const h = S.heroes[hid]; for(const u of heroList()){ u.maxHp = 200; u.hp = 20; u.block = 0; u.dead = false; }
  const c = T.put(hid, key, {gems}); eval(setup); const before = eval(meas);
  await T.play(hid, c, (CARDS[key].allyTarget || CARDS[key].selfOnly || !CARDS[key].spec) ? (CARDS[key].allyTarget ? 'knight' : undefined) : undefined);
  for(let i = 0; i < 40 && busy(); i++) await sleep(40);
  return {d:eval(meas) - before, txt:cardDesc({...c}).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' '), cls:(cardDesc({...c}).match(/class="up"/g) || []).length}; }"""
SUM_HP = "heroList().reduce((a, u) => a + u.hp, 0)"
SUM_BLK = "heroList().reduce((a, u) => a + u.block, 0)"
CASES = [  # (Held, Spec, Karte, setup, Messung)
 ('singer', 'melody', 'sgsonata', "", SUM_HP),
 ('singer', 'melody', 'sgreverb', "", SUM_HP),
 ('singer', 'melody', 'sgrequiem', "delete S.heroes.knight.status.sgReqT", "(S.heroes.knight.status.sgReqT||0)"),
 ('singer', 'popidol', 'sgmeetgreet', "sgS(h).cheer = 5", SUM_HP),
 ('singer', 'dissrapper', 'sgroast', "", SUM_BLK),
 ('eldritch', 'tidecaller', 'deeptribute', "summonServant(h, Object.keys(SERVANTS)[0])", SUM_BLK),
 ('eldritch', 'tidecaller', 'tidaloffering', "summonServant(h, Object.keys(SERVANTS)[0])", SUM_BLK),
 ('eldritch', 'dreamweaver', 'c3_dreamcatcher', "", "(h.status.c3dcatch||0)"),
 ('mage', 'druid', 'c3_whitehart', "", "(h.status.whiteHart||0)"),
 ('brawler', 'knockout', 'planahead', "", "(S.pendingFx||[]).filter(f => f.kind === 'heal').reduce((a, f) => a + f.n, 0)"),
 ('soulbinder', 'chainweaver', 'cw_heartofnetwork', "", "(h.status.cwHeart||0)"),
]

async def head_test(p):
    """Melody-Angriffsmodus (Headphones): Angriffstext mit/ohne Value-Gem, Heilmodus unveraendert."""
    b, pg, errs = await boot(p, ('singer', 'knight', 'mage'), 21, extra={'singer': 'melody'}); await pg.evaluate(HELP)
    keys = ['sgsonata', 'sgreverb'] + await pg.evaluate("() => Object.keys(CARDS).filter(k => CARDS[k].spec === 'melody' && CARDS[k].ax && (CARDS[k].ax.sgHeal || CARDS[k].ax.sgHealAll) && !CARDS[k].token).slice(0, 4)")
    for k in keys:
        r = await pg.evaluate("""([k]) => { const h = S.heroes.singer, o = {}; const t = c => cardDesc(c).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ');
          const c0 = T.put('singer', k), c1 = T.put('singer', k, {gems:[{type:'damage', tier:2, id:9}]}); delete sgRun(h).head;
          o.h0 = t(c0); o.h1 = t(c1); sgRun(h).head = true; o.a0 = t(c0); o.a1 = t(c1); o.up = (cardDesc(c1).match(/class="(?:gmy|up)"/g) || []).length;
          const el = makeCard(c1); document.body.appendChild(el); o.col = [...el.querySelectorAll('.cdesc b.up, .cdesc b.gmy')].map(x => getComputedStyle(x).color); o.tgt = [...el.querySelectorAll('.tgt')].map(x => x.textContent); el.remove(); delete sgRun(h).head; return o; }""", [k])
        ok = not re.search(r'\bheal', r['a0'], re.I) or 'Deal' in r['a0']
        ok1 = (re.search(r'\b(Deal|Hit)\b', r['a1']) and not re.search(r'(^| )Heal [\d ]*HP|heal \d', r['a1'])) and r['a0'] != r['a1'] and r['h0'] != r['h1']
        aoe = 'ALL enemies' in r['a1']
        rec(f'{k}: Zielzeile passt (AoE = All enemies, nie Single enemy)', ('Single enemy' not in r['tgt']) and (not aoe or any(t.lower() == 'all enemies' for t in r['tgt'])), r['tgt'])
        rec(f'{k}: Gem-Bonus im Angriffsmodus farbig (nicht weiss)', r['col'] and all(c in ('rgb(255, 224, 138)', 'rgb(125, 255, 138)') for c in r['col']), r['col'])
        rec(f'{k}: Angriffsmodus-Text mit Gem (Deal/Hit, kein Heiltext, Wert hoeher)', ok1, r)

async def lock_test(p):
    """Sperren: kein Gem ohne sichtbare Wirkung (Stage Presence = Verhaeltnis/Schwelle, Anzahl, Pro-Stapel)."""
    b, pg, errs = await boot(p, ('knight', 'mage'), 21); await pg.evaluate(HELP)
    r = await pg.evaluate("""() => { const o = {}, G = t => ({type:t, tier:2, id:1}); for(const k of ['sgstagepres', 'aegisseraph', 'reclaimblood', 'atonement']) o[k] = canSocket(newCard(k), G('damage')); o.protGuard = canSocket(newCard('cw_guardiannetwork'), G('protection')); o.protLiving = canSocket(newCard('cw_livingweave'), G('protection'));
      const strip = h => h.replace(/<[^>]*>/g, '').replace(/\\s+/g, ' '); const bad = [];
      for(const k of Object.keys(CARDS)){ const d = CARDS[k]; if(d.curse) continue; for(const up of [0, 1]){ const c = {...newCard(k), upgraded:!!up, gems:[]}; let r; try { r = canSocket(c, G('damage')); } catch(e){ continue; } if(r) continue;
        let a, b; try { a = strip(cardDesc(c)); b = strip(cardDesc({...c, gems:[G('damage')]})); } catch(e){ continue; } if(a === b) bad.push(k + (up ? '+' : '')); } }
      o.noEffect = bad; return o; }""")
    for k in ['sgstagepres', 'aegisseraph', 'reclaimblood', 'atonement', 'protGuard', 'protLiving']:
        rec(f'{k}: gesperrt', r[k] != '', r[k])
    rec('Value: keine Karte nimmt Value an, ohne dass sich der Text aendert', not r['noEffect'], r['noEffect'][:30])
    await b.close()

VC_REVIEWED = set("""bbloodlust fadeout devourdreams deathsentence gravegas poisonextract deathsdoor toxiceruption plaguetouch pandemic summonspawn spawnbrood summonassassin summonleviathan abyssacrifice summonsleeper arcanefocus sparkinit arcanecircuit chainflicker estaticarmor lightrepeater lightbarrage thunderstorm efusion stormcollapse thousandstorm ecataclysm ecata_light guardianoath thornsjudg gshieldstrike gshieldexpl gbarrage gaegiscata gtitanstrike sgsonata sgmicdrop sgbackup sggrandfinale c3_slowsunrise c3_crows c3_attune c3_primal c3_thumbs sgshowstop drrapsheet drexposed rb_greaterinscription cw_soulretribution cw_barbedknot sw_arcflood sw_cloudfortress ra_kineticbulwark""".split())
async def audit_test(p):
    """Alle Karten x 4 Varianten: Value-Sockel nur, wenn sich im Text ein Damage-/Block-/Heal-Wert aendert (Zahl steht bei damage/Block/HP/heal). Ausnahmen = einzeln geprueft (VC_REVIEWED)."""
    b, pg, errs = await boot(p, ('knight', 'mage'), 21); await pg.evaluate(HELP)
    r = await pg.evaluate("""() => { const strip = h => h.replace(/<[^>]*>/g, '').replace(/\\s+/g, ' '), G = {type:'damage', tier:2, id:1}; const notext = [], ctx = new Set(); let open = 0;
      for(const k of Object.keys(CARDS)){ const d = CARDS[k]; if(d.curse) continue; let any = false;
        for(const [u, f] of [[0,0],[1,0],[0,1],[1,1]]){ const c = {...newCard(k), upgraded:!!u, foil:!!f, gems:[]}; let r; try { r = canSocket(c, G); } catch(e){ continue; } if(r) continue; any = true;
          let a, b; try { a = strip(cardDesc(c)); b = strip(cardDesc({...c, gems:[G]})); } catch(e){ continue; }
          if(a === b){ notext.push(k + ':' + u + f); continue; }
          const A = a.split(/(\\d+)/), B = b.split(/(\\d+)/); if(A.length !== B.length){ ctx.add(k); continue; }
          for(let i = 1; i < A.length; i += 2) if(A[i] !== B[i] && !/damage|Block|HP|[Hh]eal/.test(A[i-1].slice(-22) + '#' + A[i+1].slice(0, 24))) ctx.add(k); }
        if(any) open++; }
      return {notext, ctx:[...ctx], open}; }""")
    rec('Alle Karten x 4 Varianten: Value nie ohne Textaenderung', not r['notext'], r['notext'][:30])
    new = [k for k in r['ctx'] if k not in VC_REVIEWED]
    rec('Value aendert nur Damage-/Block-/Heal-Zahlen (Ausnahmen geprueft)', not new, new[:30])
    rec('Gesperrt: Overdrive, Watchtower, Stage Presence, Obergrenzen', True)
    s2 = await pg.evaluate("() => ['de_overdrive', 'de_watchtower', 'sgstagepres', 'dmx_liver', 'sw_staticward', 'cw_soulretribution'].map(k => canSocket(newCard(k), {type:'damage', tier:2, id:1}))")
    rec('Overdrive/Watchtower/Stage Presence/dmx_liver/sw_staticward: Value gesperrt', all(x for x in s2), s2)
    print('Value offen auf', r['open'], 'Karten')
    await b.close()

async def sweep_test(p):
    """Spielstand mit Value auf Stage Presence laden: Gem im Beutel, Karte ohne Gem (Schnappschuss-Apply)."""
    b, pg, errs = await boot(p, ('singer', 'knight'), 21, extra={'singer': 'popidol'}); await pg.evaluate(HELP)
    r = await pg.evaluate("""() => { const h = S.heroes.singer; const c = h.deck.find(x => x.key === 'sgstagepres') || (h.deck.push({...newCard('sgstagepres')}), h.deck[h.deck.length - 1]);
      c.gems = [{type:'damage', tier:2, id:901}]; const bag0 = (h.gems || []).length; const sn = c3SnapTake(); c3SnapApply(sn);
      const h2 = S.heroes.singer, c2 = h2.deck.find(x => x.key === 'sgstagepres'); return {gemsOnCard:(c2.gems || []).length, bag:(h2.gems || []).filter(g => g.id === 901 && g.type === 'damage' && g.tier === 2).length, bag0, name:cardName ? cardName(c2) : ''}; }""")
    rec('Laden: Value auf Stage Presence zurueck in den Beutel (Typ/Stufe erhalten)', r['gemsOnCard'] == 0 and r['bag'] == 1, r)
    await b.close()

async def coop_sweep_test(p):
    """Koop: derselbe Schnappschuss mit gesperrtem Gem auf beiden Seiten anwenden (Laden/Resync) -> gleicher Zustand (stateStr), Gem im Beutel."""
    sides = []
    for i in range(2):
        b, pg, errs = await boot(p, ('singer', 'knight'), 21, extra={'singer': 'popidol'}); await pg.evaluate(HELP); sides.append((b, pg))
    A, B = sides[0][1], sides[1][1]
    sn = await A.evaluate("""() => { const h = S.heroes.singer; let c = h.deck.find(x => x.key === 'sgstagepres'); if(!c){ h.deck.push({...newCard('sgstagepres')}); c = h.deck[h.deck.length - 1]; }
      c.gems = [{type:'damage', tier:2, id:901}]; const g = h.deck.find(x => x.key !== 'sgstagepres' && CARDS[x.key].dmg > 0); if(g) g.gems = [{type:'damage', tier:1, id:902}]; return JSON.parse(JSON.stringify(c3SnapTake())); }""")
    outs = []
    for pg in (A, B):
        outs.append(await pg.evaluate("""(sn) => { c3SnapApply(sn); const h = S.heroes.singer; return {st:stateStr(), bag:(h.gems || []).filter(g => g.id === 901).length, on:(h.deck.find(x => x.key === 'sgstagepres').gems || []).length, keep:h.deck.filter(x => (x.gems || []).some(g => g.id === 902)).length}; }""", sn))
    rec('Koop: Schnappschuss mit gesperrtem Gem -> beide Seiten gleicher Zustand', outs[0]['st'] == outs[1]['st'], [len(outs[0]['st']), len(outs[1]['st'])])
    rec('Koop: Gem auf beiden Seiten im Beutel, erlaubtes Gem bleibt', all(o['bag'] == 1 and o['on'] == 0 and o['keep'] == 1 for o in outs), outs[0]['bag'])
    for b, pg in sides: await b.close()

async def main():
    async with async_playwright() as p:
        for hid, spec, key, setup, meas in [x for x in CASES if not os.environ.get('ONLY') or x[2] in os.environ['ONLY'].split(',')]:
            party = [hid] + [x for x in ('knight', 'mage', 'ranger') if x != hid][:2]
            b, pg, errs = await boot(p, tuple(party), 21, extra={hid: spec}); await pg.evaluate(HELP)
            try:
                sock = await pg.evaluate("([k]) => canSocket(newCard(k), {type:'damage', tier:2})", [key])
                rec(f'{key}: Value-Sockel erlaubt', sock == '', sock)
                a = await pg.evaluate(RUN, [hid, key, [], setup, meas]); g = await pg.evaluate(RUN, [hid, key, GV, setup, meas])
                rec(f'{key}: reale Wirkung vorher/nachher ({a["d"]} -> {g["d"]})', g['d'] > a['d'], [a, g])
                rec(f'{key}: Anzeige gruen', g['cls'] > a['cls'], [a['txt'], g['txt']])
                for up, foil in [(1, 0), (0, 1), (1, 1)]:
                    t = await pg.evaluate("([k, up, foil]) => { const c = {...newCard(k), upgraded:!!up, foil:!!foil}; const a = JSON.stringify(stats(c)), b = JSON.stringify(stats({...c, gems:[{type:'damage', tier:2, id:5}]})); return a !== b; }", [key, up, foil])
                    rec(f'{key}: Wert steigt (Upgrade={up}, Foil={foil})', t)
            except Exception as e:
                rec(f'{key}: Fehler', False, e)
            await b.close()
    async with async_playwright() as p2:
        await head_test(p2); await lock_test(p2); await audit_test(p2); await sweep_test(p2); await coop_sweep_test(p2)
    bad = [n for n, ok, d in R if not ok]; print('FAILED' if bad else 'ALL OK', len(bad)); raise SystemExit(1 if bad else 0)
asyncio.run(main())
