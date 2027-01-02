/* ===== Character Skins: Besitz, Auswahl, Anlegen, Koop (01.01.2027) =====
   Jede Subklasse gibt es im Team hoechstens einmal, deshalb vertritt der Skin die Figur seiner Subklasse unter deren Namen (HR6.FIG, HR_ART, SPEC_ART, HATK). Karten, Treffer, Tode, Portraets und Ergebnisbildschirm
   brauchen so keinen Sonderfall. Gewechselt wird nur an zwei Stellen: Menues zeigen die eigene Auswahl (skinOwn), ein Run die Skins der Spieler (skinRun, aus der Start-Aktion, Spielstand und Nachzuegler damit von selbst).
   Reine Anzeige, keine Spielwirkung. Skins anderer Spieler in der Team-Vorschau: skinSvg. Auswahl: metaLoad().skins = {spec:id}, Schalter: metaLoad().keys = [name]. */
const SKX = {face0:{}, cur:{}, alt:{}, satz:{}, eyes:{}};
const skinReal = spec => SKIN_LIST.filter(s => s.key.replace(/_s\d+$/, '') === spec);
const SKIN_PH = [{id:'ph1', name:'Placeholder', text:'The usual look for now. A new skin takes this place.', ph:1}, {id:'ph2', name:'Coming later', text:'A new skin is on its way.', ph:1, never:1}];
/* alle Skins einer Subklasse, der Standard zuerst */
function skinsOf(spec){
  const sp = typeof muSpecOf === 'function' && muSpecOf(spec), L = [{id:'', name:(sp && sp.name) || spec, text:'The look this hero started with.', std:1}], R = skinReal(spec);
  if(!R.length) return L.concat(SKIN_PH);
  for(const e of R){ const d = ((window.HERO_SKINS || {})[spec] || []).find(x => x.key === e.key); if(!d || !((e.key + skinForm0(spec)) in HR6.FIG)) continue; L.push({id:e.key.slice(spec.length + 1), key:e.key, name:e.name || d.name, text:e.text || d.text || '', kind:d.kind, unlock:e.unlock, eyes:e.eyes}); }
  return L;
}
const skinForm0 = spec => spec === 'acolyte' ? '_0' : spec === 'druid' ? '_b' : '';
const skinDef = (spec, id) => skinsOf(spec).find(s => s.id === (id || '')) || null;
/* ---------- Besitz ---------- */
const SKIN_KEY_ALL = 'dlc_all';   // oeffnet jeden Skin mit Schalter, auch kuenftige (Code fuer alle DLC-Skins); Skins aus Erfolgen nicht
function skinKeys(){ const o = new Set(); try { for(const k of metaLoad().keys || []) o.add(k); } catch(e){}
  try { for(const k in SKIN_PACKS) if(SKIN_PACKS[k].steam && (window.ABYSS_DLC || []).includes(SKIN_PACKS[k].steam)) o.add(k); } catch(e){} return o; }   // ABYSS_DLC: Liste der DLC-Nummern von der Huelle
function skinOwned(s){ if(!s || s.never) return false; const u = s.unlock; if(!u) return true;
  if(u.ach && achGot(u.ach)) return true; if(!u.key) return false; const K = skinKeys(); return K.has(u.key) || K.has(SKIN_KEY_ALL); }
function skinHint(s){ if(s.never) return 'Not available yet'; const u = s.unlock || {}; if(u.hint) return u.hint; const L = [];
  if(u.ach){ const d = achDef(u.ach); if(d) L.push(d.clsHid ? 'Achievement: ' + d.name : d.desc.replace(/\.$/, '')); } if(u.key) L.push('Part of ' + ((SKIN_PACKS[u.key] || {}).name || 'a skin pack')); return L.join(', or: ') || 'Locked'; }
function skinKeyAdd(k){ if(!/^[a-z0-9_]{2,24}$/.test(k || '')) return false; const d = metaLoad(); d.keys = Array.isArray(d.keys) ? d.keys : []; if(!d.keys.includes(k)){ d.keys.push(k); metaFlush(); } return true; }
/* ---------- Austausch ---------- */
/* 02.01.2027 (Nutzer): fuenf Soulforger-Skins 1 zu 1 getauscht. Wer einen alten traegt oder seinen Schalter hat, bekommt einmalig den neuen auf demselben Platz (s10 ist alt ein DLC-Skin, neu der Erfolgs-Skin). */
const SKIN_SWAP1 = {soulforger_s8:'soulforger_s12', soulforger_s3:'soulforger_s10', soulforger_s2:'soulforger_s11', soulforger_s9:'soulforger_s14', soulforger_s10:'soulforger_s15'};
(function skinTausch(){ try { const d = metaLoad(); if(d.skSwap >= 1) return; d.skSwap = 1;
  if(Array.isArray(d.keys)) d.keys = [...new Set(d.keys.map(k => SKIN_SWAP1[k] || k))];
  const n = d.skins && SKIN_SWAP1['soulforger_' + d.skins.soulforger]; if(n) d.skins.soulforger = n.slice(11); metaSave(); } catch(e){} })();
/* ---------- eigene Auswahl ---------- */
function skinSel(spec){ try { const id = (metaLoad().skins || {})[spec] || '', s = id && skinDef(spec, id); return s && skinOwned(s) ? id : ''; } catch(e){ return ''; } }
function skinSet(spec, id){ const s = skinDef(spec, id); if(!s || !skinOwned(s)) return false; const d = metaLoad(); d.skins = d.skins && typeof d.skins === 'object' ? d.skins : {};
  if(id) d.skins[spec] = id; else delete d.skins[spec]; metaSave(); skinOwn(); skinSend(); skinRedraw(spec); return true; }
function skinMine(){ const o = {}; try { for(const sp in metaLoad().skins || {}){ const id = skinSel(sp); if(id) o[sp] = id; } } catch(e){} return o; }
/* ---------- Anlegen ---------- */
const skinForms = spec => Object.keys(HR6.FIG).filter(k => (k === spec || k.startsWith(spec + '_')) && !/_s\d/.test(k));
const skinTag = hr => { const c = SKX.cur, q = c[hr] || c[String(hr).replace(/_.*$/, '')]; return q ? '~' + q : ''; };   // fuer Zwischenspeicher, die sich eine Figur nur nach Namen merken
function skinArt(k, html){ HR_ART[k] = html; SPEC_ART[k] = html; SPEC_ART_BASE[k] = html; }
function skinWear(spec, id){
  if(typeof HATK !== 'object') return false;   // Ladezeit: erst nach allen Modulen (skins_ui.js, load)
  const s = id ? skinDef(spec, id) : null, key = s && s.key || '', now = SKX.cur[spec] || ''; if(now === (key ? id : '')) return false;
  const S = HATK.SPEC[spec], FIG = HR6.FIG, forms = skinForms(spec), sk = key && (FIG[key] || FIG[key + skinForm0(spec)]);
  if(S){ const o = SKX.satz[spec] = SKX.satz[spec] || S; HATK.SPEC[spec] = sk && sk.atk ? sk.atk(o) : o;                                       // Skin mit eigener Waffe bringt seinen Angriffssatz mit
    const z = (sk && sk.zusatz) || {}; for(const g of HATK.SPEC[spec].gear || []){ if(g.alt == null) g.alt = g[1]; g[1] = (z[g[0]] || []).reduce((t, [a, b]) => t.split(a).join(b), g.alt); } }   // Teile, die der Angriff selbst zeichnet
  for(const k of forms){ const A = SKX.alt[k] = SKX.alt[k] || FIG[k], n = key && (FIG[key + k.slice(spec.length)] || (k === spec ? sk : null));
    if(!n){ skinArt(k, HR6.reg(A)); continue; }
    const g = {...n, key:k, clips:{...A.clips, ...n.clips}}; for(const q of ['_hd', '_fc', '_bk', '_hq', 'html', '_hs']) delete g[q];
    const T = HATK.SPEC[spec]; if(T && T.solve){ g._hs = g.solve; g.solve = c => { const t = g._hs(c); T.solve(t, c); return t; }; }   // Angriffshaltung wie in HATK.reg, genau einmal
    skinArt(k, HR6.reg(g)); }
  if(spec === 'acolyte' || spec === 'druid') skinArt(spec, HR_ART[spec + skinForm0(spec)]);
  for(const c in SPECS) if((SPECS[c] || [])[0] && SPECS[c][0].id === spec) SVG[c] = SPEC_ART[spec]; if(spec === 'acolyte') SVG.eldritch = SPEC_ART.acolyte;
  if(window.HRH && HRH.EYES[spec]){ const e = SKX.eyes[spec] = SKX.eyes[spec] || HRH.EYES[spec]; HRH.EYES[spec] = s && s.eyes || e; if(!(spec in SKX.face0)) SKX.face0[spec] = HRH.FACE[spec] || null; HRH.FACE[spec] = s && s.face || SKX.face0[spec]; }
  if(key) SKX.cur[spec] = id; else delete SKX.cur[spec]; return true;
}
function skinApply(map){ let n = 0; for(const c in SPECS) for(const sp of SPECS[c] || []) try { if(skinWear(sp.id, map[sp.id] || '')) n++; } catch(e){ console.warn('skin', sp.id, e); } return n; }
const skinOwn = () => skinApply(skinMine());
/* Bild einer Subklasse mit beliebigem Skin (Team-Vorschau anderer Spieler, Menue), ohne ihn anzulegen */
function skinSvg(spec, id, form){
  const s = id ? skinDef(spec, id) : null, want = s && s.key ? id : '', f0 = form == null ? skinForm0(spec) : form; if(want === (SKX.cur[spec] || '')) return svgUid(form == null ? SPEC_ART[spec] : HR_ART[spec + f0] || SPEC_ART[spec]);
  if(want) return svgUid(HR_ART[s.key + f0] || HR_ART[s.key]); const k = spec + '_s0' + f0;                                                     // Original, waehrend ein Skin angelegt ist: einmal unter eigenem Namen anmelden
  if(!HR6.FIG[k]){ const g = {...SKX.alt[spec + f0], key:k}; for(const q of ['_hd', '_fc', '_bk', '_hq', 'html']) delete g[q]; HR_ART[k] = HR6.reg(g); } return svgUid(HR_ART[k]);
}
/* ---------- Koop: Gast meldet seine Auswahl, Host verteilt sie in den Lobby-Daten, beim Start reist je Held der Skin seines Spielers mit ---------- */
const skinClean = m => { const o = {}; if(m && typeof m === 'object') for(const c in SPECS) for(const sp of SPECS[c] || []){ const id = m[sp.id]; if(typeof id === 'string' && id && skinDef(sp.id, id) && !skinDef(sp.id, id).never) o[sp.id] = id; } return o; };
const skinSlot = (slot, spec) => { const me = typeof cbuMe === 'function' ? cbuMe() : 'host'; return !slot || slot === me || !(NET && NET.g) ? skinSel(spec) : ((NET.skins || {})[slot] || {})[spec] || ''; };
function skinStartData(party, specs, ownerOf){ const o = {}; for(const id of party){ const w = ownerOf(id), k = w === 'host' ? skinSel(specs[id]) : ((NET.skinsIn || {})[w] || {})[specs[id]]; if(k) o[id] = k; } return o; }
{ const _sr = startRun; startRun = function(a){ const o = {}, m = skinMine();
    try { for(const id of a.party || []){ const sp = (a.specs || {})[id], k = (a.skins || {})[id] || ''; if(sp){ if(k && skinDef(sp, k)){ o[id] = k; m[sp] = k; } else delete m[sp]; } } skinApply(m); } catch(e){ console.warn('skin start', e); }
    const r = _sr.apply(this, arguments); S.skins = o; return r; }; }
{ const _ld = lobbyData; lobbyData = function(){ const r = _ld.apply(this, arguments); try { r.skins = Object.assign({}, NET.skinsIn, {host:skinMine()}); } catch(e){} return r; }; }
let skinNetG = null, skinSentAt = 0;
const skinEmit = () => NET.g.emit('skins', {me:NET.me, sk:skinMine()}).catch(() => {});
function skinSend(){ try { if(!(NET && NET.g && (NET.room || NET.code))) return; if(cbuMe() === 'host') sendLobby(); else skinEmit(); } catch(e){} }
{ const _li = listen; listen = function(){ const r = _li.apply(this, arguments); try { if(NET.g && NET.g !== skinNetG){ skinNetG = NET.g; NET.skinsIn = {}; NET.skins = {};
    NET.g.on('skins', msg => { if(msg.sameTab || !msg.data) return; const g = Object.values(NET.guests || {}).find(x => x.me && x.me === msg.data.me); if(!g || !g.slot) return; const m = skinClean(msg.data.sk);   // Host
      if(JSON.stringify(NET.skinsIn[g.slot]) === JSON.stringify(m)) return; NET.skinsIn[g.slot] = m; NET.skins = Object.assign({}, NET.skins, {[g.slot]:m}); try { sendLobby(); skinFoot(); } catch(e){} });
    NET.g.on('lobby', msg => { if(msg.sameTab || !msg.data || !msg.data.skins) return; const o = {}; for(const k in msg.data.skins) o[k] = skinClean(msg.data.skins[k]); const neu = JSON.stringify(o) !== JSON.stringify(NET.skins); NET.skins = o; if(neu) skinFoot();   // Gast
      const sl = msg.data.tokens && msg.data.tokens[NET.me], now = performance.now(); if(sl && JSON.stringify(o[sl] || {}) !== JSON.stringify(skinMine()) && now - skinSentAt > 2000){ skinSentAt = now; skinEmit(); } });
  } } catch(e){ console.warn('skin net', e); } return r; }; }
/* ---------- Heldenwahl und Hauptmenue nachziehen ---------- */
function skinFoot(){ try { const el = document.getElementById('heroSelect'); if(el && el.classList.contains('show') && el._k){ el._k.foot = null; drawHeroSelect(); } } catch(e){} }
function skinRedraw(spec){ skinMinis(); try { const el = document.getElementById('heroSelect'); if(el && el.classList.contains('show') && el._k){ el._k.dhead = el._k.foot = null; drawHeroSelect(); } } catch(e){}
  try { const t = document.getElementById('titleScreen'); if(t && t.classList.contains('show') && (MM2L.fixHeroes || []).includes(spec)) tiHeroes(); } catch(e){} }
function skinMinis(){ const el = document.getElementById('heroSelect'); if(!el) return; el.querySelectorAll('.hs-mini[data-spec]').forEach(m => { const sp = m.dataset.spec, k = SKX.cur[sp] || ''; if((m._skin || '') === k) return; m._skin = k; const a = m.querySelector('.hs-art'); if(a) a.innerHTML = specSvg(m.dataset.view.split(':')[0], sp); }); }
{ const _s = showHeroSelect; showHeroSelect = function(){ try { if(!S.runActive) skinOwn(); skinMinis(); } catch(e){} return _s.apply(this, arguments); }; }
{ const _s = showTitle; showTitle = function(){ try { skinOwn(); } catch(e){ console.warn('skin title', e); } return _s.apply(this, arguments); }; }
