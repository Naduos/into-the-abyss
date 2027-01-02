/* ===== Profilbild, Rahmen, Titel fuer andere sichtbar (22.12.) =====
   Bestenliste (Liste + Run-Details), Ergebnisbildschirm (nur Koop) und Koop-Lobby. Dezent: feststehendes Bild ohne Animation, Titel und Level erst in der kleinen Karte beim Draufzeigen (Run-Details zeigen sie direkt).
   Uebertragung wie beim Kartenruecken: Gast -> Host 'cosm', Host verteilt in den Lobby-Daten 'looks'. Reine Anzeige, nicht im Spielzustand.
   Format (Netz, Run-Statistik "look", Server): [Symbol, Rahmen, Sterne, Titel, Level]; je Spielername ein Eintrag oder null. */
const ckPack = L => [L.icon, L.frame, L.stars | 0, L.title || '', L.lvl | 0, metaLoad().pub || ''];   // letzter Wert: oeffentliche Profilnummer (profil.js)
function ckClean(a){   // fremde Daten: nur bekannte Symbole/Rahmen/Titel, Zahlen geklemmt; sonst null
  if(!Array.isArray(a) || typeof a[0] !== 'string' || !Object.prototype.hasOwnProperty.call(COSM_ICONS, a[0])) return null;
  const fr = typeof a[1] === 'string' && Object.prototype.hasOwnProperty.call(COSM_FRAMES, a[1]) ? a[1] : 'none', n = (x, m) => Math.max(0, Math.min(m, Math.floor(+x) || 0));
  return [a[0], fr, fr === 'none' ? 0 : n(a[2], 5), cosmTitleDef(a[3]) ? a[3] : '', n(a[4], 9999), pfId(a[5])];
}
const pfId = x => typeof x === 'string' && /^[0-9a-f]{20}$/.test(x) ? x : '', pfAttr = (x, run, i) => pfId(x) ? ` data-prof="${x}"` : run && !LB.mock ? ` data-prof="run:${ckEsc(run)}:${i}"` : '';   // Klick oeffnet das Profil (profil.js)
const ckMine = () => ckPack(cosmLook());
NET.looksIn = NET.looksIn || {};
const ckOfSlot = sl => sl === cbuMe() ? ckMine() : ckClean((NET.looks || {})[sl]);
{ const _ld = lobbyData; lobbyData = function(){ const r = _ld.apply(this, arguments); try { r.looks = Object.assign({}, NET.looksIn, {host:ckMine()}); } catch(e){} return r; }; }
let ckNetG = null, ckSentAt = 0;
{ const _li = listen; listen = function(){ const r = _li.apply(this, arguments);
  try { if(NET.g && NET.g !== ckNetG){ ckNetG = NET.g;
    NET.g.on('cosm', msg => { if(msg.sameTab || !msg.data) return; const L = ckClean(msg.data.look), g = Object.values(NET.guests || {}).find(x => x.me && x.me === msg.data.me); if(!L || !g || !g.slot) return;   // Host
      if(JSON.stringify(NET.looksIn[g.slot]) === JSON.stringify(L)) return; NET.looksIn[g.slot] = L; NET.looks = Object.assign({}, NET.looks, {[g.slot]:L}); try { sendLobby(); ckLobby(); } catch(e){} });
    NET.g.on('lobby', msg => { if(msg.sameTab || !msg.data) return;                                                       // Gast: alle uebernehmen, eigenes melden
      if(msg.data.looks){ NET.looks = Object.assign({}, msg.data.looks); try { ckLobby(); } catch(e){} }
      const sl = msg.data.tokens && msg.data.tokens[NET.me], now = performance.now(), me = ckMine();
      if(sl && JSON.stringify((NET.looks || {})[sl]) !== JSON.stringify(me) && now - ckSentAt > 2000){ ckSentAt = now; NET.g.emit('cosm', {me:NET.me, look:me}).catch(() => {}); } });
  } } catch(e){ console.warn('cosm net', e); }
  return r; }; }
{ const _cc = cosmChanged; cosmChanged = function(){ const r = _cc.apply(this, arguments);                                // eigenes Aussehen gewechselt, waehrend man verbunden ist
    try { if(NET && NET.g && (NET.room || NET.code)){ if(cbuMe() === 'host') sendLobby(); else NET.g.emit('cosm', {me:NET.me, look:ckMine()}).catch(() => {}); ckLobby(); } } catch(e){} return r; }; }

/* ---------- Bild ---------- */
const CK_NONE = ['abyss_eye', 'none', 0, '', 0];
/* Ohne Rahmen ist die Scheibe im gleichen Kasten kleiner: hochskalieren, damit alle Bilder gleich gross wirken */
function ckAvatar(L, size, live){
  const a = L || CK_NONE;
  return `<span class="ck-av${live ? '' : ' st'}${a[1] === 'none' ? ' nf' : ''}${L ? '' : ' no'}" style="--s:${size}px">${cosmAvatar({icon:a[0], frame:a[1], stars:a[2]}, size)}</span>`;
}
const ckEsc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
const ckData = (name, L) => `data-ck="${ckEsc(JSON.stringify([name, L || null]))}"`;
const ckTitle = L => { const t = L && cosmTitleDef(L[3]); return t ? t.name : ''; };

/* ---------- Kleine Karte beim Draufzeigen (eine fuer alle Stellen) ---------- */
let ckCard = null, ckAt = null;
function ckHide(){ if(ckCard) ckCard.remove(); ckCard = ckAt = null; }
function ckShow(el){
  if(ckAt === el) return; ckHide(); let d; try { d = JSON.parse(el.dataset.ck); } catch(e){ return; } const L = ckClean(d[1]); if(!L) return;   // aeltere Eintraege: nichts zu zeigen
  ckAt = el; const c = ckCard = document.createElement('div'), t = ckTitle(L); c.id = 'ckCard';
  c.innerHTML = `${ckAvatar(L, 60, true)}<div><b>${ckEsc(d[0])}</b>${t ? `<em>${ckEsc(t)}</em>` : ''}<small>Level ${L[4]}</small>${el.dataset.prof ? '<small class="ck-cl">Click to view profile</small>' : ''}</div>`;
  if(typeof tipEl !== 'undefined' && tipEl){ hideTip(); tipEl.style.transition = 'none'; void getComputedStyle(tipEl).opacity; tipEl.style.transition = ''; }   // Hinweis des Nachbarn sofort weg statt ausblenden
  document.body.appendChild(c); const k = stageScale(), r = (el.querySelector('.ck-av') || el).getBoundingClientRect(); c.style.transform = `scale(${k})`;
  const w = c.offsetWidth * k, h = c.offsetHeight * k; let y = r.top - h - 8 * k; if(y < 6) y = r.bottom + 8 * k;
  c.style.left = Math.max(6, Math.min(innerWidth - w - 6, r.left + r.width / 2 - 34 * k)) + 'px'; c.style.top = y + 'px'; requestAnimationFrame(() => c.classList.add('on'));
}
/* 26.12.: ueber dem Klassen-Symbol zeigt dieses seinen eigenen Hinweis, dann keine Profilkarte (sonst lagen beide aufeinander) */
document.addEventListener('mouseover', e => { const t = e.target && e.target.closest ? e.target : null, el = t && !t.closest('.lb-ci') ? t.closest('[data-ck]') : null; if(el) ckShow(el); else ckHide(); }, true);
document.addEventListener('pointerdown', ckHide, true); document.addEventListener('wheel', ckHide, {capture:true, passive:true}); addEventListener('blur', ckHide);

/* ---------- Bestenliste ---------- */
/* Liste: Bild, Name, Klassen-Symbole. Ab 3 Spielern zwei Spalten mit kleineren Bildern. */
function ckTeam(r){
  const names = r.names || [], cl = r.classes || [], own = Array.isArray(r.own) && r.own.length === cl.length && r.own.every(i => Number.isInteger(i) && i >= 0 && i < names.length) ? r.own : null, lk = Array.isArray(r.look) ? r.look : [];
  const big = names.length < 3, sz = (big ? 34 : 26) + (r.rank <= 3 ? (big ? 6 : 4) : 0);
  const cells = names.map((n, i) => { const L = ckClean(lk[i]), cs = own ? cl.filter((c, k) => own[k] === i) : [];
    return `<span class="ck-pl" ${ckData(n, L)}${pfAttr((r.pub || [])[i], !r._pending && r.run_id, i)}>${ckAvatar(L, sz)}<span class="lb-nm">${ckEsc(n)}</span>${cs.length ? `<span class="lb-cis">${cs.map(lbClassIcon).join('')}</span>` : ''}</span>`; }).join('');
  return `<span class="ck-team n${names.length}">${cells}</span>${own ? '' : `<span class="lb-cis">${cl.map(lbClassIcon).join('')}</span>`}`;
}
/* Run-Details: groesser, Titel und Level direkt sichtbar (die Klassen stehen in der Tabelle darunter) */
function ckTeamBig(d){
  const st = d.stats || {}, lk = Array.isArray(st.look) ? st.look : [], names = d.names || [], has = Array.isArray(st.h) && st.h.length, n = names.length;
  return `<span class="ck-big n${n}">${names.map((nm, i) => { const L = ckClean(lk[i]), t = ckTitle(L);
    return `<span class="ck-bp"${pfAttr((st.pub || [])[i], LB.view && LB.view.id, i)}>${ckAvatar(L, n > 2 ? 44 : 54, true)}<span class="ck-bt"><b>${ckEsc(nm)}</b>${t ? `<em>${ckEsc(t)}</em>` : ''}${L ? `<small>Level ${L[4]}</small>` : ''}</span></span>`; }).join('')}</span>${has ? '' : `<span class="lb-cis">${(d.classes || []).map(lbClassIcon).join('')}</span>`}`;
}
/* Testdaten (lbTestMock) */
function ckMock(i){ const I = Object.keys(COSM_ICONS), F = Object.keys(COSM_FRAMES), T = cosmTitleTab(); if(i % 9 === 8) return null;
  const f = F[(i * 3 + 1) % F.length]; return ckClean([I[(i * 5 + 2) % I.length], f, i % 3 ? 0 : 1 + i % 5, i % 5 === 4 ? '' : 't' + T[(i * 4) % T.length][0], 4 + (i * 13) % 90]); }

/* ---------- Ergebnisbildschirm: Besitzer des Helden (nur Koop) ---------- */
function ckRecap(h){
  try { if(S.mode === 'solo') return null; const R = S.roles || {}; if(new Set((S.party || []).map(id => R[id] || 'host')).size < 2) return null;
    const sl = R[h.id] || 'host', me = sl === cbuMe(), nm = me ? myName() || 'You' : pName(sl), L = ckOfSlot(sl);
    return {av:`<div class="ck-rc" ${ckData(nm, L)}${pfAttr(L && L[5])}>${ckAvatar(L, 46)}</div>`, line:`<div class="rc-hs ck-rn"><b>${ckEsc(nm)}</b>${ckTitle(L) ? `<em>${ckEsc(ckTitle(L))}</em>` : ''}</div>`};
  } catch(e){ console.warn('cosm recap', e); return null; }
}

/* ---------- Koop-Lobby: kleines Bild vor dem Namen (ersetzt dort den Mini-Kartenruecken, der bleibt am Heldenplatz) ---------- */
function ckLobby(){
  const el = document.getElementById('heroSelect'), ctx = typeof HSEL !== 'undefined' && HSEL.ctx; if(!el || !ctx || ctx.mode === 'solo' || !ctx.players) return;
  el.querySelectorAll('.lobbyroster > span').forEach((sp, i) => { const sl = ctx.players[i]; if(!sl) return; const L = ckOfSlot(sl), nm = sl === cbuMe() ? myName() || 'You' : pName(sl), key = JSON.stringify([nm, L]);
    sp.dataset.ck = key; if(L && L[5]) sp.dataset.prof = L[5]; else delete sp.dataset.prof; let a = sp.querySelector(':scope > .ck-lo'); if(a && a.dataset.k === key) return; if(a) a.remove();
    a = document.createElement('i'); a.className = 'ck-lo'; a.dataset.k = key; a.innerHTML = ckAvatar(L, 26); sp.insertBefore(a, sp.firstChild); });
}
{ const _hs = cbuHeroSel; cbuHeroSel = function(){ const r = _hs.apply(this, arguments); try { ckLobby(); } catch(e){ console.warn('cosm lobby', e); } return r; }; }

{ const st = document.createElement('style'); st.id = 'ckCss'; st.textContent = `
#lbWin .lb-row{--slot:40px}#lbWin .lb-row:has(.n3,.n4){--slot:30px}
#lbWin .ck-pl .ck-av{margin:0 calc((var(--slot) - var(--s))/2)}   /* gleiche Spalte fuer alle Raenge, auch wenn Top 3 groessere Bilder haben */
#lbWin .lb-rk{flex-direction:column;height:auto;gap:3px}
#lbWin .lb-you{padding:0 6px;border-radius:7px;background:rgba(124,212,124,.16);color:#9fe29f;font:700 9px/13px Cinzel,serif;letter-spacing:1px;text-transform:uppercase}
.ck-av{--s:34px;position:relative;display:inline-grid;place-items:center;flex:none;width:var(--s);height:var(--s);line-height:0}
.ck-av>svg{display:block;overflow:visible}
.ck-av.nf>svg{transform:scale(1.2)}
.ck-av.no{opacity:.45}
.ck-av.st *{animation:none!important}
#ckCard{position:fixed;z-index:100000;transform-origin:0 0;display:flex;align-items:center;gap:12px;padding:10px 16px 10px 12px;border-radius:12px;border:1px solid #4a3a66;background:linear-gradient(180deg,#261a35,#150e20);box-shadow:0 8px 26px rgba(0,0,0,.6);pointer-events:none;opacity:0;transition:opacity .12s;white-space:nowrap}
#ckCard.on{opacity:1}
#ckCard>div{display:flex;flex-direction:column;gap:3px;line-height:1.15}
#ckCard b{font:600 16px Nunito,Inter,sans-serif;color:#f1e8ff}
#ckCard em,.ck-bt em,.rc-hs.ck-rn em{padding-right:3px}
#ckCard em,.ck-bt em{font:italic 600 12.5px Georgia,serif;color:#e8b860}
#ckCard small,.ck-bt small{font:600 11.5px Nunito,Inter,sans-serif;color:#9a8cb0}
#lbWin .lb-who{width:100%}
#lbWin .ck-team{flex:1;min-width:0;display:grid;grid-template-columns:1fr;gap:6px 14px;align-items:center}
#lbWin .ck-team.n2,#lbWin .ck-team.n3,#lbWin .ck-team.n4{grid-template-columns:1fr 1fr}
#lbWin .ck-pl{display:flex;align-items:center;gap:9px;min-width:0;width:fit-content;max-width:100%}
#lbWin .ck-pl .lb-nm{min-width:0}
#lbWin .ck-pl .lb-ci{width:22px;height:22px}
#lbWin .ck-pl .lb-ci svg{width:14px;height:14px}
#lbWin .lb-row{padding-top:8px;padding-bottom:8px;position:relative}
#lbWin .lb-row.r1{--md:243,200,90}#lbWin .lb-row.r2{--md:196,208,226}#lbWin .lb-row.r3{--md:214,140,84}
#lbWin .lb-row.r1::before,#lbWin .lb-row.r2::before,#lbWin .lb-row.r3::before{content:'';position:absolute;inset:0;pointer-events:none;background:linear-gradient(90deg,rgba(var(--md),.13),rgba(var(--md),.03) 45%,transparent 70%);animation:ckMed 6s ease-in-out infinite}
#lbWin .lb-row.r2::before{animation-delay:-2s}#lbWin .lb-row.r3::before{animation-delay:-4s}
#lbWin .lb-row.r1 .ck-av>svg,#lbWin .lb-row.r2 .ck-av>svg,#lbWin .lb-row.r3 .ck-av>svg{filter:drop-shadow(0 0 4px rgba(var(--md),.32))}
@keyframes ckMed{0%,100%{opacity:.6}50%{opacity:1}}
#lbWin .lb-dteam{flex:1;min-width:0}
#lbWin .ck-big{flex:1;min-width:0;display:grid;gap:10px 18px;grid-template-columns:repeat(2,minmax(0,max-content))}
#lbWin .ck-big.n1{grid-template-columns:minmax(0,1fr)}
#lbWin .ck-big.n3{grid-template-columns:repeat(3,minmax(0,1fr))}#lbWin .ck-big.n4{grid-template-columns:repeat(4,minmax(0,1fr));gap:10px 12px}
#lbWin .ck-bp{display:flex;align-items:center;gap:11px;min-width:0}
#lbWin .ck-big.n2 .ck-bp{padding-right:26px}
#lbWin .ck-bt{display:flex;flex-direction:column;gap:2px;min-width:0;line-height:1.15}
#lbWin .ck-bt>*{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#lbWin .ck-big.n3 .ck-bt em,#lbWin .ck-big.n4 .ck-bt em{white-space:normal;text-wrap:balance}
#lbWin .ck-bt b{font:600 16px Nunito,Inter,sans-serif;color:#efe6ff}
.rc-htop .ck-rc{flex:none;align-self:center;margin-left:-4px}
.rc-hs.ck-rn{display:flex;align-items:baseline;gap:7px;min-width:0;letter-spacing:0;text-transform:none;white-space:nowrap}
.rc-hs.ck-rn b{font:600 12.5px Nunito,Inter,sans-serif;color:#cfc2e2;overflow:hidden;text-overflow:ellipsis}
.rc-hs.ck-rn em{font:italic 600 11.5px Georgia,serif;color:#d9ad5e;overflow:hidden;text-overflow:ellipsis;min-width:0;flex:0 1 auto}
.lobbyroster .hs-mb{display:none!important}
.hs-roster .lobbyroster{align-items:center}
.lobbyroster .ck-lo{display:inline-block;vertical-align:middle;margin:0 7px 0 0;line-height:0;font-style:normal}
`; document.head.appendChild(st); }
