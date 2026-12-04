# Vergleich Boss-Sim vorher/nachher: python3 tools/bosscmp.py base new1 [dir=/tmp/bss]
import json, sys, os
A, B = sys.argv[1], sys.argv[2]; D = sys.argv[3] if len(sys.argv) > 3 else '/tmp/bss'
def load(t, b, n):
    f = f'{D}/{t}.{b}.{n}.json'
    if not os.path.exists(f): return None
    r = [x for x in json.load(open(f)) if not x.get('timeout') and not x.get('stuck')]
    if not r: return None
    k = len(r); w = sum(1 for x in r if x['win'])
    return dict(n=k, win=100 * w / k, rounds=sum(x['round'] for x in r) / k, lost=100 * sum(x['lost'] / x['hp0'] for x in r) / k)
print('boss      heroes | win% (n) vorher -> nachher | rounds | lost HP % of team HP | delta lost')
for b in ['morrgan', 'malgrath', 'vaelor', 'khepri']:
    for n in (1, 4):
        a, c = load(A, b, n), load(B, b, n)
        if not a or not c: print(f'{b:9} {n}: fehlt ({bool(a)}/{bool(c)})'); continue
        print(f"{b:9} {n}: win {a['win']:.0f}% ({a['n']}) -> {c['win']:.0f}% ({c['n']}) | rounds {a['rounds']:.1f} -> {c['rounds']:.1f} | lost {a['lost']:.0f}% -> {c['lost']:.0f}% | d {c['lost'] - a['lost']:+.0f}pp")
