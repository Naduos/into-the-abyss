#!/usr/bin/env python3
"""Waffen-Pruefung der Helden-Modelle (ev2/c30/hero_rev/*.js): schneidet eine Waffe durch Arm, Koerper oder die andere Waffe?
  hero_rev_clip.py <key> [clip,clip|all] [--w dagL,dagR] [--arm dagL=L,dagR=R] [--step 30] [--min 3] [--v] [--sheet out.png] [--n 16]
Jedes Teil wird einmal als Maske gerendert (3 Pixel je Einheit) und dann im Takt 1/step s mit den echten Lagen aus HR6.frames gegen die Waffe gehalten.
Meldet: WECHSEL (vorn/hinten wechselt, waehrend sich Waffe und Teil im Bild davor UND danach ueberdecken), DURCHSTOSS (Waffe liegt vor dem einen, aber hinter dem
anderen Abschnitt desselben Arms), GRIFF (Waffe in der Hand, aber Hand liegt nicht vor dem Griff). --v zeigt alle Ueberdeckungen mit Zeitraum und Lage,
--sheet zeichnet die Zeitpunkte mit Ueberdeckung des eigenen Arms gross. Waffe aus zwei Ebenen: dagL=dagL+dagLb. Laedt nur core.js und die eine Figur; das Spiel wird nicht gebraucht.
Zweite Pruefung (Regel 1e), beide frei angebbar, fuer Figuren ohne Eintrag nur auf Angabe:
  --in "thighR=sk0+sk1+cape1@y>130;armR=mant@y>84"   Glied nur innerhalb der Huelle sichtbar. HERAUS = sichtbare Flaeche des Glieds ausserhalb der Umrisse der Huelle (Teile davor oder dahinter),
        ausser sie kommt aus der erlaubten Oeffnung: vom Punkt entlang des Glieds zum Gelenk zurueck wird die Huelle dort betreten, wo die Bedingung gilt (Koordinaten des Huellenteils in Ruhe, y>.. y<.. x>.. x<.., mit & verknuepft). Ohne @ ist nichts erlaubt.
  --over "mant=armR+foreR;head=mant"                 SCHICHT = Teil links muss vor den Teilen rechts liegen, wo sie sich ueberdecken.
  Dazu immer BODEN: Koerperteil ragt unter die Bodenlinie y = 157 (--y0, --ground a+b, --ground - schaltet ab).
  --hits treffer.png                                 Bildbogen der Treffer beider Pruefungen (Stelle rot umkreist, sonst "keine Treffer")
"base" = Ruhebewegung, Clips werden aus 4 Atemphasen gestartet. Rueckgabe 1 bei Meldungen."""
import argparse, asyncio, os, re, sys
from playwright.async_api import async_playwright
D = os.environ.get('HR_DIR', '/home/claude/dev/ev2/c30/hero_rev/')
W = {'soulforger': 'ham,anv', 'runebinder': 'quill,bkL,bkR', 'chainweaver': 'cR0,cR1,cR2,cL0,cL1,cL2', 'assassin': 'dagL,dagR', 'thief': 'sack,snk,lant,coin', 'deathbringer': 'cane,vial'}      # Waffen und Gegenstaende je Figur
A = {'soulforger': 'ham=L', 'runebinder': 'quill=R-', 'chainweaver': 'cR0=R-,cL0=L-', 'assassin': 'dagL=L,dagR=R', 'thief': 'coin=L,snk=R-', 'deathbringer': 'cane=R,vial=L'}     # in welcher Hand (Pruefung GRIFF und DURCHSTOSS); R- = nur GRIFF: der Sackhals liegt ueber dem Oberarm und wird vorn von der Faust gehalten, das ist gewollt
IN = {'soulforger': 'armR=lobR+head+torso@y>78;armL=lobL+head+torso@y>78',
      'runebinder': 'armR=lobR+mant+head+torso@y>86;armL=lobL+mant+head+torso@y>86;shoe=sk0+sk1+sk2@y>145',
      'chainweaver': 'thighR=sk0+sk1+torso@y>112;thighL=sk0+sk1+torso@y>108',
      'assassin': 'thighR=sk0+sk1+cape0+cape1+cape2+torso@y>125;thighL=sk0+sk1+cape0+cape1+cape2+torso+bag@y>120;armR=lobR+mant+head+torso@y>77;armL=lobL+mant+head+torso@y>78',
      'thief': 'thighR=flapR+flapL+cape+torso+lant@y>118;thighL=flapR+flapL+cape+torso+pouch@y>118;armR=lobR+mant+head+torso@y>80;armL=lobL+mant+head+torso@y>80',
      'deathbringer': 'shoe=sk0+sk1+sk2@y>140;armR=lobR+mant+head+torso@y>86;armL=lobL+mant+head+torso@y>92'}
OV = {'soulforger': 'lobR=armR+foreR+torso;lobL=armL+foreL+torso;head=lobR+lobL+armL+armR+foreL+foreR;belt=ap+torso;handL=ham;ham=anv+bld', 'runebinder': 'lobR=armR+foreR;lobL=armL+foreL;mant=lobR+lobL+armR+foreR+armL+foreL+torso;head=mant+armR+foreR+armL+foreL;fngL=bkL+bkR+foreL;handR=quill', 'chainweaver': 'col=armR+foreR+armL+foreL+torso;head=col+armR+foreR+armL+foreL;lock=col+armR+foreR;torso=sk0+sk1;handR=cR0+foreR;handL=cL0+foreL', 'assassin': 'lobR=armR+foreR;lobL=armL+foreL;mant=lobR+lobL+armR+foreR+armL+foreL+torso+cape0+cape1+cape2;head=mant+armR+foreR+armL+foreL', 'thief': 'lobR=armR+foreR;lobL=armL;mant=lobR+lobL+armR+foreR+armL+foreL+torso+cape;head=mant+armL+foreL', 'deathbringer': 'lobR=armR+foreR;lobL=armL+foreL;mant=lobR+lobL+armR+foreR+armL+torso+sk0+sk1+sk2;head=mant+armR+foreR;hat=head+mant'}
DEPS = {'stormweaver': ['deadeye'], 'rift': ['deadeye'], 'melody': ['dissrapper'], 'popidol': ['dissrapper']}   # zuerst zu ladende Dateien mit gemeinsamen Helfern
FILE = lambda k: 'acolyte' if k.startswith('acolyte') else 'celestial' if k.startswith('celestial') else 'barbarian' if k.startswith('barbarian') else k
JS = r"""async o=>{ const S=3,OX=60,OY=70,WW=270*S,HH=270*S, f=HR6.FIG[o.key], host=document.createElement('div'); host.innerHTML=HR_ART[o.key]; document.body.append(host); const svg=host.firstChild, defs=[...svg.querySelectorAll('defs')].map(d=>d.outerHTML).join('');
 const all=[...svg.querySelectorAll('[data-hp]')], idx=new Map(all.map((e,i)=>[e.dataset.hp,i])), M={}, wr=new Set();   /* wr = reine Gruppen (nur Deckkraft) */
 const fr0=HR6.frames(f,{D:.1,tr:{}},0,30)[0]; all.forEach(e=>{ const q=fr0[e.dataset.hp]; if(q&&!q.P&&e.querySelector('[data-hp]')) wr.add(e.dataset.hp); });
 const up=e=>{ for(let p=e.parentElement;p&&p!==svg;p=p.parentElement) if(p.dataset.hp) return p.dataset.hp; return null; };
 const skip=/^(shw|dsh|halo|glint|spark|sm\d|mi\d|br\d|gc\d|sd\d|dust|deye|eyes|vgl|ring|pool|poolF|mB|gog)$/;
 const moved=new Set(Object.entries(HR6.frames(f,{D:f.T,tr:{}},0,2/f.T,true)[0]).filter(q=>q[1]&&q[1].P).map(q=>q[0]));
 for(const e of all){ const k=e.dataset.hp, u=up(e); if(wr.has(k)||(u&&!wr.has(u))||skip.test(k)) continue; const c=e.cloneNode(true); c.removeAttribute('opacity'); if(moved.has(k)) c.removeAttribute('transform');   /* die Bewegung ersetzt das Attribut, sonst zaehlt es doppelt */ c.style.cssText='animation:none';
  const s=`<svg xmlns="http://www.w3.org/2000/svg" width="${WW}" height="${HH}" viewBox="${-OX} ${-OY} 270 270">${defs}${c.outerHTML}</svg>`, im=new Image(); im.src='data:image/svg+xml,'+encodeURIComponent(s); await im.decode();
  const cv=document.createElement('canvas'); cv.width=WW; cv.height=HH; const x=cv.getContext('2d',{willReadFrequently:true}); x.drawImage(im,0,0); const d=x.getImageData(0,0,WW,HH).data, m=new Uint8Array(WW*HH), px=[]; for(let i=0;i<m.length;i++) if(d[i*4+3]>140){ m[i]=1; const X=i%WW,Y=i/WW|0; if(X%2===0&&Y%2===0) px.push([X/S-OX,Y/S-OY]); } M[k]={m,px,up:u}; }
 const mat=T=>{ if(!T||!T.P) return [1,0,0,1,0,0]; const a=(T.a||0)*Math.PI/180,c=Math.cos(a),s=Math.sin(a),t=Math.tan((T.k||0)*Math.PI/180),sx=T.sx==null?1:T.sx,sy=T.sy==null?1:T.sy, A=c*sx,B=s*sx,C=(c*t-s)*sy,D=(s*t+c)*sy; return [A,B,C,D,T.P[0]-A*T.p[0]-C*T.p[1],T.P[1]-B*T.p[0]-D*T.p[1]]; };
 const vis=(F,k)=>{ let v=1; for(let q=k;q;q=M[q]?M[q].up:null){ const T=F[q]; if(T&&T.op!=null) v*=T.op; else if(!T){ const e=all[idx.get(q)]; if(e.hasAttribute('opacity')) v*=+e.getAttribute('opacity'); } } return v; };
 const hit=(F,a,b)=>{ const A=mat(F[a]),B=mat(F[b]),det=B[0]*B[3]-B[1]*B[2]; if(Math.abs(det)<1e-4) return 0; let c=0; for(const [x,y] of M[a].px){ const X=A[0]*x+A[2]*y+A[4]-B[4],Y=A[1]*x+A[3]*y+A[5]-B[5], u=Math.round(((B[3]*X-B[2]*Y)/det+OX)*S), v=Math.round(((B[0]*Y-B[1]*X)/det+OY)*S); if(u>=0&&v>=0&&u<WW&&v<HH&&M[b].m[v*WW+u]) c++; } return c*4/S/S; };
 const out={err:[],info:[],own:{}}, clips=o.clips[0]==='all'?['base',...Object.keys(f.clips)]:o.clips;
 for(const cl of clips) for(const ph of cl==='base'?[0]:[0,.25,.5,.75]){ const C=cl==='base'?{D:f.T,tr:{}}:f.clips[cl], fr=HR6.frames(f,C,ph*f.T,o.step,cl==='base'), dt=C.D/(fr.length-1);
  for(const w of o.w){ const nm=w[0], A0=o.arm[nm]||'', arm=A0[0], grip=A0[1]==='-', prev={}, run={}, others=Object.keys(M).filter(k=>!w.includes(k)); const pr={}, dn={};
   fr.forEach((F,i)=>{ const t=i*dt, a=w.find(k=>vis(F,k)>.25), now={}; if(a) for(const b of others){ if(vis(F,b)<=.25) continue; const h=hit(F,a,b); if(h<o.min) continue; now[b]={h,front:idx.get(a)>idx.get(b)}; }
     for(const b of others){ const q=now[b], p=prev[b]; if(q&&p&&q.front!==p.front) out.err.push(`WECHSEL ${cl} ph${ph} ${nm}/${b} bei ${t.toFixed(2)} s (${q.h.toFixed(0)} Einh.)`); const r=run[b]; if(q){ if(r&&r.front===q.front){ r.b=t; r.h=Math.max(r.h,q.h); } else { r&&out.info.push(r); run[b]={cl,ph,w:nm,o:b,front:q.front,a:t,b:t,h:q.h}; } } else if(r){ out.info.push(r); delete run[b]; } prev[b]=q; }
     if(arm&&a){ const x=now['arm'+arm], y=now['fore'+arm]; if(!grip&&x&&y&&x.front!==y.front) pr.d=(pr.d||[]).concat(t); const hk='hand'+arm; if(M[hk]&&F[hk]&&F[a]&&F[a].P&&F[hk].P&&Math.hypot(F[a].P[0]-F[hk].P[0],F[a].P[1]-F[hk].P[1])<2.5){ if(idx.get(hk)<idx.get(a)) pr.g=(pr.g||[]).concat(t); } if((x||y)&&ph===0) (out.own[cl]=out.own[cl]||[]).push(t); } });
   for(const b in run) out.info.push(run[b]); if(pr.d) out.err.push(`DURCHSTOSS ${cl} ph${ph} ${nm}: vor/hinter Ober- und Unterarm gemischt, ${pr.d.length} Bilder, ${pr.d[0].toFixed(2)}-${pr.d[pr.d.length-1].toFixed(2)} s`); if(pr.g) out.err.push(`GRIFF ${cl} ph${ph} ${nm}: Hand liegt hinter dem Griff, ab ${pr.g[0].toFixed(2)} s (${pr.g.length} Bilder)`); } }
 /* Zweite Pruefung: Glied in Huelle, Schichtfolge */
 out.miss=[]; const need=k=>{ if(!M[k]){ if(!out.miss.includes(k)) out.miss.push(k); return false; } return true; }, inv=B=>{ const d=B[0]*B[3]-B[1]*B[2]; return Math.abs(d)<1e-4?null:[B[3]/d,-B[1]/d,-B[2]/d,B[0]/d,(B[2]*B[5]-B[3]*B[4])/d,(B[1]*B[4]-B[0]*B[5])/d]; };
 out.hits=[]; const gr=o.ground===''?[]:Object.keys(M).filter(k=>o.ground?o.ground.split('+').includes(k):/^(foot|shank|knee|thigh|hand|fore|elb|arm|head|torso|shoe|boot)/.test(k)); const cl2=(o.inn.length||o.over.length||gr.length)?clips:[]; const ok=(cs,x,y)=>cs.length>0&&cs.every(([v,s,n])=>{ const q=v==='x'?x:y; return s==='>'?q>=n:q<=n; });
 for(const cl of cl2) for(const ph of cl==='base'?[0]:[0,.25,.5,.75]){ const C=cl==='base'?{D:f.T,tr:{}}:f.clips[cl], fr=HR6.frames(f,C,ph*f.T,o.step,cl==='base'), dt=C.D/(fr.length-1), R={};
  const note=(k,txt,t,h,x,y)=>{ const r=R[k]=R[k]||{txt,a:t,b:t,n:0,h:0}; r.b=t; r.n++; if(h>r.h){ r.h=h; r.t=t; r.x=x; r.y=y; } };
  fr.forEach((F,i)=>{ const t=i*dt, I={}, iv=k=>k in I?I[k]:(I[k]=vis(F,k)>.25?inv(mat(F[k])):null), inside=(k,X,Y)=>{ const q=iv(k); if(!q) return null; const x=q[0]*X+q[2]*Y+q[4],y=q[1]*X+q[3]*Y+q[5],u=Math.round((x+OX)*S),v=Math.round((y+OY)*S); return u>=0&&v>=0&&u<WW&&v<HH&&M[k].m[v*WW+u]?[x,y]:null; };
   for(const k of gr){ const q=F[k]; if(vis(F,k)<=.25) continue; const m=mat(q); let y=-1e9,x=0; for(const [u,v] of M[k].px){ const Y=m[1]*u+m[3]*v+m[5]; if(Y>y){ y=Y; x=m[0]*u+m[2]*v+m[4]; } } if(y>o.y0+1.8) note('g'+k,`BODEN ${cl}: ${k} ragt unter die Bodenlinie`,t,y-o.y0,x,y); }
   for(const [a,bs] of o.over) if(need(a)) for(const b of bs) if(need(b)&&idx.get(a)<idx.get(b)&&vis(F,a)>.25&&vis(F,b)>.25){ const h=hit(F,a,b); if(h>=o.min){ const m=mat(F[b]),e=F[b]&&F[b].P; note(a+'<'+b,`SCHICHT ${cl}: ${b} liegt vor ${a}`,t,h,e?e[0]:62,e?e[1]:80); } }
   for(const [g,hs,cs] of o.inn){ if(!need(g)||vis(F,g)<=.25) continue; const H=hs.filter(need), A=mat(F[g]), late=Object.keys(M).filter(k=>idx.get(k)>idx.get(g)); let n=0,sx=0,sy=0; const mx=M[g].cx||(M[g].cx=M[g].px.reduce((s,q)=>[s[0]+q[0],s[1]+q[1]],[0,0]).map(v=>v/M[g].px.length)), p=F[g]&&F[g].p||[mx[0],mx[1]-10],dx=p[0]-mx[0],dy=p[1]-mx[1],l=Math.hypot(dx,dy)||1;
    for(const [x,y] of M[g].px){ const X=A[0]*x+A[2]*y+A[4],Y=A[1]*x+A[3]*y+A[5]; if(H.some(k=>inside(k,X,Y))||late.some(k=>inside(k,X,Y))) continue; let good=false; for(let s=1;s<60;s++){ const u=x+dx/l*s,v=y+dy/l*s,U=A[0]*u+A[2]*v+A[4],V=A[1]*u+A[3]*v+A[5]; const e=H.map(k=>inside(k,U,V)).filter(Boolean); if(e.length){ good=e.some(q=>ok(cs,q[0],q[1])); break; } } if(!good){ n++; sx+=X; sy+=Y; } }
    const h=n*4/S/S; if(h>=o.minIn) note('in'+g,`HERAUS ${cl}: ${g} ausserhalb von ${hs.join('+')}`,t,h,sx/n,sy/n); } });
  for(const k in R){ const r=R[k], K=cl+'|'+k, z=(out.sum=out.sum||{})[K]; if(z){ z.n++; if(r.h>z.r.h) Object.assign(z,{r,ph}); } else out.sum[K]={r,ph,cl,k,n:1}; } }
 for(const z of Object.values(out.sum||{})){ const {r,cl,k,ph}=z; out.err.push(`${r.txt}, ${r.a.toFixed(2)}-${r.b.toFixed(2)} s (${r.n} Bilder, groesste Stelle ${r.h.toFixed(k[0]==='g'?1:0)} Einh. bei ${r.t.toFixed(2)} s, x ${r.x.toFixed(0)} y ${r.y.toFixed(0)})${z.n>1?`, in ${z.n} Atemphasen`:''}`); out.hits.push({cl,ph,t:r.t,x:r.x,y:r.y,h:r.h,l:k}); }
 return out; }"""
SH = """o=>{ document.body.innerHTML=''; document.body.style.cssText='margin:0;background:#5f6b78;font:600 15px sans-serif;color:#fff;width:'+o.cw*o.cols+'px'; for(const [cl,t,ph,X,Y] of o.t){ const d=document.createElement('div'); d.style.cssText=`float:left;position:relative;overflow:hidden;box-sizing:border-box;border:1px solid #3a444e;width:${o.cw}px;height:${o.cw}px`; d.innerHTML=`<span style="position:absolute;left:8px;top:6px;z-index:2">${o.title?o.title[cl]||cl:cl} ${t.toFixed(2)} s</span>`+HR_ART[o.key].replace('width="150" height="176" viewBox="-13 -8 150 176"',`width="${o.cw}" height="${o.cw}" viewBox="${o.vb}"`); document.body.append(d); const s=d.querySelector('svg'); if(X!=null) s.insertAdjacentHTML('beforeend',`<circle cx="${X}" cy="${Y}" r="12" fill="none" stroke="#ff2a2a" stroke-width="1.4"/>`);
  if(cl!=='base') HR6.play(s,cl,{hold:true}); s.querySelectorAll('[data-hp]').forEach(e=>e.getAnimations().forEach(a=>{ a.pause(); a.currentTime=(a.animationName&&cl!=='base'?0:t)*1000; })); } }"""
async def main():
    p = argparse.ArgumentParser(); p.add_argument('key'); p.add_argument('clips', nargs='?', default='all'); p.add_argument('--w'); p.add_argument('--arm'); p.add_argument('--step', type=int, default=30); p.add_argument('--min', type=float, default=3); p.add_argument('--v', action='store_true')
    p.add_argument('--sheet'); p.add_argument('--n', type=int, default=16); p.add_argument('--at', help='feste Zeitpunkte fuer --sheet: clip:t0:t1:n,...'); p.add_argument('--cw', type=int, default=460); p.add_argument('--cols', type=int, default=4); p.add_argument('--vb', default='-33 -28 190 190'); p.add_argument('--in', dest='inn'); p.add_argument('--over'); p.add_argument('--ground', help='Teile fuer die Bodenpruefung a+b (Standard: Beine, Fuesse, Arme, Haende, Kopf, Rumpf), "-" = aus'); p.add_argument('--y0', type=float, default=157); p.add_argument('--hits'); p.add_argument('--min-in', type=float, default=6); a = p.parse_args()
    ws = [[x for x in (w.split('=')[-1]).split('+')] for w in (a.w or W.get(a.key, '')).split(',') if w]
    inn = []
    for q in (a.inn if a.inn is not None else IN.get(a.key, '')).split(';'):
        if not q.strip(): continue
        m = re.match(r'(\w+)=([\w+]+)(?:@(.+))?$', q.strip())
        if not m: sys.exit('--in nicht lesbar: ' + q)
        cs = []
        for z in (m[3] or '').split('&'):
            if z: k = re.match(r'([xy])([<>])(-?[\d.]+)$', z.strip()); cs.append([k[1], k[2], float(k[3])])
        inn.append([m[1], m[2].split('+'), cs])
    over = [[q.split('=')[0].strip(), q.split('=')[1].strip().split('+')] for q in (a.over if a.over is not None else OV.get(a.key, '')).split(';') if q.strip()]
    if not ws and not inn and not over: sys.exit('Waffenteile mit --w nennen (Namen = data-hp), oder --in / --over')
    arm = dict(x.split('=') for x in (a.arm or A.get(a.key, '')).split(',') if x)
    async with async_playwright() as pw:
        b = await pw.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--host-resolver-rules=MAP * ~NOTFOUND']); pg = await (await b.new_context(viewport={'width': a.cw * a.cols, 'height': 600})).new_page(); await pg.route(re.compile(r'^(https?|wss?):'), lambda r: r.abort()); pg.on('pageerror', lambda e: print('PAGEERR', str(e)[:300]))
        await pg.set_content('<meta charset=utf-8><body>'); await pg.add_script_tag(content=''.join(open(D + f + '.js').read() + '\n' for f in ['core'] + DEPS.get(a.key, []) + [FILE(a.key)]))
        r = await pg.evaluate(JS, dict(key=a.key, clips=a.clips.split(','), w=ws, arm=arm, step=a.step, min=a.min, inn=inn, over=over, ground='' if a.ground == '-' else a.ground, y0=a.y0, minIn=a.min_in))
        if a.v:
            for q in r['info']:
                if q['ph'] == 0: print(f"{q['cl']:8} {q['w']:5} {'vor' if q['front'] else 'HINTER':6} {q['o']:7} {q['a']:.2f}-{q['b']:.2f} s, bis {q['h']:.0f}")
        for e in r['err']: print(e)
        print(f"{a.key}: {len(r['err'])} Meldungen, {len(r['info'])} Ueberdeckungen geprueft")
        if r['miss']: print('Teile nicht gefunden:', ', '.join(r['miss']))
        if a.hits:
            seen = {}
            for q in sorted(r['hits'], key=lambda q: q['ph']): seen.setdefault((q['cl'], q['l']), q)
            ts = [[q['cl'], q['t'], q['ph'], q['x'], q['y']] for q in list(seen.values())[:24]]
            if not ts: print('--hits: keine Treffer, kein Bild')
            else: await pg.set_viewport_size({'width': a.cw * a.cols, 'height': a.cw * -(-len(ts) // a.cols)}); await pg.evaluate(SH, dict(key=a.key, t=ts, cw=a.cw, cols=a.cols, vb=a.vb)); await pg.wait_for_timeout(200); await pg.screenshot(path=a.hits); print(a.hits)
        if a.sheet:
            if a.at: ts = [[c, float(t0) + (float(t1) - float(t0)) * i / max(1, int(n) - 1)] for c, t0, t1, n in (x.split(':') for x in a.at.split(',')) for i in range(int(n))]
            else: ts = [[c, t] for c, l in r['own'].items() for t in l]; ts = [ts[round(i * (len(ts) - 1) / max(1, a.n - 1))] for i in range(min(a.n, len(ts)))]
            await pg.set_viewport_size({'width': a.cw * a.cols, 'height': a.cw * -(-len(ts) // a.cols)}); await pg.evaluate(SH, dict(key=a.key, t=ts, cw=a.cw, cols=a.cols, vb=a.vb)); await pg.wait_for_timeout(200); await pg.screenshot(path=a.sheet); print(a.sheet)
        await b.close(); sys.exit(1 if r['err'] else 0)
asyncio.run(main())
