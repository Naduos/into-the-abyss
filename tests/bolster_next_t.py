"""Bolster/Equilibrium auf Boni fuer kommende Karten und auf Lifesteal (26.12.): jede Karte aus GM4_NEXT in allen 4 Varianten,
ohne Stein / Rare Bolster / Rare Equilibrium, wirklich ausgespielt: Text = Kartenwert = echte Wirkung auf Folgekarte, Heilung usw.
Aufruf: GAME=/pfad/g.html python3 tests/bolster_next_t.py   (ohne GAME: /home/claude/src/game.html)"""
import asyncio, os, json, sys
from playwright.async_api import async_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from startrun import START_JS
from r40 import STEP

JS = r"""async (spec) => {
  FASTFWD = true; OPT.speed = 200;
  const out = [], fail = [];
  const wait = async () => { for(let i = 0; i < 500 && busy(); i++) await new Promise(r => setTimeout(r, 5)); };
  const H = () => heroList()[0], E = () => S.enemies[0];
  S.enemies.forEach(e => { e.hp = e.maxHp = 5000; e.status = {}; e.block = 0; e.dead = false; e.boss = false; });
  const h0 = H(); h0.status = {}; h0.block = 0; h0.maxHp = 200; h0.hp = 120; h0.hand = []; h0.discard = []; h0.kxNext = []; h0.gold = 0;
  h0.draw = []; for(let i = 0; i < 8; i++) h0.draw.push(newCard('heavystrike'));
  S.phase = 'hero';
  const cl = (v, m) => { if(v === null || typeof v !== 'object' || v instanceof Node) return v; if(m.has(v)) return m.get(v);
    if(v instanceof Map){ const n = new Map(); m.set(v, n); v.forEach((x, k) => n.set(k, cl(x, m))); return n; } if(v instanceof Set){ const n = new Set(v); m.set(v, n); return n; }
    const pr = Object.getPrototypeOf(v); if(!Array.isArray(v) && pr !== Object.prototype && pr !== null) return v;
    const o = Array.isArray(v) ? [] : {}; m.set(v, o); for(const k of Object.keys(v)) o[k] = cl(v[k], m); return o; };
  if(S.enemies.length < 2) S.enemies.push({...E(), id:E().id + 'b', status:{}});
  const snap = cl({...S}, new Map());
  const reset = () => { const s = cl(snap, new Map()); for(const k of Object.keys(S)) delete S[k]; Object.assign(S, s); S.actor = H(); };
  const play = async (c, tg) => { const h = H(); h.hand = [c, ...h.hand.filter(x => x !== c)]; h.energy = 10; await playCard(h, 0, tg === undefined ? E() : tg); await wait();
    const m = document.querySelector('#choiceScreen.show, #pickScreen.show'); if(m) fail.push('modal ' + c.key); };
  const card = (k, o = {}) => ({id:uid++, key:k, gems:[], ...o});
  const hpAll = () => S.enemies.reduce((a, e) => a + e.hp, 0);
  const hit = async (probe = 'heavystrike', tg) => { const b = hpAll(); await play(card(probe), tg || E()); return b - hpAll(); };
  const self = c => play(c, H());
  const pct = (b, v) => Math.round(b * (1 + v / 100));
  const base = async (setup, probe) => { reset(); if(setup) await setup(); const d = await hit(probe); reset(); return d; };
  const pw = async (c, key, id) => { await self(c); return pwv(H(), key, id); };

  /* je Karte: [Feld, run(c) -> [gemessen, erwartet aus v]] */
  const next = (f, o = {}) => ({f, run:async (c, v) => { const pre = async () => { if(o.hp) H().hp = o.hp; if(o.gold) H().gold = o.gold; };
      let B = await base(o.bhp ? async () => { H().hp = o.bhp; } : pre, o.probe);
      if(o.cut){ reset(); await pre(); await self(c); H().kxNext = []; B = await hit(o.probe); reset(); }   /* Karte mit Zugende: Grundwert nach demselben Ablauf */ await pre(); await (o.play ? o.play(c) : self(c)); if(o.gold) H().gold = o.gold; if(o.after) await o.after();
      const d = await hit(o.probe, o.rear ? backPrimary(alive()) : undefined); return [d, o.exp ? o.exp(B, v, stats(c)) : B + v]; }});
  const ls = (f, o = {}) => ({f, run:async (c, v) => { H().hp = o.hp || 90; const e = E();
      if(o.later){ await self(c); if(o.hp2) H().hp = o.hp2; }
      const hp = H().hp, eh = e.hp; await play(o.later ? card('heavystrike') : c, e); const dealt = eh - e.hp, lost = o.later ? 0 : (stats(c).selfDmg || 0);
      return [H().hp - hp + lost, Math.round(dealt * v / 100)]; }});
  const state = (f, get, o = {}) => ({f, run:async (c, v) => { if(o.pre) await o.pre(); await (o.play ? o.play(c) : self(c)); return [await get(v), o.exp ? o.exp(v) : v]; }});
  const triggerLow = async () => { const h = H(); h.hp = 60; dealDamage(h, 20); await wait(); };

  const T = {
    battlerhythm:[next('kx.nextDmg')], unyielding:[next('kx.nextDmg')], savageroar:[next('kx.nextDmg')], bwarcry:[next('kx.nextDmg')], gcrowdfav:[next('kx.nextDmg')],
    gdefstance:[next('kx.nextDmg')], gduelist:[next('kx.nextDmg')], gtactical:[next('kx.nextDmg')], gperfectdef:[next('kx.nextDmg', {cut:1, after:async () => { H().block = 50; }})],
    gpeople:[next('kx.nextDmg')], c3_sponsor:[next('kx.nextDmg', {gold:99})], fearless:[next('kx.lo50Next', {hp:60})], gadapt:[state('kx.adaptDmg', () => (H().kxNext[0] || {}).dmg, {play:async c => { S.playOpt = 'gOff'; await self(c); }})],
    warpath:[next('kx.turnDmg')], gcrowdroar:[next('kx.turnDmg')], sf_gift_bb_off:[next('kx.turnDmg', {exp:(B, v) => B + v}), {f:'ax.sfLo', run:async (c, v) => { H().hp = 60; await self(c); return [H().kxTurnDmg, stats(c).kx.turnDmg + v]; }}],
    bbloodlust:[next('kx.nextPct', {exp:pct})], feastofblood:[state('kx.feastPer', () => (H().kxNext[0] || {}).dmg, {pre:async () => { H().hp = 100; }, exp:v => v * 10})],
    bunstoppable:[next('ax.pw_unstop_dmg', {after:triggerLow, hp:60, bhp:40, exp:(B, v) => B + 2 * v})]   /* unter 25 %: Barbar kritet, Bonus zaehlt doppelt */, endlessfury:[next('ax.pw_endlessfury_dmg', {after:async () => { dealDamage(H(), 5); await wait(); }})],
    gcolosseum:[next('ax.pw_colChamp_dmg', {after:async () => { const e = S.enemies[1]; e.hp = 1; await hit('heavystrike', e); }})],
    gking:[next('ax.pw_kingArena_dmg', {after:async () => { await self(card('braceyourself')); }})],
    gmaster:[state('ax.pw_moc_dmg', () => pwv(H(), 'moc', 'dmg'))],
    unbound:[next('ax.pw_unbound_lo50', {hp:80, exp:pct}), next('ax.pw_unbound_lo25', {hp:30, exp:(B, v) => 2 * pct(B / 2, v)})],
    crazedcharge:[ls('kx.ls')], ruinouscleave:[ls('kx.ls')], bloodreaper:[ls('kx.ls')], bloodiedadv:[ls('kx.lo25Ls', {hp:30})], bloodforblood:[ls('kx.nextLs', {later:true})],
    lastdrop:[ls('ax.pw_lastDrop_ls', {later:true})],
    goldencontract:[next('ax.contract', {gold:50})], shadowinvest:[next('ax.investDmg', {gold:50})],
    sf_gift_th_off:[next('ax.sfG', {gold:40}), next('ax.sfGg', {gold:150, exp:(B, v, s) => B + s.ax.sfG + v})],
    sf_gift_nb_off:[next('ax.sfB', {probe:'c3_twistknife'}), state('ax.sfBi', () => H().sfBackInv)],
    deathsentence:[next('ax.sentDmg', {rear:1}), state('ax.sentCrit', () => backPrimary(alive()).sentence.crit)],
    assnwindow:[{f:'ax.window', run:async (c, v) => { const B = await base(async () => { H().status.invis = 1; }, 'c3_twistknife'); await self(c); return [await hit('c3_twistknife'), pct(B, v)]; }}],
    bloodcatalyst:[{f:'ax.catP', run:async (c, v) => { await self(c); const e = E(), p = e.status.poison || 0; await hit(); return [(e.status.poison || 0) - p, v]; }}],
    selfmutation:[next('ax.pw_toxmut_dmg', {after:async () => { applyStatus(H(), 'poison', 1); await wait(); }})],
    dmrehab:[next('kx.dmRehab')],
    arcanefocus:[next('ax.focus')], c3_attune:[next('ax.focus')], c3_primal:[next('ax.focus')], arcaneoverload:[next('ax.atkPct', {exp:pct})],
    arcanecircuit:[state('ax.lnMin', () => H().m2.lq[0].min), state('ax.lnMax', () => H().m2.lq[0].max)],
    voltagesurge:[{f:'ax.lnPct', run:async (c, v) => { await self(c); const q = H().m2.lq[0].pct; return [q, v]; }}],
    frozenecho:[{f:'ax.icNext', run:async (c, v) => { await self(c); const e = E(), m = H().m2.iNext; return [m || e.status.ice, m ? v : stats(card('frostneedle')).ice + v]; }}],
    prismward:[{f:'ax.prism', run:async (c, v) => { await self(c); const e = E(); await hit('embershot'); return [e.status.burn, stats(card('embershot')).burn + v]; }}],
    eresonance:[{f:'ax.resF', run:async (c, v) => { await hit('embershot'); await self(c); return [H().m2.res.f, v * H().m2.elN || H().m2.res.f]; }},
      {f:'ax.resI', run:async (c, v) => { await hit('embershot'); await self(c); return [H().m2.res.i / (H().m2.res.f / stats(c).ax.resF), v]; }}],
    efrostarmor:[{f:'ax.armIce', run:async (c, v) => { await self(c); m2Retaliate(H(), E()); return [E().status.ice, v]; }}],
    sf_g_rimeforgedward:[{f:'ax.armIce', run:async (c, v) => { await self(c); m2Retaliate(H(), E()); return [E().status.ice, v]; }}],
    efirearmor:[{f:'ax.armBurn', run:async (c, v) => { await self(c); m2Retaliate(H(), E()); return [E().status.burn, v]; }}],
    estaticarmor:[state('ax.armShMax', () => H().status.armShock), state('ax.armShMin', () => H().m2shMin)],
    starblessing:[next('ax.fullPow', {play:async c => { H().hp = H().maxHp; await self(c); }})], seraphblessing:[next('ax.fullPow', {play:async c => { H().hp = H().maxHp; await self(c); }})],
    starbound:[next('ax.promise', {after:async () => { H().hp = 100; m2Heal(H(), H(), 1); }})], celestialbond:[next('ax.promise', {after:async () => { H().hp = 100; m2Heal(H(), H(), 1); }})],
    thousandyears:[next('ax.hotPow', {after:async () => { m2TeamTurnStart(); await wait(); }})],
    hymndawn:[next('ax.hymn', {play:async c => { await self(c); H().m2later = []; H().m2hot = [{n:1, pct:0, pow:0, left:2, by:H().id}]; }, after:async () => { H().hp = H().maxHp; m2TeamTurnStart(); await wait(); }})],
    astralinfusion:[{f:'ax.infuse', run:async (c, v) => { H().hp = 100; await self(c); const b = H().hp; m2Heal(H(), H(), 1); return [H().hp - b - 1, v]; }}],
    divinerebirth:[next('ax.rebirth', {play:async c => { H().hp = H().maxHp - 5; await self(c); }})],
    astralbened:[{f:'bened', run:async (c, v) => { H().hp = 100; await self(c); H().m2full = false; H().hp = H().maxHp; m2FullCheck(H()); return [H().status.empower, v]; }}],
    c3_overflow:[{f:'ax.c3p', run:async (c, v) => { await self(c); H().hp = H().maxHp; heal(H(), 20); return [H().status.c3rad, Math.min(stats(c).ax.c3q, Math.round(20 * v / 100))]; }}],
    c3_daydream:[{f:'ax.c3n', run:async (c, v) => { await self(c); const e = E(); await hit(); return [e.status.dream, v]; }}],
    feedfrenzy:[{f:'top.frenzyAll', run:async (c, v) => servant(c, v)}], cmdcrush:[{f:'top.frenzyAll', run:async (c, v) => servant(c, v)}],
    ancientcommand:[{f:'top.frenzyAll', run:async (c, v) => { await self(card('summonspawn')); await self(c); return [H().servants[0].next, v]; }}],
    cmddevour:[{f:'top.devour', run:async (c, v) => servant(c, v)}],
    sfg_take:[{f:'ax.sfTakeN', run:async (c, v) => { const e = E(); e.status.sfBribed = 2; const B = await hit(); await self(c); return [await hit(), B + v]; }}],
    sw_supercharge:[{f:'ax.swSuper', run:async (c, v) => { await self(c); return [H().status.swSuper, v]; }}],
    sw_arcflood:[{f:'ax.swAF', run:async (c, v) => { const e = S.enemies; S.enemies.slice(1).forEach(x => x.dead = true); H().hand = [card('sparkarrow', {tmp:true})]; const b = E().hp; await self(c); const d = b - E().hp;
        reset(); S.enemies.slice(1).forEach(x => x.dead = true); const b0 = E().hp; await hit('sparkarrow'); return [d, (b0 - E().hp) + v]; }}],
  };
  async function servant(c, v){ await self(card('summonspawn')); const sv = H().servants[0]; S.enemies.slice(1).forEach(x => x.dead = true); await self(c); E().status = {}; const b = E().hp; await servantsActInner(H(), true); await wait(); return [b - E().hp, Math.round(sv.atk * (1 + v / 100))]; }

  const gem = t => t ? [{id:'g1', type:t, tier:3}] : [];
  const plain = t => { const d = document.createElement('div'); d.innerHTML = t; return d.textContent; };
  for(const k of spec.keys){
    if(!T[k]){ fail.push('kein Test fuer ' + k); continue; }
    reset();
    for(const [vn, up, foil] of [['N', 0, 0], ['U', 1, 0], ['F', 0, 1], ['FU', 1, 1]]){
      const val = {}, txt = {};
      for(const gt of ['', 'bolstergem', 'resonancegem']){
        reset();
        const c = card(k, {upgraded:!!up, foil:!!foil, gems:gem(gt)});
        const tag = `${k} ${vn} ${gt || '-'}`;
        try {
          if(gt){ const why = canSocket(card(k, {upgraded:!!up, foil:!!foil}), {id:'g1', type:gt, tier:3}), s0 = stats(card(k, {upgraded:!!up, foil:!!foil}));
            /* Anteil schon bei 100 %: Stein waere wirkungslos und muss gesperrt sein */
            if(T[k].every(t => GM4_NEXT_MAX100.has(t.f.split('.')[1]) && gm4Get(s0, t.f) >= 100)){ out.push([tag, 'gesperrt']); if(!why) fail.push(tag + ' wirkungslos, aber einsetzbar'); continue; }
            if(why) fail.push(tag + ' canSocket: ' + why); }
          const s = stats(c); txt[gt] = plain(cardDesc(c));
          for(const t of T[k]){
            const v = t.f === 'bened' ? (s.ax.bened > 5 ? 8 : 5) + (s.ax.benedX || 0) : gm4Get(s, t.f);
            val[gt + t.f] = v;
            if(!v){ fail.push(tag + ' Feld leer ' + t.f); continue; }
            if(!new RegExp('(^|\\D)' + v + '(\\D|$)').test(txt[gt])) fail.push(`${tag} Text ohne ${v} (${t.f}): ${txt[gt]}`);
            if(gt){ const v0 = val[t.f], want = gm4Up(v0, 40.001), cap = GM4_NEXT_MAX100.has(t.f.split('.')[1]) ? Math.min(100, want) : want;
              const pc = gt === 'bolstergem' ? cap : (() => { const w = gm4Up(v0, GM4_TIERS.resonancegem[3] + 0.001); return GM4_NEXT_MAX100.has(t.f.split('.')[1]) ? Math.min(100, w) : w; })();
              if(v !== pc && !(t.f === 'bened')) fail.push(`${tag} ${t.f}: ${v0} -> ${v}, erwartet ${pc}`);
              if(!(v > v0) && v0 < 100) fail.push(`${tag} ${t.f} nicht erhoeht (${v0})`); }
            reset();
            const [got, exp] = await t.run(card(k, {upgraded:!!up, foil:!!foil, gems:gem(gt)}), v);
            if(exp != null && got !== exp) fail.push(`${tag} ${t.f}=${v}: Wirkung ${got}, erwartet ${exp}`);
            out.push([tag, t.f, v, got]);
            reset();
          }
        } catch(e){ fail.push(tag + ' ' + e.message + ' ' + (e.stack || '').split('\n')[1]); }
      }
    }
  }
  /* Bolster + Malice auf Werten, die auch Debuffs sind: Prozente addieren, einmal runden; Celestial Wrath: Bonus wird Schaden, Text = Wirkung */
  const eq = (tag, a, b) => { out.push([tag]); if(a !== b) fail.push(`${tag}: ${a}, erwartet ${b}`); };
  const two = [{id:'g1', type:'bolstergem', tier:3}, {id:'g2', type:'malicegem', tier:3}];
  for(const [k, f] of [['bloodcatalyst', 'catP'], ['efrostarmor', 'armIce'], ['c3_daydream', 'c3n']]) if(spec.keys.includes(k)){ reset(); const v0 = stats(card(k)).ax[f];
    eq(k + ' Bolster+Malice', stats(card(k, {gems:two})).ax[f], gm4Up(v0, 80.002));
    eq(k + ' nur Malice wie vorher', stats(card(k, {gems:[two[1]]})).ax[f], k === 'bloodcatalyst' || k === 'efrostarmor' || k === 'c3_daydream' ? gm4Up(v0, 40.001) : v0); }
  if(spec.keys.includes('starblessing')){ reset(); const wr = () => { H().m2.wrath = 1; };
    const loss = async gt => { reset(); wr(); const c = card('starblessing', {gems:gem(gt)}), s = stats(c), t = plain(cardDesc(c)); const e = E(); e.hp = e.maxHp; const b = e.hp; await play(c, e); return [b - e.hp, s, t]; };
    const [d0, s0] = await loss(''), [d1, s1, t1] = await loss('bolstergem');
    if(!(s1.ax.fullPow > s0.ax.fullPow && d1 > d0)) fail.push(`starblessing Wrath: Bolster ohne Wirkung (${d0} -> ${d1})`);
    if(!t1.includes(String(s1.ax.fullPow))) fail.push('starblessing Wrath: Text ' + t1);
    out.push(['wrath', d0, d1, s0.dmg, s0.ax.fullPow, s1.dmg, s1.ax.fullPow, t1]); if(d1 - d0 !== s1.ax.fullPow - s0.ax.fullPow) out.wr = [d0, d1, s0.dmg, s0.ax.fullPow, s1.dmg, s1.ax.fullPow, t1]; }
  return {n:out.length, fail, wr:out.wr}; }"""

# Karten je Held (Subklasse), in der sie gespielt werden
GROUPS = [
  ('knight', 'barbarian', 'battlerhythm unyielding savageroar bwarcry fearless warpath sf_gift_bb_off bbloodlust feastofblood bunstoppable endlessfury unbound crazedcharge ruinouscleave bloodreaper bloodiedadv bloodforblood lastdrop'),
  ('knight', 'gladiator', 'gcrowdfav gdefstance gduelist gtactical gperfectdef gpeople c3_sponsor gadapt gcrowdroar gcolosseum gking gmaster'),
  ('assassin', 'thief', 'goldencontract shadowinvest sf_gift_th_off'),
  ('assassin', 'assassin', 'sf_gift_nb_off deathsentence assnwindow'),
  ('assassin', 'deathbringer', 'bloodcatalyst selfmutation'),
  ('brawler', 'drunkmaster', 'dmrehab'),
  ('brawler', 'nightfighter', 'sfg_take'),
  ('mage', 'elemental', 'arcanefocus arcaneoverload arcanecircuit voltagesurge frozenecho prismward eresonance efrostarmor sf_g_rimeforgedward efirearmor estaticarmor'),
  ('mage', 'druid', 'c3_attune c3_primal'),
  ('mage', 'celestial', 'starblessing seraphblessing starbound celestialbond thousandyears hymndawn astralinfusion divinerebirth astralbened c3_overflow'),
  ('eldritch', 'tidecaller', 'feedfrenzy cmdcrush ancientcommand cmddevour'),
  ('eldritch', 'dreamweaver', 'c3_daydream'),
  ('ranger', 'stormweaver', 'sw_supercharge sw_arcflood'),
]

async def main():
    game = os.environ.get('GAME', '/home/claude/src/game.html')
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--host-resolver-rules=MAP * ~NOTFOUND', '--no-sandbox'])
        sem = asyncio.Semaphore(2); res = []
        async def run(cls, sp, keys):
            async with sem:
                ctx = await b.new_context(); pg = await ctx.new_page(); errs = []
                pg.on('pageerror', lambda e: errs.append(str(e)))
                await pg.goto('file://' + game); await pg.wait_for_timeout(900)
                await pg.evaluate("OPT.speed=200"); await pg.evaluate(START_JS(7, {cls: sp}))
                for _ in range(150):
                    if await pg.evaluate("S.phase==='hero' && !busy()"): break
                    await pg.evaluate(STEP); await pg.wait_for_timeout(150)
                try: r = await asyncio.wait_for(pg.evaluate(JS, {'keys': keys.split()}), 120)
                except Exception as e: r = {'n': 0, 'fail': [str(e)[:300]]}
                res.append((sp, r, errs[:3])); await ctx.close()
        await asyncio.gather(*(run(*g) for g in GROUPS))
        # Katalog vollstaendig? Jede Karte mit einem Feld aus GM4_NEXT muss oben vorkommen
        pg = await b.new_page(); await pg.goto('file://' + game); await pg.wait_for_timeout(900)
        allk = await pg.evaluate("Object.keys(CARDS).filter(k => gm4HasNext({id:'t', key:k, gems:[]}))")
        await b.close()
    have = {k for g in GROUPS for k in g[2].split()}
    bad = [f'ungetestet: {k}' for k in allk if k not in have]
    n = 0
    for sp, r, errs in res:
        n += r['n']; bad += [f'[{sp}] {x}' for x in r['fail']] + [f'[{sp}] pageerror {e}' for e in errs]
    for sp, r, errs in res:
        if r.get('wr') and os.environ.get('MAXF'): print(sp, 'Wrath', r['wr'])
    print(f'{len(allk)} Karten, {n} Ausspiel-Pruefungen, {len(bad)} Fehler')
    for x in bad[:int(os.environ.get('MAXF', '60'))]: print('  ' + x)
    sys.exit(1 if bad else 0)

asyncio.run(main())
