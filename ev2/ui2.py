# 28.11.: Gem-Hinweis nur einmal, Remove-Reiter mit Grund, Solo-Fokus, Stats im Menü, Raum-Fortschritt, Buff/Debuff-Trennung, Entfernen-Animation
# 1) Ziehen-Hinweis nur bis zum ersten Einsetzen
rep(": gem ? `Drag the gem onto a card or click a <b>glowing</b> card. <span class=\"gx-sub\">Only a Campfire can take gems out again.</span>` : 'No gems in the bag.';",
    ": gem ? (gxHintSeen() ? '' : `Drag the gem onto a card or click a <b>glowing</b> card. <span class=\"gx-sub\">Only a Campfire can take gems out again.</span>`) : 'No gems in the bag.';")
rep("function gxAfter(){", "function gxHintSeen(){ try { return !!localStorage.getItem('dc-gxhint'); } catch(e){ return false; } }\nfunction gxHintDone(){ try { localStorage.setItem('dc-gxhint', '1'); } catch(e){} }\nfunction gxAfter(){")
rep("    () => { dispatch({t:'socket', h:h.id, card:c.id, gem:g.id}); gxAfter(); });", "    () => { gxHintDone(); dispatch({t:'socket', h:h.id, card:c.id, gem:g.id}); gxAfter(); });", 2)
rep("#gemScreen .gs-hint{margin:10px 0 0 0;", "#gemScreen .gs-hint:empty{display:none}\n#gemScreen .gs-hint{margin:10px 0 0 0;")
# 2) Remove-Reiter: nur Kosten, grau mit Grund im Tooltip, nicht anklickbar
rep("    return `<button class=\"gxtab ${gsMode === m ? 'on' : ''} ${off ? 'off' : ''}\" data-m=\"${m}\">",
    "    const tip = m === 'remove' && off ? ` data-tip=\"${whyRemove}\"` : '';\n    return `<button class=\"gxtab ${gsMode === m ? 'on' : ''} ${off ? 'off' : ''}\" data-m=\"${m}\"${tip}>")
rep("b.onclick = () => { if(gsMode === b.dataset.m) return;", "b.onclick = () => { if(gsMode === b.dataset.m || (b.dataset.m === 'remove' && b.classList.contains('off'))) return;")
rep(".gxtab.off:not(.on){opacity:.45}", ".gxtab.off:not(.on){opacity:.45}.gxtab.off[data-m=\"remove\"]{cursor:default;filter:grayscale(1)}")
# 3) Solo: aktiver Held hebt sich ab, andere leicht abgedunkelt
rep("    el.classList.toggle('active', S.phase === 'hero' && S.active === u.id);",
    "    el.classList.toggle('active', S.phase === 'hero' && S.active === u.id);\n    el.classList.toggle('idle', S.mode === 'solo' && S.phase === 'hero' && S.active !== u.id && !u.dead && S.party.length > 1);   // Solo: nicht aktive Helden abgedunkelt")
rep(".unit.player.active .uname{color:#ffd35a;font-weight:800}", """.unit.player.active .uname{color:#ffd35a;font-weight:800}
.unit.player .sprite{transition:filter .25s}
.unit.player.idle .sprite{filter:brightness(.5) saturate(.55)}
.unit.player.idle .bars,.unit.player.idle .statuses{opacity:.7;transition:opacity .25s}
.unit.player.idle:hover .sprite{filter:brightness(.75) saturate(.8)}""")
# 4) Stats ins Menü, Raum als kleine Fortschrittsanzeige
rep('<span class="fightLbl">Room <span class="hl" id="fightNo">1</span></span>', '<span class="fightLbl rprog" id="fightNo"></span>')
rep("function updateRoomLabel(){ $('#fightNo').textContent = `${S.room}/${ROOMS_PER_RUN}`; }",
    r"""function updateRoomLabel(){                                         // 4 Biome × 10 Räume als kleine Perlen, Boss-Raum als Raute
  const el = $('#fightNo'), r = S.room || 0, per = BIOME_ROOMS, nb = Math.ceil(ROOMS_PER_RUN / per);
  const key = r + ':' + (S.runActive ? 1 : 0); if(el.dataset.k === key) return; el.dataset.k = key;
  let h = '';
  for(let b = 0; b < nb; b++){
    h += '<span class="rp-b">';
    for(let i = 1; i <= per; i++){ const n = b * per + i; h += `<i class="${n < r ? 'done' : n === r ? 'now' : ''}${i === per ? ' boss' : ''}"></i>`; }
    h += '</span>';
  }
  el.innerHTML = h; el.dataset.tip = `Room ${r} of ${ROOMS_PER_RUN} · Biome ${Math.max(1, Math.ceil(r / per))} of ${nb}${r % per === 0 && r ? ' · Boss' : ` · Boss in ${per - (r % per)} room${per - (r % per) === 1 ? '' : 's'}`}`;
}""")
rep("#stage.noflash .flashfx{display:none}#statsBtn{margin-left:8px}", """#stage.noflash .flashfx{display:none}
#hud .rprog{display:flex;gap:6px;align-items:center;padding:6px 4px;margin-left:8px;cursor:default}
.rprog .rp-b{display:flex;gap:2px;align-items:center}
.rprog i{width:4px;height:9px;border-radius:2px;background:rgba(255,255,255,.14)}
.rprog i.done{background:#a8884a}
.rprog i.boss{width:7px;height:7px;border-radius:1px;transform:rotate(45deg);margin:0 1px;background:rgba(255,120,120,.25)}
.rprog i.boss.done{background:#b0504a}
.rprog i.now{background:#ffd35a;box-shadow:0 0 6px #ffcf4a,0 0 2px #fff;height:12px}
.rprog i.boss.now{height:8px;width:8px}""")
# 5) Buffs links, Debuffs rechts in einer dezent roten Kapsel
rep("""  return Object.keys(STATUS).filter(k => all[k]).map(k => {
    const d = STATUS[k], n = all[k];
    return `<div class="status s-${k}" data-tip="${d.tip(n, u)}">${SVG[d.icon]}${d.flag ? '' : `<span>${d.show ? d.show(n, u) : n}</span>`}</div>`;
  }).join('');""", """  const one = k => { const d = STATUS[k], n = all[k];
    return `<div class="status s-${k}" data-tip="${d.tip(n, u)}">${SVG[d.icon]}${d.flag ? '' : `<span>${d.show ? d.show(n, u) : n}</span>`}</div>`; };
  const ks = Object.keys(STATUS).filter(k => all[k]), deb = ks.filter(k => DEBUFF_SET.has(k)), buf = ks.filter(k => !DEBUFF_SET.has(k));
  return buf.map(one).join('') + (deb.length ? `<div class="st-deb">${deb.map(one).join('')}</div>` : '');""")
rep("function statusHTML(u){", "const DEBUFF_SET = new Set(['poison','burn','weak','vulnerable','ice','mark','dream','owed','brittle','drained','frozen','corruptedMind','hunted','sentence','deepmark','binding']);   // Anzeige: rechts in roter Kapsel\nfunction statusHTML(u){")
rep(".statuses{display:flex;gap:4px;height:22px;margin:-2px 0 4px}", ".statuses{display:flex;gap:4px;height:22px;margin:-2px 0 4px}\n.st-deb{display:flex;gap:3px;align-items:center;padding:0 3px;margin-left:2px;border-radius:7px;background:rgba(150,24,36,.32);box-shadow:inset 0 0 0 1px rgba(255,96,96,.38)}")
# 6) Karte entfernen: verpufft in Rauch
rep("() => { gsMode = 'socket'; dispatch({t:'remove', h:h.id, card:c.id}); gxAfter(); });",
    "() => { gsMode = 'socket'; const ce = document.querySelector(`#gsDeck .gs-wrap[data-cid=\"${c.id}\"] .card`); if(ce) gxPoofFx(ce); dispatch({t:'remove', h:h.id, card:c.id}); gxAfter(); });")
rep("function gxAfter(){", r"""function gxPoofFx(cardEl){                                           // Karte zerfällt: Verzerrung, Rauch, Glut
  if(FASTFWD) return;
  const k = GX_FX_SLOW, r = cardEl.getBoundingClientRect();
  const fx = document.createElement('div'); fx.className = 'gxpoof'; document.body.appendChild(fx);
  const seed = Math.floor(Math.random() * 99);
  fx.innerHTML = `<svg width="0" height="0" style="position:absolute"><filter id="gxDis" x="-30%" y="-30%" width="160%" height="160%"><feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="2" seed="${seed}" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="0" xChannelSelector="R" yChannelSelector="G"/></filter></svg>`;
  const box = document.createElement('div'); box.className = 'gxpoof-card'; box.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`;
  const cl = cardEl.cloneNode(true); box.appendChild(cl); fx.appendChild(box);
  const sc = r.width / (cl.offsetWidth || r.width); cl.style.transform = `scale(${sc})`; cl.style.transformOrigin = '0 0'; cl.style.margin = '0';
  const disp = fx.querySelector('feDisplacementMap'), T = 1150 * k, t0 = performance.now();
  const step = now => {
    const t = Math.min(1, (now - t0) / T), e = t * t;
    const shake = t < .18 ? Math.sin(t * 160) * 3 * (1 - t / .18) : 0;
    disp.setAttribute('scale', String(Math.round(e * 110)));
    box.style.transform = `translate(${shake}px,${-38 * e}px) rotate(${t * 4}deg) scale(${1 + .06 * t})`;
    box.style.opacity = String(Math.max(0, 1 - Math.pow(Math.max(0, t - .1) / .9, 1.3)));
    box.style.filter = `url(#gxDis) grayscale(${Math.min(1, t * 2.2)}) brightness(${1 + .5 * Math.sin(Math.min(1, t * 3) * Math.PI)}) sepia(${t * .5})`;
    if(t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
  const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  for(let i = 0; i < 14; i++){                                         // Rauchwolken
    const p = document.createElement('i'); p.className = 'gxpoof-smoke'; fx.appendChild(p);
    const x = r.left + Math.random() * r.width, y = r.top + r.height * (.2 + Math.random() * .75), s = (40 + Math.random() * 50) * r.width / 140;
    p.style.cssText = `left:${x}px;top:${y}px;width:${s}px;height:${s}px`;
    p.animate([{transform:'translate(-50%,-50%) scale(.3)', opacity:0}, {transform:'translate(-50%,-50%) scale(1)', opacity:.75, offset:.25},
      {transform:`translate(calc(-50% + ${(x - cx) * .6 + (Math.random() - .5) * 40}px), calc(-50% - ${70 + Math.random() * 90}px)) scale(${1.8 + Math.random()})`, opacity:0}],
      {duration:(1000 + Math.random() * 500) * k, delay:(120 + Math.random() * 380) * k, easing:'cubic-bezier(.2,.6,.4,1)', fill:'both'});
  }
  for(let i = 0; i < 18; i++){                                         // Glut
    const p = document.createElement('i'); p.className = 'gxpoof-ember'; fx.appendChild(p);
    const x = r.left + Math.random() * r.width, y = r.top + r.height * (.15 + Math.random() * .8);
    p.style.cssText = `left:${x}px;top:${y}px`;
    p.animate([{transform:'translate(0,0) scale(1)', opacity:0}, {opacity:1, offset:.15}, {transform:`translate(${(Math.random() - .5) * 60}px,${-(60 + Math.random() * 110)}px) scale(.3)`, opacity:0}],
      {duration:(800 + Math.random() * 500) * k, delay:(200 + Math.random() * 500) * k, easing:'ease-out', fill:'both'});
  }
  setTimeout(() => fx.remove(), 1900 * k);
}
function gxAfter(){""")
rep(".gxfx{position:fixed;inset:0;z-index:9998;pointer-events:none}", """.gxfx{position:fixed;inset:0;z-index:9998;pointer-events:none}
.gxpoof{position:fixed;inset:0;z-index:9998;pointer-events:none}
.gxpoof-card{position:absolute;transform-origin:50% 60%}
.gxpoof-card .card{transform-origin:0 0}
.gxpoof-smoke{position:absolute;border-radius:50%;background:radial-gradient(circle,rgba(190,180,200,.55),rgba(120,110,130,.25) 45%,transparent 70%);filter:blur(3px);opacity:0}
.gxpoof-ember{position:absolute;width:4px;height:4px;margin:-2px;border-radius:50%;background:#ffcf7a;box-shadow:0 0 6px 2px #ff8a2a;opacity:0}""")
rep("const ce = document.querySelector(`#gsDeck .gs-wrap[data-cid=\"${c.id}\"] .card`); if(ce) gxPoofFx(ce); dispatch({t:'remove', h:h.id, card:c.id}); gxAfter(); });",
    "const ce = document.querySelector(`#gsDeck .gs-wrap[data-cid=\"${c.id}\"] .card`); if(ce){ gxPoofFx(ce); ce.style.visibility = 'hidden'; } dispatch({t:'remove', h:h.id, card:c.id}); setTimeout(gxAfter, ce ? 1250 * GX_FX_SLOW : 0); });")
rep(".gxpoof-smoke{position:absolute;border-radius:50%;background:radial-gradient(circle,rgba(190,180,200,.55),rgba(120,110,130,.25) 45%,transparent 70%);filter:blur(3px);opacity:0}",
    ".gxpoof-smoke{position:absolute;border-radius:50%;background:radial-gradient(circle,rgba(225,215,235,.8),rgba(160,148,175,.38) 45%,transparent 70%);filter:blur(4px);opacity:0}")
# Fuse-Animation: einfliegende Gems in ihrer Seltenheitsfarbe, der neue Gem in der neuen Farbe
rep("function gxFuseFx(from, ng){", r"""function gxGemShape(col, size){                                       // facettierter Edelstein in einer Farbe
  return `<svg width="${size}" height="${size}" viewBox="0 0 40 40"><polygon points="12,6 28,6 36,15 20,36 4,15" fill="${col}" stroke="#14101a" stroke-width="1.6" stroke-linejoin="round"/>
    <polygon points="12,6 28,6 24,15 16,15" fill="#fff" opacity=".45"/><polygon points="4,15 16,15 20,36" fill="#000" opacity=".18"/><polygon points="36,15 24,15 20,36" fill="#000" opacity=".32"/>
    <polygon points="16,15 24,15 20,36" fill="#fff" opacity=".12"/><path d="M14 9 L18 9" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".85"/></svg>`;
}
function gxFuseFx(from, ng){""")
rep("const el = document.createElement('div'); el.className = 'gxfx-gem'; el.innerHTML = gemSVG(f.g, 40 * sc); fx.appendChild(el);",
    "const el = document.createElement('div'); el.className = 'gxfx-gem'; const oc = gemColor(f.g); el.style.setProperty('--oc', oc); el.innerHTML = gxGemShape(oc, 40 * sc); fx.appendChild(el);")
rep(".gxfx-gem{position:absolute;left:0;top:0;filter:drop-shadow(0 0 10px var(--gc)) drop-shadow(0 0 4px #fff)}",
    ".gxfx-gem{position:absolute;left:0;top:0;filter:drop-shadow(0 0 10px var(--oc)) drop-shadow(0 0 3px #fff)}")
rep("background:radial-gradient(circle at 50% 46%,color-mix(in srgb,var(--gc) 22%,rgba(4,2,8,.9)),rgba(4,2,8,.97) 42%);opacity:0}", "background:radial-gradient(circle at 50% 46%,rgba(30,24,40,.9),rgba(4,2,8,.97) 42%);opacity:0}")
# 3 Legendary-Gems → 1 neuer zufälliger Legendary-Gem
rep("      if(tier >= 5 || gs.some(g => g.tier !== tier || g.rune)) return;", "      if(gs.some(g => g.tier !== tier || g.rune)) return;   // Legendary → neuer Legendary\n      const nt2 = Math.min(5, tier + 1);")
rep("      const types = GEM_ORDER.filter(t => gemFits(t, tier + 1));", "      const types = GEM_ORDER.filter(t => gemFits(t, nt2));")
rep("const nt = pick(types); const ng = {id:uid++, type:nt, tier:tier + 1,", "const nt = pick(types); const ng = {id:uid++, type:nt, tier:nt2,")
rep("if(!x.rune && x.tier < 5) (g[x.tier]", "if(!x.rune) (g[x.tier]")
rep("Fuse → 1 random <b style=\"color:${RARITY[RARITY_ORDER[tr]].color}\">${RARITY[RARITY_ORDER[tr]].name}</b> gem</button>",
    "Fuse → 1 ${tr >= 5 ? 'new' : 'random'} <b style=\"color:${RARITY[RARITY_ORDER[Math.min(tr, 4)]].color}\">${RARITY[RARITY_ORDER[Math.min(tr, 4)]].name}</b> gem</button>")
rep("`<div class=\"vempty\">No gems that can be fused. Legendary gems and Runes can't be fused.</div>`", "`<div class=\"vempty\">No gems that can be fused. Runes can't be fused.</div>`")
rep("they become <b>1 random gem of the next rarity</b>.`", "they become <b>1 random gem of the next rarity</b> (3 Legendary → 1 new Legendary).`")
rep("Fuse 3 gems of one rarity into 1 of the next.", "Fuse 3 gems of one rarity into 1 of the next (3 Legendary → 1 new Legendary).")
# Astral Infusion +50 % (28.11.): 3 → 5, Upgrade 5 → 8 (gerundet)
rep("ax:{infuse:3}, up:{ax:{infuse:2}}, upText:'+5'", "ax:{infuse:5}, up:{ax:{infuse:3}}, upText:'+8'")

# 29.11.: Toasts reduziert
rep("  if(corruptStage(h) < before) toast(`${h.name} is calming down… (${h.corruption} Corruption)`);\n", "")
rep("  if(corruptStage(h) > before){ toast(`${h.name} is changing… (${h.corruption} Corruption)`); retrigger(h.el, 'shield'); }", "  if(corruptStage(h) > before){ retrigger(h.el, 'shield'); }")
rep("    all.forEach(updateUnit); toast(\"Nature's Healing: half of all debuffs fade.\");", "    all.forEach(updateUnit); try { gxAffixFlash(\"Nature's Healing\", '#7dff9a'); } catch(e){}")
rep("toast('Witching Hour: everyone hits harder!'); }", "try { gxAffixFlash('Witching Hour', '#c58aff'); } catch(e){} }")
rep("    toast('Rockslide!'); all.forEach(u => dealDamage(u, AFX().rock));", "    try { gxAffixFlash('Rockslide!', '#c8a070'); AUDIO.sfx('rock', {big:true}); } catch(e){} all.forEach(u => dealDamage(u, AFX().rock));")
rep("      else { h.rerolls++; toast(`${h.name} skipped and got a Reroll Token`); }", "      else { h.rerolls++; }")
rep("      c.upgraded = true; p.upgradeDone = true; toast(`${h.name} upgraded ${cardName(c)}`); return;", "      c.upgraded = true; p.upgradeDone = true; return;")
rep("      toast(`${h.name} rerolled the shop`); return;", "      return;")
rep("h.deck.push(nc); toast(`${h.name} bought ${nc.foil ? 'FOIL ' : ''}${CARDS[item.key].name}`); }", "h.deck.push(nc); }")
rep("      toast(`${h.name} sold a ${gemTitle(g)} for ${sellPrice(g)} Gold`);\n", "")
rep("      toast(`${h.name} got a new Buddy card!`);\n", "")
rep("    toast(`${h.name} upgraded ${cardName(c)}`);\n", "")
rep("    toast(`${old} became ${cardName(c)}!`);\n", "")
rep(" toast(`${h.name} bought ${o.foil ? 'FOIL ' : ''}${CARDS[o.key].name} for ${o.price} Gold.`);", "")
