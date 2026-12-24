# 29.11.: Druiden-Geister schöner: weiche Geister-Aura statt springender Flammen; beim Wechsel leuchtet nur das Spirit-Symbol auf,
# die Figur wechselt ihre Maske selbst (c30/hero_rev/druid_b.js). Geist neben dem Druiden und Rabe blenden weich ein/aus.

a = s.index("function m2SpiritFlash(h, k){")
b = s.index("\n}\n", a) + 3
s = s[:a] + r"""function m2SpiritFlash(h, k){ if(PREVIEW || FASTFWD || !h.el) return;
  const col = M2_FLASH[k] || '#5ad8c8';
  const g = h.el.querySelector('.m2spirit'); if(g){ g.style.setProperty('--fl', col); g.classList.remove('m2flash'); void g.offsetWidth; g.classList.add('m2flash'); }
}
""" + s[b:]

# Geist neben dem Druiden: sanft ein- und ausblenden
rep("if(!k){ if(g) g.remove(); return; }", "if(!k){ if(g && !g.classList.contains('m2out')){ g.classList.add('m2out'); setTimeout(() => g.remove(), 520); } return; }\n  if(g && g.classList.contains('m2out')){ g.remove(); g = null; }")
rep("  if(!g){ g = document.createElement('div'); g.className = 'm2spirit'; spr.appendChild(g); }",
    "  if(!g){ g = document.createElement('div'); g.className = 'm2spirit'; spr.appendChild(g); }\n  if(g.dataset.sp !== k){ g.dataset.sp = k; g.classList.remove('m2in'); void g.offsetWidth; g.classList.add('m2in'); }   // neuer Geist blendet ein (nicht beim Raben-Zähler)")

# Weiche Aura: drei Flammenzungen flackern unabhängig, kleine Lichtfunken steigen langsam auf
rep('<g class="m2flame"><path d="M8 44 Q4 30 12 20 Q10 30 16 32 Q14 18 24 8 Q22 22 28 24 Q30 12 38 10 Q34 22 40 28 Q46 20 46 14 Q52 28 46 44Z" fill="#5ad8c8" opacity=".22"/></g>',
    '<g class="m2aura"><ellipse cx="27" cy="34" rx="21" ry="17" fill="#5ad8c8" opacity=".10"/>'
    '<path class="t1" d="M14 46 Q8 34 16 24 Q15 32 20 34 Q18 24 22 16 Q26 30 24 46Z" fill="#5ad8c8"/>'
    '<path class="t2" d="M20 46 Q16 30 27 8 Q38 30 34 46Z" fill="#5ad8c8"/>'
    '<path class="t3" d="M30 46 Q28 30 32 16 Q36 24 34 34 Q39 32 38 24 Q46 34 40 46Z" fill="#5ad8c8"/>'
    '<circle class="w1" cx="18" cy="34" r="1.6" fill="#bff8f0"/><circle class="w2" cx="30" cy="30" r="1.3" fill="#bff8f0"/><circle class="w3" cx="38" cy="36" r="1.5" fill="#bff8f0"/></g>')

rep(".m2spirit .m2flame{transform-origin:27px 44px;animation:m2ghost 1.4s ease-in-out infinite}", r""".m2aura path{transform-box:view-box;transform-origin:27px 46px;opacity:.2;filter:blur(1.2px)}
.m2aura .t1{animation:m2tng 1.9s ease-in-out infinite alternate}.m2aura .t2{animation:m2tng 2.4s ease-in-out -.7s infinite alternate}.m2aura .t3{animation:m2tng 2.1s ease-in-out -1.3s infinite alternate-reverse}
@keyframes m2tng{0%{transform:scaleY(.86) skewX(-3deg);opacity:.14}50%{opacity:.26}100%{transform:scaleY(1.1) skewX(3deg);opacity:.2}}
.m2aura circle{opacity:0;animation:m2wisp 3.2s ease-out infinite}.m2aura .w2{animation-delay:-1.1s}.m2aura .w3{animation-delay:-2.2s}
@keyframes m2wisp{0%{transform:translateY(4px);opacity:0}25%{opacity:.7}100%{transform:translateY(-26px);opacity:0}}
.m2spirit.m2in{animation:m2float 3s ease-in-out infinite,m2sin .7s ease-out}
@keyframes m2sin{0%{opacity:0;transform:scale(.75) translateY(6px)}}
.m2spirit.m2out{animation:m2sout .5s ease-in forwards;pointer-events:none}
@keyframes m2sout{to{opacity:0;transform:scale(.8) translateY(-8px)}}""")

# Rabe: weiches Ein- und Ausblenden beim Kreisen
rep("animation:m2orbit 1.6s linear", "animation:m2orbit 2.4s linear")
rep("setTimeout(() => f.remove(), 1700);", "setTimeout(() => f.remove(), 2500);")
rep("@keyframes m2orbit{0%{transform:rotate(0deg) translateX(34px) rotate(0deg) scaleX(-1);opacity:0}10%{opacity:1}90%{opacity:1}",
    "@keyframes m2orbit{0%{transform:rotate(0deg) translateX(34px) rotate(0deg) scaleX(-1) scale(.5);opacity:0}22%{opacity:1}78%{opacity:1}")
rep("spr.appendChild(f); floatText(h, 'Caw!', 'status-f');", r"""spr.appendChild(f); m2RavenCard(h);""")
rep("function m2RavenFly(h){", r"""function m2RavenCard(h){                                             // Rabe bringt eine Karte: leuchtende Karte fliegt vom Raben in die Hand
  setTimeout(() => { if(!h.el || !h.el.isConnected) return;
    const src = (h.el.querySelector('.m2spirit') || h.el).getBoundingClientRect(), hand = document.getElementById('hand');
    const hr = hand ? hand.getBoundingClientRect() : {left:innerWidth / 2 - 40, width:80, top:innerHeight - 120};
    const x0 = src.left + src.width / 2, y0 = src.top + src.height / 2, x1 = hr.left + hr.width / 2, y1 = Math.min(innerHeight - 60, hr.top + 60);
    const c = document.createElement('div'); c.className = 'm2rcard'; document.body.appendChild(c);
    const mx = (x0 + x1) / 2, my = Math.min(y0, y1) - 120;
    c.animate([{transform:`translate(${x0}px,${y0}px) translate(-50%,-50%) scale(.3) rotate(-30deg)`, opacity:0},
               {transform:`translate(${x0}px,${y0 - 30}px) translate(-50%,-50%) scale(1) rotate(-12deg)`, opacity:1, offset:.18},
               {transform:`translate(${mx}px,${my}px) translate(-50%,-50%) scale(1.05) rotate(8deg)`, opacity:1, offset:.55},
               {transform:`translate(${x1}px,${y1}px) translate(-50%,-50%) scale(.7) rotate(0deg)`, opacity:0}], {duration:1100, easing:'cubic-bezier(.4,0,.3,1)', fill:'forwards'});
    for(let i = 0; i < 3; i++){ const f = document.createElement('div'); f.className = 'm2rfeather'; document.body.appendChild(f);
      f.animate([{transform:`translate(${x0 + (i - 1) * 10}px,${y0}px) rotate(${i * 40}deg)`, opacity:.9}, {transform:`translate(${x0 + (i - 1) * 26}px,${y0 + 40 + i * 8}px) rotate(${i * 40 + 120}deg)`, opacity:0}], {duration:1200 + i * 150, easing:'ease-out', fill:'forwards'}); setTimeout(() => f.remove(), 1500); }
    setTimeout(() => c.remove(), 1200);
  }, 700);
}
function m2RavenFly(h){""")
rep(".m2aura path{", r""".m2rcard{position:fixed;left:0;top:0;width:34px;height:48px;border-radius:5px;z-index:9000;pointer-events:none;background:linear-gradient(150deg,#2a3a7a,#141a3a);border:2px solid #8ab4ff;box-shadow:0 0 14px #4a8aff,inset 0 0 8px rgba(140,180,255,.5)}
.m2rcard::after{content:'';position:absolute;inset:9px 7px;border-radius:50%;border:1.5px solid rgba(160,200,255,.7)}
.m2rfeather{position:fixed;left:0;top:0;width:5px;height:14px;border-radius:50% 50% 50% 50%/70% 70% 30% 30%;background:#1a2448;box-shadow:0 0 4px #4a8aff;z-index:8999;pointer-events:none}
.m2aura path{""")
# Spirit-Wechsel: das Spirit-Symbol leuchtet auf
rep("  m2GenSpirit(h, n); updateUnit(h);\n}", "  m2GenSpirit(h, n); updateUnit(h);\n  try { m2SpiritFlash(h, k); } catch(e){}\n}")

# Aufleuchten nur beim Wechsel der Geisterform – nicht bei Spirit-Karten, automatischen Auslösungen oder dem Raben-Passiv
rep("  if(d.spirit) m2SpiritFlash(h, d.spirit);\n", "")
rep("  for(let i = 0; i < times && !h.dead; i++){\n    m2SpiritFlash(h, k);\n", "  for(let i = 0; i < times && !h.dead; i++){\n")
rep("M.ravenUsed = 1; m2RavenFly(h); m2SpiritFlash(h, 'raven'); drawCards(h, 1);", "M.ravenUsed = 1; m2RavenFly(h); drawCards(h, 1);")
