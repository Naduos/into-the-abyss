// Vorspann fuer win.py: zaehlt neu erzeugte Elemente je Aufrufer (Muellerzeuger). Ausgabe am Ende ueber window.__nach()
(() => { const M = new Map(); let ges = 0; const wer = () => { const e = new Error().stack.split('\n').slice(3, 9).map(l => ((/at (\S+)/.exec(l) || [])[1] || '?') + ':' + ((/:(\d+):\d+\)?$/.exec(l) || [])[1] || '')).join(' < '); return e; };
  const z = (art, n) => { if(!n) return; ges += n; const k = art + ' ' + wer(), q = M.get(k) || [0, 0]; q[0] += n; q[1]++; M.set(k, q); };
  const alle = e => e.getElementsByTagName ? e.getElementsByTagName('*').length : e.querySelectorAll ? e.querySelectorAll('*').length : 0;
  for(const [P, k] of [[Element.prototype, 'innerHTML'], [ShadowRoot.prototype, 'innerHTML']]){ const d = Object.getOwnPropertyDescriptor(P, k); Object.defineProperty(P, k, {...d, set(v){ d.set.call(this, v); z('html', alle(this.content || this)); }}); }
  const ia = Element.prototype.insertAdjacentHTML; Element.prototype.insertAdjacentHTML = function(p, h){ const w = /before(begin)|after(end)/.test(p) ? this.parentNode : this, a = w ? alle(w) : 0; ia.call(this, p, h); if(w) z('adj', alle(w) - a); };
  const cl = Node.prototype.cloneNode; Node.prototype.cloneNode = function(t){ const r = cl.call(this, t); z('klon', 1 + (t ? alle(r) : 0)); return r; };
  const im = Document.prototype.importNode; Document.prototype.importNode = function(n, t){ const r = im.call(this, n, t); z('import', 1 + (t ? alle(r) : 0)); return r; };
  window.__nach = () => 'neu gesamt ' + ges + '\n' + [...M].sort((a, b) => b[1][0] - a[1][0]).slice(0, 28).map(([k, v]) => v[0] + ' in ' + v[1] + 'x ' + k).join('\n'); return 'ok'; })()
