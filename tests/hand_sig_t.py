"""Handvergleich in renderHand (svgSig, 23.12.): unveraenderte Hand bleibt stehen, echte Aenderungen kommen an, IDs bleiben eindeutig.
GAME=/tmp/x/g.html python3 tests/hand_sig_t.py [--bench]      --bench: nur Neuaufbauten und Zeit messen (auch fuer alte Builds)"""
import asyncio, json, os, sys
from playwright.async_api import async_playwright
import netlock
GAME = os.environ['GAME']; A = sys.argv[1:]; BENCH = '--bench' in A
TIPS = "localStorage.setItem('dc-tips', JSON.stringify({v:1, seen:[], intro:[], tutAsked:true, tutDone:true})); localStorage.setItem('dc-tipsoff', '1')"
SPECS = {'brawler': 'knockout', 'knight': 'templar', 'singer': 'melody', 'eldritch': 'acolyte'}
fails = []
def ck(ok, m): print(('ok   ' if ok else 'FAIL ') + m); (None if ok else fails.append(m))
STEP = """(()=>{ const ph=S.phase; if(busy()) return; const me=S.party.filter(mine);
  if(ph==='formation'){ const o=S.formation.slice(), bench=S.party.filter(id=>!o.includes(id)); if(bench.length){ o[o.indexOf(null)]=bench[0]; dispatch({t:'formation', h:me[0], order:o}); } else if(!(S.formReady||{})[myRole()]) dispatch({t:'fready', h:me[0]}); }
  else if(ph==='biome'){ if(!(S.biomeOk||{})[myRole()]) dispatch({t:'biomego', h:me[0]}); }
  else if(ph==='map') dispatch({t:'room', type:S.mapOpts.includes('normal')?'normal':S.mapOpts[0], h:me[0]}); })()"""
LIB = """window.T = {
  noTips(){ document.querySelectorAll('.tipBub button,button').forEach(b => { if(/^(Got it|No thanks)$/.test(b.textContent.trim())) b.click(); }); },
  els(){ return [...document.querySelectorAll('#hand > .card')]; },
  /* Schriftgroesse des Namens wird nach dem Zeichnen angepasst, zaehlt hier nicht */
  sig(){ return T.els().map(e => svgSig(e.outerHTML).replace(/<div class="cname"[^>]*>/, '<div class="cname">').replace(/ data-uq="\\d+"/g, '')).join('\\n'); },
  fresh(){ const h = document.getElementById('hand'); h._sig = null; renderHand(); return T.sig(); },
  ids(){ const seen = new Set(), dup = [], miss = []; document.querySelectorAll('#hand [id]').forEach(e => { if(document.querySelectorAll('#' + CSS.escape(e.id)).length > 1) dup.push(e.id); });
    T.els().forEach(c => { for(const m of c.outerHTML.matchAll(/url\\((?:&quot;|")?#([^)&"]+)/g)) if(!document.getElementById(m[1])) miss.push(m[1]); else if(/_u\\d|r2v|^pz/.test(m[1]) && !c.querySelector('#' + CSS.escape(m[1]))) miss.push('fremd ' + m[1]); }); return {dup, miss}; },
  /* Aenderung anwenden: Bild muss dem frischen Aufbau entsprechen; keep = Hand muss stehen bleiben */
  step(fn){ renderHand(); const a = T.els(), s0 = T.sig(); fn(); renderHand(); const b = T.els(), s1 = T.sig(), kept = a.length === b.length && a.every((e, i) => e === b[i]), I = T.ids(), s2 = T.fresh();
    let w = ''; if(s1 !== s2){ let i = 0; while(s1[i] === s2[i]) i++; w = s1.slice(Math.max(0, i - 80), i + 60) + ' ==> ' + s2.slice(i, i + 60); } return {w, kept, diff:s0 !== s1, right:s1 === s2, dup:I.dup, miss:I.miss}; } }"""
async def fight(b, ids):
    pg = await b.new_page(viewport={'width': 1280, 'height': 720}); await netlock.lock(pg); await pg.add_init_script(TIPS); pg.errs = []
    pg.on('pageerror', lambda e: pg.errs.append(str(e))); await pg.goto('file://' + GAME); await pg.wait_for_timeout(1500)
    await pg.evaluate("a=>{ OPT.name='Anna'; OPT.speed=1; dispatch({t:'start', seed:5, roles:Object.fromEntries(a.ids.map(i=>[i,'host'])), party:a.ids, specs:Object.fromEntries(a.ids.map(i=>[i,a.sp[i]])), mode:'solo'}); }", {'ids': ids, 'sp': SPECS})
    for i in range(150):
        if await pg.evaluate("S.phase==='hero' && !busy()"): break
        await pg.evaluate(STEP); await pg.wait_for_timeout(200)
    await pg.wait_for_timeout(1500); await pg.evaluate(LIB); await pg.evaluate("T.noTips(); S.enemies.forEach(e=>{ e.hp=e.maxHp=900; })"); return pg
FILL = """n => { const h = activeHero(), al = Object.keys(CARDS).filter(k => { const d = CARDS[k]; return /knockout|brawler/.test(JSON.stringify([d.spec, d.cls])) && !d.token && !d.noPool && ['attack','skill','block'].includes(d.type); });
  const dk = Object.keys(CARDS).filter(k => { const d = CARDS[k]; return d.type === 'attack' && d.dmg > 4 && d.cost === 1 && !d.noPool && !d.unplayable && makeCard(newCard(k)).outerHTML !== makeCard(newCard(k)).outerHTML; }).slice(0, 3), pool = [...dk, ...al.filter(k => !dk.includes(k))]; h.energy = 10; h.hand = []; for(let i = 0; i < n; i++) h.hand.push({...newCard(pool[i % pool.length]), id:910000 + i, gems:[]}); renderHand(); return h.hand.map(c => c.key); }"""
async def bench(b, ids):
    pg = await fight(b, ids); keys = await pg.evaluate(FILL, 10)
    r = await pg.evaluate("""async () => { const H = document.getElementById('hand'), R = {calls:0, builds:0, ms:0}; const o = renderHand; let d = 0;
      new MutationObserver(ms => { if(R.on) for(const m of ms) if([...m.removedNodes].some(n => n.classList && n.classList.contains('card'))) R.builds++; }).observe(H, {childList:true});
      renderHand = function(){ if(d) return o.apply(this, arguments); d++; const t = performance.now(); try { return o.apply(this, arguments); } finally { d--; if(R.on){ R.calls++; R.ms += performance.now() - t; } } };
      const idle = async () => { for(let i = 0; i < 400; i++){ await new Promise(r => setTimeout(r, 40)); if(!busy()) return; } };
      R.on = 1; const N = 60; const t0 = performance.now(); for(let i = 0; i < N; i++){ renderHand(); H.firstElementChild.getBoundingClientRect(); } const all = performance.now() - t0; await idle();
      const still = {aufrufe:N, neu:R.builds, ms_mit_layout:+(all / N).toFixed(2)}; R.calls = R.builds = R.ms = 0; let n = 0;
      for(const h of heroList()) h.energy = 10;
      for(let k = 0; k < 5; k++){ const h = activeHero(), c = h.hand.find(c => { const s = stats(c); return s.cost <= h.energy && !cardD(c).unplayable; }); if(!c) break; const e = alive()[0]; dispatch({t:'play', h:h.id, card:c.id, target:stats(c).dmg ? e.id : h.id}); n++; await idle(); await new Promise(r => setTimeout(r, 300)); }
      return {still, spiel:{karten:n, aufrufe:R.calls, neu:R.builds, ms:+R.ms.toFixed(1)}}; }""")
    print(f'BENCH {len(ids)} Held(en), Hand 10: ' + json.dumps(r, ensure_ascii=False)); await pg.close(); return r
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=netlock.ARGS)
        for ids in (['brawler'], ['brawler', 'knight', 'singer', 'eldritch']):
            r = await bench(b, ids)
            if not BENCH: ck(r['still']['neu'] == 0, f'{len(ids)} Helden: unveraenderte Hand wird nicht neu gebaut')
        if BENCH: return await b.close()
        pg = await fight(b, ['brawler']); print('Hand', await pg.evaluate(FILL, 7))
        r = await pg.evaluate("""() => { let n = 0, bad = []; const g = Object.keys(GEM_TYPES), S1 = new Map(), same = [];
          for(const k in CARDS) for(let v = 0; v < 4; v++){ const c = {...newCard(k), upgraded:v % 2 === 1, foil:v >= 2}; if(v === 3 && !CARDS[k].unplayable) c.gems = [{id:1, type:g[n % g.length], tier:3 + n % 3}];
            const a = svgSig(makeCard(c).outerHTML), b = svgSig(makeCard(c).outerHTML); n++; if(a !== b) bad.push(k + v); if(v < 3){ if(S1.has(a)) same.push(k + v + '=' + S1.get(a)); S1.set(a, k + v); } } return {n, bad:bad.slice(0, 9), same}; }""")
        ck(not r['bad'], f'{r["n"]} Karten zweimal gezeichnet: Vergleich gleich {r["bad"]}')
        print('   gleich aussehende Varianten:', len(r['same']), r['same'][:6])
        H = "const h = activeHero();"
        for name, js, keep in [
            ('nichts geaendert', "0", True), ('Mitspieler-Refresh', "refreshUI()", True), ('Energie 10 -> 0 (Karten grau)', "h.energy = 0", False), ('Energie zurueck', "h.energy = 10", False),
            ('Upgrade', "{ const c = h.hand.find(canUpgrade); c.upgraded = true; }", False), ('Foil', "h.hand[1].foil = true", False),
            ('Edelstein', "{ const c = h.hand.find(c => stats(c).dmg > 0); c.gems = [{id:77, type:'ruby' in GEM_TYPES ? 'ruby' : Object.keys(GEM_TYPES)[0], tier:3}]; }", False), ('Edelstein-Stufe', "h.hand.find(c => c.gems.length).gems[0].tier = 4", False),
            ('Prisma-Edelstein', "h.hand.find(c => c.gems.length).gems[0].tier = 5", False), ('generierte Karte', "h.hand.push({...newCard(h.hand[0].key), id:910050, gems:[], tmp:true})", False), ('Karte gewaehlt', "S.selected = 0", False), ('Wahl aufgehoben', "S.selected = null", False),
            ('zweite gleiche Karte', "h.hand.push({...newCard(h.hand[2].key), id:910051, gems:[]})", False), ('zwei gleiche getauscht', "{ const n = h.hand.length, c = h.hand[2]; h.hand[2] = h.hand[n - 1]; h.hand[n - 1] = c; }", False),
            ('erste gleiche Karte weg', "h.hand.splice(2, 1)", False), ('Zug beendet (grau)', "h.turnDone = true", False), ('Zug wieder offen', "h.turnDone = false", False)]:
            r = await pg.evaluate("()=>T.step(()=>{ " + H + js + " })"); ck(r['kept'] == keep and r['right'] and not r['dup'] and not r['miss'], f'{name}: ' + ('steht' if r['kept'] else 'neu') + ('' if r['right'] and not r['dup'] and not r['miss'] and r['kept'] == keep else ' ' + str(r)[:400]))
        r = await pg.evaluate("""() => { const o = {}; const h = activeHero(); renderHand(); let kk = 0; const res = [];
          for(const k in CARDS){ const d = CARDS[k]; if(d.unplayable || !/cndOn|cnd\\(/.test(String(d.c3txt || d.desc || ''))) continue; const old = h.hand; h.hand = [{...newCard(k), id:920000 + (++kk), gems:[]}]; let r1; try { renderHand();
            for(const f of [() => { h.block = 25; }, () => { h.hp = Math.ceil(h.maxHp * .2); }, () => { alive()[0].status.weak = 3; alive()[0].status.poison = 4; alive()[0].status.vulnerable = 2; }, () => { h.hp = h.maxHp; h.block = 0; for(const s of ['weak','poison','vulnerable']) delete alive()[0].status[s]; }]){ f(); renderHand(); const a = T.sig(), b = T.fresh(); if(a !== b) res.push(k); } } catch(e){ res.push(k + ' ' + e.message); } h.hand = old; }
          renderHand(); return {kk, res:[...new Set(res)].slice(0, 9)}; }""")
        ck(r['kk'] > 0 and not r['res'], f'{r["kk"]} Karten mit Bedingung (grau/gruen) folgen Block, HP und Debuffs {r["res"]}')
        # ausgespielte Karte kommt an dieselbe Stelle zurueck: sichtbar
        r = await pg.evaluate("""async () => { const h = activeHero(), i = h.hand.length - 1, c = h.hand[i]; renderHand(); const e = document.getElementById('hand').children[i]; e.classList.add('playing'); h.hand.splice(i, 1); c3LimboIn(h, c); c3LimboOut(h, c); h.hand.push(c); renderHand(); await new Promise(r => setTimeout(r, 400)); const q = document.getElementById('hand').children[i]; return [q !== e, getComputedStyle(q).opacity]; }""")
        ck(r == [True, '1'], f'zurueckgekehrte Karte ist sichtbar {r}')
        # Ziehen: Animation laeuft durch, auch wenn waehrenddessen neu gezeichnet wird
        r = await pg.evaluate("""async () => { const h = activeHero(); for(let i = 0; i < 2; i++) h.hand.push({...newCard(h.hand[i].key), id:930000 + i, gems:[]}); renderHand([930000, 930001]); const E = T.els().slice(-2), n0 = E.map(e => e.getAnimations().length); await new Promise(r => setTimeout(r, 60)); renderHand(); refreshUI(); const E2 = T.els().slice(-2), n1 = E2.map(e => e.getAnimations().filter(a => a.playState === 'running').length);
          await new Promise(r => setTimeout(r, 1500)); return {n0, n1, same:E.every((e, i) => e === E2[i]), rest:E2.map(e => e.className + '|' + e.querySelectorAll('.cb-hcover').length + '|' + getComputedStyle(e).opacity)}; }""")
        ck(r['same'] and all(r['n1']) and all('drawn' not in x and 'cbhid' not in x and '|0|1' in x for x in r['rest']), f'Zieh-Animation laeuft trotz Neuzeichnen weiter {r}')
        r = await pg.evaluate("""() => { const h = activeHero(); T.fresh(); const out = [], bad = []; for(const k in STATUS){ if(h.status[k]) continue; const s0 = T.sig(); let s1, s2; try { h.status[k] = 3; renderHand(); s1 = T.sig(); s2 = T.fresh(); } catch(e){ delete h.status[k]; continue; } delete h.status[k]; T.fresh(); if(s0 !== s2) out.push(k); if(s1 !== s2) bad.push(k); } return {out, bad}; }""")
        ck(len(r['out']) > 0 and not r['bad'], f'Buffs/Debuffs, die Kartenzahlen aendern ({len(r["out"])}: {r["out"][:14]}), kommen alle an {r["bad"]}')
        ck(not pg.errs, f'keine JS-Fehler {pg.errs[:3]}'); await b.close()
    print('ERGEBNIS:', 'alles ok' if not fails else f'{len(fails)} Fehler'); sys.exit(bool(fails))
asyncio.run(main())
