/* === ENTWURF (nicht eingebaut): Knockout Champion – Kampfstil-Wahl ===
   Startdeck-Karte "Fighting Style" (0 Kosten, Initiate, Banish). Beim Ausspielen öffnet sich NUR beim
   eigenen Spieler das Auswahlfenster; die Wahl geht als opt mit der Aktion raus (koop-synchron wie Hard Choice).
   Mitspieler sehen nur einen kurzen Toast "<Held> fights with <Stil>".
   Mechanik (Fury +1 bzw. Guard→Fury) ist hier NUR als h.koStyle gespeichert – Einbau übernimmt der Umsetzer.
   Später als ev2/c30/ko_style.js einhängen (nach ko.js). */

/* ---------- Bilder ---------- */
const KO_STYLE = {
  off: {name:'Super Duper Mega Punch', tag:'Offense', col:'#ff5a1f', col2:'#ffc23a', snd:'nfpunch',
        lines:() => ['Cards that give <span class="kwy">Fury</span> give 1 more.', 'Hit harder, more often.']},
  def: {name:'Ultra Strong Hit-Me Man', tag:'Defense', col:'#3a9bff', col2:'#9fe0ff', snd:'block',
        lines:() => ['Gain 1 <span class="kwy">Fury</span> per <span class="kwy">Guard</span> you gain.', 'Cards no longer give <span class="kwy">Fury</span>.']},
};
/* Offensiv: übergroßer Boxhandschuh mit Feuerstoß (120×120) */
KO_STYLE.off.art = `<svg viewBox="0 0 120 120" width="100%" height="100%"><defs>
  <radialGradient id="kso_bg" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#ff8a2a" stop-opacity=".55"/><stop offset="1" stop-color="#ff3a1a" stop-opacity="0"/></radialGradient>
  <linearGradient id="kso_gl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff6a5a"/><stop offset=".55" stop-color="#e8202a"/><stop offset="1" stop-color="#9a0e1e"/></linearGradient>
  <linearGradient id="kso_th" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff8a7a"/><stop offset="1" stop-color="#d01a26"/></linearGradient>
  <linearGradient id="kso_cf" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#d8d0c8"/><stop offset=".5" stop-color="#fffaf2"/><stop offset="1" stop-color="#cfc6bc"/></linearGradient>
  <linearGradient id="kso_f1" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#ffb02a"/><stop offset="1" stop-color="#ff3a0a"/></linearGradient>
  <linearGradient id="kso_f2" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#fff6b0"/><stop offset="1" stop-color="#ffc23a"/></linearGradient></defs>
  <circle cx="60" cy="60" r="56" fill="url(#kso_bg)"/>
  <path d="M34 34 Q22 30 6 38 Q16 42 12 48 Q2 50 -2 60 Q10 60 8 68 Q2 76 6 86 Q18 80 22 86 Q28 92 38 90Z" fill="url(#kso_f1)" stroke="#0a0614" stroke-width="2.6" stroke-linejoin="round"/>
  <path d="M36 44 Q26 42 18 48 Q24 52 20 58 Q14 62 14 68 Q22 66 24 72 Q26 78 34 80Z" fill="url(#kso_f2)"/>
  <path d="M96 30 L101 44 L114 38 L106 52 L120 58 L105 63 L112 77 L99 71 L95 86 L90 72" fill="#ffe27a" stroke="#0a0614" stroke-width="2.4" stroke-linejoin="round"/>
  <path d="M99 47 L104 56 L99 62" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".35"/>
  <rect x="26" y="38" width="22" height="48" rx="6" fill="url(#kso_cf)" stroke="#0a0614" stroke-width="3"/>
  <path d="M31 46 L43 52 M31 56 L43 62 M31 66 L43 72 M43 46 L31 52 M43 56 L31 62 M43 66 L31 72" stroke="#9a8e84" stroke-width="1.6" stroke-linecap="round"/>
  <path d="M44 32 Q70 16 94 30 Q110 44 104 68 Q98 92 70 92 L46 90 Q38 60 44 32Z" fill="url(#kso_gl)" stroke="#0a0614" stroke-width="3.2" stroke-linejoin="round"/>
  <path d="M84 40 Q96 54 90 76" stroke="#0a0614" stroke-width="2.2" fill="none" stroke-linecap="round" opacity=".5"/>
  <path d="M47 64 Q58 56 68 63 Q72 75 60 80 Q49 80 47 64Z" fill="url(#kso_th)" stroke="#0a0614" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M54 30 Q72 22 88 30" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".35"/>
  <path d="M96 40 Q101 46 100 54" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".35"/>
  <path d="M52 63 Q58 59 64 62" stroke="#fff" stroke-width="1.4" fill="none" stroke-linecap="round" opacity=".35"/>
</svg>`;
/* Defensiv: Guard-Schild mit zwei erhobenen Boxhandschuhen als Deckung, knisternde Energiebögen (120×120) */
KO_STYLE.def.art = `<svg viewBox="0 0 120 120" width="100%" height="100%"><defs>
  <radialGradient id="ksd_bg" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#3a9bff" stop-opacity=".55"/><stop offset="1" stop-color="#1a4aff" stop-opacity="0"/></radialGradient>
  <linearGradient id="ksd_sh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a7aff"/><stop offset="1" stop-color="#14287a"/></linearGradient>
  <linearGradient id="ksd_in" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2456c8"/><stop offset="1" stop-color="#0e1e5a"/></linearGradient>
  <linearGradient id="ksd_gl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fe0ff"/><stop offset=".55" stop-color="#4ab0ff"/><stop offset="1" stop-color="#1a6ad8"/></linearGradient></defs>
  <circle cx="60" cy="60" r="56" fill="url(#ksd_bg)"/>
  <path d="M60 6 L104 19 Q106 72 60 114 Q14 72 16 19Z" fill="url(#ksd_sh)" stroke="#0a0614" stroke-width="3.4" stroke-linejoin="round"/>
  <path d="M60 15 L95 25 Q96 68 60 103 Q24 68 25 25Z" fill="url(#ksd_in)" stroke="#7fc8ff" stroke-width="2" stroke-linejoin="round"/>
  <path d="M30 28 L56 21" stroke="#fff" stroke-width="1.5" stroke-linecap="round" opacity=".35"/>
  <path d="M14 30 L8 38 L15 42 L7 52" stroke="#0a0614" stroke-width="5" fill="none" stroke-linejoin="round" stroke-linecap="round"/><path d="M14 30 L8 38 L15 42 L7 52" stroke="#9fe8ff" stroke-width="2.2" fill="none" stroke-linejoin="round" stroke-linecap="round"/>
  <path d="M106 30 L113 37 L106 43 L114 52" stroke="#0a0614" stroke-width="5" fill="none" stroke-linejoin="round" stroke-linecap="round"/><path d="M106 30 L113 37 L106 43 L114 52" stroke="#9fe8ff" stroke-width="2.2" fill="none" stroke-linejoin="round" stroke-linecap="round"/>
  <path d="M24 82 L16 86 L22 92 L14 98" stroke="#0a0614" stroke-width="5" fill="none" stroke-linejoin="round" stroke-linecap="round"/><path d="M24 82 L16 86 L22 92 L14 98" stroke="#9fe8ff" stroke-width="2.2" fill="none" stroke-linejoin="round" stroke-linecap="round"/>
  <path d="M96 82 L105 85 L99 92 L107 97" stroke="#0a0614" stroke-width="5" fill="none" stroke-linejoin="round" stroke-linecap="round"/><path d="M96 82 L105 85 L99 92 L107 97" stroke="#9fe8ff" stroke-width="2.2" fill="none" stroke-linejoin="round" stroke-linecap="round"/>
  <path d="M10 17 L11.5 20.5 L15 22 L11.5 23.5 L10 27 L8.5 23.5 L5 22 L8.5 20.5Z" fill="#e8fbff" stroke="#0a0614" stroke-width="1"/><path d="M110 20 L111.2 22.8 L114 24 L111.2 25.2 L110 28 L108.8 25.2 L106 24 L108.8 22.8Z" fill="#9fe8ff" stroke="#0a0614" stroke-width="1"/><path d="M18 66.5 L19.05 68.95 L21.5 70 L19.05 71.05 L18 73.5 L16.95 71.05 L14.5 70 L16.95 68.95Z" fill="#9fe8ff" stroke="#0a0614" stroke-width="1"/><path d="M103 63 L104.5 66.5 L108 68 L104.5 69.5 L103 73 L101.5 69.5 L98 68 L101.5 66.5Z" fill="#e8fbff" stroke="#0a0614" stroke-width="1"/><path d="M60 112.5 L61.05 114.95 L63.5 116 L61.05 117.05 L60 119.5 L58.95 117.05 L56.5 116 L58.95 114.95Z" fill="#9fe8ff" stroke="#0a0614" stroke-width="1"/>
  <g transform="translate(-5 2) rotate(-9 44 60)"><path d="M30 54 Q28 33 44 32 Q58 32 58 50 L58 70 Q58 78 49 78 L38 78 Q30 77 30 68Z" fill="url(#ksd_gl)" stroke="#0a0614" stroke-width="3" stroke-linejoin="round"/>
    <path d="M51 59 Q60 56 60 65 Q60 74 51 73Z" fill="url(#ksd_gl)" stroke="#0a0614" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M33 50 Q44 45 55 49" stroke="#0a0614" stroke-width="1.8" fill="none" stroke-linecap="round" opacity=".45"/>
    <rect x="32" y="76" width="24" height="13" rx="3" fill="#eef6ff" stroke="#0a0614" stroke-width="2.6"/>
    <path d="M38 79 L50 86 M50 79 L38 86" stroke="#7fa4c8" stroke-width="1.5" stroke-linecap="round"/>
    <path d="M35 44 Q37 37 44 36" stroke="#fff" stroke-width="1.5" fill="none" stroke-linecap="round" opacity=".35"/></g>
  <g transform="translate(120 0) scale(-1 1) translate(-5 2) rotate(-9 44 60)"><path d="M30 54 Q28 33 44 32 Q58 32 58 50 L58 70 Q58 78 49 78 L38 78 Q30 77 30 68Z" fill="url(#ksd_gl)" stroke="#0a0614" stroke-width="3" stroke-linejoin="round"/>
    <path d="M51 59 Q60 56 60 65 Q60 74 51 73Z" fill="url(#ksd_gl)" stroke="#0a0614" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M33 50 Q44 45 55 49" stroke="#0a0614" stroke-width="1.8" fill="none" stroke-linecap="round" opacity=".45"/>
    <rect x="32" y="76" width="24" height="13" rx="3" fill="#eef6ff" stroke="#0a0614" stroke-width="2.6"/>
    <path d="M38 79 L50 86 M50 79 L38 86" stroke="#7fa4c8" stroke-width="1.5" stroke-linecap="round"/>
    <path d="M35 44 Q37 37 44 36" stroke="#fff" stroke-width="1.5" fill="none" stroke-linecap="round" opacity=".35"/></g>
</svg>`;
/* Kartenbild der Startkarte (54×54, eigenes Motiv: geteilte Plakette Flamme | Schild mit Blitz-Naht) */
const KO_STYLE_CARD_ART = `<defs><linearGradient id="kss_r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff7a3a"/><stop offset="1" stop-color="#b0141e"/></linearGradient>
  <linearGradient id="kss_b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6ac0ff"/><stop offset="1" stop-color="#1a3a9a"/></linearGradient></defs>
  <path d="M27 4 A23 23 0 0 0 27 50 L30 38 L24 30 L31 22 L25 13Z" fill="url(#kss_r)" stroke="#0a0614" stroke-width="2" stroke-linejoin="round"/>
  <path d="M27 4 A23 23 0 0 1 27 50 L30 38 L24 30 L31 22 L25 13Z" fill="url(#kss_b)" stroke="#0a0614" stroke-width="2" stroke-linejoin="round"/>
  <path d="M15 37 Q9 31 13 24 Q14 28 17 28 Q15 21 20 16 Q20 22 23 25 Q25 31 21 37Z" fill="#ffc23a" stroke="#0a0614" stroke-width="1.5" stroke-linejoin="round"/>
  <path d="M17 34 Q15 31 17 28 Q19 31 20 34Z" fill="#fff6b0"/>
  <path d="M38 17 L46 20 Q46 31 38 37 Q30 31 30 20Z" fill="#bfe6ff" stroke="#0a0614" stroke-width="1.6" stroke-linejoin="round"/>
  <path d="M38 21 L42 22.5 Q42 29 38 32" stroke="#fff" stroke-width="1.3" fill="none" stroke-linecap="round" opacity=".35"/>
  <path d="M25 13 L31 22 L24 30 L30 38" stroke="#ffe27a" stroke-width="2" fill="none" stroke-linejoin="round"/>
  <path d="M12 14 Q17 9 23 8" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".35"/>`;

/* ---------- Karte ---------- */
c3Add({
  ko_style: {name:'Fighting Style', rarity:'common', cost:0, type:'skill', selfOnly:true, initiate:true, banish:true, ax:{c3:'kostyle'},
    c3txt:() => ['Choose your fighting style for the rest of the run.']},
}, 'brawler', 'knockout');
CARD_ART.ko_style = KO_STYLE_CARD_ART; SVG.card_ko_style = `<svg width="54" height="54" viewBox="0 0 54 54">${KO_STYLE_CARD_ART}</svg>`;
// Startdeck: { const sp = SPECS.brawler.find(x => x.id === 'knockout'); sp.starter.push('ko_style'); }

/* ---------- Fenster ---------- */
{ const st = document.createElement('style'); st.textContent = `
#koStyle{position:fixed;inset:0;z-index:86;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:0;
  background:radial-gradient(ellipse 75% 70% at 50% 50%,rgba(12,6,20,.55),rgba(4,2,8,.9));backdrop-filter:blur(3px) saturate(.8);animation:ksBg .28s ease-out both}
#koStyle .ks-in{display:flex;flex-direction:column;align-items:center}
#koStyle h3{margin:0;font:700 30px/1.1 Cinzel,serif;color:#ffe2a0;letter-spacing:.05em;display:flex;align-items:center;gap:16px;text-shadow:0 2px 0 #000,0 0 18px rgba(255,190,90,.25);animation:ksDrop .35s ease-out both}
#koStyle h3::before,#koStyle h3::after{content:'';width:70px;height:2px;background:linear-gradient(90deg,transparent,#d8a24a)}
#koStyle h3::after{transform:scaleX(-1)}
#koStyle .ks-sub{margin:8px 0 22px;font:500 14px Inter,sans-serif;color:#b8a8c8;animation:ksDrop .35s .05s ease-out both}
#koStyle .ks-row{display:flex;gap:34px}
#koStyle .ks-opt{--c:#fff;--c2:#fff;position:relative;width:290px;padding:18px 20px 20px;border-radius:16px;cursor:pointer;text-align:center;
  background:linear-gradient(170deg,color-mix(in srgb,var(--c) 22%,#1a1226) 0,#150f20 46%,#0e0a16 100%);border:2px solid color-mix(in srgb,var(--c) 55%,#3a2c4a);
  box-shadow:0 14px 40px rgba(0,0,0,.7),inset 0 1px 0 rgba(255,255,255,.08);transition:transform .16s,box-shadow .16s,border-color .16s,filter .16s,opacity .16s;animation:ksIn .4s ease-out backwards}
#koStyle .ks-opt:nth-child(2){animation-delay:.07s}
#koStyle .ks-row:hover .ks-opt:not(:hover){filter:brightness(.7) saturate(.75)}
#koStyle .ks-opt:hover{transform:translateY(-8px) scale(1.03);border-color:var(--c2);box-shadow:0 0 0 1px var(--c2),0 0 34px color-mix(in srgb,var(--c) 70%,transparent),0 20px 44px rgba(0,0,0,.75)}
#koStyle .ks-tag{display:inline-block;padding:2px 12px;border-radius:10px;font:800 11px Inter,sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#0b0710;background:linear-gradient(var(--c2),var(--c))}
#koStyle .ks-art{width:150px;height:150px;margin:8px auto 4px;filter:drop-shadow(0 6px 8px rgba(0,0,0,.6));transition:transform .2s}
#koStyle .ks-opt:hover .ks-art{transform:scale(1.07) rotate(-2deg)}
#koStyle .ks-name{font:700 21px/1.15 Cinzel,serif;color:#fff;text-shadow:0 2px 0 #000}
#koStyle .ks-div{height:1px;margin:10px 18px 12px;background:linear-gradient(90deg,transparent,var(--c2),transparent);opacity:.7}
#koStyle .ks-fx{font:500 15px/1.45 Inter,sans-serif;color:#e8e0f0}
#koStyle .ks-fx div+div{color:#a898b8;font-size:13.5px;margin-top:3px}
#koStyle .ks-fx .kwy{color:#ffe08a;font-weight:700;cursor:help}
#koStyle .ks-foot{margin-top:22px;font:italic 500 13px Inter,sans-serif;color:#8e80a0;letter-spacing:.02em;animation:ksDrop .35s .12s ease-out both}
#koStyle .ks-foot::before{content:'';display:inline-block;width:7px;height:7px;margin:0 8px 1px 0;transform:rotate(45deg);background:#d8a24a}
#koStyle.ks-out{animation:ksOut .42s .3s ease-in both}
#koStyle.ks-out .ks-opt:not(.ks-win){opacity:0;transform:translateY(16px) scale(.94);filter:none}
#koStyle.ks-out .ks-win{animation:ksWin .5s ease-out both}
#koStyle .ks-burst{position:absolute;inset:-30px;border-radius:50%;pointer-events:none;border:3px solid var(--c2);opacity:0;animation:ksRing .55s ease-out both}
@keyframes ksBg{from{opacity:0}to{opacity:1}}
@keyframes ksDrop{from{opacity:0;transform:translateY(-10px)}to{opacity:1;transform:none}}
@keyframes ksIn{from{opacity:0;transform:translateY(24px) scale(.94)}to{opacity:1;transform:none}}
@keyframes ksWin{0%{transform:translateY(-8px) scale(1.03)}35%{transform:translateY(-8px) scale(1.1);filter:brightness(1.6)}100%{transform:translateY(-8px) scale(1.06);filter:brightness(1)}}
@keyframes ksRing{0%{opacity:.9;transform:scale(.6)}100%{opacity:0;transform:scale(1.25)}}
@keyframes ksOut{to{opacity:0}}
.ks-toast{position:fixed;left:50%;top:64px;transform:translateX(-50%);z-index:60;padding:6px 16px;border-radius:10px;background:rgba(20,12,30,.9);border:1px solid #5a4470;font:600 13px Inter,sans-serif;color:#e8dcff;animation:ksDrop .25s ease-out both,ksOut .4s 2.4s ease-in forwards;pointer-events:none}
.ks-toast b{color:var(--c2)}`;
  document.head.appendChild(st); }

function koStyleOpen(h, done){                                      // nur beim eigenen Spieler
  document.getElementById('koStyle')?.remove();
  const box = document.createElement('div'); box.id = 'koStyle';
  box.innerHTML = `<div class="ks-in"><h3>Choose your Fighting Style</h3><div class="ks-sub"><b style="color:#ff6a8a">Knockout Champion</b> picks one</div>
    <div class="ks-row">${['off', 'def'].map(k => { const o = KO_STYLE[k];
      return `<div class="ks-opt" data-id="${k}" style="--c:${o.col};--c2:${o.col2}"><span class="ks-tag">${o.tag}</span><div class="ks-art">${svgUid(o.art)}</div>
        <div class="ks-name">${o.name}</div><div class="ks-div"></div><div class="ks-fx">${o.lines().map(l => `<div>${l}</div>`).join('')}</div></div>`; }).join('')}</div>
    <div class="ks-foot">Lasts for the rest of the run</div></div>`;
  box.querySelector('.ks-in').style.zoom = Math.max(1, Math.min(innerWidth / 1280, innerHeight / 720));   // 1920×1080 = 1,5×
  document.body.appendChild(box);
  try { rfKwTips(box); } catch(e){}
  try { AUDIO.sfx('reveal'); } catch(e){}
  let picked = false;
  const key = ev => { if(ev.key === '1' || ev.key === '2'){ ev.preventDefault(); ev.stopPropagation(); pick(ev.key === '1' ? 'off' : 'def'); }
    if(ev.key === 'Escape' && !picked){ ev.stopPropagation(); close(); done(null); } };
  const close = () => { removeEventListener('keydown', key, true); box.remove(); };
  const pick = id => { if(picked) return; picked = true; removeEventListener('keydown', key, true);
    const el = box.querySelector(`.ks-opt[data-id="${id}"]`); el.classList.add('ks-win'); el.insertAdjacentHTML('beforeend', '<span class="ks-burst"></span>');
    box.classList.add('ks-out'); try { AUDIO.sfx(KO_STYLE[id].snd); } catch(e){}
    setTimeout(() => { box.remove(); done(id); }, 720); };
  addEventListener('keydown', key, true);
  box.querySelectorAll('.ks-opt').forEach(el => el.onclick = ev => { ev.stopPropagation(); pick(el.dataset.id); });
}
function koStyleToast(h, id){                                       // Mitspieler: kleiner Hinweis
  const o = KO_STYLE[id]; if(!o) return; const t = document.createElement('div'); t.className = 'ks-toast'; t.style.setProperty('--c2', o.col2);
  t.innerHTML = `${h.name} fights as <b>${o.name}</b>`; document.body.appendChild(t); setTimeout(() => t.remove(), 3000);
}

/* Ausspielen: Wahl vor dem dispatch (wie Hard Choice), opt geht synchron an alle */
{ const _pd = playDispatch; playDispatch = function(a){
    const h = S.heroes[a.h], c = h && h.hand.find(x => x.id === a.card);
    if(c && c.key === 'ko_style' && !a.opt) return koStyleOpen(h, id => { if(id) dispatch({...a, opt:id}); else deselect(); });
    return _pd.apply(this, arguments); }; }
Object.assign(C3H, {
  kostyle:{post:async (h, c, s, d, K) => { const o = K.opt || S.playOpt; if(!KO_STYLE[o]) return;
    h.koStyle = o;                                                    // bleibt für den Run (Heldenobjekt wird gespeichert)
    if(!mine(h.id)) koStyleToast(h, o); }},
});
