// Wer haelt die meisten Objekte einer Art? node --max-old-space-size=6000 tools/leck/halter.js x.heapsnapshot "concatenated string" [zeilen=20] [weglaenge=6] [ohne=MUTE,figCache: diese Halter wegdenken]
// Fasst Ketten gleicher Art zusammen und nennt den ersten Halter ausserhalb (kuerzester Weg von der Wurzel).
const ohne = (process.argv.find(a => a.startsWith('ohne=')) || 'ohne=').slice(5).split(',').filter(Boolean);
const fs = require('fs'), raw = fs.readFileSync(process.argv[2]), ART = process.argv[3], TOP = +process.argv[4] || 20;
const cut = k => { const a = raw.indexOf('"' + k + '":['), s = a + k.length + 4; return [s, raw.indexOf(']', s)]; };
const nums = k => { const [s, e] = cut(k); let n = 1; for(let i = s; i < e; i++) if(raw[i] === 44) n++; const o = new Float64Array(n); let j = 0, v = 0, d = 0, neg = 0; for(let i = s; i <= e; i++){ const c = raw[i]; if(c >= 48 && c < 58){ v = v * 10 + c - 48; d = 1; } else if(c === 45) neg = 1; else if(d){ o[j++] = neg ? -v : v; v = d = neg = 0; } } return o.subarray(0, j); };
const ms = raw.indexOf('"meta":') + 7; let dep = 0, me = ms; for(;; me++){ if(raw[me] === 123) dep++; if(raw[me] === 125 && !--dep) break; }
const M = JSON.parse(raw.slice(ms, me + 1)), nf = M.node_fields, ef = M.edge_fields, NT = M.node_types[0], ET = M.edge_types[0], N = nums('nodes'), E = nums('edges');
const S = JSON.parse(raw.slice(raw.lastIndexOf('"strings":') + 10, raw.lastIndexOf('}')).toString()), w = nf.length, x = ef.length, n = N.length / w, iT = nf.indexOf('type'), iN = nf.indexOf('name'), iS = nf.indexOf('self_size'), iE = nf.indexOf('edge_count');
const first = new Uint32Array(n + 1); for(let i = 0; i < n; i++) first[i + 1] = first[i] + N[i * w + iE];
const art = i => NT[N[i * w + iT]] === ART || S[N[i * w + iN]] === ART, par = new Int32Array(n).fill(-1), pe = new Int32Array(n), Q = new Int32Array(n); let a = 0, b = 1; par[0] = 0;
// WeakMap-Tabelle -> Wert zaehlt nicht: der Wert lebt nur, solange sein Schluessel lebt (Kante Schluessel -> Wert bleibt)
const pk = S.map(t => t.includes('part of key')), tab = i => NT[N[i * w + iT]] === 'array', schein = e => { const t = ET[E[e * x]]; return t !== 'element' && t !== 'hidden' && pk[E[e * x + 1]]; };
while(a < b){ const i = Q[a++]; for(let e = first[i]; e < first[i + 1]; e++){ if(ET[E[e * x]] === 'weak' || tab(i) && schein(e) || ohne.length && ohne.includes(S[E[e * x + 1]]) && ET[E[e * x]] !== 'element' && ET[E[e * x]] !== 'hidden') continue; const to = E[e * x + 2] / w; if(par[to] < 0){ par[to] = i; pe[to] = e; Q[b++] = to; } } }
const en = e => { const t = ET[E[e * x]]; return t === 'element' || t === 'hidden' ? '[]' : String(S[E[e * x + 1]]).slice(0, 40); }, nm = i => S[N[i * w + iN]].slice(0, 46).replace(/\s+/g, ' '), top = new Int32Array(n).fill(-1), G = new Map();
for(let k = 0; k < b; k++){ const i = Q[k]; if(!art(i)) continue; const p = par[i]; top[i] = art(p) ? top[p] : i; }
for(let k = 0; k < b; k++){ const i = Q[k]; if(top[i] < 0) continue; const r = top[i]; let g = G.get(r); if(!g) G.set(r, g = [0, 0]); g[0]++; g[1] += N[i * w + iS]; }
const H = new Map(); for(const [r, g] of G){ const o = []; let j = r; while(j > 0 && o.length < (+process.argv[5] || 6)){ o.push(en(pe[j]).replace(/\d{2,}/g, '#') + ' < ' + nm(par[j]).replace(/\d{2,}/g, '#')); j = par[j]; } const k = o.join(' | '); let h = H.get(k); if(!h) H.set(k, h = [0, 0, 0, r]); h[0]++; h[1] += g[0]; h[2] += g[1]; }
[...H].sort((p, q) => q[1][2] - p[1][2]).slice(0, TOP).forEach(([k, h]) => console.log((h[2] / 1e6).toFixed(2) + ' MB', h[1] + ' Stueck', h[0] + ' Wurzeln', JSON.stringify(nm(h[3])), '\n    ' + k));
