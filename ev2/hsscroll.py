# Heldenwahl: größere Zeilen, scrollbar (unterste halb sichtbar), Klassen alphabetisch, Filter blendet Klassen ohne passende Helden animiert aus
R("""  const rows = HS_ROWS.concat(CLASS_ORDER.filter(id => !HS_ROWS.includes(id)));""",
  """  const rows = [...new Set(HS_ROWS.concat(CLASS_ORDER))].filter(id => HEROES[id] && SPECS[id]).sort((a, b) => HEROES[a].name.localeCompare(HEROES[b].name));   // alphabetisch, neue Klassen automatisch""")
R("""      m.classList.toggle('hit', hit); m.classList.toggle('dim', !!HSEL.filter && !hit); m.classList.toggle('view', cls === vCls && m.dataset.spec === vSpec); });""",
  """      m.classList.toggle('hit', hit); m.classList.toggle('dim', !!HSEL.filter && !hit); m.classList.toggle('view', cls === vCls && m.dataset.spec === vSpec); });
    row.classList.toggle('hs-gone', !!HSEL.filter && ![...row.querySelectorAll('.hs-mini')].some(m => rolesOf(m.dataset.spec).includes(HSEL.filter)));   // Klasse ohne passenden Helden ausblenden""")
R("""  hsDragSetup(el);
  el.addEventListener('dblclick', ev => {""", """  hsDragSetup(el);
  { const g = el.querySelector('.hs-grid'), upd = () => g.classList.toggle('more', g.scrollTop + g.clientHeight < g.scrollHeight - 4);   // Verlauf unten, solange es weiter geht
    g.addEventListener('scroll', upd); new ResizeObserver(upd).observe(g); g.addEventListener('transitionend', upd); setTimeout(upd, 50); }
  el.addEventListener('dblclick', ev => {""")
s = s.replace('</head>', """<style>
#heroSelect .hs-grid{overflow-y:auto!important;overflow-x:hidden!important;gap:5px!important;padding-right:6px;scrollbar-width:thin;scrollbar-color:#8a6a3a rgba(255,255,255,.05);scroll-behavior:smooth}
#heroSelect .hs-grid.more{-webkit-mask-image:linear-gradient(#000 calc(100% - 34px),rgba(0,0,0,.35));mask-image:linear-gradient(#000 calc(100% - 34px),rgba(0,0,0,.35))}
#heroSelect .hs-row{flex:none!important;height:64px;max-height:none!important;overflow:hidden;transition:height .38s cubic-bezier(.4,0,.2,1),opacity .3s,margin .38s cubic-bezier(.4,0,.2,1),transform .38s cubic-bezier(.4,0,.2,1),filter .3s}
#heroSelect .hs-row.hs-gone{height:0!important;opacity:0;margin-top:-5px;transform:translateX(-30px) scaleY(.7);filter:blur(2px);pointer-events:none}
#heroSelect .hs-cls{font-size:16px!important}
#heroSelect .hs-slots{flex:none!important}
#heroSelect .hs-slot{flex:none!important;min-width:0!important;width:calc((100% - 46px - 24px) / 4)!important;overflow:hidden;box-sizing:border-box!important}
#heroSelect .hs-slot *{min-width:0;max-width:100%}
#heroSelect .hs-grid{margin-bottom:10px;-webkit-mask-image:linear-gradient(#000 calc(100% - 14px),rgba(0,0,0,.25));mask-image:linear-gradient(#000 calc(100% - 14px),rgba(0,0,0,.25))}
#heroSelect .hs-minis{gap:14px!important}
#heroSelect .hs-mini{width:58px!important;height:62px!important}
#heroSelect .hs-mini .hs-art,#heroSelect .hs-mini .hs-art svg{height:50px!important;max-height:50px!important}#heroSelect .hs-mini .hs-art{margin-top:-8px}#heroSelect .hs-mini{gap:0!important;padding-bottom:3px!important}
#heroSelect .hs-mini .mk-r .ricon{width:12px!important;height:12px!important}
</style></head>""", 1)
