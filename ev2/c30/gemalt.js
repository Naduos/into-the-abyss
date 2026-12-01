/* ===== Edelsteine auf Alternativ-/Bedingungswerten (01.12.) =====
   Regel: ein Edelstein wirkt oben (Grundwert) UND unten (Bedingung/„instead“). Die Werte stimmen schon (Grundwert + Edelstein + Bedingungs-Aufschlag),
   hier wird nur der TEXT nachgezogen: Zahlen in Bedingungszeilen, die der Edelstein erhöht hat, sind grün; Lightning steht in „deal N damage instead“ mit dabei. */
function gaSpans(h){                                                // alle <span class="cnd…">…</span> samt Position (verschachtelte Spans werden mitgezählt)
  const out = []; let i = 0;
  while((i = h.indexOf('<span class="cnd', i)) >= 0){
    let d = 0, j = i; const re = /<span\b|<\/span>/g; re.lastIndex = i; let m;
    while((m = re.exec(h))){ d += m[0] === '</span>' ? -1 : 1; if(d === 0){ j = m.index + 7; break; } }
    if(!j || j <= i) break;
    out.push({a:i, b:j, t:h.slice(i, j)}); i = j;
  }
  return out;
}
const GA_NUM = /<b( class="up")?>(\d+)<\/b>/g;
function gaCndUp(c, out){
  const sp = gaSpans(out); if(!sp.length) return out;
  const s = stats(c), bs = gaSpans(cardDesc({...c, gems:[]}));
  const same = bs.length === sp.length;
  let res = '', last = 0;
  sp.forEach((x, k) => {
    let t = x.t;
    if(same){                                                          // Zahl größer als ohne Edelstein → grün
      const nb = []; bs[k].t.replace(GA_NUM, (m, u, v) => { nb.push(+v); return m; });
      let n = 0; const cnt = (x.t.match(GA_NUM) || []).length;
      if(cnt === nb.length) t = t.replace(GA_NUM, (m, u, v) => { const o = nb[n++]; return !u && +v > o ? `<b class="up">${v}</b>` : m; });
    }
    if(s.bonusRange > 0) t = t.replace(/(deal <b[^>]*>\d+<\/b>)( damage instead)/, `$1 <b class="up">(+0–${s.bonusRange})</b>$2`);   // Lightning gilt auch im Ersatz-Schaden
    res += out.slice(last, x.a) + t; last = x.b;
  });
  return res + out.slice(last);
}
{ const _cdGA = cardDesc; cardDesc = function(c){
    let out = _cdGA.apply(this, arguments);
    try { if(c && c.gems && c.gems.some(g => g && !g.rune) && out.includes('class="cnd')) out = gaCndUp(c, out); } catch(e){}
    return out; }; }
