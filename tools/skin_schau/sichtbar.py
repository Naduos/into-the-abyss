#!/usr/bin/env python3
"""Sucht Teile, deren Sichtbarkeit (op) nur in manchen Bildern gesetzt ist: das Teil bleibt danach aus- oder eingeblendet haengen (02.01.: Augen der Soulforger-Skins nach dem ersten Blinzeln weg).
Prueft Ruhe und alle Clips aller Figuren. python3 tools/skin_schau/sichtbar.py game.html [regex]"""
import asyncio, sys
from playwright.async_api import async_playwright
JS = """re => { const o = {}, F = HR6.FIG, L = typeof SKIN_LIST === 'undefined' ? [] : SKIN_LIST.map(s => s.key); for(const k of L) F[k + (k.startsWith('acolyte') ? '_0' : k.startsWith('druid') ? '_b' : '')];
 for(const k in F){ const f = F[k]; if(!f.solve || !f.breath || !new RegExp(re).test(k)) continue; const C = {'':{D:f.T, tr:{}}, ...f.clips};
  for(const n in C){ const c = C[n]; if(!c || !(c.D > 0) || !c.tr && !c.fn) continue; let fr; try { fr = HR6.frames(f, c, 0, 24, n === ''); } catch(e){ continue; }
   const A = {}; fr.forEach(T => { for(const p in T) if(T[p]) (A[p] = A[p] || []).push(T[p].op); });
   for(const p in A){ const d = A[p], N = d.length; if(d.every(x => x == null) || d.every(x => x != null)) continue; const m = new RegExp(`<g data-hp="${p}"([^>]*)>`).exec(HR_ART[k] || ''); if(!m) continue; const q = / opacity="([^"]*)"/.exec(m[1]), u = q ? +q[1] : 1;
    let bad = null; for(let i = 0; i < N; i++) if(d[i] == null){ let j = i; while(j < N && d[j] == null) j++; for(const x of [i ? d[i - 1] : n ? null : d[N - 1], j < N ? d[j] : n ? null : d[0]]) if(x != null && Math.abs(x - u) > .15 && !bad) bad = `${n || 'Ruhe'} ab Bild ${i} bis ${j} von ${N}: soll ${u}, daneben ${Math.round(x * 100) / 100}`; i = j; }   // ohne Angabe gilt der Grundwert, gezeichnet wird aber ein Uebergang vom Nachbarbild
    if(bad) (o[k + ' ' + p] = o[k + ' ' + p] || []).push(bad); } } }
 return o; }"""
async def main():
  async with async_playwright() as p:
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--host-resolver-rules=MAP * ~NOTFOUND']); pg = await b.new_page(); await pg.goto('file://' + sys.argv[1]); await pg.wait_for_timeout(2500)
    r = await pg.evaluate(JS, sys.argv[2] if len(sys.argv) > 2 else '.'); print('sichtbar', 'ok' if not r else f'{len(r)} Teile'); [print('  ', k, '|', ', '.join(v[:6]), '...' if len(v) > 6 else '') for k, v in r.items()]; await b.close()
asyncio.run(main())
