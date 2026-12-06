/* Ablauf-Vorschau The Conductor (Bild für Bild, cdFrame(t) setzt alles aus t) – nur für conductor_shot.py video */
(() => {
const e = S.enemies[0], hs = S.formation.map(id => S.heroes[id]).filter(Boolean); let spr = e.el.querySelector('.sprite');
let ov = document.getElementById('cdOv'); if(!ov){ ov = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); ov.id = 'cdOv'; ov.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;pointer-events:none;z-index:40;overflow:visible'; document.body.appendChild(ov); }
const hatchEl = document.createElement('div'); hatchEl.style.cssText = 'position:fixed;z-index:3;pointer-events:none;display:none'; document.body.appendChild(hatchEl);
const capEl = document.createElement('div'); capEl.style.cssText = 'position:fixed;z-index:41;pointer-events:none;display:none'; capEl.innerHTML = CONDUCTOR_FX.capSvg(); document.body.appendChild(capEl);
const head = h => { const r = (h.el.querySelector('.sprite svg') || h.el.querySelector('.sprite')).getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height * .12, r]; };
const cl = x => Math.max(0, Math.min(1, x)), seg = (t, a, b) => cl((t - a) / (b - a)), ease = x => x * x * (3 - 2 * x);
let lastSt = null, fired = {}, animT0 = new WeakMap();
const once = (k, t, at, fn) => { if(t >= at && !fired[k]){ fired[k] = 1; fn(); } };
const setSt = st => { spr = e.el.querySelector('.sprite'); const k = JSON.stringify(st); if(k !== lastSt || !spr.querySelector('.ebaAnc')){ lastSt = k; spr.innerHTML = EBA_ART.conductor(st); } };
const ui = () => { try { updateUnit(e); } catch(x){} hs.forEach(h => { try { updateUnit(h); } catch(x){} }); };
const target = hs.slice().sort((a, b) => b.hp - a.hp)[0], striker = hs[1];
window.cdFrame = t => {
  /* Zustand des Conductors */
  const hurt = t >= 13.4, st = {};
  if(hurt) st.hurt = 1;
  if(t >= 2.5 && t < 3.4) st.punch = 1;
  else if(t >= 5.0 && t < 6.0) st.duck = 1;
  else if(t >= 6.0 && t < 10.0) st.bridge = 1;
  else if(t >= 10.8 && t < 12.4) st.whistle = 1;
  if(t >= 15){ st.nocap = 1; st.nohatch = 1; }
  setSt(st);
  /* Status, Absicht, Block, HP (einmalige Sprünge) */
  once('i0', t, 0, () => { e.status = {timetable:3}; e.intent = {name:'Ticket Punch', dmg:11}; ui(); });
  once('p1', t, 2.8, () => { target.hp -= 11; target.status.vulnerable = 1; ui(); floatText(target, '-11', 'dmg'); });
  once('i1', t, 3.6, () => { e.status = {timetable:2}; e.intent = {name:'Brake Lever', dmg:16, atk:'front'}; ui(); });
  once('i2', t, 4.6, () => { e.status = {timetable:1}; e.intent = {name:'Mind your Heads!', block:16}; ui(); });
  once('b0', t, 5.1, () => { e.block = 16; ui(); });
  once('br', t, 6.2, () => { e.status = {timetable:0}; e.intent = {name:'All Aboard!', dmg:10, atk:'area'}; hs.forEach(h => h.status.lowBridge = 1); ui(); });
  once('hit', t, 8.25, () => { striker.hp -= 7; ui(); floatText(striker, '-7', 'dmg'); });
  once('bx', t, 10.0, () => { e.status = {timetable:3}; e.block = 0; hs.forEach(h => delete h.status.lowBridge); ui(); });
  once('aa', t, 11.6, () => { hs.forEach(h => { h.hp -= 10; floatText(h, '-10', 'dmg'); }); ui(); });
  once('i3', t, 12.4, () => { e.intent = {name:'Ticket Punch', dmg:11}; ui(); });
  once('hu', t, 13.4, () => { e.hp = 41; ui(); floatText(e, '-24', 'dmg'); });
  once('cp', t, 14.9, () => { const a = spr.querySelector('.ebaAnc[data-k=lens]').getBoundingClientRect(); capEl._p = [a.x - 28, a.y - 55]; const r = spr.querySelector('svg').getBoundingClientRect(); hatchEl.innerHTML = EBA_ART.conductor({hatchOnly:1}); hatchEl.style.left = r.x + 'px'; hatchEl.style.top = r.y + 'px'; hatchEl.style.display = ''; });
  once('de', t, 15.0, () => { e.hp = 0; ui(); });
  setSt(st);
  /* Hintergrund: Brücke ein/aus */
  const en = t < 6 ? 0 : t < 6.8 ? ease(seg(t, 6, 6.8)) : t < 9.6 ? 1 : 1 - ease(seg(t, 9.6, 10.4));
  document.getElementById('cdBridge').innerHTML = en > 0 ? CONDUCTOR_FX.bridgeBand(t, en) : '';
  /* Helden: Angriffsausfall des Strikers, Treffer-Ruck */
  const lunge = t >= 7.6 && t < 8.6 ? Math.sin(seg(t, 7.6, 8.6) * Math.PI) : 0;
  striker.el.querySelector('.sprite').style.translate = lunge ? `${n2(lunge * 26)}px ${n2(t > 8.2 ? (1 - seg(t, 8.2, 8.6)) * 8 : 0)}px` : '';
  const jolt = (h, a) => { const k = t >= a && t < a + .3 ? Math.sin(seg(t, a, a + .3) * Math.PI * 3) * 5 : 0; h.el.querySelector('.sprite').style.rotate = k ? `${n2(-k)}deg` : ''; };
  jolt(target, 2.8); hs.forEach(h => h !== striker && t > 11 && jolt(h, 11.6));
  /* Overlay-Effekte */
  let o = '';
  if(t >= 2.75 && t < 3.6){ const [x, y] = head(target); o += `<g>${CONDUCTOR_FX.confetti(seg(t, 2.75, 3.6), x, y + 40, 1.8)}</g>`; }
  if(t >= 8.0 && t < 9.0){ const [x, y] = head(striker); o += CONDUCTOR_FX.bridgeHit(seg(t, 8.0, 9.0), x, y); }
  if(t >= 10.9 && t < 12.6){ const xs = hs.map(h => head(h)), y = xs[0][2].y + xs[0][2].height * .45; const lr = spr.querySelector('.ebaAnc[data-k=lens]').getBoundingClientRect(); o += CONDUCTOR_FX.steamBlast(seg(t, 10.9, 12.4), Math.min(...xs.map(a => a[2].x)), lr.x - 30, y); }
  ov.innerHTML = o;
  /* Tod: Fahrtwind reißt ihn rückwärts (rechts) vom Dach, Mütze fliegt schneller und höher aus dem Bild */
  if(t >= 15){ const k = seg(t, 15, 16.6), r = spr.getBoundingClientRect();
    spr.style.transformOrigin = '50% 100%'; spr.style.translate = `${n2(k * k * 520)}px ${n2(-Math.sin(k * Math.PI) * 60 + k * k * 40)}px`; spr.style.rotate = `${n2(k * 70)}deg`; spr.style.opacity = n2(1 - seg(t, 16.2, 16.6));
    const kc = seg(t, 15, 16.4); capEl.style.display = ''; capEl.style.left = n2(capEl._p[0] + kc * 760) + 'px'; capEl.style.top = n2(capEl._p[1] - Math.sin(kc * Math.PI * .7) * 160) + 'px'; capEl.style.rotate = `${n2(kc * 540)}deg`; }
  /* Uhren: SMIL anhalten und setzen, Web-Animationen relativ zu ihrem ersten Auftreten */
  document.querySelectorAll('svg').forEach(s => { if(s.ownerSVGElement || !s.pauseAnimations) return; s.pauseAnimations(); s.setCurrentTime(t); });
  document.getAnimations().forEach(a => { if(!animT0.has(a)) animT0.set(a, t); try { a.pause(); a.currentTime = (t - animT0.get(a)) * 1000; } catch(x){} });
};
const n2 = v => (+v).toFixed(2);
})();
