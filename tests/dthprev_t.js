// Regressionstest Todesvorschau (12.12.): node tests/dthprev_t.js <private Kopie game.html> out.jsonl [szenario,...] -> je Szenario 'ok' oder ABWEICHUNG (Totenkopf vs. echter Tod)
// Je Szenario: Kampf erzwingen, Zustand setzen, HP jedes Helden auf genau die vorhergesagte HP-Schadensmenge (+delta), Gegnerzug, Vergleich.
const fs = require('fs');
const { JSDOM, VirtualConsole } = require('/home/claude/dev/tools/node_modules/jsdom');
const [,, file, out, ONLY] = process.argv;
let html = fs.readFileSync(file, 'utf8').replace(/<script src="https:\/\/unpkg[^>]*><\/script>/, '');
let dom, w; const errs = [];
const mk = () => new Promise(res => { const vc = new VirtualConsole();
  vc.on('error', (...a) => errs.push(a.map(x => x && x.stack ? x.stack.split('\n').slice(0, 3).join(' | ') : String(x)).join(' ').slice(0, 300)));
  dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc, beforeParse(win){
    win.Element.prototype.animate = function(){ const a = {onfinish:null, cancel(){}, finish(){}, play(){}, pause(){}}; a.finished = Promise.resolve(a); setTimeout(() => { if(a.onfinish) a.onfinish(); }, 0); return a; };
    win.Element.prototype.getAnimations = () => []; win.document.getAnimations = () => []; win.__dpInj = false; } });
  w = dom.window;
  setTimeout(() => { w.eval(fs.readFileSync('/home/claude/dev/tools/sim_bot.js', 'utf8'));
    w.eval('OPT.speed = 1e7; hideTitle && hideTitle(); postFlow = function(){}; banner = async function(){}; if(typeof fitEnemySide === "function") fitEnemySide = function(){};');
    w.eval(fs.readFileSync('' + __dirname + '/dthprev_hook.js', 'utf8')); res(); }, 900); });
const idle = async () => { for(let i = 0; i < 40000; i++){ if(!w.eval('busy()')) return true; await new Promise(r => setTimeout(r, 0)); } return false; };
const SC = [
  // name, party, specs, biome, kind, eliteKey, affix, setup (JS, läuft in Heldenphase), delta
  ['twins_frozen', 'brawler,mage,singer,assassin', 'knockout,druid,popidol,assassin', 'citadel', 'elite', 'gearworktwins', 'steamVents',
    `const T = S.enemies.filter(e => e.elk === 'tick' || e.elk === 'tock'); T[0].frozen = true; T[0].freezeCD = true; for(const e of T){ e.status.tempo = 2; e.intent = {atk:'normal', dmg:12, elx:'pincer', name:'Pincer'}; }`],
  ['twins_user', 'brawler,mage,singer,assassin', 'knockout,druid,popidol,assassin', 'citadel', 'elite', 'gearworktwins', 'steamVents',
    `const nb = S.heroes.assassin; nb.status.guard = 2; nb.block = 2; for(const h of heroList()) h.status.fury = 0;`],
  ['ko_punch', 'brawler,mage,singer,assassin', 'knockout,druid,popidol,assassin', 'citadel', 'normal', null, 'windUpKey',
    `const k = S.heroes.brawler; k.status.fury = 10; k.koDelayArm = false; k.koDelayR = null; k.koOver = false; for(const e of alive()) e.hp = e.maxHp = 400; for(const e of alive()) if(!e.intent || !e.intent.dmg) e.intent = {atk:'normal', dmg:9, name:'Test'};`],
  ['druid_heart', 'brawler,mage,singer,assassin', 'nightfighter,druid,popidol,assassin', 'forest', 'normal', null, null,
    `const d = S.heroes.mage; d.status.heartForest = 4; S.heroes.assassin.m2later = [{at:S.round, by:'mage', n:6}]; for(const e of alive()) if(!e.intent || !e.intent.dmg) e.intent = {atk:'aoe', dmg:8, name:'Test'};`],
  ['poison_block', 'knight,mage', 'templar,elemental', 'desert', 'normal', null, null,
    `for(const h of heroList()){ h.status.poison = 4; h.block = 40; }`, 0],
  // 13.12.: Gegner-Gift tickt erst NACH dem Angriff (enemyTurn: Poison am Ende des Gegnerzugs) -> tödliches Gift darf den Gegner NICHT aus der Vorschau nehmen
  ['enemy_poison', 'knight,mage,ranger', 'gladiator,elemental,deadeye', 'mountain', 'normal', null, null,
    `const E = alive(); E[0].status.poison = E[0].hp + 5; for(const e of E) e.intent = {atk:'aoe', dmg:10, name:'Test'};`],
  // Radiant-DoT (m2dot) tickt VOR dem Angriff -> Gegner fällt aus der Vorschau
  ['enemy_radiance', 'knight,mage,ranger', 'gladiator,elemental,deadeye', 'mountain', 'normal', null, null,
    `const E = alive(); (E[0].m2dot = [{n:E[0].hp + 5, left:2, by:'knight'}]); m2DotStatus(E[0]); for(const e of E) e.intent = {atk:'aoe', dmg:10, name:'Test'};`],
  ['enemy_burn', 'knight,mage,ranger', 'gladiator,elemental,deadeye', 'mountain', 'normal', null, null,
    `const E = alive(); E[0].status.burn = E[0].hp + 2; for(const e of E) e.intent = {atk:'aoe', dmg:10, name:'Test'};`],
];
(async () => {
  for(const [name, partyS, specS, bio, kind, ek, aff, setup, d0] of SC){
    if(ONLY && !ONLY.split(',').includes(name)) continue;
    for(const delta of (d0 === 0 ? [0] : [0, 1])){
      const party = partyS.split(','), specs = specS.split(',');
      if(dom) dom.window.close(); await mk();
      w.eval(`dispatch({t:'start', seed:${7 + delta}, roles:Object.fromEntries(${JSON.stringify(party)}.map(id => [id,'host'])), party:${JSON.stringify(party)}, specs:Object.fromEntries(${JSON.stringify(party)}.map((id,i)=>[id,${JSON.stringify(specs)}[i]])), mode:'solo'})`);
      await idle(); w.eval('window.__dp.off = true');
      for(let s = 0; s < 400; s++){ if(w.eval('S.phase') === 'map') break; if(w.eval('S.phase') === 'hero') w.eval('for(const e of alive()) e.hp = 1; for(const h of heroList()) h.hp = h.maxHp;'); const a = await w.eval('Promise.resolve(botStep(0)).then(x => JSON.stringify(x === undefined ? null : x))'); if(a === 'null') break; w.eval(`botApply(${a})`); await idle(); }
      w.eval(`S.biome='${bio}'; S.biomeIdx=0; S.biomesSeen=['${bio}']; S.affix=${aff ? `'${aff}'` : 'null'}; ${ek ? `S.eliteBag=['${ek}'];` : ''} S.room=3; S.mapOpts=['${kind}']; dispatch({t:'room', type:'${kind}'})`);
      await idle();
      for(let s = 0; s < 20 && w.eval('S.phase') !== 'hero'; s++){ const a = await w.eval('Promise.resolve(botStep(0)).then(x => JSON.stringify(x === undefined ? null : x))'); if(a === 'null') break; w.eval(`botApply(${a})`); await idle(); }
      let rec = null;
      try {
        w.eval(setup); w.eval('updateIncoming()');
        // jede HP so setzen, dass die Vorschau genau tödlich ist (delta 0) bzw. 1 HP übrig lässt (delta 1)
        w.eval(`for(const h of heroList()){ const box = h.el && h.el.querySelector('.hudstack > .incoming:not(.dmgprev)'); if(!box) continue; const b = box.querySelector('.ir b') || box.querySelector('b'); const v = /safe/.test(box.className) && !box.querySelector('.ir b') ? (h.status.poison || 0) : (b ? +b.textContent : 0); if(v > 0) h.hp = Math.max(1, Math.min(h.maxHp, v + ${delta})); } updateIncoming();`);
        w.eval('window.__dp.off = false');
        for(const id of party){ if(w.eval(`S.phase === 'hero' && !S.heroes['${id}'].dead && !S.heroes['${id}'].turnDone`)){ w.eval(`botApply({t:'end', h:'${id}'})`); await idle(); } }
        await idle();
        rec = JSON.parse(w.eval('JSON.stringify(window.__dp.recs[0] || null)'));
      } catch(e){ errs.push(name + ' ' + e.message); }
      const line = {name, delta, E:rec && rec.E.map(e => `${e.n}${e.fr ? '(frozen)' : ''}:${e.it && e.it.n}/${e.it && e.it.dmg}`).join('; '), H:rec ? Object.fromEntries(Object.entries(rec.H).map(([k, x]) => [k, {hp0:x.hp0, pred:x.through, skull:x.skull, died:x.died || x.deadMid || (x.minMid != null && x.minMid <= 0) ? 1 : 0, hpMid:x.hpMid, cls:x.cls}])) : null};
      fs.appendFileSync(out, JSON.stringify(line) + '\n');
      const bad = line.H ? Object.entries(line.H).filter(([k, x]) => !!x.skull !== !!x.died).map(([k, x]) => `${k}:skull${+x.skull}/died${x.died}(hp0 ${x.hp0}, pred ${x.pred}, mid ${x.hpMid})`) : ['kein Datensatz'];
      process.stderr.write(`${name} d${delta}: ${bad.length ? 'ABWEICHUNG ' + bad.join(', ') : 'ok'} | ${line.E}\n`);
    }
  }
  if(errs.length) fs.writeFileSync(out + '.errs', errs.join('\n'));
  process.exit(0);
})();
