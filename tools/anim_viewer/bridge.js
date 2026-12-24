/* Kartenschau: laeuft im echten Spiel (game.html der Schau), nimmt Auftraege von index.html entgegen (postMessage) und spielt Karten mit playCard aus. */
{
const FOES = ['oakshield', 'dewlily', 'reedarcher'], say = m => parent.postMessage({kv:1, ...m}, '*'), wait = ms => new Promise(r => setTimeout(r, ms));
const clsOfSpec = s => Object.keys(SPECS).find(c => SPECS[c].some(x => x.id === s));
let spec = null, job = 0, chain = Promise.resolve(), snap = null;
OPT.tips = 0; OPT.music = 0; OPT.sfx = 60;
const RAR = ['common', 'uncommon', 'rare', 'epic', 'legendary'];

/* Karten einer Subklasse: eigene, gemeinsame der Klasse, und Karten, die nur im Kampf entstehen */
function cardsOf(s){
  const c = clsOfSpec(s), out = [];
  for(const [k, d] of Object.entries(CARDS)){
    if(!(d.spec === s || (!d.spec && d.char === c))) continue;
    let art = ''; try { art = d.art ? d.art() : ''; } catch(e){}
    art = String(art || CARD_ART[k] || ''); if(art && !art.includes('<svg')) art = `<svg width="54" height="54" viewBox="0 0 54 54">${art}</svg>`;
    out.push({k, n:d.name, r:RAR.includes(d.rarity) ? d.rarity : 'common', t:d.type === 'buff' ? 'power' : d.type, gen:!!(d.token || d.noPool || d.crafted), shared:!d.spec, art});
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
function hold(){ held = spec; relock(); refreshUI(); heroList().forEach(updateUnit); }
{ const _p = pickLocalHero; pickLocalHero = function(){ return held && relock() ? undefined : _p.apply(this, arguments); }; }   // die Schadensvorschau schreibt S neu und loescht dabei die Sperre
{ const _r = refreshUI; refreshUI = function(){ if(held && !PREVIEW && S.phase === 'hero') relock(); return _r.apply(this, arguments); }; }

async function fight(s){
  held = null; delete S.active; S.active = null;
  const c = clsOfSpec(s), ally = c === 'mage' ? 'knight' : 'mage', party = [c, ally], old = OPT.speed;
  OPT.speed = 50; document.body.classList.add('kv-load'); await wait(140);
  document.querySelectorAll('.ca-l,#m2Pick,#cpPick').forEach(e => e.remove());
  try { hideTitle(); } catch(e){}
  dispatch({t:'start', seed:101, roles:{[c]:'host', [ally]:'host'}, party, specs:{[c]:s, [ally]:SPECS[ally][0].id}, mode:'solo'});
  await wait(120);
  S.phase = 'fight'; S.formation = S.party.slice(); hideAllScreens(); S.biome = 'forest'; S.affix = Object.keys(AFFIXES).find(k => AFFIXES[k].biome === 'forest') || S.affix; S.biomeIdx = 1; S.room = 3; S.fight = 2; S.biomeFor = 3;
  document.querySelectorAll('#overlay,#banner,#biomeIntro').forEach(e => e.classList.remove('show'));
  const sp = spawnEnemies; spawnEnemies = function(){ return {list:FOES.map(k => makeEnemy(BT[k], 1)), special:null}; };
  try { await Promise.race([startFight('normal'), wait(60)]); } finally { spawnEnemies = sp; }
  for(let i = 0; i < 60 && (S.phase !== 'hero' || S.busy); i++) await wait(50);
  await wait(150); OPT.speed = old; spec = s;
  S.enemies.forEach(e => { e.maxHp = 500; fixHp(e, 500); }); heroList().forEach(h => { h.energy = 8; h.block = 0; h.gold = Math.max(h.gold || 0, 90); fixHp(h, Math.round(h.maxHp * .7)); });
  take(); hold();
}

/* Karten, die erst mit einer Vorbedingung etwas tun (Thorns, Block, Boo, Cheer, Whisper), bekommen sie hier. Zahlen im Rahmen des Spiels */
const NEED = {
  thornsjudg:h => { h.status.thorns = Math.max(8, h.status.thorns || 0); },
  gshieldstrike:h => { h.block = 15; }, gshieldexpl:h => { h.block = 15; }, gbarrage:h => { h.block = 15; }, gtitanstrike:h => { h.block = 15; },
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
  const h = ready(m.form), D = CARDS[m.k];
  document.body.classList.remove('kv-load');
  h.hand.push({key:m.k, id:'kv' + Math.random(), gems:[]}); try { NEED[m.k] && NEED[m.k](h); } catch(e){} updateUnit(h); renderHand();
  await wait(60);
  const s = stats(h.hand[0]), ally = heroList().find(x => x !== h) || h;
  const onHero = D.allyTarget || (typeof heroTargetable === 'function' && heroTargetable(D, h.hand[0]) && !(s.dmg > 0));
  say({t:'state', s:'spielt', k:m.k});
  const open = () => document.querySelector('#m2Pick,#cpPick,#bmSkip'); let end = false;
  if(m.k === 'knockout'){ h.koMark = S.enemies[0].id; h.status.fury = 5; }
  const p = m.k === 'knockout' && typeof knockoutPunch === 'function' ? knockoutPunch(h) : playCard(h, 0, onHero ? ally : S.enemies[0]); Promise.resolve(p).catch(e => say({t:'err', k:m.k, e:String(e)})).finally(() => { end = true; });
  for(let i = 0; i < 180 && !end; i++){ await wait(50); if(open()){ say({t:'state', s:'wahl', k:m.k}); if(my !== job) break; } }
  if(!end) spec = null;     // haengt noch etwas: naechste Karte bekommt einen frischen Kampf
  if(my === job) say({t:'state', s:open() ? 'wahl' : 'fertig', k:m.k});
}

addEventListener('message', ev => {
  const m = ev.data; if(!m || !m.kvc) return;
  if(m.kvc === 'cards') say({t:'cards', spec:m.spec, list:cardsOf(m.spec)});
  if(m.kvc === 'show'){ const my = ++job; chain = chain.then(async () => { if(my !== job) return; say({t:'state', s:'lade'}); if(spec !== m.spec) await fight(m.spec); ready(m.form); document.body.classList.remove('kv-load'); say({t:'state', s:'bereit'}); }).catch(e => say({t:'err', e:String(e)})); }
  if(m.kvc === 'play'){ const my = ++job; chain = chain.then(() => play(m, my)).catch(e => { spec = null; say({t:'err', k:m.k, e:String(e)}); }); }
  if(m.kvc === 'form') chain = chain.then(() => { if(spec) ready(m.form); });
  if(m.kvc === 'sound') OPT.sfx = m.on ? 60 : 0;
});
addEventListener('error', e => say({t:'err', e:String(e.message)}));
say({t:'ready', classes:Object.entries(SPECS).map(([c, l]) => ({id:c, n:(typeof CLASS_NAMES === 'object' && CLASS_NAMES[c]) || c[0].toUpperCase() + c.slice(1), specs:l.map(x => ({id:x.id, n:x.name, forms:FORMS[x.id] || []}))}))});
}
