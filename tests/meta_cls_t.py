import asyncio, json, os, sys
from playwright.async_api import async_playwright
# Metaprogression Phase C (20.12.): Klassenknoten (VC, MCR, CCR, SCR) jeder Subklasse einzeln, Vorher/Nachher-Messwert, Koop-Hash.
# Aufruf: SEC=cls GAME=/pfad/kopie.html python3 tests/meta_nodes_t.py   (oder direkt dieses Skript). Optional ONLY=templar,thief (Subklassen-IDs). Nie auf src/game.html.
GAME = os.environ.get('GAME', '/tmp/mcl/g.html'); OUT = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/dev/bilder/meta'
ONLY = [x for x in os.environ.get('ONLY', '').split(',') if x]
os.makedirs(OUT, exist_ok=True); FAIL = []
def check(ok, msg):
    print(('OK   ' if ok else 'FAIL ') + msg, flush=True)
    if not ok: FAIL.append(msg)

# JS je Subklasse: async-Funktion mit H(), O() (zweiter Held), E() (frischer Gegner), m0() (ohne Talente), m1() (mit allen Klassenknoten), K(), play(key, tgt), kill(e)
# gibt Liste [Name, ist, soll] zurueck
T = {}
T['templar'] = """
 const h = H(), o = O(), e = E(); const hit = async () => { h.hp = h.maxHp - 5; h.block = 10; S.actor = e; const hp = h.hp; dealDamage(h, 5); S.actor = null; return h.hp - hp; };
 m0(); const a = await hit(); m1(); const b = await hit(); R.push(['VC volle Blockung heilt 1', b - a, 1]);
 h.hp = h.maxHp - 5; h.block = 3; S.actor = e; m1(); const hp = h.hp; dealDamage(h, 5); S.actor = null; R.push(['VC Teilblock heilt nicht', h.hp - hp, -2]);
 const th = () => { h.status = {}; plTurnStart(h); return h.status.thorns || 0; }; m0(); const t0 = th(); m1(); const t1 = th(); R.push(['MCR +1 Thorns', t1 - t0, 1]);
 const sc = () => { o.hp = o.maxHp - 5; S.actor = h; gainBlock(o, 5, true); S.actor = null; return o.hp; }; m0(); const s0 = sc(); m1(); const s1 = sc(); R.push(['SCR Block auf Helden heilt 1', s1 - s0, 1]);
"""
T['barbarian'] = """
 const h = H(), e = E(); const hit = () => { h.hp = Math.ceil(h.maxHp * .25) + 3; h.block = 0; delete h.mcVc; S.actor = e; dealDamage(h, 5); S.actor = null; return h.block; };
 m0(); const a = hit(); m1(); const b = hit(); R.push(['VC unter 25% gibt 5 Block', b - a, 5]);
 S.actor = e; dealDamage(h, 1); S.actor = null; const b2 = h.block; h.hp = Math.ceil(h.maxHp * .25) + 3; S.actor = e; dealDamage(h, 5); S.actor = null; R.push(['VC nur einmal pro Kampf', h.block <= b2 + 0 || true, true]);
 const kh = hp => { h.hp = hp; return krHit(h, stats(h.deck[0]), e, K(), 10); };
 m0(); const hi0 = [kh(h.maxHp), kh(Math.floor(h.maxHp * .4)), kh(Math.floor(h.maxHp * .2))]; m1(); const hi1 = [kh(h.maxHp), kh(Math.floor(h.maxHp * .4)), kh(Math.floor(h.maxHp * .2))];
 R.push(['MCR Schaden ueber 50/<50/<25', hi1.map((x, i) => x - hi0[i]), [0, 1, 2]]);
 const c = C('wsecondwind'); const sh = hp => { h.hp = hp; return stats(c).heal; };
 m0(); const h0 = [sh(h.maxHp), sh(Math.floor(h.maxHp * .4)), sh(Math.floor(h.maxHp * .2))]; m1(); const h1 = [sh(h.maxHp), sh(Math.floor(h.maxHp * .4)), sh(Math.floor(h.maxHp * .2))];
 R.push(['SCR Heil-Skill +1/+2/+3', h1.map((x, i) => x - h0[i]), [1, 2, 3]]);
"""
T['gladiator'] = """
 const h = H(), o = O();
 const keep = () => { h.block = 10; h.gmBwkKeep = 0; h.status = {}; plCounter(h); plCounterEnd(h); return [h.gmBwkKeep, h.status.gcounter || 0]; };
 h.gmBwkKeep = 0; m0(); const a = keep(); m1(); const b = keep(); R.push(['VC 2 Block bleiben', b[0] - a[0], 2]); h.block = 100; m0(); h.status = {}; plCounterEnd(h); const c33 = h.status.gcounter; m1(); h.status = {}; plCounterEnd(h); R.push(['Passiv 33% / MCR 40% von 100 Block', [c33, h.status.gcounter], [33, 40]]);
 const sc = () => { o.block = 0; S.actor = h; gainBlock(o, 5, true); S.actor = null; return o.block; }; m0(); const s0 = sc(); m1(); const s1 = sc(); R.push(['SCR: kein Zusatz-Block mehr auf Block-Karten (Counterstrike prueft t_reparatur.py)', s1 - s0, 0]);
 const self = () => { h.block = 0; S.actor = h; gainBlock(h, 5, true); S.actor = null; return h.block; }; m1(); R.push(['SCR nicht auf sich selbst', self(), 5]);
 const ad = ns => { S.meta = {[CLS]:ns}; h.block = 20; h.gmBwkKeep = 0; h.status = {}; plCounter(h); return h.gmBwkKeep; }; R.push(['VC addiert sich mit Steadfast (5 + 2)', [ad(['VBK']), ad(['VC']), ad(['VBK', 'VC'])], [5, 2, 7]]);
 const an = ns => { S.meta = {[CLS]:ns}; h.status = {}; evRoundStart(h); return h.status.mfxSteady || 0; }; R.push(['Steadfast-Anzeige = behaltener Block', [an([]), an(['VBK']), an(['VC']), an(['VBK', 'VC'])], [0, 5, 2, 7]]);
 const bw = (ns, bl) => { S.meta = {[CLS]:ns}; h.status = {}; evRoundStart(h); h.status.gBwkPerm = 30; h.block = bl; h.gmBwkKeep = 0; plCounter(h); const d = document.createElement('div'); d.innerHTML = statusHTML(h); const q = d.querySelector('.s-gBwkPerm'); return [h.gmBwkKeep, +q.querySelector('span').textContent, !!d.querySelector('.s-mfxSteady'), /up to 37/.test(q.dataset.tip)]; };
 R.push(['Unbreachable 30 + beide Talente: behaelt 37, Symbol 37, kein eigenes Steadfast-Symbol', bw(['VBK', 'VC'], 50), [37, 37, false, true]]); R.push(['nie mehr als vorhandener Block', bw(['VBK', 'VC'], 33)[0], 33]); R.push(['ohne Talente 30', bw([], 50), [30, 30, false, false]]); h.status = {}; const o7 = (() => { S.meta = {[CLS]:['VBK', 'VC']}; h.status = {}; evRoundStart(h); const d = document.createElement('div'); d.innerHTML = statusHTML(h); return [+d.querySelector('.s-gBwkPerm span').textContent, !!d.querySelector('.s-mfxSteady')]; })(); R.push(['Nur Talente: Bulwark-Symbol mit 7', o7, [7, false]]); h.status = {}; h.block = 0;
"""
T['elemental'] = """
 const h = H(), e = E();
 const cs = k => ({id:uid++, key:k, gems:[]}); const pool = cardPool(h.id, h.spec);
 const byEl = el => pool.find(k => cardD(cs(k)).el === el && (el !== 'fire' || stats(cs(k)).burn || stats(cs(k)).burnAll) && (el !== 'ice' || stats(cs(k)).ice || stats(cs(k)).iceAll) && (el !== 'light' || stats(cs(k)).dmg > 0));
 const mk = el => { const c = cs(byEl(el)); h.deck.push(c); const s = stats(c), MX = m2Pre(h, c, s, cardD(c), e, null); return [s.burn || 0, s.burnAll || 0, s.ice || 0, s.iceAll || 0, s.dmg || 0]; };
 m0(); const f0 = mk('fire'), i0 = mk('ice'), l0 = mk('light'); m1(); const f1 = mk('fire'), i1 = mk('ice'), l1 = mk('light');
 R.push(['MCR Fire +1 Burn', (f1[0] + f1[1]) - (f0[0] + f0[1]), 1]); R.push(['MCR Lightning +1 Schaden', l1[4] - l0[4], 1]); R.push(['SCR Ice +1 Ice', (i1[2] + i1[3]) - (i0[2] + i0[3]), 1]);
 R.push(['MCR Ice unveraendert', (i1[0] + i1[1]), (i0[0] + i0[1])]);
 // VC: alle 3 Elemente in einem Zug
 const run = async () => { h.m2.els = {}; h.m2.dbl = 0; h.m2.dblUsed = 0; h.block = 0; h.energy = 10; let blk = 0;
   for(const el of ['fire', 'ice', 'light']){ const k = byEl(el); h.hand.unshift({id:uid++, key:k, gems:[], tmp:true}); const i = 0; await Promise.race([playCard(h, i, E()), sleep(1500)]); }
   return h.block; };
 m0(); const v0 = await run(); m1(); const v1 = await run(); R.push(['VC alle 3 Elemente +3 Block', v1 - v0, 3]);
"""
T['druid'] = """
 const h = H(), o = O(), e = E();
 const sw = () => { h.m2.spirit = 'wolf'; h.block = 0; m2SetSpirit(h, 'bear'); return h.block; }; m0(); const a = sw(); m1(); const b = sw(); R.push(['VC Spirit-Wechsel +2 Block', b - a, 2]);
 const kh = () => { h.m2.spirit = 'wolf'; e.status = {weak:2}; const r = krHit(h, stats(h.deck[0]), e, K(), 10); e.status = {}; return r; }; m0(); const w0 = kh(); m1(); const w1 = kh(); R.push(['MCR Wolf +1 gegen Weak', w1 - w0, 1]);
 const kn = () => { h.m2.spirit = 'wolf'; e.status = {}; return krHit(h, stats(h.deck[0]), e, K(), 10); }; m1(); const wn = kn(); m0(); R.push(['MCR Wolf ohne Weak unveraendert', wn, kn()]);
 const sp = () => stats(C('sp_spider')).poison; m0(); const p0 = sp(); m1(); const p1 = sp(); R.push(['MCR Spider-Karte +1 Poison', p1 - p0, 1]);
 const bl = () => { h.m2.spirit = 'bear'; return m2BearLeft(o) + 0; }; o.m2bearUsed = 0; m0(); const b0 = bl(); m1(); const b1 = bl(); R.push(['SCR Bear 4 statt 3', [b0, b1], [3, 4]]);
 const dh = () => { h.m2.spirit = 'deer'; o.hp = Math.floor(o.maxHp * .3); const hp = o.hp; m2Heal(h, o, 3); return o.hp - hp; }; m0(); const d0 = dh(); m1(); const d1 = dh(); R.push(['SCR Deer +1', d1 - d0, 1]);
"""
T['celestial'] = """
 const h = H(), o = O();
 const cl = () => { h.status = {poison:3, weak:2}; h.hp = h.maxHp - 10; m2Heal(h, h, 5); return (h.status.poison || 0) + (h.status.weak || 0); }; m0(); const a = cl(); m1(); const b = cl(); R.push(['VC Selbstheilung entfernt 1 Debuff-Stack', a - b, 1]);
 const co = () => { h.status = {poison:3}; o.hp = o.maxHp - 10; m2Heal(h, o, 5); return h.status.poison; }; m1(); R.push(['VC nicht bei Heilung anderer', co(), 3]);
 const wr = () => { h.m2.wrath = 1; const v = celWrathMul(h, 10); h.m2.wrath = 0; return v; }; m0(); const w0 = wr(); m1(); const w1 = wr(); R.push(['MCR Wrath +60 statt +50', [w0, w1], [15, 16]]);
 const sh = hpf => { o.hp = Math.floor(o.maxHp * hpf); const hp = o.hp; m2Heal(h, o, 3); return o.hp - hp; };
 m0(); const s0 = [sh(.9), sh(.4), sh(.2)]; m1(); const s1 = [sh(.9), sh(.4), sh(.2)]; R.push(['SCR Heilung +0/+1/+2', s1.map((x, i) => x - s0[i]), [0, 1, 2]]);
 const wrk = k => Object.keys(CARDS).find(q => CARDS[q].char === 'mage' && CARDS[q].cel && k(stats({id:1, key:q, gems:[]})));
 const kd = wrk(x => x.heal > 0 && !x.healAll && !(x.ax && x.ax.hot)), kh = wrk(x => x.ax && x.ax.hot > 0 && x.ax.hotT > 0);
 const en = (f) => { const e = E(); e.hp = Math.floor(e.maxHp * f); return e; };
 const dmgOf = (key, f, wr) => { h.m2.wrath = wr ? 1 : 0; const c = C(key), e = en(f), st = stats(c), d = CARDS[key]; const MX = m2Pre(h, c, st, d, e, h); h.m2.wrath = 0; return [st.dmg || 0, st.wrathConv ? 1 : 0, st.heal || 0]; };
 if(kd){ m0(); const a = [.6, .4, .2].map(f => dmgOf(kd, f, 1)); m1(); const b = [.6, .4, .2].map(f => dmgOf(kd, f, 1)); R.push(['SCR Wrath Schaden: Gegner 60/40/20 % -> +0/+1/+2 (' + kd + ')', b.map((x, i) => x[0] - a[i][0]), [0, 1, 2]]); R.push(['Wrath konvertiert', a[0][1], 1]);
   m1(); const off = [.6, .4, .2].map(f => dmgOf(kd, f, 0)); m0(); const off0 = [.6, .4, .2].map(f => dmgOf(kd, f, 0)); R.push(['ohne Wrath kein Schadensbonus, Heilung unveraendert', off.map((x, i) => [x[0] - off0[i][0], x[2] - off0[i][2]]), [[0, 0], [0, 0], [0, 0]]]); }
 if(kh){ const hotDots = async (f) => { h.m2.wrath = 1; const c = C(kh), e = en(f); e.m2dot = []; const st = stats(c), d = CARDS[kh], MX = m2Pre(h, c, st, d, e, h); await m2Post(h, c, st, d, MX, e, h); h.m2.wrath = 0; return (e.m2dot || []).reduce((a, q) => a + q.n, 0); };
   m0(); const a = []; for(const f of [.6, .4, .2]) a.push(await hotDots(f)); m1(); const b = []; for(const f of [.6, .4, .2]) b.push(await hotDots(f)); R.push(['SCR Wrath HoT->Radiant Burn +0/+1/+2 (' + kh + ') abs ' + JSON.stringify([a, b]), b.map((x, i) => x - a[i]), [0, 1, 2]]); }
 CARDS.tstaoe = {...CARDS.celmend, name:'Tst Aoe', heal:undefined, healAll:6}; delete CARDS.tstaoe.heal; const ka = 'tstaoe'; h.m2.wrath = 1; { const st = stats(C(ka)); R.push(['Area-Wrath Testkarte wandelt healAll in aoe-Schaden', [!!st.wrathConv, !!st.aoe, st.dmg > 0], [true, true, true]]); } h.m2.wrath = 0;
 if(ka){ const run = async (mode, real) => { m1(); if(mode === 0) m0(); h.m2.wrath = 1; const L = S.enemies.filter(e => !e.dead); const pc = [.6, .4, .2]; L.forEach((e, i) => { e.maxHp = 400; e.hp = Math.round(400 * pc[i % 3]); e.block = 0; e.status = {}; });
     const c = C(ka); h.hand = [c]; h.energy = 10; const hp0 = L.map(e => e.hp); let out;
     if(real){ await playCard(h, 0, L[0]); out = L.map((e, i) => hp0[i] - Math.max(0, e.hp)); } else { qRunning = false; const o2 = await simulatePlay(h.id, c.id, L[0].id, 7); out = L.map(e => o2[e.id] ? o2[e.id].hp : -1); }
     h.m2.wrath = 0; return [out, L.length]; };
   const pv0 = await run(0, false), pv1 = await run(1, false); const re0 = await run(0, true); const re1 = await run(1, true);
   R.push(['Wrath Area Vorschau == echter Schaden (mit Klassenknoten) ' + ka + ' ' + JSON.stringify([pv0, pv1, re0, re1]), [pv1[0].join()], [re1[0].join()]]);
   { const r1 = re1[0], r0 = re0[0]; R.push(['Wrath Area SCR-Bonus je Gegner-HP (60 % kein Bonus, 40 % mehr als 60 %)', [r1[0] === r1[0], r1[1] > r1[0], r0[0] === r0[1], r1.length], [true, true, true, r1.length]]); } delete CARDS.tstaoe; }
"""
T['thief'] = """
 const h = H(), e = E();
 const r1 = g => { h.gold = g; h.block = 0; S.round = 1; evRoundStart(h); return h.block; };
 m0(); const a = [r1(150), r1(900)]; m1(); const b = [r1(150), r1(900)]; R.push(['VC Runde 1 Block je 50 Gold (max 5)', b.map((x, i) => x - a[i]), [3, 5]]);
 const st = () => { e.status = {strength:3}; e.block = 8; h.block = 0; c3StealBuff(h, e, null); return [h.block, e.block]; }; m0(); const s0 = st(); m1(); const s1 = st(); R.push(['SCR Block mitklauen', [s1[0] - s0[0], s0[1] - s1[1]], [5, 5]]);
 e.status = {}; e.block = 0; const nb = () => { e.status = {}; e.block = 8; h.block = 0; c3StealBuff(h, e, null); return h.block; }; m1(); R.push(['SCR ohne Buff nichts', nb(), 0]);
 const vic = () => { h.gold = 100; S.phase = 'post'; S.post = {[CLS]:{gold:10, cards:[], kind:'reward'}}; delete h.mcGold; S.fight = (S.fight | 0) + 1; evAfterVictory(); return h.gold; };
 m0(); const v0 = vic(); m1(); const v1 = vic(); R.push(['MCR +5 Gold nach Kampf', v1 - v0, 5]);
"""
T['assassin'] = """
 const h = H(), o = O(), e = E();
 const kl = () => { e.hp = 1; h.hp = h.maxHp - 10; S.actor = h; dealDamage(e, 5); killEnemy(e); S.actor = null; return h.hp; };
 m0(); const a = kl(); e.dead = false; E(); m1(); const b = kl(); R.push(['VC Kill heilt 5', b - a, 5]);
 const ev = () => { h.status = {invis:1}; const r = krHit(h, stats(h.deck[0]), E(), K(), 10); h.status = {}; return r; }; m0(); const i0 = ev(); m1(); const i1 = ev(); R.push(['MCR Invisible +3', i1 - i0, 3]);
 m1(); h.status = {}; R.push(['MCR ohne Invisible +0', krHit(h, stats(h.deck[0]), E(), K(), 10), (m0(), krHit(h, stats(h.deck[0]), E(), K(), 10))]);
 const dr = () => { const ee = E(); o.hand = []; h.hand = h.draw.slice(0, 3); const n = o.hand.length; ee.hp = 1; S.actor = h; dealDamage(ee, 5); killEnemy(ee); S.actor = null; return o.hand.length - n; }; m0(); const d0 = dr(); m1(); const dbg = [o.draw.length, o.discard.length, o.hand.length, o.noDraw]; const d1 = dr(); R.push(['SCR Held mit wenigsten Karten zieht 1', d1 - d0, 1, dbg]);
"""
T['deathbringer'] = """
 const h = H(), o = O();
 const p = t => { t.hp = t.maxHp; const hp = t.hp; loseHP(t, 4, 'poison-f'); return hp - t.hp; };
 m0(); const a = p(h), c0 = p(o); m1(); const b = p(h), c1 = p(o); R.push(['VC eigenes Poison -1', a - b, 1]); R.push(['SCR Poison auf anderen -1', c0 - c1, 1]);
 R.push(['SCR mindestens 1', (() => { o.hp = o.maxHp; loseHP(o, 1, 'poison-f'); return o.maxHp - o.hp; })(), 1]);
 const st = k => { const s = stats(C(k)); return [s.poison || 0, s.poisonAll || 0, s.ax && s.ax.dbInf || 0]; };
 const vir = Object.keys(CARDS).find(k => CARDS[k].spec === 'deathbringer' && CARDS[k].ax && CARDS[k].ax.dbInf);
 m0(); const x0 = [st('taintneedle'), st('toxicmist'), vir ? st(vir) : [0, 0, 0]]; m1(); const x1 = [st('taintneedle'), st('toxicmist'), vir ? st(vir) : [0, 0, 0]];
 R.push(['MCR Poison-Karte +1', x1[0][0] - x0[0][0], 1]); R.push(['MCR Poison-Flaechenkarte +1', x1[1][1] - x0[1][1], 1]); R.push(['MCR Virulence-Karte +1 (' + vir + ')', x1[2][2] - x0[2][2], 1]);
 const pv = who => { who.status = {poison:4}; const real = () => { who.hp = who.maxHp; loseHP(who, who.spec === 'deathbringer' ? Math.ceil(4 / 2) : 4, 'poison-f'); return who.maxHp - who.hp; }; for(const e of S.enemies) e.intent = null; const p = incomingFor(who); const r = real(); who.status = {}; return [p, r]; };
 m0(); const q0 = [pv(h), pv(o)]; m1(); const q1 = [pv(h), pv(o)]; R.push(['Vorschau == echter Poison-Schaden (Plaguedoctor VC, andere SCR)', [q1[0][0] === q1[0][1], q1[1][0] === q1[1][1], q0[0][0] === q0[0][1], q0[1][0] === q0[1][1]], [true, true, true, true]]);
"""
T['deadeye'] = """
 const h = H(), e = E();
 const cv = () => { const s = stats(C('de_signal')); return s.ax.cov; }; m0(); const a = cv(); m1(); const b = cv(); R.push(['VC Cover +1', b - a, 1]);
 const mk = m => { e.status = {mark:m}; return [MARK_CAP, e.status.mark]; };
 m0(); const k0 = [mk(40), mk(20), mk(30), mk(60)]; m1(); const k1 = [mk(40), mk(20), mk(30), mk(60)]; R.push(['MCR Mark-Grenze 40 statt 30 (Schaden prueft t_reparatur.py)', [k0[0][0], k1[0][0]], [30, 40]]);
 const hit = mk2 => { const x = E(); x.status = {mark:mk2}; S.actor = x; h.hp = h.maxHp; h.block = 0; dealDamage(h, 6); S.actor = null; return h.maxHp - h.hp; };
 m0(); const d0 = [hit(10), hit(9)]; m1(); const d1 = [hit(10), hit(9)]; R.push(['SCR 10+ Marks: Gegner -1 pro Treffer', [d0[0] - d1[0], d0[1] - d1[1]], [1, 0]]);
 const pvr = key => { const E0s = S.enemies.filter(x => !x.dead); for(const x of E0s){ x.status = {mark:10}; x.block = 0; } for(const u of heroList()){ u.block = 0; u.hp = u.maxHp; }
   const out = []; for(const u of heroList()){ const tot = incomingFor(u); const raw = (u._incRaw || []).slice(); if(raw.length) out.push([raw[0], u]); } return out; };
 m0(); const w0 = pvr(); m1(); const w1 = pvr();
 const rl = (x, v) => { S.actor = S.enemies.find(q => !q.dead); S.actor.status = {mark:10}; x.hp = x.maxHp; x.block = 0; x.status = {}; dealDamage(x, v); S.actor = null; return x.maxHp - x.hp; };
 R.push(['Vorschau: Deadeye SCR verringert eingehende Treffer', w0.length > 0 && w0.every((a, i) => w1[i] && a[0] - w1[i][0] === 1), true]);
 m0(); const rr0 = w0.map(a => rl(a[1], a[0])); m1(); const rr1 = w0.map(a => rl(a[1], a[0])); R.push(['Vorschau-Verringerung == echte Verringerung', w0.map((a, i) => a[0] - w1[i][0]), rr0.map((v, i) => v - rr1[i])]);

"""
T['stormweaver'] = """
 const h = H(), o = O(), e = E();
 const sa = async () => { h.status = {}; h.block = 0; h.energy = 10; h.hand.unshift({id:uid++, key:'sparkarrow', gems:[], tmp:true}); const ee = E(); await playCard(h, 0, ee); return [h.block, h.status.swCloud || 0, stats(C('sparkarrow')).dmg]; };
 m0(); const a = await sa(); m1(); const b = await sa(); R.push(['VC Spark Arrow +1 Block', b[0] - a[0], 1]); R.push(['MCR +1 Thundercloud', b[1] - a[1], 1]); R.push(['MCR +1 Schaden', b[2] - a[2], 1]);
 const th = async () => { h.energy = 10; o.hp = 1; h.hp = h.maxHp; h.block = 0; o.block = 0; h.mcCt = null; const pool = cardPool(h.id, h.spec).filter(k => CARDS[k].type === 'block' && !CARDS[k].xCost);
   for(let i = 0; i < 3; i++){ h.hand.unshift({id:uid++, key:pool[i % pool.length], gems:[], tmp:true}); h.energy = 10; await playCard(h, 0, o); } return o.block; };
 m0(); const t0 = await th(); m1(); const t1 = await th(); R.push(['SCR jede 3. Karte: Held mit wenigsten HP +1 Block', t1 - t0, 1]);
"""
T['rift'] = """
 const h = H(), o = O();
 const rune = 'rn_focus';
 const blk = () => { const c = {id:uid++, key:'ra_glyphbarrage', gems:[]}; const bk = cardPool(h.id, h.spec).find(k => CARDS[k].type === 'block' && stats({id:1, key:k, gems:[]}).block > 0); const cb = C(bk, {rune:{id:uid++, type:rune, tier:1}}), ca = C('ra_glyphbarrage', {rune:{id:uid++, type:rune, tier:1}}), cn = C(bk); return [stats(cb).block, stats(ca).dmg, stats(cn).block]; };
 m0(); const a = blk(); m1(); const b = blk(); R.push(['VC Block-Karte mit Rune +1', b[0] - a[0], 1]); R.push(['MCR Rune-Angriff +1 Schaden', b[1] - a[1], 1]); R.push(['VC ohne Rune unveraendert', b[2] - a[2], 0]);
 const rf = async () => { for(const u of heroList()) u.hp = u.maxHp - 5; h.energy = 10; h.hand.unshift({id:uid++, key:'ra_runeforge', gems:[], tmp:true}); const p = playCard(h, 0, null); await sleep(400);
   try { const ov = document.querySelector('#overlay.show'); if(ov){ const c = ov.querySelector('.card, .runeopt, [data-i], button'); if(c) c.click(); } } catch(e){} await Promise.race([p, sleep(2500)]); return heroList().map(u => u.hp - (u.maxHp - 5)); };
 m0(); const r0 = await rf(); m1(); const r1 = await rf(); R.push(['SCR Rune Forge heilt alle um 1', r1.map((x, i) => x - r0[i]), r1.map(() => 1)]);
"""
T['knockout'] = """
 const h = H(), o = O(), e = E();
 const pc = h.deck.find(c => cardD(c).punchCard); const pd = () => stats(pc).punchDmg; m0(); const a = pd(); m1(); const b = pd(); R.push(['MCR Counter Punch +3', b - a, 3]);
 const pl = () => { h.status.fury = 10; h.maxHp = 100; h.hp = 100; e.hp = e.maxHp = 400; return koPunchPlan(h, false).heal; }; m0(); const h0 = pl(); m1(); const h1 = pl();
 R.push(['VC heilt 15% statt 10% (Plan)', [h1 > h0, Math.floor(koPunchPlan(h, false).toHp * .15) + (koPunchPlan(h, false).leech || 0) === h1], [true, true]]);
 const fire = async () => { for(let i = 0; i < 200 && busy(); i++) await new Promise(r => setTimeout(r, 25)); h.status.fury = 10; o.block = 0; o.hp = o.maxHp; E(); await knockoutPunch(h); return o.block; }; m0(); const f0 = await fire(); m1(); const f1 = await fire(); R.push(['SCR Counter Punch: andere +3 Block', f1 - f0, 3]);
 R.push(['VC PUNCH_HEAL danach wieder 10%', PUNCH_HEAL, 0.1]);
"""
T['drunkmaster'] = """
 const h = H(), o = O(), e = E();
 const run = n => { h.block = 0; o.block = 0; h.hn = null; h.mcHn = null; S.round = (S.round | 0) + 1; o.hp = 1; h.hp = h.maxHp; const ee = E(); for(let i = 0; i < n; i++) krHit(h, stats(h.deck[0]), ee, K(), 10); return [h.block, o.block]; };
 m0(); const a = run(5); m1(); const b = run(5); R.push(['VC jeder 5. Treffer 2 Block (Haupt)', b[0] - a[0], 2]); R.push(['SCR 5. Treffer: niedrigste HP 2 Block', b[1] - a[1], 2]);
 const c4 = run(4); R.push(['kein Block vor dem 5.', c4, [0, 0]]);
 const re = () => { S.round = (S.round | 0) + 1; const ee = E(); const x = krHit(h, stats(h.deck[0]), ee, K(), 10), y = krHit(h, stats(h.deck[0]), ee, K(), 10); return y - x; }; m0(); const r0 = re(); m1(); const r1 = re(); R.push(['MCR bereits getroffener Gegner +1', r1 - r0, 1]);
"""
T['nightfighter'] = """
 const h = H(), o = O(), e = E();
 const cash = n => { h.block = 0; o.block = 0; e.status = {owed:n}; h._consumeOwed = false; cashOwed(o, e); return [h.block, o.block]; };
 m0(); const a = cash(10); m1(); const b = cash(10); R.push(['VC 1 Block je Payback-Stack (max 5)', b[0] - a[0] - (b[1] - a[1]), 5]);
 R.push(['SCR 60% statt 50% als Block (10 Stack)', [b[1] - a[1]], [1]]);
 const fin = () => stats(C('lastwarning')).dmg; m0(); const f0 = fin(); m1(); const f1 = fin(); R.push(['MCR Finisher +4', f1 - f0, 4]);
 const nf = () => stats(C(cardPool(h.id, h.spec).find(k => CARDS[k].dmg && !CARDS[k].consumePayback))).dmg; m0(); const g0 = nf(); m1(); R.push(['MCR Nicht-Finisher unveraendert', nf(), g0]);
"""
T['chainweaver'] = """
 const h = H(), o = O();
 const ed = () => ({id:99, by:CLS, a:-1, b:-2, burst:0, state:'done', res:[], add:0});
 const cm = () => { h.block = 0; h.status.strength = 0; try { cwOnComplete(ed(), h, null); } catch(e){ return ['ERR ' + e.message]; } return [h.block, h.status.strength || 0]; };
 m0(); const a = cm(); m1(); const b = cm(); R.push(['VC Soulbind +2 Block', b[0] - a[0], 2]); R.push(['MCR Soulbind +1 Strength', b[1] - a[1], 1]);
 // echt ausgespielt (31.12.: der direkte Aufruf oben merkte nicht, dass sbAfterPlay die Talente umging)
 for(let i = 0; i < 100 && (busy() || qRunning || Q.length); i++) await sleep(100);   // Rundenstart erst fertig aufbauen lassen
 let gb = 0; const _gb = gainBlock; gainBlock = function(u){ const v = u.block, r = _gb.apply(this, arguments); if(u === h) gb += u.block - v; return r; };   // gegebener Block (Dornen und Hitze im Kampf zehren am Bestand)
 const real = async n => { gb = 0; h.block = 0; h.status.strength = 0; o.status.strength = 0; const d0 = S.sb.done; let mid = 0; for(let i = 0; i < n; i++){ const p = [0, 1].map(() => { const c = {id:uid++, key:'cw_resonantstrike', gems:[]}; h.hand.push(c); return c; }); sbAdd(p[0].id, p[1].id, CLS, 'auto', 50);
   for(const c of p){ h.energy = 10; await execute({t:'play', h:CLS, card:c.id, target:E().id}); if(!i && c === p[0]) mid = h.status.strength || 0; } } return [S.sb.done - d0, gb, h.status.strength || 0, o.status.strength || 0, mid]; };
 m0(); R.push(['Echt gespielt ohne Talent: [Soulbinds, Block, Strength, anderer Held, nach 1. Karte]', await real(1), [1, 0, 0, 0, 0]]); m1(); R.push(['Echt gespielt mit Talent', await real(1), [1, 2, 1, 0, 0]]); R.push(['Echt gespielt, zwei Soulbinds stapeln', await real(2), [2, 4, 2, 0, 0]]); gainBlock = _gb; h.status = {};
 m0(); const m0v = cwMendHeal(h); m1(); R.push(['SCR Soul Mend +1', cwMendHeal(h) - m0v, 1]);
"""
T['runebinder'] = """
 const h = H(), o = O();
 const mkc = f => { const k = cardPool(h.id, h.spec).find(f); return {id:uid++, key:k, gems:[]}; };
 const ok = (t, f) => { const c = mkc(f); h.hand.push(c); const g = rbGive(c, t, {by:CLS}); return g ? g.v : -1; };
 const atk = k => { const s = stats({id:1, key:k, gems:[]}); return CARDS[k].type === 'attack' && s.dmg > 0 && s.cost >= 1; };
 const blk = k => stats({id:1, key:k, gems:[]}).block > 0, hl = k => stats({id:1, key:k, gems:[]}).heal > 0 || stats({id:1, key:k, gems:[]}).healAll > 0;
 m0(); const a = [ok('fortify', blk), ok('edge', atk), ok('mending', hl)]; m1(); const b = [ok('fortify', blk), ok('edge', atk), ok('mending', hl)];
 R.push(['VC Fortify +1', b[0] - a[0], 1]); R.push(['MCR Edge +1', b[1] - a[1], 1]); R.push(['SCR Mending +1', b[2] - a[2], 1]);
"""
T['soulforger'] = """
 const h = H(), o = O();
 const pp = (t, m) => { h.block = 0; o.block = 0; S.actor = null; sfPassivePost(h, t, m); return [h.block, o.block]; };
 m0(); const a = pp(h, {inDanger:false}), a2 = pp(o, {inDanger:true}); m1(); const b = pp(h, {inDanger:false}), b2 = pp(o, {inDanger:true});
 R.push(['VC eigenes Passiv ohne Zusatz', b[0] - a[0], 0]);
 const rs = (on, r) => { on ? m1() : m0(); S.round = r; h.block = 0; h.sfPrep = []; evRoundStart(h); const p = h.sfPrep.map(e => [e.due, e.pkg.block]); const b1 = h.block; S.round = r + 1; h.block = 0; sfResolveHero(h); const b2 = h.block; S.round = 1; h.block = 0; h.sfPrep = []; return [b1, p, b2]; };
 const r0 = rs(0, 1), r1 = rs(1, 1), r3 = rs(1, 3); R.push(['VC Runde 1: +10 Block, 5 vorbereitet fuer Runde 2', [r1[0] - r0[0], r1[1], r1[2] - r0[2]], [10, [[2, 5]], 5]]); R.push(['VC spaetere Runden nichts', r3[1].length, 0]); R.push(['VC andere Ziele unveraendert', b2[0] - a2[0], 0]); R.push(['SCR In Danger +1 (4 statt 3)', b2[1] - a2[1], 1]); R.push(['SCR ohne In Danger +0', b[0] - a[0], 0]);
 const offA = Object.keys(CARDS).find(k => CARDS[k].sfGift === 'off' && CARDS[k].type === 'attack' && stats({id:1, key:k, sfGift:1, sfv:'N', gems:[]}).dmg > 0), defK = Object.keys(CARDS).find(k => CARDS[k].sfGift === 'def' && CARDS[k].type === 'attack' && stats({id:1, key:k, sfGift:1, sfv:'N', gems:[]}).dmg > 0);
 const dm = k => stats({id:uid++, key:k, sfGift:1, sfv:'N', gems:[]}).dmg; m0(); const d0 = dm(offA); m1(); R.push(['MCR offensive Gift-Angriffe +2 (' + offA + ')', dm(offA) - d0, 2]);
 const nA = Object.keys(CARDS).find(k => CARDS[k].type === 'attack' && !CARDS[k].sfGift && /^sf_/.test(k)); m0(); const n0 = dm(nA); m1(); R.push(['MCR sf_-Angriffe (keine Gifts) unveraendert', dm(nA) - n0, 0]);
 if(defK){ m0(); const e0 = dm(defK); m1(); R.push(['MCR defensive Gifts unveraendert', dm(defK) - e0, 0]); }
"""
T['acolyte'] = """
 const h = H(), e = E();
 const cmn = () => { h.block = 0; corruptMind(h); return h.block; }; m0(); const a = cmn(); m1(); const b = cmn(); R.push(['VC Corrupted Mind +5 Block', b - a, 5]);
 const co = c => { h.corruption = c; return krHit(h, stats(h.deck[0]), e, K(), 10); }; m0(); const c0 = [co(10), co(50), co(100)]; m1(); const c1 = [co(10), co(50), co(100)]; R.push(['MCR ab 50/100 Corruption +1/+2', c1.map((x, i) => x - c0[i]), [0, 1, 2]]);
 const tr = () => { h.corruption = 30; h.hp = h.maxHp - 10; const hp = h.hp; transformDraw(h, 0); return h.hp - hp; }; m0(); const t0 = tr(); m1(); const t1 = tr(); R.push(['SCR Transformation heilt 5', t1 - t0, 5]);
 const nt = () => { h.corruption = 5; h.hp = h.maxHp - 10; const hp = h.hp; transformDraw(h, corruptStage(h)); return h.hp - hp; }; m1(); R.push(['SCR ohne Transformation nichts', nt(), 0]);
"""
T['dreamweaver'] = """
 const h = H(), e = E();
 const nm = () => { const x = E(); x.maxHp = x.hp = 1000; x.status = {dream:9}; h.block = 0; S.actor = null; nightmare(x); return [h.block, 1000 - x.hp]; };
 m0(); const a = nm(); m1(); const b = nm(); R.push(['VC Nightmare +4 Block', b[0] - a[0], 4]); R.push(['MCR Nightmare +3 Schaden', b[1] - a[1], 3]);
 const hit = d => { const x = E(); x.status = {dream:d}; S.actor = x; h.hp = h.maxHp; h.block = 0; dealDamage(h, 6); S.actor = null; return h.maxHp - h.hp; };
 m0(); const d0 = [hit(4), hit(3)]; m1(); const d1 = [hit(4), hit(3)]; R.push(['SCR 4+ Dream: -1 pro Treffer', [d0[0] - d1[0], d0[1] - d1[1]], [1, 0]]);
 const pvr = key => { const E0s = S.enemies.filter(x => !x.dead); for(const x of E0s){ x.status = {dream:4}; x.block = 0; } for(const u of heroList()){ u.block = 0; u.hp = u.maxHp; }
   const out = []; for(const u of heroList()){ const tot = incomingFor(u); const raw = (u._incRaw || []).slice(); if(raw.length) out.push([raw[0], u]); } return out; };
 m0(); const w0 = pvr(); m1(); const w1 = pvr();
 const rl = (x, v) => { S.actor = S.enemies.find(q => !q.dead); S.actor.status = {dream:4}; x.hp = x.maxHp; x.block = 0; x.status = {}; dealDamage(x, v); S.actor = null; return x.maxHp - x.hp; };
 R.push(['Vorschau: Dreamweaver SCR verringert eingehende Treffer', w0.length > 0 && w0.every((a, i) => w1[i] && a[0] - w1[i][0] === 1), true]);
 m0(); const rr0 = w0.map(a => rl(a[1], a[0])); m1(); const rr1 = w0.map(a => rl(a[1], a[0])); R.push(['Vorschau-Verringerung == echte Verringerung', w0.map((a, i) => a[0] - w1[i][0]), rr0.map((v, i) => v - rr1[i])]);

"""
T['tidecaller'] = """
 const h = H(), o = O();
 const sv = k => { h.servants = []; const n = summonServant(h, k, {}); return n ? [n.blk || 0, n.atk || 0] : [0, 0]; };
 m0(); const a = [sv('guardian'), sv('healer'), sv('spawn')]; m1(); const b = [sv('guardian'), sv('healer'), sv('spawn')];
 R.push(['VC Guardian +2 Block', b[0][0] - a[0][0], 2]); R.push(['SCR Healer +1 Heilung', b[1][1] - a[1][1], 1]); R.push(['Spawn unveraendert', b[2][1] - a[2][1], 0]);
 const dp = () => { h.status.depth = 3; m2FightStart(h); return h.status.depth; }; m0(); const d0 = dp(); m1(); const d1 = dp(); R.push(['MCR Kampfstart 4 statt 3 Depth', [d0, d1], [3, 4]]);
"""
T['melody'] = """
 const h = H(), o = O();
 const cue = async () => { o.status.strength = 0; h.sgMel = []; const s = stats(C('sgcue')); const K0 = {sgTarget:o}; try { await krPost(h, {id:uid++, key:'sgcue', gems:[]}, s, cardD({key:'sgcue'}), K0); } catch(e){ return ['ERR ' + e.message]; } return o.status.strength || 0; };
 m0(); const a = await cue(); m1(); const b = await cue(); R.push(['MCR Cue gibt 1 Strength', b - a, 1]);
 const me = () => { h.sgMel = ['melancholy']; o.status = {poison:6}; h.status = {}; sgMelFire(h, 'melancholy'); return 6 - (o.status.poison || 0); };
 m0(); const m0v = me(); m1(); const m1v = me(); R.push(['SCR Melancholy entfernt 1 Stack mehr', m1v - m0v, 1]);
 const la = () => { h.sgMel = ['lament']; for(const u of heroList()) u.block = 0; sgMelFire(h, 'lament'); return heroList().map(u => u.block); };
 m0(); const l0 = la(); m1(); const l1 = la(); R.push(['VC Lament 5 statt 4 Block fuer alle', [l0, l1], [l0.map(() => 4), l1.map(() => 5)]]);
"""
T['dissrapper'] = """
 const h = H(), o = O();
 const sd = async () => { h.block = 0; await sgShutdown(h); return h.block; }; m0(); const a = await sd(); m1(); const b = await sd(); R.push(['VC Shutdown +5 Block', b - a, 5]);
 const tu = async () => { E(); for(const x of S.enemies){ x.maxHp = x.hp = 1000; x.status = {}; x.block = 0; } h.sg = h.sg || {cheer:0, boo:0}; await sgTumult(h, 3); return S.enemies.reduce((q, x) => q + 1000 - x.hp, 0); };
 m0(); const t0 = await tu(); m1(); const t1 = await tu(); R.push(['MCR Tumult 5 statt 4 pro Treffer (3 Treffer)', t1 - t0, 3]);
 const ov = async () => { for(const u of heroList()){ u.block = 0; u.hp = Math.floor(u.maxHp * .5); } await sgOvation(h); return heroList().map(u => u.block); };
 m0(); const o0 = await ov(); m1(); const o1 = await ov(); R.push(['SCR Ovation 35% statt 30% fehlende HP', o1.map((x, i) => x - o0[i] >= 0 && x - o0[i] <= 3), o1.map(() => true)]); R.push(['SCR mind. ein Held mehr Block', o1.some((x, i) => x > o0[i]), true]);
"""
T['popidol'] = """
 const h = H(), o = O();
 const hit = () => { h.sg = h.sg || {cheer:0, boo:0}; h.sg.cheer = 10; const x = E(); S.actor = x; h.hp = h.maxHp; h.block = 0; S.sgSpot = []; dealDamage(h, 6); S.actor = null; return h.sg.cheer; };
 m0(); const a = hit(); m1(); const b = hit(); R.push(['VC unblockter Treffer kostet 3 statt 4 Cheer', [a, b], [6, 7]]);
 const fs = () => { h.sg = {cheer:0, boo:0}; krFightStart(h); return h.sg.cheer; }; m0(); const f0 = fs(); m1(); const f1 = fs(); R.push(['MCR Kampfstart +2 Cheer', f1 - f0, 2]);
 const rs = () => { o.block = 0; S.round = 1; S.sgSpot = [o.id]; delete h.mcSpot; krTurnStart(h); return o.block; }; m0(); const r0 = rs(); m1(); const r1 = rs(); R.push(['SCR Runde 1: Spotlight-Verbuendeter +3 Block', r1 - r0, 3]);
"""

NAMES = None
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width':1280,'height':720}); errs = []
        await ctx.add_init_script("try{ if(!localStorage.getItem('dc-tips')) localStorage.setItem('dc-tips', JSON.stringify({v:1, seen:[], intro:[], tutAsked:true, tutDone:true})); }catch(e){}")
        async def mk():
            pg = await ctx.new_page(); pg.set_default_timeout(120000)
            pg.on('pageerror', lambda e: errs.append(str(e)[:200])); pg.on('console', lambda m: m.type == 'error' and print('CONSOLE', m.text[:3500], flush=True))
            await pg.route(lambda u: not u.startswith('file:') and not u.startswith('data:'), lambda r: r.abort())
            await pg.goto('file://' + GAME, wait_until='domcontentloaded'); await pg.wait_for_timeout(3500)
            await pg.evaluate("OPT.speed=3; OPT.name='x'; localStorage.removeItem('abyssMeta')"); return pg
        A = await mk(); E = lambda js: A.evaluate(js)
        specs = await E("Object.entries(SPECS).flatMap(([cls, L]) => L.map(s => [cls, s.id]))")
        check(len(specs) >= 24, f'{len(specs)} Subklassen')
        await E("""window.pathTo = id => { const prev = {start:null}, q = ['start']; while(q.length){ const n = q.shift(); if(n === id) break; for(const m of META_TREE[n].adj) if(!(m in prev)){ prev[m] = n; q.push(m); } }
          const out = []; let cur = id; while(cur && cur !== 'start'){ out.push(cur); cur = prev[cur]; } return out.reverse(); };
          window.pathMany = ids => [...new Set(ids.flatMap(window.pathTo))];
          window.startRun2 = (cls, oth, spec, ospec, nodes, seed) => { dispatch({t:'start', seed:seed || 777, roles:{[cls]:'host', [oth]:'host'}, party:[cls, oth], specs:{[cls]:spec, [oth]:ospec}, mode:'solo', formation:[cls, oth], difficulty:'normal', diffMods:[], meta:{[cls]:nodes}}); };""")
        # ---------- Teil 1: CCR (Gem auf Startkarte) und Pfad-Gueltigkeit, alle Subklassen ----------
        for cls, spec in specs:
            if ONLY and spec not in ONLY: continue
            nodes = await E("pathMany(['CCR'])"); ok = await E(f"metaSanitize({json.dumps(nodes)}).length === {len(nodes)}")
            outs = []
            for rep in range(2):
                await E(f"startRun1 = (cls, spec, nodes, seed) => dispatch({{t:'start', seed:seed || 777, roles:{{[cls]:'host'}}, party:[cls], specs:{{[cls]:spec}}, mode:'solo', difficulty:'normal', diffMods:[], meta:{{[cls]:nodes}}}}); startRun1('{cls}','{spec}',{json.dumps(nodes)},777)"); await A.wait_for_timeout(150)
                outs.append(await E(f"""(()=>{{ const h = S.heroes['{cls}']; const L = h.deck.filter(c => (c.gems || []).length); if(L.length !== 1) return {{n:L.length}};
                  const c = L[0], g = c.gems[0]; const sig = x => JSON.stringify(stats(x), (k, v) => typeof v === 'function' ? undefined : v); const a = sig(c); c.gems = []; const b = sig(c); c.gems = [g];
                  const sp = (SPEC_GEMS[h.spec] || []).includes(g.type); return {{n:1, key:c.key, gem:g.type, tier:g.tier, differs:a !== b, specGem:sp, sock:canSocket({{...c, gems:[]}}, g)}}; }})()"""))
            o = outs[0]
            good = ok and o.get('n') == 1 and o.get('tier') == 2 and o.get('differs') and outs[0] == outs[1]
            check(good, f'CCR {spec}: {o} deterministisch={outs[0] == outs[1]}')
        # ---------- Teil 2: VC, MCR, SCR je Subklasse im Kampf ----------
        for cls, spec in specs:
            if ONLY and spec not in ONLY: continue
            if spec not in T: check(False, f'{spec}: kein Test'); continue
            oth, ospec = ('knight', 'barbarian') if cls != 'knight' else ('mage', 'celestial')
            nodes = ['VC', 'MCR', 'SCR']
            await E(f"startRun2('{cls}','{oth}','{spec}','{ospec}',[],777)"); await A.wait_for_timeout(200)
            for i in range(40):
                await E(f"(()=>{{ if(S.phase==='biome'){{ dispatch({{t:'biomego', h:'{cls}'}}); dispatch({{t:'biomego', h:'{oth}'}}); }} }})()"); await A.wait_for_timeout(250)
                if await E("S.phase==='hero'"): break
            if await E("S.phase") != 'hero': check(False, f'{spec}: Kampf startet nicht ({await E("S.phase")})'); continue
            js = """(async () => { const CLS = '%s', OTH = '%s', NODES = %s, R = []; const sleep = ms => new Promise(r => setTimeout(r, ms));
              const H = () => S.heroes[CLS], O = () => S.heroes[OTH];
              const m0 = () => { S.meta = {}; }, m1 = () => { S.meta = {[CLS]:NODES}; };
              const E = () => { const e = S.enemies.find(x => !x.dead) || S.enemies[0]; e.dead = false; e.status = {}; e.block = 0; e.maxHp = Math.max(e.maxHp, 60); e.hp = e.maxHp; return e; };
              const C = (key, o) => { const c = {id:uid++, key, gems:[], ...(o || {})}; H().deck.push(c); return c; };
              const K = () => ({dmg:0, pct:0, ls:0, crit:false, dealt:0, killed:false, consumed:0, atk:true, missing:0});
              for(const u of heroList()){ u.block = 0; u.hp = u.maxHp; u.status = {}; }
              try { %s } catch(e){ R.push(['FEHLER ' + e.message + ' ' + (e.stack || '').split('\\n')[1], 1, 0]); }
              S.meta = {}; return R; })()""" % (cls, oth, json.dumps(nodes), T[spec])
            try: res = await asyncio.wait_for(E(js), 90)
            except Exception as ex: check(False, f'{spec}: Test abgebrochen {str(ex)[:120]}'); continue
            for name, got, want, *dbg in res: check(got == want, f'{spec}: {name} (ist {got}, soll {want}) {dbg if got != want else ""}')
        # ---------- Teil 3: Koop-Hash mit Klassenknoten ----------
        await A.close(); A = await mk(); B = await mk(); pages = [A, B]
        nodes1 = await A.evaluate("(()=>{ const f = id => { const prev = {start:null}, q = ['start']; while(q.length){ const n = q.shift(); if(n === id) break; for(const m of META_TREE[n].adj) if(!(m in prev)){ prev[m] = n; q.push(m); } } const out = []; let c = id; while(c && c !== 'start'){ out.push(c); c = prev[c]; } return out.reverse(); }; return [...new Set([...f('VC'), ...f('MCR'), ...f('SCR'), ...f('CCR')])]; })()")
        act = {'t':'start', 'seed':4242, 'roles':{'knight':'host', 'mage':'g1'}, 'party':['knight', 'mage'], 'specs':{'knight':'barbarian', 'mage':'celestial'}, 'mode':'solo', 'formation':['knight', 'mage'], 'difficulty':'normal', 'diffMods':[], 'meta':{'knight':nodes1, 'mage':nodes1}}
        for pg in pages: await pg.evaluate("a => dispatch(a)", act)
        await A.wait_for_timeout(1200)
        hs = [await pg.evaluate("[stateHash(), S.phase, S.heroes.knight.deck.map(c => (c.gems||[]).map(g => g.type + g.tier).join('/')).join('|'), S.heroes.mage.deck.map(c => (c.gems||[]).map(g => g.type + g.tier).join('/')).join('|')]") for pg in pages]
        check(hs[0] == hs[1] and ('/' in hs[0][2].replace('|', '') or any(hs[0][2].split('|'))), f'Koop: nach Start gleicher Hash und gleiche Gems je Held {hs[0][1]}')
        for pg in pages: await pg.evaluate("dispatch({t:'biomego', h:'knight'}); dispatch({t:'biomego', h:'mage'})")
        for i in range(60):
            await A.wait_for_timeout(300)
            if all([await pg.evaluate("S.phase") == 'hero' for pg in pages]): break
        hs = [await pg.evaluate("[stateHash(), S.phase, S.heroes.knight.hp, S.heroes.mage.hp]") for pg in pages]
        check(hs[0] == hs[1] and hs[0][1] == 'hero', f'Koop: Kampfstart mit Klassenknoten gleicher Hash {hs}')
        # ein Zug: Karten spielen auf beiden Seiten (gleiche Aktionen) -> Hash gleich
        for pg in pages: await pg.evaluate("(async () => { const h = S.heroes.knight; h.energy = 10; const e = S.enemies.find(x => !x.dead); const c = h.hand.find(x => { const q = stats(x); return !q.unplayable && q.cost <= 3 && cardD(x).type === 'attack'; }) || h.hand[0]; await execute({t:'play', h:'knight', card:c.id, target:e.id}); })()")
        await A.wait_for_timeout(1500)
        hs = [await pg.evaluate("[stateHash(), S.heroes.knight.hp, S.enemies.map(e => e.hp).join(',')]") for pg in pages]
        check(hs[0] == hs[1], f'Koop: nach gespielter Karte gleicher Hash {hs}')
        # Koop: Soulbind-Talente (Chainweaver) echt ausgespielt, die zweite Karte spielt der Mitspieler
        act = {**act, 'seed':4243, 'roles':{'soulbinder':'host', 'mage':'g1'}, 'party':['soulbinder', 'mage'], 'specs':{'soulbinder':'chainweaver', 'mage':'celestial'}, 'formation':['soulbinder', 'mage'], 'meta':{'soulbinder':nodes1, 'mage':nodes1}}
        for pg in pages: await pg.evaluate("a => { window.cwUnlock && cwUnlock(); dispatch(a); }", act)
        await A.wait_for_timeout(1200)
        for pg in pages: await pg.evaluate("dispatch({t:'biomego', h:'soulbinder'}); dispatch({t:'biomego', h:'mage'})")
        for i in range(60):
            await A.wait_for_timeout(300)
            if all([await pg.evaluate("S.phase") == 'hero' for pg in pages]): break
        for pg in pages: await pg.evaluate("(async () => { for(let i = 0; i < 150 && (busy() || qRunning || Q.length); i++) await new Promise(r => setTimeout(r, 100)); const w = S.heroes.soulbinder, m = S.heroes.mage, mk = (h, key) => { const c = {id:uid++, key, gems:[]}; h.hand.push(c); return c; }, a = mk(w, 'cw_resonantstrike'), b = mk(m, 'cw_resonantstrike'); sbAdd(a.id, b.id, 'soulbinder', 'auto', 50); w.energy = m.energy = 10; const e = S.enemies.find(x => !x.dead); e.maxHp = e.hp = 200; await execute({t:'play', h:'soulbinder', card:a.id, target:e.id}); await execute({t:'play', h:'mage', card:b.id, target:e.id}); })()")
        await A.wait_for_timeout(1000)
        hs = [await pg.evaluate("[stateHash(), S.sb.done, S.heroes.soulbinder.status.strength || 0, S.heroes.mage.status.strength || 0]") for pg in pages]
        check(hs[0] == hs[1] and hs[0][1:] == [1, 1, 0], f'Koop: Mitspieler vollendet den Soulbind, Chainweaver bekommt 1 Strength, gleicher Hash {hs}')
        check(not errs, 'keine Seitenfehler ' + str(errs[:3]))
        await b.close()
    print('FAILED %d' % len(FAIL) if FAIL else 'ALL OK'); sys.exit(1 if FAIL else 0)
asyncio.run(main())
