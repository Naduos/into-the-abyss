import asyncio, sys, json
sys.path.insert(0, '/home/claude/dev/tests'); sys.path.insert(0, '/tmp/korework'); import r40
from arts import ARTS
from playwright.async_api import async_playwright

# Variantenwerte fuer Sondertexte: N normal, U Upgrade, F Foil, FU Foil+Upgrade
T = {
 'ko_entrance': {'N':{'d':1}, 'U':{'d':2}, 'F':{'d':2}, 'FU':{'d':3}},
 'ko_cover':    {'N':{'g':1,'m':6}, 'U':{'g':2,'m':9}, 'F':{'g':2,'m':9}, 'FU':{'g':3,'m':14}},
 'ko_skin':     {'N':{'g':1}, 'U':{'g':1}, 'F':{'g':2}, 'FU':{'g':2}},
 'ko_turtle':   {'N':{'m':6}, 'U':{'m':6}, 'F':{'m':9}, 'FU':{'m':9}},
 'ko_nails':    {'N':{'h':2}, 'U':{'h':3}, 'F':{'h':3}, 'FU':{'h':5}},
 'ko_granite':  {'N':{'g':1}, 'U':{'g':1}, 'F':{'g':2}, 'FU':{'g':2}},
 'ko_round2':   {'N':{'k':4}, 'U':{'k':6}, 'F':{'k':6}, 'FU':{'k':9}},
 'ko_comeget':  {'N':{'p':1}, 'U':{'p':1}, 'F':{'p':1}, 'FU':{'p':1}},
 'ko_megaton':  {'N':{'m':2}, 'U':{'m':3}, 'F':{'m':3}, 'FU':{'m':4}},
}
STYLE = {'ko_rope':'DEF', 'ko_cover':'DEF', 'ko_jumprope':'OFF', 'ko_skin':'DEF', 'ko_showboat':'OFF', 'ko_bigtalk':'OFF', 'ko_turtle':'DEF', 'ko_nails':'DEF',
         'ko_crowd':'OFF', 'ko_granite':'DEF', 'ko_round2':'OFF', 'ko_unleash':'OFF', 'ko_comeget':'DEF', 'ko_megaton':'OFF'}
JS = r"""
([ARTS, T, STYLE]) => {
  try { KW_SCAN = null; } catch(e){}
  const V = c => c.foil ? (c.upgraded ? 'FU' : 'F') : (c.upgraded ? 'U' : 'N');
  const g = (k, c, f) => m2v(T[k][V(c)][f], T[k].N[f]);
  const D = {
    ko_entrance: {name:'Ring Entrance', rarity:'common', cost:0, type:'skill', selfOnly:true, initiate:true, banish:true, noFoilCost:1, up:{kx:{koUp:1}}, upText:'Draw 2 cards',
      c3kw:[], c3txt:(s, x, b, c) => ['Choose your fighting style for the rest of the run.', `Draw ${g('ko_entrance', c, 'd')} card${g('ko_entrance', c, 'd') > 1 ? 's' : ''}.`]},
    ko_rope: {name:'Rope-a-Dope', rarity:'common', cost:1, type:'skill', selfOnly:true, taunt:1, guard:2, up:{guard:1}, upText:'3 Guard'},
    ko_cover: {name:'Cover Up', rarity:'common', cost:1, type:'skill', selfOnly:true, up:{kx:{koUp:1}}, upText:'2 Guard, max 9 Block',
      c3kw:['Guard (Brawler)', 'Block'], c3txt:(s, x, b, c) => [`Gain ${g('ko_cover', c, 'g')} Guard, then 2 Block per Guard you have (max ${g('ko_cover', c, 'm')} Block).`]},
    ko_jumprope: {name:'Jump Rope', rarity:'common', cost:1, type:'skill', selfOnly:true, fury:2, draw:1, up:{draw:1}, upText:'Draw 2 cards'},
    ko_skin: {name:'Thick Skin', rarity:'uncommon', cost:2, type:'buff', up:{cost:-1}, upText:'Costs 1',
      c3kw:['Guard (Brawler)'], c3txt:(s, x, b, c) => [`At the start of your turn: gain ${g('ko_skin', c, 'g')} Guard.`]},
    ko_showboat: {name:'Showboat', rarity:'uncommon', cost:2, type:'skill', selfOnly:true, fury:2, combo:1, up:{power:1}, upText:'Gain 1 Might'},
    ko_bigtalk: {name:'Big Talk', rarity:'uncommon', cost:1, type:'skill', selfOnly:true, fury:2, up:{draw:1}, upText:'Draw 1 card',
      c3kw:['Fury'], c3txt:(s, x, b, c) => [cnd(false, `If you have 10 or more Fury: gain 1 Energy.`)]},
    ko_turtle: {name:'Turtle Up', rarity:'rare', cost:2, type:'skill', selfOnly:true, up:{cost:-1}, upText:'Costs 1',
      c3kw:['Guard (Brawler)'], c3txt:(s, x, b, c) => [`Gain 1 Guard, then double your Guard (max +${g('ko_turtle', c, 'm')}).`]},
    ko_nails: {name:'Tough as Nails', rarity:'rare', cost:2, type:'buff', up:{kx:{koUp:1}}, upText:'Heal 3',
      c3kw:['Guard (Brawler)'], c3txt:(s, x, b, c) => [`Whenever a hit removes one of your Guard stacks: heal ${g('ko_nails', c, 'h')} HP.`]},
    ko_crowd: {name:'Roaring Crowd', rarity:'rare', cost:2, type:'skill', selfOnly:true, fury:3, reach:1, up:{power:1}, upText:'Gain 1 Might'},
    ko_granite: {name:'Granite Chin', rarity:'epic', cost:3, type:'buff', up:{cost:-1}, upText:'Costs 2',
      c3kw:['Guard (Brawler)'], c3txt:(s, x, b, c) => [`Whenever you gain Guard: gain ${g('ko_granite', c, 'g')} more.`]},
    ko_round2: {name:'Second Round', rarity:'epic', cost:3, type:'skill', selfOnly:true, fury:4, up:{kx:{koUp:1}}, upText:'Keep 6 Fury',
      c3kw:['Fury', 'Counter Punch (Knockout Champion)'], c3txt:(s, x, b, c) => [`After your next Counter Punch, keep ${g('ko_round2', c, 'k')} Fury.`]},
    ko_unleash: {name:'Unleash', rarity:'epic', cost:2, type:'skill', selfOnly:true, fury:3, up:{cost:-1}, upText:'Costs 1',
      c3kw:['Fury', 'Counter Punch (Knockout Champion)'], c3txt:() => [cnd(false, 'If you have 15 or more Fury: your Counter Punch fires right now.')]},
    ko_comeget: {name:'Come and Get It', rarity:'legendary', cost:4, type:'skill', selfOnly:true, exhaust:true, taunt:1, guard:6, up:{cost:-1}, upText:'Costs 3',
      c3kw:['Guard (Brawler)'], c3txt:(s, x, b, c) => ["Until your next turn: hits don't remove Guard and give you 1 Guard each."]},
    ko_megaton: {name:'Megaton Punch', rarity:'legendary', cost:4, type:'skill', selfOnly:true, exhaust:true, fury:6, up:{kx:{koUp:1}}, upText:'max 3',
      c3kw:['Fury', 'Counter Punch (Knockout Champion)'], c3txt:(s, x, b, c) => [`Your next Counter Punch hits 1 more time per 5 Fury it fires with (max ${g('ko_megaton', c, 'm')}).`]},
  };
  for(const k in D){ const d = D[k]; d.char = 'brawler'; d.spec = 'knockout'; d.costConverted = true;
    d.art = () => SVG['card_' + k]; CARDS[k] = d; }
  Object.assign(CARD_ART, ARTS); for(const k in ARTS) SVG['card_' + k] = `<svg width="54" height="54" viewBox="0 0 54 54">${ARTS[k]}</svg>`;
  // Vorschau: Foil senkt bei Sondertext-Karten nicht die Kosten (Werte kommen aus T)
  { const _st = stats; stats = function(c){ const r = _st.apply(this, arguments); if(c && c.foil && r && r.foilCost && T[c.key]){ r.cost += 1; r.foilCost = false; } if(c && c.foil && r && r.foilDraw && T[c.key]){ r.draw = 0; r.foilDraw = false; } return r; }; }
  // Stil-Vorschau fuer bestehende Karten
  window.KOSTYLE = null;
  const NOFLAT = new Set(['ko_transfer', 'ko_fff', 'ko_mighty', 'ko_tricked', 'ko_lastresort']);
  { const _st = stats; stats = function(c){ const r = _st.apply(this, arguments);
      try { const d = CARDS[c.key]; if(window.KOSTYLE && d && d.spec === 'knockout' && !D[c.key] && r){
        if(window.KOSTYLE === 'off' && r.fury > 0 && !NOFLAT.has(c.key)) r.fury += 1;
        if(window.KOSTYLE === 'def'){ r.fury = 0;
          if(c.upgraded && c.key === 'ko_hitme') r.guard = (r.guard || 0) + 2;
          if(c.upgraded && c.key === 'ko_overcharge') r.guard = (r.guard || 0) + 2; } } } catch(e){}
      return r; }; }
  const DEFTXT = {
    ko_mighty: (s, x) => ['Gain 1 Guard for every Might you have.', ...(x.c3n ? ['<b class="up">If you reach 20 Fury: your next Counter Punch deals double damage.</b>'] : [])],
    ko_fff: () => ['This turn: every card a hero plays gives you 1 Guard.'],
    ko_transfer: () => ['Choose: lose all Guard, gain 1 Might per stack.', 'Or: lose all Might, gain 1 Guard per stack (max 6), then heal 5 per stack.'],
    ko_lastresort: (s, x) => ['Your Counter Punch fires now, even below 10 Fury, and hits ALL.', '+2 damage per Might gained, Guard or HP lost.', `Take damage equal to 25% of your Max HP${x.c3n > 0 ? `, lose ${x.c3n} Max HP permanently` : ''}.`],
  };
  const ORIG = {}; for(const k in DEFTXT) ORIG[k] = CARDS[k].c3txt;
  const h = S.heroes.brawler; h.energy = 5;
  const mk = (k, v) => { const c = {...newCard(k), ...v}; c.gems = []; h.hand.push(c); let html = ''; try { html = makeCard(c).outerHTML; } catch(e){ html = '<div style="color:#fff">ERR ' + e.message + '</div>'; }
    if(window.KOSTYLE === 'def'){ const re = /Gain\s*(?:<[^>]+>\s*)*\d+(?:\s*<\/[^>]+>)*\s*(?:<[^>]+>\s*)*Fury(?:\s*<\/[^>]+>)*\.\s*/g; html = html.replace(re, ''); }
    let txt0 = cardDesc(c); if(window.KOSTYLE === 'def') txt0 = txt0.replace(/Gain\s*(?:<[^>]+>\s*)*\d+(?:\s*<\/[^>]+>)*\s*(?:<[^>]+>\s*)*Fury(?:\s*<\/[^>]+>)*\.\s*/g, '');
    const txt = txt0.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(); h.hand.pop(); return {html, txt, cost:stats(c).cost}; };
  const RAR = {common:'Common', uncommon:'Uncommon', rare:'Rare', epic:'Epic', legendary:'Legendary'};
  const out = {N:[], U:[], start:[], off:[], def:[]}, info = {neu:{}, off:{}, def:{}};
  const VV = [['N',{}],['U',{upgraded:true}],['F',{foil:true}],['FU',{foil:true,upgraded:true}]];
  for(const k in D){ info.neu[k] = {};
    for(const [l, v] of VV){ const r = mk(k, v); info.neu[k][l] = r.cost + 'E | ' + r.txt;
      if(k === 'ko_entrance'){ if(l === 'N' || l === 'U') out.start.push({lab:D[k].name + (l === 'U' ? '+' : ''), html:r.html}); continue; }
      if(out[l]) out[l].push({lab:D[k].name + (l === 'U' ? '+' : '') + ' (' + RAR[D[k].rarity] + ') ' + STYLE[k], html:r.html, st:STYLE[k]}); } }
  const OFFK = ['ko_gloves', 'ko_mate', 'ko_strong', 'ko_focus', 'ko_again', 'ko_jab', 'ko_hard', 'ko_feint', 'ko_triple', ['ko_hitme', 1], ['ko_overcharge', 1], ['ko_down', 1]];
  const DEFK = ['ko_gloves', 'ko_mate', 'ko_strong', 'ko_focus', 'ko_again', 'ko_jab', 'ko_hard', 'ko_feint', 'ko_triple', ['ko_hitme', 1], ['ko_overcharge', 1], ['ko_down', 1], 'ko_transfer', 'ko_mighty', 'ko_fff', 'ko_lastresort'];
  for(const [sty, list] of [['off', OFFK], ['def', DEFK]]) for(const e of list){ const [k, uo] = Array.isArray(e) ? e : [e, 0];
    for(const up of (uo ? [true] : [false, true])){
      window.KOSTYLE = null; for(const q in ORIG) CARDS[q].c3txt = ORIG[q];
      const a = mk(k, {upgraded:up});
      window.KOSTYLE = sty; if(sty === 'def') for(const q in DEFTXT) CARDS[q].c3txt = DEFTXT[q];
      const b = mk(k, {upgraded:up});
      window.KOSTYLE = null; for(const q in ORIG) CARDS[q].c3txt = ORIG[q];
      info[sty][k + (up ? '+' : '')] = {vorher:a.txt, nachher:b.txt};
      if(up === !!uo || (uo === 0 && !up)) out[sty].push({lab:CARDS[k].name + (up ? '+' : '') + ': vorher', html:a.html}, {lab:'nachher (' + (sty === 'off' ? 'Mega Puncher' : 'Hit-Me Man') + ')', html:b.html}); } }
  return {out, info};
}
"""
SHOW = """([items, per, title, extra]) => { document.querySelectorAll('#oqo').forEach(x=>x.remove()); const o=document.createElement('div'); o.id='oqo'; o.style.cssText='position:fixed;left:0;top:0;z-index:99999;background:#14121c;padding:14px;display:flex;flex-direction:column;gap:14px;width:max-content';
  if(title){ const t=document.createElement('div'); t.textContent=title; t.style.cssText='color:#ffd24a;font:bold 16px sans-serif'; o.append(t); }
  for(let i=0;i<items.length;i+=per){ const r=document.createElement('div'); r.style.cssText='display:flex;gap:14px'; items.slice(i,i+per).forEach((it,j)=>{const w=document.createElement('div'); w.style.cssText='display:flex;flex-direction:column;align-items:center;gap:6px;padding:4px;border-radius:8px'+(it.st?';background:'+(it.st==='DEF'?'#16304a':'#4a1a16'):'')+((j%2===1&&!it.st&&per%2===0)?';margin-right:18px':''); const l=document.createElement('div'); l.textContent=it.lab; l.style.cssText='color:#e8e0f0;font:bold 13px sans-serif'; const h=document.createElement('div'); h.innerHTML=it.html; const c=h.firstElementChild; c.style.position='relative'; c.style.margin='0'; c.style.transform='none'; c.style.left=c.style.top='auto'; w.append(l,c); r.append(w);}); o.append(r);}
  if(extra){ const e=document.createElement('div'); e.innerHTML=extra; o.firstElementChild && o.children[1] ? o.children[1].append(e.firstElementChild) : o.append(e.firstElementChild); }
  document.body.append(o); }"""
DLG = """<div style="display:flex;flex-direction:column;gap:10px;margin-left:24px;align-self:center;font-family:sans-serif">
<div style="color:#bbb;font:600 12px sans-serif">Auswahlfenster (Skizze, kein Ingame-Dialog)</div>
<div style="color:#fff;font:bold 17px sans-serif">Choose your fighting style</div>
<div style="width:330px;padding:12px;border-radius:10px;background:#4a1a16;border:2px solid #ff6a4a;color:#f4e8e0"><b style="color:#ffb08a;font-size:15px">Super Duper Mega Puncher</b><br><span style="font-size:13px">Your Knockout cards that give a fixed amount of <b style="color:#ffd24a">Fury</b> give 1 more.</span></div>
<div style="width:330px;padding:12px;border-radius:10px;background:#16304a;border:2px solid #4ab0ff;color:#e0eaf4"><b style="color:#9ad0ff;font-size:15px">Ultra Strong Hit-Me Man</b><br><span style="font-size:13px">Whenever you gain <b style="color:#ffd24a">Guard</b>, gain that much <b style="color:#ffd24a">Fury</b>. Your Knockout cards no longer give Fury.</span></div>
<div style="color:#bbb;font:12px sans-serif">Both: every hit you take still gives 1 Fury.</div></div>"""
async def main():
  async with async_playwright() as p:
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); pg = await b.new_page(viewport={'width':1900,'height':1000}, device_scale_factor=2)
    await pg.add_init_script("window.__errs=[]; addEventListener('error', e => window.__errs.push(String(e.message)));")
    await pg.route('**/unpkg.com/**', lambda r: r.abort()); await pg.goto('file:///tmp/kow/g.html'); await pg.wait_for_timeout(1500)
    await pg.evaluate("OPT.speed=5; dispatch({t:'start', seed:3, roles:{brawler:'host'}, party:['brawler'], specs:{brawler:'knockout'}, mode:'solo'})")
    for k in range(150):
      if await pg.evaluate("S.phase==='hero' && !busy()"): break
      await pg.evaluate(r40.STEP); await pg.wait_for_timeout(150)
    R = await pg.evaluate(JS, [ARTS, T, STYLE])
    json.dump(R['info'], open('/tmp/korework/texts.json', 'w'), indent=1)
    for l, fn, per, title, ex in [('N', 'new_normal', 7, 'Neue Knockout-Karten (normal) - blau = Hit-Me Man (DEF), rot = Mega Puncher (OFF)', None),
                                  ('U', 'new_upgrade', 7, 'Neue Knockout-Karten (Upgrade) - blau = Hit-Me Man (DEF), rot = Mega Puncher (OFF)', None),
                                  ('start', 'startcard', 2, 'Ring Entrance (11. Startdeck-Karte)', DLG),
                                  ('off', 'changed_off', 8, 'Stil Super Duper Mega Puncher: geaenderte Karten (je Paar vorher / nachher)', None),
                                  ('def', 'changed_def', 8, 'Stil Ultra Strong Hit-Me Man: geaenderte Karten (je Paar vorher / nachher)', None)]:
      await pg.evaluate(SHOW, [R['out'][l], per, title, ex]); await pg.wait_for_timeout(500)
      await (await pg.query_selector('#oqo')).screenshot(path=f'/tmp/korework/{fn}.png')
    print(await pg.evaluate("window.__errs.slice(0,4)"))
    await b.close()
asyncio.run(main())
