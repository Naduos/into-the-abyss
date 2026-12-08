# 08.12.: Ladezeit – Gegner-/Elite-/Boss-Bilder erst beim ersten Zugriff erzeugen (SVG[key] wird beim Lesen berechnet und dann als normaler Wert gespeichert).
# Ausfuehrung am Ende von post29.py (R/s dort). Aussehen unveraendert (geprueft: tools/perf_2026-12-08.md).
R("function ebaInstall(){ for(const [name, key] of Object.entries(EBA_KEYS)) if(EBA_ART[name]) SVG[key] = EBA_ART[name](); }",
  "function lazySvg(key, fn){ const set = v => Object.defineProperty(SVG, key, {value:v, writable:true, configurable:true, enumerable:true});\n  Object.defineProperty(SVG, key, {configurable:true, enumerable:true, get(){ const v = fn(); set(v); return v; }, set}); }\n"
  "function ebaInstall(){ for(const [name, key] of Object.entries(EBA_KEYS)) if(EBA_ART[name]) lazySvg(key, () => EBA_ART[name]()); }")
R("const key = 'b_' + k; SVG[key] = enemyArt(d.art);", "const key = 'b_' + k; lazySvg(key, () => enemyArt(d.art));")
R("key = 'b_' + id; SVG[key] = enemyArt(p.art); }", "key = 'b_' + id; lazySvg(key, () => enemyArt(p.art)); }")
R("SVG.b_khepri = enemyArt(BIOME_BOSSES.khepri.art);", "lazySvg('b_khepri', () => enemyArt(BIOME_BOSSES.khepri.art));")
R("SVG.allygolem = enemyArt({...BIOME_ENEMIES.crystalgolem.art});", "lazySvg('allygolem', () => enemyArt({...BIOME_ENEMIES.crystalgolem.art}));")
