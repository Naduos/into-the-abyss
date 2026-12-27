"""Paket 6 (10.12.): Echo-Debuffs auf Helden (Ice/Frozen, Mark, Deserves a Beating, Dream/Nightmare, Shutdown).
Prueft Wirkung, Zugaussetzen (Solo + 2 Helden), Anzeige/Tooltips, Cleanse, Warding. Aufruf: GAME=/tmp/fin6/w/g.html python3 tests/hero_debuffs_t.py
Ausgabe: /tmp/fin6/res.md, Screenshots /tmp/fin6_*.png, Exitcode 1 bei Fehlern."""
import asyncio, sys, os
os.environ.setdefault('GAME', '/tmp/fin6/w/g.html')
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import ach_lib
os.makedirs('/tmp/fin6', exist_ok=True)
SETUP = r"""async(party)=>{ await TT.boot(party,{specs:party.map(c=>SPECS[c][0].id)}); await TT.idle(); S.biome='forest'; S.room=3; S.phase='map'; await startFight('normal'); await TT.idle();
 for(const h of heroList()){ h.hp=h.maxHp=400; } for(const e of alive()){ e.hp=e.maxHp=9999; } return heroList().map(h=>h.id); }"""
async def main():
    p, b, pg, errs = await ach_lib.launch(); rows = []; fails = []
    def rec(c, ok, got=''):
        rows.append((c, 'OK' if ok else 'Fehler', str(got)[:120]))
        if not ok: fails.append((c, got))
    ev = lambda js, a=None: pg.evaluate(js, a) if a is not None else pg.evaluate(js)
    ids = await ev(SETUP, ['knight', 'mage'])
    # --- Ice / Frozen
    r = await ev("""async()=>{ const [a,b]=heroList(); const T=heroDebuffTest; T.apply(a,'ice',6); const i1=T.info(a); T.apply(a,'ice',4); const i2=T.info(a);
      const tip=String(STATUS.ice.tip(a.status.ice||0,a)).replace(/<[^>]+>/g,''); const ft=String(STATUS.frozen.tip(1,a));
      const html=statusHTML(a); await TT.idle();
      // Runde beenden: a setzt aus, b spielt
      a.turnDone=true; b.turnDone=true; await checkTeamDone(); await TT.idle(900);
      const s1={a:T.info(a), b:T.info(b), hand:a.hand.length, hb:b.hand.length, phase:S.phase};
      // Ende des ausgesetzten Zuges: aufgetaut + Immunitaet; Ice 10 erneut -> nicht einfrieren
      a.turnDone=true; b.turnDone=true; await checkTeamDone(); await TT.idle(900);
      const s1b=T.info(a); T.apply(a,'ice',10); const s2=T.info(a);
      a.turnDone=true; b.turnDone=true; await checkTeamDone(); await TT.idle(900);
      const s3={a:T.info(a), hand:a.hand.length};
      return {i1,i2,tip,ft,hasFrz:/s-frozen/.test(html),s1,s1b,s2,s3}; }""")
    rec('Ice 6 noch nicht Frozen', not r['i1']['frozen'] and r['i1']['status'].get('ice') == 6, r['i1']['status'])
    rec('Ice 10 -> Frozen, Ice -10', r['i2']['frozen'] and not r['i2']['status'].get('ice'), r['i2'])
    rec('Tooltip Ice/Frozen (Held)', 'skip your next turn' in r['tip'] and 'Cleansable' in r['tip'] and 'you skip' in r['ft'], r['tip'])
    rec('Frozen-Symbol in der Statusleiste', r['hasFrz'])
    rec('Frozen: Held setzt Zug aus, Mitstreiter spielt', r['s1']['a']['turnDone'] and r['s1']['a']['forcedEnd'] and r['s1']['hand'] == 0 and r['s1']['hb'] > 0 and r['s1']['b']['turnDone'] is False, r['s1']['a'])
    rec('nach Aussetzen: aufgetaut + CC-Immunitaet', (not r['s1b']['frozen']) and r['s1b']['ccImmune'] and r['s1b']['status'].get('ccImmune') == 1 and not r['s1b']['turnDone'], r['s1b'])
    rec('nie zwei Zuege hintereinander (kein Einfrieren in Immunitaet)', not r['s2']['frozen'] and r['s2']['status'].get('ice') == 10, r['s2'])
    rec('nach gespieltem Zug: Immunitaet weg, Ice 10 -> Frozen', r['s3']['a']['frozen'] and not r['s3']['a']['ccImmune'], r['s3']['a'])
    # --- Solo
    await ev(SETUP, ['knight'])
    r = await ev("""async()=>{ const a=heroList()[0]; heroDebuffTest.apply(a,'ice',10); a.turnDone=true; await checkTeamDone(); await TT.idle(900);
      const i=heroDebuffTest.info(a); return {i, phase:S.phase}; }""")
    rec('Solo: Held setzt aus, Runde laeuft weiter (danach Immunitaet, spielt wieder)', r['i']['skipRound'] > 0 and r['i']['ccImmune'] and not r['i']['frozen'] and not r['i']['turnDone'] and r['phase'] == 'hero', r)
    # --- Mark / Owed / Dream
    await ev(SETUP, ['knight'])
    r = await ev("""async()=>{ const h=heroList()[0], T=heroDebuffTest; const hp=()=>h.hp; h.block=0;
      const d0=T.hit(h,100); T.apply(h,'mark',20); const d1=T.hit(h,100); T.apply(h,'mark',40); const d2=T.hit(h,100); delete h.status.mark;
      T.apply(h,'owed',10); const d3=T.hit(h,50), left=h.status.owed||0, d4=T.hit(h,50); const blk=alive().map(e=>e.block);
      T.apply(h,'dream',7); const d5=T.hit(h,100); delete h.status.dream;
      const tips={mark:STATUS.mark.tip(20,h),owed:STATUS.owed.tip(10,h),dream:STATUS.dream.tip(7,h)};
      // Dream 4: Held macht 25 % weniger
      const e=alive()[0]; h.status.dream=4; const pa=S.actor; S.actor=h; e.block=0; const e0=e.hp; dealDamage(e,100); const dmgOut=e0-e.hp; S.actor=pa; delete h.status.dream;
      // Nightmare bei 10, Block hilft nicht
      h.block=500; h.hp=h.maxHp; T.apply(h,'dream',9); const hpA=h.hp; T.apply(h,'dream',1); const nm={lost:hpA-h.hp, dream:h.status.dream||0, blk:h.block};
      return {d0,d1,d2,d3,left,d4,blk,d5,tips,dmgOut,nm,maxHp:h.maxHp}; }""")
    rec('Mark 20: +20 % Schaden', r['d0'] == 100 and r['d1'] == 120, (r['d0'], r['d1']))
    rec('Mark 60: Deckel +30 %', r['d2'] == 130, r['d2'])
    rec('Owed 10: naechster Treffer +10, danach weg, Gegner Block 5', r['d3'] == 60 and r['left'] == 0 and r['d4'] == 50 and all(x == 5 for x in r['blk']), (r['d3'], r['left'], r['d4'], r['blk']))
    rec('Dream 7: Held erhaelt +25 %', r['d5'] == 125, r['d5'])
    rec('Dream 4: Held macht -25 %', r['dmgOut'] == 75, r['dmgOut'])
    rec('Nightmare trifft erst den Block (Nutzer 26.12.), Dream weg', r['nm']['lost'] == 0 and r['nm']['dream'] == 0 and 0 < 500 - r['nm']['blk'] < r['maxHp'], r['nm'])
    rec('Tooltips englisch + Cleansable', all('Cleansable' in v for v in r['tips'].values()), r['tips'])
    # --- Shutdown
    await ev(SETUP, ['knight', 'mage'])
    r = await ev("""async()=>{ const [a,b]=heroList(), T=heroDebuffTest; a.status.strength=3; a.status.thorns=2; b.status.strength=2;
      T.apply(a,'hShut',1); const i1=T.info(a); const tip=STATUS.hShut.tip(1,a);
      a.status.strength=(a.status.strength||0)+1;   // neu gewonnener Buff waehrend Shutdown bleibt
      a.turnDone=true; b.turnDone=true; await checkTeamDone(); await TT.idle(900);
      const i2m=T.info(a); a.turnDone=true; b.turnDone=true; await checkTeamDone(); await TT.idle(900); const i2=T.info(a);   // naechster Heldenzug laeuft, Shutdown 1 (angewendet in Gegnerphase? hier Heldenphase -> 2)
      return {i1, i2, i2m, tip, bStr:b.status.strength}; }""")
    rec('Shutdown: Buffs weg, Symbol, Warding nicht (Ward ist Buff -> still)', not r['i1']['status'].get('thorns') and r['i1']['status'].get('hShut') in (1, 2) and set(r['i1']['silenced']) >= {'strength', 'thorns'}, r['i1'])
    rec('Shutdown in der Heldenphase: haelt noch den naechsten Zug (Zahl 1)', r['i2m']['status'].get('hShut') == 1, r['i2m']['status'])
    rec('Shutdown beendet nach seinem naechsten Zug, Buffs addieren sich', r['i2']['status'].get('strength') == 4 and not r['i2']['status'].get('hShut'), r['i2'])
    rec('Shutdown Tooltip', 'silenced' in r['tip'] and 'Cleansable' in r['tip'], r['tip'])
    rec('Mitstreiter unberuehrt', r['bStr'] == 2, r['bStr'])
    # Cleanse stellt Buffs sofort wieder her
    await ev(SETUP, ['knight'])
    r = await ev("""async()=>{ const h=heroList()[0], T=heroDebuffTest; h.status.strength=3; T.apply(h,'hShut',1); const c=h.status.strength||0; m2CleanseAll(h); const f=h.status.strength||0; return {c,f,sh:h.status.hShut||0}; }""")
    rec('Cleanse beendet Shutdown und gibt Buffs zurueck', r['c'] == 0 and r['f'] == 3 and r['sh'] == 0, r)
    # --- Warding
    r = await ev("""async()=>{ const h=heroList()[0], out={}; for(const k of heroDebuffTest.keys){ for(const q of Object.keys(h.status)) delete h.status[q]; h.status.gmWard=1; const pa=S.actor; S.actor=alive()[0]; applyStatus(h,k,2); S.actor=pa; out[k]=(h.status[k]||0); } return out; }""")
    rec('Warding wehrt alle ab', all(v == 0 for v in r.values()), r)
    # --- Screenshot Statusleiste
    await ev(SETUP, ['knight'])
    await ev("""async()=>{ const h=heroList()[0]; h.hp=h.maxHp=400; const T=heroDebuffTest; h.status.ice=6; T.apply(h,'mark',12); T.apply(h,'owed',8); T.apply(h,'dream',5); T.apply(h,'hShut',1); h.frozen=true; h.status.ccImmune=1; h.status.strength=2; updateUnit(h); await sleep(900); }""")
    await pg.wait_for_timeout(1200)
    box = await pg.evaluate("""()=>{ const h=heroList()[0]; const r=h.el.getBoundingClientRect(); return [r.x,r.y,r.width,r.height]; }""")
    await pg.screenshot(path='/tmp/fin6_statusbar.png', clip={'x':max(0,box[0]-60),'y':max(0,box[1]-30),'width':box[2]+160,'height':box[3]+80})
    tips = await pg.evaluate("""()=>{ const h=heroList()[0]; return [...h.el.querySelectorAll('.status')].map(s=>[s.className.replace(/.*s-(\\w+).*/,'$1'), s.getAttribute('data-tip')]); }""")
    open('/tmp/fin6/tips.txt', 'w').write('\n'.join(f'{a}: {b_}' for a, b_ in tips))
    rec('Statusleiste zeigt alle 8 Symbole', len(tips) >= 8, [t[0] for t in tips])
    rec('JS-Fehler', not errs, errs[:3])
    md = ['| Fall | Ergebnis | Detail |', '|---|---|---|'] + [f'| {a} | {b_} | {c} |' for a, b_, c in rows]
    open('/tmp/fin6/res.md', 'w').write('\n'.join(md)); await b.close()
    print(len(rows), 'Faelle,', len(fails), 'Fehler'); [print(' FEHLER', f) for f in fails]
    sys.exit(1 if fails else 0)
asyncio.run(main())
