#!/usr/bin/env python3
"""Excel-Liste aller Klassenkarten (Hin- und Rueckweg).

  python3 tools/cardxl.py export [--game PFAD] [--out /tmp/cardxl] [--no-images] [--fresh]
      Liest die Karten per Playwright aus der gebauten Spieldatei (Standard: private Kopie von
      /home/claude/src/game.html) und schreibt
        <out>/Into_the_Abyss_Klassenkarten.xlsx               (Fassung 1, nur Text und Werte)
        <out>/Into_the_Abyss_Klassenkarten_mit_Bildern.xlsx   (Fassung 2, plus Kartenbilder, JPEG)
        tools/cardxl_ref.json                                 (Referenzstand fuer den Vergleich)
  python3 tools/cardxl.py diff <geaenderte.xlsx> [--out datei.md]
      Vergleicht eine bearbeitete Fassung (1 oder 2) anhand der ID-Spalte mit der Referenz und
      gibt eine Markdown-Liste der Aenderungen aus (Kosten, Werte, Text, Seltenheit, Name,
      neue Zeilen = neue Karten, geloeschte Zeilen).

Auf jedem Subklassen-Blatt steht unter der Kartentabelle (2 Leerzeilen Abstand) ein Block mit dem Passiv (Name, Text; in Fassung 2 auch
Passiv-Symbol und Avatar) und dem Startdeck (Anzahl, Karte, Kosten, Typ, Kurztext; in Fassung 2 die
Startdeck-Karten als Bilder nebeneinander). "Allgemein"-Blaetter haben keinen Block (Ueberklassen
haben kein Passiv). Der Vergleich meldet Aenderungen an Passivname/-text und Startdeck mit.
Kopf (Zeilen 1+2) und Spalten ID/Name sind eingefroren (C3), Autofilter nur auf der Kartentabelle.

Auf dem Soulforger-Blatt steht zwischen Kartentabelle und Passiv-/Startdeck-Block der Abschnitt
"Tailored Gifts" (Tailored Gifts aller freigeschalteten Subklassen aus SF_GIFTS, gleiche Spalten, Spalte C = "Fuer Subklasse"
statt Seltenheit, am Ende Spalte "Tempered (+50 %)" mit dem Text der getemperten Normal-Fassung).

Ausgeschlossen: Fluch, Token/temporaere Karten, gesperrte Subklassen (s.locked), Karten ohne Pool (noPool), vom Soulforger erzeugte Karten (ausser den Gifts im eigenen Abschnitt). Blattname = Subklassenname wie im Spiel; je Ueberklasse ein Blatt
"<Ueberklasse> - Allgemein" (mit Gedankenstrich) fuer die allgemeinen Klassenkarten.
Bilder: nur Fassung 2, JPEG q82, 110 px breit (PNG waere >100 MB). Zwischenstand der Bilder liegt in
<out>/img (PNG, fortsetzbar) und <out>/img_jpg."""
import argparse, asyncio, html as _html, io, json, math, os, re, shutil, subprocess, sys

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REF = os.path.join(REPO, 'tools', 'cardxl_ref.json')
SRC_GAME = '/home/claude/src/game.html'
VAR = [('N', 'Normal'), ('U', 'Upgrade'), ('F', 'Foil'), ('FU', 'Foil + Upgrade')]
VFIELDS = [('cost', 'Kosten'), ('text', 'Kartentext'), ('dmg', 'Schaden'), ('hits', 'Treffer'),
           ('block', 'Block'), ('heal', 'Heilung'), ('status', 'Status / Sonstiges')]
TOP = [('id', 'ID'), ('name', 'Name'), ('rarity', 'Seltenheit'), ('type', 'Typ'), ('target', 'Ziel')]
RAR = ['common', 'uncommon', 'rare', 'epic', 'legendary']
RAR_NAME = {r: r.capitalize() for r in RAR}
RAR_FILL = {'common': 'EDEDED', 'uncommon': 'E2F0D9', 'rare': 'DDEBF7', 'epic': 'E9DDF3', 'legendary': 'FCE4D0'}
VAR_HEAD = {'N': '44546A', 'U': '548235', 'F': 'BF9000', 'FU': '7030A0'}
VAR_SUB = {'N': 'D6DCE4', 'U': 'E2EFDA', 'F': 'FFF2CC', 'FU': 'E4D7F0'}
VAR_BODY = {'N': 'F7F8FA', 'U': 'F6FAF3', 'F': 'FFFBEE', 'FU': 'F8F3FC'}
TYPE_NAME = {'attack': 'Attack', 'skill': 'Skill', 'block': 'Block', 'buff': 'Power'}
STATUS_KEYS = [('weak', 'Weak'), ('weakAll', 'Weak (all)'), ('vuln', 'Vulnerable'), ('vulnAll', 'Vulnerable (all)'),
               ('poison', 'Poison'), ('poisonAll', 'Poison (all)'), ('burn', 'Burn'), ('burnAll', 'Burn (all)'),
               ('ice', 'Ice'), ('iceAll', 'Ice (all)'), ('thorns', 'Thorns'), ('thornsAll', 'Thorns (all)'),
               ('mark', 'Mark'), ('markAll', 'Mark (all)'), ('guard', 'Guard'), ('power', 'Might'),
               ('draw', 'Draw'), ('energy', 'Energy'), ('momentum', 'Momentum'), ('dream', 'Dream'),
               ('dreamAll', 'Dream (all)'), ('corrupt', 'Corruption'), ('sanity', 'Sanity'),
               ('sanityCost', 'Sanity cost'), ('selfDmg', 'Self damage'), ('healAll', 'Heal (all)'),
               ('blockAll', 'Block (all)')]

EXTRACT_JS = r"""
([hid, spid, general]) => {
  const h = S.heroes[hid]; const out = []; const _cxR = _cxN();
  const keys = Object.keys(CARDS).filter(k => { const d = CARDS[k];
    return d.char === hid && !d.custom && !d.crafted && !d.token && !d.noPool && k !== 'om_mirrorstrike' && !d.unplayable && d.type !== 'curse' && d.rarity
      && (d.spec ? d.spec === spid : general); });
  for(const k of keys){
    const d = CARDS[k]; const rec = {key:k, char:hid, spec:d.spec||'', rarity:d.rarity, type:d.type, v:{}};
    for(const [vk, v] of [['N',{}],['U',{upgraded:true}],['F',{foil:true}],['FU',{foil:true,upgraded:true}]]){
      const c = {...newCard(k), ...v}; c.gems = []; h.hand.push(c);
      let s, html, nm;
      try { s = stats(c); html = cardDesc(c); nm = cardName(c); } catch(e){ rec.v[vk] = {err:String(e)}; continue; }
      const num = {}; for(const x in s){ if(typeof s[x] === 'number' && s[x]) num[x] = s[x]; }
      rec.v[vk] = {name:nm, cost:s.cost, html, num, aoe:!!s.aoe, random:!!s.random};
    }
    out.push(rec);
  }
  h.hand.length = 0; _cxR();
  return out;
}
"""
GIFT_JS = r"""
([hid]) => {
  const h = S.heroes[hid]; const out = []; const _cxR = _cxN();
  const locked = id => false;
  for(const cls of CLASS_ORDER) for(const sp of SPECS[cls]){
    if(sp.locked || locked(sp.id) || !SF_GIFTS[sp.id]) continue;
    for(const kind of ['off', 'def']){
      const k = SF_GIFTS[sp.id][kind]; if(!k || !CARDS[k]) continue;
      const d = CARDS[k]; const rec = {key:k, char:cls, spec:sp.id, forSpec:sp.name, kind, rarity:d.rarity, type:d.type, v:{}};
      for(const [vk, v] of [['N',{}],['U',{upgraded:true}],['F',{foil:true}],['FU',{foil:true,upgraded:true}],['T',{tempered:true}]]){
        const c = {...newCard(k), sfGift:1, ...v}; c.gems = []; h.hand.push(c);
        let s, html, nm;
        try { s = stats(c); html = cardDesc(c); nm = cardName(c); } catch(e){ rec.v[vk] = {err:String(e)}; continue; }
        const num = {}; for(const x in s){ if(typeof s[x] === 'number' && s[x]) num[x] = s[x]; }
        rec.v[vk] = {name:nm, cost:s.cost, html, num, aoe:!!s.aoe, random:!!s.random};
      }
      out.push(rec);
    }
  }
  h.hand.length = 0; _cxR();
  return out;
}
"""
INFO_JS = r"""
([hid, spid]) => {
  const sp = SPECS[hid].find(x => x.id === spid); const h = S.heroes[hid]; const _cxR = _cxN();
  const starter = []; const idx = {};
  for(const k of sp.starter){
    if(idx[k] === undefined){ idx[k] = starter.length; starter.push({key:k, n:0}); } starter[idx[k]].n++; }
  for(const e of starter){
    const c = newCard(e.key); c.gems = []; h.hand.push(c);
    try { const s = stats(c); e.name = cardName(c); e.cost = s.cost; e.html = cardDesc(c); e.type = CARDS[e.key].type; } catch(x){ e.err = String(x); }
  }
  h.hand.length = 0; _cxR();
  const art = (typeof SPEC_ART_BASE !== 'undefined' ? SPEC_ART_BASE : SPEC_ART)[spid === 'acolyte' ? 'acolyte_0' : spid] || SVG[HEROES[hid].key];
  return {passiveName: sp.passiveName || '', passive: sp.passive || '', starter,
          icon: svgUid(passiveIconOf(sp)), avatar: svgUid(art)};
}
"""
SVG_JS = r"""
([items]) => {
  document.querySelectorAll('#cxs').forEach(x => x.remove());
  const o = document.createElement('div'); o.id = 'cxs'; o.style.cssText = 'position:fixed;left:0;top:0;z-index:999999;display:flex;flex-direction:column;gap:6px;background:#000';
  for(const [id, svg, hh] of items){ const w = document.createElement('div'); w.id = id; w.style.cssText = 'display:inline-block;background:#2a2538;padding:6px;width:max-content';
    w.innerHTML = svg; const e = w.querySelector('svg'); if(e){ e.style.height = hh + 'px'; e.style.width = 'auto'; e.style.display = 'block'; } o.append(w); }
  document.body.append(o); return true; }
"""
IMG_JS = r"""
([items]) => {
  document.querySelectorAll('#cxq').forEach(x=>x.remove()); const _cxR = _cxN();
  const o=document.createElement('div'); o.id='cxq'; o.style.cssText='position:fixed;left:0;top:0;z-index:999999;background:#14121c;padding:10px;display:flex;flex-direction:column;gap:10px;width:max-content';
  const h = S.heroes[Object.keys(S.heroes)[0]];
  for(const k of items){ const r=document.createElement('div'); r.style.cssText='display:flex;gap:10px';
    for(const v of [{},{upgraded:true},{foil:true},{foil:true,upgraded:true}]){ const c={...newCard(k),...v}; c.gems=[]; if(CARDS[k].sfGift) c.sfGift=1; h.hand.push(c);
      const w=document.createElement('div'); w.className='cxc'; w.dataset.k=k; w.dataset.v=((v.foil?'F':'')+(v.upgraded?'U':''))||'N'; w.style.cssText='display:inline-block';
      const el=makeCard(c); el.style.position='relative'; el.style.margin='0'; el.style.transform='none'; el.style.left=el.style.top='auto'; w.append(el); r.append(w);} o.append(r);}
  _cxR(); document.body.append(o); return true; }
"""


# ---------------------------------------------------------------- Auslesen
def plain(h):
    """cardDesc-HTML -> Klartext mit Zeilenumbruechen (gelbe Zahlen = normale Zahlen)."""
    h = re.sub(r'<span class="tgt[^"]*">.*?</span>', '', h)
    h = re.sub(r'</span>\s*<span class="ctier">', ', ', h)
    h = re.sub(r'<br\s*/?>', '\n', h)
    h = re.sub(r'<(?:span|b) class="(?:cnd|sg-hype|sg-diss|ctiers|vanishkw)\b', lambda m: '\n' + m.group(0), h)
    h = re.sub(r'<[^>]+>', '', h)
    h = _html.unescape(h).replace('\xa0', ' ')
    lines = [re.sub(r'[ \t]+', ' ', l).strip() for l in h.split('\n')]
    t = '\n'.join(l for l in lines if l)
    t = re.sub(r'\n(No card to remember|Affects: [^\n]*)$', '', t)  # Kampfstand bei Remember This
    return re.sub(r'\s*Now: \+?\d+$', '', t.replace(' · ', ', '))  # Live-Stand („Now: +2“) gehört nicht in die Tabelle


def target_of(v, typ):
    m = re.search(r'<span class="tgt[^"]*">(.*?)</span>', v['html'])
    if m: return _html.unescape(m.group(1))
    if typ == 'attack': return 'All enemies' if v['aoe'] else 'Random enemy' if v['random'] else 'Single enemy'
    return 'No target'


def num_or_empty(x):
    return x if x else ''


def values_of(v):
    n = v['num']
    dmg = f"{n['dmgMin']}–{n['dmgMax']}" if n.get('dmgMax') else num_or_empty(n.get('dmg', 0))
    if n.get('hitsMax'): hits = f"{n.get('hitsMin', 1)}–{n['hitsMax']}"
    else: hits = n.get('hits', 1) if dmg != '' else ''
    st = ', '.join(f"{lab} {n[k]}" for k, lab in STATUS_KEYS if n.get(k) and k not in ('blockAll',) or (k == 'blockAll' and n.get(k)))
    return {'cost': n.get('cost', 0), 'text': plain(v['html']), 'dmg': dmg, 'hits': hits,
            'block': num_or_empty(n.get('block', 0)), 'heal': num_or_empty(n.get('heal', 0)), 'status': st}


async def read_game(game, out, want_images):
    sys.path.insert(0, os.path.join(REPO, 'tests'))
    from startrun import start_run
    import r40
    from playwright.async_api import async_playwright
    res = []; meta = {}
    imgdir = os.path.join(out, 'img'); os.makedirs(imgdir, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': 1100, 'height': 1000}, device_scale_factor=1)
        await pg.route('**/unpkg.com/**', lambda r: r.abort())
        await pg.goto('file://' + game); await pg.wait_for_timeout(1500)
        await pg.evaluate('OPT.speed=5')
        await pg.evaluate("""window._cxN = () => { const bak = []; for(const hh of Object.values(S.heroes)){
            bak.push([hh, hh.servants, hh.status && hh.status.depth, hh.koStyle]); hh.koStyle = null;
            if(hh.servants) hh.servants = []; if(hh.status && hh.status.depth) hh.status.depth = 0; }
          return () => { for(const [hh, sv, dp, ks] of bak){ hh.koStyle = ks; if(sv) hh.servants = sv; if(dp) hh.status.depth = dp; } }; }""")  # Diener/Depth/Kampfstil (Knockout Champion) neutral
        specs = await pg.evaluate("CLASS_ORDER.flatMap(h=>SPECS[h].filter(s=>!s.locked).map(s=>[h,s.id,s.name]))")
        done = set()
        for hid, sid, name in specs:
            await start_run(pg, 9, {hid: sid}, [hid])
            for _ in range(150):
                if await pg.evaluate("S.phase==='hero' && !busy()"): break
                await pg.evaluate(r40.STEP); await pg.wait_for_timeout(100)
            gen = hid not in done; done.add(hid)
            cards = await pg.evaluate(EXTRACT_JS, [hid, sid, gen])
            cname = await pg.evaluate("HEROES['%s'].name" % hid)
            info = await pg.evaluate(INFO_JS, [hid, sid])
            gifts = await pg.evaluate(GIFT_JS, [hid]) if sid == 'soulforger' else []
            res.append({'class': hid, 'classname': cname, 'spec': sid, 'specname': name, 'cards': cards, 'info': info, 'gifts': gifts})
            print('gelesen', hid, sid, len(cards), flush=True)
            if want_images:
                await render_images(pg, cards, imgdir)
                await render_images(pg, [{'key': g['key']} for g in gifts], imgdir)
                await render_images(pg, [{'key': e['key']} for e in info['starter']], imgdir)
                await render_svgs(pg, sid, info, imgdir)
        await b.close()
    return res


async def render_images(pg, cards, imgdir, per=6):
    from PIL import Image
    keys = [c['key'] for c in cards if not all(os.path.exists(f'{imgdir}/{c["key"]}_{v}.png') for v, _ in VAR)]
    for i in range(0, len(keys), per):
        await pg.evaluate(IMG_JS, [keys[i:i + per]]); await pg.wait_for_timeout(120)
        boxes = await pg.evaluate("[...document.querySelectorAll('#cxq .cxc')].map(w=>{const r=w.firstElementChild.getBoundingClientRect(); return [w.dataset.k,w.dataset.v,r.x,r.y,r.width,r.height]})")
        png = await (await pg.query_selector('#cxq')).screenshot()
        root = await pg.evaluate("(()=>{const r=document.querySelector('#cxq').getBoundingClientRect(); return [r.x,r.y]})()")
        im = Image.open(io.BytesIO(png)).convert('RGB')
        for kk, v, x, y, w, h in boxes:
            im.crop((round(x - root[0]), round(y - root[1]), round(x - root[0] + w), round(y - root[1] + h))).save(f'{imgdir}/{kk}_{v}.png')


async def render_svgs(pg, sid, info, imgdir):
    """Passiv-Symbol und Avatar als PNG (dunkler Grund), Dateien _ic_<spec>.png / _av_<spec>.png."""
    await pg.evaluate(SVG_JS, [[['cxs_ic', info['icon'], 52], ['cxs_av', info['avatar'], 64]]])
    await pg.wait_for_timeout(80)
    for el, nm in (('cxs_ic', 'ic'), ('cxs_av', 'av')):
        await (await pg.query_selector('#' + el)).screenshot(path=f'{imgdir}/_{nm}_{sid}.png')


def plain_passive(h):
    h = re.sub(r'<br\s*/?>', '\n', h)
    h = re.sub(r'<span class="krp\b', lambda m: '\n' + m.group(0), h)
    h = re.sub(r'<[^>]+>', '', h)
    h = _html.unescape(h).replace('\xa0', ' ')
    lines = [re.sub(r'[ \t]+', ' ', l).strip() for l in h.split('\n')]
    return '\n'.join(l for l in lines if l).replace(' · ', ', ')


def block_of(info):
    st = [{'key': e['key'], 'n': e['n'], 'name': e['name'], 'cost': e['cost'], 'type': TYPE_NAME.get(e['type'], e['type']),
           'text': plain(e['html'])} for e in info['starter']]
    return {'passiveName': info['passiveName'], 'passive': plain_passive(info['passive']), 'starter': st}


def normalize(res):
    """Rohdaten -> Blattliste [{name, class, classname, spec, cards:[...]}] in Anzeigereihenfolge."""
    sheets = []; byclass = {}
    for sp in res:
        byclass.setdefault(sp['class'], []).append(sp)
    for cls, sps in byclass.items():
        general = [c for sp in sps for c in sp['cards'] if not c['spec']]
        groups = [(f"{sps[0]['classname']} – Allgemein", '', general)] + [(sp['specname'], sp['spec'], [c for c in sp['cards'] if c['spec']]) for sp in sps]
        for name, spec, cards in groups:
            if not cards: continue
            out = []
            for c in sorted(cards, key=lambda c: (RAR.index(c['rarity']), c['v']['N']['name'].lower())):
                v = c['v']
                out.append({'id': c['key'], 'name': v['N']['name'], 'rarity': RAR_NAME[c['rarity']],
                            'type': TYPE_NAME.get(c['type'], c['type']), 'target': target_of(v['N'], c['type']),
                            'v': {k: values_of(v[k]) for k, _ in VAR}})
            blk = block_of(next(sp['info'] for sp in sps if sp['spec'] == spec)) if spec else None
            gl = []
            for gsp in sps:
                if gsp['spec'] != spec: continue
                for g in gsp.get('gifts', []):
                    v = g['v']
                    gl.append({'id': g['key'], 'name': v['N']['name'], 'rarity': RAR_NAME[g['rarity']], 'forspec': g['forSpec'],
                               'type': TYPE_NAME.get(g['type'], g['type']), 'target': target_of(v['N'], g['type']),
                               'v': {k: values_of(v[k]) for k, _ in VAR}, 'temp': plain(v['T']['html'])})
            sheets.append({'name': name[:31], 'class': cls, 'classname': sps[0]['classname'], 'spec': spec, 'cards': out, 'block': blk, 'gifts': gl})
    return sheets


# ---------------------------------------------------------------- Excel schreiben
def layout(with_img):
    cols = []  # (group, field, label, width)
    for f, lab in TOP: cols.append(('Karte', f, lab, {'id': 17, 'name': 25, 'rarity': 11, 'type': 9, 'target': 15}[f]))
    for vk, vn in VAR:
        if with_img: cols.append((vn, 'img', 'Bild', 16.5))
        for f, lab in VFIELDS:
            cols.append((vn, f, lab, {'cost': 7, 'text': 46, 'dmg': 9, 'hits': 8, 'block': 7, 'heal': 8, 'status': 22}[f]))
    return cols


def est_lines(text, width):
    per = max(8, int(width * 1.05))
    return sum(max(1, math.ceil(len(l) / per)) for l in (text or '').split('\n'))


def write_block(ws, sh, cols, with_img, imgdir, jpgdir, A, fill, box, img_url=None, r0=1):
    """Passiv- und Startdeck-Block ab Zeile r0 (unter der Kartentabelle); gibt die naechste freie Zeile zurueck.
    Keine Zusammenfassung ueber die Spaltengrenze B|C (Spalten A und B sind eingefroren)."""
    from openpyxl.drawing.image import Image as XImage
    from openpyxl.drawing.spreadsheet_drawing import AnchorMarker, OneCellAnchor
    from openpyxl.drawing.xdr import XDRPositiveSize2D
    from openpyxl.styles import Alignment, Font
    from openpyxl.utils import get_column_letter as L
    from PIL import Image
    b = sh['block']; widths = [c[3] for c in cols]; pxw = [int(w * 7 + 5) for w in widths]
    cum = 0; W = len(cols)
    for i, w in enumerate(widths, 1):
        cum += w
        if i >= 7 and cum >= 100: W = i; break
    def place(path, x, row, w, h):  # Bild an Pixelposition x (von Spalte A) in Zeile row
        acc = 0; ci = 0
        while ci < len(pxw) - 1 and acc + pxw[ci] <= x: acc += pxw[ci]; ci += 1
        xi = XImage(path); xi.width, xi.height = w, h
        xi.anchor = OneCellAnchor(_from=AnchorMarker(col=ci, colOff=(x - acc) * 9525, row=row - 1, rowOff=2 * 9525),
                                  ext=XDRPositiveSize2D(w * 9525, h * 9525))
        ws.add_image(xi)
    def banner(r, t):
        ws.merge_cells(start_row=r, start_column=1, end_row=r, end_column=2)
        ws.merge_cells(start_row=r, start_column=3, end_row=r, end_column=W)
        c = ws.cell(r, 1, t); c.font = Font(name=A, bold=True, size=11, color='FFFFFF'); c.alignment = Alignment(vertical='center')
        for cc in range(1, W + 1): ws.cell(r, cc).fill = fill('262626')
        ws.row_dimensions[r].height = 20
    def put(r, c, v, bold=False, size=10, bg=None, wrap=True, h='left', v_='top'):
        x = ws.cell(r, c, v); x.font = Font(name=A, bold=bold, size=size); x.alignment = Alignment(horizontal=h, vertical=v_, wrap_text=wrap)
        x.border = box
        if bg: x.fill = fill(bg)
        return x
    r = r0; banner(r, 'Passiv der Subklasse'); r += 1
    put(r, 1, 'Passiv', True, bg='D9D9D9', v_='center'); put(r, 2, b['passiveName'], True, 12, bg='FFF2CC', v_='center')
    ws.row_dimensions[r].height = 62 if with_img else 22
    def slots(start, n, minpx=115):  # n Platzhalter ab Spalte start (1-basiert), je >= minpx breit, zusammengefasst
        out = []; ci = start
        for _ in range(n):
            c0 = ci; acc = 0
            while ci <= len(pxw) and acc < minpx: acc += pxw[ci - 1]; ci += 1
            if acc < minpx: break
            out.append((c0, ci - 1))
        return out
    def img_cell(r, c0, c1, url):
        if c1 > c0: ws.merge_cells(start_row=r, start_column=c0, end_row=r, end_column=c1)
        x = ws.cell(r, c0); x.value = f'=IMAGE("{url}",1)'; x.border = box
    if with_img and img_url:
        ws.row_dimensions[r].height = 84
        for (c0, c1), nm in zip(slots(3, 2, 90), (f"_ic_{sh['spec']}.png", f"_av_{sh['spec']}.png")):
            if os.path.exists(f"{imgdir}/{nm}"): img_cell(r, c0, c1, f"{img_url}/{nm}")
    elif with_img:
        ic, av = f"{imgdir}/_ic_{sh['spec']}.png", f"{imgdir}/_av_{sh['spec']}.png"
        x0 = sum(pxw[:2]) + 8
        for pth, dx in ((ic, 0), (av, 90)):
            if os.path.exists(pth):
                with Image.open(pth) as im: iw, ih = im.size
                k = 56 / ih if 'ic' in os.path.basename(pth) else 56 / ih
                place(pth, x0 + dx, r, round(iw * k), round(ih * k))
    r += 1
    put(r, 1, 'Passivtext', True, bg='D9D9D9')
    PE = min(W, 8)  # Passivtext in C:H (Spalten A und B eingefroren)
    ws.merge_cells(start_row=r, start_column=1, end_row=r, end_column=2)
    ws.merge_cells(start_row=r, start_column=3, end_row=r, end_column=PE)
    put(r, 3, b['passive'], wrap=True)
    for cc in range(3, PE + 1): ws.cell(r, cc).border = box
    ws.row_dimensions[r].height = max(18, est_lines(b['passive'], sum(widths[2:PE])) * 13 + 6)
    r += 2
    banner(r, 'Startdeck der Subklasse'); r += 1
    for ci, t in enumerate(['Anzahl', 'Karte', 'Kosten', 'Typ', 'Kurztext'], 1):
        put(r, ci, t, True, bg='D9D9D9', h='center', v_='center')
    ws.merge_cells(start_row=r, start_column=5, end_row=r, end_column=W)
    for cc in range(5, W + 1): ws.cell(r, cc).border = box
    r += 1
    for e in b['starter']:
        put(r, 1, f"{e['n']}×", True, h='center'); put(r, 2, e['name'], True); put(r, 3, e['cost'], h='center')
        put(r, 4, e['type'], h='center'); ws.merge_cells(start_row=r, start_column=5, end_row=r, end_column=W)
        put(r, 5, e['text']); 
        for cc in range(5, W + 1): ws.cell(r, cc).border = box
        ws.row_dimensions[r].height = max(18, est_lines(e['text'], sum(widths[4:W])) * 13 + 6)
        r += 1
    if with_img and img_url:
        # EIN Sammelbild je Subklasse (dicht, 6 px Abstand), in einer zusammengefassten Zelle, Modus 4 = linksbuendig
        todo = [e for e in b['starter'] if os.path.exists(f"{jpgdir}/{e['key']}_N.jpg")]
        rr = r
        if todo:
            ims = [Image.open(f"{jpgdir}/{e['key']}_N.jpg").convert('RGB') for e in todo]
            ih = ims[0].height; iw = sum(i.width for i in ims) + 6 * (len(ims) - 1)
            col = Image.new('RGB', (iw, ih), (38, 38, 38)); x = 0
            for i in ims: col.paste(i, (x, 0)); x += i.width + 6
            name = f"_starter_{sh['spec']}.jpg"; col.save(f"{jpgdir}/{name}", quality=85)
            acc = 0; n = 2
            while n < len(pxw) and acc < iw + 4: acc += pxw[n]; n += 1
            ws.merge_cells(start_row=rr, start_column=1, end_row=rr, end_column=2)
            ws.merge_cells(start_row=rr, start_column=3, end_row=rr, end_column=n)
            x = ws.cell(rr, 3); x.value = f'=IMAGE("{img_url}/{name}",4,{ih},{iw})'; x.border = box
            ws.row_dimensions[rr].height = (ih + 4) * 0.75; rr += 1
        r = rr
    elif with_img:
        # Jedes Bild ohne Versatz an den Anfang einer eigenen Spalte: Google Sheets kappt Versaetze
        # beim Import auf die Zellbreite, dann rutschen Bilder uebereinander. Spaltenbreiten vorsichtig
        # (eher zu klein) schaetzen, damit nie zwei Bilder in denselben Bereich fallen.
        lefts = [0]
        for w in widths: lefts.append(lefts[-1] + w * 6.5)
        cur = 0; ci = 0; hmax = 0; any_ = False
        for e in b['starter']:
            jp = f"{jpgdir}/{e['key']}_N.jpg"
            if os.path.exists(jp):
                with Image.open(jp) as im: iw, ih = im.size
                while ci < len(widths) - 1 and lefts[ci] < cur: ci += 1
                xi = XImage(jp); xi.width, xi.height = iw, ih
                xi.anchor = OneCellAnchor(_from=AnchorMarker(col=ci, colOff=0, row=r - 1, rowOff=2 * 9525),
                                          ext=XDRPositiveSize2D(iw * 9525, ih * 9525))
                ws.add_image(xi)
                cur = lefts[ci] + iw + 6; ci += 1; hmax = max(hmax, ih); any_ = True
        if any_: ws.row_dimensions[r].height = hmax * 0.75 + 6; r += 1
    return r + 1


def write_xlsx(sheets, path, with_img, imgdir=None, jpgdir=None, img_url=None):
    from openpyxl import Workbook
    from openpyxl.drawing.image import Image as XImage
    from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
    from openpyxl.utils import get_column_letter as L
    from PIL import Image
    A = 'Arial'
    thin = Side(style='thin', color='BFBFBF'); box = Border(left=thin, right=thin, top=thin, bottom=thin)
    fill = lambda c: PatternFill('solid', start_color=c, end_color=c)
    wb = Workbook(); ov = wb.active; ov.title = 'Übersicht'
    cols = layout(with_img)
    grp_of = {}
    for sh in sheets:
        ws = wb.create_sheet(sh['name'])
        for ci, (g, f, lab, w) in enumerate(cols, 1):
            ws.column_dimensions[L(ci)].width = w
        T = 1  # Kartentabelle ganz oben (Kopf Zeile 1+2, eingefroren), Passiv/Startdeck-Block darunter
        sh['first'] = T + 2
        def table(T, cards, cols, ncols_img=True):
            """Kopf (Zeilen T, T+1) und Kartenzeilen ab T+2; gibt die letzte beschriebene Zeile zurueck."""
            # Kopf Ebene 1
            gi = 0
            i = 1
            while i <= len(cols):
                g = cols[i - 1][0]; j = i
                while j < len(cols) and cols[j][0] == g: j += 1
                vk = next((k for k, n in VAR if n == g), None)
                if g == 'Karte' and j >= i + 2:  # Spalten A und B (ID, Name) eingefroren: Zusammenfassung nicht ueber B|C
                    ws.merge_cells(start_row=T, start_column=i, end_row=T, end_column=i + 1)
                    if j > i + 2: ws.merge_cells(start_row=T, start_column=i + 2, end_row=T, end_column=j)
                else: ws.merge_cells(start_row=T, start_column=i, end_row=T, end_column=j)
                c = ws.cell(T, i, g); c.font = Font(name=A, bold=True, color='FFFFFF', size=11)
                c.fill = fill(VAR_HEAD[vk] if vk else '262626'); c.alignment = Alignment(horizontal='center', vertical='center')
                for cc in range(i, j + 1): ws.cell(T, cc).fill = fill(VAR_HEAD[vk] if vk else '262626')
                i = j + 1
            vk_of_col = []
            for ci, (g, f, lab, w) in enumerate(cols, 1):
                vk = next((k for k, n in VAR if n == g), None); vk_of_col.append(vk)
                c = ws.cell(T + 1, ci, lab); c.font = Font(name=A, bold=True, size=10, color='000000')
                c.fill = fill(VAR_SUB[vk] if vk else 'D9D9D9'); c.border = box
                c.alignment = Alignment(horizontal='center', vertical='center', wrap_text=True)
            ws.row_dimensions[T].height = 20; ws.row_dimensions[T + 1].height = 30
            for ri, card in enumerate(cards, T + 2):
                h = 18
                for ci, (g, f, lab, w) in enumerate(cols, 1):
                    vk = vk_of_col[ci - 1]
                    if f == 'img':
                        c = ws.cell(ri, ci); c.fill = fill(VAR_BODY[vk]); c.border = box
                        if img_url and os.path.exists(f"{jpgdir}/{card['id']}_{vk}.jpg"):
                            c.value = f'=IMAGE("{img_url}/{card["id"]}_{vk}.jpg",1)'; h = max(h, 150 * 0.75 + 4)
                        continue
                    val = card[f] if vk is None else card['v'][vk][f]
                    c = ws.cell(ri, ci)
                    if isinstance(val, str): c.value = val; c.data_type = 's'
                    else: c.value = val
                    c.border = box
                    c.font = Font(name=A, size=10, color='808080' if f == 'id' else '000000', bold=(f == 'name'))
                    if f == 'id': c.font = Font(name=A, size=8, color='808080')
                    horiz = 'left' if f in ('text', 'name', 'status', 'id', 'target', 'temp') else 'center'
                    c.alignment = Alignment(horizontal=horiz, vertical='top' if f in ('text', 'temp') else 'center', wrap_text=True)
                    if vk: c.fill = fill(VAR_BODY[vk])
                    elif f in ('name', 'rarity'): c.fill = fill(RAR_FILL[card['rarity'].lower()])
                    if f in ('text', 'temp'): h = max(h, est_lines(val, w) * 13 + 6)
                    if f == 'status': h = max(h, est_lines(val, w) * 13 + 6)
                if with_img and not img_url:
                    for vk, _ in VAR:
                        ci = next(i for i, (g, f, lab, w) in enumerate(cols, 1) if f == 'img' and g == dict(VAR)[vk])
                        jp = f"{jpgdir}/{card['id']}_{vk}.jpg"
                        if os.path.exists(jp):
                            with Image.open(jp) as im: iw, ih = im.size
                            xi = XImage(jp); xi.width, xi.height = iw, ih
                            ws.add_image(xi, f"{L(ci)}{ri}")
                            h = max(h, ih * 0.75 + 4)
                ws.row_dimensions[ri].height = min(409, h)
            return T + 1 + len(cards)
        last = table(T, sh['cards'], cols)
        ws.freeze_panes = 'C3'
        ws.auto_filter.ref = f"A{T + 1}:{L(len(cols))}{max(T + 1, len(sh['cards']) + T + 1)}"
        nxt = max(T + 1, len(sh['cards']) + T + 1) + 3
        if sh.get('gifts'):
            # Abschnitt Tailored Gifts: gleiche Spalten, Spalte C = Fuer Subklasse (statt Seltenheit, alle Uncommon),
            # dazu Spalte Tempered (+50 %) hinter den Varianten (Text der getemperten Normal-Fassung)
            gcols = [(g, 'forspec', 'Für Subklasse', 14) if f == 'rarity' else (g, f, lab, w) for g, f, lab, w in cols]
            gcols.append(('Tempered', 'temp', 'Tempered (+50 %)', 46))
            ws.column_dimensions[L(len(gcols))].width = 46
            W = len(cols)
            ws.merge_cells(start_row=nxt, start_column=1, end_row=nxt, end_column=2); ws.merge_cells(start_row=nxt, start_column=3, end_row=nxt, end_column=W)
            c = ws.cell(nxt, 1, f"Tailored Gifts ({len(sh['gifts'])}): vom Soulforger erzeugte 0-Kosten-Karten, je Subklasse ein Offensive- und ein Defensive-Gift. Tempered: +50 % auf alle Zahlen, aufgerundet (Spalte rechts)")
            c.font = Font(name=A, bold=True, size=11, color='FFFFFF'); c.alignment = Alignment(vertical='center')
            for cc in range(1, W + 1): ws.cell(nxt, cc).fill = fill('262626')
            ws.row_dimensions[nxt].height = 20
            lastg = table(nxt + 1, sh['gifts'], gcols)
            nxt = lastg + 3
        if sh.get('block'): write_block(ws, sh, cols, with_img, imgdir, jpgdir, A, fill, box, img_url, r0=nxt)
        ws.sheet_properties.tabColor = '44546A'
        ws.sheet_view.zoomScale = 90
    write_overview(ov, sheets, A, fill, thin, box)
    wb.save(path)


def write_overview(ov, sheets, A, fill, thin, box):
    from openpyxl.styles import Alignment, Font
    ov.sheet_view.showGridLines = False
    def put(r, c, v, bold=False, size=10, color='000000', bg=None, wrap=False, border=False, h='left'):
        x = ov.cell(r, c, v); x.font = Font(name=A, bold=bold, size=size, color=color)
        x.alignment = Alignment(horizontal=h, vertical='top', wrap_text=wrap)
        if bg: x.fill = fill(bg)
        if border: x.border = box
        return x
    put(1, 1, 'Into the Abyss: Klassenkarten', True, 16)
    put(2, 1, 'Alle Klassenkarten aus dem Spiel (Stand der gebauten Spieldatei). Ohne Flüche, Token und temporäre Karten, ohne die gesperrten Soulbinder-Subklassen (Chainweaver, Runebinder). Soulforger inklusive Tailored Gifts.', wrap=False)
    r = 4
    put(r, 1, 'Blätter', True, 12); r += 1
    heads = ['Blatt', 'Überklasse', 'Karten'] + [RAR_NAME[x] for x in RAR]
    for i, t in enumerate(heads, 1):
        put(r, i, t, True, 10, 'FFFFFF', '44546A', border=True, h='center' if i > 2 else 'left')
    r += 1; first = r
    for sh in sheets:
        q = sh['name'].replace("'", "''")
        c = put(r, 1, sh['name'], border=True); c.hyperlink = f"#'{q}'!A1"; c.font = Font(name=A, size=10, color='0563C1', underline='single')
        put(r, 2, sh['classname'], border=True)
        put(r, 3, f"=SUM(D{r}:H{r})", border=True, h='center')   # Summe der Seltenheiten (COUNTA ueber A zaehlte Gifts- und Block-Zeilen mit)
        for i, x in enumerate(RAR, 4):
            put(r, i, f"=COUNTIF('{q}'!$C${sh['first']}:$C$2000,\"{RAR_NAME[x]}\")", border=True, bg=RAR_FILL[x], h='center')
        r += 1
    last = r - 1
    put(r, 1, 'Summe', True, border=True); put(r, 2, '', border=True)
    for i in range(3, 9):
        col = ov.cell(r, i).column_letter
        put(r, i, f"=SUM({col}{first}:{col}{last})", True, border=True, h='center')
    r += 2
    put(r, 1, 'Legende', True, 12); r += 1
    for x in RAR:
        put(r, 1, RAR_NAME[x], bg=RAR_FILL[x], border=True); put(r, 2, 'Farbe der Spalten Name und Seltenheit'); r += 1
    for vk, vn in VAR:
        put(r, 1, vn, True, 10, 'FFFFFF', VAR_HEAD[vk], border=True)
        put(r, 2, {'N': 'Karte wie gefunden', 'U': 'Karte aufgewertet (Upgrade, Name mit +)', 'F': 'Foil-Variante (verstärkt, glänzend)',
                   'FU': 'Foil und Upgrade zusammen'}[vk]); r += 1
    put(r, 1, 'ID', bg='EDEDED', border=True); put(r, 2, 'Interner Schlüssel der Karte (grau). Nicht ändern, damit die Karte wiedererkannt wird.'); r += 1
    put(r, 1, 'Typ', border=True); put(r, 2, 'Attack (rot), Skill (lila), Block (blau), Power (gelb)'); r += 1
    put(r, 1, 'Schaden / Treffer / Block / Heilung / Status', border=True, wrap=True)
    put(r, 2, 'Schlüsselwerte aus dem Spiel, wenn vorhanden. Status zeigt z. B. Weak, Vulnerable, Poison, Thorns, Draw, Energy.'); r += 2
    put(r, 1, 'So bearbeitest du die Liste', True, 12); r += 1
    for t in ['1. Ändere einfach Zellen: Name, Seltenheit, Kosten, Kartentext oder die Werte (Schaden, Treffer, Block, Heilung, Status) je Variante.',
              '2. Der Kartentext ist Klartext. Bitte Text und Zahlen zusammen ändern, wenn sich ein Wert ändern soll (z. B. Schaden 6 auf 8: Spalte Schaden und Text).',
              '3. Neue Karte: eine neue Zeile unten im passenden Blatt anfügen, ID leer lassen, Name, Seltenheit, Typ, Ziel und Text ausfüllen.',
              '4. Karte löschen: Zeile ganz entfernen (nicht nur leeren).',
              '5. Die ID-Spalte nie ändern. Bildspalten (nur in der Fassung mit Bildern) sind reine Ansicht, Änderungen dort zählen nicht.',
              '6. Auf jedem Subklassen-Blatt stehen unter der Kartentabelle Passiv und Startdeck der Subklasse (Name, Text, Karten mit Anzahl); auch Änderungen dort meldet der Vergleich. Der Tabellenkopf (2 Zeilen) und die Spalten ID und Name bleiben beim Scrollen sichtbar.',
              '7. Datei speichern und zurückgeben. Ein Vergleich (tools/cardxl.py diff) listet dann jede Änderung pro Karte und Variante.']:
        put(r, 1, t); r += 1
    for col, w in zip('ABCDEFGH', [36, 22, 9, 11, 11, 11, 11, 11]): ov.column_dimensions[col].width = w


# ---------------------------------------------------------------- Export
def make_jpgs(sheets, imgdir, jpgdir):
    from PIL import Image
    os.makedirs(jpgdir, exist_ok=True)
    items = [(c['id'], vk) for sh in sheets for c in sh['cards'] + sh.get('gifts', []) for vk, _ in VAR]
    items += [(e['key'], 'N') for sh in sheets if sh.get('block') for e in sh['block']['starter']]
    for kid, vk in dict.fromkeys(items):
        if True:
            if True:
                src = f"{imgdir}/{kid}_{vk}.png"; dst = f"{jpgdir}/{kid}_{vk}.jpg"
                if os.path.exists(src) and not os.path.exists(dst):
                    im = Image.open(src).convert('RGB'); im = im.resize((110, round(im.height * 110 / im.width)), Image.LANCZOS)
                    im.save(dst, 'JPEG', quality=82)


def cmd_export(a):
    out = a.out; os.makedirs(out, exist_ok=True)
    game = a.game
    if not game:
        game = os.path.join(out, 'game_copy.html')
        subprocess.run(['flock', '/tmp/build.lock', 'cp', SRC_GAME, game], check=True)
    game = os.path.abspath(game)
    if a.fresh: shutil.rmtree(os.path.join(out, 'img'), ignore_errors=True); shutil.rmtree(os.path.join(out, 'img_jpg'), ignore_errors=True)
    res = asyncio.run(read_game(game, out, not a.no_images))
    sheets = normalize(res)
    p1 = os.path.join(out, 'Into_the_Abyss_Klassenkarten.xlsx')
    if a.img_url:
        base = a.img_url.rstrip('/'); jd = os.path.join(out, 'img_jpg')
        make_jpgs(sheets, os.path.join(out, 'img'), jd)   # JPEGs der neuen Karten (Gifts, Soulforger) erzeugen, bestehende bleiben
        p3 = os.path.join(out, 'Into_the_Abyss_Klassenkarten_url.xlsx')
        write_xlsx(sheets, p3, True, os.path.join(out, 'img'), jd, base)
        print('URL-Fassung (IMAGE-Formeln):', p3, os.path.getsize(p3) // 1024, 'KB'); return
    write_xlsx(sheets, p1, False)
    ref = {'sheets': [s['name'] for s in sheets],
           'blocks': {s['name']: s['block'] for s in sheets if s.get('block')},
           'gifts': {g['id']: {'sheet': s['name'], **{k: g[k] for k in ('name', 'forspec', 'type', 'target', 'temp')}, 'v': g['v']} for s in sheets for g in s.get('gifts', [])},
           'cards': {c['id']: {'sheet': s['name'], **{k: c[k] for k in ('name', 'rarity', 'type', 'target')}, 'v': c['v']} for s in sheets for c in s['cards']}}
    json.dump(ref, open(REF, 'w'), ensure_ascii=False, indent=1)
    print('Fassung 1:', p1, os.path.getsize(p1) // 1024, 'KB')
    if not a.no_images:
        jd = os.path.join(out, 'img_jpg'); make_jpgs(sheets, os.path.join(out, 'img'), jd)
        p2 = os.path.join(out, 'Into_the_Abyss_Klassenkarten_mit_Bildern.xlsx')
        write_xlsx(sheets, p2, True, os.path.join(out, 'img'), jd)
        print('Fassung 2:', p2, os.path.getsize(p2) // 1048576, 'MB')
    print('Referenz:', REF, '| Blätter:', len(sheets), '| Karten:', len(ref['cards']), '| Gifts:', len(ref['gifts']))


# ---------------------------------------------------------------- Diff
def nv(x):
    if x is None: return ''
    if isinstance(x, float) and x == int(x): x = int(x)
    return str(x).replace('\r\n', '\n').replace('\r', '\n').strip()


def read_xlsx(path):
    from openpyxl import load_workbook
    wb = load_workbook(path, read_only=True, data_only=True)
    rows = []; blocks = {}
    for ws in wb.worksheets:
        if ws.title == 'Übersicht': continue
        it = ws.iter_rows(values_only=True)
        blk = {'passiveName': None, 'passive': None, 'starter': None}; r1 = None; mode = None
        def parse_block(row):   # eine Zeile des Passiv-/Startdeck-Blocks lesen
            nonlocal mode
            a0 = nv(row[0]) if row else ''
            g = lambda i: nv(row[i]) if len(row) > i else ''
            if a0 == 'Passiv': blk['passiveName'] = g(1)
            elif a0 == 'Passivtext': blk['passive'] = g(1) or g(2)   # alt: Text in B, neu: in C (A:B eingefroren)
            elif a0 == 'Anzahl': mode = 'deck'; blk['starter'] = []
            elif mode == 'deck' and re.fullmatch(r'\d+×', a0):
                blk['starter'].append({'n': int(a0[:-1]), 'name': g(1), 'cost': g(2), 'type': g(3), 'text': g(4)})
        for row in it:   # alte Fassung: Block oben bis zum Gruppenkopf 'Karte'; neue: Gruppenkopf steht in Zeile 1
            row = list(row)
            if (nv(row[0]) if row else '') == 'Karte': r1 = row; break
            parse_block(row)
        if r1 is None: continue
        try: r2 = list(next(it))
        except StopIteration: continue
        grp = []; cur = ''
        for x in r1:
            if x not in (None, ''): cur = str(x)
            grp.append(cur)
        vname = {n: k for k, n in VAR}
        lab2f = {l: f for f, l in TOP + VFIELDS}
        cmap = {}
        for i, (g, l) in enumerate(zip(grp, r2)):
            f = lab2f.get(str(l).strip() if l else '')
            if not f: continue
            cmap[(vname.get(g), f) if g in vname else (None, f)] = i
        in_block = False
        for row in it:
            row = list(row) + [None] * (len(r2) - len(row))
            if all(nv(x) == '' for x in row): continue
            if nv(row[0]) == 'Passiv der Subklasse': in_block = True   # neue Fassung: Block unter den Karten
            if in_block: parse_block(row); continue
            g = lambda vk, f: nv(row[cmap[(vk, f)]]) if (vk, f) in cmap and cmap[(vk, f)] < len(row) else ''
            rows.append({'sheet': ws.title, 'id': g(None, 'id'), 'name': g(None, 'name'), 'rarity': g(None, 'rarity'),
                         'type': g(None, 'type'), 'target': g(None, 'target'),
                         'v': {vk: {f: g(vk, f) for f, _ in VFIELDS} for vk, _ in VAR}})
        if blk['passiveName'] is not None or blk['starter'] is not None: blocks[ws.title] = blk
    return rows, blocks


def short(t, n=400):
    t = t.replace('\n', ' / ')
    return t if len(t) <= n else t[:n] + '…'


def cmd_diff(a):
    ref = json.load(open(REF)); rows, blocks = read_xlsx(a.xlsx)
    lab = {f: l for f, l in TOP + VFIELDS}; out = []; seen = set(); nchg = 0; new = []; dups = []
    for r in rows:
        if r['id'] and r['id'] in ref['cards']:
            if r['id'] in seen: dups.append(r['id']); continue
            seen.add(r['id'])
            o = ref['cards'][r['id']]; ch = []
            if r['sheet'] != o['sheet']: ch.append(f"- Blatt: {o['sheet']} → {r['sheet']} (Karte verschoben)")
            for f in ('name', 'rarity', 'type', 'target'):
                if nv(o[f]) != r[f]: ch.append(f"- {lab[f]}: {o[f]} → {r[f]}")
            for vk, vn in VAR:
                for f, _ in VFIELDS:
                    ov_, nv_ = nv(o['v'][vk][f]), r['v'][vk][f]
                    if ov_ != nv_:
                        ch.append(f"- {vn}, {lab[f]}: «{short(ov_)}» → «{short(nv_)}»" if f in ('text', 'status') else f"- {vn}, {lab[f]}: {ov_ or '(leer)'} → {nv_ or '(leer)'}")
            if ch:
                nchg += 1; out.append(f"### {o['name']} (`{r['id']}`, {o['sheet']})\n" + '\n'.join(ch) + '\n')
        else:
            new.append(r)
    gone = [k for k in ref['cards'] if k not in seen]
    bout = []
    for sn, ob in ref.get('blocks', {}).items():
        nb = blocks.get(sn)
        if nb is None: continue   # Blatt fehlt oder Block entfernt: nur Kartenvergleich
        ch = []
        if nv(ob['passiveName']) != (nb['passiveName'] or ''): ch.append(f"- Passiv-Name: {ob['passiveName']} → {nb['passiveName']}")
        if nv(ob['passive']) != (nb['passive'] or ''): ch.append(f"- Passivtext: «{short(ob['passive'], 700)}» → «{short(nb['passive'] or '', 700)}»")
        if nb['starter'] is not None:
            fo = [(e['n'], e['name'], nv(e['cost']), e['type'], nv(e['text'])) for e in ob['starter']]
            fn = [(e['n'], e['name'], nv(e['cost']), e['type'], nv(e['text'])) for e in nb['starter']]
            if fo != fn:
                so = {e[1]: e for e in fo}; sn_ = {e[1]: e for e in fn}
                for k in so:
                    if k not in sn_: ch.append(f"- Startdeck: {so[k][0]}× {k} entfernt")
                    elif so[k] != sn_[k]:
                        o, n = so[k], sn_[k]
                        for lab_, i in (('Anzahl', 0), ('Kosten', 2), ('Typ', 3), ('Kurztext', 4)):
                            if o[i] != n[i]: ch.append(f"- Startdeck {k}, {lab_}: «{short(str(o[i]))}» → «{short(str(n[i]))}»")
                for k in sn_:
                    if k not in so: ch.append(f"- Startdeck: {sn_[k][0]}× {k} neu")
                if not ch or all(not c.startswith('- Startdeck') for c in ch): ch.append('- Startdeck: Reihenfolge geändert')
        if ch: bout.append(f"### {sn} (Passiv / Startdeck)\n" + '\n'.join(ch) + '\n')
    md = [f"# Änderungen gegen die Referenz ({os.path.basename(a.xlsx)})\n",
          f"Geänderte Karten: {nchg}, neue Karten: {len(new)}, gelöschte Karten: {len(gone)}\n"]
    if bout: md.insert(1, f"Geänderte Passiv-/Startdeck-Blöcke: {len(bout)}\n")
    if not (nchg or new or gone or bout): md.append('Keine Änderungen.\n')
    if bout: md.append('## Passiv und Startdeck\n'); md += bout
    if out: md.append('## Geänderte Karten\n'); md += out
    if new:
        md.append('## Neue Karten (Zeilen ohne bekannte ID)\n')
        for r in new:
            md.append(f"### {r['name'] or '(ohne Name)'} ({r['sheet']})\n- Seltenheit: {r['rarity']}, Typ: {r['type']}, Ziel: {r['target']}" + (f", ID-Eintrag: {r['id']}" if r['id'] else ''))
            for vk, vn in VAR:
                v = r['v'][vk]
                if any(v.values()):
                    vals = ', '.join(f"{lab[f]} {v[f]}" for f in ('dmg', 'hits', 'block', 'heal', 'status') if v[f])
                    md.append(f"- {vn}: Kosten {v['cost'] or '–'}; «{short(v['text'])}»" + (f"; {vals}" if vals else ''))
            md.append('')
    if gone:
        md.append('## Gelöschte Karten\n')
        for k in gone: md.append(f"- {ref['cards'][k]['name']} (`{k}`, {ref['cards'][k]['sheet']})")
        md.append('')
    if dups: md.append('Hinweis: doppelte ID-Zeilen ignoriert: ' + ', '.join(dups) + '\n')
    s = '\n'.join(md)
    if a.out: open(a.out, 'w').write(s)
    print(s)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sp = ap.add_subparsers(dest='cmd', required=True)
    e = sp.add_parser('export'); e.add_argument('--game'); e.add_argument('--out', default='/tmp/cardxl')
    e.add_argument('--no-images', action='store_true'); e.add_argument('--fresh', action='store_true'); e.add_argument('--img-url', help='Basis-URL: IMAGE-Formeln statt eingebetteter Bilder (nur URL-Fassung)')
    d = sp.add_parser('diff'); d.add_argument('xlsx'); d.add_argument('--out')
    a = ap.parse_args()
    {'export': cmd_export, 'diff': cmd_diff}[a.cmd](a)


if __name__ == '__main__':
    main()
