/* ---------- Kristall-Golem als Verbündeter (Crystal Golem: Feed it) ----------
   Steht in Kämpfen vor dem Team (formationOrder), Taunt + Rüstung 3, handelt zu Beginn des Gegnerzugs.
   Spielzustand: S.allyGolem {tier, owner, fights, hp, maxHp}; im Kampf zusätzlich S.heroes.golem (nicht in S.party). */
const GOLEM_STATS = [
  {hp:20, atk:6, txt:'Front Attack 6'},
  {hp:30, atk:8, txt:'Front Attack 8'},
  {hp:45, atk:10, blk:5, who:'low', txt:'Front Attack 10, 5 Block to the weakest hero'},
  {hp:60, atk:12, blk:6, who:'low', txt:'Front Attack 12, 6 Block to the weakest hero'},
  {hp:80, atk:14, blk:8, who:'all', txt:'Front Attack 14, 8 Block to all heroes'}];
SVG.allygolem = enemyArt({...BIOME_ENEMIES.crystalgolem.art});
const allyGolem = () => S.heroes && S.heroes.golem && !S.heroes.golem.dead ? S.heroes.golem : null;
function allySpawn(){
  const A = S.allyGolem; if(!A || A.fights <= 0 || A.hp <= 0) return;
  const G = GOLEM_STATS[A.tier - 1];
  const g = {id:'golem', hero:true, ally:true, name:'Crystal Golem', key:'allygolem', hp:A.hp, maxHp:A.maxHp, block:0, status:{taunt:1}, passive:{armor:3},
    energy:0, deck:[], hand:[], draw:[], discard:[], vanished:[], gems:[], gold:0, servants:[], dead:false, spec:null, turnDone:true};
  S.heroes.golem = g;
  if(PREVIEW) return;
  const el = buildUnit(g, true); el.classList.add('ally');
  $('#playerSide').appendChild(el);
  el.querySelector('.sprite').dataset.tip = 'Crystal Golem';
  el.querySelector('.sprite')._tipHtml = `<b>Crystal Golem</b><div style="margin-top:3px">${G.txt}<br>Taunt, Armor 3, acts before the enemies</div><div class="tpsub">Fight ${4 - A.fights} of 3 – fed by ${S.heroes[A.owner] ? S.heroes[A.owner].name : 'a hero'}</div>`;
  arrangePlayerSide(); updateUnit(g);
}
function allyRemove(){
  const g = S.heroes && S.heroes.golem; if(!g) return;
  if(g.el) g.el.remove();
  delete S.heroes.golem; arrangePlayerSide();
}
async function allyAct(){                                                 // zu Beginn des Gegnerzugs
  const g = allyGolem(); if(!g || !alive().length || !S.allyGolem) return;
  const G = GOLEM_STATS[S.allyGolem.tier - 1];
  g.block = 0; g.status.taunt = 1;
  const t = tauntEnemy() || alive()[0];
  S.actor = g; const hi = histBegin && histBegin(g, 'Crystal Fist', true);
  let dmg = G.atk; if(g.status.weak) dmg = Math.round(dmg * WEAK_MULT);
  retrigger(g.el, 'attack'); await sleep(200);
  dealDamage(t, dmg); if(t.hp <= 0) killEnemy(t); else updateUnit(t);
  if(G.blk){
    const L = living(); const tg = G.who === 'all' ? L : L.length ? [L.slice().sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0]] : [];
    tg.forEach(h => gainBlock(h, G.blk));
  }
  if(g.status.weak){ g.status.weak--; if(!g.status.weak) delete g.status.weak; }
  updateUnit(g); histEnd && histEnd(hi); S.actor = null;
  await sleep(350);
}
function allyDie(g){
  g.dead = true; g.hp = 0; floatText(g, 'Shattered!', 'crit-f');
  S.allyGolem = null; GXE(GXS(), {title:'The Crystal Golem shatters', theme:'crystal', notes:['The gem inside is lost']});
  if(S.heroes && S.heroes.golem === g) delete S.heroes.golem;            // Zustand sofort (Timer = Koop-Desync beim Nachspielen), nur die Optik wartet
  if(!PREVIEW && g.el){ const el = g.el; setTimeout(() => { if(el.isConnected && !(S.heroes && S.heroes.golem && S.heroes.golem.el === el)) el.remove(); arrangePlayerSide(); }, FASTFWD ? 0 : 900); }
}
function allyAfterFight(){                                                // nach einem Sieg: Kampf zählen, Golem verlassen lassen
  const A = S.allyGolem, g = S.heroes && S.heroes.golem;
  if(A && g && !g.dead){ A.hp = g.hp; A.fights--; }
  allyRemove();
  if(A && A.fights <= 0){
    const h = S.heroes[A.owner];
    if(h){ const sn = GXS(), tier = Math.min(5, A.tier + 1); const gem = A.tier >= 5 ? gemForDeck(h, prismRandomGem()) : evGemH(h, tier); rwSrc('golem heart'); h.gems.push(gem); GXE(sn, {title:'The Golem Heart', theme:'crystal', notes:['The golem crumbles – its heart stays with you']}); }
    S.allyGolem = null;
  }
}
