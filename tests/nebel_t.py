"""Fog of War (Modifier): nirgends eine Zahl zum eingehenden Schaden, als Host und als Gast: Feld ueber den Helden (Treffer, Block, Burn/Bleed, Gift, Hex, Safeguard, Heal per hit), Absichten der Gegner, Tooltips, Angriffspfeile. Symbole bleiben. Gegenprobe ohne Fog: Zahlen da.
GAME=/tmp/x/g.html [OUT=ordner] python3 tests/nebel_t.py"""
import os, asyncio
__file__ = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'menues_t.py'); exec(open(__file__).read().replace('asyncio.run(main())', ''))
OUT = os.environ.get('OUT', '')
AUF = """([fog,fall,art])=>{ document.querySelectorAll('#biomeIntro').forEach(e=>e.remove()); hideOverlay(); S.difficulty='hard'; S.diffMods=fog?['fogOfWar']:['inflation']; if(art){ _seed=77; S.biome='mountain'; S.room=(S.room||0)+1; startFight(art); } }"""
LAGE = """(fall)=>{ heroList().forEach((h,i)=>{ h.block=fall==='block'?4:fall==='voll'?400:0; h.status={}; if(fall==='dot'||fall==='nurdot'){ h.status.burn=3; h.status.bleed=4; } if(fall==='gift') h.status.poison=5; h.hand=h.hand.filter(c=>c.key!=='hex'); if(fall==='hex') h.hand.push(newCard('hex')); if(fall==='wache'){ h.status.taunt=1; h.status.vowHeal=1; h.status.guardAvatar=1; } if(fall==='tot') h.hp=1; }); S.enemies.forEach(e=>{ if(fall==='nurdot') e.intent={type:'block',val:5}; }); refreshUI(); heroList().concat(S.enemies).forEach(u=>updateUnit(u)); updateIncoming(); }"""
LIES = """()=>{ const o=[]; for(const h of heroList()){ const b=h.el&&h.el.querySelector('.hudstack > .incoming:not(.dmgprev)'); o.push({w:'held '+h.id,t:b?b.textContent:'',tip:b&&b.dataset.tip||'',sym:b?b.querySelectorAll('svg,img').length:0,dpk:b?b.querySelectorAll('.dpk').length:0}); } for(const e of alive()){ const r=intentHTML(e), d=document.createElement('div'); d.innerHTML=(r&&r.html||''); const L=e.el.querySelector('.intent'); showAtkArrows(e); const a=document.getElementById('atkArrows'); o.push({w:'gegner '+e.key,t:(L?L.textContent:'')+' '+d.textContent+' '+(a?[...a.querySelectorAll('text')].map(x=>x.textContent).join():''),tip:((L&&L.dataset.tip)||'')+' '+(r&&r.tip||''),sym:1,dpk:0}); hideAtkArrows(); } return o; }"""
async def main():
    bad = []; n = 0
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--host-resolver-rules=MAP * ~NOTFOUND']); S = await koop(b); zahl = lambda s: any(c.isdigit() for c in s)
        for art in ('normal', 'elite'):
            for pg in S.values(): await pg.evaluate(AUF, [1, '', art])
            await asyncio.sleep(4.5)
            for fall in ('', 'block', 'voll', 'dot', 'gift', 'hex', 'wache', 'tot', 'nurdot'):
                for k, pg in S.items():
                    await pg.evaluate("document.querySelectorAll('#biomeIntro').forEach(e=>e.remove())"); await pg.evaluate(LAGE, fall); await pg.wait_for_timeout(250); L = await pg.evaluate(LIES)
                    for x in L:
                        n += 1
                        if zahl(x['t']) or zahl(x['tip']) or x['dpk']: bad.append(f"{k} {art} {fall or 'ohne'} {x['w']}: {x['t']!r} {x['tip'][:90]!r}")
                    if fall != 'nurdot' and not any(x['sym'] and x['w'].startswith('held') for x in L): print('  kein Angriff', k, art, fall)
                    if OUT and art == 'elite' and fall == 'dot': await pg.screenshot(path=f'{OUT}/fog_{k}.png')
        for k, pg in S.items():
            await pg.evaluate(AUF, [0, '', '']); await pg.evaluate(LAGE, 'dot')
            for _ in range(16):   # Anzeige folgt im naechsten Bild, unter Last spaeter
                await pg.wait_for_timeout(250); L = await pg.evaluate(LIES)
                if any(zahl(x['t']) for x in L if x['w'].startswith('held')): break
            if not any(zahl(x['t']) for x in L if x['w'].startswith('held')): bad.append(k + ': ohne Fog fehlen die Zahlen')
        await b.close()
    [print('FAIL', x) for x in sorted(set(bad))[:20]]; print('ERGEBNIS', f'{len(bad)} FAIL' if bad else 'alles ok', n, 'geprueft')
asyncio.run(main())
