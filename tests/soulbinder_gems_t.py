"""Edelsteine auf den Karten der drei Soulbinder-Klassen (Chainweaver, Runebinder, Soulforger): Text = Wirkung, keine verlorenen Gem-Zeilen.
  GAME=/tmp/x/g.html python3 tests/soulbinder_gems_t.py [static|play|all] [json-Ausgabe]     ONLY=Regex: nur diese Karten
static: jede Karte x jeder Edelstein (kleinste, mittlere, hoechste Stufe) x 4 Varianten: Zeilen, die der allgemeine Kartentext nur wegen des Edelsteins schreibt, stehen im Text;
        sockelbar = Text oder Werte aendern sich; Blood Pact/Opener/Gamble nur gesperrt, wenn die Karte keine Zahl hat; zwei Edelsteine zugleich; Vorschau = Ergebnis nach dem Sockeln.
voll:   wie play, aber JEDER erlaubte Edelstein (kleinste und hoechste Stufe, Grundkarte; hoechste Stufe auf Foil+Upgrade), ohne Klassen-Edelsteine anderer Klassen; PART=i/n teilt die Karten auf.
        Zusaetzlich: kein Edelstein ohne jede messbare Aenderung (Liste "ohne messbare Wirkung", danach einzeln pruefen: manche wirken erst spaeter)
play:   echtes Ausspielen (dispatch) ohne und mit Edelstein in gleicher Lage (alle Bedingungen erfuellt). Jede gemeldete Wirkung (Schaden, Block, Heilung, Status, Karten, Energie, Essenz, Vorbereitung, HP-Verlust)
        muss als Zahl (oder Summe zweier Zahlen) im Handtext stehen; stateHash nach Nachspielen gleich."""
import asyncio, sys, os, json, re, collections
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'chain'))
import cwlib
from cwlib import *
from cwj import HELP
JS0 = r"""
window.SBQ = { V:[[0,0],[1,0],[0,1],[1,1]], spec:k => k.startsWith('cw') || k.startsWith('sf_gift_cw') ? 'chainweaver' : k.startsWith('rb') || k.startsWith('sf_gift_rb') ? 'runebinder' : 'soulforger',
  keys:Object.keys(CARDS).filter(k => CARDS[k].c3fix && /^(cw|rb|sf|sb)_/.test(k) && /ONLY/.test(k)),
  plain:h => String(h).replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/<br[^>]*>|<\/p>|<\/div>/g, ' ').replace(/<\/?(?:b|i|u)\b[^>]*>/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').replace(/ ([.,:)])/g, '$1').trim(),
  js:o => JSON.stringify(o, (k, v) => typeof v === 'function' || k[0] === '_' ? undefined : v),
  mk:(k, vi) => { const c = newCard(k); c.upgraded = !!SBQ.V[vi][0]; c.foil = !!SBQ.V[vi][1]; return c; } };
"""
STATIC = r"""()=>{ const out = {n:0, gone:[], dead:[], lock:[], prev:[], two:[], exc:[], lk:{}}, h = S.heroes.soulbinder; let gen = null;
 const sk = t => t.replace(/[\d–%+]+/g, '#').replace(/cards\b/g, 'card').replace(/\s+/g, ' ').replace(/ (?:per hit|twice|# times)(?!:)/g, '').trim();
 for(const k of SBQ.keys){ const d = CARDS[k], f = d.c3fix; d.c3fix = function(s, x, L){ if(!gen) gen = L.slice(); return f.apply(this, arguments); }; }
 const text = c => { gen = null; const t = SBQ.plain(cardDesc(c)); return [t, (gen || []).map(SBQ.plain)]; };
 for(const k of SBQ.keys){ const sp = h.spec = SBQ.spec(k);
  for(let vi = 0; vi < 4; vi++){ const c0 = SBQ.mk(k, vi); h.deck.push(c0); const [t0, g0] = text(c0), s0 = SBQ.js(stats(c0)), base = new Set(g0.map(sk)); h.deck.pop();
   const ok = [];
   for(const t in GEM_TYPES){ const G = GEM_TYPES[t]; if(G.spec && G.spec !== sp) continue; const mn = G.minTier || 1, mx = G.prism ? 6 : 5;
    for(const tier of new Set([mn, Math.ceil((mn + mx) / 2), mx])){ const c = SBQ.mk(k, vi); h.deck.push(c); const g = {type:t, tier, id:7}; out.n++; const id = [k, t, tier, vi];
     try { const u0 = uid, r = canSocket(c, g), nxt = {...c, gems:[g]}, [pv] = text(nxt);
      c.gems = [g]; const [x, gn] = text(c), s1 = SBQ.js(stats(c));
      if(uid !== u0) out.prev.push([...id, 'uid']);
      if(pv !== x) out.prev.push([...id, pv, x]);
      if(r){ if(tier === mx && vi === 0){ const o = out.lk[t] = out.lk[t] || {}; (o[r] = o[r] || []).push(k); }
        if(/^(bloodpactgem|gamblegem|openergem)$/.test(t) && /No values/.test(r) && /\b(?:damage|Block|HP|Weak|Vulnerable|Thorns|Empower|Energy|Essence)\b/.test(t0) && d2(k, t0)) out.lock.push([...id, r, t0]); }
      else { if(tier === mx) ok.push(t); if(x === t0 && s1 === s0) out.dead.push(id);
        for(const l of gn) if(!base.has(sk(l)) && l){ const q = sk(l); if(!sk(x).includes(q.replace(/[. ]+$/, '')) && !(/more hero|^Splashes/.test(l) && /\bmore (?:hero|enem)/.test(x))) out.gone.push([...id, l, x]); } }
     } catch(e){ out.exc.push([...id, String(e)]); } h.deck.pop(); } }
   if(vi === 3) for(const [a, b] of [['bloodpactgem', 'damage'], ['bloodpactgem', 'openergem'], ['damage', 'protection'], ['gamblegem', 'damage'], ['bloodpactgem', 'bolstergem'], ['bloodpactgem', 'malicegem']]) if(ok.includes(a) && ok.includes(b)){
     const c = SBQ.mk(k, vi); h.deck.push(c); c.gems = [{type:a, tier:4, id:7}, {type:b, tier:4, id:8}]; const [x] = text(c); const y = SBQ.mk(k, vi); y.gems = [c.gems[1], c.gems[0]]; h.deck.push(y); const [z] = text(y); h.deck.pop(); h.deck.pop(); out.n++;
     if(a === 'bloodpactgem' && !/Lose \d+ HP/.test(x)) out.two.push([k, a, b, x]);
     if((x.match(/\d+/g) || []).sort().join() !== (z.match(/\d+/g) || []).sort().join()) out.two.push([k, a, b, x, z]); } } }
 function d2(k, t){ return CARDS[k].type !== 'buff' && /(?:Deal|Grant|Gain|gains?|Prepare|prepare|Heal|heals|Apply|apply|draw)\s+\d/.test(t.replace(/Edge \+\d+|Ward \+\d+|Mending \+\d+|\d+ (?:more )?(?:random|other|charges?)/g, '')); }
 return out; }"""
# ---------- echtes Ausspielen ----------
PLAYINIT = r"""()=>{ window.__log = null; const L = (k, n, w) => { if(__log && !PREVIEW && n > 0) __log.push([k, n, w || '']); };
 const W = (src) => (0, eval)(src);
 window.__L = L;
 W(`{ const _a = gainBlock; gainBlock = function(h, n){ __L('block', n, h && h.id); return _a.apply(this, arguments); }; }
    { const _a = heal; heal = function(h, n){ __L('heal', n, h && h.id); return _a.apply(this, arguments); }; }
    { const _a = applyStatus; applyStatus = function(t, k, n){ __L('st:' + k, n, t && t.id); return _a.apply(this, arguments); }; }
    { const _a = drawCards; drawCards = function(h, n){ __L('draw', n, h && h.id); return _a.apply(this, arguments); }; }
    { const _a = dealDamage; dealDamage = function(t, n){ __L('dmg', n, t && t.id); return _a.apply(this, arguments); }; }
    { const _a = sfThreat; sfThreat = function(){ const m = _a.apply(this, arguments); return window.__danger ? {...(m || {}), inDanger:true} : m; }; }
    { const _a = plDr; plDr = function(h, n){ __L('dr', n, h && h.id); return _a.apply(this, arguments); }; }
    { const _a = selfHP; selfHP = function(h, n){ __L('lose', n, h && h.id); return _a.apply(this, arguments); }; }
    { const _a = window.cwGainEssence; window.cwGainEssence = function(h, n){ __L('ess', n, h && h.id); return _a.apply(this, arguments); }; }
    { const _a = sfPrepare; sfPrepare = function(hid, p){ const f = (q, w) => { for(const k of ['block', 'thorns', 'empower', 'ward', 'energy', 'dr', 'titan', 'weakAtk']) __L('p:' + k, +q[k], hid + w); if(q.scale) __L('p:scale', q.scale.thorns, hid); for(const t of (q.tiers || [])) f(t.pkg || {}, ' ' + t.cond); }; f(p, ''); return _a.apply(this, arguments); }; }`); }"""
PLAY = r"""async ([k, vi, gems]) => { const h = S.heroes.soulbinder; h.spec = SBQ.spec(k); T.clean(); S.sb.done = 1; PREVIEW = false;
 window.__frei = window.__frei || Object.fromEntries(heroList().map(u => [u.id, {st:JSON.stringify(u.status || {}), k:Object.keys(u)}])); for(const u of heroList()){ const F = __frei[u.id]; u.status = JSON.parse(F.st); for(const q of Object.keys(u)) if(!F.k.includes(q)) delete u[q]; u.exhaust = []; u.gmSwTurn = 0; u.draw = []; u.discard = []; }   // jeder Fall beginnt gleich: keine Reste aus dem vorigen
 for(const u of heroList()){ u.dead = false; u.turnDone = false; u.maxHp = 200; u.hp = 90; u.block = 0; for(const q of ['strength', 'dexterity', 'weak', 'vulnerable', 'empower', 'thorns', 'ward']) delete u.status[q]; u.sfPrep = []; for(const q in u) if(u[q] && typeof u[q] === 'object' && u[q].pct > 0) delete u[q]; for(const q in u.status) if(/veil|ward|dr$/i.test(q)) delete u.status[q]; u.hand.length = 0; u.draw.push(...u.discard.splice(0)); while(u.draw.length < 12) u.draw.push(newCard('sb_soullash')); u.energy = 4; }
 for(const e of S.enemies){ e.maxHp = 9999; e.hp = 9000; e.block = 0; e.status = {vulnerable:1}; }
 const c = SBQ.mk(k, vi); c.gems = gems; h.hand.push(c); const o = T.put('knight', 'sb_soullash'), o2 = T.put('mage', 'sb_soullash'), o3 = T.put('soulbinder', 'sb_soullash'), o4 = T.put('ranger', 'sb_soullash'); let cwp; window.__danger = /shieldwall/.test(k);
 if(/^cw/.test(k)){ T.edge(c, o); cwPrimeCard(c.id, true); T.edge(o2, o4); cwGainEssence(h, 1); const m = CARDS[k].cwPick; if(m) cwp = cwPickEligible(m, h, c).slice(0, m === 'union' ? 2 : 1).map(y => y.id || y.c.id); }   // Karte resoniert selbst, zwei andere sind verbunden
 if(/^(rb|sf_gift_rb)/.test(k)) for(const id of ['knight', 'mage', 'ranger', 'soulbinder']) for(const q of ['sb_spiritveil', 'sb_spiritmend', 'sb_soulsiphon']) T.put(id, q);
 if(/eternalinscription/.test(k)) for(const u of heroList()) for(const y of u.hand) if(!u.deck.includes(y)) u.deck.push(y);   // waehlt nur Karten aus dem echten Deck
 if(/restoringweave|spiritmend/.test(k)){ const u = S.heroes.knight; for(const q of ['weak', 'vulnerable', 'poison', 'burn']) u.status[q] = 3; }
 if(/pluckthread/.test(k)){ const a = T.put('knight', 'sb_soullash'), b2 = T.put('mage', 'sb_soullash'); T.edge(a, b2); }
 h.turnPlays = 0; h.cardsTurn = 0; h.sfGiftRound = /strikewhilehot/.test(k) ? S.round : -1; S.rbImp = {}; if(/^rb/.test(k)) for(const y of [c, o, h.draw[0], ...(/glyphburst/.test(k) ? [o3] : []), h.discard[0] || (h.discard.push(newCard('sb_soullash')), h.discard[0])]) try { rbGive(y, 'edge', {v:2, ch:2, by:h.id, manual:true}); } catch(e){}
 const sn = () => ({energy:heroList().map(u => u.energy), rt:(h.cwRt || []).map(q => q.pct), burst:Object.values(S.sb.edges).map(e => e.burst || 0)}), txt = SBQ.plain(cardDesc(c)), s = stats(c), a0 = sn(), im = S.rbImp; S.rbImp = {}; const plain = stats(c).dmg; S.rbImp = im; _seed = window.__seed || 4711; window.__log = []; const d = CARDS[k], t = T.tgt(c), hp0 = h.hp, hash = [];
 await T.play('soulbinder', c, t, cwp ? {cwp} : {}); if(/barbedknot/.test(k)) for(const q of Object.values(S.sb.edges)) if(q.burst) for(const id of [q.a, q.b]) for(const u of heroList()){ const y = u.hand.find(z => z.id === id); if(y) await T.play(u.id, y); }   // Abschluss ausloesen
 const lg = __log, a1 = sn(); for(const q of a1.rt) lg.push(['rt', q, '']); for(const q of a1.burst) if(q) lg.push(['burst', q, '']);
 a1.energy.forEach((q, i) => { const u = heroList()[i], dl = q - (u === h ? 5 - s.cost : a0.energy[i]); if(dl > 0) lg.push(['energy', dl, u.id]); }); if(/^cw/.test(k)){ const i = lg.findIndex(q => q[0] === 'ess' && q[1] === 1); if(i >= 0) lg.splice(i, 1); }   // +1 vom abgeschlossenen Soulbind selbst
 for(const q of Object.values(S.sb.edges)) if(q.add > 0) lg.push(['bond', q.add, '']);
 for(const u of heroList()){ for(const q in u.status) if(+u.status[q] > 0) lg.push(['state', +u.status[q], u.id]); for(const q in u) if(u[q] && typeof u[q] === 'object' && u[q].pct > 0) lg.push(['state', u[q].pct, u.id]); }
 if(/^rb/.test(k)){ for(const q of Object.values(S.rbImp || {})) for(const w of [q.amp, q.mod]) if(w && w.v > 0){ lg.push(['state', w.v, 'imprint']); if(/surge/.test(k) && w.v > 2) lg.push(['state', w.v - 2, 'imprint']); } for(const u of heroList()) if(u.rbPrime && u.rbPrime.v) lg.push(['state', u.rbPrime.v, 'prime']); }   // Staerke der Imprints und des vorbereiteten Imprints (01.01.2027: Prozent-Gems heben sie)

 const full = {en:S.enemies.map(e => [e.hp, e.block, e.status]), he:heroList().map(u => [u.hp, u.block, u.status, u.hand.length, u.energy, u.gold, u.c3cr, u.kxNext, u.draw.length, u.discard.length, (u.exhaust || []).length, u.sfPrep]), ed:Object.values(S.sb.edges).map(e => [e.state, e.add, e.burst, e.pct]), im:Object.values(S.rbImp || {}).map(q => JSON.stringify([q.amp && [q.amp.t, q.amp.v, q.amp.ch, q.amp.cap], q.mod && [q.mod.t, q.mod.v, q.mod.ch, q.mod.cap]])).sort(), pr:heroList().map(u => u.rbPrime || null), cut:heroList().map(u => u.hand.map(y => y.cwCut ? y.cwCut.n : 0))}; let fs = ''; try { const ids = []; fs = JSON.stringify(full, (q, v) => typeof v === 'function' || (q && q[0] === '_') || q === 'id' || q === 'uid' || q === 'el' || v instanceof Node ? undefined : v); } catch(e){ fs = 'ERR ' + e; }
 window.__log = null; const why = [...document.querySelectorAll('.toast,#toast')].map(q => q.textContent).join(' ').slice(0, 80); const gone = !h.hand.includes(c);
 return {fs, plain, txt, lg, gone, why, sd:s.selfDmg || 0, hits:s.hits, dhp:hp0 - h.hp, energy:h.energy, ph:S.phase, th:h.turnDone}; }"""
def diff(a, b, w=''):   # was hat der Edelstein gegenueber derselben Karte ohne Edelstein geaendert: {pfad:[ohne, mit]}
    if type(a) == type(b) == dict: return {k: v for q in {**a, **b} for k, v in diff(a.get(q), b.get(q), f'{w}.{q}').items()}
    if type(a) == type(b) == list and len(a) == len(b): return {k: v for i, (x, y) in enumerate(zip(a, b)) for k, v in diff(x, y, f'{w}.{i}').items()}
    return {} if a == b else {w: [a, b]}
def nums(t): return [int(x) for x in re.findall(r'\d+', t)]
def allowed(txt, per=3):
    N = nums(txt); A = set(N)
    for i, a in enumerate(N):
        for b in N[i + 1:]: A.add(a + b)
    for a in list(N): A.update(a * q for q in range(2, per + 1))
    for lo, hi in re.findall(r'(\d+)–(\d+)', txt): A.update(range(int(lo), int(hi) + 1))
    return A
def allowed_gem(txt, gs):   # Zufall, Anteil und Obergrenze: Zahlen, die der Text nur als Spanne oder Regel nennt
    N = nums(txt); A = set()
    for g, t in gs:
        if g in ('radius', 'stormgem'): A |= {a // 2 for a in N} | {-(-a // 2) for a in N}              # Splash: halber Schaden
        if g == 'lightning': hi = max([int(x) for x in re.findall(r'0–(\d+)', txt)] or [0]); A |= {a + q for a in N for q in range(hi + 1)}
        if g == 'gamblegem':
            m = re.search(r'(\d+)–(\d+)%', txt)
            if m: A |= {q for a in N for q in range(a * int(m[1]) // 100, -(-a * int(m[2]) // 100) + 1)}
        if g == 'vampire': A |= set(range(1, 11))
    return A
def sect(title, L, out, mx=6):
    out.append(f"{'ok  ' if not L else 'FEHL'} {title}: {len(L)}" + (f" auf {len(set(x[0] for x in L))} Karten" if L else ''))
    for x in L[:mx]: out.append('       ' + ' | '.join(str(y)[:190] for y in x))
async def main():
    mode = sys.argv[1] if len(sys.argv) > 1 else 'all'; out = []; res = {}
    async with async_playwright() as p:
        _l = p.chromium.launch
        async def launch(**a):
            a['args'] = a.get('args', []) + ['--host-resolver-rules=MAP * ~NOTFOUND']; br = await _l(**a); _n = br.new_page
            async def np_(**q): g = await _n(**q); g.set_default_navigation_timeout(120000); return g
            br.new_page = np_; return br
        p.chromium.launch = launch
        b, pg, errs = await boot(p); pg.set_default_timeout(0); await pg.evaluate(JS0.replace('ONLY', os.environ.get('ONLY') or '.')); await pg.evaluate(HELP)
        if mode in ('all', 'static'):
            r = res['static'] = await pg.evaluate(STATIC); out.append(f"statisch: {r['n']} Faelle")
            sect('Ausnahmen', r['exc'], out); sect('Gem-Zeile fehlt im Text', r['gone'], out); sect('sockelbar ohne Wirkung', r['dead'], out)
            sect('Prozent-Edelstein gesperrt trotz Zahl', r['lock'], out); sect('Vorschau ungleich gesockelt', r['prev'], out); sect('zwei Edelsteine', r['two'], out)
        if mode in ('all', 'play', 'voll'):
            await pg.evaluate(PLAYINIT); keys = await pg.evaluate("SBQ.keys"); pi, pn = map(int, os.environ.get('PART', '0/1').split('/')); keys = keys[pi::pn]; nofx = []; bad = []; nob = []; n = 0; np = []; raw = res['play'] = {}
            GT = [[], [['bloodpactgem', 5]], [['damage', 3]], [['openergem', 5]], [['bolstergem', 5]], [['malicegem', 5]], [['protection', 3]], [['linkgem', 3]], [['bloodpactgem', 4], ['damage', 2]]]
            if mode == 'voll': await pg.evaluate("FASTFWD = true")   # ohne Animationen
            ALLG = await pg.evaluate("Object.entries(GEM_TYPES).map(([t, G]) => [t, G.minTier || 1, G.prism ? 6 : 5])") if mode == 'voll' else None
            for k in keys:
                if mode == 'voll': print(k, n, len(bad), len(nob), len(nofx), len(np), flush=True)
                for vi in (0, 3):
                    base = None; _t0 = __import__('time').time(); _n0 = n
                    for gs in GT if not ALLG else [[]] + [[[t, q]] for t, a, z in ALLG for q in (sorted({a, z}) if vi == 0 else [z]) if not os.environ.get('GEMS') or t in os.environ['GEMS'].split(',')]:
                        ok = await pg.evaluate("""([k, vi, gs]) => { const h = S.heroes.soulbinder; h.spec = SBQ.spec(k); if(gs.some(g => !GEM_TYPES[g[0]] || GEM_TYPES[g[0]].spec && GEM_TYPES[g[0]].spec !== h.spec)) return false; const c = SBQ.mk(k, vi); h.deck.push(c); const r = gs.every(g => !canSocket(c, {type:g[0], tier:g[1], id:7})); h.deck.pop(); return r; }""", [k, vi, gs])
                        if not ok: continue
                        gems = [{'type': a, 'tier': t, 'id': 7 + i} for i, (a, t) in enumerate(gs)]; n += 1
                        try: r = await asyncio.wait_for(pg.evaluate(PLAY, [k, vi, gems]), 40)
                        except Exception as e: np.append((k, vi, gs, 'EXC ' + str(e)[:120])); continue
                        nm = '+'.join(f'{a}:{t}' for a, t in gs) or '-'; raw[f'{k}|{vi}|{nm}'] = r if not ALLG else {'t':r['txt'], 'lg':r['lg'], 'd':diff(json.loads(b0['fs']), json.loads(r['fs'])) if gs and base is not None else None}
                        if not r['gone']: np.append((k, vi, nm, 'nicht ausgespielt', r['why'])); continue
                        if not gs: base = allowed(r['txt']); b0 = r; continue
                        if base is not None and r['fs'] == b0['fs'] and [x[:2] for x in r['lg']] == [x[:2] for x in b0['lg']]: nofx.append((k, vi, nm, r['txt']))
                        if r['sd'] and not any(x[0] == 'lose' and x[1] == r['sd'] for x in r['lg']): nob.append((k, vi, nm, f"HP-Verlust {r['sd']} nicht gespielt", r['lg']))
                        if base is None: continue
                        A = allowed(r['txt']) | allowed_gem(r['txt'], gs); A |= {a + b * 2 for a in nums(r['txt']) for b in nums(r['txt'])} if k == 'cw_unspool' else set(); seen = collections.Counter()
                        ob = [e for e in b0['lg'] if e[1] not in base]           # schon ohne Edelstein nicht im Text (fremde Quelle): nicht werten
                        for e in r['lg']:
                            if e[0] != 'state' and e[1] not in A and not any(e[0] == q[0] and e[2] == q[2] for q in ob): bad.append((k, vi, nm, f"{e[0]} {e[1]} ({e[2]})", r['txt'])); break
                        if ALLG and gs[0][0] == 'cuts':
                            m = min(gs[0][1], 5) - 2; zb = collections.Counter(x[0] for x in b0['lg'] if x[0] not in ('state', 'bond', 'burst', 'rt', 'energy')); zg = collections.Counter(x[0] for x in r['lg'])
                            fe = [f'{w} {zb[w]}x -> {zg[w]}x statt {zb[w] * m}x' for w in zb if zg[w] < zb[w] * m]
                            if fe: nob.append((k, vi, nm, 'Wiederholung fehlt: ' + ', '.join(fe), r['txt']))
                        if ALLG:
                            if 'Imprint a card in a hero' in r['txt']: bad.append((k, vi, nm, 'alte Imprint-Zeile', r['txt']))
                            if nm.startswith('gamblegem:6') and not re.search(r'\d–\d', r['txt'].replace('100–200%', '')): bad.append((k, vi, nm, 'Gamble ohne Spanne im Text', r['txt']))
                            for kind, rx in (('draw', r'[Dd]raws? (\d+)(?:–(\d+))? (?:more )?card'), ('ess', r'(\d+)(?:–(\d+))? (?:more )?Soul Essence')):
                                rg = [(int(x), int(y or x)) for x, y in re.findall(rx, r['txt'])]; rg += [(x + y, a + b) for x, a in rg for y, b in rg]
                                e = next((e for e in r['lg'] if e[0] == kind and rg and not any(l <= e[1] <= h for l, h in rg)), None)
                                if e: bad.append((k, vi, nm, f'{kind} {e[1]} statt {rg[0]}', r['txt']))
                        # jede gestiegene Zahl im Text muss als Wirkung vorkommen, wenn die alte Zahl ohne Edelstein als Wirkung vorkam
                        cl = lambda t: re.sub(r'(^3 times: |Lose \d+ HP\. |Opener: values \+\d+%\. ?)', '', t); n0, n1 = nums(cl(b0['txt'])), nums(cl(r['txt'])); ev1 = [e[1] for e in r['lg']]; ev1 = set(ev1) | {a - b for a in ev1 for b in n1} | {a - r['plain'] - q for a in ev1 for q in (0, 2)}   # Bonus = gespielt minus Grundzahl (und minus Edge +2 der Testlage)
                        if len(n0) == len(n1):
                            mi = [f'{a}->{z}' for a, z in zip(n0, n1) if a != z and z not in ev1 and not (k == 'cw_unspool' and -(-z * 3 // 2) in ev1)]   # Unspool: Block je Essenz x Resonating 50 %
                            if mi: nob.append((k, vi, nm, 'Zahl ohne Wirkung ' + ' '.join(mi), r['txt'], r['lg']))
                        # Zahl im Text steigt, Wirkung bleibt gleich
                        if (not ALLG or r['fs'] == b0['fs']) and r['txt'] != b0['txt'] and [x[:2] for x in r['lg'] if x[0] != 'lose'] == [x[:2] for x in b0['lg']] and nums(re.sub(r'Lose \d+ HP\.?', '', r['txt'])) != nums(b0['txt']): nob.append((k, vi, nm, 'Text steigt, Wirkung gleich', b0['txt'] + ' => ' + r['txt']))
            out.append(f'gespielt: {n} Faelle'); sect('nicht gespielt', np, out, 12); sect('Wirkung steht nicht im Text', bad, out, 40); sect('Wirkung fehlt', nob, out, 40)
            if ALLG: sect('ohne messbare Wirkung', nofx, out, 400); res['liste'] = {'np':np, 'bad':bad, 'nob':nob, 'nofx':nofx}
        if mode == 'gamble':   # Zufall: 10 Wuerfe je Karte; mindestens einer muss von der Karte ohne Edelstein abweichen
            await pg.evaluate(PLAYINIT); await pg.evaluate("FASTFWD = true"); keys = await pg.evaluate("SBQ.keys"); pi, pn = map(int, os.environ.get('PART', '0/1').split('/')); tot = []; n = 0
            for k in keys[pi::pn]:
                for vi in (0, 3):
                    for t in (3, 6):
                        if not await pg.evaluate("([k, vi, t]) => { const h = S.heroes.soulbinder; h.spec = SBQ.spec(k); const c = SBQ.mk(k, vi); h.deck.push(c); const r = canSocket(c, {type:'gamblegem', tier:t, id:7}); h.deck.pop(); return !r; }", [k, vi, t]): continue
                        b = await pg.evaluate(PLAY, [k, vi, []]); n += 1; ab = 0
                        for sd in range(10):
                            await pg.evaluate("q => { window.__seed = q; }", 1000 + sd * 7919); g = await pg.evaluate(PLAY, [k, vi, [{'type': 'gamblegem', 'tier': t, 'id': 7}]]); await pg.evaluate("window.__seed = 0")
                            q = lambda y: sorted((e[0], e[1]) for e in y['lg']); im = lambda y: json.loads(y['fs'])['im']
                            if q(g) != q(b): ab = 1; break
                        if not ab: tot.append((k, vi, t, g['txt']))
            out.append(f'Gamble: {n} Faelle'); sect('Gamble ohne jede Wirkung', tot, out, 80)
        ee = [e for e in errs if 'ERR_' not in e and 'hatk' not in e]   # hatk: Figur der Testheldin bleibt beim Klassenwechsel im Test dieselbe; sect('Seitenfehler', [(e,) for e in ee], out); await b.close()
    print('\n'.join(out))
    if len(sys.argv) > 2: json.dump(res, open(sys.argv[2], 'w'))
    sys.exit(1 if any(x.startswith('FEHL') for x in out) else 0)
asyncio.run(main())
