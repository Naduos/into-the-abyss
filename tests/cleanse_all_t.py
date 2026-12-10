"""Regressionstest 10.12.: Sind alle Helden-Debuffs, die cleansebar sein sollen, ueber ALLE Cleanse-Wege cleansebar (und feste nicht)?
Debuff-Listen werden zur Laufzeit aus den Spieldaten gebaut (HERO_DEBUFF_KEYS, DEBUFF_SET, STATUS.locked, Tooltip-Text).
Deckt alle HERO_DEBUFF_KEYS ab (seit Paket 6 auch ice, mark, owed, dream, hShut).
Wege: Astral Remedy (Remove 1), Cleansing Ray / Gaia's Embrace (alles), Ice Bath (cleanseN), Wobbly Fortress (cleanseSelf), Indomitable und Holy Recovery
(Stapel), Singer Cleansing Sound, Verdant Grace (Deer), Rift Sanctuary, dazu Warding-Gem (beim Auftragen und als Deck-Effekt).
Aufruf: GAME=/pfad/game.html python3 tests/cleanse_all_t.py   (Standard: private Kopie /tmp/cleanse_all/w/g.html)
Ausgabe: /tmp/cleanse_all/cleanse_all_res.md, Exitcode 1 bei Fehlern."""
import asyncio, sys, json, os
os.environ.setdefault('GAME', '/tmp/cleanse_all/w/g.html')
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import ach_lib
OUT = os.environ.get('OUT', '/tmp/cleanse_all'); os.makedirs(OUT, exist_ok=True)
# (Karte, Spec, Erwartung): 'ganz' = Debuff weg, 'stapel' = mindestens ein Stapel weg (nicht 'nein')
ROUTES = [('astralremedy', 'celestial', 'ganz'), ('cleansingray', 'celestial', 'ganz'), ('icebath', 'celestial', 'ganz'), ('wobblyfort', 'drunkmaster', 'ganz'),
          ('gaiaembrace', 'druid', 'ganz'), ('c3_spd_grace', 'druid', 'ganz'), ('sgcleansing', 'melody', 'ganz'), ('ra_sanctuary', 'rift', 'ganz'),
          ('indomitable', 'barbarian', 'stapel'), ('holyrecovery', 'templar', 'stapel')]
INFO = r"""async()=>{ await TT.boot(['mage'],{specs:['celestial']}); const h=TT.hero(); const tip=(k,n)=>{ try{ return String(STATUS[k].tip(n,h)).replace(/<[^>]+>/g,''); }catch(e){ return ''; } };
 const cand=[...new Set([...HERO_DEBUFF_KEYS,...DEBUFF_SET])].filter(k=>STATUS[k]);
 const unrem=cand.filter(k=>(STATUS[k].locked||/Unremovable/.test(tip(k,2))) && !HERO_DEBUFF_KEYS.includes(k));
 // Gegner-Debuffs der Helden: HERO_DEBUFF_KEYS (+ Hauled). Reine Gegner-Debuffs (Ice, Mark ...) tauchen nicht auf Helden auf.
 const cl=[...new Set([...HERO_DEBUFF_KEYS])].filter(k=>STATUS[k]&&!STATUS[k].locked);
 const gm=[...GM_WARD_SKIP]; return {cl, unrem, tips:Object.fromEntries([...cl,...unrem].map(k=>[k,tip(k,2)])), gm}; }"""
SETUP = r"""async([cls,spec])=>{ await TT.boot([cls],{specs:[spec]}); await TT.idle(); S.biome='forest'; S.room=3; S.phase='map'; await startFight('normal'); await TT.idle(); const h=TT.hero(); h.hp=h.maxHp=300; return h.id; }"""
PLAY = r"""async([id,keys])=>{ const h=TT.hero(); for(const k of Object.keys(h.status)) delete h.status[k]; h.m2dbs=[]; h.block=0; h.hp=Math.min(h.hp,h.maxHp-30); h.energy=10; h.hand=h.hand.filter(x=>!x.tmpT);
  if(h.m2){ h.m2.wrath=0; h.m2.heals=0; } const cd=CARDS[id]; if(h.m2 && cd.ax && cd.ax.spReq) h.m2.spirit=cd.ax.spReq;
  for(const k of keys) h.status[k]=2; updateUnit(h); const c=newCard(id); c.tmpT=1; h.hand.push(c); S.active=h.id; S.phase='hero';
  const a={t:'play',h:h.id,card:c.id}; if(cd.allyTarget||cd.selfOnly||cd.anyTarget) a.target=h.id; else { const e=alive()[0]; if(e) a.target=e.id; }
  dispatch(a); await TT.idle(); return {played:!h.hand.some(x=>x.id===c.id), left:Object.fromEntries(keys.map(k=>[k,h.status[k]||0]))}; }"""
WARD = r"""async([keys,mode])=>{ const out={}; const h=TT.hero(); for(const k of keys){ for(const q of Object.keys(h.status)) delete h.status[q]; S.gmWdUsed=0;
  if(mode==='ward') h.status.gmWard=1; else { const c=newCard('heavystrike'); c.gems=[{id:991,type:'wardinggem',tier:6}]; h.deck.push(c); S.round=Math.max(S.round||1,1); }
  const pa=S.actor; S.actor=null; try{ applyStatus(h,k,2); }catch(e){} S.actor=pa; out[k]=h.status[k]||0; if(mode!=='ward') h.deck.pop(); }
  for(const q of Object.keys(h.status)) delete h.status[q]; return out; }"""
async def main():
    p, b, pg, errs = await ach_lib.launch(); rows = []; fails = []
    def rec(case, exp, got, ok):
        rows.append((case, exp, got, 'OK' if ok else 'Fehler'))
        if not ok: fails.append((case, exp, got))
    info = await pg.evaluate(INFO); cl, unrem = info['cl'], info['unrem']
    print('cleansebar:', cl, '| unremovable:', unrem)
    for cid, spec, exp in ROUTES:
        cls = await pg.evaluate("s=>Object.keys(SPECS).find(c=>SPECS[c].some(x=>x.id===s))", spec)
        await pg.evaluate(SETUP, [cls, spec])
        for k in cl:
            r = await pg.evaluate(PLAY, [cid, [k]]); v = r['left'][k]
            if not r['played']: rec(f'{cid}/{k}', 'gespielt', 'nicht spielbar', False); continue
            tip = info['tips'].get(k, ''); whole = ('Cleansable' in tip) or exp == 'ganz'
            if k == 'rust' and cid in ('indomitable',): continue          # Block-Gewinn verbraucht Rust ohnehin
            if k == 'bleed' and cid in ('holyrecovery', 'icebath', 'wobblyfort', 'sgcleansing', 'gaiaembrace', 'c3_spd_grace', 'ra_sanctuary', 'cleansingray'): pass  # Heilung entfernt Bleed ohnehin (nicht aussagekraeftig)
            ok = (v == 0) if whole else (v < 2)
            rec(f'{cid}/{k}', 'weg' if whole else '>=1 Stapel weg', f'{v} uebrig', ok)
        for k in unrem:
            r = await pg.evaluate(PLAY, [cid, [k]]); rec(f'{cid}/{k} (Unremovable)', 'bleibt', f"{r['left'][k]} uebrig", r['left'][k] > 0)
        print(cid, 'done', flush=True)
    # Tooltips
    for k in unrem:
        t = info['tips'][k]; rec(f'Tooltip {k}', 'enthaelt Unremovable', 'ja' if 'Unremovable' in t else 'nein: ' + t[:50], 'Unremovable' in t)
    # Ward (Spotted ist absichtlich ausgenommen: GM_WARD_SKIP)
    await pg.evaluate(SETUP, ['mage', 'celestial'])
    for mode in ('ward', 'deck'):
        w = await pg.evaluate(WARD, [[k for k in cl if k not in info['gm']], mode])
        for k, v in w.items(): rec(f'Warding ({mode})/{k}', 'abgewehrt', f'{v} gesetzt', v == 0)
    rec('JS-Fehler', 'keine', str(errs[:3]) or 'keine', not errs)
    md = ['| Fall | erwartet | tatsaechlich | Ergebnis |', '|---|---|---|---|'] + [f'| {a} | {b_} | {c} | {d} |' for a, b_, c, d in rows]
    open(f'{OUT}/cleanse_all_res.md', 'w').write('\n'.join(md)); await b.close()
    print(len(rows), 'Faelle,', len(fails), 'Fehler'); [print(' FEHLER', f) for f in fails[:40]]
    sys.exit(1 if fails else 0)
asyncio.run(main())
