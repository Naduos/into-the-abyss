#!/usr/bin/env python3
"""Setzt das Programmsymbol der exportierten Windows-exe (ohne rcedit/Wine).
   Godot 4.4 braucht unter Linux rcedit für „Modify Resources“ – deshalb baut dieses Skript den
   Ressourcenbaum der exe neu: alle übrigen Ressourcen (Version, Manifest …) bleiben, Symbolgruppe und
   Symbolbilder kommen vollständig aus der .ico (alle Größen, z. B. 16 20 24 32 40 48 64 96 128 256).
   Der neue Baum liegt in einem zusätzlichen Abschnitt .rsrc2 am Dateiende; das Datenverzeichnis zeigt darauf.
   Zusätzlich wird die Versionsinfo (VERSIONINFO) neu geschrieben: Namen aus export_presets.cfg
   (application/product_name, file_description, company_name, copyright), Version = Spielversion (0.6.x).
   Aufruf: python3 tools/set_exe_icon.py <exe> <icon.ico> [spielversion]   (ohne: label aus version.json)"""
import json, os, re, struct, sys
import pefile

RT_ICON, RT_GROUP_ICON = 3, 14

def align(v, a): return (v + a - 1) // a * a

def read_ico(path):
    b = open(path, 'rb').read()
    _, typ, n = struct.unpack_from('<HHH', b, 0)
    assert typ == 1, 'keine .ico'
    out = []
    for i in range(n):
        w, h, cc, r, pl, bpp, size, off = struct.unpack_from('<BBBBHHII', b, 6 + 16 * i)
        out.append((w, h, cc, r, pl, bpp, b[off:off + size]))
    return out

def read_tree(pe):
    """{typ: {name: {lang: (bytes, codepage)}}}; typ/name = int-ID oder str."""
    tree = {}
    for t in pe.DIRECTORY_ENTRY_RESOURCE.entries:
        tk = t.id if t.id is not None else str(t.name)
        for e in t.directory.entries:
            ek = e.id if e.id is not None else str(e.name)
            for l in e.directory.entries:
                s = l.data.struct
                tree.setdefault(tk, {}).setdefault(ek, {})[l.id] = (pe.get_data(s.OffsetToData, s.Size), s.CodePage)
    return tree

def build_tree(tree, rva):
    """Ressourcenbaum (3 Ebenen) als Bytes, ausgelegt für Abschnitts-RVA rva."""
    def keyed(d):   # Namen zuerst (alphabetisch, ohne Groß/Klein), dann IDs aufsteigend
        names = sorted([k for k in d if isinstance(k, str)], key=str.upper)
        ids = sorted([k for k in d if not isinstance(k, str)])
        return names + ids
    dirs = []        # (key-Pfad, Einträge)
    def walk(node, depth):
        idx = len(dirs); dirs.append(None)
        ents = []
        for k in keyed(node):
            if depth < 2: ents.append((k, walk(node[k], depth + 1), False))
            else: ents.append((k, node[k], True))
        dirs[idx] = ents
        return idx
    walk(tree, 0)
    # Größen und Positionen
    dir_off, pos = [], 0
    for ents in dirs: dir_off.append(pos); pos += 16 + 8 * len(ents)
    strings = {}
    for ents in dirs:
        for k, _, _ in ents:
            if isinstance(k, str) and k not in strings: strings[k] = None
    for s in strings: strings[s] = pos; pos += 2 + 2 * len(s)
    pos = align(pos, 4)
    leaves = [(e[1]) for ents in dirs for e in ents if e[2]]
    leaf_off = {}
    for i, lf in enumerate(leaves): leaf_off[id(lf)] = pos; pos += 16
    data_off = {}
    for lf in leaves: pos = align(pos, 8); data_off[id(lf)] = pos; pos += len(lf[0])
    buf = bytearray(align(pos, 8))
    for di, ents in enumerate(dirs):
        o = dir_off[di]
        nn = sum(isinstance(k, str) for k, _, _ in ents)
        struct.pack_into('<IIHHHH', buf, o, 0, 0, 0, 0, nn, len(ents) - nn)
        for j, (k, v, leaf) in enumerate(ents):
            name = (0x80000000 | strings[k]) if isinstance(k, str) else k
            tgt = leaf_off[id(v)] if leaf else (0x80000000 | dir_off[v])
            struct.pack_into('<II', buf, o + 16 + 8 * j, name, tgt)
    for s, o in strings.items():
        struct.pack_into('<H', buf, o, len(s)); buf[o + 2:o + 2 + 2 * len(s)] = s.encode('utf-16-le')
    for lf in leaves:
        data, cp = lf
        struct.pack_into('<IIII', buf, leaf_off[id(lf)], rva + data_off[id(lf)], len(data), cp, 0)
        buf[data_off[id(lf)]:data_off[id(lf)] + len(data)] = data
    return bytes(buf)

RT_VERSION = 16
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

def preset_value(key):
    txt = open(os.path.join(ROOT, 'export_presets.cfg'), encoding='utf-8').read()
    m = re.search(r'^application/' + key + r'="(.*)"$', txt, re.M)
    return m.group(1) if m else ''

def _blk(key, value=b'', children=b'', wtype=1, vlen=None):
    """Ein VERSIONINFO-Block (wLength, wValueLength, wType, szKey, Wert, Kinder; 4-Byte-Ausrichtung)."""
    k = key.encode('utf-16-le') + b'\0\0'
    head = 6 + len(k); pad1 = b'\0' * (align(head, 4) - head)
    body = value
    if children: body += b'\0' * (align(len(body), 4) - len(body)) + children
    total = head + len(pad1) + len(body)
    if vlen is None: vlen = len(value)
    out = struct.pack('<HHH', total, vlen, wtype) + k + pad1 + body
    return out + b'\0' * (align(len(out), 4) - len(out))

def version_info(version, lang):
    nums = [int(x) for x in re.findall(r'\d+', version)][:4]; nums += [0] * (4 - len(nums))
    ms, ls = (nums[0] << 16) | nums[1], (nums[2] << 16) | nums[3]
    fixed = struct.pack('<13I', 0xFEEF04BD, 0x00010000, ms, ls, ms, ls, 0x3F, 0, 0x40004, 1, 0, 0, 0)
    name = preset_value('product_name') or 'Into the Abyss'
    strings = [('CompanyName', preset_value('company_name')),
               ('FileDescription', preset_value('file_description') or name),
               ('FileVersion', version), ('InternalName', 'IntoTheAbyss'),
               ('LegalCopyright', preset_value('copyright')), ('OriginalFilename', 'IntoTheAbyss.exe'),
               ('ProductName', name), ('ProductVersion', version)]
    def sval(v): return v.encode('utf-16-le') + b'\0\0'
    table = b''.join(_blk(k, sval(v), vlen=len(v) + 1) for k, v in strings)
    sfi = _blk('StringFileInfo', children=_blk('%04x04b0' % lang, children=table))
    vfi = _blk('VarFileInfo', children=_blk('Translation', struct.pack('<HH', lang, 0x04B0), wtype=0))
    return _blk('VS_VERSION_INFO', fixed, sfi + vfi, wtype=0)

def main(exe, ico, version=None):
    pe = pefile.PE(exe)
    tree = read_tree(pe)
    old_group = tree.get(RT_GROUP_ICON, {})
    gname = next(iter(old_group), 'GODOT_ICON')
    lang = next(iter(old_group[gname]), 1033) if old_group else 1033
    imgs = read_ico(ico)
    tree[RT_ICON] = {i + 1: {lang: (im[6], 0)} for i, im in enumerate(imgs)}
    grp = struct.pack('<HHH', 0, 1, len(imgs)) + b''.join(
        struct.pack('<BBBBHHIH', w, h, cc, r, pl, bpp, len(data), i + 1) for i, (w, h, cc, r, pl, bpp, data) in enumerate(imgs))
    tree[RT_GROUP_ICON] = {gname: {lang: (grp, 0)}}
    if version is None:
        version = str(json.load(open(os.path.join(ROOT, 'version.json'))).get('label', '0.6'))
    vlang = next(iter(next(iter(tree.get(RT_VERSION, {1: {1033: 0}}).values()))), 1033)
    tree[RT_VERSION] = {1: {vlang: (version_info(version, vlang), 0)}}

    oh, fh = pe.OPTIONAL_HEADER, pe.FILE_HEADER
    last = pe.sections[-1]
    if last.Name.rstrip(b'\0') == b'.rsrc2': sys.exit('exe hat schon .rsrc2 (Skript zweimal gelaufen?)')
    rva = align(last.VirtualAddress + max(last.Misc_VirtualSize, last.SizeOfRawData), oh.SectionAlignment)
    raw = align(last.PointerToRawData + last.SizeOfRawData, oh.FileAlignment)
    blob = build_tree(tree, rva)
    data = bytearray(pe.write())
    if len(data) > raw: sys.exit('Daten hinter dem letzten Abschnitt (Overlay) – nicht unterstützt')
    # neuer Abschnittskopf
    hdr_off = last.get_file_offset() + 40
    if hdr_off + 40 > min(s.PointerToRawData for s in pe.sections if s.PointerToRawData): sys.exit('kein Platz für Abschnittskopf')
    rawsize = align(len(blob), oh.FileAlignment)
    struct.pack_into('<8sIIIIIIHHI', data, hdr_off, b'.rsrc2', len(blob), rva, rawsize, raw, 0, 0, 0, 0, 0x40000040)
    struct.pack_into('<H', data, fh.get_file_offset() + 2, fh.NumberOfSections + 1)
    struct.pack_into('<I', data, oh.get_file_offset() + 56, align(rva + len(blob), oh.SectionAlignment))   # SizeOfImage
    dd = oh.DATA_DIRECTORY[2]
    struct.pack_into('<II', data, dd.get_file_offset(), rva, len(blob))
    data = data[:raw] + b'\0' * (raw - len(data)) + blob + b'\0' * (rawsize - len(blob))
    open(exe, 'wb').write(data)
    pe2 = pefile.PE(exe)                       # Prüfsumme neu
    pe2.OPTIONAL_HEADER.CheckSum = pe2.generate_checksum()
    out = pe2.write(); pe2.close(); open(exe, 'wb').write(out)
    print('Symbol + Versionsinfo gesetzt:', exe, [im[0] or 256 for im in imgs], 'Version', version)

if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2], sys.argv[3] if len(sys.argv) > 3 else None)
