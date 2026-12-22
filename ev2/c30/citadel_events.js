/* ===== CITADEL (06.12.) Phase 4: Events der Clockwork Citadel =====
   Entwurf: tools/biome_citadel.md 7.5 bis 7.8, 7.10 + "Nutzer-Entscheidungen". Event-Pool Citadel: NUR buddy, fortune, pawn, tram, replicator.
   Bilder: c30/citadel_evart.js (CIT_EVBG/CIT_EVI/Tunnel/Replicator-Animation), c30/citadel_fortune_art.js (FORTUNE).
   Alle Zufaelle ueber rng() (koop-synchron), Zustand in S.event / h.pawn / S.tramSkip (Snapshot-faehig, reine Daten).
   Der Conductor (Event-Elite der Steam Tram) steht in c30/citadel_conductor.js. */
const CITEV = (() => {
const O = '#1a0e04', fx = () => { try { return !PREVIEW && !FASTFWD && !gxOff(); } catch(x){ return false; } };
const wait = ms => new Promise(r => setTimeout(r, ms));
const spd = () => Math.max(1, +(OPT && OPT.speed) || 1);
const mult = () => evL([1, 1.2, 1.4, 1.6]);

/* ---------- Pool: Build your Buddy nur noch im Citadel, dazu die vier neuen ---------- */
{ const i = EVENT_TYPES.indexOf('buddy'); if(i >= 0) EVENT_TYPES.splice(i, 1); }
const POOL = ['buddy', 'fortune', 'pawn', 'tram', 'replicator'];
BIOME_EVENTS.citadel.length = 0; BIOME_EVENTS.citadel.push(...POOL);
CIT_CONTENT.events.length = 0; CIT_CONTENT.events.push(...POOL);

/* ---------- Bilder einbauen ---------- */
Object.assign(EVI, CIT_EVI);
EVI.buddybuild = CIT_EVI.bdBuild;                                       // Start-Knopf (evfix.js: evfixCards)
const FSYM = k => `<svg viewBox="-20 -20 40 40" width="26" height="26"><defs>${FORTUNE.SYMDEFS}</defs>${FORTUNE.sym(k)}</svg>`;
EVI.fortunePull = FORTUNE.icon.pull(15);
EVI.fortuneWalk = FORTUNE.icon.walk();
const fsScene = st => FORTUNE.scene(st, 'event').replace(/<g transform="translate\(955 122\) scale\(0?\.9\)">/, '<g class="fs-mach" transform="translate(955 122) scale(.9)">');
EVBG.buddy = CIT_EVBG.buddy;
EVBG2.pawn = CIT_EVBG.pawn; EVBG2.tram = CIT_EVBG.tram; EVBG2.replicator = CIT_EVBG.replicator;
EVBG2.fortune = () => fsScene({rust:0, reels:[3, 1, 2], lamps:'on', t:0});
const BUDDY_STORY = ['Halfway up the great clock tower, behind the pendulum, a cramped workshop clings to the wall. Tiny tools hang from every hook, all of them sized for very small hands, and the workbench still hums with a faint glow.',
  'A half-finished little machine stares up at you with one lit eye. Next to it, a note in frantic handwriting: BUILD YOUR OWN BUDDY! (Do NOT tell the King.)'];
EVENTS.buddy.story = BUDDY_STORY;
EVENTS.buddy.biome = 'citadel';
GXT.steam = {c:'#f0c070', fill:'linear-gradient(#ff6a5a,#b8252a)', snd:'smoke'};
GXT.boom = {c:'#ff8a5a', fill:'linear-gradient(#ff6a5a,#b8252a)', snd:'rumble'};
{ const st = document.createElement('style'); st.id = 'citStyle';
  st.textContent = `.rp-arc{animation:rpFlick .18s steps(2) infinite}.rp-arcs.hot .rp-arc{stroke-width:5}
@keyframes rpFlick{0%{opacity:1}50%{opacity:.25}}
.rp-smoke{animation:rpSmoke 4s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 100%}
@keyframes rpSmoke{0%,100%{opacity:.18;transform:translateX(0) scaleY(.9)}50%{opacity:.4;transform:translateX(4px) scaleY(1.06)}}
.cit-cgrid{display:flex;flex-wrap:wrap;gap:18px 14px;justify-content:center;padding-top:10px}.cit-cgrid>.ev-card{position:relative}
.cit-gems{display:flex;flex-direction:column;gap:10px;align-items:center}.cit-gems h3{margin:6px 0 0;font:600 14px Inter,sans-serif;color:#e8d8b0}
.cit-grow{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;max-width:900px}
.cit-gems h3{font:700 15px Inter,sans-serif !important;color:#f0e2bc;letter-spacing:.02em}
.cit-gbtn{display:block;background:#17110d !important;background-image:none !important;border:2px solid #5a4028 !important;border-radius:12px;padding:9px 12px;cursor:pointer;color:#ece4d6 !important;text-align:left;min-width:250px;max-width:330px;font:500 14px/1.35 Inter,sans-serif;text-transform:none;letter-spacing:0;font-variant:normal;text-shadow:none !important;box-shadow:0 3px 10px rgba(0,0,0,.45) !important;transition:border-color .12s,box-shadow .12s,transform .12s,background .12s}
.cit-gbtn *{font-family:Inter,sans-serif !important;text-transform:none !important;letter-spacing:0 !important;font-variant:normal !important}
.cit-gbtn:hover,.cit-gbtn:focus-visible{background:#241a12 !important;border-color:#ffd35a !important;box-shadow:0 0 0 1px #ffd35a,0 0 18px rgba(255,211,90,.45) !important;transform:translateY(-2px);outline:none}
.cit-gbtn .gemtile{background:none !important;border:0 !important;padding:0;min-width:0;cursor:pointer;transform:none;box-shadow:none}
.cit-gbtn .gt-name{font-size:15px;font-weight:700;color:#fff6e0}
.cit-gbtn .gt-r{font-size:11px;font-weight:700;letter-spacing:.08em !important;text-transform:uppercase !important;filter:brightness(1.25)}
.cit-gbtn .gt-fx{font-size:13px;color:#e6dfee;line-height:1.4}.cit-gbtn .gt-fx .gt-fur,.cit-gbtn .gt-fx .gt-fl{color:#d6cce6}
.cit-gbtn .gt-only{font-size:12px;color:#c4b8d6}
.cit-gbtn small{display:block;margin-top:7px;padding-top:6px;border-top:1px solid #4a3828;color:#f0d9a0;font-size:12.5px;font-weight:600}
.cit-gbtn small b{color:#fff}
.fs-plq{position:relative;margin:10px auto 0;width:max-content;max-width:560px;padding:9px 14px 10px;border-radius:12px;background:linear-gradient(#e8c870,#b8883a 55%,#8a5e22);border:3px solid #3a2410;color:#2a1608;font:600 12.5px Inter,sans-serif;box-shadow:inset 0 0 0 2px rgba(255,240,180,.35),0 6px 18px rgba(0,0,0,.5)}
.fs-plq h4{margin:0 0 5px;text-align:center;font:700 13px Georgia,serif;letter-spacing:.06em;text-transform:uppercase}
.fs-plq table{border-collapse:collapse;width:100%}.fs-plq td{padding:1.5px 6px;vertical-align:middle;white-space:nowrap}
.fs-plq td.s{width:92px}.fs-plq td.s svg{vertical-align:middle;margin-right:-6px}.fs-plq td.p{text-align:right;font-weight:700}
.fs-plq tr.boom td{color:#7a1408}.fs-plq i{position:absolute;width:7px;height:7px;border-radius:50%;background:#f4e0a0;border:1.5px solid #3a2410}
.fs-bn{position:absolute;left:0;width:60%;top:34%;text-align:center;pointer-events:none;font:700 44px Georgia,serif;-webkit-text-stroke:2px #1c1014;text-shadow:0 3px 6px #000;z-index:3}
.fs-bn small{display:block;font:600 18px Inter,sans-serif;-webkit-text-stroke:0;color:#f4e8d0;margin-top:6px}
.cd-bridge-card{box-shadow:0 0 0 3px #ff4a3a,0 0 16px 3px rgba(255,74,58,.65)!important}
.cd-bridge-card>.cd-bb{position:absolute;right:5px;top:5px;width:26px;height:26px;border-radius:50%;box-sizing:border-box;background:#2a1418 url("data:image/svg+xml;utf8,${encodeURIComponent(typeof CONDUCTOR_FX !== 'undefined' ? CONDUCTOR_FX.lowBridge().replace('width="18" height="18"', 'width="26" height="26"') : '')}") center/contain no-repeat;border:2px solid #ff4a3a;z-index:5;pointer-events:none;display:flex;align-items:center;justify-content:center}
.cd-bridge-card>.cd-bb>svg{width:18px;height:18px}`;
  document.head.appendChild(st); }

/* ---------- Gemeinsame Helfer ---------- */
const heroesAlive = () => heroList().filter(h => !h.dead);
const rarityOf = c => (CARDS[c.key] || {}).rarity;
const cardCopy = (c, o = {}) => { const n = JSON.parse(JSON.stringify(c)); n.id = uid++; n.gems = []; delete n.rune; delete n.tmp; delete n.follow; return Object.assign(n, o); };
const gemOk = g => g && !g.rune && g.tier >= 1 && g.tier < 6;
const gemUp = g => {                                                    // eine Stufe hoeher; Legendary -> Prismatic (gleicher Typ, sonst zufaelliger Prismatic)
  const o = {id:uid++, type:g.type, tier:g.tier, fleeting:!!g.fleeting};
  if(g.tier >= 5){ if(GEM_TYPES[g.type] && GEM_TYPES[g.type].prism){ o.tier = 6; } else { const r = prismRandomGem(); o.type = r.type; o.tier = 6; } o.prism = true; }
  else { let t = g.tier + 1; while(t <= 5 && !gemFits(g.type, t)) t++; o.tier = t <= 5 ? t : g.tier; }
  return o; };
const backPick = (ev, h) => { delete ev.picks[h.id]; ev.pend[h.id] = []; };

/* ====================================================================== Fortune Engine */
const FS = {price:n => Math.round((15 + 10 * (n - 1)) * mult()),            // n = laufende Nummer des Zugs (1, 2, 3 ...)
  rust:n => Math.min(.5, .08 + .07 * (n - 1)),
  sym(n, u){ const r = FS.rust(n), q = 1 - r; let a = 0;
    for(const [k, w] of [['coin', .34 * q], ['gem', .26 * q], ['card', .26 * q], ['crown', .14 * q]]){ a += w; if(u < a) return k; }
    return 'rust'; },
  eval(s){ const c = {}; s.forEach(k => c[k] = (c[k] || 0) + 1); const top = Object.keys(c).sort((a, b) => c[b] - c[a])[0], n = c[top];
    if(n === 3) return {crown:'jackpot', coin:'goldrush', gem:'treasure', card:'fullhouse', rust:'boom'}[top];
    if(n === 2 && top !== 'rust') return {crown:'royal', gem:'pairgem', card:'paircard', coin:'paircoin'}[top];
    return 'nothing'; }};
const FS_RES = () => ({
  jackpot:{name:'Jackpot!', sub:'Choose 1 of 3 Legendary cards', tray:'card', win:'jackpot'},
  goldrush:{name:'Gold Rush', sub:`+${Math.round(120 * mult())} gold`, tray:'coin', win:'three', gold:Math.round(120 * mult())},
  treasure:{name:'Treasure', sub:'An Epic gem', tray:'gem', win:'three', gem:4},
  fullhouse:{name:'Full House', sub:'Choose 1 of 3 Epic cards', tray:'card', win:'three', cards:'epic'},
  royal:{name:'Royal Pair', sub:'A Rare gem', tray:'gem', win:'pair', gem:3},
  pairgem:{name:'Pair of Gems', sub:'An Uncommon gem', tray:'gem', win:'pair', gem:2},
  paircard:{name:'Pair of Cards', sub:'Choose 1 of 3 Uncommon cards', tray:'card', win:'pair', cards:'uncommon'},
  paircoin:{name:'Pair of Coins', sub:`+${Math.round(35 * mult())} gold`, tray:'coin', win:'pair', gold:Math.round(35 * mult())},
  boom:{name:'Boom!', sub:'Take damage equal to 15% of your max HP', boom:true},
  nothing:{name:'Nothing', sub:''}});
const fsState = (ev, h) => { ev.fs = ev.fs || {}; return ev.fs[h.id] = ev.fs[h.id] || {n:0, done:false, boom:false, reels:[3, 1, 2], last:null}; };
const PLAN = [['3 × Crown', 'Jackpot!', 'Legendary card pick', ['crown', 'crown', 'crown']], ['3 × Coin', 'Gold Rush', () => `+${Math.round(120 * mult())} gold`, ['coin', 'coin', 'coin']],
  ['3 × Gem', 'Treasure', 'Epic gem', ['gem', 'gem', 'gem']], ['3 × Card', 'Full House', 'Epic card pick', ['card', 'card', 'card']], ['2 × Crown', 'Royal Pair', 'Rare gem', ['crown', 'crown']],
  ['2 × Gem', 'Pair of Gems', 'Uncommon gem', ['gem', 'gem']], ['2 × Card', 'Pair of Cards', 'Uncommon card pick', ['card', 'card']], ['2 × Coin', 'Pair of Coins', () => `+${Math.round(35 * mult())} gold`, ['coin', 'coin']],
  ['3 × Rust', 'Boom!', '15% max HP damage', ['rust', 'rust', 'rust']]];
const plaque = () => `<div class="fs-plq"><i style="left:5px;top:5px"></i><i style="right:5px;top:5px"></i><i style="left:5px;bottom:5px"></i><i style="right:5px;bottom:5px"></i><h4>Every fortune is fair. Not every fortune is kind.</h4><table>${PLAN.map(([a, nm, p, ks]) =>
  `<tr class="${ks[0] === 'rust' ? 'boom' : ''}"><td class="s">${ks.map(FSYM).join('')}</td><td>${nm}</td><td class="p">${typeof p === 'function' ? p() : p}</td></tr>`).join('')}</table></div>`;
EV2.fortune = {name:'The Fortune Engine', biome:'citadel', ac:'#f0c070', mode:'fortune', verb:'plays',
  story:['In a dusty arcade stands a brass slot machine as tall as a door. A painted fortune teller smiles from its top, her smile cracked, and three reels wait behind a glass window in its chest. The lever is as long as your arm.',
    'A plate below the coin slot reads: "Every fortune is fair. Not every fortune is kind." Orange rust creeps across the casing, and something inside it rattles like a loose bolt.'],
  get rules(){ const p1 = FS.price(1), st = FS.price(2) - p1; return `Every hero plays for themselves. The first pull costs ${p1} gold, each further pull costs ${st} gold more. Every pull makes the machine rustier. Three Rust on the reels and it explodes.`; }};
EV3_INIT.fortune = ev => { ev.fs = {}; };
const fsSelHero = ev => { const W = evMyHeroes().filter(h => !h.dead && !fsState(ev, h).done);
  if(!W.find(h => h.id === ev2Sel.id)){ const mineAny = evMyHeroes().find(h => !h.dead); ev2Sel.id = W.length ? W[0].id : (mineAny ? mineAny.id : null); }
  return ev2Sel.id && S.heroes[ev2Sel.id]; };
EV3_PANEL.fortune = ev => {
  const cur = fsSelHero(ev), f = cur && fsState(ev, cur);
  const pend = cur && (ev.pend[cur.id] || []).length;
  const strip = heroList().filter(h => !h.dead).map(h => { const s = fsState(ev, h), my = mine(h.id);
    const st = s.boom ? 'machine exploded' : s.done ? `walked away (${s.n} pull${s.n === 1 ? '' : 's'})` : s.n ? `${s.n} pull${s.n === 1 ? '' : 's'}` : my ? (cur === h ? 'at the machine' : 'click to play') : 'deciding…';
    return `<button class="ev2-hero${cur === h ? ' cur' : ''}${s.done ? ' done' : ''}" data-h="${h.id}" ${my ? '' : 'disabled'}>${heroPortrait(h.id, 30, true)}<span><b>${h.name}</b><small>${h.hp}/${h.maxHp} HP, ${h.gold} G</small><i>${st}</i></span></button>`; }).join('');
  const price = cur && f && !f.done ? FS.price(f.n + 1) : 0;
  const can = cur && f && !f.done && !pend;
  const pull = ev2Obj({id:'fpull', icon:'fortunePull', name:'Pull the lever', lines:[`Pay ${price || FS.price(1)} gold and pull.`], off:!cur ? 'Choose a hero' : f.done ? (f.boom ? 'The machine is a wreck' : 'You walked away') : pend ? 'Choose your prize first' : cur.gold < price ? 'Not enough gold' : ''}, 'hero fs-pull');
  const walk = ev2Obj({id:'fwalk', icon:'fortuneWalk', name:'Walk away', lines:['Keep what you have won.'], off:!can ? (f && f.done ? '' : '') : ''}, 'hero fs-walk');
  const note = f && f.last ? `<p class="evx-note"><b>${cur.name}</b>: ${f.last}</p>` : `<p class="evx-note">${cur ? `<b>${cur.name}</b> stands at the machine.` : 'Waiting for the others…'}</p>`;
  return `<div class="ev2-heroes">${strip}</div>${plaque()}<div class="ev2-objs n2 wide">${pull}${walk}</div>${note}`; };
EV2.fortune.bind = ev => {
  roomScreen.querySelectorAll('.fs-pull').forEach(b => b.onclick = () => { if(!b.disabled && ev2Sel.id && !busy()) dispatch({t:'ev', op:'fpull', h:ev2Sel.id}); });
  roomScreen.querySelectorAll('.fs-walk').forEach(b => b.onclick = () => { if(!b.disabled && ev2Sel.id && !busy()) dispatch({t:'ev', op:'fwalk', h:ev2Sel.id}); });
};
/* Automat im Hintergrund auf den Zustand des gewaehlten Helden setzen (nur Anzeige) */
const fsMachState = (ev, h) => { const f = h ? fsState(ev, h) : {n:0, reels:[3, 1, 2]}; return {rust:Math.min(6, f.n), reels:f.reels.slice(), lamps:f.boom ? 'off' : 'on', wreck:f.boom ? 1 : 0, t:0}; };
function fsSync(ev){
  const bg = roomScreen.querySelector('.evx-bg[data-t="fortune"]'); if(!bg || bg._anim) return;
  const g = bg.querySelector('.fs-mach'); if(!g) return; const cur = ev2Sel.id && S.heroes[ev2Sel.id], st = fsMachState(ev, cur), sig = JSON.stringify(st);
  if(g._sig === sig) return; g._sig = sig; g.innerHTML = FORTUNE.machine(st);
}
{ const _s = ev2Show; ev2Show = function(){ const r = _s.apply(this, arguments); try { const ev = S.event; if(ev && ev.type === 'fortune') fsSync(ev); } catch(x){} return r; }; }

/* Zieh-Animation (nur Anzeige): Hebel, Walzen links-Mitte-rechts, Gewinn / Nichts / Boom; Zustand je Bild aus t */
async function fsAnim(ev, h, f, syms, kind, rustBefore){
  if(!fx() || !(ev2Sel.id === h.id) || !mine(h.id)) return;
  const bg = roomScreen.querySelector('.evx-bg[data-t="fortune"]'); const g = bg && bg.querySelector('.fs-mach'); if(!g) return;
  const R = FS_RES()[kind], K = spd();
  bg._anim = true;
  const cl = x => Math.max(0, Math.min(1, x)), seg = (t, a, b) => cl((t - a) / (b - a)), ease = x => x * x * (3 - 2 * x);
  const STOP = [1.5, 2.0, 2.5], from = f.reels.slice();
  const to = syms.map((k, i) => { const cur = from[i], tgt = FORTUNE.symAt(k); return cur + (3 + i) * 12 + ((tgt - cur % 12) + 12) % 12; });
  const reelPos = (i, u) => { const s = .4, e = STOP[i], a = seg(u, s, e); let p, blur;
    if(u < s){ p = from[i]; blur = 0; }
    else if(a < 1){ const kk = a < .8 ? a * .9 / .8 : .9 + .1 * (1 - Math.pow(1 - (a - .8) / .2, 2)); p = from[i] + (to[i] - from[i]) * kk; blur = a < .82 ? 1 : (1 - a) / .18; if(rustBefore >= 4 && a < .82) p = Math.floor(p * 2.5) / 2.5; }
    else { const du = u - e; p = to[i] + .16 * Math.sin(du * 26) * Math.exp(-du * 11); blur = 0; }
    return [p, blur]; };
  const nrust = syms.filter(k => k === 'rust').length;
  const T = kind === 'boom' ? 5.0 : R.win ? 4.6 : 3.6;
  const ov = document.createElementNS('http://www.w3.org/2000/svg', 'g'); bg.querySelector('svg').appendChild(ov);
  const bn = document.createElement('div'); bn.className = 'fs-bn'; bg.appendChild(bn);
  const sfxAt = {}; const once = (k, u, a, fn) => { if(u >= a && !sfxAt[k]){ sfxAt[k] = 1; fn(); } };
  const S1 = (n, o) => { try { AUDIO.sfx(n, o); } catch(x){} };
  const gearConf = (k, t) => { let s = ''; for(let i = 0; i < 26; i++){ const x = 300 + ((i * 97) % 700), y = -40 + k * (500 + (i * 53) % 260) - (i % 5) * 30, r = 5 + (i % 4) * 2.4, col = ['#ffe070', '#e0a845', '#fff2a8', '#d0703e'][i % 4];
    let d = ''; const nn = 8; for(let j = 0; j < nn; j++){ const a = j / nn * Math.PI * 2, w = Math.PI / nn, p = (rr, aa) => `${(Math.cos(aa) * rr).toFixed(1)} ${(Math.sin(aa) * rr).toFixed(1)}`; d += `${j ? 'L' : 'M'}${p(r, a - w * .55)}L${p(r + 2.4, a - w * .38)}L${p(r + 2.4, a + w * .38)}L${p(r, a + w * .55)}`; }
    s += `<g transform="translate(${x} ${y.toFixed(1)}) rotate(${(t * 200 + i * 40).toFixed(0)})" opacity="${(1 - cl((k - .75) / .25)).toFixed(2)}"><path d="${d}Z" fill="${col}" stroke="#1c1014" stroke-width="1.3"/><circle r="${(r * .4).toFixed(1)}" fill="#2a1a10" stroke="#1c1014"/></g>`; } return s; };
  const t0 = performance.now(); let u = 0, reelDone = [0, 0, 0];
  await new Promise(res => { const step = () => {
    u = (performance.now() - t0) / 1000 * K;
    if(!g.isConnected || u >= T){ return res(); }
    const st = {t:u, rust:rustBefore, lamps:'on', reels:[0, 0, 0], blur:[0, 0, 0]};
    for(let i = 0; i < 3; i++){ const [p, b] = reelPos(i, u); st.reels[i] = p; st.blur[i] = b; if(u >= STOP[i] && !reelDone[i]){ reelDone[i] = 1; S1('click', {p:.6 + i * .15}); } }
    st.lever = u < 0 ? 0 : u < .3 ? ease(u / .3) : u < 1 ? Math.max(0, 1 - ease((u - .3) / .5)) + Math.sin((u - .3) * 22) * .08 * Math.exp(-(u - .3) * 5) : 0;
    st.steam = u > .25 && u < 1.6 ? seg(u, .25, 1.6) : 0;
    if(u > .4 && u < 2.55) st.lamps = 'run';
    once('lev', u, .05, () => { S1('whoosh', {p:.5}); try { citSfx('steam'); } catch(x){} });
    let over = '', banner = '';
    if(u > 2.55){
      if(kind === 'boom'){
        if(u < 3.1){ st.spark = 1; }
        if(u >= 3.1){ st.boom = Math.min(1, seg(u, 3.1, 4.9)); st.lamps = 'off'; once('boom', u, 3.1, () => { try { P3.p3Sfx('boom'); } catch(x){} }); }
        banner = R.name;
      } else if(kind === 'nothing'){ if(u < 3.3) st.lamps = 'off'; once('ploink', u, 2.6, () => { S1('hit', {p:.3}); }); if(u > 2.7) banner = R.name; if(nrust === 2 && u < 3.4){ st.spark = 1; once('warn', u, 2.6, () => { try { citSfx('rust'); } catch(x){} }); } }
      else {
        st.brow = u < 3.6 ? 1 : 0; st.win = R.win === 'three' ? 'three' : R.win === 'jackpot' ? 'jackpot' : 'pair'; if(R.win === 'jackpot') st.lamps = u < 4.4 ? 'gold' : 'on';
        const items = R.win === 'pair' ? 2 : 3; st.tray = R.tray ? Array.from({length:R.tray === 'coin' ? (R.win === 'pair' ? 3 : 5) : 1}, (_, j) => ({k:R.tray, p:seg(u, 2.7 + j * .16, 3.2 + j * .16)})) : [];
        if(R.win === 'jackpot') over += gearConf(seg(u, 2.6, 4.4), u);
        once('win', u, 2.6, () => { S1(R.win === 'pair' ? 'coinclink' : 'reveal', {p:1}); });
        banner = R.name;
      }
    }
    st.t = u; g._sig = null; g.innerHTML = FORTUNE.machine(st); ov.innerHTML = over;
    if(banner){ bn.innerHTML = `${banner}${R.sub ? `<small>${R.sub}</small>` : ''}`; bn.style.color = kind === 'boom' ? '#ff8a5a' : kind === 'nothing' ? '#b8a8a0' : '#ffe070'; bn.style.opacity = seg(u, 2.6, 2.9).toFixed(2); }
    requestAnimationFrame(step); }; requestAnimationFrame(step); });
  ov.remove(); bn.remove(); bg._anim = false; g._sig = null;
}
function fsApply(ev, h, f, kind){
  const R = FS_RES()[kind], tf = f.last;
  f.last = R.sub ? `${R.name} ${R.sub.replace(/^Take damage.*/, '')}`.trim() : R.name;
  if(R.gold){ h.gold += R.gold; floatText(h, `+${R.gold} Gold`, 'gold-f'); try { histGold(h, R.gold); } catch(x){} updateCounters(); }
  if(R.gem){ const sn = GXS(); h.gems.push(evGem(R.gem)); GXE(sn, {title:R.name, theme:'gold', col:'#f0c070'}); }
  if(R.cards){ ev.pend[h.id] = (ev.pend[h.id] || []).concat([{kind:'cards', keys:evSpecCards(h, R.cards === 'epic' ? 'epic' : R.cards), foil:false}]); }
  if(kind === 'jackpot'){ ev.pend[h.id] = (ev.pend[h.id] || []).concat([{kind:'cards', keys:evSpecCards(h, 'legendary'), foil:false}]); }
  if(R.boom){ const sn = GXS(); evHurt(h, Math.round(h.maxHp * .15)); f.boom = true; f.done = true; GXE(sn, {title:'Boom!', theme:'boom', notes:[`${h.name}: the Fortune Engine explodes`]}); }
  updateUnit(h); }
EV3_ACT.fortune = async (ev, a, h) => {
  if(a.op !== 'fpull' && a.op !== 'fwalk') return 'next';
  if(!h || h.dead || h.ally) return; const f = fsState(ev, h);
  if(f.done || f.busy || (ev.pend[h.id] || []).length) return;
  if(a.op === 'fwalk'){ f.done = true; f.last = f.n ? `walked away after ${f.n} pull${f.n === 1 ? '' : 's'}` : 'walked away'; updateUnit(h); return ev2HeroCheck(ev); }
  const price = FS.price(f.n + 1); if(h.gold < price) return;
  f.busy = true;
  h.gold -= price; try { histGold(h, -price); } catch(x){} floatText(h, `-${price} Gold`, 'dmg'); updateCounters(); updateUnit(h);
  f.n++;
  const syms = [0, 1, 2].map(() => FS.sym(f.n, rng())), kind = FS.eval(syms);
  try { await fsAnim(ev, h, f, syms, kind, Math.min(6, f.n - 1)); } catch(x){ console.error('fsAnim', x); }
  f.reels = syms.map(k => FORTUNE.symAt(k)); f.busy = false;
  fsApply(ev, h, f, kind);
  if(fx() && h.id !== ev2Sel.id && !mine(h.id)) toast(`${h.name}: ${FS_RES()[kind].name}`);
  return ev2HeroCheck(ev);
};
EV3_DONE.fortune = async ev => {
  const L = heroesAlive();
  if(L.every(x => fsState(ev, x).done)) return ev2Finish();
};

/* ====================================================================== Pawnbroker of Hours */
EV2.pawn = {name:'The Pawnbroker of Hours', biome:'citadel', ac:'#f0c070', mode:'hero', verb:'may pawn one thing',
  story:['A narrow shop is wedged between two clock towers. Behind an iron grille, an ancient automaton polishes a monocle, surrounded by shelves of pawned things: swords, rings, and a surprising number of left boots.',
    '"Leave something with me," it rattles, "and time will make it better. Interest is paid in hours, not gold. Do come back."'],
  rules:'Every hero may pawn one thing. It comes back after your next 4 fights, if you live that long.',
  opts:() => [
    {id:'card', icon:'pwCard', name:'Pawn a card', fx:'Leave a card with the pawnbroker. Its gems return to your bag. After your next 4 fights, it comes back upgraded.',
      off:h => h.deck.length <= MIN_DECK ? `Deck needs more than ${MIN_DECK} cards` : !h.deck.some(c => !c.upgraded && canUpgrade(c)) ? 'Already upgraded' : ''},
    {id:'gem', icon:'pwGem', name:'Pawn a gem', fx:"Leave a gem with the pawnbroker. After your next 4 fights, it comes back one tier higher. Prismatic gems can't be pawned.",
      off:h => !pawnGems(h).length ? 'No gem to pawn' : ''},
    {id:'leave', icon:'pwLeave', name:'Leave', fx:'Nothing to pawn today.'}]};
const pawnGems = h => { const L = []; for(const g of h.gems) if(gemOk(g)) L.push({g, c:null}); for(const c of h.deck) for(const g of (c.gems || [])) if(gemOk(g)) L.push({g, c}); return L; };
const pawnCardOk = c => !c.upgraded && canUpgrade(c);
EV3_PICK.pawn = (ev, h, o) => { if(o.id === 'card') ev.pend[h.id] = [{kind:'citPawnCard'}]; if(o.id === 'gem') ev.pend[h.id] = [{kind:'citPawnGem'}]; };
EV3_ACT.pawn = async (ev, a, h) => {
  if(a.op === 'citBack'){ if(h && (ev.pend[h.id] || []).length) backPick(ev, h); return; }
  if(a.op !== 'pawnCard' && a.op !== 'pawnGem') return 'next';
  const q = h && ev.pend[h.id] && ev.pend[h.id][0]; if(!h || h.dead || !q || h.pawn) return;
  const sn = GXS();
  if(a.op === 'pawnCard' && q.kind === 'citPawnCard'){
    const c = h.deck.find(x => x.id === a.card); if(!c || !pawnCardOk(c) || h.deck.length <= MIN_DECK) return;
    h.deck = h.deck.filter(x => x !== c); evGemsBack(h, c);
    c.gems = []; delete c.rune; h.pawn = {kind:'card', card:c, left:4};
  } else if(a.op === 'pawnGem' && q.kind === 'citPawnGem'){
    const it = pawnGems(h).find(x => x.g.id === a.gem); if(!it) return;
    if(it.c) it.c.gems = it.c.gems.filter(x => x !== it.g); else h.gems = h.gems.filter(x => x !== it.g);
    h.pawn = {kind:'gem', gem:{id:it.g.id, type:it.g.type, tier:it.g.tier, fleeting:!!it.g.fleeting}, left:4};
  } else return;
  ev.pend[h.id] = []; pawnSync(h);
  try { if(fx() && mine(h.id)) AUDIO.sfx('socket'); } catch(x){}
  GXE(sn, {title:'Pawned', theme:'gold', col:'#f0c070', notes:[`${h.name}: back after 4 fights`]});
  updateUnit(h); return ev2HeroCheck(ev);
};
/* Pfand: Status am Helden (pawnTicket, Zahl = verbleibende Kaempfe), Rueckgabe nach dem 4. Kampf */
const pawnSync = h => { if(!h || !h.hero || !h.status) return; if(h.pawn && h.pawn.left > 0) h.status.pawnTicket = h.pawn.left; else delete h.status.pawnTicket; };
{ const ico = b => `<svg width="16" height="18" viewBox="0 0 40 46">${b}</svg>`;
  SVG.cit_pawn = ico(`<path d="M20 2 V9" stroke="${O}" stroke-width="2.4" stroke-linecap="round"/><path d="M13 8 Q20 3 27 8" stroke="#d8c8a0" stroke-width="2" fill="none"/><path d="M8 12 H32 L36 18 V40 Q36 44 32 44 H8 Q4 44 4 40 V18Z" fill="#f2e6c4" stroke="${O}" stroke-width="2.6" stroke-linejoin="round"/><circle cx="20" cy="28" r="9.5" fill="#fffaf0" stroke="${O}" stroke-width="2.2"/><path d="M20 28 V21.5 M20 28 L25 31" stroke="${O}" stroke-width="2.2" stroke-linecap="round"/><circle cx="20" cy="28" r="1.8" fill="#c0602a"/><circle cx="11" cy="17" r="2" fill="#8a5a2a" stroke="${O}" stroke-width="1"/>`);
  STATUS.pawnTicket = {icon:'cit_pawn', locked:true, tip:(n, u) => { const p = u && u.pawn; return `Pawn Ticket ${n}: your pawned ${p && p.kind === 'gem' ? 'gem comes back one tier higher' : 'card comes back upgraded'} after ${n} more fight${n == 1 ? '' : 's'}.`; }};
  try { STATUS_LABEL.pawnTicket = 'Pawn Ticket'; } catch(x){}
  GLOSS_STATUS.push(['cit_pawn', 'Pawn Ticket', 'A card or gem left with the Pawnbroker of Hours. After the shown number of fights it comes back: a card upgraded, a gem one tier higher. Lost if the run ends before. Unremovable.']);
  try { KW_TERMS['Pawn Ticket'] = ['Pawn Ticket']; } catch(x){} }
{ const _sf = startFight; startFight = async function(){ try { heroList().forEach(pawnSync); } catch(x){} return _sf.apply(this, arguments); }; }
{ const _sr = startRound; startRound = async function(){ try { heroList().forEach(pawnSync); } catch(x){} return _sr.apply(this, arguments); }; }
{ const _vc = victory;
  victory = async function(){
    const r = await _vc.apply(this, arguments);
    try { if(!PREVIEW){ const sn = GXS(); const back = [];
      for(const h of heroList()){ const p = h.pawn; if(!p) continue; p.left--; delete h.status.pawnTicket;
        if(p.left <= 0){ h.pawn = null;
          if(p.kind === 'card'){ const c = p.card; if(canUpgrade(c)) c.upgraded = true; c.gems = []; h.deck.push(c); back.push(`${h.name}: ${cardName(c)} is back, upgraded`); }
          else { const g = gemUp(p.gem); h.gems.push(g); back.push(`${h.name}: ${gemTitle(g)}${g.prism ? ' (Prismatic!)' : ''}`); if(g.prism) floatText(h, 'Prismatic!', 'crit-f'); }
          updateUnit(h); } }
      if(back.length) GXE(sn, {title:'The pawnbroker pays interest', theme:'gold', col:'#f0c070', notes:back}); } } catch(x){ console.error('pawn back', x); }
    return r; }; }

/* ====================================================================== Replicator */
EV2.replicator = {name:'The Replicator', biome:'citadel', ac:'#b890ff', mode:'hero', verb:'may use the machine',
  story:['A machine the size of a wardrobe hums in an empty laboratory. Two glass chambers stand side by side, connected by a tangle of copper wire. A sign says: INSERT ORIGINAL. RECEIVE COPY. RESULTS MAY VARY.',
    'The left chamber is spotless. The right one is scorched black, and something inside it is still smoking.'],
  rules:'Every hero may use the machine once.',
  opts:() => [
    {id:'careful', icon:'rpCareful', name:'Careful copy', fx:'Pay 60 gold: copy a Common, Uncommon or Rare card. The copy has no gems and is not Foil.',
      off:h => h.gold < 60 ? 'Not enough gold' : !h.deck.some(repOkC) ? 'No card to copy' : ''},
    {id:'over', icon:'rpOver', name:'Overclocked copy', fx:'Copy any card, upgrades and Foil included (no gems). 25% chance the machine jams: you lose the original instead (its gems return to your bag).',
      off:h => h.deck.length <= MIN_DECK ? `Deck needs more than ${MIN_DECK} cards` : ''},
    {id:'recycle', icon:'rpRecycle', name:'Recycle', fx:'Remove a card from your deck and gain 25 gold.', off:h => h.deck.length <= MIN_DECK ? `Deck needs more than ${MIN_DECK} cards` : ''},
    {id:'leave', icon:'rpLeave', name:'Leave', fx:'Switch the machine off and go.'}]};
const repOkC = c => ['common', 'uncommon', 'rare'].includes(rarityOf(c)) && !(CARDS[c.key] || {}).token && (CARDS[c.key] || {}).type !== 'curse';
EV3_PICK.replicator = (ev, h, o) => { const k = {careful:'citRepC', over:'citRepO', recycle:'citRepR'}[o.id]; if(k) ev.pend[h.id] = [{kind:k}]; };
{ const _hp = ev2HeroPick;                                         // Leave: Maschine schaltet ab (nur Optik, vor dem Abschluss abgewartet)
  ev2HeroPick = async function(ev, h, o){ if(ev && ev.type === 'replicator' && o && o.id === 'leave' && fx() && mine(h.id)){ try { await citRepAnim('leave', h, null); } catch(x){ console.error('rep anim', x); } } return _hp.apply(this, arguments); }; }
EV3_ACT.replicator = async (ev, a, h) => {
  if(a.op === 'citBack'){ if(h && (ev.pend[h.id] || []).length) backPick(ev, h); return; }
  if(a.op !== 'repCard') return 'next';
  const q = h && ev.pend[h.id] && ev.pend[h.id][0]; if(!h || h.dead || !q) return;
  const c = h.deck.find(x => x.id === a.card); if(!c) return;
  const sn = GXS();
  if(q.kind === 'citRepR'){
    if(h.deck.length <= MIN_DECK) return;
    if(fx() && mine(h.id)){ const snap = {...JSON.parse(JSON.stringify(c)), gems:(c.gems || []).map(g => ({...g}))}; ev.pend[h.id] = []; try { await citRepAnim('recycle', h, snap); } catch(x){ console.error('rep anim', x); } ev.pend[h.id] = [q]; }
    const rc = evRemoveCard(h, c.id); if(!rc) return; h.gold += 25; floatText(h, '+25 Gold', 'gold-f'); try { histGold(h, 25); } catch(x){} updateCounters();
    ev.pend[h.id] = []; GXE(sn, {title:'Recycled', theme:'gold', col:'#b890ff'});
    updateUnit(h); return ev2HeroCheck(ev);
  }
  const careful = q.kind === 'citRepC'; if(!repOkAny(c)) return;
  if(careful && (h.gold < 60 || !repOkC(c))) return;
  if(!careful && h.deck.length <= MIN_DECK) return;
  ev.pend[h.id] = [];
  const fail = !careful && rng() < .25;
  const kind = careful ? 'careful' : fail ? 'fail' : 'ok';
  if(careful){ h.gold -= 60; floatText(h, '-60 Gold', 'dmg'); try { histGold(h, -60); } catch(x){} updateCounters(); }
  const snap = {...JSON.parse(JSON.stringify(c)), gems:(c.gems || []).map(g => ({...g}))};
  if(fx() && mine(h.id)){ try { await citRepAnim(kind, h, snap); } catch(x){ console.error('rep anim', x); } }
  if(fail){ const rc = evRemoveCard(h, c.id); if(!rc){ h.deck = h.deck.filter(x => x !== c); evGemsBack(h, c); } }
  else { const cp = cardCopy(c, careful ? {foil:false, djVanish:false} : {}); if(careful){ delete cp.djVanish; } h.deck.push(cp); }
  GXE(sn, {title:fail ? 'The machine jams!' : careful ? 'A careful copy' : 'Overclocked copy', theme:fail ? 'boom' : 'gold', col:fail ? '#ff8a5a' : '#b890ff', notes:fail ? ['The original is lost, its gems return to your bag'] : []});
  updateUnit(h); return ev2HeroCheck(ev);
};

/* Counter Punch (Knockout) und Rune Forge gibt es genau einmal: nie kopieren oder recyceln */
function repOkAny(c){ const d = cardD(c); return !d.punchCard && !d.noRemove; }
/* ====================================================================== Gemeinsame Auswahl-Fenster (Pawnbroker, Replicator) */
const CLAIM = {
  citPawnCard:{title:h => `${h.name}: pawn a card`, hint:'Click a card to leave it with the pawnbroker. Its gems return to your bag. Cards that are already upgraded cannot be pawned.', ok:pawnCardOk, off:'Already upgraded', op:'pawnCard'},
  citPawnGem:{title:h => `${h.name}: pawn a gem`, hint:'Click a gem to leave it with the pawnbroker. Gems socketed in a card leave the card. Prismatic gems cannot be pawned.', gems:true},
  citRepC:{title:h => `${h.name}: careful copy (60 gold)`, hint:'Click a Common, Uncommon or Rare card to copy it. The copy has no gems and is not Foil.', ok:repOkC, off:'Epic or Legendary', op:'repCard'},
  citRepO:{title:h => `${h.name}: overclocked copy`, hint:'Click any card to copy it, upgrades and Foil included. 25% chance the machine jams and eats the original.', ok:() => true, op:'repCard'},
  citRepR:{title:h => `${h.name}: recycle a card`, hint:'Click a card to remove it from your deck. Its gems return to your bag. You gain 25 gold.', ok:repOkAny, off:'Cannot be removed', op:'repCard'},
};
const _claimHTML = ev2ClaimHTML;
ev2ClaimHTML = function(ev){
  const h = evMyHeroes().find(x => (ev.pend[x.id] || []).length), c = h && ev.pend[h.id][0], D = c && CLAIM[c.kind];
  if(!D) return _claimHTML.apply(this, arguments);
  let body;
  if(D.gems){
    const L = pawnGems(h), bag = L.filter(x => !x.c), soc = L.filter(x => x.c);
    const btn = x => `<button class="cit-gbtn b-no" data-g="${x.g.id}">${gemTileHTML(x.g)}${x.c ? `<small>In <b>${cardName(x.c)}</b></small>` : ''}</button>`;
    body = `<div class="cit-gems">${bag.length ? `<h3>In your bag</h3><div class="cit-grow">${sortGems(bag.map(x => x.g)).map(g => btn(bag.find(x => x.g === g))).join('')}</div>` : ''}${soc.length ? `<h3>Socketed in cards</h3><div class="cit-grow">${soc.map(btn).join('')}</div>` : ''}</div>`;
  } else body = `<div class="cgrid cit-cgrid" data-h="${h.id}"></div>`;
  return `<div class="evm ev2-claim cit-claim"><div class="evm-head"><div><div class="evx-kicker">${EV2[ev.type].name}</div><h2>${D.title(h)}</h2></div><button class="evx-btn" id="citBack">Back</button></div>
    <p class="evx-note">${D.hint}</p><div class="evm-scroll">${body}</div></div>`;
};
const _bind = ev2Bind;
ev2Bind = function(ev){
  const r = _bind.apply(this, arguments);
  try {
    const h = evMyHeroes().find(x => (ev.pend[x.id] || []).length), c = h && ev.pend[h.id][0], D = c && CLAIM[c.kind]; if(!D) return r;
    const send = o => { if(!busy()) dispatch({t:'ev', h:h.id, ...o, op:o.op}); };
    const bk = roomScreen.querySelector('#citBack'); if(bk) bk.onclick = () => send({t:'ev', op:'citBack'});
    if(D.gems) roomScreen.querySelectorAll('.cit-gbtn').forEach(b => b.onclick = () => send({op:'pawnGem', gem:+b.dataset.g}));
    else { const grid = roomScreen.querySelector('.cit-cgrid'); if(grid) grid.innerHTML = '';   // 10.12.: bei unverändertem HTML nicht doppelt füllen
      if(grid) sortCards(h.deck).forEach(card => { const ok = D.ok(card) && !(c.kind === 'citPawnCard' && h.deck.length <= MIN_DECK);
        const w = document.createElement('div'); w.className = 'ev-card'; const el = makeCard(card); w.appendChild(el);
        if(ok){ el.classList.add('pickable'); el.onclick = () => send({op:D.op, card:card.id}); }
        else { el.style.opacity = .45; w.insertAdjacentHTML('beforeend', `<div class="evbtns"><span class="keys">${D.off}</span></div>`); }
        grid.appendChild(w); });
      roomScreen.querySelectorAll('.cit-cgrid .card').forEach(x => { try { fitCardDesc(x); } catch(e){} }); }
  } catch(x){ console.error('citBind', x); }
  return r; };

/* ====================================================================== Steam Tram */
const TRAM_VOTES = () => [
  {id:'ride', icon:'trRide', name:'Ride inside', lines:['All heroes heal 15% of their max HP.', 'The tram carries you past the next room on the map: you skip it, and its reward.']},
  {id:'tunnel', icon:'trTunnel', name:'Tunnel!', lines:['Climb onto the roof. Every hero takes damage equal to 10% of their max HP.', 'Then fight The Conductor. Victory: Elite rewards.']},
  {id:'leave', icon:'trLetGo', name:'Let it go', lines:['The tram leaves without you.']}];
EV2.tram = {name:'The Steam Tram', biome:'citadel', ac:'#f0c070', mode:'vote', caution:['leave', 'ride', 'tunnel'],
  story:["A steam tram screeches to a halt beside you, its brass bell clanging. The driver's seat is empty, but the doors hiss open all the same.",
    "On the roof, a tall figure in a conductor's cap stands perfectly still, a lantern where its head should be. Far ahead, the tracks vanish into a tunnel. The tram will not wait long. It never does."],
  rules:'The group votes. Every option affects the whole team.'};
EV2_VOTES.tram = TRAM_VOTES;
/* Tunnel-Effekt (nur Anzeige, Zustand aendert der Aufrufer): Dauer bis zum Aufprall ~2.3 s, danach Ausblenden */
function tramFx(){
  if(!fx()) return 0;
  const L = document.createElement('div'); L.className = 'cit-tunnel'; L.style.cssText = 'position:fixed;inset:0;z-index:9000;pointer-events:none;overflow:hidden';
  const rnd = seed => { let s = seed >>> 0; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }; const f1 = v => (+v).toFixed(1);
  const R = rnd(808); let streaks = '', sparks = '';
  for(let i = 0; i < 26; i++){ const a = R() * Math.PI * 2, r0 = 60 + R() * 120, r1 = 700 + R() * 300; streaks += `<path d="M${f1(640 + Math.cos(a) * r0)} ${f1(360 + Math.sin(a) * r0)} L${f1(640 + Math.cos(a) * r1)} ${f1(360 + Math.sin(a) * r1)}" stroke="${R() < .3 ? '#ffb070' : '#f4e8d8'}" stroke-width="${f1(1.5 + R() * 3)}" opacity="${f1(.25 + R() * .4)}"/>`; }
  for(let i = 0; i < 18; i++) sparks += `<circle class="ct-sp" cx="${f1(560 + R() * 160)}" cy="${f1(90 + R() * 40)}" r="${f1(1.5 + R() * 2.5)}" fill="${R() < .5 ? '#fff6b0' : '#ff9a3a'}" style="--dx:${f1((R() - .5) * 700)}px;--dy:${f1(200 + R() * 500)}px;animation-delay:${f1(R() * .5)}s"/>`;
  const arch = `<g class="ct-arch"><path d="M-400 900 V360 Q-400 -260 640 -260 Q1680 -260 1680 360 V900 H1480 V380 Q1480 -120 640 -120 Q-200 -120 -200 380 V900Z" fill="#4a2418" stroke="${O}" stroke-width="10"/>
    ${Array.from({length:13}, (_, i) => { const a = Math.PI + i / 12 * Math.PI; return `<path d="M${f1(640 + Math.cos(a) * 840)} ${f1(380 + Math.sin(a) * 640)} L${f1(640 + Math.cos(a) * 1040)} ${f1(380 + Math.sin(a) * 640 * 1.2)}" stroke="${O}" stroke-width="6"/>`; }).join('')}</g>`;
  L.innerHTML = `<style>.cit-tunnel .ct-dark{position:absolute;inset:0;background:radial-gradient(circle at 50% 52%,rgba(8,3,2,.72) 0,rgba(10,4,2,.88) 30%,#050202 62%);opacity:0;animation:ctDark 2.6s ease-in-out forwards}
@keyframes ctDark{0%{opacity:0}22%{opacity:.35}34%{opacity:1}78%{opacity:1}100%{opacity:0}}
.cit-tunnel svg{position:absolute;inset:0;width:100%;height:100%}
.cit-tunnel .ct-arch{transform-origin:640px 380px;transform:scale(.18);opacity:0;animation:ctArch .95s cubic-bezier(.55,0,.9,.6) .1s forwards}
@keyframes ctArch{0%{transform:scale(.18);opacity:0}15%{opacity:1}100%{transform:scale(2.6);opacity:1}}
.cit-tunnel .ct-str{opacity:0;animation:ctStr 1.5s linear .9s forwards}@keyframes ctStr{0%{opacity:0}15%{opacity:1}80%{opacity:1}100%{opacity:0}}
.cit-tunnel .ct-sp{opacity:0;animation:ctSp .9s ease-out 1.1s forwards}@keyframes ctSp{0%{opacity:1;transform:translate(0,0)}100%{opacity:0;transform:translate(var(--dx),var(--dy))}}
.cit-tunnel .ct-light{position:absolute;inset:0;background:radial-gradient(circle at 50% 50%,rgba(255,220,160,.55),rgba(255,220,160,0) 45%);opacity:0;animation:ctLight .7s ease-out 2.25s forwards}
@keyframes ctLight{0%{opacity:0}30%{opacity:1}100%{opacity:0}}</style>
    <div class="ct-dark"></div><svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice"><g class="ct-str">${streaks}</g>${arch}${sparks}</svg><div class="ct-light"></div>`;
  document.body.appendChild(L);
  const shake = () => roomScreen.animate([{transform:'translate(0,0)'}, {transform:'translate(-5px,3px)'}, {transform:'translate(4px,-3px)'}, {transform:'translate(-3px,-2px)'}, {transform:'translate(0,0)'}], {duration:420, iterations:3});
  try { AUDIO.sfx('whoosh', {p:.8}); AUDIO.sfx('rumble', {p:.7}); try { citSfx('steam'); } catch(x){} } catch(e){}
  setTimeout(shake, 950); setTimeout(() => L.remove(), 3300);
  return 2300;
}
EV3_RESOLVE.tram = async (ev, v) => {
  if(v === 'leave'){ GXE(GXS(), {title:'The tram rolls on without you', theme:'steam'}); return ev2Finish(); }
  if(v === 'ride'){
    const sn = GXS(); for(const h of heroList()) evHeal(h, .15);
    S.tramSkip = true;
    GXE(sn, {title:'All aboard', theme:'heal', notes:['The tram carries you past the next room']});
    return ev2Finish();
  }
  if(v === 'tunnel'){
    const t = tramFx(); if(t) await wait(t);
    const sn = GXS(); for(const h of heroList()) evHurt(h, Math.round(h.maxHp * .1));
    GXE(sn, {title:'Through the tunnel', theme:'steam'}); if(t) await wait(900);
    await banner('The Conductor', 'He keeps the timetable. Mind your heads.', 1500);
    return ev2Fight({ev:'tram', list:[{be:'conductor'}], special:{name:'The Conductor', desc:(BE.conductor || {}).desc || ''}, elite:true});
  }
};
EV3_AFTER.tram = () => { try { setBiomeBg(S.biome); } catch(x){} };
/* Ride inside: der naechste normale Raum auf dem gewaehlten Weg wird uebersprungen (nie Elite, Boss, Pflichtraum) */
{ const _er = enterRoom;
  enterRoom = async function(type){
    if(S.tramSkip && type === 'normal' && !S.mapForced){
      S.tramSkip = false; S.mapVote = {};
      S.room++; S.sinceElite = (S.sinceElite || 0) + 1; S.lastRoom = 'normal'; S.sinceShop = (S.sinceShop ?? 9) + 1;
      try { if(!PREVIEW && S.rs) (S.rs.ol = S.rs.ol || []).push(S.room); } catch(x){}
      updateRoomLabel();
      await banner('The tram rolls on', 'You skip a room, and its reward.', 1500);
      return enterMap();
    }
    return _er.apply(this, arguments); }; }
{ const _em = enterMap; enterMap = function(){ const r = _em.apply(this, arguments); try { if(S.phase === 'map' && S.tramSkip && !PREVIEW && !FASTFWD && S._tramHint !== S.room){ S._tramHint = S.room; toast('Tram ticket: the next regular room is skipped.'); } } catch(x){} return r; }; }
{ const _rr = resetRunState; resetRunState = function(){ S.tramSkip = false; S._tramHint = null; return _rr.apply(this, arguments); }; }
{ const _cb = chooseBiome; chooseBiome = function(){ S.tramSkip = false; return _cb.apply(this, arguments); }; }

return {FS, FS_RES, fsApply, gemUp, pawnGems, mult};
})();
