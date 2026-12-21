#!/usr/bin/env python3
"""Musik v3 – Hörproben/Messungen für das Biom "night" (gleiche Befehle wie render.py, lädt preview_night.html:
engine.js + instruments.js + instruments_night.js + songs/night.js).
  python3 tools/music3/render_night.py song night_explore | all | stems N | cpu N | switch A B T | old N"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import render
def open_preview(p):
    b = render.browser(p); pg = b.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:400]))
    pg.on('console', lambda m: errs.append('console: ' + m.text[:300]) if m.type in ('warning', 'error') else None)
    pg.goto('file://' + os.path.join(render.HERE, 'preview_night.html')); pg.wait_for_timeout(300)
    return b, pg, errs
render.open_preview = open_preview
if __name__ == '__main__':
    render.main()
