/* ===== Character Skins: Menue im Cosmetics-Fenster (Unterreiter) und Knopf in der Heldenwahl (01.01.2027) =====
   Uebersicht: jede Subklasse einmal, nach Klasse geordnet; Klick oeffnet ihre Skins. Nur das Raster scrollt, Kopf und Vorschau stehen fest. Figuren im Raster stehen still, nur die grosse Vorschau bewegt sich.
   CZ.skSpec = geoeffnete Subklasse ('' = Uebersicht), CZ.skTo = Skin in der Vorschau */
const SKIN_CODES = true;    // Feld fuer Geschenk-Codes; der Server kennt /redeem seit 02.01.2027 (cloudflare/README.md)
const SKX_ICO = pfIc('cosm').replace('class="pf-ic"', 'class="skx-ico" width="18" height="18"');   // Maske, pf_icons.js
const skinStill = (spec, id) => { try { return HR6.pose(skinSvg(spec, id)); } catch(e){ return ''; } };
/* Vorschau in Bewegung (Skin-Menue, Belohnungskasten): Skins mit mehreren Formen oder Stufen wechseln alle 10 Sekunden eine weiter, mit der Verwandlung aus dem Spiel, nach der letzten wieder die erste.
   SKIN_FORMS = Endungen der Figurenschluessel, SKIN_STAGES = Stufen an derselben Figur (Werte wie im Kampf, hero_rev/hook.js). Die Uhr endet, sobald die Vorschau verschwindet. */
const SKIN_FORMS = {celestial:['', '_wrath'], barbarian:['', '_1', '_2', '_3'], acolyte:['_0', '_1', '_2', '_3', '_4'], druid:['_b', '_b_wolf', '_b_bear', '_b_deer', '_b_raven', '_b_spider']};
const SKIN_STAGES = {templar:[[0, 5, 15, 30, 60], (s, v) => HR6.templarThorns(s, HR6.templarThornStage(v))], gladiator:[[0, 10, 25, 50, 100], (s, v) => HR6.gladiatorWrath(s, HR6.gladiatorWrathStage(v))], thief:[[0, 90, 250, 500], (s, v) => HR6.thiefCoins(s, Math.min(10, Math.floor(v / 50)))]};
const SKIN_CYCLE = 10000;
function skinShow(el, spec, id){
  const F = SKIN_FORMS[spec], G = SKIN_STAGES[spec], n = F ? F.length : G ? G[0].length : 1, put = k => { el.insertAdjacentHTML('afterbegin', skinSvg(spec, id, F ? F[k] : undefined)); return el.firstElementChild; }; let i = 0;
  el.classList.add('sk-show'); el.replaceChildren(); const first = put(0); if(G) try { G[1](first, G[0][0]); } catch(e){} if(n < 2) return;
  const next = () => { if(!el.isConnected) return; if(!document.hidden) try { const j = (i + 1) % n, alt = el.firstElementChild; el.dataset.form = j;
      if(G) G[1](alt, G[0][j]);
      else { while(el.children.length > 1) el.lastElementChild.remove(); HR6.stop(alt); const neu = put(j), /* das alte Bild liegt wie im Kampf ueber dem neuen */ ms = (spec === 'celestial' ? HR6.celestialSwap(alt, neu, j > 0) : HR6.swap(alt, neu, spec === 'druid' || j > i)) || 0; setTimeout(() => alt.remove(), ms); }
      i = j; } catch(e){ console.warn('skin form', e); } setTimeout(next, SKIN_CYCLE); };
  setTimeout(next, SKIN_CYCLE);
}
const skinGroups = () => [...new Set(HS_ROWS.concat(CLASS_ORDER))].filter(c => HEROES[c] && SPECS[c]).map(c => ({cls:c, name:HEROES[c].name, specs:SPECS[c].filter(s => !s.locked)})).sort((a, b) => a.name.localeCompare(b.name));
const skinOrder = () => skinGroups().flatMap(g => g.specs.map(s => s.id));
const skinCnt = spec => { const L = skinsOf(spec); return [L.filter(skinOwned).length, L.length]; };
const skinCounts = () => skinOrder().reduce((a, sp) => { const c = skinCnt(sp); a[0] += c[0] - 1; a[1] += c[1] - 1; return a; }, [0, 0]);   // ohne den Standard, wie bei den anderen Reitern
function skinOpen(spec){ CZ.sub = 'skin'; CZ.skSpec = spec || ''; CZ.skTo = null; cosmOpen(); const w = document.getElementById('achWin'); if(!w) return;   // aus der Heldenwahl: reines Skin-Fenster ohne Erfolge und andere Kosmetik
  w.classList.add('skx-solo'); cbuBtn(); }
/* Skin aus einem Erfolg (je Klasse zwei): Medaille an der Kachel fuehrt zum Erfolg, beim gesperrten Skin die ganze Kachel; zurueck geht es an dieselbe Stelle des Skin-Menues (02.01. Nutzer) */
const skinAch = s => s && s.unlock && s.unlock.ach && achDef(s.unlock.ach) || null;
function skinToAch(d){
  const w = document.getElementById('achWin'), t = w && w.querySelector('.ach-top h1 span'), name = t && t.textContent, g = w && w.querySelector('.cz-grid'), top = g ? g.scrollTop : 0; if(!w) return; try { achSnd('open'); } catch(e){}
  ACHW.cat = d.cat; ACHW.detail = d.id; if(t) t.textContent = 'Achievements';
  ACHW.from = {name:'Back to skins', go(){ if(t) t.textContent = name; ACHW.cat = 'backs'; ACHW.cbTab = 'cosm'; try { achSnd('open'); } catch(e){} achRender(); const n = document.querySelector('#achWin .cz-grid'); if(n) n.scrollTop = top; }};
  achRender(); w.querySelector('.ach-body').scrollTop = 0;
}
function skinPrev(box, spec, id){
  const s = skinDef(spec, id) || skinDef(spec, ''), sp = muSpecOf(spec), own = skinOwned(s), eq = skinSel(spec) === s.id, k = spec + '|' + s.id + '|' + own, st = eq ? 'Equipped' : own ? 'Click to equip' : muEsc(skinHint(s)) + (skinAch(s) ? '<br>Click to view' : ''), cl = eq ? 'on' : own ? '' : 'no';
  if(box._k === k){ const m = box.querySelector('small'); if(m.className !== cl){ m.className = cl; m.innerHTML = st; } return; } box._k = k;   // gleiche Figur: nur die Zeile darunter, sonst faengt sie beim Anlegen von vorn an
  box.style.setProperty('--sc', sp.color || '#8a6ab8');
  box.innerHTML = `<div class="skx-stage${own ? '' : ' lock'}"><span></span><i></i></div><b>${muEsc(s.name)}</b><span class="cz-pn">${muEsc(s.std ? 'Default look' : sp.name)}</span><p>${muEsc(s.text)}</p><small class="${cl}">${st}</small>`;
  skinShow(box.querySelector('.skx-stage>span'), spec, s.id);
}
/* Reihenfolge bei einem Helden (02.01. Nutzer): erste Reihe Standard, leichter Erfolgs-Skin, schwerer (versteckter Erfolg), ab der zweiten Reihe die DLC-Skins; drei je Reihe */
const skinRank = s => { if(s.std) return 0; const a = skinAch(s); return !a ? 3 : a.clsHid ? 2 : 1; };
const skinSorted = spec => skinsOf(spec).map((s, i) => [s, i]).sort((a, b) => skinRank(a[0]) - skinRank(b[0]) || a[1] - b[1]).map(x => x[0]);
/* Inhalt des Unterreiters; kopf = Leiste der Unterreiter aus cosm.js */
function skinPane(body, kopf){
  const pane = document.createElement('div'), spec = CZ.skSpec && skinOrder().includes(CZ.skSpec) ? CZ.skSpec : ''; pane.className = 'cz-pane cz-wrap skx' + (spec ? ' det' : '');
  pane.innerHTML = `<div class="cz-prev"></div><div class="cz-main">${kopf}<div class="skx-hd"></div><div class="cz-grid"></div></div>`;
  const hd = pane.querySelector('.skx-hd'), grid = pane.querySelector('.cz-grid'), prev = pane.querySelector('.cz-prev'), snd = () => { try { achSnd('open'); } catch(e){} };
  const go = sp => { CZ.skSpec = sp; CZ.skTo = null; snd(); cbuRenderBodyKeep(true); const g = document.querySelector('#achWin .cz-grid'); if(g) g.scrollTop = sp ? 0 : CZ.skTop || 0; };
  if(!spec){
    const show = CZ.skLast || skinOrder().find(s => skinSel(s)) || skinOrder()[0]; skinPrev(prev, show, skinSel(show)); hd.innerHTML = '<span>Choose a hero to see its skins.</span>';
    for(const g of skinGroups()){ const d = document.createElement('section'); d.className = 'skx-cls'; d.innerHTML = `<h4>${muEsc(g.name)}</h4><div></div>`;
      for(const sp of g.specs){ const c = skinCnt(sp.id), id = skinSel(sp.id), b = document.createElement('button'); b.type = 'button'; b.className = 'cz-it b-no skx-h' + (id ? ' own' : ''); b.dataset.id = sp.id; b.style.setProperty('--sc', sp.color);
        b.innerHTML = `<div class="cz-iv">${skinStill(sp.id, id)}</div><b>${muEsc(sp.name)}</b><small>${id ? muEsc(skinDef(sp.id, id).name) : `${c[0]} of ${c[1]} skins`}</small>`;
        b.addEventListener('mouseenter', () => { CZ.skLast = sp.id; skinPrev(prev, sp.id, id); }); b.addEventListener('click', () => { CZ.skLast = sp.id; CZ.skTop = grid.scrollTop; go(sp.id); }); d.lastChild.appendChild(b); }
      grid.appendChild(d); }
  } else {
    const O = skinOrder(), i = O.indexOf(spec), sp = muSpecOf(spec), at = k => O[(i + k + O.length) % O.length], sel = skinSel(spec), c = skinCnt(spec); skinPrev(prev, spec, sel);
    hd.innerHTML = `<button type="button" class="b-no skx-bk">‹ All heroes</button><h3 style="color:${sp.color}">${muEsc(sp.name)}</h3><span>${c[0]} of ${c[1]} skins</span><button type="button" class="b-no skx-nv" data-k="-1" aria-label="Previous hero">‹</button><button type="button" class="b-no skx-nv" data-k="1" aria-label="Next hero">›</button>`;
    hd.querySelector('.skx-bk').onclick = () => go(''); hd.querySelectorAll('.skx-nv').forEach(b => { b.onclick = () => { CZ.skLast = at(+b.dataset.k); go(at(+b.dataset.k)); }; });
    const mark = () => { const on = skinSel(spec); for(const t of grid.children){ const q = t.dataset.id === on, d = skinDef(spec, t.dataset.id); if(t.classList.contains('eq') === q) continue; t.classList.toggle('eq', q); t.querySelector(':scope>small').textContent = q ? 'Equipped' : d.std ? 'Default' : 'Owned'; } };   // Anlegen: nur die Markierung wechselt, kein Neuaufbau (02.01. Nutzer: Menue sprang)
    for(const s of skinSorted(spec)){ const own = skinOwned(s), eq = s.id === sel, ach = skinAch(s), b = document.createElement('button'); b.type = 'button'; b.className = 'cz-it b-no skx-s' + (own ? '' : ' lock') + (eq ? ' eq' : ''); b.dataset.id = s.id;
      b.innerHTML = `<div class="cz-iv">${skinStill(spec, s.id)}</div><b>${muEsc(s.name)}</b><small>${eq ? 'Equipped' : own ? (s.std ? 'Default' : 'Owned') : muEsc(skinHint(s))}</small>`;
      if(ach){ const m = document.createElement('span'); m.className = 'skx-ach'; m.setAttribute('role', 'button'); m.setAttribute('aria-label', 'Show achievement ' + ach.name); m.dataset.tip = 'Show achievement'; m.innerHTML = ACH_MEDAL(17); m.addEventListener('click', e => { e.stopPropagation(); skinToAch(ach); }); b.appendChild(m); }
      b.addEventListener('mouseenter', () => skinPrev(prev, spec, s.id)); b.addEventListener('mouseleave', () => skinPrev(prev, spec, skinSel(spec)));
      b.addEventListener('click', () => { if(!own && ach) return skinToAch(ach); if(!own){ b.animate([{transform:'translateX(0)'}, {transform:'translateX(-3px)'}, {transform:'translateX(3px)'}, {transform:'none'}], {duration:220}); return; } if(s.id !== skinSel(spec) && skinSet(spec, s.id)){ snd(); mark(); skinPrev(prev, spec, s.id); try { cbuBtn(); } catch(e){} } });
      grid.appendChild(b); }
  }
  body.appendChild(pane);
  if(spec){ const n = hd.querySelector('h3'); for(let f = 17; f > 11 && n.scrollWidth > n.clientWidth; f--) n.style.fontSize = f + 'px'; }   // lange Heldennamen ganz zeigen
}
/* ---------- Code einloesen ---------- */
function skinCodeRow(){
  const op = document.getElementById('mOpts'), at = op && (document.getElementById('optTips') || document.getElementById('optReopen')), rw = document.createElement('div'); if(!SKIN_CODES || !at || document.getElementById('optCode')) return; rw.className = 'orow'; rw.id = 'optCode'; rw.innerHTML = `<span><i class="tpl-oi">${pfIc('gift')}</i>Gift code</span>`; at.closest('.orow').after(rw);
  const f = document.createElement('form'); f.className = 'skx-cd'; f.innerHTML = '<input type="text" maxlength="32" placeholder="Enter code" aria-label="Gift code" autocomplete="off" spellcheck="false"><button type="submit" class="b-no">Redeem</button>'; rw.appendChild(f);
  const inp = f.querySelector('input'), bt = f.querySelector('button'); inp.addEventListener('keydown', e => { if(e.key !== 'Escape') e.stopPropagation(); });
  f.addEventListener('submit', async e => { e.preventDefault(); const code = inp.value.toUpperCase().replace(/[^A-Z0-9]/g, ''); if(bt.disabled) return; if(code.length < 4 || code.length > 20) return toast('This code is not complete.'); bt.disabled = true; const r = await skinRedeem(code); bt.disabled = false;
    if(r.ok){ inp.value = ''; inp.blur(); skinGift(r); } else toast({used:'This code was already used.', code:'This code is not valid.', rate:'Too many tries. Please wait a while.'}[r.error] || 'No connection to the server. Please try again later.'); });
}
{ const _mp = menuPage; menuPage = function(id){ if(id === '#mOpts') try { skinCodeRow(); } catch(e){ console.warn('gift row', e); } return _mp.apply(this, arguments); }; }   // 02.01. Nutzer: Gift Codes stehen in den Optionen
addEventListener('keydown', e => { if(e.key === 'Escape' && skinGiftClose()){ e.stopImmediatePropagation(); e.preventDefault(); } }, true);   // steht vor Menue- und Fenstertasten
/* Fenster nach dem Einloesen: alle Skins, die der Code oeffnet, neue zuerst (02.01. Nutzer). Bis zu drei Figuren bewegen sich, sonst Standbilder, gezeichnet erst beim Hinscrollen. Liegt ueber dem Optionsmenue */
function skinGiftClose(){ const g = document.getElementById('skGift'); if(!g) return false; g.remove(); return true; }
function skinGift(r){
  skinGiftClose(); const w = document.getElementById('menu'), L = r.fresh.length ? r.fresh : r.all, n = L.length, few = n <= 3, pack = r.packs.join(', '), g = document.createElement('div'); if(!w || !n) return; g.id = 'skGift'; g.className = few ? 'few' : '';
  const head = !r.fresh.length ? 'Already yours' : n === 1 ? 'New skin unlocked' : n + ' new skins unlocked', had = r.fresh.length && r.all.length - n;
  g.innerHTML = `<div class="skg-box" role="dialog" aria-modal="true" aria-label="${head}"><h2>${head}</h2>${pack ? `<p>${muEsc(pack)}</p>` : ''}<div class="skg-l"></div>${had ? `<p>You already owned ${had} more ${had === 1 ? 'skin' : 'skins'} from this code.</p>` : ''}<button type="button" class="b-no">Continue</button></div>`;
  const box = g.querySelector('.skg-l'), io = few ? null : new IntersectionObserver(E => { for(const e of E) if(e.isIntersecting){ io.unobserve(e.target); e.target.querySelector('.skg-f').innerHTML = skinStill(...e.target.skg); } }, {root:box, rootMargin:'160px'});
  L.forEach(([spec, s], i) => { const sp = muSpecOf(spec), d = document.createElement('div'); d.className = 'skg-it'; d.style.setProperty('--sc', sp.color); d.style.setProperty('--i', Math.min(i, 12)); d.skg = [spec, s.id]; d.innerHTML = `<div class="skg-f"></div><b>${muEsc(s.name)}</b><small>${muEsc(sp.name)}</small>`; box.appendChild(d); });
  w.appendChild(g); g.addEventListener('click', e => { e.stopPropagation(); if(e.target === g) skinGiftClose(); }); const bt = g.querySelector('button'); bt.onclick = skinGiftClose; bt.focus({preventScroll:true});
  for(const d of box.children) few ? skinShow(d.firstChild, ...d.skg) : io.observe(d); try { sbSoon(); } catch(e){} try { achSnd(r.fresh.length ? 'unlock' : 'open'); } catch(e){}
}
async function skinRedeem(code){
  try { const r = await fetch(LB_URL + '/redeem', {method:'POST', headers:{'Content-Type':'text/plain'}, body:JSON.stringify({code, pid:metaPid()})}), j = await r.json(); if(!j.ok) return {ok:false, error:j.error};
    const all = skinOrder().flatMap(sp => skinsOf(sp).filter(s => s.unlock && s.unlock.key).map(s => [sp, s])), had = new Set(all.filter(x => skinOwned(x[1]))), K = (j.keys || []).filter(skinKeyAdd), mine = all.filter(x => skinOwned(x[1]) && (K.includes(x[1].unlock.key) || K.includes(SKIN_KEY_ALL)));
    return {ok:K.length > 0, all:mine, fresh:mine.filter(x => !had.has(x)), packs:K.filter(k => SKIN_PACKS[k]).map(k => SKIN_PACKS[k].name), error:'code'}; } catch(e){ return {ok:false, error:'net'}; }
}
/* ---------- Heldenwahl: Knopf "Skins" neben "Talents" ---------- */
function skinHsBtn(){
  try { const act = document.querySelector('#heroSelect .hs-dhead .hs-act'); if(!act || !HSEL.view) return; const spec = HSEL.view[1]; let row = act.querySelector('.skx-row'), b = act.querySelector('.skx-btn');
    if(!b){ row = document.createElement('div'); row.className = 'skx-row'; b = document.createElement('button'); b.type = 'button'; b.className = 'mu-hsbtn skx-btn b-no'; b.innerHTML = `${SKX_ICO}<span>Skins</span><b></b>`; b.addEventListener('click', e => { e.stopPropagation(); skinOpen(b.dataset.sp); });
      const t = act.querySelector('.mu-hsbtn'); act.appendChild(row); row.appendChild(b); if(t) row.appendChild(t); }
    const c = skinCnt(spec), s = skinDef(spec, skinSel(spec)); b.dataset.sp = spec; b.querySelector('b').textContent = c[0] + '/' + c[1]; b.dataset.tip = 'Skins of this hero. Equipped: ' + (s && !s.std ? s.name : 'default look'); } catch(e){}
}
{ const _d = drawHeroSelect; drawHeroSelect = function(){ const r = _d.apply(this, arguments); skinHsBtn(); return r; }; }
{ const st = document.createElement('style'); st.textContent = `
.skx-row{display:flex;gap:6px;justify-content:flex-end}#heroSelect .hs-act:has(.skx-row){max-width:none}
.skx .cz-prev{width:230px;align-self:stretch!important;min-height:0;overflow:hidden;gap:5px}
.skx-stage{position:relative;width:200px;height:206px;display:flex;align-items:flex-end;justify-content:center;flex:0 1 auto;min-height:120px}
.sk-show{position:relative;z-index:1;display:grid;justify-items:center;align-items:end}.sk-show>svg{grid-area:1/1;display:block;width:auto!important}
.skx-stage>.sk-show>svg{height:160px!important}
.skx-stage>i{position:absolute;left:12%;right:12%;bottom:4px;height:16px;border-radius:50%;background:rgba(0,0,0,.45)}
.skx-stage.lock>.sk-show{filter:grayscale(.85) brightness(.5)}
.skx .cz-prev b{font-size:16px;white-space:normal;text-align:center}
.skx .cz-prev p{margin:2px 0 0;font:500 12px/1.4 Inter,sans-serif;color:#b8abc9;text-align:center;text-wrap:balance}
.skx .cz-prev small{margin-top:auto;padding-top:6px;font:700 11.5px Inter,sans-serif}.skx .cz-prev small.on{color:#9fd8a0}.skx .cz-prev small.no{color:#d0a878}
.skx-hd{display:flex;align-items:center;gap:9px;min-height:30px;margin:0 4px 8px 2px;flex:none}
.skx-hd span{font:600 12px Inter,sans-serif;color:#a898c0;margin-right:auto}.skx-hd h3{margin:0;font:700 18px Cinzel,serif;letter-spacing:.4px}
.skx-hd .skx-bk,.skx-hd .skx-nv{all:unset;box-sizing:border-box;cursor:pointer;border:1.5px solid #4a3a62;border-radius:9px;background:#1c1428;color:#d8cbe8;font:700 12px Inter,sans-serif;padding:5px 11px;transition:border-color .15s,color .15s}
.skx-hd .skx-nv{width:30px;padding:3px 0 5px;text-align:center;font-size:16px;line-height:1}
.skx-hd .skx-bk:hover,.skx-hd .skx-nv:hover{border-color:#a07ad0;color:#fff}.skx-hd :focus-visible{outline:2px solid #e2b23a;outline-offset:1px}
#mOpts .skx-cd{display:flex;align-items:stretch;gap:6px;flex:none;margin:0}#mOpts .skx-cd input{box-sizing:border-box;width:168px;height:26px;padding:0 10px;border-radius:9px;border:2px solid #3a2c4e;background:#100b18;color:#f0e4d0;font:600 13px Nunito,Inter,sans-serif;text-transform:uppercase}#mOpts .skx-cd input::placeholder{text-transform:none;color:#8d80a2}#mOpts .skx-cd input:focus{outline:none;border-color:#c89a3a}html body #menu #mOpts .orow .mbtn.tipReset,#mOpts .skx-cd button{all:unset;box-sizing:border-box;cursor:pointer;height:26px;padding:0 13px;border-radius:9px;border:2px solid #3a2c4e;background:linear-gradient(#ffd66a,#dc9a2a);color:#2a1808;font:800 13px/22px Nunito,Inter,sans-serif;transition:filter .15s}html body #menu #mOpts .orow .mbtn.tipReset:hover,#mOpts .skx-cd button:hover{filter:brightness(1.12)}#mOpts .skx-cd button:disabled{opacity:.5;cursor:default}#mOpts .skx-cd button:focus-visible{outline:2px solid #fff0b0;outline-offset:1px}
#skGift{position:absolute;inset:0;z-index:30;display:flex;align-items:center;justify-content:center;background:rgba(8,4,16,.78);animation:skgIn .18s ease-out}
.skg-box{position:relative;box-sizing:border-box;width:min(900px,92%);max-height:88%;display:flex;flex-direction:column;align-items:center;gap:10px;padding:24px 26px 20px;border-radius:18px;border:3px solid #c9962e;background:radial-gradient(ellipse at 50% 30%,#4a2f7c,#21143a 72%);box-shadow:0 0 0 3px #120a20,0 18px 40px #0009;animation:skgPop .28s cubic-bezier(.2,1.3,.5,1)}
#skGift.few .skg-box{width:auto;min-width:420px}.skg-box h2{margin:0;font:700 27px Cinzel,serif;color:#ffd870;text-shadow:0 2px 0 #120a20}.skg-box p{margin:0;font:600 14px Inter,sans-serif;color:#d8cbe8}
.skg-box>:not(.skg-l){flex:none}.skg-l{align-self:stretch;min-height:0;flex:0 1 auto;overflow:hidden auto;overscroll-behavior:contain;display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:10px;padding:6px 30px 6px 6px}#skGift.few .skg-l{padding:6px;display:flex;justify-content:center;gap:18px;overflow:visible;flex:none}
.skg-it{box-sizing:border-box;display:flex;flex-direction:column;align-items:center;padding:8px 6px 9px;border-radius:12px;border:1.5px solid #5c4492;background:#1a1030;text-align:center;animation:skgUp .3s calc(var(--i)*35ms) ease-out backwards}
.skg-f{height:104px;display:flex;align-items:flex-end;justify-content:center}.skg-f svg{width:86px;height:101px}#skGift.few .skg-it{width:250px;padding:14px 10px}#skGift.few .skg-f{height:222px}#skGift.few .skg-f svg{width:184px;height:216px}
.skg-it b{margin-top:6px;font:700 13px/1.2 Inter,sans-serif;color:#fff}.skg-it small{margin-top:2px;font:600 11.5px Inter,sans-serif;color:var(--sc)}#skGift.few .skg-it b{font-size:17px}#skGift.few .skg-it small{font-size:13px}
.skg-box button{all:unset;box-sizing:border-box;cursor:pointer;margin-top:6px;padding:9px 34px;border-radius:10px;border:2px solid #120a20;background:linear-gradient(#ffd774,#e59c26);color:#2a1606;font:800 16px Inter,sans-serif}.skg-box button:hover{filter:brightness(1.08)}.skg-box button:focus-visible{outline:2px solid #fff;outline-offset:2px}
@keyframes skgIn{from{opacity:0}}@keyframes skgPop{from{opacity:0;transform:scale(.9)}}@keyframes skgUp{from{opacity:0;transform:translateY(12px)}}
.skx:not(.det) .cz-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px 14px}
.skx-cls h4{margin:0 0 5px 3px;font:700 12.5px Cinzel,serif;letter-spacing:.6px;color:#cdb98c}.skx-cls>div{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}
.skx-h .cz-iv{height:84px;align-items:flex-end}.skx-h .cz-iv{overflow:hidden;width:100%}.skx-h .cz-iv svg{width:64px;height:75px;margin-bottom:3px}.skx-h b{white-space:normal!important;text-align:center;line-height:1.2;min-height:2.4em;display:flex;align-items:center}
.skx-h:hover{border-color:var(--sc)}.skx-ach{position:absolute;left:5px;top:5px;width:27px;height:27px;border-radius:50%;display:grid;place-items:center;background:#1c1428;border:1.5px solid #6a5488;transition:border-color .15s,background .15s}.skx-ach:hover{border-color:#e2b23a;background:#33244a}.skx-s.lock .skx-ach svg{filter:saturate(.75) brightness(.85)}.skx-h.own small{color:#9fd8a0}.skx-h small{white-space:normal;text-align:center;line-height:1.25}
#achWin.cz-solo .ach-tabs{display:none!important}#achWin .cz-hi{display:none}#achWin.cz-solo .ach-top h1>svg{display:none}#achWin.cz-solo .cz-hi{display:inline-grid;place-items:center}#achWin .cz-hi svg{width:42px;height:42px}
#achWin.skx-solo .ach-sum,#achWin.skx-solo .ach-tabs,#achWin.skx-solo .cz-tabs,#achWin.skx-solo .cz-areas,#achWin.skx-solo .cz-sub{display:none!important}
.skx.det .cz-grid{grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
.skx.det .skx-hd>*{white-space:nowrap;flex:none}.skx.det .skx-hd h3{flex:0 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis}.skx.det .skx-hd{gap:7px}.skx.det .skx-hd span{margin-right:auto}
.skx-s{padding:12px 8px 10px!important}.skx-s .cz-iv{height:142px;align-items:flex-end}.skx-s .cz-iv svg{width:110px;height:129px}.skx-s b{font-size:13px;margin-top:5px;white-space:normal;text-align:center;line-height:1.2}.skx-s small{white-space:normal;text-align:center;line-height:1.3}
`; document.head.appendChild(st); }
addEventListener('load', () => setTimeout(() => { try { if(skinOwn()){ skinMinis(); if(document.getElementById('titleScreen').classList.contains('show')) tiHeroes(); } } catch(e){ console.warn('skin load', e); } }, 60));
