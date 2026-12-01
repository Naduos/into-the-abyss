# 29.11. abends: kleine Balance-Änderungen
a = "  provoke:     {name:'Provoke',         rarity:'common',   cost:3, type:'skill', taunt:true, guard:2, up:{cost:-1}, upText:'−1 cost'},"
assert s.count(a) == 1; s = s.replace(a, a.replace("cost:3,", "cost:2,"))
# Drunk Kung Fu Master neu: Dual Edged Bottle (beide Merkmale), Drunken Thief, Taunted
def _r(a, b, n=1):
  global s
  assert s.count(a) == n, (a, s.count(a)); s = s.replace(a, b)
_r("  if(!st || !st.style) return dispatch(a);", "  if(!st || !st.style) return dispatch(a);\n  if(st.style === 'both') return dmPickBoth(a, c);")
_r("  const opt = s.style ? (S.playOpt || DRUNK_OPTS[s.style][0].id) : null;",
   "  const opt = s.style ? (S.playOpt || (s.style === 'both' ? 'steal|plunder' : DRUNK_OPTS[s.style][0].id)) : null;\n  const optHas = x => !!opt && String(opt).split('|').includes(x);")
_r("  if(s.style) floatText(h, DRUNK_OPTS[s.style].find(o => o.id === opt).name + '!', 'status-f');",
   "  if(s.style){ const OL = [...(DRUNK_OPTS[s.style] || []), ...DRUNK_OPTS.def, ...DRUNK_OPTS.off]; floatText(h, String(opt).split('|').map(id => (OL.find(o => o.id === id) || {name:id}).name).join(' + ') + '!', 'status-f'); }")
for k in ['solo', 'pierce', 'steal', 'heal', 'transfer', 'plunder']:
  a = "opt === '%s'" % k
  n = s.count(a)
  assert n >= 1, a
  s = s.replace(a, "optHas('%s')" % k)
_r("if(optHas('steal')){ const got = blockBefore - t.block; if(got > 0) gainBlock(h, got); }",
   "if(optHas('steal')){ const got = blockBefore - t.block; if(got > 0) gainBlock(h, got * (1 + (h.status.dmthief || 0))); }")
_r("  if(s.style === 'def' || s.style === 'off') L.push(`${s.style === 'def' ? 'Defensive' : 'Offensive'}.`);",
   "  if(s.style === 'def' || s.style === 'off') L.push(`${s.style === 'def' ? 'Defensive' : 'Offensive'}.`);\n  else if(s.style === 'both') L.push('Defensive. Offensive.');")
_r("  const taunter = tauntHero();\n  if(taunter && !TAUNT_KEEPS.has(type)){",
   "  const taunter = dmTauntedBy(e) || tauntHero();                   // Taunted (Einzel-Taunt) geht vor\n  if(taunter && !TAUNT_KEEPS.has(type)){")
_r("      if(e.status.vulnerable) e.status.vulnerable--;", "      if(e.status.vulnerable) e.status.vulnerable--;\n      dmEnemyActed(e);")
_r("function updateUnit(u){ if(PREVIEW) return;\n", "function updateUnit(u){ if(PREVIEW) return;\n  dmSyncTaunted(u);\n")
# Hover-Erklärung Offensive/Defensive: jede Wahl in eigener Zeile
def _opt(name, txt, col): return f'<span class="kwo" style="--oc:{col}"><i>{name}</i>{txt}</span>'
_off = "Choose one when you play it:" + _opt('Plunder', 'Steal 1 buff per target: Taunt → Taunt, Strength → Power, Bulwark → Guard, Intangible → Invisible.', '#ff8a5a') + _opt('Pierce', 'Ignores Block.', '#ff8a5a') + _opt('Focus', 'If all hits land on the same enemy, every hit Crits.', '#ff8a5a')
_def = "Choose one when you play it:" + _opt('Absorb', 'Damage that hits Block becomes your own Block.', '#6ab8ff') + _opt('Pass the Hangover', 'Every hit passes 1 stack of your debuffs to the target.', '#6ab8ff') + _opt('Second Wind', 'Heal 1 per hit.', '#6ab8ff')
_r("['strengthIcon','Offensive (Drunk Master)','When you play it, choose one: <b>Plunder</b> – steals one buff per target (Taunt, Strength → Power, Bulwark → Guard, Intangible → Invisible). <b>Pierce</b> – ignores Block. <b>Focus</b> – if all hits land on the same enemy, every hit Crits.'],",
   "['strengthIcon','Offensive (Drunk Master)','" + _off + "'],")
_r("['roleGuardIcon','Defensive (Drunk Master)','When you play it, choose one: <b>Absorb</b> – damage that hits Block becomes your own Block. <b>Pass the Hangover</b> – every hit passes 1 stack of your debuffs to the target. <b>Second Wind</b> – heal 1 per hit.'],",
   "['roleGuardIcon','Defensive (Drunk Master)','" + _def + "'],")
_r("</head>", "<style>.kwo{display:block;margin-top:5px;padding:2px 0 2px 8px;border-left:2px solid var(--oc,#ffcf6a)}.kwo i{display:block;font:700 11.5px/1.3 Inter,sans-serif;font-style:normal;color:var(--oc,#ffcf6a)}</style>\n</head>")
# Plunder: Buff wird 1:1 gestohlen (Boss-Mechaniken nicht)
import re as _re
_i = s.index("          if(optHas('plunder') && !plundered.has(t) && !t.dead){")
_j = s.index("          if(s.leech && dealt > 0 && leeched < s.leechCap)", _i)
s = s[:_i] + "          if(optHas('plunder') && !plundered.has(t) && !t.dead){ if(dmPlunderSteal(h, t)) plundered.add(t); }   // Plunder: einen Buff 1:1 stehlen (pro Ziel 1×)\n" + s[_j:]
_r("if(!t.hero && t.status && t.status.bulwark) amount = Math.round(amount * (1 - t.status.bulwark / 100));", "if(t.status && t.status.bulwark) amount = Math.round(amount * (1 - t.status.bulwark / 100));")
_r("if(!t.hero && t.status && t.status.intangible) amount = Math.min(amount, 1);", "if(t.status && t.status.intangible) amount = Math.min(amount, 1);", 2)
_r("{id:'plunder',  name:'Plunder',      text:'Steals one buff per target and gives it to you: Taunt → your Taunt, Strength → your Power (max 3), Bulwark → your Guard, Intangible → you become Invisible.'},",
   "{id:'plunder',  name:'Plunder',      text:'Steals 1 stack of a buff per target.'},")
_r(_opt('Plunder', 'Steal 1 buff per target: Taunt → Taunt, Strength → Power, Bulwark → Guard, Intangible → Invisible.', '#ff8a5a'), _opt('Plunder', 'Steals 1 stack of a buff per target.', '#ff8a5a'))
# Unremovable-Buffs: Tooltip-Zusatz + Schloss, solange eine Buff-Entfernen/-Klauen-Karte gehovert/gezogen wird
_r("    return `<div class=\"status s-${k}\" data-tip=\"${d.tip(n, u)}\">${SVG[d.icon]}",
   "    const lk = isLockedBuff(u, k);\n    return `<div class=\"status s-${k}${lk ? ' locked' : ''}\" data-tip=\"${d.tip(n, u)}${lk ? ' · Unremovable.' : ''}\">${lk ? '<i class=\"st-lock\">' + LOCK_SVG + '</i>' : ''}${SVG[d.icon]}")
_r("attackValue = (e, base) => { let v = Math.max(0, base + (e.status.strength || 0)", "attackValue = (e, base) => { let v = Math.max(0, base + (e.status.strength || 0) + (e.status.eclipse || 0)")
_r("enter:async e => { applyStatus(e, 'strength', 3); e.passive.lifesteal = 1; }", "enter:async e => { applyStatus(e, 'eclipse', 3); e.passive.lifesteal = 1; }")
_r("</head>", """<style>.status.locked{position:relative}.status .st-lock{display:none;position:absolute;left:-6px;top:-7px;width:12px;height:13px;z-index:2;pointer-events:none;filter:drop-shadow(0 1px 1px #000)}.status .st-lock svg{width:12px;height:13px}
body.lockview .status.locked .st-lock{display:block;animation:lockPop .25s ease-out}body.lockview .status.locked>svg{filter:grayscale(.7) brightness(.75)}
@keyframes lockPop{from{transform:scale(.3);opacity:0}to{transform:scale(1);opacity:1}}</style>
</head>""")
_r("  sturdybody:  {name:'Sturdy Body',     rarity:'common',   cost:2, type:'block', block:9,", "  sturdybody:  {name:'Sturdy Body',     rarity:'common',   cost:2, type:'block', block:10,")
# Kartenfarben nur nach Typ (Angriff rot, Skill lila, Block blau, Buff gelb) – keine Klassen-Hintergründe
_r(".card.c-assassin{background:linear-gradient(160deg,#1e2a22,#0e1410)}", "")
_r(".card.c-assassin.attack{background:linear-gradient(160deg,#2e2a22,#14100c)}", "")
# Fix: Schadensanzeige über Helden griff sich das Heil-Vorschau-Feld (.incoming.dmgprev.healprev) → dauerhafte Doppelanzeigen
_r("    const box = h.el && h.el.querySelector('.incoming'); if(!box) continue;",
   "    const all = h.el ? [...h.el.querySelectorAll('.hudstack > .incoming:not(.dmgprev)')] : []; const box = all[all.length - 1]; if(!box) continue;\n    all.slice(0, -1).forEach(x => x.remove());                          // alte Doppelte aufräumen")
# Skills/Block ohne Ziel, die nur den Spieler selbst betreffen: "Self only" anzeigen (z. B. Gain 2 Guard)
_r("  const tag = s.morphed ? '' : d.selfOnly ? '<span class=\"tgt\">Self only</span>' : heroTargetable(d) ? '<span class=\"tgt\">Any hero</span>' : '';",
   """  const selfish = !d.selfOnly && !heroTargetable(d) && (d.type === 'skill' || d.type === 'block') && !s.dmg && !needsTarget(s)
    && !/\\bALL\\b|Choose an enemy|hero's hand|team's|Every hero|An ally|Servant|Summon|Sacrifice|Swap|Soulbind|Imprint|last enemy|Targets/i.test(L.join(' ').replace(/<[^>]+>/g, ''));
  const tag = s.morphed ? '' : (d.selfOnly || selfish) ? '<span class="tgt">Self only</span>' : heroTargetable(d) ? '<span class="tgt">Any hero</span>' : '';""")
# Gestohlenes/entferntes Intangible: Phasen-Gegner (Phantom Duelist, Mirage Djinn) setzen eine Runde aus
_r("  for(const e of alive()) if(e.passive.phase){ if(e.status.intangible) delete e.status.intangible; else e.status.intangible = 1; updateUnit(e); }",
   "  for(const e of alive()) if(e.passive.phase){ if(e.phaseSkip){ e.phaseSkip--; updateUnit(e); continue; } if(e.status.intangible) delete e.status.intangible; else e.status.intangible = 1; updateUnit(e); }")
# Schadensvorschau über dem Helden: Bulwark und Intangible (z. B. geklaut) mit einrechnen
_r("    if(g > 0 && v > 0){ v = Math.ceil(v * (1 - Math.min(GUARD_MAX, g * GUARD_PCT)) - 1e-9); g--; }\n    total += v;",
   "    if(h.status.bulwark && v > 0) v = Math.round(v * (1 - h.status.bulwark / 100));   // Bulwark (z. B. geklaut)\n    if(h.status.intangible && v > 0) v = Math.min(v, 1);                     // Intangible: höchstens 1 pro Treffer\n    if(g > 0 && v > 0){ v = Math.ceil(v * (1 - Math.min(GUARD_MAX, g * GUARD_PCT)) - 1e-9); g--; }\n    total += v;")
_r("  return total + (h.status.poison || 0);                                       // Gift am Rundenende (Block fängt es ab)",
   "  return total + (h.status.intangible ? Math.min(1, h.status.poison || 0) : (h.status.poison || 0));   // Gift (Intangible: höchstens 1)")
_r("const PARTY_HP = {1:0.33, 2:1, 3:1.85, 4:2.9};", "const PARTY_HP = {1:0.38, 2:1, 3:1.8, 4:2.7};")
# Buffs mehrfach gespielt: Wirkung × Anzahl (bcp), Stufen-Buffs addieren nicht mehr ihre Schwelle
_r("    if(s.buff){ (s.buffAll ? living() : [h]).forEach(x => applyStatus(x, s.buff.key, s.buff.n));", "    if(s.buff){ (s.buffAll ? living() : [h]).forEach(x => buffApply(x, s.buff.key, s.buff.n));")
_r("if(n && L[t.id] === n && h.m2){ h.m2.icBonus = (h.m2.icBonus || 0) + 1; }", "if(n && L[t.id] === n && h.m2){ h.m2.icBonus = (h.m2.icBonus || 0) + bcp(h, 'infCircuit'); }")
_r("M.lcount % Math.max(1, h.status.stormEngine) === 0){ s.hits += 3;", "M.lcount % Math.max(1, h.status.stormEngine) === 0){ s.hits += 3 * bcp(h, 'stormEngine');")
_r("    const n = h.status.avatarEl;\n", "    const n = h.status.avatarEl * bcp(h, 'avatarEl');\n")
_r("if(h.status.avatarEl && M.lcount % (h.status.avatarEl >= 3 ? 2 : 3) === 0) s.hits += 1;", "if(h.status.avatarEl && M.lcount % (h.status.avatarEl >= 3 ? 2 : 3) === 0) s.hits += bcp(h, 'avatarEl');")
_r("if(m2BurnKeeps()) e.status.burn += 2; else e.status.burn--;", "if(m2BurnKeeps()) e.status.burn += 2 * living().reduce((a, u) => a + bcp(u, 'eternalFlame'), 0); else e.status.burn--;")
_r("    if(h.status.pyramid){ h.energy = Math.min(MAX_SAVED_ENERGY, h.energy + 1); floatText(h, '+1 Energy', 'blk'); alive().forEach(e => applyStatus(e, 'owed', 5)); updateUnit(h); }",
   "    if(h.status.pyramid){ const c = bcp(h, 'pyramid'); h.energy = Math.min(MAX_SAVED_ENERGY, h.energy + c); floatText(h, `+${c} Energy`, 'blk'); alive().forEach(e => applyStatus(e, 'owed', 5 * c)); updateUnit(h); }")
_r("    craftCards(h, {kind:'gift', n:1, to:'target'}, t);\n  }\n  for(const h of living()) if(h.spec === 'knockout')",
   "    craftCards(h, {kind:'gift', n:bcp(h, 'soulAnvil'), to:'target'}, t);\n  }\n  for(const h of living()) if(h.spec === 'knockout')")
_r("    if((x.status.dreameater || 0) >= 2) drawCards(x, 1);", "    if((x.status.dreameater || 0) >= 2) drawCards(x, bcp(x, 'dreameater'));")
_r("    if(x.status.sleepingeyes){ drawCards(x, 1); if(x.status.sleepingeyes >= 2){ x.energy = Math.min(MAX_SAVED_ENERGY, x.energy + 1);",
   "    if(x.status.sleepingeyes){ drawCards(x, bcp(x, 'sleepingeyes')); if(x.status.sleepingeyes >= 2){ x.energy = Math.min(MAX_SAVED_ENERGY, x.energy + bcp(x, 'sleepingeyes'));")
_r("if(!t.dead && t.status.dream && h.status.sleepingeyes && !eyesTouched.has(t)){ eyesTouched.add(t); addDream(t, 1); }", "if(!t.dead && t.status.dream && h.status.sleepingeyes && !eyesTouched.has(t)){ eyesTouched.add(t); addDream(t, bcp(h, 'sleepingeyes')); }")
_r("  if(h.status.communion) n *= 2;", "  if(h.status.communion) n *= 1 + bcp(h, 'communion');")
_r("      h.manaTurn = (h.manaTurn || 0) + m; h.energy = Math.min(MAX_SAVED_ENERGY, h.energy + m); floatText(h, `Heart of Venom! +${m} Energy`, 'crit-f'); drawCards(h, m);",
   "      const mc = m * bcp(h, 'heartVenom'); h.manaTurn = (h.manaTurn || 0) + mc; h.energy = Math.min(MAX_SAVED_ENERGY, h.energy + mc); floatText(h, `Heart of Venom! +${mc} Energy`, 'crit-f'); drawCards(h, mc);")
# Tooltip: wie oft gespielt
_r("    const lk = isLockedBuff(u, k);", "    const lk = isLockedBuff(u, k), bc = u.hero && u.bcopy && u.bcopy[k] > 1 && u.status[k] ? u.bcopy[k] : 0;")
_r("${lk ? ' · Unremovable.' : ''}\">", "${lk ? ' · Unremovable.' : ''}${bc ? ` · Played ${bc}× – effect ×${bc}.` : ''}\">")
# Karten-Upgrade: beim 3. Hammerschlag geht eine helle Welle von der Karte aus und deckt dabei die neue Version auf
_r("  const swap = ne => { try { AUDIO.sfx('upgraded'); } catch(e){} st.replaceChild(ne, st.firstChild);\n    st.style.filter = '';",
   """  const swap = ne => { try { AUDIO.sfx('upgraded'); } catch(e){}
    const old = st.firstChild; st.style.filter = '';
    ne.style.position = 'absolute'; ne.style.left = '0'; ne.style.top = '0'; ne.style.margin = '0'; st.appendChild(ne);   // neue Karte liegt auf der alten …
    const rv = ne.animate([{clipPath:'circle(0% at 50% 50%)'}, {clipPath:'circle(75% at 50% 50%)'}], {duration:520 * k, easing:'cubic-bezier(.3,.6,.4,1)', fill:'forwards'});   // … und wird von der Welle aufgedeckt
    rv.onfinish = () => { if(old && old.parentNode === st) old.remove(); ne.style.position = ''; ne.style.left = ''; ne.style.top = ''; ne.style.margin = ''; try { rv.cancel(); } catch(e){} ne.style.clipPath = ''; };
    const cr = st.getBoundingClientRect();
    for(let j = 0; j < 2; j++){                                          // helle Welle: kartenförmiger Lichtrand, der nach außen läuft
      const wv = document.createElement('i'); wv.className = 'gxup-wave'; wv.style.cssText = `left:${cr.left + cr.width / 2}px;top:${cr.top + cr.height / 2}px;width:${cr.width}px;height:${cr.height}px`; L.appendChild(wv);
      wv.animate([{opacity:0, transform:'translate(-50%,-50%) scale(.35)'}, {opacity:1, transform:'translate(-50%,-50%) scale(.75)', offset:.25}, {opacity:0, transform:`translate(-50%,-50%) scale(${j ? 2.1 : 1.6})`}],
        {duration:(j ? 900 : 650) * k, delay:j * 90 * k, easing:'cubic-bezier(.15,.65,.35,1)', fill:'both'}); }
    const fl = document.createElement('i'); fl.className = 'gxup-waveflash'; fl.style.cssText = `left:${cr.left + cr.width / 2}px;top:${cr.top + cr.height / 2}px`; L.appendChild(fl);
    fl.animate([{opacity:0, transform:'translate(-50%,-50%) scale(.2)'}, {opacity:.95, transform:'translate(-50%,-50%) scale(1)', offset:.18}, {opacity:0, transform:'translate(-50%,-50%) scale(2.6)'}], {duration:700 * k, easing:'ease-out', fill:'forwards'});""")
_r("</head>", "<style>.gxup-wave{position:fixed;border-radius:14px;border:3px solid #fff8dc;box-shadow:0 0 22px 6px rgba(255,236,170,.85),inset 0 0 18px 4px rgba(255,236,170,.6);pointer-events:none;z-index:3}.gxup-waveflash{position:fixed;width:260px;height:260px;border-radius:50%;background:radial-gradient(circle,rgba(255,252,235,.95),rgba(255,226,140,.55) 35%,rgba(255,210,110,0) 70%);pointer-events:none;z-index:2;mix-blend-mode:screen}</style>\n</head>")
# Upgrade: weicher, voller Woosh beim 3. Hammerschlag (Luft zieht auf, blüht hell auf, klingt warm aus – keine grellen Höhen)
_r("    coinclink(c, g, t, o = {}){", """    upwhoosh(c, g, t){
      const d = 0.62;
      const n = noiseSrc(c, t, t + d + 0.25), x = bp(c, 260, 0.9), lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2600;
      x.frequency.setValueAtTime(260, t); x.frequency.exponentialRampToValueAtTime(1700, t + d * 0.55); x.frequency.exponentialRampToValueAtTime(900, t + d);
      const ga = c.createGain(); ga.gain.setValueAtTime(0.0001, t); ga.gain.exponentialRampToValueAtTime(0.45, t + d * 0.42); ga.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.2);
      n.connect(x); x.connect(lp); lp.connect(ga); ga.connect(g.sfx);
      const n2 = noiseSrc(c, t + 0.05, t + d), x2 = bp(c, 600, 2.2), g2 = c.createGain(); g2.gain.setValueAtTime(0.0001, t + 0.05); g2.gain.exponentialRampToValueAtTime(0.12, t + d * 0.45); g2.gain.exponentialRampToValueAtTime(0.0001, t + d);
      x2.frequency.setValueAtTime(600, t + 0.05); x2.frequency.exponentialRampToValueAtTime(2200, t + d * 0.5); n2.connect(x2); x2.connect(g2); g2.connect(g.sfx);   // zweite, hellere Luftschicht
      [[392, .05], [587, .035], [784, .02]].forEach(([f, a], i) => { const og = c.createGain(); const t0 = t + d * 0.38 + i * 0.03;   // warmer „Aufblüh“-Akkord unter dem Woosh
        og.gain.setValueAtTime(0.0001, t0); og.gain.exponentialRampToValueAtTime(a, t0 + 0.06); og.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.9); osc(c, 'triangle', f, t0, t0 + 1).connect(og); og.connect(g.sfx); });
    },
    coinclink(c, g, t, o = {}){""")
_r("  const swap = ne => { try { AUDIO.sfx('upgraded'); } catch(e){}", "  const swap = ne => { try { AUDIO.sfx('upgraded'); AUDIO.sfx('upwhoosh'); } catch(e){}")
# Upgrade-Hammer: 3 Schläge klar aufsteigend (1. tief, 2. mittel, 3. hoch) – ohne Zufallstonhöhe
_r("      const big = o.n === 2, p = rnd(0.97, 1.03) * (1 + (o.n || 0) * 0.03);", "      const big = o.n === 2, p = [1, 1.12, 1.26][o.n || 0] || 1;")
_r("    const c = A.ctx, cents = (Math.random() * 2 - 1) * 85, made = []", "    const c = A.ctx, cents = kind === 'hammer' ? 0 : (Math.random() * 2 - 1) * 85, made = []")
# Elemental Mage: neues Aussehen (elemental_art.py)
exec(open('/home/claude/ev2/elemental_art.py').read())
_i = s.index("SPEC_ART.elemental = `"); _j = s.index("SPEC_ART.druid = `", _i)
s = s[:_i] + ART + s[_j:]
# Elemental Mage: Ruhe-Moment neu (Krone lodert auf, Blitz läuft über die Robe, Frost glitzert am Saum) + Zauber-Reaktion je Element
_i = s.index("  elemental(h){                                                       // Elemental: Feuer, Eis und Blitz fließen über der Hand zusammen")
_j = s.index("  rift(h){", _i)
s = s[:_i] + """  elemental(h){ elCastFx(h, 'all', true); return 'sparkle'; },             // Elemental: Krone lodert auf, Blitz zuckt über die Robe, Frost glitzert
""" + s[_j:]
_r("const AX = {\n", """function elPart(h, sel){                                                // Teil der Figur (Krone, Saum …) relativ zur Sprite-Mitte
  const sp = AX.sp(h), el = sp && sp.querySelector(sel); if(!el) return null;
  const r = el.getBoundingClientRect(), m = AX.mid(h), k = AX.sc(h) || 1;
  return {el, dx:(r.left + r.width / 2 - m.x) / k, dy:(r.top + r.height / 2 - m.y) / k, w:r.width / k, h:r.height / k};
}
function elCastFx(h, el, idle){                                         // Elemental Mage: Figur reagiert auf das Element der Karte
  if(PREVIEW || FASTFWD || !h || h.spec !== 'elemental' || !h.el || (typeof gxOff === 'function' && gxOff())) return;
  const k = typeof gxK === 'function' ? gxK() : 1, sp = AX.sp(h); if(!sp) return;
  const fire = el === 'fire' || el === 'all', ice = el === 'ice' || el === 'all', light = el === 'light' || el === 'all';
  const cr = elPart(h, '.el-crown-fl');
  if(fire && cr){                                                       // Flammenkrone lodert auf
    cr.el.style.transformBox = 'fill-box'; cr.el.style.transformOrigin = '50% 100%';
    cr.el.animate([{transform:'scale(1)', filter:'none'}, {transform:`scale(${idle ? 1.6 : 1.35},${idle ? 2.1 : 1.6})`, filter:'brightness(1.4) drop-shadow(0 0 4px #ffb43a)', offset:.25}, {transform:'scale(1.15,1.3)', offset:.6}, {transform:'scale(1)', filter:'none'}], {duration:(idle ? 1500 : 800) * k, easing:'ease-out'});
    AX.sparks(h, ['#ffd84a', '#ff8a2a', '#ffefb0'], idle ? 12 : 7, {dx:cr.dx, dy:cr.dy - cr.h * .3, dist:idle ? 34 : 22, sz:3, dur:(idle ? 1100 : 700) * k, spread:1.2, dir:-Math.PI / 2});
  }
  if(light){                                                            // Blitze zucken über Robe und Ärmel
    sp.querySelectorAll('.el-bolt').forEach((b, i) => b.animate([{opacity:0, strokeWidth:1.6}, {opacity:1, strokeWidth:2.8, offset:.08}, {opacity:.2, offset:.18}, {opacity:1, strokeWidth:2.4, offset:.3}, {opacity:0}], {duration:(idle ? 900 : 600) * k, delay:i * 70 * k}));
    const rb = elPart(h, '.el-robe'); if(rb) AX.sparks(h, ['#ffe94a', '#fff8c0'], idle ? 8 : 5, {dx:rb.dx, dy:rb.dy, dist:rb.w * .5, sz:2.5, shape:'glint', dur:500 * k});
  }
  if(ice){                                                              // Frost blitzt am Saum und an den Schulterstücken
    const fr = sp.querySelector('.el-frost'); if(fr) fr.animate([{filter:'none'}, {filter:'brightness(1.6) drop-shadow(0 0 3px #bff2ff)', offset:.3}, {filter:'none'}], {duration:(idle ? 1300 : 700) * k});
    sp.querySelectorAll('.el-pauldron').forEach(p => p.animate([{filter:'none'}, {filter:'brightness(1.3) drop-shadow(0 0 3px #8fe8ff)', offset:.35}, {filter:'none'}], {duration:(idle ? 1300 : 700) * k}));
    const hm = elPart(h, '.el-frost'); if(hm) AX.sparks(h, ['#e8fbff', '#8fe8ff', '#ffffff'], idle ? 10 : 6, {dx:hm.dx, dy:hm.dy, dist:hm.w * .45, sz:3, shape:'glint', dur:(idle ? 1000 : 600) * k});
  }
}
const AX = {
""")
_r("h._gxCard = c0 ? CARDS[c0.key] : null;", "h._gxCard = c0 ? CARDS[c0.key] : null; if(c0 && h.spec === 'elemental' && CARDS[c0.key].el && !PREVIEW) try { elCastFx(h, CARDS[c0.key].el); } catch(e){}")
# Intangible verständlicher erklärt (Wirkung unverändert); Unremovable mit kurzer Erklärung
_r("tip:() => `Intangible: all damage against it is reduced to 1 – hits, Poison, Burn and Nightmares.`}", "tip:() => `Intangible: takes at most 1 damage from anything – every hit, and every Poison, Burn or Nightmare tick.`}")
_r("${lk ? ' · Unremovable.' : ''}", "${lk ? ' · Unremovable: cannot be removed or stolen.' : ''}")
