#!/usr/bin/env python3
"""Musik v3 – Hörproben und Messungen (Playwright + Chromium, OfflineAudioContext -> WAV -> MP3 192 kbps).

  python3 tools/music3/render.py song NAME [--secs S] [--tail S] [--out DATEI.mp3]   neues Lied (volle Länge + Loop-Übergang)
  python3 tools/music3/render.py all                                                   alle neuen Lieder -> bilder/musik/neu_*.mp3
  python3 tools/music3/render.py old NAME [--secs 60] [--game /tmp/m3/g.html]          altes Lied aus der gebauten HTML -> alt_*.mp3
  python3 tools/music3/render.py stems NAME                                            Lautheit je Spur (Mischung prüfen)
  python3 tools/music3/render.py cpu NAME                                              CPU (Offline-Faktor, Echtzeit-Planung), Speicher
  python3 tools/music3/render.py switch A B T                                          Überblendung A -> B bei Sekunde T (Hörprobe)
Ausgabe: /home/claude/dev/bilder/musik/ (gitignored). Messwerte als JSON auf stdout.
"""
import sys, os, json, base64, wave, argparse, time
import numpy as np
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = '/home/claude/dev/bilder/musik'
os.makedirs(OUT, exist_ok=True)
CHROME = '/usr/bin/google-chrome'

def browser(p):
    return p.chromium.launch(executable_path=CHROME if os.path.exists(CHROME) else None,
                             args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])

def open_preview(p):
    b = browser(p); pg = b.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:400]))
    pg.on('console', lambda m: errs.append('console: ' + m.text[:300]) if m.type in ('warning', 'error') else None)
    pg.goto('file://' + os.path.join(HERE, 'preview.html')); pg.wait_for_timeout(300)
    return b, pg, errs

def write_audio(b64, path_mp3, sr=44100, wav=False):
    pcm = np.frombuffer(base64.b64decode(b64), dtype=np.int16)
    if wav or os.environ.get('WAVDIR'):
        wp = os.path.join(os.environ.get('WAVDIR', OUT), os.path.basename(path_mp3).replace('.mp3', '.wav'))
        with wave.open(wp, 'wb') as w:
            w.setnchannels(2); w.setsampwidth(2); w.setframerate(sr); w.writeframes(pcm.tobytes())
    import lameenc
    enc = lameenc.Encoder(); enc.set_bit_rate(192); enc.set_in_sample_rate(sr); enc.set_channels(2); enc.set_quality(2)
    data = enc.encode(pcm.tobytes()) + enc.flush()
    open(path_mp3, 'wb').write(data)
    return len(pcm) // 2 / sr

def render_new(pg, name, secs=None, tail=20, out=None, from_sec=0):
    info = pg.evaluate("n => { const C = M3.compile(M3.SONGS[n]); return {total: C.total, loopT: C.loopT, warn: C.warnings}; }", name)
    total = secs or (info['total'] + tail)
    t0 = time.time()
    res = pg.evaluate("""async ([n, secs, loopAt]) => {
        const t0 = performance.now(); await M3.prepare(M3.songInsts(n)); const tPrep = performance.now() - t0;
        const t1 = performance.now(); const buf = await M3.render(n, secs); const tRen = performance.now() - t1;
        const m = M3.measure(buf, {clickAt: loopAt ? [loopAt] : []});
        return {pcm: M3.toPCM16(buf), m, tPrep, tRen, bank: M3.bankBytes()}; }""", [name, total, info['total'] + 0.05 if not secs else None])
    out = out or os.path.join(OUT, f'neu_{name}.mp3')
    dur = write_audio(res['pcm'], out)
    m = res['m']
    return {'name': name, 'file': out, 'len': round(dur, 1), 'songLen': round(info['total'], 1), 'loopAt': round(info['total'], 1), 'loopTo': round(info['loopT'], 1),
            'peakDb': round(m['peakDb'], 2), 'lufs': round(m['lufs'], 1), 'st10': round(m['st10'], 1), 'st90': round(m['st90'], 1),
            'clicks': m['clicks'], 'prepMs': round(res['tPrep']), 'renderFactor': round(res['tRen'] / 1000 / dur, 4), 'warn': info['warn'][:10]}

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('cmd'); ap.add_argument('args', nargs='*')
    ap.add_argument('--secs', type=float); ap.add_argument('--tail', type=float, default=20); ap.add_argument('--out')
    ap.add_argument('--game', default='/tmp/m3/g.html')
    a = ap.parse_args()
    with sync_playwright() as p:
        if a.cmd == 'old':
            b = browser(p); pg = b.new_page(); errs = []
            pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
            pg.route('**/unpkg.com/**', lambda r: r.abort())
            pg.goto('file://' + a.game); pg.wait_for_timeout(1500)
            for name in a.args:
                secs = a.secs or 60
                res = pg.evaluate("""async ([n, s]) => { const b = await AUDIO.renderSong(n, s); return {pcm: (function(buf){
                    const n = buf.length, L = buf.getChannelData(0), R = buf.getChannelData(1), a = new Int16Array(n * 2);
                    for(let i = 0; i < n; i++){ a[2*i] = Math.max(-32768, Math.min(32767, Math.round(L[i] * 32767))); a[2*i+1] = Math.max(-32768, Math.min(32767, Math.round(R[i] * 32767))); }
                    const u = new Uint8Array(a.buffer); let s = ''; for(let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); })(b)}; }""", [name, secs])
                out = os.path.join(OUT, f'alt_{name}.mp3'); write_audio(res['pcm'], out)
                print(json.dumps({'old': name, 'file': out}))
            if errs: print('ERR', errs)
            return
        b, pg, errs = open_preview(p)
        if a.cmd == 'song':
            for n in a.args: print(json.dumps(render_new(pg, n, a.secs, a.tail, a.out)))
        elif a.cmd == 'all':
            names = pg.evaluate("Object.keys(M3.SONGS)")
            allres = []
            for n in names:
                r = render_new(pg, n, None, a.tail); allres.append(r); print(json.dumps(r), flush=True)
            json.dump(allres, open(os.path.join(OUT, 'messwerte.json'), 'w'), indent=1)
        elif a.cmd == 'stems':
            n = a.args[0]
            res = pg.evaluate("""async n => { const s = M3.SONGS[n], C = M3.compile(s), secs = Math.min(C.total, 200), out = {};
                await M3.prepare(M3.songInsts(n));
                for(const tn of Object.keys(s.tracks)){ const keep = s.tracks; const solo = {}; Object.keys(keep).forEach(k => solo[k] = Object.assign({}, keep[k], {vol: k === tn ? (keep[k].vol ?? 1) : 0}));
                  s.tracks = solo; delete s._c; const buf = await M3.render(n, secs, {master: 'none'}); s.tracks = keep; delete s._c;
                  const m = M3.measure(buf); out[tn] = [Math.round(m.lufs * 10) / 10, Math.round(m.peakDb * 10) / 10, Math.round(m.st90 * 10) / 10]; }
                return out; }""", n)
            for k, v in sorted(res.items(), key=lambda x: -x[1][0] if x[1][0] == x[1][0] and x[1][0] > -200 else 999): print(f'{k:12s} LUFS {v[0]:7.1f}  peak {v[1]:6.1f}  st90 {v[2]:6.1f}')
        elif a.cmd == 'cpu':
            n = a.args[0]
            res = pg.evaluate("""async n => {
                const t0 = performance.now(); await M3.prepare(M3.songInsts(n)); const prep = performance.now() - t0;
                const t1 = performance.now(); const b = await M3.render(n, 60); const ren = (performance.now() - t1) / 60000;
                // Echtzeit: Regie im AudioContext 20 s laufen lassen, Zeit im Hauptthread (Planung) messen
                const ctx = new AudioContext(); await ctx.resume(); const d = new M3.Director(ctx, ctx.destination, {realtime: false});
                let busy = 0, ticks = 0; const tick = d.tick.bind(d); d.tick = (...a) => { const s = performance.now(); tick(...a); busy += performance.now() - s; ticks++; };
                d._switch(n, {}); const id = setInterval(() => d.tick(), 120); const tw = performance.now();
                await new Promise(r => setTimeout(r, 20000)); clearInterval(id); const wall = performance.now() - tw;
                const ct = ctx.currentTime; await ctx.close();
                return {prepMs: Math.round(prep), offlineFactor: ren, mainThreadPct: busy / wall * 100, ticks, ctxAdvance: ct, bankMB: M3.bankBytes() / 1e6, bank: M3.bankInfo()}; }""", n)
            print(json.dumps(res))
        elif a.cmd == 'switch':
            A, B, T = a.args[0], a.args[1], float(a.args[2])
            res = pg.evaluate("""async ([A, B, T]) => { const buf = await M3.renderSwitch(A, B, T, T + 14, {opt: {skip: B.includes('fight')}}); return {pcm: M3.toPCM16(buf), m: M3.measure(buf)}; }""", [A, B, T])
            out = a.out or os.path.join(OUT, f'neu_wechsel_{A}_zu_{B}.mp3'); write_audio(res['pcm'], out)
            print(json.dumps({'file': out, 'peakDb': res['m']['peakDb'], 'lufs': res['m']['lufs']}))
        if errs: print('ERR', json.dumps(errs[:20]))
        b.close()

if __name__ == '__main__':
    main()
