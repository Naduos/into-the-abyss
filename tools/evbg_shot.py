"""Event-Kampfhintergrund im echten Kampf fotografieren, ohne neu zu bauen: laedt die gebaute HTML, setzt die Szenendatei von der Platte ein und startet den passenden Event-Kampf mit 4 Helden.
python3 tools/evbg_shot.py evforge --html /tmp/x/g.html --out bilder/evbg [--klein] [--leer] [--zeiten 0,1.5,3] [--zoom x,y,b,h]
  --klein: dazu 4:3 (1280x960); --leer: dazu ohne Figuren und Anzeigen; --zeiten: mehrere Zeitpunkte; --zoom: Ausschnitt in Szenenpunkten (1280x470), 3-fach"""
import argparse, asyncio, os
from playwright.async_api import async_playwright
a = argparse.ArgumentParser(); a.add_argument('--start'); a.add_argument('id'); a.add_argument('--html', required=True); a.add_argument('--out', default='bilder/evbg'); a.add_argument('--klein', action='store_true'); a.add_argument('--leer', action='store_true'); a.add_argument('--zeiten', default='0'); a.add_argument('--zoom'); a.add_argument('--biom'); A = a.parse_args()
BI = dict(evforge='mountain', evarena='desert', evspirit='forest', evcamp='forest', evbargain='night', evmanor='night', evattic='night', evbell='night', evcrystal='mountain', evavalanche='mountain', evoasis='desert', evcaravan='desert')
START = {'evforge': "startFight('smith')", 'evarena': "S.arena='medium',startFight('elite')", 'evspirit': "ev2Fight({ev:'hunt',spirit:'wolf',list:HUNT_FIGHTS.wolf.list,special:null})", 'evcamp': "ev2Fight({ev:'rob',list:POACHERS.map(bt=>({bt})),special:null})",
 'evbargain': "ev2Fight({ev:'demon',list:[{t:'demon'}],special:{name:EV_DEMON.name,desc:EV_DEMON.desc},elite:true})", 'evmanor': "ev2Fight({ev:'haunt',list:['shade','moaningwraith','banshee','gravehexer'].map(bt=>({bt})),special:null})",
 'evattic': "ev2Fight({ev:'attic',list:[{be:'phantomduel',hpMul:1.3},{mn:'imp'},{mn:'imp'}],special:{name:'The Master of the House',desc:''},elite:true})", 'evbell': "ev2Fight({ev:'bell',list:[{be:'bellwarden'},{be:'thebell'}],special:{name:'The Bell Warden',desc:''},elite:true})",
 'evcrystal': "ev2Fight({ev:'smash',list:[{t:'giant'}],special:{name:'Crystal Giant',desc:''},elite:true})", 'evavalanche': "ev2Fight({ev:'wait',list:BIOMES.mountain.normals.slice(0,3).map(bt=>({bt})),special:null})", 'evoasis': "ev2Fight({ev:'linger',list:[{bt:'scarabshield'},{bt:'broodworm'},{mn:'scarab'}],special:null})", 'evcaravan': "ev2Fight({ev:'escort',list:[{bt:'scarabshield'},{bt:'broodworm'},{mn:'scarab'}],special:null})"}
async def main():
    os.makedirs(A.out, exist_ok=True); fehler = []
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--host-resolver-rules=MAP * ~NOTFOUND'])
        for name, (w, h) in dict(gross=(1896, 941), **({'klein': (1280, 960)} if A.klein else {})).items():
            pg = await b.new_page(viewport={'width': w, 'height': h}); pg.on('pageerror', lambda e: fehler.append(str(e)[:200])); pg.on('console', lambda m: m.type == 'error' and 'ERR_' not in m.text and fehler.append(m.text[:200]))
            await pg.add_init_script("localStorage.setItem('dc-tips', JSON.stringify({v:1,seen:[],intro:[],off:true,tutAsked:true,tutDone:true}))"); await pg.goto('file://' + os.path.abspath(A.html)); await pg.wait_for_timeout(1500)
            src = open(f'/home/claude/dev/ev2/c30/evbg/{A.id}.js', encoding='utf-8').read()
            await pg.evaluate("s=>{ (0,eval)('{'+s+'}'); EVWALL.css(); }", src)
            await pg.evaluate("dispatch({t:'start', seed:7, roles:Object.fromEntries(['mage','ranger','brawler','knight'].map(i=>[i,'host'])), party:['mage','ranger','brawler','knight'], specs:{knight:'templar'}, mode:'solo'})"); await pg.wait_for_timeout(1500)
            await pg.evaluate("([bi,st])=>{ document.querySelectorAll('#biomeIntro').forEach(e=>e.remove()); hideOverlay(); S.biome=bi; S.room=5; S.biomeFor=5; (0,eval)(st); }", [A.biom or BI[A.id], A.start or START[A.id]])
            await pg.wait_for_timeout(5000); await pg.evaluate("document.querySelectorAll('#biomeIntro').forEach(e=>e.remove())"); print(name, await pg.evaluate("({wand:document.querySelector('#wall').dataset.bgvar, boden:document.querySelector('#floor').className, worker:WANDBILD.an, gegner:S.enemies.map(e=>e.name).join(), helden:heroList().length})"))
            for _ in range(10):   # Tipps wegklicken
                await pg.evaluate("[...document.querySelectorAll('button')].filter(b=>/^Got it$/i.test(b.textContent.trim())&&b.offsetParent).forEach(b=>b.click())"); await pg.wait_for_timeout(500)
            t0 = 0
            for t in map(float, A.zeiten.split(',')):
                await pg.wait_for_timeout(max(0, int((t - t0) * 1000))); t0 = t; await pg.screenshot(path=f"{A.out}/{A.id}_{name}{'' if t == 0 else '_t' + str(t)}.png")
            if A.leer: await pg.add_style_tag(content='#arena .unit *,#arena .unit,#ltFx .lt-r,#heroSide,#playerSide,#enemySide,#hand,#hud,.unit,.topbar,#top,#dock{visibility:hidden!important}'); await pg.wait_for_timeout(300); await pg.screenshot(path=f'{A.out}/{A.id}_{name}_leer.png')
            if A.zoom:
                x, y, bw, bh = map(float, A.zoom.split(',')); r = await pg.evaluate("(()=>{ const r=document.querySelector('#wall svg, #wall canvas').getBoundingClientRect(); return [r.left,r.top,r.width/1280,r.height/470]; })()"); z = await b.new_page(viewport={'width': int(bw * r[2] * 3), 'height': int(bh * r[3] * 3)}); png = await pg.screenshot(clip={'x': r[0] + x * r[2], 'y': r[1] + y * r[3], 'width': bw * r[2], 'height': bh * r[3]})
                import io; from PIL import Image; im = Image.open(io.BytesIO(png)); im.resize((im.width * 3, im.height * 3), Image.LANCZOS).save(f'{A.out}/{A.id}_{name}_zoom.png')
            await pg.close()
        await b.close()
    print('Fehler', fehler[:6])
asyncio.run(main())
