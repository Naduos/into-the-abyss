"""Lautheit aller Klaenge, so wie sie am Ausgang ankommen (Regler, Kompressoren, SNDMIX inbegriffen), Musik aus.
  GAME=/tmp/x/g.html python3 tools/klangmess.py [ausgabe.json] [regex]    Wert: lautestes 100-ms-Fenster in dB, K-gewichtet (wie das Ohr hoert)"""
import asyncio, base64, json, os, re, sys
import numpy as np
from playwright.async_api import async_playwright
GAME = os.environ.get('GAME', '/tmp/bt/g.html'); OUT = sys.argv[1] if len(sys.argv) > 1 else '/tmp/bt/klang.json'; RX = re.compile(sys.argv[2] if len(sys.argv) > 2 else '.'); STEP = 2.5; SR = 44100
FAKE = """{ const sec=%d; class F extends OfflineAudioContext{ constructor(){ super(2, 44100*sec, 44100); window.__CTX=this; } get currentTime(){ return window.__REAL!=null ? (performance.now()-window.__REAL)/1000 : (window.__T||0); } get state(){ return 'running'; } resume(){ return Promise.resolve(); } suspend(){ return Promise.resolve(); } close(){ return Promise.resolve(); } } window.AudioContext=F; window.webkitAudioContext=F; }
localStorage.setItem('dc-tips', JSON.stringify({v:1,seen:[],intro:[],off:true,tutAsked:true,tutDone:true}));"""
RENDER = """async()=>{ const b=await OfflineAudioContext.prototype.startRendering.call(__CTX), l=b.getChannelData(0), r=b.getChannelData(1), o=new Int16Array(l.length); for(let i=0;i<l.length;i++) o[i]=Math.max(-32767,Math.min(32767,(l[i]+r[i])*16383)); let s=''; const u=new Uint8Array(o.buffer); for(let i=0;i<u.length;i+=32768) s+=String.fromCharCode.apply(null,u.subarray(i,i+32768)); return btoa(s); }"""
def kgew(x):   # BS.1770-Hoerfilter im Frequenzbereich (Anhebung ab 1,7 kHz, Tiefbass weg)
    n = 1 << int(np.ceil(np.log2(len(x) + 4096))); z = np.exp(-2j * np.pi * np.arange(n // 2 + 1) / n); H = 1
    for b, a in (([1.53512485958697, -2.69169618940638, 1.19839281085285], [1, -1.69065929318241, 0.73248077421585]), ([1, -2, 1], [1, -1.99004745483398, 0.99007225036621])): H = H * (b[0] + b[1] * z + b[2] * z * z) / (a[0] + a[1] * z + a[2] * z * z)
    return np.fft.irfft(np.fft.rfft(x, n) * H, n)[:len(x)]
def kurve(x, n=0.1, h=0.01):
    y = np.concatenate([[0], np.cumsum(kgew(x) ** 2)]); w, s = int(n * SR), int(h * SR); i = np.arange(0, len(x) - w, s); return 10 * np.log10((y[i + w] - y[i]) / w + 1e-12)
async def seite(p, sec):
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--host-resolver-rules=MAP * ~NOTFOUND', '--autoplay-policy=no-user-gesture-required']); pg = await b.new_page(viewport={'width': 1280, 'height': 720}); await pg.add_init_script(FAKE % sec); await pg.goto('file://' + GAME); await pg.wait_for_timeout(2500); return b, pg
LISTE = """()=>{ const L=[], T=Object.keys(SNDMIX.T), basis='card hammer upgraded whoosh upwhoosh coinclink coin socket chainbrk gtick ghit shine bump swirl fuse poof reveal win defeat heal block click shoptone register shopsell sell crackle fire rest rock drip heartbeat vine snow blade sandfx smoke crack coinloss curse gong orb critfx shuffle nfpunch rage warcry bleed caw rumble cthulhu sgmel sgcheer sgovation sgshutdown sgtumult sgspot sgencore sgmicdrop sgfinale roar execfx radtick thdoubles toll chime rune chain tick shatter suck runefusestone acwhisper'.split(' ');
 for(const k of basis) L.push([k,k,{}]); L.push(['hit','hit',{}],['hit:hero','hit',{hero:true}],['hit:blocked','hit',{blocked:true}],['card:attack','card','attack'],['card:skill','card','skill']);
 for(const t of T) if(t.includes(':')&&!t.startsWith('hit')){ const [n,k]=t.replace('!','').split(':'); L.push([t,n,n==='death'?{b:k}:{k,last:t.endsWith('!')}]); } for(const k in HRS.S) L.push(['hrev:'+k,'hrev',{k}]); try{ for(const k of Object.keys(DFX.FX)) L.push(['dbf:'+k,'dbf',{k}]); }catch(e){}
 try{ for(const k in SVK) L.push(['svatk:'+k,'svatk',{k,imp:.3}]); }catch(e){} return L; }"""
async def main():
    async with async_playwright() as p:
        b, pg = await seite(p, 5); L = [x for x in await pg.evaluate(LISTE) if RX.search(x[0])]; await b.close(); d = {}; L = list({x[0]: x for x in L}.values()); W = 45; sem = asyncio.Semaphore(5)
        async def teil(T):
            async with sem:
                b, pg = await seite(p, int(len(T) * STEP + 6))
                await pg.evaluate("""async([T,st])=>{ window.__T=.5; AUDIO.resume(); OPT.vol=80; OPT.sfx=80; OPT.music=0; try{ if(MUSIC3) 0; }catch(e){} AUDIO.volumes(); let i=0; for(const [n,k,o] of T){ window.__T=2+st*i++; try{ AUDIO.sfx(k, typeof o==='object'?Object.assign({},o):o); }catch(e){} if(i%8===0) await new Promise(q=>setTimeout(q,0)); } window.__T=1e6; }""", [T, STEP])
                x = np.frombuffer(base64.b64decode(await pg.evaluate(RENDER)), np.int16) / 32768; await b.close(); K = kurve(x)
                for j, t in enumerate(T): d[t[0]] = [round(float(max(K[int((2 + STEP * (j + r * len(T)) - .05) / .01):int((2 + STEP * (j + r * len(T) + 1) - .2) / .01)])), 1) for r in range(1)]
        await asyncio.gather(*[teil(L[i:i + W]) for i in range(0, len(L), W)])
    json.dump(d, open(OUT, 'w'), indent=0); print(len(d), 'Klaenge'); return d
if __name__ == '__main__': asyncio.run(main())
