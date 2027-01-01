"""Zeigt die Event-Entwuerfe im echten Ingame-Aufbau. Aufruf: zeigen_fnm.py <spiel.html> <magpie|portrait|giantscales> <ausgabe.png> [video.webm]
Video: Uhr wird Bild fuer Bild gesetzt (25 B/s, 5 s)."""
import asyncio, glob, sys, os, subprocess, shutil, tempfile
from playwright.async_api import async_playwright
GAME, T, OUT = sys.argv[1:4]; VID = sys.argv[4] if len(sys.argv) > 4 else None
BI = {'magpie': ('forest', 0), 'portrait': ('night', 1), 'giantscales': ('mountain', 2)}[T]
JS = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'events_fnm.js')
SETUP = """async([t,b,i])=>{ dispatch({t:'start',seed:5,roles:{knight:'host',mage:'host'},party:['knight','mage'],specs:{knight:'templar',mage:'elemental'},mode:'solo'}); await new Promise(r=>setTimeout(r,1200));
 document.getElementById('biomeIntro')?.classList.remove('show'); S.biome=b; S.biomeIdx=i; S.biomeOk={}; S.room=6; S.phase='map';
 for(const [n,h] of heroList().entries()){ h.gold=86+n*37; h.maxHp+=i*6; h.hp=h.maxHp-9-n*5; for(let k=0;k<3;k++) h.deck.push({...h.deck[k],id:'x'+n+k}); if(!h.gems.length) h.gems.push({id:'gx'+n,type:'damage',tier:2}); }
 S.phase='event'; S.event={type:t,upgrades:0,tries:0,stage:'roll',mods:[]}; window.__e=''; try{ev2Init(S.event)}catch(e){window.__e=String(e)} refreshUI(); try{showEvent()}catch(e){window.__e+=String(e)}
 return S.phase+' '+window.__e; }"""
MEAS = """()=>{const q=s=>[...document.querySelectorAll('#roomScreen '+s+', .evx-ui '+s)];const r=e=>{const b=e.getBoundingClientRect();return [b.left,b.top,b.right,b.bottom].map(Math.round).join(',')};
 return {story:q('.evx-story').slice(0,1).map(r), cards:[...new Set(q('.ev2-obj'))].map(e=>r(e)+(e.scrollHeight>e.clientHeight+2||e.scrollWidth>e.clientWidth+2?' UEBERLAUF':'')), note:q('.evx-note').slice(0,1).map(r), scroll:q('.ev2-scroll').slice(0,1).map(e=>e.scrollHeight+'/'+e.clientHeight)}}"""
async def main():
  async with async_playwright() as p:
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--host-resolver-rules=MAP * ~NOTFOUND'])
    try:
      c = await b.new_context(viewport={'width': 1280, 'height': 720})
      await c.add_init_script("try{localStorage.setItem('dc-tips', JSON.stringify({v:1, seen:[], intro:[], tutAsked:true, tutDone:true}))}catch(e){}")
      pg = await c.new_page(); pg.on('pageerror', lambda e: print('ERR', str(e)[:200]))
      await pg.goto('file://' + GAME); await pg.wait_for_function("typeof dispatch==='function'"); await pg.wait_for_timeout(1000)
      await pg.add_script_tag(path=JS); print(await pg.evaluate(SETUP, [T, BI[0], BI[1]])); await pg.wait_for_timeout(1400)
      await pg.evaluate("document.querySelectorAll('.evx-bg svg').forEach(s=>s.setCurrentTime(.6))"); await pg.screenshot(path=OUT); print(await pg.evaluate(MEAS))
      if VID:
        d = tempfile.mkdtemp(); await pg.evaluate("document.querySelectorAll('.evx-bg svg').forEach(s=>s.pauseAnimations())")
        for k in range(125):
          t = k / 25; await pg.evaluate("t=>{document.querySelectorAll('.evx-bg svg').forEach(s=>s.setCurrentTime(t));document.querySelector('.evx-bg').getAnimations({subtree:true}).forEach(a=>{a.pause();a.currentTime=t*1000})}", t)
          await pg.screenshot(path=f'{d}/{k:03d}.jpg', type='jpeg', quality=95)
        ff = shutil.which('ffmpeg') or glob.glob(os.path.expanduser('~/.cache/ms-playwright/ffmpeg-*/ffmpeg-linux'))[0]   # kleines ffmpeg von Playwright: nur mjpeg rein, vp9 raus
        data = b''.join(open(f, 'rb').read() for f in sorted(glob.glob(d + '/*.jpg')))
        subprocess.run([ff, '-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', '25', '-i', 'pipe:0', '-c:v', 'libvpx-vp9', '-pix_fmt', 'yuv420p', '-crf', '22', '-b:v', '0', '-deadline', 'good', '-cpu-used', '5', '-threads', '2', VID], input=data, check=True); shutil.rmtree(d)
    finally: await b.close()
asyncio.run(main())
