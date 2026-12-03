import re,json
src=open('/home/claude/dev/ev2/c30/archer_cards.js').read()
ks=re.findall(r"^\s*((?:de|ar)_[a-z0-9]+):\{name", src, re.M)
print(len(ks)); json.dump(ks, open('/tmp/dt/keys.json','w'))
