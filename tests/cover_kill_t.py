"""31.12. (Nutzer): Beim Ziehen eines Angriffs darf der Totenkopf nur erscheinen, wenn der Angriff selbst toetet, nicht weil der Gegner spaeter an Cover/Falle/Burn stirbt (Kill-Ausloeser).   GAME=/tmp/x/g.html python3 tests/cover_kill_t.py [bild.png]"""
import asyncio, os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import ach_lib as A
JS = r"""async () => { const out = [], W = m => new Promise(r => setTimeout(r, m));
  await TT.boot(['ranger', 'knight'], {specs:['deadeye', 'templar']}); await TT.fight('fight', {biome:'forest', room:3}); OPT.speed = 1; OPT.tips = 0; document.querySelectorAll('#tipBox button').forEach(b => b.click()); await W(1200);
  const h = S.heroes.ranger, k = S.heroes.knight, L = S.enemies.filter(x => !x.dead), e = L[0]; h.energy = 6; h.hand = []; const key = Object.keys(CARDS).find(x => x === 'strike' || CARDS[x].dmg === 6 && CARDS[x].type === 'attack' && !CARDS[x].hits && !CARDS[x].ax);
  const lage = async (hp, cover, extra) => { L.forEach(x => { x.hp = 60; x.maxHp = 80; x.block = 0; x.status = {}; x.m2dot = []; x.c3traps = []; x.intent = {atk:'aoe', dmg:4, name:'Hit'}; x.intentDone = false; }); e.hp = hp; for(const u of heroList()){ if(cover) u.status.deCover = cover; else delete u.status.deCover; u.deCovBy = {ranger:cover}; } if(extra) extra(); L.forEach(updateUnit); heroList().forEach(updateUnit); updateIncoming(); await W(350); };
  const zieh = async (w, soll) => { const c = {id:uid++, key, up:false, gems:[]}; h.hand = [c]; S.view = 'ranger'; renderHand(); DRAG.active = true; DRAG.kind = 'enemy'; DRAG.cardId = c.id; await dmgPreviewStart(h, c); await W(60);
    const p = e.el.querySelector('.dmgprev'), sk = !!(p && p.querySelector('.dpk')), le = !!(p && p.classList.contains('lethal')); const cov = [...e.el.querySelectorAll('.hp .on')].map(x => x.className + ':' + x.style.width).join(' | ');
    out.push([w, sk === soll && le === soll, `Vorschau "${p ? p.textContent : '-'}" Totenkopf ${sk}, Balken ${cov}, Tip ${(e.el.querySelector('.hp').dataset.tip || '').slice(0, 160)}`]); if(window.BILD) await window.bild(out.length); DRAG.active = false; dmgPreviewClear(); };
  out.push(['Karte', !!key, key]);
  await lage(9, 8); const d = deCoverPlan().get(e); out.push(['Cover toetet allein (Lage)', true, JSON.stringify(d && {shot:d.shot, lethal:d.lethal})]);
  await lage(20, 0); await zieh('ohne Cover, schwach', false); await lage(3, 0); await zieh('ohne Cover, toetet', true);
  await lage(12, 30); await zieh('Cover toetet, Angriff nicht', false); await lage(3, 30); await zieh('Cover und Angriff toeten', true);
  await lage(12, 0, () => { e.m2dot = [{n:40, left:2, by:'ranger'}]; m2DotStatus(e); }); await zieh('Radiant Burn toetet, Angriff nicht', false);
  await lage(12, 0, () => { e.c3traps = [{k:'spring', n:40, m:5, by:'ranger'}]; }); await zieh('Falle toetet, Angriff nicht', false);
  return out; }"""
async def main():
    p, b, pg, errs = await A.launch(); await pg.goto('file://' + A.GAME); await pg.wait_for_timeout(1500); await pg.add_script_tag(path='/home/claude/dev/tools/sim_bot.js'); await pg.evaluate(A.JS); O = sys.argv[1] if len(sys.argv) > 1 else ''
    async def bild(n): await pg.screenshot(path=f'{O}_{n}.png')
    if O: await pg.expose_function('bild', bild); await pg.evaluate('window.BILD = 1')
    R = await pg.evaluate(JS); bad = sum(not o for _, o, _ in R)
    for n, o, w in R: print('OK  ' if o else 'FAIL', n, str(w)[:420])
    print('ERGEBNIS', 'FAIL' if bad else 'alles ok', errs[:3]); await b.close(); await p.stop(); sys.exit(1 if bad else 0)
asyncio.run(main())
