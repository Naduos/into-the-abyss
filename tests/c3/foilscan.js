(() => { const out = []; const strip = t => String(t).replace(/<[^>]+>/g, '');
for(const k of Object.keys(CARDS)){ const d = CARDS[k]; if(!d.buff) continue;
 for(const up of [false, true]){ let a, b; try { a = {...newCard(k), upgraded:up}; b = {...a, foil:true}; } catch(e){ continue; }
  const sa = stats(a), sb = stats(b); const st = STATUS[d.buff.key] || {};
  const flagish = st.flag || BUFF_LEVEL_KEYS[d.buff.key];
  const fx = sb.buff && sb.buff.fx, lvl = sb.buff && sb.buff.foil;
  const changedN = sb.buff && sa.buff && sb.buff.n !== sa.buff.n;
  const cheaper = sb.cost < sa.cost, draw = (sb.draw||0) > (sa.draw||0);
  const ta = strip(cardDesc(a)), tb = strip(cardDesc(b));
  out.push([k + (up?'+':''), d.buff.key, st.flag ? 'flag' : BUFF_LEVEL_KEYS[d.buff.key] ? 'lvl' : 'num', fx ? 'FX' : lvl ? 'LVLx' + lvl : changedN ? 'N' + sa.buff.n + '>' + sb.buff.n : cheaper ? 'COST' : draw ? 'DRAW' : 'NONE', ta === tb ? 'sameText' : 'txtDiff'].join(' | ')); } }
return out.join('\n'); })()
