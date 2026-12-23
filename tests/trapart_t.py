#!/usr/bin/env python3
"""Fallen zu Füßen des Gegners (ev2/c30/trapart.js): legen, stapeln, auslösen, Mehrfach, Köder bleibt, Tod, Tooltip, Koop-Abgleich, Tempo.
usage: GAME=/tmp/x/g.html python3 tests/trapart_t.py"""
import asyncio, os, re, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'tools'))
import hero_atk_view as V
from playwright.async_api import async_playwright
OK = []; FAIL = []
def chk(n, ok, i=''): (OK if ok else FAIL).append(n); print('ok  ' if ok else 'FAIL', n, '' if ok else str(i)[:400])
CNT = "i=>{ const u=EE[i||0].el; return {f:u.querySelectorAll('.c3traps .c3trap:not(.gone)').length, all:u.querySelectorAll('.c3trap').length, b:u.querySelectorAll('.c3trapb').length, box:u.querySelectorAll('.c3traps').length, tips:[...u.querySelectorAll('.c3trap')].map(x=>x.dataset.tip)}; }"
async def main():
    o = {'party': ['assassin', 'mage'], 'specs': ['thief'], 'foes': ['oakshield', 'dewlily', 'moaningwraith']}
    async with async_playwright() as p:
        b, pg = await V.open_game(p, o); err = []; pg.on('pageerror', lambda e: err.append(str(e)[:200])); pg.on('console', lambda m: m.type == 'error' and 'ERR_' not in m.text and err.append(m.text[:200]))
        async def go(ms):
            while ms > 0: await pg.evaluate('s=>CLK.step(s)', min(33.3, ms)); ms -= 33.3
        J = pg.evaluate; await J("()=>{ window.HH=heroList()[0]; window.EE=S.enemies.filter(e=>!e.dead); window.KK=Object.keys(C3_TRAPS); }"); K = await J('()=>KK')
        chk('jede Falle hat eine Zeichnung', await J("()=>KK.every(k=>TRAPART.D[k])"), K)
        await J("()=>{ const e=document.createElement('div'); document.body.appendChild(e); window.SV=KK.map(k=>{ e.innerHTML=C3_TRAP_SVG(k); return e.querySelectorAll('path').length; }); e.remove(); }"); chk('Symbol je Falle', await J('()=>SV.every(x=>x>2)'))
        for k in K:
            await J("k=>c3SetTrap(HH,EE[0],k,{n:9,m:2,q:20})", k); await go(700); a = await J(CNT); chk(f'{k} liegt', a['f'] == 1 and a['b'] == 1 and '(Trap)' in (a['tips'][0] or ''), a)
            hp = await J("()=>EE[0].hp"); await J("()=>{ window.DONE=0; c3TrapsFire(EE[0],{dmg:5,atk:'normal'}).then(r=>DONE=1); }"); t = 0
            while not await J('()=>DONE') and t < 3000: await go(33.3); t += 33.3
            await go(700); a = await J(CNT); chk(f'{k} löst aus und ist weg', a['all'] == 0 and a['b'] == 0 and 480 <= t <= 700, (a, t))
        await J("()=>{ c3SetTrap(HH,EE[0],'tripwire',{n:9}); c3SetTrap(HH,EE[0],'tripwire',{n:9}); }"); await go(500); a = await J(CNT); chk('gestapelt: ein Bild, Wert addiert', a['f'] == 1 and '18' in a['tips'][0], a)
        await J("()=>KK.forEach(k=>c3SetTrap(HH,EE[0],k,{n:3,m:2,q:20}))"); await go(900); a = await J(CNT); chk('alle Arten zugleich', a['f'] == len(K), a)
        v = await J("()=>({v:[...EE[0].el.querySelectorAll('.c3trap')].filter(e=>getComputedStyle(e).visibility!=='hidden').length, t:EE[0].el.innerText.replace(/\\s+/g,' ')})"); chk('höchstens fünf sichtbar, Zahl am Statussymbol', v['v'] == 5 and re.search(r'\b%d\b' % len(K), v['t']), v)
        ov = await J("()=>{ const nm=[...EE[0].el.querySelectorAll('*')].filter(e=>e.children.length<3&&(e.textContent||'').trim().startsWith('Oakshield')).pop().getBoundingClientRect(); return [...EE[0].el.querySelectorAll('.th')].map(e=>Math.round(e.getBoundingClientRect().bottom-nm.top)); }"); chk('keine Falle über dem Namen', max(ov) <= 12, ov)
        await J("()=>{ window.DONE=0; c3TrapsFire(EE[0],{dmg:5,atk:'aoe'}).then(r=>DONE=1); }"); seen = []; t = 0
        while not await J('()=>DONE') and t < 12000: await go(100); t += 100; seen.append(await J("()=>EE[0].el.querySelectorAll('.c3trap').length"))
        await go(1500); a = await J(CNT); chk('nacheinander ausgelöst, die übrigen warten sichtbar', sorted(set(seen), reverse=True)[:1] == [len(K)] and len(set(seen)) >= len(K) - 1, seen); chk('Köder bleibt bei Flächenangriff', a['f'] == 1 and 'Decoy' in a['tips'][0], a)
        r = await J("()=>{ const e=EE[0].el.querySelector('.th').getBoundingClientRect(), t=document.elementFromPoint(e.left+e.width/2,e.top+e.height/2), q=t&&t.closest('[data-tip]'); return q&&q.dataset.tip; }"); chk('Tooltip beim Drüberfahren', r and 'Decoy Chest' in r, r)
        await J("()=>{ EE[1].c3traps=[{k:'beartrap',by:HH.id,n:9,m:2},{k:'spring',by:HH.id,n:9,m:2}]; updateUnit(EE[1]); }"); await go(100); a = await J(CNT, 1); chk('aus dem Spielstand (Koop): liegen ohne Wurf', a['f'] == 2, a)
        await J("()=>{ EE[1].c3traps=[]; updateUnit(EE[1]); }"); await go(700); a = await J(CNT, 1); chk('Spielstand ohne Fallen räumt ab', a['all'] == 0, a)
        g = await J("()=>{ c3SetTrap(HH,EE[2],'beartrap',{n:9,m:2}); const f=EE[2].el.querySelector('.fly-gr').getBoundingClientRect(), b=EE[2].el.querySelector('.c3traps').getBoundingClientRect(); return b.top-f.top; }"); chk('Flieger: Falle auf dem Boden', abs(g + 5) < 8, g)
        await J("()=>{ c3SetTrap(HH,EE[1],'house',{n:9,m:2}); }"); await go(500); await J("()=>{ EE[1].hp=0; killEnemy(EE[1]); }"); await go(1200); a = await J("()=>[EE[1].el&&EE[1].el.isConnected?EE[1].el.querySelectorAll('.c3trap').length:0,EE[1].dead,EE[1].hp,EE[1].block,(EE[1].c3traps||[]).length]"); chk('Tod räumt die Fallen ab', a[0] == 0, a)
        n0 = await J("()=>document.getAnimations().filter(a=>a.playState==='running').length"); await go(8000); chk('Ruheregung hinterlässt nichts', await J("()=>[...TRAPART.ALL].every(q=>(q.an||[]).length<14)"))
        await J("()=>{ HH.c3traps=[{k:'tripwire',by:HH.id,n:9,omE:1}]; c3TrapRender(HH); }"); await go(100); chk('Falle am Helden', await J("()=>HH.el.querySelectorAll('.c3traps .c3trap').length===1&&HH.el.querySelectorAll('.c3trapsB').length===1"))
        chk('keine Fehler', not err, err); await b.close()
    print(len(OK), 'ok,', len(FAIL), 'nicht'); sys.exit(1 if FAIL else 0)
asyncio.run(main())
