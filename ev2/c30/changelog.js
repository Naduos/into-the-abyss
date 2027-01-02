/* ===== 31.12. (Nutzer): "What's new" neben der Versionsnummer im Hauptmenue =====
   Neue Version: oben einen Eintrag ergaenzen (CLAUDE.md Regel 18b; Text vorher dem Nutzer zeigen). tools/release.sh bricht ab, wenn der Eintrag zur Version fehlt.
   Aufbau: {v, date:'YYYY-MM-DD', general:[..], npcs:[..], heroes:[[Heldenname, [Passive zuerst, dann Karten ..]], ..], rooms:[..]}. Leere Bereiche weglassen.
   Kartenzeile: 'Kartenname: Aenderung' (Name wird hervorgehoben), Passive: 'Passive: ..'. Werte immer neu und alt nennen. Englisch, so wie die Begriffe im Spiel stehen. */
const CHANGELOG = [
  {v:'0.9.43', date:'2027-01-02',
    general:['Player profile: Click your portrait in the main menu to see your statistics, heroes and recent runs. Click other players in the lobby, on the leaderboard or on the results screen to see their profile.', 'Achievements show how many players have unlocked them, and your profile shows your rarest ones.', 'Cosmetics: New menu with a large preview. Achievements and Cosmetics are now separate menus.', 'Gift codes: The field for codes is now in the options.', 'Skins: The Soulforger has five new skins, which replace her old ones: Under the Mountain, Mother of Anvils, Hammer of the Hollow, Controlled Burn and Secret Identity. If you owned an old skin, you now own the new one in its place.', 'Difficulty achievements are now part of General.', 'Class achievements give more XP: 50 for a win on Hard (was 25), 100 for a win on Nightmare (was 50), 200 for the hidden one (was 100).', 'Gem fusion: Unless you fuse 3 identical gems, the new gem always fits at least one card in your deck.', 'Damage previews with random damage, such as Lightning gems, always show the lowest and highest possible value.', 'After a fight, hover over a gem to see what it does.', 'The execute marker on health bars only appears on enemies.', 'The enemy row stays centered after many kills.', 'Options opened from the main menu now lead back to the main menu.'],
    heroes:[
      ['Nightblade', ["Bleed Out: Applies 10 Bleed before it hits (was no Bleed).", "Reaper's Chain: No limit on the chain (was 2), and every hit uses Invisible on its own, including the Invisible gained from the kill before it.", 'Shadow Clone: Costs 2 (was 3).', "Headsman's Verdict and The Final Cut: New animations."]]],
    rooms:['Collapsing Mine: One click digs exactly one level, and no loot is shown after a collapse.', 'Campfire: New icons.', 'Events: A message appears whenever an event removes a Hex from your deck.']},
  {v:'0.9.42', date:'2027-01-02',
    general:['Character Skins: 121 new skins, with their own look, animations and effects. Equip them under Cosmetics or with the new Skins button in the hero selection. Other players see your skin in co-op.', 'Two skins per class are unlocked through achievements: one for a win on Nightmare, one for a hidden class achievement. The others are unlocked with gift codes.', 'Gift codes: enter a code under Cosmetics, Character Skins.', 'Achievements: every class has new achievements, including a hidden one with its own picture. Click an achievement to see its reward in motion, or click a locked skin to see how to get it.', 'Achievement In the Flow: It no longer counts one turn too many and now needs 3 turns in a row.', 'Path vote: every player can vote right away.', 'New option: Reopen turn on changes.', 'Gems you receive always fit at least one card in your deck.', 'Thousand Cuts gem: On Soulbinder cards it now repeats the whole card.', 'Gamble gem: The card text shows only values that can come up, and the gem no longer fits cards where the roll changes nothing.', 'Bolster and Equilibrium gems: No longer fit Apex Predator, where they had no effect.', 'Shops always offer at least one Epic card and one Rare gem, from the third biome on an Epic gem.', 'Talent Keen Eye: Each card reward has a 5% chance to turn one of its cards into a card of the next higher rarity (was +3% chance for Rare or higher). It now has its own animation.', 'Talent Gem Sense: Each gem you receive has a 10% chance to be one tier higher, up to Legendary (was +5% chance for a higher tier).', 'Talent Haggler: Shop prices -20% (was -10%).', 'Talent Spoils of War: The additional gem is now at least Rare.'],
    npcs:['Briarblade: The second Briarblade no longer appears with 0 HP.', 'Mirage Djinn: It no longer appears twice at the start of the fight.'],
    heroes:[
      ['Thornwarden', ['Last Bastion: Costs 2 (was 3). Block 20 (was 30), upgraded 30 (was 40).', 'Celestial Fortress: Costs 3 (was 4).', 'Divine Reckoning: Costs 3 (was 4).']],
      ['Knockout Champion', ['Showboat: Costs 3 (was 2) and is now Rare (was Uncommon).', 'Quick Jab: Costs 3 (was 2).', 'Roaring Crowd: Costs 3 (was 2).', 'Granite Chin: Costs 4 (was 3), upgraded 3 (was 2).', 'Battle Tactics: Now Legendary (was Rare).']],
      ['Street Fighter', ['Settle Out of Court: New Uncommon card. Apply 1 Bribed and trade Deserves a Beating for more.', 'Breach of Contract: New Rare card. Pay 10 Gold, apply 2 Bribed. While Bribed, the target gets 5 Deserves a Beating each time it attacks.']],
      ['Thief', ["Dead Man's Treasure: Now has Vanish."]],
      ['Deadeye', ['Cover: Damage dealt by Cover now counts as damage of the Deadeye in the statistics.']],
      ['Chainweaver', ['Resonance gem: Now fits four of the Chainweaver Powers, but no longer Unspool.', 'Gems: All gem effects are now shown in the card text with the correct values.']],
      ['Runebinder', ['Etching gem: Fits Keen Sight and Perfect Etching only from Legendary on.', 'Gems: Gems that raise values by a percentage now also strengthen Imprints, and all gem effects are shown in the card text.']],
      ['Soulforger', ['Class talent: New effect. At the start of each fight, gain 10 Block and prepare 5 Block for round 2 (was +2 Block whenever the passive targets the Soulforger).', 'Gems: All gem effects are now shown in the card text with the correct values.']]],
    rooms:['Five new events: The Magpie Queen, The Midnight Portrait, The Giant\'s Scales, The Scarab Derby and The Bureau of Corrections.', 'The Forge: A new scene shows what happens after every upgrade.', 'Fortune Engine: Fewer spins end with nothing.', 'Final choice: Descend Further and Leave the Abyss swapped places.']},
  {v:'0.9.41', date:'2026-12-31',
    general:['Bulwark gem: Block cards played on a teammate now give Bulwark only to that teammate, no longer to you as well.', 'The tooltips of Radiant Burn and Heal over Time list the damage or healing of every coming turn.', 'Memory usage no longer climbs during long runs, and the frame rate stays stable.', 'Incoming damage no longer counts the attacks of illusions.', 'The run progress bar now shows right away for players who join a run in progress.', 'All talents were tested, and every class talent now works as its text says.'],
    heroes:[
      ['Thornwarden', ['Class talent: The 1 HP heal for giving a hero Block now also works when he gives Block to himself.']],
      ['Gladiator', ['Class talent: New effect. When Counterstrike triggers, all other heroes gain 1 Block per 10 Counterstrike (was +1 Block from his Block cards on other heroes).']],
      ['Knockout Champion', ['Counter Punch: The text of the upgraded card shows the correct damage per Guard of the defensive style.']],
      ['Street Fighter', ['Class talent: The Block for gaining Payback now also counts Payback from cards and gems.']],
      ['Drunk Kung Fu Master', ['Class talent: The bonus damage against enemies already hit this turn now also counts hits by teammates.']],
      ['Elemental Mage', ['Class talents: +1 Burn and +1 Ice now also apply to Fire Armor and Frost Armor. Lightning cards show the +1 damage in their text.']],
      ['Celestial', ['Slow Sunrise: The status icon now shows that the value rises.']],
      ['Acolyte', ['Class talent: Changing back at the end of Gaze into the Abyss now also heals 5 HP.']],
      ['Dreamweaver', ['Class talent: The damage shown above enemies includes the reduction of 1.']],
      ['Nightblade', ['Class talents: Kills with Bleed applied by the Nightblade now count.']],
      ['Plaguedoctor', ['Class talent: +1 Poison and Virulence now also applies to Toxic Cut, Spreading Infection, Infected Lancet, Septic Bloom and the Tailored Gifts.']],
      ['Deadeye', ['Class talent: The Mark limit of 40% (was 30%) now applies to the hits of every hero, and all texts show 40%.', 'Class talent: +1 Cover now also applies to Fire Discipline, Glancing Round and Firing Line.', 'Class talent: The damage shown above enemies includes the reduction of 1.']],
      ['Stormweaver', ['Class talents: Spark Arrows played by Arc Flood now give their 1 Block and 1 extra Thundercloud, and Spark Arrows count toward every 3rd card.']],
      ['Pop Idol', ['Class talent: The Spotlight hero now gets the 3 Block at the start of the fight.']],
      ['Tidecaller', ['Class talents: Abyssal Guardian and Abyssal Healer show their improved values in the card text.']],
      ['Chainweaver', ['Class talents: The talents that grant 2 Block and 1 Strength for completing a Soulbind now work.']],
      ['Runebinder', ['Class talents: The +1 on Imprints is no longer added twice when an Imprint is copied or moved, and no longer lost when it is improved.']],
      ['Soulforger', ['Class talent: The text now says that the +2 damage applies per hit.']]],
    npcs:['Mirage Djinn: Cover, traps, Warded and Radiant Burn no longer reveal which Djinn is real.']},
  {v:'0.9.40', date:'2026-12-31',
    general:['Performance improvements.', 'Memory leaks fixed: long sessions no longer slow down over time.', 'New: this window. Every update is listed here.', 'Gems can no longer be placed in cards without a free slot.', 'Gold sent by a teammate counts right away on the gem screen and in the shop.', 'Long enemy names fit their name plate again.'],
    heroes:[
      ['Knockout Champion', ['Passive: Upgraded Counter Punch with the defensive fighting style deals 1 extra damage per Guard (was 2, Foil was 3).', 'Turtle Up: Costs 3 (was 2), upgraded 2 (was 1). Doubles Guard up to +4 (was +6), Foil +6 (was +9).', 'Battle Tactics: Costs 3 (was 2), upgraded 2 (was 1). Now stacks when played several times and accepts the Thousand Cuts gem.', 'I Knock You Out: Doubles up to +10 (was +15).', 'Hit Me Baby: The upgrade reduces the cost by 1 (now 2) instead of giving 1 Might (Foil: 2 Might).']],
      ['Druid', ['Passive: The Spirit choice can be minimized to look at your hand and the battlefield. You still have to choose before you can play on.']],
      ['Melody', ['Fortissimo: Played after choosing a melody, it now strengthens the active melody right away.']]],
    rooms:['The Oasis at Dusk and other group votes: buttons no longer stay locked after a tie.', 'Birds in the background leave the screen before they turn around.']},
  {v:'0.9.39', date:'2026-12-27', rooms:['The Forge: the fight against the smith no longer starts before you have seen your upgrade.']},
  {v:'0.9.38', date:'2026-12-27', general:['Co-op stability improvements.', 'Gamble gem: Power cards show their damage range again.'], npcs:['Mirage Djinn: fixed illusions going out of sync in co-op.'], heroes:[['Celestial', ['Cards show the correct damage during Wrath again.']]]},
  {v:'0.9.37', date:'2026-12-27', general:['Performance improvements.', 'Fog of War now hides incoming damage everywhere.'], rooms:['Event fights have their own battle backgrounds.', 'The Forge: the smith waits until everyone has seen the upgrade.']},
];
(() => {
  const esc = t => String(t).replace(/[&<>"]/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'})[c]), KEY = 'ita-changelog', neu = CHANGELOG[0].v;
  const tag = d => { const [y, m, t] = d.split('-').map(Number); return ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][m - 1] + ' ' + t + ', ' + y; };
  const li = L => `<ul>${L.map(t => { const m = t.match(/^([^:.]{2,48}): (.+)$/); return `<li>${m ? `<b>${esc(m[1])}:</b> ${esc(m[2])}` : esc(t)}</li>`; }).join('')}</ul>`;
  const teil = (n, h) => h ? `<section><h3>${n}</h3>${h}</section>` : '';
  const seite = e => `<div class="cl-kopf"><b>Version ${esc(e.v)}</b><span>${tag(e.date)}</span></div>` + teil('General', e.general && li(e.general)) + teil('NPCs', e.npcs && li(e.npcs)) + teil('Heroes', e.heroes && e.heroes.map(([n, L]) => `<h4>${esc(n)}</h4>${li(L)}`).join('')) + teil('Rooms', e.rooms && li(e.rooms));
  const css = document.createElement('style'); css.id = 'clCss'; css.textContent = `
#titleScreen .ti-ver{display:flex;align-items:center;gap:12px;opacity:1!important;color:rgba(233,220,192,.72)}
#titleScreen .ti-ver button.cl-btn{all:unset;box-sizing:border-box;position:relative;pointer-events:auto;cursor:pointer;padding:6px 11px;border-radius:8px;border:1.5px solid #a07a3a;background:#1c1226;color:#f0d69a;font:700 12px/1 Cinzel,serif;letter-spacing:.03em;text-shadow:0 1px 2px #000}
#titleScreen .ti-ver button.cl-btn:hover,#titleScreen .ti-ver button.cl-btn:focus-visible{background:#2e1e3c;border-color:#e6b86a;color:#fff0c4}
#titleScreen .ti-ver .cl-btn.neu:after{content:'';position:absolute;right:-4px;top:-4px;width:9px;height:9px;border-radius:50%;background:#ffb52e;border:2px solid #120a1a}
#clWin{position:absolute;inset:0;z-index:96;display:flex;align-items:center;justify-content:center;background:rgba(6,3,12,.72);animation:clIn .16s ease-out}
@keyframes clIn{0%{opacity:0}}
#clWin .cl-box{position:relative;width:720px;height:540px;box-sizing:border-box;display:flex;flex-direction:column;padding:18px 20px 20px;border-radius:14px;border:3px solid #0a0614;background:#211730;box-shadow:inset 0 0 0 2px #8a6a34,0 14px 40px rgba(0,0,0,.6);color:#e9e2f0;font-family:Nunito,Inter,sans-serif}
#clWin h2{margin:0 0 14px;text-align:center;font:800 25px/1.1 Cinzel,serif;color:#f3cd78;text-shadow:0 2px 0 #0a0614}
#clWin button.cl-x{all:unset;position:absolute;right:14px;top:12px;width:32px;height:32px;text-align:center;font:700 24px/30px Nunito,sans-serif;color:#d9c9a4;cursor:pointer;border-radius:8px}
#clWin button.cl-x:hover,#clWin button.cl-x:focus-visible{background:#3a2a4c;color:#fff}
#clWin .cl-m{flex:1;min-height:0;display:flex;gap:16px}
#clWin .cl-v{flex:none;width:146px;display:flex;flex-direction:column;gap:6px;overflow-y:auto}
#clWin .cl-v button{all:unset;box-sizing:border-box;width:100%;flex:none;padding:9px 12px;border-radius:9px;cursor:pointer;color:#cfc3dc;background:#2a1e3a}
#clWin .cl-v button b{display:block;font-size:16px;font-weight:800}#clWin .cl-v button span{font-size:12px;color:#a698b8}
#clWin .cl-v button:hover,#clWin .cl-v button:focus-visible{background:#38284c}
#clWin .cl-v button.an{background:#4a3520;color:#ffe2a0;box-shadow:inset 0 0 0 1.5px #c8923a}#clWin .cl-v button.an span{color:#d9bd86}
#clWin .cl-body{flex:1;min-width:0;overflow-y:auto;box-sizing:border-box;padding:14px 18px 18px;border-radius:10px;background:#171022;user-select:text}
#clWin .cl-kopf{display:flex;align-items:baseline;justify-content:space-between;gap:12px;margin-bottom:12px}#clWin .cl-kopf b{font:800 20px/1.2 Cinzel,serif;color:#fff}#clWin .cl-kopf span{font-size:14px;color:#a698b8}
#clWin section+section{margin-top:16px}
#clWin h3{margin:0 0 6px;font:800 16px/1.2 Cinzel,serif;color:#f3cd78}
#clWin h4{margin:10px 0 4px;font-family:inherit;font-size:16px;font-weight:800;line-height:1.2;color:#9fe0ff}#clWin h3+h4{margin-top:0}
#clWin ul{margin:0;padding:0 0 0 18px}#clWin li{margin:0 0 5px;font-size:14.5px;line-height:1.42}#clWin li::marker{color:#8a6a34}#clWin li b{color:#fff}`;
  document.head.append(css);
  const zu = () => { const w = document.getElementById('clWin'); if(w) w.remove(); removeEventListener('keydown', taste, true); };
  const taste = e => { if(e.key === 'Escape'){ e.preventDefault(); e.stopImmediatePropagation(); zu(); } };
  function auf(){ zu(); const w = document.createElement('div'); w.id = 'clWin';
    w.innerHTML = `<div class="cl-box" role="dialog" aria-label="What's new"><button class="cl-x b-no" type="button" aria-label="Close">&times;</button><h2>What's new</h2><div class="cl-m"><div class="cl-v">${CHANGELOG.map((e, i) => `<button class="b-no" type="button" data-i="${i}"><b>${esc(e.v)}</b><span>${tag(e.date)}</span></button>`).join('')}</div><div class="cl-body"></div></div></div>`;
    const zeig = i => { w.querySelectorAll('.cl-v button').forEach((b, k) => b.classList.toggle('an', k === i)); const b = w.querySelector('.cl-body'); b.innerHTML = seite(CHANGELOG[i]); b.scrollTop = 0; };
    w.addEventListener('pointerdown', e => e.stopPropagation());
    w.addEventListener('click', e => { if(e.target === w || e.target.closest('.cl-x')) return zu(); const b = e.target.closest('.cl-v button'); if(b) zeig(+b.dataset.i); });
    (document.getElementById('stage') || document.body).append(w); addEventListener('keydown', taste, true); zeig(0);
    try { localStorage.setItem(KEY, neu); } catch(e){} document.querySelectorAll('.cl-btn').forEach(b => b.classList.remove('neu')); }
  const knopf = () => { const v = document.querySelector('#titleScreen .ti-ver'); if(!v || v.querySelector('.cl-btn')) return; let alt = null; try { alt = localStorage.getItem(KEY); } catch(e){}
    const b = document.createElement('button'); b.type = 'button'; b.className = 'cl-btn b-no' + (alt === neu ? '' : ' neu'); b.textContent = "What's new"; b.onclick = e => { e.stopPropagation(); auf(); }; v.prepend(b); };
  { const _st = showTitle; showTitle = function(){ const r = _st.apply(this, arguments); try { knopf(); } catch(e){ console.error('changelog', e); } return r; }; }
  knopf(); window.CLOG = {auf, zu};
})();
