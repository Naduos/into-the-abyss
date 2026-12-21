#!/usr/bin/env python3
"""Diagramm aus /tmp/ms/results.json + nodes.json -> PNG (Playwright, kein matplotlib noetig). usage: meta_chart.py out.png"""
import json,sys
from playwright.sync_api import sync_playwright
res=json.load(open('/tmp/ms/results.json')); nodes=json.load(open('/tmp/ms/nodes.json'))
cfg=res['cfg']; rows=sorted(res['rows'],key=lambda r:-r[3][0])
def bars(title,items,unit,w=640,color='#5a8ae8',neg='#e0503a'):
    mx=max(abs(v) for _,v,_ in items) or 1; h=22*len(items)+40
    s=f'<svg width="{w}" height="{h}" font-family="sans-serif" font-size="12"><text x="0" y="16" font-size="14" font-weight="bold" fill="#eee">{title}</text>'
    for i,(n,v,e) in enumerate(items):
        y=34+i*22; L=150*abs(v)/mx; x0=150+ (w-210)/2 if False else 160
        s+=f'<text x="0" y="{y+12}" fill="#ccc">{n}</text><rect x="{x0}" y="{y}" width="{max(1,L*2 if v>=0 else L*2):.0f}" height="16" fill="{color if v>=0 else neg}"/><text x="{x0+L*2+6:.0f}" y="{y+12}" fill="#ddd">{v:+.2f}{unit}{(" ±%.2f" % e) if e else ""}</text>'
    return s+'</svg>'
c=[('Base',cfg['base']['room'],0)]
c1=[(k,cfg[k]['d'],cfg[k]['dse']) for k in ['mid12','full25','general25','class'] if k in cfg]
c1=[({'mid12':'12 Punkte','full25':'25 Punkte (voll)','general25':'nur allgemein','class':'nur Klassenknoten'}[k],v,e) for k,v,e in c1]
sp=[(r[0],r[3][0],r[3][1] if r[3][1]==r[3][1] else 0) for r in rows if r[3][2]>=3][:24]
nd=[(f"{n} (n={k})",-st,0) for dm,n,k,ds,bm,st,fl in sorted(nodes,key=lambda x:x[5])]
rk=json.load(open('/tmp/ms/rank20.json')); rk=sorted(rk,key=lambda r:-r[4]); rb=[(r[0],r[4],0) for r in rk]; rf=sorted([(r[0],r[5],0) for r in rk],key=lambda x:-x[1])
html=f'<body style="background:#14101e;color:#eee;margin:16px;display:flex;gap:30px">'+f'<div>{bars("Baum-Effekt: Δ Ø Raum (Deckel 11), gepaart",c1,"")}<br>{bars("Δ Ø Raum je Subklasse, voller Baum (n Teams >= 3)",sp,"",color="#4fc46a")}</div><div>{bars("Einzelknoten: weniger Schaden je Raum, positiv = besser (Proxy, n=2-3)",nd,"",color="#e8b83a")}<br>{bars("Ranking Deckel 20, ohne Baum (Ridge, partnerbereinigt, Ø Raum)",rb,"",color="#b08ae8")}<br>{bars("Ranking Deckel 20, voller Baum (Ridge)",rf,"",color="#3fc9c0")}</div></body>'
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':1250,'height':1500}); pg.set_content(html); pg.screenshot(path=sys.argv[1],full_page=True); b.close()
