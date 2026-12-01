"""Taunt: Gegner, die in dieser Runde nicht angreifen würden, greifen den provozierenden Helden
zusätzlich an – mit ihrem schwächsten normalen Angriff (inkl. Gegnerskalierung)."""
import sys
p = sys.argv[1]
s = open(p, encoding='utf-8').read()
def rep(a, b, c=1):
    global s
    assert s.count(a) == c, (s.count(a), a[:80])
    s = s.replace(a, b)

# Texte
rep("if(s.taunt) L.push('<b class=\"crit\">Taunt:</b> enemies attack only you until your next turn.');",
    "if(s.taunt) L.push('<b class=\"crit\">Taunt:</b> enemies attack only you until your next turn. Enemies that would not attack, attack you anyway.');")
rep("tip:() => `Taunt: enemies attack only this hero until his next turn – area attacks too.`}",
    "tip:() => `Taunt: enemies attack only this hero until his next turn – area attacks too. Enemies that would not attack hit him anyway with their weakest attack.`}")
rep("['tauntIcon','Taunt (Brawler)','Until his next turn, all enemies attack only the taunting hero – area attacks and debuffs too.'],",
    "['tauntIcon','Taunt (Brawler)','Until his next turn, all enemies attack only the taunting hero – area attacks and debuffs too. An enemy that would not attack this round attacks him anyway, in addition to its action, with its weakest normal attack.'],")

# Schwächster Angriff + Zusatzangriff
rep("async function enemyAct(e){\n  const it = e.intent;", r"""/* Taunt: schwächster normaler Angriff dieses Gegners (mit seiner Skalierung). Probiert seine KI für
   verschiedene Runden durch, ohne den Zufall des Spiels zu verbrauchen (Seed wird wiederhergestellt). */
function weakestAttack(e){
  const key = `${e.phase}|${e.form || ''}|${alive().length}|${e.mult}`;
  if(e._weak && e._weak.k === key) return e._weak.v;
  const saved = _seed, keep = {turn:e.turn, lastMove:e.lastMove, lastName:e.lastName};
  let min = e.atk ? e.atk[0] : Infinity;
  for(let t = 1; t <= 12; t++) for(let k = 0; k < 6; k++){
    seedRng(t * 7919 + k * 104729 + 1); e.turn = t; e.lastMove = k % 2 ? 'block' : null; e.lastName = null;
    let it = null; try { it = e.ai(e); } catch(x){}
    if(it && it.dmg > 0) min = Math.min(min, it.dmg);
  }
  _seed = saved; Object.assign(e, keep);
  const v = min === Infinity ? 0 : Math.max(1, Math.round(min * e.mult));
  e._weak = {k:key, v};
  return v;
}
const tauntExtra = e => !e.dead && e.intent && !e.intent.dmg && living().some(x => x.status.taunt) ? weakestAttack(e) : 0;
async function tauntStrike(e, amount){                                 // zusätzlicher Angriff auf den Provokateur
  const h = living().find(x => x.status.taunt); if(!h || e.dead) return;
  retrigger(e.el, 'lunge'); floatText(e, 'Taunted!', 'dmg'); await sleep(130);
  if(h.status.invis && living().some(o => o !== h)){ floatText(h, 'Evaded', 'blk'); return; }
  const dealt = dealDamage(h, h.status.invis ? Math.floor(amount * 0.5) : amount);
  gainFury(h, 1);
  const st = h.status;
  if(st.thorns) dealDamage(e, st.thorns);
  if(st.staticArmor) dealDamage(e, st.maxRange ? st.staticArmor : rand(1, st.staticArmor));
  if(e.hp <= 0) killEnemy(e);
  else {
    if(st.flameArmor) applyStatus(e, 'burn', st.flameArmor);
    if(st.frostArmor) applyStatus(e, 'ice', st.frostArmor);
    if(e.passive && e.passive.lifesteal && dealt > 0){ await sleep(120); heal(e, dealt); }
  }
  checkHeroDeaths();
  await sleep(200);
}
async function enemyAct(e){
  const extra = tauntExtra(e);                                        // vor der Aktion festlegen
  await enemyAction(e);
  if(extra && !e.dead && !allHeroesDead()) await tauntStrike(e, extra);
}
async function enemyAction(e){
  const it = e.intent;""")

# Absichtsanzeige: Zusatzangriff zeigen
rep("""  if(it.needsAegis && !e.status.aegis){
    return {html:`<span class="ip frz">${SVG.aegisIcon}Staggered</span>`""", """  const tx = tauntExtra(e);
  if(tx){
    const tn = living().find(x => x.status.taunt);
    parts.push(`<span class="ip atk taunted">${SVG.sword(.62)}${tx}</span>`);
    L.push([SVG.sword(.5), `Taunted: also attacks <b>${tn.name}</b> for <b>${tx}</b> damage`]);
  }
  if(it.needsAegis && !e.status.aegis){
    return {html:`<span class="ip frz">${SVG.aegisIcon}Staggered</span>`""")
# Gegneranzeigen aktualisieren, wenn Taunt kommt oder geht (nur Anzeige)
rep("""  if(key === 'ice') checkFreeze(u);
  updateUnit(u);
}""", """  if(key === 'ice') checkFreeze(u);
  updateUnit(u);
  if(key === 'taunt') alive().forEach(updateUnit);                    // Absichten zeigen den Zusatzangriff
}""")
rep("""    ['thorns','flameArmor','frostArmor','staticArmor','invis','taunt'].forEach(k => delete h.status[k]);   // halten nur bis zum eigenen Zug""",
    """    ['thorns','flameArmor','frostArmor','staticArmor','invis','taunt'].forEach(k => delete h.status[k]);   // halten nur bis zum eigenen Zug
    alive().forEach(updateUnit);""")
rep(".energy.flash{animation:eflash .4s}", ".energy.flash{animation:eflash .4s}\n.ip.taunted{outline:1.5px dashed #ff8a4a;outline-offset:1px;border-radius:6px}")
open(p, 'w', encoding='utf-8').write(s)
print('ok')
