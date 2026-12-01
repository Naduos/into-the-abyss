"""1) Start-Knopf (Host) grün  2) Formation erst nach der Spezialisierung  3) Formation mit Wartebank
4) Bugfix: fremde Karte verschwindet kurz  5) Schadensvorschau über der HP-Leiste"""
import sys
p = sys.argv[1]
s = open(p, encoding='utf-8').read()
def rep(a, b, c=1):
    global s
    assert s.count(a) == c, (s.count(a), a[:90])
    s = s.replace(a, b)

# ---- 1) Start-Knopf grün ----
rep("""<div class="mrow"><button class="mbtn" id="lobbyBack">Back</button><button class="mbtn" id="ovBtn" ${canStart ? '' : 'disabled'}>${nGuests &&""",
    """<div class="mrow"><button class="mbtn" id="lobbyBack">Back</button><button class="mbtn gobtn" id="ovBtn" ${canStart ? '' : 'disabled'}>${nGuests &&""")
rep("#lobbyReady,#formReady{", ".gobtn,#lobbyReady,#formReady{")
rep("#lobbyReady:hover:not(:disabled),#formReady:hover:not(:disabled){", ".gobtn:hover:not(:disabled),#lobbyReady:hover:not(:disabled),#formReady:hover:not(:disabled){")
rep("#lobbyReady:disabled,#formReady:disabled{opacity:.45}", ".gobtn:disabled,#lobbyReady:disabled,#formReady:disabled{opacity:.45}")

# ---- 2) Ablauf: Start -> Spezialisierung -> Formation -> Kampf ----
rep("""  S.phase = S.party.length > 1 ? 'formation' : 'spec';   // erst Formation, dann wählt jeder Held seine Spezialisierung""",
    """  S.phase = 'spec';                                  // zuerst wählt jeder Held seine Spezialisierung, danach die Formation""")
rep("""      if(heroList().every(x => x.spec)){ S.room = 1; S.sinceElite = 1; return startFight('normal'); }
      return;
    }
    case 'formation': {""", """      if(heroList().every(x => x.spec)){
        if(S.party.length > 1){ S.phase = 'formation'; S.formation = S.party.map(() => null); S.formReady = {}; return; }   // alle auf die Wartebank
        S.room = 1; S.sinceElite = 1; return startFight('normal');
      }
      return;
    }
    case 'formation': {""")
# ---- 3) Formation: Plätze mit Lücken (null = leer), Rest wartet auf der Bank ----
rep("""      if(S.phase !== 'formation' || !Array.isArray(a.order)) return;
      if(a.order.length !== S.party.length || !S.party.every(id => a.order.includes(id))) return;
      S.formation = a.order.slice(); S.formReady = {};   // Änderung: alle müssen neu bestätigen""",
    """      if(S.phase !== 'formation' || !Array.isArray(a.order) || a.order.length !== S.party.length) return;
      const placed = a.order.filter(Boolean);
      if(placed.some(id => !S.party.includes(id)) || new Set(placed).size !== placed.length) return;
      S.formation = a.order.map(id => id || null); S.formReady = {};   // Änderung: alle müssen neu bestätigen""")
rep("""      if(S.phase !== 'formation' || !h) return;
      const slot = S.roles[a.h]; S.formReady = S.formReady || {};""",
    """      if(S.phase !== 'formation' || !h || (!a.off && (S.formation || []).some(x => !x))) return;   // erst wenn alle Plätze belegt sind
      const slot = S.roles[a.h]; S.formReady = S.formReady || {};""")
rep("""      if(slots.every(sl => S.formReady[sl])){ S.phase = 'spec'; arrangePlayerSide(); }
      return;""", """      if(slots.every(sl => S.formReady[sl])){ arrangePlayerSide(); S.room = 1; S.sinceElite = 1; return startFight('normal'); }
      return;""")
rep("""const formationOrder = () => (S.formation && S.formation.length ? S.formation : (S.party || [])).filter(id => S.heroes && S.heroes[id]);""",
    """const formationOrder = () => {                                             // vorne -> hinten; noch nicht platzierte Helden hinten dran
  const f = (S.formation || []).filter(id => id && S.heroes && S.heroes[id]);
  return [...f, ...(S.party || []).filter(id => !f.includes(id) && S.heroes && S.heroes[id])];
};""")
# Formationsfenster neu: leere Plätze + Wartebank
start = s.index("function showFormation(){")
end = s.index("function specFlow(){")
s = s[:start] + r"""function showFormation(){
  if(menuOpen()) return;
  const slotsN = S.party.length;
  const order = (S.formation && S.formation.length === slotsN ? S.formation : S.party.map(() => null)).slice();
  const bench = S.party.filter(id => !order.includes(id));
  const players = [...new Set(S.party.map(id => S.roles[id]))];
  const me = myRole(), myHero = S.party.find(mine), ready = S.formReady || {};
  const full = !bench.length;
  const who = id => S.mode === 'solo' ? '' : (S.roles[id] === me ? 'You' : SLOT_NAME[S.roles[id]]);
  const heroBox = id => `<div class="fhero ${formSel === id ? 'sel' : ''} ${myHero ? '' : 'locked'}" draggable="false" data-id="${id}">${heroPortrait(id, 56)}</div>`;
  const nReady = players.filter(sl => ready[sl]).length;
  const cells = order.map((id, i) => ({id, i})).reverse();                    // wie im Kampf: hinten links … vorne rechts
  showOverlay(`<div class="formation"><h1>Formation</h1>
    <p class="keys">Drag the heroes from the bench into the slots. The <b>Front</b> hero stands closest to the enemies – some enemies and classes care about who stands where.${S.mode === 'solo' ? '' : ' Every player can change it; any change resets Ready.'}</p>
    <div class="frow">${cells.map(({id, i}) => `<div class="fslot ${i === 0 ? 'front' : ''} ${id ? '' : 'empty'}" data-i="${i}">
        <div class="flabel">${FORM_LABEL[i]}</div>
        ${id ? heroBox(id) : '<div class="fempty">+</div>'}
        <b>${id ? HEROES[id].name : '&nbsp;'}</b><span class="fown">${id ? who(id) : ''}</span></div>`).join('')}
      <div class="fenemy">Enemies ▶</div></div>
    <div class="fbench ${bench.length ? '' : 'emptyb'}" data-bench="1"><div class="fbl">Bench</div>${bench.length ? bench.map(id => `<div class="fbh">${heroBox(id)}<b>${HEROES[id].name}</b><span class="fown">${who(id)}</span></div>`).join('') : '<span class="fbn">Everyone is in position.</span>'}</div>
    ${S.mode === 'solo' ? '' : `<p class="lobbyroster">${players.map(sl => `<span class="${sl === me ? 'me' : ''}"><b>${sl === me ? 'You' : SLOT_NAME[sl]}</b>: ${ready[sl] ? '<em class="rdy">Ready ✓</em>' : 'choosing…'}</span>`).join('')}</p>`}
    <div class="mrow"><button class="mbtn ${ready[me] ? 'on' : ''}" id="formReady" ${myHero && (full || ready[me]) ? '' : 'disabled'}>${!full ? 'Place every hero first' : ready[me] ? `Ready ✓ – waiting (${nReady}/${players.length})` : (S.mode === 'solo' ? 'Confirm Formation' : 'Ready')}</button></div></div>`, null, true);
  const send = o => { if(!busy() && myHero) dispatch({t:'formation', h:myHero, order:o}); };
  const moveTo = (id, dest) => {                                              // dest: Platz-Index oder 'bench'
    formSel = null;
    const o = order.slice(), from = o.indexOf(id);
    if(dest === 'bench'){ if(from < 0) return showFormation(); o[from] = null; return send(o); }
    const occ = o[dest]; if(occ === id) return showFormation();
    o[dest] = id;
    if(from >= 0) o[from] = occ || null;                                       // Tausch zwischen zwei Plätzen
    send(o);                                                                   // vom Platz verdrängter Held geht auf die Bank
  };
  const targetAt = (x, y) => { const t = document.elementFromPoint(x, y); if(!t) return null;
    const sl = t.closest('.formation .fslot'); if(sl) return {el:sl, dest:+sl.dataset.i};
    const b = t.closest('.formation .fbench'); if(b) return {el:b, dest:'bench'}; return null; };
  document.querySelectorAll('.formation .fhero').forEach(el => {              // Ziehen per Zeiger (Maus und Touch)
    el.addEventListener('pointerdown', ev => {
      if(!myHero || ev.button > 0) return;
      ev.preventDefault(); ev.stopPropagation();
      const id = el.dataset.id, x0 = ev.clientX, y0 = ev.clientY; let ghost = null, over = null;
      const move = e => {
        if(!ghost && Math.hypot(e.clientX - x0, e.clientY - y0) < 6) return;
        if(!ghost){ ghost = el.cloneNode(true); ghost.classList.add('fghost'); document.body.appendChild(ghost); el.classList.add('drag'); }
        ghost.style.left = e.clientX + 'px'; ghost.style.top = e.clientY + 'px';
        ghost.style.display = 'none'; const t = targetAt(e.clientX, e.clientY); ghost.style.display = '';
        const tel = t && t.el; if(over !== tel){ if(over) over.classList.remove('over'); over = tel; if(over) over.classList.add('over'); }
      };
      const up = e => {
        removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up);
        if(over) over.classList.remove('over');
        if(!ghost){ if(formSel && formSel !== id && order.includes(id)) return moveTo(formSel, order.indexOf(id)); formSel = formSel === id ? null : id; return showFormation(); }
        ghost.remove(); el.classList.remove('drag');
        const t = targetAt(e.clientX, e.clientY); if(t) moveTo(id, t.dest);
      };
      addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up);
    });
  });
  document.querySelectorAll('.formation .fslot').forEach(sl => sl.addEventListener('click', () => { if(formSel && myHero) moveTo(formSel, +sl.dataset.i); }));
  const fb = document.querySelector('.formation .fbench'); if(fb) fb.addEventListener('click', ev => { if(formSel && myHero && !ev.target.closest('.fhero')) moveTo(formSel, 'bench'); });
  $('#formReady').onclick = () => { if(!myHero || busy() || $('#formReady').disabled) return; dispatch({t:'fready', h:myHero, off:!!ready[me]}); };
}
""" + s[end:]
rep(".formation .fhero.locked{cursor:default}", """.formation .fhero.locked{cursor:default}
.formation .fempty{width:86px;height:86px;border-radius:12px;border:2px dashed #4a3f5a;display:grid;place-items:center;font:300 34px Inter,sans-serif;color:#4a3f5a}
.formation .fslot.empty{background:#120e17}
.formation .fbench{display:flex;align-items:center;justify-content:center;gap:16px;min-height:118px;margin:6px auto 2px;padding:10px 16px;border-radius:14px;background:#120e17;border:2px solid #2e2638;max-width:760px;position:relative}
.formation .fbench.over{border-color:#b48cff;background:#1c1626}
.formation .fbl{position:absolute;left:14px;top:8px;font:800 11px Inter,sans-serif;letter-spacing:2px;text-transform:uppercase;color:#9a90a8}
.formation .fbh{display:flex;flex-direction:column;align-items:center;gap:3px}
.formation .fbh b{font-family:Cinzel,serif;font-size:13px;color:#ffcf6a}
.formation .fbn{font-size:13px;color:#8affa8}""")

# ---- 4) Bugfix: nur die Karte animieren, wenn diese Hand gerade angezeigt wird ----
rep("""  const cardEl = $('#hand').children[i];""",
    """  const shownHand = S.phase === 'hero' ? (peekHero() || activeHero()) : null;   // nur animieren, wenn genau diese Hand zu sehen ist
  const cardEl = shownHand === h ? $('#hand').children[i] : null;""")

# ---- 5) Schadensvorschau über der HP-Leiste ----
rep("""function updateUnit(u){
  const el = u.el; if(!el) return;""", r"""/* Schadensvorschau: wie viel Schaden ein Held diese Runde durch die Gegner nimmt (Block NICHT abgezogen) */
function incomingFor(h){
  if(h.dead || S.phase !== 'hero' || !alive().length) return 0;
  const L = living(), taunter = L.find(x => x.status.taunt);
  const evades = h.status.invis && L.some(o => o !== h);
  const hitFor = v => evades ? 0 : h.status.invis ? Math.floor(v * 0.5) : v;
  let total = 0;
  for(const e of alive()){
    if(e.frozen || e.mindStun || e.intentDone || !e.intent) continue;
    const it = e.intent;
    if(it.needsAegis && !e.status.aegis) continue;                           // Strahl fällt aus
    if(it.dmg && (!taunter || taunter === h)) total += hitFor(attackValue(e, it.dmg)) * (it.hits || 1);
    const tx = tauntExtra(e); if(tx && taunter === h) total += hitFor(tx);
  }
  return total + (h.status.poison || 0);                                       // Gift am Rundenende (Block fängt es ab)
}
const INC_ICON = {
  safe:`<svg width="18" height="18" viewBox="0 0 24 24"><path d="M12 2 L20 5 V11 Q20 18 12 22 Q4 18 4 11 V5Z" fill="#2a6ab0" stroke="#9fd2ff" stroke-width="1.6"/><path d="M15.5 5.5 L9 12 M8 11 L11 14 M9.5 12.5 L7 15" stroke="#eef7ff" stroke-width="1.8" stroke-linecap="round"/></svg>`,
  broken:`<svg width="18" height="18" viewBox="0 0 24 24"><path d="M11 2.4 L4 5 V11 Q4 18 10.5 21.5 L12 15 L9.5 11 L12.5 7Z" fill="#a8202a" stroke="#ff8a8a" stroke-width="1.4"/><path d="M13 2.4 L20 5 V11 Q20 18 13.5 21.5 L15 15 L12.5 11 L15.5 7Z" fill="#a8202a" stroke="#ff8a8a" stroke-width="1.4"/></svg>`,
  hit:`<svg width="18" height="18" viewBox="0 0 24 24"><path d="M19 3 L21 5 L10 16 L8 14Z" fill="#ff5a5a" stroke="#5a0a0a" stroke-width="1"/><path d="M6 13 L11 18 M7.5 16.5 L4 20" stroke="#ff5a5a" stroke-width="2.4" stroke-linecap="round"/></svg>`};
let incQueued = false;
function queueIncoming(){ if(incQueued) return; incQueued = true; setTimeout(() => { incQueued = false; updateIncoming(); }, 0); }
function updateIncoming(){
  for(const h of heroList()){
    const box = h.el && h.el.querySelector('.incoming'); if(!box) continue;
    const n = incomingFor(h);
    if(!n){ box.className = 'incoming'; box.innerHTML = ''; delete box.dataset.tip; continue; }
    const blk = h.block || 0, through = Math.max(0, n - blk);
    const kind = blk <= 0 ? 'hit' : through > 0 ? 'broken' : 'safe';
    box.className = 'incoming ' + kind;
    box.innerHTML = INC_ICON[kind] + `<b>${n}</b>`;
    box.dataset.tip = kind === 'safe' ? `Incoming this round: ${n} damage – fully blocked by your ${blk} Block.`
      : kind === 'broken' ? `Incoming this round: ${n} damage – your ${blk} Block breaks, ${through} damage gets through.`
      : `Incoming this round: ${n} damage – you have no Block.`;
  }
}
function updateUnit(u){
  const el = u.el; if(!el) return;
  queueIncoming();""")
rep("""    <div class="bars"><div class="blockb">${blockBadge}<span></span></div>""",
    """    <div class="bars">${isHero ? '<div class="incoming"></div>' : ''}<div class="blockb">${blockBadge}<span></span></div>""")
rep(".unit.sanbar .bars{margin-bottom:20px}", """.unit.sanbar .bars{margin-bottom:20px}
.incoming{position:absolute;left:50%;bottom:calc(100% + 4px);transform:translateX(-50%);display:none;align-items:center;gap:3px;padding:1px 7px 1px 4px;border-radius:10px;
  background:rgba(10,6,14,.85);border:1.5px solid #3a2a2a;font:800 13px/1.2 Inter,sans-serif;white-space:nowrap;cursor:help;z-index:3}
.incoming.safe,.incoming.broken,.incoming.hit{display:flex}
.incoming.safe{color:#8fd0ff;border-color:#2a5a8a}
.incoming.broken{color:#ff7a7a;border-color:#7a2a2a}
.incoming.hit{color:#ff6a6a;border-color:#7a2a2a}
.incoming svg{display:block}""")
open(p, 'w', encoding='utf-8').write(s)
print('ok')
