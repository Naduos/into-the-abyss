"""Erzeugt ev2/c30/chain_art.js (Begriffssymbole, Passiv-Icon, Soul-Mend-Bild, Gift-Bilder, Gem-Bilder) aus /tmp/chainweaver/*.json (Grafiker, art.done)."""
import json, re
D = '/tmp/chainweaver/'
kw = {x['term']: x['svg'] for x in json.load(open(D + 'keywords.json'))}
kern = {e['key']: e for e in json.load(open(D + 'kern.json'))}
gifts = {x['key']: x['art'] for x in json.load(open(D + 'gifts.json'))}
gems = json.load(open(D + 'gem_art.json')); gems.pop('_info', None)
inner = lambda s: re.sub(r"^<svg[^>]*>|</svg>$", '', s)
out = {'kw': kw, 'passive': kern['cw_passive_soulnetwork']['art'], 'mend': inner(kern['cw_soulmend']['art']),
       'gifts': {k: inner(v) for k, v in gifts.items()}, 'gems': gems}
open('/home/claude/dev/ev2/c30/chain_art.js', 'w').write('/* GENERIERT von tools/cw_art_gen.py aus /tmp/chainweaver (Grafiker). Nicht von Hand aendern. */\nconst CW_ART = ' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\nwindow.CW_KWTXT = ' + json.dumps({x['term']: x['tooltip'] for x in json.load(open(D + 'keywords.json'))}, ensure_ascii=False) + ';\n')
print('ok', len(json.dumps(out)))
