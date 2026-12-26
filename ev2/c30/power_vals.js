/* ===== Power-/Diener-Karten: alle Wirkzahlen (gelb) reagieren auf Edelsteine (12.12.) =====
   Bisher standen die Zahlen mehrwertiger Power-Karten fest im Effekt-Code ("(lvl >= 2 ? 7 : 5) * bcp") und im Text.
   Jetzt sind es echte Datenwerte der Karte (ax.pw_<statusKey>_<id>), damit laufen sie durch dieselbe Kette wie jede andere gelbe Zahl:
   Upgrade (up.ax-Delta) -> Foil (FOIL_FIELDS) -> flache Gems (Value/Protection/Poison/Burn/Ice über GEM_FLEX) -> Status-%-Gems (Bolster/Malice/Equilibrium)
   -> Blood Pact/Opener/Gamble (gmvMap/gmvBoost/gmvScale). Beim Ausspielen speichert die Karte die fertigen Werte je Kopie im Buff (bcl[key][i].pv),
   der Effekt-Code liest sie mit pwv(u, key, id) (Summe über alle Kopien, Kopien stapeln wie bisher, Foil steckt schon im Wert).
   Text: Vorlage mit {id} (Wirkzahl, gelb, grün wenn vom Grundwert verschieden) und {#N} (feste Zahl: Schwelle/Dauer/Obergrenze, gelb, nie von Gems verändert).
   Arten (kind): dmg, block, heal, poison, burn, ice, buff, res, debuff, self, pct (Prozent, nie über 100), energy, draw, gold. */
const PW = {}, PWK = {};
const PW_GMV = {dmg:'dmg', block:'block', heal:'heal', poison:'poison', burn:'burn', ice:'debuff', buff:'buff', cnt:'cnt', res:'res', debuff:'debuff', self:'self', pct:'pct', energy:'energy', draw:'draw', gold:'gold'};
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
/* Gelbe Zahlen für Power-Karten mit n-Verknüpfung (erzeugt aus Gem-Probe 12.12.): Kartenschlüssel -> die 10 Zeichen vor der Zahl */
const PW_YEL = {"safetynet": ["ght: Gain "], "comeatme": ["emy gains "], "deepmark": ["ion, gain "], "abyssalbinding": ["s 0, gain "], "eldritchrestraint": ["s 0, gain "], "regaincontrol": ["urn: gain "], "embracevoid": ["ity, deal "], "hourawakening": ["rns, deal "], "nicesuit": ["ght: Gain "], "fatpurse": ["ght: Gain "], "richespower": ["ead (max +"], "goldenempire": ["ght: Gain "], "huntersmark": ["acks deal "], "venomtol": ["ned, heal "], "venomlord": ["its apply "], "abyssinstinct": ["it gains +"], "awakening": ["g One (2× "], "abysscommander": ["mon gain +"], "abyssmutation": ["it gains +"], "infcircuit": ["ame enemy "], "stormengine": ["ht: Every "], "thermalshock": ["lso apply "], "spiritwolf": ["ard, deal "], "plaguegarden": ["ns, apply "], "weboflife": ["LL heroes "], "heartforest": [" and gain ", "roes heal "], "unrelenting": ["ck gains +"], "bloodrage": ["cks gain +"], "soakedfrenzy": ["ck gains +"], "ironless": [" you take "], "unquenchable": ["reased by "], "avatarrage": [" Attacks +"], "retribaura": ["orns deal "], "thornedhalo": [" equal to "], "divinebastion": ["rself for "], "gveteran": ["rn deals +"], "gironglad": ["ck gains +"], "gendurance": ["ock, gain "], "gcounterhit": ["hit, deal "], "dmtouched": ["ou: apply "], "bottomless": ["ght: Gain "], "sgmetronome": ["ght: Gain "], "sganthem": ["roes gain "], "sgsustain": ["lock (max "], "sghypetrain": ["ero gains "], "sghaters": ["emy takes "], "sgriot": ["its deal +"], "sgworldtour": ["Cheer and ", "ght: Gain "], "sgstagepres": ["er gives +"], "sgcharttopper": [" 30. Gain "], "sgprismatic": ["can be on "], "sgsuperstar": ["ore costs "], "c3_scentblood": ["cks deal +"], "c3_prizefighter": ["emy, gain "], "c3_openseason": ["emy, gain "], "c3_dreamcatcher": ["LL heroes "], "c3_apex": ["e exactly "], "c3_todeath": ["ory: gain "], "c3_undefeated": [" you gain ", "cks deal +"], "dw2_dreamwithin": [" and gain ", "opy, deal "], "th2_soreloser": [" and gain ", "r 2, deal "], "th2_hotdice": ["pot, deal "], "th2_ladyluck": ["ou roll a "], "th2_sharedfortune": ["roes gain "], "ac2_ceaseless": ["urn, draw "], "sq_cadence": ["emy takes "], "sq_endless": [" and deal "], "sq_perfect": ["rks, draw "], "sgfanfav": ["heer (max "], "sgafterglow": ["ero gains "], "c3_whitehart": ["lowest HP "], "ko_skin": ["ght: Gain "], "ko_nails": ["ard, heal "], "ko_granite": ["ard: gain "], "ko_muscle": ["ght: gain "], "db2_feverpitch": ["emy gains "], "db2_herald": [" hero add "], "db3_wasting": ["enemies deal "], "de_huntfocus": ["rn, apply "], "de_crossfire": ["ots apply "], "de_huntrhythm": ["gives you "], "de_brothers": ["ero gains "], "de_trapinstinct": ["rs, apply "], "de_firingline": ["roes gain "], "de_steadyvigil": [" grows by "], "de_eternalvigil": ["er shoots "], "de_endlesshunt": ["emy, draw "], "de_killground": ["st Marks ("], "sw_cracklingaura": ["row, gain "], "sw_brewingtempest": ["ock, gain "], "sw_iontips": ["ows deal +"], "sw_stormrhythm": ["tum, gain "], "sw_highvoltage": ["lts deal +"], "sw_capacitor": ["urn, gain "], "sw_livinglightning": ["ows, draw "], "sw_sharedsky": ["hero adds "], "ra_runicresonance": ["une, gain "], "ra_perpetual": ["urn, gain "], "ra_kineticinsight": ["tum, draw "], "ra_livingrunes": ["card (max "], "ra_openrift": ["tal gains "]};
function pwYellow(key, html){
  const set = PW_YEL[key]; if(!set) return html;
  const parts = String(html).split(/(<[^>]*>)/); let plain = '', inB = 0;
  for(let i = 0; i < parts.length; i++){
    const p = parts[i];
    if(p[0] === '<'){ if(/^<b[\s>]/.test(p)) inB++; else if(p === '</b>') inB = Math.max(0, inB - 1); continue; }
    parts[i] = p.replace(/\d+(?:\.\d+)?%?/g, (m, off) => { const ctx = (plain + p.slice(0, off)).slice(-10); return !inB && set.indexOf(ctx) >= 0 ? '<b>' + m + '</b>' : m; });
    plain = (plain + p).slice(-40);
  }
  return parts.join(''); }
/* Feste Anzahlen/Gold-Werte ohne Gem-Wirkung: Zahl weiss statt gelb (Nutzer 12.12.). key -> Regex-Liste auf die letzten Zeichen Klartext vor der Zahl */
const PW_WHITE = {
  mysticprot:[/Remove $/], purifyroots:[/Remove $/], bloomrenew:[/Remove $/], astralremedy:[/Remove $/], dawnembrace:[/Remove $/], reforgedhalo:[/Remove $/], indomitable:[/Remove $/], exorcism:[/Remove $/],
  sw_crackleshot:[/Add $/], sw_sparkscreen:[/Add $/], sw_supercharge:[/Add $/], sw_quickening:[/Add $/], sw_splittingarrow:[/Add $/],
  ko_again:[/repeats $/], ko_jab:[/repeats $/], ko_triple:[/repeats $/],
  de_piercinground:[/Detonate $/], de_blastarrow:[/Detonate $/], gemdealer:[/Create $/],
  thornsjudg:[/[Cc]onsume $/], gshieldstrike:[/[Cc]onsume $/], reservoir:[/by $/], sgrefrain:[/with $/], sgheadphones:[/healing $/],
  gazeabyss:[/is $/], anchorwill:[/hit, $/],
  payday:[/Steal $/], thiefpayday:[/Draw $/, /every $/], dirtymoney:[/lose $/], millionaire:[/Gold: $/]};
function pwWhite(key, html){
  const R = PW_WHITE[key]; if(!R) return html; html = String(html);
  return html.replace(/<b(?: class="up")?>([^<]*)<\/b>/g, (m, v, off) => {
    if(!/^[+\d–\u2212-][\d–+%\u2212-]*$/.test(v)) return m;
    const pre = html.slice(0, off).replace(/<[^>]*>/g, '').slice(-14);
    return R.some(r => r.test(pre)) ? v : m; }); }
{ const _cdP = cardDesc; cardDesc = function(c){
    let out = _cdP.apply(this, arguments);
    try { const P = c && PW[c.key]; if(P && typeof out === 'string' && out.indexOf('{') >= 0){ const x = stats(c).ax || {};
        out = pwFill(out, id => x[pwName(P.key, id)], P); } else if(c && PW_YEL[c.key] && typeof out === 'string') out = pwYellow(c.key, out); } catch(e){ console.error(e); }
    try { if(c && PW_WHITE[c.key] && typeof out === 'string') out = pwWhite(c.key, out); } catch(e){ console.error(e); }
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
pwDef('gcolosseum', 'colChamp', {block:['block', 20, 25], dmg:['dmg', 20, 25]},
  'Whenever you kill an enemy: gain {block} Block, your next damage card deals +{dmg} damage.', {noPb:1});
pwDef('sleepingeyes', 'sleepingeyes', {dream:['debuff', 1, 1], draw:['draw', 1, 1], energy:['energy', 0, 1]},
  'Your attacks give enemies with Dream {dream} more Dream. Every Nightmare draws you {draw} card{S:draw}{?energy: and gives {energy} Energy}. Each effect: max 3 times per round.');
pwDef('plagueengine', 'plagueEng', {poison:['poison', 3, 5], bonus:['poison', 2, 4]},
  'At the end of your turn, each Poisoned enemy gains {poison} Poison (+{bonus} more if you are Poisoned).', {nSlot:'poison'});
pwDef('heartvenom', 'heartVenom', {self:['self', 1, 1], thr:['fix', 10, 8], energy:['energy', 2, 3], draw:['draw', 2, 3]},
  'Poisoning an enemy poisons you by {self}. At {thr} self-inflicted Poison: use it up, gain {energy} Energy, draw {draw}.');
pwDef('selfmutation', 'toxmut', {dmg:['dmg', 2, 3], thr:['fix', 10, 8, 'mutThr']},
  'When Poison is applied to you: +{dmg} damage per hit. {thr} self-inflicted Poison: double damage.', {nSlot:'dmg'});
pwDef('avatarel', 'avatarEl', {burn:['burn', 2, 3], ice:['ice', 2, 3], every:['fix', 3, 2], hit:['cnt', 1, 1]},
  'Fire cards apply {burn} more Burn, Ice cards {ice} more Ice, and every {~every} Lightning card gains +{hit} hit{S:hit}.', {words:{every:{3:'3rd', 2:'2nd'}}});
pwDef('avatarguard', 'guardAvatar', {turns:['dur', 1, 2], more:['pct', 50, 75], thorn:['buff', 5, 8], heal:['heal', 5, 8]},
  'Taunts last {turns} turn{S:turns} longer. Gain {more} more Block. Whenever an ally takes damage, gain {thorn} Thorns. When hit, heal {heal} HP.');
pwDef('unbreakfaith', 'unbreak', {block:['block', 15, 20], thorn:['buff', 10, 15]},
  'Whenever you fall below {#50}% HP (once per turn): gain {block} Block and {thorn} Thorns.', {noPb:1});
pwDef('gking', 'kingArena', {dmg:['dmg', 3, 4], block:['block', 4, 6], energy:['energy', 1, 2]},
  'Gaining Block gives your next damage card +{dmg} damage. Dealing Attack damage gives {block} Block. Kills give {energy} Energy.', {noPb:1});
pwDef('gmaster', 'moc', {every:['fix', 3, 2], dmg:['dmg', 10, 10]},
  'Every {~every} Attack you play gains Crit and +{dmg} damage.', {words:{every:{3:'third', 2:'second'}}});
pwDef('lastdrop', 'lastDrop', {heal:['heal', 15, 25], energy:['energy', 2, 3], ls:['pct', 10, 15]},
  'Once per turn, when you fall below {#25}% HP: remove all Bleed, heal {heal} HP and gain {energy} Energy. Damage cards gain Lifesteal {ls}.');

/* Barbarian, Gladiator, Nightfighter, Tidecaller */
pwDef('bunstoppable', 'unstop', {energy:['energy', 1, 2], dmg:['dmg', 8, 12]},
  'The first time each turn you fall below {#25}% HP: gain {energy} Energy, your next damage card gains +{dmg} damage.');
pwDef('endlessfury', 'endlessfury', {dmg:['dmg', 3, 4], energy:['energy', 1, 1]},
  'Every time you lose HP, your next damage card gains +{dmg} damage. The first time each turn you fall below {#25}% HP: gain {energy} Energy.');
pwDef('berserkheart', 'bheart', {energy:['energy', 1, 2]},
  'Below {#50}% HP: gain {energy} Energy at the start of each turn.');
pwDef('unbound', 'unbound', {lo50:['pct', 25, 40], lo25:['pct', 50, 75]},
  'Below {#50}% HP, your damage cards deal +{lo50} damage. Below {#25}% HP, +{lo25} instead.');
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

/* ---------- Prozent-Umrechnungen an Gems koppeln (12.12., Nutzerentscheid) ----------
   Schaden-Umrechnungen (Thorns/Back Attack/Frozen in Schaden): Art dmg, wachsen mit Blood Pact/Opener/Gamble (nicht mit dem flachen Value-Gem: GMV_PER).
   Poison-Umrechnung (Extract): Art debuff, wachsen zusaetzlich mit Malice/Equilibrium. Servant-Bonus (Command: Devour): Art buff, wachsen zusaetzlich mit Bolster/Equilibrium.
   Shared Slumber: Kopieranteil als Datenwert ax.dwCopy (Art pct, max 100). Keine Kappung bei den Umrechnungen (Multiplikatoren ueber 100 %). */
{ const add = (k, L) => { for(const f of L) if(!GMV_NAMES[k].includes(f)) GMV_NAMES[k].push(f); };
  add('dmg', ['thornsDmgPct', 'window', 'shatter']); add('debuff', ['extract', 'extractAll']); add('buff', ['devour']); add('pct', ['dwCopy']);
  for(const f of ['thornsDmgPct', 'window', 'shatter']) GMV_PER.add(f);
  if(CARDS.sharedslumber) CARDS.sharedslumber.ax = {...(CARDS.sharedslumber.ax || {}), dwCopy:75};
  try { FOIL_FIELDS.ax.push('dwCopy'); FOIL_PCT.add('dwCopy'); } catch(e){}
  /* Bonus-Zahlen am Kartenende (Nutzerentscheid 12.12.): bestehende Felder den Arten zuordnen */
  add('dmg', ['efuse', 'escal']); for(const f of ['efuse', 'escal']) GMV_PER.add(f);
  add('debuff', ['prism', 'wolfWeak']); add('buff', ['fuse']); add('energy', ['kindleE']);
  if(!GMV_NAMES.cnt){ GMV_NAMES.cnt = []; GMV_TOP.cnt = []; GMV_ORDER.push('cnt'); GMV_NAME.cnt = 'hit counts'; }
  add('cnt', ['lnHits', 'whHits', 'dmzSBn']); add('block', ['sgBackup']);
  add('draw', ['dupDraw', 'sapDraw', 'purgeD']); add('energy', ['purgeE']); add('dmg', ['d7P']); GMV_PER.add('d7P');
  for(const [k, o] of [['sggoat', {dupDraw:2}], ['silentapproach', {sapDraw:2}], ['betweenworlds', {purgeE:1, purgeD:1}], ['dreamermustdie', {d7P:50}]]) if(CARDS[k]) CARDS[k].ax = {...(CARDS[k].ax || {}), ...o};
  try { FOIL_FIELDS.ax.push('dupDraw', 'sapDraw', 'purgeD', 'purgeE'); } catch(e){}
  /* Nutzerentscheid 12.12. (2): Bedingungsbloecke, Anchor of Will, Gift of Radiance, Refrain, Headphones, Double No Triple */
  add('draw', ['cd_crit_draw']); add('energy', ['cd_momentum_energy']); add('pct', ['refPct', 'headPct']); add('dmg', ['anchorV']); GMV_PER.add('anchorV'); add('cnt', ['giftN']);
  const setAx = (k, o) => { if(CARDS[k]) CARDS[k].ax = {...(CARDS[k].ax || {}), ...o}; };
  const cdv = (k, f) => { const c = CARDS[k] && CARDS[k].cond; return c && c[f]; };
  setAx('de_deadlyprec', {cd_crit_draw:cdv('de_deadlyprec', 'draw') || 2}); setAx('de_lockon', {cd_momentum_energy:cdv('de_lockon', 'energy') || 2});
  setAx('anchorwill', {anchorV:5}); setAx('sgrefrain', {refPct:50}); setAx('sgheadphones', {headPct:50});
  try { FOIL_FIELDS.ax.push('cd_crit_draw', 'cd_momentum_energy', 'anchorV', 'refPct', 'headPct'); FOIL_PCT.add('refPct'); FOIL_PCT.add('headPct'); } catch(e){}
  GMV_C = null; try { gmvShareGm4(GM4_B, GM4_D); } catch(e){ console.error(e); } }

/* Verschachtelte Bonuswerte (Opfer, Traum-Verbrauch, Nightmare-Bonus, Kill-Bonus ...): Blood Pact, Opener und Gamble laufen ueber gmvMap, dort mitnehmen */
const GMV_NESTED = [['collapse', 'per', 'dmg'], ['eatAll', 'per', 'dmg'], ['eatAll', 'heal', 'heal'], ['followIf7', 'dmg', 'dmg'], ['nmBonus', 'draw', 'draw'], ['nmBonus', 'energy', 'energy'],
  ['sacrifice', 'depth', 'res'], ['sacrifice', 'draw', 'draw'], ['sacrifice', 'blockAll', 'block'], ['cond', 'draw', 'draw'], ['cond', 'energy', 'energy'], ['killBonus', 'energy', 'energy'], ['killBonus', 'sanity', 'res']];
{ const _gmN = gmvMap; gmvMap = function(s, kinds, fn){ const hit = _gmN.apply(this, arguments);
    for(const [o, f, k] of GMV_NESTED){ if(!kinds.includes(k) || !s[o] || !(s[o][f] > 0)) continue;
      s[o] = {...s[o], [f]:gmvCap(k, s[o][f], fn(s[o][f], k))}; if(!hit.includes(k)) hit.push(k); }
    return hit; }; }

/* gelb/gruen fuer verschachtelte Werte: gruen, wenn der Wert von der Kartendefinition abweicht */
function nb(v, base, pre, suf){ return `<b${v !== base ? ' class="up"' : ''}>${pre || ''}${v}${suf || ''}</b>`; }
function pwCdV(s, cd, f){ return (s && s.ax && s.ax['cd_' + cd.if + '_' + f]) || cd[f]; }

/* ===== Stufen-Buffs mit Gem-Wert (12.12., Stage Presence): Wirkung = angezeigter Wert =====
   Bei BUFF_LEVEL_KEYS hält status[key] nur die höchste/niedrigste Stufe, Gems erhöhen aber buff.n der Kopie.
   lvSum = Summe der Werte aller Kopien (n x Foil je Kopie), damit wirkt der grüne Gem-Wert und Kopien stapeln (Regel 10). */
function lvSum(u, key){
  if(!u || !u.status || !u.status[key]) return 0;
  const L = u.bcl && u.bcl[key];
  if(L && L.length) return L.reduce((a, e) => a + Math.round((e.n || 1) * (e.foil || 1)), 0);
  return Math.round(u.status[key] * Math.max(1, bcp(u, key))); }
/* Star Power: +X Schaden je Stufe (X = 1 + Gem-Plus aller Kopien), Teiler 4 - Kopien wie bisher */
function sgStarStep(h){
  if(!h || !h.status || !h.status.sgStagePres) return 1;
  const L = h.bcl && h.bcl.sgStagePres;
  if(L && L.length) return 1 + L.reduce((a, e) => a + Math.max(0, (e.n || 1) - 1), 0);
  return Math.max(1, h.status.sgStagePres); }
const sgIdolOf = () => { try { return living().find(x => x.spec === 'popidol') || null; } catch(e){ return null; } };
const sgStarRaw = i => Math.floor(sgS(i).cheer / sgStarPer(i)) * sgStarStep(i);
sgStarBonus = function(h){
  if(!h || !h.hero) return 0;
  if(h.spec === 'popidol') return sgStarRaw(h);
  if(!sgInSpot(h)) return 0;
  let best = 0; for(const i of living()) if(i.spec === 'popidol') best = Math.max(best, sgStarRaw(i));
  return best * (h.status && h.status.sgStarMade ? 2 : 1); };
try { const S0 = STATUS.sgStagePres; if(S0) S0.tip = (n, u) => `Stage Presence: Star Power gives +${sgStarStep(u)} damage per ${sgStarPer(u)} Cheer.`; } catch(e){}
try { const S1 = STATUS.sgSpotlight; if(S1){ S1.tip = (n, u) => { let b = 0; try { b = sgStarBonus(u) || 0; } catch(e){} const i = sgIdolOf() || {};
  return `Spotlight: Attacks deal +${sgStarStep(i)} damage per hit for every ${sgStarPer(i)} Cheer of the Pop Idol (now +${b}). Hits on this hero give her 1 Cheer.`; }; } } catch(e){}
/* Prismatic Stage, Superstar, Chart Topper, Apex Predator, Lady Luck, Golden Empire, Avatar of Rage: Tooltips nach Wert */
const pwCnt = k => ['', 'one more time', 'two more times', 'three more times', 'four more times'][k] || `${k} more times`;
const thLadyTxt = k => { k = Math.min(5, Math.max(1, k)); return k === 1 ? '1' : Array.from({length:k}, (x, i) => i + 1).slice(0, -1).join(', ') + ' or ' + k; };
try {
  if(STATUS.sgPrism){ STATUS.sgPrism.show = (n, u) => lvSum(u, 'sgPrism') || n; STATUS.sgPrism.tip = (n, u) => { const m = 1 + lvSum(u, 'sgPrism'); return 'Prismatic Stage ' + (m - 1) + ': the Spotlight can be on ' + m + ' heroes.'; }; }
  if(STATUS.sgSuperstar) STATUS.sgSuperstar.tip = (n, u) => `Superstar: Encore costs ${lvSum(u, 'sgSuperstar')} less Cheer; every Encore draws ${c3fx(u, 'sgSuperstar') ? 2 : 1}.`;
  if(STATUS.c3apex) STATUS.c3apex.tip = (n, u) => 'Apex Predator (buff): while you have exactly 1 Servant, it attacks ' + pwCnt(apexN(u)) + ' each turn.';
  if(STATUS.thLady) STATUS.thLady.tip = (n, u) => `Lady Luck (buff): whenever you roll a ${thLadyTxt(lvSum(u, 'thLady'))}, it counts as a 6.`;
} catch(e){ console.error(e); }
function apexN(h){ return (c3fx(h, 'c3apex') ? 2 : 1) * lvSum(h, 'c3apex'); }
/* Avatar of Rage: Schwellen nach Upgrade der Karte, nicht nach (Gem-erhöhtem) Wert */
{ const _stAR = stats; stats = function(c){ const s = _stAR.apply(this, arguments);
    try { if(s && s.buff && s.buff.key === 'avatarRage') s.buff = {...s.buff, pv:{...(s.buff.pv || {}), up:c && c.upgraded ? 1 : 0}}; } catch(e){}
    return s; }; }
krThr = function(h){ const a = h && h.status && h.status.avatarRage; if(!a) return [75, 50, 25];
  const L = h.bcl && h.bcl.avatarRage, P = L && L.filter(e => e.pv && e.pv.up != null);
  const up = P && P.length ? P.some(e => e.pv.up) : a >= 4;
  return up ? [90, 65, 40] : [85, 60, 35]; };
/* Dream Eater: Stufen-Flag ohne Zahl -> kein Gem-Wert (Bolster ersetzte sonst die 1 in "12+") */
try { for(const k of ['dreameater']){ if(!GMV_BUFF_NO.includes(k)) GMV_BUFF_NO.push(k); GM4_BUFF_NO.add(k); } GMV_C = null; gmvShareGm4(GM4_B, GM4_D); } catch(e){ console.error(e); }
/* Kartentext: Apex Predator (Schwelle "exactly 1" fest, Gem-Wert = Zusatzangriffe), Lady Luck (Wurf 1 bis X) */
delete PW_YEL.c3_apex; delete PW_YEL.th2_ladyluck;
{ const _cdL = cardDesc; cardDesc = function(c){
    let out = _cdL.apply(this, arguments);
    try { if(c && typeof out === 'string' && (c.key === 'c3_apex' || c.key === 'th2_ladyluck')){ const b = stats(c).buff || {}, n = b.n || 1;
      if(c.key === 'c3_apex'){ const k = (b.fx ? 2 : 1) * n, base = b.fx ? 2 : 1;
        out = out.replace(/exactly (?:<b[^>]*>)?\d+(?:<\/b>)? ((?:<span[^>]*>)?Servant)/, 'exactly 1 $1')
                 .replace(/it attacks (?:<b[^>]*>)?(?:one more time|two more times)(?:<\/b>)? each turn/, `it attacks ${k === 1 ? pwCnt(1) : `<b${k !== base || b.fx ? ' class="up"' : ''}>${pwCnt(k)}</b>`} each turn`); }
      else out = out.replace(/(roll(?:<\/span>)?) a (?:<b[^>]*>)?\d+(?:<\/b>)?,/, (m, r) => n > 1 ? `${r} a ${thLadyTxt(n).replace(/(\d+)$/, '<b class="up">$1</b>')},` : `${r} a 1,`); } } catch(e){ console.error(e); }
    return out; }; }
/* Infinite Circuit, Storm Engine: Zahl der Treffer als Gem-Wert, Schwelle fest (Gems verdoppelten vorher die Schwelle) */
pwDef('infcircuit', 'infCircuit', {thr:['fix', 4, 3], hits:['cnt', 2, 2]},
  'Whenever a Lightning card hits the same enemy {thr} times in one turn, your next Lightning card gains +{hits} hits.');
pwDef('stormengine', 'stormEngine', {every:['fix', 3, 2], hits:['cnt', 3, 3]},
  'Every {~every} Lightning card you play gains +{hits} hits.', {words:{every:{3:'3rd', 2:'2nd'}}});
delete PW_YEL.infcircuit; delete PW_YEL.stormengine;
/* The Golden Empire: Gold je Karte als Gem-Wert (Bolster u.a.), Foil-Werte (Schritt, Gold je Schritt, Bonus ab 200) wie bisher im Text; Kopien addieren Gold und Bonus */
function pwvMax(u, key, id){ const P = PWK[key]; if(!P || !u || !u.status || !u.status[key]) return 0; const L = (u.bcl && u.bcl[key]) || [];
  let m = 0; for(const e of L) m = Math.max(m, e.pv && e.pv[id] != null ? e.pv[id] : Math.round(pwBase(P, id, e.n || 1) * (e.foil || 1))); return m || pwBase(P, id, 1); }
pwDef('goldenempire', 'empire', {gold:['buff', 2, 3], step:['dur', 1, 1], per:['dur', 50, 50], more:['dur', 2, 3]},
  'Gain {gold} Gold per card played. +{step} damage per hit per {per} Gold, +{more} more at 200+ Gold.');
delete PW_YEL.goldenempire;
/* Gamble-Spanne auch für Werte, die erst die äußeren Textstufen fett machen (Power-Werte, n-Verknüpfung) */
{ const _cdG = cardDesc; cardDesc = function(c){ const out = _cdG.apply(this, arguments);
    try { if(!c || GAM.disp || typeof out !== 'string' || !gamGem(c) || !(PW[c.key] || PW_YEL[c.key] || c.key === 'c3_apex' || c.key === 'th2_ladyluck')) return out;
      const R = {}; for(const w of ['lo', 'hi']){ GAM.disp = w; GAM.obj = c; try { R[w] = String(_cdG.apply(this, arguments)); } finally { GAM.disp = null; GAM.obj = null; } }
      if(c.key === 'c3_apex' || c.key === 'th2_ladyluck'){ const nv = w => { GAM.disp = w; GAM.obj = c; try { return (stats(c).buff || {}).n || 1; } finally { GAM.disp = null; GAM.obj = null; } };
        const lo = nv('lo'), hi = nv('hi'); if(lo === hi) return out; const fx = (stats(c).buff || {}).fx ? 2 : 1;
        if(c.key === 'c3_apex') return out.replace(/it attacks (?:<b[^>]*>)?[a-z ]+?(?:<\/b>)? each turn/, `it attacks <b class="gamr">${lo * fx}–${hi * fx}</b> more times each turn`);
        return out.replace(/(roll(?:<\/span>)?) a .*?, it counts/, (m, r) => `${r} a <b class="gamr">1–${Math.min(5, hi)}</b>, it counts`); }
      const TOK = /<b(?: class="[^"]*")?>(\+?\d[\d\s,\/–%]*)<\/b>/g, flat = x => String(x).replace(/<b( class="[^"]*")?>\+<b(?: class="[^"]*")?>(\d+)<\/b><\/b>/g, '<b$1>+$2</b>');
      const T = x => [...flat(x).matchAll(TOK)].map(m => m[1]); const a = T(R.lo), z = T(R.hi), o = T(out);
      if(a.length !== z.length || a.length !== o.length) return out;
      const N = x => (x.match(/\d+/g) || []).map(Number); let i = 0;
      return flat(out).replace(TOK, (m0, v) => { const k = i++; if(a[k] === z[k]) return m0; const na = N(a[k]), nz = N(z[k]), pl = /^\+/.test(v) ? '+' : '', pc = /%$/.test(v) ? '%' : '';
        return `<b class="gamr">${pl}${Math.min(na[0], nz[0])}–${Math.max(na[na.length - 1], nz[nz.length - 1])}${pc}</b>`; });
    } catch(e){ console.error(e); return out; } }; }
/* Heart of the Forest: Block-Zahl im Text = Heilwert + Schutz-Bonus (Wirkung: pbAdd(n)); vorher stand fest 5 (+Gem) */
{ const _cdHF = cardDesc; cardDesc = function(c){ let out = _cdHF.apply(this, arguments);
    try { if(c && c.key === 'heartforest' && typeof out === 'string'){
      const val = w => { if(w){ GAM.disp = w; GAM.obj = c; } try { const s = stats(c); return ((s.buff && s.buff.n) || 0) + (s.pbb || 0); } finally { if(w){ GAM.disp = null; GAM.obj = null; } } };
      const v = val(null), base = (CARDS.heartforest.buff || {}).n || 5; let html;
      if(gamGem(c) && !GAM.disp){ const lo = val('lo'), hi = val('hi'); html = lo === hi ? `<b${lo !== base ? ' class="up"' : ''}>${lo}</b>` : `<b class="gamr">${Math.min(lo, hi)}–${Math.max(lo, hi)}</b>`; }
      else html = `<b${v !== base ? ' class="up"' : ''}>${v}</b>`;
      out = out.replace(/(and gain )<b[^>]*>[^<]*<\/b>( (?:<span[^>]*>)?Block)/, `$1${html}$2`); } } catch(e){ console.error(e); }
    return out; }; }
/* Abgeleitete Zahlen aus buff.n im Text (Wirkung rechnet sie aus n): To the Death (Ziehen n, Duel n+1, Energie fest 1), Undefeated (Block 8 + 4 je n über 3 + Schutz) */
function pwDerHtml(c, f, base){
  const at = w => { if(w){ GAM.disp = w; GAM.obj = c; } try { return f(stats(c)); } finally { if(w){ GAM.disp = null; GAM.obj = null; } } };
  if(gamGem(c) && !GAM.disp){ const lo = at('lo'), hi = at('hi'); if(lo !== hi) return {v:hi, h:`<b class="gamr">${Math.min(lo, hi)}–${Math.max(lo, hi)}</b>`}; }
  const v = at(null); return {v, h:`<b${v !== base ? ' class="up"' : ''}>${v}</b>`}; }
delete PW_YEL.c3_todeath; delete PW_YEL.c3_undefeated;
{ const _cdDV = cardDesc; cardDesc = function(c){ let out = _cdDV.apply(this, arguments);
    try { if(c && typeof out === 'string' && (c.key === 'c3_todeath' || c.key === 'c3_undefeated')){ const n = s => (s.buff && s.buff.n) || 0;
      if(c.key === 'c3_todeath'){ const d = pwDerHtml(c, n, 1), du = pwDerHtml(c, s => n(s) + 3, 4);
        const N = '(?:<b[^>]*>)*[\\d–]+(?:<\\/b>)*';
        out = out.replace(new RegExp('gain ' + N + ' ((?:<span[^>]*>)?Energy(?:<\\/span>)?), draw ' + N + ' cards? and ((?:(?!the enemy).)*?Duel(?:<\\/span>)?(?:<\\/b>)?) ' + N + ' the enemy'), (m, en, dl) => `gain 1 ${en}, draw ${d.h} card${d.v === 1 ? '' : 's'} and ${dl} ${du.h} the enemy`); }
      else { const st = pwDerHtml(c, n, 3), bl = pwDerHtml(c, s => (typeof undefBlk0 === 'function' ? undefBlk0(c) : 8 + (n(s) - 3) * 4) + (s.pbb || 0), 8);   /* 17.12.: Bolster erhoeht nur Strength, nicht Block */
        out = out.replace(/(your Attacks deal )(?:<b[^>]*>)?\+?(?:<b[^>]*>)?[\d–]+(?:<\/b>)?(?:<\/b>)?( damage)/, `$1+${st.h}$2`)
                 .replace(/(and you gain )(?:<b[^>]*>)?[\d–]+(?:<\/b>)?( (?:<span[^>]*>)?Block)/, `$1${bl.h}$2`); } } } catch(e){ console.error(e); }
    return out; }; }
