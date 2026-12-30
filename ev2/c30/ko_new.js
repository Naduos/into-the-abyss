/* === KNOCKOUT CHAMPION UMBAU (07.12., Nutzer-Freigabe; eingehaengt in c30.py nach runefuse.js; Entwurf tools/knockout_rework.md) ===
   10.12.: Umbau nach Excel-Seite "NADU NADU NADU" (tools/ko_nadu.json): Karten geben kaum noch Fury, Fury kommt aus den Kampfstilen:
   - Offensiv "Super Duper Mega Puncher": 2 Fury fuer jeden Power-(Might-)Stapel, den du bekommst
   - Defensiv "Ultra Strong Hit-Me Man": 1 Fury pro Guard-Stapel, den du bekommst
   - Counter Punch laesst sich nur mit gewaehltem Stil upgraden (Upgrade je Stil unterschiedlich)
   - Werte je Variante (N/U/F/FU) stehen in KOV (absolute Zahlen der Excel-Seite), Foil-Kosten nach Regel "keine Wertsteigerung = 1 billiger"
   Texte: "Power" = Status (wird im Build zu "Might"), nie das Wort "Might" selbst schreiben (wuerde zu "Strength"). */

/* ---------- Grundlagen ---------- */
const KO_STYLE = {
  off: {name:'Super Duper Mega Puncher', tag:'Offense', col:'#ff5a1f', col2:'#ffc23a', snd:'nfpunch', stIcon:'koStyOffIcon',
        lines:() => ['Whenever you gain <span class="kwy">Power</span>, gain 2 <span class="kwy">Fury</span> per stack.', 'Hit harder, more often.']},
  def: {name:'Ultra Strong Hit-Me Man', tag:'Defense', col:'#3a9bff', col2:'#9fe0ff', snd:'block', stIcon:'koStyDefIcon',
        lines:() => ['Whenever you gain <span class="kwy">Guard</span>, gain 1 <span class="kwy">Fury</span> per stack.', 'Take it, then punch back.']},
};
const koHero = () => { try { const h = S && S.heroes && S.heroes.brawler; return h && h.spec === 'knockout' ? h : null; } catch(e){ return null; } };
const KOS = () => { const h = koHero(); return h ? (h.koStyle || null) : null; };       // Stil des Knockout Champions dieses Runs ('off' | 'def' | null)
const koStyleOfCard = (c, d) => { if(!d) return null; if(d.spec === 'knockout') return KOS();
  try { const o = heroOfCard(c); return o && o.spec === 'knockout' ? (o.koStyle || null) : null; } catch(e){ return null; } };   // Fremdkarten mit Fury (Buddy-Karte) zaehlen beim Besitzer
const koN = (v, base) => v !== base ? `<b class="up">${v}</b>` : `<b>${v}</b>`;

/* ---------- Bilder: Auswahlfenster (120x120) ---------- */
/* Offensiv: übergroßer Boxhandschuh mit Feuerstoß (120×120) */
KO_STYLE.off.art = `<svg viewBox="0 0 120 120" width="100%" height="100%"><defs>
  <radialGradient id="kso_bg" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#ff8a2a" stop-opacity=".55"/><stop offset="1" stop-color="#ff3a1a" stop-opacity="0"/></radialGradient>
  <linearGradient id="kso_gl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff6a5a"/><stop offset=".55" stop-color="#e8202a"/><stop offset="1" stop-color="#9a0e1e"/></linearGradient>
  <linearGradient id="kso_th" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff8a7a"/><stop offset="1" stop-color="#d01a26"/></linearGradient>
  <linearGradient id="kso_cf" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#d8d0c8"/><stop offset=".5" stop-color="#fffaf2"/><stop offset="1" stop-color="#cfc6bc"/></linearGradient>
  <linearGradient id="kso_f1" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#ffb02a"/><stop offset="1" stop-color="#ff3a0a"/></linearGradient>
  <linearGradient id="kso_f2" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#fff6b0"/><stop offset="1" stop-color="#ffc23a"/></linearGradient></defs>
  <circle cx="60" cy="60" r="56" fill="url(#kso_bg)"/>
  <path d="M34 34 Q22 30 6 38 Q16 42 12 48 Q2 50 -2 60 Q10 60 8 68 Q2 76 6 86 Q18 80 22 86 Q28 92 38 90Z" fill="url(#kso_f1)" stroke="#0a0614" stroke-width="2.6" stroke-linejoin="round"/>
  <path d="M36 44 Q26 42 18 48 Q24 52 20 58 Q14 62 14 68 Q22 66 24 72 Q26 78 34 80Z" fill="url(#kso_f2)"/>
  <path d="M96 30 L101 44 L114 38 L106 52 L120 58 L105 63 L112 77 L99 71 L95 86 L90 72" fill="#ffe27a" stroke="#0a0614" stroke-width="2.4" stroke-linejoin="round"/>
  <path d="M99 47 L104 56 L99 62" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".35"/>
  <rect x="26" y="38" width="22" height="48" rx="6" fill="url(#kso_cf)" stroke="#0a0614" stroke-width="3"/>
  <path d="M31 46 L43 52 M31 56 L43 62 M31 66 L43 72 M43 46 L31 52 M43 56 L31 62 M43 66 L31 72" stroke="#9a8e84" stroke-width="1.6" stroke-linecap="round"/>
  <path d="M44 32 Q70 16 94 30 Q110 44 104 68 Q98 92 70 92 L46 90 Q38 60 44 32Z" fill="url(#kso_gl)" stroke="#0a0614" stroke-width="3.2" stroke-linejoin="round"/>
  <path d="M84 40 Q96 54 90 76" stroke="#0a0614" stroke-width="2.2" fill="none" stroke-linecap="round" opacity=".5"/>
  <path d="M47 64 Q58 56 68 63 Q72 75 60 80 Q49 80 47 64Z" fill="url(#kso_th)" stroke="#0a0614" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M54 30 Q72 22 88 30" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".35"/>
  <path d="M96 40 Q101 46 100 54" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".35"/>
  <path d="M52 63 Q58 59 64 62" stroke="#fff" stroke-width="1.4" fill="none" stroke-linecap="round" opacity=".35"/>
</svg>`;
/* Defensiv: Guard-Schild mit zwei erhobenen Boxhandschuhen als Deckung, knisternde Energiebögen (120×120) */
KO_STYLE.def.art = `<svg viewBox="0 0 120 120" width="100%" height="100%"><defs>
  <radialGradient id="ksd_bg" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#3a9bff" stop-opacity=".55"/><stop offset="1" stop-color="#1a4aff" stop-opacity="0"/></radialGradient>
  <linearGradient id="ksd_sh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a7aff"/><stop offset="1" stop-color="#14287a"/></linearGradient>
  <linearGradient id="ksd_in" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2456c8"/><stop offset="1" stop-color="#0e1e5a"/></linearGradient>
  <linearGradient id="ksd_gl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fe0ff"/><stop offset=".55" stop-color="#4ab0ff"/><stop offset="1" stop-color="#1a6ad8"/></linearGradient></defs>
  <circle cx="60" cy="60" r="56" fill="url(#ksd_bg)"/>
  <path d="M60 6 L104 19 Q106 72 60 114 Q14 72 16 19Z" fill="url(#ksd_sh)" stroke="#0a0614" stroke-width="3.4" stroke-linejoin="round"/>
  <path d="M60 15 L95 25 Q96 68 60 103 Q24 68 25 25Z" fill="url(#ksd_in)" stroke="#7fc8ff" stroke-width="2" stroke-linejoin="round"/>
  <path d="M30 28 L56 21" stroke="#fff" stroke-width="1.5" stroke-linecap="round" opacity=".35"/>
  <path d="M14 30 L8 38 L15 42 L7 52" stroke="#0a0614" stroke-width="5" fill="none" stroke-linejoin="round" stroke-linecap="round"/><path d="M14 30 L8 38 L15 42 L7 52" stroke="#9fe8ff" stroke-width="2.2" fill="none" stroke-linejoin="round" stroke-linecap="round"/>
  <path d="M106 30 L113 37 L106 43 L114 52" stroke="#0a0614" stroke-width="5" fill="none" stroke-linejoin="round" stroke-linecap="round"/><path d="M106 30 L113 37 L106 43 L114 52" stroke="#9fe8ff" stroke-width="2.2" fill="none" stroke-linejoin="round" stroke-linecap="round"/>
  <path d="M24 82 L16 86 L22 92 L14 98" stroke="#0a0614" stroke-width="5" fill="none" stroke-linejoin="round" stroke-linecap="round"/><path d="M24 82 L16 86 L22 92 L14 98" stroke="#9fe8ff" stroke-width="2.2" fill="none" stroke-linejoin="round" stroke-linecap="round"/>
  <path d="M96 82 L105 85 L99 92 L107 97" stroke="#0a0614" stroke-width="5" fill="none" stroke-linejoin="round" stroke-linecap="round"/><path d="M96 82 L105 85 L99 92 L107 97" stroke="#9fe8ff" stroke-width="2.2" fill="none" stroke-linejoin="round" stroke-linecap="round"/>
  <path d="M10 17 L11.5 20.5 L15 22 L11.5 23.5 L10 27 L8.5 23.5 L5 22 L8.5 20.5Z" fill="#e8fbff" stroke="#0a0614" stroke-width="1"/><path d="M110 20 L111.2 22.8 L114 24 L111.2 25.2 L110 28 L108.8 25.2 L106 24 L108.8 22.8Z" fill="#9fe8ff" stroke="#0a0614" stroke-width="1"/><path d="M18 66.5 L19.05 68.95 L21.5 70 L19.05 71.05 L18 73.5 L16.95 71.05 L14.5 70 L16.95 68.95Z" fill="#9fe8ff" stroke="#0a0614" stroke-width="1"/><path d="M103 63 L104.5 66.5 L108 68 L104.5 69.5 L103 73 L101.5 69.5 L98 68 L101.5 66.5Z" fill="#e8fbff" stroke="#0a0614" stroke-width="1"/><path d="M60 112.5 L61.05 114.95 L63.5 116 L61.05 117.05 L60 119.5 L58.95 117.05 L56.5 116 L58.95 114.95Z" fill="#9fe8ff" stroke="#0a0614" stroke-width="1"/>
  <g transform="translate(-5 2) rotate(-9 44 60)"><path d="M30 54 Q28 33 44 32 Q58 32 58 50 L58 70 Q58 78 49 78 L38 78 Q30 77 30 68Z" fill="url(#ksd_gl)" stroke="#0a0614" stroke-width="3" stroke-linejoin="round"/>
    <path d="M51 59 Q60 56 60 65 Q60 74 51 73Z" fill="url(#ksd_gl)" stroke="#0a0614" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M33 50 Q44 45 55 49" stroke="#0a0614" stroke-width="1.8" fill="none" stroke-linecap="round" opacity=".45"/>
    <rect x="32" y="76" width="24" height="13" rx="3" fill="#eef6ff" stroke="#0a0614" stroke-width="2.6"/>
    <path d="M38 79 L50 86 M50 79 L38 86" stroke="#7fa4c8" stroke-width="1.5" stroke-linecap="round"/>
    <path d="M35 44 Q37 37 44 36" stroke="#fff" stroke-width="1.5" fill="none" stroke-linecap="round" opacity=".35"/></g>
  <g transform="translate(120 0) scale(-1 1) translate(-5 2) rotate(-9 44 60)"><path d="M30 54 Q28 33 44 32 Q58 32 58 50 L58 70 Q58 78 49 78 L38 78 Q30 77 30 68Z" fill="url(#ksd_gl)" stroke="#0a0614" stroke-width="3" stroke-linejoin="round"/>
    <path d="M51 59 Q60 56 60 65 Q60 74 51 73Z" fill="url(#ksd_gl)" stroke="#0a0614" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M33 50 Q44 45 55 49" stroke="#0a0614" stroke-width="1.8" fill="none" stroke-linecap="round" opacity=".45"/>
    <rect x="32" y="76" width="24" height="13" rx="3" fill="#eef6ff" stroke="#0a0614" stroke-width="2.6"/>
    <path d="M38 79 L50 86 M50 79 L38 86" stroke="#7fa4c8" stroke-width="1.5" stroke-linecap="round"/>
    <path d="M35 44 Q37 37 44 36" stroke="#fff" stroke-width="1.5" fill="none" stroke-linecap="round" opacity=".35"/></g>
</svg>`;

/* ---------- Karten: Ring Entrance, New Boxing-Gloves, 14 neue Karten ---------- */
c3Add({
  ko_entrance: {name:'Ring Entrance', rarity:'common', noPool:true, noCopy:true, cost:0, type:'skill', selfOnly:true, initiate:true, banish:true, draw:1, ax:{c3:'kostyle'}, up:{draw:1}, upText:'Draw 2 cards',
    c3kw:['Fighting Style (Knockout Champion)'], c3txt:() => ['Choose your fighting style for the rest of the run.']},
  /* ---- DEF ---- */
  ko_rope:     {name:'Rope-a-Dope', rarity:'common', cost:1, type:'skill', selfOnly:true, taunt:1, ax:{c3:'kotaunt', c3t:0}, up:{ax:{c3t:2}}, upText:'Taunt for 2 turns',
    c3txt:(s, x) => x.c3t > 0 ? [`&nbsp;<b class="up">Lasts ${x.c3t} turns.</b>`] : []},
  ko_cover:    {name:'Cover Up', rarity:'common', cost:1, type:'skill', selfOnly:true, ax:{c3:'kocover', c3g:1, c3m:4}, up:{ax:{c3u:1}}, upText:'Heal max 6', c3kw:['Guard (Brawler)'],
    c3txt:(s, x, b) => [`Gain ${koN(x.c3g, b('c3g'))} Guard, then heal 1 per Guard you have (max ${koN(x.c3m, b('c3m'))}).`]},
  ko_skin:     {name:'Thick Skin', rarity:'uncommon', cost:2, type:'buff', buff:{key:'toughen', n:1}, buffText:'Gain 1 Guard at the start of each of your turns.', up:{cost:-1}, upText:'Costs 1'},
  ko_turtle:   {name:'Turtle Up', rarity:'rare', cost:3, type:'skill', selfOnly:true, ax:{c3:'koturtle', c3m:4}, up:{cost:-1}, upText:'Costs 2', c3kw:['Guard (Brawler)'],
    c3txt:(s, x, b) => [`Gain 1 Guard, then double your Guard (max +${koN(x.c3m, b('c3m'))}).`]},
  ko_nails:    {name:'Tough as Nails', rarity:'rare', cost:2, type:'buff', buff:{key:'koNails', n:3}, buffText:'Whenever you are hit while you have Guard, heal 3 HP.', up:{buffN:1}, upText:'Heal 4', c3kw:['Guard (Brawler)']},
  ko_granite:  {name:'Granite Chin', rarity:'epic', cost:3, type:'buff', buff:{key:'koGranite', n:1}, buffText:'Whenever you gain Guard: gain 1 more.', up:{cost:-1}, upText:'Costs 2', c3kw:['Guard (Brawler)']},
  ko_comeget:  {name:'Come and Get It', rarity:'legendary', cost:4, type:'skill', selfOnly:true, exhaust:true, taunt:1, guard:6, ax:{c3:'kocome'}, up:{cost:-1}, upText:'Costs 3', c3kw:['Guard (Brawler)'],
    c3txt:() => ["Until your next turn: hits don't remove your Guard and give you 1 Guard each."]},
  /* ---- OFF ---- */
  ko_jumprope: {name:'Jump Rope', rarity:'common', cost:1, type:'skill', selfOnly:true, guard:1, draw:1, up:{draw:1}, upText:'Draw 2 cards'},
  ko_showboat: {name:'Showboat', rarity:'uncommon', cost:2, type:'skill', selfOnly:true, guard:2, combo:1, up:{power:1}, upText:'Gain 1 Power'},
  ko_bigtalk:  {name:'Big Talk', rarity:'uncommon', cost:1, type:'skill', selfOnly:true, power:1, ax:{c3:'kobigtalk'}, up:{power:1}, upText:'Gain 2 Power', c3kw:['Fury (Knockout Champion)'],
    c3txt:() => [cnd(cndOn('koFuryAfter', 10), 'If you have 10 or more Fury: gain 1 Energy.')]},
  ko_crowd:    {name:'Roaring Crowd', rarity:'rare', cost:2, type:'skill', selfOnly:true, power:2, reach:1, up:{guard:1}, upText:'Gain 1 Guard'},
  ko_round2:   {name:'Second Round', rarity:'epic', cost:3, type:'skill', selfOnly:true, power:2, guard:2, ax:{c3:'koround2', c3k:4}, up:{ax:{c3u:1}}, upText:'Keep 6 Fury', c3kw:['Fury (Knockout Champion)', 'Counter Punch (Knockout Champion)'],
    c3txt:(s, x, b) => [`After your next Counter Punch, keep ${koN(x.c3k, b('c3k'))} Fury.`]},
  ko_unleash:  {name:'Unleash', rarity:'epic', cost:2, type:'skill', power:1, ax:{c3:'kounleash'}, up:{cost:-1}, upText:'Costs 1', c3kw:['Fury (Knockout Champion)', 'Counter Punch (Knockout Champion)'],
    c3txt:() => [cnd(cndOn('koFuryAfter', 15), 'If you have 15 or more Fury after this: choose the target of your next Counter Punch.')]},
  ko_muscle:   {name:'Muscle Memory', rarity:'epic', cost:3, type:'buff', buff:{key:'koMuscle', n:1}, buffText:'Whenever you gain Power: gain 1 more.', up:{cost:-1}, upText:'Costs 2'},
  ko_megaton:  {name:'Megaton Punch', rarity:'legendary', cost:3, type:'skill', selfOnly:true, exhaust:true, ax:{c3:'komegaton', c3m:2, c3d:0}, up:{ax:{c3u:1}}, upText:'Max 3, delays your next Punch', c3kw:['Fury (Knockout Champion)', 'Counter Punch (Knockout Champion)'],
    c3txt:(s, x, b) => [`Your next Counter Punch hits 1 more time per 5 Fury it fires with (max ${koN(x.c3m, b('c3m'))}).`, ...(x.c3d ? ['<b class="up">Delay your next Punch by 1 turn.</b>'] : [])]},
}, 'brawler', 'knockout');
/* New Boxing-Gloves: Wahlkarte (Power oder Guard) */
Object.assign(CARDS.ko_gloves, {style:'koGlove', ax:{c3:'koglove', c3n:3, c3p:2}, up:{ax:{c3n:1, c3p:1}}, upText:'3 Power or 4 Guard',
  c3kw:['Guard (Brawler)'],
  c3txt:(s, x, b) => [`Choose: gain ${koN(x.c3p, b('c3p'))} Power or gain ${koN(x.c3n, b('c3n'))} Guard.`]});
delete CARDS.ko_gloves.fury; delete CARDS.ko_gloves.up.cost;
DRUNK_OPTS.koGlove = [{id:'kP', name:'Power', text:'Gain Power'}, {id:'kG', name:'Guard', text:'Gain Guard'}];
{ const o = DRUNK_OPTS.koTrans[0]; Object.defineProperty(o, 'text', {get(){ return 'Lose all Guard: +1 Power per stack'; }, enumerable:true}); }
/* Startdeck: Ring Entrance als 11. Karte */
{ const sp = SPECS.brawler.find(x => x.id === 'knockout'); if(sp && !sp.starter.includes('ko_entrance')) sp.starter.splice(sp.starter.indexOf('knockout'), 0, 'ko_entrance'); }

/* ---------- Werte je Variante (stats) ---------- */
/* Unveraenderte Karten mit Sonderwerten (alter Mechanismus): nur ax-Zahlen je Variante */
const KOV_OLD = {
  ko_rope:    {N:{c3t:0}, U:{c3t:2}, F:{c3t:2}, FU:{c3t:3}},   // Taunt-Dauer in Zuegen (normal 1 ueber das Feld taunt); Kosten Foil/FU: siehe KOV (10.12.)
  ko_turtle:  {N:{c3m:4}, U:{c3m:4}, F:{c3m:6}, FU:{c3m:6}},
};
const KOV_KEEPCOST = new Set(['ko_turtle']);   // Foil macht diese Karte nie billiger
/* NADU-Seite: absolute Werte je Variante (N normal, U Upgrade, F Foil, FU Foil+Upgrade). Felder: Kartenwerte (power, guard, heal, draw, fury, block, selfWeak),
   ax-Zahlen (c3*) und Flags (delayed). Fehlt ein Feld in einer Variante, ist es 0. Kosten: N/U aus Karte + up.cost; Foil/FU sind 1 billiger, wenn sie gegenueber Normal
   bzw. Upgrade keinen Zahlenwert erhoehen (Foil-Engine-Regel), costF/costFU erzwingen einen Wert. */
const KOV = {
  dropguard:   {N:{selfWeak:2}, U:{selfWeak:2, block:4}, F:{selfWeak:2, draw:1}, FU:{selfWeak:2, block:4, draw:1}},
  handwraps:   {N:{power:1, draw:1}, U:{power:1, draw:2}, F:{power:1, draw:2}, FU:{power:2, draw:2}},
  ko_cover:    {N:{c3g:1, c3m:4}, U:{c3g:1, c3m:6}, F:{c3g:1, c3m:7}, FU:{c3g:1, c3m:9}},
  ko_jumprope: {N:{guard:1, draw:1}, U:{guard:1, draw:2}, F:{guard:1, draw:2}, FU:{guard:1, draw:3}},
  ko_gloves:   {N:{c3n:3, c3p:2}, U:{c3n:4, c3p:3}, F:{c3n:3, c3p:2}, FU:{c3n:4, c3p:3}},
  ko_again:    {N:{power:2}, U:{power:2}, F:{power:3}, FU:{power:3}},
  ko_bigtalk:  {N:{power:1}, U:{power:2}, F:{power:2}, FU:{power:3}},
  ko_strong:   {N:{power:3}, U:{power:3}, F:{power:4}, FU:{power:4}},
  ko_prep:     {N:{}, U:{c3n:1}, F:{c3g:1}, FU:{c3g:2, c3n:1}},
  ko_focus:    {N:{}, U:{power:1}, F:{}, FU:{power:1, guard:1}},
  ko_mate:     {N:{power:1}, U:{power:1}, F:{power:2}, FU:{power:2}},
  ko_feint:    {N:{power:1, guard:1}, U:{power:2, guard:2}, F:{power:2, guard:2}, FU:{power:3, guard:3}},
  ko_hard:     {N:{heal:5, c3n:2}, U:{heal:8, c3n:2}, F:{heal:8, c3n:2}, FU:{heal:8, c3n:3}},
  ko_hitme:    {N:{guard:4}, U:{guard:4}, F:{guard:6}, FU:{guard:6}},
  ko_jab:      {N:{guard:2}, U:{guard:2, power:1}, F:{guard:3}, FU:{guard:3, power:2}},
  ko_crowd:    {N:{power:2}, U:{power:2, guard:1}, F:{power:3}, FU:{power:3, guard:1}},
  ko_transfer: {N:{c3f:0}, U:{c3f:2}, F:{c3f:2}, FU:{c3f:2}},
  ko_triple:   {N:{power:1, guard:1}, U:{power:1, guard:1, delayed:1}, F:{power:1, guard:1}, FU:{power:1, guard:1, delayed:1}},
  ko_fff:      {N:{power:2, guard:2}, U:{power:2, guard:2, delayed:1}, F:{power:2, guard:2}, FU:{power:2, guard:2, delayed:1}},
  ko_overcharge:{N:{power:1}, U:{power:2}, F:{power:2}, FU:{power:3, fury:2}},
  ko_round2:   {N:{power:2, guard:2, c3k:4}, U:{power:2, guard:2, c3k:6}, F:{power:2, guard:2, c3k:6}, FU:{power:2, guard:2, c3k:9}},
  ko_unleash:  {N:{power:1}, U:{power:2}, F:{power:2}, FU:{power:3}},
  ko_knockyou: {N:{}, U:{}, F:{}, FU:{delayed:1}, costF:2, costFU:1},
  ko_lastresort:{N:{c3n:6, power:5}, U:{c3n:3, power:5, delayed:1}, F:{c3n:6, power:7}, FU:{c3n:3, power:7, delayed:1}},   // 10.12. (Nutzer): immer Might (alle Stile), Upgrade verliert 3 statt 6 Max HP (12.12.)
  ko_megaton:  {N:{c3m:2}, U:{c3m:3, c3d:1}, F:{c3m:3}, FU:{c3m:4, c3d:1}},
  ko_round1:   {N:{c3p:3, c3l:2}, U:{c3p:3, c3l:2}, F:{c3p:3, c3l:2}, FU:{c3p:3, c3l:2}},   // 10.12. (Nutzer): Foil nur 1 billiger, Max-HP-Verlust bleibt
  ko_rope:    {N:{}, U:{}, F:{}, FU:{}, costF:1, costFU:1},   // 10.12. (Nutzer): Foil und Foil+Upgrade kosten 1 (nicht 0); Taunt-Dauer in KOV_OLD
};
const KOV_TOP = ['power', 'guard', 'heal', 'draw', 'fury', 'block', 'selfWeak'];
const KOV_KEYS = {}; for(const k in KOV){ const S_ = new Set(); for(const v of ['N', 'U', 'F', 'FU']) for(const f in KOV[k][v]) S_.add(f); KOV_KEYS[k] = [...S_]; }
const KO_SPLIT = {ko_feint:'both', ko_triple:'both', ko_fff:'both', ko_round2:'both', ko_round1:'both', ko_knockyou:'both'};
const koVar = c => isFoil(c) ? (c.upgraded ? 'FU' : 'F') : (c.upgraded ? 'U' : 'N');
const koInc = (a, b) => { for(const k in a) if(typeof a[k] === 'number' && k !== 'delayed' && a[k] > (b[k] || 0)) return true; return false; };   // erhoeht a irgendeinen Zahlenwert gegenueber b?
function koVCost(key, v){ const d = CARDS[key], V = KOV[key], base = d.cost, upc = d.cost + ((d.up && d.up.cost) || 0);
  if(v === 'N') return base; if(v === 'U') return upc;
  if(v === 'F') return V.costF != null ? V.costF : Math.max(0, base - (koInc(V.F, V.N) ? 0 : 1));
  return V.costFU != null ? V.costFU : Math.max(0, upc - (koInc(V.FU, V.U) ? 0 : 1)); }
/* Zahl der Fury, die ein Kartenspiel im aktuellen Stil bringt (Fury-Feld + Power/Guard-Gewinn ueber den Stil; Muscle Memory/Granite Chin zaehlen mit) */
function koFuryGain(h, s){ let f = (s && s.fury) || 0; if(!h || !s) return f;
  if(h.koStyle === 'off'){ const p = s.power || 0; f += KO_FURY_PER_POWER * (p + (p > 0 ? (h.status.koMuscle || 0) : 0)); }
  else if(h.koStyle === 'def'){ const g = s.guard || 0; f += KO_FURY_PER_GUARD * (g + (g > 0 ? (h.status.koGranite || 0) : 0)); }
  return f; }
const KO_FURY_PER_POWER = 2, KO_FURY_PER_GUARD = 1;
{ const _st = stats; stats = function(c){
    const s = _st.apply(this, arguments);
    try { if(!c) return s; const d = CARDS[c.key]; if(!d) return s;
      const isKo = d.spec === 'knockout';
      if(isKo && KOV_OLD[c.key]){ const v = koVar(c); s.ax = {...s.ax, ...KOV_OLD[c.key][v]}; }
      if(isKo && KOV_KEEPCOST.has(c.key) && s.foilCost){                // Foil-Rabatt zuruecknehmen: Kosten wie ohne Foil (inkl. Infinite), nicht pauschal +1 (Infinite ging sonst an der 0-Grenze verloren)
        const u = _st.call(this, {...c, foil:false, gems:(c.gems || []).filter(g => g.type !== 'foilgem'), _c3fb:1}); s.cost = u.cost; delete s.foilCost; }
      if(isKo && KOV[c.key]){                                // NADU-Werte (Edelsteine bleiben als Differenz zum Kartenwert ohne Edelsteine erhalten)
        const v = koVar(c), T = KOV[c.key][v] || {}, ref = _st.call(this, {...c, koCheapF:null, _gmRef:1, gems:(c.gems || []).filter(g => g.type === 'foilgem')});   // _gmRef: ohne Deck-Bolster/Malice (15.12., sonst hob sich der Bonus auf: Overcharge FU+Bolster 3 statt 4); koCheapF raus: Battle-Tactics-Rabatt steckt in s.cost und bleibt erhalten
        for(const k of KOV_KEYS[c.key]){
          if(KOV_TOP.includes(k)) s[k] = Math.max(0, (s[k] || 0) - (ref[k] || 0) + (T[k] || 0));
          else if(k === 'delayed') s.delayed = !!T.delayed;
          else s.ax = {...s.ax, [k]:T[k] || 0}; }
        const tc = koVCost(c.key, v);
        if(isFoil(c)){                                       // Foil: Engine-Rabatt und Edelstein-Rabatt schneiden bei 0 ab -> Kosten aus Sollwert plus Edelstein-Differenz (Referenz ohne Foil), Battle Tactics danach
          const nf = {...c, koCheapF:null, foil:false, gems:(c.gems || []).filter(g => g.type !== 'foilgem'), _c3fb:1};
          const dG = _st.call(this, nf).cost - _st.call(this, {...nf, gems:[]}).cost;
          s.cost = Math.max(0, tc + dG);
          if(c.koCheapF != null && c.koCheapF === S.fight && inCombat() && s.cost > 0) s.cost = Math.max(0, s.cost - (c.koCheapN || 1)); }
        else s.cost = Math.max(0, s.cost - ref.cost + tc);
        const sp = KO_SPLIT[c.key];                                  // Might/Guard je Kampfstil: offensiv nur Power (Might), defensiv nur Guard; ohne Stil beide (Last Resort: nur Power)
        if(sp){ const st = koStyleOfCard(c, d); s.ax = {...s.ax, koSt:st || ''};
          if(st === 'off') s.guard = 0;                              // 12.12.: ganz streichen (Edelstein-Aufschlag darf den gestrichenen Wert nicht wieder auf 1+ heben)
          else if(st === 'def') s.power = 0;
          else if(sp === 'one') s.guard = 0; }
        if((v === 'F' || v === 'FU') && tc < koVCost(c.key, v === 'F' ? 'N' : 'U')) s.foilCost = true; else delete s.foilCost;
        if(typeof gmvLate === 'function') gmvLate(c, s);            // 11.12.: Blood Pact/Opener/Gamble/Value-Zusatzwerte auf den Tabellenwerten (gem_vals.js)
      }
      if(d.punchCard){                                                   // Counter Punch: Upgrade je Kampfstil (Offensiv / Defensiv)
        const st = koStyleOfCard(c, d), up = !!c.upgraded, fo = isFoil(c), ref = _st.call(this, {...c, gems:(c.gems || []).filter(g => g.type === 'foilgem')});
        const def = st === 'def';
        const dmg = up ? (def ? (fo ? 15 : 10) : (fo ? 25 : 20)) : (fo ? 15 : 10);   // 13.12. (Nutzer): offensiv-Upgrade 20 (Foil 25) statt 15/20, dafuer kein %-Max-HP-Schaden mehr
        s.punchDmg = s.punchDmg - ref.punchDmg + dmg;
        s.punchEhp = 0; s.punchGuard = up && def ? 1 : 0;
        s.punchBoth = up && !st; }
      if(c.key === 'ko_unleash' && inCombat()){ const kh = koHero(); if(kh && (kh.status.fury || 0) + koFuryGain(kh, s) >= 15) s.ax = {...s.ax, needT:1}; else s.ax = {...s.ax, needT:0}; }   // Zielwahl nur, wenn die Bedingung greift
    } catch(e){ console.error(e); }
    return s; }; }

/* ---------- Fury-Quellen ---------- */
let KO_GR = false;                                                      // Granite Chin loest sich nicht selbst aus
let KO_PW = false;
{ const _as = applyStatus; applyStatus = function(u, k, n){                                  // Offensiv: 2 Fury je gewonnenem Power-(Might-)Stapel (innerhalb von Muscle Memory: dessen Zusatz-Power gibt eigenes Fury)
    if(k !== 'power' || !(n > 0) || !u || !u.hero || u.spec !== 'knockout' || u.dead || u.koStyle !== 'off') return _as.apply(this, arguments);
    const p0 = u.status.power || 0, r = _as.apply(this, arguments), got = (u.status.power || 0) - p0;
    if(got > 0){ try { gainFury(u, KO_FURY_PER_POWER * got, 'might'); } catch(e){ console.error(e); } }
    return r; }; }
{ const _as = applyStatus; applyStatus = function(u, k, n){                                  // Muscle Memory: +N Power je Power-Gewinn
    if(k !== 'power' || !(n > 0) || !u || !u.hero || u.spec !== 'knockout' || u.dead || KO_PW || !u.status.koMuscle) return _as.apply(this, arguments);
    const r = _as.apply(this, arguments); KO_PW = true; try { applyStatus(u, 'power', u.status.koMuscle); } finally { KO_PW = false; } return r; }; }
{ const _as = applyStatus; applyStatus = function(u, k, n){
    if(k !== 'guard' || !(n > 0) || !u || !u.hero || u.spec !== 'knockout' || u.dead) return _as.apply(this, arguments);
    const g0 = u.status.guard || 0, r = _as.apply(this, arguments), got = (u.status.guard || 0) - g0;
    if(got > 0){
      try { const gr = !KO_GR ? (u.status.koGranite || 0) : 0;
        if(gr > 0){ KO_GR = true; try { applyStatus(u, 'guard', gr); } finally { KO_GR = false; } }      // Granite Chin: +N Guard je Guard-Gewinn
        if(u.koStyle === 'def') gainFury(u, KO_FURY_PER_GUARD * got, 'guard');            // Defensiv: 1 Fury pro gewonnenem Guard (jede Quelle: Karten, Edelsteine, Mitspieler, Passive)
      } catch(e){ console.error(e); } }
    return r; }; }
{ const _dd = dealDamage; dealDamage = function(t, amount){
    if(!(t && t.hero && t.spec === 'knockout' && t.status && (t.status.koNails || (t.koComeR != null && t.koComeR >= S.round)))) return _dd.apply(this, arguments);
    const g0 = t.status.guard || 0, r = _dd.apply(this, arguments);
    try { if(!S._thornHit && !t.dead && S.actor && !S.actor.hero){
      if(g0 > 0 && amount > 0 && t.status.koNails) heal(t, t.status.koNails);                // Tough as Nails: Heilung je Treffer, solange Guard da ist
      if(amount > 0 && t.koComeR != null && t.koComeR >= S.round) applyStatus(t, 'guard', 1);   // Come and Get It: jeder Treffer gibt 1 Guard
    } } catch(e){ console.error(e); }
    return r; }; }
{ const _kp = knockoutPunch; knockoutPunch = async function(h){
    const keep = (h && h.status && h.status.koKeep) || 0, mega = (h && h.status && h.status.koMega) || 0;
    if(keep) delete h.status.koKeep;
    if(mega){ delete h.status.koMega; const ex = Math.min(mega, Math.floor((h.koOverFury || 0) / 5)); if(ex) h.status.combo = (h.status.combo || 0) + ex; }   // Megaton: +1 Treffer je 5 Fury
    const r = await _kp.apply(this, arguments);
    if(keep && !h.dead){ h.status.fury = (h.status.fury || 0) + Math.min(9, keep); updateUnit(h); }   // Second Round: nach dem Schlag bleibt Fury
    return r; }; }
{ const _pp = koPunchPlan; koPunchPlan = function(h, hi){                // Vorschau (Tooltip/Heilung) kennt Megaton
    const m = h && h.status && h.status.koMega; if(!m) return _pp.apply(this, arguments);
    const ex = Math.min(m, Math.floor((h.status.fury || 0) / 5)), c0 = h.status.combo; if(ex) h.status.combo = (c0 || 0) + ex;
    try { return _pp.apply(this, arguments); } finally { if(ex){ if(c0) h.status.combo = c0; else delete h.status.combo; } } }; }
{ const _co = cndOn; cndOn = function(key, n){
    if(key === 'koFuryAfter'){ const x = CND_CTX; return !!(x && x.live && x.h && (x.h.status.fury || 0) + (x.s ? koFuryGain(x.h, x.s) : 0) >= n); }
    if(key === 'koFury'){ const x = CND_CTX; return !!(x && x.live && x.h && (x.h.status.fury || 0) >= n); }
    return _co.apply(this, arguments); }; }
{ const _ff = koFightReset; koFightReset = function(h){ _ff.apply(this, arguments); try { if(h && h.status){ delete h.status.koKeep; delete h.status.koMega; } h.koComeR = null; } catch(e){} }; }
{ const _ss = stateStr; stateStr = function(){ let t = _ss.apply(this, arguments); try { for(const h of heroList()) if(h.koStyle) t += `|ks${h.id}:${h.koStyle}`; } catch(e){} return t; }; }   // Stil gehoert zum Pruefwert (Koop/Speichern)

/* ---------- Karten-Logik ---------- */
Object.assign(C3H, {
  koglove:{post:async (h, c, s, d, K) => { const o = K.opt || S.playOpt || 'kP';
    if(o === 'kG') applyStatus(h, 'guard', s.ax.c3n); else applyStatus(h, 'power', s.ax.c3p); }},
  kocover:{post:async (h, c, s) => { applyStatus(h, 'guard', s.ax.c3g); const n = Math.min(s.ax.c3m, h.status.guard || 0); if(n > 0) heal(h, n); }},
  koturtle:{post:async (h, c, s) => { applyStatus(h, 'guard', 1); const g = h.status.guard || 0, ex = Math.min(s.ax.c3m, g); if(ex > 0) applyStatus(h, 'guard', ex); }},
  kocome:{post:async (h) => { h.koComeR = S.round; h.guardLock = true; updateUnit(h); }},
  kobigtalk:{post:async (h) => { if((h.status.fury || 0) >= 10) c3Energy(h, 1); }},
  koround2:{post:async (h, c, s) => { h.status.koKeep = Math.min(9, (h.status.koKeep || 0) + s.ax.c3k); updateUnit(h); }},
  kounleash:{post:async (h, c, s, d, K) => { const t = K.c3t; if((h.status.fury || 0) < 15 || !t || t.hero || t.dead) return;     // Fokus wie Focus: der Schlag am Rundenende trifft das gewaehlte Ziel (tot: normale Zielwahl)
    (S.enemies || []).forEach(e => delete e.status.koFocused); h.koFocus = t.id; t.status.koFocused = 1; updateUnit(t); }},
  kotaunt:{post:async (h, c, s) => { if(s.ax.c3t > 0) plTaunt(h, s.ax.c3t); }},
  komegaton:{post:async (h, c, s) => { h.status.koMega = (h.status.koMega || 0) + s.ax.c3m; if(s.ax.c3d) h.koDelayArm = true; updateUnit(h); }},
  kostyle:{post:async (h, c, s, d, K) => { if(h.koStyle) return;                       // der Stil laesst sich nur einmal waehlen (Kopien: nur Karten ziehen)
    const o = K.opt || S.playOpt || 'off'; if(!KO_STYLE[o]) return;
    h.koStyle = o; updateUnit(h);                                                        // bleibt fuer den Run (Heldenobjekt, Schnappschuss und Wiedergabe)
    if(!PREVIEW && !FASTFWD && !mine(h.id)) koStyleToast(h, o); }},
});
/* ---------- Might/Guard je Kampfstil (10.12., Nutzer): offensiv Power, defensiv Guard; ohne Stil beide ---------- */
{ Object.assign(CARDS.ko_knockyou, {ax:{c3:'kodouble'}, up:{cost:-1}, upText:'Costs 2',
    c3txt:(s, x) => [(x.koSt === 'off' ? 'Double your Power' : x.koSt === 'def' ? 'Double your Guard' : 'Double your Power and Guard') + ' (max +10).']});   /* 30.12. (Nutzer): hoechstens 10 dazu, vorher 15 */
  Object.assign(CARDS.ko_round1, {c3txt:(s, x) => ['Knock out an enemy. Elites and bosses instead take 33% of their Max HP.',
    `Gain ${x.c3p} ${x.koSt === 'off' ? 'Power' : x.koSt === 'def' ? 'Guard' : 'Power and ' + x.c3p + ' Guard'}.`, ...(x.c3l > 0 ? [`Lose ${x.c3l} Max HP permanently.`] : [])]});
  const L = CARDS.ko_lastresort; delete L.ax.c3m; L.power = 0; L.guard = 0; L.up = {delayed:true, ax:{c3n:-3}}; L.upText = 'Delayed, loses 3 Max HP';
  L.c3txt = (s, x) => ['Next Counter Punch hits ALL, +2 damage per Power gained, Guard or HP lost.',
    'Take damage equal to 25% of your Max HP (never lethal).', ...(x.c3n > 0 ? [`Lose ${x.c3n} Max HP permanently.`] : [])];
  L.c3kw = [...(L.c3kw || []), 'Fury (Knockout Champion)'];
}
Object.assign(C3H, {
  kodouble:{post:async (h) => { const st = h.koStyle, p = st !== 'def' ? (h.status.power || 0) : 0, g = st !== 'off' ? (h.status.guard || 0) : 0;
    if(p) applyStatus(h, 'power', Math.min(10, p)); if(g) applyStatus(h, 'guard', Math.min(10, g)); }},
  koround:{post:async (h, c, s, d, K) => { const t = K.c3t; if(!t || t.hero || t.dead) return;
    const big = t.boss || t.elite, amount = big ? Math.round(t.maxHp * .33) : t.hp + (t.block || 0) + 999;
    const pa = S.actor; S.actor = h; const b = t.block; if(!big){ t.block = 0; } const dealt = dealDamage(t, amount); if(!big && !t.dead && t.hp > 0) t.block = b; S.actor = pa;
    if(!PREVIEW){ floatText(t, 'K.O.!', 'crit-f'); }
    if(t.hp <= 0 && !t.dead){ const pa2 = S.actor; S.actor = h; killEnemy(t); S.actor = pa2; }
    if(s.ax.c3p > 0){ if(h.koStyle !== 'def') applyStatus(h, 'power', s.ax.c3p); if(h.koStyle !== 'off') applyStatus(h, 'guard', s.ax.c3p); }
    if(s.ax.c3l > 0){ h.maxHp = Math.max(1, h.maxHp - s.ax.c3l); h.hp = Math.min(h.hp, h.maxHp); } updateUnit(h); }},
  /* Last Resort: Power/Guard kommen ueber die Kartenwerte; der Bonus gilt fuer den naechsten Counter Punch, der feuert. Fury wird nicht auf 10 gesetzt, kein Sofort-Ausloesen */
  kolast:{pre:(h, c, s, d, t, r, K) => { K.koLR0 = {p:h.koPowGain || 0, g:h.koGuardLost || 0, hp:h.koHpLost || 0}; },   // Stand vor der Karte (Version B)
    post:async (h, c, s, d, K) => { h.koLast = true; h.koLRBase = (K && K.koLR0) || {p:h.koPowGain || 0, g:h.koGuardLost || 0, hp:h.koHpLost || 0};
    const loss = Math.min(Math.round(h.maxHp * .25), Math.max(0, (h.hp || 0) - 1)); if(loss > 0){ const pa = S.actor; S.actor = null; loseHP(h, loss, 'dmg'); S.actor = pa; }
    if(s.ax.c3n > 0){ h.maxHp = Math.max(1, h.maxHp - s.ax.c3n); h.hp = Math.min(h.hp, h.maxHp); }
    updateUnit(h); checkHeroDeaths(); }},   /* 10.12. Nutzer: kein Sofort-Ausloesen mehr, nur Bonus auf den naechsten Counter Punch */
});
/* ---------- Statussymbole, Glossar ---------- */
Object.assign(SVG, {
  koStyOffIcon: KRI('<path d="M8 19 Q7 5 20 5 Q33 5 33 19 Q34 29 25 31 H15 Q7 29 8 19Z" fill="#e8342a" stroke="#4a0a08" stroke-width="2" stroke-linejoin="round"/><rect x="14" y="30" width="13" height="7" rx="2" fill="#f4f0e8" stroke="#4a0a08" stroke-width="1.8"/><path d="M12 12 Q16 8 22 8" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".4"/><text x="25" y="22" text-anchor="middle" font-size="12" font-weight="900" fill="#ffd24a" stroke="#4a0a08" stroke-width=".9">+1</text>'),
  koStyDefIcon: KRI('<path d="M20 3 L34 8 V20 Q34 31 20 37 Q6 31 6 20 V8Z" fill="#3a7aff" stroke="#0a1a4a" stroke-width="2" stroke-linejoin="round"/><path d="M20 9 L29 12 V20 Q29 27 20 31 Q11 27 11 20 V12Z" fill="#1c3a9a" stroke="#9fe0ff" stroke-width="1.4"/><path d="M20 12 Q25 18 22 22 Q26 22 25 17 Q29 24 24 27 Q20 29 16 26 Q13 22 16 17 Q17 20 19 20 Q17 16 20 12Z" fill="#ff7a2a" stroke="#4a1a08" stroke-width="1"/>'),
  koStyleIcon: KRI('<path d="M20 4 A16 16 0 0 0 20 36 L22 27 L18 21 L23 15 L19 10Z" fill="#e8342a" stroke="#1a0a0a" stroke-width="2" stroke-linejoin="round"/><path d="M20 4 A16 16 0 0 1 20 36 L22 27 L18 21 L23 15 L19 10Z" fill="#3a7aff" stroke="#0a1a4a" stroke-width="2" stroke-linejoin="round"/><path d="M19 10 L23 15 L18 21 L22 27" stroke="#ffe27a" stroke-width="2" fill="none" stroke-linejoin="round"/>'),
  koNailsIcon: KRI('<path d="M20 35 Q3 23 7 12 Q12 4 20 11 Q28 4 33 12 Q37 23 20 35Z" fill="#e8342a" stroke="#4a0a08" stroke-width="2" stroke-linejoin="round"/><path d="M9 33 L31 11" stroke="#0a0614" stroke-width="5.4" stroke-linecap="round"/><path d="M9 33 L31 11" stroke="#c8d0da" stroke-width="3" stroke-linecap="round"/><circle cx="31" cy="11" r="3.6" fill="#e0e6ee" stroke="#0a0614" stroke-width="1.6"/>'),
  koGraniteIcon: KRI('<path d="M7 15 Q9 5 20 5 Q31 5 33 15 L34 26 Q31 35 20 36 Q9 35 6 26Z" fill="#8a8f9a" stroke="#22262e" stroke-width="2" stroke-linejoin="round"/><path d="M14 7 L18 14 L15 19 L19 25" stroke="#4a4e58" stroke-width="1.8" fill="none" stroke-linejoin="round"/><path d="M28 18 V30 M22 24 H34" stroke="#0a1a4a" stroke-width="5" stroke-linecap="round"/><path d="M28 18 V30 M22 24 H34" stroke="#7fc8ff" stroke-width="2.6" stroke-linecap="round"/>'),
  koKeepIcon: KRI('<path d="M10 31 Q5 18 14 10 Q14 18 18 18 Q16 9 24 3 Q24 13 30 16 Q35 24 29 31Z" fill="#ff7a2a" stroke="#4a1a08" stroke-width="2" stroke-linejoin="round"/><path d="M16 29 Q14 23 19 20 Q19 25 22 25 Q25 25 24 29Z" fill="#ffd24a"/><path d="M5 35 H35" stroke="#0a0614" stroke-width="5" stroke-linecap="round"/><path d="M5 35 H35" stroke="#ffd24a" stroke-width="2.6" stroke-linecap="round"/>'),
  koMegaIcon: KRI('<path d="M20 2 L24 13 L36 11 L28 20 L37 30 L25 27 L20 38 L16 27 L3 30 L12 20 L4 11 L16 13Z" fill="#ffc23a" stroke="#6a2a08" stroke-width="2" stroke-linejoin="round"/><circle cx="20" cy="20" r="8" fill="#8a1218" stroke="#2a0408" stroke-width="2"/><path d="M15 18 Q17 15 21 16" stroke="#fff" stroke-width="1.4" fill="none" stroke-linecap="round" opacity=".4"/>'),
  koMuscleIcon: KRI('<path d="M6 30 Q4 18 12 14 Q14 6 22 8 Q30 8 31 15 Q35 17 34 24 Q33 31 25 33 L13 34Z" fill="#e8a070" stroke="#5a2a10" stroke-width="2" stroke-linejoin="round"/><path d="M14 18 Q20 13 27 17" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".4"/><path d="M20 20 V30 M15 25 H25" stroke="#5a2a10" stroke-width="5" stroke-linecap="round"/><path d="M20 20 V30 M15 25 H25" stroke="#ffd24a" stroke-width="2.6" stroke-linecap="round"/>'),
  koComeIcon: KRI('<path d="M20 3 L34 8 V20 Q34 31 20 37 Q6 31 6 20 V8Z" fill="#7ab8ff" stroke="#0a2a4a" stroke-width="2" stroke-linejoin="round"/><path d="M20 12 V28 M12 20 H28" stroke="#0a2a4a" stroke-width="5.4" stroke-linecap="round"/><path d="M20 12 V28 M12 20 H28" stroke="#fff4c8" stroke-width="2.8" stroke-linecap="round"/>'),
});
Object.assign(STATUS, {
  koStyOff:{icon:'koStyOffIcon', flag:true, locked:true, tip:() => 'Super Duper Mega Puncher (offensive): whenever you gain Power, gain 2 Fury per stack (whole run).'},
  koStyDef:{icon:'koStyDefIcon', flag:true, locked:true, tip:() => 'Ultra Strong Hit-Me Man (defensive): whenever you gain Guard, gain 1 Fury per stack (whole run).'},
  koNails:{icon:'koNailsIcon', tip:n => `Tough as Nails: whenever you are hit while you have Guard, heal ${n} HP.`},
  koGranite:{icon:'koGraniteIcon', tip:n => `Granite Chin: whenever you gain Guard, gain ${n} more.`},
  koKeep:{icon:'koKeepIcon', tip:n => `Second Round: after your next Counter Punch, keep ${n} Fury.`},
  koMega:{icon:'koMegaIcon', tip:(n, u) => `Megaton Punch: your next Counter Punch hits 1 more time per 5 Fury it fires with (max ${n}).${u && u.koDelayArm ? ' It is delayed by 1 turn.' : ''}`},
  koMuscle:{icon:'koMuscleIcon', tip:n => `Muscle Memory: whenever you gain Power, gain ${n} more.`},
  koCome:{icon:'koComeIcon', flag:true, tip:() => "Come and Get It: until your next turn, hits don't remove your Guard and give you 1 Guard each."},
});
Object.assign(STATUS_LABEL, {koStyOff:'Super Duper Mega Puncher', koStyDef:'Ultra Strong Hit-Me Man', koNails:'Tough as Nails', koGranite:'Granite Chin', koKeep:'Second Round', koMega:'Megaton Punch', koMuscle:'Muscle Memory', koCome:'Come and Get It'});
['koStyOff', 'koStyDef'].forEach(k => LOCKED_BUFFS.add(k));             // feste Mechanik (Unremovable, Regel 14)
GLOSS_STATUS.push(
  ['koStyleIcon', 'Fighting Style (Knockout Champion)', 'Chosen once per run with the card Ring Entrance: Super Duper Mega Puncher (offense) or Ultra Strong Hit-Me Man (defense). It lasts for the whole run and cannot be removed.'],
  ['koStyOffIcon', 'Super Duper Mega Puncher (Knockout Champion)', 'Fighting style (offensive): whenever you gain Power, gain 2 Fury per stack. Every hit you take still gives 1 Fury.'],
  ['koStyDefIcon', 'Ultra Strong Hit-Me Man (Knockout Champion)', 'Fighting style (defensive): whenever you gain Guard, gain 1 Fury per stack. Every hit you take still gives 1 Fury.'],
  ['koNailsIcon', 'Tough as Nails (Buff)', 'Until the end of the fight: whenever you are hit while you have Guard, heal HP.'],
  ['koMuscleIcon', 'Muscle Memory (Buff)', 'Until the end of the fight: whenever you gain Power, gain more Power.'],
  ['koGraniteIcon', 'Granite Chin (Buff)', 'Until the end of the fight: whenever you gain Guard, gain more Guard.']);
/* 10.12.: Aegis als Hover-Begriff (Feint); Fury-Glossar nennt die Kampfstil-Quellen */
GLOSS_STATUS.push(['aegisIcon', 'Aegis', 'A shield that absorbs damage before Block and HP.']);
try { const fg = GLOSS_STATUS.find(g => g[0] === 'furyIcon' && g[1] === 'Fury (Knockout Champion)'); if(fg && !/fighting style/i.test(fg[2])) fg[2] = fg[2].replace('+1 per enemy hit taken.', '+1 per enemy hit taken. Fighting style: offensive gives 2 Fury per Power gained, defensive 1 Fury per Guard gained.'); } catch(e){}
try { KW_SCAN = null; } catch(e){}
{ const _cd = cardDesc; cardDesc = function(c){ let out = _cd.apply(this, arguments); try { if(c && c.key === 'ko_down') out = out.replace('<b class="buffline">Until the end of the fight:</b> ', ''); } catch(e){} return out; }; }   // Down With All: gilt nur fuer den naechsten Schlag, kein "Until the end of the fight"
Object.assign(KW_TERMS, {'Fighting Style (Knockout Champion)':['fighting style', 'Fighting Style'], 'Super Duper Mega Puncher (Knockout Champion)':['Super Duper Mega Puncher', 'Offensive'], 'Ultra Strong Hit-Me Man (Knockout Champion)':['Ultra Strong Hit-Me Man', 'Defensive']});
{ const _uu = updateUnit; updateUnit = function(u){                    // Stil-Symbol (Unremovable) und Come-and-Get-It-Zustand am Helden
    try { if(!PREVIEW && u && u.hero && u.spec === 'knockout' && u.status){ const st = u.status;
      if(u.koStyle === 'off') st.koStyOff = 1; else delete st.koStyOff;
      if(u.koStyle === 'def') st.koStyDef = 1; else delete st.koStyDef;
      if(u.koComeR != null && u.koComeR >= S.round && inCombat()) st.koCome = 1; else delete st.koCome; } } catch(e){}
    return _uu.apply(this, arguments); }; }

{ const _il = isLockedBuff; isLockedBuff = function(u, k){ return (u && u.hero && (k === 'koStyOff' || k === 'koStyDef')) || _il.apply(this, arguments); }; }   // Tooltip "Unremovable" auch am Helden

/* ---------- Counter Punch: Upgrade nur mit gewaehltem Kampfstil, Stil-Stichwoerter im Text ---------- */
{ const _cu = canUpgrade; canUpgrade = function(c){ const r = _cu.apply(this, arguments);
    try { if(r && c && c.key === 'knockout'){ const o = heroOfCard(c) || koHero(); if(!(o && o.spec === 'knockout' && o.koStyle)) return false; } } catch(e){}
    return r; }; }
{ const _ck = cardKeywords; cardKeywords = function(c, txt){ const N = _ck.apply(this, arguments);
    try { if(c && c.key === 'knockout' && Array.isArray(N)){ const st = koStyleOfCard(c, CARDS.knockout), add = n => { if(!N.includes(n)) N.push(n); };
      if(c.upgraded && (!st || st === 'off')) add('Super Duper Mega Puncher (Knockout Champion)'); if(c.upgraded && (!st || st === 'def')) add('Ultra Strong Hit-Me Man (Knockout Champion)'); } } catch(e){}
    return N; }; }

/* ---------- Kartenbilder (54x54, eigene Motive, Quelle tools/knockout_rework_arts.py) ---------- */
const KO_ARTS = {
 "ko_muscle": "<circle cx=\"27\" cy=\"27\" r=\"24\" fill=\"#2a1612\"/><path d=\"M10 40 Q6 24 16 20 Q18 8 29 10 Q40 10 41 20 Q47 23 45 33 Q43 42 32 43 L16 44Z\" fill=\"#e8a070\" stroke=\"#0a0614\" stroke-width=\"2\" stroke-linejoin=\"round\"/><path d=\"M18 24 Q27 17 37 22\" stroke=\"#fff\" stroke-width=\"1.2\" fill=\"none\" stroke-linecap=\"round\" opacity=\".35\"/><path d=\"M22 28 Q27 33 33 28\" stroke=\"#b8704a\" stroke-width=\"2\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M41 6 L43 11 L48 12 L43 14 L41 19 L39 14 L34 12 L39 11Z\" fill=\"#ffd24a\" stroke=\"#0a0614\" stroke-width=\"1.4\" stroke-linejoin=\"round\"/><path d=\"M8 12 H16 M12 8 V16\" stroke=\"#ff7a3a\" stroke-width=\"2.6\" stroke-linecap=\"round\"/>",
 "ko_entrance": "<circle cx=\"27\" cy=\"27\" r=\"24\" fill=\"#1a1428\"/><path d=\"M4 6 L20 48 H2Z\" fill=\"#ff4a3a\" opacity=\".55\"/><path d=\"M50 6 L34 48 H52Z\" fill=\"#3a8aff\" opacity=\".55\"/><path d=\"M18 16 Q27 10 36 16 L40 46 H14Z\" fill=\"#d82a3a\" stroke=\"#0a0614\" stroke-width=\"2\" stroke-linejoin=\"round\"/><path d=\"M27 14 V46\" stroke=\"#0a0614\" stroke-width=\"1.6\"/><path d=\"M21 15 L27 24 L33 15\" fill=\"#ffd24a\" stroke=\"#0a0614\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-width=\"1.6\"/><path d=\"M15 38 H39\" stroke=\"#ffd24a\" stroke-width=\"3\"/><path d=\"M20 20 Q19 28 19 34\" stroke=\"#fff\" stroke-width=\"1.1\" fill=\"none\" stroke-linecap=\"round\" opacity=\".3\"/><circle cx=\"4\" cy=\"6\" r=\"3\" fill=\"#ffe6a0\" stroke=\"#0a0614\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-width=\"1.4\"/><circle cx=\"50\" cy=\"6\" r=\"3\" fill=\"#ffe6a0\" stroke=\"#0a0614\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-width=\"1.4\"/>",
 "ko_rope": "<circle cx=\"27\" cy=\"27\" r=\"24\" fill=\"#16223a\"/><path d=\"M4 18 H50\" stroke=\"#e83a2a\" stroke-width=\"3.4\"/><path d=\"M4 29 H50\" stroke=\"#f4f0e8\" stroke-width=\"3.4\"/><path d=\"M4 40 H50\" stroke=\"#2a6aff\" stroke-width=\"3.4\"/><rect x=\"3\" y=\"12\" width=\"5\" height=\"34\" rx=\"1.5\" fill=\"#8a8aa0\" stroke=\"#0a0614\" stroke-width=\"2\" stroke-linejoin=\"round\"/><circle cx=\"31\" cy=\"20\" r=\"8\" fill=\"#f0c090\" stroke=\"#0a0614\" stroke-width=\"2\" stroke-linejoin=\"round\"/><path d=\"M24 28 Q31 26 38 28 L40 46 H22Z\" fill=\"#c82a3a\" stroke=\"#0a0614\" stroke-width=\"2\" stroke-linejoin=\"round\"/><g transform=\"translate(22 22) scale(0.8 0.8)\"><path d=\"M-9 -2 Q-10 -11 -1 -11 Q9 -11 10 -2 Q11 7 3 9 H-6 Q-10 7 -9 -2Z\" fill=\"#2a7aff\" stroke=\"#0a0614\" stroke-width=\"2\" stroke-linejoin=\"round\"/><path d=\"M-6 9 H4 V14 H-6Z\" fill=\"#f4f0e8\" stroke=\"#0a0614\" stroke-width=\"2\" stroke-linejoin=\"round\"/><path d=\"M-9 -1 Q-14 -2 -13 3 Q-12 7 -8 5\" fill=\"#2a7aff\" stroke=\"#0a0614\" stroke-width=\"2\" stroke-linejoin=\"round\"/><path d=\"M-5 -7 Q-1 -9 4 -8\" stroke=\"#fff\" stroke-width=\"1.1\" fill=\"none\" stroke-linecap=\"round\" opacity=\".3\"/></g><g transform=\"translate(40 24) scale(-0.8 0.8)\"><path d=\"M-9 -2 Q-10 -11 -1 -11 Q9 -11 10 -2 Q11 7 3 9 H-6 Q-10 7 -9 -2Z\" fill=\"#2a7aff\" stroke=\"#0a0614\" stroke-width=\"2\" stroke-linejoin=\"round\"/><path d=\"M-6 9 H4 V14 H-6Z\" fill=\"#f4f0e8\" stroke=\"#0a0614\" stroke-width=\"2\" stroke-linejoin=\"round\"/><path d=\"M-9 -1 Q-14 -2 -13 3 Q-12 7 -8 5\" fill=\"#2a7aff\" stroke=\"#0a0614\" stroke-width=\"2\" stroke-linejoin=\"round\"/><path d=\"M-5 -7 Q-1 -9 4 -8\" stroke=\"#fff\" stroke-width=\"1.1\" fill=\"none\" stroke-linecap=\"round\" opacity=\".3\"/></g>",
 "ko_cover": "<circle cx=\"27\" cy=\"27\" r=\"24\" fill=\"#122a3a\"/><path d=\"M27 6 L45 12 V26 Q45 40 27 48 Q9 40 9 26 V12Z\" fill=\"#4ab0ff\" stroke=\"#0a0614\" stroke-width=\"2\" stroke-linejoin=\"round\"/><path d=\"M14 14 L27 10\" stroke=\"#fff\" stroke-width=\"1.1\" fill=\"none\" stroke-linecap=\"round\" opacity=\".3\"/><g transform=\"translate(19 27) scale(0.85 0.85)\"><path d=\"M-9 -2 Q-10 -11 -1 -11 Q9 -11 10 -2 Q11 7 3 9 H-6 Q-10 7 -9 -2Z\" fill=\"#1a4ad8\" stroke=\"#0a0614\" stroke-width=\"2\" stroke-linejoin=\"round\"/><path d=\"M-6 9 H4 V14 H-6Z\" fill=\"#f4f0e8\" stroke=\"#0a0614\" stroke-width=\"2\" stroke-linejoin=\"round\"/><path d=\"M-9 -1 Q-14 -2 -13 3 Q-12 7 -8 5\" fill=\"#1a4ad8\" stroke=\"#0a0614\" stroke-width=\"2\" stroke-linejoin=\"round\"/><path d=\"M-5 -7 Q-1 -9 4 -8\" stroke=\"#fff\" stroke-width=\"1.1\" fill=\"none\" stroke-linecap=\"round\" opacity=\".3\"/></g><g transform=\"translate(35 27) scale(-0.85 0.85)\"><path d=\"M-9 -2 Q-10 -11 -1 -11 Q9 -11 10 -2 Q11 7 3 9 H-6 Q-10 7 -9 -2Z\" fill=\"#1a4ad8\" stroke=\"#0a0614\" stroke-width=\"2\" stroke-linejoin=\"round\"/><path d=\"M-6 9 H4 V14 H-6Z\" fill=\"#f4f0e8\" stroke=\"#0a0614\" stroke-width=\"2\" stroke-linejoin=\"round\"/><path d=\"M-9 -1 Q-14 -2 -13 3 Q-12 7 -8 5\" fill=\"#1a4ad8\" stroke=\"#0a0614\" stroke-width=\"2\" stroke-linejoin=\"round\"/><path d=\"M-5 -7 Q-1 -9 4 -8\" stroke=\"#fff\" stroke-width=\"1.1\" fill=\"none\" stroke-linecap=\"round\" opacity=\".3\"/></g>",
 "ko_jumprope": "<circle cx=\"27\" cy=\"27\" r=\"24\" fill=\"#3a1410\"/><path d=\"M12 38 Q27 -6 42 38\" stroke=\"#ffd24a\" stroke-width=\"3.4\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M12 38 Q27 -6 42 38\" stroke=\"#0a0614\" stroke-width=\"5.6\" fill=\"none\" opacity=\".35\"/><path d=\"M12 38 Q27 -6 42 38\" stroke=\"#ffd24a\" stroke-width=\"3\" fill=\"none\" stroke-linecap=\"round\"/><rect x=\"8\" y=\"37\" width=\"8\" height=\"12\" rx=\"3\" fill=\"#c86a2a\" stroke=\"#0a0614\" stroke-width=\"2\" stroke-linejoin=\"round\"/><rect x=\"38\" y=\"37\" width=\"8\" height=\"12\" rx=\"3\" fill=\"#c86a2a\" stroke=\"#0a0614\" stroke-width=\"2\" stroke-linejoin=\"round\"/><path d=\"M27 26 L29 31 L34 31 L30 34 L32 39 L27 36 L22 39 L24 34 L20 31 L25 31Z\" fill=\"#ff6a2a\" stroke=\"#0a0614\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-width=\"1.5\"/><path d=\"M10 40 V46\" stroke=\"#fff\" stroke-width=\"1.1\" fill=\"none\" stroke-linecap=\"round\" opacity=\".3\"/>",
 "ko_skin": "<circle cx=\"27\" cy=\"27\" r=\"24\" fill=\"#2a1a12\"/><path d=\"M8 14 Q27 6 46 14 Q50 30 46 42 Q27 50 8 42 Q4 30 8 14Z\" fill=\"#a8683a\" stroke=\"#0a0614\" stroke-width=\"2\" stroke-linejoin=\"round\"/><circle cx=\"12\" cy=\"17\" r=\"2.2\" fill=\"#d8d8e0\" stroke=\"#0a0614\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-width=\"1.2\"/><circle cx=\"42\" cy=\"17\" r=\"2.2\" fill=\"#d8d8e0\" stroke=\"#0a0614\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-width=\"1.2\"/><circle cx=\"12\" cy=\"39\" r=\"2.2\" fill=\"#d8d8e0\" stroke=\"#0a0614\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-width=\"1.2\"/><circle cx=\"42\" cy=\"39\" r=\"2.2\" fill=\"#d8d8e0\" stroke=\"#0a0614\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-width=\"1.2\"/><path d=\"M27 15 L37 19 V27 Q37 35 27 40 Q17 35 17 27 V19Z\" fill=\"#4ab0ff\" stroke=\"#0a0614\" stroke-width=\"2\" stroke-linejoin=\"round\"/><path d=\"M22 21 L27 19\" stroke=\"#fff\" stroke-width=\"1.1\" fill=\"none\" stroke-linecap=\"round\" opacity=\".3\"/><path d=\"M10 28 Q14 26 18 28 M36 28 Q40 26 44 28\" stroke=\"#6a3a1a\" stroke-width=\"1.4\" fill=\"none\" stroke-dasharray=\"2 2\"/>",
 "ko_showboat": "<circle cx=\"27\" cy=\"27\" r=\"24\" fill=\"#1e1430\"/><path d=\"M20 4 H34 L46 48 H8Z\" fill=\"#fff2a8\" opacity=\".35\"/><ellipse cx=\"27\" cy=\"46\" rx=\"17\" ry=\"4\" fill=\"#fff2a8\" opacity=\".5\"/><g transform=\"translate(27 28) scale(1.15 1.15)\"><path d=\"M-9 -2 Q-10 -11 -1 -11 Q9 -11 10 -2 Q11 7 3 9 H-6 Q-10 7 -9 -2Z\" fill=\"#e83a2a\" stroke=\"#0a0614\" stroke-width=\"2\" stroke-linejoin=\"round\"/><path d=\"M-6 9 H4 V14 H-6Z\" fill=\"#f4f0e8\" stroke=\"#0a0614\" stroke-width=\"2\" stroke-linejoin=\"round\"/><path d=\"M-9 -1 Q-14 -2 -13 3 Q-12 7 -8 5\" fill=\"#e83a2a\" stroke=\"#0a0614\" stroke-width=\"2\" stroke-linejoin=\"round\"/><path d=\"M-5 -7 Q-1 -9 4 -8\" stroke=\"#fff\" stroke-width=\"1.1\" fill=\"none\" stroke-linecap=\"round\" opacity=\".3\"/></g><path d=\"M10 14 l2 4 4 1 -4 2 -2 4 -2 -4 -4 -2 4 -1Z\" fill=\"#ffd24a\" stroke=\"#0a0614\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-width=\"1.2\"/><path d=\"M44 12 l2 4 4 1 -4 2 -2 4 -2 -4 -4 -2 4 -1Z\" fill=\"#ffd24a\" stroke=\"#0a0614\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-width=\"1.2\"/>",
 "ko_bigtalk": "<circle cx=\"27\" cy=\"27\" r=\"24\" fill=\"#2a1418\"/><path d=\"M8 10 H46 Q50 10 50 14 V34 Q50 38 46 38 H22 L12 47 L14 38 H8 Q4 38 4 34 V14 Q4 10 8 10Z\" fill=\"#f4f0e8\" stroke=\"#0a0614\" stroke-width=\"2\" stroke-linejoin=\"round\"/><path d=\"M27 14 Q35 22 31 28 Q36 27 35 21 Q41 28 35 34 H19 Q13 28 19 21 Q19 26 23 28 Q19 20 27 14Z\" fill=\"#ff5a2a\" stroke=\"#0a0614\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-width=\"1.6\"/><path d=\"M8 14 H20\" stroke=\"#fff\" stroke-width=\"1.1\" fill=\"none\" stroke-linecap=\"round\" opacity=\".3\"/>",
 "ko_turtle": "<circle cx=\"27\" cy=\"27\" r=\"24\" fill=\"#10281e\"/><path d=\"M6 36 Q6 10 27 10 Q48 10 48 36Z\" fill=\"#2aa86a\" stroke=\"#0a0614\" stroke-width=\"2\" stroke-linejoin=\"round\"/><path d=\"M4 36 H50\" stroke=\"#4ab0ff\" stroke-width=\"4\" stroke-linecap=\"round\"/><path d=\"M21 18 H33 L37 25 L33 32 H21 L17 25Z\" fill=\"#8ae05a\" stroke=\"#0a0614\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-width=\"1.6\"/><path d=\"M17 25 L10 25 M37 25 L44 25 M21 18 L17 12 M33 18 L37 12 M21 32 L18 36 M33 32 L36 36\" stroke=\"#0a0614\" stroke-width=\"1.6\"/><path d=\"M12 22 Q16 15 24 13\" stroke=\"#fff\" stroke-width=\"1.1\" fill=\"none\" stroke-linecap=\"round\" opacity=\".3\"/><circle cx=\"48\" cy=\"40\" r=\"5\" fill=\"#8ae05a\" stroke=\"#0a0614\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-width=\"1.6\"/>",
 "ko_nails": "<circle cx=\"27\" cy=\"27\" r=\"24\" fill=\"#2a1420\"/><path d=\"M27 44 Q8 32 9 20 Q10 11 18 11 Q24 11 27 17 Q30 11 36 11 Q44 11 45 20 Q46 32 27 44Z\" fill=\"#e83a4a\" stroke=\"#0a0614\" stroke-width=\"2\" stroke-linejoin=\"round\"/><path d=\"M14 40 L40 12\" stroke=\"#0a0614\" stroke-width=\"6\" stroke-linecap=\"round\"/><path d=\"M14 40 L40 12\" stroke=\"#c8ccd8\" stroke-width=\"3.6\" stroke-linecap=\"round\"/><rect x=\"36\" y=\"7\" width=\"9\" height=\"4\" rx=\"1\" transform=\"rotate(45 40 9)\" fill=\"#c8ccd8\" stroke=\"#0a0614\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-width=\"1.5\"/><path d=\"M14 12 L40 40\" stroke=\"#0a0614\" stroke-width=\"6\" stroke-linecap=\"round\"/><path d=\"M14 12 L40 40\" stroke=\"#c8ccd8\" stroke-width=\"3.6\" stroke-linecap=\"round\"/><rect x=\"9\" y=\"7\" width=\"9\" height=\"4\" rx=\"1\" transform=\"rotate(-45 13 9)\" fill=\"#c8ccd8\" stroke=\"#0a0614\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-width=\"1.5\"/><path d=\"M14 20 Q15 15 19 14\" stroke=\"#fff\" stroke-width=\"1.1\" fill=\"none\" stroke-linecap=\"round\" opacity=\".3\"/>",
 "ko_crowd": "<circle cx=\"27\" cy=\"27\" r=\"24\" fill=\"#2a1a10\"/><path d=\"M8 40 L5 26 M16 40 L19 26\" stroke=\"#0a0614\" stroke-width=\"4.4\" stroke-linecap=\"round\"/><path d=\"M8 40 L5 26 M16 40 L19 26\" stroke=\"#ffb03a\" stroke-width=\"2.4\" stroke-linecap=\"round\"/><circle cx=\"12\" cy=\"35\" r=\"5\" fill=\"#ffb03a\" stroke=\"#0a0614\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-width=\"1.6\"/><path d=\"M5 48 Q12 38 19 48Z\" fill=\"#ffb03a\" stroke=\"#0a0614\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-width=\"1.6\"/><path d=\"M23 40 L20 26 M31 40 L34 26\" stroke=\"#0a0614\" stroke-width=\"4.4\" stroke-linecap=\"round\"/><path d=\"M23 40 L20 26 M31 40 L34 26\" stroke=\"#ff6a4a\" stroke-width=\"2.4\" stroke-linecap=\"round\"/><circle cx=\"27\" cy=\"35\" r=\"5\" fill=\"#ff6a4a\" stroke=\"#0a0614\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-width=\"1.6\"/><path d=\"M20 48 Q27 38 34 48Z\" fill=\"#ff6a4a\" stroke=\"#0a0614\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-width=\"1.6\"/><path d=\"M38 40 L35 26 M46 40 L49 26\" stroke=\"#0a0614\" stroke-width=\"4.4\" stroke-linecap=\"round\"/><path d=\"M38 40 L35 26 M46 40 L49 26\" stroke=\"#ffd24a\" stroke-width=\"2.4\" stroke-linecap=\"round\"/><circle cx=\"42\" cy=\"35\" r=\"5\" fill=\"#ffd24a\" stroke=\"#0a0614\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-width=\"1.6\"/><path d=\"M35 48 Q42 38 49 48Z\" fill=\"#ffd24a\" stroke=\"#0a0614\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-width=\"1.6\"/><path d=\"M18 8 L32 4 V20 L18 16Z\" fill=\"#e83a2a\" stroke=\"#0a0614\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-width=\"1.6\"/><rect x=\"13\" y=\"9\" width=\"6\" height=\"6\" rx=\"1\" fill=\"#c8ccd8\" stroke=\"#0a0614\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-width=\"1.6\"/><path d=\"M36 8 Q40 12 36 16 M39 5 Q45 12 39 19\" stroke=\"#ffd24a\" stroke-width=\"2\" fill=\"none\" stroke-linecap=\"round\"/>",
 "ko_granite": "<circle cx=\"27\" cy=\"27\" r=\"24\" fill=\"#1a2030\"/><path d=\"M10 10 H44 V26 Q44 46 27 47 Q10 46 10 26Z\" fill=\"#8a8e9e\" stroke=\"#0a0614\" stroke-width=\"2\" stroke-linejoin=\"round\"/><path d=\"M16 14 H38\" stroke=\"#fff\" stroke-width=\"1.1\" fill=\"none\" stroke-linecap=\"round\" opacity=\".3\"/><path d=\"M16 32 Q27 38 38 32\" stroke=\"#0a0614\" stroke-width=\"2.4\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M15 20 H23 M31 20 H39\" stroke=\"#0a0614\" stroke-width=\"3\" stroke-linecap=\"round\"/><path d=\"M34 10 L30 18 L35 22 L31 28\" stroke=\"#3a3e4e\" stroke-width=\"1.6\" fill=\"none\"/><path d=\"M10 26 Q10 46 27 47 Q44 46 44 26\" stroke=\"#4ab0ff\" stroke-width=\"2.6\" fill=\"none\" opacity=\".9\"/><rect x=\"14\" y=\"40\" width=\"7\" height=\"5\" rx=\"1\" fill=\"#6a6e7e\" stroke=\"#0a0614\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-width=\"1.4\"/>",
 "ko_round2": "<circle cx=\"27\" cy=\"27\" r=\"24\" fill=\"#2a1a0a\"/><path d=\"M10 34 Q10 12 27 12 Q44 12 44 34Z\" fill=\"#ffc83a\" stroke=\"#0a0614\" stroke-width=\"2\" stroke-linejoin=\"round\"/><rect x=\"7\" y=\"33\" width=\"40\" height=\"6\" rx=\"2\" fill=\"#c8901a\" stroke=\"#0a0614\" stroke-width=\"2\" stroke-linejoin=\"round\"/><circle cx=\"27\" cy=\"9\" r=\"3.4\" fill=\"#c8901a\" stroke=\"#0a0614\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-width=\"1.6\"/><text x=\"27\" y=\"32\" text-anchor=\"middle\" font-family=\"Arial Black,Arial\" font-weight=\"900\" font-size=\"18\" fill=\"#e83a2a\" stroke=\"#0a0614\" stroke-width=\"1.4\">2</text><path d=\"M15 26 Q16 18 23 15\" stroke=\"#fff\" stroke-width=\"1.1\" fill=\"none\" stroke-linecap=\"round\" opacity=\".3\"/><path d=\"M4 20 Q2 27 4 34 M50 20 Q52 27 50 34\" stroke=\"#ffd24a\" stroke-width=\"2\" fill=\"none\" stroke-linecap=\"round\"/>",
 "ko_unleash": "<circle cx=\"27\" cy=\"27\" r=\"24\" fill=\"#300a10\"/><path d=\"M27 6 L31 18 L44 14 L36 24 L48 32 L34 32 L36 46 L27 36 L18 46 L20 32 L6 32 L18 24 L10 14 L23 18Z\" fill=\"#ff8a2a\" stroke=\"#0a0614\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-width=\"1.6\"/><rect x=\"3\" y=\"21\" width=\"10\" height=\"6\" rx=\"3\" fill=\"none\" stroke=\"#0a0614\" stroke-width=\"4\"/><rect x=\"3\" y=\"21\" width=\"10\" height=\"6\" rx=\"3\" fill=\"none\" stroke=\"#b8bccc\" stroke-width=\"2\"/><rect x=\"41\" y=\"21\" width=\"10\" height=\"6\" rx=\"3\" fill=\"none\" stroke=\"#0a0614\" stroke-width=\"4\"/><rect x=\"41\" y=\"21\" width=\"10\" height=\"6\" rx=\"3\" fill=\"none\" stroke=\"#b8bccc\" stroke-width=\"2\"/><g transform=\"translate(27 26) scale(1.0 1.0)\"><path d=\"M-9 -2 Q-10 -11 -1 -11 Q9 -11 10 -2 Q11 7 3 9 H-6 Q-10 7 -9 -2Z\" fill=\"#e83a2a\" stroke=\"#0a0614\" stroke-width=\"2\" stroke-linejoin=\"round\"/><path d=\"M-6 9 H4 V14 H-6Z\" fill=\"#f4f0e8\" stroke=\"#0a0614\" stroke-width=\"2\" stroke-linejoin=\"round\"/><path d=\"M-9 -1 Q-14 -2 -13 3 Q-12 7 -8 5\" fill=\"#e83a2a\" stroke=\"#0a0614\" stroke-width=\"2\" stroke-linejoin=\"round\"/><path d=\"M-5 -7 Q-1 -9 4 -8\" stroke=\"#fff\" stroke-width=\"1.1\" fill=\"none\" stroke-linecap=\"round\" opacity=\".3\"/></g>",
 "ko_comeget": "<circle cx=\"27\" cy=\"27\" r=\"24\" fill=\"#10203a\"/><circle cx=\"27\" cy=\"27\" r=\"19\" fill=\"#e83a2a\" stroke=\"#0a0614\" stroke-width=\"2\" stroke-linejoin=\"round\"/><circle cx=\"27\" cy=\"27\" r=\"13\" fill=\"#f4f0e8\" stroke=\"#0a0614\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-width=\"1.6\"/><circle cx=\"27\" cy=\"27\" r=\"7\" fill=\"#e83a2a\" stroke=\"#0a0614\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-width=\"1.6\"/><g transform=\"translate(27 26) scale(1.05 1.05)\"><path d=\"M-9 -2 Q-10 -11 -1 -11 Q9 -11 10 -2 Q11 7 3 9 H-6 Q-10 7 -9 -2Z\" fill=\"#2a7aff\" stroke=\"#0a0614\" stroke-width=\"2\" stroke-linejoin=\"round\"/><path d=\"M-6 9 H4 V14 H-6Z\" fill=\"#f4f0e8\" stroke=\"#0a0614\" stroke-width=\"2\" stroke-linejoin=\"round\"/><path d=\"M-9 -1 Q-14 -2 -13 3 Q-12 7 -8 5\" fill=\"#2a7aff\" stroke=\"#0a0614\" stroke-width=\"2\" stroke-linejoin=\"round\"/><path d=\"M-5 -7 Q-1 -9 4 -8\" stroke=\"#fff\" stroke-width=\"1.1\" fill=\"none\" stroke-linecap=\"round\" opacity=\".3\"/></g><path d=\"M6 10 Q10 6 14 8 M48 10 Q44 6 40 8\" stroke=\"#ffd24a\" stroke-width=\"2.2\" fill=\"none\" stroke-linecap=\"round\"/>",
 "ko_megaton": "<circle cx=\"27\" cy=\"27\" r=\"24\" fill=\"#2a0a08\"/><path d=\"M27 2 L32 15 L46 8 L40 21 L53 26 L40 32 L47 46 L33 39 L27 52 L21 39 L7 46 L14 32 L1 26 L14 21 L8 8 L22 15Z\" fill=\"#ffd24a\" stroke=\"#0a0614\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-width=\"1.6\"/><path d=\"M27 10 L30 19 L39 15 L35 23 L44 27 L35 31 L39 39 L30 35 L27 44 L24 35 L15 39 L19 31 L10 27 L19 23 L15 15 L24 19Z\" fill=\"#ff6a2a\"/><g transform=\"translate(27 25) scale(1.25 1.25)\"><path d=\"M-9 -2 Q-10 -11 -1 -11 Q9 -11 10 -2 Q11 7 3 9 H-6 Q-10 7 -9 -2Z\" fill=\"#d81a2a\" stroke=\"#0a0614\" stroke-width=\"2\" stroke-linejoin=\"round\"/><path d=\"M-6 9 H4 V14 H-6Z\" fill=\"#f4f0e8\" stroke=\"#0a0614\" stroke-width=\"2\" stroke-linejoin=\"round\"/><path d=\"M-9 -1 Q-14 -2 -13 3 Q-12 7 -8 5\" fill=\"#d81a2a\" stroke=\"#0a0614\" stroke-width=\"2\" stroke-linejoin=\"round\"/><path d=\"M-5 -7 Q-1 -9 4 -8\" stroke=\"#fff\" stroke-width=\"1.1\" fill=\"none\" stroke-linecap=\"round\" opacity=\".3\"/></g>"
};

/* ---------- Kartenbilder ---------- */
Object.assign(CARD_ART, KO_ARTS); for(const k in KO_ARTS){ SVG['card_' + k] = `<svg width="54" height="54" viewBox="0 0 54 54">${KO_ARTS[k]}</svg>`; if(CARDS[k]) CARDS[k].art = () => SVG['card_' + k]; }

/* ---------- Auswahlfenster (Kampfstil) ---------- */
{ const st = document.createElement('style'); st.textContent = `
#koStyle{position:fixed;inset:0;z-index:86;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:0;
  background:radial-gradient(ellipse 75% 70% at 50% 50%,rgba(12,6,20,.55),rgba(4,2,8,.9));backdrop-filter:blur(3px) saturate(.8);animation:ksBg .28s ease-out both}
#koStyle .ks-in{display:flex;flex-direction:column;align-items:center}
#koStyle h3{margin:0;font:700 30px/1.1 Cinzel,serif;color:#ffe2a0;letter-spacing:.05em;display:flex;align-items:center;gap:16px;text-shadow:0 2px 0 #000,0 0 18px rgba(255,190,90,.25);animation:ksDrop .35s ease-out both}
#koStyle h3::before,#koStyle h3::after{content:'';width:70px;height:2px;background:linear-gradient(90deg,transparent,#d8a24a)}
#koStyle h3::after{transform:scaleX(-1)}
#koStyle .ks-sub{margin:8px 0 22px;font:500 14px Inter,sans-serif;color:#b8a8c8;animation:ksDrop .35s .05s ease-out both}
#koStyle .ks-row{display:flex;gap:34px}
#koStyle .ks-opt{--c:#fff;--c2:#fff;position:relative;width:290px;padding:18px 20px 20px;border-radius:16px;cursor:pointer;text-align:center;
  background:linear-gradient(170deg,color-mix(in srgb,var(--c) 22%,#1a1226) 0,#150f20 46%,#0e0a16 100%);border:2px solid color-mix(in srgb,var(--c) 55%,#3a2c4a);
  box-shadow:0 14px 40px rgba(0,0,0,.7),inset 0 1px 0 rgba(255,255,255,.08);transition:transform .16s,box-shadow .16s,border-color .16s,filter .16s,opacity .16s;animation:ksIn .4s ease-out backwards}
#koStyle .ks-opt:nth-child(2){animation-delay:.07s}
#koStyle .ks-row:hover .ks-opt:not(:hover){filter:brightness(.7) saturate(.75)}
#koStyle .ks-opt:hover{transform:translateY(-8px) scale(1.03);border-color:var(--c2);box-shadow:0 0 0 1px var(--c2),0 0 34px color-mix(in srgb,var(--c) 70%,transparent),0 20px 44px rgba(0,0,0,.75)}
#koStyle .ks-tag{display:inline-block;padding:2px 12px;border-radius:10px;font:800 11px Inter,sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#0b0710;background:linear-gradient(var(--c2),var(--c))}
#koStyle .ks-art{width:150px;height:150px;margin:8px auto 4px;filter:drop-shadow(0 6px 8px rgba(0,0,0,.6));transition:transform .2s}
#koStyle .ks-opt:hover .ks-art{transform:scale(1.07) rotate(-2deg)}
#koStyle .ks-name{font:700 21px/1.15 Cinzel,serif;color:#fff;text-shadow:0 2px 0 #000}
#koStyle .ks-div{height:1px;margin:10px 18px 12px;background:linear-gradient(90deg,transparent,var(--c2),transparent);opacity:.7}
#koStyle .ks-fx{font:500 15px/1.45 Inter,sans-serif;color:#e8e0f0}
#koStyle .ks-fx div+div{color:#a898b8;font-size:13.5px;margin-top:3px}
#koStyle .ks-fx .kwy{color:#ffe08a;font-weight:700;cursor:help}
#koStyle .ks-foot{margin-top:22px;font:italic 500 13px Inter,sans-serif;color:#8e80a0;letter-spacing:.02em;animation:ksDrop .35s .12s ease-out both}
#koStyle .ks-foot::before{content:'';display:inline-block;width:7px;height:7px;margin:0 8px 1px 0;transform:rotate(45deg);background:#d8a24a}
#koStyle.ks-out{animation:ksOut .42s .3s ease-in both}
#koStyle.ks-out .ks-opt:not(.ks-win){opacity:0;transform:translateY(16px) scale(.94);filter:none}
#koStyle.ks-out .ks-win{animation:ksWin .5s ease-out both}
#koStyle .ks-burst{position:absolute;inset:-30px;border-radius:50%;pointer-events:none;border:3px solid var(--c2);opacity:0;animation:ksRing .55s ease-out both}
@keyframes ksBg{from{opacity:0}to{opacity:1}}
@keyframes ksDrop{from{opacity:0;transform:translateY(-10px)}to{opacity:1;transform:none}}
@keyframes ksIn{from{opacity:0;transform:translateY(24px) scale(.94)}to{opacity:1;transform:none}}
@keyframes ksWin{0%{transform:translateY(-8px) scale(1.03)}35%{transform:translateY(-8px) scale(1.1);filter:brightness(1.6)}100%{transform:translateY(-8px) scale(1.06);filter:brightness(1)}}
@keyframes ksRing{0%{opacity:.9;transform:scale(.6)}100%{opacity:0;transform:scale(1.25)}}
@keyframes ksOut{to{opacity:0}}
.ks-toast{position:fixed;left:50%;top:64px;transform:translateX(-50%);z-index:60;padding:6px 16px;border-radius:10px;background:rgba(20,12,30,.9);border:1px solid #5a4470;font:600 13px Inter,sans-serif;color:#e8dcff;animation:ksDrop .25s ease-out both,ksOut .4s 2.4s ease-in forwards;pointer-events:none}
.ks-toast b{color:var(--c2)}`;
  document.head.appendChild(st); }

function koStyleOpen(h, done){                                      // nur beim eigenen Spieler
  document.getElementById('koStyle')?.remove();
  const box = document.createElement('div'); box.id = 'koStyle';
  box.innerHTML = `<div class="ks-in"><h3>Choose your Fighting Style</h3><div class="ks-sub"><b style="color:#ff6a8a">Knockout Champion</b> picks one</div>
    <div class="ks-row">${['off', 'def'].map(k => { const o = KO_STYLE[k];
      return `<div class="ks-opt" data-id="${k}" style="--c:${o.col};--c2:${o.col2}"><span class="ks-tag">${o.tag}</span><div class="ks-art">${svgUid(o.art)}</div>
        <div class="ks-name">${o.name}</div><div class="ks-div"></div><div class="ks-fx">${o.lines().map(l => `<div>${l}</div>`).join('')}</div></div>`; }).join('')}</div>
    <div class="ks-foot">Every hit you take still gives 1 Fury. Lasts for the rest of the run.</div></div>`;
  box.querySelector('.ks-in').style.zoom = Math.max(1, Math.min(innerWidth / 1280, innerHeight / 720));   // 1920x1080 = 1,5x
  document.body.appendChild(box);
  try { rfKwTips(box); } catch(e){}
  try { AUDIO.sfx('reveal'); } catch(e){}
  let picked = false;
  const key = ev => { if(ev.key === '1' || ev.key === '2'){ ev.preventDefault(); ev.stopPropagation(); pick(ev.key === '1' ? 'off' : 'def'); }
    if(ev.key === 'Escape' && !picked){ ev.stopPropagation(); close(); done(null); } };
  const close = () => { removeEventListener('keydown', key, true); box.remove(); };
  const pick = id => { if(picked) return; picked = true; removeEventListener('keydown', key, true);
    const el = box.querySelector(`.ks-opt[data-id="${id}"]`); el.classList.add('ks-win'); el.insertAdjacentHTML('beforeend', '<span class="ks-burst"></span>');
    box.classList.add('ks-out'); try { AUDIO.sfx(KO_STYLE[id].snd); } catch(e){}
    setTimeout(() => { box.remove(); done(id); }, 720); };
  addEventListener('keydown', key, true);
  box.querySelectorAll('.ks-opt').forEach(el => el.onclick = ev => { ev.stopPropagation(); pick(el.dataset.id); });
}
function koStyleToast(h, id){                                       // Mitspieler: kleiner Hinweis, kein Fenster
  const o = KO_STYLE[id]; if(!o) return; const t = document.createElement('div'); t.className = 'ks-toast'; t.style.setProperty('--c2', o.col2);
  t.innerHTML = `${h.name || 'Knockout Champion'} fights as <b>${o.name}</b>`; document.body.appendChild(t); setTimeout(() => t.remove(), 3000);
}
/* Ausspielen: Wahl vor dem dispatch (wie Hard Choice), opt geht synchron an alle; nur der eigene Spieler sieht das Fenster, nie wenn der Stil schon gewaehlt ist */
{ const _pd = playDispatch; playDispatch = function(a){
    const h = S.heroes[a.h], c = h && h.hand.find(x => x.id === a.card);
    if(c && c.key === 'ko_entrance' && !a.opt && !h.koStyle) return koStyleOpen(h, id => { if(id) dispatch({...a, opt:id}); else deselect(); });
    return _pd.apply(this, arguments); }; }
