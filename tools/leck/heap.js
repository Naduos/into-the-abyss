// Wertet ein Heap-Abbild aus: abgehaengte DOM-Teile nach Halter gruppiert. node --max-old-space-size=8000 tools/leck/heap.js x.heapsnapshot [zeilen=25]
const fs = require('fs'), raw = fs.readFileSync(process.argv[2]), TOP = +process.argv[3] || 25;
const cut = k => { const a = raw.indexOf('"' + k + '":['), s = a + k.length + 4, e = raw.indexOf(']', s); return [s, e]; };
const nums = k => { const [s, e] = cut(k), o = []; let v = 0, d = 0, neg = 0; for(let i = s; i < e; i++){ const c = raw[i]; if(c >= 48 && c < 58){ v = v * 10 + c - 48; d = 1; } else if(c === 45) neg = 1; else if(d){ o.push(neg ? -v : v); v = d = neg = 0; } } if(d) o.push(v); return o; };
const ms = raw.indexOf('"meta":') + 7; let dep = 0, me = ms; for(;; me++){ if(raw[me] === 123) dep++; if(raw[me] === 125 && !--dep) break; }
const M = JSON.parse(raw.slice(ms, me + 1)), nf = M.node_fields, ef = M.edge_fields, NT = M.node_types[0], ET = M.edge_types[0];
const N = nums('nodes'), E = nums('edges'), S = JSON.parse(raw.slice(raw.lastIndexOf('"strings":') + 10, raw.lastIndexOf('}')));
const w = nf.length, x = ef.length, I = k => nf.indexOf(k), n = N.length / w, iN = I('name'), iT = I('type'), iE = I('edge_count'), iD = I('detachedness'), iS = I('self_size');
const name = i => S[N[i * w + iN]], EL = /^(?:<[a-z!#]|(?:SVG|HTML)\w*Element|Text$|#text|DocumentFragment|ShadowRoot|Detached |Comment)/, live = new Uint8Array(n), isE = new Uint8Array(n);
const istE = i => isE[i] || (isE[i] = EL.test(name(i)) ? 1 : 2);
// Lebender Baum: vom Dokument aus nur ueber Elemente; alle anderen Elemente sind abgehaengt (auch ohne JS-Huelle)
const det = i => istE(i) === 1 && !live[i];
// Breitensuche von der Wurzel ueber starke Kanten; Elternkante merken
const first = new Int32Array(n + 1); for(let i = 0; i < n; i++) first[i + 1] = first[i] + N[i * w + iE];
{ const q = []; for(let i = 0; i < n; i++) if(/^HTMLDocument/.test(name(i))) q.push(i); while(q.length){ const i = q.pop(); for(let e = first[i]; e < first[i + 1]; e++){ const t = E[e * x], to = E[e * x + 2] / w; if(ET[t] === 'weak' || live[to] || istE(to) !== 1 || N[to * w + iD] === 2) continue; live[to] = 1; q.push(to); } } }
const par = new Int32Array(n).fill(-1), pe = new Int32Array(n).fill(-1), Q = new Int32Array(n); let a = 0, b = 1; par[0] = 0;
// abgehaengte Knoten zuletzt besuchen, damit der Weg zum Halter ausserhalb fuehrt
const late = []; const step = i => { if(name(i) === 'blink::SVGDocumentExtensions') return;   /* haelt nur schwach */
  for(let e = first[i]; e < first[i + 1]; e++){ const t = E[e * x] , to = E[e * x + 2] / w; if(ET[t] === 'weak' || par[to] >= 0) continue; const nm = ET[t] === 'element' || ET[t] === 'hidden' ? '' : S[E[e * x + 1]]; if(/part of key .* in WeakMap/.test(nm)) continue; par[to] = i; pe[to] = e; if(det(to)) late.push(to); else Q[b++] = to; } };
for(;;){ while(a < b) step(Q[a++]); if(!late.length) break; const l = late.splice(0); for(const i of l) step(i); }
const en = e => { const t = ET[E[e * x]], k = E[e * x + 1]; return t === 'element' || t === 'hidden' ? '[]' : S[k]; };
const top = new Int32Array(n).fill(-1); const G = new Map(); let D = 0, el = 0;
const wur = i => { const st = []; let j = i; while(top[j] < 0){ st.push(j); let p = par[j], q = p; while(q > 0 && !det(q)) q = par[q]; if(q <= 0){ top[j] = j; break; } j = q; } for(const k of st) top[k] = top[j]; return top[i]; };
for(let i = 0; i < n; i++){ if(par[i] < 0 || !det(i)) continue; D++; const r = wur(i); let g = G.get(r); if(!g) G.set(r, g = {c:0, b:0}); g.c++; g.b += N[i * w + iS]; }
const weg = r => { const o = []; let j = r; while(j > 0 && o.length < 9){ o.push(`${en(pe[j])} < ${name(par[j]).slice(0, 70)}`); j = par[j]; } return o; };
const H = new Map(); for(const [r, g] of G){ const W = weg(r), k = W.slice(0, 7).join(' | ').replace(/\d{3,}/g, '#'); let h = H.get(k); if(!h) H.set(k, h = {w:0, c:0, r, nm:new Map()}); h.w++; h.c += g.c; const q = name(r).slice(0, 90); h.nm.set(q, (h.nm.get(q) || 0) + 1); }
console.log('Objekte', n, 'abgehaengte DOM-Knoten', D, 'Wurzeln', G.size);
[...H].sort((p, q) => q[1].c - p[1].c).slice(0, TOP).forEach(([k, h]) => console.log(`\n${h.c} Knoten, ${h.w} Wurzeln: ${[...h.nm].sort((p, q) => q[1] - p[1]).slice(0, 3).map(z => z.join(' x')).join(' ; ')}\n   ${k}`));
if(process.argv[4] === 'klassen'){ const K = new Map(); for(let i = 0; i < n; i++){ if(par[i] < 0) continue; const k = NT[N[i * w + iT]] + ' ' + name(i).slice(0, 60), v = K.get(k) || [0, 0]; v[0]++; v[1] += N[i * w + iS]; K.set(k, v); } console.log('\nGroesste Gruppen'); [...K].sort((p, q) => q[1][1] - p[1][1]).slice(0, 40).forEach(([k, v]) => console.log((v[1] / 1e6).toFixed(1) + ' MB', v[0], k)); }
