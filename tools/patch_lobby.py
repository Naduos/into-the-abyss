"""Koop-Lobby: jeder Spieler wählt seine Helden selbst (Kartenraster wie Solo),
vergebene Helden rot umrandet und gesperrt, grobe Klassenbeschreibungen, nichts schneidet ab."""
import sys
p = sys.argv[1]
s = open(p, encoding='utf-8').read()

def rep(old, new, count=1):
    global s
    n = s.count(old)
    if n != count:
        raise SystemExit(f'expected {count}x, found {n}x: {old[:80]!r}')
    s = s.replace(old, new)

# 1) Klassenbeschreibungen: grob die Überklasse, keine Spezialisierung
rep("knight:  'Heavy armor and big weapons. Tough, protects the team, deals strong hits.'",
    "knight:  'Heavy armor and big weapons. Tough, protects the team and hits hard.'")
rep("assassin:'Cheap cards, lots of card draw, Poison, Invisibility, Crits and Backstabs.'",
    "assassin:'Quick and sneaky: cheap cards, lots of card draw, poison and deadly critical hits.'")
rep("mage:    'Fire, ice and lightning. Burns, freezes and shocks from the back row.'",
    "mage:    'Master of fire, ice and lightning who burns, freezes and shocks enemies from the back row.'")
rep("CLASS_INFO.ranger = 'Ranged combo specialist: Marks (+1% damage each) expose enemies, smart card order builds Momentum, finishers detonate it all.';",
    "CLASS_INFO.ranger = 'Ranged fighter who marks enemies and chains clever combos into big finishing shots.';")
rep("CLASS_INFO.brawler = 'Tank: Taunts enemies onto himself, soaks hits with Guard and hits back – each specialization in its own way.';",
    "CLASS_INFO.brawler = 'Fist fighter who draws the enemies onto himself, soaks up their hits and hits back hard.';")
rep("CLASS_INFO.soulbinder = 'Support: links, upgrades and creates cards for the whole team – teamwork instead of raw numbers.';",
    "CLASS_INFO.soulbinder = 'Support who links, strengthens and creates cards for the whole team.';")
rep("CLASS_INFO.eldritch = 'Forbidden powers of the deep: Corruption, Nightmares or summoned Servants – high risk, slow build-up, huge payoff.';",
    "CLASS_INFO.eldritch = 'Wields the dark powers of the deep: slow and risky at first, terrifyingly strong later.';")

# 2) Gäste bekommen keinen Helden mehr automatisch zugeteilt
rep("""    const open = CLASS_ORDER.find(id => !NET.assign[id]);         // freien Helden direkt zuteilen
    if(open && !Object.values(NET.assign).includes(free)) NET.assign[open] = free;
""", "")

# 3) Host nimmt Heldenwahl der Gäste entgegen
rep("""  listen('req', msg => {
    const g = NET.guests[msg.peer];""", """  listen('claim', msg => {                                         // Gast wählt/abwählt einen Helden
    const g = NET.guests[msg.peer];
    if(!g || S.runActive || !msg.data || !CLASS_ORDER.includes(msg.data.hero)) return;
    lobbyClaim(g.slot, msg.data.hero);
    sendLobby(); renderHostLobby();
  });
  listen('req', msg => {
    const g = NET.guests[msg.peer];""")

# 4) Host- und Gast-Lobby: gemeinsames Heldenraster
start = s.index('function renderHostLobby(){')
end = s.index('async function joinGame(code){')
s = s[:start] + r"""/* Heldenwahl in der Lobby: wer welchen Helden spielt (nur der Host entscheidet verbindlich) */
function lobbyClaim(slot, id){
  NET.assign = NET.assign || {};
  const cur = NET.assign[id];
  if(cur === slot){ NET.assign[id] = null; return 'ok'; }               // eigenen Helden abwählen
  if(cur && slotConnected(cur)) return 'taken';                        // gehört schon einem anderen Spieler
  if(CLASS_ORDER.filter(x => NET.assign[x] && slotConnected(NET.assign[x])).length >= 4) return 'full';
  NET.assign[id] = slot; return 'ok';
}
function lobbyGrid(assign, players, me){
  const owner = id => assign && assign[id] && players.includes(assign[id]) ? assign[id] : null;
  return `<div class="partypick lobbypick">${CLASS_ORDER.map(id => {
    const o = owner(id), cls = o === me ? 'on' : o ? 'taken' : '';
    return `<button class="pp ${cls}" data-id="${id}" ${o && o !== me ? 'disabled' : ''}>
      ${heroPortrait(id, 46)}<b>${HEROES[id].name}</b><span class="hp-l">${HEROES[id].maxHp} HP</span><span>${CLASS_INFO[id]}</span>
      ${o ? `<em class="ppown">${o === me ? 'You' : SLOT_NAME[o]}</em>` : ''}</button>`; }).join('')}</div>`;
}
function lobbyRoster(assign, players, me){
  return `<p class="lobbyroster">${players.map(sl => {
    const hs = CLASS_ORDER.filter(id => assign && assign[id] === sl).map(id => HEROES[id].name);
    return `<span class="${sl === me ? 'me' : ''}"><b>${sl === me ? 'You' : SLOT_NAME[sl]}</b>: ${hs.length ? hs.join(', ') : '<i>no hero yet</i>'}</span>`;
  }).join('')}</p>`;
}
function lobbyShow(html, onBtn, onPick){                          // Scrollposition im Raster bleibt beim Neuzeichnen erhalten
  const old = document.querySelector('.lobbypick'), top = old ? old.scrollTop : 0;
  showOverlay(html, onBtn, true);
  const grid = document.querySelector('.lobbypick'); if(grid) grid.scrollTop = top;
  document.querySelectorAll('.lobbypick .pp').forEach(b => b.onclick = () => onPick(b.dataset.id));
}
function renderHostLobby(){
  NET.assign = NET.assign || {};
  CLASS_ORDER.forEach(id => { if(!(id in NET.assign)) NET.assign[id] = null; });
  const players = ['host', ...GUEST_SLOTS.filter(slotConnected)];
  const party = CLASS_ORDER.filter(id => NET.assign[id] && slotConnected(NET.assign[id]));
  const nGuests = guestPeers().length;
  const guestsWithout = GUEST_SLOTS.filter(sl => slotConnected(sl) && !party.some(id => NET.assign[id] === sl));
  const canStart = nGuests > 0 && party.length > 0 && party.length <= 4;
  lobbyShow(`<div class="lobbytop"><h1>Co-op Lobby</h1><div class="code small">${NET.code}</div>
      <div class="lobbystate ${nGuests ? 'ok' : ''}">${nGuests ? `${nGuests + 1} players connected` : 'Waiting for players…'}</div></div>
    <p class="keys">Friends open this page, click <b>Join Co-op</b> and enter the code. Everyone picks their own heroes – 1 to 4 in total. More heroes = tougher enemies.</p>
    ${lobbyGrid(NET.assign, players, 'host')}
    ${lobbyRoster(NET.assign, players, 'host')}
    ${guestsWithout.length ? `<p class="err">${guestsWithout.map(sl => SLOT_NAME[sl]).join(' and ')} ${guestsWithout.length > 1 ? 'have' : 'has'} no hero yet.</p>` : ''}
    <div class="mrow"><button class="mbtn" id="lobbyBack">Back</button><button class="mbtn" id="ovBtn" ${canStart ? '' : 'disabled'}>Start Game (${party.length} hero${party.length === 1 ? '' : 'es'})</button></div>`, () => {
      const party = CLASS_ORDER.filter(id => NET.assign[id] && slotConnected(NET.assign[id]));
      if(!guestPeers().length || !party.length) return;
      const roles = Object.fromEntries(party.map(id => [id, NET.assign[id]]));
      S.mode = 'host';
      hostCommit({t:'start', seed:newSeed(), roles, party, mode:'coop', tokens:lobbyData().tokens});
    }, id => {
      const r = lobbyClaim('host', id);
      if(r === 'full') return toast('At most 4 heroes – remove one first.');
      if(r === 'ok'){ sendLobby(); renderHostLobby(); }
    });
  $('#lobbyBack').onclick = async () => { await leaveNet(); showTitle(); };
}
""" + s[end:]

start = s.index('function renderGuestLobby(data = NET.lobby){')
end = s.index('function partnerLeft(peer){')
s = s[:start] + r"""let guestLobbyKey = null;
function renderGuestLobby(data = NET.lobby){
  const me = NET.mySlot;
  const key = JSON.stringify([NET.code, me, data]);
  if(key === guestLobbyKey && $('#overlay').classList.contains('show')) return;   // nichts geändert: nicht neu zeichnen
  guestLobbyKey = key;
  if(!data){
    showOverlay(`<h1>Co-op Lobby</h1><div class="code small">${NET.code}</div>
      <div class="lobbystate">Looking for the host…</div><div class="spinner"></div>
      <button class="mbtn" id="lobbyBack">Leave</button>`, null);
    $('#lobbyBack').onclick = async () => { guestLobbyKey = null; await leaveNet(); showTitle(); };
    return;
  }
  const players = data.players || [];
  lobbyShow(`<div class="lobbytop"><h1>Co-op Lobby</h1><div class="code small">${NET.code}</div>
      <div class="lobbystate ok">You are ${SLOT_NAME[me] || 'connected'}</div></div>
    <p class="keys">Pick your own heroes – 1 to 4 in total. Heroes with a red frame belong to another player. The host starts the game.</p>
    ${lobbyGrid(data.assign, players, me)}
    ${lobbyRoster(data.assign, players, me)}
    <div class="mrow"><button class="mbtn" id="lobbyBack">Leave</button></div>`, null, id => {
      const own = data.assign && data.assign[id] === me;
      const n = CLASS_ORDER.filter(x => data.assign && data.assign[x] && players.includes(data.assign[x])).length;
      if(!own && n >= 4) return toast('At most 4 heroes – remove one first.');
      NET.g && NET.g.emit('claim', {hero:id}).catch(() => {});
    });
  $('#lobbyBack').onclick = async () => { guestLobbyKey = null; await leaveNet(); showTitle(); };
}
""" + s[end:]

# 5) CSS
rep(".panel .pp.on{border-color:#ffd35a;box-shadow:0 0 16px rgba(255,211,90,.4);background:#2a2233}",
    """.panel .pp.on{border-color:#ffd35a;box-shadow:0 0 16px rgba(255,211,90,.4);background:#2a2233}
.panel .pp.taken{border-color:#ff4a4a;box-shadow:0 0 16px rgba(255,74,74,.45);background:#24161a;cursor:not-allowed}
.panel .pp.taken svg{filter:grayscale(.55) brightness(.8)}
.panel .pp .ppown{font-style:normal;font-weight:800;font-size:12px;padding:2px 12px;border-radius:10px;background:#3a2a10;color:#ffd35a;margin-top:auto}
.panel .pp.taken .ppown{background:#4a1414;color:#ff8a8a}
.lobbypick{max-height:none;margin-top:8px!important;max-width:1140px!important;gap:10px}
.panel.wide:has(.lobbypick){padding:20px 40px}
.lobbytop h1{font-size:36px!important;margin:0!important}
.panel .lobbypick .pp{width:150px;min-height:218px;padding:10px 10px 8px;gap:4px;font-size:12px;line-height:1.35}
.panel .lobbypick .pp b{font-size:18px}
.lobbytop{display:flex;align-items:center;justify-content:center;gap:20px;margin:2px 0 4px}
.lobbytop .lobbystate{margin:0}
.code.small{font-size:36px;letter-spacing:9px;margin:0}
.lobbyroster{display:flex;flex-wrap:wrap;justify-content:center;gap:6px 18px;font-size:13px;margin:6px 0 0!important}
.lobbyroster span.me b{color:#ffd35a}""")

open(p, 'w', encoding='utf-8').write(s)
print('ok')
