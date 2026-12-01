"""1) Hand eines Mitspielers ansehen, wenn man über seinen Helden fährt (nur ansehen)
   2) Mana-Orbs: ab dem 6. Orb eine zweite Reihe"""
import sys, re
p = sys.argv[1]
s = open(p, encoding='utf-8').read()
def rep(a, b, c=1):
    global s
    assert s.count(a) == c, (s.count(a), a[:80])
    s = s.replace(a, b)

# ---- 1) Hand ansehen ----
rep("""  el.addEventListener('click', ev => { ev.stopPropagation(); isHero ? onHeroClick(u) : onEnemyClick(u); });
  updateUnit(u);""", """  el.addEventListener('click', ev => { ev.stopPropagation(); isHero ? onHeroClick(u) : onEnemyClick(u); });
  if(isHero){ el.addEventListener('mouseenter', () => peekHand(u.id)); el.addEventListener('mouseleave', () => peekHand(null)); }
  updateUnit(u);""")
rep("function renderHand(newIds = []){", """/* Über den Helden eines Mitspielers fahren: unten dessen Hand zeigen (nur ansehen, nicht spielbar) */
const peekHero = () => {
  const h = S.peek && S.heroes[S.peek];
  return h && S.phase === 'hero' && !h.dead && !mine(h.id) ? h : null;
};
function peekHand(id){
  if(id && (DRAG.down || S.phase !== 'hero' || mine(id) || !S.heroes[id] || S.heroes[id].dead)) id = null;
  if((S.peek || null) === id) return;
  if(id && S.selected !== null){ S.selected = null; S.selKind = null; }
  S.peek = id; renderHand();
}
function renderHand(newIds = []){""")
rep("""  const h = S.phase === 'hero' ? activeHero() : null;
  $('#drawCount').textContent = h ? h.draw.length : 0;""", """  if(S.peek && !peekHero()) S.peek = null;
  const peek = peekHero();
  const h = S.phase === 'hero' ? (peek || activeHero()) : null;
  $('#hand').classList.toggle('peeking', !!peek);
  $('#drawCount').textContent = h ? h.draw.length : 0;""")
rep("""  $('#handOwner').textContent = h ? `${h.name}'s hand` + (h.turnDone ? ' – turn ended' : '') : '';""",
    """  $('#handOwner').textContent = !h ? '' : peek ? `${h.name}'s hand (${SLOT_NAME[S.roles[h.id]] || 'other player'}) – view only` + (h.turnDone ? ' · turn ended' : '')
    : `${h.name}'s hand` + (h.turnDone ? ' – turn ended' : '');""")
rep("""  const control = mine(h.id);
  h.hand.forEach((c, i) => {""", """  const control = mine(h.id) && !peek;
  h.hand.forEach((c, i) => {""")
# Klick/Ziehen/Tasten sperren, solange fremde Karten angezeigt werden
rep("""function onCardClick(i){
  const h = activeHero();""", """function onCardClick(i){
  if(peekHero()) return;
  const h = activeHero();""")
rep("""function dragDown(ev, i){
  if(ev.button !== 0) return;""", """function dragDown(ev, i){
  if(ev.button !== 0 || peekHero()) return;""")
rep(".energy.flash{animation:eflash .4s}", """.energy.flash{animation:eflash .4s}
#hand.peeking .card{filter:saturate(.75) brightness(.9)}
#hand.peeking .card:hover{transform:none}""")

# ---- 2) Mana-Orbs: 5 pro Reihe, ab dem 6. eine zweite Reihe ----
rep("""    for(let i = 0; i < MAX_ENERGY; i++) h += `<div class="orb ${i < u.energy ? '' : 'empty'}"></div>`;   // immer 5 Kugeln in einer Reihe
    box.classList.add('many');
    box.innerHTML = `<div class="orbs">${h}</div><span class="etext">${u.energy}</span>`;""",
"""    const nOrbs = Math.max(MAX_ENERGY, u.energy);                      // 5 pro Reihe, ab dem 6. Orb eine zweite Reihe darunter
    for(let i = 0; i < nOrbs; i += MAX_ENERGY){
      h += '<div class="orow">';
      for(let j = i; j < Math.min(nOrbs, i + MAX_ENERGY); j++) h += `<div class="orb ${j < u.energy ? '' : 'empty'}"></div>`;
      h += '</div>';
    }
    box.classList.add('many');
    box.innerHTML = `<div class="orbs">${h}</div><span class="etext">${u.energy}</span>`;""")
rep(".energy .etext{min-width:18px}", """.energy .etext{min-width:18px}
.energy .orbs{flex-direction:column !important;align-items:flex-start}
.energy .orow{display:flex;gap:3px}""")
open(p, 'w', encoding='utf-8').write(s)
print('ok')
