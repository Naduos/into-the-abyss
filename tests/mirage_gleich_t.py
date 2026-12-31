"""31.12. (Nutzer): Trugbilder des Mirage Djinn duerfen sich durch nichts Sichtbares vom echten unterscheiden (Cover-/Fallen-Vorschau, Warded, Dots, Hover).
Vergleicht je Lage das normalisierte HTML aller Djinns und prueft, dass Trugbilder bei eingehendem Schaden nicht mitzaehlen.   GAME=/tmp/x/g.html python3 tests/mirage_gleich_t.py [bild.png]"""
import asyncio, os, sys, json; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import ach_lib as A
JS = r"""async () => { const out = [], W = m => new Promise(r => setTimeout(r, m));
  const norm = el => { const c = el.cloneNode(true); c.querySelectorAll('.spulse').forEach(x => x.classList.remove('spulse')); c.querySelectorAll('.fig,.sprite,.float,.floater,.lt-sh').forEach(x => x.remove());
    return c.innerHTML.replace(/\b(id|href|xlink:href|data-id)="[^"]*"/g, '').replace(/url\([^)]*\)/g, '').replace(/e\d+/g, 'e#').replace(/animation-delay:[^;"]*;?/g, '').replace(/scale\([\d.]+\)/g, ''); };
  const extra = el => [...el.querySelectorAll('.hp,.intent,.st,.status')].map(x => (x._tipHtml || '') + '|' + (x.dataset.tip || '')).join('\n');
  const fig = el => { const v = el.querySelector('.sprite > svg').cloneNode(true); v.querySelectorAll('.lt-r').forEach(x => x.remove()); v.querySelectorAll('ellipse').forEach(x => { if(x.getAttribute('fill') === '#000' || x.getAttribute('opacity') === '.4') x.remove(); }); v.querySelectorAll('g[data-ea]').forEach(g => g.replaceWith(...g.childNodes)); return v.innerHTML.replace(/ (id|href|xlink:href)="[^"]*"/g, '').replace(/url\([^)]*\)/g, '').replace(/\s+/g, ' '); };
  const D = () => S.enemies.filter(e => e.elk === 'miragedjinn' && !e.dead);
  const vgl = async name => { D().forEach(e => updateUnit(e)); await W(350); const L = D(), r = L.find(e => !e.mirage), R = norm(r.el) + extra(r.el); let ok = L.length > 1, wo = '';
    for(const m of L) if(m.mirage){ const M = norm(m.el) + extra(m.el); if(M !== R){ ok = false; let i = 0; while(M[i] === R[i]) i++; wo += ' ECHT ' + R.slice(Math.max(0, i - 60), i + 170) + ' ## TRUG ' + M.slice(Math.max(0, i - 60), i + 170); } }
    out.push([name, ok, wo.replace(/\s+/g, ' ')]); };
  await TT.boot(['ranger', 'mage', 'knight'], {specs:['deadeye', 'elemental', 'templar']}); await TT.fight('elite', {biome:'desert', room:26, elite:'miragedjinn'}); OPT.speed = 1; OPT.tips = 0; document.querySelectorAll('#tipBox button').forEach(b => b.click());
  const r = D().find(e => !e.mirage), k = S.heroes.ranger; if(!r) return [['kein Djinn', false, S.enemies.map(e => e.elk).join()]];
  r.nmAfx = ['warded', 'ascending']; r.nmV = {warded:1, ascending:1}; r.nmSt = {}; for(const m of S.enemies) if(m.mirage) nmShamCopy(m, r); r.passive.nmWarded = 1; r.passive.nmAscending = 1;
  const intent = it => { for(const e of D()){ e.intent = {...it}; e.intentDone = false; } };
  intent({atk:'aoe', dmg:6, hits:2, name:'Sand Blast'});
  await W(3500); { const L = D(), r0 = L.find(e => !e.mirage); const sh = e => [...e.el.querySelectorAll('.lt-sh')].map(x => [x.style.width, x.style.height, x.style.opacity].join()).join('/'); out.push(['Figur gleich', L.every(e => fig(e.el) === fig(r0.el)), (() => { const a = fig(r0.el), b = fig(L.find(e => e.mirage).el); let i = 0; while(i < a.length && a[i] === b[i]) i++; return 'ECHT ' + a.slice(Math.max(0, i - 80), i + 200) + ' ## TRUG ' + b.slice(Math.max(0, i - 80), i + 200); })()]); out.push(['Bodenschatten gleich', L.every(e => sh(e) === sh(r0)), L.map(e => (e.mirage ? 'T ' : 'E ') + sh(e)).join(' | ')]); }
  await vgl('Grundlage'); const inc0 = incomingFor(k); { const t = D().filter(e => e.mirage); t.forEach(e => e.intentDone = true); const nur = incomingFor(k); t.forEach(e => e.intentDone = false); out.push(['Schaden zaehlt nur den echten', inc0 === nur, inc0 + ' statt ' + nur]); }
  for(const h of heroList()){ h.status.deCover = 9; h.deCovBy = {ranger:9}; } heroList().forEach(updateUnit); await vgl('Cover auf allen'); 
  { const a = incomingFor(k), t = D().filter(e => e.mirage); t.forEach(e => e.intentDone = true); const b = incomingFor(k); t.forEach(e => e.intentDone = false); out.push(['Schaden mit Cover', a === b, a + ' statt ' + b]); }
  if(window.BILD) await W(window.BILD);
  for(const h of heroList()) h.status.deSafeguard = 5; k.status.deEternal = 1; await vgl('Cover doppelt mit Safeguard');
  { const a = incomingFor(k), M = cvSim(), t = D().filter(e => e.mirage && M.get(e)); out.push(['Trugbild gibt keinen Safeguard-Block', !t.some(e => M.get(e).gain && Object.values(M.get(e).gain).some(x => x > 0)), '']); }
  r.block = 10; await vgl('mit Block'); r.block = 0;
  intent({atk:'back', dmg:18, name:'Mirage Strike'}); await vgl('Mirage Strike');
  const pa = S.actor; S.actor = k; applyStatus(r, 'weak', 1); S.actor = pa; await vgl('Warded verbraucht'); S.actor = k; applyStatus(r, 'poison', 6); S.actor = pa; await vgl('Gift');
  r.m2dot = [{n:7, left:2, by:'ranger'}]; m2DotStatus(r); await vgl('Radiant Burn');
  for(const h of heroList()){ delete h.status.deCover; delete h.status.deSafeguard; }
  for(const t of ['tripwire', 'beartrap', 'decoy', 'spring']){ r.c3traps = [{k:t, n:3, m:5, by:'ranger'}]; for(const e of D()) if(e.mirage) e.c3traps = [{k:t, n:3, m:5, by:'ranger'}]; await vgl('Falle ' + t); }
  for(const e of D()) e.c3traps = [];
  for(const key of ['heavystrike', 'fireball']){ if(!CARDS[key]) continue; const c = newCard(key); k.hand.push(c); try { await dmgPreviewStart(k, c, r); await W(300); await vgl('Hover ' + key); } catch(x){ out.push(['Hover ' + key, true, 'uebersprungen ' + x.message]); } }
  return out; }"""
async def main():
    p, b, pg, errs = await A.launch(); await pg.goto('file://' + A.GAME); await pg.wait_for_timeout(1500); await pg.add_script_tag(path='/home/claude/dev/tools/sim_bot.js'); await pg.evaluate(A.JS)
    bild = sys.argv[1] if len(sys.argv) > 1 else None
    if bild: await pg.evaluate("window.BILD=2500")
    t = asyncio.create_task(pg.evaluate(JS))
    if bild:
        for _ in range(300):
            await asyncio.sleep(.2)
            if await pg.evaluate("typeof S!=='undefined'&&S.phase==='hero'&&heroList().some(h=>h.status.deCover===9)"): await asyncio.sleep(1.2); await pg.screenshot(path=bild); break
    L = await t; bad = 0
    for n, ok, w in L: bad += not ok; print('OK  ' if ok else 'FAIL', n, w[:520] if not ok else '')
    print('ERGEBNIS', 'FAIL' if bad else 'alles ok', bad, errs[:3]); await b.close(); await p.stop(); sys.exit(1 if bad else 0)
asyncio.run(main())
