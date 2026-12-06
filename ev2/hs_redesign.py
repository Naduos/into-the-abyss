# Heldenwahl neu (28.11.): Klassen aufklappen, schlanke Kacheln, kompaktes Startdeck, Aufstellungsleiste, weniger Rahmen
P = '/home/claude/ev2/game_before_ev2.html'
s = open(P).read()
def rep(a, b, cnt=1):
    global s
    n = s.count(a); assert n == cnt, (a[:90], n); s = s.replace(a, b)

# --- Aufbau links: Klassenzeilen mit Mini-Avataren, aufklappbar
rep("""        <div class="hs-row" data-cls="${cls}"><div class="hs-cls">${HEROES[cls].name}<small></small></div>${SPECS[cls].map(sp => `
          <button class="hs-tile" data-view="${cls}:${sp.id}" style="--sc:${sp.color}">
            <span class="hs-art">${specSvg(cls, sp.id)}</span>
            <span class="hs-txt"><b>${sp.name}</b><span class="hs-badges">${roleBadges(sp.id)}</span></span>
            <em class="hs-flag"></em></button>`).join('')}</div>`).join('')}</div>""",
"""        <div class="hs-row" data-cls="${cls}"><div class="hs-cls"><span class="hs-cname">${HEROES[cls].name}</span>
          <span class="hs-minis">${SPECS[cls].map(sp => `<button class="hs-mini" data-view="${cls}:${sp.id}" data-spec="${sp.id}" style="--sc:${sp.color}" data-tip="${sp.name}"><span class="hs-art">${specSvg(cls, sp.id)}</span><span class="mk-r">${rolesOf(sp.id).map(r => ROLE_ICON[r]).join('')}</span></button>`).join('')}</span><small></small></div></div>`).join('')}</div>""")
rep("""    <div class="hs-detail"><div class="hs-dhead"></div><div class="hs-dbody"></div></div>`;""",
    """    <div class="hs-detail"><div class="hs-dhead"></div><div class="hs-dbody"></div><div class="hs-cprev"></div></div>`;""")
rep("""    const t = ev.target.closest('[data-view],[data-filter],[data-act]'); if(!t || t.disabled || !HSEL.ctx) return;
    const ctx = HSEL.ctx, d = t.dataset;""",
"""    const t = ev.target.closest('[data-view],[data-filter],[data-act],[data-open],[data-more]'); if(!t || t.disabled || !HSEL.ctx) return;
    const ctx = HSEL.ctx, d = t.dataset;
    if(d.open){ HSEL.open = HSEL.open === d.open ? '' : d.open; return drawHeroSelect(); }   // Klasse auf-/zuklappen
    if(d.more !== undefined){ HSEL.more = !HSEL.more; return drawHeroSelect(); }        // Details (ganze Beschreibung + Karten)""")
rep("  hsDragSetup(el);\n  return el;", """  hsDragSetup(el);
  el.addEventListener('mouseover', ev => { const c = ev.target.closest('.hs-dchip'); if(c) hsCardPrev(el, c); });   // Startdeck: Karte beim Drübermausen
  el.addEventListener('mouseout', ev => { const c = ev.target.closest('.hs-dchip'); if(c && !c.contains(ev.relatedTarget)) hsCardPrev(el, null); });
  return el;""")
rep("const HSEL = {view:null, filter:null, team:{}, ctx:null, starting:false, order:[]};",
    """const HSEL = {view:null, filter:null, team:{}, ctx:null, starting:false, order:[], open:undefined, more:false};
const HS_PCOL = {host:'#ffcf4a', g1:'#4ab4ff', g2:'#5ae08a', g3:'#ff7ad6'};   // Farbe je Spieler (Rahmen gewählter Helden)
function hsCardPrev(el, chip){                                       // Vorschau einer Startdeck-Karte neben dem Eintrag
  const box = el.querySelector('.hs-cprev'); if(!box) return;
  if(!chip){ box.classList.remove('on'); box.innerHTML = ''; return; }
  const keepH = S.heroes, keepP = S.party; S.heroes = {}; S.party = [];
  let card; try { card = makeCard({key:chip.dataset.key, gems:[]}); } finally { S.heroes = keepH; S.party = keepP; }
  box.innerHTML = ''; box.appendChild(card); box.classList.add('on');
  const r = chip.getBoundingClientRect(), pr = el.querySelector('.hs-detail').getBoundingClientRect();
  box.style.left = Math.max(8, Math.min(pr.width - 160, r.left - pr.left + r.width / 2 - 75)) + 'px';
  box.style.top = (r.bottom - pr.top + 8) + 'px';
  try { fitCardDesc(card); } catch(e){}
}""")

# --- Zeichnen: offen/zu, Minis, kein HP-Text
rep("""  const [vCls, vSpec] = HSEL.view, sp = specOf(vCls, vSpec);
""", """  const [vCls, vSpec] = HSEL.view, sp = specOf(vCls, vSpec);
""")
rep("""    const txt = !t ? `${HEROES[cls].maxHp} HP` : ks.length > 1""", """    const txt = !t ? '' : ks.length > 1""")
rep("""    row.classList.toggle('taken', !!t);""", """    row.classList.toggle('taken', !!t);
    row.classList.toggle('open', HSEL.open === cls && !!row.querySelector('.hs-tiles'));   // ohne Kacheln (heutiges Layout) nie zuklappen, sonst ist die Zeile leer
    row.querySelectorAll('.hs-mini').forEach(m => { const k = ks.find(x => team[x].spec === m.dataset.spec), hit = !!HSEL.filter && rolesOf(m.dataset.spec).includes(HSEL.filter);
      m.classList.toggle('picked', !!k); if(k) m.style.setProperty('--pc', HS_PCOL[team[k].owner] || '#ffcf4a');
      m.classList.toggle('hit', hit); m.classList.toggle('dim', !!HSEL.filter && !hit); m.classList.toggle('view', cls === vCls && m.dataset.spec === vSpec); });""")

# --- Rechte Seite: Kurzfassung zuerst, Deck als Liste, Details auf Wunsch
rep("""  part('dhead', [vCls, vSpec, act, why], () => {
    el.querySelector('.hs-dhead').innerHTML = `<div class="hs-big">${specSvg(vCls, vSpec, true)}</div>
      <div class="hs-dname"><h2>${sp.name}</h2><div class="hs-dsub">${HEROES[vCls].name} · ${sp.tag} · ${specMaxHp(vCls, vSpec)} HP</div><div class="hs-badges">${roleBadges(vSpec)}</div></div>
      <div class="hs-act">${act}<span class="hs-why">${why}</span></div>`;
  });""", """  const descParts = sp.desc.split(/(?<=[.!?])\\s+/), shortD = sp.desc.length <= 190, lead = shortD ? sp.desc : descParts[0], rest = shortD ? '' : descParts.slice(1).join(' ');
  part('dhead', [vCls, vSpec, act, why], () => {
    el.querySelector('.hs-dhead').innerHTML = `<div class="hs-big">${specSvg(vCls, vSpec, true)}</div>
      <div class="hs-dname"><h2>${sp.name}</h2><div class="hs-dsub">${HEROES[vCls].name} · ${specMaxHp(vCls, vSpec)} HP</div><div class="hs-badges">${roleBadges(vSpec)}</div><p class="hs-lead">${lead}</p></div>
      <div class="hs-act">${act}<span class="hs-why">${why}</span></div>`;
  });""")
a = s.index("  part('dbody', [vCls, vSpec], () => {"); b = s.index("  /* Koop: wer hat was, wer ist bereit */", a)
s = s[:a] + """  part('dbody', [vCls, vSpec], () => {
    const box = el.querySelector('.hs-dbody');
    hideKeywords(); kwFor = null;
    box.innerHTML = `<div class="hs-passive"><span class="sp-pic">${svgUid(passiveIconOf(sp))}</span><span><em>${sp.passiveName}:</em> ${sp.passive}</span></div>
      ${rest ? `<p class="hs-desc">${rest}</p>` : ''}<h3>Starting deck (${sp.starter.length} cards)<button type="button" class="hs-gloss" data-gl="${vCls}:${vSpec}" title="Open the Glossary on all cards of ${sp.name}"><svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"><path d="M2 3.2c2-.8 4-.6 6 .8 2-1.4 4-1.6 6-.8v9c-2-.8-4-.6-6 .8-2-1.4-4-1.6-6-.8z"/><path d="M8 4v9"/></svg>Cards in Glossary</button></h3><div class="hs-deck"></div>`;
    const keepH = S.heroes, keepP = S.party;                 // Karten mit Grundwerten zeigen, nicht mit Gold/Corruption des letzten Runs
    S.heroes = {}; S.party = [];
    try { box.querySelector('.hs-deck').appendChild(cardGrid(sp.starter, 'hs-cards')); }
    finally { S.heroes = keepH; S.party = keepP; }
    fitStartDeck(box.querySelector('.hs-deck'));
  });

""" + s[b:]

# --- Aufstellungsleiste: Rear … Front wie im Kampf, große Avatare, ohne Rollen-Abzeichen
rep("""    const slots = Array.from({length:4}, (_, i) => {
      const id = picked[i]; if(!id) return `<div class="hs-slot empty" data-slot="${i}">${mode === 'solo' ? `<b class="hs-pos">${HS_POS[i]}</b>` : ''}Drop a hero here</div>`;
      const s = team[id], own = s.owner === me;
      return `<div class="hs-slot ${own ? 'mine' : 'theirs'}" data-view="${clsOf(id)}:${s.spec}" data-slot="${i}" data-cls="${id}">${mode === 'solo' ? `<b class="hs-pos">${HS_POS[i]}</b>` : ''}
        <span class="hs-art">${specSvg(clsOf(id), s.spec)}</span>
        <span class="hs-txt"><b>${specOf(id, s.spec).name}</b><small>${HEROES[clsOf(id)].name}${coop ? ', ' + who(s.owner) : ''}</small></span>
        <span class="hs-badges">${roleBadges(s.spec)}</span>
        ${own ? `<button class="hs-x" data-act="remove" data-cls="${id}" title="Remove">×</button>` : ''}</div>`;
    }).join('');""",
"""    const slot = i => {                                                  // Plätze wie im Kampf: links hinten, rechts vorne (zu den Gegnern)
      const id = picked[i], pos = mode === 'solo' ? `<b class="hs-pos">${HS_POS[i]}</b>` : '';
      if(!id) return `<div class="hs-slot empty" data-slot="${i}">${pos}<span class="hs-drop">Drop a hero here</span></div>`;
      const s = team[id], own = s.owner === me;
      return `<div class="hs-slot ${own ? 'mine' : 'theirs'}" data-view="${clsOf(id)}:${s.spec}" data-slot="${i}" data-cls="${id}" style="--sc:${specOf(id, s.spec).color}">${pos}
        <span class="hs-art">${specSvg(clsOf(id), s.spec)}</span>
        <span class="hs-txt"><b>${specOf(id, s.spec).name}</b>${coop ? `<small>${who(s.owner)}</small>` : ''}</span>
        ${own ? `<button class="hs-x" data-act="remove" data-cls="${id}" title="Remove">×</button>` : ''}</div>`;
    };
    const slots = (mode === 'solo' ? [3, 2, 1, 0] : [0, 1, 2, 3]).map(slot).join('') + (mode === 'solo' ? '<div class="hs-foe" title="The Front hero stands closest to the enemies">Enemies ▸</div>' : '');""")

# --- CSS
rep("#heroSelect.show{display:flex}", """#heroSelect.show{display:flex}
/* Heldenwahl neu: aufklappbare Klassen, schlanke Kacheln, Aufstellungsleiste */
#heroSelect .hs-grid{flex:1;display:flex;flex-direction:column;gap:4px;min-height:0;overflow-y:auto;scrollbar-width:thin;padding-right:2px}
#heroSelect .hs-row{flex:none;display:block;border-radius:10px;background:rgba(255,255,255,.03)}
#heroSelect .hs-row.open{background:rgba(255,255,255,.06)}
#heroSelect .hs-cls{all:unset;box-sizing:border-box;width:100%;height:38px;display:flex;align-items:center;gap:10px;padding:0 12px;cursor:pointer;font:800 14px Cinzel,serif;color:#ffcf6a;border-radius:10px}
#heroSelect .hs-cls:hover{background:rgba(255,255,255,.05)}
#heroSelect .hs-cname{width:120px;flex:none}
#heroSelect .hs-minis{display:flex;gap:4px}
#heroSelect .hs-mini{width:26px;height:30px;display:flex;align-items:flex-end;justify-content:center;border-radius:6px;opacity:.75}
#heroSelect .hs-mini svg{width:24px;height:auto;max-height:30px}
#heroSelect .hs-mini.picked{opacity:1;box-shadow:0 0 0 2px var(--pc)}#heroSelect .hs-mini.dim{opacity:.18;filter:grayscale(1)}#heroSelect .hs-mini.hit{opacity:1;background:rgba(255,230,140,.16);box-shadow:0 0 10px rgba(255,220,120,.55)}#heroSelect .hs-mini.hit.picked{box-shadow:0 0 0 2px var(--pc),0 0 10px rgba(255,220,120,.55)}
#heroSelect .hs-row.open .hs-minis{display:none}
#heroSelect .hs-cls small{margin-left:auto;font:600 11px Inter,sans-serif;color:#9ad8a8;white-space:nowrap}
#heroSelect .hs-chev{font-style:normal;font:700 18px Inter;color:#9a90a8;transition:transform .15s}
#heroSelect .hs-row.open .hs-chev{transform:rotate(90deg)}
#heroSelect .hs-tiles{display:none;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;padding:0 8px 8px}
#heroSelect .hs-row.open .hs-tiles{display:grid}
#heroSelect .hs-tile{height:54px;border:none;border-radius:9px;background:rgba(10,7,14,.55);padding:2px 8px 2px 6px;box-shadow:none;outline:none}
#heroSelect .hs-tile:hover{background:rgba(255,255,255,.08)}
#heroSelect .hs-tile .hs-art svg{max-height:48px}
#heroSelect .hs-tile .hs-txt b{font-size:13px}
#heroSelect .hs-tile.view{background:color-mix(in srgb,var(--sc) 18%,rgba(10,7,14,.7));box-shadow:inset 0 0 0 1.5px color-mix(in srgb,var(--sc) 70%,transparent)}
#heroSelect .hs-tile.mine,#heroSelect .hs-tile.theirs{box-shadow:inset 0 0 0 2px var(--pc)}#heroSelect .hs-tile.dim{opacity:.2;filter:grayscale(1)}
#heroSelect .hs-tile.hit{background:rgba(255,230,140,.14);box-shadow:0 0 12px rgba(255,220,120,.5),inset 0 0 0 1.5px rgba(255,220,120,.6)}#heroSelect .hs-tile.hit.mine,#heroSelect .hs-tile.hit.theirs{box-shadow:0 0 12px rgba(255,220,120,.5),inset 0 0 0 2px var(--pc)}
#heroSelect .hs-tile.mine .hs-flag{background:none;color:var(--pc);font-size:12px}
#heroSelect .hs-slots{display:flex;gap:6px;align-items:stretch;height:100px}
#heroSelect .hs-slot{flex:1;flex-direction:column;justify-content:flex-end;gap:2px;padding:14px 4px 5px;border:none;background:rgba(255,255,255,.04);border-radius:10px;text-align:center}
#heroSelect .hs-slot.mine,#heroSelect .hs-slot.theirs{background:linear-gradient(color-mix(in srgb,var(--sc) 14%,transparent),rgba(255,255,255,.03));box-shadow:inset 0 0 0 2px var(--pc)}
#heroSelect .hs-slot.empty{border:1.5px dashed #3a3342;background:none;justify-content:center}
#heroSelect .hs-slot .hs-art{width:auto;height:48px}#heroSelect .hs-slot .hs-art svg{width:auto;height:48px;max-height:48px}
#heroSelect .hs-slot .hs-txt{flex:none;width:100%}
#heroSelect .hs-slot .hs-txt b{font-size:11.5px;line-height:1.08;color:var(--sc,#ffcf6a);white-space:normal;overflow:visible;text-overflow:clip;display:flex;align-items:center;justify-content:center;min-height:2.16em;text-wrap:balance}
#heroSelect .hs-slot .hs-pos{left:50%;transform:translateX(-50%);top:-7px}
#heroSelect .hs-slot .hs-x{top:3px;right:2px;transform:none;font-size:16px}
#heroSelect .hs-drop{font-size:11px;color:#6e6580}
#heroSelect .hs-foe{flex:none;width:46px;display:flex;align-items:center;justify-content:center;writing-mode:vertical-rl;font:700 11px Inter;letter-spacing:1px;color:#ff8a7a;opacity:.75}
#heroSelect .hs-detail{border:1px solid color-mix(in srgb,var(--sc) 45%,#3a3342);position:relative}
#heroSelect .hs-dhead{padding:10px 14px;align-items:flex-start}
#heroSelect .hs-lead{margin:6px 0 0;font-size:13.5px;line-height:1.4;color:#e8dcf0;max-width:560px}
#heroSelect .hs-dbody{padding:10px 14px 6px;gap:6px}
#heroSelect .hs-passive{font-size:12.5px}
#heroSelect .hs-dh{font:800 14px Cinzel,serif;color:#e8dcf0}#heroSelect .hs-dh small{font:500 11px Inter;color:#9a90a8;margin-left:8px}
#heroSelect .hs-dchips{display:flex;flex-wrap:wrap;gap:6px}
#heroSelect .hs-dchip{padding:5px 11px;border-radius:14px;background:rgba(255,255,255,.06);font:700 12px Inter;color:#e8dcf0;cursor:help;box-shadow:inset 3px 0 0 #8a7a9a}
#heroSelect .hs-dchip b{color:#ffcf6a}
#heroSelect .hs-dchip.t-attack{box-shadow:inset 3px 0 0 #e05a4a}#heroSelect .hs-dchip.t-block{box-shadow:inset 3px 0 0 #4a8ae0}#heroSelect .hs-dchip.t-skill{box-shadow:inset 3px 0 0 #a06ae0}#heroSelect .hs-dchip.t-buff{box-shadow:inset 3px 0 0 #e0b84a}
#heroSelect .hs-dchip:hover{background:rgba(255,255,255,.14)}
#heroSelect .hs-more{align-self:flex-start;all:unset;cursor:pointer;font:700 12px Inter;color:#b8a8d8;padding:2px 0}
#heroSelect .hs-more:hover{color:#fff}
#heroSelect .hs-deck{flex:1;min-height:0}
#heroSelect .hs-cprev{position:absolute;z-index:5;pointer-events:none;display:none}#heroSelect .hs-cprev.on{display:block}
#heroSelect .hs-cprev .card{box-shadow:0 12px 30px rgba(0,0,0,.7)}""")

rep("""      b.classList.toggle('dim', !!HSEL.filter && !rolesOf(id).includes(HSEL.filter));""", """      b.classList.toggle('dim', !!HSEL.filter && !rolesOf(id).includes(HSEL.filter));
      b.classList.toggle('hit', !!HSEL.filter && rolesOf(id).includes(HSEL.filter)); if(here) b.style.setProperty('--pc', HS_PCOL[th.owner] || '#ffcf4a');""")
# Teamplätze: Spielerfarbe
rep("""data-slot="${i}" data-cls="${id}" style="--sc:${specOf(id, s.spec).color}">""", """data-slot="${i}" data-cls="${id}" style="--sc:${specOf(id, s.spec).color};--pc:${HS_PCOL[s.owner] || '#ffcf4a'}">""")
# Rollen-Symbole: Kacheln (Ecke), Filterknöpfe, Detail-Abzeichen
rep("""const roleBadges = spec => rolesOf(spec).map(r => `<i class="role ${r}">${ROLE_NAME[r]}</i>`).join('');""",
"""const ROLE_ICON = {                                                   // ein Symbol pro Rolle – überall gleich (Kachel, Filter, Abzeichen)
  tank:'<svg class="ricon" viewBox="0 0 20 20"><path d="M10 1.8 L17 4.4 V9.6 Q17 15.2 10 18.4 Q3 15.2 3 9.6 V4.4Z" fill="#5aa0f0" stroke="#0e2440" stroke-width="1.5"/><path d="M10 4.2 V15.6" stroke="#cfe6ff" stroke-width="1.4" opacity=".7"/></svg>',
  heal:'<svg class="ricon" viewBox="0 0 20 20"><path d="M7.4 2.5 H12.6 V7.4 H17.5 V12.6 H12.6 V17.5 H7.4 V12.6 H2.5 V7.4 H7.4Z" fill="#4fd878" stroke="#0c3018" stroke-width="1.5" stroke-linejoin="round"/></svg>',
  dps:'<svg class="ricon" viewBox="0 0 20 20"><path d="M13.6 2 H18 V6.4 L8.6 15.8 L4.2 11.4Z" fill="#ff6a5a" stroke="#3a0c08" stroke-width="1.4" stroke-linejoin="round"/><path d="M3.2 9.8 L10.2 16.8" stroke="#3a0c08" stroke-width="3.6" stroke-linecap="round"/><path d="M3.2 9.8 L10.2 16.8" stroke="#ffb0a4" stroke-width="1.6" stroke-linecap="round"/><path d="M5.6 14.4 L2.4 17.6" stroke="#3a0c08" stroke-width="3" stroke-linecap="round"/></svg>',
  support:'<svg class="ricon" viewBox="0 0 20 20"><path d="M10 1.8 L12.4 7.2 L18.2 7.7 L13.8 11.5 L15.1 17.3 L10 14.3 L4.9 17.3 L6.2 11.5 L1.8 7.7 L7.6 7.2Z" fill="#ffcf4a" stroke="#3a2a06" stroke-width="1.4" stroke-linejoin="round"/></svg>'};
const roleBadges = spec => rolesOf(spec).map(r => `<i class="role ${r}">${ROLE_ICON[r]}${ROLE_NAME[r]}</i>`).join('');""")
rep("""<button class="hs-chip ${r}" data-filter="${r}">${ROLE_NAME[r]}</button>""", """<button class="hs-chip ${r}" data-filter="${r}">${ROLE_ICON[r]}${ROLE_NAME[r]}</button>""")

rep("#heroSelect.show{display:flex}", """#heroSelect.show{display:flex}
.ricon{width:14px;height:14px;flex:none;display:block;filter:drop-shadow(0 1px 1px rgba(0,0,0,.6))}
#heroSelect .hs-roles{position:absolute;right:6px;top:50%;transform:translateY(-50%);display:flex;flex-direction:column;gap:3px}
#heroSelect .hs-roles .ricon{width:15px;height:15px}
#heroSelect .hs-tile{padding-right:26px}
#heroSelect .hs-flag{display:none}
#heroSelect .hs-chip{display:inline-flex;align-items:center;gap:5px;padding:3px 11px 3px 8px}
#heroSelect .hs-chip .ricon{width:13px;height:13px}
.role{display:inline-flex;align-items:center;gap:4px}.role .ricon{width:11px;height:11px}""")

rep("const tile = ev.target.closest('.hs-tile'), slot = ev.target.closest('.hs-slot[data-cls]');", "const tile = ev.target.closest('.hs-tile, .hs-mini'), slot = ev.target.closest('.hs-slot[data-cls]');")
rep("#heroSelect .hs-cprev .card{box-shadow:0 12px 30px rgba(0,0,0,.7)}", """#heroSelect .hs-cprev .card{box-shadow:0 12px 30px rgba(0,0,0,.7)}
#heroSelect .hs-row{flex:1 1 0;max-height:64px;display:flex;align-items:center}
#heroSelect .hs-grid{gap:5px;overflow:visible}
#heroSelect .hs-cls{height:100%;cursor:default}#heroSelect .hs-cls:hover{background:none}
#heroSelect .hs-minis{gap:10px}
#heroSelect .hs-mini{all:unset;box-sizing:border-box;position:relative;width:48px;height:56px;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:2px;padding:2px 0 4px;border-radius:9px;cursor:grab;opacity:1;touch-action:none;user-select:none;transition:background .12s}
#heroSelect .hs-mini:hover{background:rgba(255,255,255,.08)}
#heroSelect .hs-mini .hs-art{width:auto;height:36px;display:flex;align-items:flex-end}#heroSelect .hs-mini .hs-art svg{width:auto;height:36px;max-height:36px}
#heroSelect .hs-mini .mk-r{display:flex;gap:2px}#heroSelect .hs-mini .mk-r .ricon{width:11px;height:11px}
#heroSelect .hs-mini.view{background:color-mix(in srgb,var(--sc) 20%,rgba(10,7,14,.6));box-shadow:inset 0 0 0 1.5px color-mix(in srgb,var(--sc) 70%,transparent)}
#heroSelect .hs-mini.picked{box-shadow:inset 0 0 0 2px var(--pc)}#heroSelect .hs-mini.picked.view{box-shadow:inset 0 0 0 2px var(--pc);background:color-mix(in srgb,var(--sc) 20%,rgba(10,7,14,.6))}
#heroSelect .hs-mini.hit{background:rgba(255,230,140,.14);box-shadow:0 0 10px rgba(255,220,120,.5)}#heroSelect .hs-mini.hit.picked{box-shadow:0 0 10px rgba(255,220,120,.5),inset 0 0 0 2px var(--pc)}
#heroSelect .hs-mini.dim{opacity:.2;filter:grayscale(1)}""")
exec(open('/home/claude/ev2/hs_clean.py').read())
open(P, 'w').write(s); print('ok')
