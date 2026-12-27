/* Kartenschau: laeuft im echten Spiel (game.html der Schau), nimmt Auftraege von index.html entgegen (postMessage) und spielt Karten mit playCard aus. */
{
const FOES = ['oakshield', 'dewlily', 'reedarcher'], say = m => parent.postMessage({kv:1, ...m}, '*'), wait = ms => new Promise(r => setTimeout(r, ms));
const clsOfSpec = s => Object.keys(SPECS).find(c => SPECS[c].some(x => x.id === s));
let spec = null, job = 0, chain = Promise.resolve(), snap = null;
OPT.tips = 0; OPT.music = 0; OPT.sfx = 60;
const RAR = ['common', 'uncommon', 'rare', 'epic', 'legendary'];

/* Spezialkarten bekommen eigene Gruppen: Geister-Karten, Gifts des Soulforgers, Counter Punch, sonst im Kampf erzeugte */
const isGen = d => !!(d.token || d.noPool || d.crafted);
/* Follow-up-Karten: Ziel eines followUp -> Karten, die sie erzeugen */
const FOLLOW = {}; for(const [k, d] of Object.entries(CARDS)){ const f = d.followUp && (d.followUp.key || d.followUp); if(f && f !== k && CARDS[f]) (FOLLOW[f] ??= []).push(d.name.replace(/^Combo: /, '')); }
const special = (k, d) => FOLLOW[k] ? 'follow' : k === 'knockout' ? 'punch' : /^sp_|^c3_sp[a-z]_/.test(k) ? 'spirit' : /^sf_g_|^sf_gift/.test(k) ? 'gift' : isGen(d) || k === '__buddy' ? 'gen' : '';
/* Counter Punch: Stufen nach Schaden wie CPT in card_anim/knockout (40, 80, 140, 200), hier je ein Beispielwert */
const PUNCH = [[25, 'unter 40 Schaden'], [40, 'ab 40 Schaden'], [80, 'ab 80 Schaden'], [140, 'ab 140 Schaden'], [200, 'ab 200 Schaden']];
const punchTop = h => Math.max(0, ...[...koPunchPlan(h, false).byT.values()].flatMap(x => x.hits));
function setPunch(h, want){ const st = h.status; for(let i = 0; i < 8; i++){ const d = want - punchTop(h); if(!d) return; st.training = Math.max(0, (st.training || 0) + d); } }

/* Karten einer Subklasse: eigene, gemeinsame der Klasse, und Karten, die nur im Kampf entstehen */
function cardsOf(s){
  const c = clsOfSpec(s), out = [];
  for(const [k, d] of Object.entries(CARDS)){
    if(!(d.spec === s || (!d.spec && d.char === c) || k === '__buddy')) continue;
    let art = ''; try { art = d.art ? d.art() : ''; } catch(e){}
    art = String(art || CARD_ART[k] || ''); if(art && !art.includes('<svg')) art = `<svg width="54" height="54" viewBox="0 0 54 54">${art}</svg>`;
    const o = {k, n:d.name, r:RAR.includes(d.rarity) ? d.rarity : 'common', t:d.type === 'buff' ? 'power' : d.type, sp:special(k, d), shared:!d.spec, art}; if(FOLLOW[k]) o.sub = 'nach ' + FOLLOW[k].join(', ');
    if(k === 'knockout') PUNCH.forEach(([v, n], i) => out.push({...o, k:k + '@' + v, sub:n, ord:i})); else out.push(o);
  }
  return out;
}

/* Stand direkt nach Kampfbeginn. Vor jeder Karte wird er in dieselben Figuren zurueckgeschrieben: kein Neuladen, kein schwarzes Bild */
const plain = v => { const p = Object.getPrototypeOf(v); return p === Object.prototype || p === null; };
function copy(v, keep, m = new Map()){
  if(v === null || typeof v !== 'object' || v instanceof Node || keep.has(v)) return v;
  if(m.has(v)) return m.get(v);
  if(Array.isArray(v)){ const a = []; m.set(v, a); v.forEach((x, i) => { a[i] = copy(x, keep, m); }); return a; }
  if(v instanceof Map){ const n = new Map(); m.set(v, n); v.forEach((x, k) => n.set(k, copy(x, keep, m))); return n; }
  if(v instanceof Set){ const n = new Set(); m.set(v, n); v.forEach(x => n.add(copy(x, keep, m))); return n; }
  if(!plain(v)) return v;
  const o = {}; m.set(v, o); for(const k of Object.keys(v)) o[k] = copy(v[k], keep, m); return o;
}
const SKIP = new Set(['hp', 'el', 'runId', 'round', 'active', 'turnDone']);
const props = (o, keep) => { const r = {}; for(const k of Object.keys(o)) if(!SKIP.has(k)) r[k] = copy(o[k], keep); return r; };
function take(){ const U = heroList().concat(S.enemies), keep = new Set(U); snap = {U, keep, S:props(S, keep), u:U.map(u => props(u, keep))}; }
const put = (o, p) => { for(const k of Object.keys(o)) if(!SKIP.has(k) && !(k in p)) delete o[k]; Object.assign(o, props(p, snap.keep)); };
function restore(){
  const old = heroList().concat(S.enemies);
  put(S, snap.S); snap.U.forEach((u, i) => put(u, snap.u[i]));
  for(const u of old) if(!snap.keep.has(u) && u.el) u.el.remove();
}
/* In der Schau verliert niemand Leben: Treffer und Zahlen laufen wie im Spiel, der Balken bleibt stehen */
function fixHp(u, n){ delete u.hp; Object.defineProperty(u, 'hp', {get:() => n, set(){}, enumerable:true, configurable:true}); }

/* Der getestete Held bleibt der ausgewaehlte, auch wenn seine Hand leer ist (im Spiel waere dann der Mitspieler dran) */
const lock = (o, k, v) => Object.defineProperty(o, k, {get:() => v, set(){}, enumerable:true, configurable:true});
let held = null;
function relock(){ const L = heroList(), h = L.find(x => x.spec === held); if(!h) return false; L.forEach(x => lock(x, 'turnDone', false)); lock(S, 'active', h.id); return true; }
function hold(sp){ held = sp; relock(); refreshUI(); heroList().forEach(updateUnit); }
{ const _p = pickLocalHero; pickLocalHero = function(){ return held && relock() ? undefined : _p.apply(this, arguments); }; }   // die Schadensvorschau schreibt S neu und loescht dabei die Sperre
{ const _r = refreshUI; refreshUI = function(){ if(held && !PREVIEW && S.phase === 'hero') relock(); return _r.apply(this, arguments); }; }

/* Hintergruende: Biom/Fassung aus BIOME_VARS, dazu die Sonderbuehnen. '' = passend (Karten: Wald, Gegner: ihr Biom) */
const BGX = {citram:'The Steam Tram', deep:'The Abyss'};
const bgList = () => [...Object.entries(BIOME_VARS).map(([b, l]) => ({n:BIOMES[b].name, l:l.map(v => [b + '/' + v.id, v.name || v.id])})), {n:'Event-Kämpfe', l:Object.values(EVWALL.V).map(v => ['night/' + v.id, v.name])}, {n:'Besondere Orte', l:Object.entries(BGX).filter(([k]) => BIOME_BG[k])}];
let BG = '', bgAuto = 'forest';
{ const _s = setBiomeBg; setBiomeBg = function(k){ if(!held && !BG) return _s.apply(this, arguments); const [b, v] = (BG || bgAuto).split('/'), f = S.fin; window.__bgForce = v || null; if(BG) S.fin = null; try { return _s.call(this, b); } finally { if(BG) S.fin = f; } }; }
function applyBg(){ const b = (BG || bgAuto).split('/')[0]; if(BIOMES[b]) S.biome = b; const w = document.getElementById('wall'); if(w) w.dataset.biome = ''; setBiomeBg(b); }

/* Kampf aufbauen: held (Subklasse) und Gegnerliste. Kampfbeginn laeuft im Zeitraffer hinter dem Vorhang */
async function build(s, kind, biome, mk){
  held = null; delete S.active; S.active = null; S.fin = null;
  const c = clsOfSpec(s), ally = c === 'mage' ? 'knight' : 'mage', party = [c, ally], old = OPT.speed;
  OPT.speed = 50; document.body.classList.add('kv-load'); await wait(140);
  document.querySelectorAll('.ca-l,#m2Pick,#cpPick').forEach(e => e.remove());
  try { hideTitle(); } catch(e){}
  dispatch({t:'start', seed:101, roles:{[c]:'host', [ally]:'host'}, party, specs:{[c]:s, [ally]:SPECS[ally][0].id}, mode:'solo'});
  await wait(120);
  S.phase = 'fight'; S.formation = S.party.slice(); hideAllScreens(); S.biome = biome; S.affix = Object.keys(AFFIXES).find(k => AFFIXES[k].biome === biome) || S.affix; S.biomeIdx = 1; S.room = 3; S.fight = 2; S.biomeFor = 3;
  document.querySelectorAll('#overlay,#banner,#biomeIntro').forEach(e => e.classList.remove('show'));
  const sp = spawnEnemies, gi = gxBossIntro; spawnEnemies = function(){ return {list:mk(), special:null}; }; gxBossIntro = async () => {};
  try { await Promise.race([startFight(kind), wait(60)]); } finally { spawnEnemies = sp; }
  for(let i = 0; i < 120 && (S.phase !== 'hero' || S.busy); i++) await wait(50);
  gxBossIntro = gi; await wait(150); OPT.speed = old;
  heroList().forEach(h => { h.energy = 8; h.block = 0; h.gold = Math.max(h.gold || 0, 90); fixHp(h, Math.round(h.maxHp * .7)); });
}
async function fight(s){
  foe = null; bgAuto = 'forest'; await build(s, 'normal', 'forest', () => FOES.map(k => makeEnemy(BT[k], 1)));
  spec = s; S.enemies.forEach(e => { e.maxHp = 500; fixHp(e, 500); });
  hold(s); applyBg(); take();
}

/* ---------- Gegner ---------- */
const KIND = {normal:'Normale Gegner', minion:'Diener', elite:'Elites', boss:'Boss', event:'Event-Gegner'}, HERO = 'templar';
let foe = null, MOVES = [];
const elite = t => makeEnemy(t, 1, {elite:true}), cap = t => t ? t[0].toUpperCase() + t.slice(1) : '';
const FL = (() => { const o = {}, add = (id, n, biome, kind, mk, sub) => { o[id] = {id, n, biome, kind, mk, sub:sub || ''}; }, cn = c => ENEMY_CLASSES[c] ? ENEMY_CLASSES[c].name : '', parts = (k, e) => () => (e.parts && k !== 'conductor' ? e.parts : [e]).map(elite);
  const seen = new Set();
  for(const [b, B] of Object.entries(BIOMES)){
    B.normals.forEach(k => { seen.add(k); add(k, BIOME_ENEMIES[k].name, b, 'normal', () => [makeEnemy(BT[k], 1)], cn(BIOME_ENEMIES[k].cls)); });
    B.elites.forEach(k => { seen.add(k); add(k, BIOME_ELITES[k].name, b, 'elite', parts(k, BE[k])); });
    add(B.boss, BIOME_BOSSES[B.boss].name, b, 'boss', () => { S.biome = b; return spawnBiome('boss').list.filter(e => e.boss || e.elk); });
    if(MINIONS[B.minion]){ seen.add(B.minion); add('m_' + B.minion, MINIONS[B.minion].name, b, 'minion', () => [mini(B.minion)], cn(MINIONS[B.minion].ecls)); } }
  add('ommathra', BIOME_BOSSES.ommathra.name, 'deep', 'boss', () => { S.fin = {...(S.fin || {}), st:'boss'}; return spawnBiome('boss').list; });
  const H = {imp:'night', bones:'night', dwshield:'mountain', restlessdead:'night'}; for(const k in MINIONS) if(!seen.has(k)) add('m_' + k, MINIONS[k].name, H[k] || 'ev', 'minion', () => [mini(k)], cn(MINIONS[k].ecls));
  for(const k in BIOME_ENEMIES) if(!seen.has(k) && !MINIONS[k]) add(k, BIOME_ENEMIES[k].name, 'ev', 'event', () => [makeEnemy(BT[k], 1)], cn(BIOME_ENEMIES[k].cls));
  add('smith', SMITH.name, 'ev', 'event', () => { const e = elite(SMITH); e.efk = 'smith'; return [e]; }); add('demon', EV_DEMON.name, 'ev', 'event', () => [elite(EV_DEMON)]); add('crystalgiant', EV_CRYSTAL_GIANT.name, 'ev', 'event', () => [elite(EV_CRYSTAL_GIANT)]); add('spiritbear', EV_SPIRIT_BEAR.name, 'ev', 'event', () => [elite(EV_SPIRIT_BEAR)]);
  add('masterhouse', 'Master of the House', 'ev', 'event', () => { const e = elite(BE.phantomduel); e.efk2 = 'master'; return [e]; });
  for(const k in BE) if(!seen.has(k) && !Object.values(BE).some(e => e.parts && e !== BE[k] && e.parts.includes(BE[k])) && k !== 'thebell') add(k, BE[k].name, 'ev', 'event', k === 'bellwarden' && BE.thebell ? () => [elite(BE[k]), elite(BE.thebell)] : parts(k, BE[k]));
  return o; })();
function mini(k){ const e = makeEnemy(MINIONS[k], 1); e.minion = true; return e; }
const EVB = {conductor:'citram', smith:'mountain/evforge', crystalgiant:'mountain/evcrystal', demon:'night/evbargain', masterhouse:'night/evattic', bellwarden:'night/evbell', spiritbear:'forest/evspirit'}, bgOf = f => f.biome !== 'ev' ? f.biome : EVB[f.id] || 'forest';
const FORMS_B = ['wolf', 'bear', 'serpent', 'hawk'];
const phasesOf = id => id === 'morrgan' ? FORMS_B.map(f => [f, cap(f)]) : (P => P ? ['1', ...Object.keys(P)].map(n => [n, 'Phase ' + n]) : [])(BOSS_PHASES[id === 'morrgan' ? '' : (FL[id].key || '')] || (FL[id].kind === 'boss' && BOSS_PHASES[Object.keys(BOSS_PHASES).find(k => k === id || k === (BIOME_BOSSES[id] || {}).key || k === (BIOME_BOSS_T[id] || {}).key)]) || null);
const bossU = () => S.enemies.find(e => e.boss) || S.enemies[0], bpOf = e => BOSS_PHASES[e.key === 'b_khepri' ? 'khepri' : e.key];
async function enter(q){ const e = bossU(), T = e.key === (BIOME_BOSSES.ommathra || {}).key ? [0, 0, .74, .49, .24] : [0, 0, .62, .3]; e.phase = q; fixHp(e, Math.floor(e.maxHp * T[q])); e.el.classList.remove('phase2', 'phase3'); e.el.classList.add('phase' + q); updateUnit(e); await Promise.race([bpOf(e)[q].enter(e), wait(OPT.speed > 5 ? 2500 : 9000)]); e.turn = 0; updateUnit(e); }
/* Angriffe eines Gegners: feste Liste (moves) oder aus seiner KI ueber viele Zuege gesammelt (wie tools/gegnerliste.py) */
function movesOf(e){
  if(e.moves) return e.moves.map(m => ({...m}));
  const seen = new Map(), sd = _seed, L = S.enemies, fake = () => ({dead:false, hp:10, maxHp:100, minion:true, key:'imp', status:{}, passive:{}});
  try { for(const E of [L, [...L, fake(), fake()], []]){ S.enemies = E; for(let t = 1; t <= 14; t++) for(let k = 0; k < 3; k++){ seedRng(t * 7919 + k * 104729 + 7); try { const m = e.ai(Object.assign(Object.create(Object.getPrototypeOf(e)), {...e, hp:e.hp, turn:t, status:{...e.status}, passive:{...e.passive}, cds:{}, lastMove:null, lastName:null})); if(m && m.name && !seen.has(m.name)) seen.set(m.name, {...m}); } catch(x){} } } }
  finally { S.enemies = L; _seed = sd; }
  return [...seen.values()];
}
const ATKN = {normal:'Angriff', front:'Front Attack', back:'Back Attack', aoe:'Area Attack', splash:'Splash Attack', pierce:'Piercing Attack', exec:'Execution'};
const mvSub = m => m.dmg ? (ATKN[m.atk || 'normal'] || 'Angriff') + (m.hits > 1 ? ', ' + m.hits + ' Treffer' : '') : m.summon ? 'beschwört' : m.block || m.aegis || m.blockAllies || m.protect ? 'schützt' : m.healLow || m.healAllies || m.healSelf ? 'heilt' : 'Fähigkeit';
function sayMoves(){ const got = new Set(); MOVES = S.enemies.flatMap((e, i) => e.dead ? [] : movesOf(e).map(m => ({i, m, who:e.name}))).filter(x => { const k = x.who + '|' + x.m.name; return x.m.name !== 'Standby' && !got.has(k) && got.add(k); }); say({t:'moves', id:foe.id, ph:foe.ph, phases:phasesOf(foe.id), moves:MOVES.map((x, j) => ({j, n:(x.who !== bossU().name ? x.who.split(' ')[0].replace(/,$/, '') + ': ' : '') + x.m.name, sub:mvSub(x.m)}))}); }
async function foeFight(id, ph){
  const f = FL[id], P = phasesOf(id); ph = P.some(x => x[0] === ph) ? ph : P.length ? P[0][0] : '';
  if(foe && foe.id === id && foe.ph === ph && !foe.dead) return;
  const live = foe && foe.id === id && !foe.dead && +ph === +foe.ph + 1;
  if(!live){ const same = foe && foe.id === id && foe.ph === ph; spec = null; foe = null; bgAuto = bgOf(f); await build(HERO, f.kind === 'boss' ? 'boss' : 'normal', BIOMES[bgAuto] ? bgAuto : 'forest', () => { const L = f.mk(); if(id === 'morrgan') L.forEach(e => { e.form = ph; e.key = ph + 'form'; }); return L; });
    S.enemies.forEach(e => fixHp(e, e.hp)); const o = OPT.speed; OPT.speed = 50; try { for(let q = 2; q < +ph; q++) await enter(q); } finally { OPT.speed = o; }
    hold(HERO); applyBg(); foe = {id, ph:+ph > 1 ? String(+ph - 1) : ph}; document.body.classList.remove('kv-load'); say({t:'state', s:'bereit'}); if(!same && +ph > 1) await wait(250); }
  else restore();
  if(+ph > 1){ S.phase = 'enemy'; try { await enter(+ph); } finally { S.phase = 'hero'; } S.enemies.forEach(e => fixHp(e, e.hp)); }
  foe.ph = ph; take(); sayMoves();
}
async function playMove(m, my){
  if(my !== job) return; KV_AC.forEach(c => { if(c.state === 'suspended') c.resume().catch(() => 0); });
  if(!foe || foe.id !== m.id || foe.ph !== m.ph || foe.dead) await foeFight(m.id, m.ph);
  restore(); relock(); S.busy = false; heroList().concat(S.enemies).forEach(updateUnit); document.body.classList.remove('kv-load'); await wait(60);
  say({t:'state', s:'spielt', k:m.j}); const x = MOVES[m.j], e = x ? S.enemies[x.i] : bossU(); let end = false, p;
  if(m.j === 'hit'){ S.actor = heroList()[0]; p = Promise.resolve(dealDamage(e, 12)).then(() => wait(700)); }
  else if(m.j === 'death'){ foe.dead = true; fixHp(e, 0); p = Promise.resolve(killEnemy(e)).then(() => wait(2200)); }
  else { const ai = e.ai, mv = e.moves; e.ai = () => ({...x.m}); e.intentDone = false; try { rollIntent(e); } catch(err){} e.ai = ai; if(!e.intent || e.intent.name !== x.m.name){ e.intent = {...x.m}; try { rollTarget(e.intent); } catch(err){} }
    if(x.m.name === 'Curtain Call'){ heroList().forEach(h => { h.status.strings = 2; updateUnit(h); }); try { rollIntent(e); if(e.intent.name !== x.m.name) e.intent = {...x.m}; e.intent.cc ??= heroList().map((h, i, L) => [h.id, L[(i + 1) % L.length].id]); } catch(err){} }
    updateUnit(e); S.phase = 'enemy'; S.actor = e; try { window.ENATK && ENATK.ready && ENATK.ready(e); } catch(err){} p = enemyAct(e); }
  Promise.resolve(p).catch(err => say({t:'err', k:m.id + ' ' + (x ? x.m.name : m.j), e:String(err)})).finally(() => { end = true; });
  for(let i = 0; i < 200 && !end; i++) await wait(50);
  S.actor = null; S.phase = 'hero'; S.over = false; if(!end){ foe = null; say({t:'err', k:m.id + ' ' + (x ? x.m.name : m.j), e:'haengt'}); }
  if(my === job) say({t:'state', s:'fertig', k:m.j});
}
/* Vorschaubilder: die Figur so, wie das Spiel sie baut */
function foeArt(f){ try { const e = f.mk()[0]; if(f.id === 'morrgan'){ e.form = 'wolf'; e.key = 'wolfform'; } const el = buildUnit(e, false), v = el.querySelector('.sprite svg'); if(!v) return ''; if(!v.getAttribute('viewBox') && +v.getAttribute('width')) v.setAttribute('viewBox', `0 0 ${v.getAttribute('width')} ${v.getAttribute('height')}`); [v, ...v.querySelectorAll('*')].forEach(x => [...x.attributes].forEach(a => { if(!/^[a-z_][\w:.-]*$/i.test(a.name)){ (window.KVBAD ??= []).push(f.id + ': ' + a.name); x.removeAttribute(a.name); } })); return new XMLSerializer().serializeToString(v); } catch(x){ return ''; } }

/* Karten, die erst mit einer Vorbedingung etwas tun (Thorns, Block, Boo, Cheer, Whisper), bekommen sie hier. Zahlen im Rahmen des Spiels */
const NEED = {
  thornsjudg:h => { h.status.thorns = Math.max(8, h.status.thorns || 0); },
  gshieldstrike:h => { h.block = 15; }, gshieldexpl:h => { h.block = 15; }, gbarrage:h => { h.block = 15; }, gtitanstrike:h => { h.block = 15; }, gaegiscata:h => { h.block = 15; },
  sgmicdrop:h => { sgS(h).boo = 5; }, sggrandfinale:h => { sgS(h).cheer = 5; },
  eldritchroar:h => { h.sanity = 50; },
  ac2_swallow:h => { Object.keys(CARDS).filter(k => CARDS[k].spec === 'acolyte' && (CARDS[k].c3kw || []).includes('Whisper') && k !== 'ac2_swallow').slice(0, 3).forEach((k, i) => h.hand.push({key:k, id:'kvw' + i + Math.random(), gems:[]})); }
};
/* Formen und sichtbare Stufen je Held: [Wert, Knopf]. FORM setzt den Wert, an dem das Spiel die Figur erkennt (HRH in hero_rev/hook.js) */
const FORMS = {
  druid:[['', 'No Spirit'], ['wolf', 'Wolf'], ['bear', 'Bear'], ['deer', 'Deer'], ['raven', 'Raven'], ['spider', 'Spider']],
  celestial:[['', 'Light'], ['1', 'Wrath']],
  acolyte:[['0', '0 Corruption'], ['10', '10'], ['25', '25'], ['50', '50'], ['100', '100']],
  barbarian:[['.9', '90% HP'], ['.6', '60%'], ['.4', '40%'], ['.2', '20%']],
  templar:[['0', '0 Thorns'], ['5', '5'], ['15', '15'], ['30', '30'], ['60', '60']],
  gladiator:[['0', '0 Wrath'], ['10', '10'], ['25', '25'], ['50', '50'], ['100', '100']],
  thief:[['90', '90 Gold'], ['250', '250'], ['500', '500']]
};
const FORM = {
  druid:(h, f) => { h.m2.spirit = f || null; }, celestial:(h, f) => { h.m2.wrath = f ? 1 : 0; }, acolyte:(h, f) => { h.corruption = +f; },
  barbarian:(h, f) => fixHp(h, Math.max(1, Math.round(h.maxHp * f))), templar:(h, f) => { if(+f) h.status.thorns = +f; }, gladiator:(h, f) => { if(+f) h.status.gcounter = +f; }, thief:(h, f) => { h.gold = +f; }
};
function ready(form){
  document.querySelectorAll('#m2Pick,#cpPick').forEach(e => e.remove());
  restore();
  relock(); const L = heroList(), h = L.find(x => x.spec === spec) || L[0]; delete h.m2pick; S.busy = false;
  if(FORM[spec]) FORM[spec](h, form || FORMS[spec][0][0]);
  h.hand.length = 0; L.concat(S.enemies).forEach(updateUnit); renderHand();
  return h;
}

/* Laeuft noch eine Karte, wartet die naechste auf deren Ende (wie die Warteschlange im Spiel). Von mehreren Klicks zaehlt der letzte */
async function play(m, my){
  if(my !== job) return;
  KV_AC.forEach(c => { if(c.state === 'suspended') c.resume().catch(() => 0); });
  if(m.spec !== spec){ say({t:'state', s:'lade'}); await fight(m.spec); }
  const [key, lv] = m.k.split('@'), h = ready(m.form), D = CARDS[key];
  document.body.classList.remove('kv-load');
  h.hand.push({key, id:'kv' + Math.random(), gems:[]}); try { NEED[key] && NEED[key](h); } catch(e){} updateUnit(h); renderHand();
  await wait(60);
  const s = stats(h.hand[0]), ally = heroList().find(x => x !== h) || h;
  const onHero = D.allyTarget || (typeof heroTargetable === 'function' && heroTargetable(D, h.hand[0]) && !(s.dmg > 0));
  say({t:'state', s:'spielt', k:m.k});
  const open = () => document.querySelector('#m2Pick,#cpPick,#bmSkip'); let end = false;
  if(key === 'knockout'){ h.hand.length = 0; h.koMark = S.enemies[0].id; h.status.fury = 5; setPunch(h, +lv || 25); updateUnit(h); }
  const p = key === 'knockout' && typeof knockoutPunch === 'function' ? knockoutPunch(h) : playCard(h, 0, onHero ? ally : S.enemies[0]); Promise.resolve(p).catch(e => say({t:'err', k:m.k, e:String(e)})).finally(() => { end = true; });
  for(let i = 0; i < 180 && !end; i++){ await wait(50); if(open()){ say({t:'state', s:'wahl', k:m.k}); if(my !== job) break; } }
  if(!end) spec = null;     // haengt noch etwas: naechste Karte bekommt einen frischen Kampf
  if(my === job) say({t:'state', s:open() ? 'wahl' : 'fertig', k:m.k});
}

addEventListener('message', ev => {
  const m = ev.data; if(!m || !m.kvc) return;
  if(m.kvc === 'cards') say({t:'cards', spec:m.spec, list:cardsOf(m.spec)});
  if(m.kvc === 'show'){ const my = ++job; chain = chain.then(async () => { if(my !== job) return; say({t:'state', s:'lade'}); if(spec !== m.spec) await fight(m.spec); ready(m.form); document.body.classList.remove('kv-load'); say({t:'state', s:'bereit'}); }).catch(e => say({t:'err', e:String(e)})); }
  if(m.kvc === 'play'){ const my = ++job; chain = chain.then(() => play(m, my)).catch(e => { spec = null; say({t:'err', k:m.k, e:String(e)}); }); }
  if(m.kvc === 'foes'){ const b = S.biome, f = S.fin; const list = Object.values(FL).filter(x => x.biome === m.biome).map(x => ({id:x.id, n:x.n, kind:x.kind, sub:x.sub, art:foeArt(x)})); S.biome = b; S.fin = f; say({t:'foes', biome:m.biome, list}); }
  if(m.kvc === 'foe'){ const my = ++job; chain = chain.then(async () => { if(my !== job) return; say({t:'state', s:'lade'}); await foeFight(m.id, m.ph); say({t:'state', s:'bereit'}); }).catch(e => { foe = null; say({t:'err', k:m.id, e:String(e)}); }); }
  if(m.kvc === 'move'){ const my = ++job; chain = chain.then(() => playMove(m, my)).catch(e => { foe = null; say({t:'err', k:m.id, e:String(e)}); }); }
  if(m.kvc === 'bg'){ BG = m.bg; chain = chain.then(() => { if(held){ applyBg(); if(snap) snap.S.biome = S.biome; } }); }
  if(m.kvc === 'form') chain = chain.then(() => { if(spec) ready(m.form); });
  if(m.kvc === 'sound') OPT.sfx = m.on ? 60 : 0;
});
addEventListener('error', e => say({t:'err', e:String(e.message)}));
say({t:'ready', bgs:bgList(), kinds:KIND, biomes:[...Object.entries(BIOMES).map(([k, b]) => [k, b.name]), ['deep', 'The Abyss'], ['ev', 'Events']], classes:Object.entries(SPECS).map(([c, l]) => ({id:c, n:(typeof CLASS_NAMES === 'object' && CLASS_NAMES[c]) || c[0].toUpperCase() + c.slice(1), specs:l.map(x => ({id:x.id, n:x.name, forms:FORMS[x.id] || []}))}))});
}
