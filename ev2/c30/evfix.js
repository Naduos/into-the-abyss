/* 06.12.: Event-Korrekturen aus der Event-Prüfung
   1. Forge-Beschreibung = tatsächliche Wirkung (normale Karten-Verbesserung)
   2. Forge, Anomaly, Buddy (Start) und Gildenhaus: Optionen als bebilderte Optionskarten (Regel 16) statt Knöpfe
   3. Event-Fenster passt immer auf den Bildschirm: zu hoher Inhalt wird verkleinert (zoom), Rest scrollt. Nur Layout, kein Zustand. */
EVENTS.forge.desc = 'The blacksmith is away. His hammer and anvil are free to use – upgrade cards as often as you dare. After the first upgrade there is a 20% chance he comes back, after every further one 20% more… and he will not be happy.';

/* ---------- Optionsbilder (64×64, flach, kräftige Farben, dunkle Kontur, Glanz sehr dezent) ---------- */
(() => {
  const s = inner => `<svg viewBox="0 0 64 64" width="64" height="64">${inner}</svg>`;
  const K = '#140a04';
  const coin = (x, y, r = 7) => `<ellipse cx="${x}" cy="${y + 2}" rx="${r}" ry="${r * .45}" fill="#a8680e" stroke="${K}" stroke-width="2"/><ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * .45}" fill="#ffc83a" stroke="${K}" stroke-width="2"/><ellipse cx="${x}" cy="${y}" rx="${r * .55}" ry="${r * .22}" fill="none" stroke="#c88a1a" stroke-width="1.2"/>`;
  const stack = (x, yb, n, r = 8) => { let o = ''; for(let i = 0; i < n; i++) o += coin(x, yb - i * 4.2, r); return o; };
  const flat = (x, y, r = 8) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffc83a" stroke="${K}" stroke-width="2.2"/><circle cx="${x}" cy="${y}" r="${r * .6}" fill="none" stroke="#c88a1a" stroke-width="1.4"/><path d="M${x - r * .6} ${y - r * .35} Q${x - r * .3} ${y - r * .75} ${x + r * .1} ${y - r * .8}" stroke="#fff" stroke-width="1.4" fill="none" opacity=".3"/>`;
  Object.assign(EVI, {
    // Schmiede: erhobener Hammer über dem Amboss, Funken
    forgeswing:s(`<path d="M10 52 H54 L50 58 H14Z" fill="#2a2a30" stroke="${K}" stroke-width="2.5"/><path d="M14 38 H50 Q52 42 46 44 H40 L42 52 H22 L24 44 H18 Q8 42 14 38Z" fill="#5a5e6a" stroke="${K}" stroke-width="2.8"/><path d="M17 40 H47" stroke="#fff" stroke-width="1.4" opacity=".3"/>
      <path d="M30 34 L44 10" stroke="#7a4a22" stroke-width="5" stroke-linecap="round"/><path d="M36 6 L54 16 L50 23 L32 13Z" fill="#8a8e9a" stroke="${K}" stroke-width="2.8"/><path d="M37 9 L51 17" stroke="#fff" stroke-width="1.2" opacity=".3"/>
      <path d="M22 34 L18 26 M27 32 L28 22 M34 35 L40 28" stroke="#ff9a2a" stroke-width="2.4" stroke-linecap="round"/><circle cx="16" cy="23" r="2" fill="#ffd23a" stroke="#7a2a04" stroke-width="1"/><circle cx="42" cy="26" r="1.8" fill="#ffd23a" stroke="#7a2a04" stroke-width="1"/>`),
    // Riss: violetter Spalt, eine Karte wird hineingezogen
    riftenter:s(`<path d="M32 4 Q46 18 40 32 Q46 46 32 60 Q18 46 24 32 Q18 18 32 4Z" fill="#5a1a9a" stroke="#12041e" stroke-width="3"/><path d="M32 12 Q40 22 36 32 Q40 42 32 52 Q24 42 28 32 Q24 22 32 12Z" fill="#b46aff"/><path d="M32 20 Q35 26 33 32 Q35 38 32 44 Q29 38 31 32 Q29 26 32 20Z" fill="#f0dcff"/>
      <g transform="rotate(-24 14 40)"><rect x="6" y="30" width="15" height="21" rx="2.5" fill="#e8dcc8" stroke="#12041e" stroke-width="2.4"/><rect x="9" y="33" width="9" height="7" rx="1" fill="#c86aff"/><path d="M9 44 H18 M9 47 H15" stroke="#5a4a6a" stroke-width="1.5"/></g>
      <path d="M22 44 Q26 40 27 36 M20 30 Q24 30 26 27" stroke="#d6a8ff" stroke-width="1.8" fill="none" stroke-linecap="round"/><path d="M29 14 Q31 10 33 9" stroke="#fff" stroke-width="1.4" fill="none" opacity=".3"/>`),
    // Buddy: kleine Maschine mit einem leuchtenden Auge und Schraubenschlüssel
    buddybuild:s(`<path d="M30 10 V5" stroke="${K}" stroke-width="2.5"/><circle cx="30" cy="5" r="3" fill="#ff5a4a" stroke="${K}" stroke-width="1.8"/><rect x="14" y="10" width="32" height="22" rx="7" fill="#6fc8c0" stroke="${K}" stroke-width="3"/><circle cx="24" cy="21" r="5.5" fill="#eafffb" stroke="${K}" stroke-width="2"/><circle cx="24" cy="21" r="2.6" fill="#1ad8c8"/><circle cx="37" cy="21" r="4.5" fill="#2a3a40" stroke="${K}" stroke-width="2"/>
      <rect x="18" y="34" width="24" height="18" rx="4" fill="#4a9a98" stroke="${K}" stroke-width="3"/><rect x="24" y="39" width="12" height="7" rx="2" fill="#1a2a30"/><circle cx="27" cy="42.5" r="1.6" fill="#7dff8a"/><circle cx="33" cy="42.5" r="1.6" fill="#ffd23a"/><path d="M22 52 V58 M38 52 V58" stroke="${K}" stroke-width="4" stroke-linecap="round"/><path d="M17 13 Q20 11 26 11" stroke="#fff" stroke-width="1.4" fill="none" opacity=".3"/>
      <g transform="rotate(35 52 42)"><rect x="49" y="34" width="6" height="20" rx="2" fill="#b8bcc8" stroke="${K}" stroke-width="2.2"/><path d="M46 30 Q52 24 58 30 L56 35 H53 V31 H51 V35 H48Z" fill="#b8bcc8" stroke="${K}" stroke-width="2.2"/></g>`),
    // Gildenhaus: Spenden in vier Größen (jedes Bild anders)
    don10:s(`<ellipse cx="32" cy="50" rx="22" ry="5" fill="#000" opacity=".3"/>${flat(24, 38, 9)}${flat(40, 42, 8)}`),
    don25:s(`<ellipse cx="32" cy="52" rx="24" ry="5" fill="#000" opacity=".3"/>${stack(26, 48, 4, 10)}${flat(46, 44, 7)}`),
    don50:s(`<ellipse cx="32" cy="54" rx="26" ry="5" fill="#000" opacity=".3"/>${stack(20, 50, 6, 9)}${stack(42, 50, 4, 9)}${flat(32, 20, 6)}`),
    donall:s(`<ellipse cx="32" cy="56" rx="26" ry="5" fill="#000" opacity=".3"/><path d="M14 30 Q10 52 24 54 H40 Q54 52 50 30Z" fill="#8a4a1e" stroke="${K}" stroke-width="3"/><path d="M14 30 Q32 22 50 30 Q32 36 14 30Z" fill="#4a2208" stroke="${K}" stroke-width="2.5"/>
      <path d="M17 31 Q32 26 47 31" stroke="#d8a040" stroke-width="2.5" fill="none"/>${flat(26, 24, 6)}${flat(36, 21, 6)}${flat(31, 14, 5)}${flat(52, 50, 5)}<path d="M18 38 Q17 46 21 50" stroke="#fff" stroke-width="1.5" fill="none" opacity=".25"/>`),
  });
})();

/* ---------- Gildenhaus: Spender wählen (Heldenleiste = Kassenbuch), Spenden als bebilderte Karten ---------- */
ev2GuildHTML = function(ev){
  const tiers = guildTiers(), names = ['Hearth', 'Armory', 'Vault', 'Throne'];
  const fx = ['All heroes heal 30%.', 'Every hero chooses 1 of 3 cards, Rare or better.', 'Every hero gets an Epic gem.', 'Every hero gets a Legendary gem and removes a card for free.'];
  const bars = tiers.map((x, i) => { const prev = i ? tiers[i - 1] : 0, p = Math.max(0, Math.min(1, (ev.pot - prev) / (x - prev)));
    return `<div class="gt ${ev.pot >= x ? 'on' : ''}"><div class="gt-h"><b>${i + 1} – ${names[i]}</b><span>${x} gold</span></div><div class="gt-bar"><i style="width:${(p * 100).toFixed(0)}%"></i></div><small>${fx[i]}</small></div>`; }).join('');
  const my = evMyHeroes().filter(h => !h.dead);
  if(!my.find(h => h.id === ev2Sel.id)) ev2Sel.id = my.length ? my[0].id : null;
  const cur = !ev.closed && ev2Sel.id ? S.heroes[ev2Sel.id] : null;
  const strip = heroList().map(h => { const can = !ev.closed && mine(h.id) && !h.dead, top = ev.benefactor === h.id;
    return `<button class="ev2-hero gx2-h${cur === h ? ' cur' : ''}${top ? ' top' : ''}" data-h="${h.id}" ${can ? '' : 'disabled'}>${heroPortrait(h.id, 30, true)}<span><b>${h.name}</b><small>${h.gold} G left</small><i>Donated: ${ev.ledger[h.id] || 0}${top ? ' (Benefactor)' : ''}</i></span></button>`; }).join('');
  const D = [[10, 'don10', 'A few coins'], [25, 'don25', 'A small stack'], [50, 'don50', 'A generous gift'], [-1, 'donall', 'Empty the purse']];
  const cards = ev.closed ? '' : D.map(([v, ic, nm]) => { const amt = v < 0 ? (cur ? cur.gold : 0) : v, off = !cur ? 'Choose a hero' : (v < 0 ? !cur.gold : cur.gold < v) ? 'Not enough gold' : '';
    return `<button class="ev2-obj gdon gx2-c${off ? ' off' : ''}" data-h="${cur ? cur.id : ''}" data-a="${amt}" ${off ? 'disabled' : ''}><div class="ev2-top"></div><div class="ev2-ic">${EVI[ic]}</div><b>${nm}</b><span>${v < 0 ? `All your gold (${amt})` : `Donate ${v} gold`}</span>${off ? `<em class="ev2-off">${off}</em>` : ''}</button>`; }).join('');
  const {leftMe, lbl} = evLeaveInfo(ev);
  return `<div class="ev2-guild gx2"><div class="ev2-pot"><div class="pot-sum">${coinIcon}<b>${ev.pot}</b><small>in the pot</small></div>${bars}</div>
    <div class="gx2-r"><div class="ev2-ctitle">The Ledger</div><div class="ev2-heroes gx2-hs n${heroList().length}">${strip}</div>${cards ? `<div class="ev2-objs n4 gx2-cs">${cards}</div>` : ''}
    <p class="evx-note gx2-n">${cur ? `<b>${cur.name}</b> donates.` : ''} The biggest donor (at least 50 gold) is the Benefactor and gets an extra Rare card choice.</p></div></div>
    ${ev.closed ? '' : `<div class="evx-btns"><button class="evx-btn pri" id="evLeave" ${leftMe ? 'disabled' : ''}>${lbl === 'Leave' ? 'Close the ledger' : lbl}</button></div>`}`;
};

/* ---------- Alte Events: Haupt-Option als bebilderte Karte (der Knopf #evAct wird umgebaut, sein Klick bleibt) ---------- */
function evfixCards(){
  const ev = S.event; if(!ev || EV2[ev.type] || S.phase !== 'event') return;
  const t = ev.type, ui = roomScreen.querySelector('.evx-ui'), act = ui && ui.querySelector('#evAct'); if(!act || act.dataset.fx) return;
  if(ui.querySelector('.evm')) return;
  const dec = decider();
  let o = null;
  if(t === 'forge') o = {ic:'forgeswing', name:'Swing the hammer', lines:['Upgrade a card of your choice.', `The blacksmith may come back: ${Math.min(100, (ev.upgrades + 1) * 20)}% chance after this upgrade.`], off:dec ? '' : 'The host decides'};
  else if(t === 'anomaly' && !ev.entered) o = {ic:'riftenter', name:'Enter the rift', lines:['Throw cards in and see what comes back.', 'The first try is free.']};
  else if(t === 'buddy' && ev.stage === 'roll') o = {ic:'buddybuild', name:'Build a Buddy', lines:['Roll a rarity, then build your own card.'], off:dec ? '' : 'The host decides'};
  if(!o) return;
  const wrap = act.closest('.gacha') || act;
  act.dataset.fx = '1';
  act.className = `ev2-obj evfx-act${o.off ? ' off' : ''}`;
  act.innerHTML = `<div class="ev2-top"></div><div class="ev2-ic">${EVI[o.ic]}</div><b>${o.name}</b>${o.lines.map(l => `<span>${l}</span>`).join('')}${o.off ? `<em class="ev2-off">${o.off}</em>` : ''}`;
  const row = document.createElement('div'); row.className = 'ev2-objs n1 evfx-objs';
  const btns = wrap.closest('.evx-btns');
  btns.parentNode.insertBefore(row, btns); row.appendChild(act);
  if(wrap !== act) wrap.remove();
  if(!btns.children.length) btns.remove();
  if(t === 'forge') ui.querySelectorAll('.evx-main > .evx-note').forEach(n => { if(/Chance the blacksmith/.test(n.textContent)) n.remove(); });
}

/* ---------- Passt auf den Bildschirm: Inhalt verkleinern statt abschneiden (kein Zustand, nur Anzeige) ---------- */
function evFitUi(){
  const ui = roomScreen.querySelector('.evx-ui'); if(!ui) return;
  const main = ui.querySelector('.evx-main'); if(!main) return;
  const box = ui.querySelector('.ev2-scroll') || main;
  main.style.zoom = '';
  let z = 1;
  for(let i = 0; i < 4; i++){
    const need = box.scrollHeight, have = box.clientHeight;
    if(need <= have + 1) break;
    z = Math.max(.7, z * have / need - .005); main.style.zoom = String(z);
    if(z <= .7) break;
  }
  main.classList.toggle('evfx-fit', z < 1);
}
{ const _show = showEvent; showEvent = function(){ const r = _show.apply(this, arguments); try { evfixCards(); evFitUi(); } catch(e){} return r; }; }
{ const _show2 = ev2Show; ev2Show = function(){ const r = _show2.apply(this, arguments); try { evFitUi(); } catch(e){} return r; }; }
addEventListener('resize', () => { try { if(S.phase === 'event' && roomScreen.classList.contains('event')) evFitUi(); } catch(e){} });

document.head.insertAdjacentHTML('beforeend', `<style id="evfixCss">
.ev2-guild.gx2{align-items:stretch;gap:14px}.gx2 .ev2-pot{width:370px;gap:5px}
.gx2-r{width:650px;box-sizing:border-box;padding:8px 12px 6px;border-radius:14px;background:rgba(232,216,176,.92);border:2px solid #7a5a2a;display:flex;flex-direction:column;align-items:center;gap:6px;color:#3a2a1a}
.gx2-r .ev2-ctitle{color:#7a4a1a}.gx2-hs{margin-top:0;gap:6px}.gx2-hs .ev2-hero{padding:3px 10px 3px 4px}.gx2-hs .ev2-hero i{color:#ffd770}
.gx2-hs.n4 .ev2-hero b{font-size:12px}.gx2-hs .ev2-hero.top{border-color:#ffd23a;box-shadow:0 0 10px rgba(255,210,58,.45)}
.ev2-objs.gx2-cs{margin-top:4px;gap:10px;flex-wrap:nowrap}.ev2-objs.gx2-cs .ev2-obj{width:142px;padding:8px 6px 9px;gap:3px}
.gx2-cs .ev2-obj .ev2-ic{width:56px;height:52px}.gx2-cs .ev2-obj .ev2-ic svg{width:52px;height:52px}.gx2-cs .ev2-obj b{font-size:15px}.gx2-cs .ev2-obj span{font-size:12px;color:#e0d6c8}
.gx2-cs .ev2-obj .ev2-off{font-size:11px}.evx-note.gx2-n{color:#5a3a1a;text-shadow:none;margin:0;font-size:12px;max-width:600px}.evx-note.gx2-n b{color:#3a1a04}
.evfx-objs{margin-top:6px}.evx-anomaly .evfx-objs{justify-content:flex-start}.evfx-act{border:2px solid color-mix(in srgb,var(--ac) 60%,#3a3342)}
</style>`);
