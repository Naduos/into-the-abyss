(() => { const keys = ['c3_apex','c3_predator','c3_conductor','c3_stormlord','sgstagepres','sgshowgoeson','sgsuperstar','c3_omen','sglegends','sghum','sggracenote'];
const strip = t => String(t).replace(/<[^>]+>/g, '');
return keys.map(k => { const r = [];
 for(const up of [false, true]) { const a = {...newCard(k), upgraded:up}, b = {...a, foil:true};
  const sa = stats(a), sb = stats(b);
  r.push(k + (up ? '+' : '') + '\n  N: ' + strip(cardDesc(a)) + ' | ' + JSON.stringify({buff:sa.buff, draw:sa.draw, cost:sa.cost, block:sa.block, heal:sa.ax&&sa.ax.sgHeal}) + '\n  F: ' + strip(cardDesc(b)) + ' | ' + JSON.stringify({buff:sb.buff, draw:sb.draw, cost:sb.cost, block:sb.block, heal:sb.ax&&sb.ax.sgHeal})); }
 return r.join('\n'); }).join('\n'); })()
