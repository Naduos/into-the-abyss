# Schadensvorschau: Schaden, den der Held sich selbst zufügt (Dornen des Ziels, HP-Kosten), als rote Anzeige über ihm
R("    out._heal = {}; for(const u of heroList()){ const b = hb.get(u.id); if(b != null && !u.dead && u.hp > b) out._heal[u.id] = u.hp - b; }",
  "    out._heal = {}; for(const u of heroList()){ const b = hb.get(u.id); if(b != null && !u.dead && u.hp > b) out._heal[u.id] = u.hp - b; }\n    out._hurt = {}; for(const u of heroList()){ const b = hb.get(u.id); if(b != null && u.hp < b) out._hurt[u.id] = b - Math.max(0, u.hp); }")
R("  const add = (id, r) => {", "  const hurt = {};                                                   // eigener Schaden (Dornen …): Held -> {min, max, n}\n  const addHurt = r => { if(!r || !r._hurt) return; for(const u of heroList()){ const v = r._hurt[u.id] || 0, x = hurt[u.id] || (hurt[u.id] = {min:Infinity, max:0, n:0}); x.min = Math.min(x.min, v); x.max = Math.max(x.max, v); x.n++; } };\n  const add = (id, r) => {")
R("    if(targeted){ for(const e of alive()){ const r = await simulatePlay(h.id, c.id, e.id, sd); if(r[e.id]) add(e.id, r[e.id]); if(r._heal && heal0 == null) heal0 = r._heal; } }",
  "    if(targeted){ for(const e of alive()){ const r = await simulatePlay(h.id, c.id, e.id, sd); if(r[e.id]) add(e.id, r[e.id]); addHurt(r); if(r._heal && heal0 == null) heal0 = r._heal; } }")
R("    else { const r = await simulatePlay(h.id, c.id, null, sd); for(const id in r) if(id !== '_heal') add(id, r[id]); if(r._heal && heal0 == null) heal0 = r._heal; }",
  "    else { const r = await simulatePlay(h.id, c.id, null, sd); for(const id in r) if(id !== '_heal' && id !== '_hurt') add(id, r[id]); addHurt(r); if(r._heal && heal0 == null) heal0 = r._heal; }")
R("  for(const e of alive()){\n    const x = res[e.id]; if(!x || !e.el || (x.max === 0 && x.blk === 0)) continue;",
  """  for(const u of living()){ const x = hurt[u.id]; if(!x || !x.max || !u.el) continue;   // eigener Schaden über dem Helden
    const el = document.createElement('div'); el.className = 'incoming dmgprev selfhurt' + (x.max >= u.hp ? ' lethal' : '');
    const t = x.min === x.max || !x.min ? `${x.max}` : `${x.min}&nbsp;–&nbsp;${x.max}`; el.innerHTML = `<b>−${t}</b>`;
    el.dataset.tip = x.min === x.max ? `You take ${x.max} damage (Thorns / HP cost)` : (x.min ? `You take ${x.min}–${x.max} damage, depending on the target (Thorns)` : `You take up to ${x.max} damage if you hit an enemy with Thorns`);
    const st = u.el.querySelector('.hudstack'); if(st) st.prepend(el); else u.el.appendChild(el); }
  for(const e of alive()){
    const x = res[e.id]; if(!x || !e.el || (x.max === 0 && x.blk === 0)) continue;""")
R("</head>", "<style>.incoming.selfhurt{background:rgba(48,10,10,.92);border-color:#ff5a5a;color:#ffb0a0;padding:1px 7px}.incoming.selfhurt b{color:#ff9a8a}</style></head>")
