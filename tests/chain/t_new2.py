"""Chainweaver 15.12.: geaenderte Karten (Texte), Woven Retort (+Treffer), Barbed Knot Abschluss, Soul Retribution ohne Maximum, rng in Vorschau, Echo-Kopie, Achievements, gruene Zahlen.
Ausgabe /tmp/chainweaver/new2.json."""
import asyncio, json, sys
from cwlib import *
from cwj import HELP
CH = ['cw_boundblow','cw_lifeweave','cw_soothingweb','cw_wovenretort','cw_steadyweave','cw_networkpulse','cw_soulspear','cw_soulretribution','cw_threadstorm','cw_bastionofthreads','cw_heartofnetwork','cw_livingweave','cw_aegisofthebound','cw_crossstitch','cw_balancedweave','cw_barbedknot','cw_loomofsouls']
J_TXT = r"""(ks) => { const o = {}; for(const k of ks){ o[k] = []; for(const v of [{}, {upgraded:true}, {foil:true}, {foil:true, upgraded:true}]){ const c = {...newCard(k), ...v, gems:[]}; const s = stats(c); o[k].push(s.cost + 'E | ' + cardDesc(c).replace(/<br>/g, ' / ').replace(/<[^>]+>/g, '')); } } return o; }"""
J_RNG = r"""() => { const _r = rng; let n = 0; rng = function(){ n++; return _r.apply(this, arguments); };
  try { T.clean(); const sb = S.heroes.soulbinder; for(const h of heroList()) h.hand.length = 0; for(const hid of ['knight','mage','ranger']) T.put(hid, 'smite');
    for(const k of ['cw_crossstitch','cw_balancedweave','cw_barbedknot','cw_loomofsouls']){ const c = {...newCard(k)}; sb.hand.push(c); cardDesc(c); stats(c); }
    const n1 = n; let sim = 'nosim'; if(typeof simulatePlay === 'function'){ try { for(const c of sb.hand.slice()) simulatePlay(sb, c, S.enemies[1]); sim = 'ok'; } catch(e){ sim = 'err ' + e; } }
    return {afterText:n1, afterSim:n, sim, preview:typeof PREVIEW + ':' + PREVIEW}; } finally { rng = _r; } }"""
J_RETORT = r"""async () => { const res = []; for(const nres of [0, 1, 2, 3]){ T.clean(); for(const h of heroList()){ h.hand.length = 0; h.energy = 10; } for(const e of S.enemies){ e.hp = e.maxHp; e.block = 0; }
  const c = T.put('soulbinder', 'cw_wovenretort'); const others = [T.put('knight', 'smite'), T.put('mage', 'embershot'), T.put('ranger', 'de_steadyshot')]; const par = T.put('knight', 'shieldfaith');
  for(let i = 0; i < nres; i++){ const e = T.edge(others[i], par); e.state = 'primed'; e.res = [others[i].id]; }
  S.active = 'soulbinder'; const s = stats(c), txt = cardDesc(c).replace(/<br>/g, ' / ').replace(/<[^>]+>/g, ''); const E = S.enemies[1], hp0 = E.hp;
  await T.play('soulbinder', c, E.id); res.push({nres, hits:s.hits, dmg:s.dmg, txt, dealt:hp0 - E.hp, expect:s.dmg * (s.hits || 1)}); } return res; }"""
J_BARB = r"""async () => { const res = []; for(const [l, v] of [['N', {}], ['U', {upgraded:true}], ['F', {foil:true}], ['FU', {foil:true, upgraded:true}]]){ T.clean(); for(const h of heroList()){ h.hand.length = 0; h.energy = 10; } for(const e of S.enemies){ e.hp = e.maxHp; e.block = 0; }
  const A = T.put('knight', 'shieldfaith'), B = T.put('mage', 'efrostarmor'); const bk = {...newCard('cw_barbedknot'), ...v}; S.heroes.soulbinder.hand.push(bk); S.active = 'soulbinder';
  await T.play('soulbinder', bk, undefined); const e1 = Object.values(S.sb.edges).find(e => e.burst); if(!e1){ res.push({l, fail:'noedge'}); continue; }
  const ids = [e1.a, e1.b]; const ess0 = cwEssence(S.heroes.soulbinder), done0 = S.sb.done;
  const pc = id => { const lc = cwSbLoc(id); return {h:lc.h, c:lc.h.hand.find(x => x.id === id)}; };
  const front = alive()[0], f0 = front.hp; const p1 = pc(ids[0]), p2 = pc(ids[1]);
  p1.h.energy = 10; await T.play(p1.h.id, p1.c, undefined); const mid = S.sb.edges[e1.id].state, fMid = front.hp;
  p2.h.energy = 10; await T.play(p2.h.id, p2.c, undefined);
  res.push({l, burst:e1.burst, mid, state:S.sb.edges[e1.id].state, done:S.sb.done - done0, ess:cwEssence(S.heroes.soulbinder) - ess0, burstDealt:f0 - front.hp, midDealt:f0 - fMid, cards:[p1.c.key, p2.c.key]}); } return res; }"""
J_BARBBRK = r"""async () => { T.clean(); for(const h of heroList()){ h.hand.length = 0; h.energy = 10; } for(const e of S.enemies){ e.hp = e.maxHp; e.block = 0; }
  const A = T.put('knight', 'shieldfaith'), B = T.put('mage', 'efrostarmor'); const bk = T.put('soulbinder', 'cw_barbedknot'); S.active = 'soulbinder'; await T.play('soulbinder', bk, undefined);
  const e1 = Object.values(S.sb.edges).find(e => e.burst); const f0 = alive()[0].hp; sbBreak(e1.a); const st = S.sb.edges[e1.id].state;
  const x = T.put('knight', 'shieldfaith'); await T.play('knight', x, 'knight'); return {st, dealt:f0 - alive()[0].hp}; }"""
J_RETRI = r"""async () => { T.clean(); S.enemies.splice(0, 1); const sb = S.heroes.soulbinder; for(const h of heroList()){ h.hand.length = 0; h.energy = 10; h.hp = 5; } for(const e of S.enemies){ e.hp = e.maxHp; e.block = 0; }
  const c = T.put('soulbinder', 'cw_soulretribution'); S.active = 'soulbinder'; await T.play('soulbinder', c, undefined);
  const o = {st0:sb.status.cwRetri}; const E3 = () => S.enemies.reduce((a, e) => a + e.hp, 0), hp0 = E3();
  const m = T.put('soulbinder', 'cw_mendingthread'); await T.play('soulbinder', m, 'knight'); o.heal1 = hp0 - E3(); o.mendStat = stats(m).heal;
  for(let i = 0; i < 6; i++){ const x = T.put('soulbinder', 'cw_mendingthread'); S.heroes.knight.hp = 3; await T.play('soulbinder', x, 'knight'); }
  o.after7 = hp0 - E3(); o.status = sb.status.cwRetri; o.busy = !!window.__cwRtBusy;
  /* Vampire-Gem + Retribution: keine Endlosschleife */
  const v = T.put('soulbinder', 'cw_tetherlash', {gems:[{type:'vampire', tier:3, id:1}]}); S.heroes.soulbinder.hp = 3; const hv0 = E3(); await T.play('soulbinder', v, S.enemies[0].id); o.vamp = hv0 - E3(); return o; }"""
async def main():
    out = {}
    async with async_playwright() as p:
        b, pg, errs = await boot(p)
        await pg.evaluate("window.T = undefined"); await pg.add_script_tag(content=HELP)
        out['txt'] = await pg.evaluate(J_TXT, CH)
        out['rngPreview'] = await pg.evaluate(J_RNG)
        out['retort'] = await pg.evaluate(J_RETORT)
        out['barbed'] = await pg.evaluate(J_BARB)
        out['barbBroken'] = await pg.evaluate(J_BARBBRK)
        out['retri'] = await pg.evaluate(J_RETRI)
        out['errs'] = errs[:8]
        json.dump(out, open('/tmp/chainweaver/new2.json', 'w'), indent=1)
        await b.close()
asyncio.run(main())
