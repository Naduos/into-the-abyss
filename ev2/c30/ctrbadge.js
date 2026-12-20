// 16.12.: Zaehler-Plakette (Ereignis-Symbol und x N in der Typzeile) + gruener 'Now:'-Wert im Kartentext, live aus dem Kampfzustand (nur Karten in der Hand eines Helden im Kampf)
(() => {
const I = { // 12x12 icons, dark outline
 card:'<path d="M3 2.5h5.5l1 1V10.5H3Z" fill="#e8e2f4" stroke="#140c20" stroke-width="1.3" stroke-linejoin="round"/><path d="M4.6 5h3.2M4.6 7h3.2" stroke="#8a7aa8" stroke-width=".9" stroke-linecap="round"/>',
 atk:'<path d="M9.8 1.6 10.4 2.2 5.2 7.4 4.6 6.8Z" fill="#f0f2f8" stroke="#140c20" stroke-width="1.2" stroke-linejoin="round"/><path d="M2.6 6.6 5.4 9.4M3.4 9.4 1.8 11" stroke="#140c20" stroke-width="2.6" stroke-linecap="round"/><path d="M2.6 6.6 5.4 9.4" stroke="#e0a040" stroke-width="1.3" stroke-linecap="round"/><path d="M3.4 9.4 1.8 11" stroke="#8a5a2a" stroke-width="1.3" stroke-linecap="round"/>',
 spark:'<path d="M7.4 1 3 6.8h3L4.6 11 9.4 5H6.4Z" fill="#ffe14a" stroke="#140c20" stroke-width="1.2" stroke-linejoin="round"/>',
 sb:'<path d="M2 3h4.2v7.4H2Z" fill="#b48aff" stroke="#140c20" stroke-width="1.2" stroke-linejoin="round"/><path d="M6.6 1.8h4v7.4h-4Z" fill="#6ab4ff" stroke="#140c20" stroke-width="1.2" stroke-linejoin="round"/>',
 heal:'<path d="M4.6 1.8h2.8v2.8h2.8v2.8H7.4v2.8H4.6V7.4H1.8V4.6h2.8Z" fill="#6aff9a" stroke="#140c20" stroke-width="1.2" stroke-linejoin="round"/>',
 fu:'<path d="M1.8 3 5 6 1.8 9M6 3l3.2 3L6 9" fill="none" stroke="#140c20" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M1.8 3 5 6 1.8 9M6 3l3.2 3L6 9" fill="none" stroke="#ff7ab0" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>',
 bind:'<g fill="none" stroke-linecap="round"><rect x="1.4" y="4.2" width="5.4" height="3.6" rx="1.8" stroke="#140c20" stroke-width="2.8"/><rect x="5.2" y="4.2" width="5.4" height="3.6" rx="1.8" stroke="#140c20" stroke-width="2.8"/><rect x="1.4" y="4.2" width="5.4" height="3.6" rx="1.8" stroke="#5ff0e0" stroke-width="1.3"/><rect x="5.2" y="4.2" width="5.4" height="3.6" rx="1.8" stroke="#5ff0e0" stroke-width="1.3"/></g>',
 el:'<path d="M6 1.2C7.6 3.4 9.6 4.8 9.6 7.4A3.6 3.6 0 0 1 2.4 7.4C2.4 5.6 3.6 4.6 4.2 3.4 4.6 4.6 5 5 5.6 5.2 5.4 3.6 5.6 2.4 6 1.2Z" fill="#ff8a3a" stroke="#140c20" stroke-width="1.2" stroke-linejoin="round"/><path d="M6 6.4c.9 1 1.4 1.6 1.4 2.4a1.4 1.4 0 0 1-2.8 0c0-.8.5-1.4 1.4-2.4Z" fill="#ffe07a"/>',
 nm:'<path d="M1 6Q6 1 11 6Q6 11 1 6Z" fill="#7a4aff" stroke="#140c20" stroke-width="1.2" stroke-linejoin="round"/><circle cx="6" cy="6" r="1.9" fill="#ff5a8a" stroke="#140c20" stroke-width=".8"/>',
 note:'<path d="M4.6 9V2.4l5.2-1v6.4" fill="none" stroke="#140c20" stroke-width="2.4" stroke-linejoin="round"/><path d="M4.6 9V2.4l5.2-1v6.4" fill="none" stroke="#ffd84a" stroke-width="1.1" stroke-linejoin="round"/><ellipse cx="3.2" cy="9.2" rx="1.9" ry="1.5" fill="#ffd84a" stroke="#140c20" stroke-width="1"/><ellipse cx="8.4" cy="8" rx="1.9" ry="1.5" fill="#ffd84a" stroke="#140c20" stroke-width="1"/>',
 types:'<rect x="1.2" y="1.2" width="4.2" height="4.2" rx="1" fill="#ff6a6a" stroke="#140c20" stroke-width="1"/><rect x="6.6" y="1.2" width="4.2" height="4.2" rx="1" fill="#b48aff" stroke="#140c20" stroke-width="1"/><rect x="1.2" y="6.6" width="4.2" height="4.2" rx="1" fill="#6ab4ff" stroke="#140c20" stroke-width="1"/><rect x="6.6" y="6.6" width="4.2" height="4.2" rx="1" fill="#ffd84a" stroke="#140c20" stroke-width="1"/>',
 cloud:'<path d="M3.2 9.4A2.2 2.2 0 0 1 3 5a2.9 2.9 0 0 1 5.6-.6A2.5 2.5 0 0 1 9 9.4Z" fill="#c8d4f0" stroke="#140c20" stroke-width="1.2" stroke-linejoin="round"/><path d="M6.6 7.2 5.4 9h1.4l-.8 2" fill="none" stroke="#ffe14a" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/>',
};
const C = {card:'#d8ccff', atk:'#ff8a7a', spark:'#ffe14a', sb:'#b48aff', heal:'#6aff9a', fu:'#ff7ab0', bind:'#5ff0e0', el:'#ff9a4a', nm:'#a07aff', note:'#ffd84a', types:'#ffd84a', cloud:'#a8c4ff'};
const SC = {turn:'this turn', round:'this round', fight:'this fight'};
const m2 = h => h.m2 || {};
const sw = h => h.swT || {};
window.CTR = {
 execfinale:{ev:'card', sc:'turn', g:h => h.cardsTurn, lab:'Cards played'},
 finalexec:{ev:'card', sc:'turn', g:h => h.cardsTurn, lab:'Cards played', max:10},
 danceofdeath:{ev:'card', sc:'turn', g:h => h.cardsTurn, lab:'Cards played'},
 sq_final:{ev:'fu', sc:'turn', g:h => h.nbFuN, lab:'Follow up cards played'},
 eresonance:{ev:'el', sc:'turn', g:h => m2(h).elN, lab:'Elemental cards played'},
 starfall:{ev:'heal', sc:'turn', g:h => m2(h).heals, lab:'Healing effects triggered'},
 atonement:{ev:'heal', sc:'turn', g:h => m2(h).heals, lab:'Healing effects triggered'},
 sgcrescendo:{ev:'card', sc:'turn', g:h => h.sgCardsTurn, lab:'Cards played'},
 sgearworm:{ev:'note', sc:'fight', g:(h, c) => { try { return (sgS(h).ear || {})[c.sgOrig || c.id]; } catch(e){ return 0; } }, lab:'Times this card was played'},
 lucidgift:{ev:'nm', sc:'fight', g:h => S.nmCount, lab:'Nightmares'},
 cw_tetherlash:{ev:'bind', sc:'round', g:h => S.sb && S.sb.done, lab:'Soulbinds completed'},
 cw_networkpulse:{ev:'bind', sc:'round', g:h => S.sb && S.sb.done, lab:'Soulbinds completed'},
 cw_reckoningthread:{ev:'bind', sc:'round', g:h => S.sb && S.sb.done, lab:'Soulbinds completed'},
 sw_rapidfire:{ev:'atk', sc:'turn', g:h => sw(h).atk, lab:'Attacks played'},
 sw_weatheredstance:{ev:'card', sc:'turn', g:h => sw(h).cards, lab:'Cards played'},
 sw_grandarc:{ev:'card', sc:'turn', g:h => sw(h).cards, lab:'Cards played', max:12},
 sw_chargedair:{ev:'spark', sc:'turn', g:h => sw(h).sparks, lab:'Spark Arrows played'},
 sw_echobolt:{ev:'spark', sc:'turn', g:h => sw(h).sparks, lab:'Spark Arrows played'},
 sw_staticburst:{ev:'spark', sc:'turn', g:h => sw(h).sparks, lab:'Spark Arrows played'},
 sw_staticward:{ev:'spark', sc:'turn', g:h => sw(h).sparks, lab:'Spark Arrows played'},
 sw_pressuredrop:{ev:'sb', sc:'turn', g:h => sw(h).sb, lab:'Skills and Blocks played'},
 ra_vectorshift:{ev:'types', sc:'turn', g:h => new Set((h.rfT || {}).types || []).size, lab:'Card types played'},
 sw_forkedlightning:{ev:'cloud', sc:'stack', g:h => (h.status && h.status.swCloud) || 0, lab:'Thundercloud', max:20},
};
const num = (t, rx, d = 0) => { const m = t.match(rx); return m ? +m[1] : d; };
const AT_T = /this turn[^.]*\./g, AT_R = /this round[^.]*\./g, AT_F = /this fight[^.]*\./g;
const NOW = {
 execfinale:{at:AT_T, f:(h, n, t) => '+' + num(t, /\+(\d+) damage per card/) * Math.min(n, num(t, /max (\d+)/, 99)) * (h.status.invis ? 2 : 1)},
 finalexec:{at:AT_T, f:(h, n, t) => '+' + num(t, /\+(\d+) damage per card/) * Math.min(n, num(t, /max (\d+)/, 99)) * (h.status.invis ? 2 : 1)},
 danceofdeath:{at:AT_T, f:(h, n, t) => { const e = Math.min(3, Math.floor(n / num(t, /every (\d+) cards/, 3))) * num(t, /Gain (\d+) Energy/, 1); return e ? '+' + e + ' Energy' : ''; }},
 starfall:{at:AT_T, f:(h, n, t) => '+' + num(t, /(\d+) more damage(?: for each| per)/) * n},
 atonement:{at:AT_T, f:(h, n, t) => '' + num(t, /Heal ALL heroes (\d+)(?: for each| per)/) * n},
 lucidgift:{at:AT_F, f:(h, n, t) => { const b = num(t, /Gain (\d+) Block per/) * n, hp = num(t, /Heal (\d+) HP per/) * n; return b + ' Block' + (hp ? ', ' + hp + ' HP' : ''); }},
 sgcrescendo:{at:AT_T, f:(h, n, t) => Math.min(n, num(t, /\(max (\d+)\)/, 3)) + ' Might'},
 sgearworm:{at:AT_F, f:(h, n, t) => '+' + num(t, /this fight: \+(\d+)/) * n},
 cw_tetherlash:{at:AT_R, f:(h, n, t) => '+' + num(t, /Deal (\d+) more(?: for each| per)/) * n},
 cw_networkpulse:{at:AT_R, f:(h, n, t) => '+' + num(t, /Deal (\d+) more(?: for each| per)/) * n},
 cw_reckoningthread:{at:AT_R, f:(h, n, t) => '+' + n + ' Soul Essence'},
 ra_vectorshift:{at:AT_T, f:(h, n, t) => '+' + new Set([...((h.rfT || {}).types || []), 'block']).size + ' Momentum'},
};
window.ctrNow = function(c, el, h, n){
 const R = NOW[c.key]; const d = el.querySelector('.cdesc'); if(!R || !d) return;
 d.innerHTML = d.innerHTML.replace(/ ?<b class="up">\(now \d+\)<\/b>/, '');
 if(n <= 0) return; const t = d.innerText.replace(/\s+/g, ' '); const v = R.f(h, n, t); if(!v) return;
 const H = d.innerHTML; let m, last = null; R.at.lastIndex = 0; while((m = R.at.exec(H))) last = m;
 if(!last) return; const i = last.index + last[0].length;
 d.innerHTML = H.slice(0, i) + ` <b class="up ctr-now">Now: ${v}</b>` + H.slice(i);
 try { fitCardDesc(el); } catch(e){}
};
window.ctrBadge = function(c, el){
 const R = CTR[c.key]; if(!R) return;
 const h = typeof heroOfCard === 'function' ? heroOfCard(c) : null;
 const live = !!(h && !PREVIEW && inCombat() && (h.hand || []).some(x => x.id === c.id));
 if(!live) return;
 let n = 0; try { n = R.g(h, c) | 0; } catch(e){}
 const zero = n <= 0; if(zero && window.CTR_HIDE0) return;
 const t = el.querySelector('.ctype'); if(!t) return;
 const tip = R.sc === 'stack' ? `${R.lab}: ${n}` : `${R.lab} ${SC[R.sc]}: ${n}`;
 t.classList.add('ctr-host');
 try { ctrNow(c, el, h, n); } catch(e){ console.error(e); }
 t.insertAdjacentHTML('beforeend', `<span class="ctrb${zero ? ' z' : ''}${R.sc === 'stack' ? ' stk' : ''}" style="--cc:${C[R.ev]}" data-tip="${tip}"><svg width="10" height="10" viewBox="0 0 12 12">${I[R.ev]}</svg><b>${R.sc === 'stack' ? n : '×' + n}</b></span>`);
};
const _mc = makeCard; makeCard = function(c){ const el = _mc.apply(this, arguments); try { ctrBadge(c, el); } catch(e){ console.error(e); } return el; };
const st = document.createElement('style');
st.textContent = `.card .ctype.ctr-host{position:relative}
.card .ctrb{position:absolute;left:5px;top:3px;display:flex;align-items:center;gap:1px;height:12px;padding:0 4px 0 2px;border-radius:7px;
 background:linear-gradient(#2a2036,#120c1c);border:1.5px solid var(--cc);box-shadow:0 0 0 1px #0a0614,0 1px 3px #000a,inset 0 1px 0 #ffffff22;letter-spacing:0;text-transform:none;pointer-events:auto}
.card .ctrb b{font:11px/1 'KLilita','Lilita One',sans-serif;color:#fff;text-shadow:0 1px 0 #000,0 0 3px #000}
.card .ctrb.stk{border-style:dashed;border-radius:4px}
.card .ctrb.z{opacity:.45;filter:saturate(.3)}
.card .ctrb.z b{color:#bbb}
.card .ctrb.pop{animation:ctrPop .45s ease-out}
@keyframes ctrPop{0%{transform:scale(1)}40%{transform:scale(1.35)}100%{transform:scale(1)}}`;
document.head.append(st);
})();
