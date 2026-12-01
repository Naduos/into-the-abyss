# Splash: Hauptziel 100 %, Nachbarn 50 % (mind. 1), Debuffs voll – Helden und Gegner
R("""  if(type === 'splash') return [L[i - 1], t, L[i + 1]].filter(Boolean).map(h => [h, 1]);""",
  """  if(type === 'splash') return [[t, 1], ...[L[i - 1], L[i + 1]].filter(Boolean).map(h => [h, 0.5])];   // Nachbarn: 50 % Schaden""")
R("""          if(s.atkType === 'pierce' && t !== group[0]) amount = Math.round(amount * 0.5);   // Piercing: der Gegner dahinter halb
          mk('Piercing ½');""", """          if(s.atkType === 'pierce' && t !== group[0]) amount = Math.round(amount * 0.5);   // Piercing: der Gegner dahinter halb
          mk('Piercing ½');
          if(s.atkType === 'splash' && t !== group[0]) amount = Math.max(1, Math.round(amount * 0.5));   // Splash: Nachbarn halb (mind. 1)
          mk('Splash ½');""")
R("""l === 'Piercing ½' ? '×½'""", """l === 'Piercing ½' || l === 'Splash ½' ? '×½'""")
R("""  splash:{name:'Splash Attack',   desc:'hits one random hero and the heroes next to it'},""", """  splash:{name:'Splash Attack',   desc:'hits one random hero and the heroes next to it (50% damage)'},""")
R("""['atkKw_splash','Splash Attack','Hits the target and the enemies right next to it (the card says how many).'],""", """['atkKw_splash','Splash Attack','Hits the target and the enemies right next to it (the card says how many). Those take 50% damage.'],""")
# Karten: Gesamtschaden gleich, mehr auf das Hauptziel (×1,5 bei zwei Nachbarn)
for a, b in [("type:'attack', atk:'splash', dmg:40, hits:2, corrupt:5, up:{dmg:10},", "type:'attack', atk:'splash', dmg:60, hits:2, corrupt:5, up:{dmg:15},"),
             ("type:'attack', atk:'splash', dmg:6, hits:2, gold:[5, 10], consumeOwed:true,", "type:'attack', atk:'splash', dmg:9, hits:2, gold:[5, 10], consumeOwed:true,"),
             ("el:'light', cost:5, type:'attack', dmgMin:2, dmgMax:20, hits:5, atk:'splash', up:{dmgMin:1, dmgMax:5}, upText:'3–25 damage'}", "el:'light', cost:5, type:'attack', dmgMin:3, dmgMax:30, hits:5, atk:'splash', up:{dmgMin:2, dmgMax:8}, upText:'5–38 damage'}"),
             ("cLmin:2, cLmax:20, cLh:5, cI:20}, up:{ax:{cF:15, cLmin:1, cLmax:5, cI:5}}, upText:'75 / 3–25 / 25 damage'", "cLmin:3, cLmax:30, cLh:5, cI:20}, up:{ax:{cF:15, cLmin:2, cLmax:8, cI:5}}, upText:'75 / 5–38 / 25 damage'"),
             ("type:'attack', atk:'splash', dmg:4, hits:4, random:true, style:'def', kx:{dmCap:1}", "type:'attack', atk:'splash', dmg:6, hits:4, random:true, style:'def', kx:{dmCap:1}")]:
    R(a, b)
R("""type:'attack', atk:'splash', dmg:1, hits:4, poison:1, random:true, style:'def', up:{poison:1}""", """type:'attack', atk:'splash', dmg:2, hits:4, poison:1, random:true, style:'def', up:{poison:1}""")
# Normale Gegner: höchstens 3 Aktionen, passend zur Klasse (Rest bleibt im Gesamtpool über andere Gegner erhalten)
R("""const SPEC_ART_BASE = {...SPEC_ART};""", """const SPEC_ART_BASE = {...SPEC_ART};
{ const KEEP = {
    oakshield:['Provoke', 'Heartwood', 'Branch Bash'], thornhide:['Bramble Taunt', 'Spiked Shell', 'Thorn Ram'], dewlily:['Dew Mend', 'Purify', 'Dew Splash'], mossmender:['Soothing Spores', 'Spore Wash', 'Cap Bonk'],
    nightshade:['Toxic Bloom', 'Venom Splash', 'Thorn Bolt'], hexroot:['Root Hex', 'Sap Drain', 'Hex Splash'], reedarcher:['Aimed Shot', 'Piercing Reed', 'Steady Aim'], motherfern:['Sprout Call', 'Spore Bolt', 'Fern Blessing'],
    briarbrute:['Cleave', 'Frenzy', 'War Cry'], snapjaw:['Snap', 'Devour', 'Digest'], thornstalker:['Backstab', 'Poison Barb', 'Fade into Leaves'],
    bonebulwark:['Shield Wall', 'Rattle', 'Bone Bash'], gravewarden:['Tombstone Guard', 'Groan', 'Grave Slam'], bloodacolyte:['Blood Rite', 'Blood Purge', 'Bleed'], plaguenurse:['Foul Tonic', 'Purge', 'Bile Splash'],
    gravehexer:['Curse of Frailty', 'Necrotic Splash', 'Hex Bolt'], ghoulravager:['Rend', 'Frenzy', 'Feast'], shade:['Shadow Strike', 'Soul Rend', 'Fade'], cryptstalker:['Backstab', 'Expose Weakness', 'Shadow Step'], nightbat:['Swoop', 'Blood Bite', 'Flutter'],
    granitesentinel:['Rumble', 'Bedrock', 'Slab Smash'], dwarfshieldwall:['Shield Wall', 'Over Here!', 'Shield Bash'], runecleric:['Rune of Mending', 'Rune of Renewal', 'Hammer Tap'], lichengolem:['Spring Water', 'Moss Scrub', 'Pebble Splash'],
    deephexer:['Mine Gas', 'Blasting Splash', 'Pickaxe'], dwarfslayer:['Axe Cleave', 'Twin Axes', 'Battle Shout'], crystalgolem:['Crystal Shard', 'Harden', 'Prism Guard'], cutthroat:['Ambush', 'Throat Cut', 'Smoke Bomb'], pebble:['Pebble Toss', 'Rock Guard', 'Pebble Taunt'],
    cactusguard:['Spiny Wall', 'Taunting Spines', 'Needle Ram'], scarabshield:['Carapace', 'Click Taunt', 'Horn Charge'], oasisbloom:['Oasis Water', 'Oasis Mist', 'Pollen Splash'], aloehealer:['Soothing Sap', 'Cool Gel', 'Sap Splash'],
    dunestalker:['Back Sting', 'Find the Gap', 'Heat Shimmer'], poachbrute:['Come Get Some', 'Hide Behind Shield', 'Club Smash'], poachknife:['Skinning Knife', 'Dirty Cut', 'Into the Brush']};
  for(const k in KEEP){ const d = BIOME_ENEMIES[k]; if(!d || !d.moves){ console.warn('enemy keep: missing', k); continue; }
    const m = d.moves.filter(x => KEEP[k].includes(x.name)); if(m.length !== KEEP[k].length) console.warn('enemy keep: names', k, m.map(x => x.name)); else d.moves = m; } }""")
R("""carrionswarm: {name:'Carrion Swarm',      rarity:'epic',      spec:'deathbringer', cost:3, type:'attack', dmg:6, hits:2, random:true, poison:1,""",
  """carrionswarm: {name:'Carrion Swarm',      rarity:'epic',      spec:'deathbringer', cost:3, type:'attack', atk:'splash', dmg:3, hits:2, poison:1,""")
R("""arcaneexplosion:{name:'Arcane Explosion', rarity:'uncommon', cost:2, type:'attack', dmg:8, aoe:true, up:{dmg:4}, upText:'12 damage'},""",
  """arcaneexplosion:{name:'Arcane Explosion', rarity:'uncommon', cost:2, type:'attack', atk:'splash', dmg:12, up:{dmg:6}, upText:'18 damage'},""")
# Gegner-Feinschliff: kombinierte Heilung+Cleanse, Flächen-Flüche bei Warlocks, Archer-Salven als schwacher Splash
R("""    const m = d.moves.filter(x => KEEP[k].includes(x.name)); if(m.length !== KEEP[k].length) console.warn('enemy keep: names', k, m.map(x => x.name)); else d.moves = m; } }""",
  """    const m = d.moves.filter(x => KEEP[k].includes(x.name)); if(m.length !== KEEP[k].length) console.warn('enemy keep: names', k, m.map(x => x.name)); else d.moves = m; }
  const mvOf = (k, n) => ((BIOME_ENEMIES[k] || {}).moves || []).find(x => x.name === n);
  // Healer: Heilung + Cleanse in einem Zug – bei vier Healern von Anfang an, bei den anderen ab dem 3. Biom
  [['dewlily', 'Dew Mend'], ['plaguenurse', 'Foul Tonic'], ['runecleric', 'Rune of Mending'], ['aloehealer', 'Soothing Sap']].forEach(([k, n]) => { const x = mvOf(k, n); if(x) x.cleanse = 1; });
  [['mossmender', 'Soothing Spores'], ['bloodacolyte', 'Blood Rite'], ['lichengolem', 'Spring Water'], ['oasisbloom', 'Oasis Water']].forEach(([k, n]) => { const x = mvOf(k, n); if(x && x.up && x.up[1]) x.up = x.up.map((u, i) => i === 1 ? {...u, cleanse:1} : u); });
  // Warlocks: einige Flüche treffen ALLE Helden
  [['nightshade', 'Toxic Bloom', {poison:2}], ['deephexer', 'Mine Gas', {poison:1}], ['gravehexer', 'Curse of Frailty', {}]].forEach(([k, n, o]) => { const x = mvOf(k, n); if(x) Object.assign(x, {atk:'aoe'}, o); });
  // Archer: Flächen-Salven werden schwacher Splash
  for(const k in BIOME_ENEMIES){ const d = BIOME_ENEMIES[k]; if(d.cls !== 'archer' || !d.moves) continue; d.moves.forEach(x => { if(x.atk === 'aoe' && x.dmg) x.atk = 'splash'; }); } }""")
R("""if(m.atk === 'front') x *= ['tank','berserker','special'].includes(e.ecls) ? 1.7 : 1.3; else if(m.atk === 'back') x *= 0.8; else if(m.atk === 'pierce') x *= 0.75;""",
  """if(m.atk === 'front') x *= ['tank','berserker','special'].includes(e.ecls) ? 1.7 : 1.3; else if(m.atk === 'back') x *= e.ecls === 'assassin' ? 1.8 : 0.8; else if(m.atk === 'pierce') x *= e.ecls === 'archer' ? 1.7 : 0.75;   // Assassin: Back Attack öfter, Archer: Pierce als Hauptschuss""")
