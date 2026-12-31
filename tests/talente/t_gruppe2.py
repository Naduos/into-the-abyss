"""Klassentalente VC/MCR/SCR echt ausspielen: Plaguedoctor, Deadeye, Stormweaver, Rift Architect, Knockout, Drunk Master, Street Fighter, Runebinder."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from tlib import *
import json

# gemeinsame Helfer im Testrumpf
PRE = r"""
const txt = c => { const e = makeCard(c, null, {}); return (e.el || e).textContent.replace(/\s+/g, ' ').trim(); };
const reset = () => { for(const u of [h, o]){ u.status = {}; u.block = 0; u.hp = Math.max(1, Math.floor(u.maxHp / 2)); u.hand = []; u.deCovBy = {}; } S.rbImp = {}; };
const ATK = Object.keys(CARDS).find(k => CARDS[k].char === o.id && CARDS[k].type === 'attack' && CARDS[k].dmg >= 6 && !CARDS[k].aoe && !CARDS[k].spec) || Object.keys(CARDS).find(k => CARDS[k].char === o.id && CARDS[k].type === 'attack' && CARDS[k].dmg >= 6 && !CARDS[k].aoe);
const BLK = Object.keys(CARDS).find(k => CARDS[k].char === o.id && CARDS[k].type === 'block' && CARDS[k].block >= 4);
const weiter = async () => { for(const u of [h, o]){ u.hp = u.maxHp; u.block = 999; } await ende(); };
const eins = (hp = 3000) => { const E = gegner(hp); E.slice(1).forEach(e => { e.dead = true; e.hp = 0; }); return E[0]; };
const summe = f => S.enemies.reduce((a, e) => a + (e.dead ? 0 : f(e)), 0);
"""
def P(js): return PRE + js

async def sweep(t, spec, node, name, js):
    """js liefert {fall: wert}; gibt beide Werte aus, Auswertung von Hand"""
    if ONLY and spec not in ONLY: return
    a = await t.mess(spec, [], P(js)); b = await t.mess(spec, [node], P(js))
    print(f'--- {spec} {node} {name} (ohne -> mit)')
    for k in a: print(f'{"=     " if a[k] == b.get(k) else "DIFF  "}{k}: {json.dumps(a[k])} -> {json.dumps(b.get(k))}')

async def plague(t):
    s = 'deathbringer'
    tick = "reset(); gegner(3000); for(const u of [h, o]){ u.hp = 40; u.block = 999; u.status.poison = POI; } const a = h.hp, b = o.hp; await ende(); return [a - h.hp, b - o.hp];"
    for p in (1, 2, 6, 7):
        await sweep(t, s, 'VC', f'Gift-Tick Poison {p}', "const r = {}; " + "r.tick = await (async () => {" + tick.replace('POI', str(p)) + "})(); return r;")
        await sweep(t, s, 'SCR', f'Gift-Tick Poison {p}', "const r = {}; " + "r.tick = await (async () => {" + tick.replace('POI', str(p)) + "})(); return r;")
    await sweep(t, s, 'MCR', 'alle Karten mit Poison/Virulence: [Poison auf Gegnern, Virulence, Gift auf sich]', r"""
const r = {}; const K = Object.keys(CARDS).filter(k => CARDS[k].spec === 'deathbringer');
for(const k of K){ try { reset(); const E = gegner(5000); const c = karte(h, k); const tx = txt(c); if(!/Poison|Virulence/.test(tx)) continue;
  E[0].status.poison = 10; const p0 = summe(e => e.status.poison || 0), v0 = summe(e => e.status.dbVir || 0); h.block = 0;
  await spiel(h, c, /block/.test(cardD(c).type) && !cardD(c).selfOnly ? o : E[0]);
  r[k] = [summe(e => e.status.poison || 0) - p0, summe(e => e.status.dbVir || 0) - v0, h.status.poison || 0];
} catch(x){ r[k] = 'ERR ' + x.message.slice(0, 60); } }
return r;""")
    await sweep(t, s, 'MCR', 'Kartentext', r"""reset(); gegner(); const r = {}; for(const k of ['taintneedle','toxicmist','db2_incubate','db2_plaguebite','toxiccut','spreadinfect','venomlord','plagueengine','bloodcatalyst','db2_feverpitch','db2_herald','db3_taintedge','db2_fleaswarm']) r[k] = txt(karte(h, k)); return r;""")
    await sweep(t, s, 'MCR', 'Folgewirkungen (Power/Folgeangriff)', r"""
const r = {};
reset(); let E = gegner(5000); await spiel(h, karte(h, 'venomlord'), h); await spiel(h, karte(h, 'stab'), E[0]); r.venomlord_stab = E[0].status.poison || 0;
reset(); E = gegner(5000); await spiel(h, karte(h, 'bloodcatalyst'), h); h.status.poison = 0; await spiel(h, karte(h, 'stab'), E[0]); r.catalyst_stab = E[0].status.poison || 0;
reset(); E = gegner(5000); E[0].status.poison = 1; await spiel(h, karte(h, 'toxiccut'), E[0]); r.toxiccut_bedingt = E[0].status.poison || 0;
return r;""")

async def deadeye(t):
    s = 'deadeye'
    await sweep(t, s, 'VC', 'alle Karten mit Cover: [Cover h, Cover o]', r"""
const r = {}; const K = Object.keys(CARDS).filter(k => CARDS[k].spec === 'deadeye');
for(const k of K){ try { reset(); const E = gegner(5000); const c = karte(h, k); const tx = txt(c); if(!/Cover/.test(tx)) continue;
  h.status.momentum = 3; E[0].status.mark = 25; const d = cardD(c);
  await spiel(h, c, d.type === 'attack' ? E[0] : o); r[k] = [h.status.deCover || 0, o.status.deCover || 0];
  if(k === 'de_firingline'){ h.status.deCover = 0; o.status.deCover = 0; await ende(); r[k + '_naechsteRunde'] = [h.status.deCover || 0, o.status.deCover || 0]; delete h.status.deFiring; }
} catch(x){ r[k] = 'ERR ' + x.message.slice(0, 60); } }
return r;""")
    await sweep(t, s, 'VC', 'Kartentext', r"""reset(); gegner(); h.status.momentum = 3; const r = {}; for(const k of ['de_overwatch','de_sentry','de_watchtower','de_firedisc','de_glancing','de_firingline','de_nomansland','sf_g_defprecision']) r[k] = txt(karte(h, k)); return r;""")
    await sweep(t, s, 'MCR', 'Schaden auf 1000 HP je Quelle und Marks', r"""
const r = {};
for(const m of [20, 30, 35, 40, 60]){
  reset(); let e = eins(); e.status.mark = m; await spiel(h, karte(h, 'de_deadlyprec'), e); r['eigener Angriff M' + m] = 3000 - e.hp;
  reset(); e = eins(); e.status.mark = m; await spiel(o, karte(o, ATK), e); r['Mitspieler strike M' + m] = 3000 - e.hp;
}
reset(); let e = eins(); e.status.mark = 40; await spiel(h, karte(h, 'de_bellwire'), e); const h0 = e.hp; e.intent = e.intent; await ende(); r['Falle bellwire M40'] = h0 - e.hp;
return r;""")
    await sweep(t, s, 'MCR', 'Cover-Schuss und Detonate M40', r"""
const r = {};
reset(); let e = eins(); e.status.mark = 40; o.status.deCover = 10; h.status.deCover = 10; h.deCovBy = {[h.id]:10}; o.deCovBy = {[h.id]:10}; const a = e.hp; h.block = 999; o.block = 999; await ende(); r['Cover-Schuss Zugende'] = a - e.hp;
const det = Object.keys(CARDS).find(k => CARDS[k].char === CARDS.de_tagshot.char && CARDS[k].spec === 'deadeye' && (CARDS[k].detonate || CARDS[k].detonateAll));
if(det){ reset(); e = eins(); e.status.mark = 40; await spiel(h, karte(h, det), e); r['Detonate ' + det] = 3000 - e.hp; }
return r;""")
    await sweep(t, s, 'SCR', 'eingehender Schaden: Gegner mit M9/10/25', r"""
const r = {};
for(const m of [9, 10, 25]) for(const n of [1, 3]){ reset(); const E = eins(); E.status.mark = m; for(const u of [h, o]){ u.hp = u.maxHp; u.block = 0; } E.intent = {type:'attack', t:'attack', v:10, n:10, dmg:10, hits:n, target:h.id, targets:[h.id]};
  const it = JSON.stringify(E.intent); const a = h.hp + o.hp; await ende(); r[`M${m} intent${n}`] = [a - h.hp - o.hp]; }
return r;""")

async def storm(t):
    s = 'stormweaver'
    for node, nm in (('VC', 'Block je Spark Arrow'), ('MCR', 'Schaden und Cloud'), ('SCR', 'jede 3. Karte')):
        await sweep(t, s, node, nm, r"""
const r = {};
let e; const st = () => ({blk:h.block, oblk:o.block, cloud:h.status.swCloud || 0, dmg:3000 - e.hp});
reset(); e = eins(); o.hp = 5; await spiel(h, karte(h, 'sparkarrow'), e); r['1 Spark'] = st();
await spiel(h, karte(h, 'sparkarrow'), e); r['2 Sparks'] = st();
await weiter(); reset(); e = eins(); o.hp = 5; for(let i = 1; i <= 7; i++){ await spiel(h, karte(h, 'ar_crouch'), h); r['crouch ' + i] = [h.block, o.block]; }
await weiter(); reset(); e = eins(); o.hp = 5; for(const k of ['ar_crouch','sparkarrow','ar_crouch','sparkarrow','ar_crouch']) await spiel(h, karte(h, k), k === 'sparkarrow' ? e : h); r['gemischt c,s,c,s,c'] = st();
await weiter(); reset(); e = eins(); o.hp = 5; karte(h, 'sparkarrow'); karte(h, 'sparkarrow'); await spiel(h, karte(h, 'sw_arcflood'), h); r['Arc Flood mit 2 Sparks'] = st(); r.o_tot = !!o.dead;
reset(); e = eins(); r.text = txt(karte(h, 'sparkarrow'));
return r;""")

async def rift(t):
    s = 'rift'
    atk = r"""
const r = {}; const K = Object.keys(CARDS).filter(k => CARDS[k].spec === 'rift' && CARDS[k].type === 'attack').concat('ar_loosearrow');
for(const k of K){ try { reset(); const E = gegner(5000); const c = karte(h, k, {rune:{type:'RUNE'}}); h.status.momentum = 0; const a = summe(e => e.hp);
  await spiel(h, c, E[0]); r[k] = a - summe(e => e.hp); } catch(x){ r[k] = 'ERR ' + x.message.slice(0, 60); } }
reset(); let E = gegner(5000); let a = summe(e => e.hp); await spiel(h, karte(h, 'ra_riftshot'), E[0]); r['ohne Rune riftshot'] = a - summe(e => e.hp);
return r;"""
    blk = r"""
const r = {}; const K = Object.keys(CARDS).filter(k => CARDS[k].spec === 'rift' && CARDS[k].type === 'block').concat('ar_crouch');
for(const k of K){ try { reset(); gegner(5000); const c = karte(h, k, {rune:{type:'RUNE'}}); await spiel(h, c, o); r[k] = [h.block, o.block, o.hp]; } catch(x){ r[k] = 'ERR ' + x.message.slice(0, 60); } }
reset(); await spiel(h, karte(h, 'ar_crouch'), h); r['ohne Rune crouch'] = h.block;
return r;"""
    await sweep(t, s, 'MCR', 'alle Angriffe mit Rune of Focus', atk.replace('RUNE', 'rn_focus'))
    await sweep(t, s, 'VC', 'alle Block-Karten mit Rune of Focus', blk.replace('RUNE', 'rn_focus'))
    await sweep(t, s, 'MCR', 'Kartentext', r"""reset(); gegner(); const r = {}; for(const k of ['ra_riftshot','ra_shardvolley','ra_runeheart','ra_crystalward','ra_crystalbastion','ar_crouch']) r[k] = txt(karte(h, k, {rune:{type:'rn_focus'}})); return r;""")
    await sweep(t, s, 'VC', 'Kartentext', r"""reset(); gegner(); const r = {}; for(const k of ['ra_crystalward','ra_crystalbastion','ar_crouch']) r[k] = txt(karte(h, k, {rune:{type:'rn_focus'}})); return r;""")
    await sweep(t, s, 'SCR', 'Rune Forge heilt', r"""
const r = {}; reset(); gegner(); for(const u of [h, o]) u.hp = 10; const c = karte(h, 'ra_runeforge');
h.energy = 10; const p = execute({t:'play', h:h.id, card:c.id});
let weg = 0; for(let i = 0; i < 60; i++){ await new Promise(q => setTimeout(q, 100)); if(!h.hand.some(x => x.id === c.id)) { weg = 1; break; }
  const b = [...document.querySelectorAll('.rf-card, .rf-pick, .rfo .card, [data-rf]')].find(x => x.offsetParent); if(b) b.click(); }
r.nach_Start = [h.hp - 10, o.hp - 10, weg, S.pending ? Object.keys(S.pending) : null];
await Promise.race([p, new Promise(q => setTimeout(q, 3000))]); await ruhig(3000); r.ende = [h.hp - 10, o.hp - 10, h.hand.some(x => x.id === c.id)];
return r;""")

async def knockout(t):
    s = 'knockout'
    js = r"""
const r = {}; const pc = punchCardOf(h); r.text = txt(pc); r.stats = [stats(pc).punchDmg, stats(pc).punchBoth || 0];
reset(); let e = eins(); h.hp = 10; h.block = 0; o.block = 0; h.status.fury = 10; const a = h.hp; S.actor = null; e.intent = {type:'block', v:0};
h.block = 999; o.block = 0; const o0 = o.block; let ob = 0; const iv = setInterval(() => { ob = Math.max(ob, o.block); }, 10);
await ende(); clearInterval(iv); r.punch = {dmg:3000 - e.hp, heal:h.hp - a, fury:h.status.fury || 0, oBlockMax:ob, hBlockEnde:h.block};
reset(); e = eins(); h.hp = 10; h.status.fury = 5; h.block = 999; ob = 0; const iv2 = setInterval(() => { ob = Math.max(ob, o.block); }, 10); await ende(); clearInterval(iv2); r.ohnePunch = {dmg:3000 - e.hp, heal:h.hp - 10, oBlockMax:ob};
return r;"""
    for n in ('VC', 'MCR', 'SCR'): await sweep(t, s, n, 'Counter Punch', js)

async def drunk(t):
    s = 'drunkmaster'
    for n in ('VC', 'SCR'):
        await sweep(t, s, n, 'jeder 5. Treffer', r"""
const r = {}; reset(); let e = eins(30000); o.hp = 3; h.hp = 30; let hits = 0;
for(let i = 1; i <= 8; i++){ const c = karte(h, 'drunkenfist'); const st = stats(c), a = e.hp; await spiel(h, c, e); hits += st.hits; r[`Karte ${i} (hits ${st.hits}/${st.hitsMin}-${st.hitsMax})`] = [h.block, o.block, a - e.hp]; }
await weiter(); reset(); e = eins(30000); o.hp = 3; const c = karte(h, 'drunkenfist'); await spiel(h, c, e); r['neue Runde 1 Karte'] = [h.block, o.block];
return r;""")
    await sweep(t, s, 'MCR', 'bereits getroffene Gegner', r"""
const r = {}; reset(); let e = eins();
for(const i of [1, 2, 3]){ const c = karte(h, 'dmx_jab'); const a = e.hp; await spiel(h, c, e); r['jab ' + i] = a - e.hp; }
await weiter(); reset(); e = eins(); let a = e.hp; await spiel(h, karte(h, 'drunkenfist'), e); r['neue Runde drunkenfist'] = [a - e.hp, stats(karte(h, 'drunkenfist')).hits];
await weiter(); reset(); e = eins(); await spiel(o, karte(o, ATK), e); a = e.hp; await spiel(h, karte(h, 'dmx_jab'), e); r['nach Treffer durch Mitspieler'] = a - e.hp;
await weiter(); reset(); const E = gegner(3000); a = summe(x => x.hp); const c = karte(h, 'bottlesmash'); await spiel(h, c, E[0]); r.bottlesmash1 = a - summe(x => x.hp);
return r;""")

async def drunk2(t):
    await sweep(t, 'drunkmaster', 'MCR', 'alle Angriffe auf bereits getroffenen Gegner [Schaden, Treffer]', r"""
const r = {}; for(const k of Object.keys(CARDS).filter(k => CARDS[k].spec === 'drunkmaster' && CARDS[k].type === 'attack')){ try { reset(); const e = eins(30000); await spiel(h, karte(h, 'dmx_jab'), e); const c = karte(h, k); const a = e.hp; await spiel(h, c, e); r[k] = [a - e.hp, stats(karte(h, k)).hits]; } catch(x){ r[k] = 'ERR ' + x.message.slice(0, 60); } }
return r;""")

async def street(t):
    s = 'nightfighter'
    cash = r"""
const r = {};
for(const n of [1, 3, 5, 8, 10]){ reset(); const e = eins(); e.status.owed = n; const a = e.hp; await spiel(o, karte(o, ATK), e); r['cash ' + n] = [h.block, o.block, h.status.paybackNext || 0, a - e.hp]; }
"""
    await sweep(t, s, 'VC', 'Payback-Block', cash + r"""
reset(); let e = eins(); await spiel(h, karte(h, 'sf_gift_sn_off'), e); r['Unpaid Tab +2 Payback'] = [h.block, h.status.payback || 0];
reset(); e = eins(); e.status.owed = 3; await spiel(o, karte(o, ATK), e); e.status.owed = 3; await spiel(o, karte(o, ATK), e); r['2x cash 3'] = [h.block, o.block];
return r;""")
    await sweep(t, s, 'SCR', 'Cash-in 60 Prozent', cash + r"""
reset(); let e = eins(); e.status.owed = 10; await spiel(h, karte(h, 'lastwarning'), e); r['eigener Finisher cash 10'] = [h.block, o.block];
return r;""")
    await sweep(t, s, 'MCR', 'Finisher +4', r"""
const r = {}; const K = Object.keys(CARDS).filter(k => CARDS[k].spec === 'nightfighter' && CARDS[k].type === 'attack');
for(const k of K){ try { for(const pb of [0, 3]){ reset(); const E = gegner(5000); const c = karte(h, k); h.status.payback = pb; const tx = txt(c); if(!/Spend all Payback|finish/i.test(tx)) continue; const a = summe(e => e.hp);
  await spiel(h, c, E[0]); r[k + ' payback ' + pb] = a - summe(e => e.hp); } } catch(x){ r[k] = 'ERR ' + x.message.slice(0, 60); } }
reset(); const E = gegner(); h.status.payback = 3; r.text_lastwarning = txt(karte(h, 'lastwarning'));
return r;""")

async def rune(t):
    s = 'runebinder'
    for node, typ in (('VC', 'fortify'), ('MCR', 'edge'), ('SCR', 'mending')):
        await sweep(t, s, node, f'Imprint {typ}', r"""
const r = {}; const TYP = 'T'; r.blk_atk = [BLK || null, ATK];
const HB = () => { reset(); const L = [karte(o, ATK), karte(o, BLK || 'sb_spiritveil'), karte(h, 'sb_soullash'), karte(h, 'sb_spiritveil'), karte(h, 'sb_spiritmend')]; h.draw = []; o.draw = []; return L; };
const werte = () => { const v = []; for(const u of [h, o]) for(const q of u.hand){ const m = S.rbImp[q.id]; if(m && m.amp && m.amp.t === TYP) v.push(m.amp.v + ':' + q.key); } return v.join(' '); };
for(const k of Object.keys(CARDS).filter(k => CARDS[k].spec === 'runebinder')){ try { HB(); const E = gegner(5000); const c = karte(h, k); const d = cardD(c); if(!/Imprint|Edge|Fortify|Mend/.test(txt(c))) continue;
  await spiel(h, c, d.type === 'attack' ? E[0] : o); if(werte()) r[k] = werte(); } catch(x){ r[k] = 'ERR ' + x.message.slice(0, 40); } }
// Wirkung: Imprint anbringen (echte Glyphe), dann die gepraegte Karte wirklich ausspielen
const glyph = Object.keys(r).find(k => CARDS[k] && !String(r[k]).startsWith('ERR') && CARDS[k].type !== 'attack' && CARDS[k].spec === 'runebinder');
r.glyph = glyph || null;
if(glyph){ const L = HB(); const E = gegner(5000); await spiel(h, karte(h, glyph), o);
  const ziel = L.find(q => S.rbImp[q.id] && S.rbImp[q.id].amp && S.rbImp[q.id].amp.t === TYP);
  if(ziel){ const u = o.hand.includes(ziel) ? o : h, d = cardD(ziel); h.block = 0; o.block = 0; h.hp = o.hp = 5; const v = {imp:S.rbImp[ziel.id].amp.v, karte:ziel.key, text:txt(ziel)}; const hp0 = E[0].hp;
    await spiel(u, ziel, d.type === 'attack' ? E[0] : u); v.dmg = hp0 - E[0].hp; v.blk = [h.block, o.block]; v.hp = [h.hp, o.hp]; r.wirkung = v; }
  // zweite, staerkere Glyphe auf dieselbe Karte (Auffrischen)
  const L2 = HB(); gegner(5000); for(const g of [glyph, 'rb_masterpiece', glyph, 'rb_doubledglyph']){ await spiel(h, karte(h, g), o); r['nacheinander ' + g] = (r['nacheinander ' + g] ? r['nacheinander ' + g] + ' // ' : '') + werte(); }
}
reset(); h.hand = []; o.hand = []; h.draw = [karte(h, 'sb_soullash'), karte(h, 'sb_soullash')]; o.draw = [karte(o, ATK), karte(o, ATK), karte(o, ATK)]; h.hand = []; o.hand = []; S.rbImp = {}; await weiter(); r.passiv_neue_runde = [h, o].flatMap(u => u.hand.map(q => S.rbImp[q.id] && S.rbImp[q.id].amp ? S.rbImp[q.id].amp.t + S.rbImp[q.id].amp.v : null)).filter(Boolean);
return r;""".replace("'T'", f"'{typ}'"))

async def rune2(t):
    await sweep(t, 'runebinder', 'MCR', 'Auffrischen/Verschieben von Edge', r"""
const r = {}; const w = () => o.hand.concat(h.hand).map(q => { const m = S.rbImp[q.id]; return m && m.amp ? m.amp.t + m.amp.v : null; }).filter(Boolean).join(' ');
const P1 = async k => { try { await spiel(h, karte(h, k), o); r.log.push(k + ' -> ' + w()); } catch(x){ r.log.push(k + ' ERR ' + x.message.slice(0, 40)); } };
const lauf = async (name, seq) => { reset(); gegner(5000); h.draw = []; o.draw = []; karte(o, ATK); r.log = []; for(const k of seq){ if(k === '+'){ karte(o, ATK); h.hand = []; continue; } await P1(k); } r[name] = r.log; };
await lauf('schwach dann stark', ['rb_deepetch', 'rb_masterpiece']);
await lauf('spiegeln', ['rb_whettingglyph', '+', 'rb_mirrorglyph']);
await lauf('verschieben 3x', ['rb_whettingglyph', '+', 'rb_shiftsigil', 'rb_shiftsigil', 'rb_shiftsigil']);
await lauf('spreading', ['rb_whettingglyph', '+', 'rb_runicconvergence', 'rb_whettingglyph']);
delete r.log; r.text_glyphe = txt(karte(h, 'rb_whettingglyph'));
return r;""")
    for node, k in (('VC', 'rb_shieldsigil'), ('SCR', 'rb_mendingglyph')):
        await sweep(t, 'runebinder', node, 'Glyphen-Kartentext', f"reset(); gegner(); const r = {{}}; r.text = txt(karte(h, '{k}')); return r;")

lauf([plague, deadeye, storm, rift, knockout, drunk, drunk2, street, rune, rune2])
