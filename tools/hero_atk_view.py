#!/usr/bin/env python3
"""Heldenangriffe (ev2/c30/hero_atk/*.js) im echten Kampf ansehen, ohne das Spiel zu veraendern. Laedt eine Kopie, setzt die neuen Figuren (HR6) und Angriffe zur Laufzeit ein
und stellt danach die Uhr von Hand weiter (jedes Bild genau 1/fps), dadurch ruckelt nichts, auch wenn der Rechner ausgelastet ist.
  hero_atk_view.py <plan.json> <out>          out = .png (Bogen aller Bilder) oder .mp4
  hero_atk_view.py pair <out.mp4 oder ordner/> <plan.json> ...   Vergleich oben alt, unten neu; join <out.mp4> <ordner/> ... setzt Teile zusammen
plan: {"party":["knight"],"specs":["templar"],"biome":"forest","foes":["oakshield","dewlily"],"old":0,"fps":30,"runs":[{"card":"smite","hero":0,"target":0,"ms":1500,"text":"..","kind":"multi","hits":3}],
       "from":0,"to":1500,"step":33,"crop":[x,y,w,h],"cols":5,"zoom":1,"speed":1,"light":0}
GAME = Kopie des gebauten Spiels (Figuren, ENFX, HATK sind drin). Neue Klasse vor dem Einhaengen: "atk":["datei"] laedt ev2/c30/hero_atk/datei.js dazu. "boss":1 statt "foes" = Boss des Bioms. "built":0 = Stand vor dem Einbau (laedt alles selbst).
"old":1 (setzt pair) nimmt statt GAME die Kopie aus GAME_OLD. "card" = Schluessel oder Name; "pre"/"js" = Code vor bzw. nach dem Ausspielen (h = Held, E = Gegner); "punch":1 oder {Felder am Helden} = Counter Punch des Knockout Champion statt einer Karte. "ev" = [[ms, Karte oder Code], ...] waehrend des Laufs; "kind"/"hits" erzwingen Angriffsart, Trefferzahl und Zahl der Ziele (die Karte wird dafuer nur im Test veraendert).
"""
import re, asyncio, base64, io, json, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont
from playwright.async_api import async_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); C30 = ROOT + '/ev2/c30/'; GAME = os.environ.get('GAME', '/home/claude/src/game.html')
CLOCK = r"""(()=>{ const pn=performance.now.bind(performance), dn=Date.now, st=window.setTimeout.bind(window), ct=window.clearTimeout.bind(window), si=window.setInterval.bind(window), ci=window.clearInterval.bind(window), raf=window.requestAnimationFrame.bind(window), ca=window.cancelAnimationFrame.bind(window);
 let man=false, vt=0, d0=0, id=1e9, Q=[], R=[]; const real=ms=>new Promise(r=>st(r,ms));
 performance.now=()=>man?vt:pn(); Date.now=()=>man?d0+vt:dn();
 window.setTimeout=(f,ms=0,...a)=>{ if(!man) return st(f,ms,...a); const i=++id; Q.push({i,at:vt+Math.max(0,+ms||0),f:()=>typeof f==='function'?f(...a):0}); return i; };
 const CL=new Set(); window.setInterval=(f,ms=0,...a)=>{ if(!man) return si(f,ms,...a); const i=++id, g=()=>{ CL.delete(i); f(...a); if(!CL.delete(i)) Q.push({i,at:vt+Math.max(4,ms),f:g}); }; Q.push({i,at:vt+Math.max(4,ms),f:g}); return i; };
 window.clearTimeout=i=>{ if(i>1e9) Q=Q.filter(q=>q.i!==i); else ct(i); }; window.clearInterval=i=>{ if(i>1e9){ CL.add(i); Q=Q.filter(q=>q.i!==i); } else ci(i); };
 window.requestAnimationFrame=f=>{ if(!man) return raf(f); const i=++id; R.push({i,f}); return i; }; window.cancelAnimationFrame=i=>{ if(i>1e9) R=R.filter(q=>q.i!==i); else ca(i); };
 const seen=new Map(), micro=async()=>{ for(let i=0;i<12;i++) await Promise.resolve(); };
 const anims=dt=>{ for(const a of document.getAnimations()){ let s=seen.get(a); if(s==null){ const c=a.currentTime; s={t:dt==null?+c||0:0}; if(a.playState!=='paused'){ a.pause(); a.currentTime=s.t; } else s.p=1; seen.set(a,s); continue; } if(s.p) continue; s.t+=dt||0; const e=a.effect&&a.effect.getComputedTiming().endTime; if(e!=null&&s.t>=e){ if(!s.f){ s.f=1; a.finish(); } } else a.currentTime=s.t; } };
 window.CLK={ on(){ vt=pn(); d0=dn()-vt; man=true; document.querySelectorAll('svg').forEach(s=>{ try{ s.pauseAnimations(); }catch(e){} }); anims(null); }, t:()=>vt,
  async step(dt){ const end=vt+dt; for(let g=0;g<400;g++){ Q.sort((a,b)=>a.at-b.at); if(!Q.length||Q[0].at>end) break; const q=Q.shift(); vt=Math.max(vt,q.at); try{ q.f(); }catch(e){ console.error('timer',e); } await micro(); } vt=end; const r=R; R=[]; r.forEach(q=>{ try{ q.f(vt); }catch(e){ console.error('raf',e); } }); await micro(); anims(dt); await micro(); } }; })();"""
FIGHT = r"""async(o)=>{ OPT.speed=50; OPT.tips=0; hideTitle(); const roles=Object.fromEntries(o.party.map(id=>[id,'host'])); dispatch({t:'start', seed:o.seed||101, roles, party:o.party, specs:Object.fromEntries(o.party.map((id,i)=>[id,(o.specs||[])[i]||SPECS[clsOf(id)][0].id])), mode:'solo'}); await new Promise(r=>setTimeout(r,300));
 S.phase='fight'; S.formation=S.party.slice(); hideAllScreens(); S.biome=o.biome; S.affix=Object.keys(AFFIXES).find(k=>AFFIXES[k].biome===o.biome)||S.affix; S.biomeIdx=1; S.room=3; S.fight=2; S.biomeFor=3; document.querySelectorAll('#overlay,#banner,#biomeIntro').forEach(e=>e.classList.remove('show')); if(o.foes){ const _s=spawnEnemies; spawnEnemies=function(){ return {list:o.foes.map(k=>makeEnemy(BT[k],1)),special:null}; }; await Promise.race([startFight('normal'),new Promise(r=>setTimeout(r,50))]); spawnEnemies=_s; } else startFight(o.boss?'boss':'normal'); }"""
SETUP = r"""(o)=>{ OPT.speed=o.speed||1; try{ IDLE_ST.next=1e15; }catch(e){} if(o.light!=null) OPT.light=o.light; const E=S.enemies.filter(e=>!e.dead); E.forEach((e,i)=>{ if(i>=(o.enemies||9)){ e.dead=true; if(e.el) e.el.remove(); } }); S.enemies=S.enemies.filter(e=>!e.dead); S.enemies.forEach(e=>{ e.hp=e.maxHp=o.hp||500; e.block=0; updateUnit(e); });
 if(!o.old&&o.built===0) heroList().forEach(h=>{ const k=(o.keys&&o.keys[h.spec])||h.spec, sp=h.el.querySelector('.sprite'), old=sp.querySelector(':scope > svg'); if(!HR_ART[k]) return; const d=document.createElement('div'); d.innerHTML=svgUid(HR_ART[k]); old.replaceWith(d.firstChild); h.el.classList.add('hrT'); }); }"""
PLAY = r"""(o)=>{ const h=typeof o.hero==="string"?heroList().find(x=>x.spec===o.hero):heroList()[o.hero||0], E=S.enemies.filter(e=>!e.dead); h.energy=10; h.hp=h.maxHp; if(o.block) h.block=o.block; if(o.pre&&o.punch) eval(o.pre); if(o.punch){ h.koOverFury=10; h.koAM=false; h.koTimes=0; if(typeof o.punch==='object') Object.assign(h,o.punch); h.koMark=(E[o.target||0]||E[0]).id; h._gxCard=null; if(o.kill) E.forEach(e=>{ e.hp=o.kill; }); knockoutPunch(h); return; } const key=CARDS[o.card]?o.card:Object.keys(CARDS).find(k=>CARDS[k].name===o.card&&(!CARDS[k].spec||CARDS[k].spec===h.spec)), D=CARDS[key]; if(!D) throw Error('Karte '+o.card); if(o.pre) eval(o.pre);
 h.hand.length=0; h.hand.push({key,id:'t'+Math.random(),gems:[]}); if(o.kill) E.forEach(e=>{ e.hp=o.kill; });
 if(o.kind||o.hits){ const _s=stats; if(!window.__st){ window.__st=1; stats=function(c){ const r=_s.apply(this,arguments), q=window.__ov; if(q&&c&&c.key===q.key){ if(q.hits){ r.hits=q.hits; r.hitsMin=r.hitsMax=undefined; } if(q.kind==='area'){ r.aoe=true; r.atkType='aoe'; } if(q.kind==='pierce'||q.kind==='splash'){ r.aoe=false; r.atkType=q.kind; } if(q.kind==='splash') r.extra=3; if(q.dmg) r.dmg=q.dmg; } return r; }; } window.__ov={key,hits:o.hits,kind:o.kind,dmg:o.dmg||9}; } else window.__ov=null;
 S.busy=false; playCard(h,0,E[o.target||0]); }"""
def scripts(o):
    if o.get('built', 1): return '\n'.join(open(C30 + f'hero_atk/{f}.js').read() for f in o.get('atk', []))
    fs = [C30 + 'enemy_atk/core.js', C30 + 'enemy_atk/fx.js', C30 + 'hero_rev/core.js']
    out = '\n'.join(open(f).read() for f in fs) + '\nHR6.run();\n'
    out += '\n'.join(open(C30 + f'hero_rev/{f}.js').read() for f in o.get('files', ['templar', 'barbarian', 'gladiator'])) + '\n'
    return out + '\n'.join(open(C30 + f'hero_atk/{f}.js').read() for f in ['core'] + o.get('atk', ['knight']) if os.path.exists(C30 + f'hero_atk/{f}.js'))
async def open_game(p, o, w=1280, h=720):
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--host-resolver-rules=MAP * ~NOTFOUND']); c = await b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=o.get('scale', 1)); await c.route(re.compile(r'^(https?|wss?):'), lambda r: r.abort())
    await c.add_init_script(CLOCK); await c.add_init_script("try{ localStorage.setItem('dc-tips', JSON.stringify({v:1, seen:[], intro:[], off:true, tutAsked:true, tutDone:true})); }catch(e){}")
    pg = await c.new_page(); pg.on('pageerror', lambda e: print('PAGEERR', str(e)[:400])); pg.on('console', lambda m: m.type == 'error' and 'ERR_' not in m.text and print('ERR', m.text[:300]))
    await pg.goto('file://' + (os.environ.get('GAME_OLD', GAME) if o.get('old') else GAME)); await pg.wait_for_timeout(2500); await pg.evaluate(FIGHT, dict(biome='forest', party=['knight'], **{k: v for k, v in o.items() if k not in ('biome', 'party')}) | {'biome': o.get('biome', 'forest'), 'party': o['party']}); await pg.wait_for_timeout(4500)
    if not o.get('old') and scripts(o): await pg.add_script_tag(content=scripts(o))
    await pg.evaluate(SETUP, o); await pg.wait_for_timeout(1500); await pg.evaluate('()=>CLK.on()')
    for _ in range(6): await pg.evaluate('()=>CLK.step(33)')
    return b, pg
async def run(o, on):   # on(bild, lauf, ms)
    async with async_playwright() as p:
        b, pg = await open_game(p, o); st = o.get('step', 1000 / o.get('fps', 30))
        for i, r in enumerate(o['runs']):
            t = 0; f, to = r.get('from', o.get('from', 0)), r.get('to', r.get('ms', o.get('to', 1500)))
            for k in range(r.get('lead', 0)): await pg.evaluate('s=>CLK.step(s)', st); await on(await shot(pg, o), r, -1)
            for q in [r] + r.get('also', []): await pg.evaluate(PLAY, q)
            if r.get('js'): await pg.evaluate(r['js'])
            ev = sorted(r.get('ev', []), key=lambda e: e[0])
            while t <= to:
                while ev and ev[0][0] <= t: x = ev.pop(0)[1]; await (pg.evaluate(PLAY, {'card': x, 'target': r.get('target', 0), 'hero': r.get('hero', 0)}) if '(' not in x else pg.evaluate("s=>{ const h=heroList()[0], E=S.enemies.filter(e=>!e.dead); eval(s); }", x))
                if t >= f: await on(await shot(pg, o), r, t)
                await pg.evaluate('s=>CLK.step(s)', st); t += st
            for _ in range(r.get('gap', 20)): await pg.evaluate('()=>CLK.step(33)')
        await b.close()
async def shot(pg, o):
    c = o.get('crop'); return await pg.screenshot(type='jpeg', quality=92, **({'clip': dict(x=c[0], y=c[1], width=c[2], height=c[3])} if c else {}))
def font(s): 
    try: return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', s)
    except Exception: return ImageFont.load_default()
ENC = """async(o)=>{ const im=window.IM; const c=document.createElement('canvas'); c.width=o.w; c.height=o.h; const x=c.getContext('2d'); const ch=[]; let desc=null; const cfg={codec:'avc1.640028',width:o.w,height:o.h,bitrate:o.br||6e6,framerate:o.fps,avc:{format:'avc'}}; const ok=await VideoEncoder.isConfigSupported(cfg); if(!ok.supported) return null;
 const enc=new VideoEncoder({output:(k,m)=>{ const b=new Uint8Array(k.byteLength); k.copyTo(b); if(m&&m.decoderConfig&&m.decoderConfig.description) desc=new Uint8Array(m.decoderConfig.description); ch.push([k.type==='key',b]); },error:e=>console.error(e)}); enc.configure(cfg);
 for(let i=0;i<im.length;i++){ const b=await createImageBitmap(im[i]); x.drawImage(b,0,0,o.w,o.h); b.close(); const f=new VideoFrame(c,{timestamp:i*1e6/o.fps,duration:1e6/o.fps}); enc.encode(f,{keyFrame:i%(o.fps*2)===0}); f.close(); while(enc.encodeQueueSize>8) await new Promise(r=>setTimeout(r,5)); } await enc.flush();
 const b64=u=>{ let s=''; for(let i=0;i<u.length;i+=32768) s+=String.fromCharCode(...u.subarray(i,i+32768)); return btoa(s); }; return {desc:b64(desc),ch:ch.map(([k,b])=>[k,b64(b)])}; }"""
def mp4(desc, ch, w, h, fps):   # kleinster gueltiger MP4-Behaelter fuer H.264
    from struct import pack as P
    bx = lambda t, *d: P('>I', 8 + sum(map(len, d))) + t + b''.join(d); fb = lambda t, *d: bx(t, b'\0\0\0\0', *d); N = len(ch); TS = fps * 1000; D = N * 1000; M = P('>9i', 65536, 0, 0, 0, 65536, 0, 0, 0, 0x40000000)
    ftyp = bx(b'ftyp', b'isom', P('>I', 512), b'isomiso2avc1mp41')
    def moov(off):
        avc1 = bx(b'avc1', bytes(6) + P('>H', 1) + bytes(16) + P('>HH', w, h) + P('>II', 0x480000, 0x480000) + bytes(4) + P('>H', 1) + bytes(32) + P('>Hh', 24, -1), bx(b'avcC', desc))
        stbl = bx(b'stbl', fb(b'stsd', P('>I', 1), avc1), fb(b'stts', P('>III', 1, N, 1000)), fb(b'stss', P('>I', sum(k for k, _ in ch)), *[P('>I', i + 1) for i, (k, _) in enumerate(ch) if k]), fb(b'stsc', P('>IIII', 1, 1, N, 1)), fb(b'stsz', P('>II', 0, N), *[P('>I', len(b)) for _, b in ch]), fb(b'stco', P('>II', 1, off)))
        minf = bx(b'minf', bx(b'vmhd', P('>I', 1) + bytes(8)), bx(b'dinf', fb(b'dref', P('>I', 1), bx(b'url ', P('>I', 1)))), stbl)
        mdia = bx(b'mdia', fb(b'mdhd', P('>IIII', 0, 0, TS, D) + P('>HH', 0x55c4, 0)), fb(b'hdlr', bytes(4) + b'vide' + bytes(12) + b'v\0'), minf)
        trak = bx(b'trak', bx(b'tkhd', P('>I', 3), P('>IIIII', 0, 0, 1, 0, D), bytes(8) + bytes(8), M, P('>II', w << 16, h << 16)), mdia)
        return bx(b'moov', fb(b'mvhd', P('>IIII', 0, 0, TS, D), P('>I', 65536), P('>H', 256), bytes(10), M, bytes(24), P('>I', 2)), trak)
    n = len(moov(0)); return ftyp + moov(len(ftyp) + n + 8) + bx(b'mdat', *[b for _, b in ch])
async def encode(frames, out, fps, br=6e6):
    w, h = Image.open(io.BytesIO(frames[0])).size; w -= w % 2; h -= h % 2
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--host-resolver-rules=MAP * ~NOTFOUND']); pg = await b.new_page(); await pg.goto('file:///dev/null'); await pg.evaluate('()=>{window.IM=[]}')
        for q in range(0, len(frames), 40): await pg.evaluate("f=>{ for(const s of f){ const b=atob(s), u=new Uint8Array(b.length); for(let i=0;i<b.length;i++) u[i]=b.charCodeAt(i); IM.push(new Blob([u],{type:'image/jpeg'})); } }", [base64.b64encode(f).decode() for f in frames[q:q + 40]])
        r = await pg.evaluate(ENC, dict(w=w, h=h, fps=fps, br=br)); await b.close()
    open(out, 'wb').write(mp4(base64.b64decode(r['desc']), [(k, base64.b64decode(c)) for k, c in r['ch']], w, h, fps)); print(out, len(frames), 'Bilder', os.path.getsize(out) // 1024, 'KB')
def pair(out, plans):   # Vergleichsvideo: oben alt, unten neu. Jeder Plan wird zweimal gespielt ("old" setzt das Werkzeug)
    allf = []
    async def one(o):
        fr = []
        async def on(b, r, t): fr.append((b, r.get('text', r['card'])))
        await run(o, on); return fr
    for pl in plans:
        o = json.load(open(pl)); a, b = (asyncio.run(one({**o, 'old': v})) for v in (1, 0))
        for (x, t), (y, _) in zip(a, b):
            I = Image.open(io.BytesIO(x)); J = Image.open(io.BytesIO(y)); S = Image.new('RGB', (I.width, I.height * 2 + 4), '#10141a'); S.paste(I, (0, 0)); S.paste(J, (0, I.height + 4)); d = ImageDraw.Draw(S)
            for k, (yy, w) in enumerate(((8, 'Alt: '), (I.height + 12, 'Neu: '))): d.text((12, yy), w + t, fill='#fff', stroke_width=3, stroke_fill='#000', font=font(20))
            q = io.BytesIO(); S.save(q, 'JPEG', quality=92); allf.append(q.getvalue())
    if out.endswith('/'): os.makedirs(out, exist_ok=True); [open(f'{out}{i:05d}.jpg', 'wb').write(f) for i, f in enumerate(allf)]; return print(out, len(allf))
    asyncio.run(encode(allf, out, 30))
def main():
    if sys.argv[1] == 'pair': return pair(sys.argv[2], sys.argv[3:])
    if sys.argv[1] == 'join': return asyncio.run(encode([open(f'{d}{f}', 'rb').read() for d in sys.argv[3:] for f in sorted(os.listdir(d))], sys.argv[2], 30, float(os.environ.get("BR", "4e6"))))
    o = json.load(open(sys.argv[1])); out = sys.argv[2]; fr = []
    async def on(b, r, t):
        if out.endswith('.png'):
            im = Image.open(io.BytesIO(b)); z = o.get('zoom', 1); im = im.resize((round(im.width * z), round(im.height * z)), Image.LANCZOS) if z != 1 else im; ImageDraw.Draw(im).text((6, 4), f"{r.get('text', r['card'])} {t:.0f}", fill='#fff', stroke_width=2, stroke_fill='#000', font=font(14)); fr.append(im)
        else: fr.append(b)
    asyncio.run(run(o, on))
    if out.endswith('.png'):
        c = o.get('cols', 5); w, h = fr[0].size; S = Image.new('RGB', (w * c, h * -(-len(fr) // c))); [S.paste(f, (i % c * w, i // c * h)) for i, f in enumerate(fr)]; S.save(out); print(out, S.size)
    else: asyncio.run(encode(fr, out, o.get('fps', 30)))
if __name__ == '__main__': main()
