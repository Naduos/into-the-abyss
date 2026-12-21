# Barbar: Bloodied-Fury-Texte – jede Schwelle eigene Zeile, HP-Werte gelb (im Kampf mit echten HP-Zahlen)
R("const heroPassiveText = (h, sp) => h && h.vigorAnchor && sp.id === 'acolyte'",
  "const heroPassiveText = (h, sp) => h && sp.id === 'barbarian' && h.maxHp ? krPassiveLive(h, sp) : h && h.vigorAnchor && sp.id === 'acolyte'")
R("function krPassiveDmg(h){", """function krPassiveLive(h, sp){                                          // Passive mit den echten HP-Schwellen des Barbaren
  const T = krThr(h), M = h.maxHp, at = p => Math.ceil(M * p / 100) - 1, A = h.status.avatarRage || 0, st = krStage(h);
  const fx = [`+${2 + A} damage on all damage cards.`, `+${4 + A} more.`, `all his damage cards Crit${A ? ` (+${A} more)` : ''}.`];
  return T.map((p, i) => `<span class="krp${st > i ? ' on' : ''}"><b class="krhp t${i}">Below ${p}% HP (≤${at(p)})</b>: ${fx[i]}</span>`).join('') + '<span class="krp krsub">The bonuses stack.</span>';
}
function krPassiveDmg(h){""")
R("    tip = (tip ? tip + '<br>' : '') + `<b>Bloodied Fury</b>${T.map((p, i) => `${i ? \"<br>\" : \"\"}${st > i ? '▸ ' : ''}${p}% HP (${at(p)}): ${fx[i]}`).join('')}`; }",
  "    tip = (tip ? tip + '<br>' : '') + `<b>Bloodied Fury</b>${T.map((p, i) => `<span class=\"krp${st > i ? ' on' : ''}\"><b class=\"krhp t${i}\">Below ${p}% HP (≤${at(p)})</b>: ${fx[i]}</span>`).join('')}`; }")
# Status-Tooltips mit HTML (data-tiph), z. B. Unbound Berserker
R("  if(el._tipHtml) tipEl.innerHTML = el._tipHtml;", "  if(el._tipHtml) tipEl.innerHTML = el._tipHtml;\n  else if(el.dataset.tiph) tipEl.innerHTML = decodeURIComponent(el.dataset.tiph);")
R("    return `<div class=\"status s-${k}${lk ? ' locked' : ''}\" data-tip=", "    return `<div class=\"status s-${k}${lk ? ' locked' : ''}\"${d.tipHtml ? ` data-tiph=\"${encodeURIComponent(d.tipHtml(n, u))}\"` : ''} data-tip=")
R("</head>", "<style>.krp{display:block;margin-top:3px}.krp b.krhp{color:#ffd34a;display:inline!important;font:inherit;font-weight:700;margin:0!important}.krp b.krhp{color:#ffd34a!important}.krp b.krhp.t0{color:#7dff7a!important}.krp b.krhp.t1{color:#ffd34a!important}.krp b.krhp.t2{color:#ff5a4a!important}.krp.on::before{content:'▸ ';color:#fff}.krp.krsub{color:#b8a898;font-size:.92em}</style></head>")
R("  unbound:    {icon:'unboundIcon',   flag:true, tip:n =>", "  unbound:    {icon:'unboundIcon',   flag:true, tipHtml:n => `<b>Unbound Berserker</b><span class=\"krp\"><b class=\"krhp t1\">Below 50% HP</b>: Damage cards +${n >= 2 ? 40 : 25}% damage.</span><span class=\"krp\"><b class=\"krhp t2\">Below 25% HP</b>: Damage cards +${n >= 2 ? 75 : 50}% damage instead.</span>`, tip:n =>")
R("  avatarRage: {icon:'avatarRageIcon',flag:true, tip:n =>", "  avatarRage: {icon:'avatarRageIcon',flag:true, tipHtml:n => `<b>Avatar of Rage</b><span class=\"krp\">HP thresholds: ${(n >= 4 ? [90, 65, 40] : [85, 60, 35]).map((v, i) => `<b class=\"krhp t${i}\">${v}%</b>`).join(' / ')}</span><span class=\"krp\">+${n} damage per threshold you are below.</span><span class=\"krp\">The first time each turn you fall <b class=\"krhp t2\">below 25% HP</b>, heal up to <b class=\"krhp t2\">${n >= 4 ? 40 : 35}%</b> HP.</span>`, tip:n =>")
# Celestial (21.12.): Passiv-Tooltip nennt den echten Wrath-Bonus des Helden (Meta-Talent MCR +60 %), celPassiveLive in c30/celtxt.js
R("(Anchor of Will).') : sp.passive;", "(Anchor of Will).') : h && sp.id === 'celestial' && typeof celPassiveLive === 'function' ? celPassiveLive(h, sp.passive) : sp.passive;")
