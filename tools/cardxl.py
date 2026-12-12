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

Ausgeschlossen: Fluch, Token/temporaere Karten, Soulbinder (gesperrt), Karten ohne Pool (noPool),
vom Soulforger erzeugte Karten. Blattname = Subklassenname wie im Spiel; je Ueberklasse ein Blatt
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
  const h = S.heroes[hid]; const out = [];
  const keys = Object.keys(CARDS).filter(k => { const d = CARDS[k];
    return d.char === hid && !d.custom && !d.crafted && !d.token && !d.noPool && !d.unplayable && d.type !== 'curse' && d.rarity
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
  h.hand.length = 0;
  return out;
}
"""
IMG_JS = r"""
([items]) => {
  document.querySelectorAll('#cxq').forEach(x=>x.remove());
  const o=document.createElement('div'); o.id='cxq'; o.style.cssText='position:fixed;left:0;top:0;z-index:999999;background:#14121c;padding:10px;display:flex;flex-direction:column;gap:10px;width:max-content';
  const h = S.heroes[Object.keys(S.heroes)[0]];
  for(const k of items){ const r=document.createElement('div'); r.style.cssText='display:flex;gap:10px';
    for(const v of [{},{upgraded:true},{foil:true},{foil:true,upgraded:true}]){ const c={...newCard(k),...v}; c.gems=[]; h.hand.push(c);
      const w=document.createElement('div'); w.className='cxc'; w.dataset.k=k; w.dataset.v=((v.foil?'F':'')+(v.upgraded?'U':''))||'N'; w.style.cssText='display:inline-block';
      const el=makeCard(c); el.style.position='relative'; el.style.margin='0'; el.style.transform='none'; el.style.left=el.style.top='auto'; w.append(el); r.append(w);} o.append(r);}
  document.body.append(o); return true; }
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
    return t.replace(' · ', ', ')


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
            res.append({'class': hid, 'classname': cname, 'spec': sid, 'specname': name, 'cards': cards})
            print('gelesen', hid, sid, len(cards), flush=True)
            if want_images:
                await render_images(pg, cards, imgdir)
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
            sheets.append({'name': name[:31], 'class': cls, 'classname': sps[0]['classname'], 'spec': spec, 'cards': out})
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


def write_xlsx(sheets, path, with_img, imgdir=None, jpgdir=None):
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
        # Kopf Ebene 1
        gi = 0
        i = 1
        while i <= len(cols):
            g = cols[i - 1][0]; j = i
            while j < len(cols) and cols[j][0] == g: j += 1
            vk = next((k for k, n in VAR if n == g), None)
            ws.merge_cells(start_row=1, start_column=i, end_row=1, end_column=j)
            c = ws.cell(1, i, g); c.font = Font(name=A, bold=True, color='FFFFFF', size=11)
            c.fill = fill(VAR_HEAD[vk] if vk else '262626'); c.alignment = Alignment(horizontal='center', vertical='center')
            for cc in range(i, j + 1): ws.cell(1, cc).fill = fill(VAR_HEAD[vk] if vk else '262626')
            i = j + 1
        vk_of_col = []
        for ci, (g, f, lab, w) in enumerate(cols, 1):
            vk = next((k for k, n in VAR if n == g), None); vk_of_col.append(vk)
            c = ws.cell(2, ci, lab); c.font = Font(name=A, bold=True, size=10, color='000000')
            c.fill = fill(VAR_SUB[vk] if vk else 'D9D9D9'); c.border = box
            c.alignment = Alignment(horizontal='center', vertical='center', wrap_text=True)
        ws.row_dimensions[1].height = 20; ws.row_dimensions[2].height = 30
        for ri, card in enumerate(sh['cards'], 3):
            h = 18
            for ci, (g, f, lab, w) in enumerate(cols, 1):
                vk = vk_of_col[ci - 1]
                if f == 'img':
                    c = ws.cell(ri, ci); c.fill = fill(VAR_BODY[vk]); c.border = box; continue
                val = card[f] if vk is None else card['v'][vk][f]
                c = ws.cell(ri, ci)
                if isinstance(val, str): c.value = val; c.data_type = 's'
                else: c.value = val
                c.border = box
                c.font = Font(name=A, size=10, color='808080' if f == 'id' else '000000', bold=(f == 'name'))
                if f == 'id': c.font = Font(name=A, size=8, color='808080')
                horiz = 'left' if f in ('text', 'name', 'status', 'id', 'target') else 'center'
                c.alignment = Alignment(horizontal=horiz, vertical='top' if f == 'text' else 'center', wrap_text=True)
                if vk: c.fill = fill(VAR_BODY[vk])
                elif f in ('name', 'rarity'): c.fill = fill(RAR_FILL[card['rarity'].lower()])
                if f == 'text': h = max(h, est_lines(val, w) * 13 + 6)
                if f == 'status': h = max(h, est_lines(val, w) * 13 + 6)
            if with_img:
                for vk, _ in VAR:
                    ci = next(i for i, (g, f, lab, w) in enumerate(cols, 1) if f == 'img' and g == dict(VAR)[vk])
                    jp = f"{jpgdir}/{card['id']}_{vk}.jpg"
                    if os.path.exists(jp):
                        with Image.open(jp) as im: iw, ih = im.size
                        xi = XImage(jp); xi.width, xi.height = iw, ih
                        ws.add_image(xi, f"{L(ci)}{ri}")
                        h = max(h, ih * 0.75 + 4)
            ws.row_dimensions[ri].height = min(409, h)
        ws.freeze_panes = 'C3'
        ws.auto_filter.ref = f"A2:{L(len(cols))}{max(2, len(sh['cards']) + 2)}"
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
    put(2, 1, 'Alle Klassenkarten aus dem Spiel (Stand der gebauten Spieldatei). Ohne Flüche, Token und temporäre Karten, ohne Soulbinder (gesperrt).', wrap=False)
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
        put(r, 3, f"=COUNTA('{q}'!$A$3:$A$2000)", border=True, h='center')
        for i, x in enumerate(RAR, 4):
            put(r, i, f"=COUNTIF('{q}'!$C$3:$C$2000,\"{RAR_NAME[x]}\")", border=True, bg=RAR_FILL[x], h='center')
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
              '6. Datei speichern und zurückgeben. Ein Vergleich (tools/cardxl.py diff) listet dann jede Änderung pro Karte und Variante.']:
        put(r, 1, t); r += 1
    for col, w in zip('ABCDEFGH', [36, 22, 9, 11, 11, 11, 11, 11]): ov.column_dimensions[col].width = w


# ---------------------------------------------------------------- Export
def make_jpgs(sheets, imgdir, jpgdir):
    from PIL import Image
    os.makedirs(jpgdir, exist_ok=True)
    for sh in sheets:
        for c in sh['cards']:
            for vk, _ in VAR:
                src = f"{imgdir}/{c['id']}_{vk}.png"; dst = f"{jpgdir}/{c['id']}_{vk}.jpg"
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
    write_xlsx(sheets, p1, False)
    ref = {'sheets': [s['name'] for s in sheets],
           'cards': {c['id']: {'sheet': s['name'], **{k: c[k] for k in ('name', 'rarity', 'type', 'target')}, 'v': c['v']} for s in sheets for c in s['cards']}}
    json.dump(ref, open(REF, 'w'), ensure_ascii=False, indent=1)
    print('Fassung 1:', p1, os.path.getsize(p1) // 1024, 'KB')
    if not a.no_images:
        jd = os.path.join(out, 'img_jpg'); make_jpgs(sheets, os.path.join(out, 'img'), jd)
        p2 = os.path.join(out, 'Into_the_Abyss_Klassenkarten_mit_Bildern.xlsx')
        write_xlsx(sheets, p2, True, os.path.join(out, 'img'), jd)
        print('Fassung 2:', p2, os.path.getsize(p2) // 1048576, 'MB')
    print('Referenz:', REF, '| Blätter:', len(sheets), '| Karten:', len(ref['cards']))


# ---------------------------------------------------------------- Diff
def nv(x):
    if x is None: return ''
    if isinstance(x, float) and x == int(x): x = int(x)
    return str(x).replace('\r\n', '\n').replace('\r', '\n').strip()


def read_xlsx(path):
    from openpyxl import load_workbook
    wb = load_workbook(path, read_only=True, data_only=True)
    rows = []
    for ws in wb.worksheets:
        if ws.title == 'Übersicht': continue
        it = ws.iter_rows(values_only=True)
        try: r1 = list(next(it)); r2 = list(next(it))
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
        for row in it:
            row = list(row) + [None] * (len(r2) - len(row))
            if all(nv(x) == '' for x in row): continue
            g = lambda vk, f: nv(row[cmap[(vk, f)]]) if (vk, f) in cmap and cmap[(vk, f)] < len(row) else ''
            rows.append({'sheet': ws.title, 'id': g(None, 'id'), 'name': g(None, 'name'), 'rarity': g(None, 'rarity'),
                         'type': g(None, 'type'), 'target': g(None, 'target'),
                         'v': {vk: {f: g(vk, f) for f, _ in VFIELDS} for vk, _ in VAR}})
    return rows


def short(t, n=400):
    t = t.replace('\n', ' / ')
    return t if len(t) <= n else t[:n] + '…'


def cmd_diff(a):
    ref = json.load(open(REF)); rows = read_xlsx(a.xlsx)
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
    md = [f"# Änderungen gegen die Referenz ({os.path.basename(a.xlsx)})\n",
          f"Geänderte Karten: {nchg}, neue Karten: {len(new)}, gelöschte Karten: {len(gone)}\n"]
    if not (nchg or new or gone): md.append('Keine Änderungen.\n')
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
    e.add_argument('--no-images', action='store_true'); e.add_argument('--fresh', action='store_true')
    d = sp.add_parser('diff'); d.add_argument('xlsx'); d.add_argument('--out')
    a = ap.parse_args()
    {'export': cmd_export, 'diff': cmd_diff}[a.cmd](a)


if __name__ == '__main__':
    main()
