"""Statusreihen (24.12. Nutzer): Buffs und Debuffs je bis zu zwei Zeilen. Keine Anzeige ueberlappt eine andere, keine verlaesst den Bildschirm, auch nicht bei vollen Reihen.
   GAME=/pfad/g.html python3 tests/statusreihen_t.py [helden] [normal elite event boss | einzelne Gegner]     TEIL=1/3   BILD=ordner (Bild je Aufbau)   OUTF=x.json   NB=14 ND=14 (Zahl der Buffs/Debuffs je Einheit)
   Gemessen in Buehnenpixeln (1280x720) nach dem Einschwingen: Absicht, Schadensvorschau, Buff-Reihe, HP-Leiste samt Block, Debuff-Reihe, Energie, Name, Zusatzleisten.
   ALT=/pfad/alt.html  misst zusaetzlich den alten Bau und meldet, was dort schon so war, als "alt" (kein Fehler)."""
import asyncio, json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import standhoehe_t as H
from playwright.async_api import async_playwright
NB, ND = int(os.environ.get('NB', 14)), int(os.environ.get('ND', 14)); BILD = os.environ.get('BILD')
KEYS = """() => { const u = heroList()[0], e = S.enemies[0], aus = new Set(['frozen','invis','stealth','taunt','etaunt','taunted','immortal','corruption','acWhisper','sgSpotlight','sgSpotT','sgSpotIdol','sgStarMade','hShut','sgShut','sgOvation','depth']);
  const probe = (x, deb) => { const o = [], st = x.status, pw = x.pw; for(const k in STATUS){ if(aus.has(k) || /^(nm|cw|sb|rb|c3trap|c3chain|m2|ko|dm|nf)/.test(k)) continue; x.status = {[k]:3}; let r; try { r = srRows(x); } catch(z){ continue; }
      const n = ((deb ? r.deb : r.buf).match(new RegExp('s-' + k + '\\\\b')) || []).length, m = (r.buf + r.deb).match(/class="status/g) || []; if(n === 1 && m.length <= 2) o.push(k); } x.status = st; return o; };
  document.head.insertAdjacentHTML('beforeend', '<style>#tipLayer,#tutLayer,#biomeIntro{display:none!important}</style>'); window.TK = {hb:probe(u, false), hd:probe(u, true), eb:probe(e, false), ed:probe(e, true)}; return Object.fromEntries(Object.entries(TK).map(([k, v]) => [k, v.length])); }"""
FUELL = """([nb, nd]) => { const f = (x, b, d) => { for(const k of [...b.slice(0, nb), ...d.slice(0, nd)]) x.status[k] = Math.max(x.status[k] || 0, 12); };
  heroList().forEach(h => { if(!h.el) return; f(h, TK.hb, TK.hd); h.block = 24; h.energy = 10; updateUnit(h); }); S.enemies.forEach(e => { if(e.dead || !e.el) return; f(e, TK.eb, TK.ed); e.block = 24; updateUnit(e); }); try { fitEnemySide(); updateIncoming(); } catch(x){} }"""
MESS = """() => { const st = document.getElementById('stage').getBoundingClientRect(), sc = st.width / 1280, out = [], P = [];
  const R = (el, n, u) => { if(!el || el.offsetParent === null) return; const cs = getComputedStyle(el); if(cs.visibility === 'hidden' || +cs.opacity < .05) return; let r = el.getBoundingClientRect();
    if(el.classList.contains('statuses')){ let l = 1e9, q = -1e9, t = 1e9, b = -1e9; for(const c of el.children){ if(c.offsetParent === null) continue; const z = c.getBoundingClientRect(); l = Math.min(l, z.left); q = Math.max(q, z.right); t = Math.min(t, z.top); b = Math.max(b, z.bottom); } if(l > q) return; r = {left:l, right:q, top:t, bottom:b}; }
    if(r.right - r.left < 2 || r.bottom - r.top < 2) return; P.push({n, u, el, l:(r.left - st.left) / sc, r:(r.right - st.left) / sc, t:(r.top - st.top) / sc, b:(r.bottom - st.top) / sc}); };
  const U = [...heroList(), ...S.enemies].filter(x => x.el && !x.dead && x.el.isConnected), zeilen = [];
  for(const x of U){ const e = x.el, n = x.name || x.key; const q = s => e.querySelector(':scope > ' + s);
    R(q('.intent:not(.hidden)'), 'Absicht', n); R(q('.sr-buf'), 'Buffs', n); R(e.querySelector(':scope > .bars .hp'), 'HP', n); R(e.querySelector(':scope > .bars .blockb'), 'Block', n); R(q('.sr-deb'), 'Debuffs', n); R(q('.energy'), 'Energie', n); R(q('.uname'), 'Name', n); R(q('.citTag'), 'Schild', n); R(q('.shiftctr'), 'Zaehler', n);
    e.querySelectorAll(':scope .hudstack > *').forEach(c => R(c, 'Aufbau:' + (c.className || '').split(' ')[0], n));
    const z = s => new Set([...(q(s) || {children:[]}).children].filter(c => c.offsetParent !== null).map(c => c.offsetTop)).size; zeilen.push([n, z('.sr-buf'), z('.sr-deb'), e._sr1 ? 1 : 0]); }
  for(const p of P){ if(p.l < -1 || p.r > 1281 || p.t < TOPY - 1 || p.b > 721) out.push(['raus', p.n, p.u, [p.l, p.t, p.r, p.b].map(Math.round)]); }
  for(let i = 0; i < P.length; i++) for(let j = i + 1; j < P.length; j++){ const a = P[i], b = P[j]; if(a.el.contains(b.el) || b.el.contains(a.el) || (a.u === b.u && [a.n, b.n].sort().join() === 'Block,HP')) continue; const w = Math.min(a.r, b.r) - Math.max(a.l, b.l), h = Math.min(a.b, b.b) - Math.max(a.t, b.t); if(w > 2.5 && h > 2.5) out.push(['ueber', a.n + '/' + b.n, a.u === b.u ? a.u : a.u + ' + ' + b.u, [Math.round(w), Math.round(h)]]); }
  return {out, zeilen, top:Math.round(Math.min(...P.map(p => p.t)))}; }"""
TOP = "() => { window.TOPY = 41; }"      # Unterkante der Kopfleiste (Menu, Karte, Gold, Inventory)
async def bau(p, game, jobs, partien, tag):
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--host-resolver-rules=MAP * ~NOTFOUND']); erg = {}
    for party, specs, liste in partien:
        pg = await (await b.new_context(viewport={'width': 1280, 'height': 720})).new_page(); await pg.route('**/*', lambda r: r.continue_() if r.request.url.startswith(('file:', 'data:', 'blob:')) else r.abort())
        await pg.add_init_script("try{ localStorage.setItem('abyssFin','1'); localStorage.setItem('dc-tips', JSON.stringify({v:1, seen:[], intro:[], off:true, tutAsked:true, tutDone:true})); }catch(e){}"); await pg.goto('file://' + game, timeout=180000); await pg.wait_for_timeout(2000)
        G = await pg.evaluate(H.LISTE)
        await pg.evaluate("a => { OPT.speed = 3; OPT.light = 0; OPT.tips = 0; dispatch({t:'start', seed:7, roles:Object.fromEntries(a.p.map(i => [i, 'host'])), party:a.p, mode:'solo', specs:a.s}); }", dict(p=party, s=specs)); await pg.wait_for_timeout(500)
        await pg.evaluate("() => { hideAllScreens(); S.biome = 'forest'; setBiomeBg('forest'); S.biomeIdx = 0; S.room = 3; startFight('normal'); }"); await H.warten(pg); await pg.evaluate(TOP); await pg.evaluate(KEYS)
        ks = [None]
        if liste: ks = [k for q in liste for k in G.get(q, [q])]; t, n = [int(x) for x in os.environ.get('TEIL', '1/1').split('/')]; ks = ks[t - 1::n]
        for k in ks:
            name = k or '+'.join(specs.values())
            try:
                if k and k[:-1] in ('khepri', 'gearheart'):
                    await pg.evaluate(H.BOSS, [k[:-1], 1]); await H.warten(pg)
                    for q in range(2, int(k[-1]) + 1): await pg.evaluate(H.PHASE, q)
                    await H.warten(pg)
                elif k and (k in ('ommathra', 'omshard') or k.startswith('echo_')): await pg.evaluate(H.OMM, k)
                elif k: await pg.evaluate(H.MK, k); (k in G['normal'] or k in G['minion']) and await pg.evaluate("k => { const side = document.getElementById('enemySide'); for(let i = 0; i < 3; i++){ const e = makeEnemy(BT[k] || MINIONS[k] || BIOME_ENEMIES[k], 1); S.enemies.push(e); side.appendChild(buildUnit(e, false)); try { rollIntent(e); } catch(x){} updateUnit(e); } fitEnemySide(); }", k)
                else: await pg.evaluate("() => { S.enemies.slice(1).forEach(e => { e.dead = true; e.el && e.el.remove(); }); S.enemies.length = 1; }")
                await pg.evaluate(FUELL, [NB, ND]); await pg.wait_for_timeout(700); r = await pg.evaluate(MESS)
            except Exception as x: r = {'out': [['fehler', str(x)[:200], name, []]], 'zeilen': [], 'top': 0}
            erg[name] = r
            if BILD: os.makedirs(BILD, exist_ok=True); await pg.screenshot(path=f'{BILD}/{tag}_{name.replace("+", "_")}.png')
        await pg.context.close()
    await b.close(); return erg
async def main():
    a = sys.argv[1:] or ['helden', 'normal', 'elite', 'event', 'boss']; gegner = [x for x in a if x != 'helden']
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--host-resolver-rules=MAP * ~NOTFOUND']); pg = await b.new_page(); await pg.route('**/*', lambda r: r.continue_() if r.request.url.startswith(('file:', 'data:', 'blob:')) else r.abort()); await pg.goto('file://' + H.GAME, timeout=180000); await pg.wait_for_timeout(1500)
        SP = await pg.evaluate("() => { const o = {}; for(const c of Object.keys(SPECS)) o[c] = Array.isArray(SPECS[c]) ? SPECS[c].map(s => s.id || s) : Object.keys(SPECS[c]); return o; }"); await b.close()
        partien = []
        if 'helden' in a:
            C = list(SP); t, n = [int(x) for x in os.environ.get('TEIL', '1/1').split('/')]
            for v in range(3):
                for i in range(0, len(C), 4):
                    g = (C + C)[i:i + 4]; partien.append((g, {c: SP[c][v % len(SP[c])] for c in g}, None))
            partien = partien[t - 1::n]
        if gegner: g = ['ranger', 'knight', 'mage', 'singer']; g = [c if c in SP else list(SP)[i] for i, c in enumerate(g)]; partien.append((g, {c: SP[c][0] for c in g}, gegner))
        neu = await bau(p, H.GAME, a, partien, 'neu'); alt = await bau(p, os.environ['ALT'], a, partien, 'alt') if os.environ.get('ALT') else {}
    schlecht = 0
    for n, r in neu.items():
        war = {(x[0], x[1], x[2]) for x in alt.get(n, {}).get('out', [])}; neue = [x for x in r['out'] if (x[0], x[1], x[2]) not in war]; schlecht += bool(neue)
        print('FAIL' if neue else 'ok  ', n, 'oben', r['top'], 'Zeilen', ' '.join(f"{z[1]}/{z[2]}{'!' if z[3] else ''}" for z in r['zeilen']), neue[:6] or '', f"(alt schon: {len(r['out']) - len(neue)})" if len(r['out']) > len(neue) else '', flush=True)
    if os.environ.get('OUTF'): json.dump({'neu': neu, 'alt': alt}, open(os.environ['OUTF'], 'w'))
    print('statusreihen', 'ok' if not schlecht else 'FEHLER', len(neu) - schlecht, 'bestanden,', schlecht, 'nicht'); sys.exit(bool(schlecht))
if __name__ == '__main__': asyncio.run(main())
