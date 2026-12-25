# Gemeinsame Helfer fuer Achievement-Tests (Playwright, private Kopie der game.html). Aufruf der Tests: GAME=/tmp/ach/g.html python3 tests/ach_core_t.py
import asyncio, os, sys, json
from playwright.async_api import async_playwright
GAME = os.environ.get('GAME', '/tmp/ach/g.html')
JS = r"""
window.TT = {
  async idle(max = 800){ for(let i = 0; i < max; i++){ await sleep(25); if(!busy() && !qRunning && !Q.length) { await sleep(25); if(!busy() && !qRunning && !Q.length) return true; } } return false; },
  async boot(party, o = {}){
    const specs = Object.fromEntries(party.map((i, k) => [i, (o.specs && o.specs[k]) || SPECS[i][0].id]));
    dispatch({t:'start', seed:o.seed || 11, roles:Object.fromEntries(party.map(i => [i, 'host'])), party, specs, mode:'solo', difficulty:o.diff || 'normal', diffMods:o.mods || [], dm:diffScoreMult(o.diff || 'normal', o.mods || [])});
    for(let k = 0; k < 400; k++){ if(S.phase === 'map' || S.phase === 'hero') break; const a = botStep(0); if(a) botApply(a); await sleep(40); }
    OPT.speed = 8; return S.phase;
  },
  reset(){ ACH.d = achBlank(); ACH.q.length = 0; ACH.f = null; ACH.ended = null; },
  got(id){ return !!achLoad().got[id]; },
  cnt(id){ return achCount(achDef(id)); },
  hero(){ return heroList().find(h => !h.dead); },
  async fight(kind, o = {}){
    if(o.biome){ S.biome = o.biome; setBiomeBg(o.biome); } if(o.room) S.room = o.room;
    if(o.elite) S.eliteBag = [o.elite];
    S.phase = 'map'; await startFight(kind); await this.idle(); return S.enemies.map(e => e.name);
  },
  /* echte Karte spielen: heavystrike auf Ziel (Energie/Hand vorbereiten) */
  async hit(e, dmgBoost){
    const h = this.hero(); h.energy = 6; const c = newCard('heavystrike'); h.hand.push(c);
    if(e) { dispatch({t:'play', h:h.id, card:c.id, target:e.id}); } await this.idle(); return h;
  },
  async kill(e){ e.hp = 1; e.block = 0; return this.hit(e); },
  async newRun(party, o = {}){ this.reset(); await this.boot(party, o); await this.idle(); this.reset(); ACH.f = achNewF(); return S.phase; },
  /* Run gewinnen: letzter Raum, Kampf als Boss-Kampf markiert, Gegner per echter Karte toeten -> victory -> runWon */
  async winRun(o = {}){ S.room = ROOMS_PER_RUN; S.special = {boss:true, name:'Final'}; S.fin = {st:'boss', hero:{}}; await this.killAll();   /* gewonnen zaehlt erst nach Ommathra */ return S.phase; },
  async loseRun(){ for(const h of heroList()){ h.hp = 1; } for(const h of heroList()){ loseHP(h, 99); } checkHeroDeaths(); for(let i = 0; i < 80 && S.phase !== 'lost'; i++) await new Promise(r => setTimeout(r, 50)); if(S.phase !== 'lost') defeat(); /* checkHeroDeaths beendet selbst nach kurzer Pause; ein zweites defeat() traf den naechsten Run */ await this.idle(); return S.phase; },
  async act(e){ const pa = S.actor; S.actor = e; try { await enemyAct(e); } finally { S.actor = pa; } await this.idle(); },
  async killAll(max = 40){
    for(let i = 0; i < max && S.phase === 'hero'; i++){
      const e = S.enemies.find(x => !x.dead && !x.mirage && !(x.elv && x.elv.hollow)) || S.enemies.find(x => !x.dead); if(!e) break;
      await this.kill(e); if(S.phase === 'hero' && !e.dead && i % 3 === 2){ e.hp = 0; try { killEnemy(e); } catch(x){} await this.idle(); } }
    await this.idle(); return S.phase;
  },
  async eliteFight(id){
    const B = Object.keys(BIOMES).find(b => BIOMES[b].elites.includes(id));
    if(B){ return this.fight('elite', {biome:B, elite:id, room:S.room || 5}); }
    S.phase = 'map'; S.room = Math.max(S.room || 5, 5);
    const run = f => { f(); };
    if(id === 'blacksmith') await startFight('smith');
    else if(id === 'demon') await ev2Fight({ev:'demon', list:[{t:'demon'}], special:{name:EV_DEMON.name, desc:EV_DEMON.desc}, elite:true});
    else if(id === 'giant') await ev2Fight({ev:'smash', list:[{t:'giant'}], special:{name:'Crystal Giant', desc:EV_CRYSTAL_GIANT.desc}, elite:true});
    else if(id === 'masterhouse') await ev2Fight({ev:'attic', list:[{be:'phantomduel', hpMul:1.3}, {mn:'imp'}, {mn:'imp'}], special:{name:'The Master of the House', desc:'x'}, elite:true});
    else if(id === 'conductor'){ S.biome = 'citadel'; await ev2Fight({ev:'tram', list:[{be:'conductor'}], special:{name:'The Conductor', desc:''}, elite:true}); }
    else if(id === 'bellwarden') await ev2Fight({ev:'bell', list:[{be:'bellwarden'}, {be:'thebell'}], special:{name:'The Bell Warden', desc:''}, elite:true});
    await this.idle(); return S.enemies.map(e => e.name);
  },
};
"""
async def launch(vid=False, size=(1280, 720)):
    p = await async_playwright().start()
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    ctx = await b.new_context(viewport={'width':size[0], 'height':size[1]})
    pg = await ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    await pg.route('**/unpkg.com/**', lambda r: r.abort())
    await pg.goto('file://' + GAME); await pg.wait_for_timeout(1200)
    await pg.add_script_tag(path='/home/claude/dev/tools/sim_bot.js')
    await pg.evaluate(JS)
    return p, b, pg, errs
