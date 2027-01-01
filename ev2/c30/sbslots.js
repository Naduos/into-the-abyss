/* ===== Gemeinsamer Anschluss der Soulbinder-Karten an die allgemeine Edelstein-Kette (01.01.) =====
   Chainweaver (cw), Runebinder (rb) und Soulforger (sf) bauen ihre Karten aus Tabellen: r.lines (Textvorlagen) und r.slots (Zahlen je Variante N/U/F/FU).
   Nur der Hauptwert (dmg, block, heal) stand in stats(); Zweitwerte ("apply {1} Weak", "Prepare {1} Block") und der Kartentext liefen an allen allgemeinen Edelstein-Haken vorbei.
   Jetzt: 1) s.ax.slv = aktuelle Zahl jedes Slots, s.ax.slk = Art des Slots. gmvMap (Blood Pact, Opener, Gamble, Prismatic-Deck) und gm4Map (Bolster, Malice, Equilibrium) heben sie wie jedes andere Feld,
             Value ueber gmvValueFn. Text UND Wirkung lesen dieselbe Zahl (sbVals).
          2) Feste Zahlen im Text ("draw 1 card", "prepare 2 Energy") werden beim Laden zu Slots (SB_FIX).
          3) sbOwnText: Zeilen, die ein Edelstein im allgemeinen Kartentext ergaenzt ("Lose 5 HP."), stehen auch hier.
   Keine Werte: Dauer, Anzahl und Aufladungen von Imprints, Obergrenzen (Art null).
   Staerke von Imprints (Nutzer 01.01.2027): eigene Art 'imp' (Edge, Fortify, Mending der Karte, SB_IMP). Nur Prozent-Gems (Blood Pact, Opener, Gamble, Prismatic-Deck) heben sie, Value und Resonance nicht.
   r.imi = Slot der Staerke; rbImpPlus (Vergabe) und rbLines (Text) lesen dieselbe Zahl. Obergrenze der Imprints (RBI.max) gilt weiter. Karten ohne Staerke (Precision, Quicken, Radius, Flurry, Echo ...) bleiben gesperrt. */
const SB_IMP = {   // Karte -> [Imprint, Staerke je Variante] oder Slot-Nummer, wenn die Zahl schon in der Tabelle steht
  rb_whettingglyph:0, rb_surgeglyph:0, rb_masterpiece:0, rb_shieldsigil:['fortify', 3, 3, 3, 3], rb_mendingglyph:['mending', 2, 2, 2, 2], rb_coiledglyph:['edge', 3, 4, 3, 4], rb_deepetch:['edge', 3, 4, 3, 4], rb_rewrite:['edge', 3, 3, 3, 3],
  rb_honingstrike:['edge', 3, 3, 3, 3], rb_etchedbarrier:['fortify', 3, 3, 3, 3], rb_rallyingglyph:['edge', 3, 3, 4, 4], rb_doubledglyph:['edge', 3, 5, 3, 5], rb_glyphwall:['fortify', 3, 3, 3, 3], rb_eternalinscription:['edge', 3, 3, 3, 3]};
const SB_IMAX = {edge:9, fortify:9, mending:6};
try { if(!GMV_NAMES.imp){ GMV_NAMES.imp = ['rbGv']; GMV_TOP.imp = []; GMV_ORDER.push('imp'); GMV_NAME.imp = 'Imprint strength'; GMV_C = null; } } catch(e){ console.error(e); }
function sbImpPrep(r){ const q = SB_IMP[r.key]; if(q == null) return; if(r.fix0 == null) r.fix0 = r.slots.length;
  if(Array.isArray(q)){ r.imi = r.slots.length; r.imt = q[0]; r.slots = [...r.slots, q.slice(1)]; } else r.imi = q; }
const SB_FIX = {   // Karte -> Muster mit genau einer Zahl; jedes Muster wird ein neuer Slot (hinten angehaengt, Reihenfolge = Index)
  cw_resonantstrike:[/draw (\d+) card/], cw_threadsense:[/gain (\d+) Energy/], cw_resonantremedy:[/gain (\d+) Soul Essence/], cw_wellspringthread:[/Gain (\d+) Soul Essence/],
  cw_reckoningthread:[/Gain (\d+) Soul Essence/], cw_harmonicconvergence:[/Gain (\d+) Soul Essence/], cw_kindredbloom:[/draws (\d+) card/], cw_threadneedle:[/draws (\d+) card/],
  cw_sharedpulse:[/gains (\d+) Energy/, /^The hero gains .*draws (\d+) card/, /^If .*draws (\d+) (?:more )?card/],
  rb_etchedstrike:[/draw (\d+) card/], rb_sunderingedge:[/apply (\d+) Vulnerable/], rb_hurriedscript:[/draws (\d+) card/], rb_runicrenewal:[/draws (\d+) card/], rb_wakingglyphs:[/draw (\d+) card/], rb_codexstrike:[/Deal (\d+) more/],
  sb_sharedinsight:[/draws (\d+) card/], sf_calmstorm:[/prepare (\d+) Energy/], sf_bitterforesight:[/and (\d+) Ward/], sf_flashpoint:[/prepare (\d+) Energy/], sf_dauntingvigil:[/get (\d+) Weak/],
  sf_masterwork:[/Prepare (\d+) Block/], sf_foreseenneed:[/Prepare (\d+) Block/]};
function sbFix(r){
  const F = SB_FIX[r.key]; if(!F) return;
  r.slots = r.slots.slice(); r.lines = r.lines.slice(); r.fix0 = r.slots.length;
  for(const re of F){ const n = r.slots.length, v = [0, 0, 0, 0];
    r.lines = r.lines.map(l => { const A = [0, 1, 2, 3].map(vi => { const t = Array.isArray(l) ? l[vi] : l, m = t && re.exec(t); if(!m) return t;
        v[vi] = +m[1]; const at = m.index + m[0].indexOf(m[1]); return t.slice(0, at) + '{' + n + '}' + t.slice(at + m[1].length); });
      return Array.isArray(l) ? A : A[0]; });
    r.slots.push(v); }
}
/* Art jedes Slots aus dem Satz, in dem er steht: [Art, pro-X-Wert] (pro X: Value hebt ihn nicht, wie GMV_PER) */
function sbKinds(r, vi, skip){
  const K = r.slots.map(() => [null, false]);
  for(const l of r.lines){ const t = Array.isArray(l) ? l[vi] : l; if(!t) continue;
    t.replace(/\{(\d+)\}/g, (m, i, at) => { i = +i; if(skip && skip[i] != null) return m;
      const b = t.slice(0, at), a = t.slice(at + m.length); let k = null;
      if(/(?:max|up to|least|below|above|every)\s*$/.test(b)) k = null;
      else if(/^%/.test(a)) k = 'pct';
      else if(/^ (?:more )?damage\b/.test(a)) k = 'dmg';
      else if(/^ (?:more )?Block\b/.test(a)) k = 'block';
      else if(/^ (?:more )?HP\b/.test(a) || /\bheals? $/i.test(b)) k = 'heal';
      else if(/^ (?:more )?Soul Essence\b/.test(a)) k = 'res';
      else if(/^ (?:more )?(?:Weak|Vulnerable)\b/.test(a)) k = 'debuff';
      else if(/^ (?:more )?(?:Thorns|Empower|Ward|Strength)\b/.test(a)) k = 'buff';
      else if(/^ Energy\b/.test(a)) k = 'energy';
      else if(/^ (?:more )?cards?\b/.test(a) && /\bdraws? $/i.test(b)) k = 'draw';
      else if(/^ more\b/.test(a)) k = /\bdeals? $/i.test(b) ? 'dmg' : /\b(?:grant|gain|get)s? $/i.test(b) ? 'block' : null;
      K[i] = [k, /^[^.]*\bfor (?:each(?! of)|every)\b/.test(a)]; return m; }); }
  return K;
}
/* Tabelle vorbereiten: r.slk[Variante] = Arten; skip = Slots, die schon ein Feld in stats() sind (dmg, block, heal) */
function sbPrep(r, im){
  let skip = {}; try { const o = im ? im(r.slots.map((x, i) => 1000 + i), 0) : {}; for(const k of ['dmg', 'block', 'blockAll', 'heal', 'healAll']) if(o[k] >= 1000 && o[k] < 1100) skip[o[k] - 1000] = k; } catch(e){ skip = {}; }
  r.slm = skip; r.slk = [0, 1, 2, 3].map(vi => { const K = sbKinds(r, vi, skip); if(r.imi != null) K[r.imi] = ['imp', false]; return K; });
}
const sbAx = (r, vi) => ({slv:r.slots.map(a => a[vi]), slk:r.slk[vi]});
const sbVals = (s, r, vi) => (s && s.ax && s.ax.slv) || r.slots.map(a => a[vi]);
let SB_SLOFF = 0;   // Resonating (sbStatusScale) hebt die Slots selbst (x.r), dort nicht ueber den Katalog
function sbSlotMap(s, fn){ const x = s && s.ax, v = x && !SB_SLOFF && x.slv; if(!v || !x.slk) return false;
  let any = false; const n = v.map((a, i) => { const k = x.slk[i] && x.slk[i][0]; if(!k || !(a > 0)) return a; const q = fn(a, k, x.slk[i][1]); if(q == null) return a; any = true; return q; });
  if(any) s.ax = {...x, slv:n}; return any; }
{ const _m = gmvMap; gmvMap = function(s, kinds, fn){ const hit = _m.apply(this, arguments);
    if(s && s.ax && s.ax.slv) sbSlotMap(s, (v, k) => { if(!kinds.includes(k)) return null; if(!hit.includes(k)) hit.push(k); return gmvCap(k, v, fn(v, k)); });
    return hit; }; }
{ const _m = gm4Map; gm4Map = function(s, F, fn){ const any = _m.apply(this, arguments);
    return (s && s.ax && s.ax.slv && sbSlotMap(s, (v, k) => (F === GM4_B ? k === 'buff' || k === 'res' : F === GM4_D && k === 'debuff') ? fn(v) : null)) || any; }; }
/* Value, Resonance: +v auf jeden Schaden-, Block- und Heilwert (Schaden von Einzeltreffer-Angriffen doppelt), nicht auf pro-X-Werte */
function sbSlotAdd(s, v, one){ if(v > 0) sbSlotMap(s, (a, k, per) => per ? null : k === 'dmg' ? a + v * (one ? 2 : 1) : k === 'block' || k === 'heal' ? a + v : null); }
const sbHasVal = c => { const d = c && CARDS[c.key], r = d && ((d.cw && d.cw.r) || (d.sf && d.sf.r) || (d.rb && d.rb.r)); if(!r || !r.slk) return false; let any = false;
  const ax = sbAx(r, (c.foil ? 2 : 0) + (c.upgraded ? 1 : 0)); sbSlotMap({ax}, (a, k, per) => { if(!per && (k === 'dmg' || k === 'block' || k === 'heal')) any = true; return null; }); return any; };
/* ---------- Kartentext ---------- */
let SB_CAP = null;
const sbDesc0 = cardDesc, sbBare = l => String(l).replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/<[^>]+>/g, '').replace(/\d+(?:–\d+)?/g, '#').replace(/\bcards\b/g, 'card').replace(/\s+/g, ' ').trim();
const sbHead = t => t.replace(/ per hit| twice| # times| to ALL enemies/g, '');
function sbGenBase(c){   // allgemeine Zeilen derselben Karte ohne Edelsteine (gleiche Lage)
  const ctx = CND_CTX, cap = SB_CAP, q = SB_CAP = {L:null};
  try { sbDesc0({...c, gems:(c.gems || []).filter(g => g && g.rune)}); } catch(e){} finally { CND_CTX = ctx; SB_CAP = cap; }
  return q.L || []; }
/* L = Zeilen des allgemeinen Kartentexts; own() = eigener Text. Danach steht in L der eigene Text plus alle Zeilen, die nur wegen eines Edelsteins da sind */
/* "Draw 1 card." steht fest in der Tabelle: bei Karten, die selbst ziehen, gilt die aktuelle Zahl (Blood Pact, Opener, Gamble, Knowledge) */
const sbDrawLine = (l, s) => { if(!s) return l; const t = sbBare0(l); let m = /^Draw (\d+) cards?\.$/.exec(t); if(m) return s.draw > 0 && +m[1] !== s.draw ? `Draw <b class="up">${s.draw}</b> card${s.draw > 1 ? 's' : ''}.` : l;
  m = /^Gain (\d+) Block\.$/.exec(t); return m && s.block > 0 && +m[1] !== s.block ? l.replace(m[1], s.block).replace(/<b>(?=\d)/, '<b class="up">') : l; };   // Pluck the Thread (Foil)
const sbBare0 = l => String(l).replace(/<[^>]+>/g, '').trim();
function sbOwnText(c, L, own, s){
  if(SB_CAP && !SB_CAP.L){ SB_CAP.L = L.slice(); return; }
  const gen = L.slice(), O = own().map(l => sbDrawLine(l, s)); L.length = 0; L.push(...O);
  if(!c || !(c.gems || []).some(g => g && !g.rune)) return;
  const base = new Set(sbGenBase(c).map(l => sbHead(sbBare(l)))), head = [], add = [], dot = []; let first = true;   // first: noch keine eigene Zeile der Karte gesehen -> steht auch hier ganz oben ("Lose 5 HP.", "3 times:")
  for(const l of gen){ const t = sbBare(l), h = sbHead(t); if(!t) continue;
    if(base.has(h)){ first = false; if(/ per hit/.test(t)){ const i = O.findIndex(x => sbBare(x) === h); if(i >= 0) L[i] = l; } continue; }   // Zeile gibt es schon im eigenen Text (Flurry: "per hit")
    if(h === 'Gain # Block.' && O.some(x => sbBare(x) === 'Grant # Block.')) continue;
    if(/^Draw # card\.$/.test(h) && !(c.gems || []).some(g => g && g.type === 'knowledge') && gen.some(x => /^Opener: draw/.test(sbBare(x)))) continue;   // steht schon in der Opener-Zeile
    if(/more hero/.test(t) && O.some(x => /more hero/.test(x))) continue;
    ((first && base.size) || /^Lose # HP|^(?:# times|Twice):$/.test(t) ? head.push(l) : /^Adds |^Apply # (?:Poison|Burn|Ice)|^Heal # HP.*max/.test(t) ? dot.push(l) : add.push(l)); }
  const end = () => { const i = L.findIndex(l => /^<span class="c(?:3)?nd|vanishkw|Once per fight/.test(l)); return i < 0 ? L.length : i; };
  L.unshift(...head);
  if(add.length) L.splice(end(), 0, ...add);
  if(dot.length){ const i = L.findIndex(l => /^Deal\b/.test(sbBare(l))); L.splice(i < 0 ? end() : i + 1, 0, ...dot); }
}
const sbPlural = t => t.replace(/(<b[^>]*>(\d+)<\/b>(?: more)? card)s?\b/g, (m, a, n) => a + (+n === 1 ? '' : 's'));
/* ---------- Thousand Cuts: Karten, bei denen ein zweites Mal nichts mehr bewirkt (dieselbe gewaehlte Karte, schon verschoben, schon Primed) ----------
   Gesperrt, solange die Variante sonst nichts Wiederholbares hat (Draw, Block, Essence). Die uebrigen Karten wiederholen alles (Schleifen in C3H.sfp, cwp, rbp). 01.01.2027 */
const SB_NOCUTS = new Set(['rb_shiftsigil', 'rb_mirrorglyph', 'rb_lightenedload', 'rb_echoinscription', 'rb_wakingglyphs', 'rb_coiledglyph', 'rb_rewrite', 'rb_rallyingglyph', 'rb_doubledglyph', 'rb_gatheredglyphs', 'rb_spreadingscript', 'rb_masterpiece', 'rb_eternalinscription',
  'cw_harmonicconvergence', 'cw_perfectunion', 'cw_pluckthread']), SB_CUTSLOT = new Set(['cw_harmonicconvergence', 'rb_wakingglyphs']);
{ const _cs = canSocket; canSocket = function(c, g){ const r = _cs.apply(this, arguments); if(r || !c || !g || g.rune || g.type !== 'cuts' || !SB_NOCUTS.has(c.key)) return r;
    try { const s = stats({...c, gems:(c.gems || []).filter(x => !x || x.rune)}); if(s.draw > 0 || s.block > 0 || (SB_CUTSLOT.has(c.key) && s.ax && s.ax.slv && s.ax.slv[0] > 0)) return r; } catch(e){ return r; }
    return 'Nothing to repeat on this card'; }; }
