#!/usr/bin/env python3
"""Prueft und zeichnet die Angriffs-Clips aus ev2/c30/hero_atk/*.js ohne das Spiel.
  hero_atk_clip.py check <spec> <figur> [clip,clip] [-- weitere Angaben fuer hero_rev_clip.py]   Waffe, Huelle, Boden in 1/30-s-Schritten (Mehrfach als Kette)
  hero_atk_clip.py strip <spec> <figur> <clip> <out.png> [von:bis:anzahl in ms, 0 = Kontakt] [spalten] [breite]
ATK=knight nennt die Datei(en) aus hero_atk, GAP=230 den Abstand der Mehrfachtreffer (150 ab drei Treffern)."""
import asyncio, os, re, subprocess, sys, tempfile
from playwright.async_api import async_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); C = ROOT + '/ev2/c30/'; DEPS = {'stormweaver': ['deadeye'], 'rift': ['deadeye'], 'melody': ['dissrapper'], 'popidol': ['dissrapper']}
STUB = "window.ENFX={P:()=>'',F:()=>'',S:()=>'',el:()=>0,mv:()=>0};var gxHealFx=()=>0,gxBlockFx=()=>0,gxAtkFlush=()=>0,gxAtk=()=>0,dealDamage=()=>0,updateUnit=()=>0,affixDmg=()=>0,playCard=()=>0,alive=()=>[],gxDqFire=()=>0,retrigger=()=>0,ATK_FX={},heroList=()=>[],CARDS={},PREVIEW=false,FASTFWD=false,floatText=()=>0,slashFx=()=>0,AX={put:()=>0,mid:()=>0};"
def files(spec, fig):
    f = re.sub(r'(_wrath|_\d)$', '', fig); rd = lambda p: open(p).read() + '\n'
    return rd(C + 'hero_rev/core.js'), ''.join(rd(C + f'hero_rev/{x}.js') for x in DEPS.get(f, []) + [f]) + STUB + '\n' + rd(C + 'hero_atk/core.js') + ''.join(rd(C + f'hero_atk/{x}.js') for x in os.environ.get('ATK', 'knight').split(',')) + f"for(const [b,h,q] of HATK.SPEC['{spec}'].gear||[]){{if(h[0]==='=')continue;const F=HR6.FIG['{fig}'];F.html=HR_ART['{fig}']=F.html.replace('<g data-hp=\"'+q+'\"',()=>HR6.part(b,h,{{op:0}})+'<g data-hp=\"'+q+'\"');}}{{const X=HATK.SPEC['{spec}'].fix,F=HR6.FIG['{fig}'],o=F.solve;if(X)F.solve=c=>{{c={{...c}};X[0]&&X[0](c);const T=o(c);X[1]&&X[1](T);return T;}};}}HATK.toHR('{spec}',{os.environ.get('GAP', '230')});\n", f
STRIP = """o=>{ const f=HR6.FIG[o.fig], d=HATK.SPEC[o.spec], L=[].concat(d.clips[o.clip]), w=L[0].w; document.body.style.cssText='margin:0;background:#5f6b78;font:600 15px sans-serif;color:#fff;width:'+o.cw*o.cols+'px';
 for(let i=0;i<o.n;i++){ const ms=o.a+(o.b-o.a)*i/Math.max(1,o.n-1), e=document.createElement('div'); e.style.cssText=`float:left;position:relative;overflow:hidden;box-sizing:border-box;border:1px solid #3a444e;width:${o.cw}px;height:${o.cw}px`; e.innerHTML=`<span style="position:absolute;left:8px;top:6px;z-index:2">${o.clip} ${ms.toFixed(0)}</span>`+HR_ART[o.fig].replace(/id="([^"]+)"/g,(m,x)=>`id="${x}_${i}"`).replace(/url\\(#([^)]+)\\)/g,(m,x)=>`url(#${x}_${i})`).replace('width="150" height="176" viewBox="-13 -8 150 176"',`width="${o.cw}" height="${o.cw}" viewBox="-45 -50 260 260" data-ms="${ms}"`); document.body.append(e); const s=e.querySelector('svg'), t=(ms+w)/1000; HR6.play(s,'atk_'+o.clip,{hold:true});
  s.querySelectorAll('[data-hp]').forEach(p=>p.getAnimations().forEach(a=>{ a.pause(); a.currentTime=a.animationName?0:t*1000; })); const k=L.length>1?Math.min(L.length-1,Math.max(0,Math.round(ms/o.gap))):0, q=HATK.sample(L[k],ms-k*o.gap); s.style.transformOrigin=`${(62+45)/260*100}% ${(157+50)/260*100}%`; s.style.transform=`translate(${(q.gox||0)*o.cw/260}px,${-(q.hop||0)*o.cw/260}px) rotate(${q.rr||0}deg) scale(${q.rsx==null?1:q.rsx},${q.rsy==null?1:q.rsy})`; } }"""
async def strip(a):
    spec, fig, clip, out = a[:4]; r = (a[4] if len(a) > 4 else '').split(':'); core, body, _ = files(spec, fig); cols = int(a[5]) if len(a) > 5 else 6; cw = int(a[6]) if len(a) > 6 else 330
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--host-resolver-rules=MAP * ~NOTFOUND']); pg = await b.new_page(); pg.on('pageerror', lambda e: print('PAGEERR', str(e)[:300])); await pg.set_content('<meta charset=utf-8><body>'); await pg.add_script_tag(content=core + body)
        lim = await pg.evaluate("([s,c])=>{ const L=[].concat(HATK.SPEC[s].clips[c]); return [-L[0].w,L[L.length-1].D+(L.length-1)*230]; }", [spec, clip]); A, B, n = (float(r[0]), float(r[1]), int(r[2])) if len(r) == 3 else (*lim, 18)
        await pg.set_viewport_size({'width': cols * cw, 'height': cw * -(-n // cols)}); await pg.evaluate(STRIP, dict(spec=spec, fig=fig, clip=clip, a=A, b=B, n=n, cols=cols, cw=cw, gap=int(os.environ.get('GAP', '230')))); await pg.wait_for_timeout(200); await pg.screenshot(path=out); await b.close(); print(out)
def check(a):
    spec, fig = a[:2]; rest = a[2:]; clips = rest.pop(0) if rest and not rest[0].startswith('-') else None; core, body, f = files(spec, fig)
    if not clips: clips = ','.join('atk_' + x for x in subprocess.run(['node', '-'], input=("const window=globalThis;" + "globalThis.document=undefined;" + core.replace('const HR6 =', 'var HR6 =') + body.replace('const HATK =', 'var HATK =') + f";console.log(Object.keys(HATK.SPEC['{spec}'].clips).join())"), capture_output=True, text=True).stdout.strip().split(',') if x)
    else: clips = ','.join('atk_' + x for x in clips.split(','))
    with tempfile.TemporaryDirectory() as d:
        open(d + '/core.js', 'w').write(core); open(f'{d}/{f}.js', 'w').write(body)
        for x in DEPS.get(f, []): open(f'{d}/{x}.js', 'w').write('')
        sys.exit(subprocess.run([sys.executable, ROOT + '/tools/hero_rev_clip.py', fig, clips] + [x for x in rest if x != '--'], env={**os.environ, 'HR_DIR': d + '/'}).returncode)
if sys.argv[1] == 'strip': asyncio.run(strip(sys.argv[2:]))
else: check(sys.argv[2:])
