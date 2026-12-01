# 29.11.: Kampf-Sounds dezenter – alle Effekte laufen durch eine sanfte Klangformung:
# Höhen ab ~2,8 kHz um 7 dB abgesenkt, sehr hohe Frequenzen weich abgeschnitten, eigener Kompressor fängt plötzliche Spitzen ab.
rep("master.connect(comp); comp.connect(out); music.connect(master); sfx.connect(master);",
    "master.connect(comp); comp.connect(out); music.connect(master);\n"
    "    const sfxHi = ctx.createBiquadFilter(); sfxHi.type = 'highshelf'; sfxHi.frequency.value = 2800; sfxHi.gain.value = -7;\n"
    "    const sfxLp = ctx.createBiquadFilter(); sfxLp.type = 'lowpass'; sfxLp.frequency.value = 7500; sfxLp.Q.value = 0.5;\n"
    "    const sfxComp = ctx.createDynamicsCompressor(); sfxComp.threshold.value = -26; sfxComp.knee.value = 14; sfxComp.ratio.value = 3.5; sfxComp.attack.value = 0.003; sfxComp.release.value = 0.2;\n"
    "    const sfxOut = ctx.createGain(); sfxOut.gain.value = 0.9;\n"
    "    sfx.connect(sfxHi); sfxHi.connect(sfxLp); sfxLp.connect(sfxComp); sfxComp.connect(sfxOut); sfxOut.connect(master);   // dezente, unterschwellige Effekte")
