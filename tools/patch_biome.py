import re
p='/home/claude/src/game.html'; s=open(p).read()
T='/home/claude/tools/'
def rep(a,b,cnt=1):
    global s
    n=s.count(a)
    assert n==cnt, (n,a[:90])
    s=s.replace(a,b)
mods=''.join(open(T+f).read()+'\n' for f in ['biome_data.js','enemy_art.js','biome_bg.js','biome_engine.js'])
rep("const BOSSES = [BOSS, AEGIS_BOSS, SHIFTER_BOSS];","const BOSSES = [BOSS, AEGIS_BOSS, SHIFTER_BOSS];\n"+mods.replace('$','$$$$') if False else "const BOSSES = [BOSS, AEGIS_BOSS, SHIFTER_BOSS];\n@@MODS@@")
# shiftForm defined after: our module runs after? SHIFT_FORMS is const defined before BOSSES -> ok
s=s.replace("@@MODS@@", mods)

# makeEnemy fields
rep("""    atk:t.atk, blk:t.blk, atkChance:t.atkChance, intent:null, intentDone:false, dead:false, turn:0, phase:1, ...extra};""",
"""    atk:t.atk, blk:t.blk, atkChance:t.atkChance, intent:null, intentDone:false, dead:false, turn:0, phase:1, moves:t.moves, ecls:t.ecls || '', ...extra};""")

# rollIntent
rep("""  if(it.healAllies) it.healAllies = Math.round(it.healAllies * e.mult);
  e.intent = it; e.intentDone = false;""","""  if(it.healAllies) it.healAllies = Math.round(it.healAllies * e.mult);
  if(it.healSelf) it.healSelf = Math.max(1, Math.round(it.healSelf * e.mult));
  if(it.dmg && atkOf(it) !== 'aoe') it.dmg = Math.max(1, Math.round(it.dmg * (PARTY_DMG[(S.party || []).length] || 1)));   // Einzelziele: mit mehr Helden härter
  rollTarget(it);
  e.intent = it; e.intentDone = false;""")

# enemyAction rewrite
i=s.index("async function enemyAction(e){"); j=s.index("async function summonMinion(leader, kind){")
s=s[:i]+r"""async function enemyAction(e){
  const it = e.intent;
  delete e.status.etaunt; delete e.status.bulwark;                   // halten bis zur eigenen nächsten Aktion
  if(e.burrowed){ delete e.status.intangible; e.burrowed = false; updateUnit(e); }
  if(it.needsAegis && !e.status.aegis){                              // Schild gebrochen: Strahl fällt aus
    floatText(e, 'Staggered!', 'crit-f'); applyStatus(e, 'vulnerable', 2); await sleep(500); return;
  }
  if(it.aegis){ e.status.aegis = it.aegis; floatText(e, `Aegis ${it.aegis}`, 'blk'); retrigger(e.el, 'shield'); updateUnit(e); await sleep(300); }
  if(it.cleanse){                                                    // Heiler: Verbündeten mit den meisten Debuffs reinigen
    const n = o => ENEMY_DEBUFFS.reduce((s, k) => s + (o.status[k] || 0), 0);
    const w = alive().sort((a, b) => n(b) - n(a))[0];
    if(w && n(w)){ ENEMY_DEBUFFS.forEach(k => delete w.status[k]); w.frozen = false; floatText(w, 'Cleansed!', 'heal-f'); updateUnit(w); await sleep(250); }
  }
  if(it.healAllies){ alive().forEach(o => { if(o !== e) heal(o, it.healAllies); }); heal(e, Math.round(it.healAllies / 2)); await sleep(250); }
  if(it.healLow){ const w = alive().sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0]; if(w) heal(w, it.healLow); await sleep(200); }
  if(it.healSelf) heal(e, it.healSelf);
  if(it.rallyStr){ alive().forEach(o => { if(o !== e || alive().length === 1) applyStatus(o, 'strength', it.rallyStr); }); floatText(e, 'Rally!', 'status-f'); await sleep(250); }
  if(it.protect){ const allies = alive().filter(o => o !== e); const w = (allies.length ? allies : [e]).sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0]; gainBlock(w, it.protect); await sleep(200); }
  if(it.blockAllies){ alive().forEach(o => gainBlock(o, it.blockAllies)); await sleep(200); }
  if(it.block) gainBlock(e, it.block);
  if(it.taunt && !it.dmg){ e.status.etaunt = 1; floatText(e, 'Taunt!', 'dmg'); retrigger(e.el, 'shield'); updateUnit(e); }
  if(it.bulwark){ e.status.bulwark = it.bulwark; floatText(e, `Bulwark ${it.bulwark}%`, 'blk'); updateUnit(e); }
  if(it.armorUp){ e.passive.armor = (e.passive.armor || 0) + it.armorUp; floatText(e, 'Harden!', 'blk'); updateUnit(e); }
  if(it.thornsUp){ e.passive.thorns = (e.passive.thorns || 0) + it.thornsUp; floatText(e, '+Thorns', 'status-f'); updateUnit(e); }
  if(it.burrow){ e.status.intangible = 1; e.burrowed = true; floatText(e, 'Burrows!', 'status-f'); updateUnit(e); }
  if(it.strength && !it.dmg) applyStatus(e, 'strength', it.strength);
  if(it.summon) await summonMinion(e, it.summon);
  const hitSet = new Set();
  if(it.dmg){
    for(let k = 0; k < (it.hits || 1); k++){
      retrigger(e.el, 'lunge');
      await sleep(130);
      let total = 0;
      for(const [h, m] of atkTargets(e, it)){
        if(h.dead) continue;
        if(h.status.invis && living().some(o => o !== h)){ floatText(h, 'Evaded', 'blk'); continue; }   // Unsichtbar: kein Schaden – außer alle Teammitglieder sind tot
        let v = attackValue(e, it.dmg); if(m !== 1) v = Math.max(1, Math.round(v * m));
        if(h.status.invis) v = Math.floor(v * 0.5);                    // allein unsichtbar: nur halber Schaden
        total += dealDamage(h, v); hitSet.add(h);
        gainFury(h, 1);                                            // Knockout Champion: jeder erlittene Treffer
        if(e.dead) continue;
        const st = h.status;
        if(st.thorns){ dealDamage(e, st.thorns); }
        if(st.staticArmor){ dealDamage(e, st.maxRange ? st.staticArmor : rand(1, st.staticArmor)); }
        if(e.hp <= 0){ killEnemy(e); continue; }
        if(st.flameArmor) applyStatus(e, 'burn', st.flameArmor);
        if(st.frostArmor) applyStatus(e, 'ice', st.frostArmor);
      }
      if(e.dead){ checkHeroDeaths(); return; }
      if(((e.passive && e.passive.lifesteal) || it.leech) && total > 0){ await sleep(120); heal(e, total); }
      checkHeroDeaths();
      if(allHeroesDead()) return;
      if(it.hits > 1) await sleep(220);
    }
    if(it.strength){ await sleep(150); applyStatus(e, 'strength', it.strength); }
    if(it.taunt){ e.status.etaunt = 1; floatText(e, 'Taunt!', 'dmg'); updateUnit(e); }
  } else if(it.poison || it.burn || it.brittle || it.weak || it.drain){
    atkTargets(e, it).forEach(([h]) => hitSet.add(h));                // Fluch ohne Schaden: trifft die Ziele der Angriffsart
  }
  const targets = [...hitSet].filter(h => !h.dead);
  for(const k of ['poison','burn','brittle','weak']) if(it[k] && targets.length){ await sleep(120); targets.forEach(h => applyStatus(h, k, it[k])); }
  if(it.drain && targets.length) targets.forEach(h => applyStatus(h, 'drained', it.drain));
  if(it.hex){
    living().forEach(h => { for(let k = 0; k < it.hex; k++) h.discard.push(newCard('hex')); floatText(h, `+${it.hex} Hex`, 'status-f'); });
    renderHand();
  }
}
"""+s[j:]

# intentHTML: attack part + debuff texts + new effects
rep("""  if(it.dmg){
    const v = attackValue(e, it.dmg);
    parts.push(`<span class="ip atk${e.status.weak ? ' weakened' : ''}">${SVG.sword(.62)}${v}${it.hits > 1 ? `<small>×${it.hits}</small>` : ''}</span>`);
    L.push([SVG.sword(.5), `Attack all heroes: <b>${v}</b>${it.hits > 1 ? ` × ${it.hits}` : ''} damage`]);
  }""","""  const tauntH = living().find(x => x.status.taunt);
  if(it.dmg){
    const v = attackValue(e, it.dmg), type = tauntH ? 'normal' : atkOf(it), T = ATK_TYPES[type];
    const tg = atkTargets(e, it).map(([h, m]) => m === 1 ? h.name : `${h.name} (half)`).join(', ');
    parts.push(`<span class="ip atk at-${type}${e.status.weak ? ' weakened' : ''}">${ATK_SVG[type](.62)}${v}${it.hits > 1 ? `<small>×${it.hits}</small>` : ''}</span>`);
    L.push([ATK_SVG[type](.5), tauntH ? `Taunted: <b>Attack</b> on <b>${tauntH.name}</b>: <b>${v}</b>${it.hits > 1 ? ` × ${it.hits}` : ''} damage` : `<b>${T.name}</b> – ${T.desc}: <b>${v}</b>${it.hits > 1 ? ` × ${it.hits}` : ''} damage`]);
    if(tg) L.push([SVG.debuffIcon && '', `Target${tg.includes(',') ? 's' : ''}: <b>${tg}</b>`]);
    if(it.leech) L.push([SVG.drainIcon, 'Heals for the damage it deals']);
  }
  if(it.taunt){ parts.push(`<span class="ip blk">${SVG.tauntIcon}</span>`); L.push([SVG.tauntIcon, '<b>Taunt</b>: your single-target attacks must hit it until its next turn']); }
  if(it.bulwark){ parts.push(`<span class="ip blk">${SVG.roleGuardIcon}${it.bulwark}%</span>`); L.push([SVG.roleGuardIcon, `<b>Bulwark</b>: takes ${it.bulwark}% less damage until its next turn`]); }
  if(it.cleanse){ parts.push(`<span class="ip buf">${SVG.regrowIcon}</span>`); L.push([SVG.regrowIcon, 'Cleanse all debuffs from the most cursed ally']); }
  if(it.healSelf){ parts.push(`<span class="ip buf">${SVG.roleHealIcon}${it.healSelf}</span>`); L.push([SVG.roleHealIcon, `Heal itself for <b>${it.healSelf}</b>`]); }
  if(it.burrow){ parts.push(`<span class="ip blk">${SVG.intangibleIcon}</span>`); L.push([SVG.intangibleIcon, 'Burrows: Intangible until its next turn']); }
  if(it.armorUp){ parts.push(`<span class="ip blk">${SVG.armorIcon}</span>`); L.push([SVG.armorIcon, `Armor +${it.armorUp} (permanent)`]); }
  if(it.thornsUp){ parts.push(`<span class="ip buf">${SVG.thornsIcon}</span>`); L.push([SVG.thornsIcon, `Thorns +${it.thornsUp} (permanent)`]); }""")
rep("""  if(it.drain){ parts.push(`<span class="ip deb">${SVG.drainIcon}</span>`); L.push([SVG.drainIcon, `All heroes get <b>${it.drain}</b> less Energy next round`]); }""",
"""  const who = it.dmg || it.atk ? 'the targets' : 'all heroes';
  if(it.drain){ parts.push(`<span class="ip deb">${SVG.drainIcon}</span>`); L.push([SVG.drainIcon, `<b>${it.drain}</b> less Energy next round for ${who}`]); }""")
for k in ['Poison','Burn','Weak','Brittle']:
    rep("</b> "+k+" on all heroes`]", "</b> "+k+" on ${who}`]")
s=s.replace("if(it.summon){ parts.push(`<span class=\"ip sum\">${SVG.summonIcon}</span>`); L.push([SVG.summonIcon, `Summon a ${MINIONS[it.summon].name}`]); }",
 "if(it.summon){ parts.push(`<span class=\"ip sum\">${SVG.summonIcon}</span>`); L.push([SVG.summonIcon, `Summon a ${(MINIONS[it.summon] || {name:'minion'}).name}`]); }")
# debuff-only curse icon: show target type
# incomingFor
rep("""    if(it.dmg && (!taunter || taunter === h)) for(let k = 0; k < (it.hits || 1); k++) list.push(hitFor(attackValue(e, it.dmg)));""",
"""    if(it.dmg){ const m = (atkTargets(e, it).find(x => x[0] === h) || [0, 0])[1];
      if(m) for(let k = 0; k < (it.hits || 1); k++) list.push(hitFor(m === 1 ? attackValue(e, it.dmg) : Math.max(1, Math.round(attackValue(e, it.dmg) * m)))); }""")

# dealDamage: affix + bulwark + blood moon
rep("""function dealDamage(t, amount){
  if(!t.hero && t.status && t.status.vulnerable)""","""function dealDamage(t, amount){
  amount = affixDmg(t, amount); if(amount < 0) return 0;              // Affixe: Overgrown, Witching Hour, Sandstorm
  if(!t.hero && t.status && t.status.bulwark) amount = Math.round(amount * (1 - t.status.bulwark / 100));   // Bulwark (Gegner-Tank)
  if(!t.hero && t.status && t.status.vulnerable)""")
rep("""  if(!t.hero && dmg > 0 && t.hp > 0 && t.passive && t.passive.rage) t.status.strength = (t.status.strength || 0) + t.passive.rage;   // Wut
  updateUnit(t);
  return dmg;""","""  if(!t.hero && dmg > 0 && t.hp > 0 && t.passive && t.passive.rage) t.status.strength = (t.status.strength || 0) + t.passive.rage;   // Wut
  updateUnit(t);
  if(S.affix === 'bloodMoon' && dmg > 0 && S.actor && !S.actor.dead && !!S.actor.hero !== !!t.hero){ const v = Math.floor(dmg * 0.15); if(v) heal(S.actor, v); }   // Blood Moon
  return dmg;""")
# heal verdant
rep("""function heal(t, amount){ if(amount <= 0 || t.dead) return;""","""function heal(t, amount){ if(amount <= 0 || t.dead) return; if(S.affix === 'verdantBloom') amount = Math.round(amount * 1.25);""")
# gainBlock
rep("""  if(u.hero && u.spec === 'knockout'){ amount = Math.floor(amount * KO_BLOCK); if(amount <= 0) return; }""",
"""  if(S.affix === 'ironVeins') amount = Math.round(amount * 1.25);
  if(u.status && u.status.overgrown) amount = Math.round(amount * 1.25);
  if(u.hero && u.spec === 'knockout'){ amount = Math.floor(amount * KO_BLOCK); if(amount <= 0) return; }""")
# restless dead heroes
rep("""  heroList().forEach(h => { if(!h.dead && h.hp <= 0){ h.dead = true;""","""  heroList().forEach(h => { if(!h.dead && h.hp <= 0 && S.affix === 'restlessDead' && S.restless && !S.restless.hero && alive().length){ S.restless.hero = true; h.hp = Math.max(1, Math.round(h.maxHp * 0.3)); floatText(h, 'Rises again!', 'heal-f'); updateUnit(h); } });
  heroList().forEach(h => { if(!h.dead && h.hp <= 0){ h.dead = true;""")
rep("""function killEnemy(e){
""","""function killEnemy(e){
  if(S.affix === 'restlessDead' && S.restless && !S.restless.enemy && !e.minion && !e.dead){   // Restless Dead: der erste Gegner steht wieder auf
    S.restless.enemy = true; e.hp = Math.max(1, Math.round(e.maxHp * 0.3)); floatText(e, 'Rises again!', 'heal-f'); updateUnit(e); return;
  }
""")
# boss phases general
i=s.index("async function checkBossPhase(e){"); j=s.index("/* ---------- Zugablauf ---------- */")
s=s[:i]+r"""async function checkBossPhase(e){
  const PH = BOSS_PHASES[e.key === 'b_khepri' ? 'khepri' : e.key]; if(!PH) return;
  const pct = e.hp / e.maxHp;
  const want = pct <= 1/3 ? 3 : pct <= 2/3 ? 2 : 1;
  while(e.phase < want && !e.dead){
    e.phase++;
    const ph = PH[e.phase];
    e.el.classList.remove('phase2', 'phase3'); e.el.classList.add('phase' + e.phase);
    await banner(`Phase ${e.phase}: ${ph.name}`, ph.desc, 1900);
    ['poison','burn','ice','weak','vulnerable'].forEach(k => delete e.status[k]);
    e.frozen = false; e.freezeCD = false;
    floatText(e, 'Cleansed!', 'heal-f'); updateUnit(e);
    await sleep(300);
    await ph.enter(e);
    e.turn = 0; rollIntent(e);
  }
}

"""+s[j:]
# spawn
rep("""function spawnEnemies(kind){
  const r = S.room;""","""function spawnEnemies(kind){
  if(S.biome) return spawnBiome(kind);
  const r = S.room;""")
rep("""  list.forEach(rollIntent);
  refreshUI();
  const arena = S.arena ?""","""  setBiomeBg(S.biome);
  await affixFightStart();
  list.forEach(rollIntent);
  refreshUI();
  const arena = S.arena ?""")
# round start affixes
rep("""  pickLocalHero(true);
  refreshUI();
  await banner('Your Turn',""","""  pickLocalHero(true);
  refreshUI();
  await affixRoundStart();
  if(allHeroesDead()){ await sleep(400); return defeat(); }
  if(!alive().length){ S.phase = 'won'; await sleep(400); return victory(); }
  await banner('Your Turn',""")
# rooms
rep("const ROOMS_PER_RUN = 45, BOSS_EVERY = 15;                          // Bosse in Raum 15, 30 und 45",
    "const ROOMS_PER_RUN = 60, BOSS_EVERY = 15;                          // 4 Biome à 15 Räume, Boss am Ende jedes Bioms")
# biome flow
rep("""        S.room = 1; S.sinceElite = 1; return startFight('normal');""","""        S.room = 0; S.sinceElite = 1; return chooseBiome();""")
rep("""      if(slots.every(sl => S.formReady[sl])){ arrangePlayerSide(); S.room = 1; S.sinceElite = 1; return startFight('normal'); }""",
"""      if(slots.every(sl => S.formReady[sl])){ arrangePlayerSide(); S.room = 0; S.sinceElite = 1; return chooseBiome(); }""")
rep("""function enterMap(){
  S.phase = 'map';""","""function enterMap(){
  if(S.room > 0 && S.room % BIOME_ROOMS === 0 && S.biomeFor !== S.room && S.room < ROOMS_PER_RUN){ S.post = {}; chooseBiome(); return refreshUI(); }   // neues Biom
  S.phase = 'map';""")
rep("""    case 'room': {                                      // Raumwahl (Host / Solo)""","""    case 'biomego': {                                   // Biom-Intro bestätigt
      if(S.phase !== 'biome') return;
      S.biomeFor = S.room; hideBiomeIntro(); setBiomeBg(S.biome); updateBiomeLabel();
      if(S.room === 0){ S.room = 1; return startFight('normal'); }
      return enterMap();
    }
    case 'room': {                                      // Raumwahl (Host / Solo)""")
rep("""function postFlow(){
""","""function postFlow(){
  if(S.phase === 'biome') return showBiomeIntro();
  hideBiomeIntro();
""")
rep("""  S.fight = 0; S.room = 0; S.sinceElite = 0;""","""  S.biome = null; S.affix = null; S.biomesSeen = []; S.biomeIdx = 0; S.biomeFor = null; setBiomeBg('night'); updateBiomeLabel();
  S.fight = 0; S.room = 0; S.sinceElite = 0;""")
# HUD
rep("""    <div>Turn <span class="hl" id="turnNo">1</span></div>""","""    <div id="biomeLbl" class="biomeLbl"></div><span id="turnNo" style="display:none">1</span>""")
# fonts
rep("family=Cinzel:wght@600;800&family=Inter:wght@400;600;800&display=swap","family=Cinzel:wght@600;800&family=Inter:wght@400;600;800&family=Uncial+Antiqua&family=Pirata+One&family=Germania+One&family=Aladin&display=swap")
# enemy taunt redirect
rep("""      const target = a.target ? (S.enemies.find(e => e.id === a.target) || S.heroes[a.target]) : null;""",
"""      let target = a.target ? (S.enemies.find(e => e.id === a.target) || S.heroes[a.target]) : null;
      if(target && !target.hero && !target.status.etaunt && s.dmg){ const tt = alive().find(o => o.status.etaunt && !o.status.intangible); if(tt){ target = tt; floatText(tt, 'Taunted!', 'dmg'); } }   // Gegner-Taunt""")
# status entries
rep("""const STATUS = {
""","""const STATUS = {
  etaunt:    {icon:'tauntIcon',      flag:true, tip:() => `Taunt: your single-target attacks must hit this enemy until its next turn.`},
  bulwark:   {icon:'roleGuardIcon',  tip:n => `Bulwark: takes ${n}% less damage until its next turn.`},
  overgrown: {icon:'roleBuffIcon',   flag:true, tip:() => `Overgrown: +25% damage and Block for this fight.`},
  witching:  {icon:'strengthIcon',   tip:n => `Witching Hour: +${2 * n} damage per hit for the rest of the fight.`},
""")
# rage fx on hero taunt
rep("""  if(key === 'taunt') alive().forEach(updateUnit);""","""  if(key === 'taunt'){ alive().forEach(updateUnit); if(u.hero) rageFx(); }""")
# intent hover arrows
rep("""  if(!isHero && u.desc) el.querySelector('.uname').dataset.tip = `${u.name}: ${u.desc}`;""",
"""  if(!isHero && u.desc) el.querySelector('.uname').dataset.tip = `${u.name}: ${u.desc}`;
  if(!isHero){ const ie = el.querySelector('.intent'); ie.addEventListener('mouseenter', () => showAtkArrows(u)); ie.addEventListener('mouseleave', hideAtkArrows); }""")
# tutorial text
s=s.replace("<li><b>Goal:</b> survive 45 rooms with 1–4 heroes – bosses wait in rooms 15, 30 and 45.","<li><b>Goal:</b> cross 4 biomes of 15 rooms each with 1–4 heroes – a boss waits at the end of every biome, and every biome has its own Affix.")
open(p,'w').write(s)
print('ok')
