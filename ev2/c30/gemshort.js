/* ===== 26.12. (Nutzer): Edelstein-Beutel links: hoechstens zwei kurze Zeilen je Stein, alles Weitere (Bedingungen, Deck-Wirkung, Klasse) steht beim Hovern.
   Die Kurzfassung wird aus dem vollen Text abgeleitet, damit Zahlen immer stimmen. Neue Edelsteine: passt der gekuerzte Text nicht in zwei Zeilen, hier eine Regel ergaenzen (Test: tests/gembeutel_t.py). ===== */
const GEM_SHORT = {
  damage:[/^\+(\d+) to every.*/, '+$1 Damage, Block and Heal'], linkgem:[/^\+(\d+) to every.*/, '+$1 Damage, Block and Heal'],
  radius:[/^(Hits \d+ more targets?).*/, '$1'], etchgem:[/^Amplification Imprints.* gain (\d+) (charges?).*/, 'Amplification Imprints: +$1 $2'],
  corruptgem:[/^(\+\d+ Corruption).*/, '$1'], summongem:[/^If you have (\d+) Depth: spend it and summon (.*)/, 'Spend $1 Depth: summon $2'],
  dawngem:[/^Heal over Time: (\d+) HP.*/, 'Heal over Time: $1 HP for 2 turns'], halogem:[/^Outside Wrath: heal (\d+) . in Wrath: (\d+) damage/, 'Heal $1, in Wrath $2 damage'],
  runegem:[/.*/, 'Once per fight: forge a random Rune'], foldgem:[/.*/, 'Costs 1 less after a card with a Rune'], surgegem:[/.*/, 'Spend 5 Momentum: play the card twice'],
  collectgem:[/.*(\+\d+ Gold per stack).*/, 'Cashing in: $1'], mfdgem:[/^(\+\d+% damage) against enemies (below \d+% HP)/, '$1 to enemies $2'],
  spreadgem:[/^(\d+%) of.*/, '$1 of Poison spreads to neighbors'], lullgem:[/.*lose (\d+ Strength)/, 'At 7+ Dream: enemy loses $1'],
  bloodpactgem:[/^(Lose \d+ HP).*by (\d+%).*/, '$1, card values +$2'], openergem:[/.*by (\d+%).*/, 'First card each turn: values +$1'],
  finalegem:[/.*next turn draw (\d+) more cards?(?: and gain (.*?)(?: and (.*))?)?$/, (m, n, a, b) => a ? `Last card: next turn draw ${n}, ${a}${b ? ', ' + b : ''}` : `Last card: draw ${n} next turn`],
  gamblegem:[/.*roll (\S+%)$/, 'Values roll $1'], overturegem:[/.*costs (\d+) less.*/, 'Starts in hand, costs $1 less on turn 1'],
  echogem:[/.*costs (\d+) less$/, 'Once per fight: copy that costs $1 less'], bulwarkgem:[/.*keep (\d+%) of.*/, 'Keep $1 of your Block next turn'],
  secondwindgem:[/^If you are (below \d+% HP).*(heal \d+ HP).*/, (m, a, b) => `B${a.slice(1)}: ${b}`], stoneskingem:[/.*take (\d+%) less.*/i, 'Take $1 less damage for 1 turn'],
  bolstergem:[/.*(\+\d+%).*/, 'Buffs, next-card bonuses and Lifesteal $1'], malicegem:[/.*(\+\d+%).*/, 'Debuff and DoT stacks $1'], resonancegem:[/.*(\+\d+%).*/, 'Buffs, debuffs, next-card bonuses and Lifesteal $1'],
  flurrygem:[/^(Attack hits \d+ more times?).*/, '$1'], quenchgem:[/.*/, 'Tempers the Preparations'], gildgem:[/.*/, 'Tailored Gifts arrive Tempered'],
  glyphgem:[/.*gain (\d+ charges?).*/, 'Quicken and Radius: +$1'], anchorgem:[/.*/, 'A Soulbound card starts Resonating'],
  relaygem:[/.*heals (\d+ HP).*/, 'Heroes with Portal heal $1'], gategem:[/.*/, 'Hero with the fewest Portal gains 1'], countergem:[/.*deals (\+\d+).*/, 'Next Counterstrike $1 damage'],
  snipergem:[/^(\+\d+ Damage).*/, '$1 at 20+ Marks'], aegisgem:[/^(\+\d+ Block).*/, '$1 to the hero with the lowest HP'], tipsygem:[/.*/, 'Defensive or Offensive card: gets both'],
  blightgem:[/.*/, "Damage + the target's Poison"], pyregem:[/^Apply (\d+ Burn).*/, '$1 to ALL enemies'], glaciergem:[/^Apply (\d+ Ice).*/, '$1 to ALL enemies'], riftgem:[/^(\+\d+ Damage per Rune).*/, '$1 in your deck'],
  spiritgem:[/^Gain (?:(\d+) copies of )?your.*/, (m, n) => n ? `Gain ${n} Spirit Cards` : 'Gain your Spirit Card'],
};
const RUNE_SHORT = {rn_wide:[/.*?(\d+%) strength.*/, 'Single target becomes ALL at $1'], rn_focus:[/.*?(\d+%) strength.*/, 'ALL becomes one target at $1'], rn_shelter:[/.*?(\d+%) strength.*/, 'Damage becomes Block at $1'], rn_mend:[/.*/, 'Block becomes healing'],
  rn_still:[/.*/, 'Retain, 1 cheaper each turn'], rn_twin:[/.*/, 'Costs 1 more, played twice'], rn_impact:[/.*?(\+\d+ damage) per.*/, 'Spend Momentum: $1 each'],
  rn_hinder:[/.*: (.*) per (\d+) Momentum.*/, 'Weak and Vulnerable per $2 Momentum'], rn_valor:[/.*gain\D*(\d+)\D*per\D*(\d+).*/, 'ALL heroes: $1 Might per $2 Momentum']};
function gemShort(g, fx){
  try {
    let t = String(fx).replace(/<[^>]+>/g, '').split('\n')[0].trim();
    const nm = g.rune && RUNE_TYPES[g.type].name, r = g.rune ? RUNE_SHORT[g.type] || RUNE_SHORT[Object.keys(RUNE_SHORT).find(k => (RUNE_TYPES[k] || {}).name === nm)] : GEM_SHORT[g.type];
    if(r && r[0].test(t)) t = t.replace(/, ×2 on single-hit.*$/, '').replace(r[0], r[1]);
    else t = t.replace(/, ×2 on single-hit Attacks(?: and single-target Skills)?/g, '').replace(/\s*\([^)]*\)/g, '').replace(/^When played[:,] /, '').replace(/^Card gains /, 'Gains ').replace(/^The card gains /, 'Gains ');
    t = t.replace(/\s*\.$/, '');
    if(g.fleeting && !/Vanish/.test(t)) t += ', Vanish';
    return t.charAt(0).toUpperCase() + t.slice(1);
  } catch(e){ return fx; }
}
/* Tooltip einer Beutel-Kachel: rechts daneben statt ueber den Nachbarsteinen */
{ const _gst = showTip; showTip = function(el){ _gst.apply(this, arguments);
  try { if(!el.closest || !el.closest('#gemScreen .gx-bag')) return; const r = el.getBoundingClientRect(), b = el.closest('.gx-bag').getBoundingClientRect(), t = tipEl.getBoundingClientRect();
    tipEl.style.left = Math.min(innerWidth - t.width - 6, b.right + 6) + 'px'; tipEl.style.top = Math.max(6, Math.min(innerHeight - t.height - 6, r.top + r.height / 2 - t.height / 2)) + 'px'; } catch(e){} }; }
