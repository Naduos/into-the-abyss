#!/usr/bin/env python3
"""Bildboegen und Pruefungen fuer Helden-Skins (ev2/c30/hero_skins/<spec>.js), das Spiel wird nicht gebraucht und nicht veraendert.
  bogen.py clips <spec>                                   alle Clips der Figuren mit Dauer (Ruhe, Reaktionen, Tod und die Angriffe aus hero_atk als a_<name>)
  bogen.py still <key,key..> <out.png> [breite] [viewBox]  Ruhebilder nebeneinander, z. B. viewBox "40 0 60 60" fuer das Gesicht
  bogen.py strip <key> <clip|base> <out.png> [n] [t0:t1] [breite]   Einzelbildfolge
  bogen.py alles <spec> [ordner]                          Standardboegen nach bilder/skins/<spec>/: ruhe, s1..s11 (vorhandene, NUM=4,5 nur diese) je _ruhe, _reaktionen, _tod, _atk, dazu formen
  bogen.py pruef <spec|key> [weitere Angaben fuer hero_rev_clip.py: --w --arm --in --over --hits ...]   Waffe, Huelle, Schicht, Boden je Skin, nur Meldungen, die das Original nicht auch hat; Teile mit SKIP=bee0,smk auslassen
  bogen.py last <spec>                                    Teilezahl und Groesse gegen das Original
Umgebung: SKIN=/pfad/datei.js (andere Fassung der Skindatei), COLS, BGC (Hintergrundfarbe), SET="HR6.templarThorns(s,3,{now:1})" (Zustand je Figur s)."""
import asyncio, glob, os, re, subprocess, sys, tempfile
from playwright.async_api import async_playwright
from PIL import Image
W0 = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); R = W0 + '/ev2/c30/'; rd = lambda p: open(p, encoding='utf-8').read()
SPECS = 'templar barbarian gladiator elemental druid celestial thief assassin deathbringer deadeye stormweaver rift knockout drunkmaster nightfighter chainweaver runebinder soulforger acolyte dreamweaver tidecaller melody dissrapper popidol'.split()
DEPS = {'drunkmaster': ['knockout'], 'nightfighter': ['knockout'], 'stormweaver': ['deadeye'], 'rift': ['deadeye'], 'melody': ['dissrapper'], 'popidol': ['dissrapper'], 'dreamweaver': ['dissrapper'], 'druid': ['spirits']}
FORMS = {'druid': ['_b', '_b_wolf', '_b_bear', '_b_deer', '_b_raven', '_b_spider'], 'acolyte': ['_0', '_1', '_2', '_3', '_4'], 'barbarian': ['', '_1', '_2', '_3'], 'celestial': ['', '_wrath']}
spec_of = lambda k: next(s for s in SPECS if k == s or k.startswith(s + '_'))
NUM = [int(x) for x in os.environ.get('NUM', '1,2,3,4,5,6,7,8,9,10,11').split(',')]
forms = lambda s: FORMS.get(s, [''])
base_key = lambda k: re.sub(r'_s\d+', '', k)
STUB = "window.HATK={SPEC:{},reg:(k,o)=>{HATK.SPEC[k]=o; if(o.solve) for(const [n,f] of Object.entries(HR6.FIG)) if((n===k||n.startsWith(k+'_'))&&!f._hs){ f._hs=f.solve; f.solve=c=>{ const T=f._hs(c); o.solve(T,c); return T; }; }},SND:new Proxy({},{get:()=>()=>0}),react(){},shake(){},trail(){},rush(){},crack(){},T:x=>x,zz:()=>1,sample:()=>({}),lerp:(a,b,t)=>a+(b-a)*t,n:v=>+(+v).toFixed(2),cl:(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),OL:'#140b12'};window.ENFX=new Proxy({},{get:()=>()=>0});window.ATK_FX={};window.SPEC_PASSIVE_ICON={};"
def atk_js(specs):
    """Allgemeine Haltungen (hook.js), Lagerfeuer-Zauber und die Angriffe aus hero_atk als Clips a_<name>, ohne Kampf"""
    f = lambda p: rd(R + p); POSE = re.search(r'const POSE = (\{.*?\n\s+hurtBig:.*?\});\n', f('hero_rev/hook.js'), re.S)[1]
    CA = re.search(r"(clip = \(k = 1\) => .*?);\nconst take = (.*?);\nfor", f('camprest.js'), re.S); js = [STUB]
    for atk in sorted(glob.glob(R + 'hero_atk/*.js')):
        if any("reg('%s'" % s in rd(atk) for s in specs): js.append('try{' + rd(atk) + '}catch(e){console.error("hero_atk "+e.stack)}')
    for spec in specs: js.append("{const POSE=" + POSE + ";const " + CA[1] + ";const take=" + CA[2] + """;
 const conv=c=>{ const w=c.w/1000,D=w+c.D/1000,tr={}; for(const k in c.tr){ if(/^(go|hop|rr|rsx|rsy|gox|g2)$/.test(k)) continue; tr[k]=typeof c.tr[k]==="number"?[[0,c.tr[k]]]:typeof c.tr[k]==="function"?[[0,0]]:c.tr[k].map(([t,v,e])=>e?[t/1000+w,v,e]:[t/1000+w,v]); } const o={D,calm:[[0,0],[.2,1],[D-.15,1],[D,0]],tr,swing:1}; if(c.fn) o.fn=(q,t)=>{ try{ c.fn(q,(t==null?0:t)*1000-c.w); }catch(e){} }; return o; };
 const S=(HATK.SPEC['%s']||{}).clips, A={}, seen=new Set(), walk=(v,p,d)=>{ if(!v||typeof v!=='object'||seen.has(v)||d>3) return; seen.add(v); if(v.tr&&v.w!=null&&v.D!=null){ A['a_'+p]=v; return; } for(const k in v){ let q; try{ q=v[k]; }catch(e){ continue; } walk(q,p?p+'_'+k:k,d+1); } }; walk(S,'',0); window.ATKN=Object.keys(A); const A0={...A};
 for(const k in HR6.FIG) if(k==='%s'||k.startsWith('%s_')){ const c=HR6.FIG[k].clips; for(const p in A) delete A[p]; if(HR6.FIG[k].atk){ seen.clear(); walk(HR6.FIG[k].atk(HATK.SPEC['%s']).clips,'',0); } else Object.assign(A,A0); for(const p in POSE) if(!c[p]) c[p]=POSE[p]; if(!c.castCamp){ c.castCamp=clip(1); c.castCampTake=take; } for(const p in A) try{ c[p]=conv(A[p]); }catch(e){ console.error(k+" "+p+" "+e.message+" "+Object.keys(A[p].tr).filter(q=>!Array.isArray(A[p].tr[q]))); } } }""" % (spec, spec, spec, spec))
    return js
def bundle(spec):
    f = lambda p: rd(R + p)
    js = [f('hero_rev/core.js')] + [f('hero_rev/' + d + '.js') for d in DEPS.get(spec, [])] + [f('hero_rev/' + spec + '.js')] + ([f('hero_rev/druid_b.js')] if spec == 'druid' else [])
    sk = os.environ.get('SKIN') or R + 'hero_skins/' + spec + '.js'
    if os.path.exists(sk): js.append(rd(sk))
    return '\n'.join(js + atk_js([spec])) + GEAR % spec
# Teile, die das Spiel nur fuer die Dauer eines Angriffs einhaengt (HATK.SPEC[..].gear: Dolch, Faust, naher Arm), samt Tausch durch FIG.zusatz. Ohne sie fehlt im Bogen z. B. der Arm beim Sackschwung, im Spiel nicht.
GEAR = """
;{ const G=(HATK.SPEC['%s']||{}).gear||[]; for(const k in G.length?HR_ART:{}) try{ const z=(HR6.FIG[k]||{}).zusatz||{}, d=document.createElement('div'); d.innerHTML=HR_ART[k];
  for(const [n,h,b] of G){ const e=d.querySelector(`[data-hp="${b}"]`); if(!e||d.querySelector(`[data-hp="${n}"]`)) continue; let s=h[0]==='='?(d.querySelector(`[data-hp="${h.slice(1)}"]`)||{}).innerHTML||'':(z[n]||[]).reduce((s,[a,c])=>s.split(a).join(c),h);
    s=s.replace(/(id="|url\\(#)([^")]+)/g,(m,a,x)=>a+x+'_g'); const g=document.createElementNS('http://www.w3.org/2000/svg','svg'); g.innerHTML=HR6.part(n,s,{op:0}); e.parentNode.insertBefore(g.firstChild,e); }
  HR_ART[k]=d.innerHTML; }catch(x){ console.error('gear '+k+' '+x.message); } }"""
UID = "let _u=0; window.UID=s=>{const x='_v'+(++_u); return s.replace(/id=\"([^\"]+)\"/g,(m,i)=>`id=\"${i}${x}\"`).replace(/url\\(#([^)]+)\\)/g,(m,i)=>`url(#${i}${x})`)};window.FIGS=(k,w,h,vb)=>UID(HR_ART[k]).replace('width=\"150\" height=\"176\" viewBox=\"-13 -8 150 176\"',`width=\"${w}\" height=\"${h}\" viewBox=\"${vb||'-33 -28 190 200'}\"`);"
def html(js): return f"<!doctype html><meta charset=utf-8><style>body{{margin:0;background:{os.environ.get('BGC','#1f2632')};font:600 14px sans-serif;color:#dfe6ee}}.c{{float:left;position:relative;overflow:hidden;box-sizing:border-box;border-right:1px solid #39424e;border-bottom:1px solid #39424e}}.c span{{position:absolute;left:8px;top:6px;z-index:2}}</style><body><script>{UID}</script><script>" + js.replace('</script', '<\\/script') + '</script>'
STRIP = """([k,cl,N,rng,cw,ch,set])=>{ document.querySelectorAll('.c').forEach(e=>e.remove()); const f=HR6.FIG[k]; if(!f||cl!=='base'&&!f.clips[cl]) return 'fehlt: '+k+' '+cl; const C=cl==='base'?{D:f.T,tr:{}}:f.clips[cl], D=C.D, [a,b]=rng?rng.split(':').map(Number):[0,D], fr=HR6.frames(f,C,0,60,cl==='base'), Tk=HR6.tracks(fr);
 for(let i=0;i<N;i++){ const t=a+(b-a)*i/(N-1||1), d=document.createElement('div'); d.className='c'; d.style.cssText=`width:${cw}px;height:${ch}px`; d.innerHTML=`<span>${cl} ${t.toFixed(2)} s</span>`+FIGS(k,cw,ch); document.body.append(d); const s=d.querySelector('svg'), j=Math.min(fr.length-1,Math.round(t/D*(fr.length-1))); s.setAttribute('class','x');
  s.querySelectorAll('[data-hp]').forEach(e=>{ const q=Tk[e.dataset.hp]; if(!q||!q[j]) return; if(q[j].transform) e.style.transform=q[j].transform; if(q[j].opacity!=null) e.style.opacity=q[j].opacity; }); if(set) new Function('s',set)(s); } }"""
async def seite(p, spec, w=1200, h=800):
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); pg = await b.new_page(viewport={'width': w, 'height': h})
    pg.on('pageerror', lambda e: print('FEHLER', str(e)[:500])); pg.on('console', lambda m: m.type == 'error' and print('FEHLER', m.text[:400])); await pg.set_content(html(bundle(spec))); return b, pg
async def still(pg, ks, out, w=520, vb='-33 -24 190 190'):
    q = [float(x) for x in vb.split()]; h = round(w * q[3] / q[2]); cols = min(len(ks), int(os.environ.get('COLS', '4'))); await pg.set_viewport_size({'width': w * cols, 'height': h * -(-len(ks) // cols)})
    r = await pg.evaluate("([ks,w,h,vb,set])=>{ document.querySelectorAll('.c').forEach(e=>e.remove()); const no=ks.filter(k=>!HR_ART[k]); document.body.insertAdjacentHTML('beforeend',ks.filter(k=>HR_ART[k]).map(k=>`<div class=c style='width:${w}px;height:${h}px'><span>${k}</span>${FIGS(k,w,h,vb)}</div>`).join('')); if(set) document.querySelectorAll('.c svg').forEach(s=>new Function('s',set)(s)); return no; }", [ks, w, h, vb, os.environ.get('SET', '')])
    if r: print('fehlen:', r)
    await pg.wait_for_timeout(150); await pg.screenshot(path=out)
async def strip(pg, k, cl, out, n=10, rng='', cw=380, cols=None):
    cols = cols or int(os.environ.get('COLS', '5')); ch = round(cw * 200 / 190); await pg.set_viewport_size({'width': cw * cols, 'height': ch * -(-n // cols)}); r = await pg.evaluate(STRIP, [k, cl, n, rng, cw, ch, os.environ.get('SET', '')])
    if r: print(r); return False
    await pg.wait_for_timeout(120); await pg.screenshot(path=out); return True
def stapel(fs, out):
    ims = [Image.open(f).convert('RGB') for f in fs]; o = Image.new('RGB', (max(i.width for i in ims), sum(i.height for i in ims)), (31, 38, 50)); y = 0
    for i in ims: o.paste(i, (0, y)); y += i.height
    o.save(out); [os.remove(f) for f in fs]
async def alles(spec, d):
    os.makedirs(d, exist_ok=True); t = tempfile.mkdtemp()
    async with async_playwright() as p:
        b, pg = await seite(p, spec); F = forms(spec); f0 = F[0]; da = await pg.evaluate('Object.keys(HR_ART)'); I = [i for i in NUM if f'{spec}_s{i}{f0}' in da]; bk = [spec + f0] + [f'{spec}_s{i}{f0}' for i in range(1, 12) if f'{spec}_s{i}{f0}' in da]
        await still(pg, bk, t + '/r1.png'); bg = W0 + '/tools/skin_schau/buehne.png'; import base64; await pg.set_viewport_size({'width': max(800, 40 + 190 * len(bk)), 'height': 300})
        await pg.evaluate("([ks,bg])=>{ document.querySelectorAll('.c').forEach(e=>e.remove()); document.body.style.background=`url(data:image/png;base64,${bg}) center bottom`; document.body.insertAdjacentHTML('beforeend',ks.filter(k=>HR_ART[k]).map((k,i)=>`<div class=c style='float:none;position:absolute;overflow:visible;border:0;left:${30+i*190}px;top:78px'>${UID(HR_ART[k])}</div>`).join('')); }", [bk, base64.b64encode(open(bg, 'rb').read()).decode()])
        await pg.wait_for_timeout(150); await pg.screenshot(path=t + '/r2.png'); stapel([t + '/r1.png', t + '/r2.png'], d + '/ruhe.png'); await pg.evaluate("c=>{document.body.style.background=c}", os.environ.get('BGC', '#1f2632'))
        if len(F) > 1:
            os.environ['COLS'] = str(len(F)); await still(pg, [k + f for k in [spec] + [f'{spec}_s{i}' for i in I] for f in F], d + '/formen.png', 380); del os.environ['COLS']
        for i in I:
            k = f'{spec}_s{i}{f0}'; cl = await pg.evaluate("k=>HR6.FIG[k]?Object.keys(HR6.FIG[k].clips):[]", k)
            if not cl: print('kein', k); continue
            atk = [c for c in cl if c.startswith('a_')]; ruhe = [c for c in cl if not re.match(r'(a_|hurt|death|morph|cast|atk|act$|out$)', c)]
            for nm, L, n in (('ruhe', ruhe, 14), ('reaktionen', [c for c in ('hurt', 'hurtBig', 'castCamp') if c in cl], 7), ('tod', ['death'], 28), ('atk', atk[:9], 14)):
                fs = []
                for j, c in enumerate(L):
                    f = f'{t}/{nm}{j}.png'
                    if await strip(pg, k, c, f, n, '', 270, 7): fs.append(f)
                if fs: stapel(fs, f'{d}/s{i}_{nm}.png')
        await b.close(); print(d, sorted(os.listdir(d)))
PLATZ = ['/tmp/skin_browser.lock', '/tmp/skin_browser.2.lock', '/tmp/skin_browser.3.lock']
def allein():
    """Einen von drei Browser-Plaetzen nehmen (alle Zeichner und Pruefungen zusammen hoechstens 3 Browser, damit der PC bedienbar bleibt); ist keiner frei, anstellen.
    Laufen Messungen (Datei /tmp/skin_ruhig vorhanden), gibt es nur einen Platz. Der Platz ist frei, sobald die zurueckgegebene Datei geschlossen wird."""
    import fcntl, time
    while True:
        for q in PLATZ[:1 if os.path.exists('/tmp/skin_ruhig') else 3]:
            f = open(q, 'a')
            try: fcntl.flock(f, fcntl.LOCK_EX | fcntl.LOCK_NB); return f
            except OSError: f.close()
        time.sleep(.2)
def pruef(ziel, rest):
    """hero_rev_clip.py mit Skins: ein Ordner, in dem jeder Schluessel eine Datei ist"""
    spec = spec_of(ziel); d = tempfile.mkdtemp() + '/'; js = bundle(spec); core = rd(R + 'hero_rev/core.js'); assert js.startswith(core); open(d + 'core.js', 'w').write(core); body = js[len(core):]
    src = rd(W0 + '/tools/hero_rev_clip.py').replace("^(shw|", '^(' + ''.join(re.escape(x) + '|' for x in os.environ.get('SKIP', '').split(',') if x) + 'shw|'); src = re.sub(r"\nDEPS = .*", "\nDEPS = {}", src); src = re.sub(r"\nFILE = .*", "\nFILE = lambda k: 'fig'", src); open(d + 'fig.js', 'w').write(body); open(d + 'clip.py', 'w').write(src)
    T = {m: eval(re.search(r'\n' + m + r' = (\{.*?\n?\})(?=\s*(#|\n[A-Z]))', src, re.S)[1]) for m in ('W', 'A', 'IN', 'OV')}
    XW = {'templar': ('hamH,shield', 'hamH=R'), 'gladiator': ('tri,shield', 'tri=R'), 'druid': ('staff+orb', 'staff=R'), 'popidol': ('mic', 'mic=R-'), 'dissrapper': ('mic', 'mic=L-'), 'melody': ('bell', 'bell=R-'), 'barbarian': ('axe', 'axe=L'), 'celestial': ('staff+sg', 'staff=R'), 'elemental': ('staff,bolt', 'staff=L,bolt=R'), 'deadeye': ('bow,arr', 'bow=L'), 'stormweaver': ('bow,arr', 'bow=L'), 'rift': ('bow', 'bow=L'), 'drunkmaster': ('gourd', ''), 'nightfighter': ('case', ''), 'tidecaller': ('tri', 'tri=L'), 'dreamweaver': ('ndl', 'ndl=L-'), 'acolyte': ('dagH', '')}
    opt = {'--w': T['W'].get(spec) or XW.get(spec, ('', ''))[0], '--arm': T['A'].get(spec) or XW.get(spec, ('', ''))[1], '--in': T['IN'].get(spec, ''), '--over': T['OV'].get(spec, '')}
    ks = [ziel] if re.search(r'_s\d', ziel) else [f'{spec}_s{i}{f}' for i in NUM for f in forms(spec)]; arg = []
    for k, v in opt.items():
        if v and k not in rest: arg += [k, v]
    if not opt['--w'] and '--w' not in rest and not opt['--in']: arg += ['--in', 'torso=torso']
    # Clips auf mehrere Prozesse verteilt (JOBS, Standard 3): gleiche Pruefung, nur gleichzeitig. Das Original wird je Quellstand gemerkt.
    from concurrent.futures import ThreadPoolExecutor
    import hashlib, json
    async def clipnamen():
        async with async_playwright() as p:
            b, pg = await seite(p, spec); r = await pg.evaluate("s=>Object.fromEntries(Object.keys(HR6.FIG).filter(k=>k===s||k.startsWith(s+'_')).map(k=>[k,Object.entries(HR6.FIG[k].clips).filter(c=>c[1]&&c[1].D).map(c=>[c[0],c[1].D])]))", spec); await b.close(); return r
    with allein(): N = asyncio.run(clipnamen())
    teile = 2 if len(ks) > 3 else 4 if len(ks) == 1 else 3
    def gruppen(k):
        L = sorted([['base', 8]] + N[k], key=lambda c: -c[1]); G = [[0, []] for _ in range(teile)]
        for c, D in L: g = min(G, key=lambda g: g[0]); g[0] += D; g[1].append(c)
        return [','.join(g[1]) for g in G if g[1]]
    cd = os.path.join(tempfile.gettempdir(), 'skin_pruef'); os.makedirs(cd, exist_ok=True); kern = ''.join(rd(f) for f in sorted(glob.glob(R + 'hero_rev/*.js') + glob.glob(R + 'hero_atk/*.js')))
    merk = lambda k: os.path.join(cd, k + '_' + hashlib.md5((kern + src + ' '.join(arg + rest)).encode()).hexdigest()[:12] + '.json')
    def lauf(k, clips):
        with allein(): r = subprocess.run([sys.executable, d + 'clip.py', k, clips, *arg, *rest], capture_output=True, text=True, env=dict(os.environ, HR_DIR=d)); z = [z for z in r.stdout.split('\n') if z.strip()]
        return z if any('Meldungen' in x for x in z) else z + ['ABBRUCH ' + r.stderr[-500:]]
    grob = lambda z: re.sub(r'ph[\d.]+|[\d.]+', '#', z); erg = {}; fehlt = [k for k in ks if k not in N]; ks = [k for k in ks if k in N]
    if fehlt: print('nicht vorhanden:', *fehlt)
    alle = list(dict.fromkeys([base_key(k) for k in ks if not os.path.exists(merk(base_key(k)))] + ks))
    if '--hits' in rest: jobs = [(k, 'all') for k in alle if k in ks]
    else: jobs = [(k, g) for k in alle for g in gruppen(k)]
    with ThreadPoolExecutor(int(os.environ.get('JOBS', '3'))) as ex:
        for (k, g), z in zip(jobs, ex.map(lambda j: lauf(*j), jobs)): erg.setdefault(k, []).extend(z)
    for k in ks:
        o = base_key(k)
        if o in erg and not any('ABBRUCH' in x for x in erg[o]): json.dump(erg[o], open(merk(o), 'w'))
        alt = {grob(x) for x in (erg.get(o) or (json.load(open(merk(o))) if os.path.exists(merk(o)) else []))}; z = erg[k]; m = [x for x in z if ' Meldungen, ' not in x]; ges = sum(int(re.search(r'(\d+) Ueberdeckungen', x)[1]) for x in z if ' Meldungen, ' in x)
        neu = list(dict.fromkeys(x for x in m if grob(x) not in alt)); print(f'== {k}: {len(neu)} neue Meldungen gegen {o} (gesamt {len(m)}, {ges} Ueberdeckungen geprueft)'); print('\n'.join('  ' + x for x in neu[:40]))
async def main():
    a = sys.argv[1:]
    if not a or a[0] in ('-h', '--help'): print(__doc__); return
    if a[0] == 'alles': await alles(a[1], a[2] if len(a) > 2 else f'{W0}/bilder/skins/{a[1]}'); return
    async with async_playwright() as p:
        b, pg = await seite(p, spec_of(a[1].split(',')[0]))
        if a[0] == 'still': await still(pg, a[1].split(','), a[2], int(a[3]) if len(a) > 3 else 520, a[4] if len(a) > 4 else '-33 -24 190 190')
        elif a[0] == 'strip': await strip(pg, a[1], a[2], a[3], int(a[4]) if len(a) > 4 else 10, a[5] if len(a) > 5 else '', int(a[6]) if len(a) > 6 else 380)
        elif a[0] == 'clips': print('\n'.join(await pg.evaluate("s=>Object.keys(HR6.FIG).filter(k=>k===s||k.startsWith(s+'_')).map(k=>k+': '+Object.entries(HR6.FIG[k].clips).filter(c=>c[1]&&c[1].D).map(c=>c[0]+' '+(+c[1].D).toFixed(2)).join(', '))", a[1])))
        elif a[0] == 'last': print('\n'.join(await pg.evaluate("s=>Object.keys(HR6.FIG).filter(k=>k===s||k.startsWith(s+'_')).map(k=>{ const h=HR_ART[k]; return `${k}: ${(h.match(/data-hp=/g)||[]).length} Teile, ${(h.match(/<(path|circle|ellipse|rect|line)/g)||[]).length} Formen, ${Math.round(h.length/1024)} KB, Filter ${(h.match(/<filter/g)||[]).length}`; })", a[1])))
        await b.close()
if __name__ == '__main__':
    if sys.argv[1:2] == ['pruef']: pruef(sys.argv[2], sys.argv[3:])   # nimmt je Teilprozess einen Platz
    else:
        with allein(): asyncio.run(main())
