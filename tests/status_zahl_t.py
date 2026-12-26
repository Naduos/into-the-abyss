"""26.12.: Zahl auf den Status-Kacheln = echter Wert, laufend geprueft (Kampf mit Dreamweaver, Karten, Zugende, Gegnerzug).
Dazu: Dream steigt nie ohne Ursache. AFFIX=naturesHealing halbiert alle 5 Runden wirklich.
Aufruf: GAME=/tmp/x/g.html SEED=3 python3 tests/status_zahl_t.py"""
import asyncio, os, sys
from playwright.async_api import async_playwright
GAME=os.environ.get('GAME','/tmp/x/g.html'); SEED=int(os.environ.get('SEED','3')); BIOM=os.environ.get('BIOM','forest'); ART=os.environ.get('ART','normal')
JS="""async ([seed, biom, art, affix]) => { const W = m => new Promise(r => setTimeout(r, m)), out = {falsch:{}, geprueft:0, runden:0};
 dispatch({t:'start', seed, roles:{eldritch:'host', knight:'host', singer:'host'}, party:['eldritch','knight','singer'], specs:{eldritch:'dreamweaver', knight:'templar', singer:'melody'}, mode:'solo'}); await W(1500); S.biome = biom; if(affix) S.affix = affix; S.room = 3; startFight(art); await W(3500); OPT.speed = 3;
 const alt = new Map(); let log = []; const plus = new Map(), war = new Map(); out.halb = 0; { const _a = applyStatus; applyStatus = function(u, k, n){ if(!PREVIEW && k === 'dream') { log.push('+' + n + ' ' + u.id + '@' + S.phase); plus.set(u.id, (plus.get(u.id) || 0) + n); } return _a.apply(this, arguments); }; }
 const pruef = setInterval(() => { if(PREVIEW) return; for(const u of [...(S.enemies || [])]){ if(u.dead || !u.el || !u.el.isConnected) continue; { const d = u.status.dream || 0, v = war.get(u.id) || 0; if(d > v + 2 * (plus.get(u.id) || 0)) out.falsch['Dream steigt ohne Ursache ' + v + ' auf ' + d] = {n:1, log:log.slice(-6).join(' ')}; if(v > 1 && d === Math.floor(v / 2)) out.halb++; war.set(u.id, d); plus.set(u.id, 0); } for(const k of ['dream', 'weak', 'vulnerable', 'poison', 'burn', 'ice', 'mark', 'strength']){ const w = u.status[k] || 0, L = [...u.el.querySelectorAll('.status.s-' + k)]; const id = u.id + k; if(!w){ alt.delete(id); continue; } const e = L[0]; if(e) out.geprueft++; if(k === 'dream' && w && !e) out.ohne = (out.ohne || 0) + 1; const z = e ? ([...e.childNodes].filter(x => x.nodeName !== 'svg').map(x => x.textContent).join(' ').match(/\\d+/) || [''])[0] : 'versteckt'; const ok = !e || z === String(w) || z === ''; const a = alt.get(id); if(ok){ alt.delete(id); } else if(!a || a.z !== z || a.w !== w) alt.set(id, {z, w, t:performance.now()}); else if(performance.now() - a.t > 700 && !a.m){ a.m = 1; const q = k + ' zeigt ' + z + ' statt ' + w + ' Phase ' + S.phase; out.falsch[q] = {n:(out.falsch[q] || {n:0}).n + 1, log:k === 'dream' ? log.slice(-6).join(' ') : '', html:e.outerHTML.slice(0, 160)}; } } } }, 60);
 const t0 = performance.now(); while(performance.now() - t0 < 50000){ if(S.phase !== 'hero' || busy()){ await W(80); if(S.phase === 'won' || S.phase === 'reward' || !S.enemies.some(e => !e.dead)) break; continue; }
  S.enemies.forEach(e => { e.maxHp = 9999; e.hp = Math.max(e.hp, 5000); if((e.status.dream || 0) > 8) e.status.dream = 0, updateUnit(e); }); heroList().forEach(h => { h.hp = h.maxHp; }); let n = 0;
  for(const h of heroList()){ if(h.dead || h.turnDone) continue; for(let k = 0; k < 3; k++){ const c = h.hand.find(c => !cardD(c).unplayable && c.t !== 'curse' && stats(c).cost <= h.energy); if(!c || S.phase !== 'hero') break; const e = S.enemies.find(e => !e.dead); dispatch({t:'play', h:h.id, card:c.id, target:cardD(c).type === 'attack' ? e.id : (cardD(c).allyTarget ? h.id : e.id)}); await W(60); while(busy()) await W(30); n++; } }
  await W(300); out.runden++; for(const h of heroList()) if(!h.turnDone && !h.dead) dispatch({t:'end', h:h.id}); await W(500); }
 clearInterval(pruef); return out; }"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--host-resolver-rules=MAP * ~NOTFOUND']); pg=await b.new_page(viewport={'width':1280,'height':720}); er=[]; pg.on('pageerror',lambda e: er.append(str(e)[:200]))
        await pg.add_init_script("try{localStorage.setItem('dc-tips', JSON.stringify({v:1,seen:[],intro:[],off:true,tutAsked:true,tutDone:true}))}catch(e){}")
        await pg.goto('file://'+GAME); await pg.wait_for_timeout(2500); r=await pg.evaluate(JS,[SEED,BIOM,ART,os.environ.get('AFFIX','')]); await b.close()
        print('Runden',r['runden'],'halbiert',r['halb'],'geprueft',r['geprueft'],'ohne Kachel',r.get('ohne',0),er[:2])
        for k,v in r['falsch'].items(): print('FAIL',k,v)
        print('ERGEBNIS','alles ok' if not r['falsch'] and r['geprueft'] else 'Fehler'); sys.exit(1 if r['falsch'] or not r['geprueft'] else 0)
asyncio.run(main())
