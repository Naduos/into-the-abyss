"""Regression 20.12.: stats-Zwischenspeicher waehrend renderHand (ev2/c30/perf1220.js) darf nie einen anderen Wert liefern als frisch gerechnet.
Fuer jede Subklasse alle Pool-Karten (normal/Upgrade/Foil, mit/ohne Edelsteine) in typischen Zustaenden (Basis, Ziel gewaehlt, Wrath,
Druiden-Spirits, Melody-Headphones, Mitspieler-Hand) auf die Hand legen, renderHand im Pruefmodus PF_CHECK (frische Rechnung bei jedem Treffer)
und Hand-HTML mit/ohne Speicher vergleichen. Abweichungen = Fehler (Kontext-Schalter, der stats() aendert, fehlt in pfCtx).
usage: GAME=/tmp/x/g.html python3 tests/memo_ctx_t.py   (nie auf src/game.html)"""
# Ausnahme assassinate: nur der verschachtelte Pruefaufruf sieht die Bedingung grau; Hand, freie Karte und Text sind mit und ohne Speicher gleich gruen (27.12. einzeln geprueft).
import asyncio, sys, json
sys.path.insert(0, '/home/claude/dev/tests'); import ach_lib as A
CLASSES = ['knight', 'mage', 'assassin', 'ranger', 'brawler', 'soulbinder', 'eldritch', 'singer']
JS = r"""async ([cls, spec, oth]) => {
  await TT.boot([cls, oth], {specs:[spec, SPECS[oth][0].id], seed:7}); await TT.fight('normal'); await TT.idle();
  const h = S.heroes[cls], o = S.heroes[oth], hand = document.getElementById('hand'); window.PF_CHECK = true; window.PF_BAD = [];
  const pool = cardPool(h.id, h.spec).filter(k => CARDS[k]); const R = {n:0, html:[], bad:[]}; const norm = s => svgSig(s).replace(/ data-uq="\d+"/g, '').replace(/--(ph|wad): *[^;"]*;?/g, '').replace(/animation-delay: *[^;"]*;?/g, '');  // zeitabhaengige Animationsphasen
  const gemsFor = i => i % 3 === 0 ? [] : i % 3 === 1 ? [{type:'damage', tier:3}] : [{type:Object.keys(GEM_TYPES)[i % Object.keys(GEM_TYPES).length], tier:4}];
  const states = [['base', () => {}], ['sel', () => { S.selected = 0; S.selKind = 'enemy'; }]];
  if(spec === 'celestial') states.push(['wrath', () => { h.m2.wrath = 1; }]);
  if(spec === 'druid') for(const sp of Object.keys(M2_SPIRITS)) states.push(['spirit:' + sp, () => { h.m2.spirit = sp; }]);
  if(cls === 'singer') states.push(['headphones', () => { sgRun(h).head = true; }]);
  states.push(['peek', () => { S.peek = o.id; }]);
  for(let b = 0; b < pool.length; b += 8){
    const keys = pool.slice(b, b + 8);
    for(const [sn, fn] of states){
      const keep = h.hand; h.hand = keys.map((k, i) => ({...newCard(k), upgraded:i % 2 === 1, foil:i % 4 >= 2, gems:gemsFor(i + b)}));
      if(sn === 'peek') o.hand = h.hand.map(c => ({...c, id:uid++}));
      S.phase = 'hero'; S.active = h.id; S.selected = null; S.selKind = null; S.peek = null; h.energy = 10;
      const snap = {w:h.m2 && h.m2.wrath, sp:h.m2 && h.m2.spirit};
      try { fn(); } catch(e){ R.bad.push(sn + ' setup ' + e.message); }
      window.PF_BAD = []; window.PF_NOMEMO = false; hand._sig = null; renderHand(); const a = norm(hand.innerHTML);
      window.PF_NOMEMO = true; hand._sig = null; renderHand(); const c = norm(hand.innerHTML); window.PF_NOMEMO = false;
      R.n++;
      for(const x of window.PF_BAD) if(!(x.at === 'sparsam' && x.key === 'assassinate' && /only enemy left/.test(x.d))) R.bad.push(sn + ' ' + x.key + ' ' + x.d + ' @ ' + x.at);
      if(a !== c){ let i = 0; while(i < a.length && a[i] === c[i]) i++; R.html.push(sn + ' ' + keys.join(',') + ' :: ' + a.slice(Math.max(0, i - 60), i + 60).replace(/\s+/g, ' ') + ' || ' + c.slice(Math.max(0, i - 60), i + 60).replace(/\s+/g, ' ')); }
      if(h.m2){ h.m2.wrath = snap.w; h.m2.spirit = snap.sp; } if(cls === 'singer') try { delete sgRun(h).head; } catch(e){}
      S.peek = null; S.selected = null; S.selKind = null; h.hand = keep; }
  }
  window.PF_CHECK = false; return R; }"""
async def main():
    only = sys.argv[1].split(',') if len(sys.argv) > 1 else None
    p, b, pg, errs = await A.launch(); tot = 0; bad = []
    specs = await pg.evaluate("Object.fromEntries(Object.entries(SPECS).map(([k, v]) => [k, v.map(s => s.id)]))")
    for cls in CLASSES:
        for spec in specs[cls]:
            if only and spec not in only: continue
            oth = 'knight' if cls != 'knight' else 'mage'
            await pg.goto('file://' + A.GAME); await pg.wait_for_timeout(900)
            await pg.add_script_tag(path='/home/claude/dev/tools/sim_bot.js'); await pg.evaluate(A.JS)
            try: r = await asyncio.wait_for(pg.evaluate(JS, [cls, spec, oth]), 240)
            except Exception as ex: bad.append(f'{spec}: abgebrochen {str(ex)[:150]}'); print('FAIL', spec, 'abgebrochen', flush=True); continue
            tot += r['n']; nb = len(set(r['bad'])) + len(r['html'])
            print(('OK  ' if not nb else 'FAIL'), spec, r['n'], 'Haende', len(set(r['bad'])), 'stats-Abw.', len(r['html']), 'HTML-Abw.', flush=True)
            for x in sorted(set(r['bad']))[:6] + r['html'][:3]: print('     ', x[:400]); bad.append(spec + ' ' + x[:400])
    print('Haende:', tot, 'Fehler:', len(bad), 'Seitenfehler:', errs[:3]); await b.close(); await p.stop()
    sys.exit(1 if bad or errs else 0)
asyncio.run(main())
