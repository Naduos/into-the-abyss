/* === ENTWURF Khepri-Bosskampf: Wüsten-Hintergrund ohne Sonne, Licht folgt Khepris Sonnenuhr ===
   Nur im Khepri-Kampf: die Hintergrund-Sonne verschwindet (Khepri trägt sie selbst), Himmel/Dünen/Boden werden je Station
   weich umgefärbt (Überblendung 1,8 s). Normale Wüstenkämpfe bleiben unverändert.
   Schnittstelle (für ev2/c30/bosses2.js):
     KHEPRI_BG.enter()           zu Kampfbeginn (auch automatisch über KHEPRI_BG.sync(), wenn Khepri im Feld steht)
     KHEPRI_BG.set(stage)        stage = 'dawn' | 'zenith' | 'dusk' | 'night' | 'eclipse' (oder 0–3 / 'eclipse')
     KHEPRI_BG.leave()           nach dem Kampf (stellt die normale Wüste wieder her)
     KHEPRI_BG.sync()            liest Khepri aus S.enemies (e.sunStage oder status.eclipse) und ruft enter/set/leave – z. B. in updateUnit oder am Zugende.
   Aufbau: in die Hintergrund-SVG (#wall .abg) wird direkt hinter den Himmel eine Ebene mit 5 Himmelsverläufen gelegt (Opacity-Überblendung),
   dazu Sterne (Night/Eclipse) und ein Korona-Schimmer (Eclipse). Dünen und Boden werden über eine Multiply-Tönung (#wall/#floor) mitgefärbt. */
const KHEPRI_BG = (() => {
  const STAGES = ['dawn', 'zenith', 'dusk', 'night', 'eclipse'], T = 1.8;
  /* Himmel [oben, Mitte, Horizont], Tönung der Landschaft [Farbe, Stärke], Boden-Tönung, Sterne, Korona */
  const LOOK = {
    dawn:   {sky:['#e2785a', '#f6ae78', '#ffe2b4'], tint:['#ffe0c8', .35], floor:['#ffd8b8', .25], stars:0,   corona:0},
    'zenith': {sky:['#f2a24a', '#fcd088', '#fff2cc'], tint:['#ffffff', 0],   floor:['#ffffff', 0],   stars:0,   corona:0},   // Schlüssel in Anführungszeichen: archer_del.py streicht Zeilen, die mit „zenith: {“ beginnen
    dusk:   {sky:['#7a2a3a', '#d8582a', '#ffa050'], tint:['#ff9a6a', .55], floor:['#ff9060', .45], stars:.15, corona:0},
    night:  {sky:['#060a24', '#16224e', '#34386a'], tint:['#3a4a90', 1],   floor:['#34407a', .95], stars:1,   corona:0},
    eclipse:{sky:['#020104', '#0c0610', '#24100c'], tint:['#2a1e2c', 1],   floor:['#241a24', 1],   stars:.55, corona:1},
  };
  let on = false, cur = null;
  const wall = () => document.querySelector('#wall'), abg = () => document.querySelector('#wall .abg');
  function build(){
    const svg = abg(); if(!svg || svg.querySelector('.kbg-sky')) return;
    const NS = 'http://www.w3.org/2000/svg', g = document.createElementNS(NS, 'g'); g.setAttribute('class', 'kbg-sky');
    g.innerHTML = STAGES.map(k => { const c = LOOK[k].sky; return `<linearGradient id="kbg_${k}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${c[0]}"/><stop offset=".55" stop-color="${c[1]}"/><stop offset="1" stop-color="${c[2]}"/></linearGradient>`; }).join('')
      + `<radialGradient id="kbg_cor"><stop offset=".55" stop-color="#ff7a2a" stop-opacity="0"/><stop offset=".7" stop-color="#ff8a3a" stop-opacity=".55"/><stop offset=".85" stop-color="#ff5a1a" stop-opacity=".18"/><stop offset="1" stop-color="#ff5a1a" stop-opacity="0"/></radialGradient>`
      + STAGES.map(k => `<rect class="kbg-s" data-k="${k}" width="1280" height="470" fill="url(#kbg_${k})" style="opacity:0;transition:opacity ${T}s ease"/>`).join('')
      + `<g class="kbg-stars" style="opacity:0;transition:opacity ${T}s ease">${Array.from({length:70}, (_, i) => { const x = (i * 197) % 1280, y = (i * 83) % 250, r = .6 + (i % 4) * .35;
          return `<circle cx="${x}" cy="${y}" r="${r}" fill="#f4f0ff"><animate attributeName="opacity" values=".35;1;.35" dur="${2.4 + (i % 5) * .7}s" begin="${(i % 7) * .4}s" repeatCount="indefinite"/></circle>`; }).join('')}</g>`
      + `<g class="kbg-cor" style="opacity:0;transition:opacity ${T}s ease"><circle cx="640" cy="120" r="150" fill="url(#kbg_cor)"><animate attributeName="r" values="146;156;146" dur="4s" repeatCount="indefinite"/><animate attributeName="opacity" values=".75;1;.75" dur="3s" repeatCount="indefinite"/></circle>`
      + `<circle cx="640" cy="120" r="64" fill="none" stroke="#ffb070" stroke-width="1.2" opacity=".35"/></g>`;
    const sky = svg.querySelector('rect[fill^="url(#dSky"]') || svg.querySelector('rect');
    sky.after(g);
    /* Hintergrund-Sonne ausblenden (nur in diesem Kampf) */
    svg.querySelectorAll('circle[fill^="url(#dSun"], circle[fill="#fff4c8" i], circle[fill="#fff4c8"]')   /* 08.12.: IDs werden durch svguniq umbenannt (dSun_qN) – daher Praefix */.forEach(c => { c.style.transition = `opacity ${T}s ease`; c.style.opacity = 0; c.classList.add('kbg-sunhidden'); });
    for(const [sel, cls] of [['#wall', 'kbg-tint'], ['#floor', 'kbg-ftint']]){ const host = document.querySelector(sel); if(!host || host.querySelector('.' + cls)) continue; host.style.isolation = 'isolate';   // Tönung bleibt in #wall/#floor (Figuren, HUD, Karten unberührt)
      const t = document.createElement('div'); t.className = cls; t.style.cssText = `position:absolute;inset:0;pointer-events:none;mix-blend-mode:multiply;background:#fff;opacity:0;transition:background-color ${T}s ease,opacity ${T}s ease;z-index:1`; host.appendChild(t); }
  }
  function apply(k){
    const L = LOOK[k], svg = abg(); if(!svg) return;
    svg.querySelectorAll('.kbg-s').forEach(r => r.style.opacity = r.dataset.k === k ? 1 : 0);
    const st = svg.querySelector('.kbg-stars'), co = svg.querySelector('.kbg-cor'); if(st) st.style.opacity = L.stars; if(co) co.style.opacity = L.corona;
    const t = document.querySelector('#wall .kbg-tint'), f = document.querySelector('#floor .kbg-ftint');
    if(t){ t.style.backgroundColor = L.tint[0]; t.style.opacity = L.tint[1]; } if(f){ f.style.backgroundColor = L.floor[0]; f.style.opacity = L.floor[1]; }
  }
  const norm = s => typeof s === 'number' ? STAGES[Math.max(0, Math.min(3, s))] : STAGES.includes(s) ? s : 'dawn';
  return {
    enter(stage = 'dawn'){ on = true; build(); cur = null; requestAnimationFrame(() => this.set(stage)); },
    set(stage){ if(!on) this.enter(stage); build(); const k = norm(stage); if(k === cur) return; cur = k; apply(k); },
    leave(){ on = false; cur = null; const svg = abg(); if(svg){ svg.querySelectorAll('.kbg-sky').forEach(g => g.remove()); svg.querySelectorAll('.kbg-sunhidden').forEach(c => { c.style.opacity = 1; c.classList.remove('kbg-sunhidden'); }); }
      document.querySelectorAll('.kbg-tint,.kbg-ftint').forEach(d => { d.parentElement.style.isolation = ''; d.remove(); }); },
    sync(){ const k = typeof S !== 'undefined' && S.enemies && S.enemies.find(e => e.key === 'b_khepri' && !e.dead);
      if(!k){ if(on) this.leave(); return; }
      const stage = k.status && k.status.eclipse ? 'eclipse' : (k.sunStage != null ? k.sunStage : 0); this.set(stage); },
    get stage(){ return cur; }, STAGES, LOOK,
  };
})();
