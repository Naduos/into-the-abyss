# 29.11.: Krieger-Neuauflage (allgemeine Warrior-Karten + Barbar). Daten/Mechanik: warrior.js, Bilder/Animationen: warrior_fx.js
import re
WJ = open('/home/claude/ev2/warrior.js').read()
WF = open('/home/claude/ev2/warrior_fx.js').read() + '\n' + open('/home/claude/ev2/paladin_fx.js').read()
WJ += '\n' + open('/home/claude/ev2/paladin.js').read() + '\n' + open('/home/claude/ev2/gladiator.js').read() + '\n' + open('/home/claude/ev2/dm.js').read()
WF += '\n' + open('/home/claude/ev2/dm_fx.js').read()
rep("/* === MAGIER-NEUAUFLAGE ENDE === */\n", "/* === MAGIER-NEUAUFLAGE ENDE === */\n" + WJ + "\n")
rep("const SPEC_ART_BASE = {...SPEC_ART};", "const SPEC_ART_BASE = {...SPEC_ART};\n" + WF + "\n")
# Karten-Werte
rep("ax:d.ax ? {...d.ax} : null,", "ax:d.ax ? {...d.ax} : null, kx:d.kx ? {...d.kx} : null,")
rep("function applySpecGem(s, type, t, f){                                // Spezialisierungs-Edelsteine\n  switch(type){",
    "function applySpecGem(s, type, t, f){                                // Spezialisierungs-Edelsteine\n  if(krGem(s, type, t, f)) return;\n  switch(type){")
# Karte ausspielen
rep("  const MX = m2Pre(h, c, s, d, enemyTarget, recipient); MX.target0 = enemyTarget;\n",
    "  const MX = m2Pre(h, c, s, d, enemyTarget, recipient); MX.target0 = enemyTarget;\n  const KX = krPre(h, c, s, d, target, recipient);                                  // Krieger: Pull, „nächster Angriff“, Bloodied\n")
rep("          amount = m2HitPct(h, s, t, MX, k, amount);\n",
    "          amount = krHit(h, s, t, KX, amount); if(KX.crit) critHit = anyCrit = true;\n          if(KX.crit && KX.preCrit != null && KX.preCrit !== amount){ const _kf = amount; amount = KX.preCrit; mk('Bloodied Fury / card'); amount = _kf; mk('Crit ×2'); } else mk('Bloodied Fury / card');\n          amount = m2HitPct(h, s, t, MX, k, amount);\n")
rep("          DMG_BD = null; m2OnHit(h, s, t, MX, k, dealt);", "          DMG_BD = null; m2OnHit(h, s, t, MX, k, dealt); krOnHit(h, s, t, KX, dealt);")
rep("  if(!h.dead) await m2Post(h, c, s, d, MX, enemyTarget, recipient);", "  if(!h.dead) await krPost(h, c, s, d, KX);\n  if(!h.dead) await m2Post(h, c, s, d, MX, enemyTarget, recipient);")
# altes Barbar-Passiv (Bloodthirst) entfernen
s2 = re.sub(r"\n\s*if\(h\.spec === 'barbarian' && !h\.killBonus\)\{\s*// Bloodthirst\n.*?\n\s*\}\n", "\n", s, count=1, flags=re.S)
assert s2 != s; s = s2
# Kartentext + Keywords
rep("  axDescPre(s, d, L); m2DescPre(c, s, d, L);", "  axDescPre(s, d, L); m2DescPre(c, s, d, L); krDescPre(c, s, d, L);")
rep("  axDescPost(s, d, L); m2DescPost(c, s, d, L);", "  axDescPost(s, d, L); m2DescPost(c, s, d, L); krDescPost(c, s, d, L);")
rep("  m2Keywords(c, s, d, add);", "  m2Keywords(c, s, d, add); krKeywords(c, s, d, add);")
# Schaden / Heilung / Block
rep("t.hp = Math.max(0, t.hp - dmg); if(t.hero) m2Immortal(t);", "t.hp = Math.max(0, t.hp - dmg); if(t.hero) m2Immortal(t); if(t.hero) krHp(t, gxHp0);")
rep("function loseHP(t, amount, cls){\n", "function loseHP(t, amount, cls){\n  amount = krDrIn(t, amount); const krB = t.hp;\n")
rep("  t.hp = Math.max(0, t.hp - amount); retrigger(t.el, 'hit'); floatText(t, '-' + amount, cls); updateUnit(t); }",
    "  t.hp = Math.max(0, t.hp - amount); retrigger(t.el, 'hit'); floatText(t, '-' + amount, cls); updateUnit(t); krHp(t, krB); }")
rep("function heal(t, amount){ if(amount <= 0 || t.dead) return;", "function heal(t, amount){ if(amount <= 0 || t.dead) return; amount = krHealIn(t, amount); if(amount <= 0) return; const krB = t.hp, krOb = krOverheal(t, amount);")
rep("t.hp = Math.min(t.maxHp, t.hp + amount); floatText(t, '+' + amount, 'heal-f');", "t.hp = Math.min(t.maxHp, t.hp + amount); krBleedStop(t); if(krOb) gainBlock(t, krOb); krHp(t, krB); floatText(t, '+' + amount, 'heal-f');")
rep("function gainBlock(u, amount, fromCard = false){\n", "function gainBlock(u, amount, fromCard = false){\n  if(u.hero && u.status && u.status.ironless){ if(!PREVIEW) floatText(u, 'Ironless', 'status-f'); return; }\n  amount = plBlockIn(u, amount);\n")
rep("u.block += amount; histAdd(u, 'block', amount);", "u.block += amount; plBlockAfter(u, amount); histAdd(u, 'block', amount);")
rep("function m2DrPct(t){ return Math.min(75, (t.status.veil || 0) +", "function m2DrPct(t){ return Math.min(75, (t.status.ironless || 0) + (t.status.veil || 0) +")
rep("function applyStatus(u, key, n){\n  if(u.dead || !n) return;\n", "function applyStatus(u, key, n){\n  if(u.dead || !n) return;\n  if(key === 'bleed' && n > 0 && !PREVIEW && !S.dotTick) try { krBleedApplyFx(u); } catch(e){}\n  if(key === 'thorns') n = plThornsIn(u, n);\n")
# Gegner: Shaken (−N beim nächsten Angriff), Fearful (−% diese Runde)
rep("const attackValue = (e, base) => { let v = base + (e.status.strength || 0);", "const attackValue = (e, base) => { let v = Math.max(0, base + (e.status.strength || 0) - (e.status.shaken || 0)); if(e.status.fear) v = Math.round(v * (1 - e.status.fear / 100));")
rep("    if(it.strength){ await sleep(150); applyStatus(e, 'strength', it.strength); }\n", "    if(e.status.shaken){ delete e.status.shaken; updateUnit(e); }   // Shaken: nur der nächste Angriff\n    if(it.strength){ await sleep(150); applyStatus(e, 'strength', it.strength); }\n")
# Rundenbeginn: Fearful läuft aus, Bleed tickt; Zugbeginn; Kampfbeginn/-ende
rep("  await runPendingFx();\n", "  await runPendingFx();\n  (S.enemies || []).forEach(e => { if(e.status && e.status.fear){ delete e.status.fear; updateUnit(e); } });\n  await krBleedTick();\n  if(allHeroesDead()){ await sleep(400); return defeat(); }\n")
rep("    h.turnDone = !!h.dead;\n", "    h.turnDone = !!h.dead; krTurnStart(h);\n")
rep("  heroList().forEach(h => { clearSoulState(h); h.servants = [];", "  heroList().forEach(h => { clearSoulState(h); krFightStart(h); h.servants = [];")
rep("  heroList().forEach(clearSoulState); lastingEtch();", "  heroList().forEach(clearSoulState); heroList().forEach(krFightEnd); lastingEtch();")
# Modell je HP-Stufe, weicher Wechsel, Kette an der HP-Leiste
rep("u.spec === 'celestial' && m2Wrath(u) && !u.dead ? 'celestial_wrath' :", "u.spec === 'celestial' && m2Wrath(u) && !u.dead ? 'celestial_wrath' : u.spec === 'barbarian' && !u.dead && krStage(u) ? 'barbarian_' + krStage(u) :")
rep("    if(el.dataset.art !== artKey){\n      el.dataset.art = artKey;\n      const spr = el.querySelector('.sprite'), tag = spr.querySelector('.regrowTag');\n      spr.innerHTML = svgUid(SPEC_ART[artKey] || SVG[u.key]); spr.appendChild(tag);",
    "    if(el.dataset.art !== artKey){\n      const krPrev = el.dataset.art || '';\n      el.dataset.art = artKey;\n      const spr = el.querySelector('.sprite'), tag = spr.querySelector('.regrowTag');\n      const krOld = krPrev.startsWith('barbarian') && artKey.startsWith('barbarian') && !FASTFWD ? spr.querySelector(':scope > svg') : null;\n      spr.innerHTML = svgUid(SPEC_ART[artKey] || SVG[u.key]); spr.appendChild(tag);\n      if(krOld) try { krSwapFx(spr, krOld); } catch(e){}")
rep("  try { syncFrozen(u); } catch(e){}\n", "  try { syncFrozen(u); } catch(e){}\n  try { if(u.hero){ for(let i = 1; i <= 3; i++) el.classList.toggle('kr-s' + i, u.spec === 'barbarian' && !u.dead && krStage(u) === i); krChainSync(u, el); } } catch(e){}\n")
# Bleed auf der HP-Leiste
rep('<div class="hpdot burn"></div>', '<div class="hpdot burn"></div><div class="hpdot bleed"></div>')
i = s.index("function dotPreview(u, el){ if(PREVIEW) return;"); j = s.index("\nfunction poisonHit(e){", i)
s = s[:i] + r"""function dotPreview(u, el){ if(PREVIEW) return;                        // Burn, Gift und Bleed, die als Nächstes ticken
  const P = el.querySelector('.hpdot.pois'), B = el.querySelector('.hpdot.burn'), BL = el.querySelector('.hpdot.bleed'); if(!P || !B) return;
  const hp = Math.max(0, u.hp), M = u.maxHp || 1, st = u.status || {};
  const it1 = v => st.intangible ? Math.min(v, 1) : v;              // Intangible: höchstens 1
  const pRaw = u.hero ? (u.spec === 'deathbringer' ? Math.ceil((st.poison || 0) / 2) : (st.poison || 0)) : Math.round((st.poison || 0) * (1 + (st.toxamp || 0) / 100));
  const burn = Math.min(hp, it1(st.burn || 0)), pois = Math.min(hp - burn, it1(pRaw)), bleed = Math.min(hp - burn - pois, it1(krDrIn(u, st.bleed || 0)));
  const lethal = burn + pois + bleed >= hp && hp > 0;
  const set = (E, from, w) => { if(!E) return; E.classList.toggle('on', w > 0); E.classList.toggle('lethal', lethal && w > 0); E.style.left = (from / M * 100) + '%'; E.style.width = (w / M * 100) + '%'; };
  set(B, hp - burn, burn); set(P, hp - burn - pois, pois); set(BL, hp - burn - pois - bleed, bleed);
  const sg = (k, t) => typeof tpSeg === 'function' ? tpSeg(k, t) : t;   // 08.12.: Zeilen in der Farbe ihres Leistenstuecks
  const parts = [burn ? sg('burn', burn + ' Burn') : '', pois ? sg('pois', pois + ' Poison') : '', bleed ? sg('bleed', bleed + ' Bleed (start of the next round)') : ''].filter(Boolean);
  let tip = parts.length ? `${u.hero ? 'Coming up' : 'Next'}: ${parts.join(' + ')} damage${lethal ? ' – lethal!' : ''}` : '';
  if(u.hero && u.spec === 'barbarian'){ const T = krThr(u), at = p => Math.ceil(M * p / 100) - 1, st = krStage(u), A = u.status.avatarRage || 0;
    const fx = [`+${2 + A} damage`, `+${6 + 2 * A} damage`, `+${6 + 3 * A} damage, Crit`];
    tip = (tip ? tip + '<br>' : '') + `<b>Bloodied Fury</b>${T.map((p, i) => `${i ? "<br>" : ""}${st > i ? '▸ ' : ''}${p}% HP (${at(p)}): ${fx[i]}`).join('')}`; }
  const bar = el.querySelector('.hp'); if(bar){ if(tip){ bar._tipHtml = tip; bar.dataset.tip = tip.replace(/<br>/g, ', ').replace(/<[^>]+>/g, ''); } else { delete bar.dataset.tip; bar._tipHtml = null; } }
}""" + s[j:]
# Sounds: Wut-Ausbruch, Kriegsschrei, Bleed
rep("    rumble(c, g, t){                                      // Boss-Raum: tiefes Grollen", r"""    rage(c, g, t, o = {}){                                 // Barbar fällt unter eine Schwelle: kurzes Knurren + dumpfer Schlag
      const n = o.n || 1, o1 = osc(c, 'sawtooth', 95 + n * 8, t, t + 0.6), x = lp(c, 520 + n * 80, 1.4), og = gainEnv(c, t, 0.05, 0.1 + n * 0.02, 0.2, 0.3);
      o1.frequency.linearRampToValueAtTime(130 + n * 10, t + 0.15); o1.frequency.exponentialRampToValueAtTime(70, t + 0.55);
      const lfo = osc(c, 'sine', 22, t, t + 0.6), lg = c.createGain(); lg.gain.value = 9; lfo.connect(lg); lg.connect(o1.frequency);
      o1.connect(x); x.connect(og); og.connect(g.sfx); og.connect(g.sfxRev);
      const b = osc(c, 'sine', 90, t, t + 0.4), bg = decayEnv(c, t, 0.003, 0.3, 0.2); b.frequency.exponentialRampToValueAtTime(42, t + 0.25); b.connect(bg); bg.connect(g.sfx);
      const nz = noiseSrc(c, t, t + 0.12), nx = bp(c, 900, 1.4), ng = decayEnv(c, t, 0.002, 0.08, 0.06); nz.connect(nx); nx.connect(ng); ng.connect(g.sfx);   // Kette reißt
    },
    warcry(c, g, t){                                       // Kriegsschrei: kurzes, raues Brüllen
      const o1 = osc(c, 'sawtooth', 140, t, t + 0.7), o2 = osc(c, 'sawtooth', 143, t, t + 0.7), x = lp(c, 900, 1.8), og = gainEnv(c, t, 0.08, 0.1, 0.3, 0.3);
      o1.frequency.linearRampToValueAtTime(175, t + 0.2); o1.frequency.exponentialRampToValueAtTime(95, t + 0.65); o2.frequency.linearRampToValueAtTime(180, t + 0.2); o2.frequency.exponentialRampToValueAtTime(98, t + 0.65);
      const lfo = osc(c, 'sine', 16, t, t + 0.7), lg = c.createGain(); lg.gain.value = 10; lfo.connect(lg); lg.connect(o1.frequency); lg.connect(o2.frequency);
      o1.connect(x); o2.connect(x); x.connect(og); og.connect(g.sfx); og.connect(g.sfxRev);
      const nz = noiseSrc(c, t, t + 0.6), nx = bp(c, 650, 0.9), ng = gainEnv(c, t, 0.06, 0.08, 0.25, 0.25); nz.connect(nx); nx.connect(ng); ng.connect(g.sfx);
    },
    bleed(c, g, t, o = {}){                                // Bleed: Schnitt (auftragen) bzw. nasses Tropfen (Tick)
      if(o.a === 'apply'){ const n = noiseSrc(c, t, t + 0.15), x = bp(c, 1800, 1.2), e = decayEnv(c, t, 0.002, 0.12, 0.07); x.frequency.setValueAtTime(2400, t); x.frequency.exponentialRampToValueAtTime(900, t + 0.1); n.connect(x); x.connect(e); e.connect(g.sfx); }
      for(let i = 0; i < 2; i++){ const s0 = t + 0.06 + i * 0.11, f = 300 + rnd(0, 120), o1 = osc(c, 'sine', f, s0, s0 + 0.1), e = decayEnv(c, s0, 0.004, 0.07, 0.06); o1.frequency.exponentialRampToValueAtTime(f * 0.55, s0 + 0.08); o1.connect(e); e.connect(g.sfx);
        const n2 = noiseSrc(c, s0, s0 + 0.05), x2 = lp(c, 900), e2 = decayEnv(c, s0, 0.002, 0.05, 0.03); n2.connect(x2); x2.connect(e2); e2.connect(g.sfx); }
    },
    rumble(c, g, t){                                      // Boss-Raum: tiefes Grollen""")
rep("  const SFX_DB = {coinclink:-5,", "  const SFX_DB = {rage:-2, warcry:-3, bleed:0, coinclink:-5,")
# CSS
s = s.replace('</head>', """<style>
.hpdot.bleed{background:linear-gradient(#e0283a,#7a0612);border-left:1px solid #ff8a96}
.hpdot.bleed.on{animation:krBleedBar 1.6s ease-in-out infinite}
@keyframes krBleedBar{50%{filter:brightness(1.35)}}
.float.bleed-f{color:#ff4a5a;font-size:24px}
.krchain{position:absolute;inset:0;pointer-events:none;z-index:1}
.krchain svg{display:block;overflow:visible}
.krk-t,.krk-b{transition:transform .28s cubic-bezier(.3,1.6,.5,1),opacity .28s}
.krk-t{transform-box:fill-box;transform-origin:50% 0}.krk-b{transform-box:fill-box;transform-origin:50% 100%}
.krk.broke .krk-t{transform:translate(-1.5px,-2px) rotate(-28deg);opacity:.55}
.krk.broke .krk-b{transform:translate(1.5px,2px) rotate(24deg);opacity:.55}
.krk.broke rect{fill:#8a3a32}
.unit.player .hptext{z-index:2}
#playerSide .unit.player.kr-s1 .sprite>svg{animation-duration:2.6s}
#playerSide .unit.player.kr-s2 .sprite>svg{animation-duration:2s}
#playerSide .unit.player.kr-s3 .sprite>svg{animation:breathe 1.3s ease-in-out infinite,krTrem .16s steps(2) infinite}
@keyframes krTrem{0%{translate:0 0}25%{translate:.7px -.3px}50%{translate:-.6px .4px}75%{translate:.4px .5px}}
.unit.player.dead .krchain{display:none}
</style></head>""", 1)
# ---- neue Kartenbilder (Barbar), Axt = die neue Doppelaxt
def AXE(tr, haft=90, blood=False): return f'<g transform="{tr}">' + axe(haft=haft, blood=blood) + '</g>'
DROP = lambda x, y, s=1, c='#c0182a': f'<path d="M{x} {y-10*s} Q{x+7*s} {y-1*s} {x+7*s} {y+3*s} A{7*s} {7*s} 0 0 1 {x-7*s} {y+3*s} Q{x-7*s} {y-1*s} {x} {y-10*s}Z" fill="{c}" stroke="#3a0408" stroke-width="1.4"/><ellipse cx="{x-2.4*s}" cy="{y+1*s}" rx="{1.4*s}" ry="{2.4*s}" fill="#fff" opacity=".45"/>'
NEWART = {
 'axecleave': '<path d="M8 40 Q20 6 48 12" stroke="#fff" stroke-width="3" fill="none" opacity=".55" stroke-linecap="round"/><path d="M10 44 Q24 14 50 18" stroke="#ffb070" stroke-width="1.6" fill="none" opacity=".6"/>' + AXE('translate(34 18) rotate(48) scale(.26)', 90),
 'recklessswing': '<path d="M4 30 Q18 4 46 8" stroke="#e0182a" stroke-width="4" fill="none" opacity=".7" stroke-linecap="round"/>' + AXE('translate(32 22) rotate(-30) scale(.27)', 90, True) + DROP(10, 44, .5) + DROP(20, 50, .4) + DROP(44, 46, .45),
 'bloodrush': DROP(22, 30, 1.6) + '<path d="M40 6 L32 24 H40 L34 46" stroke="#ffe066" stroke-width="3.4" fill="none" stroke-linejoin="round"/><circle cx="40" cy="34" r="6" fill="#4ab0ff" stroke="#0a3a6a" stroke-width="1.6"/>',
 'bloodforblood': DROP(16, 24, 1.2) + DROP(38, 34, 1.2) + '<path d="M22 10 Q34 4 40 16" stroke="#ffd0d4" stroke-width="2.2" fill="none" marker-end=""/><path d="M38 13 L41 17 L44 12" stroke="#ffd0d4" stroke-width="2" fill="none"/><path d="M32 48 Q20 52 14 40" stroke="#ffd0d4" stroke-width="2.2" fill="none"/><path d="M16 43 L13 39 L10 44" stroke="#ffd0d4" stroke-width="2" fill="none"/>',
 'bbloodlust': '<circle cx="27" cy="27" r="22" fill="#5a0610" opacity=".6"/><path d="M5 27 Q27 6 49 27 Q27 48 5 27Z" fill="#f4e8e0" stroke="#2a0404" stroke-width="2"/><path d="M10 24 l6 2 M12 31 l5 -1 M44 23 l-6 2 M42 31 l-5 -1" stroke="#c0182a" stroke-width="1.2"/><circle cx="27" cy="27" r="9" fill="#e0182a"/><circle cx="27" cy="27" r="4" fill="#2a0404"/><circle cx="24" cy="24" r="2" fill="#fff" opacity=".8"/>',
 'transfusion': '<rect x="14" y="4" width="24" height="26" rx="5" fill="#f4ece0" stroke="#5a4a3a" stroke-width="2"/><rect x="16" y="13" width="20" height="15" rx="3" fill="#c0182a"/><path d="M26 30 V40 Q26 46 34 46 H44" stroke="#c0182a" stroke-width="3" fill="none"/><circle cx="46" cy="46" r="3.4" fill="#c8ccd4" stroke="#3a3e48" stroke-width="1.4"/><path d="M20 9 h12" stroke="#5a4a3a" stroke-width="1.6"/><path d="M8 40 h8 M12 36 v8" stroke="#7dff9a" stroke-width="3" stroke-linecap="round"/>',
 'crazedcharge': '<path d="M2 20 H14 M2 30 H18 M4 40 H14" stroke="#ff6a3a" stroke-width="2.4" stroke-linecap="round" opacity=".8"/><circle cx="32" cy="28" r="20" fill="#ff2a10" opacity=".22"/>' + AXE('translate(36 22) rotate(80) scale(.26)', 90, True),
 'endlessfury': '<path d="M14 27 C14 14 26 14 27 27 C28 40 40 40 40 27 C40 14 28 14 27 27 C26 40 14 40 14 27Z" fill="none" stroke="#ff3a1a" stroke-width="5"/><path d="M14 27 C14 14 26 14 27 27 C28 40 40 40 40 27 C40 14 28 14 27 27 C26 40 14 40 14 27Z" fill="none" stroke="#ffd04a" stroke-width="1.8"/><path d="M27 4 Q32 10 29 14 Q34 12 33 8 Q38 14 32 18" fill="#ff6a1a"/>',
 'rupture': '<path d="M27 6 L31 19 L45 14 L35 25 L49 32 L34 33 L38 48 L27 37 L16 48 L20 33 L5 32 L19 25 L9 14 L23 19Z" fill="#c0182a" stroke="#3a0408" stroke-width="2"/><path d="M27 18 L30 25 L37 26 L31 30 L33 37 L27 33 L21 37 L23 30 L17 26 L24 25Z" fill="#ff6a7a"/>' + DROP(10, 46, .45) + DROP(46, 8, .4),
 'butchermarch': AXE('translate(27 14) scale(.25)', 100, True) + '<g fill="#6a4a2c" opacity=".85"><ellipse cx="10" cy="44" rx="3.2" ry="5"/><ellipse cx="18" cy="36" rx="3.2" ry="5"/><ellipse cx="38" cy="44" rx="3.2" ry="5"/><ellipse cx="46" cy="36" rx="3.2" ry="5"/></g>',
 'reclaimblood': '<path d="M27 46 Q8 34 9 21 Q10 12 18 12 Q23 12 27 18 Q31 12 36 12 Q44 12 45 21 Q46 34 27 46Z" fill="#a0101a" stroke="#2a0404" stroke-width="2"/>' + DROP(10, 8, .4) + DROP(44, 6, .4) + DROP(27, 4, .35) + '<path d="M12 12 L16 18 M42 11 L38 17 M27 8 V14" stroke="#ffd0d4" stroke-width="1.6" stroke-linecap="round"/>',
 'unquenchable': '<path d="M14 6 H40 L37 22 Q34 30 27 30 Q20 30 17 22Z" fill="#c8a040" stroke="#4a3006" stroke-width="2"/><path d="M16 11 H38 L36 20 Q33 27 27 27 Q21 27 18 20Z" fill="#a0101a"/><path d="M27 30 V42 M18 46 H36" stroke="#c8a040" stroke-width="4" stroke-linecap="round"/>' + DROP(40, 32, .45) + '<path d="M38 10 Q42 16 40 22" stroke="#a0101a" stroke-width="2.4" fill="none"/>',
 'reservoir': '<path d="M20 4 H34 V12 Q46 18 46 32 A19 19 0 0 1 8 32 Q8 18 20 12Z" fill="#2a1a20" stroke="#c8ccd4" stroke-width="2.2"/><path d="M10 32 A17 17 0 0 0 44 32 Z" fill="#c0182a"/><path d="M18 6 H36" stroke="#c8ccd4" stroke-width="3.4"/><path d="M14 26 Q27 22 40 26" stroke="#fff" stroke-width="1.4" opacity=".4" fill="none"/><path d="M27 38 L33 41 V46 Q27 50 21 46 V41Z" fill="#4a90e2" stroke="#0a2a4a" stroke-width="1.4"/>',
 'unbound': '<circle cx="27" cy="27" r="20" fill="#ff2a10" opacity=".18"/><g fill="none" stroke="#c8ccd4" stroke-width="3.4"><ellipse cx="9" cy="30" rx="6" ry="4"/><ellipse cx="45" cy="24" rx="6" ry="4"/><path d="M15 30 Q19 30 20 27"/><path d="M39 24 Q35 24 34 27"/></g><path d="M27 6 L22 22 L30 22 L25 40" stroke="#ff4a1a" stroke-width="3.4" fill="none" stroke-linejoin="round"/><path d="M19 28 l-3 -4 M35 23 l3 4" stroke="#ffd04a" stroke-width="2" stroke-linecap="round"/>',
 'avatarrage': '<circle cx="27" cy="27" r="23" fill="#ff2a10" opacity=".3"/><ellipse cx="27" cy="24" rx="11" ry="12" fill="#d9a074" stroke="#4a1a08" stroke-width="2"/><path d="M16 21 Q14 8 27 9 Q40 8 38 21 Q35 14 27 14 Q19 14 16 21Z" fill="#7a3d14"/><path d="M19 19 l6 3 M35 19 l-6 3" stroke="#1a0804" stroke-width="2.4" stroke-linecap="round"/><circle cx="22" cy="24" r="2" fill="#ff3a1a"/><circle cx="32" cy="24" r="2" fill="#ff3a1a"/><path d="M21 30 Q27 28 33 30 Q32 37 27 37 Q22 37 21 30Z" fill="#3a0606"/><path d="M8 52 Q27 34 46 52Z" fill="#d9a074" stroke="#4a1a08" stroke-width="2"/><path d="M14 8 l-4 -4 M40 8 l4 -4 M27 3 V0" stroke="#ff5a2a" stroke-width="2.4" stroke-linecap="round"/>',
 'bloodapoc': '<rect x="0" y="0" width="54" height="30" fill="#5a0610" opacity=".55"/>' + ''.join(f'<path d="M{x} {y} v6" stroke="#e0182a" stroke-width="2" stroke-linecap="round"/>' for x, y in [(6,4),(14,12),(22,6),(36,10),(44,3),(50,14),(30,18),(10,22)]) + AXE('translate(28 22) rotate(-20) scale(.27)', 90, True) + '<path d="M2 50 H52" stroke="#c0182a" stroke-width="3"/>',
 'lastdrop': DROP(27, 20, 1.3) + '<ellipse cx="27" cy="46" rx="18" ry="4" fill="#7a0612"/><ellipse cx="27" cy="46" rx="10" ry="2.2" fill="none" stroke="#ff6a7a" stroke-width="1.2"/><ellipse cx="27" cy="46" rx="16" ry="3.4" fill="none" stroke="#c0182a" stroke-width="1" opacity=".6"/><path d="M27 34 V38" stroke="#c0182a" stroke-width="2.4" stroke-linecap="round"/>',
 'bloodletting': '<path d="M6 44 Q20 38 34 42" stroke="#d9a074" stroke-width="9" stroke-linecap="round" fill="none"/><path d="M18 40 L24 44" stroke="#c0182a" stroke-width="2.4"/>' + AXE('translate(36 18) rotate(-35) scale(.24)', 80) + DROP(20, 50, .45) + DROP(28, 52, .35),
 'brutaldrag': '<path d="M50 30 H30" stroke="#c8ccd4" stroke-width="2.6" stroke-dasharray="3.4 2"/><path d="M4 22 H14 M2 32 H12 M6 42 H14" stroke="#a08060" stroke-width="2" stroke-linecap="round"/><circle cx="50" cy="30" r="4" fill="#5a2a1a" stroke="#1a0804" stroke-width="1.6"/>' + AXE('translate(24 30) rotate(-90) scale(.24)', 70),
 'mountainsplit': '<path d="M2 50 L20 16 L27 28 L34 14 L52 50Z" fill="#6a6e78" stroke="#2a2e38" stroke-width="2"/><path d="M27 28 L25 36 L29 42 L26 50" stroke="#ff6a2a" stroke-width="2.4" fill="none"/><path d="M16 22 L20 16 L24 22 M30 20 L34 14 L38 20" fill="#f4f8fc" stroke="none"/>' + AXE('translate(27 14) rotate(8) scale(.22)', 70),
 'worldbreaker': '<ellipse cx="27" cy="46" rx="24" ry="6" fill="#4a3a2a"/><path d="M8 46 L16 40 M27 46 L27 38 M46 46 L38 40 M14 48 L6 52 M40 48 L48 52" stroke="#ff6a2a" stroke-width="2.2" stroke-linecap="round"/><ellipse cx="27" cy="44" rx="14" ry="3" fill="none" stroke="#ffb070" stroke-width="1.4" opacity=".7"/>' + AXE('translate(27 14) scale(.26)', 80),
 'bloodreaper': '<path d="M6 38 Q10 8 44 6" stroke="#c0182a" stroke-width="5" fill="none" opacity=".75" stroke-linecap="round"/><path d="M10 40 Q14 14 46 12" stroke="#ff6a7a" stroke-width="1.4" fill="none" opacity=".7"/>' + AXE('translate(32 24) rotate(40) scale(.26)', 80, True) + DROP(12, 48, .45),
}
import json
js = 'Object.assign(CARD_ART, ' + json.dumps(NEWART) + ');\n'
rep("/* === KRIEGER-NEUAUFLAGE (Daten/Mechanik) ENDE === */", js + "/* === KRIEGER-NEUAUFLAGE (Daten/Mechanik) ENDE === */")

# Paladin / Gladiator
rep("if(st.thorns){ dealDamage(e, st.thorns); }", "if(st.thorns){ dealDamage(e, plThornDmg(h)); }")
rep("total += dealDamage(h, v); hitSet.add(h);", "const plB0 = h.block; { const sp = plSplit(h, v); if(sp){ total += dealDamage(h, sp.a); dealDamage(sp.p, sp.b); try { plOathFx(sp.p, h, true); } catch(e){} } else total += dealDamage(h, v); } hitSet.add(h); plOnHit(h, v, plB0, e);")
rep("    ['thorns','flameArmor','frostArmor','staticArmor','invis','taunt'].forEach(k => delete h.status[k]);", "    plTurnStart(h); ['flameArmor','frostArmor','staticArmor','invis'].forEach(k => delete h.status[k]);")
rep("async function enemyTurn(){ if(PREVIEW) return;", "async function enemyTurn(){ if(PREVIEW) return; plTeamTurnEnd();")
rep("  heroList().forEach(h => {\n    h.block = 0;", "  heroList().forEach(h => {\n    plCounter(h);\n    h.block = 0;")
rep("    if(h.spec === 'gladiator'){                                    // Warrior's Glory", "    if(false && h.spec === 'gladiator'){                           // Warrior's Glory (ersetzt durch Counterstrike)")
PART = {
 'shieldfaith': '<path d="M27 4 L46 11 V26 Q46 42 27 50 Q8 42 8 26 V11Z" fill="#2c66c4" stroke="#0a2040" stroke-width="2.4"/><path d="M27 10 L40 15 V26 Q40 38 27 44 Q14 38 14 26 V15Z" fill="#4a90e2"/><path d="M27 15 V40 M17 25 H37" stroke="#ffe27a" stroke-width="4.4" stroke-linecap="round"/><circle cx="27" cy="25" r="16" fill="#fff6c8" opacity=".18"/>',
 'enduringthorns': '<path d="M27 6 L44 12 V26 Q44 40 27 48 Q10 40 10 26 V12Z" fill="#6a6e78" stroke="#1a1e28" stroke-width="2.2"/><path d="M6 20 Q18 8 30 18 Q40 28 50 16 M4 36 Q16 26 28 36 Q40 46 50 34" stroke="#3a7a2a" stroke-width="3" fill="none"/><path d="M12 13 l-3 -4 M22 13 l1 -5 M34 21 l3 -4 M44 20 l4 -2 M10 30 l-4 -2 M22 31 l0 -5 M34 38 l3 4 M46 36 l4 2" stroke="#c8e0a0" stroke-width="2" stroke-linecap="round"/><circle cx="27" cy="27" r="22" fill="none" stroke="#ffd76a" stroke-width="1.4" stroke-dasharray="3 3"/>',
 'retribaura': '<circle cx="27" cy="27" r="22" fill="#ffd76a" opacity=".18"/><circle cx="27" cy="27" r="16" fill="none" stroke="#ffd76a" stroke-width="2"/>' + ''.join(f'<path d="M27 27 L{27+22*__import__("math").cos(a*__import__("math").pi/4):.1f} {27+22*__import__("math").sin(a*__import__("math").pi/4):.1f}" stroke="#c84a2a" stroke-width="2.2"/>' for a in range(8)) + '<path d="M27 14 L30 24 L40 27 L30 30 L27 40 L24 30 L14 27 L24 24Z" fill="#ffe9a0" stroke="#8a5a10" stroke-width="1.4"/>',
 'unbreakfaith': '<path d="M27 4 L46 11 V26 Q46 42 27 50 Q8 42 8 26 V11Z" fill="#e8d080" stroke="#5a3a08" stroke-width="2.4"/><path d="M27 12 V42 M15 24 H39" stroke="#c41a1a" stroke-width="4.4" stroke-linecap="round"/><path d="M14 8 L20 18 L16 22 L24 34" stroke="#3a2a10" stroke-width="1.6" fill="none" opacity=".5"/><path d="M4 50 H50" stroke="#ffd76a" stroke-width="2.4"/>',
 'thornsjudg': '<circle cx="27" cy="27" r="8" fill="#ffe9a0" stroke="#8a5a10" stroke-width="2"/>' + ''.join(f'<path d="M{27+10*__import__("math").cos(a):.1f} {27+10*__import__("math").sin(a):.1f} L{27+24*__import__("math").cos(a):.1f} {27+24*__import__("math").sin(a):.1f}" stroke="#3a7a2a" stroke-width="3.4" stroke-linecap="round"/><path d="M{27+16*__import__("math").cos(a)+2:.1f} {27+16*__import__("math").sin(a):.1f} l3 -3" stroke="#c8e0a0" stroke-width="1.6"/>' for a in [i*0.785 for i in range(8)]),
 'celestialfort': '<ellipse cx="14" cy="44" rx="12" ry="5" fill="#f4f8fc" opacity=".85"/><ellipse cx="40" cy="45" rx="13" ry="5" fill="#f4f8fc" opacity=".85"/><path d="M12 42 V20 H18 V14 H24 V20 H30 V14 H36 V20 H42 V42Z" fill="#c8ccd4" stroke="#3a3e48" stroke-width="2"/><path d="M24 42 V32 Q27 28 30 32 V42Z" fill="#2a2e38"/><path d="M27 4 V12 M23 8 H31" stroke="#ffe27a" stroke-width="2.6" stroke-linecap="round"/><circle cx="27" cy="26" r="20" fill="#fff6c8" opacity=".12"/>',
}
rep("/* === KRIEGER-NEUAUFLAGE (Daten/Mechanik) ENDE === */", 'Object.assign(CARD_ART, ' + json.dumps(PART) + ');\n/* === KRIEGER-NEUAUFLAGE (Daten/Mechanik) ENDE === */')

# Gladiator-Haken
rep("  if(h.dead){ h.turnDone = true; return checkTeamDone(); }\n  for(const x of heroList()) if(x.spec === 'acolyte'", "  if(KX && KX.endTurn && !h.dead){ h.turnDone = true; if(!PREVIEW){ floatText(h, 'Turn ends', 'status-f'); refreshUI(); } return checkTeamDone(); }\n  if(h.dead){ h.turnDone = true; return checkTeamDone(); }\n  for(const x of heroList()) if(x.spec === 'acolyte'")
rep("if(opt === 'pierce'){ const b = t.block;", "if(opt === 'pierce' || KX.pierce){ const b = t.block;")
rep("   m2StatsHook(c, s, d);", "   m2StatsHook(c, s, d); if(s.kx && s.kx.adapt) s.style = c.upgraded ? 'glAdaptUp' : 'glAdapt';")
rep("  if(s.style) L.push(`${s.style === 'def' ? 'Defensive' : 'Offensive'}.`);", "  if(s.style === 'def' || s.style === 'off') L.push(`${s.style === 'def' ? 'Defensive' : 'Offensive'}.`);")
rep("<h3>${cardName(c)} – ${st.style === 'def' ? 'Defensive' : 'Offensive'} bonus</h3>", "<h3>${cardName(c)} – ${st.style === 'def' ? 'Defensive bonus' : st.style === 'off' ? 'Offensive bonus' : 'choose one'}</h3>")
rep("if(n >= 1 && n <= 3){ ev.preventDefault(); ev.stopPropagation(); done(DRUNK_OPTS[st.style][n - 1].id); }", "if(n >= 1 && n <= DRUNK_OPTS[st.style].length){ ev.preventDefault(); ev.stopPropagation(); done(DRUNK_OPTS[st.style][n - 1].id); }")
SH = lambda x, y, s=1, c='#c99536', st='#5a3e12': f'<path transform="translate({x} {y}) scale({s})" d="M0 -22 L18 -15 V0 Q18 15 0 22 Q-18 15 -18 0 V-15Z" fill="{c}" stroke="{st}" stroke-width="2.4"/>'
SW = lambda tr, c='#e8ecf2': f'<g transform="{tr}"><path d="M0 -24 L3 -18 V10 H-3 V-18Z" fill="{c}" stroke="#2a2e38" stroke-width="1.4"/><path d="M-8 10 H8" stroke="#c99536" stroke-width="3.4" stroke-linecap="round"/><path d="M0 12 V20" stroke="#5a3a1a" stroke-width="3.4"/><circle cy="22" r="2.6" fill="#c99536"/></g>'
GART = {
 'garenaguard': SH(27, 27) + '<path d="M27 14 V40 M16 24 H38" stroke="#f3cf7a" stroke-width="3" stroke-linecap="round"/><path d="M6 10 l6 4 M48 10 l-6 4 M4 30 h6 M50 30 h-6" stroke="#ffd04a" stroke-width="2.4" stroke-linecap="round"/>',
 'gfinishing': SW('translate(28 26) rotate(40)') + '<path d="M8 44 Q20 30 40 34" stroke="#ff4a3a" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="40" cy="12" r="6" fill="#3a0a0a" stroke="#ff4a3a" stroke-width="2"/><path d="M37 9 l6 6 M43 9 l-6 6" stroke="#ff8a7a" stroke-width="1.8"/>',
 'gsandstorm': '<path d="M4 18 Q20 10 34 18 Q46 26 52 16 M2 30 Q18 22 30 30 Q42 38 52 28 M6 42 Q20 36 32 42" stroke="#d8b878" stroke-width="3" fill="none" stroke-linecap="round" opacity=".85"/>' + SH(30, 30, .8, '#a8b0bc', '#2a2e38') + '<path d="M22 24 l16 12 M38 24 l-16 12" stroke="#c8a060" stroke-width="2" opacity=".7"/>',
 'gendurance': SH(27, 26) + '<path d="M17 18 L24 26 L20 30 L28 38" stroke="#3a2a10" stroke-width="1.8" fill="none" opacity=".6"/><path d="M38 40 h10 M43 35 v10" stroke="#7ab8ff" stroke-width="3.2" stroke-linecap="round"/><path d="M8 44 Q27 52 46 44" stroke="#f3cf7a" stroke-width="2" fill="none"/>',
 'gshieldexpl': '<circle cx="27" cy="27" r="22" fill="#ff8a3a" opacity=".25"/>' + ''.join(f'<path transform="translate(27 27) rotate({a})" d="M0 -8 L4 -24 L-4 -24Z" fill="#c99536" stroke="#5a3e12" stroke-width="1.2"/>' for a in range(0, 360, 45)) + '<circle cx="27" cy="27" r="9" fill="#fff2c0" stroke="#ff8a3a" stroke-width="2"/>',
 'gbarrage': SH(14, 30, .6) + SH(27, 22, .7) + SH(40, 30, .6) + '<path d="M6 48 L14 40 M27 50 V40 M48 48 L40 40" stroke="#f3cf7a" stroke-width="2.6" stroke-linecap="round"/>',
 'gking': '<path d="M10 22 L14 8 L21 16 L27 4 L33 16 L40 8 L44 22Z" fill="#f3cf7a" stroke="#5a3e12" stroke-width="2"/><circle cx="27" cy="12" r="2" fill="#c41a1a"/>' + SH(27, 36, .62) + '<path d="M27 28 V44 M20 34 H34" stroke="#fff2c0" stroke-width="2.4"/>',
 'gpeople': '<path d="M4 50 Q8 36 14 40 Q18 30 22 38 Q27 28 32 38 Q36 30 40 40 Q46 36 50 50Z" fill="#5a4a6a" opacity=".85"/>' + '<path d="M27 6 L36 12 L27 18 L18 12Z M18 12 V20 Q27 26 36 20 V12" fill="#f3cf7a" stroke="#5a3e12" stroke-width="1.6"/><path d="M10 22 l-4 -6 M44 22 l4 -6 M27 2 V-2" stroke="#ffd04a" stroke-width="2" stroke-linecap="round"/><path d="M22 30 L27 24 L32 30" stroke="#f3cf7a" stroke-width="2.4" fill="none"/>',
 'gaegiscata': '<circle cx="27" cy="27" r="24" fill="#4a90e2" opacity=".2"/><circle cx="27" cy="27" r="16" fill="none" stroke="#8ac8ff" stroke-width="2.4"/>' + SH(27, 27, .7, '#4a90e2', '#0a2a4a') + ''.join(f'<path transform="translate(27 27) rotate({a})" d="M0 -18 L2 -26 L-2 -26Z" fill="#cfe8ff"/>' for a in range(0, 360, 30)),
 'gtitanstrike': SH(22, 28, .95, '#8a8e98', '#2a2e38') + '<path d="M36 10 L50 28 L36 46" stroke="#f3cf7a" stroke-width="3.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M44 18 L52 28 L44 38" stroke="#fff2c0" stroke-width="2" fill="none"/>',
 'gcounterhit': SH(20, 28, .9, '#4a90e2', '#0a2a4a') + '<path d="M28 24 Q40 14 50 22 M44 16 L50 22 L43 26" stroke="#ff8a3a" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M8 40 L4 46 M14 44 L12 50" stroke="#8ac8ff" stroke-width="2" stroke-linecap="round"/>',
}
rep("/* === KRIEGER-NEUAUFLAGE (Daten/Mechanik) ENDE === */", 'Object.assign(CARD_ART, ' + json.dumps(GART) + ');\n/* === KRIEGER-NEUAUFLAGE (Daten/Mechanik) ENDE === */')
# ---- ungenutzte Bilder der alten Krieger-Karten löschen (Quelltext)
import json as _j
_R = _j.load(open('/tmp/removed.json')) if False else None
OLD = ["strike","defend","crush","quick","twin","bash","brace","cleave","ironwall","intimidate","hamstring","fortress","secondwind","whirlwind","judgment","sunder","bloodstrike","mending","rendsweep","holystrike","thornshield","meatshank","reckless","rally","spikedwall","bloodlust","savage","battlecry","riposte","holylight","rampage","martyr","bloodbath","sanctuary","heavyblow","shoulder","warcry","counter","battlefury","laststand","earthshaker","ironwill","titanstrike","warbanner","brutalswing","shieldwall","sundering","cataslam","crusade","shieldstrike","aegis","bastion","hallowstrike","prayershield","blessedward","vigil","consecrate","lightbulwark","penance","layhands","divineshield","radiance","judgelight","holyoath","crusadewall","heavenwrath","sanctum","thornhalo","archangel","holyavenger","bladestorm","champion","feint","shieldslam","crowdplease","parry","netthrow","trident","gladius","scutum","thumbsup","counterthrust","attrition","vetpoise","chariot","perfectform","netandtrident","crowdroar","emperorfavor","freedom","executioner","skullbash","warpaint","gnawbone","cleaver","bloodroar","axethrow","gore","toughhide","bloodfrenzy","skullsplit","feast","rampcharge","warlordfury","unstoppable","bloodpact","decapitate","ragnarok","bloodavatar"]
_src = open('/home/claude/ev2/warrior.js').read() + open('/home/claude/ev2/paladin.js').read() + open('/home/claude/ev2/gladiator.js').read()
USED = set(re.findall(r"artFrom:'(\w+)'", _src))
_ca = s.index('const CARD_ART = {};')
_lines = s[_ca:].split('\n'); _del = []
for i, l in enumerate(_lines):
    m = re.match(r'^(\w+):`', l)
    if m and m.group(1) in OLD and m.group(1) not in USED and m.group(1) not in ('cleaver',) and l.rstrip().endswith('`,'):
        _del.append(m.group(1)); _lines[i] = None
s = s[:_ca] + '\n'.join(x for x in _lines if x is not None)
print('alte Kartenbilder gelöscht:', len(_del), sorted(_del))
rep("/* === KRIEGER-NEUAUFLAGE (Daten/Mechanik) ENDE === */", "for(const k of " + json.dumps(sorted(set(OLD) - USED)) + ") if(!CARDS[k]) delete CARD_ART[k];   // ungenutzte alte Bilder\n/* === KRIEGER-NEUAUFLAGE (Daten/Mechanik) ENDE === */")

rep("    if(!PREVIEW && first.el && target.el && first.el.before){ first.el.before(target.el); retrigger(target.el, 'hit');", "    if(!PREVIEW && first.el && target.el && first.el.before){ krFlip(() => first.el.before(target.el));")
rep("if(a.el && b.el && a.el.parentNode) a.el.parentNode.insertBefore(b.el, a.el);", "if(a.el && b.el && a.el.parentNode) krFlip(() => a.el.parentNode.insertBefore(b.el, a.el));")
rep("  const SFX_DB = {rage:-2,", "  const SFX_DB = {click:8, rage:-2,")
