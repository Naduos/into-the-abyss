#!/usr/bin/env python3
"""Dauertest: alle Karten x sockelbare Edelsteine x 4 Varianten (normal, Upgrade, Foil, Foil+Upgrade).
 A) Text: der Kartentext muss sich durch den Edelstein aendern (Ausnahmen: Infinite = Kosten, Foil-Edelstein = nur Optik/Zahlen).
 B) Stats: stats() muss sich aendern (sonst Edelstein ohne Wirkung -> muss gesperrt sein).
 C) Kampf-Stichprobe: Karten wirklich spielen, mit/ohne Edelstein, Ergebnis muss sich unterscheiden.
 D) Counter Punch (Knockout Champion) komplett im Kampf: Wirkung = Text, Einzeltreffer doppelt, tote Edelsteine gesperrt.
Aufruf: GAME_URL=file:///pfad/game.html python3 tests/gem_text_all.py [--sample N]   (Ergebnis /tmp/gem_text_all.json, Exit 1 bei Fehlern)"""
import asyncio, sys, json, os, re
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import r40
from playwright.async_api import async_playwright
SAMPLE = int(sys.argv[sys.argv.index('--sample') + 1]) if '--sample' in sys.argv else 60
OUT = '/tmp/gem_text_all.json'
AUDIT = r"""() => {
 const strip = x => String(x).replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
 const clsOfSpec = sp => Object.keys(SPECS).find(c => SPECS[c].some(x => x.id === sp));
 const VAR = [['N',{}],['U',{upgraded:true}],['F',{foil:true}],['FU',{foil:true,upgraded:true}]];
 const SJ = s => JSON.stringify(s, (k, v) => k[0] === '_' || k === 'gemX2' ? undefined : v);   // Marker-Felder zaehlen nicht als Wirkung
 const heroOf = {}; for(const h of heroList()) heroOf[clsOf(h.id)] = h;
 const res = {textSame:[], statsSame:[], errors:[], checked:0};
 for(const k in CARDS){ const d = CARDS[k]; if(d.token || d.curse || d.noGem || d.punchCard) continue;
   const cls = d.char || (d.spec && clsOfSpec(d.spec)); const h = heroOf[cls]; if(!h) continue;
   const keepSpec = h.spec; if(d.spec) h.spec = d.spec;
   for(const [vn, v] of VAR){
     const c0 = {...newCard(k), ...v, gems:[]}; h.deck.push(c0);
     let t0, s0; try { t0 = strip(cardDesc(c0)); s0 = SJ(stats(c0)); } catch(e){ res.errors.push(k+'|'+vn+'|base|'+e.message); h.deck.pop(); continue; }
     const types = Object.keys(GEM_TYPES).filter(t => !GEM_TYPES[t].spec || GEM_TYPES[t].spec === h.spec);
     for(const t of types){ const G = GEM_TYPES[t]; const tier = Math.min(G.maxTier || 9, Math.max(G.minTier || 1, 3)); if(!gemFits(t, tier)) continue;
       let why; try { why = canSocket(c0, {type:t, tier}); } catch(e){ res.errors.push(k+'|'+vn+'|'+t+'|canSocket '+e.message); continue; }
       if(why) continue;
       c0.gems = [{id:1, type:t, tier}]; let t1, s1;
       try { t1 = strip(cardDesc(c0)); s1 = SJ(stats(c0)); } catch(e){ res.errors.push(k+'|'+vn+'|'+t+'|'+e.message); c0.gems = []; continue; }
       c0.gems = []; res.checked++;
       if(t === 'foilgem') continue;                                  // Foil-Edelstein: nur Optik, Pruefung ueber Variante F
       if(t0 === t1 && t !== 'infinite') res.textSame.push(`${k}|${vn}|${t}`);
       if(s0 === s1) res.statsSame.push(`${k}|${vn}|${t}`);
     }
     h.deck.pop(); }
   h.spec = keepSpec; }
 return res; }"""
SAMPLEJS = r"""async (N) => {
 FASTFWD = true; OPT.speed = 60; const out = {same:[], err:[], n:0};
 const wait = async () => { for(let i = 0; i < 400 && busy(); i++) await new Promise(r => setTimeout(r, 10)); };
 const clsOfSpec = sp => Object.keys(SPECS).find(c => SPECS[c].some(x => x.id === sp));
 const heroOf = {}; for(const h of heroList()) heroOf[clsOf(h.id)] = h;
 const GEMS = [['damage',3],['poison',3],['burn',3],['ice',3],['vampire',3],['lightning',3],['protection',3],['knowledge',3],['radius',4],['cuts',4],['energy',5]];
 const SKIP = new Set(['gcombatmom', 'abyssacrifice', 'sggrandfinale', 'c3_chaindet', 'sgblinding']);   // Wirkung braucht Zustand (8 Block, Servants, Cheer, Sigils, Gegnerangriff) - im Probelauf nicht ausloesbar; Text/Stats werden in A/B geprueft
 const keys = Object.keys(CARDS).filter(k => { if(SKIP.has(k) || CARDS[k].imprint || (CARDS[k].up && CARDS[k].up.imprint)) return false;   // Imprint-Karten brauchen Zielkarten in der Hand (Text/Stats werden in A/B geprueft)
  const d = CARDS[k]; return !d.token && !d.curse && !d.noGem && !d.punchCard && (d.type === 'attack' || d.type === 'skill' || d.type === 'block') && (d.char || d.spec) && heroOf[d.char || clsOfSpec(d.spec)]; });
 const step = Math.max(1, Math.floor(keys.length / N)); const sample = keys.filter((k, i) => i % step === 0);
 const sig = h => JSON.stringify([S.enemies.map(e => [e.hp, e.block, e.status]), heroList().map(x => [x.hp, x.maxHp, x.block, x.status, x.hand.length, x.energy]), h.draw.length, h.discard.length, S.enemies.length, h.imprint, JSON.stringify(h.hand.map(x => x.imprints || x.imp || null))]);
 const reset = (h, c) => { S.enemies.forEach(e => { e.dead = false; e.hp = e.maxHp = 3000; e.block = 0; e.status = {}; }); S.phase = 'hero'; h.dead = false; h.hp = 60; h.maxHp = 100; h.block = 0; h.energy = 5; h.status = {}; h.hand = [c]; heroList().forEach(x => { if(x !== h){ x.hp = 50; x.block = 0; x.status = {}; } }); h.turnDone = false; S.actor = h; };
 const run = async (h, c) => { reset(h, c); try { await playCard(h, 0, S.enemies[0]); await wait(); } catch(e){ return 'ERR ' + e.message; } return sig(h); };
 for(const k of sample){ const d = CARDS[k], h = heroOf[d.char || clsOfSpec(d.spec)]; const keep = h.spec; if(d.spec) h.spec = d.spec;
   for(const [t, tier] of GEMS){ const c = {...newCard(k), gems:[]}; h.deck.push(c);
     let why = ''; try { why = canSocket(c, {type:t, tier}); } catch(e){ why = 'x'; }
     if(!why){ const a = await run(h, c); c.gems = [{id:1, type:t, tier}]; const b = await run(h, c); c.gems = [];
       out.n++; if(typeof a === 'string' && a.startsWith('ERR')) out.err.push(k+'|'+t+'|'+a); else if(typeof b === 'string' && b.startsWith('ERR')) out.err.push(k+'|'+t+'|'+b); else if(a === b){ let diff = false; c.gems = [{id:1, type:t, tier}]; for(let r = 0; r < 5 && !diff; r++){ const b2 = await run(h, c); if(b2 !== a) diff = true; } c.gems = []; if(!diff) out.same.push(k+'|'+t); } }   // Zufallswerte (Lightning, Crit): bis zu 5 Wiederholungen mit Edelstein
     h.deck.pop(); }
   h.spec = keep; }
 return out; }"""
PUNCH = r"""async () => {
 FASTFWD = true; OPT.speed = 60; const h = S.heroes.brawler, res = {rows:[], fail:[]};
 const real = h.deck.find(x => cardD(x).punchCard);
 const strip = x => String(x).replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
 const VAR = [['N',{}],['U',{upgraded:true}],['F',{foil:true}],['FU',{foil:true,upgraded:true}]];
 const GEMS = [['poison',2],['poison',4],['burn',2],['burn',4],['ice',2],['ice',4],['damage',2],['damage',4],['lightning',2],['vampire',2],['vampire',4],['radius',3],['radius',4],['bellgem',4],['foilgem',4]];
 const DEAD = ['cuts','protection','knowledge','energy','haste','retaingem','furygem'];
 const total = () => S.enemies.reduce((a, e) => a + (e.maxHp - e.hp), 0);
 const reset = () => { S.enemies.forEach(e => { e.dead = false; e.hp = e.maxHp = 5000; e.block = 0; e.status = {}; }); while(S.enemies.length < 3) S.enemies.push({...S.enemies[0], status:{}}); S.enemies.forEach(e => { e.hp = e.maxHp = 5000; e.status = {}; });
   h.hp = 50; h.maxHp = 100; h.block = 0; h.status = {fury:10}; h.koTimes = 0; S.phase = 'hero'; };
 const fire = async () => { reset(); const hp0 = h.hp, mh0 = h.maxHp; await knockoutPunch(h);
   const e0 = S.enemies[0]; return {dmg:S.enemies.map(e => e.maxHp - e.hp), st:{...e0.status}, heal:h.hp - hp0, mhp:h.maxHp - mh0, hasBlock:h.block, hasFury:h.status.fury}; };
 for(const [vn, v] of VAR){
   real.upgraded = !!v.upgraded; real.foil = !!v.foil; real.gems = [];
   const base = await fire(), bt = strip(cardDesc(real)), bs = stats(real);
   for(const [t, tier] of GEMS){
     if(t === 'foilgem' && v.foil) continue;
     real.gems = [{id:1, type:t, tier}]; const why = canSocket({...real, gems:[]}, {type:t, tier});
     const s = stats(real), txt = strip(cardDesc(real)), r = await fire(); real.gems = [];
     const row = {k:`punch|${vn}|${t}${tier}`, txt, sockable:!why}; let bad = [];
     if(why){ bad.push('Edelstein gesperrt, sollte aber wirken: '+why); }
     if(txt === bt && t !== 'foilgem') bad.push('Text unveraendert');
     const per = Math.max(...r.dmg) ? r.dmg[0] : 0;   // Schaden auf Hauptziel (inkl. 10% MaxHP, Ziel-MaxHP-Upgrade, Zufall bei Lightning)
     if(t === 'poison' || t === 'burn' || t === 'ice'){ const want = s.punchFx[t]; const got = r.st[t] || 0; if(want !== got) bad.push(`Kampf ${got} != Karte ${want}`); if(!new RegExp(`Apply ${want} ${t[0].toUpperCase()+t.slice(1)} per hit`).test(txt)) bad.push('Text zeigt '+t+' nicht'); const g = GEMS && tier; const reg = {poison:2*tier, burn:2*tier, ice:2*(tier-1)}[t]; if(want !== reg) bad.push(`Einzeltreffer-Doppelwert erwartet ${reg}, Karte ${want}`); }
     if(t === 'damage'){ const want = 2 * tier; if(r.dmg[0] - base.dmg[0] !== want) bad.push(`Schaden +${r.dmg[0]-base.dmg[0]} statt +${want}`); if(s.punchDmg - bs.punchDmg !== want) bad.push('Kartenwert nicht doppelt'); }
     if(t === 'lightning'){ const lo = r.dmg[0] - base.dmg[0]; if(lo < 0 || lo > 2*(2*tier-1)) bad.push(`Lightning ausserhalb 0-${2*(2*tier-1)}: ${lo}`); if(s.punchRange !== 2*(2*tier-1)) bad.push('Lightning-Spanne nicht doppelt, '+s.punchRange); }
     if(t === 'vampire'){ const want = 2*(tier-1); if(s.punchLeech !== want) bad.push(`Vampir ${s.punchLeech} statt ${want}`); if(r.heal - base.heal < want - 1) bad.push('Kampf heilt zu wenig'); if(!txt.includes(`Heal ${want} per hit`)) bad.push('Text zeigt Vampir nicht'); }
     if(t === 'radius'){ const n = r.dmg.filter(x => x > 0).length; if(n !== tier - 1) bad.push(`Radius trifft ${n} statt ${tier-1}`); if(!/more enem/.test(txt)) bad.push('Text zeigt Radius nicht'); }
     if(t === 'cuts' || t === 'bellgem'){ if(r.dmg[0] < base.dmg[0]*1.9) bad.push('2. Treffer fehlt im Kampf'); if(!/(Triggers 2|×2)/.test(txt)) bad.push('Text zeigt Mehrfach nicht'); }
     if(t === 'foilgem' && !(r.dmg[0] > base.dmg[0])) bad.push('Foil ohne mehr Schaden');
     row.res = {dmg:r.dmg[0], st:r.st, heal:r.heal}; row.ok = !bad.length; row.bad = bad; res.rows.push(row); if(bad.length) res.fail.push(row.k+': '+bad.join('; '));
   }
   for(const t of DEAD){ const tier = Math.max(GEM_TYPES[t].minTier, 3); const why = canSocket({...real, gems:[]}, {type:t, tier: Math.min(tier, GEM_TYPES[t].maxTier || 9)});
     if(!why){ res.fail.push(`punch|${vn}|${t}: Edelstein ohne Wirkung ist sockelbar`); }
     // Altstand: schon eingesockelter toter Stein darf weder Text noch Wirkung zeigen
     real.gems = [{id:1, type:t, tier:Math.min(tier, GEM_TYPES[t].maxTier || 9)}]; const tx = strip(cardDesc(real)); real.gems = [];
     if(/(Gain \d+ (Block|Energy|Fury)|Draw \d+|Initiate|Retain)/.test(tx)) res.fail.push(`punch|${vn}|${t}: Altstand zeigt Text ohne Wirkung: ${tx}`);
   }
 }
 real.upgraded = false; real.foil = false; real.gems = [];
 return res; }"""
async def party(p, pty):
    b, pg, errs = await r40.boot(p, party=pty, seed=7, specs={'brawler': 'knockout'} if 'brawler' in pty else None)
    await pg.evaluate("OPT.speed=60")
    return b, pg, errs
async def main():
    R = {'textSame':[], 'statsSame':[], 'errors':[], 'sample':{'same':[], 'err':[], 'n':0}, 'punch':None, 'jsErrors':[], 'checked':0}
    async with async_playwright() as p:
        async def one(pty):
            b, pg, errs = await party(p, pty)
            a = await pg.evaluate(AUDIT); s = await pg.evaluate(SAMPLEJS, SAMPLE // 2); u = await pg.evaluate(PUNCH) if 'brawler' in pty else None
            await b.close(); return a, s, u, errs
        for a, s, u, errs in await asyncio.gather(*[one(x) for x in (['knight','mage','assassin','ranger'], ['brawler','soulbinder','eldritch','singer'])]):
            for k in ('textSame','statsSame','errors'): R[k] += a[k]
            R['checked'] += a['checked']; R['sample']['same'] += s['same']; R['sample']['err'] += s['err']; R['sample']['n'] += s['n']
            if u: R['punch'] = u
            R['jsErrors'] += errs
    json.dump(R, open(OUT, 'w'), indent=1)
    bad = len(R['textSame']) + len(R['statsSame']) + len(R['errors']) + len(R['sample']['same']) + len(R['sample']['err']) + len(R['punch']['fail']) + len(R['jsErrors'])
    print(f"geprueft {R['checked']} Karte/Edelstein/Variante; Text gleich {len(R['textSame'])}, Stats gleich {len(R['statsSame'])}, Fehler {len(R['errors'])}; Kampfprobe {R['sample']['n']}: wirkungslos {len(R['sample']['same'])}, Fehler {len(R['sample']['err'])}; Counter Punch {len(R['punch']['rows'])} Faelle, Fehler {len(R['punch']['fail'])}; JS-Fehler {len(R['jsErrors'])}")
    for k in ('textSame','statsSame','errors'):
        if R[k]: print(k, sorted(set(x.split('|')[0]+'|'+x.split('|')[-1] for x in R[k]))[:60])
    for k in ('same','err'):
        if R['sample'][k]: print('sample', k, R['sample'][k][:40])
    for x in R['punch']['fail'][:30]: print(' ', x)
    print('OK' if not bad else 'FEHLER (Details ' + OUT + ')'); sys.exit(1 if bad else 0)
asyncio.run(main())
