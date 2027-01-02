/* ===== HP-Schwellen beim Drübermausen (01.12.) =====
   Karten mit „Below 50% HP …“ / „If the target/enemy is below 30% HP …“ zeigen beim Drübermausen (und beim Ziehen) an den passenden
   HP-Leisten eine Markierung: eigene Leiste, Gegner-Leisten bzw. alle Helden. Grün = gerade erfüllt, Gold = noch nicht.
   Erkannt wird über den Kartentext (auch Edelstein-Zeilen), gilt damit automatisch für neue Karten. */
function c3HpThresholds(c, owner){
  let txt = ''; try { txt = cardDesc(c).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '); } catch(e){ return []; }
  const d = CARDS[c.key] || {}, out = [];
  for(const sen of txt.split(/(?<=[.!])\s+/)){
    const P = [];
    let m; const re = /below (\d+) ?% HP|below half HP|drop to (\d+) ?% HP|HP thresholds ((?:\d+ ?%,? ?)+)/gi;
    while((m = re.exec(sen))){ if(m[3]) for(const n of m[3].match(/\d+/g)) P.push(+n); else P.push(+(m[1] || m[2] || 50)); }
    if(!P.length) continue;
    const pre = sen.slice(0, sen.search(/below|drop to|HP thresholds/i));
    let who = 'self';
    if(/\b(any hero|ALL heroes|heroes|the hero)\b/i.test(pre)) who = 'heroes';
    else if(/\btarget\b/i.test(pre)) who = d.allyTarget ? 'heroes' : 'enemies';
    else if(/\b(enemy|enemies|execute)\b/i.test(pre)) who = 'enemies';
    else if(/\bduel opponent\b/i.test(pre)) who = 'duel';
    for(const p of P) if(p > 0 && p < 100 && !out.some(o => o.who === who && o.p === p)) out.push({who, p});
  }
  return out;
}
function c3ThrClear(){ document.querySelectorAll('.c3thr').forEach(e => e.remove()); document.querySelectorAll('.bars.c3thr-up').forEach(b => b.classList.remove('c3thr-up')); }
function c3ThrShow(c, owner){
  c3ThrClear(); if(!c || !inCombat()) return;
  const L = c3HpThresholds(c, owner); if(!L.length) return;
  for(const {who, p} of L){
    let k = 0; const units = who === 'self' ? [owner].filter(Boolean) : who === 'heroes' ? heroList().filter(u => !u.dead) : who === 'duel' ? [c3DuelOf(owner)].filter(Boolean) : alive();
    for(const u of units){
      const bars = u && u.el && u.el.querySelector('.bars'), hp = bars && bars.querySelector('.hp'); if(!hp) continue;
      const on = u.hp / u.maxHp * 100 < p, x = hp.offsetLeft + hp.offsetWidth * p / 100;
      const m = document.createElement('div'); m.className = 'c3thr' + (on ? ' on' : '');
      m.style.cssText = `left:${hp.offsetLeft}px;top:${hp.offsetTop}px;width:${hp.offsetWidth}px;height:${hp.offsetHeight}px;--x:${(x - hp.offsetLeft).toFixed(1)}px`;
      const ico = who === 'enemies' || who === 'duel' ? '<svg viewBox="0 0 10 10"><path d="M5 1C2.8 1 1.5 2.6 1.5 4.4c0 1.2.6 2 1.3 2.4V8.5h4.4V6.8c.7-.4 1.3-1.2 1.3-2.4C8.5 2.6 7.2 1 5 1Z" fill="currentColor"/><circle cx="3.6" cy="4.6" r=".9" fill="#140c18"/><circle cx="6.4" cy="4.6" r=".9" fill="#140c18"/></svg>' : '<svg viewBox="0 0 10 10"><path d="M5 9S1 6.4 1 3.7C1 2.2 2.1 1.2 3.3 1.2c.8 0 1.4.4 1.7 1 .3-.6.9-1 1.7-1C7.9 1.2 9 2.2 9 3.7 9 6.4 5 9 5 9Z" fill="currentColor"/></svg>';
      m.innerHTML = `<i class="hl"></i><i class="ln"><i class="sh"></i></i><i class="cp t"></i><i class="cp b"></i><b>${ico}<span>${p}%</span></b>`;
      bars.classList.add('c3thr-up'); bars.appendChild(m);
      const sib = [...bars.querySelectorAll('.c3thr')].sort((a, b) => parseFloat(a.style.getPropertyValue('--x')) - parseFloat(b.style.getPropertyValue('--x')));
      for(let i = 1; i < sib.length; i++) if(parseFloat(sib[i].style.getPropertyValue('--x')) - parseFloat(sib[i - 1].style.getPropertyValue('--x')) < 52){ sib[i - 1].classList.add('lft'); sib[i].classList.add('rgt'); }
    }
  }
}
document.addEventListener('mouseover', ev => {
  const el = ev.target.closest && ev.target.closest('#hand .card, .hand .card'); if(!el) return;
  if(ev.relatedTarget && el.contains(ev.relatedTarget)) return;   // Maus wandert nur innerhalb der Karte
  const c = el._card || (el.dataset && el.dataset.id && heroList().flatMap(h => h.hand).find(x => String(x.id) === el.dataset.id)); if(!c) return;
  const owner = heroList().find(h => h.hand.includes(c)); c3ThrShow(c, owner);
});
document.addEventListener('mouseout', ev => {
  const el = ev.target.closest && ev.target.closest('#hand .card, .hand .card'); if(!el) return;
  if(ev.relatedTarget && el.contains(ev.relatedTarget)) return;
  if(DRAG.active) return; c3ThrClear();
});
document.addEventListener('pointerup', () => setTimeout(() => { if(!DRAG.active && !document.querySelector('#hand .card:hover, .hand .card:hover')) c3ThrClear(); }, 30));
