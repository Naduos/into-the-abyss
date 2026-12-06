#!/usr/bin/env python3
"""Erzeugt ev2/c30/sf_gold_art.js aus tools/sf_gold_arts.py (Street Fighter at Night, Gold-Spielweise)."""
import sys, json, os
sys.path.insert(0, os.path.dirname(__file__))
from sf_gold_arts import ARTS, ICONS
MAP = {'sg_shakedown':'sfg_shakedown','sg_grease':'sfg_grease','sg_velvet':'sfg_velvet','sg_tip':'sfg_tip','sg_collection':'sfg_collection','sg_hush':'sfg_hush','sg_paidref':'sfg_paidref','sg_hired':'sfg_hired','sg_onthetake':'sfg_take','sg_price':'sfg_price','sg_makeitrain':'sfg_rain','sg_payroll':'sfg_payroll','sg_kingpin':'sfg_kingpin','sg_takeover':'sfg_takeover'}
arts = {MAP[k]: ARTS[k] for k in MAP}
icons = {'sfBribedIcon': ICONS['sgBribedIcon'], 'sfProtIcon': ICONS['sgProtIcon']}
icons = {k: v.replace('width="22" height="22"', 'width="18" height="18"') for k, v in icons.items()}
out = '/* === Street Fighter at Night, Gold-Spielweise: Kartenbilder + Statussymbole (generiert aus tools/sf_gold_arts.py via tools/sf_gold_art_gen.py) === */\n'
out += 'const SFG_ARTS = ' + json.dumps(arts, indent=1) + ';\nconst SFG_ICONS = ' + json.dumps(icons, indent=1) + ';\n'
open(os.path.join(os.path.dirname(__file__), '..', 'ev2', 'c30', 'sf_gold_art.js'), 'w').write(out)
print('ok', len(out))
