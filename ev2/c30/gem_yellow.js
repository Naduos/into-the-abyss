/* ===== Gem-Zahlen im Kartentext sind GELB (13.12.) =====
   Gruen (class "up") bleibt fuer Erhoehungen durch Upgrade/Foil. Zahlen, die sich durch einen Edelstein geaendert haben (Value, Blood Pact, Opener, Gamble, Status-Gems ...),
   bekommen class "gmy" (gelbe Standardfarbe, auch in grauen Bedingungszeilen). Vergleich: Kartentext mit Gems gegen denselben Kartentext ohne Gems (gleiche Upgrade-/Foil-Stufe),
   Zahlen in Reihenfolge per LCS abgeglichen; jede gruene Zahl ohne Gegenstueck im Text ohne Gems stammt vom Edelstein. */
{ const st = document.createElement('style'); st.textContent = '.cdesc b.gmy,#tip .card .cdesc b.gmy{color:#ffe08a!important}';
  (document.head || document.documentElement).appendChild(st); }
const GY_RE = /<b(?:\s[^>]*)?>([^<]*)<\/b>/g;
function gyRecolor(h, h0){
  const A = [...h.matchAll(GY_RE)], B = [...h0.matchAll(GY_RE)], n = A.length, m = B.length;
  if(!n) return h;
  const L = Array.from({length:n + 1}, () => new Int16Array(m + 1));
  for(let i = n - 1; i >= 0; i--) for(let j = m - 1; j >= 0; j--) L[i][j] = A[i][1] === B[j][1] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const same = new Set(); let i = 0, j = 0;
  while(i < n && j < m){ if(A[i][1] === B[j][1]){ same.add(i); i++; j++; } else if(L[i + 1][j] >= L[i][j + 1]) i++; else j++; }
  let out = '', last = 0;
  A.forEach((a, k) => { if(same.has(k) || !/^<b class="up">/.test(a[0])) return;
    out += h.slice(last, a.index) + '<b class="gmy">' + a[1] + '</b>'; last = a.index + a[0].length; });
  return out + h.slice(last);
}
{ const _cd = cardDesc; let busy = false;
  cardDesc = function(c){
    const h = _cd.apply(this, arguments);
    try {
      if(busy || !c || c.rune || !c.gems || !c.gems.length || typeof h !== 'string' || h.indexOf('class="up"') < 0) return h;
      busy = true; let h0; try { h0 = _cd.call(this, {...c, gems:[]}); } finally { busy = false; }
      return typeof h0 === 'string' ? gyRecolor(h, h0) : h;
    } catch(e){ busy = false; console.error(e); return h; }
  }; }
