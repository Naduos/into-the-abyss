/* ===== 11.12. Grafik: Symbole fuer alle aelteren Gems ohne eigenes Motiv (79 Typen, Grund- und Klassen-Gems) =====
   Bauart wie gem_icons_1211.js: Grundform von gemSVG (Fuellung = GEM_TYPES[k].color, Rand = Stufenfarbe, Prismatic-Fassung aus prismatic.js)
   plus Motiv auf dem Stein (Mitte 20/17, scale .8, dunkle Kontur #160a1c, ein dezenter Glanzstrich), nur ab 20 px.
   Gilt fuer alle Stufen und Fleeting, ueberall wo gemSVG zeichnet (Beutel, Belohnung, Shop, Fusion, Golem, Pawnbroker, Glossar, Tooltips).
   Runen (g.rune) bleiben unberuehrt. Jedes Motiv kommt nur einmal vor (auch nicht doppelt zu Lucky/Reverie/Twin Blade/Virulent/1209/1209b/1211). */
const GIO_O = '#160a1c';
const GIO_G = (b, y = 17) => `<g transform="translate(20 ${y}) scale(.8)" stroke="${GIO_O}" stroke-width="1" stroke-linejoin="round" stroke-linecap="round">${b}</g>`;
const GIO_L = (d, c, w = 2) => `<path d="${d}" stroke="${GIO_O}" stroke-width="${w + 2}" fill="none"/><path d="${d}" stroke="${c}" stroke-width="${w}" fill="none"/>`;
const GIO_H = d => `<path d="${d}" stroke="#fff" stroke-width=".8" fill="none" opacity=".55"/>`;
const GIO_S = (x, y, r, c) => `<path d="M${x} ${y - r}L${x + r * .28} ${y - r * .28}L${x + r} ${y}L${x + r * .28} ${y + r * .28}L${x} ${y + r}L${x - r * .28} ${y + r * .28}L${x - r} ${y}L${x - r * .28} ${y - r * .28}Z" fill="${c}" stroke-width=".7"/>`;
const GIO_DROP = (x, y, s, c) => `<path d="M${x} ${y - 4 * s}C${x + 1.6 * s} ${y - 1.8 * s} ${x + 2.6 * s} ${y - .4 * s} ${x + 2.6 * s} ${y + 1 * s}A${2.6 * s} ${2.6 * s} 0 0 1 ${x - 2.6 * s} ${y + 1 * s}C${x - 2.6 * s} ${y - .4 * s} ${x - 1.6 * s} ${y - 1.8 * s} ${x} ${y - 4 * s}Z" fill="${c}" stroke-width=".8"/>`;
const GEM_MOTIF_OLD = {
  /* ---- Grund-Gems ---- */
  poison: GIO_G(`<path d="M0-10.5C3-5.5 7.2-1.6 7.2 3A7.2 7.2 0 0 1-7.2 3C-7.2-1.6-3-5.5 0-10.5Z" fill="#5ac81e"/>`
    + `<circle cx="-2.2" cy="3" r="2" fill="#d8ffb0"/><circle cx="2.6" cy="5.4" r="1.2" fill="#d8ffb0" stroke-width=".8"/><circle cx="2" cy="-.6" r=".9" fill="#d8ffb0" stroke-width=".7"/>`
    + GIO_H('M-4.4 0Q-4 -3-2-5.6')),
  damage: GIO_G(`<path d="M-2.8-9.5H2.8V-2.8H9.5V2.8H2.8V9.5H-2.8V2.8H-9.5V-2.8H-2.8Z" fill="#fff1d8"/><path d="M-2.8 2.8H2.8V9.5H-2.8Z" fill="#ffc890" stroke="none"/>` + GIO_H('M-1.4-8V-3.6')),
  protection: GIO_G(`<path d="M0-10.5L8.4-7.2V-.4C8.4 4.8 4.4 8.6 0 10.8C-4.4 8.6-8.4 4.8-8.4-.4V-7.2Z" fill="#a8d0ff"/>`
    + `<path d="M0-8.2V8.4C3.4 6.6 6.2 3.6 6.2-.4V-5.6Z" fill="#2c6cd0" stroke="none"/><path d="M0-10.5V10.8" stroke-width="1"/>` + GIO_H('M-6.6-5.4V-.6')),
  knowledge: GIO_G(`<path d="M0-4.6C-3-7-7-7-10.4-5.8V6.4C-7 5.2-3 5.2 0 7.4Z" fill="#fff6dc"/><path d="M0-4.6C3-7 7-7 10.4-5.8V6.4C7 5.2 3 5.2 0 7.4Z" fill="#eedaa8"/>`
    + `<path d="M-8.4-3.2Q-5-4.2-2-2.6M-8.4 0Q-5-1-2 .6M-8.4 3.2Q-5 2.2-2 3.8M2-2.6Q5-4.2 8.4-3.2M2 .6Q5-1 8.4 0" stroke="#8a6a3a" stroke-width=".8" fill="none"/>`, 18),
  radius: GIO_G(GIO_L('M-9.6-3.4A10 10 0 0 1-9.6 3.4M9.6-3.4A10 10 0 0 0 9.6 3.4', '#fff2d8', 1.6)
    + GIO_L('M0-6A6 6 0 1 1 0 6A6 6 0 1 1 0-6', '#ffe0a0', 1.8) + `<circle r="2.6" fill="#fff"/>`),
  cuts: GIO_G(`<g transform="rotate(18)"><path d="M0-10.4L2.4-2.4L10.4 0L2.4 2.4L0 10.4L-2.4 2.4L-10.4 0L-2.4-2.4Z" fill="#eef0ff"/>`
    + `<path d="M0-10.4L2.4-2.4L0 0ZM10.4 0L2.4 2.4L0 0ZM0 10.4L-2.4 2.4L0 0ZM-10.4 0L-2.4-2.4L0 0Z" fill="#a8acd0" stroke="none"/><circle r="1.8" fill="${GIO_O}"/></g>`),
  infinite: GIO_G(GIO_L('M0 0C-2.6-4.4-9.2-4.4-9.2 0S-2.6 4.4 0 0S9.2-4.4 9.2 0S2.6 4.4 0 0', '#effffd', 2.4)),
  energy: GIO_G(GIO_L('M0-10.4V-8M0 8V10.4M-10.4 0H-8M8 0H10.4', '#fff', 1.6) + `<circle r="6.6" fill="#e6f9ff"/><circle r="3.8" fill="#2a90f0" stroke-width=".8"/>` + GIO_H('M-4.6-1.6Q-4-4-1.6-4.8')),
  haste: GIO_G(`<path d="M-10-7L-.6 0L-10 7Z" fill="#ff8a1a"/><path d="M-.6-7L8.8 0L-.6 7Z" fill="#ffb84a"/>` + GIO_H('M-8.4-3.6L-4.4-.6')),
  vampire: GIO_G(`<path d="M-9.6-8Q0-1.6 9.6-8V-4.4Q0 2.4-9.6-4.4Z" fill="#4a0010"/><path d="M-5.6-2.8L-2.4-2L-4.4 7.6Z" fill="#fff"/><path d="M5.6-2.8L2.4-2L4.4 7.6Z" fill="#fff"/>`
    + GIO_DROP(4.6, 10.2, .7, '#ff2a3e')),
  burn: GIO_G(`<path d="M0-11C3.4-6.4 8-3.4 7.2 2.8A7.2 7.2 0 0 1-7.2 2.8C-7.6-1.8-4-4-2.4-8C-1.4-5.2-.2-4.2 1-4.4C1.4-6.4.6-8.6 0-11Z" fill="#ffc23a"/>`
    + `<path d="M0-1.6C2.2.6 3.6 2.4 3.2 4.6A3.2 3.2 0 0 1-3.2 4.6C-3.4 2.4-1.6 1.2 0-1.6Z" fill="#fff4b0" stroke-width=".8"/>`),
  ice: GIO_G([0, 60, 120].map(a => `<g transform="rotate(${a})">${GIO_L('M0-9.4V9.4M-2.8-7.4L0-5L2.8-7.4M-2.8 7.4L0 5L2.8 7.4', '#fff', 1.6)}</g>`).join('') + `<circle r="1.8" fill="#bff2ff"/>`),
  lightning: GIO_G(`<path d="M2.6-11L-6.4 1.4H-.6L-3 11L6.6-2H.8L3.6-11Z" fill="#fff"/><path d="M.8-2H6.6L-3 11L-.6 1.4Z" fill="#ffd21a" stroke="none" opacity=".55"/>`),
  retaingem: GIO_G(GIO_L('M-4.8-1V-4.6A4.8 4.8 0 0 1 4.8-4.6V-1', '#dfe8f4', 2.2)
    + `<rect x="-7.4" y="-1.6" width="14.8" height="11.4" rx="2" fill="#ffcf3a"/><circle cx="0" cy="3" r="1.8" fill="${GIO_O}" stroke="none"/><path d="M-.8 3.6H.8L1.2 7H-1.2Z" fill="${GIO_O}" stroke="none"/>` + GIO_H('M-5.6 0V6.4')),
  foilgem: GIO_G(GIO_S(-2.4, 0, 8.6, '#fff') + GIO_S(6, -6.4, 3.8, '#fff3a0') + GIO_S(5.6, 6.4, 3.2, '#b8f0ff')),
  /* ---- Klassen-Gems ---- */
  holygem: GIO_G(`<path d="M0-11.4L2-8.6V-5.2H5.8L8.6-3.2L5.8-1.2H2V7.6L0 10.6L-2 7.6V-1.2H-5.8L-8.6-3.2L-5.8-5.2H-2V-8.6Z" fill="#fff1b0"/>`
    + `<path d="M2-3.2H5.8M0-1.2V7.4" stroke="#d8a030" stroke-width="1" fill="none"/>`),
  bloodgem: GIO_G(`<path d="M-7.6-8.4H7.6C7.6-1.6 4.4 1.4 0 1.4C-4.4 1.4-7.6-1.6-7.6-8.4Z" fill="#f0c050"/><ellipse cx="0" cy="-8.4" rx="7.6" ry="1.8" fill="#ff2a3e"/>`
    + `<path d="M-1.2 1.4H1.2V6.2H-1.2Z" fill="#d8a030"/><path d="M-5.6 9.6Q0 4.8 5.6 9.6Z" fill="#f0c050"/>` + GIO_H('M-5.6-5.6Q-5-2-2.6-.6')),
  glorygem: GIO_G(GIO_L('M-1.4 9.6C-7.6 7-10.4-1-6.4-9M1.4 9.6C7.6 7 10.4-1 6.4-9', '#3a8a1e', 1.2)
    + [[-8.6, 3.4, -30], [-9.4, -2, -10], [-7.8, -7, 20], [-4.6, 7.8, -60], [8.6, 3.4, 30], [9.4, -2, 10], [7.8, -7, -20], [4.6, 7.8, 60]]
      .map(([x, y, a]) => `<ellipse cx="${x}" cy="${y}" rx="1.7" ry="3.2" transform="rotate(${a} ${x} ${y})" fill="#6ad83a" stroke-width=".8"/>`).join('')
    + `<circle cx="0" cy="-1" r="2" fill="#fff4c0" stroke-width=".8"/>`),
  goldgem: GIO_G(`<path d="M-3-8.6H3L1.4-5.4C6-3.4 8.2.8 8.2 4.4C8.2 8.4 5 10.4 0 10.4C-5 10.4-8.2 8.4-8.2 4.4C-8.2.8-6-3.4-1.4-5.4Z" fill="#b8783a"/>`
    + `<path d="M-2.6-5.2H2.6" stroke="#ffe070" stroke-width="1.6"/><circle cx="0" cy="3.6" r="3.4" fill="#ffe060" stroke-width=".9"/><path d="M0 1.6V5.6" stroke-width=".9"/>` + GIO_H('M-5.6 1.6Q-6 4.4-4.6 6.8')),
  shadowgem: GIO_G(`<path d="M0-11L2.4-7.6V1.2H-2.4V-7.6Z" fill="#d4d4ec"/><path d="M0-9.6V.6" stroke="#8a8ab0" stroke-width=".8"/>`
    + `<path d="M-6.4 1.2H6.4L5.4 3.6H-5.4Z" fill="#8a5ad0"/><path d="M-1.4 3.6H1.4V8.6H-1.4Z" fill="#2a1a3a"/><circle cx="0" cy="9.8" r="1.6" fill="#8a5ad0"/>`),
  toxingem: GIO_G(`<path d="M-2.2-9H2.2V-4.4C5.2-3.4 7.4-.4 7.4 3A7.4 7.4 0 0 1-7.4 3C-7.4-.4-5.2-3.4-2.2-4.4Z" fill="#effff4"/>`
    + `<path d="M-7.1 1.6H7.1C7.2 6.6 3.6 10.4 0 10.4C-3.6 10.4-7.2 6.6-7.1 1.6Z" fill="#2ab81a" stroke="none"/><path d="M-2.2-9H2.2V-4.4C5.2-3.4 7.4-.4 7.4 3A7.4 7.4 0 0 1-7.4 3C-7.4-.4-5.2-3.4-2.2-4.4Z" fill="none"/>`
    + `<rect x="-2.8" y="-11.6" width="5.6" height="2.8" rx=".8" fill="#a86a3a"/><circle cx="-2" cy="5" r="1.1" fill="#c8ffa0" stroke="none"/><circle cx="2.4" cy="3.6" r=".8" fill="#c8ffa0" stroke="none"/>` + GIO_H('M-5 0Q-5.6 2-5 4')),
  pyregem: GIO_G(GIO_L('M-9 9L7.4 4.4M9 9L-7.4 4.4', '#8a4a1e', 2.6)
    + `<path d="M0-10.6C3-6.6 6.6-3.6 6 1.6A6 6 0 0 1-6 1.6C-6.4-2-3.4-4-2.2-7.2C-1.4-5-.4-4.2.6-4.4C1-6 .4-8 0-10.6Z" fill="#ffb02a"/>`
    + `<path d="M0-2C1.8 0 3 1.4 2.6 3.2A2.6 2.6 0 0 1-2.6 3.2C-2.8 1.4-1.4.4 0-2Z" fill="#fff0a0" stroke-width=".8"/>`),
  glaciergem: GIO_G(`<path d="M-8.6 9.4L-5.6-3.6L-2.6 9.4Z" fill="#fff"/><path d="M-2.8 9.4L0-11L2.8 9.4Z" fill="#fff"/><path d="M2.6 9.4L5.6-6L8.6 9.4Z" fill="#fff"/>`
    + `<path d="M0-11L2.8 9.4H0ZM-5.6-3.6L-2.6 9.4H-5.6ZM5.6-6L8.6 9.4H5.6Z" fill="#5ab4e8" stroke="none"/>` + GIO_L('M-10 9.4H10', '#e8f8ff', 1.2)),
  stormgem: GIO_G(GIO_L('M-9.4-8.4C-3-10 3-10 9.4-8.4M-7.4-4C-2-5.2 3-5 6.4-4M-4.4.2C-1 -.6 2.4-.4 4.6.4M-2.4 4.4C-.6 3.8 1.4 4 2.8 4.8M-.6 8.4L.8 9.6', '#3a4a8a', 2)),
  markgem: GIO_G(GIO_L('M-7 7L5.4-5.4', '#f0dcb0', 1.8)
    + `<path d="M9.4-9.4L3.2-7L7-3.2Z" fill="#fff"/><path d="M-7 7L-10.6 6.4L-9 4.2L-5.4 5.4ZM-7 7L-6.4 10.6L-4.2 9L-5.4 5.4Z" fill="#ffd84a"/>`),
  flowgem: GIO_G(GIO_L('M-9.4 5.6C-4.4 5.6-4.4-1.4 0-1.4S3.4-6.2 5.6-6.2', '#fff', 2.6) + `<path d="M4.6-10L10.4-6.2L4.6-2.4Z" fill="#fff"/>`
    + GIO_L('M-8.4 10C-4 10-3.4 4.6.8 4.6', '#cfe8ff', 1.2)),
  riftgem: GIO_G(`<path d="M-.6-11L3.4-5.6L.4-1.6L4.4 3.8L-.2 11L-2.4 4.4L-4.6 1L-1.4-4.2Z" fill="#2a0a52"/>`
    + `<path d="M-.4-8.6L1.8-5.4L-.8-1.4L2.4 3.6L-.2 8" stroke="#f0dcff" stroke-width="1.2" fill="none"/>` + GIO_S(6.4, -7, 2.4, '#fff') + GIO_S(-6.4, 6.6, 2, '#e8c8ff')),
  furygem: GIO_G(`<path d="M-6.6-5C-6.6-10.4 6.4-10.6 7.6-4.6C8.6.2 7.4 3.8 4.4 4.8H-4.4C-7.2 3.8-7.4-.6-6.6-5Z" fill="#fff0e0"/>`
    + `<path d="M-6.4-.6C-4.4-2.4-1.6-2.6 0-1" stroke-width="1" fill="none"/><rect x="-5" y="4.8" width="9.6" height="5" rx="1.2" fill="#3a6aff"/>` + GIO_H('M-4.4-6.2Q-3-8.6 0-9')),
  swiggem: GIO_G(`<path d="M-7-5H4.4V9.6H-7Z" fill="#f0b030"/>` + GIO_L('M4.4-2.2H7.6V5.8H4.4', '#d8c090', 1.8)
    + `<path d="M-8.4-5C-8.8-9.4-4.6-10.4-2.6-8.2C-.8-10.4 3.8-10 5.4-5.6C4.4-4 -7.4-3.6-8.4-5Z" fill="#fff"/><path d="M-4 -2V7M0-2V7" stroke="#c88010" stroke-width=".8"/>`),
  debtgem: GIO_G(`<circle r="8.6" fill="#ffd34a"/><circle r="6.2" fill="none" stroke="#c88a10" stroke-width="1"/><path d="M2.4-8.6L-1-2.6L2.6 1.2L-1.4 8.6" stroke="${GIO_O}" stroke-width="2.4" fill="none"/>`
    + `<path d="M2.4-8.6L-1-2.6L2.6 1.2L-1.4 8.6" stroke="#c0392b" stroke-width="1" fill="none"/>` + GIO_H('M-5.6-4Q-4-6.4-1.6-7')),
  linkgem: GIO_G(GIO_L('M-4.2-10.4V-2A4.2 4.2 0 0 0 4.2-2V-10.4M0 2.2V10.4', '#e8f4ff', 2.2)
    + GIO_L('M-8.6-7Q-10.4-4-8.6-1M8.6-7Q10.4-4 8.6-1', '#b8fff4', 1.2)),
  etchgem: GIO_G(`<g transform="rotate(40)"><rect x="-2" y="-11" width="4" height="8.6" rx="1" fill="#b8763a"/><path d="M-2.6-2.4H2.6V4.4L0 8.4L-2.6 4.4Z" fill="#e4ecf6"/><path d="M0-2.4V7" stroke="#9aa6b8" stroke-width=".8"/></g>`
    + GIO_S(-6.2, 6.4, 2.8, '#fff3a0') + GIO_S(-2.4, 9.4, 1.6, '#fff')),
  corruptgem: GIO_G(`<path d="M-9-6.6C-9-11 9-11 9-6.6V1.6C9 4.4 6.6 4.4 6.6 1.6V-1C6.6.8 4.4.8 4.4-1V6.4C4.4 9.6 1.4 9.6 1.4 6.4V-.4C1.4 1.4-1.4 1.4-1.4-.4V3C-1.4 5.6-4.4 5.6-4.4 3V-1.6C-4.4.4-6.8.4-6.8-1.6V0C-6.8 2-9 2-9 0Z" fill="#5a2a8a"/>`
    + `<circle cx="-3" cy="-5.6" r="1.6" fill="#7dff6a" stroke="none"/><circle cx="3.4" cy="-5.6" r="1.6" fill="#7dff6a" stroke="none"/>` + GIO_H('M-6.8-7.6Q-5.4-9.2-3-9.4')),
  dreamgem: GIO_G(GIO_L('M-8.6-6H1.6L-8.6 5H1.6', '#fff', 2.4) + GIO_L('M3.6-10H8.6L3.6-5.2H8.6', '#ffe8ff', 1.6) + GIO_S(6.8, 6, 2.6, '#fff3a0')),
  critgem: GIO_G(GIO_L('M-7.6 9.4L4.6-6.4', '#8a5a2a', 2.4)
    + `<path d="M1.6-9.6C5.6-12.4 11.6-7.4 9.6-.8L6.6-3.4L3.4-3.2L4.8-6.4Z" fill="#e8eef8"/><path d="M9.6-.8L6.6-3.4L8.4-6.6C10-5 10.4-2.8 9.6-.8Z" fill="#a8b0c8" stroke="none"/>`),
  lootgem: GIO_G(`<path d="M-8.4-1.6V-4.4C-8.4-8.6 8.4-8.6 8.4-4.4V-1.6Z" fill="#d88a32"/><path d="M-8.4-1.6H8.4V9H-8.4Z" fill="#a85a1a"/>`
    + `<path d="M-1.6-7.6H1.6V9H-1.6Z" fill="#ffd34a"/><rect x="-2.2" y="-1.6" width="4.4" height="3.6" rx=".6" fill="#ffd34a"/>`
    + `<path d="M0-12.4L2.4-10.4L0-8L-2.4-10.4Z" fill="#5ad8ff" stroke-width=".8"/>`, 18),
  blightgem: GIO_G(`<path d="M-8.4 8.4C-8.4-2.4-.4-9.4 9-9.4C9-.4 2 8.4-8.4 8.4Z" fill="#c8b040"/><path d="M-8.4 8.4L5.6-5.6M-3.6 3.6L-3.6-2.4M.6-.6L5-.8" stroke-width="1" fill="none"/>`
    + `<circle cx="3.4" cy="2.6" r="1.6" fill="#6a4a1a" stroke="none"/><circle cx="-1" cy="-4" r="1.2" fill="#6a4a1a" stroke="none"/>` + GIO_DROP(7, 7.4, .8, '#7cff3a')),
  claritygem: GIO_G(GIO_L('M2.6 2.6L8.4 8.4', '#8a5a2a', 3) + `<circle cx="-2" cy="-2" r="6.4" fill="#e8fbff"/><circle cx="-2" cy="-2" r="6.4" fill="none" stroke="#e0b040" stroke-width="1.4"/>`
    + `<circle cx="-2" cy="-2" r="7.4" fill="none"/>` + GIO_H('M-5.6-3.4Q-5-5.6-3-6')),
  puritygem: GIO_G(`<path d="M0 6C-4.4 4.4-9 .6-10-4.4C-5.6-4.6-1.6-1.6 0 6Z" fill="#ffc8e4"/><path d="M0 6C4.4 4.4 9 .6 10-4.4C5.6-4.6 1.6-1.6 0 6Z" fill="#ffc8e4"/>`
    + `<path d="M0-10.6C3.4-6.6 3.6-1 0 6C-3.6-1-3.4-6.6 0-10.6Z" fill="#fff"/>` + GIO_L('M-6.6 9H6.6', '#5ad89a', 1.4)),
  distortgem: GIO_G(GIO_L('M0 0C0-2.2 3-2.2 3 0C3 3-1 4.2-3.4 2C-6.4-.8-3.6-6.2 1-6.2C6.2-6.2 8.4-.8 6.4 3.4C4.2 8.4-4 9.6-8.6 4.4', '#fff', 2)),
  depthgem: GIO_G(`<circle r="8.8" fill="#eef4fa"/><path d="M-6.2 4.4A7.4 7.4 0 0 1 6.2 4.4" stroke="none" fill="none"/>`
    + `<path d="M-6.4-3.6L-5-2.8M0-7.2V-5.6M6.4-3.6L5-2.8M-7.4 1.4H-5.8M7.4 1.4H5.8" stroke="#1a5a9a" stroke-width="1.2" fill="none"/>`
    + `<path d="M0 1.4L5-4.6" stroke="${GIO_O}" stroke-width="2.8"/><path d="M0 1.4L5-4.6" stroke="#e8302a" stroke-width="1.4"/><circle cx="0" cy="1.4" r="1.8" fill="#1a5a9a"/><path d="M-3.4 6H3.4" stroke="#1a5a9a" stroke-width="1.4"/>`),
  summongem: GIO_G(GIO_L('M0-9A9 9 0 1 1 0 9A9 9 0 1 1 0-9M0-8.4L7.3 4.2H-7.3Z', '#effffd', 1.3) + `<circle r="2.2" fill="#3ac8e0" stroke-width=".9"/>`),
  bleedgem: GIO_G(GIO_L('M-8-7.4L7.4 1.6', '#ffd0d4', 2.6) + GIO_DROP(-3, 3.6, 1, '#ff2a3e') + GIO_DROP(3.4, 7.4, .85, '#ff2a3e')),
  ragegem: GIO_G([0, 90, 180, 270].map(a => `<g transform="rotate(${a})">${GIO_L('M-1.8-9Q-1.8-1.8-9-1.8', '#fff', 2.2)}</g>`).join('')),
  naturegem: GIO_G(`<path d="M-1.6 2H1.6L2.4 10.4H-2.4Z" fill="#8a5a2a"/><circle cx="-4.4" cy="-1.4" r="4.6" fill="#2a9a3a"/><circle cx="4.4" cy="-1.4" r="4.6" fill="#2a9a3a"/>`
    + `<circle cx="0" cy="-5.6" r="5.4" fill="#3ab84a"/>` + GIO_H('M-3.4-7.6Q-2-9.6.4-9.6')),
  spiritgem: GIO_G(`<path d="M0-10.6C6.4-6.6 8.4 1 5.4 6C3.4 9.4-3 9.4-5.4 6.4C-7.6 3.2-6.6-1.2-3.4-3.4C-3.2-.4-1.4 1 0 .2C-1.2-3.2.8-6.4 0-10.6Z" fill="#e8fff8"/>`
    + `<circle cx="-1.8" cy="3.6" r="1.1" fill="${GIO_O}" stroke="none"/><circle cx="2.4" cy="3.6" r="1.1" fill="${GIO_O}" stroke="none"/>`),
  wildgem: GIO_G(`<path d="M0 .6C3.6.6 6.6 4.4 5.4 7.4C4.6 9.4 2 9 0 8.4C-2 9-4.6 9.4-5.4 7.4C-6.6 4.4-3.6.6 0 .6Z" fill="#fff4e0"/>`
    + [[-7.4, -1.6, 2], [-3, -6.6, 2.2], [3, -6.6, 2.2], [7.4, -1.6, 2]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 1.3}" fill="#fff4e0" stroke-width=".9"/>`).join('')),
  halogem: GIO_G(`<ellipse cx="0" cy="-2" rx="9" ry="3.6" fill="none" stroke="${GIO_O}" stroke-width="4.4"/><ellipse cx="0" cy="-2" rx="9" ry="3.6" fill="none" stroke="#fff2a0" stroke-width="2.4"/>`
    + GIO_L('M-4 5L-5.6 8.6M0 5.6V9.6M4 5L5.6 8.6', '#ffd24a', 1.2)),
  dawngem: GIO_G(`<path d="M-7 4.4A7 7 0 0 1 7 4.4Z" fill="#ffa030"/>` + GIO_L('M0-9V-5.4M-7.4-6.2L-5.2-3.8M7.4-6.2L5.2-3.8', '#fff3b0', 1.4)
    + GIO_L('M-10.2 4.4H10.2M-6 8.2H6', '#fff', 1.4)),
  wrathgem: GIO_G(`<path d="M-1 4C-5.6 3.6-10.4-.4-11-8C-8.6-5.6-6.6-5.4-5.4-7.4C-4.6-4-3-2.6-1.4-3.6Z" fill="#ffcf3a"/><path d="M1 4C5.6 3.6 10.4-.4 11-8C8.6-5.6 6.6-5.4 5.4-7.4C4.6-4 3-2.6 1.4-3.6Z" fill="#ffcf3a"/>`
    + `<path d="M-2.6-1.6Q-6.4-1.6-8.4-5M2.6-1.6Q6.4-1.6 8.4-5" stroke="#e8501a" stroke-width="1" fill="none"/><path d="M0-6.4C2.2-3.4 3 0 1.6 2.6Q0 4.6-1.6 2.6C-3 0-2.2-3.4 0-6.4Z" fill="#ff5a1a"/>`),
  aegisgem: GIO_G(`<circle r="9" fill="#f0c050"/><circle r="6.2" fill="#fff3c8"/><path d="M0 4.4C-1.8 2.8-4 1.2-4-1.2A2 2 0 0 1 0-1.8A2 2 0 0 1 4-1.2C4 1.2 1.8 2.8 0 4.4Z" fill="#ff4a5a" stroke-width=".9"/>`
    + GIO_H('M-7-2Q-6.4-5.6-3.6-7')),
  zealgem: GIO_G(`<path d="M-2.4-10H2.4L1.4 3.2H-1.4Z" fill="#fff"/><circle cx="0" cy="7.4" r="2.2" fill="#fff"/>` + GIO_L('M-6.4-6.4Q-9-2-6.4 2.4M6.4-6.4Q9-2 6.4 2.4', '#ffe070', 1.4)),
  countergem: GIO_G(GIO_L('M6.4 9V-1A5.4 5.4 0 0 0-4.4-1V2.6', '#fff', 2.4) + `<path d="M-8.4 1.6H-.4L-4.4 7.6Z" fill="#fff"/>` + GIO_S(7.2, -8, 2.6, '#ffe070')),
  arenagem: GIO_G(`<path d="M-10 9.6V-3.6Q0-9.6 10-3.6V9.6Z" fill="#f4cc96"/>`
    + `<path d="M-7.6-.4H-5.2V2.4H-7.6ZM-3.6-1.2H-1.2V2H-3.6ZM1.2-1.2H3.6V2H1.2ZM5.2-.4H7.6V2.4H5.2ZM-7.6 5H-5.2V9.6H-7.6ZM-3.6 5H-1.2V9.6H-3.6ZM1.2 5H3.6V9.6H1.2ZM5.2 5H7.6V9.6H5.2Z" fill="#7a3a14" stroke="none"/>`
    + `<path d="M-10 3.6H10" stroke-width="1"/>`),
  snipergem: GIO_G(GIO_L('M0-6.8A6.8 6.8 0 1 1 0 6.8A6.8 6.8 0 1 1 0-6.8M0-10.6V-3M0 3V10.6M-10.6 0H-3M3 0H10.6', '#fff', 1.6) + `<circle r="1.8" fill="#ff2a2a"/>`),
  galegem: GIO_G(GIO_L('M-10-4.4H2.4A3 3 0 1 0-.6-7.4M-10 .8H6.4A3 3 0 1 1 3.4 3.8M-8 6H-.4', '#fff', 1.8)),
  surgegem: GIO_G(`<path d="M-10 9.4C-9 1-3.6-8.4 4.4-9.4C8.6-9.8 10.4-6.6 9-4.4C7.4-6.6 3.6-5.6 3.6-2.4C3.6 1 7 2 8.4.6C8 5 4 9.4-1 9.4Z" fill="#e8fbff"/>`
    + `<path d="M-6 6.6C-4.6.6-1.4-4.4 2-6" stroke="#2a8ad8" stroke-width="1.2" fill="none"/>`),
  runegem: GIO_G(`<path d="M-6.4-9.6C-1-11.4 5-10.6 7.4-7.6C9 -2 8.6 5 6.6 9.4C2 10.6-3.4 10.6-7.6 8.8C-9-2-8.6-6.6-6.4-9.6Z" fill="#b6aec8"/>`
    + GIO_L('M-2.2-6.6V7.4M-2.2-6.6L3.6-3.2L-2.2 0L3.6 6.4', '#f0e0ff', 1.6)),
  foldgem: GIO_G(`<path d="M-7.4-10.4H3L8-5.4V10.4H-7.4Z" fill="#fff"/><path d="M3-10.4V-5.4H8Z" fill="#c8b6ff"/>`
    + `<path d="M-4.4 3.6L4.4-5" stroke="#7a5aff" stroke-width="1" stroke-dasharray="1.6 1.4" fill="none"/>`
    + `<path d="M-4.6 8.2H4.6" stroke="#7a5aff" stroke-width="1.2"/>`),
  bellgem: GIO_G(`<path d="M-7.4 5C-7.4-.4-6.2-7.6 0-7.6C6.2-7.6 7.4-.4 7.4 5L9.2 6.4V8H-9.2V6.4Z" fill="#e89a2a"/><circle cx="0" cy="9.6" r="1.8" fill="#8a4a10"/>`
    + `<circle cx="0" cy="-9" r="1.4" fill="#e89a2a" stroke-width=".8"/>` + GIO_H('M-4.6 2.4Q-4.6-3.4-2-5.4')),
  tipsygem: GIO_G(`<path d="M-8.4-8.4H8.4L0 1.4Z" fill="#fff"/><path d="M-6-5.6H6L0 1.4Z" fill="#ff6aa8" stroke="none"/><path d="M-8.4-8.4H8.4L0 1.4Z" fill="none"/>`
    + `<path d="M0 1.4V8.4" stroke-width="2.6"/><path d="M0 1.4V8.4" stroke="#fff" stroke-width="1"/><path d="M-4.4 9.6H4.4" stroke-width="2.6"/><path d="M-4.4 9.6H4.4" stroke="#fff" stroke-width="1"/>`
    + `<circle cx="4" cy="-9.4" r="2" fill="#7ac83a" stroke-width=".8"/><path d="M4-9.4L7.6-12" stroke-width=".8"/>`),
  collectgem: GIO_G([6.6, 2, -2.6].map(y => `<path d="M-7.4 ${y}V${y + 2.6}A7.4 2.6 0 0 0 7.4 ${y + 2.6}V${y}" fill="#e0a020"/><ellipse cx="0" cy="${y}" rx="7.4" ry="2.6" fill="#ffd84a"/>`).join('')
    + `<path d="M0-4.2V-1" stroke="#c88010" stroke-width="1.2"/>` + GIO_S(-7, -8, 2.4, '#fff')),
  paybackgem: GIO_G(`<path d="M-10 7C-7.4-3-1.4-8.4 7.4-9.4C9-8.6 9.4-7 8.4-5.8C1.4-4.6-3.4 0-5.6 8.4C-7.4 9.4-9.6 8.8-10 7Z" fill="#f0a050"/>`
    + GIO_L('M9.4 2.6A6 6 0 0 1 1.4 8.4', '#fff', 1.4) + `<path d="M3.4 6.2L.4 8.6L3.6 10.6Z" fill="#fff" stroke-width=".8"/>`),
  tethergem: GIO_G(GIO_L('M-4.4-3.4C.6-8 -.6 7.4 4.4 3.4', '#fff', 1.4) + `<circle cx="-6" cy="-5" r="3.4" fill="#c8fff6"/><circle cx="6" cy="5" r="3.4" fill="#c8fff6"/>`
    + `<circle cx="-6.8" cy="-5.8" r="1" fill="#fff" stroke="none"/><circle cx="5.2" cy="4.2" r="1" fill="#fff" stroke="none"/>`),
  anchorgem: GIO_G(GIO_L('M0-6.4V9M-5-3.2H5M-8.4 2.4C-7.6 7.6-3.4 9.6 0 9C3.4 9.6 7.6 7.6 8.4 2.4', '#e8f8f6', 2) + `<circle cx="0" cy="-8.6" r="2.2" fill="none" stroke="${GIO_O}" stroke-width="3.6"/><circle cx="0" cy="-8.6" r="2.2" fill="none" stroke="#e8f8f6" stroke-width="1.6"/>`),
  wardgem: GIO_G(`<circle cx="0" cy="-8" r="3" fill="#a86a3a"/><path d="M-1.6-5.4H1.6V-.4H-1.6Z" fill="#a86a3a"/><path d="M-7.4-.4H7.4V3.6H-7.4Z" fill="#5a3a20"/>`
    + `<path d="M-4.6 5.4H4.6V7.4C4.6 9 2 10.4 0 11C-2 10.4-4.6 9-4.6 7.4Z" fill="#a8ccff"/>`),
  permgem: GIO_G(`<path d="M-7.4-7.4Q-7.4-11 0-11Q7.4-11 7.4-7.4V9.6H-7.4Z" fill="#dcd2ec"/>`
    + `<path d="M-4.4-6H4.4M-4.4-2.4H4.4M-4.4 1.2H2.4M-4.4 4.8H3.4" stroke="#6a5a8a" stroke-width="1.2"/>` + GIO_H('M-5.6-7.4Q-5-9.2-3-9.6')),
  fencegem: GIO_G(GIO_L('M0-8.4V8.4M-5.4 9.6H5.4M-8.4-5.4H8.4', '#fff6d0', 1.4)
    + `<path d="M-8.4-5.4L-11 1M-8.4-5.4L-5.8 1M8.4-5.4L5.8 1M8.4-5.4L11 1" stroke-width=".9" fill="none"/>`
    + `<path d="M-11.4 1H-5.4A3 3 0 0 1-11.4 1ZM5.4 1H11.4A3 3 0 0 1 5.4 1Z" fill="#fff0b0"/><circle cx="0" cy="-8.8" r="1.4" fill="#fff6d0"/>`),
  mfdgem: GIO_G(`<path d="M-7.4-1.4C-7.4-9.4 7.4-9.4 7.4-1.4C7.4 1.6 5.6 3 4.4 3.6V7.4H-4.4V3.6C-5.6 3-7.4 1.6-7.4-1.4Z" fill="#f4f0e6"/>`
    + `<ellipse cx="-3" cy="-1.4" rx="2" ry="2.2" fill="${GIO_O}" stroke="none"/><ellipse cx="3" cy="-1.4" rx="2" ry="2.2" fill="${GIO_O}" stroke="none"/>`
    + `<path d="M0 1.4L-.9 3.4H.9Z" fill="${GIO_O}" stroke="none"/><path d="M-1.6 5V7.4M1.6 5V7.4" stroke-width=".8"/>` + GIO_H('M-5.4-3.4Q-5-6.4-2-7.4')),
  spreadgem: GIO_G(GIO_DROP(0, -3, 1.6, '#7cff3a') + GIO_L('M-2.6 4.4L-5.6 7M2.6 4.4L5.6 7', '#fff', 1.2)
    + GIO_DROP(-7.4, 9.6, .7, '#b8ff7a') + GIO_DROP(7.4, 9.6, .7, '#b8ff7a')),
  lullgem: GIO_G(GIO_L('M-8.6-1.4Q0 6.4 8.6-1.4', '#fff', 2.2) + GIO_L('M-5.4 2.6L-6.8 5.4M0 3.8V6.8M5.4 2.6L6.8 5.4', '#fff', 1.2)
    + `<path d="M-4.4-6.6Q0-9.4 4.4-6.6" stroke="#e8dcff" stroke-width="1" fill="none" opacity=".7"/>`),
  tidegem: GIO_G([-5.4, 0, 5.4].map((y, i) => GIO_L(`M-9.4 ${y}q2.35-2.6 4.7 0t4.7 0t4.7 0t4.7 0`, i === 1 ? '#bfe8ff' : '#fff', 1.6)).join('')),
  harmonygem: GIO_G(`<path d="M-3.4-7.4L8-9.6V-6.2L-3.4-4Z" fill="#fff"/><path d="M-3.4-7.4V6M8-9.6V3.8" stroke-width="2.8"/><path d="M-3.4-7.4V6M8-9.6V3.8" stroke="#fff" stroke-width="1.2"/>`
    + `<ellipse cx="-6" cy="6.4" rx="3.2" ry="2.4" transform="rotate(-20 -6 6.4)" fill="#fff"/><ellipse cx="5.4" cy="4.2" rx="3.2" ry="2.4" transform="rotate(-20 5.4 4.2)" fill="#fff"/>`),
  hypegem: GIO_G(`<path d="M-5.6-3.4L5.6-9.4V9.4L-5.6 3.4Z" fill="#fff0c8"/><path d="M-9.4-3.4H-5.6V3.4H-9.4Z" fill="#e85a1a"/><path d="M-6.6 3.4L-5 8.4H-2.4L-3.6 3.6" fill="#e85a1a"/>`
    + GIO_L('M8.6-3.4Q10-0 8.6 3.4', '#fff', 1.2) + GIO_H('M-3.4-1.6L3.6-5.4')),
  encoregem: GIO_G(`<path d="M-2.2-.6H2.2L1 9.4H-1Z" fill="#3a3a4e"/><circle cx="0" cy="-5" r="5" fill="#d8dcec"/>`
    + `<path d="M-3.6-5H3.6M0-9.4V-.6M-2.6-8.2L2.6-1.8M2.6-8.2L-2.6-1.8" stroke="#7a7e98" stroke-width=".7"/><circle cx="0" cy="-5" r="5" fill="none"/>`
    + GIO_S(7.4, -8.4, 2.6, '#fff')),
  covergem: GIO_G(`<path d="M-9-9L-5-5.4H5L9-9V3.4C9 7.8 5 10.4 0 10.4C-5 10.4-9 7.8-9 3.4Z" fill="#8a6a3a"/>`
    + `<circle cx="-3.8" cy="-.6" r="3.6" fill="#fff"/><circle cx="3.8" cy="-.6" r="3.6" fill="#fff"/><circle cx="-3.8" cy="-.6" r="1.7" fill="${GIO_O}" stroke="none"/><circle cx="3.8" cy="-.6" r="1.7" fill="${GIO_O}" stroke="none"/>`
    + `<path d="M-1.4 3.4H1.4L0 6.4Z" fill="#ffb03a" stroke-width=".8"/>`),
  nimbusgem: GIO_G(`<path d="M-6.4 3.4C-10 3.4-10.4-2.4-6.6-2.8C-6.6-7.4-.6-9-1.4-4.6C.4-8.6 6.4-7.6 6.2-3.4C10-3.4 10.4 3.4 6.4 3.4Z" fill="#fff"/>`
    + `<path d="M.6 3.4L-2.4 8H.4L-1.2 11.6L3.6 6.4H.8L2.6 3.4Z" fill="#ffd21a" stroke-width=".8"/>` + GIO_H('M-7.4.6Q-8-1-6.6-1.6')),
  relaygem: GIO_G(`<path d="M-8.6 10V-1.6A8.6 8.6 0 0 1 8.6-1.6V10H4.6V-1.4A4.6 4.6 0 0 0-4.6-1.4V10Z" fill="#ece6fa"/><path d="M-4.6-1.4A4.6 4.6 0 0 1 4.6-1.4V10H-4.6Z" fill="#7a4ae0" stroke="none"/>`
    + `<path d="M0 7.6C-1.8 6.2-3.4 4.8-3.4 3.2A1.7 1.7 0 0 1 0 2.6A1.7 1.7 0 0 1 3.4 3.2C3.4 4.8 1.8 6.2 0 7.6Z" fill="#ff6a8a" stroke-width=".8"/>` + GIO_H('M-7-2Q-6.4-6-3.4-8')),
  gategem: GIO_G(`<ellipse rx="6.6" ry="9.6" fill="#2a1260"/>` + GIO_L('M0 0C0-2 2.4-2 2.4 0C2.4 2.8-1.4 3.6-3 1.4C-4.6-1.4-2-5.4 1.4-5C4.6-4.6 5.4-.4 4.4 2.6', '#e0c8ff', 1.2)
    + `<ellipse rx="6.6" ry="9.6" fill="none" stroke="#c89aff" stroke-width="1"/>`)
};
{ const _gs = gemSVG; gemSVG = function(g, size = 16){ const r = _gs.apply(this, arguments);
    return g && !g.rune && GEM_MOTIF_OLD[g.type] && typeof r === 'string' && size >= 20 ? r.replace(/<\/svg>\s*$/, GEM_MOTIF_OLD[g.type] + '</svg>') : r; }; }
