import sys
p=sys.argv[1]; s=open(p,encoding='utf-8').read()
old_scale='<g><animateTransform attributeName="transform" type="scale" values="1 1;1 1;0.06 1;-0.85 1;-0.85 1;0.06 1;1 1;1 1"'
new_scale='<g transform="translate(0 22)"><g><animateTransform attributeName="transform" type="scale" values="1 1;1 1;1 0.06;1 -0.85;1 -0.85;1 0.06;1 1;1 1"'
old_skew='<g><animateTransform attributeName="transform" type="skewY" values="0;0;-16;7;7;-16;0;0" keyTimes="0;0.28;0.33;0.38;0.8;0.85;0.9;1" dur="5s" repeatCount="indefinite"/>'
new_skew='<g><animateTransform attributeName="transform" type="skewX" values="0;0;-16;7;7;-16;0;0" keyTimes="0;0.28;0.33;0.38;0.8;0.85;0.9;1" dur="5s" repeatCount="indefinite"/><g transform="translate(0 -22)">'
old_end='<rect x="6" y="12" width="9" height="5" fill="#2a1408" opacity=".6"/></g>\n</g></g></g>'
new_end='<rect x="6" y="12" width="9" height="5" fill="#2a1408" opacity=".6"/></g>\n</g></g></g></g></g>'
for a,b in [(old_scale,new_scale),(old_skew,new_skew),(old_end,new_end)]:
    assert s.count(a)==1,(s.count(a),a[:60]); s=s.replace(a,b)
open(p,'w',encoding='utf-8').write(s); print('ok')
