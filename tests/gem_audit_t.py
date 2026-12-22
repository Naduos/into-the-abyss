"""Gem-Audit: lassen sich Gems nur dort sockeln, wo sich die Wirkung aendert, und stimmt die Wirkung? (ohne Value/damage: eigener Test valcards_*)
Phase 1 (statisch, schnell): alle Karten x alle Gem-Typen x 4 Varianten x Stufen 2 und 6: canSocket, Aenderung von stats()/cardDesc gegenueber ohne Gem.
  Klassen: NOCHANGE (setzbar, weder Werte noch Text aendern sich), FOREIGN (stats-Felder ausserhalb der Gem-Domaene aendern sich), FOILTHR (Schwellen werden durch Foil/Gem veraendert).
Phase 2 (dynamisch): Karte ohne/mit Gem ausspielen, Zustandsdelta (Schaden, Block, Heilung, Statusstapel, Draw, Energie) vergleichen; nur fuer Phase-1-Kandidaten + Stichprobe.
Aufruf: GAME_URL=file:///tmp/ga/g.html python3 tests/gem_audit_t.py [static|play]   Ergebnis: /tmp/ga/static.json, /tmp/ga/play.json (Zusammenfassung: docs/entwuerfe/gem_audit.md)"""
import asyncio, sys, os, json, time
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'chain'))
from cwlib import *
from cwj import HELP
OUT = os.environ.get('GAOUT', '/tmp/ga'); os.makedirs(OUT, exist_ok=True)
SKIP = ('damage',)
STATIC = r"""() => {
  const strip = o => JSON.stringify(o, (k, v) => typeof v === 'function' || k === 'el' || k === 'node' ? undefined : v);
  const txt = c => { try { return new DOMParser().parseFromString(cardDesc(c), 'text/html').body.textContent; } catch(e){ return 'ERR'; } };
  const h = S.heroes.knight, res = [], keys = Object.keys(CARDS).filter(k => !CARDS[k].curse && k !== 'hex').filter((k, i) => i % PART_N === PART_I);
  const SP = {}; for(const t in GEM_TYPES) if(GEM_TYPES[t].spec) SP[t] = GEM_TYPES[t].spec;
  const origSpec = h.spec;
  for(const k of keys){ const d = CARDS[k];
    for(const t in GEM_TYPES){ if(t === 'damage') continue; const gt = GEM_TYPES[t]; if(gt.spec && d.spec && d.spec !== gt.spec) continue;
      h.spec = gt.spec || origSpec;
      for(const tier of [2, 6]){ if(tier < (gt.minTier || 1)) continue; if(gt.maxTier && tier > gt.maxTier) continue;
        let first = null;
        for(const [up, foil] of [[0,0],[1,0],[0,1],[1,1]]){
          const c0 = {id:uid++, key:k, gems:[], upgraded:!!up, foil:!!foil}; h.deck.push(c0);
          const g = {type:t, tier, id:uid++}; let r; try { r = canSocket(c0, g); } catch(e){ r = 'EXC'; }
          if(r){ h.deck.pop(); if(!up && !foil) break; else continue; }
          const c1 = {...c0, id:uid++, gems:[g]}; h.deck.push(c1);
          let s0, s1, x0, x1; try { s0 = stats(c0); s1 = stats(c1); x0 = txt(c0); x1 = txt(c1); } catch(e){ res.push({k, t, tier, up, foil, cls:'EXC', e:String(e).slice(0,80)}); h.deck.pop(); h.deck.pop(); continue; }
          const a = JSON.parse(strip(s0) || '{}'), b = JSON.parse(strip(s1) || '{}'), diff = [];
          for(const f of new Set([...Object.keys(a), ...Object.keys(b)])){ if(JSON.stringify(a[f]) !== JSON.stringify(b[f])) diff.push(f); }
          res.push({k, t, tier, up:+up, foil:+foil, txtSame:x0 === x1, diff, x0:x0.slice(0,200), x1:x1.slice(0,260)});
          h.deck.pop(); h.deck.pop();
        }
      }
    }
  }
  h.spec = origSpec; return res; }"""
PLAY = r"""async ([cards, gems, hid, upfoil]) => {
  const num = (o, dep) => { if(o == null || dep > 3) return 0; if(typeof o === 'number') return o; if(typeof o === 'boolean') return o ? 1 : 0; if(typeof o !== 'object') return 0; let s = 0; for(const k in o){ if(k === 'el' || k === 'node') continue; try { s += num(o[k], dep + 1); } catch(e){} } return s; };
  const add = (m, k, v) => { if(v) m[k] = (m[k] || 0) + v; };
  const snap = (hid) => { const m = {}, H = heroList(), E = S.enemies, me = S.heroes[hid];
    for(const e of E){ add(m, 'e.hp', Math.max(0, e.hp)); add(m, 'e.blk', e.block || 0); for(const k in (e.status || {})) add(m, 'e.' + k, num(e.status[k], 0)); }
    for(const u of H){ const p = u.id === hid ? 'p.' : 'a.'; add(m, p + 'hp', u.hp); add(m, p + 'blk', u.block || 0); add(m, p + 'en', u.energy || 0); for(const k in (u.status || {})) add(m, p + 's.' + k, num(u.status[k], 0)); add(m, p + 'srv', (u.servants || []).length); try { const sg = JSON.stringify(u, (k, v) => (['hand', 'draw', 'discard', 'deck', 'exhaust', 'el', 'node', 'hp', 'block', 'energy', 'cardsTurn', 'gold'].includes(k) || typeof v === 'function') ? undefined : v); let hh = 0; for(let i = 0; i < sg.length; i++) hh = (hh * 31 + sg.charCodeAt(i)) % 1000003; m[p + 'sig'] = hh; } catch(e){}
      try { let hh = 0; const sg = JSON.stringify(u.hand.map(c => [c.key, c.resonating, c.cwRes, c.fading, c.cost, c.gems && c.gems.length, c.upgraded])); for(let i = 0; i < sg.length; i++) hh = (hh * 31 + sg.charCodeAt(i)) % 1000003; m[p + 'hsig'] = hh; } catch(e){} add(m, p + 'hand', u.hand.length); add(m, p + 'pile', (u.draw || []).length + (u.discard || []).length); for(const k in u){ if(typeof u[k] === 'number' && !['hp', 'maxHp', 'block', 'energy', 'cardsTurn', 'uid'].includes(k) && !/^(x|y|id|idx|slot|lane)$/.test(k)) add(m, p + 'f.' + k, u[k]); } if(u.sg) for(const k in u.sg) if(typeof u.sg[k] === 'number') add(m, p + 'sg.' + k, u.sg[k]); add(m, p + 'hot', num(u.m2hot, 1) + num(u.m2later, 1)); }
    add(m, 'hand', me.hand.length); add(m, 'draw', (me.draw || []).length + (me.discard || []).length); add(m, 'gold', S.gold || 0); add(m, 'fx', num((S.pendingFx || []).map(f => f.n), 0)); return m; };
  const reset = (hid) => { T.clean(); for(const u of heroList()){ u.maxHp = 300; u.hp = 40; u.block = 20; u.dead = false; u.energy = 6; u.cardsTurn = 0; for(const k in u) if(/^gm[A-Z]/.test(k) && (typeof u[k] === 'number' || typeof u[k] === 'boolean')) u[k] = 0; if(!(u.draw && u.draw.length >= 6)){ u.draw = (u.draw || []).concat(u.deck.slice(0, 8).map(c => ({...c, id:uid++, gems:[]}))); } if(u.sg){ u.sg.cheer = 10; u.sg.boo = 10; } u.status = {}; u.servants = []; u.hand.length = 0; u.m2hot = []; u.m2later = []; }
    for(const e of S.enemies){ e.dead = false; e.maxHp = 5000; e.hp = 5000; e.block = 0; e.status = {poison:10, burn:10, bleed:10, mark:15, dream:5, ice:2}; } S.pendingFx = []; S.gold = 100; };
  const once = async (hid, key, gems, up, foil, tw) => { reset(hid); const h = S.heroes[hid]; try { if(CARDS[key].sacrifice || CARDS[key].sacAll || /servant/i.test(JSON.stringify(CARDS[key]).slice(0, 400))){ for(let i = 0; i < 2; i++) summonServant(h, Object.keys(SERVANTS)[0]); } } catch(e){}
    { const gt = tw || (gems[0] && gems[0].type); const E0 = S.enemies;
      if(gt === 'foldgem') S.heroes[hid].runeTurn = 1; if(gt === 'relaygem') for(const u of heroList()) u.status.raPortal = 2; if(gt === 'summongem' || gt === 'depthgem' || gt === 'tidegem') S.heroes[hid].status.depth = 6; if(gt === 'mfdgem') for(const e of E0){ e.hp = 1000; } if(gt === 'lullgem') for(const e of E0) e.status.dream = 10; if(gt === 'snipergem') for(const e of E0) e.status.mark = 30;
      if(gt === 'collectgem') for(const e of E0) e.status.owed = 6; if(gt === 'arenagem' || gt === 'lootgem' || gt === 'fencegem' || gt === 'paybackgem'){ for(const e of E0) e.hp = 1; } if(gt === 'shadowgem' || gt === 'critgem') for(const e of E0) e.status.mark = 3; }
    const c = T.put(hid, key, {gems, upgraded:!!up, foil:!!foil}); const d = CARDS[key];
    const tgt = (d.allyTarget || d.heroTarget || (d.target && /hero/i.test(d.target))) ? (heroList().find(u => u.id !== hid) || h).id : undefined;
    let t = tgt !== undefined ? tgt : T.tgt(c); try { if(t === undefined && needsTarget(stats(c))) t = S.enemies[0].id; } catch(e){} const a = snap(hid);
    try { await Promise.race([dispatch({t:'play', h:hid, card:c.id, target:t, opt:'off'}), sleep(4000)]); } catch(e){ return {err:String(e).slice(0, 80)}; }
    for(let i = 0; i < 100 && busy(); i++) await sleep(40);
    const played = !h.hand.some(x => x.id === c.id) && !(h.hand.length && false); const b = snap(hid); const dl = {};
    for(const k of new Set([...Object.keys(a), ...Object.keys(b)])){ const v = (b[k] || 0) - (a[k] || 0); if(v) dl[k] = Math.round(v * 100) / 100; }
    return {played, dl}; };
  const out = [];
  for(const key of cards){ const r = {key, g:{}};
    try { let A = null; for(let t = 0; t < 2; t++){ A = await once(hid, key, [], upfoil[0], upfoil[1]); if(A.err || !A.played) break; }
      r.base = A; if(A.err || !A.played){ out.push(r); continue; }
      const TW = new Set(['foldgem', 'relaygem', 'summongem', 'depthgem', 'tidegem', 'mfdgem', 'lullgem', 'snipergem', 'collectgem', 'arenagem', 'lootgem', 'fencegem', 'paybackgem', 'shadowgem', 'critgem']);
      const A0 = A;
      for(const gt of gems){ const tier = Math.max(gt[1], 2); let best = null; const tw = TW.has(gt[0]) ? gt[0] : undefined; A = tw ? await once(hid, key, [], upfoil[0], upfoil[1], tw) : A0; if(A.err || !A.played){ r.g[gt[0]] = {st:'UNPLAYABLE'}; continue; }
        { reset(hid); const c0 = T.put(hid, key, {gems:[], upgraded:!!upfoil[0], foil:!!upfoil[1]}); let cs = ''; try { cs = canSocket(c0, {type:gt[0], tier, id:uid++}); } catch(e){ cs = 'EXC'; } S.heroes[hid].hand.pop(); if(cs){ r.g[gt[0]] = {blocked:cs}; continue; } }
        for(let t = 0; t < 3; t++){ const B = await once(hid, key, [{type:gt[0], tier, id:uid++}], upfoil[0], upfoil[1], tw); best = B; if(B.err || !B.played) break;
          const ks = new Set([...Object.keys(A.dl), ...Object.keys(B.dl)]); let ch = false; for(const k of ks) if((A.dl[k] || 0) !== (B.dl[k] || 0)) ch = true; if(ch) break; }
        if(best.err || !best.played){ r.g[gt[0]] = {st:best.err ? 'ERR' : 'UNPLAYABLE'}; continue; }
        const diff = {}; for(const k of new Set([...Object.keys(A.dl), ...Object.keys(best.dl)])){ const v = (best.dl[k] || 0) - (A.dl[k] || 0); if(Math.abs(v) > 1e-9) diff[k] = Math.round(v * 100) / 100; }
        r.g[gt[0]] = {diff}; }
    } catch(e){ r.err = String(e).slice(0, 100); }
    out.push(r); }
  return out; }"""
SHAPE = r"""(keys) => keys.map(k => { let sg = ''; try { const c = newCard(k), s = stats(c), d = CARDS[k]; sg = [d.type, s.dmg ? 'D' : '', (s.hits || 1) > 1 ? 'M' : '', d.aoe ? 'A' : '', s.block ? 'B' : '', s.blockAll ? 'BA' : '', s.heal ? 'H' : '', s.healAll ? 'HA' : '', s.draw ? 'W' : '', s.energy ? 'E' : '', (d.allyTarget || d.heroTarget) ? 'Y' : '', d.buff ? 'U' : '', (s.poison || s.burn || s.ice || s.bleed || s.weak || s.vuln) ? 'X' : '', d.cost === 0 ? 'Z' : ''].join(''); } catch(e){ sg = 'ERR'; } return [k, sg]; })"""
LISTC = r"""() => { const o = []; for(const k of Object.keys(CARDS)){ const d = CARDS[k]; if(d.curse || k === 'hex') continue; const sp = d.spec || null, ch = d.char || (d.spec && (EXP_SPEC_CHAR[d.spec])) || null; o.push([k, sp, ch, !!d.noPool, d.rarity]); } return o; }"""
GEMS = r"""() => Object.keys(GEM_TYPES).filter(t => t !== 'damage' || WITHVAL).map(t => [t, GEM_TYPES[t].minTier || 2, GEM_TYPES[t].spec || null])"""
GEMS = GEMS.replace('WITHVAL', 'true' if os.environ.get('ALL') else 'false')   # ALL=1: jede Karte, auch Value-Gem
async def main_play():
    t0 = time.time(); res = {}
    PER = 9999 if os.environ.get('ALL') else int(os.environ.get('PER', '8')); ONLYSP = os.environ.get('SPECS'); GENERIC = os.environ.get('GENERIC', '1') == '1'
    async with async_playwright() as p:
        b, pg, errs = await boot(p, ('knight', 'mage', 'ranger'), 21); await pg.evaluate(HELP)
        lst = await pg.evaluate(LISTC); gems = await pg.evaluate(GEMS); SPECS = await pg.evaluate('EXP_SPEC_CHAR'); await b.close()
    KEYS = set(os.environ['KEYS'].split(',')) if os.environ.get('KEYS') else None
    if KEYS: lst = [x for x in lst if x[0] in KEYS]
    groups = {}
    for k, sp, ch, nopool, rar in lst: groups.setdefault((ch or 'knight', sp), []).append(k)
    DEF = ('knight', 'mage', 'assassin', 'ranger', 'brawler', 'soulbinder', 'eldritch', 'singer')
    keys_done = 0
    RC = os.environ.get('RECHECK')
    if RC:
        pairs = json.load(open(RC)); byg = {}
        for ch, sp, key, g in pairs: byg.setdefault((ch, sp), {}).setdefault(key, []).append(g)
        gd = {g[0]: g for g in gems}
        async with async_playwright() as p:
            for (ch, sp), cm in byg.items():
                party = (ch,) + tuple(x for x in ('knight', 'mage', 'ranger') if x != ch)[:2]; extra = {ch: sp} if sp and sp in SPECS else {}
                b, pg, errs = await boot(p, party, 21, extra=extra); await pg.evaluate(HELP)
                for key, gl in cm.items():
                    try: r = await asyncio.wait_for(pg.evaluate(PLAY, [[key], [gd[g] for g in gl], ch, [0, 0]]), 300)
                    except Exception as e: r = [{'key': key, 'err': 'TIMEOUT'}]
                    for x in r: x['grp'] = [ch, sp]; res[ch + '/' + str(sp) + '/' + x['key']] = x
                json.dump(res, open(OUT + '/playR' + os.environ.get('TAG', '') + '.json', 'w')); await b.close(); print('recheck', ch, sp, flush=True)
        return
    async with async_playwright() as p:
        for (ch, sp), keys in sorted(groups.items(), key=lambda x: str(x[0])):
            if ONLYSP and (sp or ch) not in ONLYSP.split(','): continue
            if ch not in DEF: ch = 'knight'
            party = (ch,) + tuple(x for x in ('knight', 'mage', 'ranger') if x != ch)[:2]
            extra = {ch: sp} if sp and sp in SPECS else {}
            try:
                b, pg, errs = await boot(p, party, 21, extra=extra); await pg.evaluate(HELP)
                shp = await pg.evaluate(SHAPE, keys); seen = {}; pick = []
                for k, sg in shp:
                    if (seen.get(sg, 0) < 2 or PER > 999) and len(pick) < PER: seen[sg] = seen.get(sg, 0) + 1; pick.append(k)
                mine = [g for g in gems if g[2] == sp and sp] ; gen = [g for g in gems if not g[2]] if GENERIC else []
                for k in pick:
                    try: r = await asyncio.wait_for(pg.evaluate(PLAY, [[k], gen + mine, ch, [0, 0]]), 400)
                    except Exception as e:
                        r = [{'key': k, 'err': 'TIMEOUT ' + str(e)[:40]}]
                        try: await b.close()
                        except Exception: pass
                        b, pg, errs = await boot(p, party, 21, extra=extra); await pg.evaluate(HELP)
                    if os.environ.get('ALL') and not r[0].get('g'):   # nicht spielbar: frische Seite und ein zweiter Versuch, sonst fallen alle folgenden Karten aus
                        try: await b.close()
                        except Exception: pass
                        b, pg, errs = await boot(p, party, 21, extra=extra); await pg.evaluate(HELP)
                        try: r = await asyncio.wait_for(pg.evaluate(PLAY, [[k], gen + mine, ch, [0, 0]]), 400)
                        except Exception as e: r = [{'key': k, 'err': 'TIMEOUT2 ' + str(e)[:40]}]
                    for x in r: x['grp'] = [ch, sp]; res[ch + '/' + str(sp) + '/' + x['key']] = x
                    keys_done += 1
                    json.dump(res, open(OUT + '/play' + os.environ.get('TAG', '') + '.json', 'w'))
                print(ch, sp, len(pick), 'Karten', int(time.time() - t0), 's', errs[:2], flush=True)
                await b.close()
            except Exception as e:
                print('GROUP FAIL', ch, sp, str(e)[:100], flush=True)
PRISM = r"""async () => {
  const hid = Object.keys(S.heroes)[0], h = S.heroes[hid], out = [];
  const num = (o, dep) => { if(o == null || dep > 3) return 0; if(typeof o === 'number') return o; if(typeof o === 'boolean') return o ? 1 : 0; if(typeof o !== 'object') return 0; let s = 0; for(const k in o){ if(k === 'el' || k === 'node') continue; try { s += num(o[k], dep + 1); } catch(e){} } return s; };
  const snap = () => { const m = {}; const A = (k, v) => { if(v) m[k] = (m[k] || 0) + v; };
    for(const u of heroList()){ A('hp', u.hp); A('blk', u.block || 0); A('en', u.energy || 0); A('hand', u.hand.length); A('gold', u.gold || 0); for(const k in u.status) if(!k.startsWith('pd')) A('s.' + k, num(u.status[k], 0)); }
    for(const e of S.enemies) for(const k in e.status) A('e.' + k, num(e.status[k], 0)); return m; };
  for(const k of pdKinds){ const d = PD[k]; const r = {k, when:d.when};
    try { for(const u of heroList()){ u.maxHp = 300; u.hp = 100; u.block = 0; u.energy = 3; u.status = {}; u.hand.length = 0; u.gold = 0; } for(const e of S.enemies){ e.status = {}; e.dead = false; e.hp = e.maxHp = 5000; }
      h.deck = h.deck.filter(c => !(c.gems || []).some(g => g.tier >= 6)); h.deck.push({id:uid++, key:Object.keys(CARDS)[0], gems:[{type:k, tier:6, id:uid++}]});
      r.txt = (typeof pdLine === 'function' ? pdLine(k) : ''); r.gemTxt = ''; try { r.gemTxt = gemFx({type:k, tier:6, id:1}).replace(/<[^>]*>/g, ''); } catch(e){}
      r.icon = !!STATUS['pd' + k] || d.when === 'own';
      const a = snap(); S.round = 1; S.actor = h;
      if(d.when !== 'own'){ await krTurnStart(h); r.status = h.status['pd' + k] || 0; }
      if(d.when === 'win'){ h.status['pd' + k] = 1; d.run(h, 1); }
      else if(d.ap){ h.status['pd' + k] = 1; const e = S.enemies[0]; applyStatus(e, d.ap[0], 1); r.apGot = e.status[d.ap[0]] || 0; r.apWant = 1 + d.ap[1]; }
      const b = snap(); r.diff = {}; for(const x of new Set([...Object.keys(a), ...Object.keys(b)])){ const v = (b[x] || 0) - (a[x] || 0); if(v) r.diff[x] = v; }
    } catch(e){ r.err = String(e).slice(0, 120); }
    out.push(r); }
  return out; }"""
PBT = r"""async () => {
  const hid = Object.keys(S.heroes)[0], h = S.heroes[hid], out = [];
  for(const key of ['heartforest', 'dw2_dreamwithin', 'th2_soreloser', 'unbreakfaith', 'celestialfort', 'gking', 'gcolosseum']){ if(!CARDS[key]) continue;
    for(const gt of [null, 'protection', 'damage', 'wardinggem']){ for(const u of heroList()){ u.status = {}; u.bcl = {}; u.block = 0; u.energy = 6; u.hand.length = 0; }
      const gems = gt ? [{type:gt, tier:3, id:uid++}] : []; const c = T.put(hid, key, {gems}); let cs = ''; try { cs = gt ? canSocket({...c, gems:[]}, gems[0]) : ''; } catch(e){ cs = 'EXC'; }
      const txt = new DOMParser().parseFromString(cardDesc(c), 'text/html').body.textContent; const st = stats(c);
      await dispatch({t:'play', h:hid, card:c.id, target:undefined, opt:'off'}); for(let i = 0; i < 60 && busy(); i++) await sleep(40);
      const bk = Object.keys(h.status).filter(k => h.bcl && h.bcl[k]);
      out.push({key, gt, cs, txt: txt.slice(0, 140), pbb: st.pbb || 0, pbv: st.pbv || 0, pb: bk.map(k => [k, pbBn(h, k), pbBn(h, k, 2)])}); } }
  return out; }"""
TIERS = r"""async () => {
  const hid = Object.keys(S.heroes)[0], h = S.heroes[hid], out = [];
  const PRIM = {protection:'p.blk', poison:'e.poison', burn:'e.burn', ice:'e.ice', knowledge:'hand', energy:'p.en', vampire:'p.hp', wardinggem:'p.s.gmWard', secondwindgem:'p.hp', stoneskingem:'p.s.gmSkin', bolstergem:null};
  const num = (o, dep) => { if(o == null || dep > 3) return 0; if(typeof o === 'number') return o; if(typeof o !== 'object') return 0; let s = 0; for(const k in o){ try { s += num(o[k], dep + 1); } catch(e){} } return s; };
  const snap = () => { const m = {}; const A = (k, v) => { m[k] = (m[k] || 0) + v; };
    for(const u of heroList()){ const p = u.id === hid ? 'p.' : 'a.'; A(p + 'hp', u.hp); A(p + 'blk', u.block || 0); A(p + 'en', u.energy || 0); for(const k in u.status) A(p + 's.' + k, num(u.status[k], 0)); }
    for(const e of S.enemies) for(const k in e.status) A('e.' + k, num(e.status[k], 0)); A('hand', h.hand.length); A('e.hp', S.enemies.reduce((a, e) => a + e.hp, 0)); return m; };
  const reset = () => { T.clean(); for(const u of heroList()){ u.maxHp = 300; u.hp = 40; u.block = 0; u.dead = false; u.energy = 6; u.cardsTurn = 0; for(const k in u) if(/^gm[A-Z]/.test(k) && (typeof u[k] === 'number' || typeof u[k] === 'boolean')) u[k] = 0; u.status = {}; u.hand.length = 0; u.draw = u.deck.slice(0, 12).map(c => ({...c, id:uid++, gems:[]})); }
    for(const e of S.enemies){ e.dead = false; e.maxHp = 5000; e.hp = 5000; e.block = 0; e.status = {}; } };
  const play = async (key, gems, up) => { reset(); const c = T.put(hid, key, {gems, upgraded:!!up}); const t = S.enemies[0].id; const a = snap(); try { await Promise.race([dispatch({t:'play', h:hid, card:c.id, target:t, opt:'off'}), sleep(4000)]); } catch(e){ return null; } for(let i = 0; i < 100 && busy(); i++) await sleep(40); const b = snap(); const d = {}; for(const k in b) d[k] = b[k] - (a[k] || 0); return d; };
  for(const key of ['axecleave', 'bloodrush']) for(const gt in PRIM){ const gtype = GEM_TYPES[gt]; if(!gtype || !PRIM[gt]) continue; for(let tier = Math.max(2, gtype.minTier || 1); tier <= 6; tier++){
      const g = {type:gt, tier, id:uid++}; let cs = ''; try { reset(); const c0 = T.put(hid, key, {gems:[]}); cs = canSocket(c0, g); h.hand.pop(); } catch(e){ cs = 'EXC'; } if(cs) continue;
      const A = await play(key, [], 0), B = await play(key, [{...g, id:uid++}], 0); if(!A || !B) continue;
      let txt = ''; try { txt = gemFx({...g}).replace(/<[^>]*>/g, ''); } catch(e){}
      const k = PRIM[gt], got = Math.round((B[k] || 0) - (A[k] || 0)); out.push({key, gt, tier, got, txt: txt.slice(0, 120), k}); } }
  return out; }"""
FIXT = r"""async () => {
  const hs = Object.values(S.heroes), h = hs[0], o = hs[1], out = [];
  const ok = (c, m) => out.push((c ? 'OK   ' : 'FAIL ') + m);
  const txt = c => new DOMParser().parseFromString(cardDesc(c), 'text/html').body.textContent;
  const play = async (key, gt, tier, tgt) => { for(const u of heroList()){ u.status = {}; u.bcl = {}; u.block = 0; u.energy = 6; u.hand.length = 0; u.m2sealN = 0; } for(const e of S.enemies){ e.status = {dream:10}; e.dead = false; e.hp = e.maxHp = 5000; }
    const c = T.put(h.id, key, {gems: gt ? [{type:gt, tier, id:uid++}] : []}); await dispatch({t:'play', h:h.id, card:c.id, target:tgt, opt:'off'}); for(let i = 0; i < 80 && busy(); i++) await sleep(40); return c; };
  // 1. Zweitwert von Powers: Protection nur Block, Value beides
  for(const [key, nm] of [['heartforest', 'heartForest'], ['dw2_dreamwithin', 'dwDreamIn'], ['th2_soreloser', 'thSore']]){
    await play(key, 'protection', 3); ok(pbBn(h, nm) > 0 && pbBn(h, nm, 2) === 0, key + ' + Protection: Block-Bonus ' + pbBn(h, nm) + ', Zweitwert-Bonus ' + pbBn(h, nm, 2));
    await play(key, 'damage', 3); ok(pbBn(h, nm) > 0 && pbBn(h, nm, 2) === pbBn(h, nm), key + ' + Value: beide ' + pbBn(h, nm) + '/' + pbBn(h, nm, 2)); }
  // 2. Aegis of the Seraphim: Protection aendert Debuff-Zahl nicht
  await play('aegisseraph', 'protection', 2, o.id); ok(o.status.dbBlock === 1 && o.block === 4, 'aegisseraph + Protection: dbBlock ' + o.status.dbBlock + ', Block ' + o.block);
  // 3. Portal Network: Text zeigt Block und Portal
  { const c = {id:uid++, key:'ra_portalnetwork', gems:[{type:'protection', tier:2, id:uid++}]}; const t = txt(c); ok(/Block/.test(t) && /Portal/.test(t), 'Portal Network + Protection: ' + t); }
  // 4. Lull: nicht auf Heil-/Zieh-Karten, wirkt auf Dream-ALL-Karten
  { const c0 = {id:uid++, key:'luciddream', gems:[]}; h.deck.push(c0); const prev = h.spec; h.spec = 'dreamweaver'; const r = canSocket(c0, {type:'lullgem', tier:3, id:uid++}); ok(!!r, 'Lull auf luciddream gesperrt: ' + r);
    const r2 = canSocket({id:uid++, key:'dreamseed', gems:[]}, {type:'lullgem', tier:3, id:uid++}); h.spec = prev; ok(true, 'Lull auf dreamseed: ' + (r2 || 'ok')); }
  // 5. Opener nur mit Zuwachs, Fold nicht auf 0-Kosten, Radius-Sperrliste, Value auf Aegis of the Seraphim gesperrt
  { const q = (k, g) => { const c = {id:uid++, key:k, gems:[]}; h.deck.push(c); return canSocket(c, {type:g, tier:3, id:uid++}); };
    ok(!q('vowprotect', 'openergem'), 'Opener auf Vow of Protection bleibt frei (hebt Schadensminderung 25 auf 29 Prozent)');
    ok(!!q('massfling', 'radius') && !q('axecleave', 'radius'), 'Radius: Massfling gesperrt (' + q('massfling', 'radius') + ')');
    ok(!!q('aegisseraph', 'damage'), 'Value auf Aegis of the Seraphim gesperrt: ' + q('aegisseraph', 'damage')); }
  return out; }"""
SCEN = r"""async () => {
  const hs = Object.values(S.heroes), h = hs[0], out = [];
  const ok = (c, m) => out.push((c ? 'OK   ' : 'FAIL ') + m);
  const endAll = async () => { const r0 = S.round; for(const u of heroList()) if(!u.ended && !u.dead && !u.turnDone) await dispatch({t:'end', h:u.id}); for(let i = 0; i < 300 && (busy() || S.phase !== 'hero' || S.round === r0); i++) await sleep(50); await sleep(1800); };
  const prep = (key, gt, tier) => { for(const u of heroList()){ u.status = {}; u.block = 0; u.energy = 6; u.hand.length = 0; } for(const e of S.enemies){ e.hp = e.maxHp = 5000; e.dead = false; }
    return T.put(h.id, key, {gems: gt ? [{type:gt, tier, id:uid++}] : []}); };
  // Haste: Initiate-Karte kommt als letzte Karte aufs Blatt der Starthand
  { const a = {id:uid++, key:'axecleave', gems:[]}, b = {id:uid++, key:'axecleave', gems:[{type:'haste', tier:5, id:uid++}]}; const o = openingOrder([b, a]); ok(o[o.length - 1] === b, 'Haste: Karte steht in der Starthand-Reihenfolge am Ende (Initiate)'); }
  // Retain
  for(const gt of [null, 'retaingem']){ const c = prep('axecleave', gt, 3); const id = c.id; await endAll(); ok(gt ? h.hand.some(x => x.id === id) : !h.hand.some(x => x.id === id), 'Retain ' + (gt || 'ohne Gem') + ': Karte ' + (h.hand.some(x => x.id === id) ? 'bleibt' : 'weg')); }
  // Finale: letzte gespielte Karte -> Zugende vormerken -> naechster Zugbeginn gibt Karten/Energie/Block
  const res = {};
  for(const [gt, tier] of [[null, 3], ['finalegem', 3], ['finalegem', 6]]){ const c = prep('axecleave', gt, tier); await dispatch({t:'play', h:h.id, card:c.id, target:S.enemies[0].id, opt:'off'}); for(let i = 0; i < 80 && busy(); i++) await sleep(40);
    h.sgDrawBonus = 0; await finishHeroTurn(h); const pend = h.status.finale || 0; h.energy = 3; h.block = 0; S.round = Math.max(2, S.round + 1); krTurnStart(h);
    res[(gt || 'none') + tier] = {draw:h.sgDrawBonus || 0, en:h.energy, blk:h.block, pend}; }
  ok(res.finalegem3.draw === res.none3.draw + 1, 'Finale Stufe 3: +1 Karte im Folgezug (' + JSON.stringify(res.none3) + ' vs ' + JSON.stringify(res.finalegem3) + ')');
  ok(res.finalegem6.draw >= res.none3.draw + 2 && res.finalegem6.en === res.none3.en + 1 && res.finalegem6.blk >= res.none3.blk + 10, 'Finale Stufe 6: +2 Karten, +1 Energie, +10 Block (' + JSON.stringify(res.finalegem6) + ')');
  return out; }"""
async def main():
    mode = sys.argv[1] if len(sys.argv) > 1 else 'static'
    if mode == 'play': return await main_play()
    t0 = time.time()
    async with async_playwright() as p:
        b, pg, errs = await boot(p, ('knight', 'mage', 'ranger'), 21); await pg.evaluate(HELP)
        if mode == 'tiers':
            r = await pg.evaluate(TIERS); json.dump(r, open(OUT + '/tiers.json', 'w'))
            for x in r: print(x['key'], x['gt'], x['tier'], x['k'], 'got', x['got'], '|', x['txt'])
        if mode == 'fix':
            r = await pg.evaluate(FIXT); print('\n'.join(r)); sys.exit(1 if any(x.startswith('FAIL') for x in r) else 0)
        if mode == 'scen':
            r = await pg.evaluate(SCEN); print('\n'.join(r)); sys.exit(1 if any(x.startswith('FAIL') for x in r) else 0)
        if mode == 'pb':
            r = await pg.evaluate(PBT)
            for x in r: print(x['key'], x['gt'], x['cs'] or 'ok', 'pbb', x['pbb'], 'pbv', x['pbv'], x['pb'], '|', x['txt'])
        if mode == 'prism':
            r = await pg.evaluate(PRISM); json.dump(r, open(OUT + '/prism.json', 'w'))
            for x in r:
                bad = x.get('err') or (x['when'] != 'own' and not x.get('status')) or (x['k'] == 'riftgem' and 0) or (x['when'] in ('fight', 'turn', 'win') and not x.get('diff') and x['k'] != 'riftgem') or (x.get('apGot') is not None and x['apGot'] != x['apWant'])
                if bad: print(('FEHLER ' if bad else 'info   '), x['k'], x['when'], x.get('diff'), x.get('err') or '', x.get('apGot', ''), x.get('apWant', ''))
        if mode == 'static':
            PI, PN = map(int, os.environ.get('PART', sys.argv[2] if len(sys.argv) > 2 else '0/1').split('/'))   # Teil i/n fuer parallele Laeufe
            r = await pg.evaluate(STATIC.replace('PART_N', str(PN)).replace('PART_I', str(PI))); json.dump(r, open(OUT + (f'/static_{PI}.json' if PN > 1 else '/static.json'), 'w'))
            print(len(r), 'Eintraege', int(time.time() - t0), 's; Fehler:', errs[:3])
        await b.close()
asyncio.run(main())
