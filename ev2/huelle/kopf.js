/* 31.12.: laeuft als erstes Skript der Spielseite. In der Huelle (ev2/huelle/huelle.html) liegt der lokale Speicher bei ihr: gelesen wird aus einer Kopie, geschrieben in Kopie und Huelle. Ohne Huelle (Browser, Tests) tut es nichts */
(() => { const D = window.__hue; if(!D) return; window.__hue = null; const P = m => parent.postMessage(m, '*'), VOLL = 10 * 1024 * 1024;
  const HU = window.HUELLE = {neu:!!D.neu, tot:false, k:D.k || 0, an:{}, send:P, vor:D.vor || null, start:D.ls, frei:null}; let los; HU.frei = new Promise(r => los = r); if(!HU.neu) los(); HU.los = () => { HU.neu = false; window.__stumm = 0; los(); }; if(HU.neu) window.__stumm = 1;
  let M = new Map(), gr = 0; HU.lsSetz = o => { M = new Map(Object.entries(o)); gr = 0; for(const [k, v] of M) gr += (k.length + v.length) * 2; }; HU.lsSetz(D.ls || {});
  const schreib = m => { if(!HU.neu && !HU.tot) P(m); };
  /* An den Methoden der Storage-Klasse, nicht am Objekt: tutorial.js merkt und umhuellt sie ebenfalls. sessionStorage bleibt unveraendert */
  const ECHT = window.localStorage, SP = Storage.prototype, o = {g:SP.getItem, s:SP.setItem, r:SP.removeItem, k:SP.key, c:SP.clear, l:Object.getOwnPropertyDescriptor(SP, 'length')};
  SP.getItem = function(k){ if(this !== ECHT) return o.g.call(this, k); const v = M.get(String(k)); return v === undefined ? null : v; };
  SP.key = function(i){ if(this !== ECHT) return o.k.call(this, i); const a = [...M.keys()]; return i < a.length ? a[i] : null; };
  SP.setItem = function(k, v){ if(this !== ECHT) return o.s.call(this, k, v); if(HU.tot) return; k = String(k); v = String(v); const a = M.get(k); if(a === v) return; const n = gr + (v.length - (a === undefined ? -k.length : a.length)) * 2;
    if(n > VOLL) throw new DOMException('storage full', 'QuotaExceededError'); gr = n; M.set(k, v); schreib({wx:'ls', q:k, v}); };
  SP.removeItem = function(k){ if(this !== ECHT) return o.r.call(this, k); if(HU.tot) return; k = String(k); const a = M.get(k); if(a === undefined) return; gr -= (k.length + a.length) * 2; M.delete(k); schreib({wx:'ls', q:k, v:null}); };
  SP.clear = function(){ if(this !== ECHT) return o.c.call(this); if(HU.tot) return; M.clear(); gr = 0; schreib({wx:'lsleer'}); };
  Object.defineProperty(SP, 'length', {configurable:true, get(){ return this !== ECHT ? o.l.get.call(this) : M.size; }}); HU.ls = () => Object.fromEntries(M);
  window.__ipc = {postMessage:s => { if(!HU.tot) P({wx:'ipc', s}); }};
  const nimm = d => { if(d.k) HU.k = d.k; if(d.wx === 'gd') document.dispatchEvent(new CustomEvent('message', {detail:d.s})); else { const f = HU.an[d.wx]; if(f) f(d); } }; HU.nimm = nimm;
  addEventListener('message', e => { if(e.source === parent && e.data && e.data.wx && !HU.tot) nimm(e.data); });
  if(window.fetch){ const f0 = window.fetch; window.fetch = function(){ const a = arguments; return HU.neu ? HU.frei.then(() => f0.apply(window, a)) : f0.apply(window, a); }; }   // eine wartende Seite meldet nichts nach draussen
  /* Tasten: das Dokument hat beim Laden den Fokus der Huelle verloren, nach einem Wechsel ebenso */
  const holFokus = () => { if(!HU.tot && !document.hasFocus()) P({wx:'fokus'}); };
  if(!HU.neu) addEventListener('load', () => setTimeout(holFokus, 50), {once:true}); HU.frei.then(() => { setTimeout(holFokus, 60); setTimeout(holFokus, 600); });
})();
