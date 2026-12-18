/* ===== 15.12. Nightmare-Achievements (Nutzer freigegeben, Ausnahme von Regel 21): Reiter "Nightmare" und "Eternal x3.5", 12 Achievements mit eigenen Medaillen-Symbolen.
   Ziel-Listen zur Laufzeit. nm_affixes zaehlt alle Affixe ueber Object.keys(NM_AFFIX). Kartenruecken: nm_backs.js. ===== */
const ACH_ETERNAL = 3.5;
ACH_CATS.push({id:'nightmare', name:'Nightmare'}, {id:'eternal', name:'Eternal', tag:'×3.5', tip:'Score factor 3.5 or higher'});
ACH_CAT_COL.nightmare = '#c04ae0'; ACH_CAT_COL.eternal = '#e0407a';
ACH_CAT_EMB.nightmare = 'eye'; ACH_CAT_EMB.eternal = 'eye';
const achNm = () => { try { return S.difficulty === 'nightmare'; } catch(e){ return false; } };
const achEt = () => { try { return achNm() && achMult() >= ACH_ETERNAL; } catch(e){ return false; } };
const achListNmAffixes = () => { try { return Object.keys(window.NM_AFFIX || {}).filter(id => !(window.NM_AFFIX[id] || {}).noTop); } catch(e){ return []; } };   // 18.12.: Splitting gibt es nicht auf Elites/Bossen
window.NM_AFFIX = window.NM_AFFIX || (typeof NM_AFX_D !== 'undefined' ? NM_AFX_D : {});
const achNmName = id => { try { return NM_AFX_D[id].name; } catch(e){ return id; } };
const achNmTop = () => { try { return S.enemies.filter(e => e.boss || e.elite || e.group); } catch(e){ return []; } };
const achNmAf = e => (e.nmAfxK || e.nmAfx || []);
achAdd('nightmare', 'nm_win', 'Wide Awake', 'Win a run on Nightmare.', {on:['runEnd'], check:(e, d) => d.won && achNm()});
achAdd('nightmare', 'nm_specs', 'Nightmare Legion', 'Win a run on Nightmare with every subclass.', {list:achListSubclasses, label:achSpecName, on:['runEnd'], check:(e, d, c) => { if(d.won && achNm()) ownSpecs().forEach(s => c.collect(s)); }});
achAdd('nightmare', 'nm_bosses', 'Dreambreaker', 'Defeat every biome boss on Nightmare.', {list:achListBiomeBosses, label:achBossName, art:achBossArt, on:['fwx'], check:(e, d) => d.boss && d.bossKey && achNm() ? {collect:d.bossKey} : null});
achAdd('nightmare', 'nm_affixes', 'Know Your Fears', 'Defeat an Elite or Boss with each Nightmare Affix.', {list:achListNmAffixes, label:achNmName, on:['fwx'], check:(e, d, c) => { if(!achNm()) return; achNmTop().forEach(x => achNmAf(x).forEach(a => c.collect(a))); }});
achAdd('nightmare', 'nm_twin', 'Double Dread', 'Defeat a Boss with 2 Affixes.', {on:['fwx'], check:(e, d) => achNm() && d.boss && achNmTop().some(x => x.boss && achNmAf(x).length >= 2)});
achAdd('nightmare', 'nm_nofall', 'Dawn Unbroken', 'Win a Nightmare run without any hero falling.', {on:['runEnd'], check:(e, d) => d.won && achNm() && achFalls() === 0});
achAdd('nightmare', 'nm_x3', 'Threefold Dread', 'Win a run at ×3.0 or higher.', {on:['runEnd'], check:(e, d) => d.won && achNm() && achMult() >= 3});
achAdd('eternal', 'et_win', 'Eternal Night', 'Win a run at ×3.5 or higher.', {on:['runEnd'], check:(e, d) => d.won && achEt()});
achAdd('eternal', 'et_solo', 'Alone in the Dark', 'Win a solo run at ×3.5 or higher.', {on:['runEnd'], check:(e, d) => d.won && achEt() && achSolo()});
achAdd('eternal', 'et_four', 'Fellowship of Nightmares', 'Win a 4-hero run at ×3.5 or higher.', {on:['runEnd'], check:(e, d) => d.won && achEt() && achParty().length === 4});
achAdd('eternal', 'et_nofall', 'Untouched by Dread', 'Win a run at ×3.5 or higher without any hero falling.', {on:['runEnd'], check:(e, d) => d.won && achEt() && achFalls() === 0});
achAdd('eternal', 'et_allspecs', 'Eternal Master', 'Win a run at ×3.5 or higher with every subclass.', {list:achListSubclasses, label:achSpecName, on:['runEnd'], check:(e, d, c) => { if(d.won && achEt()) ownSpecs().forEach(s => c.collect(s)); }});

/* ---------- Symbole: Medaille wie die vorhandenen (64er viewBox, Konturen #1a1420), Nightmare-Farben ---------- */
(() => {
  const K = '#1a1420', O = `stroke="${K}" stroke-linejoin="round"`;
  const med = (id, c1, c2, body) => `<svg viewBox="0 0 64 64" width="54" height="54" class="ach-ic"><defs><linearGradient id="${id}f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient><radialGradient id="${id}b" cx=".5" cy=".45" r=".62"><stop offset="0" stop-color="#3c1e5a"/><stop offset="1" stop-color="#120a1e"/></radialGradient><radialGradient id="${id}e" cx=".5" cy=".5" r=".55"><stop offset="0" stop-color="#ffe8a8"/><stop offset=".45" stop-color="#ff4a8a"/><stop offset="1" stop-color="#7a1a6a"/></radialGradient><linearGradient id="${id}m" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e6d8f6"/><stop offset="1" stop-color="#8a78a8"/></linearGradient></defs><circle cx="32" cy="32" r="29.5" fill="url(#${id}f)" stroke="${K}" stroke-width="2.5"/><circle cx="32" cy="32" r="26.4" fill="none" stroke="#fff" stroke-width="1.1" opacity=".35"/><circle cx="32" cy="32" r="23.2" fill="url(#${id}b)" stroke="${K}" stroke-width="2"/><path d="M12 20 Q17 9 30 5.6" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".4"/>${body}</svg>`;
  const eye = (id, x, y, w, h) => `<path d="M${x - w} ${y}Q${x} ${y - h} ${x + w} ${y}Q${x} ${y + h} ${x - w} ${y}Z" fill="#f6ecff" ${O} stroke-width="1.6"/><circle cx="${x}" cy="${y}" r="${h * .6}" fill="url(#${id}e)" stroke="${K}" stroke-width="1.2"/><ellipse cx="${x}" cy="${y}" rx="${h * .14}" ry="${h * .5}" fill="${K}"/>`;
  const star = (x, y, r, fill = '#ffe9a8') => `<path d="M${x} ${y - r}L${x + r * .28} ${y - r * .28}L${x + r} ${y}L${x + r * .28} ${y + r * .28}L${x} ${y + r}L${x - r * .28} ${y + r * .28}L${x - r} ${y}L${x - r * .28} ${y - r * .28}Z" fill="${fill}" ${O} stroke-width="1.2"/>`;
  const sig = (x, y, s) => `<path d="M${x} ${y - s}L${x + s * .7} ${y}L${x} ${y + s}L${x - s * .7} ${y}Z" fill="#e07aff" ${O} stroke-width="1.2"/><circle cx="${x}" cy="${y}" r="${s * .26}" fill="#fff" opacity=".85"/>`;
  const head = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-9 10C-9 -2 -6 -8 0 -8C6 -8 9 -2 9 10Z" fill="url(#IDm)" ${O} stroke-width="1.6"/><path d="M-5 -5L-8 -12L-2 -7.5M5 -5L8 -12L2 -7.5" fill="#6a4a8a" ${O} stroke-width="1.4"/><path d="M-5.2 0L-1.6 1.4L-2 3.2Q-4.6 3.2 -5.2 0Z M5.2 0L1.6 1.4L2 3.2Q4.6 3.2 5.2 0Z" fill="#ff4ad8" stroke="${K}" stroke-width=".8"/></g>`;
  const M = {
    nm_win: id => med(id, '#b068e8', '#4a2686', eye(id, 32, 32, 17, 11) + `<path d="M13 28Q32 12 51 28" fill="none" ${O} stroke-width="3"/><path d="M13 28Q32 12 51 28" fill="none" stroke="#c8a8f0" stroke-width="1.3"/>`),
    nm_specs: id => med(id, '#b068e8', '#4a2686', head(19, 38, 1.05).replace('IDm', id + 'm') + head(45, 38, 1.05).replace('IDm', id + 'm') + head(32, 34, 1.3).replace('IDm', id + 'm') + sig(32, 15, 4.2)),
    nm_bosses: id => med(id, '#d8a83a', '#7a4a16', `<path d="M15 41L13 22L24 31L32 17L40 31L51 22L49 41Z" fill="url(#${id}m)" ${O} stroke-width="1.8"/><rect x="15" y="41" width="34" height="5" rx="1.5" fill="#b08a3a" ${O} stroke-width="1.6"/><path d="M32 17L29 27L34 33L30 41" fill="none" stroke="${K}" stroke-width="2.4" stroke-linejoin="round"/><path d="M32 17L29 27L34 33L30 41" fill="none" stroke="#ff4ad8" stroke-width="1" opacity=".9"/><circle cx="32" cy="17" r="2.4" fill="#ff4ad8" stroke="${K}" stroke-width="1.2"/>`),
    nm_affixes: id => med(id, '#c04ae0', '#561a78', [0, 1, 2, 3, 4, 5].map(i => { const a = i * 60 - 90, r = 17; return sig(32 + Math.cos(a * Math.PI / 180) * r, 32 + Math.sin(a * Math.PI / 180) * r, 3.4); }).join('') + eye(id, 32, 32, 9, 6.5)),
    nm_twin: id => med(id, '#c04ae0', '#561a78', eye(id, 32, 22, 13, 8) + eye(id, 32, 42, 13, 8) + sig(14, 32, 3.4) + sig(50, 32, 3.4)),
    nm_nofall: id => med(id, '#e07aa8', '#7a2a6a', `<path d="M12 42Q32 20 52 42Z" fill="#ffc86a" ${O} stroke-width="1.8"/><path d="M32 17V23M18 24L22 28M46 24L42 28M12 34H17M47 34H52" fill="none" stroke="${K}" stroke-width="3.4" stroke-linecap="round"/><path d="M32 17V23M18 24L22 28M46 24L42 28M12 34H17M47 34H52" fill="none" stroke="#ffe9a8" stroke-width="1.5" stroke-linecap="round"/><rect x="11" y="42" width="42" height="5" rx="1.5" fill="#3c1e5a" ${O} stroke-width="1.6"/>`),
    nm_x3: id => med(id, '#c04ae0', '#561a78', [[19, 40], [32, 36], [45, 40]].map(([x, y], i) => `<path d="M${x} ${y + 9}C${x - 8} ${y + 3} ${x - 3} ${y - 4} ${x} ${y - 14 - (i === 1 ? 4 : 0)}C${x + 3} ${y - 4} ${x + 8} ${y + 3} ${x} ${y + 9}Z" fill="#ff4ad8" ${O} stroke-width="1.6"/><path d="M${x} ${y + 7}C${x - 3} ${y + 3} ${x} ${y} ${x} ${y - 6}C${x + 1} ${y} ${x + 3} ${y + 3} ${x} ${y + 7}Z" fill="#ffe9a8"/>`).join('')),
    et_win: id => med(id, '#ff5a96', '#7a1a4a', `<path d="M40 14A19 19 0 1 0 49 38A14 14 0 1 1 40 14Z" fill="url(#${id}m)" ${O} stroke-width="1.8"/>` + star(46, 20, 4.5) + star(24, 16, 3) + star(50, 44, 3)),
    et_solo: id => med(id, '#ff5a96', '#7a1a4a', `<path d="M32 12C24 22 24 28 32 32C40 28 40 22 32 12Z" fill="#ff8a3a" ${O} stroke-width="1.6"/><path d="M32 18C29 24 29 27 32 29C35 27 35 24 32 18Z" fill="#ffe9a8"/><rect x="28" y="32" width="8" height="14" rx="2" fill="url(#${id}m)" ${O} stroke-width="1.6"/><path d="M22 47H42" stroke="${K}" stroke-width="3.6" stroke-linecap="round"/><path d="M22 47H42" stroke="#8a78a8" stroke-width="1.6" stroke-linecap="round"/>`),
    et_four: id => med(id, '#ff5a96', '#7a1a4a', star(20, 22, 6) + star(44, 22, 6) + star(20, 43, 6) + star(44, 43, 6) + sig(32, 32, 5)),
    et_nofall: id => med(id, '#ff5a96', '#7a1a4a', `<path d="M32 13L47 19V32C47 41 40 47 32 51C24 47 17 41 17 32V19Z" fill="url(#${id}m)" ${O} stroke-width="2"/><path d="M32 19L41 23V32C41 38 37 42 32 45C27 42 23 38 23 32V23Z" fill="#4a2a6a" ${O} stroke-width="1.4"/>` + star(32, 32, 7, '#ff8ae0')),
    et_allspecs: id => med(id, '#ff5a96', '#7a1a4a', `<path d="M32 12L36 26L50 22L40 32L50 42L36 38L32 52L28 38L14 42L24 32L14 22L28 26Z" fill="url(#${id}m)" ${O} stroke-width="1.6"/><circle cx="32" cy="32" r="6.5" fill="url(#${id}e)" ${O} stroke-width="1.4"/><ellipse cx="32" cy="32" rx="1.2" ry="4.6" fill="${K}"/>`),
  };
  window.ACH_ICONS = window.ACH_ICONS || {};
  Object.keys(M).forEach(k => { window.ACH_ICONS[k] = M[k]('nma' + k.replace('_', '')); });
})();

/* ---------- Kartenruecken-Haken (Ruecken kommen spaeter): Eintraege werden nur wirksam, wenn der Ruecken in CARD_BACKS existiert ---------- */
window.NM_CB_HOOK = {};   // alle Nightmare-Ruecken samt Freischaltung jetzt in nm_backs.js
try { if(typeof CARD_BACK_UNLOCK !== 'undefined' && typeof CARD_BACKS !== 'undefined') Object.keys(NM_CB_HOOK).forEach(k => { if(CARD_BACKS[k] && !CARD_BACK_UNLOCK[k]) CARD_BACK_UNLOCK[k] = NM_CB_HOOK[k]; }); } catch(e){}
