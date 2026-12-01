# Heldenwahl aufräumen (28.11., Punkte 1–6), läuft am Ende von hs_redesign.py
# 1) Startdeck: doppelte Karten gestapelt mit ×n, Deck direkt unter der Überschrift
rep("try { box.querySelector('.hs-deck').appendChild(cardGrid(sp.starter, 'hs-cards')); }",
    """try {
      const cnt = {}; sp.starter.forEach(k => cnt[k] = (cnt[k] || 0) + 1);
      const uniq = Object.keys(cnt), grid = cardGrid(uniq, 'hs-cards');
      grid.style.gridTemplateColumns = `repeat(${Math.max(3, Math.min(5, Math.ceil(uniq.length / 2)))}, 140px)`;
      [...grid.children].forEach((ce, i) => { const n = cnt[uniq[i]]; if(n > 1){ ce.classList.add('hs-stk'); ce.insertAdjacentHTML('beforeend', `<span class="hs-n">×${n}</span>`); } });
      box.querySelector('.hs-deck').appendChild(grid); }""")
# 2) „In team“ weg (Spielerfarbe am Rahmen zeigt es); im Koop nur Namen anderer Spieler
rep("const txt = !t ? '' : ks.length > 1 ? (coop ? ks.map(k => team[k].owner === me ? 'You' : pName(team[k].owner)).join(' + ') : `In team ×${ks.length}`) : t.owner !== me ? pName(t.owner) : coop ? 'Your hero' : 'In team';",
    "const txt = !coop ? '' : [...new Set(ks.map(k => team[k].owner).filter(o => o !== me))].map(pName).join(' + ');")
# 3) „Drop a hero here“ nur im ersten freien Platz
rep("if(!id) return `<div class=\"hs-slot empty\" data-slot=\"${i}\">${pos}<span class=\"hs-drop\">Drop a hero here</span></div>`;",
    "if(!id) return `<div class=\"hs-slot empty\" data-slot=\"${i}\">${pos}${i === picked.findIndex(x => !x) || (i === picked.length && !picked.some(x => !x)) ? '<span class=\"hs-drop\">Drop a hero here</span>' : ''}</div>`;")
# 4) „Show:“ weg
rep('<div class="hs-filter"><span>Show:</span>', '<div class="hs-filter">')
# 5) Hinweis nur bei leerem Team, Unterzeile nur HP
rep("else why = vks.length ? `Drag it into a team slot – another ${HEROES[vCls].name}, every subclass only once.` : 'Drag it into a team slot to add it.';",
    "else why = n ? '' : 'Drag it into a team slot to add it.';")
rep("<div class=\"hs-dsub\">${HEROES[vCls].name} · ${specMaxHp(vCls, vSpec)} HP</div>", "<div class=\"hs-dsub\">${specMaxHp(vCls, vSpec)} HP</div>")
# 6) größere Figuren + CSS
rep("#heroSelect .hs-mini.dim{opacity:.2;filter:grayscale(1)}", """#heroSelect .hs-mini.dim{opacity:.2;filter:grayscale(1)}
#heroSelect .hs-minis{gap:18px}
#heroSelect .hs-mini{width:60px;height:62px;padding:1px 0 3px}
#heroSelect .hs-mini .hs-art{height:46px}#heroSelect .hs-mini .hs-art svg{height:46px;max-height:46px}
#heroSelect .hs-mini .mk-r .ricon{width:12px;height:12px}
#heroSelect .hs-row{max-height:66px}
#heroSelect .hs-deck{align-items:flex-start;padding-top:6px}
#heroSelect .hs-cards .card.hs-stk{box-shadow:6px -6px 0 -1px #2c2438,6px -6px 0 0 rgba(200,180,230,.35),0 8px 18px rgba(0,0,0,.5)}
#heroSelect .hs-cards .card .hs-n{position:absolute;right:-9px;top:-14px;z-index:5;min-width:28px;height:22px;padding:0 6px;box-sizing:border-box;border-radius:11px;background:linear-gradient(#ffe08a,#d9a23a);color:#2a1a04;font:800 13px/22px Inter,sans-serif;text-align:center;box-shadow:0 2px 6px rgba(0,0,0,.6),0 0 0 2px #1a1220}""")
