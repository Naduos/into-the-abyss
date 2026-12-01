# 29.11. abends: Aufstellung in der Heldenwahl – Solo und Koop gleich (rechts = Front), freie Plätze, beim Start zusammengeschoben,
# im Koop tauschbar (Host entscheidet, alle sehen dieselben Plätze). Läuft am Ende von post29.py (nach ext29.patch).

# --- Hilfsfunktionen
R("const HSEL = {view:null, filter:null, team:{}, ctx:null, starting:false, order:[], open:undefined, more:false};",
  """const HSEL = {view:null, filter:null, team:{}, ctx:null, starting:false, order:[], slots:[null, null, null, null], open:undefined, more:false};
/* Teamplätze 0 = Front … 3 = Rear; angezeigt links Rear, rechts Front (wie im Kampf). Lücken sind erlaubt, beim Start wird nach vorne zusammengeschoben. */
function hsNormSlots(slots, ids){
  const s = [0, 1, 2, 3].map(i => (slots && ids.includes(slots[i])) ? slots[i] : null);
  s.forEach((x, i) => { if(x && s.indexOf(x) !== i) s[i] = null; });
  ids.forEach(id => { if(!s.includes(id)){ const f = s.indexOf(null); if(f >= 0) s[f] = id; } });
  return s;
}
function hsMoveSlot(slots, id, to){
  const s = slots.slice(), from = s.indexOf(id), other = s[to];
  if(to < 0 || to > 3 || from === to) return s;
  s[to] = id;
  if(from >= 0) s[from] = other || null;
  else if(other){ const f = s.indexOf(null); if(f >= 0) s[f] = other; }
  return s;
}
const hsFormation = slots => (slots || []).filter(Boolean);        // Front zuerst, Lücken weg""")

# --- Zeichnen: Plätze aus ctx.slots, in beiden Modi gleich
R("""  if(mode === 'solo'){ HSEL.order = (HSEL.order || []).filter(id => team[id]); picked0.forEach(id => { if(!HSEL.order.includes(id)) HSEL.order.push(id); }); }
  const picked = mode === 'solo' ? HSEL.order.slice() : picked0;""",
  """  const picked = hsNormSlots(ctx.slots, picked0);                    // 4 Plätze (mit Lücken), Index 0 = Front""")
R("  const mineList = picked.filter(id => team[id].owner === me);", "  const mineList = picked.filter(id => id && team[id].owner === me);")
R("      const hs = picked.filter(id => team[id].owner === sl)", "      const hs = picked.filter(id => id && team[id].owner === sl)")
R("""      const id = picked[i], pos = mode === 'solo' ? `<b class="hs-pos">${HS_POS[i]}</b>` : '';
      if(!id) return `<div class="hs-slot empty" data-slot="${i}">${pos}${i === picked.findIndex(x => !x) || (i === picked.length && !picked.some(x => !x)) ? '<span class="hs-drop">Drop a hero here</span>' : ''}</div>`;""",
  """      const id = picked[i], pos = `<b class="hs-pos">${HS_POS[i]}</b>`;
      if(!id) return `<div class="hs-slot empty" data-slot="${i}">${pos}${!n ? '<span class="hs-drop">Drop a hero here</span>' : ''}</div>`;""")
R("""    const slots = (mode === 'solo' ? [3, 2, 1, 0] : [0, 1, 2, 3]).map(slot).join('') + (mode === 'solo' ? '<div class="hs-foe" title="The Front hero stands closest to the enemies">Enemies ▸</div>' : '');
    const has = r => picked.some(id => rolesOf(team[id].spec).includes(r));""",
  """    const slots = [3, 2, 1, 0].map(slot).join('') + '<div class="hs-foe" title="The Front hero stands closest to the enemies">Enemies ▸</div>';
    const has = r => picked.some(id => id && rolesOf(team[id].spec).includes(r));""")

# --- Ziehen: auf jeden Platz, auch tauschen (Solo und Koop)
R("""    const to = +t.dataset.slot, solo = ctx.mode === 'solo';
    const place = () => { if(!solo) return; const o = HSEL.order.filter(x => x !== d.cls); o.splice(Math.min(to, o.length), 0, d.cls); HSEL.order = o; };
    if(d.fromSlot != null){ if(solo){ const o = HSEL.order.slice(), other = o[to]; o[d.fromSlot] = other; o[to] = d.cls; HSEL.order = o.filter(Boolean); drawHeroSelect(); } return; }""",
  """    const to = +t.dataset.slot;
    const place = () => { if(ctx.onMove) HSEL.ctx.onMove(d.cls, to); };
    if(d.fromSlot != null){ place(); return; }""")
R("""    if(ctx.mode === 'solo'){ HSEL.order = (HSEL.order || []).filter(x => x !== key && tm[x]); HSEL.order.push(key); }
""", "")

# --- Solo
R("""  showHeroSelect({mode:'solo', me:'host', team,
    onPick:(cls, spec) => {""",
  """  HSEL.slots = hsNormSlots(HSEL.slots, teamKeys().filter(id => team[id]));
  showHeroSelect({mode:'solo', me:'host', team, slots:HSEL.slots,
    onMove:(id, to) => { HSEL.slots = hsMoveSlot(hsNormSlots(HSEL.slots, teamKeys().filter(k => HSEL.team[k])), id, to); showSoloSelect(); },
    onPick:(cls, spec) => {""")
R("""      const formation = (HSEL.order || []).filter(id => party.includes(id));""",
  """      const formation = hsFormation(hsNormSlots(HSEL.slots, party));""")

# --- Koop: Host hält die Plätze, Gäste schicken Verschiebungen
R("""  return {assign:NET.assign, specs:NET.specs, tokens, ready, names, running:!!S.runActive, players:['host', ...Object.values(NET.guests).map(g => g.slot)]};""",
  """  return {assign:NET.assign, specs:NET.specs, slots:NET.slots || null, tokens, ready, names, running:!!S.runActive, players:['host', ...Object.values(NET.guests).map(g => g.slot)]};""")
R("""  const team = lobbyTeam(NET.assign, NET.specs, players), n = Object.keys(team).length;
  const nGuests = guestPeers().length;""",
  """  const team = lobbyTeam(NET.assign, NET.specs, players), n = Object.keys(team).length;
  NET.slots = hsNormSlots(NET.slots, teamKeys().filter(id => team[id]));
  const nGuests = guestPeers().length;""")
R("""  showHeroSelect({mode:'host', me:'host', players, team, ready:ld.ready, nGuests,
    onPick:(cls, spec) => {""",
  """  showHeroSelect({mode:'host', me:'host', players, team, ready:ld.ready, nGuests, slots:NET.slots,
    onMove:(id, to) => { NET.slots = hsMoveSlot(NET.slots, id, to); sendLobby(); renderHostLobby(); },
    onPick:(cls, spec) => {""")
R("""  listen('lready', msg => {""",
  """  listen('lslot', msg => {                                         // Gast verschiebt einen Helden in der Aufstellung
    const g = NET.guests[msg.peer];
    if(!g || S.runActive || !msg.data || !teamKeys().includes(msg.data.hero)) return;
    const to = +msg.data.to; if(!(to >= 0 && to <= 3)) return;
    renderHostLobby(); NET.slots = hsMoveSlot(NET.slots, msg.data.hero, to); sendLobby(); renderHostLobby();
  });
  listen('lready', msg => {""")
R("""  hostCommit({t:'start', seed:newSeed(), roles, party, specs, mode:'coop', tokens:lobbyData().tokens});""",
  """  const formation = hsFormation(hsNormSlots(NET.slots, party));      // Aufstellung aus der Lobby: Front zuerst, Lücken zusammengeschoben
  hostCommit({t:'start', seed:newSeed(), roles, party, specs, mode:'coop', tokens:lobbyData().tokens, formation:formation.length === party.length ? formation : undefined});""")
R("""  showHeroSelect({mode:'guest', me, players, team, ready, nGuests:players.length - 1,
    onPick:(cls, spec) => {""",
  """  showHeroSelect({mode:'guest', me, players, team, ready, nGuests:players.length - 1, slots:data.slots || null,
    onMove:(id, to) => { NET.g && NET.g.emit('lslot', {hero:id, to}).catch(() => {}); },
    onPick:(cls, spec) => {""")

# Lagerfeuer: auf einen anderen eigenen Helden klicken, um zu ihm zu wechseln (nur eigene, die noch nicht fertig sind)
R("  return `<div class=\"cpx-hero${cur ? ' cur' : ''}${mine(x.id) ? '' : ' other'}\">",
   "  const sw = !cur && mine(x.id) && S.post[x.id] && S.post[x.id].kind === 'camp' && !S.post[x.id].campDone && !S.post[x.id].ready;\n  return `<div class=\"cpx-hero${cur ? ' cur' : ''}${mine(x.id) ? '' : ' other'}${sw ? ' sw' : ''}\" data-hid=\"${x.id}\"${sw ? ` data-tip=\"Switch to ${x.name}\"` : ''}>")
R("  const id = S.party.find(x => mine(x) && S.post[x] && !S.post[x].ready);\n  if(!id){",
   "  const pick = S.postPick && mine(S.postPick) && S.post[S.postPick] && !S.post[S.postPick].ready ? S.postPick : null;\n  const id = pick || S.party.find(x => mine(x) && S.post[x] && !S.post[x].ready);\n  if(!id){")
R("  $('#campLeave').onclick = () => { if(busy()) return; dispatch({t:'campdone', h:h.id}); };",
   "  $('#campLeave').onclick = () => { if(busy()) return; S.postPick = null; dispatch({t:'campdone', h:h.id}); };\n  sc.querySelectorAll('.cpx-hero.sw').forEach(el => el.onclick = () => { if(busy()) return; S.postPick = el.dataset.hid; hideKeywords && hideKeywords(); postFlow(); });")
R("</head>", "<style>#roomScreen.cpx .shx-bg{pointer-events:none}#roomScreen.cpx .shx-ui{pointer-events:none}#roomScreen.cpx .shx-ui>*{pointer-events:auto}.cpx-hero.sw{cursor:pointer;pointer-events:auto}.cpx-hero.sw .cpx-fig{transition:filter .15s,transform .15s}.cpx-hero.sw:hover .cpx-fig{filter:brightness(1.18) drop-shadow(0 0 10px rgba(255,210,120,.7));transform:translateY(-3px)}</style>\n</head>")
