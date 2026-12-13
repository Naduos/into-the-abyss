# Aufräumen der Oberfläche (28.11.): wirkt auf game_before_ev2.html (danach inject.py)
import sys
P = '/home/claude/ev2/game_before_ev2.html'
s = open(P).read()
def rep(a, b, cnt=1):
    global s
    n = s.count(a)
    assert n == cnt, (a[:90], n)
    s = s.replace(a, b)

# 1) Energie: nur Kugeln (mittig), keine Zahl dahinter, keine Zahl im Heldenwechsel
rep("    box.innerHTML = `<div class=\"orbs\">${h}</div><span class=\"etext\">${u.energy}</span>`;",
    "    box.innerHTML = `<div class=\"orbs\">${h}</div>`;                    // nur Kugeln (Zahl steht im Tooltip)")
rep("<span>${heroLabel(x.id)}</span><b>${x.energy}</b></button>`", "<span>${heroLabel(x.id)}</span></button>`")
rep(".energy .orbs{flex-direction:column !important;align-items:flex-start}",
    ".energy .orbs{flex-direction:column !important;align-items:center}\n.energy{justify-content:center}")

# 2) Belohnung: keine „Rarity · n slots“-Zeile mehr (nur noch FOIL, falls Foil)
rep("    wrap.insertAdjacentHTML('beforeend', `<div class=\"rlabel\" style=\"color:${r.color}\">${foil ? '<b class=\"foiltxt\">FOIL</b> · ' : ''}${r.name} · ${slotsOf(CARDS[key].rarity)} slot${slotsOf(CARDS[key].rarity) > 1 ? 's' : ''}</div>`);",
    "    if(foil) wrap.insertAdjacentHTML('beforeend', `<div class=\"rlabel\"><b class=\"foiltxt\">FOIL</b></div>`);")

# 3) + 8) Gold-Anzeige und Gold senden unten links entfernt (Gold steht im Inventar)
i = s.index('<div id="leftDock"><div id="goldPanel">'); j = s.index('<div id="heroSwitch"></div></div>', i)
s = s[:i] + '<div id="leftDock">' + s[j:]
rep("""$('.goldBox').addEventListener('click', ev => {
  ev.stopPropagation(); const h = viewHero(); if(!h || !mine(h.id) || !S.runActive) return;
  deselect(); GOLDUI.open = true; GOLDUI.amt = {}; renderGoldSend(); $('#viewer').classList.add('show');
});
$('#viewSwitch').addEventListener('click', ev => {     // Deck/Gems/Gold des anderen Helden anzeigen
  ev.stopPropagation();
  const ids = S.party.filter(mine); if(ids.length < 2) return;
  S.viewOverride = ids[(ids.indexOf(viewHero().id) + 1) % ids.length];
  updateCounters();
});
""", "")
rep("""  $('#goldNo').textContent = v.gold;
  $('#gemNo').textContent = v.gems.length;
  $('#deckNo').textContent = v.deck.length;
  const many = (S.party || []).filter(mine).length > 1;
  $('#goldWho').textContent = many ? v.name : '';
  $('#viewSwitch').style.display = many && S.runActive ? '' : 'none';
  $('#leftDock').classList.toggle('idle', !S.runActive);""",
"""  $('#leftDock').classList.toggle('idle', !S.runActive);
  if(viewerOpen() && INV.open) showInventory();                      // offenes Inventar aktuell halten""")

# 4) Vanished nur mit Karten zeigen, End-Turn ohne Untertitel
rep("  $('#vanishCount').textContent = h ? (h.vanished || []).length : 0;",
    "  $('#vanishCount').textContent = h ? (h.vanished || []).length : 0;\n  { const nv = !h || !(h.vanished || []).length; $('#vanishPile').classList.toggle('none', nv); $('#stage').classList.toggle('novanish', nv); }   // leer: Vanished weg, Draw/Discard rücken mittig über End Turn")
rep("#vanishPile{right:28px}", "#vanishPile{right:28px}\n#vanishPile.none{display:none}\n#drawPile,#discardPile{transition:right .25s ease}\n#stage.novanish #drawPile{right:108px !important}#stage.novanish #discardPile{right:42px !important}")
rep("  btn.innerHTML = S.phase !== 'hero' ? `End Turn<small>Space</small>`\n    : myOpen.length ? `End Turn<small>${myOpen.length > 1 ? 'all your heroes, ' : ''}Space</small>`",
    "  btn.innerHTML = S.phase !== 'hero' ? `End Turn`\n    : myOpen.length ? `End Turn`")
rep('<button id="endTurn">End Turn<small>Space</small></button>', '<button id="endTurn" title="End your turn (Space)">End Turn</button>')

# 5) Shop: kein Reroll mehr
rep("""    <button class="shx-btn" id="shopReroll" ${h.gold < rc ? 'disabled' : ''} title="New offers for this shop">Reroll offers<small>${coinIcon} ${rc} Gold</small></button>\n""", "")
rep("  $('#shopReroll').onclick = () => { if(h.gold >= shopRerollCost(p) && !busy()) dispatch({t:'shopreroll', h:h.id}); };\n", "")

# 6) Glossar ins Menü
rep('<button id="glossBtn" class="hudBtn" title="Glossary: all cards, gems and status effects">Glossary</button>', '')
rep('      <button class="mbtn" id="mResume">Resume</button>\n      <button class="mbtn" id="mOptions">Options</button>',
    '      <button class="mbtn" id="glossBtn">Glossary</button>\n      <button class="mbtn" id="mOptions">Options</button>')
rep("$('#glossBtn').addEventListener('click', ev => { ev.stopPropagation();          // im Run: direkt die Karten der eigenen Spezialisierung\n",
    "$('#glossBtn').addEventListener('click', ev => { ev.stopPropagation(); if(menuOpen()) closeMenu();   // aus dem Menü: im Run direkt die Karten der eigenen Spezialisierung\n")
# 9) Resume weg
rep("$('#mResume').addEventListener('click', closeMenu);\n", "$('#menu').addEventListener('click', ev => { if(ev.target.id === 'menu') closeMenu(); });   // Klick daneben schließt das Menü\n")

# 7) Bag + Deck = Inventar
rep("""    <div><button id="gemBtn" class="hudBtn" title="Your bag: Gold and gems">Bag <span id="gemNo">0</span></button>
    <button id="deckBtn" class="hudBtn" title="View your whole deck">Deck <span id="deckNo">10</span></button></div>""",
    """    <div><button id="invBtn" class="hudBtn" title="Inventory: Gold, gems and deck of every hero (I)">Inventory</button></div>""")
rep("""$('#deckBtn').addEventListener('click', ev => { ev.stopPropagation(); const h = viewHero(); if(h) showDeckViewer(h); });
$('#gemBtn').addEventListener('click', ev => { ev.stopPropagation(); showBag(); });""",
"""$('#invBtn').addEventListener('click', ev => { ev.stopPropagation(); INV.id = null; showInventory(); });
/* Inventar (früher Bag + Deck): Reiter pro Held, Gold (+ verschicken), Gems, Deck */
const INV = {open:false, id:null};
function showInventory(){
  if(!S.heroes || !heroList().length) return;
  const L = heroList(), own = L.filter(x => mine(x.id));
  let h = INV.id && S.heroes[INV.id]; if(!h) h = viewHero() || own[0] || L[0]; INV.id = h.id;
  if(mine(h.id)) S.viewOverride = h.id;
  deselect(); GOLDUI.open = false; INV.open = true; setViewBack(null);
  $('#vTitle').textContent = `${h.name} – Inventory`;
  $('#vNote').textContent = mine(h.id) ? 'Gold, unused gems and the whole deck. Gems can be socketed into cards after a victory.' : `${h.name} belongs to ${pName(S.roles[h.id])} – view only.`;
  const tabs = L.length > 1 ? `<div class="inv-tabs">${L.map(x => `<button class="inv-tab ${x === h ? 'on' : ''} ${mine(x.id) ? '' : 'other'}" data-id="${x.id}">${heroPortrait(x.id, 24, true)}<span>${x.name}</span></button>`).join('')}</div>` : '';
  const canSend = mine(h.id) && S.runActive && L.some(o => o !== h);
  const g = $('#vGrid');
  g.innerHTML = `${tabs}<div class="bag-gold"><span class="goldtxt">${coinIcon}${h.gold} Gold</span>${canSend ? '<button class="mbtn" id="bagSend">Send Gold</button>' : ''}</div>
    <div class="ghead">Gems (${h.gems.length})</div>` + (h.gems.length ? sortGems(h.gems).map(x => gemTileHTML(x)).join('') : '<div class="vempty">No unused gems.</div>')
    + `<div class="vsec">Deck (${h.deck.length})</div>`;
  sortCards(h.deck).forEach(c => g.appendChild(detailCard(c)));
  g.querySelectorAll('.inv-tab').forEach(b => b.onclick = e => { e.stopPropagation(); INV.id = b.dataset.id; showInventory(); });
  const b = g.querySelector('#bagSend'); if(b) b.onclick = e => { e.stopPropagation(); INV.open = false; GOLDUI.open = true; GOLDUI.amt = {}; renderGoldSend(); };
  $('#viewer').classList.add('show');
}
""")
rep("  setViewBack(() => showBag(), 'Bag');", "  setViewBack(() => showInventory(), 'Inventory');")
rep("const hideViewer = () => { $('#viewer').classList.remove('show'); hideKeywords(); GOLDUI.open = false; setViewBack(null); };",
    "const hideViewer = () => { $('#viewer').classList.remove('show'); hideKeywords(); GOLDUI.open = false; INV.open = false; setViewBack(null); };")
rep("function showViewer(title, cards, note){\n  deselect();", "function showViewer(title, cards, note){\n  deselect(); INV.open = false;")
# Taste I öffnet das Inventar
rep("  else if(k === 'escape'){ if(S.selected !== null) deselect(); else openMenu(); }",
    "  else if(k === 'escape'){ if(S.selected !== null) deselect(); else openMenu(); }\n  else if(k === 'i' && S.runActive){ INV.id = null; showInventory(); }")

# 10) Heldenwahl: kein „Add to team“/„Remove“ (Ziehen und das kleine x reichen)
rep("""  if(t && t.owner !== me){ act = `<button class="mbtn" disabled>Taken</button>`; why = `${pName(t.owner)} plays this ${HEROES[vCls].name}.`; }
  else if(t){ act = `<button class="mbtn danger" data-act="remove" data-cls="${hk}">Remove</button>`; why = coop ? 'This is your hero.' : 'In your team.'; }
  else if(n >= 4){ act = `<button class="mbtn" disabled>Team is full</button>`; why = 'At most 4 heroes – remove one first.'; }
  else if(!freeK){ act = `<button class="mbtn" disabled>Class limit</button>`; why = `At most 2 heroes per class – remove a ${HEROES[vCls].name} first.`; }
  else { act = `<button class="mbtn gobtn" data-act="pick" data-cls="${freeK}" data-spec="${vSpec}">Add to team</button>`;
    if(vks.length) why = `A second ${HEROES[vCls].name} – every subclass only once.`; }""",
"""  act = '';                                                           // Hinzufügen per Ziehen, Entfernen über das kleine x am Teamplatz
  if(t && t.owner !== me) why = `Taken – ${pName(t.owner)} plays this ${HEROES[vCls].name}.`;
  else if(t) why = coop ? '✓ This is your hero.' : '✓ In your team.';
  else if(n >= 4) why = 'Team is full – remove a hero first.';
  else if(!freeK) why = `Class limit – at most 2 heroes per class.`;
  else why = vks.length ? `Drag it into a team slot – a second ${HEROES[vCls].name}, every subclass only once.` : 'Drag it into a team slot to add it.';""")

# 11) Cancel streichen, wo Klick daneben oder Esc schließt
rep('<div class="cf-btns"><button id="cfNo" class="skip">Cancel</button><button id="cfYes">Socket</button></div>',
    '<div class="cf-btns"><button id="cfNo" class="skip" style="display:none">Cancel</button><button id="cfYes">Socket</button></div>')
rep("$('#cfNo').addEventListener('click', () => $('#confirm').classList.remove('show'));",
    "$('#cfNo').addEventListener('click', () => $('#confirm').classList.remove('show'));\n$('#confirm').addEventListener('click', ev => { if(ev.target.id === 'confirm') $('#cfNo').click(); });   // Klick daneben = abbrechen")
rep('<div class="mrow"><button class="mbtn" id="mcNo">Cancel</button><button class="mbtn danger" id="mcYes"></button></div>',
    '<div class="mrow"><button class="mbtn" id="mcNo" style="display:none">Cancel</button><button class="mbtn danger" id="mcYes"></button></div>')
# Auswahlfenster im Kampf: Esc oder Klick daneben schließt
rep("/* Drunk Master: beim Ausspielen eine Option wählen */\nfunction playDispatch(a){",
"""/* Fenster ohne Cancel-Knopf: Esc oder Klick daneben schließt */
function dismissable(box, onClose){
  const esc = ev => { if(ev.key === 'Escape'){ ev.stopImmediatePropagation(); ev.preventDefault(); close(); } };
  const close = () => { removeEventListener('keydown', esc, true); if(box.isConnected){ box.remove(); onClose && onClose(); } };
  addEventListener('keydown', esc, true);
  box.addEventListener('click', ev => { if(ev.target === box){ ev.stopPropagation(); close(); } });
  new MutationObserver((m, o) => { if(!box.isConnected){ removeEventListener('keydown', esc, true); o.disconnect(); } }).observe(box.parentNode || document.body, {childList:true});
  return close;
}
/* Drunk Master: beim Ausspielen eine Option wählen */
function playDispatch(a){""")
rep("""      <button class="op-cancel">Cancel</button></div>`;
    $('#stage').appendChild(box);
    box.querySelectorAll('.op-btn').forEach(b => b.onclick = ev => { ev.stopPropagation(); box.remove(); dispatch({...a, replace:+b.dataset.id}); });
    box.querySelector('.op-cancel').onclick = ev => { ev.stopPropagation(); box.remove(); deselect(); };""",
"""      </div>`;
    $('#stage').appendChild(box); dismissable(box, deselect);
    box.querySelectorAll('.op-btn').forEach(b => b.onclick = ev => { ev.stopPropagation(); box.remove(); dispatch({...a, replace:+b.dataset.id}); });""", 2)
rep("""      <button class="op-cancel">Cancel</button></div>`;
    $('#stage').appendChild(box);
    box.querySelectorAll('.op-btn').forEach(b => b.onclick = ev => { ev.stopPropagation(); if(b.disabled) return; box.remove(); dispatch({...a, opt:b.dataset.id}); });
    box.querySelector('.op-cancel').onclick = ev => { ev.stopPropagation(); box.remove(); deselect(); };""",
"""      </div>`;
    $('#stage').appendChild(box); dismissable(box, deselect);
    box.querySelectorAll('.op-btn').forEach(b => b.onclick = ev => { ev.stopPropagation(); if(b.disabled) return; box.remove(); dispatch({...a, opt:b.dataset.id}); });""")
rep("""    <button class="op-cancel">Cancel</button></div>`;
  $('#stage').appendChild(box);
  const done = id => { box.remove(); removeEventListener('keydown', key, true); if(id) dispatch({...a, opt:id}); else deselect(); };""",
"""    </div>`;
  $('#stage').appendChild(box);
  const done = id => { box.remove(); removeEventListener('keydown', key, true); if(id) dispatch({...a, opt:id}); else deselect(); };
  box.addEventListener('click', ev => { if(ev.target === box){ ev.stopPropagation(); done(null); } });""")
rep("  box.querySelector('.op-cancel').onclick = ev => { ev.stopPropagation(); done(null); };\n", "")
# Soulbinder-Auswahl
rep('<div class="sp-btns"><button class="mbtn" id="spCancel">Cancel</button><button class="mbtn" id="spOk"', '<div class="sp-btns"><button class="mbtn" id="spOk"')
rep("    box.querySelector('#spCancel').onclick = ev => { ev.stopPropagation(); box.remove(); deselect(); };\n", "")
rep("  render();\n  $('#stage').appendChild(box);\n}\n\n/* ---------- Soulbinder-Modelle", "  render();\n  $('#stage').appendChild(box); dismissable(box, deselect);\n}\n\n/* ---------- Soulbinder-Modelle")
# Upgrade-Vorschau
rep('<div class="mrow"><button class="mbtn" id="uppNo">Cancel</button><button class="mbtn" id="uppYes">Upgrade</button></div>', '<div class="mrow"><button class="mbtn" id="uppYes">Upgrade</button></div>')
rep("""  const close = () => box.remove();
  box.onclick = ev => { ev.stopPropagation(); if(ev.target === box) close(); };
  box.querySelector('#uppNo').onclick = close;""", """  const close = dismissable(box);""")

# Belohnung: Reroll nur zeigen, wenn Tokens da sind; Heldenname nicht dreimal
rep("      <button class=\"mbtn\" id=\"rerollBtn\" ${h.rerolls ? '' : 'disabled'}>Reroll<small>${h.rerolls} Reroll Token${h.rerolls === 1 ? '' : 's'}</small></button>",
    "      ${h.rerolls ? `<button class=\"mbtn\" id=\"rerollBtn\">Reroll<small>${h.rerolls} Reroll Token${h.rerolls === 1 ? '' : 's'}</small></button>` : ''}")
rep("  $('#rerollBtn').onclick = () => {", "  if($('#rerollBtn')) $('#rerollBtn').onclick = () => {")
rep("    <p>${h.name} loots <b class=\"goldtxt\">", "    <p>Loot: <b class=\"goldtxt\">")
rep("    <p><b>Choose a card for ${h.name}'s deck:</b></p>", "    <p><b>Choose a card:</b></p>")
# CSS: Inventar-Reiter
rep('#glossBtn{margin-left:8px}', '')
rep("#vanishPile.none{display:none}", """#vanishPile.none{display:none}
.bag-gold .mbtn{width:auto!important;flex:none;margin:0!important}.bag-gold .goldtxt{white-space:nowrap}
.inv-tabs{grid-column:1/-1;flex-basis:100%;display:flex;gap:8px;flex-wrap:wrap;margin-bottom:6px}
.inv-tab{display:flex;align-items:center;gap:7px;padding:4px 14px 4px 6px;border-radius:22px;border:2px solid #4a3f58;background:#1d1726;color:#e8dcf0;font:700 13px Inter,sans-serif;cursor:pointer}
.inv-tab svg{width:22px;height:auto;max-height:28px}.inv-tab.on{border-color:#ffcf4a;background:#3a2e1a;box-shadow:0 0 10px rgba(255,200,80,.35)}.inv-tab.other span::after{content:' (view only)';font-weight:500;color:#9a90a8;font-size:11px}""")

# Heldenwahl: Positionen als Front / 2. / 3. / Rear
rep("""<b class="hs-pos">${i + 1}</b>""", """<b class="hs-pos">${HS_POS[i]}</b>""")
rep("""<b class="hs-pos" title="${i === 0 ? 'Front' : i === picked.length - 1 ? 'Back' : 'Position ' + (i + 1)}">${i + 1}</b>""", """<b class="hs-pos">${HS_POS[i]}</b>""")
rep(".hs-slot .hs-pos{position:absolute;left:-7px;top:-7px;width:18px;height:18px;border-radius:50%;", ".hs-slot .hs-pos{position:absolute;left:-7px;top:-8px;min-width:18px;height:18px;padding:0 6px;box-sizing:border-box;border-radius:9px;")
rep("function drawHeroSelect(){", "const HS_POS = ['Front', '2.', '3.', 'Rear'];                         // Teamplätze in der Heldenwahl\nfunction drawHeroSelect(){")

# Fenster: „Esc“ nur auf einem Knopf (Back, falls da – sonst Close)
rep('<button id="vClose">Close <small>Esc</small></button>', '<button id="vClose">Close <small>Esc</small></button>')
rep(".bl-affix svg{width:14px!important;height:14px!important}", """.bl-affix svg{width:14px!important;height:14px!important}
#vBack:not([style*="none"]) + #vClose small{display:none}
.biomeLbl .bl-name{display:none}.biomeLbl{margin-top:8px}.biomeLbl .bl-affix{width:30px;height:30px;margin-top:0;border-color:var(--blc,#c8a050);box-shadow:0 0 10px var(--blg,rgba(0,0,0,.7))}.biomeLbl .bl-affix svg{width:18px!important;height:18px!important}""")
# Biom-Name nur noch beim Drübermausen über das Affix-Symbol
rep("""  delete el.dataset.tip;                                             // Affix nur über dem Affix-Symbol, nicht über dem Namen""",
"""  delete el.dataset.tip;                                             // nur das Affix-Symbol ist sichtbar; Biom-Name und Affix im Tooltip
  el.style.setProperty('--blc', B.color); el.style.setProperty('--blg', B.glow);
  const ax = el.querySelector('.bl-affix');
  if(ax){ ax.dataset.tip = `${B.name} – ${A ? A.name : ''}`; ax._tipHtml = `<b style="font-family:${B.font};color:${B.color};font-size:15px">${B.name}</b>${A ? `<div style="margin-top:4px"><b>Affix – ${A.name}:</b> ${A.desc}</div>` : ''}`; }""")

# Restless Dead hatte kein Symbol (SVG.skullIcon fehlte)
rep("const AFFIXES = {", """SVG.skullIcon = '<svg width="24" height="24" viewBox="0 0 24 24"><path d="M12 2.5 Q20 2.5 20 10 Q20 13.5 17.5 15 V18 Q17.5 19.5 16 19.5 H8 Q6.5 19.5 6.5 18 V15 Q4 13.5 4 10 Q4 2.5 12 2.5Z" fill="#e8e0d0" stroke="#3a2a1a" stroke-width="1.2"/><circle cx="8.8" cy="10.5" r="2.3" fill="#2a1a2a"/><circle cx="15.2" cy="10.5" r="2.3" fill="#2a1a2a"/><path d="M12 12.8 L10.9 15 H13.1Z" fill="#2a1a2a"/><path d="M9.5 17 V19.5 M12 17 V19.5 M14.5 17 V19.5" stroke="#3a2a1a" stroke-width="1"/><path d="M3 22 Q6 19 9 21 M21 22 Q18 19 15 21" stroke="#8a6aff" stroke-width="1.6" fill="none"/></svg>';
const AFFIXES = {""")

# Bis zu 3 Helden derselben Oberklasse (jede Subklasse nur einmal): IDs <klasse>, <klasse>2, <klasse>3
rep("const clsOf = id => typeof id === 'string' && id.endsWith('2') ? id.slice(0, -1) : id;   // zweiter Held derselben Klasse: \"knight2\"",
    "const clsOf = id => { if(typeof id !== 'string') return id; const m = /^(.+?)([23])$/.exec(id); return m && typeof HEROES !== 'undefined' && HEROES[m[1]] ? m[1] : id; };   // 2./3. Held derselben Klasse: \"knight2\", \"knight3\"\nconst clsKeys = c => [c, c + '2', c + '3'];")
rep("const teamKeys = () => CLASS_ORDER.flatMap(c => [c, c + '2']);", "const teamKeys = () => CLASS_ORDER.flatMap(clsKeys);")
rep("""  const twin = id.endsWith('2') ? clsOf(id) : id + '2';                    // dieselbe Spec darf es nur einmal geben
  if(NET.assign[twin] && slotConnected(NET.assign[twin]) && NET.specs[twin] === spec) return 'same';""",
"""  if(clsKeys(clsOf(id)).some(tw => tw !== id && NET.assign[tw] && slotConnected(NET.assign[tw]) && NET.specs[tw] === spec)) return 'same';   // dieselbe Spec nur einmal""")
rep("const team = ctx.team, have = [d.cls, d.cls + '2'].find(k => team[k] && team[k].spec === d.spec);", "const team = ctx.team, have = clsKeys(d.cls).find(k => team[k] && team[k].spec === d.spec);")
rep("""      key = !tm[d.cls] ? d.cls : !tm[d.cls + '2'] ? d.cls + '2' : null;
      if(!key) return toast('At most 2 heroes per class.');""", """      key = clsKeys(d.cls).find(k => !tm[k]) || null;
      if(!key) return toast('Every subclass only once.');""")
rep("const cls = row.dataset.cls, ks = [cls, cls + '2'].filter(k => team[k]), t = ks.length ? team[ks[0]] : null;", "const cls = row.dataset.cls, ks = clsKeys(cls).filter(k => team[k]), t = ks.length ? team[ks[0]] : null;")
rep("'In team ×2'", "`In team ×${ks.length}`")
rep("b.classList.toggle('locked', ks.length >= 2 && !here);", "b.classList.toggle('locked', ks.length >= 3 && !here);")
rep("const vks = [vCls, vCls + '2'].filter(k => team[k]), hk = vks.find(k => team[k].spec === vSpec), t = hk && team[hk];", "const vks = clsKeys(vCls).filter(k => team[k]), hk = vks.find(k => team[k].spec === vSpec), t = hk && team[hk];")
rep("const freeK = !team[vCls] ? vCls : !team[vCls + '2'] ? vCls + '2' : null;", "const freeK = clsKeys(vCls).find(k => !team[k]) || null;")
rep("else if(!freeK) why = `Class limit – at most 2 heroes per class.`;", "else if(!freeK) why = 'Every subclass only once.';")
rep("why = vks.length ? `Drag it into a team slot – a second ${HEROES[vCls].name}, every subclass only once.` : 'Drag it into a team slot to add it.';",
    "why = vks.length ? `Drag it into a team slot – another ${HEROES[vCls].name}, every subclass only once.` : 'Drag it into a team slot to add it.';")

# Soulcrafted-Abzeichen als ::before – ::after der Handkarten ist die Hover-Trefferfläche (120px darunter), sonst erbt sie Rahmen/Hintergrund des Abzeichens (oranger Kasten unter der Karte)
rep('.card.crafted::after{content:"✦ Soulcrafted";', '.card.crafted::before{content:"✦ Soulcrafted";z-index:3;pointer-events:none;')
# Glossar: Vorschau einer erschaffenen Soulforger-Karte (Hover „Creates: …“) zählt nicht als gesehen
rep("st.appendChild(pv);\n    const bx = list.length", "st.appendChild(pv);\n    const bx = list.length")
rep("pv.innerHTML = `<div class=\"kwpt\">${fu ? 'Follow up' : 'Creates'}: ${CARDS[made].name}</div>`; pv.appendChild(makeCard(",
    "pv.innerHTML = `<div class=\"kwpt\">${fu ? 'Follow up' : 'Creates'}: ${CARDS[made].name}</div>`; CD_BUILD = !fu && !!CARDS[made].crafted; try { pv.appendChild(makeCard(")
rep(": {key:made, gems:[]}));\n    st.appendChild(pv);", ": {key:made, gems:[]})); } finally { CD_BUILD = false; }\n    st.appendChild(pv);")
# Einmalige Bereinigung: Soulforger-Karten, die nur über die Hover-Vorschau als „gesehen“ markiert wurden
rep("const SEEN = new Set(storedSeen());", "const SEEN = new Set(storedSeen());\ntry { if(!localStorage.getItem('dc-seen-fix1')){ const L = storedSeen().filter(k => !(CARDS[k] && CARDS[k].crafted)); localStorage.setItem(SEEN_KEY, JSON.stringify(L)); SEEN.clear(); L.forEach(k => SEEN.add(k)); localStorage.setItem('dc-seen-fix1', '1'); } } catch(e){}")
# Glossar Soulforger: Tailored Gifts immer sichtbar (ohne „gesehen“ zu markieren)
rep("    w.appendChild(glossCard(k));", "    if(gifts.has(k)){ CD_BUILD = true; try { w.appendChild(detailCard({key:k, gems:[]})); } finally { CD_BUILD = false; } }   // Tailored Gifts: immer offen\n    else w.appendChild(glossCard(k));")
# Alte Gifts entfernter Specs (Fire/Ice/Storm) nicht im Glossar
rep("gl = order.filter(k => gifts.has(k));", "gl = order.filter(k => gifts.has(k) && forWhom(k));   // nur Gifts existierender Subklassen")
# Koop: Spielername unter dem Helden sichtbar, im Stil der Gegnernamen (Heldenname/Spec bleiben verborgen)
rep(".unit.player .uname{display:none}   /* keine Klassen-/Spec-Namen unter den Helden */",
    ".unit.player .uname{font-size:0;margin-top:2px}   /* keine Klassen-/Spec-Namen unter den Helden, nur der Spielername (Koop) */\n.unit.player .uname .specname{display:none}\n.unit.player .uname .who{font:700 13px Cinzel,serif;margin-top:0;opacity:1;text-shadow:0 1px 2px #000,0 0 6px rgba(0,0,0,.8)}")
exec(open('/home/claude/ev2/gx.py').read())
exec(open('/home/claude/ev2/ui2.py').read())
exec(open('/home/claude/ev2/anim.py').read())
exec(open('/home/claude/ev2/sfx.py').read())
exec(open('/home/claude/ev2/fx3.py').read())
exec(open('/home/claude/ev2/sfx2.py').read())
exec(open('/home/claude/ev2/btn.py').read())
exec(open('/home/claude/ev2/fx4.py').read())
exec(open('/home/claude/ev2/atk.py').read())
exec(open('/home/claude/ev2/atk2.py').read())
exec(open('/home/claude/ev2/cel.py').read())
exec(open('/home/claude/ev2/dbf.py').read())
exec(open('/home/claude/ev2/misc29.py').read())
exec(open('/home/claude/ev2/idle.py').read())
exec(open('/home/claude/ev2/sndsoft.py').read())
exec(open('/home/claude/ev2/title.py').read())
exec(open('/home/claude/ev2/druidfx.py').read())
exec(open('/home/claude/ev2/affix.py').read())
exec(open('/home/claude/ev2/impactsync.py').read())
exec(open('/home/claude/ev2/fxtone.py').read())
exec(open('/home/claude/ev2/snd2.py').read())
exec(open('/home/claude/ev2/barbfx.py').read())
exec(open('/home/claude/ev2/fx5.py').read())
exec(open('/home/claude/ev2/warrior.py').read())
exec(open('/home/claude/ev2/poison.py').read())
exec(open('/home/claude/ev2/misc2911.py').read())
exec(open('/home/claude/ev2/oldmodels.py').read())
open(P, 'w').write(s)
exec(open('/home/claude/ev2/hs_redesign.py').read())
print('ok')
