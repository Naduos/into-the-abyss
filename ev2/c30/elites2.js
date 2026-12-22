/* Nutzer 05.12.: Einzeltreffer-Schwellen haengen nicht an der Heldenzahl: Basis = Anteil der HP, die der Gegner mit 4 Helden haette;
   mit weniger Helden etwas niedriger (1 Held: 90 %, 2: 93 %, 3: 97 %). */
function elThr(u, pct){ const n = Math.max(1, Math.min(4, (S.party || []).length || 1)), mx = (u && u.maxHp) || 20;
  const m4 = mx / (partyHpMult() || 1) * (PARTY_HP[4] || 1); return Math.max(1, Math.round(pct * m4 * (1 - .1 * (4 - n) / 3))); }
/* ===== ELITES2 (04.12.): Mechanik der 16 Elite-Gegner nach tools/elite_boss_rework.md =====
   Pro Elite ein Gimmick mit Statussymbol (Unremovable), Gegenspiel und Absichts-Vorschau.
   Zustand liegt in e.elv (Wahrheit) und wird in e.passive / e.status gespiegelt (Anzeige). Keine Optik: nur Mechanik und Platzhalter-Symbole. */
(() => {
const NH = () => Math.max(1, (S.party || []).length);
const MVX = 1.45;
const sc = (e, base, single) => Math.max(1, Math.round(base * (e.mult || 1) * MVX * (single ? (PARTY_DMG[NH()] || 1) : 1)));
const EV = e => e.elv || (e.elv = {});
const gripDmg = e => sc(e || {}, (NH() >= 3 ? 9 : 6) * (hardOn() ? 4 / 3 : 1), false);       // 06.12.: Griff-Schaden je Gegnerzug (Tooltip == Wirkung, skaliert wie jeder Gegnerschaden)
const gripGolem = u => (S.enemies || []).find(e => e.elk === 'bramblegolem' && !e.dead && EV(e).grip && (!u || EV(e).grip.h === u.id)) || (S.enemies || []).find(e => e.elk === 'bramblegolem');
const isEl = (e, k) => !!e && e.elk === k;
const front = () => formationLiving()[0];
const rootFx = (u, c) => { if(PREVIEW) return; try { AX.sparks(u, c, 6, {dist:40, sz:5, shape:'shard', spin:4, dur:520}); } catch(x){} };

/* ---------- Statussymbole (Platzhalter, flach, dunkle Kontur) ---------- */
const ico = b => `<svg width="16" height="18" viewBox="0 0 40 46">${b}</svg>`;
const ST = (k, body, tip, o = {}) => { SVG['el_' + k] = ico(body); STATUS[k] = Object.assign({icon:'el_' + k, tip:(...a) => String(typeof tip === 'function' ? tip(...a) : tip).replace(/ ?Unremovable\.$/, ''), locked:true}, o); };   // das Spiel haengt bei locked selbst "Unremovable" an
const ring = (c, s = '#2a1a08') => `<circle cx="20" cy="23" r="17" fill="${c}" stroke="${s}" stroke-width="3"/><circle cx="20" cy="23" r="11" fill="none" stroke="${s}" stroke-width="2.5"/><circle cx="20" cy="23" r="5" fill="none" stroke="${s}" stroke-width="2.5"/>`;
ST('growthRing', ring('#e0a040'), (n, u) => `Growth Rings ${n}: +${n} Thorns, Root Smash deals +${3 * (+n || 0)} damage. A Burn tick or a single-target hit that costs it ${elThr(u, .05)}+ HP (after Block) strips one ring (area, splash and random hits do not). Unremovable.`);
ST('bloodroot', `<path d="M8 40 Q10 22 20 14 Q18 8 22 4 M20 40 Q22 26 18 18 M32 40 Q30 24 26 16" stroke="#8a1a2a" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="22" cy="6" r="5" fill="#ff5a7a" stroke="#4a0a18" stroke-width="2"/>`,
  n => `Bloodroot: whenever the hero loses HP, the Bloodbloom Queen heals ${Math.round(bbPct() * 100)}% of it. Her plants attack only this hero. ${n} turn${n > 1 ? 's' : ''} left. Cleansable.`);
ST('entwined', `<path d="M12 4 Q30 14 12 24 Q-2 32 14 42 M28 4 Q10 14 28 24 Q42 32 26 42" stroke="#3a8a2a" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M12 4 Q30 14 12 24 Q-2 32 14 42 M28 4 Q10 14 28 24 Q42 32 26 42" stroke="#1a3a10" stroke-width="1.6" fill="none"/>`,
  () => `Entwined: if one twin falls while the other still stands, it regrows from a seed after 2 turns with ${hardOn() ? 65 : 50}% HP. Defeat both to end it. Unremovable.`, {flag:true});
ST('vineSeed', `<ellipse cx="20" cy="26" rx="13" ry="16" fill="#6a8a2a" stroke="#1a2a08" stroke-width="3"/><path d="M20 12 Q24 4 30 6 M20 12 Q14 4 8 8" stroke="#2a6a1a" stroke-width="3" fill="none"/>`, n => `Vine Seed ${n}: regrows in ${n} turn${n > 1 ? 's' : ''}. Unremovable.`);
ST('bGrip', `<path d="M8 40 L8 20 Q8 10 14 12 L14 8 Q14 2 20 4 L20 6 Q24 0 28 4 L28 8 Q34 6 34 14 L34 26 Q34 40 20 42Z" fill="#4a8a2a" stroke="#1a2a08" stroke-width="3"/><path d="M14 16 L10 12 M22 12 L22 6 M30 14 L34 10" stroke="#d8c060" stroke-width="3" stroke-linecap="round"/>`,
  n => `Bramble Grip ${n}: holds a hero. ${n} more damage breaks the grip and leaves the Bramble Golem Vulnerable. Unremovable.`);
ST('gripped', `<path d="M4 8 Q20 20 36 8 M4 24 Q20 36 36 24 M4 40 Q20 46 36 40" stroke="#4a8a2a" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M8 12 L4 8 M32 12 L36 8 M8 28 L4 24 M32 28 L36 24" stroke="#d8c060" stroke-width="3" stroke-linecap="round"/>`,
  (n, u) => `Gripped: held by the Bramble Golem. Takes ${gripDmg(gripGolem(u))} damage at the start of each enemy turn until the golem lets go. Unremovable.`, {flag:true});
ST('chalice', `<path d="M8 6 H32 Q32 24 20 26 Q8 24 8 6Z" fill="#c8a030" stroke="#5a3a08" stroke-width="3"/><path d="M12 10 H28 Q28 20 20 22 Q12 20 12 10Z" fill="#b01a2a"/><path d="M20 26 V36 M10 40 H30" stroke="#5a3a08" stroke-width="4" stroke-linecap="round"/>`,
  (n, u) => `Blood Chalice ${n}: stores the blood it drains. Drink Deep heals the Vampire Lord by ${n} (at most ${hardOn() ? 45 : 35}% of his max HP). A single hit of ${elThr(u, .05)}+ damage spills half. Unremovable.`);
ST('phylactery', `<path d="M12 12 H28 L32 24 Q32 40 20 42 Q8 40 8 24Z" fill="#2a5a3a" stroke="#0a1a10" stroke-width="3"/><path d="M20 4 Q28 12 20 20 Q12 12 20 4Z" fill="#7aff6a" stroke="#1a4a10" stroke-width="2"/>`,
  () => `Phylactery: holds the Lich King's soul. While it stands, he rises again. Breaking it lifts his curses. Unremovable.`, {flag:true});
ST('undying', `<circle cx="20" cy="22" r="15" fill="#2a4a3a" stroke="#0a1a10" stroke-width="3"/><path d="M13 26 Q20 14 27 26 M20 12 V22" stroke="#7aff6a" stroke-width="3.5" fill="none" stroke-linecap="round"/>`,
  () => `Undying: rises again with 30% HP while the Phylactery stands. Unremovable.`, {flag:true});
ST('boneWard', `<path d="M20 3 L35 9 V24 Q35 38 20 43 Q5 38 5 24 V9Z" fill="#e8e0cc" stroke="#4a4a3a" stroke-width="3"/><circle cx="14" cy="20" r="3.5" fill="#2a2a1a"/><circle cx="26" cy="20" r="3.5" fill="#2a2a1a"/><path d="M15 31 H25" stroke="#2a2a1a" stroke-width="3"/>`,
  () => `Bone Ward: while Raised Bones stand, ${hardOn() ? 50 : 40}% of every hit on the Necromancer is split evenly among all his Raised Bones instead. Poison and Burn ignore it. Unremovable.`, {flag:true});
ST('enGarde', `<path d="M6 40 L32 8 M34 40 L8 8" stroke="#b8d8ff" stroke-width="4" stroke-linecap="round"/><path d="M4 12 L12 4 M36 12 L28 4" stroke="#4a6a9a" stroke-width="4" stroke-linecap="round"/>`,
  (n, u) => `En Garde: every attack hit against the Phantom Duelist is answered with ${u && !u.hero ? sc(u, hardOn() ? 3 : 2, true) : (hardOn() ? 3 : 2)} damage to the attacker (at most once per hero each round, not from Thorns). Unremovable.`, {flag:true});
ST('exposed', `<path d="M20 4 L32 40" stroke="#b8d8ff" stroke-width="4" stroke-linecap="round"/><path d="M26 22 L16 26 L24 32" stroke="#ff6a4a" stroke-width="3.5" fill="none" stroke-linecap="round"/>`,
  () => `Exposed: takes 25% more damage. Unremovable.`, {flag:true});
ST('challenged', `<path d="M10 40 V20 Q10 12 18 12 H30 V28 Q30 40 20 42Z" fill="#d8ecff" stroke="#3a5a8a" stroke-width="3"/><path d="M14 12 V4 M20 12 V2 M26 12 V4" stroke="#3a5a8a" stroke-width="4" stroke-linecap="round"/>`,
  () => `Challenged: the Phantom Duelist's next attack targets the hero (Taunt still goes first). Unremovable.`, {flag:true});
ST('pressure', `<circle cx="20" cy="22" r="17" fill="#6a5a48" stroke="#2a2018" stroke-width="3"/><path d="M8 28 A13 13 0 0 1 32 28" stroke="#d8c8a0" stroke-width="3" fill="none"/><path d="M20 24 L28 12" stroke="#ff5a2a" stroke-width="3.5" stroke-linecap="round"/>`,
  n => `Pressure ${n}: attacks deal +${hardOn() ? 3 : 2} damage per point. At 3 the boiler blows: Full Steam, then it must vent. Ice cools it down by 1 per stack. Unremovable.`);
ST('overheated', `<path d="M8 36 Q4 26 12 22 Q10 12 20 10 Q30 12 28 22 Q36 26 32 36Z" fill="#e8e8f0" stroke="#5a5a68" stroke-width="3"/>`,
  () => `Overheated: venting steam, takes no action and is Vulnerable. Unremovable.`, {flag:true});
ST('stonePlates', `<path d="M6 8 H34 L36 36 H4Z" fill="#8a8a94" stroke="#2a2a32" stroke-width="3"/><path d="M20 8 L16 20 L24 26 L18 36" stroke="#2a2a32" stroke-width="2.5" fill="none"/>`,
  (n, u) => `Stone Plates ${n}: every hit deals ${n} less damage. A single-target hit of ${Math.max(1, Math.round(12 * ((u && u.mult) || 1)))}+ damage (before armor) cracks a plate (area, splash and random hits do not). Unremovable.`);
ST('crumbling', `<path d="M6 8 H34 L36 36 H4Z" fill="#c07a3a" stroke="#2a1a0a" stroke-width="3"/><path d="M20 8 L12 22 L26 28 L16 40" stroke="#2a1a0a" stroke-width="3" fill="none"/>`,
  () => `Crumbling: all plates are gone, takes 25% more damage. Unremovable.`, {flag:true});
ST('shieldWall', `<path d="M8 4 H32 V26 Q32 38 20 43 Q8 38 8 26Z" fill="#8a7a58" stroke="#2a2010" stroke-width="3"/><path d="M20 10 V34 M12 20 H28" stroke="#ffd860" stroke-width="3.5"/>`,
  () => `Shield Wall: while his tank stands in front of the Dwarf Thane, single-target hits deal 50% less damage to him. Area, random and damage-over-time ignore it.${hardOn() ? ' A fallen tank is replaced after 1 round.' : ''} Unremovable.`, {flag:true});
ST('lastStand', `<path d="M20 4 L26 16 L38 18 L29 27 L32 40 L20 33 L8 40 L11 27 L2 18 L14 16Z" fill="#d84a2a" stroke="#3a0a04" stroke-width="3"/>`,
  () => `Last Stand: his tank has fallen, the Dwarf Thane fights on with +2 Strength. Unremovable.`, {flag:true});
ST('stormRunes', `<path d="M8 38 L12 8 H28 L32 38Z" fill="#5a7aa8" stroke="#1a2a4a" stroke-width="3"/><path d="M22 10 L14 24 H21 L17 36 L28 20 H21Z" fill="#fff06a" stroke="#6a5a0a" stroke-width="1.5"/>`,
  (n, u) => `Storm Runes ${n}: Lightning Storm hits all heroes ${(+n || 0) + 1} time${(+n || 0) ? 's' : ''}. Every ${2 + 2 * NH()} hits the team lands on the Storm Rune-Shaman in a round ground one rune (counter under his name). Unremovable.`);
ST('tremor', `<ellipse cx="20" cy="34" rx="16" ry="6" fill="none" stroke="#d8b060" stroke-width="3.5"/><ellipse cx="20" cy="34" rx="8" ry="3" fill="none" stroke="#d8b060" stroke-width="3"/><path d="M20 4 L14 16 L22 20 L16 30" stroke="#8a5a20" stroke-width="3" fill="none"/>`,
  () => `Tremor: the Colossal Sandworm bursts out under the hero next turn. Block the whole bite to make it choke.${hardOn() ? ' The marked hero is Vulnerable.' : ''} Unremovable.`, {flag:true});
ST('choking', `<circle cx="20" cy="22" r="16" fill="#c8a050" stroke="#4a3010" stroke-width="3"/><path d="M12 18 L18 22 L12 26 M28 18 L22 22 L28 26" stroke="#4a3010" stroke-width="3" fill="none"/><path d="M12 32 Q20 28 28 32" stroke="#4a3010" stroke-width="3" fill="none"/>`,
  () => `Choking: skips its next turn and is Vulnerable. Unremovable.`, {flag:true});
ST('scarabEgg', `<ellipse cx="20" cy="25" rx="13" ry="17" fill="#f0c850" stroke="#5a3a08" stroke-width="3"/><path d="M14 16 L20 22 L16 28 L24 34" stroke="#5a3a08" stroke-width="2.5" fill="none"/>`,
  n => `Scarab Egg ${n}: hatches into a Scarab in ${n} turn${n > 1 ? 's' : ''} (a Royal Scarab with +1 Strength while the Queen lives). Unremovable.`);
ST('bristling', `<path d="M20 44 V12 M20 28 L8 20 V10 M20 24 L32 18 V8" stroke="#2a7a2a" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M6 6 L10 2 M34 4 L38 0 M2 14 L-2 12 M38 24 L42 24" stroke="#e8d890" stroke-width="2.5" stroke-linecap="round"/>`,
  () => `Bristling: every third hit against the Cactus Warlord grows 1 Thorns (max ${hardOn() ? 6 : 5}). Whirling Scimitars sheds them as extra damage. Unremovable.`, {flag:true});
ST('shimmer', `<path d="M4 30 Q10 22 16 30 T28 30 T40 30 M4 20 Q10 12 16 20 T28 20 T40 20" stroke="#f0d070" stroke-width="3.5" fill="none" stroke-linecap="round"/>`,
  () => `Shimmer: hides among Mirages. The real Djinn is Intangible while Mirages stand and looks exactly like them. Any hit makes a Mirage vanish. Unremovable.`, {flag:true});
for(const k of ['bloodroot', 'gripped', 'tremor', 'challenged']) DEBUFF_SET.add(k);
HERO_DEBUFF_KEYS.push('bloodroot');
const HERO_KEYS = ['bloodroot', 'gripped', 'tremor', 'challenged'];
const clearHero = () => { try { heroList().forEach(h => { HERO_KEYS.forEach(k => delete h.status[k]); }); } catch(x){} };

/* ---------- Debuff-Animationen und Klaenge der neuen Helden-Debuffs ---------- */
Object.assign(DBF_COL, {bloodroot:'#c8203a', gripped:'#5a8a2a', tremor:'#d8b060', challenged:'#8ad8ff'});
const FXI = (u, body, d, o = {}) => { try { AX.icon(u, `<svg viewBox="-20 -24 40 48" width="40" height="48">${body}</svg>`, [{transform:'translate(0,26px) scale(.7,.2)', opacity:0}, {transform:'translate(0,0) scale(1)', opacity:1, offset:.45}, {transform:'translate(0,-4px) scale(1.05)', opacity:0}], 640, Object.assign({delay:d, z:27}, o)); } catch(x){} };
DBF_FX.bloodroot = (u, c, d) => { FXI(u, `<path d="M-12 22 Q-14 4 -4 -6 Q-2 -14 -8 -20 M0 22 Q4 6 -2 -4 Q4 -12 2 -22 M12 22 Q14 8 8 -2 Q12 -10 10 -18" stroke="${c}" stroke-width="3.4" fill="none" stroke-linecap="round"/><circle cx="2" cy="-22" r="4" fill="#ff6a8a" stroke="#3a0a14" stroke-width="1.4"/>`, d, {at:'feet', dy:-8});
  AX.sparks(u, [c, '#ff9ab0'], 6, {dir:-Math.PI / 2, spread:1.3, dist:44, sz:5, shape:'bubble', delay:d + 300, dur:600}); };
DBF_FX.gripped = (u, c, d) => { FXI(u, `<path d="M-16 -16 Q0 -4 16 -16 M-16 0 Q0 12 16 0 M-16 16 Q0 24 16 16" stroke="${c}" stroke-width="4.4" fill="none" stroke-linecap="round"/><path d="M-12 -12 L-16 -16 M12 -12 L16 -16 M-12 4 L-16 0 M12 4 L16 0" stroke="#d8c060" stroke-width="3" stroke-linecap="round"/>`, d);
  AX.sparks(u, [c, '#c8e08a'], 7, {dist:40, sz:4, shape:'shard', spin:5, delay:d + 280, dur:480}); };
DBF_FX.tremor = (u, c, d) => { AX.ring(u, c, 80, {at:'feet', flat:true, delay:d, dur:520}); AX.ring(u, c, 56, {at:'feet', flat:true, delay:d + 180, dur:520});
  AX.sparks(u, [c, '#8a5a20'], 8, {at:'feet', dir:-Math.PI / 2, spread:2, dist:34, sz:4, shape:'shard', grav:40, delay:d + 120, dur:520}); };
DBF_FX.challenged = (u, c, d) => { FXI(u, `<path d="M-10 18 V-2 Q-10 -10 -2 -10 H10 V8 Q10 18 0 20Z" fill="#e8f4ff" stroke="#3a5a8a" stroke-width="2.4"/><path d="M-6 -10 V-18 M0 -10 V-20 M6 -10 V-18" stroke="#3a5a8a" stroke-width="3.6" stroke-linecap="round"/>`, d, {dy:-18});
  AX.flash(u, c, {delay:d + 200, b:1.4}); AX.sparks(u, [c, '#fff'], 7, {dist:46, sz:4, shape:'glint', delay:d + 240, dur:480}); };
{ const _sfx = AUDIO.sfx; const M = {bloodroot:'poison', gripped:'binding', tremor:'brittle', challenged:'hunted'};
  AUDIO.sfx = function(n, o){ if(n === 'dbf' && o && M[o.k]) o = {...o, k:M[o.k]}; return _sfx.call(this, n, o); }; }

/* Figuren Phylactery, Scarab Egg: ev2/c30/eart (enemyart.js) */

/* ---------- Hilfsfunktionen ---------- */
const sortFront = L => L; // S.enemies ist schon vorne -> hinten
const unitEl = (g, after) => { const el = buildUnit(g, false); el.classList.add('summoned'); if(after && after.el) after.el.after(el); else { const side = document.querySelector('#enemySide'); if(side) side.appendChild(el); } return el; };
const addUnit = (g, afterUnit, idx) => { const i = afterUnit ? S.enemies.indexOf(afterUnit) + 1 : (idx == null ? S.enemies.length : idx); S.enemies.splice(i, 0, g); if(!PREVIEW){ unitEl(g, afterUnit); } rollIntent(g); g.intentDone = true; updateUnit(g); };
const hasWall = e => S.enemies.some(o => !o.dead && o.summoner === e.id && o.minion && o.ecls === 'tank' && S.enemies.indexOf(o) < S.enemies.indexOf(e));
const thSummons = e => S.enemies.filter(o => !o.dead && o.summoner === e.id && o.minion && o.ecls === 'tank');
const heroTotalHp = h => h.hp;

/* ---------- Zustand und Spiegelung ---------- */
const mirror = (e, k, v, keepZero) => { if(v > 0) e.passive[k] = v; else if(keepZero) e.passive[k] = '0'; else delete e.passive[k]; };
const pressureOf = e => { const it = e.intent; if(!it || it.elx === 'vent' && false) return 0; const idx = ((e.turn || 1) - 1) % 5; return idx <= 3 ? Math.max(0, Math.min(3, idx - (e.status.ice || 0) - ((e.elv && e.elv.ventCut) | 0))) : 0; };
const SYNC = {
  thornwood: e => { const r = EV(e).ring || 0; mirror(e, 'growthRing', r, true); tfSyncTw(e, 3 + r); },
  vampirelord: e => mirror(e, 'chalice', EV(e).chal || 0, true),
  granitetitan: e => { const p = EV(e).plates || 0; if(p > 0){ e.passive.stonePlates = p; delete e.passive.crumbling; } else { delete e.passive.stonePlates; e.passive.crumbling = 1; } },
  juggernaut: e => { if(!e.dead){ mirror(e, 'pressure', pressureOf(e), true); if(e.intent && e.intent.elx === 'vent' && !e.intentDone) e.passive.overheated = 1; else delete e.passive.overheated; } },
  runeshaman: e => { mirror(e, 'stormRunes', EV(e).runes || 0, true); const it = e.intent; if(it && it.elx === 'storm' && !e.intentDone) it.hits = (EV(e).runes || 0) + 1; },
  bramblegolem: e => { const g = EV(e).grip; if(g) e.passive.bGrip = Math.max(1, g.left); else delete e.passive.bGrip; },
  miragedjinn: e => { if(e.dead || e.mirage) return; if(S.enemies.some(o => o.mirage && !o.dead)) e.status.intangible = 1; else delete e.status.intangible; },
  phantomduel: e => { if(e.dead) return; const i = !!(e.status && e.status.intangible); delete e.status.enGarde; delete e.status.exposed; if(i) e.status.enGarde = 1; else e.status.exposed = 1; },
};
const sync = e => { const f = e && e.elk && SYNC[e.elk]; if(f) try { f(e); } catch(x){} };

/* ---------- Elite-Daten: neue Zugfolgen, Passive, Beschreibungen ---------- */
const P = (k, p) => { Object.assign(BIOME_ELITES[k], p); Object.assign(BE[k], p); if(p.passive){ BIOME_ELITES[k].passive = p.passive; BE[k].passive = p.passive; } };
const PP = (k, i, p) => { Object.assign(BIOME_ELITES[k].parts[i], p); Object.assign(BE[k].parts[i], p); };
const ev0 = e => e.elv || {};

P('thornwood', {elk:'thornwood', passive:{thorns:3, growthRing:1}, desc:'An ancient tree that grows a Growth Ring after every Barkskin. Each ring adds Thorns and Root Smash damage. Burn and one big single-target hit strip rings.',
  ai:e => [{atk:'front', dmg:14, elx:'smash', name:'Root Smash'}, {atk:'aoe', dmg:5, name:'Thorn Barrage'}, {block:18, elx:'bark', name:'Barkskin'}][(e.turn - 1) % 3]});
P('bloodbloom', {elk:'bloodbloom', desc:'Roots the healthiest hero and drinks their blood: she heals from HP the rooted hero loses. Her plants always attack the rooted hero.',
  ai:e => { const t = (e.turn - 1) % 4, sp = alive().filter(m => m.minion).length;
    if(t === 0) return {block:8, elx:'root', name:'Bloodroot'};
    if(t === 1) return {atk:'normal', dmg:14, elx:'harvest', name:'Blood Harvest'};
    if(t === 2) return sp < 2 && alive().length < 5 ? {summon:'sprout', block:8, name:'Royal Seedling'} : {atk:'splash', dmg:7, poison:2, name:'Pollen Burst'};
    return {atk:'splash', dmg:7, poison:2, name:'Pollen Burst'}; }});
PP('briarblades', 0, {elk:'briarblade', passive:{entwined:1}});
PP('briarblades', 1, {elk:'thornblade', passive:{entwined:1}});
BIOME_ELITES.briarblades.desc = BE.briarblades.desc = 'Two vine duelists joined by a vine. Whoever falls first regrows from a seed unless both are killed in time.';
P('bramblegolem', {elk:'bramblegolem', passive:{}, hp:112, desc:'A walking thicket that grips the front hero. Deal enough damage to the golem to break the grip.',
  ai:e => { const t = (e.turn - 1) % 3; if(t === 0) return {atk:'front', dmg:12, taunt:1, elx:'hug', name:'Thorn Hug'}; if(t === 1) return {atk:'splash', dmg:10, name:'Bramble Burst'};
    return ev0(e).grip ? {atk:'normal', dmg:20, elx:'crush', name:'Crush'} : {healSelf:12, block:8, cleanse:1, name:'Regrowth'}; }});
P('vampirelord', {elk:'vampirelord', passive:{}, hp:90, desc:'Stores the blood it drains in a Blood Chalice and drinks it every fourth turn. A big hit spills the chalice.',
  ai:e => { const t = (e.turn - 1) % 4; if(t === 0) return {atk:'normal', dmg:14, name:'Drain Bite'}; if(t === 1) return {atk:'aoe', dmg:5, hits:3, name:'Blood Feast'};
    if(t === 2) return {summon:'nightbat', block:10, name:'Bat Swarm'}; return {atk:'normal', dmg:12, elx:'drink', name:'Drink Deep'}; }});
P('lichking', {elk:'lichking', passive:{undying:1}, hp:80, desc:'His soul hides in a Phylactery. While it stands he rises again. Break it to lift his curses.',
  ai:e => ev0(e).hollow ? {name:'Rising from death', elx:'rise'} : [{hex:2, block:9, name:'Curse of Ages'}, {atk:'splash', dmg:11, name:'Soul Burst'}, {atk:'aoe', dmg:7, weak:1, name:'Frost Nova'}][(e.turn - 1) % 3]});
P('necromancer', {elk:'necromancer', passive:{summoner:1, boneWard:1}, hp:64, desc:'Raises Bones that ward him: 40% of every hit is split among all the Bones instead. Raised Bones flee when he falls.',
  ai:e => { const m = alive().filter(o => o.key === 'bones').length, need = NH() >= 3 ? 3 : 2;
    if(m < need && alive().length < 5 && e.turn % 2 === 1) return {summon:'bones', block:8, name:'Raise Dead'};
    return e.turn % 2 ? {healAllies:6, atk:'normal', dmg:7, name:'Dark Mending'} : {atk:'splash', dmg:7, weak:1, name:'Soul Drain'}; }});
P('phantomduel', {elk:'phantomduel', hp:90, desc:'Phases in and out. Phantom rounds answer every hit with a counter, solid rounds expose him and he challenges his best attacker.'});
P('juggernaut', {elk:'juggernaut', passive:{}, hp:125, desc:'A brass war engine on legs. Boiler pressure builds each turn until Full Steam, then it must vent. Ice cools the boiler.',
  ai:e => { const t = (e.turn - 1) % 5; return [{block:14, atk:'normal', dmg:7, name:'Grind'}, {atk:'pierce', dmg:8, brittle:1, elx:'pw', name:'Piston Punch'}, {atk:'front', dmg:14, elx:'pw', name:'Steamroll'},
    {atk:'pierce', dmg:12, elx:'fs', name:'Full Steam!'}, {elx:'vent', name:'Venting'}][t]; }});
P('granitetitan', {elk:'granitetitan', passive:{stonePlates:3}, desc:'Plated in Stone Plates that shrug off damage. Crack them with big single-target hits.',
  ai:e => [{atk:'aoe', dmg:7, name:'Earthquake'}, {atk:'front', dmg:16, elx:'fist', name:'Titan Fist'}, {block:16, elx:'skin', name:'Stone Skin'}][(e.turn - 1) % 3]});
P('dwarfthane', {elk:'dwarfthane', passive:{shieldWall:1}, hp:74, desc:'Commands from behind a tank he calls to stand in front of him. Single hits against him are halved while it stands.',
  ai:e => { const tk = alive().filter(o => o.summoner === e.id && o.minion && o.ecls === 'tank').length, ev = e.elv || {};
    if(!tk && !(ev.cd > 0) && alive().length < 5) return {summon:(ev.hornN || 0) % 2 ? 'dwshield' : 'pebble', rallyStr:1, elx:'horn', name:'War Horn'};
    return e.turn % 2 ? {atk:'front', dmg:15, name:'Hammerfall'} : {atk:'pierce', dmg:11, blockAllies:6, name:'Shield Throw'}; }});
P('runeshaman', {elk:'runeshaman', passive:{}, desc:'Charges Storm Runes. Lightning Storm strikes once per rune plus one. Many small hits ground the runes.',
  ai:e => e.turn % 3 === 0 ? {atk:'aoe', dmg:7, hits:(e.elv && e.elv.runes || 0) + 1, elx:'storm', name:'Lightning Storm!'} : e.turn % 3 === 1 ? {block:10, strength:1, atk:'normal', dmg:6, elx:'gather', name:'Gather Storm (1/2)'} : {atk:'pierce', dmg:8, brittle:1, blockAllies:4, elx:'static', name:'Static Charge (2/2)'}});
P('colossalworm', {elk:'colossalworm', passive:{}, desc:'Marks a hero with Tremor while burrowed, then bursts out under them. A fully blocked bite makes it choke.',
  ai:e => { if(e.status && e.status.choking) return {name:'Choking', elx:'choke'}; return [{burrow:1, block:10, elx:'burrow', name:'Burrow'}, {atk:'normal', dmg:16, leech:1, elx:'devour', name:'Emerge & Devour'}, {atk:'aoe', dmg:9, name:'Sand Quake'}][(e.turn - 1) % 3]; }});
P('scarabqueen', {elk:'scarabqueen', desc:'Lays Scarab Eggs that hatch into scarabs. Smash the eggs before they hatch.',
  ai:e => { const t = e.turn % 3; if(t === 1) return alive().length < 5 ? {block:10, elx:'eggs', name:'Lay Eggs'} : {atk:'splash', dmg:7, poison:5, name:'Acid Spray'};
    return t === 2 ? {atk:'splash', dmg:7, poison:5, name:'Acid Spray'} : {block:14, rallyStr:1, atk:'normal', dmg:8, name:'Royal Mandible'}; }});
P('cactuswarlord', {elk:'cactuswarlord', passive:{thorns:2, bristling:1}, desc:'Every hit against him grows Thorns. Whirling Scimitars shed them as damage to all heroes.',
  ai:e => [{atk:'aoe', dmg:4, elx:'shed', name:'Whirling Scimitars'}, {atk:'pierce', dmg:10, name:'Spine Lance'}, {atk:'front', dmg:6, hits:2, name:'Desert Fury'}][(e.turn - 1) % 3]});
P('miragedjinn', {elk:'miragedjinn', passive:{shimmer:1}, hp:78, desc:'Hides among Mirages and is Intangible while they stand. Find the real one: any hit pops a Mirage.',
  ai:e => { const t = (e.turn - 1) % 3, m = alive().some(o => o.mirage);
    if(t === 0) return {atk:'splash', dmg:10, weak:1, brittle:1, block:6, elx:'shimmer', name:'Sandstorm Curse'};
    if(t === 1) return m ? {atk:'back', dmg:18, name:'Mirage Strike'} : {atk:'splash', dmg:10, weak:1, brittle:1, block:6, name:'Sandstorm Curse'};
    return {atk:'aoe', dmg:6, hits:2, name:'Sand Blast'}; }});
MINIONS.dwshield = Object.assign({}, BT.dwarfshieldwall, {name:'Dwarf Shield-Bearer', hp:[12, 15], minion:true, ecls:'tank', ai:moveAI,
  moves:[{name:'Shield Wall', w:2, block:7, bulwark:20}, {name:'Over Here!', w:2, taunt:1, block:5, if:'noTaunt'}, {name:'Shield Bash', w:1, atk:'front', dmg:5}]});
const MIRAGE_T = {key:'b_miragedjinn', name:'Mirage Djinn', hp:112, passive:{shimmer:1}, flyer:true, elk:'miragedjinn', desc:BE.miragedjinn.desc, ai:e => ({name:'Sandstorm Curse'})};
const PHYL_T = {key:'b_phylactery', name:'Phylactery', hp:20, passive:{armor:2, phylactery:1}, elk:'phylactery', desc:"Holds the Lich King's soul. Armored. Break it to lift his curses.", ai:e => ({name:'Holding the soul'})};
const EGG_T = {key:'b_scarabegg', name:'Scarab Egg', hp:6, passive:{scarabEgg:2}, elk:'egg', minion:true, desc:'Hatches into a Scarab in 2 turns. Break it first.', ai:e => ({name:'Incubating'})};
window.elPhylAI = PHYL_T.ai; window.elMirageAI = MIRAGE_T.ai; window.elEggAI = EGG_T.ai;   // Koop-Wiedereinstieg/Resync: nur registrierte Funktionen ueberleben den Schnappschuss (sonst e.ai null), wie citCdAI
{ const R = {mult:1}; }

/* ---------- Erzeugung ---------- */
{ const _me = makeEnemy;
  makeEnemy = function(t, mult, extra){
    const e = _me.apply(this, arguments);
    if(t && t.elk){ e.elk = t.elk; e.elv = {};
      if(t.elk === 'thornwood') e.elv.ring = hardOn() ? 2 : 1;      // Hard: startet mit 2 Rings
      if(t.elk === 'granitetitan') e.elv.plates = hardOn() ? 4 : 3;      // Hard: 4 Platten (Bruchschwelle gleich)
      if(t.elk === 'cactuswarlord') e.passive.thorns = hardOn() ? 3 : 2;      // Hard: Grundwert 3
      if(t.elk === 'egg') e.elv.hatch = 2;
      if(t.elk === 'phylactery' || t.elk === 'egg') e.elite = false;
      sync(e); }
    return e; }; }
{ const _sb = spawnBiome;
  spawnBiome = function(kind){
    const r = _sb.apply(this, arguments);
    try {
      if(kind !== 'elite' && kind !== 'double') return r;
      const L = r.list, mult = L[0] ? L[0].mult : 1;
      const cap = () => { while(L.length > 5){ const i = L.findIndex(x => x.elk !== 'lichking' && x.elk !== 'miragedjinn' && !x.elite); if(i < 0) break; L.splice(i, 1); } };
      for(const e of L.slice()){
        if(e.elk === 'lichking' && !L.some(x => x.elk === 'phylactery')){ const p = makeEnemy(PHYL_T, e.mult, {elite:false}); p.summoner = e.id; if(hardOn()) p.passive.armor = 3; L.splice(L.indexOf(e) + 1, 0, p); cap(); }
        if(e.elk === 'miragedjinn' && !e.mirage && !L.some(x => x.mirage)){
          const n = Math.min(1 + Math.floor(NH() / 2) + (hardOn() ? 1 : 0), Math.max(0, 5 - L.length));
          for(let k = 0; k < n; k++){ const m = makeEnemy(MIRAGE_T, e.mult, {elite:true}); m.mirage = true; m.hp = m.maxHp = e.hp; L.push(m); }
          const grp = L.filter(x => x.elk === 'miragedjinn'), idx = grp.map(x => L.indexOf(x)), sh = shuffle(grp.slice());
          idx.forEach((i, j) => { L[i] = sh[j]; }); } }
    } catch(x){ console.error('elites2 spawn', x); }
    return r; }; }

/* ---------- Kontext: Karte (Einzel / Flaeche / Zufall) ---------- */
{ const _pc = playCardInner;
  playCardInner = async function(h, i, target){
    let cx = null; try { const c = h.hand[i], s = stats(c); cx = {aoe:!!s.aoe, rnd:!!(s.random || h.spec === 'drunkmaster')}; } catch(x){}
    const pv = S._elCtx; S._elCtx = cx;
    try { return await _pc.apply(this, arguments); } finally { S._elCtx = pv; } }; }

/* ---------- Schaden auf Gegner / Helden ---------- */
const bbPct = () => hardOn() ? (NH() === 1 ? .45 : .65) : (NH() === 1 ? .35 : .5);   // Bloodroot-Heilanteil (Hard +15 Punkte)
const rootHeal = (lost) => { const q = S.enemies.find(o => o.elk === 'bloodbloom' && !o.dead); if(q && lost > 0) heal(q, Math.max(1, Math.round(lost * bbPct()))); };
const lordOf = a => !a || a.hero ? null : a.elk === 'vampirelord' ? a : (a.minion && a.summoner ? S.enemies.find(o => o.id === a.summoner && o.elk === 'vampirelord' && !o.dead) : null);
const chalAdd = (l, v) => { const e = EV(l); e.chal = Math.min(Math.round(l.maxHp * (hardOn() ? .45 : .35)), (e.chal || 0) + v); sync(l); };
const gripProgress = (t, lost) => { const g = t.elk === 'bramblegolem' && EV(t).grip; if(!g || lost <= 0) return; g.left -= lost; if(g.left <= 0) gripRelease(t, true); else { sync(t); if(!PREVIEW) updateUnit(t); } };
window.gripIncFor = (e, h) => { const g = e && e.elk === 'bramblegolem' && !e.dead && EV(e).grip; return g && h && g.h === h.id && !h.dead ? gripDmg(e) : 0; };   // 08.12.: fuer die Schadensvorschau (gripinc.js)
const gripRelease = (t, vuln) => { const g = EV(t).grip; if(!g) return; const h = S.heroes[g.h]; if(h) delete h.status.gripped; EV(t).grip = null; delete t.passive.bGrip; if(vuln && !t.dead) applyStatus(t, 'vulnerable', 1); if(h && !PREVIEW) updateUnit(h); updateUnit(t); };
const ringStrip = (t, why) => { const e = EV(t); if(!(e.ring > 0)) return; e.ring--; sync(t); if(!PREVIEW){ try { AX.sparks(t, ['#c8883a', '#8a5a20', '#e8c070'], 8, {dist:44, sz:5, shape:'shard', spin:5, grav:30, dur:520}); } catch(x){} updateUnit(t); } };
const phCounter = (t, h) => { const e = EV(t), key = h.id + ':' + S.round; e.cnt = e.cnt || {}; if((e.cnt[key] || 0) >= 1 || h.dead) return; e.cnt[key] = (e.cnt[key] || 0) + 1;
  const pa = S.actor; S.actor = t; try { dealDamage(h, sc(t, hardOn() ? 3 : 2, true)); } finally { S.actor = pa; } };

{ const _dd = dealDamage;
  dealDamage = function(t, amount){
    if(!t || t.dead) return _dd.apply(this, arguments);
    const A = S.actor;
    if(t.hero){                                                   // Held getroffen
      const hp0 = t.hp, lord = lordOf(A);
      const pc = S._elChal; if(lord) S._elChal = lord;
      let r; try { r = _dd.apply(this, arguments); } finally { S._elChal = pc; }
      const lost = hp0 - t.hp;
      if(lost > 0){
        if(t.status && t.status.bloodroot) rootHeal(lost);
        if(lord && !S.dotTick) chalAdd(lord, r || lost);
        if(A && A.elk === 'colossalworm') EV(A).lost = (EV(A).lost || 0) + lost;
      }
      return r; }
    if(!t.elk && !t.mirage) return _dd.apply(this, arguments);
    const byHero = !!(A && A.hero) && !S.dotTick, cx = S._elCtx, single = !!(byHero && cx && !cx.aoe && !cx.rnd), ev = EV(t);
    let amt = amount;
    if(t.mirage){ if(!PREVIEW) floatText(t, 'Illusion!', 'status-f'); t.hp = 0; t.block = 0; return 0; }
    if(t.elk === 'miragedjinn') SYNC.miragedjinn(t);
    if(ev.hollow){ if(!PREVIEW) floatText(t, 'Hollow', 'blk'); return 0; }
    let boneHit = 0, bone = null;
    switch(t.elk){
      case 'phantomduel': if(!(t.status && t.status.intangible)) amt = Math.round(amt * 1.25); break;
      case 'granitetitan': if(ev.plates > 0) amt = Math.max(0, amt - ev.plates); else amt = Math.round(amt * 1.25); break;
      case 'dwarfthane': if(single && hasWall(t) && amt > 0) amt = Math.max(1, Math.round(amt / 2)); break;
      case 'necromancer': { bone = !S.dotTick && alive().find(o => o.key === 'bones' && !o.dead); if(bone && amt > 1){ boneHit = Math.floor(amt * (hardOn() ? .5 : .4)); amt -= boneHit; } break; }
    }
    const args = [...arguments]; args[1] = amt;
    const hp0 = t.hp;
    const r = _dd.apply(this, args);
    const lost = hp0 - t.hp;
    try {
      if(byHero){
        switch(t.elk){
          case 'thornwood': if(single && lost >= elThr(t, .05) && ev.cut !== (A.id + ':' + S.round)){ ev.cut = A.id + ':' + S.round; ringStrip(t, 'cut'); } break;
          case 'vampirelord': if(amount >= elThr(t, .05) && single){ ev.chal = Math.floor((ev.chal || 0) / 2); sync(t); if(!PREVIEW){ try { AX.sparks(t, ['#c01a2a', '#ff6a7a'], 9, {dist:50, sz:5, shape:'drop', grav:50, dur:560}); } catch(x){} updateUnit(t); } } break;
          case 'granitetitan': if(single && ev.plates > 0 && amount >= Math.max(1, Math.round(12 * t.mult))){ ev.plates--; sync(t); if(!PREVIEW){ try { AX.sparks(t, ['#8a8a94', '#5a5a64', '#e0a050'], 9, {dist:52, sz:6, shape:'shard', spin:5, grav:44, dur:560}); } catch(x){} updateUnit(t); } } break;
          case 'phantomduel': ev.dmgBy = ev.dmgBy || {}; { const k = S.round + ':' + A.id; ev.dmgBy[k] = (ev.dmgBy[k] || 0) + Math.max(lost, 0); }
            if(t.status && t.status.intangible && !S._thornDmg && !C3_ACTING.has(t)) phCounter(t, A); break;   // 06.12.: nur echte Helden-Treffer, kein Rueckschlag (Thorns/Ruestung) waehrend seines eigenen Angriffs
          case 'runeshaman': { const Y = 2 + 2 * NH(); if(ev.hr !== S.round){ ev.hr = S.round; ev.hits = 0; } ev.hits++; if(ev.hits % Y === 0 && ev.runes > 0){ ev.runes--; sync(t); if(!PREVIEW){ try { AX.sparks(t, ['#7ad8ff', '#fff06a'], 8, {dist:44, sz:4, shape:'glint', dur:480}); } catch(x){} updateUnit(t); } } break; }
          case 'cactuswarlord': ev.hc = (ev.hc || 0) + 1; if(ev.hc % 3 === 0){ tfSetTh(t, Math.min(hardOn() ? 6 : 5, (tfTh(t) || (t.tfMat ? 0 : (hardOn() ? 3 : 2))) + 1)); if(!PREVIEW) updateUnit(t); } break;
        }
      }
      if(lost > 0) gripProgress(t, lost);
      if(boneHit && bone){ const BL = alive().filter(o => o.key === 'bones' && !o.dead), k = BL.length || 1, base = Math.floor(boneHit / k), rem = boneHit - base * k;   // gleichmaessig auf alle Raised Bones, Rest der Reihe nach
        BL.forEach((bn, i) => { const share = base + (i < rem ? 1 : 0); if(share <= 0) return; dealDamage(bn, share); if(!PREVIEW){ try { AX.sparks(bn, ['#e8e0cc', '#7aff9a'], 7, {dist:40, sz:4, shape:'shard', dur:480}); } catch(x){} } if(bn.hp <= 0 && !bn.dead) killEnemy(bn); }); }
    } catch(x){ console.error('elites2 dd', x); }
    return r; }; }

{ const _lh = loseHP;
  loseHP = function(t, amount, cls){
    if(!t || t.dead) return _lh.apply(this, arguments);
    const args = [...arguments];
    if(!t.hero){
      if(t.mirage){ t.hp = 0; if(!PREVIEW) floatText(t, 'Illusion!', 'status-f'); return; }
      if(EV(t).hollow) return;
      if(t.elk === 'miragedjinn') SYNC.miragedjinn(t);
      if(t.elk === 'phantomduel' && !(t.status && t.status.intangible)) args[1] = Math.round(amount * 1.25);
      if(t.elk === 'thornwood' && cls === 'burn-f'){ const e = EV(t); if(e.kind !== S.round){ e.kind = S.round; ringStrip(t, 'burn'); } }
    }
    const hp0 = t.hp;
    const r = _lh.apply(this, args);
    const lost = hp0 - t.hp;
    if(lost > 0){
      if(t.hero && t.status && t.status.bloodroot) rootHeal(lost);
      if(!t.hero) gripProgress(t, lost);
    }
    return r; }; }

{ const _heal = heal;
  heal = function(t, amount){
    const l = S._elChal;
    if(l && t === l && amount > 0){ chalAdd(l, amount); return; }          // Blood Moon: Heilung fliesst in den Kelch
    return _heal.apply(this, arguments); }; }

/* ---------- Ziele: Tremor, Challenge, Pflanzen ---------- */
{ const _at = atkTargets;
  atkTargets = function(e, it){
    let r = _at.apply(this, arguments);
    try {
      const type = atkOf(it) || 'normal', L = formationLiving(), taunted = !!(dmTauntedBy(e) || tauntHero());
      if(e.elk === 'colossalworm' && it.elx === 'devour' && !taunted){ const h = S.heroes[EV(e).tremor]; if(h && !h.dead && L.includes(h)) r = [[h, 1]]; }
      /* 18.12.: Full Steam ist ein normaler Piercing Attack (vorderster Held voll, der dahinter halb), wie Symbol, Tooltip und Gegnerliste sagen – vorher trafen beide voll */
      else if(e.elk === 'phantomduel' && !(e.status && e.status.intangible) && (type === 'back' || type === 'normal') && !taunted && !(typeof c3DuelTaunter === 'function' && c3DuelTaunter(e))){ const h = challengeTarget(e); if(h) r = [[h, 1]]; }
      else if(e.minion && e.key === 'b_sprout' && e.summoner && type !== 'aoe'){ const q = S.enemies.find(o => o.id === e.summoner && o.elk === 'bloodbloom'), h = L.find(u => u.status && u.status.bloodroot);
        if(q && h) r = [[h, 1]]; }
    } catch(x){}
    return r; }; }
const challengeTarget = e => { const ev = EV(e), by = ev.dmgBy || {}; let best = null, bv = 0; for(const h of formationLiving()){ const v = by[S.round + ':' + h.id] || 0; if(v > bv){ bv = v; best = h; } } return best; };
/* 13.12.: Absichts-Tooltip nennt die Challenge, wenn sie das Ziel bestimmt (sonst wirkt "Back Attack" auf den Herausgeforderten wie ein Fehler). Rein lesend, keine Zustandsaenderung. */
{ const _ihC = intentHTML;
  intentHTML = function(e){
    const r = _ihC.apply(this, arguments);
    try { const it = e && e.intent; if(!it || e.elk !== 'phantomduel' || !it.dmg || e.frozen || e.mindStun || (e.status && e.status.intangible)) return r;
      const type = atkOf(it) || 'normal', L = formationLiving(); if(type !== 'back' && type !== 'normal') return r;
      if((typeof c3DuelTaunter === 'function' && c3DuelTaunter(e)) || dmTauntedBy(e) || (L[0] && L[0].status.taunt)) return r;
      const h = challengeTarget(e); if(!h) return r;
      const nm = typeof heroLabel === 'function' ? heroLabel(h.id) : h.name, txt = `Challenge: strikes <b>${nm}</b>, the hero who dealt him the most damage this round`;
      /* 20.12.: Wenn die Challenge das Ziel bestimmt, zeigt die Absicht ein normales Angriffssymbol statt Back Attack (sonst denkt man, er trifft den hinteren Helden) */
      if(type === 'back'){ const B = ATK_TYPES.back, N = ATK_TYPES.normal;
        r.html = r.html.replace('at-back', 'at-normal').replace(ATK_SVG.back(.95), ATK_SVG.normal(.95));
        r.tipHtml = r.tipHtml.replace(ATK_SVG.back(.5), ATK_SVG.normal(.5)).replace(`<b>${B.name}</b> – ${B.desc}`, `<b>${N.name}</b> – hits the challenged hero`);
        r.tip = r.tip.replace(`${B.name} – ${B.desc}`, `${N.name} – hits the challenged hero`); }
      r.tip += (r.tip.endsWith(': ') ? '' : ', ') + txt.replace(/<[^>]+>/g, '');
      r.tipHtml += `<div class="tl"><span class="ti">${SVG.el_challenged || ''}</span><span>${txt}</span></div>`;
    } catch(x){}
    return r; }; }

/* ---------- Dynamischer Schaden (live in der Absicht) ---------- */
{ const _am = c3AtkMod;
  c3AtkMod = function(e, v){
    v = _am.apply(this, arguments);
    try {
      if(!e || e.hero || !e.elk) return v;
      const it = e.intent; if(!it) return v;
      if(e.elk === 'thornwood' && it.elx === 'smash') v += sc(e, 3 * (EV(e).ring || 0), true);
      else if(e.elk === 'granitetitan' && it.elx === 'fist') v += sc(e, 2 * (EV(e).plates || 0), true);
      else if(e.elk === 'juggernaut' && (it.elx === 'pw' || it.elx === 'fs' || !it.elx && it.name === 'Grind')) v += sc(e, (hardOn() ? 3 : 2) * pressureOf(e), atkOf(it) !== 'aoe');
      else if(e.elk === 'cactuswarlord' && it.elx === 'shed') v += sc(e, Math.max(0, (e.tfMat ? tfTh(e) : (e.passive.thorns || 2)) - (hardOn() ? 3 : 2)), false);
    } catch(x){}
    return v; }; }

/* ---------- Absicht: zusaetzliche Zeilen ---------- */
const ICN = k => SVG['el_' + k] || '';
const LINES = (e, it) => {
  const L = []; const add = (icon, text, part) => L.push({icon, text, part});
  switch(it.elx){
    case 'harvest': add(ICN('bloodroot'), 'Blood Harvest: a strong single hit on the rooted hero (otherwise a random hero)', ''); break;
    case 'bark': add(ICN('growthRing'), 'Grows a Growth Ring (max 3): +1 Thorns', `<span class="ip buf">${ICN('growthRing')}</span>`); break;
    case 'root': add(ICN('bloodroot'), 'Roots the hero with the most HP: Bloodroot (she heals from the HP they lose)', `<span class="ip deb">${ICN('bloodroot')}</span>`); break;
    case 'hug': add(ICN('gripped'), 'Grips its target: Gripped, until the golem takes enough damage', `<span class="ip deb">${ICN('gripped')}</span>`); break;
    case 'drink': add(ICN('chalice'), `Drinks the Blood Chalice: heals <b>${(e.passive.chalice | 0) || 0}</b>`, `<span class="ip buf">${ICN('chalice')}${(e.passive.chalice | 0) || 0}</span>`); break;
    case 'rise': add(ICN('undying'), 'Rises again with 30% HP', `<span class="ip buf">${ICN('undying')}</span>`); break;
    case 'skin': add(ICN('stonePlates'), 'Grows a Stone Plate (max 3)', `<span class="ip buf">${ICN('stonePlates')}</span>`); break;
    case 'horn': add(ICN('shieldWall'), 'Calls a tank to stand right in front of him: the Shield Wall holds while it stands', ''); break;
    case 'gather': add(ICN('stormRunes'), 'Gains 2 Storm Runes', `<span class="ip buf">${ICN('stormRunes')}2</span>`); break;
    case 'static': add(ICN('stormRunes'), 'Gains 2 Storm Runes', `<span class="ip buf">${ICN('stormRunes')}2</span>`); break;
    case 'storm': add(ICN('stormRunes'), 'Lightning Storm: one hit per Storm Rune plus one, then the runes are used up', ''); break;
    case 'burrow': add(ICN('tremor'), 'Marks a hero with Tremor: it bursts out under them next turn', `<span class="ip deb">${ICN('tremor')}</span>`); break;
    case 'devour': add(ICN('tremor'), 'If the bite is fully blocked, it chokes (loses its next turn, Vulnerable)', ''); break;
    case 'choke': add(ICN('choking'), 'Choking: does nothing this turn', `<span class="ip frz">${ICN('choking')}</span>`); break;
    case 'eggs': add(ICN('scarabEgg'), `Lays ${hardOn() ? 3 : 2} Scarab Eggs that hatch in 2 turns`, `<span class="ip sum">${ICN('scarabEgg')}</span>`); break;
    case 'shed': add(ICN('bristling'), `Sheds its Thorns above ${hardOn() ? 3 : 2} as extra damage, then drops to Thorns ${hardOn() ? 3 : 2}`, ''); break;
    case 'shimmer': add(ICN('shimmer'), 'Shimmer: conjures Mirages and swaps places', `<span class="ip buf">${ICN('shimmer')}</span>`); break;
    case 'vent': add(ICN('overheated'), 'Venting: no attack, Vulnerable, pressure drops to 0', `<span class="ip frz">${ICN('overheated')}</span>`); break;
  }
  return L; };
{ const _ih = intentHTML;
  intentHTML = function(e){
    const r = _ih.apply(this, arguments);
    try { const it = e.intent; if(!it || !it.elx || e.frozen || e.mindStun) return r;
      const L = LINES(e, it); if(!L.length) return r;
      r.html += L.map(l => l.part || '').join('');
      r.tip += (r.tip.endsWith(': ') ? '' : ', ') + L.map(l => l.text.replace(/<[^>]+>/g, '')).join(', ');
      r.tipHtml += L.map(l => `<div class="tl"><span class="ti">${l.icon}</span><span>${l.text}</span></div>`).join('');
    } catch(x){}
    return r; }; }

/* ---------- Anzeige synchron halten ---------- */
{ const _uu = updateUnit;
  let guard = false;
  updateUnit = function(u){
    if(PREVIEW) return _uu.apply(this, arguments);
    try { if(u && !u.hero && u.elk){ sync(u);
        if(u.elk === 'miragedjinn' && !guard){ const real = S.enemies.find(o => o.elk === 'miragedjinn' && !o.mirage && !o.dead);
          if(u.mirage && real && !u.dead){ u.hp = real.hp;   /* zerplatzte Trugbilder bleiben unveraendert: Anzeige darf den Spielstand nicht aendern (sonst schlaegt die Uebernahme beim Wiedereinstieg fehl) */
            u.maxHp = real.maxHp; u.block = real.block; u.status = {...real.status}; u.passive = {...real.passive}; }
          if(u.el){ u.el.classList.toggle('mj-mirage', !!u.mirage); u.el.classList.toggle('mj-real', !u.mirage); } } } } catch(x){}
    const r = _uu.apply(this, arguments);
    try { if(u && u.elk === 'miragedjinn' && !u.mirage && !guard){ guard = true; try { S.enemies.filter(o => o.mirage && !o.dead).forEach(m => updateUnit(m)); } finally { guard = false; } } } catch(x){}
    return r; }; }

/* ---------- Absicht wuerfeln: Vor- und Nachbearbeitung ---------- */
{ const _ri = rollIntent;
  rollIntent = function(e){
    if(!e || !e.elk || PREVIEW) return _ri.apply(this, arguments);
    try {                                                            // Pre
      if(e.elk === 'juggernaut' && e.freezeCD && e.turn > 0) e.turn--;                // Frozen verschiebt den Zyklus
      if((e.elk === 'briarblade' || e.elk === 'thornblade') && EV(e).seed && !e.dead){ twinRegrown(e); }
    } catch(x){}
    const r = _ri.apply(this, arguments);
    try {                                                            // Post
      const it = e.intent, ev = EV(e);
      if(it){
        if(e.elk === 'bloodbloom' && it.elx === 'harvest'){ const L = formationLiving(), h = L.find(u => u.status && u.status.bloodroot) || (L.length ? L[(S.round * 7 + (parseInt(String(e.id).slice(1)) || 0)) % L.length] : null); if(h) it.tgt = h.id; }
        if(e.elk === 'bramblegolem' && it.elx === 'crush' && ev.grip) it.tgt = ev.grip.h;
        if(e.elk === 'juggernaut'){
          if(it.elx === 'fs'){ const f = front(); if(f) it.tgt = f.id; }
          if(it.elx === 'vent'){ e.status.vulnerable = Math.max(e.status.vulnerable || 0, 2); }
        }
        if(e.elk === 'colossalworm' && it.elx === 'choke') e.turn--;
        if(e.elk === 'lichking' && it.elx === 'rise') it.hex = 0;
        if(e.elk === 'miragedjinn'){ const real = S.enemies.find(o => o.elk === 'miragedjinn' && !o.mirage && !o.dead);
          if(e.mirage && real && real.intent){ e.intent = JSON.parse(JSON.stringify(real.intent)); e.intentDone = false; }
          else if(!e.mirage){ S.enemies.filter(o => o.mirage && !o.dead).forEach(m => { m.intent = JSON.parse(JSON.stringify(e.intent)); m.intentDone = false; }); } }
        if(e.elk === 'dwarfthane' && ev.cd > 0) ev.cd--;
      }
      sync(e);
    } catch(x){ console.error('elites2 roll', x); }
    return r; }; }
const twinRegrown = e => { const ev = EV(e); ev.seed = false; delete e.passive.vineSeed; e.passive.entwined = 1; e.hp = Math.min(e.maxHp, Math.ceil(e.maxHp * (hardOn() ? .65 : .5))); const pr = S.enemies.find(o => o !== e && (o.elk === 'briarblade' || o.elk === 'thornblade') && !o.dead);
  if(pr && EV(pr).grief){ pr.status.strength = Math.max(0, (pr.status.strength || 0) - EV(pr).grief); if(!pr.status.strength) delete pr.status.strength; EV(pr).grief = 0; updateUnit(pr); } };

/* ---------- Aktionen: Vor- und Nachbearbeitung ---------- */
const elStrike = (e, h, v) => { const b0 = h.block; const tot = dealDamage(h, v);
  try { plOnHit(h, v, b0, e); } catch(x){} try { c3AfterHit(e, h); } catch(x){} try { gainFury(h, 1, 'hit'); } catch(x){}
  try { if(h.status.thorns && !e.dead){ plThornFx(h, e); c3ThornDmg(h, e, plThornDmg(h)); } } catch(x){}
  if(e.hp <= 0 && !e.dead) killEnemy(e); return tot; };
/* Nutzer 05.12.: echter Djinn und Mirages erscheinen gleichzeitig, schweben synchron (nur Optik, kein Spielzustand) */
{ const st = document.createElement('style'); st.textContent = '.unit.mdPuff{animation:mdPuff .7s ease-out both !important}@keyframes mdPuff{0%,35%{opacity:0;filter:blur(6px)}100%{opacity:1;filter:none}}'; document.head.appendChild(st); }
function mdSync(){ if(PREVIEW) return; try {
  const els = (S.enemies || []).filter(x => x.elk === 'miragedjinn' && !x.dead && x.el).map(x => x.el);
  els.forEach(el => { el.style.opacity = ''; el.classList.remove('mdPuff'); void el.offsetWidth; el.classList.add('mdPuff'); });
  requestAnimationFrame(() => els.forEach(el => { try { el.getAnimations({subtree:true}).forEach(a => { if(a.animationName !== 'mdPuff') a.currentTime = 0; }); } catch(x){} }));
} catch(x){} }
window.mdSync = mdSync;   // auch vom startFight-Aufsatz unten (ausserhalb dieser Huelle) genutzt
const doShimmer = async e => {
  const olds = S.enemies.filter(o => o.mirage && !o.dead); olds.forEach(m => { m.hp = 0; killEnemy(m); });
  /* Nutzer 10.12.: erst alte Mirages ganz weg (Reihe schliesst sich), dann neue hin, damit die Reihe nicht kurz auf 7 Einheiten schrumpft (nur Darstellung) */
  if(!PREVIEW && !FASTFWD && olds.length && !document.hidden){ try {
    const els = olds.map(m => m.el).filter(Boolean); els.forEach(el => { el.classList.add('dead'); try { c3Collapse(el, 120); } catch(x){} });
    const t0 = performance.now(); while(performance.now() - t0 < 1400 && els.some(el => el.isConnected && !el.classList.contains('c3gone'))) await sleep(40);
  } catch(x){} }
  const n = Math.min(1 + Math.floor(NH() / 2) + (hardOn() ? 1 : 0), Math.max(0, MAX_ENEMIES - alive().length));
  for(let k = 0; k < n; k++){ const m = makeEnemy(MIRAGE_T, e.mult, {elite:true}); m.mirage = true; m.hp = m.maxHp = e.hp; m.summoner = null; if(typeof nmShamCopy === 'function') nmShamCopy(m, e); addUnit(m, e); }
  const grp = S.enemies.filter(x => x.elk === 'miragedjinn' && !x.dead), slots = grp.map(x => S.enemies.indexOf(x)), sh = shuffle(grp.slice());
  if(!PREVIEW) grp.forEach(x => { if(x.el) x.el.style.opacity = '0'; });   // Nutzer 05.12.: kein sichtbares Umziehen des echten Djinn
  slots.forEach((i, j) => { S.enemies[i] = sh[j]; });
  const side = document.querySelector('#enemySide'); if(side) S.enemies.forEach(x => { if(x.el) side.appendChild(x.el); });
  mdSync();
  S.enemies.forEach(x => x.elk === 'miragedjinn' && x.mirage ? rollIntent(x) : null);
  S.enemies.forEach(x => x.mirage && (x.intentDone = true));
  updateUnit(e); await sleep(300); };
const hatch = async egg => {
  const q = S.enemies.find(o => o.id === egg.summoner && !o.dead); egg.dead = true; egg.hp = 0; egg.intentDone = true; updateUnit(egg);
  if(!PREVIEW){ floatText(egg, 'Hatches!', 'status-f'); setTimeout(() => egg.el && egg.el.classList.add('dead'), 200); }
  if(!q) return;
  const before = new Set(S.enemies); await summonMinion(q, 'scarab');
  const n = S.enemies.find(o => !before.has(o)); if(n){ applyStatus(n, 'strength', 1); } };

{ const _ea = enemyAction;
  enemyAction = async function(e){
    const it = e && e.intent;
    if(!e || !e.elk || PREVIEW || !it) return _ea.apply(this, arguments);
    const ev = EV(e); let skip = false;
    try {
      if(e.mirage) return;                                          // Mirages tun nichts
      switch(e.elk){
        case 'bramblegolem': { const g = ev.grip; if(g){ const h = S.heroes[g.h]; if(h && !h.dead){ const pa = S.actor; S.actor = e; const hg = histBegin(e, 'Grip', true); try { dealDamage(h, gripDmg(e)); } finally { histEnd(hg); S.actor = pa; } checkHeroDeaths(); await sleep(200); } else gripRelease(e, false); }
          if(it.elx === 'hug'){ const t = atkTargets(e, it)[0]; ev.hugT = t && t[0].id; } break; }
        case 'lichking': if(it.elx === 'rise'){ ev.hollow = false; delete e.status.intangible; e.hp = Math.max(1, Math.ceil(e.maxHp * .3)); e.passive.undying = 1; floatText(e, 'Rises!', 'heal-f'); updateUnit(e); await sleep(500); skip = true; } break;
        case 'phantomduel': if(!(e.status && e.status.intangible)){ const h = challengeTarget(e); if(h){ ev.chal = h.id; applyStatus(h, 'challenged', 1); await sleep(250); } } break;
        case 'runeshaman': if(it.elx === 'storm') it.hits = (ev.runes || 0) + 1; break;
        case 'colossalworm': if(it.elx === 'choke'){ delete e.status.choking; updateUnit(e); await sleep(500); skip = true; } else if(it.elx === 'devour') ev.lost = 0; break;
      }
    } catch(x){ console.error('elites2 pre', x); }
    if(skip) return;
    const r = await _ea.apply(this, arguments);
    try {
      switch(e.elk){
        case 'thornwood': if(it.elx === 'bark'){ ev.ring = Math.min(3, (ev.ring || 0) + 1); sync(e); updateUnit(e); } break;
        case 'bloodbloom': if(it.elx === 'root'){ const L = living().slice().sort((a, b) => b.hp - a.hp); const h = L[0]; if(h){ h.status.bloodroot = 0; delete h.status.bloodroot; applyStatus(h, 'bloodroot', 4); await sleep(300); } } break;
        case 'bramblegolem': if(it.elx === 'hug' && !ev.grip){ const h = S.heroes[ev.hugT]; if(h && !h.dead){ ev.grip = {h:h.id, left:Math.max(1, Math.ceil(.28 * e.maxHp))}; applyStatus(h, 'gripped', 1); sync(e); updateUnit(e); await sleep(300); } } break;
        case 'vampirelord': if(it.elx === 'drink'){ const c = ev.chal || 0; if(c > 0){ const pa = S._elChal; S._elChal = null; try { heal(e, c); } finally { S._elChal = pa; } if(c >= 20) applyStatus(e, 'strength', 1); ev.chal = 0; sync(e); updateUnit(e); await sleep(300); } } break;
        case 'phantomduel': if(ev.chal){ const h = S.heroes[ev.chal]; if(h){ delete h.status.challenged; updateUnit(h); } ev.chal = null; } break;
        case 'granitetitan': if(it.elx === 'skin'){ ev.plates = Math.min(3, (ev.plates || 0) + 1); sync(e); updateUnit(e); } break;
        case 'dwarfthane': if(it.elx === 'horn'){ const n = thSummons(e).pop(); if(n){ ev.hornN = (ev.hornN || 0) + 1; const i = S.enemies.indexOf(n); S.enemies.splice(i, 1); S.enemies.splice(S.enemies.indexOf(e), 0, n); if(n.el && e.el) e.el.before(n.el); updateUnit(n); updateUnit(e); } } break;
        case 'runeshaman': if(it.elx === 'storm'){ ev.runes = 0; sync(e); updateUnit(e); } else if(it.elx === 'gather'){ ev.runes = Math.min(hardOn() ? 5 : 4, (ev.runes || 0) + 2); sync(e); updateUnit(e); } else if(it.elx === 'static'){ ev.runes = Math.min(hardOn() ? 5 : 4, (ev.runes || 0) + 2); sync(e); updateUnit(e); } break;
        case 'colossalworm':
          if(it.elx === 'burrow'){ const L = living(); const h = L.length ? L[Math.floor(rng() * L.length)] : null; if(h){ const old = S.heroes[ev.tremor]; if(old) delete old.status.tremor; ev.tremor = h.id; applyStatus(h, 'tremor', 1); if(hardOn()) applyStatus(h, 'vulnerable', 1); await sleep(250); } }
          else if(it.elx === 'devour'){ const h = S.heroes[ev.tremor]; if(h){ delete h.status.tremor; updateUnit(h); }
            if(!e.dead && (ev.lost || 0) === 0 && !allHeroesDead()){ e.status.choking = 1; applyStatus(e, 'vulnerable', 3); updateUnit(e); await sleep(300); } ev.tremor = null; }
          break;
        case 'scarabqueen': if(it.elx === 'eggs'){ const n = Math.min(hardOn() ? 3 : 2, MAX_ENEMIES - alive().length); for(let k = 0; k < n; k++){ const g = makeEnemy(EGG_T, e.mult); g.summoner = e.id; addUnit(g, e); } await sleep(300); } break;
        case 'egg': { g_egg(e); if(e.passive.scarabEgg <= 0) await hatch(e); break; }
        case 'cactuswarlord': if(it.elx === 'shed'){ tfSetTh(e, e.tfMat ? Math.min(tfTh(e), hardOn() ? 3 : 2) : (hardOn() ? 3 : 2)); updateUnit(e); } break;
        case 'miragedjinn': if(it.elx === 'shimmer' && !e.dead) await doShimmer(e); break;
      }
    } catch(x){ console.error('elites2 post', x); }
    return r; }; }
const g_egg = e => { EV(e).hatch = (EV(e).hatch || 2) - 1; e.passive.scarabEgg = EV(e).hatch; updateUnit(e); };

/* ---------- Tod: Zwillinge, Lich, Phylactery, Thane, Mirages ---------- */
const PH_LIFT = () => { try { heroList().forEach(h => { for(const k of ['deck', 'draw', 'hand', 'discard', 'vanished']) if(Array.isArray(h[k])) h[k] = h[k].filter(c => !(c && c.key === 'hex')); }); if(!PREVIEW) renderHand(); } catch(x){} };
{ const _ke = killEnemy;
  killEnemy = function(e){
    if(!e || e.dead || !(e.elk || e.summoner)) return _ke.apply(this, arguments);
    const ev = EV(e);
    try {
      if(e.elk === 'lichking' && !ev.hollow){ const ph = S.enemies.find(o => o.elk === 'phylactery' && !o.dead);
        if(ph){ ev.hollow = true; e.hp = 1; e.block = 0; e.status = {intangible:1}; e.intent = {name:'Rising from death', elx:'rise'}; e.intentDone = false; if(!PREVIEW){ floatText(e, 'Hollow!', 'status-f'); updateUnit(e); } return; } }
      if(e.elk === 'briarblade' || e.elk === 'thornblade'){ const pr = alive().find(o => o !== e && (o.elk === 'briarblade' || o.elk === 'thornblade'));
        if(pr){ e.passive.regrow = 1; ev.seed = true; if(!EV(pr).grief){ EV(pr).grief = 2; applyStatus(pr, 'strength', 2); } } else { delete e.passive.regrow;
          const sd = S.enemies.find(o => o !== e && (o.elk === 'briarblade' || o.elk === 'thornblade') && o.dead && EV(o).seed);   // zweiter Zwilling faellt, waehrend der erste noch Samen ist: beide besiegt, der Samen verschwindet (auch wenn noch andere Gegner stehen)
          if(sd){ EV(sd).seed = false; sd.regrowIn = 0; delete sd.passive.regrow; delete sd.passive.vineSeed; if(!PREVIEW){ try { sd.el && sd.el.classList.remove('regrowing'); updateUnit(sd); } catch(x){} } } } }
    } catch(x){ console.error('elites2 kill pre', x); }
    const r = _ke.apply(this, arguments);
    try {
      if(e.elk === 'briarblade' || e.elk === 'thornblade'){ if(e.regrowIn){ e.regrowIn = 2; e.passive.vineSeed = e.regrowIn; updateUnit(e); } }
      if(e.elk === 'phylactery'){ const L = S.enemies.find(o => o.elk === 'lichking' && !o.dead);
        if(L){ delete L.passive.undying; if(EV(L).hollow){ EV(L).hollow = false; L.status = {}; L.hp = 0; _ke.call(this, L); } else applyStatus(L, 'vulnerable', 2);
          if(!PREVIEW){ floatText(L, 'The curse lifts!', 'heal-f'); updateUnit(L); } }
        PH_LIFT(); }
      if(e.elk === 'miragedjinn' && !e.mirage){ S.enemies.filter(o => o.mirage && !o.dead).forEach(m => { m.hp = 0; _ke.call(this, m); }); }
      if(e.elk === 'bramblegolem') gripRelease(e, false);
      const th = e.summoner && S.enemies.find(o => o.elk === 'dwarfthane' && !o.dead && o.id === e.summoner);
      if(th && e.minion && e.ecls === 'tank'){ EV(th).cd = hardOn() ? 1 : 1 + (S.round % 2); if(!EV(th).ls){ EV(th).ls = true; th.passive.lastStand = 1; applyStatus(th, 'strength', 2); } if(!PREVIEW) updateUnit(th); }
      if(e.mirage){ const rl = S.enemies.find(o => o.elk === 'miragedjinn' && !o.mirage && !o.dead); if(rl){ sync(rl); if(!PREVIEW) updateUnit(rl); } }
      if(!e.hero && e.elk && !alive().length) clearHero();
    } catch(x){ console.error('elites2 kill post', x); }
    return r; }; }

/* ---------- Runden-Takt und Aufraeumen ---------- */
{ const _sr = startRound;
  startRound = async function(){
    try { for(const h of living()){ if(h.status.bloodroot){ h.status.bloodroot--; if(h.status.bloodroot <= 0) delete h.status.bloodroot; updateUnit(h); } } } catch(x){}
    return _sr.apply(this, arguments); }; }
{ const _sf = startFight; startFight = function(){ clearHero(); return _sf.apply(this, arguments); }; }
{ const _v = victory; victory = function(){ clearHero(); return _v.apply(this, arguments); }; }

/* ---------- Mirage-Optik (Nutzer 05.12.): echter Djinn und Mirages sehen identisch aus, kein Schatten ---------- */
{ const st = document.createElement('style'); st.textContent = `
.unit.mj-mirage .sprite svg ellipse[opacity=".4"], .unit.mj-mirage .sprite svg ellipse[fill="#000"], .unit.mj-real .sprite svg ellipse[opacity=".4"], .unit.mj-real .sprite svg ellipse[fill="#000"]{display:none}
.unit.mj-mirage .sprite svg, .unit.mj-real .sprite svg{animation:mjflick 2.4s ease-in-out infinite}
@keyframes mjflick{0%,100%{filter:none}50%{filter:blur(.6px) brightness(1.06)}}`;
  document.head.appendChild(st); }

window.EL_NOTES = {
  thornwood:'Growth Rings (1-3): jeder Ring +1 Thorns und +3 Schaden auf Root Smash. Ein Burn-Tick oder ein Einzelziel-Treffer, der ab 5 % max HP echten HP-Schaden macht (nach Block), schaelt 1 Ring ab (Area/Splash/Zufall nicht). Barkskin: +1 Ring.',
  bloodbloom:'Bloodroot (4 Zuege, reinigbar) auf den gesunden Helden: Heilung der Koenigin = halber HP-Verlust des Helden (solo 35 %). Blood Harvest (Zug 2, starker Einzelangriff) zielt auf den Verwurzelten (sonst deterministisch zufaelliger Held), ihre Pflanzen greifen ihn immer an.',
  briarblades:'Entwined: faellt ein Zwilling, waechst er immer nach 2 Zuegen mit 50 % HP aus dem Vine Seed nach; der Ueberlebende bekommt Grief +2 Str.',
  bramblegolem:'Bramble Grip: Thorn Hug packt den vordersten Helden (6 Schaden pro Gegnerzug, 3-4 Helden: 9); 28 % max HP Schaden am Golem befreien ihn (Golem dann Vulnerable). Crush nur solange er haelt.',
  vampirelord:'Blood Chalice: Lebensraub fuellt den Kelch (max 35 % max HP), Drink Deep (jeder 4. Zug) heilt den Inhalt; ein Einzeltreffer ab 5 % max HP verschuettet die Haelfte.',
  lichking:'Phylactery (Objekt, 20 HP x Biomfaktor, Armored 2): solange es steht, steht der Lich nach dem Tod mit 30 % HP wieder auf (Hollow-Runde). Zerbricht es: Lich Vulnerable 2, alle Hex-Karten verschwinden.',
  necromancer:'Bone Ward: solange Raised Bones stehen, werden 40 % jedes Treffers gleichmaessig auf alle Raised Bones verteilt (Rest der Reihe nach). DoT ignoriert den Ward. Raise Dead ab < 2 Bones (3-4 Helden: < 3), hoechstens jeden 2. Zug (ungerade Zuege).',
  phantomduel:'Phantom-Runde: En Garde (2 Konterschaden pro Treffer (alle Heldenzahlen), max 1 pro Held und Runde). Feste Runde: Exposed (+25 % Schaden), er fordert den staerksten Angreifer heraus (Challenged).',
  juggernaut:'Pressure 0-3 (+2 Schaden pro Punkt), Zyklus 5: Grind, Piston Punch, Steamroll, Full Steam, Venting (kein Angriff, Vulnerable 2). Jeder Ice-Stapel senkt den Druck um 1, Frozen verschiebt den Zyklus.',
  granitetitan:'Stone Plates 3: jeder Treffer -N Schaden; ein Einzelziel-Treffer ab 12 x Biomfaktor bricht eine Platte (Area/Splash/Zufall nicht); 0 Platten = Crumbling (+25 %). Titan Fist +2 pro Platte, Stone Skin +1 Platte.',
  dwarfthane:'Shield Wall: steht ein Verbuendeter vor ihm, nehmen Einzeltreffer 50 % weniger (Flaeche, Zufall, DoT ignorieren). War Horn ruft genau einen Tank (Pebble Golem oder Shieldbearer im Wechsel), nie mehr als einen vor ihm; nach dessen Tod Neubeschwoerung nach 1-2 Runden. Ohne Wand: Last Stand +2 Str.',
  runeshaman:'Storm Runes (max 4): Gather +2, Static +1. Lightning Storm = Runen+1 Blitze auf Zufallshelden, danach 0. Je 2 + 2 x Heldenzahl Treffer pro Runde erden eine Rune.',
  colossalworm:'Tremor: Burrow markiert einen Helden, Emerge & Devour trifft ihn (Taunt geht vor). Wird der Biss komplett geblockt: Choking (naechster Zug aus, Vulnerable 2).',
  scarabqueen:'Lay Eggs: 2 Eier (je 6 Basis-HP), schluepfen nach 2 Zuegen zu Scarabs (+1 Str). Stirbt die Koenigin, zerfallen die Eier.',
  cactuswarlord:'Bristling: Thorns 2, jeder dritte Treffer +1 Thorns (max 5). Whirling Scimitars: Schaden + 1 pro Thorn ueber 2, danach Thorns 2.',
  miragedjinn:'Shimmer: Start und jeder 3. Zug erzeugt Mirages (1 + 1 pro 2 Helden) und mischt die Plaetze. Mirages platzen bei jedem Treffer; nur der echte Djinn wirft einen Schatten.'
};
})();

/* Nutzer 05.12.: Mirage Djinn ohne Schatten-Hinweis; Schadensvorschau ueber allen Djinns '?' solange Mirages leben */
{ const _dpMd = dmgPreviewStart; dmgPreviewStart = async function(){ const r = await _dpMd.apply(this, arguments);
    try { if((S.enemies || []).some(o => o.mirage && !o.dead)) for(const u of S.enemies) if(u.elk === 'miragedjinn' && !u.dead && u.el)
      { let L = [...u.el.querySelectorAll('.dmgprev')];
        if(!L.length && document.querySelector('.unit.enemy .dmgprev')){ const hs = u.el.querySelector('.hudstack'); if(hs){ const x = document.createElement('div'); x.className = 'incoming dmgprev'; hs.appendChild(x); L = [x]; } }
        L.forEach(x => { x.classList.remove('lethal', 'broken', 'healprev', 'selfhurt'); x.innerHTML = '<b>?</b>'; x.dataset.tip = 'Hidden among Mirages'; }); } } catch(x){}
    return r; }; }
{ const _sfMd = startFight; startFight = async function(){ const r = await _sfMd.apply(this, arguments); try { if((S.enemies || []).some(x => x.elk === 'miragedjinn')) mdSync(); } catch(x){} return r; }; }
/* 06.12.: Rally-Strength, die ein allein stehender Gegner VOR seinem eigenen Angriff auf sich legt (Scarab Queen „Royal Mandible“,
   Taktiker „Battle Cry“), zählt in Intent und Schadensvorschau schon mit (vorher 1 zu wenig angezeigt). Nur Anzeige, Zustand bleibt gleich. */
const c3RallySelf = e => { const it = e && e.intent; if(!it || e.dead) return 0; const L = alive(); let r = 0;
  if(it.rallyStr && it.dmg && !e.frozen && !e.mindStun && !e.intentDone && L.length === 1 && L[0] === e) r += it.rallyStr;
  /* 19.12.: Rally eines Verbündeten, der VOR diesem Gegner handelt (Mother Fern „Fern Blessing“, Drummer, War Horn): Stärke liegt schon beim Angriff */
  if(!e.intentDone && it.dmg){ const i = L.indexOf(e); for(let k = 0; k < i; k++){ const o = L[k], oi = o.intent;
    if(oi && oi.rallyStr && !o.dead && !o.frozen && !o.mindStun && !o.intentDone && !(oi.needsAegis && !o.status.aegis)) r += oi.rallyStr; } }
  return r; };
function c3WithRally(list, fn){
  const hold = [];
  for(const e of list){ const r = c3RallySelf(e); if(r){ hold.push([e, 'strength' in e.status, e.status.strength]); e.status.strength = (e.status.strength || 0) + r; } }
  try { return fn(); } finally { for(const [e, had, v] of hold){ if(had) e.status.strength = v; else delete e.status.strength; } }
}
{ const _ihR = intentHTML; intentHTML = function(e){ const a = arguments; return c3WithRally([e], () => _ihR.apply(this, a)); }; }
{ const _ifR = incomingFor; incomingFor = function(h){ const a = arguments; return c3WithRally(alive(), () => _ifR.apply(this, a)); }; }
/* 06.12.: Ein Schwung (Treffer k) eines Gegnerangriffs hat für alle Ziele denselben Wert, berechnet beim ersten Ziel
   (Mehrziel: Pierce/Splash/AoE). Rückschlag des ersten Ziels (Thorns bricht eine Aegis-Schicht, Gegner fällt und verliert
   Strength) senkt nicht mehr den Treffer aufs zweite Ziel (Vaelor Beam 59->26, Cataclysm 37->30, Blood Feast 14->13).
   Spätere Schwünge (k+1) rechnen neu. Nur lokal (WeakMap), kein Zufall -> koop-gleich. */
const C3_SWING = new WeakMap(), C3_ACTING = new WeakSet();   // C3_ACTING: Gegner führt gerade seine Aktion aus
function c3SwingVal(e, it, k){ const c = C3_SWING.get(e); if(c && c.it === it && c.k === k) return c.v; const v = attackValue(e, it.dmg); C3_SWING.set(e, {it, k, v}); return v; }
{ const _eaS = enemyAct; enemyAct = async function(e){
    if(!e) return _eaS.apply(this, arguments);
    C3_SWING.delete(e); const was = C3_ACTING.has(e); C3_ACTING.add(e);
    try { return await _eaS.apply(this, arguments); } finally { if(!was) C3_ACTING.delete(e); C3_SWING.delete(e); } }; }
