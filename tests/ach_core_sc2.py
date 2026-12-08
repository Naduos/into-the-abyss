# Szenarien Nr. 31-61 (Bosse und Elites); wird von ach_core_t.py eingelesen (exec) und ergaenzt SC.
# Helfer in der Seite: TT.eliteFight(id), TT.hit(e), TT.kill(e), TT.killAll(), TT.idle()
def E(id, js): return f"await TT.eliteFight('{id}'); const E0 = S.enemies.find(x => x.elk === '{id}' && !x.mirage) || S.enemies.find(x => x.elite) || S.enemies[0]; {js}"
def B(biome, js): return f"await TT.fight('boss',{{biome:'{biome}',room:10}}); const B0 = S.enemies.find(x => x.boss) || S.enemies[0]; {js}"
KILL = "await TT.killAll();"
# Intent einer Elite gezielt auswaehlen (rollIntent bis elx passt) und dann echt ausfuehren
PICK = "const pick = async (e, elx, max = 12) => { for(let i = 0; i < max; i++){ e.intentDone = false; rollIntent(e); if(e.intent && e.intent.elx === elx) return true; e.turn = (e.turn || 1) + 1; } return false; };"
SC.update({
 # --- Bosse ---
 'boss_morrgan': (K, {}, "achTotemsRun().t = ['bear','wolf']; " + B('forest', KILL), "achTotemsRun().t = ['bear']; " + B('forest', KILL)),
 'boss_malgrath': (K, {}, B('night', KILL), B('night', "applyStatus(TT.hero(), 'condemned', 1); " + KILL)),
 'boss_vaelor': (K, {}, B('mountain', "B0.aegisL = [1, 1]; B0.aegisTot = 2; B0.aegisPts = 1; B0.status.aegis = 1; await TT.hit(B0); await TT.hit(B0);"), B('mountain', "B0.aegisL = [1, 1]; B0.aegisTot = 2; B0.aegisPts = 1; B0.status.aegis = 1; await TT.hit(B0);")),
 'boss_khepri': (K, {}, B('desert', KILL), B('desert', "B0.intent = {atk:'aoe', dmg:1, name:'Devour the Sun', st:4}; await TT.act(B0); " + KILL)),
 'boss_gearheart': (K, {}, B('citadel', "const arms = S.enemies.filter(x => /^arm/.test(x.elk || '')); B0.phase = 2; for(const a of arms){ if(!a.dead) await TT.kill(a); }"), B('citadel', "const arms = S.enemies.filter(x => /^arm/.test(x.elk || '')); B0.phase = 2; for(const a of arms.slice(1)){ if(!a.dead) await TT.kill(a); }")),
 # --- Elites ---
 'el_thornwood': (K, {}, E('thornwood', "E0.hp = E0.maxHp = 9999; E0.elv = E0.elv || {}; E0.elv.ring = 3; for(let i = 0; i < 4; i++){ applyStatus(E0, 'burn', 8); dispatch({t:'end', h:TT.hero().id}); await TT.idle(); }"),
   E('thornwood', "E0.hp = E0.maxHp = 9999; E0.elv = E0.elv || {}; E0.elv.ring = 3; E0.hp = E0.maxHp; for(let i = 0; i < 4; i++){ applyStatus(E0, 'burn', 8); if(i == 1){ E0.maxHp = E0.hp = 12; applyStatus(TT.hero(), 'strength', 20); await TT.hit(E0); E0.maxHp = E0.hp = 9999; } dispatch({t:'end', h:TT.hero().id}); await TT.idle(); }")),
 'el_bloodbloom': (K, {}, E('bloodbloom', KILL), E('bloodbloom', "E0.hp = 20; const h = TT.hero(); applyStatus(h, 'bloodroot', 4); loseHP(h, 5); " + KILL)),
 'el_briar': (K, {}, E('briarblades', "const T = S.enemies.filter(x => x.elk === 'briarblade' || x.elk === 'thornblade'); await TT.kill(T[0]); await TT.kill(T[1]);"),
   E('briarblades', "const T = S.enemies.filter(x => x.elk === 'briarblade' || x.elk === 'thornblade'); await TT.kill(T[0]); dispatch({t:'end', h:TT.hero().id}); await TT.idle(); if(S.phase === 'hero') await TT.kill(T[1]);")),
 'el_bramble': (K, {}, E('bramblegolem', "const h = TT.hero(); E0.elv = E0.elv || {}; E0.elv.grip = {h:h.id, left:5}; h.status.gripped = 1; E0.hp = E0.maxHp = 500; await TT.hit(E0);"),
   E('bramblegolem', "const h = TT.hero(); E0.elv = E0.elv || {}; E0.elv.grip = {h:h.id, left:5000}; h.status.gripped = 1; E0.hp = E0.maxHp = 9999; await TT.hit(E0);")),
 'el_vampire': (K, {}, E('vampirelord', KILL), E('vampirelord', PICK + " E0.elv = E0.elv || {}; E0.elv.chal = 20; E0.hp = 40; await pick(E0, 'drink'); await TT.act(E0); " + KILL)),
 'el_lich': (K, {}, E('lichking', "await TT.kill(S.enemies.find(x => x.elk === 'phylactery'));"), E('lichking', "const L = S.enemies.find(x => x.elk === 'lichking'); L.hp = L.maxHp; await TT.hit(L); await TT.kill(S.enemies.find(x => x.elk === 'phylactery'));")),
 'el_necro': (K, {}, E('necromancer', "for(let i = 0; i < 6; i++){ await summonMinion(E0, 'bones'); const b = S.enemies.find(x => x.key === 'bones' && !x.dead); if(b) await TT.kill(b); }"),
   E('necromancer', "for(let i = 0; i < 5; i++){ await summonMinion(E0, 'bones'); const b = S.enemies.find(x => x.key === 'bones' && !x.dead); if(b) await TT.kill(b); }")),
 'el_duelist': (K, {}, E('phantomduel', "E0.status.intangible = 0; delete E0.status.intangible; " + KILL), E('phantomduel', "E0.status.intangible = 1; E0.hp = E0.maxHp = 300; await TT.hit(E0); delete E0.status.intangible; " + KILL)),
 'el_grimhorn': (K, {}, E('grimhorn', "await TT.kill(S.enemies.find(x => x.elk === 'grimhorn'));"), E('grimhorn', "await TT.kill(S.enemies.find(x => x.elk === 'grimrider')); await TT.kill(S.enemies.find(x => x.elk === 'grimhorn'));")),
 'el_titan': (K, {}, E('granitetitan', "E0.elv = E0.elv || {}; E0.elv.plates = 2; E0.hp = E0.maxHp = 9999; applyStatus(TT.hero(), 'strength', 20); await TT.hit(E0); await TT.hit(E0);"), E('granitetitan', "E0.elv = E0.elv || {}; E0.elv.plates = 3; E0.hp = E0.maxHp = 9999; applyStatus(TT.hero(), 'strength', 20); await TT.hit(E0); await TT.hit(E0);")),
 'el_thane': (K, {}, E('dwarfthane', "await summonMinion(E0, 'dwshield'); const w = S.enemies.find(x => x.summoner === E0.id && x.ecls === 'tank'); if(w){ S.enemies.splice(S.enemies.indexOf(w), 1); S.enemies.splice(S.enemies.indexOf(E0), 0, w); } await TT.kill(E0);"), E('dwarfthane', "await TT.kill(E0);")),
 'el_runeshaman': (K, {}, E('runeshaman', KILL), E('runeshaman', PICK + " await pick(E0, 'storm'); await TT.act(E0); " + KILL)),
 'el_sandworm': (K, {}, E('colossalworm', PICK + " const h = TT.hero(); h.block = 999; E0.elv = E0.elv || {}; E0.elv.tremor = h.id; await pick(E0, 'devour'); await TT.act(E0);"),
   E('colossalworm', PICK + " const h = TT.hero(); h.block = 0; E0.elv = E0.elv || {}; E0.elv.tremor = h.id; await pick(E0, 'devour'); await TT.act(E0);")),
 'el_scarabq': (K, {}, E('scarabqueen', KILL), E('scarabqueen', PICK + " await pick(E0, 'eggs'); await TT.act(E0); const g = S.enemies.find(x => x.elk === 'egg'); g.elv = g.elv || {}; g.elv.hatch = 1; g.intentDone = false; rollIntent(g); await TT.act(g); " + KILL)),
 'el_cactus': (K, {}, E('cactuswarlord', KILL), E('cactuswarlord', "E0.passive.thorns = 4; E0.hp = E0.maxHp = 500; await TT.hit(E0); " + KILL)),
 'el_mirage': (K, {}, E('miragedjinn', PICK + " await pick(E0, 'shimmer'); await TT.act(E0); const real = S.enemies.find(x => x.elk === 'miragedjinn' && !x.mirage && !x.dead); real.hp = real.maxHp = 500; await TT.hit(real); " + KILL),
   E('miragedjinn', PICK + " await pick(E0, 'shimmer'); await TT.act(E0); const mir = S.enemies.find(x => x.mirage && !x.dead); await TT.hit(mir); const real = S.enemies.find(x => x.elk === 'miragedjinn' && !x.mirage && !x.dead); real.hp = real.maxHp = 500; await TT.hit(real); " + KILL)),
 'el_dreadnought': (K, {}, E('juggernaut', PICK + " E0.status.ice = 3; await pick(E0, 'fs'); E0.status.ice = 3; await TT.act(E0);"), E('juggernaut', PICK + " await pick(E0, 'fs'); await TT.act(E0);")),
 'el_marionettist': (K, {}, E('marionettist', PICK + " await pick(E0, 'curtain'); await TT.act(E0);"), E('marionettist', PICK + " applyStatus(TT.hero(), 'strings', 2); await pick(E0, 'curtain'); await TT.act(E0);")),
 'el_twins': (K, {}, E('gearworktwins', "const T = S.enemies.filter(x => x.elk === 'tick' || x.elk === 'tock'); T.forEach(t => { t.hp = 1; t.block = 0; }); const h = TT.hero(); h.energy = 6; const c = newCard('divinereckon'); h.hand.push(c); dispatch({t:'play', h:h.id, card:c.id, target:T[0].id}); await TT.idle();"),
   E('gearworktwins', "const T = S.enemies.filter(x => x.elk === 'tick' || x.elk === 'tock'); await TT.kill(T[0]); await TT.kill(T[1]);")),
 'el_clock': (K, {}, E('greatclock', "E0.hp = E0.maxHp = 9999; for(let r = 0; r < 2; r++){ E0.elv = E0.elv || {}; E0.elv.h = 0; for(let i = 0; i < 6; i++) await TT.hit(E0); if(r == 0){ dispatch({t:'end', h:TT.hero().id}); await TT.idle(); } }"),
   E('greatclock', "E0.hp = E0.maxHp = 9999; E0.elv = E0.elv || {}; E0.elv.h = 0; for(let i = 0; i < 6; i++) await TT.hit(E0);")),
 'el_blacksmith': (K, {}, E('blacksmith', KILL), LOSE),
 'el_demon': (K, {}, E('demon', KILL), E('demon', "E0.efv = E0.efv || {}; E0.efv.hunger = 3; " + KILL)),
 'el_giant': (K, {}, E('giant', KILL), E('giant', "E0.efv = E0.efv || {}; E0.efv.light = 4; E0.intent = {atk:'splash', dmg:1, efx:'refract', name:'Refract'}; E0.intentDone = false; await TT.act(E0); " + KILL)),
 'el_conductor': (K, {}, E('conductor', "E0.elv = E0.elv || {}; E0.elv.bridge = true; TT.hero().status.lowBridge = 1; dispatch({t:'end', h:TT.hero().id}); await TT.idle(); " + KILL),
   E('conductor', "E0.elv = E0.elv || {}; E0.elv.bridge = true; TT.hero().status.lowBridge = 1; await TT.hit(E0); dispatch({t:'end', h:TT.hero().id}); await TT.idle(); " + KILL)),
 'el_bellwarden': (K, {}, E('bellwarden', "await TT.kill(S.enemies.find(x => x.elk === 'thebell'));"), E('bellwarden', "await TT.kill(S.enemies.find(x => x.elk === 'bellwarden'));")),
 'el_masterhouse': (K, {}, E('masterhouse', "for(const c of S.enemies.filter(x => x.efk === 'candle')) await TT.kill(c);"), E('masterhouse', "await TT.kill(S.enemies.find(x => x.efk === 'candle'));")),
})
