#!/usr/bin/env python3
"""Baut das Artefakt "Talentbaum" komplett aus den Spieldaten (META_TREE, META_CLASS_TXT, META_LABELS). usage: python3 tools/talentbaum_artefakt/bau.py <spiel.html> <ziel.html>"""
import asyncio, json, os, sys, time
from playwright.async_api import async_playwright
JS = r"""()=>{const G=skinGroups().flatMap(g=>g.specs.map(s=>[s.name,g.name])),cls=Object.keys(META_CLASS_TXT).map(n=>[n,(G.find(x=>x[0]===n)||[n,'Other'])[1],META_CLASS_TXT[n]]);
 return {max:META_MAX_PTS,areas:['Vitality','Strength','Artifice','Support'],labels:META_LABELS.map(([t,x,y,c])=>[t.toUpperCase(),x,y,c]),edges:META_EDGES,classes:cls.sort((a,b)=>a[1].localeCompare(b[1])),
 nodes:META_ORDER.map(id=>{const n=META_TREE[id],kl={start:'start',s:'s',n:'n',j:'j',c:'c',k:'k'}[n.kind];if(!kl)throw Error('unbekannte Knotenart '+n.kind);return {id,x:n.x,y:n.y,k:kl,c:n.cost,n:n.name,d:n.desc,col:n.col,up:kl==='s'&&n.adj.some(m=>META_TREE[m].kind!=='s'&&Math.abs(META_TREE[m].y-n.y)<60&&Math.abs(META_TREE[m].x-n.x)<130),a:n.area,area:n.cls}})}}"""
async def main():
  async with async_playwright() as p:
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--mute-audio', '--host-resolver-rules=MAP * ~NOTFOUND']); pg = await b.new_page(); await pg.goto('file://' + os.path.abspath(sys.argv[1])); await pg.wait_for_timeout(3000); D = await pg.evaluate(JS)
    assert len(D['classes']) >= 24 and all(len(c[2]) == 4 for c in D['classes']) and all(n['d'] or n['k'] in ('c', 'start') for n in D['nodes']), 'Daten unvollstaendig'
    t = open(os.path.dirname(os.path.abspath(__file__)) + '/vorlage.html', encoding='utf8').read().replace('/*DATEN*/', json.dumps(D, ensure_ascii=False).replace('<', '\\u003c')).replace('/*STAND*/', time.strftime('%d.%m.%Y')).replace('/*PUNKTE*/', str(sum(n['c'] for n in D['nodes'])))
    open(sys.argv[2], 'w', encoding='utf8').write(t); er = []; pg = await b.new_page(viewport={'width': 1400, 'height': 1000}); pg.on('pageerror', lambda e: er.append(str(e))); await pg.goto('file://' + os.path.abspath(sys.argv[2])); await pg.wait_for_timeout(800)
    for n in D['nodes']: await pg.evaluate("i=>document.getElementById('n-'+i).focus()", n['id'])
    await pg.evaluate("i=>document.getElementById('n-'+i).dispatchEvent(new MouseEvent('click',{bubbles:true}))", 'V1'); await pg.screenshot(path=os.path.join(os.path.dirname(os.path.abspath(sys.argv[2])), 'vorschau.png')); assert not er, er; await b.close()
  print('talentbaum ok', len(D['nodes']), 'Knoten', len(D['classes']), 'Klassen')
asyncio.run(main())
