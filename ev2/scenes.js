/* ---------- Szenen der neuen Events (SVG 1280×720, Zufall nur über evRand) ---------- */
const EVBG2 = {};
const ev2Svg = (defs, body) => `<svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg"><defs>${defs}
  <radialGradient id="e2Vig" cx=".5" cy=".5" r=".75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".8"/></radialGradient></defs>${body}<rect width="1280" height="720" fill="url(#e2Vig)"/></svg>`;
const ev2Trees = (R, n, y0, col, hMin, hMax) => { let s = ''; for(let i = 0; i < n; i++){ const x = R() * 1280, h = hMin + R() * (hMax - hMin), w = h * .32;
  s += `<path d="M${x.toFixed(0)} ${y0} L${(x + w * .12).toFixed(0)} ${(y0 - h * .35).toFixed(0)} L${(x - w / 2).toFixed(0)} ${(y0 - h * .35).toFixed(0)} L${x.toFixed(0)} ${(y0 - h).toFixed(0)} L${(x + w / 2).toFixed(0)} ${(y0 - h * .35).toFixed(0)} L${(x - w * .12).toFixed(0)} ${(y0 - h * .35).toFixed(0)}Z" fill="${col}"/>`; } return s; };
const ev2Motes = (R, n, col, x0 = 0, x1 = 1280, y0 = 80, y1 = 640) => { let s = ''; for(let i = 0; i < n; i++) s += `<circle class="ev-mote" cx="${(x0 + R() * (x1 - x0)).toFixed(0)}" cy="${(y0 + R() * (y1 - y0)).toFixed(0)}" r="${(1 + R() * 2).toFixed(1)}" fill="${col}" style="animation-delay:-${(R() * 9).toFixed(1)}s;animation-duration:${(6 + R() * 6).toFixed(1)}s"/>`; return s; };
const ev2Fog = (y, col, op) => `<ellipse cx="640" cy="${y}" rx="900" ry="70" fill="${col}" opacity="${op}"/>`;

/* --- Wald: Quelle unter dem ältesten Baum --- */


/* --- Wald: Blutwurzel-Altar --- */


/* --- Wald: Geisterjagd --- */


/* --- Wald: Der gefangene Hirsch --- */


/* --- Nacht: Der dunkle Handel --- */


/* --- Gipfel: Einsturzgefährdete Mine --- */


/* --- Gipfel: Gildenhaus --- */


/* --- Gipfel: Kristallriese --- */


/* --- Gipfel: Lawine --- */


/* --- Gipfel: Verlassene Waffenkammer (Schätze kommen als HTML darüber) --- */


/* ---------- Schätze der Waffenkammer (schwarz umrandet, liegen in der Szene) ---------- */
const ARMORY_ART = {
  
  
  
  
  
  
  
  
};
