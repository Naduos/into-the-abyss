# Achievement-Pruefung (Spielerweg): Hilfen fuer Playwright auf PRIVATER Kopie der gebauten HTML.
# Aufruf: GAME=/tmp/achtest/g.html python3 tests/ach_real_*.py   (Kopie unter flock /tmp/build.lock anlegen)
import asyncio, os, sys, json, time
sys.path.insert(0, '/home/claude/dev/tests')
os.environ.setdefault('GAME', '/tmp/achtest/g.html')
import ach_lib
from ach_lib import *
RJS = r"""
window.R = {
  hl(){ return heroList(); },
  atkKey(h){ const ks = h.deck.map(c => c.key).filter(k => { const d = CARDS[k]; return k !== 'knockout' && d && d.type === 'attack' && !d.unplayable && (d.dmg > 0) && d.cost <= 2; });
    return ks[0] || 'heavystrike'; },
  /* Karte der Klasse spielen: neue Karte in die Hand (wie Ziehen), Energie, echtes dispatch play */
  async play(h, key, tgt, o = {}){ const c = o.card || newCard(key); if(o.up) c.upgraded = true; h.hand.push(c); h.energy = Math.max(h.energy, o.en != null ? o.en : 8);
    dispatch({t:'play', h:h.id, card:c.id, target:tgt ? (tgt.id || tgt) : null}); await TT.idle(); return c; },
  async hit(e, h){ h = h || TT.hero(); return R.play(h, R.atkKey(h), e); },
  async kill(e, h){ e.hp = Math.min(e.hp, 2); e.block = 0; if(e.status) delete e.status.intangible; return R.hit(e, h); },
  async killAll(max = 40){
    for(let i = 0; i < max && S.phase === 'hero'; i++){
      const e = S.enemies.find(x => !x.dead && !x.mirage && !(x.elv && x.elv.hollow)) || S.enemies.find(x => !x.dead); if(!e) break;
      await R.kill(e); if(S.phase === 'hero' && !e.dead && i % 3 === 2){ e.hp = 0; try { killEnemy(e); } catch(x){} await TT.idle(); } }
    await TT.idle(); return S.phase; },
  async endTurn(){ const r0 = S.round; for(const h of heroList()) if(!h.dead && !h.turnDone) dispatch({t:'end', h:h.id});
    for(let i = 0; i < 600; i++){ await sleep(40); if((S.round > r0 && S.phase === 'hero' && !busy()) || !['hero', 'enemy', 'fight'].includes(S.phase)) break; } await TT.idle(); return S.round; },
  /* echter Raumeintritt ueber die Karte */
  async room(type, o = {}){ if(o.biome){ S.biome = o.biome; try { setBiomeBg(o.biome); } catch(e){} }
    if(o.n != null) S.room = o.n; else if(type === 'boss') S.room = Math.floor(S.room / 10) * 10 + 9;
    S.phase = 'map'; S.mapOpts = [type]; if(o.elite) S.eliteBag = [o.elite]; S.mapVote = {};
    dispatch({t:'room', type}); await TT.idle(); return S.enemies.map(e => e.name); },
  /* Belohnungen/Camp/Shop wie ein Spieler abhandeln (Bot), bis Zielphase */
  async advance(until = ['map', 'deeper', 'biome', 'won', 'lost'], max = 80){
    for(let k = 0; k < max; k++){ if(until.includes(S.phase)) return S.phase; const a = botStep(0); if(a) botApply(a); await sleep(50); await TT.idle(); } return S.phase; },
  /* Run echt gewinnen: Boss des Bioms besiegen, Belohnungen, dann am Tor "Go deeper?" beenden */
  async winRun(o = {}){ await R.room('boss', {biome:o.biome || S.biome || 'forest'}); S.room = Math.max(S.room, ROOMS_PER_RUN); S.fin = {st:'boss', hero:{}}; await R.killAll(); await R.advance(['deeper', 'won', 'lost']);
    if(S.phase === 'deeper'){ for(const h of heroList()){ dispatch({t:'deeper', h:h.id, go:false}); } await TT.idle(); }
    for(let i = 0; i < 40 && S.phase === 'won' && ACH.ended !== S.rs; i++) await sleep(50);   // Phase 'won' steht kurz vor der Achievement-Zaehlung
    return S.phase; },
  async loseRun(){ return TT.loseRun(); },
  /* Held faellt im Kampf wirklich (Schaden ueber loseHP + Todespruefung) */
  async fall(h){ h.hp = 1; h.block = 0; loseHP(h, 99); checkHeroDeaths(); await TT.idle(); },
  /* Der Reihe nach alle Phasen bis zur Kampfrunde */
  st(){ return {ph:S.phase, rm:S.room, rd:S.round, en:S.enemies.map(e => e.name + ':' + e.hp + (e.dead ? 'x' : '')).join('|')}; },
};
"""
async def rlaunch(size=(1280, 720)):
    p, b, pg, errs = await launch(size=size)
    await pg.evaluate(RJS)
    return p, b, pg, errs
async def scen(pg, party, opts, js, timeout=240):
    """frischer Run, dann js; liefert Rueckgabewert"""
    await pg.evaluate("([p, o]) => TT.newRun(p, o)", [party, opts])
    try:
        return await asyncio.wait_for(pg.evaluate("(async()=>{ " + js + " })()"), timeout)
    except Exception as e:
        return 'ERR ' + str(e)[:200]
