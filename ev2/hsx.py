# Heldenwahl: eigenen Helden auch ohne × loswerden – aus der Leiste herausziehen oder Rechtsklick; Host kann verwaiste Helden entfernen
R("    D = {src, cls, spec, fromSlot:slot ? +slot.dataset.slot : null, x:ev.clientX, y:ev.clientY, ghost:null};",
  "    D = {src, cls, spec, fromSlot:slot ? +slot.dataset.slot : null, mine:!!(slot && slot.classList.contains('mine')), x:ev.clientX, y:ev.clientY, ghost:null};")
R("    const t = slotAt(ev.clientX, ev.clientY), ctx = HSEL.ctx; if(!t || !ctx) return;\n    const to = +t.dataset.slot;",
  "    const t = slotAt(ev.clientX, ev.clientY), ctx = HSEL.ctx;\n    if(!t && ctx && d.fromSlot != null && d.mine && !ev.target.closest('.hs-bar, .hs-slots')){ ctx.onPick(d.cls, null); return; }   // aus der Leiste gezogen: entfernen\n    if(!t || !ctx) return;\n    const to = +t.dataset.slot;")
R("function hsDragSetup(el){\n  let D = null;", """function hsDragSetup(el){
  let D = null;
  el.addEventListener('contextmenu', ev => { const sl = ev.target.closest('#heroSelect .hs-slot.mine[data-cls]'); if(!sl || !HSEL.ctx) return; ev.preventDefault(); HSEL.ctx.onPick(sl.dataset.cls, null); });""")
R("      const s = team[id], own = s.owner === me;", "      const s = team[id], own = s.owner === me || (mode === 'host' && s.owner && s.owner !== 'host' && !players.includes(s.owner));   // Host: verwaiste Helden entfernbar")
R("""        ${own ? `<button class="hs-x" data-act="remove" data-cls="${id}" title="Remove">×</button>` : ''}</div>`;""",
  """        ${own ? `<button class="hs-x" data-act="remove" data-cls="${id}" title="Remove (or drag it out / right-click)">×</button>` : ''}</div>`;""")
