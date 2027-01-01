# Metaprogression Phase A (20.12.): Talente reisen in der Start-Aktion (meta:{heroId:[nodeIds]}); Gast schickt seine Auswahl mit dem Claim an den Host (wie Spirits).
# Laeuft in post29.py NACH druidstart.py. Logik: c30/meta.js (metaStartData, metaClaim, metaClaimIds).
R("""dispatch({t:'start', seed:newSeed(), roles:Object.fromEntries(party.map(id => [id, 'host'])), party, specs, mode:'solo', spirits:c3DsStart(party, specs, () => 'host', c3DsHostMine),""",
  """dispatch({t:'start', seed:newSeed(), roles:Object.fromEntries(party.map(id => [id, 'host'])), party, specs, mode:'solo', spirits:c3DsStart(party, specs, () => 'host', c3DsHostMine), meta:metaStartData(party, specs, () => 'host', metaHostMine),""")
R("""hostCommit({t:'start', seed:newSeed(), roles, party, specs, mode:'coop', spirits:c3DsStart(party, specs, id => NET.assign[id], c3DsHostMine),""",
  """hostCommit({t:'start', seed:newSeed(), roles, party, specs, mode:'coop', spirits:c3DsStart(party, specs, id => NET.assign[id], c3DsHostMine), meta:metaStartData(party, specs, id => NET.assign[id], metaHostMine),""")
R("""{ const _sp = c3SpClaim(g.slot, msg.data); if(lobbyClaim(g.slot, msg.data.hero, msg.data.spec) === 'ok' || _sp) g.ready = false; }""",
  """{ const _sp = c3SpClaim(g.slot, msg.data), _mc = metaClaim(g.slot, msg.data); if(lobbyClaim(g.slot, msg.data.hero, msg.data.spec) === 'ok' || _sp || _mc) g.ready = false; }""")
R("""NET.g && NET.g.emit('claim', {hero:cls, spec, spirits:C3DS.mine}).catch(() => {});""",
  """NET.g && NET.g.emit('claim', {hero:cls, spec, spirits:C3DS.mine, meta:metaClaimIds(spec)}).catch(() => {});""")
R("""NET.g && NET.g.emit('claim', {hero:hk, spec:'druid', spirits:C3DS.mine}).catch(() => {});""",
  """NET.g && NET.g.emit('claim', {hero:hk, spec:'druid', spirits:C3DS.mine, meta:metaClaimIds('druid')}).catch(() => {});""")
# Character Skins (c30/skins.js): je Held der Skin seines Spielers in der Start-Aktion, Team-Vorschau zeigt die Skins der Spieler
R("""meta:metaStartData(party, specs, () => 'host', metaHostMine),""", """meta:metaStartData(party, specs, () => 'host', metaHostMine), skins:skinStartData(party, specs, () => 'host'),""")
R("""meta:metaStartData(party, specs, id => NET.assign[id], metaHostMine),""", """meta:metaStartData(party, specs, id => NET.assign[id], metaHostMine), skins:skinStartData(party, specs, id => NET.assign[id]),""")
R("""<span class="hs-art">${specSvg(clsOf(id), s.spec)}</span>""", """<span class="hs-art">${skinSvg(s.spec, skinSlot(s.owner, s.spec))}</span>""")
