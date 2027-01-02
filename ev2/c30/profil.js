/* ===== Spielerprofil (02.01.2027, Nutzer): Startseite hinter dem Profilbild im Hauptmenue (Reiter Profile | Cosmetics), fremde Profile per Klick auf einen Spieler (Bestenliste, Run-Details, Lobby, Ergebnis).
   Dauerhafte Zahlen: metaLoad().st, einmal je Run am Ende ergaenzt (pfRunEnd), nichts wird im Kampf berechnet. Server: cloudflare/leaderboard-worker.template.js (/profile), zaehlt auch, wie viele Spieler ein Achievement haben.
   Geheim bleibt metaLoad().pid, oeffentlich ist nur die vom Server daraus berechnete Nummer metaLoad().pub. */
const PROF = {sub:'over', osub:'over', busy:false, next:0, t:0, req:0, o:null}, PF_KEY = 'abyssWorld', PF_SUBS = [['over', 'Overview'], ['stat', 'Statistics'], ['hero', 'Heroes'], ['runs', 'Recent runs']], PF_FRESH = 6 * 3600e3;
const PF_ICO = pfIc('prof');
/* Kopf eines Helden: eigener mit dem angelegten Skin, auf fremden Profilen das Original */
function pfHead(sp, z, self, fig){ if(self) return muHead(sp, z); const s = fig && skinDef(sp.id, fig), e = s && s.eyes ? null : HRH.head(sp.id); return `<span class="mu-hd" style="--c:${sp.color || '#4a3a66'};--z:${z}px">${skinSvg(sp.id, s && !s.never ? fig : '').replace(/viewBox="[^"]*"/, m => e ? `viewBox="${e}"` : m)}</span>`; }
const pfSt = () => { const d = metaLoad(); if(!d.st || typeof d.st !== 'object' || Array.isArray(d.st)) d.st = {since:Date.now()}; for(const k of ['h', 'cp', 'foe']) if(!d.st[k] || typeof d.st[k] !== 'object') d.st[k] = {}; if(!Array.isArray(d.st.last)) d.st.last = []; return d.st; };
const pfTop = o => Object.entries(o || {}).sort((a, b) => b[1] - a[1])[0] || null;
/* Gegner: Schluessel nach Name (nur fuer den, an dem ein Run endet) */
const pfFoeTabs = () => [BIOME_BOSSES, BIOME_ELITES, BIOME_ENEMIES, typeof ACH_EVENT_ELITES !== 'undefined' ? ACH_EVENT_ELITES : {}];
function pfFoeKey(){ const L = (S.enemies || []).filter(e => e && !e.dead && e.name).sort((a, b) => (b.boss ? 1 : 0) - (a.boss ? 1 : 0) || (b.maxHp || 0) - (a.maxHp || 0));
  for(const e of L) for(const T of pfFoeTabs()){ if(e.key && T[e.key] && T[e.key].name === e.name) return e.key; const k = Object.keys(T).find(x => T[x] && T[x].name === e.name); if(k) return k; } return ''; }
function pfFoe(k){ const T = pfFoeTabs(), i = T.findIndex(t => Object.prototype.hasOwnProperty.call(t, k)); if(i < 0) return null; return {name:T[i][k].name, art:i === 1 || i === 3 ? achEliteArt(k) : achArtOf(T[i][k], k)}; }

{ const _sr = startRun; startRun = function(){ const r = _sr.apply(this, arguments); try { const o = PROF.start = {rs:S.rs}; for(const id of S.party || []) o[id] = [...new Set((S.heroes[id].deck || []).map(c => c.key))]; } catch(e){} return r; }; }   // auch beim Fortsetzen (Log wird ab dem Start nachgespielt)
/* ---------- Run-Ende: einmal je Run (metaRunEnd liefert nur dann etwas) ---------- */
function pfRunEnd(won, score){
  const s = pfSt(), D = rsData(), rs = D.rs, add = (k, n) => { s[k] = (s[k] || 0) + Math.max(0, Math.round(n || 0)); }, full = !!won && (typeof FIN_ON !== 'undefined' && FIN_ON ? !!(S.fin && S.fin.st === 'won') : (S.room | 0) >= LB_ROOMS_MAX),   // Sieg = Endboss besiegt, wie bei den Achievements
    room = Math.min(LB_ROOMS_TOP, S.room | 0), me = D.heroes.filter(x => achMine(x.h.id));
  const st0 = id => PROF.start && PROF.start.rs === rs && PROF.start[id] || [];   // Karten des Startdecks zaehlen nicht als meistgespielte Karte (Nutzer)
  add('cnt', 1); add('wins', full ? 1 : 0); add('ms', rs.ms); add('fights', (rs.fl || []).length); add('rounds', D.rounds); add('kN', rs.kN); add('kE', rs.kE); add('kB', rs.kB); add('events', rs.events);
  s.streak = full ? (s.streak || 0) + 1 : 0; s.bstreak = Math.max(s.bstreak || 0, s.streak); s.best = Math.max(s.best || 0, score || 0); s.room = Math.max(s.room || 0, room); if(full) s.mult = Math.max(s.mult || 0, Math.round(achMult() * 100)); if(full && rs.ms > 0) s.fast = Math.min(s.fast || 1e12, rs.ms);
  for(const {h, v} of me){ for(const [k, q] of [['dmg', 'dmg'], ['heal', 'heal'], ['block', 'block'], ['taken', 'taken'], ['cards', 'cards'], ['falls', 'falls'], ['gold', 'goldIn']]) add(k, v[q]);
    if(h.spec){ const o = s.h[h.spec] = s.h[h.spec] || [0, 0, 0]; o[0]++; if(full) o[1]++; o[2] = Math.max(o[2], score || 0); }
    const x = rs.h[h.id] || {}; for(const k in x.cp || {}) if(CARDS[k] && !CARDS[k].basic && !CARDS[k].token && !st0(h.id).includes(k)) s.cp[k] = (s.cp[k] || 0) + x.cp[k]; if(x.bh && x.bh.n > ((s.hit || [0])[0])) s.hit = [x.bh.n, x.bh.key]; }
  s.mdmg = Math.max(s.mdmg || 0, Math.round(me.reduce((a, x) => a + (+x.v.dmg || 0), 0))); s.mkill = Math.max(s.mkill || 0, (rs.kN || 0) + (rs.kE || 0) + (rs.kB || 0));
  if(!won){ const k = pfFoeKey(); if(k) s.foe[k] = (s.foe[k] || 0) + 1; }
  s.last.unshift({t:Date.now(), won:full ? 1 : 0, diff:S.difficulty || 'normal', room, score:score || 0, n:D.heroes.length, ms:rs.ms || 0, sp:me.map(x => x.h.spec).filter(Boolean)}); s.last.length = Math.min(s.last.length, 10); metaFlush();
}
{ const _me = metaRunEnd; metaRunEnd = function(won){ const r = _me.apply(this, arguments); if(r) try { pfRunEnd(won, r.score); pfSoon(4000); } catch(e){ console.warn('profil', e); } return r; }; }

/* ---------- Profil als Datensatz (so geht es auch zum Server) ---------- */
function pfMine(){
  const s = pfSt(), A = achLoad().got, p = {v:1, name:lbMyName() || '', look:ckMine().slice(0, 5), runs:Math.max(metaLoad().runs | 0, s.cnt | 0), lvl:metaLevel(), achAll:ACH_DEFS.length, since:s.since || 0, h:s.h, last:s.last};
  for(const k of ['cnt', 'wins', 'ms', 'room', 'fights', 'rounds', 'kN', 'kE', 'kB', 'events', 'dmg', 'heal', 'block', 'taken', 'cards', 'falls', 'gold', 'best', 'fast', 'streak', 'bstreak', 'mult', 'mdmg', 'mkill']) p[k] = s[k] || 0;
  p.mult = Math.max(p.mult, ...[['et_win', 350], ['nm_x3', 300], ['aby_win', 250]].map(([a, m]) => A[a] ? m : 0));   // Siege vor dem Profil: mindestens so hoch, aus den Erfolgen
  const t = pfFav(p); p.fig = t ? skinSel(t[0]) : ''; p.card = pfTop(s.cp); p.foe = pfTop(s.foe); p.hit = s.hit || null;
  p.ach = Object.keys(A).filter(achDef).sort((a, b) => A[b] - A[a]).slice(0, 3).map(id => [id, A[id]]); return p;
}
const pfGot = () => Object.keys(achLoad().got).filter(achDef), pfFav = p => Object.entries(p.h || {}).filter(x => muSpecOf(x[0]) && x[1][0] > 0).sort((a, b) => b[1][0] - a[1][0] || b[1][1] - a[1][1] || b[1][2] - a[1][2])[0] || null;

/* ---------- Server: eigenes Profil melden (nur bei Aenderung, sonst hoechstens alle 6 Stunden) und die weltweite Zaehlung mitnehmen ---------- */
const pfWorld = () => { if(PROF.w) return PROF.w; try { const w = JSON.parse(lbGet(PF_KEY)); if(w && w.n && w.players > 0) PROF.w = w; } catch(e){} return PROF.w || null; };
const pfHash = t => { let h = 5381; for(let i = 0; i < t.length; i++) h = (h * 33 ^ t.charCodeAt(i)) >>> 0; return h.toString(36) + t.length; };
const pfFetch = async (path, opt) => { const ac = new AbortController(), t = setTimeout(() => ac.abort(), 10000); try { const r = await fetch(LB_URL.replace(/\/+$/, '') + path, {...opt, cache:'no-store', signal:ac.signal}), j = await r.json(); if(!j.ok) throw Object.assign(new Error(j.error || 'server'), {status:r.status}); return j; } finally { clearTimeout(t); } };
/* Das Profil zaehlt erst seit 0.9.43 mit. Aeltere Runs stehen in der Bestenliste: einmalig dazuzaehlen, sonst stuenden dort 0 Siege und lauter ungespielte Helden */
const pfAlt = v => { const a = String(v || '').split('.').map(x => parseInt(x, 10) || 0); return (a[0] || 0) * 1e6 + (a[1] || 0) * 1e3 + (a[2] || 0) < 9043; };
function pfSeed(name, L){
  const s = pfSt(); if(s.hist) return; s.hist = 1; const R = L.filter(r => r && pfAlt(r.v)), o = pfOfRuns(name, R), max = k => { s[k] = Math.max(s[k] || 0, o[k] || 0); };
  for(const k of ['cnt', 'wins', 'ms', 'fights', 'rounds', 'kN', 'kE', 'kB', 'events', 'dmg', 'heal', 'block', 'taken', 'cards', 'falls', 'gold']) s[k] = (s[k] || 0) + o[k];
  if((s.streak || 0) === s.cnt - o.cnt) s.streak = (s.streak || 0) + o.streak; for(const k of ['best', 'room', 'mult', 'bstreak', 'streak']) max(k); s.bstreak = Math.max(s.bstreak, s.streak); if(o.fast) s.fast = Math.min(s.fast || 1e12, o.fast);
  for(const k in o.h){ const a = s.h[k] = s.h[k] || [0, 0, 0], b = o.h[k]; a[0] += b[0]; a[1] += b[1]; a[2] = Math.max(a[2], b[2]); }
  const b = pfOfRuns(name, L).lb; s.mdmg = Math.max(s.mdmg || 0, b.dmg); s.mkill = Math.max(s.mkill || 0, b.kill);   // Rekorde: auch neuere Runs, doppelt zaehlen geht hier nicht
  s.last = s.last.concat(o.last.map(r => ({...r, won:r.won ? 1 : 0}))).slice(0, 10); metaFlush(); pfSoon(1500);   // gleich noch einmal melden, damit andere dasselbe sehen
  if(document.getElementById('achWin') && ACHW.cat === 'backs' && ACHW.cbTab === 'prof' && !ACHW.detail) achRender();
}
async function pfSync(){
  if(!LB_URL || lbTestLock() || LB.mock || PROF.busy || Date.now() < PROF.next || (typeof nmTestMode === 'function' && nmTestMode())) return; PROF.busy = true;
  try { const p = pfMine(), got = pfGot(); if(!p.runs && !got.length) return; const pid = metaPid(), old = !pfSt().hist && !!p.name, body = JSON.stringify({pid, p, got, ...(old ? {hist:1} : {})}), h = pfHash(body), W = pfWorld(); if(!old && W && W.h === h && metaLoad().pub && Date.now() - W.at < PF_FRESH) return;
    const j = await pfFetch('/profile', {method:'POST', headers:{'Content-Type':'text/plain'}, body}), d = metaLoad();
    PROF.w = {at:Date.now(), h, players:j.players | 0, n:j.n || {}}; lbSet(PF_KEY, JSON.stringify(PROF.w)); if(pfId(j.id) && d.pub !== j.id){ d.pub = j.id; metaFlush(); } if(old && Array.isArray(j.hist)) pfSeed(p.name, j.hist); else pfRedraw();
  } catch(e){ PROF.next = Date.now() + 120000; } finally { PROF.busy = false; }   // nicht erreichbar: in zwei Minuten wieder erlaubt
}
function pfSoon(ms){ clearTimeout(PROF.t); PROF.t = setTimeout(pfSync, ms); }
addEventListener('load', () => pfSoon(5000));
{ const _cc = cosmChanged; cosmChanged = function(){ const r = _cc.apply(this, arguments); pfSoon(8000); return r; }; }
{ const _ss = skinSet; skinSet = function(){ const r = _ss.apply(this, arguments); if(r) pfSoon(4000); return r; }; }   // neuer Skin: andere sehen die Figur im Profil bald so, wie man sie traegt
function pfRedraw(){ const w = document.getElementById('achWin'); if(w && ACHW.cat === 'backs' && ACHW.cbTab === 'prof' && !ACHW.detail){ const b = w.querySelector('.pf'); if(b && PROF.sub === 'over') b.querySelector('.pf-rare').innerHTML = pfRare({p:pfMine(), got:pfGot(), world:pfWorld()}, true); } }

/* ---------- Darstellung ---------- */
const pfDur = ms => { const m = Math.round((ms || 0) / 60000), h = Math.floor(m / 60); return h ? `${h}<small>h</small> ${m % 60}<small>min</small>` : `${m}<small>min</small>`; }, pfBig = n => n >= 1e6 ? (n / 1e6).toFixed(1).replace(/\.0$/, '') + 'M' : rsNum(n || 0), pfEmpty = t => `<div class="pf-no">${t}</div>`;
const pfShare = (id, W) => { const n = Math.max(1, W.n[id] | 0), a = Math.max(n, W.players), q = n / a * 100; return {n, txt:(q < 1 ? 'Less than 1%' : Math.round(q) + '%') + ' of players'}; };   // 02.01. Nutzer: immer Prozent, auch bei wenigen Spielern
/* Achievement-Zeile: Name und Beschreibung genau wie im eigenen Achievement-Fenster (versteckte nur, wenn man sie selbst hat) */
function pfAch(id, right, self){ const d = achDef(id); if(!d) return ''; const sec = d.hidden && !achGot(id);
  return `<${self ? 'button type="button"' : 'div'} class="pf-ac b-no" data-ach="${id}"><span class="pf-ai">${sec ? achSecretIcon(d) : achIconOf(d)}</span><span class="pf-at"><b>${sec && !d.clsHid ? '???' : achEsc(d.name)}</b><small>${achSecTxt(d, sec)}</small></span><em>${right}</em></${self ? 'button' : 'div'}>`; }
const PF_LATER = 'Achievements appear here once this player has started the latest version.';
function pfRare(D, self){
  const W = D.world || (self ? pfWorld() : null), L = W ? D.got.filter(achDef).map(id => [id, pfShare(id, W)]).sort((a, b) => a[1].n - b[1].n).slice(0, 3) : [];
  return `<h4>Rarest achievements</h4>` + (L.length ? L.map(([id, s]) => pfAch(id, s.txt, self)).join('') : pfEmpty(D.p.lb ? PF_LATER : W || !D.got.length ? 'No achievements yet.' : 'Worldwide numbers appear once the server has answered.'));
}
function pfCard(key){ const pb = CD_BUILD; CD_BUILD = true; try { const c = newCard(key), e = makeCard(c); return e; } catch(e){ return null; } finally { CD_BUILD = pb; } }
const pfMult = m => '×' + (m % 10 ? (m / 100).toFixed(2) : (m / 100).toFixed(1));
function pfOver(D, self){
  const p = D.p, L = ckClean(p.look) || CK_NONE, T = ckTitle(L), F = pfFav(p), sp = F && muSpecOf(F[0]), lv = p.lvl || L[4] || 0, pr = self ? muProg(metaXp(), muLvl()) : null, n = D.got.filter(achDef).length, all = ACH_DEFS.length, c = sp && sp.color || '#8a6ab8';
  const tiles = [['runs', 'Runs', rsNum(p.runs), ''], ['win', 'Victories', rsNum(p.wins), p.mult ? 'up to ' + pfMult(p.mult) : ''], ['best', 'Best score', rsNum(p.best), ''], ['time', 'Time in the abyss', pfDur(p.ms), ''], ['str', 'Best win streak', rsNum(p.bstreak), p.streak > 1 ? 'now at ' + p.streak : '']];
  return `<div class="pf-ban" style="--c:${c}"><svg class="pf-sig" viewBox="-100 -100 200 200" aria-hidden="true"><circle r="96"/><circle r="84" stroke-dasharray="3 7"/><circle r="62"/><path d="M0 -84L24 -24L84 0L24 24L0 84L-24 24L-84 0L-24 -24Z"/></svg>
      <div class="pf-me"><span class="pf-av">${cosmAvatar({icon:L[0], frame:L[1], stars:L[2]}, 128)}</span><div><b class="pf-nm">${ckEsc(p.name || 'Unnamed hero')}</b>${T ? `<em>${ckEsc(T)}</em>` : ''}<div class="pf-lv"><span>${lv ? 'Level ' + lv : 'Level unknown'}</span><i><u style="width:${pr ? Math.round(pr.f * 100) : 100}%"></u></i></div>${p.lb ? '' : `<div class="pf-lv ac"><span>${n} of ${all} achievements</span><i><u style="width:${Math.round(n / all * 100)}%"></u></i></div>`}</div></div>
      <div class="pf-fav">${F ? `<span class="pf-fig"></span><div><small>Most played hero</small><b>${muEsc(sp.name)}</b><p>${F[1][0]} run${F[1][0] === 1 ? '' : 's'}${F[1][1] ? `<br>${F[1][1]} ${F[1][1] === 1 ? 'victory' : 'victories'}` : ''}</p></div>` : `<div class="pf-nf"><small>Most played hero</small><p>${self ? 'Finish a run and your favourite hero moves in here.' : 'No run finished yet.'}</p></div>`}</div>
      ${p.card && CARDS[p.card[0]] ? `<div class="pf-sc"><span class="pf-cd" data-k="${p.card[0]}"></span><small>Signature card<b>played ${rsNum(p.card[1])} time${p.card[1] === 1 ? '' : 's'}</b></small></div>` : ''}</div>
    <div class="pf-ti">${tiles.map(([k, t, v, s]) => `<div>${pfIc(k)}<span><small>${t}</small><b>${v}</b>${s ? `<em>${s}</em>` : ''}</span></div>`).join('')}</div>
    <div class="pf-two"><section class="pf-pn"><h4>Latest achievements</h4>${(p.ach || []).filter(a => achDef(a[0])).map(a => pfAch(a[0], achDate(a[1]), self)).join('') || pfEmpty(p.lb ? PF_LATER : 'No achievements yet.')}</section><section class="pf-pn pf-rare">${pfRare(D, self)}</section></div>`;
}
function pfStat(D, self){
  const p = D.p, foe = p.foe && pfFoe(p.foe[0]), hc = p.hit && CARDS[p.hit[1]], k = (p.kN || 0) + (p.kE || 0) + (p.kB || 0), av = p.cnt ? p.ms / p.cnt : 0, N = rsNum;
  const rec = [['Nemesis', foe ? foe.name : 'None yet', foe ? `ended ${p.foe[1]} run${p.foe[1] === 1 ? '' : 's'}` : 'no run lost so far', foe ? foe.art : ''], ['Biggest hit', p.hit ? N(p.hit[0]) : '0', hc ? 'with ' + hc.name : 'no hit counted yet', hc && typeof hc.art === 'function' ? svgUid(hc.art()) : ''], ['Fastest victory', p.fast ? lbTime(p.fast / 1000) : 'None yet', p.fast ? 'from the first room to the last foe' : 'win a run to set it', pfIc('fast')], ['Highest multiplier beaten', p.mult ? pfMult(p.mult) : 'None yet', p.mult ? 'the hardest run ever won' : 'win a run to set it', pfIc('mult')]];
  const big = (q, t) => [['Most damage in a run', N(q.dmg), t, pfIc('sword')], ['Most enemies slain', N(q.kill), 'in a single run', pfIc('mult')]];
  if(p.lb) rec.splice(0, 2, ...big(p.lb, 'from all runs on the leaderboard')); else { const b = big({dmg:p.mdmg, kill:p.mkill}, 'from all runs'); rec.splice(2, 0, b[0]); rec.push(b[1]); }
  const G = [['Journey', '#b48ae0', 'runs', [...(self && p.cnt ? [['Win rate', Math.round(p.wins / p.cnt * 100) + '%']] : []), ['Deepest room', p.room > LB_ROOMS_MAX ? 'Final descent' : `${p.room || 0} of ${LB_ROOMS_MAX}`], ['Average run', lbTime(av / 1000)], ['Fights won', N(p.fights)], ['Events visited', N(p.events)]]],
    ['Enemies slain', '#ff7a6e', 'mult', [['Total', N(k)], ['Normal', N(p.kN)], ['Elites', N(p.kE)], ['Bosses', N(p.kB)]]],
    ['Offense', '#ffb04a', 'sword', [['Damage dealt', N(p.dmg)], ['Cards played', N(p.cards)], ['Rounds fought', N(p.rounds)], ['Gold earned', N(p.gold)]]],
    ['Defense', '#7fb8ff', 'shield', [['Block gained', N(p.block)], ['Healing done', N(p.heal)], ['Damage taken', N(p.taken)], ['Times fallen', N(p.falls)]]]];
  return `<div class="pf-rec${rec.length > 4 ? ' r6' : ''}">${rec.map(([t, v, s, a]) => `<div><span class="pf-ra">${a}</span><span><small>${t}</small><b>${ckEsc(v)}</b><em>${ckEsc(s)}</em></span></div>`).join('')}</div><div class="pf-grp">${G.map(([t, c, ic, R]) => `<section class="pf-pn" style="--g:${c}"><h4>${pfIc(ic)}${t}</h4>${R.map(([a, b]) => `<p><span>${a}</span><b>${b}</b></p>`).join('')}</section>`).join('')}</div>`;
}
function pfHeroes(D, self){
  const H = D.p.h || {}, v = k => H[k] || [0, 0, 0], L = skinOrder().sort((a, b) => v(b)[0] - v(a)[0] || v(b)[1] - v(a)[1]), m = Math.max(1, v(L[0])[0]);
  return `<div class="pf-hl">${L.map(k => { const s = muSpecOf(k), q = v(k); return `<div class="${q[0] ? '' : 'no'}" style="--c:${s.color || '#8a6ab8'}">${pfHead(s, 42, self)}<span><b>${muEsc(s.name)}</b><i><u style="width:${Math.round(q[0] / m * 100)}%"></u></i><small>${q[0] ? `${q[1]} ${q[1] === 1 ? 'victory' : 'victories'}, best ${rsNum(q[2])}` : 'Not played yet'}</small></span><em>${q[0] || ''}<small>${q[0] ? q[0] === 1 ? 'run' : 'runs' : ''}</small></em></div>`; }).join('')}</div>`;
}
function pfRuns(D, self){
  const L = D.p.last || []; if(!L.length) return pfEmpty('No finished runs recorded yet.');
  return `<div class="pf-rl">${L.map(r => `<div class="${r.won ? 'w' : ''}"><b>${r.won ? 'Victory' : 'Room ' + Math.min(LB_ROOMS_MAX, r.room)}</b><span class="pf-rh">${(r.sp || []).map(k => muSpecOf(k)).filter(Boolean).map(s => pfHead(s, 34, self)).join('')}</span><span class="pf-rd"><i class="dico">${diffIcon(LB_DIFFS[r.diff] ? r.diff : 'normal')}</i>${(LB_DIFFS[r.diff] || LB_DIFFS.normal).name}</span><span>${r.n > 1 ? r.n + ' heroes' : 'Solo hero'}</span><span>${lbTime((r.ms || 0) / 1000)}</span><strong>${rsNum(r.score)}</strong><small>${achDate(r.t)}</small></div>`).join('')}</div>`;
}
function pfPaint(box, D, self){
  const key = self ? 'sub' : 'osub', go = () => { const k = PROF[key], b = box.querySelector('.pf-b'); box.querySelectorAll('.cz-sub button').forEach(x => x.classList.toggle('on', x.dataset.k === k)); b.className = 'pf-b cz-pane ' + k; b.innerHTML = k === 'stat' ? pfStat(D, self) : k === 'hero' ? pfHeroes(D, self) : k === 'runs' ? pfRuns(D, self) : pfOver(D, self); b.scrollTop = 0;
    const f = b.querySelector('.pf-fig'), F = f && pfFav(D.p); if(f){ const id = D.p.fig, s = id && skinDef(F[0], id); f.innerHTML = skinSvg(F[0], s && !s.never ? id : ''); }   // eine ruhende Figur, wie in der Heldenwahl
    const c = b.querySelector('.pf-cd'); if(c){ const e = pfCard(c.dataset.k); if(e){ c.appendChild(e); try { fitCardDesc(e); } catch(x){} } } try { sbSoon(); } catch(x){} };
  box.innerHTML = `<div class="cz-sub">${PF_SUBS.map(([k, n]) => `<button type="button" class="b-no" data-k="${k}">${n}</button>`).join('')}</div><div class="pf-b"></div>`;
  box.addEventListener('click', e => { const b = e.target.closest('.cz-sub button'), a = self && e.target.closest('.pf-ac'); if(b && b.dataset.k !== PROF[key]){ PROF[key] = b.dataset.k; try { achSnd('open'); } catch(x){} go(); } if(a) pfToAch(a.dataset.ach); }); go();
}
function pfToAch(id){ const d = achDef(id); if(!d) return; try { achSnd('open'); } catch(e){} ACHW.cat = d.cat; ACHW.detail = id; ACHW.from = {name:'Back to profile', go(){ ACHW.cat = 'backs'; ACHW.cbTab = 'prof'; ACHW.detail = null; try { achSnd('open'); } catch(e){} achRender(); }}; achRender(); }
function pfPane(body){ const b = document.createElement('div'); b.className = 'pf'; body.appendChild(b); pfPaint(b, {p:pfMine(), got:pfGot(), world:pfWorld()}, true); pfSync(); }

/* ---------- Fremdes Profil: eigenes Fenster ueber Bestenliste, Lobby oder Ergebnis, ohne Cosmetics ---------- */
function pfClose(){ const w = document.getElementById('pfWin'); PROF.req++; if(w) w.remove(); return !!w; }
const pfRef = x => { const m = /^run:([A-Za-z0-9_-]{8,48}):([0-3])$/.exec(x || ''); return m ? `run=${m[1]}&i=${m[2]}` : pfId(x) ? 'id=' + x : ''; };   // Runs ohne Profilnummer (vor 0.9.43): der Server sucht den Spieler zum Eintrag
/* Spieler ohne eigenes Profil: dieselbe Ansicht aus seinen Runs der Bestenliste. Was dort nicht steht (Achievements, Karten, Gegner), zeigt pfOver/pfStat mit p.lb anders */
function pfOfRuns(name, L){
  const R = (Array.isArray(L) ? L : []).filter(r => r && typeof r === 'object').map(r => ({...r, won:!!r.won && r.room >= LB_ROOMS_MAX, sp:(Array.isArray(r.cl) ? r.cl : []).map(c => (lbSpec(c) || {}).id).filter(Boolean)})), sum = k => R.reduce((a, r) => a + (+r[k] || 0), 0), W = R.filter(r => r.won), max = (A, k) => Math.max(0, ...A.map(r => +r[k] || 0)), lk = ckClean((R.find(r => ckClean(r.look)) || {}).look);
  const p = {name, look:lk, lvl:lk ? lk[4] : 0, runs:R.length, cnt:R.length, wins:W.length, best:max(R, 'score'), room:max(R, 'room'), mult:Math.round(max(W, 'dm') * 100), fast:Math.min(...W.filter(r => r.ms > 0).map(r => r.ms), 1e12) % 1e12, h:{}, last:R.slice(0, 10), ach:[], streak:0, bstreak:0};
  for(const k of ['ms', 'fights', 'rounds', 'events', 'kN', 'kE', 'kB', 'dmg', 'heal', 'block', 'taken', 'cards', 'falls', 'gold']) p[k] = sum(k);
  for(const r of R) for(const k of r.sp){ const o = p.h[k] = p.h[k] || [0, 0, 0]; o[0]++; if(r.won) o[1]++; o[2] = Math.max(o[2], r.score || 0); }
  let c = 0; for(const r of [...R].reverse()){ c = r.won ? c + 1 : 0; p.bstreak = Math.max(p.bstreak, c); } p.streak = c; const o = pfIn(p); o.lb = {dmg:max(R, 'dmg'), kill:Math.max(0, ...R.map(r => (+r.kN || 0) + (+r.kE || 0) + (+r.kB || 0)))}; return o;
}
async function pfView(id, name){
  pfClose(); const my = PROF.req, w = document.createElement('div'); w.id = 'pfWin'; PROF.osub = 'over';
  w.innerHTML = `<div class="pf-box"><div class="pf-hd"><h1>${PF_ICO}<span>Player Profile</span></h1><button type="button" class="pf-x b-no" aria-label="Close">&times;</button></div><div class="pf"></div></div>`; (document.getElementById('stage') || document.body).appendChild(w); try { achSnd('open'); } catch(e){}
  w.addEventListener('pointerdown', e => e.stopPropagation()); w.addEventListener('click', e => { if(e.target === w || e.target.closest('.pf-x')) pfClose(); e.stopPropagation(); });
  const box = w.querySelector('.pf'), msg = (a, b, r) => { box.innerHTML = `<div class="pf-msg">${a}<span>${b}</span>${r ? '<button type="button" class="mbtn">Retry</button>' : ''}</div>`; const q = box.querySelector('.mbtn'); if(q) q.onclick = () => pfView(id, name); };
  if(id === metaLoad().pub) return pfPaint(box, {p:pfMine(), got:pfGot(), world:pfWorld()}, false);
  msg('<div class="lb-spin"></div>', `Loading the profile of ${ckEsc(name || 'this player')}…`);
  try { if(!LB_URL || lbTestLock()) throw new Error('lock'); const j = await pfFetch('/profile?' + pfRef(id)); if(my !== PROF.req) return; if(j.runs) return pfPaint(box, {p:pfOfRuns(String(j.name || name || ''), j.runs), got:[], world:null}, false); if(pfId(j.id) && j.id === metaLoad().pub) return pfPaint(box, {p:pfMine(), got:pfGot(), world:pfWorld()}, false); const p = pfIn(j.p); PROF.w = Object.assign(PROF.w || pfWorld() || {at:0, h:''}, {players:j.players | 0, n:j.n || {}}); pfPaint(box, {p, got:(Array.isArray(j.got) ? j.got : []).filter(x => typeof x === 'string'), world:PROF.w}, false); }
  catch(e){ if(my !== PROF.req) return; if(e && e.status === 404) msg('<b>No profile yet</b>', 'This player has not shared a profile.'); else msg('<b>Could not load this profile</b>', 'Check your connection and try again.', true); }
}
/* Daten anderer Spieler: nur Zahlen und bekannte Schluessel */
function pfIn(p){ p = p && typeof p === 'object' ? p : {}; const o = {look:p.look, name:cleanName(String(p.name || ''))}, n = x => Math.max(0, Math.round(+x) || 0), pair = (a, t) => Array.isArray(a) && a.length === 2 ? t ? [n(a[0]), String(a[1])] : [String(a[0]), n(a[1])] : null;
  for(const k of ['runs', 'lvl', 'since', 'cnt', 'wins', 'ms', 'room', 'fights', 'rounds', 'kN', 'kE', 'kB', 'events', 'dmg', 'heal', 'block', 'taken', 'cards', 'falls', 'gold', 'best', 'fast', 'streak', 'bstreak', 'mult', 'mdmg', 'mkill']) o[k] = n(p[k]);
  o.fig = typeof p.fig === 'string' ? p.fig : ''; o.h = {}; for(const k in p.h || {}) if(muSpecOf(k) && Array.isArray(p.h[k])) o.h[k] = [0, 1, 2].map(i => n(p.h[k][i])); const own = (T, k) => k && Object.prototype.hasOwnProperty.call(T, k); o.card = pair(p.card); if(!o.card || !own(CARDS, o.card[0])) o.card = null; o.foe = pair(p.foe); o.hit = pair(p.hit, 1); if(o.hit && !own(CARDS, o.hit[1])) o.hit[1] = '';
  o.ach = (Array.isArray(p.ach) ? p.ach : []).map(a => pair(a)).filter(Boolean); o.last = (Array.isArray(p.last) ? p.last : []).slice(0, 10).filter(r => r && typeof r === 'object').map(r => ({t:n(r.t), won:!!r.won, diff:String(r.diff), room:n(r.room), score:n(r.score), n:n(r.n), ms:n(r.ms), sp:(Array.isArray(r.sp) ? r.sp : []).filter(k => typeof k === 'string')})); return o; }
document.addEventListener('click', e => { const el = e.target && e.target.closest && e.target.closest('[data-prof]'); if(!el || e.target.closest('button') || !pfRef(el.dataset.prof)) return; e.preventDefault(); e.stopPropagation(); let nm = ''; try { nm = JSON.parse(el.dataset.ck || '[]')[0]; } catch(x){} try { ckHide(); } catch(x){} pfView(el.dataset.prof, nm); }, true);
addEventListener('keydown', e => { if(e.key === 'Escape' && pfClose()){ e.stopImmediatePropagation(); e.preventDefault(); } }, true);   // steht vor den Fenstern darunter: Esc schliesst nur das Profil

{ const st = document.createElement('style'); st.id = 'pfCss'; st.textContent = `
[data-prof]{cursor:pointer}[data-prof] .lb-nm,[data-prof] .ck-bt b{text-decoration:underline transparent;text-underline-offset:3px;transition:text-decoration-color .15s}[data-prof]:hover .lb-nm,[data-prof]:hover .ck-bt b{text-decoration-color:#e8b860}
#ckCard small.ck-cl{color:#e8b860}
#achWin.pf-on .ach-sum{display:none!important}#achWin.pf-on .ach-body{overflow:hidden;display:flex;flex-direction:column}
.pf{flex:1;min-height:0;display:flex;flex-direction:column;font-family:Nunito,Inter,sans-serif;color:#d8cde6}
.pf .cz-sub{justify-content:center;margin-bottom:9px}
.pf-b{flex:1;min-height:0;overflow-y:auto;display:flex;flex-direction:column;gap:8px;padding:1px}
.pf small{font:600 11px/1.2 Nunito,Inter,sans-serif;color:#a898c0}
.pf-ban{position:relative;flex:none;display:flex;align-items:stretch;gap:10px;height:170px;border-radius:16px;border:2px solid #4a3a62;overflow:hidden;background:radial-gradient(ellipse 46% 120% at 58% 70%,color-mix(in srgb,var(--c) 34%,transparent),transparent 72%),linear-gradient(100deg,#2a1c3e,#1a1128 45%,#120c1c);box-shadow:inset 0 0 0 1px rgba(0,0,0,.5)}
.pf-sig{position:absolute;left:58%;top:50%;width:330px;height:330px;margin:-165px 0 0 -165px;fill:none;stroke:var(--c);stroke-width:1.1;opacity:.2;animation:pfTurn 90s linear infinite}@keyframes pfTurn{to{transform:rotate(360deg)}}
.pf-me{position:relative;flex:1 1 0;min-width:0;display:flex;align-items:center;gap:12px;padding-left:12px}.pf-me>div{min-width:0;flex:1}.pf-av{flex:none;width:128px;height:128px;line-height:0}.pf-av svg{display:block;overflow:visible}
.pf-nm{display:block;font:800 24px/1.1 Cinzel,serif;color:#ffe3a4;text-shadow:0 2px 0 #0a0614;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.pf-me em{display:block;margin-top:2px;font:italic 600 14px/1.25 Georgia,serif;color:#e8b860}
.pf-lv{margin-top:10px;font:700 11.5px Nunito,Inter,sans-serif;color:#cbbfdc}.pf-lv+.pf-lv{margin-top:7px}.pf-lv i,.pf-hl i{display:block;height:7px;margin-top:3px;border-radius:5px;background:#0d0816;border:1px solid #3a2c4e;overflow:hidden}.pf-lv u,.pf-hl u{display:block;height:100%;border-radius:4px;background:linear-gradient(#a98aff,#6a3ad0)}.pf-lv.ac u{background:linear-gradient(#ffd66a,#c98a22)}
.pf-fav{position:relative;flex:none;width:262px;display:flex;align-items:center;gap:6px}.pf-fig{flex:none;width:150px;height:100%;display:flex;align-items:flex-end;justify-content:center}.pf-fig svg{display:block;height:158px!important;width:auto!important;margin-bottom:8px;overflow:visible}
.pf-fav b{display:block;margin:2px 0 3px;font:800 17px/1.15 Cinzel,serif;color:#fff3dc;text-shadow:0 1px 0 #0a0614}.pf-fav p{margin:0;font:600 12.5px/1.4 Nunito,Inter,sans-serif;color:#cbbfdc}.pf-nf{padding:0 20px;text-align:center}
.pf-sc{position:relative;flex:none;width:128px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;text-align:center}.pf-sc small b{display:block;color:#ffe3a4}.pf-cd{display:block;width:84px;height:122px;pointer-events:none}.pf-cd .card{position:relative!important;left:0!important;top:0!important;margin:0!important;transform:scale(var(--pk,.5))!important;transform-origin:0 0!important;animation:none!important}
.pf-ti{flex:none;display:grid;grid-template-columns:repeat(5,1fr);gap:8px}.pf-ti>div{display:flex;align-items:center;gap:10px;min-height:56px;padding:4px 9px;border-radius:12px;border:1.5px solid #3a2c4e;background:linear-gradient(#211830,#140e1e)}.pf-ti span{min-width:0;display:flex;flex-direction:column}.pf-ic{flex:none;display:block;width:42px;height:42px}
.pf-ti b{font:800 18px/1.15 Cinzel,serif;color:#ffe3a4;white-space:nowrap}.pf-ti b small{margin-left:1px;color:#c8a860}.pf-ti em,.pf-rec em{font:600 11px/1.2 Nunito,Inter,sans-serif;color:#9fd8a0}
.pf-two{flex:1;min-height:0;display:grid;grid-template-columns:1fr 1fr;gap:9px}.pf-pn{min-width:0;padding:7px 9px;border-radius:12px;border:1.5px solid #3a2c4e;background:rgba(18,12,28,.72)}.pf h4{margin:0 0 5px;font:700 13px Cinzel,serif;letter-spacing:.5px;color:var(--g,#d9b56c)}
.pf-ac{all:unset;box-sizing:border-box;width:100%;display:flex;align-items:center;gap:9px;padding:3px 5px;border-radius:9px}button.pf-ac{cursor:pointer}button.pf-ac:hover,button.pf-ac:focus-visible{background:#2c2040}.pf-ai{flex:none;width:36px;height:36px}.pf-ai svg{display:block;width:36px;height:36px}.pf-at{flex:1;min-width:0;display:flex;flex-direction:column}.pf-at b{font:700 13px/1.25 Nunito,Inter,sans-serif;color:#ffe3a4}.pf-at b,.pf-at small{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.pf-ac em{flex:none;font:700 11px Nunito,Inter,sans-serif;color:#cbbfdc}.pf-rare .pf-ac em{color:#c9a2ff}
.pf-no{padding:16px 8px;text-align:center;font:600 13px/1.4 Nunito,Inter,sans-serif;color:#a898c0}
.pf-rec{flex:1 0 auto;max-height:212px;grid-auto-rows:1fr;display:grid;grid-template-columns:repeat(2,1fr);gap:8px}.pf-rec>div{display:flex;align-items:center;gap:14px;min-height:78px;box-sizing:border-box;padding:4px 14px;border-radius:14px;border:2px solid #4a3a62;background:linear-gradient(100deg,#2c1f40,#150e20)}.pf-rec.r6{grid-template-columns:repeat(3,1fr)}.pf-rec.r6>div{gap:10px;padding:4px 10px}.pf-rec.r6 b{font-size:15.5px}.pf-rec.r6 .pf-ra,.pf-rec.r6 .pf-ra svg{width:60px!important;height:60px!important}.pf-rec>div>span:last-child{min-width:0;display:flex;flex-direction:column;gap:2px}.pf-rec b{font:800 17px/1.15 Cinzel,serif;color:#ffe3a4}.pf-ra{flex:none;width:68px;height:68px;display:flex;align-items:center;justify-content:center}.pf-ra svg{display:block;width:68px!important;height:68px!important;max-width:100%;overflow:visible}.pf-ra .pf-ic{width:60px!important;height:60px!important}
.pf-grp{flex:none;display:grid;grid-template-columns:repeat(4,1fr);gap:9px}.pf-grp h4{display:flex;align-items:center;gap:7px}.pf-grp h4 .pf-ic{width:22px;height:22px}.pf-grp p{display:flex;justify-content:space-between;gap:8px;margin:0;padding:8px 1px;border-top:1px solid #2a2038;font:600 12.5px Nunito,Inter,sans-serif;color:#b9adcb}.pf-grp p b{color:#f0e6fa;text-align:right}
.pf-hl{display:grid;grid-template-columns:repeat(3,1fr);gap:7px}.pf-hl>div{display:flex;align-items:center;gap:9px;padding:4px 9px 4px 5px;border-radius:12px;border:1.5px solid #3a2c4e;background:linear-gradient(100deg,color-mix(in srgb,var(--c) 18%,#1a1226),#140e1e 60%)}.pf-hl .no{opacity:.45;filter:saturate(.3)}.pf-hl>div>span:not(.mu-hd){flex:1;min-width:0}.pf-hl b{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font:700 13.5px Cinzel,serif;color:#f4e8d4}.pf-hl u{background:var(--c)}.pf-hl em{flex:none;text-align:right;font:700 13px Nunito,Inter,sans-serif;color:#ffe3a4}.pf-hl em small{display:block}
.pf .lb-ci{flex:none;display:inline-grid;place-items:center;width:30px;height:30px;border-radius:50%;background:color-mix(in srgb,var(--c) 26%,#120c1c);border:1.5px solid var(--c)}.pf .lb-ci svg{width:20px;height:20px}
.pf-rl{display:flex;flex-direction:column;gap:6px}.pf-rl>div{display:grid;grid-template-columns:92px 1fr 104px 84px 72px 78px 104px;align-items:center;gap:8px;padding:6px 12px;border-radius:11px;border:1.5px solid #3a2c4e;background:#171022;font:600 12.5px Nunito,Inter,sans-serif;color:#b9adcb}.pf-rl>div.w{border-color:#8a6a2a;background:linear-gradient(100deg,#32240f,#171022 55%)}.pf-rl b{font:700 14px Cinzel,serif;color:#cbbfdc}.pf-rl .w b{color:#ffd257}.pf-rh{display:flex;gap:5px;min-height:30px}.pf-rd{display:flex;align-items:center;gap:7px}.pf-rd .dico{width:20px;height:20px}.pf-rl strong{text-align:right;color:#ffe3a4}.pf-rl small{text-align:right}
#pfWin{position:absolute;inset:0;z-index:97;display:flex;align-items:center;justify-content:center;background:rgba(5,3,9,.82)}.pf-box{box-sizing:border-box;width:928px;height:526px;padding:14px 32px 20px;display:flex;flex-direction:column;border-radius:20px;border:3px solid #5a4680;background:radial-gradient(ellipse at 50% 0,#2c1d42,#150e20 62%);box-shadow:0 0 0 3px #0a0614,0 18px 60px rgba(0,0,0,.7)}
.pf-hd{position:relative;display:flex;justify-content:center;margin-bottom:8px}.pf-hd h1{margin:0;display:flex;align-items:center;gap:10px;font:800 25px Cinzel,serif;letter-spacing:2px;color:#f3cd78;text-shadow:0 2px 0 #0a0614}.pf-hd h1 svg{width:36px;height:36px}.pf-x{all:unset;position:absolute;right:-12px;top:0;width:32px;height:32px;border-radius:50%;text-align:center;font:400 22px/30px Inter,sans-serif;color:#cbbfdc;background:#241a34;border:1.5px solid #4a3a62;cursor:pointer}.pf-x:hover{color:#fff;border-color:#c8a860}
.pf-msg{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;font:600 14px Nunito,Inter,sans-serif;color:#a898c0}.pf-msg b{font:700 20px Cinzel,serif;color:#f0e4d0}
@media (prefers-reduced-motion:reduce){.pf-sig{animation:none}}
`; document.head.appendChild(st); }
