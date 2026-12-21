#!/usr/bin/env python3
"""Sammelaudit Karten/Texte (statisch, kein Kampf): alle CARDS x 4 Varianten.
Pruefungen: Text-Muster (undefined/NaN/{/[[/doppelte Leerzeichen/Punkte/Mittelpunkt/Any ally), Kartenfarbe je Typ (Regel 3),
Zeilenreihenfolge (Regel 6, Fading vor Vanish), Hover-Keywords (kwy ohne Glossar), makeCard-Text = cardDesc, Foil=normal, GLOSS_STATUS-Integritaet,
Event-Optionstexte (HP-Verlust). Aufruf: GAME_URL=file:///kopie.html python3 tests/card_audit_t.py [out.json]"""
import asyncio, sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import r40
from playwright.async_api import async_playwright
JS = r"""() => {
 const F = []; const add = (cat, k, v, msg) => F.push({cat, k, v, msg: String(msg).slice(0, 200)});
 const VN = ['normal', 'Upgrade', 'Foil', 'Foil+Upgrade'];
 const clean = h => String(h).replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
 const host = document.createElement('div'); host.id = '__ca'; host.style.cssText = 'position:fixed;left:0;top:0;width:900px;height:700px;overflow:hidden;visibility:hidden'; document.body.appendChild(host);
 const typeCol = {}; let n = 0; const gl = {}; (GLOSS_STATUS || []).forEach(g => gl[g[1]] = g);
 for(const k of Object.keys(CARDS)){ if(k.startsWith('__')) continue; const d = CARDS[k]; n++;
  const sig = [];
  for(let v = 0; v < 4; v++){
   const c = newCard(k); c.upgraded = v === 1 || v === 3; if(v >= 2) c.foil = true; c.gems = [];
   if(d.sfGift){ c.sfGift = 1; c.sfv = ['N','U','F','FU'][v]; }
   let html = '', el = null;
   try { html = cardDesc(c); } catch(e){ add('Crash cardDesc', k, VN[v], e.message); continue; }
   try { CD_BUILD = true; el = makeCard(c); CD_BUILD = false; host.appendChild(el); } catch(e){ CD_BUILD = false; add('Crash makeCard', k, VN[v], e.message); continue; }
   const t = clean(html); sig.push(html + '|' + (stats(c).cost));
   if(/undefined|NaN|null|\[object|Infinity|\{|\}|\[\[|\]\]|\$\{/.test(t)) add('Textfehler', k, VN[v], t);
   if(/\s[.,;]|\.\.(?!\.)|,,|\.\s*\./.test(t.replace(/\.\.\./g, ''))) add('Zeichensetzung', k, VN[v], t);
   if(/ \u00b7 /.test(t) || /\u00b7/.test(cardName(c))) add('Regel4 Mittelpunkt', k, VN[v], t);
   if(/Any ally|any ally/.test(t) || /Any ally/.test(el.textContent)) add('Regel3a Any ally', k, VN[v], t);
   if(/\b(\d+\.5)\b(?!\s*%)/.test(t)) add('Halbe Werte', k, VN[v], t);
   if(/\b0 (damage|Block|HP|cards?|Energy)\b/i.test(t)) add('Wert 0', k, VN[v], t);
   if(/\b(\d{3,})%/.test(t) && /(\d{3,})% chance/.test(t)) add('Prozent>100', k, VN[v], t);
   // Zeilenreihenfolge: Vanish zuletzt, Fading vor Vanish, Bedingung nicht nach Vanish/Once/Banish
   const iV = t.lastIndexOf('Vanish'), iF = t.indexOf('Fading');
   if(iF >= 0 && iV >= 0 && iF > iV && !/\([^)]*Fading[^)]*\)/.test(t)) add('Regel6 Fading nach Vanish', k, VN[v], t);
   const h2 = String(html).replace(/<span class="tgt[^"]*">.*?<\/span>/g, '');
   const vm = [...h2.matchAll(/<b class="vanishkw">/g)]; if(vm.length){ const rest = clean(h2.slice(vm[vm.length-1].index)).replace(/^Vanish\.?/, '').trim(); if(rest) add('Regel6 Vanish nicht letzt', k, VN[v], rest); }
   // Renderer-Text = cardDesc
   const dd = el.querySelector('.cdesc'); if(dd){ const a = clean(dd.innerHTML), b = t; if(a.replace(/\s/g,'') !== b.replace(/\s/g,'')) add('makeCard<>cardDesc', k, VN[v], a.slice(0,80) + ' || ' + b.slice(0,80)); }
   // Typfarbe: Rahmenfarbe je Typ muss einheitlich sein
   if(v === 0 && !el.classList.contains('morphed')){ const cs = getComputedStyle(el); const key = d.type + '|' + cs.backgroundImage; (typeCol[d.type] = typeCol[d.type] || {})[key] = (typeCol[d.type][key] || []).concat(k); }
   // Keywords: kwy-Span ohne Glossar-Eintrag
   if(v === 1 || v === 3) try { const h0 = Object.values(S.heroes)[0]; h0.hand = [c]; showKeywords(el, c); const pn = document.getElementById('kwPanel'); const pt = pn ? pn.textContent : '';
     el.querySelectorAll('.cdesc .kwy').forEach(sp => { const w = sp.textContent.toLowerCase().replace(/(es|s|ed)$/, ''); if(!pt.toLowerCase().includes(w) && !pt.toLowerCase().includes(w.slice(0, 5))) add('info Keyword gelb ohne Tooltip', k, VN[v], sp.textContent); }); hideKeywords(); } catch(e){ try { hideKeywords(); } catch(e2){} }
   try { const kws = cardKeywords(c, t); kws.forEach(x => { if(!x[2] || /undefined|NaN/.test(x[2])) add('Keyword Text leer', k, VN[v], x[1]); }); } catch(e){ add('Crash cardKeywords', k, VN[v], e.message); }
   el.remove();
  }
  if(sig.length === 4){ if(sig[2] === sig[0] && !d.curse && d.type !== 'curse') add('Regel8 Foil=normal', k, 'Foil', sig[0].replace(/<[^>]+>/g,' ').slice(0,100)); if(sig[3] === sig[1] && !d.curse && d.type !== 'curse') add('Regel8 Foil+Up=Up', k, 'Foil+Upgrade', ''); if(sig[1] === sig[0] && !d.noUpgrade && !d.token && !d.crafted && !d.curse && d.type !== 'curse') add('Upgrade=normal', k, 'Upgrade', ''); }
 }
 for(const ty in typeCol){ const ks = Object.keys(typeCol[ty]); if(ks.length > 1) add('Regel3 Typfarbe uneinheitlich', ty, '', ks.map(x => x + ':' + typeCol[ty][x].length + '(' + typeCol[ty][x].slice(0,3) + ')').join(' ; ')); }
 // GLOSS_STATUS
 const seen = {}; (GLOSS_STATUS || []).forEach(g => { const [ic, nm, tx] = g; if(!nm || !tx || tx.length < 12) add('Gloss leer/kurz', nm, '', tx); if(/undefined|NaN|\{|\}|\u00b7/.test(nm + tx)) add('Gloss Textfehler', nm, '', tx); if(/Any ally/.test(tx)) add('Gloss Any ally', nm, '', tx); if(/\s{2,}|\.\./.test(tx.replace(/\.\.\./g,''))) add('Gloss Leerzeichen/Punkt', nm, '', tx); if(!/[.!?)'"]$/.test(clean(tx).trim())) add('Gloss ohne Schlusszeichen', nm, '', tx.slice(-40)); if(seen[nm] && seen[nm] === tx) add('Gloss doppelt', nm, '', ''); seen[nm] = tx; });
 // Status-Tooltips
 const hero = Object.values(S.heroes)[0], en = (S.enemies || [])[0] || hero; const stNoNum = [];
 for(const k of Object.keys(STATUS)){ if(['decree','decree2','omShard'].includes(k)) continue; const d = STATUS[k]; let a, b;   /* tip haengt vom Gegner ab */
  try { a = String(d.tip(1, hero)); b = String(d.tip(7, hero)); } catch(e){ try { a = String(d.tip(1, en)); b = String(d.tip(7, en)); } catch(e2){ add('Status tip Crash', k, '', e2.message); continue; } }
  const T = clean(a + ' ' + b);
  if(/undefined|NaN|\[object|\{|\}|\u00b7|Any ally/.test(T)) add('Status tip Textfehler', k, '', T);
  if(!a || a.length < 8) add('Status tip leer', k, '', a);
  if(/\s{2,}|\.\.(?!\.)|\s\./.test(clean(a))) add('Status tip Zeichensetzung', k, '', a);
  if(d.icon && typeof SVG !== 'undefined' && SVG[d.icon] === undefined && !(typeof ST_ICONS !== 'undefined' && ST_ICONS[d.icon])) add('Status Icon fehlt', k, d.icon, '');
 }
 // Klassen-Passive/Beschreibung
 for(const ch of Object.keys(SPECS)) for(const sp of SPECS[ch]){ const T = clean((sp.desc || '') + ' ' + (sp.passive || ''));
  if(/undefined|NaN|\[object|\{|\}|\u00b7|Any ally/.test(T) || /\s{2,}|\.\.(?!\.)/.test(T)) add('Passive Textfehler', sp.id, '', T);
  if(!sp.passive || !sp.passiveName) add('Passive fehlt', sp.id, '', '');
  if(typeof SPEC_PASSIVE_ICON !== 'undefined' && !SPEC_PASSIVE_ICON[sp.id]) add('SPEC_PASSIVE_ICON fehlt', sp.id, '', ''); }
 // Fading-Regel nur ausserhalb Klammer
 return {n, F};
}"""
async def main():
    out = sys.argv[1] if len(sys.argv) > 1 else '/tmp/card_audit.json'
    async with async_playwright() as p:
        ch, sp = os.environ.get('AUDIT_CH', 'knight'), os.environ.get('AUDIT_SPEC', 'templar')
        b, pg, errs = await r40.boot(p, party=[ch], seed=21, specs={ch: sp})
        r = await pg.evaluate(JS)
        r['pageerrs'] = errs[:20]
        await b.close()
    json.dump(r, open(out, 'w'), ensure_ascii=False, indent=0)
    import collections
    c = collections.Counter(f['cat'] for f in r['F'])
    print('Karten', r['n'], 'Befunde', len(r['F']), 'JS-Fehler', len(r['pageerrs'])); [print(' ', n, k) for k, n in c.most_common()]
    hard = [f for f in r['F'] if not f['cat'].startswith('info')]
    sys.exit(1 if hard or r['pageerrs'] else 0)
asyncio.run(main())
