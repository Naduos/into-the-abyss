/* ---------- Statusleiste: feste Breite, max. 2 Reihen, "+N"-Chip mit Panel (Held und Gegner) ---------- */
/* Reihenfolge: Debuffs zuerst, wichtige aktive Buffs, Rest (unbekannt = Mitte), feste/passive Buffs zuletzt. Je kleiner, desto weiter vorn. */
const SB_PRIO = {wrath:10, fury:11, rage:11, bloodrage:11, endlessfury:11, avatarRage:11, strength:12, power:12, empower:12, critBuff:12, momentum:13, combo:13,
  armor:14, guard:14, fortify:14, bulwark:14, aegis:14, toughen:14, flameArmor:15, frostArmor:15, staticArmor:15, thornArmor:15, thorns:15, enduring:15, taunt:16, hot:16, constel:16, immortal:16, wings:16, venomEdge:16};
function sbPrio(u, k){
  const deb = new Set([...DEBUFF_SET, ...(u && u.hero ? HERO_DEBUFF_KEYS : ENEMY_DEBUFFS)]);
  if(deb.has(k)) return 0;
  if(u && u.passive && u.passive[k] && !(u.status && u.status[k])) return 90;     // dauerhaftes Passiv
  if(u && isLockedBuff(u, k)) return 85;                                          // feste Mechanik
  return SB_PRIO[k] !== undefined ? SB_PRIO[k] : 50;
}
{ const _sh = statusHTML;
  statusHTML = function(u){
    const html = _sh.apply(this, arguments);
    if(!html) return html;
    const t = document.createElement('template'); t.innerHTML = html;
    const its = [...t.content.querySelectorAll('.status')];
    if(!its.length) return html;
    const rec = its.map((el, i) => { const m = /(?:^|\s)s-([\w]+)/.exec(el.className), k = m ? m[1] : ''; return {el, k, i, p: sbPrio(u, k)}; });
    rec.sort((a, b) => a.p - b.p || a.i - b.i);
    return rec.map(r => { r.el.dataset.st = r.k; if(r.p === 0) r.el.classList.add('sb-deb'); return r.el.outerHTML; }).join('');
  }; }
function sbSet2(sb, need){   /* 2. Reihe reserviert (Klasse sbt2): nur bei Wechsel animiert (Hoehe .22s), erste Zuweisung ohne Animation */
  if(sb._t2 === need) return;
  const first = sb._t2 === undefined; sb._t2 = need;
  if(first){ sb.classList.add('sb-na'); sb.classList.toggle('sbt2', need); void sb.offsetHeight; requestAnimationFrame(() => sb.classList.remove('sb-na')); }
  else sb.classList.toggle('sbt2', need);
}
const sbRoQ = new Set();   /* Breite geaendert -> im naechsten Frame neu einpassen (nicht im Observer selbst: sonst ResizeObserver-Schleife) */
const sbRO = typeof ResizeObserver === 'function' ? new ResizeObserver(es => { for(const e of es){ const sb = e.target, w = Math.round(e.contentRect.width); if(sb._row === w) continue; sb._row = w; sbRoQ.add(sb); }
  if(sbRoQ.size) requestAnimationFrame(() => { const L = [...sbRoQ]; sbRoQ.clear(); L.forEach(sb => { if(sb.isConnected && sb._u && sb._u.el && sb._u.el.contains(sb)) try { sb._fk = null; sbFit(sb._u); } catch(x){} }); }); }) : null;
function sbFit(u){
  const sb = u && u.el && u.el.querySelector && u.el.querySelector('.statuses'); if(!sb) return;
  sb._u = u; if(!sb._ro && typeof ResizeObserver === 'function'){ sb._ro = 1; sbRO.observe(sb); }   /* Breite der Einheit aendert sich auch ohne updateUnit (Gleiten/Stauchen) */
  /* 02.12.: Inhalt und Block unveraendert -> nicht neu messen (clientWidth erzwingt sonst nach jedem updateUnit ein Layout der ganzen Seite).
     Breitenaenderungen meldet sbRO (setzt _fk zurueck), Fenstergroesse der resize-Handler. */
  const K0 = sb._h + '|' + (u.el.classList.contains('blocked') ? 1 : 0);
  if(sbRO && sb._fk && sb._fk0 === K0 && sb._ff === sb.firstElementChild) return;
  const first = sb.firstElementChild, W = sb.clientWidth, K = sb._h + '|' + W + '|' + (u.el.classList.contains('blocked') ? 1 : 0);   /* Block verschiebt die Reihe (Innenabstand) */
  if(sb._fk === K && sb._ff === first) return;
  sb.querySelectorAll('.sb-chip').forEach(c => c.remove());
  const its = [...sb.querySelectorAll('.status')];
  its.forEach(i => i.classList.remove('sb-hid'));
  sb.classList.remove('sb2');
  if(!its.length || !W){ sb._fk = null; if(!its.length){ sbSet2(sb, false); sb.style.translate = ''; sb._fk = '0'; sb._fk0 = K0; sb._ff = sb.firstElementChild; } return; }
  const rowOf = el => Math.round((el.offsetTop - its[0].offsetTop) / Math.max(1, its[0].offsetHeight));
  const rows = () => its.filter(i => !i.classList.contains('sb-hid')).reduce((m, i) => Math.max(m, rowOf(i)), 0);
  if(rows() > 0){
    sb.classList.add('sb2');
    if(rows() > 1){
      let k = its.findIndex(i => rowOf(i) > 1);
      const chip = document.createElement('div'); chip.className = 'sb-chip'; chip._u = u; sb.appendChild(chip);
      for(; k > 0; k--){
        its.forEach((i, j) => i.classList.toggle('sb-hid', j >= k));
        chip.textContent = '+' + (its.length - k);
        if(rowOf(chip) <= 1) break;
      }
    }
  }
  sbSet2(sb, sb.classList.contains('sb2'));
  {   /* (Held und Gegner) Block-Schild (mittig auf der HP-Leiste, haengt links unten in Reihe 1): Reihe nur so weit nach rechts, dass 3px Luft bleiben.
     Leiste und Reihe sind beide mittig -> der Versatz haengt nicht von der Einheitenbreite ab. */
    let dx = 0; const bk = u.el.querySelector('.blockb');
    if(u.el.classList.contains('blocked') && bk && bk.offsetWidth){ const r0 = [...sb.children].filter(e => !e.classList.contains('sb-hid') && e.offsetTop - its[0].offsetTop < its[0].offsetHeight / 2);
      const sr = sb.getBoundingClientRect(), k = sr.width / (sb.offsetWidth || sr.width) || 1, cur = parseFloat(sb.style.translate) || 0;
      if(r0.length){ const L = Math.min(...r0.map(e => e.getBoundingClientRect().left)) / k - cur, B = bk.getBoundingClientRect().right / k; dx = Math.max(0, Math.ceil(B + 3 - L)); } }
    const v = dx ? dx + 'px 0' : ''; if(sb.style.translate !== v){ sb.style.translate = v; if(typeof fitEnemySide === 'function') requestAnimationFrame(() => { try { fitEnemySide(); } catch(e){} }); }   /* Feldabstand neu messen */
  }
  sb._fk = K; sb._fk0 = K0; sb._ff = sb.firstElementChild;
  if(sb._open) sbPanelOpen(sb.querySelector('.sb-chip'));
}
{ const _uuS = updateUnit; updateUnit = function(u){ const r = _uuS.apply(this, arguments); try { if(!PREVIEW && u && u.el) sbFit(u); } catch(e){} return r; }; }
addEventListener('resize', () => { try { document.querySelectorAll('.statuses').forEach(sb => { sb._fk = null; }); [...(S.heroes ? Object.values(S.heroes) : []), ...(S.enemies || [])].forEach(u => sbFit(u)); } catch(e){} });

/* Panel mit allen Status (Symbol, Name, Wert, Kurzbeschreibung) */
const sbPanel = document.createElement('div'); sbPanel.id = 'sbPanel'; document.body.appendChild(sbPanel);
let sbChip = null, sbTimer = null;
function sbPanelOpen(chip){
  if(!chip || !chip.isConnected){ sbPanelClose(); return; }
  const sb = chip.parentNode; sb._open = true; sbChip = chip;
  const rows = [...sb.querySelectorAll('.status')].map(el => {
    const tip = el.dataset.tip || '', i = tip.indexOf(':'), nm = i > 0 && i < 40 ? tip.slice(0, i).trim() : (el.dataset.st || ''), ds = i > 0 && i < 40 ? tip.slice(i + 1).trim() : tip;
    const v = el.querySelector(':scope > span'), tl = el.querySelector('.st-t'), ic = el.cloneNode(true);
    ic.removeAttribute('data-tip'); ic.className = 'status sbp-ic' + (el.classList.contains('sb-deb') ? ' sb-deb' : ''); ic.querySelectorAll('span,.st-t,.st-lock').forEach(x => x.remove());
    const row = document.createElement('div'); row.className = 'sbp-row';
    const h = document.createElement('div'); h.className = 'sbp-h';
    const b = document.createElement('b'); b.textContent = nm.charAt(0).toUpperCase() + nm.slice(1);
    const val = document.createElement('em'); val.textContent = [v ? v.textContent : '', tl ? `(${tl.textContent} turns)` : ''].filter(Boolean).join(' ');
    h.append(b, val);
    const d = document.createElement('div'); d.className = 'sbp-d'; d.textContent = ds.charAt(0).toUpperCase() + ds.slice(1);
    const tx = document.createElement('div'); tx.className = 'sbp-t'; tx.append(h, d);
    row.append(ic, tx); return row;
  });
  sbPanel.replaceChildren(...rows); sbPanel.classList.add('show');
  hideTip();
  const r = chip.getBoundingClientRect(), t = sbPanel.getBoundingClientRect();
  let x = r.left + r.width / 2 - t.width / 2, y = r.top - t.height - 8;
  if(y < 6){                                                                         // passt nicht darüber: neben die Einheit setzen, Chip bleibt frei
    const u = sb.getBoundingClientRect(); x = u.right + 8; if(x + t.width > innerWidth - 6) x = u.left - t.width - 8;
    y = Math.min(innerHeight - t.height - 6, r.top + r.height / 2 - t.height / 2);
  }
  sbPanel.style.left = Math.max(6, Math.min(innerWidth - t.width - 6, x)) + 'px'; sbPanel.style.top = Math.max(6, y) + 'px';
}
function sbPanelClose(){ sbPanel.classList.remove('show'); document.querySelectorAll('.statuses').forEach(s => { s._open = false; }); sbChip = null; }
document.addEventListener('mouseover', ev => { const c = ev.target.closest && ev.target.closest('.sb-chip'); clearTimeout(sbTimer); if(c){ if(c !== sbChip) sbPanelOpen(c); } else if(sbChip && !(ev.target.closest && ev.target.closest('#sbPanel'))) sbTimer = setTimeout(sbPanelClose, 120); });
document.addEventListener('click', ev => { const c = ev.target.closest && ev.target.closest('.sb-chip'); if(c){ ev.stopPropagation(); if(sbChip === c && sbPanel.classList.contains('show') && c._clk){ c._clk = false; sbPanelClose(); } else { sbPanelOpen(c); c._clk = true; } } else if(!(ev.target.closest && ev.target.closest('#sbPanel'))) sbPanelClose(); }, true);
document.addEventListener('scroll', e => { if(!(e.target && e.target.closest && e.target.closest('#sbPanel'))) sbPanelClose(); }, true);
