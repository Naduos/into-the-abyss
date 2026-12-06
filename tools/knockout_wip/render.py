"""Bilder der echten Ingame-Karten (makeCard). Aufruf: python3 render.py <modus>  modi: old (sammelt Vorher-HTML aus dem Originalspiel) | new (alle Bilder)
Ausgabe /tmp/kow/*.png"""
import asyncio, sys, json, os
sys.path.insert(0, '/tmp/kow'); import kb
from playwright.async_api import async_playwright
MODE = sys.argv[1]
OFFK = ['ko_gloves', 'ko_mate', 'ko_strong', 'ko_focus', 'ko_again', 'ko_jab', 'ko_hard', 'ko_feint', 'ko_triple', 'ko_hitme+', 'ko_overcharge+', 'ko_down+']
DEFK = OFFK + ['ko_transfer', 'ko_mighty', 'ko_fff', 'ko_lastresort']
NEW = ['ko_entrance', 'ko_rope', 'ko_cover', 'ko_skin', 'ko_turtle', 'ko_nails', 'ko_granite', 'ko_muscle', 'ko_comeget', 'ko_jumprope', 'ko_showboat', 'ko_bigtalk', 'ko_crowd', 'ko_round2', 'ko_unleash', 'ko_megaton']
MK = """([list, style]) => { const h = S.heroes.brawler; if(style) h.koStyle = style; else delete h.koStyle; const out = {};
  for(const e of list){ const up = e.endsWith('+'), k = e.replace('+', ''), v = {upgraded:up}; if(e.includes('|')) { }
    const c = {...newCard(k), upgraded:up}; c.gems = []; h.hand.push(c); try { out[e] = makeCard(c).outerHTML; } catch(x){ out[e] = '<div style="color:#fff">ERR ' + x.message + '</div>'; } h.hand.pop(); }
  return out; }"""
MKV = """([list, style]) => { const h = S.heroes.brawler; if(style) h.koStyle = style; else delete h.koStyle; const out = [];
  for(const k of list) for(const v of [{}, {upgraded:true}, {foil:true}, {upgraded:true, foil:true}]){ const c = {...newCard(k), ...v}; c.gems = []; h.hand.push(c); let html; try { html = makeCard(c).outerHTML; } catch(x){ html = 'ERR ' + x.message; } h.hand.pop(); out.push({k, html}); }
  return out; }"""
SHOW = """([rows, title]) => { document.querySelectorAll('#oqo').forEach(x => x.remove()); const o = document.createElement('div'); o.id = 'oqo';
  o.style.cssText = 'position:fixed;left:0;top:0;z-index:99999;background:#14121c;padding:14px;display:flex;flex-direction:column;gap:12px;font-family:sans-serif;transform-origin:0 0';
  const t = document.createElement('div'); t.textContent = title; t.style.cssText = 'color:#ffd24a;font:bold 16px sans-serif'; o.append(t);
  for(const row of rows){ const r = document.createElement('div'); r.style.cssText = 'display:flex;gap:12px'; for(const it of row){ const w = document.createElement('div'); w.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:4px';
      const l = document.createElement('div'); l.textContent = it.lab; l.style.cssText = 'color:#ddd;font:600 12px sans-serif;max-width:190px;text-align:center'; w.innerHTML = it.html; w.prepend(l); r.append(w); } o.append(r); }
  document.body.append(o); }"""
async def shot(pg, rows, title, path):
    await pg.evaluate(SHOW, [rows, title]); await pg.wait_for_timeout(600); await (await pg.query_selector('#oqo')).screenshot(path=path)
async def main():
  async with async_playwright() as p:
    if MODE == 'old':
        b, pg, errs = await kb.boot(p, url='file:///tmp/kow/g.html')
        r = await pg.evaluate(MK, [DEFK, None]); json.dump(r, open('/tmp/kow/old_html.json', 'w')); await b.close(); return
    old = json.load(open('/tmp/kow/old_html.json'))
    b, pg, errs = await kb.boot(p, url='file:///tmp/kow/gk.html')
    for sty, lst, fn, ttl in [('off', OFFK, 'off_cards', 'Super Duper Mega Puncher: geaenderte Karten (vorher | nachher)'), ('def', DEFK, 'def_cards', 'Ultra Strong Hit-Me Man: geaenderte Karten (vorher | nachher)')]:
        new = await pg.evaluate(MK, [lst, sty]); rows = []; cur = []
        for e in lst:
            cur += [{'lab': e + ' vorher', 'html': old[e]}, {'lab': 'nachher', 'html': new[e]}]
            if len(cur) == 8: rows.append(cur); cur = []
        if cur: rows.append(cur)
        await shot(pg, rows, ttl, f'/tmp/kow/{fn}.png')
    # Gloves: alle Varianten in drei Zustaenden
    rows = []
    for sty in (None, 'off', 'def'):
        v = await pg.evaluate(MKV, [['ko_gloves'], sty]); rows.append([{'lab': ('neutral' if not sty else sty) + ' ' + n, 'html': x['html']} for n, x in zip(['N', 'U', 'F', 'FU'], v)])
    await shot(pg, rows, 'New Boxing-Gloves: neutral / Puncher / Hit-Me Man (N, U, F, FU)', '/tmp/kow/gloves.png')
    # Ring Entrance Karten
    v = await pg.evaluate(MKV, [['ko_entrance'], None]); await shot(pg, [[{'lab': n, 'html': x['html']} for n, x in zip(['N', 'U', 'F', 'FU'], v)]], 'Ring Entrance (11. Startkarte)', '/tmp/kow/startcard.png')
    # neue Karten: N und U, neutral
    v = await pg.evaluate(MKV, [NEW, None]); rows = []
    for i in range(0, len(NEW), 4):
        row = []
        for k in NEW[i:i + 4]:
            xs = [x for x in v if x['k'] == k]; row += [{'lab': k + ' N', 'html': xs[0]['html']}, {'lab': 'U', 'html': xs[1]['html']}]
        rows.append(row)
    await shot(pg, rows, 'Neue Knockout-Karten (normal, Upgrade)', '/tmp/kow/new_cards.png')
    for i, grp in enumerate([NEW[:8], NEW[8:]]):
        rows = []
        for k in grp:
            xs = [x for x in v if x['k'] == k]; rows.append([{'lab': k + ' ' + n, 'html': x['html']} for n, x in zip(['N', 'U', 'F', 'FU'], xs)])
        # 2 Karten je Zeile-Block -> 8 Karten breit
        flat = [rows[j] + (rows[j + 1] if j + 1 < len(rows) else []) for j in range(0, len(rows), 2)]
        await shot(pg, flat, 'Neue Karten, alle Varianten (N U F FU)', f'/tmp/kow/new_variants{i + 1}.png')
    print('errs', errs[:3]); await b.close()
asyncio.run(main())
