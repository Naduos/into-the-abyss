#!/usr/bin/env python3
"""artguard - Waechter gegen stille Ausfaelle von Figuren-/Grafik-Korrekturen.

Hintergrund: Text-Anker auf Grafik-Strings (replace/includes/... auf SVG-Text) koennen nach
shrink_svg oder anderen Patches still ins Leere laufen. Der Build merkt das nicht.

Schneller Modus (Standard, nach jedem Build, ca. 15 s):
  1. Anker-Protokoll: String-Methoden werden im Spiel mitprotokolliert. Jeder Anker auf einen
     Grafik-String, der nie trifft (gefunden: nein), ist ein Fehler, ausser er steht in
     tools/artguard_ref.json unter "expected_miss".
  2. Signatur-Vergleich: Tag-Folge (ohne g), Klassen und IDs jedes Grafik-Strings werden gehasht
     und mit der eingecheckten Referenz tools/artguard_ref.json verglichen. Geaenderte oder
     verschwundene Grafiken = Fehler (neue = nur Hinweis).
Exit 1 bei Fehler (Build ungueltig, Umgehung ARTGUARD=0).

  python3 tools/artguard.py [game.html]          Pruefen
  python3 tools/artguard.py --update [game.html] Referenz neu schreiben (nach gewollter Grafikaenderung)
  python3 tools/artguard.py --full               Zusaetzlich Pixelvergleich SHRINK=0 gegen normal (langsam, baut 2x)
"""
import asyncio, sys, os, json, re, hashlib, collections, subprocess, base64
HERE = os.path.dirname(os.path.abspath(__file__))
REF = os.path.join(HERE, 'artguard_ref.json')
DEF_GAME = '/home/claude/src/game.html'

INIT = r"""
(() => {
  const REC = window.__ANC = {};
  const isArt = s => s.length > 80 && (s.indexOf('<svg') >= 0 || s.indexOf('<path') >= 0 || s.indexOf('<g') >= 0 || s.indexOf('<circle') >= 0 || s.indexOf('<ellipse') >= 0);
  const pstr = p => p instanceof RegExp ? '/' + p.source + '/' + p.flags : String(p);
  const artPat = p => { const t = pstr(p); return /<|="|='|=\\"| d=|fill|stroke|opacity|transform/.test(t); };
  const site = () => { const st = (new Error().stack || '').split('\n').slice(3, 4).join(''); const fn = /at (\S+) \(/.exec(st); const m = /:(\d+):\d+\)?$/.exec(st.trim()); return (fn ? fn[1] : '-') + '@' + (m ? m[1] : '?'); };
  const has = (s, p) => p instanceof RegExp ? new RegExp(p.source, p.flags.replace('g', '')).test(s) : s.indexOf(p) >= 0;
  const wrap = name => { const o = String.prototype[name]; String.prototype[name] = function(p, ...a){
      if(!window.__OFF && (typeof p === 'string' || p instanceof RegExp)){ window.__OFF = 1; try { const s = String(this);
        if(isArt(s) && artPat(p)){ const k = name + ' ' + site() + ' ' + pstr(p).slice(0, 160); const r = REC[k] || (REC[k] = [0, 0]); r[has(s, p) ? 0 : 1]++; } } finally { window.__OFF = 0; } }
      return o.call(this, p, ...a); }; };
  ['replace', 'replaceAll', 'includes', 'indexOf', 'split', 'match', 'search', 'lastIndexOf', 'startsWith', 'endsWith'].forEach(wrap);
})();
"""

# alle Grosskonstanten des Spiels rekursiv nach Grafik-Strings durchsuchen
DUMP = r"""(NAMES) => { window.__OFF = 0; const L = {}; const seen = new Set();
  const walk = (p, v, d) => { if(typeof v === 'string'){ if(v.length > 30 && /<(path|svg|g|circle|ellipse|rect|polygon)[\s>]/.test(v)) L[p] = v; return; }
    if(!v || typeof v !== 'object' || d > 4 || seen.has(v)) return; seen.add(v);
    let ks; try { ks = Object.keys(v); } catch(e){ return; } if(ks.length > 5000) return;
    for(const k of ks){ let x; try { x = v[k]; } catch(e){ continue; } walk(p + '.' + k, x, d + 1); } };
  for(const n of NAMES){ let v; try { v = (0, eval)(n); } catch(e){ continue; } walk(n, v, 0); }
  const anc = window.__ANC; return [L, anc]; }"""

def top_names(game):
    s = open(game, encoding='utf-8').read()
    names = set(re.findall(r'^(?:const|let|var)\s+([A-Z][A-Z0-9_]{1,40})\s*=', s, re.M))
    extra = open(os.path.join(HERE, 'artguard_names.txt')).read().split() if os.path.exists(os.path.join(HERE, 'artguard_names.txt')) else []
    return sorted(names | set(extra))

def sig(s):
    tags = [t for t in re.findall(r'<([a-zA-Z][\w:-]*)', s) if t != 'g']
    cls = sorted(re.findall(r'class=[\\]?["\']([^"\'\\]+)', s))
    ids = sorted(re.findall(r'\bid=[\\]?["\']([^"\'\\]+)', s))
    return hashlib.md5(json.dumps([tags, cls, ids]).encode()).hexdigest()[:8]

async def collect(game):
    from playwright.async_api import async_playwright
    names = top_names(game)
    async with async_playwright() as p:
        exe = '/usr/bin/google-chrome' if os.path.exists('/usr/bin/google-chrome') else None
        b = await p.chromium.launch(executable_path=exe, args=['--no-sandbox', '--host-resolver-rules=MAP * ~NOTFOUND'])
        pg = await b.new_page(viewport={'width': 1280, 'height': 720})
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pg.route(re.compile(r'^(https?|wss?):'), lambda r: r.abort())
        await pg.add_init_script(INIT)
        await pg.goto('file://' + game, timeout=180000)
        await pg.wait_for_timeout(2000)
        # lazy Getter (Gegner/Elite/Boss) ausloesen: SVG komplett lesen
        await pg.evaluate("() => { window.__OFF = 0; try { for (const k of Object.keys(SVG)) { try { SVG[k]; } catch(e){} } } catch(e){} }")
        L, anc = await pg.evaluate(DUMP, names)
        await b.close()
    return L, anc, errs

def norm_anchor(k):
    # Zeilennummer entfernen (Build-instabil): 'replace fn@123 pattern' -> 'replace fn pattern'
    return re.sub(r'^(\S+) (\S*?)@\d+ ', r'\1 \2 ', k)

def aggregate(anc):
    out = {}
    for k, (h, m) in anc.items():
        n = norm_anchor(k); o = out.setdefault(n, [0, 0]); o[0] += h; o[1] += m
    return out

def check(game, update=False):
    L, anc, errs = asyncio.run(collect(game))
    sigs = {k: sig(v) for k, v in L.items()}
    ag = aggregate(anc)
    ref = json.load(open(REF)) if os.path.exists(REF) else {}
    exp = ref.get('expected_miss') or {'svgUid /href=': 'allgemeiner id-Umbenenner, trifft nur SVGs mit href (selten)'}
    if update:
        new = {'_doc': 'artguard Referenz, erzeugt von tools/artguard.py --update. expected_miss: Anker-Schluessel (Teilstring) -> Begruendung, darf 0 Treffer haben.',
               'expected_miss': exp, 'anchors': {k: v for k, v in sorted(ag.items())}, 'sigs': dict(sorted(sigs.items()))}
        json.dump(new, open(REF, 'w'), indent=0, ensure_ascii=False)
        dead = [k for k, v in ag.items() if v[0] == 0 and not any(e in k for e in exp)]
        print(f'artguard: Referenz geschrieben ({len(sigs)} Grafiken, {len(ag)} Anker)')
        if dead: print('  ACHTUNG: Anker ohne Treffer (vor Freigabe pruefen, ggf. in expected_miss eintragen):', *[d[:140] for d in dead], sep='\n   ')
        return 0 if not dead else 1
    problems = []
    dead = [k for k, v in ag.items() if v[0] == 0 and not any(e in k for e in exp)]
    for k in dead:
        problems.append(f'Anker ohne Treffer (gefunden: nein): {k[:170]}')
    for k, v in ag.items():   # Trefferzahl gefallen (z. B. Barbar-Augenglanz 3/5: Wutstufe 2/3 sind gewollt ohne Treffer)
        r = ref.get('anchors', {}).get(k)
        if r and v[0] < r[0] and v[0] > 0: problems.append(f'Anker trifft seltener ({r[0]} -> {v[0]} Treffer): {k[:170]}')
    rs = ref.get('sigs', {})
    changed = [k for k in rs if k in sigs and rs[k] != sigs[k]]
    gone = [k for k in rs if k not in sigs]
    newk = [k for k in sigs if k not in rs]
    def figs(keys):
        return ', '.join(sorted({k.split('.', 1)[0] + '.' + k.split('.')[1] if '.' in k else k for k in keys})[:12])
    if changed: problems.append(f'{len(changed)} Grafik(en) in Struktur geaendert (Tags/Klassen/IDs): ' + ', '.join(changed[:10]) + (' ...' if len(changed) > 10 else ''))
    if gone: problems.append(f'{len(gone)} Grafik(en) verschwunden: ' + ', '.join(gone[:10]) + (' ...' if len(gone) > 10 else ''))
    for e in errs: problems.append('Seitenfehler beim Laden: ' + e)
    if not rs: problems.append('keine Referenz vorhanden: python3 tools/artguard.py --update')
    if problems:
        print('ARTGUARD FAILED  (gewollt? dann `python3 tools/artguard.py --update`; Umgehung ARTGUARD=0)')
        for i, p in enumerate(problems, 1): print(f' {i}. {p}')
        if newk: print(f' (Hinweis: {len(newk)} neue Grafiken nicht in der Referenz)')
        return 1
    print(f'artguard ok ({len(sigs)} Grafiken, {len(ag)} Anker' + (f', {len(newk)} neu seit Referenz' if newk else '') + ')')
    return 0

# ---- --full: Pixelvergleich SHRINK=0 gegen normal ----
RENDER = r"""
async ([i0, n]) => {
  window.__OFF = 0;
  if(!window.__L){ const L = []; const add = (k, v) => { if(typeof v === 'string' && v.includes('<')) L.push([k, v]); };
    for(const k of Object.keys(SPEC_ART)) add('spec/' + k, SPEC_ART[k]);
    for(const k of Object.keys(SVG)) { let v; try { v = SVG[k]; } catch(e){ continue; } add('svg/' + k, v); }
    for(const k of Object.keys(CARD_ART)) add('card/' + k, CARD_ART[k]);
    if(window.DEATH_PROPS) for(const k of Object.keys(DEATH_PROPS)) { const d = DEATH_PROPS[k]; if(d) for(const p of ['b', 'f']) add('death/' + k + '.' + p, d[p]); }
    window.__L = L; }
  const out = [];
  for(const [k, v0] of window.__L.slice(i0, i0 + n)){
    let v = v0.trim();
    if(!v.startsWith('<svg')) v = k.startsWith('death/') ? `<svg width="160" height="180" viewBox="-6 -8 158 180">${v}</svg>` : `<svg width="54" height="54" viewBox="0 0 54 54">${v}</svg>`;
    if(!/xmlns=/.test(v.slice(0, 300))) v = v.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"');
    const m = /viewBox="([-\d.\s]+)"/.exec(v.slice(0, 400)); let W = 160, H = 180;
    if(m){ const b = m[1].trim().split(/\s+/).map(Number); const sc = (k.startsWith('card/') ? 108 : 200) / Math.max(b[2], b[3]); W = Math.max(1, Math.round(b[2] * sc)); H = Math.max(1, Math.round(b[3] * sc)); }
    v = v.replace(/^<svg([^>]*?)\swidth="[^"]*"/, '<svg$1').replace(/^<svg([^>]*?)\sheight="[^"]*"/, '<svg$1').replace('<svg', `<svg width="${W}" height="${H}"`);
    let png = null;
    try { const img = new Image(); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(v); await img.decode();
      const c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').drawImage(img, 0, 0, W, H); png = c.toDataURL('image/png');
    } catch(e){ png = 'ERR'; }
    out.push([k, png]);
  }
  return out;
}
"""
async def render_all(game, outdir):
    from playwright.async_api import async_playwright
    os.makedirs(outdir, exist_ok=True)
    async with async_playwright() as p:
        exe = '/usr/bin/google-chrome' if os.path.exists('/usr/bin/google-chrome') else None
        b = await p.chromium.launch(executable_path=exe, args=['--no-sandbox', '--host-resolver-rules=MAP * ~NOTFOUND'])
        pg = await b.new_page(viewport={'width': 1280, 'height': 720})
        await pg.route(re.compile(r'^(https?|wss?):'), lambda r: r.abort())
        await pg.goto('file://' + game, timeout=180000); await pg.wait_for_timeout(2500)
        n = await pg.evaluate("() => { window.__L = null; return 1e6 }")
        res = {}; i = 0
        while True:
            part = await pg.evaluate(RENDER, [i, 150])
            if not part: break
            for k, png in part:
                if png and png.startswith('data:'):
                    open(f"{outdir}/{k.replace('/', '__')}.png", 'wb').write(base64.b64decode(png.split(',', 1)[1])); res[k] = 1
                else: res[k] = 0
            i += 150
        await b.close()
    return res

def full():
    import shutil
    from PIL import Image
    import numpy as np
    bs = os.path.join(HERE, 'build.sh'); work = '/tmp/artguard'; os.makedirs(work, exist_ok=True)
    env = dict(os.environ, ARTGUARD='0', SMOKE='0')
    def build(shrink):
        r = subprocess.run(['flock', '/tmp/build.lock', 'sh', bs], env=dict(env, SHRINK=shrink), capture_output=True, text=True)
        if r.returncode: print('Build fehlgeschlagen', r.stdout[-300:], r.stderr[-300:]); sys.exit(1)
    build('0'); shutil.copy(DEF_GAME, work + '/g0.html')
    build('1'); shutil.copy(DEF_GAME, work + '/g1.html')
    a = asyncio.run(render_all(work + '/g0.html', work + '/r0')); b = asyncio.run(render_all(work + '/g1.html', work + '/r1'))
    bad = []
    for k in a:
        fn = k.replace('/', '__') + '.png'
        if a[k] != b.get(k): bad.append((999999, k, 'Renderfehler nur in einem Build')); continue
        if not a[k]: continue
        x = np.asarray(Image.open(f'{work}/r0/{fn}').convert('RGBA')).astype(int); y = np.asarray(Image.open(f'{work}/r1/{fn}').convert('RGBA')).astype(int)
        if x.shape != y.shape: bad.append((999998, k, 'Groesse')); continue
        big = int((np.abs(x - y).max(axis=2) > 60).sum())
        if big > 12: bad.append((big, k, f'{big} Pixel weichen ab'))
    bad.sort(reverse=True)
    print(f'artguard --full: {len(a)} Bilder verglichen (SHRINK=0 gegen normal), {len(bad)} Abweichungen')
    for i, (n, k, t) in enumerate(bad[:40], 1): print(f' {i}. {k}: {t}')
    return 1 if bad else 0

if __name__ == '__main__':
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    game = args[0] if args else DEF_GAME
    if '--full' in sys.argv: sys.exit(full() or check(game))
    sys.exit(check(game, update='--update' in sys.argv))
