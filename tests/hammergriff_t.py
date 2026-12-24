#!/usr/bin/env python3
"""Griffpruefung (Regel 1f): liegt der Hammerstiel des Soulforgers quer in der Faust? Winkel an der Hand zwischen Stiel (zum Hammerkopf) und Unterarm (zum Ellbogen), 90 = quer, 180 waere eine Linie.
  hammergriff_t.py [--v] [--only text]
Erlaubt 70 bis 130 Grad, ueber 110 hoechstens 170 ms am Stueck (nur im Treffer). Gemessen in 1/60 s an den gezeichneten Teilen: Ruhe, Ruhe-Momente, Tod bis zum Loslassen, Angriffe, Kartenhaltungen und alle Uebergaenge
(Aufbau und Clipsammlung aus gelenk_t.py). Dazu: LOSE = Stiel sitzt nicht in der Hand (> 1.5 Einheiten), SPRUNG = Hammer springt (> 75 Grad je Bild). ELLB-L = Ellbogen des Hammerarms liegt oberhalb der Linie Schulter-Hand und ist mehr als 15 Grad gebeugt (Regel 1h: Beugeseite wechselt nie; gilt auch nach dem Loslassen).
ELLB-R = anderer Arm: Oberarm ueber 63 Grad gehoben und der Unterarm haengt herunter, oder die Zangenhand greift nach vorn mit dem Ellbogen oben. Rueckgabe 1 bei Meldungen."""
import asyncio, os, re, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import gelenk_t as G
from playwright.async_api import async_playwright
LO, MID, HI = 70, 110, 130
SAB = """(T, i, N, H, J, name, t) => { const W = window.HG = window.HG || {n:0, bad:{}, run:0, rg:{}}, f = T.foreL, h = T.handL, m = T.ham; if(!f || !m || !h) return; if(i === 0) W.run = 0;      
  const D = 180 / Math.PI, w = x => ((x + 540) % 360 + 360) % 360 - 180, at = (p, q) => Math.atan2(q[1] - p[1], q[0] - p[0]) * D, arm = (A, F, H) => { const u = at(A.P, F.P), v = at(F.P, H.P); return {u, v, b:w(v - u)}; }, tor = T.torso ? T.torso.a || 0 : 0, lk = (k, x) => { const b = W.bad[k + '|' + name] = W.bad[k + '|' + name] || {k, name, t, w:x, n:0}; b.n++; if(Math.abs(x) > Math.abs(b.w)){ b.w = x; b.t = t; } };
  { const l = arm(T.armL, f, h); W.lb = Math.max(W.lb || -999, l.b); if(l.b > 15) lk('ELLB-L', l.b); if(T.armR && T.foreR && T.handR){ const r = arm(T.armR, T.foreR, T.handR), up = w(r.u - 90 - tor); if(Math.abs(r.b) > 15 && Math.abs(up) > 63 && r.v > 40 && r.v < 140) lk('ELLB-R', up); if(T.handR.P[0] > T.armR.P[0] + 12 && r.b > 15 && r.b < 165) lk('ELLB-R', r.b); } }
  if(m.free) return; const a = w(Math.atan2(f.P[1] - h.P[1], f.P[0] - h.P[0]) * D - (m.a - 90)), q = a < 0 ? -a : 360 - a, v = Math.min(q, 360); W.n++;      // Unterarm liegt vom Stiel aus gegen den Uhrzeigersinn; andere Seite zaehlt als ueber 180
  const r = W.rg[name] = W.rg[name] || [999, 0, 0, 0]; if(v < r[0]) { r[0] = v; r[2] = t; } if(v > r[1]){ r[1] = v; r[3] = t; } if(Math.abs(i ? w(m.a - W.pa) : 0) > (W.sp || 0)){ W.sp = Math.abs(w(m.a - W.pa)); W.spn = name + ' ' + Math.round(t); } W.pd = i ? Math.abs(w(m.a - W.pa)) : 0; W.pa = m.a;
  const hit = (k, x) => { const b = W.bad[k + '|' + name] = W.bad[k + '|' + name] || {k, name, t, w:x, n:0}; b.n++; if(Math.abs(x - 90) > Math.abs(b.w - 90)){ b.w = x; b.t = t; } };
  W.run = v > @MID ? W.run + 1 : 0; if(v < @LO || v > @HI) hit('WINKEL', v); else if(W.run > 10) hit('LANGE', v); if(Math.hypot(m.P[0] - h.P[0], m.P[1] - h.P[1]) > 1.5) hit('LOSE', v); if(W.pd > 75) hit('SPRUNG', W.pd); }""".replace("@MID", str(MID)).replace("@LO", str(LO - .5)).replace("@HI", str(HI))
async def main():
    v = '--v' in sys.argv; only = sys.argv[sys.argv.index('--only') + 1] if '--only' in sys.argv else None; t0 = time.time(); s = 'soulforger'
    js = G.JS.replace('sab(T, i, N, H, J)', 'sab(T, i, N, H, J, name, tm(i))').replace('if(!sab){ const st', '{ const st'); assert js.count('name, tm(i))') == 1 and '{ const st = names' in js
    if os.environ.get('GAME'):
        ab = G.abgleich(os.environ['GAME'])
        if ab: sys.exit('ABBRUCH: GAME und Module sind nicht derselbe Stand: ' + ', '.join(ab) + '. Baum mit BAUM=<ordner mit ev2/> angeben')
    async with async_playwright() as p:
        b, g, errs = await G.load(p); arg = dict(spec=s, J=G.jof(s), side={**G.SIDE['*'], **G.SIDE.get(s, {})}, only=only, hand=None, bone=None, sab=SAB, hng=getattr(G, 'HAENGT', None), wch=getattr(G, 'WECHSEL', None), tame=True); r = await g.evaluate(js, arg); h = await g.evaluate('()=>window.HG'); await b.close()
    for k, e in errs.items():
        if s in k or 'core' in k or 'soulbinder' in k: print('LADEFEHLER', k, e)
    bad = list(h['bad'].values()); cl = [x for x in bad if not re.match('abbruch|wechsel', x['name'])]; tr = [x for x in bad if x not in cl]
    for x in sorted(cl, key=lambda x: x['name']): print(f"  {x['k']:6} {x['name']} bei {x['t']:.0f} ms: {x['w']:.0f} Grad, {x['n']} Bilder")
    grp = {}
    for x in tr: grp.setdefault((x['k'], x['name'].split(' -> ')[0]), []).append(x)
    for q in sorted(grp.values(), key=lambda q: -len(q))[:None if v else 10]: x = max(q, key=lambda x: abs(x['w'] - 90)); print(f"  {x['k']:6} {x['name']} (und {len(q) - 1} weitere) bei {x['t']:.0f} ms: {x['w']:.0f} Grad")
    if v:
        for k, q in h['rg'].items():
            if not re.match('abbruch|wechsel', k): print(f'   {k:44} {q[0]:4.0f} .. {q[1]:4.0f}  (bei {q[2]:.0f} / {q[3]:.0f} ms)')
    print(f"soulforger: Griff {len(cl)} Meldungen in Clips, {len(tr)} in Uebergaengen; {r['clips']} Clips, {h['n']} Messungen; schnellste Hammerdrehung je 1/60 s {h['sp']:.0f} Grad ({h['spn']})"); print(f"hammergriff {'FEHLER' if bad or not h['n'] else 'ok'}, {time.time() - t0:.0f} s"); return bool(bad or not h['n'])
if __name__ == '__main__': sys.exit(asyncio.run(main()))
