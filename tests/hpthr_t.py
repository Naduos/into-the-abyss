#!/usr/bin/env python3
"""02.01.: HP-Schwelle beim Drueberfahren sitzt an der richtigen Leiste: Execute/Ziel -> Gegner, Duellgegner -> nur er, 'the hero' -> Helden, sonst der eigene Held. usage: GAME=/tmp/x/g.html python3 tests/hpthr_t.py"""
import os
from playwright.sync_api import sync_playwright
bad=[]
with sync_playwright() as p:
    b=p.chromium.launch(args=['--host-resolver-rules=MAP * ~NOTFOUND']); g=b.new_page(); g.goto('file://'+os.environ['GAME']); g.wait_for_timeout(2000)
    R=g.evaluate("()=>{const o={};for(const k in CARDS)for(const up of [0,1]){const L=c3HpThresholds({...newCard(k),upgraded:!!up});if(L.length)o[k+(up?'+':'')]=[L.map(x=>x.who),!!(CARDS[k].ax&&CARDS[k].ax.c3==='cull')]}return o}")
    for k,(w,ex) in R.items():
        soll={'c3_thumbs':'duel','cw_mendthefray':'heroes'}.get(k.rstrip('+')) or ('enemies' if ex else None)
        if soll and set(w)!={soll}: bad.append((k,w,soll))
    for k in ('ex_headsman','ex_mercystroke','ex_reaperchain','c3_thumbs','cw_mendthefray'):
        if k not in R: bad.append((k,'fehlt'))
    print(len(R),'Karten mit Schwelle'); b.close()
print('hpthr',bad or 'OK'); raise SystemExit(bool(bad))
