/* ===== 18.12.: Durch Edelsteine erhoehte Zahlen im Kartentext immer gruen (aeusserster cardDesc-Wrapper) =====
   Vergleicht den Text mit derselben Karte ohne Edelsteine; steht eine Zahl an gleicher Stelle hoeher und ist noch nicht markiert -> <b class="up">. */
function ggNums(html){
  const out = [], parts = String(html).split(/(<[^>]+>)/); let up = 0; const st = [];
  parts.forEach((p, i) => {
    if(p[0] === '<'){ if(/^<\//.test(p)){ const o = st.pop(); if(o) up--; } else if(!/\/>$/.test(p) && !/^<(br|img|hr|input)\b/i.test(p)){ const u = /class=["'][^"']*\b(up|dn|gm3up)\b/.test(p); st.push(u); if(u) up++; } return; }
    p.replace(/\d+/g, (m, off) => { out.push({i, off, n:+m, len:m.length, up:up > 0}); return m; }); });
  return {parts, out}; }
{ const _cd = cardDesc; cardDesc = function(c){
    const t = _cd.apply(this, arguments);
    try { if(!c || !(c.gems || []).some(g => g && !g.rune) || typeof t !== 'string') return t;
      const b = _cd.call(this, {...c, gems:[]}); if(b === t) return t;
      const A = ggNums(t), B = ggNums(b); if(A.out.length !== B.out.length) return t;
      const mark = {}; A.out.forEach((x, k) => { if(!x.up && x.n > B.out[k].n) (mark[x.i] = mark[x.i] || []).push(x); });
      if(!Object.keys(mark).length) return t;
      for(const i in mark){ let p = A.parts[i]; for(const x of mark[i].sort((a, z) => z.off - a.off)) p = p.slice(0, x.off) + '<b class="up">' + p.substr(x.off, x.len) + '</b>' + p.slice(x.off + x.len); A.parts[i] = p; }
      return A.parts.join(''); } catch(e){ return t; } }; }
