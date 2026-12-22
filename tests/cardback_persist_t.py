#!/usr/bin/env python3
"""19.12.: Jeder Kartenruecken in CARD_BACKS behaelt die Auswahl ueber einen Neustart (Seite neu laden, gleiche localStorage).
Freischaltung wie im Spiel ueber den Achievement-Speicher (achLoad().cb[id]), nicht ueber den Test-Schalter abyssCbAll.
Aufruf: GAME=/tmp/x/g.html python3 tests/cardback_persist_t.py [ausgabe.json] [shot_id shot.png]"""
import json, os, sys, tempfile
from playwright.sync_api import sync_playwright

GAME = os.environ.get('GAME', '/home/claude/src/game.html')
OUT = sys.argv[1] if len(sys.argv) > 1 else '/tmp/cb/result.json'
SHOT = sys.argv[2:4] if len(sys.argv) > 3 else None
URL = 'file://' + os.path.abspath(GAME)

STATE = """() => { const w = document.querySelector('#mm2Badge .mm2-back');
  return {cur: cardBackId, ls: localStorage.getItem('abyssCardBack'), owned: cbOwned(cardBackId),
          badge: w ? (w.querySelector('.cback') || {dataset:{}}).dataset.back || null : null}; }"""

def wait_ready(p):
    p.wait_for_load_state('load'); p.wait_for_function("typeof cardBackId !== 'undefined' && typeof cbOwned === 'function'")
    p.wait_for_timeout(600)

with sync_playwright() as pw:
    ctx = pw.chromium.launch_persistent_context(tempfile.mkdtemp(prefix='cbp'), headless=True, viewport={'width': 1280, 'height': 800})
    p = ctx.pages[0] if ctx.pages else ctx.new_page()
    p.goto(URL); wait_ready(p)
    ids = p.evaluate("Object.keys(CARD_BACKS)")
    names = p.evaluate("Object.fromEntries(Object.keys(CARD_BACKS).map(k => [k, CARD_BACKS[k].name]))")
    # alle Ruecken freischalten wie im Spiel (Speicher der Achievement-Belohnungen)
    p.evaluate("() => { localStorage.removeItem('abyssCbAll'); const s = achLoad(); s.cb = s.cb || {}; { const m = metaLoad(); m.xp = metaXpForLevel(60); m.lvl = 60; metaFlush(); } Object.keys(CARD_BACKS).forEach(k => { if(k !== 'abyss') s.cb[k] = Date.now(); }); achFlush(); }")
    rows = []
    for cid in ids:
        ok_set = p.evaluate("id => setCardBack(id)", cid)
        p.wait_for_timeout(100)
        p.reload(); wait_ready(p)
        st = p.evaluate(STATE)
        rows.append({'id': cid, 'name': names[cid], 'set': ok_set, **st,
                     'pass': st['cur'] == cid and st['ls'] == cid and (st['badge'] in (None, cid))})
        if SHOT and SHOT[0] == cid:
            pass
    if SHOT:
        p.evaluate("id => setCardBack(id)", SHOT[0]); p.wait_for_timeout(100); p.reload(); wait_ready(p)
        try: p.evaluate("() => { try { mm2BadgeBack(); } catch(e){} }")
        except Exception: pass
        p.wait_for_timeout(300)
        st = p.evaluate(STATE); print('shot state', st)
        # Kartenruecken-Reiter im Achievement-Fenster oeffnen, damit "Equipped" sichtbar ist
        try:
            p.evaluate("() => { achOpen(); }"); p.wait_for_timeout(400)
            p.evaluate("() => { const t = [...document.querySelectorAll('button, .ach-tab, [data-tab]')].find(b => /card backs/i.test(b.textContent)); if(t) t.click(); }")
            p.wait_for_timeout(600)
            p.evaluate("() => { const t = [...document.querySelectorAll('.cbu-tile')].find(e => e.textContent.includes(CARD_BACKS[cardBackId].name)); if(t) t.scrollIntoView({block:'center'}); }")
            p.wait_for_timeout(400)
        except Exception as e: print('ui', e)
        p.screenshot(path=SHOT[1])
    ctx.close()

os.makedirs(os.path.dirname(OUT) or '.', exist_ok=True)
json.dump(rows, open(OUT, 'w'), indent=1)
bad = [r for r in rows if not r['pass']]
print(f"{len(rows) - len(bad)}/{len(rows)} ok", 'FAIL: ' + ', '.join(r['id'] for r in bad) if bad else '')
sys.exit(1 if bad else 0)
