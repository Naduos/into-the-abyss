/* ===== STANDHOEHE (23.12.): einzige Stelle fuer Hoehen-Korrekturen der Gegnerfiguren =====
   Alle Stehenden haben dieselbe Bodenlinie: Fussunterkante 5 px ueber dem Namensschild, der Schatten sitzt unter den Fuessen.
   Gemessen und geprueft mit tests/standhoehe_t.py (Regel 17d). [y, sx, sy]: y = Figur samt Schatten nach unten (px),
   sx/sy = nur der Bodenschatten im Bild (SVG-Einheiten). Schluessel = Klasse k-<key> an der Figur (Waechter: der Test meldet jede Abweichung). Wer beim Test abweicht, bekommt hier eine Zeile, nicht im Bild selbst. */
const STANDFIX = {
  b_thornwood:[3], vampire:[4], necromancer:[4], juggernaut:[5], b_colossalworm:[8, -10], b_cactuswarlord:[3], b_grimhorn:[3], b_ticktwin:[4], b_tocktwin:[4], b_conductor:[3, 0, 5],
  bramble:[4], lich:[5], b_granitetitan:[9], b_scarabqueen:[3], b_marionettist:[8, -4, -2], b_greatclock:[4], b_bellwarden:[5], b_demon:[6], b_crystalgiant:[9],
  b_bloodbloom:[0, 0, 7], b_spiritbear:[-8, 0, 12], b_khepri:[3, 0, 4], aegis:[7], boss:[0, 0, 7], b_ommathra:[14, 0, -13], b_omshard:[6, 0, -1],
  b_dewlily:[-3, 0, 2],
};
const STANDFORM = {wolf:[7], serpent:[6], bear:[5], hawk:[0]};   // Morrgan: Hoehe je Gestalt
{ const st = document.createElement('style'), rule = (sel, [y = 0, sx = 0, sy = 0]) => `#enemySide .unit${sel} .sprite>svg{translate:0 ${y}px}` + (sx || sy ? `#enemySide .unit${sel} .sprite>svg :is(svg>ellipse,[data-ea=sh]>ellipse)[fill="#000"]{translate:${sx}px ${sy}px}` : '');
  st.id = 'standfixCss'; st.textContent = Object.entries(STANDFIX).map(([k, v]) => rule('.k-' + k, v)).join('') + Object.entries(STANDFORM).map(([k, v]) => rule(`.unit[data-form=${k}]`, v)).join('') + Object.entries(STANDFORM).map(([k, v]) => rule(`.k-${k}form:not([data-form])`, v)).join('');
  document.head.appendChild(st);
  const _sf = shiftForm; shiftForm = function(e){ const r = _sf.apply(this, arguments); if(e && e.el && e.form) e.el.dataset.form = e.form; return r; }; }
