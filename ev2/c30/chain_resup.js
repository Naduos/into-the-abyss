/* === Chainweaver (15.12.): vom Resonating erhoehte Zahlen im Kartentext GRUEN (alle Karten, alle Klassen) ===
   Vergleich: Kartentext mit Resonating gegen denselben Text ohne Resonating (window.__cwNoRes, chain_core.js stats). Jede Zahl, die sich unterscheidet, bekommt class "up" (gruen).
   Gruen gewinnt vor Gelb (Edelstein, gem_yellow.js), weil dieses Modul spaeter laeuft. Gleiche Anzahl Zahlen: Vergleich nach Position, sonst LCS wie gem_yellow.js. */
{
const RE = /<b(?:\s[^>]*)?>([^<]*)<\/b>/g;
function recolor(h, h0){
  const A = [...h.matchAll(RE)], B = [...h0.matchAll(RE)], n = A.length, m = B.length;
  if(!n) return h;
  const same = new Set();
  if(n === m){ A.forEach((a, k) => { if(a[1] === B[k][1]) same.add(k); }); }
  else {
    const L = Array.from({length:n + 1}, () => new Int16Array(m + 1));
    for(let i = n - 1; i >= 0; i--) for(let j = m - 1; j >= 0; j--) L[i][j] = A[i][1] === B[j][1] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
    let i = 0, j = 0;
    while(i < n && j < m){ if(A[i][1] === B[j][1]){ same.add(i); i++; j++; } else if(L[i + 1][j] >= L[i][j + 1]) i++; else j++; }
  }
  let out = '', last = 0;
  A.forEach((a, k) => { if(same.has(k) || !/\d/.test(a[1]) || /^<b class="up">/.test(a[0])) return;
    out += h.slice(last, a.index) + '<b class="up">' + a[1] + '</b>'; last = a.index + a[0].length; });
  return out + h.slice(last);
}
{ const _cd = cardDesc; let busy = false;
  cardDesc = function(c){
    const h = _cd.apply(this, arguments);
    try {
      if(busy || !c || c.id == null || typeof h !== 'string' || typeof sbOn !== 'function' || !sbOn()) return h;
      const s = stats(c); if(!(s && s.cwRes > 0)) return h;
      busy = true; window.__cwNoRes = true; let h0;
      try { h0 = _cd.apply(this, arguments); } finally { busy = false; window.__cwNoRes = false; }
      return typeof h0 === 'string' ? recolor(h, h0) : h;
    } catch(e){ busy = false; window.__cwNoRes = false; console.error('cwResUp', e); return h; }
  }; }
}
