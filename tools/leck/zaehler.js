/* Leck-Zaehler (wird VOR dem Spiel geladen, siehe zaehl.py): zaehlt je Codestelle, was angelegt und nicht wieder freigegeben wurde.
   ZL.stand() nach einer Muellabfuhr aufrufen. Nur zum Messen, nie im Spiel. */
(() => {
  const wo = () => { const L = (new Error().stack || '').split('\n').slice(3, 9).map(l => { const m = l.match(/at (?:async )?([^\s(]*).*?:(\d+):\d+\)?$/); return m ? (/^https?|^file/.test(m[1]) ? '' : m[1]) + ':' + m[2] : ''; }).filter(Boolean); return L.slice(0, 3).join(' < '); };
  const gruppe = () => { const M = new Map0(); return {plus(k, n = 1){ M.set(k, (M.get(k) || 0) + n); }, M}; };
  const Map0 = Map, Set0 = Set, WR = WeakRef;
  /* Hoerer an langlebigen Zielen */
  const H = new Map0(), ziel = t => t === window ? 'window' : t === document ? 'document' : t === document.body ? 'body' : t === document.documentElement ? 'html' : t instanceof AudioNode || t instanceof BaseAudioContext ? 'audio' : t && t.id && document.getElementById(t.id) === t ? '#' + t.id : t instanceof MediaQueryList ? 'mql' : null;
  const ids = new WeakMap(); let nr = 0; const id = o => { if(!o) return 0; if(!ids.has(o)) ids.set(o, ++nr); return ids.get(o); };
  const cap = o => typeof o === 'object' && o ? !!o.capture : !!o, A = EventTarget.prototype.addEventListener, R = EventTarget.prototype.removeEventListener;
  EventTarget.prototype.addEventListener = function(t, f, o){ try { const z = ziel(this || window); if(z && f && !(o && o.once)){ const k = z + '|' + id(this || window) + '|' + t + '|' + id(f) + '|' + cap(o); if(!H.has(k)) H.set(k, z + ' ' + t + ' @ ' + wo()); if(o && o.signal) A.call(o.signal, 'abort', () => H.delete(k)); } } catch(e){} return A.call(this || window, t, f, o); };
  EventTarget.prototype.removeEventListener = function(t, f, o){ try { const z = ziel(this || window); if(z) H.delete(z + '|' + id(this || window) + '|' + t + '|' + id(f) + '|' + cap(o)); } catch(e){} return R.call(this || window, t, f, o); };
  /* Zeitgeber */
  const IV = new Map0(), si = setInterval, ci = clearInterval; window.setInterval = function(...a){ const i = si.apply(window, a); IV.set(i, 'interval @ ' + wo()); return i; }; window.clearInterval = i => { IV.delete(i); ci(i); };
  /* Dinge mit Gewicht: lebend = noch nicht abgeraeumt */
  const L = []; const merk = (o, art, bytes) => { if(o) L.push({r:new WR(o), art, wo:wo(), b:bytes}); return o; };
  const ce = Document.prototype.createElement; Document.prototype.createElement = function(n){ const e = ce.apply(this, arguments); if(/^canvas$/i.test(n)) merk(e, 'canvas', c => c.width * c.height * 4); return e; };
  if(window.OffscreenCanvas){ const O = OffscreenCanvas; window.OffscreenCanvas = function(w, h){ return merk(new O(w, h), 'offscreen', c => c.width * c.height * 4); }; window.OffscreenCanvas.prototype = O.prototype; }
  const cib = window.createImageBitmap; window.createImageBitmap = function(...a){ const w = wo(); return cib.apply(window, a).then(b => { L.push({r:new WR(b), art:'bitmap', wo:w, b:c => c.width * c.height * 4}); return b; }); };
  const co = URL.createObjectURL, ro = URL.revokeObjectURL, U = new Map0(); URL.createObjectURL = function(b){ const u = co.call(URL, b); U.set(u, {k:'blob @ ' + wo(), n:b.size || 0}); return u; }; URL.revokeObjectURL = u => { U.delete(u); ro.call(URL, u); };
  const W = Worker; window.Worker = function(...a){ return merk(new W(...a), 'worker', () => 1); }; window.Worker.prototype = W.prototype;
  for(const n of Object.getOwnPropertyNames(BaseAudioContext.prototype).filter(x => /^create/.test(x))){ const f = BaseAudioContext.prototype[n]; if(typeof f !== 'function') continue; BaseAudioContext.prototype[n] = function(){ const o = f.apply(this, arguments); merk(o, n === 'createBuffer' ? 'abuffer' : 'anode ' + n.slice(6), n === 'createBuffer' ? b => b.length * b.numberOfChannels * 4 : () => 1); return o; }; }
  { const f = BaseAudioContext.prototype.decodeAudioData; BaseAudioContext.prototype.decodeAudioData = function(...a){ const w = wo(); const p = f.apply(this, a); return p.then(b => { L.push({r:new WR(b), art:'adecoded', wo:w, b:x => x.length * x.numberOfChannels * 4}); return b; }); }; }
  for(const n of ['MutationObserver', 'ResizeObserver', 'IntersectionObserver']){ const O = window[n]; window[n] = class extends O { constructor(f){ super(f); merk(this, n, () => 1); } }; }
  const an = Element.prototype.animate; Element.prototype.animate = function(){ return merk(an.apply(this, arguments), 'animation', () => 1); };
  /* Zwischenspeicher */
  window.Map = class Map extends Map0 { constructor(a){ super(a); merk(this, 'Map', m => m.size); } }; window.Set = class Set extends Set0 { constructor(a){ super(a); merk(this, 'Set', m => m.size); } };
  let glob0 = null; const gewicht = (o, t = 0) => o instanceof Map0 || o instanceof Set0 ? o.size : Array.isArray(o) ? o.length : Object.keys(o).length;
  const felder = () => { const o = {}; for(const k of Object.getOwnPropertyNames(window)){ let v; try { v = window[k]; } catch(e){ continue; } if(!v || typeof v !== 'object' || v === window || v instanceof Node) continue; try { o['window.' + k] = gewicht(v); if(Object.getPrototypeOf(v) === Object.prototype) for(const q in v){ const x = v[q]; if(x && typeof x === 'object' && !(x instanceof Node) && x !== window) o['window.' + k + '.' + q] = gewicht(x); } } catch(e){} } return o; };
  window.ZL = {stand(){ const o = {}, p = (k, n) => { o[k] = (o[k] || 0) + n; };
    for(const v of H.values()) p('hoerer ' + v, 1); for(const v of IV.values()) p(v, 1); for(const v of U.values()){ p(v.k + ' [B]', v.n); }
    let j = 0; for(const e of L){ const x = e.r.deref(); if(!x) continue; L[j++] = e; let b = 0; try { b = e.b(x); } catch(q){} const g = /canvas|offscreen|bitmap|abuffer|adecoded/.test(e.art); p(e.art + ' @ ' + e.wo + (g ? ' [B]' : ''), b); if(g) p('SUMME ' + e.art + ' [B]', b); else p('SUMME ' + e.art, b); }
    L.length = j; Object.assign(o, felder()); return o; }};
})();
