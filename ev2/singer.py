# Singer (30.11.): Klasse mit Melody, Diss Rapper, Pop Idol
import re as _re
_D = '/home/claude/ev2/singer/'
_js = '\n'.join(open(_D + f).read() for f in ['data.js', 'mech.js', 'ui.js', 'avatars.js', 'fx.js', 'cardart.js'])
_css = open(_D + 'singer.css').read()
_scr = max(_re.finditer(r'<script>([\s\S]*?)</script>', s), key=lambda m: len(m.group(1)))
_end = _scr.end(1)
s = s[:_end] + '\n/* === SINGER (30.11.) === */\n' + _js + '\n' + s[_end:]
s = s.replace('</head>', '<style>' + _css + '</style></head>', 1)
# Melody: Cheer statt Energie zu Rundenbeginn
R("""    h.energy = Math.min(MAX_SAVED_ENERGY, h.energy + gain);
    evRoundStart(h);""", """    if(h.spec === 'melody') sgMelRefill(h); else h.energy = Math.min(MAX_SAVED_ENERGY, h.energy + gain);
    evRoundStart(h);""")
# Extra-Karten im nächsten Zug (Tempo, Up-Tempo, Collab)
R("""    drawCards(h, HAND_SIZE + (h.status.insight || 0));                 // Buff: Archmage's Insight""",
  """    drawCards(h, HAND_SIZE + (h.status.insight || 0) + (h.sgDrawBonus || 0)); h.sgDrawBonus = 0;                 // Buff: Archmage's Insight; Singer: Extra-Karten""")
# Anzeige am Helden
R("""<div class="ghud"></div><div class="m2hud"></div></div>` : ''}""", """<div class="ghud"></div><div class="m2hud"></div><div class="sghud"></div></div>` : ''}""")
# Choose: Ziel Held oder Gegner
R("""  $('#arena').classList.toggle('targeting', S.selKind === 'enemy');
  $('#arena').classList.toggle('heroTargeting', S.selKind === 'hero');""", """  $('#arena').classList.toggle('targeting', S.selKind === 'enemy' || S.selKind === 'both');
  $('#arena').classList.toggle('heroTargeting', S.selKind === 'hero' || S.selKind === 'both');""")
R("""(DRAG.kind === 'none' || (DRAG.kind === 'enemy' && alive().length === 1))));""", """(DRAG.kind === 'none' || ((DRAG.kind === 'enemy' || DRAG.kind === 'both') && alive().length === 1))));""")
R("""heroTargetable(d) ? '<span class="tgt">Any hero</span>' : '';""", """(d.choose || (CND_CTX && CND_CTX.h && typeof sgHeadHeal === 'function' && sgHeadHeal(CND_CTX.h, d))) ? '<span class="tgt sgtgt">Hero or enemy</span>' : heroTargetable(d) ? '<span class="tgt">Any hero</span>' : '';""")
# Angriffs-Klänge
R("""        glove:  () => {""", """        sgnote: () => { RG(t, [784, 988, 1175], 0.32, 0.05, 'triangle'); W(t + 0.05, 1200, 3200, 0.18, 0.06, 1.4); TH(t + 0.24, 170, 80, 0.12, 0.2); RG(t + 0.24, [1568], 0.4, 0.03); },
        sgmic:  () => { NZ(t, 260, 0.9, 0.08, 0.16); W(t + 0.02, 400, 1400, 0.2, 0.1, 0.9); TH(t + 0.2, 120, 46, 0.2, 0.34); NZ(t + 0.2, 900, 1.2, 0.07, 0.12); },
        sglaser:() => { TH(t, 1800, 600, 0.22, 0.05, 'triangle'); RG(t + 0.05, [1319, 1760, 2637], 0.35, 0.035); W(t + 0.16, 2000, 5200, 0.12, 0.1, 2); TH(t + 0.18, 150, 60, 0.14, 0.22); },
        glove:  () => {""")
# Effekt-Klänge
R("""    roar(c, g, t){""", """    sgmel(c, g, t, o = {}){                               // Melodie-Wechsel: kleiner Akkord je Melodie
      const ch = {melancholy:[57, 60, 64, 69], drive:[62, 66, 69, 74], lament:[60, 64, 67, 72]}[o.m] || [60, 64, 67, 72];
      ch.forEach((m, i) => { const s0 = t + i * 0.07, og = gainEnv(c, s0, 0.01, 0.045, 0.25, 0.7); osc(c, 'triangle', hz(m), s0, s0 + 1.1).connect(og); og.connect(g.sfx); og.connect(g.sfxRev); });
      const n = noiseSrc(c, t, t + 0.5), x = bp(c, 6000, 3), e = gainEnv(c, t, 0.15, 0.025, 0.1, 0.25); n.connect(x); x.connect(e); e.connect(g.sfx);
    },
    sgcheer(c, g, t){                                     // Jubel (dezent)
      for(let i = 0; i < 3; i++){ const s0 = t + i * 0.05, n = noiseSrc(c, s0, s0 + 0.5), x = bp(c, 1400 + i * 500, 1.4), e = gainEnv(c, s0, 0.06, 0.04, 0.12, 0.25); n.connect(x); x.connect(e); e.connect(g.sfx); }
    },
    sgovation(c, g, t){                                   // Applaus + Fanfare
      for(let i = 0; i < 26; i++){ const s0 = t + 0.05 + Math.random() * 1.1, n = noiseSrc(c, s0, s0 + 0.05), x = bp(c, 1800 + Math.random() * 1600, 1.2), e = decayEnv(c, s0, 0.001, 0.05, 0.035); n.connect(x); x.connect(e); e.connect(g.sfx); }
      [67, 72, 76, 79].forEach((m, i) => { const s0 = t + i * 0.09, og = gainEnv(c, s0, 0.01, 0.05, 0.18, 0.4); osc(c, 'sawtooth', hz(m), s0, s0 + 0.7).connect(lp(c, 2400)).connect(og); og.connect(g.sfx); og.connect(g.sfxRev); });
    },
    sgshutdown(c, g, t){                                  // Buhrufe + Plattenstopp
      [0, 0.12].forEach(d => { const o = osc(c, 'sawtooth', 160, t + d, t + d + 0.8), x = lp(c, 700, 2), og = gainEnv(c, t + d, 0.1, 0.06, 0.3, 0.35); o.frequency.linearRampToValueAtTime(120, t + d + 0.7); o.connect(x); x.connect(og); og.connect(g.sfx); });
      const o2 = osc(c, 'triangle', 600, t + 0.3, t + 1.1), og2 = gainEnv(c, t + 0.3, 0.01, 0.05, 0.3, 0.4); o2.frequency.exponentialRampToValueAtTime(60, t + 1); o2.connect(og2); og2.connect(g.sfx);
    },
    sgtumult(c, g, t){                                    // Tumult: Menge tobt, Trommelwirbel
      const n = noiseSrc(c, t, t + 1.1), x = bp(c, 900, 0.7), e = gainEnv(c, t, 0.2, 0.08, 0.4, 0.4); n.connect(x); x.connect(e); e.connect(g.sfx);
      for(let i = 0; i < 8; i++){ const s0 = t + i * 0.06, b = osc(c, 'sine', 130, s0, s0 + 0.1), bg = decayEnv(c, s0, 0.002, 0.12, 0.07); b.frequency.exponentialRampToValueAtTime(60, s0 + 0.08); b.connect(bg); bg.connect(g.sfx); }
    },
    sgspot(c, g, t){                                      // Scheinwerfer: Klack + Schimmer
      const n = noiseSrc(c, t, t + 0.06), x = hp(c, 1800), e = decayEnv(c, t, 0.001, 0.12, 0.04); n.connect(x); x.connect(e); e.connect(g.sfx);
      [84, 88, 91].forEach((m, i) => { const s0 = t + 0.06 + i * 0.05, og = gainEnv(c, s0, 0.01, 0.025, 0.1, 0.5); osc(c, 'sine', hz(m), s0, s0 + 0.8).connect(og); og.connect(g.sfx); og.connect(g.sfxRev); });
    },
    sgencore(c, g, t){                                    // Encore: aufsteigendes Glitzern
      [72, 76, 79, 84, 88].forEach((m, i) => { const s0 = t + i * 0.055, og = gainEnv(c, s0, 0.005, 0.04, 0.08, 0.35); osc(c, 'triangle', hz(m), s0, s0 + 0.6).connect(og); og.connect(g.sfx); og.connect(g.sfxRev); });
      for(let i = 0; i < 10; i++){ const s0 = t + 0.1 + Math.random() * 0.5, n = noiseSrc(c, s0, s0 + 0.04), x = bp(c, 2500 + Math.random() * 1500, 1.5), e = decayEnv(c, s0, 0.001, 0.025, 0.03); n.connect(x); x.connect(e); e.connect(g.sfx); }
    },
    sgmicdrop(c, g, t){                                   // Mic Drop: Fall, dumpfer Aufprall mit Rückkopplung
      const w = noiseSrc(c, t, t + 0.35), wx = bp(c, 800, 1), we = gainEnv(c, t, 0.25, 0.05, 0.02, 0.06); wx.frequency.setValueAtTime(600, t); wx.frequency.exponentialRampToValueAtTime(2400, t + 0.3); w.connect(wx); wx.connect(we); we.connect(g.sfx);
      const b = osc(c, 'sine', 120, t + 0.38, t + 0.9), bg = decayEnv(c, t + 0.38, 0.002, 0.4, 0.3); b.frequency.exponentialRampToValueAtTime(40, t + 0.7); b.connect(bg); bg.connect(g.sfx);
      const f = osc(c, 'sine', 2093, t + 0.42, t + 1.2), fg = gainEnv(c, t + 0.42, 0.05, 0.018, 0.3, 0.4); f.connect(fg); fg.connect(g.sfx);
    },
    sgfinale(c, g, t){                                    // Grand Finale: Akkord-Aufschwung
      [60, 64, 67, 72, 76].forEach((m, i) => { const og = gainEnv(c, t + i * 0.04, 0.05, 0.035, 0.3, 0.6); osc(c, 'sawtooth', hz(m), t, t + 1.1).connect(lp(c, 2600)).connect(og); og.connect(g.sfx); og.connect(g.sfxRev); });
      const b = osc(c, 'sine', 90, t + 0.4, t + 0.9), bg = decayEnv(c, t + 0.4, 0.003, 0.3, 0.3); b.frequency.exponentialRampToValueAtTime(40, t + 0.7); b.connect(bg); bg.connect(g.sfx);
    },
    roar(c, g, t){""")
R("""  const SFX_LEN = {cthulhu:3.4,""", """  const SFX_LEN = {sgovation:1.4, sgshutdown:1.2, sgtumult:1.2, sgmel:1.2, sgmicdrop:1.2, sgfinale:1.2, cthulhu:3.4,""")
# Todes-Klänge
R("""        kneel:() => { ring(t, [880, 2200, 3700], 0.08, 1.2);""", """        sgfairy:() => { [72, 76, 79, 84, 88].forEach((m, i) => tone(t + 0.14 + i * 0.07, m, 0.35, 0.018, 'triangle')); for(let i = 0; i < 7; i++) ring(t + 0.2 + i * 0.09, [rnd(1700, 2400)], 0.012, 0.25); },
        sgmicdrop:() => { thud(t + 0.35, 0.18); ring(t + 0.36, [2093], 0.015, 0.8); thud(t + 0.9, 0.22); },
        sgcurtain:() => { [79, 76, 72, 67].forEach((m, i) => tone(t + i * 0.16, m, 0.5, 0.022, 'sine')); thud(t + 1.05, 0.2); },
        kneel:() => { ring(t, [880, 2200, 3700], 0.08, 1.2);""")
# Glossar: doppelt gewählte Klassen (singer2, singer3 …) – Klasse aus der Helden-ID ableiten
R("""    const [hid, spid] = sub.split(':'); const sp = specOf(hid, spid);""", """    const [hid0, spid] = sub.split(':'), hid = clsOf(hid0); const sp = specOf(hid, spid);""")
