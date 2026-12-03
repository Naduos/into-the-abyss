# Event-Ergebnisfenster: Karten in echter Größe (nie kleiner als Reward-Karten, 140 px; zu hohes Fenster scrollt statt zu schrumpfen), Fenster passend
R("""  { const hh = box.offsetHeight, lim = innerHeight * .9; if(hh > lim) box.style.zoom = String(lim / hh); }""",
"""  { const nc = cards.length; box.classList.toggle('gxev-hasc', nc > 0); box.style.setProperty('--gcs', stageScale());   // Originalgröße (wie Reward-Karten, mit Fenster skaliert; body-Layer liegt ausserhalb von #stage), Fenster wächst (Zeilenumbruch)
    const lim = innerHeight * .9; let hh = box.offsetHeight;
    if(hh > lim){ if(nc){ box.style.maxHeight = lim + 'px'; box.style.overflowY = 'auto'; } else box.style.zoom = String(lim / hh); } }""")
s = s.replace('</head>', """<style>
.gxev-cw{margin-bottom:16px;flex:none!important}.gxev-card,.gxev .gxev-cards{flex:none!important}
.gxev .gxev-cw{width:calc(140px * var(--gcs,1));height:calc(215px * var(--gcs,1))}
.gxev-cw .card{transform:none!important;zoom:var(--gcs,1);width:140px;height:215px}
.gxev.gxev-hasc{min-width:440px;padding-bottom:22px}
.gxev.gxev-hasc{max-width:min(96vw,1180px);width:max-content}   /* absolut mit left:50% würde sonst auf die halbe Breite schrumpfen und früh umbrechen */.gxev .gxev-cards{flex-wrap:wrap;gap:14px 22px;margin:6px 0 2px;padding:14px 22px 6px;border-radius:12px;background:radial-gradient(ellipse at 50% 45%,color-mix(in srgb,var(--tc) 16%,transparent),transparent 70%)}
.gxev-card.add .gxev-cw .card{box-shadow:0 0 0 1px color-mix(in srgb,var(--tc) 55%,transparent),0 0 26px color-mix(in srgb,var(--tc) 40%,transparent),0 10px 24px rgba(0,0,0,.55)}
.gxev-card small{margin-top:2px}
.gxev.gxev-hasc>*{flex-shrink:0}.gxev.gxev-hasc .gxev-gems{flex:none}   /* Edelstein-Zeile wird bei hohem Fenster nicht mehr zusammengedrückt */
</style></head>""", 1)
R("""  const show = (el, at) => el.animate([{opacity:0, maxHeight:'0px', transform:'scale(.94)'}, {opacity:.45, maxHeight:'200px', transform:'scale(.96)', offset:.35}, {opacity:1, maxHeight:'200px', transform:'scale(1)'}]""",
"""  const show = (el, at, mh = '200px') => el.animate([{opacity:0, maxHeight:'0px', transform:'scale(.94)'}, {opacity:.45, maxHeight:mh, transform:'scale(.96)', offset:.35}, {opacity:1, maxHeight:mh, transform:'scale(1)'}]""")
R("""const wrapEl = box.querySelector('.gxev-cards'); show(wrapEl, tCard);""", """const wrapEl = box.querySelector('.gxev-cards'); show(wrapEl, tCard, (wrapEl.scrollHeight + 30) + 'px');""")

# Black Market: Overlay haengt am body (nicht in #stage) und wurde bei grossen Fenstern nicht mitskaliert -> Karten kleiner als Reward-Karten
R("""  const row = el.querySelector('.bmrow');""", """  el.querySelector('.bmbox').style.zoom = String(stageScale());   // wie #stage skalieren (Karten = Reward-Groesse)
  const row = el.querySelector('.bmrow');""")
