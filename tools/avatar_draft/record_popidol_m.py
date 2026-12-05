# Pop Idol Variante M: alle Animationen im echten Spiel (private Kopie) aufnehmen -> /tmp/idolM_anim/<name>.mp4, overview.mp4, sheet.png
# Aufruf: python3 tools/avatar_draft/record_popidol_m.py   (GAME=/pfad/g.html, Standard /tmp/pidraft/g.html)
import asyncio, base64, json, os, shutil, struct, subprocess, time
from playwright.async_api import async_playwright
D = os.path.dirname(os.path.abspath(__file__)); OUT = '/tmp/idolM_anim'; os.makedirs(OUT, exist_ok=True)
GAME = os.environ.get('GAME', '/tmp/pidraft/g.html')
JS = '\n'.join(open(os.path.join(D, f)).read() for f in ['popidol_base.js', 'popidol_ribi.js', 'popidol_rose.js', 'popidol_m.js', 'popidol_m_snd.js', 'popidol_m_anim.js'])
CSS = open(os.path.join(D, 'popidol_m_anim.css')).read()
STEP = open('/tmp/latejoin.py').read().split('STEP = """')[1].split('"""')[0]
VW, VH = 1920, 1080
FONT = '/usr/share/fonts/opentype/inter/InterDisplay-MediumItalic.otf'
FONTB = next((os.path.join(r, f) for r, _, fs in os.walk('/usr/share/fonts') for f in fs if f.startswith('Inter') and 'Bold' in f and 'Italic' not in f), FONT)
SEG = [  # name, Titel, Dauer s, Ausschnitt ('hero' | 'field'), JS
 ('idle', 'Idle (Dauerbetrieb)', 9.5, 'hero', ''),
 ('ruhe', 'Ruhe-Moment: Kopfhörer auf, nickt im Takt', 4.4, 'hero', 'IDLE.popidol(PMH)'),
 ('cheer', 'Cheer-Gewinn (sgIdolGesture)', 1.6, 'hero', 'sgCheerFx(PMH, 2); sgIdolGesture(PMH)'),
 ('single', 'Angriff Einzel: Schallwellen-Stoß', 1.6, 'field', 'PMH._gxHitsTotal = 1; ATK_FX.popidol.hit(PMH, PME[0], 1, false)'),
 ('multi', 'Angriff Multi: Beat-Salve (4 Treffer)', 2.4, 'field', 'PMH._gxHitsTotal = 4; [0,1,2,3].forEach(i => setTimeout(() => ATK_FX.popidol.hit(PMH, PME[0], i + 1, i === 3), i * 300)); setTimeout(() => PMH._gxHitsTotal = 0, 1400)'),
 ('area', 'Angriff Area: Bühnen-Drop', 1.9, 'field', 'PMH._gxHitsTotal = 1; ATK_FX.popidol.area(PMH, PME, 1, false)'),
 ('pierce', 'Angriff Pierce: Schall-Laser', 1.8, 'field', 'PMH._gxHitsTotal = 1; ATK_FX.popidol.pierce(PMH, [PME[0], PME[1]], 1, false)'),
 ('spotlight', 'Spotlight auf Verbündeten', 2.0, 'party', 'sgSpotSet(PMA, PMH); sgSpotSync()'),
 ('starpower', 'Star-Power-Stufe', 2.0, 'party', 'pm4StarFx(PMH)'),
 ('hurt', 'Treffer-Reaktion (normal, dann stark + Cheer-Verlust)', 2.0, 'hero', 'AX.flash(PMH, "#ff4a4a", {b:1.3}); pm4Hurt(PMH); setTimeout(() => { AX.flash(PMH, "#ff4a4a", {b:1.5}); pm4Hurt(PMH, {big:true, cheerLost:true}); sgCheerLossFx(PMH); }, 900)'),
 ('death', 'Tod (mit Ton)', 3.6, 'hero', 'PMH.hp = 0; PMH.dead = true; updateUnit(PMH)'),
]
def wav(path, data, sr=44100):
    pcm = b''.join(struct.pack('<h', max(-32767, min(32767, int(v * 32767)))) for v in data)
    with open(path, 'wb') as f: f.write(b'RIFF' + struct.pack('<I', 36 + len(pcm)) + b'WAVEfmt ' + struct.pack('<IHHIIHH', 16, 1, 1, sr, sr * 2, 2, 16) + b'data' + struct.pack('<I', len(pcm)) + pcm)
async def main():
    vd = '/tmp/pidraft/vid'; shutil.rmtree(vd, ignore_errors=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width':VW, 'height':VH}, record_video_dir=vd, record_video_size={'width':VW, 'height':VH})
        pg = await ctx.new_page(); T0 = time.monotonic(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.route('**/unpkg.com/**', lambda r: r.abort())
        await pg.goto('file://' + GAME); await pg.wait_for_timeout(1200)
        party = ['knight', 'singer', 'mage', 'ranger']
        specs = {'knight':'templar', 'singer':'popidol', 'mage':'druid', 'ranger':'stormweaver'}
        await pg.evaluate(f"OPT.speed=3; dispatch({{t:'start', seed:21, roles:{json.dumps({k:'host' for k in party})}, party:{json.dumps(party)}, specs:{json.dumps(specs)}, mode:'solo'}})")
        for k in range(120):
            if await pg.evaluate("S.phase==='hero' && !busy()"): break
            await pg.evaluate(STEP); await pg.wait_for_timeout(200)
        await pg.add_style_tag(content=CSS)
        await pg.evaluate(JS + """;
          window.PM4_SND = PM4_SND;
          window.PMH = heroList().find(x => x.spec === 'popidol'); window.PMA = heroList().find(x => x.spec === 'templar'); window.PME = alive().filter(e => e.el);
          try { idleTick = () => {}; } catch(e){}
          { const ps = PMH.el.parentNode; ps.appendChild(PMH.el); }   // nur Vorschau: Pop Idol nach vorn (neben die Gegner) für engeren Bildausschnitt
          setInterval(() => { if(PMH.el && !PMH.dead) PMH.el.classList.remove('idle', 'done'); }, 40);
          SPEC_ART.popidol = B4_PI_M.svg; try { SPEC_ART_BASE.popidol = B4_PI_M.svg; } catch(e){}
          const sv = AX.sp(PMH).querySelector(':scope > svg'); if(sv) sv.outerHTML = B4_PI_M.svg;
          document.querySelectorAll('.hand, #hand, .handwrap').forEach(x => x.style.visibility = 'hidden');""")
        # Singer aktiv schalten (nicht ausgegraut)
        try: await pg.get_by_text('Pop Idol', exact=True).first.click(timeout=1500)
        except Exception: pass
        await pg.wait_for_timeout(600)
        await pg.evaluate("PMH.el.classList.remove('idle','done'); const sv = AX.sp(PMH).querySelector(':scope > svg'); if(sv && !sv.querySelector('.pm-jacket')) sv.outerHTML = B4_PI_M.svg;")
        rect = lambda sel: pg.evaluate(f"(() => {{ const r = {sel}.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; }})()")
        hr = await rect('AX.sp(PMH)'); ar = await rect('AX.sp(PMA)'); er = [await rect(f'AX.sp(PME[{i}])') for i in range(await pg.evaluate('PME.length'))]
        segs = []
        for name, title, dur, crop, js in SEG:
            await pg.evaluate("PMH.el.classList.remove('idle','done')")
            t = time.monotonic() - T0
            if js: await pg.evaluate(js)
            await pg.wait_for_timeout(int(dur * 1000))
            segs.append((name, title, t, dur, crop))
        snd = {}
        for k, dur in [('a4idolM', 3.2), ('pmnod', 3.2)]:
            snd[k] = await pg.evaluate(f"""async () => {{ const c = new OfflineAudioContext(1, Math.round(44100 * {dur}), 44100), m = c.createGain(); m.gain.value = 1; m.connect(c.destination);
              PM4_SND.{k}(c, 0.02, m); const buf = await c.startRendering(), d = buf.getChannelData(0); let pk = 0; for(const v of d) pk = Math.max(pk, Math.abs(v)); return {{pk, d:Array.from(d)}}; }}""")
        print('errors', errs[:4]); vpath = await pg.video.path(); await ctx.close(); await b.close()
    for k, v in snd.items():
        g = 0.5 / max(v['pk'], 1e-4); wav(f'/tmp/pidraft/{k}.wav', [x * g for x in v['d']]); print('snd', k, 'peak', round(v['pk'], 4), 'boost', round(g, 1))
    def box(c):
        if c == 'hero': x0, y0, x1, y1 = hr[0] - 70, hr[1] - 70, hr[2] + 70, hr[3] + 30
        elif c == 'party': x0, y0, x1, y1 = min(hr[0], ar[0]) - 60, min(hr[1], ar[1]) - 80, max(hr[2], ar[2]) + 60, max(hr[3], ar[3]) + 30
        else: x0, y0, x1, y1 = hr[0] - 40, min(r[1] for r in er + [hr]) - 60, max(r[2] for r in er) + 40, max(r[3] for r in er + [hr]) + 30
        w, h = x1 - x0, y1 - y0
        if w / h < 16 / 9: d = h * 16 / 9 - w; x0 -= d / 2; w = h * 16 / 9
        else: d = w * 9 / 16 - h; y0 -= d / 2; h = w * 9 / 16
        x0 = max(0, min(VW - w, x0)); y0 = max(0, min(VH - h, y0))
        return int(w) // 2 * 2, int(h) // 2 * 2, int(x0), int(y0)
    parts = []
    for name, title, t, dur, crop in segs:
        w, h, x, y = box(crop); out = f'{OUT}/{name}.mp4'
        vf = f"crop={w}:{h}:{x}:{y},scale=960:540:flags=lanczos,drawbox=x=0:y=0:w=iw:h=44:color=black@0.55:t=fill,drawtext=fontfile={FONTB}:text='{title.replace(":", "\\:").replace(",", "\\,")}':x=18:y=11:fontsize=24:fontcolor=white"
        aud = {'death':'a4idolM', 'ruhe':'pmnod'}.get(name)
        cmd = ['ffmpeg', '-y', '-loglevel', 'error', '-ss', f'{max(0, t - .25):.2f}', '-t', f'{dur + .25:.2f}', '-i', vpath]
        if aud: cmd += ['-i', f'/tmp/pidraft/{aud}.wav', '-filter_complex', f'[0:v]{vf}[v];[1:a]adelay=250|250,apad=whole_dur={dur + .25:.2f},atrim=0:{dur + .25:.2f}[a]', '-map', '[v]', '-map', '[a]', '-t', f'{dur + .25:.2f}', '-c:a', 'aac', '-b:a', '128k']
        else: cmd += ['-f', 'lavfi', '-t', f'{dur + .25:.2f}', '-i', 'anullsrc=r=44100:cl=mono', '-vf', vf, '-map', '0:v', '-map', '1:a', '-shortest', '-c:a', 'aac']
        cmd += ['-r', '30', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p', out]
        subprocess.run(cmd, check=True); parts.append(out)
    with open('/tmp/pidraft/list.txt', 'w') as f: f.write(''.join(f"file '{x}'\n" for x in parts))
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', '/tmp/pidraft/list.txt', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-c:a', 'aac', f'{OUT}/overview.mp4'], check=True)
    # Kontaktbogen: je Animation ein Bild nahe dem Höhepunkt
    peak = {'idle':.5, 'ruhe':.45, 'cheer':.35, 'single':.3, 'multi':.62, 'area':.3, 'pierce':.28, 'spotlight':.4, 'starpower':.3, 'hurt':.55, 'death':.5}
    fr = []
    for name, title, t, dur, crop in segs:
        o = f'/tmp/pidraft/f_{name}.png'; subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-ss', f'{(dur + .25) * peak[name]:.2f}', '-i', f'{OUT}/{name}.mp4', '-frames:v', '1', '-vf', 'scale=480:270', o], check=True); fr.append(o)
    while len(fr) % 4: fr.append(fr[-1])
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error'] + sum([['-i', x] for x in fr], []) + ['-filter_complex', ''.join(f'[{i}:v]' for i in range(len(fr))) + f'xstack=inputs={len(fr)}:layout=' + '|'.join(f'{(i % 4) * 480}_{(i // 4) * 270}' for i in range(len(fr))) + '[v]', '-map', '[v]', f'{OUT}/sheet.png'], check=True)
    print('ok', [s[0] for s in segs])
asyncio.run(main())
