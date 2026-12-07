# Elemental Cataclysm neu (29.11. abends): beim Ausspielen Feuer, Eis oder Blitz wählen – die Karte wird zu diesem Element.
R("""  ecataclysm:    {name:'Elemental Cataclysm', rarity:'legendary', cost:5, type:'attack', dmg:10, hits:2, aoe:true, critIf:'frozen', ax:{cata:1}, up:{dmg:4}, upText:'14 + 14 damage',
    txt:() => ['The first hit is Fire, the second Lightning damage.']},""",
  """  ecataclysm:    {name:'Elemental Cataclysm', rarity:'legendary', cost:5, type:'attack', elIcon:'fused', ax:{cata:1, needT:1, cF:60, cFb:2, cLmin:2, cLmax:20, cLh:5, cI:20}, up:{ax:{cF:15, cLmin:1, cLmax:5, cI:5}}, upText:'75 / 3–25 / 25 damage',
    txt:(s, x, b) => [`<b style="color:#ff8a3a">Fire</b>: ${m2v(x.cF + (x.cataAdd || 0), b('cF'))} to ALL, +${x.cFb}/Burn.<br><b style="color:#ffd84a">Lightning</b>: ${x.cLh}× <span style="white-space:nowrap"><b${x.cataAdd ? ' class="up"' : ''}>${x.cLmin + (x.cataAdd || 0)}–${x.cLmax + 2 * (x.cataAdd || 0)}</b></span> splash.<br><b style="color:#8fe0ff">Ice</b>: ${m2v(x.cI + (x.cataAdd || 0), b('cI'))} + Freeze, ×5 if Frozen.${s.bonusRange ? `<br><b class="up">+0–${s.bonusRange}</b> damage per hit.` : ''}`]},""")
R("  const x = s.ax || {};\n  if(target && !target.hero){ MX.tBurn",
  """  if(s.ax && s.ax.cata){                                                 // Elemental Cataclysm: gewähltes Element
    const A = s.ax, el = S.playOpt === 'cIce' ? 'ice' : S.playOpt === 'cLight' ? 'light' : 'fire';
    const gD = (A.cataAdd || 0) + (s.dmg || 0), gH = Math.max(0, (s.hits || 1) - 1), gX = s.extra || 0;   // Edelstein-Boni (Karte selbst hat keinen Grundschaden)
    s.ax = {...A, cata:0, cataEl:el}; d = {...d, el}; MX.el = el; s.critIf = null; s.random = false; s.aoe = false; s.dmgMin = s.dmgMax = 0;
    if(el === 'fire'){ s.dmg = A.cF + gD; s.hits = 1 + gH; s.aoe = true; s.extra = 0; s.atkType = 'aoe'; }
    else if(el === 'light'){ s.dmgMin = A.cLmin; s.dmgMax = A.cLmax + 2 * gD; s.dmg = A.cLmin + gD; s.hits = A.cLh + gH; s.extra = 2 + gX; s.atkType = 'splash'; }
    else { s.dmg = A.cI + gD; s.hits = 1 + gH; s.extra = gX; s.atkType = gX ? 'splash' : null; }
  }
  const x = s.ax || {};
  if(target && !target.hero){ MX.tBurn""")
R("function m2HitAdd(h, s, t, MX, k){\n  if(!MX) return 0;\n  const x = s.ax || {}, M = h.m2 || {};",
  "function m2HitAdd(h, s, t, MX, k){\n  if(!MX) return 0;\n  const x = s.ax || {}, M = h.m2 || {};\n  if(x.cataEl === 'fire' && t.status.burn) MX.cataB = (x.cFb || 2) * t.status.burn; else MX.cataB = 0;")
R("""  if(MX.first){ a += MX.focusDmg + MX.emp + MX.fireDmg; }""", """  if(MX.first){ a += MX.focusDmg + MX.emp + MX.fireDmg; }
  if(MX.cataB) a += MX.cataB;                                                      // Cataclysm (Feuer): +2 pro Burn""")
R("""  const ln = MX.el === 'light' || (x.cata && k === 1), fire = MX.el === 'fire' || (x.cata && k === 0);
  let p = 0;""", """  const ln = MX.el === 'light' || (x.cata && k === 1), fire = MX.el === 'fire' || (x.cata && k === 0);
  let p = 0;
  if(x.cataEl === 'ice' && MX.tFrozen && t === MX.target0) p += 400;          // Cataclysm (Eis): schon gefroren → ×5""")
R("""async function m2Post(h, c, s, d, MX, target, recipient){
  const x = s.ax || {}, M = h.m2 || {};
  const tgt = target && !target.hero && !target.dead ? target : null;""", """async function m2Post(h, c, s, d, MX, target, recipient){
  const x = s.ax || {}, M = h.m2 || {};
  const tgt = target && !target.hero && !target.dead ? target : null;
  if(x.cataEl === 'ice' && tgt && !tgt.frozen && !tgt.freezeCD && !tgt.ccImmune && !tgt.mindStun){ tgt.frozen = true; try { gxDebuffFx(tgt, 'frozen', 60); } catch(e){} floatText(tgt, 'Frozen!', 'ice-f'); updateUnit(tgt); await sleep(200); }""")
R("m2StatsHook(c, s, d);", "m2StatsHook(c, s, d); if(s.ax && s.ax.cata){ s.style = c.upgraded ? 'cataUp' : 'cata'; if(s.dmg){ s.ax = {...s.ax, cataAdd:(s.ax.cataAdd || 0) + s.dmg}; s.dmg = 0; s.dmgMax = 0; } }")
R("DRUNK_OPTS.both = [...DRUNK_OPTS.def, ...DRUNK_OPTS.off];", """DRUNK_OPTS.both = [...DRUNK_OPTS.def, ...DRUNK_OPTS.off];
DRUNK_OPTS.cata = [{id:'cFire', name:'Fire', text:'60 damage to ALL enemies, +2 per Burn.'}, {id:'cIce', name:'Ice', text:'20 damage and Freeze the target. Already Frozen: ×5 damage.'}, {id:'cLight', name:'Lightning', text:'5× 2–20 damage, splashes.'}];
DRUNK_OPTS.cataUp = [{id:'cFire', name:'Fire', text:'75 damage to ALL enemies, +2 per Burn.'}, {id:'cIce', name:'Ice', text:'25 damage and Freeze the target. Already Frozen: ×5 damage.'}, {id:'cLight', name:'Lightning', text:'5× 3–25 damage, splashes.'}];""")
# Kosten-Kugel: verschmolzenes Elementsymbol
R("${d.el ? ' m2c' : ''}", "${d.el || d.elIcon ? ' m2c' : ''}")
R("${d.el ? M2_COST[d.el] + `<span>${s.cost}</span>` : s.cost}", "${d.el || d.elIcon ? M2_COST[d.el || d.elIcon] + `<span>${s.cost}</span>` : s.cost}")
R("const M2_COST = {", """const M2_COST = {
  fused: `<svg viewBox="0 0 44 44"><defs><radialGradient id="m2fuC" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffffff"/><stop offset=".45" stop-color="#ffe8b0"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></radialGradient></defs>
    <path d="M22 22 L22 1 A21 21 0 0 1 40.2 32.5Z" fill="#ff6a1a"/><path d="M22 22 L40.2 32.5 A21 21 0 0 1 3.8 32.5Z" fill="#3aa8ff"/><path d="M22 22 L3.8 32.5 A21 21 0 0 1 22 1Z" fill="#e8b818"/>
    <path d="M29 9 Q35 14 33 20 Q31 24 28 23 Q30 18 26 14 Q27 11 29 9Z" fill="#ffd84a" opacity=".9"/>
    <path d="M22 30 L26 34 L22 39 L18 34Z" fill="#e8fbff" opacity=".95"/>
    <path d="M12 10 L16 16 L13 17 L17 23" stroke="#fff6b0" stroke-width="2.2" fill="none" stroke-linejoin="round"/>
    <path d="M22 22 Q30 16 32 28 M22 22 Q14 30 8 22 M22 22 Q22 12 13 9" stroke="#fff" stroke-width="1.6" fill="none" opacity=".85"/>
    <circle cx="22" cy="22" r="7" fill="url(#m2fuC)"/><circle cx="22" cy="22" r="21" fill="none" stroke="#fff3c8" stroke-width="2"/></svg>`,""")
# Mine-Event: Abstimm-Kugeln über „Dig on“ wurden vom overflow:hidden abgeschnitten – Risse selbst clippen, Knopf nicht mehr
R("</head>", "<style>.ev2-obj.digbtn{overflow:visible}.ev2-obj.digbtn .ev2-cracks{border-radius:inherit;clip-path:inset(0 round 16px)}</style></head>")
# Auswahl als Karten: drei Anzeige-Karten (nur für das Auswahlfenster, nie im Pool)
R("  avatarel:     {name:'Avatar of the Elements',", """  ecata_fire:   {name:'Elemental Cataclysm', rarity:'legendary', custom:true, basic:true, token:true, noPool:true, el:'fire', cost:5, type:'attack', dmg:60, aoe:true, up:{dmg:15}, upText:'75 damage', txt:() => ['+2 damage per Burn on each enemy.']},
  ecata_light:  {name:'Elemental Cataclysm', rarity:'legendary', custom:true, basic:true, token:true, noPool:true, el:'light', cost:5, type:'attack', dmgMin:2, dmgMax:20, hits:5, atk:'splash', up:{dmgMin:1, dmgMax:5}, upText:'3–25 damage'},
  ecata_ice:    {name:'Elemental Cataclysm', rarity:'legendary', custom:true, basic:true, token:true, noPool:true, el:'ice', cost:5, type:'attack', dmg:20, up:{dmg:5}, upText:'25 damage', txt:() => ['Freeze the target. If it is already Frozen: ×5 damage.']},
  avatarel:     {name:'Avatar of the Elements',""")
R("  ecataclysm: `${MA.bg('#ffffff', .1)}", """  ecata_fire: `${MA.bg('#ff5a1a', .35)}<path d="M4 48 Q27 0 50 48" fill="#2a1410"/>${MA.flame(27, 31, 1.1)}${MA.flame(13, 39, .5)}${MA.flame(41, 39, .5)}`,
  ecata_light: `${MA.bg('#ffe14a', .3)}<path d="M4 48 Q27 0 50 48" fill="#1a1a2a"/>${MA.bolt(27, 26, 1.1)}${MA.bolt(13, 38, .5, -20)}${MA.bolt(41, 38, .5, 20)}`,
  ecata_ice: `${MA.bg('#8fe8ff', .3)}<path d="M4 48 Q27 0 50 48" fill="#0e1a2a"/>${MA.shard(27, 27, 1.15, 0, '#bff2ff')}${MA.snow(13, 16, .4)}${MA.snow(41, 16, .4)}`,
  ecataclysm: `${MA.bg('#ffffff', .1)}""")
R("  if(st.style === 'both') return dmPickBoth(a, c);", """  if(st.style === 'both') return dmPickBoth(a, c);
  if(st.style === 'cata' || st.style === 'cataUp'){                   // Elemental Cataclysm: Wahl als drei Karten
    const box = document.createElement('div'); box.id = 'optPick'; box.className = 'cataPick';
    box.innerHTML = `<div class="op-inner cata-inner"><h3>Elemental Cataclysm – choose an element</h3><div class="cata-row"></div></div>`;
    const row = box.querySelector('.cata-row'), opts = [['cFire', 'ecata_fire'], ['cIce', 'ecata_ice'], ['cLight', 'ecata_light']];
    const pb = CD_BUILD; CD_BUILD = true;
    opts.forEach(([id, key], k) => { const w = document.createElement('div'); w.className = 'cata-opt'; w.dataset.id = id;
      const el = makeCard({id:'cata' + k, key, upgraded:!!c.upgraded, gems:(c.gems || []).map(g => ({...g})), rune:c.rune, foil:c.foil, bonusDmg:c.bonusDmg}); w.appendChild(el); w.insertAdjacentHTML('beforeend', `<span class="cata-key">${k + 1}</span>`); row.appendChild(w); });
    CD_BUILD = pb;
    $('#stage').appendChild(box); row.querySelectorAll('.card').forEach(el => { try { fitCardDesc(el); } catch(e){} });
    const done = id => { box.remove(); removeEventListener('keydown', key, true); if(id) dispatch({...a, opt:id}); else deselect(); };
    box.addEventListener('click', ev => { if(ev.target === box){ ev.stopPropagation(); done(null); } });
    const key = ev => { const n = +ev.key; if(n >= 1 && n <= 3){ ev.preventDefault(); ev.stopPropagation(); done(opts[n - 1][0]); } if(ev.key === 'Escape'){ ev.stopPropagation(); done(null); } };
    addEventListener('keydown', key, true);
    row.querySelectorAll('.cata-opt').forEach(w => w.onclick = ev => { ev.stopPropagation(); done(w.dataset.id); });
    return;
  }""")
R("</head>", "<style>#optPick.cataPick .cata-inner{max-width:none;width:auto;padding:22px 30px 26px}#optPick.cataPick .cata-row{display:flex;gap:26px;justify-content:center;margin-top:14px}#optPick.cataPick .cata-opt{position:relative;cursor:pointer;transition:transform .15s,filter .15s}#optPick.cataPick .cata-opt:hover{transform:translateY(-8px) scale(1.04);filter:drop-shadow(0 0 14px rgba(255,210,120,.55))}#optPick.cataPick .cata-opt .card{pointer-events:none}#optPick.cataPick .cata-key{position:absolute;left:50%;bottom:-26px;transform:translateX(-50%);font:700 13px Inter,sans-serif;color:#c8b48a}</style></head>")

# Edelsteine: Elemental Cataclysm zählt als Angriff mit Schaden (Grundschaden kommt erst mit der Wahl)
R("  const d = CARDS[c.key], t = GEM_TYPES[g.type];\n  if(c.gems.length >= slotsOf(d.rarity)) return 'No free slot';",
  "  const d = CARDS[c.key].ax && CARDS[c.key].ax.cata ? {...CARDS[c.key], dmg:20} : CARDS[c.key], t = GEM_TYPES[g.type];\n  if(c.gems.length >= slotsOf(d.rarity)) return 'No free slot';")
# Elemental Fusion zählt für Edelsteine als Angriff: Schaden-Gem erhöht den Fusions-Treffer, Radius fusioniert auch die Nachbarn
R("  const d = CARDS[c.key].ax && CARDS[c.key].ax.cata ? {...CARDS[c.key], dmg:20} : CARDS[c.key], t = GEM_TYPES[g.type];",
  "  const d = CARDS[c.key].ax && (CARDS[c.key].ax.cata || CARDS[c.key].ax.efuse) ? {...CARDS[c.key], dmg:20} : CARDS[c.key], t = GEM_TYPES[g.type];")
R("m2StatsHook(c, s, d); if(s.ax && s.ax.cata){ s.style = c.upgraded ? 'cataUp' : 'cata'; if(s.dmg){ s.ax = {...s.ax, cataAdd:(s.ax.cataAdd || 0) + s.dmg}; s.dmg = 0; s.dmgMax = 0; } }",
  "m2StatsHook(c, s, d); if(s.ax && s.ax.cata){ s.style = c.upgraded ? 'cataUp' : 'cata'; if(s.dmg){ s.ax = {...s.ax, cataAdd:(s.ax.cataAdd || 0) + s.dmg}; s.dmg = 0; s.dmgMax = 0; } } if(s.ax && s.ax.efuse && s.dmg){ s.ax = {...s.ax, fuseAdd:(s.ax.fuseAdd || 0) + s.dmg}; s.dmg = 0; s.dmgMax = 0; }")
R("    txt:(s, x, b) => [`Consume all Burn and Ice on the target. Deal ${m2v(x.efuse, b('efuse'))} damage for each stack consumed.`]},",
  "    txt:(s, x, b) => [`Consume all Burn and Ice on the target. Deal ${m2v(x.efuse, b('efuse'))} damage for each stack consumed${x.fuseAdd ? `, <b class=\"up\">+${x.fuseAdd}</b> damage` : ''}.`, s.extra > 0 ? `<b class=\"up\">Also fuses ${s.extra} nearby enem${s.extra > 1 ? 'ies' : 'y'}.</b>` : '']},")
R("""  if(x.efuse && tgt){
    const n = (tgt.status.burn || 0) + (tgt.status.ice || 0);
    delete tgt.status.burn; delete tgt.status.ice; updateUnit(tgt);
    if(n){ floatText(tgt, 'Fusion!', 'crit-f'); dealDamage(tgt, n * x.efuse); if(tgt.hp <= 0) killEnemy(tgt); await sleep(250); }
  }""", """  if(x.efuse && tgt){
    let fuseLeeched = 0;   // Vampir-Edelstein: Heilung pro Fusion, gedeckelt
    for(const ft of [tgt, ...(s.extra > 0 ? withNeighbors(tgt, s.extra).filter(e => e !== tgt) : [])]){   // Radius: Nachbarn auch fusionieren
      if(ft.dead) continue;
      const n = (ft.status.burn || 0) + (ft.status.ice || 0);
      delete ft.status.burn; delete ft.status.ice; updateUnit(ft);
      const v = n * x.efuse + (n || x.fuseAdd ? (x.fuseAdd || 0) : 0);
      if(v){ floatText(ft, 'Fusion!', 'crit-f'); const hp0 = ft.hp; dealDamage(ft, v); const dealt = hp0 - Math.max(0, ft.hp); if(s.leech && dealt > 0 && fuseLeeched < s.leechCap){ const lx = Math.min(s.leech, s.leechCap - fuseLeeched); fuseLeeched += lx; heal(h, lx); } if(ft.hp <= 0) killEnemy(ft); await sleep(250); }
    }
  }""")
