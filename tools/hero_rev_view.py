#!/usr/bin/env python3
"""Vorschau der Helden-Entwuerfe (ev2/c30/hero_rev/*.js), ohne das Spiel zu veraendern.
  hero_rev_view.py still <key,key..> <out.png> [breite]           Ruhebild gross
  hero_rev_view.py strip <key> <clip|base> <out.png> [n] [t0:t1]  Einzelbildfolge eines Clips (Standard 10 Zeitpunkte)
  hero_rev_view.py film  <plan.json> <out.mp4>                    MP4 (plan: [{"key","clip","text","sec"}..])
  hero_rev_view.py fight <plan.json> <out.png>                    beide Figuren im echten Kampfbild (nur auf der Testseite eingesetzt)
Kopie des Spiels: GAME=/pfad/g.html (Standard /home/claude/src/game.html, wird nur gelesen)."""
import asyncio, base64, glob, json, os, subprocess, sys
from playwright.async_api import async_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); D = ROOT + '/ev2/c30/hero_rev/'
_FS = [D + 'core.js'] + sorted((x for x in glob.glob(D + '*.js') if os.path.basename(x) not in ("core.js", "hook.js", "snd.js", "servants.js", "spotlight.js")), key=lambda x: (not x.endswith('spirits.js'), x))
if os.environ.get('ONLY'): _FS = [x for x in _FS if os.path.basename(x)[:-3] in ['core'] + os.environ['ONLY'].split(',')]   # ONLY=gladiator,barbarian laedt nur diese Dateien
_OK = [f for f in _FS if subprocess.run(['node', '--check', f], capture_output=True).returncode == 0]   # gerade unfertige Dateien anderer Zeichner ueberspringen
if len(_OK) < len(_FS): print('uebersprungen (Syntaxfehler):', [os.path.basename(f) for f in _FS if f not in _OK])
JS = '\n'.join(open(f).read() for f in _OK)
UID = "let _u=0; window.UID=s=>{const x='_v'+(++_u); return s.replace(/id=\"([^\"]+)\"/g,(m,i)=>`id=\"${i}${x}\"`).replace(/url\\(#([^)]+)\\)/g,(m,i)=>`url(#${i}${x})`)};"
PAGE = '<!doctype html><meta charset="utf-8"><style>.plth{opacity:0}body{margin:0;background:#5f6b78;font:600 15px sans-serif;color:#fff}.c{display:inline-block;text-align:center;vertical-align:bottom;overflow:hidden;border-right:1px solid #4a5560;border-bottom:1px solid #4a5560}</style><body><script>' + UID + '</script><script>' + JS + '</script>'
SEEK = "(o)=>{for(const s of document.querySelectorAll('svg[data-hr]')){const t=+(s.dataset.t||0);[s,...s.querySelectorAll('[data-hp]')].forEach(e=>e.getAnimations().forEach(a=>{a.pause();a.currentTime=t*1000}))}}"
async def page(p, w, h, scale=1):
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); c = await b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=scale)
    pg = await c.new_page(); pg.on('pageerror', lambda e: print('PAGEERR', str(e)[:400])); pg.on('console', lambda m: m.type == 'error' and print('ERR', m.text[:300])); await pg.set_content(PAGE); return b, pg
async def main():
    a = sys.argv[1:]
    async with async_playwright() as p:
        if a[0] == 'still':
            ks = a[1].split(','); w = int(a[3]) if len(a) > 3 else 600; h = round(w * 200 / 190); b, pg = await page(p, w * min(4, len(ks)), h * ((len(ks) + 3) // 4))
            await pg.evaluate("([ks,w,h])=>{document.body.insertAdjacentHTML('beforeend',ks.map(k=>`<div class=c style='width:${w-1}px;height:${h-1}px'>${UID(HR_ART[k]).replace('width=\"150\" height=\"176\" viewBox=\"-13 -8 150 176\"',`width=\"${w}\" height=\"${h}\" viewBox=\"-33 -28 190 200\"`)}</div>`).join(''))}", [ks, w, h])
            await pg.wait_for_timeout(200); await pg.screenshot(path=a[2]); await b.close()
        elif a[0] == 'strip':
            k, cl, out = a[1:4]; N = int(a[4]) if len(a) > 4 else 10; rng = a[5] if len(a) > 5 else ''; cw = 380; ch = 400; cols = 5; b, pg = await page(p, cw * cols, ch * ((N + cols - 1) // cols))
            await pg.evaluate("""([k,cl,N,rng,cw,ch])=>{ const f=HR6.FIG[k], D=cl==='base'?f.T:f.clips[cl].D, [a,b]=rng?rng.split(':').map(Number):[0,D];
              for(let i=0;i<N;i++){ const t=a+(b-a)*i/(N-1), d=document.createElement('div'); d.className='c'; d.style.cssText=`width:${cw-1}px;height:${ch-1}px;position:relative`; d.innerHTML=`<span style='position:absolute;left:8px;top:6px;z-index:2'>${t.toFixed(2)} s</span>`+UID(HR_ART[k]).replace('width="150" height="176" viewBox="-13 -8 150 176"',`width="${cw}" height="${ch}" viewBox="-33 -28 190 200"`); document.body.appendChild(d); const s=d.querySelector('svg'); s.dataset.t=t; if(cl!=='base') HR6.play(s,cl,{hold:true}); if(cl==='morphIn'){ const q=k.slice(0,-1)+(k.slice(-1)-1), o=document.createElement('div'); o.innerHTML=UID(HR_ART[q]).replace('width="150" height="176" viewBox="-13 -8 150 176"',`width="${cw}" height="${ch}" viewBox="-33 -28 190 200"`); const os=o.firstChild; os.style.cssText+=';position:absolute;left:0;top:0'; d.insertBefore(os,s); s.style.position='relative'; os.dataset.t=t; HR6.swap(os,s,true); } }}""", [k, cl, N, rng, cw, ch])
            await pg.evaluate("(cl)=>{for(const s of document.querySelectorAll('svg[data-hr]')) [s,...s.querySelectorAll('[data-hp]')].forEach(e=>e.getAnimations().forEach(a=>{a.pause();a.currentTime=(a.animationName?(cl==='base'?1:0):1)*s.dataset.t*1000}))}", cl)
            await pg.wait_for_timeout(200); await pg.screenshot(path=out); await b.close()
        elif a[0] == 'film': await film(p, json.load(open(a[1])), a[2])
        elif a[0] == 'fight': await fight(p, json.load(open(a[1])), a[2])
ENC = """async(o)=>{ const im=window.IM, bmp=async i=>createImageBitmap(im[i]);   /* Bilder erst bei Bedarf dekodieren, sonst reicht der Speicher nicht */
 const c=document.createElement('canvas'); c.width=o.w; c.height=o.h; const x=c.getContext('2d'); x.drawImage(await bmp(0),0,0); const st=c.captureStream(o.fps);
 const mt=['video/mp4;codecs=avc1.640028','video/mp4;codecs=avc1.42E01F','video/mp4'].find(m=>MediaRecorder.isTypeSupported(m)); const mr=new MediaRecorder(st,{mimeType:mt,videoBitsPerSecond:5e6}), ch=[]; mr.ondataavailable=e=>ch.push(e.data);
 const done=new Promise(r=>mr.onstop=r); mr.start(); const t0=performance.now(); await new Promise(r=>{ let last=-1; const k=async()=>{ const i=Math.floor((performance.now()-t0)/1000*o.fps); if(i>=im.length){ r(); return; } if(i!==last){ last=i; const b=await bmp(i); x.drawImage(b,0,0); b.close(); } setTimeout(k,1000/o.fps/2); }; k(); }); mr.stop(); await done;
 const buf=new Uint8Array(await new Blob(ch).arrayBuffer()); let s=''; for(let i=0;i<buf.length;i+=32768) s+=String.fromCharCode(...buf.subarray(i,i+32768)); return [mt,btoa(s)]; }"""
FILM = """(o)=>{ const big=(s,w,h)=>s.replace('width="150" height="176"',`width="${w}" height="${h}"`); document.body.style.cssText='margin:0;width:960px;height:640px;overflow:hidden;position:relative;background:#26323a '+(o.bg?`url(data:image/png;base64,${o.bg}) center/cover`:'');
  const st=window.ST={segs:o.plan}; document.body.insertAdjacentHTML('beforeend','<div id=A style="position:absolute;left:90px;top:62px;width:460px;height:540px"></div><div id=B style="position:absolute;left:735px;top:368px;width:150px;height:176px"></div><div id=T style="position:absolute;left:0;right:0;top:14px;text-align:center;font:700 26px Georgia,serif;text-shadow:0 2px 4px #000,0 0 8px #000"></div><div style="position:absolute;left:660px;width:300px;top:575px;text-align:center;font:600 15px sans-serif;text-shadow:0 1px 3px #000">game size</div>');
  window.SEG=(i,abs)=>{ const g=o.plan[i]; T.textContent=g.text; window.CUR=[]; for(const [id,w,h] of [['A',460,540],['B',150,176]]){ const el=document.getElementById(id); el.innerHTML=''; const mk=k=>{ el.insertAdjacentHTML('beforeend',big(UID(HR_ART[k]),w,h)); const s=el.lastElementChild; s.style.position='absolute'; s.style.left=0; s.style.top=0; CUR.push(s); return s; };
      const old=g.from!=null?mk(g.from):null, s=mk(g.key); BASE(abs); if(old) HR6.swap(old,s,g.up!==false); else if(g.clip) HR6.play(s,g.clip,{hold:g.clip==='death'}); } };
  window.BASE=abs=>CUR.forEach(s=>s.querySelectorAll('[data-hp]').forEach(e=>e.getAnimations().forEach(a=>{ if(a.animationName){ a.pause(); a.currentTime=abs*1000; } })));
  window.SEEK=(t,abs)=>{ BASE(abs); CUR.forEach(s=>[s,...s.querySelectorAll('[data-hp]')].forEach(e=>e.getAnimations().forEach(a=>{ if(!a.animationName){ a.pause(); const d=a.effect.getComputedTiming().duration, h=a.effect.getTiming().fill==='forwards'; a.currentTime=h?Math.min(t*1000,d-.01):t*1000; } }))); }; }"""
async def film(p, plan, out, fps=20):
    b, pg = await page(p, 960, 640); bgf = os.environ.get('BG'); bg = base64.b64encode(open(bgf, 'rb').read()).decode() if bgf else ''
    await pg.evaluate(FILM, dict(plan=plan, bg=bg)); fr = []; ab = 0
    for i, g in enumerate(plan):
        await pg.evaluate("([i,t])=>SEG(i,t)", [i, ab])
        for k in range(round(g['sec'] * fps)):
            await pg.evaluate("([t,a])=>SEEK(t,a)", [k / fps, ab + k / fps]); fr.append(base64.b64encode(await pg.screenshot(type='jpeg', quality=90)).decode())
        ab += g['sec']
    e = await pg.context.new_page(); await e.goto('about:blank'); await e.evaluate("()=>{window.IM=[]}")
    for q in range(0, len(fr), 50): await e.evaluate("async f=>{ for(const s of f) IM.push(await (await fetch('data:image/jpeg;base64,'+s)).blob()); }", fr[q:q + 50])
    mt, d = await e.evaluate(ENC, dict(fps=fps, w=960, h=640)); open(out, 'wb').write(base64.b64decode(d)); print(out, mt, len(fr), 'Bilder', len(d) * 3 // 4 // 1024, 'KB'); await b.close()
FIGHT = """async(o)=>{ OPT.speed=50; OPT.tips=0; hideTitle(); const roles=Object.fromEntries(o.party.map(id=>[id,'host'])); dispatch({t:'start', seed:o.seed||101, roles, party:o.party, specs:Object.fromEntries(o.party.map((id,i)=>[id,(o.specs||[])[i]||SPECS[clsOf(id)][0].id])), mode:'solo'}); await new Promise(r=>setTimeout(r,300));
 S.phase='fight'; S.formation=S.party.slice(); hideAllScreens(); S.biome=o.biome; S.affix=Object.keys(AFFIXES).find(k=>AFFIXES[k].biome===o.biome)||S.affix; S.biomeIdx=1; S.room=3; S.fight=2; S.biomeFor=3; document.querySelectorAll('#overlay,#banner,#biomeIntro').forEach(e=>e.classList.remove('show')); startFight('normal'); }"""
async def game(p, plan, w=1280, h=720, scale=1):
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); c = await b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=scale)
    for u in ('**/*workers.dev/**', '**/unpkg.com/**'): await c.route(u, lambda r: r.abort())
    await c.add_init_script("try{ localStorage.setItem('dc-tips', JSON.stringify({v:1, seen:[], intro:[], off:true, tutAsked:true, tutDone:true})); }catch(e){}")
    pg = await c.new_page(); pg.on('pageerror', lambda e: print('PAGEERR', str(e)[:300])); await pg.goto('file://' + os.environ.get('GAME', '/home/claude/src/game.html')); await pg.wait_for_timeout(1500); await pg.evaluate(FIGHT, plan); await pg.wait_for_timeout(4500); await pg.add_script_tag(content=JS); return b, pg
SWAP = """(o)=>{ const out=[]; heroList().forEach(h=>{ const k=h.spec==='acolyte'?'acolyte_'+(o.stage||0):h.spec, sp=h.el.querySelector('.sprite'), old=sp.querySelector(':scope > svg'); if(!HR_ART[k]) return; const d=document.createElement('div'); d.innerHTML=svgUid(HR_ART[k]); const s=d.firstChild; old.replaceWith(s); if(o.dead&&o.dead.includes(h.spec)) HR6.play(s,'death',{end:true,hold:true}); else if(o.clip) HR6.play(s,o.clip[h.spec]||''); out.push(k); }); return out; }"""
async def fight(p, plan, out):
    b, pg = await game(p, plan, scale=plan.get('scale', 1)); 
    if plan.get('bgonly'): await pg.add_style_tag(content='.unit,#hand,#hud,button,.hudBtn,#endTurn,.pile,[id*=pile],[id*=Pile],#party,#partyBar,#topbar{visibility:hidden!important}'); await pg.wait_for_timeout(300)
    else: print(await pg.evaluate(SWAP, plan)); await pg.wait_for_timeout(plan.get('wait', 700))
    await pg.screenshot(path=out); await b.close()
asyncio.run(main())
