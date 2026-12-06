/* Ablauf-Vorschau „The Fortune Engine“: 4 Züge (Paar, Nichts, Jackpot, Boom), Bild für Bild über FV.frame(t). Nur für shoot_fortune.py video. */
const FV = (() => {
const cl = x => Math.max(0, Math.min(1, x)), seg = (t, a, b) => cl((t - a) / (b - a)), ease = x => x * x * (3 - 2 * x);
const PULLS = [
  {t0:.6, rust:0, price:15, res:['coin', 'coin', 'gem'], kind:'pair', label:'Pair of Coins', sub:'+35 gold', tray:'coin'},
  {t0:5.2, rust:1, price:25, res:['card', 'crown', 'gem'], kind:'nothing', label:'Nothing', sub:''},
  {t0:9.6, rust:2, price:35, res:['crown', 'crown', 'crown'], kind:'jackpot', label:'Jackpot!', sub:'Choose 1 of 3 Legendary cards', tray:'card'},
  {t0:15.2, rust:6, price:75, res:['rust', 'rust', 'rust'], kind:'boom', label:'Boom!', sub:'Take damage equal to 15% of your max HP', note:'(später: Zug 7, Rust-Stufe 6)'}];
const T = 23.5, STOP = [1.5, 2.0, 2.5];
let prev = [3, 1, 2];
const plan = PULLS.map(p => { const from = prev.slice(), to = p.res.map((k, i) => { const cur = from[i], tgt = FORTUNE.symAt(k); return cur + (3 + i) * 12 + ((tgt - cur % 12) + 12) % 12; });
  prev = to.map(x => x % 12); return {...p, from, to}; });
const reelPos = (q, i, u) => { const s = .4, e = STOP[i], a = seg(u, s, e); let p, blur;
  if(u < s){ p = q.from[i]; blur = 0; }
  else if(a < 1){ const k = a < .8 ? a * .9 / .8 : .9 + .1 * (1 - Math.pow(1 - (a - .8) / .2, 2)); p = q.from[i] + (q.to[i] - q.from[i]) * k; blur = a < .82 ? 1 : (1 - a) / .18;
    if(q.rust >= 4 && a < .82) p = Math.floor(p * 2.5) / 2.5; }
  else { const du = u - e; p = q.to[i] + .16 * Math.sin(du * 26) * Math.exp(-du * 11); blur = 0; }
  return [p, blur]; };
const gearConf = (k, t) => { let s = ''; for(let i = 0; i < 26; i++){ const x = 300 + ((i * 97) % 700), y = -40 + k * (500 + (i * 53) % 260) - (i % 5) * 30, r = 5 + (i % 4) * 2.4, col = ['#ffe070', '#e0a845', '#fff2a8', '#d0703e'][i % 4];
  let d = ''; const n = 8; for(let j = 0; j < n; j++){ const a = j / n * Math.PI * 2, w = Math.PI / n, p = (rr, aa) => `${(Math.cos(aa) * rr).toFixed(1)} ${(Math.sin(aa) * rr).toFixed(1)}`; d += `${j ? 'L' : 'M'}${p(r, a - w * .55)}L${p(r + 2.4, a - w * .38)}L${p(r + 2.4, a + w * .38)}L${p(r, a + w * .55)}`; }
  s += `<g transform="translate(${x} ${y.toFixed(1)}) rotate(${(t * 200 + i * 40).toFixed(0)})" opacity="${(1 - cl((k - .75) / .25)).toFixed(2)}"><path d="${d}Z" fill="${col}" stroke="#1c1014" stroke-width="1.3"/><circle r="${(r * .4).toFixed(1)}" fill="#2a1a10" stroke="#1c1014"/></g>`; } return s; };
const frame = t => {
  let q = plan[0]; for(const p of plan) if(t >= p.t0 - .3) q = p;
  const u = t - q.t0, boomed = q.kind === 'boom' && u >= 2.6;
  const st = {t, rust:q.rust + (q.kind !== 'boom' && u > 4.2 ? 1 : 0), lamps:'on', reels:[0, 0, 0], blur:[0, 0, 0]};
  for(let i = 0; i < 3; i++){ const [p, b] = reelPos(q, i, u); st.reels[i] = p; st.blur[i] = b; }
  /* Hebel: Federn-Ruck (schnell runter, federt zurück) */
  st.lever = u < 0 ? 0 : u < .3 ? ease(u / .3) : u < 1 ? Math.max(0, 1 - ease((u - .3) / .5)) + Math.sin((u - .3) * 22) * .08 * Math.exp(-(u - .3) * 5) : 0;
  st.steam = u > .25 && u < 1.6 ? seg(u, .25, 1.6) : 0;
  if(u > .4 && u < 2.55) st.lamps = 'run';
  let banner = '', over = '';
  if(q.kind === 'pair' && u > 2.55){ st.brow = u < 3.6 ? 1 : 0; st.win = u < 4 ? 'pair' : 0; st.tray = [0, 1, 2].map(j => ({k:'coin', p:seg(u, 2.7 + j * .18, 3.2 + j * .18)})); }
  if(q.kind === 'nothing' && u > 2.6 && u < 3.3) st.lamps = 'off';
  if(q.kind === 'jackpot' && u > 2.55){ st.brow = 1; st.win = 'jackpot'; st.lamps = u < 4.8 ? 'gold' : 'on'; st.tray = [{k:'card', p:seg(u, 2.9, 3.5)}]; over += gearConf(seg(u, 2.6, 4.8), t); }
  if(q.kind === 'boom'){ if(u > 2.0 && u < 2.55) st.spark = 1;
    if(u >= 2.55){ st.boom = Math.min(1, seg(u, 2.55, 4.4)); if(u > 4.4){ st.wreck = 1; delete st.boom; } st.lamps = 'off'; } }
  if(u > 2.6 && u < (q.kind === 'boom' ? 9 : 4.4)) banner = q.label;
  /* Szene + Beschriftung (nur Vorschau) */
  const a = q.kind === 'boom' && u > 2.6 ? 0 : 1;
  const cap = `<div style="position:fixed;left:24px;top:20px;font:600 20px Georgia,serif;color:#ffe8b0;text-shadow:0 2px 4px #000">Pull ${plan.indexOf(q) + 1}: ${q.price} gold, Rust stage ${st.rust}${q.note ? `<div style="font:14px sans-serif;color:#c8b8a0">${q.note}</div>` : ''}</div>`;
  const bn = banner ? `<div style="position:fixed;left:0;width:470px;top:300px;text-align:center;font:700 ${q.kind === 'jackpot' ? 54 : 44}px Georgia,serif;color:${q.kind === 'boom' ? '#ff8a5a' : q.kind === 'nothing' ? '#b8a8a0' : '#ffe070'};-webkit-text-stroke:2px #1c1014;text-shadow:0 3px 6px #000;opacity:${seg(u, 2.6, 2.9).toFixed(2)}">${banner}${q.sub ? `<div style="font:600 18px sans-serif;-webkit-text-stroke:0;color:#f4e8d0;margin-top:6px">${q.sub}</div>` : ''}</div>` : '';
  document.body.innerHTML = FORTUNE.scene(st, 'stage') + `<svg viewBox="0 0 1280 720" style="position:fixed;inset:0;width:1280px;height:720px">${over}</svg>` + cap + bn;
};
return {T, frame};
})();
