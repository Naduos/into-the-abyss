/* ===== Power-/Diener-Karten: alle Wirkzahlen (gelb) reagieren auf Edelsteine (12.12.) =====
   Bisher standen die Zahlen mehrwertiger Power-Karten fest im Effekt-Code ("(lvl >= 2 ? 7 : 5) * bcp") und im Text.
   Jetzt sind es echte Datenwerte der Karte (ax.pw_<statusKey>_<id>), damit laufen sie durch dieselbe Kette wie jede andere gelbe Zahl:
   Upgrade (up.ax-Delta) -> Foil (FOIL_FIELDS) -> flache Gems (Value/Protection/Poison/Burn/Ice über GEM_FLEX) -> Status-%-Gems (Bolster/Malice/Equilibrium)
   -> Blood Pact/Opener/Gamble (gmvMap/gmvBoost/gmvScale). Beim Ausspielen speichert die Karte die fertigen Werte je Kopie im Buff (bcl[key][i].pv),
   der Effekt-Code liest sie mit pwv(u, key, id) (Summe über alle Kopien, Kopien stapeln wie bisher, Foil steckt schon im Wert).
   Text: Vorlage mit {id} (Wirkzahl, gelb, grün wenn vom Grundwert verschieden) und {#N} (feste Zahl: Schwelle/Dauer/Obergrenze, gelb, nie von Gems verändert).
   Arten (kind): dmg, block, heal, poison, burn, ice, buff, res, debuff, self, pct (Prozent, nie über 100), energy, draw, gold. */
const PW = {}, PWK = {};
const PW_GMV = {dmg:'dmg', block:'block', heal:'heal', poison:'poison', burn:'burn', ice:'debuff', buff:'buff', res:'res', debuff:'debuff', self:'self', pct:'pct', energy:'energy', draw:'draw', gold:'gold'};
const PW_FLEX = {dmg:'dmg', block:'blk', poison:'pois', burn:'burn', ice:'ice'};
const pwName = (key, id) => (PWK[key] && PWK[key].vals[id] && PWK[key].vals[id][3]) || `pw_${key}_${id}`;
function pwReg(kind, name){
  const add = L => { if(Array.isArray(L) && !L.includes(name)) L.push(name); };
  if(kind === 'fix') return;                                   // Schwelle/feste Zahl: nie von Gems oder Foil verändert (nur Upgrade)
  if(kind === 'dur'){ add(FOIL_FIELDS.ax); return; }           // Dauer in Zügen: Gems ändern sie nicht, Foil schon
  add(GMV_NAMES[PW_GMV[kind]]);
  if(PW_FLEX[kind]) add(GEM_FLEX[PW_FLEX[kind]].fields);
  if(kind === 'heal') add(C3_VAL_HEAL_AX);
  add(FOIL_FIELDS.ax);
  if(kind === 'pct') FOIL_PCT.add(name);
}
/* vals: {id:[kind, Grundwert, Upgradewert]}; tpl: Kartentext mit {id}/{#N}; opt.tip: Tooltip-Vorlage (Standard: Kartentext), opt.label */
function pwDef(card, key, vals, tpl, opt){
  const d = CARDS[card]; if(!d) return;
  const P = PW[card] = PWK[key] = {card, key, vals, tpl, ...(opt || {})};
  d.ax = {...(d.ax || {})}; const upAx = {};
  for(const id in vals){ const [kind, b, u, alias] = vals[id], nm = alias || pwName(key, id); if(!alias){ d.ax[nm] = b; if(u != null && u !== b) upAx[nm] = u - b; } pwReg(kind, nm); }
  if(!P.keepFlex) for(const f in GEM_FLEX) GEM_FLEX[f].buffs = GEM_FLEX[f].buffs.filter(k => k !== key);   // Wert steckt jetzt in den Slots, nicht mehr in der Status-Zahl
  d.up = {...(d.up || {})}; if(Object.keys(upAx).length) d.up.ax = {...(d.up.ax || {}), ...upAx};
  if(d.buff){ const enc = String(tpl).replace(/\{#(\d+)\}/g, (m, n) => '{#' + n.split('').map(x => 'abcdefghij'[x]).join('') + '}');   // feste Zahlen ohne Ziffern im Vorlagentext (Altcode ersetzt Ziffern per Regex)
    P.tpl = enc; d.buffText = enc; d.buffTextUp = enc; }
  if(P.noPb) delete d.ax.pbBlk;
  try { GMV_BUFF_NO.push(key); GM4_BUFF_NO.add(key); } catch(e){}
  GMV_C = null; try { gmvShareGm4(GM4_B, GM4_D); } catch(e){}
  try { const S0 = STATUS[key]; if(S0 && (P.tip !== false)){ const lab = P.label || (STATUS_LABEL[key] || d.name);
    S0.tip = (n, u) => `${lab} (${P.tipKind || 'buff'}): ${pwFill(P.tip || tpl, u && u.status && u.status[key] ? (id => pwv(u, key, id)) : (id => pwBase(P, id, n)), P, true)}`; } } catch(e){}
}
/* Diener-Karten: Wirkzahl des Dieners (atk = Schaden/Heilung, blk/blkO = Block für sich/andere) als Datenwert der Karte */
function pwDefSummon(card, vals){
  const d = CARDS[card]; if(!d || !d.summon) return;
  const key = 'sv_' + card, P = PW[card] = PWK[key] = {card, key, vals, summon:true};
  d.ax = {...(d.ax || {})}; const upAx = {};
  for(const id in vals){ const [kind, b, u] = vals[id], nm = pwName(key, id); d.ax[nm] = b; if(u != null && u !== b) upAx[nm] = u - b; pwReg(kind, nm); }
  d.up = {...(d.up || {})}; if(Object.keys(upAx).length) d.up.ax = {...(d.up.ax || {}), ...upAx};
  GMV_C = null; try { gmvShareGm4(GM4_B, GM4_D); } catch(e){}
}
function svTextPv(key, up, s){
  const d = SERVANTS[key], x = s && s.ax || {};
  const g = id => { for(const k in x) if(k.startsWith('pw_sv_') && k.endsWith('_' + id)) return x[k]; return null; };
  const A = g('atk'), B = g('blk'), O = g('blkO');
  if(A == null && B == null) return svText(key, up);
  const b = (v, base) => `<b${v !== base ? ' class="up"' : ''}>${v}</b>`;
  return d.text.replace('{a}', b(A == null ? d.atk : A, d.atk)).replace('{b}', b(B == null ? d.blk : B, d.blk)).replace('{o}', b(O == null ? d.blkO : O, d.blkO));
}
function pwBase(P, id, lvl){ const [kind, b, u] = P.vals[id]; return lvl >= 2 && u != null ? u : b; }
/* Wert aus allen Kopien (Summe); ohne gespeicherten Wert (alter Spielstand, Radius-Kopie) Grund-/Upgradewert nach Stufe */
function pwv(u, key, id){
  const P = PWK[key]; if(!P || !u || !u.status || !u.status[key]) return 0;
  const L = u.bcl && u.bcl[key]; let sum = 0;
  if(L && L.length){ for(const e of L) sum += e.pv && e.pv[id] != null ? e.pv[id] : Math.round(pwBase(P, id, e.n || 1) * (e.foil || 1)); }
  else sum = Math.round(pwBase(P, id, u.status[key]) * Math.max(1, bcp(u, key)));
  return sum; }
const pwvm = (u, key, id, f) => Math.round(pwv(u, key, id) * (f == null ? 1 : f));
/* Text: {id} = Wert (Prozent mit %), {#N} = feste Zahl, {S:id} = "s" wenn Wert != 1, {~id} = Wort aus P.words, {?id:Text} = Text nur wenn Wert > 0; plain: ohne Auszeichnung (Tooltip) */
function pwFill(tpl, get, P, plain){
  const b = (v, id) => plain ? String(v) : `<b${P.vals[id] && v !== P.vals[id][1] ? ' class="up"' : ''}>${v}</b>`;
  let t = String(tpl);
  for(let i = 0; i < 3; i++) t = t.replace(/\{\?(\w+):((?:[^{}]|\{[^{}]*\})*)\}/g, (m, id, body) => P.vals[id] && get(id) > 0 ? body : '');
  return t.replace(/\{(#|S:|~)?(\w+)\}/g, (m, k, id) => {
    if(k === '#'){ const n = /^[a-j]+$/.test(id) ? id.split('').map(x => 'abcdefghij'.indexOf(x)).join('') : id; return plain ? n : `<b>${n}</b>`; }
    if(!P.vals[id]) return m;
    const v = get(id);
    if(k === 'S:') return v === 1 ? '' : 's';
    if(k === '~'){ const w = (P.words && P.words[id] && P.words[id][v]) || v; return plain ? String(w) : `<b${v !== P.vals[id][1] ? ' class="up"' : ''}>${w}</b>`; }
    return b(v, id) + (P.vals[id][0] === 'pct' ? '%' : ''); }); }
{ const _cdP = cardDesc; cardDesc = function(c){
    let out = _cdP.apply(this, arguments);
    try { const P = c && PW[c.key]; if(P && typeof out === 'string' && out.indexOf('{') >= 0){ const x = stats(c).ax || {};
        out = pwFill(out, id => x[pwName(P.key, id)], P); } } catch(e){ console.error(e); }
    return out; }; }
/* stats: fertige Werte für den Buff (werden beim Ausspielen je Kopie gespeichert) */
{ const _stP = stats; stats = function(c){ const s = _stP.apply(this, arguments);
    try { const P = c && PW[c.key]; if(P && P.summon && s && s.summon && s.ax){ const pv = {}; for(const id in P.vals) pv[id] = s.ax[pwName(P.key, id)] || 0; s.summonPv = pv; } if(P && s && s.buff && s.ax){ const pv = {}; for(const id in P.vals) pv[id] = s.ax[pwName(P.key, id)] || 0; s.buff = {...s.buff, pv}; if(P.nSlot && pv[P.nSlot] > 0) s.buff.n = pv[P.nSlot]; } } catch(e){}
    return s; }; }
{ const _baP = buffApply; buffApply = function(u, key, n, foil, pv){ const r = _baP.apply(this, arguments);
    try { if(pv && u && u.bcl && u.bcl[key] && u.bcl[key].length) u.bcl[key][u.bcl[key].length - 1].pv = {...pv}; } catch(e){}
    return r; }; }

/* ---------- Karten (Status-Key, Werte [Art, Grundwert, Upgradewert, (Alias-ax-Feld)], Text) ---------- */
pwDef('retribincarn', 'retInc', {more:['pct', 50, 75], thorn:['buff', 5, 7]},
  'Whenever you gain Thorns, gain {more} more. Your Thorns deal double damage. Gain {thorn} Thorns at the start of each turn.',
  {tip:'+{more} Thorns gained, Thorns deal double damage, +{thorn} Thorns at the start of each turn.'});
pwDef('celestialfort', 'celFort', {block:['block', 10, 15], thorn:['buff', 3, 5]},
  'Whenever you Taunt, ALL heroes gain {block} Block. Whenever you gain Block, gain {thorn} Thorns.', {noPb:1});
pwDef('gcolosseum', 'colChamp', {block:['block', 10, 15], dmg:['dmg', 10, 15]},
  'Whenever you kill an enemy: gain {block} Block, your next Attack deals +{dmg} damage.', {noPb:1});
pwDef('sleepingeyes', 'sleepingeyes', {dream:['debuff', 1, 1], draw:['draw', 1, 1], energy:['energy', 0, 1]},
  'Your attacks give enemies with Dream {dream} more Dream. Every Nightmare draws you {draw} card{S:draw}{?energy: and gives {energy} Energy}.');
pwDef('plagueengine', 'plagueEng', {poison:['poison', 3, 5], bonus:['poison', 2, 4]},
  'At the end of your turn, each Poisoned enemy gains {poison} Poison (+{bonus} more if you are Poisoned).', {nSlot:'poison'});
pwDef('heartvenom', 'heartVenom', {self:['self', 1, 1], thr:['fix', 10, 8], energy:['energy', 2, 3], draw:['draw', 2, 3]},
  'Poisoning an enemy poisons you by {self}. At {thr} self-inflicted Poison: use it up, gain {energy} Energy, draw {draw}.');
pwDef('selfmutation', 'toxmut', {dmg:['dmg', 2, 3], thr:['fix', 10, 8, 'mutThr']},
  'When Poison is applied to you: +{dmg} damage per hit. {thr} self-inflicted Poison: double damage.', {nSlot:'dmg'});
pwDef('avatarel', 'avatarEl', {burn:['burn', 2, 3], ice:['ice', 2, 3], every:['fix', 3, 2]},
  'Fire cards apply {burn} more Burn, Ice cards {ice} more Ice, and every {~every} Lightning card gains +{#1} hit.', {words:{every:{3:'3rd', 2:'2nd'}}});
pwDef('avatarguard', 'guardAvatar', {turns:['dur', 1, 2], more:['pct', 50, 75], thorn:['buff', 5, 8], heal:['heal', 5, 8]},
  'Taunts last {turns} turn{S:turns} longer. Gain {more} more Block. Whenever an ally takes damage, gain {thorn} Thorns. When hit, heal {heal} HP.');
pwDef('unbreakfaith', 'unbreak', {block:['block', 15, 20], thorn:['buff', 10, 15]},
  'Whenever you fall below {#50}% HP (once per turn): gain {block} Block and {thorn} Thorns.', {noPb:1});
pwDef('gking', 'kingArena', {dmg:['dmg', 2, 3], block:['block', 3, 5], energy:['energy', 1, 2]},
  'Gaining Block gives your next Attack +{dmg} damage. Dealing Attack damage gives {block} Block. Kills give {energy} Energy.', {noPb:1});
pwDef('gmaster', 'moc', {every:['fix', 3, 2], dmg:['dmg', 10, 10]},
  'Every {~every} Attack you play gains Crit and +{dmg} damage.', {words:{every:{3:'third', 2:'second'}}});
pwDef('lastdrop', 'lastDrop', {heal:['heal', 15, 25], energy:['energy', 2, 3], ls:['pct', 10, 15]},
  'Once per turn, when you fall below {#25}% HP: remove all Bleed, heal {heal} HP and gain {energy} Energy. Attacks gain Lifesteal {ls}.');

/* Barbarian, Gladiator, Nightfighter, Tidecaller */
pwDef('bunstoppable', 'unstop', {energy:['energy', 1, 2], dmg:['dmg', 8, 12]},
  'The first time each turn you fall below {#25}% HP: gain {energy} Energy, your next Attack gains +{dmg} damage.');
pwDef('endlessfury', 'endlessfury', {dmg:['dmg', 3, 4], energy:['energy', 1, 1]},
  'Every time you lose HP, your next Attack gains +{dmg} damage. The first time each turn you fall below {#25}% HP: gain {energy} Energy.');
pwDef('berserkheart', 'bheart', {energy:['energy', 1, 2]},
  'Below {#50}% HP: gain {energy} Energy at the start of each turn.');
pwDef('unbound', 'unbound', {lo50:['pct', 25, 40], lo25:['pct', 50, 75]},
  'Below {#50}% HP, your Attacks deal +{lo50} damage. Below {#25}% HP, +{lo25} instead.');
pwDef('gunbchamp', 'unbChamp', {block:['block', 20, 30], energy:['energy', 1, 2]},
  'The first time each turn you fall below {#50}% HP: gain {block} Block and {energy} Energy.', {noPb:1});
pwDef('pyramid', 'pyramid', {energy:['energy', 1, 1], owed:['debuff', 5, 5]},
  'Gain {energy} Energy at the start of each of your turns. Every enemy gets {owed} Deserves a Beating each turn.');
pwDef('stockgenius', 'stockgenius', {gold:['gold', 3, 3], cap:['fix', 30, 45]},
  '+{gold} Gold per cashed-in Deserves a Beating stack (max {cap}).');
pwDef('heartabyss', 'heartabyss', {pct:['pct', 50, 50]},
  'Drowned Spawns also deal {pct} of their attack to ALL enemies.');
pwDefSummon('summonspawn', {atk:['dmg', 7, 9]});
pwDefSummon('spawnbrood', {atk:['dmg', 7, 9]});
pwDefSummon('summonhealer', {atk:['heal', 2, 3]});
pwDefSummon('summonguardian', {blk:['block', 6, 8], blkO:['block', 2, 3]});
pwDefSummon('broodmother', {blk:['block', 6, 8], blkO:['block', 2, 3]});
pwDefSummon('summonassassin', {atk:['dmg', 10, 13]});
pwDefSummon('summonleviathan', {atk:['dmg', 14, 18]});
pwDefSummon('summonexploder', {atk:['dmg', 24, 30]});
pwDefSummon('summonsleeper', {atk:['dmg', 10, 13]});
