#!/usr/bin/env python3
"""Diagramm vorher/nachher je Subklasse aus /tmp/bs/an3.json. usage: meta_chart3.py out.png"""
import json,sys
from playwright.sync_api import sync_playwright
rows=sorted(json.load(open('/tmp/bs/an3.json')),key=lambda r:-(r['bn']+r['fn']))
def panel(title,ko,kn,col_o='#6a6580',col_n='#5a8ae8'):
    s=f'<div><div style="font:bold 14px sans-serif;margin-bottom:6px">{title}</div>'
    for r in rows:
        s+=f'<div style="display:flex;align-items:center;font:12px sans-serif;height:30px"><div style="width:100px">{r["spec"]}</div><div><div style="height:11px;width:{r[ko]*14:.0f}px;background:{col_o}"></div><div style="height:11px;width:{r[kn]*14:.0f}px;background:{col_n}"></div></div><div style="margin-left:6px;color:#bbb">{r[ko]:.1f} / {r[kn]:.1f}</div></div>'
    return s+'</div>'
html='<body style="background:#14101e;color:#eee;margin:16px"><div style="font:bold 16px sans-serif;margin-bottom:4px">Ø Raum je Subklasse (Deckel 20, 24 gemeinsame Teams): grau = vorher, farbig = jetzt (21.12. abends)</div><div style="font:11px sans-serif;color:#aaa;margin-bottom:10px">Pro Subklasse nur 3 bis 6 Teams, Spanne durch Partner und Zufall ±2 Räume</div><div style="display:flex;gap:50px">'+panel('Ohne Baum','bo','bn')+panel('Voller Baum','fo','fn',col_n='#4fc46a')+'</div></body>'
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':900,'height':900}); pg.set_content(html); pg.screenshot(path=sys.argv[1],full_page=True); b.close()
