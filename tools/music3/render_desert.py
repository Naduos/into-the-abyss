#!/usr/bin/env python3
"""Wie render.py, lädt aber preview_desert.html (engine + instruments + instruments_desert + songs/desert).
   python3 tools/music3/render_desert.py song desert_explore | stems NAME | cpu NAME | switch A B T | all"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import render as R
def open_preview(p):
    b = R.browser(p); pg = b.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:400]))
    pg.on('console', lambda m: errs.append('console: ' + m.text[:300]) if m.type in ('warning', 'error') else None)
    pg.goto('file://' + os.path.join(R.HERE, 'preview_desert.html')); pg.wait_for_timeout(300)
    return b, pg, errs
R.open_preview = open_preview
if __name__ == '__main__':
    R.main()
