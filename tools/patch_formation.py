"""Lobby: größer, Ready-Knopf für Gäste (Host startet erst, wenn alle bereit sind).
Formation: nach dem Start ordnen alle Spieler die Helden per Drag & Drop (Front, 2nd, 3rd, 4th);
die Reihenfolge ist Spielzustand (synchron im Koop) und bestimmt die Aufstellung im Kampf."""
import sys
p = sys.argv[1]
s = open(p, encoding='utf-8').read()
def rep(a, b, c=1):
    global s
    assert s.count(a) == c, (s.count(a), a[:90])
    s = s.replace(a, b)

# ---------------- Formation als Spielzustand ----------------
rep("""  for(const id of S.party.slice().reverse()){        // der zweite Held steht hinten links""",
    """  S.formation = S.party.slice(); S.formReady = {};   // Formation: Reihenfolge vorne -> hinten (wird nach dem Start festgelegt)
  for(const id of S.party.slice().reverse()){        // der zweite Held steht hinten links""")
rep("""  S.phase = 'spec';                                  // zuerst wählt jeder Held seine Spezialisierung""",
    """  arrangePlayerSide();
  S.phase = S.party.length > 1 ? 'formation' : 'spec';   // erst Formation, dann wählt jeder Held seine Spezialisierung""")
rep("""    case 'ready': {""", """    case 'formation': {                                 // neue Reihenfolge (vorne -> hinten)
      if(S.phase !== 'formation' || !Array.isArray(a.order)) return;
      if(a.order.length !== S.party.length || !S.party.every(id => a.order.includes(id))) return;
      S.formation = a.order.slice(); S.formReady = {};   // Änderung: alle müssen neu bestätigen
      arrangePlayerSide(); return;
    }
    case 'fready': {                                    // Spieler bestätigt die Formation
      if(S.phase !== 'formation' || !h) return;
      const slot = S.roles[a.h]; S.formReady = S.formReady || {};
      S.formReady[slot] = !a.off;
      const slots = [...new Set(S.party.map(id => S.roles[id]))];
      if(slots.every(sl => S.formReady[sl])){ S.phase = 'spec'; arrangePlayerSide(); }
      return;
    }
    case 'ready': {""")
rep("""const myRole = () => S.mode === 'guest' ? (NET.mySlot || 'g1') : 'host';   // 'host', 'g1' oder 'g2'""",
    """const myRole = () => S.mode === 'guest' ? (NET.mySlot || 'g1') : 'host';   // 'host', 'g1' oder 'g2'
/* ---------- Formation: wer steht vorne? (für Gegner-/Klassenmechaniken) ---------- */
const formationOrder = () => (S.formation && S.formation.length ? S.formation : (S.party || [])).filter(id => S.heroes && S.heroes[id]);
const heroPos = h => formationOrder().indexOf(h.id);                        // 0 = ganz vorne
const formationLiving = () => formationOrder().map(id => S.heroes[id]).filter(h => h && !h.dead);
const frontHero = () => formationLiving()[0] || null;                       // vorderster lebender Held
const backHero = () => { const l = formationLiving(); return l[l.length - 1] || null; };
function arrangePlayerSide(){                                               // Aufstellung im Kampf = Formation
  const ps = document.getElementById('playerSide'); if(!ps) return;
  const order = formationOrder();
  order.slice().reverse().forEach(id => { const h = S.heroes[id]; if(h && h.el){ ps.appendChild(h.el); h.el.classList.toggle('back', id !== order[0]); } });
}""")
rep("""function postFlow(){
  if(S.phase === 'spec') return specFlow();""", """function postFlow(){
  if(S.phase === 'formation') return showFormation();
  if(document.querySelector('#panel .formation')) hideOverlay();
  if(S.phase === 'spec') return specFlow();""")
rep("function specFlow(){", r"""/* ---------- Formationsfenster ---------- */
const FORM_LABEL = ['Front', '2nd', '3rd', '4th'];
let formSel = null;
function showFormation(){
  if(menuOpen()) return;
  const order = formationOrder();
  const slots = [...new Set(S.party.map(id => S.roles[id]))];
  const me = myRole(), myHero = S.party.find(mine), ready = S.formReady || {};
  const who = id => S.mode === 'solo' ? '' : (S.roles[id] === me ? 'You' : SLOT_NAME[S.roles[id]]);
  const cells = order.map((id, i) => ({id, i})).reverse();   // wie im Kampf: hinten links … vorne rechts
  const nReady = slots.filter(sl => ready[sl]).length;
  showOverlay(`<div class="formation"><h1>Formation</h1>
    <p class="keys">Drag the heroes into order. The <b>Front</b> hero stands closest to the enemies – some enemies and classes care about who stands where. ${S.mode === 'solo' ? '' : 'Every player can change it; any change resets Ready.'}</p>
    <div class="frow">${cells.map(({id, i}) => `<div class="fslot ${i === 0 ? 'front' : ''}" data-i="${i}">
        <div class="flabel">${FORM_LABEL[i]}</div>
        <div class="fhero ${formSel === id ? 'sel' : ''}" draggable="${myHero ? 'true' : 'false'}" data-id="${id}">${heroPortrait(id, 46)}</div>
        <b>${HEROES[id].name}</b><span class="fown">${who(id)}</span></div>`).join('')}
      <div class="fenemy">Enemies ▶</div></div>
    ${S.mode === 'solo' ? '' : `<p class="lobbyroster">${slots.map(sl => `<span class="${sl === me ? 'me' : ''}"><b>${sl === me ? 'You' : SLOT_NAME[sl]}</b>: ${ready[sl] ? '<em class="rdy">Ready ✓</em>' : 'choosing…'}</span>`).join('')}</p>`}
    <div class="mrow"><button class="mbtn ${ready[me] ? 'on' : ''}" id="formReady" ${myHero ? '' : 'disabled'}>${ready[me] ? `Ready ✓ – waiting (${nReady}/${slots.length})` : (S.mode === 'solo' ? 'Confirm Formation' : 'Ready')}</button></div></div>`, null, true);
  const send = order2 => { if(!busy() && myHero) dispatch({t:'formation', h:myHero, order:order2}); };
  const swap = (a, b) => { if(a === b) return; const o = order.slice(), i = o.indexOf(a), j = o.indexOf(b); o[i] = b; o[j] = a; formSel = null; send(o); };
  document.querySelectorAll('.formation .fhero').forEach(el => {
    el.addEventListener('dragstart', ev => { ev.dataTransfer.setData('text/plain', el.dataset.id); el.classList.add('drag'); });
    el.addEventListener('dragend', () => el.classList.remove('drag'));
    el.onclick = () => { if(!myHero) return; if(!formSel){ formSel = el.dataset.id; showFormation(); } else swap(formSel, el.dataset.id); };
  });
  document.querySelectorAll('.formation .fslot').forEach(sl => {
    sl.addEventListener('dragover', ev => { ev.preventDefault(); sl.classList.add('over'); });
    sl.addEventListener('dragleave', () => sl.classList.remove('over'));
    sl.addEventListener('drop', ev => { ev.preventDefault(); sl.classList.remove('over'); const from = ev.dataTransfer.getData('text/plain'); const to = order[+sl.dataset.i]; if(from) swap(from, to); });
  });
  $('#formReady').onclick = () => { if(!myHero || busy()) return; dispatch({t:'fready', h:myHero, off:!!ready[me]}); };
}
function specFlow(){""")

# ---------------- Lobby: Ready ----------------
rep("""    NET.guests[msg.peer] = {slot:free, me:msg.data && msg.data.me};""",
    """    NET.guests[msg.peer] = {slot:free, me:msg.data && msg.data.me, ready:false};""")
rep("""    lobbyClaim(g.slot, msg.data.hero);
    sendLobby(); renderHostLobby();
  });""", """    lobbyClaim(g.slot, msg.data.hero); g.ready = false;              // Heldenwechsel: wieder "nicht bereit"
    sendLobby(); renderHostLobby();
  });
  listen('lready', msg => {                                        // Gast meldet sich bereit / nicht bereit
    const g = NET.guests[msg.peer]; if(!g || S.runActive || !msg.data) return;
    g.ready = !!msg.data.ready && CLASS_ORDER.some(id => NET.assign && NET.assign[id] === g.slot);
    sendLobby(); renderHostLobby();
  });""")
rep("""  return {assign:NET.assign, tokens, players:['host', ...Object.values(NET.guests).map(g => g.slot)]};""",
    """  const ready = {}; Object.values(NET.guests).forEach(g => { ready[g.slot] = !!g.ready; });
  return {assign:NET.assign, tokens, ready, players:['host', ...Object.values(NET.guests).map(g => g.slot)]};""")
# Roster mit Ready-Anzeige
rep("""function lobbyRoster(assign, players, me){
  return `<p class="lobbyroster">${players.map(sl => {
    const hs = CLASS_ORDER.filter(id => assign && assign[id] === sl).map(id => HEROES[id].name);
    return `<span class="${sl === me ? 'me' : ''}"><b>${sl === me ? 'You' : SLOT_NAME[sl]}</b>: ${hs.length ? hs.join(', ') : '<i>no hero yet</i>'}</span>`;""",
"""function lobbyRoster(assign, players, me, ready = {}){
  return `<p class="lobbyroster">${players.map(sl => {
    const hs = CLASS_ORDER.filter(id => assign && assign[id] === sl).map(id => HEROES[id].name);
    const rd = sl === 'host' ? '' : ready[sl] ? ' <em class="rdy">Ready ✓</em>' : ' <em class="nrdy">not ready</em>';
    return `<span class="${sl === me ? 'me' : ''}"><b>${sl === me ? 'You' : SLOT_NAME[sl]}</b>: ${hs.length ? hs.join(', ') : '<i>no hero yet</i>'}${rd}</span>`;""")
# Host: Start erst, wenn alle Gäste bereit sind
rep("""  const canStart = nGuests > 0 && party.length > 0 && party.length <= 4;
  lobbyShow(""", """  const ld = lobbyData(), guestsConnected = GUEST_SLOTS.filter(sl => slotConnected(sl));
  const nReady = guestsConnected.filter(sl => ld.ready[sl]).length;
  const allReady = guestsConnected.length > 0 && nReady === guestsConnected.length;
  const canStart = nGuests > 0 && party.length > 0 && party.length <= 4 && allReady;
  lobbyShow(""")
rep("""    ${lobbyRoster(NET.assign, players, 'host')}""", """    ${lobbyRoster(NET.assign, players, 'host', ld.ready)}""")
rep("""<button class="mbtn" id="ovBtn" ${canStart ? '' : 'disabled'}>Start Game (${party.length} hero${party.length === 1 ? '' : 'es'})</button></div>`, () => {
      const party = CLASS_ORDER.filter(id => NET.assign[id] && slotConnected(NET.assign[id]));
      if(!guestPeers().length || !party.length) return;""",
"""<button class="mbtn" id="ovBtn" ${canStart ? '' : 'disabled'}>${nGuests && !allReady ? `Waiting for Ready (${nReady}/${guestsConnected.length})` : `Start Game (${party.length} hero${party.length === 1 ? '' : 'es'})`}</button></div>`, () => {
      const party = CLASS_ORDER.filter(id => NET.assign[id] && slotConnected(NET.assign[id]));
      const ld2 = lobbyData();
      if(!guestPeers().length || !party.length || GUEST_SLOTS.some(sl => slotConnected(sl) && !ld2.ready[sl])) return;""")
rep("""    ${lobbyRoster(data.assign, players, me)}
    <div class="mrow"><button class="mbtn" id="lobbyBack">Leave</button></div>`, null, id => {""",
"""    ${lobbyRoster(data.assign, players, me, data.ready || {})}
    <div class="mrow"><button class="mbtn ${(data.ready || {})[me] ? 'on' : ''}" id="lobbyReady" ${CLASS_ORDER.some(id => data.assign && data.assign[id] === me) ? '' : 'disabled'}>${(data.ready || {})[me] ? 'Ready ✓ – waiting for the host' : 'Ready'}</button></div>
    <div class="mrow"><button class="mbtn" id="lobbyBack">Leave</button></div>`, null, id => {""")
rep("""  $('#lobbyBack').onclick = async () => { guestLobbyKey = null; await leaveNet(); showTitle(); };
}
""", """  $('#lobbyBack').onclick = async () => { guestLobbyKey = null; await leaveNet(); showTitle(); };
  const rb = $('#lobbyReady'); if(rb) rb.onclick = () => { if(rb.disabled) return; NET.g && NET.g.emit('lready', {ready:!(data.ready || {})[me]}).catch(() => {}); };
}
""")
# ---------------- CSS ----------------
rep(".lobbypick{max-height:246px;", ".lobbypick{max-height:300px;")
rep(".panel .lobbypick .pp{width:150px;min-height:218px;", ".panel .lobbypick .pp{width:150px;min-height:262px;")
rep(".lobbyroster span.me b{color:#ffd35a}", """.lobbyroster span.me b{color:#ffd35a}
.lobbyroster em{font-style:normal;font-weight:700;font-size:12px}.lobbyroster .rdy{color:#8affa8}.lobbyroster .nrdy{color:#9a90a8}
.panel .mbtn.on{border-color:#4ad07a!important;box-shadow:0 0 16px rgba(74,208,122,.45)!important}
.panel .mrow + .mrow{margin-top:-8px}
.formation .frow{display:flex;align-items:flex-end;justify-content:center;gap:14px;margin:18px 0 8px}
.formation .fslot{width:132px;padding:10px 8px;border-radius:14px;border:2px dashed #4a3f5a;background:#16111c;display:flex;flex-direction:column;align-items:center;gap:6px;transition:border-color .15s,background .15s}
.formation .fslot.front{border-color:#ffd35a66;background:#221a14}
.formation .fslot.over{border-color:#b48cff;background:#2a2238}
.formation .flabel{font:800 12px Inter,sans-serif;letter-spacing:2px;text-transform:uppercase;color:#ffcf6a}
.formation .fhero{width:76px;height:76px;border-radius:12px;background:#0e0b14;border:2px solid #5a3a8a;display:grid;place-items:center;cursor:grab;overflow:hidden}
.formation .fhero svg{margin-top:6px}
.formation .fhero.sel{border-color:#ffd35a;box-shadow:0 0 14px rgba(255,211,90,.6)}
.formation .fhero.drag{opacity:.4}
.formation .fhero[draggable="false"]{cursor:default}
.formation .fslot b{font-family:Cinzel,serif;font-size:15px;color:#ffcf6a}
.formation .fown{font-size:12px;color:#9a90a8;min-height:15px}
.formation .fenemy{align-self:center;font:700 13px Inter,sans-serif;color:#ff8a7a;letter-spacing:1px;margin-left:6px}""")
open(p, 'w', encoding='utf-8').write(s)
print('ok')
