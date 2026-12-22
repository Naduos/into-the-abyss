"""22.12.: Gems auf Karten, die eine Voraussetzung brauchen (Gold, Spirit, Luck, Depth, Duell, Whisper, Kartenwahl). Ergaenzt gem_audit_t.py.
Je Karte: Aufbau, einmal ohne und einmal mit jedem einsetzbaren Gem spielen, fester Seed, dann ein fester Folgeangriff. Unterschied = Gem wirkt.
Aufruf: GAME_URL=file://... SPECS=thief,druid OUTF=x.json python3 tests/gem_sel_t.py"""
import asyncio, json, sys, os
sys.path[:0] = [os.path.join(os.path.dirname(os.path.abspath(__file__)), 'chain')]
from cwlib import *
from cwj import HELP
G = {'acolyte':('eldritch','eldritchrestraint,ac2_silence,ac2_litany'),'tidecaller':('eldritch','summonspawn,summonhealer,summonguardian,spawnbrood,summonassassin,callspecialists,summonleviathan,summonexploder,broodmother,seacommander,summonsleeper'),
'chainweaver':('soulbinder','cw_pluckthread,cw_tightenbond,cw_threadneedle,cw_perfectunion'),'runebinder':('soulbinder','rb_keensight,rb_deepetch,rb_rewrite,rb_shiftsigil,rb_surgeglyph,rb_scatterglyph,rb_perfectetching,rb_stormofglyphs'),
'druid':('mage','c3_spw_frenzy,c3_spb_bulwark,c3_spr_council'),'gladiator':('knight','gperfectdef,c3_sponsor,c3_thumbs'),'melody':('singer','sgfermata'),'nightfighter':('brawler','sfg_tip,sfg_paidref,sfg_hired,sfg_price,sfg_rain'),
'rift':('ranger','sf_g_soulscribedrune,ra_wormhole'),'thief':('assassin','blackmarket,highroller,kingsvault,th2_allin')}
JS = r"""async ([key, hid]) => {
 const cl = o => JSON.parse(JSON.stringify(o, (k, v) => ['el','node'].includes(k) || typeof v === 'function' || v instanceof Node ? undefined : v)), al = heroList().find(u => u.id !== hid), h = S.heroes[hid], d = CARDS[key], ax = d.ax || {};
 const atk = Object.keys(CARDS).filter(k => CARDS[k].type === 'attack' && CARDS[k].char === hid && !CARDS[k].spec && CARDS[k].dmg).slice(0, 3); if(!atk.length) atk.push('axecleave');
 if(!window.GS0){ GS0 = {}; for(const u of heroList()) GS0[u.id] = cl({m2:u.m2, sg:u.sg}); }
 const setup = () => { _seed = 4711; uid = 700000; S.pendingFx = []; T.clean(); for(const e of S.enemies){ e.dead = false; e.maxHp = 5000; e.hp = 2400; e.block = 0; e.status = {poison:4, burn:4, weak:2, mark:9}; e.c3duel = null; }
  for(const u of heroList()){ u.maxHp = 300; u.hp = 60; u.block = 20; u.gold = 300; u.energy = 10; u.dead = false; u.turnDone = false; u.ended = false; u.status = {depth:20, momentum:5}; u.servants = []; u.hand.length = 0; u.discard = []; u.c3cr = undefined; for(const k of ['m2','sg']) if(GS0[u.id][k]) u[k] = cl(GS0[u.id][k]);
   u.draw = u.deck.concat(u.deck).slice(0, 14).map((c, i) => ({...cl(c), id:900000 + i + 100 * heroList().indexOf(u), gems:[]})); if(u.sg){ u.sg.cheer = 6; } } S.gold = 300; h.thLuck = 4; if(h.m2 && ax.spReq) h.m2.spirit = ax.spReq;
  if(/^c3_thumbs/.test(key)){ const e = S.enemies[0]; e.c3duel = {by:hid, n:5}; e.status.c3duel = 5; e.hp = 200; }
 };
 const snap = () => { const o = {}; for(const u of heroList()){ for(const k of ['hp','block','energy','gold']) o[u.id + '.' + k] = u[k]; o[u.id + '.hand'] = JSON.stringify(u.hand.map(c => { const x = cl(c); delete x.id; if(c.key === key) return key; return x; })); o[u.id + '.pile'] = [u.draw.length, u.discard.length].join(); o[u.id + '.sv'] = JSON.stringify((u.servants || []).map(s => { const x = cl(s); delete x.id; return x; })); for(const k in u.status) o[u.id + '.s.' + k] = JSON.stringify(cl(u.status[k])); }
  S.enemies.forEach((e, i) => { o['e' + i + '.hp'] = e.hp; o['e' + i + '.blk'] = e.block; for(const k in e.status) o['e' + i + '.' + k] = JSON.stringify(cl(e.status[k])); }); if(S.sb) o.sb = JSON.stringify([cl(S.sb.essence), Object.keys(S.sb.edges).length]); return o; };
 const wait = async n => { for(let i = 0; i < n && busy(); i++) await sleep(25); };
 const run = async gems => { setup(); const c = T.put(hid, key, {gems}); const s = stats(c); const x = T.put(hid, atk[0]), y = T.put(hid, atk[1] || atk[0]), z = T.put(al.id, Object.keys(CARDS).find(k => CARDS[k].char === al.id && CARDS[k].type === 'attack' && !CARDS[k].spec && CARDS[k].dmg) || 'axecleave'); let pick;
  if(hid === 'soulbinder' && /^cw_/.test(key)){ T.edge(x, z); if(key === 'cw_threadneedle' && typeof cwPrimeCard === 'function') cwPrimeCard(x.id, false); pick = key === 'cw_perfectunion' ? [y.id, z.id] : [x.id]; }
  if(/^rb_(rewrite|shiftsigil|surgeglyph)/.test(key)){ const e0 = T.put(hid, 'rb_deepetch'); await T.play(hid, e0); if(/shiftsigil/.test(key)){ const w = h.hand.concat(al.hand).find(q => q.id !== c.id && q.imp && q.imp.length) || h.hand.concat(al.hand).find(q => q.id !== c.id && JSON.stringify(q).includes('amp')); if(w){ const o = heroList().find(u => u.hand.includes(w)); o.hand = o.hand.filter(q => q !== w); o.discard.push(w); pick = [w.id, (o === h ? y : z).id]; } } }
  if(/^ac2_(silence|litany)/.test(key)){ x.whisper = 1; const w = Object.keys(CARDS).find(k => CARDS[k].whisper && CARDS[k].spec === 'acolyte'); if(w) T.put(hid, w); }
  if(ax.rfWorm || /soulscribed/.test(key)) pick = [x.id]; const hero = d.allyTarget || d.heroTarget || /Any hero|Other hero/.test(cardDesc(c)); let t = hero ? al.id : undefined; if(!hero && !d.selfOnly) try { if(needsTarget(s) || d.type === 'attack' || /enem/i.test(cardDesc(c))) t = S.enemies[0].id; } catch(e){}
  const why = c30BlockReason(h, s); const a = {t:'play', h:hid, card:c.id, target:t, opt:'off'}; if(pick){ a.pick = a.cwp = pick; S.playPick = pick; } h.energy = Math.min(10, (s.cost || 0) + 1);
  try { await Promise.race([dispatch(a), sleep(4000)]); } catch(e){ return {st:'ERR ' + e.message}; } await wait(80); if(h.hand.some(q => q.id === c.id)) return {st:'nicht gespielt: ' + why}; const o1 = snap(); h.energy = 4; h.dead = false; h.ended = false; h.turnDone = false; if(S.phase === 'hero' && S.enemies.some(e => !e.dead)){ const f = T.put(hid, 'axecleave'); try { await Promise.race([dispatch({t:'play', h:hid, card:f.id, target:S.enemies.find(e => !e.dead).id, opt:'off'}), sleep(3000)]); } catch(e){} await wait(60); } return {st:'', o1, o2:snap()}; };
 const A = await run([]), out = {}; if(A.st) return {key, base:A.st};
 const diff = (p, q) => { const o = {}; for(const k of new Set([...Object.keys(p), ...Object.keys(q)])) if(p[k] !== q[k]) o[k] = [String(p[k]).slice(0, 40), String(q[k]).slice(0, 40)]; return o; };
 const A2 = await run([]); const noise = A2.st ? {} : diff(A.o2, A2.o2);
 for(const gt of Object.keys(GEM_TYPES)){ const gd = GEM_TYPES[gt]; if(gd.spec && gd.spec !== h.spec) continue; const g = {type:gt, tier:Math.max(3, gd.minTier || 1), id:77}; setup(); let no; try { if(gt === 'poison') out._sock = canSocket({id:5, key, gems:[]}, g) || 'ok'; no = canSocket({id:5, key, gems:[]}, g); } catch(e){ no = 'EXC'; } if(no) continue;
  const B = await run([g]); if(B.st){ out[gt] = B.st; continue; } const D = {...diff(A.o1, B.o1), ...diff(A.o2, B.o2)}; for(const k in noise) delete D[k]; const kk = Object.keys(D); out[gt] = kk.length ? kk.slice(0, 3).map(k => k + ' ' + D[k].join('>')) : 'KEINE'; }
 return {key, base:'ok', noise:Object.keys(noise), txt:(cardDesc({id:5, key, gems:[]}) || '').replace(/<[^>]+>/g, '').slice(0, 160), out}; }"""
async def main():
    res = []
    async with async_playwright() as p:
        for sp in os.environ['SPECS'].split(','):
            ch, ks = G[sp]; ks = [k for k in ks.split(',') if not os.environ.get('KEYS') or k in os.environ['KEYS'].split(',')]; party = (ch,) + tuple(x for x in ('knight', 'mage', 'ranger') if x != ch)[:2]; b = None
            for k in ks:
                for tr in (0, 1):
                    if b is None: b, pg, errs = await boot(p, party, 21, extra={ch: sp}); await pg.evaluate(HELP)
                    try: r = await asyncio.wait_for(pg.evaluate(JS, [k, ch]), 240)
                    except Exception as e: r = {'key': k, 'base': 'TIMEOUT ' + str(e)[:120]}
                    if r['base'] == 'ok': break
                    await b.close(); b = None
                res.append(r); json.dump(res, open(os.environ['OUTF'], 'w'))
                no = [g for g, v in (r.get('out') or {}).items() if v == 'KEINE' or (isinstance(v, str) and g != '_sock')]; print(sp, k, r['base'], (r.get('out') or {}).get('_sock'), len(r.get('out') or {}), 'ohne Wirkung:', no, 'rauschen', r.get('noise'), flush=True)
            if b: await b.close()
asyncio.run(main())
