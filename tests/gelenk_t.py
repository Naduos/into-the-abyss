#!/usr/bin/env python3
"""Gelenkpruefung (Regel 1h): beugt ein Ellbogen oder Knie in die falsche Richtung, springt die Beugeseite um, klappt der Arm unmoeglich eng zusammen, dreht das Handgelenk zu weit?
  gelenk_t.py [spec ...|all] [--v] [--only text] [--selbst] [--bild aus.png --only text [--n 12] [--von ms --bis ms] [--linie]] [--bild aus.png --treffer]
Laedt nur die Quelldateien (hero_rev, hero_atk, card_anim), das Spiel und ein Build werden nicht gebraucht. Gemessen wird an den Punkten, die gezeichnet werden (Drehpunkte von
arm/fore/hand und thigh/shank/foot aus solve()), in 1/60-s-Schritten: Ruhe, Ruhe-Momente, Tod (hero_rev), Angriffe (hero_atk), Kartenhaltungen und Kartenangriffe (card_anim),
dazu Uebergaenge wie im Laufwerk: aus jeder Haltung zurueck in die Ruhe und aus jeder Haltung nach dem Kontakt in den Anfang jedes anderen Clips.
Winkel: 0 = gestreckt, Vorzeichen = Seite. '+' heisst Beugung im Uhrzeigersinn im Bild (Figur schaut nach rechts). Meldungen:
  SEITE    gebeugt (> 18 Grad) auf einer Seite, die fuer dieses Gelenk nicht erlaubt ist, laenger als 70 ms am Stueck. Auch mit verkuerzt gezeichnetem Arm: eine Drehung darf nur
           durchlaufen, keine Haltung auf der falschen Seite verdecken
  SPRUNG   die Seite wechselt, waehrend der Ellbogen in einem Bild mehr als 12 Einheiten springt (gegenueber der Schulter, dazu 1.5 mal der Weg der Hand in diesem Bild; beim Mischen zweier Clips darf er auch mit der Hand um die Schulter kreisen). Volle Drehung also mindestens rund 70 ms
  SPITZ    enger als moeglich zusammengeklappt (> 160 Grad), ausser der Oberarm haengt oder zeigt nach vorn (Hebung -70 bis 75): dann zeigt die Elle zum Betrachter, die Hand steht vor der Schulter
  GETRENNT Oberarm und Elle haengen am Ellbogen nicht zusammen (> 3 Einheiten) oder die Hand sitzt nicht am Ende der Elle (> 8)
  HAENGT   Oberarm seitlich gehoben (ab 85 Grad, etwa waagerecht), Ellbogen gebeugt (> 18 Grad) und der Unterarm haengt nach unten (hoechstens 40 Grad neben senkrecht), laenger als 70 ms: Vogelscheuche.
           Ein Haken oder eine Hand vor der Brust zeigt klar nach innen, eine erhobene Hand nach oben
  WECHSEL  derselbe Arm ist innerhalb eines Clips erst auf der einen, dann auf der anderen Seite deutlich gebeugt (je > 25 Grad, je mindestens 4 Bilder), auch wenn er langsam hinueberdreht
  HAND     Handgelenk mehr als 100 Grad aus der Ruhelage zur Elle gedreht (nur Figuren mit handR/handL und Eintrag HAND)
Verdeckt: liegt der Arm von Ellbogen bis Handgelenk samt Breite und Rand (DECK) ganz innerhalb der Umrisslinie eines einzelnen davor gezeichneten, voll deckenden Ausruestungsteils (Schild) in seiner Lage in diesem
Bild, zaehlt dieses Bild nicht; ragt etwas heraus, wird gemeldet wie sonst. Verdeckte Bilder unterbrechen eine Haltung nicht, die Bilder davor und danach zaehlen zusammen. Die Zahl der auffaelligen Bilder, die deshalb nicht zaehlen, steht in der Ausgabe.
Erlaubte Seiten stehen unten in SIDE, je Figur am Bild festgelegt. '*' = Vorgabe fuer Figuren in Dreiviertelansicht mit Blick nach rechts. Je Gelenk und Seite ein Bereich der Hebung
des Oberarms (0 = haengt am Rumpf herab, 90 = waagerecht nach aussen, also bildlinks fuer den Arm R und bildrechts fuer L, -90 = nach innen, 180 = senkrecht nach oben):
  Arm R '-' immer (Hand vorn oder innen). '+' nur mit seitlich gehobenem Oberarm: dann ist die Schulter nach aussen gedreht und die Faust steht ueber dem Ellbogen
  Arm L '-' (Hand vorn), aber nie mit dem Ellbogen innen vor Brust oder Gesicht. '+' = Hand vor Brust oder Bauch, Oberarm haengend bis waagerecht nach aussen
--bild zeichnet die passenden Clips als Bildbogen (eine Zeile je Clip, mit --linie Oberarm und Elle nachgezogen), damit die Seiten am Bild gegengeprueft werden.
OK = einzelne begruendete Ausnahmen (spec, Clip-Muster, Gelenk, Grund, dazu wahlweise Art der Meldung und groesste Hebung). Rueckgabe 1 bei Meldungen oder wenn keine Gelenke gefunden wurden.
Gelesen werden die Module aus dem Baum dieser Datei, mit BAUM=<ordner mit ev2/> aus einem anderen. GAME wird nur verglichen: passt der Bau nicht zu den Modulen, bricht der Test ab."""
import argparse, asyncio, glob, json, os, re, sys, time
from playwright.async_api import async_playwright
C = os.path.join(os.environ.get('BAUM') or os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'ev2/c30/'); rd = lambda p: open(p, encoding='utf-8').read() + '\n'
# Gelenk -> {Seite: [von, bis] Hebung in Grad}; bis darf ueber 180 gehen
SIDE = {'*': {'armR': {'-': [-130, 130], '+': [-40, 215]}, 'armL': {'-': [-55, 215], '+': [-95, 130]}, 'legR': {'+': [-180, 180]}, 'legL': {'+': [-180, 180]}},
        # Thornwarden, Gladiator, Barbarian stehen fast frontal: das rechte Knie zeigt nach aussen
        'templar': {'legR': {'-': [-180, 180]}}, 'gladiator': {'legR': {'-': [-180, 180]}}, 'barbarian': {'legR': {'-': [-180, 180]}},
        # Soulbinder: Chainweaver und Runebinder halten die rechte Hand in Ruhe angehoben nach aussen (Oberarm rund 40 Grad abgespreizt, Hand ueber dem Ellbogen), darum '+' schon ab 0 (Unterarm hochgeklappt, Faust vor der eigenen Schulter); beim Soulforger zeigt das rechte Knie nach aussen
        'chainweaver': {'armR': {'-': [-180, 180], '+': [-5, 210]}}, 'runebinder': {'armR': {'-': [-180, 180], '+': [0, 210]}}, 'soulforger': {'legR': {'-': [-180, 180], '+': [-180, 180]}},
  # Schuetzen, am Bild festgelegt: Vorderansicht, der Oberarm haengt schraeg nach aussen und die Elle dreht mit der Hand nach oben (Koecher, Kristall); die Hand haengt nie aussen unter dem Ellbogen
  'deadeye': {'armR': {'-': [-180, 180], '+': [-20, 210]}}, 'stormweaver': {'armR': {'-': [-180, 180], '+': [-20, 210]}},
  # Rift steht frontal: breite Hocke, beide Knie zeigen nach aussen
  'rift': {'armR': {'-': [-180, 180], '+': [-20, 210]}, 'legR': {'-': [-20, 90], '+': [-180, 180]}}}
# Figuren, deren Arme aus Gliedern laengs x bestehen (HR6.rng.bone, sx = Verkuerzung): Laenge Oberarm R, Elle R, Oberarm L, Elle L. Voller Auszug und Verkuerzung sind dort gewollt (kein SPITZ, GETRENNT erst ab 6)
BONE = {'deadeye': [24, 25, 19, 17], 'stormweaver': [24, 23, 20, 18], 'rift': [23, 21, 20, 18]}
# Die rechte Hand der Schuetzen heisst hrA/hrB (zwei Fingerhaltungen, eine davon sichtbar) statt handR: Lage des Handgelenks von der Handmitte aus, [x, y, zusaetzlich x bei hrB]. Ohne diese Angabe faende der Test ihre Hand nicht
WRIST = {'deadeye': [-9, 0, 0], 'stormweaver': [-6, 0, -3], 'rift': [0, 7, 0]}
HAND = {}
# Verdeckt: Rand in Einheiten um den gezeichneten Arm, den die Ausruestung zusaetzlich ueberdecken muss; Koerperteile und Kleidung verdecken nie im Sinn dieser Regel (der Arm steckt darin oder dahinter und gehoert dazu)
DECK = [3, r'^(all|torso|hips|chest|head|hood|cowl|coll|cape|cloak|mant|robe|coat|lap|skirt|sk|tab|loin|pt|cp|pau|belt|pouch|arm|fore|hand|elb|hr[AB]|thigh|shank|foot|knee|hair|br|lock|s\d|beard|pl\d)']
# HAENGT: Hebung des Oberarms von, bis; Unterarm hoechstens so viele Grad neben senkrecht nach unten. Unter 85 Grad ist die Haltung am Bild echt: Hand an der Huefte, Hammer oder Speer locker neben dem Koerper
HAENGT = [85, 150, 40]
# WECHSEL: zaehlt nur, wenn der Oberarm beim Wechsel mehr als so weit gehoben ist oder dabei mehr als so weit schwingt. Haengt er ruhig am Rumpf, dreht nur der Unterarm vor dem Koerper nach aussen (echte Aussendrehung);
# steht der Arm dazwischen mindestens 4 Bilder gestreckt, dreht die Schulter bei gestrecktem Arm (Schlag, Greifen): beides ist echt.
# Dritte Zahl: enger gefaltet liegt die Elle auf dem Oberarm (Faust an der Schulter, Deckung), die Seite ist dann im Bild nicht zu sehen
WECHSEL = [85, 60, 140]
# Mit Art der Meldung: nur diese ist ausgenommen, SEITE, SPRUNG usw. schlagen dort weiter an. Jeder Eintrag ist am Bild geprueft (24.12.)
OK = [('templar', r'^angriff ca_smite#0$', 'armR', 'Smite im Treffer: der Arm dreht ueber den Kopf nach vorn, zwei Bilder', 'WECHSEL'),
      ('barbarian', r'karte (reclaimblood|feastofblood)|modell death', 'legR', 'kniet auf dem rechten Knie: der Unterschenkel liegt nach hinten am Boden'),
      ('barbarian', r'angriff ca_bloodstorm#0|karte warpath', 'armR', 'Axt ueber den Kopf und herunter; Faust an die Brust und Arm oeffnen: die Schulter dreht mit', 'WECHSEL'),
      ('chainweaver', r'karte cw_tautline selbst', 'armR', 'Oberarm haengt, die Hand geht vor den Bauch', 'WECHSEL'),
      ('chainweaver', r'karte cw_wellspringthread selbst', 'armL', 'Oberarm haengt, die Hand geht vor den Bauch', 'WECHSEL'),
      ('runebinder', r'angriff ca_sb_(soullash|soulsiphon)#0|karte rb_(masterengraver|spreadingscript) selbst|karte sb_spiritveil (links|rechts|selbst)', 'armR', 'Feder vor Bart oder Bauch und erhoben neben dem Kopf: die Schulter dreht mit', 'WECHSEL'),
      ('nightfighter', r'angriff (area|bonk|notice)$', 'armR', 'Koffer ueber den Kopf und nach unten geschlagen', 'WECHSEL'),
      ('deathbringer', r'karte db2_herald', 'armL', 'Hand vor dem Bauch, dann Arm nach vorn gestreckt', 'WECHSEL'),
      ('dreamweaver', r'angriff ca_lucidnightmare#0', 'armR', 'Hand vom Mund zur Seite, Oberarm haengt', 'WECHSEL'),
      ('deadeye', r'angriff multi1|haltung r_scout', 'armR', 'Griff zum Koecher oder Visier, dann an die Sehne', 'WECHSEL'),
      ('stormweaver', r'modell fetch', 'armR', 'Griff nach hinten zum Koecher und zurueck', 'WECHSEL'),
      ('dissrapper', r'karte (drcleanver links|sf_gift_dr_def links|sgbeef|sghaters|sghook selbst)', 'armR', 'Geste vor dem Gesicht und Faust zur Seite: Aussendrehung', 'WECHSEL'),
      ('elemental', r'angriff light_multi3|karte manaflow|modell death', 'armR', 'Blitz vor dem Koerper und erhoben: Aussendrehung; Tod: der Arm sinkt', 'WECHSEL'),
      ('popidol', r'angriff (laser1|laser2|worm)|karte sgstagepres', 'armL', 'Hand in die Huefte gestemmt', 'WECHSEL'),
      ('drunkmaster', r'angriff (ca_dmwannafight#0|multi4)', 'armL', 'Kalebasse vor den Bauch gezogen, Oberarm haengt', 'WECHSEL'),
      ('drunkmaster', r'angriff (ca_hiccup#0|ca_jugtoss#0|ca_sf_gift_dm_off#0|jug|multi4|single|smash)$|karte (chaser|dmafterstrike|dmhitback|dmthief|dmx_distill|dmx_insight|dmx_stale) *$', 'armR', 'erhobene Hand, Schlag quer oder Hand in der Huefte: die Schulter dreht mit', 'WECHSEL'),
      ('knockout', r'karte (dropguard|ko_showboat|ko_strong) *$', 'armR', 'Deckung, Haken oder Faust an der Huefte: die Schulter dreht mit', 'WECHSEL'),
      ('knockout', r'karte (handwraps|ko_lastresort|ko_muscle|ko_showboat|ko_skin|ko_tricked|ko_turtle) *$|modell death', 'armL', 'Deckung, Haken oder Hand vor dem Bauch: die Schulter dreht mit; Tod: der Arm faellt', 'WECHSEL'),
      ('knockout', r'karte (ko_bigtalk|ko_round2|ko_transfer|ko_unleash) *$', 'armR', 'Faust an der Huefte und Faust aussen neben dem Koerper: der Ellbogen bleibt unten, nur der Unterarm dreht nach aussen', 'WECHSEL', 80),
      ('knockout', r'modell death', 'armR', 'Sturz, der Arm stuetzt am Boden', 'HAENGT'),
      ('gladiator', r'karte (c3_todeath|gtactical) *$', 'armR', 'Dreizack waagerecht unter dem Arm, Ellbogen zurueckgezogen', 'HAENGT'),
      ('celestial', r'karte cleansingray selbst', 'armR', 'Hand haelt den Stab vor der Brust, der Oberarm ist stark verkuerzt', 'HAENGT'),
      ('druid', r'karte (c3_sps_venom|spiritmomentum) *$|wechsel .*-> karte spiritmomentum', 'armR', 'Hand haelt den aufgestellten Stab, der Oberarm steckt unter dem Federkragen', 'HAENGT'),
      ('soulforger', r'karte sb_spiritveil (links|rechts|selbst)', 'armR', 'freie Hand vor der Schuerze, dann offen zur Seite gedreht, Oberarm haengt', 'WECHSEL')]
STUB = "var gxHealFx=()=>0,gxBlockFx=()=>0,affixDmg=(a,b)=>b,AX={sp:t=>t,sc:()=>1},ENFX=window.ENFX={P:()=>'',F:()=>'',S:()=>'',el:()=>0,mv:()=>0},HRH=null,OPT={speed:1},T=0,floatText=()=>0,slashFx=()=>0,shake=()=>0,AUDIO={sfx(){}},updateUnit=()=>0,PREVIEW=false,SPECS={},S={},stats=()=>({}),playCard=()=>0,alive=()=>[],gxDqFire=()=>0,retrigger=()=>0,ATK_FX={},heroList=()=>[],CARDS={},FASTFWD=false,trapArt=()=>'',showBlackMarket=()=>0,mine=()=>true;"
SKIP = {'hook', 'core', 'dreamweaver_snd', 'snd', 'spotlight', 'servants'}
FIRST = ['spirits']; CAF = ['core', 'props', 'templar', 'barbarian', 'gladiator', 'assassin', 'celestial', 'thief', 'deathbringer', 'dreamweaver', 'acolyte', 'tidecaller', 'chainweaver', 'runebinder', 'soulforger', 'deadeye', 'stormweaver', 'rift', 'dissrapper', 'melody', 'popidol', 'knockout', 'drunkmaster', 'nightfighter']
JS = r"""(A) => { const {spec, J, side, only, hand, bone} = A, sab = A.sab && (0, eval)(A.sab), H = HR6, val = H.val, S = HATK.SPEC[spec], figs = Object.values(H.FIG).filter(f => S ? S.fig.test(f.key) : f.key === spec), out = {err:[], figs:[], n:0, clips:0, bad:{}, used:{}, deckt:{}, eq:{}}; if(!figs.length) return out;
  const LIMB = [['armR', 'foreR', 'handR', 'sh', 'el', 'ha', 'R'], ['armL', 'foreL', 'handL', 'sh', 'el', 'ha', 'L'], ['thighR', 'shankR', 'footR', 'hip', 'kn', 'an', 'R'], ['thighL', 'shankL', 'footL', 'hip', 'kn', 'an', 'L']], NM = ['armR', 'armL', 'legR', 'legL'];
  const D = 180 / Math.PI, wr = x => ((x + 540) % 360 + 360) % 360 - 180, at = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]) * D, ROOT = ['go', 'hop', 'rr', 'rsx', 'rsy', 'gox', 'g2'];
  /* Clips sammeln */
  const LC = {}, P = CANIM.PS[spec] || {}, G = CANIM.G || {}, DF = CANIM.DEF[spec] || {}, put = (k, c) => { if(c && c.tr) LC[k] = c; };
  for(const k in (S && S.clips) || {}) if(!/^ca_/.test(k)) [].concat(S.clips[k]).forEach((c, i) => put('angriff ' + k + (i ? i : ''), c)); for(const k in P) put('haltung ' + k, P[k]); for(const k in (S && S.clips) || {}) if(/^ca_/.test(k)) [].concat(S.clips[k]).forEach((c, i) => put('angriff ' + k + '#' + i, c));
  const FK = x => { const s = {style:{}, dataset:{}, viewBox:{baseVal:{x:0, y:0, width:124, height:164}}, clientWidth:124, getBoundingClientRect:() => ({left:x, top:0, width:124, height:164, right:x + 124, bottom:164})}; return {hero:1, spec, el:{isConnected:true, querySelector:() => s, parentNode:null}}; }, h0 = FK(500);
  for(const k in DF){ const d = DF[k]; try { if(typeof d.p === 'function') for(const [n, u] of d.p.length ? [['selbst', h0], ['links', FK(300)], ['rechts', FK(700)], ['weit', FK(60)]] : [['', h0]]) { put('karte ' + k + ' ' + n, d.p(h0, u)); if(spec === 'celestial') put('karte ' + k + ' zorn ' + n, d.p({...h0, m2:{wrath:1}}, u)); } else if(d.atk && d.tr) put('karte ' + k, d); else { const b = d.p && d.p.tr ? d.p : P[d.p] || G[d.p]; if(b) put('karte ' + k, d.tr ? CANIM.more(b, d.tr) : b); } } catch(e){ out.err.push('karte ' + k + ': ' + e); } }
  const seen = new Map(); for(const k in LC){ const s = JSON.stringify(LC[k].tr) + LC[k].fn; if(seen.has(s)) delete LC[k]; else seen.set(s, k); }
  const names = Object.keys(LC).filter(k => !only || new RegExp(only).test(k)); out.clips = names.length; out.names = names;
  for(const fig of figs){ const pose = (q, ph, clip, t, st, dt) => { const c = {t:ph * fig.T, ph}; fig.breath(c, q._k == null ? 1 : q._k); for(const k in q) if(!ROOT.includes(k) && k[0] !== '_') c[k] = (c[k] || 0) + q[k]; if(clip && clip.fn) try { clip.fn(c, t); } catch(e){} const T = fig.solve(c); return st && A.tame ? H.tame(fig, T, st, dt) : T; };
    const smp = (cl, t) => { const q = {}; for(const k in cl.tr) q[k] = val(cl.tr[k], t); return q; };
    const T0 = pose({}, 0), L = LIMB.map((l, i) => { if(!T0[l[0]] || !T0[l[1]] || ![l[0], l[1]].every(k => fig.html.includes(`data-hp="${k}"`))) return null; if(bone && i < 2) return {l, nm:NM[i], W:[bone[i * 2 + 1], 0], E:[bone[i * 2], 0]}; const W = (T0[l[2]] && T0[l[2]].p) || (J && J[l[5] + l[6]]); return W ? {l, nm:NM[i], W} : null; }).filter(Boolean); if(!L.length) continue; out.figs.push(fig.key + ':' + L.map(x => x.nm).join('+'));
    const off = (A, B, q) => { const x = B[0] - A[0], y = B[1] - A[1], u = Math.max(0, Math.min(1, ((q[0] - A[0]) * x + (q[1] - A[1]) * y) / (x * x + y * y || 1))), z = (1 - u) * Math.hypot(x, y); return Math.max(Math.hypot(A[0] + x * u - q[0], A[1] + y * u - q[1]), z > 20 ? z : 0); };      // Abstand vom gezeichneten Abschnitt; er darf bis 20 Einheiten unter das naechste Teil ragen (verkuerzt gezeichneter Arm)
    const hd = (T, k) => { if(T[k] || k !== 'handR' || !A.wrist || !T.hrA) return T[k]; const h = (T.hrB && T.hrB.op > .5) ? T.hrB : T.hrA, u = T.hrB ? Math.min(1, Math.max(0, T.hrB.op || 0)) : 0, z = H.rot([A.wrist[0] + A.wrist[2] * u, A.wrist[1]], h.a || 0); return {p:[0, 0], P:[h.P[0] + z[0], h.P[1] + z[1]], a:h.a}; };      // Handgelenk aus der gezeichneten Hand
    const mea = (T, l) => { const a = T[l.l[0]], f = T[l.l[1]]; if(!a || !f || a.op === 0) return null; const K = f.P, mp = (q, r) => { const x = (r[0] - q.p[0]) * (q.sx == null ? 1 : q.sx), y = (r[1] - q.p[1]) * (q.sy == null ? 1 : q.sy), z = H.rot([x + y * Math.tan((q.k || 0) * H.R), y], q.a || 0); return [q.P[0] + z[0], q.P[1] + z[1]]; }, el = mp(a, l.E || f.p), h = hd(T, l.l[2]), W1 = mp(f, l.W), gw = h && h.P && (T0[l.l[2]] || h).p ? off(K, W1, h.P) : 0, W = gw < 3 && h && h.P && l.nm[0] === 'a' && (T0[l.l[2]] || h).p ? h.P : W1, b = wr(at(K, W) - at(a.P, K)), tor = T.torso ? T.torso.a || 0 : 0; let up = wr(90 + tor - at(a.P, K)); const f0 = l.E ? l.E[0] : Math.hypot(a.p[0] - f.p[0], a.p[1] - f.p[1]), f1 = Math.hypot(l.W[0] - f.p[0], l.W[1] - f.p[1]), sh = Math.hypot(K[0] - a.P[0], K[1] - a.P[1]) < .93 * f0 || Math.hypot(W[0] - K[0], W[1] - K[1]) < .93 * f1; return {b, sh, gap:off(a.P, el, K), gw, S:a.P, K, W, tor, up:l.l[6] === 'R' ? -up : up, h:h && l.l[2][0] === 'h' ? wr((h.a || 0) - (f.a || 0)) : null}; };   // up: Hebung nach aussen (bildlinks fuer R)
    const rest = L.map(l => mea(T0, l)); L.forEach((l, i) => { l.r = rest[i]; l.z = side[l.nm]; });
    /* Ausruestung, die einen Arm verdecken kann: je Teil die groesste voll deckende Flaeche als Vieleck in Koordinaten des Teils; dazu der Umriss des gezeichneten Unterarms samt Hand und Ellbogen */
    const box = document.createElement('div'); box.style.cssText = 'position:absolute;left:0;top:0;width:620px;height:820px'; box.innerHTML = fig.html; document.body.append(box); box.querySelectorAll('[data-hp]').forEach(e => { e.removeAttribute('transform'); e.style.animation = 'none'; e.style.transform = 'none'; });
    const shp = (k, solid) => [...box.querySelectorAll(`[data-hp="${k}"]`)].flatMap(p => { const I0 = p.getScreenCTM(); if(!I0 || Math.abs(I0.a * I0.d - I0.b * I0.c) < 1e-9) { (out.leer = out.leer || {})[k] = 1; return []; } const I = I0.inverse(); return [...p.querySelectorAll('path,rect,circle,ellipse,polygon')].filter(e => e.closest('[data-hp]') === p && !e.closest('defs,clipPath,mask,[clip-path],[mask]')).map(e => { const c = getComputedStyle(e); if(c.fill === 'none' && (solid || c.stroke === 'none')) return null; if(solid){ let o = +c.fillOpacity; for(let q = e; q !== box; q = q.parentElement) o *= +getComputedStyle(q).opacity; const u = (c.fill.match(/url\(["']?#([^"')]+)/) || [])[1], gr = u && document.getElementById(u); if(o < .99 || (gr && [...gr.querySelectorAll('stop')].some(q => +getComputedStyle(q).stopOpacity < .99))) return null; if(/m/i.test((e.getAttribute('d') || '').slice(1))) return null; }
      const M = I.multiply(e.getScreenCTM()), n = solid ? 120 : 40, len = e.getTotalLength(), sw = !solid && c.stroke !== 'none' ? parseFloat(c.strokeWidth) / 2 || 0 : 0, P = []; for(let i = 0; i < n; i++){ const q = e.getPointAtLength(len * i / n); P.push([M.a * q.x + M.c * q.y + M.e, M.b * q.x + M.d * q.y + M.f, sw]); } return P; }).filter(Boolean); });
    const area = P => Math.abs(P.reduce((z, a, i) => { const b = P[(i + 1) % P.length]; return z + a[0] * b[1] - b[0] * a[1]; }, 0)) / 2, noeq = new RegExp(A.deck[1]), EQ = {}, ORD = [...box.querySelectorAll('[data-hp]')];
    for(const k of new Set(ORD.map(e => e.dataset.hp))) if(!noeq.test(k)){ const P = shp(k, 1).sort((a, b) => area(b) - area(a))[0]; if(P && area(P) > 250) EQ[k] = {P, i:Math.min(...ORD.map((e, i) => e.dataset.hp === k ? i : 1e9))}; }
    const loc = (q, r) => { const x = (r[0] - q.p[0]) * (q.sx == null ? 1 : q.sx), y = (r[1] - q.p[1]) * (q.sy == null ? 1 : q.sy), z = H.rot([x + y * Math.tan((q.k || 0) * H.R), y], q.a || 0); return [q.P[0] + z[0], q.P[1] + z[1]]; };
    L.forEach(l => { l.eq = []; if(l.nm[0] !== 'a') return; const [aN, fN, hN] = l.l, il = Math.max(...ORD.map((e, i) => [aN, fN, hN].includes(e.dataset.hp) ? i : -1)); l.eq = Object.keys(EQ).filter(k => EQ[k].i > il); if(!l.eq.length) return; l.out = [[fN, shp(fN).flat()], [hN, shp(hN).flat()]].filter(x => x[1].length); const T1 = T0[aN], E = l.E || T0[fN].p, B = l.W, d = Math.hypot(B[0] - T0[fN].p[0], B[1] - T0[fN].p[1]) || 1; l.wd = Math.min(12, Math.max(4, ...l.out[0][1].map(p => Math.abs((B[0] - T0[fN].p[0]) * (p[1] - T0[fN].p[1]) - (B[1] - T0[fN].p[1]) * (p[0] - T0[fN].p[0])) / d + p[2]))); });
    /* Abstand zum Umriss je Teil einmal als Raster (1 Einheit) vorab: ein Punkt ist damit meist sofort entschieden (der Abstand aendert sich hoechstens so stark wie der Weg zum Rasterpunkt), nur dicht an der Grenze wird genau gerechnet */
    const dist = (V, x, y) => { let c = false, d = 1e9; for(let i = 0, j = V.length - 1; i < V.length; j = i++){ const a = V[i], b = V[j]; if((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; const ux = b[0] - a[0], uy = b[1] - a[1], u = Math.max(0, Math.min(1, ((x - a[0]) * ux + (y - a[1]) * uy) / (ux * ux + uy * uy || 1))), e = (a[0] + ux * u - x) ** 2 + (a[1] + uy * u - y) ** 2; if(e < d) d = e; } return c ? Math.sqrt(d) : -Math.sqrt(d); };
    const grid = e => { if(e.g) return e.g; const X = e.P.map(p => p[0]), Y = e.P.map(p => p[1]), x0 = Math.floor(Math.min(...X)), y0 = Math.floor(Math.min(...Y)), w = Math.ceil(Math.max(...X)) - x0 + 1, h = Math.ceil(Math.max(...Y)) - y0 + 1, D1 = new Float64Array(w * h); for(let b = 0; b < h; b++) for(let a = 0; a < w; a++) D1[b * w + a] = dist(e.P, x0 + a, y0 + b); return e.g = {x0, y0, w, h, D1}; };
    /* Umriss einmal je Bild und Teil in die Lage des Bildes bringen; ungedehnt wird stattdessen der Armpunkt in die Lage des Teils gedreht (Abstaende bleiben gleich) */
    let cT = null, cQ = {}; const lage = (T, k) => { if(cT !== T){ cT = T; cQ = {}; } if(k in cQ) return cQ[k]; const q = T[k]; if(!q || !q.P || !q.p || (q.op != null && q.op < .99) || q.sx === 0 || q.sy === 0) return cQ[k] = null; const st = (q.sx == null || q.sx === 1) && (q.sy == null || q.sy === 1) && !q.k; if(!st){ const V = EQ[k].P.map(p => loc(q, p)); return cQ[k] = (x, y, rd) => dist(V, x, y) >= rd; }
      const g = grid(EQ[k]), P = EQ[k].P, a = -(q.a || 0) * H.R, co = Math.cos(a), si = Math.sin(a); return cQ[k] = (x, y, rd) => { const u = x - q.P[0], v = y - q.P[1], X = u * co - v * si + q.p[0], Y = u * si + v * co + q.p[1], i = Math.round(X - g.x0), j = Math.round(Y - g.y0); if(i < 0 || j < 0 || i >= g.w || j >= g.h) return rd <= 0 && dist(P, X, Y) >= rd; const d = g.D1[j * g.w + i], e = Math.hypot(X - g.x0 - i, Y - g.y0 - j) + 1e-6; return d - e > rd ? true : d + e < rd ? false : dist(P, X, Y) >= rd; }; };
    const lageA = q => { const a = (q.a || 0) * H.R, co = Math.cos(a), si = Math.sin(a), t = Math.tan((q.k || 0) * H.R), sx = q.sx == null ? 1 : q.sx, sy = q.sy == null ? 1 : q.sy; return [co * sx, (co * t - si) * sy, si * sx, (si * t + co) * sy, q.P[0], q.P[1], q.p[0], q.p[1]]; };      // Lage eines Teils als Matrix, einmal je Bild
    const cover = (T, l, m) => { let M = null; for(const k of l.eq){ const inn = lage(T, k); if(!inn || !inn(m.K[0], m.K[1], l.wd + A.deck[0]) || !inn(m.W[0], m.W[1], l.wd * .6 + A.deck[0])) continue;
      if(!M) M = l.out.filter(([n]) => T[n] && T[n].P && T[n].op !== 0).map(([n, P]) => [lageA(T[n]), P]); let ok = true; for(let i = 0; ok && i < M.length; i++){ const [q, P] = M[i]; for(let z = 0; z < P.length; z++){ const x = P[z][0] - q[6], y = P[z][1] - q[7]; if(!inn(q[4] + q[0] * x + q[1] * y, q[5] + q[2] * x + q[3] * y, P[z][2] + A.deck[0])){ ok = false; break; } } } if(ok) return k; } return null; };
    /* nur Teile, hinter denen dieser Arm in Ruhelaenge ueberhaupt Platz hat (in irgendeiner Drehung) */
    L.forEach(l => { const m = mea(T0, l); l.eq = l.eq.filter(k => { const X = EQ[k].P.map(p => p[0]), Y = EQ[k].P.map(p => p[1]), c = [(Math.max(...X) + Math.min(...X)) / 2, (Math.max(...Y) + Math.min(...Y)) / 2], one = {...l, eq:[k]}; for(let a = 0; a < 360; a += 15) if(cover({...T0, [k]:{p:c, P:[(m.K[0] + m.W[0]) / 2, (m.K[1] + m.W[1]) / 2], a, op:1}}, one, m)) return true; return false; }); l.eq.forEach(k => (out.eq[k] = out.eq[k] || []).push(l.nm)); });
    const hit = (kind, l, name, t, m, x) => { const k = kind + '|' + l.nm + '|' + name, o = out.bad[k] || (out.bad[k] = {kind, limb:l.nm, name, fig:fig.key, t, n:0, w:0, m, x}); o.n++; o.mu = Math.max(o.mu == null ? -999 : o.mu, m.up); const w = Math.abs(m.b); if(w > o.w){ o.w = w; o.t = t; o.m = m; o.x = x; } };
    const seq = (name, N, get, tm) => { const prev = L.map(() => null), run = L.map(() => []), hr0 = L.map(() => []), bg = L.map(() => ({s:0, n:0, m:null, ok:[]})), ueb = /^(wechsel|abbruch)/.test(name); for(let i = 0; i <= N; i++){ const T = get(i), t = tm(i); if(!T) continue; if(sab) sab(T, i, N, H, J, L, EQ);
        L.forEach((l, j) => { const m = mea(T, l); if(!m) return; out.n++; const s = Math.sign(m.b), p = prev[j], big = Math.abs(m.b) > 18, z = l.z[s < 0 ? '-' : '+'], ok = !!z && [m.up - 360, m.up, m.up + 360].some(u => u >= z[0] && u <= z[1]), hang = l.nm[0] === 'a' && m.up > -70 && m.up < 75;
          /* Deckung nur rechnen, wo sie etwas aendern kann: in Clips immer (Seitenwechsel zaehlt ueber viele Bilder), in Uebergaengen bei auffaelligen Bildern und solange eine Haltung laeuft. auf = dieses Bild fiele auf */
          if(l.eq.length){ const auf = (big && (!ok || m.up + Math.abs(m.tor) > A.hng[0] - 1)) || Math.abs(m.b) > 160 || m.gap > 3 || m.gw > 8 || !!hand || (p && Math.sign(p.b) !== s && Math.max(Math.abs(p.b), Math.abs(m.b)) > 18); if(auf || !ueb || run[j].length || hr0[j].length){ const dk = cover(T, l, m); if(dk){ if(auf){ const z = l.nm + ' hinter ' + dk; out.deckt[z] = (out.deckt[z] || 0) + 1; } prev[j] = null; return; } m.frei = 1; } m.T = T; }
          if(big && !ok){ run[j].push([t, m]); if(run[j].length === 5) run[j].forEach(q => hit('SEITE', l, name, ...q)); else if(run[j].length > 5) hit('SEITE', l, name, t, m); } else run[j] = []; if(big && s > 0 && l.nm[0] === 'a' && ok) out.used[l.nm + '|' + name] = 1;
          if(l.nm[0] === 'a'){ const sg = l.l[6] === 'R' ? 1 : -1, f0 = sg * wr(at(m.K, m.W) - 90), nk = (u, f) => u > A.hng[0] && u < A.hng[1] && Math.abs(f) < A.hng[2], hb = nk(wr(m.up + sg * m.tor), f0) && Math.abs(m.tor) < 35, hg = Math.abs(m.b) > 18 && (nk(m.up, sg * wr(sg * f0 - m.tor)) || hb), rf = hb ? f0 : sg * wr(sg * f0 - m.tor), mh = hg && {...m, up:hb ? Math.max(m.up, wr(m.up + sg * m.tor)) : m.up, fd:rf};      // Unterarm: 0 = haengt senkrecht vom Ellbogen, negativ = nach innen. Gemessen am Rumpf oder, solange er steht, im Bild: beim geneigten Rumpf zaehlt, was man sieht
            if(hg){ hr0[j].push([t, mh]); if(hr0[j].length === 5) hr0[j].forEach(q => hit('HAENGT', l, name, q[0], q[1], q[1].fd)); else if(hr0[j].length > 5) hit('HAENGT', l, name, t, mh, rf); } else hr0[j] = [];
            if(!ueb){ const g = bg[j]; if(Math.abs(m.b) > 25){ if(g.s === s && g.n) g.n++; else { g.s = s; g.n = 1; g.a = null; g.l = []; g.f = m; g.st = g.str || 0; } g.str = 0; if(!g.a || Math.abs(m.b) > Math.abs(g.a.b)) { g.a = m; g.t = t; } g.e = m; g.te = t; g.l = g.l.slice(-5).concat(m.b); if(g.n === 4){ const o = g.ok[g.ok.length - 1]; const hi = o ? Math.max(Math.abs(o.e.up), Math.abs(g.f.up)) : 0, du = o ? Math.abs(wr(o.e.up - g.f.up)) : 0; if(o && o.s !== s && g.st < 4 && (hi > A.wch[0] || du > A.wch[1])) { const vb = o.l.reduce((a, b) => Math.abs(b) > Math.abs(a) ? b : a); if(Math.max(Math.abs(vb), Math.abs(g.a.b)) < A.wch[2]) hit('WECHSEL', l, name, t, {...m, b:g.a.b, vor:vb, vup:o.e.up, vt:o.te}, vb); }; } if(g.n >= 4){ const o = g.ok[g.ok.length - 1]; if(o && o.s === s) Object.assign(o, {a:Math.abs(g.a.b) > Math.abs(o.a.b) ? g.a : o.a, e:m, te:t, l:g.l}); else g.ok.push({s, a:g.a, e:m, te:t, l:g.l}); } } else { g.n = 0; if(!m.sh) g.str = (g.str || 0) + 1; } } }
          if(p && Math.sign(p.b) !== s && Math.max(Math.abs(p.b), Math.abs(m.b)) > 18){ const v = q => [q.K[0] - q.S[0] - (q.W[0] - q.S[0]) / 2, q.K[1] - q.S[1] - (q.W[1] - q.S[1]) / 2], A = v(p), B = v(m), g = Math.hypot(A[0] - B[0], A[1] - B[1]); const hw = Math.hypot(m.W[0] - m.S[0] - p.W[0] + p.S[0], m.W[1] - m.S[1] - p.W[1] + p.S[1]); const wa = q => at(q.S, q.W), hr = /^(wechsel|abbruch)/.test(name) ? Math.abs(wr(wa(m) - wa(p))) / D * 33 : 0; if(g > 12 + Math.max(hw * 1.5, hr) && !(l.eq.length && !p.frei && cover(p.T, l, p))) hit('SPRUNG', l, name, t, m, g); }
          if(Math.abs(m.b) > 160 && !hang && !m.sh && !l.E) hit('SPITZ', l, name, t, m); if(m.gap > (l.E ? 6 : 3)) hit('GETRENNT', l, name, t, m, m.gap); if(l.nm[0] === "a" && m.gw > 8) hit('GETRENNT', l, name, t, m, m.gw); if(hand && m.h != null && Math.abs(wr(m.h - l.r.h)) > hand) hit('HAND', l, name, t, m, wr(m.h - l.r.h)); prev[j] = m; }); } };
    if(!only) seq('ruhe', Math.round(fig.T * 60), i => pose({}, i / Math.round(fig.T * 60)), i => i / 60 * 1000);
    for(const k in fig.clips){ if(only && !new RegExp(only).test('modell ' + k)) continue; const F = H.frames(fig, fig.clips[k], 0, 60); seq('modell ' + k, F.length - 1, i => F[i], i => i / 60 * 1000); }
    for(const k of names){ const c = LC[k], w = c.w || 200, N = Math.ceil((w + c.D) * 60 / 1000); for(const ph of [.1, .6]){ const st = {}; seq(k, N, i => pose(smp(c, -w + i * 1000 / 60), ph, c, -w + i * 1000 / 60, st, 1 / 60), i => -w + i * 1000 / 60); } }
    /* Uebergaenge: Steuerwerte werden gemischt, genau wie HATK.step */
    const io = t => t * t * (3 - 2 * t), ANG = /^(ra|la|ma|axa|sha|ha|hw)$/, mix = (a, b, f) => { const q = {}; for(const k of new Set([...Object.keys(a), ...Object.keys(b)])){ let x = a[k] || 0, y = b[k] || 0; if(ANG.test(k)) x += 360 * Math.round((y - x) / 360); if(/^kf[rl]$/.test(k) || (!fig.swivel && /^bf[rl]$/.test(k))){ q[k] = f > .5 ? y : x; continue; } q[k] = x + (y - x) * f; } return q; };
    if(!sab){ const st = names.map(k => { const c = LC[k], w = c.w || 200; return [k, c, w, smp(c, -w * .5)]; }), sig = new Map(); st.forEach(s => { const g = Object.entries(s[3]).filter(([k, v]) => /^(rx|ry|lx|ly|ebr|bfr|bfl|tw)$/.test(k)).map(([k, v]) => k + Math.round(v / (/^[rl]/.test(k) ? 14 : 1))).join(); if(!sig.has(g)) sig.set(g, s); }); const B = [...sig.values()]; out.B = B.length;
      for(const [k, c, w] of st) for(let t = -w * .5; t <= c.D; t += 90){ const a = smp(c, t), s0 = {}; seq('abbruch ' + k, 8, i => pose(mix(a, {}, io(i / 8)), .3, null, 0, s0, .015), i => t + i * 15); if(t >= 40) for(const [k2, c2, w2] of B){ if(k2 === k) continue; const s1 = {}; seq('wechsel ' + k + ' -> ' + k2, 5, i => { const t2 = -w2 * .5 + i * 15; return pose(mix(a, smp(c2, t2), io(i / 5)), .3, c2, t2, s1, .015); }, i => t + i * 15); } } }
    box.remove(); }
  if(A.bogen){ const fig0 = figs[0]; const LI = A.liste, IT = LI ? LI.map(x => [x[0], x[1], x[1], 1, x[2]]) : names.concat(Object.keys(fig0.clips).filter(k => new RegExp(only || '').test('modell ' + k)).map(k => 'modell ' + k)).map(k => [k, A.von, A.bis, A.n, k]), box = document.createElement('div'); box.id = 'bog'; box.style.cssText = 'position:absolute;left:0;top:0;background:#cfd8c6;width:' + A.n * 172 + 'px;font:11px sans-serif;line-height:0'; document.body.replaceChildren(box); const fig = figs[0];
    for(const [k, von, bis, nb, lab] of IT){ const md = k.startsWith('modell '), c = md ? fig.clips[k.slice(7)] : LC[k], F = md ? H.frames(fig, c, 0, 60) : null, w = md ? 0 : c.w || 200, D1 = md ? c.D * 1000 : c.D, a0 = von == null ? -w : von, a1 = bis == null ? D1 : bis;
      for(let i = 0; i < nb; i++){ const t = nb > 1 ? a0 + (a1 - a0) * i / (nb - 1) : a0, q = {}; if(!md) for(const j in c.tr) q[j] = val(c.tr[j], t); let T; if(md) T = F[Math.max(0, Math.min(F.length - 1, Math.round(t * .06)))]; else { const cc = {t:0, ph:.1}; fig.breath(cc, 1); for(const j in q) if(!ROOT.includes(j) && j[0] !== '_') cc[j] = (cc[j] || 0) + q[j]; if(c.fn) try { c.fn(cc, t); } catch(e){} T = fig.solve(cc); }
        const d = document.createElement('div'); d.style.cssText = 'display:inline-block;width:172px;height:206px;position:relative;overflow:hidden;vertical-align:top'; d.innerHTML = fig.html + `<b style="position:absolute;left:2px;top:7px;font-size:10px;white-space:nowrap">${i ? '' : lab} ${Math.round(t)}</b>`; box.append(d); const g = d.querySelector('svg'); g.style.cssText = 'position:absolute;left:8px;top:22px;overflow:visible;width:156px;height:183px'; const tr = H.tracks([T]); g.querySelectorAll('[data-hp]').forEach(e => { e.style.animation = 'none'; const o = tr[e.dataset.hp]; if(o && o[0]){ if(o[0].transform) e.style.transform = o[0].transform; if(o[0].opacity != null) e.style.opacity = o[0].opacity; } });
        const on1 = (q, r) => { const z = H.rot([(r[0] - q.p[0]) * (q.sx == null ? 1 : q.sx), (r[1] - q.p[1]) * (q.sy == null ? 1 : q.sy)], q.a || 0); return [q.P[0] + z[0], q.P[1] + z[1]]; };      // Handgelenk ohne eigenes Handteil: Ende der Elle
        if(A.linie) LIMB.slice(0, 2).forEach((l, j) => { const a = T[l[0]], f = T[l[1]], W = T[l[2]] || (l[2] === 'handR' && ((T.hrB && T.hrB.op > .5) ? T.hrB : T.hrA)) || (f && J && J[l[5] + l[6]] && {P:on1(f, J[l[5] + l[6]])}); if(!a || !f || !W) return; const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', `M${a.P} L${f.P} L${W.P}`); p.setAttribute('style', `fill:none;stroke:${j ? '#00e5ff' : '#ffee00'};stroke-width:1.6`); g.append(p); }); } } }
  for(const k in out.bad) delete out.bad[k].m.T; return out; }"""

def jof(spec):
    f = C + f'hero_rev/{spec}.js'
    m = re.search(r'\bJ = (\{.*?\})[;,]', rd(f)) if os.path.exists(f) else None
    return json.loads(re.sub(r'(\w+):', r'"\1":', re.sub(r'(?<![\d.])\.(\d)', r'0.\1', m.group(1)))) if m else None

def abgleich(game):
    """Gemessen werden die Module aus C, nicht die gebaute HTML. Ist GAME angegeben, muessen beide denselben Stand haben: jede laengere Zeile (ohne Kommentar und ohne SVG-Tag, die der Bau verdichtet) steht wortgleich im Bau"""
    ein = lambda t: re.sub(r'\s+', ' ', t).strip(); G = {ein(l) for l in open(game, encoding='utf-8')}; ab = []
    for f in sorted(glob.glob(C + 'hero_rev/*.js') + glob.glob(C + 'hero_atk/*.js') + glob.glob(C + 'card_anim/*.js')):
        t = re.sub(r'/\*.*?\*/', lambda m: '\n' if '\n' in m[0] else '\0', open(f, encoding='utf-8').read(), flags=re.S); L = [ein(l) for l in t.split('\n') if '\0' not in l and '//' not in l and '<' not in l]; n = sum(l not in G for l in L if len(l) > 40)
        if n: ab.append(f'{os.path.relpath(f, C)} ({n} Zeilen)')
    return ab

async def load(p):
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--host-resolver-rules=MAP * ~NOTFOUND']); g = await b.new_page(); await g.route(re.compile(r'^(https?|wss?):'), lambda r: r.abort()); errs = {}; cur = ['']
    g.on('pageerror', lambda e: errs.setdefault(cur[0], str(e)[:200]))
    await g.set_content('<meta charset=utf-8><body>')
    async def add(name, t): cur[0] = name; await g.add_script_tag(content=t); await g.evaluate('0')
    await add('core', rd(C + 'hero_rev/core.js') + STUB); ls = lambda d: [os.path.basename(f)[:-3] for f in sorted(glob.glob(C + d + '/*.js'))]
    for k in FIRST + [k for k in ls('hero_rev') if k not in SKIP and k not in FIRST]: await add('hero_rev/' + k, rd(C + f'hero_rev/{k}.js'))
    for k in ['core'] + [k for k in ls('hero_atk') if k != 'core']: await add('hero_atk/' + k, rd(C + f'hero_atk/{k}.js'))
    have = ls('card_anim')
    for k in CAF + [k for k in have if k not in CAF and k != 'dim']:
        if k in have: await add('card_anim/' + k, rd(C + f'card_anim/{k}.js'))
    return b, g, errs

async def main():
    ap = argparse.ArgumentParser(); ap.add_argument('spec', nargs='*'); ap.add_argument('--v', action='store_true'); ap.add_argument('--only'); ap.add_argument('--selbst', action='store_true'); ap.add_argument('--bild'); ap.add_argument('--n', type=int, default=12); ap.add_argument('--von', type=float); ap.add_argument('--bis', type=float); ap.add_argument('--linie', action='store_true'); ap.add_argument('--treffer', action='store_true'); a = ap.parse_args(); t0 = time.time(); rc = 0
    if os.environ.get('GAME'):
        ab = abgleich(os.environ['GAME'])
        if ab: sys.exit(f"ABBRUCH: GAME={os.environ['GAME']} und die Module in {os.path.abspath(C)} sind nicht derselbe Stand: {', '.join(ab)}. Baum mit BAUM=<ordner mit ev2/> angeben oder GAME weglassen")
    async with async_playwright() as p:
        b, g, errs = await load(p); specs = a.spec or ['all']
        if specs == ['all']: specs = await g.evaluate('()=>Object.keys(HATK.SPEC)')
        for k, e in errs.items(): print(f'LADEFEHLER {k}: {e}'); rc = 1      # jedes Modul: faellt eins aus, fehlen seine Clips (und die der darauf aufbauenden Klassen) in der Messung
        for s in specs:
            side = {**SIDE['*'], **SIDE.get(s, {})}; arg = dict(spec=s, J=jof(s), side=side, only=a.only, hand=HAND.get(s), bone=BONE.get(s), wrist=WRIST.get(s), deck=DECK, sab=False, hng=HAENGT, wch=WECHSEL, tame='H.tame(' in rd(C + 'hero_atk/core.js'))
            if a.selbst:      # vier eingebaute Fehler, jeder muss an seinem Arm auffallen; mit eigener Drehfunktion, damit der Test nicht am Kern haengt
                J = arg['J'] or {}; bo, wv = BONE.get(s), WRIST.get(s); has = bool(bo) or all(k in J for k in ('shR', 'elR', 'haR'))
                m = -1; HAS = "if(!T.handR && !T.hrA) return;"
                # Hand setzen: W = Handgelenk; bei den Schuetzen wandern beide gezeichneten Haende (hrA, hrB) mit
                PUT = f"const put = W => {{ for(const k of ['hrA', 'hrB']) if(T[k]){{ const z = H.rot([{wv[0]}, {wv[1]}], T[k].a || 0); T[k] = {{...T[k], P:[W[0] - z[0], W[1] - z[1]], op:k === 'hrA' ? 1 : 0}}; }} }};" if wv else "const put = W => { T.handR = {...T.handR, P:W}; };"
                LOW = "const S = T.armR.P, W = [S[0] + 12, S[1] + 26]; put(W);"      # Hand vor dem Bauch: nur die Hauptseite ist moeglich
                AB = f"a = {bo[0]}, b = {bo[1]}" if bo else "a = l(J.shR, J.elR), b = l(J.elR, J.haR)"
                LIMBS = f"const g = (A, B, L) => ({{p:[0, 0], P:A, a:Math.atan2(B[1] - A[1], B[0] - A[0]) * 180 / Math.PI, sx:Math.max(.42, l(A, B) / L), sy:1}}); T.armR = g(S, K, a); T.foreR = g(K, W, b);" if bo else "H.limb(T, 'R', J, S, K, W);"
                # TW: eigene Drehung des Ellbogens um die Achse Schulter-Hand (z 0 = Hauptseite, 1 = falsche Seite), unabhaengig vom Kern
                TW = f"const tw = z => {{ const l = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), {AB}, d = Math.max(.1, l(S, W)), e = Math.min(a + b - .1, Math.max(d, Math.abs(a - b) + .1)), x = (a * a + e * e - b * b) / (2 * e), h = Math.sqrt(Math.max(0, a * a - x * x)) * Math.cos(Math.PI * z), u = [(W[0] - S[0]) / d, (W[1] - S[1]) / d], s = {m}, K = [S[0] + u[0] * x + s * u[1] * h, S[1] + u[1] * x - s * u[0] * h]; {LIMBS} }};"
                tests = [('Elle klappt um', "(T, i) => { const b = T.foreR; if(b && i % 9 > 3) b.a = (b.a || 0) + 150; }", {'GETRENNT'}),
                         ('Hand loest sich vom Arm', "(T, i) => { for(const k of ['handR', 'hrA', 'hrB']) if(T[k] && T[k].P && i % 9 > 3) T[k] = {...T[k], P:[T[k].P[0] + 14, T[k].P[1] + 14]}; }", {'GETRENNT'})]
                if has: tests += [('falsche Endhaltung nach sauberer Drehung', f"(T, i, N, H, J) => {{ {HAS} {PUT} {LOW} {TW} tw(Math.min(1, i / 12)); }}", {'SEITE'}), ('Drehung in 2 Bildern', f"(T, i, N, H, J) => {{ {HAS} {PUT} {LOW} {TW} const y = i % 30; tw(y < 10 ? 0 : y < 12 ? (y - 9) / 2 : y < 14 ? (14 - y) / 2 : 0); }}", {'SPRUNG'})]
                else: print(f'{s}: KEINE GELENKPUNKTE fuer die Drehpruefung'); rc = 1
                for n, f, want in tests:
                    r = await g.evaluate(JS, {**arg, 'sab': f}); k = {}
                    for x in r['bad'].values():
                        if x['limb'] == 'armR': k[x['kind']] = k.get(x['kind'], 0) + 1
                    good = all(k.get(w, 0) > .8 * r['clips'] for w in want); rc |= not good; print(f"{s}: Selbsttest {n}: {'gefunden' if good else 'NICHT GEFUNDEN'} {k} bei {r['clips']} Clips")
                # Verdeckte Haltung: Vogelscheuche genau hinter dem Schild zaehlt nicht, mit weggeschobenem oder nur halb deckendem Schild muss dieselbe Haltung auffallen
                VS = "(T, i, N, H, J, L, EQ) => {{ for(const l of L) if(l.nm === '{arm}' && l.eq.length){{ const [aN, fN, hN] = l.l, S = T[aN].P, K = [S[0] + (l.l[6] === 'R' ? -20 : 20), S[1] - 1], W = [K[0] + 1, K[1] + 17]; H.limb(T, l.l[6], J, S, K, W); if(T[hN]) T[hN] = {{...T[hN], P:W}}; for(const k of l.eq){{ const X = EQ[k].P.map(p => p[0]), Y = EQ[k].P.map(p => p[1]), w = Math.max(...X) - Math.min(...X), q = T[k]; if(!q || !q.p) continue; T[k] = {{p:q.p, a:0, op:1, P:[(K[0] + W[0]) / 2 + q.p[0] - (Math.max(...X) + Math.min(...X)) / 2 + w * {v}, (K[1] + W[1]) / 2 + q.p[1] - (Math.max(...Y) + Math.min(...Y)) / 2]}}; }} }} }}"
                for arm in ('armR', 'armL'):
                    for n, v in (('hinter dem Schild', 0), ('Schild halb daneben', .5), ('Schild weggeschoben', 3)):
                        r = await g.evaluate(JS, {**arg, 'sab': VS.format(v=v, arm=arm)}); eq = [k for k in r['eq'] if arm in r['eq'][k]]
                        if not eq: break
                        h = len([x for x in r['bad'].values() if x['kind'] in ('HAENGT', 'SEITE') and x['limb'] == arm]); d = sum(c for k, c in r['deckt'].items() if k.startswith(arm)); good = (h == 0 and d > 0) if v == 0 else (h > .8 * r['clips'] and d == 0); rc |= not good; print(f"{s}: Selbsttest Vogelscheuche {arm} {n} ({', '.join(eq)}): {('nicht gewertet' if v == 0 else 'gefunden') if good else 'FALSCH'}, gemeldet {h}, verdeckte Bilder {d} bei {r['clips']} Clips")
                continue
            if a.treffer:      # jede HAENGT- und WECHSEL-Meldung im schlimmsten Bild (WECHSEL: davor und danach)
                r = await g.evaluate(JS, arg); li = []
                for x in sorted(r['bad'].values(), key=lambda x: (x['kind'], x['limb'], x['name'])):
                    if x['kind'] not in ('HAENGT', 'WECHSEL') or re.match('abbruch|wechsel|ruhe', x['name']): continue
                    n = x['kind'][0] + x['limb'][-1] + str(len(li)) + ' ' + x['name'].replace('angriff ', '').replace('karte ', 'k:').replace('haltung ', 'h:')
                    li += [[x['name'], x['m']['vt'], n + ' A'], [x['name'], x['t'] + 60, n + ' B']] if x['kind'] == 'WECHSEL' else [[x['name'], x['t'], n]]
                if li: await g.set_viewport_size({'width': a.n * 172, 'height': 400}); await g.evaluate(JS, {**arg, 'bogen': 1, 'n': a.n, 'liste': li, 'linie': a.linie}); await (await g.query_selector('#bog')).screenshot(path=a.bild)
                print(s, len(li), 'Bilder'); continue
            if a.bild: await g.set_viewport_size({'width': a.n * 172, 'height': 400}); await g.evaluate(JS, {**arg, 'bogen': 1, 'n': a.n, 'von': a.von, 'bis': a.bis, 'linie': a.linie}); await (await g.query_selector('#bog')).screenshot(path=a.bild); continue
            r = await g.evaluate(JS, arg)
            if not r['n'] or not r['figs']: print(f'{s}: KEINE GELENKE gefunden'); rc = 1; continue
            if not r['clips'] and not a.only: print(f'{s}: KEINE ANGRIFFE ODER KARTEN gefunden'); rc = 1
            for e in r['err']: print(f'{s}: {e}'); rc = 1
            bad = [x for x in r['bad'].values() if not any(o[0] == s and re.search(o[1], x['name']) and o[2] == x['limb'] and (len(o) < 5 or o[4] == x['kind']) and (len(o) < 6 or x['mu'] <= o[5]) for o in OK)]
            tr = [x for x in bad if re.match('abbruch|wechsel', x['name'])]; cl = [x for x in bad if x not in tr]
            for x in sorted(cl, key=lambda x: (x['name'], x['limb'])): print(f"  {x['kind']:8} {x['limb']} {x['name']} bei {x['t']:.0f} ms, Beugung {x['m']['b']:.0f}, Hebung {x['m']['up']:.0f}, {x['n']} Bilder" + (f", Unterarm {x['x']:.0f} neben senkrecht" if x['kind'] == 'HAENGT' else f", vorher {x['m']['vor']:.0f} bei Hebung {x['m']['vup']:.0f} bis {x['m']['vt']:.0f} ms" if x['kind'] == 'WECHSEL' else f", vorher {x['x']:.0f}" if x.get('x') is not None else ''))
            grp = {}
            for x in tr: grp.setdefault((x['kind'], x['limb'], x['name'].split(' -> ')[0]), []).append(x)
            for (k, l, n), v in sorted(grp.items(), key=lambda q: -len(q[1]))[:None if a.v else 12]: x = max(v, key=lambda x: x['w']); print(f"  {k:8} {l} {x['name']} (und {len(v) - 1} weitere) bei {x['t']:.0f} ms, Beugung {x['m']['b']:.0f}, Hebung {x['m']['up']:.0f}")
            print(f"{s}: {len(cl)} Meldungen in Clips, {len(tr)} in Uebergaengen ({len(grp)} Quellen); {r['clips']} Clips, {r['n']} Messungen, {', '.join(r['figs'][:3])}; zweite Armseite in {len([k for k in r['used'] if 'wechsel' not in k and 'abbruch' not in k])} Clips"); rc |= bool(bad)
            if r['deckt']: print(f"{s}: auffaellige, aber verdeckte Bilder, nicht gewertet: " + ', '.join(f'{k} {v}' for k, v in r['deckt'].items()))
            if a.v: print('   aussen:', ', '.join(sorted(k for k in r['used'] if 'wechsel' not in k and 'abbruch' not in k)))
        await b.close()
    print(f"gelenk {'FEHLER' if rc else 'ok'}, {time.time() - t0:.0f} s"); return rc
if __name__ == '__main__': sys.exit(asyncio.run(main()))
