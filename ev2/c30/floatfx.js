/* 06.12.: Schwebetext-Regel (Nutzerregel 11): Schwebetext nur fuer Schaden/Heilung, Ausweichen/Immun, Fehlschlag und echte Einmal-Ereignisse.
   Alles andere (Energie, Status-Aenderungen, Taunt, Cleanse, Diebstahl ...) zeigt statt Text eine kurze Animation am Statussymbol / am Helden.
   Reine Anzeige: aendert keinen Spielzustand, laeuft bei jedem Spieler gleich (kein rng, kein dispatch). Aeusserste Huelle um floatText. */
/* Plural-Endung: 's' ausser bei genau 1 (fuer Texte mit Zahl aus Karten-/Statuswerten) */
function c30pl(n){ return +n === 1 ? '' : 's'; }

{
  const st = document.createElement('style');
  st.textContent = `
.status.spulse{animation:spulse .75s ease-out;z-index:5}
@keyframes spulse{0%{transform:scale(1)}28%{transform:scale(1.7);filter:brightness(2) drop-shadow(0 0 7px #ffe08a);box-shadow:0 0 12px #ffe08a}100%{transform:scale(1)}}
.servants .servant.spulse{animation:svpulse .75s ease-out}
@keyframes svpulse{0%{transform:scale(1)}30%{transform:scale(1.18);filter:brightness(1.7) drop-shadow(0 0 8px #ffd070)}100%{transform:scale(1)}}
.energy.egain .orb{animation:egainorb .8s ease-out;animation-delay:calc(var(--i,0) * 60ms)}
@keyframes egainorb{0%{transform:scale(1)}30%{transform:scale(1.65);filter:brightness(1.9) drop-shadow(0 0 8px #9fe0ff);box-shadow:0 0 14px #7fd0ff}100%{transform:scale(1)}}
.ufx-ring{position:absolute;left:50%;top:44%;width:40px;height:40px;margin:-20px 0 0 -20px;border-radius:50%;border:3px solid var(--fc,#fff);box-shadow:0 0 14px var(--fc,#fff),inset 0 0 10px var(--fc,#fff);pointer-events:none;z-index:30;animation:ufxring .7s ease-out forwards}
@keyframes ufxring{0%{transform:scale(.4);opacity:.95}100%{transform:scale(2.6);opacity:0}}
.ufx-bit{position:absolute;left:50%;top:44%;width:9px;height:9px;margin:-4.5px 0 0 -4.5px;pointer-events:none;z-index:31;background:var(--fc,#fff);clip-path:polygon(50% 0,62% 38%,100% 50%,62% 62%,50% 100%,38% 62%,0 50%,38% 38%);filter:drop-shadow(0 0 4px var(--fc,#fff));animation:ufxbit .95s ease-out forwards;animation-delay:var(--d,0s);opacity:0}
@keyframes ufxbit{0%{opacity:0;transform:translate(0,12px) scale(.3) rotate(0)}15%{opacity:1}100%{opacity:0;transform:translate(var(--x,0px),var(--y,-50px)) scale(1.3) rotate(160deg)}}`;
  document.head.appendChild(st);
  const alive = u => u && u.el && u.el.isConnected && !PREVIEW;
  const nowAnim = (el, cls, ms) => { if(el.classList.contains(cls)){ el.classList.remove(cls); void el.offsetWidth; } el.classList.add(cls); setTimeout(() => el.classList.remove(cls), ms); };
  /* Statussymbol pulsieren lassen (sobald es nach dem updateUnit im DOM steht); sonst Ring am Helden */
  function ufxPulse(u, keys, fallbackCol){
    if(!alive(u)) return;
    const ks = [].concat(keys);
    let tries = 0;
    const go = () => {
      if(!alive(u)) return;
      for(const k of ks){ const e = u.el.querySelector('.statuses .status.s-' + k); if(e){ nowAnim(e, 'spulse', 800); return; } }
      if(++tries < 6) return setTimeout(go, 70);
      if(fallbackCol !== null) ufxRing(u, fallbackCol || '#ffe08a');
    };
    go();
  }
  function ufxRing(u, col){
    if(!alive(u)) return;
    const r = document.createElement('div'); r.className = 'ufx-ring'; r.style.setProperty('--fc', col || '#fff');
    u.el.appendChild(r); setTimeout(() => r.remove(), 760);
  }
  function ufxGlitter(u, col, n = 9){
    if(!alive(u)) return;
    ufxRing(u, col);
    for(let i = 0; i < n; i++){
      const b = document.createElement('div'); b.className = 'ufx-bit';
      const a = (i / n) * Math.PI * 2, rr = 26 + (i % 3) * 12;
      b.style.setProperty('--fc', col || '#fff'); b.style.setProperty('--d', (i % 4) * 0.07 + 's');
      b.style.setProperty('--x', Math.round(Math.cos(a) * rr) + 'px'); b.style.setProperty('--y', Math.round(Math.sin(a) * rr - 34) + 'px');
      b.style.marginLeft = (Math.round(Math.cos(a) * 8) - 4.5) + 'px';
      u.el.appendChild(b); setTimeout(() => b.remove(), 1200);
    }
  }
  function ufxEnergy(u){
    if(!alive(u) || !u.hero) return;
    const en = u.el.querySelector('.energy'); if(!en){ ufxRing(u, '#7fd0ff'); return; }
    const go = () => { if(!alive(u)) return; en.querySelectorAll('.orb').forEach((o, i) => o.style.setProperty('--i', i)); nowAnim(en, 'egain', 1200); };
    setTimeout(go, 40);                                               // nach dem Neuzeichnen der Kugeln
  }
  const keyOf = name => {
    const hit = Object.keys(STATUS_LABEL || {}).find(k => String(STATUS_LABEL[k]).toLowerCase() === String(name).toLowerCase());
    return [hit, String(name).toLowerCase()].filter(Boolean);
  };
  const SV_NAMES = () => Object.values(SERVANTS || {}).map(s => s.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
  const pulseServants = u => { if(!alive(u)) return; setTimeout(() => { const l = u.el.querySelectorAll('.servants .servant'); l.forEach(e => nowAnim(e, 'spulse', 800)); if(!l.length) ufxRing(u, '#ffd070'); }, 60); };

  /* [Muster, Aktion(u, Treffer, cls, floatText) -> true = Text unterdruecken] */
  const RULES = [
    // Energie: Kugeln leuchten auf (Namenszusatz bei Einmal-Ereignissen bleibt als Text)
    [/^(.+!)\s*\+\d+ Energy$/, (u, m, c, ft) => { ft(u, m[1], c); ufxEnergy(u); return true; }],
    [/^\+\d+ Gold, \+\d+ Energy$/, (u, m, c, ft) => { ft(u, m[0].split(',')[0], c); ufxEnergy(u); return true; }],
    [/^(?:[A-Za-z' ]+ )?\+\d+ Energy(?: \(.+\))?$/, u => { ufxEnergy(u); return true; }],
    // Taunt
    [/^(Taunt!|Taunted!|Come at me!)$/, u => { ufxPulse(u, ['taunt', 'etaunt'], '#ffb25a'); return true; }],
    [/^Taunt broken$/, u => { ufxRing(u, '#c8c0d8'); return true; }],
    // Cleanse
    [/^(Cleansed( ×\d+)?!?|Cleansed: .+|Poison removed|Bleeding stopped|Dream removed|Debuffs halved!|.+ removed)$/, u => { ufxGlitter(u, '#9fffd0'); return true; }],
    // Diebstahl
    [/(stolen|plundered)!$/, u => { ufxGlitter(u, '#d49aff'); return true; }],
    // Status-Zaehler
    [/^[+−-]?\d+ (Marks?|Hex|Momentum|Depth|Sanity|Cheer|Boo)$/, (u, m) => { ufxPulse(u, m[1] === 'Hex' ? ['hex', 'hexed', 'hexer'] : keyOf(m[1].replace(/s$/, ''))); return true; }],
    [/^(?:\+\d+ |−?\d+ |-?\d+ )?Corruption(?: \d+ this round| back to \d+)?$/, u => { ufxPulse(u, 'corruption', '#b06bff'); return true; }],
    [/^Bleed ×2 → \d+$/, u => { ufxPulse(u, 'bleed', '#ff6a6a'); return true; }],
    [/^Poison \+\d+%$/, u => { ufxPulse(u, ['toxamp', 'poison'], '#7ad84a'); return true; }],
    [/^Max HP −\d+%$/, u => { ufxPulse(u, ['reservoir'], '#ffe08a'); return true; }],
    [/^Bulwark \d+%$/, u => { ufxPulse(u, 'bulwark', '#7fb0ff'); return true; }],
    [/^Aegis \d+$/, u => { ufxPulse(u, 'aegis', '#7fb0ff'); return true; }],
    [/^Counter(?:strike)? \+\d+$/, u => { ufxPulse(u, ['gcounter', 'counter'], '#ffd070'); return true; }],
    [/^(Hawk|Marked): \+\d+ Strength$/, u => { ufxPulse(u, ['strength', 'power'], '#ff8a5a'); return true; }],
    [/^Bear Spirit −\d+$/, u => { ufxRing(u, '#7fb0ff'); return true; }],
    [/^Thorns consumed$/, u => { ufxPulse(u, 'thorns', '#c8e0a0'); return true; }],
    [/^Hangover → .+$/, u => { ufxRing(u, '#d8b070'); return true; }],
    [/^Turn ends$/, () => true],
    [/^\d+ discarded$/, () => true],
    // Diener (Eldritch): Zahl steht auf dem Diener, Symbol pulsiert
    [/^Servants \+\d+$/, u => { pulseServants(u); return true; }],
  ];
  window.UFX = {ufxPulse, ufxRing, ufxGlitter, ufxEnergy, pulseServants, keyOf};   // fuer floatfx2.js
  let _svRe = null;
  const _ftf = floatText;
  floatText = function(u, t, cls){
    try {
      if(!PREVIEW && u){
        const s = String(t);
        for(const [re, fn] of RULES){ const m = re.exec(s); if(m && fn(u, m, cls, _ftf)) return; }
        if(!_svRe) _svRe = new RegExp('^(?:' + SV_NAMES() + ')(?: \\+\\d+|: next attack \\+\\d+%)$');
        if(_svRe.test(s)){ pulseServants(u); try { ufxPulse(u, 'mutation', null); } catch(e){} return; }
      }
    } catch(e){ console.error(e); }
    return _ftf.apply(this, arguments);
  };
}
