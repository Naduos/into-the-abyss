# Druiden-Tod 'a4bloom' (dezent, keine hohen Töne), passend zu art4/druid.js:
# 0,05 s leiser Luftzug (Zucken, Federn lösen sich), 0,5–1,4 s Laubrascheln (Körper sinkt ins Moos), 1,15 s Maske schlägt hohl auf,
# 2,1 s weicher Aufblüh-Akkord (aus dem alten Blüten-Tod übernommen, leiser).
R("""        kneel:() => { ring(t, [880, 2200, 3700], 0.08, 1.2);""", """        a4bloom:() => {
          S2.whoosh(c, g, t + 0.05, {d:0.5, v:0.1}); S2.amb(c, g, t + 0.5, {k:'leaves', v:2});
          thud(t + 1.15, 0.13); ring(t + 1.16, [330, 495], 0.016, 0.3);
          [72, 76, 79].forEach((m, i) => tone(t + 2.1 + i * 0.12, m, 0.8, 0.022)); },
        kneel:() => { ring(t, [880, 2200, 3700], 0.08, 1.2);""")
