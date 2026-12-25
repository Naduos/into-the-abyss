/* ===== 20.12.: Leistung mit 4 Helden (Teil 2, Messung tests/perf4h.py, Bericht docs/nachtschicht/2_bericht.md) =====
   Nur Darstellung, kein Zustand in S (koop-neutral).
   - AX.box: Masse der Figur je Bild zwischengespeichert. Funken/Effekte (AX.put) lasen sie fuer jedes Teilchen neu,
     nachdem das vorige Teilchen eingefuegt war -> ein erzwungenes Layout je Funke.
   - soulHud: renderHand ruft es fuer alle Helden auf; der Inhalt wird jetzt nur geschrieben, wenn er sich aendert
     (vorher bei jedem Aufruf innerHTML -> Stil-/Layout-Neuberechnung und Beobachter-Kette). */
{ const _box = AX.box; const C = new Map(); let raf = 0;
  AX.box = function(t){ const el = t && t.el; if(!el || PREVIEW) return _box.apply(this, arguments);
    const sp = AX.sp(t), c = C.get(el);
    if(c && c.sp === sp && el.isConnected) return Object.assign({}, c.v);
    const v = _box.apply(this, arguments); C.set(el, {sp, v});
    if(!raf) raf = requestAnimationFrame(() => { raf = 0; C.clear(); });
    return Object.assign({}, v); }; }
{ const _sh = soulHud; let tmp = null;
  soulHud = function(u, el){
    if(PREVIEW || !el || !el.querySelector) return _sh.apply(this, arguments);
    const box = el.querySelector('.soulhud'); if(!box) return _sh.apply(this, arguments);
    tmp = tmp || document.createElement('div'); tmp.innerHTML = '';
    const px = new Proxy(el, {get(t, k){ if(k === 'querySelector') return s => s === '.soulhud' ? tmp : t.querySelector(s); const v = t[k]; return typeof v === 'function' ? v.bind(t) : v; }});
    const r = _sh.call(this, u, px);
    const html = tmp.innerHTML; if(box.innerHTML !== html) box.innerHTML = html;
    return r; }; }
/* - renderHand: stats(c) wurde je Handkarte ~18x neu berechnet (makeCard, Spielbarkeit, Vorschau-Huellen; 65 Huellen je Aufruf).
     Waehrend eines renderHand-Laufs (synchron, kein Zustandswechsel) jetzt einmal je Karte; in der Vorschau-Simulation (PREVIEW) nie.
     Abschaltbar mit window.PF_NOMEMO = true (Vergleichstest tests/perf_memo_t.py).
   - Zaehler PF_RH_N: cwUiRefresh (chain_ui.js) laesst seinen Nachzuegler-Aufbau aus, wenn seitdem schon neu aufgebaut wurde.
   Beide Huellen erst nach dem Laden setzen, damit sie die aeussersten sind. */
/* - renderHand (23.12.): vergleicht per svgSig ohne hochzaehlende SVG-IDs, unveraenderte Hand bleibt stehen. Eine ausgespielte Karte ist weggeflogen
     (.playing, unsichtbar): kommt dieselbe Karte an dieselbe Stelle zurueck, muss sie neu gebaut werden. */
{ const _li = c3LimboIn; c3LimboIn = function(h, c){ try { if(!PREVIEW) for(const el of $('#hand').children) if(el._card === c) el._out = true; } catch(e){} return _li.apply(this, arguments); }; }
window.PF_RH_N = 0; window.PF_ST_HIT = 0;   /* PF_ST_HIT: Treffer im Zwischenspeicher (nur fuer die Messung) */
setTimeout(() => {
  let SM = null;
  /* stats() haengt in diesen Kontexten von globalen Schaltern ab (celtxt CEL_TXT, wrathfx WFX_RAW, wrathprev CEL_PREV, rune_core RB_SKIP):
     ohne diese Ausnahme lieferte die Hand im Wrath den rohen Wert (Sacred Flame 5 statt 15, Nutzer 20.12.). */
  const pfCtx = () => { try { return !!(CEL_TXT || WFX_RAW || CEL_PREV || RB_SKIP); } catch(e){ return true; } };
  const _st = stats;
  stats = function(c){
    if(!SM || arguments.length > 1 || !c || typeof c !== 'object') return _st.apply(this, arguments);
    if(pfCtx()) return _st.apply(this, arguments);                                   // 20.12.: Kontext-Flags (Wrath-Text, Wrath-Vergleich, Vorschau, Runen-Basis) aendern stats() -> nie aus dem Zwischenspeicher
    if(PREVIEW){ SM.clear(); return _st.apply(this, arguments); }
    let v = SM.get(c); if(v === undefined){ v = _st.apply(this, arguments); SM.set(c, v); } else { window.PF_ST_HIT++; if(window.PF_CHECK) pfCheck(c, v, _st.apply(this, arguments)); } return v; };
  /* Prüfmodus (Test tests/memo_ctx_t.py): bei jedem Treffer frisch rechnen und Abweichungen mit Aufrufer sammeln (window.PF_BAD) */
  const pfSig = s => { try { return JSON.stringify(s, (k, x) => typeof x === 'function' ? 'fn' : x); } catch(e){ return '?'; } };
  function pfCheck(c, a, b){ const x = pfSig(a), y = pfSig(b); if(x === y) return;
    const L = window.PF_BAD = window.PF_BAD || []; if(L.length > 200) return;
    let d = ''; try { const A = JSON.parse(x), B = JSON.parse(y); const ks = new Set([...Object.keys(A || {}), ...Object.keys(B || {})]); d = [...ks].filter(k => JSON.stringify(A[k]) !== JSON.stringify(B[k])).map(k => k + ':' + JSON.stringify(A[k]) + '>' + JSON.stringify(B[k])).join(' ').slice(0, 300); } catch(e){}
    L.push({key:c.key, d, at:String(new Error().stack).split('\n').slice(3, 8).map(s => s.trim().replace(/\(.*?:(\d+):\d+\)/, '@$1')).join(' < ')}); }
  const _rh = renderHand;
  renderHand = function(){
    if(PREVIEW) return _rh.apply(this, arguments);
    if(SM || window.PF_NOMEMO){ const r = _rh.apply(this, arguments); window.PF_RH_N++; return r; }
    SM = new Map(); try { const r = _rh.apply(this, arguments); window.PF_RH_N++; return r; } finally { SM = null; } };
  /* 25.12.: dasselbe beim Ueberfahren einer Karte (Begriffe, HP-Schwellen, Reinigungs-Pruefung): sonst rechnen die Texte die Werte derselben Karte dutzendfach */
  const memo = f => function(){ if(SM || PREVIEW || window.PF_NOMEMO) return f.apply(this, arguments); SM = new Map(); try { return f.apply(this, arguments); } finally { SM = null; } };
  showKeywords = memo(showKeywords); c3ThrShow = memo(c3ThrShow); cpIsCleanse = memo(cpIsCleanse);
}, 0);
