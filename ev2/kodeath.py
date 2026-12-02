# Knockout Champion: Tod „benommen“ (02.12.) – Vögelchen/Sterne kreisen, Taumeln, Fall auf den Rücken; Logik in c30/kodeath.js
import re as _re
_scr = max(_re.finditer(r'<script>([\s\S]*?)</script>', s), key=lambda m: len(m.group(1)))
s = s[:_scr.end(1)] + '\n/* === KO-Tod (02.12.) === */\n' + open('/home/claude/ev2/c30/kodeath.js').read() + '\n' + s[_scr.end(1):]
# Klang: zwei leise Tweet-Tweet-Gruppen beim Taumeln, weiches Kippen, dumpfer Aufprall mit kleinem Nachprall (Aufprall bei 2,25 s)
R("""        fall:() => thud(t),""", """        kodaze:() => { const tw = (tt, f, a) => { [0, 0.13].forEach(d => { const s1 = osc(c, 'sine', f, tt + d, tt + d + 0.11), e = gainEnv(c, tt + d, 0.008, a, 0.03, 0.06); s1.frequency.setValueAtTime(f, tt + d); s1.frequency.exponentialRampToValueAtTime(f * 1.32, tt + d + 0.05); s1.frequency.exponentialRampToValueAtTime(f * 1.12, tt + d + 0.1); s1.connect(e); e.connect(g.sfx); e.connect(g.sfxRev); }); };
          tw(t + 0.3, 1900, 0.022); tw(t + 0.8, 2150, 0.018); tw(t + 1.3, 1800, 0.016);
          { const o = osc(c, 'triangle', 330, t + 0.05, t + 1.4), e = gainEnv(c, t + 0.05, 0.15, 0.018, 0.9, 0.3), lf = osc(c, 'sine', 5, t + 0.05, t + 1.4), lg = c.createGain(); lg.gain.value = 22; lf.connect(lg); lg.connect(o.frequency); o.frequency.linearRampToValueAtTime(240, t + 1.4); o.connect(e); e.connect(g.sfx); }
          { const n = noiseSrc(c, t + 1.85, t + 2.26), x = bp(c, 500, 0.9), e = gainEnv(c, t + 1.85, 0.3, 0.05, 0.05, 0.08); x.frequency.setValueAtTime(350, t + 1.85); x.frequency.exponentialRampToValueAtTime(900, t + 2.22); n.connect(x); x.connect(e); e.connect(g.sfx); }
          thud(t + 1.6, 0.1); thud(t + 2.25, 0.5); thud(t + 2.45, 0.16); },
        fall:() => thud(t),""")
