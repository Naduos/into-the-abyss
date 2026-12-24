#!/usr/bin/env python3
"""Video von hero_atk_view.py kleiner machen (zum Verschicken, Grenze 30 MB). usage: mp4_klein.py <in.mp4> <out.mp4> [Bitrate, Standard 1.5e6] [Breite, Standard 1280]"""
import asyncio, base64, functools, http.server, os, struct, sys, threading
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import hero_atk_view as V
from playwright.async_api import async_playwright
src, out = map(os.path.abspath, sys.argv[1:3]); br = float(sys.argv[3]) if len(sys.argv) > 3 else 1.5e6; W = int(sys.argv[4]) if len(sys.argv) > 4 else 1280
d = open(src, 'rb').read(); m = d.index(b'moov'); at = lambda t: d.index(t, m) + 4; U = lambda o, n=1: struct.unpack(f'>{n}I', d[o:o + 4 * n])
a = at(b'avcC'); desc = d[a:a + U(a - 8)[0] - 8]; w, h = struct.unpack('>HH', d[at(b'avc1') + 24:at(b'avc1') + 28]); N = U(at(b'stsz') + 8)[0]; sz = U(at(b'stsz') + 12, N)
ns = U(at(b'stss') + 4)[0]; key = [x - 1 for x in U(at(b'stss') + 8, ns)]; off = U(at(b'stco') + 8)[0]; fps = round(U(at(b'mdhd') + 12)[0] / U(at(b'stts') + 12)[0])
JS = """async o=>{ const buf=await(await fetch('/'+o.f)).arrayBuffer(), K=new Set(o.key), b64=u=>{ let s=''; for(let i=0;i<u.length;i+=32768) s+=String.fromCharCode(...u.subarray(i,i+32768)); return btoa(s); }; const c=new OffscreenCanvas(o.W,o.H), x=c.getContext('2d'); x.imageSmoothingQuality='high'; const ch=[]; let desc=null, n=0;
 const enc=new VideoEncoder({output:(k,m)=>{ const b=new Uint8Array(k.byteLength); k.copyTo(b); if(m&&m.decoderConfig&&m.decoderConfig.description) desc=new Uint8Array(m.decoderConfig.description); ch.push([k.type==='key',b]); }, error:e=>console.error(e)}); enc.configure({codec:'avc1.640028', width:o.W, height:o.H, bitrate:o.br, framerate:o.fps, avc:{format:'avc'}});
 const dec=new VideoDecoder({output:f=>{ x.drawImage(f,0,0,o.W,o.H); const g=new VideoFrame(c,{timestamp:f.timestamp, duration:1e6/o.fps}); f.close(); enc.encode(g,{keyFrame:n++%(o.fps*3)===0}); g.close(); }, error:e=>console.error(e)}); dec.configure({codec:'avc1.640028', description:Uint8Array.from(atob(o.desc),q=>q.charCodeAt(0)), codedWidth:o.w, codedHeight:o.h});
 let p=o.off; for(let i=0;i<o.sz.length;i++){ dec.decode(new EncodedVideoChunk({type:K.has(i)?'key':'delta', timestamp:Math.round(i*1e6/o.fps), data:new Uint8Array(buf,p,o.sz[i])})); p+=o.sz[i]; while(dec.decodeQueueSize>8||enc.encodeQueueSize>8) await new Promise(r=>setTimeout(r,3)); } await dec.flush(); await enc.flush(); return {desc:b64(desc), ch:ch.map(([k,b])=>[k,b64(b)])}; }"""
async def main():
    H = type('Q', (http.server.SimpleHTTPRequestHandler,), {'log_message': lambda *a: None}); s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=os.path.dirname(src))); threading.Thread(target=s.serve_forever, daemon=True).start()
    ow = min(W, w) // 2 * 2; oh = round(h * ow / w) // 2 * 2
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1']); pg = await b.new_page(); pg.on('console', lambda q: print(q.text[:200])); await pg.goto(f'http://127.0.0.1:{s.server_port}/__leer')
        r = await pg.evaluate(JS, dict(f=os.path.basename(src), key=key, sz=sz, off=off, w=w, h=h, W=ow, H=oh, br=br, fps=fps, desc=base64.b64encode(desc).decode())); await b.close()
    assert len(r['ch']) == N, (len(r['ch']), N); open(out, 'wb').write(V.mp4(base64.b64decode(r['desc']), [(k, base64.b64decode(c)) for k, c in r['ch']], ow, oh, fps)); print(out, N, 'Bilder', f'{N / fps:.0f} s', os.path.getsize(out) // 1024, 'KB')
asyncio.run(main())
