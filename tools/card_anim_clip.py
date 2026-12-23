#!/usr/bin/env python3
"""Clip-Pruefung der Haltungen und eigenen Angriffs-Clips aus ev2/c30/card_anim/<spec>.js in 1/30-s-Schritten (Waffe, Huelle, Boden), ohne das Spiel.
  card_anim_clip.py <spec> <hero_atk-Datei> [Angaben fuer hero_rev_clip.py, z. B. --w hamH,shield --arm hamH=R]
  Laedt Nachbarklassen und gemeinsame Helfer selbst. FK=acolyte_2 waehlt eine andere Gestalt."""
import os, subprocess, sys, tempfile, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); C = ROOT + '/ev2/c30/'; rd = lambda p: open(p).read() + '\n'
spec, atk = sys.argv[1:3]; STUB = "var gxHealFx=()=>0,gxBlockFx=()=>0,affixDmg=(a,b)=>b,AX={sp:t=>t,sc:()=>1},ENFX=window.ENFX={P:()=>'',F:()=>'',S:()=>'',el:()=>0,mv:()=>0},HRH=null,OPT={speed:1},T=0,performance_=0,floatText=()=>0,slashFx=()=>0,shake=()=>0,AUDIO={sfx(){}},updateUnit=()=>0,PREVIEW=false,SPECS={},S={},stats=()=>({}),playCard=()=>0,alive=()=>[],gxDqFire=()=>0,retrigger=()=>0,ATK_FX={},heroList=()=>[],CARDS={},FASTFWD=false;"
sys.path.insert(0, ROOT + '/tools'); H = open(ROOT + '/tools/hero_rev_clip.py').read(); DEPS = eval(re.search(r'^DEPS = (\{.*?\})', H, re.M | re.S).group(1)).get(spec, []); FILE = eval(re.search(r'^FILE = (.*)', H, re.M).group(1))
CA = sorted((f[:-3] for f in os.listdir(C + 'card_anim') if f.endswith('.js')), key=lambda f: (f not in ('knockout', 'deadeye', 'dissrapper'), f)); OWN = spec if spec in CA else 'templar'     # ohne eigene Datei: gemeinsame Haltungen
own = ''.join('try{\n' + rd(C + f'card_anim/{f}.js') + '}catch(e){ }\n' for f in CA if f not in ('core', 'props', 'dim', OWN)) + rd(C + f'card_anim/{OWN}.js')     # Nachbarklassen zuerst: manche Dateien bauen aufeinander auf
names = lambda t: re.findall(r"^\s*([a-z_0-9]+):\{(?:w:|\.\.\.HM|\.\.\.more)", t, re.M)
ADD = ("HATK.SPEC.druid.fig=/^druid$/;" if spec == 'druid' else '') + f"{{ const C=HATK.SPEC['{spec}'].clips, P=CANIM.PS['{spec}']||{{}}; for(const k in C) if(!/^ca_/.test(k)) delete C[k]; const seen=new Map(); for(const k in C){{ const c=[].concat(C[k])[0], t=JSON.stringify(c.tr); if(seen.has(t)) delete C[k]; else {{ seen.set(t,k); C[k]=c; }} }} for(const k in P) C['p_'+k]=P[k]; const D=CANIM.DEF['{spec}']||{{}}; for(const k in D) if(D[k].tr&&!D[k].atk) C['t_'+k]=CANIM.more(P[D[k].p]||CANIM.G[D[k].p],D[k].tr); const FK=x=>{{ const s={{style:{{}},dataset:{{}},viewBox:{{baseVal:{{x:0,y:0,width:124,height:164}}}},clientWidth:124,getBoundingClientRect:()=>({{left:x,top:0,width:124,height:164,right:x+124,bottom:164}})}}; return {{hero:1,spec:'{spec}',el:{{isConnected:true,querySelector:()=>s,parentNode:null}}}}; }}, h0=FK(500); for(const k in D) if(typeof D[k].p==='function') for(const [n,u] of D[k].p.length?[['s',h0],['l',FK(300)],['r',FK(700)],['w',FK(60)]]:[['',h0]]) C['f_'+k+n]=D[k].p(h0,u); for(const k in D) if(D[k].atk&&D[k].tr) C['a_'+k]=D[k]; for(const k in D) if(D[k].p&&typeof D[k].p==='object') C['o_'+k]=D[k].p; HATK.toHR('{spec}',230);HATK.toHR('{spec}',230); window.CAN=Object.keys(C).map(k=>'atk_'+k); }}"
body = rd(C + 'hero_rev/snd.js') + (rd(C + 'hero_rev/spirits.js') if spec == 'druid' else '') + ''.join(rd(C + f'hero_rev/{f}.js') for f in DEPS + ['knockout', 'drunkmaster', 'nightfighter'] * (spec in ('knockout', 'drunkmaster', 'nightfighter')) + [FILE(spec)] * (spec not in ('knockout', 'drunkmaster', 'nightfighter'))) + STUB + '\n' + rd(C + 'hero_atk/core.js') + rd(C + f'hero_atk/{atk}.js') + rd(C + 'card_anim/core.js') + rd(C + 'card_anim/props.js') + own + ADD
import asyncio
from playwright.async_api import async_playwright
async def keys():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--host-resolver-rules=MAP * ~NOTFOUND']); pg = await b.new_page(); pg.on('pageerror', lambda e: print('PAGEERR', (e.stack or str(e))[:600])); await pg.set_content('<meta charset=utf-8><body>'); await pg.add_script_tag(content=rd(C + 'hero_rev/core.js') + body); r = await pg.evaluate('()=>window.CAN'); await b.close(); return r
K = asyncio.run(keys()); print(len(K), 'Clips', ' '.join(K), flush=True)
with tempfile.TemporaryDirectory() as d:
    open(d + '/core.js', 'w').write(rd(C + 'hero_rev/core.js')); [open(f'{d}/{f}.js', 'w').write('') for f in DEPS]; open(f'{d}/{FILE(spec)}.js', 'w').write(body)
    r = subprocess.run([sys.executable, ROOT + '/tools/hero_rev_clip.py', os.environ.get('FK', {'acolyte': 'acolyte_0'}.get(spec, spec)), ','.join(K)] + sys.argv[3:], env={**os.environ, 'HR_DIR': d + '/'}, stdout=subprocess.PIPE, text=True); print(r.stdout, end='')
    m = re.search(r', (\d+) Ueberdeckungen geprueft', r.stdout)     # nichts geprueft ist kein Bestehen
    if not m or m[1] == '0' or 'Teile nicht gefunden' in r.stdout: sys.exit('FEHLER: nichts oder nicht alles geprueft, --w/--arm nennen keine passenden Teile dieser Figur')
    sys.exit(r.returncode)
