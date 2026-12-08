#!/usr/bin/env python3
"""Szenenbilder der Events 08.12. (Fairy Ring, Sleepless Bell, Glass Storm) aus tools/entwurf_svg/event_*.svg
nach ev2/c30/ev_scene_0812.js (const EV0812_BG). Aufruf: python3 tools/gen_ev0812_scenes.py"""
import json, os, re
D = os.path.dirname(os.path.abspath(__file__))
out = {}
for k, f in [('fairyring', 'event_fairyring.svg'), ('sleeplessbell', 'event_sleeplessbell.svg'), ('glassstorm', 'event_glassstorm.svg')]:
    s = open(os.path.join(D, 'entwurf_svg', f), encoding='utf8').read().strip()
    s = s.replace(' width="1280" height="720"', ' preserveAspectRatio="xMidYMid slice"', 1)
    s = s.replace('id="vig"', f'id="e0812vig_{k}"').replace('url(#vig)', f'url(#e0812vig_{k})')
    assert '</script' not in s
    out[k] = s
js = '/* Szenen 1280x720 der Events 08.12. (generiert von tools/gen_ev0812_scenes.py, Quelle tools/entwurf_svg/event_*.svg) */\nconst EV0812_BG = ' + json.dumps(out, ensure_ascii=False) + ';\n'
open(os.path.join(D, '..', 'ev2', 'c30', 'ev_scene_0812.js'), 'w', encoding='utf8').write(js)
print('ok', {k: len(v) for k, v in out.items()})
