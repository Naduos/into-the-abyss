# 29.11.: Druiden-Geister schöner: weiche Geister-Aura statt springender Flammen, Geist erscheint vor der Maske
# (blendet ein, bleibt kurz, blendet aus), Geist neben dem Druiden und Rabe blenden weich ein/aus.

a = s.index("function m2SpiritFlash(h, k){")
b = s.index("\n}\n", a) + 3
s = s[:a] + r"""const M2_RAVEN_FRONT = c => `<path d="M14 14 L18 4 L22 12 L27 2 L32 12 L36 4 L40 14Z" fill="#141a34" stroke="${c}" stroke-width="1.2"/><ellipse cx="27" cy="27" rx="16" ry="16" fill="#1a2448" stroke="${c}" stroke-width="2"/><path d="M11 30 Q6 36 10 42 Q14 36 15 32Z M43 30 Q48 36 44 42 Q40 36 39 32Z" fill="#141a34" stroke="${c}" stroke-width="1"/><circle cx="20" cy="23" r="4.4" fill="${c}"/><circle cx="34" cy="23" r="4.4" fill="${c}"/><circle cx="20.5" cy="23.5" r="2.2" fill="#05060e"/><circle cx="33.5" cy="23.5" r="2.2" fill="#05060e"/><circle cx="19.4" cy="22.2" r=".9" fill="#fff"/><circle cx="32.6" cy="22.2" r=".9" fill="#fff"/><path d="M27 26 L21.5 30.5 L27 45 L32.5 30.5Z" fill="#2a2d3c" stroke="${c}" stroke-width="1.4" stroke-linejoin="round"/><path d="M27 27 V43 M22.5 31 L27 33 L31.5 31" stroke="#5a6a9a" stroke-width="1" fill="none"/>`;   // Rabe von vorne – schaut in die Kamera
const M2_MASKS = {                                                     // Geister-Masken von vorne (schauen in die Kamera), Stil wie der Rabe
  raven: M2_RAVEN_FRONT,
  wolf: c => `<path d="M10 22 L13 3 L23 13Z M44 22 L41 3 L31 13Z" fill="#2a1418" stroke="${c}" stroke-width="1.4" stroke-linejoin="round"/><path d="M13.5 9 L15 16 L19 14Z M40.5 9 L39 16 L35 14Z" fill="${c}" opacity=".35"/><path d="M11 17 Q27 8 43 17 Q47 29 38 36 L31 46 Q27 50 23 46 L16 36 Q7 29 11 17Z" fill="#2a1418" stroke="${c}" stroke-width="2" stroke-linejoin="round"/><path d="M20 31 Q27 27 34 31 L30.5 43 Q27 46.5 23.5 43Z" fill="#3a2024" stroke="${c}" stroke-width="1" opacity=".95"/><path d="M15 22 Q20 18 24 22 Q20 27 15 22Z M39 22 Q34 18 30 22 Q34 27 39 22Z" fill="${c}"/><ellipse cx="19.5" cy="22.3" rx="1.1" ry="2.4" fill="#05060e"/><ellipse cx="34.5" cy="22.3" rx="1.1" ry="2.4" fill="#05060e"/><circle cx="18.8" cy="21.2" r=".7" fill="#fff"/><circle cx="33.8" cy="21.2" r=".7" fill="#fff"/><ellipse cx="27" cy="41.5" rx="3.6" ry="2.6" fill="#05060e"/><path d="M27 44 V46.5" stroke="${c}" stroke-width="1"/>`,
  bear: c0 => { const c = '#6a8cff'; return `<circle cx="13" cy="13" r="6.5" fill="#141a34" stroke="${c}" stroke-width="1.6"/><circle cx="41" cy="13" r="6.5" fill="#141a34" stroke="${c}" stroke-width="1.6"/><circle cx="13" cy="13" r="3" fill="${c}" opacity=".35"/><circle cx="41" cy="13" r="3" fill="${c}" opacity=".35"/><ellipse cx="27" cy="28" rx="18.5" ry="17.5" fill="#141a34" stroke="${c}" stroke-width="2"/><ellipse cx="27" cy="36" rx="9.5" ry="7.5" fill="#232a4e" stroke="${c}" stroke-width="1"/><circle cx="20" cy="25" r="3.4" fill="${c}"/><circle cx="34" cy="25" r="3.4" fill="${c}"/><circle cx="20.4" cy="25.4" r="1.7" fill="#05060e"/><circle cx="33.6" cy="25.4" r="1.7" fill="#05060e"/><circle cx="19.5" cy="24.3" r=".7" fill="#fff"/><circle cx="32.7" cy="24.3" r=".7" fill="#fff"/><ellipse cx="27" cy="32.6" rx="4.2" ry="3" fill="#05060e"/><path d="M27 35.5 V38 M23.5 39.5 Q27 42 30.5 39.5" stroke="${c}" stroke-width="1.2" fill="none" stroke-linecap="round"/>`; },
  deer: c => `<path d="M20 15 Q17 8 15 2 M16.3 6 Q12 5 9 2 M17.6 10 Q13 11 10 9 M34 15 Q37 8 39 2 M37.7 6 Q42 5 45 2 M36.4 10 Q41 11 44 9" stroke="${c}" stroke-width="2.4" fill="none" stroke-linecap="round"/><ellipse cx="10.5" cy="21" rx="7" ry="3.4" transform="rotate(-20 10.5 21)" fill="#10302c" stroke="${c}" stroke-width="1.2"/><ellipse cx="43.5" cy="21" rx="7" ry="3.4" transform="rotate(20 43.5 21)" fill="#10302c" stroke="${c}" stroke-width="1.2"/><path d="M17 14 Q27 9 37 14 Q40 28 33 40 Q27 49 21 40 Q14 28 17 14Z" fill="#10302c" stroke="${c}" stroke-width="2" stroke-linejoin="round"/><path d="M24 15 L27 22 L30 15" stroke="${c}" stroke-width="1" fill="none" opacity=".6"/><circle cx="21.5" cy="24.5" r="3.6" fill="${c}"/><circle cx="32.5" cy="24.5" r="3.6" fill="${c}"/><circle cx="21.8" cy="25" r="1.9" fill="#05060e"/><circle cx="32.2" cy="25" r="1.9" fill="#05060e"/><circle cx="21" cy="23.8" r=".7" fill="#fff"/><circle cx="31.4" cy="23.8" r=".7" fill="#fff"/><ellipse cx="27" cy="41.5" rx="3.4" ry="2.4" fill="#05060e"/>`,
  spider: c => `<g stroke="${c}" stroke-width="1.6" fill="none" stroke-linecap="round"><path d="M15 24 Q6 18 3 8 M14 28 Q4 26 1 20 M14 32 Q4 34 2 42 M16 35 Q9 42 9 51 M39 24 Q48 18 51 8 M40 28 Q50 26 53 20 M40 32 Q50 34 52 42 M38 35 Q45 42 45 51"/></g><ellipse cx="27" cy="29" rx="15" ry="14" fill="#14260e" stroke="${c}" stroke-width="2"/><circle cx="22" cy="27" r="4.2" fill="${c}"/><circle cx="32" cy="27" r="4.2" fill="${c}"/><circle cx="22.3" cy="27.4" r="2.1" fill="#05060e"/><circle cx="31.7" cy="27.4" r="2.1" fill="#05060e"/><circle cx="21.3" cy="26.2" r=".8" fill="#fff"/><circle cx="30.8" cy="26.2" r=".8" fill="#fff"/><g fill="${c}"><circle cx="16.5" cy="22" r="2.1"/><circle cx="37.5" cy="22" r="2.1"/><circle cx="21" cy="20" r="1.6"/><circle cx="33" cy="20" r="1.6"/></g><path d="M23 36 Q21.5 44 25.5 43 Q24.5 40 25 37Z M31 36 Q32.5 44 28.5 43 Q29.5 40 29 37Z" fill="#05060e" stroke="${c}" stroke-width="1"/>`,
};
function m2SpiritFlash(h, k){ if(PREVIEW || FASTFWD || !h.el) return;
  const col = M2_FLASH[k] || '#5ad8c8';
  const g = h.el.querySelector('.m2spirit'); if(g){ g.style.setProperty('--fl', col); g.classList.remove('m2flash'); void g.offsetWidth; g.classList.add('m2flash'); }
  const spr = h.el.querySelector('.sprite'); if(!spr) return;
  spr.querySelectorAll('.m2mask').forEach(x => x.remove());
  const m = document.createElement('div'); m.className = 'm2mask'; m.style.setProperty('--fl', col);   // Geist legt sich vor die Maske
  const gh = M2_MASKS[k] ? M2_MASKS[k](col) : (M2_ART.spirit[k] || (() => ''))(col);
  m.innerHTML = `<span class="m2mglow"></span><svg viewBox="0 0 54 54" width="50" height="50">${gh}</svg>` + Array.from({length:7}, (_, i) => `<i style="--x:${(i - 3) * 7}px;--d:${280 + i * 110}ms;--s:${3 + (i % 3)}px"></i>`).join('');
  spr.appendChild(m); setTimeout(() => m.remove(), 2000);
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
@keyframes m2sout{to{opacity:0;transform:scale(.8) translateY(-8px)}}
.m2mask{position:absolute;left:50%;top:30.5%;width:0;height:0;z-index:7;pointer-events:none}
.m2mask svg{position:absolute;left:-25px;top:-27px;opacity:0;filter:drop-shadow(0 0 6px var(--fl)) drop-shadow(0 0 2px #fff);animation:m2maskIn 1.9s ease-in-out forwards!important;transform-origin:50% 50%!important}
.m2mglow{position:absolute;left:-36px;top:-36px;width:72px;height:72px;border-radius:50%;background:radial-gradient(circle,var(--fl),transparent 68%);opacity:0;animation:m2glowIn 1.9s ease-in-out forwards}
.m2mask i{position:absolute;left:var(--x);top:4px;width:var(--s);height:var(--s);border-radius:50%;background:var(--fl);box-shadow:0 0 6px var(--fl);opacity:0;animation:m2mote 1.3s ease-out var(--d) forwards}
@keyframes m2maskIn{0%{opacity:0;transform:scale(.7)}24%{opacity:.95;transform:scale(1)}72%{opacity:.95;transform:scale(1.04)}100%{opacity:0;transform:scale(1.1) translateY(-8px)}}
@keyframes m2glowIn{0%{opacity:0;transform:scale(.5)}26%{opacity:.45;transform:scale(1)}70%{opacity:.35}100%{opacity:0;transform:scale(1.25)}}
@keyframes m2mote{0%{opacity:0;transform:translateY(0)}30%{opacity:.85}100%{opacity:0;transform:translateY(-36px)}}""")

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
rep(".m2mask{position:absolute", r""".m2rcard{position:fixed;left:0;top:0;width:34px;height:48px;border-radius:5px;z-index:9000;pointer-events:none;background:linear-gradient(150deg,#2a3a7a,#141a3a);border:2px solid #8ab4ff;box-shadow:0 0 14px #4a8aff,inset 0 0 8px rgba(140,180,255,.5)}
.m2rcard::after{content:'';position:absolute;inset:9px 7px;border-radius:50%;border:1.5px solid rgba(160,200,255,.7)}
.m2rfeather{position:fixed;left:0;top:0;width:5px;height:14px;border-radius:50% 50% 50% 50%/70% 70% 30% 30%;background:#1a2448;box-shadow:0 0 4px #4a8aff;z-index:8999;pointer-events:none}
.m2mask{position:absolute""")
# Spirit-Wechsel: die Maske des neuen Geists erscheint
rep("  m2GenSpirit(h, n); updateUnit(h);\n}", "  m2GenSpirit(h, n); updateUnit(h);\n  try { m2SpiritFlash(h, k); } catch(e){}\n}")

# Maske nur beim Wechsel der Geisterform – nicht bei Spirit-Karten, automatischen Auslösungen oder dem Raben-Passiv
rep("  if(d.spirit) m2SpiritFlash(h, d.spirit);\n", "")
rep("  for(let i = 0; i < times && !h.dead; i++){\n    m2SpiritFlash(h, k);\n", "  for(let i = 0; i < times && !h.dead; i++){\n")
rep("M.ravenUsed = 1; m2RavenFly(h); m2SpiritFlash(h, 'raven'); drawCards(h, 1);", "M.ravenUsed = 1; m2RavenFly(h); drawCards(h, 1);")
