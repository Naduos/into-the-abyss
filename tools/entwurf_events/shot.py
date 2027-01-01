"""Entwurf ansehen: python3 shot.py <derby|bureau> [--scene] [--guess] [--t 0,1.2,..] [--gif name] [--out pfad]"""
import asyncio, sys, io, os, argparse
from playwright.async_api import async_playwright
from PIL import Image
D=os.path.dirname(os.path.abspath(__file__)); a=argparse.ArgumentParser()
a.add_argument('ev'); a.add_argument('--scene',action='store_true'); a.add_argument('--guess',action='store_true'); a.add_argument('--t',default='4'); a.add_argument('--gif'); a.add_argument('--race',action='store_true'); a.add_argument('--dur',type=float,default=5); a.add_argument('--out',default='/tmp/evB/o.png'); a.add_argument('--icons',action='store_true'); a.add_argument('--w',type=int,default=1280); a.add_argument('--n',type=int,default=60); a.add_argument('--z',type=float,default=1); o=a.parse_args()
B={'derby':('desert',2),'bureau':('citadel',2)}[o.ev]
SETT="t=>{for(const a of document.getAnimations()){const e=a.effect&&a.effect.target;if(e&&e.closest&&e.closest('#roomScreen')){a.pause();a.currentTime=t*1000-0}}}"
SETT="""t=>{for(const a of document.getAnimations()){const e=a.effect&&a.effect.target;if(e&&e.closest&&e.closest('#roomScreen')){const d=a.effect.getTiming(); a.pause(); if(d.iterations===Infinity) a.currentTime=t*1000+20000; else a.currentTime=(a.animationName||'').startsWith('dbGo')?t*1000:1e5}}}"""
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--host-resolver-rules=MAP * ~NOTFOUND'])
    c=await b.new_context(viewport={'width':1280,'height':720},device_scale_factor=o.z); await c.add_init_script("try{localStorage.setItem('dc-tips', JSON.stringify({v:1, seen:[], intro:[], tutAsked:true, tutDone:true}))}catch(e){}")
    pg=await c.new_page(); pg.on('pageerror',lambda e:print('ERR',str(e)[:300])); await pg.goto('file:///tmp/evB/g.html'); await pg.wait_for_function("typeof dispatch==='function'"); await pg.wait_for_timeout(1300)
    for s in ['derby_dc.js','bureau_dc.js','events_dc.js']:
      if os.path.exists(D+'/'+s): await pg.add_script_tag(path=D+'/'+s)
    print(await pg.evaluate("""async([t,bi,ix,guess,race])=>{ dispatch({t:'start',seed:5,...(guess?{roles:{brawler:'host',knight:'host',mage:'host',singer:'host'},party:['knight','mage','brawler','singer'],specs:{knight:'templar',mage:'elemental',brawler:'knockout',singer:'dissrapper'}}:{roles:{knight:'host',mage:'host'},party:['knight','mage'],specs:{knight:'templar',mage:'elemental'}}),mode:'solo'}); await new Promise(r=>setTimeout(r,1500)); document.getElementById('biomeIntro')?.classList.remove('show');
      S.biome=bi; S.biomeIdx=ix; S.room=6; S.biomeOk={}; S.phase='map'; const H=heroList(); H[0].gold=94; H[1].gold=71; H[0].hp=Math.round(H[0].maxHp*.8); H[1].hp=Math.round(H[1].maxHp*.9);
      if(window.DCDECK) DCDECK(); S.phase='event'; S.event={type:t,upgrades:0,tries:0,stage:'roll',mods:[]}; ev2Init(S.event); refreshUI(); try{showEvent()}catch(e){}; if(guess) DBPICK(); if(race) DBRACE(); return 'ok'}""",[o.ev,B[0],B[1],o.guess,o.race]))
    await pg.wait_for_timeout(700)
    await pg.evaluate("[...document.querySelectorAll('button')].filter(b=>b.textContent.trim()==='Got it').forEach(b=>b.click())"); await pg.wait_for_timeout(400)
    if o.scene: await pg.add_style_tag(content='#roomScreen .evx-ui,#roomScreen .evx-shade,#topbar,.hud{display:none!important}')
    if o.icons:
      await pg.evaluate("""()=>{const d=document.createElement('div');d.style.cssText='position:fixed;inset:0;z-index:99999;background:#241826;display:grid;grid-template-columns:repeat(4,300px);gap:10px;padding:20px';d.id='icz';d.innerHTML=Object.keys(EVI).filter(k=>/^(db|bu)[A-Z]/.test(k)).map(k=>`<div style="width:300px;height:300px">${EVI[k].replace(/width="64" height="64"/,'width="300" height="300"')}</div>`).join('');document.body.appendChild(d)}""")
    ims=[]
    if o.gif:
      o.w=960 if o.w==1280 else o.w
      for i in range(o.n):
        await pg.evaluate(SETT,i*o.dur/o.n); R=Image.open(io.BytesIO(await pg.screenshot())).convert('RGB'); os.makedirs('/tmp/evB/fr',exist_ok=True); R.save(f'/tmp/evB/fr/{o.ev}{i:03}.jpg',quality=95); ims.append(R.resize((o.w,o.w*9//16),Image.LANCZOS))
      pal=Image.new('RGB',(o.w,o.w*9//16*3)); [pal.paste(ims[k],(0,i*(o.w*9//16))) for i,k in enumerate([0,o.n//3,2*o.n//3])]
      import numpy as np   # seltene kraeftige Farben (Kaefer, Echsen) zaehlen mit
      def farben(pal):   # 150 haeufige Farben, dazu 105 moeglichst weit entfernte
        b=np.array(pal.quantize(150,method=Image.MEDIANCUT).getpalette()[:450]).reshape(-1,3).astype(float)
        px=np.asarray(pal).reshape(-1,3); _,ix,n_=np.unique(px//12,axis=0,return_index=True,return_counts=True); u=px[ix[n_>12]].astype(float); d=((u[:,None]-b[None])**2).sum(2).min(1); w=[]
        for _ in range(105): k=int(d.argmax()); w.append(u[k]); d=np.minimum(d,((u-u[k])**2).sum(1))
        r=Image.new('P',(1,1)); r.putpalette([int(v) for v in np.vstack([b]+w).ravel()]+[0,0,0]); return r
      pal=farben(pal)
      q=[x.quantize(palette=pal,dither=Image.Dither.NONE) for x in ims]
      q[0].save(o.gif,save_all=True,append_images=q[1:],duration=int(o.dur*1000/o.n),loop=0,optimize=False)
    else:
      T=[float(x) for x in o.t.split(',')]
      for t in T: await pg.evaluate(SETT,t); ims.append(Image.open(io.BytesIO(await pg.screenshot())).convert('RGB'))
      if len(ims)==1: ims[0].save(o.out)
      else:
        w,h=ims[0].size; W=Image.new('RGB',(w*2,h*((len(ims)+1)//2))); [W.paste(x,((i%2)*w,i//2*h)) for i,x in enumerate(ims)]; W.save(o.out)
    await b.close()
asyncio.run(m())
