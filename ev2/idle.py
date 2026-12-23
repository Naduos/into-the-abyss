# 29.11.: Kleine Ruhe-Momente (Gimmicks) der Helden im Kampf, alle 30–60 s je Held, ohne Sound, zufällig versetzt.
# Rein optisch (Math.random), läuft nicht bei FASTFWD/PREVIEW, nicht bei toten Helden.
rep("/* ---------- Debuff-Animationen ---------- */", r"""/* ---------- Ruhe-Momente der Helden ---------- */
const IDLE = {};   // je Subklasse ein Ruhe-Clip: c30/hero_rev/hook.js
// Taktgeber: immer nur EIN Held auf einmal, gleichmäßig verteilt. Jeder Held kommt im Schnitt alle ~45 s dran;
// der Abstand zwischen zwei Ruhe-Momenten ist daher ~45 s / Anzahl Helden (±35 %, mindestens 6 s). Dran ist, wer am längsten gewartet hat.
function idleTick(st, list){
  const now = performance.now(), L = list.filter(h => h && !h.dead && h.el && h.el.isConnected && IDLE[h.spec]);
  if(!L.length) return;
  const gap = () => Math.max(6000, 55000 / L.length * (0.65 + Math.random() * 0.7));   // jeder Held etwa einmal pro Minute
  if(!st.next){ st.next = now + 5000 + Math.random() * 7000; return; }
  if(now < st.next) return;
  st.next = now + gap();
  L.forEach(h => { if(h._idleLast == null) h._idleLast = now - Math.random() * 20000; });
  const srt = L.slice().sort((x, y) => x._idleLast - y._idleLast), h = srt[L.length > 2 && Math.random() < .35 ? 1 : 0];   // meist der, der am längsten wartet – manchmal der zweite, damit keine feste Reihenfolge entsteht
  h._idleLast = now;
  const pre = new Set(h.el.children);
  try { IDLE[h.spec](h); } catch(e){ console.warn('idle', e); }
  [...h.el.children].forEach(c => { if(!pre.has(c)) c.classList.add('ax-idle'); });   // Ruhe-Effekte: bei ausgegrauten Helden mit ausgegraut
}
const IDLE_ST = {};
document.head.insertAdjacentHTML('beforeend', '<style>.unit.player.done .ax-idle{filter:grayscale(.6) brightness(.8)!important}.unit.player.idle .ax-idle{filter:brightness(.5) saturate(.55)!important}.unit.player.idle:hover .ax-idle{filter:brightness(.75) saturate(.8)!important}</style>');
setInterval(() => {
  if(gxOff() || document.hidden || !S || !inCombat() || !['hero', 'enemy'].includes(S.phase)){ IDLE_ST.next = 0; return; }
  idleTick(IDLE_ST, heroList());
}, 500);
/* ---------- Debuff-Animationen ---------- */""")

